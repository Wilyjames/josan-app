// ============================================================
//  PR-gf-c-09 (M2.p-gf-c, 11.11.2026, passage 2) — SONDE NAVIGATEUR, ROUGE VOULU. PAIE.
//  Lohn › Klärung, deux utilisateurs sur le même cas. Le monde de banc n'a pas
//  de cas : la sonde en SÈME un (inventé, « Antwort erhalten ») dans
//  `state:lohnklaerung` de la base locale, sans toucher aux fichiers du dépôt.
//  ① A (Administrator) et B (Geschäftsführung) ouvrent Lohn › Klärung.
//  ② A décide « geklärt » (écrit à la base comme le ferait son appareil ; le
//     temps réel du banc est muet, l'écran de B reste celui d'avant).
//  ③ B ouvre « Frage an Einsatzleitung », tape, clique « Senden » DEUX fois.
//  Obtenu : le cas décidé retombe en « Frage gesendet ». Attendu : refus, « geklärt ».
//  Cause et correction : src/__tests__/profils-1111/gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js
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
  const KEY = "state:lohnklaerung";
  const jetzt = new Date().toISOString();
  const fall = { id: "kl-gfc09", name: "P-GFC9-ERFUNDEN", monat: "2026-10", schicht: "", grund: "Stunden unklar (erfunden)", nummer: "K-GFC9", frist: "",
    status: "Antwort erhalten", frage: "Wie lange? (erfunden)", frageTs: jetzt, antwort: "8 h (erfunden)", antwortVon: "Einsatzleitung", antwortTs: jetzt,
    entscheidung: null, geklaertVon: null, geklaertTs: null, freigegebenVon: null, freigabeTs: null, von: "Lohn", createdAt: jetzt };
  const alt = await h.kv(KEY);
  const liste = [...((alt && Array.isArray(alt.value)) ? alt.value : []), fall];
  await h.db.query(`insert into public.app_state (key, value, version) values ($1, $2, 9000)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(liste)]);
  const lies = async () => (await h.kv(KEY)).value.find((f) => f.id === "kl-gfc09");
  const oeffnen = async (drole) => {
    const p = await (await h.nutzer(drole)).seite();
    await h.menue(p, "Lohn & Gehalt");
    await p.getByRole("button", { name: /^Lohn \(automatisch\)/ }).first().click({ timeout: 30000 });
    await p.getByRole("button", { name: "Klärung", exact: true }).first().click({ timeout: 30000 });
    const karte = p.locator(".klr-fall", { hasText: "P-GFC9-ERFUNDEN" }).first();
    await karte.waitFor({ timeout: 30000 });
    return { p, karte };
  };
  const A = await oeffnen("master");
  const B = await oeffnen("chefin");
  // ② la décision de A arrive à la base
  const v = await h.kv(KEY);
  const neu = v.value.map((f) => f.id === "kl-gfc09" ? { ...f, status: "geklärt", entscheidung: "8 h bezahlen (erfunden)", geklaertVon: "master", geklaertTs: new Date().toISOString() } : f);
  await h.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(neu)]);
  // ③
  await B.karte.locator("[data-anker=lohn-klaerung-fragen]").click();
  await B.karte.locator("textarea").fill("Noch eine Frage (erfunden)");
  const ab = h.marke();
  await B.karte.getByRole("button", { name: /Senden/ }).evaluate((b) => { b.click(); b.click(); });
  await warten(3000);
  const fin = await lies();
  const n = h.seit(ab, /app_state\?key=eq\.state%3Alohnklaerung/).length;
  console.log(JSON.stringify({ faute: "PR-gf-c-09", ecritures: n, status_final: fin.status, entscheidung_final: fin.entscheidung, attendu: "geklärt", toast_B: await h.toasts(B.p), hors_127: h.fremd.length }));
  await h.schliessen();
  void A;
  return __fin(fin.status === "geklärt" ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e).toString().slice(0, 600)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
