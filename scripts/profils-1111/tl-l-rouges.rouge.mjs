// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — BANC ROUGE de PR-tl-l-02 et PR-tl-l-03 (M2.p-tl-l).
//    TZ=UTC node scripts/profils-1111/tl-l-rouges.rouge.mjs [--nur 02|03] [--dist <build>]
//  Build de prod local, petit monde de banc, compte Teamleiter, réseau fermé hors 127.0.0.1,
//  sans délai réseau (--rtt 0 par défaut). COMPTE des requêtes, aucune borne de temps.
//  Code 1 tant qu'une faute est là, 0 quand les deux sont corrigées.
//
//  PR-tl-l-03 : à la connexion, la tête de `state:dokumente`
//    (GET app_state?select=version,updated_at&key=eq.state:dokumente) part plusieurs fois
//    (5 sur la candidate du train 30) ; attendu : 1 (une lecture en vol se partage).
//  PR-tl-l-02 : Kommunikation › Team ouvert une 2e fois quelques secondes après la 1re :
//    18 portes `rpc/*` relues (19 requêtes) ; attendu : ≤ 3 (ce qui n'a pas changé n'est pas relu ;
//    le temps réel et le relevé de 2 min apportent le neuf).
// ============================================================
import { bancStarten, arg, vorlauf, anmelden, vueOeffnen } from "./tl-l-banc.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const NUR = arg("nur", "");
const b = await bancStarten({ rtt: Number(arg("rtt", 0)), bw: 1e12, log: () => {} });
await vorlauf(b);
const k = await b.kontext({ breite: 1440, hoehe: 900 });
await k.page.goto(b.APP); await k.page.waitForSelector("input[type=email]");
const i0 = b.appels.length;
await anmelden(k.page); await b.ruhe(k.page, { still: 1500, max: 60000 });
let rot = 0;
if (!NUR || NUR === "03") {
  const n = b.appels.slice(i0).filter((a) => a.m === "GET" && a.pfad === "rest:app_state" && /select=version%2Cupdated_at&key=eq\.state%3Adokumente/.test(a.suche)).length;
  const ok = n <= 1; if (!ok) rot++;
  console.log(`${ok ? "VERT" : "ROUGE"} PR-tl-l-03 : tête de state:dokumente lue ${n} fois à la connexion (attendu ≤ 1)`);
}
if (!NUR || NUR === "02") {
  await vueOeffnen(b, k.page, "showroom");
  await vueOeffnen(b, k.page, "lage");
  const g = await vueOeffnen(b, k.page, "showroom");
  const pfad = await k.page.evaluate(() => location.pathname);
  const rpc = g ? g.appels.filter((a) => a.pfad.startsWith("rest:rpc/")).map((a) => a.pfad.slice(9)) : [];
  const ok = !!g && pfad.startsWith("/showroom") && g.appels.length <= 3; if (!ok) rot++;
  console.log(`${ok ? "VERT" : "ROUGE"} PR-tl-l-02 : Team rouvert (${pfad}) → ${g ? g.appels.length : "?"} requêtes dont ${rpc.length} rpc (attendu ≤ 3) : ${rpc.join(", ")}`);
}
await b.schliessen();
return __fin(rot ? 1 : 0);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
