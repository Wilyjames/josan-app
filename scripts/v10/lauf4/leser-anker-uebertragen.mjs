// ============================================================
//  LAUF 4 · K7 · LE TRANSPORT D'UNE DÉCISION VERS UN AUTRE LOT (14.10.2026).
//
//  POURQUOI CE MODULE. Le tas du lecteur de `kontrolle` compte 264 noms. 62
//  d'entre eux SONT DÉJÀ TRANCHÉS, 56 dans ANKER-LECTEUR-K7.json et 6 dans
//  ANKER-LECTEUR-V3.json : 630 citations qu'il serait absurde de relire à la
//  main, et faux de recopier à l'aveugle. Une décision juste sur un écran peut
//  être FAUSSE SUR UN AUTRE — c'est écrit noir sur blanc dans le
//  `ce_qui_reste` de la table de v3, et c'est la raison pour laquelle le
//  transport se VÉRIFIE au lieu de se présumer.
//
//  CE QUE « VÉRIFIER » VEUT DIRE, ET IL N'Y A RIEN À INVENTER : c'est
//  `pruefeTabelle` lui-même, joué sur le lot d'ARRIVÉE. Il rejoue chaque
//  preuve sur l'arbre du jour ET confronte chaque pose à l'arbre de rendu de
//  l'écran que CE lot cite. Une décision qui passe ce juge-là se transporte ;
//  une qui dérive est transportée AVEC SA DÉRIVE ÉCRITE, jamais nettoyée en
//  silence : la question qu'elle pose est une question de Drehbuch, et le
//  Drehbuch n'est pas de cette main.
//
//  CE MODULE N'ÉCRIT QUE DES PROPOSITIONS. Rien dans `src/`, rien dans le
//  Drehbuch, rien dans `kontrollen.mjs`.
// ============================================================
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { RACINE } from "./geste-schema.mjs";
import { dossier, pruefeTabelle, dateienFuer, leseBaum, schirmWurzeln, schirmKontext, durchBaril } from "./leser-anker.mjs";

const DOSSIER = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
// LES TABLES SOURCES, ET LA CIBLE NE PEUT PAS ETRE SA PROPRE SOURCE.
//  Sinon le transport relabelliserait en « repris » des decisions lues a la
//  main sur ce lot-la, et la table mentirait sur l'origine de son travail.
const ALLE_TABELLEN = ["K7", "KONTROLLE", "V3"];
const QUELLEN = ALLE_TABELLEN;

/** Les décisions déjà signées, par nom, avec la table d'où elles viennent. */
export function quellen(namen = QUELLEN) {
  const aus = new Map();
  for (const n of namen) {
    const p = join(DOSSIER, `ANKER-LECTEUR-${n}.json`);
    if (!existsSync(p)) continue;
    const d = JSON.parse(readFileSync(p, "utf8")).decisions || {};
    for (const [nom, e] of Object.entries(d)) if (!aus.has(nom)) aus.set(nom, { nom, e, von: `ANKER-LECTEUR-${n}.json` });
  }
  return aus;
}

// UNE DÉRIVE QUI NE DIT QUE « CE N'EST PAS LÀ » FAIT CHERCHER À LA MAIN.
//  Les deux dérives du transport vers `kontrolle` posent la même question —
//  « le lecteur nomme `lohnmonat`, mais ce qu'il lit est rendu où ? » — et la
//  réponse est MESURABLE : on résout chaque écran que la campagne nomme et on
//  regarde lequel porte le fichier de pose dans son arbre. L'instrument rend
//  donc la dérive AVEC ses écrans candidats, au lieu de laisser le lecteur
//  ouvrir cinquante composants. Ce qu'il ne fait pas : choisir. Le choix est
//  une écriture du Drehbuch, et le Drehbuch n'est pas de cette main.
/** Les écrans qui RENDENT `datei` à portée de main : profondeur, et PORTÉE.
 *  « À portée de main » et pas « quelque part dans l'arbre » : la première
 *  écriture rendait 18 et 25 candidats pour les deux dérives, parce qu'un écran
 *  dont la racine est `legacy/App.jsx` atteint la moitié de la maison. Un garde
 *  qui crie toujours n'avertit plus — c'est la leçon du push 27, et je l'avais
 *  déjà oubliée une fois.
 *  CE QUI TRIE, ET IL EST MESURÉ, PAS INVENTÉ : la PORTÉE de l'écran, le nombre
 *  de fichiers qu'il atteint à la même profondeur. Mesure du 14.10 : les écrans
 *  réels en atteignent 5 à 49 (`durchfuehrung` 5, `fahrgemeinschaft` 8,
 *  `lohnauto` 13, `monat` 49) ; les six surfaces de navigation P5 (`menue`,
 *  `mobbar`, `nav-favoriten`, `stammdaten-kombinationen`, `wochenplan-*`) en
 *  atteignent TOUTES EXACTEMENT 179 — la même racine `App.jsx` pour toutes, donc
 *  aucune ne distingue quoi que ce soit. On ne décrète donc aucun seuil : on
 *  ORDONNE par profondeur puis par portée, on MONTRE le nombre, et on s'arrête
 *  à `MAX_KANDIDATEN` en disant combien ont été laissés. Le lecteur voit
 *  « fahrgemeinschaft (8 fichiers) » devant « menue (179) » et tranche lui-même.
 *  L'instrument renseigne ; il ne choisit pas. */
const MAX_TIEFE = 2;
const MAX_KANDIDATEN = 6;

export function welcheSchirme(datei) {
  const baum = leseBaum();
  const ctx = schirmKontext();
  const namen = new Map();                       // schirm -> un profil qui le lit
  for (const l of alleLesen()) if (l.schirm && !namen.has(l.schirm)) namen.set(l.schirm, l.profil);
  const treffer = [];
  for (const [s, profil] of namen) {
    let w;
    try { w = schirmWurzeln(s, profil, ctx); } catch { continue; }
    if (!w || !w.wurzeln || !w.wurzeln.length) continue;
    const t = tiefeBis(baum, w.wurzeln, datei);
    if (t == null) continue;
    treffer.push({ schirm: s, art: w.art, id: w.id, tiefe: t, portee: reichweite(baum, w.wurzeln).size });
  }
  // un même écran revient sous plusieurs libellés (onglets, gloses) : on garde
  // la VUE, pas le libellé, et la profondeur la plus courte.
  const parId = new Map();
  for (const t of treffer) {
    const k = `${t.art}:${t.id}`;
    if (!parId.has(k) || parId.get(k).tiefe > t.tiefe) parId.set(k, t);
  }
  const aus = [...parId.values()].sort((a, b) => a.tiefe - b.tiefe || a.portee - b.portee || a.schirm.localeCompare(b.schirm));
  if (process.env.LAUF4_TOUT) return aus;
  const gehalten = aus.slice(0, MAX_KANDIDATEN);
  if (aus.length > MAX_KANDIDATEN) gehalten.push({ schirm: `… et ${aus.length - MAX_KANDIDATEN} écran(s) de plus grande portée, laissés`, art: "", id: "", tiefe: null, portee: null });
  return gehalten;
}

/** Tous les fichiers atteints à profondeur bornée depuis ces racines. */
export function reichweite(baum, wurzeln) {
  const vu = new Set(); const dateien = new Set();
  let rang = wurzeln.map((x) => x);
  for (let tiefe = 0; tiefe <= MAX_TIEFE; tiefe++) {
    const next = [];
    for (const [d, k] of rang) {
      const ck = `${d}#${k || "*"}`;
      if (vu.has(ck)) continue;
      vu.add(ck); dateien.add(d);
      const f = baum.dateien.get(d); if (!f) continue;
      let von = 1, bis = f.zeilen.length;
      if (k) { const def = f.defs.find((x) => x.nom === k); if (!def) continue; von = def.von; bis = def.bis; }
      for (const m of f.zeilen.slice(von - 1, bis).join("\n").matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)) {
        const nom = m[1]; const spec = f.imports.get(nom);
        if (!spec) { if (f.defs.some((x) => x.nom === nom)) next.push([d, nom]); continue; }
        const cible = baum.aufl(d, spec); if (!cible) continue;
        next.push(durchBaril(baum, cible, nom));
      }
    }
    rang = next; if (!rang.length) break;
  }
  return dateien;
}

/** À quelle profondeur `ziel` est rendu depuis ces racines, ou `null`. */
function tiefeBis(baum, wurzeln, ziel) {
  let rang = wurzeln.map((x) => x);
  const vu = new Set();
  for (let tiefe = 0; tiefe <= MAX_TIEFE; tiefe++) {
    const nächste = [];
    for (const [d, k] of rang) {
      const ck = `${d}#${k || "*"}`;
      if (vu.has(ck)) continue;
      vu.add(ck);
      if (d === ziel) return tiefe;
      const f = baum.dateien.get(d);
      if (!f) continue;
      let von = 1, bis = f.zeilen.length;
      if (k) { const def = f.defs.find((x) => x.nom === k); if (!def) continue; von = def.von; bis = def.bis; }
      for (const m of f.zeilen.slice(von - 1, bis).join("\n").matchAll(/<([A-Z][A-Za-z0-9_]*)[\s/>]/g)) {
        const nom = m[1];
        const spec = f.imports.get(nom);
        if (!spec) { if (f.defs.some((x) => x.nom === nom)) nächste.push([d, nom]); continue; }
        const cible = baum.aufl(d, spec);
        if (!cible) continue;
        nächste.push(durchBaril(baum, cible, nom));
      }
    }
    rang = nächste;
    if (!rang.length) break;
  }
  return null;
}

/** Toutes les lectures du Drehbuch, tous lots confondus. */
function alleLesen() {
  const D = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch");
  const out = [];
  for (const f of readdirSync(D).sort()) {
    if (!f.endsWith(".json")) continue;
    let j;
    try { j = JSON.parse(readFileSync(join(D, f), "utf8")); } catch { continue; }
    for (const g of j.gesten || []) for (const l of Array.isArray(g.lesen) ? g.lesen : []) if (l && l.schirm) out.push(l);
  }
  return out;
}

/**
 * Ce qui se transporte vers `lots`, et à quelles conditions.
 * Rend `{ karte, derives, fehler, tas, zitate }` — `karte` est le dictionnaire
 * de décisions prêtes à écrire, `derives` les noms dont la pose ne tient pas
 * sur l'écran du lot d'arrivée.
 */
export function uebertragen(lots, quellNamen = null) {
  // `basename()`, PAS `.split("/").pop()` : `dateienFuer(lots).signe` vient
  //  de `join(RACINE, …)`, un chemin NATIF. Sous Windows il ne porte aucun
  //  `/`, donc `.split("/").pop()` rendait le chemin ENTIER — `eigen` ne
  //  valait alors jamais « KONTROLLE », et la table se prenait pour sa
  //  propre source (ce que le commentaire ci-dessus interdit).
  const eigen = basename(dateienFuer(lots).signe).replace(/^ANKER-LECTEUR-|\.json$/g, "");
  const signe = quellen(quellNamen || ALLE_TABELLEN.filter((n) => n !== eigen));
  const d = dossier(lots);
  const amTas = new Map(d.out.map((x) => [x.nom, x]));
  const sous = {};
  const von = {};
  for (const [nom, q] of signe) {
    if (!amTas.has(nom)) continue;            // pas cité par ce lot : rien à transporter
    sous[nom] = q.e;
    von[nom] = q.von;
  }
  const r = pruefeTabelle(sous, lots, true);
  const derives = new Map();
  for (const a of r.abweichungen) {
    const nom = String(a).split(" :")[0].trim();
    derives.set(nom, String(a).slice(nom.length + 2).trim());
  }
  // pour chaque dérive, LES ÉCRANS QUI RENDENT VRAIMENT le fichier de pose
  const derSchirme = new Map();
  for (const nom of derives.keys()) {
    const f = ((sous[nom] || {}).poser || {}).datei;
    if (f) derSchirme.set(nom, welcheSchirme(f).map((x) => (x.tiefe == null ? x.schirm : `${x.art}:${x.id} — profondeur ${x.tiefe}, portée ${x.portee} fichiers (lu « ${x.schirm} »)`)));
  }
  const karte = {};
  for (const z of r.zeilen) {
    const e = sous[z.nom];
    const der = derives.get(z.nom) || null;
    karte[z.nom] = {
      ...e,
      repris: {
        de: von[z.nom],
        vers: lots.join("+"),
        citations: z.n,
        ecrans: z.ecrans ? z.ecrans.map((x) => x.schirm) : [],
        // LA PHRASE DIT CE QUI A ÉTÉ JOUÉ, pas ce qu'on espère : le juge du lot
        // d'arrivée a rejoué la preuve et confronté la pose à l'arbre de rendu
        // des écrans que CE lot cite.
        verifie: der
          ? "TRANSPORTÉE AVEC SA DÉRIVE : la preuve se rejoue, mais la pose ne tient pas sur l'écran que ce lot cite. À trancher au Drehbuch, pas ici."
          : "pruefeTabelle rejoué sur le lot d'arrivée : preuve rejouée sur l'arbre du jour, pose confrontée à l'arbre de rendu des écrans de CE lot. 0 faute, 0 dérive.",
      },
      ...(der ? { derive: der, deriveSchirme: derSchirme.get(z.nom) || [] } : {}),
    };
  }
  return { karte, derives, fehler: r.fehler, tas: d.out.length, alleZitate: d.out.reduce((s, x) => s + x.n, 0), zitate: r.zeilen.reduce((s, z) => s + z.n, 0), zeilen: r.zeilen };
}

/** La table du lot d'arrivée, écrite ou seulement comptée. */
export function schreibeTabelle(lots, { schreiben = false, quellNamen = null } = {}) {
  const u = uebertragen(lots, quellNamen);
  const ziel = dateienFuer(lots).signe;
  const alt = existsSync(ziel) ? JSON.parse(readFileSync(ziel, "utf8")) : null;
  const decisions = { ...(alt && alt.decisions ? alt.decisions : {}) };
  let neu = 0;
  let behalten = 0;
  for (const [nom, e] of Object.entries(u.karte)) {
    // UNE DÉCISION ÉCRITE À LA MAIN NE SE FAIT JAMAIS ÉCRASER PAR UN TRANSPORT.
    //  Le transport remplit ce qui manque ; il ne repasse pas sur ce qui a été
    //  lu. Sinon une relecture faite ici serait effacée au prochain train.
    if (decisions[nom] && !decisions[nom].repris) { behalten++; continue; }
    decisions[nom] = e;
    neu++;
  }
  const kopf = alt || {
    _: `LAUF 4 · K7 · TABLE DE PROPOSITIONS A SIGNER, LOT ${lots.join("+")}. Meme forme et meme instrument que ANKER-LECTEUR-K7.json. ETAT : EN COURS -- `
      + "elle ne couvre pas encore tous les noms du lot, et `encours: true` le dit a l'instrument, qui ne rougit donc pas sur un nom pas encore decide. "
      + "Ce qui est ecrit ici est decide et prouve ; ce qui manque est compte en clair ci-dessous.",
    encours: true,
    lots,
    generateur: `scripts/v10/lauf4/leser-anker.mjs --lots ${lots.join(",")}`,
    verdict: `node scripts/v10/lauf4/leser-anker.mjs --lots ${lots.join(",")} --pruefen (code de sortie nu)`,
    transport: "scripts/v10/lauf4/leser-anker-uebertragen.mjs --lots " + lots.join(",") + " --schreiben",
    propositions: {
      resolu: "l'app porte vraiment cette ancre ; le générateur rejoue sa preuve (relevé, notation « classe . » / « attribut [ ] », ou preuve signée pour une table gelée).",
      "ancre-a-poser": "l'écran existe, rend la valeur lue, et aucune ancre ne la couvre. `poser` nomme le fichier et le composant. C'est la liste qu'une fenêtre d'ancres d'app prend.",
    },
  };
  const tete = process.env.LAUF4_TETE || null;
  // CE QUI RESTE SE COMPTE DANS LE FICHIER, PAS DANS UN MESSAGE QUI PASSE.
  //  Une table « en cours » qui ne dit pas ce qu'elle ne couvre pas se lit comme
  //  une table complète au premier lecteur pressé.
  const reste = u.tas - Object.keys(decisions).length;
  const resteZitate = u.alleZitate - Object.values(decisions).reduce((x, e) => x + ((e.repris && e.repris.citations) || 0), 0);
  const inhalt = {
    ...kopf,
    ...(tete ? { tete } : {}),
    ce_qui_reste: {
      tas: `${u.tas} noms / ${u.alleZitate} citations au tas du lot, mesurés en exécutant l'instrument`,
      decide: `${Object.keys(decisions).length} noms`,
      a_lire: `${reste} noms / environ ${resteZitate} citations — jamais lus, aucune décision`,
      transport: `${Object.keys(u.karte).length} décision(s) reprises d'un autre lot et REJOUÉES sur celui-ci (preuve + arbre de rendu des écrans de CE lot) ; ${u.derives.size} avec une dérive écrite.`,
    },
    decisions,
  };
  if (schreiben) writeFileSync(ziel, `${JSON.stringify(inhalt, null, 1)}\n`);
  return { ...u, ziel, neu, behalten, gesamt: Object.keys(decisions).length };
}

if (process.argv[1] && process.argv[1].endsWith("leser-anker-uebertragen.mjs")) {
  const iL = process.argv.indexOf("--lots");
  const LOTS = iL >= 0 && process.argv[iL + 1] ? process.argv[iL + 1].split(",") : ["kontrolle"];
  const r = schreibeTabelle(LOTS, { schreiben: process.argv.includes("--schreiben") });
  for (const [nom, d] of r.derives) {
    console.log(`(dérive, transportée avec sa question) ${nom} : ${d}`);
    for (const s of (r.karte[nom] || {}).deriveSchirme || []) console.log(`    L'ÉCRAN QUI LE REND : ${s}`);
  }
  for (const f of r.fehler) console.error(f);
  console.log(`LAUF 4 · transport vers ${LOTS.join("+")} : ${Object.keys(r.karte).length} décision(s) / ${r.zitate} citations sur un tas de ${r.tas} ; ${r.derives.size} dérive(s), ${r.fehler.length} faute(s)`
    + (process.argv.includes("--schreiben") ? ` ; écrit ${r.ziel} (${r.neu} posée(s), ${r.behalten} gardée(s) à la main, ${r.gesamt} au total)` : " ; RIEN ÉCRIT (ajouter --schreiben)"));
  process.exit(r.fehler.length ? 1 : 0);
}
