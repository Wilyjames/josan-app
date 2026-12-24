import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import { WARTET_TEXT, wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js";
import { fzI } from "../fzIkon.jsx";
import { korbListe, korbTitel, papierkorbAn } from "../papierkorb1224.js";

/** Chaque écran montre la corbeille de ce qu'on y supprime : les coûts restent chez les coûts. */
const JE_SCHIRM = {
  fzliste: ["fahrzeug", "Papierkorb — gelöschte Fahrzeuge"], fzversicherung: ["versicherung", "Papierkorb — gelöschte Versicherungen"],
  fzkosten: ["kosten", "Papierkorb — gelöschte Kfz-Kosten"], fzpostfach: ["dokument", "Papierkorb — gelöschte Dokumente"],
  fzadac: ["dokument", "Papierkorb — gelöschte Dokumente"],
};

/** fuhrpark:papierkorb_1224 — même liste que la corbeille de la Fahrgemeinschaft ; vide, elle ne se montre pas. */
export default function Papierkorb1224({ view, fp, akteur = "", toast, nurLesen = false }) {
  const [art, titel] = JE_SCHIRM[view || "fzliste"] || [];
  const liste = art && papierkorbAn() ? korbListe(fp.papierkorb, art) : [];
  if (!liste.length) return null;
  const zurueck = async (w) => {
    const a = await frage({ gefahr: false, titel: tt("Wiederherstellen — warum?"), text: korbTitel(w),
      details: art === "fahrzeug"
        ? tt("Das Fahrzeug kommt mit seinen Zuordnungen, Ereignissen, Dokumenten und Protokollen zurück. Geschlossene Anfragen bleiben geschlossen.")
        : tt("Der Eintrag kommt so zurück, wie er war. Der Vorgang steht im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      const r = await fp.wiederherstellen({ id: w.id, art, grund: String(a.text).trim(), akteur });
      toast && toast(r && r.ohneFahrer
        ? tt("Fahrzeug wiederhergestellt — ohne Fahrer: Er hat ein anderes Fahrzeug oder ist nicht mehr da.")
        : wortOderWartet(tt("Wiederhergestellt"), "state:fuhrpark", tt(WARTET_TEXT)));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <section className="sec no-print"><div className="sec-b"><details data-anker="fuhrpark-papierkorb" data-wert={art}>
      <summary>{tt(titel)} ({liste.length})</summary>
      {liste.map((w) => (
        <div key={w.art + w.id + w.geloeschtAm} className="drow" style={{ flexWrap: "wrap" }}>
          <span className="grow" style={{ flex: "1 1 220px" }}>{korbTitel(w)}
            <span className="fns drow-sub">{tt("gelöscht am")} {berlinDatum(w.geloeschtAm)} {tt("von")} {w.geloeschtVon || "—"}{w.geloeschtGrund ? ` · ${w.geloeschtGrund}` : ""}</span></span>
          {!nurLesen && <button className="linkbtn no-print" data-anker="fuhrpark-papierkorb-wiederherstellen" data-id={w.id}
            onClick={() => zurueck(w)}>{fzI("↩")}{tt("Wiederherstellen")}</button>}
        </div>))}
    </details></div></section>
  );
}
