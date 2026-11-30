// ============================================================
//  M9 · 30.11.2026 · C41 — le bureau enregistre une REMISE de PSA à un
//  Mitarbeiter (« PSA & Kleidung »). Le Mitarbeiter la signe ensuite dans
//  son Profil (« Meine Unterschriften ») ; sans signature après 7 jours, le
//  serveur lui sonne UNE fois (psa_ausgabe_erinnern_ticken).
//  Sous read_from["psa:ausgabe_signatur_1130"] = "an" ; AUS : rien rendu,
//  rien lu. Le stock ne bouge pas (la remise n'est pas une sortie de stock).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { psaAusgabeAn, ausgabeFehler, ausgabeZeile, ausgabenLesen, ausgabeAnlegen, ausgabeFehlerText, maKennung } from "../psaAusgabe.js"; import { psaAusgabeSchreibrecht } from "../psaAusgabe.js";   // M9 (30.11) : le bouton « Ausgabe » seulement avec psa.write (hier : pour tout lecteur de l'écran PSA)

const neuerRuf = () => "psa-ausgabe-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const LEER = () => ({ mitarbeiterId: "", artikelId: "", artikelName: "", menge: "1", datum: heuteIso() });

export default function PsaAusgabeErfassen({ mitarbeiter = [], artikel = [], toast = null, an = null, start = null, lesen = ausgabenLesen, anlegen = ausgabeAnlegen, darfSchreiben = null }) {   // M9 (30.11) : `darfSchreiben` (null = psa.write du profil courant ; hier : sans)
  const offen = an === null ? psaAusgabeAn() : an === true;
  const schreibt = darfSchreiben === null ? psaAusgabeSchreibrecht() : darfSchreiben === true;   // M9 (30.11) : sans psa.write, ni bouton ni formulaire — le serveur dirait 42501
  const [zeilen, setZeilen] = useState(start);
  const [form, setForm] = useState(null);
  const [fehler, setFehler] = useState("");
  const rufRef = useRef(null);
  useEffect(() => {
    if (!offen || start) return undefined;
    let weg = false;
    lesen().then((z) => { if (!weg) setZeilen(z); }, (e) => { if (!weg) setFehler(ausgabeFehlerText(e)); });
    return () => { weg = true; };
  }, [offen, start, lesen]);
  const namen = useMemo(() => new Map((mitarbeiter || []).filter((m) => m && m.id).map((m) => [maKennung(m.id), clean(m.name) || m.id])), [mitarbeiter]);
  if (!offen) return null;
  const artikelListe = (artikel || []).filter((a) => a && a.id && !a.deletedAt);
  const speichern = async () => {
    const art = artikelListe.find((a) => a.id === form.artikelId);
    const f = { ...form, artikelName: art ? [clean(art.name), clean(art.groesse)].filter(Boolean).join(" ") : form.artikelName };
    const fe = ausgabeFehler(f);
    if (fe.length) { setFehler(fe.map((x) => tt(x.text)).join(" · ")); return; }
    setFehler("");
    rufRef.current = rufRef.current || neuerRuf();   // la même clé jusqu'au succès : un double clic rend la même remise
    try {
      await anlegen({ mitarbeiterId: f.mitarbeiterId, artikelName: f.artikelName, artikelRef: art ? art.id : null, menge: f.menge, datum: f.datum, clientRequestId: rufRef.current });
      rufRef.current = null;
      setForm(null);
      if (toast) toast("✓ " + tt("PSA-Ausgabe erfasst — der Mitarbeiter unterschreibt in der App"));
      setZeilen(await lesen());
    } catch (e) { setFehler(ausgabeFehlerText(e)); }
  };
  const liste = (Array.isArray(zeilen) ? zeilen : []).slice(0, 50).map(ausgabeZeile);
  const offenZahl = liste.filter((z) => z.offen).length;
  return (
    <section className="sec" data-anker="verwaltung-psa-ausgabe">
      <div className="sec-h">
        <span className="sec-n">✍</span>
        <span className="sec-t">{tt("PSA-AUSGABE AN MITARBEITER")} ({offenZahl} {tt("ohne Unterschrift")})</span>
        {schreibt && !form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} data-anker="verwaltung-psa-ausgabe-anlegen"
          onClick={() => { setFehler(""); setForm(LEER()); }}>＋ {tt("Ausgabe")}</button>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Wer PSA erhält, bestätigt den Erhalt mit seiner Unterschrift in der App. Fehlt sie nach 7 Tagen, wird er einmal erinnert.")}</div>
        {fehler && <div className="hint orange" role="status" data-stand="fehler">{fehler}</div>}
        {schreibt && form && (   /* M9 (30.11) : formulaire seulement avec psa.write (hier : form seul) */
          <div className="kf-item blau" style={{ margin: "10px 0" }}>
            <div className="fp-form">
              <label className="lbl">{tt("Mitarbeiter")} *
                <JosanWahl className="inp" value={form.mitarbeiterId} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                  <option value="">{tt("— wählen —")}</option>
                  {[...namen.entries()].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Artikel")}
                <JosanWahl className="inp" value={form.artikelId} onChange={(e) => setForm({ ...form, artikelId: e.target.value })}>
                  <option value="">{tt("— frei —")}</option>
                  {artikelListe.map((a) => <option key={a.id} value={a.id}>{[a.name, a.groesse].filter(Boolean).join(" ")}</option>)}
                </JosanWahl></label>
              {!form.artikelId && <label className="lbl">{tt("PSA-Art (frei)")} *
                <input className="inp" value={form.artikelName} onChange={(e) => setForm({ ...form, artikelName: e.target.value })} /></label>}
              <label className="lbl">{tt("Menge")} *
                <input className="inp" inputMode="decimal" value={form.menge} onChange={(e) => setForm({ ...form, menge: e.target.value })} /></label>
              <label className="lbl">{tt("Ausgegeben am")}
                <DatumFeld className="inp" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-prim fp-einst-btn" data-anker="verwaltung-psa-ausgabe-speichern" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => { rufRef.current = null; setForm(null); }}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {zeilen && !liste.length && <div className="hint" data-stand="keine">{tt("Noch keine PSA-Ausgabe erfasst.")}</div>}
        {liste.map((z) => (
          <div key={z.id} className="drow" data-anker="verwaltung-psa-ausgabe.zeile" data-offen={z.offen ? "ja" : "nein"}>
            <span className="b w150">{namen.get(z.mitarbeiterId) || z.mitarbeiterId}</span>
            <span>{z.titel}</span>
            <span className="mono">{z.ausgegebenText}</span>
            {z.offen
              ? <span className="wchip amber">{tt("Unterschrift fehlt")}</span>
              : <span className="wchip green">{tt("unterschrieben")} {z.unterschriebenText}</span>}
          </div>))}
      </div>
    </section>
  );
}
