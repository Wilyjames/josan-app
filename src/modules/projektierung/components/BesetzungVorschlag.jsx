// ============================================================
//  PROJEKTIERUNG · LES POSTES DU PLAN ET LA PROPOSITION DE PERSONNEL (écran)
//
//  Concept d'optimisation, Baustein 4 (17.11.2026). Sous chaque Schicht de
//  l'Abgleich où il manque du monde :
//    · ce qui manque, dit dans les fonctions du Wochenplan (« 1 × 150 SA ») ;
//    · « Positionen im Wochenplan anlegen » : les postes ouverts, sans nom ;
//    · « Besetzung vorschlagen » : qui la maison proposerait (son brouillon,
//      par sa porte), avec les raisons lues et ceux qui viennent ensuite.
//  Les noms ne se posent pas ici : le bouton « Im Wochenplan besetzen » mène
//  au Kasten, où le Planungsassistent propose les mêmes personnes et écrit
//  par la porte de la maison.
//
//  Le calcul : besetzungVorschlag.js. Monté seulement quand la clé
//  `projektierung:besetzung_vorschlag` est allumée.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { besetzungVorschlag, fehlendePositionen, positionenAnlegen, schichtOrtAus } from "../besetzungVorschlag.js";
import { kontrolleSatz } from "../hinweisTextKontrolle.js";
import { nachAntwort } from "../wochenplanAntwort1224.js"; import { WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";
import { Zeichen } from "./Zeichen.jsx";

const mal = (p, n) => `${n} × ${p.funktion}`;

/**
 * @param {object} p
 * @param {object} p.schicht        une ligne de l'Abgleich
 * @param {Array}  p.weeks          `data.weeks`
 * @param {Function|null} p.ctxFuer rendu par `useVorschlagKontext`
 * @param {boolean} p.darf          le profil écrit le Wochenplan
 * @param {string} p.heute
 * @param {Function} [p.updateWeek]
 * @param {Function} [p.oeffneZiel]
 * @param {Function} [p.toast]
 */
export default function BesetzungVorschlag({ schicht, weeks = [], ctxFuer = null, darf = false, heute = null, updateWeek, oeffneZiel, toast }) {
  const [gezeigt, setGezeigt] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const ort = schichtOrtAus(schicht && schicht.schluessel);
  const week = ort ? weeks.find((w) => w && w.tag === ort.weekTag) : null;
  const block = week && Array.isArray(week.blocks) ? week.blocks[ort.bi] : null;
  const tag = ort ? ort.tag : null;
  const positionen = useMemo(() => (block && tag != null ? fehlendePositionen(schicht, block, tag) : []), [schicht, block, tag]);
  const vorschlag = useMemo(() => (gezeigt ? besetzungVorschlag({ schicht, weeks, ctxFuer, t: tt }) : null), [gezeigt, schicht, weeks, ctxFuer]);
  if (!positionen.length) return null;

  const anzulegen = positionen.reduce((s, p) => s + p.anlegen, 0);
  const schonOffen = positionen.reduce((s, p) => s + p.offen, 0);
  const gesperrt = laeuft || !darf || typeof updateWeek !== "function" || anzulegen === 0;
  const warum = !darf || typeof updateWeek !== "function" ? kontrolleSatz({ code: "anlegen_kein_recht" }) : laeuft ? "Die Positionen werden gerade angelegt." : anzulegen === 0 ? kontrolleSatz({ code: "positionen_keine_offen" }) : "";

  const anlegen = () => {
    if (gesperrt) return;
    const r = positionenAnlegen({ schicht, weeks, heute, darf });
    if (r.fehler) { setMeldung({ fehler: r.fehler }); return; }
    setLaeuft(true);
    updateWeek(r.weekTag, r.mutator);
    const was = r.positionen.filter((p) => p.anlegen > 0).map((p) => mal(p, p.anlegen)).join(", ");
    nachAntwort(updateWeek, { toast, text: `${r.anzahl} ${tt(r.anzahl === 1 ? "offene Position im Wochenplan angelegt." : "offene Positionen im Wochenplan angelegt.")}`, dann: (art) => {   // P1 24.12 : après la réponse du serveur
    setLaeuft(false); if (art === "nein") { setMeldung(null); return; }
    logEreignis({ domaene: "plan", aktion: "schicht_geaendert", ref: r.weekTag, vorher: null, nachher: `${tt("Offene Positionen")}: ${was}`,
      details: { woche: r.weekTag, block: r.bi, tag: r.tag, quelle: "projektierung", sipla: schicht.nummer, positionen: r.positionen.filter((p) => p.anlegen > 0).map((p) => ({ funktion: p.funktion, anzahl: p.anlegen })) } }).catch(() => {});
    setMeldung(art === "wartet" ? { wartet: true } : { angelegt: r.anzahl });
    } });
  };

  return (
    <div className="pj-vorschlag no-print" data-anker="projektierung-vorschlag" data-anlegen={anzulegen} data-offen={schonOffen}>
      <div className="pj-vorschlag-kopf">
        <span className="pj-vorschlag-titel">{tt("Laut Sicherungsplan fehlen")}</span>
        <span className="pj-vorschlag-liste" data-anker="projektierung-vorschlag-fehlt">{positionen.map((p) => mal(p, p.fehlt)).join(" · ")}</span>
        <span className="pj-vorschlag-satz" data-anker="projektierung-vorschlag-stand">{anzulegen === 0
          ? tt("Diese Positionen stehen offen im Wochenplan. Es fehlen nur noch die Namen.")
          : schonOffen > 0 ? `${schonOffen} ${tt(schonOffen === 1 ? "davon steht schon offen im Wochenplan." : "davon stehen schon offen im Wochenplan.")}` : tt("Im Wochenplan steht dafür noch keine Zeile.")}</span>
      </div>
      <div className="pj-vorschlag-gesten">
        {anzulegen > 0 && <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-vorschlag-anlegen" disabled={gesperrt} title={warum ? tt(warum) : ""} onClick={anlegen}>
          <Zeichen art="plus" />{anzulegen === 1 ? tt("1 offene Position im Wochenplan anlegen") : `${anzulegen} ${tt("offene Positionen im Wochenplan anlegen")}`}</button>}
        {anzulegen === 0 && oeffneZiel && schicht.ziel && <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-vorschlag-besetzen" onClick={() => oeffneZiel(schicht.ziel)}>{tt("Im Wochenplan besetzen")}</button>}
        <button type="button" className="pj-knopf wahl" data-anker="projektierung-vorschlag-zeigen" aria-expanded={gezeigt} onClick={() => setGezeigt(!gezeigt)}>{gezeigt ? tt("Vorschlag schließen") : tt("Besetzung vorschlagen")}</button>
      </div>
      {meldung && <div className="pj-vorschlag-meldung" data-anker="projektierung-vorschlag-meldung" data-angelegt={meldung.angelegt ?? 0}>
        {meldung.wartet ? tt(WARTET_TEXT) : meldung.fehler
          ? <><span className="pj-achtung">{tt("Nicht angelegt")}</span>{" "}{tt(kontrolleSatz({ code: meldung.fehler }))}</>
          : <><b>{meldung.angelegt} {tt(meldung.angelegt === 1 ? "offene Position angelegt" : "offene Positionen angelegt")}</b>{". "}{tt("Ohne Namen: Die Personen werden im Wochenplan gesetzt.")}</>}
      </div>}
      {vorschlag && <div className="pj-vorschlag-plan" data-anker="projektierung-vorschlag-plan" data-gemessen={vorschlag.gemessen ? "ja" : "nein"}>
        {!vorschlag.gemessen
          ? <span className="pj-vorschlag-satz">{tt("Für einen Vorschlag müssen Abwesenheiten, Verfügbarkeiten, Nachweise und Unterkünfte geladen sein. Sie sind hier noch nicht vollständig gelesen; im Wochenplan schlägt der Planungsassistent die Personen vor.")}</span>
          : <>
            <ul className="pj-vorschlag-posten">
              {vorschlag.zeilen.map((z, i) => (
                <li key={i} className="pj-vorschlag-zeile" data-anker="projektierung-vorschlag-zeile" data-stand={z.vorschlag ? "vorschlag" : "leer"}>
                  <span className="pj-vorschlag-funktion">{z.funktion}</span>
                  <span className="pj-vorschlag-person">
                    {z.vorschlag
                      ? <><b className="pj-vorschlag-name">{z.vorschlag}</b>{z.gruende.length > 0 && <span className="pj-vorschlag-grund">{z.gruende.join(" · ")}</span>}
                        {z.weitere.length > 0 && <span className="pj-vorschlag-weitere">{tt("danach")}: {z.weitere.join(", ")}</span>}</>
                      : <span className="pj-vorschlag-leer">{z.offen || tt("Kein Vorschlag.")}</span>}
                  </span>
                </li>))}
            </ul>
            <span className="pj-vorschlag-satz">{tt("Der Vorschlag kommt vom Planungsassistenten des Wochenplans: frei an diesem Tag, gültiger Nachweis, Ruhezeit und Wochenstunden geprüft. Gesetzt werden die Namen im Wochenplan, dort stehen dieselben Personen zur Wahl.")}</span>
          </>}
      </div>}
    </div>
  );
}
