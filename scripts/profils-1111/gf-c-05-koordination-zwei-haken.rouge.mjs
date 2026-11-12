// ============================================================
//  PR-gf-c-05 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Koordination › Alle Aufgaben, la checklist d'une tâche, deux onglets de la
//  Geschäftsführung. Le monde de banc n'a pas cette tâche : la sonde en SÈME une
//  (inventée, deux Unteraufgaben) dans `state:koordination` de la base locale,
//  sans toucher aux fichiers du dépôt.
//  ① Onglet 1 et onglet 2 ouvrent la liste : « Eins » et « Zwei » non cochées.
//  ② Onglet 1 coche « Eins ». ③ Onglet 2 (écran d'avant) coche « Zwei ».
//  Obtenu : « Eins » décochée par l'onglet 2. Attendu : les deux cochées.
//  Cause et correction : src/__tests__/profils-1111/gf-c-05-koordination-unteraufgaben-liste.rouge.test.js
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
  const KEY = "state:koordination";
  const jetzt = new Date().toISOString();
  const todo = { id: "ko-gfc05", titel: "Aufgabe GFC5 (erfunden)", beschreibung: null, prioritaet: "wichtig", deadline: null, status: "offen", quelle: "selbst",
    besitzerRolle: "chefin", besitzerId: null, besitzerName: null, mitwirkende: [],
    unteraufgaben: [{ id: "u-eins", titel: "Eins (erfunden)", erledigt: false }, { id: "u-zwei", titel: "Zwei (erfunden)", erledigt: false }],
    anhaenge: [], createdAt: jetzt, updatedAt: jetzt };
  const alt = await h.kv(KEY);
  const S0 = { ...((alt && alt.value) || {}) }; S0.todos = [...(S0.todos || []), todo];
  await h.db.query(`insert into public.app_state (key, value, version) values ($1, $2, 9000)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(S0)]);
  const lies = async () => ((await h.kv(KEY)).value.todos || []).find((t) => t.id === "ko-gfc05");
  const gf = await h.nutzer("chefin");
  const oeffnen = async () => {
    const p = await gf.seite();
    await h.menue(p, "Alle Aufgaben");
    const eins = p.locator("label.taa-chk", { hasText: "Eins (erfunden)" }).first();
    await eins.waitFor({ timeout: 30000 });
    return { p, eins, zwei: p.locator("label.taa-chk", { hasText: "Zwei (erfunden)" }).first() };
  };
  const T1 = await oeffnen();
  const T2 = await oeffnen();
  await T1.eins.locator("input").click();                                                         // ②
  for (let i = 0; i < 40 && !((await lies()).unteraufgaben.find((u) => u.id === "u-eins") || {}).erledigt; i++) await warten(100);
  if (!((await lies()).unteraufgaben.find((u) => u.id === "u-eins") || {}).erledigt) throw new Error("la coche de l'onglet 1 n'est pas arrivée");
  const ab = h.marke();
  await T2.zwei.locator("input").click();                                                         // ③
  await warten(2500);
  const fin = (await lies()).unteraufgaben;
  const zustand = Object.fromEntries(fin.map((u) => [u.id, !!u.erledigt]));
  const n = h.seit(ab, /app_state\?key=eq\.state%3Akoordination|rpc\//).length;
  console.log(JSON.stringify({ faute: "PR-gf-c-05", ecritures_onglet2: n, coches_finales: zustand, attendu: { "u-eins": true, "u-zwei": true }, toast_T2: await h.toasts(T2.p), hors_127: h.fremd.length }));
  await h.schliessen();
  return __fin(zustand["u-eins"] && zustand["u-zwei"] ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
