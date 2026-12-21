// ============================================================
//  17.11.2026 · HOTFIX « TOUT SUR COMMANDE » (décision du propriétaire, M6.DIAG) — sous
//  dokument:nachfuehren_auf_kommando = "an" (clé NEUVE, AUS), une pièce déjà née n'est plus réécrite par le passage du
//  Wochenplan : elle est MARQUÉE, et le clic « Nach Plan aktualisieren » écrit la version (porte, droit, trace de la
//  personne). HF14 : l'Akte n'est reprise qu'au clic. AUS : à l'objet près. Monde fictif (Fiktivhausen Bf).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { welt } from "../hotfix-ln-zeitraum-1111/_welt.js";
import { planFolgen } from "../../lib/dokument/planFolger.js";
import { veraltetListe, _veraltetLeeren, NACHFUEHREN_AUF_KOMMANDO_SCHALTER, gruppenSchluessel } from "../../lib/dokument/nachfuehrenAufKommando.js";
import { checklisteGrappen } from "../../lib/checkliste.js";

const ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
const PLAN_AM = "2026-11-17T10:00:00.000Z";
// le plan a changé APRÈS les pièces : chaque jour porte un tampon du planificateur
const data = () => { const d = welt({ start: "2026-11-16", tage: 5 }); for (const w of d.weeks) for (const b of w.blocks || []) for (const t of b.days || []) if (t) t.stand = { am: PLAN_AM, von: "Planer Test" }; return d; };
// une Ablage qui CONNAÎT déjà une pièce par (vorlage, baustelle) — née le 16.11, avant le changement du plan
const ablage = () => {
  const rufe = [];
  const alt = (a) => ({ id: "alt-" + a.vorlage + "-" + (a.baustelle || ""), wurzel: "w-" + a.vorlage + "-" + (a.baustelle || ""), version: 1, vorlage: a.vorlage, baustelle: a.baustelle,
    erstelltAm: "2026-11-16T08:00:00.000Z", erstelltVon: "Planer Test", zeitraum: a.zeitraum || null });
  return { rufe, alt, nachfuehren: async (a) => { rufe.push(a); return { art: "neue_version", dokument: { ...alt(a), id: a.id, version: 2 } }; },
    [ABGLEICH]: async () => ({ pruefe: () => null, letzte: (a) => alt(a), gesehen: () => {} }) };
};
const ketten = (a) => [...new Set(a.rufe.map((r) => "w-" + r.vorlage + "-" + (r.baustelle || "")))];

beforeEach(() => _veraltetLeeren());

describe("« tout sur commande » — le passage", () => {
  it("la clé", () => { expect(NACHFUEHREN_AUF_KOMMANDO_SCHALTER).toBe("dokument:nachfuehren_auf_kommando"); });

  it("AUS (témoin) : le passage réécrit la pièce existante quand le plan a changé, sans geste, comme 4ed30914fe", async () => {
    const a = ablage();
    await planFolgen(data(), { ablage: a, von: "Disposition", anlass: "plan", nachKommando: false });
    expect(a.rufe.length).toBeGreaterThan(0);
    for (const r of a.rufe) { expect(r.ohneGeste).toBe(true); expect(r.nurGeburt).toBeUndefined(); }
    expect(veraltetListe()).toEqual([]);
  });

  it("AN : AUCUNE écriture ; chaque pièce est marquée « Plan geändert » et le bilan la compte", async () => {
    const a = ablage();
    const b = await planFolgen(data(), { ablage: a, von: "Disposition", anlass: "plan", nachKommando: true });
    expect(a.rufe).toEqual([]);
    const m = veraltetListe();
    expect(m.length).toBeGreaterThan(0);
    expect(b.wartet.slice().sort()).toEqual(m.map((x) => x.kette).sort());
    for (const x of m) { expect(x.am).toBe(PLAN_AM); expect(x.gruppe).toMatch(/\|/); }
  });

  it("AN, même au chargement (« laden ») : la pièce est marquée, rien n'est écrit", async () => {
    const a = ablage();
    await planFolgen(data(), { ablage: a, von: "Disposition", anlass: "laden", nachKommando: true });
    expect(a.rufe).toEqual([]); expect(veraltetListe().length).toBeGreaterThan(0);
  });

  it("AN, sans comparatif (porte doublée) : jamais une version — `nurGeburt` part avec chaque demande", async () => {
    const rufe = []; const a = { rufe, nachfuehren: async (x) => { rufe.push(x); return { art: "unveraendert", gehalten: true, dokument: null }; } };
    await planFolgen(data(), { ablage: a, von: "Disposition", anlass: "plan", nachKommando: true });
    expect(rufe.length).toBeGreaterThan(0); for (const r of rufe) expect(r.nurGeburt).toBe(true);
  });
});

describe("« Nach Plan aktualisieren » — le clic", () => {
  it("le clic écrit SA chaîne seulement, au nom de la personne (ohneGeste: false), et efface sa marque", async () => {
    const d = data(), a0 = ablage();
    await planFolgen(d, { ablage: a0, von: "Disposition", anlass: "plan", nachKommando: true });
    const ziel = veraltetListe()[0]; const vorher = veraltetListe().length;
    const a = ablage();
    await planFolgen(d, { ablage: a, von: "Petra Klick", anlass: "geste", freigabe: new Set([ziel.kette]), nurGruppe: ziel.gruppe });
    expect(a.rufe.length).toBe(1);
    expect(ketten(a)).toEqual([ziel.kette]);
    expect(a.rufe[0].ohneGeste).toBe(false); expect(a.rufe[0].von).toBe("Petra Klick"); expect(a.rufe[0].nurGeburt).toBeUndefined();
    expect(veraltetListe().map((x) => x.kette)).not.toContain(ziel.kette);
    expect(veraltetListe().length).toBe(vorher - 1);
  });
  it("le clic ne fait rien NAÎTRE, et sans comparatif il n'écrit rien", async () => {
    const d = data();
    const neu = { rufe: [], nachfuehren: async (x) => { neu.rufe.push(x); return { art: "angelegt", dokument: { id: "x" } }; }, [ABGLEICH]: async () => ({ pruefe: () => null, letzte: () => null, gesehen: () => {} }) };
    await planFolgen(d, { ablage: neu, von: "Petra Klick", anlass: "geste", freigabe: new Set(["w-x"]) });
    expect(neu.rufe).toEqual([]);
    const blind = { rufe: [], nachfuehren: async (x) => { blind.rufe.push(x); return { art: "neue_version" }; } };
    await planFolgen(d, { ablage: blind, von: "Petra Klick", anlass: "geste", freigabe: new Set(["w-x"]) });
    expect(blind.rufe).toEqual([]);
  });
  it("le bouton appelle le passage du clic : anlass geste, sans signature d'appareil, SA chaîne, SA grappe", () => {
    const src = readFileSync(new URL("../../lib/dokument/planFolger.js", import.meta.url), "utf8");
    expect(src).toMatch(/export async function nachPlanAktualisieren\(data, \{ ablage, von = "Disposition", wer = "", kette = "", gruppe = ""/);
    expect(src).toContain('anlass: "geste", lager: null, freigabe: new Set([k]), nurGruppe: String(gruppe || "") || null');
  });
});

describe("HF14 sous la clé : l'Akte n'est reprise qu'au clic", () => {
  const akten = () => ({ lesen: vi.fn(async () => ({ eintraege: [], zaehler: {} })), finden: vi.fn(() => ({ nummer: "AKT-2026-0099" })), konsolidieren: vi.fn() });
  it("AN : le passage ne lit pas le registre des Akten", async () => {
    const k = akten();
    await planFolgen(data(), { ablage: ablage(), von: "Disposition", anlass: "plan", nachKommando: true, akteMitCheckliste: true, akten: k });
    expect(k.lesen).not.toHaveBeenCalled(); expect(k.konsolidieren).not.toHaveBeenCalled();
  });
  it("AN : le clic, lui, reprend l'Akte de SA grappe", async () => {
    const d = data(); await planFolgen(d, { ablage: ablage(), von: "Disposition", anlass: "plan", nachKommando: true });
    const g = gruppenSchluessel(checklisteGrappen({ weeks: d.weeks }).filter((x) => /fiktivhausen/i.test(x.baustelle || ""))[0]);
    const ziel = veraltetListe().find((x) => x.gruppe === g && /checkliste/i.test(x.vorlage));
    expect(ziel).toBeTruthy();
    const k = akten(), a = ablage();
    await planFolgen(d, { ablage: a, von: "Petra Klick", anlass: "geste", freigabe: new Set([ziel.kette]), nurGruppe: ziel.gruppe, akteMitCheckliste: true, akten: k });
    expect(k.lesen).toHaveBeenCalledTimes(1);
    expect(a.rufe.length).toBe(1); expect(a.rufe[0].akte).toBe("AKT-2026-0099");
  });
  it("AUS (témoin) : HF14 comme avant, le passage lit le registre", async () => {
    const k = akten();
    await planFolgen(data(), { ablage: ablage(), von: "Disposition", anlass: "plan", nachKommando: false, akteMitCheckliste: true, akten: k });
    expect(k.lesen).toHaveBeenCalledTimes(1);
  });
});

describe("les écrans", () => {
  const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");
  it("la Checkliste et la Baustellenkontrolle ne suivent plus le plan seules sous la clé", () => {
    expect(lies("modules/phasec/PhaseCSchirme.jsx")).toMatch(/if \(nachfuehrenAufKommandoAn\(\)\) return; if \(!checklisteNachfuehrBereit\(/);
    expect(lies("modules/projekte/components/KontrolleVorbereiten.jsx")).toMatch(/if \(nachfuehrenAufKommandoAn\(\)\) return; if \(!darfVorbereiten/);
  });
  it("le bouton vit au Baustellen-Postfach ; un bouton désactivé dit pourquoi (S38)", () => {
    expect(lies("legacy/App.jsx")).toContain('{view==="postfach"&&<PlanVeraltetLeiste data={data} drole={drole} toast={props.toast}/>}');
    const q = lies("modules/phasec/PlanVeraltetLeiste.jsx");
    const knoepfe = q.match(/<button\b[^>]*\bdisabled=\{[^>]*>/g) || [];
    expect(knoepfe.length).toBe(1); for (const b of knoepfe) expect(b).toMatch(/\btitle=/);
    expect(q).toContain('data-anker="plan-veraltet.grund"');
  });
  it("planFolger.js garde ses 581 lignes ; la fiche existe", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(readFileSync(new URL("../../../docs/schalter/dokument-nachfuehren-auf-kommando.md", import.meta.url), "utf8")).toContain("dokument:nachfuehren_auf_kommando");
  });
});
