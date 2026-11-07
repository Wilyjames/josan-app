// ============================================================
//  LAUF 4 · LE RÉSOLVEUR DES GABARITS D'ENTRÉE (05.11.2026, lot S2)
// ------------------------------------------------------------
//  CE QUE CE MODULE RÉSOUT. Les fiches de contrôle (`kontrollen.mjs`) écrivent
//  dans les champs d'identifiant des TEXTES qui décrivent la donnée au lieu de
//  la porter : « {anfrageId} », « {Lohnabzug de Camille Perrin (m03), …, 50 €,
//  proposé le 28.11} », « <id de la tâche « Keine kritische Schicht
//  unbestätigt » (Einsatzleitung)> », « {clientRequestId2} ». Personne ne tape
//  un identifiant à l'écran : on clique la carte. Ce module lit le monde du
//  jour PAR LES PORTES DE LECTURE DU MODULE (celles que l'écran lit :
//  `kraftstoffRepository.leitstand()`, `koordinationRepository.uebersicht(
//  session)`, `bueroRepository.alle()`…) et remplace le gabarit par l'id réel.
//
//  LA RÈGLE DE CHOIX, ET ELLE NE DEVINE PAS :
//    1. les candidats sont ceux de la collection que le CHAMP nomme, dans
//       l'état où l'écran offre le bouton de la porte (une Anfrage
//       « eingereicht » pour Annehmen, un Lohnabzug « bestaetigt » pour
//       Stornieren — la garde même de la porte, citée à sa ligne) ;
//    2. chaque critère que le gabarit NOMME filtre (un homme, un chantier, un
//       montant, un numéro d'Anfrage, une date, un titre entre « », le
//       Papierkorb) ; un critère nommé qui ne peut pas être lu sur le
//       candidat n'est pas ignoré : le candidat ne répond pas ;
//    3. reste un seul candidat → c'est lui. Plusieurs → LE PLUS RÉCENT, mais
//       seulement si son horodatage est unique ; sinon refus nommé
//       (« ambigu »). Aucun → refus nommé du MONDE (la lecture ne rend pas ce
//       que le gabarit décrit), avec le compte de ce que la lecture rendait.
//
//  LE MODULE NE CONNAÎT PAS LE BANC : il reçoit le nom de la porte, le champ,
//  la phrase, l'entrée et la session ; l'écran s'en servira de même.
//
//  RENDU : `undefined` quand la forme n'est pas de son ressort (le résolveur
//  général du banc reprend), `{ id, wahl }` quand il a choisi, `{ monde }`
//  quand le monde ne porte pas l'objet décrit, `{ refus }` quand le gabarit
//  est ambigu ou ne peut pas être lu.
// ============================================================
import { kraftstoffRepository, FUELREQ_KEY } from "../../../src/modules/kraftstoff/repository.js";
import { sGet } from "../../../src/lib/storage.js";
import { istGenehmigt } from "../../../src/modules/kraftstoff/logic.js";
import { lohnKlaerungRepository, LOHN_KLAERUNG_STATUS } from "../../../src/modules/lohn/klaerung.js";
import { zeitbefundRepository } from "../../../src/modules/zeitbefund/repository.js";
import { ABRECHNUNG_ART } from "../../../src/modules/zeitbefund/abrechnung.js";
import { koordinationRepository } from "../../../src/modules/koordination/repository.js";
import { bueroRepository } from "../../../src/modules/lohn/buero.js";
import { anschlaegeRepository } from "../../../src/modules/anschlaege/repository.js";
import { fuhrparkRepository } from "../../../src/modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../../../src/modules/verwaltung/repository.js";
import { materialRepository } from "../../../src/modules/material/repository.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository, fgProblemRepository } from "../../../src/modules/fahrgemeinschaft/repository.js";
import { unterkunftRepository, unterkunftZuordnungRepository, unterkunftVertragRepository } from "../../../src/modules/unterkunft/repository.js";
import { baustelleName, maVon, DATENSATZ } from "../../../src/__tests__/vt2609/welt/welt.js";

// ------------------------------------------------------------
//  ① LA FORME
// ------------------------------------------------------------
const HUELLE = /^\s*([<{])([^>}]{3,})[>}]\s*$/;

/** « {anfrageId} », « {clientRequestId2} » : le gabarit qui ne porte QUE le
 *  nom d'un champ (et parfois un rang). */
const PLATZHALTER = /^\{\s*([a-z][A-Za-z]*?)(\d*)\s*\}$/;

const istoTag = (j, t, m) => `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`;

/** Lit un gabarit. Rend null quand la valeur n'en est pas un. */
export function gabaritLesen(phrase, { jahr = "2026" } = {}) {
  if (typeof phrase !== "string") return null;
  const h = phrase.match(HUELLE);
  if (!h) return null;
  const roh = phrase.trim();
  const p = roh.match(PLATZHALTER);
  if (p) return { roh, art: "platzhalter", feld: p[1], rang: p[2] ? Number(p[2]) : 1, kriterien: {} };
  const text = h[2];
  const k = {};
  // Les hommes nommés : « (m03) », « m05 », « M03 ».
  const mas = [...text.matchAll(/\b[mM](\d{2})\b/g)].map((m) => `m${m[1]}`);
  if (mas.length) k.maIds = [...new Set(mas)];
  const b = text.match(/\bB(\d{2})\b/); if (b) k.baustelle = `B${b[1]}`;
  const g = text.match(/(\d[\d.,]*)\s*€/); if (g) k.betrag = Number(g[1].replace(/\./g, "").replace(",", "."));
  const nr = text.match(/\bAnfrage\s+nr\s*(\d+)/i); if (nr) k.anfrageNr = nr[1];
  const titel = text.match(/«\s*([^»]{3,80}?)\s*»/); if (titel) k.titel = titel[1];
  // Le jour : « 2026-11-29 », ou « 26.11 » (l'année du cahier).
  const iso = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const de = text.match(/\b(\d{1,2})\.(\d{1,2})\.?(?!\d)/);
  if (iso) k.datum = iso[1]; else if (de) k.datum = istoTag(jahr, de[1], de[2]);
  if (/papierkorb|jet[ée]e?\b|archiv|retir[ée]|gelöscht|supprim/i.test(text)) k.papierkorb = true;
  // « 4 × VT2609 Warnmittel → … » : la quantité et l'article d'une ligne de
  // Journal Material.
  const mx = text.match(/(\d+)\s*×\s*([^→,]+?)\s*(?:→|,|$)/); if (mx) { k.menge = Number(mx[1]); k.artikel = mx[2].trim(); }
  const st = text.match(/\b(Bestätigt|Geplant|Abgesagt|Durchgeführt|Abgelehnt)\b/); if (st) k.status = st[1];
  const fz = text.match(/\bvt2609-fz-\d+\b/i); if (fz) k.fahrzeug = fz[0].toLowerCase();
  const uk = text.match(/\bvt2609-uk-\d+\b/i); if (uk) k.haus = uk[0].toLowerCase();
  // Ce que l'auteur dit de la façon dont l'objet est NÉ : « rendu par X »,
  // « posée par », « créée par ». Ce n'est pas un filtre — c'est ce qui
  // autorise « le plus récent » quand plusieurs répondent.
  if (/\b(rendu|rendue|pos[ée]e?|cr[ée]{2}e?|jet[ée]e?|reconnu)\s+(par|le)\b/i.test(text)) k.geboren = true;
  const art = (text.match(/^\s*(Lohnabzug|Belegverlust|Tankbeleg fehlt|Tankbeleg|transaction|Anfrage)\b/) || [])[1];
  return { roh, art: art ? art.toLowerCase() : "prosa", text, kriterien: k };
}

// ------------------------------------------------------------
//  ② LE CHOIX
// ------------------------------------------------------------
const tagVon = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
const ZEIT_FELDER = ["createdAt", "ts", "zugeordnetAm", "erstelltAm", "angelegtAm", "vorgeschlagenAm", "erfasstAm", "gesendetAm", "deletedAt", "geloeschtAm", "datum"];
const zeitVon = (x) => { for (const f of ZEIT_FELDER) if (x && typeof x[f] === "string" && x[f]) return x[f]; return null; };

/** Applique les critères nommés. Un critère nommé que le candidat ne sait
 *  pas porter l'écarte : on ne devine pas. `lesen` dit, par critère, où le
 *  lire sur le candidat. */
function erfuellt(x, k, lesen) {
  if (k.maIds && k.maIds.length) {
    const ids = (lesen.maIds ? lesen.maIds(x) : [x.maId, x.mitarbeiterId]).filter(Boolean).map((v) => String(v).toLowerCase());
    if (!k.maIds.every((m) => ids.includes(m))) return false;
  }
  if (k.baustelle) {
    const v = lesen.baustelle ? lesen.baustelle(x) : (x.baustelle || null);
    const code = (s) => (String(baustelleName(s || "") || s || "").match(/\bB\d{2}\b/) || [null])[0];
    if (!v || code(v) !== k.baustelle) return false;
  }
  if (k.betrag != null) {
    // Un montant peut avoir une HISTOIRE (une Freigabe corrigée garde son
    // montant d'origine dans `revisionen`) : la lecture rend la liste des
    // montants que la carte a portés, et le gabarit en nomme un.
    const v = [].concat(lesen.betrag ? lesen.betrag(x) : x.betrag).filter((n) => typeof n === "number");
    if (!v.some((n) => Math.round(n * 100) === Math.round(k.betrag * 100))) return false;
  }
  // Quantité, article, statut : des critères de FORME (une ligne de Journal,
  // une Fahrgemeinschaft) ; seule la source qui sait les lire les juge.
  if (k.menge != null && lesen.menge) {
    const v = lesen.menge(x);
    if (Number(v) !== k.menge) return false;
  }
  if (k.artikel && lesen.artikel) {
    const v = lesen.artikel(x);
    if (!v || String(v).trim().toLowerCase() !== k.artikel.toLowerCase()) return false;
  }
  if (k.fahrzeug && lesen.fahrzeug) {
    if (String(lesen.fahrzeug(x) || "").toLowerCase() !== k.fahrzeug) return false;
  }
  if (k.status && lesen.status) {
    const v = lesen.status(x);
    if (String(v || "").toLowerCase() !== k.status.toLowerCase()) return false;
  }
  if (k.anfrageNr) {
    const v = lesen.anfrageNr ? lesen.anfrageNr(x) : null;
    if (v !== k.anfrageNr) return false;
  }
  if (k.titel) {
    // Le titre nommé, ou son DÉBUT : la carte « LN abgelehnt: VT2609-B04
    // Saarbrücken · 2026-11-26 » se nomme « LN abgelehnt: VT2609-B04 ». Jamais
    // un morceau du milieu.
    const v = lesen.titel ? lesen.titel(x) : (x.titel || x.name || x.bezeichnung);
    const t = String(v || "").trim().toLowerCase(); const n = k.titel.trim().toLowerCase();
    if (!v || !(t === n || t.startsWith(n))) return false;
  }
  if (k.datum && lesen.datum) {
    const tage = lesen.datum(x).map(tagVon).filter(Boolean);
    if (!tage.includes(k.datum)) return false;
  }
  return true;
}

/** Choisit UN candidat, ou dit pourquoi il ne le peut pas. */
//  `reihenfolge` : les candidats sont dans l'ORDRE D'INSCRIPTION d'un seul
//  magasin (un tableau auquel la porte ajoute en fin). Quand AUCUN ne porte
//  d'horodatage, cet ordre dit lequel est le plus récent — c'est le dernier
//  posé. Une liste recomposée (plusieurs maisons, plusieurs tiroirs) n'a pas
//  cet ordre : elle passe `reihenfolge: false`.
export function eindeutigWaehlen(kandidaten, { was, darfJuengster = true, reihenfolge = true } = {}) {
  if (!kandidaten.length) return { leer: true };
  if (kandidaten.length === 1) return { satz: kandidaten[0], wahl: `le seul ${was} qui répond` };
  if (!darfJuengster) return { refus: `le gabarit ne désigne aucun ${was} unique : ${kandidaten.length} répondent, et rien ne dit lequel` };
  const z = kandidaten.map((x) => ({ x, t: zeitVon(x) }));
  if (reihenfolge && z.every((e) => !e.t))
    return { satz: kandidaten[kandidaten.length - 1], wahl: `le dernier inscrit au magasin des ${kandidaten.length} ${was}s qui répondent (aucun ne porte d'horodatage : l'ordre d'inscription le dit)` };
  if (z.some((e) => !e.t)) return { refus: `le gabarit ne désigne aucun ${was} unique : ${kandidaten.length} répondent, et l'un d'eux ne porte aucun horodatage` };
  z.sort((a, b) => a.t.localeCompare(b.t));
  const [vor, letzt] = z.slice(-2);
  if (vor.t === letzt.t) return { refus: `le gabarit ne désigne aucun ${was} unique : ${kandidaten.length} répondent, et les deux plus récents portent le même horodatage (${letzt.t})` };
  return { satz: letzt.x, wahl: `le plus récent des ${kandidaten.length} ${was}s qui répondent` };
}

// ------------------------------------------------------------
//  ③ LES SOURCES : ce que l'écran lit, par module
// ------------------------------------------------------------
/** Les montants qu'une Anfrage a portés : libéré aujourd'hui, libéré avant
 *  une correction (`revisionen[].betragAlt`, kraftstoff/repository.js:1687),
 *  et, tant qu'elle n'est pas libérée, le montant demandé. */
function betraegeDerAnfrage(a) {
  if (!a) return [];
  const frei = [a.betragFreigegeben, ...(a.revisionen || []).map((r) => r && r.betragAlt)].filter((n) => typeof n === "number");
  return frei.length ? frei : [a.betragVorschlag];
}

async function kraftstoffWelt() {
  const L = await kraftstoffRepository.leitstand();
  const anfragen = L.anfragen || [];
  const nrVon = (a) => (a ? (String(a.nr ?? "") || (String(a.grund || a.bezeichnung || "").match(/Anfrage\s+(\d+)(?!\d)/) || [])[1] || null) : null);
  const anfrageVonTx = new Map(anfragen.filter((a) => a.transaktion).map((a) => [a.transaktion.id, a]));
  const transaktionen = anfragen.filter((a) => a.transaktion).map((a) => ({ ...a.transaktion, _anfrage: a }));
  const belege = [
    ...anfragen.filter((a) => a.beleg).map((a) => ({ ...a.beleg, _anfrage: a })),
    ...(L.tankbelegPapierkorb || []).map((b) => ({ ...b, _anfrage: anfrageVonTx.get(b.transaktionId) || null })),
  ];
  // Les Tankbelege DIRECTS (Postfach) ne pendent à aucune Anfrage : le
  // Leitstand ne les montre qu'au Papierkorb. La porte de lecture de l'écran
  // Postfach (`tankbelegeLeitstand`) les lit dans le même magasin ; le
  // Leitstand ne les rend pas vivants, et on ne les invente pas.
  // L'écran Baustellen-Postfach lit le magasin lui-même (`sGet(FUELREQ_KEY)`,
  // ln/hooks.js:145) : c'est là que vivent les Tankbelege DIRECTS.
  const roh = (await sGet(FUELREQ_KEY, null)) || {};
  const schon = new Set(belege.map((b) => b.id));
  for (const b of Array.isArray(roh.belege) ? roh.belege : []) if (b && b.direkt && !schon.has(b.id)) belege.push({ ...b, _anfrage: null });
  const versuche = await kraftstoffRepository.doppelVersuche();
  const parAnfrage = (f) => (x) => f(x._anfrage || null);
  return {
    anfragen, transaktionen, belege, versuche: Array.isArray(versuche) ? versuche : [],
    bewegungen: L.bewegungen || [], rueckzahlungen: L.rueckzahlungen || [],
    lohnabzuege: L.lohnabzuege || [], belegverluste: L.belegverluste || [],
    lesenAnfrage: {
      maIds: (a) => [a.maId], baustelle: (a) => (a.schicht && a.schicht.baustelle) || (a.schichtInfo && a.schichtInfo.baustelle) || a.ecranBaustelle,
      betrag: (a) => betraegeDerAnfrage(a), anfrageNr: nrVon,
      datum: (a) => [a.createdAt, a.bearbeitetAm, a.transaktion && a.transaktion.gesendetAm],
    },
    lesenUeberAnfrage: {
      maIds: parAnfrage((a) => (a ? [a.maId] : [])), baustelle: parAnfrage((a) => (a ? ((a.schicht && a.schicht.baustelle) || (a.schichtInfo && a.schichtInfo.baustelle) || a.ecranBaustelle) : null)),
      betrag: parAnfrage((a) => betraegeDerAnfrage(a)),
      anfrageNr: parAnfrage(nrVon), datum: (x) => [x.createdAt, x.gesendetAm, x._anfrage && x._anfrage.transaktion && x._anfrage.transaktion.gesendetAm],
    },
    anfrageVonTx,
  };
}

// L'état où l'écran offre le bouton de la porte : la garde de la porte, à sa
// ligne. Une porte absente de cette table ne filtre pas l'état.
const KS = "src/modules/kraftstoff/repository.js";
const KRAFTSTOFF = {
  anfrageId: {
    sammlung: "anfragen", was: "Anfrage", lesen: "lesenAnfrage",
    zustand: {
      annehmen: [(a) => a.status === "eingereicht", `${KS} (annehmen : « Anfrage bereits bearbeitet »)`],
      ablehnen: [(a) => a.status === "eingereicht", `${KS}:1532`],
      anfrageWiederOeffnen: [(a) => a.status === "abgelehnt", `${KS}:1599`],
      freigabeKorrigieren: [(a) => a.status === "angenommen", `${KS} (freigabeKorrigieren)`],
      // 07.11.2026 (M4, INS-RESOLVEUR-RUECKZAHLUNG-GENEHMIGT) — l'écran offre
      //  « Rückzahlung anfordern » dès que l'argent est parti (`istGenehmigt`,
      //  kraftstoff/logic.js rueckzahlungsFaelle), pas au seul « angenommen » :
      //  l'Anfrage nr 5 de M09 est « beleg_erhalten » au 28.11.
      //  Et, comme `rueckzahlungsFaelle` (`schon`), pas une demande qui porte déjà
      //  une Rückzahlung non stornée — la porte la refuserait (« bereits
      //  angefordert »). La condition `schichtId` + motif du plan de l'écran
      //  n'est PAS reprise : la porte ne l'exige pas, et le monde du banc n'a de
      //  schichtId sur aucune Anfrage (un défaut du monde, nommé à part).
      rueckzahlungAnfordern: [(a, W) => istGenehmigt(a.status) && !((W && W.rueckzahlungen) || []).some((r) => r.anfrageId === a.id && r.status !== "storniert"),
        "src/modules/kraftstoff/logic.js (rueckzahlungsFaelle : istGenehmigt, sans Rückzahlung non stornée)"],
    },
  },
  transaktionId: {
    sammlung: "transaktionen", was: "transaction", lesen: "lesenUeberAnfrage",
    zustand: {
      belegverlustErfassen: [(t) => t._anfrage && t._anfrage.beleg && t._anfrage.beleg.status === "fehlt", "écran Leitstand › Belege, carte « FREIGEGEBEN, BELEG FEHLT »"],
      belegEinreichen: [(t) => t._anfrage && t._anfrage.beleg && t._anfrage.beleg.status === "fehlt", "écran Mitarbeiter › Tankbeleg, carte « Beleg fehlt »"],
      belegErgaenzen: [(t) => t._anfrage && t._anfrage.beleg && t._anfrage.beleg.status !== "fehlt", `${KS}:1362 (« Kein Beleg zu dieser Transaktion »)`],
      vorschussFehlend: [(t) => +t.betrag > 0, `${KS}:1501`],
    },
  },
  belegId: {
    sammlung: "belege", was: "Tankbeleg", lesen: "lesenUeberAnfrage",
    zustand: {
      pruefungWiederOeffnen: [(b) => b.status === "geprueft" && !b.geloescht, `${KS}:2059`],
      belegPruefen: [(b) => b.status === "eingereicht" && !b.geloescht, `${KS} (belegPruefen)`],
      erinnern: [(b) => b.status === "fehlt" && !b.geloescht, `${KS}:2298`],
      tankbelegDirektLoeschen: [(b) => b.direkt && !b.geloescht, `${KS}:929`],
      tankbelegWiederherstellen: [(b) => !!b.geloescht, `${KS}:1012`],
    },
  },
  bewegungId: {
    sammlung: "bewegungen", was: "Buchung", lesen: null,
    // 07.11.2026 (M4, INS-RESOLVEUR-BEWEGUNG-GRUND) — la porte n'accepte que
    //  « storno_vorschuss » (bewegungStornieren, « Nur eine Buchung „fehlendes
    //  Geld“ ») et c'est ce que vorschussFehlend écrit ; « vorschuss_fehlend »
    //  n'est écrit nulle part : la garde ne trouvait jamais de candidat.
    //  Une Buchung déjà stornée porte sa contre-écriture (« storno_vorschuss_storno »,
    //  `refId`), que la porte refuse : « bereits storniert ». Elle n'est plus offerte.
    zustand: { bewegungStornieren: [(b, W) => !b.storniert && !b.storniertAm && b.grund === "storno_vorschuss"
      && !((W && W.bewegungen) || []).some((g) => g.grund === "storno_vorschuss_storno" && g.refId === b.id),
      `${KS} (bewegungStornieren : « Nur eine Buchung „fehlendes Geld“ », « bereits storniert »)`] },
  },
  verlustId: {
    sammlung: "belegverluste", was: "Belegverlust", lesen: "lesenUeberTx",
    zustand: {
      belegverlustZuruecknehmen: [(v) => !v.zurueckgenommenAm, `${KS}:2178`],
      belegEinreichen: [(v) => !v.zurueckgenommenAm, "écran Mitarbeiter › Tankbeleg (Beleg nachgereicht)"],
      belegErgaenzen: [(v) => !v.zurueckgenommenAm, "écran Mitarbeiter › Tankbeleg (Beleg nachgereicht)"],
    },
  },
  versuchId: {
    sammlung: "versuche", was: "Tankbeleg abgewiesen", lesen: null,
    // `doppelVersuche()` ne rend que les versuche « offen » ou en attente
    // (kraftstoff/repository.js:3415) : c'est la liste de l'écran.
    zustand: {
      doppelbelegFreigeben: [(v) => v.status === "offen", `${KS}:3391`],
      doppelVersuchVerwerfen: [(v) => v.status === "offen" || v.wartet, `${KS}:3391`],
    },
  },
  rueckzahlungId: {
    sammlung: "rueckzahlungen", was: "Rückzahlung", lesen: null,
    zustand: {
      rueckzahlungErledigen: [(r) => r.status === "offen", "écran Rückzahlungen › « OFFENE RÜCKZAHLUNGEN »"],
      rueckzahlungWiederOeffnen: [(r) => r.status === "erledigt", `${KS}:2217`],
    },
  },
  lohnabzugId: {
    sammlung: "lohnabzuege", was: "Lohnabzug", lesen: "lesenLohnabzug",
    zustand: {
      lohnabzugBestaetigen: [(l) => l.status === "vorgeschlagen", `${KS}:1864`],
      lohnabzugAblehnen: [(l) => l.status === "vorgeschlagen", `${KS}:1933`],
      lohnabzugStornieren: [(l) => l.status === "bestaetigt" && !l.rueckzahlungId, `${KS}:1993`],
    },
  },
};
/** Le champ que la porte lit, et le champ du gabarit qui le décrit : la porte
 *  `lohnabzug*` lit `id`, le gabarit dit « Lohnabzug de … ». */
function kraftstoffFeld(methode, feld, form) {
  if (feld !== "id") return feld;
  if (/^lohnabzug/.test(methode) || form.art === "lohnabzug") return "lohnabzugId";
  if (/^rueckzahlung/.test(methode)) return "rueckzahlungId";
  return null;
}

async function kraftstoffAufloesen(methode, feld, form) {
  const f = kraftstoffFeld(methode, feld, form) || feld;
  if (form.art === "platzhalter" && form.feld !== f) return undefined;
  // Le gabarit dit lui-même ce qu'il vise quand le champ est trompeur
  // (« {transaction de l'Anfrage nr 5 …} », « {Tankbeleg fehlt de …} »).
  const def = KRAFTSTOFF[f];
  if (!def) return undefined;
  const W = await kraftstoffWelt();
  W.lesenUeberTx = {
    maIds: (v) => { const a = W.anfrageVonTx.get(v.transaktionId); return [v.maId, a && a.maId]; },
    baustelle: (v) => { const a = W.anfrageVonTx.get(v.transaktionId); return a ? W.lesenAnfrage.baustelle(a) : null; },
    betrag: (v) => { const a = W.anfrageVonTx.get(v.transaktionId); return typeof v.betrag === "number" ? v.betrag : (a ? W.lesenAnfrage.betrag(a) : null); },
    anfrageNr: (v) => W.lesenAnfrage.anfrageNr(W.anfrageVonTx.get(v.transaktionId)),
    datum: (v) => [v.createdAt, v.erfasstAm],
  };
  // Un Lohnabzug nomme sa demande dans son motif (« Tankbeleg-Differenz
  // Anfrage 25 », kraftstoff/repository.js:1805) : son chantier est celui
  // de la demande.
  const anfrageDesAbzugs = (l) => { const n = (String(l.grund || "").match(/Anfrage\s+(\d+)(?!\d)/) || [])[1]; return n ? W.anfragen.find((a) => W.lesenAnfrage.anfrageNr(a) === n && a.maId === l.maId) || null : null; };
  W.lesenLohnabzug = {
    maIds: (l) => [l.maId], betrag: (l) => l.betrag, datum: (l) => [l.createdAt, l.vorgeschlagenAm],
    baustelle: (l) => { const a = anfrageDesAbzugs(l); return a ? W.lesenAnfrage.baustelle(a) : null; },
  };
  const alle = W[def.sammlung] || [];
  const z = def.zustand[methode];
  let kand = z ? alle.filter((x) => z[0](x, W)) : alle;
  const k = { ...form.kriterien };
  if (form.art === "tankbeleg fehlt") k.belegStatus = "fehlt";
  if (k.belegStatus) kand = kand.filter((b) => b.status === k.belegStatus);
  const lesen = (def.lesen && W[def.lesen]) || { maIds: (x) => [x.maId], betrag: (x) => x.betrag, datum: (x) => [x.createdAt, x.vorgeschlagenAm] };
  kand = kand.filter((x) => erfuellt(x, k, lesen));
  const quelle = `kraftstoffRepository.leitstand() › ${def.sammlung}`;
  const zDit = z ? ` dans l'état où l'écran offre « ${methode} » (${z[1]})` : "";
  const w = eindeutigWaehlen(kand, { was: def.was, darfJuengster: form.art === "platzhalter" || !!k.geboren || Object.keys(k).length > 0,
    reihenfolge: !["transaktionen", "belege"].includes(def.sammlung) });
  if (w.leer) return { monde: `${quelle} : aucun ${def.was}${zDit} ne répond à « ${form.roh.slice(0, 120)} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}${zDit}` };
}

async function koordinationAufloesen(methode, feld, form, sitzung) {
  if (feld !== "id") return undefined;
  const stamm = /^todo/.test(methode) ? "todos" : /^bericht/.test(methode) ? "berichte" : /^ziel/.test(methode) ? "ziele" : null;
  if (!stamm) return undefined;
  const S = await koordinationRepository.uebersicht({ drole: (sitzung && sitzung.drole) || "", akteur: (sitzung && sitzung.name) || "", schreibRechte: null });
  const alle = (S && S[stamm]) || [];
  const k = form.kriterien;
  const kand = alle.filter((x) => erfuellt(x, { titel: k.titel }, { titel: (x2) => x2.titel || x2.name }));
  const was = stamm === "todos" ? "tâche" : stamm === "berichte" ? "Bericht" : "Ziel";
  const quelle = `koordinationRepository.uebersicht(session ${sitzung && sitzung.drole}) › ${stamm}`;
  if (!k.titel) return { refus: `${quelle} : le gabarit ne désigne aucun ${was} par son titre (« … »)` };
  const w = eindeutigWaehlen(kand, { was, darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucun ${was} titré « ${k.titel} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl} (titre « ${k.titel} »)` };
}

async function bueroAufloesen(methode, feld, form) {
  if (feld !== "id") return undefined;
  const k = form.kriterien;
  // L'écran lit la liste vivante (`liste()`) ou la corbeille (`papierkorb()`),
  // lohn/buero.js:204 et :210 ; `wiederherstellen` n'agit que sur la seconde.
  const papierkorb = !!k.papierkorb || methode === "wiederherstellen";
  const alle = papierkorb ? await bueroRepository.papierkorb() : await bueroRepository.liste();
  const validiert = /valid|geprüft|gepr[uü]ft/i.test(form.text || "");
  let kand = alle;
  // La garde de `pruefungAufheben` : une ligne `geprueft` (lohn/buero.js:435).
  if (methode === "pruefungAufheben" || validiert) kand = kand.filter((x) => !!x.geprueft);
  if (methode === "pruefen") kand = kand.filter((x) => !x.geprueft);
  kand = kand.filter((x) => erfuellt(x, k, { maIds: (x2) => [x2.maId], datum: (x2) => [x2.datum, x2.ts] }));
  const quelle = `bueroRepository.${papierkorb ? "papierkorb" : "liste"}()`;
  const w = eindeutigWaehlen(kand, { was: "ligne Büro", darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucune ligne Büro ne répond à « ${form.roh.slice(0, 120)} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}` };
}

async function anschlaegeAufloesen(methode, feld, form) {
  if (feld !== "id") return undefined;
  const S = await anschlaegeRepository.list();
  const alle = (S && S.items) || [];
  const w = eindeutigWaehlen(alle, { was: "Aushang", darfJuengster: !!form.kriterien.geboren });
  if (w.leer) return { monde: "anschlaegeRepository.list() : aucun Aushang au tableau" };
  if (w.refus) return { refus: `anschlaegeRepository.list() : ${w.refus}` };
  return { id: w.satz.id, wahl: `anschlaegeRepository.list() : ${w.wahl}` };
}

async function fuhrparkAufloesen(methode, feld, form) {
  const S = await fuhrparkRepository.uebersicht();
  const k = form.kriterien;
  if (feld === "id" && /^protokoll/.test(methode)) {
    const alle = (S && S.protokolle) || [];
    const kand = alle.filter((p) => !p.widerrufen && !p.widerrufenAm);
    const w = eindeutigWaehlen(kand, { was: "PV", darfJuengster: !!k.geboren || /plus récent/.test(form.text || "") });
    if (w.leer) return { monde: `fuhrparkRepository.uebersicht() › protokolle : aucun PV non révoqué (${alle.length} en tout)` };
    if (w.refus) return { refus: `fuhrparkRepository.uebersicht() › protokolle : ${w.refus}` };
    return { id: w.satz.id, wahl: `fuhrparkRepository.uebersicht() › protokolle : ${w.wahl}` };
  }
  if (feld === "id" && /^zuordnungPeriode/.test(methode)) {
    // « <id de la période de m08 sur vt2609-fz-03 rendue par la lecture de
    // l'Historie après zuordnungPeriodeSpeichern> » : l'Historie du véhicule.
    const alle = (S && S.zuordnungen) || [];
    const kand = alle.filter((z) => erfuellt(z, k, { maIds: (x) => [x.mitarbeiterId], fahrzeug: (x) => x.fahrzeugId, datum: (x) => [x.von, x.zugeordnetAm] }));
    const w = eindeutigWaehlen(kand, { was: "période", darfJuengster: true });
    if (w.leer) return { monde: `fuhrparkRepository.uebersicht() › zuordnungen : aucune période ne répond à « ${form.roh.slice(0, 120)} » (${alle.length} en tout)` };
    if (w.refus) return { refus: `fuhrparkRepository.uebersicht() › zuordnungen : ${w.refus}` };
    return { id: w.satz.id, wahl: `fuhrparkRepository.uebersicht() › zuordnungen : ${w.wahl}` };
  }
  if (feld === "id" && /^fahrzeugAnfrage/.test(methode)) {
    const alle = (S && S.fahrzeugAnfragen) || [];
    const kand = alle.filter((a) => a.status === "offen" && erfuellt(a, k, { maIds: (x) => [x.maId] }));
    const w = eindeutigWaehlen(kand, { was: "Fahrzeug-Anfrage", darfJuengster: true });
    if (w.leer) return { monde: `fuhrparkRepository.uebersicht() › fahrzeugAnfragen : aucune Anfrage offen ne répond à « ${form.roh.slice(0, 100)} » (${alle.length} en tout)` };
    if (w.refus) return { refus: `fuhrparkRepository.uebersicht() › fahrzeugAnfragen : ${w.refus}` };
    return { id: w.satz.id, wahl: `fuhrparkRepository.uebersicht() › fahrzeugAnfragen : ${w.wahl}, offen` };
  }
  return undefined;
}

/** « {kosten:Verpflegung VT2609-B01 Frankfurt · LAUF 4 essai[, au Papierkorb]} » */
async function verwaltungKostenAufloesen(methode, feld, form) {
  const m = form.roh.match(/^\{kosten:\s*([^,}]+?)\s*(?:,([^}]*))?\}$/i);
  if (!m || feld !== "id") return undefined;
  const S = await verwaltungRepository.uebersicht();
  const korb = /papierkorb/i.test(m[2] || "") || /Wiederherstellen|Endgueltig/.test(methode);
  const alle = korb ? (S.kostenPapierkorb || []) : (S.kostenPositionen || []);
  const name = m[1].trim().toLowerCase();
  const kand = alle.filter((x) => String(x.bezeichnung || x.name || "").trim().toLowerCase() === name);
  const quelle = `verwaltungRepository.uebersicht() › ${korb ? "kostenPapierkorb" : "kostenPositionen"}`;
  const w = eindeutigWaehlen(kand, { was: "Kostenposition", darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucune Kostenposition « ${m[1].trim()} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}` };
}

/** « {typ:NOM[, au Papierkorb]} » : un Dokumenttyp, par son nom. */
async function verwaltungTypAufloesen(methode, feld, form) {
  const m = form.roh.match(/^\{typ:\s*([^,}]+?)\s*(?:,([^}]*))?\}$/i);
  if (!m) return undefined;
  const S = await verwaltungRepository.uebersicht();
  const korb = /papierkorb/i.test(m[2] || "") || /Wiederherstellen|Endgueltig/.test(methode);
  const alle = korb ? (S.dokumentTypenPapierkorb || []) : (S.dokumentTypen || []);
  const name = m[1].trim().toLowerCase();
  const kand = alle.filter((x) => String(x.name || "").trim().toLowerCase() === name);
  const quelle = `verwaltungRepository.uebersicht() › ${korb ? "dokumentTypenPapierkorb" : "dokumentTypen"}`;
  const w = eindeutigWaehlen(kand, { was: "Dokumenttyp", darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucun Dokumenttyp « ${m[1].trim()} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}` };
}

/** Une ligne du Journal Material, désignée par son homme, son chantier, sa
 *  quantité et son article (« {id de l'Ausgabe a12 : 4 × VT2609 Warnmittel →
 *  VT2609-B05 Darmstadt, M02, 26.11} »). Le libellé « a12 » est celui du
 *  cahier : le monde ne le porte pas, il ne filtre pas. L'état est celui où le
 *  Journal offre le bouton (MaterialVerfolgung.jsx:497, :757). */
const JOURNAL_ZUSTAND = Object.freeze({
  ausgabeStornieren: (b) => !b.storniert,
  stornoAufheben: (b) => !!b.storniert,
  fehlschlagVerbuchen: (b) => !b.fehlgeschlagen && !b.storniert,
  fehlschlagAufheben: (b) => !!b.fehlgeschlagen,
});
async function materialAufloesen(methode, feld, form) {
  if (methode === "inventarLoeschen" && feld === "id" && /^\s*id de l.article de test/i.test(form.text || "")) {
    // « {id de l'article de test créé par inventarSpeichern (jamais un article
    // semé vt2609-art-*)} » : la règle est écrite dans le gabarit lui-même.
    const { inventar = [] } = await materialRepository.uebersicht();
    // Semés : les articles du cahier (vt2609-art-*) et ceux du catalogue
    // standard (std-*, posés par la migration `standardTypenSicherstellen`).
    const kand = inventar.filter((a) => a && !/^(vt2609-art-|std-)/.test(String(a.id)));
    const w = eindeutigWaehlen(kand, { was: "article de test", darfJuengster: true });
    if (w.leer) return { monde: `materialRepository.uebersicht() › inventar : aucun article hors des semés (vt2609-art-*, std-*) (${inventar.length} en tout)` };
    if (w.refus) return { refus: `materialRepository.uebersicht() › inventar : ${w.refus}` };
    return { id: w.satz.id, wahl: `materialRepository.uebersicht() › inventar : ${w.wahl}, hors des articles semés` };
  }
  const z = JOURNAL_ZUSTAND[methode];
  if (!z || feld !== "id") return undefined;
  const S = await materialRepository.uebersicht();
  const artikelName = new Map((S.inventar || []).map((a) => [a.id, a.name]));
  const ausgaben = (S.bewegungen || []).filter((b) => b && b.typ === "ausgabe");
  const k = { ...form.kriterien };
  delete k.datum; // « 26.11 » / « le 30.11 » datent le geste du cahier, pas un champ de la ligne
  const kand = ausgaben.filter(z).filter((b) => erfuellt(b, k, {
    maIds: (b2) => [b2.empfaengerId], baustelle: (b2) => b2.baustelle, menge: (b2) => b2.menge,
    artikel: (b2) => artikelName.get(b2.artikelId) || null }));
  const quelle = "materialRepository.uebersicht() › bewegungen (Ausgaben)";
  const w = eindeutigWaehlen(kand, { was: "Ausgabe", darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucune Ausgabe dans l'état où le Journal offre « ${methode} » ne répond à « ${form.roh.slice(0, 120)} » (${ausgaben.length} Ausgaben en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}, dans l'état où le Journal offre « ${methode} »` };
}

/** Les hommes d'une Fahrt / Fahrgemeinschaft : le conducteur et les
 *  passagers (fahrgemeinschaft/repository.js:141 et :298). */
const fahrtLeute = (f) => [f.fahrerId, f.fahrer && f.fahrer.maId, ...((f.mitfahrer || []).map((m) => m && m.maId))].filter(Boolean);
const FAHRT_LESEN = { maIds: fahrtLeute, baustelle: (f) => f.baustelle, datum: (f) => [f.datum], status: (f) => f.status };

/** « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01), créée
 *  par anlegen} » et « {id de la Fahrgemeinschaft Bestätigt VT2609-B01
 *  Frankfurt du 2026-11-30 (m03 + m05)} ». */
async function fahrtAufloesen(repo, methode, feld, form) {
  const k = form.kriterien;
  if (repo === "fgProblemRepository" && feld === "id") {
    const alle = await fgProblemRepository.liste();
    const kand = alle.filter((p) => p.status === "offen");
    const w = eindeutigWaehlen(kand, { was: "cas", darfJuengster: !!k.geboren });
    if (w.leer) return { monde: `fgProblemRepository.liste() : aucun cas offen (${alle.length} en tout)` };
    if (w.refus) return { refus: `fgProblemRepository.liste() : ${w.refus}` };
    return { id: w.satz.id, wahl: `fgProblemRepository.liste() : ${w.wahl}, offen` };
  }
  const manuell = /Fahrt manuelle|Fahrt créée/i.test(form.text || "");
  const fg = /Fahrgemeinschaft/i.test(form.text || "");
  if (!(manuell || fg)) return undefined;
  let alle; let quelle;
  if (manuell) {
    const korb = !!k.papierkorb || methode === "wiederherstellen";
    alle = korb ? await fahrgemeinschaftRepository.papierkorb() : (await fahrgemeinschaftRepository.liste()).filter((f) => !f.geloescht);
    quelle = `fahrgemeinschaftRepository.${korb ? "papierkorb" : "liste"}()`;
  } else {
    alle = await fahrgemeinschaftenRepository.liste();
    quelle = "fahrgemeinschaftenRepository.liste()";
  }
  // « m02 à bord » : un passager nommé ; la porte `aussteigen` n'agit que sur
  // un passager présent, `einsteigen` sur un absent.
  const kand = alle.filter((f) => erfuellt(f, k, FAHRT_LESEN));
  const w = eindeutigWaehlen(kand, { was: manuell ? "Fahrt" : "Fahrgemeinschaft", darfJuengster: true });
  if (w.leer) return { monde: `${quelle} : aucune ${manuell ? "Fahrt" : "Fahrgemeinschaft"} ne répond à « ${form.roh.slice(0, 120)} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}` };
}

/** La clef du cahier (« vt2609-uk-01 ») et le NOM que le monde déclare pour
 *  elle : jamais un identifiant du monde (tiré au hasard à chaque J0). */
const HAUS_NAME = new Map(((DATENSATZ && DATENSATZ.unterkuenfte) || []).map((u) => [String(u.id || u.key || "").toLowerCase(), u.name]));

/** « <id de la Belegung de m09 dans vt2609-uk-01> », « <id de la Belegung de
 *  m05 (von 2026-11-30) posée par unterkunftRepository.belegen> », « <id de
 *  la Zuordnung B02 de vt2609-uk-01> ». La maison d'abord : une maison que le
 *  parc ne porte plus rend le gabarit MONDE, nommé. */
async function unterkunftAufloesen(repo, methode, feld, form) {
  const k = { ...form.kriterien };
  const zuordnung = repo === "unterkunftZuordnungRepository" && feld === "id" && /Zuordnung/.test(form.text || "");
  const belegung = feld === "belegungId" && /Belegung/.test(form.text || "");
  const vertrag = (repo === "unterkunftVertragRepository" && feld === "id") || feld === "vertragId";
  if (!zuordnung && !belegung && !(vertrag && /contrat|Vertrag/i.test(form.text || ""))) return undefined;
  const haeuser = await unterkunftRepository.liste();
  let imHaus = haeuser;
  if (k.haus) {
    const name = HAUS_NAME.get(k.haus);
    const u = name ? haeuser.find((h) => h.name === name) : null;
    if (!u) return { monde: `unterkunftRepository.liste() : la maison ${k.haus}${name ? ` (${name})` : ""} n'est pas au parc (${haeuser.length} maisons)` };
    imHaus = [u];
  }
  if (vertrag) {
    // « <id du contrat de vt2609-uk-04 posé … von 2026-12-17> » : le bail de
    // la maison, par son début (`von`) quand le gabarit le nomme.
    const alle = await unterkunftVertragRepository.liste();
    const ids = new Set(imHaus.map((h) => h.id));
    const kand = alle.filter((v) => ids.has(v.unterkunftId) && erfuellt(v, { datum: k.datum }, { datum: (v2) => [v2.von] }));
    const w = eindeutigWaehlen(kand, { was: "bail", darfJuengster: true });
    if (w.leer) return { monde: `unterkunftVertragRepository.liste() : aucun bail ${k.haus ? `de ${k.haus} ` : ""}${k.datum ? `commençant le ${k.datum} ` : ""}(${alle.length} en tout)` };
    if (w.refus) return { refus: `unterkunftVertragRepository.liste() : ${w.refus}` };
    return { id: w.satz.id, wahl: `unterkunftVertragRepository.liste() : ${w.wahl}` };
  }
  if (zuordnung) {
    const alle = await unterkunftZuordnungRepository.liste();
    const ids = new Set(imHaus.map((h) => h.id));
    const kand = alle.filter((z) => ids.has(z.unterkunftId) && erfuellt(z, { baustelle: k.baustelle }, { baustelle: (z2) => z2.baustelle }));
    const w = eindeutigWaehlen(kand, { was: "Zuordnung", darfJuengster: true });
    if (w.leer) return { monde: `unterkunftZuordnungRepository.liste() : aucune Zuordnung${k.baustelle ? ` ${k.baustelle}` : ""} ${k.haus ? `de ${k.haus}` : ""} (${alle.length} en tout)` };
    if (w.refus) return { refus: `unterkunftZuordnungRepository.liste() : ${w.refus}` };
    return { id: w.satz.id, wahl: `unterkunftZuordnungRepository.liste() : ${w.wahl}` };
  }
  // « fällig », « une autre » : l'échéance du Nachfass et le souvenir d'un
  // choix précédent ne se lisent pas ici — le résolveur d'avant reprend.
  if (/fällig|une autre/i.test(form.text || "")) return undefined;
  const alle = imHaus.flatMap((h) => (h.belegungen || []).map((b) => ({ ...b, _haus: h.name })));
  const kand = alle.filter((b) => erfuellt(b, k, { maIds: (b2) => [b2.maId], datum: (b2) => [b2.von] }));
  const quelle = `unterkunftRepository.liste() › belegungen${k.haus ? ` de ${k.haus}` : ""}`;
  const w = eindeutigWaehlen(kand, { was: "Belegung", darfJuengster: true, reihenfolge: imHaus.length === 1 });
  if (w.leer) return { monde: `${quelle} : aucune Belegung ne répond à « ${form.roh.slice(0, 120)} » (${alle.length} en tout)` };
  if (w.refus) return { refus: `${quelle} : ${w.refus}` };
  return { id: w.satz.id, wahl: `${quelle} : ${w.wahl}` };
}

/** « <id du cas au statut « Frage gesendet »> », « <id du cas ouvert par
 *  anlegen (K-2026-11-001)> », « <id d'un cas écarté par fallVerwerfen> » :
 *  un cas de la Lohn-Klärung, par son statut (lohn/klaerung.js:40), son
 *  numéro (`nummer`, l.499) ou sa mise à l'écart (`verworfen`). */
async function klaerungAufloesen(methode, feld, form) {
  if (feld !== "id") return undefined;
  const alle = await lohnKlaerungRepository.liste();
  const text = form.text || "";
  const status = LOHN_KLAERUNG_STATUS.find((st) => form.kriterien.titel && st.toLowerCase() === form.kriterien.titel.toLowerCase())
    || (/ouvert par anlegen|rendu par lohnKlaerungRepository\.anlegen/i.test(text) ? "Klärung erforderlich" : null);
  const verworfen = /écarté|verworfen/i.test(text);
  const nummer = (text.match(/\bK-\d{4}-\d{2}-\d{3}\b/) || [])[0] || null;
  if (!status && !verworfen && !nummer) return { refus: "lohnKlaerungRepository.liste() : le gabarit ne nomme ni statut, ni numéro, ni mise à l'écart" };
  const kand = alle.filter((f) => f && (verworfen ? !!f.verworfen : !f.verworfen)
    && (!status || f.status === status) && (!nummer || f.nummer === nummer));
  const dit = [status && `au statut « ${status} »`, verworfen && "écarté", nummer && `n° ${nummer}`].filter(Boolean).join(", ");
  const w = eindeutigWaehlen(kand, { was: "cas", darfJuengster: true });
  if (w.leer) return { monde: `lohnKlaerungRepository.liste() : aucun cas ${dit} (${alle.length} en tout)` };
  if (w.refus) return { refus: `lohnKlaerungRepository.liste() : ${w.refus}` };
  return { id: w.satz.id, wahl: `lohnKlaerungRepository.liste() : ${w.wahl} (${dit})` };
}

/** « <id du décompte posé par abrechnungSetzen> » : le décompte vivant
 *  (`art: abrechnung`, non repris) du Zeitbefund que l'entrée nomme par son
 *  `id` (zeitbefund/repository.js:915). */
async function zeitbefundAufloesen(methode, feld, form, eingabe) {
  if ((feld === "abrechnungId" || feld === "korrekturId") && /décompte/i.test(form.text || "")) {
    const S = (await zeitbefundRepository.list()) || {};
    const befundId = eingabe && typeof eingabe.id === "string" ? eingabe.id : null;
    if (!befundId || !S[befundId]) return { monde: `zeitbefundRepository.list() : aucun Zeitbefund « ${befundId} » (${Object.keys(S).length} en tout)` };
    const alle = (S[befundId].korrekturen || []).filter((k) => k && k.art === ABRECHNUNG_ART);
    const kand = alle.filter((k) => !k.zurueckgenommen);
    const w = eindeutigWaehlen(kand, { was: "décompte", darfJuengster: true });
    if (w.leer) return { monde: `zeitbefundRepository.list() › ${befundId} › korrekturen : aucun décompte vivant (${alle.length} décompte(s) en tout)` };
    if (w.refus) return { refus: `zeitbefundRepository.list() › ${befundId} : ${w.refus}` };
    return { id: w.satz.id, wahl: `zeitbefundRepository.list() › ${befundId} › korrekturen : ${w.wahl}, vivant` };
  }
  if (feld === "antragId" && /abwesenheitEintragen/.test(form.text || "")) {
    // La porte cherche dans `state:antraege` l'Antrag que le Büro a posé
    // (`quelle: "buero"`, zeitbefund/repository.js:1212) : on lit là.
    const roh = await sGet("state:antraege", []);
    const alle = (Array.isArray(roh) ? roh : []).filter((a) => a && a.quelle === "buero");
    const w = eindeutigWaehlen(alle, { was: "Antrag du Büro", darfJuengster: true });
    if (w.leer) return { monde: "state:antraege : aucun Antrag posé par le Büro (quelle « buero »)" };
    if (w.refus) return { refus: `state:antraege : ${w.refus}` };
    return { id: w.satz.id, wahl: `state:antraege : ${w.wahl} (quelle « buero »)` };
  }
  return undefined;
}

/** « {antrag:Urlaub m01 du 2026-12-01[, décidé]} » : l'Antrag de l'homme, de
 *  ce type, qui commence ce jour-là ; « décidé » : la saisine de
 *  l'Einsatzleitung déjà tranchée (`urlaubFreigaben`, verwaltung l.2266). */
async function antragAufloesen(methode, feld, form) {
  const m = form.roh.match(/^\{antrag:\s*(\S+)\s+(m\d{2})\s+du\s+(\d{4}-\d{2}-\d{2})\s*(?:,([^}]*))?\}$/i);
  if (!m || feld !== "antragId") return undefined;
  const roh = await sGet("state:antraege", []);
  const alle = Array.isArray(roh) ? roh : [];
  const typ = m[1].toLowerCase(); const maId = m[2].toLowerCase(); const von = m[3];
  let kand = alle.filter((a) => a && String(a.typ || "").toLowerCase() === typ
    && String(a.mitarbeiterId || a.maId || "").toLowerCase() === maId && String(a.von || "").slice(0, 10) === von);
  if (/décidé|entschieden/i.test(m[4] || "")) {
    const S = await verwaltungRepository.uebersicht();
    const fr = (S && S.urlaubFreigaben) || {};
    kand = kand.filter((a) => fr[a.id] && fr[a.id].status && fr[a.id].status !== "offen");
  }
  const w = eindeutigWaehlen(kand, { was: "Antrag", darfJuengster: true });
  if (w.leer) return { monde: `state:antraege : aucun Antrag ${m[1]} de ${maId} commençant le ${von}${m[4] ? ` (${m[4].trim()})` : ""} (${alle.length} en tout)` };
  if (w.refus) return { refus: `state:antraege : ${w.refus}` };
  return { id: w.satz.id, wahl: `state:antraege : ${w.wahl} (${m[1]} de ${maId} du ${von})` };
}

// ------------------------------------------------------------
//  ④ LES GABARITS QUI NE SONT PAS UN ENREGISTREMENT
// ------------------------------------------------------------
//  « {clientRequestId} » : la clef du FORMULAIRE. L'écran la frappe une fois
//  à l'ouverture ; le banc la frappe par geste (`lauf4:<id du geste>`, voir
//  SITZUNGSFELD d'aufrufer.mjs). « {clientRequestId2} » est un SECOND
//  formulaire du même geste : une autre clef, stable d'un rejeu à l'autre.
function formularSchluessel(form, gesteId) {
  if (!gesteId) return { refus: "la clef du formulaire se frappe par geste, et le geste n'a pas d'id" };
  const id = form.rang > 1 ? `lauf4:${gesteId}#${form.rang}` : `lauf4:${gesteId}`;
  return { id, wahl: `la clef du formulaire${form.rang > 1 ? ` n° ${form.rang}` : ""} de ce geste` };
}

/** « {schichtId} » : la Schicht que l'homme choisit dans la liste de l'écran
 *  (`schichtenFuerKraftstoff`, kraftstoff/hooks.js:372 : `schichtId: e.id`),
 *  désignée par son homme, son chantier et son jour (`schichtInfo`). */
async function schichtAufloesen(eingabe, hilfen) {
  if (!hilfen || typeof hilfen.einsatzFinden !== "function") return undefined;
  const e = eingabe || {};
  const ma = maVon(e.maId) || (hilfen.personVon ? hilfen.personVon(e.name || e.maName || e.mitarbeiter) : null);
  const si = e.schichtInfo || e.schicht || {};
  const d = String(si.datum || "");
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : (d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/) ? (() => { const [, t, mo, j] = d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/); return istoTag(j.length === 2 ? `20${j}` : j, t, mo); })() : null);
  if (!ma) return { refus: "le gabarit {schichtId} ne désigne aucun homme : l'entrée ne nomme pas le Mitarbeiter" };
  if (!iso) return { refus: "le gabarit {schichtId} ne désigne aucun jour : l'entrée ne porte pas schichtInfo.datum" };
  const r = await hilfen.einsatzFinden({ maId: ma.id, baustelle: si.baustelle || null, datum: iso });
  if (r.monde) return { monde: `planungRepository (la semaine du ${iso}) : ${r.monde}` };
  return { id: r.e.id, wahl: `la Schicht de ${ma.name}${si.baustelle ? ` à ${si.baustelle}` : ""} le ${iso}, au plan` };
}

// ------------------------------------------------------------
//  ⑤ L'ENTRÉE
// ------------------------------------------------------------
/**
 * Résout UN gabarit. `torName` : « kraftstoffRepository.annehmen » ;
 * `feld` : le champ de l'entrée ; `phrase` : sa valeur ; `eingabe` : l'entrée
 * entière ; `sitzung` : { name, drole } ; `gesteId` ; `hilfen` :
 * { einsatzFinden, personVon } (fournies par l'appelant, banc ou écran).
 * Rend undefined (pas de son ressort), { id, wahl }, { monde } ou { refus }.
 */
export async function gabaritImMonde({ torName, feld, phrase, eingabe = {}, sitzung = null, gesteId = null, hilfen = null }) {
  const form = gabaritLesen(phrase);
  if (!form) return undefined;
  const [repo, methode] = String(torName || "").split(".");
  if (form.art === "platzhalter" && /^clientRequestId$/.test(form.feld) && feld === "clientRequestId") return formularSchluessel(form, gesteId);
  if (form.art === "platzhalter" && form.feld === "schichtId" && feld === "schichtId") return schichtAufloesen(eingabe, hilfen);
  // Un gabarit de champ (« {belegId} ») ne vaut que pour SON champ ; la seule
  // traduction admise est celle de la porte qui lit `id` (Kraftstoff, voir
  // `kraftstoffFeld`).
  if (form.art === "platzhalter" && form.feld !== feld && repo !== "kraftstoffRepository") return undefined;
  try {
    switch (repo) {
      case "kraftstoffRepository": return await kraftstoffAufloesen(methode, feld, form);
      case "koordinationRepository": return await koordinationAufloesen(methode, feld, form, sitzung);
      case "bueroRepository": return await bueroAufloesen(methode, feld, form);
      case "anschlaegeRepository": return await anschlaegeAufloesen(methode, feld, form);
      case "fuhrparkRepository": return await fuhrparkAufloesen(methode, feld, form);
      case "materialRepository": return await materialAufloesen(methode, feld, form);
      case "fahrgemeinschaftRepository": case "fahrgemeinschaftenRepository": case "fgProblemRepository":
        return await fahrtAufloesen(repo, methode, feld, form);
      case "unterkunftRepository": case "unterkunftZuordnungRepository": case "aufenthaltRepository":
      case "unterkunftVertragRepository": case "unterkunftZahlungRepository":
        return await unterkunftAufloesen(repo, methode, feld, form);
      case "verwaltungRepository":
        return (await verwaltungKostenAufloesen(methode, feld, form)) ?? (await verwaltungTypAufloesen(methode, feld, form))
          ?? (await antragAufloesen(methode, feld, form));
      case "lohnKlaerungRepository": return await klaerungAufloesen(methode, feld, form);
      case "zeitbefundRepository": return await zeitbefundAufloesen(methode, feld, form, eingabe);
      case "nachfassenRepository":
        // « <id de la Kraftstoff-Anfrage nr 1 de M03, …> » : la demande, au Leitstand.
        return feld === "refId" && /Kraftstoff-Anfrage/i.test(form.text || "")
          ? await kraftstoffAufloesen("nachfassen", "anfrageId", form) : undefined;
      default: return undefined;
    }
  } catch (e) {
    return { refus: `la lecture du monde a levé : ${e.message}` };
  }
}

/** Les portes dont ce module résout les gabarits (pour qui mesure). */
export const GABARIT_MODULE = Object.freeze(["kraftstoffRepository", "koordinationRepository", "bueroRepository", "anschlaegeRepository", "fuhrparkRepository", "verwaltungRepository", "materialRepository", "fahrgemeinschaftRepository", "fahrgemeinschaftenRepository", "fgProblemRepository", "unterkunftRepository", "unterkunftZuordnungRepository", "aufenthaltRepository", "unterkunftVertragRepository", "unterkunftZahlungRepository", "lohnKlaerungRepository", "zeitbefundRepository", "nachfassenRepository"]);
