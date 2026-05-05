let currentTab = "html";

let code = {
    html: `<h1>Hello World</h1>
<h2>Drashti Thummar</h2>`,

    css: `h1 {
  color: red;
}`
};

const output = document.getElementById("output");

// ---------------- MONACO ----------------
require.config({
    paths: { vs: "https://unpkg.com/monaco-editor@latest/min/vs" }
});

require(["vs/editor/editor.main"], function () {

    window.editor = monaco.editor.create(document.getElementById("editor"), {
        value: code.html,
        language: "html",
        theme: "vs-dark",
        automaticLayout: true
    });

    editor.onDidChangeModelContent(() => {
        code[currentTab] = editor.getValue();
        runCode();
    });

    runCode();
});

// ---------------- SWITCH TAB ----------------
function switchTab(tab) {
    code[currentTab] = editor.getValue();
    currentTab = tab;

    editor.setValue(code[tab]);

    const map = {
        html: "html",
        css: "css"
    };

    monaco.editor.setModelLanguage(editor.getModel(), map[tab]);

    document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
    event.target.classList.add("active");
}

// ---------------- RUN PREVIEW ----------------
function runCode() {
    const doc = output.contentDocument;

    doc.open();
    doc.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>${code.css}</style>
    </head>
    <body>
      ${code.html}
    </body>
    </html>
  `);
    doc.close();
}

// ---------------- RESET ----------------
function resetTab() {
    const defaults = {
        html: "<h1>Hello World</h1>",
        css: "h1 { color:red; }"
    };

    code[currentTab] = defaults[currentTab];
    editor.setValue(code[currentTab]);
}

// ---------------- FORMAT ----------------
function formatCode() {
    editor.getAction("editor.action.formatDocument").run();
}

// ---------------- THEME ----------------
function toggleTheme() {
    document.body.classList.toggle("light");
    document.body.classList.toggle("dark");

    monaco.editor.setTheme(
        document.body.classList.contains("light") ? "vs" : "vs-dark"
    );
}

// ---------------- RESIZER ----------------
const resizer = document.getElementById("resizer");
const editorDiv = document.querySelector(".editor");

resizer.addEventListener("mousedown", () => {
    document.onmousemove = (e) => {
        editorDiv.style.width = e.clientX + "px";
    };
    document.onmouseup = () => document.onmousemove = null;
});

// ---------------- DOWNLOAD (FINAL FIX) ----------------
function downloadProject() {

    // Ask project name
    let name = prompt("Enter project name:", "my-project");
    if (!name) name = "my-project";

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <title>${name}</title>
  <style>
${code.css}
  </style>
</head>
<body>

${code.html}

</body>
</html>`;

    downloadFile(name + ".html", htmlContent);
}

// ---------------- FILE DOWNLOAD HELPER ----------------
function downloadFile(filename, content) {
    const blob = new Blob([content], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;

    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}