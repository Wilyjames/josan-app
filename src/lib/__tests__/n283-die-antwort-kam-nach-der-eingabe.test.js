// ============================================================
//  DEFAUT n°283 — LA GARDE ANTI-ECHO ETAIT JUGEE AVANT L'ALLER-RETOUR,
//  ET UNE RECETTE ENREGISTREE DISPARAISSAIT DE L'ECRAN SANS UN MOT.
//
//  MESURE EN PRODUCTION, 20.08 (chunk index--qAZ-wJW.js), profil
//  Geschaeftsfuehrung, ecran « Kosten & Erloese », carte P-TEST17-STORNO.
//  Sonde posee sur le pont reel (`window.storage.get`/`set`), donc les
//  versions du magasin sont LUES, pas supposees :
//
//    · saisie « 2 · Manuell » P-N283-C / 22,22 EUR ;
//      SET state:finanzen **v54 -> v55 accepte** (le serveur relu porte
//      bien 4 lignes) — et l'ECRAN, au meme instant : **3 puces**,
//      `155,55 EUR ERLOES DER PERIODE`, `GEWINN 67,55 EUR`. L'euro qu'on
//      vient d'enregistrer n'est nulle part, et l'application NE DIT RIEN.
//      Il revient seul au cycle suivant : 4 puces, `177,77 EUR`,
//      `GEWINN 89,77 EUR`.
//    · rejoue sur P-N283-F / 66,66 EUR : SET **v57 -> v58 accepte**
//      (7 lignes au serveur), ecran mesure a **6 puces / 255,54 EUR**,
//      puis retour a 7 puces / 322,20 EUR.
//    · LA FENETRE N'A PAS BESOIN D'ETRE PROVOQUEE : au meme ecran, une
//      lecture du cycle de 15 s est partie **131 ms** avant une saisie
//      (t=350660 GET, t=350791 SET). Ce jour-la le hasard a bien tourne.
//
//  LA CAUSE. `App.jsx#refresh` demandait « vient-on d'ecrire ? »
//  (`kuerzlichGeschrieben`, fenetre 1600 ms) AVANT son `await`, puis
//  appliquait la reponse sans plus rien demander. Une lecture partie
//  AVANT la saisie revient APRES elle, porte l'etat d'AVANT, et l'ecrase.
//  Une fenetre en millisecondes ne peut pas trancher cela : la question
//  n'est pas « l'ecriture est-elle recente ? » mais « l'ecriture est-elle
//  partie PENDANT cette lecture-ci ? ».
//
//  FAMILLE (iii) — un declencheur manquant. La regle existe, elle est
//  juste, elle est lue ; rien ne la rappelle au moment ou le fait arrive
//  (la reponse qui revient). Meme forme, meme fichier, pour la garde de
//  frappe du plan (`inTipparbeit`) : c'est le bug du 06.08 « la saisie
//  s'efface seule », garde a l'entree seulement. Corrige dans le meme
//  commit.
//
//  ETAGE UNIT  : la regle par la surface exportee de `lib/storage.js` —
//                `seitherGeschrieben` / `antwortAnwenden`, contre le VRAI
//                `sSet` (c'est lui qui horodate l'ecriture locale).
//  ETAGE KETTE : les VRAIS voisins metier — `lib/geld.js#buildGeld` (le
//                moteur qui porte l'euro a l'ecran) et
//                `lib/geld.js#manuelleRechnungenFuer` (l'autorite que la
//                carte et le Baustellen-Postfach interrogent), dans les
//                DEUX sens : l'ecriture -> la decision d'appliquer, et la
//                decision -> l'euro affiche.
//
//  VALEURS ATTENDUES : les montants SAISIS a l'ecran (100,00 / 55,55 /
//  22,22) et les deux totaux LUS a l'ecran (155,55 EUR sans la recette
//  enregistree, 177,77 EUR avec). Jamais recopiees de l'implementation.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { sSet, seitherGeschrieben, antwortAnwenden, kuerzlichGeschrieben } from "../storage.js";
import { buildGeld, manuelleRechnungenFuer } from "../geld.js";

const KEY = "state:finanzen";
const BAUSTELLE = "P-TEST17-STORNO";

// ---------- le terrain exact du geste joue en production ----------
/** Une semaine legacy minimale : un chantier, un seul jour d'Einsatz — le
 *  jeudi 20.08.2026. Un seul Einsatz => le prorata rend le montant ENTIER. */
const woche = () => ({
  tag: "17.08-23.08.26", monday: "2026-08-17",
  blocks: [{
    titles: [BAUSTELLE], rechnr: "", addr: "Pirmasens",
    pers: [{ name: "MA1", perDay: Array.from({ length: 7 }, (_, d) => (d === 3 ? { gemeldet: "MA1" } : {})) }],
    days: Array.from({ length: 7 }, (_, d) =>
      (d === 3 ? { uhrzeit: "08:00-16:00", name: "MA1", status: "", anr: "", kunde: "", re: "" } : {})),
  }],
});
const stammdaten = { mitarbeiter: [{ name: "MA1", lohn: 0 }], kunden: [], verbrauch: 8, preis: 1.7, baustellenAdr: {} };
const data = { stammdaten, weeks: [woche()] };

/** Une recette telle que la porte « 2 · Manuell » l'ecrit (App.jsx#BstManuell). */
const manuell = (id, nr, betrag) => ({ id, nr, anr: "", baustelle: BAUSTELLE, betrag,
  datum: "2026-08-20", von: "2026-08-20", bis: "2026-08-20", bezahlt: true });

// L'etat AVANT la saisie mesuree : A + B + le numero VIVANT 2167, que
// `registerNummern` avale (l'ecran l'affiche, le moteur ne lui donne rien).
const AVANT = [manuell("m1", "P-N283-A", 100), manuell("m2", "P-N283-B", 55.55),
  manuell("m3", "2167", 111.11)];
// L'etat APRES : la saisie que le serveur a acceptee et que l'ecran a perdue.
const APRES = [...AVANT, manuell("m4", "P-N283-C", 22.22)];

const fin = (rechnungen) => ({ rechnungen, ausgaben: [], margeZiel: 20, matpreise: {},
  kostenmodell: [], reglinks: {}, regZeit: {} });
// Le Rechnungsausgang importe : 2167 est VIVANT, sans euro propre (mesure n°281).
const rechnreg = { stand: "2026-08-11T18:39:57.184Z", rows: [{ nr: "2167", anr: "A628884",
  baustelle: "Pirmasens", kunde: "DB Fahrwegdienste", status: "bez.", eingNetto: 0, offen: 0,
  brutto: 0, netto: 0, von: null, bis: null, datum: "2026-08-20" }] };

/** L'euro que la carte affiche en « ERLOES DER PERIODE ». */
const erloesDerPeriode = (rechnungen) => {
  const G = buildGeld(data, fin(rechnungen), { rechnreg });
  return Math.round(Object.values(G.erloes).reduce((s, x) => s + x, 0) * 100) / 100;
};

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-08-20T01:08:29.000Z")); });
afterEach(() => { vi.useRealTimers(); });

// ============================================================
//  ETAGE UNIT — la regle par la surface exportee de lib/storage.js
// ============================================================
describe("n283 · UNIT — une reponse partie avant la saisie ne s'applique plus", () => {
  it("① le cas mesure : la lecture part, la saisie part, la reponse revient — on la REFUSE", async () => {
    const losAm = Date.now();          // le cycle de 15 s commence sa lecture
    vi.setSystemTime(new Date("2026-08-20T01:08:29.131Z"));   // les 131 ms mesurees
    await sSet(KEY, fin(APRES));       // l'utilisateur enregistre P-N283-C
    vi.setSystemTime(new Date("2026-08-20T01:08:38.000Z"));   // la reponse revient, 9 s plus tard
    expect(seitherGeschrieben(KEY, losAm)).toBe(true);
    expect(antwortAnwenden(KEY, losAm)).toBe(false);
  });

  it("② une lecture commencee APRES la saisie s'applique — sinon l'app ne se synchroniserait plus", async () => {
    await sSet(KEY, fin(APRES));
    vi.setSystemTime(new Date("2026-08-20T01:08:30.000Z"));
    const losAm = Date.now();          // celle-ci part apres : elle porte l'etat frais
    vi.setSystemTime(new Date("2026-08-20T01:08:30.400Z"));
    expect(seitherGeschrieben(KEY, losAm)).toBe(false);
    expect(antwortAnwenden(KEY, losAm)).toBe(true);
  });

  it("③ LE ROUGE-AVANT, ecrit noir sur blanc : l'ancienne garde disait « applique »", async () => {
    const losAm = Date.now();
    vi.setSystemTime(new Date("2026-08-20T01:08:29.100Z"));
    await sSet(KEY, fin(APRES));
    vi.setSystemTime(new Date("2026-08-20T01:08:32.100Z"));   // reponse revenue 3 s apres le depart
    // L'ANCIENNE regle, toujours exportee : 3 s > 1600 ms, donc « rien de
    // recent » — c'est elle qui laissait passer la reponse perimee.
    expect(kuerzlichGeschrieben(KEY)).toBe(false);
    // La NOUVELLE compare a l'instant du DEPART de la lecture, pas a une duree.
    expect(antwortAnwenden(KEY, losAm)).toBe(false);
  });

  it("④ une cle qu'on n'a jamais ecrite laisse toujours passer sa reponse", () => {
    expect(antwortAnwenden("state:jamais-ecrite-n283", Date.now())).toBe(true);
    expect(seitherGeschrieben("state:jamais-ecrite-n283", Date.now())).toBe(false);
  });

  it("⑤ chaque cle repond pour elle seule — une ecriture voisine n'ecrase pas une lecture", async () => {
    vi.setSystemTime(new Date("2026-08-20T01:09:00.000Z"));   // apres toutes les ecritures precedentes
    const losAm = Date.now();
    vi.setSystemTime(new Date("2026-08-20T01:09:00.200Z"));
    await sSet("state:lohn", []);
    expect(antwortAnwenden(KEY, losAm)).toBe(true);            // finanzen n'a pas bouge
    expect(antwortAnwenden("state:lohn", losAm)).toBe(false);  // lohn, si
  });
});

// ============================================================
//  ETAGE KETTE — les VRAIS voisins metier, dans les DEUX sens
// ============================================================
describe("n283 · KETTE — ce que la reponse periemee coute en euros, chez le voisin", () => {
  it("⑥ ecriture -> decision : apres la saisie, la reponse d'avant est refusee (sens montant)", async () => {
    const losAm = Date.now();
    vi.setSystemTime(new Date("2026-08-20T01:08:29.131Z"));
    await sSet(KEY, fin(APRES));
    vi.setSystemTime(new Date("2026-08-20T01:08:38.000Z"));
    const retenu = antwortAnwenden(KEY, losAm) ? AVANT : APRES;   // ce que l'ecran garde
    // Le VRAI voisin que la carte et le Postfach interrogent :
    expect(manuelleRechnungenFuer(fin(retenu), { title: BAUSTELLE, anrs: [] })).toHaveLength(4);
    expect(retenu.map((x) => x.nr)).toContain("P-N283-C");
  });

  it("⑦ decision -> euro : appliquer la reponse periemee coute EXACTEMENT la recette enregistree", () => {
    // Les deux totaux LUS a l'ecran en production, rendus par le vrai moteur.
    expect(erloesDerPeriode(AVANT)).toBe(155.55);   // l'ecran mesure pendant la panne
    expect(erloesDerPeriode(APRES)).toBe(177.77);   // l'ecran mesure au cycle suivant
    expect(Math.round((erloesDerPeriode(APRES) - erloesDerPeriode(AVANT)) * 100) / 100).toBe(22.22);
  });

  it("⑧ le numero VIVANT reste avale des deux cotes — la garde du n°280 n'est pas entamee", () => {
    // 2167 est affiche mais ne donne aucun euro : 100 + 55,55 (+ 22,22) et rien d'autre.
    expect(manuelleRechnungenFuer(fin(APRES), { title: BAUSTELLE, anrs: [] }).map((x) => x.nr))
      .toEqual(["P-N283-A", "P-N283-B", "2167", "P-N283-C"]);
    expect(erloesDerPeriode(APRES)).toBe(177.77);   // et non 288,88
  });

  it("⑨ le chemin complet, tel qu'il s'est joue : le serveur a la recette, l'ecran doit la garder", async () => {
    const losAm = Date.now();                       // GET t=350660 (mesure)
    vi.setSystemTime(new Date("2026-08-20T01:08:29.131Z"));
    await sSet(KEY, fin(APRES));                    // SET t=350791, accepte v54 -> v55
    vi.setSystemTime(new Date("2026-08-20T01:08:38.000Z"));
    const reponsePerimee = fin(AVANT);              // ce que la lecture d'avant rapporte
    const affiche = antwortAnwenden(KEY, losAm) ? reponsePerimee.rechnungen : APRES;
    expect(erloesDerPeriode(affiche)).toBe(177.77); // et non 155,55, l'ecran de la panne
  });
});
