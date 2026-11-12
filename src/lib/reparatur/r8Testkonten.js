// ============================================================
//  R8 (06.11.2026) — L'ARCHIVAGE DES COMPTES TEST DE LA PROD. Décision pure,
//  sans réseau : l'outil scripts/reparatur/r8-testkonten.mjs lit, ce module
//  décide, le banc src/__tests__/reparatur-r8-testkonten-pglite.test.js joue.
//
//  RÈGLE DU COORDINATEUR : JAMAIS DE DELETE. Archiver = le geste « désactiver »
//  de l'app (admin-accounts, action setActive : profiles.aktiv = false, trace
//  « zugang_deaktiviert » au Verlauf). Réversible : --zurueck remet aktiv = true
//  pour les seuls comptes de la photo.
//
//  NE SONT JAMAIS DANS LE LOT :
//   · un compte qui n'est pas en @josan-test.invalid (refus de tout l'outil) ;
//   · les comptes COMMUNS master et chefin (drole ou droles) : geste de le propriétaire ;
//   · un compte test LIÉ À UNE FICHE vivante (mitarbeiter) : la cloche
//     « ma:<fiche> » le compte parmi ses destinataires ; le fermer change le
//     routage de cette fiche. Il est nommé, la décision revient à le propriétaire ;
//   · un compte déjà inactif (rien à faire).
// ============================================================

export const TEST_DOMAENE = "@josan-test.invalid";
export const GEMEINSAME_ROLLEN = Object.freeze(["master", "chefin"]);

export const istTestMail = (m) => /@josan-test\.invalid$/i.test(String(m || "").trim());
//  profiles.aktiv est NOT NULL dans le schéma (relecture R8, m-6 : le commentaire disait « nullable »).
//  `!== false` reste la lecture de l'app (admin-accounts, BUGS-947 n°2) et ne coûte rien.
export const istAktiv = (p) => p.aktiv !== false;
export function istGemeinsam(p) {
  const droles = Array.isArray(p.droles) ? p.droles : [];
  return GEMEINSAME_ROLLEN.includes(p.drole) || droles.some((r) => GEMEINSAME_ROLLEN.includes(r));
}

/**
 * @param {object} p
 * @param {Array<{id:string,email:string,aktiv:boolean|null,drole?:string,droles?:string[]}>} p.konten  les profils en @josan-test.invalid
 * @param {Array<{id:string,fiche:string}>} p.bindungen  les comptes test liés à une fiche vivante
 * @returns {{lot:object[], gemeinsam:object[], gebunden:object[], schonInaktiv:object[], fremd:object[]}}
 */
export function r8Plan({ konten, bindungen }) {
  const fiche = new Map();
  for (const b of bindungen || []) { if (!fiche.has(String(b.id))) fiche.set(String(b.id), []); fiche.get(String(b.id)).push(String(b.fiche)); }
  const out = { lot: [], gemeinsam: [], gebunden: [], schonInaktiv: [], fremd: [] };
  for (const k of konten || []) {
    const z = { id: String(k.id), email: String(k.email || ""), aktiv: k.aktiv, drole: k.drole || null };
    if (!istTestMail(z.email)) out.fremd.push(z);
    else if (!istAktiv(k)) out.schonInaktiv.push(z);
    else if (istGemeinsam(k)) out.gemeinsam.push(z);
    else if (fiche.has(z.id)) out.gebunden.push({ ...z, fichen: fiche.get(z.id) });
    else out.lot.push(z);
  }
  return out;
}

/**
 * La relecture : chaque compte du lot est inactif ; les comptes ACTIFS hors
 * test n'ont pas bougé (même nombre ET même liste, par empreinte) ; les communs
 * sont restés actifs.
 * @returns {string[]} les écarts
 */
export function r8Pruefen(photo, { konten, echteAktiv, echteSig }) {
  const e = [];
  const nach = new Map((konten || []).map((k) => [String(k.id), k]));
  for (const z of photo.lot || []) {
    const k = nach.get(z.id);
    if (!k) e.push(`${z.id} : le profil n'existe plus (un compte archivé ne se supprime jamais)`);
    else if (istAktiv(k)) e.push(`${z.id} : encore actif`);
  }
  for (const z of photo.gemeinsam || []) {
    const k = nach.get(z.id);
    if (!k || !istAktiv(k)) e.push(`${z.id} : compte commun (${z.drole || "?"}) touché`);
  }
  if (Number(echteAktiv) !== Number(photo.echteAktiv)) e.push(`comptes réels actifs : ${echteAktiv} au lieu de ${photo.echteAktiv} (photo)`);
  //  m-4 : la liste, pas seulement le nombre (un échange garde le nombre).
  else if (photo.echteSig && echteSig !== photo.echteSig) e.push("comptes réels actifs : même nombre, autre liste (un compte réel a changé d'état)");
  return e;
}

/** La trace, à la forme de admin-accounts (kontoSpurEintrag) : domaene zugaenge. */
export function r8Eintrag({ ts, userId, aktivNachher, werkzeugTs }) {
  return {
    id: `r8-${String(werkzeugTs).replace(/[^A-Za-z0-9]/g, "")}-${aktivNachher ? "an" : "aus"}-${String(userId).replace(/[^A-Za-z0-9]/g, "")}`.slice(0, 64),
    ts, domaene: "zugaenge", aktion: aktivNachher ? "zugang_aktiviert" : "zugang_deaktiviert",
    ref: JSON.stringify({ userId }),
    vorher: aktivNachher ? "inaktiv" : "aktiv", nachher: aktivNachher ? "aktiv" : "inaktiv",
    details: { quelle: "server", aktion_api: "setActive", werkzeug: "r8-testkonten", grund: "Testkonto archiviert (R8), reversibel" },
  };
}
