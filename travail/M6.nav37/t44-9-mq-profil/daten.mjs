// Données INVENTÉES pour le MA du banc (mitarbeiter[0]) : rien de réel.
export default async function (db) {
  const get = async (k) => { const r = await db.query("select value from public.app_state where key = $1", [k]); const v = r.rows[0] ? r.rows[0].value : null; return typeof v === "string" ? JSON.parse(v) : v; };
  const set = (k, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  const sd = await get("app:stammdaten"); const ma = sd.mitarbeiter[0]; const morgen = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
  const fp = (await get("state:fuhrpark")) || {}; const fz = (fp.fahrzeuge || [])[0] || { id: "bank-fz-1", kennzeichen: "XX-BA 1" };
  fp.ereignisse = [...(fp.ereignisse || []), { id: "bank-panne-1", typ: "panne", fahrzeugId: fz.id, meldungMaId: ma.id, meldungVon: ma.name, beschreibung: "Bank : Licht hinten links defekt (ERFUNDEN)", panneStatus: "gemeldet", datum: new Date().toISOString().slice(0, 10), createdAt: new Date().toISOString() }];
  fp.fahrzeugAnfragen = [...(fp.fahrzeugAnfragen || []), { id: "bank-anfrage-1", maId: ma.id, maName: ma.name, grund: "Bank : Baustelle nächste Woche (ERFUNDEN)", status: "offen", createdAt: new Date().toISOString() }];
  await set("state:fuhrpark", fp);
  const fg = (await get("state:fahrgemeinschaft")) || {}; fg.fahrten = [...(fg.fahrten || []), { id: "bank-hand-1", datum: morgen, fahrerId: ma.id, fahrerName: ma.name, mitfahrer: [], zielOrt: "Bank-Baustelle (ERFUNDEN)", abfahrtZeit: "05:30", abfahrtOrt: "Bank-Treffpunkt", plaetze: 3 }];
  await set("state:fahrgemeinschaft", fg);
  const pr = (await get("state:fahrgemeinschaft_probleme")) || {}; pr.probleme = [...(pr.probleme || []), { id: "bank-fgp-1", fgId: null, typ: "sonstiges", text: "Bank : Treffpunkt unklar (ERFUNDEN)", status: "offen", von: ma.name, ts: new Date().toISOString() }];
  await set("state:fahrgemeinschaft_probleme", pr);
  console.error("[daten] panne+anfrage+hand(" + morgen + ")+fg-problem pour mitarbeiter[0]");
}
