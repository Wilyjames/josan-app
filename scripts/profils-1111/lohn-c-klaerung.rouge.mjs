// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe C — Lohn › Klärung — SONDE ROUGE (PR-lohn-c-03, PR-lohn-c-04).
//  ① A ouvre un cas (candidat du plan), « ✔ Entscheidung festhalten » → texte → DOUBLE CLIC « ✔ Speichern ».
//     Attendu : 1 écriture, 1 ligne lohnklaerung_geklaert. (PR-lohn-c-03)
//  ② B, écran périmé (temps réel coupé, voit encore « Klärung erforderlich »), « ✕ Fall verwerfen » + motif.
//     Attendu : refus « déjà geklärt par … » ; la décision de A n'est pas recouverte. (PR-lohn-c-04)
//    TZ=UTC LOHN_C_DIST=<build> node scripts/profils-1111/lohn-c-klaerung.rouge.mjs [--json <fichier>]
//  Code : 0 = vert ; 1 = ① rouge ; 4 = ② rouge ; 5 = les deux ; 2 = banc cassé.
// ============================================================
import { bank, LOHN_A, LOHN_B, vue, segment, knopf, warte, relevé } from "./lohn-c-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const b = await bank({ welt: { ma: 8 } });
try {
  const a = await b.kontext({ email: LOHN_A, name: "A" }); await a.anmelden(); a.page.setDefaultTimeout(7000);
  const B = await b.kontext({ email: LOHN_B, name: "B" }); await B.anmelden(); B.page.setDefaultTimeout(7000);
  await vue(a, "lohnauto"); await segment(a, "Klärung");
  await knopf(a, "Fall anlegen", 0).click(); await a.ruhe(1200, 9000);
  await vue(B, "lohnauto"); await segment(B, "Klärung");
  b.relaisSchalter(false);
  const zaehl = async (akt) => (await b.lesen("select count(*)::int n from public.event_log where aktion = $1", [akt]))[0].n;
  const v0 = (await b.kv("state:lohnklaerung")).version;
  await knopf(a, "✔ Entscheidung festhalten", 0).click(); await warte(400);
  await a.page.locator("textarea.inp").last().fill("Bank Entscheidung");
  await a.page.locator("[data-anker=lohn-klaerung-geklaert]").dblclick(); await a.ruhe(1500, 12000);
  const schreibungen1 = (await b.kv("state:lohnklaerung")).version - v0; const geklaert = await zaehl("lohnklaerung_geklaert");
  await knopf(B, "✕ Fall verwerfen", 0).click(); await warte(400);
  await B.page.locator("textarea.inp").last().fill("Bank verwerfen B");
  await B.page.locator("main button").filter({ hasText: /^Verwerfen$/ }).click(); await B.ruhe(1500, 12000);
  const f = (await b.kv("state:lohnklaerung")).value[0];
  const r1 = schreibungen1 > 1 || geklaert > 1; const r2 = !!(f.verworfen && f.geklaertTs);
  relevé("lohn-c-klaerung", { dblclick_speichern_ecritures: schreibungen1, dblclick_speichern_verlauf: geklaert,
    perime_verwerfen_sur_geklaert: { verworfen: !!f.verworfen, geklaert: !!f.geklaertTs, status: f.status }, hors_local: b.fremd.length,
    verdict: { "PR-lohn-c-03": r1 ? "ROUGE" : "VERT", "PR-lohn-c-04": r2 ? "ROUGE" : "VERT" } });
  console.log(`① double clic Speichern : ${schreibungen1} écriture(s), ${geklaert} ligne(s) geklaert → ${r1 ? "ROUGE" : "VERT"}`);
  console.log(`② B périmé verwirft un cas geklärt : verworfen=${!!f.verworfen} geklärt=${!!f.geklaertTs} → ${r2 ? "ROUGE" : "VERT"}`);
  await b.schluss(); return __fin((r1 ? 1 : 0) + (r2 ? 4 : 0));
} catch (e) { await b.schluss(); console.error("BANC CASSÉ : " + e.message); return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
