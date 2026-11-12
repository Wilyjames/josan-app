// ============================================================
//  BLOC BE · LA FENETRE DE LA SEQUENCE FINALE, VUE DES LOTS QUI NE SONT PAS
//  master NI verwaltung (24.09.2026, ordre de le propriétaire « fais tout pour avoir
//  100 % » ; levee du 23.09 de l ordre du 13.09, staging SEULEMENT).
//
//  Ce fichier ne joue aucune ancre (un fichier qui commence par `_` n est pas
//  un lot, be-montieren ne le monte pas). Il porte trois choses, et chacune
//  n existe qu ICI pour les lots kraftstoff, lnb, teamleiter, einsatzleiter
//  et mitarbeiter :
//
//   ① L ARMEMENT. Une branche « pour de vrai » ne joue QUE si les trois
//      conditions tiennent ensemble, relues a chaque appel :
//        · JOSAN_V10_SCHLUSSSEQUENZ=spielen (convention de verwaltung-1/-2 et
//          des lots master) ;
//        · la PAGE est sur le staging (`stagingWache` de _master-gemeinsam,
//          qui lit l URL de la page et jamais la variable du lanceur) ;
//        · la photo A de la sequence existe, a son empreinte d origine, a ete
//          prise sur le staging et n a pas plus de SICHERUNG_MAX_STUNDEN
//          heures (`photoAusStand`, meme fichier). Une ecriture sans retour ne
//          se pose pas si la restauration qui la defera n est pas assuree.
//      Sans la variable, rien ne change : chaque recette garde son verdict
//      d aujourd hui. Avec la variable mais sans staging ou sans photo, la
//      branche armee rend BLOCKED en le disant, et n ecrit rien.
//
//   ② LE CARNET DE LA FENETRE. Le conducteur (be-schluss) lance UN be-lauf
//      par etape : ce qu une etape apprend (le montant de la chaine S, la
//      marque d un depot du Postfach) ne survit pas dans la memoire du
//      processus. Il vit dans le fichier d etat de la sequence
//      (SEQUENZ-STAND.json, `standLesen`/`standSchreiben`), sous la cle
//      `schluss_be`, et chaque note porte l EMPREINTE de la photo A : une
//      note d une fenetre precedente (autre photo) ne vaut plus rien, elle
//      ne peut pas designer un objet de la campagne par hasard.
//
//   ③ AUCUN SECRET, AUCUNE DONNEE PERSONNELLE dans ce carnet : des marques de
//      recette, des montants de semence, des horodatages, un nom d affichage
//      de salarie du jeu d essai VT2609.
// ============================================================
import {
  stagingWache, standLesen, standSchreiben, photoAusStand, SICHERUNG_MAX_STUNDEN,
} from "./_master-gemeinsam.mjs";

/** La branche armee est demandee par le conducteur. */
export const SCHLUSS_SPIELEN = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase() === "spielen";

/** La fenetre est-elle ouverte pour CETTE page, maintenant ?
 *  Rend { ok, armiert, sha, host, alter_h } ou { ok:false, armiert, grund }.
 *  `armiert:false` : la variable manque, l appelant garde son chemin
 *  d aujourd hui. `armiert:true, ok:false` : la variable est la mais une
 *  garde refuse ; l appelant rend BLOCKED avec `grund` et n ecrit rien. */
export function fensterPruefen(page) {
  if (!SCHLUSS_SPIELEN) {
    return { ok: false, armiert: false,
      grund: "hors sequence finale : JOSAN_V10_SCHLUSSSEQUENZ ne vaut pas « spielen »" };
  }
  const w = stagingWache(page);
  if (!w.ok) return { ok: false, armiert: true, grund: w.grund };
  const p = photoAusStand();
  if (!p.ok) {
    return { ok: false, armiert: true,
      grund: `sequence finale demandee, mais la photo A ne couvre pas cette ecriture : ${p.grund}. Rien n a ete touche` };
  }
  const alterH = (Date.now() - Date.parse((p.stand && p.stand.genommen_am) || 0)) / 3600000;
  if (!(alterH >= 0 && alterH <= SICHERUNG_MAX_STUNDEN)) {
    return { ok: false, armiert: true,
      grund: `sequence finale demandee, mais la photo A a ${Number.isFinite(alterH) ? alterH.toFixed(1) : "?"} h`
        + ` (plafond ${SICHERUNG_MAX_STUNDEN} h, JOSAN_BE_SICHERUNG_MAX_STUNDEN) : la restauration rendrait un soir perime. Rien n a ete touche` };
  }
  return { ok: true, armiert: true, sha: p.sha, host: w.host, alter_h: Math.round(alterH * 10) / 10 };
}

/** Une note du carnet, ou null si elle manque ou appartient a une autre photo. */
export function fensterNotizLesen(sha, schluessel) {
  if (!sha) return null;
  const s = standLesen() || {};
  const alle = s.schluss_be && typeof s.schluss_be === "object" ? s.schluss_be : {};
  const n = alle[schluessel];
  return n && n.photo_sha === sha ? n : null;
}

/** Complete une note du carnet (fusion au premier niveau de la note). */
export function fensterNotizSchreiben(sha, schluessel, patch) {
  const s = standLesen() || {};
  const alle = s.schluss_be && typeof s.schluss_be === "object" ? s.schluss_be : {};
  const alt = alle[schluessel] && alle[schluessel].photo_sha === sha ? alle[schluessel] : {};
  const neu = { ...alt, ...patch, photo_sha: sha, aktualisiert: new Date().toISOString() };
  standSchreiben({ schluss_be: { ...alle, [schluessel]: neu } });
  return neu;
}

/** LA CHAINE S (argent reel sur le staging, dans la fenetre seulement).
 *  Le contrat de noms que les cinq lots partagent : m01, sa Schicht du
 *  vendredi sur le Probekasten du moyeu, la marque du detour. */
export const KETTE_S = {
  schluessel: "kette_s",
  mitarbeiter: "m01",
  marke: "BE2609 mitarbeiter-kraftstoff-anfrage · BE-KS1-S",
  jeton: /BE-KS1-S(?![\w-])/,
  kasten: "BE-EL2 Probekasten",
};

/** La note de la chaine S de CETTE fenetre, ou null. */
export const ketteSLesen = (sha) => fensterNotizLesen(sha, KETTE_S.schluessel);
export const ketteSSchreiben = (sha, patch) => fensterNotizSchreiben(sha, KETTE_S.schluessel, patch);
