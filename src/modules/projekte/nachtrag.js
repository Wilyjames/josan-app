// ============================================================
//  NACHTRAG-ERKENNUNG — Konzept Optimierung 08.08 §9.3, logique PURE.
//
//  « Heures supp., équipe en plus, prolongation, changement client,
//    matériel exceptionnel, véhicule en plus, Unterkunft en plus,
//    prestation non prévue. »
//
//  Le module ne facture rien : il REPÈRE ce qui a été fait au-delà du
//  convenu et le pose sur la table. Un Nachtrag non repéré est une
//  prestation offerte au client — c'est la fuite la plus discrète du
//  métier, parce qu'aucun chiffre rouge ne l'annonce.
//
//  Le circuit est strict : Entwurf → Prüfung → Eingereicht → décision GF
//  → Genehmigt/Abgelehnt. Et le point qui ne se négocie pas :
//  L'ERLÖS N'EXISTE QUE SI C'EST GENEHMIGT.
// ============================================================
import { clean, euro } from "../../lib/format.js";
// BUGS-947 · S185-5 : le jour de BERLIN d'un instant. `lib/dates.js` le rend
// déjà par Intl (jamais un décalage écrit à la main — l'heure d'été se
// déplace) ; ce fichier le recalculait en UTC et se trompait de jour entre
// 00:00 et 02:00 à Berlin.
import { berlinTag } from "../../lib/dates.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100; const de = (x) => String(R2(x)).replace(".", ","); // W3 · 27.10 : l'app parle allemand — « 335,6 h », pas « 335.6 h »
const norm = (s) => clean(s).toLowerCase();

export const NACHTRAG_ARTEN = ["mehrstunden", "mehr_personal", "verlaengerung",
  "kundenaenderung", "sondermaterial", "zusatzfahrzeug", "zusatzunterkunft",
  "nicht_geplante_leistung"];
export const NACHTRAG_WORT = {
  mehrstunden: "Mehrstunden", mehr_personal: "zusätzliches Personal",
  verlaengerung: "Verlängerung", kundenaenderung: "Kundenänderung",
  sondermaterial: "Sondermaterial", zusatzfahrzeug: "zusätzliches Fahrzeug",
  zusatzunterkunft: "zusätzliche Unterkunft",
  nicht_geplante_leistung: "nicht geplante Leistung",
};

export const NACHTRAG_REGELN_STANDARD = {
  stundenToleranz: 0.05,   // 5 % d'écart au plan : du bruit, pas un Nachtrag
  mindestBetragCt: 5000,   // 50 € : en dessous, le suivi coûte plus que le gain
};
export const nachtragRegelnMitStandard = (r) => ({ ...NACHTRAG_REGELN_STANDARD, ...(r || {}) });

/**
 * §9.3 — les huit détections. Chacune compare le RÉALISÉ au CONVENU ;
 * ce qui n'a pas de plan ne produit aucun soupçon.
 *  plan : { stunden, personen, bisDatum, fahrzeuge, unterkunftPlaetze,
 *           leistungen: [], material: [] }
 *  ist  : { stunden, personen, bisDatum, fahrzeuge, unterkunftPlaetze,
 *           leistungen: [], material: [{name, sonder?, kostenCt?}],
 *           kundenaenderungen: [{ text, datum, von }] }
 *  saetze : { stundeCt, personTagCt, fahrzeugTagCt, unterkunftNachtCt }
 */
export function nachtragErkennen({ plan = {}, ist = {}, saetze = {} } = {}, regeln = null) {
  const R = nachtragRegelnMitStandard(regeln);
  const funde = [];
  const F = (art, text, mengeText, betragCt, sicher) => funde.push({
    art, wort: NACHTRAG_WORT[art], text, menge: mengeText,
    betragCt: betragCt != null ? Math.round(betragCt) : null,
    // « sicher » = mesurable ; sinon c'est une piste à faire confirmer
    sicherheit: sicher ? "gemessen" : "hinweis" });

  // ① les heures au-delà du plan
  const pS = +plan.stunden || 0, iS = +ist.stunden || 0;
  if (pS > 0 && iS > pS * (1 + R.stundenToleranz)) {
    const mehr = R2(iS - pS);
    F("mehrstunden", `${de(iS)} h geleistet, ${de(pS)} h vereinbart`, `${de(mehr)} h`,
      saetze.stundeCt ? mehr * saetze.stundeCt : null, true);
  }

  // ② plus de monde que prévu
  const pP = +plan.personen || 0, iP = +ist.personen || 0;
  if (pP > 0 && iP > pP)
    F("mehr_personal", `${iP} Personen im Einsatz, ${pP} vereinbart`, `${iP - pP} Person(en)`,
      saetze.personTagCt ? (iP - pP) * saetze.personTagCt : null, true);

  // ③ le chantier a duré plus longtemps
  const pB = String(plan.bisDatum || "").slice(0, 10);
  const iB = String(ist.bisDatum || "").slice(0, 10);
  if (pB && iB && iB > pB) {
    const tage = Math.round((new Date(iB + "T12:00:00") - new Date(pB + "T12:00:00")) / 86400000);
    F("verlaengerung", `bis ${iB} statt ${pB}`, `${tage} Tag(e)`, null, true);
  }

  // ④ le client a changé quelque chose en cours de route
  for (const k of ist.kundenaenderungen || [])
    if (k && clean(k.text))
      F("kundenaenderung", clean(k.text)
        + (clean(k.von) ? ` (${clean(k.von)})` : ""), null, null, false);

  // ⑤ du matériel exceptionnel
  const sonder = (ist.material || []).filter((m) => m && m.sonder);
  if (sonder.length)
    F("sondermaterial", sonder.map((m) => clean(m.name)).join(", "),
      `${sonder.length} Position(en)`,
      sonder.reduce((s, m) => s + (+m.kostenCt || 0), 0) || null, true);

  // ⑥ un véhicule de plus
  const pF = +plan.fahrzeuge || 0, iF = +ist.fahrzeuge || 0;
  if (pF > 0 && iF > pF)
    F("zusatzfahrzeug", `${iF} Fahrzeuge eingesetzt, ${pF} geplant`, `${iF - pF} Fahrzeug(e)`,
      saetze.fahrzeugTagCt ? (iF - pF) * saetze.fahrzeugTagCt : null, true);

  // ⑦ des places d'hébergement en plus
  const pU = +plan.unterkunftPlaetze || 0, iU = +ist.unterkunftPlaetze || 0;
  if (pU > 0 && iU > pU)
    F("zusatzunterkunft", `${iU} Plätze belegt, ${pU} geplant`, `${iU - pU} Platz/Plätze`,
      saetze.unterkunftNachtCt ? (iU - pU) * saetze.unterkunftNachtCt : null, true);

  // ⑧ une prestation qui n'était pas au contrat
  const geplant = new Set((plan.leistungen || []).map(norm).filter(Boolean));
  const extra = (ist.leistungen || []).filter((l) => clean(l) && !geplant.has(norm(l)));
  if (extra.length && geplant.size > 0)
    F("nicht_geplante_leistung", extra.join(", "), `${extra.length} Leistung(en)`, null, false);

  const summeCt = funde.reduce((s, f) => s + (f.betragCt || 0), 0);
  return {
    funde: funde.sort((a, b) => (b.betragCt || 0) - (a.betragCt || 0)),
    summeCt,
    lohntSich: summeCt >= R.mindestBetragCt,
    // ce qui n'a pas de montant n'est pas pour autant sans valeur : il
    // faut juste que quelqu'un le chiffre.
    ohneBetrag: funde.filter((f) => f.betragCt == null).map((f) => f.wort),
    text: funde.length
      ? `${funde.length} Hinweis(e) auf einen Nachtrag`
        + (summeCt ? `, mindestens ${euro(R2(summeCt / 100))}` : "")
      : "kein Nachtrag erkennbar",
  };
}

// ============================================================
//  §9.3 LE CIRCUIT — et l'Erlös qui n'existe qu'après le OUI
// ============================================================
// Le vocabulaire de statut est celui du module Projekte — il vit déjà dans
// les données et dans l'écran. Le concept n'en réclame pas un second : il
// réclame l'étape « Prüfung » qui manquait entre erfasst et eingereicht.
// Deux listes de statuts pour le même objet finissent toujours par diverger.
export const NACHTRAG_STATUS_WORT = {
  erfasst: "Erfasst", pruefung: "In Prüfung", eingereicht: "Eingereicht",
  genehmigt: "Genehmigt", abgelehnt: "Abgelehnt", abgerechnet: "Abgerechnet",
};
/** Le chemin autorisé : on ne soumet pas au client ce que personne n'a relu,
 *  et on ne facture pas ce que le client n'a pas accepté. */
export const NACHTRAG_UEBERGANG = {
  erfasst: ["pruefung"],
  pruefung: ["eingereicht", "erfasst"],
  eingereicht: ["genehmigt", "abgelehnt", "pruefung"],
  genehmigt: ["abgerechnet"],
  abgelehnt: ["pruefung"],   // un refus se retravaille, il ne s'efface pas
  abgerechnet: [],
};

// ============================================================
//  30.10.2026 · QCM K21.17 (Entscheid des Inhabers : « Numéro de facture
//  obligatoire, encaissement facultatif »).
//
//  CE QUI ETAIT MESURE (Cockpit-Test K4, Kapitel 21, FRAGE F21-1) : le
//  circuit ne connaissait QUE le pas « abgerechnet » — sans numéro de
//  facture, sans encaissement — et sonnait « abrechenbar » au LN-Management.
//  « Abgerechnet » affirmait donc qu'une facture existait, sans qu'aucune
//  trace ne dise LAQUELLE : le rapprochement Rechnung ↔ Baustelle, qui est
//  tout le travail du LN-Management, repartait d'une recherche à la main.
//  Et comme « abgerechnet » compte déjà dans l'Erlös (`nachtragErloesCt`),
//  une somme entrait au résultat sans sa pièce.
//
//  L'ENCAISSEMENT EST UN AUTRE FAIT, et il reste FACULTATIF : facturer n'est
//  pas être payé. Il s'écrit à part (`nachtragZahlung`), après coup, autant
//  de fois qu'il le faut — et son absence ne bloque rien.
// ============================================================
/** K21.17 — null = le pas « abgerechnet » est complet, sinon le refus.
 *  Une seule autorité : l'écran la lit avant le clic, la commande la
 *  rejoue, et la porte du dépôt la rejoue encore. */
export function nachtragAbrechnungFehler({ rechnungNr = "" } = {}) {
  if (!String(rechnungNr == null ? "" : rechnungNr).trim())
    return "Rechnungsnummer ist Pflicht (K21.17)";
  return null;
}

/** K21.17 — l'encaissement est facultatif, mais ce qui est ÉCRIT doit être
 *  vrai : un montant qui n'est pas un nombre et une date illisible ne
 *  s'écrivent pas « pour ne rien perdre », ils mentent au bilan. */
export function nachtragZahlungFehler({ betrag = null, datum = "" } = {}) {
  const b = betrag === "" || betrag == null ? null : Number(betrag);
  if (b == null || !Number.isFinite(b)) return "Zahlungsbetrag angeben";
  if (b <= 0) return "Ein Zahlungseingang ist größer als 0";
  const d = String(datum == null ? "" : datum).trim();
  if (!d) return "Datum des Zahlungseingangs angeben";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(new Date(d + "T00:00:00Z").getTime()))
    return "Bitte Datum wählen (JJJJ-MM-TT)";
  return null;
}

/** K21.17 — la somme ENCAISSÉE d'un Nachtrag, en centimes. Ce qui n'a pas
 *  été encaissé ne vaut pas zéro : la liste vide le dit (`zahlungen: []`),
 *  et le reste à encaisser se lit à côté du montant facturé. */
export function nachtragZahlungSummeCt(nachtrag) {
  const liste = (nachtrag && Array.isArray(nachtrag.zahlungen)) ? nachtrag.zahlungen : [];
  return liste.reduce((s, z) => s + Math.round((+(z && z.betrag) || 0) * 100), 0);
}

// ============================================================
//  30.10.2026 · QCM K21.13 (Entscheid des Inhabers : « Oui, pièce jointe et
//  lien missions/LN »).
//
//  CE QUI ETAIT MESURE (Cockpit-Test K4, Kapitel 21, ROT) : `nachtragErfassen`
//  acceptait `dateien` et personne ne les lui donnait — aucun écran, aucun
//  champ. Le Nachtrag ne portait donc NI pièce NI lien vers les Einsätze ou
//  les Leistungsnachweise qui le justifient. Et le document du client
//  affirmait pourtant, en toutes lettres, « dokumentiert Menge, Zeitraum und
//  Nachweis lückenlos » (Audit 25 #7) : une phrase vraie du logiciel,
//  fausse du dossier.
//
//  LE NACHWEIS EST DONC NOMMÉ ICI, en trois morceaux qui existent déjà dans
//  la maison : les pièces (`dateien`, la référence `file:<id>`, comme le
//  Leistungsnachweis et le Bericht), les Einsätze (`einsaetze`, des SID) et
//  les Leistungsnachweise (`lnIds`). Un seul des trois suffit à faire un
//  Nachweis ; aucun ne le fabrique à partir de rien.
// ============================================================
/** K21.13 — le Nachweis d'un Nachtrag, toujours dans la même forme.
 *  `{ dateien, einsaetze, lnIds, anzahl }`. */
export function nachtragNachweis(nachtrag) {
  const n = nachtrag || {};
  const liste = (v) => (Array.isArray(v) ? v : []);
  const sauber = (v) => liste(v).map((x) => String(x == null ? "" : x).trim()).filter(Boolean);
  const dateien = liste(n.dateien).filter((d) => d && (d.dateiId || d.name));
  const einsaetze = [...new Set(sauber(n.einsaetze))];
  const lnIds = [...new Set(sauber(n.lnIds))];
  return { dateien, einsaetze, lnIds, anzahl: dateien.length + einsaetze.length + lnIds.length };
}

/** K21.13 — ce Nachtrag porte-t-il un Nachweis ? La phrase du document du
 *  client ne se dit QUE si la réponse est oui (`export.js`). */
export function hatNachweis(nachtrag) {
  return nachtragNachweis(nachtrag).anzahl > 0;
}

/** null = le pas est permis, sinon le refus. */
export function nachtragUebergangFehler(von, nach, { istGf = false } = {}) {
  const bekannt = Object.keys(NACHTRAG_UEBERGANG);
  if (!bekannt.includes(von)) return "unbekannter Ausgangsstatus";
  if (!bekannt.includes(nach)) return "unbekannter Zielstatus";
  if (von === nach) return null;
  if (!(NACHTRAG_UEBERGANG[von] || []).includes(nach))
    return `von „${NACHTRAG_STATUS_WORT[von]}“ direkt nach „${NACHTRAG_STATUS_WORT[nach]}“ ist nicht vorgesehen`;
  if ((nach === "genehmigt" || nach === "abgelehnt") && !istGf)
    return "nur die Geschäftsführung entscheidet über einen Nachtrag";
  return null;
}

/**
 * §9.3 — « Erlös seulement si genehmigt ». La règle qui empêche une
 * prévision de se nourrir d'espoirs : tant que le client n'a pas dit oui,
 * le montant est une DEMANDE, pas une recette.
 */
/** Le montant d'un Nachtrag, en CENTIMES, quelle que soit sa forme.
 *
 *  n°114 (b) — un Nachtrag ENREGISTRÉ porte `betrag`, en euros. `betragCt`
 *  n'existe que sur les candidats détectés et sur les copies converties à la
 *  volée par l'écran (`{...n, betragCt: betrag*100}`, deux fois dans
 *  ProjekteBereich). Toute fonction qui lisait `betragCt` sur des Nachträge
 *  venant du stockage lisait donc **zéro** — silencieusement.
 *
 *  C'est ce qui a fait échouer ma première correction du n°114 : le cadre
 *  restait à 600 € en production alors que les bancs étaient verts, parce que
 *  mes fixtures portaient `betragCt` et la réalité non. Une troisième
 *  conversion à l'appel aurait marché ; la quatrième aurait été oubliée.
 *  On lit les deux formes ICI, une fois pour toutes.
 */
export function betragCtVon(nachtrag) {
  const n = nachtrag || {};
  if (n.betragCt != null && n.betragCt !== "") return Math.round(+n.betragCt || 0);
  return Math.round((+n.betrag || 0) * 100);
}

export function nachtragErloesCt(nachtrag) {
  const n = nachtrag || {};
  // « abgerechnet » est un genehmigt qui a été facturé : il compte aussi.
  return (n.status === "genehmigt" || n.status === "abgerechnet")
    ? betragCtVon(n) : 0;
}

/**
 * §9.4 FORECAST — « Budget, Ist, Restkosten, Offene Erlöse, Nachträge,
 * Prognose, marge finale probable ».
 *
 * La règle qui fait la différence entre une prévision et un vœu : les
 * Nachträge non accordés ne sont PAS de la recette. Ils apparaissent à
 * part, sous le nom de ce qu'ils sont — un espoir chiffré.
 *  { budgetCt, istKostenCt, restKostenCt, erloesGesichertCt,
 *    erloesOffenCt, nachtraege: [] }
 */
export function forecast({ budgetCt = 0, istKostenCt = 0, restKostenCt = 0,
  erloesGesichertCt = 0, erloesOffenCt = 0, nachtraege = [] } = {}) {
  const B = Math.round(+budgetCt || 0);
  const ist = Math.round(+istKostenCt || 0);
  const rest = Math.round(+restKostenCt || 0);
  const kostenGesamt = ist + rest;

  const nachtragGenehmigtCt = (nachtraege || []).reduce((s, n) => s + nachtragErloesCt(n), 0);
  const nachtragOffenCt = (nachtraege || [])
    .filter((n) => n && n.status !== "abgelehnt" && !nachtragErloesCt(n))
    .reduce((s, n) => s + betragCtVon(n), 0);   // n°114(b) : euros OU centimes

  // ce qui est ACQUIS, et rien d'autre
  const erloesSicherCt = Math.round(+erloesGesichertCt || 0) + nachtragGenehmigtCt;
  // ce qui est probable mais pas encore signé
  const erloesMoeglichCt = Math.round(+erloesOffenCt || 0) + nachtragOffenCt;

  const margeSicherCt = erloesSicherCt - kostenGesamt;
  const margeMoeglichCt = (erloesSicherCt + erloesMoeglichCt) - kostenGesamt;

  // n°114 — le CADRE d'aujourd'hui : la commande initiale plus tout ce que le
  // client a accordé depuis. `budgetCt` garde la commande d'origine, sans
  // quoi on ne saurait plus d'où vient le cadre ; le dépassement, lui, se
  // juge sur ce qui a vraiment été commandé.
  const rahmenCt = B + nachtragGenehmigtCt;

  return {
    budgetCt: B, rahmenCt, istKostenCt: ist, restKostenCt: rest, kostenGesamtCt: kostenGesamt,
    budgetRestCt: rahmenCt ? rahmenCt - kostenGesamt : null,
    budgetQuote: rahmenCt ? R2((kostenGesamt / rahmenCt) * 100) : null,
    ueberBudget: rahmenCt > 0 && kostenGesamt > rahmenCt,
    erloesSicherCt, erloesMoeglichCt,
    nachtragGenehmigtCt, nachtragOffenCt,
    margeSicherCt, margeMoeglichCt,
    // la phrase qui empêche de confondre les deux
    text: `${euro(R2(margeSicherCt / 100))} Marge gesichert`
      + (erloesMoeglichCt
        ? ` — bis ${euro(R2(margeMoeglichCt / 100))}, wenn ${euro(R2(erloesMoeglichCt / 100))} offene Erlöse kommen`
        : "")
      + (rahmenCt > 0 && kostenGesamt > rahmenCt
        ? ` · Budget um ${euro(R2((kostenGesamt - rahmenCt) / 100))} überschritten` : ""),
    hinweis: nachtragOffenCt
      ? `${euro(R2(nachtragOffenCt / 100))} Nachträge sind noch nicht genehmigt — sie zählen erst mit dem Ja des Kunden.`
      : "",
  };
}

/** La vue d'ensemble d'une Baustelle : ce qui est acquis, ce qui est
 *  encore en jeu, et ce qui dort en Entwurf depuis trop longtemps. */
export function nachtragUebersicht(nachtraege = [], { heute = new Date(), altAbTagen = 14 } = {}) {
  // BUGS-947 · S185-5 — L'ÂGE D'UN ENTWURF SE COMPTAIT EN JOURS UTC. `h` est
  // la borne « aujourd'hui » du compte des 14 jours ; `toISOString()` rend le
  // jour UTC, et entre 00:00 et 02:00 à Berlin c'est celui de la VEILLE. Le
  // dossier qui dort depuis quatorze jours n'était alors signalé que le
  // lendemain. Même autorité que le reste de la maison : le jour de Berlin.
  const h = heute instanceof Date ? berlinTag(heute)
    : String(heute).slice(0, 10);
  const bekannt = Object.keys(NACHTRAG_UEBERGANG);
  const zaehler = Object.fromEntries(bekannt.map((s) => [s, 0]));
  let genehmigtCt = 0, offenCt = 0;
  const liegenGeblieben = [];
  for (const n of nachtraege || []) {
    if (!n || !bekannt.includes(n.status)) continue;
    zaehler[n.status] += 1;
    const erloes = nachtragErloesCt(n);
    if (erloes) genehmigtCt += erloes;
    else if (n.status !== "abgelehnt") offenCt += betragCtVon(n);
    // Test final 10.08 · S-099 — LE OUI DU CLIENT NE SE FACTURAIT PAS TOUT SEUL.
    //
    // Ne dormaient officiellement que `erfasst` et `pruefung` — des brouillons.
    // Or le dossier qui coûte VRAIMENT de l'argent est celui que le client a
    // déjà accepté et que personne n'a facturé : `genehmigt`. La cloche du
    // `genehmigt` ne part qu'au Projektmanager, et rien ne la relaie vers qui
    // établit la facture ; sans cette ligne, un Nachtrag accordé pouvait rester
    // non facturé indéfiniment, sans qu'aucun écran ne s'en plaigne.
    //
    // Un `genehmigt` oublié pèse plus lourd qu'un brouillon oublié : il est
    // signalé DEUX FOIS plus tôt, et son texte dit ce qui est en jeu.
    const seit = String(n.updatedAt || n.createdAt || "").slice(0, 10);
    const wartend = ["erfasst", "pruefung", "genehmigt"].includes(n.status);
    if (seit && wartend) {
      const tage = Math.round((new Date(h + "T12:00:00") - new Date(seit + "T12:00:00")) / 86400000);
      const schwelle = n.status === "genehmigt" ? Math.max(1, Math.round(altAbTagen / 2)) : altAbTagen;
      if (tage >= schwelle)
        liegenGeblieben.push({ id: n.id, betragCt: betragCtVon(n), tage,
          status: n.status,
          text: n.status === "genehmigt"
            ? `Vom Kunden genehmigt, seit ${tage} Tagen nicht abgerechnet`
            : `${NACHTRAG_STATUS_WORT[n.status]} seit ${tage} Tagen` });
    }
  }
  return { ...zaehler, genehmigtCt, offenCt,
    liegenGeblieben: liegenGeblieben.sort((a, b) => b.tage - a.tage),
    text: `${euro(R2(genehmigtCt / 100))} genehmigt`
      + (offenCt ? `, ${euro(R2(offenCt / 100))} noch offen` : "")
      + (liegenGeblieben.length ? ` — ${liegenGeblieben.length} liegen seit über ${altAbTagen} Tagen` : "") };
}
