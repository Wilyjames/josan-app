// L7 P-V2-QUARTIERE-TEAM · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_quartiere_team_1221.
//  AUS (absente, « aus », illisible) : la lecture des Quartiere rend LE MÊME objet, rien n'est importé ; la vue d'ensemble rend le même HTML.
//  AN : ② postes par priorité contractuelle (moteur du lot 21, Aufträge non lus → « nicht hinterlegt »), ③ Bett / Material / Fahrzeug
//  par Schicht et le double retrait (codes seulement), ① la carte NeueBaustelleKarte montée (sa clé AUS → la ligne qui le dit).
//  DONNÉES INVENTÉES (« (erfunden) »), aucun nom de personne. À rejouer en TZ=UTC et TZ=Europe/Berlin.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as T from "../../../v2/ansicht/planspiel1221/quartiereTeam.js";
import { QUARTIERE_TEAM_SCHALTER, quartiereTeamAn, SPRUNG, TeamDazu, BLOCK_ID } from "../quartiereTeamTor1221.jsx";
import { QuartiereTeamBlock, TEXT, BLOCK_ID as BLOCK_ID_V2 } from "../../../v2/ansicht/planspiel1221/QuartiereTeamBlock.jsx";
import { QuartiereStufe } from "../montageAnsichten.jsx";
import { innenMotorBauen } from "../innenMotor.jsx";
import { INNEN_MOTOR_SCHALTER } from "../innen.js";
import { QUARTIERE_ECHT_SCHALTER } from "../montagen.js";
import { V2_VERTRAG_PRIORITAET } from "../../../v2/modell/schalter.js";

const K = QUARTIERE_TEAM_SCHALTER, WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const SEG1 = { von: min("2026-12-14T06:00:00Z"), bis: min("2026-12-14T14:00:00Z") }, SEG2 = { von: min("2026-12-16T06:00:00Z"), bis: min("2026-12-16T14:00:00Z") };
const LAUF = {
  von: "2026-12-14", bis: "2026-12-20",
  a: {
    eingabe: { bedarfe: [
      { engagementId: "e1", baustelle: "Baustelle A (erfunden)", segment: SEG1, posten: [{ funktion: "Sicherungsposten", anzahl: 2 }] },
      { engagementId: "e2", baustelle: "Baustelle B (erfunden)", segment: SEG2, prioritaet: 1, posten: [{ funktion: "Bahnerder", anzahl: 1 }] },
      { engagementId: "e3", baustelle: "Baustelle C (erfunden)", segment: { von: min("2026-12-22T06:00:00Z"), bis: min("2026-12-22T14:00:00Z") }, posten: [{ funktion: "Sicherungsposten", anzahl: 1 }] },
    ] },
    welt: { engagements: [{ engagementId: "e2", baustelle: "Baustelle B (erfunden)", segment: SEG2 }, { engagementId: "e1", baustelle: "Baustelle A (erfunden)", segment: SEG1 }] },
  },
  g: { jeEngagement: [
    { engagementId: "e1", domaene: { bett: { zustand: "nicht_moeglich", gruende: [{ code: "BETT_DOPPELT", text: "x" }] }, material: { zustand: "zu_bestaetigen", gruende: [{ code: "MAT_DOPPELT", text: "x" }] }, fahrzeug: { zustand: "bereit", gruende: [] } } },
    { engagementId: "e2", domaene: { bett: { zustand: "bereit", gruende: [] }, material: { zustand: "bereit", gruende: [] } } },
  ] },
  pruef: { e1: { bett: { geprueft: true }, material: { geprueft: true }, fahrzeug: { geprueft: true } }, e2: { bett: { geprueft: true }, material: { geprueft: true }, fahrzeug: { geprueft: false, grund: "Fahrzeuge nicht gelesen" } } },
};
const ALLE_RECHTE = ["plan", "unterkunft", "material", "fzliste"];

describe("la clé, le plan, la fiche", () => {
  it("littéral ; seul « an » allume ; une ligne plan.js ; une fiche livrée AUS", () => {
    expect(K).toBe("planspiel:v2_quartiere_team_1221");
    expect(T.QUARTIERE_TEAM_SCHALTER).toBe(K);   // le même littéral dans la porte de l'hôte et dans le module V2
    expect(BLOCK_ID_V2).toBe(BLOCK_ID);
    expect(quartiereTeamAn((k) => k === K)).toBe(true);
    for (const an of [() => false, () => { throw new Error("x"); }]) expect(quartiereTeamAn(an)).toBe(false);
    const plan = fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${K}"`)).length).toBe(1);
    expect(fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-v2-quartiere-team-1221.md"), "utf8")).toMatch(/livrée AUS/);
  });
});

describe("AUS : les Quartiere d'hier", () => {
  it("quartiereTeamDazu rend LE MÊME objet (absente, « aus », illisible)", () => {
    const r = { art: "innen", domaene: "quartiere", modell: { quartiere: [] } };
    for (const an of [() => false, (k) => (k === K ? "aus" : false) === true, () => { throw new Error("x"); }]) expect(T.quartiereTeamDazu(r, { an, lauf: LAUF, rechte: ALLE_RECHTE })).toBe(r);
  });
  it("le moteur : clé AUS → la lecture des Quartiere telle quelle (même objet), rien d'importé", async () => {
    const modell = { quartiere: [], stand: {} };
    const leser = { quartiere: async () => ({ stand: () => null, laufen: () => null, montag: () => null, lesen: () => modell }) };
    const bauen = (an) => innenMotorBauen({ app: { _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, an, wurzelBauen: () => ({ render: () => {}, unmount: () => {} }), montageLeser: leser });
    const basis = [INNEN_MOTOR_SCHALTER, QUARTIERE_ECHT_SCHALTER, "concept:v2_echte_daten_1217"];
    const aus = await bauen((k) => basis.includes(k)).lesen({ domaene: "quartiere" });
    expect(aus.modell).toBe(modell);
    const an = await bauen((k) => basis.includes(k) || k === K).lesen({ domaene: "quartiere" });
    expect(an.modell).not.toBe(modell);
    expect(an.modell.quartiere).toBe(modell.quartiere);
    expect(an.modell.team1221.ressourcen).toEqual({ gelesen: false, text: "Wochenrechnung: nicht gelesen" });   // stand() null : rien lu, rien inventé
  });
  it("la vue d'ensemble sans team1221 : le même HTML, aucun bouton, aucun bloc", () => {
    const q = { quartiere: [], stand: { heute: "2026-12-21", kw: "KW 52 · 2026" } };
    const html = renderToStaticMarkup(<QuartiereStufe innen={q} onAuswahl={() => {}} />);
    expect(html).not.toContain(SPRUNG);
    expect(html).toBe(renderToStaticMarkup(<QuartiereStufe innen={{ ...q }} onAuswahl={() => {}} />));
    expect(renderToStaticMarkup(<QuartiereStufe innen={{ ...q, team1221: { posten: {} } }} auswahl="quartier:woche" onAuswahl={() => {}} />)).not.toContain(SPRUNG);   // dans un quartier : rien
  });
});

describe("AN : les parties", () => {
  it("§7.6 la fonction lisible des écrans V2 (« 100 SI ») ; un sigle hors catalogue reste tel quel", () => {
    const m = T.postenModell({ ...LAUF, a: { ...LAUF.a, eingabe: { bedarfe: [{ engagementId: "e9", baustelle: "Baustelle A (erfunden)", segment: SEG1, posten: [{ funktion: "100", anzahl: 1 }] }] } } }, { rechte: ALLE_RECHTE, an: () => true });
    expect(m.posten[0].posten).toMatch(/^100 \S+ · Platz 1$/);
  });
  it("§7.6 postes de la semaine par priorité contractuelle ; Aufträge non lus → « nicht hinterlegt » ; aucun identifiant", () => {
    const m = T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => true });
    expect(m.gelesen).toBe(true);
    expect(m.gesamt).toBe(3);   // e3 est hors de la semaine
    expect(m.posten.map((p) => [p.posten, p.prioritaet])).toEqual([["Bahnerder · Platz 1", 1], ["Sicherungsposten · Platz 1", null], ["Sicherungsposten · Platz 2", null]]);
    expect(m.posten[1].text).toBe(T.PRIORITAET_NICHT_HINTERLEGT);
    expect(JSON.stringify(m)).not.toMatch(/e1#|e2#|"e1"|"e2"/);
    expect(m.posten[0].schicht).toMatch(/^Mi 16\.12\.2026, 07:00–15:00 · Baustelle B \(erfunden\)$/);   // heure de Berlin, quel que soit TZ
    expect(T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => false })).toEqual({ aus: V2_VERTRAG_PRIORITAET });
    expect(T.postenModell(LAUF, { rechte: ["unterkunft"], an: () => true })).toEqual({ verweigert: true });
    expect(T.postenModell(null, { rechte: ALLE_RECHTE, an: () => true })).toEqual({ gelesen: false, text: "Wochenplan: nicht gelesen" });
  });
  it("§7.8 Bett, Material, Fahrzeug par Schicht ; double retrait par ses codes ; non vérifié / sans droit dits", () => {
    const m = T.ressourcenModell(LAUF, { rechte: ALLE_RECHTE });
    expect(m.zeilen.map((z) => z.id)).toEqual(["e1", "e2"]);
    expect(m.zeilen[0].felder.map((f) => f.text)).toEqual(["nicht möglich", "zu bestätigen", "bereit"]);
    expect(m.zeilen[1].felder.map((f) => f.text)).toEqual(["bereit", "bereit", "nicht geprüft (Fahrzeuge nicht gelesen)"]);
    expect(m.doppelt.map((d) => [d.wort, d.text])).toEqual([["Bett", "Dasselbe Bett ist in derselben Nacht zweimal belegt"], ["Material", "Mehrere Zeilen für denselben Artikel — Absicht bitte bestätigen"]]);
    const ohne = T.ressourcenModell(LAUF, { rechte: ["plan"] });
    expect(ohne.zeilen[0].felder.map((f) => f.text)).toEqual(["nicht freigegeben", "nicht freigegeben", "nicht freigegeben"]);
    expect(ohne.doppelt).toEqual([]);
    expect(T.ressourcenModell({}, {})).toEqual({ gelesen: false, text: "Wochenrechnung: nicht gelesen" });
  });
  it("§3.2 / §7.2 et le bloc : la carte Neue Baustelle montée (clé AN) ou la ligne qui dit sa clé ; textes compréhensibles", () => {
    const team = { posten: T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => true }), ressourcen: T.ressourcenModell(LAUF, { rechte: ALLE_RECHTE }) };
    const aus = renderToStaticMarkup(<QuartiereTeamBlock team={team} teamAn={false} stand={{}} L={null} />);
    expect(aus).toContain(TEXT.titel);
    expect(aus).toContain("concept:v2_team_ecran_1219");
    expect(aus).toContain("Bahnerder · Platz 1");
    expect(aus).toContain(TEXT.doppelt);
    schalterLeserSetzen(() => ({ "concept:v2_team_ecran_1219": "an", "concept:v2_team_unterkunft_1219": "an", "concept:v2_echte_daten_1217": "an" }));
    const L = { profil: "einsatzleiter", darf: { plan: true } };
    const stand = { weeks: [{ monday: "2026-12-14T00:00:00", blocks: [] }], sd: { mitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }] } };
    const an = renderToStaticMarkup(<QuartiereTeamBlock team={team} teamAn stand={stand} L={L} />);
    expect(an).toContain("data-v2-team-ecran");   // la carte existante, telle quelle
    expect(an).not.toContain("Ausgeschaltet");
    const ohneRecht = renderToStaticMarkup(<QuartiereTeamBlock team={team} teamAn stand={stand} L={{ profil: "lohn", darf: { plan: false } }} />);
    expect(ohneRecht).not.toContain("data-v2-team-ecran");
    expect(ohneRecht).toContain(TEXT.verweigert);
  });
  it("la vue d'ensemble AN : le bouton dans la barre ; le bloc arrive à la demande", () => {
    const q = { quartiere: [], stand: {}, team1221: { posten: { aus: V2_VERTRAG_PRIORITAET } } };
    const html = renderToStaticMarkup(<QuartiereStufe innen={q} onAuswahl={() => {}} />);
    expect(html).toContain(SPRUNG);
    expect(renderToStaticMarkup(<TeamDazu team={q.team1221} laden={async () => ({})} />)).toBe("");   // rien tant que le morceau n'est pas là
  });
  it("règles d'écran : rem et var(--fs-*), 1px seulement ; aucun <select>", () => {
    for (const f of ["../../../v2/ansicht/planspiel1221/QuartiereTeamBlock.jsx", "../quartiereTeamTor1221.jsx", "../../../v2/ansicht/planspiel1221/quartiereTeam.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      expect(src.replace(/1px/g, ""), f).not.toMatch(/\d+px/);
      expect(src, f).not.toMatch(/<select/);
    }
  });
});
