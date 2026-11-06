import React from "react"; import { createRoot } from "react-dom/client";
import OfflineLeiste from "/src/components/OfflineLeiste.jsx";
window.__log = [];
class B extends React.Component { constructor(p) { super(p); this.state = { e: null }; } static getDerivedStateFromError(e) { window.__log.push("boundary " + (e && e.message)); return { e }; }
  render() { return this.state.e ? React.createElement("pre", { id: "err" }, String(this.state.e && this.state.e.message)) : this.props.children; } }
const onRender = (id, phase) => window.__log.push("render " + phase);
createRoot(document.getElementById("r"), { onUncaughtError: (e) => window.__log.push("uncaught " + e.message), onCaughtError: (e) => window.__log.push("caught " + e.message), onRecoverableError: (e) => window.__log.push("recov " + e.message) })
  .render(React.createElement(B, null, React.createElement(React.Profiler, { id: "o", onRender }, React.createElement(OfflineLeiste))));
window.__gerendert = true;
