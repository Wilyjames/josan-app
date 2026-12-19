// I157 · C2-HOMONYME-MA (COORDINATION 2, 19.12.2026) — règle du Chef : un Mitarbeiter ne voit que LUI-MÊME.
// Deux fiches au même nom (« Anna Selbst », ma-selbst-11 et ma-homonym-33). La case de l'homonyme n'a PAS de maId
// (planWirkung.js l. 53 : une case relue peut l'omettre). Clé fix:ma_nur_id_1219 :
//   AUS : l'ancien comportement, écrit ici en toutes lettres (le MA voit « Gleis Zweitanna », la Schicht de l'homonyme) ;
//   AN  : pour le compte Mitarbeiter, une case / un Antrag sans maId n'est jamais à lui ; le bureau (chefin, Einsatzleitung,
//         Teamleiter) lit exactement la même chose que sous AUS.
// Lecteurs joués : assistant (meine_schicht, meine_antraege), Heute (heuteSchichten, ohneHomonymSchichten),
// « Deine Lage » (naechsteSchichtenVon), le helper (nurMeine). Aucun fichier de paie n'est lu ni importé ici
// (lib/woche.js est appelé par les lecteurs, jamais ouvert par ce banc).
import { describe, it, expect, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { wissenStellen } from "../../lib/assistent/wissen/stellen.js";
import { MA_NUR_ID_SCHALTER, maNurIdAn, nurMitId, nurMeine } from "../../lib/maNurId1219.js";
import { heuteSchichten, ohneHomonymSchichten, fgDerSchicht } from "../../modules/maHeute/logic.js";
import { naechsteSchichtenVon } from "../../lib/homonymRestMaId.js";
import { ichVon } from "../../modules/zwillingMa/quellen.js";

const C2_JOSAN = ["josan:wissen_voll_1213", "josan:wissen_kette_1213", "josan:katalog_ziel_1214"];
const setzen = (liste) => schalterLeserSetzen(() => Object.fromEntries(liste.map((k) => [k, "an"])));
const AUS = C2_JOSAN, AN = [...C2_JOSAN, MA_NUR_ID_SCHALTER];
afterAll(() => schalterLeserSetzen(null));

const SELBST = { id: "ma-selbst-11", name: "Anna Selbst" };
const HOMONYM = { id: "ma-homonym-33", name: "Anna Selbst" };
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = (tag, monday) => ({
  tag, monday,
  blocks: [
    { titles: tage((d) => (d < 5 ? "Baustelle Nord" : "")), spur: "F", days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: SELBST.name, maId: SELBST.id, funktion: "SAKRA" } : {})) }] },
    // la case de l'HOMONYME : même nom, AUCUN maId
    { titles: tage((d) => (d < 5 ? "Gleis Zweitanna" : "")), spur: "F", days: tage((d) => (d < 5 ? { uhrzeit: "15:00-21:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: HOMONYM.name, funktion: "SIPO" } : {})) }] },
  ],
});
const welt = () => {
  const weeks = [WOCHE("KW51", "2026-12-14T00:00:00.000Z"), WOCHE("KW52", "2026-12-21T00:00:00.000Z")];
  return {
    jetzt: "2026-12-16T05:00:00",
    data: { weeks, stammdaten: { mitarbeiter: [SELBST, HOMONYM] } },
    maWochen: weeks,
    antraege: [
      { id: "a1", typ: "tausch", status: "beantragt", mitarbeiterId: SELBST.id, name: SELBST.name },
      { id: "a2", typ: "tausch", status: "abgelehnt", name: HOMONYM.name },   // l'Antrag de l'homonyme, SANS maId
    ],
    wissen: {},
  };
};
const lesbar = (r) => !r ? "" : [r.refus && r.refus.text, r.antwort && r.antwort.kopf,
  ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text), r.antwort && r.antwort.grenze].filter(Boolean).join("\n");
const MA = { drole: null, person: { name: SELBST.name, maId: SELBST.id } };
const MA_OHNE_ID = { drole: null, person: { name: SELBST.name } };
const frage = (keys, f, k) => { setzen(keys); return lesbar(wissenStellen(f, k, welt())); };

describe("I157 · assistant — meine_schicht et meine_antraege, deux homonymes, case sans maId", () => {
  it("AUS : l'ancien comportement (documenté) — le MA voit la Schicht et l'Antrag de l'homonyme", () => {
    const s = frage(AUS, "Wann ist meine nächste Schicht?", MA);
    expect(s).toBe("Deine nächste Schicht: Mittwoch, 16.12., 06:00–14:00, Baustelle Nord (Frühschicht) als 150 SA.\n"
      + "Mittwoch, 16.12., 15:00–21:00, Gleis Zweitanna (Frühschicht) als 100 SI\n"
      + "Donnerstag, 17.12., 06:00–14:00, Baustelle Nord (Frühschicht) als 150 SA\n"
      + "Donnerstag, 17.12., 15:00–21:00, Gleis Zweitanna (Frühschicht) als 100 SI\n"
      + "Freitag, 18.12., 06:00–14:00, Baustelle Nord (Frühschicht) als 150 SA\n"
      + "Freitag, 18.12., 15:00–21:00, Gleis Zweitanna (Frühschicht) als 100 SI");
    expect(frage(AUS, "Wie steht mein Antrag?", MA)).toBe("Deine Anträge: 1 wartet noch auf eine Antwort.\nSchicht-Tausch: beantragt\nSchicht-Tausch: abgelehnt");
  });
  it("AN : le MA ne voit jamais la case sans maId ni l'Antrag sans maId ; les siens restent", () => {
    const s = frage(AN, "Wann ist meine nächste Schicht?", MA);
    expect(s).not.toMatch(/Zweitanna|100 SI/);
    expect(s).toMatch(/^Deine nächste Schicht: Mittwoch, 16\.12\., 06:00–14:00, Baustelle Nord/);
    for (const f of ["Muss ich am Donnerstag arbeiten?", "Hab ich nächste Woche Schicht?", "When is my next shift?"]) expect(frage(AN, f, MA), f).not.toMatch(/Zweitanna/);
    expect(frage(AN, "Wie steht mein Antrag?", MA)).toBe("Deine Anträge: 1 wartet noch auf eine Antwort.\nSchicht-Tausch: beantragt");
  });
  it("AN : une session Mitarbeiter sans maId ne se voit rien attribuer au nom", () => {
    const s = frage(AN, "Wann ist meine nächste Schicht?", MA_OHNE_ID);
    expect(s).not.toMatch(/Zweitanna|Baustelle Nord/);
    expect(s).toMatch(/Mitarbeiter-ID/);
    expect(frage(AN, "Wie steht mein Antrag?", MA_OHNE_ID)).not.toMatch(/Schicht-Tausch/);
  });
  it("AN : le bureau et la Disposition (chefin, einsatzleiter, teamleiter) lisent à l'octet la réponse AUS", () => {
    for (const drole of ["chefin", "einsatzleiter", "teamleiter"]) {
      for (const f of ["Wann ist meine nächste Schicht?", "Wie steht mein Antrag?", "Wer arbeitet heute?", "Wie sieht der Wochenplan aus?"]) {
        const k = { drole, person: { name: SELBST.name, maId: SELBST.id } };
        expect(frage(AN, f, k), `${drole} · ${f}`).toBe(frage(AUS, f, k));
      }
    }
  });
});

describe("I157 · Heute et « Deine Lage » — la case de l'homonyme sans maId", () => {
  const data = () => welt().data;
  const jetzt = new Date(2026, 11, 16, 9, 0);
  it("heuteSchichten : AUS = les deux Schichten (au nom) ; AN = la sienne seulement ; AN sans fiche = rien", () => {
    setzen(AUS);
    expect(heuteSchichten(data(), SELBST.name, SELBST.id, jetzt).map((s) => s.baustelle)).toEqual(["Baustelle Nord", "Gleis Zweitanna"]);
    setzen(AN);
    expect(heuteSchichten(data(), SELBST.name, SELBST.id, jetzt).map((s) => s.baustelle)).toEqual(["Baustelle Nord"]);
    expect(heuteSchichten(data(), SELBST.name, "", jetzt)).toEqual([]);
  });
  it("ohneHomonymSchichten (Mappe lue au nom) : AUS = la liste, même référence ; AN = sans l'Einsatz de l'homonyme", () => {
    const d = data();
    setzen(AUS);
    const alle = heuteSchichten(d, SELBST.name, SELBST.id, jetzt).map((s) => ({ einsatz: { weekTag: s.weekTag, id: s.id }, baustelle: s.baustelle }));
    expect(ohneHomonymSchichten(alle, d, SELBST.name, SELBST.id)).toBe(alle);
    setzen(AN);
    expect(ohneHomonymSchichten(alle, d, SELBST.name, SELBST.id).map((s) => s.baustelle)).toEqual(["Baustelle Nord"]);
    expect(ohneHomonymSchichten(alle, d, SELBST.name, "")).toEqual([]);
  });
  it("naechsteSchichtenVon : AUS = au nom (l'homonyme inclus) ; AN = seulement les cases à son maId", () => {
    const jetzt0 = new Date(2026, 11, 16, 5, 0);
    setzen(AUS);
    expect(naechsteSchichtenVon(data(), SELBST.name, SELBST.id, jetzt0).some((e) => e.baustelle === "Gleis Zweitanna")).toBe(true);
    setzen(AN);
    const an = naechsteSchichtenVon(data(), SELBST.name, SELBST.id, jetzt0);
    expect(an.length).toBeGreaterThan(0);
    expect(an.every((e) => e.maId === SELBST.id)).toBe(true);
    expect(naechsteSchichtenVon(data(), SELBST.name, "", jetzt0)).toEqual([]);
  });
});

describe("I157 · bande Zwilling MA (raccord7, zwillingMa/quellen.js) — Schichten, Zeiten, Anträge, Material", () => {
  it("AUS : la donnée sans maId est « moi » au nom (istPerson) ; AN, vue MA : jamais ; vue bureau : inchangée", () => {
    setzen(AUS);
    const ma = ichVon({ buero: false, maId: SELBST.id, name: SELBST.name });
    expect(ma("", HOMONYM.name)).toBe(true);
    setzen(AN);
    expect(ma("", HOMONYM.name)).toBe(false);
    expect(ma(SELBST.id, SELBST.name)).toBe(true);
    expect(ma(HOMONYM.id, HOMONYM.name)).toBe(false);
    expect(ichVon({ buero: false, maId: "", name: SELBST.name })("", SELBST.name)).toBe(false);
    const buero = ichVon({ buero: true, maId: SELBST.id, name: SELBST.name });
    expect(buero("", HOMONYM.name)).toBe(true);
    const zellen = weekCells();
    setzen(AUS); const aus = zellen.filter((e) => ma(e.maId, e.name)).length;
    setzen(AN); const an = zellen.filter((e) => ma(e.maId, e.name)).length;
    expect([aus, an]).toEqual([2, 1]);
  });
});
const weekCells = () => [{ maId: SELBST.id, name: SELBST.name }, { maId: "", name: HOMONYM.name }];

describe("I157 · Fahrgemeinschaft de Dein Stand (fgDerSchicht, retour I156)", () => {
  it("AUS : la FG de l'homonyme (passager sans maId, conduite par Bruno) est « la mienne » au nom ; AN : non ; la mienne par id : oui", () => {
    const fg = [{ datum: "2026-12-17", status: "Bestätigt", baustelle: "Baustelle Ost", fahrer: { name: "Bruno Fremd", maId: "ma-fremd-77" },
      mitfahrer: [{ name: HOMONYM.name }] }];
    const arg = { maId: SELBST.id, name: SELBST.name, datum: "2026-12-17", baustelle: "Baustelle Ost" };
    setzen(AUS);
    expect(fgDerSchicht(fg, arg) && fgDerSchicht(fg, arg).fg.fahrer.name).toBe("Bruno Fremd");
    setzen(AN);
    expect(fgDerSchicht(fg, arg)).toBe(null);
    const meine = [{ ...fg[0], mitfahrer: [{ name: SELBST.name, maId: SELBST.id }] }];
    expect(fgDerSchicht(meine, arg) && fgDerSchicht(meine, arg).binFahrer).toBe(false);
    expect(fgDerSchicht(meine, { ...arg, maId: "" })).toBe(null);
  });
});

describe("I157 · la clé elle-même", () => {
  it("AUS par défaut ; nurMeine rend la même référence sous AUS", () => {
    setzen([]);
    expect(maNurIdAn()).toBe(false);
    const l = [{ maId: "" }, { maId: SELBST.id }];
    expect(nurMeine(l, SELBST.id)).toBe(l);
    setzen([MA_NUR_ID_SCHALTER]);
    expect(maNurIdAn()).toBe(true);
    expect(nurMeine(l, SELBST.id)).toEqual([{ maId: SELBST.id }]);
    expect(nurMitId("", "")).toBe(false);
    expect(nurMitId(" x ", "x")).toBe(true);
  });
});
