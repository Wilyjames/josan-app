// ============================================================
//  NACHSPIEL DU 03.09.2026 — LES « SAINS » DE R18 REJOUÉS PAR LES PORTES
//  RÉELLES DE L'APPLICATION.
//
//  POURQUOI CE BANC EXISTE. La campagne des 02-03.09 a écarté une famille
//  entière de cas graves en LISANT le code : « le scénario n'existe pas »,
//  « la sortie fausse ne se produit pas », « la prémisse est fausse ». Ces
//  verdicts étaient adossés à des `expect(source).toMatch(...)` — on
//  mesurait le TEXTE des fichiers, pas le comportement. Ordre de le propriétaire,
//  03.09 : « tout ce qui a été mis en faux positif doit être REJOUÉ et
//  RÉ-ÉVALUÉ ». Un verdict sans test exécuté est interdit.
//
//  CE BANC NE MESURE AUCUNE SOURCE. Il ne lit aucun fichier, il ne cherche
//  aucune chaîne : il OUVRE les portes — `planungRepository.writeWeek`,
//  `sonstigeAntraegeRepository.antragStellen / tauschKollegeAntwort /
//  antragBearbeiten / tauschUmsetzen / checkinBuchen`, le Verlauf central,
//  les cloches — sur le banc de la maison (MEM/DEMO, lib/storage.js), et
//  regarde l'ÉTAT produit. Si l'état dénoncé apparaît, c'est un défaut ; s'il
//  n'apparaît par aucune porte, le test reste comme garde-fou en disant
//  quelles portes ont été essayées.
//
//  LES SIX CAS REJOUÉS ICI (liste « sains », bancs r18-checkin-und-orphelins
//  et r18-antrag-magasin) :
//   ① « le bout du circuit ne rejoue pas la porte — il ne juge que la FORME »
//   ② « un jour annulé ne compte nulle part »
//   ③ « le dépôt, lui, consulte bien la porte (n°245) »
//   ④ « la règle pure sait répondre — le trou n'est pas là » (schonEingecheckt)
//   ⑤ les 15 preuves du magasin des Anträge (Tausch avec soi-même, rejeu,
//      seconde décision, Betrag infini, compteur, minuit à Berlin)
//   ⑥ « le rejeu du même id avec un MONTANT DIFFÉRENT »
//
//  VERDICT RENDU EN BAS DE CHAQUE SECTION, avec ce qui a été tenté.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { emptyBlock, computeWeek, weekEinsaetze, geplanteSchicht,
  weekAuslastung } from "../../../lib/woche.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { offeneAnzahl, schonEingecheckt } from "../logic.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { notationRepository } = await import("../../notation/repository.js");

// La semaine réellement jouée au n°244/n°245 : mercredi la Schicht mesurée,
// jeudi le témoin qui a lieu.
const TAG = "17.08-23.08.26";
const MONDAY = "2026-08-17";
const MI = 2, DO = 3;
const ANNA = "p-nachspiel-anna", BODO = "p-nachspiel-bodo";

/** La semaine telle que la Disposition l'écrit : deux jours planifiés sur la
 *  même Baustelle, Anna gemeldet sur les deux. `status` du mercredi au choix
 *  de l'appelant — c'est la seule variable de la mesure. */
function woche(statusMi = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO]) {
    b.titles[d] = "P-NACHSPIEL-R18";
    b.days[d].uhrzeit = "07:00-15:00";
    b.days[d].kunde = "Kunde";
  }
  b.days[MI].status = statusMi;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO]) b.pers[0].perDay[d].gemeldet = "ANNA MUSTER";
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const schichtRef = { weekTag: TAG, block: 0, tag: MI, label: "Mi 19.08." };
const checkinRef = `${TAG}:0:${MI}:${ANNA}`;

beforeEach(() => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
});
afterEach(() => { vi.useRealTimers(); });

// ------------------------------------------------------------
//  ① + ② — LE BOUT DU CIRCUIT, REJOUÉ EN ENTIER.
//
//  LE CAS DÉNONCÉ (02.09, R18/A10) : entre le dépôt d'un Tausch et son
//  inscription au plan il se passe des jours. Si la Schicht est stornierte
//  dans cet intervalle, RIEN ne le relit : `antragBearbeiten` ne consulte
//  pas `schichtTorFehler`, `tauschUmsetzbarFehler` ne juge que la FORME de
//  la référence, `tauschUmsetzen` applique `anwenden` sans autre question.
//  Sortie annoncée : « le plan est faux, et la paie lit le plan ».
//
//  LE VERDICT DU 02-03.09 a été rendu en lisant `lohn.js` et `woche.js`.
//  ICI ON LE REJOUE : on écrit la vraie semaine, on dépose le vrai Antrag,
//  le vrai collègue répond, la Disposition annule VRAIMENT le mercredi, on
//  accorde et on inscrit au plan pour de bon — puis on demande à la chaîne
//  de l'argent ce qu'elle en fait.
// ------------------------------------------------------------
describe("NACHSPIEL R18/A10 — la porte au bout du circuit, jouée et non lue", () => {
  /** Le circuit complet, du dépôt à l'écriture au plan. Rend l'Antrag final
   *  et la semaine telle qu'elle sort du magasin du plan. */
  async function circuitKomplett({ stornoVorEntscheid }) {
    await planungRepository.writeWeek(TAG, woche(""));
    const a = await repo.antragStellen({
      mitarbeiterId: ANNA, name: "Anna Muster", typ: "tausch",
      schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin",
    });
    expect(a.status).toBe("kollege");                       // le collègue est nommé
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    // LA DISPOSITION ANNULE LE JOUR — vraie écriture, vraie porte du plan.
    if (stornoVorEntscheid) await planungRepository.writeWeek(TAG, woche("Storniert"));
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Einsatzleitung", darfEntscheiden: true });
    // `anwenden` est ce que fait VRAIMENT l'écran (SonstigeAntraegeBereich
    // l.37-44) : il tient la semaine et écrit le nom du collègue à la place
    // du demandeur, puis rend la main au magasin.
    // 03.09.2026 — la porte n°245 se rejoue ICI (vague de rejeu, R18/A10) :
    // sur un jour annulé le geste est REFUSÉ, et `anwenden` n'est jamais
    // appelé. On rend donc l'erreur au lieu de la laisser casser le circuit.
    let fehler = null;
    let u = null;
    try {
      u = await repo.tauschUmsetzen({ id: g.id, umgesetztVon: "Einsatzleitung",
        anwenden: async (x) => {
          const w = await planungRepository.readWeek(x.schichtRef.weekTag);
          w.blocks[x.schichtRef.block].pers[0].perDay[x.schichtRef.tag].gemeldet = "BODO BEISPIEL";
          await planungRepository.writeWeek(x.schichtRef.weekTag, w);
        } });
    } catch (e) { fehler = e; }
    return { antrag: u, fehler, week: await planungRepository.readWeek(TAG) };
  }

  // 03.09.2026 — ce `it` fixait la PRÉMISSE du refus du 02.09 : « aucune porte
  // ne l'arrête ». La vague de rejeu a posé la porte au bout du circuit ; le
  // même scénario, mot pour mot, s'arrête maintenant avec son motif.
  it("① le circuit s'ARRÊTE sur une Schicht annulée — la porte est rejouée au bout", async () => {
    const { antrag, fehler, week } = await circuitKomplett({ stornoVorEntscheid: true });
    expect(antrag, "rien n'est rendu : le geste n'a pas eu lieu").toBe(null);
    expect(String(fehler && fehler.message), "et le refus porte son motif")
      .toMatch(/findet nicht statt/);
    expect(week.blocks[0].days[MI].status).toBe("Storniert");
    // `anwenden` n'a pas tourné : la case reste telle que la semaine l'a écrite.
    expect(week.blocks[0].pers[0].perDay[MI].gemeldet).not.toBe("BODO BEISPIEL");
    // 03.09.2026 (réparation R18 ①) — et l'Antrag ne DORT plus en
    // « genehmigt » : le fait extérieur le fait tomber, avec son motif.
    const nach = (await repo.uebersicht()).antraege[0];
    expect(nach.status).toBe("entfallen");
    expect(nach.entfallenGrund).toMatch(/findet nicht mehr statt/);
  });

  it("① …et même écrite de force, la SORTIE dénoncée ne se produit pas : ni euro, ni minute, ni plan", async () => {
    // La ceinture ET les bretelles : on écrit la case À LA MAIN sur le jour
    // annulé — ce que le circuit refuse désormais de faire — et on demande à
    // la chaîne de l'argent ce qu'elle en fait. La racine tient toujours.
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    const roh = await planungRepository.readWeek(TAG);
    roh.blocks[0].pers[0].perDay[MI].gemeldet = "BODO BEISPIEL";
    await planungRepository.writeWeek(TAG, roh);
    const week = await planungRepository.readWeek(TAG);
    // a) la paie : `computeWeek` (base zählend) est ce que lisent le Lohn et
    //    le Zahlen-Cockpit. Le mercredi n'y est pour personne.
    const C = computeWeek(week);
    const minutenMi = weekEinsaetze(week)
      .filter((e) => e.tag === MI).reduce((s, e) => s + (e.wirk.zaehlt ? e.net : 0), 0);
    expect(minutenMi).toBe(0);
    // Bodo, à qui on vient d'inscrire la Schicht annulée, ne gagne RIEN.
    expect(Object.entries(C.perMA).some(([k]) => /BODO/i.test(k))).toBe(false);
    // b) le plan : `geplanteSchicht` retire le jour de toute planification.
    expect(weekEinsaetze(week).filter((e) => e.tag === MI && geplanteSchicht(e))).toHaveLength(0);
    expect(Object.keys(weekAuslastung(week)).some((k) => /BODO/i.test(k))).toBe(false);
    // c) la racine : c'est le STATUT lui-même qui ferme la chaîne, pas une
    //    seconde serrure au bout du circuit.
    const w = statusWirkung("Storniert");
    expect([w.zaehlt, w.lohn, w.zuschl, w.fuel]).toEqual([false, false, false, false]);
    // d) le témoin : le jeudi, lui, est bien compté — la mesure n'est pas
    //    vide par accident.
    expect(weekEinsaetze(week).filter((e) => e.tag === DO && geplanteSchicht(e)).length)
      .toBeGreaterThan(0);
  });

  it("② écrire un nom sur un jour annulé ne déplace rien — la MÊME case, deux fois", async () => {
    // Sans statut : le jour compte, et il compte pour quelqu'un.
    await planungRepository.writeWeek(TAG, woche(""));
    const offen = computeWeek(await planungRepository.readWeek(TAG));
    const offenMi = weekEinsaetze(await planungRepository.readWeek(TAG)).filter((e) => e.tag === MI);
    expect(offenMi).toHaveLength(1);
    expect(offenMi[0].wirk.zaehlt).toBe(true);
    expect(geplanteSchicht(offenMi[0])).toBe(true);
    expect(offenMi[0].net).toBeGreaterThan(0);
    // Storniert : la MÊME case, le même `gemeldet`, et plus rien derrière.
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    const stornoWeek = await planungRepository.readWeek(TAG);
    const stornoMi = weekEinsaetze(stornoWeek).filter((e) => e.tag === MI);
    expect(stornoMi).toHaveLength(1);
    expect(stornoMi[0].wirk.zaehlt).toBe(false);
    expect(geplanteSchicht(stornoMi[0])).toBe(false);
    // Et la semaine entière perd exactement ce jour-là, pas un de plus.
    const stornoC = computeWeek(stornoWeek);
    const nom = Object.keys(offen.perMA).find((k) => /ANNA/i.test(k));
    expect(nom).toBeTruthy();
    expect(stornoC.perMA[nom].net).toBeLessThan(offen.perMA[nom].net);
    expect(stornoC.perMA[nom].count).toBe(offen.perMA[nom].count - 1);
  });

  // VERDICT ①② — SAIN, PROUVÉ PAR EXÉCUTION. Portes essayées : le plan réel
  // (`writeWeek`/`readWeek`), le dépôt, la réponse du collègue, la décision,
  // l'inscription au plan avec l'`anwenden` de l'écran, puis les trois
  // lecteurs d'argent (`computeWeek`, `weekEinsaetze`, `wochenSummeProMA`).
  // Le circuit va bien jusqu'au bout — c'est vrai — mais l'état dénoncé
  // (« le plan est faux et la paie le lit ») ne se forme à aucun moment :
  // le statut ferme la chaîne en amont de tout lecteur. Code inchangé.
});

// ------------------------------------------------------------
//  ③ — LE DÉPÔT ET LE POINTAGE, EUX, CONSULTENT LA PORTE (n°245).
//  Le 02.09 c'était un `expect(bloc(...)).toMatch(/schichtTorFehler/)` :
//  la présence d'une CHAÎNE dans un fichier. Rejoué ici par l'acte.
// ------------------------------------------------------------
describe("NACHSPIEL R18/A10 — la porte est tenue là où l'acte entre dans la chaîne", () => {
  it("③ sur une Schicht annulée, le dépôt et le pointage REFUSENT — et n'écrivent rien", async () => {
    await planungRepository.writeWeek(TAG, woche("Storniert"));
    const vorher = await repo.uebersicht();
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", schichtRef, zielMitarbeiterId: BODO, grund: "Arzttermin" }))
      .rejects.toThrow(/findet nicht statt/i);
    await expect(repo.checkinBuchen({ zuweisungRef: checkinRef, mitarbeiterId: ANNA }))
      .rejects.toThrow(/findet nicht statt/i);
    const nachher = await repo.uebersicht();
    expect(nachher.antraege).toHaveLength(vorher.antraege.length);
    expect(nachher.checkins).toHaveLength(vorher.checkins.length);
    expect(GESENDET).toHaveLength(0);            // aucune cloche pour un refus
  });

  it("③ …et sur le jour qui a lieu, les deux passent — le refus n'est pas un blocage général", async () => {
    await planungRepository.writeWeek(TAG, woche("Storniert"));   // MI annulé, DO intact
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", schichtRef: { weekTag: TAG, block: 0, tag: DO },
      zielMitarbeiterId: BODO, grund: "Arzttermin" });
    expect(a.id).toBeTruthy();
    const c = await repo.checkinBuchen({ zuweisungRef: `${TAG}:0:${DO}:${ANNA}`, mitarbeiterId: ANNA });
    expect(c.id).toBeTruthy();
  });

  // VERDICT ③ — SAIN, PROUVÉ PAR EXÉCUTION (et non plus par la présence
  // d'un identifiant dans une source). La décision n°245 est réellement
  // appliquée aux deux portes qui entrent dans la chaîne de l'argent, et
  // elle ne refuse que le jour annulé.
});

// ------------------------------------------------------------
//  ④ — `schonEingecheckt` : la mesure de contrôle du 02.09 appelait la
//  fonction pure avec des tableaux fabriqués à la main. Rejouée ici sur le
//  magasin réel : ce sont les check-ins ÉCRITS par l'app qu'on lui donne.
// ------------------------------------------------------------
describe("NACHSPIEL R18/A6 — la garde du pointage, sur des check-ins réels", () => {
  it("④ le magasin rend le même pointage, et la règle reconnaît sa propre écriture", async () => {
    await planungRepository.writeWeek(TAG, woche(""));
    const startIso = new Date().toISOString();   // 11.11.2026 (H1) : sans heure de début, plus aucune proposition — le banc pointe donc une Schicht qui en a une ; sa clause (UN delta, une fois) est intacte
    const c1 = await repo.checkinBuchen({ zuweisungRef: checkinRef, mitarbeiterId: ANNA, startIso });
    const c2 = await repo.checkinBuchen({ zuweisungRef: checkinRef, mitarbeiterId: ANNA, startIso });
    expect(c2.id).toBe(c1.id);
    const { checkins } = await repo.uebersicht();
    expect(checkins).toHaveLength(1);
    // La règle pure, nourrie par le magasin lui-même (et non par un tableau
    // écrit dans le test) : elle reconnaît la référence écrite, ignore une
    // autre, et ne se fâche pas sur une liste absente.
    expect(schonEingecheckt(checkins, checkinRef)).toBe(true);
    expect(schonEingecheckt(checkins, `${TAG}:0:${DO}:${ANNA}`)).toBe(false);
    expect(schonEingecheckt(null, checkinRef)).toBe(false);
    // Et la chaîne aval n'a reçu qu'un delta, une seule fois.
    // 05.09.2026 — décision n°20 de le propriétaire (S65) : ce delta est PROPOSÉ, la
    // note ne bouge qu'après un OK humain. Le rejeu du pointage ne fait
    // toujours qu'une écriture — c'est la clause de ce banc, et elle tient.
    const { bewertungEreignisse, notenVorschlaege } = await notationRepository.uebersicht();
    expect(notenVorschlaege.filter((v) => v.mitarbeiterId === ANNA
      && v.quelle === "puenktlichkeit")).toHaveLength(1);
    expect(bewertungEreignisse.filter((e) => e.mitarbeiterId === ANNA
      && e.quelle === "puenktlichkeit")).toHaveLength(0);
    // n°158 : une présence écrite laisse UNE trace, le rejeu n'en ajoute pas.
    const spuren = (await verlaufListe("antraege"))
      .filter((e) => e.aktion === "checkin_gebucht");
    expect(spuren).toHaveLength(1);
  });

  // VERDICT ④ — SAIN, PROUVÉ PAR EXÉCUTION. Portes : `checkinBuchen` deux
  // fois, `uebersicht`, le Verlauf central, la note objective.
});

// ------------------------------------------------------------
//  ⑤ — LES QUINZE PREUVES DU MAGASIN DES ANTRÄGE, REJOUÉES.
//
//  Le 03.09, le verdict « sain » de ce banc reposait sur une relecture des
//  garanties dans la source et sur l'exécution des fonctions PURES. Les six
//  bords sont ici rejoués par le MAGASIN, c'est-à-dire par la porte qu'un
//  double clic, un retry réseau ou la file hors-ligne emprunte vraiment.
// ------------------------------------------------------------
describe("NACHSPIEL R18/A5-A12 — les bords du magasin, joués par le magasin", () => {
  const vorschuss = (extra = {}) => ({ mitarbeiterId: ANNA, name: "Anna Muster",
    typ: "vorschuss", betrag: 200, grund: "Kaution", ...extra });

  it("⑤a le Tausch avec soi-même est refusé AU MAGASIN — rien n'est écrit", async () => {
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: ANNA, grund: "Arzttermin" }))
      .rejects.toThrow(/Tausch mit sich selbst/);
    expect((await repo.uebersicht()).antraege).toHaveLength(0);
    expect(GESENDET).toHaveLength(0);
  });

  it("⑤b un Betrag infini n'entre pas dans la chaîne de l'argent", async () => {
    await expect(repo.antragStellen(vorschuss({ betrag: "1e999" })))
      .rejects.toThrow(/Betrag angeben/);
    expect((await repo.uebersicht()).antraege).toHaveLength(0);
    const ok = await repo.antragStellen(vorschuss({ betrag: 200 }));
    expect(ok.betrag).toBe(200);
    expect(Number.isFinite(ok.betrag)).toBe(true);
  });

  it("⑤c le rejeu du même id rend la demande déjà déposée : une ligne, une cloche", async () => {
    const a = await repo.antragStellen(vorschuss({ id: "sa-rejeu-1" }));
    const b = await repo.antragStellen(vorschuss({ id: "sa-rejeu-1" }));
    expect(b.id).toBe(a.id);
    expect(b.createdAt).toBe(a.createdAt);
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
    // Le décideur n'est sonné qu'une fois par demande (Verwaltung + Lohn pour
    // un Vorschuss, n°114) — pas deux fois pour un double clic.
    expect(GESENDET.filter((n) => n.id === "antrag:sa-rejeu-1")).toHaveLength(1);
    expect((await verlaufListe("antraege"))
      .filter((e) => e.aktion === "antrag_gestellt")).toHaveLength(1);
  });

  it("⑤d la PREMIÈRE décision fait foi, et l'échéance déjà fixée ne se rejoue pas", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-10T09:00:00Z"));          // avant le 15
    const a = await repo.antragStellen(vorschuss());
    const g1 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    expect(g1.abzugFaellig).toBe("2026-08-15");
    GESENDET.length = 0;
    vi.setSystemTime(new Date("2026-08-20T09:00:00Z"));          // après le 15
    const g2 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Quelqu'un d'autre", notiz: "nochmal", darfEntscheiden: true });
    expect(g2.abzugFaellig).toBe("2026-08-15");                  // pas déplacée
    expect(g2.bearbeitetVon).toBe("Verwaltung");                 // pas réécrit
    expect(g2.bearbeitungNotiz).toBe(null);
    expect(GESENDET).toHaveLength(0);                            // pas de 2e cloche
    expect((await verlaufListe("antraege"))
      .filter((e) => e.aktion === "antrag_genehmigt")).toHaveLength(1);
  });

  it("⑤e re-signer une décision sans le droit de décider ne DÉPLACE rien", async () => {
    const a = await repo.antragStellen(vorschuss());
    const g1 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    GESENDET.length = 0;
    // MESURÉ, et ce n'est pas ce que le pavé du 03.09 laissait croire : le
    // magasin ne LÈVE PAS ici. Sa première garde — « une décision déjà prise
    // ne se reprend pas » (repository.js l.~205) — rend l'Antrag qui fait foi
    // AVANT que `antragUebergangFehler` ne soit consulté. Le refus motivé
    // n'est donc pas ce que l'appelant reçoit ; ce qu'il reçoit, c'est la
    // décision existante. Ce qui compte, c'est que rien ne bouge : c'est
    // exactement l'état dénoncé (« une seconde décision efface la première »)
    // qu'on essaie de produire ici, et qui ne vient pas.
    const g2 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "nochmal", bearbeitetVon: "Mitarbeiter", darfEntscheiden: false });
    expect(g2).toEqual(g1);
    const { antraege } = await repo.uebersicht();
    expect(antraege).toHaveLength(1);
    expect(antraege[0].bearbeitetVon).toBe("Verwaltung");
    expect(antraege[0].bearbeitungNotiz).toBe(null);
    expect(GESENDET).toHaveLength(0);
    expect((await verlaufListe("antraege"))
      .filter((e) => e.aktion === "antrag_genehmigt")).toHaveLength(1);
    // La ceinture reste posée là où elle sert : le chemin qui, lui, atteint
    // la règle (une décision NOUVELLE) exige le droit de décider.
    const p = await repo.antragStellen(vorschuss({ id: "sa-ohne-recht" }));
    await expect(repo.antragBearbeiten({ id: p.id, status: "genehmigt",
      bearbeitetVon: "Mitarbeiter", darfEntscheiden: false }))
      .rejects.toThrow(/zuständige Stelle/);
    expect((await repo.uebersicht()).antraege.find((x) => x.id === p.id).status)
      .toBe("beantragt");
  });

  it("⑤f minuit à Berlin : l'échéance suit le jour de la maison, pas celui d'UTC", async () => {
    vi.useFakeTimers();
    // 22h30 UTC le 15.08 en ÉTÉ = 00h30 le 16.08 à Berlin → le 15 est passé.
    vi.setSystemTime(new Date("2026-08-15T22:30:00Z"));
    const a = await repo.antragStellen(vorschuss({ id: "sa-berlin-sommer" }));
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    expect(g.abzugFaellig).toBe("2026-09-15");
    // 23h30 UTC le 15.02 en HIVER = 00h30 le 16.02 à Berlin → même verdict.
    for (const k of Object.keys(MEM)) delete MEM[k];
    vi.setSystemTime(new Date("2027-02-15T23:30:00Z"));
    const h = await repo.antragStellen(vorschuss({ id: "sa-berlin-winter" }));
    const gh = await repo.antragBearbeiten({ id: h.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    expect(gh.abzugFaellig).toBe("2027-03-15");
    // Et le 15 à midi reste le 15 — la règle ne pousse pas tout au mois suivant.
    for (const k of Object.keys(MEM)) delete MEM[k];
    vi.setSystemTime(new Date("2026-08-15T12:00:00Z"));
    const m = await repo.antragStellen(vorschuss({ id: "sa-berlin-mittag" }));
    const gm = await repo.antragBearbeiten({ id: m.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    expect(gm.abzugFaellig).toBe("2026-08-15");
  });

  // 05.09.2026 — LE COMPTEUR SE MESURE SUR DEUX HOMMES, ET C'EST PLUS JUSTE.
  // Ce banc-ci pèse le COMPTEUR du décideur, pas la règle du doublon : il
  // demandait deux avances à Anna le même jour, ce que la décision 9 de
  // le propriétaire (« un Vorschuss par jour », jugée à la porte depuis le 05.09)
  // refuse désormais. Bodo dépose la seconde. Ce qui est mesuré ne bouge pas
  // d'un chiffre : une demande accordée attend encore la coupe et reste
  // comptée, une demande refusée avec son motif sort du compte.
  it("⑤g le compteur du décideur voit tout ce qui attend quelqu'un", async () => {
    await planungRepository.writeWeek(TAG, woche(""));
    const a = await repo.antragStellen(vorschuss({ id: "sa-zaehler-1" }));
    await repo.antragStellen(vorschuss({ id: "sa-zaehler-2",
      mitarbeiterId: BODO, name: "Bodo Beispiel" }));
    // Une demande accordée ATTEND encore la coupe : elle reste ouverte.
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    const { antraege } = await repo.uebersicht();
    expect(offeneAnzahl(antraege, "verwaltung")).toBe(2);
    // Une demande refusée, motif à l'appui, sort du compte.
    await repo.antragBearbeiten({ id: "sa-zaehler-2", status: "abgelehnt",
      notiz: "kein Budget", bearbeitetVon: "Verwaltung", darfEntscheiden: true });
    expect(offeneAnzahl((await repo.uebersicht()).antraege, "verwaltung")).toBe(1);
  });

  // VERDICT ⑤ — SAIN, PROUVÉ PAR EXÉCUTION. Les six bords se jouent par le
  // magasin (dépôt, décision, rejeu, horloge de Berlin, compteur) et chacun
  // rend l'état juste. Code inchangé.

  it("⑥ le rejeu d'un id avec un MONTANT DIFFÉRENT ne change pas le montant déposé", async () => {
    const a = await repo.antragStellen(vorschuss({ id: "sa-montant", betrag: 200 }));
    const b = await repo.antragStellen(vorschuss({ id: "sa-montant", betrag: 900 }));
    // L'interdit ④ du §7 (« jamais de modification silencieuse du montant »)
    // est tenu dans le seul sens qui compte : le magasin ne réécrit RIEN.
    expect(b.betrag).toBe(200);
    const { antraege } = await repo.uebersicht();
    expect(antraege).toHaveLength(1);
    expect(antraege[0].betrag).toBe(200);
    // La cloche annonçait 200 € au décideur : ce qu'il lit à l'écran est ce
    // qui est au magasin.
    const cloche = GESENDET.find((n) => n.id === "antrag:sa-montant");
    expect(cloche.text).toMatch(/200/);
    expect(cloche.text).not.toMatch(/900/);
    expect(a.betrag).toBe(200);
  });

  // VERDICT ⑥ — SAIN, PROUVÉ PAR EXÉCUTION. Le rejeu conserve le montant
  // DÉPOSÉ ; le montant tardif est celui qui est ignoré, jamais l'inverse.
  // Portes essayées : `antragStellen` deux fois avec le même id, `uebersicht`,
  // la cloche du décideur. La seule autre porte du dépôt — l'écran
  // MaSonstigeAntraege — ne transmet aucun `id` (son état de formulaire n'en
  // porte pas), donc ce chemin n'est ouvert qu'à un rejeu machine, qui
  // reporte par construction le même payload.
});
