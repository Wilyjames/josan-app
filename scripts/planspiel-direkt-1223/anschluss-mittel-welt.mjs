// Die erfundene Welt des Zählers anschluss-mittel.mjs : was die App füllt, und der Satz, an dem man es auf einer Karte erkennt. Kein echter Name, kein echter Betrag.
const lies = async (db, key, leer) => { const r = (await db.query("select value from public.app_state where key=$1", [key])).rows[0]; const v = r && r.value; return typeof v === "string" ? JSON.parse(v) : v ?? leer; };
const legen = async (db, key, wert) => { const t = (await db.query("select data_type t from information_schema.columns where table_schema='public' and table_name='app_state' and column_name='value'")).rows[0].t; await db.query(`insert into public.app_state(key,value) values($1,$2::${t}) on conflict (key) do update set value=excluded.value`, [key, JSON.stringify(wert)]); };
const FUNKTION = { 100: "Sicherungsposten", 150: "Sakra", 300: "Schaltantragsteller", 325: "Bahnübergangsposten" };

export async function weltMittel(db) {
  const W = { personen: [], typen: [], psa: 0 }, sd = await lies(db, "app:stammdaten", {}), V = await lies(db, "state:verwaltung", {});
  // Lot 1 : ein Vertrag für jede zweite Person, ein Urlaubskonto für jede dritte
  sd.vertragsWochenstunden = {}; V.urlaubKonto = V.urlaubKonto || {};
  sd.mitarbeiter.forEach((m, i) => { const p = { id: m.id, name: m.name, std: null, urlaub: null }; if (i % 2 === 0) { p.std = 31 + i / 2; sd.vertragsWochenstunden[m.id] = [{ ab: "2026-01-01", stunden: p.std }]; } if (i % 3 === 0) { p.urlaub = 21 + i; V.urlaubKonto[m.id] = { jahr: new Date().getFullYear(), anspruch: p.urlaub, genommen: 2, uebertrag: 0 }; } W.personen.push(p); });
  W.typen = V.dokumentTypen.filter((t) => (t.voraussetzungFuerFunktionen || []).length).map((t) => ({ name: t.name, id: t.id, fuer: FUNKTION[t.voraussetzungFuerFunktionen[0].slice(0, 3)] || t.voraussetzungFuerFunktionen[0].slice(0, 3), n: V.maDokumente.filter((d) => d.typId === t.id && !d.deletedAt).length }));
  W.dokumente = V.maDokumente.filter((d) => !d.deletedAt && W.typen.some((t) => t.id === d.typId)).map((d) => ({ typ: W.typen.find((t) => t.id === d.typId), wer: (sd.mitarbeiter.find((m) => m.id === d.mitarbeiterId) || {}).name })).filter((d) => d.wer);
  // PSA : die ersten Plätze der laufenden Woche
  const mo = new Date(); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7)); const deTag = `${String(mo.getDate()).padStart(2, "0")}.${String(mo.getMonth() + 1).padStart(2, "0")}`;
  const zeile = (await db.query("select key,value from public.app_state where key like 'plan:week:' || $1 || '-%'", [deTag])).rows[0], psaq = {}; W.psa = [];
  if (zeile) { const w = typeof zeile.value === "string" ? JSON.parse(zeile.value) : zeile.value, tag = zeile.key.slice("plan:week:".length); (w.blocks || []).forEach((b, bi) => (b.p || []).forEach((r, pi) => (r || []).forEach((p, d) => { if (p && p[1] && W.psa.length < 12) { psaq[`${tag}_${bi}_${d}_${pi}`] = { ts: new Date().toISOString(), name: p[1] }; W.psa.push(p[1]); } }))); /* gepackt : lib/woche.js#packWeek */ }
  await legen(db, "state:psaq", psaq); await legen(db, "app:stammdaten", sd); await legen(db, "state:verwaltung", V);
  return W;
}
const h = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
export const FELDER = [
  { lot: 1, name: "Vertragsstunden der Person", soll: (W) => W.personen.filter((p) => p.std).map((p) => [p.name, new RegExp(`von ${h(p.std)} Vertragsstunden`)]) },
  { lot: 1, name: "für welche Funktion ein Nachweis verlangt ist", soll: (W) => W.dokumente.map((d) => [d.wer, new RegExp(`Verlangt für [^.]*${d.typ.fuer}`)]) },
  { lot: 1, name: "wie viele Schichten er betrifft", soll: (W) => W.dokumente.map((d) => [`${d.typ.name} – ${d.wer}`, /betrifft \d+ Schicht|diese Woche keine Schicht damit/]) },
  { lot: 1, name: "Urlaub: Anspruch und Rest", soll: (W) => W.personen.filter((p) => p.urlaub).map((p) => [p.name, new RegExp(`noch ${p.urlaub - 2} von ${p.urlaub} Tagen`)]) },
  { lot: 1, name: "PSA vor der Schicht bestätigt", soll: (W) => [...new Set(W.psa)].map((n) => [n, /PSA vor der Schicht: bei [1-9]/]) },
];
