// Z3 · 25.12.2026 — LE MONDE MÉCHANT : la semaine inventée de woche.mjs, plus tout ce que la vraie vie laisse traîner. Tout est inventé, aucun montant réel.
//   Dans la semaine en cours et la suivante : une personne absente encore au plan, une Schicht sans fonction, sans heure, sans personne, une Baustelle sans adresse ou sans nom, une personne inconnue des Stammdaten.
//   Dans chaque liste de l'app : des copies d'une ligne à qui il manque UNE valeur (une copie par valeur, 14 au plus). `leer: true` : le même plan, toutes les autres listes vides.
import { HEUTE, MONTAG, NEUE } from "../planspiel-abnahme-1222/woche.mjs"; import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { emptyBlock, packWeek, unpackWeek } from "../../src/lib/woche.js"; import { leereZeile } from "../../src/modules/einsatzsteuerung/logic.js";
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, z2 = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`, wocheVon = (mo) => `${z2(mo)}-${z2(plus(mo, 6))}.${plus(mo, 6).slice(2, 4)}`;
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x), HOECHSTENS = 14;
/** Une ligne de plus par valeur : la première ligne, sans cette valeur. L'id reste, il devient unique. */
export const luecken = (liste) => { const e = liste.find((x) => objekt(x) && x.id); if (!e) return liste; return [...liste, ...Object.keys(e).filter((k) => k !== "id").slice(0, HOECHSTENS).map((k) => { const { [k]: _weg, ...rest } = structuredClone(e); return { ...rest, id: `${e.id}-ohne-${k}` }; })]; };
export const boese = (v, tiefe = 0) => (Array.isArray(v) ? luecken(v) : objekt(v) && tiefe < 2 ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, boese(x, tiefe + 1)])) : v);
export const geleert = (v, tiefe = 0) => (Array.isArray(v) ? [] : objekt(v) && tiefe < 2 ? Object.fromEntries(Object.entries(v).filter(([, x]) => Array.isArray(x) || !objekt(x)).map(([k, x]) => [k, geleert(x, tiefe + 1)])) : v);
const kasten = (titel, adresse, tage) => { const k = emptyBlock(); k.addr = adresse; k.pers = []; for (const d of [0, 1, 2, 3, 4, 5, 6]) { k.titles[d] = titel; Object.assign(k.days[d], { uhrzeit: "07:00-15:00", kunde: "Kunde Eins", anr: "A-9666", pnr: "P-9001", tp: "", ap: "", status: "", ...tage }); } return k; };
const zeile = (felder) => { const z = leereZeile(); for (const d of [0, 1, 2, 3, 4, 5, 6]) z.perDay[d] = { ...z.perDay[d], ...felder }; return z; };

export const weltBoese = ({ leer = false } = {}) => async (db) => {
  const als = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]), fehler = []; await als(null);
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const [ABWESEND, DA] = [NEUE[14], NEUE[11]];
  for (const mo of [MONTAG, plus(MONTAG, 7)]) {
    const tag = wocheVon(mo), alt = await hol("plan:week:" + tag); if (!alt) { fehler.push("semaine absente " + tag); continue; } const w = unpackWeek(alt);
    const a = kasten("Ohnort Bahnhof", "", {}); a.pers = [zeile({ funktion: "100 SI", gemeldet: ABWESEND.name, maId: ABWESEND.id }), zeile({ funktion: "", gemeldet: DA.name, maId: DA.id }), zeile({ funktion: "150 SA", gemeldet: "", maId: "" })];
    const b = kasten("", "", { uhrzeit: "", kunde: "", anr: "", pnr: "" }); b.pers = [zeile({ funktion: "", gemeldet: "Unbekannte Übungsperson", maId: "" }), zeile({ funktion: "100 SI", gemeldet: "Frühere Übungsperson", maId: "gibt-es-nicht" })];
    const c = kasten("Zeitlos Übung", "Erfundener Weg 1", { uhrzeit: "" }); c.pers = [];
    w.blocks.push(a, b, c); const roh = packWeek(w); await setz("plan:week:" + tag, roh); await db.query("delete from public.plan_wochen where tag = $1", [tag]).catch((e) => fehler.push("plan_wochen: " + e.message));
    await als(KONTEN.find((x) => x.drole === "master")); await db.exec("set role authenticated");
    try { const r = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(roh)])).rows[0].r; if (!r || !r.ok) fehler.push(`${tag}: ` + JSON.stringify(r).slice(0, 160)); } catch (e) { fehler.push(`${tag}: ` + e.message.slice(0, 160)); }
    await db.exec("reset role"); await als(null);
  }
  const listen = (await db.query("select key from public.app_state where key like 'state:%' or key = 'app:stammdaten' order by key")).rows.map((r) => r.key); let n = 0;
  for (const key of listen) {
    let v = await hol(key); if (v == null) continue;
    if (key === "app:stammdaten") { v = { ...v, mitarbeiter: luecken(v.mitarbeiter) }; await setz(key, v); continue; }   // les personnes restent dans les deux mondes
    if (key === "state:dokumente" && Array.isArray(v)) v = v.slice(0, 12).map((d) => ({ ...d, positionen: (d.positionen || []).slice(0, 1).map((p) => ({ ...p, text: "Übung" })) }));   // le poids (8 Mo) sert aux mesures de vitesse, pas ici
    const neu = leer ? geleert(v) : boese(v);
    if (key === "state:antraege" && Array.isArray(neu)) neu.push({ id: "boese-krank", typ: "krank", maId: ABWESEND.id, name: ABWESEND.name, status: "genehmigt", erstellt: new Date(Date.now() - 30 * 36e5).toISOString(), von: plus(HEUTE, -2), bis: plus(HEUTE, 12), detail: "Krank (Übung)" });
    await setz(key, neu); n++;
  }
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const s of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [s]).catch((x) => fehler.push(s + ": " + x.message.slice(0, 80)));
  return `monde méchant (${leer ? "listes vides" : "valeurs manquantes"}) : ${n} listes${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
