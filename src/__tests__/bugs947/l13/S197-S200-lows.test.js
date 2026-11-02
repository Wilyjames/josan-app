// ============================================================
//  BUGS-947 · L13 — LES PETITS SILENCES DE L UNTERKUNFT.
//
//  S199-6 (L) · `belegen` ne pesait que la presence de `von` : un sejour
//    du 10 au 5 s ecrivait, comptait zero nuit, n entrait dans aucune
//    collision de lit, et restait a l ecran comme un sejour vrai.
//  S199-8 (L) · un Tank dit mais illisible (0, negatif, « k.A. ») sortait
//    avec le motif « keine_tage » : l ecran annoncait « aucun jour
//    planifie » alors que c etait le PRIX qui manquait.
//  S200-1 (L) · sans plan charge, « X Tage in Folge » comptait les jours
//    DEMANDES, trous compris : lundi-mercredi-vendredi devenait « 3 jours
//    d affilee ».
//  S200-2 (L) · le groupement du sejour se faisait sur `clean(nom)`, la
//    casse pres : « Hans Müller » et « hans müller » faisaient deux
//    paquets d un chantier chacun, donc aucun Verbund.
//  S197-1 (L) · `+regeln.vertragWarnTage || 60` rallumait la fenetre la
//    plus large sur le 0 que la chefin pose pour l eteindre.
//  S197-3 / S197-4 (L) · la ligne des Zuordnungen s offrait a tous les
//    roles, et un champ vide y enregistrait un zero.
//
//  Aucune donnee reelle : noms « P-L13-… », chantiers « Musterstadt … ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../../../modules/unterkunft/repository.js";
import { tankVergleich, tankUnterkunftPruefung } from "../../../modules/unterkunft/tankgeld.js";
import { verbundeBilden, verbundVon } from "../../../modules/unterkunft/verbund.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// ------------------------------------------------------------
//  S199-6 — une fin avant son debut n est pas un sejour
// ------------------------------------------------------------
describe("S199-6 — la porte refuse un sejour qui finit avant de commencer", () => {
  const haus = () => unterkunftRepository.anlegen(
    { name: "P-L13-HAUS-S196", adresse: "P-L13-WEG 1", plaetze: 4 }, "banc");

  it("du 10 au 5 : la porte refuse, et elle dit pourquoi", async () => {
    const u = await haus();
    await expect(unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L13-MA", von: "2026-10-10", bis: "2026-10-05" }, "banc"))
      .rejects.toThrow(/Ende vor Beginn/);
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen, "et rien ne s est ecrit").toHaveLength(0);
  });

  it("les deux bornes EGALES restent permises : un sejour d un seul jour", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L13-MA", von: "2026-10-05", bis: "2026-10-05" }, "banc");
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen).toHaveLength(1);
  });

  it("un sejour OUVERT (sans fin) passe comme avant", async () => {
    const u = await haus();
    await unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L13-MA", von: "2026-10-05", bis: "" }, "banc");
    const nach = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nach.belegungen).toHaveLength(1);
    expect(nach.belegungen[0].bis).toBe("");
  });

  it("et un debut absent se refuse toujours, avec SON mot", async () => {
    const u = await haus();
    await expect(unterkunftRepository.belegen(u.id,
      { maId: "m1", name: "P-L13-MA", von: "", bis: "2026-10-05" }, "banc"))
      .rejects.toThrow(/Beginn/);
  });
});

// ------------------------------------------------------------
//  S199-8 — le motif dit ce qui manque vraiment
// ------------------------------------------------------------
describe("S199-8 — « keine_tage » ne couvre plus un prix illisible", () => {
  it("un Tank a zero avec des jours : c est le TANK qui manque", () => {
    const v = tankVergleich({ proTag: 0, planTage: 5 });
    expect(v.bekannt).toBe(false);
    expect(v.grund, "le defaut disait « keine_tage »").toBe("tank_unbekannt");
  });

  it("un Tank negatif, et un Tank illisible, disent la meme chose", () => {
    expect(tankVergleich({ proTag: -12, planTage: 5 }).grund).toBe("tank_unbekannt");
    expect(tankVergleich({ proTag: "k.A.", planTage: 5 }).grund).toBe("tank_unbekannt");
  });

  it("un Tank absent n a jamais change", () => {
    expect(tankVergleich({ proTag: null, planTage: 5 }).grund).toBe("tank_unbekannt");
  });

  it("un Tank CONNU et aucun jour : « keine_tage », et c est vrai", () => {
    expect(tankVergleich({ proTag: 87.5, planTage: 0 }).grund).toBe("keine_tage");
  });

  it("les deux connus : le comparatif se fait, comme avant", () => {
    const v = tankVergleich({ proTag: 87.5, planTage: 5 });
    expect(v.bekannt).toBe(true);
    expect(v.pendelnEuro).toBe(437.5);
  });
});

// ------------------------------------------------------------
//  S200-1 — « en Folge » se compte aussi dans le repli
// ------------------------------------------------------------
describe("S200-1 — trois jours epars ne sont pas trois jours d affilee", () => {
  const MA = { id: "p-l13-ma", name: "P-L13-MITARBEITER" };
  const BS = "P-L13-BAUSTELLE";
  // Lundi 05.10.2099, loin dans le futur : aucun mois clos ne mord.
  const ISO = ["2099-10-05", "2099-10-06", "2099-10-07", "2099-10-08", "2099-10-09"];
  const anfrage = (i, betrag, o = {}) => ({
    id: `a${i}`, maId: MA.id, name: MA.name, status: "angenommen",
    schichtInfo: { baustelle: BS }, betragVorschlag: betrag, betragFreigegeben: betrag,
    hinRueck: true, kmBerechnet: 480, createdAt: ISO[i] + "T06:00:00.000Z", ...o,
  });

  it("le defaut, mesure sans le code : le COMPTE des jours ignore les trous", () => {
    // Trois demandes lundi, mercredi, vendredi : trois jours, un seul
    // d affilee. C est le compte qui portait la phrase du repos.
    const tage = [ISO[0], ISO[2], ISO[4]];
    expect(tage).toHaveLength(3);
  });

  it("sans plan charge, le repli ne compte que le bloc du jour juge", () => {
    const anfragen = [anfrage(0, 87.5), anfrage(2, 87.5), anfrage(4, 87.5)];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[2], anfragen, weeks: [] });
    expect(p.plan.quelle, "aucun plan : c est bien le repli").toBe("anfragen");
    expect(p.plan.tage, "le defaut en annoncait trois").toBe(1);
    expect(p.plan.von).toBe(ISO[4]);
    expect(p.plan.bis).toBe(ISO[4]);
    expect(p.ruhe.tageInFolge).toBe(1);
    expect(p.ruhe.ganzeWoche).toBe(false);
  });

  it("un repli CONTIGU garde son compte, et sa periode pleine", () => {
    const anfragen = [anfrage(0, 87.5), anfrage(1, 87.5), anfrage(2, 87.5)];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[1], anfragen, weeks: [] });
    expect(p.plan.quelle).toBe("anfragen");
    expect(p.plan.tage).toBe(3);
    expect(p.plan.von).toBe(ISO[0]);
    expect(p.plan.bis).toBe(ISO[2]);
  });

  it("le signal ne faiblit pas : la semaine entiere reste comptee", () => {
    const anfragen = [anfrage(0, 87.5), anfrage(2, 87.5), anfrage(4, 87.5)];
    const p = tankUnterkunftPruefung({ anfrage: anfragen[2], anfragen, weeks: [] });
    expect(p.tank.tage, "les trois jours demandes restent lus").toBe(3);
    expect(p.tank.summe).toBe(262.5);
  });
});

// ------------------------------------------------------------
//  S200-2 — un seul homme, meme ecrit de deux facons
// ------------------------------------------------------------
describe("S200-2 — le sejour groupe ne se laisse plus couper par la casse", () => {
  const A = "Musterstadt Nord", B = "Musterstadt West";
  const ADR = { [A]: "Musterweg 1, 55232 Musterstadt", [B]: "Musterallee 9, 55232 Musterstadt" };
  const fall = (name, baustelle, tage) => ({ mitarbeiterName: name, baustelle, tage });
  const TAGE_A = ["2099-10-05", "2099-10-06"];
  const TAGE_B = ["2099-10-07", "2099-10-08"];

  it("le defaut, mesure sans le code : deux ecritures faisaient deux cles", () => {
    expect("Hans Müller").not.toBe("hans müller");
  });

  it("la casse ne coupe plus le sejour en deux", () => {
    const v = verbundeBilden({ baustellenAdr: ADR,
      faelle: [fall("Hans Müller", A, TAGE_A), fall("hans müller", B, TAGE_B)] });
    expect(v, "le defaut en rendait zero").toHaveLength(1);
    expect(v[0].baustellen).toEqual([A, B].sort());
    expect(v[0].tage).toHaveLength(4);
  });

  it("le nom rendu est une ecriture LISIBLE, et la recherche le retrouve", () => {
    const v = verbundeBilden({ baustellenAdr: ADR,
      faelle: [fall("Hans Müller", A, TAGE_A), fall("hans müller", B, TAGE_B)] });
    expect(v[0].mitarbeiterName, "la premiere ecriture rencontree").toBe("Hans Müller");
    // Les deux moitiés disent enfin la même chose : `verbundVon` cherchait
    // déjà avec `gleicherName`, et il trouve les deux écritures.
    expect(verbundVon(v, fall("hans müller", B, TAGE_B))).toBeTruthy();
    expect(verbundVon(v, fall("Hans Müller", A, TAGE_A))).toBeTruthy();
  });

  it("deux hommes DIFFERENTS ne se melangent toujours pas", () => {
    const v = verbundeBilden({ baustellenAdr: ADR,
      faelle: [fall("Hans Müller", A, TAGE_A), fall("Lena Muster", B, TAGE_B)] });
    expect(v).toEqual([]);
  });

  it("une seule ecriture, un seul chantier : rien ne se groupe", () => {
    expect(verbundeBilden({ baustellenAdr: ADR, faelle: [fall("Hans Müller", A, TAGE_A)] }))
      .toEqual([]);
  });
});

// ------------------------------------------------------------
//  S197-1 / S197-3 / S197-4 — les ecrans
// ------------------------------------------------------------
describe("S197-1 — un zero regle est un reglage, pas un silence", () => {
  const SRC = lis("../../../modules/unterkunft/components/UnterkunftUebersicht.jsx");

  it("le defaut, mesure sans le code : `+0 || 60` rend 60", () => {
    // Extrait dans une fonction : ecrit en ligne, `+0 || 60` est une
    // constante, et le lint refuse (a juste titre) d en faire une mesure.
    const ancien = (roh) => +roh || 60;
    expect(ancien(0), "le zero regle rallumait soixante jours").toBe(60);
    expect(ancien("0")).toBe(60);
    expect(ancien(30), "et le reste marchait, ce qui cachait le trou").toBe(30);
  });

  it("l ecran ne prend plus le defaut sur un zero", () => {
    expect(SRC).not.toMatch(/\+regeln\.vertragWarnTage \|\| 60/);
    expect(SRC).toMatch(/vertragWarnTage/);
    expect(SRC).toMatch(/String\(warnRoh\)\.trim\(\) === ""/);
  });

  it("et la regle qu il applique : l absence seule retombe sur soixante", () => {
    const warn = (roh) => {
      const z = roh == null || String(roh).trim() === "" ? NaN : Number(roh);
      return Number.isFinite(z) && z >= 0 ? z : 60;
    };
    expect(warn(0), "le zero regle eteint la fenetre").toBe(0);
    expect(warn("0")).toBe(0);
    expect(warn(30)).toBe(30);
    expect(warn(null), "une absence prend le defaut").toBe(60);
    expect(warn("")).toBe(60);
    expect(warn("   ")).toBe(60);
    expect(warn("k.A."), "un illisible ne decide pas").toBe(60);
    expect(warn(-5), "un negatif non plus").toBe(60);
  });
});

describe("S197-3 / S197-4 — la ligne des Zuordnungen", () => {
  const SRC = lis("../../../modules/unterkunft/components/UnterkunftZuordnungen.jsx");

  it("S197-3 : les deux nombres et le ⏹ sont derriere la porte du role", () => {
    // Le ⏹ ne s offre plus sans droit d ecriture…
    expect(SRC).toMatch(/\{darfIchSchreiben && \(\s*<button className="linkbtn" data-anker="unterkunft-zuordnung-beenden"/);
    // …et les deux champs se LISENT quand on ne peut pas ecrire.
    expect(SRC).toMatch(/data-label=\{tt\("geplant"\)\}>\{darfIchSchreiben/);
    expect(SRC).toMatch(/data-label=\{tt\("tatsächlich"\)\}>\{darfIchSchreiben/);
  });

  it("S197-4 : un champ vide ne s ecrit plus comme un zero", () => {
    expect(SRC).not.toMatch(/\{ \[feld\]: \+wert \|\| 0 \}/);
    expect(SRC).toMatch(/const roh = String\(wert == null \? "" : wert\)\.trim\(\);/);
    expect(SRC).toMatch(/if \(!Number\.isFinite\(n\) \|\| n < 0\) \{/);
  });

  it("et la regle qu il applique : le vide se refuse, le zero voulu passe", () => {
    const lesen = (wert) => {
      const roh = String(wert == null ? "" : wert).trim();
      const n = roh === "" ? NaN : Number(roh);
      return !Number.isFinite(n) || n < 0 ? null : n;
    };
    expect(lesen(""), "le defaut ecrivait zero").toBeNull();
    expect(lesen("   ")).toBeNull();
    expect(lesen(null)).toBeNull();
    expect(lesen("k.A.")).toBeNull();
    expect(lesen(-3)).toBeNull();
    expect(lesen("0"), "le zero VOULU passe").toBe(0);
    expect(lesen("12")).toBe(12);
  });
});
