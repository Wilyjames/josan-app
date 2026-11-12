// ============================================================
//  PR-gf-c-06 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Projekte › un projet › SOLL › « Anforderungen der Maßnahme (frei) », deux utilisateurs.
//  Le monde de banc n'a pas de projet : cette sonde en SÈME un (inventé) dans
//  `state:projekte` de la base locale, sans toucher aux fichiers du dépôt.
//  ① A (Administrator) et B (Geschäftsführung) ouvrent le même projet (« alt »).
//  ② B écrit « neu von B » et sort du champ (enregistré).
//  ③ A clique dans le champ et en ressort SANS RIEN TAPER.
//  Obtenu : 1 écriture, « alt » revient. Attendu : 0 écriture, « neu von B ».
//  Cause et correction : voir src/__tests__/profils-1111/gf-c-06-projekte-soll-blur-veraltet.rouge.test.js
//  (ProjekteBereich.jsx:846, :849).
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
  const projekt = { id: "p-gfc6", titel: "Maßnahme GFC6 (erfunden)", kunde: "Kunde (erfunden)", pnr: "P-GFC6", status: "aktiv", anforderungen: "alt",
    angelegt: new Date().toISOString(), geaendert: new Date().toISOString() };
  await h.db.query(`insert into public.app_state (key, value, version) values ('state:projekte', $1, 9000)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify([projekt])]);
  const lies = async () => { const v = await h.kv("state:projekte"); return (v.value.find((p) => p.id === "p-gfc6") || {}).anforderungen; };
  const oeffnen = async (drole) => {
    const p = await (await h.nutzer(drole)).seite();
    await h.menue(p, "Projekte");
    await p.getByText("Maßnahme GFC6 (erfunden)").first().click();
    const feld = p.locator("label:has-text('Anforderungen der Maßnahme') input");
    await feld.waitFor({ timeout: 30000 });
    return { p, feld };
  };
  const A = await oeffnen("master");
  const B = await oeffnen("chefin");
  if (await A.feld.inputValue() !== "alt") throw new Error("A ne voit pas « alt » : " + await A.feld.inputValue());
  await B.feld.click(); await B.feld.fill("neu von B"); await B.p.evaluate(() => document.activeElement.blur());   // ②
  for (let i = 0; i < 60 && await lies() !== "neu von B"; i++) await warten(100);
  if (await lies() !== "neu von B") throw new Error("la saisie de B n'est pas arrivée au serveur");
  const ab = h.marke();
  await A.feld.click(); await A.p.evaluate(() => document.activeElement.blur());                                    // ③ aucune frappe
  await warten(1500);
  const n = h.seit(ab, /app_state\?key=eq\.state%3Aprojekte/).length;
  const fin = await lies();
  console.log(JSON.stringify({ faute: "PR-gf-c-06", ecritures_pour_0_frappe: n, anforderungen_final: fin, attendu: "neu von B", hors_127: h.fremd.length }));
  await h.schliessen();
  return __fin(n === 0 && fin === "neu von B" ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
