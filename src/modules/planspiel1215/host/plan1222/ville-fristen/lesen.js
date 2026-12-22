// ============================================================
//  VILLE-FRISTEN — LA LECTURE (rien n'est écrit) : ce que l'app tient déjà, plus quatre registres que la ville ne lit pas.
//   · semaines, absences, Stammdaten : la vue ouverte (hand/fenster.js), sinon la lecture de la ville (app._q.leitstand) et appStand ;
//   · Fahrten + Fahrgemeinschaften, Unterkünfte + Verträge, Fuhrpark, Aufgaben : les dépôts existants (portes de hand/porten.js).
//  Un registre tombé ou interdit au profil = « nicht gelesen » (jamais une liste vide). Aucun motif d'absence, aucun montant ne sort d'ici.
//  STAND = { jetzt, namen, annahmen, dienste, fahrten, haeuser, nachweise, fahrzeuge, gelesen:{plan,abwesenheit,fahrten,unterkunft,nachweise,fuhrpark}, gelesenAm }
//   dienste[] = { id, weekTag, block, iso, baustelle, von, bis, posten:[{ tag, pi, person, maId, funktion, besetzt, fehlt, bestaetigt, stunden }] }
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../../../../../lib/woche.js";
import { offenePosten } from "../../../../../lib/planung/wochenVorschlag.js";
import { istKeinName } from "../../../../../lib/dispo/wocheErsetzenPlan.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { appStand, appStandSelbst } from "../../../../v2/anschluss/appStand.js";
import { abwesendAm, qualifikationAm } from "../../../../v2/anschluss/juges/richter.js";
import { vertragsZeitraum, kuendigungsDeadline } from "../../../../unterkunft/logic.js";
import { handFenster } from "../hand/fenster.js";
import { echtePorten } from "../hand/porten.js";
import { namenNachRecht } from "../../namenRecht.js";
import { verborgenFuer } from "./rechte.js";
import { PLANSPIEL_PROFILE } from "../../schalter.js";
import { txt, liste, minute, plusTage, tagVon, UHR } from "./zeit.js";
import { HORIZONT_TAGE } from "./optionen.js";

export const jetztMinute = () => Math.floor(Date.now() / 60000);
/** Le lundi à Berlin, quel que soit le fuseau de l'appareil. */
const montagVon = (w) => { const m = w && w.monday ? Math.floor(new Date(w.monday).getTime() / 60000) : NaN; return Number.isInteger(m) ? tagVon(m) : ""; };
const still = (f) => { try { return f() || []; } catch (e) { console.warn("[ville-fristen] Woche nicht lesbar:", e && e.message); return []; } };
const klein = (s) => txt(s).toLowerCase();
const dauerStd = (von, bis) => { const f = (u) => { const m = UHR.exec(txt(u)); return m ? +m[1] * 60 + +m[2] : null; }, a = f(von), b = f(bis); return a == null || b == null ? 0 : ((b - a + 1440) % 1440) / 60; };

/** Les services à venir : les Schichten du Wochenplan et ses postes vides, une ligne par semaine × Kasten × jour. */
export function diensteAus(weeks, { jetzt, antraege = null } = {}) {
  const heute = tagVon(jetzt), ende = plusTage(heute, HORIZONT_TAGE), je = new Map();
  const dienst = (w, block, tag, iso, x) => { const id = `${w.tag}|${block}|${tag}`; if (!je.has(id)) je.set(id, { id, weekTag: w.tag, block, iso, baustelle: txt(x.baustelle) || "ohne Baustelle", von: txt(x.von), bis: txt(x.bis), posten: [] }); const d = je.get(id); if (!d.von && txt(x.von)) { d.von = txt(x.von); d.bis = txt(x.bis); } return d; };
  for (const w of liste(weeks)) {
    const mo = montagVon(w); if (!mo || plusTage(mo, 6) < heute || mo > ende) continue;
    const E = still(() => weekEinsaetze(w)), O = still(() => offenePosten(w));
    for (const e of E) {
      if (!e || !txt(e.name) || istKeinName(e.name) || !geplanteSchicht(e)) continue;
      const iso = plusTage(mo, Number(e.tag)); if (iso < heute || iso > ende) continue;
      const pi = Number(txt(e.id).split("_").pop()), weg = abwesendAm({ id: txt(e.maId), name: txt(e.name) }, antraege, iso) === true;
      dienst(w, e.block, e.tag, iso, e).posten.push({ tag: e.tag, pi: Number.isInteger(pi) ? pi : null, person: txt(e.name), maId: txt(e.maId), funktion: txt(e.funktion), besetzt: true, fehlt: weg, bestaetigt: !e.unbestaetigt, faehrt: e.auto === true, stunden: (Number(e.net) || 0) / 60 });
    }
    for (const o of O) {
      if (!o) continue; const iso = plusTage(mo, Number(o.d)); if (iso < heute || iso > ende) continue;
      dienst(w, o.bi, o.d, iso, o).posten.push({ tag: o.d, pi: o.pi, person: "", maId: "", funktion: txt(o.funktion), besetzt: false, fehlt: false, bestaetigt: false, faehrt: false, stunden: dauerStd(o.von, o.bis) });
    }
  }
  return [...je.values()].sort((a, b) => (minute(a.iso, a.von) ?? 0) - (minute(b.iso, b.von) ?? 0) || (a.id < b.id ? -1 : 1));
}

/** Les Nachweise qui ne tiendront plus au jour d'un service prévu (le juge V2 dit « abgelaufen » pour cette fonction). */
export function nachweiseAus(dienste, qualis) {
  if (!Array.isArray(qualis)) return null;
  const je = new Map();
  for (const d of dienste) for (const p of d.posten) {
    if (!p.besetzt || p.fehlt || je.has(p.maId || klein(p.person))) continue;
    const ich = { id: p.maId, name: p.person }; if (qualifikationAm(ich, qualis, p.funktion, d.iso) !== "abgelaufen") continue;
    // la date : la plus tardive des pièces de cette personne qui ne couvre plus ce jour et dont l'absence fait tomber le verdict
    const meine = qualis.filter((q) => q && txt(q.ablauf) && txt(q.ablauf).slice(0, 10) < d.iso && qualifikationAm(ich, [q], p.funktion, d.iso) === "abgelaufen").map((q) => txt(q.ablauf).slice(0, 10)).sort();
    if (meine.length) je.set(p.maId || klein(p.person), { id: p.maId || klein(p.person), maId: p.maId, person: p.person, ablauf: meine[meine.length - 1] });
  }
  return [...je.values()];
}

export function fahrtenAus(einzel, gemeinschaften) {
  if (!Array.isArray(einzel) && !Array.isArray(gemeinschaften)) return null;
  const tot = (f) => f.geloescht || f.deletedAt || /storniert|abgesagt|beendet/i.test(txt(f.status));
  return [...liste(einzel), ...liste(gemeinschaften)].filter((f) => !tot(f)).map((f) => ({ datum: txt(f.datum).slice(0, 10), baustelle: txt(f.baustelle), abfahrtZeit: txt(f.abfahrtZeit || f.abfahrtEmpfohlen), tageVorher: Number(f.abfahrtTageVorher) > 0 ? Number(f.abfahrtTageVorher) : f.abfahrtVortag ? 1 : 0 })).filter((f) => f.datum && UHR.test(f.abfahrtZeit));
}

export function haeuserAus(unterkuenfte, vertraege, heute) {
  if (!Array.isArray(unterkuenfte)) return null;
  const V = Array.isArray(vertraege) ? vertraege : null;
  return liste(unterkuenfte).filter((u) => txt(u.status) !== "Beendet" && !u.geloescht && !u.deletedAt).map((u) => {
    const z = vertragsZeitraum(u, V, heute) || {}, eigener = liste(V).find((v) => v.unterkunftId === u.id && txt(v.bis).slice(0, 10) === z.bis && txt(v.status) !== "Beendet");
    return { id: u.id, name: txt(u.name), baustelle: txt(u.baustelle), ende: z.bis || null, kuendbarBis: eigener ? kuendigungsDeadline(eigener) : null,
      belegungen: liste(u.belegungen).filter((b) => !b.storniert && !b.geloescht).map((b) => ({ id: txt(b.id), maId: txt(b.maId), name: txt(b.name), von: txt(b.von).slice(0, 10), bis: txt(b.bis).slice(0, 10) })) };
  });
}

const sicher = async (f) => { try { return (await f()) ?? null; } catch (e) { console.warn("[ville-fristen] nicht gelesen:", e && e.message); return null; } };
/** Les registres lus une fois par relecture. */
export async function registerLesen(porten = echtePorten()) {
  const [f, u, fp, todos] = await Promise.all([
    sicher(async () => { const p = await porten.fahrten(); const [a, b] = await Promise.all([sicher(() => p.fahrten.liste()), sicher(() => p.gemeinschaften.liste())]); return fahrtenAus(a, b); }),
    sicher(async () => { const [p, v] = await Promise.all([porten.unterkunft(), porten.vertraege ? porten.vertraege() : import("../../../../unterkunft/repository.js").then((m) => m.unterkunftVertragRepository)]); const [a, b] = await Promise.all([p.repo.liste(), sicher(() => v.liste())]); return { unterkuenfte: a, vertraege: b }; }),
    sicher(async () => { const s = await (await porten.fuhrpark()).uebersicht(); return s && Array.isArray(s.fahrzeuge) ? s.fahrzeuge : null; }),
    sicher(async () => { const a = porten.wer(), s = await (await porten.koordination()).uebersicht({ drole: a.drole, akteur: a.name, schreibRechte: porten.rechte() }); return s && Array.isArray(s.todos) && !s.leseFehler ? s.todos.filter((t) => t && t.titel).map((t) => ({ id: t.id, titel: txt(t.titel), status: txt(t.status) || "offen", besitzerRolle: txt(t.besitzerRolle) })) : null; }),
  ]);
  return { todos, fahrten: f, unterkunft: u, fahrzeuge: fp, um: jetztMinute() };
}
export const darfNamen = (profil) => namenNachRecht(profil, { an: schalterAn }) ?? PLANSPIEL_PROFILE.includes(profil);

/** Assemble l'état ; pur sauf les relais déjà déposés (injectables). */
export function standBauen(app, register, { jetzt = jetztMinute(), annahmen, fenster = handFenster(), stand = appStand() || appStandSelbst(), verborgen = verborgenFuer(app && (app._profil || app.profil)) } = {}) {
  const zu = (k) => verborgen.includes(k);   // pas l'écran dans l'app : la source n'est pas montrée ici non plus
  const f = fenster || {}, s = stand || {}, L = (app && app._q && app._q.leitstand) || {}, r = register || {}, heute = tagVon(jetzt);
  const weeks = [f.weeks, L.weeks, s.weeks].find((x) => Array.isArray(x) && x.length) || null;
  const antraege = [f.antraege, s.antraege].find(Array.isArray) || null;
  const dienste = weeks ? diensteAus(weeks, { jetzt, antraege }) : [], nachweise = weeks && !zu("nachweise") ? nachweiseAus(dienste, s.qualis) : null;
  const haeuser = r.unterkunft && !zu("unterkunft") ? haeuserAus(r.unterkunft.unterkuenfte, r.unterkunft.vertraege, heute) : null;
  const fahrzeuge = Array.isArray(r.fahrzeuge) && !zu("fuhrpark") ? r.fahrzeuge.filter((x) => x && !x.geloescht && !x.deletedAt).map((x) => ({ id: x.id, name: [x.kennzeichen, x.name].map(txt).filter(Boolean).join(" · "), tuevBis: txt(x.tuevBis).slice(0, 10), maId: txt(x.mitarbeiterId) })) : null;
  return { jetzt, annahmen, verborgen, namen: darfNamen(app && (app._profil || app.profil)) === true, dienste, fahrten: r.fahrten || null, haeuser, nachweise, fahrzeuge, gelesenAm: r.um ?? null, todos: Array.isArray(r.todos) ? r.todos : null,
    gelesen: { plan: !!weeks, abwesenheit: !!antraege, fahrten: Array.isArray(r.fahrten), unterkunft: !!haeuser, nachweise: Array.isArray(nachweise), fuhrpark: !!fahrzeuge } };
}
