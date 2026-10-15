// « LE REFUS VIENDRAIT-IL DE LA PORTE, OU DE CE QUE LE RÔLE NE VOIT MÊME PAS L'ÉCRAN ? » —
//   node _outils/role-voit-ecran.mjs <porte>...
//
// C'est la question que la fenêtre CET du 15.10 a posée à la coordination sur
// `lohnRepository.konfigSetzen` : son geste `qm|falscher-akteur` devenait jouable parce que `qm` est
// dans NUR_SUIVI_ROLLEN et que l'onglet « Konditionen » ne se monte MÊME PAS pour lui. Un essai
// d'écran qui ne clique rien ne prouve rien sur la porte : le thermomètre monterait d'un gain qui ne
// mesure que l'absence d'un bouton. Elle n'a pas posé, et elle a eu raison.
//
// L'OUTIL GÉNÉRALISE CETTE QUESTION, au lieu de la reposer porte par porte. Pour chaque geste EN
// FAUTE d'une porte, il lit l'écran que le geste NOMME (`rezept.schirm` — celui du geste l'emporte
// sur celui du gabarit) et la liste des profils de cet écran (`APP-STRUKTUR-LAUF-4.json`), puis dit
// si le rôle du geste y est. Un geste dont le rôle N'EST PAS dans la liste ne doit pas être gagné :
// son refus ne viendrait pas de la porte, et son `ok` ne se jouerait pas du tout.
//
// CE QU'IL NE DIT PAS : qu'un rôle présent dans la liste VOIT le bouton. Un droit retiré
// (`recht-entzogen`) peut éteindre un bouton à l'intérieur d'un écran parfaitement atteignable, et
// cela ne se lit qu'en ouvrant le composant. L'outil écarte le cas grossier — l'écran absent — et
// c'est déjà celui qui a piégé konfigSetzen.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const struct = JSON.parse(readFileSync(`${R}/docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json`, "utf8"));
const profilsDe = new Map();
for (const e of struct.elemente || []) if (e && e.id && Array.isArray(e.profile)) profilsDe.set(e.id, e.profile);

const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`).rezepte });
const enFaute = new Map();
for (const t of juge.tage) for (const e of t.fehler) { const g = parId.get(e.id); if (!g?.tor) continue;
  const l = enFaute.get(g.tor) || []; l.push(g); enFaute.set(g.tor, l); }

// Le rôle du geste est le second champ de son id : « 2026-11-26|verwaltung|passage|… ».
// `master` voit tout ; les alias de rôle du drehbuch sont ramenés au nom des profils.
const ALIAS = { chefin: "gf", statistiker: "statistik" };
let total = 0, hors = 0;
for (const tor of process.argv.slice(2)) {
  const l = enFaute.get(tor) || [];
  const mauvais = [];
  for (const g of l) {
    total++;
    const role = ALIAS[g.id.split("|")[1]] || g.id.split("|")[1];
    const schirm = g.rezept?.schirm;
    const p = schirm ? profilsDe.get(schirm) : null;
    if (!p) { mauvais.push(`${g.id.split("|").slice(1, 3).join("|")} · écran « ${schirm || "(aucun)"} » SANS liste de profils — à vérifier à la main`); continue; }
    if (!p.includes(role)) { hors++; mauvais.push(`${g.id.split("|").slice(1, 3).join("|")} attend ${g.erwartet?.ergebnis} · « ${schirm} » n'est pas monté pour « ${role} » (profils : ${p.join(", ")})`); }
  }
  console.log(`${mauvais.length ? "⚠" : "✓"} ${tor} · ${l.length} geste(s) en faute · ${mauvais.length} hors écran`);
  for (const m of mauvais) console.log(`     ${m}`);
}
console.log(`\n${total} geste(s) examiné(s) · ${hors} dont le rôle NE VOIT PAS l'écran que le geste nomme : ne pas les gagner.`);
