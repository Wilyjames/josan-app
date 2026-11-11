// ============================================================
//  LAUF 4 · LES CANDIDATS DE `eingabe.basis`, SÉPARÉS DU JOURNAL ET DE LA
//  CLOCHE (15.10.2026, phase C).
//
//  LE DÉFAUT QU'IL SERT. Le relevé de la phase D et le thermomètre de la
//  phase C comptent la même famille de fautes sous deux noms : « essai par la
//  base incomplet » (49 au relevé par jour) et « basis fautif » (62 fautifs,
//  9 jours). Mesuré le 15.10 sur la tête du socle (train 88) : les 62 ont UNE
//  seule cause, `eingabe.basis` absent, sur 51 portes distinctes, et AUCUNE
//  de ces 51 n'est inconnue du registre des liens. Un essai interdit sans
//  `basis` ne joue que sa moitié d'interface : la moitié « base » reste
//  BLOCKED, et le droit n'est pas prouvé là où il se garde vraiment.
//
//  POURQUOI CET OUTIL NE REMPLIT PAS `basis` TOUT SEUL, ET NE LE FERA PAS.
//  `verbot.mjs` le dit en toutes lettres : « on ne devine pas la table d'une
//  porte ». Le registre, lui, ne donne PAS la table d'une porte : il donne
//  TOUT ce qu'elle touche. Or toute porte de la maison écrit le journal
//  d'audit (`state:eventlog`, `state:eventlog_stand`), et une porte sur
//  deux écrit la cloche (`state:notifv2`, `tabelle:notifications`). Dériver
//  `basis` du premier fait de la liste viserait donc le JOURNAL au lieu du
//  SUJET, et un essai interdit qui attaque le journal est un FAUX VERT : la
//  base refuse ou accepte pour une raison étrangère au droit que l'essai
//  prétend contrôler. Cet outil sépare donc, il ne tranche pas.
//
//  CE QU'IL REND, PAR PORTE :
//    sujet   : les faits qui ne sont ni le journal ni la cloche — les seuls
//              candidats légitimes pour `basis` ;
//    journal : ce qui est écrit parce que TOUTE porte l'écrit ;
//    cloche  : l'avis, même raison ;
//    joker   : les faits à motif (`kv:demo:*`, `kv:file:*`) — un filtre
//              PostgREST ne s'écrit pas sur une clef à motif, donc ils sont
//              nommés et jamais proposés ;
//    manque  : vrai quand `sujet` est VIDE. Ce n'est alors PAS une faute du
//              Drehbuch : le registre ne connaît aucun fait métier à cette
//              porte, et c'est le registre qu'il faut compléter avant le
//              geste. Confondre les deux ferait porter la faute au mauvais lot.
//
//  Il n'écrit qu'un fichier, et seulement si on le lui demande. Sortie 0 :
//  c'est une carte, pas une porte.
//
//  Usage :
//    node scripts/v10/lauf4/basis-kandidaten.mjs            (rapport)
//    node scripts/v10/lauf4/basis-kandidaten.mjs --ecrire   (+ le JSON)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { RACINE } from "./geste-schema.mjs";
import { pruefeFenster } from "./ecran/pruefen.mjs";
import { registreLesen } from "./liens-format.mjs";

const REGISTRE = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "LIENS-LAUF-4.json");
const ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "BASIS-KANDIDATEN.json");

/** Le journal d'audit : écrit par TOUTE porte, donc jamais le sujet d'un essai. */
export const JOURNAL = new Set(["kv:state:eventlog", "kv:state:eventlog_stand"]);
/** La cloche : un avis, écrit par la porte mais jamais son sujet — SAUF chez
 *  la porte à qui la cloche appartient.
 *
 *  15.10 : la première version de ce fichier rangeait `tabelle:notifications`
 *  dans la cloche sans regarder QUI écrit, et `notificationsRepository.
 *  ablehnungGrundKorrigieren` se retrouvait « sans sujet » alors que son sujet
 *  EST la table des avis. Une garde qui surveille un NOM se contourne ; celle-ci
 *  regarde le geste, c'est-à-dire la porte et son fichier.
 *
 *  Et `kv:state:notation` n'est PAS la cloche : je l'y avais mis par assonance
 *  avec « notification », sans rien mesurer. C'est l'état des règles de
 *  notation, donc un sujet. Retiré. */
export const CLOCHE = new Set(["kv:state:notifv2", "tabelle:notifications"]);
/** La cloche appartient au module des avis : chez lui, elle est le sujet. */
export const estSonProprietaire = (porte = "", datei = "") =>
  /notification/i.test(String(porte)) || /notification/i.test(String(datei));
export const estCloche = (fait, porte, datei) => CLOCHE.has(fait) && !estSonProprietaire(porte, datei);
/** Un fait à motif : aucun filtre PostgREST ne s'écrit dessus. */
export const estJoker = (f) => f.includes("*");

/** Un fait du registre -> la requête que `verbot.mjs` attend, ou null quand il
 *  n'est pas exprimable. `kv:<clef>` vit dans `app_state` sous cette clef ;
 *  `tabelle:<nom>` est la table elle-même. */
export function faitAlsZiel(fait) {
  if (estJoker(fait)) return null;
  if (fait.startsWith("kv:")) return { tabelle: "app_state", filter: { key: `eq.${fait.slice(3)}` } };
  if (fait.startsWith("tabelle:")) return { tabelle: fait.slice(8) };
  return null;
}

/** Les faits d'une porte, rangés. Rien n'est tranché ici. */
export function rangeFaits(fakten = [], porte = "", datei = "") {
  const journal = [], cloche = [], joker = [], sujet = [];
  for (const f of fakten) {
    if (JOURNAL.has(f)) journal.push(f);
    else if (estCloche(f, porte, datei)) cloche.push(f);
    else if (estJoker(f)) joker.push(f);
    else sujet.push(f);
  }
  return { sujet, journal, cloche, joker, manque: sujet.length === 0 };
}

/** Les gestes dont `eingabe.basis` manque, avec leur porte. */
export function gestesSansBasis(r) {
  const out = [];
  for (const t of r.tage || []) {
    for (const f of t.fehler || []) {
      const s = typeof f === "string" ? f : JSON.stringify(f);
      if (!/essai par la base/.test(s)) continue;
      const m = s.match(/"id":"([^"]+)"/);
      if (!m) continue;
      out.push({ tag: t.tag, id: m[1], porte: m[1].split("|").pop().split("#")[0] });
    }
  }
  return out;
}

export function bauen() {
  const reg = registreLesen(REGISTRE);
  const gestes = gestesSansBasis(pruefeFenster());
  const portes = {};
  for (const g of gestes) {
    if (portes[g.porte]) { portes[g.porte].gestes.push(g.id); continue; }
    const p = (reg.portes || {})[g.porte];
    portes[g.porte] = {
      gestes: [g.id],
      ...(p
        ? (() => {
            const range = rangeFaits(p.fakten, g.porte, p.datei);
            return { ...range, datei: p.datei, zeile: p.zeile, inconnue: false,
              cibles: range.sujet.map(faitAlsZiel).filter(Boolean) };
          })()
        : { inconnue: true, manque: true, sujet: [], journal: [], cloche: [], joker: [], cibles: [] }),
    };
  }
  const noms = Object.keys(portes).sort();
  return {
    titel: "LAUF 4 · les candidats de `eingabe.basis` des essais interdits sans base",
    regel: "le registre donne TOUT ce qu'une porte touche ; le journal d'audit et la cloche n'en sont jamais le sujet. Cet outil sépare, il ne tranche pas : `verbot.mjs` refuse de deviner la table d'une porte, et il a raison.",
    erzeugtAm: new Date().toISOString(),
    quelle: "LIENS-LAUF-4.json (portes.fakten) croise avec les fautes « essai par la base » de pruefen.mjs",
    summe: {
      gestes: gestes.length,
      portes: noms.length,
      inconnues: noms.filter((n) => portes[n].inconnue).length,
      sansSujet: noms.filter((n) => portes[n].manque).length,
      avecUnSeulSujet: noms.filter((n) => portes[n].sujet.length === 1).length,
      avecPlusieursSujets: noms.filter((n) => portes[n].sujet.length > 1).length,
    },
    portes,
  };
}

export function alsText(r) {
  const L = [];
  const s = r.summe;
  L.push(`LAUF 4 · basis manquant : ${s.gestes} geste(s) sur ${s.portes} porte(s)`);
  L.push(`  un seul sujet au registre (le candidat est sans ambiguite) : ${s.avecUnSeulSujet} porte(s)`);
  L.push(`  plusieurs sujets (il faut choisir, et le choix se motive)   : ${s.avecPlusieursSujets} porte(s)`);
  L.push(`  AUCUN sujet au registre (a completer AU REGISTRE, pas au Drehbuch) : ${s.sansSujet} porte(s)`);
  L.push(`  inconnues du registre : ${s.inconnues} porte(s)`);
  for (const [nom, p] of Object.entries(r.portes).sort()) {
    if (!p.manque) continue;
    L.push(`    sans sujet : ${nom}  (${p.gestes.length} geste(s)) — le registre ne lui connait que ${[...p.journal, ...p.cloche].join(" · ") || "rien"}`);
  }
  return L.join("\n");
}

function main() {
  const r = bauen();
  console.log(alsText(r));
  if (process.argv.includes("--ecrire")) {
    writeFileSync(ZIEL, `${JSON.stringify(r, null, 1)}\n`);
    console.log(`ecrit docs/AUTOPILOT/VT2609/LAUF-4/BASIS-KANDIDATEN.json`);
  } else console.log("(rapport seul — relancer avec --ecrire pour poser le JSON)");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
