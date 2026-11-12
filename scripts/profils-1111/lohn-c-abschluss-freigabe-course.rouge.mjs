// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe C — PR-lohn-c-02 — SONDE ROUGE.
//  Deux personnes du Lohnbüro, horloge des navigateurs au 02.12.2026 (novembre clôturable).
//  B confirme « Lohn freigeben » (novembre) ; son écriture state:lohnfreigabe est RETENUE avant le
//  serveur (comme une ligne lente). Pendant ce temps A clôt novembre (« Trotzdem schließen » + SCHLIESSEN).
//  Puis l'écriture de B part. Attendu (cahier §12, repository.js « ni libération du salaire » après
//  le mois clos) : AUCUNE Freigabe écrite après la clôture. Obtenu sur 2a8b95bc09 : la Freigabe est écrite.
//    TZ=UTC LOHN_C_DIST=<build> node scripts/profils-1111/lohn-c-abschluss-freigabe-course.rouge.mjs [--json <fichier>]
//  Code : 0 = vert (rien écrit) ; 1 = ROUGE (Freigabe dans le mois clos) ; 2 = banc cassé.
// ============================================================
import { bank, LOHN_A, LOHN_B, photo, ecart, vue, knopf, warte, relevé } from "./lohn-c-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const b = await bank({ welt: { ma: 8 } });
const auf = async (email, name) => { const k = await b.kontext({ email, name }); await k.page.clock.install({ time: new Date("2026-12-02T09:00:00Z") });
  await k.anmelden(); k.page.setDefaultTimeout(8000); await vue(k, "lohnauto");
  await k.page.locator("main button").filter({ hasText: /^‹$/ }).first().click(); await k.ruhe(1000, 9000); return k; };
try {
  const a = await auf(LOHN_A, "A"); const B = await auf(LOHN_B, "B");
  b.relaisSchalter(false);
  const tor = B.porte((e) => e.schreibt && e.key === "state:lohnfreigabe", "vor");
  await knopf(B, "💶 Lohn freigeben", 0).click(); await B.page.waitForSelector(".modal-bg");
  await B.page.locator(".modal-bg button").filter({ hasText: "Lohn freigeben" }).last().click();
  await Promise.race([tor.gesehenP, warte(10000)]);
  if (!tor.n) throw new Error("l'écriture de B n'est pas partie");
  const f0 = await photo(b);
  await a.page.locator("[data-anker=lohn-abschluss-erzwungen]").click(); await a.page.waitForSelector(".modal-bg");
  const ins = a.page.locator(".modal-bg textarea, .modal-bg input:not([type=checkbox])"); const n = await ins.count();
  for (let j = 0; j < n; j++) await ins.nth(j).fill(j === n - 1 ? "SCHLIESSEN" : "Bank erzwungen");
  await a.page.locator(".modal-bg button").last().click(); await a.ruhe(1500, 20000);
  const zu = (await b.kv("state:monatsabschluss"))?.value?.["2026-11"]?.status || null;
  tor.auf(); await B.ruhe(1500, 15000);
  const fr = Object.values((await b.kv("state:lohnfreigabe"))?.value || {}).filter((x) => x.monat === "2026-11" && x.status === "freigegeben").length;
  const d = ecart(f0, await photo(b));
  const rouge = zu === "geschlossen" && fr > 0;
  relevé("lohn-c-abschluss-freigabe-course", { mois_clos_avant_ecriture: zu === "geschlossen", freigaben_ecrites_apres_cloture: fr,
    lohnfreigabe: d.kv["state:lohnfreigabe"] || null, hors_local: b.fremd.length, verdict: rouge ? "ROUGE" : "VERT" });
  console.log(rouge ? `ROUGE : mois ${zu}, ${fr} Freigabe écrite après la clôture` : `VERT : mois ${zu}, ${fr} Freigabe`);
  await b.schluss(); return __fin(rouge ? 1 : 0);
} catch (e) { await b.schluss(); console.error("BANC CASSÉ : " + e.message); return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
