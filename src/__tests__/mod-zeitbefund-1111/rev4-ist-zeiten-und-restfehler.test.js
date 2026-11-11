// ============================================================
//  rev-zeitbefund 1111 · ④ — LES FAUTES RESTANTES DU DOMAINE (demande du
//  coordinateur, 11.11 : « toutes les erreurs sont corrigées »).
//   F11a  Plan « 7:00 », Ist « 07:00 » : la même heure, pas un écart à trancher ;
//   M1    25.10.2026 (jour de 25 h) : un décompte de 1450 min garde son écart ;
//   M2    les jours d'une absence sont ceux du calendrier, pas un midi relu en UTC ;
//   M3    l'écran passe le jour à `minutenZahl` (abrechnen / nachtragen) ;
//   TRANCHÉ (P062) une Ist qui passe minuit alors que la Schicht ne le fait pas
//         se fait CONFIRMER (rien n'est refusé) ; P092-2 : au-delà du seuil
//         provisoire, l'écran demande et la porte reçoit `langBestaetigt` ;
//   F9    la boîte d'absence et les boîtes Korrektur ne sont pas rouges (rien n'est effacé) ;
//   P062-3 le bouton « Speichern » se ferme sur Beginn = Ende, et le dit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { abgleichBeimSpeichern, istMarkeNachKorrektur, abweichungVon, doppelwert } from "../../modules/zeitbefund/abrechnung.js";
import { istUnentschieden, gleicheUhrzeit, IST_PLAUSIBEL_MAX_MINUTEN, IST_DAUER_NULL } from "../../modules/zeitbefund/logic.js";
import { istRueckfrage } from "../../modules/zeitbefund/zeiterfassung.js";
import { _tageZwischen } from "../../modules/zeitbefund/repository.js";

const SRC = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
const urTZ = process.env.TZ;
afterEach(() => { process.env.TZ = urTZ; });

describe("F11a — la même heure écrite deux fois n'est pas un écart", () => {
  it("Plan 7:00–15:00, Ist 07:00–15:00 : rien à trancher, à la saisie comme à la clôture", () => {
    const plan = { von: "7:00", bis: "15:00" };
    expect(gleicheUhrzeit("7:00", "07:00")).toBe(true);
    expect(gleicheUhrzeit("7:00", "07:01")).toBe(false);
    expect(abgleichBeimSpeichern(null, "07:00", "15:00", plan)).toBeNull();
    expect(istMarkeNachKorrektur({ rolle: "teamleiter", von: "07:00", bis: "15:00", plan })).toBeNull();
    expect(istUnentschieden({ plan, ist: { von: "07:00", bis: "15:00" } })).toBe(false);
  });
  it("contre-épreuve : un vrai écart reste « offen »", () => {
    const plan = { von: "7:00", bis: "15:00" };
    expect(abgleichBeimSpeichern(null, "07:00", "19:00", plan)).toBe("offen");
    expect(istUnentschieden({ plan, ist: { von: "07:00", bis: "19:00" } })).toBe(true);
  });
});

describe("M1 — le jour de 25 h garde l'écart de son décompte", () => {
  it("1450 min le 25.10.2026 : écart chiffré, pas `null`", () => {
    process.env.TZ = "Europe/Berlin";
    expect(abweichungVon({ vorschlagMinuten: 480, abrechnungMinuten: 1450, datum: "2026-10-25" }))
      .toMatchObject({ minuten: 970, richtung: "mehr" });
    const zb = { tag: "2026-10-25", plan: { netto: 480 }, korrekturen: [{ art: "abrechnung", id: "a1",
      minuten: 1450, kategorie: "sonstiges", text: "x", vorschlagMinuten: 480 }] };
    expect(doppelwert(zb).abweichung).toMatchObject({ minuten: 970 });
  });
});

describe("M2 — les jours d'une absence sont ceux du calendrier", () => {
  it("du 24.10 au 27.10 (changement d'heure) : quatre jours, dans l'ordre, sous tout fuseau", () => {
    for (const tz of ["Europe/Berlin", "Pacific/Kiritimati", "America/Los_Angeles", "UTC"]) {
      process.env.TZ = tz;
      expect(_tageZwischen("2026-10-24", "2026-10-27"), tz).toEqual(["2026-10-24", "2026-10-25", "2026-10-26", "2026-10-27"]);
      expect(_tageZwischen("2026-12-31", "2027-01-01"), tz).toEqual(["2026-12-31", "2027-01-01"]);
    }
  });
});

describe("TRANCHÉ P062 / P092-2 — l'écran demande, il ne refuse pas", () => {
  const plan = { von: "07:00", bis: "15:00" };
  it("15:00 → 07:00 sur une Schicht 07:00–15:00 : question « vertauscht ? »", () => {
    expect(istRueckfrage(plan, "15:00", "07:00")).toMatch(/über Mitternacht.*16 Std.*vertauscht/);
  });
  it("une Nachtschicht du plan (22:00–06:00) ne pose aucune question", () => {
    expect(istRueckfrage({ von: "22:00", bis: "06:00" }, "22:00", "06:15")).toBe("");
    expect(istRueckfrage(plan, "07:00", "15:30")).toBe("");
  });
  it("au-delà du seuil provisoire : question, et la porte reçoit la confirmation", () => {
    expect(IST_PLAUSIBEL_MAX_MINUTEN).toBe(14 * 60);
    expect(istRueckfrage({ von: "07:00", bis: "15:00" }, "06:00", "21:00")).toMatch(/15 Std\. — mehr als 14 Std\./);
    const geste = SRC.slice(SRC.indexOf("const istSetzen = (z, von, bis)"), SRC.indexOf("const istFreigeben"));
    expect(geste).toContain("istRueckfrage(z.plan, von, bis)");
    expect(geste).toMatch(/if \(rueckfrage && !await frage\(/);
    expect(geste).toContain("langBestaetigt: !!rueckfrage");
  });
});

describe("M3, F9, P062-3 — ce que l'écran passe et montre", () => {
  it("abrechnen et nachtragen bornent les minutes par le jour de la ligne", () => {
    // Fusion de l'audit (mod-zeitbefund 1) : la même règle s'écrit `minutenAmTag(minuten, z)` (= minutenZahl(v, z.tag)).
    expect(SRC.match(/minutenAmTag\(minuten, z\)/g) || []).toHaveLength(2);
    expect(SRC).not.toMatch(/minutenZahl\(minuten\)/);
  });
  it("la boîte d'absence et les deux boîtes Korrektur sont des boîtes sans danger", () => {
    expect(SRC).toContain('frage({ titel: tt("Abwesenheit über einen Zeitraum"), gefahr: false,');
    expect(SRC.match(/frage\(\{ titel: tt\("Korrektur"\), gefahr: false,/g) || []).toHaveLength(2);
  });
  it("« Speichern » se ferme sur Beginn = Ende, et nomme la raison", () => {
    const knopf = SRC.slice(SRC.indexOf('data-anker="ze-ist-speichern"'), SRC.indexOf('{tt("Speichern")}</button>'));
    expect(knopf).toContain("(!!von && von === bis)");
    expect(knopf).toContain("tt(IST_DAUER_NULL)");
    expect(IST_DAUER_NULL).toMatch(/Beginn und Ende sind gleich/);
  });
});
