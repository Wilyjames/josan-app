// CSS-BUERO (23.12.2026) — la carte du Zwilling en tête d'un écran arrive après lui (1,5 s pour Kosten & Erlöse) et poussait tout.
// Tant que rien n'est rendu dedans, ce cadre garde sa hauteur : celle vue la dernière fois dans cette session, sinon `hoehe`.
// Il ne lit rien, n'écrit rien, ne change ni la carte ni son calcul.
import "./zvhPlatz.css";
import { useLayoutEffect, useRef, useState } from "react";

const GESEHEN = new Map();
export default function ZvhPlatz({ name, hoehe, children = null }) {
  const kasten = useRef(null);
  const [h] = useState(() => GESEHEN.get(name) || hoehe);
  useLayoutEffect(() => { const e = kasten.current; return () => { if (e && e.childElementCount && e.offsetHeight) GESEHEN.set(name, e.offsetHeight); }; }, [name]);
  return <div ref={kasten} className="zvh-platz" data-anker="zwilling.platz" style={{ "--zvh-platz": `${h}px` }}>{children}</div>;
}
