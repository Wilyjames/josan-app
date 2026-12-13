// MESURE · ligne 183 (13.12.2026) — signaux et cloches comptés au rapport de couverture ; le rapport est à jour.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import * as anker from "../anker.js";
import { VORRAT_STANDARD } from "../../tagesbericht/vorrat.js";
import { abdeckungSignaleGlocke, abdeckungAbschnitt } from "../abdeckungSignaleGlocke.js";
import { ANKER_ENTSCHEID } from "../ankerEntscheid.js";

const katalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const r = abdeckungSignaleGlocke({ katalog, anker, vorrat: VORRAT_STANDARD, entscheid: ANKER_ENTSCHEID });
const vorher = abdeckungSignaleGlocke({ katalog, anker, vorrat: VORRAT_STANDARD });

describe("ligne 183", () => {
  it("avant décision : 38 signaux, 132 + 1 cloches, 3 incertains (fahrzeug_bedarf, rechnung_fehlt, chat_nachricht)", () => {
    expect([vorher.signale.gesamt, vorher.signale.gebunden, vorher.signale.zeileDa]).toEqual([38, 38, 38]);
    expect([vorher.glocke.sicher, vorher.glocke.unsicher, vorher.glocke.zeileDa]).toEqual([132, 1, 133]);
    expect([...vorher.signale.unsicher, ...vorher.glocke.unsicherListe]).toEqual(["fahrzeug_bedarf", "rechnung_fehlt", "chat_nachricht"]);
  });
  it("après décision prouvée : 38/38 signaux sûrs, 133/133 cloches sûres ; aucun destinataire déplacé (chat_nachricht : chemin de l'acte)", () => {
    expect(r.signale.unsicher).toEqual([]);
    expect(r.signale.entschieden).toEqual(["fahrzeug_bedarf", "rechnung_fehlt"]);
    expect([r.glocke.sicher, r.glocke.unsicher, r.glocke.zeileDa]).toEqual([133, 0, 133]);
    expect(r.glocke.katalogWeg).toBe(vorher.glocke.katalogWeg);   // aucune cloche de plus ne suit la ligne
    expect(r.glocke.vomAkt).toBe(vorher.glocke.vomAkt + 1);
    expect(anker.glockeZeile("chat_nachricht")).toBe(null);   // le chemin d'hier, inchangé
    expect([r.glocke.genannt, r.glocke.genanntGebunden]).toEqual([130, 130]);
    for (const e of ANKER_ENTSCHEID) expect(katalog.some((z) => z.id === e.id), e.element).toBe(true);
    const zeile = (id) => katalog.find((z) => z.id === id);
    expect(zeile("0aa9c4414f").a).toContain("Regel fahrzeug_bedarf");
    expect(zeile("8e2257e6bd").a).toContain("Regel rechnung_fehlt");
    expect(zeile("bc748aacbf").a).not.toMatch(/Regel/);
  });
  it("une ligne disparue ou un type nommé sans rattachement se voit (jamais compté couvert)", () => {
    const ohne = katalog.filter((z) => z.id !== anker.GLOCKE_ANKER.schicht_zuweisung);
    const r2 = abdeckungSignaleGlocke({ katalog: [...ohne, { id: "ffffffffff", a: "automatisch: Meldung typ „neu_erfunden“" }], anker, vorrat: VORRAT_STANDARD });
    expect(r2.glocke.ohneZeile).toContain("schicht_zuweisung");
    expect(r2.glocke.genanntOhneAnker).toEqual([{ typ: "neu_erfunden", id: "ffffffffff" }]);
  });
  // HF4 (13.12, l. 183) : les deux assertions de son générateur retiré (de751df767), reprises ici.
  it("HF4 ① événements de la file : 7/7 clés de EREIGNIS_ANKER vers une ligne existante ; 2 protégées (krankmeldung, arbeitsunfall)", () => {
    const ids = new Set(katalog.map((z) => z.id));
    expect(Object.keys(anker.EREIGNIS_ANKER).sort()).toEqual(["arbeitsunfall", "aufnahme", "baustellenende", "krankmeldung", "ln_abgelehnt", "nachweis_ablauf", "neuer_auftrag"]);
    for (const [k, id] of Object.entries(anker.EREIGNIS_ANKER)) expect(ids.has(id), k).toBe(true);
    expect([...anker.EREIGNIS_GESCHUETZT].sort()).toEqual(["arbeitsunfall", "krankmeldung"]);
    for (const k of anker.EREIGNIS_GESCHUETZT) expect(anker.EREIGNIS_ANKER).toHaveProperty(k);
  });
  it("HF4 ② signaux du Netz « plan:… » : 5/6 résolus par signalAnker vers une ligne ; baustelle_abgeschlossen sans règle (pendant : baustellenende 2e2d73e535)", async () => {
    const { EREIGNIS_TEXT } = await import("../../tagesbericht/netzVorschlaege.js");
    const ids = new Set(katalog.map((z) => z.id));
    const plan = Object.keys(EREIGNIS_TEXT).filter((k) => k.startsWith("plan:")).map((k) => k.slice(5));
    expect(plan).toHaveLength(6);
    const idVon = (a) => (a && typeof a === "object" ? a.id : a);
    const gebunden = plan.filter((f) => { const id = idVon(anker.signalAnker(f)); return !!id && ids.has(id); });
    const ohne = plan.filter((f) => !gebunden.includes(f));
    expect(gebunden).toHaveLength(5);
    expect(ohne).toEqual(["baustelle_abgeschlossen"]);
    expect(anker.signalAnker("baustelle_abgeschlossen")).toBe(null);   // nommé sans règle, jamais inventé
    expect(anker.EREIGNIS_ANKER.baustellenende).toBe("2e2d73e535");
    expect(ids.has("2e2d73e535")).toBe(true);
  });
  it("le rapport docs/zwilling/KATALOG-ABDECKUNG-1213.md porte la section à jour", () => {
    const doc = fs.readFileSync(path.join(process.cwd(), "docs/zwilling/KATALOG-ABDECKUNG-1213.md"), "utf8");
    expect(doc).toContain(abdeckungAbschnitt(r));
  });
});
