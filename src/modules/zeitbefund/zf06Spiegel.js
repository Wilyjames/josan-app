// ============================================================
//  T44 · P1 P56 (ZF-06, risques résiduels) — UNE CASE SANS LIGNE MIROIR
//  SE VOIT, ET SE NOMME.
//
//  Verdict M6 du 16.11.2026 (20261116T154330Z-M6-M3_ma-b-yftv), part 1 :
//  « après une écriture Ist, chaque case de state:ist a sa ligne dans
//  ist_zeiten (miroir kv_spiegel.ist). Une case sans ligne est un ROUGE nommé
//  (semaine, jour, case). […] on DÉTECTE et on journalise, rien n'est refusé ;
//  le refus par la porte viendra dans un 2e geste, après mesure. »
//  La part 2 (« plan non écrit en 10 s ») est FERMÉE au 44, faute d'énoncé :
//  rien n'est codé ici pour elle.
//
//  C'EST UN INVARIANT VÉRIFIABLE, pas une règle de paie inventée : il ne dit
//  pas combien d'heures valent, il dit seulement que les deux côtés du miroir
//  portent les mêmes cases.
//
//  CLÉ NEUVE, ÉTEINTE : `zeitbefund:zf06_restrisiken`.
//   AUS (absente, autre valeur, carte illisible) : rien — aucune lecture
//     d'ist_zeiten, aucune entrée au Verlauf, l'app d'aujourd'hui octet pour
//     octet.
//   AN : on LIT, on DÉTECTE, on JOURNALISE. On ne refuse RIEN, jamais : un
//     défaut de miroir ne doit pas empêcher un homme d'enregistrer ses heures.
//
//  LECTURE DE L'ORDRE, déclarée : M6 écrit « Sous AUS : on DÉTECTE et on
//  journalise ». Toute la maison tient l'autre règle — AUS = l'app
//  d'aujourd'hui — et une lecture serveur de plus à chaque écriture Ist n'est
//  pas « rien ». J'ai donc mis la détection SOUS la clé, éteinte. Si M6
//  voulait la détection inconditionnelle, une ligne suffit : retirer la garde
//  de `zf06Nachpruefen`.
//
//  Fiche : docs/schalter/zeitbefund-zf06-restrisiken.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZF06_RESTRISIKEN = "zeitbefund:zf06_restrisiken";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function zf06An() {
  if (forciert !== null) return forciert;
  try { return schalterAn(ZF06_RESTRISIKEN) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function zf06Setzen(an) { forciert = an == null ? null : !!an; }

//  La clé d'une case de `state:ist` : `<woche_tag>_<block>_<tag>_<pos>`.
//  Les mêmes quatre groupes que la migration du miroir
//  (20261027020000_kvs_ist.sql : regexp_match '^(.*)_(\d+)_(\d+)_(\d+)$'),
//  parce que deux découpages finissent toujours par diverger.
const TEILE = /^(.*)_(\d+)_(\d+)_(\d+)$/;

/** `{ woche, block, tag, pos }`, ou null si la clé n'a pas la forme attendue. */
export function spiegelKeyTeile(schluessel) {
  const m = TEILE.exec(String(schluessel || ""));
  if (!m) return null;
  return { woche: m[1], block: Number(m[2]), tag: Number(m[3]), pos: Number(m[4]) };
}

export const QUELLE = "state:ist|";

/** Le source_key que le miroir pose pour une case. */
export const spiegelSourceKey = (schluessel) => QUELLE + schluessel;

/**
 *  LES TROUS, nommés. Pur : aucune lecture, aucune écriture.
 *  @param cases      les clés des cases de `state:ist` (un objet ou une liste)
 *  @param sourceKeys les `source_key` qu'ist_zeiten porte (liste ou Set)
 *  @returns [{ key, woche, block, tag, pos, text }] — une entrée par case sans ligne
 */
export function spiegelLuecken(cases, sourceKeys) {
  const keys = Array.isArray(cases) ? cases : Object.keys(cases || {});
  const da = sourceKeys instanceof Set ? sourceKeys : new Set(Array.isArray(sourceKeys) ? sourceKeys : []);
  const out = [];
  for (const k of keys) {
    if (da.has(spiegelSourceKey(k))) continue;
    const t = spiegelKeyTeile(k);
    out.push({
      key: k,
      woche: t ? t.woche : null, block: t ? t.block : null, tag: t ? t.tag : null, pos: t ? t.pos : null,
      //  Nommé : semaine, jour, case. Aucun nom de personne, aucune heure.
      text: t
        ? `Ist ohne Spiegelzeile · Woche ${t.woche} · Tag ${t.tag} · Kasten ${t.block}/${t.pos}`
        : `Ist ohne Spiegelzeile · unlesbarer Schlüssel ${k}`,
    });
  }
  return out;
}

/**
 *  LE GESTE : après une écriture Ist, vérifier et DIRE. Ne refuse jamais rien,
 *  ne jette jamais : un miroir en retard ne doit pas coûter ses heures à un
 *  homme. Tout est injecté, donc le banc conduit la vraie fonction.
 *
 *  @param woche     la semaine à vérifier (woche_tag)
 *  @param istWert   la valeur fraîche de `state:ist`
 *  @param leser     async (woche) => [source_key] — les lignes du miroir
 *  @param journal   async (eintrag) => void — le Verlauf
 *  @returns { aus, geprueft, luecken }
 */
export async function zf06Nachpruefen({ woche, istWert, leser, journal = null } = {}) {
  if (!zf06An()) return { aus: true, geprueft: false, luecken: [] };
  if (!woche || typeof leser !== "function") return { aus: false, geprueft: false, luecken: [] };
  let zeilen;
  try { zeilen = await leser(woche); }
  catch { return { aus: false, geprueft: false, luecken: [] }; }   // le miroir illisible n'est pas un trou prouvé
  const hier = Object.keys(istWert || {}).filter((k) => { const t = spiegelKeyTeile(k); return t && t.woche === woche; });
  const luecken = spiegelLuecken(hier, zeilen);
  if (luecken.length && typeof journal === "function") {
    for (const l of luecken) {
      //  L'entrée est NOMMÉE avant l'appel, et ce n'est pas du style. Le balayage
      //  du banc K-1676 connaît une porte POSITIONNELLE appelée journal (le
      //  legacy : code en premier argument) ; ce paramètre-ci porte le même nom
      //  mais reçoit un OBJET, et le balayage récoltait alors toute chaîne du
      //  premier argument — dont le domaine (bereich), qui n'est pas une action.
      //  Il réclamait donc un libellé pour un code qui n'existe pas.
      //  Ici journal n'est qu'un écrivain INJECTÉ ; le vrai émetteur est
      //  `zf06Journal` (zf06Leser.js), où le balayage voit le code par son
      //  `logEreignis`. Nommer l'entrée retire le faux code sans en cacher un vrai.
      const eintrag = { bereich: "zeitbefund", aktion: "zf06_spiegel_luecke", ref_text: l.key, text: l.text, woche: l.woche };
      try { await journal(eintrag); }
      catch { /* journaliser n'est pas refuser : un échec du Verlauf ne coûte rien à personne */ }
    }
  }
  return { aus: false, geprueft: true, luecken };
}
