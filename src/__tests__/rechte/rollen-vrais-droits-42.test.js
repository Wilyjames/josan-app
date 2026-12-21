// ============================================================
//  17.11.2026 · ROLLEN-VRAIS-DROITS (train 44, TRAIN-44.txt ; M6 koj1 ; DÉCIDÉ M5 pgpl) — 6 DES 10
//  STELLEN CLASSÉES AU 42 (6d9e6bce9e) : points 2, 3, 4. Le point 1 (roles.js:670 + gfKontrolle.js,
//  4 Stellen) attend la fusion de t44a (P47b) : lot séparé, sur sa tête.
//
//  ① aucune des 6 signatures n'est encore trouvée par scripts/rechte/rollen-inventar.mjs,
//    ni gardée dans rollen-inventar-bestand.json ;
//  ② pour chaque profil, le résultat est IDENTIQUE à celui d'avant (le standard = le rôle
//    d'aujourd'hui) — table non lue, et table lue SANS ces droits ;
//  ③ la table PEUT les donner : une ligne role_permissions pour le droit neuf change la
//    réponse (c'est le « vrai droit »), et la retirer remet le standard.
//  Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { jsStellen, bestandLesen } from "../../../scripts/rechte/rollen-inventar.mjs";
import { setRechteZeilen, setRechteKatalog, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { gfReiterAktiv, gfMenuGruppe, gfNav, GF_NAV_GRUPPE } from "../../modules/koordination/gfKontrolle.js";
import { darfReparaturFreigeben, REPARATUR_FREIGABE_RECHT } from "../../modules/fuhrpark/reparaturFreigabe.js";
import { darfLohnEinstellungen } from "../../modules/lohn/einstellungen/repository.js";
import { darfKuerzungEntscheiden } from "../../modules/lohn/urlaubKuerzung.js";
import { ausnahmeZeugen, AUSNAHME_ZEUGE_RECHT } from "../../modules/kraftstoff/rueckzahlungAusnahme.js";
import { KACHEL_GELD_DOMAENEN } from "../../modules/koordination/logic.js";

const SIGS = [
  "src/modules/fuhrpark/reparaturFreigabe.js#konstante#REPARATUR_FREIGABE_STANDARD = [\"master\", \"chefin\"]#1",
  "src/modules/koordination/logic.js#konstante#KACHEL_GELD_ROLLEN",
  "src/modules/kraftstoff/rueckzahlungAusnahme.js#konstante#AUSNAHME_ZEUGEN = [\"chefin\", \"teamleiter\", \"qm\"]#1",
  "src/modules/lohn/einstellungen/katalog.js#konstante#LOHN_EINSTELLUNGEN_RECHT_STANDARD = [\"master\", \"lohn\"]#1",
  "src/modules/lohn/urlaubKuerzung.js#konstante#STANDARD_ROLLEN = [\"lohn\", \"master\"]#1",
  "src/modules/koordination/components/GfCockpit.jsx#verwendung#KACHEL_GELD_ROLLEN.includes(c.rolle)#1",
];
const DROLEN = Object.keys(DROLE_ZU_ROLLE);
const AN = () => true;
const NAVG = [["PLANUNG", [["plan", "Plan"]]], ["LOHN", [["lohn", "Lohn"]]], ["KOMMUNIKATION", [["chat", "Chat"]]]];
const fremd = [{ rolle: "administrator", permission: "ansicht.cockpit" }, { rolle: "lohn", permission: "ansicht.lohn" }];

const antworten = () => Object.fromEntries(DROLEN.map((d) => [d, {
  reiter: gfReiterAktiv("gfcockpit", d, AN),
  gruppe: gfMenuGruppe(d, "LOHN", [["lohn", "Lohn"]], {}, AN).length,
  nav: gfNav(d, NAVG, {}, AN).map((g) => g[0]).join(","),
  reparatur: darfReparaturFreigeben(d),
  lohnein: darfLohnEinstellungen(d),
  kuerzung: darfKuerzungEntscheiden(d),
  zeuge: ausnahmeZeugen().includes(d),
}]));
const soll = (d) => ({
  reiter: d === "chefin",
  gruppe: d === "chefin" ? 0 : 1,
  nav: d === "chefin" ? `${GF_NAV_GRUPPE},PLANUNG,KOMMUNIKATION` : "PLANUNG,LOHN,KOMMUNIKATION",
  reparatur: ["master", "chefin"].includes(d),
  lohnein: ["master", "lohn"].includes(d),
  kuerzung: ["master", "lohn"].includes(d),
  zeuge: ["chefin", "teamleiter", "qm"].includes(d),
});

afterEach(() => { setRechteZeilen([]); setRechteKatalog([]); });

describe("ROLLEN-VRAIS-DROITS · ① les 6 Stellen ne sont plus des rôles en dur", () => {
  let stellen, bestand;
  beforeAll(() => { stellen = jsStellen(); bestand = bestandLesen(); }, 300000);
  for (const sig of SIGS) {
    it(`absente de l'inventaire et du bestand : ${sig.split("#")[0]}`, () => {
      expect(stellen.filter((s) => s.sig.startsWith(sig)).map((s) => s.sig)).toEqual([]);
      expect((bestand.stellen || []).filter((s) => s.sig.startsWith(sig)).map((s) => s.sig)).toEqual([]);
    });
  }
});

describe("ROLLEN-VRAIS-DROITS · ② comportement par défaut identique", () => {
  it("table non lue : chaque profil reçoit la réponse d'aujourd'hui", () => {
    setRechteZeilen([]);
    expect(antworten()).toEqual(Object.fromEntries(DROLEN.map((d) => [d, soll(d)])));
  });
  it("table lue SANS ces droits : la même réponse (un droit neuf hors catalogue garde le standard)", () => {
    setRechteZeilen(fremd);
    expect(antworten()).toEqual(Object.fromEntries(DROLEN.map((d) => [d, soll(d)])));
  });
  it("les rubriques de tuile « argent » ne changent pas (ce ne sont pas des profils)", () => {
    expect([...KACHEL_GELD_DOMAENEN]).toEqual(["kraftstoff", "fuhrpark", "verwaltung", "lohn", "statistiker"]);
  });
});

describe("ROLLEN-VRAIS-DROITS · ④ le standard de lohn.urlaubkuerzung_entscheiden (M5 ci8p ; modèle lohnein-t1 ⑦)", () => {
  it("le standard de lohn.urlaubkuerzung_entscheiden = lohn + master (18 cas, table non lue et table lue sans le droit)", async () => {
    const profile = [...DROLEN, "", null];
    expect(profile).toHaveLength(18);
    for (const zeilen of [[], fremd]) {
      setRechteZeilen(zeilen);
      expect(profile.filter((r) => darfKuerzungEntscheiden(r)).sort(), `${zeilen.length} lignes`).toEqual(["lohn", "master"]);
    }
    // La liste écrite dans l'appel (urlaubKuerzung.js) est le repli quand le catalogue ne connaît pas le droit :
    // on retire le droit du catalogue (simulé, aucune source touchée) — la même réponse.
    vi.resetModules();
    vi.doMock("../../lib/rechteKatalog.js", async (orig) => {
      const m = await orig();
      return { ...m, standardRollen: (r) => (r === "lohn.urlaubkuerzung_entscheiden" ? null : m.standardRollen(r)) };
    });
    try {
      const speicher = await import("../../lib/rechteSpeicher.js");
      const { darfKuerzungEntscheiden: ohneKatalog } = await import("../../modules/lohn/urlaubKuerzung.js");
      for (const zeilen of [[], fremd]) {
        speicher.setRechteZeilen(zeilen);
        expect(profile.filter((r) => ohneKatalog(r)).sort(), `repli, ${zeilen.length} lignes`).toEqual(["lohn", "master"]);
      }
      speicher.setRechteZeilen([]);
    } finally { vi.doUnmock("../../lib/rechteKatalog.js"); vi.resetModules(); }
  });
});

describe("ROLLEN-VRAIS-DROITS · ③ la table peut donner le droit", () => {
  it("témoin de la Tank-Ausnahme : la table choisit les destinataires", () => {
    setRechteZeilen([...fremd, { rolle: "fuhrpark", permission: AUSNAHME_ZEUGE_RECHT }]);
    expect(ausnahmeZeugen()).toEqual(["fuhrpark"]);
  });
  it("Reparatur : le droit existant sonder.reparatur_freigeben décide (inchangé)", () => {
    setRechteZeilen([...fremd, { rolle: "fuhrpark", permission: REPARATUR_FREIGABE_RECHT }]);
    expect(darfReparaturFreigeben("fuhrpark")).toBe(true);
    expect(darfReparaturFreigeben("chefin")).toBe(false);
  });
});
