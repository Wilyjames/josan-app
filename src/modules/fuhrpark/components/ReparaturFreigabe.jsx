// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-H2) — LE BOUTON QUE LA CLOCHE PROMET.
//  La GF recevait « Reparatur-Rechnung zur Freigabe » et ne trouvait, sur
//  l'Ereignis, que le « ✓ Erledigt » du Fuhrpark. Ici : la décision (avec le
//  droit `sonder.reparatur_freigeben`), son auteur et son heure, puis le
//  « Erledigt » — qui n'apparaît qu'une fois la réparation libérée.
//  La règle vit au magasin (`reparaturFreigabe.js`) ; l'écran ne fait que la montrer.
// ============================================================
import { tt } from "../../../i18n.js"; import { fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier)
import { frage } from "../../../lib/frage.js"; import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx";
import { dateLabel } from "../../../lib/dates.js";
import { darfReparaturFreigeben } from "../reparaturFreigabe.js";

const wann = (iso) => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  return `${dateLabel(d)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function ReparaturFreigabe({ e, drole = "", akteur = "", panneAktion = () => {} }) {
  if (!e) return null;
  const f = e.freigabe;
  const darf = darfReparaturFreigeben(drole);
  const ablehnen = async () => {
    const fo = folgeFuer("fz_panne", { fahrzeugId: e.fahrzeugId }, "Ablehnen"), a = await frage({ folgen: fo, titel: tt("Reparatur ablehnen?"), text: e.kennzeichen || "",
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Ablehnen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    const r = await panneAktion(e.id, { panneStatus: "abgelehnt", grund: a.text, akteur }); if (r !== false) folgeTun(fo); return r;
  };
  const wer = f ? [f.von, wann(f.am)].filter(Boolean).join(" · ") : "";
  if (e.panneStatus === "an_leitung") {
    if (!darf) return <span className="fns" data-testid="fuhrpark-panne-wartet-freigabe">{fzI("⏳")}{tt("Wartet auf die Freigabe der Geschäftsführung")}</span>;
    return (<>
      <button className="btn-prim sm" data-testid="fuhrpark-panne-freigeben" data-id={e.id}
        onClick={() => panneAktion(e.id, { panneStatus: "freigegeben", akteur })}>{fzI("✓")}{tt("Reparatur freigeben")}</button>
      <button className="btn-ghost sm" data-testid="fuhrpark-panne-ablehnen" data-id={e.id} onClick={ablehnen}>{fzI("✗")}{tt("Ablehnen")}</button>
    </>);
  }
  if (e.panneStatus === "freigegeben") return (<>
    {wer && <span className="fns" data-testid="fuhrpark-panne-freigabe-wer">{fzI("✓")}{tt("Freigegeben")}: {wer}</span>}
    <FolgenTor geste="haus" folge={folgeFuer("fz_repariert", { id: e.id, fahrzeugId: e.fahrzeugId }, "Erledigt")} onTun={(fo) => { Promise.resolve(panneAktion(e.id, { panneStatus: "erledigt" })).then((r) => { if (r !== false) folgeTun(fo); }); return true; }} />
    <button className="btn-ghost sm" data-testid="fuhrpark-panne-erledigt-knopf" data-id={e.id}
      onClick={() => panneAktion(e.id, { panneStatus: "erledigt" })}>{fzI("✓")}{tt("Erledigt")}</button>
  </>);
  if (e.panneStatus === "abgelehnt" && f)
    return <span className="fns" data-testid="fuhrpark-panne-abgelehnt-wer">{fzI("✗")}{tt("Abgelehnt")}: {wer}{f.grund ? " — " + f.grund : ""}</span>;
  return null;
}
