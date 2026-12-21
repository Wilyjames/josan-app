import { basisAufbauen, als } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const base = { anfragen: [{ id: "f1", maId: "anna-a", name: "Anna Arndt", status: "eingereicht", km: 42, createdAt: "2026-11-11T08:00:00Z" }], transaktionen: [], belege: [], konten: {} };
await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:fuelreq',$1,1,now())", [JSON.stringify(base)]);
for (const [label, f] of [["createdAt change", (a) => ({ ...a, createdAt: "2026-10-20T07:00:11Z" })], ["champ serveur retiré", (a) => { const { km, ...r } = a; return r; }], ["champ ajouté", (a) => ({ ...a, eingegangenAm: "x" })], ["identique", (a) => a]]) {
  const r = await als(db, "ma", async () => { try {
    const t = (await db.query("select public.app_state_eigen_lesen('state:fuelreq') w")).rows[0].w; const w = JSON.parse(t.value);
    w.anfragen = w.anfragen.map(f); w.anfragen.push({ id: "n" + label.length, maId: "anna-a", name: "Anna Arndt", status: "eingereicht", createdAt: "2026-11-11T09:00:00Z" });
    await db.query("select public.app_state_eigen_schreiben('state:fuelreq', $1, $2)", [JSON.stringify(w), t.version]); return "ok"; } catch (e) { return e.code + " " + e.message.slice(0, 200) + " | " + (e.where || "").slice(0, 200); } });
  console.log(label.padEnd(22), r);
}
