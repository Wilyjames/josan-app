// C2-ROLLEN16 · 23.12.2026 — pour chaque clé de la matrice d'écriture : l'écran (schreiben.<bereich>) dit oui, le serveur (app_state_schreibbar) dit non.
//  BANK_TMP=<dossier> node scripts/c2-rollen16/kv-urteil.mjs   (monde inventé, droits de production, aucune écriture)
import { weltHolen, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
import { prodRechtePosen } from "./prod-rechte.mjs";
const db = await weltHolen(); console.log(await prodRechtePosen(db));
const m = (await db.query("select grundschluessel k, array_agg(bereich order by bereich) b from public.app_state_schreibmatrix group by 1 order by 1")).rows;
const nein = {};
for (const k of KONTEN) {
  if (k.drole === "mitarbeiter") continue;
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  for (const z of m) {
    const r = (await db.query("select public.app_state_schreibbar($1) s, public.app_state_lesbar($1) l, exists (select 1 from unnest($2::text[]) b where public.hat_recht('schreiben.' || b)) c", [z.k, z.b])).rows[0];
    if (r.c && !(r.s && r.l)) (nein[`${z.k} [${z.b}] schreibbar=${r.s} lesbar=${r.l}`] ||= []).push(k.drole);
  }
  await db.exec("reset role");
}
for (const [k, v] of Object.entries(nein)) console.log(k, "→", v.join(","));
console.log(m.length, "clés"); await db.close();
