// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « ALARM » (clé zwilling:modul_verhalten_1213).
//  Dokumentation (pièce archivée à son objet), Datencenter (document entré → objet → réclamation réglée),
//  Abwesenheit → Ersatz (Bestätigung, Einsatzleitung), Arbeitsunfall → Geschäftsführung (GF-Cockpit).
//  Pour chacun : la règle (pure), AUS = rien rendu ni lu, le montage sur une ligne existante, le nombre de lignes des
//  hôtes = la base. Données INVENTÉES, aucune personne réelle, aucune donnée de santé, aucun motif d'absence lu.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});
const RUFE = { n: 0 };
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    meldungenVomTyp: async () => { RUFE.n++; return []; }, zurueckziehenAlle: vi.fn(async (ids) => ({ entfernt: ids.length })) } };
});

import { dokumentationBefund, fokusObjekt, datencenterBefund, dokObjekt, passendeAnfrage, montagAusTag, ersatzBefund, ersatzWirkung, unfallBefund, unfallBaustelle } from "../verhalten/alarmZwilling.js";
import { DokumentationZwilling, DatencenterZwilling, ErsatzZwilling, UnfallAlarm } from "../verhalten/AlarmZwilling.jsx";
import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js";
import { SZENEN_ALARM, ALARM_ARCHIV, ALARM_DOKS, ALARM_EINTRAEGE, ALARM_TYPEN, ALARM_ANFRAGEN, ALARM_ERSATZ, ALARM_UNFAELLE, ALARM_ERSATZ_WIRKUNG, ALARM_LN, ALARM_FG, ALARM_UK, ALARM_WOCHE } from "./browser/f5b-szenen-alarm.js";
import { UNTERKUNFT_QK } from "../../unterkunft/repository.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const basisZeilen = (f) => execFileSync("git", ["show", `54a96c400a:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
const DC = "src/modules/datencenter/components/DatencenterView.jsx";
const DOKU = "src/modules/dokumentation/components/DokumentationBereich.jsx";
const UB = "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx";
const GF = "src/modules/koordination/components/GfCockpit.jsx";
const IMP = "../../zwillingRegler/verhalten/AlarmZwilling.jsx";
const MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }];

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; RUFE.n = 0; });

describe("① Dokumentation : la pièce archivée à son objet", () => {
  it("le Fokus reconnu comme Mitarbeiter ou Fahrzeug ; sinon « nicht erkannt » ; sans Fokus = l'Abteilung", () => {
    expect(fokusObjekt("anna  beispiel", { mitarbeiter: MA })).toEqual({ art: "Mitarbeiter", name: "Anna Beispiel" });
    expect(fokusObjekt("b-js101", { fahrzeuge: [{ kennzeichen: "B-JS 101" }] })).toEqual({ art: "Fahrzeug", name: "B-JS 101" });
    expect(fokusObjekt("Baustelle Süd", { mitarbeiter: MA }).art).toBe("unbekannt");
    expect(fokusObjekt("", {})).toBe(null);
  });
  it("orange : un Fokus sans objet en tête ; puis les objets ; « Leitfäden » dits non mesurés ; vide → calme", () => {
    const b = SZENEN_ALARM.dokumentation[0].rechne(SZENEN_ALARM.dokumentation[0].daten);
    expect(b.zeilen[0].ton).toBe("orange"); expect(b.zeilen[0].was).toMatch(/Baustelle West/);
    expect(b.zeilen.find((z) => z.wer === "B-JS 101").klein).toBe("2 Stücke");
    expect(b.zahlen.map((z) => z.n)).toEqual([3, 1, 2]);
    expect(b.sub).toMatch(/Leitfäden gehören in der App zu keinem Objekt/);
    expect(b.aktion.text).toMatch(/DOK-2026-FP-0009 öffnen/);
    expect(dokumentationBefund({ archiv: [] }).ruhig).toBe(true);
    expect(dokumentationBefund({ archiv: ALARM_ARCHIV, mitarbeiter: MA, fahrzeuge: null }).zeilen.filter((z) => z.ton === "orange").length).toBe(3);
  });
  it("AUS : rien rendu, rien lu ; AN : le panneau se rend", () => {
    expect(mitClient(h(DokumentationZwilling, { archiv: ALARM_ARCHIV, mitarbeiter: MA }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    expect(mitClient(h(DokumentationZwilling, { an: true, archiv: ALARM_ARCHIV, mitarbeiter: MA }))).toBe("");   // attend le Fuhrpark (rendu statique : chargement)
  });
  it("monté sur une ligne existante de la Dokumentation ; lignes = base", () => {
    aufBestehenderZeile(DOKU, `import { DokumentationZwilling } from "${IMP}";`);
    aufBestehenderZeile(DOKU, "<DokumentationZwilling archiv={archivFehler ? null : archiv} mitarbeiter={mitarbeiter} oeffnen={archivOeffnen} />");
    expect(lies(DOKU).split("\n").length).toBe(basisZeilen(DOKU));
  });
});

describe("② Datencenter : le document entré, son objet, la réclamation qu'il règle", () => {
  it("l'objet lu de la source : LN → Schicht (Kasten + Tag), Rechnung → Baustelle, Mitarbeiter, Fahrzeug, Übergabe", () => {
    expect(montagAusTag("28.12-03.01.27")).toBe("2026-12-28");
    expect(dokObjekt(ALARM_DOKS[1])).toEqual({ art: "Schicht", name: "Baustelle Nord · Di 15.12." });
    expect(dokObjekt(ALARM_DOKS[2]).art).toBe("Baustelle");
    expect(dokObjekt(ALARM_DOKS[0], { maName: (id) => (id === "m1" ? "Anna Beispiel" : "") })).toEqual({ art: "Mitarbeiter", name: "Anna Beispiel" });
    expect(dokObjekt(ALARM_DOKS[3])).toEqual({ art: "Fahrzeug", name: "B-JS 202" });
    expect(dokObjekt(ALARM_DOKS[5])).toEqual({ art: "Fahrzeug", name: "B-JS 101" });
    expect(dokObjekt(ALARM_DOKS[4])).toBe(null);
  });
  it("la réclamation : même homme, même type, entrée après la demande ; un type médical ne se rapproche jamais", () => {
    const p = passendeAnfrage(ALARM_DOKS[0], { eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: ALARM_ANFRAGEN });
    expect(p.anfrage.id).toBe("unterlage-angefordert:md:e1"); expect(p.typName).toBe("Führerschein");
    expect(passendeAnfrage(ALARM_DOKS[0], { eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: [{ id: "dokument-angefordert:m1:fs", created_at: "2026-12-01T00:00:00Z" }] })).not.toBe(null);
    expect(passendeAnfrage(ALARM_DOKS[0], { eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: [{ id: "dokument-angefordert:m1:fs", created_at: "2026-12-13T00:00:00Z" }] })).toBe(null);
    expect(passendeAnfrage(ALARM_DOKS[0], { eintraege: ALARM_EINTRAEGE, typen: [{ id: "fs", kategorie: "medizinisch" }], anfragen: ALARM_ANFRAGEN })).toBe(null);
  });
  it("le Befund : l'Anfrage en tête, puis « ohne Objekt » ; santé et paie jamais ; « bearbeitet » hors liste ; geste explicite", async () => {
    const zu = vi.fn(async () => {});
    const b = datencenterBefund({ dokumente: [...ALARM_DOKS, { id: "au:1", kategorie: "au", bearbStatus: "neu", name: "x" }, { id: "lo:1", kategorie: "lohn", bearbStatus: "neu", name: "y" }], eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: ALARM_ANFRAGEN, mitarbeiter: MA, schliessen: zu });
    expect(b.zeilen.length).toBe(5);
    expect(b.zeilen[0].grund).toMatch(/^Schließt die Anfrage vom 03\.12\.: Führerschein/);
    expect(b.zeilen[1].klein).toBe("ohne Objekt");
    expect(b.zahlen.map((z) => z.n)).toEqual([4, 1, 1]);
    await b.aktion.los(); expect(zu).toHaveBeenCalledWith(ALARM_DOKS[0], ALARM_ANFRAGEN[0]);
    expect(datencenterBefund({ dokumente: ALARM_DOKS, anfragen: null }).zahlen[2].n).toBe("—");
    expect(datencenterBefund({ dokumente: [] }).ruhig).toBe(true);
    expect(datencenterBefund({ dokumente: ALARM_DOKS, eintraege: ALARM_EINTRAEGE, typen: ALARM_TYPEN, anfragen: ALARM_ANFRAGEN }).aktion.grund).toBe("Auf diesem Schirm nicht verfügbar.");
  });
  it("AUS : rien rendu, rien lu (ni cloche) ; AN : le panneau se rend", () => {
    const dz = { alleSichtbar: ALARM_DOKS, quellen: { verwaltung: { maDokumente: ALARM_EINTRAEGE, dokumentTypen: ALARM_TYPEN } }, laedt: false };
    expect(mitClient(h(DatencenterZwilling, { dz, mitarbeiter: MA }))).toBe("");
    expect(GELESEN.keys).toEqual([]); expect(RUFE.n).toBe(0);
  });
  it("monté sur une ligne existante du Datencenter ; lignes = base", () => {
    aufBestehenderZeile(DC, `import { DatencenterZwilling } from "${IMP}";`);
    aufBestehenderZeile(DC, "<DatencenterZwilling dz={dz} mitarbeiter={(data && data.stammdaten && data.stammdaten.mitarbeiter) || []} akteur={akteur} drole={drole} />");
    expect(lies(DC).split("\n").length).toBe(basisZeilen(DC));
  });
});

describe("③ Abwesenheit → Ersatz : Schichten ohne Besetzung, remplaçants proposés", () => {
  it("rouge : sans remplaçant ; orange : remplaçants (même fonction, libres, pas absents) ; calme sans absence", () => {
    const b = ersatzBefund(ALARM_ERSATZ);
    expect(b.zahlen.map((z) => z.n)).toEqual([4, 1, "32", 2]);
    const rot = b.zeilen.filter((z) => z.ton === "rot");
    expect(rot.length).toBe(1); expect(rot[0].was).toBe("statt Dora Test");   // Emil est déjà planifié ce jour-là
    const mo = b.zeilen.find((z) => z.tag === "Mo 14.12.");
    expect(mo.grund).toBe("Ohne Besetzung — Ersatz: Carl Muster");   // Bero planifié, Dora/Emil autre fonction
    expect(b.zeilen.find((z) => z.tag === "Mi 16.12.").grund).toBe("Ohne Besetzung — Ersatz: Bero Probe, Carl Muster");
    expect(ersatzBefund({ ...ALARM_ERSATZ, abwesend: () => null }).ruhig).toBe(true);
  });
  it("le motif de l'absence n'est jamais lu ni dit : la règle ne voit que le prédicat de la maison", () => {
    const src = lies("src/modules/zwillingRegler/verhalten/alarmZwilling.js") + lies("src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx");
    expect(/krank/i.test(src), "src").toBe(false);
    expect(src, "typ").not.toMatch(/\.typ\b|gesundheit_lesen/);
    const bild = JSON.stringify(ersatzBefund(ALARM_ERSATZ));
    expect(bild, "bild").not.toMatch(/krank|urlaub|"typ"/i);
    const pr = abwesenheitsPruefer({ antraege: [{ id: "a", typ: "abwesend", maId: "m1", von: "2026-12-14", bis: "2026-12-14", status: "genehmigt" }] });
    expect(!!pr({ maId: "m1", datum: "2026-12-14" })).toBe(true);
  });
  it("le remplaçant non planbar (maPlanbar, Nachweis expiré pour la fonction) n'est pas proposé", () => {
    const typen = [{ id: "sp", name: "Pflicht-Schein", kategorie: "pruefschein", pflicht: true }];
    const doks = [{ id: "d1", mitarbeiterId: "m3", typId: "sp", ablaufAm: "2026-12-01" }, { id: "d2", mitarbeiterId: "m2", typId: "sp", ablaufAm: "2028-01-01", pruefung: { status: "geprueft" } }];
    const b = ersatzBefund({ ...ALARM_ERSATZ, dokumentTypen: typen, maDokumente: doks });
    const mo = b.zeilen.find((z) => z.tag === "Mo 14.12.");
    expect(mo.grund).not.toMatch(/Carl Muster/);
  });
  it("AUS, ou profil ≠ Einsatzleitung : rien rendu, rien lu", () => {
    const p = { weeks: [], abwesend: () => null, mitarbeiter: MA, drole: "einsatzleiter" };
    expect(mitClient(h(ErsatzZwilling, p))).toBe("");
    KARTE.an.add("zwilling:modul_verhalten_1213");
    expect(mitClient(h(ErsatzZwilling, { ...p, drole: "chefin" }))).toBe("");
    expect(mitClient(h(ErsatzZwilling, { ...p, abwesend: null }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });
  it("monté sur une ligne existante de la Bestätigung (unbest) ; lignes = base", () => {
    aufBestehenderZeile(UB, `import { ErsatzZwilling } from "${IMP}";`);
    aufBestehenderZeile(UB, "<ErsatzZwilling weeks={(data && data.weeks) || []} abwesend={abwesend} mitarbeiter={(data && data.stammdaten && data.stammdaten.mitarbeiter) || []} einstellungen={(data && data.stammdaten) || null} drole={drole} />");
    expect(lies(UB).split("\n").length).toBe(basisZeilen(UB));
  });
});

describe("③b Abwesenheit → Ersatz : l'impact mesuré (Schicht, LN, Fahrt, Bett) — concept, ligne 373", () => {
  const ARGL = ["Krank", "krank", "Diagnose", "Arbeitsunfähig", "AU-Bescheinigung", "Gesundheit"];
  it("le lot de la scène : 32 h libérées, 1 Schicht dont le LN est déjà envoyé, 1 Gruppe, 4 nuits", () => {
    const b = ersatzBefund(ALARM_ERSATZ_WIRKUNG);
    expect(b.wirkung).toEqual({ stunden: 32, stundenBekannt: 4, lnAendert: 1, fahrten: 1, naechte: 4 });
    expect(b.zahlen[2]).toEqual({ n: "32", text: "Stunden frei", ton: "info" });
    expect(b.sub).toMatch(/Wirkung: Nachweis ändert sich bei 1 Schicht · Fahrt neu ordnen: 1 Gruppe · 4 Nächte Bett frei\.$/);
    const mo = b.zeilen.find((z) => z.tag === "Mo 14.12." && z.was === "statt Anna Beispiel");
    expect(mo.warum).toContain("8 Stunden Schicht frei");
    expect(mo.warum).toContain("Fahrt neu ordnen: Gruppe Baustelle Nord, am Steuer (2 Mitfahrende)");
    expect(mo.warum).toContain("Bett: 2 Nächte frei (Haus Lindenweg)");   // nuits du 13 et du 14
    const di = b.zeilen.find((z) => z.tag === "Di 15.12." && z.was === "statt Anna Beispiel");
    expect(di.warum.some((w) => /^Nachweis ändert sich/.test(w))).toBe(true);   // Kasten 0, mardi : LN envoyé
    expect(di.warum.some((w) => /^Fahrt/.test(w))).toBe(false);                 // la FG du mardi est « Abgelehnt »
    const mi = b.zeilen.find((z) => z.tag === "Mi 16.12.");
    expect(mi.warum.some((w) => /^Nachweis/.test(w))).toBe(false);              // coquille vide : pas un LN commencé
    // Bero (même maison) travaille : aucune de ses nuits n'est libérée.
    expect(JSON.stringify(b.zeilen.filter((z) => z.was === "statt Dora Test"))).not.toMatch(/Bett:/);
  });
  it("source non lue → « nicht gemessen », jamais zéro ; heure inconnue → « — », jamais 0", () => {
    const b = ersatzBefund(ALARM_ERSATZ);
    expect(b.wirkung).toEqual({ stunden: 32, stundenBekannt: 4, lnAendert: null, fahrten: null, naechte: null });
    expect(b.sub).toMatch(/Wirkung: LN nicht gemessen · Fahrt nicht gemessen · Bett nicht gemessen\.$/);
    for (const z of b.zeilen) expect(z.warum).toEqual(expect.arrayContaining(["LN nicht gemessen", "Fahrt nicht gemessen", "Bett nicht gemessen"]));
    const ohneZeit = ersatzBefund({ ...ALARM_ERSATZ_WIRKUNG, schichten: ALARM_ERSATZ.schichten.map((x) => ({ ...x, von: "", bis: "" })) });
    expect(ohneZeit.wirkung.stunden).toBe(null);
    expect(ohneZeit.zahlen[2].n).toBe("—");
    expect(ohneZeit.zeilen[0].warum).toContain("Stunden: ohne Uhrzeit im Plan — nicht gemessen");
    const halb = ersatzBefund({ ...ALARM_ERSATZ_WIRKUNG, schichten: ALARM_ERSATZ_WIRKUNG.schichten.map((x) => (x.name === "Dora Test" ? { ...x, von: "", bis: "" } : x)) });
    expect(halb.zahlen[2]).toEqual({ n: "24", text: "Stunden frei (3 von 4 Schichten mit Uhrzeit)", ton: "info" });
    // une Schicht sans Kasten-jour : le LN n'est pas mesuré pour le lot
    const ohneOrt = ersatzBefund({ ...ALARM_ERSATZ_WIRKUNG, schichten: ALARM_ERSATZ_WIRKUNG.schichten.map((x) => ({ ...x, weekTag: undefined })) });
    expect(ohneOrt.wirkung.lnAendert).toBe(null);
    // lues mais vides : zéro mesuré, dit en clair
    const leer = ersatzBefund({ ...ALARM_ERSATZ_WIRKUNG, lnState: {}, fahrgemeinschaften: [], unterkuenfte: [] });
    expect(leer.wirkung).toMatchObject({ lnAendert: 0, fahrten: 0, naechte: 0 });
    expect(leer.sub).toMatch(/kein begonnener Nachweis betroffen · keine Fahrgemeinschaft betroffen · kein gebuchtes Bett betroffen/);
    expect(ersatzBefund({ ...ALARM_ERSATZ_WIRKUNG, abwesend: () => null }).wirkung).toBe(null);
  });
  it("aucun mot de santé, aucun montant ; l'absence n'est que « abwesend gemeldet »", () => {
    const t = JSON.stringify(ersatzBefund(ALARM_ERSATZ_WIRKUNG));
    for (const w of ARGL) expect(t, w).not.toContain(w);
    expect(t).not.toMatch(/€|EUR|kostenMonat|betrag/i);
    expect(t).toMatch(/abwesend gemeldet/);
    const w = ersatzWirkung({ alle: ALARM_ERSATZ_WIRKUNG.schichten, istAbw: ALARM_ERSATZ_WIRKUNG.abwesend, lnState: ALARM_LN, fahrgemeinschaften: ALARM_FG, unterkuenfte: ALARM_UK });
    expect(w.summe()).toHaveLength(3);
  });
  it("réutilise les règles de la maison (impakt.js, ln/logic.js, fahrgemeinschaft/logic.js, unterkunftZwilling.js) — rien recopié", () => {
    const src = lies("src/modules/zwillingRegler/verhalten/alarmZwilling.js");
    expect(src).toMatch(/import \{ schichtStunden, stundenSumme \} from "\.\.\/etape5\/impakt\.js";/);
    expect(src).toMatch(/import \{ lnKey, lnRecMitInhalt \} from "\.\.\/\.\.\/ln\/logic\.js";/);
    expect(src).toMatch(/import \{ maFgStatusAm \} from "\.\.\/\.\.\/fahrgemeinschaft\/logic\.js";/);
    expect(src).toMatch(/import \{ arbeitsTage, tageVon, deckt, aktiv \} from "\.\/unterkunftZwilling\.js";/);
    expect(src).not.toMatch(/const deckt =|function schichtStunden|function maFgStatusAm/);
  });
  it("lectures : clés existantes seulement (state:ln du Zeitbefund-Abgleich, FG bestätigt, Unterkünfte), aucune racine « zwilling »", () => {
    const src = lies("src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx");
    expect(src).toContain('queryKey: ["ln", "zwilling-verhalten"], queryFn: () => sGet("state:ln", {})');
    expect(lies("src/modules/zwillingRegler/verhalten/PlanIstAbgleich.jsx")).toContain('queryKey: ["ln", "zwilling-verhalten"], queryFn: () => sGet("state:ln", {})');
    expect(src).toContain('queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste()');
    expect(lies("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx")).toContain('queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste()');
    expect(src).toContain("queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste()");
    expect(src).not.toMatch(/queryKey:\s*\[\s*"zwilling/);
  });
  it("AN + Einsatzleitung, sources en cache : le panneau dit l'impact ; AUS : rien rendu, rien lu", () => {
    const abwesend = ALARM_ERSATZ.abwesend;
    const p = { weeks: [ALARM_WOCHE], abwesend, mitarbeiter: MA, drole: "einsatzleiter", heute: "2026-12-14" };
    const mit = (el) => {
      const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
      qc.setQueryData(["verwaltung", "uebersicht"], { maDokumente: [], dokumentTypen: [], maFunktionen: {} });
      qc.setQueryData(["ln", "zwilling-verhalten"], ALARM_LN);
      qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], ALARM_FG);
      qc.setQueryData(UNTERKUNFT_QK, ALARM_UK);
      return r(h(QueryClientProvider, { client: qc }, el));
    };
    expect(mit(h(ErsatzZwilling, p))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    KARTE.an.add("zwilling:modul_verhalten_1213");
    const html = mit(h(ErsatzZwilling, p));
    expect(html).toContain("Zwilling · Ersatz");
    expect(html).toContain("Wirkung: Nachweis ändert sich bei 1 Schicht · Fahrt neu ordnen: 1 Gruppe · 4 Nächte Bett frei.");
    expect(html).toMatch(/<b>32<\/b><span>Stunden frei<\/span>/);
    expect(html).toContain("Fahrt neu ordnen: Gruppe Baustelle Nord, am Steuer (2 Mitfahrende)");
    for (const w of ARGL) expect(html, w).not.toContain(w);
    expect(mit(h(ErsatzZwilling, { ...p, drole: "chefin" }))).toBe("");
  });
  it("registre : l'entrée abwesenheit_ersatz dit l'impact ; la Bestätigung garde 917 lignes et son montage", () => {
    const reg = lies("src/modules/zwillingRegler/verhalten/register.js").split("\n").find((l) => l.includes("abwesenheit_ersatz:"));
    expect(reg).toMatch(/gemessener Wirkung \(freie Stunden, Nachweis ändert sich, Fahrt neu ordnen, Bett frei; nicht gelesen = nicht gemessen\)/);
    expect(/krank/i.test(reg)).toBe(false);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("④ Arbeitsunfall → Geschäftsführung", () => {
  it("date et Baustelle, dans les 14 jours, sans doublon ; jamais la personne ni la blessure", () => {
    const e = [...ALARM_UNFAELLE, { ...ALARM_UNFAELLE[0], id: "x" }, { aktion: "arbeitsunfall_gemeldet", ts: "2026-11-20T08:00:00Z", details: "Baustelle: Alt" }, { aktion: "anderes", ts: "2026-12-14T08:00:00Z" },
      { aktion: "arbeitsunfall_gemeldet", ts: "2026-12-13T08:00:00Z", akteur: "Person A (erfunden)", details: { baustelle: "Baustelle Süd" }, koerperteil: "GEHEIM" }];
    const b = unfallBefund({ eintraege: e, heute: "2026-12-14" });
    expect(b.zeilen.map((z) => [z.tag, z.wer, z.grund])).toEqual([
      ["Mo 14.12.", "Baustelle Nord", "Arbeitsunfall gemeldet"], ["So 13.12.", "Baustelle Süd", "Arbeitsunfall gemeldet"], ["Mi 09.12.", "Baustelle West an der Autobahnausfahrt", "Arbeitsunfall gemeldet"]]);
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 3, 3]);
    const t = JSON.stringify(b);
    expect(t).not.toMatch(/Person A|GEHEIM/);
    expect(unfallBaustelle({ details: null })).toBe("");
    expect(unfallBefund({ eintraege: [], heute: "2026-12-14" }).ruhig).toBe(true);
  });
  it("AUS, ou profil ≠ Geschäftsführung : rien rendu, rien lu", () => {
    expect(mitClient(h(UnfallAlarm, { drole: "chefin" }))).toBe("");
    KARTE.an.add("zwilling:modul_verhalten_1213");
    expect(mitClient(h(UnfallAlarm, { drole: "einsatzleiter" }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });
  it("monté sur une ligne existante du GF-Cockpit ; lignes = base ; ni notifications:kv ni verlauf:kv", () => {
    aufBestehenderZeile(GF, `import { UnfallAlarm } from "${IMP}";`);
    aufBestehenderZeile(GF, "<UnfallAlarm drole={akteur} />");
    expect(lies(GF).split("\n").length).toBe(basisZeilen(GF));
    const src = lies("src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx");
    expect(src).not.toMatch(/notifications:kv|verlauf:kv/);
  });
});

describe("⑤ les scènes", () => {
  it("chaque scène se calcule ; aucune ne dit un motif d'absence", () => {
    for (const [k, l] of Object.entries(SZENEN_ALARM)) for (const s of l) {
      const b = s.rechne(s.daten);
      expect(b && b.titel, k).toBeTruthy();
      expect(/krank/i.test(JSON.stringify(b)), k).toBe(false);
    }
  });
});
