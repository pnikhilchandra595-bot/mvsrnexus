/* Pyodide Web Worker — lazy-loaded only when user runs Python */
let pyodideReadyPromise = null;

async function ensurePyodide() {
  if (!pyodideReadyPromise) {
    importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js");
    pyodideReadyPromise = loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/",
    }).then(async (py) => {
      await py.loadPackage("numpy");
      return py;
    });
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const { id, code } = event.data;
  try {
    self.postMessage({ id, type: "status", text: "Loading Python runtime (NumPy)..." });
    const py = await ensurePyodide();

    let stdout = "";
    let stderr = "";
    py.setStdout({
      batched: (msg) => {
        stdout += msg + "\n";
      },
    });
    py.setStderr({
      batched: (msg) => {
        stderr += msg + "\n";
      },
    });

    self.postMessage({ id, type: "status", text: "Running..." });
    await py.runPythonAsync(code);
    self.postMessage({ id, type: "result", stdout, stderr });
  } catch (err) {
    self.postMessage({
      id,
      type: "result",
      stdout: "",
      stderr: err && err.message ? err.message : String(err),
    });
  }
};
