import fs from "node:fs";
const S = "/tmp/claude-0/s/241824184706/scratchpad/"; const { bankStarten, KONTEN } = await import("./bank.mjs");
const FEST = process.argv[3] || "/home/user/vor0/dist", NUR = process.argv[2] || "";
const uid = "00000000-0000-4000-8000-00000000ab01"; KONTEN.push({ id: uid, email: "buero-akte@bank.test", rolle: "Mitarbeiter", drole: "mitarbeiter", role: "disposition", person: "buero-akte" });
let akte; const bank = await bankStarten({ karte: S + "prod.tsv", an: ["notifications=tables", "notifications:kv=aus"], dist: FEST, weltFertig: async (db) => {
  const v = (await db.query("select value from public.app_state where key='app:stammdaten'")).rows[0].value, st = typeof v === "string" ? JSON.parse(v) : v; akte = st.mitarbeiter[3];
  const [m] = (await db.query("insert into public.mitarbeiter (name, source_key) values ($1,$2) on conflict (source_key) do update set name = excluded.name returning id", [akte.name, akte.id])).rows;
  await db.query("insert into auth.users (id,email) values ($1,$2) on conflict do nothing", [uid, "buero-akte@bank.test"]);
  await db.query("insert into public.profiles (id,email,role,drole,mitarbeiter_id,mitarbeiter_uuid,name,aktiv) values ($1,$2,'disposition','teamleiter',$3,$4,'Kurzname',true) on conflict (id) do update set role=excluded.role,drole=excluded.drole,mitarbeiter_id=excluded.mitarbeiter_id,mitarbeiter_uuid=excluded.mitarbeiter_uuid,name=excluded.name,aktiv=true", [uid, "buero-akte@bank.test", akte.id, m.id]); } });
const T = async (p) => (await p.evaluate(() => document.body.innerText)).replace(/\n+/g, " | "); let rot = 0;
const ok = (n, g, m = "") => { if (!g) rot++; console.log(g ? "ok  " : "ROT ", n, String(m).slice(0, 300)); };
async function lauf(breite, person, name) {
  const s = await bank.sitzung({ person: person || undefined, drole: "mitarbeiter", breite, planspiel: false }), p = s.page; await s.ruhig(15000, 1500); const bild = (n) => s.bild(`${S}au/${name}-${breite}-${n}.png`);
  await bild("1-start"); console.log("START", (await T(p)).slice(0, 500));
  return { s, p, bild };
}
try { if (NUR === "blick") { for (const b of [390, 1440]) { const { p } = await lauf(b, "buero-akte", "blick"); console.log(await p.evaluate(() => [...document.querySelectorAll("button,a")].filter((x) => x.offsetWidth).map((x) => (x.innerText || x.getAttribute("aria-label") || "").replace(/\s+/g, " ").slice(0, 40)).join(" ¦ "))); } } else { const { spiel } = await import(S + "au-spiel.mjs"); await spiel({ bank, lauf, ok, T, akte, uid }); console.log(rot ? rot + " rot" : "alles gut"); } } finally { await bank.zu(); }
