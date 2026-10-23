const { app, BrowserWindow, dialog } = require("electron");
const { fork } = require("child_process");
const path = require("path");
const fs = require("fs");
const http = require("http");

const PORT = "3210";
const SITE = `http://127.0.0.1:${PORT}`;
let server;
let win;
let quitting = false;
let output = "";

function loadEnv(file) {
  const env = {};
  if (!fs.existsSync(file)) return env;
  fs.readFileSync(file, "utf8")
    .split("\n")
    .forEach((line) => {
      const m = line.match(/^\s*([\w.]+)\s*=\s*(.*?)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    });
  return env;
}

function waitForServer(cb, onTimeout, tries = 0) {
  if (tries > 120) return onTimeout();
  http
    .get(SITE, (res) => {
      res.resume();
      cb();
    })
    .on("error", () => setTimeout(() => waitForServer(cb, onTimeout, tries + 1), 500));
}

app.on("before-quit", () => {
  quitting = true;
  if (server) server.kill();
});

app.whenReady().then(() => {
  win = new BrowserWindow({ width: 1280, height: 800 });
  win.loadURL(
    "data:text/html;charset=utf-8," +
      encodeURIComponent(
        "<body style='font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0'><h2>Starting ERP, please wait...</h2></body>"
      )
  );

  const dir = path.join(process.resourcesPath, "server");
  const serverJs = path.join(dir, "server.js");
  const hasNext = fs.existsSync(path.join(dir, "node_modules", "next"));

  if (!fs.existsSync(serverJs)) {
    const found = fs.existsSync(dir) ? fs.readdirSync(dir).join(", ") : "(folder missing)";
    dialog.showErrorBox("ERP files missing", `server.js not found in:\n${dir}\n\nFound: ${found}`);
    app.quit();
    return;
  }

  server = fork(serverJs, [], {
    cwd: dir,
    silent: true,
    env: {
      ...process.env,
      ...loadEnv(path.join(dir, ".env")),
      PORT,
      HOSTNAME: "127.0.0.1",
      NODE_ENV: "production",
    },
  });
  server.stdout.on("data", (d) => (output += d.toString()));
  server.stderr.on("data", (d) => (output += d.toString()));

  server.on("exit", (code) => {
    if (quitting) return;
    dialog.showErrorBox(
      "ERP server stopped",
      `Exit code ${code}. next module present: ${hasNext}\n\nLast output:\n${output.slice(-1500)}`
    );
    app.quit();
  });

  waitForServer(
    () => win.loadURL(SITE),
    () => {
      dialog.showErrorBox("ERP did not start", `No response after 60 seconds.\n\nLast output:\n${output.slice(-1500)}`);
      app.quit();
    }
  );
});

app.on("window-all-closed", () => app.quit());
