// 08.11.2026 · LAUF 4 · B1-r3 — (a) « Für dich · Offen » SUR LA PALETTE, et TS-02.
//  ① modèle : Anforderungen groupées + Tausch an mich + TS-1 « kollege » qui ME nomment (pas les autres, pas les décidés) ;
//  ② vue : composants de la palette (.mx-task, .mx-due.u, .mx-sec-h, .mx-tseg.mx-team-seg2), plus rien de MaFuerDich (.fd-*) ;
//  ③ Nur-Ansicht : « In der Ansicht nicht verfügbar », aucune réponse possible ; le conteneur ne monte plus MaFuerDich ;
//  ④ TS-02 : Zusagen → tauschKollegeAntwort({ id, mitarbeiterId, antwort:"ja", grund:null }) ; Absagen exige le motif ;
//     Nur-Ansicht : AUCUN appel d'écriture.
//  Contre-preuve : ②③ ROUGE sur 570b53b957 (TeamMaB1 montait MaFuerDich de prod ; TeamFuerDich absent).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fuerDichOffen, antraegeAnMich } from "../fuerDichPalette.js";
import { fuerDichSchreiber } from "../useTeamFuerDich.js";
import TeamFuerDich from "../TeamFuerDich.jsx";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const FD = { offen: [
  { id: "f1", typ: "checkliste", titel: "Checkliste", von_name: "Dispo", details: { punkte: ["PSA", "Werkzeug"] }, faelligkeit: { gruppe: "dringend", etikett: "Überfällig", ueberfaellig: true } },
  { id: "f2", typ: "kraftstoff", fluss: "kraftstoff", titel: "Tankbeleg", von_name: "Lohn", faelligkeit: { gruppe: "spaeter", etikett: "Fr" } }] };
const TA = { eintraege: [{ id: "t1", fuer_dich: true, von: { name: "Kai" }, schicht: { woche: "KW 47", d: 2 } }, { id: "t2", fuer_dich: false }] };
const UE = { antraege: [
  { id: "a1", typ: "tausch", status: "kollege", zielMitarbeiterId: "ma-13", name: "Jonas", schichtRef: { label: "Mi · Frühschicht" }, grund: "Arzt" },
  { id: "a2", typ: "tausch", status: "kollege", zielMitarbeiterId: "ma-7", name: "X" },
  { id: "a3", typ: "tausch", status: "beantragt", zielMitarbeiterId: "ma-13", name: "Y" },
  { id: "a4", typ: "vorschuss", status: "kollege", zielMitarbeiterId: "ma-13" }] };

describe("Team MA · Für dich sur la palette + TS-02", () => {
  it("① modèle", () => {
    const d = fuerDichOffen({ fuerDich: FD, tausch: TA, uebersicht: UE, meId: "ma-13" });
    expect(d.gruppen.map((g) => g.gruppe)).toEqual(["dringend", "spaeter"]);
    expect(d.tausch.map((t) => t.id)).toEqual(["t1"]);
    expect(d.ts1).toEqual([{ id: "a1", von: "Jonas", schicht: "Mi · Frühschicht", grund: "Arzt" }]);
    expect(d.n).toBe(4);
    expect(antraegeAnMich(UE, null)).toEqual([]);
    expect(fuerDichOffen({}).n).toBe(0);
  });
  it("② vue sur la palette", () => {
    const d = fuerDichOffen({ fuerDich: FD, tausch: TA, uebersicht: UE, meId: "ma-13" });
    const h = renderToStaticMarkup(<TeamFuerDich daten={d} gesendet={2} />);
    for (const c of ["mx-tph", "mx-tseg mx-team-seg2", "mx-sec-h", "mx-task", "mx-due u", "mx-tic"]) expect(h, c).toContain(c);
    expect(h).toContain("Tausch-Anfrage von Jonas"); expect(h).toContain("Zusagen"); expect(h).toContain("Absagen");
    expect(h).toContain("Offen · 4"); expect(h).toContain("Gesendet · 2");
    expect(h).not.toMatch(/class="fd[ -"]/);
  });
  it("③ Nur-Ansicht et conteneur", () => {
    const h = renderToStaticMarkup(<TeamFuerDich daten={null} nurLesen />);
    expect(h).toContain("In der Ansicht nicht verfügbar");
    expect(h).not.toContain("Zusagen");
    const c = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
    expect(c).not.toMatch(/MaFuerDich/);
    expect(c).toMatch(/<TeamFuerDich /);
  });
  it("④ TS-02 : tauschKollegeAntwort, motif exigé, rien en Nur-Ansicht", async () => {
    const rufe = [];
    const schreiber = { antraege: { tauschKollegeAntwort: async (x) => { rufe.push(x); } }, tausch: { antworten: async (...x) => rufe.push(["tausch", ...x]) }, anforderung: { antworten: async (...x) => rufe.push(["anf", ...x]) } };
    const w = fuerDichSchreiber({ meId: "ma-13", schreiber, frageFn: async () => ({ ok: true, text: "Bin selbst eingeplant" }) });
    expect(await w.ts1Grund("ja")).toBe(null);
    expect(await w.ts1({ id: "a1" }, "ja", null)).toBe(true);
    const g = await w.ts1Grund("nein"); expect(g).toBe("Bin selbst eingeplant");
    await w.ts1({ id: "a1" }, "nein", g);
    expect(rufe).toEqual([{ id: "a1", mitarbeiterId: "ma-13", antwort: "ja", grund: null }, { id: "a1", mitarbeiterId: "ma-13", antwort: "nein", grund: "Bin selbst eingeplant" }]);
    const leer = fuerDichSchreiber({ meId: "ma-13", schreiber, frageFn: async () => ({ ok: true, text: "  " }) });
    expect(await leer.ts1Grund("nein")).toBe(false);
    const ansicht = fuerDichSchreiber({ nurLesen: true, meId: "ma-13", schreiber, frageFn: async () => { throw new Error("frage en Nur-Ansicht"); } });
    rufe.length = 0;
    expect([await ansicht.ts1Grund("nein"), await ansicht.ts1({ id: "a1" }, "ja"), await ansicht.tausch({ id: "t1" }, true), await ansicht.checkliste({ id: "f1" }, [0])]).toEqual([false, false, false, false]);
    expect(rufe).toEqual([]);
  });
});
