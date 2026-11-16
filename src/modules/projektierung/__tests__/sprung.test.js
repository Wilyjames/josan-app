// ============================================================
//  PROJEKTIERUNG · BANC DU SAUT (sprung.js). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  SPRUNG_ANSICHT, SPRUNG_FRIST_MS, _sprungLeeren, springen, sprungAbonnieren, sprungAnfordern, sprungAnsehen,
  sprungAusMeldung, sprungEintrag, sprungNehmen, sprungZiel, projektierungTitel,
} from "../sprung.js";
import { MENUE_EINTRAG, PROJEKTIERUNG_ANSICHT, SCHALTER_KEY } from "../schalter.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

beforeEach(() => _sprungLeeren());

describe("la cible", () => {
  it("la vue est celle de l'interrupteur", () => { expect(SPRUNG_ANSICHT).toBe(PROJEKTIERUNG_ANSICHT); });
  it("se met en forme, et ce qui ne désigne rien n'est pas une cible", () => {
    expect(sprungZiel({ nummer: " xx9-26-00001 ", id: "d-1" })).toEqual({ id: "d-1", nummer: "XX9-26-00001" });
    expect(sprungZiel({ nummer: "4711" })).toBeNull();
    expect(sprungZiel({ nummer: "4711", id: "d-1" })).toEqual({ id: "d-1", nummer: null });
    expect(sprungZiel(null)).toBeNull();
    expect(sprungZiel({})).toBeNull();
  });
});

describe("déposer, regarder, prendre", () => {
  it("une cible se prend une fois", () => {
    expect(sprungAnfordern({ nummer: "XX9-26-00001" }, { zeit: 1000 })).toEqual({ id: null, nummer: "XX9-26-00001" });
    expect(sprungAnsehen({ jetzt: 1500 })).toEqual({ id: null, nummer: "XX9-26-00001" });
    expect(sprungNehmen({ jetzt: 2000 })).toEqual({ id: null, nummer: "XX9-26-00001" });
    expect(sprungNehmen({ jetzt: 2000 })).toBeNull();
  });
  it("une cible vide n'efface pas celle qui attend", () => {
    sprungAnfordern({ id: "d-1" }, { zeit: 0 });
    expect(sprungAnfordern({}, { zeit: 1 })).toBeNull();
    expect(sprungAnsehen({ jetzt: 2 })).toEqual({ id: "d-1", nummer: null });
  });
  it("une cible que personne n'a prise est oubliée après le délai", () => {
    sprungAnfordern({ id: "d-1" }, { zeit: 0 });
    expect(sprungAnsehen({ jetzt: SPRUNG_FRIST_MS })).not.toBeNull();
    expect(sprungNehmen({ jetzt: SPRUNG_FRIST_MS + 1 })).toBeNull();
  });
  it("les abonnés sont prévenus, un abonné en panne ne retient pas les autres, et l'on se désabonne", () => {
    const vus = [];
    sprungAbonnieren(() => { throw new Error("panne"); });
    const ab = sprungAbonnieren((z) => vus.push(z));
    sprungAnfordern({ nummer: "XX9-26-00002", id: "d-2" });
    ab();
    sprungAnfordern({ id: "d-3" });
    expect(vus).toEqual([{ id: "d-2", nummer: "XX9-26-00002" }]);
  });
});

describe("la ligne d'index à ouvrir", () => {
  const liste = [
    { id: "a", nummer: "XX9-26-00001", geaendert: "2026-03-01T10:00:00.000Z" },
    { id: "b", nummer: "XX9-26-00001", geaendert: "2026-03-05T10:00:00.000Z" },
    { id: "c", nummer: "XX9-26-00002", geaendert: "2026-03-02T10:00:00.000Z" },
  ];
  it("par son id ; sinon le dossier le plus récent du numéro ; sinon rien", () => {
    expect(sprungEintrag({ id: "a", nummer: "XX9-26-00002" }, liste).id).toBe("a");
    expect(sprungEintrag({ nummer: "xx9-26-00001" }, liste).id).toBe("b");
    expect(sprungEintrag({ id: "weg", nummer: "XX9-26-00002" }, liste).id).toBe("c");
    expect(sprungEintrag({ nummer: "XX9-26-00009" }, liste)).toBeNull();
    expect(sprungEintrag(null, liste)).toBeNull();
    expect(sprungEintrag({ id: "a" }, null)).toBeNull();
  });
});

describe("le saut par la porte de la coque", () => {
  it("ouvre la vue du module et laisse la cible à l'écran", () => {
    const rufe = [];
    expect(springen({ nummer: "XX9-26-00001" }, (z) => { rufe.push(z); })).toBe(true);
    expect(rufe).toEqual([{ view: "projektierung" }]);
    expect(sprungNehmen()).toEqual({ id: null, nummer: "XX9-26-00001" });
  });
  it("la coque refuse (false) ou tombe : la cible est retirée", () => {
    expect(springen({ id: "d-1" }, () => false)).toBe(false);
    expect(sprungAnsehen()).toBeNull();
    expect(springen({ id: "d-1" }, () => { throw new Error("x"); })).toBe(false);
    expect(sprungAnsehen()).toBeNull();
    expect(springen({ id: "d-1" }, null)).toBe(false);
  });
});

describe("la cible d'un clic de cloche (prêt, pas posé)", () => {
  const n = { typ: "projektierung_erinnerung", ziel: { view: "plan", weekTag: "09.03-15.03.26", bi: 0, nummer: "XX9-26-00001", dossierId: "d-1" } };
  const sicher = { view: "plan", weekTag: "09.03-15.03.26", bi: 0 };
  it("vue permise : le clic va au dossier", () => {
    expect(sprungAusMeldung(n, sicher, true)).toEqual({ view: "projektierung" });
    expect(sprungNehmen()).toEqual({ id: "d-1", nummer: "XX9-26-00001" });
  });
  it("vue non permise, ou une autre cloche : la cible de repli, telle quelle, et rien n'est déposé", () => {
    expect(sprungAusMeldung(n, sicher, false)).toBe(sicher);
    expect(sprungAusMeldung({ typ: "lv_alarm", ziel: { view: "projekte" } }, sicher, true)).toBe(sicher);
    expect(sprungAusMeldung(null, null, true)).toBeNull();
    expect(sprungAnsehen()).toBeNull();
  });
});

describe("le titre de la barre du haut (App.jsx, `label`)", () => {
  it("clé éteinte : vide, comme avant, pour toute vue", () => {
    _readFromFuerBank(null);
    expect(projektierungTitel("projektierung")).toBe("");
    expect(projektierungTitel("plan")).toBe("");
  });
  it("clé allumée : le mot du menu pour la vue du module, et rien pour les autres vues", () => {
    _readFromFuerBank({ [SCHALTER_KEY]: "an" });
    try {
      expect(projektierungTitel("projektierung")).toBe(MENUE_EINTRAG);
      expect(projektierungTitel("plan")).toBe("");
      expect(projektierungTitel(undefined)).toBe("");
    } finally { _readFromFuerBank(null); }
  });
});
