// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — mission 3 : chaque chapitre du concept a-t-il au moins une histoire jouable de bout en bout en
//  automatique (relevé releve.mjs : aucune décision qui attend un humain, aucun pas « ohne Halt » seul) ?
//  Usage : node scripts/planspiel-t5-trous-1222/kapitel-pruefen.mjs <releve.json>  → tableau + code de sortie (0 = aucun trou)
// ============================================================
import fs from "node:fs";
import path from "node:path";
const HIER = path.dirname(new URL(import.meta.url).pathname);
const K = JSON.parse(fs.readFileSync(path.join(HIER, "kapitel.json"), "utf8")).kapitel;
const D = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), R = new Map(D.R.map((r) => [r.k, r]));
//  un fait (« dr: ») ne compte que s'il DÉMARRE son Ablauf seul (« allein ») et le joue : s'arrêter à « Der Zwilling erkennt es » n'est pas jouer
const bisEnde = (k) => { const r = R.get(k); return !!r && !r.leer && !r.fehler && r.n > 0 && !(r.wartet || []).length && (!/^dr:/.test(k) || r.allein > 0); };
let trou = 0;
for (const c of K) {
  if (c.methode) { console.log(`${c.nr} ${c.titel} — méthode (rien à jouer)`); continue; }
  const ja = c.spiele.filter(bisEnde), nein = c.spiele.filter((k) => !bisEnde(k));
  if (!ja.length) trou++;
  console.log(`${c.nr} ${c.titel} — ${ja.length ? "OK" : "TROU"} : ${ja.join(", ") || "—"}${nein.length ? ` (s'arrêtent : ${nein.join(", ")})` : ""}`);
}
console.log(`netz : ${JSON.stringify(D.netz)} · histoires : ${D.zahl} · erreurs de page : ${(D.fehler || []).length}`);
console.log(trou ? `TROUS ${trou}` : "AUCUN TROU"); process.exit(trou ? 1 : 0);
