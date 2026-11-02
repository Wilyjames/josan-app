// ============================================================
//  SCÉNARIO 17 — « L'ASSISTANT, LA RECHERCHE, LA CLOCHE ET LE RÉSEAU QUI TOMBE »
//  (Wortlaut 25.07 : « tester le systeme de notification et de suche jusquau
//  retranchement, le comportement mobile, offline etc… tu dois egalement
//  tester la plateforme d aide a la planification au einsatzleiter… couvre
//  tout now.. meme les fonctions les plus minime »).
//
//  Ces quatre-là ont un point commun : ce sont les seuls endroits où l'app
//  agit AVANT qu'on le lui demande.
//    · l'ASSISTANT conseille un humain sur le choix d'une personne
//    · la RECHERCHE traverse tous les domaines d'un coup — la porte la plus large
//    · la CLOCHE décide qui apprend quoi, et quand
//    · le HORS-LIGNE décide ce qu'on voit quand il n'y a plus rien à voir
//
//  Deux d'entre eux étaient jusqu'ici INTESTABLES : l'assistant vivait dans
//  App.jsx, la recherche dans son composant. Ils ont été sortis (lib/
//  planungsAssistent.js, lib/globalSuche.js) sans changer une virgule de leur
//  logique — c'est la condition pour pouvoir enfin les mettre à l'épreuve.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import {
  passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel, istOffen, gruppiere,
  aktionenFuer, filterePeriode, zaehleUngelesen, relZeit, relFrist,
  hinweiseZuNotifications, wendeStatusAn, vergleicheZuErledigen,
} from "../modules/notifications/logic.js";
import { bauePushPayload, pushUrgency, urlBase64ToUint8Array } from "../modules/notifications/push.js";
import { emptyBlock } from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { sucheAlles, MIN_ZEICHEN, MAX_TREFFER } from "../lib/globalSuche.js";
import {
  freieKandidaten, kandidatScore, expiredCerts, arbzgMap, GEWICHT,
} from "../lib/planungsAssistent.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();

// Quatre Mitarbeiter volontairement dissemblables — chacun teste un critère.
const ANNA = { id: "ma-anna", name: "Anna Muster", tel: "015111111", start: "67346 Speyer" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", tel: "015122222", start: "67059 Ludwigshafen" };
const CARLA = { id: "ma-carla", name: "Carla Weiß", tel: "015133333", start: "10115 Berlin" };
const DIRK = { id: "ma-dirk", name: "Dirk Ohne", tel: "015144444", start: "" };

const macheSd = () => normSd({
  mitarbeiter: [ANNA, BERND, CARLA, DIRK],
  kunden: ["DB Netz", "InfraGo"],
  loehne: {
    [ANNA.id]: { "150 SA": 25 },   // cher
    [BERND.id]: { "150 SA": 18 },  // bon marché
    [CARLA.id]: { "150 SA": 18 },  // bon marché mais loin
    [DIRK.id]: { "150 SA": 18 },
  },
  noten: { [ANNA.id]: 5, [BERND.id]: 4, [CARLA.id]: 4, [DIRK.id]: 1 },
});

function macheWoche({ besetzt = [] } = {}) {
  const b = emptyBlock();
  b.addr = "67346 Speyer, Bahnhofstr. 1";
  for (const d of [0, 1]) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = besetzt.map((nm) => ({ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? nm : "",
    abgerechnet: "", auto: "" })) }));
  if (!b.pers.length) b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — L'ASSISTANT DE PLANIFICATION : la machine conseille un humain
// ============================================================
describe("17A — l'assistant du Einsatzleiter : qui propose-t-il, et pourquoi", () => {
  it("il classe par disponibilité déclarée, note, prix et proximité — dans cet ordre d'importance", () => {
    const sd = macheSd();
    const week = macheWoche();
    // D1 BASCULEE (dette 4) — « la note » ne veut plus dire l'ETOILE MANUELLE.
    //
    // L'exigence de ce scenario n'a pas change : l'assistant classe par
    // disponibilite, NOTE, prix et proximite. Ce qui a change, c'est ce que
    // « note » designe — l'etoile 0-5 saisie a la main a quitte le score, et
    // la note 0-100 EVENEMENTIELLE (module notation) l'a remplacee, a 0,4
    // point par point : meme amplitude, mais construite sur des faits dates,
    // motives et reversibles (art. 22 RGPD).
    //
    // Elle arrive par `ctx.zuverlaessigkeit`, deja calculee, parce que la
    // regle de couverture (U2.3) depend du GROUPE compare : sous 50 % de
    // candidats notes, la dimension s'eteint — sinon celui dont on ne sait
    // rien passerait devant celui qui a un incident documente.
    const zuv = (werte) => ({ aktiv: true, median: 100, werte });
    const ctx = { sd, noten: sd.noten, verfuegbar: () => "",
      zuverlaessigkeit: zuv({ [BERND.id]: 90, [DIRK.id]: 40 }) };

    // ① toutes choses égales, la BONNE NOTE passe devant
    expect(kandidatScore(BERND.name, ctx, { funktion: "150 SA" }),
      "① Bernd (note 90/100) devant Dirk (note 40/100)")
      .toBeGreaterThan(kandidatScore(DIRK.name, ctx, { funktion: "150 SA" }));

    // ② à note égale, le MOINS CHER passe devant
    const ctxNote = { sd, noten: { [ANNA.id]: 4, [BERND.id]: 4 }, verfuegbar: () => "",
      zuverlaessigkeit: zuv({ [ANNA.id]: 80, [BERND.id]: 80 }) };
    expect(kandidatScore(BERND.name, ctxNote, { funktion: "150 SA" }),
      "② Bernd 18 €/h devant Anna 25 €/h")
      .toBeGreaterThan(kandidatScore(ANNA.name, ctxNote, { funktion: "150 SA" }));

    // ③ la PROXIMITÉ compte : même note, même prix, mais Berlin est loin
    const adresse = "67346 Speyer, Bahnhofstr. 1";
    expect(kandidatScore(BERND.name, ctxNote, { funktion: "150 SA", adresse }),
      "③ Ludwigshafen (même région) devant Berlin")
      .toBeGreaterThan(kandidatScore(CARLA.name, ctxNote, { funktion: "150 SA", adresse }));

    // ④ celui qui S'EST DÉCLARÉ DISPONIBLE passe devant tout le monde. C'est
    //    le poids le plus lourd de l'assistant, et c'est voulu : quelqu'un qui
    //    VEUT travailler ce jour-là vaut mieux qu'un score légèrement meilleur.
    const ctxWill = { sd, noten: sd.noten, verfuegbar: (n) => (n === DIRK.name ? "plus" : "") };
    expect(kandidatScore(DIRK.name, ctxWill, { funktion: "150 SA" }),
      "④ le volontaire (note 1) passe devant le meilleur (note 5)")
      .toBeGreaterThan(kandidatScore(ANNA.name, ctxWill, { funktion: "150 SA" }));
    expect(GEWICHT.willArbeiten, "…le poids est explicite, pas caché dans une formule").toBe(100);

    // ⑤ la CHARGE : celui qui a déjà beaucoup travaillé recule — mais jamais
    //    au-delà d'un plafond, sinon on ne le proposerait plus JAMAIS.
    const viel = { sd, noten: sd.noten, wochenMinuten: { [namensSchluessel(BERND.name)]: 100000 }, verfuegbar: () => "" };
    const ohne = { sd, noten: sd.noten, verfuegbar: () => "" };
    const abzug = kandidatScore(BERND.name, ohne, {}) - kandidatScore(BERND.name, viel, {});
    expect(abzug, "⑤ la pénalité de charge est plafonnée").toBeLessThanOrEqual(-GEWICHT.wochenLastMax);

    // ⑥ classement complet du lundi : personne n'est planifié, tous candidats
    const frei = freieKandidaten(week, 0, { ...ctx, namen: [ANNA.name, BERND.name, CARLA.name, DIRK.name] },
      { funktion: "150 SA", adresse });
    expect(frei, "⑥ quatre candidats libres").toHaveLength(4);
    expect(frei[0], "…et le n°1 est Anna : note 5 ET habite Speyer").toBe(ANNA.name);
    expect(frei[frei.length - 1], "…le dernier est Dirk : note 1, sans adresse").toBe(DIRK.name);
  });

  it("les trois exclusions dures ne se négocient pas — les avertissements, si", () => {
    const sd = macheSd();
    const namen = [ANNA.name, BERND.name, CARLA.name, DIRK.name];

    // ① DÉJÀ PLANIFIÉ ce jour-là → jamais proposé une seconde fois
    const belegt = macheWoche({ besetzt: [ANNA.name] });
    expect(freieKandidaten(belegt, 0, { sd, namen, verfuegbar: () => "" }),
      "① Anna est déjà sur ce lundi").not.toContain(ANNA.name);

    // ② ABSENT (congé validé, maladie) → retiré, quel que soit son score
    const week = macheWoche();
    // U0.2 : les faits entrent par LA PORTE — la meme que celle de
    // l'ecriture. Les trois assertions gardent leur sens mot pour mot.
    const porte = (over) => ({ stammdaten: sd, maDokumente: [], dokumentTypen: [],
      maFunktionen: [], antraege: [], schulungen: [], verfuegbarkeit: {}, ...over });
    expect(freieKandidaten(week, 0, { sd, namen, verfuegbar: () => "",
      tuerKontext: porte({ antraege: [{ name: BERND.name, typ: "urlaub", art: "Urlaub",
        status: "genehmigt", von: "2026-07-20", bis: "2026-07-24" }] }) }),
    "② un homme en congé n'est pas un candidat").not.toContain(BERND.name);

    // ③ S'EST DÉCLARÉ INDISPONIBLE → on ne le propose pas contre son gré
    const carlaId = sd.mitarbeiter.find((m) => m.name === CARLA.name).id;
    expect(freieKandidaten(week, 0, { sd, namen, verfuegbar: () => "",
      tuerKontext: porte({ verfuegbarkeit: { [carlaId]: { "2026-07-20": "nein" } } }) }),
    "③ « nein » veut dire non").not.toContain(CARLA.name);

    // ④ …mais un CERTIFICAT EXPIRÉ ne retire personne : il recule, c'est tout.
    //    L'app avertit, elle ne décide pas à la place du Einsatzleiter — il
    //    peut avoir une raison (le renouvellement est en cours, par exemple).
    const qualis = [{ maId: "anna-muster", name: "Sakra-Schein", ablauf: "2020-01-01" }];
    const mitExp = freieKandidaten(week, 0, { sd, namen, qualis, verfuegbar: () => "" },
      { funktion: "150 SA" });
    expect(mitExp, "④ Anna reste proposable…").toContain(ANNA.name);
    expect(mitExp[0], "…mais elle n'est plus en tête").not.toBe(ANNA.name);
    expect(expiredCerts(qualis, ANNA.name, new Date("2026-07-20")),
      "…et l'avertissement est nommé, pas un simple point rouge").toEqual(["Sakra-Schein"]);
    expect(expiredCerts(qualis, ANNA.name, new Date("2019-01-01")),
      "…un certificat encore valable ce jour-là n'avertit pas").toHaveLength(0);
  });

  it("l'ArbZG est surveillé : plus de 10 h, moins de 11 h de repos", () => {
    // Une horaire appartient au JOUR d'un chantier, pas à une personne : deux
    // Schichten différentes le même lundi = deux Baustellen. C'est exactement
    // la journée d'un Sakra qui enchaîne un chantier de jour et une nuit.
    const tags = (uhr, tage) => {
      const b = emptyBlock();
      for (const d of tage) {
        b.titles[d] = "Speyer Bf";
        b.days[d] = { ...b.days[d], uhrzeit: uhr, kunde: "DB", anr: "A-1" };
      }
      b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
        funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? ANNA.name : "",
        abgerechnet: "", auto: "" })) }];
      return b;
    };
    const week = { tag: TAG, monday: MONTAG, blocks: [
      tags("07:00-15:00", [0]),   // lundi de jour   : 8 h
      tags("16:00-23:00", [0]),   // lundi de nuit   : 7 h → 15 h dans la journée
      tags("06:00-14:00", [1]),   // mardi matin     : 7 h de repos seulement
    ] };

    const warn = arbzgMap(week);
    expect(warn[namensSchluessel(ANNA.name) + "|0"] || [], "① plus de 10 h le même jour est signalé").toContain(">10h");
    expect(warn[namensSchluessel(ANNA.name) + "|1"] || [], "② moins de 11 h entre 23:00 et 06:00 aussi").toContain("<11h Ruhe");

    // ③ et l'assistant en tient compte dans son classement
    const sd = macheSd();
    const mit = kandidatScore(ANNA.name, { sd, noten: sd.noten, arbzg: warn, verfuegbar: () => "" }, { tag: 0 });
    const ohne = kandidatScore(ANNA.name, { sd, noten: sd.noten, verfuegbar: () => "" }, { tag: 0 });
    expect(mit, "③ un avertissement ArbZG fait reculer le candidat").toBeLessThan(ohne);

    // ④ une semaine sans horaires ne produit AUCUN faux avertissement
    expect(Object.keys(arbzgMap(macheWoche())), "④ pas de bruit inutile").toHaveLength(0);
    expect(arbzgMap(null), "…et une semaine absente ne fait rien planter").toEqual({});
  });
});

// ============================================================
//  B — LA RECHERCHE GLOBALE, JUSQU'À SES VERROUS
// ============================================================
describe("17B — la recherche : la porte la plus large de l'app", () => {
  const quellen = () => ({
    sd: macheSd(),
    weeks: [macheWoche()],
    material: {
      inventar: [{ id: "a1", name: "Absperrbake", kategorie: "sicherung", einheit: "St", standort: "Halle Rodgau" }],
      bewegungen: [{ artikelId: "a1", typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
        wer: "Lager", empfaenger: "Anna Muster", ts: "2026-07-20T08:00:00.000Z", zustand: "gut" }],
    },
    antraege: [{ id: "an1", name: "Anna Muster", typ: "urlaub", detail: "Sommerurlaub", grund: "Familie" }],
    rechnreg: { rows: [{ nr: "26030", kunde: "InfraGo", anr: "A-4711", baustelle: "Speyer Bf" }] },
    allow: ["stamm", "plan", "material", "antr", "finanzen"],
  });

  it("elle trouve par tout ce qu'un humain a en tête — et jamais par rien", () => {
    const q = quellen();

    // ① un Mitarbeiter par son NOM, par son TÉLÉPHONE, par sa VILLE
    expect(sucheAlles("muster", q).some((r) => r.titel === ANNA.name), "① par le nom").toBe(true);
    expect(sucheAlles("015111111", q).some((r) => r.titel === ANNA.name), "…par le téléphone").toBe(true);
    expect(sucheAlles("speyer", q).some((r) => r.titel === ANNA.name), "…par le lieu de départ").toBe(true);

    // ② un chantier par son TITRE, son ADRESSE, son A-Nr, son CLIENT
    const alsBaustelle = (s) => sucheAlles(s, q).filter((r) => r.ic === "🛠");
    expect(alsBaustelle("speyer bf"), "② par le titre").toHaveLength(1);
    expect(alsBaustelle("bahnhofstr"), "…par l'adresse").toHaveLength(1);
    expect(alsBaustelle("a-4711"), "…par le numéro de commande").toHaveLength(1);
    expect(alsBaustelle("db netz"), "…par le client").toHaveLength(1);

    // ③ le matériel par son NOM, son EMPLACEMENT, son CHANTIER, son DÉTENTEUR
    const alsMaterial = (s) => sucheAlles(s, q).filter((r) => r.ic === "📦");
    expect(alsMaterial("absperrbake"), "③ par le nom").toHaveLength(1);
    expect(alsMaterial("halle rodgau"), "…par le Lagerort").toHaveLength(1);
    expect(alsMaterial("speyer bf"), "…par le chantier où il se trouve").toHaveLength(1);

    // ④ une facture par son NUMÉRO, une demande par son MOTIF
    expect(sucheAlles("26030", q).some((r) => r.ic === "🧾"), "④ la facture").toBe(true);
    expect(sucheAlles("sommerurlaub", q).some((r) => r.ic === "📩"), "…la demande").toBe(true);

    // ⑤ la CASSE et les ACCENTS ne trahissent personne
    expect(sucheAlles("ANNA", q).length, "⑤ majuscules").toBeGreaterThan(0);
    expect(sucheAlles("weiß", q).some((r) => r.titel === CARLA.name), "…et le ß").toBe(true);

    // ⑥ un seul caractère ne cherche rien (sinon toute la base remonte)
    expect(sucheAlles("a", q), "⑥ un caractère : rien").toHaveLength(0);
    expect(sucheAlles("", q), "…rien du tout non plus").toHaveLength(0);
    expect(MIN_ZEICHEN, "…le seuil est nommé").toBe(2);

    // ⑦ ce qui n'existe pas ne se trouve pas — pas d'à-peu-près
    expect(sucheAlles("zzzz", q), "⑦ rien").toHaveLength(0);
  });

  it("elle ne montre jamais une porte qu'on ne peut pas ouvrir", () => {
    const q = quellen();

    // ① un profil SANS accès aux Stammdaten voit le Mitarbeiter, mais le clic
    //    l'emmène au plan — pas dans un écran qui lui serait refusé.
    const ohneStamm = sucheAlles("muster", { ...q, allow: ["plan"] });
    expect(ohneStamm.find((r) => r.titel === ANNA.name).view, "① repli sur le plan").toBe("plan");

    // ② un profil sans AUCUNE vue autorisée : le résultat s'affiche, mais il
    //    n'est pas cliquable. Mieux vaut un résultat mort qu'un clic mort.
    const ohneAlles = sucheAlles("muster", { ...q, allow: [] });
    expect(ohneAlles.find((r) => r.titel === ANNA.name).view, "② aucune cible").toBeNull();

    // ③ la facture s'ouvre dans « Kosten & Erlöse » si on y a droit…
    expect(sucheAlles("26030", q).find((r) => r.ic === "🧾").view, "③ finanzen").toBe("finanzen");
    // …sinon dans l'écran LN, et jamais ailleurs
    expect(sucheAlles("26030", { ...q, allow: ["ln"] }).find((r) => r.ic === "🧾").view,
      "…ou l'écran LN").toBe("ln");

    // ④ le chantier porte sa cible EXACTE : semaine + numéro de bloc
    const b = sucheAlles("speyer bf", q).find((r) => r.ic === "🛠");
    expect(b.ziel, "④ le clic ouvre LE bon Kasten").toEqual({ weekTag: TAG, bi: 0 });
  });

  it("elle tient sur les cas tordus sans jamais s'effondrer", () => {
    // ① aucune source du tout : pas d'exception, une liste vide
    expect(sucheAlles("test", {}), "① sans données").toHaveLength(0);
    expect(sucheAlles("test", { sd: null, weeks: null, material: null }),
      "…avec des sources nulles").toHaveLength(0);

    // ② un chantier sans titre n'apparaît pas (on ne saurait pas quoi montrer)
    const leer = emptyBlock(); leer.addr = "Speyer";
    expect(sucheAlles("speyer", { weeks: [{ tag: TAG, monday: MONTAG, blocks: [leer] }] }),
      "② un bloc anonyme n'est pas un résultat").toHaveLength(0);

    // ③ deux fois le même chantier dans deux semaines = UN résultat
    const w = macheWoche();
    const doppelt = sucheAlles("speyer bf", {
      weeks: [w, { ...w, tag: "27.07-02.08" }], allow: ["plan"] });
    expect(doppelt.filter((r) => r.ic === "🛠"), "③ dédup par titre + adresse").toHaveLength(1);

    // ④ la liste est bornée : mille Mitarbeiter ne noient pas l'écran
    const viele = { mitarbeiter: Array.from({ length: 300 }, (_, i) => ({
      id: "m" + i, name: `Muster ${i}`, tel: "", email: "", funktion: "", start: "" })) };
    expect(sucheAlles("muster", { sd: viele, allow: ["stamm"] }),
      "④ jamais plus de 50 résultats").toHaveLength(MAX_TREFFER);
  });
});

// ============================================================
//  C — LA CLOCHE, JUSQU'AU RETRANCHEMENT
// ============================================================
describe("17C — les notifications : qui apprend quoi, quand, et que peut-il faire", () => {
  it("le routage ne déborde jamais, et le clic ne meurt jamais", () => {
    const kraftstoff = { art: "dispo", drole: "kraftstoff" };
    const lnb = { art: "dispo", drole: "lnb" };
    const anna = { art: "ma", id: ANNA.id };

    // ① une notification de DOMAINE ne va qu'à son domaine
    const nTank = { an: "dispo:kraftstoff", typ: "tankbeleg", ziel: { view: "fuel" } };
    expect(wirdGeliefert(nTank, kraftstoff), "① le Kraftstoff la reçoit").toBe(true);
    expect(wirdGeliefert(nTank, lnb), "…le LN-Management non").toBe(false);
    expect(wirdGeliefert(nTank, anna), "…le Mitarbeiter encore moins").toBe(false);

    // ② le TRONC COMMUN n'est diffusé qu'à ceux qui peuvent ouvrir sa cible :
    //    c'est ce qui a supprimé les « clics morts ».
    const nPlan = { an: "dispo", typ: "plan", ziel: { view: "antr" } };
    expect(zielErreichbar(nPlan, kraftstoff), "② le Kraftstoff ne peut pas ouvrir les Anträge").toBe(false);
    expect(wirdGeliefert(nPlan, kraftstoff), "…donc il ne la reçoit pas").toBe(false);

    // ③ mais un ciblage EXPLICITE passe toujours — le clic est alors replié
    //    sur un écran autorisé, jamais annulé.
    const nGezielt = { an: "dispo:kraftstoff", typ: "x", ziel: { view: "antr" } };
    expect(wirdGeliefert(nGezielt, kraftstoff), "③ livré malgré tout").toBe(true);
    const ziel = sicheresZiel(nGezielt, kraftstoff);
    expect(ziel && ziel.view, "…et redirigé vers un écran qu'il possède").not.toBe("antr");
    expect(ziel, "…jamais vers rien").toBeTruthy();

    // ④ côté Mitarbeiter : « tous » ou « lui », jamais le voisin
    expect(passtZuWho({ an: "ma:*" }, anna), "④ l'annonce générale").toBe(true);
    expect(passtZuWho({ an: "ma:" + ANNA.id }, anna), "…la sienne").toBe(true);
    expect(passtZuWho({ an: "ma:" + BERND.id }, anna), "…mais pas celle de Bernd").toBe(false);
    expect(passtZuWho({ an: "dispo" }, anna), "…ni celles du bureau").toBe(false);
  });

  it("« à traiter » veut dire quelque chose de précis", () => {
    const jetzt = new Date("2026-07-20T12:00:00.000Z");
    const kritisch = { id: "k", prioritaet: "kritisch", created_at: jetzt.toISOString() };
    const wichtig = { id: "w", prioritaet: "wichtig", created_at: jetzt.toISOString() };
    const info = { id: "i", prioritaet: "info", created_at: jetzt.toISOString() };

    // ① une « kritisch » reste ouverte tant qu'elle n'est pas ACQUITTÉE —
    //    la lire ne suffit pas. Une « wichtig » se ferme à la lecture.
    expect(istOffen(kritisch), "① kritisch non acquittée").toBe(true);
    expect(istOffen({ ...kritisch, gelesen_am: "x" }), "…lue mais pas acquittée : toujours ouverte").toBe(true);
    expect(istOffen({ ...kritisch, bestaetigt_am: "x" }), "…acquittée : fermée").toBe(false);
    expect(istOffen({ ...wichtig, gelesen_am: "x" }), "…une wichtig lue est fermée").toBe(false);
    expect(istOffen(info), "…une info ne bloque jamais").toBe(false);

    // ② le tri : l'échéance la plus proche d'abord, puis la gravité
    const morgen = "2026-07-21T08:00:00.000Z";
    const uebermorgen = "2026-07-22T08:00:00.000Z";
    const sortiert = [
      { ...info, id: "ohne" },
      { ...wichtig, id: "spaet", deadline: uebermorgen },
      { ...kritisch, id: "frueh", deadline: morgen },
    ].sort(vergleicheZuErledigen);
    expect(sortiert.map((n) => n.id), "② l'urgent d'abord, le sans-échéance en dernier")
      .toEqual(["frueh", "spaet", "ohne"]);

    // ③ la cloche sépare « à traiter » et « pour information »
    const g = gruppiere([kritisch, wichtig, info, { ...wichtig, id: "w2", gelesen_am: "x" }]);
    expect(g.zuErledigen.map((n) => n.id), "③ deux à traiter").toEqual(["k", "w"]);
    expect(g.infos.map((n) => n.id).sort(), "…deux pour information").toEqual(["i", "w2"]);

    // ④ le badge compte le non-lu ET le critique non acquitté
    expect(zaehleUngelesen([kritisch, { ...info, gelesen_am: "x" }]), "④ un seul en attente").toBe(1);
    expect(zaehleUngelesen([{ ...kritisch, gelesen_am: "x", bestaetigt_am: null }]),
      "…une critique lue mais non acquittée compte encore").toBe(1);
  });

  it("chaque notification propose une action — jamais un cul-de-sac", () => {
    // ① une affectation de Schicht se règle DANS la cloche
    const a = aktionenFuer({ typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan" } });
    expect(a.map((x) => x.kind), "① confirmer ou refuser, sans quitter l'écran")
      .toEqual(expect.arrayContaining(["bestaetigen", "ablehnen"]));

    // ② une notification inconnue mais avec une cible propose « ouvrir »
    const b = aktionenFuer({ typ: "typ-den-es-nicht-gibt", ziel: { view: "plan" } });
    expect(b.some((x) => x.kind === "nav"), "② au moins ouvrir").toBe(true);

    // ③ une critique non acquittée propose TOUJOURS l'accusé de réception
    const c = aktionenFuer({ typ: "irgendwas", prioritaet: "kritisch" });
    expect(c[0].kind, "③ l'accusé passe en premier").toBe("bestaetigen");

    // ④ tout ce qui n'est pas fini propose de se faire rappeler
    expect(aktionenFuer({ typ: "x", prioritaet: "wichtig" }).some((x) => x.kind === "snooze"),
      "④ « Erinnerung »").toBe(true);

    // ⑤ une notification vide ne casse rien
    expect(aktionenFuer(null), "⑤ rien à faire, pas d'exception").toEqual([]);
  });

  it("le temps se dit en clair, et les périodes ne mentent pas", () => {
    const jetzt = new Date("2026-07-20T12:00:00.000Z");
    // ① le temps écoulé, tel qu'on le lit sur un téléphone
    expect(relZeit(new Date(jetzt - 30 * 1000).toISOString(), jetzt), "① 30 s").toBe("Jetzt");
    expect(relZeit(new Date(jetzt - 5 * 60000).toISOString(), jetzt), "…5 min").toBe("5 Min.");
    expect(relZeit(new Date(jetzt - 3 * 3600000).toISOString(), jetzt), "…3 h").toBe("3 Std.");
    expect(relZeit(new Date(jetzt - 2 * 86400000).toISOString(), jetzt), "…2 jours").toBe("2 Tg.");
    expect(relZeit(new Date(jetzt - 30 * 86400000).toISOString(), jetzt), "…au-delà : la date").toMatch(/^\d\d\.\d\d\.$/);
    expect(relZeit(null, jetzt), "…et rien du tout si on ne sait pas").toBe("");
    expect(relZeit("pas-une-date", jetzt), "…une date illisible ne produit pas « NaN »").toBe("");

    // ② l'échéance : ce qui reste, ou le mot « en retard »
    expect(relFrist(new Date(+jetzt + 6 * 3600000).toISOString(), jetzt).text, "② 6 h").toBe("6 Std.");
    expect(relFrist(new Date(+jetzt - 3600000).toISOString(), jetzt).ueber, "…dépassée").toBe(true);
    expect(relFrist(null, jetzt), "…sans échéance : rien à dire").toBeNull();

    // ③ les périodes de la cloche
    const heute = { created_at: jetzt.toISOString() };
    const vorgestern = { created_at: new Date(+jetzt - 2 * 86400000).toISOString() };
    const altesJahr = { created_at: "2025-01-01T00:00:00.000Z" };
    const liste = [heute, vorgestern, altesJahr];
    expect(filterePeriode(liste, "tag", jetzt), "③ aujourd'hui").toHaveLength(1);
    expect(filterePeriode(liste, "woche", jetzt), "…cette semaine").toHaveLength(2);
    expect(filterePeriode(liste, "alle", jetzt), "…tout").toHaveLength(3);
    // Une notification sans date n'est JAMAIS masquée : mieux vaut la montrer
    // à tort que la perdre.
    expect(filterePeriode([{ id: "x" }], "tag", jetzt), "…et le sans-date reste visible").toHaveLength(1);
  });

  it("la cloche vit : lire, acquitter, refuser, se faire rappeler", async () => {
    const who = { art: "ma", id: ANNA.id };
    await notificationsRepository.sende({
      an: "ma:" + ANNA.id, typ: "schicht_zuweisung", id: "n1", prioritaet: "kritisch",
      titel: "Neue Schicht", text: "Speyer Bf, Montag", ziel: { tab: "plan" } });

    // ① elle arrive, non lue
    let liste = (await notificationsRepository.list(who)).filter((n) => n.id === "n1");
    expect(liste, "① reçue").toHaveLength(1);
    expect(zaehleUngelesen(liste), "…et elle compte dans le badge").toBe(1);

    // ② lue : le badge retombe… sauf qu'elle est critique
    await notificationsRepository.markGelesen(who, "n1");
    liste = (await notificationsRepository.list(who)).filter((n) => n.id === "n1");
    expect(istOffen(liste[0]), "② lue mais toujours à acquitter").toBe(true);

    // ③ acquittée : elle sort enfin de « à traiter »
    await notificationsRepository.bestaetigen(who, "n1");
    liste = (await notificationsRepository.list(who)).filter((n) => n.id === "n1");
    expect(istOffen(liste[0]), "③ réglée").toBe(false);

    // ④ « tout marquer lu » ne laisse rien derrière
    await notificationsRepository.sende({ an: "ma:" + ANNA.id, typ: "info", id: "n2", titel: "A", text: "a" });
    await notificationsRepository.sende({ an: "ma:" + ANNA.id, typ: "info", id: "n3", titel: "B", text: "b" });
    await notificationsRepository.markAlleGelesen(who);
    const alle = await notificationsRepository.list(who);
    expect(alle.filter((n) => !n.gelesen_am), "④ plus rien de non lu").toHaveLength(0);

    // ⑤ le refus est possible, et il est enregistré comme tel
    await notificationsRepository.sende({
      an: "ma:" + ANNA.id, typ: "schicht_zuweisung", id: "n4", prioritaet: "wichtig",
      titel: "Noch eine Schicht", text: "Dienstag" });
    await notificationsRepository.ablehnen(who, "n4", "Arzttermin");
    const abgelehnt = (await notificationsRepository.list(who)).find((n) => n.id === "n4");
    expect(abgelehnt.abgelehnt_am || abgelehnt.bestaetigt_am,
      "⑤ le refus laisse une trace horodatée").toBeTruthy();
  });

  it("le push mobile : le message part correct, ou ne part pas", () => {
    // ① la charge utile porte de quoi s'afficher sur un écran verrouillé
    const p = bauePushPayload({ id: "n1", titel: "Neue Schicht", text: "Speyer Bf",
      prioritaet: "kritisch", ziel: { tab: "plan" } });
    expect(p.titel, "① un titre").toBe("Neue Schicht");
    expect(p.text, "…un corps").toBe("Speyer Bf");
    expect(p.url, "…et un lien qui rouvre CETTE notification").toContain("n1");
    // Le `tag` déduplique côté système : deux fois la même notif ne fait pas
    // vibrer le téléphone deux fois.
    expect(p.tag, "…et une étiquette de dédoublonnage").toBe("josan-n1");
    // Une notification vide ne produit jamais un push sans titre.
    expect(bauePushPayload(null).titel, "…et sans notification, un titre de repli").toBeTruthy();

    // ② l'urgence du transport suit la priorité métier
    expect(pushUrgency("kritisch"), "② une urgence part en « high »").toBe("high");
    expect(pushUrgency("info"), "…une info ne réveille pas le téléphone la nuit").not.toBe("high");

    // ③ la clé VAPID se décode sans exploser (une clé cassée = pas de push,
    //    jamais un écran blanc)
    expect(urlBase64ToUint8Array("BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U")
      .length, "③ 65 octets, comme attendu").toBe(65);
  });

  it("les anciens Hinweise deviennent des notifications, sans être modifiés", () => {
    const week = macheWoche();
    const liste = hinweiseZuNotifications({ "0_0": "Schlüssel beim Pförtner abholen" }, [week]);
    expect(liste, "① l'ancien texte libre devient une notification").toHaveLength(1);
    expect(liste[0].prioritaet, "…de simple information").toBe("info");
    expect(liste[0].text, "…avec son texte intact").toContain("Pförtner");

    // ② le statut lu/acquitté s'applique par-dessus, sans toucher la source
    const mitStatus = wendeStatusAn(liste, { [liste[0].id]: { g: "2026-07-20T09:00:00.000Z" } });
    expect(mitStatus[0].gelesen_am, "② marquée lue").toBeTruthy();
    expect(liste[0].gelesen_am, "…et l'original n'a pas bougé").toBeFalsy();
  });
});

// ============================================================
//  D — HORS LIGNE : la tablette du chantier, sans réseau
// ============================================================
describe("17D — le réseau tombe : ce qu'on voit encore, et ce qu'on ne perd pas", () => {
  it("le dernier état connu reste lisible, et les binaires ne saturent pas le téléphone", async () => {
    // On rejoue le vrai mode « équipe » : window.storage existe, donc l'app
    // écrit au serveur ET tient un miroir local. C'est ce miroir qui sauve
    // l'écran du Mitarbeiter dans un tunnel ferroviaire.
    const lager = new Map();
    const localStorageStub = {
      getItem: (k) => (lager.has(k) ? lager.get(k) : null),
      setItem: (k, v) => lager.set(k, String(v)),
      removeItem: (k) => lager.delete(k),
    };
    const server = new Map();
    let offline = false;
    const windowStub = {
      storage: {
        async get(k) {
          if (offline) throw new Error("kein Netz");
          return server.has(k) ? { value: server.get(k) } : null;
        },
        async set(k, v) {
          if (offline) throw new Error("kein Netz");
          server.set(k, v);
        },
      },
    };
    vi.stubGlobal("window", windowStub);
    vi.stubGlobal("localStorage", localStorageStub);
    vi.resetModules();
    const S = await import("../lib/storage.js");
    try {
      expect(S.modus(), "① l'app se sait en mode équipe").toBe("team");

      // ② en ligne : on lit, donc on miroite
      server.set("state:plan", JSON.stringify({ woche: "KW30", schichten: 3 }));
      const gelesen = await S.sGet("state:plan", null);
      expect(gelesen.woche, "② lu depuis le serveur").toBe("KW30");
      expect(lager.get("spiegel:state:plan"), "…et copié dans le miroir local").toBeTruthy();

      // ③ LE RÉSEAU TOMBE. La mémoire de l'onglet répond d'abord…
      offline = true;
      expect((await S.sGet("state:plan", null)).woche,
        "③ l'écran garde son contenu").toBe("KW30");

      // ④ …et même après un rechargement de page (mémoire vide), le miroir
      //    prend le relais : le Mitarbeiter voit sa semaine, pas un écran vide.
      for (const k of Object.keys(S.MEM)) delete S.MEM[k];
      expect((await S.sGet("state:plan", null)).woche,
        "④ le miroir survit au rechargement").toBe("KW30");

      // ⑤ une clé jamais vue reste vide — on n'invente pas de données
      expect(await S.sGet("state:nie-gesehen", "leer"), "⑤ pas d'invention").toBe("leer");

      // ⑥ les BINAIRES ne sont jamais miroités : un PDF de 4 Mo remplirait le
      //    quota du navigateur et ferait tomber TOUT le miroir avec lui.
      offline = false;
      await S.sSet("file:foto-1", { name: "foto.jpg", data: "x".repeat(200) });
      expect(lager.has("spiegel:file:foto-1"), "⑥ un fichier n'entre pas dans le miroir").toBe(false);
      await S.sSet("backup:2026-07", { gross: true });
      expect(lager.has("spiegel:backup:2026-07"), "…une sauvegarde non plus").toBe(false);
      await S.sSet("state:plan", { woche: "KW31" });
      expect(lager.get("spiegel:state:plan"), "…mais l'état métier, oui").toContain("KW31");

      // ⑦ écrire SANS réseau ne fait pas planter l'app : la valeur reste en
      //    mémoire, l'écran continue de fonctionner, rien ne remonte d'erreur
      //    à l'utilisateur.
      offline = true;
      await S.sSet("state:plan", { woche: "KW32" });
      expect((await S.sGet("state:plan", null)).woche,
        "⑦ l'écran montre ce que l'utilisateur vient de saisir").toBe("KW32");

      // ============================================================
      //  ⑧ LE RETOUR DU RÉSEAU — RESSERRÉ le 06.09.2026 (S10, 05.09 au soir).
      //
      //  Ce pas mesurait UNE seule chose : « réseau revenu, le serveur reprend
      //  la main ». Il la mesurait au pire moment — la seconde exacte où la
      //  saisie du ⑦ attend encore de partir. Depuis S10, `sGet` sert d'abord
      //  ce qui est EN FILE (`ausstandWert`), et c'est voulu : sans cela la
      //  cellule que quelqu'un vient de remplir redevient vide sous ses yeux,
      //  puis se remplit toute seule quelques secondes plus tard, au rejeu.
      //  Entre les deux, on lui aura montré que sa saisie n'existe pas.
      //
      //  Le pas ne se DÉSARME pas : il mesure maintenant les DEUX moitiés du
      //  contrat, dans l'ordre où elles se produisent. La promesse d'origine —
      //  « la file ne fige pas la page » — est toujours exigée, et elle l'est
      //  sur le seul état où elle a un sens : une fois la file vide.
      // ============================================================
      offline = false;
      // ⑧a tant que KW32 attend, c'est KW32 que son auteur voit — même si le
      //    serveur, lui, porte déjà autre chose.
      expect(S.ausstehendeSchreibungen().length, "⑧a la saisie du ⑦ attend encore").toBe(1);
      server.set("state:plan", JSON.stringify({ woche: "KW99" }));
      expect((await S.sGet("state:plan", null)).woche,
        "⑧a la saisie en attente ne disparaît pas sous les yeux de son auteur").toBe("KW32");
      // ⑧b le rejeu aboutit : la file se vide et la saisie est AU serveur.
      await S.ausstandSenden();
      expect(S.ausstehendeSchreibungen(), "⑧b plus rien n'attend").toEqual([]);
      expect(JSON.parse(server.get("state:plan")).woche,
        "⑧b ce qui avait été tapé hors ligne est bien parti").toBe("KW32");
      // ⑧c et là, la vérité redevient celle du serveur : un autre écran
      //    change la semaine, cette page la lit. La file ne fige rien.
      server.set("state:plan", JSON.stringify({ woche: "KW33" }));
      expect((await S.sGet("state:plan", null)).woche,
        "⑧ le serveur redevient la vérité").toBe("KW33");
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it("hors ligne, deux actions simultanées ne s'écrasent toujours pas", async () => {
    // La file d'attente par clé (correctif du 25.07) ne dépend pas du réseau :
    // c'est justement hors ligne, quand chaque écriture attend un aller-retour
    // qui n'arrive jamais, que la fenêtre d'écrasement est la plus grande.
    const { materialRepository } = await import("../modules/material/repository.js");
    await Promise.all([
      materialRepository.inventarSpeichern({ rolle: "material", name: "Offline A", kategorie: "sicherung", einheit: "St" }),
      materialRepository.inventarSpeichern({ rolle: "material", name: "Offline B", kategorie: "sicherung", einheit: "St" }),
      materialRepository.inventarSpeichern({ rolle: "material", name: "Offline C", kategorie: "sicherung", einheit: "St" }),
    ]);
    const inv = (await materialRepository.uebersicht()).inventar.filter((a) => /^Offline /.test(a.name));
    expect(inv, "les trois saisies sont là").toHaveLength(3);
  });
});
