// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°183 · LA CLOCHE DU BEFUND VISE UNE VUE QUE SON
//  PORTEUR NE PEUT PAS OUVRIR.
//
//  Statistik › Wirtschaft › « Befund anlegen » : le formulaire propose neuf Eigentümer
//  (Wirtschaft.jsx `BESITZER`, défaut « verwaltung »). Les cinq cloches du porteur
//  (statistik/befunde.js : Befund, zurückgenommen, wieder offen, Aufgabe, Aufgabe getrennt)
//  visent toutes `view: "defizit"` — une vue que seuls master, chefin et statistiker ont au menu.
//  Pour les huit autres porteurs, le clic est replié par `sicheresZiel` sur l'accueil du profil :
//  la cloche dit « Befund … » et ouvre un écran sans rapport.
//
//  DÉCIDÉ (propriétaire, QCM 04:52Z, question 7 → A) : la CIBLE change, pas le droit.
//  Le porteur qui a « defizit » au menu y va comme avant ; les autres vont à « Meine Aufgaben »
//  (`todos`, au menu de chaque profil) — l'écran où vit la tâche liée au Befund.
//  Aucun droit n'est lu autrement qu'avant, aucun n'est changé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { befundRepository } from "../../modules/statistik/befunde.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { sicheresZiel } from "../../modules/notifications/logic.js";
import { todosFiltern } from "../../modules/koordination/logic.js";
import { ansichtenVon } from "../../lib/roles.js";

// la liste du formulaire, lue dans la source : un Eigentümer ajouté demain est jugé ici sans retouche
const WIRTSCHAFT = fs.readFileSync(path.resolve(process.cwd(), "src/modules/statistik/components/Wirtschaft.jsx"), "utf8");
const BESITZER = JSON.parse("[" + /const BESITZER = \[([^\]]+)\]/.exec(WIRTSCHAFT)[1] + "]");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Statistiker", drole: "statistiker" });
});

const BEFUND = (rolle) => ({ baustelle: "BAU-NORD", titel: "Hotel Rheinblick doppelt erfasst",
  besitzerRolle: rolle, frist: "2026-12-10",
  nachweis: "Eine der beiden Positionen ist storniert.", betrag: 960, vorherWert: -2400, monat: "2026-11",
  belege: [{ art: "kostenposition", id: "KP-1" }, { art: "kostenposition", id: "KP-2" }] });
const WER = (drole) => ({ art: "dispo", drole });
const ruhe = async () => { const m = await import("../../modules/statistik/befunde.js"); if (typeof m._befundGlockenRuhe === "function") await m._befundGlockenRuhe(); };   // complément 21.11 : avec la file des cloches du n°158 (HN4), on attend qu'elle soit vide ; sans elle, rien
const glocken = async (drole) => (await ruhe(), await notificationsRepository.list(WER(drole))).filter((n) => n.typ === "statistik_befund" && /Rheinblick doppelt erfasst/.test(n.titel));   // seules les cloches de CE Befund (la démo en sème d'autres)
/** Le clic ouvre-t-il la vue que la cloche nomme ? (sans repli) */
const oeffnet = (n, drole) => { const z = sicheresZiel(n, WER(drole)); return !!z && !!n.ziel && z.view === n.ziel.view && ansichtenVon(drole).includes(z.view); };

describe("NUIT 21.11 · n°183 — la cloche du Befund s'ouvre chez son porteur", () => {
  it("le formulaire propose bien neuf Eigentümer, « verwaltung » par défaut", () => {
    expect(BESITZER).toHaveLength(9);
    expect(BESITZER[0]).toBe("verwaltung");
    expect(WIRTSCHAFT).toMatch(/besitzerRolle: "verwaltung", frist: ""/);
  });

  it.each(BESITZER)("porteur « %s » : les cinq cloches (Befund, Aufgabe, getrennt, zurückgenommen… ) ouvrent une vue de SON menu", async (rolle) => {
    const b = await befundRepository.befundAnlegen(BEFUND(rolle), "Proprietaire");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Proprietaire" });
    await befundRepository.aufgabeTrennen({ id: b.id, grund: "falscher Eigentümer", akteur: "Proprietaire" });
    await befundRepository.befundZuruecknehmen({ id: b.id, grund: "doppelt angelegt", akteur: "Proprietaire" });
    const g = await glocken(rolle);
    expect(g.map((n) => n.titel).sort()).toEqual([
      "Aufgabe getrennt: Hotel Rheinblick doppelt erfasst", "Aufgabe: Hotel Rheinblick doppelt erfasst",
      "Befund BAU-NORD: Hotel Rheinblick doppelt erfasst", "Befund zurückgenommen: Hotel Rheinblick doppelt erfasst"]);
    for (const n of g) expect([n.titel, oeffnet(n, rolle)]).toEqual([n.titel, true]);
  });

  it("porteur par défaut « verwaltung » : la cloche ouvre « Meine Aufgaben », où la tâche liée l'attend", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND("verwaltung"), "Proprietaire");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Proprietaire" });
    const g = await glocken("verwaltung");
    expect(g).toHaveLength(2);
    for (const n of g) expect(n.ziel).toEqual({ view: "todos" });
    expect(ansichtenVon("verwaltung")).toContain("todos");
    expect(ansichtenVon("verwaltung")).not.toContain("defizit");          // le droit n'a pas bougé
    const { todos } = await koordinationRepository.uebersicht();
    const seine = todosFiltern(todos, { rolle: "verwaltung" });
    expect(seine.map((t) => t.titel)).toEqual(["Hotel Rheinblick doppelt erfasst"]);
    expect(seine[0].refId).toBe(b.id);
  });

  it("« wieder offen » suit la même règle", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND("kraftstoff"), "Proprietaire");
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1400, grund: "storniert", akteur: "Proprietaire" });
    await befundRepository.befundWiedereroeffnen({ id: b.id, grund: "Messung falsch", akteur: "Proprietaire" });
    const n = (await glocken("kraftstoff")).find((x) => /^Befund wieder offen/.test(x.titel));
    expect(n).toBeTruthy();
    expect(n.ziel).toEqual({ view: "todos" });
    expect(oeffnet(n, "kraftstoff")).toBe(true);
  });

  it("TÉMOIN : le porteur qui a « defizit » au menu (statistiker) y va comme avant, Baustelle comprise", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND("statistiker"), "Proprietaire");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Proprietaire" });
    const g = await glocken("statistiker");
    expect(g).toHaveLength(2);
    for (const n of g) expect(n.ziel).toEqual({ view: "defizit", baustelle: "BAU-NORD" });
  });

  it("TÉMOIN : « Befund abgeschlossen » (Statistiker, Geschäftsführung) ne change pas", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND("verwaltung"), "Proprietaire");
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1400, grund: "storniert", akteur: "Proprietaire" });
    for (const drole of ["statistiker", "chefin"]) {
      const n = (await glocken(drole)).find((x) => /^Befund abgeschlossen/.test(x.titel));
      expect(n).toBeTruthy();
      expect(n.ziel).toEqual({ view: "defizit", baustelle: "BAU-NORD" });
      expect(oeffnet(n, drole)).toBe(true);
    }
  });

  it("le lot ne touche à aucun droit : befundGlockeZiel LIT le menu, roles.js n'est pas dans le lot", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/statistik/befundGlockeZiel.js"), "utf8");
    expect(src).toMatch(/ansichtenVon\(/);
    expect(src).not.toMatch(/DISPO_ALLOW|role_permissions|rechtSetzen/);
  });
});
