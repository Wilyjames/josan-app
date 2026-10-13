// ============================================================
//  13.10.2026 · LAUF 4 — LES 407 « REFUS ATTENDU, NON VENU » DES VERGLEICH, CLASSÉS PAR FAMILLE.
//
//  Ordre de la coordination du 13.10, par la deuxième adjointe : rendre ce tas en familles, parce
//  qu'un bloc de quatre cents lignes ne sert personne et que les mêmes lignes rangées deviennent
//  des files de travail. Deux familles étaient demandées, `erwartet` trop sévère (une correction
//  de SOL) et garde réellement absente (un défaut d'APP). La mesure en rend quatre, et la famille
//  urgente est VIDE.
//
//  CE QUE CE SCRIPT EST, ET CE QU'IL N'EST PAS. Il LIT les vingt-huit VERGLEICH et les quatre-
//  vingt-six fichiers du Drehbuch, et il ne joue aucun geste : la famille de chaque ligne se
//  déduit du refus que le banc a ENREGISTRÉ. C'est donc une lecture, pas une contre épreuve jouée
//  des deux côtés comme celle du verrou du mois. Elle suffit pour le fait central — un refus a eu
//  lieu, donc la garde n'est pas absente — et elle ne suffirait pas pour affirmer qu'une garde
//  manque. Elle n'a pas à l'affirmer : aucune ne manque.
//
//  LE RÉSIDU EST DÉCLARÉ. Les lignes que les règles ci-dessous ne tranchent pas restent dans
//  `zuEntscheiden` au lieu d'être rangées de force. Une ligne mal rangée coûte plus qu'une ligne
//  non rangée : elle envoie quelqu'un réparer ce qui va bien.
//
//  Usage :  node src/__tests__/vt2609/welt/_404-klassieren.mjs <fichier-de-sortie.json>
// ============================================================
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const D = "docs/AUTOPILOT/VT2609/LAUF-4/";
// id → tor, lu dans les 86 fichiers du Drehbuch : le VERGLEICH ne recopie pas la porte.
const tor = new Map(), torOrt = new Map();
for (const f of readdirSync(D + "drehbuch").filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(D + "drehbuch/" + f, "utf8"));
  for (const g of j.gesten || []) { if (g.id) { tor.set(g.id, g.tor || null); torOrt.set(g.id, g.torOrt || null); } }
}
// Les marqueurs d'un refus qui tombe AVANT la garde : il juge l'entrée, pas la règle.
const VORGELAGERT = [
  ["champ obligatoire", /ist Pflicht|\bfehlt\b|braucht ein|bitte .* (wählen|waehlen)/i],
  ["valeur d'entrée inconnue", /^Unbekannt|Unbekannter |Unbekannte /i],
  ["objet absent", /nicht gefunden|gibt es nicht|nicht vorhanden|existiert nicht/i],
];
const familles = { solMot: [], gesteVorgelagert: [], andereWacheZuerst: [], gardeAbsente: [], zuEntscheiden: [] };
for (const f of readdirSync(D).filter((x) => /^VERGLEICH-/.test(x)).sort()) {
  const j = JSON.parse(readFileSync(D + f, "utf8"));
  for (const g of j.gesten || []) {
    if (g.stand !== "A") continue;
    const m = String(g.motif || "");
    if (!/refus attendu pour/.test(m)) continue;
    const attendu = ((m.match(/refus attendu pour «([^»]*)»/) || [])[1] || "").trim();
    const obtenu = ((m.match(/obtenu «([^»]*)»/) || [])[1] || "").trim();
    // 13.10.2026 au soir — UN ATTENDU QUI PORTE UN TROU DE PATRON NON INTERPOLÉ, « {monat} »,
    // « {status} », « {was} », ne peut JAMAIS correspondre, quoi que fasse la garde : il a été
    // écrit en recopiant le PATRON du message de l'app au lieu de son texte rendu. C'est un défaut
    // d'attendu certain et mécaniquement détectable, et il se CUMULE avec la famille : une ligne
    // dont le geste n'atteint pas sa garde ET dont l'attendu porte un trou demande DEUX correctifs,
    // et n'en faire qu'un laisse la ligne rouge. Le drapeau est donc posé à côté de la famille.
    const trouDePatron = /\{[a-zA-Z_]+\}/.test(attendu);
    const rec = { id: g.id, tag: f.slice(10, 20), tor: tor.get(g.id) || null,
      torOrt: torOrt.get(g.id) || null, besitzer: String(g.id).split("#")[1] || null,
      attendu, obtenu, trouDePatron };
    if (!obtenu || /^(ok|null|accepté|accepte)$/i.test(obtenu)) { familles.gardeAbsente.push(rec); continue; }
    // Un refus d'amont ne compte comme tel que si l'ATTENDU ne le nommait pas déjà.
    const amont = VORGELAGERT.find(([, re]) => re.test(obtenu) && !re.test(attendu));
    if (amont) { rec.art = amont[0]; familles.gesteVorgelagert.push(rec); continue; }
    // Même famille de garde, mot différent : le droit, le verrou, le délai, l'état.
    const memeFamille = [/Berechtigung|erlaubt|darf|Rolle|Profil/i, /geschlossen|abgeschlossen|Monat/i,
      /abgelaufen|zu spät|Frist|Fenster|Minuten/i, /bereits|schon|nicht mehr/i]
      .some((re) => re.test(attendu) && re.test(obtenu));
    if (memeFamille) { rec.art = "même garde, mot différent"; familles.solMot.push(rec); continue; }
    // L'attendu est écrit en PROSE là où la porte rend un CODE : un seul jeton, sans espace, en
    // camelCase. Même garde, forme différente — c'est une correction de sol, pas une enquête.
    if (/^[a-zà-ÿ][A-Za-zà-ÿ]{3,}$/.test(obtenu) && /\s/.test(attendu)) {
      rec.art = "attendu en prose, porte en code"; familles.solMot.push(rec); continue;
    }
    // Une AUTRE garde a mordu d'abord : les deux refus existent dans l'app mais ne sont pas le
    // même, donc le geste ne prouve rien de la garde qu'il nomme. Reconnu quand l'attendu ET
    // l'obtenu nomment chacun une règle, mais deux règles différentes.
    const regles = [[/Berechtigung|erlaubt|darf|Rolle|Profil/i, "droit"],
      [/geschlossen|abgeschlossen/i, "verrou du mois"],
      [/ist Pflicht|\bfehlt\b|braucht/i, "champ obligatoire"],
      [/bereits|schon|nicht mehr|Status/i, "état"],
      [/abgelaufen|zu spät|Frist|Fenster/i, "délai"]];
    const nommer = (t) => regles.filter(([re]) => re.test(t)).map(([, n]) => n);
    const a = nommer(attendu), o2 = nommer(obtenu);
    if (a.length && o2.length && !o2.some((x) => a.includes(x))) {
      rec.art = `attendu ${a.join("+")}, obtenu ${o2.join("+")}`;
      familles.andereWacheZuerst.push(rec); continue;
    }
    familles.zuEntscheiden.push(rec);
  }
}
const compte = Object.fromEntries(Object.entries(familles).map(([k, v]) => [k, v.length]));
// Le propriétaire d'une ligne est le SUFFIXE après le « # » de son identifiant, et non son jour :
// établi par la coordination le 13.10 et vérifié par trois chemins indépendants. Classer par jour
// renverrait les lots au mauvais endroit.
const alle = Object.values(familles).flat();
const parBesitzer = alle.reduce((o, r) => ((o[r.besitzer || "(sans)"] = (o[r.besitzer || "(sans)"] || 0) + 1), o), {});
const trous = { anzahl: alle.filter((r) => r.trouDePatron).length,
  jeFamilie: alle.filter((r) => r.trouDePatron).reduce((o, r) => {
    const f = Object.entries(familles).find(([, v]) => v.includes(r))[0];
    o[f] = (o[f] || 0) + 1; return o; }, {}),
  jeBesitzer: alle.filter((r) => r.trouDePatron).reduce((o, r) => ((o[r.besitzer || "(sans)"] = (o[r.besitzer || "(sans)"] || 0) + 1), o), {}) };
const parPorte = (liste) => { const o = {}; for (const r of liste) o[r.tor || "(porte non nommée)"] = (o[r.tor || "(porte non nommée)"] || 0) + 1; return o; };
const sortie = { compte, parBesitzer, trouDePatron: trous,
  gardeAbsente: { n: familles.gardeAbsente.length, je: familles.gardeAbsente },
  solMot: { n: familles.solMot.length, parPorte: parPorte(familles.solMot), je: familles.solMot },
  gesteVorgelagert: { n: familles.gesteVorgelagert.length, parPorte: parPorte(familles.gesteVorgelagert),
    parArt: familles.gesteVorgelagert.reduce((o, r) => ((o[r.art] = (o[r.art] || 0) + 1), o), {}), je: familles.gesteVorgelagert },
  andereWacheZuerst: { n: familles.andereWacheZuerst.length, parPorte: parPorte(familles.andereWacheZuerst),
    parArt: familles.andereWacheZuerst.reduce((o, r) => ((o[r.art] = (o[r.art] || 0) + 1), o), {}), je: familles.andereWacheZuerst },
  zuEntscheiden: { n: familles.zuEntscheiden.length, parPorte: parPorte(familles.zuEntscheiden), je: familles.zuEntscheiden } };
writeFileSync(process.argv[2], JSON.stringify(sortie, null, 1));
console.log(JSON.stringify(compte));
console.log("par propriétaire :", JSON.stringify(parBesitzer));
console.log("attendus à trou de patron :", JSON.stringify(trous.anzahl), JSON.stringify(trous.jeFamilie));
console.log("portes nommées :", familles.solMot.concat(familles.gesteVorgelagert, familles.zuEntscheiden).filter((r) => r.tor).length);
