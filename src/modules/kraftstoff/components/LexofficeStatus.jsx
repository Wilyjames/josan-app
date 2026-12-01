// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la pastille « Lexoffice » d'un Tankbeleg geprüft (Leitstand · Belege).
//  Rendue seulement sous la clé client kraftstoff:lexoffice_status_1201 (le parent ne la monte pas sous AUS).
//  Lit le cache partagé (lexofficeStatus.js), le rafraîchit au montage ; rien pour un Beleg sans ligne de suivi.
//  « Wartet auf Freigabe » : le bouton « An Lexoffice freigeben » (Kraftstoff-Manager, GF, Admin), puis une confirmation
//  qui montre montant, date et nombre de pièces — jamais un identifiant. Le serveur juge le droit (42501).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { lexofficeAnzeige, lexofficeKarte, lexofficeZeilenLaden, darfFreigeben, freigabeText, lexofficeFreigeben } from "../lexofficeStatus.js";

export default function LexofficeStatus({ belegId, drole = null, schreibRechte = null, toast = null, startFrage = false }) {   // startFrage : la confirmation déjà ouverte (banc, rendu serveur)
  const [karte, setKarte] = useState(() => lexofficeKarte());
  const [frage, setFrage] = useState(!!startFrage);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let lebt = true;
    lexofficeZeilenLaden().then((k) => { if (lebt) setKarte(k); }).catch(() => {});
    return () => { lebt = false; };
  }, []);
  const z = karte && karte.get(belegId);
  const a = lexofficeAnzeige(z);
  if (!a) return null;
  const darf = z.status === "wartet_freigabe" && darfFreigeben(drole, schreibRechte);
  const freigeben = async () => {
    setBusy(true);
    try {
      await lexofficeFreigeben(belegId);
      setKarte(lexofficeKarte());
      setFrage(false);
      if (toast) toast("✓ " + tt("An Lexoffice freigegeben"));
    } catch (e) {
      if (toast) toast(tt("Freigabe nicht möglich") + " — " + String((e && e.message) || ""));
    } finally { setBusy(false); }
  };
  return (<>
    {" "}<span className={"kf-chip " + a.farbe} data-anker="kraftstoff.lexoffice-status" data-wert={a.farbe}>{tt(a.text)}</span>
    {a.geaendert && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-geaendert">{tt(a.geaendert)}</span></>}
    {darf && !frage && <>{" "}<button className="btn-ghost sm no-print" data-anker="kraftstoff.lexoffice-freigeben" disabled={busy}
      onClick={() => setFrage(true)}>{tt("An Lexoffice freigeben")}</button></>}
    {darf && frage && <span className="kf-lt-akt no-print" data-anker="kraftstoff.lexoffice-freigabe-frage">
      <span className="hint" style={{ margin: 0 }}>{tt("An Lexoffice senden:")} {freigabeText(z)}</span>
      <button className="bst-ok" data-anker="kraftstoff.lexoffice-freigeben" data-wert="bestaetigen" disabled={busy} onClick={freigeben}>
        ✓ {tt("Freigabe bestätigen")}</button>
      <button className="btn-ghost sm" disabled={busy} onClick={() => setFrage(false)}>✕ {tt("Abbrechen")}</button>
    </span>}
  </>);
}
