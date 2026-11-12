// ============================================================
//  WORTLAUT 440 : L'IMPORT DE L'ÉCRAN CONTRE LE REMPLACEMENT DE 23 H 28.
//
//  le propriétaire, le 07.10.2026 : « n oublie pas aussi d adapter l import du
//  einsatzplannung par rapport au fichier excel que j ai mis ici.. ». La
//  clause dit aussi que l'import DEPUIS L'ÉCRAN rend pour les KW 41 et 42 les
//  mêmes Kästen que le remplacement de la clause 433, fait à 23 h 28 par
//  `kw41-42-ersetzen.mjs` (rapport CLAUSE-377-ERSETZT-prod-2026-10-07T21-28-37-155Z).
//
//  CE QU'IL REJOUE, SANS RIEN ÉCRIRE NULLE PART.
//    · LE CHEMIN DU REMPLACEMENT : `dispoLesen` sur la fenêtre des deux
//      semaines, puis `packWeek(unpackWeek(packWeek(week)))`, exactement comme
//      `kw41-42-ersetzen.mjs`.
//    · LE CHEMIN DE L'ÉCRAN : `loadFile` puis `dispoSchreiben` (App.jsx). La
//      fenêtre y est la semaine SÉLECTIONNÉE, une semaine à la fois ; aucune
//      décision d'aperçu ; `dispoZusammenfuehren` sur la semaine en place ;
//      puis `unpackWeek(packWeek(...))` et l'écriture `packWeek`.
//      Deux cas sont joués : la semaine vide (premier import), et la semaine
//      telle que le remplacement l'a écrite (le réimport par-dessus).
//
//  `--basis=<fichier>` : les deux semaines compactes écrites à 23 h 28 (le
//  lecteur n'avait pas bougé depuis 15 h 53, fc3fa6eec ; `--basis-schreiben`
//  les produit depuis le lecteur en place). Sans lui, la comparaison se fait
//  contre le remplacement rejoué par le lecteur EN PLACE.
//
//  USAGE
//    node scripts/dispo/import-440-vergleich.mjs [classeur.xlsx] [--basis=f.json] [--basis-schreiben=f.json]
//  Code de sortie : 0 mêmes Kästen (titres, lignes, Spuren, personnes,
//  matériel), 1 un écart de Kasten, 2 le classeur ne se lit pas.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen, dispoZusammenfuehren } from "../../src/lib/dispoImport.js";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";

const KLASSOR = "C:/Users/wilfr/Downloads/Einsatzplanung Dispo 2026 (3).xlsx";
const WOCHEN = [{ von: "2026-10-05", bis: "2026-10-11" }, { von: "2026-10-12", bis: "2026-10-18" }];
const ERWARTET = { "05.10-11.10.26": { kaesten: 20, zeilen: 19, personen: 145, material: 18 },
  "12.10-18.10.26": { kaesten: 11, zeilen: 10, personen: 97, material: 13 } };
const args = process.argv.slice(2);
const arg = (n) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : ""; };
const datei = args.find((a) => !a.startsWith("--")) || KLASSOR;
//  DEUX LECTURES DU MÊME FICHIER, et ce n'est pas un détail : le script de
//  23 h 28 lit le classeur sans option (une heure y est un nombre, 0,875),
//  l'écran le lit par `leseWorkbook` (excel.js), `cellDates: true` (la même
//  heure y est un objet `Date`). Chaque chemin est rejoué avec SA lecture.
let wb, wbEcran;
try {
  const buf = readFileSync(datei);
  wb = XLSX.read(buf, { type: "buffer" });
  wbEcran = XLSX.read(new Uint8Array(buf), { type: "array", cellDates: true });
}
catch (e) { console.error(`Le classeur ne se lit pas : ${datei}\n  ${e && e.message}`); process.exit(2); }

const clean = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();
/** La forme écrite par le remplacement. */
const ersetzen = () => {
  const r = dispoLesen(wb, { von: WOCHEN[0].von, bis: WOCHEN[1].bis });
  return Object.fromEntries(r.wochen.map((w) => [w.week.tag, packWeek(unpackWeek(packWeek(w.week)))]));
};
/** La forme écrite par l'écran, semaine sélectionnée par semaine sélectionnée. */
const bildschirm = (vorher) => {
  const out = {};
  for (const f of WOCHEN) {
    const r = dispoLesen(wbEcran, f);
    for (const w of r.wochen) {
      const kopie = JSON.parse(JSON.stringify(w.week));
      const alt = vorher && vorher[kopie.tag] ? unpackWeek(vorher[kopie.tag]) : null;
      out[kopie.tag] = packWeek(unpackWeek(packWeek(dispoZusammenfuehren(alt, kopie))));
    }
  }
  return out;
};
/** Un Kasten réduit à ce qui le fait : titres, ligne, Spur, jours, personnes, matériel. */
const kastenKern = (b) => ({
  titel: b.titles.map(clean), zeile: clean(b.zeile), spur: clean(b.spur), rechnr: clean(b.rechnr),
  tage: b.days.map((D) => [D.uhrzeit, D.kunde, D.anr, D.ln, D.lo, D.re, D.tp, D.ap, D.pnr, D.shareId, D.sap].map(clean).join("|")),
  pers: b.pers.map((p) => p.perDay.map((x) => [x.funktion, x.gemeldet, x.abgerechnet, x.auto, x.zweitfunktion].map(clean).join("|")).join("‖")),
  mat: b.mat.map((m) => [m.tag, m.name, m.menge, m.einheit].map(clean).join("|")),
});
const notizen = (b) => b.days.map((D) => {
  const z = D.z || {};
  return ["kontakte", "hinweise", "bemerkungen"].flatMap((f) => (z[f] || []).map((x) => `${f}:${x.id}:${x.kategorie || x.art || ""}:${clean(x.text || x.name || x.tel)}`))
    .concat(["betra", "artDerArbeit"].filter((f) => z[f]).map((f) => `${f}:${clean(z[f])}`));
});
const zaehlen = (kompakt) => {
  const w = unpackWeek(kompakt);
  const zeilen = new Set(); let ohne = 0, personen = 0, material = 0;
  for (const b of w.blocks) {
    if (clean(b.zeile)) zeilen.add(b.zeile); else ohne++;
    for (const p of b.pers) for (const x of p.perDay) if (clean(x.gemeldet) || clean(x.abgerechnet)) personen++;
    material += b.mat.filter((m) => clean(m.name)).length;
  }
  return { kaesten: w.blocks.length, zeilen: zeilen.size + ohne, personen, material };
};
const vergleichen = (name, a, b) => {
  const ecarts = [];
  for (const tag of Object.keys(ERWARTET)) {
    const A = unpackWeek(a[tag]).blocks, B = unpackWeek(b[tag]).blocks;
    if (A.length !== B.length) ecarts.push(`${tag} : ${A.length} Kästen contre ${B.length}`);
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      const ka = A[i] ? kastenKern(A[i]) : null, kb = B[i] ? kastenKern(B[i]) : null;
      const titel = clean(((A[i] || B[i]).titles || []).find(Boolean));
      for (const k of ["titel", "zeile", "spur", "rechnr", "tage", "pers", "mat"]) {
        const va = JSON.stringify(ka && ka[k]), vb = JSON.stringify(kb && kb[k]);
        if (va !== vb) ecarts.push(`${tag} Kasten ${i} « ${titel} » ${k} :\n      basis  ${va}\n      import ${vb}`);
      }
      const na = new Set(A[i] ? notizen(A[i]).flat() : []), nb = new Set(B[i] ? notizen(B[i]).flat() : []);
      const weg = [...na].filter((x) => !nb.has(x)), neu = [...nb].filter((x) => !na.has(x));
      if (weg.length || neu.length) ecarts.push(`${tag} Kasten ${i} « ${titel} » notes : ${weg.length} changent, ${neu.length} arrivent\n${weg.map((x) => `      - ${x}`).join("\n")}\n${neu.map((x) => `      + ${x}`).join("\n")}`);
    }
  }
  console.log(`\n== ${name} : ${ecarts.length ? ecarts.length + " écart(s)" : "aucun écart"}`);
  for (const e of ecarts) console.log(`  · ${e}`);
  return ecarts.filter((e) => !/ notes : /.test(e)).length;
};

if (arg("basis-schreiben")) {
  writeFileSync(arg("basis-schreiben"), JSON.stringify(ersetzen()));
  console.log(`Base écrite : ${arg("basis-schreiben")}`);
  process.exit(0);
}
const basis = arg("basis") ? JSON.parse(readFileSync(arg("basis"), "utf8")) : ersetzen();
const leer = bildschirm(null);
const darueber = bildschirm(basis);
console.log("Comptes (rapport de 23 h 28 / base / écran, semaine vide / écran, par-dessus) :");
for (const [tag, e] of Object.entries(ERWARTET))
  console.log(`  ${tag}  ${JSON.stringify(e)}\n                  ${JSON.stringify(zaehlen(basis[tag]))}\n                  ${JSON.stringify(zaehlen(leer[tag]))}\n                  ${JSON.stringify(zaehlen(darueber[tag]))}`);
let kasten = vergleichen("Écran sur semaine vide contre la base", basis, leer);
kasten += vergleichen("Écran par-dessus la base (réimport) contre la base", basis, darueber);
process.exit(kasten ? 1 : 0);
