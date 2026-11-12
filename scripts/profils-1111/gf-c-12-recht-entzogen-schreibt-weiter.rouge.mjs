// ============================================================
//  PR-gf-c-12 (M2.p-gf-c, 11.11.2026) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Droit retiré pendant que l'utilisatrice visée est connectée.
//  La Geschäftsführung a Stammdaten › Baustellen-Adressen ouvert. L'Administrator
//  lui retire « Baustellen-Adressen bearbeiten » (ici : la ligne de
//  role_permissions est retirée dans le monde de banc, comme le fait rechte_setzen).
//  Son écran, resté ouvert, écrit une adresse.
//  Obtenu : PATCH app:stammdaten 200, l'adresse est changée au serveur, aucun message.
//  Après rechargement, le même écran dit « 🔒 Nur lesen — das Recht … fehlt » et
//  verrouille le champ : l'écran et le serveur ne jugent pas pareil.
//  Attendu : le serveur refuse l'écriture de `baustellenAdr` / `baustellenAdrFelder`
//  à qui n'a plus le droit (403 lisible), l'écran le dit.
//
//  Cause (lecture) : supabase/migrations/20261031146100_k1_baustellen_adresse_recht.sql:61-65 —
//  la Feldgruppe `baustellen_adresse` s'ouvre par ses `bereiche` (plan, verwaltung,
//  stammdaten_import) OU par le droit (`oeffnet = true`) : qui écrit le plan écrit
//  l'adresse, droit retiré ou non. L'écran, lui, n'écoute que le droit
//  (src/modules/stammdaten/baustellenAdressen.js:23-24, `hatRecht(BAUSTELLEN_ADRESSE_RECHT, drole)`).
//  À trancher par le propriétaire serveur (M2.s-droits) : ou bien la Feldgruppe n'a QUE le
//  droit (migration neuve : `bereiche = '{}'`), ou bien l'écran dit la règle du serveur.
//  Limite du banc : le WebSocket est muet, donc on ne mesure pas si le temps réel
//  aurait verrouillé l'écran à temps ; on mesure ce que le SERVEUR accepte.
//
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
  const B = await (await h.nutzer("chefin")).seite();
  await h.menue(B, "Verwaltung & System"); await B.getByRole("button", { name: "Baustellen-Adressen", exact: true }).first().click();
  await B.waitForSelector("[data-anker='baustellen-adressen.panel'] tbody tr");
  const X = await B.evaluate(() => document.querySelector("[data-anker='baustellen-adressen.panel'] tbody tr td").innerText.trim());
  const weg = await h.db.query("delete from public.role_permissions where permission = 'baustellen.adresse_bearbeiten' and rolle = 'geschaeftsfuehrung'");
  const ab = h.marke();
  const feld = B.locator(`input[aria-label^="${X} · "][data-feld="plz"]`);
  await feld.click(); await feld.fill("69168"); await B.evaluate(() => document.activeElement.blur());
  let s = [];
  for (let i = 0; i < 50 && !s.length; i++) { await warten(100); s = h.seit(ab, /app_state\?key=eq\.app%3Astammdaten/).filter((x) => x.status != null); }
  const v = await h.kv("app:stammdaten");
  const text = v.value.baustellenAdr[X] || "";
  console.log(JSON.stringify({ faute: "PR-gf-c-12", droit_retire: weg.affectedRows, ecriture: s.map((x) => x.status), adresse_serveur: text, toast: await h.toasts(B), hors_127: h.fremd.length }));
  await h.schliessen();
  return __fin(/69168/.test(text) ? 1 : 0);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
