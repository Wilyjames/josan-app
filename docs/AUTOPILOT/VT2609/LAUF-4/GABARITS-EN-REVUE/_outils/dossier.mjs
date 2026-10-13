// Construit les dossiers des portes : node <ici>/dossier.mjs <dossier de sortie> <porte> [<porte>...]
// À lancer depuis la racine du dépôt.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const [out, ...tore] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const reg = JSON.parse(readFileSync(`${R}/src/diagnose/seiten-abdeckung.json`, "utf8"));
const regList = Array.isArray(reg) ? reg : (reg.funktionen || reg.zeilen || Object.values(reg).find(Array.isArray) || []);
const { schritteVon } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/schritte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
for (const tor of tore) {
  const alle = gesten.filter((g) => g.tor === tor);
  // Un gabarit de porte s'applique au geste sans famille nommée dont le joueur ne trouve pas de pas propres :
  // la même règle que rezeptFuerGeste (rezepte.mjs) et schritteVon (schritte.mjs), qui n'accepte
  // eingabe.schritte que si tous sont des pas du DSL. Un champ métier nommé « schritte » ne compte pas
  // (relevé de S2, W28 : kettenRepository.freigeben sortait sans geste).
  const ohne = alle.filter((g) => !(g.rezept && g.rezept.familie) && !schritteVon(g));
  const mit = alle.filter((g) => !ohne.includes(g));
  const keys = {};
  for (const g of ohne) for (const k of Object.keys(g.eingabe || {})) keys[k] = (keys[k] || 0) + 1;
  const passage = ohne.find((g) => /\|passage\|/.test(g.id)) || ohne.find((g) => g.erwartet && g.erwartet.ergebnis === "ok") || ohne[0];
  const d = { tor, herkunft: passage && passage.herkunft, gestenSansRecette: ohne.length, eingabeKeysFrequence: keys,
    schirmHints: [...new Set(ohne.flatMap((g) => (g.lesen || []).map((l) => `${l.profil}: ${l.schirm}`)))].slice(0, 12),
    exemplePassage: passage && { id: passage.id, akteur: passage.akteur, eingabe: passage.eingabe, erwartet: passage.erwartet, text: passage.text },
    varianten: ohne.map((g) => ({ id: g.id, profil: g.akteur.profil, ergebnis: g.erwartet && g.erwartet.ergebnis, eingabeKeys: Object.keys(g.eingabe || {}), rezeptAnker: g.rezept && g.rezept.anker })),
    gestesDeScenarioAvecRecette: mit.slice(0, 4).map((g) => ({ id: g.id, rezept: g.rezept, eingabeSchritte: g.eingabe && g.eingabe.schritte, eingabe: g.eingabe })),
    registre: regList.filter((x) => Array.isArray(x.tore) && x.tore.includes(tor)).slice(0, 4).map((x) => ({ profil: x.profil, funktion: x.funktion, input: x.input, anker: x.anker, szenario: x.szenario })) };
  writeFileSync(`${out}/${tor.replace(/[\\/]/g, "_")}.json`, JSON.stringify(d, null, 1));
}
console.log(`${tore.length} dossier(s) dans ${out}`);
