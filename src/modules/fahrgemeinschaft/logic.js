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
import { naehe, plzVon, ortVon } from "../../lib/geo.js";
// AUDIT 06.08 (JOSAN-P1-012) — la forme des Zuordnungen appartient au Fuhrpark.
// Les deux fonctions d'ici cherchaient `z.maId` et `!z.ende` ; le Fuhrpark écrit
// `mitarbeiterId` et `bis`. Aucune voiture de service n'était donc JAMAIS
// reconnue : l'écran affirmait « niemand hat ein Auto » pendant que trois
// personnes en avaient une. On lit desormais par la fonction du Fuhrpark, qui
// respecte en outre les PERIODES von/bis au lieu de la seule periode ouverte.
import { fahrzeugFuerMitarbeiterAm } from "../fuhrpark/logic.js";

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
        const dienstFzId = fahrzeugFuerMitarbeiterAm(zuordnungen, p.maId, datumIso);
        const privat = !!((fuehrerscheine || {})[p.maId] || {}).privatAuto;
        if (dienstFzId) return { ...p, art: "dienst", fahrzeugId: dienstFzId };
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


// ============================================================
//  LA RECOMMANDATION PAR BAUSTELLE (06.08.2026) — le cœur du module.
//
//  Le concept, mot pour mot : « le but c'est de localiser les Mitarbeiter qui
//  peuvent emprunter la même voiture pour se rendre au boulot, sur la base du
//  trajet, de l'heure, l'adresse du chantier. Tu dois pouvoir localiser et
//  recommander une Fahrgemeinschaft entre Mitarbeiter PAR RAPPORT À UNE
//  BAUSTELLE DONNÉE. »
//
//  Ce que `planVorschlaege` faisait — et pourquoi cela ne répondait pas :
//   ① il partait du JOUR, jamais d'une Baustelle : on ne pouvait pas demander
//      « pour CE chantier, qui peut covoiturer ? » ;
//   ② il groupait par chantier + heure, puis se contentait d'ANNOTER chacun
//      d'une zone calculée contre `personen[0]` — une ancre arbitraire. Il ne
//      groupait donc JAMAIS par lieu d'habitation, qui est pourtant toute la
//      question : monter dans la même voiture suppose d'habiter près les uns
//      des autres, pas de travailler au même endroit ;
//   ③ son fenêtrage horaire s'enchaînait de proche en proche
//      (`x.min - letzte.min <= 60`) : 05:00, 06:00, 07:00, 08:00 tombaient
//      dans une seule grappe de trois heures d'amplitude ;
//   ④ une seule Fahrt déjà créée vers ce chantier faisait disparaître TOUTE
//      la proposition — les personnes restantes n'étaient plus recommandées.
//
//  Ici le problème est pris dans le bon sens : UNE Baustelle, UN jour → qui y
//  est planifié, OÙ ILS HABITENT, qui part à la même heure, qui a une voiture,
//  et combien de voitures cela économise.
//
//  Personne n'est escamoté : celui qui n'a pas d'adresse et celui qui roule
//  déjà sont rendus À PART, avec leur motif. Une recommandation qui fait
//  disparaître des gens sans le dire ne se vérifie pas.
// ============================================================

/** Places PASSAGERS d'un véhicule (conducteur non compris). `sitze` sur la
 *  fiche prime si on la renseigne un jour ; sinon un ordre de grandeur par
 *  type. Ce sont des VALEURS PAR DÉFAUT, pas une vérité constructeur. */
export const SITZE_STANDARD = { auto: 4, bus: 8 };
export function sitzplaetze(fahrzeug) {
  const s = +(fahrzeug && fahrzeug.sitze);
  if (s > 0) return Math.floor(s);
  return SITZE_STANDARD[clean(fahrzeug && fahrzeug.typ)] || SITZE_STANDARD.auto;
}

/** La clé de zone d'habitation : la PLZ si on l'a, sinon le nom de la ville. */
export function wohnzone(adresse) {
  const plz = plzVon(adresse);
  if (plz) return { schluessel: "plz:" + plz, label: plz, region: plz.slice(0, 2) };
  const ort = ortVon(adresse);
  if (ort) return { schluessel: "ort:" + ort, label: ort, region: null };
  return null;
}

/** Les personnes déjà dans une Fahrt ce jour-là (conducteur ou passager). */
function schonUnterwegs(fahrten, datumIso) {
  const s = new Set();
  for (const f of fahrten || []) {
    if (f.datum !== datumIso) continue;
    if (f.fahrerId) s.add(f.fahrerId);
    if (f.fahrerName) s.add(norm(f.fahrerName));
    for (const m of f.mitfahrer || []) {
      if (m.maId) s.add(m.maId);
      if (m.name) s.add(norm(m.name));
    }
  }
  return s;
}

/** Découpe une liste triée par heure en grappes d'au plus `fenster` minutes
 *  d'AMPLITUDE — mesurée depuis le premier de la grappe, jamais de proche en
 *  proche. C'est le correctif du défaut ③ : sans cela, une chaîne de petits
 *  écarts fabriquait une grappe de plusieurs heures. */
export function zeitGrappen(sortiert, fenster = 60) {
  const out = [];
  let grappe = null;
  for (const x of sortiert) {
    if (!grappe || x.min == null || grappe.start == null || x.min - grappe.start > fenster) {
      grappe = { start: x.min, leute: [x] };
      out.push(grappe);
    } else grappe.leute.push(x);
  }
  return out.map((g) => g.leute);
}

export function fahrgemeinschaftEmpfehlung({
  weeks = [], datumIso, baustelle, mitarbeiter = [], fuehrerscheine = {},
  zuordnungen = [], fahrten = [], fahrzeuge = [], zeitfenster = 60,
} = {}) {
  const leer = { baustelle: clean(baustelle), datum: datumIso || "", vorschlaege: [],
    ohneAdresse: [], bereitsUnterwegs: [], alleine: [] };
  if (!datumIso || !clean(baustelle)) return leer;

  // ---- 1. Qui est planifié sur CE chantier, CE jour ----
  const maVon = new Map((mitarbeiter || []).map((m) => [norm(m.name), m]));
  const jePerson = new Map();
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (clean(e.status) === "Storniert") continue;
    if (norm(e.baustelle) !== norm(baustelle)) continue;
    const d = dayDate(w.monday, e.tag);
    if (!d || isoDay(d) !== datumIso) continue;
    const n = norm(e.name);
    if (!n) continue;
    const min = minutenVon(e.von);
    const alt = jePerson.get(n);
    // Deux lignes pour la même personne : on garde le DÉBUT le plus tôt —
    // c'est lui qui décide de l'heure du départ.
    if (!alt || (min != null && (alt.min == null || min < alt.min))) jePerson.set(n, { e, min });
  }
  if (jePerson.size === 0) return leer;

  const unterwegs = schonUnterwegs(fahrten, datumIso);
  const kandidaten = [], ohneAdresse = [], bereitsUnterwegs = [];
  for (const { e, min } of jePerson.values()) {
    const m = maVon.get(norm(e.name)) || null;
    const maId = (m && m.id) || null;
    const person = { maId, name: e.name, start: (m && m.start) || "",
      von: e.von || "", bis: e.bis || "", min };
    if ((maId && unterwegs.has(maId)) || unterwegs.has(norm(e.name))) {
      bereitsUnterwegs.push({ ...person, grund: "fährt an diesem Tag schon mit" });
      continue;
    }
    const zone = wohnzone(person.start);
    if (!zone) {
      ohneAdresse.push({ ...person, grund: "keine Wohnadresse hinterlegt — Zuordnung unmöglich" });
      continue;
    }
    kandidaten.push({ ...person, zone });
  }

  // ---- 2. Grouper par LIEU D'HABITATION — c'est cela, covoiturer ----
  const jeZone = new Map();
  for (const k of kandidaten) {
    if (!jeZone.has(k.zone.schluessel)) jeZone.set(k.zone.schluessel, { zone: k.zone, leute: [], stufe: "nah" });
    jeZone.get(k.zone.schluessel).leute.push(k);
  }
  // Les isolés d'une même RÉGION (PLZ à deux chiffres) se rejoignent : mieux
  // vaut une voiture pour deux voisins de région que deux voitures seules.
  const zonen = [...jeZone.values()];
  for (let i = 0; i < zonen.length; i++) {
    if (zonen[i].leute.length > 1 || !zonen[i].zone.region) continue;
    for (let j = zonen.length - 1; j > i; j--) {
      if (zonen[j].leute.length > 1 || zonen[j].zone.region !== zonen[i].zone.region) continue;
      zonen[i].leute.push(...zonen[j].leute);
      zonen[i].stufe = "mittel";
      zonen[i].zone = { ...zonen[i].zone, label: zonen[i].zone.region + "… (Region)" };
      zonen.splice(j, 1);
    }
  }

  // ---- 3. Dans chaque zone : ceux qui partent à la même heure ----
  const vorschlaege = [], alleine = [];
  for (const z of zonen) {
    const sortiert = [...z.leute].sort((a, b) => (a.min ?? 9e9) - (b.min ?? 9e9));
    for (const gruppe of zeitGrappen(sortiert, zeitfenster)) {
      if (gruppe.length < 2) {
        if (gruppe.length === 1)
          alleine.push({ ...gruppe[0], grund: "niemand aus derselben Wohngegend zur selben Zeit" });
        continue;
      }
      // ---- 4. Qui peut conduire, et avec quelle voiture ----
      const fahrerKandidaten = [];
      for (const p of gruppe) {
        if (!p.maId) continue;
        const dienstFzId = fahrzeugFuerMitarbeiterAm(zuordnungen, p.maId, datumIso);
        const fz = dienstFzId ? (fahrzeuge || []).find((x) => x.id === dienstFzId) : null;
        if (dienstFzId) {
          const gesperrt = fz ? fahrzeugEinsatzFehler(fz) : null;   // même règle qu'à la sélection
          fahrerKandidaten.push({ maId: p.maId, name: p.name, art: "dienst",
            fahrzeugId: dienstFzId, kennzeichen: fz ? fz.kennzeichen : null,
            plaetze: fz ? sitzplaetze(fz) : SITZE_STANDARD.auto, gesperrt });
        } else if (((fuehrerscheine || {})[p.maId] || {}).privatAuto) {
          fahrerKandidaten.push({ maId: p.maId, name: p.name, art: "privat",
            fahrzeugId: "privat", kennzeichen: null, plaetze: SITZE_STANDARD.auto, gesperrt: null });
        }
      }
      const nutzbar = fahrerKandidaten.filter((f) => !f.gesperrt);
      const platzBester = nutzbar.reduce((s, f) => Math.max(s, f.plaetze), 0);
      // Sans covoiturage : chacun sa voiture. Avec : le conducteur + ses places.
      const autosOhne = gruppe.length;
      const passt = Math.min(gruppe.length - 1, platzBester);
      const autosMit = nutzbar.length ? 1 + Math.max(0, (gruppe.length - 1) - passt) : gruppe.length;
      vorschlaege.push({
        datum: datumIso, baustelle: clean(baustelle),
        uhrzeit: gruppe[0].von || "",
        zone: { label: z.zone.label, stufe: z.stufe },
        mitglieder: gruppe.map(({ maId, name, start, von, bis }) => ({ maId, name, start, von, bis })),
        fahrerKandidaten,
        autosOhne, autosMit, einsparung: Math.max(0, autosOhne - autosMit),
        reichtPlatz: !!nutzbar.length && passt >= gruppe.length - 1,
        hinweis: !fahrerKandidaten.length
          ? "niemand in dieser Gruppe hat ein Auto — Fahrzeug von Hand zuweisen"
          : (!nutzbar.length ? "das einzige Auto der Gruppe ist gesperrt (TÜV/Werkstatt)"
            : (passt < gruppe.length - 1 ? "ein zweites Auto nötig — nicht alle passen hinein" : null)),
      });
    }
  }
  vorschlaege.sort((a, b) => (b.einsparung - a.einsparung) || (b.mitglieder.length - a.mitglieder.length));
  return { baustelle: clean(baustelle), datum: datumIso, vorschlaege,
    ohneAdresse, bereitsUnterwegs, alleine };
}

/** Les Baustellen qui ont au moins deux personnes planifiées ce jour-là — la
 *  liste de départ de l'écran : on choisit un chantier, on voit qui peut
 *  monter ensemble. */
export function baustellenMitBedarf({ weeks = [], datumIso } = {}) {
  if (!datumIso) return [];
  const je = new Map();
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (clean(e.status) === "Storniert") continue;
    const d = dayDate(w.monday, e.tag);
    if (!d || isoDay(d) !== datumIso || !clean(e.name) || !clean(e.baustelle)) continue;
    const k = norm(e.baustelle);
    if (!je.has(k)) je.set(k, { baustelle: clean(e.baustelle), personen: new Set() });
    je.get(k).personen.add(norm(e.name));
  }
  return [...je.values()].map((x) => ({ baustelle: x.baustelle, anzahl: x.personen.size }))
    .filter((x) => x.anzahl >= 2)
    .sort((a, b) => b.anzahl - a.anzahl || a.baustelle.localeCompare(b.baustelle, "de"));
}
