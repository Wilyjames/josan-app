// A4 23.12 (décision COORD4 16:03) — sans permis enregistré, pas de voiture : le refus reste. Ici : le bouton pour l'enregistrer, là où le refus se lit.
// Visible seulement avec le droit « Führerscheine pflegen » ; la porte (repository + serveur) juge de nouveau. Les autres lisent dans la phrase qui peut le faire.
import { useState } from "react"; import { fzStand } from "../fzStand.jsx";
import { tt } from "../../../i18n.js"; import { hatRecht } from "../../../lib/rechte.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { FS_KLASSEN } from "../logic.js"; import { fz4Toast } from "../fzIkon.jsx";

export default function FsEintragen1223({ fp, maId, name = "", akte = null, drole = "", toast }) {
  const [form, setForm] = useState(null); const [busy, setBusy] = useState(false);
  if (!maId || !drole || !hatRecht("sonder.fuehrerschein_pflegen", drole) || !fp || typeof fp.fuehrerscheinSetzen !== "function") return null;
  const setze = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const speichern = async () => {
    if (busy) return; if (!String(form.nummer || "").trim()) { toast && toast(tt("Führerschein-Nr. ist Pflicht"), "err"); return; }
    setBusy(true);
    try { await fp.fuehrerscheinSetzen({ maId, geprueftVon: akteurPerson(verlaufAkteur()) || null, privatAuto: !!(akte && akte.privatAuto), ...form }); setForm(null); toast && toast(...fzStand(fz4Toast("✓", tt("Führerschein gespeichert")))); }
    catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };
  if (!form) return <button type="button" className="btn-ghost sm no-print" data-anker="fuhrpark-fs-eintragen" onClick={() => setForm({ nummer: (akte && akte.nummer) || "", klasse: (akte && akte.klasse) || "B", gueltigBis: "" })}>{tt("Führerschein eintragen")}{name ? `: ${name}` : ""}</button>;
  return (
    <div className="kf-item blau no-print" data-anker="fuhrpark-fs-eintragen-form" style={{ marginTop: 8 }}>
      <b>{tt("Führerschein eintragen")}{name ? `: ${name}` : ""}</b>
      <div className="fp-form">
        <label className="lbl">{tt("Führerschein-Nr.")} *<input className="inp" value={form.nummer} onChange={setze("nummer")} /></label>
        <label className="lbl">{tt("Klasse")}<JosanWahl className="inp" value={form.klasse} onChange={setze("klasse")}>{FS_KLASSEN.map((k) => <option key={k} value={k}>{k}</option>)}</JosanWahl></label>
        <label className="lbl">{tt("Gültig bis")}<DatumFeld className="inp" value={form.gueltigBis} onChange={setze("gueltigBis")} /></label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button type="button" className="btn-prim fp-einst-btn" disabled={busy} onClick={speichern}>{tt("Speichern")}</button>
        <button type="button" className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}
