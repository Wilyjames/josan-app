// ============================================================
//  PLAUSIBILITÄTS-SCORE — Konzept Optimierung 08.08 §4.3, logique PURE.
//
//  « Traiter les demandes selon le besoin réel. » Chaque demande reçoit
//  un niveau — Plausibel · Prüfung empfohlen · Ungewöhnlich · Kritisch —
//  et chaque point porte son MOTIF. Le score ne refuse rien : il dit au
//  Tank-Manager où regarder d'abord.
//
//  Le fichier couvre les quatre volets du §4.3 : le score, le traitement
//  groupé, le Belegverlust (jamais une dette automatique) et la
//  prévision du mois.
// ============================================================
import { clean, euro, anzahlText } from "../../lib/format.js";
// Q26 (02.09.2026, agents) — l'autorité du montant engagé vit dans `logic.js`
// et elle tient le ZÉRO accordé ; ce fichier la LIT, il n'en écrit pas une
// deuxième (doctrine : jamais deux autorités pour un même centime).
import { betragDerAnfrage } from "./logic.js"; import { anzeigeTag } from "../../lib/dates.js";   // n°211
import { berlinTag } from "../../lib/dates.js";   // BA-05 / K-04

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const norm = (s) => clean(s).toLowerCase();
const tag = (d) => String(d || "").slice(0, 10);

export const PLAUSI_REGELN_STANDARD = {
  betragProKmHoch: 0.35,   // €/km au-delà desquels le montant interroge
  kleineDistanz: 20,       // km : en dessous, un gros montant saute aux yeux
  grossBetrag: 80,         // € : au-delà, on regarde
  toleranzBeleg: 0.1,      // 10 % d'écart versé/prouvé encore normal
  belegTageMax: 2,         // jours d'écart ticket/Schicht encore normaux
  belegverlustProMonat: 1, // §4.3 : max 1 par mois et par Mitarbeiter
};
export const plausiRegelnMitStandard = (r) => ({ ...PLAUSI_REGELN_STANDARD, ...(r || {}) });

/**
 * §4.3 — le score d'UNE demande.
 *  anfrage : { id, maId, name, betragVorschlag, betragFreigegeben, kmBerechnet,
 *              fahrzeugTyp, kraftstoffArt?, schichtInfo, createdAt }
 *  umfeld  : { belegBetrag?, belegDatum?, schichtDatum?, fahrzeugKraftstoff?,
 *              schichtBestaetigt?, fgFahrzeuge?, fgAnfragen?, schonBezahltKm?,
 *              belegSchonVerwendet? }
 *  Chaque donnée absente ne produit aucun soupçon.
 */
export function plausibilitaet(anfrage, umfeld = {}, regeln = null) {
  const R = plausiRegelnMitStandard(regeln);
  const a = anfrage || {};
  const u = umfeld || {};
  const punkte = [];
  const add = (schwere, grund) => punkte.push({ schwere, grund });

  // Q26 : `||` faisait retomber un ZÉRO accordé sur le Vorschlag — un soupçon
  // naissait alors d'un argent que personne n'a versé. Proprietaire : bug franc.
  const betrag = betragDerAnfrage(a);
  const km = +a.kmBerechnet || 0;

  // ① le montant contre la distance
  if (betrag > 0 && km > 0) {
    const proKm = R2(betrag / km);
    if (proKm > R.betragProKmHoch)
      add("hoch", `${euro(proKm)} je km — über dem Richtwert (${R.betragProKmHoch})`);
    else if (betrag >= R.grossBetrag && km < R.kleineDistanz)
      add("hoch", `${euro(R2(betrag))} für nur ${km} km`);
  } else if (betrag >= R.grossBetrag) {
    // sans distance calculée, un gros montant reste un gros montant
    add("mittel", `${euro(R2(betrag))} ohne berechnete Strecke`);
  }

  // ② le justificatif : versé contre prouvé
  if (+u.belegBetrag > 0 && betrag > 0) {
    const diff = R2(betrag - +u.belegBetrag);
    if (Math.abs(diff) > betrag * R.toleranzBeleg)
      add(diff > 0 ? "hoch" : "mittel",
        `ausgezahlt ${euro(R2(betrag))}, belegt ${euro(R2(u.belegBetrag))} — Differenz ${euro(R2(Math.abs(diff)))}`);
  }

  // ③ la date du ticket contre celle de la Schicht
  if (u.belegDatum && u.schichtDatum) {
    const d1 = tagIso(u.belegDatum), d2 = tagIso(u.schichtDatum); // 27.10.2026 (audit, défaut 6) : « 07.10.26 » (le libellé du Leitstand) se lit, il ne rend plus Invalid Date
    const tage = Math.abs(Math.round((new Date(d1 + "T12:00:00") - new Date(d2 + "T12:00:00")) / 86400000));
    if (isFinite(tage) && tage > R.belegTageMax)
      add("mittel", `Beleg vom ${d1}, Schicht am ${d2} — ${anzahlText(tage, "Tag", "Tage")} auseinander`);
  }

  // ④ le carburant du ticket contre celui du véhicule
  if (clean(a.kraftstoffArt) && clean(u.fahrzeugKraftstoff)
    && norm(a.kraftstoffArt) !== norm(u.fahrzeugKraftstoff))
    add("hoch", `${clean(a.kraftstoffArt)} getankt, Fahrzeug fährt ${clean(u.fahrzeugKraftstoff)}`);

  // ⑤ la Schicht n'est pas confirmée
  if (u.schichtBestaetigt === false)
    add("mittel", "Schicht nicht bestätigt — Fahrt noch nicht gesichert");

  // ⑥ plusieurs demandes pour UNE Fahrgemeinschaft (§16 du concept FG)
  if (+u.fgFahrzeuge > 0 && +u.fgAnfragen > +u.fgFahrzeuge)
    add("hoch", `${u.fgAnfragen} Anfragen für eine Fahrgemeinschaft mit ${u.fgFahrzeuge} Fahrzeug(en)`);

  // ⑦ le trajet est déjà financé
  if (u.schonBezahltKm)
    add("hoch", "diese Strecke wurde für den Tag bereits vergütet");

  // ⑧ le MÊME ticket déjà utilisé ailleurs
  if (u.belegSchonVerwendet)
    add("hoch", "dieser Beleg wurde bereits für eine andere Anfrage verwendet");

  // ⑨ (S-078) la Schicht n'a plus lieu — annulée, Ausfall, supprimée, ou le
  // demandeur n'y est plus planifié. Le motif voyage : ils n'appellent pas la
  // même décision. Le score ne refuse toujours rien, il place le cas en tête.
  if (clean(u.schichtEntfaellt))
    add("hoch", `Schicht findet nicht statt — ${clean(u.schichtEntfaellt)}`);

  const hoch = punkte.filter((p) => p.schwere === "hoch").length;
  const mittel = punkte.filter((p) => p.schwere === "mittel").length;
  const stufe = hoch >= 2 ? "kritisch" : hoch === 1 ? "ungewoehnlich"
    : mittel >= 1 ? "pruefung" : "plausibel";
  return { anfrageId: a.id, stufe, punkte, hoch, mittel };
}

// ------------------------------------------------------------
//  AUDIT G06 — LES RÈGLES ÉTAIENT ÉCRITES, PERSONNE NE LES NOURRISSAIT.
//
//  `plausibilitaet` juge sur huit points. Cinq d'entre eux lisaient des
//  champs — `schonBezahltKm`, `belegSchonVerwendet`, `fgAnfragen`,
//  `fgFahrzeuge`, `schichtBestaetigt` — que l'écran allait chercher SUR
//  L'ANFRAGE elle-même, et qu'aucun repository n'écrit jamais. Trois
//  règles vivaient donc dans les tests et jamais dans l'app : deux
//  demandes pour la même Schicht ne déclenchaient rien, un ticket
//  recyclé non plus.
//
//  Cette fonction répond à ce que le module SAIT vraiment, à partir de la
//  liste complète des Anfragen du Leitstand. Ce qu'il ne sait pas — la
//  confirmation de la Schicht, le nombre de véhicules d'une
//  Fahrgemeinschaft — reste absent : une donnée manquante ne doit
//  produire aucun soupçon, c'est la règle du module.
// ------------------------------------------------------------
export function plausiUmfeldAus(anfrage, alleAnfragen = [], extra = {}) {
  const a = anfrage || {};
  const andere = (alleAnfragen || []).filter((x) => x && x.id !== a.id
    && x.status !== "abgelehnt");

  // ⑦ la MÊME Schicht déjà financée pour quelqu'un qui l'a déjà touchée.
  const schonBezahltKm = !!(clean(a.schichtId) && andere.some((x) =>
    clean(x.schichtId) === clean(a.schichtId) && norm(x.maId || x.name) === norm(a.maId || a.name)
    && ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"].includes(x.status)));

  // ⑧ le MÊME fichier de ticket rattaché à une autre demande.
  const meineDateien = new Set([
    ...(a.beleg && a.beleg.dateiId ? [a.beleg.dateiId] : []),
    ...((a.beleg && a.beleg.dateiIds) || []),
  ].filter(Boolean));
  const belegSchonVerwendet = meineDateien.size > 0 && andere.some((x) => {
    const b = x.beleg || {};
    const ids = [b.dateiId, ...(b.dateiIds || [])].filter(Boolean);
    return ids.some((id) => meineDateien.has(id));
  });

  // ⑥ plusieurs demandes rattachées à la MÊME Fahrgemeinschaft.
  const fgId = clean(a.fgId || (a.schichtInfo && a.schichtInfo.fgId));
  const fgAnfragen = fgId
    ? 1 + andere.filter((x) => clean(x.fgId || (x.schichtInfo && x.schichtInfo.fgId)) === fgId).length
    : 0;

  return { schonBezahltKm, belegSchonVerwendet,
    ...(fgAnfragen > 0 ? { fgAnfragen } : {}), ...extra };
}

export const PLAUSI_WORT = {
  plausibel: "Plausibel", pruefung: "Prüfung empfohlen",
  ungewoehnlich: "Ungewöhnlich", kritisch: "Kritisch",
};

/**
 * §4.3 — le TRAITEMENT GROUPÉ : « même Baustelle / équipe / FG / véhicule
 * / journée ». La Fahrgemeinschaft prime sur le véhicule, qui prime sur
 * la Baustelle : c'est l'ordre du plus précis au plus large.
 */
export function gruppierbar(anfragen = [], { nach = "auto" } = {}) {
  const je = new Map();
  for (const a of anfragen || []) {
    if (!a) continue;
    const si = a.schichtInfo || {};
    const datum = tag(a.datum || si.datum);
    if (!datum) continue;
    const fg = clean(a.fgId || si.fgId);
    const fz = clean(a.fahrzeugId || si.fahrzeugId);
    const bs = clean(si.baustelle || a.baustelle);
    // « auto » = le point commun le plus précis, pour traiter d'un bloc.
    // « baustelle » = qui roule au même endroit le même jour, pour juger
    // ce qu'une Fahrgemeinschaft aurait pu éviter.
    const anker = nach === "baustelle" ? (bs ? { art: "baustelle", wert: bs } : null)
      : fg ? { art: "fahrgemeinschaft", wert: fg }
        : fz ? { art: "fahrzeug", wert: fz }
          : bs ? { art: "baustelle", wert: bs } : null;
    if (!anker) continue;               // sans point commun, aucun groupe
    const k = `${datum}|${anker.art}|${norm(anker.wert)}`;
    if (!je.has(k)) je.set(k, { datum, art: anker.art, baustelle: bs,
      schluessel: anker.wert, anfragen: [] });
    je.get(k).anfragen.push(a);
  }
  const wort = { fahrgemeinschaft: "Fahrgemeinschaft", fahrzeug: "Fahrzeug", baustelle: "Baustelle" };
  return [...je.values()].filter((g) => g.anfragen.length > 1)
    .map((g) => ({ ...g, anzahl: g.anfragen.length,
      // Q26 : la somme du groupe est celle de l'argent ACCORDÉ (zéro compris).
      summe: R2(g.anfragen.reduce((s, a) => s + betragDerAnfrage(a), 0)),
      text: `${wort[g.art]} ${g.schluessel || "—"} · ${anzeigeTag(g.datum)}: ${g.anfragen.length} Anfragen` }))
    .sort((a, b) => b.anzahl - a.anzahl);
}

/**
 * §4.3 BELEGVERLUST — « max 1 par mois et par Mitarbeiter, saisie par le
 * Tank-Manager seul, Verlauf, PAS une dette automatique, PAS dans les
 * remboursements justifiés ». La fonction dit si c'est encore permis ;
 * elle ne crée jamais de créance.
 *  verlauf : [{ maId, monat }] — les pertes déjà déclarées.
 */
export function belegverlustPruefung({ maId, monat, verlauf = [], istTankManager = true } = {},
  regeln = null) {
  const R = plausiRegelnMitStandard(regeln);
  const m = String(monat || "").slice(0, 7);
  // 23.09.2026 (bloc BE) — UNE PERTE REPRISE NE COMPTE PLUS. `belegverlust-
  // Zuruecknehmen` ne supprime jamais l entree : il y ecrit `zurueckgenommenAm`
  // (repository.js, « Dieser Belegverlust ist bereits zurückgenommen »). Comptee
  // ici, la perte reprise consommait le droit du mois pour toujours, alors
  // que le code et la fiche promettent que le retrait rend le droit.
  const schonImMonat = (verlauf || []).filter((v) => v && !v.zurueckgenommenAm
    && norm(v.maId) === norm(maId) && String(v.monat || "").slice(0, 7) === m).length;
  const ueberGrenze = schonImMonat >= R.belegverlustProMonat;
  return {
    erlaubt: istTankManager && !ueberGrenze,
    schonImMonat,
    grenze: R.belegverlustProMonat,
    // Le nom du profil est celui de l'app (« Kraftstoff-Manager ») : deux
    // appellations pour la meme personne, et l'utilisateur cherche qui c'est.
    grund: !istTankManager ? "Belegverlust kann NUR der Kraftstoff-Manager erfassen"
      : ueberGrenze ? `bereits ${schonImMonat}× in ${m} — Grenze ${R.belegverlustProMonat}/Monat`
        : "",
    // deux garanties que le concept écrit noir sur blanc :
    erzeugtSchuld: false,          // jamais une dette automatique
    inErstattungStatistik: false,  // hors des remboursements justifiés
  };
}

/**
 * §4.3 PRÉVISION — coût probable du mois, dépassement, véhicules et
 * Baustellen les plus chers, potentiel Fahrgemeinschaft. Tout est
 * ESTIMÉ : une extrapolation n'est pas une facture.
 *  anfragen : [{ datum, betragFreigegeben|betragVorschlag, fahrzeugId?, schichtInfo? }]
 */
export function kraftstoffPrognose(anfragen = [], { budget = 0, tagImMonat = 0,
  tageImMonat = 30, heute = "", fahrzeugName = null } = {}) {
  // Q26 : « bisher diesen Monat » ne dit que l'argent réellement accordé —
  // un zéro accordé vaut zéro, exactement comme pour `betragDerAnfrage`.
  const wert = (a) => betragDerAnfrage(a);
  // AUD-D11-301 (04.11.2026) — « BISHER » NE COMPTE PAS DEMAIN. Mesuré :
  // 108,58 € « bisher diesen Monat » dont 1,48×3 (Schicht du 26.11) et 23,05
  // (Schicht du 06.11) pour un audit du 04.11 — puis 108,58 / (4/30) = 814,35 €
  // « hochgerechnet » : l'argent des Schichten À VENIR était multiplié par 7,5.
  // Avec `heute` (jour de Berlin, ISO), une Anfrage dont la Schicht est après
  // aujourd'hui sort de « bisher » et de la projection ; elle est rendue à
  // part (`vorab`, « bereits freigegeben für kommende Schichten »). Sans
  // `heute`, rien ne change (bancs historiques).
  const tagDer = (a) => tagIso((a && a.schichtInfo && a.schichtInfo.datum) || (a && a.datum) || "");
  const alle = (anfragen || []).filter(Boolean);
  const kommend = heute ? alle.filter((a) => { const t = tagDer(a); return !!t && t > heute; }) : [];
  const liste = heute ? alle.filter((a) => !kommend.includes(a)) : alle;
  const vorab = R2(kommend.reduce((s, a) => s + wert(a), 0));
  const bisher = R2(liste.reduce((s, a) => s + wert(a), 0));
  const anteil = tagImMonat > 0 && tageImMonat > 0 ? Math.min(1, tagImMonat / tageImMonat) : 0;
  const hochrechnung = anteil > 0 ? R2(bisher / anteil) : null;

  const summeJe = (schluessel) => {
    const m = new Map();
    for (const a of liste) {
      const k = clean(schluessel(a));
      if (!k) continue;
      m.set(k, R2((m.get(k) || 0) + wert(a)));
    }
    return [...m.entries()].map(([name, betrag]) => ({ name, betrag }))
      .sort((x, y) => y.betrag - x.betrag).slice(0, 5);
  };

  // ce qu'une Fahrgemeinschaft aurait pu éviter : plusieurs pleins pour la
  // même Baustelle le même jour — un seul aurait suffi. C'est un potentiel,
  // pas un gain acquis.
  const gruppen = gruppierbar(liste, { nach: "baustelle" });
  const fgPotenzial = R2(gruppen.reduce((s, g) => {
    const betraege = g.anfragen.map(wert).sort((x, y) => y - x);
    return s + betraege.slice(1).reduce((t, b) => t + b, 0);
  }, 0));

  return {
    bisher, hochrechnung, budget: R2(budget),
    ueberschreitung: budget > 0 && hochrechnung != null ? R2(hochrechnung - budget) : null,
    ueberBudget: budget > 0 && hochrechnung != null && hochrechnung > budget,
    // AUD-D11-302 (04.11.2026) : la clé reste l'id (deux véhicules homonymes ne
    // se fondent pas), le NOM affiché vient de `fahrzeugName` — l'écran
    // montrait « vt2609-fz-08 », un identifiant technique.
    teuersteFahrzeuge: summeJe((a) => a.fahrzeugId || (a.schichtInfo || {}).fahrzeugId)
      .map((x) => (fahrzeugName ? { ...x, id: x.name, name: fahrzeugName(x.name) || x.name } : x)),
    vorab, vorabAnzahl: kommend.length,
    teuersteBaustellen: summeJe((a) => (a.schichtInfo || {}).baustelle || a.baustelle),
    fgPotenzial, fgGruppen: gruppen.length,
    art: "geschaetzt",
  };
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 6) — LE JOUR, QUELLE QUE SOIT SA
//  FORME. `schichtInfo.datum` est écrit au dépôt par `dateLabel`
//  (« 07.10.26 ») ; la règle ③ le collait à « T12:00:00 » et obtenait une
//  date invalide, donc jamais de point. Même lecture que `monatAus`
//  (repository.js) : ISO d'abord, sinon jour-mois-année (les six locales de
//  la maison écrivent le jour en premier), année sur 2 ou 4 chiffres. Ce qui
//  ne se lit pas rend "" — le doute ne fabrique pas de soupçon.
//  Déclaration de fonction (hissée) : aucune ligne plus haut ne bouge.
// ------------------------------------------------------------
function tagIso(d) {
  const s = String(d || "").trim();
  // BA-05 / K-04 (M2.audit-flotte) : un INSTANT (« 2026-10-08T22:30:00Z ») se lit au jour de Berlin,
  // pas coupé en UTC — un Beleg déposé à 00:30 appartient au jour qui commence.
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$/.test(s)) return berlinTag(s) || s.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/);
  if (!m || !(+m[2] >= 1 && +m[2] <= 12) || !(+m[1] >= 1 && +m[1] <= 31)) return "";
  const jahr = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  return `${jahr}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
