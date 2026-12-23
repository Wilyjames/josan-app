// ============================================================
//  12.11.2026 · T06 (M1.ba-02) — « ÄNDERUNG BEANTRAGEN » : le Mitarbeiter
//  raccourcit ou annule SON Urlaub déjà accordé. Monté par
//  `MaAntragZurueckziehen` (même place, même ligne de la liste « Meine
//  Anträge ») quand la demande est un Urlaub GENEHMIGT.
//  · N'EXISTE que derrière read_from["abwesenheit:aenderung_nach_genehmigung"]
//    = "an" (STANDARD AUS) ; jamais en vue empruntée (`nurLesen`).
//  · Deux choix : « Ganz stornieren » ou « Verkürzen » (nouvelles dates DANS la
//    période accordée) ; le motif est obligatoire. Les jours passés ne
//    bougent pas : la règle (aenderung.js) le dit AVANT l'envoi, la porte et le
//    serveur (garde trg_15v, geste d) le rejugent.
//  · Une demande ouverte se dit (« Änderung beantragt — wartet auf
//    Entscheidung ») ; un refus se dit avec son motif.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js"; import DatumFeld from "../../../components/DatumFeld.jsx";
import { berlinDatum } from "../../../lib/dates.js";
import { abwesenheitAenderungTor } from "../repository.js";
import { aenderungFehler, aenderungMoeglich } from "../aenderung.js"; import { aenderungBeantragtMelden } from "../aenderungGlocke.js";
import { auditFix1208An } from "../../ma/auditFix1208.js";   // ma-audit-fix-1208 CONFORT 7 (clé) : pas de reproche avant toute saisie

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());

export default function MaUrlaubAenderung({ antrag, name, toast = null, nurLesen = false, schalter = null, heute = null, maId = null }) {   // ROUGES 1218 : `maId` = la fiche de la session (fix:abwesenheit_fremd_maid_1218)
  const [offen, setOffen] = useState(false);
  const [art, setArt] = useState("kuerzen");
  const [von, setVon] = useState(antrag ? String(antrag.von || "").slice(0, 10) : "");
  const [bis, setBis] = useState(antrag ? String(antrag.bis || antrag.von || "").slice(0, 10) : "");
  const [grund, setGrund] = useState("");
  const [gesendet, setGesendet] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [beruehrt, setBeruehrt] = useState(false);
  if (!aenderungMoeglich(antrag, { nurLesen, schalter })) return null;
  const ae = gesendet || antrag.aenderung || null;
  if (ae && ae.status === "offen")
    return <span className="hint" data-anker="ma-urlaub-aenderung-offen">{tt("Änderung beantragt — wartet auf Entscheidung")}</span>;
  const tag = heute || heuteBerlin();
  const fehler = aenderungFehler(antrag, { art, von, bis, grund }, tag);
  const meld = (t, a) => { if (toast) toast(t, a); };
  const zeigeFehler = !!fehler && (beruehrt || !auditFix1208An());
  const senden = async () => {
    if (fehler || laeuft) return;
    setLaeuft(true);
    try {
      const r = await abwesenheitAenderungTor.aenderungBeantragen({ id: antrag.id, wer: name, art, von, bis, grund, heute: tag, schalter, maId });
      if (r.ok) { aenderungBeantragtMelden(r.antrag); setGesendet(r.antrag.aenderung); setOffen(false); meld(tt("Änderung beantragt")); return; }
      meld(tt(r.fehler || (r.aus ? "Die Änderung ist nicht freigeschaltet" : r.fremd ? "Dieser Antrag gehört nicht dir"
        : r.fehlt ? "Dieser Antrag existiert nicht mehr" : "Änderung konnte nicht gesendet werden")), "err");
    } catch (e) { meld(tt((e && e.message) || "Änderung konnte nicht gesendet werden"), "err"); } finally { setLaeuft(false); }
  };
  return (
    <span data-anker="ma-urlaub-aenderung">
      {ae && ae.status === "abgelehnt" && <span className="hint" data-anker="ma-urlaub-aenderung-abgelehnt">
        {tt("Änderung abgelehnt")}{ae.entscheidGrund ? ` · ${ae.entscheidGrund}` : ""}</span>}
      {!offen && <button type="button" className="btn-ghost sm" data-anker="ma-urlaub-aenderung-knopf" onClick={() => setOffen(true)}>
        ✎ {tt("Änderung beantragen")}</button>}
      {offen && <span className="kf-item" role="group" aria-label={tt("Änderung beantragen")} onChange={() => setBeruehrt(true)}>
        <span className="fns">{tt("Genehmigt")}: {berlinDatum(antrag.von)}→{berlinDatum(antrag.bis || antrag.von)}</span>
        <label><input type="radio" name={"ae-art-" + antrag.id} checked={art === "kuerzen"} onChange={() => setArt("kuerzen")} /> {tt("Verkürzen")}</label>
        <label><input type="radio" name={"ae-art-" + antrag.id} checked={art === "storno"} onChange={() => setArt("storno")} /> {tt("Ganz stornieren")}</label>
        {art === "kuerzen" && <>
          <label className="lbl">{tt("Von")}<DatumFeld className="inp" value={von} min={String(antrag.von).slice(0, 10)} max={String(antrag.bis || antrag.von).slice(0, 10)} onChange={(e) => setVon(e.target.value)} /></label>
          <label className="lbl">{tt("Bis")}<DatumFeld className="inp" value={bis} min={String(antrag.von).slice(0, 10)} max={String(antrag.bis || antrag.von).slice(0, 10)} onChange={(e) => setBis(e.target.value)} /></label>
        </>}
        <label className="lbl">{tt("Grund")} *<textarea className="inp" rows={2} value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
        {zeigeFehler && <span className="hint" data-anker="ma-urlaub-aenderung-fehler">{tt(fehler)}</span>}
        <button type="button" className="btn sm" disabled={!!fehler || laeuft} title={fehler ? tt(fehler) : laeuft ? tt("Wird gesendet …") : ""} data-anker="ma-urlaub-aenderung-senden" onClick={senden}>{tt("Senden")}</button>
        <button type="button" className="btn-ghost sm" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
      </span>}
    </span>
  );
}
