// V2 · T-A vague 2 · Portes et autorisation par geste (14.6) ; R59 (Lexoffice, paie) ; copie conforme du lecteur Autopilot.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { torPruefen, autopilotLage, gesteBeschreiben, AUTOPILOT_DOMAENEN, AUTOPILOT_SCHALTER, AUTOPILOT_REGEL, EINSPRUCH_MINUTEN, MAX_GESTEN_PRO_LAUF, autopilotDomaeneSchalter } from "../tore.js";
import { LAGE, T16 } from "./_bank.js";

const res = (geste, mehr = {}) => ({ geste, modul: "fuhrpark", art: "umkehrbar", ...mehr });
const mit = (stufe, karte = {}) => ({ ...LAGE, stufen: { res: stufe, geld: 5, verw: 4, plan: 5 }, karte: { ...LAGE.karte, ...karte } });

describe("Copie conforme du lecteur commun (lib/autopilot/autopilot.js) sans l'importer", () => {
  const quelle = readFileSync(new URL("../../../../lib/autopilot/autopilot.js", import.meta.url), "utf8");
  it("mêmes constantes que la source", () => {
    expect(quelle).toContain(`export const AUTOPILOT_SCHALTER = "${AUTOPILOT_SCHALTER}";`);
    expect(quelle).toContain(`export const AUTOPILOT_DOMAENEN = Object.freeze(${JSON.stringify(AUTOPILOT_DOMAENEN).replace(/,/g, ", ")});`);
    expect(quelle).toContain("export const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;");
    expect(quelle).toContain(`export const AUTOPILOT_REGEL = Object.freeze({ VORSCHLAG: ${AUTOPILOT_REGEL.VORSCHLAG}, NACH_JA: ${AUTOPILOT_REGEL.NACH_JA}, ALLEIN: ${AUTOPILOT_REGEL.ALLEIN} });`);
    expect(autopilotDomaeneSchalter("res")).toBe("autopilot:res_1214");
  });
  it("même plafond que l'exécuteur des ressources, même délai d'opposition que l'interface AUTO", () => {
    expect(readFileSync(new URL("../../../autopilotRessourcen/ausfuehren.js", import.meta.url), "utf8")).toContain(`export const MAX_GESTEN_PRO_LAUF = ${MAX_GESTEN_PRO_LAUF};`);
    expect(EINSPRUCH_MINUTEN).toBe(24 * 60);
  });
  it("même règle : maîtresse ET domaine ; netz suit la maîtresse ; niveau non lu → null ; domaine inconnu → faux", () => {
    expect(autopilotLage({ karte: { "zwilling:autopilot_1214": "an" }, stufen: { res: 4 } }).darf("res")).toBe(false);
    expect(autopilotLage({ karte: { "zwilling:autopilot_1214": "an" }, stufen: { netz: 4 } }).darf("netz")).toBe(true);
    expect(autopilotLage({ karte: LAGE.karte, stufen: null }).stufe("res")).toBe(null);
    expect(autopilotLage({ karte: { ...LAGE.karte, "autopilot:lohn_1214": "an" }, stufen: { lohn: 5 } }).darf("lohn")).toBe(false);
  });
});

describe("Ordre de vérification 14.6", () => {
  it("gestes existants seulement : l'inventaire des ressources, sinon refus", () => {
    expect(gesteBeschreiben({ geste: "res-fz-bedarf-zuordnen" })).toMatchObject({ domaene: "res", regel: "stufe" });
    expect(torPruefen(res("neuer-v2-geste"), mit(5), { recht: true }).modus).toBe("verboten");
  });
  it("inventaire : « mensch » reste humain, « netz » appartient au Netz, « server » à sa famille serveur", () => {
    expect(torPruefen(res("res-uk-buchen", { modul: "unterkunft" }), mit(5), { recht: true }).modus).toBe("mensch");
    expect(torPruefen(res("res-aufgabe-fakt"), mit(5), { recht: true }).modus).toBe("netz");
    expect(torPruefen(res("res-miete-glocken", { modul: "material" }), mit(5), { recht: true }).modus).toBe("server");
  });
  it("niveaux : ≤ 2 propose, 3 attend un Ja pour CETTE version, ≥ 4 agit seul", () => {
    const o = res("res-fz-bedarf-zuordnen", { version: "v2" });
    expect(torPruefen(o, mit(2), { recht: true }).modus).toBe("vorschlag");
    expect(torPruefen(o, mit(3), { recht: true }).modus).toBe("nach_ja");
    expect(torPruefen(o, mit(3), { recht: true, ja: { version: "v1" } }).modus).toBe("nach_ja");
    expect(torPruefen(o, mit(3), { recht: true, ja: { version: "v2" } }).modus).toBe("allein");
    expect(torPruefen(o, mit(4), { recht: true }).modus).toBe("allein");
  });
  it("droit non lu ou refusé, clé V2 AUS, maîtresse AUS : aucun départ", () => {
    const o = res("res-fz-bedarf-zuordnen");
    expect(torPruefen(o, mit(5), {}).modus).toBe("vorschlag");
    expect(torPruefen(o, mit(5), { recht: false }).grund).toBe("Recht fehlt für diesen Schritt.");
    expect(torPruefen(o, mit(5, { "concept:v2_ausfuehrung_1216": "aus" }), { recht: true }).modus).toBe("aus");
    expect(torPruefen(o, mit(5, { "zwilling:autopilot_1214": "aus" }), { recht: true }).modus).toBe("vorschlag");
  });
  it("client ou irréversible (et entrées auto_24h) : annonce, 24 Std. d'opposition, un Nein garde le geste humain", () => {
    const o = res("res-fg-bestaetigen", { modul: "fahrgemeinschaft" });
    expect(torPruefen(o, mit(5), { recht: true }).modus).toBe("ankuendigen");
    expect(torPruefen(o, mit(5), { recht: true, ankuendigung: { zeit: LAGE.jetzt - 60 } })).toMatchObject({ modus: "warten_einspruch", bis: LAGE.jetzt - 60 + 1440 });
    expect(torPruefen(o, { ...mit(5), jetzt: T16 + 1500 }, { recht: true, ankuendigung: { zeit: T16 } }).modus).toBe("allein");
    expect(torPruefen(o, { ...mit(5), jetzt: T16 + 1500 }, { recht: true, ankuendigung: { zeit: T16, nein: true } }).modus).toBe("mensch");
    expect(torPruefen(res("res-fz-bedarf-zuordnen", { art: "unumkehrbar" }), mit(5), { recht: true }).modus).toBe("ankuendigen");
  });
  it("échange de vacation : bouton humain tant que TAUSCH_AUTO_FREIGEGEBEN = false", () => {
    expect(torPruefen({ geste: "tausch_umsetzen", modul: "planung" }, mit(5, { "autopilot:plan_1214": "an" }), { recht: true }).modus).toBe("mensch");
  });
  it("fournisseur externe : demande humaine, jamais une écriture chez lui", () => {
    expect(torPruefen(res("res-fz-bedarf-zuordnen", { extern: true }), mit(5), { recht: true }).modus).toBe("mensch");
  });
});

describe("R59 · Lexoffice jamais automatique, geld reste aus, paie humaine", () => {
  for (const stufe of [1, 2, 3, 4, 5]) {
    it(`niveau ${stufe}, ancienne annonce de plus de 72 Std. et clé geld réactivée : jamais un envoi automatique`, () => {
      const lage = { ...mit(stufe, { "autopilot:geld_1214": "an" }), stufen: { geld: stufe }, jetzt: T16 + 100 * 60 };
      const ank = { ankuendigung: { zeit: T16 }, ja: { version: null } };
      expect(torPruefen({ geste: "lexoffice_freigabe", modul: "kraftstoff" }, lage, { recht: true, ...ank }).modus).toBe("mensch");
      expect(torPruefen({ geste: "beleg_senden", modul: "geld" }, lage, { recht: true, ...ank }).modus).toBe("mensch");
      expect(torPruefen({ geste: "autopilot:lohn_1214", modul: "lohn" }, lage, { recht: true }).modus).toBe("verboten");
      expect(torPruefen({ geste: "res-bussgeld-abzug", modul: "fuhrpark" }, lage, { recht: true }).modus).toBe("verboten");
    });
  }
});
