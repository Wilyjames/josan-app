// MA-TELEFON 24.12.2026 (ordre du Chef) — pendant que Josan écoute : qu'il écoute, et ce qu'il a compris, mot après mot, au-dessus du champ (josanUntenCss.js).
// Rien ici n'écoute ni n'envoie : `an` et `text` viennent d'AssistentFrage, la voix reste à stimme.js.
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { endeZeigen, insBild } from "../insBild.js"; import { mitwachsen } from "../unterwegs.js"; import { RUHE_MA } from "../premium/teil-ruhe1224.js";

const letzteKarte = () => { const l = document.querySelectorAll(".ja .ja-faden>.ja-wechsel"); return l[l.length - 1] || null; };
/** Le clavier s'ouvre ou se ferme : la dernière réponse, si on la regarde, garde sa question et ses boutons (« Ja ») au-dessus de la barre. */
function beiTastatur() {
  const karte = letzteKarte(); if (!karte || !karte.scrollIntoView) return;
  const r = karte.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
  if (endeZeigen(karte)) karte.scrollIntoView({ block: document.documentElement.hasAttribute("data-tastatur") ? "end" : "nearest", behavior: "instant" });
}
/** Le premier appui : la reconnaissance arrive sur l'appareil. Au bureau ce mot est dans le champ vide. */
export const ladeWort = (a) => a < 0 ? tt("Gehört. Wily antwortet gleich …") : (a > 0 && a < 1 ? `${tt("Sprache wird geladen …")} ${Math.round(a * 100)} %` : tt("Einen Moment …"));
const TELEFON = "(max-width:1023px)";

/** L'habit calme de la réponse chez le Mitarbeiter : posé une fois, avec l'assistant (rien au démarrage de l'app). */
function maStil(d = document) { if (!d.querySelector(".maapp") || d.getElementById("ja-ruhe-1224")) return; const st = d.createElement("style"); st.id = "ja-ruhe-1224"; st.textContent = RUHE_MA; d.head.appendChild(st); }
export default function JosanHoert({ an, text, frage = null, laedt = null, mb = 0 }) {
  useEffect(() => { maStil(); }, []);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null; if (!vv || !vv.addEventListener) return undefined;
    let hoch = vv.height, uhr = 0;
    const neu = () => { const h = vv.height; if (Math.abs(h - hoch) < 80) return; hoch = h; clearTimeout(uhr); uhr = setTimeout(beiTastatur, 120); };   // pas la barre d'adresse : un clavier
    vv.addEventListener("resize", neu);
    return () => { vv.removeEventListener("resize", neu); clearTimeout(uhr); };
  }, []);
  // Mitarbeiter (`frage` : le numéro de sa dernière question, son fil n'en garde qu'une ; rien au bureau, qui a déjà ce saut) : une question neuve commence en haut, avec son titre, et ses boutons restent au-dessus de la barre.
  // Le mot du matin, posé tout seul à l'ouverture (rien → la première), ne fait pas bouger la page.
  const vorher = useRef(frage);
  useEffect(() => {
    const war = vorher.current; vorher.current = frage;
    if (!war || !frage || frage === war || typeof window === "undefined" || !window.matchMedia || !window.matchMedia(TELEFON).matches) return undefined;
    let aus = null; const id = requestAnimationFrame(() => { const karte = letzteKarte(); if (!karte) return; insBild(karte); if (karte.nextElementSibling) aus = mitwachsen(karte.nextElementSibling); });
    return () => { cancelAnimationFrame(id); if (aus) aus(); };
  }, [frage]);
  if (!an) return null;
  if (laedt != null) return <div className="ja-hoert" data-anker="assistent.hoert" data-laedt=""><i aria-hidden="true" /><b role="status">{tt(laedt < 0 ? "Gehört. Wily antwortet gleich …" : laedt > 0 && laedt < 1 ? "Sprache wird geladen …" : "Einen Moment …")}</b>
    {laedt > 0 && laedt < 1 ? <><small aria-hidden="true">{Math.round(laedt * 100)} %</small><progress max="1" value={laedt} aria-label={tt("Sprache wird geladen …")} /><span>{tt("Nur beim ersten Mal")}{mb ? ` (${Math.round(mb)} MB)` : ""}. {tt("Sprich, sobald hier „Ich höre zu“ steht.")}</span></> : null}</div>;
  return <div className="ja-hoert" data-anker="assistent.hoert"><i aria-hidden="true" /><b role="status">{tt("Ich höre zu …")}</b>{String(text || "").trim() ? <span><em>{text}</em></span> : null}</div>;
}
