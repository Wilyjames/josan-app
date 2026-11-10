// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M4 — « NACHTRÄGE ABRECHENBAR » AU LN-MANAGEMENT.
//
//  La cloche `nachtrag_abrechenbar` menait le LN-Management à la vue « ln », qui ne lisait aucun Nachtrag :
//  une somme que le client a ACCEPTÉE n'avait aucun chemin vers la facture. Ici, dans l'onglet Rechnungen,
//  la liste des Nachträge `genehmigt` (lus par la lecture libre `projekteRepository.nachtraege`) et le seul
//  geste du LN : « abrechnen », avec la Rechnungs-Nr. obligatoire (porte `nachtragAbrechnen`, droit `ln`).
//  La liste ne s'affiche que s'il y a quelque chose à facturer.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean, euroOderStrich } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { projekteRepository } from "../../projekte/repository.js";

const eur = euroOderStrich;
// La racine s'écrit EN CLAIR (garde interaktion.invalidation-clefs) : `invalidiere()` du repository projekte
// invalide ["projekte"], donc cette lecture après chaque pas du circuit.
export const NACHTRAEGE_ABRECHENBAR_QK = ["projekte", "nachtraege-abrechenbar"];

/** Les Nachträge à facturer : genehmigt, avec le nom de leur projet. Pure. */
export function abrechenbareNachtraege(nachtraege = [], projekte = []) {
  const titel = new Map((projekte || []).filter(Boolean).map((p) => [p.id, clean(p.titel || p.nr || p.id)]));
  return (nachtraege || []).filter((n) => n && n.status === "genehmigt")
    .map((n) => ({ ...n, projektTitel: titel.get(n.projektId) || n.projektId || "—" }))
    .sort((a, b) => String(a.genehmigtTs || a.ts || "").localeCompare(String(b.genehmigtTs || b.ts || "")));
}

export default function NachtraegeAbrechenbar({ drole = null, schreibRechte = null, toast = null }) {
  const q = useQuery({ queryKey: NACHTRAEGE_ABRECHENBAR_QK, queryFn: async () => {
    const [nachtraege, projekte] = await Promise.all([projekteRepository.nachtraege(), projekteRepository.liste()]);
    return abrechenbareNachtraege(nachtraege, projekte);
  } });
  const liste = q.data || [];
  if (!liste.length) return null;
  const darf = !drole || darfSchreiben("ln", drole, schreibRechte);
  const abrechnen = async (n) => {
    const a = await frage({
      titel: tt("Nachtrag abrechnen?"),
      text: `${n.nr} · ${n.betreff || "—"} — ${eur(n.betrag)}`,
      details: tt("Der Nachtrag wird mit dieser Rechnung abgeschlossen. Dieser Schritt ist endgültig."),
      okLabel: tt("abgerechnet"),
      eingabe: { label: tt("Rechnungs-Nr. (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    try {
      await projekteRepository.nachtragAbrechnen(n.id, String(a.text || "").trim(), verlaufAkteur());
      q.refetch();
      toast && toast(`${tt("Nachtrag abgerechnet")} ${n.nr} — ${tt("Rechnung")} ${String(a.text || "").trim()} ✓`);
    } catch (e) { toast && toast(String((e && e.message) || e), "err"); }
  };
  return (
    <section className="sec" data-anker="lnb-nachtraege-abrechenbar">
      <div className="sec-h"><span className="sec-t">{tt("Nachträge abrechenbar")} ({liste.length})</span></div>
      <div className="sec-sub">{tt("Vom Kunden genehmigt — noch keine Rechnung. Abrechnen nennt die Rechnungs-Nr.")}</div>
      <div className="sec-b">
        {liste.map((n) => (
          <div key={n.id} className="drow" data-nachtrag={n.nr}>
            <span className="b w150">{n.nr}</span>
            <span className="grow fns">{n.projektTitel} · {n.betreff}</span>
            <span className="wchip green">{eur(n.betrag)}</span>
            <button type="button" className="btn-mini green no-print" data-a="nachtragAbrechnen" disabled={!darf}
              title={darf ? undefined : tt("Keine Berechtigung: nur das LN-Management rechnet Nachträge ab")}
              onClick={() => abrechnen(n)}>€ {tt("abrechnen …")}</button>
          </div>
        ))}
      </div>
    </section>
  );
}
