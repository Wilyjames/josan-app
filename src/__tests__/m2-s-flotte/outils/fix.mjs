import { basisAufbauen, als, KONTEN, code } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const R = "lohn.select|material.katalog.write";
const MAT = { inventar: [{ id: "m1", name: "Bohrer", preis: 99, bestand: 5 }], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [],
  audit: [{ id: "au1", aktion: "miete_angelegt", zielId: "mi1", wer: "X", vorher: null, nachher: { id: "mi1", bezeichnung: "Bagger", preis: 120, nebenkosten: [{ id: "nk1", art: "lieferung", betrag: 80 }] } },
          { id: "au2", aktion: "miete_rueckgabe_bestaetigt", zielId: "mi1", vorher: { status: "im_einsatz" }, nachher: { status: "zurueckgegeben", endkosten: 920, tage: 7 } },
          { id: "au3", aktion: "artikel_geaendert", zielId: "m1", vorher: { preis: 90 }, nachher: { preis: 99 } }],
  miete: [{ id: "mi1", bezeichnung: "Bagger", menge: 1, vermieter: { name: "Verleih" }, baustelle: "BS1", preisArt: "tag", preis: 120, endkosten: 920, nebenkosten: [{ id: "nk1", art: "lieferung", betrag: 80, notiz: "x" }], status: "zurueckgegeben", verlauf: [{ art: "angelegt" }] }],
  vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: {} };
await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:material',$1,1,now())", [JSON.stringify(MAT)]);
const geld = (t) => ({ preis: /"preis": ?120/.test(t), end: /"endkosten": ?920/.test(t), nk: /"betrag": ?80/.test(t), inv: /"preis": ?99/.test(t) });
const lesen = async () => { const o = {};
  for (const n of Object.keys(KONTEN)) o[n] = await als(db, n, async () => {
    const rest = (await db.query("select value from public.app_state where key='state:material'")).rows[0]?.value ?? null;
    let teil = null; try { teil = (await db.query("select public.app_state_eigen_lesen('state:material') w")).rows[0].w; } catch (e) { teil = { value: "ERR " + e.message }; }
    return { rest: rest == null ? null : geld(rest), teil: teil == null ? null : geld(teil.value), tl: teil?.value?.length };
  });
  for (const [n, v] of Object.entries(o)) console.log(" ", n.padEnd(16), "REST", JSON.stringify(v.rest), "| PART", JSON.stringify(v.teil), v.tl);
};
console.log("AVANT"); await lesen();
const SPEC = { schreiben: "ganz", ohne: [
  { recht: R, pfade: [["miete", "*", "preis"], ["miete", "*", "endkosten"], ["miete", "*", "nebenkosten", "*", "betrag"]] },
  ...["miete_angelegt", "miete_geaendert", "miete_rueckgabe_bestaetigt", "miete_rueckgabe_zurueckgenommen"].map((a) => ({ recht: R, wenn: { aktion: a },
    pfade: [["audit", "*", "vorher", "preis"], ["audit", "*", "vorher", "endkosten"], ["audit", "*", "vorher", "nebenkosten"], ["audit", "*", "nachher", "preis"], ["audit", "*", "nachher", "endkosten"], ["audit", "*", "nachher", "nebenkosten"]] })) ] };
await db.query("update public.app_state_eigen_spec set spec = spec || $1::jsonb where grundschluessel = 'state:material'", [JSON.stringify(SPEC)]);
await db.query("insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values ('state:material', $1, false, 'essai')", [R]);
console.log("SPEC POSÉE, AUS"); await lesen();
await db.query("update public.app_state_lesematrix set scharf = true where grundschluessel = 'state:material'");
console.log("AN"); await lesen();
// écriture par un profil sans argent qui écrit (teamleiter) : il change le statut d'une Miete et ajoute une ligne
const teil = await als(db, "teamleiter", async () => (await db.query("select public.app_state_eigen_lesen('state:material') w")).rows[0].w);
const w = JSON.parse(teil.value); w.miete[0].notiz = "geändert vom Teamleiter"; w.miete.push({ id: "mi2", bezeichnung: "Rüttler", preisArt: "tag", preis: 0, nebenkosten: [], baustelle: "BS2", status: "im_einsatz" });
console.log("écriture teamleiter:", await code(als(db, "teamleiter", () => db.query("select public.app_state_eigen_schreiben('state:material', $1, $2)", [JSON.stringify(w), teil.version]))));
const voll = JSON.parse((await db.query("select value from public.app_state where key='state:material'")).rows[0].value);
console.log("après :", JSON.stringify(voll.miete), "| audit1.nachher", JSON.stringify(voll.audit[0].nachher), "| au2", JSON.stringify(voll.audit[1].nachher));
console.log("REST upsert teamleiter (sans lecture):", await code(als(db, "teamleiter", () => db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:material'", [JSON.stringify(w)]))));
const voll2 = JSON.parse((await db.query("select value from public.app_state where key='state:material'")).rows[0].value);
console.log("après REST :", JSON.stringify(voll2.miete.map((m) => [m.id, m.preis, m.endkosten, m.nebenkosten])));
console.log("domaene", JSON.stringify((await db.query("select domaene, los, tuer, left(spec::text,300) spec from public.kv_zeilen_domaenen where domaene ~ 'material'")).rows));
await db.query("insert into public.app_config (key, value) values ('read_from', '{\"schreib_zeile.material\":\"ein\"}') on conflict (key) do update set value = coalesce(public.app_config.value,'{}'::jsonb) || excluded.value");
for (const n of ["teamleiter", "material"]) {
  const r = await als(db, n, async () => { try { return (await db.query("select public.kv_zeilen_setzen('state:material', $1::jsonb) r", [JSON.stringify([{ teil: "bewegungen", id: "bwX" + n, neu: JSON.stringify({ id: "bwX" + n, artikelId: "m1", menge: 1 }) }])])).rows[0].r; } catch (e) { return "ERR " + e.code + " " + e.message; } });
  console.log("kv_zeilen_setzen", n, JSON.stringify(r).slice(0, 300));
  const l = await als(db, n, async () => { try { return (await db.query("select * from public.kv_zeilen_lesen(array['state:material'])")).rows; } catch (e) { return "ERR " + e.code + " " + e.message; } });
  console.log("kv_zeilen_lesen", n, JSON.stringify(l).slice(0, 300));
}
const v3 = JSON.parse((await db.query("select value from public.app_state where key='state:material'")).rows[0].value);
console.log("fin :", JSON.stringify(v3.miete.map((m) => [m.id, m.preis, m.endkosten])), "bewegungen", v3.bewegungen.length);
for (const scharf of [false, true]) {
  await db.query("update public.app_state_lesematrix set scharf = $1 where grundschluessel = 'state:material'", [scharf]);
  const o = {};
  for (const n of Object.keys(KONTEN)) {
    const cur = (await db.query("select value, version from public.app_state where key='state:material'")).rows[0];
    const teil = await als(db, n, async () => (await db.query("select public.app_state_eigen_lesen('state:material') w")).rows[0].w);
    const w = JSON.parse(teil.value); (w.bewegungen = w.bewegungen || []).push({ id: "neu-" + n + scharf, artikelId: "m1", menge: 1, typ: "ausgabe" });
    const part = await code(als(db, n, () => db.query("select public.app_state_eigen_schreiben('state:material', $1, $2)", [JSON.stringify(w), teil.version])));
    const nach = (await db.query("select value, version from public.app_state where key='state:material'")).rows[0];
    const voll = JSON.parse(cur.value); voll.bewegungen.push({ id: "rest-" + n + scharf, artikelId: "m1", menge: 1, typ: "ausgabe" });
    let rest; try { rest = await als(db, n, async () => (await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:material' returning version", [JSON.stringify(voll)])).rows.length); } catch (e) { rest = e.code; }
    o[n] = `part=${part}${nach.version !== cur.version ? "✎" : "·"} rest=${rest}`;
  }
  console.log("scharf", scharf, JSON.stringify(o));
}
