// ============================================================
//  LES MAGASINS CLÉS PAR SCHICHT ET PAR RANGÉE (`b<bi>:t<d>[:p<pi>]`).
//
//  Module léger, sans aucun import : la cascade (lib/baustelleCascade.js) et
//  le repository des Bestätigungen le lisent tous deux, et le second ne doit
//  pas tirer la cascade entière pour une liste de deux noms.
// ============================================================

/** Les magasins indexés `<weekTag>_<name>` → `b<bi>:t<d>[:p<pi>]`.
 *  `state:durchfuehrung` y est parce que le commentaire de la suppression le
 *  dit déjà : « sans réindexation, un "nicht durchgeführt" GLISSERAIT sur le
 *  chantier qui prend la place » — une paie coupée au mauvais homme. */
export const DUPLIKATION_SCHICHT_SPEICHER = ["state:conf2", "state:durchfuehrung"];

/** AUDIT REMONTÉE R1 (06.11.2026, BLOQUANT PAIE) — les magasins de TERRAIN
 *  clés par la POSITION de la rangée dans la clé elle-même :
 *  `<weekTag>_<bi>_<d>_<pi>` (lib/woche.js weekEinsaetze, `e.id`). La paie lit
 *  `state:ist` PAR CETTE CLÉ, sans contrôle du nom
 *  (modules/zeitbefund/adapter.js) : sans réindexation, après « Zeile
 *  löschen », chaque homme sous la ligne effacée était payé sur le pointage
 *  de celui du dessus. Même règle que la cascade ci-dessous. */
export const ZEILE_EINSATZ_SPEICHER = ["state:ist", "state:anwesen", "state:psaq"];
const ZIFFERN = /^(\d+)_(\d+)_(\d+)$/;
function einsatzNachLoeschung(key, weekTag, bi, pi) {
  const k = String(key);
  if (!k.startsWith(weekTag + "_")) return { key, art: "gleich" };
  const m = ZIFFERN.exec(k.slice(weekTag.length + 1));
  if (!m || Number(m[1]) !== bi) return { key, art: "gleich" };
  const p = Number(m[3]);
  if (p < pi) return { key, art: "gleich" };
  if (p === pi) return { key: null, art: "weg" };
  return { key: `${weekTag}_${m[1]}_${m[2]}_${p - 1}`, art: "verschoben" };
}

// ============================================================
//  08.10.2026 · Wortlaut 456 ③ — L'EFFACEMENT D'UNE LIGNE DE PERSONNE
//  RÉINDEXE SA CASCADE, COMME dupB ET delB.
//
//  « après l'effacement d'une ligne de personne, les rangées suivantes se
//  réindexent avec leur cascade (confirmations, chat), comme dupB et delB »
//  (décision ③ de la coordination, clause 456). `delPersonenZeile` (Wortlaut
//  435 bis) fait `pers.splice(pi, 1)` : toutes les rangées sous `pi`
//  remontent d'un cran. Or deux magasins portent la POSITION de la rangée
//  dans leur clé, `b<bi>:t<d>:p<pi>` (la loi écrite dans `delP` : « JAMAIS de
//  splice au milieu ») : `state:conf2` (les Bestätigungen) et
//  `state:durchfuehrung` (les constats). Sans réindexation, l'homme confirmé
//  de la rangée 3 se lisait sur la rangée 2, celui de la rangée 2 retombait
//  « offen », et un « nicht durchgeführt » coupait la paie du voisin.
//
//  MESURÉ AUSSI : les fils de chat ne portent PAS la rangée
//  (`b_<semaine>_b<bi>_t<d>`, chat/repository.js `bloeckeVerschieben`) ; ils
//  ne bougent donc pas, et ce n'est pas un oubli. Les magasins `tag|bi|d`
//  (LN, factures, photos, contrôles) ne portent pas la rangée non plus.
//
//  LA RÈGLE, rangée par rangée, dans le Kasten `bi` de la semaine :
//   · `p < pi` ne bouge pas ;
//   · `p === pi` est RETIRÉE : la rangée n'existe plus, sa confirmation ne
//     peut pas glisser sur celle qui monte à sa place ;
//   · `p > pi` descend d'un cran.
//  Une clé sans `:p` (une confirmation de la Schicht entière) ne bouge pas.
//  Un enregistrement qui NOMME sa Schicht dans sa valeur (`schichtKey`)
//  suit la même règle. Pure : elle rend ce qu'il faut écrire et le compte.
// ============================================================
const ZEILE_KEY = /^b(\d+):t(\d+):p(\d+)$/;
export function zeileNachLoeschung(sk, bi, pi) {   // revue 11.11 (F28) : exportée — les magasins en TABLEAU (state:warueck, state:planungsfaelle) appliquent la même règle sans semaine fictive
  const m = ZEILE_KEY.exec(String(sk || ""));
  if (!m || Number(m[1]) !== bi) return { key: sk, art: "gleich" };
  const p = Number(m[3]);
  if (p < pi) return { key: sk, art: "gleich" };
  if (p === pi) return { key: null, art: "weg" };
  return { key: `b${m[1]}:t${m[2]}:p${p - 1}`, art: "verschoben" };
}

/**
 *  Les nouvelles valeurs des magasins positionnels après l'effacement de la
 *  rangée `pi` du Kasten `bi` dans la semaine `weekTag`.
 *  @param plan `{ weekTag, speicher }` (les valeurs LUES, par clé de magasin).
 *  @returns `{ speicher, zahl:{ verschoben, entfernt }, geaendert:[clés] }`.
 *           Un magasin inconnu est rendu intact ; un magasin inchangé n'est
 *           pas nommé dans `geaendert` (rien à réécrire).
 */
export function nachZeilenLoeschungReindexieren(plan, bi, pi) {
  const weekTag = String((plan && plan.weekTag) || "");
  const speicher = (plan && plan.speicher) || {};
  const b = Number(bi), p = Number(pi);
  const zahl = { verschoben: 0, entfernt: 0 };
  if (!weekTag || !Number.isInteger(b) || b < 0 || !Number.isInteger(p) || p < 0) return { speicher: { ...speicher }, zahl, geaendert: [] };
  const out = {};
  const geaendert = [];
  for (const [name, wert] of Object.entries(speicher)) {
    if (ZEILE_EINSATZ_SPEICHER.includes(name) && wert && typeof wert === "object" && !Array.isArray(wert)) {
      // R1 — d'abord les rangées qui restent ou montent, puis on les pose : une
      // clé qui monte ne peut jamais écraser celle qui reste (p < pi ne bouge
      // pas, p > pi va en p-1 >= pi, et pi est vidée).
      let anders = false;
      const neu = {};
      for (const [k, v] of Object.entries(wert)) {
        const r = einsatzNachLoeschung(k, weekTag, b, p);
        if (r.art === "weg") { zahl.entfernt++; anders = true; continue; }
        if (r.art === "verschoben") { zahl.verschoben++; anders = true; }
        neu[r.key] = v;
      }
      out[name] = anders ? neu : wert;
      if (anders) geaendert.push(name);
      continue;
    }
    if (!DUPLIKATION_SCHICHT_SPEICHER.includes(name) || !wert || typeof wert !== "object") { out[name] = wert; continue; }
    let anders = false;
    const neu = {};
    for (const [wk, v] of Object.entries(wert)) {
      if (!String(wk).startsWith(weekTag + "_") || !v || typeof v !== "object" || !v.schichten) { neu[wk] = v; continue; }
      const schichten = {};
      for (const [sk, sv] of Object.entries(v.schichten)) {
        const r = zeileNachLoeschung(sk, b, p);
        if (r.art === "weg") { zahl.entfernt++; anders = true; continue; }
        let wertNeu = sv;
        if (sv && typeof sv === "object" && sv.schichtKey) {
          const rv = zeileNachLoeschung(sv.schichtKey, b, p);
          // S080-1 / S080-2 — LA CLEF INTERIEURE NOMMAIT LE SUIVANT.
          // Seul « verschoben » etait reecrit. Quand `sv.schichtKey` designe la
          // ligne EFFACEE (« weg »), le souvenir restait, avec une clef qui
          // nomme desormais la personne qui a pris la place — un constat, une
          // confirmation ou un materiel attribues a quelqu'un d'autre. Un
          // souvenir dont le sujet n'existe plus s'en va, exactement comme
          // s'en va celui dont la clef EXTERIEURE est « weg » (l.79).
          if (rv.art === "weg") { zahl.entfernt++; anders = true; continue; }
          if (rv.art === "verschoben") wertNeu = { ...sv, schichtKey: rv.key };
        }
        if (r.art === "verschoben") { zahl.verschoben++; anders = true; }
        schichten[r.key] = wertNeu;
      }
      //  PS-04 (C.aud-plan, 07.11) : la couverture « Ganze Woche » (§3.4)
      //  NOMME des Schichten par la même clé positionnelle : elle suit la même
      //  règle (même correctif que S097-4 pour l'insertion d'un Kasten).
      let gedeckt = v.gedeckt;
      if (gedeckt && typeof gedeckt === "object" && Array.isArray(gedeckt.schluessel)) {
        const liste = [];
        for (const sk of gedeckt.schluessel) {
          const r = zeileNachLoeschung(sk, b, p);
          if (r.art !== "gleich") anders = true;
          if (r.key && !liste.includes(r.key)) liste.push(r.key);
        }
        gedeckt = { ...gedeckt, schluessel: liste };
      }
      neu[wk] = gedeckt === v.gedeckt ? { ...v, schichten } : { ...v, schichten, gedeckt };
    }
    out[name] = neu;
    if (anders) geaendert.push(name);
  }
  return { speicher: out, zahl, geaendert };
}

