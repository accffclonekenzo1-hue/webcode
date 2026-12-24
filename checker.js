const $ = (id) => document.getElementById(id);
let currentFile = { name: "", content: "" };

function detectLanguage(filename, code) {
  const ext = (filename || "").split(".").pop().toLowerCase();
  const map = {
    html: "html", htm: "html", xml: "html", svg: "html",
    css: "css",
    js: "javascript", mjs: "javascript",
    py: "python",
    java: "java",
    json: "json"
  };
  if (map[ext]) return map[ext];

  const c = code.trim();
  if (/^<!doctype\s+html/i.test(c) || /<html[\s>]/i.test(c) || /<body[\s>]/i.test(c)) return "html";
  if (/^\s*[\{\[][\s\S]*[\}\]]\s*$/.test(c)) {
    try { JSON.parse(c); return "json"; } catch (e) {}
  }
  if (/public\s+class\s+\w+|System\.out\.print|import\s+java\./i.test(c)) return "java";
  if (/^\s*(def|class)\s+\w+.*:/m.test(c) || /^\s*(import|from)\s+\w+/m.test(c) || (/print\s*\(/i.test(c) && /:\s*$/m.test(c))) return "python";
  if (/function\s+\w+\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|document\.|console\.log/.test(c)) return "javascript";
  if (/[\.#]?[\w-]+\s*\{[^}]*:[^}]*\}/.test(c) || /@media|display\s*:/i.test(c)) return "css";
  return "unknown";
}

function lineAt(code, index) {
  return code.slice(0, index).split("\n").length;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

function issue(sev, title, line, desc, fix) {
  return { sev, title, line, desc, fix };
}

function stripCode(code, lang) {
  let out = "", i = 0;
  const n = code.length;
  const isPy = lang === "python";
  while (i < n) {
    const c = code[i], next = code[i + 1];

    if (!isPy && c === "/" && next === "/") {
      while (i < n && code[i] !== "\n") { out += " "; i++; }
      continue;
    }
    if (isPy && c === "#") {
      while (i < n && code[i] !== "\n") { out += " "; i++; }
      continue;
    }
    if (c === "/" && next === "*") {
      out += "  "; i += 2;
      while (i < n && !(code[i] === "*" && code[i + 1] === "/")) {
        out += code[i] === "\n" ? "\n" : " "; i++;
      }
      if (i < n) { out += "  "; i += 2; }
      continue;
    }
    if (lang === "html" && code.slice(i, i + 4) === "<!--") {
      while (i < n && code.slice(i, i + 3) !== "-->") {
        out += code[i] === "\n" ? "\n" : " "; i++;
      }
      if (i < n) { out += "   "; i += 3; }
      continue;
    }
    if (c === '"' || c === "'" || (c === "`" && !isPy)) {
      const q = c;
      out += " "; i++;
      while (i < n) {
        if (code[i] === "\\") {
          out += code[i + 1] === "\n" ? " \n" : "  ";
          i += 2; continue;
        }
        if (code[i] === q) { out += " "; i++; break; }
        out += code[i] === "\n" ? "\n" : " "; i++;
      }
      continue;
    }
    out += c; i++;
  }
  return out;
}

function checkBrackets(clean, original, issues) {
  const pairs = { ")": "(", "}": "{", "]": "[" };
  const stack = [];
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if ("({[".includes(ch)) {
      stack.push({ ch, i });
    } else if (")}]".includes(ch)) {
      if (!stack.length) {
        issues.push(issue("error", 'Thừa dấu đóng ngoặc "' + ch + '"',
          lineAt(original, i),
          'Có dấu đóng "' + ch + '" nhưng không có dấu mở "' + pairs[ch] + '" tương ứng trước đó.',
          'Xóa dấu <code>' + ch + '</code> thừa hoặc kiểm tra lại biểu thức phía trước.'));
      } else {
        const top = stack.pop();
        if (top.ch !== pairs[ch]) {
          issues.push(issue("error", "Sai cặp ngoặc",
            lineAt(original, i),
            'Gặp "' + ch + '" nhưng dấu mở gần nhất là "' + top.ch + '" (ở dòng ' + lineAt(original, top.i) + ').',
            'Đảm bảo mở bằng <code>' + pairs[ch] + '</code> thì đóng bằng <code>' + ch + '</code>.'));
        }
      }
    }
  }
  stack.forEach(item => {
    issues.push(issue("error", "Thiếu dấu đóng ngoặc",
      lineAt(original, item.i),
      'Dấu mở "' + item.ch + '" chưa được đóng.',
      'Thêm dấu đóng <code>' + ({ "(": ")", "{": "}", "[": "]" }[item.ch]) + '</code> tương ứng.'));
  });
}

function checkHTML(code) {
  const issues = [];
  const original = code;

  if (!/<!doctype\s+html/i.test(code)) {
    issues.push(issue("warning", "Thiếu khai báo DOCTYPE", 1,
      "File HTML chuẩn nên bắt đầu bằng <!DOCTYPE html>.",
      "Thêm dòng sau ở đầu file:<br><code>&lt;!DOCTYPE html&gt;</code>"));
  }

  const scriptBlocks = [];
  const styleBlocks = [];

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(code)) !== null) {
    if (!/src\s*=/.test(m[1]) && m[2].trim()) {
      scriptBlocks.push({
        content: m[2],
        startLine: lineAt(code, m.index)
      });
    }
  }

  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  while ((m = styleRe.exec(code)) !== null) {
    if (m[1].trim()) {
      styleBlocks.push({
        content: m[1],
        startLine: lineAt(code, m.index)
      });
    }
  }

  let masked = code.replace(/<!--[\s\S]*?-->/g, s => s.replace(/[^\n]/g, " "))
                    .replace(scriptRe, s => s.replace(/[^\n]/g, " "))
                    .replace(styleRe, s => s.replace(/[^\n]/g, " "));

  const voidTags = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
  const stack = [];
  let foundHtml = false, foundHead = false, foundBody = false;
  const ids = {};

  while ((m = tagRe.exec(masked)) !== null) {
    const fullStart = m.index;
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    const attrs = m[3] || "";
    const selfClose = /\/\s*$/.test(attrs);
    const ln = lineAt(original, fullStart);

    if (tag === "html") foundHtml = true;
    if (tag === "head") foundHead = true;
    if (tag === "body") foundBody = true;

    const quoteCount = (attrs.match(/"/g) || []).length;
    if (quoteCount % 2 !== 0) {
      issues.push(issue("warning", "Thuộc tính có dấu ngoặc kép chưa đóng trong thẻ <" + tag + ">",
        ln, 'Bên trong thẻ <' + tag + '> có số lượng dấu " lẻ.',
        "Kiểm tra lại giá trị thuộc tính, nhớ đóng đủ dấu ngoặc kép."));
    }

    if (!closing) {
      const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      if (idMatch) {
        const idVal = idMatch[1];
        if (ids[idVal]) {
          issues.push(issue("warning", 'Trùng id "' + idVal + '"',
            ln, "id này đã xuất hiện trước đó ở dòng " + ids[idVal] + ".",
            "Mỗi id chỉ nên xuất hiện một lần trong trang. Hãy đổi tên id hoặc dùng class."));
        } else {
          ids[idVal] = ln;
        }
      }
      if (tag === "img" && !/\balt\s*=/.test(attrs)) {
        issues.push(issue("warning", "Thẻ <img> thiếu thuộc tính alt",
          ln, "Ảnh nên có mô tả alt để tốt cho SEO và khi ảnh lỗi.",
          'Thêm thuộc tính alt, ví dụ: <code>&lt;img src="anh.jpg" alt="Mô tả ảnh"&gt;</code>'));
      }

      if (!voidTags.has(tag) && !selfClose) {
        stack.push({ tag, line: ln });
      }
    } else {
      if (voidTags.has(tag)) {
        issues.push(issue("warning", "Thẻ <" + tag + "> không cần thẻ đóng",
          ln, "Đây là thẻ rỗng (void), không có thẻ đóng </" + tag + ">.",
          "Xóa <code>&lt;/" + tag + "&gt;</code>."));
      } else {
        const last = stack.pop();
        if (!last) {
          issues.push(issue("error", "Thừa thẻ đóng </" + tag + ">",
            ln, "Không tìm thấy thẻ mở <" + tag + "> trước đó.",
            "Xóa thẻ đóng thừa hoặc kiểm tra lại cấu trúc."));
        } else if (last.tag !== tag) {
          issues.push(issue("error", "Thẻ đóng không khớp",
            ln, "Đang đóng </" + tag + "> nhưng thẻ mở gần nhất là <" + last.tag + "> (dòng " + last.line + ").",
            "Sửa lại thành <code>&lt;/" + last.tag + "&gt;</code> hoặc đóng đúng thứ tự lồng nhau."));
        }
      }
    }
  }

  stack.forEach(item => {
    issues.push(issue("error", "Thẻ <" + item.tag + "> chưa được đóng",
      item.line, "Thẻ mở <" + item.tag + "> ở dòng " + item.line + " không có thẻ đóng </" + item.tag + ">.",
      "Thêm <code>&lt;/" + item.tag + "&gt;</code> ở cuối nội dung của thẻ đó."));
  });

  if (code.trim() && (foundHtml || foundHead || foundBody || /<!doctype/i.test(code))) {
    if (!foundHtml) issues.push(issue("warning","Thiếu thẻ <html>",1,"Trang HTML chuẩn có thẻ <html> bao ngoài.",'Thêm <code>&lt;html lang="vi"&gt; ... &lt;/html&gt;</code>.'));
    if (!foundHead) issues.push(issue("warning","Thiếu thẻ <head>",1,"Phần <head> chứa title, meta, link CSS.","Thêm <code>&lt;head&gt;...&lt;/head&gt;</code> trước <code>&lt;body&gt;</code>."));
    if (!foundBody) issues.push(issue("warning","Thiếu thẻ <body>",1,"Nội dung hiển thị nên nằm trong <body>.","Bọc nội dung trang trong <code>&lt;body&gt;...&lt;/body&gt;</code>."));
    if (!/<meta[^>]+charset/i.test(code)) {
      issues.push(issue("info","Chưa khai báo charset UTF-8", 1,
        "Nên thêm meta charset để hiển thị tiếng Việt không bị lỗi font.",
        'Thêm vào &lt;head&gt;: <code>&lt;meta charset="UTF-8"&gt;</code>'));
    }
    if (!/viewport/i.test(code)) {
      issues.push(issue("info","Chưa có meta viewport", 1,
        "Thiếu viewport thì giao diện trên điện thoại sẽ bị thu nhỏ.",
        'Thêm vào &lt;head&gt;: <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;</code>'));
    }
  }

  styleBlocks.forEach(b => {
    const sub = checkCSS(b.content);
    sub.forEach(it => {
      it.line = (it.line || 1) + b.startLine - 1;
      it.title = "[CSS trong style] " + it.title;
      issues.push(it);
    });
  });
  scriptBlocks.forEach(b => {
    const sub = checkJS(b.content);
    sub.forEach(it => {
      it.line = (it.line || 1) + b.startLine - 1;
      it.title = "[JS trong script] " + it.title;
      issues.push(it);
    });
  });

  return issues;
}

function checkCSS(code) {
  const issues = [];
  const clean = stripCode(code, "css");
  checkBrackets(clean, code, issues);

  const lines = code.split("\n");
  const cleanLines = clean.split("\n");
  let depth = 0;

  for (let i = 0; i < cleanLines.length; i++) {
    const cl = cleanLines[i];
    const trimmed = cl.trim();
    const origTrim = lines[i].trim();

    const openBefore = depth;
    for (const ch of cl) {
      if (ch === "{") depth++;
      if (ch === "}") depth--;
    }

    if (!trimmed || trimmed.startsWith("/*") || trimmed.startsWith("@")) continue;

    if (openBefore > 0 && trimmed.includes(":") && !trimmed.endsWith(";") && !trimmed.includes("{") && !trimmed.endsWith("}") && !trimmed.endsWith(",")) {
      let j = i + 1;
      while (j < cleanLines.length && !cleanLines[j].trim()) j++;
      const next = j < cleanLines.length ? cleanLines[j].trim() : "";
      if (next && next !== "}" && !next.startsWith("}")) {
        issues.push(issue("error", "Có thể thiếu dấu chấm phẩy ;",
          i + 1, "Dòng <code>" + esc(origTrim.slice(0, 60)) + "</code> kết thúc bằng thuộc tính CSS nhưng thiếu <code>;</code>.",
          "Thêm <code>;</code> vào cuối dòng, ví dụ: <code>color: red;</code>"));
      }
    }

    const noUnit = origTrim.match(/^(width|height|margin|padding|font-size|border-radius|gap|top|left|right|bottom)\s*:\s*(-?\d*\.?\d+)\s*;?/i);
    if (noUnit && parseFloat(noUnit[2]) !== 0 && !/px|em|rem|%|vh|vw|pt|ch/i.test(noUnit[2])) {
      issues.push(issue("warning", "Giá trị số thiếu đơn vị",
        i + 1, "Thuộc tính <code>" + noUnit[1] + "</code> đang dùng số <code>" + noUnit[2] + "</code> không có đơn vị.",
        "Thêm đơn vị như <code>px</code>: <code>" + noUnit[1] + ": " + noUnit[2] + "px;</code>"));
    }

    if (openBefore > 0 && /^[a-zA-Z-]+\s*:\s*;?$/.test(trimmed)) {
      issues.push(issue("warning", "Thuộc tính CSS thiếu giá trị",
        i + 1, "Dòng <code>" + esc(origTrim) + "</code> có tên thuộc tính nhưng chưa có giá trị.",
        "Điền giá trị vào sau dấu hai chấm, ví dụ: <code>color: red;</code>"));
    }
  }

  return issues;
}

function checkJS(code) {
  const issues = [];

  const noModule = code.replace(/^\s*(import|export)\b.*$/gm, s => s.replace(/[^\n]/g, " "));
  try {
    new Function(noModule);
  } catch (err) {
    const msg = err.message || String(err);
    issues.push(issue("error", "Lỗi cú pháp JavaScript",
      1, "Trình duyệt báo: <code>" + esc(msg) + "</code>",
      "Kiểm tra lại các dòng quanh vị trí lỗi: thiếu ngoặc, thiếu dấu phẩy, thiếu dấu chấm phẩy hoặc gõ sai từ khóa."));
  }

  const clean = stripCode(code, "javascript");
  checkBrackets(clean, code, issues);

  const lines = code.split("\n");
  const cleanLines = clean.split("\n");

  for (let i = 0; i < cleanLines.length; i++) {
    const raw = lines[i];
    const cl = cleanLines[i];
    const t = cl.trim();
    if (!t) continue;

    if (/\bvar\s+\w+/.test(t)) {
      issues.push(issue("info", "Nên dùng let/const thay cho var",
        i + 1, "Biến khai báo bằng var dễ gây lỗi phạm vi.",
        "Đổi <code>var</code> thành <code>let</code> (nếu cần đổi giá trị) hoặc <code>const</code> (nếu không đổi)."));
    }

    if (/\b(if|while)\s*\([^=!<>]*[^=!<>]=[^=]/.test(t) && !/[=!<>]==|=>|<=|>=|!=/.test(t)) {
      issues.push(issue("warning", "Có thể nhầm dấu = với ===",
        i + 1, "Trong điều kiện <code>" + esc(raw.trim()) + "</code> có dấu <code>=</code> đơn.",
        "Dùng <code>===</code> để so sánh giá trị thay vì gán."));
    }

    if (/console\.log\s*\(/.test(t)) {
      issues.push(issue("info", "Còn console.log trong code",
        i + 1, "console.log thường dùng để debug, khi đưa lên web thật nên xóa.",
        "Xóa dòng <code>console.log(...)</code> trước khi hoàn thiện website."));
    }
  }

  return issues;
}

function checkPython(code) {
  const issues = [];
  const lines = code.split("\n");
  const clean = stripCode(code, "python");
  checkBrackets(clean, code, issues);

  let hasTab = false, hasSpaceIndent = false;

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    if (/^\t+/.test(raw)) hasTab = true;
    if (/^ +/.test(raw)) hasSpaceIndent = true;

    const blockRe = /^\s*(if|elif|else|for|while|def|class|try|except|finally|with)\b/;
    if (blockRe.test(raw)) {
      const noComment = raw.replace(/#.*$/, "").trim();
      if (!noComment.endsWith(":")) {
        issues.push(issue("error", "Thiếu dấu hai chấm : sau câu lệnh khối",
          lineNo, "Dòng <code>" + esc(trimmed.slice(0, 60)) + "</code> mở khối nhưng chưa kết thúc bằng <code>:</code>.",
          "Thêm <code>:</code> vào cuối dòng. Ví dụ: <code>if diem >= 5:</code>"));
      }
    }

    if (/^\s*print\s+["']/.test(raw)) {
      issues.push(issue("error", "Cú pháp print kiểu Python 2",
        lineNo, "Trong Python 3, print bắt buộc phải có dấu ngoặc đơn.",
        'Sửa thành: <code>print("Hello")</code>'));
    }

    if (/^\s*(if|elif|while)\s+[^=!<>]*[^=!<>]=[^=]/.test(raw) && !/==|!=|<=|>=/.test(raw)) {
      issues.push(issue("warning", "Có thể nhầm dấu = với ==",
        lineNo, "Điều kiện <code>" + esc(trimmed.slice(0, 60)) + "</code> dùng dấu <code>=</code> đơn.",
        "Dùng <code>==</code> để so sánh."));
    }

    if (/^\s*def\s+\w+\s*:/.test(raw)) {
      issues.push(issue("error", "Hàm def thiếu dấu ngoặc ()",
        lineNo, "Khai báo hàm trong Python cần có cặp ngoặc tròn.",
        "Sửa thành: <code>def ten_ham():</code>"));
    }
  });

  if (hasTab && hasSpaceIndent) {
    issues.push(issue("error", "Trộn tab và dấu cách khi thụt lề",
      1, "Python rất nhạy với thụt lề; trộn tab và space sẽ gây IndentationError.",
      "Chỉ dùng một kiểu thụt lề duy nhất (khuyên dùng 4 dấu cách cho mỗi cấp)."));
  }

  return issues;
}

function checkJava(code) {
  const issues = [];
  const clean = stripCode(code, "java");
  checkBrackets(clean, code, issues);

  const lines = code.split("\n");
  const cleanLines = clean.split("\n");

  if (/system\.out\.print/i.test(code)) {
    const idx = code.search(/system\.out\.print/i);
    issues.push(issue("error", "Sai chữ hoa/thường ở System.out",
      lineAt(code, idx), "Java phân biệt chữ hoa/thường, phải viết hoa chữ S.",
      'Sửa thành: <code>System.out.println("...");</code>'));
  }

  if (/public\s+class\s+\w+/.test(code)) {
    if (!/public\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s*\w+\s*\)/.test(code)) {
      issues.push(issue("warning", "Chưa thấy hàm main chuẩn",
        1, "Để chạy chương trình Java cần phương thức main đúng chuẩn.",
        "Thêm: <code>public static void main(String[] args) { ... }</code>"));
    }
  }

  let depth = 0;
  for (let i = 0; i < cleanLines.length; i++) {
    const cl = cleanLines[i].trim();
    const raw = lines[i].trim();
    const openBefore = depth;
    for (const ch of cleanLines[i]) {
      if (ch === "{") depth++;
      if (ch === "}") depth--;
    }
    if (!cl || openBefore === 0) continue;
    if (/^(if|for|while|switch|else|try|catch|finally|class|public|private|protected|static|final|@|return|import|package)/.test(raw)) continue;
    if (/[{};:,\(\)]$/.test(raw) || raw.endsWith(")")) continue;
    if (raw.includes("=") || raw.includes("(")) {
      issues.push(issue("warning", "Có thể thiếu dấu chấm phẩy ;",
        i + 1, "Dòng <code>" + esc(raw.slice(0, 60)) + "</code> có vẻ là câu lệnh nhưng không kết thúc bằng <code>;</code>.",
        "Thêm <code>;</code> vào cuối câu lệnh Java."));
    }
  }

  return issues;
}

function checkJSON(code) {
  const issues = [];
  try {
    JSON.parse(code);
  } catch (err) {
    let line = 1;
    const posMatch = String(err.message).match(/position\s+(\d+)/i);
    if (posMatch) line = lineAt(code, Number(posMatch[1]));
    issues.push(issue("error", "Lỗi cú pháp JSON", line,
      "JSON.parse báo: <code>" + esc(err.message) + "</code>",
      "Kiểm tra lại: thiếu dấu phẩy, thừa dấu phẩy cuối, thiếu ngoặc kép quanh tên khóa, hoặc dùng nháy đơn."));
  }
  return issues;
}

function runCheck() {
  const pasted = $("pasteInput").value;
  const code = pasted.trim() ? pasted : currentFile.content;
  const fileName = pasted.trim() ? (currentFile.name || "code_dan_vao.txt") : (currentFile.name || "file");

  if (!code.trim()) {
    alert("Bạn chưa chọn file hoặc dán code nào cả!");
    return;
  }

  const lang = detectLanguage(currentFile.name, code);
  const langNames = {
    html: "HTML", css: "CSS", javascript: "JavaScript",
    python: "Python", java: "Java", json: "JSON", unknown: "Không xác định"
  };

  let issues = [];
  if (lang === "html") issues = checkHTML(code);
  else if (lang === "css") issues = checkCSS(code);
  else if (lang === "javascript") issues = checkJS(code);
  else if (lang === "python") issues = checkPython(code);
  else if (lang === "java") issues = checkJava(code);
  else if (lang === "json") issues = checkJSON(code);
  else {
    issues.push(issue("info", "Không nhận diện được ngôn ngữ",
      1, "Không đoán được file này là HTML/CSS/JS/Python/Java/JSON.",
      "Hãy đặt đúng phần mở rộng file (.html, .css, .js, .py, .java, .json) hoặc kiểm tra lại nội dung."));
  }

  renderResult(fileName, langNames[lang], code, issues);
}

function renderResult(fileName, langName, code, issues) {
  const errors = issues.filter(i => i.sev === "error").length;
  const warnings = issues.filter(i => i.sev === "warning").length;
  const infos = issues.filter(i => i.sev === "info").length;
  const linesCount = code.split("\n").length;

  const summary = $("summaryCard");
  summary.className = "summary-card show " + (errors > 0 ? "bad" : "ok");
  summary.innerHTML =
    '<div class="summary-top">' +
      '<div class="file-name-display">📄 ' + esc(fileName) + '</div>' +
      '<span class="lang-badge">' + esc(langName) + '</span>' +
    '</div>' +
    '<div class="stats-row">' +
      '<span class="stat-pill">' + linesCount + ' dòng</span>' +
      '<span class="stat-pill err">🔴 ' + errors + ' lỗi</span>' +
      '<span class="stat-pill warn">🟡 ' + warnings + ' cảnh báo</span>' +
      '<span class="stat-pill info">🔵 ' + infos + ' gợi ý</span>' +
    '</div>';

  const okBanner = $("okBanner");
  const list = $("issueList");

  if (!issues.length) {
    okBanner.classList.add("show");
    list.innerHTML = "";
    return;
  }
  okBanner.classList.remove("show");

  const order = { error: 0, warning: 1, info: 2 };
  issues.sort((a, b) => (order[a.sev] - order[b.sev]) || ((a.line || 0) - (b.line || 0)));

  list.innerHTML = issues.map(it => {
    const sevLabel = it.sev === "error" ? "LỖI" : it.sev === "warning" ? "CẢNH BÁO" : "GỢI Ý";
    const icon = it.sev === "error" ? "🔴" : it.sev === "warning" ? "🟡" : "🔵";
    return '<div class="issue-card ' + it.sev + '">' +
      '<div class="issue-head">' +
        '<div class="issue-title">' + icon + ' ' + esc(it.title) + '</div>' +
        '<span class="issue-badge ' + it.sev + '">' + sevLabel + '</span>' +
      '</div>' +
      '<div class="issue-line">📍 <strong>Dòng ' + (it.line || "?") + '</strong></div>' +
      '<div class="issue-desc">' + it.desc + '</div>' +
      '<div class="issue-fix"><strong>💡 Cách sửa:</strong> ' + it.fix + '</div>' +
    '</div>';
  }).join("");
}

const dropZone = $("dropZone");
const fileInput = $("fileInput");
const fileChosen = $("fileChosen");

function handleFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    currentFile = { name: file.name, content: e.target.result };
    $("pasteInput").value = "";
    fileChosen.textContent = "✅ Đã chọn: " + file.name + " (" + Math.ceil(file.size / 1024) + " KB)";
    fileChosen.classList.add("show");
  };
  reader.readAsText(file, "UTF-8");
}

dropZone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

["dragenter", "dragover"].forEach(ev => {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach(ev => {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
  });
});
dropZone.addEventListener("drop", (e) => {
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleFile(e.dataTransfer.files[0]);
  }
});

$("checkBtn").addEventListener("click", runCheck);
$("clearBtn").addEventListener("click", () => {
  currentFile = { name: "", content: "" };
  $("pasteInput").value = "";
  fileInput.value = "";
  fileChosen.textContent = "";
  fileChosen.classList.remove("show");
  $("summaryCard").classList.remove("show");
  $("okBanner").classList.remove("show");
  $("issueList").innerHTML = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
});