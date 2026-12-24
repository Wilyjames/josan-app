// ============================================================
//  GF-20 · K23.13b (train 41, C1a, M2.a2-durch, 14.11.2026) — le Bericht joint les chiffres de la
//  tuile de son Abteilung, sans saisie, sous read_from["koordination:bericht_kennzahlen"] = "an".
//  AUS = le formulaire d'aujourd'hui, rien joint. Ce qui n'est pas mesuré n'entre pas (jamais un
//  zéro inventé). Source : feat/qcm-g1 @25a02790c4 (partie K23.13b), réécrite sur le gel 39.
//  Monde inventé, préfixe « TEST-GF20 » ; aucun nom réel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const an = new Set();
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an.has(d) }));

const K = await import("../kachelKennzahlen.js");
const { berichtKennzahlenText } = await import("../../todo/components/BerichtKennzahlenBand.jsx");
const { emptyBlock, setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } = await import("../../../lib/woche.js");

const P = "TEST-GF20";
const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
const woche = () => {
  const b = emptyBlock();
  b.titles[3] = `${P} Baustelle`; b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", status: "" };
  b.pers = [{ perDay: PERDAY() }]; b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: `${P}-MA-1`, abgerechnet: "", auto: "" };
  return { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
};
const mitTor = (fn) => { setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB }); try { return fn(); } finally { setBestaetigungsTor(null); } };
const SRC = (p) => readFileSync(p, "utf8");

beforeEach(() => { an.clear(); });

describe("GF-20 · K23.13b — les chiffres de la tuile dans le Bericht", () => {
  it("la clé est koordination:bericht_kennzahlen, AUS par défaut", () => {
    expect(K.BERICHT_KENNZAHLEN_SCHALTER).toBe("koordination:bericht_kennzahlen");
    expect(K.berichtKennzahlenAn()).toBe(false);
    an.add("koordination:bericht_kennzahlen");
    expect(K.berichtKennzahlenAn()).toBe(true);
  });

  it("kachelKennzahlen : seuls les nombres finis entrent, 0 compris ; rien mesuré ou pas de tuile = null", () => {
    expect(K.kachelKennzahlen("fuhrpark", { kfzKosten: 0, fahrzeuge: 3, tuevFaellig: undefined, autre: 9 })).toEqual({ kfzKosten: 0, fahrzeuge: 3 });
    expect(K.kachelKennzahlen("verwaltung", { kosten: NaN, nichtPlanbar: null, dokLaeuftAb: "2" })).toBeNull();
    expect(K.kachelKennzahlen("chefin", { schichten: 4 })).toBeNull();
    expect(K.kachelKennzahlen("lnb")).toBeNull();
  });

  it("les clés sont celles que abteilungsKacheln lit dans son monde (une seule table de noms)", () => {
    const logic = SRC("src/modules/koordination/logic.js");
    const kurz = { einsatzleiter: "ez", kraftstoff: "kf", fuhrpark: "fp", verwaltung: "vw", lohn: "lo", lnb: "ln", material: "mt", statistiker: "st" };
    for (const [abt, keys] of Object.entries(K.KACHEL_KENNZAHLEN)) for (const k of keys) expect(logic, `${abt}.${k}`).toContain(`${kurz[abt]}.${k}`);
  });

  it("berichtKachelWelt : ce qui charge ou manque reste absent ; l'argent agrégé de la direction n'est jamais joint", () => {
    const leer = K.berichtKachelWelt({ lt: { laedt: true }, vw: { laedt: true }, fp: { geladen: false }, mat: { laedt: true }, ub: { laedt: true } });
    for (const abt of Object.keys(K.KACHEL_KENNZAHLEN)) expect(K.kachelKennzahlen(abt, leer[abt]), abt).toBeNull();
    const w = K.berichtKachelWelt({
      lt: { anfragen: [{ status: "eingereicht" }, { status: "erledigt" }] },
      fp: { geladen: true, fahrzeuge: [{ id: "f1" }, { id: "f2" }], kfzKosten: [] },
      mitarbeiter: [{ id: "m1" }],
    });
    expect(K.kachelKennzahlen("kraftstoff", w.kraftstoff)).toMatchObject({ offen: 1 });
    expect(K.kachelKennzahlen("kraftstoff", w.kraftstoff)).not.toHaveProperty("betrag");
    expect(K.kachelKennzahlen("fuhrpark", w.fuhrpark)).toMatchObject({ fahrzeuge: 2 });
    expect(K.kachelKennzahlen("lohn", w.lohn)).toEqual({ mitarbeiter: 1 });
    expect(K.kachelKennzahlen("statistiker", w.statistiker)).toBeNull();
  });

  it("les Schichten suivent la règle de la tuile : prévu sous gf:kachel_nicht_gemessen, sinon computeWeek", () => {
    expect(K.einsatzSchichtenWieKachel(null)).toBeUndefined();
    expect(mitTor(() => K.einsatzSchichtenWieKachel(woche()))).toBe(0);
    an.add("gf:kachel_nicht_gemessen");
    expect(mitTor(() => K.einsatzSchichtenWieKachel(woche()))).toBe(1);
  });

  it("le band dit ce qui part, ou qu'il ne part rien", () => {
    expect(berichtKennzahlenText({ fahrzeuge: 2 })).toContain("Fahrzeuge: 2");
    const vw = berichtKennzahlenText({ kosten: 12, nichtPlanbar: 3, dokLaeuftAb: 6 }, "verwaltung");
    expect(vw).toContain("Kosten: 12,00 € · Personen nicht planbar: 3 · Dokumente laufen ab oder sind abgelaufen: 6"); expect(vw).not.toMatch(/nichtPlanbar|dokLaeuftAb/);
    expect(berichtKennzahlenText(null)).toContain("es geht keine mit");
  });

  it("AUS : TodoEcke ne monte pas le band et n'ajoute pas de kennzahlen à l'envoi", () => {
    const t = SRC("src/modules/todo/components/TodoEcke.jsx").split("\n");
    expect(t.find((l) => l.includes("<BerichtFormular f={f}"))).toContain("{kzAn && <BerichtKennzahlenBand");
    expect(t.find((l) => l.includes("ko.berichtSpeichern({ abteilung: drole,"))).toContain("...((kzAn && f.kennzahlen) ? { kennzahlen: f.kennzahlen } : {})");
    expect(t.find((l) => l.includes("const kzAn ="))).toContain("const kzAn = berichtKennzahlenAn();");
  });
});
