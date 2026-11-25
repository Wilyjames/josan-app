// ============================================================
//  TAGESBERICHT · A10e — L'ÉTAT DES TROIS FICHIERS DU JETON (App.jsx, enteteModell.js, AuthGate.jsx).
//  Pas un banc : l'aide commune de app-kopplung.test.js (①–④ter) et de erfassungs-stand.test.jsx (⑤).
//
//  Deux états seulement sont admis :
//   · « offen »   : rien n'est posé — chaque « avant » d'A10 est à sa ligne ; la base d'hier = le fichier vivant ;
//   · « gesetzt » : A10 PUIS A12 posés (jeton M8.ctrl, 38c00245e8) — la base d'hier se RECONSTRUIT en défaisant
//                   A12 puis A10 (chaque « après » doit être à sa ligne MOT POUR MOT, puis remplacé par son « avant »),
//                   et le fichier vivant doit être EXACTEMENT base + A10 + A12 (mêmes octets).
//  Dans les deux états : le nombre de lignes (awk 'END{print NR}') et l'empreinte sha256 de la base d'hier sont
//  épinglés (bases de 34f37f969b, la veille du jeton) — une ligne changée HORS du patch rougit ici.
//  Tout autre état (posé à moitié, A10 sans A12, un fichier posé et pas l'autre, une ligne changée ailleurs) :
//  `fehler` le dit en clair, et les bancs le rendent rouge.
// ============================================================
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const lies = (...t) => fs.readFileSync(path.join(ROOT, ...t), "utf8");

/** Les trois fichiers : chemin, titre de leurs blocs dans les docs, lignes (awk NR) et sha256 de la base d'hier. */
export const DATEIEN = Object.freeze({
  app: { pfad: "src/legacy/App.jsx", titel: "Ligne", nr: 22520, basisSha256: "fad5067e527573c84767991fc95df96ba0c4140c1009d3ff0ae77070b67889ea" },
  entete: { pfad: "src/modules/gemeinsam/enteteModell.js", titel: "enteteModell.js · ligne", nr: 58, basisSha256: "3d740630810a1208e40336bd41ba70ca31715740654881a7491c88d2fd44ac8b" },
  gate: { pfad: "src/AuthGate.jsx", titel: "AuthGate.jsx · ligne", nr: 1247, basisSha256: "9ddc93c229dff56030392405f6467e224f0232321396a512826e59b85a934fa3" },
});
/** Les lignes que chaque patch nomme, par fichier (la forme des docs, épinglée). */
export const GENANNT = Object.freeze({
  A10: { app: [717, 4037, 4041, 6127], entete: [25], gate: [54, 921] },
  A12: { app: [717, 4037, 6127], entete: [25], gate: [] },
});

/** awk 'END{print NR}' : une dernière ligne sans saut compte aussi. */
export const awkNR = (t) => (t === "" ? 0 : t.split("\n").length - (t.endsWith("\n") ? 1 : 0));
const sha256 = (t) => crypto.createHash("sha256").update(t, "utf8").digest("hex");
const TITEL = { Ligne: "app", "enteteModell.js · ligne": "entete", "AuthGate.jsx · ligne": "gate" };

/** Les blocs d'un doc de patch : { datei, n, vorher, nachher } dans l'ordre du doc. */
export function bloeckeAus(doc) {
  const re = /^## (Ligne|enteteModell\.js · ligne|AuthGate\.jsx · ligne) (\d+)\n[\s\S]*?#### avant\n\n~~~~text\n([\s\S]*?)\n~~~~\n\n#### après\n\n~~~~text\n([\s\S]*?)\n~~~~/gm;
  return [...doc.matchAll(re)].map((m) => ({ datei: TITEL[m[1]], n: Number(m[2]), vorher: m[3], nachher: m[4] }));
}
/** Remplacer des lignes (une pour une), en exigeant l'état d'arrivée de chacune : rend { zeilen, fehler }. */
function ersetzen(zeilen, bloecke, von, nach, wer, pfad) {
  const w = zeilen.slice();
  const fehler = [];
  for (const b of bloecke) {
    if (w[b.n - 1] !== b[von]) fehler.push(`${pfad}:${b.n} n'est pas l'« ${von === "vorher" ? "avant" : "après"} » ${wer} mot pour mot`);
    else w[b.n - 1] = b[nach];
  }
  return { zeilen: w, fehler };
}

/** L'état des trois fichiers, la base d'hier reconstruite, et la liste des fehler (vide = un des deux états admis). */
export function patchStand() {
  const A10 = bloeckeAus(lies("docs", "tagesbericht", "A10-APP-PATCH.md"));
  const A12 = bloeckeAus(lies("docs", "tagesbericht", "A12-APP-PATCH.md"));
  const fehler = [];
  for (const [wer, B, doc] of [["A10", A10, "A10-APP-PATCH.md"], ["A12", A12, "A12-APP-PATCH.md"]]) {
    const avant = (lies("docs", "tagesbericht", doc).match(/^#### avant$/gm) || []).length;
    if (avant !== B.length) fehler.push(`${doc} : ${avant} « avant » pour ${B.length} blocs lus — un bloc mal formé`);
    for (const id of Object.keys(DATEIEN)) {
      const n = B.filter((b) => b.datei === id).map((b) => b.n);
      if (JSON.stringify(n) !== JSON.stringify(GENANNT[wer][id])) fehler.push(`${doc} : lignes de ${DATEIEN[id].pfad} ${JSON.stringify(n)} au lieu de ${JSON.stringify(GENANNT[wer][id])}`);
    }
  }
  for (const b of A12) {
    const a = A10.find((x) => x.datei === b.datei && x.n === b.n);
    if (!a || a.nachher !== b.vorher) fehler.push(`A12 ${DATEIEN[b.datei].pfad}:${b.n} : l'« avant » n'est pas l'« après » d'A10 mot pour mot`);
  }
  const dateien = {};
  for (const [id, d] of Object.entries(DATEIEN)) {
    const live = lies(...d.pfad.split("/"));
    const liveZeilen = live.split("\n");
    const a10 = A10.filter((b) => b.datei === id), a12 = A12.filter((b) => b.datei === id);
    const nr = awkNR(live);
    if (nr !== d.nr) fehler.push(`${d.pfad} : ${nr} lignes (awk NR) au lieu de ${d.nr} — une insertion ou un retrait, pas un remplacement`);
    let zustand, basisZeilen = null;
    const wie = (z, n) => {   // ce qu'est une ligne nommée, pour le message
      const v10 = a10.find((b) => b.n === n), v12 = a12.find((b) => b.n === n);
      if (v10 && z === v10.vorher) return "avant d'A10";
      if (v12 && z === v12.nachher) return "après d'A12";
      if (v10 && z === v10.nachher) return v12 ? "après d'A10 (A12 non posé)" : "après d'A10";
      return "AUCUN des textes du patch";
    };
    if (a10.every((b) => liveZeilen[b.n - 1] === b.vorher)) { zustand = "offen"; basisZeilen = liveZeilen.slice(); }
    else {
      const r12 = ersetzen(liveZeilen, [...a12].reverse(), "nachher", "vorher", "d'A12", d.pfad);
      const r10 = ersetzen(r12.zeilen, [...a10].reverse(), "nachher", "vorher", "d'A10", d.pfad);
      if (!r12.fehler.length && !r10.fehler.length) { zustand = "gesetzt"; basisZeilen = r10.zeilen; }
      else {
        zustand = "anders";
        const n = [...new Set([...a10, ...a12].map((b) => b.n))].sort((x, y) => x - y);
        fehler.push(`${d.pfad} : ni « offen » ni « gesetzt » (A10 puis A12) — ${n.map((k) => `l.${k} = ${wie(liveZeilen[k - 1], k)}`).join(" ; ")}`);
      }
    }
    const basis = basisZeilen ? basisZeilen.join("\n") : null;
    if (basis !== null && sha256(basis) !== d.basisSha256)
      fehler.push(`${d.pfad} : la base d'hier reconstruite a l'empreinte ${sha256(basis)} au lieu de ${d.basisSha256} — une ligne a changé HORS des lignes du patch ; la relire, puis réépingler DATEIEN dans _patchStand.js en disant pourquoi`);
    if (zustand === "gesetzt") {
      // aller : base + A10 + A12 = le fichier vivant, aux octets près ; seules les lignes nommées diffèrent
      const h10 = ersetzen(basisZeilen, a10, "vorher", "nachher", "d'A10", d.pfad);
      const h12 = ersetzen(h10.zeilen, a12, "vorher", "nachher", "d'A12", d.pfad);
      fehler.push(...h10.fehler, ...h12.fehler);
      if (h12.zeilen.join("\n") !== live) fehler.push(`${d.pfad} : base + A10 + A12 n'est pas le fichier vivant aux octets près`);
      const diff = basisZeilen.map((z, i) => (z === liveZeilen[i] ? null : i + 1)).filter(Boolean);
      const soll = [...new Set([...a10, ...a12].map((b) => b.n))].sort((x, y) => x - y);
      if (basisZeilen.length !== liveZeilen.length || JSON.stringify(diff) !== JSON.stringify(soll))
        fehler.push(`${d.pfad} : base et fichier vivant diffèrent aux lignes ${JSON.stringify(diff)} au lieu de ${JSON.stringify(soll)}`);
    }
    dateien[id] = { pfad: d.pfad, live, liveZeilen, basis: basis ?? live, basisZeilen: basisZeilen ?? liveZeilen, zustand, a10, a12 };
  }
  const zustaende = [...new Set(Object.values(dateien).map((x) => x.zustand))];
  if (zustaende.length !== 1) fehler.push(`état PARTIEL : ${Object.values(dateien).map((x) => `${x.pfad} = ${x.zustand}`).join(", ")} — les trois fichiers se posent ensemble (A10 puis A12) ou pas du tout`);
  const zustand = zustaende.length === 1 && zustaende[0] !== "anders" ? zustaende[0] : "anders";
  return { zustand, fehler, A10, A12, dateien };
}
