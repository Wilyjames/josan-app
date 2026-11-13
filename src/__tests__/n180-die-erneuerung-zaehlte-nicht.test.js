// ============================================================
//  16.08 · TEST 16 · DÉFAUT n°180 — LA LISTE D'ÉCHÉANCES ALARMAIT SUR UN
//  DOCUMENT DÉJÀ REMPLACÉ.
//
//  Mesuré en production, écran « Dokumente & Scheine » :
//
//      🚫 WER IST NICHT PLANBAR (0)
//         « Alle Mitarbeiter sind planbar — kein Voraussetzungs-Dokument
//           abgelaufen. »
//      ⌛ LÄUFT DEMNÄCHST AB (1)
//         🔒 Bahnarzt-Untersuchung  ABGELAUFEN · 412 TAGE ÜBERFÄLLIG
//            T14-MA-B · bis 30.06.25
//
//  Relevé dans `state:verwaltung.maDokumente` — T14-MA-B (id `3r9br6e`) a
//  DEUX exemplaires de ce type, aucun supprimé :
//
//      délivré 2024-01-15 → expire 2025-06-30   (non contrôlé)
//      délivré 2026-08-01 → expire 2028-08-01   (geprueft, le 14.08)
//
//  Le renouvellement existe, il couvre deux ans encore, il a été contrôlé.
//  C'est le périmé qu'on affichait — en permanence, avec un compteur de
//  jours qui grandit tout seul.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le renouvellement
//  est écrit dans le dossier ; ce lecteur-ci ne le regardait pas.
//
//  ET LA MAISON AVAIT DÉJÀ TRANCHÉ. `maPlanbar`, dans le même fichier,
//  porte depuis le 24.07 : « on jugeait DOCUMENT PAR DOCUMENT, si bien
//  qu'un renouvellement ne débloquait pas — l'ancien exemplaire périmé
//  restait au dossier et continuait de bloquer. […] On juge donc PAR TYPE :
//  ce qui compte est de posséder un exemplaire ENCORE VALABLE, l'historique
//  n'a pas à punir. » Sa voisine de fichier n'a jamais reçu la correction.
//  C'est la troisième fois de la soirée qu'un correctif ne franchit pas la
//  porte du fichier voisin (n°175 : quatre replis identiques ; n°176 : le
//  n°100 avait constaté sans corriger).
//
//  L'INVARIANT À NE PAS CASSER : ne rien masquer. On retient l'exemplaire
//  dont la couverture va le PLUS LOIN — s'il est expiré, l'alarme reste.
// ============================================================
import { describe, it, expect } from "vitest";
import { laeuftAbListe, nichtPlanbar } from "../modules/verwaltung/logic.js";

const NOW = new Date("2026-08-16T09:00:00Z");
const TYP = { id: "typ-bahn", name: "G25-Untersuchung", kategorie: "medizinisch", /* restes 2 A (10.11.2026) : homme sans fonction = Helfer — un Pflicht NON exempté porte le décor */
  warnungTage: [30, 7], pflicht: false, voraussetzungFuerFunktionen: [] };
const TYPEN = [TYP];
const MA = [{ id: "3r9br6e", name: "T14-MA-B" }];

const ALT = { id: "d-alt", mitarbeiterId: "3r9br6e", typId: "typ-bahn",
  ausgestelltAm: "2024-01-15", ablaufAm: "2025-06-30", deletedAt: null };
const NEU = { id: "d-neu", mitarbeiterId: "3r9br6e", typId: "typ-bahn",
  ausgestelltAm: "2026-08-01", ablaufAm: "2028-08-01", deletedAt: null,
  pruefung: { status: "geprueft", am: "2026-08-14T00:48:45.409Z", wer: "ma-4@example.invalid" } };

const liste = (docs) => laeuftAbListe(docs, TYPEN, MA, NOW);

describe("n°180 · UNIT — l'exemplaire qui fait foi est celui qui couvre le plus loin", () => {
  it("① le défaut d'origine, REJOUÉ : document par document, le périmé remonte", () => {
    // l'ancienne règle : chaque document jugé seul
    const roh = [ALT, NEU].filter((d) => !d.deletedAt && d.ablaufAm);
    expect(roh, "sans cette reproduction, le banc ne mesurerait rien").toHaveLength(2);
    expect(roh.some((d) => d.ablaufAm < "2026-08-16"), "dont un périmé").toBe(true);
  });

  it("② ⭐ avec le renouvellement, la liste se tait", () => {
    expect(liste([ALT, NEU]), "le dossier est couvert jusqu'en 2028").toEqual([]);
  });

  it("③ ⭐ SANS renouvellement, elle alarme toujours — on n'a rien masqué", () => {
    const r = liste([ALT]);
    expect(r).toHaveLength(1);
    expect(r[0].status).toBe("abgelaufen");
    expect(r[0].maName).toBe("T14-MA-B");
  });

  it("④ ⭐ un renouvellement LUI AUSSI périmé garde l'alarme", () => {
    // le vrai trou de couverture : deux exemplaires, aucun valable.
    const auchAlt = { ...NEU, id: "d-2", ablaufAm: "2026-01-31" };
    const r = liste([ALT, auchAlt]);
    expect(r, "un seul constat, mais un constat").toHaveLength(1);
    expect(r[0].ablaufAm, "et c'est le plus récent qui parle").toBe("2026-01-31");
  });

  it("⑤ un renouvellement dans la fenêtre d'alerte reste annoncé", () => {
    const baldAb = { ...NEU, id: "d-3", ablaufAm: "2026-08-30" };  // J-14
    const r = liste([ALT, baldAb]);
    expect(r).toHaveLength(1);
    expect(r[0].status).toBe("laeuft_ab");
  });

  it("⑥ deux personnes, deux dossiers — on ne mélange pas", () => {
    const andere = { ...ALT, id: "d-x", mitarbeiterId: "autre" };
    const r = liste([ALT, NEU, andere]);
    expect(r.map((d) => d.mitarbeiterId), "seule celle qui n'a pas renouvelé").toEqual(["autre"]);
  });

  it("⑦ deux TYPES pour la même personne — on ne mélange pas non plus", () => {
    const typ2 = { ...TYP, id: "typ-2", name: "Prüfung" };
    const dok2 = { ...ALT, id: "d-y", typId: "typ-2" };
    const r = laeuftAbListe([ALT, NEU, dok2], [TYP, typ2], MA, NOW);
    expect(r.map((d) => d.typName), "le renouvellement du Bahnarzt ne couvre pas la Prüfung")
      .toEqual(["Prüfung"]);
  });

  it("⑧ un exemplaire SUPPRIMÉ ne fait jamais foi", () => {
    const geloescht = { ...NEU, id: "d-del", deletedAt: "2026-08-15" };
    const r = liste([ALT, geloescht]);
    expect(r, "le dossier n'est plus couvert : l'alarme revient").toHaveLength(1);
    expect(r[0].ablaufAm).toBe("2025-06-30");
  });
});

// ------------------------------------------------------------
//  KETTE — les deux écrans du même bloc doivent enfin s'accorder.
//  Sens 1 (dossier → blocage) : `nichtPlanbar` avait déjà raison.
//  Sens 2 (dossier → échéances) : la liste doit dire la même chose.
// ------------------------------------------------------------
describe("n°180 · KETTE — le blocage et la liste d'échéances racontent la même histoire", () => {
  const VORAUS = { ...TYP, pflicht: true };

  it("⑨ ⭐ dossier renouvelé : ni blocage, ni alarme", () => {
    expect(nichtPlanbar(MA, [ALT, NEU], [VORAUS], [], NOW)).toEqual([]);
    expect(laeuftAbListe([ALT, NEU], [VORAUS], MA, NOW)).toEqual([]);
  });

  it("⑩ ⭐ dossier non renouvelé : blocage ET alarme", () => {
    expect(nichtPlanbar(MA, [ALT], [VORAUS], [], NOW).map((x) => x.name)).toEqual(["T14-MA-B"]);
    expect(laeuftAbListe([ALT], [VORAUS], MA, NOW)).toHaveLength(1);
  });

  it("⑪ le cas mesuré en production : (0) bloqué, et désormais (0) alarme", () => {
    // Le type réel n'est Voraussetzung de rien — d'où « NICHT PLANBAR (0) »,
    // qui était déjà correct. C'est la liste qui mentait.
    expect(nichtPlanbar(MA, [ALT, NEU], TYPEN, [], NOW)).toEqual([]);
    expect(laeuftAbListe([ALT, NEU], TYPEN, MA, NOW)).toEqual([]);
  });
});
