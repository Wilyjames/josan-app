// ============================================================
//  LAUF 4 · LE BANC · QUI JOUE (Wortlaut 540, concept §4.1).
//
//  Un geste nomme son acteur par `akteur: { profil, konto }` (geste-schema.mjs).
//  Le banc en fait l'ACTEUR DE SESSION que l'app pose au login, mot pour mot
//  comme App.jsx le fait (src/legacy/App.jsx:1314-1316) :
//    · un Mitarbeiter : { name, rolle: "mitarbeiter", drole: "mitarbeiter" } ;
//    · un profil de bureau : { name, rolle: <drole>, drole: <drole> }.
//  C'est cet acteur que lisent la garde des portes (src/lib/torwache.js,
//  `verlaufAkteur().drole` jugé par `darfSchreiben`) et le journal
//  (src/lib/verlauf.js, `logEreignis`). Les noms et les comptes viennent du
//  monde (welt.js, AKTEURE, tiré de datensatz.json) : rien n'est recopié ici,
//  sauf le Qualitätsmanager, que le monde VT2609 ne nomme pas encore (le
//  profil existe dans la matrice : src/lib/roles.js:13, `qm`).
// ============================================================
import { setVerlaufAkteur } from "../../../../src/lib/verlauf.js";
import { DROLE_ORDER, SCHREIB_BEREICHE, schreibRollen, schreibRechteAktuell } from "../../../../src/lib/roles.js";
import { AKTEURE, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";

/** Le profil du Drehbuch → le code de la matrice (la GF s'appelle « chefin »). */
export const DROLE_VON_PROFIL = Object.freeze({ gf: "chefin" });
const drolVon = (profil) => DROLE_VON_PROFIL[profil] || profil;

/** Le Mitarbeiter d'un compte « p-vt2609-m03 » (ou d'un maId donné). */
export function maAusKonto(konto) {
  const m = String(konto || "").match(/m(\d{2})$/i);
  return m ? maVon(`m${m[1]}`) : null;
}

/**
 * L'acteur de session d'un geste. Rend { profil, konto, name, drole, rolle,
 * maId } ou lève si le compte ne désigne personne du monde.
 */
export function akteurAus(akteur) {
  const profil = akteur && akteur.profil;
  const konto = akteur && akteur.konto;
  if (profil === "mitarbeiter") {
    const ma = (akteur.maId && maVon(akteur.maId)) || maAusKonto(konto);
    if (!ma) throw new Error(`akteur : le compte « ${konto} » ne désigne aucun Mitarbeiter du monde`);
    return { profil, konto, name: ma.name, drole: "mitarbeiter", rolle: "mitarbeiter", maId: ma.id };
  }
  const drole = drolVon(profil);
  const bekannt = AKTEURE[profil];
  if (!bekannt && !DROLE_ORDER.includes(drole) && drole !== "master")
    throw new Error(`akteur : profil inconnu de la matrice : ${profil}`);
  // Le QM n'a pas de fiche dans le monde VT2609 : son nom est celui de son compte.
  const name = bekannt ? bekannt.name : `VT2609 ${profil} · ${konto || profil}`;
  return { profil, konto, name, drole, rolle: drole, maId: null };
}

/** Pose l'acteur de session le temps de `fn`, comme alsAkteur (welt.js), avec `rolle`. */
export async function alsSitzung(a, fn) {
  setVerlaufAkteur({ name: a.name, rolle: a.rolle, drole: a.drole });
  try { return await fn(); }
  finally { setVerlaufAkteur(null); }
}

/** Tous les profils de la Disposition que la matrice connaît, master compris. */
export const ALLE_PROFILE = Object.freeze(["master", ...DROLE_ORDER]);

/**
 * Un profil SANS droit d'écrire dans ce domaine de la matrice (pour WRONG
 * ACTOR). Rend le premier, dans l'ordre de la maison, ou null si tous y
 * écrivent. `ausser` écarte un profil (celui qui joue déjà).
 */
export function falscherProfil(bereich, { ausser = null } = {}) {
  if (!SCHREIB_BEREICHE[bereich]) return null;
  const darf = new Set(schreibRollen(bereich, schreibRechteAktuell()));
  return ALLE_PROFILE.find((p) => !darf.has(p) && p !== ausser) || null;
}

/** L'acteur de session d'un profil de bureau désigné par son code de matrice. */
export function akteurVonDrole(drole) {
  const profil = Object.entries(DROLE_VON_PROFIL).find(([, d]) => d === drole)?.[0] || drole;
  return akteurAus({ profil, konto: `p-vt2609-${profil}` });
}
