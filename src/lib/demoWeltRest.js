// Wortlaut n°194 : les données de démo couvrent TOUTE l'app. Ce module est
// joué après les vingt semis et remplit ce que les semis laissaient vide ; le
// banc `demo-welt-deckung` exige quinze clefs pleines, démo jouée hors ligne.
// ============================================================
//  LA DÉMO COUVRE TOUTE L'APP — le semis du reste (11.09.2026, 23 h 50).
//
//  ORDRE DE LE PROPRIÉTAIRE : « adapte également les données de démo qu'elles soient
//  adaptées à toute l'app ». Mesuré par le banc `demo-welt-deckung.test.js` :
//  les vingt semis de la démo (App.jsx#useDemo) remplissaient 40 clés et en
//  laissaient 28 vides — parmi elles les Lohnsätze (le Lohn disait « ohne
//  Satz »), les Fahrgemeinschaften bestätigt, les Zuordnungen, Verträge et
//  Zahlungen des Unterkünfte, la Durchführung, la Personalakte, les Projekte
//  et Nachträge, les Kundenkataloge, les Lohn-Freigaben, le Nachweis (AZK),
//  les décisions et les règles de la Statistik, la Zuordnung Rechnung ↔ LN.
//
//  CE SEMIS PASSE PAR LES PORTES DES MODULES quand elles existent (le
//  formulaire de la maison, jamais une forme devinée) et n'écrit une clé que
//  quand elle est VIDE : rejoué, il ne double rien. Les cinq personnes et les
//  chantiers sont ceux de `demoData()` ; les dates suivent les semaines de la
//  démo, jamais un jour écrit en dur (banc « keine Sonde friert ein Datum ein »).
// ============================================================
import { sGet, sSet } from "./storage.js";
import { isoDay, dayDate } from "./dates.js";
import { alsSaatSitzung } from "./demo/saatSitzung.js";

const AKTEUR = "Demo";
const monatVon = (iso) => String(iso || "").slice(0, 7);
const jetzt = () => new Date().toISOString();

/** Combien d'enregistrements une valeur porte (tableaux, cartes, objets de tableaux). */
export function fuelle(v) {
  if (v == null) return 0;
  if (Array.isArray(v)) return v.length;
  if (typeof v !== "object") return 1;
  let n = 0;
  for (const x of Object.values(v)) {
    if (Array.isArray(x)) n += x.length;
    else if (x && typeof x === "object") n += Object.keys(x).length ? 1 : 0;
    else if (x != null && x !== "") n += 1;
  }
  return n;
}

const leer = async (key) => !fuelle(await sGet(key, null));

/** Les personnes de la démo (id, nom) et les semaines (w0 passée, w1 courante, w2 prochaine). */
function lage(d) {
  const ma = ((d && d.stammdaten && d.stammdaten.mitarbeiter) || []).map((m) => ({ id: m.id, name: m.name }));
  const weeks = (d && d.weeks) || [];
  const w0 = weeks[0], w1 = weeks[1] || weeks[0], w2 = weeks[2] || w1;
  return { ma, w0, w1, w2 };
}

/** Les Schichten d'une semaine : bloc, jour, personne, fonction, titre, heures. */
function schichtenVon(week) {
  const out = [];
  if (!week || !Array.isArray(week.blocks)) return out;
  week.blocks.forEach((b, bi) => {
    (b.pers || []).forEach((row, pi) => {
      Object.entries(row.perDay || {}).forEach(([t, c]) => {
        if (!c || !c.gemeldet) return;
        out.push({ block: bi, tag: +t, pi, name: c.gemeldet, funktion: c.funktion || "", baustelle: b.titles[t] || "",
          uhrzeit: (b.days[t] || {}).uhrzeit || "", datum: isoDay(dayDate(week.monday, +t)) });
      });
    });
  });
  return out;
}

// ---------- 1. Lohnsätze (Konditionen : Stundensatz je Person, Zuschläge, Funktionszusätze, VMA) ----------
async function lohnsaetze(l) {
  const KEY = "state:lohnsaetze";
  if (!(await leer(KEY))) return "schon da";
  const std = [24.5, 22.0, 21.5, 23.0, 26.0];
  const loehne = {};
  l.ma.forEach((m, i) => { loehne[m.id] = { std: std[i % std.length] }; });
  await sSet(KEY, {
    loehne,
    zuschlaege: {
      regeln: [
        { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 },
        { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101 },
        { id: "z-fei", name: "Feiertagszuschlag", proz: 125, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true, lohnart: 8102 },
        { id: "z-sa", name: "Samstagszuschlag", proz: 20, typ: "tag", von: "", bis: "", tage: [5], aktiv: false, lohnart: 8103 },
      ],
      feiertage: [],
    },
    funktionsZusaetze: { 100: 0, 150: 1.2, 175: 1.2, 200: 0, 225: 0.8, 250: 1.2, 275: 2.4, 300: 2.4, 325: 1.2, 350: 2.4, 375: 1.2, 400: 2.4, 425: 1.2 },
    vma: { satz: 14, abStunden: 8 },
  });
  return "gesetzt";
}

// ---------- 2. Fahrgemeinschaften bestätigt (deux équipages de la semaine courante) ----------
async function fahrgemeinschaften(l) {
  const KEY = "state:fahrgemeinschaften";
  if (!(await leer(KEY))) return "schon da";
  const { fahrgemeinschaftenRepository } = await import("../modules/fahrgemeinschaft/repository.js");
  const s = schichtenVon(l.w1);
  const parTagBlock = new Map();
  for (const x of s) { const k = `${x.block}:${x.tag}`; parTagBlock.set(k, (parTagBlock.get(k) || []).concat([x])); }
  const fahrzeuge = [{ id: "fz-caddy", kennzeichen: "GG-JS 214", plaetze: 4 }, { id: "fz-crafter", kennzeichen: "GG-JS 88", plaetze: 8 }];
  let n = 0;
  for (const [, gruppe] of parTagBlock) {
    if (gruppe.length < 2 || n >= 2) continue;
    const [f, ...rest] = gruppe;
    const fahrer = l.ma.find((m) => m.name === f.name); if (!fahrer) continue;
    const mitfahrer = rest.map((r) => l.ma.find((m) => m.name === r.name)).filter(Boolean)
      .map((m) => ({ maId: m.id, name: m.name, startQuelle: "wohnort", von: (f.uhrzeit || "06:00").slice(0, 5), umweg: 1, unterkunftName: null }));
    if (!mitfahrer.length) continue;
    const fz = fahrzeuge[n % fahrzeuge.length];
    try {
      await fahrgemeinschaftenRepository.bestaetigen({
        datum: f.datum, baustelle: f.baustelle, uhrzeit: (f.uhrzeit || "06:00").slice(0, 5),
        fahrer: { maId: fahrer.id, name: fahrer.name, startQuelle: "wohnort" },
        fahrzeugId: fz.id, fahrzeugArt: "dienst", kennzeichen: fz.kennzeichen, plaetze: fz.plaetze,
        mitfahrer, treffpunkt: `Sammelplatz ${f.baustelle}`, abfahrtEmpfohlen: "05:30", simulation: false,
        umwegGesamt: mitfahrer.length, kmReferenz: 40, kmFahrgemeinschaft: 42, kmErsparnis: 38, liter: 3, betrag: 6,
      }, AKTEUR);
      n += 1;
    } catch { /* une collision ou une règle : on passe à l'équipage suivant */ }
  }
  return n ? `${n} bestätigt` : "keine Schicht zu zweit";
}

// ---------- 3. Unterkunft : Zuordnung au chantier, Vertrag, échéancier et une Zahlung ----------
async function unterkunft(l) {
  const { unterkunftRepository, unterkunftZuordnungRepository, unterkunftVertragRepository, unterkunftZahlungRepository } =
    await import("../modules/unterkunft/repository.js");
  const uks = await unterkunftRepository.liste();
  const uk = uks[0]; if (!uk) return "keine Unterkunft";
  const s = schichtenVon(l.w1);
  const baustelle = (s[0] && s[0].baustelle) || "Kaiserslautern Hbf";
  const von = isoDay(dayDate(l.w0.monday, 0));
  const bis = isoDay(dayDate(l.w2.monday, 6));
  const aus = [];
  if (await leer("state:unterkunft_zuordnungen")) {
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: uk.id, baustelle, von, bis, geplant: 2, quelle: "manuell", notiz: "Demo" }, AKTEUR);
    aus.push("zuordnung");
  }
  let vertrag = null;
  if (await leer("state:unterkunft_vertraege")) {
    vertrag = await unterkunftVertragRepository.anlegen({ unterkunftId: uk.id, partner: "Pension Bahnblick GmbH", von: `${monatVon(von)}-01`, bis: "",
      betrag: 780, nebenkosten: 60, kaution: 0, zyklus: "monatlich", kuendigungsfristTage: 30, status: "Aktiv", notiz: "Demo-Vertrag" }, AKTEUR);
    aus.push("vertrag");
  } else {
    vertrag = (await unterkunftVertragRepository.liste())[0] || null;
  }
  if (vertrag && (await leer("state:unterkunft_zahlungen"))) {
    await unterkunftZahlungRepository.planErzeugen(vertrag.id, monatVon(bis), AKTEUR);
    const plan = await unterkunftZahlungRepository.liste();
    const erste = plan.find((z) => z.vertragId === vertrag.id);
    // S047-5 — LE COMPTE RENDU ANNONCAIT UN PAIEMENT QUI N'AVAIT PAS EU LIEU.
    // Sans echeance trouvee, rien n'est encaisse : « zahlungen » se disait
    // quand meme. Le mot ne sort que si le geste a eu lieu.
    if (erste) {
      await unterkunftZahlungRepository.erfassen(erste.id, { betrag: erste.betragSoll || 840, bezahltAm: erste.faelligAm || von, notiz: "Demo-Zahlung" }, AKTEUR);
      aus.push("zahlungen");
    }
  }
  return aus.length ? aus.join("+") : "schon da";
}

// ---------- 4. Durchführung : la semaine passée est constatée (chaque Schicht « durchgeführt ») ----------
async function durchfuehrung(l) {
  if (!(await leer("state:durchfuehrung"))) return "schon da";
  // S047-6 — AVEC UNE SEULE SEMAINE, LA SEMAINE COURANTE SE DISAIT FAITE.
  // `lage()` replie w1 sur w0 quand il n'y a qu'une semaine (l.49) : constater
  // « durchgefuehrt » sur w0 constatait alors la semaine EN COURS, Schichten a
  // venir comprises. Une semaine passee est le sujet de ce semeur ; sans elle
  // il ne constate rien et le DIT.
  if (!l.w0 || l.w0 === l.w1) return "keine";
  const { durchfuehrungRepository } = await import("../modules/durchfuehrung/repository.js");
  let n = 0;
  for (const x of schichtenVon(l.w0)) {
    const m = l.ma.find((y) => y.name === x.name);
    try {
      await durchfuehrungRepository.setzen({ tag: l.w0.tag, name: x.name, maId: m ? m.id : null, schichtKey: `b${x.block}:t${x.tag}:p${x.pi}`,
        status: "durchgefuehrt", grundId: "", notiz: "", akteur: "Einsatzleitung", rolle: "einsatzleiter",
        baustelle: x.baustelle, datumLabel: x.datum, schichtDatum: x.datum });
      n += 1;
    } catch { /* une Schicht qui refuse (statut, garde) ne bloque pas les autres */ }
  }
  return n ? `${n} Schichten` : "keine";
}

// ---------- 5. Personalakte : chaque Dokument de la Verwaltung a sa fiche (nom de fichier, notes) ----------
async function personalakte(l) {
  const KEY = "state:personalakte";
  if (!(await leer(KEY))) return "schon da";
  const vw = await sGet("state:verwaltung", {});
  const doks = (vw && vw.maDokumente) || [];
  if (!doks.length) return "keine Dokumente";
  const dokumente = {};
  for (const dk of doks) {
    const m = l.ma.find((y) => y.id === dk.maId || y.name === dk.maName);
    dokumente[dk.id] = { dateiId: null, fname: `${m ? m.name.replace(/\s+/g, "_") : "Mitarbeiter"}-${String(dk.typName || dk.typId || "Dokument").replace(/\s+/g, "_")}.pdf`, notiz: null, pruefungNotiz: null };
  }
  await sSet(KEY, { dokumente, medizinischZugriffe: [] });
  return `${Object.keys(dokumente).length} Akten`;
}

// ---------- 6. Projekte, Nachträge et Kundenkataloge (par les portes du Projektmanager) ----------
async function projekte(l) {
  const { projekteRepository } = await import("../modules/projekte/repository.js");
  const aus = [];
  if (await leer("state:projekte")) {
    const s = schichtenVon(l.w1);
    const titel = [...new Set(s.map((x) => x.baustelle).filter(Boolean))].slice(0, 2);
    const kunden = ["InfraGo", "DB Netz"];
    for (let i = 0; i < titel.length; i += 1) {
      await projekteRepository.anlegen({ titel: titel[i], kunde: kunden[i % 2], anrs: [i === 0 ? "A-2291" : "A-2301"],
        zeitraum: { von: isoDay(dayDate(l.w1.monday, 0)), bis: isoDay(dayDate(l.w2.monday, 6)) },
        budget: { gesamt: 12000 }, sollStunden: { 100: 40, 150: 24 }, sollMaterial: [{ name: "ATWS", menge: 1 }],
        sollPersonal: "2 Personen je Schicht", anforderungen: "Demo-Projekt" }, "Projektmanager");
    }
    aus.push(`${titel.length} Projekte`);
  }
  if (await leer("state:nachtraege")) {
    const ps = await projekteRepository.liste();
    if (ps[0]) {
      const n1 = await projekteRepository.nachtragErfassen({ projektId: ps[0].id, ref: "st:100", typ: "stunden",
        betreff: "Funktion 100: 48 h geleistet, 40 h vereinbart", menge: 8, einheit: "h", betrag: 0, begruendung: "Zusätzliche Sperrung am Freitag" }, "Projektmanager");
      try { await projekteRepository.nachtragStatus(n1.id, "eingereicht", "Projektmanager"); } catch { /* statut : la porte décide */ }
      await projekteRepository.nachtragErfassen({ projektId: ps[0].id, typ: "material", betreff: "2 × Funkgerät zusätzlich", menge: 2, einheit: "Stk", betrag: 180, begruendung: "Zweiter Sicherungsposten" }, "Projektmanager");
      aus.push("2 Nachträge");
    }
  }
  if (await leer("state:kundenkataloge")) {
    await projekteRepository.katalogSetzen("InfraGo", "100", 48.5, "Projektmanager");
    await projekteRepository.katalogSetzen("InfraGo", "150", 52.0, "Projektmanager");
    await projekteRepository.katalogSetzen("DB Netz", "300", 61.0, "Projektmanager");
    aus.push("Kataloge");
  }
  return aus.length ? aus.join("+") : "schon da";
}

// ---------- 7. Lohn : Freigaben du mois passé, AZK du Nachweis ----------
async function lohn(l) {
  const aus = [];
  const monatAlt = monatVon(isoDay(dayDate(l.w0.monday, 0)));
  const monatNeu = monatVon(isoDay(dayDate(l.w1.monday, 0)));
  if (await leer("state:lohnfreigabe")) {
    const fg = {};
    const ts = jetzt();
    l.ma.slice(0, 3).forEach((m) => {
      fg[`${monatAlt}|${m.id}`] = { monat: monatAlt, mitarbeiterId: m.id, name: m.name, status: "freigegeben", freigegebenVon: "Lohnbuchhaltung",
        freigabeTs: ts, freigabeZurueckVon: null, freigabeZurueckTs: null, freigabeZurueckGrund: null };
    });
    await sSet("state:lohnfreigabe", fg);
    aus.push("Freigaben");
  }
  if (await leer("state:nachweis")) {
    const nw = {};
    const azk = [4, -2, 6, 2, 0];
    l.ma.forEach((m, i) => { nw[`${m.id}|${monatNeu}`] = { azkVormonat: azk[i % azk.length], autor: "Lohnbuchhaltung", datum: `${monatNeu}-01`, grund: "AZK Vormonat — Übernahme" }; });
    await sSet("state:nachweis", nw);
    aus.push("AZK");
  }
  return aus.length ? aus.join("+") : "schon da";
}

// ---------- 8. Statistik : décisions et règles d'économie ----------
async function statistik(l) {
  const aus = [];
  if (await leer("state:statistik_entscheidungen")) {
    const s = schichtenVon(l.w1);
    const b = (s[0] && s[0].baustelle) || "Kaiserslautern Hbf";
    const ts = jetzt();
    await sSet("state:statistik_entscheidungen", { entscheidungen: [
      { id: "demo-ent-1", baustelle: b, problem: "Marge unter Ziel — zu viele Fahrtkilometer", massnahme: "Fahrgemeinschaft ab Sammelplatz, ein Fahrzeug statt zwei",
        verantwortlich: "Statistiker", bereich: "fuhrpark", kostenAktuell: 420, potenzialKosten: 180, potenzialErloes: 0, frist: isoDay(dayDate(l.w2.monday, 4)),
        vertrauen: "mittel", status: "Vorgeschlagen", erreicht: null, wirkung: null, verlauf: [{ status: "Vorgeschlagen", ts, von: "statistiker" }], ts },
      { id: "demo-ent-2", baustelle: (s[1] && s[1].baustelle) || b, problem: "Material über Plan (ATWS)", massnahme: "Bestand am Lager prüfen, Rückgabe am Schichtende",
        verantwortlich: "Material", bereich: "material", kostenAktuell: 260, potenzialKosten: 120, potenzialErloes: 0, frist: isoDay(dayDate(l.w1.monday, 5)),
        vertrauen: "hoch", status: "Umgesetzt", erreicht: true, wirkung: 110, verlauf: [{ status: "Vorgeschlagen", ts, von: "statistiker" }, { status: "Umgesetzt", ts, von: "statistiker" }], ts },
    ] });
    aus.push("Entscheidungen");
  }
  if (await leer("state:statistik_wirtschaftregeln")) {
    await sSet("state:statistik_wirtschaftregeln", { margeGruen: 12, margeOrange: 5, qualitaetMin: 70, verwaltungMethode: "prozent_erloes", verwaltungWert: 2, prognoseHorizontTage: 30 });
    aus.push("Regeln");
  }
  return aus.length ? aus.join("+") : "schon da";
}

// ---------- 9. Rechnung ↔ Kasten : la facture de Mannheim rattachée à son Kasten ----------
async function rechnungZuordnung(l) {
  const KEY = "state:rechnungzuordnung";
  if (!(await leer(KEY))) return "schon da";
  const w = l.w1; if (!w) return "keine Woche";
  const bi = w.blocks.findIndex((b) => b.rechnr);
  if (bi < 0) return "kein Kasten mit Rechnung";
  const rr = await sGet("state:rechnreg", { rows: [] });
  const row = (rr.rows || []).find((r) => r.nr === w.blocks[bi].rechnr);
  await sSet(KEY, { [`${w.tag}|${bi}`]: { nr: w.blocks[bi].rechnr, betrag: row ? +row.brutto || 0 : 0, bestaetigt: true, manuell: true, von: "LN-Management", ts: jetzt() } });
  return "1 Zuordnung";
}

/** Le semis du reste : joué après les vingt semis de la démo, jamais avant (il lit ce qu'ils ont posé). */
export async function seedeDemoRest(d) {
  return alsSaatSitzung(() => seedeDemoRestOhneSitzung(d));   // R33 : die Saat ist keine Sitzung (demo/saatSitzung.js)
}
async function seedeDemoRestOhneSitzung(d) {
  const l = lage(d);
  if (!l.ma.length || !l.w1) return { fehler: ["demoData sans Mitarbeiter ou sans semaine"], stand: {} };
  const schritte = { lohnsaetze, fahrgemeinschaften, unterkunft, durchfuehrung, personalakte, projekte, lohn, statistik, rechnungZuordnung };
  const stand = {}; const fehler = [];
  for (const [name, fn] of Object.entries(schritte)) {
    try { stand[name] = await fn(l); } catch (e) { fehler.push(`${name}: ${String((e && e.message) || e).slice(0, 160)}`); stand[name] = "Fehler"; }
  }
  return { stand, fehler };
}
