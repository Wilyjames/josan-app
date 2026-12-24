import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { berlinDatum } from "../../../lib/dates.js";
import { vorschlagKorb, vorschlagKorbAn } from "../vorschlagKorb1224.js";

const titel = (w) => [berlinDatum(w.eintrag.datum), w.eintrag.baustelle, w.eintrag.fahrer && w.eintrag.fahrer.name].filter(Boolean).join(" · ");

export function VorschlagKorbListe({ liste = [], darf = false, zurueck = null }) {
  if (!liste.length) return null;
  return (
    <details className="hint no-print" data-anker="fg-vorschlag-papierkorb" style={{ marginTop: 12 }}>
      <summary>{tt("Papierkorb — entfernte Vorschläge")} ({liste.length})</summary>
      {liste.map((w) => (
        <div key={w.id + w.deletedAt} className="drow" style={{ flexWrap: "wrap" }}>
          <span className="grow" style={{ flex: "1 1 220px" }}>{titel(w)}
            <span className="fns drow-sub">{tt("gelöscht am")} {berlinDatum(w.deletedAt)} {tt("von")} {w.geloeschtVon || "—"}{w.geloeschtGrund ? ` · ${w.geloeschtGrund}` : ""}</span></span>
          {darf && <button className="linkbtn no-print" data-anker="fg-vorschlag-wiederherstellen" data-id={w.id} onClick={() => zurueck(w)}>↩ {tt("Wiederherstellen")}</button>}
        </div>))}
    </details>
  );
}

/** fahrgemeinschaft:vorschlag_korb_1224 — sous la corbeille des Fahrten ; vide ou clé éteinte : rien. */
export default function VorschlagKorb1224({ akteur = "", recht = {}, darf = false, toast }) {
  const an = vorschlagKorbAn(), q = useQuery({ queryKey: ["fahrgemeinschaft", "papierkorb", "vorschlaege"], enabled: an, queryFn: () => vorschlagKorb.liste() });
  const zurueck = async (w) => {
    const a = await frage({ gefahr: false, titel: tt("Wiederherstellen — warum?"), text: titel(w), details: tt("Der Eintrag kommt so zurück, wie er war. Der Vorgang steht im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try { await vorschlagKorb.wiederherstellen({ id: w.id, geloeschtAm: w.deletedAt, grund: String(a.text).trim(), akteur, ...recht }); q.refetch(); toast && toast(tt("Wiederhergestellt")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return an ? <VorschlagKorbListe liste={q.data || []} darf={darf} zurueck={zurueck} /> : null;
}
