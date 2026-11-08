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
//  Seule la DERNIÈRE Mitteilung dispo de l'homme compte (comme A-a) : un
//  message différent entre-temps → la nouvelle s'ajoute normalement.
// ============================================================

/** alt + add, où chaque rappel identique au dernier message dispo de son maId rafraîchit celui-ci au lieu de s'ajouter. */
export function msgsErinnerungErneuern(alt, add) {
  let liste = Array.isArray(alt) ? [...alt] : [];
  for (const a of Array.isArray(add) ? add : []) {
    if (!a) continue;
    let i = -1;
    if (a.from === "dispo" && a.maId) {
      for (let k = liste.length - 1; k >= 0; k--) {
        const m = liste[k];
        if (m && m.from === "dispo" && m.maId === a.maId) { i = k; break; }
      }
    }
    const alteM = i >= 0 ? liste[i] : null;
    if (alteM && alteM.text === a.text) {
      liste = [...liste.slice(0, i), ...liste.slice(i + 1), { ...alteM, ts: a.ts || alteM.ts, rm: false, rd: a.rd !== undefined ? a.rd : alteM.rd }];
    } else {
      liste.push(a);
    }
  }
  return liste;
}
