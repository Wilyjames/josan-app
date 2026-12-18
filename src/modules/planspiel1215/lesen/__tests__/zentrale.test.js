// ============================================================
//  PLANSPIEL-2 · E6 — lesen/zentrale.js : le quartier « Autopilot / Vernetzung » (réglé ≠ fait), lecteur pur.
//  Vrai relevé pupitre.gen.json + réglages et ordres INVENTÉS (_zentrale-demo.js). Aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { lesenZentrale, QUARTIER_AUTOPILOT_SCHALTER, stoppZustand, berlinTag, AUFTRAG_GRUPPE } from "../zentrale.js";
import { demoZentrale, quellen, HEUTE, PLAN, GELD } from "../innen/ansicht/__tests__/_zentrale-demo.js";
import { regelLeserDirekt, regelPaie, regelUi } from "../../__tests__/planspiel-1215-garde/_regeln.js";

const innen = (r, id) => r.quartiere.find((q) => q.id === id).innen;
const obj = (r, qid, id) => innen(r, qid).objekte.find((o) => o.id === id);

describe("E6 · quartier Autopilot / Vernetzung", () => {
  it("clé AUS littérale ; deux quartiers séparés, Eingestellt puis Getan", () => {
    expect(QUARTIER_AUTOPILOT_SCHALTER).toBe("planspiel:quartier_autopilot_1218");
    const r = demoZentrale();
    expect(r.quartiere.map((q) => [q.id, q.seite])).toEqual([["quartier:eingestellt", "eingestellt"], ["quartier:getan", "getan"]]);
    expect(innen(r, "quartier:eingestellt").objekte.every((o) => o.art === "bereich" || o.art === "regler")).toBe(true);
    expect(innen(r, "quartier:getan").objekte.every((o) => o.art === "auftrag")).toBe(true);
  });
  it("Eingestellt : Selbstständigkeit, Stopp, Lohn manuell, Schutz-Regler", () => {
    const r = demoZentrale();
    const netz = obj(r, "quartier:eingestellt", "bereich:netz"), res = obj(r, "quartier:eingestellt", "bereich:res"), plan = obj(r, "quartier:eingestellt", "bereich:plan");
    expect(netz.zustand).toBe("gestoppt");
    expect(res.zustand).toBe("teilweise");
    expect(plan.zustand).toBe("laeuft");
    expect(plan.werte.selbststaendigkeit).toBe("Stufe 4 · Allein mit Einspruch");
    expect(obj(r, "quartier:eingestellt", "bereich:komm").werte.wirkung).toBe("aus");
    expect(obj(r, "quartier:eingestellt", "bereich:netz").werte.selbststaendigkeit).toBe("nicht eingestellt");
    const lohn = obj(r, "quartier:eingestellt", "bereich:lohn");
    expect(lohn.zustandText).toBe("Lohn: manuell");
    const regler = obj(r, "quartier:eingestellt", "regler:schutz");
    expect(regler.werte).toEqual({ lohnGrenze: "höchstens Stufe 0", schutzGrenze: "höchstens Stufe 2", ohneSchutz: "höchstens Stufe 4" });
    expect(r.quartiere[0].zaehler).toEqual({ gestoppt: 1, teilweise: 1, laeuft: 8 });
    expect(JSON.stringify(obj(r, "quartier:eingestellt", "bereich:geld"))).not.toMatch(/automatisch/i);
  });
  it("Getan : groupes, preuve de l'exécution, aujourd'hui (Berlin)", () => {
    const r = demoZentrale();
    expect(r.quartiere[1].zaehler).toEqual({ offen: 3, ausgefuehrt: 2, abgelehnt: 1, fehler: 1, rueckgaengig: 1, heute: 7 });
    const a1 = obj(r, "quartier:getan", "auftrag:00000000-0000-4000-8000-000000000001");
    expect(a1.zustand).toBe("ausgeführt");
    expect(a1.werte.ausgefuehrt).toBe("2026-12-18");
    expect(a1.titel).toMatch(/ · /);
    const a6 = obj(r, "quartier:getan", "auftrag:00000000-0000-4000-8000-000000000006");
    expect(a6.zustand).toBe("nicht belegt");
    expect(a6.titel).toBe("Schritt einer Abwesenheit");
    expect(obj(r, "quartier:getan", "auftrag:00000000-0000-4000-8000-000000000003").werte.einspruchBis).toBe("2026-12-19");
    expect(obj(r, "quartier:getan", "auftrag:00000000-0000-4000-8000-000000000003").werte.bereich).toBe("Geld");
    expect(obj(r, "quartier:getan", "auftrag:00000000-0000-4000-8000-000000000007").titel).toBe("Lohn: manuell");
    expect(berlinTag("2026-12-17T23:30:00Z")).toBe("2026-12-18");
    expect(Object.keys(AUFTRAG_GRUPPE)).toHaveLength(10);
  });
  it("jamais entwurf, ergebnis, grund ; aucun nom, aucun montant, aucun motif", () => {
    const s = JSON.stringify(demoZentrale());
    expect(s).not.toMatch(/Anna|Muster|123|krank|entwurf|ergebnis|AU anmahnen/);
  });
  it("niveau 4 sans ordre du jour → « 0 heute », jamais un total inventé", () => {
    const r = demoZentrale({ auftraege: [] });
    expect(r.quartiere[1].zaehler).toEqual({ offen: 0, ausgefuehrt: 0, abgelehnt: 0, fehler: 0, rueckgaengig: 0, heute: 0 });
  });
  it("sources non lues → nicht gelesen, compte null, jamais 0", () => {
    const r = demoZentrale({ auftraege: null, ablaufStufen: null, autopilotStufen: null });
    expect(r.quartiere[1].zaehler).toBeNull();
    expect(r.quartiere[1].fehlt).toMatch(/Daten fehlen/);
    expect(r.quartiere[0].zaehler).toBeNull();
    expect(obj(r, "quartier:eingestellt", "bereich:plan").werte.selbststaendigkeit).toBe("nicht gelesen");
    expect(obj(r, "quartier:eingestellt", "bereich:plan").zustand).toBe("nicht gelesen");
    const leer = lesenZentrale({}, { profil: "master", heute: HEUTE });
    expect(leer.quartiere[0].zaehler).toBeNull();
    expect(leer.quartiere[1].zaehler).toBeNull();
    expect(innen(leer, "quartier:eingestellt").nichtGelesen.map((x) => x.id)).toContain("karte");
  });
  it("Leitung seule : autres profils → verweigert, aucun compte", () => {
    for (const profil of ["einsatzleiter", "mitarbeiter", "lohnbuchhaltung", null]) {
      const r = lesenZentrale(quellen(), { profil, heute: HEUTE });
      expect(r.quartiere.every((q) => !q.darf && q.zaehler === null && q.innen.verweigert === true)).toBe(true);
      expect(JSON.stringify(r)).not.toMatch(/auftrag:|bereich:/);
    }
  });
  it("stoppZustand recopie la règle du Steuerpult", () => {
    expect(stoppZustand([]).zustand).toBe("leer");
    expect(stoppZustand([{ deckel: 2, eigen: { quelle: "eigen", stufe: 0 } }]).zustand).toBe("gestoppt");
    expect(stoppZustand([{ deckel: 2, eigen: null }, { deckel: 2, eigen: { quelle: "eigen", stufe: 0 } }]).zustand).toBe("teilweise");
    expect(stoppZustand([{ deckel: 2, paie: true, eigen: { quelle: "eigen", stufe: 0 } }]).zustand).toBe("leer");
    void PLAN; void GELD;
  });
  it("garde H4 : pur, sans paie ni écran", () => {
    const d = "src/modules/planspiel1215/lesen/zentrale.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(regelUi(d, src)).toEqual([]);
    expect(src).not.toMatch(/from\s+["'][^"']*(supabase|react|host\/|lohn)/);
  });
});
