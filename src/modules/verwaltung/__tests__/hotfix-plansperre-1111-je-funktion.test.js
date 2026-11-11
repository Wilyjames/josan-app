// ============================================================
//  HOTFIX PLANSPERRE (11.11.2026) — la Sperre se règle Funktion par Funktion.
//
//  Demande du propriétaire : « la fonction helfer n a pas de vorausetzung..elle
//  nepasse pas par un filtre. il doit avoir un ecran oú on peut einstellen les
//  paramettre du sperre fonction par fonctions. »
//
//  Ce banc pose, avec des personnes FICTIVES :
//   ① AUS (défaut) : rien ne change — un Helfer sans papier reste libre, même
//     si les listes neuves sont écrites sur le type ;
//   ② EIN + « sperrt auch wenn fehlt » pour 200 : le Helfer sans papier est
//     fermé (porte de planification comprise, homme sans fonction = Helfer) ;
//     le même papier valable et contrôlé le libère ; le Sipo n'est pas touché ;
//   ③ « Hinweis » ne ferme rien, il se dit ;
//   ④ CHAQUE Funktion du catalogue se règle (100 … 425) ;
//   ⑤ la case : Pflicht non réglable, serverTyp limité à aus / sperrt, listes
//     disjointes, type sans réglage inchangé octet pour octet ;
//   ⑥ le magasin garde les deux listes neuves (dokumentTypSpeichern) ;
//   ⑦ Bahnarzt / Psycho (Pflicht, décision du 10.11) ne ferment toujours pas
//     le Helfer, interrupteur EIN ou AUS.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { maPlanbar, maPlanbarFuerEinsaetze } from "../logic.js";
import { darfEingeplantWerden } from "../../einsatzsteuerung/logic.js";
import {
  PLANSPERRE_SCHALTER, plansperreJeFunktionAn, STUFE, stufeVon, typMitStufe, waehlbareStufen,
} from "../plansperreFunktion.js";
import { lageFuerFunktion } from "../components/PlansperreJeFunktion.jsx";
import { verwaltungRepository } from "../repository.js";

const EIN = () => _readFromFuerBank({ [PLANSPERRE_SCHALTER]: "ein" });
const AUS = () => _readFromFuerBank({});
const HEUTE = new Date("2026-11-12T10:00:00");

const PS_HELFER = { id: "typ-ps-200", name: "Prüfungsschein 200 HELFER Helfer", kategorie: "pruefung", pflicht: false,
  voraussetzungFuerFunktionen: ["200", "225"], warnungTage: [30, 7] };
const UNTERWEISUNG = { id: "typ-unterweisung", name: "Gleisunterweisung (fiktiv)", kategorie: "schein", pflicht: false,
  voraussetzungFuerFunktionen: [], warnungTage: [30, 7] };
const BAHNARZT = { id: "typ-bahnarzt", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true,
  voraussetzungFuerFunktionen: [], warnungTage: [30, 7] };
const G25 = { id: "typ-g25", name: "G25 (fiktiv)", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: [] };

const gueltig = (maId, typId) => ({ id: `d-${maId}-${typId}`, mitarbeiterId: maId, typId, ablaufAm: "2027-12-31",
  pruefung: { status: "geprueft", wer: "Büro (fiktiv)", am: "2026-11-01" } });
const abgelaufen = (maId, typId) => ({ ...gueltig(maId, typId), id: `d-alt-${maId}-${typId}`, ablaufAm: "2026-10-01" });

const streng200 = () => typMitStufe(PS_HELFER, "200", STUFE.STRENG);

describe("HOTFIX PLANSPERRE 11.11 — réglage par Funktion", () => {
  afterEach(() => AUS());

  it("① AUS est le défaut : l'interrupteur se lit AUS sur une carte vide, et un Helfer sans papier reste libre", () => {
    AUS();
    expect(plansperreJeFunktionAn()).toBe(false);
    _readFromFuerBank({ [PLANSPERRE_SCHALTER]: "an" });
    expect(plansperreJeFunktionAn(), "seul « ein » allume").toBe(false);
    AUS();
    // le type de prod, sans réglage
    expect(maPlanbar([], [PS_HELFER], ["200 HELFER"], HEUTE)).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    // même avec les listes neuves écrites sur le type : AUS = exactement comme avant
    const t = typMitStufe(typMitStufe(PS_HELFER, "200", STUFE.STRENG), "100", STUFE.HINWEIS);
    const p = maPlanbar([], [t], ["200 HELFER", "100 SI"], HEUTE);
    expect(p).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    expect(p).not.toHaveProperty("hinweise");
  });

  it("① AUS — la porte de planification laisse passer un Helfer sans papier, comme avant", () => {
    AUS();
    const k = { maDokumente: [], dokumentTypen: [streng200()], stammdaten: {}, maFunktionen: {} };
    const r = darfEingeplantWerden({ id: "ma-fikt-1", name: "Ole Fiktiv" }, { datum: "2026-11-12", funktion: "200 HELFER" }, k);
    expect(r.erlaubt).toBe(true);
  });

  it("② EIN + « sperrt auch wenn fehlt » pour 200 : Helfer sans papier → gesperrt, pour 200 seulement", () => {
    EIN();
    const p = maPlanbar([], [streng200()], ["200 HELFER"], HEUTE);
    expect(p.planbar).toBe(false);
    expect(p.gruende).toEqual([{ dokumentId: null, typId: "typ-ps-200", typName: PS_HELFER.name, fehlt: true, funktionen: ["200"] }]);
    expect(p.gesperrteFunktionen).toEqual(["200"]);
    expect(p.alleFunktionen).toBe(false);
    // 225 garde le niveau « sperrt » (périmé seulement) : l'absence ne le ferme pas
    expect(maPlanbar([], [streng200()], ["225 ARB W"], HEUTE).planbar).toBe(true);
    // un Sipo n'est pas touché par le Schein du Helfer
    expect(maPlanbar([], [streng200()], ["100 SI"], HEUTE).planbar).toBe(true);
    // le papier valable ET contrôlé le libère
    expect(maPlanbar([gueltig("ma-1", "typ-ps-200")], [streng200()], ["200 HELFER"], HEUTE).planbar).toBe(true);
    // périmé : fermé, comme toujours (motif « abgelaufen » avec sa date)
    const alt = maPlanbar([abgelaufen("ma-1", "typ-ps-200")], [streng200()], ["200 HELFER"], HEUTE);
    expect(alt.planbar).toBe(false);
    expect(alt.gruende[0].ablaufAm).toBe("2026-10-01");
  });

  it("② EIN — la porte de planification ferme le Helfer sans papier ; un homme SANS fonction se lit Helfer", () => {
    EIN();
    const k = { maDokumente: [], dokumentTypen: [streng200()], stammdaten: {}, maFunktionen: {} };
    const ma = { id: "ma-fikt-2", name: "Ina Beispiel" };
    const mitFn = darfEingeplantWerden(ma, { datum: "2026-11-12", funktion: "200 HELFER" }, k);
    expect(mitFn.erlaubt).toBe(false);
    expect(mitFn.gruende[0]).toMatchObject({ text: PS_HELFER.name, fehlt: true, funktionen: ["200"] });
    const ohneFn = darfEingeplantWerden(ma, { datum: "2026-11-12" }, k);
    expect(ohneFn.erlaubt, "Meldung 10 : sans fonction = Helfer").toBe(false);
    const alsSipo = darfEingeplantWerden(ma, { datum: "2026-11-12", funktion: "100 SI" }, k);
    expect(alsSipo.erlaubt).toBe(true);
  });

  it("② la paie n'invente pas de jours : sans journée, aucune case de fonction ne la ferme", () => {
    EIN();
    expect(maPlanbarFuerEinsaetze([], [streng200()], [], null, HEUTE).planbar).toBe(true);
    expect(maPlanbarFuerEinsaetze([], [streng200()], [{ funktion: "200 HELFER", datum: HEUTE }], null, HEUTE).planbar).toBe(false);
  });

  it("③ « Hinweis » ne ferme rien, il se dit — et AUS il se tait", () => {
    const t = typMitStufe(UNTERWEISUNG, "200", STUFE.HINWEIS);
    EIN();
    const p = maPlanbar([], [t], ["200 HELFER"], HEUTE);
    expect(p.planbar).toBe(true);
    expect(p.gruende).toEqual([]);
    expect(p.hinweise).toEqual([{ dokumentId: null, typId: UNTERWEISUNG.id, typName: UNTERWEISUNG.name, funktionen: ["200"], hinweis: true, fehlt: true }]);
    // le papier valable fait taire le Hinweis
    expect(maPlanbar([gueltig("ma-3", UNTERWEISUNG.id)], [t], ["200 HELFER"], HEUTE)).not.toHaveProperty("hinweise");
    // pas pour une autre fonction
    expect(maPlanbar([], [t], ["100 SI"], HEUTE)).not.toHaveProperty("hinweise");
    AUS();
    expect(maPlanbar([], [t], ["200 HELFER"], HEUTE)).not.toHaveProperty("hinweise");
  });

  it("④ CHAQUE Funktion du catalogue se règle : « streng » ferme celle-là, et elle seule", () => {
    EIN();
    expect(FUNKTIONS_KATALOG.map((f) => f.code)).toEqual(["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"]);
    for (const f of FUNKTIONS_KATALOG) {
      const t = typMitStufe(UNTERWEISUNG, f.code, STUFE.STRENG);
      expect(stufeVon(t, f.code), f.code).toBe(STUFE.STRENG);
      const p = maPlanbar([], [t], [`${f.code} ${f.kuerzel}`], HEUTE);
      expect(p.planbar, f.code).toBe(false);
      expect(p.gesperrteFunktionen, f.code).toEqual([f.code]);
      for (const g of FUNKTIONS_KATALOG.filter((x) => x.code !== f.code))
        expect(maPlanbar([], [t], [`${g.code} ${g.kuerzel}`], HEUTE).planbar, `${f.code} ne ferme pas ${g.code}`).toBe(true);
      // « sperrt » simple : l'absence ne ferme pas, le périmé si
      const s = typMitStufe(UNTERWEISUNG, f.code, STUFE.SPERRT);
      expect(maPlanbar([], [s], [f.code], HEUTE).planbar, f.code).toBe(true);
      expect(maPlanbar([abgelaufen("m", UNTERWEISUNG.id)], [s], [f.code], HEUTE).planbar, f.code).toBe(false);
    }
  });

  it("⑤ la case : Pflicht non réglable, serverTyp aus / sperrt seulement, listes disjointes, type vierge intact", () => {
    expect(waehlbareStufen(BAHNARZT)).toEqual([]);
    expect(stufeVon(BAHNARZT, "200")).toBe(STUFE.AUSGENOMMEN);
    expect(stufeVon(BAHNARZT, "100")).toBe(STUFE.PFLICHT);
    expect(() => typMitStufe(BAHNARZT, "200", STUFE.SPERRT)).toThrow("nicht einstellbar");
    expect(waehlbareStufen(G25)).toEqual([STUFE.AUS, STUFE.SPERRT]);
    expect(() => typMitStufe(G25, "200", STUFE.STRENG)).toThrow("Stufe nicht erlaubt");
    // un G25 « streng » écrit à la main ne ferme rien de plus côté client (le serveur ne le connaît pas)
    EIN();
    const g = { ...G25, voraussetzungFuerFunktionen: ["200"], fehltSperrtFuerFunktionen: ["200"] };
    expect(stufeVon(g, "200")).toBe(STUFE.SPERRT);
    expect(maPlanbar([], [g], ["200"], HEUTE, null, { lokal: true }).planbar).toBe(true);
    // disjonction
    let t = typMitStufe(UNTERWEISUNG, "200", STUFE.STRENG);
    expect(t).toMatchObject({ voraussetzungFuerFunktionen: ["200"], fehltSperrtFuerFunktionen: ["200"] });
    t = typMitStufe(t, "200", STUFE.HINWEIS);
    expect(t).toMatchObject({ voraussetzungFuerFunktionen: [], fehltSperrtFuerFunktionen: [], hinweisFuerFunktionen: ["200"] });
    t = typMitStufe(t, "200", STUFE.AUS);
    expect(stufeVon(t, "200")).toBe(STUFE.AUS);
    // un type sans réglage : poser « aus » / « sperrt » n'ajoute aucune clé neuve
    expect(typMitStufe(UNTERWEISUNG, "200", STUFE.AUS)).toEqual(UNTERWEISUNG);
    expect(Object.keys(typMitStufe(PS_HELFER, "375", STUFE.SPERRT)).sort()).toEqual(Object.keys(PS_HELFER).sort());
    // les graphies du catalogue se reconnaissent
    expect(stufeVon({ ...PS_HELFER, voraussetzungFuerFunktionen: ["200 ARB"] }, "200 HELFER")).toBe(STUFE.SPERRT);
  });

  it("⑦ Bahnarzt / Psycho ne ferment toujours pas le Helfer (décision du 10.11), EIN comme AUS", () => {
    for (const an of [false, true]) {
      if (an) EIN(); else AUS();
      const p = maPlanbar([abgelaufen("m", BAHNARZT.id)], [BAHNARZT], ["200 HELFER"], HEUTE, null, { lokal: true });
      expect(p.planbar, "Helfer").toBe(true);
      expect(maPlanbar([abgelaufen("m", BAHNARZT.id)], [BAHNARZT], ["100 SI"], HEUTE, null, { lokal: true }).planbar, "Sipo").toBe(false);
    }
  });

  it("l'écran compte comme la porte : qui, parmi les Helfer, est fermé ou porte un Hinweis", () => {
    EIN();
    const mitarbeiter = [{ id: "a", name: "Ari Muster", funktionen: ["200 HELFER"] }, { id: "b", name: "Bo Probe", funktionen: ["200 HELFER"] },
      { id: "c", name: "Cem Test", funktionen: ["100 SI"] }];
    const lage = lageFuerFunktion({ code: "200", mitarbeiter, maDokumente: [gueltig("b", "typ-ps-200")],
      dokumentTypen: [streng200(), typMitStufe(UNTERWEISUNG, "200", STUFE.HINWEIS)], maFunktionen: {}, einstellungen: null, jetzt: HEUTE });
    expect(lage).toEqual({ gesperrt: ["Ari Muster"], hinweis: ["Bo Probe"] });
  });
});

describe("HOTFIX PLANSPERRE 11.11 — ⑥ le magasin garde le réglage", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setSchreibRechteAktuell(null);
    setVerlaufAkteur({ name: "Verwaltung (fiktiv)", rolle: "Verwaltung", drole: "verwaltung" });
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

  it("dokumentTypSpeichern écrit les deux listes neuves, normalisées, et ne les invente pas ailleurs", async () => {
    const angelegt = await verwaltungRepository.dokumentTypSpeichern({ ...UNTERWEISUNG, id: undefined });
    expect(angelegt).not.toHaveProperty("fehltSperrtFuerFunktionen");
    expect(angelegt).not.toHaveProperty("hinweisFuerFunktionen");
    const t = typMitStufe(typMitStufe(angelegt, "200", STUFE.STRENG), "100", STUFE.HINWEIS);
    await verwaltungRepository.dokumentTypSpeichern({ ...t, akteur: "Verwaltung (fiktiv)", plansperreZelle: { funktion: "100", stufe: "hinweis" } });
    const gelesen = (await verwaltungRepository.uebersicht()).dokumentTypen.find((x) => x.id === angelegt.id);
    expect(gelesen.voraussetzungFuerFunktionen).toEqual(["200 HELFER"]);
    expect(gelesen.fehltSperrtFuerFunktionen).toEqual(["200 HELFER"]);
    expect(gelesen.hinweisFuerFunktionen).toEqual(["100 SI"]);
    expect(gelesen).not.toHaveProperty("plansperreZelle");
    expect(stufeVon(gelesen, "200")).toBe(STUFE.STRENG);
    expect(stufeVon(gelesen, "100")).toBe(STUFE.HINWEIS);
    // le formulaire du registre (qui n'envoie pas les listes) ne les efface pas
    await verwaltungRepository.dokumentTypSpeichern({ id: gelesen.id, name: gelesen.name, kategorie: gelesen.kategorie,
      pflicht: false, voraussetzungFuerFunktionen: gelesen.voraussetzungFuerFunktionen, warnungTage: "30, 7" });
    const wieder = (await verwaltungRepository.uebersicht()).dokumentTypen.find((x) => x.id === angelegt.id);
    expect(wieder.fehltSperrtFuerFunktionen).toEqual(["200 HELFER"]);
    expect(wieder.hinweisFuerFunktionen).toEqual(["100 SI"]);
  });
});
