// ============================================================
//  TANKGELD ODER UNTERKUNFT — le lien entre le carburant et le logement.
//  Wortlaut 269 : le message de la Chefin, transmis par Proprietaire le 30.09.
//
//  CE QU'ELLE DEMANDE, dans ses mots :
//   « Si vous voyez qu'on a planifié quelqu'un et qu'il vous demande déjà
//     pour le Tank : 2 jours 150 €, 3 jours 200 ou 250 €, 4 jours 350 €, ça
//     doit attirer votre attention. »
//   « est-ce que ça vaut vraiment la peine de lui donner le Tank pour faire
//     cette route tous les jours, ou est-ce qu'il vaut mieux lui prendre une
//     Unterkunft et lui donner seulement le Tank pour l'aller au début et le
//     retour à la fin ? »
//   « Ce contrôle doit être fait avant de se mettre à überweisen. »
//   « Un Mitarbeiter ne peut pas conduire du lundi au dimanche, chaque jour,
//     avec un trajet aller et un trajet retour. »
//   « cette réflexion-là, quelqu'un d'autre doit aussi pouvoir la faire. »
//
//  CE QUE CE FICHIER FAIT. Il ne devine aucun prix de carburant et aucune
//  règle de trajet : il lit l'ARGENT RÉELLEMENT DEMANDÉ (les Anfragen du
//  module Kraftstoff) et le PLAN (les jours où l'homme est planifié sur la
//  Baustelle). De ces deux faits il tire :
//   ① l'ALERTE : tant de jours, tant d'euros cette semaine ;
//   ② la COMPARAISON de la Chefin : tous les jours aller et retour, contre
//     une Unterkunft plus UN aller au début et UN retour à la fin ;
//   ③ le PRIX DE BASCULE : jusqu'à combien une Unterkunft est plus
//     intéressante, au total et par nuit. On ne connaît pas le prix d'une
//     Unterkunft qu'on n'a pas encore cherchée : on dit donc à partir de
//     quand elle vaut la peine, pas ce qu'elle coûte ;
//   ④ le REPOS : trop de jours d'affilée à faire la route, une raison en
//     soi, même quand l'argent ne tranche pas.
//
//  LES RÈGLES DE LA MAISON, INCHANGÉES :
//   · aucune valeur inventée : sans demande de Tank et sans plan, pas de
//     chiffre ; `null` n'est pas zéro ;
//   · les seuils viennent des EXEMPLES de la Chefin et restent des
//     propositions marquées, à confirmer par JOSAN (même marque que la
//     clause 224) ;
//   · rien ne se réserve et rien ne se refuse ici : l'app signale et
//     calcule, l'humain décide, et son choix se trace (la Notiz de la
//     Freigabe, ou la Unterkunft-Entscheidung).
//   · aucune adresse ne sort d'ici : on lit des montants, des jours et des
//     noms de Baustelle, jamais un domicile.
// ============================================================
import { clean, euro, gleicherName, anzahlText, namensSchluessel } from "../../lib/format.js";
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { periodenKey, betragDerAnfrage, schichtKoordinaten, kmDerAnfrage, rund2,
  GENEHMIGT_STATUS } from "../kraftstoff/logic.js";
import { tageInFolge, naechteRechnen, istNachtschicht, fahrtKosten,
  bestaetigungStand, bestaetigungText } from "./entscheidung.js";

/** Les seuils, tirés des exemples de la Chefin (Wortlaut 269) :
 *  « 2 jours 150 € » est déjà un cas qui doit attirer l'attention ; « 400 ou
 *  500 € de Tank pour un Mitarbeiter en une semaine » est ce qu'il faut
 *  éviter ; « du lundi au dimanche, chaque jour » est ce qu'un homme ne
 *  doit pas conduire. Le repos à partir de cinq jours d'affilée est une
 *  proposition, pas une citation, et se nomme comme telle. */
export const TANK_PRUEFUNG_STANDARD = Object.freeze({
  tankAufmerksamkeitAbEuro: 150,
  tankAufmerksamkeitAbTagen: 2,
  tankHochAbEuro: 400,
  ruheHinweisAbTagenInFolge: 5,
  // DÉCISION 47 du 01.10.2026 — LE REPOS D'UN PASSAGER.
  // « Il se déclenche, à un seuil plus élevé que pour un conducteur, et sa
  // phrase dit qu'il est passager. Trois heures de route par jour fatiguent
  // un passager, mais pas comme celui qui tient le volant. Le supprimer
  // nierait la fatigue, le garder identique prêterait au passager un volant
  // qu'il n'a pas. Le seuil en jours est un paramètre, et son défaut est le
  // double de celui du conducteur. »
  // Le paramètre est le FACTEUR et non un second nombre de jours : ainsi,
  // changer le seuil du conducteur déplace celui du passager avec lui, et
  // les deux ne peuvent pas se contredire. Retour en arrière : poser 1.
  ruheMitfahrerFaktor: 2,
});

export const TANK_PRUEFUNG_FELDER = Object.freeze(Object.keys(TANK_PRUEFUNG_STANDARD));

/** Le nom allemand de chaque seuil, pour l'écran des paramètres. */
export const TANK_PARAM_TEXT = Object.freeze({
  tankAufmerksamkeitAbEuro: "Tankgeld-Hinweis ab (€ je Woche)",
  tankAufmerksamkeitAbTagen: "Tankgeld-Hinweis ab (Tage)",
  tankHochAbEuro: "Tankgeld dringend ab (€ je Woche)",
  ruheHinweisAbTagenInFolge: "Ruhe-Hinweis ab (Tage täglich pendeln in Folge)",
  ruheMitfahrerFaktor: "Ruhe-Hinweis für Mitfahrer: Faktor auf die Tage (Entscheidung 47)",
});

/** Les seuils lus dans les règles de la décision Unterkunft (la même clé,
 *  `unterkunftEntscheidungRegelnRepository`), sinon les propositions. Une
 *  valeur illisible ne remplace pas une valeur lisible. */
export function tankParameter(regeln) {
  const r = regeln && typeof regeln === "object" ? regeln : {};
  const out = { ...TANK_PRUEFUNG_STANDARD };
  for (const k of TANK_PRUEFUNG_FELDER) {
    const n = Number(r[k]);
    if (r[k] != null && r[k] !== "" && Number.isFinite(n) && n > 0) out[k] = n;
  }
  return out;
}

/** Chaque seuil avec sa marque (clause 273 : tranchés par Proprietaire ; une
 *  confirmation de JOSAN par les paramètres se dit par-dessus). */
export function tankParameterMarken(regeln) {
  const P = tankParameter(regeln);
  // WORTLAUT 273 : Proprietaire a tranché ces quatre seuils le 30.09 (« tu
  // tranches selon ton Vorschlag »). Ils ne sont plus une proposition ; une
  // confirmation de JOSAN plus récente, posée par les paramètres, se dit
  // par-dessus. La marque « Vorschlag » reste celle des seuils de la clause
  // 224, qui ne sont pas tranchés ici.
  //
  // DÉCISION 37 : l'état de cette confirmation se lit chez `entscheidung.js`
  // et nulle part ailleurs. Deux lectures du même champ finiraient par dire
  // deux jours différents, et c'est le genre d'écart que personne ne voit.
  const stand = bestaetigungStand(regeln);
  const E = TANK_SCHWELLEN_ENTSCHIEDEN;
  return TANK_PRUEFUNG_FELDER.map((feld) => ({
    feld, wert: P[feld],
    marke: "bestaetigt",
    text: stand.bestaetigt ? bestaetigungText(stand)
      : `Entschieden von ${E.von} am ${E.am} (Wortlaut ${E.klausel})`,
  }));
}

export const TANK_SCHWELLEN_ENTSCHIEDEN = Object.freeze({ am: "30.09.2026", von: "Proprietaire", klausel: 273 });

// ------------------------------------------------------------
//  ① LES FAITS : le jour d'une demande, la Baustelle, l'homme.
// ------------------------------------------------------------
/** Le jour ISO qu'une demande de Tank concerne. D'abord le PLAN (la Schicht
 *  désignée par `schichtId` dans sa semaine), sinon le jour du dépôt. Le
 *  libellé affiché (`schichtInfo.datum`) n'est pas relu : c'est un texte
 *  mis en forme, pas une date. */
export function tankTagIso(a, weeks = []) {
  // r3638 TEMPO (01.11.2026, Profil Deploy kraftstoff/fuel) : gemerkt je (Wochen-Array, Anfrage) —
  // der Leitstand fragt jede Anfrage bei jeder Prüfung jeder offenen Anfrage neu. Neue Wochen /
  // neue Anfrage (neues Objekt) = neue Rechnung. Ergebnis ist ein Text (unveränderlich).
  // GRENZE (R73 A1) : der Schlüssel ist die Objekt-Identität. Abgesichert (billig) : eine andere
  //   Länge des Wochen-Arrays (push/splice an Ort und Stelle) und ein anderes schichtId/createdAt der
  //   Anfrage rechnen neu. NICHT abgesichert : eine Woche, die an Ort und Stelle umgeschrieben wird
  //   (w.tag / w.monday) — die App ersetzt Wochen immer durch neue Objekte (React-State) ; wer das
  //   nicht tut, bekommt den alten Tag (Pin : r3638-tempo-tankgeld-memo.test.js).
  if (a && typeof a === "object" && Array.isArray(weeks)) {
    let je = TAG_MERK.get(weeks);
    if (!je || je.n !== weeks.length) { je = { n: weeks.length, m: new WeakMap() }; TAG_MERK.set(weeks, je); }
    const e = je.m.get(a);
    if (e && e.sid === a.schichtId && e.c === a.createdAt) return e.r;
    const r = tankTagIsoRoh(a, weeks);
    je.m.set(a, { sid: a.schichtId, c: a.createdAt, r });
    return r;
  }
  return tankTagIsoRoh(a, weeks);
}
const TAG_MERK = new WeakMap();
function tankTagIsoRoh(a, weeks = []) {
  if (!a) return "";
  const k = schichtKoordinaten(a.schichtId);
  if (k) {
    const w = (weeks || []).find((x) => x && x.tag === k.tag);
    const d = w ? dayDate(w.monday, k.d) : null;
    if (d) return isoDay(d);
  }
  const c = clean(a.createdAt);
  // R33 : `createdAt` est un horodatage UTC (toISOString) — déposée lundi à
  // 00:30 à Berlin, la demande en tranchait « dimanche », donc la semaine
  // d'avant. Le jour est celui de Berlin (`berlinTag`, comme `periodenKey`).
  if (/^\d{4}-\d{2}-\d{2}T/.test(c)) return berlinTag(c) || c.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}/.test(c) ? c.slice(0, 10) : "";
}

/** La Baustelle d'une demande : celle de la Schicht, sinon la primaire. */
export function tankBaustelle(a) {
  if (!a) return "";
  const s = clean(a.schichtInfo && a.schichtInfo.baustelle);
  if (s) return s;
  const p = (a.baustellen || []).find((b) => b && b.primaer) || (a.baustellen || [])[0];
  return clean(p && p.baustelle);
}

/** Même homme ? L'identifiant d'abord, le nom de la maison ensuite. */
function derselbe(a, maId, name) {
  if (!a) return false;
  if (clean(maId) && clean(a.maId)) return clean(a.maId) === clean(maId);
  return !!clean(name) && gleicherName(a.name, name);
}

/** r3638 TEMPO (01.11.2026, Profil Deploy kraftstoff/fuel :502/:633) — die Anfragen, die `derselbe`
 *  überhaupt treffen KÖNNEN, in ihrer Reihenfolge : ein Index je Anfragen-Array (Id, Name). Jede
 *  Prüfung lief sonst durch ALLE Anfragen ; die Schleifen prüfen `derselbe` weiter selbst, der Index
 *  ist nur eine Obermenge (Id gleich ; ohne Id der Name ; ohne gesuchte Id jeder gleiche Name). */
const KAND_MERK = new WeakMap();
function kandidaten(anfragen, maId, name) {
  if (!Array.isArray(anfragen)) return anfragen || [];
  // GRENZE (R73 A1) : je Array-Identität ; eine andere Länge (push an Ort und Stelle) baut neu.
  //   Eine Anfrage, deren maId/name an Ort und Stelle umgeschrieben wird, bleibt im alten Fach.
  let ix = KAND_MERK.get(anfragen);
  if (!ix || ix.n !== anfragen.length) {
    ix = { n: anfragen.length, id: new Map(), name: new Map(), nameOhneId: new Map() };
    const dazu = (m, k, i) => { const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); };
    anfragen.forEach((a, i) => {
      if (!a) return;
      const id = clean(a.maId), nk = namensSchluessel(a.name);
      if (id) dazu(ix.id, id, i); else dazu(ix.nameOhneId, nk, i);
      dazu(ix.name, nk, i);
    });
    KAND_MERK.set(anfragen, ix);
  }
  const id = clean(maId), nk = clean(name) ? namensSchluessel(name) : null;
  let idx;
  if (id) idx = [...(ix.id.get(id) || []), ...((nk !== null && ix.nameOhneId.get(nk)) || [])].sort((x, y) => x - y);
  else idx = nk !== null ? (ix.name.get(nk) || []) : [];
  return idx.map((i) => anfragen[i]);
}

/** Une demande de TRAJET vers la Baustelle compte ; une Besonderheit
 *  (matériel à chercher, course particulière) n'est pas un trajet domicile
 *  chantier et ne se compare pas à un lit. Un refus ne coûte rien. */
const zaehlt = (a) => !!a && a.status !== "abgelehnt" && !a.besonderheit;

/** Les jours où l'homme est PLANIFIÉ sur cette Baustelle, dans toutes les
 *  semaines chargées. Un jour annulé (Storniert, Ausfall) ne compte pas :
 *  personne n'y roule. L'horaire dit si c'est la nuit. */
export function planTageAufBaustelle({ weeks = [], maName = "", baustelle = "" } = {}) {
  // r3638 TEMPO (01.11.2026, Profil Deploy kraftstoff/fuel :172) : gemerkt je (Wochen-Array, Name,
  // Baustelle) — jede Prüfung lief durch alle Wochen × Blöcke × 7 Tage × Personen. Neues Wochen-Array
  // = neue Rechnung ; der Aufrufer bekommt eine eigene Kopie der Tage (er darf sie verändern).
  // GRENZE (R73 A1) : je Array-Identität ; eine andere Länge (push/splice an Ort und Stelle) rechnet
  //   neu. Ein Block/Tag, der an Ort und Stelle umgeschrieben wird, bleibt gemerkt (die App ersetzt
  //   Wochen durch neue Objekte ; Pin : r3638-tempo-tankgeld-memo.test.js).
  if (!Array.isArray(weeks)) return planTageAufBaustelleRoh({ weeks, maName, baustelle });
  let je = PLAN_MERK.get(weeks);
  if (!je || je.n !== weeks.length) { je = { n: weeks.length, m: new Map() }; PLAN_MERK.set(weeks, je); }
  const k = String(maName ?? "") + "\u0001" + String(baustelle ?? "");
  let r = je.m.get(k); if (!r) { r = planTageAufBaustelleRoh({ weeks, maName, baustelle }); je.m.set(k, r); }
  return { tage: r.tage.slice(), nacht: r.nacht };
}
const PLAN_MERK = new WeakMap();
function planTageAufBaustelleRoh({ weeks = [], maName = "", baustelle = "" } = {}) {
  const tage = new Set();
  let nacht = null;
  const bs = clean(baustelle).toLowerCase();
  if (!clean(maName) || !bs) return { tage: [], nacht: null };
  for (const w of weeks || [])
    for (const b of (w && w.blocks) || [])
      for (let d = 0; d < 7; d++) {
        const titel = clean(b.titles && b.titles[d]);
        if (!titel || titel.toLowerCase() !== bs) continue;
        const info = (b.days && b.days[d]) || null;
        if (niemandVorOrt((info && info.status) || "")) continue;
        const dabei = (b.pers || []).some((p) => {
          const pd = p && p.perDay && p.perDay[d];
          return pd && gleicherName(pd.abgerechnet || pd.gemeldet || "", maName);
        });
        if (!dabei) continue;
        const dt = dayDate(w.monday, d);
        if (!dt) continue;
        tage.add(isoDay(dt));
        const n = istNachtschicht(info && info.uhrzeit);
        if (n === true) nacht = true; else if (n === false && nacht == null) nacht = false;
      }
  return { tage: [...tage].sort(), nacht };
}

// ------------------------------------------------------------
//  ② LE TANK DE LA SEMAINE, en euros réels.
// ------------------------------------------------------------
/** Ce que cet homme a demandé en Tank dans la semaine ISO de `tagIso`, sur
 *  cette Baustelle : la somme (freigegeben si tranché, sinon le Vorschlag,
 *  la même règle que le Statistiker), les jours distincts, le nombre de
 *  demandes, les kilomètres. `proTag` est la moyenne par jour roulé : c'est
 *  ce que coûte UN aller et UN retour. */
export function tankDerWoche({ anfragen = [], weeks = [], maId = "", maName = "", baustelle = "", tagIso = "" } = {}) {
  const woche = tagIso ? periodenKey(tagIso + "T12:00:00", "woche") : null;
  const bs = clean(baustelle).toLowerCase();
  const tage = new Set();
  let summe = 0, anzahl = 0, km = 0, kmBekannt = true, ohneBetrag = 0;
  if (woche)
    for (const a of kandidaten(anfragen, maId, maName)) {   // r3638 TEMPO : nur, wer `derselbe` sein kann (Obermenge, Reihenfolge gleich)
      if (!zaehlt(a) || !derselbe(a, maId, maName)) continue;
      if (bs && tankBaustelle(a).toLowerCase() !== bs) continue;
      const t = tankTagIso(a, weeks);
      if (!t || periodenKey(t + "T12:00:00", "woche") !== woche) continue;
      tage.add(t);
      summe = rund2(summe + betragDerAnfrage(a));
      if (!(betragDerAnfrage(a) > 0)) ohneBetrag += 1;   // A4 (23.12) : montant pas encore connu ≠ 0 €
      anzahl += 1;
      const k = kmDerAnfrage(a);
      if (k == null) kmBekannt = false; else km = rund2(km + k);
    }
  const n = tage.size;
  return {
    woche, summe, ohneBetrag, tage: n, tageListe: [...tage].sort(), anzahl,
    km: kmBekannt ? km : null,
    proTag: n > 0 && summe > 0 ? rund2(summe / n) : null,
  };
}

/** Le coût d'un jour de trajet sur cette ligne, appris du PASSÉ, pour
 *  regarder AVANT le Plan (« Avant de faire le Plan, on doit regarder »).
 *  La moyenne par jour roulé de toutes les demandes de cet homme vers cette
 *  Baustelle. Sans aucune demande passée : `null`, on ne devine pas. */
export function tankProTagAusVerlauf({ anfragen = [], weeks = [], maId = "", maName = "", baustelle = "" } = {}) {
  const bs = clean(baustelle).toLowerCase();
  const jeTag = new Map();
  for (const a of kandidaten(anfragen, maId, maName)) {   // r3638 TEMPO : nur, wer `derselbe` sein kann (Obermenge, Reihenfolge gleich)
    if (!zaehlt(a) || !derselbe(a, maId, maName)) continue;
    if (!bs || tankBaustelle(a).toLowerCase() !== bs) continue;
    const t = tankTagIso(a, weeks);
    if (!t) continue;
    jeTag.set(t, rund2((jeTag.get(t) || 0) + betragDerAnfrage(a)));
  }
  const werte = [...jeTag.values()].filter((v) => v > 0);
  if (!werte.length) return { proTag: null, tage: 0 };
  return { proTag: rund2(werte.reduce((s, v) => s + v, 0) / werte.length), tage: werte.length };
}

// ------------------------------------------------------------
//  ③ LA COMPARAISON DE LA CHEFIN, et le prix de bascule.
// ------------------------------------------------------------
/** Tous les jours aller et retour, contre une Unterkunft plus UN aller au
 *  début et UN retour à la fin.
 *
 *    pendeln        = jours planifiés × Tank d'un jour
 *    mit Unterkunft = Tank d'un jour (l'aller du début + le retour de la fin)
 *                     + le prix de l'Unterkunft
 *    lohnt bis      = pendeln − Tank d'un jour
 *
 *  Une Unterkunft qui coûte MOINS que `lohntBisEuro` pour la période est
 *  plus intéressante. Par nuit : `lohntBisProNacht`. Avec un prix connu
 *  (`unterkunftEuro`), l'économie se chiffre ; sans lui, on donne la
 *  bascule et rien d'autre. */
export function tankVergleich({ proTag = null, planTage = 0, nachtSchicht = false, unterkunftEuro = null } = {}) {
  const t = Math.trunc(Number(planTage)) || 0;
  const p = Number(proTag);
  const naechte = naechteRechnen({ tage: t, nachtSchicht: nachtSchicht === true });
  // ============================================================
  //  BUGS-947 · S199-8 — LE MOTIF DIT CE QUI MANQUE VRAIMENT.
  //
  //  `grund` ne regardait que `proTag == null` : dès qu'un Tank était dit
  //  mais illisible (0, négatif, « k.A. » → NaN), le refus sortait avec
  //  « keine_tage » — et l'écran annonçait « aucun jour planifié » alors que
  //  les jours étaient là et que c'était le PRIX qui manquait. L'homme
  //  cherchait au mauvais endroit. Le motif suit donc la cause : tant que le
  //  Tank d'un jour n'est pas un nombre utilisable, c'est lui qui manque ;
  //  « keine_tage » ne reste que pour le seul cas où il l'est et où la
  //  période est vide.
  // ============================================================
  if (proTag == null || !Number.isFinite(p) || p <= 0 || t <= 0)
    return { bekannt: false,
      grund: proTag == null || !Number.isFinite(p) || p <= 0 ? "tank_unbekannt" : "keine_tage",
      pendelnEuro: null, anAbreiseEuro: null, lohntBisEuro: null, lohntBisProNacht: null,
      naechte, ersparnisEuro: null, formel: "" };
  const pendeln = rund2(t * p);
  const anAbreise = rund2(p);
  const lohntBis = rund2(pendeln - anAbreise);
  const n = naechte.naechte;
  const proNacht = n > 0 ? rund2(lohntBis / n) : null;
  const u = Number(unterkunftEuro);
  const mitPreis = unterkunftEuro != null && Number.isFinite(u) && u >= 0;
  return {
    bekannt: true, grund: null,
    pendelnEuro: pendeln, anAbreiseEuro: anAbreise,
    lohntBisEuro: lohntBis, lohntBisProNacht: proNacht, naechte,
    ersparnisEuro: mitPreis ? rund2(pendeln - (anAbreise + u)) : null,
    formel: `${t} × ${euro(p)} = ${euro(pendeln)} täglich pendeln`
      + ` ; mit Unterkunft nur Hin am Anfang und Zurück am Ende ≈ ${euro(anAbreise)}`,
  };
}

// ------------------------------------------------------------
//  ③ bis LE SIGNAL AVANT LE PLAN (concept du 30.09, §2).
// ------------------------------------------------------------
/** Le même jugement que la Freigabe, mais AVANT qu'une demande n'arrive :
 *  le coût d'un jour de route appris des demandes passées, multiplié par les
 *  jours planifiés, et les jours d'affilée pour le repos. « Un signal
 *  important dans l'une des deux familles peut suffire. »
 *
 *  Sans Tank connu, la famille Coût se tait (on ne devine pas un montant) ;
 *  la famille Repos parle quand même, parce que les jours se comptent. */
export function planSignal({ proTag = null, planTage = 0, nachtSchicht = false,
  unterkunftVorhanden = null, unterkunftAndereBaustelle = null,
  kostenQuelle = null, regeln = null } = {}) {
  const P = tankParameter(regeln);
  const t = Math.trunc(Number(planTage)) || 0;
  const vergleich = tankVergleich({ proTag, planTage: t, nachtSchicht });
  const gruende = [];
  const kosten = vergleich.bekannt && t >= P.tankAufmerksamkeitAbTagen
    && vergleich.pendelnEuro >= P.tankAufmerksamkeitAbEuro;
  if (kosten)
    gruende.push(`täglich pendeln ≈ ${euro(vergleich.pendelnEuro)} für ${anzahlText(t, "Tag", "Tage")}`
      + (vergleich.lohntBisEuro > 0 ? ` ; Unterkunft lohnt sich bis ${euro(vergleich.lohntBisEuro)}` : ""));
  // 01.10.2026 — UN LIT AILLEURS N'EST PAS UN LIT ICI (logic.js,
  // `bettFuerBaustelle`). Il ne tait donc NI le signal de coût NI celui de
  // repos : l'homme fait bien la route chaque jour, seulement il la fait
  // depuis ce lit-là. Le fait se dit, parce qu'il déplace le point de départ
  // de la comparaison — et il ne porte aucun reproche.
  if (unterkunftAndereBaustelle && t > 0 && (kosten || t >= P.ruheHinweisAbTagenInFolge))
    gruende.push("Unterkunft vorhanden, aber für eine andere Baustelle"
      + `${clean(unterkunftAndereBaustelle.baustelle) ? ` (${clean(unterkunftAndereBaustelle.baustelle)})` : ""}`
      + " — die Fahrt beginnt dort, nicht zu Hause");
  // 01.10.2026 — LE SILENCE DU COÛT S'EXPLIQUE. Un passager n'a pas de coût
  // de route à lui (concept §8) : la famille Coût se tait, et elle DIT
  // pourquoi, sinon son silence se lit comme « rien à signaler ».
  if (kostenQuelle === "mitfahrer" && t > 0)
    gruende.push("Mitfahrer: der Kraftstoff gehört zur Fahrt des Fahrers"
      + " — für ihn entsteht kein eigener Fahrtpreis");
  // DÉCISION 47 du 01.10.2026 — LE SEUIL DU PASSAGER EST PLUS HAUT, PAS ABSENT.
  // « Trois heures de route par jour fatiguent un passager, mais pas comme
  // celui qui tient le volant. Le supprimer nierait la fatigue, le garder
  // identique prêterait au passager un volant qu'il n'a pas. » Le facteur est
  // un paramètre (défaut 2), appliqué au seuil du conducteur : les deux
  // seuils ne peuvent donc pas se contredire, et changer celui du conducteur
  // déplace celui du passager avec lui.
  const ruheSchwelle = kostenQuelle === "mitfahrer"
    ? Math.max(1, Math.round(P.ruheHinweisAbTagenInFolge * (Number(P.ruheMitfahrerFaktor) || 1)))
    : P.ruheHinweisAbTagenInFolge;
  const ruhe = !unterkunftVorhanden && t >= ruheSchwelle;
  // 01.10.2026 — LE MOT JUSTE POUR UN PASSAGER. La clause 269 ④ parle de
  // celui qui CONDUIT (« un Mitarbeiter ne conduit pas du lundi au dimanche,
  // chaque jour, aller et retour »). Écrire « fahren » à un passager lui prête
  // un volant qu'il n'a pas.
  //
  // LA QUESTION QUE CE COMMENTAIRE LAISSAIT OUVERTE EST TRANCHÉE. J'avais
  // écrit ici « que ce signal doive se déclencher du tout pour un passager
  // est une question de conception, posée à Proprietaire, pas tranchée ici ».
  // Elle l'est : décision 47, « il se déclenche, à un seuil plus élevé que
  // pour un conducteur, et sa phrase dit qu'il est passager ». Un commentaire
  // qui dit « ouvert » quand c'est décidé est une fausse affirmation dans le
  // code, et elle ferait hésiter la prochaine main.
  const alsMitfahrer = kostenQuelle === "mitfahrer";
  if (ruhe)
    gruende.push(alsMitfahrer
      ? `${t} Tage in Folge täglich hin und zurück, als Mitfahrer: er fährt nicht selbst,`
        + ` die Zeit von zu Hause weg bleibt dieselbe (Schwelle für Mitfahrer: ${ruheSchwelle} Tage)`
      : (t >= 7
        ? `${t} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren`
        : `${t} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen`));
  const aktiv = !unterkunftVorhanden && (kosten || ruhe);
  const stark = aktiv && (ruhe || (vergleich.pendelnEuro || 0) >= P.tankHochAbEuro);
  // ------------------------------------------------------------
  //  DÉCISION 50 du 01.10.2026 — LA RAISON SORT DE L'INFOBULLE.
  //
  //  Mesuré en production le 01.10 : les raisons du repère ⛽ du Wochenplan
  //  vivaient UNIQUEMENT dans son attribut `title`. Au bureau la souris les
  //  montre ; sur un téléphone un `title` n'existe pas pour un doigt. Le
  //  planificateur lisait « Unterkunft prüfen » et jamais POURQUOI — or le
  //  pourquoi est tout l'objet du repère.
  //
  //  `kurz` est donc la raison NOMMÉE en une ligne, pour l'écran ; `gruende`
  //  reste le détail complet, pour l'infobulle au bureau. Les deux vivent
  //  ICI, dans la couche pure, et non dans le JSX : une phrase que l'homme
  //  lit se juge au banc comme un montant.
  //
  //  Elle porte le CHIFFRE qui décide, pas seulement le nom de la famille :
  //  « 500,00 € pour 5 Tage » dit à celui qui planifie ce qu'il risque,
  //  « Kosten » ne lui dit rien.
  // ------------------------------------------------------------
  //  ET ELLE SE TAIT QUAND LE SIGNAL SE TAIT. Trouvé par son propre banc :
  //  `kosten` se calcule sans regarder le lit d'ici, si bien qu'un homme
  //  LOGÉ sur place rendait encore « 450,00 € Tank für 5 Tage » alors que
  //  `aktiv` valait faux. L'écran ne le montrait pas, puisqu'il ne rend rien
  //  sans `aktiv` — mais un champ qui porte une raison pendant que le signal
  //  dit « rien à signaler » finit par être affiché ailleurs sans sa garde.
  //  Une seule vérité par objet : pas de signal, pas de raison.
  const kurz = !aktiv ? "" : [
    kosten ? `${euro(vergleich.pendelnEuro)} Tank für ${anzahlText(t, "Tag", "Tage")}` : null,
    ruhe ? (alsMitfahrer ? `${t} Tage in Folge unterwegs` : `${t} Tage in Folge am Steuer`) : null,
    alsMitfahrer && !kosten ? "Mitfahrer: kein eigener Fahrtpreis" : null,
    unterkunftAndereBaustelle && (kosten || ruhe) ? "Bett auf einer anderen Baustelle" : null,
  ].filter(Boolean).join(" · ");
  return { aktiv, stark, stufe: !aktiv ? "keine" : (stark ? "hoch" : "hinweis"), kurz,
    mitfahrer: alsMitfahrer,
    // Le seuil de repos RÉELLEMENT appliqué, rendu pour qu'un banc le juge et
    // pour que l'écran puisse le dire. Un seuil qu'on ne peut pas lire ne se
    // vérifie pas (décision 47).
    ruheSchwelle,
    familien: [kosten ? "kosten" : null, ruhe ? "ruhe" : null].filter(Boolean),
    gruende, vergleich };
}

/** La distance aller qu'une demande de Tank a déjà fait calculer pour cet
 *  homme vers cette Baustelle (`kmEinfach`, calculée par la route au dépôt).
 *  La plus récente fait foi. Aucune : `null`. Le domicile ne sort pas d'ici,
 *  seulement un nombre de kilomètres. */
export function kmEinfachAusAnfragen({ anfragen = [], maId = "", maName = "", baustelle = "" } = {}) {
  const bs = clean(baustelle).toLowerCase();
  const mit = (anfragen || [])
    .filter((a) => zaehlt(a) && derselbe(a, maId, maName) && bs && tankBaustelle(a).toLowerCase() === bs
      && a.kmEinfach != null && Number(a.kmEinfach) > 0)
    .sort((x, y) => clean(y.createdAt).localeCompare(clean(x.createdAt)));
  return mit.length ? rund2(Number(mit[0].kmEinfach)) : null;
}

/** REVUE DU 30.09 — « Avant de faire le Plan, on doit regarder : celui-ci
 *  habite où ? La Baustelle est où ? … Ça va représenter telle ou telle
 *  somme. » Le signal Coût ne parlait qu'avec un historique de Tank : un
 *  homme envoyé pour la première fois sur un chantier lointain passait sans
 *  un mot. Le coût d'UN jour de route se tire donc, dans cet ordre :
 *   1. des demandes de Tank passées sur cette ligne (le fait) ;
 *   2. sinon de la distance mesurée × la règle de trajet (clause 273 ②).
 *  Sans l'un ni l'autre, `null` : on ne devine pas. La source est rendue.
 *
 *  01.10.2026 — `nurMitfahrer` FERME LA SECONDE BRANCHE. Elle suppose que
 *  l'homme CONDUIT ; pour celui qui monte à côté elle est fausse deux fois :
 *  il ne paie rien, et le carburant de cette voiture est déjà compté chez son
 *  conducteur. Une voiture de quatre faisait apparaître la même route quatre
 *  fois (concept §8, « carburant par véhicule et trajet »). La PREMIÈRE
 *  branche reste ouverte : s'il a lui-même déposé des demandes de Tank, c'est
 *  un fait sur lui, et un fait ne se raye pas au nom d'une règle. */
export function tagesKosten({ verlaufProTag = null, kmEinfach = null, regeln = null,
  nurMitfahrer = false } = {}) {
  if (verlaufProTag != null && Number(verlaufProTag) > 0)
    return { proTag: rund2(Number(verlaufProTag)), quelle: "tank" };
  if (nurMitfahrer === true)
    return { proTag: null, quelle: "mitfahrer",
      formel: "Mitfahrer: der Kraftstoff gehört zur Fahrt des Fahrers, nicht zu ihm" };
  const f = fahrtKosten({ distanzKm: kmEinfach, fahrten: 1, regeln });
  if (f.betrag != null && f.betrag > 0) return { proTag: f.betrag, quelle: "regel", formel: f.formel };
  return { proTag: null, quelle: null };
}

/** LE REPÈRE DU WOCHENPLAN (clause 273 ③ : « le planning prévient » ;
 *  concept §9 : « Le Wochenplan affiche un indicateur simple »). Pour un
 *  homme, une Baustelle et un jour du plan : le bloc de jours d'affilée qui
 *  contient ce jour, et le même `planSignal` que l'onglet Entscheidung. Il
 *  ne bloque rien ; il dit pourquoi regarder. */
export function wochenplanSignal({ weeks = [], anfragen = [], maId = "", maName = "", baustelle = "",
  tagIso = "", kmEinfach = null, regeln = null,
  unterkunftVorhanden = null, unterkunftAndereBaustelle = null,
  // 01.10.2026 : le rôle du jour dans la voiture (fahrgemeinschaft/logic.js,
  // `rolleAufTagen`). Un passager n'a pas de coût de route à lui.
  nurMitfahrer = false } = {}) {
  const plan = planTageAufBaustelle({ weeks, maName, baustelle });
  const folge = tageInFolge(plan.tage);
  const bloc = folge.bloecke.find((b) => b.von <= tagIso && tagIso <= b.bis) || null;
  if (!bloc) return { aktiv: false, stufe: "keine", gruende: [], familien: [] };
  const tage = plan.tage.filter((t) => t >= bloc.von && t <= bloc.bis).length;
  const verlauf = tankProTagAusVerlauf({ anfragen, weeks, maId, maName, baustelle });
  const kosten = tagesKosten({ verlaufProTag: verlauf.proTag, kmEinfach, regeln, nurMitfahrer });
  const s = planSignal({ proTag: kosten.proTag, planTage: tage, nachtSchicht: plan.nacht === true,
    unterkunftVorhanden, unterkunftAndereBaustelle, kostenQuelle: kosten.quelle, regeln });
  return { ...s, tage, von: bloc.von, bis: bloc.bis, kostenQuelle: kosten.quelle };
}

// ------------------------------------------------------------
//  ④ LA PRÜFUNG ENTIÈRE, pour UNE demande de Tank.
// ------------------------------------------------------------
export const TANK_STUFEN = Object.freeze(["keine", "hinweis", "hoch"]);

/** Ce que le Kraftstoff-Manager doit voir AVANT d'überweisen.
 *
 *  L'alerte s'allume quand l'homme est planifié et demande du Tank sur au
 *  moins `tankAufmerksamkeitAbTagen` jours pour au moins
 *  `tankAufmerksamkeitAbEuro` : ce qui est déjà demandé cette semaine, ou ce
 *  que coûtera la route tous les jours planifiés si elle continue. Elle
 *  devient `hoch` au-delà de `tankHochAbEuro`, quand le repos est en jeu, ou
 *  quand une Unterkunft est DÉJÀ là et que l'homme roule quand même chaque
 *  jour (une contradiction, pas une économie).
 *
 *  `entscheidung` : une Unterkunft-Entscheidung déjà prise pour cet homme sur
 *  cette Baustelle. Si la Dispo a déjà comparé et choisi la route, le
 *  contrôle est FAIT, avec son nom et sa date : on ne le redemande pas.
 *
 *  `unterkunftVorhanden` est le lit qu'il a POUR CETTE Baustelle, et rien
 *  d'autre. `unterkunftAndereBaustelle` est celui qu'il a ailleurs : il ne
 *  tait aucun signal et ne porte aucun reproche (logic.js,
 *  `bettFuerBaustelle`). Les deux ne se confondent jamais — c'est la
 *  correction du 01.10. */
export function tankUnterkunftPruefung({ anfrage = null, anfragen = [], weeks = [],
  unterkunftVorhanden = null, unterkunftAndereBaustelle = null,
  entscheidung = null, regeln = null } = {}) {
  const P = tankParameter(regeln);
  const leer = { aktiv: false, stufe: "keine", gruende: [], tank: null, plan: null,
    vergleich: null, ruhe: null, vorhanden: null, andereBaustelle: null, geprueft: null, baustelle: "" };
  if (!anfrage || anfrage.besonderheit || anfrage.status === "abgelehnt") return leer;
  const maId = clean(anfrage.maId), maName = clean(anfrage.name);
  const baustelle = tankBaustelle(anfrage);
  const tagIso = tankTagIso(anfrage, weeks);
  if (!baustelle || !tagIso) return { ...leer, baustelle };

  const tank = tankDerWoche({ anfragen, weeks, maId, maName, baustelle, tagIso });
  const planRoh = planTageAufBaustelle({ weeks, maName, baustelle });
  // Le bloc de jours QUI SE SUIVENT et qui contient ce jour : c'est lui que
  // l'homme ferait aller-retour. Sans plan chargé, on s'en tient aux jours
  // déjà demandés, et on le dit.
  const folge = tageInFolge(planRoh.tage);
  const bloc = folge.bloecke.find((b) => b.von <= tagIso && tagIso <= b.bis) || null;
  const blocTage = bloc ? planRoh.tage.filter((t) => t >= bloc.von && t <= bloc.bis) : [];
  // ============================================================
  //  BUGS-947 · S200-1 — « EN FOLGE » SE COMPTE AUSSI DANS LE REPLI.
  //
  //  Sans plan chargé, le repli prenait `tank.tage` — le NOMBRE de jours
  //  demandés dans la semaine, trous compris — et le texte du repos en
  //  faisait « X Tage in Folge täglich hin und zurück ». Lundi, mercredi et
  //  vendredi devenaient « 3 Tage in Folge », et sept jours épars
  //  « ganzeWoche: von Montag bis Sonntag fahren ». La phrase affirmait une
  //  fatigue qui n'avait pas eu lieu, et le `von→bis` annonçait une période
  //  pleine là où il n'y avait que ses deux bouts.
  //
  //  Le repli se compte donc comme la branche du plan juste au-dessus : le
  //  BLOC de jours qui se suivent et qui contient le jour jugé. Les autres
  //  blocs de la semaine ne disparaissent pas du signal pour autant —
  //  `tageBasis` garde `tank.tage` par son `Math.max`.
  // ============================================================
  const folgeAnfr = tageInFolge(tank.tageListe);
  const blocAnfr = folgeAnfr.bloecke.find((b) => b.von <= tagIso && tagIso <= b.bis)
    || folgeAnfr.bloecke[0] || null;
  const anfrTage = blocAnfr
    ? tank.tageListe.filter((t) => t >= blocAnfr.von && t <= blocAnfr.bis) : [];
  const plan = blocTage.length
    ? { tage: blocTage.length, von: bloc.von, bis: bloc.bis, quelle: "plan", nacht: planRoh.nacht === true }
    : { tage: anfrTage.length, von: blocAnfr ? blocAnfr.von : "",
      bis: blocAnfr ? blocAnfr.bis : "", quelle: "anfragen", nacht: false };

  const vergleich = tankVergleich({ proTag: tank.proTag, planTage: plan.tage, nachtSchicht: plan.nacht });
  const gruende = [];
  const tageBasis = Math.max(tank.tage, plan.tage);
  const betragBasis = Math.max(tank.summe, vergleich.pendelnEuro || 0);

  if (tank.tage > 0)
    gruende.push(`Tank diese Woche: ${!tank.ohneBetrag ? euro(tank.summe) : tank.summe > 0 ? `mindestens ${euro(tank.summe)}` : "Betrag noch nicht bekannt"} für ${anzahlText(tank.tage, "Tag", "Tage")}`
      + ` (${tank.anzahl} Anfrage${tank.anzahl === 1 ? "" : "n"})`);
  if (plan.quelle === "plan" && plan.tage > tank.tage && vergleich.bekannt)
    gruende.push(`bei ${plan.tage} geplanten Tagen täglich pendeln ≈ ${euro(vergleich.pendelnEuro)}`);

  const ruheTage = plan.tage;
  const ruhe = {
    tageInFolge: ruheTage,
    hinweis: ruheTage >= P.ruheHinweisAbTagenInFolge && !unterkunftVorhanden,
    ganzeWoche: ruheTage >= 7,
    text: ruheTage >= 7
      ? `${ruheTage} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren ist weder für den Mitarbeiter noch für die Firma gut`
      : `${ruheTage} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen`,
  };
  if (ruhe.hinweis) gruende.push(ruhe.text);

  const vorhanden = unterkunftVorhanden
    ? clean(unterkunftVorhanden.name || unterkunftVorhanden.id) || "Unterkunft" : null;
  // 01.10.2026 — LE LIT D'UN AUTRE CHANTIER NE PORTE AUCUN REPROCHE. Il se
  // nomme, parce qu'il déplace le point de départ de la route ; il n'entre
  // PAS dans la contradiction ci-dessous. Avant cette correction, l'écran
  // écrivait « trotzdem Tank » à un homme qui n'a pas de lit ici : un
  // reproche faux, sur une décision d'argent, devant celui qui libère.
  const andereBaustelle = unterkunftAndereBaustelle
    ? { name: clean(unterkunftAndereBaustelle.name || unterkunftAndereBaustelle.id) || "Unterkunft",
      baustelle: clean(unterkunftAndereBaustelle.baustelle) }
    : null;
  if (andereBaustelle)
    gruende.push(`Unterkunft vorhanden (${andereBaustelle.name}), aber für eine andere Baustelle`
      + `${andereBaustelle.baustelle ? ` (${andereBaustelle.baustelle})` : ""}`
      + " — die Fahrt beginnt dort, nicht zu Hause; das ist kein Vorwurf");
  // REVUE DU 30.09 (« update et corrige ») : un homme logé fait des TRAJETS
  // LOCAUX, Unterkunft ↔ Baustelle, et le concept les prévoit (§7 « Lokale
  // Fahrten »). Deux petites demandes ne sont donc pas une contradiction ;
  // le Tank d'un aller-retour quotidien vers le domicile, si : on exige aussi
  // le seuil en euros de la clause 273.
  const widerspruch = !!vorhanden && tank.tage >= P.tankAufmerksamkeitAbTagen
    && tank.summe >= P.tankAufmerksamkeitAbEuro;
  if (widerspruch)
    gruende.unshift(`Unterkunft vorhanden (${vorhanden}), trotzdem Tank für ${tank.tage} Tage: nur Hin und Zurück wären nötig`);

  const schwelle = tageBasis >= P.tankAufmerksamkeitAbTagen && betragBasis >= P.tankAufmerksamkeitAbEuro;
  const aktiv = schwelle || ruhe.hinweis || widerspruch;
  const stufe = !aktiv ? "keine"
    : (widerspruch || ruhe.hinweis || betragBasis >= P.tankHochAbEuro ? "hoch" : "hinweis");
  if (aktiv && vergleich.bekannt && vergleich.lohntBisEuro > 0 && !vorhanden)
    gruende.push(`Eine Unterkunft lohnt sich bis ${euro(vergleich.lohntBisEuro)}`
      + (vergleich.lohntBisProNacht != null
        ? ` für ${vergleich.naechte.naechte} ${vergleich.naechte.naechte === 1 ? "Nacht" : "Nächte"} (${euro(vergleich.lohntBisProNacht)} pro Nacht)` : ""));

  // LE CONTRÔLE DÉJÀ FAIT À LA PLANIFICATION. Une décision retirée ne compte
  // plus ; une décision « offen » n'a rien tranché.
  const e = entscheidung && !entscheidung.zurueckgenommen
    && ["fahrt", "unterkunft"].includes(clean(entscheidung.wahl)) ? entscheidung : null;
  const geprueft = e ? { wahl: clean(e.wahl), von: clean(e.entschiedenVon), am: clean(e.entschiedenAm) } : null;

  // CONCEPT DU 30.09, §7 : « Chaque demande affiche les montants déjà
  // autorisés et versés pour la mission. Un dépassement ou une demande
  // incompatible avec le séjour déclenche une vérification. »
  const mission = missionTank({ anfrage, anfragen, weeks, maId, maName, baustelle, tagIso, entscheidung: e });
  let stufeEnd = stufe, aktivEnd = aktiv;
  if (mission.ueberBudget) {
    gruende.unshift(`Tank-Budget der Unterkunft überschritten: ${euro(mission.mitDieserEuro)}`
      + ` statt höchstens ${euro(mission.budgetEuro)} (Anreise, lokale Fahrten, Abreise)`);
    aktivEnd = true; stufeEnd = "hoch";
  }

  return { aktiv: aktivEnd, stufe: stufeEnd, gruende, tank, plan, vergleich, ruhe, vorhanden,
    andereBaustelle, geprueft,
    widerspruch: widerspruch || mission.ueberBudget, baustelle, parameter: P, mission };
}

/** Le Tank déjà engagé pour la MISSION : la période de la décision
 *  Unterkunft si elle existe, sinon la semaine ISO. « Autorisé » = l'argent
 *  engagé (GENEHMIGT_STATUS, la liste unique du module) ; « versé » = ce qui
 *  est parti (ausgezahlt et au-delà). Le budget ne se lit que d'une décision
 *  Unterkunft qui l'a dit ; sinon il est `null`, et rien ne se juge. */
// 06.11.2026 (AUDIT-KOSTEN K07) — même défaut que S-078 (kraftstoff/logic.js) : `annehmen()` pose
// « angenommen » quand l'argent PART, personne n'écrit « ausgezahlt ». La liste propre excluait
// « angenommen » : 80 € virés, « ausgezahlt: 0,00 € » au Leitstand. On lit la liste qui existe déjà.
export const AUSGEZAHLT_STATUS = Object.freeze([...GENEHMIGT_STATUS]);

export function missionTank({ anfrage = null, anfragen = [], weeks = [], maId = "", maName = "",
  baustelle = "", tagIso = "", entscheidung = null } = {}) {
  const e = entscheidung && clean(entscheidung.wahl) === "unterkunft" ? entscheidung : null;
  const von = e ? clean(e.von).slice(0, 10) : "";
  const bis = e ? (clean(e.bis).slice(0, 10) || von) : "";
  const woche = tagIso ? periodenKey(tagIso + "T12:00:00", "woche") : null;
  const bs = clean(baustelle).toLowerCase();
  let freigegeben = 0, ausgezahlt = 0;
  // ============================================================
  //  BUGS-947 · 16.10.2026 — ZÉRO EURO ET « AUCUNE DEMANDE TROUVÉE » NE SE
  //  DISAIENT PAS AUTREMENT, ET C'EST UN SILENCE.
  //
  //  TROUVÉ À LA FUSION DE LA CAMPAGNE, par un banc du semis de
  //  démonstration qui comptait 0 dépassement au lieu de 1. La cause
  //  immédiate était chez kraftstoff (le jour d'une demande), mais elle a
  //  découvert un trou qui est le MIEN : `freigegebenEuro` rend `0` quand
  //  la somme est nulle ET quand AUCUNE demande n'est tombée dans la
  //  période. En aval, `neubewertung` compare `0 > budget` — faux — et
  //  conclut « dans le budget », sans un mot. Le dossier se tait.
  //
  //  Or ce n'est pas la même chose. « Il n'a rien demandé » est un fait
  //  tranquille et fréquent. « Il a des demandes sur ce chantier, mais
  //  aucune dans la période que je contrôle » veut dire que je regarde la
  //  mauvaise fenêtre — une Schicht déplacée, une mission re-datée, un jour
  //  illisible — et là, « dans le budget » est un mensonge. Cela n'attend
  //  aucune panne d'un autre module pour arriver : il suffit qu'une Schicht
  //  bouge.
  //
  //  On compte donc ce qu'on a vu : `gezaehlt` (les demandes retenues) et
  //  `ausserhalb` (celles de ce même homme sur ce même chantier, lisibles et
  //  comptables, mais HORS de la période). Deux nombres, aucun seuil, aucune
  //  règle neuve — et `freigegebenEuro` ne change pas d'un centime pour ceux
  //  qui l'affichent.
  // ============================================================
  let gezaehlt = 0, ausserhalb = 0;
  for (const a of kandidaten(anfragen, maId, maName)) {   // r3638 TEMPO : nur, wer `derselbe` sein kann (Obermenge, Reihenfolge gleich)
    if (!zaehlt(a) || !derselbe(a, maId, maName) || (anfrage && a.id === anfrage.id)) continue;
    if (bs && tankBaustelle(a).toLowerCase() !== bs) continue;
    const t = tankTagIso(a, weeks);
    if (!t) continue;
    const drin = e ? (t >= von && t <= bis) : (woche && periodenKey(t + "T12:00:00", "woche") === woche);
    if (!drin) {
      if (GENEHMIGT_STATUS.includes(a.status)) ausserhalb += 1;
      continue;
    }
    gezaehlt += 1;
    if (GENEHMIGT_STATUS.includes(a.status)) freigegeben = rund2(freigegeben + betragDerAnfrage(a));
    if (AUSGEZAHLT_STATUS.includes(a.status)) ausgezahlt = rund2(ausgezahlt + betragDerAnfrage(a));
  }
  const tb = e && e.tankBudget ? e.tankBudget : null;
  const teile = tb ? [tb.anreiseEuro, tb.lokaleFahrtenEuro, tb.abreiseEuro] : [];
  const bekannt = teile.filter((x) => x != null && Number.isFinite(Number(x)));
  const budget = tb && bekannt.length ? rund2(bekannt.reduce((s, x) => s + Number(x), 0)) : null;
  const diese = anfrage ? betragDerAnfrage(anfrage) : 0;
  const mitDieser = rund2(freigegeben + diese);
  return {
    zeitraum: e ? { von, bis, quelle: "unterkunft" } : { woche, quelle: "woche" },
    freigegebenEuro: freigegeben, ausgezahltEuro: ausgezahlt, diese: rund2(diese),
    // Ce que la somme a VU. `fensterLeer` : la période ne contient aucune
    // demande, alors que cet homme en a sur ce chantier — la somme ne vaut
    // donc pas « rien dépensé », elle vaut « je regarde ailleurs ».
    gezaehlt, ausserhalb, fensterLeer: gezaehlt === 0 && ausserhalb > 0,
    mitDieserEuro: mitDieser, budgetEuro: budget,
    budgetTeile: tb ? { anreise: tb.anreiseEuro, lokal: tb.lokaleFahrtenEuro, abreise: tb.abreiseEuro } : null,
    ueberBudget: budget != null && mitDieser > budget + 0.004,
  };
}

// ------------------------------------------------------------
//  ⑤ LE CONTRÔLE AVANT L'ÜBERWEISUNG, et sa trace.
// ------------------------------------------------------------
/** Les réponses possibles du Kraftstoff-Manager. Aucune n'est imposée : le
 *  contrôle exige qu'on ait REGARDÉ, pas qu'on choisisse le logement. */
export const PRUEFUNG_ERGEBNISSE = Object.freeze([
  { key: "fahrt_guenstiger", label: "Geprüft: täglich fahren ist nicht teurer als eine Unterkunft" },
  { key: "keine_unterkunft", label: "Geprüft: keine passende Unterkunft in der Nähe" },
  { key: "einmalig", label: "Geprüft: kurzfristig oder einmalig, eine Unterkunft lohnt nicht" },
  { key: "unterkunft_folgt", label: "Geprüft: Unterkunft wird organisiert, Tank nur für diese Fahrt" },
]);

export const pruefungLabel = (key) =>
  (PRUEFUNG_ERGEBNISSE.find((x) => x.key === key) || {}).label || "";

/** Le préfixe que la Notiz de Freigabe porte : c'est la trace du contrôle,
 *  lue dans le Verlauf avec le nom de celui qui a libéré le montant. */
export function pruefungNotiz(key, notiz) {
  const l = pruefungLabel(key);
  const n = clean(notiz);
  return l ? `[Unterkunft-Prüfung: ${l}] ${n}`.trim() : n;
}

/** Le refus de la Freigabe tant que le contrôle manque. `null` = libre. */
export function pruefungFehlt(pruefung, ergebnis) {
  if (!pruefung || !pruefung.aktiv) return null;
  // La Dispo a déjà comparé et choisi la route : le contrôle est fait. Un
  // choix « Unterkunft » ne dispense de rien si l'homme roule quand même
  // tous les jours : c'est justement la contradiction à regarder.
  if (pruefung.geprueft && pruefung.geprueft.wahl === "fahrt" && !pruefung.widerspruch) return null;
  if (pruefungLabel(ergebnis)) return null;
  return "Zuerst prüfen: Tankgeld oder Unterkunft (Wortlaut 269)";
}
