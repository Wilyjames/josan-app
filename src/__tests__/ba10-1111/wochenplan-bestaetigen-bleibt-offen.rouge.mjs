// ============================================================
//  M1.ba-10 (11.11.2026) — BANC .ROUGE : « Wochenplan / Ganze Woche bestätigen »
//  écrit au serveur mais l'écran du Mitarbeiter reste « 2 Schichten warten auf
//  deine Antwort » et chaque Schicht « offen » jusqu'au rechargement — en ligne
//  comme hors ligne. Geste du terrain cité par le propriétaire (« confirmer son planning »).
//
//  Vu au navigateur (build local, banc PGlite, MA 390 px) : Plan › Nächste Woche ›
//  « ✓✓ Ganze Woche bestätigen » → POST state:conf2 + state:conf (201/200) ; 4 s
//  après, l'écran n'a pas bougé ; le geste unitaire « Bestätigen », lui, se voit
//  aussitôt (affichage optimiste R34 · B4 dans `antworten`).
//
//  Cause : src/modules/bestaetigung/hooks.js, `wocheBestaetigen` (l. 112-139) :
//  aucune mise à jour optimiste, contrairement à `antworten` (l. 86-108).
//  Propriétaire : M1.c-antraege (antraege, bestaetigung). Patch dans le message URGENT.
//
//  ROUGE tant que `wocheBestaetigen` n'écrit pas la vue avant d'appeler le magasin.
//     node src/__tests__/ba10-1111/wochenplan-bestaetigen-bleibt-offen.rouge.mjs
// ============================================================
import assert from "node:assert/strict";
import fs from "node:fs";
const s = fs.readFileSync(new URL("../../modules/bestaetigung/hooks.js", import.meta.url), "utf8");
const i = s.indexOf("const wocheBestaetigen = async");
assert.ok(i > 0, "wocheBestaetigen introuvable");
const j = s.indexOf("return {", i);
const koerper = s.slice(i, j);
const optimistisch = koerper.search(/setQueryData\([^)]*optimistischeAntwort|optimistischeAntwort\([^]*?setQueryData|setQueryData\(qk,[^;]*optimistischeAntwort/);
const schreiben = koerper.indexOf("wochenplanBestaetigen(");
assert.ok(optimistisch >= 0 && optimistisch < schreiben,
  "wocheBestaetigen n'affiche pas la confirmation avant d'écrire : l'écran reste « offen » jusqu'au rechargement");
console.log("VERT : « Ganze Woche bestätigen » se voit aussitôt.");
