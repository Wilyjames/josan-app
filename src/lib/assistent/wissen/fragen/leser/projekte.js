// JOSAN · Fragen des Katalogs : PROJEKTE (pro-f1 … pro-f9). pro-f1 und pro-f2 rechnen mit der Machbarkeit (lib/zwilling/machbarkeit.js), pro-f3 mit der Stundenrechnung des Projekts
// (projektIstGemerkt, stundenStand), pro-f4 mit nachtragUebersicht, pro-f5 mit den Ketten (ketteKompass.js). Josan prüft und sagt, was fehlt: annehmen tut ein Mensch.
import { machbarkeit, auftragNaechte, ZEILEN_STAND } from "../../../../zwilling/machbarkeit.js";
import { gehoertZuProjekt, projektIstGemerkt } from "../../../../../modules/projekte/logic.js";
import { pjpZahlen } from "../../../../../modules/projekte/projektPremium.js";
import { nachtragUebersicht, NACHTRAG_STATUS_WORT } from "../../../../../modules/projekte/nachtrag.js";
import { offenePosten } from "../../../../../modules/einsatzsteuerung/wochePruefen.js";
import { kettenSchritteWartend } from "../../../../ketten/ketteKompass.js";
import { SCHRITT_WORT } from "../../../../../modules/ketten/wortlaut.js";
import { nachtMin } from "../../../../../modules/statistik/stundenZeit1224.js";
import { funktionsCode, funktionsLabel } from "../../../../funktionen.js";
import { DROLE_LABEL } from "../../../../roles.js";
import { weekEinsaetze } from "../../../../woche.js";
import { teile } from "../erkennen.js"; import { KUNDEN_STANDARD } from "../../../../stammdaten.js"; import { flachWorte } from "../../../themaWahl1224.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { satz, zahlWort, zeitraum, schichtenIn, plusTage, istOrt, datum, tagVon, txt, liste, einmal, zahl, rueckfrage, spanne, euro } from "../werkzeug.js";

const PROJEKTE_ZIEL = { view: "projekte" };
/** La fiche de CE projet (projektZiel1223.js la prend). */
const projektGenau = (id) => (typeof id === "string" && id ? { ...PROJEKTE_ZIEL, projektId: id } : PROJEKTE_ZIEL);
const klein = (s) => txt(s).toLowerCase();
export const projektName = (p) => txt(p.titel) || txt(p.pnr) || "Projekt ohne Titel";
export const lebend = (l) => liste(l).filter((p) => !p.geloescht && !p.archiviert);
/** « Projekt Übung Zwei » : le titre entier dit dans la phrase, le plus long seul. */
function genannt(x) {
  if (x.genannt !== undefined) return x.genannt;
  const s = ` ${teile(x.f.text).join(" ")} `, l = lebend((x.q.projekteListe || {}).projekte).map((p) => ({ p, t: teile(p.titel).join(" ") })).filter((k) => k.t.length >= 4 && s.includes(` ${k.t} `)).sort((a, b) => b.t.length - a.t.length);
  if (!l.length) { const kurz = / projekt (?!ubung |übung )(\S+) /u.exec(s), k = kurz ? lebend((x.q.projekteListe || {}).projekte).filter((p) => teile(p.titel).length > 1 && teile(p.titel).at(-1) === kurz[1]) : []; if (k.length === 1) return (x.genannt = k[0]); }   // A4 26.12 : « Projekt Eins » ist das Projekt Übung Eins, wenn nur eines so endet
  return (x.genannt = l.length && (l.length === 1 || l[0].t !== l[1].t) ? l[0].p : null);
}
export const wasGefragt = (x) => txt(x.f.auftrag || x.f.baustelle || x.f.kunde) || (genannt(x) ? projektName(genannt(x)) : "");
/** Gehört das Projekt zur Frage? Die Regel des Moduls (Projekt-Nr, A-Nummer, Baustelle), dazu der Kunde. Eine Baustelle gehört auch über ihre Schichten im Plan dazu. */
export function projektPasst(x, p) {
  if (x.f.auftrag) return gehoertZuProjekt(p, { pnr: x.f.auftrag, anr: x.f.auftrag });
  if (x.f.baustelle) return gehoertZuProjekt(p, { baustelle: x.f.baustelle }) || x.weeks.some((w) => weekEinsaetze(w).some((e) => istOrt(x, e.baustelle) && gehoertZuProjekt(p, e)));
  if (!x.f.kunde && genannt(x)) return p === genannt(x);
  return !!x.f.kunde && klein(p.kunde) === klein(x.f.kunde);
}

// ---------- Machbarkeit ----------
/** Was der Wochenplan ab heute für den Auftrag vorsieht: je Baustelle und Uhrzeit die Tage und die nötigen Funktionen (offene Posten zählen mit). */
function anfragenAusPlan(x) {
  const z = { von: x.heute, bis: plusTage(x.heute, 365) }, je = new Map();
  const merken = (ort, zeit, iso, code, n) => { const k = `${ort}|${zeit}`; if (!je.has(k)) je.set(k, { baustelle: ort, uhrzeit: zeit, tage: new Map() }); const t = je.get(k).tage; if (!t.has(iso)) t.set(iso, new Map()); t.get(iso).set(code, (t.get(iso).get(code) || 0) + n); };
  const eigenes = wasGefragt(x) && !x.f.auftrag && !x.f.baustelle && !x.f.kunde ? genannt(x) : null;   // das Projekt beim Namen: nur seine Schichten
  const passt = (e) => (!eigenes || gehoertZuProjekt(eigenes, e)) && istOrt(x, e.baustelle) && (!x.f.auftrag || klein(e.anr) === klein(x.f.auftrag)) && (!x.f.kunde || klein(e.kunde) === klein(x.f.kunde));
  const orte = new Set();
  for (const e of schichtenIn(x, z)) if (passt(e)) { orte.add(txt(e.baustelle)); if (txt(e.funktion)) merken(txt(e.baustelle), e.von && e.bis ? `${e.von}-${e.bis}` : txt(e.uhrzeit), e.iso, funktionsCode(e.funktion) || txt(e.funktion), 1); }
  for (const p of x.weeks.flatMap((w) => offenePosten(w) || [])) if (p.iso >= z.von && orte.has(p.baustelle)) for (const o of p.offen) merken(p.baustelle, p.uhrzeit, p.iso, o.code, o.anzahl);
  return [...je.values()].map((g) => { const f = new Map(); for (const t of g.tage.values()) for (const [c, n] of t) f.set(c, Math.max(f.get(c) || 0, n)); return { baustelle: g.baustelle, uhrzeit: g.uhrzeit, naechte: [...g.tage.keys()].sort(), funktionen: [...f].map(([code, anzahl]) => ({ code, anzahl })), material: [], aus: "plan" }; });
}
/** Die Anfragen zur Frage: zuerst die letzte gespeicherte Prüfung des Projekts, sonst der Wochenplan. */
function anfragen(x) {
  const projekte = lebend(x.q.projekteListe.projekte).filter((p) => projektPasst(x, p)), projekt = projekte.length === 1 ? projekte[0] : null;
  const v = liste(projekt && projekt.varianten).filter((k) => k.anfrage && k.status !== "verworfen").sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)))[0];
  if (v) { const naechte = auftragNaechte(v.anfrage).naechte.filter((n) => n >= x.heute); if (naechte.length) return { projekte, projekt, liste: [{ ...v.anfrage, naechte, aus: "pruefung" }] }; }
  const material = liste(projekt && projekt.sollMaterial).filter((m) => m.name).map((m) => ({ name: m.name, menge: m.menge }));
  return { projekte, projekt, liste: anfragenAusPlan(x).map((a) => ({ ...a, material })) };
}
function pruefen(x, projekt, a) {
  const M = x.q.projekteMachbarkeit, sd = x.sd, zahlOder = (v) => (v === "" || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
  return machbarkeit({ auftrag: { projektId: projekt ? projekt.id : null, titel: projekt ? projektName(projekt) : "", kunde: projekt ? txt(projekt.kunde) : "", ...a }, weeks: x.weeks, sd: Array.isArray(sd.mitarbeiter) ? sd : null, verf: M.verf, antraege: x.q.antraege, dokumente: M.dokumente, material: M.material,
    unterkuenfte: { ...M.unterkuenfte, kraftstoff: { verbrauchL100: zahlOder(sd.verbrauch), preisEurL: zahlOder(sd.preis) }, baustellenAdr: sd.baustellenAdr && typeof sd.baustellenAdr === "object" ? sd.baustellenAdr : null }, preise: null, jetzt: x.jetzt });
}
const RANG = [ZEILEN_STAND.LUECKE, ZEILEN_STAND.NICHT_BEURTEILBAR, ZEILEN_STAND.ZU_BESTAETIGEN, ZEILEN_STAND.GEDECKT];
const tage = (n) => zahlWort(n, "Tag", "Tage");
const HAEUSER = (x) => { const M = x.q.projekteMachbarkeit; return M && M.unterkuenfte ? M.unterkuenfte.haeuser : null; };
const QUELLE_WORT = { weeks: "Wochenplan", stammdaten: "Stammdaten", antraege: "Abwesenheiten", schulungen: "Schulungen", maDokumente: "Dokumente", qualis: "Qualifikationen", verf: "Verfügbarkeiten" };
/** Z0 24.12 : ein Haus, das für diese Baustelle eingetragen ist und dessen Vertrag am ersten Tag noch läuft, wird genannt : « keine gebucht » allein verschwieg es. Belegung und freie Betten sage ich hier nicht. */
const hausWort = (a, haeuser) => { const ort = txt(a && a.baustelle).toLowerCase(), von = txt(a && a.von).slice(0, 10), l = ort ? liste(haeuser).filter((h) => txt(h.baustelle).toLowerCase() === ort && (!h.vertragsEnde || !von || h.vertragsEnde >= von)) : []; return l.length ? `; eingetragen ist für die Baustelle: ${l.slice(0, 3).map((h) => `${h.name}${h.plaetze ? ` (${zahlWort(h.plaetze, "Platz", "Plätze")})` : ""}`).join(", ")}` : ""; };
/** Was fehlt, je Anfrage: Personen (Funktion und Tage), Material, Unterkunft. Kein Grund einer Person: er kann ihre Gesundheit betreffen. */
function fehltZeilen(a, r, haeuser = null) {
  const wo = a.baustelle ? `${a.baustelle}: ` : "", aus = [];
  for (const f of liste(r.zeilen).filter((k) => k.art === "funktion")) {
    const offen = f.naechte.filter((n) => n.fehlt > 0), wartet = einmal(f.naechte.flatMap((n) => n.zuBestaetigen.map((p) => p.name)));
    if (offen.length) aus.push(`${wo}${Math.max(...offen.map((n) => n.fehlt))} × ${funktionsLabel(f.code)} fehlt an ${offen.length > 5 ? `${offen.length} Tagen` : offen.map((n) => datum(n.iso)).join(", ")}`);
    if (wartet.length) aus.push(`${wo}${funktionsLabel(f.code)}: Verfügbarkeit noch bestätigen (${wartet.join(", ")})`);
  }
  const m = liste(r.zeilen).find((k) => k.art === "material"), u = liste(r.zeilen).find((k) => k.art === "unterkunft");
  if (m && m.status === ZEILEN_STAND.NICHT_BEURTEILBAR && !liste(m.positionen).some((p) => p.status)) aus.push(`${wo}Material: nicht gelesen`);
  else if (m) for (const p of liste(m.positionen)) { if (p.status === "gebunden") aus.push(`${wo}Material ${p.name}: nicht genug frei`); if (p.status === "unbekannt") aus.push(`${wo}Material ${p.name}: ${p.artikelId ? "Menge nicht lesbar" : "nicht im Inventar"}`); }
  if (u) aus.push(`${wo}Unterkunft: ${{ [ZEILEN_STAND.GEDECKT]: "", [ZEILEN_STAND.ZU_BESTAETIGEN]: "Angebot noch bestätigen", [ZEILEN_STAND.NICHT_BEURTEILBAR]: "nicht gelesen" }[u.status] ?? `keine gebucht, falls ihr eine braucht${hausWort(a, haeuser)}`}`);
  return aus.filter((t) => !/: $/.test(t));
}
const MENSCH = "Wily prüft nur. Annehmen entscheidet ein Mensch, der Wochenplan bleibt unverändert.";
/** Gemeinsamer Anfang von pro-f1 und pro-f2: welcher Auftrag, und die Prüfung dazu. Rückgabe { ende } oder { name, laeufe }. */
function auftragLage(x) {
  const offen = lebend(x.q.projekteListe.projekte).filter((p) => !(p.zeitraum && txt(p.zeitraum.bis) && txt(p.zeitraum.bis) < x.heute));
  if (!wasGefragt(x)) return { ende: rueckfrage("Welchen Auftrag meinst du? Nenne die A-Nummer oder die Baustelle.", offen.map((p) => [projektName(p), liste(p.anrs)[0]].filter(Boolean).join(", "))) };
  const a = anfragen(x), name = wasGefragt(x);
  if (!a.liste.length) {
    const p = a.projekt, zr = p && p.zeitraum && txt(p.zeitraum.von) ? spanne(p.zeitraum.von, p.zeitraum.bis) : "";
    if (!p && a.projekte.length > 1) return { ende: rueckfrage(`${name} hat mehrere Projekte. Welches meinst du?`, a.projekte.map(projektName)) };
    if (!p) return { ende: satz(`${name}: Dazu kenne ich ab heute keinen Auftrag und keine Schicht.`, [], { ziel: PROJEKTE_ZIEL, grenze: "Lege das Projekt an und starte dort « Machbarkeit prüfen »." }) };
    return { name, ohneAngaben: [...(zr ? [] : ["Zeitraum"]), "Uhrzeit", "Funktionen und Anzahl der Personen"], zr, projekt: p };
  }
  return { name, projekt: a.projekt, laeufe: a.liste.map((l) => ({ a: l, r: pruefen(x, a.projekt, l) })) };
}
const nichtGelesenWort = (laeufe) => einmal(laeufe.flatMap(({ r }) => liste(r.stand && r.stand.fehlendeQuellen)).map((q) => QUELLE_WORT[q] || q));
function grenzeVon(laeufe) {
  const n = nichtGelesenWort(laeufe);
  return [n.length ? `Nicht gelesen: ${n.join(", ")}.` : "", laeufe.some(({ a }) => a.aus === "plan") ? "Geprüft sind die Tage und Funktionen aus dem Wochenplan ab heute." : "Geprüft ist die letzte Anfrage im Projekt.", laeufe.length > 1 ? "Jede Baustelle ist für sich geprüft." : "", MENSCH].filter(Boolean).join(" ");
}

// ---------- Soll gegen Ist ----------
export function sollIst(x, p) {
  const ist = projektIstGemerkt({ weeks: x.weeks, projekt: p, katalogKunde: {}, heute: x.heute }), von = txt((p.zeitraum || {}).von);
  // Die Seite des Projekts zählt auch Schichten vor dem Beginn (`ausserhalb`) : dieselbe Zahl, aber der Teil davor wird genannt (Z0, 25.12.).
  const vorher = von ? liste(ist && ist.ausserhalb).filter((e) => e.datum && e.datum < von).reduce((s, e) => s + (+e.stunden || 0), 0) : 0;
  return { ...pjpZahlen({ p, ist, heute: x.heute }).h, vorher: Math.round(vorher * 100) / 100 };
}
export function sollSatz(p, h) {
  const k1 = (v) => zahl(v, Number.isInteger(v) ? 0 : 1), davor = h.vorher > 0 ? ` Davon sind ${k1(h.vorher)} h vor dem Beginn am ${datum(p.zeitraum.von)} geleistet, seit dem Beginn sind es ${k1(Math.round((h.ist - h.vorher) * 100) / 100)} h.` : "";
  const n = projektName(p), i = zahl(h.ist, Number.isInteger(h.ist) ? 0 : 1), s = h.soll == null ? "" : zahl(h.soll, Number.isInteger(h.soll) ? 0 : 1);
  if (h.soll == null) return `${n}: ${i} h geleistet, ein Soll ist nicht eingetragen.${davor}`;
  return h.ueber ? `${n} liegt über dem Soll: ${i} von ${s} h, ${zahl(h.mehr, Number.isInteger(h.mehr) ? 0 : 1)} h zu viel.${davor}` : `${n} liegt im Soll: ${i} von ${s} h, ${zahl(h.rest, Number.isInteger(h.rest) ? 0 : 1)} h sind noch frei.${davor}`;
}

/** Die Namen der Ketten (die Definition trägt nur ihren Schlüssel). */
const KETTE_WORT = { abwesenheit: "Ersatz bei Abwesenheit", baustellenende: "Baustellenende", neuer_auftrag: "Neuer Auftrag", aufnahme: "Aufnahme", audit_probe: "Audit-Probe", erneuerung_nachweis: "Nachweis erneuern", erneuerung_tuev: "TÜV erneuern",
  erneuerung_fuehrerschein: "Führerschein erneuern", erneuerung_material: "Material erneuern", ersatz_schichten: "Ersatz für Schichten", funktion_folge: "Ablauf" };
const profil = (r) => DROLE_LABEL[r] || txt(r);

export const PROJEKTE = {
  "pro-f1": {
    titel: "Auftrag annehmen", quelle: "Machbarkeit (Wochenplan, Funktionen, Verfügbarkeit, Abwesenheiten, Material, Unterkunft)", braucht: ["projekteListe", "projekteMachbarkeit", "plan", "stammdaten"], gern: ["antraege"],
    leser(x) {
      const l = auftragLage(x); if (l.ende) return l.ende;
      if (l.ohneAngaben) return satz(`${l.name}: Das lässt sich noch nicht sagen, es fehlen Angaben.`, l.ohneAngaben.map((t) => ({ text: `Fehlt im Projekt: ${t}`, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, grenze: MENSCH });
      const funktionen = l.laeufe.flatMap(({ a, r }) => liste(r.zeilen).filter((k) => k.art === "funktion").map((k) => ({ ...k, wo: l.laeufe.length > 1 ? `${a.baustelle}, ` : "" }))), n = new Set(l.laeufe.flatMap(({ a }) => a.naechte)).size;
      const stand = RANG.find((s) => funktionen.some((k) => k.status === s)) || ZEILEN_STAND.NICHT_BEURTEILBAR, fehlt = l.laeufe.flatMap(({ a, r }) => fehltZeilen(a, r, HAEUSER(x)));
      const kopf = { [ZEILEN_STAND.GEDECKT]: `Ja, ${l.name} ist machbar: ${tage(n)}, die Besetzung reicht.`, [ZEILEN_STAND.ZU_BESTAETIGEN]: `${l.name} ist machbar, wenn noch Personen zusagen: ${tage(n)} geprüft.`,
        [ZEILEN_STAND.LUECKE]: `Nein, so noch nicht: Für ${l.name} fehlen Personen.`, [ZEILEN_STAND.NICHT_BEURTEILBAR]: `${l.name}: Das lässt sich gerade nicht sicher sagen.` }[stand];
      const da = funktionen.map((k) => ({ text: `${k.wo}${funktionsLabel(k.code)}: ${k.anzahl} nötig, ${k.status === ZEILEN_STAND.GEDECKT ? "gedeckt" : k.luecken.length ? `${tage(k.luecken.length)} offen` : k.status === ZEILEN_STAND.ZU_BESTAETIGEN ? "noch zu bestätigen" : "nicht beurteilbar"}`, ziel: PROJEKTE_ZIEL }));
      return satz(kopf, [...da, ...fehlt.filter((t) => !/fehlt an|bestätigen \(/.test(t)).map((t) => ({ text: t, ziel: PROJEKTE_ZIEL }))], { ziel: PROJEKTE_ZIEL, grenze: grenzeVon(l.laeufe) });
    },
  },
  "pro-f2": {
    titel: "Was für den Auftrag fehlt", quelle: "Machbarkeit (Wochenplan, Funktionen, Verfügbarkeit, Abwesenheiten, Material, Unterkunft)", braucht: ["projekteListe", "projekteMachbarkeit", "plan", "stammdaten"], gern: ["antraege"],
    leser(x) {
      const l = auftragLage(x); if (l.ende) return l.ende;
      if (l.ohneAngaben) return satz(`Für ${l.name} fehlen zuerst Angaben im Projekt.`, l.ohneAngaben.map((t) => ({ text: t, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, grenze: "Danach prüft Wily Personen, Material und Unterkunft." });
      const fehlt = l.laeufe.flatMap(({ a, r }) => fehltZeilen(a, r, HAEUSER(x))), n = nichtGelesenWort(l.laeufe);
      return satz(fehlt.length ? `Für ${l.name} ${fehlt.length === 1 ? "ist noch 1 Punkt" : `sind noch ${fehlt.length} Punkte`} offen.` : n.length ? `Für ${l.name} fehlt nichts Bekanntes, aber nicht alles ist gelesen.` : `Für ${l.name} fehlt nichts.`, fehlt.map((t) => ({ text: t, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, grenze: grenzeVon(l.laeufe) });
    },
  },
  "pro-f3": {
    titel: "Soll gegen Ist", quelle: "Projekte (Soll-Stunden) und Wochenplan (geleistete Stunden bis heute)", nenntSelbst: true, braucht: ["projekteListe", "plan"],
    leser(x) {
      if (x.f.unbekannt && !wasGefragt(x)) return rueckfrage(`„${x.f.unbekannt}“ finde ich nicht. Welches Projekt meinst du?`, lebend(x.q.projekteListe.projekte).map(projektName));
      const alle = lebend(x.q.projekteListe.projekte), P = wasGefragt(x) ? alle.filter((p) => projektPasst(x, p)) : alle, grenze = "Gezählt sind die Stunden im Wochenplan bis heute. Geplante Stunden zählen nicht mit.";
      if (!P.length) return satz(wasGefragt(x) ? `${wasGefragt(x)} gehört zu keinem Projekt. Ohne Projekt gibt es kein Soll.` : "Es ist kein Projekt angelegt.", [], { ziel: PROJEKTE_ZIEL });
      const l = P.map((p) => ({ p, h: sollIst(x, p) })).sort((a, b) => (b.h.mehr || 0) - (a.h.mehr || 0) || (b.h.quote || 0) - (a.h.quote || 0));
      if (l.length === 1 && x.f.zeit.genannt && ["monat", "woche", "tag"].includes(x.f.zeit.genannt)) {   // S1 25.12 (Z0) : « Stunden Projekt Übung Eins im Dezember, wie viel davon nachts » nannte alle Stunden seit Beginn
        const p = l[0].p, z = zeitraum(x.f, "monat"), E = schichtenIn(x, z).filter((e) => e.wirk && e.wirk.zaehlt && gehoertZuProjekt(p, e)), war = E.filter((e) => e.iso <= x.heute), dann = E.filter((e) => e.iso > x.heute), std = (xs, f = (e) => Number(e.net) || 0) => `${zahl(Math.round(xs.reduce((s, e) => s + f(e), 0) / 6) / 10, 1)} h`, nacht = /nacht/iu.test(txt(x.f.roh || x.f.text));
        return satz(`${projektName(p)}, ${z.wort}: ${E.length ? `${std(war)} in ${zahlWort(war.length, "Schicht", "Schichten")}${nacht ? `, davon ${std(war, (e) => Math.min(nachtMin(e), Number(e.net) || 0))} in der Nacht` : ""}.${dann.length ? ` Geplant sind noch ${std(dann)}.` : ""}` : "Es ist keine Schicht im Plan."}`, /soll|plan|budget|verglei/iu.test(txt(x.f.roh || x.f.text)) ? [{ text: `Das ganze Projekt: ${sollSatz(p, l[0].h)}`, ziel: PROJEKTE_ZIEL }] : [], { ziel: PROJEKTE_ZIEL, grenze: `Aus dem Wochenplan, ohne Pausen.${nacht ? " Nacht heißt hier: zwischen 23 und 6 Uhr." : ""}` });
      }
      if (l.length === 1) { const { p, h } = l[0], weit = /prozent|fortschritt|fertigstell/iu.test(txt(x.f.roh || x.f.text)); return satz(sollSatz(p, h), [...(weit && Number(h.soll) > 0 ? [{ text: `Verbraucht sind ${zahl(Math.round((h.ist / h.soll) * 100), 0)} Prozent der Soll-Stunden`, ziel: PROJEKTE_ZIEL }] : []), ...(h.prognose != null && !(h.vorher > 0) ? [{ text: `Wenn es so weitergeht: ${zahl(h.prognose, 0)} h am Ende${h.prognoseUeber ? ", mehr als das Soll" : ""}`, ziel: PROJEKTE_ZIEL }] : []), ...(p.zeitraum && txt(p.zeitraum.von) ? [{ text: `Zeitraum: ${spanne(p.zeitraum.von, p.zeitraum.bis)}`, ziel: PROJEKTE_ZIEL }] : [])], { ziel: PROJEKTE_ZIEL, grenze: weit ? `Den Baufortschritt führt die App nicht als Zahl. ${grenze}` : grenze }); }
      const ueber = l.filter((k) => k.h.ueber).length;
      return satz(`${wasGefragt(x) ? `${wasGefragt(x)}: ` : ""}${ueber ? `${ueber} von ${l.length} Projekten ${ueber === 1 ? "liegt" : "liegen"} über dem Soll.` : `Keines von ${l.length} Projekten liegt über dem Soll.`}`, l.map(({ p, h }) => ({ text: sollSatz(p, h), ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, grenze });
    },
  },
  "pro-f4": {
    titel: "Fällige Nachträge", quelle: "Projekte (Nachträge und ihr Stand)", braucht: ["projekteListe"], gern: ["projekteLv"],
    leser(x) {
      if (!x.q.projekteListe.nachtraege) return { gemessen: false, kopf: "Fällige Nachträge: nicht gelesen.", zeilen: [], ziel: PROJEKTE_ZIEL, grenze: "Die Nachträge konnten gerade nicht gelesen werden. Das ist keine Null." };
      const je = new Map(liste(x.q.projekteListe.projekte).map((p) => [p.id, p])), N = x.q.projekteListe.nachtraege.filter((n) => !wasGefragt(x) || (je.get(n.projektId) && projektPasst(x, je.get(n.projektId))));
      const u = nachtragUebersicht(N, { heute: x.heute }), nach = new Map(N.map((n) => [n.id, n])), offen = N.filter((n) => ["erfasst", "pruefung", "eingereicht", "genehmigt"].includes(n.status));
      const name = (n) => `${txt(n.betreff) || txt(n.nr) || "Nachtrag"}${je.get(n.projektId) ? ` (${projektName(je.get(n.projektId))})` : ""}`, wo = wasGefragt(x) ? `${wasGefragt(x)}: ` : "";
      const alt = u.liegenGeblieben.map((l) => ({ id: l.id, text: `${name(nach.get(l.id))}: ${l.text}`, ziel: projektGenau(nach.get(l.id).projektId) })), rest = offen.filter((n) => !alt.some((a) => a.id === n.id)).map((n) => ({ text: `${name(n)}: ${NACHTRAG_STATUS_WORT[n.status] || n.status}`, ziel: projektGenau(n.projektId) }));
      const darf = !!(x.q.projekteLv && x.q.projekteLv.darf), T = ` ${flachWorte(x.f.text)} `, einer = N.filter((n) => [txt(n.nr), txt(n.betreff)].some((k) => flachWorte(k).length > 3 && T.includes(` ${flachWorte(k)} `)));   // S5 25.12 : « Nachtrag NT-3, wie viel Geld ? » : der eine, mit Betrag, Stand und Tag
      if (einer.length === 1) { const n = einer[0], tag = datum(txt(n.ts || n.erstelltAm || n.createdAt).slice(0, 10)); return satz(`${[txt(n.nr), name(n)].filter((k, i, l) => l.indexOf(k) === i && k).join(", ")}: ${NACHTRAG_STATUS_WORT[n.status] || n.status}${darf ? (Number(n.betrag) ? `, ${euro(Number(n.betrag))}` : ", ohne Betrag") : ""}${tag ? `, erfasst am ${tag}` : ""}.`, alt.filter((k) => k.id === n.id).map(({ text, ziel }) => ({ text, ziel })), { ziel: projektGenau(n.projektId) }); }
      if (!offen.length) return satz(`${wo}Es ist kein Nachtrag offen.`, [], { ziel: PROJEKTE_ZIEL });
      return satz(alt.length ? `${wo}${zahlWort(alt.length, "Nachtrag ist", "Nachträge sind")} fällig, ${offen.length} sind insgesamt offen.` : `${wo}Kein Nachtrag ist fällig, ${zahlWort(offen.length, "ist", "sind")} in Arbeit.`, [...alt.map(({ text, ziel }) => ({ text, ziel })), ...rest],
        { ziel: PROJEKTE_ZIEL, grenze: "Fällig heißt: 14 Tage ohne Bewegung, oder 7 Tage nach dem Ja des Kunden ohne Rechnung." });
    },
  },
  "pro-f5": {
    titel: "Laufende Ketten", quelle: "Ketten (Schritte und Freigaben)", braucht: ["projekteKetten"],
    leser(x) {
      const K = x.q.projekteKetten.filter((k) => !k.abgebrochen && !["erledigt", "abgebrochen"].includes(txt(k.stand))), ort = (k) => txt(k.kontext && k.kontext.baustelle);
      const l = K.filter((k) => (!x.f.baustelle || istOrt(x, ort(k))) && (!x.f.auftrag || klein(k.kontext && k.kontext.anr) === klein(x.f.auftrag)));
      const wo = x.f.baustelle || x.f.auftrag, warte = new Map(liste(kettenSchritteWartend(l)).map((w) => [w.ketteId, w]));
      if (!l.length) return satz(wo ? `Auf ${wo} läuft keine Kette.` : "Im Moment läuft keine Kette.", [], { ziel: PROJEKTE_ZIEL });
      const zeile = (k) => { const w = warte.get(txt(k.id)), was = [KETTE_WORT[txt(k.kette)] || "Kette", wo ? "" : ort(k)].filter(Boolean).join(", ");
        return `${was}: ${w ? `${SCHRITT_WORT[`kette.schritt.${w.schritt}`] || txt(w.schritt).replace(/_/g, " ")}, wartet auf ${w.fuer.includes(x.drole) ? "dich" : w.fuer.map(profil).join(", ") || "eine Freigabe"}${w.zeit && datum(tagVon(w.zeit)) ? ` seit ${datum(tagVon(w.zeit))}` : ""}` : "läuft"}`; };
      const je = new Map(); for (const k of l) { const t = zeile(k); je.set(t, (je.get(t) || 0) + 1); }
      return satz(`${wo ? `Auf ${wo} ${l.length === 1 ? "läuft" : "laufen"}` : `Es ${l.length === 1 ? "läuft" : "laufen"}`} ${zahlWort(l.length, "Kette", "Ketten")}, ${warte.size ? zahlWort(warte.size, "wartet", "warten") : "keine wartet"} auf jemanden.`, [...je].map(([t, n]) => ({ text: n > 1 ? `${t} (${n}-mal)` : t, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL });
    },
  },
  "pro-f6": {
    titel: "Beginn und Ende der Projekte", quelle: "Projekte (Zeitraum)", ansicht: "projekte", braucht: ["projekteListe"],
    leser(x) {
      const alle = lebend(x.q.projekteListe.projekte), P = wasGefragt(x) ? alle.filter((p) => projektPasst(x, p)) : alle, start = /\b(start|starten|startet|beginn|beginnt|beginnen|fängt|fangen)\b/i.test(x.f.text), feld = start ? "von" : "bis";
      const am = (p) => txt(p.zeitraum && p.zeitraum[feld]).slice(0, 10), rest = (iso) => { const n = Math.round((Date.parse(iso) - Date.parse(x.heute)) / 864e5); return n > 0 ? `, in ${zahlWort(n, "Tag", "Tagen")}` : n === 0 ? ", heute" : ""; };
      const wortVon = (p) => (am(p) ? `${projektName(p)} ${start ? (am(p) < x.heute ? "läuft seit" : "beginnt am") : am(p) < x.heute ? "war bis" : "endet am"} ${datum(am(p))}${rest(am(p))}` : `${projektName(p)}: ${start ? "Beginn" : "Ende"} nicht eingetragen`);
      if (wasGefragt(x) && !P.length) return satz(`${wasGefragt(x)} gehört zu keinem Projekt.`, [], { ziel: PROJEKTE_ZIEL });
      if (wasGefragt(x) && P.length === 1) return satz(`${wortVon(P[0])}.`, [], { ziel: PROJEKTE_ZIEL });
      const jahr = !x.f.zeit.genannt && /dieses\s+jahr|heuer|jahresende/iu.test(`${x.f.roh || ""} ${x.f.text}`) ? x.heute.slice(0, 4) : "";
      if (x.f.zeit.genannt || jahr) {   // « Was muss diese Woche fertig werden? », « wie viele enden dieses Jahr noch » : nur dieser Zeitraum
        const z = jahr ? { von: /noch|jahresende/iu.test(x.f.roh || x.f.text) ? x.heute : `${jahr}-01-01`, bis: `${jahr}-12-31`, wort: jahr } : zeitraum(x.f), D = P.filter((p) => am(p) && am(p) >= z.von && am(p) <= z.bis).sort((a, b) => am(a).localeCompare(am(b))), offen = P.filter((p) => !am(p)).length;
        return satz(`${z.wort}: ${D.length ? zahlWort(D.length, `Projekt ${start ? "beginnt" : "endet"}`, `Projekte ${start ? "beginnen" : "enden"}`) : `Kein Projekt ${start ? "beginnt" : "endet"}`}.`, D.map((p) => ({ text: wortVon(p), ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, ...(offen ? { grenze: `Bei ${zahlWort(offen, "Projekt", "Projekten")} ist kein ${start ? "Beginn" : "Ende"} eingetragen.` } : {}) });
      }
      const l = P.filter((p) => am(p) && am(p) >= x.heute).sort((a, b) => am(a).localeCompare(am(b))), ohne = P.filter((p) => !am(p)).length;
      return satz(l.length ? `Als Nächstes ${start ? "beginnt" : "endet"} ${projektName(l[0])} am ${datum(am(l[0]))}${rest(am(l[0]))}.` : `Kein Projekt ${start ? "beginnt" : "endet"} ab heute.`, l.map((p) => ({ text: wortVon(p), ziel: PROJEKTE_ZIEL })),
        { ziel: PROJEKTE_ZIEL, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Projekt", "Projekten")} ist kein ${start ? "Beginn" : "Ende"} eingetragen.` } : {}) });
    },
  },
  "pro-f7": {   // un Auftrag = une A-Nummer du plan ; sans A-Nummer, la Baustelle compte pour un
    titel: "Aufträge je Kunde", quelle: "Wochenplan (A-Nummern der Schichten)", braucht: ["plan"],
    leser(x) {
      const tage = x.weeks.filter((w) => w && w.monday).map((w) => isoDay(dayDate(w.monday, 0))).sort(), MONAT = { view: "monat" };
      if (!tage.length) return satz("Es gibt noch keinen Wochenplan.", [], { ziel: MONAT });
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: tage[0], bis: plusTage(tage[tage.length - 1], 6), wort: `Im Wochenplan vom ${datum(tage[0])} bis ${datum(plusTage(tage[tage.length - 1], 6))}` };
      const je = new Map(); let ohne = 0;
      for (const e of schichtenIn(x, z)) {
        const k = txt(e.kunde); if (!k) { ohne += 1; continue; }
        if (!je.has(klein(k))) je.set(klein(k), { name: k, a: new Set(), n: 0 }); const g = je.get(klein(k)); g.n += 1; g.a.add(klein(e.anr) || `ort:${klein(e.baustelle)}`);
      }
      // Der Kunde beim Namen : aus der Frage, sonst der ganze Name im Satz (der längste zuerst).
      const s = ` ${teile(x.f.text).join(" ")} `, name = txt(x.f.kunde) || ([...je.values()].map((g) => g.name).filter((n) => s.includes(` ${teile(n).join(" ")} `)).sort((a, b) => b.length - a.length)[0] || [...liste(x.sd && x.sd.kunden), ...KUNDEN_STANDARD].map((k) => txt((k && k.name) || k)).filter((n) => n.length > 2 && s.includes(` ${teile(n).join(" ")} `)).sort((a, b) => b.length - a.length)[0] || "");   // A4 26.12 : ein Kunde ohne Schicht im Plan wird beim Namen genannt, statt aller anderen
      const l = [...je.values()].filter((g) => !name || klein(g.name) === klein(name)).sort((a, b) => (x.f.wenig ? a.a.size - b.a.size || a.n - b.n : b.a.size - a.a.size || b.n - a.n) || a.name.localeCompare(b.name)), auf = (g) => zahlWort(g.a.size, "Auftrag", "Aufträge");
      const grenze = `Gezählt sind die A-Nummern mit Schichten im Wochenplan.${ohne ? ` ${zahlWort(ohne, "Schicht hat", "Schichten haben")} keinen Kunden und zählen nicht mit.` : ""}`;
      if (!l.length) return satz(`${z.wort}: ${name ? `Für ${name} ist keine Schicht` : "Es ist keine Schicht mit Kunde"} geplant.`, [], { ziel: MONAT, grenze });
      const alle = new Set(l.flatMap((g) => [...g.a])).size;
      if (!name && /^\s*wie viele auftr/i.test(txt(x.f.roh)) && !/kunde/i.test(txt(x.f.roh))) return satz(`${z.wort.replace(/^Im Wochenplan vom/, "Vom")}: ${zahlWort(alle, "Auftrag steht", "Aufträge stehen")} im Wochenplan.`, l.map((g) => ({ text: `${g.name}: ${auf(g)}, ${zahlWort(g.n, "Schicht", "Schichten")}`, ziel: MONAT })), { ziel: MONAT, grenze });
      if (name) return satz(`${z.wort}: ${l[0].name} hat ${auf(l[0])}.`, [{ text: `${zahlWort(l[0].n, "Schicht", "Schichten")}`, ziel: MONAT }], { ziel: MONAT, grenze });
      const vorn = l.filter((g) => g.a.size === l[0].a.size);
      return satz(vorn.length === 1 ? `${z.wort}: ${l[0].name} hat die ${x.f.wenig ? "wenigsten" : "meisten"} Aufträge, ${l[0].a.size} von ${new Set(l.flatMap((g) => [...g.a].map((a) => `${g.name}|${a}`))).size}.` : `${z.wort}: ${`${vorn.slice(0, -1).map((g) => g.name).join(", ")} und ${vorn[vorn.length - 1].name}`} haben gleich viele Aufträge, je ${l[0].a.size}.`,
        l.map((g) => ({ text: `${g.name}: ${auf(g)}, ${zahlWort(g.n, "Schicht", "Schichten")}`, ziel: MONAT })), { ziel: MONAT, grenze });
    },
  },
  "pro-f8": {   // l'app ne tient pas d'offres : ce qui attend le client, ce sont les Nachträge eingereicht ; dit tel quel
    titel: "Offene Angebote", quelle: "Projekte (eingereichte Nachträge)", ansicht: "projekte", braucht: ["projekteListe"],
    leser(x) {
      const KEIN = "Angebote für neue Aufträge führt die App nicht.";
      if (!x.q.projekteListe.nachtraege) return { gemessen: false, kopf: "Eingereichte Nachträge: nicht gelesen.", zeilen: [], ziel: PROJEKTE_ZIEL, grenze: `Das ist keine Null. ${KEIN}` };
      const je = new Map(lebend(x.q.projekteListe.projekte).map((p) => [p.id, p])), l = x.q.projekteListe.nachtraege.filter((n) => n.status === "eingereicht" && !n.geloescht && (!wasGefragt(x) || (je.get(n.projektId) && projektPasst(x, je.get(n.projektId)))));
      const name = (n) => `${txt(n.betreff) || txt(n.nr) || "Nachtrag"}${je.get(n.projektId) ? ` (${projektName(je.get(n.projektId))})` : ""}`;
      return satz(`${KEIN} ${l.length ? `${zahlWort(l.length, "Nachtrag wartet", "Nachträge warten")} auf die Antwort des Kunden.` : "Auch kein Nachtrag wartet auf den Kunden."}`, l.map((n) => ({ text: name(n), ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL });
    },
  },
  "pro-f9": {   // une demande = une Machbarkeit enregistrée au projet et pas encore tranchée
    titel: "Neue Projektanfragen", quelle: "Projekte (gespeicherte Machbarkeitsprüfungen)", ansicht: "projekte", braucht: ["projekteListe"],
    leser(x) {
      const l = lebend(x.q.projekteListe.projekte).filter((p) => !wasGefragt(x) || projektPasst(x, p)).map((p) => ({ p, v: liste(p.varianten).filter((v) => v.status === "erfasst").sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm))), ja: liste(p.varianten).some((v) => v.status === "angenommen") })).filter((k) => k.v.length && !k.ja)
        .sort((a, b) => txt(b.v[0].erfasstAm).localeCompare(txt(a.v[0].erfasstAm)));
      return satz(l.length ? `${zahlWort(l.length, "Projektanfrage wartet", "Projektanfragen warten")} auf eine Entscheidung.` : "Keine Projektanfrage wartet auf eine Entscheidung.",
        l.map(({ p, v }) => ({ text: `${projektName(p)}${txt(p.kunde) ? `, ${txt(p.kunde)}` : ""}${v[0].erfasstAm ? `: geprüft am ${datum(tagVon(v[0].erfasstAm))}` : ""}`, ziel: projektGenau(p.id) })), { ziel: PROJEKTE_ZIEL, grenze: "Gezählt sind Anfragen, die im Projekt mit « Machbarkeit prüfen » gespeichert sind. Post und E-Mails liest Wily dafür nicht." });
    },
  },
};
