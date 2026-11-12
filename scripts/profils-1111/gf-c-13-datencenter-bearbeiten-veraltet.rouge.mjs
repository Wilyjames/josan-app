// ============================================================
//  PR-gf-c-13 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Datencenter › « ✎ Bearbeiten » (Dokument bearbeiten), deux utilisateurs.
//  ① A (Administrator) ouvre la boîte de la première pièce du monde de banc.
//  ② B (Geschäftsführung) reclasse la pièce : écrit à la base comme le ferait
//     son appareil (`state:datencenter`, dokumente[id].kategorie) — le temps
//     réel du banc est muet et la clé n'est pas relue par l'autre poste.
//  ③ A change le NOM seulement et enregistre.
//  Obtenu : la catégorie d'ouverture de A revient. Attendu : nom de A + catégorie de B.
//  Cause et correction : src/__tests__/profils-1111/gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
// ============================================================
import { starten, warten } from "./gf-c-harnais.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
let h;
try {
  h = await starten();
  const KEY = "state:datencenter";
  const p = await (await h.nutzer("master")).seite();
  await h.menue(p, "Datencenter");
  const knopf = p.locator("button.linkbtn", { hasText: "Bearbeiten" }).first();
  await knopf.waitFor({ timeout: 30000 });
  const id = await knopf.evaluate((b) => { const t = b.parentElement.querySelector("[data-testid^=pruefen-]"); return t ? t.dataset.testid.slice(8) : null; });
  if (!id) throw new Error("id de la pièce introuvable");
  await knopf.click();                                                                            // ①
  const box = p.locator(".modal", { hasText: "Dokument bearbeiten" });
  await box.waitFor({ timeout: 10000 });
  // la catégorie montrée par la boîte de A à l'ouverture (JosanWahl n'est pas un <select> natif : son texte)
  const katA = (await box.locator("label", { hasText: "Kategorie" }).innerText()).replace(/^Kategorie\s*/i, "").trim().slice(0, 40);
  const katB = katA.includes("Tank") ? "rechnung" : "tankbeleg";
  // ② le reclassement de B arrive à la base
  const alt = await h.kv(KEY);
  const S = (alt && alt.value && typeof alt.value === "object") ? alt.value : {};
  const dok = { ...(S.dokumente || {}) }; dok[id] = { ...(dok[id] || {}), kategorie: katB, zugeordnetVon: "chefin" };
  const neu = { ...S, dokumente: dok };
  await h.db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [KEY, JSON.stringify(neu)]);
  // ③
  await box.locator("input.inp").first().fill("Name von A (erfunden)");
  const ab = h.marke();
  await box.getByRole("button", { name: "Speichern" }).click();
  await warten(2500);
  const fin = ((await h.kv(KEY)).value.dokumente || {})[id] || {};
  const n = h.seit(ab, /app_state\?key=eq\.state%3Adatencenter|rpc\//).length;
  console.log(JSON.stringify({ faute: "PR-gf-c-13", kategorie_A_ouverture: katA, kategorie_B: katB, ecritures: n, name_final: fin.name, kategorie_finale: fin.kategorie, attendu: katB, toast_A: await h.toasts(p), hors_127: h.fremd.length }));
  await h.schliessen();
  return __fin(fin.name === "Name von A (erfunden)" && fin.kategorie === katB ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
