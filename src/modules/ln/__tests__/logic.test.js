// Tests du module ln (P4, côté Sakra) : mapping des statuts v2 depuis le
// rec v1, rétrocompatibilité de state:ln, éligibilité Sakra, énumération
// des Schichten du Sakra, tri « à faire d'abord » et bilan.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  lnKey, mapStatus, istSakra, sakraSchichten, maSchichten, lnEintraege, lnBilanz,
  LN_STATUS_META, LN_QUELLE, LN_QUELLE_META, quelleVon,
} from "../logic.js";
import { seedeDemoLn, lnRepository } from "../repository.js";
import { setDemo } from "../../../lib/storage.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine de test : bloc Kaiserslautern (Sakra Ben « 150 SA » Mo/Di, + SiPO
 *  Anna) et bloc Homburg storniert (Sakra Ben, ne doit PAS produire de LN). */
function mkWeek(tag = "13.07-19.07.26", monday = new Date(2026, 6, 13)) {
  const b1 = emptyBlock();
  b1.titles[0] = "Kaiserslautern Hbf"; b1.titles[1] = "Kaiserslautern Hbf";
  b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo" };
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", ln: "X" };
  b1.pers = [mkPers(), mkPers()];
  b1.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b1.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b1.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b2 = emptyBlock();
  b2.titles[2] = "Homburg";
  b2.days[2] = { ...b2.days[2], uhrzeit: "08:00-16:00", kunde: "Fwd", status: "Storniert" };
  b2.pers = [mkPers()];
  b2.pers[0].perDay[2] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag, monday: monday.toISOString(), blocks: [b1, b2] };
}
const mkData = () => ({ weeks: [mkWeek()] });

describe("lnKey", () => {
  it("reproduit la clé legacy `tag|bi|d`", () => {
    expect(lnKey("13.07-19.07.26", 0, 1)).toBe("13.07-19.07.26|0|1");
  });
});

describe("mapStatus — rétrocompat rec v1 → cycle v2", () => {
  it("absent sans haken → angefordert ; absent AVEC haken → akzeptiert", () => {
    expect(mapStatus(null, false)).toBe("angefordert");
    expect(mapStatus(undefined, true)).toBe("akzeptiert");
    expect(mapStatus({ st: "" }, false)).toBe("angefordert");
    expect(mapStatus({ st: "" }, true)).toBe("akzeptiert");
  });
  it("hochgeladen / digital → eingereicht", () => {
    expect(mapStatus({ st: "hochgeladen" })).toBe("eingereicht");
    expect(mapStatus({ st: "digital" })).toBe("eingereicht");
  });
  it("geprueft / whatsapp / excel → akzeptiert", () => {
    expect(mapStatus({ st: "geprueft" })).toBe("akzeptiert");
    expect(mapStatus({ st: "whatsapp" })).toBe("akzeptiert");
    expect(mapStatus({ st: "excel" })).toBe("akzeptiert");
  });
  it("abgelehnt → abgelehnt (à corriger)", () => {
    expect(mapStatus({ st: "abgelehnt", motiv: "unleserlich" })).toBe("abgelehnt");
  });
  it("un rec accepté prime sur l'absence de haken plan", () => {
    expect(mapStatus({ st: "geprueft" }, false)).toBe("akzeptiert");
    // et un rejet prime sur un ancien haken resté à X
    expect(mapStatus({ st: "abgelehnt" }, true)).toBe("abgelehnt");
  });
});

describe("istSakra — éligibilité du Bereich", () => {
  it("vrai pour un porteur de fonction Sakra, faux sinon", () => {
    const data = mkData();
    expect(istSakra(data, "Ben")).toBe(true);   // 150 SA
    expect(istSakra(data, "Anna")).toBe(false); // 100 SiPO
    expect(istSakra(data, "Niemand")).toBe(false);
    expect(istSakra(null, "Ben")).toBe(false);
  });
});

describe("sakraSchichten — Schichten dont le Sakra est ce MA", () => {
  it("liste les Schichten du Sakra, storniert exclu", () => {
    const sch = sakraSchichten(mkData(), "Ben");
    expect(sch.map((s) => s.key)).toEqual([
      "13.07-19.07.26|0|0",
      "13.07-19.07.26|0|1",
    ]); // Homburg storniert absent
    expect(sch[1].planX).toBe(true); // Di porte le haken plan
    expect(sch[0].planX).toBe(false);
  });
  it("ne renvoie rien pour un MA non-Sakra", () => {
    expect(sakraSchichten(mkData(), "Anna")).toEqual([]);
  });
});

describe("maSchichten — source (b) : LN d'un Mitarbeiter non-Sakra", () => {
  it("liste les Schichten où le MA participe sans être le Sakra désigné", () => {
    // Anna (100 SiPO) est dans l'équipe de Kaiserslautern Mo, Ben en est le Sakra.
    const anna = maSchichten(mkData(), "Anna");
    expect(anna.map((s) => s.key)).toEqual(["13.07-19.07.26|0|0"]);
    expect(anna[0].sakra).toBe("Ben"); // le Sakra désigné reste Ben
    expect(anna[0].funktion).toBe("100 SiPO");
  });
  it("n'inclut PAS les Schichten dont le MA est le Sakra (déjà dans sakraSchichten)", () => {
    // Ben est Sakra sur ses 2 Schichten Kaiserslautern → maSchichten vide.
    expect(maSchichten(mkData(), "Ben")).toEqual([]);
  });
  it("data/nom manquant → liste vide", () => {
    expect(maSchichten(null, "Anna")).toEqual([]);
    expect(maSchichten(mkData(), "")).toEqual([]);
  });
});

describe("LN_QUELLE — 3 sources marquées sur le rec", () => {
  it("catalogue des 3 sources avec métadonnées", () => {
    expect(LN_QUELLE).toEqual(["sakra", "mitarbeiter", "ln_manager"]);
    for (const q of LN_QUELLE) expect(LN_QUELLE_META[q]).toHaveProperty("label");
  });
  it("quelleVon : rec v1 sans quelle = 'sakra' (rétrocompat), sinon la valeur", () => {
    expect(quelleVon(null)).toBe("sakra");
    expect(quelleVon({ st: "hochgeladen" })).toBe("sakra");
    expect(quelleVon({ st: "hochgeladen", quelle: "mitarbeiter" })).toBe("mitarbeiter");
    expect(quelleVon({ quelle: "ln_manager" })).toBe("ln_manager");
  });
  it("lnRepository.einreichen marque la quelle (défaut 'sakra', sinon 'mitarbeiter')", async () => {
    setDemo(true);
    const rSa = await lnRepository.einreichen({ key: "T|0|0", fileId: "f", fname: "a.jpg", wer: "Ben" });
    expect(rSa.rec.quelle).toBe("sakra");
    const rMa = await lnRepository.einreichen({ key: "T|0|1", fileId: "f", fname: "b.jpg", wer: "Anna", quelle: "mitarbeiter" });
    expect(rMa.rec.quelle).toBe("mitarbeiter");
  });
});

describe("lnEintraege + tri + bilan", () => {
  it("combine Schichten + state:ln en statuts v2 et trie « à faire d'abord »", () => {
    const ln = {
      "13.07-19.07.26|0|0": { st: "abgelehnt", motiv: "unleserlich", note: "neu bitte" },
      // |0|1 : pas de rec mais haken plan → akzeptiert
    };
    const eintraege = lnEintraege(mkData(), "Ben", ln);
    expect(eintraege[0].status).toBe("abgelehnt");   // urgence en tête
    expect(eintraege[0].motiv).toBe("unleserlich");
    expect(eintraege[0].note).toBe("neu bitte");
    expect(eintraege[1].status).toBe("akzeptiert");  // haken plan
    const b = lnBilanz(eintraege);
    expect(b.abgelehnt).toBe(1);
    expect(b.akzeptiert).toBe(1);
    expect(b.offen).toBe(1); // angefordert + abgelehnt
    expect(b.gesamt).toBe(2);
  });
  it("Schicht sans rec ni haken → angefordert, comptée dans offen", () => {
    const eintraege = lnEintraege(mkData(), "Ben", {});
    const st = eintraege.map((e) => e.status).sort();
    expect(st).toEqual(["akzeptiert", "angefordert"]); // |0|0 angefordert, |0|1 haken
    expect(lnBilanz(eintraege).offen).toBe(1);
  });
});

describe("LN_STATUS_META", () => {
  it("couvre les 4 statuts avec une couleur", () => {
    for (const s of ["angefordert", "eingereicht", "abgelehnt", "akzeptiert"])
      expect(LN_STATUS_META[s]).toHaveProperty("farbe");
  });
});

describe("seedeDemoLn — recette Sakra (angefordert / eingereicht / abgelehnt)", () => {
  it("pose 1 eingereicht + 1 abgelehnt sur le Sakra le plus chargé, sans écraser l'existant", () => {
    // 3 Schichten Sakra propres (aucun haken) pour Ben.
    const w = mkWeek();
    w.blocks[0].days[1].ln = "";           // retire le haken → Di devient propre
    w.blocks[0].titles[3] = "Speyer";
    w.blocks[0].days[3] = { ...w.blocks[0].days[3], uhrzeit: "09:00-17:00", kunde: "Fwd" };
    w.blocks[0].pers[1].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    const basis = { "AUTRE|9|9": { st: "geprueft", wer: "X" } };
    const merged = seedeDemoLn([w], basis);
    // l'existant est préservé
    expect(merged["AUTRE|9|9"]).toBeDefined();
    // au moins un eingereicht (hochgeladen) et un abgelehnt (unleserlich) posés
    const vals = Object.values(merged);
    expect(vals.some((r) => r.st === "hochgeladen")).toBe(true);
    const abl = vals.find((r) => r.st === "abgelehnt");
    expect(abl).toBeDefined();
    expect(abl.motiv).toBe("unleserlich");
    // les LN du Sakra portent quelle:'sakra'
    expect(vals.find((r) => r.st === "hochgeladen").quelle).toBe("sakra");
    expect(abl.quelle).toBe("sakra");
    // le tout reste lisible comme des Einträge Sakra de Ben
    const eintraege = lnEintraege({ weeks: [w] }, "Ben", merged);
    const bilanz = lnBilanz(eintraege);
    expect(bilanz.eingereicht).toBeGreaterThanOrEqual(1);
    expect(bilanz.abgelehnt).toBeGreaterThanOrEqual(1);
    expect(bilanz.angefordert).toBeGreaterThanOrEqual(1);
  });
});
