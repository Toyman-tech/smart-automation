import { spawn } from "node:child_process";

const isWindows = process.platform === "win32";

const mlProc = spawn(
  "python",
  ["-m", "uvicorn", "api.predict:app", "--reload", "--port", "8000"],
  { stdio: "inherit" }
);

const nextProc = spawn(
  isWindows ? "npx.cmd" : "npx",
  ["next", "dev"],
  { stdio: "inherit", shell: isWindows }
);

let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const proc of [mlProc, nextProc]) {
    if (!proc.killed) {
      proc.kill("SIGTERM");
    }
  }
  process.exit(exitCode);
}

mlProc.on("error", (err) => {
  console.error("Failed to start Python ML API (uvicorn):", err.message);
  shutdown(1);
});

nextProc.on("error", (err) => {
  console.error("Failed to start Next.js dev server:", err.message);
  shutdown(1);
});

mlProc.on("exit", (code) => {
  if (!shuttingDown && code && code !== 0) {
    console.error(`Python ML API exited with code ${code}`);
    shutdown(code);
  }
});

nextProc.on("exit", (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0);
  }
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
