// ============================================================
//  05.09.2026 (soir) — voie5, PASSAGE DE CONFIRMATION KONF2, lot S13/S14/S15.
//  ORDRE DE LE PROPRIÉTAIRE (19h30/19h50) : retester A L'ECRAN les correctifs du
//  jour, sans rejouer les scenarios ni leur tableau d'impact entier — SEULES
//  les lignes repariert[] de 13.fix.json comptent ici.
//
//  S13 « Ein geschlossener Monat, den man aufbrechen will ».
//  13.fix.json porte CINQ lignes repariert[] :
//   (1) le point de restauration AVANT reouverture (backup.js,
//       VOR_MONAT_OEFFNEN_KEY, monatOeffnenSicherung) — mecanisme interne
//       SILENCIEUX (« filet automatique, pas la photo de quelqu'un »,
//       texte du fix), et son seul beweis cite est un banc (30 fichiers/
//       364 tests). Aucune surface d'ecran ne le montre EN SOI ; le
//       declencher reellement exige de rouvrir le mois 2026-09 REEL — un
//       GESTE GLOBAL (regle 4, dej[a] refusee par la sonde s13 d'origine
//       elle-meme, cf. son en-tete) qu'un mesureur ne joue pas : ce
//       serait verrouiller/deverrouiller la paie reelle de 66 hommes pour
//       un test. => kein Bildschirm.
//   (2) la date du backup ENTRE dans verlauf[last].sicherungVom et la
//       trace n158 — meme mecanisme, meme beweis 100% banc, meme geste
//       global necessaire pour l'observer en direct. => kein Bildschirm.
//   (3) l'ecran du retour (carte DATENSICHERUNG, ligne "Stand vor
//       Monats-Wiedereröffnung") — beweis explicite : "Lecture a l'ecran
//       par la sonde corrigee, acte 6 (SYSTEM > System-Health)".
//   (4) le panneau MONATSABSCHLUSS lui-meme (ligne "Stand vom ...") —
//       lu par l'acte 1 de la sonde (liesAbschlussPanneau).
//   (5) LA SONDE CORRIGEE elle-meme (faux rouge d'instrument repare) :
//       actes 5 (Speicher renvoie desormais vers System-Health) et 6
//       (carte Datensicherung existe) de s13-monat-aufbrechen.schirm.mjs.
//
//  CE QUE CE FICHIER FAIT : il IMPORTE et JOUE s13-monat-aufbrechen.schirm.mjs
//  telle qu'elle est au depot (aucune modification) — exactement la
//  consigne pour une ligne dont le `wo` est une sonde : "tu joues la sonde
//  corrigee telle qu'elle est au depot". Son verdict (o.mesure "s13_akte")
//  fournit directement les actes 1,3,5,6 dont j'ai besoin pour les lignes
//  (3),(4),(5). Les lignes (1),(2) sont jugees kein Bildschirm ci-dessous,
//  sans jouer aucun geste supplementaire (rien a lire de plus en securite).
// ============================================================
import { probe as s13Origine } from "./s13-monat-aufbrechen.schirm.mjs";

export const probe = {
  nom: "s13-konf2-voie5",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/13.fix.json — confirmation KONF2, voie5",
  joue: async (page, o) => {
    o.ok(true, "S13-KONF2 : lignes (1) et (2) de 13.fix.json — mecanisme interne silencieux "
      + "(VOR_MONAT_OEFFNEN_KEY/monatOeffnenSicherung, sicherungVom en Verlauf/trace n158), beweis "
      + "100% banc dans le fix, aucune surface d'ecran directe ; le declencher reellement exigerait de "
      + "rouvrir le mois reel 2026-09 (geste global, regle 4, deja refuse par la sonde d'origine elle-meme) "
      + "— NON JOUE par doctrine. verdikt = kein Bildschirm pour ces deux lignes.");

    await s13Origine.joue(page, o);
  },
};
