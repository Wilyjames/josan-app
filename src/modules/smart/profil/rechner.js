// ============================================================
//  S3-PROFILE · 23.12.2026 (concept V5 §4.3 et §5) — LES CALCULS DU JOUR,
//  PURS. Chacun reçoit `k` (ce qui a été lu) et `f` (le jour regardé) et rend
//    null                      = nicht gelesen (jamais un faux 0) ;
//    { zahl, punkte, ton }     = lu. `punkte` : des phrases courtes qui disent
//                                qui, où, quand.
//  Aucune règle nouvelle : chaque calcul appelle la fonction de l'écran où la
//  chose se règle. Rien n'est écrit, aucun montant, aucune paie.
//
//  `f` : { tag, von, jetzt } — `tag` = le jour regardé (AAAA-MM-JJ : aujourd'hui
//  le matin, demain le soir), `jetzt` = Date.
// ============================================================
import { weekEinsaetze, geplanteSchicht, ruheVerstoesse, niemandVorOrt, DURCHFUEHRUNG_LESBAR } from "./plan.js";
import { offenePosten } from "../../../lib/planung/wochenVorschlag.js";
import { dispoHeute } from "../../../lib/smart/startTag.js";
import { dayDate, isoDay, berlinTag } from "../../../lib/dates.js";
import { splitUhrzeit, namensSchluessel } from "../../../lib/format.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { fahrzeugNutzungssperre, mitarbeiterFuerFahrzeugAm, UEBERNAHME_GESPERRTE_STATUS } from "../../fuhrpark/logic.js";
import { ohneUebergabeGlocken } from "../../fuhrpark/akteLot2.js";
import { geplanteAusgabe } from "../../material/logic.js";
import { kapazitaetsBilanz, unterkunftStatus } from "../../unterkunft/logic.js";
import { saldenListe, anfrageZeitpunkt } from "../../kraftstoff/logic.js";
import { arbeitsliste } from "../../durchfuehrung/logic.js";
import { offeneVorschlaege } from "../../statistik/logic.js";
import { planBedarfWoche } from "../../material/wochenRueckblick.js";
import { schichtBereitsFreigegeben, doppelbelegSignale } from "../../kraftstoff/logic.js";
import { plausibilitaet, plausiUmfeldAus } from "../../kraftstoff/plausibilitaet.js";
import { lvCockpitStand } from "../../projekte/lvCockpit.js";
import { bereichName } from "../../verlauf/bereiche.js";
import { abwesenheitUnentschieden } from "../../abwesenheit/logic.js";
import { kundeEntscheidung } from "../../../lib/kunden.js";

const txt = (v) => String(v == null ? "" : v).trim();
const L = (v) => (Array.isArray(v) ? v : []);
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const STD = 36e5;

/** « Mi 24.12. » */
export function tagKurz(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso));
  return m ? `${TAGE[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()]} ${m[3]}.${m[2]}.` : "";
}
export function plusTage(iso, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10) : "";
}
const satz = (...teile) => teile.map(txt).filter(Boolean).join(" · ");
const mehrzahl = (liste, ton) => ({ zahl: liste.length, punkte: liste, ton: liste.length ? ton : "ok" });
const eindeutig = (liste) => [...new Set(liste.filter(Boolean))];

/** Le début d'une Schicht (heure du poste), ou `null` sans heure lisible. */
function beginnVon(datumIso, uhrzeit) {
  const [v] = splitUhrzeit(txt(uhrzeit));
  const m = /^(\d{1,2}):(\d{2})$/.exec(txt(v));
  if (!m || !txt(datumIso)) return null;
  const d = new Date(`${datumIso}T00:00:00`);
  d.setHours(+m[1], +m[2], 0, 0);
  return d;
}

/** Les Einsätze datés de toutes les semaines lues ; mémorisés par `weeks`. */
const MERK = new WeakMap();
export function einsaetzeDatiert(weeks) {
  if (!Array.isArray(weeks)) return null;
  let l = MERK.get(weeks);
  if (l) return l;
  l = [];
  for (const w of weeks) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      const d = e && dayDate(w.monday, e.tag);
      if (d) l.push({ ...e, datumIso: isoDay(d), monday: w.monday });
    }
  }
  MERK.set(weeks, l);
  return l;
}
const mitPerson = (e) => geplanteSchicht(e) && !istKeinName(e.name) && !!txt(e.name) && !niemandVorOrt(e.status);

// ---------- Plan ----------
/** Postes ouverts dont la Schicht commence dans les 72 heures (`stunden`). */
function postenOffen(k, f, stunden = 72) {
  if (!Array.isArray(k.weeks)) return null;
  const bis = new Date(f.jetzt.getTime() + stunden * STD);
  const aus = [];
  for (const w of k.weeks) for (const p of offenePosten(w)) {
    const b = beginnVon(p.datum, p.uhrzeit);
    if (b ? b < f.jetzt || b > bis : !(p.datum >= f.heute && p.datum <= isoDay(bis))) continue;
    aus.push({ zeit: b ? b.getTime() : Date.parse(`${p.datum}T23:59:00`), s: satz(p.funktion, p.baustelle, tagKurz(p.datum), p.uhrzeit) });
  }
  return mehrzahl(aus.sort((a, b) => a.zeit - b.zeit).map((x) => x.s), "rot");
}
/** Schichten pas encore confirmées qui commencent dans les 24 heures. */
function unbestaetigt24(k, f) {
  const l = einsaetzeDatiert(k.weeks);
  if (!l) return null;
  const bis = f.jetzt.getTime() + 24 * STD;
  return mehrzahl(l.filter((e) => e.unbestaetigt && mitPerson(e))
    .map((e) => ({ e, b: beginnVon(e.datumIso, e.uhrzeit) }))
    .filter(({ b }) => b && b >= f.jetzt && b.getTime() <= bis)
    .sort((a, b) => a.b - b.b)
    .map(({ e }) => satz(e.name, e.baustelle, tagKurz(e.datumIso), e.uhrzeit)), "rot");
}
/** Moins de 11 heures de repos, d'aujourd'hui à sept jours (le radar de la maison). */
function ruheZuKurz(k, f) {
  if (!Array.isArray(k.weeks)) return null;
  const von = new Date(`${f.heute}T00:00:00`), bis = new Date(`${plusTage(f.heute, 6)}T23:59:59`);
  return mehrzahl(ruheVerstoesse({ weeks: k.weeks }, von, bis).map((v) => {
    const d = v.zuE && v.zuE.monday ? dayDate(v.zuE.monday, v.zuE.tag) : null;
    const std = String(Math.round(v.gap * 10) / 10).replace(".", ",");
    return satz(v.name, v.ueberschneidung ? "zwei Schichten zur gleichen Zeit" : `nur ${std} Std. Ruhe`, d ? tagKurz(isoDay(d)) : "", v.zuE && v.zuE.baustelle);
  }), "rot");
}
/** Une équipe est nommée, mais la Schicht n'a pas d'heure : elle ne part pas. */
function ohneUhrzeit(k, f) {
  if (!Array.isArray(k.weeks)) return null;
  const bis = plusTage(f.heute, 6), aus = [];
  for (const w of k.weeks) L(w && w.blocks).forEach((b) => {
    for (let d = 0; b && d < 7; d += 1) {
      const dd = w.monday ? dayDate(w.monday, d) : null, iso = dd ? isoDay(dd) : "";
      const D = (b.days && b.days[d]) || {};
      if (!iso || iso < f.heute || iso > bis || txt(D.uhrzeit) || niemandVorOrt(D.status)) continue;
      const wer = L(b.pers).filter((p) => { const z = p && p.perDay && p.perDay[d]; const n = z && txt(z.abgerechnet || z.gemeldet); return n && !istKeinName(n); }).length;
      if (wer) aus.push({ iso, s: satz((b.titles && b.titles[d]) || "Baustelle", tagKurz(iso), `${wer} ${wer === 1 ? "Person" : "Personen"}`) });
    }
  });
  return mehrzahl(aus.sort((a, b) => a.iso.localeCompare(b.iso)).map((x) => x.s), "gelb");
}
/** Qui travaille où, le jour regardé (la même règle que « Heute im Einsatz »). */
function einsatzAm(k, f) {
  const h = dispoHeute({ weeks: k.weeks, jetzt: f.tag === f.heute ? f.jetzt : new Date(`${f.tag}T12:00:00`) });
  if (!h) return null;
  if (!h.plan) return { zahl: 0, punkte: ["Kein Plan für diesen Tag"], ton: "gelb" };
  const eigene = h.baustellen.filter((b) => f.tag === f.heute || !b.nacht);
  return { zahl: f.tag === f.heute ? h.leute : new Set(eigene.flatMap((b) => b.namen.map((n) => n.toLowerCase()))).size, ton: "ok",
    punkte: eigene.map((b) => satz(b.name, b.von && b.bis ? `${b.von}–${b.bis}` : "ohne Uhrzeit", `${b.leute} ${b.leute === 1 ? "Person" : "Leute"}`, b.unbestaetigt ? `${b.unbestaetigt} nicht bestätigt` : "")) };
}
/** Schichten terminées des sept derniers jours dont personne n'a dit « gemacht » ou « nicht gemacht ». */
function durchfuehrungOffen(k, f) {
  if (!Array.isArray(k.weeks) || !DURCHFUEHRUNG_LESBAR(k.durchfuehrung)) return null;
  const ab = plusTage(f.heute, -7), aus = [];
  for (const w of k.weeks) {
    const so = w && w.monday ? dayDate(w.monday, 6) : null, mo = so ? dayDate(w.monday, 0) : null;
    if (!mo || isoDay(so) < ab || isoDay(mo) > f.heute) continue;
    for (const z of arbeitsliste(w, k.durchfuehrung, f.jetzt, weekEinsaetze(w))) {
      const iso = z.datum ? isoDay(z.datum) : "";
      if (z.status === "offen" && iso >= ab && !istKeinName(z.name)) aus.push({ iso, s: satz(z.name, z.baustelle, tagKurz(iso)) });
    }
  }
  return mehrzahl(aus.sort((a, b) => a.iso.localeCompare(b.iso)).map((x) => x.s), "gelb");
}

// ---------- Material ----------
/** Ce qui doit sortir du Lager pour les Schichten du jour regardé, déjà sorti déduit. */
function materialRaus(k, f) {
  const m = k.material;
  if (!Array.isArray(k.weeks) || !m || !Array.isArray(m.inventar)) return null;
  const tag = new Date(`${f.tag}T12:00:00`), aus = [];
  for (const a of m.inventar) {
    const g = a && geplanteAusgabe(a, k.weeks, L(m.bewegungen), tag);
    if (g && g.dateIso === f.tag && g.menge > 0) aus.push(satz(`${String(g.menge).replace(".", ",")} × ${txt(a.name)}`, g.baustelle));
  }
  return mehrzahl(aus, "gelb");
}

// ---------- Fuhrpark ----------
const imDienst = (fz) => fz && fz.id && txt(fz.status) !== "stillgelegt";
const fzName = (fz) => txt(fz.kennzeichen) || txt(fz.name);
/** Le nom d'une personne par son identifiant ; inconnu : « » (jamais un identifiant à l'écran). */
const nameVon = (k, id) => txt((L(k.sd && k.sd.mitarbeiter).find((m) => m && id && String(m.id) === String(id)) || {}).name);
function fahrzeugeFrei(k, f) {
  const p = k.fuhrpark;
  if (!p || !Array.isArray(p.fahrzeuge)) return null;
  const am = new Date(`${f.tag}T12:00:00`);
  const frei = p.fahrzeuge.filter((fz) => imDienst(fz) && !UEBERNAHME_GESPERRTE_STATUS[txt(fz.status)]
    && !fahrzeugNutzungssperre(fz, am) && !mitarbeiterFuerFahrzeugAm(p.zuordnungen, fz.id, f.tag));
  return { zahl: frei.length, punkte: frei.map((fz) => satz(fzName(fz), fz.kennzeichen ? fz.name : "")), ton: "ok" };
}
function protokollFehlt(k, f) {
  const p = k.fuhrpark, l = einsaetzeDatiert(k.weeks);
  if (!p || !Array.isArray(p.fahrzeuge) || !Array.isArray(p.protokolle) || !l) return null;
  const { soll } = ohneUebergabeGlocken({ fahrzeuge: p.fahrzeuge, protokolle: p.protokolle, zuordnungen: L(p.zuordnungen),
    einsaetze: l, mitarbeiter: L(k.sd && k.sd.mitarbeiter), tag: f.heute, jetzt: f.jetzt.getTime() });
  const ids = new Set(soll.map((s) => s.replace(new RegExp(`:${f.heute}$`), "")));
  return mehrzahl(p.fahrzeuge.filter((fz) => fz && [...ids].some((x) => x.endsWith(txt(fz.id)))).map((fz) => {
    const z = mitarbeiterFuerFahrzeugAm(p.zuordnungen, fz.id, f.heute);
    return satz(fzName(fz), z && nameVon(k, z.mitarbeiterId));
  }), "gelb");
}
/** Un véhicule donné à deux personnes le même jour, ou sur sept jours. */
function fahrzeugDoppelt(k, f) {
  const p = k.fuhrpark;
  if (!p || !Array.isArray(p.fahrzeuge) || !Array.isArray(p.zuordnungen)) return null;
  const bis = plusTage(f.heute, 6), aus = [];
  for (const fz of p.fahrzeuge.filter(imDienst)) {
    const z = p.zuordnungen.filter((x) => x && x.fahrzeugId === fz.id && txt(x.von) && txt(x.von).slice(0, 10) <= bis && (!x.bis || txt(x.bis).slice(0, 10) >= f.heute));
    const treffer = z.some((a, i) => z.slice(i + 1).some((b) => txt(a.mitarbeiterId) !== txt(b.mitarbeiterId)
      && txt(a.von).slice(0, 10) <= (txt(b.bis).slice(0, 10) || "9999") && txt(b.von).slice(0, 10) <= (txt(a.bis).slice(0, 10) || "9999")));
    if (treffer) aus.push(satz(fzName(fz), eindeutig(z.map((x) => nameVon(k, x.mitarbeiterId))).join(" und ")));
  }
  return mehrzahl(aus, "rot");
}

// ---------- Unterkunft ----------
function bettenFrei(k, f) {
  if (!Array.isArray(k.unterkuenfte)) return null;
  const am = new Date(`${f.tag}T12:00:00`);
  const l = k.unterkuenfte.filter((u) => u && !["Beendet", "Nicht verfügbar"].includes(unterkunftStatus(u, L(k.unterkunftZuordnungen), am)))
    .map((u) => ({ u, frei: kapazitaetsBilanz(u, L(k.unterkunftZuordnungen), am).frei })).filter((x) => x.frei > 0);
  return { zahl: l.reduce((s, x) => s + x.frei, 0), punkte: l.map((x) => satz(txt(x.u.name), `${x.frei} frei`)), ton: "ok" };
}
/** Qui arrive et qui part le jour regardé. */
function bettenWechsel(k, f) {
  if (!Array.isArray(k.unterkuenfte)) return null;
  const aus = [];
  for (const u of k.unterkuenfte) for (const b of L(u && u.belegungen)) {
    if (!b || !txt(b.name)) continue;
    if (txt(b.von).slice(0, 10) === f.tag) aus.push(satz(`${txt(b.name)} zieht ein`, u.name));
    if (txt(b.bis).slice(0, 10) === f.tag) aus.push(satz(`${txt(b.name)} zieht aus`, u.name));
  }
  return mehrzahl(aus, "info");
}

// ---------- Fahrgemeinschaft ----------
const fgLebt = (g) => g && (g.status === "Bestätigt" || g.status === "Problem");
const abfahrtUm = (g) => txt(g.abfahrtZeit || g.abfahrtEmpfohlen || g.uhrzeit);
function abfahrten(k, f) {
  if (!Array.isArray(k.fahrgemeinschaften)) return null;
  const l = k.fahrgemeinschaften.filter((g) => fgLebt(g) && g.datum === f.tag)
    .sort((a, b) => abfahrtUm(a).localeCompare(abfahrtUm(b)));
  return { zahl: l.length, ton: "info", punkte: l.map((g) => satz(abfahrtUm(g), g.baustelle, g.fahrer && `Fahrer ${g.fahrer.name}`, ((n) => `${n} ${n === 1 ? "Person" : "Personen"}`)(L(g.mitfahrer).length + (g.fahrer ? 1 : 0)))) };
}
/** Planifié ce jour-là, et dans aucune voiture inscrite. */
function ohnePlatz(k, f) {
  const l = einsaetzeDatiert(k.weeks);
  if (!l || !Array.isArray(k.fahrgemeinschaften)) return null;
  const drin = new Set(k.fahrgemeinschaften.filter((g) => fgLebt(g) && g.datum === f.tag)
    .flatMap((g) => [g.fahrer, ...L(g.mitfahrer)]).filter(Boolean).map((p) => namensSchluessel(p.name)));
  const je = new Map();
  for (const e of l) if (e.datumIso === f.tag && mitPerson(e) && !drin.has(namensSchluessel(e.name))) {
    const b = txt(e.baustelle) || "Baustelle";
    if (!je.has(b)) je.set(b, new Set());
    je.get(b).add(txt(e.name));
  }
  return { zahl: [...je.values()].reduce((s, x) => s + x.size, 0), ton: je.size ? "gelb" : "ok",
    punkte: [...je].map(([b, n]) => satz(b, [...n].slice(0, 3).join(", ") + (n.size > 3 ? ` +${n.size - 3}` : ""))) };
}

// ---------- Kraftstoff ----------
/** Comptes de carburant en négatif : le nombre et le nom, jamais le montant. */
function saldenOffen(k) {
  const t = k.kraftstoff;
  if (!t || !Array.isArray(t.anfragen) || !Array.isArray(t.bewegungen)) return null;
  const l = saldenListe({ anfragen: t.anfragen, bewegungen: t.bewegungen, konten: t.konten, mitarbeiter: k.sd && k.sd.mitarbeiter });
  if (l.length && l.every((x) => x.verborgen)) return null;   // les montants sont cachés à ce profil : on ne sait pas
  return mehrzahl(l.filter((x) => !x.verborgen && x.saldo < 0).map((x) => txt(x.name)), "gelb");
}
/** Demandes d'essence pour une Schicht qui commence dans les 24 heures. */
function tankEilig(k, f) {
  const t = k.kraftstoff;
  if (!t || !Array.isArray(t.anfragen)) return null;
  const morgen = plusTage(f.heute, 1);
  return mehrzahl(t.anfragen.filter((a) => a && a.status === "eingereicht").map((a) => ({ a, d: berlinTag(anfrageZeitpunkt(a)) }))
    .filter(({ d }) => d && d <= morgen).map(({ a, d }) => satz(a.name, a.baustelle, tagKurz(d))), "rot");
}

// ---------- Personen ----------
function antraegeOffen(k, f) {
  if (!Array.isArray(k.antraege)) return null;
  const l = k.antraege.filter((a) => a && !a.deletedAt && abwesenheitUnentschieden(a.status)).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  // le genre de l'absence reste chez qui la traite : ici le nom et les jours
  return { ...mehrzahl(l.map((a) => satz(a.name, a.von ? `ab ${tagKurz(a.von)}` : "")), "gelb"), ton: l.some((a) => txt(a.von).slice(0, 10) <= plusTage(f.heute, 7) && txt(a.von)) ? "rot" : l.length ? "gelb" : "ok" };
}
/** Entrées des trente jours passés et à venir. */
function neueLeute(k, f) {
  const l = k.sd && k.sd.mitarbeiter;
  if (!Array.isArray(l)) return null;
  const von = plusTage(f.heute, -30), bis = plusTage(f.heute, 30);
  return mehrzahl(l.filter((m) => m && !m.deletedAt && /^\d{4}-\d{2}-\d{2}/.test(txt(m.eintritt)) && m.eintritt.slice(0, 10) >= von && m.eintritt.slice(0, 10) <= bis)
    .sort((a, b) => a.eintritt.localeCompare(b.eintritt)).map((m) => satz(m.name, `Eintritt ${tagKurz(m.eintritt)}`)), "info");
}
/** Deux fiches au même nom. */
function doppelteNamen(k) {
  const l = k.sd && k.sd.mitarbeiter;
  if (!Array.isArray(l)) return null;
  const je = new Map();
  for (const m of l) if (m && !m.deletedAt && txt(m.name)) { const s = namensSchluessel(m.name); je.set(s, [...(je.get(s) || []), txt(m.name)]); }
  return mehrzahl([...je.values()].filter((x) => x.length > 1).map((x) => satz(x[0], `${x.length} Akten`)), "gelb");
}

// ---------- Aufgaben ----------
const ZU = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);
const offenA = (t) => t && !t.geloescht && !t.deletedAt && !ZU.has(txt(t.status));
function aufgabenOhneZustaendige(k) {
  if (!Array.isArray(k.todos)) return null;
  return mehrzahl(k.todos.filter((t) => offenA(t) && !txt(t.besitzerRolle) && !txt(t.besitzerId)).map((t) => satz(t.titel)), "gelb");
}
/** Ce que ce profil a terminé aujourd'hui (Aufgaben). */
function heuteErledigt(k, f) {
  if (!Array.isArray(k.todos)) return null;
  return { ...mehrzahl(k.todos.filter((t) => t && ["erledigt", "geprueft"].includes(txt(t.status)) && txt(t.besitzerRolle) === k.profil
    && txt(t.erledigtAm) && isoDay(new Date(t.erledigtAm)) === f.heute).map((t) => satz(t.titel)), "ok"), ton: "ok" };
}

/** Ce que le métier a fait aujourd'hui dans SON écran, en comptes (aucun nom, aucun montant). `undefined` : ce métier n'en a pas ici. */
const WERK = {
  material: (k) => [k.material && k.material.bewegungen, [["Ausgabe", "Ausgaben", (b) => b.typ === "ausgabe", "ts"], ["Rückgabe", "Rückgaben", (b) => b.typ === "rueckgabe", "ts"]]],
  fuhrpark: (k) => [k.fuhrpark && k.fuhrpark.protokolle, [["Übergabe-Protokoll", "Übergabe-Protokolle", (p) => !p.widerrufen, "ts"]]],
  kraftstoff: (k) => [k.kraftstoff && k.kraftstoff.bewegungen, [["Tankgeld-Auszahlung", "Tankgeld-Auszahlungen", (b) => b.typ === "auszahlung", "createdAt"]]],
};
function tagesWerk(k, f) {
  if (!WERK[k.profil]) return undefined;
  const [l, arten] = WERK[k.profil](k);
  if (!Array.isArray(l)) return null;
  const punkte = arten.map(([eins, viele, passt, feld]) => [l.filter((x) => x && passt(x) && txt(x[feld]) && berlinTag(new Date(x[feld])) === f.heute).length, eins, viele])
    .filter(([n]) => n).map(([n, eins, viele]) => `${n} ${n === 1 ? eins : viele} eingetragen`);
  return { zahl: punkte.length, punkte, ton: "ok" };
}
/** Combien de Schichten déjà planifiées tombent après l'échéance d'une pièce de cette personne. `null` : plan pas lu. */
export function schichtenNach(weeks, person, frist) {
  const l = einsaetzeDatiert(weeks);
  if (!l || !txt(person) || !txt(frist)) return null;
  const wer = namensSchluessel(txt(person));
  return l.filter((e) => e.datumIso > txt(frist).slice(0, 10) && mitPerson(e) && namensSchluessel(txt(e.name)) === wer).length;
}

// ---------- Projekte, Kosten ----------
function nachtraegeOffen(k) {
  if (!k.projekte || !Array.isArray(k.projekte.nachtraege)) return null;
  const von = new Map(L(k.projekte.projekte).map((p) => [p && p.id, txt(p && p.titel)]));
  return mehrzahl(k.projekte.nachtraege.filter((n) => n && !n.geloescht && ["erfasst", "pruefung"].includes(txt(n.status))).map((n) => satz(von.get(n.projektId), n.betreff)), "gelb");
}
function nachtraegeWarten(k) {
  if (!k.projekte || !Array.isArray(k.projekte.nachtraege)) return null;
  return { ...mehrzahl(k.projekte.nachtraege.filter((n) => n && !n.geloescht && txt(n.status) === "eingereicht").map((n) => satz(n.betreff)), "info") };
}
/** Le Los qui a le moins de reste : un pourcentage, aucun montant. */
/** `lvCockpitStand`, Los par Los, le plus serré d'abord. */
const losStaende = (p) => (!p || !Array.isArray(p.projekte) ? [] : p.projekte.filter((x) => x && Array.isArray(x.lose))
  .flatMap((x) => x.lose.map((los) => lvCockpitStand({ ...p, projekte: [{ ...x, lose: [los] }] }))).filter((s) => s && s.knappster).sort((a, b) => a.knappster.restQuote - b.knappster.restQuote));
const losRest = (q) => satz(q.projekt, `Los ${q.los}`, q.restQuote < 0 ? "über dem Soll" : `noch ${Math.round(q.restQuote * 100)} % übrig`);
function losKnapp(k) {
  const s = k.lvStand;
  if (s === undefined) return null;
  if (!s) return { zahl: 0, punkte: ["Kein Auftrag mit LV"], ton: "ok" };
  // Les Lose nommés sont ceux qui sont comptés : un Los peut avoir du reste au total et UNE position presque épuisée.
  const knapp = losStaende(k.projekte).filter((x) => x.alarmLose);
  const punkte = knapp.length ? knapp.map((x) => [losRest(x.knappster), x.alarmPositionen ? `${x.alarmPositionen} ${x.alarmPositionen === 1 ? "Position" : "Positionen"} knapp` : ""].filter(Boolean).join(" · ")) : s.alarmLose && s.knappster ? [losRest(s.knappster)] : [];
  return { zahl: s.alarmLose, ton: s.ueber ? "rot" : s.alarmLose ? "gelb" : "ok", punkte };
}
function kostenOffen(k) {
  const s = k.statistik;
  if (!s || !Array.isArray(s.alleKosten)) return null;
  return { zahl: offeneVorschlaege(s.alleKosten, s.zuordnungen), punkte: [], ton: offeneVorschlaege(s.alleKosten, s.zuordnungen) ? "gelb" : "ok" };
}

/** Soll contre Ist, Los par Los, le plus serré d'abord : la part qui reste, jamais un montant. Le calcul est celui de la tuile
 *  « LV & Nachträge » (`lvCockpitStand`), Los par Los : le même pourcentage que « Lose knapp am Soll ». */
function sollIst(k) {
  const p = k.projekte;
  if (!p || !Array.isArray(p.projekte)) return null;
  const l = losStaende(p).map((s) => s.knappster);
  return { zahl: l.length, ton: l.length ? "info" : "ok", punkte: l.map(losRest) };
}
/** Les constats posés en Statistik et pas encore clos. */
function befundeOffen(k, f) {
  if (!Array.isArray(k.befunde)) return null;
  const l = k.befunde.filter((b) => b && (b.status === "offen" || b.status === "in_arbeit")).sort((a, b) => (txt(a.frist) || "9").localeCompare(txt(b.frist) || "9"));
  return { ...mehrzahl(l.map((b) => satz(b.titel, b.baustelle, b.frist ? `bis ${tagKurz(b.frist)}` : "")), "gelb"), ton: l.some((b) => txt(b.frist) && txt(b.frist).slice(0, 10) < f.heute) ? "rot" : l.length ? "gelb" : "ok" };
}
/** Le matériel que le Wochenplan de la semaine suivante demande déjà. */
function materialNaechsteWoche(k, f) {
  if (!Array.isArray(k.weeks)) return null;
  const b = planBedarfWoche(k.weeks, plusTage(f.heute, 7));
  return mehrzahl(b.zeilen.map((z) => satz(z.baustelle, z.positionen.slice(0, 3).map((p) => [p.menge, p.einheit, p.name].filter(Boolean).join(" ")).join(", "))), "info");
}
/** « Une Schicht, un Tankgeld » : une demande ouverte pour une Schicht qui a déjà son argent. */
function tankDoppelt(k) {
  const t = k.kraftstoff;
  if (!t || !Array.isArray(t.anfragen)) return null;
  return mehrzahl(t.anfragen.filter((a) => a && a.status === "eingereicht" && schichtBereitsFreigegeben(t.anfragen, a)).map((a) => satz(a.name, a.baustelle)), "rot");
}
/** Un Beleg reçu qui ressemble à un autre (la règle du Leitstand). Le montant ne sort pas. Comparer chaque Beleg à tous coûte :
 *  le résultat est gardé tant que la liste lue est la même. */
const DOPPELT = new WeakMap();
function belegDoppelt(k) {
  const l = k.kraftstoff && k.kraftstoff.anfragen;
  if (!Array.isArray(l)) return null;
  if (!DOPPELT.has(l)) {
    const mit = l.filter((a) => a && a.beleg);
    DOPPELT.set(l, mit.filter((a) => a.status === "beleg_erhalten" && doppelbelegSignale(a.beleg, mit).length).map((a) => satz(a.name, a.baustelle)));
  }
  return mehrzahl(DOPPELT.get(l), "rot");
}
/** Menge ou montant hors du normal pour la distance (la règle du Leitstand, celle de « Auffälliges beim Kraftstoff »). Le montant ne sort pas ; gardé tant que la liste est la même. */
const AUFFAELLIG = new WeakMap();
function tankAuffaellig(k) {
  const l = k.kraftstoff && k.kraftstoff.anfragen;
  if (!Array.isArray(l)) return null;
  if (!AUFFAELLIG.has(l)) {
    const RANG = { kritisch: 0, ungewoehnlich: 1 }, urteil = (a) => plausibilitaet(a, plausiUmfeldAus(a, l, a.beleg && a.beleg.belegBetrag != null ? { belegBetrag: a.beleg.belegBetrag } : {})).stufe;
    AUFFAELLIG.set(l, l.filter((a) => a && (a.status === "eingereicht" || a.status === "beleg_erhalten")).map((a) => [a, RANG[urteil(a)]]).filter((x) => x[1] != null).sort((a, b) => a[1] - b[1]).map(([a]) => satz(a.name, a.baustelle)));
  }
  return mehrzahl(AUFFAELLIG.get(l), "rot");
}
/** Candidats à un logement déjà inscrits, encore devant nous, sans décision. */
function bettenKandidaten(k, f) {
  const u = k.ukRoh;
  if (!u || !Array.isArray(u.kandidaten) || !Array.isArray(u.entscheidungen)) return null;
  const gleich = (a, b) => namensSchluessel(txt(a)) === namensSchluessel(txt(b));
  const l = u.kandidaten.filter((c) => c && !c.entfernt && (!txt(c.bis) || c.bis >= f.heute)
    && !u.entscheidungen.some((e) => e && !e.zurueckgenommen && gleich(e.baustelle, c.baustelle) && (c.mitarbeiterId && e.mitarbeiterId ? c.mitarbeiterId === e.mitarbeiterId : gleich(e.mitarbeiterName, c.mitarbeiterName))));
  return mehrzahl(l.sort((a, b) => txt(a.von).localeCompare(txt(b.von))).map((c) => satz(c.mitarbeiterName, c.baustelle, c.von ? `ab ${tagKurz(c.von)}` : "")), "gelb");
}
/** Les cas que le veilleur n'a pas pu juger, avec ce qui manque. Il n'a pas tourné, ou sans ses données : « nicht gelesen ». */
const LUECKE = ["wohnort_unbekannt", "baustellen_adresse_unbekannt", "nicht_beurteilbar"];
function bettenUnklar(k) {
  const l = k.ukLauf;
  if (!l || !l.gelesen || !Array.isArray(l.bericht)) return null;
  const b = l.bericht.filter((x) => x && LUECKE.includes(x.grund) && x.anzahl > 0), n = b.reduce((s, x) => s + x.anzahl, 0);
  return { zahl: n, ton: n ? "gelb" : "ok", punkte: b.map((x) => satz(x.grund === "nicht_beurteilbar" ? "" : x.text, String(x.anzahl), L(x.namen).slice(0, 2).join(", "))) };
}
/** Ce que le journal a noté depuis hier, par domaine. Le contenu reste dans le Verlauf. */
function seitGestern(k, f) {
  if (!Array.isArray(k.verlauf)) return null;
  const ab = plusTage(f.heute, -1);   // la lecture élargit d'un jour : on coupe ici
  const je = new Map();
  for (const e of k.verlauf) if (e && txt(e.ts) && berlinTag(new Date(e.ts)) >= ab) { const n = bereichName(e.domaene); je.set(n, (je.get(n) || 0) + 1); }
  const zahl = [...je.values()].reduce((s, n) => s + n, 0);
  return { zahl, ton: zahl ? "info" : "ok", punkte: [...je].sort((a, b) => b[1] - a[1]).map(([n, z]) => `${n} · ${z}`), ...(k.verlauf.unvollstaendig ? { mindestens: true } : {}) };
}
/** Les leçons gardées qui valent pour les chantiers de la semaine : la liste que la Lage compte déjà (`lektionen` de la coque). */
function lektionen(k) {
  if (!Array.isArray(k.lektionen)) return null;
  return mehrzahl(k.lektionen.filter((x) => x && x.stand === "treffen" && (k.profil !== "lnb" || x.bereich === "ln")).map((x) => satz(x.baustelle, x.text)), "info");
}

/** Clients au plan des sept derniers jours et des quatorze prochains, sans modèle de Leistungsnachweis choisi (la règle de la LN, `kundeEntscheidung`). */
function kundeOhneVorlage(k, f) {
  if (!Array.isArray(k.weeks) || !k.sd || !Array.isArray(k.sd.mitarbeiter)) return null;
  const von = plusTage(f.heute, -7), bis = plusTage(f.heute, 14), je = new Map();
  for (const w of k.weeks) for (const b of L(w && w.blocks)) for (let d = 0; b && d < 7; d += 1) {
    const D = L(b.days)[d], dd = D && txt(D.kunde) && w.monday ? dayDate(w.monday, d) : null, iso = dd ? isoDay(dd) : "";
    if (!iso || iso < von || iso > bis || niemandVorOrt(D.status) || kundeEntscheidung(k.sd, D.kunde).geregelt) continue;
    const s = txt(D.kunde).toUpperCase(), alt = je.get(s);
    je.set(s, { name: alt ? alt.name : txt(D.kunde), iso: alt && alt.iso < iso ? alt.iso : iso, n: (alt ? alt.n : 0) + 1 });
  }
  return mehrzahl([...je.values()].sort((a, b) => a.iso.localeCompare(b.iso)).map((x) => satz(x.name, `${x.n} ${x.n === 1 ? "Tag" : "Tage"} im Plan`, `ab ${tagKurz(x.iso)}`)), "gelb");
}

// ---------- Smart ----------
function kettenLaufen(k) {
  if (!Array.isArray(k.ketten)) return null;
  return { zahl: k.ketten.length, ton: k.ketten.length ? "info" : "ok", punkte: k.ketten.map((x) => txt(x && (x.titel || x.name))).filter(Boolean) };
}
function variantenOffen(k) {
  if (!Array.isArray(k.varianten)) return null;
  return { zahl: k.varianten.length, ton: k.varianten.length ? "gelb" : "ok", punkte: k.varianten.map((v) => txt(v && v.name)).filter(Boolean) };
}
function radar(k) {
  const r = k.radar;
  if (r === undefined) return undefined;                      // sans le droit, ou clé éteinte : pas de ligne
  if (!r || !r.gelesen) return null;
  if (!r.gemessen) return { zahl: 0, punkte: ["Noch keine Audit-Probe"], ton: "gelb" };
  return { zahl: r.luecken, ton: r.luecken ? "gelb" : "ok", punkte: L(r.schwaechste).map((x) => satz(x.bezeichnung || x.ziel_id, `${x.score} %`)) };
}
function appFehler(k, f) {
  if (!Array.isArray(k.fehler)) return null;
  return mehrzahl(k.fehler.filter((x) => x && Date.parse(x.ts || x.zeit || "") >= f.jetzt.getTime() - 24 * STD).map((x) => txt(x.message).slice(0, 80)), "gelb");
}

export const RECHNER = Object.freeze({
  postenOffen, unbestaetigt24, ruheZuKurz, ohneUhrzeit, einsatzAm, durchfuehrungOffen,
  materialRaus, fahrzeugeFrei, protokollFehlt, fahrzeugDoppelt, bettenFrei, bettenWechsel,
  abfahrten, ohnePlatz, saldenOffen, tankEilig, antraegeOffen, neueLeute, doppelteNamen, tagesWerk,
  aufgabenOhneZustaendige, heuteErledigt, nachtraegeOffen, nachtraegeWarten, losKnapp, kostenOffen,
  kettenLaufen, variantenOffen, radar, appFehler, sollIst, befundeOffen, materialNaechsteWoche, tankDoppelt, belegDoppelt, tankAuffaellig, bettenKandidaten, kundeOhneVorlage, lektionen, bettenUnklar, seitGestern,
});
