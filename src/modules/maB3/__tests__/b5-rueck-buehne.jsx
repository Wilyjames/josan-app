// M10-B5 (04.12.2026) — scène Chromium du geste Retour (rueckTaste.js). Données inventées.
// Trois montages réels de useRueckTaste : la cloche (fermée par clic extérieur, comme
// NotificationBell l.116), deux feuilles empilées, et une feuille qui se ferme par sa propre
// action en ouvrant la suivante dans le même rendu (MaterialMa : onArt → setBlatt(null) + setAlt).
/* eslint-disable react-refresh/only-export-components -- scène de banc construite une fois par vite, jamais rechargée à chaud */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { useRueckTaste } from "../rueckTaste.js";

function Glocke() {
  const [open, setOpen] = useState(false);
  const zu = useRueckTaste(open, () => setOpen(false));
  return (
    <section>
      <button id="g-auf" onClick={() => setOpen(true)}>Glocke</button>
      {open && <div id="g-panel"><button id="g-x" onClick={zu}>×</button></div>}
      <button id="g-draussen" onClick={() => setOpen(false)}>daneben</button>
    </section>
  );
}

function Stapel() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  useRueckTaste(a, () => setA(false));
  const zuB = useRueckTaste(b, () => setB(false));
  return (
    <section>
      <button id="s-a-auf" onClick={() => setA(true)}>A</button>
      <button id="s-b-auf" onClick={() => setB(true)}>B</button>
      {a && <div id="s-a">Blatt A</div>}
      {b && <div id="s-b"><button id="s-b-x" onClick={zuB}>×</button></div>}
    </section>
  );
}

function Wechsel() {
  const [x, setX] = useState(null);
  useRueckTaste(x === "a", () => setX(null));
  useRueckTaste(x === "b", () => setX(null));
  return (
    <section>
      <button id="w-a-auf" onClick={() => setX("a")}>A</button>
      {x === "a" && <div id="w-a"><button id="w-a-zu-b" onClick={() => setX("b")}>Artikel öffnen</button></div>}
      {x === "b" && <div id="w-b">Blatt B</div>}
    </section>
  );
}

history.replaceState({ ecran: "start" }, "");
history.pushState({ ecran: "liste" }, "");
const welche = new URLSearchParams(location.search).get("s") || "glocke";
const Teil = { glocke: Glocke, stapel: Stapel, wechsel: Wechsel }[welche];
createRoot(document.getElementById("root")).render(<Teil />);
window.__bereit = true;
