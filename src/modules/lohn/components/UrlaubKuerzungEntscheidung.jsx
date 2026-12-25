// ============================================================
//  13.11.2026 · B5 — L'ÉCRAN DE DÉCISION DU LOHNMANAGER (clé
//  `lohn:urlaub_kuerzung_entscheidung`, AN seulement ; sous AUS ce composant
//  n'est jamais monté). Une ligne par personne : la PROPOSITION (le calcul B5),
//  puis deux gestes — « Kürzung anwenden » (jours modifiables, motif) ou
//  « Nicht kürzen » (motif). Décidé : la ligne dit qui, quand, quoi, et offre
//  « Zurücknehmen » (motif) tant que le mois est ouvert (le dépôt le juge).
//  Monté seulement pour le profil qui porte `lohn.urlaubkuerzung_entscheiden`.
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";
import { kuerzungEntscheidung } from "../urlaubKuerzung.js";
import { urlaubKuerzungRepository, URLAUB_KUERZUNG_QK } from "../urlaubKuerzungRepository.js";

const zahl = (x) => (x == null ? "—" : String(x).replace(".", ","));
const datum = (iso) => String(iso || "").slice(0, 10).split("-").reverse().join(".");
export const KUERZUNG_VORSCHLAG_TEXT = "Vorschlag: Urlaubsanspruch kürzen wegen unbezahlter Abwesenheit";

export default function UrlaubKuerzungEntscheidung({ k = {}, maId, monat, drole, akteur = null, toast = null, store: storeProp = null }) {
  const jahr = Number(String(monat || "").slice(0, 4));
  const q = useQuery({ queryKey: URLAUB_KUERZUNG_QK, queryFn: () => urlaubKuerzungRepository.liste(), enabled: storeProp == null });
  const store = storeProp != null ? storeProp : (q.data || {});
  const e = kuerzungEntscheidung(store, maId, jahr);
  const [tage, setTage] = useState(String(Math.round((+k.kuerzung || 0) * 2) / 2).replace(".", ","));
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const melde = (t, art) => { try { toast && toast(t, art); } catch { /* sans toast */ } };
  const tun = async (fn) => {
    setLaeuft(true);
    try { await fn(); setGrund(""); } catch (err) { melde(tt(String((err && err.message) || err)), "err"); } finally { setLaeuft(false); }
  };
  const basis = { maId, name: k.name, jahr, monat, drole, akteur, anspruch: k.anspruch };
  if (!k || !k.name) return null;   // sans proposition (props absentes) : rien à peindre
  if (e) {
    return (
      <div data-anker="lohn-urlaub-kuerzung-entschieden" data-id={k.name}>
        ✓ <b>{k.name}</b> · {e.entscheidung === "anwenden"
          ? <>{tt("Urlaubsanspruch gekürzt")}: −{zahl(e.tage)} {tt("Tage")}</>
          : <>{tt("Keine Kürzung des Urlaubsanspruchs")}</>}
        {" "}· {tt("entschieden von")} {e.von || "—"} {tt("am")} {datum(e.am)} · {tt("Grund")}: {e.grund}
        <span className="no-print"> · <input className="inp" aria-label={tt("Grund der Rücknahme")} placeholder={tt("Grund der Rücknahme")} value={grund} onChange={(x) => setGrund(x.target.value)} />
          <button className="btn-mini" data-anker="lohn-urlaub-kuerzung-zuruecknehmen" disabled={laeuft || !grund.trim()}
            onClick={() => tun(() => urlaubKuerzungRepository.zuruecknehmen({ ...basis, grund }))}>{tt("Zurücknehmen")}</button></span>
      </div>);
  }
  return (
    <div data-anker="lohn-urlaub-kuerzung-vorschlag" data-id={k.name}>
      ℹ <b>{k.name}</b> · {tt(KUERZUNG_VORSCHLAG_TEXT)}: {k.tage} {tt("Werktage")} → {tt("Vorschlag")} −{zahl(k.kuerzung)} {tt("Tage")} ({tt("Urlaubsanspruch")} {zahl(k.anspruch)})
      <span className="no-print" style={folgenVorGesteAn() ? { display: "flex", flexWrap: "wrap", gap: 8, margin: "8px 0", alignItems: "center" } : undefined}>{folgenVorGesteAn() ? null : " · "}<input className="inp" inputMode="decimal" aria-label={tt("Tage")} value={tage} onChange={(x) => setTage(x.target.value)} style={{ width: "5em" }} />
        {" "}<input className="inp" aria-label={tt("Grund")} placeholder={tt("Grund (Pflicht)")} value={grund} onChange={(x) => setGrund(x.target.value)} />
        {" "}<button className="btn-mini" data-anker="lohn-urlaub-kuerzung-anwenden" disabled={laeuft || !grund.trim()}
          onClick={() => tun(() => urlaubKuerzungRepository.entscheiden({ ...basis, vorschlag: k, entscheidung: "anwenden", tage: Number(String(tage).replace(",", ".")), grund }))}>{tt("Kürzung anwenden")}</button>
        {" "}<button className="btn-mini" data-anker="lohn-urlaub-kuerzung-nicht" disabled={laeuft || !grund.trim()}
          onClick={() => tun(() => urlaubKuerzungRepository.entscheiden({ ...basis, vorschlag: k, entscheidung: "nicht", grund }))}>{tt("Nicht kürzen")}</button></span>
      <FolgenLohnTor geste="kuerzung" daten={{ anspruch: k.anspruch, tage, name: k.name }} />
    </div>);
}
