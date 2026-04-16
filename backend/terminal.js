import pty from "node-pty";
import os from "os";

export function runScript(scriptPath, args = [], envVars = {}, onData, onExit) {
  const shell = os.platform() === "win32" ? "powershell.exe" : "bash";

  const ptyProcess = pty.spawn(shell, [scriptPath, ...args], {
    name: "xterm-color",
    cols: 120,
    rows: 30,
    cwd: process.cwd(),
    env: { ...process.env, ...envVars },
  });

  ptyProcess.onData((data) => onData(data));
  ptyProcess.onExit(({ exitCode }) => onExit(exitCode));

  return ptyProcess;
}