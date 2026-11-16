// ============================================================
//  HYGIÈNE · anti-doublon de state:msgs, 2e moitié (07.11.2026, notif-mineurs).
//  A-a (planSenden.js msgsOhneGleicheWiederholung) a fermé les doublons du
//  « Plan senden ». Restent les RAPPELS automatiques qui réécrivent le MÊME
//  texte à chaque clic : « Fehlende LN anmahnen » et « Sakra anschreiben »
//  (App.jsx). Eux n'ont pas de cloche : supprimer la copie (règle A-a) tuerait
//  le rappel. Ici la copie ne s'AJOUTE plus, elle RAFRAÎCHIT : la dernière
//  Mitteilung « dispo » identique de cet homme passe en fin de liste, avec la
//  nouvelle heure et « non lue » côté Mitarbeiter (rm:false). Son id ne change
//  pas (aucune référence ne pend). La liste ne grandit plus, le rappel reste.
//  Seul le DERNIER ENVOI dispo de l'homme compte (R24-07 : un envoi = ses Mitteilungen de même ts) : un
//  message différent entre-temps → la nouvelle s'ajoute normalement.
// ============================================================

/** alt + add, où chaque rappel identique au dernier message dispo de son maId rafraîchit celui-ci au lieu de s'ajouter. */
export function msgsErinnerungErneuern(alt, add) {
  let liste = Array.isArray(alt) ? [...alt] : [];
  // l-revue-c 11.11 (R24-07) : « Fehlende LN anmahnen » envoie UN rappel par LN manquant, tous à la même
  // heure (`ts`). Comparer au seul dernier message faisait s'ajouter chaque rappel d'un homme à deux LN
  // (le n°1 face au n°2). On compare donc au dernier ENVOI dispo de l'homme (ses Mitteilungen dispo de
  // même `ts` que sa dernière), pris AVANT ce lot ; un message différent entre-temps ajoute toujours.
  //  L'envoi ne compte que tant que ses textes sont ceux du lot : un message différent (même à la même heure)
  //  ferme l'envoi, comme avant (en-tête, ④).
  const texte = new Map();
  for (const a of Array.isArray(add) ? add : []) if (a && a.from === "dispo" && a.maId) (texte.get(a.maId) || texte.set(a.maId, new Set()).get(a.maId)).add(a.text);
  const lot = new Map();
  for (let k = liste.length - 1; k >= 0; k--) {
    const m = liste[k];
    if (!m || m.from !== "dispo" || !m.maId || !texte.has(m.maId)) continue;
    const l = lot.get(m.maId) || lot.set(m.maId, { ts: m.ts, ms: [], zu: false }).get(m.maId);
    if (l.zu) continue;
    if (l.ts === m.ts && texte.get(m.maId).has(m.text)) l.ms.push(m); else l.zu = true;
  }
  for (const a of Array.isArray(add) ? add : []) {
    if (!a) continue;
    const l = a.from === "dispo" && a.maId ? lot.get(a.maId) : null;
    const alteM = l ? l.ms.find((m) => m.text === a.text && liste.includes(m)) : null;
    if (alteM) {
      liste = [...liste.filter((m) => m !== alteM), { ...alteM, ts: a.ts || alteM.ts, rm: false, rd: a.rd !== undefined ? a.rd : alteM.rd }];
    } else {
      liste.push(a);
    }
  }
  return liste;
}
