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
  // Lot H4 (517) : un rejeu LOCAL peut viser quelques recettes d'un écran (JOSAN_U_NUR="r8,r21") ; les
  // autres verdicts de la sonde ne sont alors PAS écrits, pour qu'un rejeu sur un autre chantier n'écrase
  // pas un PASS lu ailleurs. Variable posée à la main, jamais par le couloir du staging.
  const nur = String(process.env.JOSAN_U_NUR || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (nur.length && !nur.includes(rezept)) return { id: `U|${schirm}|${rezept}`, statut, uebersprungen: "JOSAN_U_NUR" };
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
  if (!VU.has(schirm)) VU.set(schirm, new Map());
  VU.get(schirm).set(rezept, { statut, grund: zeile.grund });
  kampagneAnschreiben(o, schirm, rezepte, VU.get(schirm));
  return zeile;
}

// ============================================================
//  LAUF 3 · 08.10.2026 — LA MEME SONDE, LUE PAR DEUX REGISTRES.
//
//  CE QUI A CHANGE. Le concept du LAUF 3 (§4 et §5) fait des sondes `u-*` des
//  RECETTES DE JOURNEE : « une recette se joue au jour ou le monde porte son
//  objet ». La lecon du 01.10 est payee — les sondes U jouees sur un sol vide
//  ont rendu 81 BLOCKED sur 130 « faute d'un objet a lire ». Le Drehbuch v3
//  place donc un geste pour chacun de ces ecrans, au jour ou son objet existe,
//  et `spielen.mjs` y conduit la sonde.
//
//  LE PROBLEME QUE CELA POSAIT. Le joueur de campagne ne lit QU'UNE chose dans
//  le rapport du lanceur : la mesure `geste:<id>` (spielen.mjs). Une sonde
//  `u-*` n'ecrit que des verdicts de RECETTE (`rezept_<id>`). Conduite telle
//  quelle, elle aurait rendu pour chaque geste « la recette n'a pas rendu de
//  verdict » — un OHNE qui accuse la sonde de silence alors qu'elle venait de
//  juger toutes ses recettes. La forme exacte du defaut du 13.09, a l'envers.
//
//  LE PONT, ET POURQUOI IL EST ICI ET PAS DANS LES VINGT-CINQ SONDES. Les
//  sondes `u-*` passent toutes par cette porte UNIQUE pour rendre un verdict
//  (c'est l'en-tete de ce fichier qui le dit). Un pont ici est donc ecrit une
//  fois pour les vingt-cinq, et aucune des vingt-cinq n'est touchee : rien de
//  ce qu'elles mesurent ne change, et hors campagne (`JOSAN_V10_GESTEN` vide,
//  ou aucun geste pour cet ecran) ce code ne fait rien du tout.
//
//  LE VERDICT DU GESTE EST L'AGREGAT DE L'ECRAN, ET IL EST STRICT. Le geste du
//  Drehbuch dit « cet ecran est joue ce jour-la » : il est PASS quand CHACUNE
//  des recettes que le registre P5 donne a cet ecran a rendu PASS. Une seule
//  non PASS, et le geste ne l'est pas, en nommant laquelle et pourquoi — jamais
//  un PASS qui commente le desastre ([[un-pass-qui-commente-le-desastre]]).
//  Tant qu'une recette n'a pas encore parle, elle est nommee comme sans
//  verdict ; la mesure se REECRIT a chaque appel, donc la derniere ecriture
//  porte l'agregat complet, et le `rest()` du juge de chaque sonde ferme les
//  oubliees. Un FAIL d'une recette rend FAIL (l'ecran contredit), une BLOCKED
//  rend BLOCKED (l'ecran n'a pas pu etre joue) : les deux ne se confondent pas.
//
//  `be` PORTE LES RECETTES RELUES, ET SEULEMENT ELLES. C'est par la que la
//  Seitenabdeckung colore par identite (clause du 14.09) : une recette BLOCKED
//  n'entre pas dans `be`, sans quoi le registre verrait joue ce qui n'a pas pu
//  l'etre.
// ============================================================
const VU = new Map();   // schirm -> Map(rezept -> { statut, grund })

/** ------------------------------------------------------------------
 *  L'AGREGAT EST SEPARE DE L'ECRITURE, POUR QU'UN BANC N'ECRIVE RIEN.
 *
 *  La premiere version de ce pont vivait dans `rezeptErgebnis`, et son banc
 *  l'appelait pour mesurer l'agregat : chaque cas vert ajoutait une ligne
 *  dans un vrai registre de preuve (`BEWEIS-U-<schirm>.jsonl`, cinq fichiers
 *  salis au premier essai). Une sonde ne change pas le monde qu'elle mesure
 *  ([[sonde-efface-sa-propre-preuve]]), et un banc encore moins. L'agregat
 *  est donc une fonction a part, qui recoit l'etat au lieu d'aller le
 *  chercher : le banc l'appelle avec l'etat qu'il construit, et n'ouvre aucun
 *  fichier. Elle n'existe pas POUR le banc — c'est `rezeptErgebnis` qui lui
 *  passe son propre etat, exactement comme le banc.
 *  ------------------------------------------------------------------ */
export function kampagneAnschreiben(o, schirm, rezepte, etat) {
  if (!o || typeof o.mesure !== "function") return;
  let gesten;
  try {
    const brut = (process.env.JOSAN_V10_GESTEN || "").trim();
    if (!brut) return;
    gesten = JSON.parse(brut);
    if (!Array.isArray(gesten) || !gesten.length) return;
  } catch { return; }
  const miens = gesten.filter((g) => g && g.params && g.params.schirm === schirm);
  if (!miens.length) return;
  const ids = (rezepte || []).map((r) => r.id);
  const ohne = ids.filter((id) => !etat.has(id));
  const rouges = ids.filter((id) => etat.has(id) && etat.get(id).statut !== "PASS");
  const verts = ids.filter((id) => etat.has(id) && etat.get(id).statut === "PASS");
  const statut = ohne.length || rouges.length
    ? (rouges.some((id) => etat.get(id).statut === "FAIL") ? "FAIL" : "BLOCKED")
    : "PASS";
  const grund = statut === "PASS" ? "" : [
    rouges.length ? `${rouges.length} recette(s) sur ${ids.length} non PASS : ${rouges.slice(0, 4).map((id) => `${id} (${etat.get(id).statut} — ${etat.get(id).grund || "sans motif"})`).join(" ; ")}` : "",
    ohne.length ? `${ohne.length} recette(s) sans verdict : ${ohne.slice(0, 6).join(", ")}` : "",
  ].filter(Boolean).join(" — ");
  const lu = { schirm, rezepte_total: ids.length, pass: verts, nicht_pass: rouges.map((id) => ({ id, ...etat.get(id) })), ohne_urteil: ohne };
  for (const g of miens) {
    o.mesure(`geste:${g.id}`, { statut, lu, grund, be: verts });
    if (typeof o.ok === "function") o.ok(statut === "PASS", `${g.id} · ${schirm} : ${statut}${grund ? " — " + grund.slice(0, 160) : ""}`);
  }
}
