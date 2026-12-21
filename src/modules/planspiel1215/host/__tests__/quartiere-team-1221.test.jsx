// L7 P-V2-QUARTIERE-TEAM · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_quartiere_team_1221.
//  AUS (absente, « aus », illisible) : la lecture des Quartiere rend LE MÊME objet, rien n'est importé ; la vue d'ensemble rend le même HTML.
//  AN : ③ Bett / Material / Fahrzeug par Schicht et le double retrait (codes seulement). CORRECTIF K-PS-QUART2 (21.12, garde zeit
//  V2_HOSTS, liste inchangée) : le lot n'importe plus la V2 ; ① la carte Neue Baustelle (§3.2, §7.2) et ② les postes par priorité
//  (§7.6) n'ont aucune voie par un hôte inscrit → « Hier nicht verfügbar. » (BLOQUÉ).
//  HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l7_ecrans_v2_1221 AUS = ce qui précède, à l'octet ;
//  AN = ① la carte Neue Baustelle et ② les postes par priorité (postenNachPrioritaet), par l'hôte inscrit quartiereTeam1221.js.
//  DONNÉES INVENTÉES (« (erfunden) »), aucun nom de personne. À rejouer en TZ=UTC et TZ=Europe/Berlin.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as T from "../quartiereTeam1221.js";
import { QUARTIERE_TEAM_SCHALTER, quartiereTeamAn, SPRUNG, TeamDazu, BLOCK_ID } from "../quartiereTeamTor1221.jsx";
import { QuartiereTeamBlock, TEXT, BLOCK_ID as BLOCK_ID_V2 } from "../QuartiereTeamBlock1221.jsx";
import { QuartiereStufe } from "../montageAnsichten.jsx";
import { innenMotorBauen } from "../innenMotor.jsx";
import { INNEN_MOTOR_SCHALTER } from "../innen.js";
import { QUARTIERE_ECHT_SCHALTER } from "../montagen.js";
import { BETT_TEXT } from "../../../v2/ressourcen/betten.js";
import { MAT_TEXT } from "../../../v2/ressourcen/material.js";
import { FZ_TEXT } from "../../../v2/ressourcen/fahrzeug.js";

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
    expect(T.QUARTIERE_TEAM_SCHALTER).toBe(K);   // le même littéral dans la porte de l'hôte et dans le module du calcul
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
    expect(Object.keys(an.modell.team1221)).toEqual(["ressourcen"]);   // § 7.6 BLOQUÉ : aucun modèle de postes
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
  it("§7.6 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : le modèle des postes existe, mais sans les modules chargés il ne lit rien", () => {
    expect(typeof T.postenModell).toBe("function");
    expect(T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => true, M: null })).toEqual({ gelesen: false, text: "Wochenplan: nicht gelesen" });
  });
  it("§7.8 les mots du double retrait sont ceux des moteurs, mot pour mot (recopiés : le lieu n'importe pas la V2)", () => {
    expect(T.DOPPELT).toEqual({ BETT_DOPPELT: BETT_TEXT.DOPPELT, BETT_ZWEI_HAEUSER: BETT_TEXT.ZWEI_HAEUSER, MAT_DOPPELT: MAT_TEXT.DOPPELT, FZ_ALLE_VERGEBEN: FZ_TEXT.ALLE_VERGEBEN });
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
  it("le bloc : §7.8 rendu ; §3.2 / §7.2 et §7.6 « Hier nicht verfügbar. » (BLOQUÉ), même clés AN ; textes compréhensibles", () => {
    schalterLeserSetzen(() => ({ "concept:v2_team_ecran_1219": "an", "concept:v2_team_unterkunft_1219": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_vertrag_prioritaet_1220": "an" }));
    const team = { ressourcen: T.ressourcenModell(LAUF, { rechte: ALLE_RECHTE }) };
    const html = renderToStaticMarkup(<QuartiereTeamBlock team={team} />);
    expect(html).toContain(TEXT.titel);
    expect(html).toContain(TEXT.doppelt);
    expect(html).toContain(BETT_TEXT.DOPPELT);
    expect(html).toContain('data-nicht-verfuegbar="team"');
    expect(html).toContain('data-nicht-verfuegbar="posten"');
    expect(html.split("Hier nicht verfügbar.").length - 1).toBe(2);
    expect(html).not.toContain("data-v2-team-ecran");   // aucune carte inventée à la place
    expect(html).not.toContain("Platz 1");
    expect(renderToStaticMarkup(<QuartiereTeamBlock team={{}} />)).toContain("Wochenrechnung: nicht gelesen");
  });
  it("garde zeit V2_HOSTS : le calcul, la vue et la porte du lieu n'importent RIEN de src/modules/v2 ; innenMotor garde ses cibles V2 d'hier", () => {
    const ziele = (f) => { const src = fs.readFileSync(path.join(__dirname, f), "utf8"); return [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => path.resolve(path.join(__dirname, ".."), m[1])); };
    const V2 = `${path.sep}modules${path.sep}v2${path.sep}`;
    for (const f of ["../QuartiereTeamBlock1221.jsx", "../quartiereTeamTor1221.jsx", "../montageAnsichten.jsx"]) expect(ziele(f).filter((z) => z.includes(V2)), f).toEqual([]);
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : le calcul est un hôte inscrit — aucun import statique, import() de SES deux cibles
    const src = fs.readFileSync(path.join(__dirname, "../quartiereTeam1221.js"), "utf8");
    expect(src).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...src.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1])).toEqual(["ansicht/teamEcran1219/NeueBaustelleKarte.jsx", "modell/auftrag.js"]);
    expect(ziele("../innenMotor.jsx").filter((z) => z.includes(V2)).map((z) => z.slice(z.indexOf(V2) + V2.length).split(path.sep).join("/")).sort()).toEqual(["anschluss/appStand.js", "anschluss/echt.js", "quellen/QuellStempel.jsx", "quellen/stempel.js"]);
  });
  it("la vue d'ensemble AN : le bouton dans la barre ; le bloc arrive à la demande", () => {
    const q = { quartiere: [], stand: {}, team1221: { ressourcen: { gelesen: false, text: "Wochenrechnung: nicht gelesen" } } };
    const html = renderToStaticMarkup(<QuartiereStufe innen={q} onAuswahl={() => {}} />);
    expect(html).toContain(SPRUNG);
    expect(renderToStaticMarkup(<TeamDazu team={q.team1221} laden={async () => ({})} />)).toBe("");   // rien tant que le morceau n'est pas là
  });
  it("règles d'écran : rem et var(--fs-*), 1px seulement ; aucun <select>", () => {
    for (const f of ["../QuartiereTeamBlock1221.jsx", "../quartiereTeamTor1221.jsx", "../quartiereTeam1221.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      expect(src.replace(/1px/g, ""), f).not.toMatch(/\d+px/);
      expect(src, f).not.toMatch(/<select/);
    }
  });
});

describe("HÔTES : écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const FIX = "fix:planspiel_l7_ecrans_v2_1221";
  const ECR = { "concept:v2_team_ecran_1219": "an", "concept:v2_team_unterkunft_1219": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_vertrag_prioritaet_1220": "an" };
  const eintrag = () => ({ art: "innen", modell: { quartiere: [] } });
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(T.ECRANS_V2_SCHALTER).toBe(FIX);
    expect(T.ecransV2An((k) => k === FIX)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(T.ecransV2An(f)).toBe(false);
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8")).not.toContain(FIX);
  });
  it("AUS : aucun module chargé ; quartiereTeamDazu sans `v2` ; le bloc dit « Hier nicht verfügbar. » ×2, même HTML avant et après un chargement", async () => {
    const e = T.quartiereTeamDazu(eintrag(), { an: (k) => k === K, lauf: LAUF, rechte: ALLE_RECHTE });
    expect(e.modell.team1221.v2).toBe(undefined);
    expect(T.ecransV2Stand()).toBeNull();
    schalterLeserSetzen(() => ECR);
    const vor = renderToStaticMarkup(<QuartiereTeamBlock team={e.modell.team1221} />);
    expect(vor.split("Hier nicht verfügbar.").length - 1).toBe(2);
    await T.ecransV2Laden();
    expect(renderToStaticMarkup(<QuartiereTeamBlock team={e.modell.team1221} />)).toBe(vor);
  });
  it("AN · §7.6 : les postes de la semaine par priorité contractuelle (moteur réel), sans identifiant ; clé du moteur AUS / sans droit : dit", async () => {
    const M = await T.ecransV2Laden();
    const m = T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => true, M });
    expect(m.gelesen).toBe(true);
    expect(m.posten.length).toBe(3);   // e1 (2 Sicherungsposten) + e2 (1 Bahnerder) ; e3 hors semaine
    expect(m.posten.every((p) => !/e[123]\b/.test(p.posten))).toBe(true);
    expect(m.auftraege).toBe("nicht gelesen");
    expect(T.postenModell(LAUF, { rechte: ALLE_RECHTE, an: () => false, M })).toEqual({ aus: T.V2_VERTRAG_PRIORITAET });
    expect(T.postenModell(LAUF, { rechte: ["unterkunft"], an: () => true, M })).toEqual({ verweigert: true });
  });
  it("AN · le bloc : ① la carte Neue Baustelle montée (sur l'état lu), ② les postes ; plus de « Hier nicht verfügbar. »", async () => {
    await T.ecransV2Laden();
    schalterLeserSetzen(() => ({ ...ECR, [FIX]: "an" }));
    const e = T.quartiereTeamDazu(eintrag(), { an: (k) => k === K || k === FIX || !!ECR[k], lauf: LAUF, rechte: ALLE_RECHTE });
    expect(e.modell.team1221.v2).toMatchObject({ teamAn: true, postenAn: true, rechte: ALLE_RECHTE });
    const team = { ...e.modell.team1221, v2: { ...e.modell.team1221.v2, stand: { weeks: [], week: null, sd: { mitarbeiter: [] } } } };
    const html = renderToStaticMarkup(<QuartiereTeamBlock team={team} />);
    expect(html).not.toContain("Hier nicht verfügbar.");
    expect(html).toContain("data-pq-posten-text");
    expect(html).toContain("Platz 1");
    expect(html).toContain("data-pq-team-v2");
    expect(html).toContain("data-v2-team-ecran");
    expect(html).not.toMatch(/<select/);
    const ohneStand = renderToStaticMarkup(<QuartiereTeamBlock team={{ ...team, v2: { ...team.v2, stand: null } }} />);
    expect(ohneStand).toContain("Woche: nicht gelesen");
    const ohneTeam = renderToStaticMarkup(<QuartiereTeamBlock team={{ ...team, v2: { ...team.v2, teamAn: false } }} />);
    expect(ohneTeam).toContain('data-aus="concept:v2_team_ecran_1219"');
  });
});
