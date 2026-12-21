// fzteam (hm72/bju8, option A) — banc hôte (M2.u-app3-a). DONNÉES INVENTÉES.
// Rouge sans le montage, vert avec. AUS = l'app d'aujourd'hui à l'identique.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DISPO_ALLOW, ansichtenVon, setRollenSchalter, FZ_TEAM_SICHT } from "../../lib/roles.js";
import { teamDerWoche } from "../../modules/fuhrpark/teamDerWoche.js";

const src = (p) => readFileSync(resolve(__dirname, "../..", p), "utf8");
const lignes = (p) => src(p).split("\n").length - 1;
const PROFILE = Object.keys(DISPO_ALLOW);
afterEach(() => setRollenSchalter(null));

describe("fzteam · le droit et le menu", () => {
  it("le nom de l'interrupteur est celui de la fiche", () => {
    expect(FZ_TEAM_SICHT).toBe("fuhrpark:team_sicht");
    expect(src("../docs/schalter/fuhrpark-team-sicht.md")).toContain('read_from["fuhrpark:team_sicht"]');
  });
  it("le Teamleiter, et lui seul, porte fzteam (PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) ; son atterrissage ne bouge pas", () => {
    expect(PROFILE.filter((r) => DISPO_ALLOW[r].includes("fzteam"))).toEqual(["teamleiter"]);
    expect(DISPO_ALLOW.teamleiter[0]).toBe("unterkunft");
    expect(DISPO_ALLOW.teamleiter.at(-1)).toBe("fzteam");
  });
  it("la migration du catalogue existe, ne donne que le MENU (ansicht.fzteam) au Teamleiter, et n'ouvre aucune donnée", () => {
    const sql = src("../supabase/migrations/20261113432730_m2_fzteam_ansicht.sql").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).toContain("('ansicht.fzteam', 'ansicht', 'Fuhrpark'");
    expect(sql).toContain("('teamleiter', 'ansicht.fzteam')");
    expect(sql).not.toMatch(/fuhrpark\.(daten_lesen|select|write)|schreiben\.fuhrpark|ansicht_rechte|delete\s+from/i);
  });
  it("AUS (rien de lu, ou autre valeur que « ein ») : aucun profil n'a fzteam au menu", () => {
    for (const k of [null, () => ({}), () => ({ [FZ_TEAM_SICHT]: "an" }), () => { throw new Error("hors ligne"); }]) {
      setRollenSchalter(k);
      for (const r of PROFILE) expect(ansichtenVon(r), r).not.toContain("fzteam");
    }
  });
  it("EIN : le Teamleiter, et lui seul, voit fzteam ; les autres vues ne bougent pas", () => {
    setRollenSchalter(null);
    const aus = Object.fromEntries(PROFILE.map((r) => [r, ansichtenVon(r)]));
    setRollenSchalter(() => ({ [FZ_TEAM_SICHT]: "ein" }));
    for (const r of PROFILE) {
      const ein = ansichtenVon(r);
      if (r === "teamleiter") expect(ein).toEqual([...aus[r], "fzteam"]);   // AUS : tout sauf fzteam ; EIN : fzteam en dernier
      else expect(ein, r).toEqual(aus[r]);
    }
  });
});

describe("fzteam · le montage dans App (remplacements seuls)", () => {
  const app = src("legacy/App.jsx");
  it("App 22520, roles 1901 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(lignes("lib/roles.js")).toBe(1901);
  });
  it("import à la demande et route view==='fzteam' (lecture seule : ni toast ni écriture passés)", () => {
    expect(app).toContain('const FuhrparkBereich=faul(()=>import("../modules/fuhrpark/components/FuhrparkBereich.jsx"));');   // 13.11 : fzteam voyage dans le chunk FuhrparkBereich (borne sw.js 140)
    expect(src("modules/fuhrpark/components/FuhrparkBereich.jsx")).toContain('p.view === "fzteam" ? <TeamFahrzeugeAnsicht data={p.data} account={p.account}/>');
    expect(app).toContain('{view==="fzteam"&&<FuhrparkBereich view="fzteam" data={data} account={props.account}/>}');
  });
  it("l'écran ne lit que le Fuhrpark (aucune action d'écriture appelée)", () => {
    const a = src("modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx");
    expect(a).toMatch(/useFuhrpark\(\)/);
    expect(a).not.toMatch(/fp\.(?!fahrzeuge|protokolle|fuehrerscheine)[a-zA-Z]+\(/);
  });
});

// Semaine du lundi 09.11.2026 ; T1 = le Teamleiter.
const p = (gemeldet, maId) => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "SA", gemeldet, maId })) });
const bloc = (titel, pers) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-16:00" })), pers });
const WOCHE = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [
  bloc("BST-A", [p("P-Bank-Tom", "T1"), p("P-Bank-Ali", "M1"), p("P-Bank-Bea", "M2")]),
  bloc("BST-B", [p("P-Bank-Cem", "M3")]),
  bloc("", [p("P-Bank-Tom", "T1"), p("P-Bank-Dan", "")]),
  bloc("", [p("P-Bank-Eva", "M5")]),
] };
const JETZT = new Date("2026-11-12T10:00:00Z");

describe("fzteam · teamDerWoche (option A)", () => {
  it("les personnes des blocs où le Teamleiter est planifié, sans lui, sans doublon", () => {
    const t = teamDerWoche({ weeks: [WOCHE], ich: { id: "T1", name: "P-Bank-Tom" }, jetzt: JETZT });
    expect(t.map((x) => x.name)).toEqual(["P-Bank-Ali", "P-Bank-Bea", "P-Bank-Dan"]);
    expect(t.find((x) => x.name === "P-Bank-Dan").id).toBeNull();
  });
  it("deux blocs sans titre ne se confondent pas (Eva n'est pas dans l'équipe)", () => {
    const t = teamDerWoche({ weeks: [WOCHE], ich: { id: "T1", name: "P-Bank-Tom" }, jetzt: JETZT });
    expect(t.some((x) => x.name === "P-Bank-Eva")).toBe(false);
  });
  it("par le nom quand la semaine ne porte pas d'identifiant", () => {
    const t = teamDerWoche({ weeks: [WOCHE], ich: { name: "P-Bank-Cem" }, jetzt: JETZT });
    expect(t).toEqual([]);   // Cem est seul sur BST-B
  });
  it("rien n'est inventé : pas de semaine, pas de fiche, pas planifié → []", () => {
    expect(teamDerWoche({ weeks: [WOCHE], ich: null, jetzt: JETZT })).toEqual([]);
    expect(teamDerWoche({ weeks: [WOCHE], ich: { id: "X9", name: "P-Bank-Nie" }, jetzt: JETZT })).toEqual([]);
    expect(teamDerWoche({ weeks: [WOCHE], ich: { id: "T1" }, jetzt: new Date("2026-12-01T10:00:00Z") })).toEqual([]);
  });
});
