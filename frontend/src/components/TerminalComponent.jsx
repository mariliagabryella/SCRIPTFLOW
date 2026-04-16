

import React, { useEffect, useRef, forwardRef, useImperativeHandle, useCallback } from "react";
import { Terminal } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import "xterm/css/xterm.css";
import { io } from "socket.io-client";
 
const TerminalComponent = forwardRef((_props, ref) => {
  const containerRef   = useRef(null);
  const socketRef      = useRef(null);
  const termRef        = useRef(null);
  const fitAddonRef    = useRef(null);
  const initializedRef = useRef(false); // guard: init only once
 
  // ── helpers ────────────────────────────────────────────────────────────
  const safeFit = useCallback(() => {
    const el = containerRef.current;
    if (!el || el.offsetWidth === 0 || el.offsetHeight === 0) return;
    fitAddonRef.current?.fit();
  }, []);
 
  // ── imperative API exposed to Admin ────────────────────────────────────
  useImperativeHandle(ref, () => ({
    runTest(filename, params = {}, flags = []) {
      if (!socketRef.current) return;
      termRef.current?.write("\r\n");
      socketRef.current.emit("run-test", { filename, params, flags });
    },
  }));
 
  // ── init xterm (called only when container has real dimensions) ─────────
  const initTerminal = useCallback(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
 
    const socket = io("http://localhost:3001");
    socketRef.current = socket;
 
    const term = new Terminal({
      cursorBlink:       true,
      disableStdin:      true,
      theme: {
        background:          "#060c18",
        foreground:          "#c4d4e8",
        cursor:              "#06b6d4",
        selectionBackground: "#1e3a5f",
        black:   "#0b1526", red:     "#f87171",
        green:   "#4ade80", yellow:  "#fbbf24",
        blue:    "#60a5fa", magenta: "#c084fc",
        cyan:    "#38bdf8", white:   "#e2e8f0",
        brightBlack:    "#2e4560", brightRed:     "#fca5a5",
        brightGreen:    "#86efac", brightYellow:  "#fde68a",
        brightBlue:     "#93c5fd", brightMagenta: "#d8b4fe",
        brightCyan:     "#67e8f9", brightWhite:   "#f1f5f9",
      },
      fontFamily:        '"JetBrains Mono", monospace',
      fontSize:          13,
      lineHeight:        1.55,
      scrollback:        2000,
      allowTransparency: true,
    });
 
    const fitAddon = new FitAddon();
    fitAddonRef.current = fitAddon;
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    termRef.current = term;
 
    // container is guaranteed visible here — safe to fit immediately
    fitAddon.fit();
    socket.emit("resize", { cols: term.cols, rows: term.rows });
 
    term.writeln("\x1b[36m── Terminal de teste ──────────────────────────────\x1b[0m");
    term.writeln('\x1b[90mCarrega "Testar" no editor para executar o script.\x1b[0m');
    term.writeln("");
 
    socket.on("output", (data) => term.write(data));
  }, []);
 
  // ── main effect ─────────────────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
 
    // IntersectionObserver — fires when the element enters the viewport/
    // becomes visible (e.g. user switches to the "editar script" tab)
    const intersectionObs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          requestAnimationFrame(() => {
            initTerminal();
            safeFit();
          });
        }
      },
      { threshold: 0 }
    );
    intersectionObs.observe(el);
 
    // ResizeObserver — re-fits whenever the container changes size
    const resizeObs = new ResizeObserver(() => safeFit());
    resizeObs.observe(el);
 
    const onWindowResize = () => {
      safeFit();
      const term   = termRef.current;
      const socket = socketRef.current;
      if (term && socket) {
        socket.emit("resize", { cols: term.cols, rows: term.rows });
      }
    };
    window.addEventListener("resize", onWindowResize);
 
    // If the element already has dimensions on mount, init right away
    if (el.offsetWidth > 0 && el.offsetHeight > 0) {
      requestAnimationFrame(() => {
        initTerminal();
        safeFit();
      });
    }
 
    return () => {
      window.removeEventListener("resize", onWindowResize);
      intersectionObs.disconnect();
      resizeObs.disconnect();
      socketRef.current?.disconnect();
      termRef.current?.dispose();
    };
  }, [initTerminal, safeFit]);
 
  return (
    <div
      ref={containerRef}
      style={{ width: "100%", minHeight: "220px" }}
    />
  );
});
 
TerminalComponent.displayName = "TerminalComponent";
export default TerminalComponent;