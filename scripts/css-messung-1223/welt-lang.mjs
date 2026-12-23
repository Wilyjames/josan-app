// CSS-MESSUNG 1223 — LA SCÈNE PLEINE (ordre du Chef, 23.12.) : les écrans avec des données qui remplissent. Longs noms de personnes et de
// chantiers (BANK_WELT=lang dans woche.mjs), des demandes avec plusieurs Schichten, une pièce jointe non ouverte, une Rückfrage. Tout est inventé.
// messen.mjs --voll ; ailleurs : process.env.BANK_WELT = "lang" AVANT d'importer bank.mjs, puis bankStarten({ …, welt: weltLang() }).
import { MONTAG, NEUE } from "./../planspiel-abnahme-1222/woche.mjs";
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weltLang = () => async (db) => {
  await db.query("select set_config('request.jwt.claims', '', false)"); const vor = (h) => new Date(Date.now() - h * 36e5).toISOString(), mo = plus(MONTAG, 7);
  const hol = async (k, leer) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : leer; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const a = (id, typ, i, status, mehr = {}) => ({ id: "lang-" + id, typ, maId: NEUE[i].id, name: NEUE[i].name, status, erstellt: vor(30), detail: "", ...mehr });
  const lang = "Familienfeier in Beispielhausen, die Anreise ist schon am Vorabend nötig; eine Vertretung aus der eigenen Kolonne wäre möglich (erfunden)";
  await setz("state:antraege", [...(await hol("state:antraege", [])),
    a("u1", "urlaub", 0, "eingereicht", { art: "Urlaub", von: mo, bis: plus(mo, 2), detail: lang }), a("u2", "urlaub", 2, "eingereicht", { art: "Urlaub", von: mo, bis: plus(mo, 4), detail: lang, fileId: "lang-datei", fname: "einladung_familienfeier_beispielhausen_erfunden.pdf" }),
    a("u3", "urlaub", 4, "in_pruefung", { art: "Unbezahlter Urlaub", von: mo, bis: plus(mo, 3) }), a("u4", "urlaub", 3, "rueckfrage", { art: "Urlaub", von: plus(mo, 1), bis: plus(mo, 4), detail: lang }),
    a("k1", "krank", 5, "eingereicht", { von: mo, bis: plus(mo, 4), fileId: "lang-au", fname: "arbeitsunfaehigkeit_erfunden.jpg" }), a("g1", "gespraech", 6, "eingereicht", { detail: lang }), a("s1", "sonstige", 7, "eingereicht", { detail: lang }),
  ]);
  const sa = await hol("state:sonstige_antraege", { antraege: [], checkins: [] }), t = (id, typ, i, status, mehr) => ({ id: "lang-" + id, mitarbeiterId: NEUE[i].id, name: NEUE[i].name, typ, betrag: null, schichtRef: null, zielMitarbeiterId: NEUE[i + 1].id, grund: lang, status, bearbeitetVon: null, bearbeitungNotiz: null, createdAt: vor(20), updatedAt: vor(20), ...mehr });
  await setz("state:sonstige_antraege", { ...sa, antraege: [...(sa.antraege || []), t("t1", "tausch", 0, "beantragt"), t("t2", "tausch", 2, "rueckfrage"), t("t3", "tausch", 5, "pruefung")] });
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], fehler = []; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(k + ": " + e.message.slice(0, 80)));
  return `welt-lang : 7 demandes, 3 échanges${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
