// BANC (vert sur la prod 145305cc56, la faute est corrigée) : « Klärung » de la Zeiterfassung est offert à l'Einsatzleitung et mène à une vue refusée — à verdir par la correction dans src/modules/zeitbefund/components/Zeiterfassung.jsx (l. 1029, 50, 1285)
// ============================================================
//  PARCOURS 022 (11.11.2026) · Einsatzleiter · Leistungsnachweise et heures.
//
//  GESTE JOUÉ (build de prod local, monde de banc PGlite, Playwright,
//  1366×768) : Kommunikation › Durchführung › 🕐 Zeiterfassung › Karlsruhe
//  Gbf 09.11.2026, ligne d'une personne (erfunden) › « Klärung » (actif,
//  badge « 1 »). Obtenu : deux toasts, « Klärung im LN-Management · <Name> »
//  ET « Leistungsnachweise — Diese Ansicht ist für dein Profil nicht
//  freigegeben (Einsatzleitung) », la vue ne change pas, et le Verlauf trace
//  un `zugriff_verweigert` (ref « ln ») à chaque clic. Le bouton promet un
//  geste que le profil n'a pas (DISPO_ALLOW.einsatzleiter n'a pas « ln » ;
//  même chose pour « lohn », qui monte la même Zeiterfassung).
//  ATTENDU (règle « kein sichtbarer Menüpunkt ohne Recht », 27.10.2026) : pour
//  un profil sans la vue « ln », « Klärung » est fermé et dit pourquoi ; le
//  compteur de Klärungen ouvertes reste lisible.
//
//  CAUSE : l'hôte (src/legacy/App.jsx:5776, 5868, 5879) passe
//  `onKlaerung={zbKlaerungOeffnen}` (App.jsx:4305 → `go("ln")`) à tout profil ;
//  Zeiterfassung.jsx:1029 le transmet tel quel à chaque ligne, et la ligne
//  (l. 1284) n'est fermée que sans `onKlaerung`.
//
//  CORRECTION PROPOSÉE (module zeitbefund, App.jsx intact, nombre de lignes
//  inchangé) :
//   l. 50  `import { siehtLohnJePerson } from "../../../lib/roles.js";` →
//          `import { siehtLohnJePerson, DISPO_ALLOW } from "../../../lib/roles.js";`
//   l. 1029 `onKlaerung={onKlaerung} />` →
//          `onKlaerung={(DISPO_ALLOW[drole] || []).includes("ln") ? onKlaerung : null} />`
//   l. 1285 le motif du bouton fermé : `tt("Klärungen führt das LN-Management — von hier aus nicht erreichbar.")`
//   (ou, côté hôte, `onKlaerung={allow.includes("ln")?zbKlaerungOeffnen:null}`
//   aux trois lignes d'App.jsx, une pour une — `allow` connaît aussi la
//   droleList ; le banc ci-dessous juge alors la ligne montée par l'hôte).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell, DISPO_ALLOW } from "../../lib/roles.js";
import { leererZeitbefund } from "../../modules/zeitbefund/logic.js";
import Zeiterfassung from "../../modules/zeitbefund/components/Zeiterfassung.jsx";

function befund() {
  const zb = leererZeitbefund({ sid: "S-P022", tag: "2026-11-09", person: { name: "Testperson Fiktiv" },
    ort: { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 1 } });
  zb.plan = { von: "07:00", bis: "15:00", netto: 450, funktion: "150 SA", baustelle: "OT-PRÜFSTAND", kunde: null, status: null };
  return zb;
}
const montiert = (drole) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h(Zeiterfassung, { zeitbefunde: [befund()], sicht: "durchfuehrung", drole, klaerungen: [],
    anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {},
    // exactement ce que l'hôte passe à tout profil (App.jsx:5776) : un saut vers « ln »
    onKlaerung: () => {} })));
const klaerungKnopf = (html) => {
  const a = html.indexOf('data-anker="ze-klaerung"');
  expect(a, "le bouton Klärung est monté").toBeGreaterThan(-1);
  const debut = html.lastIndexOf("<button", a);
  return html.slice(debut, html.indexOf(">", a) + 1);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("PARCOURS 022 · P022-2 · « Klärung » ne mène pas à une vue refusée", () => {
  it("le fait : l'Einsatzleitung n'a pas la vue « ln » (et la Durchführung, oui)", () => {
    expect(DISPO_ALLOW.einsatzleiter).not.toContain("ln");
    expect(DISPO_ALLOW.einsatzleiter).toContain("durchfuehrung");
  });

  it("Einsatzleitung : le bouton « Klärung » est fermé, avec son motif", () => {
    const knopf = klaerungKnopf(montiert("einsatzleiter"));
    expect(knopf, "bouton fermé pour un profil sans LN-Management").toMatch(/\sdisabled=""/);
    expect(knopf).toMatch(/title="[^"]+"/);
  });

  it("Lohnbuchhaltung (même écran, pas de « ln ») : fermé aussi", () => {
    expect(DISPO_ALLOW.lohn).not.toContain("ln");
    expect(klaerungKnopf(montiert("lohn"))).toMatch(/\sdisabled=""/);
  });

  it("témoin : la Geschäftsführung (vue « ln ») garde le bouton ouvert", () => {
    expect(DISPO_ALLOW.chefin).toContain("ln");
    expect(klaerungKnopf(montiert("chefin"))).not.toMatch(/\sdisabled=""/);
  });
});
