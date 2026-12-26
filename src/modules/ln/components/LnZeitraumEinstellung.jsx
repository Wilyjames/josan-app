// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — LE RÉGLAGE « LN-ZEITRAUM » D'UNE
//  BAUSTELLE, AU PRÉALABLE.
//
//  Posé ici, sur la Baustelle choisie dans l'onglet LNW-Vorbereitung, AVANT
//  toute préparation : jour, Baustelle entière, semaine, 2 semaines, mois,
//  2 mois, ou une période libre. Le réglage décide combien de LN vorbereitet
//  et de Checklisten la Baustelle reçoit (lib/lnZeitraum.js). « Standard »
//  = rien de réglé = exactement le comportement d'avant.
//
//  L'écriture passe par la porte des Stammdaten de l'hôte
//  (`mutiereStammdaten`, la file CAS de `app:stammdaten`), sous
//  `stammdaten.lnZeitraeume` — le même stockage que les adresses de chantier.
//  Sans porte ou sans droit d'écrire, le panneau se LIT et le dit.
// ============================================================
import { useMemo, useState } from "react"; import { lnZeitraumEigeneTuer, lnZeitraumJetzt, lnZeitraumUeberTuer } from "../../../lib/lnZeitraumTuer.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";   // C11 (15.11.2026) : le champ de date de la maison, pose sur une ligne existante pour ne decaler aucun numero
import { tt } from "../../../i18n.js";   // B10 (15.11.2026) : un bouton qui refuse dit pourquoi — banc src/__tests__/audit-knopf-ohne-grund.test.js ; "Wird gespeichert …" et "Von liegt nach Bis" (audit/AuditParcours.jsx l.370 et l.366), "Nichts geändert" (unterkunft/UnterkunftHaeuser.jsx, dispoteam/komm/KommTeam.jsx)
import {
  LN_ZEITRAUM, LN_ZEITRAUM_ARTEN, LN_ZEITRAUM_LABEL,
  lnZeitraumEinstellung, mitLnZeitraum, lnZeitraumAnzahl,
} from "../../../lib/lnZeitraum.js"; const lnzMotiv = ({ laeuft, frei, fVon, fBis, freiFalsch, geaendert }, t = (x) => x) => laeuft ? t("Wird gespeichert …") : frei && !(fVon && fBis) ? t("Von und Bis wählen") : freiFalsch ? t("Von liegt nach Bis") : !geaendert ? t("Nichts geändert") : "";   // NAV37 5.1 (15.11.2026, RENDU 4ugh ; VERDICT M4 mpje) : le motif du bouton, sorti en fonction PURE pour qu'un banc le lise sans ecran. Avant, une periode libre SANS dates disait « Von liegt nach Bis » — on accusait la personne d'un ordre qu'elle n'avait pas saisi (freiFalsch est vrai des qu'UNE date manque, l.39). Mots deja a l'ecran : « Von » l.63, « Bis » l.66, et la tournure « ... wahlen » est celle de la maison.

export default function LnZeitraumEinstellung({
  stammdaten = null, baustelle = "", tage = [], darfSchreiben = false,
  mutiereStammdaten = null, akteur = "", toast = null,
}) {
  const jetzt = useMemo(() => lnZeitraumEinstellung(stammdaten, baustelle), [stammdaten, baustelle]);
  const [art, setArt] = useState(null);
  const [von, setVon] = useState(null);
  const [bis, setBis] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const wahl = art || jetzt.art;
  const fVon = von ?? jetzt.von ?? "";
  const fBis = bis ?? jetzt.bis ?? "";
  const entwurf = { art: wahl, von: fVon, bis: fBis };
  const anzahl = lnZeitraumAnzahl(tage, entwurf);
  const geaendert = wahl !== jetzt.art || (wahl === LN_ZEITRAUM.FREI && (fVon !== (jetzt.von || "") || fBis !== (jetzt.bis || "")));
  const freiFalsch = wahl === LN_ZEITRAUM.FREI && !(fVon && fBis && fVon <= fBis);
  const kannSpeichern = darfSchreiben && typeof mutiereStammdaten === "function" && geaendert && !freiFalsch && !laeuft;

  const speichern = async () => {
    if (!kannSpeichern) return;
    setLaeuft(true);
    try {
      if (lnZeitraumEigeneTuer()) await lnZeitraumUeberTuer(baustelle, lnZeitraumJetzt(stammdaten, baustelle), entwurf); else await mutiereStammdaten((sd) => mitLnZeitraum(sd, baustelle, entwurf, { am: new Date().toISOString(), wer: akteur || null }));   // Z2 25.12 : das LN-Management hat seine eigene Tür
      setArt(null); setVon(null); setBis(null);
      if (toast) toast(tt("LN-Zeitraum der Baustelle gespeichert."));
    } catch (e) {
      if (toast) toast(String((e && e.message) || e), "err");
    } finally { setLaeuft(false); }
  };

  return (
    <div className="lnw-wahl lnz-einstellung" data-anker="lnw.ln-zeitraum" data-testid="lnz-einstellung">
      <label className="lbl" htmlFor="lnz-art">{tt("LN-Zeitraum")}</label>
      <JosanWahl id="lnz-art" className="inp" value={wahl} data-anker="lnw.ln-zeitraum-art"
        disabled={!darfSchreiben || typeof mutiereStammdaten !== "function"}
        onChange={(e) => setArt(e.target.value)}>
        {LN_ZEITRAUM_ARTEN.map((a) => <option key={a} value={a}>{tt(LN_ZEITRAUM_LABEL[a])}</option>)}
      </JosanWahl>
      {wahl === LN_ZEITRAUM.FREI && <>
        <label className="lbl" htmlFor="lnz-von">{tt("Von")}</label>
        <DatumFeld id="lnz-von" className="inp" value={fVon} data-anker="lnw.ln-zeitraum-von"
          disabled={!darfSchreiben} onChange={(e) => setVon(e.target.value)} />
        <label className="lbl" htmlFor="lnz-bis">{tt("Bis")}</label>
        <DatumFeld id="lnz-bis" className="inp" value={fBis} data-anker="lnw.ln-zeitraum-bis"
          disabled={!darfSchreiben} onChange={(e) => setBis(e.target.value)} />
      </>}
      <span className="empty-grund" data-testid="lnz-anzahl">
        {`${tt("Leistungsnachweise für diese Baustelle")}: ${anzahl}`}
      </span>
      {darfSchreiben && typeof mutiereStammdaten === "function"
        ? <button type="button" className="btn-prim" data-anker="lnw.ln-zeitraum-speichern" data-testid="lnz-speichern"
          title={lnzMotiv({ laeuft, frei: wahl === LN_ZEITRAUM.FREI, fVon, fBis, freiFalsch, geaendert }, tt)} disabled={!kannSpeichern} onClick={speichern}>{tt("LN-Zeitraum speichern")}</button>
        : <span className="empty-grund">{tt("Dieses Profil darf den LN-Zeitraum nicht ändern.")}</span>}
    </div>
  );
}
