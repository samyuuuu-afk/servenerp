const { app, BrowserWindow, dialog } = require("electron");
const { fork } = require("child_process");
const path = require("path");
const fs = require("fs");
const http = require("http");

const PORT = "3210";
const URL = `http://127.0.0.1:${PORT}`;
let server;
let win;
let quitting = false;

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
    .get(URL, (res) => {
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
  const logFile = path.join(app.getPath("userData"), "server.log");
  const logStream = fs.createWriteStream(logFile, { flags: "w" });

  win = new BrowserWindow({ width: 1280, height: 800 });
  win.loadURL(
    "data:text/html;charset=utf-8," +
      encodeURIComponent(
        "<body style='font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0'><h2>Starting ERP, please wait...</h2></body>"
      )
  );

  const dir = path.join(process.resourcesPath, "server");
  server = fork(path.join(dir, "server.js"), [], {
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
  server.stdout.pipe(logStream);
  server.stderr.pipe(logStream);

  server.on("exit", (code) => {
    if (quitting) return;
    dialog.showErrorBox(
      "ERP server stopped",
      `The server stopped (code ${code}).\n\nDetails are in:\n${logFile}`
    );
    app.quit();
  });

  waitForServer(
    () => win.loadURL(URL),
    () => {
      dialog.showErrorBox(
        "ERP did not start",
        `The server did not start within 60 seconds.\n\nDetails are in:\n${logFile}`
      );
      app.quit();
    }
  );
});

app.on("window-all-closed", () => app.quit());
