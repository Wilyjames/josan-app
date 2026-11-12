// ============================================================
//  PROFILS 1111 · M2.p-gf-f · BANC ROUGE — « seule l'admin change les droits » (Inhaber 27.10.2026).
//  = P019-F7 (supabase/seed.sql:158-163, sans propriétaire). Ce banc ne lit PAS le fichier : il mesure
//  l'EFFET de bout en bout sur une base semée, ce que la fiche ne dit pas encore.
//  VERT attendu : en Geschäftsführung, la section « Alle Rechte » est absente, ou aucune case n'est active,
//                 ou le serveur refuse `rechte_setzen` (et role_permissions ne bouge pas).
//  ROUGE aujourd'hui : la cheffe coche/décoche, `rpc/rechte_setzen` répond 200 et la ligne disparaît de la base.
//  Monde de banc jetable, local, réseau coupé hors 127.0.0.1. Rien n'est écrit dans le dépôt.
//    TZ=UTC BANK_TMP=<tmp> node scripts/profils-1111/gf-f-rechte-seed.rouge.mjs
// ============================================================
import { starten, warten } from "./gf-f-lib.mjs";

// 12.11.2026 · M2.chef-profils-2 — réécriture DÉCLARÉE (règle A …dvpj : un navigateur de banc ne part QUE de vitest).
// Le corps de la sonde est inchangé ; process.exit(c) devient `return { code: c }`. Lancée par
// src/__tests__/profils-1111/<profil>-sondes.rouge.test.js. Code : 0 vert ; 1/3/4/5 rouge ; 2 banc cassé.
export async function lauf() {
  const __fin = (code) => ({ code: code ?? 0 });
  try {
const h = await starten();
const q = async (sql) => (await h.db.query(sql)).rows;
const rot = [];

const schreiber = (await q("select rolle from public.role_permissions where permission='rechte.write' order by 1")).map((r) => r.rolle);
if (schreiber.join(",") !== "administrator") rot.push(`role_permissions.rechte.write = [${schreiber}] — attendu [administrator] (20261028030100 ④)`);

const n_vor = (await q("select count(*)::int n from public.role_permissions"))[0].n;
const c = await h.kontext(1440); const page = await c.newPage();
await h.anmelden(page, "chefin");
await h.menue(page, "stamm"); await warten(4000);

const ziel = await page.evaluate(() => {
  const s = document.querySelector('[data-anker="stammdaten.alle_rechte"]');
  if (!s) return { ohne_sektion: true };
  const b = [...s.querySelectorAll('input[type=checkbox][data-anker^="recht."]')];
  const aktiv = b.filter((x) => !x.disabled);
  if (!aktiv.length) return { gesamt: b.length, aktiv: 0 };
  const x = aktiv.find((y) => y.checked) || aktiv[0];
  x.setAttribute("data-sonde", "1"); x.scrollIntoView({ block: "center" }); x.click();
  return { gesamt: b.length, aktiv: aktiv.length, anker: x.getAttribute("data-anker") };
});
if (ziel.ohne_sektion) { console.log("VERT : la Geschäftsführung ne voit pas « Alle Rechte »"); await h.schluss(); return __fin(0); }
if (!ziel.aktiv) { console.log(`VERT : section vue, 0 case active sur ${ziel.gesamt}`); await h.schluss(); return __fin(0); }
rot.push(`écran Stammdaten en Geschäftsführung : « Alle Rechte » montre ${ziel.aktiv} cases actives sur ${ziel.gesamt}`);

await warten(5000);
const setzen = h.antworten.filter((a) => a.m === "POST" && a.pfad.includes("rpc/rechte_setzen"));
const n_nach = (await q("select count(*)::int n from public.role_permissions"))[0].n;
const recht = ziel.anker.split(".").slice(1, -1).join(".");
const nach = (await q(`select rolle from public.role_permissions where permission='${recht}' order by 1`)).map((r) => r.rolle);
if (setzen.length) rot.push(`clic sur « ${ziel.anker} » : rpc/rechte_setzen → ${setzen.map((a) => a.status).join(",")} (le serveur ne refuse pas une non-admin)`);
if (n_nach !== n_vor) rot.push(`role_permissions a bougé : ${n_vor} → ${n_nach} lignes ; « ${recht} » reste à [${nach}]`);

for (const l of rot) console.log("ROUGE " + l);
await h.schluss();
return __fin(rot.length ? 1 : 0);
  } catch (e) { if (e && e.__sortie != null) return { code: e.__sortie }; throw e; }
  return { code: 0 };
}
