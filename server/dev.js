import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const apiProc = spawn("node", ["server/index.js"], {
  cwd: rootDir,
  stdio: "inherit",
  env: { ...process.env, PORT: process.env.PORT ?? "3001" },
});

const viteBin = path.join(rootDir, "node_modules", "vite", "bin", "vite.js");

const viteProc = spawn(process.execPath, [viteBin], {
  cwd: rootDir,
  stdio: "inherit",
  env: process.env,
});

function shutdown(signal) {
  apiProc.kill(signal);
  viteProc.kill(signal);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

apiProc.on("exit", (code) => {
  if (code && code !== 0) process.exitCode = code;
  viteProc.kill("SIGTERM");
});

viteProc.on("exit", (code) => {
  if (code && code !== 0) process.exitCode = code;
  apiProc.kill("SIGTERM");
});
