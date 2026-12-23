// ============================================================
//  S8 · ÉTAGE KETTE — DE LA QUESTION AU GESTE, PAR LA PORTE DE L'HÔTE.
//  (Concept concret v1 §3 ; entreprise vivante v1 §11 : Faktenraum →
//   Formulation → Geste ; Wortlaut 268 et Wortlaut 274 ; décision 56.)
//
//  Banc de logique et de rendu serveur : il ne voit aucun navigateur, et ne
//  dit jamais « PASS » pour un écran.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang } from "../../../i18n.js";
import { frageStellen, frageSchluessel } from "../faktenraum.js";
import { formulieren, SATZ } from "../formulierung.js";
import { gesteAusfuehren, GESTE_REFUS, ASSISTENT_AKTION } from "../geste.js";
import { AKTION_LABEL } from "../../../modules/verlauf/aktionen.js";
import { DROLE_LABEL } from "../../roles.js";
import AssistentFrage from "../../../modules/assistent/components/AssistentFrage.jsx";
import { ASSISTENT_ANKER } from "../../../modules/assistent/anker.js";
import { welt, EINSATZLEITUNG, LN_MANAGEMENT, MALIK, LN_STATE, FRAGE_1, FRAGE_2, FRAGE_3 } from "./s8-welt.js";

afterEach(() => { setActiveLang("de"); });

const MAPPE_QUELLEN = { jetzt: new Date(2026, 8, 30, 10), lnState: LN_STATE, dokumente: [],
  materialErwartet: [{ name: "Warnweste" }], materialBeiMir: [] };

/** Les portes de l'hôte, enregistreuses. `sende` peut refuser comme la
 *  garde `torWache("meldungen")` le ferait. */
function tueren({ refuse = null } = {}) {
  const log = { gesendet: [], spur: [], navigation: [] };
  return {
    log,
    sende: async (n) => { if (refuse) throw new Error(refuse); log.gesendet.push(n); return { ...n, id: n.id }; },
    logEreignis: async (ev) => { log.spur.push(ev); },
    gehZu: (z) => { log.navigation.push(z); },
  };
}

describe("S8 · KETTE ① — la question, la phrase, la cloche à Malik", () => {
  const r = frageStellen(FRAGE_1.de, EINSATZLEITUNG, welt());
  const f = formulieren(r, "de");
  it("la formulation dit les quatre situations du tableau, la proposition et ses limites", () => {
    const texte = f.saetze.map((s) => s.text).join("\n");
    expect(texte).toMatch(/Adel Muster: Funktion und Nachweise passen/);
    expect(texte).toMatch(/Stefan Beispiel: zwischen dieser und der benachbarten Schicht liegen nur 7 Stunden Ruhe/);
    expect(texte).toMatch(/Ion Muster: ein Nachweis für diese Funktion ist an diesem Tag abgelaufen\. Gesperrt ist die Person nicht\./);   // 23.12 : la porte du plan le laisse passer, aucune Sperre activée
    expect(texte).toMatch(/Malik Beispiel: Funktion passt; Verfügbarkeit nicht angegeben/);
    expect(texte).toMatch(/Gerda Beispiel: nicht einplanbar \(Urlaub genehmigt\)/);
    expect(texte).toMatch(/Adel Muster ist der vorgeschlagene Kandidat nach den aktuell vorliegenden Daten/);
    expect(texte).toMatch(/Der Fahrweg ist geschätzt; er bleibt zu prüfen/);
    expect(texte).toMatch(/Die Einplanung muss auf dem üblichen Weg bestätigt werden/);
  });
  it("chaque phrase porte sa source ; les limites sont marquées", () => {
    expect(f.saetze.every((s) => s.quelle && s.quelleText)).toBe(true);
    expect(f.saetze.filter((s) => s.grenze).map((s) => s.schluessel)).toEqual(expect.arrayContaining([
      SATZ.wk_fahrweg_geschaetzt, SATZ.wk_bestaetigen, SATZ.wk_regel, SATZ.wk_jahr_wochen,
    ]));
  });
  it("« Demander à Malik » part par la porte des cloches, avec le NOM de la personne qui agit", async () => {
    const t = tueren();
    const g = f.gesten.find((x) => x.id === "fragen");
    expect(g.text).toBe("Malik Beispiel fragen");
    const res = await gesteAusfuehren(g, { akteur: { name: "Erika Muster", rolle: "einsatzleiter" }, tueren: t, frage: frageSchluessel(r) });
    expect(res).toMatchObject({ ok: true, art: "meldung", spur: true });
    expect(t.log.gesendet).toHaveLength(1);
    expect(t.log.gesendet[0]).toMatchObject({ an: "ma:ma-malik", von: "Erika Muster", titel: "Verfügbarkeit angefragt" });
    expect(t.log.spur[0]).toMatchObject({ aktion: ASSISTENT_AKTION, akteur: "Erika Muster", rolle: "einsatzleiter" });
    // Jamais un libellé de rôle à la place d'une personne.
    expect(Object.values(DROLE_LABEL)).not.toContain(t.log.spur[0].akteur);
  });
  it("un geste sans nom de personne se refuse AVANT d'écrire", async () => {
    const t = tueren();
    const g = f.gesten.find((x) => x.id === "fragen");
    const res = await gesteAusfuehren(g, { akteur: { rolle: "einsatzleiter" }, tueren: t });
    expect(res).toMatchObject({ ok: false, refus: GESTE_REFUS.ohne_akteur });
    expect(t.log.gesendet).toHaveLength(0);
  });
  it("la garde de la porte refuse : son motif revient tel quel, rien n'est tracé", async () => {
    const motiv = "Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Meldungen“ nicht schreiben";
    const t = tueren({ refuse: motiv });
    const res = await gesteAusfuehren(f.gesten.find((x) => x.id === "fragen"), { akteur: { name: "Erika Muster" }, tueren: t });
    expect(res).toMatchObject({ ok: false, refus: { code: "tuer_verweigert", text: motiv } });
    expect(t.log.spur).toHaveLength(0);
  });
  it("sans porte du journal, la cloche ne part pas (la trace n'est pas facultative)", async () => {
    const t = tueren();
    const res = await gesteAusfuehren(f.gesten.find((x) => x.id === "fragen"), {
      akteur: { name: "Erika Muster" }, tueren: { sende: t.sende, gehZu: t.gehZu } });
    expect(res.refus).toBe(GESTE_REFUS.ohne_tuer);
    expect(t.log.gesendet).toHaveLength(0);
  });
  it("« Préparer le remplacement » ne fait que NAVIGUER : aucune écriture", async () => {
    const t = tueren();
    const res = await gesteAusfuehren(f.gesten.find((x) => x.id === "ersatz_vorbereiten"), { akteur: { name: "Erika Muster" }, tueren: t });
    expect(res).toMatchObject({ ok: true, art: "navigation" });
    expect(t.log.navigation).toEqual([{ view: "plan", weekTag: "KW40", tag: 4 }]);
    expect(t.log.gesendet).toHaveLength(0);
  });
  it("le code d'action de la trace a son libellé au journal (k1676)", () => {
    expect(AKTION_LABEL[ASSISTENT_AKTION]).toBeTruthy();
  });
});

describe("S8 · KETTE ② et ③ — le LN-Manager et la Sakra", () => {
  it("le LN : un dossier par période, le mercredi à confirmer, et la limite « kein zweiter »", () => {
    const f = formulieren(frageStellen(FRAGE_2.de, LN_MANAGEMENT, welt()), "de");
    const texte = f.saetze.map((s) => s.text).join("\n");
    expect(texte).toMatch(/KW 40\/2026, Musterbahn: 3 Dossiers betroffen/);
    expect(texte).toMatch(/Musterstadt West: die Ist-Stunden vom Mittwoch, 30\. September sind noch zu bestätigen/);
    expect(texte).toMatch(/Es wird kein zweiter Leistungsnachweis angelegt/);
    expect(f.gesten.map((g) => g.id)).not.toContain("anlegen");
  });
  it("la Sakra : sa Schicht, le Nachweis à déposer, le matériel, ce qui n'est pas mesuré", () => {
    const f = formulieren(frageStellen(FRAGE_3.de, MALIK, welt({ mappeQuellen: MAPPE_QUELLEN })), "de");
    const texte = f.saetze.map((s) => s.text).join("\n");
    expect(texte).toMatch(/Deine Schicht heute: Musterstadt West, 22:00-06:00/);
    expect(texte).toMatch(/Der Leistungsnachweis dieses Tages ist noch abzugeben/);
    expect(texte).toMatch(/Erwartetes Material: Warnweste/);
    expect(texte).toMatch(/Nicht gemessen: Einweisung/);
    expect(texte).not.toMatch(/Ion Muster/);
  });
});


/** Toutes les phrases neuves que l'assistant peut montrer. */


describe("S8 · l'écran (rendu serveur, pas un navigateur) — classes existantes, ancres", () => {
  it("le champ se rend avec ses ancres fixes et le placeholder de la question de l'hôte", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, {
      kontext: MALIK, welt: () => welt({ mappeQuellen: MAPPE_QUELLEN }), beispiele: ["was_fehlt"] }));
    for (const a of ["assistent.feld", "assistent.eingabe", "assistent.fragen"]) expect(html).toContain(`data-anker="${a}"`);
    expect(html).toContain("Was fehlt für meine Schicht?");
    expect(html).toMatch(/class="card[ "]/);
    expect(ASSISTENT_ANKER).toContain("assistent.antwort");
  });
  });
