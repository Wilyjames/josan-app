// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §6 (Wortlaut 268, 290, 340) — LA CHAÎNE DE
//  FIN DE CHANTIER, À DEUX ÉTAGES.
//
//  « La même logique s applique à une fin de chantier : retours LN, matériel
//  rendu, logement terminé, pièces manquantes et clôture à préparer. »
//  UNIT : la définition. KETTE : la vraie porte, les vraies tâches, et un
//  dossier qui ne se ferme que quand les cinq responsables ont répondu.
//  Monde inventé : l Akte « Musterstadt ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { kettenRepository as K, ketteId, definitionVon, lageLesen } from "../repository.js";
import { BAUSTELLENENDE_KETTE, KETTE_BAUSTELLENENDE, BEDINGUNG_ENDE } from "../baustellenende.js";
import { ausfuehrungsSchluessel } from "../kette.js";

const KONTEXT = { baustelleKey: "KW40|0", baustelle: "Musterstadt" };
const ID = ketteId(KETTE_BAUSTELLENENDE, KONTEXT);
const TRAEGER = { ln_abschliessen: "lnb", material_zuruecknehmen: "material",
  unterkunft_beenden: "unterkunft", unterlagen_nachfordern: "verwaltung", abschluss_vorbereiten: "teamleiter" };
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "teamleiter");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("SMART §6 · UNIT — la définition de la fin de chantier", () => {
  it("cinq étapes dans l ordre du concept, chacune chez son responsable", () => {
    expect(BAUSTELLENENDE_KETTE.schritte.map((s) => s.code)).toEqual(Object.keys(TRAEGER));
    for (const s of BAUSTELLENENDE_KETTE.schritte) {
      expect(s.traeger, s.code).toBe(TRAEGER[s.code]);
      expect(s.zugewiesen, s.code).toBe(true);
      expect(s.umkehrbar, s.code).toBe(true);
      expect(s.bedingungCode, s.code).toBeTruthy();
    }
    expect(BAUSTELLENENDE_KETTE.kern).toBe("ln_abschliessen");
    expect(Object.values(BEDINGUNG_ENDE).length).toBe(5);
  });

  it("la porte la connaît, et son dossier est celui de l Akte, pas d un jour", () => {
    expect(definitionVon(KETTE_BAUSTELLENENDE)).toBe(BAUSTELLENENDE_KETTE);
    expect(ID).toBe("baustellenende:KW40|0");
    expect(ketteId(KETTE_BAUSTELLENENDE, { baustelle: "Musterstadt" })).toBe("baustellenende:musterstadt");
  });

  it("elle ne lit pas les préconditions de l absence", async () => {
    expect(await lageLesen({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT })).toEqual({});
  });
});

describe("SMART §6 · KETTE — la vraie porte, les vraies tâches", () => {
  it("sans chantier, elle refuse en le disant", async () => {
    const r = await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: {} });
    expect(r.refus && r.refus.code).toBe("ohne_baustelle");
  });

  it("rouvrir la même Akte rend le même dossier, sans rien écrire", async () => {
    const a = await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT });
    expect(a.neu).toBe(true);
    const b = await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT });
    expect(b.neu).toBe(false);
    expect(b.unveraendert).toBe(true);
    expect((await K.liste()).length).toBe(1);
  });

  it("chaque étape, avec SON oui, pose UNE tâche chez son responsable", async () => {
    await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT });
    for (const code of Object.keys(TRAEGER)) {
      expect((await K.freigeben({ ketteId: ID, schritte: [code] })).refus, code).toBeFalsy();
      const r = await K.schrittAusfuehren({ ketteId: ID, schritt: code });
      expect(r.art, code).toBe("erledigt");
    }
    const u = await todoRepository.uebersicht();
    const t = u.todos.filter((x) => x.refTabelle === "ketten");
    expect(t.length).toBe(5);
    for (const [code, rolle] of Object.entries(TRAEGER)) {
      const x = t.find((y) => y.id === ausfuehrungsSchluessel(ID, code));
      expect(x && x.besitzerRolle, code).toBe(rolle);
    }
  });

  it("le dossier ne se ferme pas parce que les tâches sont posées, mais quand les cinq ont répondu", async () => {
    await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT });
    for (const code of Object.keys(TRAEGER)) {
      await K.freigeben({ ketteId: ID, schritte: [code] });
      await K.schrittAusfuehren({ ketteId: ID, schritt: code });
    }
    let d = await K.dossierStand({ ketteId: ID });
    expect(d.abschluss.fertig).toBe(false);
    expect(d.sichtbarkeit).toBeNull();
    const codes = Object.entries(TRAEGER);
    for (const [code, rolle] of codes.slice(0, 4)) {
      sitzung("Pia Beispiel", rolle);
      await todoRepository.todoStatus({ id: ausfuehrungsSchluessel(ID, code), status: "erledigt", rolle });
    }
    sitzung("Gerda Muster", "teamleiter");
    d = await K.dossierStand({ ketteId: ID });
    expect(d.abschluss.fertig, "quatre réponses sur cinq ne ferment rien").toBe(false);
    expect(d.abschluss.offen).toEqual(["abschluss_vorbereiten"]);
    const [code5, rolle5] = codes[4];
    sitzung("Pia Beispiel", rolle5);
    await todoRepository.todoStatus({ id: ausfuehrungsSchluessel(ID, code5), status: "erledigt", rolle: rolle5 });
    sitzung("Gerda Muster", "teamleiter");
    d = await K.dossierStand({ ketteId: ID });
    expect(d.abschluss.fertig).toBe(true);
  });

  it("une tâche posée se retire, avec son motif, et l étape attend de nouveau son oui", async () => {
    await K.vorbereiten({ kette: KETTE_BAUSTELLENENDE, kontext: KONTEXT });
    await K.freigeben({ ketteId: ID, schritte: ["material_zuruecknehmen"] });
    await K.schrittAusfuehren({ ketteId: ID, schritt: "material_zuruecknehmen" });
    const r = await K.schrittZurueckziehen({ ketteId: ID, schritt: "material_zuruecknehmen", grund: "Material bleibt" });
    expect(r.art).toBe("zurueckgezogen");
    const u = await todoRepository.uebersicht();
    expect(u.todos.some((x) => x.id === ausfuehrungsSchluessel(ID, "material_zuruecknehmen"))).toBe(false);
  });
});
