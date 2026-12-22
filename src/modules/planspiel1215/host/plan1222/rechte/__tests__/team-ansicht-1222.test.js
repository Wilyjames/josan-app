// AU-8.9 (22.12.2026) : la vue d'équipe masque Baustellen, noms et motifs, garde la conséquence, et rend chaque texte à la fin. INVENTÉ.
import { describe, it, expect, afterEach, vi } from "vitest";
vi.mock("../../../../../../supabase.js", () => ({ supabase: null }));
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { lesejournalNotieren, _lesejournalLeeren, lesejournalStand } from "../../../../../../lib/lesejournal1222.js";
import { empreinte } from "../../../../../../lib/navigation/adresse.js";
import * as PIED from "../../../pied1221/teamAnsicht.js";
import { maskeBauen } from "../teamMaske1222.js";
import { stadtEintrag, stadtNotieren } from "../stadtJournal1222.js";

const QUELLE = { personen: ["Linus Tannreich", "Mara Vogel-Stein", "Ole Krug"], baustellen: ["BS Nordkai 12, Musterhafen", "Halle - Ostring"], kunden: ["Hafenbau Muster GmbH"] };
afterEach(() => { schalterLeserSetzen(null); _lesejournalLeeren(); });

describe("le masque", () => {
  const M = maskeBauen(QUELLE);
  it("noms entiers, retournés, seuls, au génitif, coupés : le même numéro ; la conséquence reste", () => {
    const eins = M.text("Linus Tannreich fehlt, 8 Stunden offen am BS Nordkai 12, Musterhafen");
    expect(eins).toBe("Person 1 fehlt, 8 Stunden offen am Baustelle 1");
    for (const s of ["Tannreich, Linus", "L. Tannreich", "Linus T.", "Tannreich", "Linus", "Tannreichs", "Tannr…"]) expect(M.text(s), s).toMatch(/^Person 1$/);
    expect(M.text("Nordkai 12")).toBe("Baustelle 1"); expect(M.text("Musterhafen")).toBe("Baustelle 1");
    expect(M.text("Hafenbau Muster GmbH")).toMatch(/^Baustelle \d$/);
  });
  it("un motif devient « abwesend » ; les mots de tous les jours restent", () => {
    expect(M.text("krank bis Freitag")).toBe("abwesend bis Freitag"); expect(M.text("Krankmeldung liegt vor")).toBe("Abwesenheit liegt vor"); expect(M.text("Urlaub")).toBe("Abwesenheit"); expect(M.text("Urlaubsänderung")).toBe("Abwesenheitsänderung"); expect(M.text("Urlaubstage")).toBe("Abwesenheitstage");
    expect(M.text("Schicht in der Halle, 2 Plätze leer")).toBe("Schicht in der Halle, 2 Plätze leer"); expect(M.text("Krugdeckel")).toBe("Krugdeckel");
  });
  it("noms dévoilés à la demande, motifs jamais", () => {
    expect(M.text("Ole Krug krank, Halle - Ostring", { namen: false, orte: true })).toMatch(/^Ole Krug abwesend, Baustelle \d$/);
    expect(M.text("Ole Krug krank, Halle - Ostring", { namen: false, orte: false })).toBe("Ole Krug abwesend, Halle - Ostring");
  });
});

describe("la porte", () => {
  it("clé AUS : rien ; AN : aucun lieu, seulement la barre", () => { schalterLeserSetzen(() => ({})); expect(PIED.an()).toBe(false); schalterLeserSetzen(() => ({ [PIED.TEAM_SCHALTER]: "an" })); expect(PIED.an()).toBe(true); expect(PIED.passt("prof.chefin")).toBe(null); });
});

describe("le journal : un bâtiment sensible ouvert dans la ville", () => {
  it("l'écran d'origine, l'empreinte d'une personne, jamais un refus", () => {
    expect(stadtEintrag({ art: "innen", domaene: "finanzen" })).toEqual({ ansicht: "finanzen", art: null, objekt: null });
    expect(stadtEintrag({ art: "innen", domaene: "profil", ziel: "chefin" }).ansicht).toBe("finanzen");
    expect(stadtEintrag({ art: "innen", domaene: "mitarbeiter", ziel: "m1" })).toEqual({ ansicht: "stamm", art: "person", objekt: empreinte("m1") });
    for (const r of [null, { art: "verweigert", domaene: "finanzen" }, { art: "innen", domaene: "material" }, { art: "innen", domaene: "mitarbeiter", ziel: null }]) expect(stadtEintrag(r)).toBe(null);
  });
  it("AUS : rien n'attend ; AN : une ligne par quart d'heure ; le résultat passe tel quel", () => {
    const r = { art: "innen", domaene: "finanzen" }; schalterLeserSetzen(() => ({})); expect(stadtNotieren(r)).toBe(r); expect(lesejournalStand().wartend).toBe(0);
    schalterLeserSetzen(() => ({ "concept:v2_lesejournal_1222": "an" })); stadtNotieren(r); stadtNotieren(r); expect(lesejournalStand().wartend).toBe(1); expect(lesejournalNotieren(null)).toBe(null);
  });
});
