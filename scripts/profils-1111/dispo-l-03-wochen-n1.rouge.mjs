// ============================================================
//  PROFILS-1111 · Einsatzleitung · axe L · FAUTE PR-dispo-l-03 — banc ROUGE voulu (sonde Playwright, banc local).
//
//  Jeu gonflé (--gonfle de dispo-l-lib.mjs : 86 MA, 104 semaines de plan ; taille réelle inconnue).
//  src/data/repositories/planung.js:1303 — `if (!liste.length || liste.length > 60 || DEMO || !istTeamModus()) return einzeln();`
//  Au-delà de 60 semaines demandées, wochenLesen abandonne la lecture groupée (plan_wochen_lesen, 60 max par appel) et
//  relit CHAQUE semaine seule (readWeek → rpc/plan_woche_lesen + copie KV) : N+1 à la connexion.
//  Attendu : des paquets de ≤ 60 semaines par plan_wochen_lesen, aucune lecture semaine par semaine.
//
//    TZ=UTC node scripts/profils-1111/dispo-l-03-wochen-n1.rouge.mjs [--dist <build>]
//  Code 1 = rouge (≥ 10 rpc/plan_woche_lesen à la connexion), 0 = vert. Au petit monde (25 semaines) : 0 appel.
// ============================================================

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
if (!process.argv.includes("--gonfle")) process.argv.push("--gonfle");
const { banc, ouvrir, demarrerEtConnecter } = await import("./dispo-l-lib.mjs");
const b = await banc();
const o = await ouvrir(b, { taille: "1440x900" });
let code = 2;
try {
  await demarrerEtConnecter(o, b);
  const l = o.reqs.filter((x) => x.geste === "connexion");
  const seule = l.filter((x) => x.chemin === "rpc/plan_woche_lesen").length;
  const groupee = l.filter((x) => x.chemin === "rpc/plan_wochen_lesen").length;
  console.log(JSON.stringify({ requetes_connexion: l.length, plan_woche_lesen: seule, plan_wochen_lesen: groupee }));
  code = seule >= 10 ? 1 : 0;
  console.log(code ? `ROUGE : ${seule} semaines relues une par une à la connexion` : "VERT : lecture groupée");
} finally { await o.fermer(); await b.fermer(); }
return __fin(code);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
