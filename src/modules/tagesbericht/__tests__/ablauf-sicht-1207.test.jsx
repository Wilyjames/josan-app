// ============================================================
//  M3-AS (07.12) — « ABLAUF-SICHT » CÔTÉ ÉCRAN (clé client tagesbericht:ablauf_sicht_1207, AUS par défaut).
//  Les ruptures communes des six audits de circuits, côté écran :
//   ① comptes à plusieurs profils : l'écran transmet TOUS les profils du compte (drole + droles), pas le seul courant ;
//   ② « Meine Ablauf-Schritte » aussi dans « Meine Aufgaben » quand le profil courant n'est pas le principal ;
//   ③ l'Anlass de la chaîne dans la tâche (beschreibung) et dans « Meine Ablauf-Schritte » ;
//   ④ une ligne « Wo? » (TEXTE, jamais un lien — P5) par étape ; fonction inconnue (ou paie) → rien.
//  Clé AUS : la base aedde2f694 à l'octet (les batteries des lots 1 et 2 restent vertes à côté).
//  Données inventées (ids « u-… », aucun nom réel, aucune donnée de paie). Pas de DOM : react-dom/server.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../todo/repository.js", () => ({ todoRepository: { uebersicht: async () => ({ todos: [] }), todoSpeichern: async (t) => t } }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KETTE, MODELL_P, F, T_PERSON, T_PROFIL } from "./_profil-hier-batterie.jsx";
import { ablaufKopie, folgeAufgabeEntwurf, meineFolgeAufgaben, weitergabePruefen } from "../ablauf.js";
import { ablaufGesten, _bancToreSetzen, _bancClientSetzen } from "../ablaufRepository.js";
import { PROFIL_SCHALTER, rollenVon } from "../profilEmpfang.js";
import { SICHT_SCHALTER, ablaufSichtAn, sitzungsIch, anlassText, woText, todoAblaufZeigen } from "../ablaufSicht.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import { aufgabeStatusFehler } from "../../todo/aufgabe.js";

const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [PROFIL_SCHALTER]: "an" };
const AN = { ...BASIS, [SICHT_SCHALTER]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const kette = (anlass = "Baustelle B-12 · Nr. 4711") => ({ ...KETTE, kontext: { ...KETTE.kontext, folge: ablaufKopie(MODELL_P, F), anlass } });
/** Un compte à deux profils : principal Einsatzleiter, secondaire Teamleiter (inventé). */
const AKTEUR = { name: "Person Z", rolle: "disposition", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] };

beforeEach(() => { karte(BASIS); _bancToreSetzen(null); _bancClientSetzen(null); });

describe("clé AUS : la base", () => {
  it("la clé : seule « an » allume", () => {
    expect(SICHT_SCHALTER).toBe("tagesbericht:ablauf_sicht_1207");
    expect(ablaufSichtAn()).toBe(false);
    for (const v of ["aus", "AN", "", 1]) { karte({ ...BASIS, [SICHT_SCHALTER]: v }); expect(ablaufSichtAn()).toBe(false); }
    karte(AN); expect(ablaufSichtAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(ablaufSichtAn()).toBe(false);
  });
  it("l'acteur : le profil courant seul (la forme d'hier)", () => {
    expect(sitzungsIch("u-z", AKTEUR)).toEqual({ kontoId: "u-z", name: "Person Z", drole: "einsatzleiter" });
    expect(rollenVon(sitzungsIch("u-z", AKTEUR))).toEqual(["einsatzleiter"]);
  });
  it("la tâche : « Name · n/N » sans Anlass ni Wo", () => {
    const t = folgeAufgabeEntwurf({ kette: kette(), nr: 1, empfaengerId: "u-a", heute: "2026-12-07" });
    expect(t.beschreibung).toBe("Urlaub (Banc) · 1/3");
  });
  it("Meine Ablauf-Schritte : ni Anlass ni Wo, même si la donnée est là", () => {
    const start = [{ aufgabe: T_PERSON, nr: 2, anzahl: 3, name: "Urlaub (Banc)", schritt: kette().kontext.folge.schritte[1], naechster: null, anlass: "Baustelle B-12" }];
    const html = renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-el", drole: "einsatzleiter" }, gesten: { meine: async () => ({ schritte: [] }) }, start }));
    expect(html).not.toContain("Anlass");
    expect(html).not.toContain("Wo?");
  });
  it("Meine Aufgaben : rien de monté", () => {
    expect(todoAblaufZeigen({ haupt: false, ablaufAn: true })).toBe(false);
  });
  it("meine() : pas de champ anlass", async () => {
    const k = kette();
    _bancToreSetzen({ ketten: { holen: async () => k }, todos: { uebersicht: async () => ({ todos: [T_PERSON] }) } });
    const r = await ablaufGesten.meine({ kontoId: "u-el", rollen: ["einsatzleiter"], heute: "2026-12-07" });
    expect(r.schritte).toHaveLength(1);
    expect("anlass" in r.schritte[0]).toBe(false);
  });
});

describe("clé AN", () => {
  beforeEach(() => karte(AN));

  it("① un membre dont le profil est SECONDAIRE voit sa tâche et peut la relayer", () => {
    const ich = sitzungsIch("u-z", AKTEUR);
    expect(ich).toEqual({ kontoId: "u-z", name: "Person Z", drole: "einsatzleiter", rollen: ["einsatzleiter", "teamleiter"] });
    const rr = rollenVon(ich);
    expect(meineFolgeAufgaben([T_PROFIL, T_PERSON], "u-z", rr).map((t) => t.id)).toEqual([T_PROFIL.id]);
    expect(weitergabePruefen({ kette: kette(), aufgabe: T_PROFIL, kontoId: "u-z", rollen: rr })).toMatchObject({ nr: 1, naechster: { nr: 2 } });
    // le profil courant secondaire : le principal suit aussi
    expect(rollenVon(sitzungsIch("u-z", { ...AKTEUR, drole: "teamleiter" }))).toEqual(["teamleiter", "einsatzleiter"]);
    // sans droles : le profil courant seul ; acteur absent : rien
    expect(rollenVon(sitzungsIch("u-z", { name: "", drole: "teamleiter" }))).toEqual(["teamleiter"]);
    expect(sitzungsIch("", null)).toEqual({ kontoId: "", name: "", drole: "", rollen: [] });
  });

  it("① le geste « Erledigt melden und weitergeben » passe pour le profil secondaire", async () => {
    const k = kette(); const t1 = { ...T_PROFIL }; const todos = [t1]; const gemeldet = [];
    // la VRAIE garde de la porte koordination (aufgabeStatusFehler) : « Nur die zuständige Abteilung kann diese Aufgabe melden »
    _bancToreSetzen({ ketten: { holen: async () => k }, todos: {
      uebersicht: async () => ({ todos }),
      todoStatus: async (a) => { const v = aufgabeStatusFehler(t1, { status: a.status, rolle: a.rolle, wer: a.wer, konto: a.konto }); if (v) throw new Error(v); gemeldet.push(a); t1.status = a.status; return t1; },
      todoSpeichern: async (a) => { todos.push(a); return a; } } });
    const r = await ablaufGesten.weitergeben({ aufgabeId: T_PROFIL.id, ich: sitzungsIch("u-z", AKTEUR), heute: "2026-12-07", mitWeitergabe: false });
    expect(r.refus).toBeUndefined();
    expect(r.fehler).toBeUndefined();
    expect(t1.status).toBe("erledigt");
    expect(gemeldet).toEqual([expect.objectContaining({ rolle: "teamleiter", konto: "u-z" })]);
  });

  it("② Meine Aufgaben : monté au profil secondaire, jamais au principal (il a Mein Tagesbericht)", () => {
    expect(todoAblaufZeigen({ haupt: false, ablaufAn: true })).toBe(true);
    expect(todoAblaufZeigen({ haupt: true, ablaufAn: true })).toBe(false);
    expect(todoAblaufZeigen({ haupt: false, ablaufAn: false })).toBe(false);
  });

  it("③ l'Anlass : un texte court, sans jeton technique", () => {
    expect(anlassText(kette("Baustelle B-12 · Nr. 4711"))).toBe("Baustelle B-12 · Nr. 4711");
    expect(anlassText(kette("Fahrzeug X 0c5f1a2b-1111-2222-3333-444455556666"))).toBe("Fahrzeug X");
    expect(anlassText(kette("  "))).toBe("");
    expect(anlassText(null)).toBe("");
    expect(anlassText(kette("x".repeat(200))).length).toBeLessThanOrEqual(120);
  });

  it("③④ la tâche porte l'Anlass et « Wo? » (texte) ; une étape de paie : pas de Wo", () => {
    const k = kette();
    expect(folgeAufgabeEntwurf({ kette: k, nr: 1, empfaengerId: "u-a", heute: "2026-12-07" }).beschreibung)
      .toBe("Urlaub (Banc) · 1/3 · Anlass: Baustelle B-12 · Nr. 4711 · Wo? Personal & Kosten › Dokumente & Befähigungen");
    expect(folgeAufgabeEntwurf({ kette: k, nr: 2, empfaengerId: "u-a", heute: "2026-12-07" }).beschreibung)
      .toBe("Urlaub (Banc) · 2/3 · Anlass: Baustelle B-12 · Nr. 4711 · Wo? Planung › Wochenplan");
    const lohn = folgeAufgabeEntwurf({ kette: k, nr: 3, empfaengerId: null, heute: "2026-12-07", rolle: "lohn" }).beschreibung;
    expect(lohn).toBe("Urlaub (Banc) · 3/3 · Anlass: Baustelle B-12 · Nr. 4711");
    expect(lohn).not.toMatch(/https?:|\/#|<a/);
  });

  it("④ Wo : par fonction, sinon par profil ; inconnu ou paie → rien", () => {
    expect(woText({ funktion_id: "tank_ln" })).toBe("Kraftstoff");
    expect(woText({ funktion_id: "inconnue", profil: "fuhrpark" })).toBe("Fuhrpark");
    expect(woText({ funktion_id: "personal_lohn", profil: "lohn" })).toBe("");
    expect(woText({ funktion_id: "inconnue" })).toBe("");
    expect(woText(null)).toBe("");
  });

  it("③④ Meine Ablauf-Schritte : Anlass et « Wo? » en texte, aucun lien", () => {
    const ss = kette().kontext.folge.schritte;
    const start = [{ aufgabe: T_PERSON, nr: 2, anzahl: 3, name: "Urlaub (Banc)", schritt: ss[1], naechster: ss[2], anlass: "Baustelle B-12 · Nr. 4711" },
      { aufgabe: T_PROFIL, nr: 1, anzahl: 3, name: "Urlaub (Banc)", schritt: ss[0], naechster: ss[1], anlass: "" }];
    const html = renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-el", drole: "einsatzleiter" }, gesten: { meine: async () => ({ schritte: [] }) }, start }));
    expect(html).toContain("Anlass: Baustelle B-12 · Nr. 4711");
    expect(html).toContain("Wo? Planung › Wochenplan");
    expect(html).toContain("Wo? Personal &amp; Kosten › Dokumente &amp; Befähigungen");
    expect(html.match(/Anlass:/g)).toHaveLength(1);   // un Anlass vide : pas de ligne
    expect(html).not.toContain("<a");
  });

  it("③ meine() : l'Anlass de la chaîne accompagne chaque étape", async () => {
    const k = kette();
    _bancToreSetzen({ ketten: { holen: async () => k }, todos: { uebersicht: async () => ({ todos: [T_PERSON, T_PROFIL] }) } });
    const r = await ablaufGesten.meine({ kontoId: "u-z", rollen: ["einsatzleiter", "teamleiter"], heute: "2026-12-07" });
    expect(r.schritte.map((z) => [z.aufgabe.id, z.anlass])).toEqual([[T_PROFIL.id, "Baustelle B-12 · Nr. 4711"]]);
  });

  it("② nurSchritte : seulement la section (rien d'autre n'est monté)", () => {
    const ss = kette().kontext.folge.schritte;
    const start = [{ aufgabe: T_PERSON, nr: 2, anzahl: 3, name: "Urlaub (Banc)", schritt: ss[1], naechster: null, anlass: "A" }];
    const html = renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-el", drole: "einsatzleiter" }, gesten: { meine: async () => ({ schritte: [] }) }, start, nurSchritte: true }));
    expect(html.startsWith("<section")).toBe(true);
    expect(html.endsWith("</section>")).toBe(true);
  });
});

// M3 08.12 — retouches de la relecture (avant allumage)
import { readFileSync as lis1208 } from "node:fs";
import { fileURLToPath as pfad1208 } from "node:url";
describe("M3 08.12 — relecture : barrière, nettoyage, étapes Netz", () => {
  const src = (p) => lis1208(pfad1208(new URL(p, import.meta.url)), "utf8");
  it("① TodoEcke : un chunk qui échoue ne fait pas tomber « Meine Aufgaben »", () => {
    expect(src("../../todo/components/TodoEcke.jsx")).toMatch(/import\("\.\.\/\.\.\/tagesbericht\/components\/MeineAblaufSchritte\.jsx"\)\.catch\(\(\) => \(\{ default: \(\) => null \}\)\)/);
  });
  it("② l'Anlass passe par le nettoyage du Cockpit (préfixe technique retiré)", () => {
    expect(anlassText({ kontext: { anlass: "starten:S08 Urlaubsantrag KW 50" } })).toBe("Urlaubsantrag KW 50");
    expect(anlassText({ kontext: { anlass: "" } })).toBe("");
  });
  it("③ « Meine Aufgaben » (nurSchritte) monte aussi les étapes lancées par le Netz quand la greffe est AN", () => {
    expect(src("../components/MeineAblaufSchritte.jsx")).toMatch(/if \(nurSchritte\) return netzEnde \? <>\{meine\}<NetzSchrittErledigt \/><\/> : meine;/);
  });
});
