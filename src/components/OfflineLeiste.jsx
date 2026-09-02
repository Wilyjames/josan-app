// ============================================================
//  OfflineLeiste — le bandeau qui dit la vérité sur le réseau.
//
//  P8. Une file d'attente invisible est presque aussi mauvaise qu'une perte :
//  l'utilisateur ferme l'app en croyant que tout est parti. Ce bandeau lui dit
//  trois choses, et rien d'autre :
//    · tu es hors ligne ;
//    · voici combien de saisies attendent ;
//    · elles partiront toutes seules — et tu peux forcer maintenant.
//
//  Il ne s'affiche QUE s'il y a quelque chose à dire. Un bandeau permanent
//  finit par ne plus être lu.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { ausstehendeSchreibungen, ausstandSenden, ausstandBeimStart, ausstandBestaetigen, aufSchreiben, modus } from "../lib/storage.js";

export default function OfflineLeiste() {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" || navigator.onLine !== false);
  const [offen, setOffen] = useState(0);
  // n°404-suite : ce qu'une session morte a refusé attend un OK explicite —
  // le bandeau le compte à part et le dit (K-0169 : la saisie repartait seule).
  const [wartend, setWartend] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (modus() !== "team") return undefined;
    const zaehlen = () => {
      setOffen(ausstehendeSchreibungen().length);   // des CLES, jamais des ecrans (n°429)
      setWartend(ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung).length);
    };
    zaehlen();
    // n°166 — la file de la session PRÉCÉDENTE. `online` est un événement de
    // transition : une app qui démarre déjà en ligne n'en reçoit aucun, et ce
    // qui avait été saisi dans le tunnel restait là, sous une phrase qui
    // promettait un envoi automatique. C'est ici — l'app est montée, donc le
    // pont d'équipe est installé (n°98) — qu'on la rouvre.
    ausstandBeimStart().then((r) => { if (r && r.gesendet) zaehlen(); }).catch(() => {
      /* toujours coupé : l'événement `online` et le bouton restent là */ });
    const auf = () => { setOnline(true); zaehlen(); };
    const ab = () => { setOnline(false); zaehlen(); };
    window.addEventListener("online", auf);
    window.addEventListener("offline", ab);
    // Chaque écriture peut faire varier la file : on recompte à la source.
    const abHorcher = aufSchreiben(() => zaehlen());
    const timer = setInterval(zaehlen, 5000);
    return () => {
      window.removeEventListener("online", auf);
      window.removeEventListener("offline", ab);
      try { abHorcher && abHorcher(); } catch { /* déjà libéré */ }
      clearInterval(timer);
    };
  }, []);

  if (modus() !== "team") return null;
  if (online && !offen) return null;          // rien à dire : on se tait

  const senden = async () => {
    setBusy(true);
    try { const r = await ausstandSenden(); setOffen(r.offen); }
    catch { /* toujours coupé — le bandeau reste */ }
    setBusy(false);
  };
  // n°404-suite : la reconfirmation est un GESTE — la personne relit, puis
  // dit oui ; alors seulement ce qu'une session morte a refusé repart.
  const bestaetigen = async () => {
    setBusy(true);
    try {
      for (const x of ausstehendeSchreibungen()) if (x.wartetAufBestaetigung) ausstandBestaetigen(x.key);
      const r = await ausstandSenden();
      setOffen(r.offen);
      setWartend(ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung).length);
    } catch { /* toujours coupé — le bandeau reste */ }
    setBusy(false);
  };

  return (
    <div className="off-leiste no-print" role="status" aria-live="polite"
      style={{ background: online ? C.amber : C.slate }}>
      <span className="off-punkt" />
      <b>{online ? tt("Wieder online") : tt("Kein Netz")}</b>
      <span>
        {offen
          ? `${offen} ${offen === 1 ? tt("Änderung wartet") : tt("Änderungen warten")} — ${tt("nichts geht verloren, sie werden automatisch gesendet.")}`
          : tt("Deine Eingaben werden gespeichert und später gesendet.")}
      </span>
      {wartend > 0 &&
        <span className="off-wartend">
          <b>{wartend} {wartend === 1 ? tt("wartet auf dein OK") : tt("warten auf dein OK")}</b> {tt("(die Sitzung war abgelaufen, als du sie eingegeben hast)")}
        </span>}
      {online && wartend > 0 &&
        <button className="off-btn" disabled={busy} onClick={bestaetigen}>
          {busy ? tt("Wird gesendet …") : tt("Prüfen & senden")}</button>}
      {online && offen > 0 &&
        <button className="off-btn" disabled={busy} onClick={senden}>
          {busy ? tt("Wird gesendet …") : tt("Jetzt senden")}</button>}
    </div>
  );
}
