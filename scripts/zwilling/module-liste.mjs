#!/usr/bin/env node
// Z1 · fix 5 (13.12.2026) — engendre docs/zwilling/MODULE-ETAPE5-1213.md depuis etape5/modulKarte.js et
// verhalten/register.js. Audit A, point 7 : la liste marquait « fait » des phrases affichées dont le comportement n'était
// pas codé. Ici, « fait » se calcule (satzStand) : jamais écrit à la main.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MODUL_KARTE } from "../../src/modules/zwillingRegler/etape5/modulKarte.js";
import { satzStand, VERHALTEN_JE_VIEW, VERHALTEN } from "../../src/modules/zwillingRegler/verhalten/register.js";

const wurzel = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CAPTURE = new Set(["plan", "lohnmonat", "material", "unterkunft", "unbest", "durchfuehrung"]);
const zeilen = [];
for (const [v, m] of Object.entries(MODUL_KARTE)) {
  if (m.ohneBand) { zeilen.push(`| ${v} | ${m.bereich} | ${m.modul} | vue du Zwilling elle-même — pas de seconde bande | — | — | — | — | banc |`); continue; }
  const ids = (VERHALTEN_JE_VIEW[v] || []).filter((i) => i !== "band");
  // Z1 fusion (13.12) : un comportement « mitLeitstand » (HF3, gf_kette) exige AUSSI la clé du Leitstand — l'état « AN » l'allume et la nomme
  const mitLeitstand = ids.some((i) => VERHALTEN[i] && VERHALTEN[i].mitLeitstand);
  const an = satzStand(v, { an: true, leitstand: true }) === "fait";
  const aus = satzStand(v, { an: false, leitstand: true }) === "fait";
  const stand = an ? (aus ? "fait (bande)" : `fait sous zwilling:modul_verhalten_1213${mitLeitstand ? " et la clé du Leitstand" : ""}`) : "geplant";
  const verh = ids.length ? ids.map((i) => `\`${i}\`${VERHALTEN[i].codiert ? "" : " (à coder)"}`).join(", ") : "—";
  zeilen.push(`| ${v} | ${m.bereich} | ${m.modul} | ${m.satz}${m.schutz === "lohn" ? " **(avancement seul)**" : ""} | ${verh} | ${stand} | ${(m.faden || []).join(", ") || "—"} | ${m.simulator ? m.simulator.view : "—"} | ${CAPTURE.has(v) ? "banc + capture" : "banc"} |`);
}

const text = `# Étape 5 — le Zwilling dans chaque module : la liste (module, phrase, comportement, statut)

FICHIER ENGENDRÉ par \`scripts/zwilling/module-liste.mjs\` depuis \`src/modules/zwillingRegler/etape5/modulKarte.js\` et
\`src/modules/zwillingRegler/verhalten/register.js\` — ne pas éditer à la main.

**Correction du 13.12.2026 (Audit A, point 7).** La version précédente marquait « fait » chaque phrase affichée dans la
bande. C'était faux : la bande montrait la phrase du chapitre 6, pas le comportement. Désormais :

- **geplant** : le comportement n'est pas codé (ou pas encore monté sur cet écran). La bande affiche la phrase avec la
  pastille « geplant » (clé \`zwilling:modul_band_1213\`, correction sans clé neuve).
- **fait sous zwilling:modul_verhalten_1213** : chaque comportement de la phrase est codé et monté sur l'écran ; la
  pastille disparaît quand la clé \`zwilling:modul_verhalten_1213\` est allumée (éteinte : « geplant »).
- **fait (bande)** : la phrase ne décrit que ce que la bande fait déjà (écrans de paie : l'avancement seul).

Ce que la bande fait sur tout écran (sous \`zwilling:modul_band_1213\`) : l'état et les faits de la file dont l'écran est
celui-ci, « Warum? », le tri par effet, le fil (Schicht/Baustelle), « Was wäre wenn? » (si simulateur). « Vérifié » =
banc \`modul-band-1213\` (et \`modul-verhalten-1213\` pour les comportements) ; capture = rendu relu à 390/1440 px.

| écran | domaine | module | ce que le Zwilling y fera (ch. 6) | comportement | statut | fil | Was wäre wenn? | vérifié |
|---|---|---|---|---|---|---|---|---|
${zeilen.join("\n")}

## Ce qui reste

- Toute ligne « geplant » : comportement à coder, dans l'ordre de la chaîne (voir \`docs/schalter/zwilling-modul-verhalten-1213.md\`).
- Aperçu d'impact AVANT d'enregistrer : trois formulaires (étape 5b, \`IMPAKT-ETAPE5B-1213.md\`).
- Heures en jeu : la file ne porte pas encore \`stunden\` sur ses faits ; la bande ne les estime jamais.
- Le terrain (Mitarbeiter-App) n'a pas de bande : elle est montée dans la coque de la Dispo seulement.
`;
writeFileSync(join(wurzel, "docs/zwilling/MODULE-ETAPE5-1213.md"), text);
console.log("MODULE-ETAPE5-1213.md : " + zeilen.length + " lignes");
