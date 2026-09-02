// ============================================================
//  AbwesenheitWaechter — sentinelle de l'AU manquante (n°112).
//
//  LE DÉFAUT (S-018, 12.08) : au moment de déclarer sa maladie, le
//  Mitarbeiter lit « Die AU kannst du auch später nachreichen. » La phrase
//  est juste — on ne bloque pas un malade pour un papier. Mais rien, ensuite,
//  ne réclamait ce papier : Krank genehmigt le 03.08 sans AU, mesuré sept
//  jours plus tard → 223 notifications avant, 223 après. Et l'écran
//  Abwesenheiten, filtré sur « nur aktuelle & kommende », ne l'affichait même
//  plus — le dossier sortait de la vue avec son justificatif jamais fourni.
//
//  Pendant ce temps l'argent part : en Vollzeit le Krank est payé dès
//  l'approbation (n°64), AU ou pas.
//
//  Trois étages — 3, 7, 14 jours — et au dernier la Verwaltung et le Lohn
//  sont prévenus : passé deux semaines ce n'est plus un oubli, c'est un
//  dossier. Ids DÉTERMINISTES `au-fehlt:<antragId>:<stufe>` ET portant le
//  destinataire : le n°60 l'avait écrit, le n°111 me l'a rappelé à mes
//  dépens le même jour — sans le rôle dans l'id, le second avis écrase le
//  premier et un seul profil reçoit quoi que ce soit.
//
//  Ce composant ne rend RIEN : il vit à côté de la cloche, comme ses frères
//  KraftstoffWaechter, MaterialWaechter et FuhrparkWaechter.
// ============================================================
//  n°266 — et elle sait SORTIR : l'AU enfin fournie retire ses propres
//  relances, à tous ses destinataires. Voir `hinfaelligeMeldungIds`.
import { useEffect, useRef } from "react";
import { krankOhneAU, AU_ESKALATION_EMPFAENGER } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function AbwesenheitWaechter({ antraege = [], mitarbeiter = [], aktiv = true }) {
  const gesendet = useRef(new Set());

  useEffect(() => {
    // n°266 — le balayage de sortie a besoin de TOUTES ses sources : sans le
    // personnel, `maId` reste vide et le soll perdrait les avis adressés aux
    // Mitarbeiter, qu'on retirerait alors comme s'ils étaient réglés.
    if (!aktiv || !antraege.length || !(mitarbeiter || []).length) return;
    const idVon = new Map((mitarbeiter || [])
      .filter((m) => m && m.name).map((m) => [String(m.name).trim().toLowerCase(), m.id]));
    const lot = [];
    const soll = []; // ce que la règle émettrait MAINTENANT — cache ignoré
    for (const f of krankOhneAU(antraege)) {
      if (!f.stufe) continue;                      // trop tôt : la liste suffit
      // Q12 (02.09.2026, agents) — « la relance ne clôt jamais un dossier :
      // sept mois après, même étage kritisch ». RÈGLE DE WILFRID : passé
      // AU_ABSCHLUSS_TAGE jours après la FIN de l'arrêt, on clôt la relance et
      // le dossier porte « AU nie erhalten ». Il reste VISIBLE à l'écran
      // (n°112) — mais il sort du `soll`, donc `raeumeAuf` (n°266) retire
      // aussi les avis déjà partis : une liste qu'on ne peut plus vider est ce
      // qui a fait naître le n°213.
      if (f.abgeschlossen) continue;
      const cle = `au-fehlt:${f.id}:${f.stufe.tage}`;
      const zeitraum = `${f.von} – ${f.bis}`;
      const maId = idVon.get(String(f.name || "").trim().toLowerCase());
      if (maId) soll.push(cle);
      if (f.stufe.tage >= 14)
        for (const rolle of AU_ESKALATION_EMPFAENGER) soll.push(`${cle}:${rolle}`);
      if (gesendet.current.has(cle)) continue;
      gesendet.current.add(cle);
      if (maId) {
        lot.push({ id: cle, an: "ma:" + maId, typ: "au_fehlt",
          prioritaet: f.stufe.prioritaet, titel: f.stufe.titel,
          text: `${f.stufe.text} (${zeitraum} · ${f.tage} ${f.tage === 1 ? "Tag" : "Tage"})`,
          ziel: { tab: "antr" } });
      }
      if (f.stufe.tage >= 14) {
        for (const rolle of AU_ESKALATION_EMPFAENGER)
          lot.push({ id: `${cle}:${rolle}`, an: "dispo:" + rolle, typ: "au_fehlt",
            prioritaet: "wichtig", titel: "AU-Bescheinigung seit zwei Wochen offen",
            text: `${f.name}: ${zeitraum} — ${f.tage} Tage ohne AU. Bitte klären.`,
            ziel: { view: "abwesenheiten" } });
      }
    }
    // n°266 — SORTIE (§11.1) : l'AU fournie, l'Antrag retiré, l'étage franchi
    // qui remplace le précédent. Le garde plus haut assure que la source
    // existe : sur une liste vide on ne balaie pas, on ne sait rien.
    (async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      await notificationsRepository.raeumeAuf({ praefix: "au-fehlt:", typen: ["au_fehlt"], sollIds: soll });
    })().catch((e) => console.warn("[abwesenheit] AU-Mahnungen", e));
  }, [aktiv, antraege, mitarbeiter]);

  return null;
}
