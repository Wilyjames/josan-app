import "../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// Tests de CARACTÉRISATION : comportement ACTUEL de src/lib/lohn.js.
// Pauses, Zuschläge (nuit/dimanche/férié), statuts et taux — valeurs dérivées du code.
import { describe, it, expect, beforeEach } from "vitest";
import {
  statusWirkung, zuschlaegeFuer, lohnVoll, pauseMinFor, netMinutes,
  normPausen, setPausenregel, PAUSE_DEF, normSd, rateFor, maByName, isSakraFn,
  ZUSCHLAG_DEF,
} from "../lohn.js";

// PAUSENREGEL est un état de module muté par setPausenregel/normSd → on le remet au défaut.
beforeEach(() => setPausenregel(PAUSE_DEF()));

describe("statusWirkung — effet des statuts sur Lohn/Erlös/Kraftstoff", () => {
  it("statut vide (normal) : tout compte", () => {
    expect(statusWirkung("")).toEqual({ zaehlt: true, lohn: true, zuschl: true, fuel: true, pending: false, label: "" });
  });
  it("Storniert : rien ne compte", () => {
    expect(statusWirkung("Storniert")).toEqual({ zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Storniert" });
  });
  it("Ausfallschicht bezahlt : Lohn OUI mais SANS Zuschläge ni Kraftstoff", () => {
    expect(statusWirkung("Ausfallschicht bezahlt")).toEqual({ zaehlt: true, lohn: true, zuschl: false, fuel: false, pending: false, label: "Ausfall · bezahlt" });
  });
  it("Ausfallschicht unbezahlt : rien", () => {
    expect(statusWirkung("Ausfallschicht unbezahlt").zaehlt).toBe(false);
    expect(statusWirkung("Ausfallschicht unbezahlt").lohn).toBe(false);
  });
  it("Ausfallschicht (sans précision) : en attente de décision", () => {
    const w = statusWirkung("Ausfallschicht");
    expect(w.pending).toBe(true);
    expect(w.zaehlt).toBe(false);
  });
});

describe("Pausenregel — paliers par défaut : ab 5h→30, ab 9h→45, ab 10h→60 (seuils INCLUSIFS sur le brut)", () => {
  it("299 min brut → 0 pause ; 300 min (5h pile) → 30", () => {
    expect(pauseMinFor(299)).toBe(0);
    expect(pauseMinFor(300)).toBe(30);
  });
  it("9h → 45 ; 10h → 60", () => {
    expect(pauseMinFor(540)).toBe(45);
    expect(pauseMinFor(600)).toBe(60);
  });
  it("normPausen : filtre h<=0, arrondit min, trie par h ; liste vide → défauts", () => {
    expect(normPausen([{ h: 6, min: 20 }, { h: 0, min: 99 }, { h: 10, min: 60.4 }]))
      .toEqual([{ h: 6, min: 20 }, { h: 10, min: 60 }]);
    expect(normPausen([])).toEqual([{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }]);
  });
});

describe("netMinutes — brut moins pause", () => {
  it("07:00-15:00 : 480 brut − 30 pause = 450", () => {
    expect(netMinutes("07:00", "15:00")).toBe(450);
  });
  it("nuit à cheval sur minuit 22:00-06:00 → 450", () => {
    expect(netMinutes("22:00", "06:00")).toBe(450);
  });
  it("4h sans pause", () => {
    expect(netMinutes("07:00", "11:00")).toBe(240);
  });
  // Corrigé le 25.07 : cette « bizarrerie » était un risque d'ARGENT. Une
  // faute de frappe (fin identique au début) payait 23 heures nettes. Aucune
  // Schicht de 24 h n'est légale — c'est donc forcément une erreur de saisie,
  // et elle vaut zéro pour se faire remarquer plutôt que se faire payer.
  it("heures identiques 07:00-07:00 = faute de frappe, donc 0 — pas 24 h", () => {
    expect(netMinutes("07:00", "07:00")).toBe(0);
  });
  it("…mais une VRAIE nuit franchit toujours minuit", () => {
    expect(netMinutes("22:00", "06:00"), "8 h brutes − 30 min de pause").toBe(450);
    expect(netMinutes("23:30", "00:30"), "une heure après minuit").toBe(60);
  });
  it("entrées non parsables → 0", () => {
    expect(netMinutes("frei", "")).toBe(0);
  });
});

describe("zuschlaegeFuer — règles par défaut (sd=null → ZUSCHLAG_DEF), taux 20 €/h", () => {
  const mkE = (von, bis) => ({ von, bis, net: netMinutes(von, bis) });

  it("Nachtzuschlag 25% : 22:00-06:00 un mercredi → 7,5 h (ratio net/brut appliqué) = 37,50 €", () => {
    const z = zuschlaegeFuer(null, mkE("22:00", "06:00"), new Date(2026, 6, 15), 20);
    expect(z.list).toHaveLength(1);
    expect(z.list[0].name).toBe("Nachtzuschlag");
    expect(z.list[0].h).toBeCloseTo(7.5, 5);
    expect(z.sum).toBeCloseTo(37.5, 5);
  });
  it("Sonntagszuschlag 50% : 08:00-16:00 dimanche 19.07.2026 → 75 €", () => {
    const z = zuschlaegeFuer(null, mkE("08:00", "16:00"), new Date(2026, 6, 19), 20);
    expect(z.list.map(x => x.name)).toEqual(["Sonntagszuschlag"]);
    expect(z.sum).toBeCloseTo(75, 5);
  });
  it("Samstagszuschlag existe mais est INACTIF par défaut → samedi = 0", () => {
    const z = zuschlaegeFuer(null, mkE("08:00", "16:00"), new Date(2026, 6, 18), 20);
    expect(z.list).toEqual([]);
    expect(z.sum).toBe(0);
  });
  it("Feiertagszuschlag 125% le 1er mai 2026 (fériés 2026 codés en dur) → 187,50 €", () => {
    expect(ZUSCHLAG_DEF.feiertage).toContain("2026-05-01");
    const z = zuschlaegeFuer(null, mkE("08:00", "16:00"), new Date(2026, 4, 1), 20);
    expect(z.list.map(x => x.name)).toEqual(["Feiertagszuschlag"]);
    expect(z.sum).toBeCloseTo(187.5, 5);
  });
  it("les Zuschläge se CUMULENT : samedi 22:00 → dimanche 06:00 = nuit 25% (7,5 h) + dimanche 50% (5,625 h) = 93,75 €", () => {
    const z = zuschlaegeFuer(null, mkE("22:00", "06:00"), new Date(2026, 6, 18), 20);
    expect(z.list.map(x => x.name)).toEqual(["Nachtzuschlag", "Sonntagszuschlag"]);
    expect(z.list[0].h).toBeCloseTo(7.5, 5);
    expect(z.list[1].h).toBeCloseTo(5.625, 5);
    expect(z.sum).toBeCloseTo(93.75, 5);
  });
  // 08.10.2026 · Wortlaut 455 : le jour suivant se comptait en millisecondes.
  // Le dimanche 25.10.2026 dure 25 heures en Allemagne : minuit + 24 h tombait
  // à 23 h le MÊME dimanche, et la nuit du dimanche au lundi gardait le
  // Sonntagszuschlag jusqu'à 06:00. Le banc ne mord que dans un fuseau à heure
  // d'été (celui de la maison) ; ailleurs il passe sans rien prouver, et le dit.
  it("nuit du dimanche 25.10.2026 (heure d'hiver) : le lundi n'est pas un dimanche", () => {
    const fuseauAvecEte = new Date(2026, 9, 25).getTimezoneOffset() !== new Date(2026, 9, 26).getTimezoneOffset();
    const z = zuschlaegeFuer(null, mkE("22:00", "06:00"), new Date(2026, 9, 25), 20);
    const sonntag = z.list.find(x => x.name === "Sonntagszuschlag");
    expect(sonntag, "22:00-24:00 dimanche").toBeTruthy();
    expect(sonntag.h, fuseauAvecEte ? "deux heures brutes, ratio 450/480" : "fuseau sans heure d'été").toBeCloseTo(1.875, 5);
  });
  it("jour de semaine en journée → aucun Zuschlag", () => {
    expect(zuschlaegeFuer(null, mkE("08:00", "16:00"), new Date(2026, 6, 15), 20).sum).toBe(0);
  });
  it("sans von/bis/rate/net → vide", () => {
    expect(zuschlaegeFuer(null, { von: "", bis: "", net: 0 }, new Date(), 20)).toEqual({ list: [], sum: 0 });
  });
});

describe("rateFor / maByName / lohnVoll", () => {
  const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Max Muster" }], loehne: { m1: { std: 18, "100 SI": 21 } } });
  const e1 = { name: "Max Muster", funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, status: "" };

  it("taux par fonction, repli sur std ; chaîne vide = repli", () => {
    expect(rateFor(sd, "m1", "100 SI")).toBe(21);
    expect(rateFor(sd, "m1", "200 ARB")).toBe(18);
    const sd2 = normSd({ mitarbeiter: [{ id: "m1", name: "X" }], loehne: { m1: { std: 18, "150 SA": "" } } });
    expect(rateFor(sd2, "m1", "150 SA")).toBe(18);
    expect(rateFor(sd, "inconnu", "100 SI")).toBe(0);
  });
  it("maByName : la casse ne separe plus — n°345, Wortlaut 169", () => {
    // Ce cas gardait la correspondance EXACTE. le propriétaire a tranche Q15 le
    // 26.08 : « Hans Müller » et « hans müller » sont le MEME homme. La
    // recherche par nom suit l autorite ; un nom reellement different
    // reste introuvable.
    expect(maByName(sd, "Max Muster")?.id).toBe("m1");
    expect(maByName(sd, "max muster")?.id, "la casse ne separe plus").toBe("m1");
    expect(maByName(sd, "Max Musterman")).toBeUndefined();
  });
  it("lohnVoll normal : 450 min × 21 €/h = 157,50 €, pas de Zuschlag en semaine", () => {
    const L = lohnVoll(sd, e1, new Date(2026, 6, 15), null);
    expect(L.rate).toBe(21);
    expect(L.grund).toBeCloseTo(157.5, 5);
    expect(L.total).toBeCloseTo(157.5, 5);
    expect(L.ist).toBe(false);
  });
  it("lohnVoll Storniert : total 0 mais le taux reste renseigné", () => {
    const L = lohnVoll(sd, { ...e1, status: "Storniert" }, new Date(2026, 6, 15), null);
    expect(L.total).toBe(0);
    expect(L.net).toBe(0);
    expect(L.rate).toBe(21);
  });
  it("lohnVoll avec pointage IST validé : les heures réelles remplacent le plan (07-17 → 540 net → 189 €)", () => {
    const L = lohnVoll(sd, e1, new Date(2026, 6, 15), { st: "ok", von: "07:00", bis: "17:00" });
    expect(L.ist).toBe(true);
    expect(L.net).toBe(540);
    expect(L.total).toBeCloseTo(189, 5);
  });
  it("Ausfall bezahlt un DIMANCHE : payé 157,50 € SANS Sonntagszuschlag", () => {
    const L = lohnVoll(sd, { ...e1, status: "Ausfallschicht bezahlt" }, new Date(2026, 6, 19), null);
    expect(L.total).toBeCloseTo(157.5, 5);
    expect(L.zu.sum).toBe(0);
  });
});

describe("Grundlohn + Funktionszusatz — cahier §6, Wortlaut 37", () => {
  // « Grundlohn individuel + Zusatz par fonction : 15 €/h de base, +1 €
  //   Bahnerder, +2 € ATWS. » Les montants se règlent dans l'app.
  const sd = normSd({
    mitarbeiter: [{ id: "m1", name: "Lili Muster" }],
    loehne: { m1: { std: 15, "150 SA": 19 } },
    funktionsZusaetze: { "250": 1, "400": 2 },
  });

  it("le taux se COMPOSE : Grundlohn du MA + Zusatz du code", () => {
    expect(rateFor(sd, "m1", "250 BE"), "① Bahnerder : 15 + 1").toBe(16);
    expect(rateFor(sd, "m1", "400 ATWS B"), "② ATWS : 15 + 2").toBe(17);
    expect(rateFor(sd, "m1", "100 SI"), "③ sans Zusatz réglé : Grundlohn nu").toBe(15);
  });

  it("un taux EXPLICITE par MA & fonction reste prioritaire — il EST le total", () => {
    expect(rateFor(sd, "m1", "150 SA"), "19 saisi à la main, pas 15+x").toBe(19);
  });

  it("l'ancienne graphie touche le même Zusatz — le code fait foi", () => {
    expect(rateFor(sd, "m1", "ATWS-BED")).toBe(17);
  });

  it("une catégorie (Krank, UP…) ne touche JAMAIS un Zusatz", () => {
    // L'interdit du cahier : une heure de maladie payée « ATWS +2 € » serait
    // une erreur qu'aucun contrôle ne rattraperait.
    expect(rateFor(sd, "m1", "Krank"), "Krank : Grundlohn nu").toBe(15);
    expect(rateFor(sd, "m1", ""), "sans fonction : Grundlohn nu").toBe(15);
  });

  it("sans Grundlohn, un Zusatz seul ne paie personne", () => {
    const ohne = normSd({ mitarbeiter: [{ id: "m2", name: "Y" }],
      loehne: { m2: {} }, funktionsZusaetze: { "250": 1 } });
    expect(rateFor(ohne, "m2", "250 BE")).toBe(0);
  });

  it("…et la paie complète suit : 450 min à 16 €/h = 120 €", () => {
    const L = lohnVoll(sd, { name: "Lili Muster", funktion: "250 BE", von: "07:00", bis: "15:00", net: 450, status: "" },
      new Date(2026, 6, 15), null);
    expect(L.rate).toBe(16);
    expect(L.grund).toBeCloseTo(120, 5);
  });
});

describe("isSakraFn — détection fonction Sakra", () => {
  it("'150 SA', '175 SA W', 'SA-UV' → oui ; '300 SAS', '100 SI' → non", () => {
    expect(isSakraFn("150 SA")).toBe(true);
    expect(isSakraFn("175 SA W")).toBe(true);
    expect(isSakraFn("SA-UV")).toBe(true);
    expect(isSakraFn("300 SAS")).toBe(false);
    expect(isSakraFn("100 SI")).toBe(false);
  });
});

describe("normSd — valeurs par défaut des Stammdaten", () => {
  it("verbrauch 8, preis 2, urlaubTage 25, istToleranz 15, zielStunden 40", () => {
    const nd = normSd(null);
    expect([nd.verbrauch, nd.preis, nd.urlaubTage, nd.istToleranz, nd.zielStunden]).toEqual([8, 2, 25, 15, 40]);
    expect(nd.kunden).toEqual(expect.arrayContaining(["InfraGo", "DB Bahnbau", "Sonstige"]));
    expect(nd.zuschlaege.regeln).toHaveLength(4);
  });

  // AUDIT 08.08 — ce test exigeait l'inverse : « plus de 50 Mitarbeiter, dont
  // Dorian Hellmann », à partir de RIEN. C'était la constante
  // `MITARBEITER_STANDARD` qui les fabriquait — 64 personnes, 24 numéros de
  // portable et 22 adresses privées, livrés dans le bundle public. Elle est
  // partie ; la base est désormais la seule source. Le test encode donc la
  // décision nouvelle, il ne constate pas une régression.
  it("ne fabrique AUCUN Mitarbeiter à partir de rien", () => {
    expect(normSd(null).mitarbeiter).toEqual([]);
    expect(normSd({}).mitarbeiter).toEqual([]);
  });

  it("et rend intacts ceux de la base — sans réécrire tél. ni adresse", () => {
    const nd = normSd({ mitarbeiter: [{ id: "m1", name: "Dorian Hellmann", tel: "0000 111", start: "Neue Adresse 1" }] });
    expect(nd.mitarbeiter).toHaveLength(1);
    expect(nd.mitarbeiter[0]).toMatchObject({ tel: "0000 111", start: "Neue Adresse 1" });
  });
});

// ============================================================
//  Bloc 11 (mission 48) — le barème INDIVIDUEL de Lili :
//  « Grundlohn : 15 € ; SI : +0 ; SA : +1 ; ATWS B : +2 … Ce sont des
//  valeurs individuelles d'exemple. Ne les impose pas à tous. »
// ============================================================
describe("Bloc 11 — Grundlohn + Funktionszusatz INDIVIDUEL (Lili)", () => {
  const SD = normSd({
    mitarbeiter: [{ id: "lili", name: "Lili" }, { id: "tom", name: "Tom" }],
    funktionsZusaetze: { 150: 0.5, 400: 1 }, // Zusätze GLOBAUX (SA +0.5, ATWS B +1)
    loehne: {
      lili: { std: 15, zusaetze: { "100 SI": 0, "150": 1, "ATWS-BED": 2 } }, // graphies mixtes
      tom: { std: 14 }, // PAS de barème propre → global
    },
  });
  it("Lili : Grundlohn 15 + SES Zusätze (SA +1, ATWS B +2, SI +0)", () => {
    expect(rateFor(SD, "lili", "150 SA")).toBe(16);
    expect(rateFor(SD, "lili", "400 ATWS B")).toBe(17);
    expect(rateFor(SD, "lili", "100 SI"), "+0 explicite ≠ absent : bloque le global").toBe(15);
  });
  it("normSd re-cle le barème par CODE (graphies mixtes, ancienne écriture)", () => {
    expect(SD.loehne.lili.zusaetze).toEqual({ 100: 0, 150: 1, 400: 2 });
  });
  it("« Ne les impose pas à tous » : Tom sans barème → Zusatz GLOBAL", () => {
    expect(rateFor(SD, "tom", "150 SA")).toBe(14.5);
    expect(rateFor(SD, "tom", "400 ATWS B")).toBe(15);
    expect(rateFor(SD, "tom", "300 SAS"), "sans Zusatz global → Grundlohn nu").toBe(14);
  });
  it("un taux EXPLICITE garde la priorité sur tout", () => {
    const SD2 = normSd({ ...SD, loehne: { ...SD.loehne,
      lili: { ...SD.loehne.lili, "150 SA": 22 } } });
    expect(rateFor(SD2, "lili", "150 SA"), "l'explicite DIT le total").toBe(22);
  });
});
