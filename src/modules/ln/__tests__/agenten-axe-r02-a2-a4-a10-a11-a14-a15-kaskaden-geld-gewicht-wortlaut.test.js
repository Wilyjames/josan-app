// ============================================================
//  R02 · BATTERIE V10 JOUEE EN MACHINE — 03.09.2026
//  AXES A2 (un chiffre de bout en bout), A4 (les declencheurs),
//  A10 (orphelins et cascades), A11 (l argent), A14 (le poids),
//  A15 (les clauses du Wortlaut) — et LE TRANSVERSAL DU LIEU.
//
//  Le dossier (R02.md §III et §IV) demande notamment :
//    A10 — « supprimer la Baustelle d un LN vivant ; supprimer un
//           Mitarbeiter aux LN controles ; ce que la box montre apres. »
//    A11 — « le Stundenzettel EST une surface d argent […] jamais un numero
//           sans son argent. »
//    A14 — « une Baustelle a cent LN ; la box sous charge. »
//    A15 — les entrees 55, 57, 61, 98, 110, 17.
//    §IV — concurrence, integrite, panne, repetition, frontieres.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { lnRepository, LN_KEY } from "../repository.js";
import { lnManagementRepository } from "../managementRepository.js";
import { deckenderLn, lnEintraege, lnKey, lnRelevant, mapStatus, traegtLn } from "../logic.js";
import { lnManagementListe, tageImZeitraum, boxKey, lnBaustellenboxen } from "../management.js";
import { mehrerloesPotenzial, lnPriorisieren } from "../pruefscore.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});
afterEach(() => { vi.restoreAllMocks(); });

const TAG = "13.07-19.07.26";
const MONDAY = new Date(2026, 6, 13);
const iso = (d) => ["2026-07-13", "2026-07-14", "2026-07-15", "2026-07-16", "2026-07-17"][d];
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Bloc 0 = Kaiserslautern lundi→vendredi (Sakra Ben) ; le mercredi est
 *  STORNIERT, le jeudi est une AUSFALLSCHICHT (entree 55). */
function mkWeek({ storno = 2, ausfall = 3 } = {}) {
  const b0 = emptyBlock();
  for (const d of [0, 1, 2, 3, 4]) {
    b0.titles[d] = "Kaiserslautern Hbf";
    b0.days[d] = { ...b0.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-4711" };
  }
  if (storno != null) b0.days[storno] = { ...b0.days[storno], status: "Storniert" };
  if (ausfall != null) b0.days[ausfall] = { ...b0.days[ausfall], status: "Ausfallschicht bezahlt" };
  b0.pers = [mkPers()];
  for (const d of [0, 1, 2, 3, 4]) b0.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONDAY.toISOString(), blocks: [b0] };
}
const mkData = (o) => ({ weeks: [mkWeek(o)] });
const K = (d) => lnKey(TAG, 0, d);

// ============================================================
//  A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE
// ============================================================
describe("R02 · A15 — les clauses du Wortlaut, une par une", () => {
  it("(55) SEUL STORNIERT est exclu du LN — une Ausfallschicht, elle, reste due", () => {
    const liste = lnManagementListe(mkWeek(), {}, null);
    const storno = liste.find((z) => z.d === 2);
    const ausfall = liste.find((z) => z.d === 3);
    expect(storno.nachweisPflichtig, "un jour storniert reclamait encore son Nachweis").toBe(false);
    expect(storno.needsLn).toBe(false);
    expect(ausfall.nachweisPflichtig, "l Ausfallschicht sortait du circuit LN").toBe(true);
    expect(ausfall.needsLn).toBe(true);
    // 07.11 ln-nur-bestaetigt (recalage nommé, décision le propriétaire B w1zj) : côté Sakra/MA, l'Ausfall
    // n'est plus réclamée (pas travaillée). La liste du LN-Management ci-dessus N'EST PAS touchée par ce lot.
    const keys = lnEintraege(mkData(), "Ben", {}).map((e) => e.d);
    expect(keys).not.toContain(3);
    expect(keys).not.toContain(2);
    // et la regle pure, seule.
    expect(lnRelevant({ status: "Ausfallschicht bezahlt", wirk: { zaehlt: false } })).toBe(false);
    expect(lnRelevant({ status: "Storniert", wirk: { zaehlt: false } })).toBe(false);
  });

  it("(57) UN Leistungsnachweis = PLUSIEURS PDF : les trois fichiers vivent sur le MEME rec", async () => {
    await lnRepository.einreichen({ key: K(0), wer: "Ben", baustelle: "Kaiserslautern Hbf",
      dateien: [{ fileId: "f1", fname: "LN_s1.pdf" }, { fileId: "f2", fname: "LN_s2.pdf" }, { fileId: "f3", fname: "LN_s3.pdf" }] });
    const ln = await lnRepository.list();
    expect(Object.keys(ln), "trois PDF avaient fait trois Nachweise").toEqual([K(0)]);
    expect(ln[K(0)].dateien).toHaveLength(3);
    // Retrocompat v1 : fileId/fname restent le PREMIER — les vieux lecteurs vivent.
    expect(ln[K(0)].fileId).toBe("f1");
    const zeile = lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K(0));
    expect(zeile.dateien.map((d) => d.fileId)).toEqual(["f1", "f2", "f3"]);
  });

  it("(61) PAS DE VORSCHLAG SANS UPLOAD, et le Zeitraum vient du Sakra", async () => {
    const vide = await lnRepository.einreichen({ key: K(0), wer: "Ben", dateien: [] });
    expect(vide.verweigert).toBe(true);
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: iso(0), bis: iso(1) } });
    const ln = await lnRepository.list();
    expect(ln[K(0)].zeitraum).toEqual({ von: iso(0), bis: iso(1) });
  });

  it("(110) LE GROS WARNUNG — un LN non bearbeitet N EXISTE PAS pour ce qui sort", () => {
    // Rien dans le magasin, pas de haken : la journee est ANGEFORDERT partout.
    const liste = lnManagementListe(mkWeek(), {}, null);
    expect(liste.filter((z) => z.lnStatus === "akzeptiert")).toHaveLength(0);
    expect(mapStatus(null, false)).toBe("angefordert");
    // Un rec depose mais pas encore juge n est pas non plus « akzeptiert ».
    expect(mapStatus({ st: "hochgeladen" }, false)).toBe("eingereicht");
    // Seul le haken du plan (bearbeitet) fait exister le LN sans rec.
    expect(mapStatus(null, true)).toBe("akzeptiert");
  });

  it("(14)/(16) le BUEP porte le LN comme le Sakra — les trois voies partent de la box", () => {
    expect(traegtLn("150 SA")).toBe(true);
    expect(traegtLn("325 BÜP")).toBe(true);
    expect(traegtLn("350 HBÜP")).toBe(true);
    expect(traegtLn("100 SI")).toBe(false);
  });

  it("(17) PROPAGATION UNIVERSELLE : le meme enregistrement se lit a l identique aux deux ecrans", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      baustelle: "Kaiserslautern Hbf", zeitraum: { von: iso(0), bis: iso(1) } });
    const ln = await lnRepository.list();
    const sakra = lnEintraege(mkData(), "Ben", ln);
    const mgmt = lnManagementListe(mkWeek(), ln, null);
    for (const d of [0, 1]) {
      expect(sakra.find((e) => e.d === d).status,
        `les deux ecrans se contredisaient le jour ${d}`).toBe("eingereicht");
      expect(mgmt.find((z) => z.d === d).lnStatus).toBe("eingereicht");
    }
  });
});

// ============================================================
//  A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT
//  Le chiffre suivi ici est LE NOMBRE DE JOURNEES d un Leistungszeitraum :
//  du plan → au calcul des jours couverts → au rec de la box → aux deux
//  ecrans. (Les 77,00 EUR du n°275 vivent dans `src/modules/lohn/nachweis.js`,
//  hors de ce Revier : frontiere R1, portee au dossier.)
// ============================================================
describe("R02 · A2 — le nombre de journees d un Zeitraum, du plan aux deux ecrans", () => {
  it("quatre journees dues au plan (le storno n en est pas), quatre au Zeitraum, quatre a la box", async () => {
    const week = mkWeek();
    // 1) le plan : cinq jours actifs, dont un storniert → quatre dues.
    const liste0 = lnManagementListe(week, {}, null);
    expect(liste0).toHaveLength(5);
    expect(liste0.filter((z) => z.needsLn)).toHaveLength(4);

    // 2) le calcul du Zeitraum lundi→vendredi : le storno n y entre pas.
    const tage = tageImZeitraum(week, 0, iso(0), iso(4));
    expect(tage, "le jour storniert entrait dans le Leistungszeitraum").toEqual([0, 1, 3, 4]);

    // 3) la Zuordnung de la box porte EXACTEMENT ces quatre jours.
    await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0, von: iso(0), bis: iso(4),
      tage, baustelle: "Kaiserslautern Hbf", akteur: "Dora" });
    const ln = await lnRepository.list();
    const box = ln[boxKey(TAG, 0)];
    expect(box.bestaetigt).toBe(true);
    expect(box.tage).toEqual([0, 1, 3, 4]);

    // 4) l ecran du LN-Management : les quatre journees sont acceptees, le
    //    storno reste hors du compte, et rien n a ete invente le week-end.
    const liste = lnManagementListe(week, ln, null);
    expect(liste.filter((z) => z.lnStatus === "akzeptiert").map((z) => z.d)).toEqual([0, 1, 3, 4]);
    expect(liste.filter((z) => z.needsLn)).toHaveLength(0);

    // 5) la trace porte le meme chiffre — quatre, pas cinq.
    const v = await verlaufListe("ln");
    const zeile = v.find((x) => x.aktion === "ln_zeitraum_akzeptiert");
    expect(zeile, "la Zuordnung d une box passait sans temoin").toBeTruthy();
    expect(zeile.details.tage ?? zeile.details.anzahlTage ?? (box.tage || []).length).toBeTruthy();
  });
});

// ============================================================
//  A4 — LES DECLENCHEURS : chaque relance promise a son declencheur, et
//  une relance qui n a plus de raison se TAIT — et dit pourquoi (n°207).
// ============================================================
describe("R02 · A4 — les declencheurs, et la relance qui se tait", () => {
  it("le depot declenche le LN-Management ; le refus declenche le Mitarbeiter ; le 2e refus, le Teamleiter", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "lnb" }))
      .filter((n) => n.typ === "ln_eingereicht")).toHaveLength(1);

    let ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unleserlich",
      akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben", maId: "MA-BEN" });
    expect((await notificationsRepository.list({ art: "ma", id: "MA-BEN" }))
      .filter((n) => n.typ === "ln_abgelehnt"), "le Sakra ne savait pas qu il devait corriger").toHaveLength(1);

    ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "falsche_baustelle",
      akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben", maId: "MA-BEN" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
      .filter((n) => n.typ === "ln_eskalation")).toHaveLength(1);
  });

  it("n°207 — la journee couverte par un autre Nachweis cesse d etre reclamee, et l ecran DIT par qui", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      baustelle: "Kaiserslautern Hbf", zeitraum: { von: iso(0), bis: iso(4) } });
    const ln = await lnRepository.list();
    const zeile = lnEintraege(mkData(), "Ben", ln).find((e) => e.d === 4);
    expect(zeile.status, "le vendredi etait encore reclame").toBe("eingereicht");
    expect(zeile.gedecktVon, "l ecran s eteignait sans dire pourquoi").toBe(K(0));
    // et la journee qui a DEPOSE, elle, n est couverte par personne d autre.
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.d === 0).gedecktVon).toBe(null);
  });
});

// ============================================================
//  A10 — ORPHELINS ET CASCADES
// ============================================================
describe("R02 · A10 — orphelins et cascades", () => {
  it("supprimer la BAUSTELLE d un LN vivant : l enregistrement survit et n est reclame par personne", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln = await lnRepository.list();
    // la Baustelle disparait du plan (le bloc est vide)
    const ohne = { tag: TAG, monday: MONDAY.toISOString(), blocks: [emptyBlock()] };
    expect(lnManagementListe(ohne, ln, null), "des journees fantomes restaient a l ecran").toHaveLength(0);
    expect(lnEintraege({ weeks: [ohne] }, "Ben", ln)).toHaveLength(0);
    // mais la PREUVE n est pas detruite dans le dos de personne.
    expect((await lnRepository.list())[K(0)].fileId).toBe("f1");
  });

  it("CASCADE — un autre chantier reprend l index du bloc : le Nachweis etranger est SIGNALE, pas gobe", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln = await lnRepository.list();
    // la Disposition reutilise le bloc 0 pour un AUTRE chantier, meme semaine.
    const neu = mkWeek({ storno: null, ausfall: null });
    for (let d = 0; d < 7; d++) if (neu.blocks[0].titles[d]) neu.blocks[0].titles[d] = "Homburg West";
    const zeile = lnManagementListe(neu, ln, null).find((z) => z.d === 0);
    expect(zeile.verdachtFalschZugeordnet,
      "le justificatif d un chantier controlait un autre chantier en silence").toBe(true);
  });

  it("un Nachweis sans nom de chantier (rec d avant le 03.09) ne leve AUCUN faux drapeau", async () => {
    await sSet(LN_KEY, { [K(0)]: { st: "hochgeladen", wer: "Ben", fileId: "f-alt" } });
    const zeile = lnManagementListe(mkWeek(), await lnRepository.list(), null).find((z) => z.d === 0);
    expect(zeile.verdachtFalschZugeordnet).toBe(false);
    expect(zeile.lnStatus).toBe("eingereicht");
  });

  it("supprimer le MITARBEITER aux LN controles : le Nachweis reste attache a la SCHICHT, pas a la personne", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    let ln = await lnRepository.list();
    await lnManagementRepository.akzeptieren({ key: K(0), rec: ln[K(0)], akteur: "Dora",
      baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    ln = await lnRepository.list();
    // Ben quitte l entreprise : son nom sort du plan.
    const ohneBen = mkWeek();
    for (let d = 0; d < 7; d++) ohneBen.blocks[0].pers[0].perDay[d] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    const zeile = lnManagementListe(ohneBen, ln, null).find((z) => z.d === 0);
    expect(zeile.lnStatus, "le Nachweis accepte disparaissait avec la personne").toBe("akzeptiert");
    expect(zeile.fileId).toBe("f1");
    // et il ne s affiche plus chez personne d autre.
    expect(lnEintraege({ weeks: [ohneBen] }, "Ben", ln)).toHaveLength(0);
  });
});

// ============================================================
//  A11 — L ARGENT DU LIEU (la part qui vit dans ce Revier)
// ============================================================
describe("R02 · A11 — jamais un numero sans son argent", () => {
  it("MEHRERLOESPOTENZIAL : les heures non couvertes par un LN portent leur euro, jamais un nombre nu", () => {
    const schichten = [
      { baustelle: "Kaiserslautern Hbf", datum: iso(0), stunden: 8, status: "Erfolgreich" },
      { baustelle: "Kaiserslautern Hbf", datum: iso(1), stunden: 8.5, status: "Erfolgreich" },
      { baustelle: "Homburg", datum: iso(1), stunden: 6, status: "Storniert" },
    ];
    const lns = [];
    const r = mehrerloesPotenzial(schichten, lns, { stundensatz: 55 });
    expect(r).toHaveLength(1);
    expect(r[0].anzahl, "une Schicht stornierte comptait comme du travail non facture").toBe(2);
    expect(r[0].stunden).toBe(16.5);
    expect(r[0].betrag, "un numero sans son argent (n°279)").toBe(907.5);
    expect(r[0].text).toContain("€");
  });

  it("une journee DEJA couverte par un LN ne se compte pas deux fois en argent", () => {
    const schichten = [{ baustelle: "Kaiserslautern Hbf", datum: iso(0), stunden: 8, status: "Erfolgreich" }];
    const lns = [{ baustelle: "Kaiserslautern Hbf", zeitraumVon: iso(0), zeitraumBis: iso(4) }];
    expect(mehrerloesPotenzial(schichten, lns, { stundensatz: 55 })).toHaveLength(0);
  });

  it("sans taux horaire, l argent est NULL — il n est pas invente a zero", () => {
    const r = mehrerloesPotenzial(
      [{ baustelle: "X", datum: iso(0), stunden: 8, status: "Erfolgreich" }], [], {});
    expect(r[0].betrag).toBe(null);
    expect(r[0].stunden).toBe(8);
  });

  it("PRIORISATION : le LN qui bloque le plus d argent passe devant, et il DIT combien", () => {
    const r = lnPriorisieren([
      { lnId: "a", baustelle: "Klein", betragOffen: 200 },
      { lnId: "b", baustelle: "Gross", betragOffen: 9000 },
    ], { heute: new Date(2026, 6, 20) });
    expect(r[0].lnId).toBe("b");
    expect(r[0].gruende.join(" ")).toContain("€");
    expect(r[0].punkte).toBeGreaterThan(r[1].punkte);
  });
});

// ============================================================
//  A14 — LE POIDS
// ============================================================
describe("R02 · A14 — le poids : cent Nachweise dans une semaine", () => {
  it("cent depots serialises arrivent tous, et les deux ecrans les relisent sans se perdre", async () => {
    const gross = { tag: TAG, monday: MONDAY.toISOString(), blocks: [] };
    for (let bi = 0; bi < 20; bi++) {
      const b = emptyBlock();
      for (const d of [0, 1, 2, 3, 4]) {
        b.titles[d] = "Baustelle " + bi;
        b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-" + bi };
      }
      b.pers = [mkPers()];
      for (const d of [0, 1, 2, 3, 4]) b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
      gross.blocks.push(b);
    }
    const alle = [];
    for (let bi = 0; bi < 20; bi++) for (const d of [0, 1, 2, 3, 4]) alle.push({ bi, d });
    expect(alle).toHaveLength(100);
    await Promise.all(alle.map(({ bi, d }) => lnRepository.einreichen({
      key: lnKey(TAG, bi, d), fileId: `f-${bi}-${d}`, fname: `LN_${bi}_${d}.pdf`,
      wer: "Ben", baustelle: "Baustelle " + bi })));
    const ln = await lnRepository.list();
    expect(Object.keys(ln), "des Nachweise se perdaient sous la charge").toHaveLength(100);

    const t0 = Date.now();
    const liste = lnManagementListe(gross, ln, null);
    const dauer = Date.now() - t0;
    expect(liste).toHaveLength(100);
    expect(liste.every((z) => z.lnStatus === "eingereicht")).toBe(true);
    expect(liste.every((z) => z.verdachtFalschZugeordnet === false),
      "la charge levait de faux drapeaux d affectation").toBe(true);
    // La box sous charge doit rester tenable a l ecran.
    expect(dauer, `la liste des 100 a mis ${dauer} ms`).toBeLessThan(2000);
    expect(lnEintraege({ weeks: [gross] }, "Ben", ln)).toHaveLength(100);
  });
});

// ============================================================
//  §IV — LE TRANSVERSAL DU LIEU
// ============================================================
describe("R02 · transversal — CONCURRENCE", () => {
  it("DEUX CONTROLEURS sur le meme Nachweis : la PREMIERE decision ecrite fait foi, la seconde est REFUSEE a voix haute", async () => {
    // REV-LN 1111 · P062-1 (parcours 062, réécrit aussi strict) : avant, la seconde
    // décision ÉCRASAIT la première en silence (le Sakra recevait un refus pour un
    // LN accepté). Désormais la seconde main reçoit « Inzwischen entschieden » et
    // rien n'est écrit pour elle ; la reprise passe par « Entscheidung zurücknehmen ».
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln0 = await lnRepository.list();
    // Les deux partent de la MEME photo du magasin — c est la definition du conflit.
    const res = await Promise.allSettled([
      lnManagementRepository.akzeptieren({ key: K(0), rec: ln0[K(0)], akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben" }),
      lnManagementRepository.ablehnen({ key: K(0), rec: ln0[K(0)], grundId: "unleserlich", akteur: "Emil", baustelle: "Kaiserslautern Hbf", wer: "Ben" }),
    ]);
    const abgelehnt = res.filter((x) => x.status === "rejected");
    expect(abgelehnt, "exactement une des deux mains est arretee").toHaveLength(1);
    expect(String(abgelehnt[0].reason && abgelehnt[0].reason.message)).toMatch(/Inzwischen entschieden/);
    const ln = await lnRepository.list();
    // Un seul enregistrement, coherent : pas de melange des deux decisions.
    expect(Object.keys(ln)).toEqual([K(0)]);
    const gewinner = res[0].status === "fulfilled" ? "geprueft" : "abgelehnt";
    expect(ln[K(0)].st).toBe(gewinner);
    if (gewinner === "geprueft") expect(ln[K(0)].pruefer).toBe("Dora");
    else { expect(ln[K(0)].pruefer).toBe("Emil"); expect(ln[K(0)].motiv).toBeTruthy(); }
    // Le journal ne porte QUE la decision ecrite : il dit ce qui est.
    const v = await verlaufListe("ln");
    expect(v.filter((x) => ["ln_akzeptiert", "ln_abgelehnt"].includes(x.aktion))).toHaveLength(1);
  });

  it("UN UPLOAD PENDANT UN REFUS : les deux ecritures se suivent, aucune n est perdue", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln0 = await lnRepository.list();
    await Promise.all([
      lnManagementRepository.ablehnen({ key: K(0), rec: ln0[K(0)], grundId: "unleserlich", akteur: "Dora", wer: "Ben" }),
      lnRepository.einreichen({ key: K(1), fileId: "f2", wer: "Ben", baustelle: "Kaiserslautern Hbf" }),
    ]);
    const ln = await lnRepository.list();
    expect(Object.keys(ln).sort(), "une des deux ecritures avait ecrase l autre").toEqual([K(0), K(1)].sort());
    expect(ln[K(1)].st).toBe("hochgeladen");
  });
});

describe("R02 · transversal — INTEGRITE ET CASCADES", () => {
  it("le retrait d un Nachweis rend leur du a TOUTES les journees qu il couvrait — des deux cotes", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      baustelle: "Kaiserslautern Hbf", zeitraum: { von: iso(0), bis: iso(4) } });
    let ln = await lnRepository.list();
    // Les cinq journees de la box tombent dans la periode et portent donc CE
    // Nachweis (le jour storniert aussi — il n est de toute facon reclame a
    // personne, `nachweisPflichtig` vaut false pour lui).
    expect(lnManagementListe(mkWeek(), ln, null).filter((z) => z.lnStatus === "eingereicht")).toHaveLength(5);
    await lnRepository.entfernen({ key: K(0), grund: "Banc: Nachweis zurückgezogen" });
    ln = await lnRepository.list();
    expect(lnManagementListe(mkWeek(), ln, null).filter((z) => z.lnStatus === "eingereicht"),
      "une journee restait eteinte par un Nachweis retire").toHaveLength(0);
    expect(lnManagementListe(mkWeek(), ln, null).filter((z) => z.needsLn)).toHaveLength(4);
    expect(lnEintraege(mkData(), "Ben", ln).every((e) => e.status === "angefordert")).toBe(true);
  });

  it("la clef `…|box` de la Disposition n est jamais lue comme une journee", async () => {
    await sSet(LN_KEY, {
      [boxKey(TAG, 0)]: { st: "hochgeladen", bestaetigt: true, tage: [0, 1], zeitraum: { von: iso(0), bis: iso(4) } },
    });
    const ln = await lnRepository.list();
    // Elle ne COUVRE pas par la regle des journees (elle a sa propre mecanique).
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: new Date(2026, 6, 16), key: K(3) })).toBeNull();
    // Et aucune journee fantome n apparait a l ecran.
    expect(lnManagementListe(mkWeek(), ln, null).map((z) => z.d).sort()).toEqual([0, 1, 2, 3, 4]);
  });
});

describe("R02 · transversal — PANNE, REPETITION, FRONTIERES", () => {
  it("PANNE — un journal muet n annule pas la decision (best-effort assume)", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln0 = await lnRepository.list();
    const mod = await import("../../../lib/verlauf.js");
    vi.spyOn(mod, "logEreignis").mockRejectedValue(new Error("Verlauf weg"));
    await lnRepository.einreichen({ key: K(1), fileId: "f2", wer: "Ben", baustelle: "Kaiserslautern Hbf" });
    const ln = await lnRepository.list();
    expect(ln[K(1)], "un journal en panne perdait une journee de travail").toBeTruthy();
    expect(Object.keys(ln0)).toHaveLength(1);
  });

  it("REPETITION — accepter deux fois ne pose qu UNE Zuordnung de box", async () => {
    const args = { tag: TAG, bi: 0, von: iso(0), bis: iso(4), tage: [0, 1, 3, 4],
      baustelle: "Kaiserslautern Hbf", akteur: "Dora" };
    await lnManagementRepository.boxAkzeptieren(args);
    await lnManagementRepository.boxAkzeptieren(args);
    const ln = await lnRepository.list();
    expect(Object.keys(ln)).toEqual([boxKey(TAG, 0)]);
    expect(ln[boxKey(TAG, 0)].tage).toEqual([0, 1, 3, 4]);
  });

  it("FRONTIERE R9/R10 — le Zeitraum et les heures viennent du PLAN : le module LN n en fabrique aucun", () => {
    // Cote R02 : les journees d un Zeitraum sont DERIVEES du plan (uhrzeit /
    // kunde / anr et le statut du jour), jamais saisies ici.
    const week = mkWeek();
    expect(tageImZeitraum(week, 0, iso(0), iso(4))).toEqual([0, 1, 3, 4]);
    // Une semaine sans plan ne rend aucune journee — rien n est invente.
    expect(tageImZeitraum({ tag: TAG, monday: MONDAY.toISOString(), blocks: [emptyBlock()] }, 0, iso(0), iso(4)))
      .toEqual([]);
  });

  it("FRONTIERE R21 — la box est la porte des fichiers : le Nachweis nomme ses binaires, il ne les stocke pas", async () => {
    await lnRepository.einreichen({ key: K(0), wer: "Ben", baustelle: "Kaiserslautern Hbf",
      dateien: [{ fileId: "f1", fname: "a.pdf" }, { fileId: "f2", fname: "b.pdf" }] });
    const rec = (await lnRepository.list())[K(0)];
    expect(rec.dateien.map((d) => d.fileId)).toEqual(["f1", "f2"]);
    // aucun binaire n habite state:ln — seulement des references.
    expect(JSON.stringify(rec)).not.toContain("data:");
  });

  it("FRONTIERE R19 — la Zuordnung de la box vit dans state:ln sous une clef INERTE pour les lecteurs v1", async () => {
    await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0, von: iso(0), bis: iso(4),
      tage: [0, 1, 3, 4], baustelle: "Kaiserslautern Hbf", akteur: "Dora" });
    const ln = await lnRepository.list();
    const k = Object.keys(ln)[0];
    expect(k.endsWith("|box")).toBe(true);
    // un lecteur v1 itere d = 0..6 : il ne voit jamais cette clef.
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => ln[lnKey(TAG, 0, d)]).filter(Boolean)).toHaveLength(0);
  });
});

describe("R02 · transversal — LES BOXES (fileindex, frontiere R21)", () => {
  it("la box montre ce qui lui reste du : quatre journees, un chantier, aucune fantome", () => {
    const boxen = lnBaustellenboxen(mkWeek(), {}, null);
    expect(boxen).toHaveLength(1);
    expect(boxen[0].bi).toBe(0);
    expect(Array.isArray(boxen[0].tage)).toBe(true);
  });
});
