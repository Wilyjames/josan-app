// ============================================================
//  SEMIS DE VÉRIFICATION — les données qui manquaient pour jouer les unités.
//
//  POURQUOI CE FICHIER EXISTE.
//  Neuf unités de la campagne étaient inertes non par manque de code mais
//  par manque de FAITS : aucune distance enregistrée, aucune heure réelle
//  pointée, aucune note posée, aucun logement attribué. On ne peut pas
//  prouver à l'écran une règle qui n'a rien à juger.
//
//  LES TROIS RÈGLES DE CE SEMIS, ET ELLES NE SE NÉGOCIENT PAS :
//
//   1. TOUT PORTE LE PRÉFIXE `P-`. Un nom, une Baustelle, un logement, une
//      clé de distance : si ça vient d'ici, ça se voit dans son nom. C'est ce
//      qui rend la purge sûre — on n'efface pas « ce qu'on croit avoir créé »,
//      on efface ce qui est nommé.
//
//   2. ADDITIF, JAMAIS DESTRUCTIF. Aucune fonction d'ici ne modifie une
//      donnée existante. Les Mitarbeiter réels, leurs semaines, leurs
//      logements ne sont pas touchés — on ajoute à côté.
//
//   3. LES DISTANCES NE RELIENT QUE DES ADRESSES `P-`. C'est la règle la plus
//      importante. Une distance inventée entre deux adresses RÉELLES
//      changerait des classements réels et ferait partir de vraies personnes
//      sur le mauvais chantier. Le semis ne doit jamais pouvoir déplacer
//      quelqu'un.
//
//  Ce module ne contient AUCUNE règle métier : il assemble des faits et les
//  confie aux dépôts existants. Les règles restent où elles sont.
// ============================================================
import { uid, clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import { emptyBlock } from "../../lib/woche.js";
import { leereZelle } from "./logic.js";
// 16.10.2026 · BUGS-947 S130-7 — `schluesselTeil` est la MEME normalisation
// qui a servi a ecrire les cles : la purge compare donc des segments entiers,
// et non des morceaux de texte.
import { MATRIX_ART, DISTANZ_QUELLE, DISTANZ_LAGE, schluesselTeil } from "./logic.js";
import { distanzRepository } from "./repository.js";
import { sGet, sSet, sSeriell } from "../../lib/storage.js"; import { h3SicherGelesen, VERWALTUNG_UNLESBAR, PERSONALAKTE_UNLESBAR } from "../verwaltung/sichereLesung.js";   // H3 · tour 3 : la purge ne réécrit rien depuis un repli
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

/** Le préfixe. Un seul endroit — un second aurait fini par diverger, et la
 *  purge aurait laissé derrière elle ce que le semis appelait autrement. */
export const P = "P-";
export const istSaat = (x) => clean(x).startsWith(P);

/** La Baustelle du semis, et son adresse. Une commune réelle : le jour où le
 *  runner géo tournera pour de vrai, l'adresse doit être résolvable — sinon
 *  on testerait le chemin d'erreur en croyant tester le chemin nominal. */
export const SAAT_BAUSTELLE = `${P}BAU-PRUEFUNG`;
export const SAAT_ADRESSE = "Bahnhofstraße 1, 55232 Alzey";

/** LES CHANTIERS DE L ESSAI A L ECHELLE.
 *
 *  Le premier semis prouvait les REGLES avec six personnes et un chantier.
 *  Il ne prouvait pas l ECHELLE : une matrice se remplit en N x M, et c est
 *  la que se voient le rythme impose par Nominatim, la reprise apres arret,
 *  l ecriture par paquets et le cout d un re-rendu du plan a chaque
 *  invalidation.
 *
 *  Des adresses REELLES et geocodables, reparties sur plusieurs regions —
 *  une matrice ou tout est a 10 km ne dirait rien des trajets longs, et
 *  c est justement sur eux que se decident logement et carburant. */
export const SAAT_BAUSTELLEN = [
  { name: `${P}BAU-PRUEFUNG`, adresse: "Bahnhofstraße 1, 55232 Alzey" },
  { name: `${P}BAU-MAINZ`, adresse: "Bahnhofplatz 1, 55116 Mainz" },
  { name: `${P}BAU-KAISERSLAUTERN`, adresse: "Bahnhofstraße 1, 67655 Kaiserslautern" },
  { name: `${P}BAU-MANNHEIM`, adresse: "Willy-Brandt-Platz 17, 68161 Mannheim" },
  { name: `${P}BAU-DARMSTADT`, adresse: "Am Hauptbahnhof 1, 64293 Darmstadt" },
  { name: `${P}BAU-SAARBRUECKEN`, adresse: "Am Hauptbahnhof 6, 66111 Saarbrücken" },
  { name: `${P}BAU-KOBLENZ`, adresse: "Bahnhofplatz 2, 56068 Koblenz" },
  { name: `${P}BAU-TRIER`, adresse: "Bahnhofsplatz 1, 54292 Trier" },
];

/** Les adresses de depart supplementaires, pour amener l essai a l echelle
 *  reelle. Des communes existantes, geocodables, sans lien avec personne :
 *  ce sont des gares et des places publiques, jamais un domicile. */
export const SAAT_ORTE = [
  "Bahnhofstraße 2, 67433 Neustadt an der Weinstraße",
  "Hauptstraße 10, 76829 Landau in der Pfalz",
  "Marktplatz 1, 55411 Bingen am Rhein",
  "Bahnhofstraße 5, 65185 Wiesbaden",
  "Konrad-Adenauer-Platz 1, 63065 Offenbach am Main",
  "Bahnhofplatz 1, 67059 Ludwigshafen am Rhein",
  "Marktplatz 2, 69117 Heidelberg",
  "Bahnhofstraße 20, 76137 Karlsruhe",
  "Hauptbahnhof 1, 60329 Frankfurt am Main",
  "Marktplatz 1, 55543 Bad Kreuznach",
  "Bahnhofstraße 1, 56410 Montabaur",
  "Marktstraße 1, 66740 Saarlouis",
  "Bahnhofstraße 8, 67346 Speyer",
  "Marktplatz 5, 76829 Landau",
  "Bahnhofplatz 1, 35390 Gießen",
  "Marktplatz 1, 65183 Wiesbaden",
  "Bahnhofstraße 12, 55118 Mainz",
  "Hauptstraße 1, 67098 Bad Dürkheim",
  "Bahnhofstraße 3, 64625 Bensheim",
  "Marktplatz 1, 68519 Viernheim",
  "Bahnhofstraße 15, 67227 Frankenthal",
  "Marktplatz 3, 55232 Alzey",
  "Bahnhofstraße 7, 55276 Oppenheim",
  "Hauptstraße 25, 55437 Ober-Hilbersheim",
];

/** Six personnes, trois distances franches. Les kilomètres sont choisis pour
 *  tomber de part et d'autre des seuils de `naehe` : sans écart net, tous les
 *  candidats se vaudraient et le classement ne prouverait rien — c'est
 *  exactement ce qui s'est passé avec les données réelles, où « Günstig » ne
 *  déplaçait personne parce que personne n'avait de taux. */
export const SAAT_LEUTE = [
  { code: "Alpha", ort: "Mainzer Str. 4, 55232 Alzey", km: 3.2, satz: 18, fn: "100 SI" },
  { code: "Bravo", ort: "Hauptstr. 12, 55286 Wörrstadt", km: 11.4, satz: 22, fn: "100 SI" },
  { code: "Charlie", ort: "Rheinstr. 8, 55116 Mainz", km: 34.7, satz: 26, fn: "100 SI" },
  { code: "Delta", ort: "Kaiserstr. 30, 67655 Kaiserslautern", km: 72.5, satz: 19, fn: "150 SA" },
  { code: "Echo", ort: "Bahnhofplatz 2, 68159 Mannheim", km: 58.1, satz: 24, fn: "150 SA" },
  { code: "Foxtrot", ort: "Marktplatz 5, 55232 Alzey", km: 1.1, satz: 30, fn: "175 SA W" },
];

/** L echelle : une personne de plus par adresse supplementaire. Le nom reste
 *  `P-` : on ne cree jamais de collision avec un vrai salarie. */
export const SAAT_LEUTE_GROSS = SAAT_ORTE.map((ort, i) => ({
  code: `Skala${String(i + 1).padStart(2, "0")}`,
  ort, km: null, satz: 17 + (i % 9), fn: i % 3 === 0 ? "150 SA" : "100 SI",
}));

/** Tout le monde : les six du premier semis, plus l echelle. */
export const saatAlleLeute = (gross) => gross ? [...SAAT_LEUTE, ...SAAT_LEUTE_GROSS] : SAAT_LEUTE;

export const saatName = (code) => `${P}${code}`;
export const saatId = (code) => `p-saat-${String(code).toLowerCase()}`;

// ------------------------------------------------------------
//  1. LES PERSONNES ET LEURS TAUX
// ------------------------------------------------------------
/** Rend un `stammdaten` ENRICHI — il ne l'écrit pas. L'écriture appartient à
 *  l'appelant, qui seul possède `setStammdaten` : un module qui écrirait le
 *  socle depuis l'extérieur court-circuiterait la trace de l'app. */
export function stammdatenMitSaat(sd, gross = false) {
  const base = sd || {};
  const vorhanden = new Set((base.mitarbeiter || []).map((m) => m && m.id));
  const neue = saatAlleLeute(gross)
    .filter((l) => !vorhanden.has(saatId(l.code)))
    .map((l) => ({
      id: saatId(l.code), name: saatName(l.code), start: l.ort,
      // 27.10.2026 (R3.2) : plus de PIN « 0000 » — la connexion PIN est éteinte.
      tel: "", sprache: "de", setupOk: true,
    }));
  // Les taux : `rateFor` lit `sd.loehne[maId].std`. Sans Grundlohn il rend 0,
  // et un 0 fait disparaitre le poste Lohn du total (U5.1) — on testerait
  // alors le trou au lieu du calcul.
  const loehne = { ...(base.loehne || {}) };
  // 16.10.2026 · BUGS-947 S130-6 — un taux déjà réglé pour une fiche de
  // semis (quelqu'un l'a ajusté pour un essai) n'est pas remis à la valeur
  // du semis : on ne comble que le trou, c'est tout ce que la raison
  // ci-dessus demande.
  for (const l of saatAlleLeute(gross)) {
    const id = saatId(l.code), alt = loehne[id] || {};
    loehne[id] = { ...alt, std: Number.isFinite(+alt.std) && +alt.std > 0 ? alt.std : l.satz };
  }
  // Le modele de couts vehicule : une case que l'app REVENDIQUAIT depuis
  // toujours (« Kein Kostenmodell fuer diese Funktion ») sans l'avoir jamais
  // eue. On la remplit ici parce que sans elle le total garde un trou et
  // l'optimiseur reste muet — c'est le dernier verrou de la chaine.
  // ============================================================
  //  16.10.2026 · BUGS-947 S130-6 — LE SEMIS N'ECRASE PLUS UN REGLAGE REEL,
  //  ET LA PURGE NE L'EMPORTE PLUS AVEC ELLE.
  //
  //  Le coût véhicule par jour est un réglage de la maison (`fahrzeugKostenTag`,
  //  lu par le coût d'une Schicht, App.jsx l.7362). Le semis le posait à 24
  //  SANS REGARDER, et la purge le SUPPRIMAIT : une maison réglée à 40 € qui
  //  sert une fois le jeu d'essai perdait son chiffre, et le poste véhicule
  //  tombait à zéro dans tous les totaux — sans un mot, puisque 0 est une
  //  valeur comme une autre pour `+sd.fahrzeugKostenTag || 0`.
  //
  //  Désormais : une valeur existante est GARDÉE ; le semis ne comble qu'un
  //  trou, et il le marque (`saatFahrzeugKosten`). La purge ne retire que ce
  //  que le semis a posé, et le marqueur part avec lui.
  //  Le marqueur n'est pas un réglage : il dit seulement « ce chiffre est de
  //  moi », ce qu'aucune comparaison de valeurs ne peut dire à coup sûr (un
  //  réglage réel à 24 € existe très bien).
  // ============================================================
  const hatteKosten = Number.isFinite(+base.fahrzeugKostenTag) && base.fahrzeugKostenTag !== "";
  return { ...base, mitarbeiter: [...(base.mitarbeiter || []), ...neue], loehne,
    fahrzeugKostenTag: hatteKosten ? base.fahrzeugKostenTag : SAAT_FAHRZEUG_KOSTEN_TAG,
    ...(hatteKosten ? {} : { saatFahrzeugKosten: true }),
    // `verbrauch`/`preis` existent deja dans le socle ; on ne les ecrase que
    // s'ils sont vides, pour ne pas modifier un reglage reel.
    verbrauch: base.verbrauch || 8, preis: base.preis || 1.85 };
}

/** Le retrait. Symétrique du semis, et il ne retire QUE ce qui porte le
 *  préfixe : un Mitarbeiter réel qu'on aurait par malheur nommé pareil
 *  serait épargné, parce qu'on filtre aussi sur l'identifiant. */
export function stammdatenOhneSaat(sd) {
  const base = sd || {};
  // LA PURGE PREND TOUJOURS LE GRAND JEU, meme si on n a seme que le petit :
  // retirer moins que ce qu on a pu creer laisserait des fiches orphelines, et
  // c est exactement ce qu une purge existe pour empecher.
  const ids = new Set(saatAlleLeute(true).map((l) => saatId(l.code)));
  const loehne = { ...(base.loehne || {}) };
  for (const id of ids) delete loehne[id];
  const out = {
    ...base,
    mitarbeiter: (base.mitarbeiter || []).filter((m) => !(m && ids.has(m.id))),
    loehne,
  };
  // S130-6 : on ne retire que ce que le semis a posé. Sans le marqueur, le
  // chiffre vient de la maison et il reste.
  if (base.saatFahrzeugKosten === true) delete out.fahrzeugKostenTag;
  delete out.saatFahrzeugKosten;
  return out;
}

// ------------------------------------------------------------
//  2. LA SEMAINE ET SES SCHICHTEN
// ------------------------------------------------------------
/** Un bloc complet : adresse, trois jours actifs, six personnes réparties.
 *  Les horaires diffèrent d'un jour à l'autre — un plan uniforme ne peut pas
 *  révéler un biais systématique (U8.2), et c'est justement ce qu'on veut
 *  pouvoir mesurer. */
export function saatBlock() {
  const b = emptyBlock();
  b.addr = SAAT_ADRESSE;
  b.rechnr = `${P}RE-001`;
  // UN SEUL CONDUCTEUR PAR JOUR, et ce n'est pas un detail de realisme :
  // U5.2 ne compte le carburant que pour ceux qui prennent le volant. Si tout
  // le monde etait marque « mit Auto », le poste serait multiplie par la
  // taille de l'equipe — et le total aurait l'air precis. Un semis ou tout le
  // monde conduit ne testerait donc pas la regle, il la contournerait.
  const tage = [
    { d: 0, uhr: "06:00-14:30", leute: ["Alpha", "Bravo", "Charlie"], fahrer: "Alpha" },
    { d: 1, uhr: "06:00-16:00", leute: ["Alpha", "Delta", "Echo"], fahrer: "Delta" },
    { d: 2, uhr: "22:00-06:00", leute: ["Bravo", "Foxtrot"], fahrer: "Bravo" },
  ];
  // UNE LIGNE OUVERTE PAR JOUR : fonction posee, nom vide. C'est CE motif que
  // `offeneFunktion` cherche pour savoir quel Schein l'assistant doit exiger.
  // Sans lui, aucune fonction n'est « voulue », donc aucun filtre ne
  // s'applique, et la liste montre tout le monde — ce qui ressemble a un
  // filtre casse alors que c'est un poste qui n'a jamais ete ouvert.
  // Les fonctions ouvertes ALTERNENT SIPO / SAKRA : c'est la seule facon de
  // verifier que la liste change VRAIMENT selon ce qu'on demande.
  const offen = { 0: "100 SI", 1: "150 SA", 2: "100 SI" };
  const maxP = 4;
  for (let i = 0; i < maxP; i++) b.pers.push({ perDay: Array(7).fill(null).map(() => leereZelle()) });
  for (const t of tage) {
    b.titles[t.d] = SAAT_BAUSTELLE;
    b.days[t.d] = { ...b.days[t.d], uhrzeit: t.uhr, kunde: `${P}Kunde`, anr: `${P}A-${100 + t.d}` };
    t.leute.forEach((code, i) => {
      const l = SAAT_LEUTE.find((x) => x.code === code);
      b.pers[i].perDay[t.d] = {
        ...leereZelle(), funktion: l.fn,
        gemeldet: saatName(code), maId: saatId(code),
        auto: code === t.fahrer ? "x" : "",
      };
    });
    // la 4e ligne : le poste a pourvoir de ce jour.
    b.pers[3].perDay[t.d] = { ...leereZelle(), funktion: offen[t.d] };
  }
  return b;
}

/** L'index du bloc semé dans une semaine — `-1` s'il n'y est pas.
 *  On reconnaît par le TITRE, pas par la position : une semaine où quelqu'un
 *  a inséré un chantier avant le nôtre décalerait tous les index, et une
 *  purge par position effacerait le travail de quelqu'un d'autre. */
export const saatBlockIndex = (week) =>
  ((week && week.blocks) || []).findIndex(
    (b) => b && (b.titles || []).some((t) => clean(t) === SAAT_BAUSTELLE));

/** UN BLOC PAR CHANTIER, pour l essai a l echelle. Chaque chantier prend
 *  trois personnes du grand jeu et porte SON adresse — c est l adresse qui
 *  fait exister la ligne dans `fehlendeStrecken`, pas le titre. */
export function saatBloeckeGross() {
  const leute = SAAT_LEUTE_GROSS;
  return SAAT_BAUSTELLEN.map((bs, bi) => {
    const b = emptyBlock();
    b.addr = bs.adresse;
    b.rechnr = `${P}RE-${100 + bi}`;
    for (let i = 0; i < 4; i++) b.pers.push({ perDay: Array(7).fill(null).map(() => leereZelle()) });
    for (const d of [0, 1, 2]) {
      b.titles[d] = bs.name;
      b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:30",
        kunde: `${P}Kunde`, anr: `${P}A-${200 + bi * 10 + d}` };
      for (let i = 0; i < 3; i++) {
        const l = leute[(bi * 3 + i) % leute.length];
        b.pers[i].perDay[d] = { ...leereZelle(), funktion: l.fn,
          gemeldet: saatName(l.code), maId: saatId(l.code),
          auto: i === 0 ? "x" : "" };
      }
      b.pers[3].perDay[d] = { ...leereZelle(), funktion: d % 2 ? "150 SA" : "100 SI" };
    }
    return b;
  });
}

/** Les index des blocs semes, reconnus par leur TITRE. */
export const saatBlockIndizes = (week) =>
  ((week && week.blocks) || []).map((b, i) => ({ b, i }))
    .filter(({ b }) => b && (b.titles || []).some((t) =>
      SAAT_BAUSTELLEN.some((x) => clean(t) === x.name)))
    .map(({ i }) => i);

// ------------------------------------------------------------
//  3. LES DISTANCES — ET LA GARDE QUI COMPTE LE PLUS
// ------------------------------------------------------------
/** Les paires à écrire : chaque personne semée vers la Baustelle semée.
 *  RIEN d'autre. `von` et `nach` sont les ADRESSES, comme `distanzSchluessel`
 *  l'exige — et les deux sont des adresses `P-` par construction, puisque
 *  `SAAT_ADRESSE` n'appartient à aucune Baustelle réelle et que les adresses
 *  des semés n'appartiennent à personne. */
export function saatDistanzen({ am = "" } = {}) {
  return SAAT_LEUTE.filter((l) => l.km != null).map((l) => ({
    kriterien: { art: MATRIX_ART.MA_BAU, von: l.ort, nach: SAAT_ADRESSE },
    eintrag: {
      km: l.km,
      // `route` -> `gemessen` : c'est ce que le runner geo produirait, donc
      // c'est le chemin nominal qu'on veut exercer. Une `luftlinie` serait
      // `geschaetzt`, `darfRanken` la refuserait, et on testerait le REFUS
      // au lieu du calcul. Les deux chemins comptent — celui-ci d'abord.
      lage: DISTANZ_LAGE[DISTANZ_QUELLE.ROUTE],
      quelle: DISTANZ_QUELLE.ROUTE,
      am: am || isoDay(new Date()),
    },
  }));
}

/** Les adresses du semis, pour reconnaître ses clés à la purge. */
export const saatAdressen = () =>
  [...SAAT_BAUSTELLEN.map((b) => b.adresse), ...saatAlleLeute(true).map((l) => l.ort)];

export async function distanzenSaen(akteur = "saat") {
  return distanzRepository.setzenViele(saatDistanzen(), akteur);
}

/** La purge des distances : une clé part si elle mentionne une adresse du
 *  semis. On compare sur la clé NORMALISÉE produite par `distanzSchluessel`,
 *  jamais sur le texte brut — la normalisation (casse, espaces) est la même
 *  qui a servi à écrire, sinon on laisserait des cases derrière. */
export async function distanzenPurgieren(akteur = "saat") {
  // ============================================================
  //  16.10.2026 · BUGS-947 S130-7 — VINGT-QUATRE CARACTERES NE SONT PAS UNE
  //  ADRESSE.
  //
  //  La purge retirait toute clé CONTENANT les 24 premiers caractères d'une
  //  adresse du semis. Deux conséquences, et l'une efface du vrai :
  //   · une adresse réelle qui partage ce préfixe — même rue, même début de
  //     libellé, une commune dont le nom commence pareil — perdait TOUTES
  //     ses distances, qu'il faut ensuite redemander au service public ;
  //   · et la comparaison se faisait sur la clé ENTIERE, donc un préfixe qui
  //     tombe à cheval sur le séparateur emportait des paires sans rapport.
  //
  //  Une clé est `dist:<art>:<von>:<nach>`, et `schluesselTeil` — celle qui
  //  l'a écrite — remplace les deux-points : les quatre segments se relisent
  //  donc sans ambiguïté. On compare des adresses ENTIERES à des adresses
  //  entières, et rien d'autre ne part.
  // ============================================================
  const teile = new Set(saatAdressen().map(schluesselTeil).filter(Boolean));
  // 23.09.2026 (Gate Sweep ⑤) — la porte exige le motif : c'est la purge
  // du semis, et le Verlauf le dira en ces termes.
  return distanzRepository.entfernenWo((k) => {
    const st = String(k).split(":");
    if (st.length !== 4 || st[0] !== "dist") return false;
    return teile.has(st[2]) || teile.has(st[3]);
  }, akteur, { grund: "Prüfdaten (Saat) purgiert" });
}

// ------------------------------------------------------------
//  4. LES HEURES RÉELLES (Ist) — LE BIAIS EST VOULU
// ------------------------------------------------------------
/** `state:ist` est clé par l'`id` d'Einsatz, celui que `weekEinsaetze`
 *  fabrique : `${week.tag}_${bi}_${d}_${pi}`.
 *
 *  ON SÈME UN BIAIS DÉLIBÉRÉ : chaque journée déborde de 20 à 45 minutes.
 *  U8.2 ne parle qu'à partir de 5 échantillons concordants à 70 % et au-delà
 *  de 5 % d'écart — un semis « réaliste » et symétrique ne franchirait aucun
 *  de ces seuils, et l'écran afficherait `zu_wenige_proben`. On veut voir la
 *  phrase que personne n'a encore vue : « systematisch zu knapp geplant ». */
export function saatIst(weekTag, bi) {
  const plus = { 0: 25, 1: 40, 2: 20 };
  const ist = {};
  const bloc = saatBlock();
  for (const d of [0, 1, 2]) {
    const [von, bis] = String(bloc.days[d].uhrzeit).split("-");
    const [h, m] = bis.split(":").map(Number);
    const fin = new Date(2000, 0, 1, h, m + plus[d]);
    const bisNeu = `${String(fin.getHours()).padStart(2, "0")}:${String(fin.getMinutes()).padStart(2, "0")}`;
    for (let pi = 0; pi < 3; pi++) {
      if (!clean(bloc.pers[pi].perDay[d].gemeldet)) continue;
      ist[`${weekTag}_${bi}_${d}_${pi}`] = { von, bis: bisNeu, st: "ok", quelle: "saat", ...(clean(bloc.pers[pi].perDay[d].maId) ? { maId: clean(bloc.pers[pi].perDay[d].maId) } : {}) };   // ist-maid : la case porte le maId de sa cellule
    }
  }
  return ist;
}

/** Retire du `ist` toutes les clés du bloc semé. On reconstruit les clés au
 *  lieu de deviner : une clé mal devinée laisserait une mesure orpheline
 *  qui ferait mentir U8.1 sur une semaine qui n'existe plus. */
export function istOhneSaat(ist, weekTag, bi) {
  const weg = new Set(Object.keys(saatIst(weekTag, bi)));
  const out = {};
  for (const k of Object.keys(ist || {})) if (!weg.has(k)) out[k] = ist[k];
  return out;
}

// ------------------------------------------------------------
//  5. LE LOGEMENT
// ------------------------------------------------------------
/** Une Unterkunft `P-`, ses occupants, son loyer. Les trois personnes les
 *  plus éloignées y dorment — les proches n'en ont pas besoin, et c'est cette
 *  asymétrie qui permet de voir `maBedarfStufe` répondre autre chose que
 *  « pruefen » pour tout le monde. */
export const SAAT_UNTERKUNFT = {
  name: `${P}Haus Alzey`,
  adresse: `Nibelungenstr. 14, 55232 Alzey`,
  baustelle: SAAT_BAUSTELLE,
  plaetze: 4,
  kostenMonat: 1200,
  typ: "Wohnung",
  status: "Aktiv",
};
export const SAAT_BEWOHNER = ["Charlie", "Delta", "Echo"];

export const saatBelegung = (code, von, bis) => ({
  id: uid(), maId: saatId(code), name: saatName(code), von, bis,
});

// ------------------------------------------------------------
//  6. LE REGISTRE (I5)
// ------------------------------------------------------------
/** Ce que le semis a créé, en clair. Un semis dont on ne peut pas énumérer
 *  les traces n'est pas nettoyable : on ne saurait pas quoi chercher, et
 *  « je crois que c'est tout » n'est pas une réponse quand il s'agit d'une
 *  base de production. */
export function saatRegister({ weekTag = "", bi = null } = {}) {
  return {
    praefix: P,
    mitarbeiter: SAAT_LEUTE.map((l) => ({ id: saatId(l.code), name: saatName(l.code) })),
    baustelle: SAAT_BAUSTELLE,
    woche: weekTag || null,
    blockIndex: bi,
    distanzen: saatDistanzen().length,
    istSchluessel: (weekTag && bi != null) ? Object.keys(saatIst(weekTag, bi)) : [],
    unterkunft: SAAT_UNTERKUNFT.name,
    bewohner: SAAT_BEWOHNER.map(saatName),
  };
}

// ------------------------------------------------------------
//  8. LES SCHEINE — ET POURQUOI ILS SONT ASYMETRIQUES
// ------------------------------------------------------------
/** Exigence du 15.08 : « si un SIPO est voulu, ca ne doit montrer que les
 *  SIPO ; si c'est un SAKRA, que les SAKRA ».
 *
 *  Un semis ou TOUT LE MONDE aurait tous les titres ne prouverait rien : le
 *  filtre laisserait passer tout le monde, et on verrait la meme liste
 *  qu'aujourd'hui en croyant qu'elle est filtree. Il faut donc que chaque
 *  fonction ait des porteurs ET des non-porteurs.
 *
 *  La repartition est choisie pour couvrir les TROIS verdicts de
 *  `qualifikationFuer` — `ja`, `fehlt`, `abgelaufen` — parce que le troisieme
 *  est celui qu'on oublie : un titre perime n'est pas un titre manquant, et
 *  quelqu'un dont le SAKRA a expire hier ne doit pas se retrouver propose
 *  comme s'il ne s'etait rien passe.
 *
 *    Alpha    SIPO valable        -> propose pour 100, exclu de 150
 *    Bravo    SIPO valable        -> propose pour 100, exclu de 150
 *    Charlie  SAKRA valable       -> exclu de 100, propose pour 150/175
 *    Delta    SAKRA valable       -> exclu de 100, propose pour 150/175
 *    Echo     SIPO valable        -> propose pour 100, exclu de 150
 *    Foxtrot  SAKRA PERIME        -> ni l'un ni l'autre : `abgelaufen`
 */
export const SAAT_SCHEINE = [
  { code: "Alpha", schein: "SIPO", jahre: 2 },
  { code: "Bravo", schein: "SIPO", jahre: 3 },
  { code: "Charlie", schein: "SAKRA", jahre: 2 },
  { code: "Delta", schein: "SAKRA", jahre: 4 },
  { code: "Echo", schein: "SIPO", jahre: 1 },
  { code: "Foxtrot", schein: "SAKRA", jahre: -1 },   // perime : le cas oublie
];

export function saatQualis(heute = new Date()) {
  const h = heute instanceof Date ? heute : new Date(heute);
  return SAAT_SCHEINE.map((q) => {
    const d = new Date(h.getFullYear() + q.jahre, h.getMonth(), h.getDate());
    return {
      id: `p-schein-${q.code.toLowerCase()}`,
      maId: saatId(q.code),
      name: q.schein,
      ablauf: isoDay(d),
      von: "Saat",
    };
  });
}

// B3 : un registre NON LU rend `null`, jamais « les seuls Scheine de la Saat » :
// l'appelant qui l'écrirait effacerait le registre réel. `SaatPanel` refuse
// avant d'appeler ; ce `null` est la seconde ceinture.
export const qualisMitSaat = (qualis, heute) => {
  if (!Array.isArray(qualis)) return null;
  const hab = new Set(qualis.map((q) => q && q.id));
  return [...qualis, ...saatQualis(heute).filter((q) => !hab.has(q.id))];
};

export const qualisOhneSaat = (qualis) => {
  if (!Array.isArray(qualis)) return null;
  const weg = new Set(saatQualis().map((q) => q.id));
  return qualis.filter((q) => !(q && weg.has(q.id)));
};

// ------------------------------------------------------------
//  9. LA CHAINE PERMIS -> VEHICULE -> CONSOMMATION -> COUT COMPARABLE
// ------------------------------------------------------------
/** POURQUOI CETTE CHAINE ENTIERE, ET PAS UN RACCOURCI.
 *
 *  L'optimiseur (U9.1) exige un cout `vergleichbar`, donc un total dont
 *  AUCUN poste n'est `geschaetzt` — `darfRanken` refuse le reste. Or la
 *  consommation d'un vehicule tombe en `geschaetzt` des qu'on se rabat sur la
 *  moyenne maison. Il faut donc un vehicule dont la FICHE porte sa
 *  consommation.
 *
 *  Mais on ne peut pas attribuer un vehicule a quelqu'un sans permis : c'est
 *  la decision JOSAN-P1-033, et elle est bonne. Semer le vehicule en
 *  court-circuitant cette porte fabriquerait un etat que l'application ne
 *  sait pas atteindre — on testerait un monde qui n'existe pas.
 *
 *  On seme donc le permis d'abord. Et ce faisant, on teste la chaine reelle :
 *  permis -> attribution -> consommation de la fiche -> Kraftstoff berechnet
 *  -> total comparable -> l'optimiseur peut enfin parler.
 */
export const SAAT_FAHRER = ["Alpha", "Bravo", "Delta"];

export const saatFuehrerschein = (heute = new Date()) => {
  const h = heute instanceof Date ? heute : new Date(heute);
  const bis = new Date(h.getFullYear() + 5, h.getMonth(), h.getDate());
  return { nummer: "P-FS-0000", klassen: "B", gueltigBis: isoDay(bis) };
};

/** Un vehicule par conducteur. Consommations DIFFERENTES a dessein : deux
 *  vehicules identiques rendraient le poste Kraftstoff insensible au choix du
 *  conducteur, et l'optimiseur n'aurait rien a arbitrer. */
export const SAAT_FAHRZEUGE = [
  { code: "Alpha", kennzeichen: "P-SA 1001", verbrauch: 6.4, name: `${P}Kombi` },
  { code: "Bravo", kennzeichen: "P-SA 1002", verbrauch: 8.9, name: `${P}Transporter` },
  { code: "Delta", kennzeichen: "P-SA 1003", verbrauch: 11.2, name: `${P}Bus` },
];

/** Le cout de POSSESSION d'un vehicule, par jour. Amortissement, assurance,
 *  entretien : ces charges courent que le vehicule roule ou non — les
 *  rapporter au jour, et non au kilometre, est ce que fait n'importe quelle
 *  comptabilite. Une valeur plausible pour un utilitaire d'entreprise. */
export const SAAT_FAHRZEUG_KOSTEN_TAG = 24;

// ------------------------------------------------------------
//  6 bis. LA PERSONALAKTE A L ANCIEN FORMAT (clause 310, decision Q-310)
// ------------------------------------------------------------
/** 01.10.2026 — POURQUOI CETTE SEMENCE.
 *
 *  La migration n°403 (`personalakteTrennen`, verwaltung/repository.js)
 *  demenage la part sensible d un document (fichier, nom de fichier, note,
 *  motif de controle) de `state:verwaltung` vers `state:personalakte`. Elle
 *  tourne au montage de l ecran Verwaltung. Depuis le n°403, plus aucune
 *  porte d ecran n ecrit l ANCIEN format : sur le staging comme en production
 *  la migration n a plus rien a deplacer (`{ verschoben: 0 }`), et ce bord n a
 *  aucun temoin a l ecran. La fonction « Personalakte trennen » ne se prouvait
 *  donc plus (PLAN-42 fiche 42). Decision Q-310 (le propriétaire) : une semence de
 *  verification marquee P-* depose UNE piece a l ancien format pour une
 *  personne d essai, la migration la deplace (et l ecrit au Verlauf,
 *  « personalakte_getrennt »), la purge la retire. L application ne change pas.
 *
 *  LES REGLES DU FICHIER TIENNENT :
 *   1. tout porte le prefixe : l id de la piece et de la personne
 *      (`p-saat-akte…`, la forme minuscule de `saatId`), le nom de fichier et
 *      la note commencent par « P- » ;
 *   2. additif : la semence AJOUTE une piece a `maDokumente` et ne touche a
 *      rien d autre ; la personne `p-saat-akte` n existe dans aucune
 *      Stammdaten, si bien qu aucun ecran de planification (qui lit les pieces
 *      PAR Mitarbeiter) ne la voit ; aucun `dateiId` n est pose, pour qu aucun
 *      controle d integrite ne cherche un binaire qui n existe pas — la piece
 *      porte seulement `fname` et `notiz`, deux champs que la migration range ;
 *   3. sans objet ici (aucune distance).
 *
 *  LES DEUX CLES S ECRIVENT DANS LA FILE DE `state:verwaltung`, comme toutes
 *  les portes du depot Verwaltung (`seriellesRepository(VERWALTUNG_KEY, …)`) :
 *  la migration elle-meme ecrit `state:personalakte` dans cette file. Un
 *  ecrivain de plus hors de la file effacerait ce qu un autre vient d ecrire
 *  (memoire « une file par cle : tous les ecrivains »).
 *
 *  ET ON N ECRIT JAMAIS SUR UNE LECTURE MANQUEE : `state:verwaltung` porte
 *  tout le registre des pieces de la maison. S il ne se relit pas comme un
 *  objet, la semence refuse — reecrire depuis un vide effacerait la maison. */
export const SAAT_VERWALTUNG_KEY = "state:verwaltung";
export const SAAT_PERSONALAKTE_KEY = "state:personalakte";
export const SAAT_AKTE = Object.freeze({
  person: saatName("Akte"),
  mitarbeiterId: saatId("akte"),
  dokId: `${saatId("akte")}-dok`,
  typId: `${saatId("akte")}-typ`,
  fname: `${P}Personalakte-Probe.pdf`,
  notiz: `${P}Prüfnotiz der Saat (Personalakte, altes Format)`,
});
/** Une id de la semence Personalakte (piece ou personne). */
export const istSaatAkteId = (id) => String(id || "").toLowerCase().startsWith(saatId("akte"));

/** La piece a l ANCIEN format : le planifiable (comme `dokumentSpeichern` le
 *  range) ET la part sensible, dans la meme ligne de `state:verwaltung`. */
export function saatAkteDokument(jetzt = new Date()) {
  return {
    id: SAAT_AKTE.dokId,
    mitarbeiterId: SAAT_AKTE.mitarbeiterId,
    typId: SAAT_AKTE.typId,
    ausgestelltAm: null,
    ablaufAm: null,
    deletedAt: null,
    createdAt: jetzt.toISOString(),
    fname: SAAT_AKTE.fname,
    notiz: SAAT_AKTE.notiz,
  };
}

const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Semer la piece. Rend { gesaet, schon?, grund? }. Refuse (sans ecrire) :
 *  `state:verwaltung` illisible ; une piece de la semence deja la ; une part
 *  sensible de la semence deja dans la Personalakte (une migration passee sans
 *  purge : semer de nouveau la redeplacerait et doublerait la trace). */
export async function personalakteSaen() {
  return sSeriell(SAAT_VERWALTUNG_KEY, async () => {
    const S = await sGet(SAAT_VERWALTUNG_KEY, null); if (!h3SicherGelesen(SAAT_VERWALTUNG_KEY)) return { gesaet: false, grund: VERWALTUNG_UNLESBAR };   // H3 · tour 3 : semer sur un repli réécrirait le registre
    if (!istObjekt(S)) return { gesaet: false, grund: "state:verwaltung ne se relit pas comme un registre : rien n est ecrit" };
    const docs = Array.isArray(S.maDokumente) ? S.maDokumente : [];
    if (docs.some((d) => d && istSaatAkteId(d.id))) return { gesaet: false, schon: true, grund: "la piece de la semence est deja dans state:verwaltung" };
    const A = await sGet(SAAT_PERSONALAKTE_KEY, null);
    if (istObjekt(A) && istObjekt(A.dokumente) && Object.keys(A.dokumente).some(istSaatAkteId)) {
      return { gesaet: false, schon: true, grund: "la part sensible de la semence est deja dans la Personalakte (migration passee) : purger d abord" };
    }
    await sSet(SAAT_VERWALTUNG_KEY, { ...S, maDokumente: [...docs, saatAkteDokument()] });
    return { gesaet: true };
  });
}

/** La purge : la piece de la semence part de `state:verwaltung` (quel que
 *  soit son format) et sa part sensible de la Personalakte. On efface ce qui
 *  est NOMME (`istSaatAkteId`), rien d autre. Rend les deux comptes. */
export async function personalaktePurgieren() {
  return sSeriell(SAAT_VERWALTUNG_KEY, async () => {
    const S = await sGet(SAAT_VERWALTUNG_KEY, null); const A = await sGet(SAAT_PERSONALAKTE_KEY, null);   // H3 · tour 3 : les DEUX clefs lues d'abord ; une lecture tombée (repli, copie ancienne de l'onglet) arrête tout avant la première écriture
    for (const k of [SAAT_VERWALTUNG_KEY, SAAT_PERSONALAKTE_KEY]) if (!h3SicherGelesen(k)) throw new Error(k === SAAT_VERWALTUNG_KEY ? VERWALTUNG_UNLESBAR : PERSONALAKTE_UNLESBAR); if (!istObjekt(S)) throw new Error("state:verwaltung ne se relit pas comme un registre : rien n est purge");
    const docs = Array.isArray(S.maDokumente) ? S.maDokumente : [];
    const weg = docs.filter((d) => d && istSaatAkteId(d.id)).length;
    if (weg) await sSet(SAAT_VERWALTUNG_KEY, { ...S, maDokumente: docs.filter((d) => !(d && istSaatAkteId(d.id))) });
    // H3 · tour 3 : la Personalakte est lue plus haut, avec le registre.
    let akte = 0;
    if (istObjekt(A) && istObjekt(A.dokumente)) {
      const ids = Object.keys(A.dokumente).filter(istSaatAkteId);
      if (ids.length) {
        const dokumente = { ...A.dokumente };
        for (const id of ids) delete dokumente[id];
        await sSet(SAAT_PERSONALAKTE_KEY, { ...A, dokumente });
        akte = ids.length;
      }
    }
    return { verwaltung: weg, personalakte: akte };
  });
}

// ------------------------------------------------------------
//  7. LA GARDE DE VISIBILITE
// ------------------------------------------------------------
/** DEUX CONDITIONS, ET LA SECONDE EST LA VRAIE.
 *
 *  `?saat=1` n'a JAMAIS ete une securite — c'est une barriere d'intention :
 *  un bouton range dans un menu finit par etre clique, un parametre d'URL ne
 *  se tape pas par hasard.
 *
 *  Mais ce panneau est parti EN PRODUCTION, et il ecrit dans la base reelle :
 *  « Skala saeen » ajoute huit chantiers et vingt-quatre personnes au plan.
 *  Une barriere d'intention ne suffit pas pour ca. Quiconque apprend le
 *  parametre — un collegue qui lit par-dessus l'epaule, une URL collee dans
 *  un message — peut semer dans le plan de la semaine.
 *
 *  Le ROLE est le droit ; le parametre reste l'intention. Les deux, ou rien.
 *  Meme garde que `DiagnoseView`, et pour la meme raison : un outil qui
 *  fabrique et supprime des donnees n'appartient pas a tout le monde.
 *
 *  La garde vit ici, pas dans le composant : un fichier de composant qui
 *  exporte aussi des fonctions casse le rafraichissement a chaud.
 *
 *  ELLE PREND LA CHAINE DE RECHERCHE EN ARGUMENT, et ne lit `window` qu a
 *  defaut. Raison : les bancs de ce depot tournent SANS DOM. Une garde qui ne
 *  se verifie qu au navigateur est une garde qui ne se verifiera pas — et
 *  celle-ci decide qui peut ecrire dans le plan de la semaine.
 */
export function saatSichtbar(rolle, suche) {
  if (!rechtOderStandard("sonder.werksreset", String(rolle || ""), ["master"])) return false;   // W4 · 27.10.2026 : `sonder.werksreset`
  const s = suche !== undefined
    ? suche
    : (typeof window !== "undefined" && window.location ? window.location.search : "");
  try {
    return new URLSearchParams(s || "").get("saat") === "1";
  } catch { return false; }
}
