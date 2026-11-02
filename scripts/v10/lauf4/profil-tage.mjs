// ============================================================
//  LAUF 4 · LA TABLE PROFIL x JOUR (transversalité, §3 ter point 1).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 ter.
//  « Les seize profils jouent tous, chaque jour où leur métier travaille. »
//  Ce module mesure, pour chaque profil et chaque jour de la fenêtre (les 21
//  jours plus les sept jours d'hiver ciblés), les gestes où il est ACTEUR
//  (akteur.profil) et ceux où il est LECTEUR (lesen[].profil, dans un geste
//  joué par un autre profil). Il nomme les trous : un profil sans aucun
//  geste acteur un jour où d'autres profils en ont. Il ne lit, ne joue et
//  n'écrit rien d'autre ; il se régénère entièrement depuis le Drehbuch, il
//  ne se fige jamais.
//
//  Ce que cette table NE rend PAS : un profil jamais lecteur d'un module
//  qu'il a le droit de lire (§3 ter, point 2.3) demande le relevé des droits
//  par profil (LAUF-4/PROFILE-LAUF-4.json, lot K10), qui n'est pas encore
//  poussé ; ce point reste dit « inconnu » tant que cette source n'existe pas.
//
//  Usage :
//    node scripts/v10/lauf4/profil-tage.mjs            écrit PROFIL-TAGE.json
//    node scripts/v10/lauf4/profil-tage.mjs --stdout    l'écrit aussi sur la sortie
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, PROFILE, FENSTER, WINTERTAGE, RACINE } from "./geste-schema.mjs";

export const ZIEL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/PROFIL-TAGE.json";

/** Les jours de la fenêtre (26.11 au 16.12), puis les sept jours d'hiver ciblés. */
export function tousLesJours() {
  const jours = [];
  let d = new Date(`${FENSTER.von}T12:00:00Z`);
  const bis = new Date(`${FENSTER.bis}T12:00:00Z`);
  while (d <= bis) { jours.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  jours.push(...WINTERTAGE);
  return jours;
}

/**
 * La table profil x jour, depuis les gestes déjà lus. Pure : ne lit ni
 * n'écrit aucun fichier.
 */
export function profilTageRechnen(gesten) {
  const jours = tousLesJours();
  const joursConnus = new Set(jours);
  const totalParJour = new Map(jours.map((t) => [t, 0]));
  for (const g of gesten || []) if (g && joursConnus.has(g.tag)) totalParJour.set(g.tag, totalParJour.get(g.tag) + 1);

  const vide = () => Object.fromEntries(jours.map((t) => [t, { akteur: 0, lecteur: 0 }]));
  const profils = Object.fromEntries(PROFILE.map((p) => [p, { jours: vide(), ...(p === "mitarbeiter" ? { comptes: {} } : {}) }]));

  for (const g of gesten || []) {
    if (!g || !joursConnus.has(g.tag)) continue;
    const ap = g.akteur && g.akteur.profil;
    if (ap && profils[ap]) {
      profils[ap].jours[g.tag].akteur++;
      if (ap === "mitarbeiter" && g.akteur.konto) {
        const c = profils.mitarbeiter.comptes[g.akteur.konto] || (profils.mitarbeiter.comptes[g.akteur.konto] = {});
        c[g.tag] = (c[g.tag] || 0) + 1;
      }
    }
    for (const l of g.lesen || []) {
      if (l && profils[l.profil]) profils[l.profil].jours[g.tag].lecteur++;
    }
  }

  const trous = [];
  for (const p of PROFILE) for (const t of jours) {
    if (profils[p].jours[t].akteur > 0) continue;
    const total = totalParJour.get(t);
    trous.push({
      profil: p, tag: t,
      motif: total > 0
        ? `aucun geste acteur ce jour, alors que ${total} gestes d'autres profils y sont posés`
        : "aucun geste posé pour ce jour, tous profils confondus",
    });
  }

  return {
    erzeugtAm: new Date().toISOString(),
    source: `${(gesten || []).length} gestes lus par liesDrehbuch()`,
    fenetre: { von: FENSTER.von, bis: FENSTER.bis, wintertage: WINTERTAGE },
    totalParJour: Object.fromEntries(jours.map((t) => [t, totalParJour.get(t)])),
    profils,
    trous,
    droitsDeLecture: "inconnu : PROFILE-LAUF-4.json (menue et droits de lecture par profil, lot K10) n'est pas encore pousse ; un profil jamais lecteur d'un module qu'il a le droit de lire ne peut pas encore se dire",
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { gesten, fehler } = liesDrehbuch();
  if (fehler.length) { console.error(`${fehler.length} faute(s) de schema, premiere : ${fehler[0]}`); process.exit(1); }
  const table = profilTageRechnen(gesten);
  const ziel = join(RACINE, ZIEL_REL);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify(table, null, 1) + "\n");
  if (process.argv.includes("--stdout")) console.log(JSON.stringify(table, null, 1));
  console.log(`LAUF 4 · profil-tage : ${gesten.length} gestes, ${table.trous.length} trou(s) sur ${PROFILE.length} profils x ${tousLesJours().length} jours ; ecrit ${ZIEL_REL}`);
}
