// ============================================================
//  VILLE-FRISTEN — LES OPTIONS QUI EXPIRENT (concept V2 §8.4). PUR : aucune lecture, aucune écriture, aucune horloge.
//  Une option = une solution encore ouverte aujourd'hui et perdue après une heure précise. Deux heures, jamais confondues :
//   · entscheidenBis : la limite de DÉCISION (validations, préparation, trajet, marge déduits du début du service ; une date
//     de fin de contrat, de séjour ou de Nachweis peut l'avancer) ;
//   · losgehen       : le DÉPART PHYSIQUE (début de la préparation) et l'heure d'Abfahrt.
//  Le calcul à rebours est celui de la V2 (v2/resilienz/letzterMoment.js) ; ici on lui donne seulement les vrais objets.
//  Ce qui n'est pas lu n'est pas déduit, et la ligne le dit (« Fahrt nicht gelesen, nicht abgezogen »).
// ============================================================
import { letzterMoment } from "../../../../v2/resilienz/letzterMoment.js"; import { baldTage } from "../../../../../lib/warnFristen1225.js";
import { txt, liste, minute, tagesende, datumDe, wannText, restText, dauerText, tagVon, plusTage, istIsoTag } from "./zeit.js";

export const HORIZONT_TAGE = 14, HORIZONT_VERTRAG_TAGE = 30;
/** Ce qu'on suppose quand l'app ne le sait pas. Vorbereitung : l'exemple chiffré du concept §8.4. fahrtMin null = rien supposé. */
export const ANNAHMEN = Object.freeze({ freigabeMin: 0, vorbereitungMin: 30, fahrtMin: null, reserveMin: 0 });
export const ART = Object.freeze({ ersatz: "ersatz", bestaetigung: "bestaetigung", bett: "bett", vertrag: "vertrag", kuendigung: "kuendigung", nachweis: "nachweis", tuev: "tuev" });
const DRINGEND_MIN = 24 * 60;

const klein = (s) => txt(s).toLowerCase();
const ganz = (n) => Number.isInteger(n) && n >= 0;
export function annahmenSauber(a = {}) {
  const x = a && typeof a === "object" ? a : {};
  return Object.fromEntries(Object.entries(ANNAHMEN).map(([k, v]) => [k, ganz(x[k]) && x[k] <= 1440 ? x[k] : v]));
}
const zahl = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const anzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** L'Abfahrt lue dans les Fahrten pour ce jour et ce chantier : la plus tôt ; null = pas lue. */
export function abfahrtFuer(fahrten, baustelle, iso) {
  const m = liste(fahrten).filter((f) => f.datum === iso && klein(f.baustelle) === klein(baustelle))
    .map((f) => minute(plusTage(iso, -(Number(f.tageVorher) > 0 ? Number(f.tageVorher) : 0)), f.abfahrtZeit)).filter((x) => x != null);
  return m.length ? Math.min(...m) : null;
}

/** Les deux heures d'un service, et ce qui a servi à les calculer. */
export function dienstFrist(d, { fahrten = null, annahmen = ANNAHMEN, jetzt, fristen = [] } = {}) {
  const beginn = minute(d.iso, d.von);
  if (beginn == null) return { beginn: null, saetze: ["Im Wochenplan steht keine Uhrzeit. Ohne sie gibt es keine Grenze."] };
  const a = annahmenSauber(annahmen), ab = abfahrtFuer(fahrten, d.baustelle, d.iso), stufen = [], saetze = [];
  if (a.freigabeMin) { stufen.push({ name: "Freigabe", art: "freigabe", dauerMin: a.freigabeMin }); saetze.push(`Freigabe ${dauerText(a.freigabeMin)} (Annahme)`); }
  if (a.vorbereitungMin) { stufen.push({ name: "Vorbereitung", art: "vorbereitung", dauerMin: a.vorbereitungMin }); saetze.push(`Vorbereitung ${dauerText(a.vorbereitungMin)} (Annahme)`); }
  const gelesen = ab != null && ab < beginn ? beginn - ab : null, fahrt = gelesen ?? a.fahrtMin;
  if (fahrt) stufen.push({ name: "Fahrt", art: "fahrt", dauerMin: fahrt });
  // l'Abfahrt lue contient déjà la marge du plan : la réserve choisie s'ajoute avant elle
  saetze.push(gelesen != null ? `Fahrt ${dauerText(gelesen)} (aus der Fahrgemeinschaft)` : a.fahrtMin ? `Fahrt ${dauerText(a.fahrtMin)} (Annahme)` : Array.isArray(fahrten) ? "keine Fahrt eingetragen, nicht abgezogen" : "Fahrt nicht gelesen, nicht abgezogen");
  if (a.reserveMin) saetze.push(`Reserve ${dauerText(a.reserveMin)} (Annahme)`);
  return { beginn, lm: letzterMoment({ beginn, stufen, margeMin: a.reserveMin, fristen, jetzt }), saetze, fahrtGelesen: gelesen != null };
}

function zeile(roh, jetzt) {
  const { bis, ganzerTag = false, losgehen = null, abfahrt = null, ...r } = roh;
  const rest = Number.isInteger(bis) ? bis - jetzt : null;
  const zustand = rest == null ? "zu_pruefen" : rest < 0 ? "abgelaufen" : rest <= DRINGEND_MIN ? "dringend" : "offen";
  return { ...r, zustand, restMin: rest,
    entscheidenBis: { minute: Number.isInteger(bis) ? bis : null, ganzerTag, text: wannText(bis, jetzt, { ganzerTag }), rest: restText(bis, jetzt, { ganzerTag }) },
    losgehen: losgehen == null ? null : { minute: losgehen, text: wannText(losgehen, jetzt), abfahrt: abfahrt == null ? null : wannText(abfahrt, jetzt) },
    gleich: losgehen != null && losgehen === bis };
}

const namenText = (l, namen) => (namen ? [...new Set(l.map((p) => txt(p.person)).filter(Boolean))].join(", ") : "");
const postenObjekt = (d, p) => ({ typ: "schicht", id: [d.weekTag, d.block, p.tag, p.pi].join("|"), weekTag: d.weekTag, block: d.block, tag: p.tag, pi: p.pi, person: txt(p.person) || undefined, name: txt(p.person) || d.baustelle, status: p.bestaetigt ? "bestaetigt" : "offen", baustelle: d.baustelle });
const dienstWort = (d, jetzt) => `Dienst ${wannText(minute(d.iso, d.von), jetzt)}`;

function ausDiensten(s) {
  const out = [], ende = plusTage(tagVon(s.jetzt), HORIZONT_TAGE);
  for (const d of liste(s.dienste)) {
    if (!istIsoTag(d.iso) || d.iso > ende) continue;
    const f = dienstFrist(d, s);
    if (f.beginn != null && f.beginn <= s.jetzt) continue;   // le service a commencé : plus une option
    if (f.beginn == null && d.iso < tagVon(s.jetzt)) continue;
    const P = liste(d.posten), leer = P.filter((p) => !p.besetzt || p.fehlt), offen = P.filter((p) => p.besetzt && !p.fehlt && !p.bestaetigt);
    const std = P.reduce((x, p) => x + (Number(p.stunden) || 0), 0);
    const gemein = { baustelle: d.baustelle, iso: d.iso, dienst: { id: d.id, text: dienstWort(d, s.jetzt), beginn: f.beginn }, bis: f.lm ? f.lm.entscheidungBis : null, losgehen: f.lm ? f.lm.spaetesterStart : null, abfahrt: f.lm ? f.lm.abfahrt : null, gerechnet: f.saetze, dienstStunden: std, wer: "einsatzleiter" };
    if (leer.length) {
      const fehlt = leer.filter((p) => p.besetzt), wer = namenText(fehlt, s.namen), frei = leer.length - fehlt.length;
      out.push(zeile({ ...gemein, id: `ersatz|${d.id}`, art: ART.ersatz, titel: `Ersatz für ${d.baustelle}`,
        warum: [frei ? `${anzahl(frei, "Posten ist", "Posten sind")} noch frei (${[...new Set(leer.filter((p) => !p.besetzt).map((p) => txt(p.funktion) || "Funktion"))].join(", ")})` : "", fehlt.length ? (wer ? `${wer} ${fehlt.length === 1 ? "fehlt" : "fehlen"} an diesem Tag` : `${anzahl(fehlt.length, "eingeplante Person fehlt", "eingeplante Personen fehlen")} an diesem Tag`) : ""].filter(Boolean).join(" · "),
        danach: `Danach kommt niemand mehr rechtzeitig an. Es geht um ${zahl(std)} Std. Dienst: das Team zählt nur ganz.`,
        betroffen: leer.map((p) => `${txt(p.maId || p.person)}|${txt(p.funktion)}|${p.tag}|${p.pi}`), objekte: leer.map((p) => postenObjekt(d, p)), ansicht: { view: "plan", weekTag: d.weekTag }, ansichtWort: "Wochenplan" }, s.jetzt));
    }
    if (offen.length) {
      const wer = namenText(offen, s.namen);
      out.push(zeile({ ...gemein, id: `bestaetigung|${d.id}`, art: ART.bestaetigung, titel: `Zusagen für ${d.baustelle}`,
        warum: wer ? `${wer} ${offen.length === 1 ? "hat" : "haben"} noch nicht zugesagt` : `${anzahl(offen.length, "Person hat", "Personen haben")} noch nicht zugesagt`,
        danach: `Danach bleibt keine Zeit mehr für einen Ersatz. Es geht um ${zahl(std)} Std. Dienst.`,
        betroffen: offen.map((p) => `${txt(p.maId || p.person)}|${p.tag}|${p.pi}`), objekte: offen.map((p) => postenObjekt(d, p)), ansicht: { view: "unbest" }, ansichtWort: "Bestätigungen" }, s.jetzt));
    }
  }
  return out;
}

/** Les jours prévus d'une personne après `nach` (chantier facultatif). */
function tageNach(s, { maId, person, nach, baustelle = null }) {
  const t = [];
  for (const d of liste(s.dienste)) if (d.iso > nach && (!baustelle || klein(d.baustelle) === klein(baustelle)) && liste(d.posten).some((p) => p.besetzt && !p.fehlt && (txt(maId) && txt(p.maId) ? txt(p.maId) === txt(maId) : klein(p.person) && klein(p.person) === klein(person)))) t.push(d);
  return t.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
}

function ausUnterkunft(s) {
  const out = [], heute = tagVon(s.jetzt), grenze = plusTage(heute, HORIZONT_VERTRAG_TAGE);
  for (const h of liste(s.haeuser)) {
    const grund = { baustelle: txt(h.baustelle), wer: "unterkunft", ansicht: { view: "unterkunft" }, ansichtWort: "Unterkunft", ganzerTag: true, dienstStunden: null };
    for (const b of liste(h.belegungen)) {
      if (!istIsoTag(b.bis) || b.bis < heute || !txt(h.baustelle)) continue;
      const T = tageNach(s, { maId: b.maId, person: b.name, nach: b.bis, baustelle: h.baustelle });
      if (!T.length || T[0].iso > plusTage(b.bis, HORIZONT_TAGE)) continue;
      const wer = s.namen && txt(b.name) ? txt(b.name) : "eine Person", letzter = T[T.length - 1].iso;
      out.push(zeile({ ...grund, id: `bett|${h.id}|${b.id}`, art: ART.bett, titel: `Bett ${wer === "eine Person" ? "" : `für ${wer} `}in ${txt(h.name) || "der Unterkunft"} behalten`, iso: b.bis, bis: tagesende(b.bis),
        warum: `Für ${wer} endet das Bett am ${datumDe(b.bis)}. Eingeplant ist ${wer === "eine Person" ? "sie" : "die Person"} dort noch bis ${datumDe(letzter)}`,
        danach: "Danach kann das Bett neu vergeben werden.", betroffen: [txt(b.id)], objekte: [],
        gesten: [{ name: `Bett bis ${datumDe(letzter)} verlängern`, aktion: { art: "unterkunft.aendern", objekt: { typ: "bett", id: txt(b.id) }, werte: { unterkunftId: h.id, belegungId: b.id, bis: letzter } } }], gerechnet: ["Ende des Aufenthalts aus der Unterkunft"] }, s.jetzt));
    }
    const spaeter = liste(h.belegungen).filter((b) => istIsoTag(h.ende) && (!txt(b.bis) || b.bis > h.ende)).length;
    if (istIsoTag(h.ende) && h.ende >= heute && h.ende <= grenze) {
      const D = liste(s.dienste).filter((d) => d.iso > h.ende && txt(h.baustelle) && klein(d.baustelle) === klein(h.baustelle));
      if (spaeter || D.length) out.push(zeile({ ...grund, id: `vertrag|${h.id}`, art: ART.vertrag, titel: `Vertrag für ${txt(h.name) || "die Unterkunft"} verlängern`, iso: h.ende, bis: tagesende(h.ende),
        warum: [spaeter ? `${anzahl(spaeter, "Person wohnt", "Personen wohnen")} dort über das Vertragsende hinaus` : "", D.length ? `auf ${h.baustelle} sind danach noch Dienste geplant` : ""].filter(Boolean).join(" · "),
        danach: "Danach ist das Haus weg. Betten in der Nähe müssten neu gesucht werden.", betroffen: [txt(h.id), h.ende], objekte: [{ typ: "unterkunft", id: h.id, name: txt(h.name) }], gerechnet: ["Vertragsende aus der Unterkunft"] }, s.jetzt));
    }
    if (istIsoTag(h.kuendbarBis) && h.kuendbarBis >= heute && h.kuendbarBis <= grenze) out.push(zeile({ ...grund, id: `kuendigung|${h.id}`, art: ART.kuendigung, titel: `${txt(h.name) || "Unterkunft"}: kündigen oder behalten`, iso: h.kuendbarBis, bis: tagesende(h.kuendbarBis),
      warum: `Bis dahin lässt sich der Vertrag zum ${datumDe(h.ende)} kündigen`, danach: "Danach läuft der Vertrag weiter.", betroffen: [txt(h.id), h.kuendbarBis], objekte: [{ typ: "unterkunft", id: h.id, name: txt(h.name) }], gerechnet: ["Kündigungsfrist aus dem Vertrag"] }, s.jetzt));
  }
  return out;
}

function ausNachweisen(s) {
  const out = [], heute = tagVon(s.jetzt);
  for (const n of liste(s.nachweise)) {
    if (!istIsoTag(n.ablauf)) continue;
    const T = tageNach(s, { maId: n.maId, person: n.person, nach: n.ablauf >= heute ? n.ablauf : plusTage(heute, -1) }).filter((d) => minute(d.iso, d.von) == null || minute(d.iso, d.von) > s.jetzt);
    if (!T.length || T[0].iso > plusTage(heute, HORIZONT_TAGE)) continue;
    const vorbei = n.ablauf < heute, d = T[0], f = vorbei ? dienstFrist(d, s) : null, wer = s.namen && txt(n.person) ? txt(n.person) : "eine eingeplante Person";
    out.push(zeile({ id: `nachweis|${n.id}`, art: ART.nachweis, titel: vorbei && n.fuhrpark ? `Nachweis erneuern oder Ersatz für ${d.baustelle}` : "Nachweis erneuern", baustelle: d.baustelle, iso: d.iso, wer: n.fuhrpark ? "fuhrpark" : "verwaltung",
      bis: vorbei ? (f.lm && n.fuhrpark ? f.lm.entscheidungBis : null) : tagesende(n.ablauf), ganzerTag: !vorbei, losgehen: vorbei && n.fuhrpark && f.lm ? f.lm.spaetesterStart : null, abfahrt: vorbei && n.fuhrpark && f.lm ? f.lm.abfahrt : null,
      warum: `${n.fuhrpark ? "Der Führerschein" : "Ein Nachweis"} von ${wer} ${vorbei ? "ist seit" : "läuft am"} ${datumDe(n.ablauf)} ${vorbei ? "abgelaufen" : "ab"}. Danach ${T.length === 1 ? "ist ein Dienst" : `sind ${T.length} Dienste`} geplant`,
      danach: n.fuhrpark ? "Danach darf die Person nicht fahren." : "Der Dienst bleibt geplant: eine Erinnerung, kein Sperrgrund.", dienst: { id: d.id, text: dienstWort(d, s.jetzt), beginn: minute(d.iso, d.von) }, betroffen: [txt(n.maId || n.person), n.ablauf], objekte: [], gerechnet: vorbei ? f.saetze : ["Ablaufdatum aus dem Nachweis"], dienstStunden: null,
      ansicht: { view: n.fuhrpark ? "fuhrpark" : "verwaltung" }, ansichtWort: n.fuhrpark ? "Fuhrpark" : "Verwaltung" }, s.jetzt));
  }
  return out;
}

function ausFuhrpark(s) {
  const heute = tagVon(s.jetzt), grenze = plusTage(heute, baldTage());
  return liste(s.fahrzeuge).filter((f) => istIsoTag(f.tuevBis) && f.tuevBis >= plusTage(heute, -HORIZONT_VERTRAG_TAGE) && f.tuevBis <= grenze && txt(f.maId)).map((f) => zeile({
    id: `tuev|${f.id}`, art: ART.tuev, titel: `TÜV für ${txt(f.name) || "Fahrzeug"}`, baustelle: "", iso: f.tuevBis, wer: "fuhrpark", bis: tagesende(f.tuevBis), ganzerTag: true,
    warum: "Das Fahrzeug ist jemandem zugeordnet", danach: "Danach darf es nicht mehr fahren.", betroffen: [txt(f.id), f.tuevBis], objekte: [{ typ: "fahrzeug", id: f.id, name: txt(f.name), maId: f.maId }], gerechnet: ["TÜV-Datum aus dem Fuhrpark"], dienstStunden: null, ansicht: { view: "fuhrpark" }, ansichtWort: "Fuhrpark" }, s.jetzt));
}

const QUELLEN = [["plan", "Wochenplan"], ["abwesenheit", "Abwesenheiten"], ["fahrten", "Fahrten"], ["unterkunft", "Unterkunft"], ["nachweise", "Nachweise"], ["fuhrpark", "Fuhrpark"]];
/**
 * @param stand ce que lesen.js a lu (forme en tête de lesen.js)
 * → { gelesen, zeilen (encore ouvertes, la plus urgente d'abord), abgelaufen, ohneUhrzeit, nichtGelesen: [mots], naechste }
 */
export function optionenAus(stand) {
  const s = { annahmen: ANNAHMEN, namen: false, ...(stand || {}) };
  if (!Number.isInteger(s.jetzt)) throw new TypeError("optionenAus: jetzt (Minuten) fehlt");
  const alle = [...ausDiensten(s), ...ausUnterkunft(s), ...ausNachweisen(s), ...ausFuhrpark(s)];
  const nach = (a, b) => (a.entscheidenBis.minute - b.entscheidenBis.minute) || (b.dienstStunden || 0) - (a.dienstStunden || 0) || (a.id < b.id ? -1 : 1);
  const zeilen = alle.filter((z) => z.zustand === "dringend" || z.zustand === "offen").sort(nach);
  const g = s.gelesen || {};
  return { gelesen: g.plan === true, zeilen, abgelaufen: alle.filter((z) => z.zustand === "abgelaufen").sort((a, b) => -nach(a, b)), ohneUhrzeit: alle.filter((z) => z.zustand === "zu_pruefen").sort((a, b) => (a.iso < b.iso ? -1 : 1)),
    nichtGelesen: QUELLEN.filter(([k]) => g[k] !== true && !liste(s.verborgen).includes(k)).map(([, w]) => w), verborgen: QUELLEN.filter(([k]) => liste(s.verborgen).includes(k)).map(([, w]) => w), naechste: zeilen[0] || null };
}
