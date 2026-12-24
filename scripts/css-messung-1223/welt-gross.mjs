// CSS-MESSUNG 24.12.2026 — LE GRAND MONDE INVENTÉ : la scène pleine, puis chaque liste portée à une longueur de production (environ 120 lignes,
// soixante Baustellen). Sert à trouver les pages qui grandissent sans fin. Aucune donnée réelle : tout est copié de la scène inventée, avec un numéro.
import { weltLang } from "./welt-lang.mjs";
const lies = (v) => (typeof v === "string" ? JSON.parse(v) : v), istObj = (x) => x && typeof x === "object" && !Array.isArray(x);
const IDS = /^(id|clientRequestId|nr|kennzeichen|nummer|transaktionId|anfrageId)$/;
const kopie = (x, i) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, IDS.test(k) && typeof v === "string" && v ? `${v}-g${i}` : v]));
const fuellen = (l, n) => (Array.isArray(l) && l.length && l.length < n && istObj(l[0]) ? [...l, ...Array.from({ length: n - l.length }, (_, i) => kopie(l[i % l.length], Math.floor(i / l.length) + 1))] : l);
export const weltGross = ({ n = 120, mehrBloecke = 3 } = {}) => async (db) => {
  const satz = await weltLang()(db);
  await db.query("select set_config('request.jwt.claims', '', false)");
  const setz = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const zeilen = (await db.query("select key, value from public.app_state where key like 'state:%' or key like 'plan:week:%' or key = 'app:stammdaten'")).rows, fehler = []; let nr = 0;
  for (const { key, value } of zeilen) {
    let v = lies(value);
    if (key.startsWith("plan:week:")) { const neu = v.blocks.flatMap((b) => Array.from({ length: mehrBloecke }, () => { nr += 1; const k = (nr % 54) + 1, c = JSON.parse(JSON.stringify(b)); c.t = c.t.map((t) => t && `Übungsfeld ${k}`); c.d = c.d.map((d) => d.map((f, i) => (i === 2 && f ? `A-7${String(k).padStart(3, "0")}` : i === 13 && f ? `${f}-g${nr}` : f))); return c; })); v = { ...v, blocks: [...v.blocks, ...neu] }; }
    else if (key === "app:stammdaten") v = { ...v, mitarbeiter: fuellen(v.mitarbeiter, n).map((m, i) => (i < lies(value).mitarbeiter.length ? m : { ...m, name: `${m.name} ${i}` })) };
    else if (Array.isArray(v)) v = fuellen(v, n);
    else if (istObj(v)) v = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fuellen(x, n)]));
    else continue;
    await setz(key, v).catch((e) => fehler.push(`${key}: ${e.message}`));
  }
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0];
  for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(`${k}: ${e.message}`));
  return `${satz} ; grand monde : ${n} lignes par liste${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
