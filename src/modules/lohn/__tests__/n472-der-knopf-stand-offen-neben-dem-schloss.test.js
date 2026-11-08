// ============================================================
//  n°472 — LE BOUTON DE LA FREIGABE RESTAIT ACTIF À CÔTÉ DU CADENAS, ET SON
//  CLIC NE POUVAIT QUE SE COGNER.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°66 du 11.09.2026, jamais corrigé depuis) : « Une ligne de Lohn
//  verrouillée (« 🔒 PRÜFUNGSSCHEIN 375 HIB HILFSBEDIENER ») offre quand même
//  son bouton actif « 💶 Lohn freigeben », dont le clic ne peut que se cogner
//  au toast « Lohn-Freigabe gesperrt ». »
//
//  CE QUI SE PASSAIT. Sur la ligne de l'homme, trois choses lisent la MÊME
//  autorité (`sperrGruende`, une entrée de `lohnSperren` par id d'homme) : le
//  jeton 🔒, le pré-contrôle du clic, et le bandeau du haut. Le bouton, lui,
//  ne la lisait pas :
//
//      {darfFreigeben && !frei && <button className="btn-prim sm no-print …
//
//  Rendu actif, bleu, à six pixels d'un cadenas rouge. Le clic relisait alors
//  `sperrGruende` et n'affichait qu'un toast : un demi-geste, et le motif
//  partait avec le toast au lieu de rester à côté du bouton.
//
//  LE CORRECTIF ne retire pas le bouton, et c'est voulu : un bouton retiré
//  n'apprend rien (décision du 05.09, banc S24 ②). Il est `disabled`, et il
//  porte en `title` la phrase de la porte, mot pour mot (`lohnDokumentSperrText`,
//  celle du jeton) — la règle n°54 de la maison : un refus qui tient à une
//  règle ou à un état se dit sur le bouton même.
//
//  CE QUE LE CORRECTIF NE TOUCHE PAS. Les autres verrous de la porte (le mois
//  clos, `ohneSatz` du Prüfassistent) ne se lisent pas sur la ligne : pour eux
//  le bouton reste actif, la question se pose, et c'est la porte qui refuse.
//  Fermer le bouton sur une lecture que l'écran n'a pas, ce serait promettre
//  une garde qui n'existe pas.
//
//  Ce banc REND l'écran (`renderToStaticMarkup`) et son sol est celui du banc
//  S24 de la porte : même homme, même type Pflicht, même exemplaire périmé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { LOHN_KONFIG_DEF } from "../logic.js";
import LohnBereich from "../components/LohnBereich.jsx";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MA = "p-n472-frei";
const NAME = "P-N472 (Dorian Frei)";
const TYP = "typ-n472-buep";
const TYP_NAME = "BÜP-Schein";
const FKT = "325 BÜP";
const JETZT = new Date("2026-09-15T09:05:00.000Z");

/** L'exemplaire PÉRIMÉ aux jours travaillés — celui qui bloque la paie. */
const ALT = { id: "dok-n472-alt", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2026-09-06", createdAt: "2024-03-14T09:00:00.000Z",
  pruefung: { status: "geprueft" } };
/** Le même papier, valable et contrôlé — dossier propre. */
const OK = { id: "dok-n472-ok", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2029-09-14", createdAt: "2026-09-01T09:00:00.000Z",
  pruefung: { status: "geprueft" } };

const SD = (mitarbeiter) => ({ mitarbeiter, dokumentRegel: "auch_fehlend",
  loehne: Object.fromEntries(mitarbeiter.map((m) => [m.id, { std: 18, satz: 18 }])) });
const VW = (mitarbeiter, dokumente) => ({
  dokumentTypen: [{ id: TYP, name: TYP_NAME, pflicht: true }],
  maDokumente: dokumente,
  maFunktionen: Object.fromEntries(mitarbeiter.map((m) => [m.id, [FKT]])),
  schulungen: [],
});

function woche(gemeldet = "") {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 && gemeldet ? FKT : "", gemeldet: d < 5 ? gemeldet : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: "07.09-13.09", monday: "2026-09-07T00:00:00.000Z", blocks: [b] };
}

const UN = [{ id: MA, name: NAME, funktionen: [FKT] }];
const rendre = ({ dokumente, gemeldet = NAME, drole = "lohn" }) => {
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["verwaltung", "uebersicht"], VW(UN, dokumente));
  queryClient.setQueryData(["antraege", "lohn"], []);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche(gemeldet)], stammdaten: SD(UN) },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole, goto: () => {},
    })));
};
/** La balise du bouton de la Freigabe de LIGNE, telle qu'elle est rendue. */
const knopf = (html) => {
  const i = html.indexOf('data-anker="lohn-freigeben"');
  if (i < 0) return null;
  return html.slice(html.lastIndexOf("<button", i), html.indexOf(">", i) + 1);
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
  vi.useFakeTimers();
  vi.setSystemTime(JETZT);
});
afterEach(() => { vi.useRealTimers(); });

describe("n°472 · le bouton de la Freigabe se tait quand le cadenas parle", () => {
  it("① le sol : la ligne existe, et elle porte le cadenas du constat", () => {
    const html = rendre({ dokumente: [ALT] });
    expect(html, "le mois porte bien une paie pour lui").not.toContain("Keine Einsätze in diesem Monat");
    expect(html).toContain(NAME);
    expect(html, "le jeton 🔒 du constat").toContain("🔒 " + TYP_NAME);
  });

  it("② verrouillée, la ligne garde son bouton VISIBLE mais fermé", () => {
    const html = rendre({ dokumente: [ALT] });
    const b = knopf(html);
    expect(b, "le bouton est toujours rendu : le retirer n'apprendrait rien").toBeTruthy();
    expect(html, "et son libellé reste lisible").toContain("Lohn freigeben");
    expect(b, "il est fermé — le clic ne peut plus se cogner").toContain("disabled");
    expect(b, "et il le dit aussi aux lecteurs d'écran").toContain('aria-disabled="true"');
  });

  it("③ le motif est sur le bouton même, et c'est la phrase de la porte", () => {
    const b = knopf(rendre({ dokumente: [ALT] }));
    expect(b, "règle n°54 : un refus se dit là où on clique").toMatch(/title="[^"]*Lohn-Freigabe gesperrt/);
    expect(b, "le type ET depuis quand (S35), comme le jeton").toMatch(/title="[^"]*06\.09\.2026/);
  });

  it("④ dossier propre : le bouton est ouvert, et il ne promet aucun refus", () => {
    const html = rendre({ dokumente: [OK] });
    const b = knopf(html);
    expect(html, "aucun cadenas").not.toContain("🔒 " + TYP_NAME);
    expect(b).toBeTruthy();
    expect(b, "rien ne le ferme").not.toContain("disabled");
    expect(b, "et aucun motif n'est affiché").toMatch(/title=""/);
  });

  it("⑤ un papier ABSENT ferme aussi le bouton — c'est le même verrou (décision 13)", () => {
    const b = knopf(rendre({ dokumente: [] }));
    expect(b).toContain("disabled");
    expect(b, "« fehlt » n'a pas de date, et le motif ne lui en invente pas")
      .toMatch(/title="[^"]*fehlt/);
  });
});
