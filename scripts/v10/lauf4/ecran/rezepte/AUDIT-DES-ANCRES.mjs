// ============================================================
//  LAUF 4 · CET · L'AUDIT DES ANCRES DU CATALOGUE (16.10.2026).
//
//  CE QUI L'A FAIT ÉCRIRE. K7 a mesuré qu'un `rezept.ankerVorschlag` du
//  Drehbuch nommait « fuhrpark-zuordnung », une ancre qui N'EXISTE PAS (la
//  vraie est « fuhrpark-zuordnen-sofort »). La coordination a demandé le
//  compte pour MON catalogue : combien de ses ancres ne résolvent pas ?
//  UNE ANCRE PROPOSÉE N'EST PAS UNE ANCRE MESURÉE, et un nom qui ne résout
//  pas envoie chaque lecteur chercher quelque chose qui n'est nulle part.
//
//  CE QU'IL LIT. Les `*.json` de ce dossier, et d'eux les SEULS pas qui
//  visent une ancre. `geh` est exclu exprès : sa valeur est un ÉCRAN, pas
//  une ancre, et la compter faisait accuser « rentab » et « stamm », qui
//  sont des vues. Deux formes sont relevées : le nom NU (que `ankerSelektor`
//  transforme en `[data-anker="…"]`) et les `[data-anker="X"]` écrits à la
//  main dans un sélecteur.
//
//  CE QU'IL NE SAIT PAS, ET IL LE DIT. Une ancre COMPOSÉE par une
//  expression (`data-anker={"nk.filter." + f.code}`) n'est pas dans le
//  relevé, et une ancre passée par un prop qui ne s'appelle pas `anker`
//  (le `testId` de `RueckwegKnopf`) non plus. Ses signalements sont donc un
//  CRIBLE POUR ALLER LIRE, jamais un verdict : à la première passe, 8
//  signalements pour 3 fautes réelles. Les trois faux positifs mesurés le
//  16.10 sont nommés dans LEGITIMES ci-dessous, avec leur ligne, pour que
//  la passe suivante ne les repaye pas.
//
//  node scripts/v10/lauf4/ecran/rezepte/AUDIT-DES-ANCRES.mjs
// ============================================================
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..", "..");
const { selektorVon } = await import(join(RACINE, "scripts/v10/schirm/proben/_hauswahl.mjs"));
const { codeAnker, ankerPruefen, ankerRegister } = await import(join(RACINE, "scripts/v10/lauf4/code-anker.mjs"));

/** Les pas qui visent une ancre. `geh` prend un ÉCRAN : il n'est pas ici. */
const ANKER_ARTEN = ["klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "warte", "lies"];

/** Vérifiées à la main le 16.10 : le relevé ne les voit pas, elles existent. */
export const LEGITIMES = Object.freeze({
  "nk.filter.geschlossen":
    "composée : data-anker={`nk.filter.${f.code}`} (src/modules/audit/components/NkRegister.jsx:205), code « geschlossen » dans FILTER (:89)",
  "unterkunft-parameter-editor.feld.kandidatAbKm":
    "composée : data-anker={\"unterkunft-parameter-editor.feld.\" + feld} (src/modules/unterkunft/components/UnterkunftParameterEditor.jsx:70/84/92), champ dans VORSCHLAG_FELDER (src/modules/unterkunft/entscheidung.js:161)",
  "urlaubvorlage-entfernen":
    "data-testid passé par un prop nommé `testId`, que le relevé ne suit pas : RueckwegKnopf.jsx:72 ← VerwaltungBereich.jsx:1782",
});

export function auditDerAnker(dir = ICI) {
  const code = codeAnker();
  const register = ankerRegister();
  const cites = new Map();
  const ajoute = (nom, fam) => {
    if (!nom) return;
    if (!cites.has(nom)) cites.set(nom, new Set());
    cites.get(nom).add(fam);
  };
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const r = JSON.parse(readFileSync(join(dir, datei), "utf8"));
    for (const s of r.schritte || []) {
      for (const art of ANKER_ARTEN) {
        const v = s[art];
        if (typeof v !== "string" || !v.trim()) continue;
        for (const m of v.matchAll(/\[data-anker="([^"]+)"\]/g)) ajoute(m[1], r.familie);
        let sel;
        try { sel = selektorVon(v); } catch { sel = v; }
        // Un sélecteur déjà écrit n'est pas une ancre (même règle que `mitGeste`).
        if (sel !== v && !/[[.#:>\s]/.test(v)) ajoute(v, r.familie);
      }
    }
  }
  const gut = [], interpoliert = [], legitim = [], fehlt = [];
  for (const [nom, fams] of [...cites].sort()) {
    const zeile = { anker: nom, familien: [...fams].sort() };
    if (nom.includes("${")) { interpoliert.push(zeile); continue; }
    if (LEGITIMES[nom]) { legitim.push({ ...zeile, grund: LEGITIMES[nom] }); continue; }
    const u = ankerPruefen(nom, { code, register });
    if (u && Array.isArray(u.anker) && u.anker.length) gut.push({ ...zeile, ort: u.quelle || null });
    else fehlt.push({ ...zeile, grund: (u && u.grund) || "absente du relevé" });
  }
  return { anzahl: cites.size, gut, interpoliert, legitim, fehlt, releve: code.size };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = auditDerAnker();
  console.log(`relevé du code : ${r.releve} ancres`);
  console.log(`ancres citées par le catalogue : ${r.anzahl}`);
  console.log(`  résolues                                  : ${r.gut.length}`);
  console.log(`  interpolées (une par valeur du geste)     : ${r.interpoliert.length}`);
  console.log(`  composées ou par prop, vérifiées à la main: ${r.legitim.length}`);
  console.log(`  NE RÉSOLVENT PAS                          : ${r.fehlt.length}`);
  for (const x of r.interpoliert) console.log(`   ~ ${x.anker}   <- ${x.familien.join(", ")}`);
  for (const x of r.legitim) console.log(`   = ${x.anker}   <- ${x.familien.join(", ")}\n       ${x.grund}`);
  for (const x of r.fehlt) console.log(`   ✗ ${x.anker}   <- ${x.familien.join(", ")}`);
  process.exitCode = r.fehlt.length ? 1 : 0;
}
