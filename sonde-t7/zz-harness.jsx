import React from "react"; import { createRoot } from "react-dom/client";
import OfflineLeiste from "/src/components/OfflineLeiste.jsx";
import FrageHost from "/src/components/FrageHost.jsx";
window.__log = [];
const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
class B extends React.Component { constructor(p) { super(p); this.state = { e: null }; } static getDerivedStateFromError(e) { window.__log.push("boundary " + (e && e.message)); return { e }; }
  render() { return this.state.e ? React.createElement("pre", { id: "err" }, String(this.state.e && this.state.e.message)) : this.props.children; } }
createRoot(document.getElementById("r"), { onUncaughtError: (e) => window.__log.push("uncaught " + e.message), onCaughtError: (e) => window.__log.push("caught " + e.message) })
  .render(React.createElement(B, null, React.createElement(React.Fragment, null, React.createElement(OfflineLeiste), React.createElement(FrageHost))));
window.__gerendert = true;
