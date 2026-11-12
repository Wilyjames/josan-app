// ============================================================
//  PR-gf-c-01 (M2.p-gf-c, 11.11.2026) — SONDE NAVIGATEUR, ROUGE VOULU.
//  Stammdaten › Baustellen-Adressen, deux utilisateurs sur la même ligne.
//
//  ① Administrator (A) tape « Speyer » dans Ort du chantier X (enregistré).
//  ② Geschäftsführung (B), chargée après, corrige Ort de X en « Mainz » (enregistré).
//  ③ A enregistre une AUTRE ligne (Y) : sa mutation relit le magasin, son état
//     connaît maintenant « Mainz » — mais son champ X, non contrôlé
//     (`defaultValue`) et déjà touché, montre toujours « Speyer ».
//  ④ A clique dans la ligne X et en ressort SANS RIEN TAPER.
//  Obtenu : 1 écriture app:stammdaten, X.ort redevient « Speyer » ; la
//  correction de B a disparu, sans message. Attendu : 0 écriture, « Mainz ».
//
//  Cause : src/modules/stammdaten/BaustellenAdressenPanel.jsx:82-84 (`beimVerlassen`
//  relit les 4 champs du DOM et les compare à l'état FRAIS : un DOM périmé « diffère »,
//  donc il est écrit) et :104 (`defaultValue`, jamais re-semé).
//  À verdir : n'écrire que si la valeur du champ diffère de celle qu'il avait AU FOCUS
//  (onFocus : mémoriser les 4 valeurs de la ligne ; onBlur : ne rien faire si elles sont
//  égales), et re-semer la ligne hors focus (key = nom + texte du magasin).
//
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.   node scripts/profils-1111/gf-c-01-baustellen-adresse-veraltet.rouge.mjs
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
  const A = await (await h.nutzer("master")).seite();
  const panel = async (p) => { await h.menue(p, "Verwaltung & System"); await p.getByRole("button", { name: "Baustellen-Adressen", exact: true }).first().click(); await p.waitForSelector("[data-anker='baustellen-adressen.panel'] tbody tr"); };
  const feld = (p, zeile, f) => p.locator(`input[aria-label^="${zeile} · "][data-feld="${f}"]`);
  const ort = async (zeile) => { const v = await h.kv("app:stammdaten"); return ((v.value.baustellenAdrFelder || {})[zeile] || {}).ort || ""; };
  const bisOrt = async (zeile, wert) => { for (let i = 0; i < 60; i++) { if (await ort(zeile) === wert) return; await warten(100); } throw new Error(`Ort ${zeile} wurde nie « ${wert} »`); };
  const setze = async (p, zeile, f, wert) => { await feld(p, zeile, f).click(); await feld(p, zeile, f).fill(wert); await p.evaluate(() => document.activeElement.blur()); await bisOrt(zeile, wert); };
  await panel(A);
  const namen = await A.evaluate(() => [...document.querySelectorAll("[data-anker='baustellen-adressen.panel'] tbody tr td:first-child")].map((t) => t.innerText.trim()));
  const [X, Y] = namen;
  await setze(A, X, "ort", "Speyer");                       // ①
  const B = await (await h.nutzer("chefin")).seite(); await panel(B);
  await setze(B, X, "ort", "Mainz");                        // ②
  await setze(A, Y, "ort", "Worms");                        // ③
  const ab = h.marke();
  await feld(A, X, "strasse").click();                      // ④ aucun caractère tapé
  await A.evaluate(() => document.activeElement.blur());
  await warten(1500);                                       // laisse partir une écriture éventuelle (la mesure est sa PRÉSENCE)
  const n = h.seit(ab, /app_state\?key=eq\.app%3Astammdaten/).length;
  const fin = await ort(X);
  console.log(JSON.stringify({ faute: "PR-gf-c-01", ecritures_pour_0_frappe: n, ort_final: fin, attendu: "Mainz", hors_127: h.fremd.length }));
  await h.schliessen();
  return __fin(n === 0 && fin === "Mainz" ? 0 : 1);
} catch (e) { console.error("BANK KAPUTT: " + (e && e.stack || e)); try { await h.schliessen(); } catch { /* */ } return __fin(2); }
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
