// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la pastille « Lexoffice » d'un Tankbeleg geprüft (Leitstand · Belege).
//  Rendue seulement sous la clé client kraftstoff:lexoffice_status_1201 (le parent ne la monte pas sous AUS).
//  Lit le cache partagé (lexofficeStatus.js), le rafraîchit au montage ; rien pour un Beleg sans ligne de suivi.
//  UNE pastille par unité Lexoffice : le Beleg entier, ou chaque Teil geprüft (« Teil 1 », « Teil 2 »… — jamais un id).
//  « Wartet auf Freigabe » : le bouton « An Lexoffice freigeben » (Kraftstoff-Manager, GF, Admin), puis une confirmation
//  qui montre montant, date et nombre de pièces — jamais un identifiant. Le serveur juge le droit (42501).
// ============================================================
import { Fragment, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { lexofficeAnzeige, lexofficeKarte, lexofficeZeilenLaden, darfFreigeben, freigabeText, lexofficeFreigeben } from "../lexofficeStatus.js";

export default function LexofficeStatus({ belegId, drole = null, schreibRechte = null, toast = null, startFrage = false }) {   // startFrage : la confirmation de la 1re unité déjà ouverte (banc, rendu serveur)
  const [karte, setKarte] = useState(() => lexofficeKarte());
  const [frage, setFrage] = useState(startFrage ? 0 : -1);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let lebt = true;
    lexofficeZeilenLaden().then((k) => { if (lebt) setKarte(k); }).catch(() => {});
    return () => { lebt = false; };
  }, []);
  const zeilen = (karte && karte.get(belegId)) || [];
  const mehrere = zeilen.length > 1 || zeilen.some((z) => z.teil_id);
  const darfRolle = darfFreigeben(drole, schreibRechte);
  const freigeben = async (z) => {
    setBusy(true);
    try {
      await lexofficeFreigeben(belegId, z.teil_id || null);
      setKarte(lexofficeKarte());
      setFrage(-1);
      if (toast) toast("✓ " + tt("An Lexoffice freigegeben"));
    } catch (e) {
      if (toast) toast(tt("Freigabe nicht möglich") + " — " + String((e && e.message) || ""));
    } finally { setBusy(false); }
  };
  return zeilen.map((z, i) => {
    const a = lexofficeAnzeige(z);
    if (!a) return null;
    const darf = darfRolle && z.status === "wartet_freigabe";
    const vor = mehrere ? tt("Teil") + " " + (i + 1) + ": " : "";
    return (<Fragment key={i}>
      {" "}<span className={"kf-chip " + a.farbe} data-anker="kraftstoff.lexoffice-status" data-wert={a.farbe}>{vor}{tt(a.text)}</span>
      {a.geaendert && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-geaendert">{tt(a.geaendert)}</span></>}
      {darf && frage !== i && <>{" "}<button className="btn-ghost sm no-print" data-anker="kraftstoff.lexoffice-freigeben" disabled={busy}
        onClick={() => setFrage(i)}>{tt("An Lexoffice freigeben")}</button></>}
      {darf && frage === i && <span className="kf-lt-akt no-print" data-anker="kraftstoff.lexoffice-freigabe-frage">
        <span className="hint" style={{ margin: 0 }}>{tt("An Lexoffice senden:")} {vor}{freigabeText(z)}</span>
        <button className="bst-ok" data-anker="kraftstoff.lexoffice-freigeben" data-wert="bestaetigen" disabled={busy} onClick={() => freigeben(z)}>
          ✓ {tt("Freigabe bestätigen")}</button>
        <button className="btn-ghost sm" disabled={busy} onClick={() => setFrage(-1)}>✕ {tt("Abbrechen")}</button>
      </span>}
    </Fragment>);
  });
}
