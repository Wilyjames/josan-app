// ============================================================
//  01.10.2026 — clause 310 : LES RECETTES DES ÉCRANS NÉS APRÈS L'ABBILDUNG
//  SE JOUENT, ET CHAQUE VERDICT NOMME SA RECETTE.
//
//  Le registre des 191 pages (src/__tests__/seiten-abdeckung.test.js) compte
//  une recette de la seconde source (src/diagnose/schirme-nach-abbildung.json)
//  comme jouée quand un geste d'un registre BEWEIS-*.jsonl porte SON
//  identifiant dans `be`. Rien n'écrivait de tel geste : 131 recettes sont
//  restées « nicht gespielt » depuis le 30.09.
//
//  Ce module est la seule porte par laquelle une sonde `u-<schirm>` rend le
//  verdict d'une recette. Il ne juge rien : la sonde décide, sur ce que
//  l'écran RELIT. Il écrit une ligne par recette, à l'horloge vraie, dans
//  docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-<schirm>.jsonl ; le
//  registre garde la DERNIÈRE ligne de chaque identifiant.
//
//  Trois verdicts, et pas un de plus :
//    PASS    — chaque lecture attendue de la recette a été relue à l'écran ;
//    FAIL    — l'écran contredit la recette (dire quoi, avec ce qui a été lu) ;
//    BLOCKED — la recette n'a pas pu être jouée (précondition absente du
//              monde, écran pas atteint) : dire laquelle.
//  Un PASS sans lecture est refusé ici : `lu` doit porter au moins une clé.
// ============================================================
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
const DOSSIER = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE", "U-SCHIRME");
const REGISTRE = join(REPO, "src", "diagnose", "schirme-nach-abbildung.json");
const VERDIKTE = ["PASS", "FAIL", "BLOCKED"];

/** Les recettes d'un écran, lues au registre : la sonde ne recopie ni les
 *  identifiants ni les titres, elle les lit là où ils sont tenus. */
export function rezepteVon(schirm) {
  const reg = JSON.parse(readFileSync(REGISTRE, "utf8"));
  const s = (reg.schirme || []).find((x) => x.id === schirm);
  if (!s) throw new Error(`écran « ${schirm} » absent de schirme-nach-abbildung.json`);
  return { schirm: s, rezepte: s.rezepte || [] };
}

/** Rend le verdict d'UNE recette. `o` est l'outil de la sonde (o.ok, o.mesure).
 *  @param {{schirm:string, rezept:string, profil:string, statut:string,
 *           lu?:object, grund?:string, text?:string}} v */
export function rezeptErgebnis(o, v) {
  const { schirm, rezept, profil, statut } = v;
  if (!schirm || !rezept || !profil) throw new Error("rezeptErgebnis : schirm, rezept et profil sont obligatoires");
  if (!VERDIKTE.includes(statut)) throw new Error(`rezeptErgebnis : verdict inconnu « ${statut} »`);
  const { rezepte } = rezepteVon(schirm);
  const r = rezepte.find((x) => x.id === rezept);
  if (!r) throw new Error(`recette « ${rezept} » absente de l'écran « ${schirm} » au registre`);
  const lu = v.lu && typeof v.lu === "object" ? v.lu : null;
  if (statut === "PASS" && (!lu || Object.keys(lu).length === 0))
    throw new Error(`recette ${rezept} : un PASS sans lecture n'est pas un PASS`);
  if (statut !== "PASS" && !String(v.grund || "").trim())
    throw new Error(`recette ${rezept} : un ${statut} dit sa raison`);
  const jetzt = new Date();
  const zeile = {
    id: `U|${schirm}|${rezept}`,
    tag: jetzt.toISOString().slice(0, 10),
    profil_geste: profil, spieler: profil,
    rezept: `u-${schirm}`, familie: "u-schirme",
    text: v.text || `${schirm} › ${r.titel}`,
    be: [rezept],
    statut, grund: statut === "PASS" ? "" : String(v.grund),
    lu, zeit: jetzt.toISOString(),
  };
  mkdirSync(DOSSIER, { recursive: true });
  appendFileSync(join(DOSSIER, `BEWEIS-U-${schirm}.jsonl`), JSON.stringify(zeile) + "\n");
  if (o && typeof o.mesure === "function") o.mesure(`rezept_${rezept}`, { statut, grund: zeile.grund, lu });
  if (o && typeof o.ok === "function")
    o.ok(statut === "PASS", `${rezept} · ${r.titel} : ${statut}${statut === "PASS" ? "" : ` — ${zeile.grund}`}`);
  return zeile;
}
