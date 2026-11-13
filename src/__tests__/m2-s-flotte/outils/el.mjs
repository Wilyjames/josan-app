import { basisAufbauen, als, KONTEN } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const FUEL = { anfragen: [{ id: "f1", maId: "anna-a", name: "Anna Arndt", betragVorschlag: 41.11, betragFreigegeben: 42.22, km: 60, status: "genehmigt" }, { id: "f2", maId: "bert-b", name: "Bert", betragVorschlag: 51.11, betragFreigegeben: 52.22, status: "genehmigt" }],
  transaktionen: [{ id: "t2", anfrageId: "f2", betrag: 53.33 }], belege: [{ id: "b2", transaktionId: "t2", maId: "bert-b", belegBetrag: 54.44 }], chats: [], verbrauchRegeln: { pauschalEuro: 55.55 },
  konten: { "bert-b": { saldo: 56.66 } }, bewegungen: [{ id: "bw2", maId: "bert-b", betrag: 57.77 }], lohnabzuege: [{ id: "l2", maId: "bert-b", betrag: 58.88 }], rueckzahlungen: [{ id: "r2", maId: "bert-b", betrag: 59.99 }], pauschalen: [{ id: "p", betrag: 61.11 }] };
const FP = { fahrzeuge: [{ id: "fz1", kennzeichen: "X-1" }], zuordnungen: [], einstellungen: { preis: 62.22 }, ereignisse: [{ id: "e", kosten: 63.33 }], kfzKosten: [{ id: "k1", betrag: 64.44 }], versicherungen: [{ id: "v1", beitrag: 65.55 }], fahrzeugAnfragen: [] };
await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:fuelreq',$1,1,now()),('state:fuhrpark',$2,1,now()),('state:fuelwk',$3,1,now())", [JSON.stringify(FUEL), JSON.stringify(FP), JSON.stringify({ wochen: [{ kw: 46, euro: 66.66 }] })]);
const z = (t) => (String(t || "").match(/\d\d\.\d\d/g) || []).join(" ");
for (const n of ["einsatzleiter", "teamleiter", "fuhrpark", "kraftstoff", "lohn", "material", "qm", "ma"]) {
  const o = await als(db, n, async () => { const r = {};
    for (const k of ["state:fuelreq", "state:fuhrpark", "state:fuelwk"]) {
      const rest = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]?.value;
      let teil; try { teil = (await db.query("select public.app_state_eigen_lesen($1) w", [k])).rows[0].w; } catch (e) { teil = { value: "ERR" }; }
      r[k] = rest ? "REST[" + z(rest) + "]" : "part[" + z(teil?.value) + "]"; }
    for (const t of ["kraftstoff_anfragen", "kraftstoff_transaktionen", "tankbelege", "kraftstoff_wochen", "kraftstoff_tageskosten", "fahrzeug_kosten", "agg_kraftstoff"]) { try { (await db.query(`select 1 from public.${t} limit 1`)); r[t] = "lisible"; } catch (e) { r[t] = e.code; } }
    r.perms = (await db.query("select string_agg(p, ',') x from unnest(array['kraftstoff.select','kraftstoff.daten_lesen','kraftstoff.bearbeiten','fuhrpark.select','fuhrpark.daten_lesen','kosten.select','lohn.betraege_lesen']) p where public.authorize(p)")).rows[0].x;
    return r; });
  console.log(n.padEnd(14), JSON.stringify(o));
}
