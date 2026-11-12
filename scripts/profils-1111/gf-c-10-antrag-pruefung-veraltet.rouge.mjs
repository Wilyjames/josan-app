// ============================================================
//  PR-gf-c-10 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Anträge › Vorschuss, deux décideurs. Le monde de banc n'a pas de demande :
//  la sonde en SÈME une (inventée) dans `state:sonstige_antraege` de la base
//  locale, sans toucher aux fichiers du dépôt.
//  ① A (Administrator) et B (Geschäftsführung) ouvrent Anträge : « beantragt ».
//  ② A refuse avec motif (écrit à la base comme le ferait son appareil ; le
//     temps réel du banc est muet, l'écran de B reste celui d'avant).
//  ③ B clique « 👁 In Prüfung nehmen » (un clic, sans motif).
//  Obtenu : « pruefung », motif effacé. Attendu : refus, « abgelehnt » et son motif.
//  Cause et correction : src/__tests__/profils-1111/gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js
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
  const jetzt = new Date().toISOString();
  const antrag = { id: "an-gfc10", mitarbeiterId: null, name: "P-GFC10-ERFUNDEN", typ: "vorschuss", betrag: 200, schichtRef: null, zielMitarbeiterId: null,
    grund: "Miete (erfunden)", status: "beantragt", kollegeAntwort: null, kollegeAm: null, kollegeGrund: null, dateiId: null, fname: null,
    bearbeitetVon: null, bearbeitungNotiz: null, createdAt: jetzt, updatedAt: jetzt };
  const KEY = "state:sonstige_antraege";
  const alt = await h.kv(KEY);
  const S0 = { ...(alt && alt.value && !Array.isArray(alt.value) ? alt.value : {}), antraege: [...((alt && alt.value && alt.value.antraege) || []), antrag] };
  await h.db.query(`insert into public.app_state (key, value, version) values ($1, $2, 9000)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(S0)]);
  const lies = async () => { const v = await h.kv(KEY); return (v.value.antraege || []).find((a) => a.id === "an-gfc10"); };
  const oeffnen = async (drole) => {
    const p = await (await h.nutzer(drole)).seite();
    await p.evaluate(() => [...document.querySelectorAll(".side button")].find((x) => /^Anträge\d*$/.test(x.innerText.trim().split("\n")[0].trim())).click());   // libellé avec compteur
    const karte = p.locator("[data-anker='antrag.an-gfc10']");
    await karte.waitFor({ timeout: 30000 });
    return { p, karte };
  };
  const A = await oeffnen("master");
  const B = await oeffnen("chefin");
  // ② le refus motivé de A arrive à la base (version +1)
  const v = await h.kv(KEY);
  const S1 = { ...v.value, antraege: v.value.antraege.map((a) => a.id === "an-gfc10" ? { ...a, status: "abgelehnt", bearbeitetVon: "master", bearbeitungNotiz: "zu hoch (erfunden)", updatedAt: new Date().toISOString() } : a) };
  await h.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(S1)]);
  const ab = h.marke();
  await B.karte.getByRole("button", { name: /In Prüfung nehmen/ }).click();                         // ③
  await warten(2500);
  const fin = await lies();
  const n = h.seit(ab, /app_state\?key=eq\.state%3Asonstige_antraege/).length;
  console.log(JSON.stringify({ faute: "PR-gf-c-10", ecritures: n, status_final: fin.status, motif_final: fin.bearbeitungNotiz, attendu: "abgelehnt + motif", toast_B: await h.toasts(B.p), hors_127: h.fremd.length }));
  await h.schliessen();
  void A;
  return __fin(fin.status === "abgelehnt" && fin.bearbeitungNotiz === "zu hoch (erfunden)" ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
