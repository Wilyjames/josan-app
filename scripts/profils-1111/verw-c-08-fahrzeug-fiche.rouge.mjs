// ============================================================
//  PR-verw-c-08 (M2.p-verw-c, 11.11.2026) — SONDE NAVIGATEUR, ROUGE VOULU (+ témoin double clic, vert).
//  Fuhrpark › Fahrzeugliste, vrai build, monde de banc, réseau coupé hors 127.0.0.1.
//
//  Témoin (vert attendu) : « ＋ Fahrzeug hinzufügen », réponse du serveur freinée de 1,5 s, DEUX clics
//  sur « Fahrzeug speichern » → 1 seul véhicule.
//  Faute : ① A (Fuhrpark) ouvre ✎ la fiche. ② B (second poste, même rôle) ouvre ✎, pose TÜV 2028-12-01, enregistre.
//  ③ A tape seulement une Notiz et enregistre. Obtenu : TÜV vide de nouveau, toast « ✓ Fahrzeug gespeichert ».
//  Cause et correction : voir src/__tests__/profils-1111/verw-c-08-fahrzeug-fiche-letzter-gewinnt.rouge.test.js.
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.   TZ=UTC node scripts/profils-1111/verw-c-08-fahrzeug-fiche.rouge.mjs
// ============================================================
import fs from "node:fs";
import { starten, warten } from "./verw-c-harnais.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
let h;
try {
  h = await starten();
  const fz = async () => { const v = await h.kv("state:fuhrpark"); return (v && v.value && v.value.fahrzeuge) || []; };
  const bis = async (fn, was) => { for (let i = 0; i < 80; i++) { if (await fn()) return; await warten(100); } throw new Error("nie: " + was); };
  const liste = async (p) => { await h.menue(p, "Fuhrpark"); await p.locator("main button", { hasText: "Fahrzeugliste" }).first().click(); await p.getByText(/FUHRPARK — FAHRZEUGE/).waitFor(); };
  const A = await (await h.nutzer("fuhrpark")).seite();
  await liste(A);
  // --- témoin : double clic pendant l'envoi
  await A.getByRole("button", { name: /Fahrzeug hinzufügen/ }).click();
  await A.getByPlaceholder("GG-JS 123").fill("GG-VC 108");
  const los = h.bremse(/(POST|PATCH) .*app_state/, 1500);
  const knopf = A.getByRole("button", { name: "Fahrzeug speichern", exact: true });
  await knopf.click(); await knopf.click({ force: true, timeout: 1000 }).catch(() => {});
  await A.keyboard.press("Enter").catch(() => {});
  await bis(async () => (await fz()).length >= 1, "Fahrzeug angelegt"); await warten(2500); los();
  const nachDoppelklick = (await fz()).length;
  const id = (await fz())[0].id;
  // --- faute : deux postes sur la même fiche
  const B = await (await h.nutzer("fuhrpark")).seite();
  await liste(B);
  const oeffnen = async (p) => { await p.locator("[data-anker='fp.fahrzeug-bearbeiten']").first().click(); await p.getByRole("button", { name: "Fahrzeug speichern", exact: true }).waitFor(); };
  await A.reload({ waitUntil: "domcontentloaded" }); await A.waitForSelector(".side button", { state: "attached" }); await liste(A);
  for (const [n, p] of [["A", A], ["B", B]]) await p.waitForSelector("[data-anker='fp.fahrzeug-bearbeiten']", { timeout: 15000 }).catch(async () => { throw new Error(n + " sieht das Fahrzeug nicht: " + (await p.evaluate(() => document.querySelector("main").innerText.slice(-700))).replace(/\n+/g, " | ") + " // kv=" + JSON.stringify(await fz()).slice(0, 300)); });
  await oeffnen(A);                                                                    // ①
  await oeffnen(B);                                                                    // ②
  await B.locator("input[type=date]").first().fill("2028-12-01");
  await B.getByRole("button", { name: "Fahrzeug speichern", exact: true }).click();
  await bis(async () => ((await fz()).find((f) => f.id === id) || {}).tuevBis === "2028-12-01", "TÜV von B gespeichert");
  await A.locator("textarea").first().fill("Winterreifen im Lager");                    // ③
  await A.getByRole("button", { name: "Fahrzeug speichern", exact: true }).click();
  await bis(async () => ((await fz()).find((f) => f.id === id) || {}).notiz === "Winterreifen im Lager" || /geändert|neu öffnen/i.test(await h.toasts(A)), "Antwort an A");
  const ende = (await fz()).find((f) => f.id === id);
  const mesure = { faute: "PR-verw-c-08", ecran: "Fuhrpark › Fahrzeugliste", double_clic_vehicules: nachDoppelklick, tuev_final: ende.tuevBis || null, tuev_attendu: "2028-12-01",
    toast_A: (await h.toasts(A)).slice(0, 80), hors_127: h.fremd.length };
  console.log(JSON.stringify(mesure));
  if (process.argv.includes("--mesure")) fs.writeFileSync("docs/PROFILS-1111/mesures/verw-c-08-fahrzeug-fiche.json", JSON.stringify(mesure, null, 1) + "\n");
  await h.schliessen();
  return __fin(nachDoppelklick === 1 && ende.tuevBis === "2028-12-01" ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + ((e && e.stack) || e)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
