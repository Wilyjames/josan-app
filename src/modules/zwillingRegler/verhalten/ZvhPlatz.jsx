// CSS-BUERO (23.12.2026) — la carte du Zwilling en tête d'un écran arrive après lui (1,5 s pour Kosten & Erlöse) et poussait tout.
// Tant que rien n'est rendu dedans, ce cadre garde sa hauteur : celle vue la dernière fois dans cette session, sinon `hoehe`.
// Il ne lit rien, n'écrit rien, ne change ni la carte ni son calcul.
import "./zvhPlatz.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const GESEHEN = new Map(), WARTEN_MS = 8000;   // si la carte ne vient pas, la place se rend
export default function ZvhPlatz({ name, hoehe, children = null }) {
  const kasten = useRef(null);
  const [h] = useState(() => GESEHEN.get(name) || hoehe);
  useLayoutEffect(() => { const e = kasten.current; return () => { if (e && e.childElementCount && e.offsetHeight) GESEHEN.set(name, e.offsetHeight); }; }, [name]);
  const [zu, setZu] = useState(false);
  useEffect(() => { const t = setTimeout(() => setZu(true), WARTEN_MS); return () => clearTimeout(t); }, []);
  return <div ref={kasten} className="zvh-platz" data-anker="zwilling.platz" data-zu={zu ? "" : undefined} style={{ "--zvh-platz": `${h}px` }}>{children}</div>;
}
