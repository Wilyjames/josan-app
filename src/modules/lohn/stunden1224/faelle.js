// ZWILLING-LOHN 1224 (Z4) — LES SCHICHTEN AVEC D'AUTRES HEURES QUE LE PLAN, RANGÉES POUR ÊTRE RÉGLÉES PAR GROUPE. PUR : ni lecture, ni écriture.
//  Le cas est celui de la file (`istAbweichungFuerLohn`, même règle, même tolérance) : aucune seconde façon de compter.
//  Les minutes proposées sont celles que la paie compte DÉJÀ aujourd'hui (`istEinsatz`) : les enregistrer ne change aucun salaire. Là où l'enregistrer le changerait
//  (jour sous le minimum de 8 h), le cas porte `einzeln` : il se décide seul, jamais dans un groupe.
//  A6 (24.12) : le minimum se juge sur le JOUR PAYÉ (`mindestJeTag`), donc sur ce que la paie compte vraiment ce jour-là. Une autre Schicht du même jour pas
//  confirmée, refusée, en double ou sans constat n'est pas payée : la compter faisait passer pour « 8 heures » un jour de 2:45, et le régler ôtait le complément.
import { istEinsatz, lohnVoll, rateFor } from "../../../lib/lohn.js";
import { istOkInWoche } from "../../../lib/start1223/istWoche.js";
import { isoDay } from "../../../lib/dates.js";
import { namensSchluessel } from "../../../lib/format.js";
import { eKey, zeitbefundAus } from "../../zeitbefund/adapter.js";
import { abrechnungVon, blickStand, istAbweichungFuerLohn, vorschlagVon, wochenMitAbrechnung } from "../../zeitbefund/abrechnung.js";
import { mindestGrundPflicht } from "../mindestGrund.js";
import { mindestZeileIstBuero } from "../logic.js";

const s = (x) => String(x ?? "").trim();
export const EINZELN = Object.freeze({ boden: "Der Tag liegt unter 8 Stunden: einzeln entscheiden", leer: "Die Stunden sind nicht gelesen: einzeln entscheiden", anders: "Der Lohn zählt diese Schicht heute nicht oder anders: einzeln entscheiden", doppelt: "Zwei Zeilen für dieselbe Schicht: einzeln entscheiden" });
/** La tolérance des Stammdaten, comme l'app la lit pour la file. */
export const toleranzVon = (sd) => { const t = sd && sd.istToleranz; return t === "" || t == null || Number.isNaN(+t) ? 15 : +t; };

/** Un générateur : `yield` après chaque semaine.
 *  @param weeks les semaines ; `magazine` : { anwesen, ist, durchfuehrung, antraege, conf, zusatz }, lus comme la file les lit (App.jsx) : l'identité d'une Schicht (`sid`) vient de là, pas des lignes de la paie
 *  @param einsaetze les Einsätze de la paie, marqués (lohnZaehltMarkiert : `lohnZaehltNicht` = pas payé), et `befund` (befundKarte) : seulement pour les minutes que la paie compte ; `abschluss` : { "AAAA-MM": { status } } ; `mitSatz` : le taux part avec l'acte (droit « Beträge je Person »)
 *  @returns [{ id, istKey, sid, tag, monat, person, ort, baustelle, plan, ist, minuten, vorschlag, diff, funktion, andere, einzeln, zu, satzCent }] */
export function* stundenFaelle({ weeks, magazine, einsaetze, befund, sd, abschluss, mitSatz = false }) {
  const roh = [];
  for (const week of weeks) { if (week && istOkInWoche(magazine.ist, week)) { roh.push(...zeitbefundAus({ ...magazine, week })); yield; } }
  const jeZelle = new Map(einsaetze.map((e) => [s(e.id), e])), jeId = new Map(), offen = new Map();
  for (const x of istAbweichungFuerLohn(roh, { toleranz: toleranzVon(sd) }) || []) offen.set(x.id.slice("ist_abweichung_".length), x);
  yield;
  const tage = new Set([...offen.values()].map((x) => x.tag)), bezahlt = new Map(); let n = 0;
  for (const e of einsaetze) {
    const tag = e.date ? isoDay(e.date) : ""; if (!tage.has(tag) || e.lohnZaehltNicht) continue;
    if (++n % 200 === 0) yield;
    const k = `${tag}|${namensSchluessel(e.name)}`; if (!bezahlt.has(k)) bezahlt.set(k, []);
    bezahlt.get(k).push({ id: s(e.id), maId: s(e.maId), min: lohnVoll(sd, e, e.date, befund.istFuer(e)).net || 0, buero: mindestZeileIstBuero({ funktion: e.funktion }) });
  }
  // deux lignes de la même personne dans la même case du plan : une seule est payée, et l'heure réelle peut être sur l'autre
  const kasten = (id, name) => `${s(id).replace(/_\d+$/, "")}|${namensSchluessel(name)}`, zeilen = new Map(); for (const e of einsaetze) if (e.date && tage.has(isoDay(e.date))) { const k = kasten(e.id, e.name); zeilen.set(k, (zeilen.get(k) || 0) + 1); }
  /** Les Schichten payées de cette personne ce jour-là ; un nom porté par deux fiches : la sienne seulement. */
  const amTag = (tag, name, maId) => { const l = bezahlt.get(`${tag}|${namensSchluessel(name)}`) || [], ids = new Set(l.map((x) => x.maId).filter(Boolean)); if (maId) ids.add(maId); return ids.size > 1 ? l.filter((x) => x.maId === maId) : l; };
  for (const zb of roh) {
    if (!zb.id || !tage.has(zb.tag) || jeId.has(zb.id) || !zb.ort) continue;
    if (++n % 200 === 0) yield;
    const istKey = eKey(zb.ort.weekTag, zb.ort.bi, zb.ort.d, zb.ort.pi), e = jeZelle.get(istKey), g = e ? istEinsatz(e, befund.istFuer(e), e.date ? isoDay(e.date) : zb.tag) : null, min = g && g.e && Number.isInteger(g.e.net) ? g.e.net : null;
    jeId.set(zb.id, { istKey, zb, min, ist: !!g && g.ist });
  }
  const aus = [];
  for (const [id, x] of offen) {
    const r = jeId.get(id); if (!r) continue;
    const { zb, min } = r, funktion = s(zb.plan && zb.plan.funktion), monat = s(zb.tag).slice(0, 7), name = s(zb.person && zb.person.name), maId = (zb.person && zb.person.maId) || null;
    const heute = amTag(zb.tag, name, maId), jetzt = heute.reduce((z, y) => z + y.min, 0), andere = heute.reduce((z, y) => z + (y.id === r.istKey ? 0 : y.min), 0), baustelle = heute.some((y) => !y.buero && y.min > 0), selbst = heute.find((y) => y.id === r.istKey);
    const ok = min > 0 && r.ist === true, st = sd ? { ...sd, mindestGrundAb: undefined } : null;   // le Stichtag du motif ne dit rien du plancher : on juge le plancher
    const satz = mitSatz && maId ? rateFor(sd, maId, "", zb.tag || undefined) : null;
    aus.push({ id, istKey: r.istKey, sid: s(zb.sid) || null, tag: zb.tag, monat, person: { name, maId }, ort: zb.ort || null, baustelle: x.baustelle || "ohne Baustelle", funktion,
      plan: { von: s(zb.plan && zb.plan.von), bis: s(zb.plan && zb.plan.bis) }, ist: { von: s(zb.ist.von), bis: s(zb.ist.bis), pause: s(zb.ist.pause) }, minuten: ok ? min : null, vorschlag: vorschlagVon(zb).minuten, diff: x.minuten, andere,
      einzeln: !ok ? EINZELN.leer : zeilen.get(kasten(r.istKey, name)) > 1 ? EINZELN.doppelt : !selbst || selbst.min !== min ? EINZELN.anders
        : (baustelle && mindestGrundPflicht({ tag: zb.tag, minuten: jetzt, sd: st, name })) || mindestGrundPflicht({ tag: zb.tag, minuten: min, funktion, sd: st, name, andereMinuten: andere }) ? EINZELN.boden : "",
      zu: abschluss == null ? null : !!(abschluss[monat] && abschluss[monat].status === "geschlossen"), satzCent: satz > 0 ? Math.round(satz * 100) : null });
  }
  return aus.sort((a, b) => s(a.tag).localeCompare(s(b.tag)) || a.person.name.localeCompare(b.person.name, "de"));
}

export const GRUPPEN = Object.freeze([{ id: "baustelle", name: "Baustelle" }, { id: "person", name: "Person" }, { id: "tag", name: "Tag" }]);
const SCHLUESSEL = { baustelle: (f) => f.baustelle, person: (f) => f.person.maId || f.person.name, tag: (f) => f.tag };
const NAME = { baustelle: (f) => f.baustelle, person: (f) => f.person.name || "Ohne Namen", tag: (f) => s(f.tag).split("-").reverse().join(".") };
export const summe = (l) => l.reduce((z, f) => { if (f.diff > 0) z.mehr += f.diff; else z.weniger -= f.diff; return z; }, { mehr: 0, weniger: 0 });
/** Les cas d'un mois en groupes : le plus grand d'abord (les jours : dans l'ordre). */
export function gruppenVon(faelle, art = "baustelle") {
  const g = new Map(), k = SCHLUESSEL[art] || SCHLUESSEL.baustelle;
  for (const f of faelle) { const q = k(f); if (!g.has(q)) g.set(q, []); g.get(q).push(f); }
  const l = [...g].map(([key, x]) => ({ key, name: (NAME[art] || NAME.baustelle)(x[0]), faelle: x, frei: x.filter((f) => !f.einzeln), ...summe(x) }));
  return art === "tag" ? l : l.sort((a, b) => b.faelle.length - a.faelle.length || a.name.localeCompare(b.name, "de"));
}
export const monateVon = (faelle) => [...new Set(faelle.map((f) => f.monat))].sort();
/** « +1:30 », « -0:45 ». */
export const hm = (min, zeichen = true) => { const a = Math.abs(Math.round(min || 0)); return `${zeichen ? (min < 0 ? "-" : "+") : ""}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`; };

/** Les décomptes que CE profil n'a pas encore vus (clause 222 : Geschäftsführung, Teamleiter, Administrator), réunis par mois et par raison : même catégorie, même phrase, même auteur.
 *  @returns [{ key, monat, kategorie, text, akteur, faelle: [{ id, korrekturId, tag, name, baustelle, diff }], mehr, weniger }] ; `diff` : minutes décomptées moins le plan, null sans plan */
export function* ungeseheneGruppen({ weeks, magazine, rolle }) {
  const tags = new Set(wochenMitAbrechnung(magazine.zusatz) || []), g = new Map();
  for (const week of weeks) {
    if (!week || !tags.has(week.tag)) continue;
    for (const zb of zeitbefundAus({ ...magazine, week })) {
      const a = abrechnungVon(zb); if (!a || !a.id || !blickStand(a).offen.includes(rolle)) continue;
      const monat = s(zb.tag).slice(0, 7), key = [monat, s(a.kategorie), s(a.text), s(a.akteur)].join("|"), plan = zb.plan && Number.isFinite(zb.plan.netto) ? zb.plan.netto : null;
      if (!g.has(key)) g.set(key, { key, monat, kategorie: s(a.kategorie), text: s(a.text), akteur: s(a.akteur), faelle: [] });
      g.get(key).faelle.push({ id: zb.id, korrekturId: a.id, tag: zb.tag, name: s(zb.person && zb.person.name), baustelle: s(zb.plan && zb.plan.baustelle), diff: plan == null ? null : a.minuten - plan });
    }
    yield;
  }
  return [...g.values()].map((x) => ({ ...x, ...summe(x.faelle.map((f) => ({ diff: f.diff || 0 }))) })).sort((a, b) => a.monat.localeCompare(b.monat) || b.faelle.length - a.faelle.length);
}
