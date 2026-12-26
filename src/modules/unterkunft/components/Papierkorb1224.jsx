import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import { papierkorbAn, unterkunftPapierkorb } from "../papierkorb1224.js";

const n = (x) => (Array.isArray(x) ? x.length : 0);
const name = (w) => [w.eintrag.name || w.id, w.eintrag.adresse, `${n(w.eintrag.belegungen)} ${tt("Belegung(en)")}`, `${n(w.zuordnungen)} ${tt("Zuordnung(en)")}`].filter(Boolean).join(" · ");

export function PapierkorbListe({ liste = [], darf = false, zurueck = null }) {
  if (!liste.length) return null;
  return (
    <details className="hint no-print" data-anker="unterkunft-papierkorb" style={{ marginTop: 14 }}>
      <summary>{tt("Papierkorb — gelöschte Unterkünfte")} ({liste.length})</summary>
      {liste.map((w) => (
        <div key={w.id} className="drow" style={{ flexWrap: "wrap" }}>
          <span className="grow" style={{ flex: "1 1 220px" }}>{name(w)}
            <span className="fns drow-sub">{tt("gelöscht am")} {berlinDatum(w.geloeschtAm)} {tt("von")} {w.geloeschtVon || "—"}{w.geloeschtGrund ? ` · ${w.geloeschtGrund}` : ""}</span></span>
          {darf && <button className="linkbtn no-print" data-anker="unterkunft-papierkorb-wiederherstellen" data-id={w.id} onClick={() => zurueck(w)}>{zeichen("↩")} {tt("Wiederherstellen")}</button>}
        </div>))}
    </details>
  );
}

/** unterkunft:papierkorb_1224 — sous la liste des maisons ; vide ou clé éteinte : rien. */
export default function Papierkorb1224(p) { return papierkorbAn() ? <Korb {...p} /> : null; }

function Korb({ akteur = "", rolle = null, darf = false, toast }) {
  const q = useQuery({ queryKey: ["unterkunft", "papierkorb"], queryFn: () => unterkunftPapierkorb.liste() });
  const zurueck = async (w) => {
    const a = await frage({ gefahr: false, titel: tt("Wiederherstellen — warum?"), text: name(w),
      details: tt("Die Unterkunft kommt mit ihren Belegungen und Zuordnungen zurück. Der Vorgang steht im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      const r = await unterkunftPapierkorb.wiederherstellen({ id: w.id, geloeschtAm: w.geloeschtAm, grund: String(a.text).trim(), akteur, rolle });
      if (toast) { if (r.doppelt) toast(`${tt("Wiederhergestellt")} — ${r.doppelt} ${tt("Belegung(en) überschneiden sich mit einer anderen Unterkunft, bitte prüfen.")}`, "warn"); else toast(tt("Wiederhergestellt")); }
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return <PapierkorbListe liste={q.data || []} darf={darf} zurueck={zurueck} />;
}
