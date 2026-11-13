import { basisAufbauen, als, KONTEN, code } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const FUEL = { anfragen: [{ id: "f1", maId: "anna-a", name: "Anna Arndt", betragFreigegeben: 40, startAdresse: "Privatweg 1" }, { id: "f2", maId: "bert-b", name: "Bert Beispiel", betragFreigegeben: 50, startAdresse: "Geheimgasse 2" }],
  transaktionen: [{ id: "t2", anfrageId: "f2", betrag: 50 }], belege: [{ id: "b2", transaktionId: "t2", maId: "bert-b", belegBetrag: 48 }], chats: [], verbrauchRegeln: {},
  konten: { "anna-a": { saldo: 7 }, "bert-b": { saldo: 9 } }, bewegungen: [{ id: "bw2", maId: "bert-b", betrag: 9 }], lohnabzuege: [{ id: "l2", maId: "bert-b", betrag: 13 }], rueckzahlungen: [{ id: "r2", maId: "bert-b", betrag: 5 }] };
const MAT = { inventar: [{ id: "m1", name: "Bohrer", preis: 99 }], bewegungen: [{ id: "bw1", materialId: "m1", empfaengerId: "bert-b", menge: 1 }], rueckgaben: [], verbrauch: [], nichtErhalten: [], audit: [{ id: "au1", wer: "x" }],
  miete: [{ id: "mi1", artikel: "Bagger", preisTag: 120, summe: 840, lieferant: "Verleih" }], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: {} };
const FP = { fahrzeuge: [{ id: "fz1", kennzeichen: "X-1", kaufpreis: 30000, leasingRate: 400, fahrerId: "bert-b" }], kosten: [{ id: "k1", fahrzeugId: "fz1", betrag: 1234 }], fuehrerscheine: [{ id: "fs1", maId: "bert-b", nummer: "B123", klasse: "B" }] };
const FG = [{ id: "g1", tag: "2026-11-12", fahrer: "bert-b", fahrerAdresse: "Geheimgasse 2", mitfahrer: [{ maId: "anna-a", adresse: "Privatweg 1" }] }];
const SP = 1;
await db.query("insert into public.app_config (key, value) values ('kv_spiegel', (select jsonb_object_agg(domaene, 'an') from public.kv_spiegel_quellen)) on conflict (key) do update set value = excluded.value");
for (const [k, v] of [["state:fuelreq", FUEL], ["state:material", MAT], ["state:fuhrpark", FP], ["state:fahrgemeinschaft", FG], ["state:fahrgemeinschaften", FG], ["state:fahrgemeinschaft_vorschlaege", FG], ["state:fahrgemeinschaft_probleme", [{ id: "p1", maId: "bert-b", text: "x" }]], ["state:fahrgemeinschaft_regeln", { a: 1 }], ["state:tankbelegzuordnung", { zuordnungen: [] }]])
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1,$2,1,now())", [k, JSON.stringify(v)]);
const tabsX = 0; const tabs = ["kraftstoff_kv_eintraege", "material_kv_eintraege", "fuhrpark_kv_eintraege", "fahrgemeinschaft_kv_eintraege", "material_inventar"];
console.log("miroirs (lignes, service):", JSON.stringify(Object.fromEntries(await Promise.all(tabs.map(async (t) => [t, (await db.query(`select count(*)::int n from public.${t}`)).rows[0].n])))));
console.log((await db.query("select quelle, teil, count(*)::int n from public.kraftstoff_kv_eintraege group by 1,2 union all select quelle, teil, count(*)::int from public.material_kv_eintraege group by 1,2 union all select quelle, teil, count(*)::int from public.fuhrpark_kv_eintraege group by 1,2 union all select quelle, teil, count(*)::int from public.fahrgemeinschaft_kv_eintraege group by 1,2 order by 1,2")).rows.map((r) => `${r.quelle}/${r.teil}=${r.n}`).join(" "));
const keys = ["state:fuelreq", "state:material", "state:fuhrpark", "state:fahrgemeinschaft", "state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:fahrgemeinschaft_regeln"];
for (const name of Object.keys(KONTEN)) {
  const z = await als(db, name, async () => {
    const o = {};
    for (const k of keys) { const r = await db.query("select value from public.app_state where key = $1", [k]); o[k.replace("state:", "")] = r.rows.length ? r.rows[0].value.length : "–"; }
    for (const t of tabs) { try { o[t.replace("_kv_eintraege", "_kv")] = (await db.query(`select count(*)::int n from public.${t}`)).rows[0].n; } catch (e) { o[t] = e.code; } }
    return o;
  });
  console.log(name.padEnd(16), JSON.stringify(z));
}
console.log("fehler", JSON.stringify((await db.query("select domaene, schluessel, sqlstate, meldung from public.kv_spiegel_fehler")).rows));
console.log("teamleiter voit", JSON.stringify(await als(db, "teamleiter", async () => (await db.query("select quelle, teil, eintrag_id, left(daten::text, 200) d from public.kraftstoff_kv_eintraege")).rows)));
console.log("cols", JSON.stringify((await db.query("select * from public.kraftstoff_kv_eintraege limit 1")).fields.map((f) => f.name)));
console.log("lesbar teamleiter", JSON.stringify(await als(db, "teamleiter", async () => (await db.query("select public.app_state_lesbar('state:fuelreq') a, public.app_state_lese_urteil('state:fuelreq') b, (select count(*) from public.app_state where key='state:fuelreq') c")).rows)));
