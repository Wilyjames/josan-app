// ============================================================
//  LA PRÜFUNG DU LOGEMENT, HORS DE TOUT ÉCRAN — Wortlaut 322.
//
//  WILFRID, mot pour mot : « le unterkunft entscheidung doit se faire
//  automatiquement...le prüfung doit se faire tout seul...pas
//  manuellement..u dois trouver une solution de tel en sorte que le prüfung
//  se fasse automatiquement..en hintergrund ».
//
//  CE QUE J'AI TROUVÉ EN OUVRANT LE CODE, ET C'EST TOUT LE SUJET. La Prüfung
//  existait ENTIÈREMENT, et elle était prisonnière d'un rendu : cent soixante
//  lignes de logique pure dans un `useMemo` de `UnterkunftBereich`. Le
//  balayage du plan, les jours qui se suivent, la nuit, le lit d'ici contre le
//  lit d'ailleurs, le point de départ qui suit l'homme, la distance mesurée
//  puis la matrice puis la route d'une demande de Tank, le rôle dans la
//  voiture : rien de tout cela ne s'exécutait si personne n'ouvrait l'écran.
//
//  C'est « le déclencheur manquant » de la maison dans sa forme la plus
//  coûteuse : la règle est juste, complète, mesurée par ses bancs, et seul un
//  humain qui REGARDE la fait tourner. Un homme peut donc partir cinq jours à
//  quatre cents kilomètres sans que personne n'ait rien examiné, non pas par
//  erreur de calcul, mais parce que le calcul n'a pas été appelé.
//
//  CE FICHIER NE CHANGE AUCUN CALCUL. Il le DÉPLACE, mot pour mot, du rendu
//  vers une fonction pure, pour qu'il ait deux appelants au lieu d'un :
//  l'écran, qui ne change pas d'un signe, et le veilleur d'arrière-plan. Une
//  seule source, parce que deux calculs du même fait divergent au premier
//  correctif (c'est ce que `KOORD_ROLLEN` a coûté à cette maison).
//
//  CE QU'IL NE FAIT PAS, ET CE N'EST PAS UN OUBLI. Il n'enregistre RIEN, il
//  ne réserve RIEN, il ne décide RIEN. La Prüfung devient automatique ; l'acte
//  qui engage l'argent reste à l'homme tant que Wilfrid ne dit pas le
//  contraire, et le fichier de la décision le porte écrit depuis sa naissance
//  (« RIEN NE SE RÉSERVE ICI »). La question lui est posée ; elle n'est pas
//  tranchée ici.
//
//  ET IL DIT CE QU'IL N'A PAS PU EXAMINER. Un plan non lu n'est pas « personne
//  n'a besoin d'un lit », une adresse manquante n'est pas « pas besoin ». Le
//  tour rend ses prémisses à côté de ses cas, et un appelant qui l'affiche
//  sait donc ce que ce silence vaut.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { dayDate, isoDay, heuteIso } from "../../lib/dates.js";
import { naehe } from "../../lib/geo.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { bettFuerBaustelle, kapazitaetsBilanz, unterkunftStatus } from "./logic.js";
import { istNachtschicht, tageZwischen } from "./entscheidung.js";
import { tankProTagAusVerlauf, kmEinfachAusAnfragen } from "./tankgeld.js";
import { rolleAufTagen } from "../fahrgemeinschaft/logic.js";
import { planungsDistanz, MATRIX_ART } from "../einsatzsteuerung/logic.js";

/** Les jours planifiés par homme et par Baustelle, avec la nuit.
 *
 *  LE MÊME BALAYAGE QUE L'ÉCRAN, PARCE QUE C'EST LE SIEN. Une Schicht où
 *  personne n'est sur place (annulée, `niemandVorOrt`) ne réserve pas de lit
 *  (n°185), et le nom vient du plan comme partout (`abgerechnet || gemeldet`). */
function tageAusPlan(weeks) {
  const je = new Map();
  for (const w of weeks || [])
    for (const b of w.blocks || [])
      for (let d = 0; d < 7; d++) {
        const titel = (b.titles && b.titles[d]) || "";
        if (!titel) continue;
        const tagInfo = (b.days && b.days[d]) || null;
        if (niemandVorOrt((tagInfo && tagInfo.status) || "")) continue;
        const datum = dayDate(w.monday, d);
        const iso = datum ? isoDay(datum) : "";
        if (!iso) continue;
        for (const p of b.pers || []) {
          const pd = p.perDay && p.perDay[d];
          const name = pd && (pd.abgerechnet || pd.gemeldet);
          if (!name) continue;
          const schluessel = `${titel}\u0000${name}`;
          const eintrag = je.get(schluessel)
            || { baustelle: titel, name, tage: new Set(), nacht: null };
          eintrag.tage.add(iso);
          // `null` n'est pas `false` : un horaire illisible ne fait pas d'une
          // équipe de nuit une équipe de jour.
          const nacht = istNachtschicht(tagInfo && tagInfo.uhrzeit);
          if (nacht === true) eintrag.nacht = true;
          else if (nacht === false && eintrag.nacht == null) eintrag.nacht = false;
          je.set(schluessel, eintrag);
        }
      }
  return je;
}

/** La capacité encore libre, toutes maisons vivantes confondues. Sans aucune
 *  maison c'est `null` : « non mesuré » n'est pas « zéro place ». */
function freiePlaetze(unterkuenfte, zuordnungen, jetzt) {
  if (!unterkuenfte || !unterkuenfte.length) return null;
  return unterkuenfte
    .filter((u) => ["Aktiv", "Voll"].includes(unterkunftStatus(u, zuordnungen, jetzt)))
    .reduce((s, u) => s + kapazitaetsBilanz(u, zuordnungen, jetzt).frei, 0);
}

/**
 *  LES CAS À EXAMINER, tirés du plan et de rien d'autre.
 *
 *  Rend la liste des dossiers d'entrée (ce que `entscheidungFuerMitarbeiter`
 *  sait chiffrer ensuite). Les entrées non lues se disent dans `praemissen`
 *  au lieu de se taire : c'est la différence entre « personne n'a besoin d'un
 *  lit » et « je n'ai rien pu lire ».
 */
export function faelleAusPlan({
  weeks = null, mitarbeiter = [], baustellenAdr = null, unterkuenfte = null,
  zuordnungen = [], kandidaten = [], tankAnfragen = null, distanzMatrix = null,
  fahrgemeinschaften = [], fgVorschlaege = [], gemessen = null, heute = null, jetzt = null,
} = {}) {
  const tag = clean(heute) || heuteIso();
  const adressBuch = baustellenAdr && typeof baustellenAdr === "object" ? baustellenAdr : {};
  const haeuser = Array.isArray(unterkuenfte) ? unterkuenfte : [];
  const mess = gemessen && typeof gemessen === "object" ? gemessen : {};
  // L'INSTANT RESTE CELUI DE L'ÉCRAN quand personne n'en donne un autre.
  // L'extraction ne doit RIEN changer : l'écran passait `new Date()` au statut
  // et à la capacité, et un midi calculé à partir du jour aurait été une
  // différence de comportement glissée dans un déplacement de code.
  const augenblick = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();

  const je = tageAusPlan(weeks);

  // LES CANDIDATS À LA MAIN. Un candidat qui recouvre un cas du plan (même
  // homme, même Baustelle) ne crée pas un second dossier : il MARQUE le
  // premier. Sinon il devient un cas à part entière, sur ses jours.
  for (const k of kandidaten || []) {
    if (!k) continue;
    const schluessel = `${k.baustelle}\u0000${k.mitarbeiterName}`;
    const da = [...je.entries()].find(([kk]) => {
      const [bs, nm] = kk.split("\u0000");
      return gleicherName(bs, k.baustelle) && gleicherName(nm, k.mitarbeiterName);
    });
    if (da) { da[1].manuell = k; continue; }
    je.set(schluessel, { baustelle: k.baustelle, name: k.mitarbeiterName,
      tage: new Set(tageZwischen(k.von, k.bis)), nacht: null, manuell: k });
  }

  const freie = freiePlaetze(Array.isArray(unterkuenfte) ? unterkuenfte : null, zuordnungen, augenblick);

  const faelle = [...je.values()].map((e) => {
    const ma = (mitarbeiter || []).find((x) => gleicherName(x.name, e.name)) || null;
    const adr = adressBuch[e.baustelle] || "";
    const tage = [...e.tage].sort();
    // 01.10.2026 — LE LIT SE LIT AVEC SA BAUSTELLE (clause 269) : un lit sur
    // un AUTRE chantier n'est pas un lit ici, et le dossier sortait sinon en
    // « Unterkunft vorhanden » sans qu'aucune comparaison ait lieu.
    const bett = bettFuerBaustelle(haeuser, (ma && ma.id) || e.name, tage[0] || tag, e.baustelle);
    // LE POINT DE DÉPART SUIT L'HOMME, PAS SA FICHE. S'il dort déjà dans un
    // logement pour un autre chantier, sa route quotidienne part de là.
    const startQuelle = bett.andere && clean(bett.andere.adresse) ? "unterkunft" : "wohnort";
    const start = startQuelle === "unterkunft" ? clean(bett.andere.adresse) : ((ma && ma.start) || "");
    const gem = mess[`${e.baustelle}\u0000${e.name}`] || null;
    // LA DISTANCE : la mesure faite à la main d'abord, puis la matrice du
    // Wochenplan si elle est RELEVÉE (une distance devinée n'a pas le droit de
    // décider, `rankfaehig`), puis la route que Kraftstoff a calculée pour une
    // demande de cet homme vers ce chantier. Sinon rien.
    const ausMatrix = distanzMatrix && start && adr
      ? planungsDistanz(distanzMatrix, { art: MATRIX_ART.MA_BAU, von: start, nach: adr }) : null;
    const ausAnfrage = tankAnfragen ? kmEinfachAusAnfragen({ anfragen: tankAnfragen,
      maId: (ma && ma.id) || "", maName: e.name, baustelle: e.baustelle }) : null;
    const routeKm = gem ? gem.km
      : (ausMatrix && ausMatrix.rankfaehig && ausMatrix.km != null ? ausMatrix.km : ausAnfrage);
    const verlauf = tankAnfragen
      ? tankProTagAusVerlauf({ anfragen: tankAnfragen, weeks: weeks || [],
        maId: (ma && ma.id) || "", maName: e.name, baustelle: e.baustelle })
      : { proTag: null, tage: 0 };
    return {
      mitarbeiterId: (ma && ma.id) || "", mitarbeiterName: e.name,
      baustelle: e.baustelle, tage, nachtSchicht: e.nacht === true,
      routeKm, routeMinuten: null,
      plzStufe: (start && adr) ? (naehe(start, adr).stufe || "") : "",
      vorhandeneUnterkunft: bett.hier,
      andereUnterkunft: bett.andere,
      freiePlaetze: freie, heute: tag,
      tankProTag: verlauf.proTag, tankTage: verlauf.tage,
      fgRolle: rolleAufTagen({ fahrgemeinschaften, vorschlaege: fgVorschlaege,
        maIdOderName: (ma && ma.id) || e.name, tage, baustelle: e.baustelle }),
      manuell: e.manuell || null,
      // L'adresse de départ NE SORT PAS d'ici : elle sert à mesurer, et la
      // mesure rend des kilomètres, jamais une adresse. La SOURCE du départ se
      // dit, elle : « depuis le logement » n'est pas une adresse, c'est le
      // fait qui explique le chiffre.
      _start: start, _ziel: adr, startQuelle,
    };
  });

  return faelle;
}

/** Ce que le tour a pu lire, et ce qu'il n'a pas pu.
 *
 *  UN TOUR QUI NE TROUVE RIEN DIT POURQUOI. Sans plan lu, « aucun cas » est un
 *  mensonge tranquille ; sans carnet d'adresses, toutes les distances sont
 *  inconnues et aucune orientation ne vaut mieux que « Angaben fehlen ». Les
 *  deux se lisent ici, à côté du résultat, jamais à la place. */
export function praemissenLesen({ weeks = null, mitarbeiter = null, baustellenAdr = null,
  unterkuenfte = null, tankAnfragen = null, regeln = null, distanzMatrix = null } = {}) {
  const fehlt = [];
  if (!Array.isArray(weeks)) fehlt.push("plan");
  if (!Array.isArray(mitarbeiter)) fehlt.push("mitarbeiter");
  if (!baustellenAdr || typeof baustellenAdr !== "object") fehlt.push("baustellen-adressen");
  if (!Array.isArray(unterkuenfte)) fehlt.push("unterkuenfte");
  if (!Array.isArray(tankAnfragen)) fehlt.push("tank-anfragen");
  if (!regeln || typeof regeln !== "object") fehlt.push("regeln");
  if (!distanzMatrix) fehlt.push("distanz-matrix");
  return Object.freeze({
    // `vollstaendig` ne veut pas dire « tout est connu » : il veut dire « tout
    // ce dont la Prüfung a besoin a été LU ». Un plan vide lu reste un plan lu.
    vollstaendig: fehlt.length === 0,
    fehlt: Object.freeze(fehlt),
    // Les deux entrées sans lesquelles la Prüfung ne vaut RIEN : sans plan on
    // n'examine personne, sans règle de trajet aucun montant ne sort.
    tragfaehig: Array.isArray(weeks) && !!(regeln && typeof regeln === "object"),
  });
}

// ============================================================
//  LA SÉLECTION AUTOMATIQUE DES CANDIDATS — Wortlaut 322, second temps.
//
//  WILFRID : « le prüfung se fait automatiquement et selectionne les
//  canditats.. ensuite un examen se fait humainement. »
//
//  Donc la Prüfung ne se contente pas de calculer dans le vide : elle INSCRIT
//  ce qu'elle a trouvé, pour qu'on le retrouve sans elle. Ce qui engage
//  l'argent, lui, reste un clic d'homme (tranché par la fenêtre intégratrice,
//  clause 317, selon le concept du 30.09 : « rien ne se réserve ici »).
//
//  CE FICHIER NE TOUCHE À AUCUN MAGASIN. Il DIT ce qu'il faudrait inscrire et
//  ce qu'il faudrait retirer ; le veilleur passe par les portes du dépôt, qui
//  gardent leurs refus et écrivent leur Verlauf. Une couche pure qui écrirait
//  serait intestable, et c'est précisément ce que le reste du module évite.
//
//  LES QUATRE PIÈGES, ET ILS SONT TOUS DANS LA RÉVERSIBILITÉ.
//
//   ① UN RETRAIT HUMAIN TIENT. Le responsable écarte un candidat avec un
//      motif (la porte l'exige). Si le tour suivant le réinscrivait, l'homme
//      devrait le retirer chaque jour, et l'automatique deviendrait une
//      nuisance qu'on apprend à ignorer. Un candidat `entfernt` sur la même
//      clé NE REVIENT PAS.
//
//   ② UN CANDIDAT À LA MAIN NE SE FAIT PAS EFFACER PAR LA MACHINE. Le tour ne
//      retire QUE ce qu'il a inscrit lui-même (`quelle: "automatisch"`) :
//      effacer le travail d'un homme parce qu'un plan a bougé serait pire que
//      ne rien faire.
//
//   ③ REJOUER NE DOUBLE PAS. La clé d'un candidat est la même que celle du
//      refus de doublon de la porte : la personne, la Baustelle et le premier
//      jour. Le même tour joué dix fois inscrit une fois.
//
//   ④ ET UN TOUR QUI N'A RIEN LU N'EFFACE RIEN. Sans plan lu, « plus aucun
//      cas » n'est pas un fait : c'est une lecture manquée, et retirer les
//      candidats sur cette base les ferait disparaître à chaque hoquet du
//      réseau.
// ============================================================

/** L'acteur d'un acte automatique. Ce n'est NI une personne NI un libellé de
 *  fonction (Wortlaut 260) : c'est la machine, et elle se nomme comme telle,
 *  pour qu'aucune trace ne laisse croire qu'un homme a décidé. */
export const PRUEFUNG_AKTEUR = "Automatische Prüfung";

/** La source d'un candidat : la machine, ou une main. */
export const KANDIDAT_QUELLEN = Object.freeze(["automatisch", "hand"]);

/** La clé d'un candidat, la MÊME que celle du refus de doublon de la porte
 *  (`kandidatHinzufuegen`) : la personne, la Baustelle, le premier jour. */
export function kandidatSchluessel({ mitarbeiterName, baustelle, von } = {}) {
  return `${clean(mitarbeiterName).toLowerCase()}|${clean(baustelle).toLowerCase()}|${clean(von).slice(0, 10)}`;
}

/**
 *  Ce que le tour inscrirait et ce qu'il retirerait, sans rien écrire.
 *
 *  `faelle` : les dossiers chiffrés (avec leur `orientierung` et leur
 *  `motiv`). `kandidaten` : ce que le magasin porte déjà, retirés compris.
 *  `praemissen` : ce que le tour a pu lire.
 */
export function kandidatenAuswahl({ faelle = [], kandidaten = [], praemissen = null } = {}) {
  const prem = praemissen || { tragfaehig: true };
  // ④ Un tour qui n'a pas lu le plan ne conclut rien, et surtout n'efface rien.
  if (!prem.tragfaehig)
    return { anlegen: [], entfernen: [], grund: "nicht gelesen" };

  const vorhanden = new Map();
  for (const k of kandidaten || []) {
    if (!k) continue;
    vorhanden.set(kandidatSchluessel(k), k);
  }

  const anlegen = [];
  const gewaehlt = new Set();
  for (const f of faelle || []) {
    // La sélection, et c'est le §3 du concept : seuls les cas « Unterkunft
    // prüfen » sont des candidats. Un cas sans besoin, un cas déjà logé ici et
    // un cas dont les données manquent ne sont pas des candidats — le dernier
    // se dit à l'écran comme « Angaben fehlen », il ne s'inscrit pas comme un
    // besoin qu'on n'a pas établi.
    if (f.orientierung !== "unterkunft_pruefen") continue;
    const tage = Array.isArray(f.tage) ? f.tage : [];
    const von = clean(f.von) || tage[0] || "";
    const bis = clean(f.bis) || tage[tage.length - 1] || von;
    if (!von) continue;
    const neu = {
      mitarbeiterId: clean(f.mitarbeiterId) || "",
      mitarbeiterName: clean(f.mitarbeiterName),
      baustelle: clean(f.baustelle),
      von, bis,
      // LE MOTIF VIENT DU DOSSIER, il ne se réinvente pas ici : c'est la
      // phrase que l'écran montre déjà, donc l'homme lit la même raison que
      // celle qui a servi à sélectionner.
      grund: clean(f.motiv) || "Automatisch ausgewählt: Unterkunft prüfen",
      quelle: "automatisch",
    };
    const s = kandidatSchluessel(neu);
    if (gewaehlt.has(s)) continue;
    gewaehlt.add(s);
    const da = vorhanden.get(s);
    // ③ Déjà inscrit : rien à faire. ① Écarté par un homme : il ne revient pas.
    if (da) continue;
    anlegen.push(neu);
  }

  // ② Ce que le tour retire : SES propres inscriptions dont le cas a disparu.
  const entfernen = [];
  for (const [s, k] of vorhanden) {
    if (k.entfernt) continue;
    if (clean(k.quelle) !== "automatisch") continue;
    if (gewaehlt.has(s)) continue;
    entfernen.push({ id: k.id,
      grund: "Nicht mehr im Plan: der Einsatz ist weg, verschoben oder braucht kein Bett mehr." });
  }

  return { anlegen, entfernen, grund: "" };
}
