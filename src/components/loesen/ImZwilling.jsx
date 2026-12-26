// 25.12.2026 · EIN DOSSIER (JUMEAU-2 ; zwilling:dossier_1225) — « Im Zwilling ansehen » : jedes Problem öffnet die Stadt MIT seinem Dossier (lib/zwilling/problemDossier1225.js), nicht leer.
//  Schalter aus, oder dieses Profil sieht die Stadt oder diese Sache nicht : kein Knopf. Geschrieben wird hier nichts.
import { useState } from "react";
import "./loesungen.css";   // 26.12 : .loes-lang (mot court au téléphone) et .loes-w (le refus) — l'écran qui n'ouvre que ce bouton ne chargeait pas la feuille
import { tt } from "../../i18n.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dienstVon } from "../../lib/zwilling/loesen/vertrag.js";
import { dossierDarf, dossierMerken } from "../../lib/zwilling/dossierSpeicher1225.js";
import { stelleMerken, stelleVon } from "../../lib/zwilling/rueckStelle1225.js";
import { problemDossier } from "../../lib/zwilling/problemDossier1225.js";
import { dossierAn } from "../../modules/planspielFassung/direkt/dossierSchalter.js";
import { vierAppsAn } from "../../lib/vierApps/schalter.js";
import { verbundenHost } from "../../modules/smart/verbundenHost.js";
import { stadtOeffnen } from "../../modules/planspielFassung/josan/oeffnen.js";
import { dossierVoll, stadtFuer } from "../../modules/planspielFassung/josan/dossierMitgeben.js";

/** `knapp` : am Telefon nur « Im Zwilling », damit die leisen Wege in eine Zeile passen. */
/** `zuerst` : was vorher zugeht (das Blatt), sonst läge es über der Stadt. */
/** Der Dienst → sein Haus in der Stadt. */
// eslint-disable-next-line react-refresh/only-export-components
export const HAUS = Object.freeze({ lohn: "lohn", verwaltung: "verwaltung", einsatzleiter: "wochenplan", fuhrpark: "fuhrpark", fahrgemeinschaft: "fuhrpark", kraftstoff: "kraftstoff", material: "material", lnb: "berichte", teamleiter: "berichte", unterkunft: "unterkunft", qm: "qm" });
/** Woher man kommt, wenn der Bildschirm es nicht selbst sagt : die Stadt zeigt damit ihren Weg zurück (SMART-3, 26.12.). */
const vonHier = () => { const v = vierAppsAn() ? (verbundenHost() || {}).view : ""; return v && v !== "mein_zwilling" ? { view: v, reiter: "", filter: {}, scroll: 0 } : null; };
const TUER = { oeffnen: stadtOeffnen, zeigen: stadtFuer, an: dossierAn, wer: werJetzt, bauen: async (q, o) => { const d = await problemDossier(q, o); return d && dossierVoll(d, o.wer); } };
export default function ImZwilling({ loesen, titel = "", ort = "", zurueck = null, zuerst = null, tuer = TUER, klasse = "zn-knopf", knapp = false }) {
  const [laeuft, setLaeuft] = useState(false), [nein, setNein] = useState(false), wer = tuer.wer(), wort = tt("Im Zwilling ansehen");
  if (!loesen || !tuer.an() || !wer.drole || !tuer.zeigen(wer.drole) || !dossierDarf({ art: loesen.ursache, dinge: loesen.dinge }, wer)) return null;
  const auf = async (e) => {
    if (laeuft) return; const stelle = stelleVon(e && e.currentTarget); setLaeuft(true); setNein(false); let gut = false;
    try { const d = await tuer.bauen({ ...loesen, titel, ort, zurueck: zurueck || vonHier() }, { wer }); const da = d ? dossierMerken(d, wer) : null; gut = !!da; if (gut) stelleMerken(stelle); if (gut && zuerst) zuerst(); gut = gut && (tuer.oeffnen({ dossier: d.machbar ? { ...da, machbar: d.machbar } : da }) || tuer.oeffnen({ haus: HAUS[dienstVon(loesen.ursache, loesen.dinge)] || "wochenplan" })); } catch (e) { console.warn("[dossier]", e && e.message); }
    if (!gut) setNein(true); setLaeuft(false);
  };
  return <><button type="button" className={klasse} data-dossier="ansehen" disabled={laeuft} aria-busy={laeuft || undefined} onClick={auf}>{knapp && wort.startsWith("Im Zwilling ") ? <>Im Zwilling<span className="loes-lang">{wort.slice(11)}</span></> : wort}</button>{nein ? <p className="loes-w nein" role="status">{tt("Der Zwilling ließ sich gerade nicht öffnen.")}</p> : null}</>;
}
