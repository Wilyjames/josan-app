// ============================================================
//  M9 (03.12) LN-STRUKTUR A — l'aide des bancs qui lisent LnManagementView EN TEXTE.
//  L'extraction neutre (A) a sorti les deux cartes de la vue, telles quelles : EintragCard → EintragKarte.jsx (eintragKarte),
//  BoxCard → BoxKarte.jsx (boxKarte). Le SOURCE DE LA VUE est donc désormais ces trois fichiers.
//   · lmvQuelle() : la vue + ses deux cartes, à la suite — les bancs y cherchent les MÊMES motifs qu'hier (rien n'est affaibli :
//     un motif disparu des trois fichiers rougit comme avant) ;
//   · lmvVorA(vue, eintrag, box) : la vue d'AVANT A, reconstruite À L'OCTET (les deux corps réinsérés, les imports rendus) —
//     pour les bancs qui figent la vue entière (md5, nombre de lignes). Un banc la compare à la vue d'hier : tout écart rougit.
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { lmvVorC, boxVorC, vorPerson1223 } from "./_ln-struktur-c.js"; import { vorM13 } from "./_ln-format-m13.js"; import { vorZielA2Eintrag } from "./_ln-ziel-a2-1223.js";   // M9 (03.12) LN-STRUKTUR C : la vue d'avant C d'abord (les gardes strukturAn retirées, à l'octet)

const K = (f) => readFileSync(join(process.cwd(), "src/modules/ln/components", f), "utf8");
export const lmvDateien = () => ({ vue: K("LnManagementView.jsx"), eintrag: K("EintragKarte.jsx"), box: K("BoxKarte.jsx") });
/** La vue + ses deux cartes (le source de l'écran, en trois fichiers). */
export function lmvQuelle() { const d = lmvDateien(); return `${d.vue}\n${d.eintrag}\n${d.box}`; }

const IMPORT_A = ' import { eintragKarte } from "./EintragKarte.jsx"; import { boxKarte } from "./BoxKarte.jsx";   /* M9 (03.12) LN-STRUKTUR A : les deux cartes dans leurs fichiers, telles quelles */';
// [aujourd'hui, avant A] — les imports que les cartes ont emportés
const IMPORTE = [
  [
    "import { lesbarAufHell } from \"../../../lib/farbeLesbar.js\";",
    "import { lesbar, lesbarAufHell } from \"../../../lib/farbeLesbar.js\";"
  ],
  [
    "lnVorbereitetNurAufWunsch, lnPapierDarf, lnArtKarteAus }",
    "lnVorbereitetNurAufWunsch, lnPapierDarf, lnArtKarteAus, lnArtWirksam, LN_ART }"
  ],
  [
    "lnMonatAusKey } from \"../logic.js\";\n",
    "lnMonatAusKey } from \"../logic.js\"; import LnEinreichungen from \"./LnEinreichungen.jsx\"; import { lnEinreichungen } from \"../lnTafelStand.js\";\n"
  ],
  [
    "  wochenTage, anrDerBoxen,\n",
    "  wochenTage, boxenImZeitraum, boxenNachAnr, anrDerBoxen,\n"
  ],
  [
    "  tankbelegeProKasten,\n",
    "  tankbelegeProKasten, sakraZiele,\n"
  ],
  [
    "anhangAusDatencenter } from \"../klaerung.js\";\n",
    "anhangAusDatencenter } from \"../klaerung.js\"; import KlaerungFristChip from \"./KlaerungFristChip.jsx\";   // L3 v2 (C11)\n"
  ],
  [
    "import { lnEntscheider } from \"../managementRepository.js\";",
    "import { lnEntscheider, lnArtSetzen } from \"../managementRepository.js\";"
  ],
  [
    "\nimport { panelZeigen } from \"../panelZeigen.js\";",
    "\nimport { phaseCOeffnen, PHASEC_SCHIRME } from \"../../../lib/phasec.js\"; import { panelZeigen } from \"../panelZeigen.js\";"
  ]
];
const koerper = (karte) => { const i = karte.indexOf("} = ctx;") + "} = ctx;".length; return karte.slice(i, karte.lastIndexOf("}\n")); };
// 23.12.2026 (Baustelle ganz) — un LN « eingereicht » n'est plus dit « ohne LN » : les deux lignes d'hier, pour la reconstruction.
const vorEingereicht = (karte, v) => karte
  .replace('e.anzahlAblehnungen >= betriebswert("ln_eskalation_ablehnungen") &&', "e.anzahlAblehnungen >= 2 &&")   // REGLER-100 (25.12.2026) : le seuil est réglable ; la ligne d'hier
  .replace(`{${v}.needsLn && (${v}.lnStatus === "eingereicht" ? <span className="wchip amber">{tt("LN noch nicht angenommen")}</span> : <span className="wchip red">{tt("ohne LN")}</span>)}`, `{${v}.needsLn && <span className="wchip red">{tt("ohne LN")}</span>}`)
  .replace(`{${v}.needsLn && ${v}.lnStatus !== "eingereicht" && <span className="fns"> · {tt("Kontakt`, `{${v}.needsLn && <span className="fns"> · {tt("Kontakt`);
/** La vue d'avant A, à l'octet. */
export function lmvVorA(vue = lmvVorC(lmvDateien().vue), eintrag = vorM13(vorEingereicht(vorPerson1223(vorZielA2Eintrag(lmvDateien().eintrag)), "e")), box = boxVorC(lmvDateien().box)) {   // M13 format LN 04.12, décision M3 : EintragKarte sans le format de M13 (paires exactes)
  let s = vue.replace(IMPORT_A, "");
  for (const [jetzt, vorher] of IMPORTE) s = s.replace(jetzt, vorher);
  s = s.replace(/\(e\) => eintragKarte\(e, \{[^}]*\}\)/, () => `(e) => {${koerper(eintrag)}}`);
  s = s.replace(/\(box\) => boxKarte\(box, \{[^}]*\}\)/, () => `(box) => {${koerper(box)}}`);
  return s;
}
