// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LES CAS DE L'AUDIT (C4 à C7, AU-4.2e à h, AU-2.4) posés sur la semaine INVENTÉE de
//  scripts/planspiel-abnahme-1222 (24 personnes, 6 Baustellen). Aucun vrai nom, aucun montant.
//  « übermorgen » = le premier jour, après aujourd'hui, où A, B et C travaillent toutes les trois (C : lundi à jeudi, la nuit).
//   C4 : Probeheim (22:00–06:00) a 4 lits ; le seul remplaçant disponible n'a son lit que jusqu'à la VEILLE.
//   C6 : une seule Funkgerät, demandée le même jour, aux mêmes heures, par Musterstadt et par Beispielhausen.
//   C7 : le SiPo-Schein d'une personne et le permis du conducteur de Probeheim finissent le jour du départ, avant la fin de la nuit.
// ============================================================
import { unpackWeek, packWeek } from "../../src/lib/woche.js";
import { FS_TYP_ID } from "../../src/lib/befaehigungen.js";
import { HEUTE, MONTAG, BAUSTELLEN, NEUE } from "../planspiel-abnahme-1222/woche.mjs";

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const ALT = [["enno-sandmark", "Enno Sandmark"], ["linus-tannreich", "Linus Tannreich"], ["arvid-brachfeld", "Arvid Brachfeld"], ["sverre-morgental", "Sverre Morgental"], ["joris-fernbach", "Joris Fernbach"]].map(([id, name]) => ({ id, name }));
export const P = [...ALT, ...NEUE];
const wtag = (HEUTE_) => (new Date(`${HEUTE_}T12:00:00Z`).getUTCDay() + 6) % 7;
/** Le jour des cas : au plus deux jours après aujourd'hui, jeudi au plus tard. Après mercredi soir : pas de cas possible cette semaine. */
export const TAG_NR = Math.min(3, wtag(HEUTE) + 2), TAG = plus(MONTAG, TAG_NR), MOEGLICH = TAG > HEUTE;
export const tt = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
export const T = (n) => plus(TAG, n);
export const ERSATZ = P[15], AUSFALL_C = P[9], ORT = Object.fromEntries(BAUSTELLEN.map((b) => [b.id, b.name]));

export async function faelleSaeen(db, { konten, nachweisEndet = false, scheinEndet = false, funkUmbuchen = false }) {
  const q = async (s, p) => (await db.query(s, p)).rows;
  const holen = async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); const v = r.length ? r[0].value : null; return typeof v === "string" ? JSON.parse(v) : v; };
  const kv = (k, w) => q("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(w)]);
  const als = (k) => q("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]);
  await als(null);
  // la semaine : la radio demandée deux fois
  const tag = (await q("select key from public.app_state where key like 'plan:week:%'")).map((r) => r.key).find((k) => k.startsWith(`plan:week:${MONTAG.slice(8, 10)}.${MONTAG.slice(5, 7)}-`) && k.endsWith(plus(MONTAG, 6).slice(2, 4)));
  const w = unpackWeek(await holen(tag));
  for (const b of w.blocks) if ([ORT.A, ORT.B].includes(b.titles[TAG_NR]) && !b.mat.some((x) => x.artikelId === "w2-funk" || /Funkgerät/.test(x.name))) b.mat.push({ tag: TAG_NR, name: "Funkgerät (Übung)", artikelId: "w2-funk", menge: "1", status: "", standort: "" });
  const roh = packWeek(w); await kv(tag, roh);
  await q("delete from public.plan_wochen where tag = $1", [tag.slice(10)]).catch(async () => { await q("delete from public.plan_wochen"); });
  await als(konten.find((k) => k.drole === "master")); await db.exec("set role authenticated");
  const r = (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag.slice(10), JSON.stringify(roh)]))[0].r;
  await db.exec("reset role"); await als(null);
  if (!r || !r.ok) throw new Error("semaine : " + JSON.stringify(r).slice(0, 300));
  const m = await holen("state:material");
  m.inventar = m.inventar.filter((x) => x.id !== "w2-funk"); m.inventar.push({ id: "w2-funk", name: "Funkgerät (Übung)", kategorie: "kommunikation", einheit: "Stück", bestand: 1, mindest: 0, preis: 1, standort: "Übungslager", notiz: null, createdAt: `${T(-90)}T08:00:00Z` });
  // C6, second temps : une deuxième radio existe, mais elle est restée sur une Baustelle dont la semaine est finie
  m.bewegungen = m.bewegungen.filter((b) => b.id !== "w2-funk-aus");
  if (funkUmbuchen) { m.inventar.find((x) => x.id === "w2-funk").bestand = 2; m.bewegungen.push({ id: "w2-funk-aus", artikelId: "w2-funk", typ: "ausgabe", menge: 1, baustelle: ORT.E, wer: "Lager (Übung)", empfaenger: P[3].name, empfaengerId: P[3].id, ts: `${plus(HEUTE, -2)}T08:00:00Z` }); }
  m.inventar.find((x) => x.id === "pa-m4").bestand = 10;   // les Handlampen de Probeheim suffisent : seul le cas étudié manque
  for (const b of m.bewegungen) if (!b.empfaengerId) { const p = P.find((x) => x.name === b.empfaenger); if (p) b.empfaengerId = p.id; }   // l'app connaît le porteur par son id : sans lui, elle refuse la Rückgabe
  await kv("state:material", m);
  const fp = await holen("state:fuhrpark"); fp.fahrzeuge.find((x) => x.id === "pa-fz-2").tuevBis = T(200); fp.fuehrerscheine = {}; await kv("state:fuhrpark", fp);
  // les lits de Probeheim : 2, 9 et 10 ont le leur ; le quatrième est au remplaçant jusqu'à la veille, puis à quelqu'un d'autre
  const u = await holen("state:unterkunft"), c = u.unterkuenfte.find((x) => x.baustelle === ORT.C), bel = (i, bett, von, bis) => ({ id: `w2-b${i}`, maId: P[i].id, name: P[i].name, von, bis, bett });
  Object.assign(c, { plaetze: 4, betten: [1, 2, 3, 4].map((n) => `Bett ${n}`), belegungen: [bel(2, "Bett 1", T(-9), T(4)), bel(9, "Bett 2", T(-9), T(4)), bel(10, "Bett 3", T(-9), T(4)), bel(15, "Bett 4", T(-2), T(-1)), bel(16, "Bett 4", TAG, T(4))] });
  await kv("state:unterkunft", u);
  // les Krankmeldungen de la semaine partent : elles laisseraient des postes vides qui prendraient le seul remplaçant
  await kv("state:antraege", (await holen("state:antraege")).filter((a) => a.typ !== "krank"));
  // qui peut remplacer : seul P15 a dit oui ; les autres sans Schicht ont dit non (toute la semaine)
  const verf = {}; for (const i of [15, 16, 17, 19, 20, 21, 22, 23]) verf[P[i].id] = Object.fromEntries(Array.from({ length: 7 }, (_, d) => [plus(MONTAG, d), i === 15 ? "ja" : "nein"]));
  await kv("state:verf", verf);
  // les permis de conduire, là où l'app les range (les Dokumente) ; ceux de C7 finissent le jour du départ
  const v = await holen("state:verwaltung"); v.maDokumente = v.maDokumente.filter((d) => d.typId !== FS_TYP_ID);
  for (const d of v.maDokumente) if (d.mitarbeiterId === P[10].id && d.typId === "dt-si") d.ablaufAm = nachweisEndet ? TAG : T(300);
  for (const i of [0, 1, 2, 3, 4, 13]) v.maDokumente.push({ id: `dok-fs-${P[i].id}`, typId: FS_TYP_ID, mitarbeiterId: P[i].id, fuehrerschein: { nummer: "ERFUNDEN", klasse: "B" }, pruefung: { status: "geprueft", wer: "Übung", am: `${T(-30)}T08:00:00Z` }, ausgestelltAm: T(-900), ablaufAm: scheinEndet && i === 2 ? TAG : T(800), deletedAt: null, createdAt: `${T(-90)}T08:00:00Z` });
  await kv("state:verwaltung", v);
  await kv("state:qualis", (await holen("state:qualis")).map((x) => (x.maId === P[10].id ? { ...x, ablauf: nachweisEndet ? TAG : T(300) } : x)));
  // les trajets avec les mots de l'app (FG_STATUS), et la zusage de chacun
  const fg = await holen("state:fahrgemeinschaften");
  for (const x of fg.fahrgemeinschaften) { if (x.status === "durchgefuehrt") x.durchgefuehrt = true; x.status = "Bestätigt"; x.empfangen = Object.fromEntries((x.mitfahrer || []).map((m) => [m.maId, true])); }
  await kv("state:fahrgemeinschaften", fg);
  return { tag: tag.slice(10), fehler: await angleichen(db) };
}

/** Les tables miroir suivent les états posés. */
async function angleichen(db) {
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], f = [];
  for (const s of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [s]).catch((e) => f.push(`${s}: ${String(e.message).slice(0, 80)}`));
  return f;
}
/** Ce que les chemins changent (une vraie action enregistrée) : photographié avant, reposé pour la largeur suivante. */
const GEAENDERT = ["state:material", "state:fuelreq", "state:fuhrpark", "state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege", "state:unterkunft"];
export async function bildNehmen(db) { return (await db.query("select key, value from public.app_state where key = any($1)", [GEAENDERT])).rows; }
export async function bildStellen(db, bild) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  for (const r of bild) await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [r.key, typeof r.value === "string" ? r.value : JSON.stringify(r.value)]);
  return angleichen(db);
}
