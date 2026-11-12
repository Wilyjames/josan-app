import { basisAufbauen, als } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const G = "GEHEIM";   // marqueur : tout ce qui appartient à Bert ou porte un montant interne
const FUEL = { anfragen: [{ id: "f1", maId: "anna-a", name: "Anna Arndt", betragFreigegeben: 40, startAdresse: "Eigenweg 1" }, { id: "f2", maId: "bert-b", name: "Bert Beispiel", betragFreigegeben: 50, startAdresse: G + "-adresse" }],
  transaktionen: [{ id: "t1", anfrageId: "f1", betrag: 40 }, { id: "t2", anfrageId: "f2", betrag: 50, notiz: G + "-tx" }],
  belege: [{ id: "b1", transaktionId: "t1", maId: "anna-a", belegBetrag: 39 }, { id: "b2", transaktionId: "t2", maId: "bert-b", belegBetrag: 48, notiz: G + "-beleg" }],
  chats: [{ id: "c2", anfrageId: "f2", text: G + "-chat" }], verbrauchRegeln: { wegToleranzProzent: 5 },
  konten: { "anna-a": { saldo: 7 }, "bert-b": { saldo: 9, notiz: G + "-konto" } }, bewegungen: [{ id: "bw2", maId: "bert-b", betrag: 9, grund: G + "-bew" }],
  lohnabzuege: [{ id: "l2", maId: "bert-b", maName: "Bert Beispiel", betrag: 13, notiz: G + "-abzug" }], rueckzahlungen: [{ id: "r2", maId: "bert-b", betrag: 5, notiz: G + "-rz" }], doppelFreigaben: [{ id: "d1", gegenBelegId: "b2", notiz: G + "-frei" }] };
const MAT = { inventar: [{ id: "m1", name: "Bohrer", preis: 99, einkaufspreis: G + "-ek", lieferant: G + "-lief", bestand: 5 }],
  bewegungen: [{ id: "bw1", materialId: "m1", artikelId: "m1", empfaengerId: "bert-b", maId: "bert-b", maName: "Bert Beispiel", menge: 1, notiz: G + "-bew", baustelle: "BS1" }, { id: "bw0", materialId: "m1", artikelId: "m1", empfaengerId: "anna-a", maId: "anna-a", maName: "Anna Arndt", menge: 1, baustelle: "BS1" }],
  rueckgaben: [{ id: "r1", artikelId: "m1", maId: "bert-b", maName: "Bert Beispiel", notiz: G + "-rueck" }], verbrauch: [{ id: "v1", maId: "bert-b", notiz: G + "-verbr" }], nichtErhalten: [{ id: "n1", maId: "bert-b", notiz: G + "-ne" }],
  audit: [{ id: "au1", wer: "Dispo", maId: "bert-b", notiz: G + "-audit" }],
  miete: [{ id: "mi1", artikel: "Bagger", preisTag: 120, summe: 840, lieferant: G + "-verleih", baustelle: "BS1", notiz: G + "-miete" }], vorschlagEntscheidungen: { x: G + "-vorschlag" }, qrEinzelKategorien: {}, geloeschteStammdaten: {} };
const FP = { fahrzeuge: [{ id: "fz1", kennzeichen: "X-1", mitarbeiterId: "bert-b", notiz: G + "-fz" }, { id: "fz2", kennzeichen: "X-2", mitarbeiterId: "anna-a" }], zuordnungen: [{ id: "z1", fahrzeugId: "fz1", mitarbeiterId: "bert-b", notiz: G + "-zu" }], einstellungen: {}, ereignisse: [{ id: "e1", fahrzeugId: "fz1", beschreibung: G + "-ereignis", kosten: 900 }], kfzKosten: [{ id: "k1", fahrzeugId: "fz1", betrag: 1234, notiz: G + "-kosten" }], versicherungen: [{ id: "v1", fahrzeugId: "fz1", beitrag: 800, versicherungsnummer: G + "-vers" }], fuehrerscheine: { "bert-b": { nummer: G + "-fs", klasse: "B" }, "anna-a": { nummer: "A-eigen", klasse: "B" } } };
const FGS = { fahrten: [{ id: "g1", tag: "2026-11-12", fahrerId: "bert-b", fahrerAdresse: G + "-adr", mitfahrer: [{ maId: "carl-c", adresse: G + "-adr2" }] }, { id: "g2", tag: "2026-11-12", fahrerId: "bert-b", mitfahrer: [{ maId: "anna-a", adresse: "Eigenweg 1" }], treffpunkt: "P+R" }] };
const P = { probleme: [{ id: "p1", maId: "bert-b", text: G + "-problem" }, { id: "p0", maId: "anna-a", text: "eigenes" }] };
const blobs = { "state:fuelreq": FUEL, "state:material": MAT, "state:fuhrpark": FP, "state:fahrgemeinschaft": FGS, "state:fahrgemeinschaften": FGS, "state:fahrgemeinschaft_vorschlaege": FGS, "state:fahrgemeinschaft_probleme": P, "state:fahrgemeinschaft_regeln": { regel: G + "-regel" }, "state:fahrgemeinschaft_papierkorb": FGS, "state:tankbelegzuordnung": { zuordnungen: [{ id: "z", belegId: "b2", notiz: G + "-tbz" }] }, "state:fuelwk": { wochen: [{ id: "w", notiz: G + "-wk" }] } };
for (const [k, v] of Object.entries(blobs)) await db.query("insert into public.app_state (key, value, version, updated_at) values ($1,$2,1,now())", [k, JSON.stringify(v)]);
for (const k of Object.keys(blobs)) {
  const r = await als(db, "ma", async () => {
    const o = {};
    try { const x = await db.query("select public.app_state_eigen_lesen($1) w", [k]); o.eigen = x.rows[0].w; } catch (e) { o.eigen = "ERR " + (e.code || "") + " " + e.message.slice(0, 60); }
    try { const x = await db.query("select value from public.app_state where key = $1", [k]); o.rest = x.rows.length ? x.rows[0].value : null; } catch (e) { o.rest = "ERR " + e.code; }
    return o;
  });
  const txt = JSON.stringify(r.eigen); const rest = JSON.stringify(r.rest);
  console.log(k.padEnd(36), "eigen:", (txt || "").length, "o ; GEHEIM:", [...new Set((txt || "").match(/GEHEIM-[a-z0-9]+/g) || [])].join(",") || "—", "| REST:", r.rest == null ? "∅" : rest.length + " o GEHEIM " + ((rest.match(/GEHEIM-[a-z0-9]+/g) || []).join(",") || "—"));
  if (process.argv[2] === k) console.log(JSON.stringify(r.eigen, null, 1).slice(0, 4000));
}
