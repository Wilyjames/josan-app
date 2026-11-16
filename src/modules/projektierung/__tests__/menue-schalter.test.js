// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'INTERRUPTEUR ET DU MENU
//
//  Décision d'intégration : l'entrée de menu et l'écran passent derrière la
//  clé `projektierung:modul`, livrée ÉTEINTE.
//  ① AUS : l'app d'avant, pour tous les profils — aucun menu, aucune route ;
//  ② AN  : l'entrée pour les profils qui écrivent le Wochenplan, eux seuls ;
//  ③ seule une valeur explicite allume ; éteindre rend le menu d'avant ;
//  ④ la coque : remplacements ligne pour ligne, la matrice n'est pas touchée ;
//  ⑤ le groupe et l'entrée parlent les cinq langues.
// ============================================================
import { describe, it, expect, afterEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ALLE_PROFILE, DISPO_ALLOW, DISPO_PLAN_SCHREIBT, ansichtenVon, profileMitAnsicht, startAnsicht } from "../../../lib/roles.js";
import { tt, setActiveLang } from "../../../i18n.js";
import {
  MENUE_EINTRAG, MENUE_GRUPPE, PROJEKTIERUNG_ANSICHT, SCHALTER_KEY, projektierungMenue, projektierungModulAn, projektierungNav,
  schalterAbonnieren, schalterAusKarte, schalterSetzen, schalterWert,
} from "../schalter.js";

const lies = (...teile) => fs.readFileSync(path.resolve(process.cwd(), "src", ...teile), "utf8");
const APP = lies("legacy", "App.jsx");
const ROLES = lies("lib", "roles.js");

/** Le menu peint pour un profil, comme la coque le calcule. */
const NAVG = [["PLANUNG", [["plan", "Wochenplan", "i"]]], ["PROTOKOLL", [["verlauf", "Verlauf", "i"]]]];
function gemalt(profil) {
  const allow = projektierungMenue(ansichtenVon(profil), profil);
  const nav = NAVG.map(([grp, items]) => [grp, items.filter((it) => allow.includes(it[0]))]).filter((g) => g[1].length);
  return { allow, nav: projektierungNav(nav, allow, "icon") };
}
const hatEintrag = (nav) => nav.some(([, items]) => items.some((it) => it[0] === PROJEKTIERUNG_ANSICHT));

afterEach(() => schalterSetzen(false));
afterAll(() => setActiveLang("de"));

describe("① AUS : l'app d'avant, pour tous les profils", () => {
  it("livré éteint, sous la clé convenue", () => {
    expect(projektierungModulAn()).toBe(false);
    expect(SCHALTER_KEY).toBe("projektierung:modul");
  });

  it("chaque profil garde SA ligne de la matrice — le même tableau — et aucune entrée du module", () => {
    expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(13);
    for (const profil of ALLE_PROFILE) {
      const { allow, nav } = gemalt(profil);
      expect(allow, profil).toBe(DISPO_ALLOW[profil]);
      expect(hatEintrag(nav), profil).toBe(false);
      expect(nav.map((g) => g[0]), profil).not.toContain(MENUE_GRUPPE);
    }
  });

  it("le menu peint n'est pas recopié : éteinte, la fonction rend ce qu'elle a reçu", () => {
    const nav = [["PLANUNG", []]];
    expect(projektierungNav(nav, DISPO_ALLOW.master, "icon")).toBe(nav);
    expect(projektierungMenue(undefined, "master")).toBeUndefined();
  });

  it("la vue n'est dans la matrice d'aucun profil, et n'est l'écran d'accueil de personne", () => {
    expect(profileMitAnsicht(PROJEKTIERUNG_ANSICHT)).toEqual([]);
    for (const profil of ALLE_PROFILE) expect(startAnsicht(profil), profil).not.toBe(PROJEKTIERUNG_ANSICHT);
  });
});

describe("② AN : l'entrée pour les bons profils seulement", () => {
  it("les profils qui écrivent le Wochenplan la voient, en dernier groupe de leur menu", () => {
    schalterSetzen(true);
    expect(DISPO_PLAN_SCHREIBT.length).toBeGreaterThan(0);
    for (const profil of DISPO_PLAN_SCHREIBT) {
      const { allow, nav } = gemalt(profil);
      expect(allow, profil).toEqual([...DISPO_ALLOW[profil], PROJEKTIERUNG_ANSICHT]);
      expect(nav.at(-1), profil).toEqual([MENUE_GRUPPE, [[PROJEKTIERUNG_ANSICHT, MENUE_EINTRAG, "icon"]]]);
    }
  });

  it("tous les autres profils gardent leur menu, inchangé — et ce qui n'est pas un profil ne voit rien", () => {
    schalterSetzen(true);
    const andere = ALLE_PROFILE.filter((p) => !DISPO_PLAN_SCHREIBT.includes(p));
    expect(andere.length).toBeGreaterThan(5);
    for (const profil of andere) {
      const { allow, nav } = gemalt(profil);
      expect(allow, profil).toBe(DISPO_ALLOW[profil]);
      expect(hatEintrag(nav), profil).toBe(false);
    }
    expect(gemalt("mitarbeiter").allow).toEqual([]);
    expect(hatEintrag(gemalt("mitarbeiter").nav)).toBe(false);
  });

  it("la matrice n'est jamais modifiée, et le menu allumé est le même tableau d'un rendu à l'autre", () => {
    const avant = JSON.stringify(DISPO_ALLOW);
    schalterSetzen(true);
    expect(gemalt("teamleiter").allow).toBe(gemalt("teamleiter").allow);
    expect(JSON.stringify(DISPO_ALLOW)).toBe(avant);
    expect(ansichtenVon("teamleiter")).toBe(DISPO_ALLOW.teamleiter);
  });
});

describe("③ la clé", () => {
  it("la clé se lit dans la carte read_from : absente = éteint ; \"an\" = allumé ; \"tables\" et true n'allument pas", () => {
    expect(schalterAusKarte({ planung: "tables" })).toBe(false);
    expect(schalterAusKarte({})).toBe(false);
    expect(schalterAusKarte(null)).toBe(false);
    expect(schalterAusKarte({ planung: "kv", [SCHALTER_KEY]: "an" })).toBe(true);
    // "tables" est la valeur des clés de lecture, pas celle d'un interrupteur d'écran.
    expect(schalterAusKarte({ [SCHALTER_KEY]: "tables" })).toBe(false);
    expect(schalterAusKarte({ [SCHALTER_KEY]: true })).toBe(false);
    expect(schalterAusKarte({ [SCHALTER_KEY]: "kv" })).toBe(false);
    for (const v of [undefined, null, false, true, "true", 1, {}, { an: true }, "kv", "tables", "AN", "aus"]) expect(schalterWert(v), JSON.stringify(v)).toBe(false);
    expect(schalterWert("an")).toBe(true);
  });

  it("de la carte au menu : absente → caché, \"an\" → visible, \"tables\" → caché, true → caché", () => {
    const menu = ansichtenVon("teamleiter");
    const sichtbar = (karte) => { schalterSetzen(schalterAusKarte(karte)); return projektierungMenue(menu, "teamleiter").includes(PROJEKTIERUNG_ANSICHT); };
    expect(sichtbar({})).toBe(false);
    expect(sichtbar({ [SCHALTER_KEY]: "an" })).toBe(true);
    expect(sichtbar({ [SCHALTER_KEY]: "tables" })).toBe(false);
    expect(sichtbar({ [SCHALTER_KEY]: true })).toBe(false);
  });

  it("le module lit la carte par son lecteur, et ne lit aucune ligne d'app_config à part", () => {
    const quelle = lies("modules", "projektierung", "schalter.js");
    expect(quelle).toMatch(/leseReadFrom\(\)/);
    expect(quelle).toMatch(/data\/backendFlag\.js/);
    expect(quelle).not.toMatch(/\.from\("app_config"\)/);
    expect(quelle).not.toMatch(/supabase\.js/);
  });

  it("allumer prévient l'écran une fois ; éteindre rend le menu d'avant", () => {
    let n = 0;
    const ab = schalterAbonnieren(() => { n += 1; });
    schalterSetzen(true);
    schalterSetzen(true);
    expect(n).toBe(1);
    expect(hatEintrag(gemalt("master").nav)).toBe(true);
    schalterSetzen(false);
    expect(n).toBe(2);
    expect(gemalt("master").allow).toBe(DISPO_ALLOW.master);
    ab();
    schalterSetzen(true);
    expect(n).toBe(2);
  });
});

describe("④ la coque", () => {
  it("les trois appels et la route sont posés", () => {
    // La session garde sa ligne d'autorité (`const menu=ansichtenVon(wirksam);`,
    // gardée par le banc R06) : le module ne s'ajoute qu'à ce qu'elle REND.
    expect(APP).toContain("const menu=ansichtenVon(wirksam);");
    expect(APP).toContain("drole:wirksam,entzogen:!gueltig,menu:projektierungMenue(menu,wirksam),start,");
    expect(APP).toContain("ansicht:ansicht&&projektierungMenue(menu,wirksam).includes(ansicht)?ansicht:start,");
    expect(APP).toContain("useProjektierungSchalter();const sitzung=dispoSitzung(");
    expect(APP).toContain("const NAV=projektierungNav(NAVG.map(([grp,items])=>[grp,items.filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length),allow,I.doc);");
    expect(APP).toContain('{view==="projektierung"&&<ProjektierungBereich data={data} toast={props.toast} oeffneZiel={oeffneZiel}/>}');
    expect(APP).toContain('faul(()=>import("../modules/projektierung/components/ProjektierungBereich.jsx"))');
  });

  it("loi du LAUF 4 : App.jsx n'a pas gagné une ligne", () => {
    expect(APP.split("\n").length).toBe(22594);
  });

  it("ni la matrice ni le menu statique ne nomment le module", () => {
    expect(ROLES).not.toContain("projektierung");
    expect(APP).not.toMatch(/\["projektierung"\s*,/);
  });
});

describe("⑤ cinq langues", () => {
  it.each(["fr", "en", "tr", "pl", "ro"])("%s : le groupe et l'entrée sont traduits", (sprache) => {
    setActiveLang(sprache);
    expect(tt(MENUE_GRUPPE)).not.toBe(MENUE_GRUPPE);
    expect(tt(MENUE_EINTRAG)).not.toBe(MENUE_EINTRAG);
    setActiveLang("de");
  });
});
