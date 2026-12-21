#!/usr/bin/env node
// ============================================================
//  ALLUMAGE 1218 — lit un document d'allumage (docs/plan-1217/allumage-pose-*.md) et sort, pour UNE clé, les cinq
//  blocs à coller dans l'éditeur SQL : ① le bloc 0 du document, ② le contrôle avant, ③ l'UPDATE qui allume,
//  ④ le contrôle après, ⑤ le retour.
//  N'EXÉCUTE RIEN : aucune connexion, aucun client SQL importé, aucune écriture de fichier. Sortie texte seulement.
//
//  Comment le document est lu :
//   · le bloc 0 = tous les blocs ```sql de la section « ## 0. … » ;
//   · la section d'une clé = le titre (##/###) qui porte la clé entre accents graves, jusqu'au titre suivant de même
//     niveau ou plus haut. Dans cette section, chaque bloc ```sql prend le libellé en gras (**…**) qui le précède :
//     « avant / après », « avant et après » → les deux ; « avant », « contrôle 0 » → avant ; « après », « journaux » →
//     après ; « retour » → retour ; un autre « contrôle … » → les deux ;
//   · une clé qui n'a pas de section à elle (ligne d'un tableau dont la colonne s'appelle « Clé ») prend les blocs
//     « **Contrôle propre à <n°>** » / « **<n°> — … » de sa section, sinon le bloc 0 avant et après ;
//   · les tableaux d'une section « exclues » / « hors de cette liste » ne donnent AUCUNE clé ;
//   · l'UPDATE est toujours écrit ici (même forme pour toutes les clés) ; le retour est celui du document s'il retire
//     bien la clé, sinon la forme unique `value - '<clé>'`.
//
//  Usage :  node scripts/allumage-1218/allumer.mjs <document.md> <clé>
//           node scripts/allumage-1218/allumer.mjs <document.md> --liste
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SCHLUESSEL = /^[a-z0-9]+(?::[a-z0-9_]+)+$/;
const HEAD = /^(#{2,4})\s+(.*)$/;
const backticks = (s) => [...String(s).matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((k) => SCHLUESSEL.test(k));
const zellen = (zeile) => zeile.trim().replace(/^\||\|$/g, "").split("|").map((z) => z.trim());

/** Découpe le document en sections { ebene, titel, von, bis } (lignes). */
export function abschnitte(zeilen) {
  const out = [];
  zeilen.forEach((z, i) => { const m = HEAD.exec(z); if (m) out.push({ ebene: m[1].length, titel: m[2], von: i }); });
  out.forEach((a, i) => { const n = out.slice(i + 1).find((b) => b.ebene <= a.ebene); a.bis = n ? n.von : zeilen.length; });
  return out;
}

/** Les blocs ```sql d'un intervalle, chacun avec le dernier libellé en gras qui le précède. */
export function sqlBloecke(zeilen, von, bis) {
  const out = []; let label = ""; let i = von;
  while (i < bis) {
    const z = zeilen[i];
    const fett = /^\*\*([^*]+)\*\*/.exec(z.trim());
    if (fett) label = fett[1];
    if (/^```sql\s*$/.test(z.trim())) {
      const start = i + 1; let j = start;
      while (j < bis && !/^```\s*$/.test(zeilen[j].trim())) j++;
      out.push({ label, sql: zeilen.slice(start, j).join("\n"), zeile: start + 1 });
      i = j + 1; continue;
    }
    i++;
  }
  return out;
}

export function art(label) {
  const l = label.toLowerCase();
  if (/avant\s*\/\s*après|avant et après/.test(l)) return "beide";
  if (/retour/.test(l)) return "retour";
  if (/avant|contrôle 0/.test(l)) return "avant";
  if (/après|journaux/.test(l)) return "apres";
  if (/contrôle|controle/.test(l)) return "beide";
  return null;
}

const ausgeschlossen = (titel) => /exclu|hors de cette liste|hors liste/i.test(titel);

/** Toutes les clés du document : titres de section et colonne « Clé » des tableaux (hors sections d'exclusion). */
export function dokumentLesen(text) {
  const zeilen = text.split("\n");
  const abs = abschnitte(zeilen);
  const abschnittVon = (i) => abs.filter((a) => a.von <= i && i < a.bis).sort((x, y) => y.ebene - x.ebene)[0] || null;
  const null0 = abs.find((a) => /^0\.\s/.test(a.titel));
  const block0 = null0 ? sqlBloecke(zeilen, null0.von, null0.bis).map((b) => b.sql) : [];
  const keys = new Map();   // clé → { titelAbschnitt, zeilen: [{ nr, abschnitt, zellen, kopf }] }
  const eintrag = (k) => { if (!keys.has(k)) keys.set(k, { abschnitt: null, zeilen: [] }); return keys.get(k); };
  for (const a of abs) {
    if (ausgeschlossen(a.titel)) continue;
    const k = backticks(a.titel)[0];
    if (k && !eintrag(k).abschnitt) eintrag(k).abschnitt = a;
  }
  for (let i = 0; i < zeilen.length; i++) {
    if (!/^\|/.test(zeilen[i]) || !/^\|[\s|:-]+\|?\s*$/.test(zeilen[i + 1] || "")) continue;
    const kopf = zellen(zeilen[i]);
    const kc = kopf.findIndex((h) => h === "Clé");
    const a = abschnittVon(i);
    let j = i + 2;
    for (; j < zeilen.length && /^\|/.test(zeilen[j]); j++) {
      if (kc < 0 || (a && ausgeschlossen(a.titel)) || abs.some((x) => x.von <= i && i < x.bis && ausgeschlossen(x.titel))) continue;
      const z = zellen(zeilen[j]);
      for (const k of backticks(z[kc] || "")) eintrag(k).zeilen.push({ nr: z[0], abschnitt: a, zellen: z, kopf });
    }
    i = j - 1;
  }
  return { zeilen, abs, block0, keys };
}

const UPDATE = (k) => `-- ALLUMER ${k} — noter l'heure UTC : c'est :T_AN pour le contrôle après\nupdate public.app_config set value = value || jsonb_build_object('${k}', 'an') where key = 'read_from';`;
const RETOUR = (k) => `update public.app_config set value = value - '${k}' where key = 'read_from';`;

/** Les cinq blocs d'une clé. Lève une erreur si la clé n'est pas dans le document. */
export function bloecke(text, k) {
  const d = dokumentLesen(text);
  const e = d.keys.get(k);
  if (!e) throw new Error(`clé absente du document : ${k}`);
  let eigen = [];
  if (e.abschnitt) eigen = sqlBloecke(d.zeilen, e.abschnitt.von, e.abschnitt.bis);
  else {
    // ligne de tableau : blocs « Contrôle propre à <n°> » ou « <n°> — … » dans la section du tableau
    // un libellé « B.10 b » ne vaut que pour la ligne B.10 b ; un libellé général « C.2 » vaut pour C.2 a et C.2 b
    const nrs = [...new Set(e.zeilen.map((z) => z.nr.replace(/\*/g, "").replace(/\s+/g, " ").trim()))].filter(Boolean);
    const labelNr = (l) => { const m = /(?:propre à\s*|^)([A-Z]\.\d+(?: [a-z])?)(?![a-z0-9])/.exec(l.replace(/\s+/g, " ").trim()); return m ? m[1] : null; };
    for (const z of e.zeilen) {
      if (!z.abschnitt) continue;
      for (const b of sqlBloecke(d.zeilen, z.abschnitt.von, z.abschnitt.bis)) {
        const ln = labelNr(b.label);
        if (ln && nrs.some((n) => n === ln || n.replace(/ [a-z]$/, "") === ln)) eigen.push({ ...b, label: "avant et après" });
      }
    }
  }
  eigen = eigen.filter((b, i, l) => l.findIndex((x) => x.zeile === b.zeile) === i);
  const nach = (a) => eigen.filter((b) => { const t = art(b.label); return t === a || (t === "beide" && a !== "retour"); }).map((b) => b.sql);
  const null0 = d.block0.length ? d.block0.join("\n\n") : "-- (le document n'a pas de bloc 0)";
  const ersatz = `-- pas de contrôle propre à cette clé dans le document : relancer le bloc 0 (seule ${k} doit avoir changé)\n${d.block0[0] || ""}`;
  const retourDoc = nach("retour").filter((s) => s.includes(`'${k}'`));
  const fait = [e.abschnitt ? d.zeilen.slice(e.abschnitt.von, e.abschnitt.bis).join("\n") : "", ...e.zeilen.map((z) => z.zellen.join(" | "))].some((t) => /\bFAIT\b/.test(t));
  const prereq = e.zeilen.map((z) => { const p = z.kopf.findIndex((h) => /^Prérequis/.test(h)); return p >= 0 ? z.zellen[p] : null; }).find(Boolean) || null;
  return {
    schluessel: k, fait, prereq,
    null: null0,
    vorher: nach("avant").join("\n\n") || ersatz,
    update: UPDATE(k),
    nachher: nach("apres").join("\n\n") || ersatz,
    retour: retourDoc.length ? retourDoc.join("\n\n") : RETOUR(k),
  };
}

export function text(b, quelle) {
  const kopf = [`-- ============================================================`,
    `-- ALLUMAGE ${b.schluessel}   (lu dans ${quelle} ; rien n'a été exécuté)`];
  if (b.fait) kopf.push(`-- ⚠ LE DOCUMENT DIT « FAIT » POUR CETTE CLÉ : vérifier le bloc 0 avant de rejouer quoi que ce soit.`);
  if (b.prereq) kopf.push(`-- Prérequis (document) : ${b.prereq.replace(/\s+/g, " ")}`);
  kopf.push(`-- ============================================================`);
  return [kopf.join("\n"),
    `-- ① BLOC 0\n${b.null}`,
    `-- ② CONTRÔLE AVANT\n${b.vorher}`,
    `-- ③ UPDATE\n${b.update}`,
    `-- ④ CONTRÔLE APRÈS (remplacer :T_AN par l'heure de ③)\n${b.nachher}`,
    `-- ⑤ RETOUR (seulement si un contrôle échoue)\n${b.retour}`].join("\n\n") + "\n";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [doc, k] = process.argv.slice(2);
  if (!doc || !k) { console.error("usage : node scripts/allumage-1218/allumer.mjs <document.md> <clé> | --liste"); process.exit(2); }
  const t = fs.readFileSync(doc, "utf8");
  if (k === "--liste") { for (const s of dokumentLesen(t).keys.keys()) console.log(s); process.exit(0); }
  try { process.stdout.write(text(bloecke(t, k), doc)); } catch (e) { console.error(e.message); process.exit(1); }
}
