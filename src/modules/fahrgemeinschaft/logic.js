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
import { fahrMinuten, vorlaufMinuten } from "./fahrzeit.js"; import { wohnadresseAm } from "./adresseGiltAb.js";   // 42 FZ-14 (T44)
import { clean, gleicherName } from "../../lib/format.js"; import { baustellenAdresse } from "../../lib/baustellen-adresse.js"; import { textTag } from "../../lib/datumKlartext1121.js";   // n°211 (clé AUS)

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

// ------------------------------------------------------------
//  01.10.2026 — LE CARBURANT APPARTIENT À LA VOITURE, PAS AU PASSAGER.
//
//  Concept Unterkunft et Tankgeld du 30.09, §8 : « La Fahrgemeinschaft :
//  carburant par véhicule et trajet, hébergement selon les personnes. »
//  C'était le cas ouvert le plus coûteux du §8, et voici ce qu'il coûtait.
//
//  Le signal de coût de la clause 269 chiffre le prix d'un jour de route
//  ainsi (tankgeld.js, `tagesKosten`) : d'abord les demandes de Tank que
//  l'homme a lui-même déposées — un fait sur lui —, sinon la distance
//  multipliée par la règle de trajet. La seconde branche suppose qu'il
//  CONDUIT. Pour celui qui monte à côté, elle est fausse deux fois : il ne
//  paie rien, et le carburant de cette voiture est déjà compté chez son
//  conducteur. Une voiture de quatre hommes faisait donc apparaître la même
//  route QUATRE fois dans les signaux, et trois de ces quatre hommes
//  pouvaient se voir reprocher un coût qui n'était pas le leur.
//
//  L'hébergement, lui, reste PAR PERSONNE : s'il faut un lit, il en faut un
//  pour le passager aussi, et son prix se compte par tête. Rien ne change de
//  ce côté-là.
//
//  CE QUE CETTE FONCTION NE DÉCIDE PAS. Si les jours d'affilée d'un passager
//  doivent encore déclencher le signal de REPOS est une question de
//  conception, pas de calcul : la clause 269 ④ parle de celui qui CONDUIT
//  (« un Mitarbeiter ne conduit pas du lundi au dimanche »), et un passager
//  ne conduit pas. Elle rend donc le FAIT — combien de jours comme passager —
//  et laisse le signal décider ; la question est posée à Proprietaire.
// ------------------------------------------------------------
/**
 * Le rôle d'un homme sur une liste de jours : conducteur, passager, ou ni
 * l'un ni l'autre.
 *
 * LA SOURCE EST CELLE DU WOCHENPLAN, ET IL N'EN EXISTE PAS DEUX. Cette
 * fonction passe par `maFgStatusAm`, c'est-à-dire par les Fahrgemeinschaften
 * **validées** (`status === "Bestätigt"`) — exactement ce que la pastille
 * F / M de l'Einsatztabelle montre déjà. Lire l'autre magasin
 * (`state:fahrgemeinschaft`, les Fahrten) donnerait un second avis sur la
 * même question, et deux sources qui divergent sur « qui conduit » feraient
 * dire deux choses à deux écrans du même jour.
 *
 * UN COVOITURAGE SEULEMENT PROPOSÉ NE COMPTE PAS. Tant qu'il n'est pas
 * validé, personne n'est monté dans la voiture de personne : le carburant
 * reste celui de chacun. `maFgStatusAm` rend « vorschlag » dans ce cas, et on
 * le compte comme « ni l'un ni l'autre ».
 *
 * `fahrgemeinschaften` NON LU (tout ce qui n'est pas un tableau, `null`
 * compris) rend `gemessen: false` : sans la lecture, on ne conclut pas qu'il
 * conduit lui-même. Un `[]` rendu pour une lecture qui n'a pas eu lieu dirait
 * « personne ne covoiture », et ce serait une invention.
 *
 * @returns {{gemessen:boolean, tage:number, fahrer:number, mitfahrer:number,
 *            ohne:number, nurMitfahrer:boolean}} `nurMitfahrer` : il est
 *   passager sur au moins un jour et conducteur sur AUCUN. C'est le seul cas
 *   où son carburant n'est pas le sien.
 */
export function rolleAufTagen({ fahrgemeinschaften = null, vorschlaege = [],
  maIdOderName = "", tage = [], baustelle = null } = {}) {
  const leer = { gemessen: false, tage: 0, fahrer: 0, mitfahrer: 0, ohne: 0, nurMitfahrer: false };
  if (!Array.isArray(fahrgemeinschaften)) return leer;
  const n = clean(maIdOderName);
  const jours = (tage || []).map((t) => clean(t)).filter(Boolean);
  if (!n || !jours.length) return { ...leer, gemessen: true };
  let fahrer = 0, mitfahrer = 0, ohne = 0;
  for (const t of jours) {
    const s = maFgStatusAm({ fahrgemeinschaften, vorschlaege, maIdOderName: n, datum: t, baustelle });
    if (s.stufe === "fahrer") fahrer += 1;
    else if (s.stufe === "mitfahrer") mitfahrer += 1;
    else ohne += 1;
  }
  return { gemessen: true, tage: jours.length, fahrer, mitfahrer, ohne,
    nurMitfahrer: mitfahrer > 0 && fahrer === 0 };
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
        text: `${f.fahrerName || "?"} fährt allein nach ${f.baustelle} — ${platzWoanders} ${platzWoanders === 1 ? "freier Platz" : "freie Plätze"} in anderen Autos` });
  }
  return out;
}

export function fahrtFehler(f) {
  if (!clean(f && f.datum)) return "Datum ist Pflicht";
  if (!clean(f && f.baustelle)) return "Ziel (Baustelle) ist Pflicht";
  if (!clean(f && f.fahrerName) && !(f && f.fahrerId)) return "Fahrer ist Pflicht";
  if (f.plaetze != null && String(f.plaetze) !== "" && !(+f.plaetze >= 0)) return "Plätze: Zahl ≥ 0"; if (clean(f.abfahrtZeit) && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(clean(f.abfahrtZeit))) return "Abfahrt: Uhrzeit HH:MM";   // P069-05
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
import { weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { dayDate, berlinTag, berlinInstant, berlinTeile, berlinTageDiff } from "../../lib/dates.js";
import { naehe, plzVon, ortVon } from "../../lib/geo.js";
import { SITZE_STANDARD, sitzplaetze } from "./sitze.js";
// AUDIT 06.08 (JOSAN-P1-012) — la forme des Zuordnungen appartient au Fuhrpark.
// Les deux fonctions d'ici cherchaient `z.maId` et `!z.ende` ; le Fuhrpark écrit
// `mitarbeiterId` et `bis`. Aucune voiture de service n'était donc JAMAIS
// reconnue : l'écran affirmait « niemand hat ein Auto » pendant que trois
// personnes en avaient une. On lit desormais par la fonction du Fuhrpark, qui
// respecte en outre les PERIODES von/bis au lieu de la seule periode ouverte.
import { fahrzeugFuerMitarbeiterAm, fuehrerscheinStatus } from "../fuhrpark/logic.js";

const minutenVon = (hhmm) => {
  const m = String(hhmm || "").match(/^(\d{1,2})[:.](\d{2})/);
  return m ? (+m[1] * 60 + +m[2]) : null;
};

export function planVorschlaege({ weeks = [], datumIso, mitarbeiter = [],
  fuehrerscheine = {}, zuordnungen = [], baustellenAdr = {}, fahrten = [],
  unterkuenfte = [], zeitfenster = 60 } = {}) {
  // §5C aussi ici : l'Unterkunft active remplace le domicile comme départ.
  const startVonEff = (m, name) => startpunktVon({ ma: m, name, datum: datumIso, unterkuenfte }).adresse;
  if (!datumIso) return [];
  const maVon = new Map((mitarbeiter || []).map((m) => [norm(m.name), m]));
  // 1 · les Einsätze du jour (non stornierts)
  const tagesEinsaetze = [];
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (niemandVorOrt(e.status)) continue;   // n°186 : Ausfall aussi — personne n y va
    const d = dayDate(w.monday, e.tag);
    if (!d || berlinTag(d) !== datumIso) continue;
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
  // ============================================================
  //  BUGS-947 S132-8 — LA FUSION S ARRETAIT AVANT LE POINT FIXE.
  //
  //  Un seul passage, en ne comparant QUE le premier chantier de chaque
  //  groupe. Trois chantiers [A, B, C] ou B est proche de A et de C, mais A
  //  loin de C : i=0 ecartait C, fusionnait B — et `splice` raccourcissait la
  //  liste sous les pieds de la boucle, qui s arretait. C restait seul, alors
  //  qu il avait un voisin DANS le groupe de A. Les hommes de C partaient a
  //  trois voitures d un chantier mitoyen.
  //
  //  On recommence tant qu une fusion a eu lieu : c est le liage simple (une
  //  seule paire proche suffit a reunir deux groupes), et la boucle s arrete
  //  quand plus rien ne bouge.
  // ============================================================
  const gruppen = [...je.values()];
  let verschmolzen = true;
  while (verschmolzen) {
    verschmolzen = false;
    for (let i = 0; i < gruppen.length && !verschmolzen; i++)
      for (let j = gruppen.length - 1; j > i; j--) {
        // Liage SIMPLE : une seule paire de chantiers proches suffit — le
        // premier de chaque groupe n est plus la seule ancre.
        const nah = [...gruppen[i].baustellen].some((a) => [...gruppen[j].baustellen].some((b) => {
          const adrA = baustellenAdresse(baustellenAdr, a), adrB = baustellenAdresse(baustellenAdr, b);   // K1 30.10 : die Lesefunktion, nicht der Schlüssel aufs Zeichen
          if (!adrA || !adrB) return false;
          const st = naehe(adrA, adrB).stufe;
          return st === "nah" || st === "mittel";
        }));
        if (!nah) continue;
        for (const bs of gruppen[j].baustellen) gruppen[i].baustellen.add(bs);
        gruppen[i].eintraege.push(...gruppen[j].eintraege);
        gruppen.splice(j, 1);
        verschmolzen = true;
        break;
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
      const ersterStart = erster ? startVonEff(erster, personen[0].e.name) : "";
      const mitglieder = personen.map(({ e }) => {
        const m = maVon.get(norm(e.name));
        const eigenStart = m ? startVonEff(m, e.name) : "";
        const z = (eigenStart && ersterStart) ? naehe(eigenStart, ersterStart) : { stufe: null };
        return { name: e.name, maId: (m && m.id) || null, start: eigenStart,
          zone: z.stufe, von: e.von || "", bis: e.bis || "", baustelle: e.baustelle };
      });
      // AUDIT G04 — règle 7 manquait ICI : cet écran-ci met le premier
      // candidat au volant en un clic (« Fahrt anlegen »). Sans contrôle,
      // un permis périmé — ou jamais saisi — prenait la route. On écarte,
      // et on DIT qui a été écarté, sinon l'Einsatzleitung lit « kein Fahrer »
      // sans jamais savoir pourquoi.
      const ohneSchein = [];
      const fahrer = mitglieder.map((p) => {
        if (!p.maId) return null;
        const fs = (fuehrerscheine || {})[p.maId] || null;
        const st = fahrbereitAm(fs, datumIso);
        const dienstFzId = fahrzeugFuerMitarbeiterAm(zuordnungen, p.maId, datumIso);
        const privat = !!(fs && fs.privatAuto);
        if (!dienstFzId && !privat) return null;
        if (!st.fahrbereit) { ohneSchein.push({ ...p, grund: st.label }); return null; }
        if (dienstFzId) return { ...p, art: "dienst", fahrzeugId: dienstFzId };
        return { ...p, art: "privat", fahrzeugId: "privat" };
      }).filter(Boolean);
      out.push({ datum: datumIso, baustellen, uhrzeit: personen[0].e.von || "",
        mitglieder, fahrerKandidaten: fahrer, fahrerOhneSchein: ohneSchein,
        gleicheZone: mitglieder.length > 1 && mitglieder.slice(1).every((p) => p.zone === "nah") });
      grappe = [];
    };
    for (const x of sortiert) {
      if (!grappe.length) { grappe.push(x); continue; }
      const letzte = grappe[grappe.length - 1];
      if (x.min != null && letzte.min != null && x.min - letzte.min <= (+zeitfenster || 60)) grappe.push(x);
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

// Places PASSAGERS d'un véhicule : sitze.js (le Worker des scènes du Planspiel les lit sans toute la Fahrgemeinschaft).
export { SITZE_STANDARD, sitzplaetze };

/** AUDIT 07-B-02 (30.10.2026) — LES PLACES D'UNE FAHRT QUAND PERSONNE NE LES
 *  DIT. `+plaetze || 0` donnait 0 à un champ vide : chaque « Einsteigen »
 *  finissait sur « Auto ist voll ». Un nombre > 0 vaut ; sinon les places du
 *  véhicule (`sitzplaetze`, comme `fahrtAusVorschlag`) ; un Privatauto ou un
 *  véhicule hors liste prend la valeur « auto ». Seule une Fahrt SANS
 *  véhicule reste à 0. */
export function plaetzeVorgabe(plaetze, fahrzeugId, fahrzeuge) {
  const n = +plaetze;
  if (n > 0) return Math.floor(n);
  if (!fahrzeugId) return 0;
  const fz = (Array.isArray(fahrzeuge) ? fahrzeuge : []).find((x) => x && x.id === fahrzeugId);
  return fz ? sitzplaetze(fz) : SITZE_STANDARD.auto;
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
  // BUGS-947 S133-2 — LE POINT DE DEPART REEL, ICI AUSSI. `planVorschlaege`
  // et `fgAnalyse` passent tous deux par `startpunktVon` avec les
  // `unterkuenfte` ; cette fonction-ci lisait `m.start` tout court. Un homme
  // loge en Unterkunft a cote du chantier etait donc regroupe sur la zone de
  // son DOMICILE, a trois cents kilometres. Sans `unterkuenfte`,
  // `startpunktVon` retombe sur `ma.start` : le comportement d avant.
  unterkuenfte = [],
} = {}) {
  const leer = { baustelle: clean(baustelle), datum: datumIso || "", vorschlaege: [],
    ohneAdresse: [], bereitsUnterwegs: [], alleine: [] };
  if (!datumIso || !clean(baustelle)) return leer;

  // ---- 1. Qui est planifié sur CE chantier, CE jour ----
  const maVon = new Map((mitarbeiter || []).map((m) => [norm(m.name), m]));
  const jePerson = new Map();
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (niemandVorOrt(e.status)) continue;   // n°186
    if (norm(e.baustelle) !== norm(baustelle)) continue;
    const d = dayDate(w.monday, e.tag);
    if (!d || berlinTag(d) !== datumIso) continue;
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
    const sp = startpunktVon({ ma: m, name: e.name, datum: datumIso, unterkuenfte });
    const person = { maId, name: e.name, start: sp.adresse || "", startQuelle: sp.quelle,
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
        // AUDIT G04 — règle 7, au jour du trajet. Ici le blocage passe par
        // `gesperrt` : le candidat reste VISIBLE avec son motif, il n'est
        // simplement pas utilisable (`nutzbar` le filtre déjà).
        const scheinSperre = fahrbereitAm((fuehrerscheine || {})[p.maId] || null, datumIso);
        const ohneSchein = scheinSperre.fahrbereit ? null : scheinSperre.label;
        if (dienstFzId) {
          const gesperrt = ohneSchein
            || (fz ? fahrzeugEinsatzFehler(fz) : null);   // même règle qu'à la sélection
          fahrerKandidaten.push({ maId: p.maId, name: p.name, art: "dienst",
            fahrzeugId: dienstFzId, kennzeichen: fz ? fz.kennzeichen : null,
            plaetze: fz ? sitzplaetze(fz) : SITZE_STANDARD.auto, gesperrt });
        } else if (((fuehrerscheine || {})[p.maId] || {}).privatAuto) {
          fahrerKandidaten.push({ maId: p.maId, name: p.name, art: "privat",
            fahrzeugId: "privat", kennzeichen: null, plaetze: SITZE_STANDARD.auto,
            gesperrt: ohneSchein });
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
    // ============================================================
    //  TEST 19 · DÉFAUT n°186 — « AUSFALL BEZAHLT » PROPOSAIT ENCORE UN
    //  COVOITURAGE.
    //
    //  Mesuré le 16.08 sur `P-TEST17-STORNO` (mercredi 19.08, deux
    //  personnes), écran Fahrgemeinschaft, même jour :
    //      Storniert           -> aucune Baustelle proposée
    //      Ausfallschicht bez. -> « P-TEST17-STORNO (2 👷) » proposé
    //  Or le TEST 19 l'exige en toutes lettres : « aucun trajet ne s'y
    //  rattache ». La Schicht est payée, mais personne n'y va — proposer
    //  de s'y rendre ensemble n'a aucun sens.
    //
    //  CAUSE, famille (ii) — une valeur lue A MOITIE. Le filtre comparait
    //  la chaîne à UN seul statut (`=== "Storniert"`) là où la règle métier
    //  existe, écrite et testée : `niemandVorOrt`, qui couvre Storniert ET
    //  les trois Ausfall.
    // ============================================================
    if (niemandVorOrt(e.status)) continue;
    const d = dayDate(w.monday, e.tag);
    if (!d || berlinTag(d) !== datumIso || !clean(e.name) || !clean(e.baustelle)) continue;
    const k = norm(e.baustelle);
    if (!je.has(k)) je.set(k, { baustelle: clean(e.baustelle), personen: new Set() });
    je.get(k).personen.add(norm(e.name));
  }
  return [...je.values()].map((x) => ({ baustelle: x.baustelle, anzahl: x.personen.size }))
    .filter((x) => x.anzahl >= 2)
    .sort((a, b) => b.anzahl - a.anzahl || a.baustelle.localeCompare(b.baustelle, "de"));
}


// ════════════════════════════════════════════════════════════
//  KONZEPT 07.08 (docs/KONZEPT-FAHRGEMEINSCHAFT-2026-08-07.md).
//
//  « L'application analyse les données disponibles, propose les
//    Fahrgemeinschaften les plus économiques, puis l'Einsatzleitung ou le
//    Fuhrpark valide la proposition. » — jamais de création automatique
//    définitive (règle 2), et l'algorithme EXPLIQUE pourquoi (règle 24).
//
//  Tout ici est PUR : les distances arrivent par une fonction `dist(a,b)`
//  fournie par l'appelant (matrice géocodée en amont, hors de ce fichier).
//  Sans distance connue, rien n'est inventé : l'économie reste null et la
//  personne passe en « Adresse prüfen » (§5) — jamais une estimation
//  trompeuse, jamais une exclusion silencieuse.
// ════════════════════════════════════════════════════════════
import { maUnterkunftAm } from "../unterkunft/logic.js";

// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — LE JOUR D UN EINSATZ EST CELUI DE BERLIN.
//
//  `lib/dates.js#isoDay` lit `getFullYear`/`getMonth`/`getDate`, donc
//  l horloge DU POSTE. Un jour du plan est stocke a minuit UTC : a l ouest de
//  Greenwich il se relit comme la VEILLE. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-10T00:00:00.000Z", 0))`
//  rend « 2026-08-09 », donc AUCUN Einsatz du lundi ne correspondait plus au
//  jour demande — `planVorschlaege` rendait zero suggestion, et trois clauses
//  de `erkennung.test.js` (plus une de n°477) tombaient sur la base intacte.
//
//  La racine vit dans `lib/dates.js`, hors du perimetre de ce lot : elle est
//  routee a la coordination (un seul mot y suffit — `isoDay` doit rendre
//  `berlinTag(d)`, que le meme fichier exporte deja). En attendant, CE module
//  nomme son fuseau : etalon n°252, l entreprise decide, pas le navigateur.
// ------------------------------------------------------------

export const FG_STATUS = ["Vorschlag", "Bestätigt", "Abgelehnt", "Änderung erforderlich", "Problem", "Beendet"];

/** §23 — les Regeln du module : réglées dans l'app, jamais codées en dur.
 *  `zeitToleranzMin`   — écart d'heures de début encore compatible (§6.1)
 *  `umwegMaxKm/Min`    — le détour au-delà duquel on ne propose plus (§6.6)
 *  `startDistanzMaxKm` — distance max entre deux points de départ (§6.3)
 *  `dienstZuerst`      — priorité aux véhicules de société (§23)
 *  `verbrauchL100`     — consommation moyenne de repli (Kraftstoff affine)
 *  `kraftstoffPreis`   — €/L de repli pour le montant estimé (§7)
 *  `privatAutosErlaubt`— voitures privées déclarées utilisables (règle 11)
 *  `minMitfahrer`      — en-dessous, un regroupement ne vaut pas la peine */
export const FG_REGELN_STANDARD = {
  zeitToleranzMin: 60, umwegMaxKm: 15, umwegMaxMin: 20, startDistanzMaxKm: 30,
  dienstZuerst: true, verbrauchL100: 8.5, kraftstoffPreis: 1.8,
  privatAutosErlaubt: true, minMitfahrer: 1,
};
export const fgRegelnMitStandard = (r) => ({ ...FG_REGELN_STANDARD, ...(r || {}) });

const R1 = (x) => Math.round(x * 10) / 10;
const R2 = (x) => Math.round(x * 100) / 100;

// ------------------------------------------------------------
//  §5C — LE POINT DE DÉPART RÉEL : l'Unterkunft active prime sur le
//  domicile ; un départ MANUEL (Büro, Lager, point de rassemblement)
//  prime sur tout, borné au jour concerné.
// ------------------------------------------------------------
export function startpunktVon({ ma, name, datum, unterkuenfte = [], manuell = null } = {}) {
  if (manuell && String(manuell).trim())
    return { adresse: String(manuell).trim(), quelle: "manuell" };
  const uh = maUnterkunftAm(unterkuenfte, (ma && ma.id) || name, datum)
    || (name ? maUnterkunftAm(unterkuenfte, name, datum) : null);
  if (uh && uh.unterkunft && String(uh.unterkunft.adresse || "").trim())
    return { adresse: uh.unterkunft.adresse, quelle: "unterkunft",
      unterkunftId: uh.unterkunft.id, unterkunftName: uh.unterkunft.name };
  // 42 FZ-14 (T44) : le domicile aussi porte sa date d'effet, derriere la cle
  // `fahrgemeinschaft:adresse_gilt_ab` (ETEINTE). Sous AUS, et sans histoire
  // dans la fiche, `wohnadresseAm` rend `ma.start` — la ligne d'avant.
  const wohnort = wohnadresseAm(ma, datum);
  if (String(wohnort).trim()) return { adresse: wohnort, quelle: "wohnort" };
  return { adresse: "", quelle: "unbekannt" };
}

// ------------------------------------------------------------
//  §6.6 — LE DÉTOUR : ramasser B sur la route de A vers la Baustelle.
//  umweg = dist(A→B) + dist(B→Ziel) − dist(A→Ziel). C'est aussi le test
//  de DIRECTION (§6.3) : Bensheim n'est pas « sur la route » de
//  Darmstadt→Frankfurt précisément parce que ce calcul le chiffre.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  AUDIT G04 — LE PERMIS SE JUGE AU JOUR DU TRAJET.
//
//  Règle 7 : « jamais sans permis valide ». Trois endroits demandaient
//  `fuehrerscheinStatus(fs)` SANS date : la fonction retombe alors sur
//  AUJOURD'HUI. Conséquence exacte : un permis qui expire le 09.08 laissait
//  proposer son porteur comme conducteur d'un trajet du 11.08 — la garde ne
//  se réveillait qu'une fois le permis déjà périmé, c'est-à-dire trop tard
//  pour organiser autre chose. Un covoiturage se PLANIFIE : la seule date
//  qui compte est celle où la voiture roule.
// ------------------------------------------------------------
export function amTagDatum(datumIso) {
  if (!datumIso) return undefined;               // pas de date → règle d'aujourd'hui
  const d = new Date(String(datumIso).slice(0, 10) + "T06:00:00");
  return isNaN(d) ? undefined : d;
}
/** Le statut du permis TEL QU'IL SERA ce jour-là. */
export function fahrbereitAm(fs, datumIso) {
  return fuehrerscheinStatus(fs || null, amTagDatum(datumIso) || new Date());
}

/** n°151 — LA PORTE. La règle 7 du module (« sans Führerschein VALIDE,
 *  personne ne conduit ») vivait dans l'analyse, dans les Vorschläge et dans
 *  `fgAktualitaet` (§14) — et aucune des trois ne gardait la CRÉATION.
 *  Mesuré au TEST 52 : `T4-MA-STORNO`, marqué « Führerschein fehlt » dans le
 *  Fuhrpark, accepté comme Fahrer d'un covoiturage sans un mot. C'est là que
 *  le Fuhrpark et l'Einsatzplanung devaient se parler.
 *
 *  On REFUSE, on ne se contente pas de nommer : contrairement au logement
 *  d'un autre chantier (n°149), conduire sans permis n'a aucun cas légitime.
 *  Un permis qui expire bientôt reste `fahrbereit: true` — seuls l'absent et
 *  le périmé sont bloqués.
 *
 *  Sans `fuehrerscheine` fourni, on n'invente pas un doute : les appelants
 *  d'hier gardent leur comportement. */
export function fuehrerscheinPruefen(fahrerId, fuehrerscheine, datumIso) {
  if (!fahrerId || !fuehrerscheine) return null;
  const st = fahrbereitAm(fuehrerscheine[fahrerId] || null, datumIso);
  // « ABGELAUFEN » ET « FEHLT » NE SE VALENT PAS, et les confondre coûte cher.
  // Première version de ce correctif : tout ce qui n'était pas `fahrbereit`
  // était refusé. Mesuré aussitôt — la liste des Fahrer est indexée par slug
  // (`mitarbeiter-79`) alors que la table des permis ne portait qu'une entrée
  // sous un autre id : `fuehrerscheine[fahrerId]` était `undefined` pour TOUT
  // LE MONDE, et le geste devenait impossible. Une règle juste qui interdit
  // tout n'est plus une règle, c'est une panne.
  //
  //   abgelaufen → on SAIT que le permis n'est plus valable : c'est un fait,
  //                on refuse.
  //   fehlt      → on ne sait RIEN : le dossier est incomplet. On le DIT
  //                (l'appelant reçoit le statut), on ne condamne pas —
  //                exactement la doctrine du n°149.
  if (st && st.status === "abgelaufen")
    throw new Error(`Kein Fahrer mit abgelaufenem Führerschein — ${st.label}`);
  // ------------------------------------------------------------
  //  n°347 — L'ABSENT REFUSE COMME LE PÉRIMÉ (Wortlaut 170, décision de
  //  Proprietaire du 26.08 : « Q16)a », qui CONFIRME sa décision du 07.08,
  //  JOSAN-P1-033 : « pas de Zuordnung sans permis valable »).
  //
  //  La doctrine d'avant (« fehlt : on le DIT, on ne condamne pas ») est
  //  remplacée par la loi tranchée : personne ne conduit pour l'entreprise
  //  sans permis AU DOSSIER. Le refus nomme la lacune ET l'endroit où
  //  compléter — un refus exige son motif. Le piège historique (la table
  //  indexée autrement → tout le monde « fehlt » → panne) est mort : le
  //  choix du Fahrer porte `m.id` et la table est indexée par `maId`
  //  (mesuré le 29.08 avant de fermer la porte). Les deux sites de
  //  PROPOSITION (l'analyse et les candidats) excluaient déjà l'absent
  //  par `fahrbereit` : cette porte de CRÉATION était le seul trou.
  // ------------------------------------------------------------
  if (st && !st.fahrbereit)
    throw new Error("Kein Fahrer ohne Führerschein im Dossier — er ist nicht eingetragen. "
      + "Fuhrpark oder Geschäftsführung können ihn im Fuhrpark unter „Führerscheine“ eintragen, danach geht die Fahrt.");
  return st;
}

export function umwegKm(dist, vonA, ueberB, nachZiel) {
  const ab = dist(vonA, ueberB), bz = dist(ueberB, nachZiel), az = dist(vonA, nachZiel);
  if (ab == null || bz == null || az == null) return null;
  return R1(Math.max(0, ab + bz - az));
}

// ------------------------------------------------------------
//  §7 — LES ÉCONOMIES : d'abord des ESTIMATIONS (règle 13), réelles
//  seulement après confirmation du trajet (règle 14).
// ------------------------------------------------------------
export function ersparnisRechnen({ kmReferenz, kmFahrgemeinschaft, regeln } = {}) {
  const R = fgRegelnMitStandard(regeln);
  if (kmReferenz == null || kmFahrgemeinschaft == null)
    return { kmReferenz: null, kmFahrgemeinschaft: null, kmErsparnis: null, liter: null, betrag: null };
  const km = Math.max(0, kmReferenz - kmFahrgemeinschaft);
  // « Les euros sont calculés sur des litres que l'écran n'affiche pas —
  // l'argent arrondi à deux endroits » — Q25, 02.09.2026, agents ; règle
  // retenue par Proprietaire : bug franc, on répare.
  // Les litres SORTAIENT arrondis au dixième (R1) pendant que les euros
  // partaient de la valeur non arrondie : 8,6 L affichés × 1,80 €/L = 15,48 €
  // alors que l'app annonçait 15,45 €. Trois centimes qu'on ne peut pas
  // retrouver depuis l'écran — et ces montants sont ADDITIONNÉS par la
  // Statistik (§19.4). Un seul chiffre fait désormais autorité pour ce
  // centime : LES LITRES RENDUS. Les euros se calculent sur eux, donc l'écran
  // se recompose toujours.
  const liter = R1(km * (+R.verbrauchL100 || 0) / 100);
  return { kmReferenz: R1(kmReferenz), kmFahrgemeinschaft: R1(kmFahrgemeinschaft),
    kmErsparnis: R1(km), liter, betrag: R2(liter * (+R.kraftstoffPreis || 0)) };
}

// ------------------------------------------------------------
//  §8 — LE SCORE : chaque point porte son MOTIF (règle 24 : l'algorithme
//  explique POURQUOI). Le score aide, il ne décide pas.
// ------------------------------------------------------------
export function scoreRechnen({ gleicheUnterkunft = false, gleicheZeit = false,
  gleicheZone = false, umweg = null, regeln = null, dienstFahrzeug = false,
  privatFahrzeug = false, auslastung = null, fahrerWechsel = false } = {}) {
  const R = fgRegelnMitStandard(regeln);
  const punkte = [];
  if (gleicheUnterkunft) punkte.push({ p: 40, grund: "gleiche Unterkunft" });
  if (gleicheZeit) punkte.push({ p: 20, grund: "gleiche Anfangszeit" });
  if (gleicheZone && !gleicheUnterkunft) punkte.push({ p: 15, grund: "gleiche Wohngegend" });
  if (umweg != null) {
    if (umweg <= R.umwegMaxKm / 3) punkte.push({ p: 20, grund: `kleiner Umweg (${umweg} km) — gleiche Richtung` });
    else if (umweg <= R.umwegMaxKm) punkte.push({ p: 8, grund: `vertretbarer Umweg (${umweg} km)` });
    else punkte.push({ p: -25, grund: `großer Umweg (${umweg} km)` });
  }
  if (dienstFahrzeug) punkte.push({ p: 12, grund: "Dienstfahrzeug schon verfügbar" });
  else if (privatFahrzeug) punkte.push({ p: 6, grund: "Privatauto gemeldet" });
  if (auslastung != null) {
    if (auslastung >= 0.75) punkte.push({ p: 10, grund: "Kapazität gut genutzt" });
    else if (auslastung < 0.4) punkte.push({ p: -5, grund: "Kapazität kaum genutzt" });
  }
  // §8 : un conducteur qui change sans cesse fatigue l'organisation.
  if (fahrerWechsel) punkte.push({ p: -8, grund: "häufiger Fahrerwechsel" });
  const summe = punkte.reduce((s, x) => s + x.p, 0);
  const stufe = summe >= 60 ? "Sehr gut geeignet" : summe >= 35 ? "Gut geeignet"
    : summe >= 15 ? "Möglich" : "Zu prüfen";
  return { punkte, summe, stufe };
}

// ------------------------------------------------------------
//  §6 — L'ANALYSE COMPLÈTE, une Baustelle + un jour à la fois.
//
//  Entrées : les personnes planifiées (l'appelant les tire du plan,
//  Schichten stornierten déjà écartées — règle 15), les Mitarbeiter, les
//  Unterkünfte (point de départ §5C), Führerscheine + Zuordnungen +
//  fahrzeuge (Fuhrpark, §6.4), les Regeln, et `dist(a,b)` → km|null.
//
//  Sorties : des Vorschläge chiffrés et EXPLIQUÉS, plus TROIS listes qui
//  ne cachent personne : adressePruefen (§5), bereitsUnterwegs, alleine.
// ------------------------------------------------------------
export function fgAnalyse({
  datum, baustelle, baustellenAdr = "", eintraege = [], mitarbeiter = [],
  unterkuenfte = [], fuehrerscheine = {}, zuordnungen = [], fahrzeuge = [],
  fahrten = [], startManuell = {}, regeln = null, dist = () => null,
  sperreFn = null, fruehereFahrgemeinschaften = [],
} = {}) {
  // §8 « changement fréquent de conducteur » : qui a déjà conduit vers ce
  // chantier ? Un NOUVEAU conducteur pour une équipe déjà rodée pèse contre.
  const fruehereFahrer = new Set((fruehereFahrgemeinschaften || [])
    .filter((f) => f && f.status === "Bestätigt" && norm(f.baustelle) === norm(baustelle) && f.fahrer)
    .flatMap((f) => [f.fahrer.maId, norm(f.fahrer.name)]).filter(Boolean));
  const R = fgRegelnMitStandard(regeln);
  // Test final 09.08 — UN NOM DE CHANTIER N'EST PAS UNE ADRESSE.
  //
  // Les distances se calculaient contre `baustellenAdr || baustelle` : faute
  // d'adresse, on géocodait le NOM. Or les géocodeurs rendent presque toujours
  // « quelque chose » — le repli Photon n'a même pas de filtre pays. Mesuré sur
  // FINALTEST-BAU-002, sans adresse : l'app annonçait une économie de
  // « −3 843,4 km · 326,7 L · 588,04 € » pour DEUX personnes sur UNE vacation,
  // soit un chantier à 1 921 km de Saarbrücken.
  //
  // Ce n'était pas qu'un affichage : le §6 fait remonter cette économie à la
  // Statistik, où elle aurait faussé la rentabilité du chantier sans que
  // personne puisse dire d'où venait le chiffre.
  //
  // Le reste du calcul savait déjà se taire : `umweg != null` n'exclut
  // personne, et `kmFahrgemeinschaft` exige que TOUS les détours soient connus,
  // donc `ersparnisRechnen` rend `null` partout. Il suffisait de ne plus lui
  // fournir un faux repère. Sans adresse de chantier : on groupe encore (même
  // point de départ, même heure), on n'annonce plus d'économie.
  const zielAdresse = clean(baustellenAdr);
  const leer = { datum, baustelle: clean(baustelle), vorschlaege: [],
    adressePruefen: [], bereitsUnterwegs: [], alleine: [], ohneFahrer: [] };
  if (!datum || !clean(baustelle)) return leer;

  const maVon = new Map((mitarbeiter || []).map((m) => [norm(m.name), m]));
  const unterwegs = schonUnterwegs(fahrten, datum);

  // ---- §6.2 : le point de départ RÉEL de chacun ----
  const personen = [], adressePruefen = [], bereitsUnterwegs = [];
  // Règle 15 : une Schicht STORNIERT ne produit rien — ni proposition, ni
  // conducteur fantôme. Deux lignes pour la même personne : le début le plus
  // TÔT fait foi (il décide de l'heure du départ, comme fahrgemeinschaftEmpfehlung).
  const jePerson = new Map();
  for (const e of eintraege) {
    const n = norm(e && e.name);
    if (!n || niemandVorOrt(e.status)) continue;   // n°186
    const alt_ = jePerson.get(n);
    const min_ = minutenVon(e.von);
    if (!alt_ || (min_ != null && (alt_.min == null || min_ < alt_.min)))
      jePerson.set(n, { e, min: min_, unbestaetigt: alt_ ? (alt_.unbestaetigt || !!e.unbestaetigt) : !!e.unbestaetigt });
    else if (e.unbestaetigt) alt_.unbestaetigt = true;
  }
  for (const { e, min, unbestaetigt } of jePerson.values()) {
    const n = norm(e.name);
    const m = maVon.get(n) || null;
    const maId = (m && m.id) || null;
    const start = startpunktVon({ ma: m, name: e.name, datum, unterkuenfte,
      manuell: startManuell[maId || n] || null });
    const person = { maId, name: e.name, von: e.von || "", bis: e.bis || "",
      min, unbestaetigt: !!unbestaetigt, start: start.adresse, startQuelle: start.quelle,
      unterkunftId: start.unterkunftId || null, unterkunftName: start.unterkunftName || null };
    if ((maId && unterwegs.has(maId)) || unterwegs.has(n)) {
      bereitsUnterwegs.push({ ...person, grund: "fährt an diesem Tag schon mit" });
      continue;
    }
    if (start.quelle === "unbekannt") {
      // §5 : PAS d'exclusion silencieuse — « Adresse prüfen », à décider.
      adressePruefen.push({ ...person, grund: "keine Adresse hinterlegt — Adresse prüfen" });
      continue;
    }
    personen.push(person);
  }

  // ---- §6.1 : grappes d'heures compatibles (tolérance réglable) ----
  const sortiert = [...personen].sort((a, b) => (a.min ?? 9e9) - (b.min ?? 9e9));
  const vorschlaege = [], alleine = [], ohneFahrer = [];
  for (const gruppe of zeitGrappen(sortiert, +R.zeitToleranzMin || 60)) {
    if (gruppe.length < 1 + (+R.minMitfahrer || 1)) {
      for (const p of gruppe) alleine.push({ ...p, grund: "niemand fährt zur selben Zeit dorthin" });
      continue;
    }
    // ---- §9 : priorité 1 — la MÊME UNTERKUNFT (§18), puis les zones ----
    const toepfe = new Map();
    for (const p of gruppe) {
      const k = p.unterkunftId ? "uk:" + p.unterkunftId
        : (wohnzone(p.start) || { schluessel: "?" }).schluessel;
      if (!toepfe.has(k)) toepfe.set(k, []);
      toepfe.get(k).push(p);
    }
    // §6.3 : rapprocher les pots compatibles — même région, OU départs à
    // moins de `startDistanzMaxKm` l'un de l'autre quand la distance se sait.
    // BUGS-947 S132-8 — MEME REPROCHE ICI : un seul passage, et l ancre etait
    // `topfListe[i][0]`, la premiere personne du pot. Liage simple et point
    // fixe, comme pour les Baustellen voisines plus haut.
    const topfListe = [...toepfe.values()];
    const nahGenugP = (a, b) => {
      const za = wohnzone(a.start), zb = wohnzone(b.start);
      const d = dist(a.start, b.start);
      return d != null ? d <= (+R.startDistanzMaxKm || 30)
        : !!(za && zb && za.region && za.region === zb.region);
    };
    let topfeVerschmolzen = true;
    while (topfeVerschmolzen) {
      topfeVerschmolzen = false;
      for (let i = 0; i < topfListe.length && !topfeVerschmolzen; i++)
        for (let j = topfListe.length - 1; j > i; j--) {
          if (!topfListe[i].some((a) => topfListe[j].some((b) => nahGenugP(a, b)))) continue;
          topfListe[i].push(...topfListe[j]);
          topfListe.splice(j, 1);
          topfeVerschmolzen = true;
          break;
        }
    }

    for (const topf of topfListe) {
      if (topf.length < 1 + (+R.minMitfahrer || 1)) {
        for (const p of topf) alleine.push({ ...p, grund: "niemand aus derselben Gegend zur selben Zeit" });
        continue;
      }
      // ---- §6.4 : les conducteurs possibles — permis VALIDE (règle 7),
      //      véhicule roulant (TÜV/Werkstatt via la règle du Fuhrpark). ----
      const kandidaten = [];
      for (const p of topf) {
        if (!p.maId) continue;
        const fs = (fuehrerscheine || {})[p.maId] || null;
        // règle 7 — jamais sans permis valide, et valide LE JOUR DU TRAJET.
        if (!fahrbereitAm(fs, datum).fahrbereit) continue;
        const dienstFzId = fahrzeugFuerMitarbeiterAm(zuordnungen, p.maId, datum);
        const fz = dienstFzId ? (fahrzeuge || []).find((x) => x.id === dienstFzId) : null;
        if (dienstFzId) {
          // Test final 09.08 — LE TÜV SE JUGE AU JOUR DU TRAJET, comme le
          // permis deux lignes plus haut. Sans la date, `sperreFn` demandait
          // « ce TÜV est-il expiré MAINTENANT ? » : on pouvait donc planifier
          // demain une voiture dont le TÜV tombe ce soir. Le §9 dit l'inverse
          // — « avant expiration : possible ; après : impossible » — et
          // « après » se compte au jour où la voiture roule, pas au jour du clic.
          const gesperrt = fz
            ? fahrzeugEinsatzFehler(fz, { sperre: sperreFn ? sperreFn(fz, amTagDatum(datum) || new Date()) : null })
            : null;
          if (!gesperrt) kandidaten.push({ person: p, art: "dienst", fahrzeugId: dienstFzId,
            kennzeichen: fz ? fz.kennzeichen : null, plaetze: fz ? sitzplaetze(fz) : SITZE_STANDARD.auto,
            verbrauch: fz && +fz.verbrauch > 0 ? +fz.verbrauch : null });
        } else if (R.privatAutosErlaubt && fs && fs.privatAuto) {
          kandidaten.push({ person: p, art: "privat", fahrzeugId: "privat", kennzeichen: null,
            plaetze: +fs.privatAutoSitze > 0 ? Math.floor(+fs.privatAutoSitze) : SITZE_STANDARD.auto,
            verbrauch: null });
        }
      }
      if (!kandidaten.length) {
        ohneFahrer.push({ datum, baustelle: clean(baustelle),
          mitglieder: topf.map(({ maId, name, start, startQuelle, von }) => ({ maId, name, start, startQuelle, von })),
          grund: "niemand in dieser Gruppe hat ein nutzbares Fahrzeug" });
        continue;
      }
      // §23 : priorité de véhicule réglable ; à art égale, la plus grande capacité.
      kandidaten.sort((a, b) => {
        if (R.dienstZuerst && a.art !== b.art) return a.art === "dienst" ? -1 : 1;
        return b.plaetze - a.plaetze;
      });

      // ---- §6.5 : répartir — autant de voitures que la capacité l'exige.
      //  Un passager « trop loin » pour CE conducteur reste candidat pour la
      //  voiture SUIVANTE (peut-être conduite depuis sa propre zone) — il ne
      //  tombe en « alleine » que quand plus aucun conducteur ne reste.
      //  Terminaison : chaque tour retire au moins son conducteur.
      let restliste = [...topf];
      let fahrzeugNr = 0;
      while (restliste.length) {
        const kand = kandidaten.find((k) => restliste.includes(k.person));
        if (!kand) {
          if (restliste.length === 1)
            alleine.push({ ...restliste[0], grund: "niemand mehr, der fahren kann" });
          else ohneFahrer.push({ datum, baustelle: clean(baustelle),
            mitglieder: restliste.map(({ maId, name, start, startQuelle, von }) => ({ maId, name, start, startQuelle, von })),
            grund: "kein weiterer Fahrer für den Rest der Gruppe" });
          break;
        }
        fahrzeugNr++;
        const fahrer = kand.person;
        const uebrige = restliste.filter((p) => p !== fahrer);
        // §6.6 : chaque passager potentiel porte son détour — trié du plus
        // petit ; au-delà du seuil réglé, il attend la voiture suivante.
        const bewertet = uebrige.map((p) => {
          const gleicheTuer = p.unterkunftId && p.unterkunftId === fahrer.unterkunftId;
          const u = gleicheTuer ? 0 : umwegKm(dist, fahrer.start, p.start, zielAdresse);
          return { p, umweg: u };
        }).sort((a, b) => (a.umweg ?? 9e9) - (b.umweg ?? 9e9));
        const genommen = new Set([fahrer]);
        const mitfahrer = [];
        // §6.6 : la limite vaut en km OU en minutes — les minutes sont
        // estimées à 50 km/h de moyenne (une estimation, comme les économies).
        const umwegMin = fahrMinuten;
        for (const { p, umweg } of bewertet) {
          if (mitfahrer.length >= kand.plaetze) break;
          if (umweg != null && (umweg > (+R.umwegMaxKm || 15)
            || umwegMin(umweg) > Math.max(+R.umwegMaxMin || 20, umwegMin(+R.umwegMaxKm || 15)))) continue;   // BA-05 · G-04 : la limite en minutes ne coupe jamais sous la « Umweg-Grenze (km) » réglée à l'écran
          mitfahrer.push({ ...p, umweg });
          genommen.add(p);
        }
        if (mitfahrer.length < (+R.minMitfahrer || 1)) {
          alleine.push({ ...fahrer, grund: "keine Mitfahrer im vertretbaren Umweg" });
          restliste = restliste.filter((p) => p !== fahrer);
          continue;
        }
        // ---- §7 : les économies, à partir des distances connues ----
        const alle = [fahrer, ...mitfahrer];
        const einzeln = alle.map((p) => dist(p.start, zielAdresse));
        // ============================================================
        //  SZENARIO S47, 05.09.2026 — UNE PORTE, UN DÉTOUR.
        //
        //  Le détour se comptait UNE FOIS PAR TÊTE. Or les trois hommes de
        //  `P-UK-HAUS-LINDEN` sont ramassés à UNE seule porte : le conducteur
        //  s'y détourne une fois, pas trois. Le code connaissait déjà la
        //  notion — `gleicheTuer` (plus haut) met le détour à 0 quand le
        //  passager dort chez le CONDUCTEUR — mais ne l'appliquait pas ENTRE
        //  passagers. Le défaut mordait donc exactement sur le terrain de
        //  S47, où le conducteur vient d'ailleurs (Braun habite Hannover) et
        //  les passagers partagent une porte.
        //
        //  Mesuré sur le sol du banc (Braun→Ziel 38,0 ; Braun→Linden 6,0 ;
        //  Linden→Ziel 41,8, donc un détour de 9,8 km) :
        //      détour compté      3 × 9,8 = 29,4 km   au lieu de   9,8 km
        //      km Fahrgemeinschaft      134,8 km      au lieu de   95,6 km
        //      économie annoncée        192,0 km      au lieu de  231,2 km
        //      départ recommandé          04:24       au lieu de   04:48
        //  39,2 km d'économie perdus sur UN trajet — et ce nombre remonte à
        //  la `FgStatistik` (§19.4), où plus personne ne peut le retracer.
        //  Les 24 minutes, elles, sont l'heure que quatre hommes lisent le
        //  matin : le §12 plus bas exige d'elle qu'elle dise VRAI.
        //
        //  Une porte = une Unterkunft partagée, ou à défaut une adresse de
        //  départ identique. Deux portes distinctes se paient toujours deux
        //  fois — le banc le tient aussi.
        // ============================================================
        const proTuer = new Map();
        for (const m of mitfahrer) {
          const tuer = m.unterkunftId ? "uk:" + m.unterkunftId : "adr:" + norm(m.start);
          if (!proTuer.has(tuer)) proTuer.set(tuer, m.umweg ?? 0);
        }
        const gesamtUmweg = [...proTuer.values()].reduce((s, u) => s + u, 0);
        const kmReferenz = einzeln.every((k) => k != null)
          ? einzeln.reduce((s, k) => s + 2 * k, 0) : null;
        const fahrerKm = dist(fahrer.start, zielAdresse);
        const kmFahrgemeinschaft = fahrerKm != null && mitfahrer.every((m) => m.umweg != null)
          ? 2 * (fahrerKm + gesamtUmweg) : null;
        const ersparnis = ersparnisRechnen({ kmReferenz, kmFahrgemeinschaft,
          regeln: kand.verbrauch ? { ...R, verbrauchL100: kand.verbrauch } : R });
        // §12 : l'heure de départ RECOMMANDÉE — Schichtbeginn moins le trajet
        // estimé (50 km/h) moins 15 min de marge. Une recommandation, pas un ordre.
        //
        // « L'heure de départ recommandée est écrasée sur « 00:00 » quand le
        // départ tombe la veille » — 02.09.2026, agents. `Math.max(0, …)` ne
        // protégeait pas du débordement : il le rendait INVISIBLE et rendait
        // l'heure fausse. 305 km pour une Schicht à 05:00 → départ à 22:39 LA
        // VEILLE ; qui lisait « 00:00 » partait 2 h 39 trop tard. Le module
        // travaille explicitement sur de longues distances (un chantier à
        // 1 921 km, §5). Le champ sait se taire quand il ne sait pas ; quand il
        // sait, il doit dire VRAI — donc l'heure réelle, et de quel jour elle est.
        const abfahrt = (() => {
          const frueh = alle.reduce((f, p) => (p.min != null && (f == null || p.min < f) ? p.min : f), null); if (frueh == null || fahrerKm == null) return { zeit: "", tageVorher: 0 };   // audit 11.11.2026 : le début le plus TÔT de l'équipage fait foi, pas celui du conducteur
          const fahrminuten = vorlaufMinuten(fahrerKm + gesamtUmweg);
          const roh = frueh - fahrminuten; const [jj, mm, tt0] = String(datum || "").split("-").map(Number); const ab = berlinInstant(jj, mm, tt0, 0, frueh); const real = ab ? berlinTeile(new Date(ab.getTime() - fahrminuten * 60000)) : null;   // BA-05 · G-05 : en INSTANTS (nuit de bascule 23/25 h), pas en minutes d'horloge
          const tageVorher = real ? Math.max(0, berlinTageDiff(berlinInstant(real.jahr, real.monat, real.tag, 12), berlinInstant(jj, mm, tt0, 12)) || 0) : (roh < 0 ? Math.ceil(-roh / 1440) : 0);
          const t = real ? real.stunde * 60 + real.minute : roh + tageVorher * 1440;
          return { zeit: String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"),
            tageVorher };
        })();
        // ---- §8 : le score, motifs à l'appui ----
        const gleicheUnterkunft = alle.every((p) => p.unterkunftId && p.unterkunftId === fahrer.unterkunftId);
        const zoneF = wohnzone(fahrer.start);
        const score = scoreRechnen({
          gleicheUnterkunft,
          gleicheZeit: alle.every((p) => p.min != null && fahrer.min != null && Math.abs(p.min - fahrer.min) <= 15),
          gleicheZone: !!zoneF && mitfahrer.every((m) => (wohnzone(m.start) || {}).schluessel === zoneF.schluessel),
          umweg: mitfahrer.length && mitfahrer.every((m) => m.umweg != null)
            ? R1(Math.max(...mitfahrer.map((m) => m.umweg))) : null,
          regeln: R, dienstFahrzeug: kand.art === "dienst", privatFahrzeug: kand.art === "privat",
          auslastung: kand.plaetze > 0 ? mitfahrer.length / kand.plaetze : null,
          fahrerWechsel: fruehereFahrer.size > 0
            && !fruehereFahrer.has(fahrer.maId) && !fruehereFahrer.has(norm(fahrer.name)),
        });
        restliste = restliste.filter((p) => !genommen.has(p));
        vorschlaege.push({
          datum, baustelle: clean(baustelle), uhrzeit: fahrer.von || (alle[0] && alle[0].von) || "",
          fahrer: { maId: fahrer.maId, name: fahrer.name, start: fahrer.start, startQuelle: fahrer.startQuelle },
          fahrzeugId: kand.fahrzeugId, fahrzeugArt: kand.art, kennzeichen: kand.kennzeichen,
          plaetze: kand.plaetze,
          mitfahrer: mitfahrer.map(({ maId, name, start, startQuelle, von, umweg, unterkunftName }) =>
            ({ maId, name, start, startQuelle, von, umweg, unterkunftName })),
          treffpunkt: gleicheUnterkunft ? (fahrer.unterkunftName || "") : "",
          unterkunftName: fahrer.unterkunftName || null,
          abfahrtEmpfohlen: abfahrt.zeit,
          // La veille (ou plus tôt) : l'heure seule mentirait sur le JOUR.
          abfahrtVortag: abfahrt.tageVorher > 0, abfahrtTageVorher: abfahrt.tageVorher,
          // §4 : une Schicht non confirmée reste une SIMULATION — jamais
          // intégrée définitivement (le repository refuse de la valider).
          simulation: alle.some((p) => p.unbestaetigt),
          // ============================================================
          //  05.09.2026 — DÉCISION n°12 DE PROPRIETAIRE (S47) : « Depuis le
          //  départ réel du conducteur (95,6 km), détour compté ET
          //  AFFICHÉ. » Le trajet sortait déjà (`kmFahrgemeinschaft`,
          //  dans `ersparnis`) ; LE DÉTOUR, LUI, MOURAIT ICI. `gesamtUmweg`
          //  est le seul chiffre qui dise combien de kilomètres le
          //  conducteur fait EN PLUS pour ramasser les autres — une porte
          //  comptée une fois — et l'écran ne pouvait pas l'afficher
          //  puisque personne ne le lui rendait. Il ne restait que les
          //  détours PAR TÊTE (`m.umweg`, 9,8 km trois fois pour une seule
          //  porte) : un lecteur qui les additionne retrouve exactement le
          //  triple comptage que ② vient de corriger.
          //  C'est une LECTURE de plus, pas un calcul de plus : la valeur
          //  est celle qui a servi à `kmFahrgemeinschaft`, jamais recomptée.
          // ============================================================
          umwegGesamt: mitfahrer.length && mitfahrer.every((m) => m.umweg != null)
            ? R1(gesamtUmweg) : null,
          fahrzeugNr, ...ersparnis, score,
          hinweis: restliste.length ? "weiteres Fahrzeug nötig — nicht alle passen hinein" : null,
        });
      }
    }
  }
  vorschlaege.sort((a, b) => (b.score.summe - a.score.summe)
    || ((b.kmErsparnis ?? -1) - (a.kmErsparnis ?? -1)));
  return { datum, baustelle: clean(baustelle), vorschlaege,
    adressePruefen, bereitsUnterwegs, alleine, ohneFahrer };
}

// ------------------------------------------------------------
//  §14 — LA RÉACTION AUX CHANGEMENTS : une FG validée reste-t-elle
//  valable ? Confrontée au plan et au Fuhrpark d'AUJOURD'HUI.
// ------------------------------------------------------------
/** Qui est ENCORE planifié sur cette Baustelle ce jour-là.
 *  Une Schicht stornierte ne compte pas ; déplacé sur un autre chantier vaut
 *  retiré — il ne peut pas conduire ici. Lecture UNIQUE : `fgAktualitaet` et
 *  la cascade d'annulation doivent voir exactement la même chose. */
export function nochGeplantNamen(fg, eintraege = []) {
  return new Set((eintraege || [])
    .filter((e) => !niemandVorOrt(e && e.status)
      && (!e.baustelle || norm(e.baustelle) === norm(fg.baustelle)))
    .map((e) => norm(e.name)));
}

export function fgAktualitaet(fg, { eintraege = [], fahrzeuge = [], sperreFn = null,
  fuehrerscheine = null } = {}) {
  const probleme = [];
  if (!fg || fg.status === "Beendet" || fg.status === "Abgelehnt") return probleme;
  const daNamen = nochGeplantNamen(fg, eintraege);
  // ============================================================
  //  BUGS-947 S132-7 — UN HOMME SANS NOM N EST PAS UN HOMME DISPARU.
  //
  //  La presence se jugeait sur `norm(name)` SEUL. Une personne qui ne porte
  //  qu un `maId` — nom vide — ne pouvait donc jamais etre trouvee au plan :
  //  le conducteur etait signale « fahrer_ausgefallen » a chaque passage, et
  //  le passager « n a plus de place », sur une Fahrgemeinschaft parfaitement
  //  en ordre. Le plan porte aussi des `maId` : on les compare. Et quand ni
  //  nom ni id ne sont la, on ne conclut RIEN — un trou n est pas une absence.
  // ============================================================
  const daIds = new Set((eintraege || [])
    .filter((e) => !niemandVorOrt(e && e.status)
      && (!e.baustelle || norm(e.baustelle) === norm(fg.baustelle)))
    .map((e) => clean(e && e.maId)).filter(Boolean));
  const istDa = (p) => {
    const nm = norm(p && p.name), id = clean(p && p.maId);
    if (!nm && !id) return true;                 // rien a juger
    return (!!nm && daNamen.has(nm)) || (!!id && daIds.has(id));
  };
  const nennung = (p) => clean(p && p.name) || clean(p && p.maId) || "—";
  if (fg.fahrer && !istDa(fg.fahrer))
    probleme.push({ typ: "fahrer_ausgefallen",
      text: `Fahrer ${nennung(fg.fahrer)} ist nicht mehr für ${fg.baustelle} am ${textTag(fg.datum)} eingeplant` });
  for (const m of fg.mitfahrer || [])
    if (!istDa(m))
      probleme.push({ typ: "passagier_offen",
        text: `${nennung(m)} ist nicht mehr eingeplant — Platz prüfen` });
  // Le véhicule ne se juge QUE si la liste du Fuhrpark est LÀ — une liste
  // encore vide (chargement) ne doit pas fabriquer de faux « disparu ».
  if (fg.fahrzeugId && fg.fahrzeugId !== "privat" && Array.isArray(fahrzeuge) && fahrzeuge.length) {
    const fz = fahrzeuge.find((x) => x.id === fg.fahrzeugId);
    // Même correction qu'à la règle 7 : le TÜV d'un covoiturage déjà confirmé
    // se juge au jour où il roule (`fg.datum`), pas au jour où on regarde.
    const sperre = fz
      ? fahrzeugEinsatzFehler(fz, { sperre: sperreFn ? sperreFn(fz, amTagDatum(fg.datum) || new Date()) : null })
      : "Fahrzeug existiert nicht mehr im Fuhrpark";
    if (sperre) probleme.push({ typ: "fahrzeug_problem", text: sperre });
  }
  // §14 « permis expiré » — quand les Führerscheine sont fournis, le
  // conducteur confirmé doit toujours pouvoir conduire (règle 7).
  if (fuehrerscheine && fg.fahrer && fg.fahrer.maId) {
    // AUDIT G04 : au jour du trajet — un permis périmé le 09 interdit de
    // conduire le 11, et l'app doit le dire dès aujourd'hui.
    const st = fahrbereitAm(fuehrerscheine[fg.fahrer.maId] || null, fg.datum);
    if (!st.fahrbereit) probleme.push({ typ: "fahrer_ausgefallen",
      text: `Fahrer ${fg.fahrer.name}: ${st.label} (Stand ${textTag(fg.datum)}) — darf nicht fahren` });
  }
  // Règle 8 : la capacité ne se dépasse jamais — même après une modification.
  if (fg.plaetze != null && (fg.mitfahrer || []).length > (+fg.plaetze || 0))
    probleme.push({ typ: "passagier_offen",
      text: `${(fg.mitfahrer || []).length} Mitfahrer für ${fg.plaetze} Plätze — Kapazität prüfen` });
  // §15 : une Schicht « Problem » met la Fahrgemeinschaft « à vérifier ».
  const problemSchicht = (eintraege || []).some((e) => clean(e && e.status) === "Problem"
    && (!e.baustelle || norm(e.baustelle) === norm(fg.baustelle))
    && [fg.fahrer, ...(fg.mitfahrer || [])].some((p) => p && norm(p.name) === norm(e.name)));
  if (problemSchicht) probleme.push({ typ: "sonstiges",
    text: `Schicht auf ${fg.baustelle} steht auf „Problem" — Fahrgemeinschaft prüfen` });
  return probleme;
}

// ------------------------------------------------------------
//  Test final 10.08 · S-077 — LE COVOITURAGE NE SURVIT PAS À SA MISSION.
//
//  Wortlaut (grand scénario n°8) : « Fahrgemeinschaft → dissoute /
//  invalide ». Mesuré avant correction, sur FINALTEST-BAU-009 passée en
//  Storniert avec une FG confirmée (Mitarbeiter 115 conducteur, Milan
//  Alder passager) :
//
//      maFgStatusAm(Dorian)  →  « fahrer »      (inchangé)
//      maFgStatusAm(Milan)   →  « mitfahrer »   (inchangé)
//
//  Le même homme lisait, à un écran d'écart, « Dieser Einsatz findet
//  nicht statt » dans sa cloche et un covoiturage confirmé sur sa carte.
//  Le contrôle existe bien — `fgAktualitaet` — mais son SEUL déclencheur
//  est l'ouverture de l'écran Fahrgemeinschaft sur ce jour précis. Tant
//  que personne ne l'ouvre, le conducteur part.
//
//  Et quand il s'exécutait enfin, il nommait mal la cause : deux lignes
//  « n'est plus planifié », comme si on avait retiré des gens du plan,
//  suivies d'un statut « Problem » — un arbitrage à rendre là où il n'y a
//  plus rien à arbitrer.
//
//  D'où la distinction que la machine doit faire elle-même :
//    · plus PERSONNE du groupe ne va sur ce chantier ce jour-là → le
//      trajet n'a plus de destination, la FG est DISSOUTE (« Beendet —
//      bleibt dokumentiert ») ;
//    · il en reste → c'est un vrai « Problem » : quelqu'un doit
//      réorganiser ce qui subsiste.
//  Aucune notification de plus au Mitarbeiter : il a déjà « Baustelle
//  storniert », et deux messages pour un seul événement, c'est le défaut
//  qu'on venait de corriger dans sa cloche.
// ------------------------------------------------------------
export const FG_STORNO_WIRKUNG = ["unberuehrt", "aufloesen", "pruefen"];

/** Les gens d'un trajet, quelle que soit sa forme : une Fahrgemeinschaft
 *  porte `fahrer:{name}`, une Fahrt manuelle porte `fahrerName`. Les deux
 *  emmènent des hommes sur un chantier — la règle est la même. */
function trajektPersonen(x) {
  const fahrer = x.fahrer || (clean(x.fahrerName) ? { maId: x.fahrerId || null, name: x.fahrerName } : null);
  return [fahrer, ...(x.mitfahrer || [])].filter((p) => p && clean(p.name));
}

function stornoWirkungRoh(x, eintraege) {
  const leer = { wirkung: "unberuehrt", weg: [], bleiben: [] };
  const daNamen = nochGeplantNamen(x, eintraege);
  const leute = trajektPersonen(x);
  if (!leute.length) return leer;
  const bleiben = leute.filter((p) => daNamen.has(norm(p.name)));
  const weg = leute.filter((p) => !daNamen.has(norm(p.name)));
  if (!weg.length) return { ...leer, bleiben };
  return { wirkung: bleiben.length ? "pruefen" : "aufloesen", weg, bleiben };
}

/** Test final 10.08 · S-077 (suite) — LA FAHRT MANUELLE AUSSI.
 *
 *  Mesuré en production après avoir corrigé la Fahrgemeinschaft : la
 *  cascade tenait l'entité À STATUT (`state:fahrgemeinschaften`, issue du
 *  cycle Vorschlag → Bestätigt) et laissait intacte la **Fahrt** que
 *  l'Einsatzplanung crée à la main — l'autre moitié du même écran, celle
 *  que le Fuhrpark lit. Sur une Schicht annulée à 01:29, la carte
 *  affichait encore, sans un mot : « 🚗 FINALTEST-BAU-007 · 05:30 ·
 *  Fahrer Mitarbeiter 115 · DA-AB 1070 · FINALTEST-MA-04 ». Deux hommes
 *  et une voiture de société pointés sur un chantier qui n'existe plus.
 *
 *  Une Fahrt n'a pas de statut : rien à basculer, donc rien à purger. On
 *  la SIGNALE, comme la demande de carburant — le fait, le motif, et la
 *  décision à l'humain. */
export function fahrtStornoWirkung(fahrt, { eintraege = [] } = {}) {
  if (!fahrt) return { wirkung: "unberuehrt", weg: [], bleiben: [] };
  return stornoWirkungRoh(fahrt, eintraege);
}

/** Index `fahrtId → wirkung` pour l'écran des Fahrten du jour. */
export function fahrtenOhneSchicht({ fahrten = [], eintraege = [] } = {}) {
  const m = new Map();
  for (const f of fahrten || []) {
    if (!f || !f.id) continue;
    const w = fahrtStornoWirkung(f, { eintraege });
    if (w.wirkung !== "unberuehrt") m.set(f.id, w);
  }
  return m;
}

export function fgStornoWirkung(fg, { eintraege = [] } = {}) {
  const leer = { wirkung: "unberuehrt", weg: [], bleiben: [] };
  if (!fg || !["Bestätigt", "Änderung erforderlich", "Problem"].includes(fg.status)) return leer; // 27.10.2026 · audit FG n°9
  const daNamen = nochGeplantNamen(fg, eintraege);
  const leute = trajektPersonen(fg);
  if (!leute.length) return leer;
  const bleiben = leute.filter((p) => daNamen.has(norm(p.name)));
  const weg = leute.filter((p) => !daNamen.has(norm(p.name)));
  if (!weg.length) return { ...leer, bleiben };
  return { wirkung: bleiben.length ? (fg.status === "Problem" ? "unberuehrt" : "pruefen") : "aufloesen", weg, bleiben }; // n°9 : déjà « Problem » = déjà à reprendre
}

/** Les FG de CE jour et de CE chantier, avec l'effet de l'annulation sur
 *  chacune. Le ciblage est exact : annuler le lundi ne touche pas au mardi,
 *  ni au chantier voisin. */
export function stornoBetroffeneFgs({ fahrgemeinschaften = [], datum, baustelle, eintraege = [] } = {}) {
  const out = [];
  for (const fg of fahrgemeinschaften || []) {
    if (!fg || fg.datum !== datum) continue;
    if (clean(baustelle) && norm(fg.baustelle) !== norm(baustelle)) continue;
    const w = fgStornoWirkung(fg, { eintraege });
    if (w.wirkung === "unberuehrt") continue;
    out.push({ fg, ...w });
  }
  return out;
}

// ------------------------------------------------------------
//  §15 — LES STATUTS DE SCHICHT : une économie n'est RÉELLE que si le
//  trajet a eu lieu (Erfolgreich/Problem-exécuté) — jamais sur un Ausfall.
// ------------------------------------------------------------
export function fgWirksam(fg, schichtStatus) {
  if (!fg || fg.status !== "Bestätigt") return false;
  const s = clean(schichtStatus);
  if (s === "Storniert" || s.startsWith("Ausfallschicht")) return false;
  return true;
}

// ------------------------------------------------------------
//  §16 — KRAFTSTOFF : une équipe validée à N véhicules qui dépose PLUS de
//  N demandes de carburant pour le même jour/chantier — une alerte, pas un
//  refus automatique (le trajet réel a pu changer).
// ------------------------------------------------------------
export function kraftstoffKonflikte(fahrgemeinschaften = [], anfragen = []) {
  const out = [];
  const bestaetigte = (fahrgemeinschaften || []).filter((f) => f.status === "Bestätigt");
  const jeTag = new Map();
  for (const fg of bestaetigte) {
    const k = fg.datum + "|" + norm(fg.baustelle);
    if (!jeTag.has(k)) jeTag.set(k, { datum: fg.datum, baustelle: fg.baustelle, fgs: [], leute: new Set() });
    const g = jeTag.get(k);
    g.fgs.push(fg);
    if (fg.fahrer) { if (fg.fahrer.maId) g.leute.add(fg.fahrer.maId); if (norm(fg.fahrer.name)) g.leute.add(norm(fg.fahrer.name)); }
    for (const m of fg.mitfahrer || []) { if (m.maId) g.leute.add(m.maId); if (norm(m.name)) g.leute.add(norm(m.name)); }
  }
  for (const g of jeTag.values()) {
    const passend = (anfragen || []).filter((a) => a && a.datum === g.datum
      && norm(a.baustelle) === norm(g.baustelle)
      && ((a.maId && g.leute.has(a.maId)) || (norm(a.name || a.maName) && g.leute.has(norm(a.name || a.maName)))));
    if (passend.length > g.fgs.length)
      out.push({ datum: g.datum, baustelle: g.baustelle,
        fahrzeuge: g.fgs.length, anfragen: passend.length,
        maIds: passend.map((a) => a.maId).filter(Boolean),
        // AUD-D11-303 (04.11.2026) : « am 2026-09-24 » et « 1 Fahrzeug(en) » — le jour se lit à l'allemande, le nombre accorde son nom.
        text: `${g.baustelle} am ${/^\d{4}-\d{2}-\d{2}$/.test(String(g.datum)) ? String(g.datum).split("-").reverse().join(".") : g.datum}: Fahrgemeinschaft mit ${g.fgs.length} ${g.fgs.length === 1 ? "Fahrzeug" : "Fahrzeugen"} bestätigt — aber ${passend.length} getrennte Kraftstoff-Anfragen` });
  }
  return out;
}

// ------------------------------------------------------------
//  §20 — L'INDICATEUR PAR MITARBEITER pour l'Einsatzplanung : six états,
//  qui n'affectent JAMAIS les statuts de la Schicht.
// ------------------------------------------------------------
// ============================================================
//  12.10.2026 · n°477 (constat VT2609 n°80) — L'ÉQUIPAGE NE DISAIT PAS
//  QU'IL MANQUAIT QUELQU'UN.
//
//  La carte d'un équipage décidé écrivait « 2 👥 » sans dire que le plan en
//  attend trois : l'Einsatzleitung voyait une voiture organisée, et le
//  troisième homme restait sans transport sans que rien ne le nomme.
//
//  POURQUOI CE N'EST PAS UN MOTIF DE `fgAktualitaet`. Un motif de cette
//  lecture fait basculer l'équipage en « Problem » (repository.js, la ronde
//  d'actualité) et INTERDIT sa confirmation (« Nicht mehr aktuell »). Or un
//  homme planifié qui ne monte pas dans la voiture n'est pas une panne : il
//  vient par ses propres moyens, ou une seconde voiture l'emmène. Mettre ce
//  fait là aurait cassé la confirmation de presque tous les équipages. C'est
//  donc une LECTURE à part, qui ne décide rien et ne fait que nommer.
//
//  CETTE LECTURE EXISTAIT DÉJÀ, recopiée à la main dans `menue.js` (le compas
//  de la Dispo, `ohnePlatz`), et elle n'y vivait que dans l'ombre d'un AUTRE
//  fait : le compas ne regarde un équipage que si quelqu'un a QUITTÉ le plan.
//  Un équipage auquel il manque simplement un homme ne produisait donc rien,
//  nulle part. Elle sort ici, et le compas l'appelle au lieu de la refaire.
// ============================================================
/** Les hommes PLANIFIÉS sur la Baustelle de cet équipage, ce jour-là, qui n'en
 *  sont pas et que personne d'autre n'emmène.
 *
 *  Un Einsatz sans Baustelle NE COMPTE PAS : on ne nomme pas un homme comme
 *  manquant d'une voiture quand on ne sait pas sur quel chantier il va (c'est
 *  la lecture stricte que `menue.js` s'était déjà donnée, et elle est plus
 *  prudente que celle de `nochGeplantNamen`, qui cherche l'inverse).
 *  Un homme que `maFgStatusAm` trouve conducteur, passager ou en panne
 *  ailleurs n'est pas « sans place » : il est organisé. Un homme seulement
 *  PROPOSÉ (`vorschlag`) l'est encore, puisque rien n'est décidé pour lui. */
export function fgNichtDabei(fg, { eintraege = [], fahrgemeinschaften = [], vorschlaege = [] } = {}) {
  if (!fg || !clean(fg.baustelle) || !fg.datum) return [];
  const drin = new Set([fg.fahrer, ...(fg.mitfahrer || [])]
    .filter((p) => p && clean(p.name)).map((p) => norm(p.name)));
  const namen = [];
  for (const e of eintraege || []) {
    if (!e || !clean(e.name) || niemandVorOrt(e.status)) continue;
    if (norm(e.baustelle) !== norm(fg.baustelle)) continue;
    if (drin.has(norm(e.name))) continue;
    const st = maFgStatusAm({ fahrgemeinschaften, vorschlaege,
      maIdOderName: e.maId || e.name, datum: fg.datum, baustelle: fg.baustelle });
    if (st.stufe !== "nicht_organisiert" && st.stufe !== "vorschlag") continue;
    namen.push(clean(e.name));
  }
  return [...new Set(namen)];
}

export function maFgStatusAm({ fahrgemeinschaften = [], vorschlaege = [],
  maIdOderName, datum, baustelle = null } = {}) {
  const ich = (x) => x && ((x.maId && x.maId === maIdOderName) || norm(x.name) === norm(maIdOderName));
  const passt = (f) => f.datum === datum && (!baustelle || norm(f.baustelle) === norm(baustelle));
  for (const fg of fahrgemeinschaften || []) {
    if (!passt(fg)) continue;
    if (fg.status === "Problem" && (ich(fg.fahrer) || (fg.mitfahrer || []).some(ich)))
      return { stufe: "problem", fg };
    if (fg.status !== "Bestätigt") continue;
    if (ich(fg.fahrer)) return { stufe: "fahrer", fg };
    if ((fg.mitfahrer || []).some(ich)) return { stufe: "mitfahrer", fg };
  }
  for (const v of vorschlaege || []) {
    if (!passt(v)) continue;
    if (ich(v.fahrer) || (v.mitfahrer || []).some(ich)) return { stufe: "vorschlag", vorschlag: v };
  }
  return { stufe: "nicht_organisiert" };
}

// ------------------------------------------------------------
//  §19.4 — LA STATISTIK du module : proposées, validées, véhicules évités,
//  km/L/€ estimés ET confirmés, occupation moyenne, refus par motif.
// ------------------------------------------------------------
export function fgStatistik(fahrgemeinschaften = [], vorschlaege = [], regeln = null) {
  const R2_ = (x) => Math.round((x || 0) * 100) / 100;
  const st = { vorgeschlagen: (vorschlaege || []).length
      + (fahrgemeinschaften || []).filter((f) => f && f.quelleVorschlagId).length,
    bestaetigt: 0, abgelehnt: 0,
    beendet: 0, problem: 0, fahrzeugeVermieden: 0,
    geschaetzt: { km: 0, liter: 0, betrag: 0 }, bestaetigtReal: { km: 0, liter: 0, betrag: 0 },
    auslastung: null, ablehnGruende: {}, jeBaustelle: {} }; const ohne = { geschaetzt: 0, real: 0 };   // A4 (23.12) : trajets dont la distance n'est pas connue — « 0 km » n'est pas une mesure
  let sitze = 0, besetzt = 0;
  for (const fg of fahrgemeinschaften || []) {
    if (fg.status === "Bestätigt") {
      st.bestaetigt++;
      st.fahrzeugeVermieden += (fg.mitfahrer || []).length ? (fg.mitfahrer || []).length : 0;
      if (fg.kmErsparnis != null) {
        st.geschaetzt.km = R2_(st.geschaetzt.km + fg.kmErsparnis);
        st.geschaetzt.liter = R2_(st.geschaetzt.liter + (fg.liter || 0));
        st.geschaetzt.betrag = R2_(st.geschaetzt.betrag + (fg.betrag || 0));
        if (fg.durchgefuehrt) {
          st.bestaetigtReal.km = R2_(st.bestaetigtReal.km + fg.kmErsparnis);
          st.bestaetigtReal.liter = R2_(st.bestaetigtReal.liter + (fg.liter || 0));
          st.bestaetigtReal.betrag = R2_(st.bestaetigtReal.betrag + (fg.betrag || 0));
        }
      }
      if (fg.kmErsparnis == null) { ohne.geschaetzt++; if (fg.durchgefuehrt) ohne.real++; } sitze += +fg.plaetze || 0;
      besetzt += (fg.mitfahrer || []).length;
      const b = clean(fg.baustelle);
      st.jeBaustelle[b] = st.jeBaustelle[b] || { bestaetigt: 0, kmErsparnis: 0 };
      st.jeBaustelle[b].bestaetigt++; if (fg.kmErsparnis == null) st.jeBaustelle[b].ohneStrecke = (st.jeBaustelle[b].ohneStrecke || 0) + 1;
      st.jeBaustelle[b].kmErsparnis = R2_(st.jeBaustelle[b].kmErsparnis + (fg.kmErsparnis || 0));
    }
    if (fg.status === "Abgelehnt") {
      st.abgelehnt++;
      const g = clean(fg.ablehnGrund) || "ohne Grund";
      st.ablehnGruende[g] = (st.ablehnGruende[g] || 0) + 1;
    }
    if (fg.status === "Beendet") { st.beendet++; if (fg.durchgefuehrt) beendetErsparnisZaehlen(st, fg, R2_); } // 27.10.2026 · audit FG n°7
    if (fg.status === "Problem") st.problem++;
  }
  st.auslastung = sitze > 0 ? Math.round(besetzt / sitze * 100) / 100 : null; if (ohne.geschaetzt) st.ohneStrecke = ohne;
  // ============================================================
  //  04.11.2026 · AUD-D13-003 — LES LITRES DE L'ÉCRAN SUIVENT LA RÈGLE DE
  //  L'ÉCRAN. `liter`/`betrag` sont figés à la création de chaque trajet avec
  //  la règle DU MOMENT ; la tuile additionnait ces valeurs figées sous la
  //  règle COURANTE affichée juste dessous (« 383 km · 26,1 L » sous
  //  « Verbrauch: 8,5 L/100 » : 32,6 L attendus). Avec `regeln`, la somme se
  //  recompose depuis les km et la règle affichée, ARRONDIE UNE FOIS (le Q25
  //  « l'écran se recompose toujours ») ; sans elle, la lecture d'avant.
  // ============================================================
  if (regeln) {   // BA-05 · G-07b (décision M1, 12.11.2026) : la tuile = la SOMME DES CARTES affichées (chaque carte arrondie comme elle s'affiche, `ersparnisAnzeige`), ce que la GF et le Büro vérifient à la main — plus « arrondie une fois »
    const karten = (fahrgemeinschaften || []).filter((f) => f && f.status === "Bestätigt" && f.kmErsparnis != null).map((f) => ({ real: !!f.durchgefuehrt, k: ersparnisAnzeige(f, regeln) }));
    for (const [t, nurReal] of [[st.geschaetzt, false], [st.bestaetigtReal, true]]) {
      t.liter = R1(karten.filter((x) => !nurReal || x.real).reduce((s, x) => s + (x.k.liter || 0), 0));
      t.betrag = R2(karten.filter((x) => !nurReal || x.real).reduce((s, x) => s + (x.k.betrag || 0), 0));
    }
  }
  return st;
}

/** 04.11.2026 · AUD-D13-002 — la période que la Statistik regarde : le « Tag »
 *  choisi (défaut), sa semaine ISO (lundi → dimanche) ou « gesamt ». La tuile
 *  affichait « TAG Mi., 04.11.2026 » et additionnait TOUS les jours. */
export const FG_ZEITRAEUME = ["tag", "woche", "gesamt"];
export function fgImZeitraum(liste = [], datum = "", zeitraum = "tag") {
  const arr = (liste || []).filter(Boolean);
  const t = String(datum || "").slice(0, 10);
  if (zeitraum === "gesamt" || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return arr;
  if (zeitraum === "woche") {
    const d = new Date(`${t}T12:00:00Z`);
    const mo = new Date(d); mo.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const so = new Date(mo); so.setUTCDate(mo.getUTCDate() + 6);
    const von = mo.toISOString().slice(0, 10), bis = so.toISOString().slice(0, 10);
    return arr.filter((x) => { const k = String(x.datum || "").slice(0, 10); return k >= von && k <= bis; });
  }
  return arr.filter((x) => String(x.datum || "").slice(0, 10) === t);
}

// ------------------------------------------------------------
//  Les gardes de saisie du nouveau modèle.
// ------------------------------------------------------------
export function fgFehler(fg) {
  if (!clean(fg && fg.datum)) return "Datum ist Pflicht";
  if (!clean(fg && fg.baustelle)) return "Baustelle ist Pflicht";
  if (!fg.fahrer || (!clean(fg.fahrer.name) && !fg.fahrer.maId)) return "Fahrer ist Pflicht";
  if (!Array.isArray(fg.mitfahrer) || !fg.mitfahrer.length) return "Mindestens ein Mitfahrer";
  if (fg.plaetze != null && (+fg.plaetze || 0) < fg.mitfahrer.length)
    return "Mehr Mitfahrer als Plätze — Kapazität prüfen (Regel 8)";
  return fgPersonenFehler(fg); // 27.10.2026 · audit FG n°6 : personne deux fois dans la voiture
}

// ------------------------------------------------------------
//  27.10.2026 · audit FG n°6 — PERSONNE N'EST DEUX FOIS DANS LA VOITURE.
//  `fgFehler` acceptait un conducteur aussi inscrit parmi les passagers (une
//  place mangée, deux cloches pour un homme) et un même passager deux fois.
//  L'identité se juge par l'id quand les deux en portent un — deux homonymes
//  ne sont pas un doublon —, sinon par le nom (n°321, `gleicherName`).
// ------------------------------------------------------------
export function gleichePerson(a, b) {
  if (!a || !b) return false;
  if (a.maId && b.maId) return a.maId === b.maId;
  return !!clean(a.name) && !!clean(b.name) && gleicherName(a.name, b.name);
}

function fgPersonenFehler(fg) {
  const mf = (fg && fg.mitfahrer) || [];
  if (mf.some((m) => gleichePerson(m, fg.fahrer)))
    return "Der Fahrer sitzt nicht zugleich als Mitfahrer im Auto";
  if (mf.some((m, i) => mf.some((n, j) => j < i && gleichePerson(m, n))))
    return "Mitfahrer doppelt eingetragen";
  return null;
}

// ------------------------------------------------------------
//  27.10.2026 · audit FG n°7 — « BEENDET » N'EFFACE PAS CE QUI A ROULÉ.
//  Konzept §11 : « Beendet = Schicht/période terminée ». Un équipage
//  durchgeführt puis clos a RÉELLEMENT évité ses kilomètres (§15) : il
//  compte à l'estimé et au réel, comme un « Bestätigt » durchgeführt. Un
//  « Beendet » sans trajet (dissous par un Storno) ne compte toujours rien.
// ------------------------------------------------------------
function beendetErsparnisZaehlen(st, fg, R2_) {
  if (!fg || fg.kmErsparnis == null) return;
  for (const topf of [st.geschaetzt, st.bestaetigtReal]) {
    topf.km = R2_(topf.km + fg.kmErsparnis);
    topf.liter = R2_(topf.liter + (fg.liter || 0));
    topf.betrag = R2_(topf.betrag + (fg.betrag || 0));
  }
}

// ============================================================
//  EXT-02 · 28.10.2026 (Koordinator, PR #11 : « (a) + Anzeige ») —
//  « PLAN GEÄNDERT, FAHRT WIRD GEPRÜFT ».
//
//  Seule l'annulation a sa cascade à la porte (`stornoKaskade`). Un homme
//  UMGEPLANT ou retiré du plan laissait sa Fahrgemeinschaft « Bestätigt »
//  jusqu'au passage §14 de la Dispo, et les deux cartes (MA, « Entschieden »)
//  continuaient de dire « du fährst mit ». Ce n'est pas une écriture : une
//  LECTURE, faite par `fgAktualitaet` restreinte aux motifs du PLAN (ni la
//  capacité, ni le véhicule, ni le permis, ni la Schicht en « Problem »).
//  `nur` : la carte du MA ne juge que lui — sa vue du plan peut ne porter
//  que ses propres Schichten. `eintraege` null = plan pas chargé : on ne
//  conclut rien (« un trou n'est pas une absence », S132-7).
// ============================================================
export function fgPlanGeaendert(fg, { eintraege = null, nur = null } = {}) {
  if (!fg || !Array.isArray(eintraege) || !["Bestätigt", "Problem"].includes(fg.status)) return [];
  const gemeint = (p) => !!p && (!nur
    || (!!nur.maId && p.maId === nur.maId) || (!!clean(nur.name) && gleicherName(p.name, nur.name)));
  const nurPlan = { ...fg, plaetze: null, fahrzeugId: null,
    fahrer: gemeint(fg.fahrer) ? fg.fahrer : null,
    mitfahrer: (fg.mitfahrer || []).filter(gemeint) };
  return fgAktualitaet(nurPlan, { eintraege })
    .filter((p) => p.typ === "fahrer_ausgefallen" || p.typ === "passagier_offen");
}

/** Les Schichten d'un jour, lues dans les semaines du plan (même lecture du
 *  jour que `baustellenMitBedarf`). `null` tant que les semaines ne sont pas
 *  là : l'appelant ne doit rien en conclure. */
export function planEintraegeAm(weeks, datumIso) {
  if (!Array.isArray(weeks) || !datumIso) return null;
  const out = [];
  for (const w of weeks) for (const e of weekEinsaetze(w)) {
    const d = dayDate(w && w.monday, e.tag);
    if (!d || berlinTag(d) !== datumIso || !clean(e.name)) continue;
    out.push({ name: e.name, maId: e.maId || null, baustelle: e.baustelle || "", status: e.status || "" });
  }
  return out;
}

/** 04.11.2026 · AUD-D13-001 — « durchgeführt » se constate le jour même ou
 *  après (Europe/Berlin), jamais avant : une Fahrt future n'a pas eu lieu.
 *  `heute` : le jour de Berlin (AAAA-MM-JJ). Rend le motif, ou null.
 *  23.12.2026 · tranché (DECISIONS-1223) : l'heure compte aussi. Le jour même, seulement après le départ prévu ;
 *  `uhr` : l'heure de Berlin (« HH:MM »). Sans départ noté, ou sans `uhr` : le jour seul, comme avant. */
export const berlinUhr = (d = new Date()) => { const t = berlinTeile(d); return t ? `${String(t.stunde).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}` : null; };
export function fgDurchfuehrungFehler(fg, heute, uhr = null) {
  const d = String((fg && fg.datum) || "").slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) && d > heute)
    return "Eine Fahrt in der Zukunft kann nicht als durchgeführt markiert werden.";
  const ab = /^\d{1,2}:\d{2}/.test(String((fg && fg.abfahrtZeit) || "")) ? String(fg.abfahrtZeit).slice(0, 5).padStart(5, "0") : "";
  if (ab && uhr && d === heute && uhr < ab)
    return `Abfahrt ist heute um ${ab} Uhr — erst danach lässt sich die Fahrt als durchgeführt markieren.`;
  return null;
}

// ============================================================
//  Audit métier 10.11.2026 · tank-fuhrpark M3 — UNE FAHRGEMEINSCHAFT CONFIRMÉE EST UNE FAHRT DU JOUR.
//  « Bestätigt » écrivait la FG dans son magasin (state des Fahrgemeinschaften), jamais dans celui des Fahrten :
//  l'onglet « Fahrten » ne la montrait pas et « Nicht optimiert » (planVorschlaege, qui n'écarte que les Fahrten
//  existantes) invitait à « ➕ Fahrt anlegen » une seconde fois. Ici la FG confirmée (ou beendet) du jour est lue
//  COMME une Fahrt — lecture seule, aucune écriture, id préfixé « fg: » — pour les deux écrans.
// ============================================================
export const FG_ALS_FAHRT_STATUS = ["Bestätigt", "Beendet"];
export function fgAlsFahrten(fahrgemeinschaften = [], datumIso = null) {
  return (Array.isArray(fahrgemeinschaften) ? fahrgemeinschaften : [])
    .filter((fg) => fg && FG_ALS_FAHRT_STATUS.includes(fg.status) && clean(fg.baustelle) && (!datumIso || fg.datum === datumIso))
    .map((fg) => ({
      id: "fg:" + fg.id, ausFahrgemeinschaft: true, fgId: fg.id, fgStatus: fg.status,
      datum: fg.datum, baustelle: clean(fg.baustelle), zielOrt: clean(fg.baustelle),
      abfahrtZeit: clean(fg.abfahrtZeit || fg.abfahrtEmpfohlen || fg.uhrzeit || ""), abfahrtOrt: clean(fg.treffpunkt || ""), abfahrtTageVorher: +fg.abfahrtTageVorher > 0 ? +fg.abfahrtTageVorher : 0,   // BA-05 · G-02 : l'heure CONFIRMÉE d'abord, et son jour
      fahrerId: (fg.fahrer && fg.fahrer.maId) || "", fahrerName: (fg.fahrer && clean(fg.fahrer.name)) || "",
      fahrzeugId: fg.fahrzeugId || "", privatAuto: fg.fahrzeugArt === "privat" || fg.fahrzeugId === "privat",
      plaetze: fg.plaetze != null ? +fg.plaetze || 0 : null,
      mitfahrer: (fg.mitfahrer || []).filter(Boolean).map((m) => ({ maId: m.maId || null, name: clean(m.name) })),
    }));
}

// Audit métier 10.11.2026 (tank-fuhrpark m6) — la carte d'une proposition / d'une FG montrait les litres et euros
// FIGÉS à sa création (« −38 km · 3 L · 6,00 € ») pendant que la Statistik les recompose depuis les km et la règle
// AFFICHÉE (AUD-D13-003 : « 5,76 € · 38 km · 3,2 L »). Même formule ici : un seul chiffre partout. Rien n'est réécrit.
export function ersparnisAnzeige(x, regeln) {
  if (!x || x.kmErsparnis == null || isNaN(+x.kmErsparnis)) return { km: null, liter: null, betrag: null };
  const R = fgRegelnMitStandard(regeln);
  const liter = R1(+x.kmErsparnis * (+R.verbrauchL100 || 0) / 100);
  return { km: +x.kmErsparnis, liter, betrag: R2(liter * (+R.kraftstoffPreis || 0)) };
}

// ============================================================
//  PR-dispo-c-01 / -02 (MAJEURS, 11.11.2026) — UNE VOITURE, UN CONDUCTEUR : UNE FAHRT À LA FOIS.
//  Deux Disponenten donnaient le même véhicule (ou le même conducteur) à deux Fahrten le même jour à la même
//  heure : le magasin rejouait bien le perdant, mais aucune RÈGLE ne relisait la liste fraîche. Elle est ici,
//  appelée par `anlegen` et `aendern` APRÈS la relecture (`sSeriell` : elle vaut aussi pour la course).
//  Même jour + (même heure, ou une heure vide de l'un des deux côtés) = collision. Deux heures différentes
//  le même jour restent permises (aller du matin, autre course l'après-midi). « privat » n'est pas un véhicule.
// ============================================================
const zeitGleich = (a, b) => !clean(a) || !clean(b) || clean(a) === clean(b);
export function belegungsFehler(fahrten, kandidat, { ausserId = null, fahrzeuge = null } = {}) {
  const k = kandidat || {};
  if (!k.datum) return null;
  const andere = (fahrten || []).filter((x) => x && x.id !== ausserId && x.datum === k.datum && zeitGleich(x.abfahrtZeit, k.abfahrtZeit));
  const tag = String(k.datum).split("-").reverse().join(".");
  if (k.fahrzeugId && k.fahrzeugId !== "privat") {
    const f = andere.find((x) => x.fahrzeugId === k.fahrzeugId);
    if (f) {
      const fz = (fahrzeuge || []).find((x) => x && x.id === k.fahrzeugId);
      return `Fahrzeug ${clean(fz && fz.kennzeichen) || k.fahrzeugId} fährt am ${tag} schon: ${clean(f.baustelle) || "—"} (${clean(f.fahrerName) || "—"}) — anderes Fahrzeug wählen.`;
    }
  }
  if (k.fahrerId) {
    const f = andere.find((x) => x.fahrerId === k.fahrerId);
    if (f) return `${clean(k.fahrerName) || clean(f.fahrerName) || "Der Fahrer"} fährt am ${tag} schon als Fahrer: ${clean(f.baustelle) || "—"} — anderen Fahrer wählen.`;
  }
  return null;
}

/** K14.9b (K4-COCKPIT-K14, 30.10.2026) — PAS PLUS DE PLACES QUE DE SIÈGES.
 *  Une Fahrt dans un véhicule du Fuhrpark ne promet pas une place que la
 *  voiture n'a pas : un nombre EXPRÈS au-delà de `sitzplaetze(fz)` est refusé,
 *  avec le motif. Voiture privée ou véhicule inconnu : la maison ne connaît
 *  pas ses sièges, rien n'est jugé. Rend le motif, ou null.
 *  FZ-09 (T41) : la porte ne l'applique que sous le Schalter `fahrgemeinschaft:plaetze_deckel` (Standard AUS). */
export function plaetzeDeckelFehler(plaetze, fahrzeugId, fahrzeuge) {
  const n = +plaetze;
  if (!(n > 0) || !fahrzeugId || fahrzeugId === "privat") return null;
  const fz = (Array.isArray(fahrzeuge) ? fahrzeuge : []).find((x) => x && x.id === fahrzeugId);
  if (!fz) return null;
  const sitze = sitzplaetze(fz);
  return Math.floor(n) > sitze
    ? `Mehr Plätze (${Math.floor(n)}) als das Fahrzeug Sitze hat (${sitze}) — bitte höchstens ${sitze} eintragen.`
    : null;
}
