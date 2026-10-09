const { app, BrowserWindow } = require("electron");
const { fork } = require("child_process");
const path = require("path");
const fs = require("fs");
const http = require("http");

const PORT = "3210";
let server;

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

function waitForServer(cb) {
  http
    .get(`http://127.0.0.1:${PORT}`, () => cb())
    .on("error", () => setTimeout(() => waitForServer(cb), 500));
}

app.whenReady().then(() => {
  const dir = path.join(process.resourcesPath, "server");

  server = fork(path.join(dir, "server.js"), [], {
    cwd: dir,
    env: {
      ...process.env,
      ...loadEnv(path.join(dir, ".env")),
      PORT,
      HOSTNAME: "127.0.0.1",
      NODE_ENV: "production",
    },
  });

  waitForServer(() => {
    const win = new BrowserWindow({ width: 1280, height: 800 });
    win.loadURL(`http://127.0.0.1:${PORT}`);
  });
});

app.on("window-all-closed", () => {
  if (server) server.kill();
  app.quit();
});
