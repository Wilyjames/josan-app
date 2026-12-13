// Z1-HF4 (13.12.2026) — audit A l. 183 : la couverture COMPLÈTE du catalogue (règles, modèles, étapes, cloches, événements,
// signaux du Netz). Lecture seule ; écrit le tableau sur stdout (node scripts/zwilling/katalog-abdeckung-voll.mjs).
// Le banc src/modules/zwillingRegler/__tests__/katalog-abdeckung-voll-1213.test.js compare ce calcul au rapport.
import { readFileSync } from "node:fs";
import { REGEL_ANKER, MODELL_ANKER, KETTEN_ANKER, GLOCKE_ANKER, GLOCKE_ANKER_UNSICHER, GLOCKE_GESCHUETZT, GLOCKE_ZIEL_VOM_AKT,
  EREIGNIS_ANKER, EREIGNIS_GESCHUETZT, signalAnker } from "../../src/modules/zwillingRegler/anker.js";

const idVon = (v) => (typeof v === "string" ? v : v && typeof v === "object" ? v.id : null);

/** Les faits « plan:<fall> » que le Netz pose (netzVorschlaege.js, bloc plan de EREIGNIS_TEXT) — lus dans la source. */
export function netzPlanSignale(src = readFileSync("src/modules/tagesbericht/netzVorschlaege.js", "utf8")) {
  const m = /\n\s*plan: \{([\s\S]*?)\}/.exec(src.slice(src.indexOf("const EREIGNIS_TEXT")));
  return m ? [...m[1].matchAll(/([a-z_]+):\s*"/g)].map((x) => x[1]) : [];
}

export function abdeckung({ katalog = JSON.parse(readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8")) } = {}) {
  const ids = new Set(katalog.map((z) => z.id));
  const zeilen = new Set();
  const gruppe = (paare) => {
    const l = paare.map(([k, v]) => [k, idVon(v)]);
    const ok = l.filter(([, id]) => id && ids.has(id));
    ok.forEach(([, id]) => zeilen.add(id));
    return { gesamt: l.length, rattachees: ok.length };
  };
  const regeln = gruppe(Object.entries(REGEL_ANKER));
  const modelle = gruppe(Object.entries(MODELL_ANKER));
  const ketten = gruppe(Object.entries(KETTEN_ANKER));
  const glocken = gruppe([...Object.entries(GLOCKE_ANKER), ...Object.entries(GLOCKE_ANKER_UNSICHER)]);
  const ereignisse = gruppe(Object.entries(EREIGNIS_ANKER));
  const signale = netzPlanSignale();
  const sig = signale.map((s) => [s, idVon(signalAnker(s))]);
  const sigOk = sig.filter(([, id]) => id && ids.has(id));
  sigOk.forEach(([, id]) => zeilen.add(id));
  return {
    katalog: katalog.length, eig: katalog.filter((z) => z.eig === true).length,
    regeln, modelle, ketten, glocken, ereignisse,
    glockenUnsicher: Object.keys(GLOCKE_ANKER_UNSICHER).length, glockenGeschuetzt: GLOCKE_GESCHUETZT.length, glockenZielVomAkt: GLOCKE_ZIEL_VOM_AKT.length,
    ereignisseGeschuetzt: EREIGNIS_GESCHUETZT.length,
    signale: { gesamt: signale.length, rattachees: sigOk.length, ohne: sig.filter(([, id]) => !id).map(([s]) => s) },
    zeilenMitAnker: zeilen.size, zeilenOhne: katalog.length - zeilen.size,
  };
}

export function tabelle(a = abdeckung()) {
  const r = (g) => `${g.rattachees} / ${g.gesamt}`;
  return [
    "| | nombre |", "|---|---|",
    `| lignes du catalogue | ${a.katalog} |`,
    `| lignes de la propriétaire (eig) | ${a.eig} |`,
    `| règles de la file rattachées | ${r(a.regeln)} |`,
    `| modèles d’Ablauf rattachés | ${r(a.modelle)} |`,
    `| étapes des chaînes rattachées | ${r(a.ketten)} |`,
    `| types de cloche (Glocke) rattachés | ${r(a.glocken)} (dont ${a.glockenUnsicher} non sûr, ${a.glockenGeschuetzt} paie/absence/santé au chemin d'hier, ${a.glockenZielVomAkt} destinataire nommé par l'acte) |`,
    `| événements de la file rattachés | ${r(a.ereignisse)} (dont ${a.ereignisseGeschuetzt} absence/santé, profils d'hier) |`,
    `| signaux du Netz (faits « plan:… ») rattachés par leur règle | ${r(a.signale)}${a.signale.ohne.length ? ` (sans règle : ${a.signale.ohne.map((s) => "`" + s + "`").join(", ")})` : ""} |`,
    `| lignes distinctes portant un rattachement | ${a.zeilenMitAnker} |`,
    `| lignes sans élément de code rattaché (vivent par le catalogue seul) | ${a.zeilenOhne} |`,
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(tabelle());
