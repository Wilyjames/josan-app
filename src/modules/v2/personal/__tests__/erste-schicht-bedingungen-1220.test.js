// Concept 12.1 l. 895 (12-12) · lot c3/v2-erste-schicht-bedingungen-1220 — clé concept:v2_erste_schicht_bedingungen_1220 (AUS : à l'octet).
// « Nouvelle personne » → le dossier ne se clôt que quand « les conditions réellement exigées pour la première mission sont remplies ».
// La référence « avant » est calculée ici, à l'exécution (appel sans la clé / sans l'argument neuf) ; rien de figé.
import { describe, it, expect, afterEach, vi } from "vitest";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { lauf } from "../../anschluss/echt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { abschlussStand, V2_AUDIT_12_SCHALTER, V2_ABSCHLUSS_LN_SCHALTER, V2_ABSCHLUSS_NACHWEIS_SCHALTER } from "../../propagation/audit12.js";
import { V2_AUDIT_TERRAIN } from "../../propagation/audit1218.js";
import { kurzHash } from "../../../zwillingZustand/kurzHash.js";
import { V2_ERSTE_SCHICHT_SCHALTER, ersteSchichtAn, aufnahmeDossier, personQuelle, ersteSchichtBedingungen, bedingungenAusUrteil, schichtZeit, OHNE_QUELLE } from "../ersteSchicht.js";

afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = min("2026-12-15T11:00:00Z");
const AN = { [V2_ERSTE_SCHICHT_SCHALTER]: "an" };
const fakt = (id) => ({ id: `ereignis:aufnahme:person:${kurzHash(`person|${id}`)}`, quelle: "ereignis", herkunft: "aufnahme", objekt_art: "person", objekt_ref: kurzHash(`person|${id}`), frist: null, offen: true });
const dossier = (id) => ({ id: `dossier:${personQuelle(id)}`, quelle: personQuelle(id), ursachen: [{ ereignis: fakt(id).id, typ: "aufnahme" }], engagements: [], reagieren: ["verwaltung", "material", "qm"] });
const andererD = { id: "dossier:schicht:x", quelle: "schicht:x", ursachen: [{ ereignis: "e", typ: "nicht_verfuegbar" }], engagements: ["x"], reagieren: ["einsatzleiter"] };
const LAUF = () => { const { a, r } = lauf(echtStand(), { heute: "2026-12-15" }); return { a, r }; };
const geprueft = (d) => { const h = abschlussStand(d, {}).handeln; return { [`${d.id}|${h}`]: { ergebnisGeprueft: true } }; };
const ALLE_GELESEN = { Qualifikationen: "gelesen", "Mitarbeiter-Dokumente": "gelesen", Abwesenheiten: "gelesen", Schulungen: "gelesen", "Verfügbarkeit": "gelesen" };
const F = "100";   // le code de fonction du plan réel du banc (SIPO) ; son écriture officielle : « 100 SI »
const ROHE_ID = /\be0[1-6]\b|MA-0|Person MA|dossier:|person:|Nord|Süd|Ost|West|€/;

describe("Erste Schicht · la clé", () => {
  it("absente, « aus », vraie, carte illisible → AUS ; « an » → AN", () => {
    for (const k of [null, undefined, {}, { [V2_ERSTE_SCHICHT_SCHALTER]: "aus" }, { [V2_ERSTE_SCHICHT_SCHALTER]: true }, "an"]) expect(ersteSchichtAn(k)).toBe(false);
    expect(ersteSchichtAn(AN)).toBe(true);
    expect(V2_ERSTE_SCHICHT_SCHALTER).toBe("concept:v2_erste_schicht_bedingungen_1220");
  });
  it("même identifiant que l'émetteur du serveur (person|id) ; un dossier « Aufnahme » se reconnaît par sa cause", () => {
    expect(personQuelle("e04")).toBe(`person:${kurzHash("person|e04")}`);
    expect(aufnahmeDossier(dossier("e04"))).toBe(true);
    expect(aufnahmeDossier(andererD)).toBe(false);
  });
});

describe("Erste Schicht · clé AUS = octet", () => {
  it("abschlussStand : sans l'argument neuf = avec ersteSchicht null — dossier Aufnahme et autre dossier, marques ou non, autres clés AN ou non", () => {
    for (const d of [dossier("e04"), andererD]) for (const m of [{}, geprueft(d)]) for (const karte of [null, {}, { [V2_ABSCHLUSS_LN_SCHALTER]: "an", [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(abschlussStand(d, m, { karte }));
      expect(JSON.stringify(abschlussStand(d, m, { karte, ersteSchicht: null }))).toBe(vorher);
      expect(JSON.stringify(abschlussStand(d, m, { karte, ersteSchicht: undefined }))).toBe(vorher);
    }
  });
  it("v2Signale (état réel du banc + fait « Aufnahme » du serveur) : carte sans la clé → objet identique, aucun champ ersteSchicht", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    for (const basis of [{}, { [V2_AUDIT_12_SCHALTER]: "an" }, { [V2_AUDIT_12_SCHALTER]: "an", [V2_ABSCHLUSS_LN_SCHALTER]: "an", [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("e04")], karte: basis }));
      const nachher = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("e04")], karte: { ...basis, [V2_ERSTE_SCHICHT_SCHALTER]: "aus" } });
      expect(JSON.stringify(nachher)).toBe(vorher);
      expect("ersteSchicht" in nachher).toBe(false);
    }
  });
  it("meineV2Signale : entrée sans ersteSchicht → lignes d'avant ; un signal « Ergebnis geprüft » reste masqué", () => {
    const d = dossier("e04");
    const s = (zustand) => ({ id: `signal:${d.id}|verwaltung`, an: { profil: "verwaltung" }, dossierId: d.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand });
    expect(meineV2Signale({ signale: [s("ergebnis_geprueft")], dossiers: [d], baustelle: {} }, "verwaltung", {})).toEqual([]);
    const vorher = JSON.stringify(meineV2Signale({ signale: [s("neu")], dossiers: [d], baustelle: {} }, "verwaltung", {}));
    expect(JSON.stringify(meineV2Signale({ signale: [s("neu")], dossiers: [d], baustelle: {}, ersteSchicht: null }, "verwaltung", {}))).toBe(vorher);
  });
});

describe("Erste Schicht · conditions (règle pure)", () => {
  it("toutes les sources lues, aucun motif → chaque condition « erfüllt »", () => {
    expect(bedingungenAusUrteil({ funktion: F, gruende: [], quellen: ALLE_GELESEN }).map((b) => `${b.name}: ${b.stand}`))
      .toEqual(["Nachweis für 100 SI: erfüllt", "Dokumente für 100 SI: erfüllt", "Einsatztag: erfüllt", "Einteilung: erfüllt"]);
  });
  it("source non lue → « nicht gelesen » (jamais « erfüllt »)", () => {
    const b = bedingungenAusUrteil({ funktion: F, gruende: [], quellen: {} });
    expect(b.map((x) => x.stand)).toEqual(["nicht gelesen", "nicht gelesen", "nicht gelesen", "erfüllt"]);
    expect(bedingungenAusUrteil({ funktion: F, gruende: ["SCHEIN_NICHT_GELESEN"], quellen: ALLE_GELESEN })[0].stand).toBe("nicht gelesen");
    expect(bedingungenAusUrteil({ funktion: F, gruende: [], quellen: { ...ALLE_GELESEN, Schulungen: "nicht gelesen" } })[2].stand).toBe("nicht gelesen");
  });
  it("titre absent / périmé → nicht erfüllt ; à vérifier → offen ; documents bloquants → nicht erfüllt", () => {
    for (const c of ["FUNKTION_FEHLT", "SCHEIN_ABGELAUFEN"]) expect(bedingungenAusUrteil({ funktion: F, gruende: [c], quellen: ALLE_GELESEN })[0].stand).toBe("nicht erfüllt");
    for (const c of ["NACHWEIS_OFFEN", "NACHWEIS_ABGELAUFEN_OFFEN", "NACHWEIS_FEHLT_OFFEN"]) expect(bedingungenAusUrteil({ funktion: F, gruende: [c], quellen: ALLE_GELESEN })[0]).toEqual({ name: "Nachweis für 100 SI", stand: "offen", hinweis: "noch zu prüfen" });
    expect(bedingungenAusUrteil({ funktion: F, gruende: ["DOSSIER_GESPERRT"], quellen: ALLE_GELESEN })[1].stand).toBe("nicht erfüllt");
  });
  it("jour : une absence s'écrit « Abwesend », jamais un motif ; « nein » → nicht verfügbar ; non déclaré → offen", () => {
    expect(bedingungenAusUrteil({ funktion: F, gruende: ["GESPERRT"], quellen: ALLE_GELESEN })[2]).toEqual({ name: "Einsatztag", stand: "nicht erfüllt", hinweis: "Abwesend" });
    for (const c of ["NICHT_VERFUEGBAR", "AUSSERHALB_VERFUEGBARKEIT"]) expect(bedingungenAusUrteil({ funktion: F, gruende: [c], quellen: ALLE_GELESEN })[2].hinweis).toBe("nicht verfügbar");
    expect(bedingungenAusUrteil({ funktion: F, gruende: ["VERFUEGBARKEIT_OFFEN"], quellen: ALLE_GELESEN })[2]).toEqual({ name: "Einsatztag", stand: "offen", hinweis: "Verfügbarkeit nicht erklärt" });
  });
  it("plan : double Einteilung, chevauchement, repos, Baustelle → nicht erfüllt, sans nom de lieu ; fonction inconnue → « eine Funktion »", () => {
    expect(bedingungenAusUrteil({ funktion: F, gruende: ["RUHE", "BAUSTELLE_NICHT_ZUGELASSEN"], quellen: ALLE_GELESEN, doppelt: true })[3])
      .toEqual({ name: "Einteilung", stand: "nicht erfüllt", hinweis: "zur selben Zeit zweimal eingeteilt, zu wenig Ruhe zur nächsten Schicht, für diesen Einsatzort nicht vorgesehen" });
    expect(bedingungenAusUrteil({ funktion: "XYZ-geheim", gruende: [], quellen: ALLE_GELESEN })[0].name).toBe("Nachweis für eine Funktion");
  });
  it("heure de Berlin, TT.MM.JJJJ", () => {
    expect(schichtZeit(min("2026-12-16T05:00:00Z"))).toBe("16.12.2026, 06:00 Uhr");
    expect(schichtZeit(null)).toBeNull();
  });
});

describe("Erste Schicht · sur le plan réel du banc (verdicts du moteur V2)", () => {
  it("une personne planifiée : 1re Schicht, conditions du moteur ; sources non lues et points du catalogue sans source → « nicht gelesen » ; jamais zu", () => {
    const e = ersteSchichtBedingungen(dossier("e04"), { lauf: LAUF() });
    expect(e.bedingungen).toEqual([
      { name: "Nachweis für 100 SI", stand: "erfüllt" }, { name: "Dokumente für 100 SI", stand: "nicht gelesen" }, { name: "Einsatztag", stand: "nicht gelesen" },
      { name: "Einteilung", stand: "erfüllt" }, { name: OHNE_QUELLE.join(", "), stand: "nicht gelesen" }]);
    expect(e.zu).toBe(false);
    expect(e.gelesen).toBe(false);
    expect(e.text).toBe("Erster Einsatz: Schicht 16.12.2026, 06:00 Uhr · Bedingungen offen: Nachweis für 100 SI: erfüllt; Dokumente für 100 SI: nicht gelesen; Einsatztag: nicht gelesen; Einteilung: erfüllt; Konto, Rolle, Ausrüstung, Zugang, Unterweisung: nicht gelesen");
    expect(e.text).not.toMatch(ROHE_ID);
  });
  it("une personne planifiée deux fois la même nuit : « Einteilung: nicht erfüllt »", () => {
    const e = ersteSchichtBedingungen(dossier("e01"), { lauf: LAUF() });
    expect(e.bedingungen.find((b) => b.name === "Einteilung")).toEqual({ name: "Einteilung", stand: "nicht erfüllt", hinweis: "zur selben Zeit zweimal eingeteilt" });
    expect(e.text.startsWith("Erster Einsatz: Schicht 14.12.2026, 22:00 Uhr")).toBe(true);
  });
  it("personne absente du plan, ou calcul non fourni → « nicht gelesen » ; personne sans Schicht → « noch nicht eingeplant »", () => {
    expect(ersteSchichtBedingungen(dossier("e99"), { lauf: LAUF() }).text).toBe("Erster Einsatz: nicht gelesen · Bedingungen offen: Person im Wochenplan: nicht gelesen; Konto, Rolle, Ausrüstung, Zugang, Unterweisung: nicht gelesen");
    expect(ersteSchichtBedingungen(dossier("e04"), {}).text).toBe("Erster Einsatz: nicht gelesen · Bedingungen offen: Erster Einsatz: nicht gelesen; Konto, Rolle, Ausrüstung, Zugang, Unterweisung: nicht gelesen");
    const l = LAUF();
    const ohne = { a: { ...l.a, eingabe: { ...l.a.eingabe, zuteilungen: l.a.eingabe.zuteilungen.filter((z) => z.ressourceId !== "e04") } }, r: l.r };
    expect(ersteSchichtBedingungen(dossier("e04"), { lauf: ohne }).bedingungen[0]).toEqual({ name: "Erster Einsatz", stand: "offen", hinweis: "noch nicht eingeplant" });
    expect(ersteSchichtBedingungen(andererD, { lauf: l })).toBeNull();
  });
  it("conditions toutes « erfüllt » (sources supposées lues, catalogue compris) → zu ; c'est la règle de fermeture", () => {
    const l = LAUF();
    const r = { ...l.r, verdikte: l.r.verdikte.map((v) => ({ ...v, quellen: { ...v.quellen, ...ALLE_GELESEN } })) };
    const e = ersteSchichtBedingungen(dossier("e04"), { lauf: { a: l.a, r } });
    expect(e.bedingungen.slice(0, 4).every((b) => b.stand === "erfüllt")).toBe(true);
    expect(e.zu).toBe(false);   // le catalogue (Konto, Rolle, …) n'a aucune source : jamais fermé sur une supposition
  });
});

describe("Erste Schicht · clé AN", () => {
  it("abschlussStand : « Ergebnis geprüft » seul ne clôt pas ; conditions absentes → « nicht gelesen »", () => {
    const d = dossier("e04");
    const s = abschlussStand(d, geprueft(d), { karte: AN, ersteSchicht: {} });
    expect(s.stand).toBe("offen");
    expect(s.ersteSchicht).toEqual({ gelesen: false, zu: false, text: "Bedingungen für den ersten Einsatz: nicht gelesen" });
    expect(s.text).toBe("Offen bis: Die für den ersten Einsatz nötigen Bedingungen sind erfüllt · Bedingungen für den ersten Einsatz: nicht gelesen");
    const zu = { [d.id]: { zu: true, gelesen: true, text: "Erster Einsatz: Schicht 16.12.2026, 06:00 Uhr · Bedingungen erfüllt: …" } };
    expect(abschlussStand(d, geprueft(d), { karte: AN, ersteSchicht: zu }).stand).toBe("abgeschlossen");
    expect(abschlussStand(d, {}, { karte: AN, ersteSchicht: zu }).stand).toBe("offen");
    expect(JSON.stringify(abschlussStand(andererD, geprueft(andererD), { karte: AN, ersteSchicht: zu }))).toBe(JSON.stringify(abschlussStand(andererD, geprueft(andererD))));
  });
  it("de bout en bout (état réel + fait « Aufnahme ») : ersteSchicht calculé, dossier ouvert ; aucune écriture, aucun appel réseau", () => {
    const f = vi.fn(() => { throw new Error("aucun appel réseau attendu"); });
    vi.stubGlobal("fetch", f);
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    const r = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("e04")], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN } });
    const id = dossier("e04").id;
    expect(Object.keys(r.ersteSchicht)).toEqual([id]);
    expect(r.ersteSchicht[id].text.startsWith("Erster Einsatz: Schicht 16.12.2026, 06:00 Uhr · Bedingungen offen:")).toBe(true);
    expect(r.abschluss.find((a) => a.dossierId === id).stand).toBe("offen");
    for (const a of r.abschluss.filter((x) => x.dossierId !== id)) expect(a.ersteSchicht).toBeUndefined();
    expect(f).not.toHaveBeenCalled();
  });
  it("Meine Signale : la ligne reste tant que les conditions ne sont pas remplies ; un MA ne voit rien ; aucun id, nom, lieu ni montant", () => {
    const d = dossier("e04");
    const s = (zustand) => ({ id: `signal:${d.id}|verwaltung`, an: { profil: "verwaltung" }, dossierId: d.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand });
    const offen = { [d.id]: ersteSchichtBedingungen(d, { lauf: LAUF() }) };
    const z = meineV2Signale({ signale: [s("ergebnis_geprueft")], dossiers: [d], baustelle: {}, ersteSchicht: offen }, "verwaltung", {});
    expect(z.length).toBe(1);
    expect(z[0].funktion.startsWith("ohne Ton · du handelst · bis ohne Frist · nicht abgeschlossen: Erster Einsatz: Schicht 16.12.2026, 06:00 Uhr · Bedingungen offen:")).toBe(true);
    expect(z[0].kanal).toBe("still");
    expect(meineV2Signale({ signale: [s("ergebnis_geprueft")], dossiers: [d], baustelle: {}, ersteSchicht: offen }, "mitarbeiter", {})).toEqual([]);
    expect(JSON.stringify(z.map((x) => [x.signalName, x.funktion]))).not.toMatch(ROHE_ID);
    const zu = { [d.id]: { dossierId: d.id, zu: true, gelesen: true, text: "x" } };
    expect(meineV2Signale({ signale: [s("ergebnis_geprueft")], dossiers: [d], baustelle: {}, ersteSchicht: zu }, "verwaltung", {})).toEqual([]);
  });
});
