// Monde LN : une Baustelle neuve, une seule Schicht (mercredi 11.11.2026, 07:00-15:00), Arvid Brachfeld Sakra (150 SA, envoyé),
// Sverre Morgental 100 SI ; le compte MA du banc = Fabian. Personnes et Baustelle inventées (monde de banc).
export async function weltLn({ db, log }) {
  const TAG = "09.11-15.11.26";
  const r = await db.query("select value from public.app_state where key=$1", ["plan:week:" + TAG]);
  let w = r.rows[0].value; if (typeof w === "string") w = JSON.parse(w);
  const leer = () => ["", "", "", ""];
  const tag2 = (z) => Array.from({ length: 7 }, (_, i) => (i === 2 ? z : leer()));
  const dLeer = (i) => ["", "", "", "", "", "", "", "", "", "", "", "", "", `ba04ln-${i}`];
  const d = Array.from({ length: 7 }, (_, i) => dLeer(i));
  d[2] = ["07:00-15:00", "InfraGo", "A-9904", "X", "", "", "Erfolgreich", "", "", "", "", "", "", "ba04ln-2"];
  w.blocks.push({ a: "BA04 LN-Baustelle Bruchsal (erfunden)", rn: "26099", t: ["", "", "BA04 Bruchsal", "", "", "", ""], d,
    p: [tag2(["150 SA", "Arvid Brachfeld", "Arvid Brachfeld", "X"]), tag2(["100 SI", "Sverre Morgental", "Sverre Morgental", "X"])], m: [] });
  const v = (await db.query("select max(version) as v from public.app_state")).rows[0].v + 1;
  await db.query("update public.app_state set value=$2, version=$3 where key=$1", ["plan:week:" + TAG, JSON.stringify(w), v]);
  const master = (await db.query("select id from public.profiles where email='p-rolle-master@bank.test'")).rows[0].id;
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { let x = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(w)]); let rr = x.rows[0].r; if (typeof rr === "string") rr = JSON.parse(rr);
    if (rr && rr.code === "erst_lesen") { log("gelesen clés", JSON.stringify(Object.keys(rr))); x = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(w), JSON.stringify(rr.gelesen)]); rr = x.rows[0].r; }
    log("plan_woche_schreiben", JSON.stringify(rr).slice(0, 160)); }
  catch (e) { log("plan_woche_schreiben KAPUTT", e.message.slice(0, 200)); }
  await db.exec("reset role");
  await db.query("update public.profiles set mitarbeiter_id='arvid-brachfeld' where email='p-rolle-mitarbeiter@bank.test'");
  let st = (await db.query("select value from public.app_state where key='app:stammdaten'")).rows[0].value; if (typeof st === "string") st = JSON.parse(st);
  st.mitarbeiter = st.mitarbeiter.map((m) => (m.id === "arvid-brachfeld" ? { ...m, setupOk: true } : m));
  await db.query("update public.app_state set value=$1, version=version+1 where key='app:stammdaten'", [JSON.stringify(st)]);
  log("monde LN prêt : BA04 Bruchsal, mercredi 11.11, Sakra Fabian");
}
