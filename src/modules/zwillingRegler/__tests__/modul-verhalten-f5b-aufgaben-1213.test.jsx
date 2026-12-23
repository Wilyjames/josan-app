// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « AUFGABEN » (module 10, tour 2, clé zwilling:modul_verhalten_1213) :
//  todos (AufgabeSchirm), msgs (MsgsView : « Als Aufgabe anlegen »), berichte (le Tagesbericht vorbelegt, BerichtBox de
//  la TodoEcke). Pour chacun : la règle pure (rouge/orange/calme), AUS = rien rendu et rien lu, le montage sur une ligne
//  existante de l'hôte, le nombre de lignes de l'hôte = celui de la base. Données INVENTÉES (f5b-szenen-aufgaben.js).
// ============================================================
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = vi.hoisted(() => ({ keys: [] }));
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});
// la Koordination de l'écran (msgs) : un double qui compte les lectures et les écritures
const KO = vi.hoisted(() => ({ gerufen: 0, wert: null }));
// le check-in (ma_status_lesen) : un double qui compte les lectures (AUS : aucune)
const CK = vi.hoisted(() => ({ gerufen: 0 }));
vi.mock("../../antraege/checkinStatus.js", async (orig) => ({ ...(await orig()), statusLesenFuer: async () => { CK.gerufen++; return null; } }));
vi.mock("../../koordination/hooks.js", async (orig) => ({ ...(await orig()), useKoordination: () => { KO.gerufen++; return KO.wert; } }));

import { meineAufgabenBefund, eigeneAufgaben, anfrageAufgabenBefund, anfrageAufgabe, anfrageSchluessel, tagesFakten, tagesberichtText, tagesberichtBefund } from "../verhalten/aufgabenZwilling.js";
import MeineAufgabenZwilling, { AnfrageAufgabenZwilling, AnfrageAufgabenAnsicht } from "../verhalten/AufgabenZwilling.jsx";
import TagesberichtVorschlag from "../verhalten/TagesberichtZwilling.jsx";
import { todoFehler } from "../../koordination/logic.js";
import { QM_FAELLE } from "./browser/f5b-szenen-qm.js";
import { MSGS, WOCHE_KOMMEND, WOCHE_LAUFEND, LN_STATE } from "./browser/f5b-szenen-gedaechtnis.js";
import { AUFG_TODOS, AUFG_ABGLEICH, AUFG_ANGELEGT, AUFG_MA, AUFG_JETZT, AUFG_IST, AUFG_CHECKIN, AUFG_WOCHE, SZENEN_AUFGABEN } from "./browser/f5b-szenen-aufgaben.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").replace(/\{\s*\}/g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
  const vor = l.slice(0, l.indexOf(stueck));
  expect(/\/\/(?![^"]*"[^"]*$)/.test(vor.replace(/"[^"]*"/g, '""')), `${datei} : posé après un commentaire // ?`).toBe(false);
}
const SCHALTER = "zwilling:modul_verhalten_1213";
const BASIS = "54a96c400a";
const basisZeilen = (f) => execSync(`git show ${BASIS}:${f}`, { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
const zeilenGleich = (f) => expect(lies(f).split("\n").length, f).toBe(basisZeilen(f));
const mitClient = (el) => r(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el));
const AUS_FREI = (html) => { expect(html).toBe(""); expect(GELESEN.keys).toEqual([]); expect(KO.gerufen).toBe(0); expect(CK.gerufen).toBe(0); };

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; KO.gerufen = 0; KO.wert = null; CK.gerufen = 0; });

describe("todos : Aufgaben aus einer Abweichung, an ihrem Objekt, nach Wirkung gereiht", () => {
  it("la règle : tâche du fait le plus fort d'abord (rouge), fait verschwunden (source a répondu) → Abnahme, fait muet → nicht gemessen, sans objet → orange", () => {
    const b = meineAufgabenBefund({ todos: AUFG_TODOS, faelle: QM_FAELLE, abgleich: AUFG_ABGLEICH, jetzt: "2026-12-13T16:30:00Z" });
    expect(b.zeilen[0]).toMatchObject({ wer: "Problem der Schicht klären", ton: "rot" });
    expect(b.zeilen.find((z) => z.wer === "LN nachfordern")).toMatchObject({ ton: "ok", grund: expect.stringMatching(/Abweichung verschwunden/) });
    expect(b.zeilen.find((z) => z.wer === "Einweisung nachholen")).toMatchObject({ ton: "info", grund: expect.stringMatching(/nicht gemessen/) });
    expect(b.zeilen.find((z) => z.wer === "Schulungsplan 2027 entwerfen")).toMatchObject({ ton: "orange", grund: expect.stringMatching(/ohne Objekt/) });
    expect(b.zeilen.map((z) => z.grund).join("|")).not.toMatch(/nicht mehr in der Liste/);   // jamais « disparu » sur une source muette
    expect(meineAufgabenBefund({ todos: [], faelle: [] }).ruhig).toBe(true);
    expect(meineAufgabenBefund({ todos: null }).ruhigText).toMatch(/nicht gemessen/);
  });
  it("les tâches personnelles : le profil ou le compte, pas la tâche Team d'une autre personne", () => {
    const l = [{ id: "a", besitzerRolle: "lohn" }, { id: "b", besitzerId: "k1" }, { id: "c", besitzerRolle: "lohn", refTabelle: "team_nachrichten", besitzerId: "k9" }, { id: "d", besitzerRolle: "material" }];
    expect(eigeneAufgaben(l, { rolle: "lohn", id: "k1" }).map((t) => t.id)).toEqual(["a", "b"]);
    expect(eigeneAufgaben(null, {})).toBe(null);
  });
  it("AUS : rien rendu, rien lu ; AN : le panneau ; monté sur une ligne existante d'AufgabeSchirm, même nombre de lignes", () => {
    AUS_FREI(mitClient(h(MeineAufgabenZwilling, { ko: { gelesen: true, todos: AUFG_TODOS, entscheidungen: [] }, drole: "einsatzleiter" })));
    KARTE.an.add(SCHALTER);
    expect(mitClient(h(MeineAufgabenZwilling, { ko: { gelesen: true, todos: AUFG_TODOS, entscheidungen: [] }, drole: "einsatzleiter" }))).toContain("Meine Aufgaben nach Wirkung");
    expect(mitClient(h(MeineAufgabenZwilling, { ko: { gelesen: false, todos: [] }, drole: "einsatzleiter" }))).toContain("nicht gemessen");
    const f = "src/modules/todo/components/AufgabeSchirm.jsx";
    aufBestehenderZeile(f, "<MeineAufgabenZwilling ko={ko} drole={drole} kontoId={kontoId} />");
    aufBestehenderZeile(f, 'import MeineAufgabenZwilling from "../../zwillingRegler/verhalten/AufgabenZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("msgs : eine Nachricht wird eine Aufgabe an ihrem Objekt", () => {
  const befund = (x = {}) => anfrageAufgabenBefund({ msgs: MSGS, mitarbeiter: AUFG_MA, weeks: [WOCHE_KOMMEND], heute: "2026-12-13", jetzt: AUFG_JETZT, todos: AUFG_ANGELEGT, drole: "einsatzleiter", darf: true, rolleOk: true, ...x });
  it("la règle : anfrage avant une Schicht demain → rouge et anlegbar ; déjà Aufgabe → ok ; sans Schicht → pas d'objet, pas de geste", () => {
    const b = befund();
    expect(b.zeilen.map((z) => [z.wer, z.ton, z.frei])).toEqual([["Anna Beispiel", "rot", true], ["Bero Probe", "ok", false], ["Carl Muster", "info", false]]);
    expect(b.zeilen[1].grund).toBe("Aufgabe angelegt · offen");
    expect(b.zeilen[2].grund).toMatch(/kein Objekt/);
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 1, 1]);
    expect(befund({ msgs: [] }).ruhig).toBe(true);
  });
  it("la tâche : profil principal, objet = la Schicht (Frist, Baustelle), titre « Anfrage von … zur Schicht … », JAMAIS le texte du message ; la porte du module l'accepte", () => {
    const a = befund().zeilen[0].aufgabe;
    expect(a).toEqual({ titel: "Anfrage von Anna Beispiel zur Schicht Mo 14.12. 07:00 · Baustelle Nord", besitzerRolle: "einsatzleiter", quelle: "selbst", prioritaet: "kritisch", deadline: "2026-12-14", baustelle: "Baustelle Nord", clientRequestId: "msgs-anfrage:m1:2026-12-13T07:00:00Z" });
    expect(todoFehler(a)).toBe(null);
    expect(JSON.stringify(befund())).not.toContain("erfunden");   // le texte des messages (« erfunden ») ne sort jamais
    expect(anfrageAufgabe({ wer: "X", schicht: null, schluessel: "k", drole: "lohn" })).toBe(null);
    expect(anfrageAufgabe({ wer: "X", schicht: { iso: "2026-12-14" }, schluessel: "k", drole: "" })).toBe(null);
    // la clé est stable par anfrage (deux clics = une tâche, todoSpeichern rend la tâche née) et change avec une nouvelle anfrage après réponse
    expect(anfrageSchluessel(MSGS, "m1")).toBe("msgs-anfrage:m1:2026-12-13T07:00:00Z");
    expect(anfrageSchluessel(MSGS, "m4")).toBe("");
  });
  it("sans droit, sans rôle porteur ou tâches non lues : aucun geste, la raison est dite", () => {
    expect(befund({ darf: false }).zeilen[0]).toMatchObject({ frei: false, grund: "Keine Schreibrechte für Aufgaben & Berichte" });
    expect(befund({ rolleOk: false }).zeilen[0]).toMatchObject({ frei: false, grund: "Dieses Profil trägt keine Aufgaben" });
    expect(befund({ todos: null }).zeilen[0]).toMatchObject({ frei: false, grund: expect.stringMatching(/nicht gelesen/) });
  });
  it("AUS : rien rendu, rien lu ; AN : un bouton par anfrage anlegbar, et AUCUNE création au rendu ; monté sur une ligne existante de MsgsView", () => {
    const spei = vi.fn(async () => ({}));
    KO.wert = { gelesen: true, todos: AUFG_ANGELEGT, todoSpeichern: spei };
    const props = { msgs: MSGS, mitarbeiter: AUFG_MA, weeks: [WOCHE_KOMMEND], drole: "einsatzleiter", schreibRechte: null, heute: "2026-12-13", jetzt: AUFG_JETZT };
    AUS_FREI(mitClient(h(AnfrageAufgabenZwilling, props)));
    KARTE.an.add(SCHALTER);
    const html = mitClient(h(AnfrageAufgabenZwilling, props));
    expect(html.split("Als Aufgabe anlegen").length - 1).toBe(1);
    expect(html).toContain("Aufgabe angelegt · offen");
    expect(spei).not.toHaveBeenCalled();
    expect(r(h(AnfrageAufgabenAnsicht, { befund: anfrageAufgabenBefund({ msgs: [], mitarbeiter: AUFG_MA }) }))).toContain("Keine offene Anfrage");
    // l'écriture passe par la porte existante de la Koordination (useKoordination → koordinationRepository.todoSpeichern)
    const q = lies("src/modules/zwillingRegler/verhalten/AufgabenZwilling.jsx");
    expect(q).toMatch(/await ko\.todoSpeichern\(aufgabe\)/);
    expect(q).not.toMatch(/sSet|sGet|useAssistentMelden|melde\(/);
    const f = "src/modules/mitteilungen/MsgsView.jsx";
    aufBestehenderZeile(f, "<AnfrageAufgabenZwilling msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} drole={drole} schreibRechte={brettRechte} toast={toast}/>");
    aufBestehenderZeile(f, 'import { AnfrageAufgabenZwilling } from "../zwillingRegler/verhalten/AufgabenZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("berichte : der Tagesbericht ist mit dem vorbelegt, was wirklich getan wurde", () => {
  it("les faits mesurés du jour : Schichten par Baustelle, LN ; Konstat / Ist / Check-in non lus → « nicht gemessen » ; aucun nom de personne", () => {
    const f = tagesFakten({ week: WOCHE_LAUFEND, lnState: LN_STATE, datum: "2026-12-08" });
    expect(f).toMatchObject({ gemessen: true, schichten: 2, lnGelesen: true, lnDa: 1, lnFehlt: 0, konstatGemessen: false });
    const t = tagesberichtText(f);
    expect(t).toContain("Schichten im Plan: 2 an 1 Baustelle (Baustelle Nord 2)");
    expect(t).toContain("Durchführung: nicht gemessen");
    expect(t).toContain("Ist-Zeiten: nicht gemessen");
    expect(t).toContain("Check-in: nicht gemessen");
    expect(t).not.toMatch(/Anna|Bero/);
    expect(tagesFakten({ week: WOCHE_LAUFEND, lnState: undefined, datum: "2026-12-10" })).toMatchObject({ lnGelesen: false, schichten: 2 });
    expect(tagesberichtText(tagesFakten({ week: WOCHE_LAUFEND, lnState: undefined, datum: "2026-12-10" }))).toContain("Leistungsnachweise: nicht gemessen");
  });
  it("le geste pose le texte dans le champ (à la suite de ce qui est écrit), une seule fois ; Wochenbericht et jour hors semaine → calme", () => {
    const pos = vi.fn();
    const b = tagesberichtBefund({ week: WOCHE_LAUFEND, lnState: LN_STATE, datum: "2026-12-10", text: "Meine Notiz", uebernehmen: pos });
    expect(b.zahlen.map((z) => [z.n, z.ton])).toEqual([[2, "info"], ["–", "info"], [0, "ok"]]);   // S5 23.12 : f3 est reçu, pas encore relu : il ne « fehlt » pas (ln/lnZahlen1223.js)
    b.aktion.los();
    expect(pos).toHaveBeenCalledWith(expect.stringMatching(/^Meine Notiz\n\nAus dem Tag \(Do 10\.12\.\):/));
    const neu = pos.mock.calls[0][0];
    const zweimal = tagesberichtBefund({ week: WOCHE_LAUFEND, lnState: LN_STATE, datum: "2026-12-10", text: neu, uebernehmen: pos });
    expect(zweimal.aktion.grund).toMatch(/schon/);
    expect(tagesberichtBefund({ week: WOCHE_LAUFEND, datum: "2026-12-10", periode: "woche" }).ruhig).toBe(true);
    expect(tagesberichtBefund({ week: WOCHE_KOMMEND, datum: "2026-12-10" }).ruhigText).toMatch(/nicht in der geöffneten Woche/);
  });
  it("row 108 : Ist-Zeiten comptées par Einsatz (heures nettes), Check-in compté par la référence du jour ; aucun nom ; une source non lue → « nicht gemessen »", () => {
    const f = tagesFakten({ week: AUFG_WOCHE, lnState: LN_STATE, datum: "2026-12-10", ist: AUFG_IST, checkin: AUFG_CHECKIN });
    expect(f).toMatchObject({ schichten: 2, istGelesen: true, istErfasst: 1, istMinuten: 480, checkinGelesen: true, checkinVorOrt: 1, checkinUnterwegs: 0, checkinOhne: 1 });
    const t = tagesberichtText(f);
    expect(t).toContain("· Ist-Zeiten: 1 von 2 Schichten erfasst, 8 Std.");
    expect(t).toContain("· Check-in: 1 vor Ort, 1 ohne Check-in");
    expect(t).not.toMatch(/Carl|Dora|m3|m4|€|krank/i);
    // la ligne de check-in d'un autre jour (m1, mardi) ne compte pas le jeudi ; « unterwegs » se dit à part
    const u = tagesFakten({ week: AUFG_WOCHE, datum: "2026-12-10", ist: { ist: { "07.12-13.12.26_1_3_0": { von: "22:00", bis: "06:00", pause: "0:45" } } }, checkin: [{ ref: "07.12-13.12.26:1:3:m4", unterwegsAm: "2026-12-10T05:40:00Z" }] });
    expect(u).toMatchObject({ istErfasst: 1, istMinuten: 435, checkinVorOrt: 0, checkinUnterwegs: 1, checkinOhne: 1 });
    expect(tagesberichtText(u)).toContain("Ist-Zeiten: 1 von 2 Schichten erfasst, 7,3 Std.");
    expect(tagesberichtText(u)).toContain("Check-in: 0 vor Ort, 1 unterwegs, 1 ohne Check-in");
    // lu mais vide : 0 erfasst (pas « nicht gemessen ») ; non lu : « nicht gemessen »
    expect(tagesberichtText(tagesFakten({ week: AUFG_WOCHE, datum: "2026-12-10", ist: { anwesen: null, ist: null, durchfuehrung: null }, checkin: [] }))).toMatch(/Ist-Zeiten: 0 von 2 Schichten erfasst, 0 Std\.[\s\S]*Check-in: 0 vor Ort, 2 ohne Check-in/);
    const n = tagesberichtText(tagesFakten({ week: AUFG_WOCHE, datum: "2026-12-10", ist: null, checkin: null }));
    expect(n).toContain("Ist-Zeiten: nicht gemessen");
    expect(n).toContain("Check-in: nicht gemessen");
    // une semaine sans maId effectif : la référence du téléphone ne se construit pas → « nicht zuordenbar », jamais « ohne Check-in »
    expect(tagesFakten({ week: WOCHE_LAUFEND, datum: "2026-12-10", checkin: AUFG_CHECKIN })).toMatchObject({ checkinVorOrt: 0, checkinOhne: 0, checkinUnzuordenbar: 2 });
    expect(tagesberichtText(tagesFakten({ week: WOCHE_LAUFEND, datum: "2026-12-10", checkin: AUFG_CHECKIN }))).toContain("Check-in: 0 vor Ort, 0 ohne Check-in, 2 ohne Konto nicht zuordenbar");
    const b = tagesberichtBefund({ week: AUFG_WOCHE, lnState: LN_STATE, datum: "2026-12-10", ist: AUFG_IST, checkin: AUFG_CHECKIN });
    expect(b.zahlen).toHaveLength(3);   // la bande des chiffres tient au téléphone : Ist et Check-in sont des lignes
    expect(b.zeilen.slice(0, 2).map((z) => [z.wer, z.grund, z.ton])).toEqual([["Ist-Zeiten", "1 von 2 erfasst, 8 Std.", "orange"], ["Check-in", "1 vor Ort, 1 ohne Check-in", "orange"]]);
  });
  it("AUS : rien rendu, rien lu ; AN : la proposition ; montée sur une ligne existante de la TodoEcke, même nombre de lignes", () => {
    const f0 = { periode: "tag", datum: "2026-12-10", text: "" };
    AUS_FREI(r(h(TagesberichtVorschlag, { f: f0, patch: () => {}, drole: "einsatzleiter", week: WOCHE_LAUFEND, lnState: LN_STATE })));
    AUS_FREI(mitClient(h(TagesberichtVorschlag, { f: f0, patch: () => {}, drole: "einsatzleiter", week: WOCHE_LAUFEND, lnState: LN_STATE })));
    KARTE.an.add(SCHALTER);
    expect(r(h(TagesberichtVorschlag, { f: f0, patch: () => {}, week: WOCHE_LAUFEND, lnState: LN_STATE }))).toContain("Aus dem Tag übernehmen");
    // AN, rien encore rendu par les lectures : Ist et Check-in « nicht gemessen » ; faits donnés : comptés
    expect(r(h(TagesberichtVorschlag, { f: f0, patch: () => {}, drole: "einsatzleiter", week: WOCHE_LAUFEND, lnState: LN_STATE }))).toMatch(/Ist-Zeiten[\s\S]*nicht gemessen[\s\S]*Check-in[\s\S]*nicht gemessen/);
    expect(r(h(TagesberichtVorschlag, { f: f0, patch: () => {}, week: AUFG_WOCHE, lnState: LN_STATE, ist: AUFG_IST, checkin: AUFG_CHECKIN }))).toMatch(/1 von 2 erfasst, 8 Std\.[\s\S]*1 vor Ort, 1 ohne Check-in/);
    expect(r(h(TagesberichtVorschlag, { f: { ...f0, periode: "woche" }, patch: () => {}, week: WOCHE_LAUFEND }))).toBe("");
    const f = "src/modules/todo/components/TodoEcke.jsx";
    aufBestehenderZeile(f, "<TagesberichtVorschlag f={f} patch={patch} drole={drole} />");
    aufBestehenderZeile(f, 'import TagesberichtVorschlag from "../../zwillingRegler/verhalten/TagesberichtZwilling.jsx";');
    zeilenGleich(f);
    // le module Tagesbericht n'est pas touché, et aucune clé interdite n'est lue
    const neu = ["aufgabenZwilling.js", "AufgabenZwilling.jsx", "TagesberichtZwilling.jsx"].map((d) => lies(`src/modules/zwillingRegler/verhalten/${d}`)).join("\n");
    expect(neu).not.toMatch(/tagesbericht:(datenschutz|aufbewahrung_loeschen|design)|ui:responsive_gesamt|modules\/tagesbericht\//);
  });
});

describe("scènes", () => {
  it("chaque scène du groupe se calcule sans erreur", () => {
    for (const [v, l] of Object.entries(SZENEN_AUFGABEN)) for (const s of l) { if (s.rechne) expect(() => s.rechne(s.daten), v).not.toThrow(); else expect(s.el, v).toBeTruthy(); }
  });
});
