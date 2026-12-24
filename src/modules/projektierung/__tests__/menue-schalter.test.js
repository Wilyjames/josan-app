// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'INTERRUPTEUR ET DU MENU
//
//  Décision d'intégration : l'entrée de menu et l'écran passent derrière la
//  clé `projektierung:modul` de la carte `read_from`, livrée ÉTEINTE.
//  ① AUS : l'app d'avant, pour tous les profils — aucun menu, aucune route ;
//  ② AN  : l'entrée pour les profils qui écrivent le Wochenplan, eux seuls ;
//  ③ seule la valeur "an" allume ; retirer la clé rend le menu d'avant ;
//  ④ la coque : remplacements ligne pour ligne, la matrice n'est pas touchée ;
//  ⑤ la session de la coque, telle qu'elle tourne, éteinte puis allumée.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ALLE_PROFILE, DISPO_ALLOW, DISPO_PLAN_SCHREIBT, ansichtenVon, profileMitAnsicht, setSchreibRechteAktuell, startAnsicht } from "../../../lib/roles.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import {
  MENUE_EINTRAG, MENUE_GRUPPE, PROJEKTIERUNG_ANSICHT, SCHALTER_KEY, projektierungDarf, projektierungMenue, projektierungModulAn, projektierungNav, projektierungEinreihen,
} from "../schalter.js";

const lies = (...teile) => fs.readFileSync(path.resolve(process.cwd(), "src", ...teile), "utf8");
const APP = lies("legacy", "App.jsx");
const ROLES = lies("lib", "roles.js");

/** La carte `read_from` que le navigateur a lue. */
const karte = (k) => _readFromFuerBank(k);
const AN = { planung: "tables", [SCHALTER_KEY]: "an" };

/** Le menu peint pour un profil, comme la coque le calcule. */
const NAVG = [["PLANUNG", [["plan", "Wochenplan", "i"]]], ["PROTOKOLL", [["verlauf", "Verlauf", "i"]]], ["TEAM", [["konto", "Mein Konto", "i"]]]];
function gemalt(profil) {
  const allow = projektierungMenue(ansichtenVon(profil), profil);
  const nav = NAVG.map(([grp, items]) => [grp, items.filter((it) => allow.includes(it[0]))]).filter((g) => g[1].length);
  return { allow, nav: projektierungNav(nav, allow, "icon") };
}
const hatEintrag = (nav) => nav.some(([, items]) => items.some((it) => it[0] === PROJEKTIERUNG_ANSICHT));

afterEach(() => { karte(null); setSchreibRechteAktuell(null); });

describe("① AUS : l'app d'avant, pour tous les profils", () => {
  it("livré éteint, sous la clé convenue", () => {
    expect(projektierungModulAn()).toBe(false);
    expect(SCHALTER_KEY).toBe("projektierung:modul");
  });

  it.each([["sans carte", null], ["carte vide", {}], ["carte d'une équipe en tables, sans la clé", { planung: "tables", projekte: "tables" }]])(
    "%s : chaque profil garde SON menu, et aucune entrée du module", (_nom, k) => {
      karte(k);
      expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(13);
      for (const profil of ALLE_PROFILE) {
        const { allow, nav } = gemalt(profil);
        expect(allow, profil).toEqual(ansichtenVon(profil));
        expect(allow, profil).not.toContain(PROJEKTIERUNG_ANSICHT);
        expect(hatEintrag(nav), profil).toBe(false);
        expect(nav.map((g) => g[0]), profil).not.toContain(MENUE_GRUPPE);
      }
    });

  it("éteinte, les deux fonctions rendent ce qu'elles ont reçu, sans le recopier", () => {
    const menu = ansichtenVon("master");
    expect(projektierungMenue(menu, "master")).toBe(menu);
    const nav = [["PLANUNG", []]];
    expect(projektierungNav(nav, menu, "icon")).toBe(nav);
    expect(projektierungMenue(undefined, "master")).toBeUndefined();
  });

  it("allumée, le groupe se range juste avant « Mein Konto », qui reste le dernier point du menu", () => {
    karte(AN);
    const { nav } = gemalt("master");
    const namen = nav.map((g) => g[0]);
    expect(namen.indexOf(MENUE_GRUPPE)).toBe(namen.length - 2);
    expect(nav[nav.length - 1][1][0][0]).toBe("konto");
    // la fonction directe range de la même façon ; sans « Mein Konto », le groupe vient en dernier
    const direkt = projektierungNav([["PLANUNG", [["plan", "Wochenplan", "i"]]], ["TEAM", [["konto", "Mein Konto", "i"]]]], ["plan", "konto", PROJEKTIERUNG_ANSICHT], "icon");
    expect(direkt.map((g) => g[0])).toEqual(["PLANUNG", MENUE_GRUPPE, "TEAM"]);
    const ohne = [["PLANUNG", [["plan", "Wochenplan", "i"]]]];
    expect(projektierungNav(ohne, ["plan", PROJEKTIERUNG_ANSICHT], "icon").map((g) => g[0])).toEqual(["PLANUNG", MENUE_GRUPPE]);
    expect(ohne.flatMap(projektierungEinreihen(["plan", PROJEKTIERUNG_ANSICHT], "icon")).map((g) => g[0])).toEqual(["PLANUNG", MENUE_GRUPPE]);
  });

  it("la vue n'est dans la matrice d'aucun profil, et n'est l'écran d'accueil de personne", () => {
    expect(profileMitAnsicht(PROJEKTIERUNG_ANSICHT)).toEqual([]);
    for (const profil of ALLE_PROFILE) {
      expect(DISPO_ALLOW[profil], profil).not.toContain(PROJEKTIERUNG_ANSICHT);
      expect(startAnsicht(profil), profil).not.toBe(PROJEKTIERUNG_ANSICHT);
    }
  });
});

describe("② AN : l'entrée pour les bons profils seulement", () => {
  it("les profils qui écrivent le Wochenplan la voient, juste avant « Mein Konto »", () => {
    karte(AN);
    expect(projektierungModulAn()).toBe(true);
    expect(DISPO_PLAN_SCHREIBT.length).toBeGreaterThan(0);
    for (const profil of DISPO_PLAN_SCHREIBT) {
      const { allow, nav } = gemalt(profil);
      expect(allow, profil).toEqual([...ansichtenVon(profil), PROJEKTIERUNG_ANSICHT]);
      expect(nav.at(-2), profil).toEqual([MENUE_GRUPPE, [[PROJEKTIERUNG_ANSICHT, MENUE_EINTRAG, "icon"]]]);
      expect(nav.at(-1)[0], profil).toBe("TEAM");
    }
  });

  it("tous les autres profils gardent leur menu, inchangé — et ce qui n'est pas un profil ne voit rien", () => {
    karte(AN);
    const andere = ALLE_PROFILE.filter((p) => !DISPO_PLAN_SCHREIBT.includes(p));
    expect(andere.length).toBeGreaterThan(5);
    for (const profil of andere) {
      const { allow, nav } = gemalt(profil);
      expect(projektierungDarf(profil), profil).toBe(false);
      expect(allow, profil).toEqual(ansichtenVon(profil));
      expect(hatEintrag(nav), profil).toBe(false);
    }
    expect(gemalt("mitarbeiter").allow).toEqual([]);
    expect(hatEintrag(gemalt("mitarbeiter").nav)).toBe(false);
  });

  it("le droit suit la surcharge des Stammdaten : un profil qui reçoit l'écriture du plan voit le module, un profil qui la perd ne le voit plus", () => {
    karte(AN);
    const autre = ALLE_PROFILE.find((p) => !DISPO_PLAN_SCHREIBT.includes(p) && ansichtenVon(p).length > 0);
    expect(hatEintrag(gemalt(autre).nav)).toBe(false);
    setSchreibRechteAktuell({ plan: ["master", autre] });
    expect(hatEintrag(gemalt(autre).nav)).toBe(true);
    const perdant = DISPO_PLAN_SCHREIBT.find((p) => p !== "master");
    expect(hatEintrag(gemalt(perdant).nav)).toBe(false);
    expect(hatEintrag(gemalt("master").nav)).toBe(true);
  });

  it("la matrice n'est jamais modifiée, ni le menu reçu", () => {
    const avant = JSON.stringify(DISPO_ALLOW);
    karte(AN);
    const menu = ansichtenVon("master");
    const copie = [...menu];
    const mit = projektierungMenue(menu, "master");
    expect(mit).not.toBe(menu);
    expect(menu).toEqual(copie);
    expect(projektierungMenue(mit, "master")).toBe(mit);
    expect(JSON.stringify(DISPO_ALLOW)).toBe(avant);
  });
});

describe("③ la clé", () => {
  it("de la carte au menu : absente → caché ; \"an\" → visible ; \"tables\", true et le reste → caché", () => {
    const sichtbar = (k) => { karte(k); return hatEintrag(gemalt("master").nav); };
    expect(sichtbar({})).toBe(false);
    expect(sichtbar({ [SCHALTER_KEY]: "an" })).toBe(true);
    // "tables" est la valeur des clés de lecture, pas celle d'un interrupteur d'écran.
    for (const v of ["tables", true, "true", 1, "kv", "dual", "AN", "ein", "aus", null, {}, { an: true }]) expect(sichtbar({ [SCHALTER_KEY]: v }), JSON.stringify(v)).toBe(false);
    expect(sichtbar({ "projektierung": "an", "projektierung:modul ": "an" })).toBe(false);
  });

  it("retirer la clé rend le menu d'avant", () => {
    karte(AN);
    expect(hatEintrag(gemalt("master").nav)).toBe(true);
    karte({ planung: "tables" });
    expect(gemalt("master").allow).toEqual(ansichtenVon("master"));
    expect(hatEintrag(gemalt("master").nav)).toBe(false);
  });

  it("le module lit la carte par le lecteur de la maison, et ne fait aucune requête à lui", () => {
    const quelle = lies("modules", "projektierung", "schalter.js");
    expect(quelle).toMatch(/schalterAn\(SCHALTER_KEY\)/);
    expect(quelle).toMatch(/data\/backendFlag\.js/);
    expect(quelle).not.toMatch(/app_config"\)|supabase\.js|leseReadFrom|window\.storage|fetch\(/);
  });
});

describe("④ la coque", () => {
  it("les appels et la route sont posés, et les lignes d'autorité de la session restent mot pour mot", () => {
    // La session garde ses lignes (`const menu=ansichtenVon(wirksam);`, et les
    // deux lignes qui rendent `menu` et `ansicht`, citées par d'autres bancs) :
    // le module ne s'ajoute qu'à ce qu'elle REND.
    expect(APP).toContain("const menu=ansichtenVon(wirksam);");
    expect(APP).toContain("    drole:wirksam,entzogen:!gueltig,menu,start,\n");
    expect(APP).toContain("    ansicht:ansicht&&menu.includes(ansicht)?ansicht:start,\n");
    expect(APP).toContain("  return((menu)=>({");
    expect(APP).toContain("  }))(projektierungMenue(menu,wirksam));\n");
    expect(APP).toContain("useProjektierungSchalter();const sitzung=dispoSitzung(");
    expect(APP).toContain("const NAV=NAVG.map(([grp,items])=>[grp,gfMenuGruppe(drole,grp,(");
    // Le menu de la maison reste écrit tel que l'épingle de fzteam-navg l'exige (dernier filtre = allow) ;
    // le groupe du module s'y ajoute APRÈS, par projektierungNav, qui relit elle-même `allow`.
    expect(APP).toContain("  const NAV=projektierungNav((()=>{  const NAV=NAVG.map(([grp,items])=>[grp,gfMenuGruppe(drole,grp,(");
    expect(APP).toContain(".filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);return NAV;})(),allow,I.doc);");
    expect(APP).toContain('{view==="projektierung"&&<ProjektierungBereich data={data} toast={props.toast} oeffneZiel={oeffneZiel} drole={drole} akteur={unterzeichnerName(props.account?.email,props.dispoProfiles)} updateWeek={props.updateWeek} wocheFertig={props.wocheFertig} qualis={props.qualis} verf={props.verf} antraege={props.antraege}/>}<ProjektierungAnschluss weeks={data.weeks} drole={drole} oeffneZiel={oeffneZiel} qualis={props.qualis}/>');
    // Les liens (16.11.2026, agent « liens ») : le raccord invisible, la puce de la Schicht, le titre de la barre du haut.
    expect(APP).toContain('import{ProjektierungAnschluss}from"../modules/projektierung/components/SchichtProjektierung.jsx";import{projektierungTitel}from"../modules/projektierung/sprung.js";');
    expect(APP).toContain('const label=NAVG.flatMap(g=>g[1]).find(n=>n[0]===view)?.[1]||projektierungTitel(view);');
    expect(APP).toContain('faul(()=>import("../modules/projektierung/components/ProjektierungBereich.jsx"))');
    // Baustein 1 (17.11.2026, jeton M6) : le verdict du Sicherungsplan sur le Kasten, derrière sa propre clé (éteinte).
    expect(APP).toContain('import{projektierungTitel}from"../modules/projektierung/sprung.js";import KastenSipla from"../modules/projektierung/components/KastenSipla.jsx";');
    expect(APP).toContain('onClick={()=>teamVomVortag(bi,d)}>👥 {tt("Team vom Vortag")}</button>}<KastenSipla weekTag={week.tag} bi={bi} d={d}/>');
    expect(APP.split("KastenSipla").length - 1).toBe(3);   // le nom importé, son fichier, l'élément
  });

  it("le module n'est nommé dans la coque que sur ces lignes-là", () => {
    expect(APP.split("\n").filter((z) => /rojektierung/.test(z)).length).toBe(7);
  });

  it("ni la matrice ni le menu statique ne nomment le module", () => {
    expect(ROLES).not.toContain("projektierung");
    expect(APP).not.toMatch(/\["projektierung"\s*,/);
  });
});

describe("⑤ la session de la coque, telle qu'elle tourne", () => {
  /** La coque se charge hors navigateur : les globales qu'elle touche à l'import, comme les autres bancs. */
  async function coque() {
    karte(null);   // la carte est tenue par le banc : aucune lecture réseau ne part
    globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
    globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
    globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
    globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
    return import("../../../legacy/App.jsx");
  }

  it("AUS : la session de chaque profil est celle d'avant, et l'écran du module retombe sur l'accueil", async () => {
    const { dispoSitzung } = await coque();
    for (const profil of ALLE_PROFILE) {
      const s = dispoSitzung({ drole: profil, ansicht: PROJEKTIERUNG_ANSICHT });
      expect(s.menu, profil).toEqual(ansichtenVon(profil));
      expect(s.ansicht, profil).toBe(startAnsicht(profil));
      expect(s.start, profil).toBe(startAnsicht(profil));
    }
  }, 120000);

  it("AN : l'écran s'ouvre pour qui écrit le Wochenplan, et pour personne d'autre ; un profil retiré le perd dans le même rendu", async () => {
    const { dispoSitzung } = await coque();
    karte(AN);
    for (const profil of ALLE_PROFILE) {
      const s = dispoSitzung({ drole: profil, ansicht: PROJEKTIERUNG_ANSICHT });
      const darf = DISPO_PLAN_SCHREIBT.includes(profil);
      expect(s.ansicht === PROJEKTIERUNG_ANSICHT, profil).toBe(darf);
      expect(s.menu.includes(PROJEKTIERUNG_ANSICHT), profil).toBe(darf);
      expect(s.start, profil).toBe(startAnsicht(profil));
    }
    const autre = ALLE_PROFILE.find((p) => !DISPO_PLAN_SCHREIBT.includes(p));
    const retire = dispoSitzung({ drole: "master", droleList: [autre], ansicht: PROJEKTIERUNG_ANSICHT });
    expect(retire.entzogen).toBe(true);
    expect(retire.ansicht).not.toBe(PROJEKTIERUNG_ANSICHT);
  }, 120000);
});
