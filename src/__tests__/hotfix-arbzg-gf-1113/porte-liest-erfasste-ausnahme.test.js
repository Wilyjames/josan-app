// ============================================================
//  HOTFIX ArbZG GF (13.11.2026) — LA PORTE DU CLIENT LIT L'EXCEPTION
//  ENREGISTRÉE PAR LA GF (arbzg_ausnahmen_tage), derrière
//  planung:arbzg_ausnahme_gf (AUS par défaut).
//
//  ① GF EIN + exception enregistrée (ref = maId de la cellule, jour daté) :
//    un Dispo SANS le droit écrit la journée de 12 h ; la trace
//    arbzg_ausnahme (quelle « arbzg_ausnahmen ») est écrite.
//  ② GF AUS : la même écriture est refusée (l'app d'aujourd'hui).
//  ③ GF EIN mais autre jour, autre ref, cellule sans maId, lecture en
//    erreur : refusée, rien n'est tracé.
//  ④ un banc qui injecte `schalter` sans `ausnahmenLesen` ne lit jamais
//    le réseau (la clé GF ne compte pas) : refus comme avant.
//  ⑤ arbzgAusnahmeErfasst / arbzgAusnahmenLaden : le jour local (Berlin).
//  Rouge sans le correctif : ① (la porte ignorait la table).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { arbzgSchreibTor, _arbzgAusnahmenLeeren, arbzgAusnahmeVormerken, ARBZG_SCHREIB_TEXT, ARBZG_STRENG } from "../../lib/arbzgSchreiben.js";
import * as T from "../../lib/arbzgSchreiben.js";

const NAME = "P-HFGF-MA Muster";
const REF = "ma-hfgf-1";
const MO = 0;   // lundi 16.11.2026 (KW47)
function woche(uhrzeit, maId = REF) {
  const b = emptyBlock();
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion: "100 SI", gemeldet: NAME, maId, abgerechnet: "", auto: "" };
  b.titles[MO] = "P-HFGF-KORRIDOR"; b.days[MO] = { ...b.days[MO], uhrzeit, status: "Erfolgreich" };
  b.pers = [{ perDay }];
  return { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}
const schalter = (gf) => (k) => k === ARBZG_STRENG || (k === T.ARBZG_AUSNAHME_GF && gf);
const tor = ({ gf = true, lesen = async () => [{ ma_ref: REF, datum: "2026-11-16" }], maId = REF, spur = [] } = {}) =>
  arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche("07:00-15:00", maId), neu: woche("06:00-18:00", maId),
    akteur: { name: "P-HFGF-Dispo", drole: "einsatzleiter" }, schalter: schalter(gf), protokoll: (e) => spur.push(e),
    ausnahmenLesen: lesen, recht: () => false });

beforeEach(() => { _arbzgAusnahmenLeeren(); });

describe("hotfix ArbZG GF — la porte du client", () => {
  it("① GF EIN : l'exception enregistrée couvre l'écriture d'un Dispo sans le droit, tracée", async () => {
    const spur = []; const appels = [];
    expect(await tor({ spur, lesen: async (von, bis) => { appels.push([von, bis]); return [{ ma_ref: REF, datum: "2026-11-16" }]; } })).toBe(null);
    expect(appels).toEqual([["2026-11-16", "2026-11-22"]]);
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ aktion: "arbzg_ausnahme", domaene: "planung", ref: "16.11-22.11.26",
      details: { name: NAME, tag: MO, quelle: "arbzg_ausnahmen" } });
    expect(spur[0].details.regeln).toContain("tag_plafond");
  });
  it("② GF AUS : refus, comme aujourd'hui", async () => {
    const spur = [];
    expect(await tor({ gf: false, spur })).toMatch(new RegExp(`^${ARBZG_SCHREIB_TEXT.verweigert}`));
    expect(spur).toEqual([]);
  });
  it("③ autre jour, autre ref, cellule sans maId, lecture en erreur : refus", async () => {
    expect(await tor({ lesen: async () => [{ ma_ref: REF, datum: "2026-11-17" }] })).toMatch(/Speichern verweigert/);
    expect(await tor({ lesen: async () => [{ ma_ref: "ma-autre", datum: "2026-11-16" }] })).toMatch(/Speichern verweigert/);
    expect(await tor({ maId: "" })).toMatch(/Speichern verweigert/);
    const spur = [];
    expect(await tor({ spur, lesen: async () => { throw new Error("réseau"); } })).toMatch(/Speichern verweigert/);
    expect(spur).toEqual([]);
  });
  it("④ schalter injecté sans ausnahmenLesen : la clé GF ne compte pas (aucun réseau)", async () => {
    expect(await arbzgSchreibTor({ alt: woche("07:00-15:00"), neu: woche("06:00-18:00"), akteur: { name: "x", drole: "einsatzleiter" },
      schalter: () => true, protokoll: () => {}, recht: () => false })).toMatch(/Speichern verweigert/);
  });
  it("⑤ arbzgAusnahmenLaden / arbzgAusnahmeErfasst : clés ref|jour local", async () => {
    const s = await T.arbzgAusnahmenLaden(woche("06:00-18:00"), { lesen: async () => [{ ma_ref: REF, datum: "2026-11-16T00:00:00" }, { ma_ref: "", datum: "2026-11-16" }] });
    expect([...s]).toEqual([`${REF}|2026-11-16`]);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00"))).toBe(true);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: 1 }, woche("06:00-18:00"))).toBe(false);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00", ""))).toBe(false);
  });
});

describe("hotfix ArbZG GF — l'exception de l'écran est aussi enregistrée", () => {
  const gfTor = ({ gf = true, schreiben, spur }) => {
    arbzgAusnahmeVormerken({ name: NAME, tag: MO, woche: "16.11-22.11.26", grund: "KW47 Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG" });
    return arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche("07:00-15:00"), neu: woche("06:00-18:00"), akteur: { name: "P-HFGF-GF", drole: "chefin" },
      schalter: schalter(gf), protokoll: (e) => spur.push(e), recht: () => true, ausnahmenLesen: async () => [], ausnahmeSchreiben: schreiben });
  };
  it("⑥ GF EIN : la GF pose à l'écran → enregistrée par ref + jour, tracée « gespeichert »", async () => {
    const spur = [], appels = [];
    expect(await gfTor({ spur, schreiben: async (x) => { appels.push(x); } })).toBe(null);
    expect(appels).toEqual([{ ref: REF, datum: "2026-11-16", grund: "KW47 Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG", baustelle: "P-HFGF-KORRIDOR" }]);
    expect(spur).toHaveLength(1);
    expect(spur[0].details).toMatchObject({ rechtsgrundlage: "§ 14 ArbZG", gespeichert: true });
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00"))).toBe(true);
  });
  it("⑥ refus du serveur : le geste de la GF passe (exception de l'écran), « gespeichert: false »", async () => {
    const spur = [];
    expect(await gfTor({ spur, schreiben: async () => { throw new Error("42501"); } })).toBe(null);
    expect(spur[0].details.gespeichert).toBe(false);
  });
  it("⑥ GF AUS : rien n'est enregistré, la trace garde sa forme d'avant", async () => {
    const spur = [], appels = [];
    expect(await gfTor({ gf: false, spur, schreiben: async (x) => { appels.push(x); } })).toBe(null);
    expect(appels).toEqual([]);
    expect(spur[0].details).not.toHaveProperty("gespeichert");
  });
});

describe("hotfix ArbZG GF — l'outil ausnahmen-erfassen (sans réseau)", () => {
  it("arguments, liste sans nom, jugement de la semaine avec les exceptions lues", async () => {
    const O = await import("../../../scripts/hotfix-arbzg-gf/ausnahmen-erfassen.mjs");
    expect(() => O.argumente(["production", "--woche", "x"])).toThrow(/manquant/);
    expect(() => O.argumente(["prod", "--woche", "w", "--liste", "l", "--gf", "pas-uuid", "--grund", "g", "--rechtsgrundlage", "r"])).toThrow(/monde.*gf \(uuid\)/);
    expect(O.argumente(["staging", "--woche", "w", "--liste", "l", "--gf", "00000000-0000-4000-8000-000000000001", "--grund", "g", "--rechtsgrundlage", "r"]).anwenden).toBe(false);
    expect(O.listeLesen(`# KW47\n${REF}\t2026-11-16\tMain KORIDOR\n${REF};2026-11-17;Main KORIDOR\n`)).toEqual([{ ref: REF, datum: "2026-11-16", baustelle: "Main KORIDOR" }, { ref: REF, datum: "2026-11-17", baustelle: "Main KORIDOR" }]);
    expect(() => O.listeLesen(`${REF}\t2026-11-16\n`)).toThrow(/Baustelle/);
    expect(() => O.listeLesen("Muster 16.11")).toThrow(/ligne 1/);
    const neu = woche("06:00-18:00");
    expect(await O.urteil(neu, [])).toMatchObject({ konstate: 1, gedeckt: 0 });
    expect(await O.urteil(neu, [{ ma_ref: REF, datum: "2026-11-16" }])).toMatchObject({ konstate: 1, gedeckt: 1, offen: [] });
  });
});

describe("hotfix ArbZG GF — au plus 4 jours de suite (client, outil)", () => {
  // La personne travaille 12 h du lundi au vendredi (5 jours) ; la GF pose ses exceptions à l'écran.
  function woche5(tage = [0, 1, 2, 3, 4], uhr = "06:00-18:00") {
    const b = emptyBlock();
    const perDay = Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: NAME, maId: REF, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    for (const d of tage) { b.titles[d] = "P-HFGF-KORRIDOR"; b.days[d] = { ...b.days[d], uhrzeit: uhr, status: "Erfolgreich" }; }
    b.pers = [{ perDay }];
    return { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
  }
  const gfWoche = async ({ tage, erfasst = [], spur = [], schreiben = async () => {} }) => {
    for (const d of tage) arbzgAusnahmeVormerken({ name: NAME, tag: d, woche: "16.11-22.11.26", grund: "KW47", rechtsgrundlage: "§ 14 ArbZG" });
    return arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche5(tage, "07:00-15:00"), neu: woche5(tage), akteur: { name: "P-HFGF-GF", drole: "chefin" },
      schalter: schalter(true), protokoll: (e) => spur.push(e), recht: () => true, ausnahmenLesen: async () => erfasst, ausnahmeSchreiben: schreiben });
  };
  it("arbzgLaengsteFolge : jours distincts consécutifs", () => {
    expect(T.arbzgLaengsteFolge([])).toBe(0);
    expect(T.arbzgLaengsteFolge(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"])).toBe(4);
    expect(T.arbzgLaengsteFolge(["2026-11-16", "2026-11-17", "2026-11-19", "2026-11-20", "2026-11-21"])).toBe(3);
    expect(T.arbzgLaengsteFolge(["2026-11-16", "2026-11-16", "2026-11-17"])).toBe(2);
    expect(T.arbzgLaengsteFolge(["2026-10-24", "2026-10-25", "2026-10-26"])).toBe(3);   // passage à l'heure d'hiver
    expect(T.ARBZG_AUSNAHME_MAX_TAGE).toBe(4);
  });
  it("porte : 4 jours de suite = OK, enregistrés", async () => {
    const appels = [];
    expect(await gfWoche({ tage: [0, 1, 2, 3], schreiben: async (x) => { appels.push(x.datum); } })).toBe(null);
    expect(appels).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"]);
  });
  it("porte : 5 jours de suite = refus « höchstens 4 Tage am Stück », rien d'enregistré ni tracé", async () => {
    const appels = [], spur = [];
    expect(await gfWoche({ tage: [0, 1, 2, 3, 4], spur, schreiben: async (x) => { appels.push(x); } }))
      .toBe(`${ARBZG_SCHREIB_TEXT.verweigert} — ${ARBZG_SCHREIB_TEXT.vier_tage}`);
    expect(appels).toEqual([]); expect(spur).toEqual([]);
  });
  it("porte : 3 enregistrés + 2 nouveaux voisins = refus ; même jour deux fois = pas un jour de plus", async () => {
    const reg = ["2026-11-14", "2026-11-15"].map((datum) => ({ ma_ref: REF, datum, baustelle: "p-hfgf-korridor " }));   // sa. + di. de la semaine d'avant
    expect(await gfWoche({ tage: [0, 1, 2], erfasst: reg })).toMatch(/höchstens 4 Tage am Stück/);
    _arbzgAusnahmenLeeren();
    const vier = ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"].map((datum) => ({ ma_ref: REF, datum, baustelle: "P-HFGF-KORRIDOR" }));
    expect(await arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche5([0], "07:00-15:00"), neu: woche5([0]), akteur: { name: "P-HFGF-GF", drole: "chefin" },
      schalter: schalter(true), protokoll: () => {}, recht: () => true, ausnahmenLesen: async () => vier })).toBe(null);
  });
  it("porte : trou d'un jour puis 4 = OK", async () => {
    const reg = [{ ma_ref: REF, datum: "2026-11-14", baustelle: "P-HFGF-KORRIDOR" }];   // samedi d'avant ; dimanche libre
    expect(await gfWoche({ tage: [0, 1, 2, 3], erfasst: reg })).toBe(null);
  });
  it("porte (règle 17:11Z) : 4 jours sur une AUTRE Baustelle juste avant ne comptent pas", async () => {
    const reg = ["2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15"].map((datum) => ({ ma_ref: REF, datum, baustelle: "Baustelle B" }));
    expect(await gfWoche({ tage: [0, 1, 2, 3], erfasst: reg })).toBe(null);
    _arbzgAusnahmenLeeren();
    const regA = ["2026-11-14", "2026-11-15"].map((datum) => ({ ma_ref: REF, datum, baustelle: "P-HFGF-KORRIDOR" }));
    expect(await gfWoche({ tage: [0, 1, 2], erfasst: [...reg, ...regA] })).toMatch(/höchstens 4 Tage am Stück auf derselben Baustelle/);
  });
  it("écran (arbzgZelle) : la GF est refusée AVANT la boîte au 5e jour", async () => {
    const { setJosanSchalterLeser, JOSAN_SCHALTER } = await import("../../modules/assistent/josanSchalter.js");
    const { arbzgZelle } = await import("../../modules/assistent/arbzgZelle.js");
    setJosanSchalterLeser(() => ({ [JOSAN_SCHALTER.ARBZG_TOR]: "ein" }));
    try {
      const w = woche5([0, 1, 2, 3], "07:00-15:00");
      const ohneFr = () => { const x = woche5([0, 1, 2, 3, 4]); x.blocks[0].pers[0].perDay[4] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" }; return x; };   // vendredi 12 h, personne pas encore posée
      const az = (d, gf = true) => arbzgZelle({ week: ohneFr(), bi: 0, pi: 0, d, feld: "gemeldet", wert: NAME,
        drole: "chefin", schalter: schalter(gf), recht: () => true });
      await T.arbzgAusnahmenLaden(w, { lesen: async () => ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"].map((datum) => ({ ma_ref: REF, datum, baustelle: "P-HFGF-KORRIDOR" })) });
      expect(az(4)).toMatchObject({ erlaubt: false, grund: `${ARBZG_SCHREIB_TEXT.verweigert} — ${ARBZG_SCHREIB_TEXT.vier_tage}` });
      expect(az(4, false)).toMatchObject({ erlaubt: true });
    } finally { setJosanSchalterLeser(null); }
  });
  it("outil : refuse avant tout envoi la personne qui dépasserait 4 jours", async () => {
    const O = await import("../../../scripts/hotfix-arbzg-gf/ausnahmen-erfassen.mjs");
    const l = (r, bs, ...t) => t.map((datum) => ({ ref: r, datum, baustelle: bs }));
    const da = (r, bs, ...t) => t.map((datum) => ({ ma_ref: r, datum, baustelle: bs }));
    expect(await O.folgenPruefen(l("a", "Main", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"), [])).toEqual([]);
    expect(await O.folgenPruefen(l("a", "Main", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"), da("a", "main ", "2026-11-16"))).toEqual(["a @ main"]);
    expect(await O.folgenPruefen(l("a", "Main", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"), da("a", "Baustelle B", "2026-11-16"))).toEqual([]);
    expect(await O.folgenPruefen(l("b", "Main", "2026-11-16"), da("a", "Main", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15", "2026-11-16"))).toEqual([]);
  });
});

describe("hotfix PAUSE — la porte du client : greatest(légale, paie), la règle du serveur 432660", () => {
  it("arbzgArbeitsMinuten(brut) : ≥ 600 → 60 ; > 540 → 45 ; > 360 → 30 ; un 2e argument (net du plan) est ignoré", async () => {
    const { arbzgArbeitsMinuten } = await import("../../lib/arbzg.js");
    expect([300, 360, 361, 540, 541, 599, 600, 660, 720].map((x) => arbzgArbeitsMinuten(x))).toEqual([300, 360, 331, 510, 496, 554, 540, 600, 660]);
    expect(arbzgArbeitsMinuten(660, 640)).toBe(600);
    expect(arbzgArbeitsMinuten(660, 500)).toBe(600);
  });
  it("07–18 passe la porte (paie 600) ; 06–18 est refusé (660)", () => {
    const tag = (uhr) => { const b = emptyBlock(); b.titles[0] = "P-PAUSE"; b.days[0] = { ...b.days[0], uhrzeit: uhr, status: "Erfolgreich" };
      b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
      return { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [b] }; };
    expect(T.arbzgSchreibPruefung({ neu: tag("07:00-18:00") }).verstoesse).toEqual([]);
    expect(T.arbzgSchreibPruefung({ neu: tag("06:00-18:00") }).verstoesse.map((v) => v.regeln)).toEqual([["tag_plafond"]]);
  });
});
