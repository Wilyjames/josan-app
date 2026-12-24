// MA-TELEFON 24.12.2026 — UNE ANNÉE DE MITARBEITER, INVENTÉE : 12 mois de semaines, 40 Nachweise, 60 lignes par liste, tout au nom du compte d'essai.
// Sert à voir quelles pages du téléphone grandissent sans fin. Copié de la scène inventée, avec un numéro et une date plus ancienne ; rien de réel.
//   node scripts/ma-telefon-1223/offen.mjs --karte <CLES.tsv> --port 4713 --dist <build> --welt gross
const pad = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag.getTime() + 6 * 86400000);
  return `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
const lies = (v) => (typeof v === "string" ? JSON.parse(v) : v), klon = (x) => JSON.parse(JSON.stringify(x));
const IDS = /^(id|clientRequestId|nr|nummer|transaktionId|anfrageId)$/, WER = /^(maId|mitarbeiterId|empfaengerId)$/, NAME = /^(maName|mitarbeiterName|empfaenger|wer)$/;
const vor = (s, n) => { const d = new Date(s.slice(0, 10) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10) + s.slice(10); };
const alt = (x, i, tage) => (Array.isArray(x) ? x.map((y) => alt(y, i, tage)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, IDS.test(k) && typeof v === "string" && v ? `${v}-j${i}` : alt(v, i, tage)])) : typeof x === "string" && /^20\d\d-\d\d-\d\d/.test(x) ? vor(x, i * tage) : x);
export const LISTEN = { "state:antraege": [["", 60, 6]], "state:sonstige_antraege": [["antraege", 40, 9], ["checkins", 60, 6]], "state:fuelreq": [["anfragen", 60, 6], ["transaktionen", 60, 6], ["belege", 60, 6]], "state:verwaltung": [["maDokumente", 40, -20]],
  "state:material": [["bewegungen", 60, 6], ["rueckgaben", 30, 12]], "state:msgs": [["", 100, 3]], "state:brett": [["", 30, 12]], "state:fahrgemeinschaft": [["fahrten", 60, 6]], "state:fahrgemeinschaften": [["fahrgemeinschaften", 60, 6]], "state:qualis": [["", 40, -20]], "state:fuhrpark": [["ereignisse", 30, 12]] };
export const weltMaGross = ({ person = "enno-sandmark", monate = 12 } = {}) => async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)"); const fehler = [];
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? lies(r.value) : null; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const name = (await hol("app:stammdaten")).mitarbeiter.find((m) => m.id === person).name;
  const mein = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, WER.test(k) ? person : NAME.test(k) || (k === "name" && ("maId" in x || "mitarbeiterId" in x)) ? name : v]));
  const fuellen = (l, n, tage) => { const m = l.filter((x) => WER.test(Object.keys(x).find((k) => WER.test(k)) || "") && Object.values(x).includes(person)), v = m.length ? m : l; return v.length ? [...l, ...Array.from({ length: Math.max(0, n - m.length) }, (_, i) => mein(alt(klon(v[i % v.length]), i + 1, tage)))] : l; };
  for (const [key, was] of Object.entries(LISTEN)) { let v = await hol(key); if (!v) { fehler.push(key + " fehlt"); continue; } for (const [feld, n, tage] of was) { if (!feld) v = fuellen(v, n, tage); else if (Array.isArray(v[feld])) v = { ...v, [feld]: fuellen(v[feld], n, tage) }; } await setz(key, v); }
  // les semaines d'avant : douze mois, chacune copiée d'une semaine de la scène ; ce qui est rangé par semaine suit
  const index = await hol("plan:index"), vorlage = await hol("plan:week:" + index[Math.floor(index.length / 2)]), heute = new Date(), montag = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7)), neu = [];
  for (let i = 1; i <= Math.ceil(monate * 4.35); i += 1) { const m = new Date(montag.getFullYear(), montag.getMonth(), montag.getDate() - 7 * i), tag = wochenTag(m); if (index.includes(tag)) continue; await setz("plan:week:" + tag, { ...klon(vorlage), tag, monday: m.toISOString() }); neu.push(tag); }
  await setz("plan:index", [...neu.reverse(), ...index]);
  for (const key of ["state:conf2", "state:durchfuehrung", "state:wa", "state:ist", "state:ln", "state:anwesen"]) { const v = await hol(key); if (!v) continue; const von = Object.keys(v)[0].split(/[_|]/)[0], teil = Object.entries(v).filter(([k]) => k.startsWith(von)); for (const t of neu) for (const [k, w] of teil) v[t + k.slice(von.length)] = w; await setz(key, v); }
  const chef = (await db.query("select id from public.profiles where drole = 'master' limit 1")).rows[0]; await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: chef.id, role: "authenticated" })]); await db.exec("set role authenticated");
  for (const t of neu) { const p = await hol("plan:week:" + t); await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null)", [t, JSON.stringify(p)]).catch((e) => fehler.push(t + ": " + e.message)); }
  await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(`${k}: ${e.message}`));
  return `ein Jahr Mitarbeiter : ${neu.length} Wochen dazu${fehler.length ? " — Fehler: " + [...new Set(fehler)].slice(0, 6).join(" | ") : ""}`;
};
