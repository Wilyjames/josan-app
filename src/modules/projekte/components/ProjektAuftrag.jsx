// ============================================================
//  C2-PS-KONZEPT-ENTSCHEIDUNG-2 · mission 2 (22.12.2026) — « AUFTRAG — ART UND VERTRAGSPRIORITÄT » dans le détail d'un
//  projet (ProjekteBereich, sous le réglage LN). Concept V2 ch. 2 Q1 et 5.1 / 7.6 : la saisie vit dans le contrat client,
//  c'est-à-dire le projet. Rendu SEULEMENT sous la clé planspiel:konzept_auftrag_daten_1222 (l'appelant la garde ;
//  AUS = rien, l'écran d'aujourd'hui). Écrit public.projekt_auftrag (droit projekte.write, jugé aussi par la base) ;
//  qui peut seulement lire voit les valeurs sans bouton. Des boutons, jamais de <select>. Vide = « nicht hinterlegt ».
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { AUFTRAGSARTEN, PRIORITAETEN, NICHT_HINTERLEGT, auftragLesen, vertragsdatenSpeichern, auftragDatenAn, darfVertragsdaten } from "../vertragsdaten.js";

export { auftragDatenAn, darfVertragsdaten };

export default function ProjektAuftrag({ projekt, darf = false, lesen = auftragLesen, schreiben = null }) {
  const id = projekt && projekt.id != null ? String(projekt.id) : "";
  const [stand, setStand] = useState({ geladen: false, ok: false, wert: null });
  const [meldung, setMeldung] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => {
    let lebt = true;
    setStand({ geladen: false, ok: false, wert: null }); setMeldung("");
    if (!id) return undefined;
    Promise.resolve(lesen(id)).then((r) => { if (lebt) setStand({ geladen: true, ok: !!(r && r.ok), wert: r && r.ok ? r.wert : null }); },
      () => { if (lebt) setStand({ geladen: true, ok: false, wert: null }); });
    return () => { lebt = false; };
  }, [id, lesen]);
  if (!id) return null;
  const w = stand.wert;
  const setzen = async (aenderung) => {
    if (!darf || laeuft || !stand.ok) return;
    setLaeuft(true); setMeldung("");
    try {
      const r = schreiben ? await schreiben(id, w, aenderung) : await vertragsdatenSpeichern(id, w, aenderung);   // `schreiben` : porte du banc ; appel direct = visible au scan des Abläufe
      if (r && r.ok) { setStand({ geladen: true, ok: true, wert: r.wert }); setMeldung(tt("Gespeichert.")); }
      else setMeldung(tt((r && r.text) || "Nicht gespeichert."));
    } finally { setLaeuft(false); }
  };
  const knopf = (aktiv, text, onClick, key, data) => (
    <button key={key} type="button" className={aktiv ? "btn-dark sm" : "btn-ghost sm"} aria-pressed={aktiv} disabled={!darf || laeuft} title={!darf ? tt("Art und Priorität stellen Geschäftsführung, Administrator und Projektmanager ein.") : undefined} onClick={onClick} {...data}>{aktiv ? "✓ " : ""}{tt(text)}</button>
  );
  return (
    <section className="sec" data-projekt-auftrag="">
      <div className="sec-h"><span className="sec-n">{secIkone("📑")}</span><span className="sec-t">{tt("AUFTRAG — ART UND VERTRAGSPRIORITÄT")}</span></div>
      <div className="sec-b">
        {!stand.geladen ? <p className="pa2-hinweis">{tt("wird geladen …")}</p>
          : !stand.ok ? <p className="pa2-hinweis" data-auftrag-stand="nicht-gelesen">{tt("Art des Auftrags und Vertragspriorität: nicht gelesen")}</p>
          : (
            <>
              <p className="pa2-hinweis">{tt("Was der Kunde bestellt hat und wie wichtig der Vertrag ist. Die Lage zeigt die Art je Einsatz; ohne Eintrag: nicht hinterlegt.")}</p>
              <div style={{ margin: ".6rem 0 .35rem" }}><span className="lbl">{tt("Art des Auftrags")}</span> <b data-auftrag-art={w.art || ""}>{tt(w.artText)}</b></div>
              {darf && (
                <div className="no-print" role="group" aria-label={tt("Art des Auftrags")} style={{ display: "flex", flexWrap: "wrap", gap: ".4rem" }}>
                  {AUFTRAGSARTEN.map((a) => knopf(w.art === a.key, a.text, () => setzen({ art: a.key }), a.key, { "data-art-knopf": a.key, title: tt(a.hilfe) }))}
                  {knopf(w.art == null, NICHT_HINTERLEGT, () => setzen({ art: null }), "leer", { "data-art-knopf": "" })}
                </div>
              )}
              <div style={{ margin: ".9rem 0 .35rem" }}><span className="lbl">{tt("Vertragspriorität")}</span> <b data-auftrag-prioritaet={w.prioritaet || ""}>{tt(w.prioritaetText)}</b></div>
              {darf && (
                <div className="no-print" role="group" aria-label={tt("Vertragspriorität")} style={{ display: "flex", flexWrap: "wrap", gap: ".4rem" }}>
                  {PRIORITAETEN.map((p) => knopf(w.prioritaet === p, p === 1 ? "1 (höchste)" : String(p), () => setzen({ prioritaet: p }), `p${p}`, { "data-prio-knopf": String(p) }))}
                  {knopf(w.prioritaet == null, NICHT_HINTERLEGT, () => setzen({ prioritaet: null }), "pleer", { "data-prio-knopf": "" })}
                </div>
              )}
              {!darf && <p className="pa2-hinweis">{tt("Art und Priorität stellen Geschäftsführung, Administrator und Projektmanager ein.")}</p>}
            </>
          )}
        {meldung && <p className="pa2-hinweis" role="status">{meldung}</p>}
      </div>
    </section>
  );
}
