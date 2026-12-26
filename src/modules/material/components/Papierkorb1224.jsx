import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import { WARTET_TEXT, wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js";
import { korbAnzahl, korbListe, papierkorbAn } from "../papierkorb1224.js";

const TITEL = { artikel: "Papierkorb — gelöschte Artikel", journal: "Papierkorb — zurückgesetzte Bewegungen" };
const zahlen = (w) => { const n = korbAnzahl(w); return `${n.bewegungen} ${tt("Bewegung(en)")} · ${n.rueckgaben} ${tt("Rückgabe(n)")}`; };
const name = (w) => [w.eintrag && w.eintrag.name, zahlen(w)].filter(Boolean).join(" · ");

/** material:papierkorb_1224 — `art` : "artikel" sous l'inventaire, "journal" sous la remise à zéro ; vide, elle ne se montre pas. */
export default function Papierkorb1224({ art, mat, akteur = "", rolle = null, schreibRechte = null, toast, nurLesen = false }) {
  const liste = papierkorbAn() ? korbListe(mat && mat.papierkorb, art) : [];
  if (!liste.length) return null;
  const zurueck = async (w) => {
    const a = await frage({ gefahr: false, titel: tt("Wiederherstellen — warum?"), text: name(w),
      details: art === "artikel" ? tt("Der Artikel kommt mit seinen Bewegungen und Rückgaben zurück.")
        : tt("Alle Bewegungen, Rückgaben und Verbräuche kommen zurück. Was seitdem gebucht wurde, bleibt."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try { await mat.wiederherstellen({ id: w.id, geloeschtAm: w.geloeschtAm, grund: String(a.text).trim(), akteur, rolle, schreibRechte });
      toast && toast(wortOderWartet(tt("Wiederhergestellt"), "state:material", tt(WARTET_TEXT))); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <details className="hint no-print" data-anker="material-papierkorb" data-wert={art} style={{ marginTop: 12 }}>
      <summary>{tt(TITEL[art])} ({liste.length})</summary>
      {liste.map((w) => (
        <div key={w.id + w.geloeschtAm} className="drow">
          <span className="grow">{name(w)}
            <span className="fns drow-sub">{tt("gelöscht am")} {berlinDatum(w.geloeschtAm)} {tt("von")} {w.geloeschtVon || "—"}{w.geloeschtGrund ? ` · ${w.geloeschtGrund}` : ""}</span></span>
          {!nurLesen && <button className="linkbtn no-print" data-anker="material-papierkorb-wiederherstellen" data-id={w.id} onClick={() => zurueck(w)}>{zeichen("↩")} {tt("Wiederherstellen")}</button>}
        </div>))}
    </details>
  );
}
