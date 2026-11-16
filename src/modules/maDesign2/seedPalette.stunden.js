// ============================================================
//  MA-DESIGN-2b · Fragment « Stunden » du monde palette (dev seulement,
//  ?dev=ma&welt=palette ; assembleur : src/modules/ma-design/seedPalette.js,
//  fenêtre MA-DESIGN-1b). DONNÉES seulement, aux formes que lisent les hooks
//  de la prod :
//   · weeks      : KW 40–45 (data.weeks, emptyBlock/leereZeile) ;
//   · ist        : state:ist  { [e.id]: { von, bis, st, ts, plan, name } } ;
//   · zeitbefunde : state:zeitbefunde (le sidecar du Lohn-Manager)
//                  { [zeitbefundId]: { korrekturen: [{ art:"abrechnung", minuten, … }] } } ;
//   · mitarbeiter : la fiche de MA-13 (stammdaten.mitarbeiter) ;
//   · vertragsWochenstunden : stammdaten.vertragsWochenstunden (40 h ab 01.01.2026) ;
//   · urlaubKonto : Verwaltung { [maId]: { jahr, anspruch, uebertrag, genommen } } ;
//   · antraege    : state:antraege (status « genehmigt », abwesenheitInKraft) : Urlaub + Krank
//                  le 14.10. (Gutschrift, « verdrängt »), Urlaub 19.–20.11. (verplant).
//  Contenu : ecrans/stunden.png et dk-stunden.png (Netto je Woche 39 · 41 ·
//  32 · 40 · 37 · 32 ; KW 45 : Mo Ist, Di Ist fehlt, Do Ist, Fr abgerechnet).
//  La semaine KW 46 (geplant) vient du fragment Plan (seedPalette.plan.js).
// ============================================================
import { emptyBlock, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";
import { sKey, wKey } from "../bestaetigung/logic.js";
import { leereZeile } from "../einsatzsteuerung/logic.js";
import { weekTagFor } from "../../lib/dates.js";
import { befundKarte } from "../zeitbefund/leser.js";
import { PALETTE_ICH, PALETTE_MONTAG } from "./seedPalette.plan.js";

export const PALETTE_MA_ID = "ma-13";

/** Netto 8:00 (07:00–15:30, 30 min Pause) ; die anderen Längen ergeben die Balken. */
const U = { h8: "07:00-15:30", h7: "07:00-14:30", h9: "07:00-16:45", h4: "07:00-11:00" };   // h4 : unter 5 h, keine Pause (PAUSENREGEL)
// KW 40 … 44 : Tage Mo–Fr (null = frei), Netto 39 · 41 · 32 · 40 · 37 h
const ALT = [
  ["h8", "h8", "h8", "h8", "h7"],
  ["h8", "h8", "h9", "h8", "h8"],
  ["h8", "h8", null, "h8", "h8"],
  ["h8", "h8", "h8", "h8", "h8"],
  ["h8", "h8", "h4", "h8", "h9"],
];

function woche(monday, tage) {
  const b = (titel, addr) => { const x = emptyBlock(); x.addr = addr; x._t = titel; x._p = new Map(); return x; };
  const bloecke = new Map();
  for (const [d, t] of tage.entries()) {
    if (!t) continue;
    if (!bloecke.has(t.bs)) bloecke.set(t.bs, b(t.bs, ""));
    const x = bloecke.get(t.bs);
    x.titles[d] = t.bs;
    Object.assign(x.days[d], { uhrzeit: t.u, kunde: t.k || "Auftraggeber A", anr: t.a || "", status: t.st == null ? "Erfolgreich" : t.st });
    if (!x._p.has(PALETTE_ICH)) { const r = leereZeile(); x._p.set(PALETTE_ICH, r); x.pers.push(r); }
    x._p.get(PALETTE_ICH).perDay[d] = { funktion: t.f, gemeldet: PALETTE_ICH, abgerechnet: "", auto: "" };
  }
  const blocks = [...bloecke.values()].map(({ _t, _p, ...x }) => x);   // eslint-disable-line no-unused-vars
  const mo = monday.toISOString();
  return { tag: weekTagFor(mo), monday: mo, blocks };
}

/** { weeks, ist, zeitbefunde, mitarbeiter, urlaubKonto, antraege, vertragsWochenstunden, ln } — KW 40–45 et KW 47
 *  (la KW 46 vient du fragment Plan ; l'assembleur range les semaines par date). */
export function stundenPalette(montagKw46 = new Date(`${PALETTE_MONTAG}T00:00:00`)) {
  const mon = (wochenZurueck) => { const m = new Date(montagKw46); m.setDate(m.getDate() - 7 * wochenZurueck); return m; };
  const weeks = ALT.map((tage, i) => woche(mon(6 - i), tage.map((k) => (k ? { bs: "BS-014 · Nordring", u: U[k], f: "150 SA", a: "A-2291" } : null))));
  // KW 45 (02.–08.11.) wie im Verlauf des Bildes
  const kw45 = woche(mon(1), [
    // KW 45 Mo/Di BS-021 : le client qui déclenche le Leistungsnachweis (InfraGo, A-2301) — le LN BS-021 que Heute
    // montre « Zur Unterschrift » (fragment Heute de 1b) ; le nom « Hafenblock » reste celui de la palette Plan (A 05:50Z).
    { bs: "BS-021 · Hafenblock", u: "07:00-15:30", f: "200 HELFER", a: "A-2301", k: "InfraGo" },
    { bs: "BS-021 · Hafenblock", u: "07:00-15:30", f: "150 SA", a: "A-2301", k: "InfraGo" },
    null,
    { bs: "BS-040 · BÜ Lindenweg", u: "22:00-06:10", f: "325 BÜP", a: "A-2280" },
    { bs: "BS-014 · Nordring", u: "07:00-15:30", f: "150 SA", a: "A-2291" },
  ]);
  weeks.push(kw45);
  const e45 = weekEinsaetze(kw45).filter((e) => e.name === PALETTE_ICH);
  const am = (tag) => e45.find((e) => e.tag === tag);
  const ts = (tag) => { const d = new Date(mon(1)); d.setDate(d.getDate() + tag); d.setHours(18, 0, 0, 0); return d.toISOString(); };
  // KW 40–44 : Ist wie geplant, bestätigt (das Bild zählt nur eine fehlende Ist-Zeit : Di 03.11.)
  const ist = {};
  for (const w of weeks.slice(0, ALT.length)) for (const e of weekEinsaetze(w).filter((x) => x.name === PALETTE_ICH))
    ist[e.id] = { von: e.von, bis: e.bis, st: "ok", ts: `${w.monday.slice(0, 10)}T18:00:00.000Z`, plan: e.net, maId: PALETTE_MA_ID, name: PALETTE_ICH };
  Object.assign(ist, {
    [am(0).id]: { von: "06:55", bis: "15:40", st: "ok", ts: ts(0), plan: am(0).net, maId: PALETTE_MA_ID, name: PALETTE_ICH },
    [am(3).id]: { von: "22:00", bis: "06:10", st: "ok", ts: ts(4), plan: am(3).net, maId: PALETTE_MA_ID, name: PALETTE_ICH },
  });
  // KW 47 (16.–22.11.) : geplant, zwei Tage vor dem Urlaub (Balken « 17 »)
  weeks.push(woche(mon(-1), [
    { bs: "BS-014 · Nordring", u: "07:00-16:00", f: "150 SA", a: "A-2291", st: "" },
    { bs: "BS-014 · Nordring", u: "07:00-16:00", f: "150 SA", a: "A-2291", st: "" },
  ]));
  const fr = am(4);
  // l'id du Zeitbefund, telle que le lecteur de la prod la calcule (jamais recopiée à la main)
  // (comme l'écran Stunden la lit : allEinsaetze porte `monday`, pas de `sid`)
  const zbId = befundKarte({}).fuerEinsatz({ ...fr, monday: kw45.monday }).id;
  const zeitbefunde = { [zbId]: { korrekturen: [
    { id: "palette-abr-1", art: "abrechnung", minuten: 480, kategorie: "sonstiges", text: "laut Leistungsnachweis", von: "Lohn", ts: ts(6) },
  ] } };
  const mitarbeiter = { id: PALETTE_MA_ID, name: PALETTE_ICH, funktion: "150 SA", urlaubTage: 24, start: "Depot Nord, Halle 2" };   // start : « Fahrzeug-Start » du Plan (plan.png)
  // Urlaubskonto : 14 gebucht ; der Krank-Tag am 14.10. verdrängt den Urlaubstag (« −1 verdrängt »).
  const urlaubKonto = { [PALETTE_MA_ID]: { jahr: 2026, anspruch: 24, uebertrag: 0, genommen: 14,
    gebuchteAntraege: { "palette-urlaub-1410": { von: "2026-10-14", bis: "2026-10-14" } } } };   // verdraengteUrlaubstage liest hier
  const antrag = (id, typ, von, bis) => ({ id, typ, maId: PALETTE_MA_ID, name: PALETTE_ICH, von, bis, status: "genehmigt", ts: "2026-10-01T09:00:00.000Z" });
  const antraege = [
    antrag("palette-urlaub-1410", "urlaub", "2026-10-14", "2026-10-14"),   // KW 42, der freie Mittwoch
    { ...antrag("palette-krank-1410", "krank", "2026-10-14", "2026-10-14"), auVorhanden: true },   // mit AU : verdrängt den Urlaubstag (§ 9 BUrlG)
    antrag("palette-urlaub-1911", "urlaub", "2026-11-19", "2026-11-20"),   // verplant
    { ...antrag("palette-krank-0411", "krank", "2026-11-04", "2026-11-04"), auVorhanden: true },   // KW 45, der freie Mittwoch : 2. Gutschrift-Tag (« inkl. Gutschrift 16:00 h »)
  ];
  // stammdaten.vertragsWochenstunden : « Vertrag 40 h/Woche » (sonst Standard + Hinweis « fehlen »)
  const vertragsWochenstunden = { [PALETTE_MA_ID]: [{ ab: "2026-01-01", stunden: 40 }] };
  // state:ln (rec v1 de ln/logic.js, clé `${tag}|${bloc}|${jour}`) : heute-frei.png « 3 Leistungsnachweise offen ·
  // BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere ». Tout le reste de KW 40–45 est geprüft ;
  // ouverts : BS-014 Do/Fr 29.–30.10. (angefordert, pas de rec) et BS-014 Fr 06.11. (abgelehnt) ; BS-021 Mo/Di
  // 02.–03.11. : LN digital en cours de signature (« Zur Unterschrift », fragment Heute de 1b) → eingereicht.
  const ln = {};
  for (const w of weeks.filter((x) => x.monday < mon(0).toISOString())) for (const e of weekEinsaetze(w).filter((x) => x.name === PALETTE_ICH)) {
    const key = `${w.tag}|${e.block}|${e.tag}`;
    if (w === kw45 && e.baustelle === "BS-021 · Hafenblock") {   // LN digital (« Zur Unterschrift · Version 2 », heute-frei.png) : eingereicht
      ln[key] = { st: "digital", wer: PALETTE_ICH, ts: ts(e.tag) };
      continue;
    }
    if (w === weeks[ALT.length - 1] && (e.tag === 3 || e.tag === 4)) continue;   // KW 44 Do/Fr 29.–30.10. : angefordert (« +2 weitere »)
    ln[key] = w === kw45 && e.tag === 4
      ? { st: "abgelehnt", wer: PALETTE_ICH, ts: ts(4), fileId: "palette-ln-0611", fname: "LN_BS-014_06.11.pdf", motiv: "Unterschrift fehlt", pruefer: "MA-2", pruefTs: ts(6) }
      : { st: "geprueft", wer: PALETTE_ICH, ts: `${w.monday.slice(0, 10)}T18:00:00.000Z`, fileId: `palette-ln-${key}`, fname: "LN.pdf", pruefer: "MA-2", pruefTs: `${w.monday.slice(0, 10)}T19:00:00.000Z` };
  }
  // KW 46, BS-014 Mo/Di 09.–10.11. (bloc 0 de planPalette) : LE LN de deux jours, préparé dans l'app (heute-nach.png
  // « Zur Unterschrift · Leistungsnachweis · BS-014 · 09.11.2026 – 10.11.2026 · Deine Unterschrift folgt… ») — comme
  // BS-021 la semaine d'avant : digital, donc pas « offen » après la fin de la Schicht (heute-nach.png : 3, pas 4).
  for (const t of [0, 1]) ln[`${weekTagFor(mon(0).toISOString())}|0|${t}`] = { st: "digital", wer: PALETTE_ICH, ts: `${mon(0).toISOString().slice(0, 10)}T05:50:00.000Z` };
  return { weeks, ist, zeitbefunde, mitarbeiter, urlaubKonto, antraege, vertragsWochenstunden, ln };
}

/** Assemblage (seedPalette.js de 1b) : `stammdaten.vertragsWochenstunden` se pose dans les stammdaten du
 *  monde, que l'écran reçoit avant tout versement au magasin (paletteVersen ne peut plus l'y mettre). */
export default function stammdatenPalette(welt, h) {
  // La fiche de MA-13 (Fahrzeug-Start « Depot Nord, Halle 2 », Funktion) : l'assembleur ne prend `mitarbeiter`
  // que sous forme de liste ; posée ici, avant le fragment Heute (reihenfolge 90, qui garde une fiche existante).
  if (h && h.person) h.person(stundenPalette().mitarbeiter);
  welt.stammdaten.vertragsWochenstunden = { ...(welt.stammdaten.vertragsWochenstunden || {}), [PALETTE_MA_ID]: [{ ab: "2026-01-01", stunden: 40 }] };
  // Pause wie die Palette : 07:00–16:00 = 8:15 (stunden.png, plan.png « 40:00 h ») — die Hausregel (ab 9 h 45 min)
  // gilt im Palette-Welt das ganze Jahr ; der neue Stichtag (« über 9 h ») hier « aus ». Nur dieses Feld, nur DEV.
  if (!welt.stammdaten.pausenregelAb) welt.stammdaten.pausenregelAb = "aus";
  // Dans l'app, la porte de confirmation (BestaetigungsTor) ne compte qu'une Schicht confirmée : MA-13 a
  // confirmé ses semaines KW 40–45 et 47, sauf Di. 17.11 (KW47_OFFEN) (le banc isolé n'a pas de porte). FUSION avec le conf2 du Plan
  // (KW 46, posé avant : « …plan.js#planPalette » passe avant « …stunden.js ») — jamais d'écrasement.
  welt.demoStates.conf2 = { ...stundenConf2(), ...(welt.demoStates.conf2 || {}) };
}

/** La Schicht de KW 47 que MA-13 n'a pas encore confirmée (Di. 17.11). */
export const KW47_OFFEN = Object.freeze({ woche: "16.11-22.11.26", tag: 1 });

/** conf2 de MA-13 pour les semaines du fragment Stunden : chaque Schicht « bestaetigt » sur son instantané. */
export function stundenConf2(weeks = stundenPalette().weeks) {
  const conf2 = {};
  for (const w of weeks) {
    const schichten = {};
    for (const e of weekEinsaetze(w).filter((x) => x.name === PALETTE_ICH)) {
      // 2c (A, DÉCIDÉ (c)) : KW 47 Di. 17.11 attend encore la réponse de MA-13 — heute-nach.png « Schichten
      // bestätigen · 5 offen » = KW 46 Mi/Fr/Sa + KW 47 Di + KW 49 Di (le Führerschein) ; le bandeau du Plan, lui,
      // compte la semaine affichée (KW 46 : 3, plan.png).
      if (w.tag === KW47_OFFEN.woche && e.tag === KW47_OFFEN.tag) continue;
      const snap = schnappschuss(e, w.monday);
      schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-09-25T06:00:00.000Z", quelle: "app", v: fingerprint(snap), snap };
    }
    if (Object.keys(schichten).length) conf2[wKey(w.tag, PALETTE_ICH)] = { ts: "2026-09-25T06:00:00.000Z", schichten };
  }
  return conf2;
}
