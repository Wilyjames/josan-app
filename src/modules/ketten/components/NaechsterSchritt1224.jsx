// A1 · 24.12.2026 — la carte du prochain pas, première de « Ersatz vorbereiten » : ce qu'il fait, ce qui ne se défait pas, et SON bouton (ketten:naechster_schritt_1224).
// Chaque pas reste un geste humain : un toucher, une étape. Rien n'enchaîne tout seul.
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { SCHRITT_WORT, STEUER_WORT, UNUMKEHRBAR_WORT, VORBEDINGUNG_WORT, WIRKUNG_WORT, fehlerText } from "../wortlaut.js";
import { KUNDE_FRAGE, KUNDE_JA, KUNDE_NEIN } from "../naechster1224.js";
import "./naechster1224.css";

const zurBestaetigung = () => { const e = document.querySelector('[data-anker="kette.start"]'); if (e) e.scrollIntoView({ behavior: "instant", block: "center" }); };
const wort = (t, c) => (c && t[c] ? tt(t[c]) : "");

/** Pourquoi le dernier essai n'est pas passé : la condition qui manque, par son nom ; sinon le motif de la porte. */
function grund(stand) {
  const r = stand && stand.refus; if (!r) return "";
  const fehlt = [...(r.offen || []), ...(r.ungelesen || [])].map((c) => wort(VORBEDINGUNG_WORT, c) || c);
  return fehlt.length ? `${tt("Fehlt noch")}: ${fehlt.join(" · ")}` : tt(fehlerText(r));
}

function Inhalt({ n, ersatz, total, laeuft, onSchritt, fehler, onSchliessen }) {
  const s = n.schritt, taste = (text, opt, art = "btn-prim") => <button type="button" className={art} disabled={laeuft} title={laeuft ? tt("Wird gerade ausgeführt …") : undefined} onClick={() => onSchritt(s.code, opt)}>{tt(text)}</button>;
  if (n.art === "wahl") return <><b>{tt("Gewählt")}: {ersatz}</b><p>{tt("Noch ist nichts eingetragen und niemand informiert.")}</p><div className="ns-tasten"><button type="button" className="btn-prim" onClick={zurBestaetigung}>{tt("Weiter zur Bestätigung")}</button></div></>;
  const zu = typeof onSchliessen === "function" ? <div className="ns-tasten"><button type="button" className="btn-ghost" onClick={onSchliessen}>{tt("Schließen")}</button></div> : null;
  if (n.art === "fertig") return <><b>{tt("Alles erledigt. Dieses Dossier ist geschlossen.")}</b>{zu}</>;
  if (n.art === "wartet") return <><b>{tt("Für dich ist hier nichts mehr zu tun")}</b>{n.saetze.map((x) => <p key={x}>{x}</p>)}<p>{tt("Das Dossier schließt sich danach von selbst.")}</p>{zu}</>;
  const fest = wort(UNUMKEHRBAR_WORT, s.zielUnumkehrbar || (s.umkehrbar ? "" : s.grundOhneUmkehr)), warum = grund(n.stand) || tt(fehler);
  return <>
    <b>{tt("Schritt")} {s.nr} {tt("von")} {total}: {n.art === "frage" ? tt(KUNDE_FRAGE) : wort(SCHRITT_WORT, s.label) || s.label}</b>
    {warum ? <p className="ns-grund" role="status">{warum}</p> : null}
    <p>{n.art === "frage" ? tt("Ja: Der Teamleiter bekommt eine Aufgabe und informiert den Kunden selbst.") : wort(WIRKUNG_WORT, s.wirkung)}{fest && n.art !== "frage" ? ` ${fest}` : ""}</p>
    <div className="ns-tasten">{n.art === "frage" ? <>{taste(KUNDE_JA, {})}{taste(KUNDE_NEIN, { kundeNein: true }, "btn-ghost")}</>
      : n.art === "wiederholen" ? taste(STEUER_WORT.wiederholenJa || "Ja, Schritt wiederholen", { wiederholen: true }) : taste("Ja, ausführen", {})}</div>
  </>;
}

export default function NaechsterSchritt({ naechster = null, ersatz = "", total = 0, laeuft = false, onSchritt = null, sendeKarte = null, fehler = "", onSchliessen = null }) {
  // Un pas de plus, ou un motif : la carte revient sous les yeux si elle n'y est pas en entier. Elle n'est collée nulle part.
  const ref = useRef(null), was = [sendeKarte ? "senden" : "", naechster && naechster.art, naechster && naechster.schritt && naechster.schritt.code].join("|");
  useEffect(() => { const e = ref.current; if (e && e.scrollIntoView) e.scrollIntoView({ block: "nearest" }); }, [was]);
  if (sendeKarte) return <div ref={ref} className="ns-karte" data-anker="kette.naechster" data-art="senden">{fehler ? <p className="ns-grund" role="status">{tt(fehler)}</p> : null}{sendeKarte}</div>;
  if (!naechster) return null;
  return <section ref={ref} className="ns-karte kf-item orange no-print" data-anker="kette.naechster" data-art={naechster.art} data-ton={["fertig", "wartet"].includes(naechster.art) ? "ruhig" : undefined} aria-label={tt("Als Nächstes")} aria-live="polite"><Inhalt n={naechster} ersatz={ersatz} total={total} laeuft={laeuft} onSchritt={onSchritt} fehler={fehler} onSchliessen={onSchliessen} /></section>;
}
