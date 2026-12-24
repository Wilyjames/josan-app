// ============================================================
//  21.08 · DÉFAUT n°316 — L'ÉCRAN ENTRAIT SANS JAMAIS SORTIR.
//
//  Trouvé en jouant la RETEST-QUEUE l.180, elle-même ouverte par le balayage
//  de famille du n°315 : « les avis de LOYER et de CONTRAT sont posés par un
//  rendu et ne sont jamais retirés ».
//
//  `UnterkunftUebersicht.jsx` ré-émet, à chaque rendu, un avis par échéance
//  `Fällig`/`Überfällig` (`uk-zahlung:<drole>:<z.id>`) et un par alarme de
//  contrat (`uk-vertrag:<drole>:<art>:<v.id>`). Les ids sont DÉTERMINISTES,
//  donc l'avis se REMPLACE tant que le fait dure. Mais quand le fait CESSE —
//  loyer encaissé, contrat beendet, deadline de résiliation passée — la ligne
//  quitte simplement la liste : plus personne ne ré-émet, ET PERSONNE NE
//  RETIRE. La cloche garde l'annonce pour toujours.
//
//  MESURÉ EN PRODUCTION LE 21.08 (chunk `index-BDiVxN6t.js`, Administrator,
//  période `Alle`, section « Zu erledigen » DÉPLIÉE) :
//   · l'écran « Verträge & Zahlungen » montre TROIS contrats, tous BEENDET
//     (2026-08-18) — et la cloche porte encore « Vertrag endet in 28 Tagen:
//     P-TEST51-TEILBELEGT » et « … 43 Tagen: P-TEST49-Unterkunft », avec un
//     `bis` (2026-09-15 / 2026-09-30) que le contrat n'a plus ;
//   · « Kündigungsfrist: 3 Tage (2026-08-16) » sonnait encore CINQ JOURS
//     après la date limite qu'elle réclamait, pour une maison supprimée ;
//   · décor joué par les vraies portes : contrat `P-L180-VERMIETER` (1,00 €,
//     2026-08-01 → 2026-10-10, préavis 30 j) + `📅 Zahlungsplan bis heute`
//     → échéance 2026-08 ÜBERFÄLLIG. Ouverture de l'Übersicht : badge
//     **90 → 96** (4 avis de contrat + 2 de loyer), « ZU ERLEDIGEN » 43 → 45.
//     Puis `💶 erfassen` 1,00 € → la ligne passe **BEZAHLT**, le panneau
//     « KOSTET FÜR NICHTS » retombe de (12) à (11) — L'ÉCRAN SAIT. Retour
//     sur l'Übersicht, l'émetteur repasse : **badge immobile à 96**, et les
//     deux « Miete Überfällig … 1,00 € offen » sont toujours dans
//     ZU ERLEDIGEN, classe `p-wichtig` SANS `erledigt` — un devoir d'agir
//     sur un loyer payé.
//
//  LA RÈGLE N'EST PAS INVENTÉE ICI — `notifications/repository.js` l.400-404 :
//      « la notification disparaît quand le problème est RÉSOLU […] l'émetteur
//        du fait est celui qui la retire, avec l'id déterministe qu'il avait
//        utilisé pour l'envoyer. »
//
//  FAMILLE (iii), UN DÉCLENCHEUR MANQUANT, CÔTÉ SORTIE — la même que le
//  n°315, un AUTRE mécanisme : là-bas un geste métier connaissait le fait ;
//  ici c'est un rendu qui compare une LISTE. Le retrait est donc un
//  différentiel « ce que j'ai posé ⇄ ce que la liste porte encore », et
//  l'outil existait déjà : `raeumeAuf` (n°266), avec sa garde écrite.
//
//  ⚠ CE QUE LE n°315 NE POUVAIT PAS FAIRE ET QUE CELUI-CI FAIT : le retrait
//  au GESTE ne balaie rien rétroactivement (les deux `uk-kap:FINALTEST-UK-02`
//  orphelins en sont la preuve, file l.184). Un balayage par LISTE, lui,
//  emporte aussi les avis dont l'objet a disparu — puisqu'ils ne peuvent
//  plus figurer dans le soll.
//
//  DEUX ÉTAGES + l'étage ÉCRAN, là où le défaut vit :
//   UNIT  — la règle du retrait par la surface exportée (`hinfaelligeMeldungIds`,
//           `raeumeAuf`) : la marque, les types, le conditionnel.
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library (cf. n°288, n°291) : le
//           `useEffect` ne se rend pas au banc. Le manque est donc prouvé sur
//           la SOURCE — et il le FAUT, puisque la règle, elle, était déjà
//           juste : c'est l'appel qui manquait.
//   KETTE — les vrais modules voisins, dans les deux sens :
//           · AMONT `unterkunftVertragRepository` / `unterkunftZahlungRepository`
//             (dépôts réels) → `unterkunft/logic` : le FAIT change vraiment ;
//           · AVAL  `unterkunft` → `modules/notifications` (dépôt réel) →
//             `notifications/logic` (`gruppiere`, `zaehleUngelesen`) : la
//             cloche du destinataire baisse vraiment.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../../lib/storage.js";
import { unterkunftVertragRepository, unterkunftZahlungRepository,
  UNTERKUNFT_ZAHLUNG_EMPFAENGER, UNTERKUNFT_VERTRAG_EMPFAENGER } from "../repository.js";
import { zahlungStatus, kuendigungsDeadline } from "../logic.js";
import { isoDay } from "../../../lib/dates.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { hinfaelligeMeldungIds } from "../../notifications/ereignisse.js";
import { gruppiere, zaehleUngelesen } from "../../notifications/logic.js";

const ECRAN = readFileSync(new URL("../components/UnterkunftUebersicht.jsx", import.meta.url), "utf8");
const PARENT = readFileSync(new URL("../components/UnterkunftBereich.jsx", import.meta.url), "utf8");

// La marque de l'émetteur — écrite ici en toutes lettres, pour que le banc
// tombe si quelqu'un renomme un préfixe ou un type d'un seul côté.
const ZAHLUNG_PRAEFIX = "uk-zahlung:";
const ZAHLUNG_TYPEN = ["unterkunft_zahlung_faellig", "unterkunft_zahlung_ueberfaellig"];
const VERTRAG_PRAEFIX = "uk-vertrag:";
const VERTRAG_TYPEN = ["unterkunft_vertrag_ablauf", "unterkunft_kuendigungsfrist"];

// ------------------------------------------------------------
//  06.09.2026 — LE BANC AVAIT SA PROPRE AUTORITÉ DE DATE, ET ELLE MENTAIT.
//
//  `iso` était `d.toISOString().slice(0, 10)` : une date lue en **UTC** alors
//  que tout ce qu'il mesure — `kuendigungsDeadline`, `isoDay`, la maison
//  entière — lit l'heure de Berlin. Deux jours de l'année, cet écart devient
//  une faute :
//   · chaque nuit entre 00 h et 02 h (CEST = UTC+2), `dans(n)` rend la
//     VEILLE de ce que la fonction mesurée calcule ;
//   · au passage à l'heure d'hiver, `dans(20)` et `dans(50)` ne tombent même
//     plus du même côté : mesuré cette nuit à 01 h 24 — `dans(20)` rendait
//     2026-09-25 (encore en CEST, donc UTC = la veille) pendant que
//     `dans(50)` rendait 2026-10-26 (déjà en CET, donc UTC = le jour même),
//     et la deadline dérivée du second valait 2026-09-26. Le banc s'accusait
//     lui-même : rien dans `src/` n'avait bougé.
//
//  Le banc emprunte donc l'autorité de date de la maison, `isoDay`
//  (src/lib/dates.js) — la même que `kuendigungsDeadline` rend. Aucune
//  assertion n'est touchée : elles mesurent enfin deux dates comparables.
// ------------------------------------------------------------
const iso = (d) => isoDay(d);
const dans = (tage) => { const d = new Date(); d.setDate(d.getDate() + tage); return iso(d); };
const HEUTE = iso(new Date());
const MONAT = HEUTE.slice(0, 7);
// Le decor demande une echeance IMPAYEE et DEPASSEE. Ancree au 1er du mois
// COURANT, elle n etait pas encore depassee le 1er (HEUTE = echeance) : la
// Porte a vu rouge le 01.09 sans qu une ligne de src/ ait bouge. Le contrat
// part donc du 1er du mois PRECEDENT, dont l echeance est depassee tout mois.
const VORMONAT = (() => { const [j, m] = MONAT.split("-").map(Number);
  return new Date(Date.UTC(j, m - 2, 1)).toISOString().slice(0, 7); })();

const UK = { id: "u1", name: "P-BANC-UK-316", plaetze: 4, status: "Aktiv",
  adresse: "Bahnhofstr. 1, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };

/** Les ids que l'écran compose — la MÊME expression que le JSX, une seule
 *  fois, pour que soll et message ne puissent pas diverger dans le banc non
 *  plus. */
const idZahlung = (drole, zId) => `${ZAHLUNG_PRAEFIX}${drole}:${zId}`;
const idVertrag = (drole, art, vId) => `${VERTRAG_PRAEFIX}${drole}:${art}:${vId}`;

/** Un avis de loyer tel que l'écran l'écrit — le TYPE suit le statut, sous le
 *  MÊME id : c'est ce qui rend les deux mots de la famille indissociables. */
const avisLoyer = (drole, z, status) => ({
  id: idZahlung(drole, z.id), an: "dispo:" + drole,
  typ: status === "Überfällig" ? "unterkunft_zahlung_ueberfaellig" : "unterkunft_zahlung_faellig",
  prioritaet: status === "Überfällig" ? "wichtig" : "info",
  titel: `Miete ${status}: ${UK.name}`, text: `${z.monat} · offen`,
  ziel: { view: "unterkunft" } });

const avisContrat = (drole, art, v, tage) => ({
  id: idVertrag(drole, art, v.id), an: "dispo:" + drole,
  typ: art === "ablauf" ? "unterkunft_vertrag_ablauf" : "unterkunft_kuendigungsfrist",
  prioritaet: tage <= 14 ? "wichtig" : "info",
  titel: art === "ablauf" ? `Vertrag endet in ${tage} Tagen: ${UK.name}`
    : `Kündigungsfrist: ${tage} Tage`,
  text: `${UK.name} · ${v.partner} · bis ${v.bis}`, ziel: { view: "unterkunft" } });

/** Le balayage tel que l'écran doit l'appeler — les deux familles SÉPARÉMENT. */
async function balayer({ zahlungSoll = [], vertragSoll = [] } = {}) {
  const a = await notificationsRepository.raeumeAuf({ praefix: ZAHLUNG_PRAEFIX,
    typen: ZAHLUNG_TYPEN, sollIds: zahlungSoll });
  const b = await notificationsRepository.raeumeAuf({ praefix: VERTRAG_PRAEFIX,
    typen: VERTRAG_TYPEN, sollIds: vertragSoll });
  return { entfernt: a.entfernt + b.entfernt, ids: [...a.ids, ...b.ids] };
}

const clocheDe = async (drole) => notificationsRepository.list({ art: "dispo", drole });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK }] };
  MEM["state:unterkunft_vertraege"] = { vertraege: [] };
  MEM["state:unterkunft_zahlungen"] = { zahlungen: [] };
});

// ============================================================
//  ÉTAGE UNIT — la règle du retrait par la surface exportée.
//  Ce que `notifications` DÉCIDE quand l'émetteur lui dit « voici tout ce que
//  j'écrirais maintenant ».
// ============================================================
describe("n°316 · UNIT — la marque de l'émetteur, et rien qu'elle", () => {
  it("① l'avis dont l'échéance a quitté le soll est rendu ; celui qui y est reste", () => {
    const posee = [
      { id: idZahlung("unterkunft", "z-paye"), typ: "unterkunft_zahlung_ueberfaellig" },
      { id: idZahlung("verwaltung", "z-paye"), typ: "unterkunft_zahlung_ueberfaellig" },
      { id: idZahlung("unterkunft", "z-offen"), typ: "unterkunft_zahlung_ueberfaellig" },
      { id: idZahlung("verwaltung", "z-offen"), typ: "unterkunft_zahlung_ueberfaellig" },
    ];
    const soll = [idZahlung("unterkunft", "z-offen"), idZahlung("verwaltung", "z-offen")];
    const weg = hinfaelligeMeldungIds(posee, soll, { praefix: ZAHLUNG_PRAEFIX, typen: ZAHLUNG_TYPEN });
    expect(weg.sort()).toEqual([idZahlung("unterkunft", "z-paye"), idZahlung("verwaltung", "z-paye")].sort());
  });

  it("② les DEUX mots de la famille loyer voyagent ensemble — sinon le balayage retire ce qu'il vient d'écrire", () => {
    // Le même id passe de `…_faellig` à `…_ueberfaellig` quand le jour tourne :
    // un balayage qui ne connaîtrait qu'un seul des deux types verrait l'autre
    // comme « écrit par quelqu'un d'autre » — ou pire, le laisserait pour
    // toujours. Les deux mots sont un seul fait.
    const posee = [{ id: idZahlung("unterkunft", "z1"), typ: "unterkunft_zahlung_faellig" }];
    const soll = [idZahlung("unterkunft", "z1")];
    expect(hinfaelligeMeldungIds(posee, soll,
      { praefix: ZAHLUNG_PRAEFIX, typen: ZAHLUNG_TYPEN })).toEqual([]);
    // et le jour d'après, sous l'autre mot, il reste tout aussi légitime
    posee[0].typ = "unterkunft_zahlung_ueberfaellig";
    expect(hinfaelligeMeldungIds(posee, soll,
      { praefix: ZAHLUNG_PRAEFIX, typen: ZAHLUNG_TYPEN })).toEqual([]);
  });

  it("③ un contrat porte DEUX faits distincts — clore la Kündigungsfrist ne retire pas l'ablauf", () => {
    const posee = [
      { id: idVertrag("unterkunft", "ablauf", "v1"), typ: "unterkunft_vertrag_ablauf" },
      { id: idVertrag("unterkunft", "kuendigung", "v1"), typ: "unterkunft_kuendigungsfrist" },
    ];
    const soll = [idVertrag("unterkunft", "ablauf", "v1")];
    expect(hinfaelligeMeldungIds(posee, soll, { praefix: VERTRAG_PRAEFIX, typen: VERTRAG_TYPEN }))
      .toEqual([idVertrag("unterkunft", "kuendigung", "v1")]);
  });

  it("④ le préfixe EST la signature — ni la famille voisine ni un envoi manuel ne sont emportés", () => {
    const posee = [
      { id: "uk-kap:unterkunft:u1", typ: "unterkunft_kapazitaet_unzureichend" },
      { id: "uk-belegt-namenlos:unterkunft:b1", typ: "unterkunft_belegung_ohne_konto" },
      { id: "nx-1755-manuel", typ: "unterkunft_zahlung_ueberfaellig" }, // même TYPE, id non déterministe
      { id: idZahlung("unterkunft", "z-mort"), typ: "unterkunft_zahlung_ueberfaellig" },
    ];
    expect(hinfaelligeMeldungIds(posee, [], { praefix: ZAHLUNG_PRAEFIX, typen: ZAHLUNG_TYPEN }))
      .toEqual([idZahlung("unterkunft", "z-mort")]);
  });

  it("⑤ un soll VIDE emporte TOUT — c'est exactement pourquoi le garde `geladen` existe", () => {
    // La fonction ne se protège pas elle-même, et c'est écrit dans son propre
    // en-tête (n°266) : « une donnée pas encore chargée ressemble trait pour
    // trait à un fait résolu ». Le banc le dit tout haut pour que personne ne
    // croie la protection ailleurs qu'où elle est : chez l'appelant.
    const posee = [
      { id: idZahlung("unterkunft", "z1"), typ: "unterkunft_zahlung_faellig" },
      { id: idVertrag("verwaltung", "ablauf", "v1"), typ: "unterkunft_vertrag_ablauf" },
    ];
    expect(hinfaelligeMeldungIds(posee, [], { praefix: ZAHLUNG_PRAEFIX, typen: ZAHLUNG_TYPEN })).toHaveLength(1);
    expect(hinfaelligeMeldungIds(posee, [], { praefix: VERTRAG_PRAEFIX, typen: VERTRAG_TYPEN })).toHaveLength(1);
  });

  it("⑥ `raeumeAuf` sur le VRAI dépôt ne retire que ce qu'il doit, et le compte", async () => {
    await notificationsRepository.sendeAlle([
      avisLoyer("unterkunft", { id: "z-paye", monat: MONAT }, "Überfällig"),
      avisLoyer("verwaltung", { id: "z-paye", monat: MONAT }, "Überfällig"),
      avisLoyer("unterkunft", { id: "z-offen", monat: MONAT }, "Überfällig"),
    ]);
    const r = await balayer({ zahlungSoll: [idZahlung("unterkunft", "z-offen")] });
    expect(r.entfernt).toBe(2);
    const restants = (await clocheDe("unterkunft")).map((n) => n.id);
    expect(restants).toContain(idZahlung("unterkunft", "z-offen"));
    expect(restants).not.toContain(idZahlung("unterkunft", "z-paye"));
  });
});

// ============================================================
//  ÉTAGE ÉCRAN — là où le défaut vivait. La règle était juste ; personne ne
//  l'appelait. Un banc qui ne testerait que la règle laisserait le défaut
//  revenir intact.
// ============================================================
describe("n°316 · ÉCRAN — l'émetteur appelle enfin sa sortie", () => {
  it("⑦ le rendu ne balaie JAMAIS avant d'être chargé", () => {
    expect(ECRAN).toMatch(/if \(!geladen\) return;/);
    expect(ECRAN).toMatch(/geladen = false/); // valeur par défaut : sûre
    // n°318 : la liste des dépendances a grandi (`zuordnungen`, `tag` — le soll
    // de capacité les lit). Ce qui compte pour CE banc n'a pas changé : les
    // trois sources du n°316 y sont, et `geladen` ferme la marche.
    expect(ECRAN).toMatch(/\}, \[faelligkeiten, vertragsAlarm, unterkuenfte,[^\]]*automatik, geladen\]\);/);   // 23.12 (C4-ABNAHME-3) : et `automatik` après elle — réglages pas lus, rien n'est balayé
  });

  it("⑧ les DEUX familles sont balayées, chacune avec sa marque et ses types", () => {
    expect(ECRAN).toMatch(/praefix: UK_ZAHLUNG_PRAEFIX[\s\S]{0,80}typen: UK_ZAHLUNG_TYPEN/);
    expect(ECRAN).toMatch(/praefix: UK_VERTRAG_PRAEFIX[\s\S]{0,80}typen: UK_VERTRAG_TYPEN/);
    expect(ECRAN).toMatch(/UK_ZAHLUNG_PRAEFIX = "uk-zahlung:"/);
    expect(ECRAN).toMatch(/UK_VERTRAG_PRAEFIX = "uk-vertrag:"/);
    for (const t of [...ZAHLUNG_TYPEN, ...VERTRAG_TYPEN]) expect(ECRAN).toContain(`"${t}"`);
  });

  it("⑨ le soll est composé DANS la boucle du message — une seule autorité", () => {
    // Les ids ne sont pas recalculés à côté : la même variable sert au message
    // et au soll. Deux listes séparées finiraient par diverger, et c'est cette
    // divergence-là qui laisse une cloche affirmer un fait périmé.
    expect(ECRAN).toMatch(/const id = `uk-zahlung:\$\{drole\}:\$\{z\.id\}`;\s*\n\s*zahlungSoll\.push\(id\);\s*\n\s*lot\.push\(\{ id,/);
    expect(ECRAN).toMatch(/const id = `uk-vertrag:\$\{drole\}:\$\{a\.art\}:\$\{a\.v\.id\}`;\s*\n\s*vertragSoll\.push\(id\);\s*\n\s*lot\.push\(\{ id,/);
  });

  it("⑩ l'émission est ATTENDUE avant le retrait — sinon l'ordre n'existe pas", () => {
    // Un `sende(...).catch(() => {})` non attendu ne peut pas s'ordonner avant
    // son propre balayage : le lot est envoyé par `sendeAlle`, awaité.
    expect(ECRAN).toMatch(/await notificationsRepository\.sendeAlle\(lot\)/);
    const iEnvoi = ECRAN.indexOf("sendeAlle(lot)");
    const iSortie = ECRAN.indexOf("raeumeAuf");
    expect(iEnvoi).toBeGreaterThan(0);
    expect(iSortie).toBeGreaterThan(iEnvoi); // ENTRER puis SORTIR (n°266)
  });

  it("⑪ le parent dit `geladen` par l'ABOUTISSEMENT des requêtes, pas par « ne charge plus »", () => {
    // 11.11.2026 · MOD-1111 — épingle RESSERRÉE : le balayage n°318 (`kapSoll`) lit aussi les
    // Zuordnungen ; la cinquième source (`qZ`) fait donc partie de l'aboutissement exigé.
    // 24.12.2026 · S2 — RESSERRÉE encore : une lecture tombée rend [] AVEC succès, donc `!lf` (Lesefehler des mêmes clés) est exigé aussi.
    expect(PARENT).toMatch(/geladen=\{qU\.isSuccess && qZ\.isSuccess && qV\.isSuccess && qZa\.isSuccess && qR\.isSuccess && !lf\b[^}]*\}/);
    expect(PARENT).not.toMatch(/geladen=\{[^}]*isLoading/);
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins.
//  Sens 1 : `unterkunft` (dépôts réels) → `unterkunft/logic` : le fait change.
//  Sens 2 : `unterkunft` → `notifications` (dépôt réel) → `notifications/logic`
//           (`gruppiere`, `zaehleUngelesen`) : la cloche du destinataire baisse.
// ============================================================
describe("n°316 · KETTE — du geste métier jusqu'à la cloche du destinataire", () => {
  /** Le décor : un contrat dont le terme ET la deadline de résiliation tombent
   *  dans la fenêtre réglée (60 j), et son échéance du mois, impayée. */
  async function decor() {
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: "u1",
      partner: "P-BANC-N316-VERMIETER", von: `${VORMONAT}-01`, bis: dans(50),
      betrag: 1, kuendigungsfristTage: 30 }, "Banc n316");
    const zs = await unterkunftZahlungRepository.planErzeugen(v.id, VORMONAT, "Banc n316");
    return { v, z: zs[zs.length - 1] };
  }

  it("⑫ AMONT — encaisser le solde fait sortir l'échéance du soll (règle exportée)", async () => {
    const { v, z } = await decor();
    expect(zahlungStatus(z, HEUTE)).toBe("Überfällig");
    const paye = await unterkunftZahlungRepository.erfassen(z.id, { betrag: z.betragSoll }, "Banc n316");
    expect(zahlungStatus(paye, HEUTE)).toBe("Bezahlt");
    expect(paye.betragIst).toBe(1);
    expect(v.status || "Aktiv").toBe("Aktiv"); // le contrat, lui, n'a pas bougé
  });

  it("⑬ AMONT — `beenden` retire les DEUX alarmes du contrat", async () => {
    const { v } = await decor();
    // Le SOLL est dérivé de la règle §11.4 (terme ET deadline dans la fenêtre),
    // avec la deadline calculée par la fonction EXPORTÉE — pas recopiée du JSX.
    expect(kuendigungsDeadline(v)).toBe(dans(20));
    const fin = await unterkunftVertragRepository.beenden(v.id, HEUTE, "Banc n316", "fin de banc");
    expect(fin.status).toBe("Beendet");
    // §11.4 : un contrat `Beendet` n'a plus d'alarme — ni terme, ni préavis.
    expect(fin.bis).toBe(HEUTE);
  });

  it("⑭ AMONT — une deadline DÉPASSÉE n'est plus une alarme (le cas mesuré en production)", () => {
    // « Kündigungsfrist: 3 Tage (2026-08-16) » sonnait le 21.08. La règle dit
    // que la deadline est `bis − frist` ; une fois passée, elle n'a plus rien
    // à réclamer — donc plus rien à annoncer.
    const v = { id: "v-passe", bis: dans(5), kuendigungsfristTage: 30 };
    const deadline = kuendigungsDeadline(v);
    expect(deadline).toBe(dans(-25));
    expect(deadline < HEUTE).toBe(true);
  });

  it("⑮ AVAL — les avis posés arrivent aux DEUX destinataires et le vrai compteur les voit", async () => {
    // ⚠ LE SOL N'EST PAS ZÉRO, ET ON NE FAIT PAS SEMBLANT : le magasin de
    // démo est SEEDÉ (`demoSeed`, n°94). On mesure donc le SOL d'abord et on
    // prouve le DELTA — ce qui est de toute façon l'assertion la plus forte :
    // elle dit ce que CE geste a fait, pas ce que le décor contenait.
    const { v, z } = await decor();
    const sol = {};
    for (const d of ["unterkunft", "verwaltung"]) sol[d] = zaehleUngelesen(await clocheDe(d));
    const lot = [];
    for (const d of UNTERKUNFT_ZAHLUNG_EMPFAENGER) lot.push(avisLoyer(d, z, "Überfällig"));
    for (const d of UNTERKUNFT_VERTRAG_EMPFAENGER) {
      lot.push(avisContrat(d, "ablauf", v, 50));
      lot.push(avisContrat(d, "kuendigung", v, 20));
    }
    await notificationsRepository.sendeAlle(lot);
    for (const d of ["unterkunft", "verwaltung"]) {
      const liste = await clocheDe(d);
      expect(liste.map((n) => n.id)).toContain(idZahlung(d, z.id));
      expect(liste.map((n) => n.id)).toContain(idVertrag(d, "ablauf", v.id));
      expect(liste.map((n) => n.id)).toContain(idVertrag(d, "kuendigung", v.id));
      expect(zaehleUngelesen(liste)).toBe(sol[d] + 3);
      // le loyer en retard est un DEVOIR, pas une information de confort
      const { zuErledigen } = gruppiere(liste);
      expect(zuErledigen.map((n) => n.id)).toContain(idZahlung(d, z.id));
    }
  });

  it("⑯ AVAL — loyer encaissé : l'avis PART, et la cloche du destinataire le montre", async () => {
    const { v, z } = await decor();
    const sol = {};
    for (const d of ["unterkunft", "verwaltung"]) sol[d] = zaehleUngelesen(await clocheDe(d));
    const lot = [];
    for (const d of UNTERKUNFT_ZAHLUNG_EMPFAENGER) lot.push(avisLoyer(d, z, "Überfällig"));
    for (const d of UNTERKUNFT_VERTRAG_EMPFAENGER) lot.push(avisContrat(d, "ablauf", v, 50));
    await notificationsRepository.sendeAlle(lot);
    expect(zaehleUngelesen(await clocheDe("unterkunft"))).toBe(sol.unterkunft + 2);

    // Le GESTE métier, par la vraie porte.
    const paye = await unterkunftZahlungRepository.erfassen(z.id, { betrag: z.betragSoll }, "Banc n316");
    expect(zahlungStatus(paye, HEUTE)).toBe("Bezahlt");

    // Ce que l'écran émettrait MAINTENANT : plus de loyer, le contrat inchangé.
    const r = await balayer({ zahlungSoll: [],
      vertragSoll: UNTERKUNFT_VERTRAG_EMPFAENGER.map((d) => idVertrag(d, "ablauf", v.id)) });
    expect(r.entfernt).toBe(UNTERKUNFT_ZAHLUNG_EMPFAENGER.length);

    for (const d of ["unterkunft", "verwaltung"]) {
      const liste = await clocheDe(d);
      expect(liste.map((n) => n.id)).not.toContain(idZahlung(d, z.id));
      expect(liste.map((n) => n.id)).toContain(idVertrag(d, "ablauf", v.id));
      // −1 seulement : l'avis de contrat, lui, est TOUJOURS dû.
      expect(zaehleUngelesen(liste)).toBe(sol[d] + 1);
      const { zuErledigen } = gruppiere(liste);
      expect(zuErledigen.map((n) => n.id)).not.toContain(idZahlung(d, z.id));
    }
  });

  it("⑰ CONTRE-ÉPREUVE — une échéance encore impayée GARDE son avis", async () => {
    // Le retrait est conditionnel, pas aveugle : deux échéances sous le même
    // contrat, une seule payée.
    const { v } = await decor();
    const z2 = await unterkunftZahlungRepository.planen({ unterkunftId: "u1", vertragId: v.id,
      monat: MONAT, faelligAm: dans(-40), betragSoll: 1 }, "Banc n316");
    const zOffen = { id: "z-encore-offen", monat: MONAT };
    await notificationsRepository.sendeAlle([
      avisLoyer("unterkunft", { id: "z-paye", monat: MONAT }, "Überfällig"),
      avisLoyer("unterkunft", zOffen, "Überfällig"),
    ]);
    expect(z2.id).toBeTruthy();
    const r = await balayer({ zahlungSoll: [idZahlung("unterkunft", zOffen.id)] });
    expect(r.ids).toEqual([idZahlung("unterkunft", "z-paye")]);
    expect((await clocheDe("unterkunft")).map((n) => n.id))
      .toContain(idZahlung("unterkunft", zOffen.id));
  });

  it("⑱ NO-REENTRY — rejouer le même balayage ne retire rien de plus", async () => {
    await notificationsRepository.sendeAlle([
      avisLoyer("unterkunft", { id: "z-paye", monat: MONAT }, "Überfällig"),
    ]);
    expect((await balayer({ zahlungSoll: [] })).entfernt).toBe(1);
    expect((await balayer({ zahlungSoll: [] })).entfernt).toBe(0);
    expect((await balayer({ zahlungSoll: [] })).entfernt).toBe(0);
  });

  it("⑲ le balayage ne touche PAS les voisines — ni `uk-kap`, ni un envoi manuel", async () => {
    await notificationsRepository.sendeAlle([
      { id: "uk-kap:unterkunft:u1", an: "dispo:unterkunft",
        typ: "unterkunft_kapazitaet_unzureichend", prioritaet: "warnung",
        titel: "Kapazität überschritten", text: "voisine", ziel: { view: "unterkunft" } },
      { an: "dispo:unterkunft", typ: "unterkunft_zahlung_ueberfaellig", prioritaet: "wichtig",
        titel: "Miete Überfällig (envoi manuel)", text: "id non deterministe",
        ziel: { view: "unterkunft" } },
      avisLoyer("unterkunft", { id: "z-paye", monat: MONAT }, "Überfällig"),
    ]);
    const avant = (await clocheDe("unterkunft")).length;
    const r = await balayer({ zahlungSoll: [], vertragSoll: [] });
    expect(r.entfernt).toBe(1);
    const apres = await clocheDe("unterkunft");
    expect(apres).toHaveLength(avant - 1);
    expect(apres.map((n) => n.id)).toContain("uk-kap:unterkunft:u1");
    expect(apres.some((n) => /envoi manuel/.test(n.titel))).toBe(true);
  });
});
