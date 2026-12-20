// M13 (03.12) — scène du banc josanwahl-ref-1203 : trois JosanWahl, l'une avec un ref OBJET, l'une avec un ref
// FONCTION, l'une sans ref (témoin : rien ne change pour les appelants d'hier). Construite par vite, servie en local.
/* eslint-disable react-refresh/only-export-components -- scène de banc construite une fois par vite, jamais rechargée à chaud */
import { createRoot } from "react-dom/client";
import { createRef, useState } from "react";
import JosanWahl from "../JosanWahl.jsx";

const objRef = createRef();
window.__objRef = objRef;
window.__fnRef = [];
const fnRef = (el) => { window.__fnRef.push(el); };

function Wahl({ name, ...p }) {
  const [v, setV] = useState("a");
  return (
    <JosanWahl value={v} onChange={(e) => setV(e.target.value)} data-t={name} {...p}>
      <option value="a">Alpha</option>
      <option value="b">Beta</option>
      <option value="c">Gamma</option>
    </JosanWahl>
  );
}

createRoot(document.getElementById("root")).render(
  <div style={{ padding: 20 }}>
    <Wahl name="obj" ref={objRef} />
    <Wahl name="fn" ref={fnRef} />
    <Wahl name="ohne" />
    <p id="draussen" style={{ marginTop: 300, height: 80 }}>draußen</p>
  </div>,
);
