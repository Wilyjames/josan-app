// K7 · S1 — le banc commun : monde inventé, clés de la production, les 15 portes fermées, et une AUTRE personne.
import fs from "node:fs";
import { weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
export async function bankS1(cles) {
  const db = await weltHolen();
  const q = async (s, p) => (await db.query(s, p)).rows;
  if (cles) { const karte = {}; for (const z of fs.readFileSync(cles, "utf8").split("\n").slice(1)) { const [k, v] = z.split("\t"); if (k && v && v !== "autre" && !/^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_)/.test(k)) karte[k.trim()] = v.trim(); }
    await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]); }
  await db.exec("update public.app_state_c15_schalter set scharf = true");
  await db.query("select public.konto_gueltig_sperre_nachziehen()");
  const pro = await q("select id, email, role, drole, mitarbeiter_id from public.profiles");
  const ma = pro.find((p) => p.drole == null && p.mitarbeiter_id), tl = pro.find((p) => p.drole === "teamleiter");
  const stamm = JSON.parse((await q("select value from public.app_state where key='app:stammdaten'"))[0]?.value || "{}");
  const andere = (stamm.mitarbeiter || []).find((m) => String(m.id) !== String(ma.mitarbeiter_id));
  const uuid = (await q("select id from public.mitarbeiter where name = $1 limit 1", [andere.name]).catch(() => []))[0]?.id || "00000000-0000-4000-8000-0000000a0002";
  const fremd = pro.find((p) => p.mitarbeiter_id === andere.id) || { id: "00000000-0000-4000-8000-0000000a0001", email: "autre@bank.test" };
  const als = async (p, aktiv) => {   // à appeler dans une transaction ; le rollback rend tout
    if (!aktiv) await db.query("update public.profiles set aktiv=false where id=$1", [p.id]);
    await db.exec("set local statement_timeout = '4s'");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: p.id, email: p.email, role: "authenticated", aud: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.query("select public.konto_vor_anfrage()");
  };
  return { db, q, pro, ma, tl, andere, andereUuid: uuid, fremd, als, rollen: [["mitarbeiter", ma, true], ["teamleiter", tl, true], ["gesperrt", ma, false]] };
}
