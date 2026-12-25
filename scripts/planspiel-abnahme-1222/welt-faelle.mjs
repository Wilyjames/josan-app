// Z3 · 23.12.2026 — LE MONDE OÙ CHAQUE SORTE DE DÉCISION EXISTE : la semaine inventée de woche.mjs, plus les six sortes qui y manquent
// (Niemand eingeteilt, Zusage abgelehnt, Absage gemeldet, Pflicht vor dem Einsatz, Fahrzeug benötigt, Unterkunft). Rien n'est écrit dans woche.mjs. Tout est inventé, aucun montant.
//   import { weltFaelle } from "./welt-faelle.mjs"; const bank = await bankStarten({ karte, an, welt: weltFaelle() });
//   tuevBis: n → le TÜV du véhicule libre (XX-UE 107) finit dans n jours, pour voir qu'il n'est pas proposé au-delà.
import { BAUSTELLEN, HEUTE, MONTAG, NEUE } from "./woche.mjs"; import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { emptyBlock, packWeek, unpackWeek, weekEinsaetze } from "../../src/lib/woche.js"; import { leereZeile } from "../../src/modules/einsatzsteuerung/logic.js"; import { wKey } from "../../src/modules/bestaetigung/logic.js"; import { sKey } from "../../src/lib/schichtKern.js";
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, z2 = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`, WOCHE = `${z2(MONTAG)}-${z2(plus(MONTAG, 6))}.${plus(MONTAG, 6).slice(2, 4)}`;
const NR = Math.round((Date.parse(HEUTE) - Date.parse(MONTAG)) / 864e5), TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
export const LEER = "Lindental Abzweig";
export const weltFaelle = ({ tuevBis = null } = {}) => async (db) => {
  if (NR > 4) throw new Error("welt-faelle : il faut un jour du lundi au vendredi (les Schichten à venir de cette semaine servent)");
  const als = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]); await als(null);
  const hol = async (k, leer) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : leer; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const vor = (h) => new Date(Date.now() - h * 36e5).toISOString(), fehler = [], morgen = NR + 1;
  // ① Niemand eingeteilt : un chantier de plus, deux jours, une fonction demandée, aucune personne. La semaine est réécrite par la vraie porte.
  const w = unpackWeek(await hol("plan:week:" + WOCHE)), k = emptyBlock(), zeile = leereZeile(); k.addr = "Abzweig Lindental"; k.pers = [zeile];
  for (const d of [morgen, morgen + 1].filter((x) => x < 7)) { zeile.perDay[d] = { ...zeile.perDay[d], funktion: "100 SI", gemeldet: "" }; k.titles[d] = LEER; Object.assign(k.days[d], { uhrzeit: "07:00-15:00", kunde: "Kunde Eins", anr: "A-9007", pnr: "P-9001", sid: `pa-faelle-G${d}`, tp: `Treffpunkt ${LEER}`, ap: "Erfundene Bauleitung", status: "" }); }
  w.blocks.push(k); const roh = packWeek(w); await setz("plan:week:" + WOCHE, roh); await db.query("delete from public.plan_wochen where tag = $1", [WOCHE]).catch((e) => fehler.push("plan_wochen: " + e.message));
  await als(KONTEN.find((x) => x.drole === "master")); await db.exec("set role authenticated");
  try { const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [WOCHE, JSON.stringify(roh)])).rows[0].r; if (!r || !r.ok) fehler.push("plan: " + JSON.stringify(r).slice(0, 160)); } catch (e) { fehler.push("plan: " + e.message.slice(0, 160)); }
  await db.exec("reset role"); await als(null);
  // ② Zusage abgelehnt : le samedi à « Übungstal Tunnel »
  const F = BAUSTELLEN.findIndex((b) => b.id === "F"), e = weekEinsaetze(unpackWeek(roh)).find((x) => x.block === F && x.tag === 5 && x.pi === 1), conf2 = await hol("state:conf2", {}), wk = wKey(WOCHE, NEUE[9].name);
  conf2[wk] = conf2[wk] || { ts: vor(20), schichten: {} }; conf2[wk].schichten[sKey(e)] = { st: "abgelehnt", ts: vor(20), quelle: "app", grund: "Termin (erfunden)" }; await setz("state:conf2", conf2);
  // ③ Absage gemeldet : un message, le plan ne bouge pas
  const A = BAUSTELLEN[0], pa = NEUE[1], tagA = plus(MONTAG, morgen), msgs = await hol("state:msgs", []);
  msgs.push({ id: "faelle-absage", maId: pa.id, name: pa.name, from: "ma", topic: "allgemein", text: `✋ ABSAGE · ${A.name} · ${TAGE[morgen]} ${z2(tagA)}.${tagA.slice(0, 4)}: Übung`, ts: vor(1), rd: false, rm: false }); await setz("state:msgs", msgs);
  if (tuevBis != null) { const f = await hol("state:fuhrpark", {}); f.fahrzeuge.find((x) => x.id === "pa-fz-8").tuevBis = plus(HEUTE, tuevBis); await setz("state:fuhrpark", f); }
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const s of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [s]).catch((x) => fehler.push(s + ": " + x.message.slice(0, 80)));
  // ④ ⑤ les faits que le Zwilling mesure la nuit (origine « ereignis » : l'app referme au démarrage un fait « kompass » qu'elle ne mesure pas elle-même) ; ⑥ un lit décidé, aucune maison
  const fakt = (id, regel, titel, frist, inhaber, daten) => db.query("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, schwere, inhaber) values ($1, 'ereignis', $2, $2, $3, $4, $5, 'rot', $6) on conflict (id) do nothing", [id, regel, titel, JSON.stringify(daten), frist, inhaber]);
  await fakt(`ereignis:pflicht_vor_einsatz:person-${NEUE[8].id}:bahnerdung`, "pflicht_vor_einsatz", "Pflicht vor dem Einsatz fehlt", plus(MONTAG, 5), ["verwaltung"], { objekte: ["Nachweis Bahnerdung (Übung)"], baustelle: BAUSTELLEN[F].name, ursache: "In der Akte liegt kein Nachweis.", stand: "fehlt" }).catch((x) => fehler.push("pflicht: " + x.message));
  await fakt(`fz-bedarf:${MONTAG}:${NEUE[6].id}:${plus(MONTAG, morgen)}_${plus(MONTAG, morgen + 1)}`, "fahrzeug_bedarf", "Fahrzeug benötigt", plus(MONTAG, morgen), ["fuhrpark"], { baustelle: BAUSTELLEN[3].name, ursache: "Im Wochenplan ist „Auto“ angekreuzt." }).catch((x) => fehler.push("bedarf: " + x.message));
  // Dans l'état (la table suit par son miroir) : posée dans la seule table, la ligne était effacée dès que l'app écrivait ses propres Kandidaten. Une personne SANS lit : NEUE[4] dort déjà à la « Pension Probe ».
  const uk = await hol("state:unterkunft_entscheidungen", {}); await setz("state:unterkunft_entscheidungen", { ...uk, entscheidungen: [...(uk.entscheidungen || []), { id: "faelle-uk", mitarbeiterId: NEUE[5].id, mitarbeiterName: NEUE[5].name, baustelle: BAUSTELLEN[2].name, von: plus(MONTAG, morgen), bis: plus(MONTAG, morgen + 1), wahl: "unterkunft", schritt: "gewaehlt", angebotName: "Pension Erfunden", quelle: "Übung", kostenEuro: 1, entschiedenVon: "Übung", ts: vor(30) }] }).catch((x) => fehler.push("unterkunft: " + x.message));
  return `welt-faelle : ${WOCHE}${tuevBis == null ? "" : `, TÜV XX-UE 107 bis ${plus(HEUTE, tuevBis)}`}${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
