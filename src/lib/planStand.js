// ============================================================
//  07.10.2026 · Wortlaut 410 ① — LE PLAN DATE CHAQUE SCHICHT QU'IL CHANGE.
//
//  « c est le dernier etat modifier qui prime » (le propriétaire, 07.10.2026). Pour
//  que la Leistungsnachweis-Vorbereitung sache si le Wochenplan a bougé APRÈS
//  la correction du Leistungsnachweis-Manager, chaque Schicht porte la date de
//  son dernier changement : `day.stand = { am, von }`.
//
//  OÙ LA DATE SE POSE. Pas dans les cent gestes de l'écran qui modifient une
//  semaine : un seul oubli y suffirait à mentir. Elle se pose à LA porte
//  d'écriture de la semaine (`planungRepository.writeWeek`), par comparaison
//  avec la semaine que le magasin portait juste avant : une Schicht dont le
//  contenu a changé reçoit l'heure de l'écriture et son auteur ; une Schicht
//  inchangée garde la date qu'elle avait. La date que l'écran envoie n'est
//  jamais crue : elle viendrait d'une lecture ancienne.
//
//  CE QUI COMPTE COMME UN CHANGEMENT DE LA SCHICHT (la liste de la clause :
//  « heure, personne, fonction, matériel, Baustelle ») : la case du jour
//  (heure, Kunde, A-Nummer, statut, Treffpunkt, Ansprechpartner, numéros,
//  Zusatz dont les statuts du matériel de la clause 413, marques), le titre
//  du jour, l'adresse et le numéro du Kasten, son Nachweis (le matériel
//  planifié une fois au Kasten touche tous ses jours), chaque ligne de
//  personnel ce jour-là (nom, fonction, Zweitfunktion, lettre du gabarit,
//  voiture) et le matériel de ce jour. La forme de comparaison est celle de
//  `packWeek` : un champ que la relecture complète à vide ne passe pas pour
//  un changement.
//
//  CE QUI N'EST PAS INVENTÉ. Sans semaine d'avant (première écriture, ou
//  lecture impossible), on ne sait pas ce qui a changé : les dates portées
//  restent telles quelles, aucune n'est posée. Une Schicht neuve (son `sid`
//  n'existait pas) est datée si elle porte quelque chose.
// ============================================================
import { packWeek } from "./woche.js";
import { standNormalisieren, planAm } from "./schichtStand.js";

/** Le contenu d'UNE Schicht (bloc `b`, jour `d`) sous la forme de `packWeek`,
 *  sans son identité (`sid`) ni sa date (`stand`). */
export function schichtInhalt(b, d) {
  const p = packWeek({ tag: "", monday: null, blocks: [b] }).blocks[0];
  if (!p) return null;
  const tag = Array.isArray(p.d) ? p.d[d] : null;
  const zelle = Array.isArray(tag) ? tag.slice(0, 13).concat([tag[14] || "", tag[15] || ""]) : null;
  return {
    zelle,
    titel: Array.isArray(p.t) ? p.t[d] || "" : "",
    a: p.a || "", rn: p.rn || "",
    n: p.n || null,
    // l-revue-c 11.11 (R24 lot 6, planStand:48) : une ligne de personnel VIDE ce jour-là (« + Person ») ne date
    // pas la Schicht — l'en-tête : « un champ que la relecture complète à vide ne passe pas pour un changement ».
    p: (p.p || []).map((zeile) => (Array.isArray(zeile) ? zeile[d] || null : null)).filter((x) => !leer(x)),
    m: (p.m || []).filter((m) => Array.isArray(m) && Number(m[0]) === d),
  };
}

const leer = (x) => x == null || x === "" || (Array.isArray(x) && x.every(leer))
  || (typeof x === "object" && !Array.isArray(x) && Object.values(x).every(leer));

/** La Schicht porte-t-elle quelque chose (heure, personne, matériel, statut) ?
 *  Le titre et l'adresse du Kasten seuls ne font pas une Schicht. */
export function schichtHatInhalt(inhalt) {
  if (!inhalt) return false;
  return !leer(inhalt.zelle) || !leer(inhalt.p) || inhalt.m.length > 0;
}

/** La même Schicht, en texte, pour comparer deux écritures. */
export const schichtSignatur = (b, d) => JSON.stringify(schichtInhalt(b, d));

/**
 *  LA DATE POSÉE À L'ÉCRITURE. Fonction pure : `jetzt` et `von` viennent de la
 *  porte, jamais d'une horloge lue ici.
 *
 *  Rend `{ woche, geaendert }` : la semaine à écrire, chaque Schicht portant
 *  sa date juste, et la liste des `sid` datés par CETTE écriture.
 */
export function planStandStempeln(alt, neu, { jetzt = null, von = null, ma = false } = {}) {
  if (!neu || typeof neu !== "object") return { woche: neu, geaendert: [] };
  const am = standNormalisieren({ am: jetzt, von });
  //  06.11.2026 (hotfix Schicht a) : l'écriture d'un Mitarbeiter date la
  //  Schicht, mais garde la date du planificateur d'avant (`plan`).
  const neuStand = (war) => (ma ? standNormalisieren({ ...am, ma: true, plan: planAm(war) }) : am);
  // Sans heure, rien ne se date : la semaine passe telle quelle.
  if (!am) return { woche: neu, geaendert: [] };
  // Sans semaine d'avant, on ne sait pas ce qui a changé : rien n'est posé.
  if (!alt || typeof alt !== "object") return { woche: neu, geaendert: [] };

  const vorher = new Map();
  for (const b of (alt.blocks || [])) {
    if (!b || !Array.isArray(b.days)) continue;
    b.days.forEach((D, d) => {
      const sid = D && D.sid;
      if (sid) vorher.set(sid, { sig: schichtSignatur(b, d), stand: standNormalisieren(D.stand) });
    });
  }

  const geaendert = [];
  const blocks = (neu.blocks || []).map((b) => {
    if (!b || !Array.isArray(b.days)) return b;
    const days = b.days.map((D, d) => {
      if (!D || typeof D !== "object") return D;
      const sid = D.sid;
      const war = sid ? vorher.get(sid) : null;
      const sig = schichtSignatur(b, d);
      const frisch = war ? war.sig !== sig : schichtHatInhalt(schichtInhalt(b, d));
      const stand = frisch ? neuStand(war && war.stand) : (war ? war.stand : null);
      if (frisch && sid) geaendert.push(sid);
      const kopie = { ...D };
      if (stand) kopie.stand = stand; else delete kopie.stand;
      return kopie;
    });
    return { ...b, days };
  });
  return { woche: { ...neu, blocks }, geaendert };
}

/** La semaine sans aucune date de Schicht. Sert à la fusion de deux
 *  planificateurs (W2) et au jugement du droit : une date n'est pas une saisie,
 *  et elle ne doit ni faire un conflit ni passer pour une colonne écrite. */
export function ohneStand(w) {
  if (!w || typeof w !== "object") return w;
  return {
    ...w,
    blocks: (w.blocks || []).map((b) => (b && Array.isArray(b.days)
      ? { ...b, days: b.days.map((D) => {
        if (!D || typeof D !== "object" || !("stand" in D || "gesendet" in D)) return D;
        const rest = { ...D };
        delete rest.stand;
        //  07.11.2026 (hotfix Plan senden) : la copie envoyée (planKopie.js)
        //  non plus n'est pas une saisie — ni conflit, ni colonne écrite.
        delete rest.gesendet;
        return rest;
      }) }
      : b)),
  };
}
