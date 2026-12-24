// ============================================================
//  14.11.2026 · TRAIN 41 · B3 (audit G5 : 22-1, 22-3, 22-4, 22-14)
//  LE DATENCENTER NE CHARGE QUE LES SOURCES DES CATÉGORIES VISIBLES.
//
//  ① Sans catégorie choisie, l'écran ne lit que les sources des catégories
//     que le profil peut voir (`sichtbareKategorien`) : la paie, l'AU et la
//     Personalakte ne descendent plus chez un profil qui n'y a pas droit.
//     Une catégorie non bornable → tout lire, comme avant.
//  ② L'INTERRUPTEUR `datencenter:nur_sichtbare_quellen` est ÉTEINT au 41 :
//     éteint, la borne vaut `null` et la lecture est celle d'avant, mot pour
//     mot. Allumé, elle borne.
//  ③ 22-3 : un Bearbeitungsstand illisible ne se compte pas « Neu » — les
//     tuiles affichent « – » et la tuile du document dit « Stand nicht
//     gelesen » au lieu d'un chiffre inventé.
//  ④ 22-14 : le protocole de suppression vient d'un cache de cinq minutes,
//     et une écriture à nous le relit tout de suite.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { quellenFuerKategorien, quellenFuerSicht, quellenFuerKategorie, DATENCENTER_SICHTBARE_QUELLEN } from "../quellenTeil.js";
import { sichtbareKategorien } from "../logic.js";
import { datencenterRepository } from "../repository.js";
import { loeschProtokollLesen, loeschProtokollGemerkt, _loeschProtokollVergessen, LOESCH_PROTOKOLL_MS } from "../loeschProtokoll.js";

const VERTRAULICHE_QUELLEN = ["state:lohn", "state:lohnexporte", "state:antraege", "state:verwaltung"];
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("B3 ① les sources des catégories visibles", () => {
  it("un profil sans catégorie confidentielle ne lit ni la paie, ni l'AU, ni la Personalakte", () => {
    const kats = sichtbareKategorien("material");
    expect(kats).not.toContain("lohn");
    const q = quellenFuerKategorien(kats, {});
    expect(Array.isArray(q)).toBe(true);
    for (const v of VERTRAULICHE_QUELLEN) expect(q).not.toContain(v);
    expect(q).toContain("state:ln");
  });

  it("la Geschäftsführung (tout) continue de lire tout ce qu'elle voit", () => {
    const q = quellenFuerKategorien(sichtbareKategorien("master"), {});
    expect(q).toContain("state:antraege");
    expect(q).toContain("state:verwaltung");
  });

  it("un reclassement de la couche d'affichage tire sa source avec lui", () => {
    const q = quellenFuerKategorien(["foto"], { "lohn:7": { kategorie: "foto" } });
    expect(q).toContain("state:lohn");
  });

  it("une catégorie non bornable → null (tout lire, comme avant)", () => {
    expect(quellenFuerKategorien(["gibtsnicht", "ln"], {})).toBe(null);
    expect(quellenFuerKategorien([], {})).toBe(null);
    expect(quellenFuerKategorien(["ln"], {})).toEqual(quellenFuerKategorie("ln", {}));
  });

  it("quellen({ nur }) ne lit alors vraiment pas les sources confidentielles", async () => {
    const q = await datencenterRepository.quellen({ nur: quellenFuerKategorien(sichtbareKategorien("material"), {}) });
    for (const v of VERTRAULICHE_QUELLEN) expect(q._stand.nichtGelesen).toContain(v);
    expect(q._stand.fehlendeQuellen).toEqual([]);
  });
});

describe("B3 ② l'interrupteur, éteint au 41", () => {
  it("le nom de l'interrupteur est celui du plan", () => {
    expect(DATENCENTER_SICHTBARE_QUELLEN).toBe("datencenter:nur_sichtbare_quellen");
  });

  it("ÉTEINT : aucune borne — la lecture d'avant, mot pour mot", () => {
    expect(quellenFuerSicht(sichtbareKategorien("material"), {}, false)).toBe(null);
  });

  it("ALLUMÉ : la borne des catégories visibles", () => {
    const q = quellenFuerSicht(sichtbareKategorien("material"), {}, true);
    expect(Array.isArray(q)).toBe(true);
    for (const v of VERTRAULICHE_QUELLEN) expect(q).not.toContain(v);
  });

  it("le hook lit l'interrupteur et borne par les catégories visibles du profil", () => {
    const h = lies("../hooks.js");
    expect(h).toMatch(/quellenFuerSicht\(sichtbareKategorien\(drole\)/);
    expect(h).toMatch(/schalterAn\(DATENCENTER_SICHTBARE_QUELLEN\)/);
  });
});

describe("B3 ③ un Bearbeitungsstand illisible ne se compte pas « Neu »", () => {
  const h = lies("../hooks.js");
  const v = lies("../components/DatencenterView.jsx");

  it("le hook nomme l'état illisible, et seulement sous l'interrupteur", () => {
    expect(h).toMatch(/statusUngelesen: \(b3An && !!statusQ\.isError\) \|\| \(!alle\.length && zahlenUngewiss\(\)\)/);   // MA-3 23.12 : aussi quand rien n'est lu
  });

  it("les quatre tuiles affichent « – » au lieu d'un chiffre faux", () => {
    for (const f of ["neu", "in_bearbeitung", "bearbeitet", "archiviert"])
      expect(v).toContain(`{dz.statusUngelesen ? "–" : zahlOderStrich(dz.bilanz.${f})}`);
  });

  it("la tuile du document dit « Stand nicht gelesen »", () => {
    expect(v).toMatch(/dz\.statusUngelesen && <div className="fns" data-testid=\{"stand-ungelesen-" \+ d\.id\}>\{tt\("Stand nicht gelesen"\)\}/);
  });
});

describe("B3 ④ le protocole de suppression, relu par cache", () => {
  it("une lecture par cinq minutes, fraîche sur demande", async () => {
    _loeschProtokollVergessen();
    MEM["state:baustelle_delete_audit"] = [{ baustelle: "A" }];
    expect(await loeschProtokollLesen()).toEqual([{ baustelle: "A" }]);
    MEM["state:baustelle_delete_audit"] = [{ baustelle: "A" }, { baustelle: "B" }];
    expect(await loeschProtokollLesen()).toHaveLength(1);                                         // du cache
    expect(await loeschProtokollLesen(false, Date.now() + LOESCH_PROTOKOLL_MS + 1)).toHaveLength(2);
    MEM["state:baustelle_delete_audit"] = [];
    expect(await loeschProtokollLesen(true)).toEqual([]);                                         // frais
    expect(loeschProtokollGemerkt()).toEqual([]);
  });

  it("l'écran lit par le cache, et relit après une écriture à nous", () => {
    const v = lies("../components/DatencenterView.jsx");
    expect(v).toMatch(/useState\(\(\) => loeschProtokollGemerkt\(\) \|\| \[\]\)/);
    expect(v).toMatch(/aufSchreiben\(\(k\) => \{ if \(k === BAUSTELLE_DELETE_AUDIT_KEY\) lesen\(true\); \}\)/);
    expect(v).not.toMatch(/useEffect\(\(\) => \{ let lebt = true; sGet\(BAUSTELLE_DELETE_AUDIT_KEY/);
  });
});
