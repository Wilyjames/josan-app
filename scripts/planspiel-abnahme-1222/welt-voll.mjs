// K8 · 23.12.2026 — LE MONDE OÙ TOUT EST REMPLI : la semaine inventée de woche.mjs, plus ce qu'il faut pour qu'un remplacement soit vraiment faisable à « Testdorf BÜ ».
// La personne de l'équipe annule le matin même ; sa remplaçante a la qualification contrôlée, la disponibilité déclarée, un permis, une voiture, 160 km de route lus et un lit attribué.
// Rien n'est écrit dans woche.mjs : les autres recettes gardent leurs sommes. Toutes les personnes et tous les lieux sont inventés ; 1 = une place tenue, jamais un montant.
//   import { weltVoll, VOLL } from "./welt-voll.mjs"; const bank = await bankStarten({ karte, an, welt: weltVoll() }); const s = await bank.sitzung({ person: VOLL.absage.id, breite: 390, planspiel: false, uhr: VOLL.uhr });
//   ohne: ["bett"|"km"|"schein"|"verf"|"nachweis"|"fahrzeug"] enlève une chose, pour voir ce que l'app et la ville en disent.
import { BAUSTELLEN, HEUTE, MONTAG, NEUE } from "./woche.mjs"; import { KONTEN } from "../r33/boot-bank/welt.mjs"; import { berlinMinuten } from "../../src/modules/v2/kern/zeit.js";
const ALT = [["enno-sandmark", "Enno Sandmark"], ["linus-tannreich", "Linus Tannreich"], ["arvid-brachfeld", "Arvid Brachfeld"], ["sverre-morgental", "Sverre Morgental"], ["joris-fernbach", "Joris Fernbach"]].map(([id, name]) => ({ id, name })), P = [...ALT, ...NEUE];
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const D = BAUSTELLEN.find((b) => b.id === "D"), heuteNr = Math.round((Date.parse(HEUTE) - Date.parse(MONTAG)) / 864e5), nr = D.tage.find((d) => d >= heuteNr) ?? null;   // le prochain jour où le chantier travaille, cette semaine
export const VOLL = Object.freeze({ da: nr != null, tag: nr == null ? null : plus(MONTAG, nr), tagNr: nr, block: BAUSTELLEN.indexOf(D), baustelle: D.name, von: D.u.slice(0, 5), funktion: D.team[0][0], km: 160, absage: P[4], ersatz: P[15], kollege: P[11], haus: "Haus Testdorf (Übung)", fahrzeug: "pa-fz-8",
  uhr: nr == null ? null : new Date(berlinMinuten(plus(MONTAG, nr), "04:40") * 60000) });
for (const [i, p] of [VOLL.absage, VOLL.ersatz, VOLL.kollege].entries()) if (!KONTEN.some((k) => k.person === p.id)) KONTEN.push({ id: `00000000-0000-4000-8000-00000000f0${10 + i}`, email: `person-${p.id}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: p.id });

export const weltVoll = ({ ohne = [] } = {}) => async (db) => {
  if (!VOLL.da) throw new Error("welt-voll : le chantier ne travaille plus cette semaine (il faut un jour du lundi au vendredi)");
  const mit = (x) => !ohne.includes(x), { absage: A, ersatz: E, kollege: K, baustelle, tag } = VOLL, vor = new Date(Date.now() - 48 * 36e5).toISOString();
  await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k, leer) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : leer; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  for (const k of KONTEN.filter((x) => x.person)) { await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.person]); }
  // disponibilité : toute l'équipe et la remplaçante, ce jour-là
  const verf = await hol("state:verf", {}); for (const p of [A, K, ...(mit("verf") ? [E] : [])]) verf[p.id] = { ...(verf[p.id] || {}), [tag]: "ja" }; await setz("state:verf", verf);
  // qualification et pièce contrôlée
  const v = await hol("state:verwaltung", {}); if (mit("nachweis")) { v.maFunktionen[E.id] = [VOLL.funktion, "100 SI"]; v.maDokumente.push({ id: "voll-buep", mitarbeiterId: E.id, typId: "dt-buep", ausgestelltAm: plus(tag, -300), ablaufAm: plus(tag, 300), notiz: null, deletedAt: null, createdAt: vor, pruefung: { status: "geprueft", wer: "Verwaltung (Übung)", am: vor, notiz: null } }); } await setz("state:verwaltung", v);
  // permis et voiture
  const f = await hol("state:fuhrpark", {}); if (mit("schein")) f.fuehrerscheine[E.id] = { id: "voll-fs", maId: E.id, nummer: "UEB-2000", klassen: "B", gueltigBis: plus(tag, 900), geprueftAm: vor, createdAt: vor };
  if (mit("fahrzeug")) { f.fahrzeuge.find((x) => x.id === VOLL.fahrzeug).mitarbeiterId = E.id; f.zuordnungen.push({ id: "voll-zu", fahrzeugId: VOLL.fahrzeug, mitarbeiterId: E.id, mitarbeiterName: E.name, von: vor, bis: null }); } await setz("state:fuhrpark", f);
  // la route : une Tankanfrage de la remplaçante vers ce chantier
  if (mit("km")) { const t = await hol("state:fuelreq", {}); t.anfragen.push({ ...structuredClone(t.anfragen[0]), id: "voll-kf", maId: E.id, maName: E.name, name: E.name, startAdresse: E.start, zielAdresse: D.adr, baustellen: [baustelle], kmEinfach: VOLL.km, kmBerechnet: VOLL.km, createdAt: vor, clientRequestId: "voll-kf" }); await setz("state:fuelreq", t); }
  // les lits : une maison à ce chantier ; l'équipe y dort, et la remplaçante aussi (si « bett »)
  const u = await hol("state:unterkunft", { unterkuenfte: [] }), wer = [A, K, ...(mit("bett") ? [E] : [])];
  u.unterkuenfte.push({ id: "voll-uk", name: VOLL.haus, adresse: "Erfundene Allee 4, Testdorf", baustelle, entfernungKm: 2, plaetze: 4, betten: ["Bett 1", "Bett 2", "Bett 3", "Bett 4"], kostenMonat: 1, vertragsBeginn: plus(tag, -30), vertragsEnde: plus(tag, 60), kontakt: "Erfundener Kontakt", eigentuemer: "Erfunden", notiz: "", dateien: [], belegungen: wer.map((p, i) => ({ id: `voll-b${i}`, maId: p.id, name: p.name, von: plus(tag, -1), bis: plus(tag, 3), bett: `Bett ${i + 1}` })), zahlungen: [], ts: vor }); await setz("state:unterkunft", u);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0], fehler = []; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch((e) => fehler.push(k + ": " + e.message.slice(0, 80)));
  return `welt-voll : ${tag}, ${baustelle}, ${A.name} → ${E.name}${ohne.length ? ", ohne " + ohne.join(", ") : ""}${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};
