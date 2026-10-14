// ============================================================
//  LAUF 4 · LOT D2 · « AUCUN AVIS N'EST PARTI » SUR LA CLÔTURE DU MOIS :
//  C'EST L'INSTRUMENT QUI NE VOIT PAS UN AVIS REMPLACÉ.
//  (`FILE-DES-DEFAUTS.md`, part d'app de D2 — famille `D-AVIS-QUI-NE-PART-PAS`,
//   2 des 4 gestes-défauts de cette famille dans mon domaine.)
//
//  LES DEUX GESTES, et leur preuve brute (`BEWEIS-BANC-2026-12-06.jsonl`) :
//    · `2026-12-06|master|t8-9-monat-oeffnen|2026-11#v3`, 09:00 — AUDIT PASS
//      (`lohn_monat_wieder_geoeffnet` au nom du Master), NOTIFICATION **FAIL**,
//      motif « aucun avis n'est parti » ;
//    · `2026-12-06|master|t8-9-monat-schliessen|2026-11#v3`, 11:00 — même
//      NOTIFICATION **FAIL**, même motif.
//  M4 n'a pas tranché cette famille : « cause non isolée, à instruire porte
//  par porte » (`RAPPORTS/M4-NOTIFICATION.md` ②). Ce banc l'instruit pour mes
//  deux portes, en JOUANT la séquence du Drehbuch avec son horloge.
//
//  CE QUE LE JEU MONTRE. La maison n'a pas oublié de sonner : elle REMPLACE
//  sa cloche par son issue, sur la MÊME clef, et c'est écrit en toutes lettres
//  dans la porte (Gate Sweep ⑩, 23.09.2026) — « MÊME id que l'avis de
//  clôture : il n'est pas doublé, il est REMPLACÉ par son issue, avec le
//  motif ». La raison est nommée : la cloche « Lohnmonat geschlossen » qui
//  survivrait à une réouverture « affirmait un verrou qui n'existe plus ».
//  La boîte du destinataire dit donc toujours l'état vrai du mois, avec UNE
//  cloche par mois et par destinataire, jamais deux qui se contredisent.
//
//  ET CE QUE L'INSTRUMENT MESURE. Le contrôle NOTIFICATION du banc lit
//  `neueMeldungen(vor, nach)` (`scripts/v10/lauf4/banc/sandkasten.mjs:152`),
//  qui ne garde que les avis dont l'**id** est neuf :
//      const alt = new Set((vor.meldungen || []).map((n) => n && n.id));
//      return (nach.meldungen || []).filter((n) => n && !alt.has(n.id));
//  Un avis REMPLACÉ garde son id : il est donc invisible à cette lecture, et
//  le contrôle conclut « aucun avis n'est parti » alors que la cloche a bien
//  changé de titre, de type, de texte et de destinataire effectif.
//
//  VERDICT : **CLASSE C — BRUIT D'INSTRUMENT, chez K2** (`pruefer.mjs` /
//  `sandkasten.mjs`), pas un défaut d'app. Ce n'est jamais un progrès de
//  l'app : la corriger pour satisfaire ce contrôle exigerait de sonner une
//  SECONDE cloche par mois, ce que la porte interdit depuis le 23.09. D2 ne
//  touche donc rien ici, et surtout pas un chiffre : il rend la cause.
//  Correction proposée à K2, une ligne : comparer id ET contenu (la maison a
//  déjà la fonction, `meldungUnveraendert`, notifications/repository.js), ou
//  compter un avis remplacé comme un avis parti.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const N = await import("../../modules/notifications/repository.js");
const { abschlussRepository } = await import("../../modules/abschluss/repository.js");

const ABSCHLUSS_SRC = readFileSync(new URL("../../modules/abschluss/repository.js", import.meta.url), "utf8");
const LN_MGMT_SRC = readFileSync(new URL("../../modules/ln/managementRepository.js", import.meta.url), "utf8");
const SANDKASTEN = readFileSync(new URL("../../../scripts/v10/lauf4/banc/sandkasten.mjs", import.meta.url), "utf8");
const DOSSIER_SRC = readFileSync(new URL("../../modules/ln/dossierRepository.js", import.meta.url), "utf8");
const SWEEP = JSON.parse(readFileSync(new URL("../../diagnose/gate-sweep.json", import.meta.url), "utf8"));

const MONAT = "2026-11";
const AKTEUR = "VT2609 Master · Wilfrid Nya";
const GRUND = "Korrektur nach Monatsabschluss (Büro M01)";

/** LA LECTURE DE L'INSTRUMENT, recopiée de sandkasten.mjs:152 — mot pour mot. */
const neueMeldungen = (vor, nach) => {
  const alt = new Set((vor || []).map((n) => n && n.id));
  return (nach || []).filter((n) => n && !alt.has(n.id));
};

/** Toutes les cloches du magasin de démonstration, sans filtre de rôle : ce
 *  que le banc photographie avant et après le geste. */
const cloches = async () => {
  // La boîte se lit PAR DESTINATAIRE, avec la forme que le banc emploie
  // lui-même (`pruefer.mjs` : `who: { art: "dispo", drole }`) : la livraison
  // est stricte (`wirdGeliefert`), une cloche n'existe que chez le sien.
  const out = [];
  for (const drole of ["chefin", "lohn"]) {
    const liste = await N.notificationsRepository.list({ art: "dispo", drole });
    for (const n of liste || []) if (!out.some((x) => x.id === n.id)) out.push(n);
  }
  return out;
};

const duMonat = (liste) => (liste || []).filter((n) => String(n.id || "").includes(MONAT));

const schliessen = () => abschlussRepository.schliessen({ monat: MONAT,
  schnappschuss: { lohn: { mitarbeiter: 3 } }, akteur: AKTEUR, rolle: "master", notiz: "T8" });
const oeffnen = () => abschlussRepository.oeffnen({ monat: MONAT, grund: GRUND,
  akteur: AKTEUR, rolle: "master" });

beforeEach(() => {
  vi.useFakeTimers();
  // L'horloge des deux gestes : le 06.12.2026, comme la preuve du banc.
  vi.setSystemTime(new Date("2026-12-06T09:00:00.000Z"));
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  if (N._resetDemo) N._resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "master" });
});
afterEach(() => { vi.useRealTimers(); });

// ------------------------------------------------------------
//  ① LE CANAL : UNE CLOCHE PAR MOIS, REMPLACÉE PAR SON ISSUE
// ------------------------------------------------------------
describe("① Le canal de la clôture, lu dans le code d'aujourd'hui", () => {
  it("les deux portes écrivent la MÊME clef, et la porte dit pourquoi", () => {
    const clef = "id: `lohn-monat-geschlossen:${monat}:${an}`,";
    expect(ABSCHLUSS_SRC.split(clef).length - 1, "la même clef, dans les deux portes").toBe(2);
    expect(ABSCHLUSS_SRC).toContain("il est REMPLACÉ par son issue, avec le motif.");
    expect(ABSCHLUSS_SRC).toContain("le mois rouvert, cette cloche affirmait un");
  });

  it("et les deux sonnent les deux mêmes destinataires", () => {
    expect(ABSCHLUSS_SRC.split('for (const an of ["dispo:chefin", "dispo:lohn"]) {').length - 1).toBe(2);
  });
});

// ------------------------------------------------------------
//  ② LA SÉQUENCE DU DREHBUCH, JOUÉE
// ------------------------------------------------------------
describe("② Clôture, réouverture, re-clôture du mois 2026-11", () => {
  it("la clôture pose UNE cloche par destinataire, et elle dit « geschlossen »", async () => {
    const avant = await cloches();
    const r = await schliessen();
    expect(r.status).toBe("geschlossen");
    const apres = duMonat(await cloches());
    expect(apres).toHaveLength(2);                         // chefin + lohn
    expect(apres.every((n) => n.typ === "lohn_monat_geschlossen")).toBe(true);
    // Pour la clôture, l'id EST neuf : l'instrument la voit.
    expect(neueMeldungen(avant, apres)).toHaveLength(2);
  });

  it("⭐ LA RÉOUVERTURE change la cloche SANS en créer une seconde", async () => {
    await schliessen();
    const vor = await cloches();
    vi.setSystemTime(new Date("2026-12-06T09:30:00.000Z"));
    await oeffnen();
    const nach = await cloches();

    // L'app a sonné : la cloche a changé de type, de titre et de texte.
    const nachDuMonat = duMonat(nach);
    expect(nachDuMonat).toHaveLength(2);
    expect(nachDuMonat.every((n) => n.typ === "lohn_monat_wieder_geoeffnet")).toBe(true);
    expect(nachDuMonat.every((n) => n.titel.includes("wieder geöffnet"))).toBe(true);
    expect(nachDuMonat.every((n) => n.text === GRUND), "le motif est dans la cloche").toBe(true);
    // Et la boîte ne porte JAMAIS deux cloches contradictoires pour un mois.
    expect(nachDuMonat.filter((n) => n.typ === "lohn_monat_geschlossen")).toHaveLength(0);

    // L'INSTRUMENT, LUI, NE VOIT RIEN : les ids n'ont pas changé.
    expect(neueMeldungen(vor, nach), "la lecture du banc rend une liste vide").toHaveLength(0);
    // D'où, mot pour mot, le motif de la preuve : « aucun avis n'est parti ».
    expect(duMonat(vor).map((n) => n.id).sort()).toEqual(nachDuMonat.map((n) => n.id).sort());

    // Le journal, lui, a bien son acte — c'est pourquoi AUDIT passe et
    // NOTIFICATION échoue sur le même geste.
    const spur = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_monat_wieder_geoeffnet");
    expect(spur).toHaveLength(1);
    expect(spur[0].grund).toBe(GRUND);
  });

  it("⭐ LA RE-CLÔTURE à 11:00 : même chose en sens inverse", async () => {
    await schliessen();
    vi.setSystemTime(new Date("2026-12-06T09:30:00.000Z"));
    await oeffnen();
    const vor = await cloches();
    vi.setSystemTime(new Date("2026-12-06T11:00:00.000Z"));
    await schliessen();
    const nach = await cloches();

    expect(duMonat(nach).every((n) => n.typ === "lohn_monat_geschlossen"), "la boîte redit « geschlossen »").toBe(true);
    expect(duMonat(nach)).toHaveLength(2);
    expect(neueMeldungen(vor, nach), "et l'instrument ne voit toujours rien").toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ③ LE TÉMOIN CONTRAIRE : L'INSTRUMENT N'EST PAS AVEUGLE EN GÉNÉRAL
// ------------------------------------------------------------
describe("③ Ce que la même lecture voit très bien", () => {
  it("une cloche d'un AUTRE mois a un id neuf : elle est vue", async () => {
    await schliessen();
    const vor = await cloches();
    vi.setSystemTime(new Date("2027-01-04T09:00:00.000Z"));
    await abschlussRepository.schliessen({ monat: "2026-12",
      schnappschuss: { lohn: { mitarbeiter: 3 } }, akteur: AKTEUR, rolle: "master", notiz: "T8" });
    const nach = await cloches();
    expect(neueMeldungen(vor, nach).length, "deux avis neufs, vus par la même lecture").toBe(2);
  });

  it("la maison SAIT déjà distinguer un remplacement d'une réémission inerte", () => {
    // `meldungUnveraendert` : réémettre à l'identique n'est pas émettre. C'est
    // la fonction que l'instrument pourrait réutiliser — elle est exportée.
    expect(typeof N.meldungUnveraendert).toBe("function");
    const a = { id: "x", typ: "lohn_monat_geschlossen", titel: "A" };
    const b = { id: "x", typ: "lohn_monat_wieder_geoeffnet", titel: "B" };
    expect(N.meldungUnveraendert(a, a)).toBe(true);
    expect(N.meldungUnveraendert(a, b), "un remplacement n'est PAS une réémission inerte").toBe(false);
  });

  it("et la lecture du banc, elle, ne compare que les ids — la ligne est citée", () => {
    expect(SANDKASTEN).toContain("const alt = new Set((vor.meldungen || []).map((n) => n && n.id));");
    expect(SANDKASTEN).toContain("return (nach.meldungen || []).filter((n) => n && !alt.has(n.id));");
  });
});

// ------------------------------------------------------------
//  ④ LES DEUX AUTRES GESTES DE LA FAMILLE, DANS MON DOMAINE
// ------------------------------------------------------------
describe("④ Le même canal ailleurs chez moi", () => {
  it("⭐ `lnDossierRepository.phaseZuruecknehmen` RETIRE une cloche, il n'en envoie aucune", () => {
    // Le Rückweg ⑪ du dossier LN : « l'émetteur retire sa cloche quand le fait
    // est réglé ». La porte n'appelle donc PAS `sende` — et le contrôle
    // NOTIFICATION, qui exige qu'un avis PARTE, ne peut pas juger une porte
    // dont le travail est d'en retirer un. Le registre lui-même le dit : sa
    // preuve de vert EST l'appel de retrait.
    const i = DOSSIER_SRC.indexOf("async phaseZuruecknehmen({ key, akteur, rolle, grund } = {}) {");
    expect(i).toBeGreaterThan(0);
    const corps = DOSSIER_SRC.slice(i, DOSSIER_SRC.indexOf("\n  },", i));
    expect(corps).toContain("await notificationsRepository.zurueckziehen(glockenId(k));");
    expect(corps).not.toMatch(/notificationsRepository\.sende\(/);
    const t = SWEEP.tore.find((x) => x.porte === "lnDossierRepository.phaseZuruecknehmen");
    expect(t.kontrollen.NOTIFICATION.beleg).toContain("zurueckziehen(glockenId(k))");
    expect(t.kontrollen.NOTIFICATION.banc.beweis.grund).toBe("aucun avis n'est parti");
  });

  it("`lnManagementRepository.ablehnen` sonne aussi sur une clef déterministe", () => {
    // Même forme : une cloche par Kasten, remplacée à chaque issue. Ses deux
    // gestes-défauts sont des passages `#kontrolle` (modus « objet »), que la
    // file de M4 range déjà parmi les 21 cas à écarter avant d'accuser l'app
    // (RAPPORTS/M4-NOTIFICATION.md ②). D2 nomme le canal ; le rejeu de ces
    // passages appartient au banc, pas à ce fichier.
    expect(LN_MGMT_SRC).toContain("id: `ln-abgelehnt:${key}`,");
    expect(LN_MGMT_SRC).toContain("id: `ln-eskalation:${key}`,");
  });
});
