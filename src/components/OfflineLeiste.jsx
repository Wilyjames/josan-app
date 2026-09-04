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
import { ausstehendeSchreibungen, ausstandSenden, ausstandBeimStart, ausstandBestaetigen, ausstehendeFremdeKonten, aufSchreiben, modus } from "../lib/storage.js";

export default function OfflineLeiste() {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" || navigator.onLine !== false);
  const [offen, setOffen] = useState(0);
  // n°404-suite : ce qu'une session morte a refusé attend un OK explicite —
  // le bandeau le compte à part et le dit (K-0169 : la saisie repartait seule).
  const [wartend, setWartend] = useState(0);
  // ============================================================
  //  04.09.2026 — S86 · CE QUI EST GARÉ AU COMPTE D'UN AUTRE SE DIT.
  //
  //  MESURÉ (ronde 6) : `ausstehendeFremdeKonten` (storage.js:533) existe pour
  //  DIRE, sans jamais envoyer — et ce bandeau, le seul écran de la file, ne
  //  la lisait pas. Deux personnes partagent une tablette de chantier : la
  //  première saisit hors ligne, la seconde ouvre sa session, et les saisies
  //  de la première deviennent INVISIBLES. Elle a vu « nichts geht verloren »,
  //  puis plus rien. C'est le pire des deux mondes : la donnée est là et
  //  personne ne le sait.
  //
  //  ON NE LES ENVOIE PAS — jamais. Elles appartiennent à l'autre compte et
  //  ne repartiront qu'à SA prochaine session (storage.js le tranche : « pour
  //  le DIRE, sans jamais l'envoyer »). Le bandeau les compte, les nomme, et
  //  s'arrête là : aucun bouton, parce qu'il n'y a aucun geste juste ici.
  // ============================================================
  const [fremd, setFremd] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (modus() !== "team") return undefined;
    const zaehlen = () => {
      setOffen(ausstehendeSchreibungen().length);   // des CLES, jamais des ecrans (n°429)
      setWartend(ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung).length);
      // Une lecture ratée ne doit pas faire disparaître le bandeau : on garde
      // ce qu'on a déjà su, plutôt que d'annoncer « rien » par ignorance.
      try { setFremd(ausstehendeFremdeKonten()); } catch { /* file illisible */ }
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
  // S86 : « rien à dire » inclut désormais la file d'un AUTRE compte — sinon
  // le bandeau se taisait précisément dans le cas qu'il vient d'apprendre.
  if (online && !offen && !fremd.length) return null;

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
      {/* ============================================================
          05.09.2026 · S85 — LE BANDEAU DISAIT L'ÉCRITURE, JAMAIS LA LECTURE.

          MESURÉ à l'écran (S85, hors ligne réel puis rechargement) : ce
          bandeau promet que les SAISIES partiront plus tard — c'est vrai, et
          c'est la moitié de la vérité. L'autre moitié est ce que la personne
          a sous les yeux : des chiffres qui datent du dernier chargement. Le
          récit l'exige mot pour mot (« la lecture est du déjà-chargé »), et
          la signature d'échec du scénario est exactement celle-là : croire à
          l'écran un Wochenplan qui a peut-être changé depuis.

          Une phrase, hors ligne seulement — en ligne elle serait fausse.
          ============================================================ */}
      {!online && <span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span>}
      {wartend > 0 &&
        <span className="off-wartend">
          <b>{wartend} {wartend === 1 ? tt("wartet auf dein OK") : tt("warten auf dein OK")}</b> {tt("(die Sitzung war abgelaufen, als du sie eingegeben hast)")}
        </span>}
      {fremd.map((f) => (
        <span key={f.konto} className="off-fremd">
          <b>{f.anzahl}</b> {f.anzahl === 1
            ? tt("Eintrag ist auf einem anderen Konto geparkt")
            : tt("Einträge sind auf einem anderen Konto geparkt")} — {tt("sie gehen erst mit dessen nächster Anmeldung raus.")}
        </span>))}
      {online && wartend > 0 &&
        <button className="off-btn" disabled={busy} onClick={bestaetigen}>
          {busy ? tt("Wird gesendet …") : tt("Prüfen & senden")}</button>}
      {online && offen > 0 &&
        <button className="off-btn" disabled={busy} onClick={senden}>
          {busy ? tt("Wird gesendet …") : tt("Jetzt senden")}</button>}
    </div>
  );
}
