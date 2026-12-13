// MESURE · ligne 183 (Z1, 13.12.2026) — régénère la section « Signaux et cloches » de docs/zwilling/KATALOG-ABDECKUNG-1213.md.
// Usage : node scripts/zwilling/katalog-abdeckung-signale.mjs [--pruefen]   (--pruefen : sort 1 si la section est périmée)
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as anker from "../../src/modules/zwillingRegler/anker.js";
import { VORRAT_STANDARD } from "../../src/modules/tagesbericht/vorrat.js";
import { abdeckungSignaleGlocke, abdeckungAbschnitt } from "../../src/modules/zwillingRegler/abdeckungSignaleGlocke.js";
import { ANKER_ENTSCHEID } from "../../src/modules/zwillingRegler/ankerEntscheid.js";

const DOC = path.join(process.cwd(), "docs/zwilling/KATALOG-ABDECKUNG-1213.md");
const katalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const abschnitt = abdeckungAbschnitt(abdeckungSignaleGlocke({ katalog, anker, vorrat: VORRAT_STANDARD, entscheid: ANKER_ENTSCHEID }));
const alt = fs.readFileSync(DOC, "utf8");
const re = /<!-- signale-glocke:start[\s\S]*?<!-- signale-glocke:ende -->/;
const neu = re.test(alt) ? alt.replace(re, abschnitt) : `${alt.replace(/\s*$/, "")}\n\n${abschnitt}\n`;
if (process.argv.includes("--pruefen")) { if (neu !== alt) { console.error("KATALOG-ABDECKUNG : section signaux/cloches périmée"); process.exit(1); } console.log("à jour"); }
else { fs.writeFileSync(DOC, neu); console.log("écrit"); }
