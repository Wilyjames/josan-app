// ============================================================
//  S30 — RÉPARATION DU ROUGE DE CONFIRMATION (KONF2, second passage).
//  « Vorschuss : der 15., der schneidet, und die Lohnart 2000 ».
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05-KONF2/S30.confirm.json) : ROUGE sur
//  les TROIS lignes de `repariert[]`, mais pour une cause NEUVE — la
//  précondition du 05.09 (aucun compte témoin) est CONFIRMÉE LEVÉE : « un
//  Vorschuss réel de 300 EUR est déposé et lu "beantragt" à l'écran ». Ce qui
//  a bloqué ensuite : « la genehmigation n'a pas été déclenchée (carte
//  introuvable parmi 12 Anträge à l'écran de la Geschäftsführung) ». Le rouge
//  s'est donc arrêté EXACTEMENT à la porte de la décision.
//
//  CE BANC MESURE CE QU'ON A TROUVÉ EN ALLANT VOIR CETTE PORTE-LÀ.
//
//   ⑫ LA TROISIÈME FOIS QUE LE RETOUR EST MIEUX GARDÉ QUE L'ALLER, SUR LE
//      MÊME ARGENT. Le 04.09, S30 écrivait : « `vorschussAbziehen` n'avait
//      AUCUNE garde de rôle, `abzugStornieren` en avait une — le retour était
//      mieux gardé que la coupe ». Le 05.09 (KONF2), le rapport s'était
//      inversé d'un cran plus bas. Voici le MÊME défaut UN CRAN PLUS HAUT, sur
//      la porte qui CRÉE la dette : `genehmigungZuruecknehmen` (REPRENDRE
//      l'accord) exige `kannBearbeiten(rolle, a.typ)` ; `antragBearbeiten`
//      (DONNER l'accord — les 300,00 €, l'échéance du 15, la cloche chez le
//      Lohn) n'exigeait rien. Reprendre était mieux gardé que donner.
//
//      La règle EXISTAIT pourtant, écrite et testée : `antragUebergangFehler`
//      (timeline.js l.83) refuse une décision PAR DÉFAUT (`darfEntscheiden =
//      false`). C'est le guichet qui la désarmait, en déclarant
//      `darfEntscheiden = true` — et aucun appelant de l'application ne le
//      contredisait jamais. Le refus « nur die zuständige Stelle entscheidet »
//      n'était donc atteignable QUE par un appelant qui se déclare lui-même
//      sans droit : du code mort en production. L'écran, lui, cachait bien les
//      quatre boutons (`kannBearbeiten`) — c'est mot pour mot le bord (2) de
//      S19 : « le refus existe AUSSI côté porte, pas seulement en cachant le
//      bouton ». Un appel réseau direct sous Einsatzleitung, Lohnbuchhaltung
//      ou Verwaltung accordait un Vorschuss.
//
//      Le tableau d'impact de S30 le demande mot pour mot : « seuls
//      chefin/master (et lohn pour l'Abzug) décident — tentative sous
//      einsatzleiter : refus écran ET RÉSEAU ».
//
//   ⑬ LA DEMANDE DE CE SOIR ÉTAIT TOUT EN BAS. Le magasin AJOUTE ; trois
//      lectures du module retournaient déjà la liste (`antraegeVon`, le
//      Papierkorb, les check-ins) et UNE ne la retournait pas : celle du
//      DÉCIDEUR. Le Vorschuss de 300,00 € déposé à l'instant se rangeait
//      derrière les demandes des semaines passées, dans le panneau même dont
//      le n°69 dit qu'il sert à voir « ce qu'il reste à faire ». Ce qui DORT a
//      déjà son signal (« ⏳ N liegen zu lange ») ; le neuf n'en avait aucun.
//
//  CE QUI NE BOUGE POUR PERSONNE. `darfEntscheiden` garde son défaut et son
//  sens : les ~150 appels de bancs qui signent d'un NOM PROPRE passent comme
//  avant (un nom n'est pas un droit), et `darfEntscheiden:false` refuse comme
//  avant, avec la MÊME phrase. La visibilité (n°96 — Verwaltung, Einsatz-
//  planung, Lohn voient tout) n'est pas touchée : voir ≠ décider.
//
//  DEUX ÉTAGES. PORTE — dépôts réels sur le magasin en mémoire, aucune horloge
//  simulée. SOURCE — le dépôt n'a ni jsdom ni testing-library (n°303) : le
//  branchement de l'écran se prouve sur la source, comme n°297/301/302/303.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { nachEingangAbsteigend, antraegeVon, sichtbarTyp, zustaendigFuer } from "../logic.js";

const GLOCKEN = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GLOCKEN.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

const SCHIRM = readFileSync(
  new URL("../components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");
const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

// Le semis porte le préfixe de la maison : jamais un des 66 noms réels, et
// il ne vit que dans la mémoire de ce banc.
let n = 0;
const frischerMa = () => ({ id: `p-kette-s30k2b-ma-${++n}`, name: `P-KETTE-S30K2B Nr${n}` });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GLOCKEN.length = 0;
  n = 0;
});

/** Les 300,00 € du scénario, déposés par un homme neuf (décision 9 : « un
 *  Vorschuss par jour » — chaque cas a donc son propre demandeur). */
async function vorschuss(betrag = 300) {
  const ma = frischerMa();
  const a = await repo.antragStellen({ typ: "vorschuss", name: ma.name,
    mitarbeiterId: ma.id, betrag, grund: "Miete Familie" });
  expect(a.status, "précondition : la demande naît « beantragt »").toBe("beantragt");
  return a;
}
// 06.09.2026 · décision 37 — « Le dépôt exige Grund ET Schicht » : le témoin
// nomme sa case et son collègue, et une case à lui (une Schicht ne porte
// qu'un échange ouvert).
let tauschRefZaehler = 0;
async function tausch() {
  const ma = frischerMa();
  const a = await repo.antragStellen({ typ: "tausch", name: ma.name, mitarbeiterId: ma.id,
    grund: "Arzttermin", zielMitarbeiterId: "p-s30-kollege",
    schichtRef: { weekTag: "P-S30-WOCHE", block: tauschRefZaehler++, tag: 3 } });
  // Un Tausch qui nomme un collègue commence CHEZ LUI (11.08) : sa Zusage est
  // la précondition, pas le sujet de ce banc — ce qui s'y mesure est le rôle
  // qui DÉCIDE ensuite.
  await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "p-s30-kollege", antwort: "ja" });
  return a;
}
const lies = async (id) => (await repo.uebersicht()).antraege.find((x) => x.id === id);
const fange = async (fn) => { try { await fn(); return null; } catch (e) { return e.message; } };

// ------------------------------------------------------------
//  ⑫ LA PORTE QUI DONNE L'ARGENT
// ------------------------------------------------------------
describe("S30 ⑫ — la porte qui DONNE l'accord juge le rôle que l'écran lui nomme", () => {
  it("l'Einsatzleitung n'accorde pas un Vorschuss — refus, et rien n'est écrit", async () => {
    const a = await vorschuss();
    const vorLog = (await verlaufListe("antraege")).length;
    GLOCKEN.length = 0;

    const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "geht klar", bearbeitetVon: "einsatzleiter" }));
    expect(satz, "l'Einsatzleitung a accordé un Vorschuss").toMatch(/nur die zuständige Stelle/);

    const nach = await lies(a.id);
    expect(nach.status, "l'argent a été accordé malgré le refus").toBe("beantragt");
    expect(nach.bearbeitetVon, "un décideur sans droit a signé la ligne").toBe(null);
    expect(nach.abzugFaellig ?? null, "une échéance de coupe a été posée sans accord").toBe(null);
    expect((await verlaufListe("antraege")).length,
      "un refus de droit ne trace rien").toBe(vorLog);
    expect(GLOCKEN, "un refus de droit ne sonne chez personne").toHaveLength(0);
  });

  it("le refus NOMME le type et l'Abteilung compétente — pas « la zuständige Stelle » tout court", async () => {
    const a = await vorschuss();
    const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "einsatzleiter" }));
    // La phrase générique reste en tête (c'est elle qui porte les cinq
    // traductions), le complément la précise — signature d'échec de S19 :
    // « un message générique qui ne nomme pas le droit ».
    expect(satz).toMatch(/nur die zuständige Stelle entscheidet über diesen Antrag/);
    expect(satz, "le type n'est pas nommé").toMatch(/Vorschuss/);
    for (const r of zustaendigFuer("vorschuss"))
      expect(satz, `l'Abteilung « ${DROLE_LABEL[r]} » n'est pas nommée`).toContain(DROLE_LABEL[r]);
    expect(satz).toContain("Geschäftsführung");
    expect(satz).toContain("Lohnbuchhaltung");          // 27.10.2026 — Inhaber §6.17 ① : GF et Lohn
    expect(satz).not.toContain("Teamleiter");
  });

  // 27.10.2026 — Inhaber (§6.17 ①) : le Lohn décide désormais ; le Teamleiter VOIT.
  it("Teamleiter et Verwaltung VOIENT le Vorschuss et ne le décident pas (voir ≠ décider)", async () => {
    for (const rolle of ["teamleiter", "verwaltung"]) {
      const a = await vorschuss();
      expect(sichtbarTyp(rolle, "vorschuss"), "la visibilité n°96 a été retirée").toBe(true);
      const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
        bearbeitetVon: rolle }));
      expect(satz, `${rolle} a accordé un Vorschuss`).toMatch(/nur die zuständige Stelle/);
      expect((await lies(a.id)).status).toBe("beantragt");
    }
  });

  it("…et un REFUS non plus : abgelehnt est une décision, pas une note", async () => {
    const a = await vorschuss();
    const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "abgelehnt",
      notiz: "Kasse leer", bearbeitetVon: "einsatzleiter" }));
    expect(satz).toMatch(/nur die zuständige Stelle/);
    expect((await lies(a.id)).status).toBe("beantragt");
  });

  it("Geschäftsführung, Lohn et Administrator accordent — et l'échéance du 15 se pose", async () => {
    for (const rolle of ["chefin", "lohn", "master"]) {
      const a = await vorschuss();
      const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
        notiz: "2 Monatsraten", bearbeitetVon: rolle });
      expect(g.status, `${rolle} n'a pas pu accorder`).toBe("genehmigt");
      expect(g.bearbeitetVon).toBe(rolle);
      // n°115 : l'accord porte AUSSITÔT sa date de coupe — le 15.
      expect(g.abzugFaellig, "l'accord n'a pas posé l'échéance du 15").toMatch(/^\d{4}-\d{2}-15$/);
    }
  });

  it("ALLER et RETOUR répondent la MÊME chose au MÊME rôle (l'asymétrie du 04.09 est close)", async () => {
    // DONNER : refusé à l'Einsatzleitung.
    const a = await vorschuss();
    const hin = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "einsatzleiter" }));
    // REPRENDRE : déjà refusé à l'Einsatzleitung depuis le 04.09.
    const b = await vorschuss();
    await repo.antragBearbeiten({ id: b.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "chefin" });
    const rueck = await fange(() => repo.genehmigungZuruecknehmen({ id: b.id,
      grund: "doch nicht", akteur: "P-KETTE-EL", rolle: "einsatzleiter" }));
    expect(hin, "la porte d'ALLER laisse encore passer").toBeTruthy();
    expect(rueck, "la porte de RETOUR laisse passer").toBeTruthy();
    expect(hin).toMatch(/zuständige Stelle/);
    expect(rueck).toMatch(/zuständige Stelle/);
    expect((await lies(b.id)).status, "l'accord a été repris sans droit").toBe("genehmigt");
  });

  it("le Schicht-Tausch reste le domaine de l'Einsatzleitung — la garde suit la matrice, pas une liste recopiée", async () => {
    const t = await tausch();
    const g = await repo.antragBearbeiten({ id: t.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "einsatzleiter" });
    expect(g.status, "l'Einsatzleitung ne peut plus accorder son propre domaine").toBe("genehmigt");

    const t2 = await tausch();
    const satz = await fange(() => repo.antragBearbeiten({ id: t2.id, status: "genehmigt",
      bearbeitetVon: "lohn" }));
    expect(satz, "la Lohnbuchhaltung a accordé un Tausch").toMatch(/nur die zuständige Stelle/);
    expect(satz, "le refus du Tausch nomme la mauvaise Abteilung").toContain("Einsatzleitung");
  });
});

describe("S30 ⑫ — ce qui ne bouge pour personne", () => {
  it("un NOM PROPRE n'est pas un droit : la porte ne juge que ce que la maison reconnaît comme rôle", async () => {
    // Le contrat des ~150 appels de bancs qui signent d'une PERSONNE. Une
    // garde inconditionnelle les refuserait tous et ne dirait rien de vrai.
    for (const wer of ["Vera Klein", "Frau Josan", "Verwaltung", "Lohn", "Mitarbeiter"]) {
      expect(Object.prototype.hasOwnProperty.call(DROLE_LABEL, wer),
        `« ${wer} » est devenu une clé de rôle — la garde le jugerait`).toBe(false);
      const a = await vorschuss();
      const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
        bearbeitetVon: wer });
      expect(g.status, `« ${wer} » a été refusé alors qu'aucun rôle n'était nommé`).toBe("genehmigt");
    }
  });

  it("l'appelant qui se déclare SANS DROIT est refusé comme avant, avec la même phrase", async () => {
    const a = await vorschuss();
    const satz = await fange(() => repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "ok", bearbeitetVon: "Praktikant Ben", darfEntscheiden: false }));
    expect(satz).toBe("nur die zuständige Stelle entscheidet über diesen Antrag");
    expect((await lies(a.id)).status).toBe("beantragt");
  });

  it("une décision DÉJÀ prise se rend telle quelle, sans rien écrire (R18/A6 intact)", async () => {
    const a = await vorschuss();
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "OK",
      bearbeitetVon: "chefin" });
    const vorLog = (await verlaufListe("antraege")).length;
    const wieder = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "auch OK", bearbeitetVon: "einsatzleiter" });
    expect(wieder.bearbeitetVon, "la PREMIÈRE décision fait foi").toBe("chefin");
    expect(wieder.bearbeitungNotiz).toBe("OK");
    expect((await verlaufListe("antraege")).length, "une seconde ligne au Verlauf").toBe(vorLog);
  });

  it("les deux étapes du MILIEU ne tranchent rien — la garde ne couvre QUE les décisions", async () => {
    // Frontière DÉLIBÉRÉE et mesurée ici, pas un oubli : `timeline.js` ne
    // compte pour décision que `genehmigt` et `abgelehnt`. L'écran, lui,
    // cache déjà les quatre boutons. (Déclaré dans `offen[]` du fix.)
    const a = await vorschuss();
    const p = await repo.antragBearbeiten({ id: a.id, status: "pruefung",
      bearbeitetVon: "einsatzleiter" });
    expect(p.status).toBe("pruefung");
  });
});

// ------------------------------------------------------------
//  ⑬ L'ORDRE DE LA LISTE DU DÉCIDEUR
// ------------------------------------------------------------
describe("S30 ⑬ — la demande de ce soir se lit EN TÊTE, chez le décideur comme chez le demandeur", () => {
  const liste = [
    { id: "alt", createdAt: "2026-08-20T08:00:00.000Z", mitarbeiterId: "m1" },
    { id: "neu", createdAt: "2026-09-05T21:12:00.000Z", mitarbeiterId: "m1" },
    { id: "mittel", createdAt: "2026-09-01T10:00:00.000Z", mitarbeiterId: "m1" },
  ];

  it("`nachEingangAbsteigend` met la plus récente en tête et ne trie pas en place", () => {
    const kopie = [...liste];
    expect(nachEingangAbsteigend(liste).map((x) => x.id)).toEqual(["neu", "mittel", "alt"]);
    expect(liste.map((x) => x.id), "la liste du magasin a été triée en place")
      .toEqual(kopie.map((x) => x.id));
    expect(nachEingangAbsteigend(null)).toEqual([]);
  });

  it("le Mitarbeiter et le décideur partagent la MÊME autorité d'ordre", () => {
    expect(antraegeVon(liste, "m1").map((x) => x.id)).toEqual(["neu", "mittel", "alt"]);
  });

  it("l'écran du décideur construit ses deux listes PAR le module (source)", () => {
    expect(SCHIRM, "l'ordre est recopié dans l'écran au lieu de venir du module")
      .toMatch(/nachEingangAbsteigend\(/);
    const bloc = SCHIRM.slice(SCHIRM.indexOf("const offen ="), SCHIRM.indexOf("const schlaeft"));
    expect(bloc).toMatch(/const offen = nachTyp\(true\)/);
    expect(bloc).toMatch(/const erledigt = nachTyp\(false\)/);
    expect(bloc, "la liste du décideur est repartie dans l'ordre du magasin")
      .not.toMatch(/const offen = meine\.filter/);
  });

  it("le magasin, lui, AJOUTE toujours à la fin — c'est bien la lecture qui ordonne", async () => {
    const a = await vorschuss();
    const b = await tausch();
    const roh = (await repo.uebersicht()).antraege.map((x) => x.id);
    expect(roh.indexOf(a.id), "l'ordre d'écriture a changé").toBeLessThan(roh.indexOf(b.id));
  });
});

// ------------------------------------------------------------
//  ÉTAGE SOURCE — le branchement de l'écran (n°303 : ce dépôt n'a ni jsdom
//  ni testing-library).
// ------------------------------------------------------------
describe("S30 — source : l'écran nomme le rôle à la porte, la porte le juge", () => {
  it("l'écran passe `bearbeitetVon: drole` aux deux appels de la décision", () => {
    const appels = SCHIRM.match(/sa\.antragBearbeiten\(\{[^}]*\}/g) || [];
    expect(appels.length, "l'écran a cessé d'appeler la porte de décision").toBeGreaterThan(0);
    for (const appel of appels)
      expect(appel, "un appel de l'écran ne nomme plus le rôle").toMatch(/bearbeitetVon: drole/);
  });

  it("la porte juge le rôle nommé avec `kannBearbeiten`, la même règle que l'écran", () => {
    const i = DEPOT.indexOf("async antragBearbeiten(");
    const bloc = DEPOT.slice(i, DEPOT.indexOf("async tauschUmsetzen(", i));
    expect(bloc).toMatch(/genannteRolle\(bearbeitetVon\)/);
    expect(bloc).toMatch(/kannBearbeiten\(rolleGenannt, a\.typ\)/);
    expect(bloc).toMatch(/nichtZustaendigText\(a\.typ\)/);
    // …et le refus se construit sur la matrice, jamais sur une liste recopiée.
    expect(DEPOT).toMatch(/const nichtZustaendigText[\s\S]{0,400}zustaendigFuer\(typ\)/);
    expect(SCHIRM, "l'écran n'a plus la garde qui cache les boutons")
      .toMatch(/kannBearbeiten\(drole, a\.typ\)/);
  });
});
