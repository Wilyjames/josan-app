// ============================================================
//  06.09.2026 · DÉCISION 40 — LE BANDEAU « LOHN-FREIGABE GESPERRT » NE NOMME
//  QUE LES HOMMES QUI ONT UNE PAIE DANS LE MOIS AFFICHÉ.
//
//  « Bandeau "Lohn-Freigabe gesperrt" (S24) : ne nomme que les hommes qui ont
//  une paie dans le mois affiché ; les autres bloqués restent sur le radar
//  "nicht planbar", pas sur la paie. »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décision 40.)
//
//  CE QUI ÉTAIT MESURÉ. `nichtPlanbar` juge le REGISTRE ENTIER — toutes les
//  fiches dont un papier manque, expire ou n'a pas été contrôlé, qu'elles aient
//  travaillé ce mois-là ou non ; sous le régime `auch_fehlend` (décision 13),
//  cela veut dire à peu près tout le monde tant que les documents des 66 ne sont
//  pas chargés. Le bandeau du Lohn-Monat les listait tous, au-dessus d'un
//  tableau qui, lui, n'avait parfois qu'UNE ligne (confirmation KONF2 du 05.09).
//  Un verrou qui nomme cinquante hommes dont quarante-neuf n'ont pas un euro
//  dans le mois cesse d'être lu : il devient un mur rouge permanent, et le seul
//  avertissement qui comptait s'éteint avec lui.
//
//  CE QUE LA DÉCISION NE FAIT PAS : elle ne lève aucun verrou. La porte
//  (`lohnRepository.dokumentSperre`) juge toujours sur l'identité seule, et un
//  homme sans ligne dans le mois n'a de toute façon pas de Freigabe à donner.
//  Son dossier reste entier sur le radar « nicht planbar » de la Verwaltung.
//  Elle choisit à QUI le bandeau de la PAIE parle : à ceux dont la paie du mois
//  est en jeu.
//
//  Ce banc REND l'écran (`renderToStaticMarkup`), parce que la question posée
//  est « qu'est-ce qui est LU », pas « qu'est-ce qui est calculé ».
//
//  À BLANC : magasin en mémoire (MEM/DEMO), horloge pilotée, cloches
//  interceptées, aucune base, aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { emptyBlock } from "../../../lib/woche.js";
import { nichtPlanbar } from "../../verwaltung/logic.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { LOHN_KONFIG_DEF } from "../logic.js";
import LohnBereich from "../components/LohnBereich.jsx";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const TYP = "typ-e40-buep";
const TYP_NAME = "BÜP-Schein";
const FKT = "325 BÜP";
// Le 15.09.2026 : l'exemplaire du 06.09.2026 est périmé depuis neuf jours.
//
// 11.09.2026 — POURQUOI CETTE DATE A RECULÉ DU 14 AU 06. Sur ordre du CEO, la
// porte de la paie ne juge plus « l'homme aujourd'hui » mais LE MOIS TRAVAILLÉ :
// les fonctions réellement exercées, chacune à SA date. La semaine jouée ici va
// du 07 au 11.09 ; un Schein périmé le 14.09 était donc VALABLE chacun de ces
// cinq jours, et refuser la paie d'un travail fait en règle serait une faute.
// La mesure de ce banc (« le bandeau nomme celui qui a une paie dans le mois,
// et LUI SEUL ») ne change pas d'un mot : on déplace l'échéance AVANT la semaine
// travaillée, pour que le dossier soit réellement en défaut ces jours-là. La
// moitié neuve — un Schein périmé APRÈS la semaine ne ferme rien — est mesurée
// dans le bloc ④, en bas de ce fichier.
const JETZT = new Date("2026-09-15T09:05:00.000Z");

/** GEZAHLT a une Schicht de septembre ; STILL n'en a aucune. Les DEUX ont un
 *  dossier bloquant — c'est tout le sujet de la décision. */
const GEZAHLT = { id: "ma-e40-gezahlt", name: "P-E40-GEZAHLT (Dorian)", funktionen: [FKT] };
const STILL = { id: "ma-e40-still", name: "P-E40-STILL (Bogdan)", funktionen: [FKT] };
const ALLE = [GEZAHLT, STILL];

const dok = (ma) => ({ id: "dok-e40-" + ma.id, mitarbeiterId: ma.id, typId: TYP,
  ablaufAm: "2026-09-06", createdAt: "2024-03-14T09:00:00.000Z",
  pruefung: { status: "geprueft" } });

const SD = {
  mitarbeiter: ALLE,
  dokumentRegel: "auch_fehlend",
  loehne: Object.fromEntries(ALLE.map((m) => [m.id, { std: 18 }])),
};
const VW = {
  dokumentTypen: [{ id: TYP, name: TYP_NAME, pflicht: true }],
  maDokumente: ALLE.map(dok),
  maFunktionen: Object.fromEntries(ALLE.map((m) => [m.id, [FKT]])),
  schulungen: [],
};

/** Une semaine de SEPTEMBRE 2026 où SEUL `gemeldet` est planifié. */
function woche(gemeldet) {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({
    funktion: d < 5 && gemeldet ? FKT : "", gemeldet: d < 5 ? (gemeldet || "") : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: "07.09-13.09", monday: "2026-09-07T00:00:00.000Z", blocks: [b] };
}

const rendre = (gemeldet) => {
  queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
  queryClient.setQueryData(LOHN_FREIGABE_QK, {});
  queryClient.setQueryData(["verwaltung", "uebersicht"], VW);
  queryClient.setQueryData(["antraege", "lohn"], []);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LohnBereich, {
      data: { weeks: [woche(gemeldet)], stammdaten: SD },
      ist: {}, setStammdaten: () => {}, toast: () => {}, drole: "lohn", goto: () => {},
    })));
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

describe("DÉCISION 40 ① · le sol — les DEUX hommes sont bloqués au registre", () => {
  it("`nichtPlanbar` en rend deux : la règle documentaire ne regarde aucun mois", () => {
    const gesperrt = nichtPlanbar(ALLE, VW.maDokumente, VW.dokumentTypen,
      VW.maFunktionen, JETZT, SD);
    expect(gesperrt.map((x) => x.id).sort(),
      "le radar de la Verwaltung les voit tous les deux").toEqual([GEZAHLT.id, STILL.id].sort());
  });
});

describe("DÉCISION 40 ② · le bandeau du Lohn-Monat, lui, regarde le mois affiché", () => {
  it("il nomme celui qui a une paie en septembre, et LUI SEUL", () => {
    const html = rendre(GEZAHLT.name);
    expect(html, "le bandeau parle").toContain("Lohn-Freigabe gesperrt");
    expect(html, "celui dont la paie du mois est en jeu").toContain(GEZAHLT.name);
    expect(html, "…et pas celui qui n'a pas un euro dans ce mois").not.toContain(STILL.name);
  });

  it("le motif reste ENTIER pour celui qui est nommé — type et date (S35)", () => {
    const html = rendre(GEZAHLT.name);
    expect(html, "décision 40 ne raccourcit aucune phrase").toContain(`${TYP_NAME} (abgelaufen 06.09.2026)`);
  });

  it("aucune paie dans le mois : le bandeau se tait entièrement", () => {
    const html = rendre("");
    expect(html, "un mois sans la moindre ligne").toContain("Keine Einsätze in diesem Monat");
    expect(html, "…n'a rien à dire sur des dossiers qu'il ne paie pas")
      .not.toContain("Lohn-Freigabe gesperrt");
    expect(html).not.toContain(GEZAHLT.name);
    expect(html).not.toContain(STILL.name);
  });

  it("l'homme nommé garde son jeton 🔒 et son bouton — la porte refuse, l'écran ne cache rien", () => {
    const html = rendre(GEZAHLT.name);
    expect(html, "le jeton de la ligne").toContain("🔒 " + TYP_NAME);
    expect(html, "un bouton retiré n'apprend rien ; c'est le refus NOMMÉ qui apprend")
      .toContain("Lohn freigeben");
  });
});

describe("DÉCISION 40 ③ · la carte elle-même filtre, pas seulement l'affichage", () => {
  // Une seule carte pour les trois lecteurs (le bandeau, le jeton 🔒 de la
  // ligne, le pré-contrôle du clic). Filtrer à l'AFFICHAGE seul laisserait le
  // jeton et le refus d'écran vivre sur des hommes que le mois ne paie pas —
  // et l'écran dirait alors deux choses différentes de la même règle.
  const ECRAN = readFileSync(
    new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
  const KARTE = readFileSync(new URL("../lohnSperren1223.js", import.meta.url), "utf8");   // 23.12 : die Karte steht hier, LohnBereich.jsx ruft sie auf

  it("`lohnSperren` se construit sur les identités des lignes du mois", () => {
    expect(ECRAN).toContain("return lohnSperrenImMonat({ verwaltung: vwQ.data, sd, res });");
    expect(KARTE).toContain("const imMonat = new Set((res.rows || [])");
    expect(KARTE, "la MÊME identité que la Freigabe — jamais le nom brut")
      .toContain(".map((r) => r && (r.maId || lohnZeileFreigabeId(sd, r.name, r))).filter(Boolean));");   // M3.w11c : la ligne r (AUS ou ligne avec maId = l'identité d'avant)
    // 11.09.2026 : le filtre n'est plus un `.filter` posé sur `nichtPlanbar` —
    // l'écran construit sa carte EN NE REGARDANT QUE les hommes du mois, et
    // pose sur chacun la règle de la porte (`maPlanbarFuerEinsaetze`). Le fait
    // mesuré est le même : la CARTE filtre, pas seulement l'affichage.
    expect(KARTE, "et c'est la carte qui est filtrée, avant tout affichage")
      .toContain("if (!m || !imMonat.has(m.id)) continue;");
    expect(KARTE, "…avec la MÊME règle que la porte de la paie")
      .toContain("maPlanbarFuerEinsaetze(docs, vw.dokumentTypen,");
  });

  it("le `useMemo` dépend du mois calculé — sinon la carte vieillirait d'un mois", () => {
    // DROITS-FUITES B2 (06.11.2026) : + medTakt — la carte se refait aussi quand le serveur rend son oui / non médical.
    expect(ECRAN).toContain("}, [vwQ.data, sd, res, medTakt]);");
  });

  it("les trois lecteurs lisent toujours CETTE carte, sous l'identité", () => {
    expect(ECRAN, "le pré-contrôle du clic et le jeton de ligne")
      .toContain("const s = lohnSperren.get(maIdVon(name, A));");   // M3.w9 : + la ligne A (lohn:gruppe_maid_1122)
    expect(ECRAN, "le bandeau").toContain("{[...lohnSperren.values()].map(({ name, gruende }) =>");
  });
});

// ============================================================
//  ④ 11.09.2026 — LA PAIE JUGE LE MOIS TRAVAILLÉ, PAS L'HOMME AUJOURD'HUI.
//
//  Ordre du CEO (11.09.2026), branche de la paie : « la Lohnfreigabe ne bloque
//  que si l'homme a TRAVAILLÉ dans le mois une fonction dont le Prüfungsschein
//  manque ou est expiré à ces dates ».
//
//  DEUX CONSÉQUENCES, toutes deux mesurées ici :
//   (a) un Schein périmé APRÈS la semaine travaillée ne ferme plus la paie de
//       cette semaine — l'homme a travaillé avec un papier valable, son argent
//       part. Le dossier reste en défaut, et le radar de la Verwaltung
//       continue de le dire : c'est LÀ que le rattrapage se demande.
//   (b) un Schein qui ne vise QU'UNE fonction ne ferme la paie que si cette
//       fonction a été exercée dans le mois.
// ============================================================
describe("④ la paie regarde les journées faites, et leurs dates", () => {
  it("(a) périmé APRÈS la semaine travaillée : la paie de cette semaine part", () => {
    // L'échéance revient au 14.09 — le lendemain des cinq journées jouées.
    const VW_SPAET = { ...VW, maDokumente: ALLE.map((m) => ({ ...dok(m), ablaufAm: "2026-09-14" })) };
    queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
    queryClient.setQueryData(LOHN_FREIGABE_QK, {});
    queryClient.setQueryData(["verwaltung", "uebersicht"], VW_SPAET);
    queryClient.setQueryData(["antraege", "lohn"], []);
    const html = renderToStaticMarkup(createElement(
      QueryClientProvider, { client: queryClient },
      createElement(LohnBereich, {
        data: { weeks: [woche(GEZAHLT.name)], stammdaten: SD },
        ist: {}, setStammdaten: () => {}, toast: () => {}, drole: "lohn", goto: () => {},
      })));
    expect(html, "les cinq journées ont été faites avec un papier valable")
      .not.toContain("Lohn-Freigabe gesperrt");
    // Le dossier, lui, reste en défaut — le radar de la Verwaltung le dit.
    expect(nichtPlanbar(ALLE, VW_SPAET.maDokumente, VW_SPAET.dokumentTypen,
      VW_SPAET.maFunktionen, JETZT, SD), "…et le rattrapage se demande là-bas").toHaveLength(2);
  });

  it("(b) un Schein de fonction ne ferme la paie que si la fonction a été exercée", () => {
    // Le type ne vise plus tout le monde : il est la Voraussetzung du seul
    // Hilfsbediener (375), fonction que personne n'a exercée cette semaine —
    // les cinq journées sont des 325 BÜP.
    const VW_HIB = { ...VW,
      dokumentTypen: [{ id: TYP, name: TYP_NAME, pflicht: false, voraussetzungFuerFunktionen: ["375"] }] };
    queryClient.setQueryData(["lohn", "konfig"], { ...LOHN_KONFIG_DEF, nurBestaetigt: false });
    queryClient.setQueryData(LOHN_FREIGABE_QK, {});
    queryClient.setQueryData(["verwaltung", "uebersicht"], VW_HIB);
    queryClient.setQueryData(["antraege", "lohn"], []);
    const html = renderToStaticMarkup(createElement(
      QueryClientProvider, { client: queryClient },
      createElement(LohnBereich, {
        data: { weeks: [woche(GEZAHLT.name)], stammdaten: SD },
        ist: {}, setStammdaten: () => {}, toast: () => {}, drole: "lohn", goto: () => {},
      })));
    expect(html, "aucune journée de Hilfsbediener dans ce mois")
      .not.toContain("Lohn-Freigabe gesperrt");
  });
});
