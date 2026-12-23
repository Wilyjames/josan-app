// ============================================================
//  S7 · BANC DE CHAÎNE (second étage) — « Machbarkeit prüfen », du panneau
//  de la fiche du projet jusqu'à la variante tracée (Wortlaut 268, Wortlaut
//  274 ; concept concret v1 §1, entreprise vivante v1 §8).
//
//  CE QUE CE BANC TIENT : le panneau RENDU par `renderToStaticMarkup` sur le
//  monde inventé de Musterstadt (structure, ancres, phrases), puis les trois
//  portes du projet jouées sur le magasin de démonstration (MEM) : la
//  variante, l'acceptation sous conditions, l'écart. CE QU'IL NE TIENT PAS :
//  aucun pixel, aucun clic réel. Un banc n'est pas un navigateur ; rien de
//  vert ici n'est une preuve d'écran.
// ============================================================
import { euro } from "../../../lib/format.js";
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { projekteRepository } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import MachbarkeitPanel, { MachbarkeitSimulation } from "../components/MachbarkeitPanel.jsx";
import { machbarkeit, anfrageSchnappschuss, MACHBARKEIT_TEXT } from "../../../lib/zwilling/machbarkeit.js";
import { MACHBARKEIT_ANKER, MACHBARKEIT_WIRT_ANKER } from "../../../lib/zwilling/anker.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const SCHIRM = readFileSync(join(HIER, "..", "components", "ProjekteBereich.jsx"), "utf8");
const PANEL = readFileSync(join(HIER, "..", "components", "MachbarkeitPanel.jsx"), "utf8");
const ancren = (html) => [...String(html).matchAll(/data-anker="([^"]*)"/g)].map((m) => m[1]);
const TYP = "machbarkeit_angenommen";

const projektVon = (w) => ({ id: "p-muster-42", titel: "Auftrag A-MUSTER-42", kunde: "Muster AG",
  preise: { ...w.preise.projekt.preise }, baustellen: ["Musterstadt"], varianten: [] });

function cache(w) {
  queryClient.clear();
  queryClient.setQueryData(["verwaltung", "uebersicht"], { maDokumente: w.dokumente.maDokumente, dokumentTypen: w.dokumente.dokumentTypen, schulungen: [] });   // 23.12 : la Sperre de la Musterstadt
  queryClient.setQueryData(["material", "inventar"], { ...w.material });
  queryClient.setQueryData(["unterkunft", "entscheidungen"], w.unterkuenfte.entscheidungen);
  queryClient.setQueryData(["unterkunft", "entscheidung-regeln"], {});
}
const rendre = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const sdVon = (w) => ({ ...w.sd, verbrauch: 8, preis: 1.875 });

describe("① le panneau rendu : le tableau du §1, les options, le comparatif", () => {
  const w = welt();
  const avant = JSON.stringify(w.weeks);
  cache(w);
  const html = rendre(<MachbarkeitSimulation lauf={{ auftrag: w.auftrag, jetzt: w.jetzt }} projekt={projektVon(w)}
    weeks={w.weeks} sd={sdVon(w)} verf={w.verf} antraege={w.antraege} qualis={w.dokumente.qualis}
    katalogKunde={{}} darfSpeichern akteur="Petra Beispiel" toast={() => {}} />);

  it("chaque zone porte son ancre, et une ligne par point examiné (six)", () => {
    const a = ancren(html);
    for (const x of ["machbarkeit.simulation", "machbarkeit.stand", "machbarkeit.tabelle", "machbarkeit.optionen",
      "machbarkeit.wirtschaft", "machbarkeit.variante", "machbarkeit.variante.speichern",
      "machbarkeit.option-A", "machbarkeit.option-B", "machbarkeit.option-C"]) expect(a, x).toContain(x);
    expect(a.filter((x) => x.startsWith("machbarkeit.zeile-"))).toEqual(
      ["machbarkeit.zeile-0", "machbarkeit.zeile-1", "machbarkeit.zeile-2", "machbarkeit.zeile-3", "machbarkeit.zeile-4", "machbarkeit.zeile-5"]);
    for (const x of a) expect(x, "une ancre ne porte ni chiffre de donnée ni texte traduit").toMatch(/^machbarkeit\.[a-z.]+(-([0-9]|[ABC]))?$/);
  });
  it("la ligne BÜP nomme mardi et mercredi ; l'option A nomme la vacation découverte à Beispielhausen", () => {
    expect(html).toContain("325 BÜP");
    expect(html).toContain("Di 13.10.");
    expect(html).toContain("Mi 14.10.");
    expect(html).toContain("dort aufgedeckt");
    expect(html).toContain("Beispielhausen");
    expect(html).toContain(MACHBARKEIT_TEXT.OPTION_A_KEIN_ERSATZ);
  });
  it("l'option B dit « Preis fehlt », l'option C rend les trois nuits réalisables", () => {
    expect(html).toContain(MACHBARKEIT_TEXT.PREIS_FEHLT);
    expect(html).toContain("Mo 12.10., Do 15.10., Fr 16.10.");
  });
  it("le comparatif rend les deux résultats, et le contrat se lit", () => {
    const r = machbarkeit({ ...w, unterkuenfte: { ...w.unterkuenfte, regeln: {} } });
    const ergebnisse = [r.wirtschaft.spalten.pendeln.ergebnis, r.wirtschaft.spalten.unterkunft.ergebnis];
    expect(ergebnisse.every((x) => typeof x === "number")).toBe(true);
    // 04.11.2026 · AUD-D17-301 : le montant se lit sous la forme de la maison (`euro`, point de milliers de-DE).
    for (const e of ergebnisse) expect(html).toContain(euro(e));
    expect(html).toContain(MACHBARKEIT_TEXT.FREMD_NICHT_ENTHALTEN);
    expect(html).toContain(MACHBARKEIT_TEXT.ANGEBOT_ZU_BESTAETIGEN);
    expect(html).toContain(MACHBARKEIT_TEXT.SIMULATION);
    expect(html).toContain(MACHBARKEIT_TEXT.PLAN_UNVERAENDERT);
  });
  it("aucun code n'arrive à l'écran comme un mot (les sources de prix et les champs ont leurs phrases)", () => {
    expect(html).not.toMatch(/\(angebot\)|\(erfahrung\)|\(angegeben\)/);
    expect(html).toContain("aus dem Angebot");
  });
  it("le rendu n'a pas touché la semaine (octet pour octet)", () => {
    expect(JSON.stringify(w.weeks)).toBe(avant);
  });
  it("sans droit d'écriture, le geste « Variante speichern » n'est pas posé (S38)", () => {
    const h = rendre(<MachbarkeitSimulation lauf={{ auftrag: w.auftrag, jetzt: w.jetzt }} projekt={projektVon(w)}
      weeks={w.weeks} sd={sdVon(w)} verf={w.verf} antraege={w.antraege} qualis={w.dokumente.qualis}
      katalogKunde={{}} darfSpeichern={false} toast={() => {}} />);
    expect(ancren(h)).not.toContain("machbarkeit.variante.speichern");
  });
});

describe("② la porte de l'hôte et les sources que l'hôte doit donner", () => {
  it("avant le clic : l'Anfrage et le bouton, aucune lecture lourde (pas de simulation)", () => {
    const w = welt();
    cache(w);
    const html = rendre(<MachbarkeitPanel projekt={projektVon(w)} weeks={w.weeks} sd={sdVon(w)} drole="chefin" toast={() => {}} />);
    const a = ancren(html);
    expect(a).toEqual(expect.arrayContaining(["machbarkeit.panel", "machbarkeit.anfrage", "machbarkeit.pruefen"]));
    expect(a).not.toContain("machbarkeit.simulation");
    expect(html).toContain("Machbarkeit prüfen");
  });
  it("la fiche du projet monte le panneau sous son ancre et lui passe les trois sources de l'hôte", () => {
    expect(SCHIRM).toContain(`data-anker="${MACHBARKEIT_WIRT_ANKER}"`);
    expect(SCHIRM).toMatch(/<MachbarkeitPanel key=\{projekt\.id\}[\s\S]{0,400}verf=\{verf\} antraege=\{antraege\} qualis=\{qualis\}/);
    expect(MACHBARKEIT_WIRT_ANKER).toBe("machbarkeit.tor");
  });
  it("chaque ancre de la liste partagée existe dans le composant (une liste, trois lecteurs)", () => {
    for (const x of MACHBARKEIT_ANKER) expect(PANEL, x).toContain(`data-anker="${x}"`);
  });
});

describe("③ les trois portes : la variante tracée, l'acceptation, l'écart", () => {
  const w = welt();
  const ergebnis = machbarkeit(w);
  const anfrage = anfrageSchnappschuss(w.auftrag);

  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    const reste = await notificationsRepository.meldungenVomTyp([TYP]);
    await notificationsRepository.zurueckziehenAlle(reste.map((m) => m.id));
    await sSet(PROJEKTE_KEY, [projektVon(w)]);
    await sSet("state:weeks", w.weeks);
  });
  const projekt = async () => (await sGet(PROJEKTE_KEY, [])).find((p) => p.id === "p-muster-42");
  const log = async (aktion) => (await sGet(EVENTLOG_KEY, [])).filter((e) => e.aktion === aktion);

  it("« enregistrer une variante » : au projet, au Verlauf (qui, quand, pourquoi), et RIEN dans state:weeks", async () => {
    const vorher = JSON.stringify(await sGet("state:weeks", null));
    const v = await projekteRepository.varianteSpeichern("p-muster-42",
      { option: "C", grund: "Kunde fragt drei Nächte an", ergebnis, anfrage }, "Petra Beispiel");
    expect(v).toMatchObject({ option: "C", status: "erfasst", erfasstVon: "Petra Beispiel", grund: "Kunde fragt drei Nächte an" });
    expect(v.schnappschuss.option_C.naechte).toEqual(["2026-10-12", "2026-10-15", "2026-10-16"]);
    expect(v.anfrage.funktionen).toEqual([{ code: "150", anzahl: 1 }, { code: "100", anzahl: 2 }, { code: "325", anzahl: 1 }]);
    expect((await projekt()).varianten).toHaveLength(1);
    const [e] = await log("machbarkeit_variante_gespeichert");
    expect(e).toMatchObject({ akteur: "Petra Beispiel", grund: "Kunde fragt drei Nächte an", nachher: "Variante C",
      ref: { projektId: "p-muster-42", varianteId: v.id, option: "C" } });
    expect(e.ts).toBeTruthy();
    expect(JSON.stringify(await sGet("state:weeks", null))).toBe(vorher);
  });
  it("un libellé de profil n'est pas une personne : la variante n'a pas d'auteur plutôt qu'un faux", async () => {
    const v = await projekteRepository.varianteSpeichern("p-muster-42", { option: "plan", grund: "Info", ergebnis, anfrage }, "Geschäftsführung");
    expect(v.erfasstVon).toBeNull();
  });
  it("le second clic sur le même choix rend la même variante, sans seconde ligne", async () => {
    const a = await projekteRepository.varianteSpeichern("p-muster-42", { option: "B", grund: "Fremd anfragen", ergebnis, anfrage }, "Petra Beispiel");
    const b = await projekteRepository.varianteSpeichern("p-muster-42", { option: "B", grund: "Fremd anfragen", ergebnis, anfrage }, "Petra Beispiel");
    expect(b.id).toBe(a.id);
    expect((await projekt()).varianten).toHaveLength(1);
    expect(await log("machbarkeit_variante_gespeichert")).toHaveLength(1);
  });
  it("sans motif, ou sans simulation, la porte refuse en nommant", async () => {
    await expect(projekteRepository.varianteSpeichern("p-muster-42", { option: "C", grund: " ", ergebnis, anfrage }, "Petra Beispiel"))
      .rejects.toThrow("Grund ist Pflicht");
    await expect(projekteRepository.varianteSpeichern("p-muster-42", { option: "C", grund: "x", ergebnis: null, anfrage }, "Petra Beispiel"))
      .rejects.toThrow("Keine Simulation");
  });
  it("accepter sous conditions : la Geschäftsführung seule ; sans profil ni condition, refus nommé", async () => {
    const v = await projekteRepository.varianteSpeichern("p-muster-42", { option: "B", grund: "BÜP extern", ergebnis, anfrage }, "Petra Beispiel");
    const bed = { bedingungen: ["BÜP Di/Mi durch Fremdleistung, Preis vor Zusage"], grund: "Kunde braucht alle fünf Nächte" };
    await expect(projekteRepository.varianteAnnehmen("p-muster-42", v.id, bed, "Petra Beispiel"))
      .rejects.toThrow("Keine Berechtigung");
    await expect(projekteRepository.varianteAnnehmen("p-muster-42", v.id, bed, "Petra Beispiel", { drole: "projektmanager", schreibRechte: null }))
      .rejects.toThrow("Keine Berechtigung");
    await expect(projekteRepository.varianteAnnehmen("p-muster-42", v.id, { bedingungen: [], grund: "x" }, "Gerda Muster", { drole: "chefin", schreibRechte: null }))
      .rejects.toThrow("Mindestens eine Bedingung ist Pflicht");
    const a = await projekteRepository.varianteAnnehmen("p-muster-42", v.id, bed, "Gerda Muster", { drole: "chefin", schreibRechte: null });
    expect(a).toMatchObject({ status: "angenommen", angenommenVon: "Gerda Muster", bedingungen: bed.bedingungen, annahmeGrund: bed.grund });
    const [e] = await log("machbarkeit_variante_angenommen");
    expect(e).toMatchObject({ akteur: "Gerda Muster", grund: bed.grund, vorher: "Variante B", nachher: bed.bedingungen[0] });
    // Qui reçoit : la Koordination, avec une PHRASE allemande et la vue projekte.
    const [g] = await notificationsRepository.meldungenVomTyp([TYP]);
    expect(g).toMatchObject({ an: "dispo:teamleiter", id: "mb-ann:" + v.id, ziel: { view: "projekte" } });
    expect(g.titel, "un titre FIXE : la cloche se traduit (n°163)").toBe("Auftrag unter Bedingungen angenommen — Wochenplan noch nicht geändert");
    expect(g.text).toBe("Auftrag A-MUSTER-42 · " + bed.bedingungen[0]);
    // Une seconde acceptation ne réécrit pas la première.
    await expect(projekteRepository.varianteAnnehmen("p-muster-42", v.id, bed, "Gerda Muster", { drole: "chefin", schreibRechte: null }))
      .rejects.toThrow("bereits angenommen");
  });
  it("l'écart : motif obligatoire ; une variante acceptée ne s'écarte que par qui accepte, et sa cloche part avec elle", async () => {
    const v = await projekteRepository.varianteSpeichern("p-muster-42", { option: "C", grund: "drei Nächte", ergebnis, anfrage }, "Petra Beispiel");
    await projekteRepository.varianteAnnehmen("p-muster-42", v.id, { bedingungen: ["nur Mo, Do, Fr"], grund: "Kunde einverstanden" },
      "Gerda Muster", { drole: "chefin", schreibRechte: null });
    await expect(projekteRepository.varianteVerwerfen("p-muster-42", v.id, "", "Petra Beispiel")).rejects.toThrow("Grund ist Pflicht");
    await expect(projekteRepository.varianteVerwerfen("p-muster-42", v.id, "Kunde abgesprungen", "Petra Beispiel", { drole: "projektmanager", schreibRechte: null }))
      .rejects.toThrow("Keine Berechtigung");
    const x = await projekteRepository.varianteVerwerfen("p-muster-42", v.id, "Kunde abgesprungen", "Gerda Muster", { drole: "chefin", schreibRechte: null });
    expect(x).toMatchObject({ status: "verworfen", verworfenVon: "Gerda Muster", verwerfGrund: "Kunde abgesprungen" });
    expect((await projekt()).varianten[0].schnappschuss.option_C.naechte, "la trace reste lisible").toHaveLength(3);
    expect(await notificationsRepository.meldungenVomTyp([TYP])).toEqual([]);
    expect(await log("machbarkeit_variante_verworfen")).toHaveLength(1);
  });
  it("chaque code d'action émis a son libellé allemand (K-1676)", () => {
    for (const k of ["machbarkeit_variante_gespeichert", "machbarkeit_variante_angenommen", "machbarkeit_variante_verworfen"])
      expect(AKTION_LABEL[k], k).toMatch(/^Machbarkeit: /);
  });
});
