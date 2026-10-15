// ============================================================
//  LAUF 4 · K9 · LE NOM QUE LE GESTE CLIQUE, LU DANS LE DICTIONNAIRE DU LECTEUR.
//
//  POURQUOI CE MODULE EXISTE, ET IL EST NÉ D'UNE MESURE QUI M'A SURPRIS.
//  Le 15.10, après la réparation de la boîte de question, j'ai mesuré l'ancre
//  qui OFFRE sur les 740 gestes jouables du bloc des sept jours. Résultat :
//  **133 gestes cliquent un nom que la table du code ne porte pas** —
//  `mitarbeiter-urlaub`, `teamleiter-antrag-urlaub`, `fg-einsteigen` — et mon
//  juge en disait « ancre absente du code », ce qui est VRAI et ne sert à rien.
//
//  CE QUE CES NOMS SONT VRAIMENT : des clés du dictionnaire d'ANC,
//  `ANKER-LECTEUR-V3-TABLE.json`, 574 lignes, dont 308 `resolu` et 266
//  `ancre-a-poser`. Mesuré : les pas viennent du GESTE (`quelle: "geste"`), pas
//  du catalogue de CET — donc ce n'est pas un gabarit qui manque, c'est le
//  Drehbuch qui nomme le bouton dans le VOCABULAIRE DU LECTEUR. Et la table dit
//  souvent ce que ce nom vaut : `mitarbeiter-urlaub` → `ma-antrag-urlaub`,
//  « ancrée deux fois sur le même bouton, `data-anker` et `data-testid`
//  (App.jsx:21394) ; on retient l'ancre, pas le testid ».
//
//  ET CE QUE CE MODULE NE FAIT SURTOUT PAS : il ne CLIQUE pas l'ancre résolue à
//  la place du nom écrit. Mesuré, les résolutions ne sont pas toutes des
//  boutons : `mitarbeiter-vorschuss` → `antrag.` est un PRÉFIXE,
//  `mitarbeiter-schicht-bestaetigen` → `bestaetigung.zeile` est une LIGNE. Le
//  dictionnaire du lecteur résout des ancres de LECTURE, et une ancre de
//  lecture n'est pas un bouton. Substituer serait deviner — donc ce module
//  NOMME et COMPTE, il laisse la décision à qui tient le Drehbuch.
//
//  Usage : node scripts/v10/lauf4/ecran/ankren-lecteur.mjs [--bloc | --fenster]
//  Sortie 0 : c'est un relevé de routage, pas une porte.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ankerImCode, ankrenImCode } from "./ankren-im-code.mjs";
import { ankerVielleichtDynamisch, dynamischeMuster } from "./ankren-dynamisch.mjs";

const RACINE = fileURLToPath(new URL("../../../../", import.meta.url));
export const LECTEUR_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-V3-TABLE.json");

let CACHE = null;

/**
 * Rend { zeilen: Map<nom, {proposition, anker: string[], motif}>, da, quelle }.
 * `da: false` quand la table n'est pas là — et alors le juge ne devine RIEN,
 * exactement comme pour la table du code.
 */
export function lecteurTabelle(datei = LECTEUR_DATEI) {
  if (CACHE && CACHE.datei === datei) return CACHE;
  const leer = { zeilen: new Map(), da: false, quelle: datei, datei };
  if (!existsSync(datei)) return (CACHE = leer);
  let rohe;
  try { rohe = JSON.parse(readFileSync(datei, "utf8")); } catch { return (CACHE = leer); }
  const zeilen = new Map();
  for (const r of Array.isArray(rohe && rohe.zeilen) ? rohe.zeilen : []) {
    if (!r || !r.nom) continue;
    zeilen.set(String(r.nom), {
      proposition: r.proposition || null,
      anker: (Array.isArray(r.anker) ? r.anker : r.anker ? [r.anker] : []).map(String).filter(Boolean),
      motif: r.motif || null,
    });
  }
  return (CACHE = { zeilen, da: zeilen.size > 0, quelle: datei, datei });
}

/**
 * LES CINQ ÉTATS D'UN NOM, et chacun porte le lot qui le ferme. L'ordre des
 * champs n'est pas décoratif : `bei` est ce qui rend le relevé utile à une
 * répartition, et `null` au lieu d'un état quand la table manque.
 */
export const LESER_ARTEN = Object.freeze({
  "aufgeloest-im-code": { nom: "nom résolu, et l'ancre résolue est portée par l'app", bei: "Drehbuch (nommer le bouton, pas la clé de lecture)" },
  "aufgeloest-ohne-code": { nom: "nom résolu, mais l'ancre résolue n'est pas dans la table du code", bei: "ANC" },
  "aufgeloest-ohne-ankre": { nom: "nom résolu sans ancre nommée", bei: "ANC" },
  "zu-setzen": { nom: "ancre à poser : l'écran rend la valeur, aucune ancre ne la couvre", bei: "ANC" },
  unbekannt: { nom: "nom absent du dictionnaire du lecteur", bei: "ANC / Drehbuch (nom inventé ou renommé)" },
  // Et l'état qui n'accuse personne : la table du code manque, donc on ne sait
  // pas si l'app porte l'ancre résolue. Dire « pas dans le code » sans la table
  // serait un reproche fabriqué — la même discipline que `ankerImCode`, qui
  // rend `null` plutôt qu'un verdict.
  "aufgeloest-code-unbekannt": { nom: "nom résolu ; la table du code manque, donc l'app n'est pas interrogée", bei: "personne (relever la table du code d'abord)" },
  // Les deux excuses qui passent AVANT toute accusation (voir le relevé).
  "wert-variabel": { nom: "nom à valeur variable : il ne se juge qu'après substitution", bei: "personne (se juge au jeu)" },
  "vielleicht-gebaut": { nom: "l'app bâtit peut-être cette ancre (patron du code) : je ne peux pas l'accuser d'être absente", bei: "personne (patron cité)" },
});

/**
 * Ce que le dictionnaire du lecteur dit d'un nom. Rend `null` quand la table
 * manque — le juge ne devine RIEN — et sinon { art, proposition, anker,
 * imCode: string[], bei }.
 */
export function nameAufgeloest(nom, tab = null, codeTab = null) {
  const t = tab || lecteurTabelle();
  if (!t.da) return null;
  const r = t.zeilen.get(String(nom || "").trim());
  if (!r) return { art: "unbekannt", proposition: null, anker: [], imCode: [], bei: LESER_ARTEN.unbekannt.bei };
  // `ankerImCode` rend `null` quand on lui passe une table absente, et un
  // `null` passé explicitement EST une table absente pour elle : il faut donc
  // lui donner la vraie table, et dire quand on ne l'a pas.
  const ct = codeTab || ankrenImCode();
  const imCode = ct && ct.da ? r.anker.filter((a) => ankerImCode(a, ct) === true) : [];
  let art;
  if (r.proposition !== "resolu") art = "zu-setzen";
  else if (!r.anker.length) art = "aufgeloest-ohne-ankre";
  else if (!ct || !ct.da) art = "aufgeloest-code-unbekannt";
  else art = imCode.length ? "aufgeloest-im-code" : "aufgeloest-ohne-code";
  return { art, proposition: r.proposition, anker: r.anker, imCode, motif: r.motif, bei: LESER_ARTEN[art].bei };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { liesDrehbuch } = await import("../geste-schema.mjs");
  const { schritteFuer, schrittArt, angebotsAnker } = await import("./schritte.mjs");
  const { katalogLesen, rezeptFuerGeste } = await import("./rezepte.mjs");
  const { ankerArt } = await import("./verbot.mjs");
  const { blockDossier } = await import("./bloc.mjs");
  const args = process.argv.slice(2);
  const tab = lecteurTabelle();
  const codeTab = ankrenImCode();
  const dyn = dynamischeMuster();
  if (!tab.da) console.error(`dictionnaire du lecteur absent : ${LECTEUR_DATEI}`);
  if (!codeTab.da) console.error("table du code absente : rien n'est confronté");
  const kat = katalogLesen().rezepte;
  const jours = args.includes("--fenster") ? null : new Set(blockDossier().jours);
  const { gesten } = liesDrehbuch();
  const nach = new Map();
  let geprueft = 0;
  for (const g of gesten) {
    if (jours && !jours.has(g.tag)) continue;
    if (g.ecran && g.ecran.spielbar === false) continue;
    const r = schritteFuer(g, kat, rezeptFuerGeste);
    const pas = ((r && r.schritte) || []).filter((x) => schrittArt(x) !== "geh");
    const ang = angebotsAnker(pas);
    if (!ang || ankerArt(ang) !== "name" || ankerImCode(ang, codeTab) === true) continue;
    geprueft++;
    // DEUX EXCUSES AVANT TOUTE ACCUSATION, dans cet ordre :
    //  · le nom porte une valeur variable (`${eingabe.wahl}`) : il ne se juge
    //    qu'APRÈS substitution, donc pas ici — le compter contre un lot serait
    //    juger un nom que personne n'a encore écrit ;
    //  · l'app bâtit peut-être cette ancre (patron du code, `ankren-dynamisch`),
    //    et alors aucune table de littéraux ne pouvait la porter.
    let k;
    if (/\$\{/.test(ang)) k = "wert-variabel";
    else if (ankerVielleichtDynamisch(ang, dyn)) k = "vielleicht-gebaut";
    else {
      const a = nameAufgeloest(ang, tab, codeTab);
      k = a ? a.art : "table absente";
    }
    if (!nach.has(k)) nach.set(k, { gesten: 0, noms: new Map() });
    const e = nach.get(k);
    e.gesten++;
    e.noms.set(ang, (e.noms.get(ang) || 0) + 1);
  }
  console.log(`${jours ? `bloc de ${jours.size} jour(s)` : "fenêtre entière"} · ${geprueft} geste(s) cliquent un nom hors table du code`);
  console.log(`  (table du code : ${codeTab.quelle ? "posée" : "absente"} ; patrons d'ancres bâties retenus : ${dyn.muster.length}, écartés comme trop larges : ${dyn.verworfen.length})`);
  for (const [k, e] of [...nach].sort((a, b) => b[1].gesten - a[1].gesten)) {
    const d = LESER_ARTEN[k];
    console.log(`  ${String(e.gesten).padStart(4)} geste(s) · ${e.noms.size} nom(s) · ${d ? d.nom : k}${d ? ` → ${d.bei}` : ""}`);
    for (const [n, z] of [...e.noms].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
      const a = nameAufgeloest(n, tab, codeTab);
      console.log(`        ${String(z).padStart(3)} × ${n}${a && a.anker.length ? ` → ${a.anker.join(", ")}` : ""}`);
    }
  }
  process.exit(0);
}
