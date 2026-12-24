// ============================================================
//  LA PRÜFUNG DU LOGEMENT, HORS DE TOUT ÉCRAN — Wortlaut 322.
//
//  PROPRIETAIRE, mot pour mot : « le unterkunft entscheidung doit se faire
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
//  qui engage l'argent reste à l'homme tant que Proprietaire ne dit pas le
//  contraire, et le fichier de la décision le porte écrit depuis sa naissance
//  (« RIEN NE SE RÉSERVE ICI »). La question lui est posée ; elle n'est pas
//  tranchée ici.
//
//  ET IL DIT CE QU'IL N'A PAS PU EXAMINER. Un plan non lu n'est pas « personne
//  n'a besoin d'un lit », une adresse manquante n'est pas « pas besoin ». Le
//  tour rend ses prémisses à côté de ses cas, et un appelant qui l'affiche
//  sait donc ce que ce silence vaut.
// ============================================================
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";
import { dayDate, isoDay, heuteIso } from "../../lib/dates.js";
import { naehe } from "../../lib/geo.js";
import { niemandVorOrt, ruheVerstoesse } from "../../lib/woche.js";
import { bettFuerBaustelle, kapazitaetsBilanz, unterkunftStatus } from "./logic.js";
import { istNachtschicht, tageZwischen, entscheidungFuerMitarbeiter, tageInFolge,
  AUSWAHL_GRUENDE, auswahlGruendeVon, nieKandidatVon } from "./entscheidung.js";
import { tankProTagAusVerlauf, kmEinfachAusAnfragen, tagesKosten, planSignal } from "./tankgeld.js";
import { verbundSignal } from "./verbund.js";
import { rolleAufTagen } from "../fahrgemeinschaft/logic.js";
import { planungsDistanz, MATRIX_ART, darfRanken, distanzLage }
  from "../einsatzsteuerung/logic.js";
import { einsatzAdresse } from "./kwBelegung.js";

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
          // R33 — UN HOMME, UN CHANTIER, UN DOSSIER. La clé était le texte BRUT :
          // « Alzey » / « Anton Muster » et « Alzey  » / « anton  muster » (deux
          // saisies de la même semaine à l'autre) faisaient deux dossiers, deux
          // séjours coupés en deux, deux candidats. La clé suit l'autorité des
          // noms (`namensSchluessel`) et le titre nettoyé, sans casse — comme
          // `planTageAufBaustelle` (tankgeld.js) ; l'affichage garde la première
          // écriture vue.
          const schluessel = `${clean(titel).toLowerCase()}\u0000${namensSchluessel(name)}`;
          const eintrag = je.get(schluessel)
            || { baustelle: clean(titel), name: clean(name), tage: new Set(), nacht: null,
              kastenAdr: "", kastenAdrTag: "" };
          eintrag.tage.add(iso);
          // L'ADRESSE DU KASTEN VOYAGE AVEC L'ENTRÉE (App.jsx l. 10282, et le
          // texte des Stammdaten : « Eine für eine Woche gesetzte
          // Kasten-Adresse hat Vorrang »). Elle manquait ici, et ce module
          // lisait le carnet d'adresses SEUL : mesuré au navigateur le 02.10,
          // six cas d'un chantier dont le Kasten portait « Bahnhofstraße 1,
          // 55232 Alzey » sortaient « nicht beurteilbar — fehlt: Entfernung »,
          // et le tour automatique n'inscrivait personne. Deux adresses pour
          // un même couple se départagent par le JOUR : la plus récente est
          // celle qui vaut, parce qu'un plan se corrige vers l'avant.
          const kadr = clean(b.addr);
          if (kadr && (!eintrag.kastenAdr || iso >= eintrag.kastenAdrTag)) {
            eintrag.kastenAdr = kadr; eintrag.kastenAdrTag = iso;
          }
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
  // 07.10.2026 — la liste des entrées se forme UNE fois, au lieu d'être
  // recopiée pour chaque candidat (un tour par candidat sur tout le plan), et
  // une entrée ajoutée ici y entre aussitôt : un second candidat sur le même
  // couple la retrouve, comme avant.
  const eintraege = [...je.entries()].map(([kk, e]) => {
    const [bs, nm] = kk.split("\u0000");
    return { bs, nm, e };
  });
  for (const k of kandidaten || []) {
    if (!k) continue;
    const schluessel = `${k.baustelle}\u0000${k.mitarbeiterName}`;
    const da = eintraege.find((x) => gleicherName(x.bs, k.baustelle) && gleicherName(x.nm, k.mitarbeiterName));
    if (da) { da.e.manuell = k; continue; }
    const neu = { baustelle: k.baustelle, name: k.mitarbeiterName,
      tage: new Set(tageZwischen(k.von, k.bis)), nacht: null, manuell: k };
    je.set(schluessel, neu);
    eintraege.push({ bs: k.baustelle, nm: k.mitarbeiterName, e: neu });
  }

  const freie = freiePlaetze(Array.isArray(unterkuenfte) ? unterkuenfte : null, zuordnungen, augenblick);
  // LE REPOS, UNE FOIS POUR TOUT LE TOUR (concept §2). `ruheVerstoesse`
  // balaie tous les Einsätze : l'appeler par cas serait un balayage par cas.
  const erholung = erholungIndex(weeks);

  const faelle = [...je.values()].map((e) => {
    const ma = (mitarbeiter || []).find((x) => gleicherName(x.name, e.name)) || null;
    // LE CARNET NE SE LIT PLUS AU CARACTÈRE PRÈS. L'index direct était
    // exactement le défaut n°399, reproduit trois fois en production : le
    // carnet PORTAIT l'adresse et l'Unterkunft répondait « keine Adresse
    // hinterlegt », parce que le nom arrive du plan par un champ libre.
    // `baustellenAdresse` est le seul passage autorisé, et elle ne se replie
    // jamais sur le nom du chantier.
    const adr = einsatzAdresse(e.kastenAdr, adressBuch, e.baustelle);
    const tage = [...e.tage].sort();
    // 01.10.2026 — LE LIT SE LIT AVEC SA BAUSTELLE (clause 269) : un lit sur
    // un AUTRE chantier n'est pas un lit ici, et le dossier sortait sinon en
    // « Unterkunft vorhanden » sans qu'aucune comparaison ait lieu.
    // ============================================================
    //  BUGS-947 · S199-1 — UN SEUL JOUR JUGEAIT TOUT LE SÉJOUR.
    //
    //  Le lit se sondait au PREMIER jour (`tage[0]`), et cette réponse
    //  valait pour la mission entière. Un lit qui commence le mercredi d'un
    //  séjour lundi→vendredi laissait donc le dossier en « il n'a rien »
    //  (deux nuits de trop à payer en route), et un lit qui s'arrête le
    //  mercredi l'éteignait pour toute la semaine : « Unterkunft vorhanden »
    //  sur un homme qui dort dehors jeudi et vendredi. Dans les deux sens,
    //  la question était tranchée par un jour qui ne la représentait pas.
    //
    //  LE LIT SE LIT CHAQUE JOUR. « hier » n'éteint la question que s'il
    //  couvre TOUS les jours du séjour ; une couverture partielle laisse la
    //  question ouverte et SE DIT (`tageOhneBett`), parce qu'un homme logé
    //  trois nuits sur cinq n'est ni logé ni non logé. « andere » — le lit
    //  qu'il a ailleurs, d'où part sa route — se prend au premier jour qui
    //  en porte un : c'est de là qu'il partira.
    // ============================================================
    // A4 23.12 : la question « a-t-il un lit ? » porte sur les jours qui viennent. Le plan garde les mois passés, et
    // un homme logé depuis lundi restait « Unterkunft prüfen » à cause d'un jour d'août. Mission entièrement passée :
    // ses jours, comme avant.
    const abHeute = tage.filter((t) => t >= tag);
    const fragTage = abHeute.length ? abHeute : tage.length ? tage : [tag];
    const bettTage = fragTage
      .map((t) => bettFuerBaustelle(haeuser, (ma && ma.id) || e.name, t, e.baustelle));
    const mitBett = bettTage.filter((x) => x && x.hier).length;
    const vollHier = bettTage.length > 0 && mitBett === bettTage.length;
    const ersterAndere = bettTage.find((x) => x && x.andere) || null;
    const bett = vollHier
      ? { ...bettTage[0], tageMitBett: mitBett, tageOhneBett: 0 }
      : { hier: null,
        andere: ersterAndere ? ersterAndere.andere : null,
        belegung: (ersterAndere || bettTage[0] || {}).belegung || null,
        eigeneBaustelle: ersterAndere ? ersterAndere.eigeneBaustelle : "",
        tageMitBett: mitBett, tageOhneBett: bettTage.length - mitBett };
    // A4 23.12 : un lit qui ne couvre qu'une partie des jours SE DIT (nom, jours, premier jour sans lit). La carte
    // montrait « Angaben fehlen » ou « Unterkunft prüfen » à côté d'une maison où la personne dort cette semaine.
    const teilBett = !vollHier && mitBett > 0
      ? { name: clean((bettTage.find((x) => x && x.hier).hier || {}).name), tageMitBett: mitBett, tage: bettTage.length,
        ohneAb: fragTage[bettTage.findIndex((x) => !(x && x.hier))] || "", ohneTage: fragTage.filter((_, i) => !(bettTage[i] && bettTage[i].hier)) } : null;   // ohneTage : les jours où il rentre vraiment chez lui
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
    // LE RELEVÉ À LA MAIN SUBIT LA MÊME RÈGLE QUE LA MATRICE — 02.10,
    // clause 341. Il passait devant tout, sans qu'on regarde d'où il venait :
    // OSRM muet, `holenMitQuelle` retombe sur la ligne droite ×1,3, et cette
    // devinette décidait à l'écran de qui a besoin d'un lit, pendant que le
    // tour automatique la refusait (`darfRanken`). Les deux disent maintenant
    // la même chose. Une mesure sans source déclarée n'est pas promue :
    // `distanzLage` rend « unbekannt », et l'inconnu ne décide pas.
    const gemRank = gem && gem.km != null
      && darfRanken(gem.lage || distanzLage(gem.quelle));
    const routeKm = gemRank ? gem.km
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
      andereUnterkunft: bett.andere, ...(teilBett ? { teilBett } : {}),
      freiePlaetze: freie, heute: tag,
      tankProTag: verlauf.proTag, tankTage: verlauf.tage,
      // LE TEMPS DE RÉCUPÉRATION entre deux Schichten, lu de l'autorité de la
      // maison (onze heures, ArbZG §5). `gemessen: false` quand le plan n'a
      // pas été lu : « aucun repos trop court » et « je n'ai pas regardé » ne
      // se disent pas de la même façon.
      erholung: erholungFuer(erholung, e.name, tage),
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
  unterkuenfte = null, tankAnfragen = null, regeln = null, distanzMatrix = null, fahrgemeinschaften, fgVorschlaege } = {}) {
  const fehlt = [];
  // N4 (13.12, app-B MOYEN) : les Fahrgemeinschaften (et leurs Vorschläge) sont une prémisse quand l'appelant
  // les a passées : `null` = lecture pas (encore) réussie. Absentes (`undefined`, bancs purs) : pas de prétention.
  if (fahrgemeinschaften === null) fehlt.push("fahrgemeinschaften");
  if (fgVorschlaege === null) fehlt.push("fg-vorschlaege");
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
//  PROPRIETAIRE : « le prüfung se fait automatiquement et selectionne les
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

/** POURQUOI UN CAS N'A PAS ÉTÉ INSCRIT, et chaque cause a sa phrase.
 *
 *  Demandé par la fenêtre intégratrice (Q-322, docs/DECISIONS-21-57-
 *  TRANCHEES-2026-10-01.md) : « l'homme au domicile inconnu n'est pas
 *  inscrit, d'accord, mais le compte rendu du tour le NOMME, sinon le
 *  manque devient invisible. »
 *
 *  Et les causes NE SE CONFONDENT PAS. L'estimation de proximité vaut la
 *  chaîne vide dans DEUX cas qui n'ont rien à voir : on ne connaît pas le
 *  domicile de l'homme, ou on ne connaît pas l'adresse du chantier. La
 *  première se répare dans sa fiche, la seconde dans le carnet d'adresses.
 *  Les mettre sous un même mot ferait chercher au mauvais endroit. */
export const UEBERGANGEN_TEXT = Object.freeze({
  wohnort_unbekannt: "Wohnort unbekannt",
  baustellen_adresse_unbekannt: "Adresse der Baustelle unbekannt",
  wohnt_in_der_naehe: "wohnt in der Nähe",
  ruhe_aber_nah: "Ruhezeit zu kurz, wohnt aber in der Nähe — Schichtplan prüfen",
  // LE MANQUE N EST PAS TOUJOURS LA DISTANCE : `orientierungVon` rend aussi
  // « angaben_fehlen » pour la règle de frais, le taux kilométrique, la
  // consommation ou le prix du carburant. Écrire ici « Entfernung fehlt »
  // aurait donc menti une fois sur deux. Le compte rendu dit le NOMBRE et
  // renvoie au filtre « Angaben fehlen » de l écran, qui porte le détail
  // dossier par dossier.
  nicht_beurteilbar: "nicht beurteilbar — Angaben fehlen",
  kein_objekt: "keine Grundlage für eine Unterkunft",
  // 07.10.2026 — les deux causes que posent les réglages de la sélection.
  ausgeschlossen: "von der automatischen Auswahl ausgeschlossen (Parameter)",
  kriterium_aus: "nur durch einen abgeschalteten Auswahlgrund begründet (Parameter)",
});

/** Une distance RELEVÉE, par l'une des trois voies que la maison mesure : la
 *  mesure à la main, la matrice du Wochenplan quand elle est rankfähig, ou la
 *  route que Kraftstoff a calculée pour une demande de cet homme. Jamais une
 *  distance devinée, et jamais zéro pris pour une mesure. */
export function streckeGemessen(fall) {
  const km = (fall || {}).routeKm;
  return typeof km === "number" && Number.isFinite(km) && km > 0;
}

/** UN REPOS TROP COURT, MESURÉ. `gemessen: false` veut dire « le plan n'a pas
 *  été lu », et ne se confond pas avec « aucun repos trop court ». */
export function ruheVerstossGemessen(fall) {
  const e = (fall || {}).erholung || {};
  return e.gemessen === true && Number(e.anzahl) > 0;
}

/** La cause, lue sur le dossier et jamais devinée.
 *
 *  L'ORDRE DIT CE QUI BLOQUE VRAIMENT, et il a changé le 02.10 à l'écran. Mon
 *  premier jet accusait le carnet d'adresses dès que le chantier n'y figurait
 *  pas — y compris sur un cas dont l'écran affichait 78,2 km MESURÉS. Un motif
 *  qui envoie remplir un carnet alors que la distance est connue fait perdre
 *  une heure et laisse le vrai manque intact. Une distance relevée se dit donc
 *  d'abord, et le carnet n'est mis en cause que lorsqu'il manque réellement. */
export function uebergangenGrund(fall) {
  const f = fall || {};
  const gemessen = streckeGemessen(f);
  if (ruheVerstossGemessen(f) && clean(f.plzStufe) === "nah") return "ruhe_aber_nah";
  if (!gemessen && !clean(f._start)) return "wohnort_unbekannt";
  if (!gemessen && !clean(f._ziel)) return "baustellen_adresse_unbekannt";
  if (clean(f.plzStufe) === "nah") return "wohnt_in_der_naehe";
  return "kein_objekt";
}

/** LA CLÉ DU DERNIER TOUR, dans le cache de session. Ce n'est pas un
 *  magasin : un compte rendu de tour ne survit pas au tour (voir la note
 *  laissée dans repository.js le 02.10). */
export const UNTERKUNFT_LAUF_QK = ["unterkunft", "pruefung-lauf"];

/** Ce que l'écran a besoin de savoir d'un tour, et rien de plus.
 *
 *  POURQUOI CELA EXISTE. Sans compte rendu, « aucun candidat inscrit » ne
 *  se distingue pas de « le veilleur n'a pas tourné » : mesuré à l'écran le
 *  01.10 à 23 h 30, et c'est le genre de silence qui fait croire qu'une
 *  machine travaille alors qu'elle dort. */
export function laufFassen(lauf) {
  const l = lauf && typeof lauf === "object" ? lauf : {};
  return {
    am: clean(l.am) || new Date().toISOString(),
    gelesen: !!(l.praemissen && l.praemissen.tragfaehig),
    fehlt: Array.isArray(l.praemissen && l.praemissen.fehlt) ? l.praemissen.fehlt : [],
    faelle: Array.isArray(l.faelle) ? l.faelle.length : 0,
    angelegt: Array.isArray(l.anlegen) ? l.anlegen.length : 0,
    entfernt: Array.isArray(l.entfernen) ? l.entfernen.length : 0,
    // Le compte rendu, avec ses causes et ses noms : c'est lui qui rend un
    // manque visible au lieu de le laisser passer pour un silence.
    bericht: Array.isArray(l.bericht) ? l.bericht.map((b) => ({
      grund: clean(b.grund), text: clean(b.text),
      anzahl: Number(b.anzahl) || 0,
      namen: Array.isArray(b.namen) ? b.namen.map((n) => clean(n)).filter(Boolean) : [],
    })) : [],
  };
}

/** La clé d'un candidat, la MÊME que celle du refus de doublon de la porte
 *  (`kandidatHinzufuegen`) : la personne, la Baustelle, le premier jour. */
export function kandidatSchluessel({ mitarbeiterName, baustelle, von } = {}) {
  return `${clean(mitarbeiterName).toLowerCase()}|${clean(baustelle).toLowerCase()}|${clean(von).slice(0, 10)}`;
}

/** Deux périodes de jours ISO se touchent-elles ? Un `bis` vide ne vaut pas
 *  « sans fin » ici : un candidat sans fin dite tient sur son seul premier
 *  jour, comme partout ailleurs dans ce module. */
function periodenUeberlappen(a, b) {
  const aVon = clean(a && a.von).slice(0, 10);
  const bVon = clean(b && b.von).slice(0, 10);
  if (!aVon || !bVon) return false;
  const aBis = clean(a.bis).slice(0, 10) || aVon;
  const bBis = clean(b.bis).slice(0, 10) || bVon;
  return aVon <= bBis && bVon <= aBis;
}

/** Le motif d'un dossier, écrit pour être LU.
 *
 *  `motiv` est une LISTE de raisons (`orientierungVon` la rend ainsi, et
 *  l'écran en fait autant de lignes). Mon premier jet appelait
 *  `clean(f.motiv)` dessus : sur un tableau, cela rend « a,b » — deux
 *  raisons collées par une virgule, sans espace, dans un champ que l'homme
 *  lit. Le banc ne l'a pas vu parce que son fixture passait une CHAÎNE : le
 *  fixture ne ressemblait pas au producteur, et c'est le piège que cette
 *  maison rencontre chaque jour.
 *
 *  Les raisons se séparent donc par le point médian que l'écran emploie
 *  déjà partout ailleurs. */
/** Les motifs d'un dossier, SANS répétition, et le repos avec eux.
 *
 *  Deux producteurs écrivent la même phrase : `signalFuerFall` l'ajoute aux
 *  raisons du signal, et `erholungGrund` la rend pour l'écran. Les coller
 *  bout à bout donnait la même phrase deux fois sur la fiche du candidat. */
export function motivListe(fall) {
  const f = fall || {};
  const liste = Array.isArray(f.motiv) ? f.motiv.map((m) => clean(m)).filter(Boolean)
    : [clean(f.motiv)].filter(Boolean);
  const ruhe = erholungGrund(f);
  if (ruhe && !liste.includes(ruhe)) liste.push(ruhe);
  return [...new Set(liste)];
}

export function motivText(motiv) {
  if (Array.isArray(motiv)) return motiv.map((m) => clean(m)).filter(Boolean).join(" · ");
  return clean(motiv);
}

/**
 *  Ce que le tour inscrirait et ce qu'il retirerait, sans rien écrire.
 *
 *  `faelle` : les dossiers chiffrés (avec leur `orientierung` et leur
 *  `motiv`). `kandidaten` : ce que le magasin porte déjà, retirés compris.
 *  `praemissen` : ce que le tour a pu lire.
 */
/** LA PÉRIODE SE LIT SUR LE DOSSIER JUGÉ, pas sur le cas d'entrée.
 *  Pris par son propre banc : `entscheidungKern` transforme `tage` en
 *  `tageInFolge: {von, bis, laenge}`, et un premier jet lisait `f.tage`,
 *  absent du dossier jugé : aucune période, donc aucun candidat. Rend aussi
 *  le nom et la Baustelle, pour que la clé se forme comme celle du candidat. */
function periodeVon(f) {
  const folge = f.tageInFolge && typeof f.tageInFolge === "object" ? f.tageInFolge : null;
  const tage = Array.isArray(f.tage) ? f.tage : [];
  const von = clean(folge && folge.von) || clean(f.von) || tage[0] || "";
  const bis = clean(folge && folge.bis) || clean(f.bis) || tage[tage.length - 1] || von;
  return { mitarbeiterName: clean(f.mitarbeiterName), baustelle: clean(f.baustelle), von, bis };
}

export function kandidatenAuswahl({ faelle = [], kandidaten = [], praemissen = null, regeln = null } = {}) {
  const prem = praemissen || { tragfaehig: true };
  // 07.10.2026 — LES RÉGLAGES DE LA SÉLECTION (entscheidung.js). Leurs
  // défauts rendent la sélection d'avant au cas près.
  const G = auswahlGruendeVon(regeln);
  const nie = new Set(nieKandidatVon(regeln).map((n) => namensSchluessel(n)));
  // Ce que les réglages ont écarté : un candidat automatique dont le cas
  // existe toujours ne se retire pas « parce qu'il n'est plus au plan ».
  const durchRegel = new Set();
  // ④ Un tour qui n'a pas lu le plan ne conclut rien, et surtout n'efface rien.
  if (!prem.tragfaehig)
    return { anlegen: [], entfernen: [], uebergangen: [], bericht: [], grund: "nicht gelesen" };
  // ============================================================
  //  BUGS-947 · S199-2 — ET IL N'EFFACE PAS DAVANTAGE SUR UNE LECTURE
  //  PARTIELLE.
  //
  //  `tragfaehig` ne pèse que le plan et les règles, et c'est juste : ce sont
  //  les deux sans lesquelles la Prüfung ne calcule rien. Mais le carnet
  //  d'adresses, les Mitarbeiter et la matrice des distances décident, eux,
  //  de l'ORIENTATION : sans eux chaque dossier tombe sur
  //  « angaben_fehlen », donc aucun cas n'est choisi — et la boucle ⑤
  //  ci-dessous retirait alors TOUS les candidats automatiques avec le motif
  //  « Nicht mehr im Plan: der Einsatz ist weg ». Le chantier était toujours
  //  là ; c'est la lecture qui avait raté.
  //
  //  Un retrait est un geste irréversible pour la machine (① : un candidat
  //  retiré ne revient pas tout seul). Donc : tant que les prémisses sont
  //  INCOMPLÈTES, le tour peut encore INSCRIRE ce qu'il a trouvé, mais il ne
  //  retire plus rien. On ne touche pas à `tragfaehig`, lu par d'autres : le
  //  silence porte ici, sur le seul geste destructeur.
  //
  //  `praemissen` absent = aucune prétention sur la lecture (les bancs
  //  purs) : le comportement d'avant tient, mot pour mot.
  // ============================================================
  const unvollstaendig = !!praemissen && praemissen.vollstaendig === false;

  const vorhanden = new Map();
  // ============================================================
  //  BUGS-947 · S199-3 — UN RETRAIT HUMAIN SURVIT AU DÉCALAGE DU PLAN.
  //
  //  La clé d'un candidat est nom|Baustelle|PREMIER JOUR. Quand le plan
  //  décale son premier jour — le chantier démarre le mardi et non le lundi,
  //  ou l'homme arrive la veille — la clé change. Le candidat qu'une main
  //  avait écarté ne correspond plus à rien : le tour suivant réinscrit la
  //  même personne sur le même chantier pour le même séjour, et le geste de
  //  l'homme est perdu. Il devra l'écarter une seconde fois, puis une
  //  troisième, à chaque décalage — et c'est très exactement ce que ①
  //  interdit.
  //
  //  Donc, avant d'inscrire : un candidat ÉCARTÉ PAR UNE MAIN pour la même
  //  personne et le même chantier, dont la période CHEVAUCHE la nouvelle,
  //  vaut le même candidat. Il ne revient pas.
  //
  //  Les retraits de la MACHINE restent hors de cette tolérance, et sur leur
  //  seule clé exacte comme avant : `entferntVon === PRUEFUNG_AKTEUR` dit
  //  « le cas a disparu du plan », pas « on n'en veut pas ». Si le cas revient
  //  décalé, c'est un besoin réel qui doit se revoir, et la machine n'a aucune
  //  décision à faire survivre. Un `entferntVon` absent (données d'avant la
  //  trace de l'acteur) est tenu pour humain : le sens de ① est de ne pas
  //  ressusciter.
  // ============================================================
  const wegVonHand = [];
  for (const k of kandidaten || []) {
    if (!k) continue;
    vorhanden.set(kandidatSchluessel(k), k);
    if (k.entfernt && clean(k.entferntVon) !== PRUEFUNG_AKTEUR) wegVonHand.push(k);
  }

  const anlegen = [];
  const uebergangen = [];
  const gewaehlt = new Set();
  for (const f of faelle || []) {
    // La sélection, et c'est le §3 du concept : seuls les cas « Unterkunft
    // prüfen » sont des candidats. Un cas sans besoin, un cas déjà logé ici et
    // un cas dont les données manquent ne sont pas des candidats — le dernier
    // se dit à l'écran comme « Angaben fehlen », il ne s'inscrit pas comme un
    // besoin qu'on n'a pas établi.
    // UN CAS QU'ON NE PEUT PAS JUGER SE NOMME, LUI AUSSI. Mesuré à l'écran
    // le 02.10 : « 27 Fälle geprüft · 0 neu · 0 entfernt » et rien d'autre,
    // alors que treize dossiers portaient « fehlt: Entfernung ». Le compte
    // rendu laissait donc croire qu'il n'y avait rien à faire, quand il y
    // avait treize distances à relever. L'orientation reste la décision de
    // la règle, et le tour ne la discute pas : il en rend compte.
    // 07.10.2026 — UNE PERSONNE QUE LA MAISON A EXCLUE ne s'inscrit pas, et
    // le compte rendu la nomme. La main garde le droit de l'inscrire.
    if (nie.has(namensSchluessel(f.mitarbeiterName))) {
      uebergangen.push({ mitarbeiterName: clean(f.mitarbeiterName),
        baustelle: clean(f.baustelle), grund: "ausgeschlossen" });
      durchRegel.add(kandidatSchluessel(periodeVon(f)));
      continue;
    }
    if (f.orientierung === "angaben_fehlen") {
      uebergangen.push({ mitarbeiterName: clean(f.mitarbeiterName),
        baustelle: clean(f.baustelle), grund: "nicht_beurteilbar" });
      // ============================================================
      //  BUGS-947 · S199-4 — UN DOSSIER ILLISIBLE FAISAIT RETIRER SON
      //  CANDIDAT.
      //
      //  Ce `continue` sortait sans rien marquer : la clé du cas n'entrait ni
      //  dans `gewaehlt` ni dans `durchRegel`. La boucle ② en tirait donc la
      //  seule conclusion qui lui restait — « plus au plan » — et retirait le
      //  candidat automatique avec le motif « der Einsatz ist weg », alors
      //  que l'Einsatz est TOUJOURS planifié : c'est la distance ou l'adresse
      //  qui manquait. Puis les données revenaient, et le candidat était
      //  réinscrit : l'homme voyait une ligne disparaître et revenir sans
      //  qu'aucun fait n'ait bougé, et son retrait motivé à lui ne tenait
      //  plus la clé.
      //
      //  Un cas qu'on ne peut pas JUGER n'est pas un cas qui a DISPARU. On
      //  garde donc le candidat (`gewaehlt`), et le compte rendu continue de
      //  nommer le dossier comme « nicht beurteilbar » — ce qu'il est.
      // ============================================================
      gewaehlt.add(kandidatSchluessel(periodeVon(f)));
      continue;
    }
    if (f.orientierung !== "unterkunft_pruefen") continue;
    // ============================================================
    //  LA QUESTION DU LOGEMENT DOIT AVOIR UN OBJET.
    //
    //  TROUVÉ EN FAISANT TOURNER LE TOUR POUR DE VRAI, et c'est un défaut
    //  que l'écran ne pouvait pas montrer. Le signal de REPOS se déclenche
    //  sur les jours d'affilée SANS regarder la distance (`planSignal`,
    //  tankgeld.js) : cinq jours de suite suffisent. À l'écran, un homme lit
    //  « Ruhe prüfen » sur quelqu'un qui habite à cinq kilomètres et hausse
    //  les épaules. Automatiquement, cela inscrit TOUTE L'ENTREPRISE comme
    //  candidate au logement — et une liste qui contient tout le monde ne
    //  protège plus personne.
    //
    //  Mesuré : sans distance relevée (ni matrice, ni demande de Tank, ni
    //  mesure à la main), le même homme à cinq kilomètres et le même à
    //  trois cents sortaient IDENTIQUES, tous deux « unterkunft_pruefen »
    //  avec la seule famille « ruhe ».
    //
    //  LA GARDE N'INVENTE AUCUN SEUIL — ce serait la faute n° 8 de l'étalon.
    //  Elle demande seulement que la question ait un objet, par l'un des
    //  trois faits que la maison mesure déjà :
    //   · la distance en fait un candidat (`stand === "kandidat"`), ou
    //   · le signal porte de l'ARGENT (famille « kosten »), lu de ses propres
    //     demandes de Tank, et l'argent est un fait quelle que soit la
    //     distance, ou
    //   · l'estimation de proximité ne dit pas qu'il habite à côté.
    //
    //  L'ÉCRAN NE CHANGE PAS : il continue de tout montrer, et un homme
    //  garde le droit d'inscrire à la main ce que la machine n'a pas inscrit.
    //  C'est l'inscription AUTOMATIQUE qui se tait, pas la lecture.
    // ============================================================
    //  ━━ CE QUE L'ÉCRAN M'A APPRIS LE 02.10, ET QUI A ÉLARGI LA GARDE ━━
    //
    //  Dans le monde de démonstration, cinq cas portaient « UNTERKUNFT
    //  PRÜFEN » à l'écran avec pour motif « Ruhezeit zwischen zwei Schichten
    //  nur 1 h (ArbZG: 11 h) », et le tour les écartait tous les cinq. Le
    //  premier affichait 78,2 km MESURÉS. Deux manques, pas un :
    //   · une distance RELEVÉE est le fait le plus fort du module, et elle
    //     n'avait aucun poids ici parce que la garde ne regardait que
    //     l'estimation par PLZ, laquelle exige les DEUX adresses ;
    //   · onze heures de repos sont une LOI (ArbZG §5), mesurée entre deux
    //     Schichten réelles par `ruheVerstoesse`, et non la famille « ruhe »
    //     qui compte les jours d'affilée. Elle ne désigne pas tout le monde :
    //     elle désigne ceux dont le plan la viole vraiment.
    //
    //  Le danger d'origine reste écarté : la famille « ruhe » seule, sans
    //  distance et sans repos mesuré, n'ouvre toujours rien. Et un repos trop
    //  court chez quelqu'un dont on SAIT qu'il habite à côté ne s'inscrit pas
    //  comme un besoin de logement : c'est le plan des Schichten qu'il faut
    //  reprendre, et le compte rendu le dit avec ces mots.
    const familien = Array.isArray(f.signalFamilien) ? f.signalFamilien : [];
    const nah = clean(f.plzStufe) === "nah";
    // Les cinq raisons, chacune derrière son réglage (07.10.2026). Tous
    // allumés, c'est mot pour mot la garde d'avant.
    const roh = {
      entfernung: f.stand === "kandidat",
      kosten: familien.includes("kosten"),
      strecke: streckeGemessen(f),
      ruhezeit: ruheVerstossGemessen(f) && !nah,
      schaetzung: !!clean(f.plzStufe) && !nah,
    };
    const objekt = AUSWAHL_GRUENDE.some((g) => G[g] && roh[g]);
    if (!objekt) {
      // ELLE NE PASSE PAS EN SILENCE. Un tour qui écarte sans le dire rend
      // le manque invisible : personne ne saurait qu'il faut compléter une
      // fiche ou un carnet d'adresses pour que l'examen devienne possible.
      // Et quand c'est un RÉGLAGE qui a écarté le cas, la cause est le
      // réglage : accuser un domicile inconnu ferait chercher au mauvais
      // endroit.
      const durchAus = AUSWAHL_GRUENDE.some((g) => roh[g]);
      uebergangen.push({
        mitarbeiterName: clean(f.mitarbeiterName), baustelle: clean(f.baustelle),
        grund: durchAus ? "kriterium_aus" : uebergangenGrund(f),
      });
      if (durchAus) durchRegel.add(kandidatSchluessel(periodeVon(f))); else if (/_unbekannt$/.test(uebergangenGrund(f))) gewaehlt.add(kandidatSchluessel(periodeVon(f))); // MOD-1111 : pas jugeable ≠ disparu (cf. S199-4)
      continue;
    }
    const { von, bis } = periodeVon(f);
    if (!von) continue;
    const neu = {
      mitarbeiterId: clean(f.mitarbeiterId) || "",
      mitarbeiterName: clean(f.mitarbeiterName),
      baustelle: clean(f.baustelle),
      von, bis,
      // LE MOTIF VIENT DU DOSSIER, il ne se réinvente pas ici : c'est la
      // raison que l'écran montre déjà, donc l'homme lit la même que celle
      // qui a servi à sélectionner.
      // LE MOTIF, ET LE REPOS AVEC LUI. La phrase du repos trop court vient de
      // `erholungGrund`, la même que l'écran affiche : une seule écriture du
      // même fait, sinon l'homme lirait dans la liste un motif qui ne
      // correspond pas à ce qu'il voit sur le dossier.
      // 02.10, lu sur la fiche d'un candidat au navigateur : « Ruhezeit
      // zwischen zwei Schichten nur 1 h (ArbZG: 11 h) » y figurait DEUX FOIS.
      // `signalFuerFall` ajoute déjà la phrase du repos aux raisons du signal,
      // et je l'ajoutais une seconde fois ici. Le dédoublonnage se fait sur la
      // LISTE, pas sur la chaîne jointe : deux motifs qui se ressemblent
      // restent deux motifs, mais le même mot pour mot n'est qu'un.
      grund: motivListe(f).join(" · ")
        || "Automatisch ausgewählt: Unterkunft prüfen",
      quelle: "automatisch",
    };
    const s = kandidatSchluessel(neu);
    if (gewaehlt.has(s)) continue;
    gewaehlt.add(s);
    const da = vorhanden.get(s);
    // ③ Déjà inscrit : rien à faire. ① Écarté par un homme : il ne revient pas.
    if (da) continue;
    // BUGS-947 · S199-3 — et ① vaut aussi quand le plan a décalé le premier
    // jour : le séjour qui chevauche celui qu'une main a écarté est le même.
    if (wegVonHand.some((k) => gleicherName(k.mitarbeiterName, neu.mitarbeiterName)
      && gleicherName(k.baustelle, neu.baustelle) && periodenUeberlappen(k, neu))) continue;
    anlegen.push(neu);
  }

  // ② Ce que le tour retire : SES propres inscriptions dont le cas a disparu.
  const entfernen = [];
  for (const [s, k] of (unvollstaendig ? [] : vorhanden)) {
    if (k.entfernt) continue;
    if (clean(k.quelle) !== "automatisch") continue;
    if (gewaehlt.has(s)) continue;
    entfernen.push({ id: k.id, grund: durchRegel.has(s)
      ? "Durch die Auswahlparameter nicht mehr ausgewählt: der Einsatz steht weiter im Plan."
      : "Nicht mehr im Plan: der Einsatz ist weg, verschoben oder braucht kein Bett mehr." });
  }

  // LE COMPTE RENDU : combien par cause, et les noms. Un nombre seul ferait
  // « 3 übergangen » sans qu'on sache lesquels ni pourquoi.
  const bericht = {};
  for (const u of uebergangen) {
    const b = bericht[u.grund] || { grund: u.grund, text: UEBERGANGEN_TEXT[u.grund] || u.grund,
      anzahl: 0, namen: [] };
    b.anzahl += 1;
    if (!b.namen.includes(u.mitarbeiterName)) b.namen.push(u.mitarbeiterName);
    bericht[u.grund] = b;
  }
  return { anlegen, entfernen, uebergangen,
    bericht: Object.values(bericht).sort((a, b) => b.anzahl - a.anzahl),
    // S199-2 : le compte rendu DIT pourquoi rien n'a été retiré.
    grund: unvollstaendig ? "unvollstaendig gelesen" : "" };
}

// ------------------------------------------------------------
//  LE SIGNAL D'UN CAS, pour les deux lecteurs — Wortlaut 322.
//
//  Le signal (le coût d'un jour de route, les jours d'affilée, le séjour sur
//  plusieurs chantiers proches) ne dépend PAS d'une offre saisie : il se
//  calcule du plan et des demandes de Tank. C'est donc lui, et lui seul, que
//  l'écran et le veilleur ont en commun — l'offre reste l'affaire de l'écran,
//  parce qu'un veilleur qui inventerait un prix inventerait une économie.
//
//  Il vit ici pour la même raison que le reste du fichier : deux calculs d'un
//  même fait divergent au premier correctif.
// ------------------------------------------------------------
/** Le coût d'un jour de route et le signal d'un cas, séjour compris. */
export function signalFuerFall({ fall = null, regeln = null } = {}) {
  const f = fall || {};
  // LE CARBURANT D'UN PASSAGER N'EST PAS LE SIEN (concept §8) :
  // `nurMitfahrer` ferme la branche « distance × règle », qui suppose qu'il
  // conduit. Ses propres demandes de Tank restent un fait sur lui.
  const nurMitfahrer = !!(f.fgRolle && f.fgRolle.gemessen && f.fgRolle.nurMitfahrer);
  const kosten = tagesKosten({ verlaufProTag: f.tankProTag, kmEinfach: f.routeKm,
    regeln, nurMitfahrer });
  // R33 — « TAGE IN FOLGE » SE COMPTE EN JOURS QUI SE SUIVENT. Le dossier
  // passait TOUS ses jours planifiés (lundi, mercredi, vendredi sur deux
  // semaines = « 6 Tage in Folge », famille « ruhe », stufe « hoch »), là où
  // le repère du Wochenplan (`wochenplanSignal`) et le repli S200-1 comptent
  // le BLOC. Même règle ici : le plus long bloc du séjour.
  const signal = planSignal({ proTag: kosten.proTag, planTage: tageInFolge((f.teilBett && f.teilBett.ohneTage) || f.tage || []).laenge,   // A4 23.12 : une nuit où il a un lit n'est pas « täglich hin und zurück »
    nachtSchicht: f.nachtSchicht === true, unterkunftVorhanden: f.vorhandeneUnterkunft || null,
    // Le lit d'un AUTRE chantier ne tait pas le signal : il dit seulement d'où
    // part la route.
    unterkunftAndereBaustelle: f.andereUnterkunft || null,
    kostenQuelle: kosten.quelle, regeln });
  // LE SÉJOUR ENTIER, quand il court sur plusieurs Baustellen proches : ses
  // raisons s'AJOUTENT à celles du dossier et disent qu'elles parlent du
  // séjour, pour que deux dossiers affichant 500 € ne se lisent pas mille.
  const vSig = verbundSignal({ verbund: f.verbund || null,
    tankEuro: f.verbundTank == null ? null : f.verbundTank, regeln });
  const mitVerbund = vSig.aktiv
    ? { ...signal, aktiv: true, stark: signal.stark || vSig.stark,
      familien: [...new Set([...(signal.familien || []), ...vSig.familien])],
      gruende: [...(signal.gruende || []), ...vSig.gruende] }
    : signal;
  // LE REPOS TROP COURT ENTRE DEUX SCHICHTEN ENTRE DANS LE SIGNAL (concept §2,
  // « horaires laissant peu de temps pour recuperer »). Il n entre PAS dans
  // planSignal, qui reste fige (Q-322) : le repere du Wochenplan et la
  // Freigabe ne bougent pas. Il entre ici, ou les deux lecteurs du module
   // passent, donc l ecran et le veilleur disent la meme chose.
  //
  // AUCUN SEUIL NEUF : les onze heures sont celles de l ArbZG §5, deja
  // mesurees par ruheVerstoesse et deja affichees au Wochenplan.
  const ruhePhrase = erholungGrund(f);
  const mitErholung = ruhePhrase
    ? { ...mitVerbund, aktiv: true,
      familien: [...new Set([...(mitVerbund.familien || []), "ruhe"])],
      gruende: [...(mitVerbund.gruende || []), ruhePhrase] }
    : mitVerbund;
  return { kosten, signal: mitErholung };
}

/**
 *  LE TOUR COMPLET, SANS ÉCRAN : du plan aux candidats.
 *
 *  C'est la fonction que le veilleur appelle. Elle juge chaque cas SANS offre
 *  saisie — un veilleur n'a pas de prix sous la main, et en inventer un
 *  inventerait une économie — puis elle dit ce qu'il faut inscrire et retirer.
 *
 *  Elle n'écrit RIEN : les portes du dépôt gardent leurs refus et écrivent
 *  leur Verlauf, et c'est le veilleur qui les franchit.
 */
/** N4 (13.12) : les deux sources du covoiturage — sans elles, `fgRolle` vaudrait « pas de covoiturage » inventé. */
export const FG_PRAEMISSEN = Object.freeze(["fahrgemeinschaften", "fg-vorschlaege"]);
export function fgGelesen(praemissen) { return !!praemissen && !(praemissen.fehlt || []).some((f) => FG_PRAEMISSEN.includes(f)); }

export function pruefungLauf({ regeln = null, kandidaten = [], jetztIso = null, ...quellen } = {}) {
  const praemissen = praemissenLesen({ ...quellen, regeln });
  if (!praemissen.tragfaehig)
    return { am: clean(jetztIso) || new Date().toISOString(), praemissen,
      faelle: [], anlegen: [], entfernen: [], uebergangen: [], bericht: [], grund: "nicht gelesen" };
  const eingang = faelleAusPlan(quellen);
  const faelle = eingang.map((f) => {
    const { signal } = signalFuerFall({ fall: f, regeln });
    return entscheidungFuerMitarbeiter({
      signal,
      mitarbeiterId: f.mitarbeiterId, mitarbeiterName: f.mitarbeiterName,
      baustelle: f.baustelle, tage: f.tage, nachtSchicht: f.nachtSchicht === true,
      routeKm: f.routeKm, routeMinuten: f.routeMinuten, plzStufe: f.plzStufe,
      vorhandeneUnterkunft: f.vorhandeneUnterkunft || null,
      andereUnterkunft: f.andereUnterkunft || null,
      freiePlaetze: f.freiePlaetze, heute: f.heute, regeln,
      // AUCUNE OFFRE : le veilleur ne saisit pas de prix. Le dossier sort donc
      // avec son besoin et son motif, et son économie reste « à chiffrer » —
      // ce que l'écran fera quand un homme aura une offre sous les yeux.
      angebot: null,
    });
  }).map((d, i) => {
    const f = eingang[i];
    // DEUX FAITS DU CAS D ENTREE VOYAGENT AVEC LE DOSSIER JUGE, parce que la
    // selection en a besoin et que le noyau ne les renvoie pas : la proximite
    // estimee (l heuristique PLZ) et les familles du signal. Les recopier ici
    // n est pas un second calcul : c est le meme objet, transporte.
    return { ...d, plzStufe: f.plzStufe || "",
      // Les DEUX adresses, pour que la cause d'un inconnu se distingue : le
      // domicile se répare dans une fiche, l'adresse du chantier dans le
      // carnet. Elles servent à NOMMER un manque, jamais à être affichées.
      _start: f._start || "", _ziel: f._ziel || "",
      erholung: f.erholung || { gemessen: false, anzahl: 0, kleinsteStunden: null },
      signalFamilien: (d.signal && d.signal.familien) || [] };
  });
  const auswahl = kandidatenAuswahl({ faelle, kandidaten, praemissen, regeln });
  return { am: clean(jetztIso) || new Date().toISOString(), praemissen, faelle, ...auswahl };
}

// ============================================================
//  LE TEMPS DE RÉCUPÉRATION ENTRE DEUX HORAIRES — concept §2 et §8.
//
//  LE CONCEPT LE DEMANDE depuis le 30.09 : la famille « Conduite et repos »
//  comprend « Nachtschichten ou horaires laissant peu de temps pour
//  récupérer ». Le document de rapprochement le portait « à compléter », et
//  Proprietaire l'a redemandé le 01.10 : « il y a bcp de fonction que u n as pas
//  programmer..relis le concept ».
//
//  ET LA MAISON LE MESURE DÉJÀ. `ruheVerstoesse` (lib/woche.js) compte les
//  heures entre la fin d'une Schicht et le début de la suivante, par personne,
//  contre les ONZE heures de l'ArbZG §5 — avec le soin des nuits de changement
//  d'heure, que personne ne refera à la main. Le Wochenplan en fait déjà une
//  pastille. Le module Unterkunft ne l'appelait JAMAIS.
//
//  C'est donc encore un déclencheur manquant, et surtout : AUCUN SEUIL NEUF
//  N'EST INVENTÉ ICI. Les onze heures sont la loi, elles sont déjà écrites,
//  déjà mesurées, déjà affichées ailleurs. On les LIT.
//
//  POURQUOI CELA COMPTE POUR UN LIT. Dix heures entre deux Schichten, c'est
//  dix heures. Mais dix heures dont trois de route aller et retour, ce sont
//  sept heures de lit : le même chiffre ne dit pas la même chose selon la
//  distance. Le fait se rend donc TEL QUEL, avec le nombre d'heures, et c'est
//  celui qui décide qui le rapproche de la route.
// ============================================================
/** L'index des repos trop courts, UNE fois par tour : `ruheVerstoesse` balaie
 *  tous les Einsätze, et l'appeler par cas serait un balayage par cas.
 *
 *  Rend `null` quand le plan n'a pas été lu : « aucun repos trop court » et
 *  « je n'ai pas regardé » ne se disent pas de la même façon. */
function erholungIndex(weeks) {
  if (!Array.isArray(weeks)) return null;
  const je = new Map();
  for (const v of ruheVerstoesse({ weeks })) {
    // Les DEUX bouts de la paire sont marqués, comme le fait le Wochenplan
    // (n°179) : celui qui finit trop tard et celui qui commence trop tôt.
    for (const e of [v.vonE, v.zuE]) {
      if (!e || !e.monday) continue;
      const d = dayDate(e.monday, e.tag);
      if (!d) continue;
      const k = `${namensSchluessel(v.name)}|${isoDay(d)}`;
      const p = je.get(k) || { anzahl: 0, kleinste: null };
      p.anzahl += 1;
      if (p.kleinste == null || v.gap < p.kleinste) p.kleinste = v.gap;
      je.set(k, p);
    }
  }
  return je;
}

/** Le repos le plus court du séjour de cet homme, sur SES jours. */
function erholungFuer(index, name, tage) {
  if (!index) return { gemessen: false, anzahl: 0, kleinsteStunden: null };
  let anzahl = 0, kleinste = null;
  for (const t of tage || []) {
    const p = index.get(`${namensSchluessel(name)}|${t}`);
    if (!p) continue;
    anzahl += p.anzahl;
    if (p.kleinste != null && (kleinste == null || p.kleinste < kleinste)) kleinste = p.kleinste;
  }
  return { gemessen: true, anzahl, kleinsteStunden: kleinste };
}

/** La phrase du repos trop court, pour l'écran ET pour le candidat.
 *
 *  UNE fonction, deux lecteurs : la liste automatique et l'écran disent la
 *  même chose du même fait. Deux phrases écrites séparément auraient divergé,
 *  et l'homme aurait lu un motif qui ne correspond pas à ce qu'il voit. */
export function erholungGrund(fall) {
  const e = (fall || {}).erholung;
  if (!e || !e.gemessen || !e.anzahl || e.kleinsteStunden == null) return "";
  // Le nombre d'heures porte UNE décimale, comme la pastille du Wochenplan.
  const h = String(Math.round(e.kleinsteStunden * 10) / 10).replace(".", ",");
  // R33 — UN REPOS NÉGATIF EST UN CHEVAUCHEMENT. `ruheVerstoesse` rend le
  // `gap` tel quel quand deux Schichten du même homme se recouvrent (BUGS-947
  // A.2) ; l'écran écrivait alors « Ruhezeit … nur -8 h ». Le fait se nomme.
  if (e.kleinsteStunden < 0)
    return `Zwei Schichten überschneiden sich um ${h.replace("-", "") === "0" ? "weniger als 0,1" : h.replace("-", "")} h (Doppeleinsatz)`;   // REV-1111 : jamais « um 0 h »
  return `Ruhezeit zwischen zwei Schichten nur ${h} h (ArbZG: 11 h)`;
}
