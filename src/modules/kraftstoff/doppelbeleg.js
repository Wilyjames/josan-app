// ============================================================
//  KRAFTSTOFF, 4e REGLE DE PROPRIETAIRE — RECONNAITRE UN DOPPELBELEG.
//
//  « l application doit avoir un systeme pour reconnaitre les doppelbeleg..
//  si un tankbeleg est doppel ca doit signaler » (22.10, 23 h 50).
//
//  LE CRITERE SORT DE CE QU'UN BELEG PORTE. Mesure : un ticket OCR porte
//  { betrag, datum, station, kraftstoff, menge, ticketNr, fahrzeug, waehrung }
//  ET `unsicher[]` — la liste de ce que l'OCR n'a PAS pu lire
//  (logic.js, `ocrFelderAusText`).
//
//  `unsicher` COMMANDE TOUT : DEUX INCONNUES NE FONT PAS UNE IDENTITE.
//  Mesure du piege, faite avant d'ecrire ceci : une premiere version qui
//  comparait `ticketNr === ticketNr` SANS consulter `unsicher` a fait rougir
//  la clause ⑥ — une valeur peut etre LA et l'OCR n'en pas repondre. Sans
//  cette garde, tous les Belege au numero illisible seraient doublons entre
//  eux. C'est la famille des clauses qui passent a vide, et elle se paie.
//
//  TROIS RANGS DE CERTITUDE, UN DE RESSEMBLANCE :
//    ① `datei`    un fichier commun  — c'est le MEME document
//    ② `ticket`   meme ticketNr + station — un numero de caisse est unique
//                 par station
//    ③ `einkauf`  meme datum + station + betrag + MENGE
//    ④ `aehnlich` meme maId + datum + betrag — « A VERIFIER », jamais certain
//
//  POURQUOI `menge` AU RANG ③. Proprietaire propose « meme Mitarbeiter + meme
//  vehicule + meme date + meme montant ». Deux pleins du meme montant le meme
//  jour ARRIVENT (un aller, un retour, deux vehicules). Les memes LITRES a la
//  meme station le meme jour, non : le prix au litre ferait diverger l'un des
//  deux. Le montant seul AVERTIT — « ca doit signaler », pas refuser.
//
//  LE `fahrzeug` NE FONDE AUCUN RANG. L'OCR le lit (KENNZEICHEN_RE), mais une
//  plaque lue sur un justificatif de carte carburant n'est pas celle du
//  vehicule conduit, et elle manque souvent. Elle habille le texte, pas le
//  verdict.
//
//  `maId` N'EST PAS ECRIT SUR UN BELEG (mesure : repository.js:713-755 ne
//  l'ecrit pas ; il ne sert qu'a la ligne de `bewegungen`). Le rang ④ ne
//  s'evalue donc QUE si l'appelant le fournit — sinon il ne s'evalue pas, au
//  lieu de s'apparier sur `undefined === undefined`, ce qui declarerait
//  doublons tous les Belege du meme jour au meme montant. Meme regle que
//  `unsicher`, appliquee a un champ absent du magasin.
//
//  COMPARAISON TICKET PAR TICKET, et non champ par champ a travers le Beleg :
//  « UNE page = UN ticket potentiel » (ocr.js l.86), un Beleg Multitank en
//  porte plusieurs, et une salade de champs pris sur des tickets differents
//  ne decrit aucun achat reel.
//
//  CE QUE CE FICHIER NE FAIT PAS : il ne supprime rien, ne bloque rien, et
//  n'ecrit nulle part. Il CONSTATE. Un vrai doublon se retire par un geste
//  explicite ; un faux doublon (deux pleins le meme jour) se garde AVEC son
//  motif. C'est la regle 15 de la maison — alerte, jamais blocage — et la
//  lecon S98 : une alerte que l'auteur du geste ne voit pas n'est pas une
//  alerte, donc le constat remonte AVEC le Beleg.
// ============================================================
import { clean, euro } from "../../lib/format.js";
import { berlinTag } from "../../lib/dates.js";   // BA-05 / K-05

export const DOPPEL_RANG = Object.freeze(["datei", "ticket", "einkauf", "aehnlich"]);
export const DOPPEL_SICHER = Object.freeze(["datei", "ticket", "einkauf"]);

/** Le fait qui regle chaque constat — ce que le banc relit. RELECTURE C
 *  (23.10) : ce texte sortait en francais brut a l ecran (title=), hors
 *  tt() — alors que `doppelSignal` prend deja `{tt}` pour exactement cela.
 *  Allemand = la clef (meme convention que i18n.auto.js), traduit au point
 *  d affichage, jamais ici (ce module ne connait pas tt). */
export const DOPPEL_GRUND = Object.freeze({
  datei: "eine gemeinsame Datei: es ist derselbe Beleg",
  ticket: "gleiche Ticketnummer an derselben Station",
  einkauf: "gleiches Datum, gleiche Station, gleicher Betrag und gleiche Liter",
  aehnlich: "gleicher Mitarbeiter oder gleiches Fahrzeug, gleiches Datum, gleicher Betrag — zu prüfen, zwei Tankfüllungen am selben Tag kommen vor",
});

const tickets = (b) => (b && Array.isArray(b.ocrTickets) ? b.ocrTickets : []);

/** UN CHAMP NE COMPTE QUE S'IL EST LU. Present ET absent de `unsicher` —
 *  l'OCR aide, il n'arbitre pas, et il dit lui-meme ce dont il ne repond
 *  pas. */
export function gelesen(ticket, feld) {
  const t = ticket || {};
  if (t[feld] == null || t[feld] === "") return false;
  return !(Array.isArray(t.unsicher) && t.unsicher.includes(feld));
}

const paarGleich = (x, y, feld) =>
  gelesen(x, feld) && gelesen(y, feld) && x[feld] === y[feld];

const dateienVon = (b) =>
  new Set((b && Array.isArray(b.dateien) ? b.dateien : []).filter(Boolean));

/** Le rang le plus sur qu'UNE paire de tickets justifie, ou `null`. */
function paarRang(x, y) {
  if (paarGleich(x, y, "ticketNr") && paarGleich(x, y, "station"))
    return { rang: "ticket", felder: ["ticketNr", "station"] };
  const vier = ["datum", "station", "betrag", "menge"];
  if (vier.every((f) => paarGleich(x, y, f)))
    return { rang: "einkauf", felder: vier };
  return null;
}

/** DEUX BELEGE SONT-ILS LE MEME ACHAT ? Rend le constat le PLUS SUR, ou
 *  `null`. Un Beleg ne se double jamais lui-meme. */
export function doppelBefund(a, b) {
  if (!a || !b) return null;
  if (a === b) return null;
  const ia = clean(a.id), ib = clean(b.id);
  if (ia && ib && ia === ib) return null;

  // ① le document lui-meme.
  const da = dateienVon(a), db = dateienVon(b);
  for (const f of da) {
    if (db.has(f))
      return { rang: "datei", sicher: true, felder: ["datei"],
        grund: DOPPEL_GRUND.datei, andere: b, datei: f };
  }

  // ② et ③ : ticket par ticket, le plus sur gagne.
  let best = null;
  for (const x of tickets(a)) {
    for (const y of tickets(b)) {
      const r = paarRang(x, y);
      if (!r) continue;
      if (!best || DOPPEL_RANG.indexOf(r.rang) < DOPPEL_RANG.indexOf(best.rang))
        best = { ...r, x, y };
    }
  }
  if (best)
    return { rang: best.rang, sicher: true, felder: best.felder,
      grund: DOPPEL_GRUND[best.rang], andere: b, ticket: best.y };

  // ④ LA RESSEMBLANCE — LE CAS QUE PROPRIETAIRE A NOMME, et il ne doit jamais se
  //    taire : « meme Mitarbeiter + meme vehicule + meme date + meme montant ».
  //
  //    QUI identifie le plein : le SALARIE quand l'appelant le joint, ou LE
  //    VEHICULE quand le ticket le porte. `maId` n'est pas ecrit sur un Beleg
  //    (repository.js:713-755) : s'en tenir a lui rendrait le cas de Proprietaire
  //    MUET des qu'un appelant ne le joint pas — un banc l'a montre en
  //    rougissant. Le vehicule, lui, EST sur le ticket (KENNZEICHEN_RE), et
  //    Proprietaire le nomme.
  //
  //    IL N'EN DEVIENT PAS UNE CERTITUDE POUR AUTANT : une plaque lue sur un
  //    justificatif de carte carburant n'est pas celle du vehicule conduit.
  //    Elle identifie assez pour DEMANDER DE VERIFIER, jamais pour conclure —
  //    et la date ET le montant restent exiges tous les deux.
  const ma = clean(a.maId), mb = clean(b.maId);
  const memeSalarie = !!(ma && mb && ma === mb);
  for (const x of tickets(a)) {
    for (const y of tickets(b)) {
      if (!paarGleich(x, y, "datum") || !paarGleich(x, y, "betrag")) continue;
      const memeAuto = paarGleich(x, y, "fahrzeug");
      if (!memeSalarie && !memeAuto) continue;
      const felder = [...(memeSalarie ? ["maId"] : []), ...(memeAuto ? ["fahrzeug"] : []),
        "datum", "betrag"];
      return { rang: "aehnlich", sicher: false, felder,
        grund: DOPPEL_GRUND.aehnlich, andere: b, ticket: y };
    }
  }
  return null;
}

/** Les constats contre une liste, LES PLUS SURS D'ABORD : ce qui est certain
 *  se lit avant ce qui est a verifier, pour qu'un ecran qui n'en montre qu'un
 *  montre le bon. */
export function doppelBelege(beleg, andere = []) {
  const out = [];
  for (const x of andere || []) {
    const b = doppelBefund(beleg, x);
    if (b) out.push(b);
  }
  return out.sort((p, q) => DOPPEL_RANG.indexOf(p.rang) - DOPPEL_RANG.indexOf(q.rang));
}

/** La date DU TICKET, pas celle du depot : « meme Beleg que celui du 04.11 »
 *  parle de l'achat. Le depot ne sert que si le ticket n'a pas de date lue. */
const tagDesTickets = (befund) => {
  const t = befund && befund.ticket;
  if (t && gelesen(t, "datum")) return clean(t.datum).slice(0, 10);
  const o = (befund && befund.andere) || {};
  for (const x of tickets(o)) if (gelesen(x, "datum")) return clean(x.datum).slice(0, 10);
  { const s = clean(o.createdAt); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) ? (berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z") || "") : s.slice(0, 10); }   // M3 c3ox (29.11) : le JOUR DE BERLIN du dépôt (sans fuseau : UTC), comme datumDe l.304 (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00 — « Doppel: 28.11 » pour un dépôt du 29.11 à 00:30)
};

const tagKurz = (iso) => {
  const s = clean(iso).slice(0, 10);
  return s.length === 10 ? `${s.slice(8, 10)}.${s.slice(5, 7)}` : "";
};

const betragDesTickets = (befund) => {
  const t = befund && befund.ticket;
  if (t && gelesen(t, "betrag")) return +t.betrag;
  const o = (befund && befund.andere) || {};
  for (const x of tickets(o)) if (gelesen(x, "betrag")) return +x.betrag;
  return o.belegBetrag == null ? null : +o.belegBetrag;
};

/** LE SIGNAL : il avertit, il marque, il NOMME l'autre Beleg par son instant
 *  et son montant (« Doppel : meme Beleg que celui du 04.11, 62,40 EUR »,
 *  le libelle de l'ordre). `blockiert` est toujours `false` et le dit : une
 *  certitude non plus n'interdit pas la saisie — elle la marque. */
export function doppelSignal(befund, { tt = (x) => x } = {}) {
  if (!befund) return null;
  const tag = tagKurz(tagDesTickets(befund));
  const betrag = betragDesTickets(befund);
  const quoi = [tag, betrag == null ? null : euro(betrag)].filter(Boolean).join(", ");
  const sicher = !!befund.sicher;
  return {
    rang: befund.rang,
    sicher,
    blockiert: false,
    prioritaet: sicher ? "warnung" : "hinweis",
    titel: sicher ? tt("Doppelter Tankbeleg") : tt("Möglicher Doppelbeleg"),
    grund: tt(befund.grund || DOPPEL_GRUND[befund.rang] || ""),
    text: `${sicher ? tt("Doppel") : tt("Zu prüfen")}: ${quoi}`,
    ref: clean(befund.andere && befund.andere.id) || null,
  };
}

// ============================================================
//  27.10.2026 — ORDRE DU INHABER (Release 3.2) : « Dans le Kraftstoff il
//  doit y avoir un contrôle de Doppel-Tankbeleg… on ne doit pas envoyer un
//  même Tankbeleg deux fois. »
//
//  Ce qui précède CONSTATE (règle 15 : alerte, jamais blocage) et le reste
//  pour l'écran du Leitstand. L'ordre du 27.10 ajoute une PORTE : à
//  l'envoi — app du salarié, Postfach (Dispo / LN), Nachreichen — un Beleg
//  CERTAINEMENT déjà là est refusé, et seul un geste nommé
//  (`kraftstoff.doppelbeleg_freigeben`, avec motif) laisse passer un vrai
//  second Beleg. La même règle est tenue côté serveur (migration
//  20261027120000).
//
//  CE QUI FONDE « LE MÊME » — seulement le certain, jamais le ressemblant :
//    ① `datei`    la même empreinte sha256 du fichier (`dateienSha256`), ou
//                 le même fichier — c'est le MÊME document ;
//    ② `ticket`   même numéro de caisse à la même station (lus tous deux) ;
//    ③ `einkauf`  même jour, même station, même montant, mêmes litres — les
//                 montants et les litres à la tolérance d'arrondi de l'OCR
//                 près (`DOPPEL_TOLERANZ`), et si l'heure se lit des deux
//                 côtés, la même heure ;
//    ④ `kmstand`  même relevé de compteur saisi et même montant — un
//                 compteur ne repasse pas deux fois par le même chiffre.
//  Le rang « aehnlich » (même jour, même montant) reste une alerte : deux
//  pleins du même montant le même jour ARRIVENT.
// ============================================================
export const DOPPEL_TOLERANZ = 0.01;
export const DOPPEL_SPERR_GRUND = Object.freeze({
  datei: "gleiche Datei",
  ticket: "gleiche Ticketnummer an derselben Tankstelle",
  einkauf: "gleicher Tag, gleiche Tankstelle, gleicher Betrag und gleiche Liter",
  kmstand: "gleicher Kilometerstand und gleicher Betrag",
});

const nahe = (a, b, tol) => Number.isFinite(+a) && Number.isFinite(+b) && Math.abs(+a - +b) <= tol + 1e-9;
const wortGleich = (x, y, feld) => gelesen(x, feld) && gelesen(y, feld)
  && clean(String(x[feld])).toUpperCase() === clean(String(y[feld])).toUpperCase();
const zahlNahe = (x, y, feld, tol) => gelesen(x, feld) && gelesen(y, feld) && nahe(x[feld], y[feld], tol);

/** Les empreintes d'un Beleg (sha256 hex de chaque fichier), sans vide. */
export const belegShas = (b) => new Set((b && Array.isArray(b.dateienSha256) ? b.dateienSha256 : [])
  .map((x) => clean(x).toLowerCase()).filter(Boolean));

const belegDateien = (b) => new Set([...(b && Array.isArray(b.dateien) ? b.dateien : []), b && b.dateiId]
  .map((x) => clean(x)).filter(Boolean));

function ticketPaarSperre(x, y, tol) {
  if (wortGleich(x, y, "ticketNr") && wortGleich(x, y, "station")) return "ticket";
  if (wortGleich(x, y, "datum") && wortGleich(x, y, "station")
      && zahlNahe(x, y, "betrag", tol) && zahlNahe(x, y, "menge", tol)) {
    if (gelesen(x, "uhrzeit") && gelesen(y, "uhrzeit") && clean(x.uhrzeit) !== clean(y.uhrzeit)) return null;
    return "einkauf";
  }
  return null;
}

/** LE BELEG `kandidat` EST-IL CERTAINEMENT UN BELEG DÉJÀ ENVOYÉ ? Rend le
 *  constat le plus sûr contre `andere` (`{ rang, grund, andere }`), ou `null`.
 *  Ne compte pas : le Beleg lui-même, un Beleg au Papierkorb, une case
 *  « fehlt » (rien n'y est envoyé). */
export function einreichDoppel(kandidat, andere = [], { toleranz = DOPPEL_TOLERANZ } = {}) {
  if (!kandidat) return null;
  const shaK = belegShas(kandidat);
  const dateienK = belegDateien(kandidat);
  const tk = tickets(kandidat);
  const kmK = kandidat.kmStand == null || kandidat.kmStand === "" ? null : +kandidat.kmStand;
  let best = null;
  const nimm = (rang, b) => {
    if (!best || DOPPEL_SPERR_RANG.indexOf(rang) < DOPPEL_SPERR_RANG.indexOf(best.rang))
      best = { rang, grund: DOPPEL_SPERR_GRUND[rang], andere: b };
  };
  for (const b of andere || []) {
    if (!b || b === kandidat || b.geloescht || b.status === "fehlt") continue;
    if (clean(b.id) && clean(b.id) === clean(kandidat.id)) continue;
    if ([...belegShas(b)].some((h) => shaK.has(h)) || [...belegDateien(b)].some((d) => dateienK.has(d))) { nimm("datei", b); continue; }
    for (const x of tk) for (const y of tickets(b)) { const r = ticketPaarSperre(x, y, toleranz); if (r) nimm(r, b); }
    if (kmK != null && Number.isFinite(kmK) && b.kmStand != null && b.kmStand !== "" && +b.kmStand === kmK
        && nahe(kandidat.belegBetrag, b.belegBetrag, toleranz)) nimm("kmstand", b);
  }
  return best;
}
export const DOPPEL_SPERR_RANG = Object.freeze(["datei", "ticket", "einkauf", "kmstand"]);

const datumDe = (iso) => {
  // BA-05 / K-05 (M2.audit-flotte) : un instant se dit au jour de Berlin, jamais coupé en UTC.
  const roh = clean(iso);
  const s = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(roh) ? (berlinTag(roh) || roh.slice(0, 10)) : roh.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "";
};

/** La phrase du refus — en allemand, la clef de traduction (`tt` à l'écran) :
 *  « Dieser Tankbeleg wurde bereits am 04.11.2026 von Anna Muster eingereicht
 *  (gleiche Datei). » `wer` et `am` sont lus par l'appelant, qui connaît le
 *  magasin ; ce module n'y touche pas. */
export function doppelSperrText(befund, { wer = "", am = "" } = {}) {
  if (!befund) return "";
  const d = datumDe(am || (befund.andere && befund.andere.createdAt));
  return `Dieser Tankbeleg wurde bereits${d ? " am " + d : ""}${clean(wer) ? " von " + clean(wer) : ""} eingereicht`
    + ` (${befund.grund || DOPPEL_SPERR_GRUND[befund.rang] || ""}).`
    + " Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei.";
}

