// ============================================================
//  L10 P-V2-ASSISTENT-STIMME · 21.12.2026 — le BLOC « Josan-Assistent fragen » du lieu « Stimme » du Planspiel (monté par
//  planspiel1215/host/assistentStimmeAnsicht1221.jsx, clé planspiel:v2_assistent_stimme_1221 AN seulement ; AUS : jamais chargé).
//  Dans v2/ansicht pour que l'hôte du Planspiel ne lise la V2 que par un écran (bancs v2/zeit V2_HOSTS et lot6-konvergenz).
//  Une question (tapée ou un exemple par type), la réponse du lecteur EXISTANT de l'Assistent
//  (V2_DOMAENE.leser de v2/anschluss/assistent.js : v2Antworten + son cadre ; sa clé concept:v2_assistent_1218), sur l'état que
//  l'app a déjà chargé (appStand). Rien n'est exécuté ni écrit. Rem et var(--fs-*), 1px seulement ; aucune liste déroulante.
// ============================================================
import { useState } from "react";
import { V2_DOMAENE } from "../../anschluss/assistent.js";
import { v2AssistentAn, V2_ASSISTENT } from "../../anschluss/schalter.js";
import { appStand } from "../../anschluss/appStand.js";
import { rahmenZeilen } from "../../gedaechtnis/rahmenZeilen.js";

export const BLOCK_ID = "ps-assistent-1221";
export const TEXT = Object.freeze({
  titel: "Josan-Assistent fragen",
  satz: "Stell eine Frage zur Woche. Josan antwortet mit den Zahlen des Zwillings und sagt, woher sie kommen. Josan führt nichts aus: eine Bitte um eine Aktion wird nur geprüft.",
  beispiele: "Beispiele, eines je Fragetyp",
  eingabe: "Deine Frage",
  fragen: "Fragen",
  leer: "Noch keine Frage gestellt.",
  rahmen: "So wurde gerechnet",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
});
/** Un exemple par type de question du concept 15.3 (gedaechtnis/assistent.js FRAGETYPEN), plus « einstellen » et une demande de geste. */
export const BEISPIELE = Object.freeze([
  { typ: "baustelle_annehmen", wort: "Baustelle annehmen?", frage: "Können wir die neue Baustelle annehmen?" },
  { typ: "bestaetigungen_sinken", wort: "Bestätigungen sinken", frage: "Warum sinken die Bestätigungen?" },
  { typ: "entscheidungen_vor", wort: "Entscheidungen bis …", frage: "Welche Entscheidungen muss ich bis 12 Uhr treffen?" },
  { typ: "fahrer_faellt_aus", wort: "Fahrer fällt aus", frage: "Was tun, wenn ein Fahrer ausfällt?" },
  { typ: "investition", wort: "Anschaffung", frage: "Sollen wir ein zweites Fahrzeug anschaffen?" },
  { typ: "nach_entscheidung", wort: "Nach der Entscheidung", frage: "Was ist nach meiner Entscheidung passiert?" },
  { typ: "einstellen", wort: "Personal einstellen?", frage: "Sollen wir Personal einstellen?" },
  { typ: "anwendung", wort: "Aktion (nur geprüft)", frage: "Trag die Schicht jetzt in den Wochenplan ein." },
]);

export const ASSISTENT_CSS = `
.ps1215 .ps-as{display:flex;flex-direction:column;gap:.75rem;margin:.75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.875rem;color:var(--tx-body,#B9CEDC)}
.ps1215 .ps-as h2{margin:0;font-size:var(--fs-lg);line-height:1.25;color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as h3{margin:0;font-size:var(--fs-md);line-height:1.3;color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as p{margin:0;font-size:var(--fs-sm);line-height:1.4}
.ps1215 .ps-as-aus{padding:.5rem .75rem;border:1px dashed var(--ps-rand2,#2A4A61);border-radius:.625rem;color:var(--tx-muted,#8FA6B8)}
.ps1215 .ps-as-reihe{display:flex;flex-wrap:wrap;gap:.375rem}
.ps1215 .ps-as-reihe button,.ps1215 .ps-as-form button{min-height:2.75rem;padding:.375rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-sm);cursor:pointer;text-align:left}
.ps1215 .ps-as-reihe button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#E8F1F7)}
.ps1215 .ps-as-form{display:flex;flex-direction:column;gap:.375rem}
.ps1215 .ps-as-form label{font-size:var(--fs-sm)}
.ps1215 .ps-as-form input{min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.625rem;background:transparent;color:inherit;font:inherit;font-size:var(--fs-md);min-width:0}
.ps1215 .ps-as-antwort{display:flex;flex-direction:column;gap:.375rem;padding:.625rem .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.75rem}
.ps1215 .ps-as-antwort b{color:var(--tinte,#E8F1F7);font-size:var(--fs-md)}
.ps1215 .ps-as-antwort ul{margin:0;padding-left:1.125rem;display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm);overflow-wrap:anywhere}
`;

/** L'état que l'app a déjà chargé, à la forme `welt` de l'Assistent (standAusWelt) ; rien lu → welt sans data (« nicht gelesen »). */
export function weltAusStand(s, jetzt) {
  if (!s || typeof s !== "object" || !Array.isArray(s.weeks)) return { jetzt };
  return { data: { weeks: s.weeks, stammdaten: s.sd || null }, verfuegbarkeit: s.verf || null, antraege: Array.isArray(s.antraege) ? s.antraege : null, qualis: Array.isArray(s.qualis) ? s.qualis : null, jetzt };
}

function Antwort({ a }) {
  if (!a) return <p role="status">{TEXT.leer}</p>;
  const zeilen = Array.isArray(a.zeilen) ? a.zeilen.filter((z) => z && !z.rahmen) : [];
  const rahmen = a.rahmen ? rahmenZeilen(a.rahmen) : [];
  return (
    <div className="ps-as-antwort" role="status" data-ps-antwort="" data-gemessen={a.gemessen ? "ja" : "nein"}>
      <b>{a.kopf}</b>
      {zeilen.length ? <ul>{zeilen.map((z, i) => <li key={i}>{z.text}</li>)}</ul> : null}
      {a.grenze ? <p>{a.grenze}</p> : null}
      {rahmen.length ? <><h3>{TEXT.rahmen}</h3><ul data-ps-rahmen="">{rahmen.map((z, i) => <li key={i}>{z.text}</li>)}</ul></> : null}
    </div>
  );
}

/** Le bloc ; `leser`, `an`, `stand`, `jetzt` : portes des bancs (sinon l'app). `anfang` : la question déjà posée (bancs). */
export function AssistentBlock({ leser = V2_DOMAENE.leser, an = v2AssistentAn, stand = appStand, jetzt = () => new Date(), anfang = "" } = {}) {
  let k = false; try { k = an() === true; } catch { k = false; }
  const fragen = (t) => { try { return leser({ text: t }, weltAusStand(stand(), jetzt())); } catch { return { gemessen: false, kopf: "Antwort nicht gelesen: der Leser hat keine Antwort gegeben.", zeilen: [] }; } };
  const [text, setText] = useState(anfang);
  const [antwort, setAntwort] = useState(() => (k && anfang ? fragen(anfang) : null));
  const [typ, setTyp] = useState(null);
  const los = (t, ty = null) => { setText(t); setTyp(ty); setAntwort(fragen(t)); };
  return (
    <section className="ps-as" id={BLOCK_ID} data-ps-assistent="" aria-label={TEXT.titel}>
      <style>{ASSISTENT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      {!k ? <p className="ps-as-aus" role="note" data-aus={V2_ASSISTENT}>{TEXT.aus(V2_ASSISTENT)}</p> : (
        <>
          <h3>{TEXT.beispiele}</h3>
          <div className="ps-as-reihe">{BEISPIELE.map((b) => <button key={b.typ} type="button" data-typ={b.typ} aria-pressed={typ === b.typ} onClick={() => los(b.frage, b.typ)}>{b.wort}</button>)}</div>
          <form className="ps-as-form" onSubmit={(e) => { e.preventDefault(); if (text.trim()) los(text.trim()); }}>
            <label htmlFor="ps-as-frage">{TEXT.eingabe}</label>
            <input id="ps-as-frage" type="text" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
            <button type="submit" data-geste="planspiel-assistent-fragen">{TEXT.fragen}</button>
          </form>
          <Antwort a={antwort} />
        </>
      )}
    </section>
  );
}
