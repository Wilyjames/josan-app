import { basisAufbauen, als, DROLES } from "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-df2/src/__tests__/droits-fuites/_basis.js";
const db = await basisAufbauen();
const q = async (t, p) => (await db.query(t, p)).rows;
await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1)", [JSON.stringify({ dokumentTypen: [{ id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch" }], maDokumente: [{ id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01" }] })]);
await q("insert into public.app_state (key, value, version) values ('state:notifv2', $1, 1)", [JSON.stringify([{ id: "dok-ablauf:med-bert-g25:2026-10-01:abgelaufen", an: "dispo:verwaltung", typ: "dokument_ablauf", text: "Bert Brandt · G25-Untersuchung — seit 2026-10-01 abgelaufen" }])]);
const out = {};
for (const r of [...DROLES, "ma"]) out[r] = await als(db, r, async () => {
  const d = (await q("select count(*)::int n from public.app_state where key = 'state:notifv2' and value like '%G25%'"))[0].n;
  let e; try { e = JSON.stringify((await q("select public.app_state_eigen_lesen('state:notifv2') r"))[0].r || "").includes("G25") ? 1 : 0; } catch (x) { e = "ERR " + x.code; }
  return `direct=${d} eigen=${e}`;
});
console.log(JSON.stringify(out));
await db.close();
