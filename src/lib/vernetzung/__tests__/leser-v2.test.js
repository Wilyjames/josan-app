// ============================================================
//  VERNETZUNG V2 (17.12.2026) — les quatre lecteurs client passent par le lecteur unique (clé vernetzung:leser_1217).
//   ① clé AUS (ou une seule des deux clés) : la matrice d'entrées des lecteurs rend exactement les valeurs d'aujourd'hui
//      (instantané écrit à la main depuis le code d'avant V2) ; aucune relecture des niveaux
//   ② clé AN : chaque lecteur rend la valeur dérivée de stufeFuer pour chaque cas, et (V3 AUS) la même valeur qu'avant
//   ③ relecture après un réglage et à chaque carte (clé AN) ; jamais sous AUS
//   ④ la phrase du Regler (allemand)
//  Données inventées. Rejoué en UTC et Europe/Berlin (vitest.config + TZ du script de banc).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { vernetzungLeserKarteSetzen, leserAn, LESER_SCHALTER, stufeZuNetz, netzGrenzeMax, katalogNiveauMax, domaeneStufe, zeileWirksamText } from "../leser.js";
import { stufeFuer, netzDeckel, VERNETZUNG_SCHALTER } from "../stufe.js";
import { autopilotLeserSetzen, autopilotStufenSetzen, autopilotStufe, autopilotDarf, autopilotKarteGekommen, autopilotNachReglung, AUTOPILOT_SCHALTER, AUTOPILOT_DOMAENEN } from "../../autopilot/autopilot.js";
import { niveauMax, niveauDefaut, NIVEAU_MAX, NIVEAU_SCHUTZ_MAX } from "../../zwilling/katalog.js";
import { stufenGrenze, stufeOptionen } from "../../../modules/tagesbericht/netzSteuerung.js";

const karte = (keys) => (k) => keys.includes(k);
const AN = [VERNETZUNG_SCHALTER, LESER_SCHALTER];
const AUTOPILOT_ALLES = [AUTOPILOT_SCHALTER, ...AUTOPILOT_DOMAENEN.map((d) => `autopilot:${d}_1214`)];

afterEach(() => { vernetzungLeserKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); autopilotKarteGekommen(null, async () => null); });

// L'instantané d'aujourd'hui (code d'avant V2, recopié) : la matrice des entrées et leurs sorties.
const SCHUTZ = [null, undefined, "", "paie", "person", "signatur", "kunde", "geld", "irreversibel", "extra", "plan", "neu", "inconnu"];
const HEUTE_GRENZE = {
  null: { max: 3, text: "" }, undefined: { max: 3, text: "" }, "": { max: 3, text: "" },
  paie: { max: 0, text: "Lohn: Stufe 0 (Schutz)" }, person: { max: 1, text: "max. Stufe 1 (Schutz: Person)" },
  signatur: { max: 1, text: "max. Stufe 1 (Schutz: Unterschrift)" }, kunde: { max: 1, text: "max. Stufe 1 (Schutz: Kunde)" },
  geld: { max: 1, text: "max. Stufe 1 (Schutz: Geld)" }, irreversibel: { max: 1, text: "max. Stufe 1 (Schutz: nicht umkehrbar)" },
  extra: { max: 1, text: "max. Stufe 1 (Schutz: zusätzlicher Schutz)" }, plan: { max: 1, text: "max. Stufe 1 (Schutz: Wochenplan)" },
  neu: { max: 1, text: "max. Stufe 1 (Schutz: neu — noch nicht eingestuft)" }, inconnu: { max: 1, text: "max. Stufe 1 (Schutz)" },
};
const SCHRITTE = [null, undefined, {}, { schutz: [] }, { schutz: ["paie"] }, { schutz: ["kunde", "geld"] }, { aktion: "erinnern" },
  { aktion: "vorbereiten", schutz: ["person"] }, { aktion: "starten" }, { aktion: "schliessen", schutz: [] }, { schutz: "paie" }];
const HEUTE_NIVEAU_MAX = [3, 3, 3, 3, 1, 1, 3, 1, 3, 3, 3];
const STUFEN = { netz: 4, plan: 5, terrain: 1, ln: 3, geld: 2, res: 0, verw: 6, komm: "4" };
const HEUTE_DOMAENE = { netz: 4, plan: 5, terrain: 1, ln: 3, geld: 2, res: null, verw: null, komm: null, lohn: null, paie: null, x: null };

function matrix() {
  return {
    grenze: SCHUTZ.map((s) => stufenGrenze(s)),
    optionen: SCHUTZ.map((s) => stufeOptionen(s, { hatZeile: false }).map((o) => o.wert).join(",")),
    niveauMax: SCHRITTE.map((s) => niveauMax(s)),
    niveauDefaut: SCHRITTE.map((s) => { try { return niveauDefaut(s); } catch { return "fehler"; } }),
    domaene: Object.fromEntries(Object.keys(HEUTE_DOMAENE).map((d) => [d, autopilotStufe(d)])),
    darf: Object.keys(HEUTE_DOMAENE).flatMap((d) => [1, 3, 4, 5].map((n) => autopilotDarf(d, n))),
  };
}

describe("VERNETZUNG V2 · ① clé AUS : les lecteurs d'aujourd'hui, octet pour octet", () => {
  for (const [nom, keys] of [["carte vide", []], ["maîtresse seule", [VERNETZUNG_SCHALTER]], ["clé du lot seule", [LESER_SCHALTER]]]) {
    it(`${nom} : leserAn faux, matrice = instantané`, () => {
      vernetzungLeserKarteSetzen(karte(keys));
      autopilotLeserSetzen(karte(AUTOPILOT_ALLES)); autopilotStufenSetzen(STUFEN);
      expect(leserAn()).toBe(false);
      const m = matrix();
      expect(m.grenze).toEqual(SCHUTZ.map((s) => HEUTE_GRENZE[String(s)]));
      expect(m.niveauMax).toEqual(HEUTE_NIVEAU_MAX);
      expect(m.domaene).toEqual(HEUTE_DOMAENE);
      expect(NIVEAU_MAX).toBe(3); expect(NIVEAU_SCHUTZ_MAX).toBe(1);
    });
  }
  it("lecteur de carte en panne → AUS", () => {
    vernetzungLeserKarteSetzen(() => { throw new Error("kaputt"); });
    expect(leserAn()).toBe(false);
  });
});

describe("VERNETZUNG V2 · ② clé AN : chaque lecteur = stufeFuer (et, V3 AUS, = aujourd'hui)", () => {
  it("la matrice entière est identique AUS et AN", () => {
    autopilotLeserSetzen(karte(AUTOPILOT_ALLES)); autopilotStufenSetzen(STUFEN);
    vernetzungLeserKarteSetzen(karte([]));
    const aus = matrix();
    vernetzungLeserKarteSetzen(karte(AN));
    expect(leserAn()).toBe(true);
    expect(matrix()).toEqual(aus);
  });
  it("stufenGrenze.max = netzDeckel ramené à 0–3 ; niveauMax = idem pour le garde-fou commun", () => {
    vernetzungLeserKarteSetzen(karte(AN));
    for (const s of SCHUTZ) expect(stufenGrenze(s).max).toBe(stufeZuNetz(netzDeckel(s || null)));
    for (const s of SCHUTZ) expect(netzGrenzeMax(s)).toBe(stufenGrenze(s).max);
    SCHRITTE.forEach((s) => expect(niveauMax(s)).toBe(katalogNiveauMax(s)));
  });
  it("autopilotStufe(d) = stufeFuer({ domaene: d }).wirksam pour chaque domaine réglé ; null sinon", () => {
    vernetzungLeserKarteSetzen(karte(AN)); autopilotLeserSetzen(karte(AUTOPILOT_ALLES)); autopilotStufenSetzen(STUFEN);
    for (const d of AUTOPILOT_DOMAENEN) {
      const r = stufeFuer({ domaene: d }, { domaenen: STUFEN });
      expect(autopilotStufe(d)).toBe(r.quelle === "domaene" ? r.wirksam : null);
      expect(domaeneStufe(d, STUFEN)).toBe(autopilotStufe(d));
    }
    expect(autopilotStufe("lohn")).toBe(null);
    expect(domaeneStufe("lohn", { lohn: 4 })).toBe(null);   // la paie n'a pas de domaine
  });
  it("autopilote AUS : null, même clé V2 AN (V2 ne rallume rien)", () => {
    vernetzungLeserKarteSetzen(karte(AN)); autopilotLeserSetzen(karte([])); autopilotStufenSetzen(STUFEN);
    for (const d of AUTOPILOT_DOMAENEN) expect(autopilotStufe(d)).toBe(null);
  });
  it("stufeZuNetz : 0 → 0, 1–2 → 1, 3 → 2, 4–5 → 3", () => {
    expect([0, 1, 2, 3, 4, 5, -1, null, 2.5].map(stufeZuNetz)).toEqual([0, 1, 1, 2, 3, 3, 0, 0, 0]);
  });
});

describe("VERNETZUNG V2 · ③ relecture des niveaux", () => {
  it("AUS : une seule lecture au passage à AN de l'autopilote, rien après un réglage", async () => {
    vernetzungLeserKarteSetzen(karte([]));
    let n = 0; const laden = async () => { n += 1; return null; };
    await autopilotKarteGekommen({ [AUTOPILOT_SCHALTER]: "an" }, laden);
    await autopilotKarteGekommen({ [AUTOPILOT_SCHALTER]: "an" }, laden);
    expect(autopilotNachReglung(laden)).toBe(null);
    expect(n).toBe(1);
  });
  it("AN : relue à chaque carte et après chaque réglage", async () => {
    vernetzungLeserKarteSetzen(karte(AN));
    let n = 0; const laden = async () => { n += 1; return null; };
    await autopilotKarteGekommen({ [AUTOPILOT_SCHALTER]: "an" }, laden);
    await autopilotKarteGekommen({ [AUTOPILOT_SCHALTER]: "an" }, laden);
    await autopilotNachReglung(laden);
    expect(n).toBe(3);
  });
  it("AN mais autopilote AUS : rien n'est relu", () => {
    vernetzungLeserKarteSetzen(karte(AN));
    let n = 0;
    expect(autopilotNachReglung(async () => { n += 1; })).toBe(null);
    expect(n).toBe(0);
  });
});

describe("VERNETZUNG V2 · ④ la phrase du Regler", () => {
  it("source et plafond en allemand", () => {
    expect(zeileWirksamText({ id: "a1", m: "wochenplan", stufe: 3, grenze: 4, gesetzt: true })).toBe("Wirksam: Stufe 3 (aus der Katalogzeile), gedeckelt auf 4 (Grenze der Katalogzeile)");
    expect(zeileWirksamText({ id: "a2", m: "wochenplan", stufe: 2, grenze: 5, gesetzt: false })).toBe("Wirksam: Stufe 2 (Standard)");
    expect(zeileWirksamText({ id: "a3", m: "lohn", stufe: 1, grenze: 1, gesetzt: true })).toBe("Wirksam: Stufe 1 (aus der Katalogzeile), gedeckelt auf 1 (Schutz: Lohn)");
    expect(zeileWirksamText(null)).toBe("");
  });
});
