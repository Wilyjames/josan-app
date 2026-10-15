// « LE BOUTON GRIS QUI ATTEND UNE SAISIE NE REFUSE PAS » (regle retenue par la coordination,
// 15.10). Combien de gestes DEJA JOUABLES du catalogue tiennent sur ce refus-la ?
// Le motif : un geste qui attend « refus » et dont l'eingabe porte un champ obligatoire VIDE,
// servi par un gabarit dont un pas remplit ce champ. L'app grise alors son bouton OK : la porte
// n'est jamais appelee, et le vert ne mesure que la garde de l'ecran.
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen, rezeptFuerGeste } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const kat = katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`);
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
const fautifs = new Set();
for (const t of juge.tage) for (const e of t.fehler) fautifs.add(e.id);
const VIDE = (v) => typeof v === "string" && v.trim() === "";
let n = 0; const parPorte = new Map();
for (const g of gesten) {
  if (!g.tor || fautifs.has(g.id)) continue;                 // deja jouable seulement
  if (g.erwartet?.ergebnis !== "refus") continue;            // qui attend un refus
  const champsVides = Object.entries(g.eingabe || {}).filter(([, v]) => VIDE(v)).map(([k]) => k);
  if (!champsVides.length) continue;
  let r = null; try { r = rezeptFuerGeste(g, kat.rezepte); } catch { r = null; }
  const rz = r && (r.rezept || r); const pas = (rz && rz.schritte) || null;
  if (!pas) continue;
  // un pas remplit-il ce champ vide ?
  const txt = JSON.stringify(pas);
  const vise = champsVides.filter((k) => txt.includes(`$eingabe.${k}`) || txt.includes(`\${eingabe.${k}}`));
  if (!vise.length) continue;
  n++;
  const l = parPorte.get(g.tor) || []; l.push(`${g.id.split("|").slice(1, 3).join("|")} · vide: ${vise.join(",")}`); parPorte.set(g.tor, l);
}
for (const [tor, l] of [...parPorte].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${String(l.length).padStart(2)} · ${tor}`);
  for (const x of l) console.log(`      ${x}`);
}
console.log(`\n${n} geste(s) DEJA JOUABLE(S) attendent un refus et tiennent peut-etre sur un BOUTON GRIS, sur ${parPorte.size} porte(s).`);
