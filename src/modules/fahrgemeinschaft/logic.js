// ============================================================
//  FAHRGEMEINSCHAFT — cahier §9 (Bloc 3.2), logique PURE.
//
//  « Conducteurs, passagers, véhicules, capacité, départs, destinations.
//    Géré à deux mains — Einsatzplanung et Fuhrpark — pour arrêter les
//    trajets en double et les voitures qui roulent à vide. »
//
//  Forme d'une Fahrt :
//    { id, datum, baustelle, abfahrtOrt, abfahrtZeit,
//      fahrzeugId, fahrerId, fahrerName, plaetze,      — places PASSAGERS
//      mitfahrer: [{ maId, name }] }
// ============================================================
import { clean } from "../../lib/format.js";

const norm = (s) => clean(s).toLowerCase();

export const freiePlaetze = (f) =>
  Math.max(0, (+(f && f.plaetze) || 0) - ((f && f.mitfahrer) || []).length);

export const ueberbelegt = (f) =>
  ((f && f.mitfahrer) || []).length > (+(f && f.plaetze) || 0);

/** Toutes les Fahrten d'un jour vers un chantier. */
export function fahrtenNach(fahrten, datum, baustelle) {
  return (fahrten || []).filter((f) =>
    f.datum === datum && norm(f.baustelle) === norm(baustelle));
}

/** Où voyage ce Mitarbeiter ce jour-là — conducteur ou passager. */
export function maFahrtAm(fahrten, maIdOderName, datum) {
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    if (f.fahrerId === maIdOderName || clean(f.fahrerName) === clean(maIdOderName))
      return { fahrt: f, rolle: "fahrer" };
    if ((f.mitfahrer || []).some((m) => m.maId === maIdOderName || clean(m.name) === clean(maIdOderName)))
      return { fahrt: f, rolle: "mitfahrer" };
  }
  return null;
}

/** Un Mitarbeiter dans DEUX voitures le même jour — l'erreur qui fait
 *  partir un chantier à un homme de moins. */
export function doppelFahrer(fahrten, datum) {
  const je = new Map();
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    const alle = [
      ...(f.fahrerId || f.fahrerName ? [{ k: f.fahrerId || norm(f.fahrerName), name: f.fahrerName }] : []),
      ...(f.mitfahrer || []).map((m) => ({ k: m.maId || norm(m.name), name: m.name })),
    ];
    for (const a of alle) {
      if (!a.k) continue;
      if (!je.has(a.k)) je.set(a.k, []);
      je.get(a.k).push({ fahrtId: f.id, baustelle: f.baustelle, name: a.name });
    }
  }
  return [...je.values()].filter((l) => l.length > 1)
    .map((l) => ({ name: l[0].name, fahrten: l.map((x) => x.fahrtId), baustellen: l.map((x) => x.baustelle) }));
}

// ============================================================
//  LE VORSCHLAG DE REGROUPEMENT (Wortlaut 34 : la machine PROPOSE,
//  l'homme libère — rien ne se regroupe tout seul).
// ============================================================
/** Deux voitures (ou plus) vers le MÊME chantier le MÊME jour, alors que
 *  les passagers tiendraient dans moins de véhicules : proposition chiffrée. */
export function zusammenlegungsVorschlaege(fahrten, datum) {
  const jeZiel = new Map();
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    const k = norm(f.baustelle);
    if (!k) continue;
    if (!jeZiel.has(k)) jeZiel.set(k, []);
    jeZiel.get(k).push(f);
  }
  const out = [];
  for (const gruppe of jeZiel.values()) {
    if (gruppe.length < 2) continue;
    // Combien de personnes voyagent, combien de sièges chaque voiture offre
    // (conducteur inclus : 1 + plaetze) ?
    const personen = gruppe.reduce((s, f) => s + 1 + (f.mitfahrer || []).length, 0);
    const sortiert = [...gruppe].sort((a, b) => (+b.plaetze || 0) - (+a.plaetze || 0));
    let kapazitaet = 0, noetig = 0;
    for (const f of sortiert) {
      if (kapazitaet >= personen) break;
      kapazitaet += 1 + (+f.plaetze || 0);
      noetig++;
    }
    if (noetig < gruppe.length && kapazitaet >= personen)
      out.push({
        baustelle: gruppe[0].baustelle, datum,
        fahrten: gruppe.map((f) => f.id), personen,
        noetig, einsparung: gruppe.length - noetig,
        text: `${gruppe[0].baustelle}: ${personen} Personen in ${gruppe.length} Autos — ${noetig} würde(n) reichen`,
      });
  }
  return out;
}

/** Les voitures qui roulent à VIDE : aucun passager, alors qu'une autre
 *  voiture du même trajet a encore des places. */
export function leerfahrten(fahrten, datum) {
  const out = [];
  for (const f of (fahrten || []).filter((x) => x.datum === datum)) {
    if ((f.mitfahrer || []).length > 0) continue;
    const andere = fahrtenNach(fahrten, datum, f.baustelle).filter((x) => x.id !== f.id);
    const platzWoanders = andere.reduce((s, x) => s + freiePlaetze(x), 0);
    if (andere.length && platzWoanders >= 1)
      out.push({ fahrtId: f.id, baustelle: f.baustelle, fahrer: f.fahrerName,
        text: `${f.fahrerName || "?"} fährt allein nach ${f.baustelle} — ${platzWoanders} freie(r) Platz/Plätze in anderen Autos` });
  }
  return out;
}

export function fahrtFehler(f) {
  if (!clean(f && f.datum)) return "Datum ist Pflicht";
  if (!clean(f && f.baustelle)) return "Ziel (Baustelle) ist Pflicht";
  if (!clean(f && f.fahrerName) && !(f && f.fahrerId)) return "Fahrer ist Pflicht";
  if (f.plaetze != null && String(f.plaetze) !== "" && !(+f.plaetze >= 0)) return "Plätze: Zahl ≥ 0";
  return null;
}

// ============================================================
//  AUDIT 06.08 (JOSAN-P1-010) — UNE FAHRT NE PART PAS AVEC N'IMPORTE
//  QUELLE VOITURE.
//
//  Cahier §12 : « L'objectif est de limiter … les incohérences entre
//  planning et Fuhrpark. » Planifier un trajet avec un véhicule QUI EST AU
//  GARAGE est exactement cette incohérence — et l'app connaît son état.
//
//  Le TÜV expiré est d'une autre nature : c'est une interdiction LÉGALE de
//  rouler. La règle vit chez le Fuhrpark (`fahrzeugNutzungssperre`) et on la
//  RÉUTILISE — on ne la recopie pas, sinon les deux divergent un jour.
//
//  `null` = rien à redire. Un véhicule inconnu, absent, ou la voiture
//  privée (`"privat"`) ne sont pas jugés ici : ils ne sont pas du Fuhrpark.
// ============================================================
export const FAHRT_GESPERRTE_STATUS = {
  werkstatt: "Fahrzeug ist in der Werkstatt — für diese Fahrt nicht einsetzbar",
  stillgelegt: "Fahrzeug ist stillgelegt — für diese Fahrt nicht einsetzbar",
};

export function fahrzeugEinsatzFehler(fahrzeug, { sperre = null } = {}) {
  if (!fahrzeug) return null;
  if (sperre) return sperre;                       // TÜV : la règle du Fuhrpark
  return FAHRT_GESPERRTE_STATUS[clean(fahrzeug.status)] || null;
}


// ============================================================
//  n°113 — LA RECONNAISSANCE : l'app propose QUI peut covoiturer.
//  Depuis le PLAN d'un jour donné : même Baustelle (ou Baustellen aux
//  adresses PROCHES), heures compatibles (±60 min), et l'app montre qui
//  habite la même zone (naehe PLZ/Ort sur l'adresse de départ). Les
//  conducteurs candidats : voiture de SERVICE zugeordnet ou VOITURE
//  PRIVÉE (privatAuto du Führerscheins). La machine propose — l'homme
//  crée la Fahrt (n°34).
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { naehe } from "../../lib/geo.js";

const minutenVon = (hhmm) => {
  const m = String(hhmm || "").match(/^(\d{1,2})[:.](\d{2})/);
  return m ? (+m[1] * 60 + +m[2]) : null;
};

export function planVorschlaege({ weeks = [], datumIso, mitarbeiter = [],
  fuehrerscheine = {}, zuordnungen = [], baustellenAdr = {}, fahrten = [] } = {}) {
  if (!datumIso) return [];
  const maVon = new Map((mitarbeiter || []).map((m) => [norm(m.name), m]));
  // 1 · les Einsätze du jour (non stornierts)
  const tagesEinsaetze = [];
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (clean(e.status) === "Storniert") continue;
    const d = dayDate(w.monday, e.tag);
    if (!d || isoDay(d) !== datumIso) continue;
    if (!clean(e.name)) continue;
    tagesEinsaetze.push(e);
  }
  if (tagesEinsaetze.length < 2) return [];
  // 2 · groupes par Baustelle, puis FUSION des Baustellen proches (adresses)
  const je = new Map();
  for (const e of tagesEinsaetze) {
    const k = norm(e.baustelle) || "?";
    if (!je.has(k)) je.set(k, { baustellen: new Set([clean(e.baustelle)]), eintraege: [] });
    je.get(k).eintraege.push(e);
  }
  const gruppen = [...je.values()];
  for (let i = 0; i < gruppen.length; i++) for (let j = gruppen.length - 1; j > i; j--) {
    const a = [...gruppen[i].baustellen][0], b = [...gruppen[j].baustellen][0];
    const adrA = baustellenAdr[a], adrB = baustellenAdr[b];
    if (!adrA || !adrB) continue;
    const n = naehe(adrA, adrB);
    if (n.stufe === "nah" || n.stufe === "mittel") {
      for (const bs of gruppen[j].baustellen) gruppen[i].baustellen.add(bs);
      gruppen[i].eintraege.push(...gruppen[j].eintraege);
      gruppen.splice(j, 1);
    }
  }
  // 3 · dans chaque groupe : grappes d'heures compatibles (ecart <= 60 min)
  const out = [];
  for (const g of gruppen) {
    const sortiert = g.eintraege
      .map((e) => ({ e, min: minutenVon(e.von) }))
      .sort((a, b) => (a.min ?? 9e9) - (b.min ?? 9e9));
    let grappe = [];
    const abschliessen = () => {
      const personen = [...new Map(grappe.map((x) => [norm(x.e.name), x])).values()];
      if (personen.length < 2) { grappe = []; return; }
      const baustellen = [...g.baustellen];
      // deja une Fahrt ce jour vers une de ces Baustellen ? -> pas de doublon
      const schon = (fahrten || []).some((f) => f.datum === datumIso &&
        baustellen.some((bs) => norm(f.baustelle) === norm(bs)));
      if (schon) { grappe = []; return; }
      const erster = maVon.get(norm(personen[0].e.name));
      const mitglieder = personen.map(({ e }) => {
        const m = maVon.get(norm(e.name));
        const z = (m && m.start && erster && erster.start) ? naehe(m.start, erster.start) : { stufe: null };
        return { name: e.name, maId: (m && m.id) || null, start: (m && m.start) || "",
          zone: z.stufe, von: e.von || "", bis: e.bis || "", baustelle: e.baustelle };
      });
      const fahrer = mitglieder.map((p) => {
        if (!p.maId) return null;
        const dienst = (zuordnungen || []).find((z) => z.maId === p.maId && !z.ende);
        const privat = !!((fuehrerscheine || {})[p.maId] || {}).privatAuto;
        if (dienst) return { ...p, art: "dienst", fahrzeugId: dienst.fahrzeugId };
        if (privat) return { ...p, art: "privat", fahrzeugId: "privat" };
        return null;
      }).filter(Boolean);
      out.push({ datum: datumIso, baustellen, uhrzeit: personen[0].e.von || "",
        mitglieder, fahrerKandidaten: fahrer,
        gleicheZone: mitglieder.length > 1 && mitglieder.slice(1).every((p) => p.zone === "nah") });
      grappe = [];
    };
    for (const x of sortiert) {
      if (!grappe.length) { grappe.push(x); continue; }
      const letzte = grappe[grappe.length - 1];
      if (x.min != null && letzte.min != null && x.min - letzte.min <= 60) grappe.push(x);
      else { abschliessen(); grappe.push(x); }
    }
    abschliessen();
  }
  return out.sort((a, b) => b.mitglieder.length - a.mitglieder.length);
}
