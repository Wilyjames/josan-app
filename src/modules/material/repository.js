// ============================================================
//  Repository Materialwirtschaft — source unique de l'INVENTAIRE du Lager
//  (Wortlaut 18.07 : « le bestant radar ds materiel doit etre rempli ds
//   l application … ca doit etre l inventaire de tout les materiel du laga …
//   il doit pouvoir suivre tt ces materiel en temps reel »).
//
//  Sidecar state:material {
//    inventar[] : { id, name, kategorie, einheit, bestand, mindest, preis,
//                   standort, notiz, createdAt }
//  }
//  Le stock DISPONIBLE (verfügbar) et les radars sont dérivés à l'affichage
//  par la logic (lagerInventar/inventarRadar) à partir de l'inventaire + du
//  Verlauf de la planification — donc en TEMPS RÉEL.
//
//  Backends (comme fuhrpark/verwaltung) :
//    'kv'  → sidecar en mémoire/localStorage — mode DÉMO = banc de recette
//            exerçant EXACTEMENT le code de prod.
//    (Pas de miroir 'tables' tant que la migration d'inventaire n'existe
//     pas ; la lecture reste le sidecar KV, comme fuhrpark/kraftstoff.)
//
//  DEUX HISTOIRES, pas une. Le module tient un journal PROPRE (`audit`, le
//  Journal Material) — utile au module, invisible à l'écran Verlauf dont le
//  titre annonce « Jede Entscheidung der App steht hier ». Les deux
//  coexistent : `audit` sert le module, `logEreignis` sert la maison.
//  03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », banc SPUR A13) :
//  les TROIS décisions muettes du module rejoignent le journal universel —
//  `vorschlagEntscheiden` (ce que le radar propose et qui l'a tranché),
//  `qrEinzelKategorieSetzen` (une catégorie suivie pièce par pièce ou en
//  vrac) et `rueckgabeEntscheiden` (la seule porte qui décharge un homme du
//  matériel qu'il porte).
// ============================================================
import { korbArtikel, korbJournal } from "./papierkorb1224.js"; import { sGet, sSet as sSetRoh, DEMO, seriellesRepository, istTeamModus, ausstandEintrag, versionVergessen } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import { uebergabeTuerAn, uebergabeTuerSenden } from "./uebergabeTuer.js"; import { rueckgabeZuerstGelegt, mitGesendeten, gesendetAufraeumen, nichtGesendetIds, ohneUngesendete, mitWartenden, ausstehendMerken, ausstehendMeldungSetzen, rueckgabeNachSendenSetzen } from "./rueckgabeTuer.js"; rueckgabeNachSendenSetzen(async (m) => { if (m && m.verlauf) await logEreignis(m.verlauf); if (m && m.notiz) materialMelden(rgPruefungGlocke(m.notiz)); });   // K1-MATERIAL-FIX 31.10 (Teil A) : la Rückgabe du MA par sa porte étroite ; Deploy L4 : une Rückgabe en attente de réseau ne s'annonce qu'une fois envoyée
import { entwurfVeraltet } from "./entwurfVeraltet.js";   // MT-05 · P064-02, sous clé AUS
import { bestandStrengFehler } from "./bestandStreng.js"; import { torWache } from "../../lib/torwache.js"; import "./schreibZeile.js"; import "./stueckJuge.js";   // K1-UMZUG-U4 : state:material meldet sich beim KERN an (Schalter schreib_zeile.material, Standard AUS)
import { queryClient } from "../../data/queryClient.js"; import { readFromKarte as verwCKarte } from "../../data/backendFlag.js";   // PR-verw-c-01 (12.11) : interrupteur material.fiche_fassung (fin du fichier)
import { logEreignis, verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js"; import { uebergabePruefen } from "./ausgabeArt.js"; import { schalterAn } from "../../data/backendFlag.js";   // audit ba-16 MA-02 : material:uebergabe_nur_empfaenger
// BUGS-947 · R1-12 — LE MOIS D'UNE ECRITURE EST UN MOIS DE BERLIN.
// `berlinTag` est l'autorite du depot pour « quel jour calendaire de Berlin
// porte cet instant » (etalon n°252). Le verrou de mois la lit desormais au
// lieu de couper une chaine ISO UTC.
import { berlinTag, berlinDatum } from "../../lib/dates.js"; import { verlustLage, verlustEntscheidGlockeAn, verlustMaEntschiedenNotif, verlustMaFehler, verlustMaStand, verlustNachtraeglichFehler, verlustTuerSenden, verlustText, VERLUST_TEXTE, VERLUST_NACHTRAEGLICH_WORT } from "./verlustNachtraeglich.js";   // H-MAT-VERLUST (12.11)
// 04.09.2026, constructeur B (material) — LES TROIS RÈGLES DU 04.09 sur toute
// porte NEUVE de ce module : le DROIT (darfSchreiben du domaine `material`,
// surcharge de la direction comprise), le MOIS CLOS (abschlussRepository), le
// MOTIF (Pflicht). Elles arrivent ensemble parce qu'elles protègent la même
// chose : une pièce qui porte de l'argent ne se corrige pas en silence.
import { darfSchreiben } from "../../lib/roles.js";   // BA-05 : les interrupteurs material_* lisent le `schalterAn` deja importe plus haut
import { abschlussRepository } from "../abschluss/repository.js";
import { inventarArtikelFehler, inventarZahlFehler, MATERIAL_STAMMDATEN, meinMaterial, mengeZahl, normName, offeneRueckgabeMenge, artikelStand, einheitFehler, rueckgabeFehler, uebergabeUnterwegsMenge, positionsTraeger, traegerAnteile, transferQuelle, einheitSaldo, stornoStand, entlasteteTraeger, matCodeVergebenFehler } from "./logic.js"; import { matQrKennung, matQrNeu, matArtikelCode, MAT_QR_KEIN_FREIER, matQrWunschFehler, stueckGanzFehler, stueckRestFehler } from "./logic.js";   // K4-QR-NEU ; K1-MATERIAL-FIX-2 : code choisi
// 30.09.2026 · F1 (update 12) — LE JUGE DE LA CONSOMMATION EST PUR, ET IL
// EST LE MÊME POUR L'ÉCRAN ET POUR LA PORTE. Deux juges divergent au premier
// correctif : c'est la loi de la maison (`einheitFehler`, `rueckgabeFehler`,
// juste au-dessus). Les motifs de refus vivent avec le juge, et non ici, pour
// que l'écran puisse les montrer AVANT le clic.
import {
  bewegungLesen, ereignisSchluessel, verbrauchFehler, stornoGrundFehler,
  VERBRAUCH_OHNE_RECHT, VERBRAUCH_UNBEKANNT,
} from "./bewegung.js";
// 01.10.2026 · S4 (Wortlaut 268 §5) — LE JUGE DE « NICHT ERHALTEN » EST PUR,
// ET IL EST LE MÊME POUR L'ÉCRAN ET POUR LA PORTE. La Sakra-Mappe lit les
// mêmes fonctions : un second juge recopié dans l'écran diverge au premier
// correctif.
import {
  nichtErhaltenFehler, nichtErhaltenSchluessel, meldungLesen, meldungStand,
  NICHT_ERHALTEN_STAND, NICHT_ERHALTEN_FEHLER,
} from "./nichterhalten.js";
// 01.10.2026 · DÉCISION 38 — la colonne du catalogue qui décide si un
// Verbrauch solde ce qui est dehors. Le juge est pur et partagé avec l'écran.
import {
  verbrauchsartVon, verbrauchsartNorm, verbrauchsartFehler,
  VERBRAUCHSART_OHNE_RECHT, VERBRAUCHSART_OHNE_GRUND, VERBRAUCHSART_OHNE_NAME,
  inventarMitVerbrauch, ohneVerbrauchSaldo,
} from "./verbrauchsart.js";
import { notificationsRepository } from "../notifications/repository.js";
import {
  materialAusgegebenNotif as uebernommenOhneSeit, materialBestandNiedrigNotif,
  materialRueckgabePruefungNotif, materialRueckgabeEntschiedenNotif,
  materialUebergabeAnnahmeNotif, materialMitgenommenNotif,
  materialVorschlagEntschiedenNotif,
  materialUebergabeFehlgeschlagenNotif,
} from "../notifications/ereignisse.js";

export const MATERIAL_KEY = "state:material";

export function materialBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "mat-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// 30.09.2026 · F1 (update 12, Wortlaut 219) — `verbrauch` EST UN QUATRIÈME
// TIROIR DU MÊME MAGASIN, ET PAS UNE SECONDE SOURCE.
//
// Le concept veut « une seule source de stock et de mouvement ». Elle l'est :
// une clé (`state:material`), un repository, une porte de droits. Ce que la
// consommation confirmée N'ENTRE PAS, c'est le tableau `bewegungen` — et la
// raison est mesurée, pas esthétique. `artikelStand` (logic.js) compte TOUT
// type hors `MAT_ABGANG` comme une SORTIE (`+1 × menge`) : y poser un
// `verbrauch` gonflerait « draußen » de la quantité déjà consommée, sur tous
// les écrans du module, en silence. C'est exactement la collision du n°460.
//
// LA QUESTION QUI RESTE OUVERTE, ET QUI N'EST PAS LA MIENNE. Un `verbrauch`
// doit-il SOLDER ce qui est dehors ? Pour un consommable (8 Sh2 posés puis
// laissés sur la voie), oui — sinon la relance de retour poursuit un homme
// pour du matériel qui n'existe plus. Pour un matériel durable (un ATWS
// « benutzt » puis « zurück »), non — il le compterait deux fois. La règle
// se décide PAR ARTICLE et personne ne l'a écrite : c'est une décision de
// conception, elle part en `offen`. En attendant, `artikelStand` n'est pas
// touché et le solde par Schicht se lit là où il est exact
// (`bewegung.js#schichtBilanz`, champ `offen`).
// 01.10.2026 · S4 — `nichtErhalten` EST UN CINQUIÈME TIROIR DU MÊME MAGASIN.
// Il n'entre PAS dans `bewegungen`, et la raison est la même que pour
// `verbrauch` : `artikelStand` compte tout type hors `MAT_ABGANG` comme une
// SORTIE. Or rien n'est sorti — c'est précisément le fait signalé. L'y poser
// gonflerait « draußen » d'un matériel que personne n'a reçu.
const LEER = { inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], geloeschteStammdaten: [] };
const norm = (s) => mitStammdaten({ ...LEER, ...(s || {}),   // R33 : der Stammdaten-Katalog wird abgeleitet, nie beim Lesen geschrieben (uebersicht)
  // 01.10.2026 · décision 38 — `verbrauchSaldo` est une LECTURE attachée par
  // `uebersicht`, jamais une donnée : retiré ici s'il a été écrit par mégarde.
  inventar: ((s && s.inventar) || []).map(ohneVerbrauchSaldo), bewegungen: (s && s.bewegungen) || [],
  rueckgaben: (s && s.rueckgaben) || [], verbrauch: (s && s.verbrauch) || [],
  nichtErhalten: (s && s.nichtErhalten) || [],
  vorschlagEntscheidungen: (s && s.vorschlagEntscheidungen) || {},
  qrEinzelKategorien: (s && s.qrEinzelKategorien) || {}, audit: (s && s.audit) || [] });

// « La porte discrète de la table écrit NaN » (02.09.2026, agents) : `+v` rend
// NaN pour « 12,50 » — la seule virgule qu'un clavier DE produise — et NaN
// traversait tous les garde-fous (`??` ne voit que null/undefined, `NaN < 0`
// est faux). Le prix était ÉCRIT, la valeur du stock cessait d'être calculable
// et le Verlauf notait « preis: NaN ». Le module a DÉJÀ un lecteur de nombres
// pour les mains humaines : `mengeZahl` (logic.js), celui de toutes les Mengen.
// Une seule autorité pour lire un nombre — ici comme au formulaire.
const zahl = (v) => mengeZahl(v);
const materialMelden = (n) => notificationsRepository.sende(n)
  .catch((e) => console.warn("[material] notification", e)); const materialAusgegebenNotif = (maId, o) => ({ ...uebernommenOhneSeit(maId, o), seit: new Date().toISOString() }); const RG_PRUEFUNG_GLOCKE = "material:rueckgabe_pruefung_glocke_1121"; const rgPruefungGlockeAn = () => { try { return schalterAn(RG_PRUEFUNG_GLOCKE) === true; } catch { return false; } }; const rgPruefungGlocke = (notiz) => ({ ...materialRueckgabePruefungNotif(notiz), ...(rgPruefungGlockeAn() && notiz && notiz.rgId ? { id: "mat-rg-pruefung:" + notiz.rgId } : {}) }); const rgPruefungGlockeWeg = (id) => { if (rgPruefungGlockeAn()) void Promise.resolve().then(() => notificationsRepository.zurueckziehen("mat-rg-pruefung:" + id)).catch(() => {}); }; const CHARGE_GLOCKE = "material:charge_glocke_1121"; const chargeGlockeAn = () => { try { return schalterAn(CHARGE_GLOCKE) === true; } catch { return false; } }; const chargeGlocke = (empfaengerId, artikel, menge, baustelle) => { if (!chargeGlockeAn() || !clean(empfaengerId) || !artikel) return; materialMelden(materialAusgegebenNotif(clean(empfaengerId), { artikel: artikel.name, artikelId: artikel.id, menge: `${menge} ${artikel.einheit || "Stück"}`, baustelle })); };   // n°81, clé AUS (docs/schalter/material-charge-glocke-1121.md) : « Material übernommen » à l'homme dont la charge MONTE (Annahme corrigée vers le haut, reliquat d'un Transfer) · NUIT 21.11 : l'instant de l'ACTE dans « Material übernommen » — sans lui, une 2e sortie identique (ou un Storno levé) réémet la même cloche, que `sende` et glocke_senden gardent LUE · clé AUS par défaut (docs/schalter/material-rueckgabe-pruefung-glocke-1121.md) : « Material-Rückgabe prüfen » porte l'id de SA Rückgabe et tombe à la décision, jamais attendue
const meldeNiedrigenBestand = (artikel) => { if (!automatikDarf()) { automatikWarten().then(() => meldeNiedrigenBestand(artikel)); return; } if (materialBestandServerSchalterAn()) return;   // audit M12 05.12 : sous material:bestand_niedrig_server_1204 le serveur (ou, horloge arrêtée, MaterialWaechter) porte CETTE famille — le geste ne sonne plus dispo:material à côté du porteur
  if (artikel && artikel.mindest != null && Number(artikel.bestand) < Number(artikel.mindest))
    materialMelden(materialBestandNiedrigNotif(artikel));
};

// ------------------------------------------------------------
//  04.09.2026, constructeur B — LES DEUX GARDES DES PORTES NEUVES.
//
//  · LE DROIT. `MATERIAL_SCHREIBT` est la liste standard du domaine ; la
//    direction peut la surcharger au tableau des droits. On lit donc
//    `darfSchreiben("material", …)` — jamais une liste recopiée ici.
//  · LE MOIS CLOS. Corriger une Menge, une Annahme ou lever un Storno
//    change la VALEUR du stock d'un mois déjà payé. Modelé sur
//    `fahrgemeinschaft/repository.js#monatSperrePruefen` : une date
//    inconnue ou un magasin illisible ne deviennent JAMAIS un refus —
//    l'absence de donnée n'est pas une preuve de faute.
// ------------------------------------------------------------
function materialRechtFehler(rolle, schreibRechte) {
  return darfSchreiben("material", clean(rolle), schreibRechte) ? null
    : "Nur die Materialverwaltung darf eine Buchung korrigieren";
}
/** BUGS-947 · R1-12 — LE MOIS SE LIT A BERLIN, JAMAIS PAR UN `slice` SUR UTC.
 *
 *  Une Ausgabe saisie le 1er a 00:30 a Berlin porte le `ts` UTC
 *  `2026-09-30T22:30Z` : `slice(0,7)` rendait « 2026-09 » et interrogeait le
 *  verrou du MAUVAIS mois. Septembre clos refusait une ecriture d'octobre ;
 *  octobre clos la laissait passer. Les deux sens sont faux.
 *
 *  Un JOUR NU (« 2026-10-01 », la forme de `schicht.tag`) est deja un jour de
 *  Berlin : il garde son mois tel quel. Un instant est converti. */
function monatVonBerlin(datum) {
  const s = String(datum == null ? "" : datum).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(s)) return s;
  const tag = berlinTag(s);
  return tag ? tag.slice(0, 7) : s.slice(0, 7);
}
/** BUGS-947 · 009 (P3) — QUI A SUPPRIME ? LA PERSONNE, OU PERSONNE.
 *
 *  Les deux suppressions du module (`bewegungLoeschen`, `bewegungenLeeren`)
 *  ecrivaient un repli en dur dans leur audit ET dans le journal universel :
 *  sans nom, la trace designait le role « Administrator ». Un acteur
 *  FABRIQUE — la suppression d'un mouvement de stock se retrouvait au nom
 *  d'un role que personne n'avait joue, et c'est precisement la trace qu'un
 *  controleur viendra lire.
 *
 *  Le module a deja son lecteur, et c'est celui de `verbrauchsartSetzen` : la
 *  personne passee par l'hote, sinon celle de la session. A defaut, `null` —
 *  « on ne sait pas qui » est un fait verifiable ; nommer quelqu'un ne l'est
 *  pas. */
function loeschAkteur(wer) {
  return akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
}

/** BUGS-947 · S178-3 — UN NUMERO D'UNITE ILLISIBLE N'EST PAS L'UNITE N° 1.
 *
 *  `Math.max(1, Math.floor(Number(einheitNr)))` rendait NaN pour « abc » —
 *  et NaN est FAUX : la quantite retombait alors sur `menge`, pendant que
 *  `einheitNr: NaN` partait dans l'ecriture et dans `einheitFehler`. Un
 *  numero d'unite qu'on ne sait pas lire n'est pas un numero : c'est
 *  « aucune unite », et la ligne redevient une quantite ordinaire.
 *
 *  La chaine vide est traitee comme l'absence, parce que c'est ce qu'un
 *  champ de formulaire vide envoie. */
function einheitZahl(v) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(1, Math.floor(n)) : null;
}

/** BUGS-947 · S177-1 — COMBIEN CET HOMME TIENT-IL ENCORE SUR CE CHANTIER ?
 *
 *  Le verrou anti-double-retour ne lisait que le TOTAL de l'article sur la
 *  Baustelle (`jeBaustelle`). Deux hommes servis sur le meme chantier, et le
 *  retour PERIME de l'un passait contre la quantite de l'AUTRE : A rendait ce
 *  que B tient encore, et B restait debiteur de marchandise rentree.
 *
 *  `positionsTraeger` (logic.js) est l'autorite de la maison sur « qui porte
 *  quoi » — elle rejoue la distribution chronologiquement, storno et perte
 *  compris (n°295, S43). On la lit avec le total du chantier comme plafond :
 *  chaque porteur sort alors avec son solde COMPLET.
 *
 *  `null` quand l'homme n'est pas nommable (ni id ni nom) : « inconnu » n'est
 *  pas « zero », et l'appelant ne doit pas en tirer un refus. */
function traegerBestand(bewegungen, { artikelId, baustelle, gesamtDraussen, maId, maName }) {
  const id = clean(maId);
  const name = normName(maName || "");
  if (!id && !name) return null;
  const { traeger } = positionsTraeger(bewegungen, { artikelId, baustelle, menge: gesamtDraussen });
  const mein = (traeger || []).filter((t) => (id && clean(t.empfaengerId) === id)
    || (name && (!id || !clean(t.empfaengerId)) && normName(t.name) === name));   // A4 (23.12) : une sortie SANS numéro (nom tapé, ancienne ligne) se reconnaît au nom, comme sur l'écran du Mitarbeiter — sinon sa Rückgabe était refusée « bereits zurückgebucht »
  if (!mein.length) return 0;
  return Math.round(mein.reduce((n, t) => n + (Number(t.menge) || 0), 0) * 100) / 100;
}

async function monatSperrePruefen(datum, was) {
  const m = monatVonBerlin(datum);
  if (!/^\d{4}-\d{2}$/.test(m)) return;
  let geschlossen;
  try { geschlossen = await abschlussRepository.istGeschlossen(m); }
  catch { return; }
  if (geschlossen)
    throw zuFehler(`Monat ${m} ist geschlossen — ${was} nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
}

// ============================================================
//  05.09.2026 · S42 — D'OÙ VIENT LA MARCHANDISE D'UN TRANSFERT.
//
//  Une seule autorité, deux portes. `uebergabeBestaetigen` avait déjà appris
//  (S42, ce matin) qu'un TRANSFERT part d'une Baustelle et non du comptoir :
//  son reliquat ne « revient » pas au Lager, il retourne EN LITIGE sur la
//  Baustelle source. Cette résolution — le champ `vonBaustelle` posé par
//  `transferBuchen`, à défaut la contre-écriture jumelle des transferts déjà
//  en base — vivait en ligne DANS cette porte-là. `fehlschlagVerbuchen`, qui
//  répond à la MÊME question (« où est la marchandise ? ») ne la posait pas.
//  Deux fabricants d'une même réponse divergent toujours : elle est écrite une
//  fois, et les deux portes la LISENT.
//
//  05.09.2026, PASSAGE DE CONFIRMATION — elle a MONTÉ D'UN ÉTAGE. Elle vivait
//  ici, dans le repository, donc l'ÉCRAN ne pouvait pas la lire : les feuilles
//  de confirmation du Fehlschlag et de la correction d'annahme promettaient
//  encore « das Material kehrt ins Lager zurück » sur des portes dont la
//  réponse était devenue « strittig zurück auf A ». `transferQuelle` est
//  désormais dans `logic.js` — l'étage pur que les portes ET les écrans
//  lisent — et cette porte-ci la lit comme avant, mot pour mot.
//
//  Rend "" pour tout ce qui n'est pas un transfert — c'est-à-dire pour une
//  sortie du Lager, dont le reliquat revient bel et bien au Lager (Bloc 21).
// ============================================================

// Audit 23.07 : le re-seed est devenu NON destructif — identite = ID (plus le
// nom) : un article Stammdaten renomme reste tel quel (plus de doublon d'id),
// un article supprime reste supprime (tombstone geloeschteStammdaten).
const STAMMDATEN_SEIT = "2026-01-01T00:00:00.000Z";   // BA-05 · L06 §10 : date du catalogue de base (pas l'heure de la lecture)
const mitStammdaten = (S) => {
  const geloescht = new Set(S.geloeschteStammdaten || []);
  const nachId = new Set((S.inventar || []).map((a) => a.id));
  const nachName = new Set((S.inventar || []).map((a) => normName(a.name)));
  const fehlend = MATERIAL_STAMMDATEN
    .filter((d) => !geloescht.has(d.id) && !nachId.has(d.id) && !nachName.has(normName(d.name)))
    .map((d) => abgeleitet({ ...d, createdAt: d.createdAt || STAMMDATEN_SEIT }));   // BA-05 · L06 §10 : une date STABLE — chaque lecture fabriquait « aujourd'hui »   // R33 : gemerkt, damit eine Schreibung ihn nur mitnimmt, wenn die Geste ihn berührt
  return fehlend.length ? { ...S, inventar: [...(S.inventar || []), ...fehlend] } : S;
};

// ============================================================
//  Backend KV — sidecar state:material
// ============================================================
const kv = {
  async uebersicht() {
    // BUGS-947 · L06 · JOSAN-V2-015 — CETTE PORTE EST DÉCLARÉE `nurLesen`, ET
    // ELLE ÉCRIT : le semis Stammdaten est persisté. `nurLesen` (storage.js:1566)
    // saute LES DEUX enveloppes — la file ET la garde. La garde, c'est voulu et
    // mesuré : `qm` LIT `material` sans l'écrire, et poser `torWache` ici lui
    // rendrait l'écran vide. La FILE, non : hors file, ce semis était un
    // read-modify-write qui se croisait avec les vraies écritures. Mesuré
    // (`uebersicht-ecrit-sans-garde.test.js`) : un `inventarSpeichern` encore
    // en vol, l'écran rendait 23 lignes et le magasin n'en gardait qu'1 — le
    // semis écrit hors file, puis écrasé par la porte qui avait lu avant lui.
    // Le semis entre donc dans la file, et il RELIT DEDANS : la file ne sert à
    // rien si l'on y porte l'instantané d'avant (storage.js:1506).
    // R33 · 27.10.2026 (Koordinator, Sicherheitslücke state:material) — DIE
    // LESUNG SCHREIBT NICHT MEHR. Der Semis der Stammdaten war die einzige
    // Schreibung einer als `nurLesen` erklärten Tür ; deshalb blieb
    // state:material außerhalb der Schreibmatrix (BUGS-947 L15). Er wird jetzt
    // in `norm` ABGELEITET — für diese Lesung UND für jede Schreib-Tür, die
    // das Magasin über `norm` liest. Persistiert wird der Katalog nur noch mit
    // einer ECHTEN Geste, die ihn mitschreibt (Recht, Datei, Verlauf der
    // Tür). Wer liest — qm, Teamleiter, ein Schreiber — sieht dieselbe volle
    // Liste, und das Magasin bleibt unberührt. Der alte Weg (TRAIN 2,
    // 17.10.2026 : Semis in der Datei, nur unter darfSchreiben) entfällt mit
    // ihm : es gibt nichts mehr zu schreiben. Die Messung von BUGS-947 L06
    // (« 23 vs 1 ») kann nicht mehr entstehen, weil diese Tür nicht schreibt.
    //
    //
    //
    //
    //
    //
    //
    //
    //
    //
    //
    //
    const roh = await sGet(MATERIAL_KEY, null); const S = norm(roh);
    if (!ausstandEintrag(MATERIAL_KEY)) gesendetAufraeumen(S.rueckgaben); const neu = { ...S, rueckgaben: mitGesendeten(S.rueckgaben) };   // K1-MATERIAL-FIX : un état garé ne connaît pas ce que la porte étroite a déjà remis — on l'ajoute, sans rien remplacer
    // 01.10.2026 · DÉCISION 38 — APRÈS l'écriture, jamais avant : chaque fiche
    // consommable reçoit le solde de ses Verbrauch confirmés, pour que les
    // écrans qui n'ont que les `bewegungen` comptent « draußen » comme la
    // porte (`verbrauchsart.js#inventarMitVerbrauch`). Le magasin n'en garde
    // rien.
    return { ...neu, inventar: inventarMitVerbrauch(mitLeseStand(neu.inventar), neu.verbrauch), ohneStand: roh == null };   // A4 (23.12) `ohneStand` : nur der Grundkatalog, kein gespeicherter Stand (fehlt er NACH einem Lesefehler, ist das Lager nicht gelesen) · PR-verw-c-01 (11.11, fin du fichier) : l'empreinte de lecture `_fp`, jamais persistée
  },

  /** ============================================================
   *  30.09.2026 · F1, UPDATE 12 — LA CONSOMMATION CONFIRMÉE.
   *  Wortlaut 219, clause 232 (les onze contrôles), clause 254 (le SOLL de
   *  la Checkliste), doctrine B (la file réessaie).
   *
   *  LE FAIT QUE PERSONNE N'ÉCRIVAIT. Le magasin savait sortir et rentrer du
   *  matériel ; il ne savait pas dire qu'il avait SERVI. Sans ce fait, l'IST
   *  de la Checkliste restait vide (son règle ② le dit noir sur blanc) et la
   *  remarque du Leistungsnachweis ne portait que la commande. « Ne jamais
   *  considérer sorti = utilisé » : cette porte est ce qui rend la phrase
   *  applicable.
   *
   *  LES ONZE CONTRÔLES, NOMMÉS :
   *   · LE DROIT, en clair — `darfSchreiben("material", …)`, jamais une
   *     liste de profils recopiée ; la surcharge de la direction passe par
   *     `schreibRechte`, lue À CHAQUE APPEL (un droit retiré s'applique au
   *     geste suivant, pas au prochain rechargement).
   *   · LE MOIS CLOS — un verbrauch porte une date et nourrit un document
   *     remis au client : un mois payé ne se réécrit pas.
   *   · LE DOUBLE CLIC ET L'IDEMPOTENCE — même empreinte d'événement
   *     (`ereignisSchluessel`, bewegung.js), même enregistrement : la porte
   *     REND l'existant au lieu d'en poser un second. C'est plus juste qu'un
   *     refus : la file hors ligne rejoue, et un refus la ferait boucler.
   *   · LA TRACE — `logEreignis` (journal de la maison) ET `audit`
   *     (journal du module) : les deux, jamais l'un OU l'autre.
   *   · LA CLOCHE — seulement quand la porte DÉCIDE quelque chose qui
   *     concerne un autre : une consommation qui s'écarte de la quantité
   *     réservée change ce que le client lira. Sans quantité réservée
   *     transmise, aucun écart n'est affirmé (« nicht gemessen »).
   *   · LE CHEMIN DE RETOUR — `verbrauchZuruecknehmen`, motif obligatoire.
   *
   *  `geplant` EST FACULTATIF ET N'EST JAMAIS DEVINÉ. Le repository ne
   *  connaît pas le Wochenplan ; l'appelant lui passe la quantité réservée
   *  quand il l'a. `null` veut dire « non mesuré », et la porte ne fabrique
   *  alors aucun écart.
   *  ============================================================ */
  async verbrauchBuchen({ artikelId, name, menge, einheit, einheitNr = null,
    schicht, akteur, quelle = null, belegId = null, belegName = null,
    ereignisId = null, notiz = null, geplant = null,
    rolle, schreibRechte } = {}) {
    if (!darfSchreiben("material", clean(rolle), schreibRechte))
      throw new Error(VERBRAUCH_OHNE_RECHT);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = artikelId ? S.inventar.find((a) => a.id === artikelId) : null;
    // 01.10.2026 · DÉCISION 38 (agent D-MATERIAL) — L'IDEMPOTENCE PASSE
    // AVANT LE PLAFOND. Pour un consommable renseigné, le Verbrauch solde ce
    // qui est dehors : après le premier enregistrement de 6 Sh2 sur 8, il
    // n'en reste que 2 dehors, et le REJEU du même événement par la file
    // (doctrine B) se heurtait au plafond — « Mehr verbraucht als
    // ausgegeben » — au lieu de rendre l'enregistrement existant. La file
    // bouclait sur un fait déjà écrit. On cherche donc d'abord l'événement.
    const kandidat = bewegungLesen({
      typ: "verbrauch", artikelId, name: clean(name) || (artikel ? artikel.name : ""),
      menge, einheit: clean(einheit) || (artikel ? artikel.einheit : ""), einheitNr,
      akteur, quelle, schicht, ereignisId,
    });
    const empreinte = ereignisSchluessel(kandidat);
    // DOUBLE CLIC / IDEMPOTENCE — le même événement rend le même
    // enregistrement. Il ne s'écrit pas deux fois, et il ne se refuse pas
    // non plus : la file de la doctrine B rejoue, et un refus la bloquerait.
    const schon = empreinte ? (S.verbrauch || [])
      .filter((v) => v && !v.storniert)
      .map((v) => ({ v, k: ereignisSchluessel(bewegungLesen({ ...v, typ: "verbrauch" })) }))
      .find((x) => x.k && x.k === empreinte) : null;
    if (schon) return { ...schon.v, wiederholterScan: true };
    // Le plafond n'est posé que s'il est MESURABLE : sans article connu, on
    // ne sait pas ce qui est sorti, et un plafond inventé refuserait un fait
    // vrai (n°450 : un inconnu montré comme un fait). Il lit ce qui est
    // ENCORE dehors selon la règle de l'article (décision 38) : pour un
    // consommable, ce qu'un Verbrauch antérieur a déjà soldé n'est plus là
    // pour être consommé une seconde fois.
    // BA-05 · A2 (AUDIT-MAT) : la clé se cherche par `normName` (« T12-C » = « t12-c ») —
    // la casse ne lève plus le plafond « Mehr verbraucht als ausgegeben ». Un chantier
    // SANS AUCUN mouvement reste « non mesuré » (`null`) : l'oracle vt2609 accepte un
    // Verbrauch sans sortie préalable (décision ouverte, remontée à M1/M2).
    const ausgegeben = artikel ? (() => {
      const je = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch }).jeBaustelle;
      const k = Object.keys(je).find((x) => normName(x) === normName(schicht && schicht.baustelle));
      return k ? zahl(je[k]) || 0 : null;
    })() : null;
    const fehler = verbrauchFehler(
      { artikelId, name: clean(name) || (artikel ? artikel.name : ""), menge, schicht, akteur, einheit: kandidat.einheit },   // §17.28 : l'unité de LA LIGNE (celle de l'appel, sinon celle de la fiche) — sans elle le juge lisait « Stück » partout et refusait 12,5 Meter
      { ausgegeben });
    if (fehler) throw new Error(fehler);
    const tag = String((schicht && schicht.tag) || "").slice(0, 10);
    await monatSperrePruefen(tag, "Verbrauch erfassen");

    const ts = new Date().toISOString();
    const neu = {
      id: uid(), ereignisId: clean(ereignisId) || null,
      artikelId: artikelId || null, name: kandidat.name,
      menge: kandidat.menge, einheit: kandidat.einheit, einheitNr: kandidat.einheitNr,
      akteur: clean(akteur) || null, quelle: kandidat.quelle,
      belegId: clean(belegId) || null, belegName: clean(belegName) || null,
      schicht: { sid: clean(schicht && schicht.sid) || null,
        baustelle: clean(schicht && schicht.baustelle) || null, tag: tag || null },
      notiz: clean(notiz) || null, ts, storniert: false,
    };
    const audit = [...S.audit, { id: uid(), aktion: "material_verbrauch_erfasst",
      zielId: neu.id, artikelId: neu.artikelId, artikel: neu.name,
      baustelle: neu.schicht.baustelle, menge: neu.menge, wer: neu.akteur,
      grund: null, ts, vorher: null, nachher: { verbrauch: neu.menge }, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S, verbrauch: [...(S.verbrauch || []), neu], audit });
    await logEreignis({ domaene: "material", aktion: "material_verbrauch_erfasst",
      akteur: neu.akteur || "Material", rolle: rolle || null, ref: neu.id,
      vorher: geplant == null ? null : String(geplant),
      nachher: `${neu.menge} ${neu.einheit || "Stück"}`,
      dateien: neu.belegId ? [neu.belegId] : null,
      details: { artikelId: neu.artikelId, artikel: neu.name, menge: neu.menge,
        einheit: neu.einheit, einheitNr: neu.einheitNr, quelle: neu.quelle,
        sid: neu.schicht.sid, baustelle: neu.schicht.baustelle, tag: neu.schicht.tag,
        geplant, notiz: neu.notiz } });
    // LA CLOCHE — seulement quand la porte TRANCHE un écart. Une quantité
    // réservée absente n'est pas un écart de zéro : c'est « nicht gemessen ».
    // BUGS-947 · S177-7 — UNE QUANTITE ILLISIBLE N'EST PAS UN ECART.
    // Le garde ne demandait que `geplant != null`. Pour `geplant: ""` ou un
    // texte que `zahl` ne sait pas lire, le lecteur rend `null` — qui n'est
    // JAMAIS egal a `neu.menge` : la cloche « Verbrauch weicht vom Plan ab »
    // partait a l'Einsatzleitung pour un ecart qui n'avait pas ete mesure.
    // C'est la phrase que le commentaire juste au-dessus promet deja :
    // « nicht gemessen » n'est pas « ecart de zero ».
    const geplantZahl = zahl(geplant);
    if (geplantZahl != null && geplantZahl !== neu.menge) {
      materialMelden({ id: `mat-verbrauch:${neu.id}`, an: "dispo:einsatzleiter",
        typ: "material_verbrauch_abweichend", prioritaet: "wichtig",
        // Le titre est une phrase allemande NUE, et c'est voulu : le centre
        // des messages la passe lui-même par `tt()` (`NotificationCenter`,
        // `<span>{tt(n.titel)}</span>`). Ses cinq traductions sont dans
        // `src/i18n.auto.js`. Le texte, lui, ne porte que des noms et des
        // nombres — rien à traduire, donc rien à perdre.
        titel: "Verbrauch weicht vom Plan ab",
        text: `${neu.name} · ${neu.menge} ${neu.einheit || ""} / ${geplant} · `
          + `${neu.schicht.baustelle || ""} ${neu.schicht.tag ? berlinDatum(neu.schicht.tag) : ""}`,
        ziel: { view: "material" } });
    }
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** ============================================================
   *  LE CHEMIN DE RETOUR DE LA PORTE CI-DESSUS (clause 232).
   *
   *  Un `verbrauch` retiré ne DISPARAÎT PAS : il est marqué `storniert`, avec
   *  son motif, son auteur et son heure. Le bilan cesse de le compter, la
   *  ligne reste lisible — « annulation … sans effacer un mouvement
   *  constaté ». Effacer la ligne retirerait la preuve en même temps que
   *  l'erreur, et le chiffre serait déjà parti chez le client.
   *
   *  LA CLOCHE PART TOUJOURS ICI, sans condition : le fait retiré a pu
   *  nourrir une Checkliste et une remarque de Leistungsnachweis. Celui qui
   *  les tient doit l'apprendre, même si l'écart est nul.
   *  ============================================================ */
  async verbrauchZuruecknehmen(id, grund, wer, { rolle, schreibRechte } = {}) {
    if (!darfSchreiben("material", clean(rolle), schreibRechte))
      throw new Error(VERBRAUCH_OHNE_RECHT);
    const gFehler = stornoGrundFehler({ grund });
    if (gFehler) throw new Error(gFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = (S.verbrauch || []).find((v) => v && v.id === id);
    if (!alt) throw new Error(VERBRAUCH_UNBEKANNT);
    // IDEMPOTENCE — un second retrait du même fait n'écrit rien et ne ment
    // pas : il rend la ligne telle qu'elle est déjà.
    if (alt.storniert) return alt;
    await monatSperrePruefen(alt.schicht && alt.schicht.tag, "Verbrauch zurücknehmen");
    const ts = new Date().toISOString();
    const neu = { ...alt, storniert: true, stornoGrund: clean(grund),
      stornoVon: clean(wer) || null, stornoTs: ts };
    const audit = [...S.audit, { id: uid(), aktion: "material_verbrauch_zurueckgenommen",
      zielId: alt.id, artikelId: alt.artikelId, artikel: alt.name,
      baustelle: alt.schicht && alt.schicht.baustelle, menge: alt.menge,
      wer: clean(wer) || null, grund: clean(grund), ts,
      vorher: { verbrauch: alt.menge }, nachher: null, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S,
      verbrauch: (S.verbrauch || []).map((v) => (v && v.id === id ? neu : v)), audit });
    await logEreignis({ domaene: "material", aktion: "material_verbrauch_zurueckgenommen",
      akteur: clean(wer) || "Material", rolle: rolle || null, grund: clean(grund),
      vorher: `${alt.menge} ${alt.einheit || "Stück"}`, nachher: "—", ref: alt.id,
      details: { artikelId: alt.artikelId, artikel: alt.name,
        sid: alt.schicht && alt.schicht.sid, baustelle: alt.schicht && alt.schicht.baustelle,
        tag: alt.schicht && alt.schicht.tag } });
    materialMelden({ id: `mat-verbrauch-zurueck:${alt.id}`, an: "dispo:einsatzleiter",
      typ: "material_verbrauch_zurueckgenommen", prioritaet: "wichtig",
      titel: "Bestätigter Verbrauch zurückgenommen",
      text: `${alt.name} · ${alt.menge} ${alt.einheit || ""} · ${clean(grund)}`,
      ziel: { view: "material" } });
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** ============================================================
   *  01.10.2026 · S4 (Wortlaut 268 §5, Wortlaut 274 §9) — « NICHT ERHALTEN ».
   *
   *  LA PORTE QUE LA SAKRA POUSSE depuis sa Mappe. Elle n'écrit PAS un
   *  mouvement : rien n'est sorti du Lager, c'est justement le fait. Elle
   *  inscrit un MANQUE, dans son propre tiroir du même magasin — une seule
   *  clé (`state:material`), un seul repository, une seule garde.
   *
   *  LA GARDE EST CELLE DU MODULE, et elle se tait devant un Mitarbeiter
   *  (`torwache.js` : « mitarbeiter n'est pas un profil »). C'est voulu : la
   *  personne sur la voie doit pouvoir dire ce qu'elle n'a pas reçu, comme
   *  elle dépose déjà son Nachweis et rend son matériel. Un `darfSchreiben`
   *  écrit ici lui refuserait son propre signalement.
   *
   *  DEUX CLICS, UNE SEULE TÂCHE (D1 du Gate Sweep). L'état est RELU juste
   *  avant l'écriture, et un signalement de même clé encore ouvert est RENDU
   *  tel quel, marqué `wiederholt`. Il n'est pas refusé : la file de la
   *  doctrine B rejoue, et un refus la bloquerait.
   *
   *  ELLE NE FERME RIEN. La clôture est un FAIT du magasin — une remise
   *  enregistrée après le signalement (`nichterhalten.js#uebergabeFuer`) —
   *  et jamais un clic. C'est la « condition de clôture vérifiable » du §9.
   *  ============================================================ */
  async nichtErhaltenMelden({ sid = null, weekTag = null, block = null, tag = null,
    datum = null, beginn = null, baustelle = null, artikel = null, artikelId = null,
    menge = null, person = null, eigentum = null, firma = null, wer = null, rolle = null } = {}) {
    const antrag = { sid, weekTag, block, tag, datum, beginn, baustelle,
      artikel, artikelId, menge, person };
    const fehler = nichtErhaltenFehler(antrag);
    if (fehler) throw new Error(fehler);
    const schluessel = nichtErhaltenSchluessel(antrag);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const liste = Array.isArray(S.nichtErhalten) ? S.nichtErhalten : [];
    const schon = liste
      .map(meldungLesen).filter(Boolean)
      .find((m) => m.schluessel === schluessel
        // BUGS-947 · S176-5 — le catalogue voyage avec la question : un
        // `ausgabe` en base ne porte que son `artikelId`, et sans la fiche le
        // juge ne peut pas reconnaitre l'article d'un signalement qui n'a, lui,
        // qu'un nom.
        && meldungStand(m, S.bewegungen, { inventar: S.inventar, now: new Date() }) === NICHT_ERHALTEN_STAND.OFFEN);
    if (schon) return { ...schon, wiederholt: true };
    const ts = new Date().toISOString();
    const neu = meldungLesen({
      id: uid(), schluessel, sid, weekTag, block, tag, datum, beginn, baustelle,
      artikel: clean(artikel), artikelId: clean(artikelId) || null, menge,
      person: clean(person),
      // `null` traverse tel quel : « le Zusatz n'a pas été lu » n'est pas
      // « le Zusatz dit unbekannt », et la file en tire deux phrases.
      eigentum: eigentum == null ? null : eigentum, firma: clean(firma) || null,
      gemeldetAm: ts,
      gemeldetVon: clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null,
      zurueckgezogen: false,
    });
    const audit = [...S.audit, { id: uid(), aktion: "material_nicht_erhalten_gemeldet",
      zielId: neu.id, artikelId: neu.artikelId, artikel: neu.artikel,
      baustelle: neu.baustelle, menge: neu.menge, wer: neu.gemeldetVon, grund: null,
      ts, vorher: null, nachher: { nichtErhalten: neu.artikel }, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S, nichtErhalten: [...liste, neu], audit });
    await logEreignis({ domaene: "material", aktion: "material_nicht_erhalten_gemeldet",
      akteur: neu.gemeldetVon || "Material", rolle: rolle || null, ref: neu.id,
      vorher: null, nachher: neu.artikel,
      details: { schluessel: neu.schluessel, artikelId: neu.artikelId,
        artikel: neu.artikel, sid: neu.sid, baustelle: neu.baustelle, tag: neu.datum,
        person: neu.person, eigentum: neu.eigentum, firma: neu.firma } });
    // LA CLOCHE VA À LA MATERIALVERWALTUNG, parce que c'est elle que la règle
    // `material_nicht_bereit` nomme propriétaire du fait. Le titre est une
    // phrase allemande NUE : le centre des messages la passe lui-même par
    // `tt()`, et ses cinq traductions vivent dans `src/i18n.auto.js`.
    materialMelden({ id: `mat-nicht-erhalten:${neu.schluessel}`, an: "dispo:material",
      typ: "material_nicht_erhalten", prioritaet: "kritisch",
      titel: "Material nicht erhalten",
      text: `${neu.artikel || ""} · ${neu.baustelle || ""} ${neu.datum ? berlinDatum(neu.datum) : ""} · ${neu.person || ""}`,
      ziel: { view: "material" } });
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** LE CHEMIN DE RETOUR (clause 232). Un signalement posé par erreur se
   *  RETIRE avec son motif ; il ne s'efface pas. La ligne reste lisible, et
   *  la file cesse de produire le fait au tour suivant. */
  async nichtErhaltenZuruecknehmen(id, grund, wer = null, { rolle = null, nurOffen = false } = {}) {
    if (!clean(grund)) throw new Error(NICHT_ERHALTEN_FEHLER.OHNE_GRUND);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const liste = Array.isArray(S.nichtErhalten) ? S.nichtErhalten : [];
    // BUGS-947 · S178-1 — ON NE RETIRE PAS UN SIGNALEMENT DEJA RETIRE A LA
    // PLACE DU VIVANT.
    //
    // La recherche acceptait l'id OU la cle. Or `nichtErhaltenMelden` autorise
    // un NOUVEAU signalement de meme cle des que l'ancien est retire : la
    // liste en porte donc plusieurs. Une recherche par cle tombait sur le
    // PREMIER — le retire —, sortait tout de suite par l'idempotence, et
    // laissait le signalement OUVERT intact. L'ecran disait « retire », la
    // file continuait de produire le fait.
    //
    // L'ID tranche d'abord, parce qu'il designe UNE ligne. Si l'appelant a
    // donne une cle, on prend celle qui est encore VIVANTE, et seulement a
    // defaut la derniere retiree — pour que l'idempotence garde son sens.
    const alt = liste.find((m) => m && m.id === id)
      || liste.find((m) => m && m.schluessel === id && m.zurueckgezogen !== true)
      || [...liste].reverse().find((m) => m && m.schluessel === id);
    if (!alt) throw new Error("Meldung nicht gefunden");
    // IDEMPOTENCE — un second retrait n'écrit rien et ne ment pas : il rend la
    // ligne telle qu'elle est déjà.
    if (alt.zurueckgezogen === true) return meldungLesen(alt); if (nurOffen && meldungStand(alt, S.bewegungen, { inventar: S.inventar, now: new Date() }) !== NICHT_ERHALTEN_STAND.OFFEN) throw new Error(NICHT_ERHALTEN_FEHLER.SCHON_DA);   // MA-3 24.12 : le Mitarbeiter ne reprend que ce que le Lager n'a pas encore remis
    const ts = new Date().toISOString();
    const mich = clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null;
    const neu = meldungLesen({ ...alt, zurueckgezogen: true,
      zurueckGrund: clean(grund), zurueckAm: ts, zurueckVon: mich });
    const audit = [...S.audit, { id: uid(), aktion: "material_nicht_erhalten_zurueckgezogen",
      zielId: neu.id, artikelId: neu.artikelId, artikel: neu.artikel,
      baustelle: neu.baustelle, menge: neu.menge, wer: mich, grund: clean(grund),
      ts, vorher: { nichtErhalten: neu.artikel }, nachher: null, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S,
      nichtErhalten: liste.map((m) => (m && m.id === alt.id ? neu : m)), audit });
    await logEreignis({ domaene: "material", aktion: "material_nicht_erhalten_zurueckgezogen",
      akteur: mich || "Material", rolle: rolle || null, ref: neu.id, grund: clean(grund),
      vorher: neu.artikel, nachher: null,
      details: { schluessel: neu.schluessel, artikelId: neu.artikelId,
        artikel: neu.artikel, sid: neu.sid, baustelle: neu.baustelle, tag: neu.datum,
        person: neu.person } });
    materialMelden({ id: `mat-nicht-erhalten-zurueck:${neu.schluessel}`, an: "dispo:material",
      typ: "material_nicht_erhalten_zurueckgezogen", prioritaet: "wichtig",
      titel: "Meldung „Material nicht erhalten“ zurückgezogen",
      text: `${neu.artikel || ""} · ${neu.baustelle || ""} · ${clean(grund)}`,
      ziel: { view: "material" } });
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** ============================================================
   *  01.10.2026 · DÉCISION 38 (agent D-MATERIAL) — LA COLONNE DU CATALOGUE.
   *
   *  « Un Verbrauch solde-t-il le matériel dehors ? Par article, et le défaut
   *  est NON. » Cette porte écrit la SEULE donnée qui en décide :
   *  `verbrauchsart` sur la fiche, "verbrauchbar" ou "dauerhaft", ou vide
   *  (« nicht angegeben », qui compte comme durable). La règle elle-même vit
   *  dans `verbrauchsart.js` ; `artikelStand` la lit.
   *
   *  UNE SEULE PORTE ÉCRIT CETTE DONNÉE. `inventarSpeichern` la conserve
   *  (`{ ...alt, ...felder }`) sans la réécrire, et `inventarFeld` ne la
   *  connaît pas : deux portes sur la même donnée divergent au premier
   *  correctif (n°158).
   *
   *  LES CONTRÔLES, NOMMÉS :
   *   · LE DROIT — `darfSchreiben("material", …)`, surcharge comprise ;
   *   · LE MOTIF — obligatoire dès que le changement DÉPLACE DU STOCK, c'est-
   *     à-dire quand l'article porte un Verbrauch confirmé : le nombre
   *     « draußen » de chantiers réels change alors d'un coup, et celui qui le
   *     fait dit pourquoi. Sur un article sans Verbrauch, rien ne bouge, et
   *     exiger un motif refuserait un geste juste ;
   *   · L'IDEMPOTENCE — la même valeur ne réécrit rien et rend la fiche ;
   *   · LA TRACE — `logEreignis` ET `audit`, avec ce que le stock devient ;
   *   · LE CHEMIN DE RETOUR — cette même porte, vers l'autre valeur ou vers
   *     le vide. Le prix de retour de la décision est « une colonne du
   *     catalogue » : la remettre suffit, puisque rien n'est écrit ailleurs.
   *  Pas de mois clos : la fiche ne porte pas de date et ne nourrit aucun
   *  document payé ; les Verbrauch, eux, gardent leur propre verrou.
   *  ============================================================ */
  async verbrauchsartSetzen(id, verbrauchsart, { wer = null, grund = null, rolle, schreibRechte } = {}) {
    if (!darfSchreiben("material", clean(rolle), schreibRechte))
      throw new Error(VERBRAUCHSART_OHNE_RECHT);
    const fehler = verbrauchsartFehler(verbrauchsart);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.inventar.find((a) => a && a.id === id);
    if (!alt) throw new Error("Artikel nicht gefunden");
    const vorher = verbrauchsartVon(alt);
    const nachher = verbrauchsartNorm(verbrauchsart);
    if (vorher === nachher) return alt;
    const standVorher = artikelStand(alt, S.bewegungen, { verbrauch: S.verbrauch });
    const neu = { ...alt, verbrauchsart: nachher };
    const standNachher = artikelStand(neu, S.bewegungen, { verbrauch: S.verbrauch });
    const bewegt = standVorher.draussen !== standNachher.draussen
      || standVorher.bestand !== standNachher.bestand;
    if (bewegt && !clean(grund)) throw new Error(VERBRAUCHSART_OHNE_GRUND);
    // QUI AGIT A UN NOM. Le nom passé par l'hôte, sinon la personne de la
    // session (`verlaufAkteur().name`) — jamais son rôle, jamais un libellé
    // de module : sans personne, la porte refuse en nommant la sortie.
    const mich = akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null;
    if (!mich) throw new Error(VERBRAUCHSART_OHNE_NAME);
    const ts = new Date().toISOString();
    const wort = (a) => (a == null ? "nicht angegeben" : a);
    const audit = [...S.audit, { id: uid(), aktion: "material_verbrauchsart_gesetzt",
      zielId: id, artikelId: id, artikel: alt.name, baustelle: null, menge: null,
      wer: mich, grund: clean(grund) || null, ts,
      vorher: { verbrauchsart: vorher, draussen: standVorher.draussen },
      nachher: { verbrauchsart: nachher, draussen: standNachher.draussen },
      daten: { verbrauchsart: nachher } }];
    await sSet(MATERIAL_KEY, { ...S,
      inventar: S.inventar.map((a) => (a && a.id === id ? neu : a)), audit });
    await logEreignis({ domaene: "material", aktion: "material_verbrauchsart_gesetzt",
      akteur: mich, rolle: rolle || null, ref: id, grund: clean(grund) || null,
      vorher: `Verbrauchsart: ${wort(vorher)} · draußen ${standVorher.draussen}`,
      nachher: `Verbrauchsart: ${wort(nachher)} · draußen ${standNachher.draussen}`,
      details: { name: alt.name, verbrauchsart: nachher, vorher,
        draussenVorher: standVorher.draussen, draussenNachher: standNachher.draussen,
        ausgebucht: standNachher.verbrauchAusgebucht } });
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** Ajout / édition d'un article d'inventaire (validation logic.js).
   *
   *  BUGS-947 · S178-2 — CETTE PORTE ECRIT `bestand` ET `preis`, DONC DE
   *  L'ARGENT, ET ELLE NE DEMANDAIT AUCUN DROIT.
   *
   *  `verbrauchsartSetzen` et `bewegungMengeKorrigieren`, qui touchent la meme
   *  fiche, exigent tous deux `materialRechtFehler`. Celle-ci — la plus large,
   *  puisqu'elle cree et reecrit l'article entier — ne demandait rien. Seul
   *  l'ecran limitait qui peut ouvrir le formulaire, et un ecran n'est pas une
   *  porte : c'est la lecon de tout ce module.
   *
   *  OU LE ROLE VOYAGE, ET POURQUOI LA : DANS L'OBJET DE L'ARTICLE, pas en
   *  deuxieme argument. Les deux relais de cette porte transmettent l'objet
   *  SANS LE RECONSTRUIRE (`hooks.js#inventarSpeichern`, et la facade `kv.`
   *  en bas de ce fichier) : ce que l'objet porte arrive donc toujours ici.
   *  Un deuxieme argument, lui, dependrait de deux relais qui le forwardent
   *  tous les deux pour toujours — et c'est exactement le piege que ce lot a
   *  rencontre deux fois (la facade `kv.` laissait tomber le 4e argument
   *  d'`ausgabeStornieren`, si bien que la garde refusait TOUT LE MONDE).
   *  Un canal qu'un relais peut perdre n'est pas un canal : c'est une garde
   *  qui s'eteint en silence.
   *
   *  Le deuxieme argument reste LU malgre tout, en repli. Non par gout du
   *  double chemin, mais parce que l'ignorer serait pire : un appelant qui y
   *  mettrait son role se croirait garde et passerait sans l'etre. Entre deux
   *  facons de dire la meme chose et une facon d'etre ignore sans le savoir,
   *  le choix n'est pas douteux.
   *
   *  CE QUI N'EST PAS ECRIT DANS L'ARTICLE : les deux champs servent a la
   *  garde et ne sont pas persistes — `felder`, juste en dessous, est une
   *  LISTE BLANCHE et il n'y a aucun `...artikel`.
   *
   *  LE ROLE EST Pflicht. Il l'est depuis que les 124 appels du depot en
   *  portent un : 99 dans le perimetre et le perimetre etendu, puis les 25
   *  derniers, dans 11 fichiers que la coordination a joints au perimetre.
   *  Un appelant qui n'envoie AUCUN role est donc refuse, et c'est le sens de
   *  la garde : on n'ecrit pas le `bestand` et le `preis` d'un article sans
   *  dire qui on est. L'absence de role n'est pas une dispense.
   *
   *  CE QUE CETTE PORTE DEMANDE DESORMAIS A L'ECRAN, et il faut le savoir en
   *  lisant cette branche seule : `src/legacy/App.jsx` doit passer
   *  `rolle: drole || ""`. C'est le lot L01 qui le pose (commit c9f21c733 sur
   *  sa branche), et ce n'est PAS encore sur cette branche-ci, qui ne touche
   *  pas App.jsx. Donc : cette branche fusionnee AVANT celle de L01
   *  refuserait l'enregistrement d'un article en production. L'ordre de
   *  fusion n'est pas indifferent, il est ecrit au rapport. */
  async inventarSpeichern(artikel, opt = {}) {
    const _a = artikel || {};
    const _o = opt || {};
    const rolle = _a.rolle !== undefined ? _a.rolle : _o.rolle;
    const schreibRechte = _a.schreibRechte !== undefined ? _a.schreibRechte : _o.schreibRechte;
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const fehler = inventarArtikelFehler(artikel);
    if (fehler) throw new Error(fehler);
    const bestandFehler = bestandStrengFehler(artikel.bestand, { einheit: artikel.einheit, alt: (artikel.id && S.inventar.find((a) => a.id === artikel.id)) || null, S }); if (bestandFehler) throw new Error(bestandFehler);   // P064-07/08 (interrupteur material:bestand_streng, AUS) : bestandStreng.js
    const felder = {
      name: clean(artikel.name),
      kategorie: artikel.kategorie || "sonstiges",
      gruppe: clean(artikel.gruppe) || matKategorieGruppe(artikel.kategorie),
      einheit: clean(artikel.einheit) || "Stück",
      bestand: zahl(artikel.bestand) ?? 0,
      mindest: zahl(artikel.mindest),
      preis: zahl(artikel.preis) ?? 0,
      standort: clean(artikel.standort) || null,
      notiz: clean(artikel.notiz) || null,
      // 23.07 : 2e Lager (buero) + nombre d'Einzel-QR choisi par article.
      lager: artikel.lager === "buero" ? "buero" : (artikel.lager === "baustelle" ? "baustelle" : null),
      qrAnzahl: zahl(artikel.qrAnzahl),
    };
    const alt = artikel.id && S.inventar.find((a) => a.id === artikel.id); if (artikel.id && !alt && artikel.createdAt) throw new Error("Artikel wurde inzwischen gelöscht — bitte neu laden");   // P094-04 : une fiche LUE au magasin (createdAt) dont l'article a été supprimé entre-temps ne le recrée pas en silence
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE
    // ENVOI N'EST PAS DEUX ARTICLES. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux envois du meme article posaient 2 articles et un Bestand de 20 pour 10 pieces reelles — et c'est sur l'inventaire qu'on decide d'acheter.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` l.334 et
    // `berichtSpeichern` l.1152) : une clef deja vue rend l'ecriture deja
    // faite, sans erreur rendue a l'appelant et sans second effet.
    const clientRequestId = !artikel.id ? (clean(artikel.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.inventar.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf; if (alt && artikel._fp && artikel.qrNeu !== true && artikelLeseStandPruefen(alt, artikel._fp, felder) === "gleich") return alt;   /* PR-verw-c-01 / P024-05 (11.11, fin du fichier) : une fiche périmée est refusée */ if (alt && artikel.qrNeu === true) return qrNeuErzeugen(alt, artikel, S, rolle);   // K4-QR-NEU (fin du fichier)
    if (alt) materialFassungPruefen(alt, artikel); const neu = alt ? { ...alt, ...felder, ...materialFassungWeiter(alt) } : { id: artikelIdMitEindeutigemCode(artikel, S.inventar, !!(_o.altbestand || _a.altbestand)), ...felder, clientRequestId, createdAt: new Date().toISOString() };   // r35 M1 : le code de l'étiquette est unique (fin du fichier)
    await sSet(MATERIAL_KEY, {
      ...S, ...(alt ? preisEinfrieren(S, alt, neu.preis) : {}),   // AUDIT-KOSTEN K05 (fin du fichier)
      inventar: alt ? S.inventar.map((a) => (a.id === neu.id ? neu : a)) : [...S.inventar, neu],
    });
    // 05.09.2026 · KONF2 · S43 — LA DERNIÈRE PORTE QUI JUGEAIT SUR LE
    // PATRIMOINE. Les deux portes de mouvement lisent le DISPONIBLE depuis ce
    // matin (l.372, l.1555) ; le formulaire d'article, lui, comparait encore
    // `bestand` au seuil. Conséquence chiffrée : 12 au patrimoine, 8 dehors,
    // seuil relevé à 6 ⇒ disponible 4 < 6, la table s'allume en rouge et la
    // cloche reste muette. Une seule autorité pour un seul nombre —
    // `artikelStand().imLager`, celle du module.
    meldeNiedrigenBestand({ ...neu, bestand: artikelStand(neu, S.bewegungen, { verbrauch: S.verbrauch }).imLager });
    // n°158 : le module traçait ses MOUVEMENTS et pas ses STAMMDATEN — créer
    // ou modifier un article change le patrimoine compté ; c'est un acte.
    await logEreignis({ domaene: "material",
      aktion: alt ? "artikel_geaendert" : "artikel_angelegt", ref: neu.id,
      vorher: alt ? `${alt.name} · ${alt.bestand}` : null,
      nachher: `${neu.name} · ${neu.bestand}`,
      details: { name: neu.name, kategorie: neu.kategorie, bestand: neu.bestand, preis: neu.preis } });
    return neu;
  },

  /** Édition rapide d'un seul champ (Bestand/Mindest/Preis) depuis la table. */
  async inventarFeld(id, feld, wert, { rolle, schreibRechte, ohneEinfrieren = false } = {}) { if (inventarFeldRechtAn()) { const rf = materialRechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf); } // BA-05 · material_inventarfeld_recht (AUS) — docs/schalter/material-inventarfeld-recht.md
    if (!["bestand", "mindest", "preis"].includes(feld)) throw new Error("Unbekanntes Feld");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.inventar.find((a) => a.id === id);
    if (!alt) throw new Error("Artikel nicht gefunden");
    // « La porte discrète de la table écrit NaN » (02.09.2026, agents) : deux
    // portes écrivent le même nombre, et la discrète ne connaissait pas la règle
    // du formulaire — elle avait sa propre comparaison (`wertNum < 0`), que NaN
    // passait toujours. C'est la leçon du n°158 sur CETTE porte, appliquée cette
    // fois au contenu : le juge du formulaire (`inventarZahlFehler`) tranche ici
    // aussi, et il nomme le champ — plus de « Wert » anonyme.
    const fehler = inventarZahlFehler(feld, wert) || (feld === "bestand" ? bestandStrengFehler(wert, { alt, S }) : null);   // P064-07/08 : la porte discrète juge comme le formulaire (interrupteur AUS)
    if (fehler) throw new Error(fehler);
    const wertNum = feld === "mindest" ? zahl(wert) : (zahl(wert) ?? 0);
    const neu = { ...alt, [feld]: wertNum, ...materialFassungWeiter(alt) };   // PR-verw-c-01 : l'édition rapide avance aussi la version (fin du fichier)
    await sSet(MATERIAL_KEY, { ...S, ...(feld === "preis" && !ohneEinfrieren ? preisEinfrieren(S, alt, neu.preis) : {}), inventar: S.inventar.map((a) => (a.id === id ? neu : a)) });   // AUDIT-KOSTEN K05 (fin du fichier)
    // S43 (KONF2) : la porte discrète juge le MÊME nombre que le formulaire et
    // que les deux portes de mouvement — le disponible, jamais le patrimoine.
    // C'est ici que se règle le Mindestbestand : la relever est justement le
    // geste par lequel le fait « sous le seuil » naît sans aucun mouvement.
    meldeNiedrigenBestand({ ...neu, bestand: artikelStand(neu, S.bewegungen, { verbrauch: S.verbrauch }).imLager });
    // n°158 : l'édition rapide depuis la table écrit la MÊME donnée que le
    // formulaire — elle laisse donc la même trace, sinon la porte discrète
    // devient la porte sans témoin.
    await logEreignis({ domaene: "material", aktion: "artikel_geaendert", ref: id,
      vorher: `${feld}: ${alt[feld] == null ? "—" : alt[feld]}`,
      nachher: `${feld}: ${wertNum == null ? "—" : wertNum}`,
      details: { name: alt.name, feld } });
    return neu;
  },

  async inventarLoeschen(id, grund, wer) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    // On retire aussi les bewegungen de l'article (pas d'orphelin dans le suivi).
    // Tombstone : un article Stammdaten supprime ne doit PLUS etre re-seede.
    const alt = S.inventar.find((a) => a.id === id);
    // 17.09.2026 (Gate Sweep ⑦) — UN ARTICLE DEJA PARTI NE PART PAS DEUX
    // FOIS : le second clic reecrivait le magasin et posait une seconde
    // pierre tombale pour un article que plus rien ne nomme.
    if (!alt && !(S.bewegungen || []).some((b) => b.artikelId === id)) return { id };
    // 17.09.2026 (Gate Sweep ⑤) — ET IL DIT POURQUOI. Ce geste n'emporte pas
    // que la fiche : les mouvements de l'article et ses Rueckgaben partent
    // avec lui (la cascade ci-dessous), et une pierre tombale interdit au
    // prochain demarrage de le recreer. L'ecran nomme deja tout ce qui
    // disparait ; il manquait le mot qui dit POURQUOI on l'a voulu.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht");
    // BUGS-947 · R1-14 — UN MOIS CLOS NE SE REECRIT PAS PAR UNE SUPPRESSION.
    //
    // Cette cascade emporte TOUS les mouvements de l'article et toutes ses
    // Rueckgaben. Les mouvements portent de l'argent : les retirer change la
    // valeur du stock et les chiffres d'un mois DEJA PAYE, et la porte le
    // faisait sans un mot — du materiel et des couts disparaissaient d'un
    // bilan clos. Les autres portes de correction de ce fichier demandent
    // toutes `monatSperrePruefen` ; celle-ci, la plus large, ne le demandait
    // pas. Elle le demande pour CHAQUE mois touche, et elle REFUSE : une
    // suppression qui touche un mois clos ne se fait pas en silence.
    const betroffen = [...new Set([
      ...(S.bewegungen || []).filter((b) => b && b.artikelId === id)
        .map((b) => monatVonBerlin(b.ts)),
      ...(S.rueckgaben || []).filter((r) => r && r.artikelId === id)
        .map((r) => monatVonBerlin(r.ts)),
    ].filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort();
    for (const m of betroffen) await monatSperrePruefen(m, "Artikel löschen");
    const tomb = (alt && alt.stammdatum) || String(id).startsWith("std-")
      ? [...(S.geloeschteStammdaten || []), id] : (S.geloeschteStammdaten || []);
    const mit = S.bewegungen.filter((b) => b.artikelId === id).length;
    await sSet(MATERIAL_KEY, {
      ...S, ...korbArtikel(S, id, alt, tomb !== S.geloeschteStammdaten && tomb.length > (S.geloeschteStammdaten || []).length, wer, grund),   // material:papierkorb_1224
      geloeschteStammdaten: tomb,
      inventar: S.inventar.filter((a) => a.id !== id),
      bewegungen: S.bewegungen.filter((b) => b.artikelId !== id),
      rueckgaben: S.rueckgaben.filter((r) => r.artikelId !== id),
    });
    // n°158 : cette suppression emporte AUSSI les mouvements de l'article —
    // la trace dit donc combien d'écritures partent avec lui.
    await logEreignis({ domaene: "material", aktion: "artikel_geloescht", ref: id,
      akteur: clean(wer) || null, grund: clean(grund),
      vorher: alt ? `${alt.name} · ${alt.bestand}` : null, nachher: null,
      details: { name: alt ? alt.name : null, bewegungen: mit } });
    return { id };
  },

  /** Enregistre une BEWEGUNG de suivi : ausgabe (Lager → Baustelle) ou
   *  rueckgabe (Baustelle → Lager). menge > 0 ; baustelle obligatoire pour une
   *  ausgabe. Retourne la bewegung créée. */
  async bewegungBuchen({ artikelId, typ, baustelle, menge, wer, empfaenger, empfaengerId, einheitNr, fotoId, fotoName, uebergabeArt, zustand, notiz, gueltigeBaustellen, empfaengerGeplant = null, abweichungGrund, geplantFuer = null, clientRequestId = null, uebergabe = null, ablageOrt = null }) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    // 06.11.2026 · AUDIT-KOSTEN K12 — LA CLEF D'ENVOI, comme Kraftstoff, Unterkunft et Fuhrpark.
    // La seule garde était « même ligne que la DERNIÈRE, moins de 10 s » : un envoi rejoué
    // après 10 s (réseau lent, renvoi après une erreur alors que la 1re écriture était passée)
    // posait une 2e sortie — stock et coût du chantier doublés. Le même clientRequestId rend
    // la bewegung déjà posée, AVANT toute garde (le stock a déjà baissé : le rejeu ne doit pas
    // se faire refuser « nicht im Lager »).
    const ruf = clean(clientRequestId) || null;
    const schon = ruf ? S.bewegungen.find((b) => b && b.clientRequestId === ruf) : null;
    if (schon) return schon;
    const artikel = S.inventar.find((a) => a.id === artikelId);
    if (!artikel) throw new Error("Artikel nicht gefunden");
    if (typ !== "ausgabe" && typ !== "rueckgabe") throw new Error("Unbekannte Bewegung"); const { ueb, ort, fehler: uebFehler } = uebergabePruefen({ typ, uebergabe, ablageOrt, fotoId }); if (uebFehler) throw new Error(uebFehler);   // HOTFIX ausgabe-art (Inhaber 13.11.) : persönlich = direkt ; abgelegt = depot + Ablageort + Foto (Pflicht) ; ohne Feld : die Zeile von heute
    const unit = einheitZahl(einheitNr);
    const m = unit ? 1 : zahl(menge);
    if (!(m > 0)) throw new Error("Menge muss größer 0 sein"); if (typ === "ausgabe") { const f = stueckGanzFehler(artikel, m); if (f) throw new Error(f); }   // §17.22 + P034-02 : une pièce sort entière ; la Rückgabe est jugée plus bas par rueckgabeFehler (le juge de l'écran, qui laisse rentrer le reste d'une ancienne demi-pièce — verdict A …2zfy)
    if (typ === "ausgabe" && !clean(baustelle)) throw new Error("Baustelle für die Ausgabe wählen");
    if (typ === "ausgabe" && Array.isArray(gueltigeBaustellen)
      && !gueltigeBaustellen.some((b)=>normName(b)===normName(baustelle)))
      throw new Error("Diese Baustelle existiert nicht mehr in der Einsatzplanung");
    // Cahier §8 « Wahl des Empfängers » : la personne à qui le matériel est remis
    // doit NORMALEMENT être planifiée sur la Baustelle de destination ; un autre
    // nom reste possible mais exige un Grund. La règle vivait dans `transferBuchen`
    // seul — donc sur le chemin RARE. Le chemin fréquent (scan QR → remise) ne
    // demandait rien, et son destinataire était même « optional » à l'écran.
    // Sans destinataire, `rueckgabeFaelligNotifikationen` n'a personne à relancer :
    // le matériel sortait sans responsable et le rappel de retour tombait dans le vide.
    if (typ === "ausgabe") {
      if (!clean(empfaenger)) throw new Error("Empfänger ist Pflicht — wer nimmt das Material entgegen?");
      if (empfaengerGeplant === false && !clean(abweichungGrund))
        throw new Error("Empfänger ist auf dieser Baustelle nicht eingeplant — ein Grund ist Pflicht");
    }
    const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
    if (typ === "ausgabe" && m > stand.imLager) throw new Error("Diese Menge ist nicht im Lager verfügbar");
    if (typ === "rueckgabe") {
      // n°394 : le plafond (ce qui est dehors ici, moins ce qu'une Rückgabe déjà
      // soumise à la Prüfung réserve — un retour direct ne doit pas la doubler)
      // vivait ICI SEULEMENT. Il est désormais pur, et l'écran du comptoir juge
      // avec le MÊME mot avant le clic (logic.js, comme `einheitFehler`).
      const plafond = rueckgabeFehler({ artikel, baustelle, menge: m }, S.bewegungen, S.rueckgaben, { verbrauch: S.verbrauch });   // BA-05 · A1 (AUDIT-MAT) : 8 sortis, 6 consommés — un retour de 8 ressuscitait 6 pièces
      if (plafond) throw new Error(plafond);
    }
    // Le même juge que l'écran (einheitFehler) — sinon les deux divergent le
    // jour où l'un des deux change.
    // « Le juge de l'écran ignore le plafond du comptoir » (02.09.2026,
    // agents) : le plafond du numéro d'unité (`unit > bestand`) vivait ICI
    // SEULEMENT, comme celui de la Rückgabe avant le n°394. Il est passé au
    // juge pur, à qui l'on donne donc l'ARTICLE : un SEUL juge sert les deux
    // bouts, et l'écran refuse maintenant AVANT le formulaire.
    const einheitProblem = einheitFehler({ artikel, artikelId, einheitNr: unit, typ, baustelle }, S.bewegungen); // 27.10.2026 · audit n°8 ① — une unité rentre depuis SON chantier
    if (einheitProblem) throw new Error(einheitProblem);
    // Bloc 19 : « protégé contre les doubles scans » — la MÊME écriture
    // (artikel, typ, Baustelle, Menge, Empfänger) dans les 10 secondes est
    // un double appui/scan, pas une deuxième sortie : refusée nommément.
    // 04.09.2026 — la date de PLANIFICATION : jour ISO, jamais rétroactive,
    // et réservée à l'Ausgabe (planifier un retour n'a pas de sens : un
    // retour se constate).
    let geplant = null;
    if (clean(geplantFuer)) {
      const g = String(geplantFuer).slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) throw new Error("Geplantes Datum ist ungültig (JJJJ-MM-TT)");
      if (typ !== "ausgabe") throw new Error("Nur eine Ausgabe lässt sich im Voraus planen");
      // BUGS-947 · S178-4 et S178-5 — « AUJOURD'HUI » NE SE DEMANDE PAS A UTC.
      // `toISOString().slice(0,10)` rend le jour UTC : entre 00:00 et 01:00
      // (ou 02:00 l'ete) a Berlin, c'est encore la VEILLE, et la porte
      // acceptait donc une date deja passee. C'est l'etalon n°252 du depot, et
      // `berlinTag` en est l'autorite.
      if (g < berlinTag(new Date()))
        throw new Error("Ein geplantes Datum liegt nicht in der Vergangenheit");
      geplant = g;
    }
    const eben = S.bewegungen[S.bewegungen.length - 1];
    if (eben && eben.artikelId === artikelId && eben.typ === typ
      && normName(eben.baustelle) === normName(baustelle)
      && Number(eben.menge) === m && Number(eben.einheitNr || 0) === (unit || 0)
      && clean(eben.empfaenger || "") === (typ === "ausgabe" ? clean(empfaenger || "") : "") && (clean(eben.zustand) || "einsatzbereit") === (clean(zustand) || "einsatzbereit") // 30.10.2026 · K1-MATERIAL — 1 ok + 1 defekt zurück sind ZWEI Buchungen, kein Doppel-Scan
      && Date.now() - new Date(eben.ts).getTime() < 10000)
      throw new Error("Doppelter Scan erkannt — diese Buchung wurde eben schon erfasst");
    const neu = {
      id: uid(), artikelId, typ, menge: m,
      baustelle: clean(baustelle) || null, wer: clean(wer) || null,
      // empfaenger : à QUI le matériel est remis (pour le relancer en cas de non-retour).
      empfaenger: typ === "ausgabe" ? (clean(empfaenger) || null) : null,
      empfaengerId: typ === "ausgabe" ? (clean(empfaengerId) || null) : null,
      // Tracé comme pour le transfert : on saura plus tard POURQUOI le matériel
      // est parti avec quelqu'un qui n'était pas prévu sur ce chantier.
      empfaengerGeplant: typ === "ausgabe" ? empfaengerGeplant : null,
      abweichungGrund: typ === "ausgabe" ? (clean(abweichungGrund) || null) : null,
      einheitNr: unit, fotoId: fotoId || null, fotoName: clean(fotoName) || null,
      // 04.09.2026, constructeur B — L'AUSGABE PRÉVUE POUR PLUS TARD.
      // Le Lager prépare le matériel d'un chantier qui commence lundi : la
      // pièce existe DÈS AUJOURD'HUI (elle réserve le stock, elle nomme son
      // destinataire), mais l'écran doit pouvoir la distinguer de ce qui est
      // déjà parti. Une seule date, jamais dans le passé — une « planification »
      // rétroactive serait une écriture antidatée, pas un plan.
      geplantFuer: geplant,
      uebergabeArt: ueb === "abgelegt" ? "depot" : ueb === "persoenlich" ? "direkt" : (clean(uebergabeArt) || "direkt"), ...(ueb ? { uebergabe: ueb } : {}), ...(ueb === "abgelegt" ? { ablageOrt: ort } : {}),   // HOTFIX ausgabe-art
      zustand: clean(zustand) || "einsatzbereit", notiz: clean(notiz) || null,
      ts: new Date().toISOString(), ...(ruf ? { clientRequestId: ruf } : {}),   // K12
    };
    const audit = [...S.audit, {
      id: uid(), aktion: typ === "rueckgabe" ? "rueckgabe_gebucht" : "ausgabe_gebucht",
      zielId: neu.id, artikelId, baustelle: neu.baustelle, menge: m,
      wer: neu.wer, empfaenger: neu.empfaenger, zustand: neu.zustand,
      notiz: neu.notiz, fotoId: neu.fotoId, fotoName: neu.fotoName,
      ts: neu.ts, daten: { ...neu },
    }];
    await sSet(MATERIAL_KEY, { ...S, bewegungen: [...S.bewegungen, neu], audit });
    // 11.09.2026 — « TOUT doit être documentable ». La sortie et le retour de
    // matériel sont les deux écritures les plus FRÉQUENTES de la maison, et
    // les seules qui ne laissaient rien au journal universel : elles
    // n'existaient que dans l'`audit` interne du module, que seul l'écran
    // Material-QR sait lire. La documentation d'une Abteilung — et l'écran
    // Verlauf, et le Baustellen-Postfach — les cherchaient là où toutes les
    // autres se trouvent, et ne voyaient rien. Deux codes, parce que ce sont
    // deux faits : une pièce qui SORT, une pièce qui RENTRE.
    await logEreignis({ domaene: "material",
      aktion: typ === "rueckgabe" ? "rueckgabe_gebucht" : "ausgabe_gebucht",
      akteur: neu.wer, ref: neu.id,
      nachher: `${artikel.name} · ${m} ${artikel.einheit || "Stück"}`,
      grund: neu.abweichungGrund || null,
      dateien: neu.fotoId ? [neu.fotoId] : null,
      details: { typ, artikel: artikel.name, artikelId, menge: m, einheitNr: unit,
        baustelle: neu.baustelle, empfaenger: neu.empfaenger, empfaengerId: neu.empfaengerId,
        uebergabeArt: neu.uebergabeArt, zustand: neu.zustand, ...(neu.uebergabe ? { uebergabe: neu.uebergabe } : {}), ...(neu.ablageOrt ? { ablageOrt: neu.ablageOrt } : {}),
        geplantFuer: neu.geplantFuer, notiz: neu.notiz } });
    if (typ === "ausgabe" && neu.empfaengerId)
      materialMelden(materialAusgegebenNotif(neu.empfaengerId, {
        artikel: artikel.name, artikelId, menge: `${m} ${artikel.einheit || "Stück"}`, baustelle: neu.baustelle,
      }));
    if (typ === "ausgabe" && clean(neu.empfaenger)
      && clean(neu.empfaenger).toLowerCase() === clean(neu.wer).toLowerCase())
      materialMelden(materialMitgenommenNotif({ artikel: artikel.name, menge: `${m} ${artikel.einheit || "Stück"}`,
        baustelle: neu.baustelle, maName: neu.wer, zustand: neu.zustand }));
    if (typ === "rueckgabe") {
      // 27.10.2026 · audit n°14 — la cloche va aux porteurs que CE retour décharge (rejeu n°295/296), plus au dernier servi.
      for (const t of entlasteteTraeger([...S.bewegungen, neu], neu)) if (t.empfaengerId)
        materialMelden(materialRueckgabeEntschiedenNotif(t.empfaengerId, {
        artikel: artikel.name, status: "akzeptiert",
        notiz: `Zustand: ${neu.zustand}${neu.notiz ? " · " + neu.notiz : ""}`,
      }));
    }
    if (typ === "ausgabe") {
      // Alerte sur le stock DISPONIBLE (imLager = bestand − draußen), pas sur le
      // Gesamtbestand : c'est lui qui décide si une prochaine Ausgabe est possible.
      const nachher = artikelStand(artikel, [...S.bewegungen, neu], { verbrauch: S.verbrauch });
      meldeNiedrigenBestand({ ...artikel, bestand: nachher.imLager });
    }
    return neu;
  },

  /** Décision sur un Vorschlag du radar (Einsatzplaner / Material-Manager) :
   *  · abgelehnt → mémorisé (le Vorschlag ne réapparaît plus, avec motif),
   *  · akzeptiert → EXÉCUTE l'action (ausgabe/rueckgabe/nachbestellen) puis mémorise.
   *  `vorschlag` doit porter { key, aktion:{typ,artikelId,baustelle?,menge?} }. */
  async vorschlagEntscheiden({ vorschlag, status, wer, notiz, empfaenger, empfaengerId,
    bereitsGebucht = false, gueltigeBaustellen = null, empfaengerGeplant = null,
    abweichungGrund = null }) {
    if (!vorschlag || !vorschlag.key) throw new Error("Vorschlag fehlt");
    if (status !== "akzeptiert" && status !== "abgelehnt") throw new Error("Ungültige Entscheidung");
    const a = vorschlag.aktion || {};
    // 17.09.2026 (Gate Sweep ⑦) — LA MEME DECISION, REPOSEE, SORTAIT LE
    // MATERIEL UNE SECONDE FOIS. La relecture de l'etat venait APRES
    // `bewegungBuchen` : accepter deux fois la meme proposition (double clic,
    // rejeu de file) bookait deux mouvements de stock, et seule la SECONDE
    // decision restait au sidecar. On relit AVANT de reserver quoi que ce
    // soit ; rejuger autrement reste possible, c'est le meme mot qui ne l'est
    // plus (la re-decision est visible au journal, `vorher → nachher`).
    const entscheidungen = norm(await sGet(MATERIAL_KEY, null)).vorschlagEntscheidungen || {};
    const frueher = entscheidungen[vorschlag.key] || null;
    if (frueher && frueher.status === status) return { key: vorschlag.key, status };
    // ============================================================
    //  BUGS-947 · S178-6 et S178-7 — UNE DECISION DEJA BOOKEE NE SE REJOUE PAS.
    //
    //  Le garde du 17.09 ne ferme QUE le meme mot repose (`frueher.status ===
    //  status`). Il ne voit pas le CHEMIN : accepter, refuser, accepter
    //  rebooke le materiel une seconde fois, parce que le second « akzeptiert »
    //  ne ressemble pas au « abgelehnt » qui le precede. Et le refus du
    //  milieu, lui, ne DEBOOKE rien : la sortie restait ecrite pendant que la
    //  proposition s'affichait « refusee ». Du materiel dehors que plus aucun
    //  ecran ne reclamait.
    //
    //  La decision porte donc le FAIT, pas seulement le mot : `gebucht`. Il
    //  dit « un mouvement de stock existe pour cette proposition ». Deux
    //  consequences, et ce sont les deux defauts :
    //   ① on ne booke plus quand il est pose — rejuger « akzeptiert » apres un
    //      refus ne sort plus une seconde fois ;
    //   ② on REFUSE de passer a « abgelehnt » quand il est pose : un refus ne
    //      peut pas defaire une sortie, et le pretendre serait le mensonge
    //      mesure. Le Storno de l'Ausgabe est le vrai chemin de retour, et il
    //      existe (`ausgabeStornieren`).
    //
    //  Le mot du refus est celui que cette porte donne DEJA a une decision
    //  impossible — exactement l'argument que `rueckgabeNeuEntscheiden` ecrit
    //  en tete : « une phrase de plus serait une phrase de plus a traduire en
    //  cinq langues » (banc agenten-axe-r11-a8).
    // ============================================================
    const schonGebucht = !!(frueher && frueher.gebucht);
    if (schonGebucht && status === "abgelehnt") throw new Error("Ungültige Entscheidung");
    let gebucht = schonGebucht || !!bereitsGebucht;
    if (status === "akzeptiert" && !bereitsGebucht && !schonGebucht) {
      if (a.typ === "rueckgabe" || a.typ === "ausgabe") {
        // BUGS-947 · S178-8 — LES DEUX PORTES DE `bewegungBuchen` ETAIENT
        // SAUTEES. Le chemin du radar n'y passait ni `gueltigeBaustellen` (la
        // Baustelle existe-t-elle encore dans la planification ?) ni
        // `empfaengerGeplant` (le receveur y est-il prevu ?) : une proposition
        // nee avant la suppression d'un Kasten se bookait sur un chantier qui
        // n'existe plus. Les deux voyagent desormais depuis l'ecran, qui est
        // le seul a connaitre le plan du jour. `null` garde l'ancien
        // comportement — une porte qu'on ne peut pas juger ne se devine pas.
        await this.bewegungBuchen({ artikelId: a.artikelId, typ: a.typ, baustelle: a.baustelle,
          menge: a.menge, wer, empfaenger, empfaengerId,
          ...(gueltigeBaustellen == null ? {} : { gueltigeBaustellen }),
          ...(empfaengerGeplant == null ? {} : { empfaengerGeplant }),
          ...(abweichungGrund == null ? {} : { abweichungGrund }) });
        gebucht = true;
      }
      // nachbestellen : pas de mouvement de stock — la décision suffit (tracée).
    }
    const S = norm(await sGet(MATERIAL_KEY, null));
    await sSet(MATERIAL_KEY, {
      ...S,
      vorschlagEntscheidungen: {
        ...S.vorschlagEntscheidungen,
        // `gebucht` : le FAIT, a cote du mot. C'est lui qui empeche la
        // seconde sortie et qui interdit au refus de mentir (S178-6, S178-7).
        [vorschlag.key]: { status, gebucht, wer: clean(wer) || null,
          notiz: clean(notiz) || null, ts: new Date().toISOString() },
      },
    });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) :
    // DÉCISION MUETTE réparée. Le radar propose, quelqu'un tranche — et rien
    // n'en restait au journal universel : ni QUI a accepté une sortie de
    // matériel, ni POURQUOI une proposition a été refusée. Le module ne
    // gardait que la décision dans son propre sidecar
    // (`vorschlagEntscheidungen`), qu'aucun écran Verlauf ne lit.
    // Cahier §1 : ancien → nouveau statut (une re-décision est visible),
    // motif, personne. L'action exécutée trace déjà son mouvement de son
    // côté (`bewegungBuchen`) : ici on trace la DÉCISION, pas le stock.
    await logEreignis({ domaene: "material", aktion: "vorschlag_entschieden",
      akteur: clean(wer) || null, ref: vorschlag.key,
      vorher: frueher ? (frueher.status || null) : "offen", nachher: status,
      grund: clean(notiz) || null,
      details: { titel: vorschlag.titel || null, typ: a.typ || null,
        artikelId: a.artikelId || null, baustelle: a.baustelle || null,
        menge: a.menge ?? null, bereitsGebucht: !!bereitsGebucht, gebucht,
        empfaenger: clean(empfaenger) || null, empfaengerId: empfaengerId || null } });
    // L'Einsatzplanung est informée de la décision (accepté OU refusé+motif).
    materialMelden(materialVorschlagEntschiedenNotif({ titel: vorschlag.titel || vorschlag.key, status, wer, notiz }));
    return { key: vorschlag.key, status };
  },

  /** Annule une bewegung (correction de saisie). */
  async bewegungLoeschen(id, wer, grund) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt) return { id };
    // 17.09.2026 (Gate Sweep ⑤) — LE MOTIF SE DEMANDE ICI AUSSI. L'ecran
    // l'exige depuis le 04.09 (`MaterialVerfolgung.jsx`, `pflicht: true`) et
    // la porte l'ecrivait sans jamais le reclamer : un appel direct, un rejeu
    // de file ou un second ecran effacait la preuve d'un mouvement de stock
    // en laissant « grund: null » au journal.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht"); await monatSperrePruefen(alt.ts, "Buchung löschen");
    // BA-05 · A3 / A4 (AUDIT-MAT) : une écriture LIÉE ne s'efface pas seule. Une jambe
    // de transfert effacée créait du stock dehors fantôme ; la contre-écriture d'un
    // Storno (ou d'un Fehlschlag) effacée remettait dehors une sortie annulée.
    if (alt.transferId && (alt.quelle === "transfer" || alt.quelle === "transfer_strittig"))
      throw new Error("Teil eines Transfers — eine Seite allein lässt sich nicht löschen");
    if (alt.stornoVon || alt.fehlschlagVon || alt.annahmeVon)
      throw new Error("Gegenbuchung eines Stornos oder Fehlschlags — erst den Storno bzw. Fehlschlag aufheben"); // 27.10.2026 · audit n°11 — LE MOIS CLOS, comme `inventarLoeschen` (R1-14) : retirer un mouvement réécrit la valeur d'un mois déjà payé
    const audit = [...S.audit, { id: uid(), aktion: "bewegung_geloescht", zielId: id,
      // BUGS-947 · 009 (P3) — le repli fabrique est parti : voir `loeschAkteur`.
      wer: loeschAkteur(wer), grund: clean(grund) || null, ts: new Date().toISOString(), daten: alt }];
    await sSet(MATERIAL_KEY, { ...S, inventar: loeschBestand(S, alt), bewegungen: S.bewegungen.filter((b) => b.id !== id), audit }); // 27.10.2026 · audit n°4 — ce que le mouvement avait retiré au Bestand lui revient (`loeschBestand`, fin de fichier)
    // 03.09.2026 — banc SPUR (A10). Le journal Material (audit) est PROPRE au
    // module : l'écran Verlauf, dont le titre annonce « Jede Entscheidung der
    // App steht hier », ne le lisait pas. Les deux histoires coexistent —
    // la locale sert le module, l'universelle est celle que la maison relit.
    await logEreignis({ domaene: "material", aktion: "bewegung_geloescht", ref: id,
      akteur: loeschAkteur(wer), grund: clean(grund) || null,
      vorher: alt.artikelName || alt.artikelId || null, nachher: null,
      details: { artikelId: alt.artikelId || null, artikelName: alt.artikelName || null,
        menge: alt.menge ?? null, art: alt.art || null, ziel: alt.ziel || alt.baustelle || null } });
    return { id };
  },

  async bewegungenLeeren(wer, grund) {
    // 17.09.2026 (Gate Sweep ⑤) — c'est la suppression la plus large du
    // module : TOUTES les Bewegungen, TOUTES les Rueckgaben, toutes les
    // decisions de proposition. L'ecran exige le motif ET le mot
    // « ZURUECKSETZEN » ; la porte, elle, acceptait un appel muet.
    if (!clean(grund)) throw new Error("Grund für das Zurücksetzen ist Pflicht");
    const S = norm(await sGet(MATERIAL_KEY, null));
    // 17.09.2026 (Gate Sweep ⑦) — UN TABLEAU DEJA VIDE NE SE VIDE PAS DEUX
    // FOIS. Le second clic reecrivait le magasin et posait une seconde ligne
    // de remise a zero : le journal racontait deux effacements dont le second
    // n'a rien emporte.
    if (!S.bewegungen.length && !(S.rueckgaben || []).length
      && !Object.keys(S.vorschlagEntscheidungen || {}).length)
      return { anzahl: 0 }; for (const m of journalMonate(S)) await monatSperrePruefen(m, "Journal zurücksetzen"); // 27.10.2026 · audit n°11 — CHAQUE mois touché, comme `inventarLoeschen` (R1-14)
    const audit = [...S.audit, { id: uid(), aktion: "material_dashboard_zurueckgesetzt",
      // BUGS-947 · 009 (P3) — meme regle pour la remise a zero du journal,
      // qui est la plus large des deux suppressions.
      wer: loeschAkteur(wer), grund: clean(grund) || null, ts: new Date().toISOString(), anzahl: S.bewegungen.length }];
    // BA-05 · A5 (AUDIT-MAT) : un Verbrauch ne se solde que contre ce qui est
    // DEHORS ; sans les mouvements, il ne retranche plus rien et les consommables
    // consommés remontaient au stock (20 au lieu de 14). Le Bestand garde ce qui a
    // été consommé, et le tiroir `verbrauch` part avec le journal (gardé à l'audit)
    // pour ne pas être retranché une seconde fois.
    const verbrauchAlt = S.verbrauch || [];
    const inventarNeu = (S.inventar || []).map((a) => {
      const st = artikelStand(a, S.bewegungen, { verbrauch: verbrauchAlt });
      const roh = zahl(a.bestand) || 0;
      return st.bestand < roh ? { ...a, bestand: st.bestand } : a;
    });
    if (verbrauchAlt.length) audit[audit.length - 1] = { ...audit[audit.length - 1], verbrauch: verbrauchAlt.length, daten: { verbrauch: verbrauchAlt } };
    await sSet(MATERIAL_KEY, { ...S, ...korbJournal(S, inventarNeu, wer, grund), inventar: inventarNeu, bewegungen: [], rueckgaben: [], verbrauch: [], vorschlagEntscheidungen: {}, audit });
    // 03.09.2026 — banc SPUR (A10). C'est la suppression la plus large du
    // module : TOUTES les Bewegungen, TOUTES les Rückgaben, toutes les
    // décisions de proposition. Elle ne laissait qu'une ligne d'audit privée.
    await logEreignis({ domaene: "material", aktion: "material_dashboard_zurueckgesetzt",
      akteur: loeschAkteur(wer), grund: clean(grund) || null,
      vorher: String(S.bewegungen.length), nachher: "0",
      details: { bewegungen: S.bewegungen.length, rueckgaben: (S.rueckgaben || []).length,
        vorschlagEntscheidungen: Object.keys(S.vorschlagEntscheidungen || {}).length } });
    return { anzahl: S.bewegungen.length };
  },

  /** Cahier §8 (Bloc 4.1) : à la remise, TROIS issues — « acceptation totale,
   *  refus, ou réception partielle documentée ». Le refus et le reliquat d'une
   *  réception partielle REVIENNENT au Lager par un mouvement compensatoire ;
   *  l'écriture d'origine reste, marquée — un statut ne disparaît pas. */
  async uebergabeBestaetigen(id, maName, { zustand, notiz, annahme = "voll", mengeErhalten, maengel, fotoId, fotoName, restFehlt = false, am = null } = {}) {
    if (!["voll", "teilweise", "abgelehnt"].includes(annahme)) throw new Error("Unbekannte Annahme");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt || alt.typ !== "ausgabe" || alt.uebergabeArt !== "depot") throw new Error("Übergabe nicht gefunden");
    if (alt.empfangBestaetigt || alt.annahme) { if ((alt.annahme || "voll") === annahme) return alt; throw new Error("Diese Übergabe wurde bereits beantwortet"); }   // audit ba-16 MA-01 : la même réponse rejouée rend l'écriture ; une réponse CONTRAIRE est refusée, nommée (plus de « alles angenommen ✓ » sur une remise refusée)
    // n°312 : LA CEINTURE, et c'est la MÊME règle que l'écran. Depuis le
    // n°311 la carte du salarié ne montre plus une remise dont la
    // marchandise est rentrée ; la porte le dit aussi, avec son motif —
    // sinon un client resté ouvert (ou un service worker périmé) rembourse
    // encore. `draussen` sert deux fois : ici pour ouvrir, plus bas pour
    // PLAFONNER. Une seule lecture, une seule autorité.
    const draussen = uebergabeUnterwegsMenge(alt, S.bewegungen);   if (schalterAn(UEBERGABE_NUR_EMPFAENGER) && clean(alt.empfaenger) && normName(maName) !== normName(alt.empfaenger)) throw new Error("Diese Übergabe ist nicht für dich");   // audit ba-16 MA-02 : seul le DESTINATAIRE répond (AUS par défaut, docs/schalter/material-uebergabe-nur-empfaenger.md)
    if (!(draussen > 0))
      throw new Error("Das Material dieser Übergabe ist bereits zurück im Lager — nichts mehr zu bestätigen");
    const ts = am || new Date().toISOString();   // MA-TELEFON 23.12 : l'heure du geste, si la réponse a attendu le réseau
    const gesamt = zahl(alt.menge);
    const erhalten = annahme === "voll" ? gesamt
      : annahme === "abgelehnt" ? 0
      : Math.min(gesamt, zahl(mengeErhalten));
    if (annahme === "teilweise" && !(erhalten > 0 && erhalten < gesamt))
      throw new Error("Teilannahme: erhaltene Menge zwischen 0 und der Ausgabemenge angeben");
    // Bloc 21 : « pour un refus OU une acceptation partielle, demande
    // obligatoirement … motif » — le motif est Pflicht pour les DEUX.
    if ((annahme === "abgelehnt" || annahme === "teilweise") && !clean(notiz))
      throw new Error(annahme === "abgelehnt" ? "Ablehnung: der Grund ist Pflicht" : "Teilannahme: der Grund ist Pflicht");
    // Bloc 21 : les DÉFAUTS se décrivent — un zustand defekt/beschädigt
    // sans description ne dit rien à personne.
    const zs = clean(zustand) || "einsatzbereit";
    if ((zs === "defekt" || zs === "beschaedigt") && !clean(maengel))
      throw new Error("Mängel beschreiben — was genau ist defekt/beschädigt?");
    // n°312 — DEUX QUESTIONS, DEUX RÉPONSES (doctrine du n°311). Le
    // REGISTRE garde la parole du salarié : `annahme` et `mengeErhalten` ne
    // sont pas rabotés. Le STOCK, lui, ne peut rendre au Lager que ce qui
    // est encore dehors : `gesamt − erhalten` était la quantité de
    // l'écriture d'origine, jamais bornée. Une remise de 4 dont 2 étaient
    // déjà rentrées au comptoir en rendait 4 — et le net négatif ainsi
    // laissé sur la Baustelle amputait ses sorties suivantes.
    const gemeldet = Math.round((gesamt - erhalten) * 100) / 100;
    const zurueck = Math.round(Math.max(0, draussen - erhalten) * 100) / 100;
    // L'écart n'est jamais plafonné EN SILENCE : le journal du Lager le lit.
    const kappung = zurueck < gemeldet ? ` (nur ${zurueck} von ${gesamt} noch draußen)` : "";
    const neu = { ...alt, annahme, mengeErhalten: erhalten,
      empfangBestaetigt: annahme !== "abgelehnt",
      empfangBestaetigtVon: clean(maName) || null,
      empfangZustand: zs, empfangNotiz: clean(notiz) || null,
      // Bloc 21 : défauts + documents/photos éventuels — archivés sur l'écriture.
      empfangMaengel: clean(maengel) || null,
      empfangFotoId: fotoId || null,
      empfangFotoName: clean(fotoName) || null,
      empfangBestaetigtTs: ts };
    // ============================================================
    //  05.09.2026, S42 — CE QUI N'EST JAMAIS ARRIVÉ NE RENTRE PAS AU
    //  COMPTOIR (« Die Übergabe im Regen »).
    //
    //  Mesuré, chiffres à l'appui, sur la séquence du scénario : 24 au
    //  Lager, 6 dehors sur A, transfert des 6 vers B, réception partielle
    //  de 4. Lu ensuite : `imLager` = 20. DEUX GILETS CRÉÉS DE RIEN — ils
    //  sont perdus quelque part entre deux chantiers, et le comptoir en
    //  compte deux de plus qu'il n'en possède. Le radar du Mindestbestand
    //  les compte, la valeur du stock les compte, et quelqu'un peut les
    //  ressortir demain. Personne, en face, n'en est plus comptable.
    //
    //  La règle du Bloc 21 (« le reliquat REVIENT au Lager ») vaut pour une
    //  sortie DU LAGER : la marchandise y était encore, l'homme n'en a
    //  pris qu'une part. Un TRANSFERT part d'une Baustelle, pas du
    //  comptoir : le reliquat n'y était plus, il ne peut pas y revenir.
    //  Il retourne EN LITIGE sur la Baustelle source, au nom de l'homme
    //  qui l'y portait (`absender`, posé par `transferBuchen`), en remise
    //  NON RÉPONDUE — donc `fehlschlagVerbuchen` ou une Rückgabe peuvent
    //  encore la solder, et l'écran la montre « in Prüfung ».
    //
    //  Écriture double, net zéro sur le Lager : la contre-écriture retire
    //  le reliquat de B, la contre-sortie le repose sur A.
    // ============================================================
    // La Baustelle source : le champ posé au transfert, sinon — pour les
    // transferts déjà en base avant ce jour — la contre-écriture jumelle.
    // Une seule autorité, partagée avec `fehlschlagVerbuchen` (cf. l.130).
    const vonBs = transferQuelle(alt, S.bewegungen);
    const strittig = zurueck > 0 && !!vonBs; const fehltRest = fehltRestVon({ annahme, zurueck, strittig, restFehlt, notiz }); if (fehltRest) neu.empfangRestFehlt = true; // DÉCISION M1 « Teilannahme fehlt » (AUS)
    const rueck = zurueck > 0 ? {
      id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: zurueck,
      baustelle: alt.baustelle, wer: clean(maName) || null, einheitNr: alt.einheitNr || null, // 27.10.2026 · audit n°6 — l'unité refusée rentre AUSSI à son registre
      // Bloc 21 : le refusé/défectueux repart DANS SON ÉTAT — pas « einsatzbereit ».
      // S42 : sauf s'il ne rentre pas au Lager du tout — la marchandise d'un
      // transfert en litige n'est pas au comptoir, elle ne peut pas y être
      // « defekt » ; son état reste lu sur `empfangZustand` et sur la contre-sortie.
      zustand: (fehltRest || (!strittig && (zs === "defekt" || zs === "beschaedigt"))) ? "defekt" : "einsatzbereit",
      notiz: (annahme === "abgelehnt" ? `Annahme abgelehnt — ${clean(notiz)}` : `Teilannahme — ${clean(notiz)}`)
        + kappung + (strittig ? ` (strittig zurück auf ${vonBs}, nicht ins Lager)` : "") + (fehltRest ? " (fehlt laut MA — gesperrt, nicht verfügbar, bis das Lager entscheidet)" : ""),
      quelle: annahme === "abgelehnt" ? "annahme_abgelehnt" : "teilannahme", ...(fehltRest ? { fehltLautMa: true } : {}),
      annahmeVon: id, ts,
    } : null;
    const zurueckAufQuelle = strittig ? {
      id: uid(), artikelId: alt.artikelId, typ: "ausgabe", menge: zurueck,
      baustelle: vonBs, wer: clean(maName) || null, einheitNr: null,
      empfaenger: clean(alt.absender) || clean(alt.wer) || null,
      empfaengerId: clean(alt.absenderId) || null,
      // Non répondue : elle reste « in Prüfung » sur A, et c'est elle que
      // l'homme de A ouvre pour déclarer son Fehlschlag ou la rendre.
      uebergabeArt: "depot", zustand: zs,
      notiz: `Nicht angekommen aus Transfer ${vonBs} → ${clean(alt.baustelle)} — ${clean(notiz)}`,
      quelle: "transfer_strittig", annahmeVon: id, transferId: alt.transferId || null,
      vonBaustelle: vonBs, absender: clean(alt.absender) || null,
      absenderId: clean(alt.absenderId) || null, ts,
    } : null;
    const statusNachher = annahme === "voll" ? "bei Mitarbeiter"
      : annahme === "teilweise" ? "teilweise erhalten" : "abgelehnt";
    const audit = [...S.audit, { id: uid(),
      aktion: annahme === "voll" ? "uebergabe_bestaetigt"
        : annahme === "teilweise" ? "uebergabe_teilweise" : "uebergabe_abgelehnt",
      zielId: id, bewegungId: rueck && rueck.id,
      artikelId: alt.artikelId, baustelle: alt.baustelle, menge: alt.menge,
      mengeErhalten: erhalten, wer: clean(maName) || null, ts,
      vorher: { status: "Ausgabe in Prüfung", empfangBestaetigt: false },
      nachher: { status: statusNachher, empfangBestaetigt: neu.empfangBestaetigt,
        mengeErhalten: erhalten, mengeAbgelehnt: zurueck,
        zustand: neu.empfangZustand, notiz: neu.empfangNotiz,
        maengel: neu.empfangMaengel, fotoId: neu.empfangFotoId,
        // S42 : où part le reliquat — au comptoir, ou en litige sur la source.
        strittigAuf: strittig ? vonBs : null,
        strittigBei: zurueckAufQuelle ? zurueckAufQuelle.empfaenger : null, fehltLautMa: fehltRest || null },
      daten: { ...neu, rueck: rueck ? { ...rueck } : null,
        strittig: zurueckAufQuelle ? { ...zurueckAufQuelle } : null } }];
    // P004-02 : interrupteur material:uebergabe_tuer (standard AUS → chemin d'aujourd'hui, byte-gleich). EIN : la porte
    // juge « encore ouverte » sous le verrou du serveur ; une remise déjà répondue JETTE, rien n'est dit « dokumentiert ».
    const tuer = !DEMO && istTeamModus() && await uebergabeTuerAn()
      ? await uebergabeTuerSenden({ id, neu, dazu: [rueck, zurueckAufQuelle].filter(Boolean), audit: audit[audit.length - 1] }) : null;
    if (tuer && tuer.gesendet) nachTuerFrisch(); else await sSet(MATERIAL_KEY, { ...S,
      bewegungen: [...S.bewegungen.map((b) => (b.id === id ? neu : b)),
        ...(rueck ? [rueck] : []), ...(zurueckAufQuelle ? [zurueckAufQuelle] : [])], audit });
    const artikel = S.inventar.find((a)=>a.id===alt.artikelId);
    // n°144 : l'issue décide du message. JAMAIS `erhalten || gesamt` — sur un
    // refus `erhalten` vaut 0, et le `||` le remplaçait par la quantité totale :
    // le Lager lisait « bestaetigt · 4 » là où le Mitarbeiter avait tout refusé.
    materialMelden(materialUebergabeAnnahmeNotif({ artikel: artikel && artikel.name,
      annahme, menge: erhalten, mengeAbgelehnt: zurueck,
      notiz: annahme === "voll" ? null : neu.empfangNotiz, restFehlt: fehltRest,
      baustelle: alt.baustelle, maName: neu.empfangBestaetigtVon, zustand: neu.empfangZustand })); if (zurueckAufQuelle && (verlaufAkteur() || {}).drole !== "mitarbeiter") chargeGlocke(zurueckAufQuelle.empfaengerId, artikel, zurueck, vonBs);   // n°81 : jamais d'une session Mitarbeiter — glocke_senden refuse (42501) une cloche vers ma:<un autre> hors des faits connus
    await logEreignis({ domaene: "material",
      aktion: annahme === "voll" ? "annahme_voll" : annahme === "teilweise" ? "annahme_teilweise" : "annahme_abgelehnt",
      akteur: clean(maName) || "Mitarbeiter", grund: annahme !== "voll" ? clean(notiz) || null : null,
      vorher: "Ausgabe in Prüfung", nachher: statusNachher,
      ref: id, dateien: neu.empfangFotoId ? [neu.empfangFotoId] : null,
      details: { artikel: artikel && artikel.name, menge: gesamt, erhalten,
        abgelehnt: zurueck, zustand: neu.empfangZustand, maengel: neu.empfangMaengel,
        // S42 : le Verlauf dit AUSSI où le reliquat est parti. « ins Lager »
        // et « strittig auf A » ne sont pas la même histoire pour le stock.
        strittigAuf: strittig ? vonBs : null,
        strittigBei: zurueckAufQuelle ? zurueckAufQuelle.empfaenger : null, fehltLautMa: fehltRest || null } });
    return neu;
  },

  /** Bloc 22 : une Ausgabe qui N'A PAS eu lieu ou a ÉCHOUÉ — le matériel
   *  retourne au Lager (mouvement compensatoire documenté), l'écriture
   *  d'origine RESTE, marquée fehlgeschlagen avec qui/quand/pourquoi. */
  async fehlschlagVerbuchen(id, wer, grund) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt || alt.typ !== "ausgabe") throw new Error("Ausgabe nicht gefunden");
    if (alt.fehlgeschlagen || alt.storniert) return alt; // idempotent
    // BA-05 · B1 (AUDIT-MAT) : la contre-sortie `transfer_strittig` n'est pas une
    // sortie du comptoir — elle repose sur A ce qui n'est pas arrivé à B. Son
    // Fehlschlag (S42 ⑩ : « im Container geblieben ») se NOTE — statut, motif,
    // auteur, audit — mais ne la rembourse PAS au Lager (6 pièces de rien) : pas
    // de contre-écriture, les pièces restent dehors sur A jusqu'au Verlust ou à la
    // Rückgabe nominative.
    const strittigZeile = alt.quelle === "transfer_strittig";
    if (alt.empfangBestaetigt || alt.annahme)
      throw new Error("Diese Übergabe wurde bereits beantwortet — Storno statt Fehlschlag nutzen");
    // n°311 : ce geste rembourse `menge` SANS plafond `draussen`. La veille
    // automatique des 14 jours l'appelle SEULE, signée « System » : sans cette
    // porte, trois remises dont la marchandise était déjà rentrée auraient
    // créé 4 pièces de rien le 03/04.09.2026. L'écran cache le bouton avec la
    // même règle — UNE SEULE FOIS LA RÈGLE (convention `einheitFehler`).
    // n°312 : le n°311 n'avait pris de cette part que sa réponse par oui ou
    // par non — or la règle est un PLAFOND. Une remise de 4 dont 2 sont
    // déjà rentrées passait la porte et rendait 4. La veille des 14 jours
    // l'appelle SEULE, signée « System (automatisch) » : personne n'aurait
    // relu ces deux pièces de trop.
    const draussen = uebergabeUnterwegsMenge(alt, S.bewegungen);
    if (!(draussen > 0))
      throw new Error("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen");
    if (!clean(grund)) throw new Error("Der Grund des Fehlschlags ist Pflicht");
    const ts = new Date().toISOString();
    const markiert = { ...alt, fehlgeschlagen: true, fehlgeschlagenGrund: clean(grund),
      fehlgeschlagenVon: clean(wer) || null, fehlgeschlagenTs: ts };
    const kappung = draussen < zahl(alt.menge)
      ? ` (nur ${draussen} von ${zahl(alt.menge)} noch draußen)` : "";
    // ============================================================
    //  05.09.2026 · S42 — LE FEHLSCHLAG LAISSE LA MARCHANDISE OÙ SON MOTIF
    //  LA MET (« Die Übergabe im Regen: A → B und ein Fehlschlag »).
    //
    //  Le motif de ce geste est nommé par l'audit ENTSCHEIDUNGEN-OHNE-RUECKWEG
    //  et par l'écran : « nicht angekommen ». Pour une sortie DU LAGER, il dit
    //  vrai — la marchandise n'a jamais quitté le comptoir, la contre-écriture
    //  l'y remet. Pour un TRANSFERT A → B, il dit exactement le contraire :
    //  ce qui n'est PAS arrivé à B est resté sur A, et n'a jamais vu le Lager.
    //
    //  La porte voisine l'a appris ce matin (`uebergabeBestaetigen`, réception
    //  partielle ou refusée : « deux gilets créés de rien », mesurés 24 → 20
    //  sur un Lager qui en gardait 24). CELLE-CI ne l'avait pas appris, et
    //  c'est la porte que la veille automatique des 14 jours appelle SEULE,
    //  signée « System (automatisch) » : personne n'aurait relu ces pièces.
    //  Rejoué à la main sur les chiffres du scénario — 6 gilets transférés de
    //  A vers B, Fehlschlag « nicht angekommen » — le Lager remontait de 6
    //  pièces qu'il n'avait pas, et A perdait les siennes en silence.
    //
    //  MÊME REMÈDE, MÊME FORME, MÊME MOTS que la porte voisine : écriture
    //  double, net zéro sur le Lager. La contre-écriture solde la position de
    //  B (elle DIT dans sa `notiz` que la marchandise ne rentre pas au
    //  comptoir), et une contre-sortie NON RÉPONDUE la repose sur A au nom de
    //  celui qui l'y portait (`absender`) — donc encore soldable par une
    //  Rückgabe nominative, un Verlust ou un second Fehlschlag.
    // ============================================================
    const vonBs = transferQuelle(alt, S.bewegungen);
    const rueck = strittigZeile ? null : { id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: draussen,
      baustelle: alt.baustelle, wer: clean(wer) || "System", einheitNr: alt.einheitNr || null,
      zustand: "einsatzbereit",
      notiz: `Ausgabe fehlgeschlagen — ${clean(grund)}${kappung}`
        + (vonBs ? ` (strittig zurück auf ${vonBs}, nicht ins Lager)` : ""),
      quelle: "fehlschlag", fehlschlagVon: id, ts };
    const zurueckAufQuelle = vonBs ? {
      id: uid(), artikelId: alt.artikelId, typ: "ausgabe", menge: draussen,
      baustelle: vonBs, wer: clean(wer) || "System", einheitNr: alt.einheitNr || null,
      empfaenger: clean(alt.absender) || clean(alt.wer) || null,
      empfaengerId: clean(alt.absenderId) || null,
      uebergabeArt: "depot", zustand: "einsatzbereit",
      notiz: `Nicht angekommen aus Transfer ${vonBs} → ${clean(alt.baustelle)} — ${clean(grund)}`,
      quelle: "transfer_strittig", fehlschlagVon: id, transferId: alt.transferId || null,
      vonBaustelle: vonBs, absender: clean(alt.absender) || null,
      absenderId: clean(alt.absenderId) || null, ts,
    } : null;
    const audit = [...S.audit, { id: uid(), aktion: "ausgabe_fehlgeschlagen", zielId: id,
      bewegungId: rueck ? rueck.id : null, artikelId: alt.artikelId, baustelle: alt.baustelle,
      menge: alt.menge, wer: clean(wer) || null, grund: clean(grund), ts,
      vorher: { status: "unterwegs" },
      nachher: { status: "Ausgabe fehlgeschlagen",
        // S42 : où part la marchandise — au comptoir, ou en litige sur la source.
        strittigAuf: vonBs || null,
        strittigBei: zurueckAufQuelle ? zurueckAufQuelle.empfaenger : null },
      daten: { ...markiert, rueck: rueck ? { ...rueck } : null,
        strittig: zurueckAufQuelle ? { ...zurueckAufQuelle } : null } }];
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: [...S.bewegungen.map((b) => (b.id === id ? markiert : b)), ...(rueck ? [rueck] : []),
        ...(zurueckAufQuelle ? [zurueckAufQuelle] : [])], audit });
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    await logEreignis({ domaene: "material", aktion: "ausgabe_fehlgeschlagen",
      akteur: clean(wer) || "System", grund: clean(grund),
      vorher: "unterwegs", nachher: "Ausgabe fehlgeschlagen", ref: id,
      details: { artikel: artikel && artikel.name, menge: alt.menge, baustelle: alt.baustelle,
        // S42 : la ligne du Verlauf dit AUSSI où la marchandise est restée —
        // « ins Lager » et « strittig auf A » ne sont pas la même histoire.
        strittigAuf: vonBs || null,
        strittigBei: zurueckAufQuelle ? zurueckAufQuelle.empfaenger : null } });
    // Q30 (Proprietaire, 02.09) : l'equipe qui tient le Lager l'apprend. Best-effort
    // — une cloche muette ne fait jamais echouer le geste comptable.
    materialMelden(materialUebergabeFehlgeschlagenNotif({ bewegungId: id,
      artikel: artikel && artikel.name, menge: draussen, baustelle: alt.baustelle, grund: clean(grund) })); if (zurueckAufQuelle) chargeGlocke(zurueckAufQuelle.empfaengerId, artikel, draussen, vonBs);   // n°81
    return markiert;
  },

  // ============================================================
  //  04.09.2026, constructeur R6 — LE FEHLSCHLAG QU'UN AUTOMATE POSE SEUL.
  //
  //  Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG §3 : « **Fehlschlag "nicht
  //  angekommen"** — posable par un AUTOMATE SEUL · aucun écran de retour ·
  //  IRRÉVERSIBLE ». La veille des 14 jours (`MaterialVerfolgung.jsx:94`)
  //  signe « System (automatisch) » et écrit sur la ligne d'un homme que
  //  l'Übergabe a ÉCHOUÉ — alors qu'il l'avait peut-être reçue et
  //  simplement pas répondue à l'écran. C'est la DIGNITÉ d'un homme, et
  //  personne ne pouvait corriger la machine.
  //
  //  Le retour ne réécrit pas l'histoire : l'écriture d'origine RESTE (elle
  //  redevient « unterwegs »), le mouvement compensatoire est retiré parce
  //  qu'il n'a jamais eu lieu physiquement, et l'`audit` du module garde les
  //  DEUX lignes — celle du Fehlschlag et celle de sa levée.
  // ============================================================
  async fehlschlagAufheben(id, wer, grund, { rolle, schreibRechte } = {}) {
    // BUGS-947 · S176-7 — LES TROIS GARDES DE SON JUMEAU, QUI MANQUAIENT.
    //
    // `stornoAufheben` est le frere jumeau de cette porte (le commentaire de
    // son en-tete le dit : « meme forme, memes refus »), et il porte TROIS
    // gardes que celle-ci n'avait pas : le DROIT, le MOIS CLOS, et surtout le
    // PLAFOND DU LAGER. Lever le Fehlschlag remet la marchandise dehors ; si
    // le stock rendu par la contre-ecriture a ete RESSORTI entre-temps, la
    // lever le compte deux fois dehors — du stock fabrique a partir de rien.
    // La porte ne verifiait que l'EXISTENCE de la contre-ecriture, jamais son
    // integrite vis-a-vis du Lager d'aujourd'hui.
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt || alt.typ !== "ausgabe") throw new Error("Ausgabe nicht gefunden");
    if (!alt.fehlgeschlagen) return alt; // idempotent — pas de trace pour un non-geste
    if (alt.storniert)
      throw new Error("Diese Ausgabe wurde storniert — der Fehlschlag lässt sich nicht mehr aufheben");
    await monatSperrePruefen(alt.fehlgeschlagenTs || alt.ts, "Fehlschlag aufheben");
    if (!clean(grund)) throw new Error("Der Grund der Aufhebung ist Pflicht");
    // Le mouvement compensatoire doit être encore là ET intact : si le
    // matériel a bougé depuis (rendu pour de bon, transféré), on ne le
    // débooke pas — on refuse plutôt que de fabriquer du stock.
    const rueck = S.bewegungen.find((b) => b.quelle === "fehlschlag" && b.fehlschlagVon === id)
      || (alt.quelle === "transfer_strittig" ? { id: null, menge: 0, strittigOhneGegenbuchung: true } : null);   // BA-05 · B1 : le Fehlschlag d'une ligne strittig n'a pas de contre-écriture
    if (!rueck)
      throw new Error("Die Gegenbuchung dieses Fehlschlags ist nicht mehr da — bitte von Hand korrigieren");
    // 05.09.2026 · S42 — LEVER LE FEHLSCHLAG D'UN TRANSFERT DÉFAIT LES DEUX
    // ÉCRITURES. Depuis ce matin, le Fehlschlag d'un transfert écrit une
    // SECONDE ligne : la contre-sortie qui repose la marchandise sur la
    // Baustelle source. N'en retirer qu'une seule fabriquerait exactement ce
    // que la correction voulait empêcher — la marchandise comptée deux fois,
    // à B (redevenue « unterwegs ») ET à A. Elles naissent ensemble, elles
    // s'en vont ensemble. Une contre-sortie DÉJÀ SOLDÉE (rendue, transférée)
    // ne se débooke pas davantage que la première : même refus, même motif.
    const strittigZurueck = S.bewegungen.find((b) => b.quelle === "transfer_strittig"
      && b.fehlschlagVon === id);
    if (strittigZurueck && (strittigZurueck.fehlgeschlagen || strittigZurueck.storniert || strittigZurueck.annahme   // BA-05 · B1 : le Fehlschlag de la ligne strittig la MARQUE
      || S.bewegungen.some((b) => b.annahmeVon === strittigZurueck.id
      || b.stornoVon === strittigZurueck.id || b.fehlschlagVon === strittigZurueck.id)))
      throw new Error("Die Gegenbuchung dieses Fehlschlags ist nicht mehr da — bitte von Hand korrigieren");
    const wegIds = new Set([rueck.id, ...(strittigZurueck ? [strittigZurueck.id] : [])].filter(Boolean));
    const ts = new Date().toISOString();
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    // BA-05 · B5 (AUDIT-MAT) : la ligne strittig a pu être soldée SANS lien d'id
    // (une Rückgabe au comptoir sur A). La lever remettait dehors des pièces déjà
    // sur l'étagère : on mesure ce que A porte encore.
    if (strittigZurueck) {
      const standA = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
      const kA = Object.keys(standA.jeBaustelle).find((k) => normName(k) === normName(strittigZurueck.baustelle));
      if ((kA ? zahl(standA.jeBaustelle[kA]) || 0 : 0) < (zahl(strittigZurueck.menge) || 0))
        throw new Error("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen");
    }
    // BUGS-947 · S176-7 — LE PLAFOND DU LAGER, exactement comme
    // `stornoAufheben` : lever le Fehlschlag REMET la marchandise dehors, elle
    // doit donc encore etre au Lager. Le stand courant compte la
    // contre-ecriture ; si elle n'y tient plus, un autre mouvement l'a
    // consommee entre-temps, et la lever compterait les pieces deux fois.
    // Une contre-ecriture qui ne rend rien au Lager (celle d'un TRANSFERT,
    // qui repose la marchandise sur la Baustelle source) ne passe pas par ce
    // plafond : elle n'a jamais touche le comptoir.
    if (!strittigZurueck && !rueck.strittigOhneGegenbuchung) {
      const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
      if ((zahl(rueck.menge) || 0) > stand.imLager)
        throw new Error("Diese Menge ist nicht im Lager verfügbar");
    }
    const befreit = { ...alt };
    delete befreit.fehlgeschlagen; delete befreit.fehlgeschlagenGrund;
    delete befreit.fehlgeschlagenVon; delete befreit.fehlgeschlagenTs;
    befreit.fehlschlagAufgehobenVon = clean(wer) || null;
    befreit.fehlschlagAufgehobenGrund = clean(grund);
    befreit.fehlschlagAufgehobenTs = ts;
    const audit = [...S.audit, { id: uid(), aktion: "ausgabe_fehlschlag_aufgehoben", zielId: id,
      bewegungId: rueck.id, artikelId: alt.artikelId, baustelle: alt.baustelle,
      menge: rueck.menge, wer: clean(wer) || null, grund: clean(grund), ts,
      vorher: { status: "Ausgabe fehlgeschlagen", fehlgeschlagenVon: alt.fehlgeschlagenVon || null,
        fehlgeschlagenGrund: alt.fehlgeschlagenGrund || null },
      nachher: { status: "unterwegs", strittigAuf: strittigZurueck ? strittigZurueck.baustelle : null },
      daten: { ...befreit } }];
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: S.bewegungen.filter((b) => !wegIds.has(b.id))
        .map((b) => (b.id === id ? befreit : b)), audit });
    await logEreignis({ domaene: "material", aktion: "ausgabe_fehlschlag_aufgehoben",
      akteur: clean(wer) || "Material", grund: clean(grund),
      vorher: `Ausgabe fehlgeschlagen (${alt.fehlgeschlagenVon || "?"}: ${alt.fehlgeschlagenGrund || "—"})`,
      nachher: "unterwegs", ref: id,
      details: { artikel: artikel && artikel.name, menge: rueck.menge, baustelle: alt.baustelle } });
    // La même équipe que pour le Fehlschlag l'apprend — best-effort.
    materialMelden(materialUebergabeFehlgeschlagenNotif({ bewegungId: id,
      artikel: artikel && artikel.name, menge: rueck.menge, baustelle: alt.baustelle,
      grund: "Fehlschlag aufgehoben — " + clean(grund) }));
    return befreit;
  },

  /** TRANSFERT Baustelle → Baustelle (cahier §8, Bloc 4.1) : « avec les deux
   *  noms et le motif ». UNE opération, DEUX mouvements liés par transferId —
   *  le chantier source rend, le chantier cible reçoit, rien ne passe par un
   *  Lager fantôme et rien ne se perd entre les deux. */
  // Bloc 20 : le transfert documente TOUT — matériel, quantité, origine,
  // destination, qui remet (wer), qui reçoit (empfaenger), date+heure (ts),
  // état (zustand), motif (grund), documents (fotoId). Le destinataire est
  // normalement PLANIFIÉ sur la Baustelle B ; sinon le Material-Manager
  // choisit une autre personne — avec Grund OBLIGATOIRE.
  // ============================================================
  //  14.08 · DÉFAUT n°142 — LE TRANSFERT SE FAISAIT SANS QUE PERSONNE
  //  NE CONFIRME.
  //
  //  Relevé par Proprietaire après le TEST 42 : « comment est-ce que l'Umbuchung se
  //  fait sans faire intervenir les Mitarbeiter — personne n'a rien confirmé,
  //  ce n'est pas normal. »
  //
  //  L'app SAIT demander une confirmation : `uebergabeBestaetigen` accepte
  //  voll / teilweise / abgelehnt, exige un motif pour les deux derniers, et
  //  renvoie le reliquat au Lager. Mais elle ne l'ouvre QUE pour
  //  `uebergabeArt === "depot"` (ligne ~307), et ce transfert écrivait
  //  `uebergabeArt: "direkt"` EN DUR. La confirmation était donc impossible :
  //  le matériel était réputé reçu à l'instant du clic du Material-Manager.
  //
  //  Or c'est ici qu'elle compte LE PLUS. Sur une sortie du Lager, « direkt »
  //  se défend : le Manager remet le matériel en main propre. Sur un transfert
  //  entre deux chantiers, LE RECEVEUR EST AILLEURS — il ne peut pas être
  //  présent. Et il devient pourtant comptable de ce matériel : c'est lui qui
  //  devra le rendre. Quatre cônes portés à son nom, jamais vus, jamais
  //  signés, et le litige est pour lui.
  //
  //  Famille (i) : une porte de trop annule la règle en amont. La confirmation
  //  existait, une constante la fermait avant qu'elle serve.
  //
  //  Le défaut d'un transfert devient donc « depot » — donc AVEC confirmation.
  //  Le paramètre reste ouvert : une remise réellement de main à main (les
  //  deux équipes se croisent) se documente en passant « direkt » explicitement.
  // ============================================================
  async transferBuchen({ artikelId, vonBaustelle, nachBaustelle, menge, wer, grund, gueltigeBaustellen,
    empfaenger, empfaengerId, zustand, fotoId, fotoName, empfaengerGeplant = null, abweichungGrund,
    uebergabeArt }) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = S.inventar.find((a) => a.id === artikelId);
    if (!artikel) throw new Error("Artikel nicht gefunden");
    const m = zahl(menge);
    if (!(m > 0)) throw new Error("Menge muss größer 0 sein");
    if (!clean(vonBaustelle) || !clean(nachBaustelle)) throw new Error("Beide Baustellen angeben");
    if (normName(vonBaustelle) === normName(nachBaustelle)) throw new Error("Quelle und Ziel sind identisch");
    if (!clean(grund)) throw new Error("Der Grund des Transfers ist Pflicht");
    // Bloc 20 : la personne qui REÇOIT est documentée — obligatoirement.
    if (!clean(empfaenger)) throw new Error("Empfänger ist Pflicht — wer nimmt das Material auf der Ziel-Baustelle an?");
    if (empfaengerGeplant === false && !clean(abweichungGrund))
      throw new Error("Empfänger ist nicht auf der Ziel-Baustelle eingeplant — ein Grund ist Pflicht");
    if (Array.isArray(gueltigeBaustellen)
      && !gueltigeBaustellen.some((b) => normName(b) === normName(nachBaustelle)))
      throw new Error("Ziel-Baustelle existiert nicht mehr in der Einsatzplanung");
    const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
    const key = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(vonBaustelle));
    const draussen = key ? stand.jeBaustelle[key] : 0;
    if (m > draussen) throw new Error("Auf der Quell-Baustelle liegt nicht so viel");
    // BA-05 · E3 (AUDIT-MAT) : ce qu'une Rückgabe en Prüfung réserve n'est plus à
    // transférer (même réserve que le retour direct, n°394) — sinon sa Freigabe est
    // refusée ensuite (« bereits zurückgebucht »).
    if (m > draussen - offeneRueckgabeMenge(S.rueckgaben, { artikelId: artikel.id, baustelle: vonBaustelle }) + 1e-9)
      throw new Error("Für diese Menge läuft bereits eine Rückgabe-Prüfung");
    { const ganz = stueckRestFehler(artikel, m, draussen); if (ganz) throw new Error(ganz); }   // P034-02 + §17.22 : juge du gel (verdict A) gardé ; seul le reste exact d'une ancienne demi-pièce passe
    const ts = new Date().toISOString();
    const transferId = uid();
    const zs = clean(zustand) || "einsatzbereit";
    const notiz = `Transfer ${clean(vonBaustelle)} → ${clean(nachBaustelle)} — ${clean(grund)}`;
    // ============================================================
    //  05.09.2026, S42 — QUI REMET, DE L'AUTRE CÔTÉ DU TRANSFERT.
    //  L'écriture d'arrivée nommait le receveur (Bloc 20) et personne
    //  d'autre. Or si la marchandise n'arrive PAS entière, il faut savoir
    //  À QUI elle retourne sur la Baustelle SOURCE — l'homme qui la
    //  portait là-bas, pas le comptoir. On le lit MAINTENANT, avant que
    //  la contre-écriture du transfert ne l'ait déchargé.
    // ============================================================
    const absender = positionsTraeger(S.bewegungen, { artikelId, baustelle: clean(vonBaustelle), menge: m })
      .traeger[0] || null;
    const vonBs = clean(vonBaustelle);
    const rueck = { id: uid(), artikelId, typ: "rueckgabe", menge: m, baustelle: vonBs,
      wer: clean(wer) || null, empfaenger: null, empfaengerId: null, einheitNr: null,
      zustand: zs, notiz, quelle: "transfer", transferId, ts };
    const aus = { id: uid(), artikelId, typ: "ausgabe", menge: m, baustelle: clean(nachBaustelle),
      wer: clean(wer) || null,
      // S42 : d'où il vient et qui l'y portait — le chemin du retour en litige.
      vonBaustelle: vonBs,
      absender: (absender && clean(absender.name)) || null,
      absenderId: (absender && clean(absender.empfaengerId)) || null,
      // Bloc 20 : qui REÇOIT — sur l'écriture d'arrivée, comme une Ausgabe.
      empfaenger: clean(empfaenger), empfaengerId: clean(empfaengerId) || null, einheitNr: null,
      // n°142 : « depot » par défaut — le receveur est sur l'AUTRE chantier,
      // il confirmera (ou refusera) sa réception. « direkt » reste possible,
      // mais il faut le demander : c'est l'exception, plus la règle muette.
      uebergabeArt: clean(uebergabeArt) || "depot", zustand: zs,
      fotoId: fotoId || null, fotoName: clean(fotoName) || null,
      notiz, quelle: "transfer", transferId, ts };
    const audit = [...S.audit, { id: uid(), aktion: "material_transfer", zielId: transferId,
      artikelId, artikel: artikel.name, menge: m, wer: clean(wer) || null, grund: clean(grund),
      vonBaustelle: clean(vonBaustelle), nachBaustelle: clean(nachBaustelle),
      // Bloc 20 : la documentation complète du transfert.
      empfaenger: clean(empfaenger), zustand: zs,
      empfaengerGeplant: empfaengerGeplant == null ? null : !!empfaengerGeplant,
      abweichungGrund: clean(abweichungGrund) || null,
      fotoId: fotoId || null, fotoName: clean(fotoName) || null,
      vorher: { baustelle: clean(vonBaustelle) }, nachher: { baustelle: clean(nachBaustelle) },
      ts, daten: { rueck: { ...rueck }, aus: { ...aus } } }];
    await sSet(MATERIAL_KEY, { ...S, bewegungen: [...S.bewegungen, rueck, aus], audit });
    await logEreignis({ domaene: "material", aktion: "transfer", akteur: clean(wer) || "Material",
      grund: clean(grund), vorher: clean(vonBaustelle), nachher: clean(nachBaustelle),
      ref: transferId, dateien: fotoId ? [fotoId] : null,
      details: { artikel: artikel.name, menge: m, empfaenger: clean(empfaenger), zustand: zs,
        empfaengerGeplant: empfaengerGeplant == null ? null : !!empfaengerGeplant,
        abweichungGrund: clean(abweichungGrund) || null } });
    // n°142, seconde face : `bewegungBuchen` prévient le destinataire d'une
    // Ausgabe (`materialAusgegebenNotif`) ; le transfert, lui, ne prévenait
    // PERSONNE. Le matériel changeait de chantier et de responsable sans que
    // l'intéressé l'apprenne — il le découvrait dans « NOCH BEI MIR ».
    if (aus.empfaengerId)
      materialMelden(materialAusgegebenNotif(aus.empfaengerId, {
        artikel: artikel.name, artikelId, menge: `${m} ${artikel.einheit || "Stück"}`, baustelle: aus.baustelle,
      }));
    return { transferId, rueck, aus };
  },

  /** STORNO d'une Ausgabe (cahier §8) : « annulation d'une Ausgabe avec retour
   *  au stock ». L'écriture d'origine RESTE (marquée storniert — un statut ne
   *  disparaît pas), un mouvement compensatoire ramène la menge au Lager. */
  async ausgabeStornieren(id, wer, grund, { rolle, schreibRechte } = {}) {
    // BUGS-947 · S176-8 — LE MOIS CLOS, QUE SON CHEMIN DE RETOUR DEMANDAIT
    // DEJA. `stornoAufheben` refuse un mois clos ; cette porte, qui POSE le
    // storno, ne le refusait pas. Un storno pouvait donc etre ECRIT dans un
    // mois deja paye — il en change la valeur du stock — et ne pouvait PLUS
    // etre leve ensuite, puisque la levee, elle, refuse le mois clos. Une
    // ecriture sans chemin de retour : exactement ce que la clause 232
    // interdit. Le mois se lit a Berlin (R1-12).
    //
    //
    // LE DROIT. Poser un storno RAMENE de la marchandise au Lager et change la
    // valeur du stock : la porte demande la meme autorite que les quatre
    // portes de l'argent. La ligne etait d'abord restee dehors parce qu'elle
    // aurait refuse les SEIZE appels sans role de bancs hors perimetre ; la
    // coordination a etendu le perimetre a ces quatre fichiers, les seize
    // appels portent leur role, et la garde entre ici, a sa place.
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt || alt.typ !== "ausgabe") throw new Error("Ausgabe nicht gefunden");
    await monatSperrePruefen(alt.ts, "Storno");
    if (alt.storniert) return alt; // idempotent
    // BA-05 · B2 (AUDIT-MAT) : une Ausgabe déjà `fehlgeschlagen` est déjà rentrée
    // (contre-écriture « fehlschlag »). Le Storno la remboursait une seconde fois en
    // soldant la sortie SUIVANTE du même homme sur la même Baustelle.
    if (alt.fehlgeschlagen) throw new Error("Diese Buchung ist storniert oder fehlgeschlagen — erst aufheben, dann korrigieren");
    if (!clean(grund)) throw new Error("Der Grund des Stornos ist Pflicht");
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    const stand = stornoStand(artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch }), alt, S.bewegungen); // 27.10.2026 · audit n°1 — le chantier VU PAR CETTE sortie (`stornoStand`, logic.js)
    const key = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(alt.baustelle));
    const draussen = key ? stand.jeBaustelle[key] : 0;
    const m = Math.min(zahl(alt.menge), draussen);
    if (!(m > 0)) throw new Error("Nichts mehr draußen — bereits zurückgebucht");
    const ts = new Date().toISOString();
    const storniert = { ...alt, storniert: true, storniertGrund: clean(grund),
      storniertVon: clean(wer) || null, storniertTs: ts };
    const rueck = { id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: m,
      baustelle: alt.baustelle, wer: clean(wer) || null, einheitNr: alt.einheitNr || null,
      zustand: "einsatzbereit", notiz: `Storno der Ausgabe — ${clean(grund)}`,
      quelle: "storno", stornoVon: id, ts };
    const audit = [...S.audit, { id: uid(), aktion: "ausgabe_storniert", zielId: id,
      bewegungId: rueck.id, artikelId: alt.artikelId, artikel: artikel && artikel.name,
      baustelle: alt.baustelle, menge: m, wer: clean(wer) || null, grund: clean(grund),
      vorher: { status: "auf Baustelle" }, nachher: { status: "storniert", imLager: true },
      ts, daten: { ausgabe: { ...storniert }, rueck: { ...rueck } } }];
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: [...S.bewegungen.map((b) => (b.id === id ? storniert : b)), rueck], audit });
    await logEreignis({ domaene: "material", aktion: "ausgabe_storniert", akteur: clean(wer) || "Material",
      grund: clean(grund), vorher: "auf Baustelle", nachher: "storniert",
      ref: id, details: { artikel: artikel && artikel.name, menge: m, baustelle: alt.baustelle } });
    // 17.10.2026 (BUGS-947 · train 4, N1) — LA DECISION PREVIENT CELUI
    // QU'ELLE TOUCHE : l'homme qui portait la sortie apprend que son materiel
    // est recompte au Lager, et pourquoi. Id deterministe : un rejeu remplace
    // l'avis, il ne l'empile pas. Une sortie sans porteur nomme (pas
    // d'empfaengerId) n'a personne a prevenir au-dela des acteurs du geste.
    if (clean(storniert.empfaengerId))
      void materialMelden({ id: `mat-storno:${id}`, an: "ma:" + clean(storniert.empfaengerId),   // NUIT 21.11 · règle du train n°1 : la cloche part en tâche de fond, le Storno ne l'attend pas (une cloche muette figeait le geste ET la file du module)
        typ: "material_storno", prioritaet: "info", // 27.10.2026 · audit n°14 — « normal » n'est pas du vocabulaire (info / wichtig / kritisch)
        titel: "Ausgabe storniert",
        text: `${(artikel && artikel.name) || ""} · ${alt.baustelle || ""} — ${clean(grund)}`,
        ziel: { tab: "material" } });
    return { storniert, rueck };
  },

  async qrEinzelKategorieSetzen(kategorie, aktiv, wer, clientRequestId = null) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const vorher = !!(S.qrEinzelKategorien || {})[kategorie];
    // ============================================================
    //  24.10.2026 · GATE SWEEP ① — LE REGLAGE NE DOUBLAIT PAS, SON JOURNAL SI.
    //
    //  Le bloc ci-dessous a raison sur le REGLAGE : il POSE une valeur
    //  (`[kategorie]: !!aktiv`), il n'empile rien, et reposer la meme valeur
    //  ne double aucun reglage. Mais l'appel empile DEUX FOIS ailleurs : une
    //  ligne de plus dans le journal prive `audit` et une ligne de plus au
    //  Verlauf. Mesure du banc : deux departs du meme clic laissent 2 lignes
    //  « qr_einzel_kategorie » pour un doigt qui a appuye une fois. Ce
    //  journal-la est ce qui dit QUI a decide qu'un pan du Lager se compte
    //  piece par piece : le lire double, c'est lire deux decisions.
    //
    //  LA CLEF VIENT DE L'EMETTEUR (`clientRequestId`, l'idiome de la maison
    //  — `zeitbefundRepository.abrechnungNachtragen`, zeitbefund/repository.js
    //  l.992-999) et se relit DANS le journal prive, qui est le magasin de
    //  cette porte. Sans clef, le comportement d'hier tient : la ligne
    //  « unveraendert » se pose et se nomme (doctrine K1690).
    // ============================================================
    const ruf = clean(clientRequestId) || null;
    if (ruf && (S.audit || []).some((a) => a
      && a.aktion === "qr_einzel_kategorie" && a.clientRequestId === ruf))
      return S.qrEinzelKategorien || {};
    // 17.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC EST NOMME, PAS AVALE. J'ai
    // voulu le refuser ici ; le banc A13 tient la regle en clair : « on
    // n'invente pas un changement qui n'a pas eu lieu, et on ne cache pas
    // l'ecriture non plus — elle est nommee unveraendert ». C'est la doctrine
    // K1690 de la cascade (`baustelleCascade.js` : nommee, pas effacee du
    // recit), et elle vaut ici pour la meme raison : l'ecriture POSE une
    // valeur (`[kategorie]: !!aktiv`), elle n'empile rien — reposer la meme
    // valeur ne double aucun reglage, et le journal dit que le doigt a
    // appuye sans que la maison change.
    const qrEinzelKategorien = { ...S.qrEinzelKategorien, [kategorie]: !!aktiv };
    const audit = [...S.audit, { id: uid(), aktion: "qr_einzel_kategorie", kategorie, aktiv: !!aktiv,
      wer: clean(wer) || null, clientRequestId: ruf, ts: new Date().toISOString() }];
    await sSet(MATERIAL_KEY, { ...S, qrEinzelKategorien, audit });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) :
    // DÉCISION MUETTE réparée. Ce réglage décide si une catégorie entière
    // est suivie PIÈCE PAR PIÈCE (QR par unité) ou en vrac : l'éteindre
    // change la façon dont tout un pan du Lager est compté, et le module ne
    // le rangeait que dans son journal PRIVÉ (`audit`), invisible à l'écran
    // Verlauf. Cahier §1 : ancien → nouveau, la personne, l'horodatage.
    await logEreignis({ domaene: "material", aktion: "qr_einzel_kategorie_gesetzt",
      akteur: clean(wer) || null, ref: kategorie,
      vorher: vorher ? "aktiv" : "inaktiv", nachher: aktiv ? "aktiv" : "inaktiv",
      details: { kategorie, aktiv: !!aktiv, unveraendert: vorher === !!aktiv } });
    return qrEinzelKategorien;
  },

  /** Mitarbeiter reicht eine Rückgabe mit Foto ein. Der Bestand bleibt bis zur
   * Freigabe unverändert. */
  async rueckgabeEinreichen({ artikelId, baustelle, menge, maId, maName, fotoId, fotoName, notiz, zustand, einheitNr, clientRequestId = null }) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = S.inventar.find((a) => a.id === artikelId);
    if (!artikel) throw new Error("Artikel nicht gefunden");
    const unit = einheitZahl(einheitNr);
    const m = unit ? 1 : zahl(menge);
    if (!(m > 0)) throw new Error("Menge muss größer 0 sein");
    const offen = meinMaterial(S.inventar, S.bewegungen, maName)
      .find((x) => x.artikelId === artikelId && normName(x.baustelle) === normName(baustelle));
    const rgId = clean(clientRequestId) || uid(), schonDa = S.rueckgaben.find((r) => r && r.id === rgId) || null; if (schonDa && schonDa.status !== "pruefung") return schonDa; /* A6 24.12 : la réponse perdue puis un second clic renvoient la MÊME Rückgabe (l'id est la clef de la porte) — elle ne compte ni ne s'écrit deux fois */ const pending = offeneRueckgabeMenge(mitWartenden(ohneUngesendete(mitGesendeten(S.rueckgaben), nichtGesendetIds(ausstandEintrag(MATERIAL_KEY)))).filter((r) => r && r.id !== rgId), { artikelId, baustelle, maId, maName });   // K1-MATERIAL-FIX : + ce que CE poste a déjà remis par la porte étroite ; -2 : moins ce qui n'est que garé (le MA la redonne)
    { const f = stueckRestFehler(artikel, m, offen ? Math.max(0, offen.menge - pending) : 0); if (f) throw new Error(f); }   // P004-01 : une pièce se rend entière (une longueur garde ses décimales) — §17.22 : juge de FAMILLE ; verdict A …2zfy : le reste exact d'une ancienne demi-pièce rentre
    if (!clean(baustelle)) throw new Error("Baustelle wählen");
    if (!clean(maName)) throw new Error("Mitarbeiter fehlt");
    if (!fotoId) throw new Error("Foto der Rückgabe ist Pflicht");
    if (!offen || m > Math.max(0, offen.menge - pending))
      throw new Error("Rückgabemenge ist höher als die noch zugeordnete Menge"); const einheitProblem = einheitFehler({ artikel, artikelId, einheitNr: unit, typ: "rueckgabe", baustelle }, S.bewegungen); if (einheitProblem) throw new Error(einheitProblem); // 27.10.2026 · audit n°8 ① — le registre de l'unité est lu DÈS le dépôt
    const neu = {
      id: rgId, artikelId, baustelle: clean(baustelle), menge: m,
      maId: clean(maId) || null, maName: clean(maName), fotoId, einheitNr: unit,
      fotoName: clean(fotoName) || "Material-Rückgabe.jpg", notiz: clean(notiz) || null,
      zustand: clean(zustand) || "einsatzbereit",
      status: "pruefung", createdAt: new Date().toISOString(),
    };
    const audit = [...S.audit, {
      id: uid(), aktion: "rueckgabe_eingereicht", zielId: neu.id,
      artikelId, artikel: artikel.name, kategorie: artikel.kategorie || null,
      baustelle: neu.baustelle, menge: m, maId: neu.maId, wer: neu.maName,
      zustand: neu.zustand, notiz: neu.notiz, fotoId: neu.fotoId,
      fotoName: neu.fotoName, vorher: { status: "bei Mitarbeiter" },
      nachher: { status: "Rückgabe in Prüfung" }, ts: neu.createdAt,
      daten: { ...neu, artikelName: artikel.name, einheit: artikel.einheit || "Stück" },
    }];
    const meldeVerlauf = { domaene: "material", aktion: "rueckgabe_eingereicht",
      akteur: neu.maName, ref: neu.id,
      vorher: "bei Mitarbeiter", nachher: "Rückgabe in Prüfung",
      grund: neu.notiz || null, dateien: neu.fotoId ? [neu.fotoId] : null,
      details: { artikel: artikel.name, artikelId, menge: m, einheitNr: unit,
        baustelle: neu.baustelle, zustand: neu.zustand, maId: neu.maId } }; const meldeNotiz = { artikel: artikel.name, menge: m, baustelle: neu.baustelle, maName: neu.maName, ...(rgPruefungGlockeAn() ? { rgId: neu.id } : {}) };
    const tuer = schonDa ? { gesendet: true, schon: true } : !DEMO && istTeamModus() ? await rueckgabeZuerstGelegt({ rueckgabe: neu, audit: audit[audit.length - 1], meldung: { verlauf: meldeVerlauf, notiz: meldeNotiz } }) : null; if (tuer && tuer.gesendet) nachTuerFrisch(); const wartet = !!(tuer && tuer.netz) && ausstehendMerken(neu, audit[audit.length - 1]); if (!(tuer && tuer.gesendet) && !wartet) await sSet(MATERIAL_KEY, { ...S, rueckgaben: [...S.rueckgaben, neu], audit });   // K1-BAU-MAT3 (M2) : Netzfehler → eigene Ausstandsliste, nie der ganze Schlüssel ;   // K1-MATERIAL-FIX 31.10 (Teil A, #43 6541398645) : la porte étroite (20261031151000) n'écrit que CETTE Rückgabe sur la valeur du serveur ; porte absente ou réseau coupé : le chemin d'avant (clé entière, file)
    // 11.09.2026 — « l'app doit être programmée de telle sorte que TOUT soit
    // documentable ». Le dépôt d'une Rückgabe était l'une des trois écritures
    // de ce module qui n'atteignaient que l'`audit` INTERNE : la décision
    // (`rueckgabe_entschieden`) avait sa ligne au journal universel, la
    // demande n'en avait aucune. Six mois plus tard, on lisait la réponse sans
    // jamais trouver la question. (Voir l'en-tête l.24 : `audit` sert le
    // module, `logEreignis` sert la maison — les deux, pas l'un OU l'autre.)
    if (!wartet) await logEreignis({ ...meldeVerlauf, aktion: "rueckgabe_eingereicht" });   // r363.6 (K1-BAU-3636-A) : le code reste LITTÉRAL dans la porte — le balayage du Verlauf (aktionen-balayage.js) ne lit que `aktion:` DANS `logEreignis(…)` ; par la variable seule, le code vivant passait pour mort sans être historique
    if (wartet) ausstehendMeldungSetzen(neu.id, { verlauf: meldeVerlauf, notiz: meldeNotiz }); else materialMelden(rgPruefungGlocke(meldeNotiz)); if (wartet) return { ...neu, wartetAufNetz: true }; if (!(tuer && tuer.gesendet) && nichtGesendetIds(ausstandEintrag(MATERIAL_KEY)).has(neu.id)) return { ...neu, nichtGesendet: true };   // K1-MATERIAL-FIX-2 : restée sur l'appareil — l'écran ne dit pas « eingereicht »
    return neu;
  },

  /** Nur die Freigabe erzeugt die tatsächliche QR-Rückgabe und aktualisiert
   * damit Lager, Radar, Verlauf und Einsatzplan gleichzeitig. */
  async rueckgabeEntscheiden({ id, status, wer, notiz, rolle, schreibRechte }) {
    // BUGS-947 · S177-1 — LE DROIT. Freigeber une Rückgabe ECRIT un mouvement
    // de stock ET DECHARGE un homme de ce qu'il portait : c'est, des deux
    // cotes, une ecriture de valeur. Elle demande donc la meme autorite que
    // les quatre portes de l'argent. (La ligne attendait que les appels des
    // bancs hors perimetre recoivent un role ; la coordination a etendu le
    // perimetre, les 21 appels le portent, la garde entre.)
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    if (status !== "akzeptiert" && status !== "abgelehnt") throw new Error("Ungültige Entscheidung");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.rueckgaben.find((r) => r.id === id);
    if (!alt) throw new Error("Rückgabe nicht gefunden");
    if (alt.status !== "pruefung") { if (alt.status === status) return alt; throw new Error(alt.status === "akzeptiert" ? "Rückgabe wurde bereits freigegeben — Entscheidung unter „Zuletzt entschieden“ ändern" : "Rückgabe wurde bereits abgelehnt — Entscheidung unter „Zuletzt entschieden“ ändern"); } // idempotent pour le MÊME geste ; P084-03 : la décision contraire d'un onglet périmé se refuse, elle ne se tait plus
    // BUGS-947 · S177-1 — LE MOIS CLOS. Freigeber une Rueckgabe ECRIT un
    // mouvement de stock, donc de la valeur : c'est exactement ce que les
    // quatre portes de l'ARGENT refusent dans un mois deja paye. Le mois est
    // celui de la SOUMISSION (la date du geste de l'homme), lu a Berlin.
    await monatSperrePruefen(alt.createdAt || alt.ts, "Rückgabe entscheiden");
    const ts = new Date().toISOString();
    const pruefer = clean(wer) || null;
    const pruefNotiz = clean(notiz) || null;
    if (status === "abgelehnt" && !pruefNotiz) throw new Error("Der Grund der Ablehnung ist Pflicht");   // BA-05 · S-066 n°19 : l'écran le demande, la porte le redit
    // Verrou anti-double-retour : si entre-temps un retour direct a déjà été
    // booké (ou une autre Prüfung freigegeben), la menge encore dehors peut
    // être inférieure — on refuse plutôt que de créer zurück > ausgegeben.
    if (status === "akzeptiert") {
      const artikelJetzt = S.inventar.find((a) => a.id === alt.artikelId);
      const standJetzt = artikelStand(artikelJetzt, S.bewegungen, { verbrauch: S.verbrauch });
      const key = Object.keys(standJetzt.jeBaustelle).find((k) => normName(k) === normName(alt.baustelle));
      const nochDraussen = key ? standJetzt.jeBaustelle[key] : 0;
      if ((mengeZahl(alt.menge) || 0) > nochDraussen)
        throw new Error("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen");
      // BUGS-947 · S177-1 — ET COMBIEN CET HOMME-LA TIENT-IL ENCORE ?
      // Le verrou ci-dessus ne pesait que le TOTAL du chantier. Deux hommes
      // servis sur la meme Baustelle, et la Rueckgabe PERIMEE de A passait
      // contre la quantite que B tient encore : A etait decharge de ce que B
      // porte, et B restait debiteur d'une marchandise rentree. Le refus est
      // le MEME mot que celui du total — « deja rebooke, refusez la
      // Rueckgabe » — parce que c'est la meme cause vue de plus pres.
      const mein = traegerBestand(S.bewegungen, {
        artikelId: alt.artikelId, baustelle: alt.baustelle,
        gesamtDraussen: nochDraussen, maId: alt.maId, maName: alt.maName });
      if (mein != null && (mengeZahl(alt.menge) || 0) > mein)
        throw new Error("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen");
      if (alt.einheitNr != null) {
        const saldo = einheitSaldo(alt.artikelId, alt.einheitNr, S.bewegungen);
        // 27.10.2026 · audit n°5 — LA fonction de l'unité (storno/Fehlschlag écartés avec leur contre-écriture), plus une somme recopiée ici.
        if (saldo <= 0) throw new Error("Diese QR-Einheit ist bereits im Lager — Rückgabe bitte ablehnen");
      }
    }
    const entschieden = { ...alt, status, pruefer, pruefNotiz, pruefTs: ts };
    const rueckBewegung = status === "akzeptiert" ? {
      id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: alt.menge,
      baustelle: alt.baustelle, wer: alt.maName, empfaenger: null, empfaengerId: null,
      einheitNr: alt.einheitNr || null,
      zustand: alt.zustand || "einsatzbereit", notiz: alt.notiz || null,
      fotoId: alt.fotoId || null, fotoName: alt.fotoName || null,
      rueckgabeEingereichtTs: alt.createdAt || null,
      pruefer, pruefNotiz, pruefTs: ts,
      ts, quelle: "rueckgabe_pruefung", rueckgabeId: alt.id, freigegebenVon: pruefer,
    } : null;
    const bewegungen = rueckBewegung ? [...S.bewegungen, rueckBewegung] : S.bewegungen;
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    const audit = [...S.audit, {
      id: uid(), aktion: status === "akzeptiert" ? "rueckgabe_freigegeben" : "rueckgabe_abgelehnt",
      zielId: alt.id, bewegungId: rueckBewegung && rueckBewegung.id,
      artikelId: alt.artikelId, artikel: artikel && artikel.name,
      baustelle: alt.baustelle, menge: alt.menge, maId: alt.maId, maName: alt.maName,
      wer: pruefer, zustand: alt.zustand || "einsatzbereit",
      notiz: alt.notiz || null, pruefNotiz, fotoId: alt.fotoId || null,
      fotoName: alt.fotoName || null, ts,
      vorher: { status: "Rückgabe in Prüfung", rueckgabe: { ...alt } },
      nachher: { status: status === "akzeptiert"
        ? ((alt.zustand === "defekt") ? "defekt" : "im Lager") : "Rückgabe abgelehnt",
        bewegung: rueckBewegung ? { ...rueckBewegung } : null },
      daten: { rueckgabe: { ...entschieden }, bewegung: rueckBewegung ? { ...rueckBewegung } : null },
    }];
    await sSet(MATERIAL_KEY, { ...S, bewegungen,
      rueckgaben: S.rueckgaben.map((r) => r.id === id ? entschieden : r), audit });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) :
    // DÉCISION MUETTE réparée. C'est la seule porte qui DÉCHARGE un homme du
    // matériel qu'il porte encore (acceptée) ou le lui LAISSE au dos
    // (refusée) : la trace la plus relue du module, et elle n'existait que
    // dans le journal PRIVÉ `audit`. n°296 disait déjà « le registre tait la
    // décharge » ; le journal universel la tait aussi.
    // Cahier §1 : ancien → nouveau statut, motif du contrôleur, personne.
    await logEreignis({ domaene: "material",
      aktion: status === "akzeptiert" ? "rueckgabe_freigegeben" : "rueckgabe_abgelehnt",
      akteur: pruefer, ref: id,
      vorher: "pruefung", nachher: status, grund: pruefNotiz,
      dateien: alt.fotoId ? [alt.fotoId] : null,
      details: { artikelId: alt.artikelId || null, artikel: (artikel && artikel.name) || null,
        menge: alt.menge ?? null, baustelle: alt.baustelle || null,
        maId: alt.maId || null, maName: alt.maName || null,
        einheitNr: alt.einheitNr ?? null, zustand: alt.zustand || "einsatzbereit",
        bewegungId: rueckBewegung ? rueckBewegung.id : null } });
    rgPruefungGlockeWeg(id); if (alt.maId) materialMelden(materialRueckgabeEntschiedenNotif(alt.maId, {
      artikel: artikel && artikel.name, status, notiz: clean(notiz) || null,
    }));
    return entschieden;
  },

  /** « Rückgängig » nach einer Ablehnung (JUMEAU-1, 25.12.2026) : die Rückgabe steht wieder in der Prüfung, wie vorher. Eine Ablehnung bucht nichts, also bewegt auch das Zurücknehmen keinen Bestand. `entschieden: "akzeptiert"` (A4) : dasselbe nach einer Annahme, die gebuchte Rückgabe geht mit heraus, aber nur, solange das Material noch im Lager liegt.
   *  Nur die Entscheidung, die gerade gemeint ist (pruefTs) ; hat inzwischen jemand neu entschieden, bleibt dessen Entscheidung. Die erste Zeile im Audit bleibt stehen, eine zweite kommt dazu. */
  async rueckgabeAblehnungZurueck({ id, pruefTs, wer, grund, rolle, schreibRechte, entschieden = "abgelehnt" }) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte); if (rechtFehler) throw new Error(rechtFehler);
    if (!clean(grund)) throw new Error("Der Grund der Aufhebung ist Pflicht"); const ja = entschieden === "akzeptiert";
    const S = norm(await sGet(MATERIAL_KEY, null)), alt = S.rueckgaben.find((r) => r.id === id); if (!alt) throw new Error("Rückgabe nicht gefunden");
    if (alt.status !== (ja ? "akzeptiert" : "abgelehnt") || alt.pruefTs !== pruefTs || alt.ersteEntscheidung) throw new Error("Über diese Rückgabe wurde inzwischen neu entschieden.");
    await monatSperrePruefen(alt.pruefTs || alt.createdAt || alt.ts, "Rückgabe neu entscheiden");
    const { pruefer: _p, pruefNotiz: _n, pruefTs: _t, ...rest } = alt, neu = { ...rest, status: "pruefung" }, artikel = S.inventar.find((a) => a.id === alt.artikelId), wer2 = clean(wer) || null, ts = new Date().toISOString(), rueck = ja ? S.bewegungen.find((b) => b.quelle === "rueckgabe_pruefung" && b.rueckgabeId === id) : null; if (rueck && ((rueck.zustand !== "defekt" && (zahl(rueck.menge) || 0) > artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch }).imLager) || (rueck.einheitNr != null && einheitSaldo(rueck.artikelId, rueck.einheitNr, S.bewegungen) > 0))) throw new Error("Diese Menge ist nicht im Lager verfügbar");
    const audit = [...S.audit, { id: uid(), aktion: ja ? "rueckgabe_annahme_zurueck" : "rueckgabe_ablehnung_zurueck", zielId: id, bewegungId: rueck ? rueck.id : null, artikelId: alt.artikelId, artikel: artikel && artikel.name, baustelle: alt.baustelle, menge: alt.menge, maId: alt.maId, maName: alt.maName, wer: wer2, notiz: clean(grund), ts,
      vorher: { status: ja ? "Rückgabe angenommen" : "Rückgabe abgelehnt", rueckgabe: { ...alt }, ...(rueck ? { bewegung: { ...rueck } } : {}) }, nachher: { status: "Rückgabe in Prüfung", bewegung: null }, daten: { rueckgabe: { ...neu }, bewegung: null } }];
    await sSet(MATERIAL_KEY, { ...S, ...(rueck ? { bewegungen: S.bewegungen.filter((b) => b.id !== rueck.id) } : {}), rueckgaben: S.rueckgaben.map((r) => (r.id === id ? neu : r)), audit });
    await logEreignis({ domaene: "material", aktion: ja ? "rueckgabe_annahme_zurueck" : "rueckgabe_ablehnung_zurueck", akteur: wer2, ref: id, vorher: alt.status, nachher: "pruefung", grund: clean(grund), details: { artikelId: alt.artikelId || null, menge: alt.menge ?? null, baustelle: alt.baustelle || null, maId: alt.maId || null } });
    if (alt.maId) materialMelden({ an: `ma:${alt.maId}`, id: `material-rueckgabe-wieder-offen:${id}:${pruefTs}`, typ: "material_rueckgabe_wieder_offen", prioritaet: "info", titel: "Material-Rückgabe wird noch einmal geprüft", text: `${(artikel && artikel.name) || "Material"}: ${ja ? "Die Annahme" : "Die Ablehnung"} wurde zurückgenommen. Du musst nichts tun.`, ziel: { tab: "material" } });
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur R7 — LA SEULE PORTE QUI DÉCHARGE UN HOMME
   *  N'AVAIT PAS DE RETOUR (ronde-6-offen n°7, DIGNITÉ) :
   *
   *    « rueckgabeNeuEntscheiden({id, status, grund, wer}) : la Rückgabe
   *      akzeptiert/abgelehnt (repository.js:731) est la seule porte qui
   *      DECHARGE un homme du materiel qu il porte, et l onglet Prufung ne
   *      liste que `pruefung` (MaterialVerfolgung.jsx:77) — un refus errone
   *      laisse un homme debiteur. »
   *
   *  Un refus posé par erreur écrivait « toujours chez lui » — pour
   *  toujours : la carte quittait l'onglet Prüfung (qui ne lit que
   *  `status === "pruefung"`) et aucun écran ne la rouvrait. L'homme
   *  restait comptable d'un matériel qu'il avait rendu, photo à l'appui.
   *
   *  LE RETOUR NE RÉÉCRIT PAS L'HISTOIRE. La Rückgabe garde sa première
   *  décision (`ersteEntscheidung`, `ersterPruefer`), et l'`audit` garde
   *  les DEUX lignes. Ce qui change, c'est le STOCK :
   *   · akzeptiert → abgelehnt : le mouvement de retour est retiré (le
   *     matériel n'est jamais rentré) — et REFUSÉ s'il a bougé depuis,
   *     comme `fehlschlagAufheben` refuse plutôt que de fabriquer du stock ;
   *   · abgelehnt → akzeptiert : le retour est booké maintenant, sous les
   *     mêmes verrous anti-double-retour que la première décision.
   *
   *  Motif Pflicht (§ règle du 04.09), Verlauf avant → après, cloche au
   *  Mitarbeiter dont la charge change.
   *  ============================================================ */
  async rueckgabeNeuEntscheiden({ id, status, wer, grund, rolle, schreibRechte }) {
    // BUGS-947 · S177-2 — LE DROIT, et ici je corrige une erreur de mon
    // propre routage : j'avais annonce cette porte comme bloquee par les
    // memes appels que `rueckgabeEntscheiden`. Elle ne l'etait pas. Elle n'a
    // AUCUN appelant hors du perimetre de ce lot — la garde pouvait entrer
    // des le premier pas. Deux portes voisines ne partagent pas forcement
    // leurs appelants : on compte chacune.
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    if (status !== "akzeptiert" && status !== "abgelehnt") throw new Error("Ungültige Entscheidung");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.rueckgaben.find((r) => r.id === id);
    if (!alt) throw new Error("Rückgabe nicht gefunden");
    // Une Rückgabe ENCORE en Prüfung se DÉCIDE (`rueckgabeEntscheiden`), elle
    // ne se corrige pas : il n'y a pas de décision à démentir. Le message est
    // celui que cette même porte donne déjà à une décision impossible — une
    // phrase de plus serait une phrase de plus à traduire en cinq langues
    // (banc agenten-axe-r11-a8, « la dette des motifs de refus ne grandit pas »).
    if (alt.status === "pruefung") throw new Error("Ungültige Entscheidung");
    if (alt.status === status) return alt; // idempotent — pas de trace pour un non-geste
    // BUGS-947 · S177-2 — LE MOIS CLOS. Reviser une decision de Rueckgabe
    // AJOUTE ou RETIRE un mouvement de stock, donc de la valeur. Le mois est
    // celui de la decision qu'on dement, lu a Berlin.
    await monatSperrePruefen(alt.pruefTs || alt.createdAt || alt.ts, "Rückgabe neu entscheiden");
    // Le motif est Pflicht — même phrase, même autorité que `fehlschlagAufheben`.
    if (!clean(grund)) throw new Error("Der Grund der Aufhebung ist Pflicht");
    const ts = new Date().toISOString();
    const pruefer = clean(wer) || null;
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    let bewegungen;
    let bewegungId;
    if (status === "abgelehnt") {
      // Le retour booké redevient un non-événement : on le retire — mais
      // seulement s'il est encore là ET intact.
      const rueck = S.bewegungen.find((b) => b.quelle === "rueckgabe_pruefung" && b.rueckgabeId === id);
      // Si la contre-écriture n'est PLUS là (journal purgé par un
      // administrateur, par exemple), l'état visé — « rien n'est rentré » —
      // est déjà celui du stock : on aligne la pièce, on ne fabrique ni
      // n'efface aucun mouvement. Refuser ici laisserait au contraire une
      // Rückgabe « akzeptiert » que le stock dément.
      // BUGS-947 · S177-2 — « REFUSÉ S'IL A BOUGÉ » ETAIT PROMIS, PAS TENU.
      //
      // L'en-tete de cette porte dit, mot pour mot : « le mouvement de retour
      // est retiré […] et REFUSÉ s'il a bougé depuis, comme
      // `fehlschlagAufheben` refuse plutôt que de fabriquer du stock ». Or
      // RIEN ne le verifiait : la contre-ecriture partait sans un regard sur
      // le Lager. Si la marchandise rentree a ete RESSORTIE entre-temps,
      // retirer son retour fait descendre le Lager SOUS ZERO — du stock
      // detruit a partir de rien, le miroir exact du defaut de S176-7.
      //
      // La question est celle de `stornoAufheben`, mot pour mot : les pieces
      // que cette contre-ecriture a fait rentrer sont-elles ENCORE au Lager ?
      // (`artikelStand.imLager` est plancher a zero depuis la decision des 245
      // du 02.09 — un stand « sans la ligne » ne descendrait donc jamais sous
      // zero et ne mesurerait rien. On compare la QUANTITE au disponible.)
      if (rueck) {
        const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
        if (rueck.zustand !== "defekt" && (zahl(rueck.menge) || 0) > stand.imLager) // 27.10.2026 · audit n°10 — un retour defekt n'est jamais entré au disponible : le retirer ne lui prend rien
          throw new Error("Diese Menge ist nicht im Lager verfügbar");
      }
      bewegungId = rueck ? rueck.id : null;
      bewegungen = rueck ? S.bewegungen.filter((b) => b.id !== rueck.id) : S.bewegungen;
    } else {
      // Même verrou anti-double-retour que la première acceptation : on ne rend jamais plus que ce qui est encore dehors —
      // ni plus que ce que CET homme porte encore (27.10.2026 · audit n°3 : le verrou S177-1 manquait ici).
      const standJetzt = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
      const key = Object.keys(standJetzt.jeBaustelle).find((k) => normName(k) === normName(alt.baustelle));
      const nochDraussen = key ? standJetzt.jeBaustelle[key] : 0;
      if ((mengeZahl(alt.menge) || 0) > nochDraussen)
        throw new Error("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen"); const mein = traegerBestand(S.bewegungen, { artikelId: alt.artikelId, baustelle: alt.baustelle, gesamtDraussen: nochDraussen, maId: alt.maId, maName: alt.maName }); if (mein != null && (mengeZahl(alt.menge) || 0) > mein) throw new Error("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen");
      if (alt.einheitNr != null) {
        const saldo = einheitSaldo(alt.artikelId, alt.einheitNr, S.bewegungen);
        // 27.10.2026 · audit n°5 — LA fonction de l'unité, comme `rueckgabeEntscheiden` juste au-dessus.
        if (saldo <= 0) throw new Error("Diese QR-Einheit ist bereits im Lager — Rückgabe bitte ablehnen");
      }
      const rueckBewegung = { id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: alt.menge,
        baustelle: alt.baustelle, wer: alt.maName, empfaenger: null, empfaengerId: null,
        einheitNr: alt.einheitNr || null,
        zustand: alt.zustand || "einsatzbereit", notiz: alt.notiz || null,
        fotoId: alt.fotoId || null, fotoName: alt.fotoName || null,
        rueckgabeEingereichtTs: alt.createdAt || null,
        pruefer, pruefNotiz: clean(grund), pruefTs: ts,
        ts, quelle: "rueckgabe_pruefung", rueckgabeId: alt.id, freigegebenVon: pruefer };
      bewegungId = rueckBewegung.id;
      bewegungen = [...S.bewegungen, rueckBewegung];
    }
    const neu = { ...alt, status,
      // La PREMIÈRE décision reste lisible sur la pièce — corriger n'est pas
      // effacer (doctrine du module : « un statut ne disparaît pas »).
      ersteEntscheidung: alt.ersteEntscheidung || alt.status,
      ersterPruefer: alt.ersterPruefer || alt.pruefer || null,
      pruefer, pruefNotiz: clean(grund), pruefTs: ts,
      neuEntschiedenVon: pruefer, neuEntschiedenGrund: clean(grund), neuEntschiedenTs: ts };
    const audit = [...S.audit, { id: uid(), aktion: "rueckgabe_neu_entschieden", zielId: alt.id,
      bewegungId, artikelId: alt.artikelId, artikel: artikel && artikel.name,
      baustelle: alt.baustelle, menge: alt.menge, maId: alt.maId, maName: alt.maName,
      wer: pruefer, grund: clean(grund), ts,
      vorher: { status: alt.status, pruefer: alt.pruefer || null, pruefNotiz: alt.pruefNotiz || null },
      nachher: { status, pruefer, pruefNotiz: clean(grund) },
      daten: { rueckgabe: { ...neu } } }];
    await sSet(MATERIAL_KEY, { ...S, bewegungen,
      rueckgaben: S.rueckgaben.map((r) => (r.id === id ? neu : r)), audit });
    await logEreignis({ domaene: "material", aktion: "rueckgabe_neu_entschieden",
      akteur: pruefer || "Material", grund: clean(grund),
      vorher: alt.status, nachher: status,
      ref: id, dateien: alt.fotoId ? [alt.fotoId] : null,
      details: { artikelId: alt.artikelId || null, artikel: (artikel && artikel.name) || null,
        menge: alt.menge ?? null, baustelle: alt.baustelle || null,
        maId: alt.maId || null, maName: alt.maName || null,
        einheitNr: alt.einheitNr ?? null, bewegungId } });
    // L'homme dont la CHARGE change l'apprend — c'est le sujet même de ce geste.
    if (alt.maId) materialMelden(materialRueckgabeEntschiedenNotif(alt.maId, {
      artikel: artikel && artikel.name, status, notiz: clean(grund) }));
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — ARGENT ①. « La Menge d'une Ausgabe est
   *  GRAVÉE » (liste B du 04.09). Quatre cônes saisis au lieu de quatorze,
   *  et rien dans tout le dépôt ne pouvait corriger le chiffre : il fallait
   *  storner puis re-sortir — deux pièces là où il y a eu un geste, et une
   *  Übergabe déjà signée qu'on détruisait pour corriger une frappe.
   *
   *  LA CORRECTION NE RÉÉCRIT PAS L'HISTOIRE : la pièce garde sa première
   *  Menge (`mengeVorher`), le Verlauf porte avant → après, et la porte
   *  refuse plutôt que de fabriquer du stock — la doctrine du module.
   *  ============================================================ */
  async bewegungMengeKorrigieren(id, menge, grund, wer, { rolle, schreibRechte } = {}) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt) throw new Error("Buchung nicht gefunden");
    await monatSperrePruefen(alt.ts, "Menge korrigieren");
    if (!clean(grund)) throw new Error("Der Grund der Korrektur ist Pflicht");
    if (alt.einheitNr != null)
      throw new Error("Eine QR-Einheit ist immer genau 1 — hier gibt es keine Menge zu korrigieren");
    if (alt.storniert || alt.fehlgeschlagen)
      throw new Error("Diese Buchung ist storniert oder fehlgeschlagen — erst aufheben, dann korrigieren");
    // ============================================================
    //  DETTE DU 17.09.2026 — FERMÉE LE 11.11.2026 (revue c-material).
    //  UN TRANSFERT EST UNE OPÉRATION ÉCRITE EN DEUX LIGNES, ET CETTE
    //  PORTE N'EN VOYAIT QU'UNE.
    //
    //  LE CONSTAT, TEL QU'IL ÉTAIT ÉCRIT ICI. `transferBuchen` (l. ~1640)
    //  pose une Rückgabe sur la Baustelle source et une Ausgabe sur la
    //  cible, liées par `transferId` et portant la MÊME Menge. Corriger
    //  ici une seule des deux laissait l'autre à l'ancien chiffre : le
    //  stock gagnait (ou perdait) la différence d'une marchandise qui
    //  n'est jamais passée par le Lager, et aucun écran ne le disait.
    //  Les plafonds du dessous ne peuvent pas le voir — ils comptent la
    //  ligne jumelle comme du stock ordinaire.
    //
    //  POURQUOI C'EST POSSIBLE AUJOURD'HUI. Le correctif du 17.09 avait
    //  été retiré pour UNE raison, écrite ici : un refus NOMME sa raison,
    //  il faisait donc entrer une phrase allemande visible neuve, que le
    //  banc des six langues rougissait tant qu'elle n'avait pas ses cinq
    //  traductions. Cet obstacle N'EXISTE PLUS : depuis le 26.10 la maison
    //  ne parle QU'ALLEMAND (décision du propriétaire — `src/i18n.js` :
    //  « le texte allemand EST la clé », `tt` est l'identité, les cinq
    //  dictionnaires sont supprimés). La phrase ci-dessous ne doit plus
    //  ses traductions à personne.
    //
    //  CE QUE JE TRANCHE, ET POURQUOI (Proprietaire absent, 11.11). Des deux
    //  voies que cette dette nomme, je prends ① « la paire se refuse ».
    //  La correction jumelée (②) demande de peser les plafonds des DEUX
    //  côtés et de recalculer derrière la chaîne d'acceptation
    //  (`uebergabeBestaetigen` / `annahmeKorrigieren`) : c'est une règle
    //  neuve, pas une réparation, et une erreur y ÉCRIT du stock. Le refus,
    //  lui, ne peut rien casser et il DIT le fait. Le jour où le pupitre
    //  veut la correction jumelée, elle remplace cette ligne — rien d'autre
    //  à défaire. SIGNALÉ AVEC : il n'existe pas non plus de storno au
    //  niveau du TRANSFERT (`ausgabeStornieren` ne tient qu'une jambe).
    // ============================================================
    if (alt.transferId) throw new Error("Ein Transfer besteht aus zwei Buchungen (Rückgabe auf der Quelle, Ausgabe auf dem Ziel) — eine davon allein lässt sich nicht korrigieren"); const neuM = zahl(menge);
    if (!(neuM > 0)) throw new Error("Menge muss größer 0 sein");
    const altM = zahl(alt.menge) || 0;
    if (neuM === altM) return alt; // idempotent — pas de trace pour un non-geste
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    if (!artikel) throw new Error("Artikel nicht gefunden");
    const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
    const key = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(alt.baustelle));
    const draussen = key ? stand.jeBaustelle[key] : 0;
    const delta = neuM - altM;
    // Augmenter une Ausgabe prend du stock au Lager ; augmenter une Rückgabe
    // rend plus que ce qui est dehors. Les deux se refusent AVANT d'écrire.
    if (alt.typ === "ausgabe" && delta > stand.imLager)
      throw new Error("Diese Menge ist nicht im Lager verfügbar");
    if (alt.typ === "ausgabe" && delta < 0 && -delta > draussen)
      throw new Error("Auf dieser Baustelle liegt nicht so viel");
    if (alt.typ === "rueckgabe" && delta > draussen)
      throw new Error("Rückgabemenge ist höher als die noch zugeordnete Menge");
    // BUGS-947 · S177-3 — ABAISSER UNE RUECKGABE PREND DU STOCK AU LAGER.
    // Les trois plafonds ci-dessus pesaient tout sauf celui-la : une Rueckgabe
    // corrigee VERS LE BAS (« il n'en avait rendu que 2, pas 6 ») retire du
    // Lager les quatre pieces qu'il ne rapporte plus, et rien ne verifiait
    // qu'elles y sont encore. Le Lager pouvait passer sous zero — le meme
    // fantome que S177-2, par l'autre porte.
    if (alt.typ === "rueckgabe" && alt.zustand !== "defekt" && delta < 0 && -delta > stand.imLager) // 27.10.2026 · audit n°10 — abaisser un retour defekt ne prend rien au disponible
      throw new Error("Diese Menge ist nicht im Lager verfügbar");
    // BA-05 · B4 (AUDIT-MAT) : un Verlust / Schaden solde de la marchandise DEHORS —
    // on n'en perd pas plus qu'il n'en reste ; et le Verlust a baissé le Bestand à
    // l'écriture (`verlustBuchen`) : la correction le fait suivre (2 → 5 laissait
    // 3 pièces fantômes au Lager).
    const verlustArt = alt.typ === "verlust" || alt.typ === "schaden";
    if (verlustArt && delta > draussen)
      throw new Error("Auf dieser Baustelle liegt nicht so viel");
    const bestandNeu = alt.typ === "verlust"
      ? Math.round(Math.max(0, (zahl(artikel.bestand) || 0) - delta) * 100) / 100 : null;
    const ts = new Date().toISOString();
    const neu = { ...alt, menge: neuM,
      mengeVorher: alt.mengeVorher == null ? altM : alt.mengeVorher,
      mengeKorrigiertVon: clean(wer) || null, mengeKorrigiertGrund: clean(grund),
      mengeKorrigiertTs: ts };
    const audit = [...S.audit, { id: uid(), aktion: "bewegung_menge_korrigiert", zielId: id,
      artikelId: alt.artikelId, artikel: artikel.name, baustelle: alt.baustelle,
      menge: neuM, wer: clean(wer) || null, grund: clean(grund), ts,
      vorher: { menge: altM }, nachher: { menge: neuM }, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S,
      ...(bestandNeu != null ? { inventar: S.inventar.map((x) => (x.id === artikel.id ? { ...x, bestand: bestandNeu } : x)) } : {}),
      bewegungen: S.bewegungen.map((b) => (b.id === id ? neu : b)), audit });
    await logEreignis({ domaene: "material", aktion: "bewegung_menge_korrigiert",
      akteur: clean(wer) || "Material", grund: clean(grund),
      vorher: String(altM), nachher: String(neuM), ref: id,
      details: { artikelId: alt.artikelId, artikel: artikel.name, typ: alt.typ,
        baustelle: alt.baustelle || null, einheit: artikel.einheit || "Stück",
        empfaenger: alt.empfaenger || null } });
    // Celui qui PORTE la charge apprend qu'elle a changé — c'est son compte.
    if (alt.empfaengerId) materialMelden(materialAusgegebenNotif(alt.empfaengerId, {
      artikel: artikel.name, artikelId: alt.artikelId,
      menge: `${neuM} ${artikel.einheit || "Stück"} (vorher ${altM})`,
      baustelle: alt.baustelle }));
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — ARGENT ②. « Réception signée
   *  IRRÉVERSIBLE » (liste B). `uebergabeBestaetigen` refuse tout second
   *  passage (`if (alt.empfangBestaetigt || alt.annahme) return alt`) : un
   *  homme qui refuse par erreur, ou qui tape 2 au lieu de 12, écrit son
   *  compte pour toujours. Modelé MOT POUR MOT sur
   *  `rueckgabeNeuEntscheiden` : la première réponse reste lisible
   *  (`ersteAnnahme`), l'`audit` garde les deux lignes, et le STOCK est
   *  recalculé — l'ancienne contre-écriture est retirée, la nouvelle posée.
   *  ============================================================ */
  async annahmeKorrigieren(bewegungId, { annahme, mengeErhalten, grund } = {}, wer,
    { rolle, schreibRechte } = {}) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    if (!["voll", "teilweise", "abgelehnt"].includes(annahme)) throw new Error("Unbekannte Annahme");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === bewegungId);
    if (!alt || alt.typ !== "ausgabe") throw new Error("Übergabe nicht gefunden");
    // Une Übergabe SANS réponse se répond (`uebergabeBestaetigen`) ; elle ne
    // se corrige pas — il n'y a pas de décision à démentir.
    if (!alt.annahme) throw new Error("Diese Übergabe wurde noch nicht beantwortet — sie lässt sich nicht korrigieren");
    await monatSperrePruefen(alt.empfangBestaetigtTs || alt.ts, "Annahme korrigieren");
    if (!clean(grund)) throw new Error("Der Grund der Korrektur ist Pflicht");
    const gesamt = zahl(alt.menge) || 0;
    const erhalten = annahme === "voll" ? gesamt
      : annahme === "abgelehnt" ? 0
      : Math.min(gesamt, zahl(mengeErhalten) ?? 0);
    if (annahme === "teilweise" && !(erhalten > 0 && erhalten < gesamt))
      throw new Error("Teilannahme: erhaltene Menge zwischen 0 und der Ausgabemenge angeben");
    if (annahme === alt.annahme && erhalten === (zahl(alt.mengeErhalten) ?? null))
      return alt; // idempotent — pas de trace pour un non-geste
    const ts = new Date().toISOString();
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    // L'ancienne contre-écriture (le refusé/le reliquat) n'a plus lieu d'être :
    // elle est retirée si elle est ENCORE là et intacte. Si elle a disparu, on
    // n'invente rien — on aligne la pièce, comme `rueckgabeNeuEntscheiden`.
    const altRueck = S.bewegungen.find((b) =>
      (b.quelle === "annahme_abgelehnt" || b.quelle === "teilannahme") && b.annahmeVon === bewegungId);
    // 05.09.2026, S42 — la SECONDE contre-écriture d'un transfert (le reliquat
    // reposé EN LITIGE sur la Baustelle source) se retire avec la première :
    // corriger la réponse sans elle laisserait un litige fantôme sur A.
    // Elle ne se retire que TANT QU'ELLE EST INTACTE : si l'homme de A a déjà
    // répondu (Fehlschlag, Storno, annahme), la correction se refuse EN LE
    // DISANT — on ne dément pas en silence un geste déjà posé par un autre.
    const altStrittig = S.bewegungen.find((b) =>
      b.quelle === "transfer_strittig" && b.annahmeVon === bewegungId);
    if (altStrittig && (altStrittig.annahme || altStrittig.fehlgeschlagen || altStrittig.storniert))
      throw new Error("Der strittige Rücklauf auf der Quell-Baustelle wurde bereits verbucht — diese Annahme lässt sich nicht mehr korrigieren");
    // BUGS-947 · S177-4 — LA CONTRE-ECRITURE DU LAGER NE PART PAS SANS UN
    // REGARD. `altStrittig` (le reliquat en litige sur la Baustelle source)
    // etait verifie juste au-dessus ; `altRueck` — le refuse ou le reliquat
    // RENDU AU LAGER — partait sans aucun controle. Si cette marchandise
    // rentree a ete RESSORTIE depuis, la retirer fait descendre le Lager sous
    // zero. Et une contre-ecriture DEJA corrigee ou stornierte ne se dement
    // pas en silence : c'est la meme regle que pour `altStrittig`. La phrase
    // est celle que `bewegungMengeKorrigieren` emploie DEJA pour exactement ce
    // fait, et elle vit deja dans les cinq langues — la dette des motifs de
    // refus ne grandit pas (banc agenten-axe-r11-a8).
    //
    // ET LE DERNIER CAS, celui qui reste ouvert : une contre-ecriture dont la
    // MENGE a deja ete corrigee. Le stock est tenu par le plafond ci-dessous,
    // mais la TRACE manque — on dement encore en silence la correction d'un
    // autre. LA CORRECTION EST ECRITE ET PRETE : il manque sa phrase, et la
    // phrase manque ses cinq traductions dans `src/i18n*.js`, hors perimetre.
    //
    // ET LE DERNIER CAS : une contre-ecriture dont la MENGE a deja ete
    // corrigee par quelqu'un d'autre. Le stock est tenu par le plafond
    // ci-dessous, mais la TRACE manquait — la porte reecrivait par-dessus la
    // correction d'un tiers sans un mot, et un refus muet est la moitie du
    // defaut qu'on corrige.
    //
    // LA PHRASE A ETE PAYEE AVANT QUE LA LIGNE N'ENTRE, et dans cet ordre-la
    // parce que le banc des six langues l'impose : sa liste de dette est
    // plafonnee a DEUX entrees en dur, et un plafond de banc ne se monte pas.
    // Les cinq traductions vivent donc dans `src/i18n.auto.js` (posees par la
    // coordination, commit 329694862), et la phrase n'a rien a faire dans la
    // liste de dette puisqu'elle est traduite.
    if (altRueck && !altRueck.transferId && (altRueck.storniert || altRueck.fehlgeschlagen))
      throw new Error("Diese Buchung ist storniert oder fehlgeschlagen — erst aufheben, dann korrigieren");
    if (altRueck && !altRueck.transferId && altRueck.mengeKorrigiertTs)
      throw new Error("Die Menge der Gegenbuchung wurde bereits korrigiert — diese Annahme lässt sich nicht mehr ändern");
    const gestrichen = new Set([altRueck && altRueck.id, altStrittig && altStrittig.id].filter(Boolean));
    const ohneAlt = gestrichen.size ? S.bewegungen.filter((b) => !gestrichen.has(b.id)) : S.bewegungen;
    // Le reliquat d'un TRANSFERT n'a jamais touche le comptoir : il ne pese
    // donc pas sur le plafond du Lager (meme regle que S176-7). Et la question
    // est celle de `stornoAufheben` : les pieces que cette contre-ecriture a
    // fait rentrer sont-elles encore au Lager ? (`imLager` est plancher a
    // zero, donc on compare la QUANTITE au disponible, pas un stand negatif.)
    if (altRueck && !altRueck.transferId && !altStrittig) {
      const standJetzt = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
      if (altRueck.zustand !== "defekt" && (zahl(altRueck.menge) || 0) > standJetzt.imLager) // 27.10.2026 · audit n°10 — idem
        throw new Error("Diese Menge ist nicht im Lager verfügbar"); if (altRueck.fehltLautMa && (zahl(altRueck.menge) || 0) > standJetzt.defekt) throw new Error("Diese Menge ist nicht im Lager verfügbar"); // « fehlt » déjà tranché par le Lager : ne se retire plus
    }
    // BA-05 · B3 (AUDIT-MAT) : le reliquat se PLAFONNE à ce que cette sortie a
    // encore dehors (règle du n°312, mesure de `ausgabeStornieren`). Corriger en
    // « abgelehnt » une remise déjà rendue au comptoir remboursait une 2e fois ;
    // le reste négatif avalait la sortie suivante.
    const gewollt = Math.round(Math.max(0, gesamt - erhalten) * 100) / 100;
    const standK = stornoStand(artikelStand(artikel, ohneAlt, { verbrauch: S.verbrauch }), alt, ohneAlt);
    const keyK = Object.keys(standK.jeBaustelle).find((k) => normName(k) === normName(alt.baustelle));
    const draussenK = Math.max(0, keyK ? zahl(standK.jeBaustelle[keyK]) || 0 : 0);
    if (gewollt > 0 && !(draussenK > 0)) throw new Error("Nichts mehr draußen — bereits zurückgebucht");
    const zurueck = Math.round(Math.min(gewollt, draussenK) * 100) / 100;
    const zs = alt.empfangZustand || "einsatzbereit";
    // S42 : la correction repose le reliquat LÀ OÙ il doit être — au Lager
    // pour une sortie de comptoir, en litige sur la source pour un transfert.
    // Une seule règle, écrite deux fois nulle part : la même que
    // `uebergabeBestaetigen`.
    const korrVonBs = alt.quelle === "transfer"
      ? (clean(alt.vonBaustelle)
        || clean((S.bewegungen.find((b) => b.transferId && b.transferId === alt.transferId
          && b.typ === "rueckgabe" && b.quelle === "transfer") || {}).baustelle))
      : "";
    const korrStrittig = !!korrVonBs && zurueck > 0; const korrFehlt = !!alt.empfangRestFehlt && annahme === "teilweise" && !korrStrittig; // DÉCISION M1 « Teilannahme fehlt » : le reliquat manquant le reste à la correction
    const rueck = zurueck > 0 ? {
      id: uid(), artikelId: alt.artikelId, typ: "rueckgabe", menge: zurueck,
      baustelle: alt.baustelle, wer: clean(wer) || null, einheitNr: alt.einheitNr || null, // 27.10.2026 · audit n°6 — idem à la correction
      zustand: (korrFehlt || (!korrStrittig && (zs === "defekt" || zs === "beschaedigt"))) ? "defekt" : "einsatzbereit",
      notiz: `Annahme korrigiert — ${clean(grund)}`
        + (korrStrittig ? ` (strittig zurück auf ${korrVonBs}, nicht ins Lager)` : "") + (korrFehlt ? " (fehlt laut MA — gesperrt, nicht verfügbar, bis das Lager entscheidet)" : ""),
      quelle: annahme === "abgelehnt" ? "annahme_abgelehnt" : "teilannahme", ...(korrFehlt ? { fehltLautMa: true } : {}),
      annahmeVon: bewegungId, ts } : null;
    const strittigNeu = korrStrittig ? {
      id: uid(), artikelId: alt.artikelId, typ: "ausgabe", menge: zurueck,
      baustelle: korrVonBs, wer: clean(wer) || null, einheitNr: null,
      empfaenger: clean(alt.absender) || clean(alt.wer) || null,
      empfaengerId: clean(alt.absenderId) || null,
      uebergabeArt: "depot", zustand: zs,
      notiz: `Nicht angekommen aus Transfer ${korrVonBs} → ${clean(alt.baustelle)} — ${clean(grund)}`,
      quelle: "transfer_strittig", annahmeVon: bewegungId, transferId: alt.transferId || null,
      vonBaustelle: korrVonBs, absender: clean(alt.absender) || null,
      absenderId: clean(alt.absenderId) || null, ts } : null;
    const statusVorher = alt.annahme === "voll" ? "bei Mitarbeiter"
      : alt.annahme === "teilweise" ? "teilweise erhalten" : "abgelehnt";
    const statusNachher = annahme === "voll" ? "bei Mitarbeiter"
      : annahme === "teilweise" ? "teilweise erhalten" : "abgelehnt";
    const neu = { ...alt, annahme, mengeErhalten: erhalten,
      empfangBestaetigt: annahme !== "abgelehnt",
      // La PREMIÈRE réponse du salarié reste lisible sur la pièce.
      ersteAnnahme: alt.ersteAnnahme || alt.annahme,
      ersteMengeErhalten: alt.ersteMengeErhalten == null ? (alt.mengeErhalten ?? null) : alt.ersteMengeErhalten,
      annahmeKorrigiertVon: clean(wer) || null, annahmeKorrigiertGrund: clean(grund),
      annahmeKorrigiertTs: ts };
    const audit = [...S.audit, { id: uid(), aktion: "annahme_korrigiert", zielId: bewegungId,
      bewegungId: rueck ? rueck.id : null, artikelId: alt.artikelId,
      artikel: artikel && artikel.name, baustelle: alt.baustelle, menge: gesamt,
      mengeErhalten: erhalten, wer: clean(wer) || null, grund: clean(grund), ts,
      vorher: { status: statusVorher, annahme: alt.annahme, mengeErhalten: alt.mengeErhalten ?? null },
      nachher: { status: statusNachher, annahme, mengeErhalten: erhalten },
      daten: { ...neu, rueck: rueck ? { ...rueck } : null,
        strittig: strittigNeu ? { ...strittigNeu } : null } }];
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: [...ohneAlt.map((b) => (b.id === bewegungId ? neu : b)),
        ...(rueck ? [rueck] : []), ...(strittigNeu ? [strittigNeu] : [])],
      audit });
    await logEreignis({ domaene: "material", aktion: "annahme_korrigiert",
      akteur: clean(wer) || "Material", grund: clean(grund),
      vorher: statusVorher, nachher: statusNachher, ref: bewegungId,
      details: { artikelId: alt.artikelId, artikel: (artikel && artikel.name) || null,
        menge: gesamt, erhalten, abgelehnt: zurueck, baustelle: alt.baustelle || null,
        bewegungId: rueck ? rueck.id : null,
        strittigAuf: korrStrittig ? korrVonBs : null,
        strittigBei: strittigNeu ? strittigNeu.empfaenger : null } });
    materialMelden(materialUebergabeAnnahmeNotif({ artikel: artikel && artikel.name,
      annahme, menge: erhalten, mengeAbgelehnt: zurueck, notiz: clean(grund),
      baustelle: alt.baustelle, maName: alt.empfangBestaetigtVon || alt.empfaenger,
      zustand: zs })); if (strittigNeu) chargeGlocke(strittigNeu.empfaengerId, artikel, zurueck, korrVonBs); if (erhalten > (alt.annahme === "voll" ? gesamt : alt.annahme === "abgelehnt" ? 0 : (zahl(alt.mengeErhalten) || 0))) chargeGlocke(alt.empfaengerId, artikel, erhalten, alt.baustelle);   // n°81
    return neu;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — ARGENT ③. Le STORNO d'une Ausgabe est
   *  posé avec un motif, mais il n'avait AUCUN retour : storner la mauvaise
   *  ligne laissait une sortie « annulée » pour toujours et rendait au
   *  Lager une marchandise qui, elle, est bien sur le chantier. Frère
   *  jumeau de `fehlschlagAufheben` — même forme, mêmes refus.
   *  ============================================================ */
  async stornoAufheben(id, grund, wer, { rolle, schreibRechte } = {}) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = S.bewegungen.find((b) => b.id === id);
    if (!alt || alt.typ !== "ausgabe") throw new Error("Ausgabe nicht gefunden");
    if (!alt.storniert) return alt; // idempotent — pas de trace pour un non-geste
    await monatSperrePruefen(alt.storniertTs || alt.ts, "Storno aufheben");
    if (!clean(grund)) throw new Error("Der Grund der Aufhebung ist Pflicht");
    const artikel = S.inventar.find((a) => a.id === alt.artikelId);
    // La contre-écriture doit être encore là ET intacte : si le matériel a
    // bougé depuis, on refuse plutôt que de fabriquer du stock.
    const rueck = S.bewegungen.find((b) => b.quelle === "storno" && b.stornoVon === id);
    if (!rueck)
      throw new Error("Die Gegenbuchung dieses Stornos ist nicht mehr da — bitte von Hand korrigieren");
    // Lever le storno REMET la marchandise dehors : elle doit encore être au
    // Lager. Le stand courant compte la contre-écriture ; si elle n'y tient
    // plus, un autre mouvement l'a consommée entre-temps.
    const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
    if ((zahl(rueck.menge) || 0) > stand.imLager)
      throw new Error("Diese Menge ist nicht im Lager verfügbar");
    const ts = new Date().toISOString();
    const befreit = { ...alt };
    delete befreit.storniert; delete befreit.storniertGrund;
    delete befreit.storniertVon; delete befreit.storniertTs;
    befreit.stornoAufgehobenVon = clean(wer) || null;
    befreit.stornoAufgehobenGrund = clean(grund);
    befreit.stornoAufgehobenTs = ts;
    const audit = [...S.audit, { id: uid(), aktion: "ausgabe_storno_aufgehoben", zielId: id,
      bewegungId: rueck.id, artikelId: alt.artikelId, artikel: artikel && artikel.name,
      baustelle: alt.baustelle, menge: rueck.menge, wer: clean(wer) || null,
      grund: clean(grund), ts,
      vorher: { status: "storniert", storniertVon: alt.storniertVon || null,
        storniertGrund: alt.storniertGrund || null },
      nachher: { status: "auf Baustelle" }, daten: { ...befreit } }];
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: S.bewegungen.filter((b) => b.id !== rueck.id)
        .map((b) => (b.id === id ? befreit : b)), audit });
    await logEreignis({ domaene: "material", aktion: "ausgabe_storno_aufgehoben",
      akteur: clean(wer) || "Material", grund: clean(grund),
      vorher: `storniert (${alt.storniertVon || "?"}: ${alt.storniertGrund || "—"})`,
      nachher: "auf Baustelle", ref: id,
      details: { artikel: artikel && artikel.name, menge: rueck.menge,
        baustelle: alt.baustelle, bewegungId: rueck.id } });
    if (alt.empfaengerId) materialMelden(materialAusgegebenNotif(alt.empfaengerId, {
      artikel: artikel && artikel.name, artikelId: alt.artikelId,
      menge: `${rueck.menge} ${(artikel && artikel.einheit) || "Stück"}`,
      baustelle: alt.baustelle }));
    return befreit;
  },

  /** ============================================================
   *  04.09.2026, constructeur B — ARGENT ⑤. VERLUST et SCHADEN, deux types
   *  de mouvement NOMMÉS (liste B). Jusqu'ici, un outil perdu ou détruit sur
   *  le chantier n'avait qu'une issue : le rendre « einsatzbereit » au Lager
   *  (mensonge comptable) ou le laisser dehors au nom d'un homme pour
   *  l'éternité. Les deux types SOLDENT ce qui est dehors — l'homme n'en est
   *  plus comptable.
   *
   *  05.09.2026, S43 — LES DEUX TYPES NE SONT PAS LE MÊME MOUVEMENT D'ARGENT.
   *
   *  Le bloc du 04.09 faisait tomber le `bestand` pour les DEUX. Mesuré à
   *  l'écran sur `P-ART-ROTLICHT` : 2 unités sorties, 1 Schaden + 1 Verlust,
   *  Gesamtbestand 8 → **6**. Les deux pièces quittaient l'inventaire ; celle
   *  qui est cassée — physiquement posée sur l'étagère du dépôt, à réparer ou
   *  à jeter — n'était plus comptée nulle part : ni disponible, ni `defekt`,
   *  ni dehors. Le chef de dépôt ne pouvait plus voir qu'il la détient.
   *
   *  La maison a déjà tranché ce point le 09.08, dans `artikelStand` : « CE
   *  QUI EST CASSÉ N'EST PAS DISPONIBLE… L'objet EXISTE encore : on ne le
   *  fait pas disparaître de `bestand`, il est physiquement au dépôt et
   *  quelqu'un doit décider de le réparer ou de le jeter. Il sort du
   *  DISPONIBLE, c'est tout. » Un Schaden est une remise `defekt` saisie
   *  depuis le chantier ; il suit donc la MÊME loi.
   *
   *  DÉCISION : seul le VERLUST écrit le trou dans le `bestand` (la
   *  marchandise a disparu, personne ne l'a). Le SCHADEN déplace la pièce de
   *  `draußen` vers `defekt` : `bestand` intact, disponible en baisse, et
   *  l'unité n'est plus ré-attribuable en Ausgabe — `artikelStand.imLager`,
   *  l'autorité que `bewegungBuchen` interroge, l'exclut.
   *  ============================================================ */
  async verlustBuchen({ artikelId, art, baustelle, menge, grund, wer, fotoId, fotoName,
    empfaenger, empfaengerId, rolle, schreibRechte, einheitNr = null, meldungId = null, clientRequestId = null }) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    if (art !== "verlust" && art !== "schaden") throw new Error("Unbekannte Bewegung");
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = S.inventar.find((a) => a.id === artikelId);
    if (!artikel) throw new Error("Artikel nicht gefunden");
    if (!clean(baustelle)) throw new Error("Baustelle wählen");
    if (!clean(grund)) throw new Error(art === "verlust"
      ? "Der Grund des Verlusts ist Pflicht" : "Die Beschreibung des Schadens ist Pflicht");
    const unit = einheitZahl(einheitNr); const m = unit ? 1 : zahl(menge); // 27.10.2026 · audit n°8 ③ — une unité perdue est UNE pièce, et nommée
    if (!(m > 0)) throw new Error("Menge muss größer 0 sein"); { const f = stueckGanzFehler(artikel, m); if (f) throw new Error(f); }   // §17.22 : une demi-pièce ne se perd pas non plus
    const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
    const key = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(baustelle));
    const draussen = key ? stand.jeBaustelle[key] : 0;
    if (m > draussen)
      throw new Error("Auf dieser Baustelle liegt nicht so viel"); const einheitProblem = einheitFehler({ artikel, artikelId, einheitNr: unit, typ: "rueckgabe", baustelle }, S.bewegungen); if (einheitProblem) throw new Error(einheitProblem); // audit n°8 ③ — l'unité doit être dehors, sur CE chantier
    // ============================================================
    //  05.09.2026, S43 — LE PORTEUR QUE LA PERTE DÉCHARGE (ordre de Proprietaire).
    //
    //  La porte ne nommait PERSONNE : `empfaenger: null`, `wer` = le
    //  gestionnaire qui saisit. Le stock était soldé, la répartition des
    //  porteurs ne l'était pas — et comme `traegerAnteile` sert du dernier
    //  servi au premier, la perte de Kowalski déchargeait Müller. Mesuré au
    //  banc : Kowalski 2 (servi en premier) + Müller 3, Verlust de 2 → « Müller
    //  3 · Kowalski 0 ». Le stock avait raison, les hommes avaient tort.
    //
    //  Le porteur est FACULTATIF — une perte constatée à l'inventaire ne nomme
    //  personne, et le rejeu retombe alors sur sa règle ordinaire. Nommé, il
    //  doit porter VRAIMENT, et au moins la quantité déclarée : on ne décharge
    //  pas un homme d'un matériel qu'un autre détient.
    //
    //  DÉCISION n°6 DU 05.09 RESPECTÉE À LA LETTRE : nommer le porteur ne
    //  déclenche AUCUNE retenue. « Un Verlust se constate, la retenue exige un
    //  accord écrit hors app. » Cette porte ne touche ni la paie ni une dette.
    // ============================================================
    const traeger = clean(empfaenger);
    if (traeger) {
      const { anteile } = traegerAnteile(S.bewegungen,
        { artikelId, baustelle: clean(baustelle), menge: draussen });
      const seins = anteile.find((t) => normName(t.name) === normName(traeger));
      if (!seins)
        throw new Error(`${traeger} hat auf dieser Baustelle nichts von diesem Artikel`);
      if (m > seins.menge)
        throw new Error(`Bei ${traeger} sind nur ${seins.menge} gebucht`);
    }
    const ts = new Date().toISOString();
    const neu = { id: uid(), artikelId, typ: art, menge: m,
      baustelle: clean(baustelle), wer: clean(wer) || null,
      empfaenger: traeger || null, empfaengerId: clean(empfaengerId) || null,
      einheitNr: unit, // 27.10.2026 · audit n°8 ③ — l'unité perdue se solde à SON registre (n°293), elle ne reste plus « bei mir »
      zustand: art === "schaden" ? "defekt" : "verloren",
      grund: clean(grund), notiz: (art === "verlust" ? "Verlust — " : "Schaden — ") + clean(grund),
      fotoId: fotoId || null, fotoName: clean(fotoName) || null, ts };
    // VERLUST : le patrimoine compté DIMINUE, la marchandise ne revient pas.
    // SCHADEN : le patrimoine ne bouge PAS — la pièce cassée est au dépôt ;
    // elle passe de `draußen` à `defekt`, hors du disponible (09.08).
    const bestandVorher = zahl(artikel.bestand) || 0;
    const bestandNachher = art === "verlust"
      ? Math.round(Math.max(0, bestandVorher - m) * 100) / 100 : bestandVorher;
    const defektNachher = Math.round((art === "schaden" ? stand.defekt + m : stand.defekt) * 100) / 100;
    const artikelNeu = { ...artikel, bestand: bestandNachher };
    const audit = [...S.audit, { id: uid(), aktion: "material_" + art, zielId: neu.id, ...(meldungId ? { meldungId } : {}), ...(clientRequestId ? { clientRequestId } : {}),
      artikelId, artikel: artikel.name, baustelle: neu.baustelle, menge: m,
      wer: neu.wer, empfaenger: neu.empfaenger, grund: clean(grund), ts,
      vorher: { bestand: bestandVorher, draussen, defekt: stand.defekt },
      nachher: { bestand: bestandNachher, draussen: Math.round((draussen - m) * 100) / 100,
        defekt: defektNachher },
      daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S,
      inventar: S.inventar.map((a) => (a.id === artikelId ? artikelNeu : a)),
      bewegungen: [...S.bewegungen, neu], audit });
    await logEreignis({ domaene: "material", aktion: art === "verlust" ? "material_verlust" : "material_schaden",
      akteur: clean(wer) || "Material", grund: clean(grund),
      // n°158 : la trace nomme ce qui a VRAIMENT bougé. Un Verlust bouge le
      // Bestand ; un Schaden ne le bouge pas — écrire « 8 → 8 » serait une
      // ligne qui dit qu'il ne s'est rien passé. Le Schaden trace le `defekt`.
      vorher: art === "schaden" ? `${bestandVorher} · defekt ${stand.defekt}` : String(bestandVorher),
      nachher: art === "schaden" ? `${bestandNachher} · defekt ${defektNachher}` : String(bestandNachher),
      ref: neu.id,
      dateien: fotoId ? [fotoId] : null,
      details: { artikelId, artikel: artikel.name, menge: m, baustelle: neu.baustelle,
        // S43 : la trace NOMME celui que la perte décharge — sans lui, la ligne
        // de Verlauf disait ce qui manquait au stock sans dire chez qui.
        empfaenger: neu.empfaenger,
        einheit: artikel.einheit || "Stück", wert: Math.round((zahl(artikel.preis) || 0) * m * 100) / 100 } });
    // Le radar se déclenche sur le DISPONIBLE, jamais sur le patrimoine —
    // même forme qu'à `bewegungBuchen` (l.347). Sans cela un Schaden, qui ne
    // touche plus au `bestand`, ne ferait plus jamais sonner le seuil alors
    // qu'il vient de retirer une pièce du stock utilisable.
    const imLagerNachher = Math.round(Math.max(0,
      bestandNachher - Math.max(0, stand.draussen - m) - defektNachher) * 100) / 100;
    meldeNiedrigenBestand({ ...artikelNeu, bestand: imLagerNachher });
    return neu;
  },

  // ============================================================
  //  H-MAT-VERLUST (12.11.2026, hotfix du propriétaire) — LA PERTE MÊME SUR
  //  UNE BAUSTELLE PASSÉE. Voir verlustNachtraeglich.js pour la règle.
  //  a) sortie ouverte sur (Baustelle, Artikel) → verlustBuchen, inchangé ;
  //  b) sinon → `verlusteNachtraeglich` (son tiroir), datée du jour de la
  //     déclaration ; la porte serveur rejuge (droit, motif, quantité).
  // ============================================================
  async verlustFeststellen(a) {
    const rechtFehler = materialRechtFehler(a && a.rolle, a && a.schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = S.inventar.find((x) => x.id === a.artikelId);
    const lage = verlustLage(artikel, S.bewegungen, a.baustelle, { verbrauch: S.verbrauch });   const schon = verlustMitMeldung(S, a && a.meldungId) || verlustMitMeldung(S, a && a.clientRequestId, "clientRequestId"); if (schon) return schon;   // A6 24.12 : la réponse du serveur s'est perdue, la personne reclique — la même perte est rendue, le Bestand ne baisse pas deux fois   // audit ba-16 MA-04 : une déclaration MA reprise UNE fois (clef = meldungId, portée par la ligne d'audit, que la porte serveur garde telle quelle)
    if (artikel && clean(a.baustelle) && lage.draussen > 0) {
      const r = await kv.verlustBuchen({ ...a, art: "verlust" });
      return { weg: "ausgabe", eintrag: r };
    }
    return { weg: "nachtraeglich", eintrag: await kv.verlustNachtraeglichBuchen(a) };
  },

  async verlustNachtraeglichBuchen({ artikelId, baustelle, menge, grund, wer, feststellungsDatum = null, vermutetesDatum = null,
    empfaenger = null, empfaengerId = null, fotoId = null, fotoName = null, rolle, schreibRechte, meldungId = null, clientRequestId = null }) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const artikel = S.inventar.find((x) => x.id === artikelId);
    const heute = berlinTag(new Date());
    const lage = verlustLage(artikel, S.bewegungen, baustelle, { verbrauch: S.verbrauch });
    const fehler = verlustNachtraeglichFehler({ artikel, baustelle, menge, grund, imLager: lage.imLager,
      feststellung: feststellungsDatum, vermutet: vermutetesDatum, heute });
    if (fehler) throw new Error(fehler);
    const m = zahl(menge); { const f = stueckGanzFehler(artikel, m); if (f) throw new Error(f); }
    if (lage.draussen > 0) throw new Error(verlustText("offen", { menge: lage.draussen }));
    await monatSperrePruefen(heute, "Verlust");   // datée du jour : seul le mois courant compte, aucun mois passé n'est touché
    const ts = new Date().toISOString();
    const bestandVorher = zahl(artikel.bestand) || 0;
    const bestandNachher = Math.round(Math.max(0, bestandVorher - m) * 100) / 100;
    const eintrag = { id: uid(), artikelId, artikel: artikel.name, typ: "verlust_nachtraeglich", menge: m,
      baustelle: clean(baustelle), grund: clean(grund), notiz: VERLUST_NACHTRAEGLICH_WORT + " — " + clean(grund),
      feststellungsDatum: clean(feststellungsDatum) || heute, vermutetesDatum: clean(vermutetesDatum) || null,
      empfaenger: clean(empfaenger) || null, empfaengerId: clean(empfaengerId) || null,
      fotoId: fotoId || null, fotoName: clean(fotoName) || null, wer: clean(wer) || null,
      bestandVorher, bestandNachher, ts };
    const auditZeile = { id: uid(), aktion: "material_verlust_nachtraeglich", zielId: eintrag.id, ...(meldungId ? { meldungId } : {}), ...(clientRequestId ? { clientRequestId } : {}), artikelId,
      artikel: artikel.name, baustelle: eintrag.baustelle, menge: m, wer: eintrag.wer, grund: eintrag.grund, ts,
      vorher: { bestand: bestandVorher }, nachher: { bestand: bestandNachher }, daten: { ...eintrag } };
    const tuer = !DEMO && istTeamModus() ? await verlustTuerSenden({ eintrag, audit: auditZeile }) : null; if (tuer && tuer.gesendet && clean(tuer.id)) eintrag.id = clean(tuer.id);   // APP-AUDIT MAT 28.11 : la porte écrit SON id ('vn-…') — le Verlauf (ref) et verlustMaEntscheiden({ verlustId }) le reprennent
    if (tuer && tuer.gesendet) nachTuerFrisch(); else await sSet(MATERIAL_KEY, { ...S,
      inventar: S.inventar.map((x) => (x.id === artikelId ? { ...x, bestand: bestandNachher } : x)),
      verlusteNachtraeglich: [...(S.verlusteNachtraeglich || []), eintrag], audit: [...S.audit, auditZeile] });
    await logEreignis({ domaene: "material", aktion: "material_verlust_nachtraeglich", akteur: clean(wer) || "Material",
      grund: eintrag.grund, vorher: String(bestandVorher), nachher: String(bestandNachher), ref: eintrag.id,
      dateien: fotoId ? [fotoId] : null,
      details: { artikelId, artikel: artikel.name, menge: m, baustelle: eintrag.baustelle, empfaenger: eintrag.empfaenger,
        feststellungsDatum: eintrag.feststellungsDatum, vermutetesDatum: eintrag.vermutetesDatum,
        einheit: artikel.einheit || "Stück", wert: Math.round((zahl(artikel.preis) || 0) * m * 100) / 100 } });
    return eintrag;
  },

  /** @rueckweg verlustNachtraeglichBuchen — le Storno : l'écriture RESTE, marquée storniert ; le Bestand remonte. */
  async verlustNachtraeglichStornieren(id, wer, grund, { rolle, schreibRechte } = {}) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = (S.verlusteNachtraeglich || []).find((v) => v.id === id);
    if (!alt) throw new Error("Verlust nicht gefunden");
    if (alt.storniert) return alt;   // idempotent
    if (!clean(grund)) throw new Error(VERLUST_TEXTE.stornoGrund);
    await monatSperrePruefen(alt.ts, "Storno");
    const artikel = S.inventar.find((x) => x.id === alt.artikelId);
    const ts = new Date().toISOString();
    const bestandVorher = zahl(artikel && artikel.bestand) || 0;
    const bestandNachher = Math.round((bestandVorher + (zahl(alt.menge) || 0)) * 100) / 100;
    const neu = { ...alt, storniert: true, storniertGrund: clean(grund), storniertVon: clean(wer) || null, storniertTs: ts };
    await sSet(MATERIAL_KEY, { ...S,
      inventar: S.inventar.map((x) => (x.id === alt.artikelId ? { ...x, bestand: bestandNachher } : x)),
      verlusteNachtraeglich: S.verlusteNachtraeglich.map((v) => (v.id === id ? neu : v)),
      audit: [...S.audit, { id: uid(), aktion: "material_verlust_storniert", zielId: id, artikelId: alt.artikelId,
        artikel: alt.artikel, baustelle: alt.baustelle, menge: alt.menge, wer: clean(wer) || null, grund: clean(grund), ts,
        vorher: { bestand: bestandVorher, status: "verloren" }, nachher: { bestand: bestandNachher, status: "storniert" } }] });
    await logEreignis({ domaene: "material", aktion: "material_verlust_storniert", akteur: clean(wer) || "Material",
      grund: clean(grund), vorher: "verloren · " + bestandVorher, nachher: "storniert · " + bestandNachher, ref: id,
      details: { artikel: alt.artikel, menge: alt.menge, baustelle: alt.baustelle } });
    return neu;
  },

  // ============================================================
  //  05.09.2026, scénario S33 (« Der Austritt ») — RIEN NE SE REND TOUT SEUL.
  //
  //  La cascade du retrait d'un homme allait aux Dokumente, aux Nachweise,
  //  aux Freigaben, aux Anträge et au Fuhrpark ; elle ne connaissait pas le
  //  Material. Les articles sortis À SON NOM restaient « draußen » au nom d'un
  //  homme que plus aucun écran ne montre : la ligne devenait invisible là où
  //  on l'aurait traitée, et le stock comptait dehors une marchandise que
  //  personne ne pouvait plus réclamer.
  //
  //  CE QUE CETTE PORTE NE FAIT PAS, et c'est le cœur de la règle : elle NE
  //  REND RIEN. La signature d'échec du scénario est nommée — « le matériel
  //  qui rentre tout seul ». Un homme qui part ne repose pas deux Handlampen
  //  sur l'étagère en partant ; le stock ne bouge donc PAS d'un gramme ici.
  //  `fehlschlagVerbuchen` (l.534), lui, écrit un mouvement de retour : ce
  //  serait exactement le mensonge comptable que le scénario interdit.
  //
  //  Ce qui se fait : la position est MARQUÉE à traiter, avec la date et le
  //  motif, une ligne de Verlauf par position (n°158), et UNE cloche à id
  //  déterministe pour le profil Material — qui décidera, lui, entre
  //  restitution, Fehlschlag ou perte. « 5 cloches, aucun doublon » (S33).
  // ============================================================
  //  05.09.2026, CONFIRMATION KONF2 — « AU NOM DU PARTANT », pas « à son
  //  identifiant ». Le tableau d'impact du scénario dit : « les Ausgaben
  //  encore sorties AU NOM du partant sont marquées ». Cette porte ne
  //  reconnaissait QUE `empfaengerId`. Or l'écran ne l'écrit que s'il
  //  retrouve le nom choisi dans les Stammdaten (`MaterialAktionSheet`,
  //  `empfaengerProfil`) : une Ausgabe saisie par le champ libre
  //  (`<input list=…>`, quand l'écran ne connaît pas les planifiés), ou dont
  //  l'orthographe venait du PLAN, porte `empfaengerId: null`. Elle est
  //  pourtant sortie au nom de cet homme-là, et elle restait dehors sans
  //  marque, sans cloche, invisible sur l'écran qui devait la traiter.
  //
  //  Le nom ne sert QUE de second recours, et jamais contre un identifiant :
  //  une ligne qui porte DÉJÀ un `empfaengerId` (celui d'un autre) n'est pas
  //  touchée — sinon un homonyme emporterait le matériel de son voisin.
  //  Sans nom transmis, la porte se comporte exactement comme avant.
  //
  //  05.09.2026, CONFIRMATION KONF2 (2ᵉ passe) — « ENCORE SORTIES », ET LE
  //  MOT COMPTAIT. Le tableau d'impact dit : « les Ausgaben ENCORE SORTIES au
  //  nom du partant sont marquées ». La porte ne lisait pas ce mot : elle
  //  marquait TOUTE Ausgabe de l'homme, y compris celles qu'il avait rendues
  //  il y a trois semaines — une `rueckgabe` est un mouvement SÉPARÉ, la
  //  ligne d'`ausgabe` reste au registre pour l'éternité.
  //
  //  CE QUE CE SILENCE COÛTE, sur les trois surfaces de la marque :
  //   ① le Verlauf reçoit une ligne `ausgabe_offen_nach_austritt` pour du
  //      matériel qui est sur l'étagère ;
  //   ② la cloche `dispo:material` dit « Material noch draußen … bitte
  //      Rückgabe, Fehlschlag oder Verlust entscheiden » — et un VERLUST
  //      décidé sur cette ligne sort du `bestand` un objet qui EXISTE :
  //      c'est de l'argent, pas un libellé ;
  //   ③ pire, et c'est une ACCUSATION FAUSSE À L'ÉCRAN : le chip
  //      « 🚪 Empfänger entfernt » ne rapproche pas les positions à la
  //      ligne, il rapproche le couple `artikelId` + `baustelle`
  //      (MaterialVerfolgung). Une Ausgabe RENDUE du partant suffit donc à
  //      peindre le chip sur la position que tient aujourd'hui un collègue
  //      RESTÉ dans la maison. Le magasin cherche du matériel déjà rentré et
  //      impute au partant celui qui est réellement dehors.
  //
  //  LA RÈGLE POSÉE, ET SON JUGE. « Encore sorti » n'est PAS une question de
  //  couple : sur `Handlampe · Nord`, le partant peut avoir tout rendu
  //  pendant qu'un collègue en tient trois. C'est une question de PORTEUR, et
  //  le module a déjà son juge — `positionsTraeger` / `traegerAnteile`
  //  (n°295/296), le rejeu chronologique qui dit, position par position, qui
  //  porte encore quoi. C'est l'autorité que la liste « Material draußen »
  //  affiche elle-même sous chaque ligne : on la LIT, on ne la recalcule pas
  //  (loi du n°97). Une Ausgabe n'est donc marquée que si le partant est
  //  ENCORE porteur de la position — jamais parce que la position, elle,
  //  n'est pas soldée.
  //
  //  Le juge ne peut pas se tromper en ÉLARGISSANT : ce test s'ajoute au
  //  filtre de ligne (identifiant, ou nom en second recours) et ne l'ouvre
  //  jamais — la garde de l'homonyme reste intacte.
  async mitarbeiterEntfernt(mitarbeiterId, akteur = null, mitarbeiterName = null) {
    if (!mitarbeiterId) return { positionen: 0, artikel: 0 };
    const S = norm(await sGet(MATERIAL_KEY, null));
    const nName = normName(clean(mitarbeiterName) || "");
    // Un couple n'est rejoué qu'UNE fois : le rejeu est O(n log n) par
    // position, et un départ touche rarement une seule ligne.
    const traegerCache = new Map();
    const traegtNoch = (b) => {
      const bs = clean(b.baustelle) || "—";
      const key = b.artikelId + "|" + bs;
      if (!traegerCache.has(key)) {
        // `artikelStand` ne lit que l'`id` de l'article pour ventiler par
        // chantier : un article que l'inventaire ne connaît plus se juge
        // donc exactement comme les autres, sur ses mouvements.
        // 01.10.2026 · décision 38 — la fiche, quand l'inventaire la connaît
        // encore, porte la Verbrauchsart : un consommable posé sur la voie
        // n'est plus « encore porté » par l'homme qui part. Sans fiche, le
        // défaut de la décision (durable) s'applique, comme avant.
        const bekannt = S.inventar.find((a) => a && a.id === b.artikelId);
        const fiche = bekannt ? bekannt : { id: b.artikelId };
        const menge = (artikelStand(fiche, S.bewegungen || [], { verbrauch: S.verbrauch }).jeBaustelle || {})[bs] || 0;
        traegerCache.set(key, menge > 0
          ? positionsTraeger(S.bewegungen || [], { artikelId: b.artikelId, baustelle: bs, menge }).traeger
          : []);
      }
      return traegerCache.get(key).some((t) => t
        && ((!!clean(t.empfaengerId) && t.empfaengerId === mitarbeiterId)
          || (!!nName && normName(clean(t.name) || "") === nName)));
    };
    const offen = (S.bewegungen || []).filter((b) => b && b.typ === "ausgabe"
      && (b.empfaengerId === mitarbeiterId
        || (!!nName && !clean(b.empfaengerId) && normName(clean(b.empfaenger) || "") === nName))
      && !b.storniert && !b.fehlgeschlagen && !b.austrittOffen && traegtNoch(b));
    if (!offen.length) return { positionen: 0, artikel: 0 };
    const ts = new Date().toISOString();
    const marke = { austrittOffen: true, austrittAm: ts,
      austrittGrund: "Mitarbeiter entfernt — Material noch nicht zurück",
      austrittMitarbeiterId: mitarbeiterId };
    const ids = new Set(offen.map((b) => b.id));
    const audit = [...(S.audit || []), ...offen.map((b) => ({ id: uid(),
      aktion: "ausgabe_offen_nach_austritt", zielId: b.id, artikelId: b.artikelId,
      baustelle: b.baustelle, menge: b.menge, wer: clean(akteur) || null,
      grund: "Mitarbeiter entfernt", ts,
      vorher: { status: "ausgegeben" }, nachher: { status: "offen nach Austritt" },
      daten: { mitarbeiterId } }))];
    // Le stock ne bouge pas : on ne touche NI `inventar` NI les quantités.
    await sSet(MATERIAL_KEY, { ...S,
      bewegungen: S.bewegungen.map((b) => (ids.has(b.id) ? { ...b, ...marke } : b)), audit });
    const nameVon = (id) => {
      const a = (S.inventar || []).find((x) => x.id === id);
      return (a && a.name) || id || "Material";
    };
    for (const b of offen)
      await logEreignis({ domaene: "material", aktion: "ausgabe_offen_nach_austritt",
        akteur: clean(akteur) || "System", grund: "Mitarbeiter entfernt",
        vorher: "ausgegeben", nachher: "offen nach Austritt", ref: b.id,
        details: { mitarbeiterId, artikel: nameVon(b.artikelId), menge: b.menge,
          baustelle: b.baustelle || null, empfaenger: b.empfaenger || null } });
    materialMelden({ id: `mat-austritt:${mitarbeiterId}`, an: "dispo:material",
      typ: "material_offen_nach_austritt", prioritaet: "wichtig",
      titel: "Material noch draußen — Mitarbeiter entfernt",
      text: offen.map((b) => `${nameVon(b.artikelId)} ×${b.menge ?? "—"}`).join(" · ")
        + ` — ${offen[0].empfaenger || mitarbeiterId} wurde entfernt. Nichts wurde automatisch`
        + " zurückgebucht: bitte Rückgabe, Fehlschlag oder Verlust entscheiden.",
      ziel: { view: "matverfolgung" } });
    // 08.10.2026 · Lot H4 (473, 517), recette material-mitarbeiter-entfernt : la marque était
    // écrite au magasin, mais l'écran « Material-Verfolgung » déjà ouvert une fois gardait sa
    // copie en cache (clé ["material"]) : après le retrait du porteur, « 🚪 Empfänger entfernt »
    // ne paraissait pas. Chaque autre écriture de ce module invalide la clé ; la cascade aussi.
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return { positionen: offen.length, artikel: new Set(offen.map((b) => b.artikelId)).size };
  },
};

function matKategorieGruppe(kategorie) {
  switch (kategorie) {
    case "atws": return "ATWS";
    case "absperrung": return "Absperrung";
    case "signalmittel": return "Signalisierung";
    case "werkzeug": return "Werkzeug";
    case "verbrauch": return "Verbrauch";
    default: return "Sonstiges";
  }
}

// ============================================================
//  Façade
// ============================================================
const _materialRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },
  // BUGS-947 · S178-2 — la facade passe les options, sinon la garde ne voit
  // jamais le role (meme defaut que celui trouve sur ausgabeStornieren).
  async inventarSpeichern(a, opt) { return kv.inventarSpeichern(a, opt); },
  async inventarFeld(id, feld, wert, opt) { return kv.inventarFeld(id, feld, wert, opt); },
  async inventarLoeschen(id, grund, wer) { return kv.inventarLoeschen(id, grund, wer); },
  async bewegungBuchen(a) { return kv.bewegungBuchen(a); },
  // 30.09.2026 · F1 (update 12, Wortlaut 219) — la consommation confirmée et
  // son chemin de retour. Placées EN PAIRE et l'une sous l'autre : la clause
  // 232 veut qu'une porte qui pose puisse se reprendre, et le Gate Sweep lit
  // la parenté par la racine du nom (`verbrauch…`) ou par `@rueckweg`.
  /** @rueckweg verbrauchZuruecknehmen — un fait confirmé par erreur se retire, motif obligatoire. */
  async verbrauchBuchen(a) { return kv.verbrauchBuchen(a); },
  async verbrauchZuruecknehmen(id, grund, wer, opt) { return kv.verbrauchZuruecknehmen(id, grund, wer, opt); },
  // 01.10.2026 · S4 (Wortlaut 268 §5) — le manque signalé depuis la voie, et
  // son chemin de retour. Placées EN PAIRE et l'une sous l'autre : la clause
  // 232 veut qu'une porte qui pose puisse se reprendre, et le Gate Sweep lit
  // la parenté par la racine du nom (`nichtErhalten…`) ou par `@rueckweg`.
  /** @rueckweg nichtErhaltenZuruecknehmen — une méprise se retire, motif obligatoire. */
  async nichtErhaltenMelden(a) { return kv.nichtErhaltenMelden(a); },
  async nichtErhaltenZuruecknehmen(id, grund, wer, opt) { return kv.nichtErhaltenZuruecknehmen(id, grund, wer, opt); },
  // 01.10.2026 · décision 38 — la colonne du catalogue. Elle est son propre
  // chemin de retour : la même porte remet l'autre valeur, ou le vide.
  /** @rueckweg verbrauchsartSetzen — la même porte remet la valeur ou la vide (nicht angegeben). */
  async verbrauchsartSetzen(id, art, opt) { return kv.verbrauchsartSetzen(id, art, opt); },
  async bewegungLoeschen(id, wer, grund) { return kv.bewegungLoeschen(id, wer, grund); },
  async bewegungenLeeren(wer, grund) { return kv.bewegungenLeeren(wer, grund); },
  /** @rueckweg annahmeKorrigieren — une remise signée se corrige. */
  async uebergabeBestaetigen(id, maName, details) { return kv.uebergabeBestaetigen(id, maName, details); },
  /** @rueckweg bewegungLoeschen — un mouvement se retire, quantité rendue. */
  async transferBuchen(a) { return kv.transferBuchen(a); },
  // BUGS-947 · S176-7 et S176-8 — LA FACADE PASSE LES OPTIONS, SINON LA GARDE
  // REFUSE TOUT LE MONDE. Les deux portes prennent desormais
  // `{ rolle, schreibRechte }` ; cette facade les coupait en route, et la
  // garde de droit voyait donc TOUJOURS un role vide. Une facade qui perd un
  // argument est un refus muet : le role doit traverser, comme il traverse
  // deja pour les quatre portes de l'ARGENT plus bas.
  async ausgabeStornieren(id, wer, grund, opt) { return kv.ausgabeStornieren(id, wer, grund, opt); },
  async fehlschlagVerbuchen(id, wer, grund) { return kv.fehlschlagVerbuchen(id, wer, grund); },
  // 04.09.2026, R6 — le retour du Fehlschlag passe par la MÊME file.
  async fehlschlagAufheben(id, wer, grund, opt) { return kv.fehlschlagAufheben(id, wer, grund, opt); },
  async qrEinzelKategorieSetzen(kategorie, aktiv, wer, clientRequestId) { return kv.qrEinzelKategorieSetzen(kategorie, aktiv, wer, clientRequestId); },
  async vorschlagEntscheiden(a) { return kv.vorschlagEntscheiden(a); },
  /** @rueckweg ausgabeStornieren — le dépôt suit la sortie qu'il rend ; annuler la sortie l'emporte. */
  async rueckgabeEinreichen(a) { return kv.rueckgabeEinreichen(a); },
  // 04.09.2026, R7 — la révision de la décision de Rückgabe (ronde-6-offen n°7).
  // PLACÉE AVANT `rueckgabeEntscheiden` À DESSEIN : le détecteur de la garde
  // n°158 (src/__tests__/n158-kein-akt-ohne-spur.test.js, `schreibtOhneSpur`)
  // découpe le corps d'une méthode jusqu'à la SUIVANTE, et la dernière de la
  // façade hérite donc de tout le bas du fichier (le semis DÉMO, qui écrit
  // sans tracer). C'est `rueckgabeEntscheiden` qui porte cette dispense dans
  // la liste BEKANNT ; la déplacer d'un rang ferait passer la dette d'un nom
  // à l'autre sans qu'aucune écriture n'ait changé.
  async rueckgabeNeuEntscheiden(a) { return kv.rueckgabeNeuEntscheiden(a); },
  async rueckgabeAblehnungZurueck(a) { return kv.rueckgabeAblehnungZurueck(a); },
  // 04.09.2026, constructeur B — les quatre portes de l'ARGENT (liste B) :
  // la Menge gravée, la réception signée, le Storno sans retour, et les deux
  // types NOMMÉS de la perte. Placées ICI, avant `rueckgabeEntscheiden` : le
  // détecteur de la garde n°158 découpe le corps d'une méthode jusqu'à la
  // SUIVANTE, et la DERNIÈRE de la façade hérite du bas du fichier (le semis
  // DÉMO, qui écrit sans tracer). C'est `rueckgabeEntscheiden` qui porte cette
  // dispense dans la liste BEKANNT — la déplacer ferait passer la dette d'un
  // nom à l'autre sans qu'aucune écriture n'ait changé.
  async bewegungMengeKorrigieren(id, menge, grund, wer, opt) { return kv.bewegungMengeKorrigieren(id, menge, grund, wer, opt); },
  async annahmeKorrigieren(bewegungId, daten, wer, opt) { return kv.annahmeKorrigieren(bewegungId, daten, wer, opt); },
  async stornoAufheben(id, grund, wer, opt) { return kv.stornoAufheben(id, grund, wer, opt); },
  /** @rueckweg bewegungLoeschen — une perte écrite se retire si elle était fausse. */
  async verlustBuchen(a) { return kv.verlustBuchen(a); }, async verlustMaMelden(a) { return verlustMaKv.verlustMaMelden(a); }, async verlustMaEntscheiden(id, opt) { return verlustMaKv.verlustMaEntscheiden(id, opt); },   // H-MAT volet MA (verlustMaKv en fin de fichier)
  // H-MAT-VERLUST (12.11.2026) : la perte même sur une Baustelle passée (verlustNachtraeglich.js).
  async verlustFeststellen(a) { return kv.verlustFeststellen(a); },
  async verlustNachtraeglichStornieren(id, wer, grund, opt) { return kv.verlustNachtraeglichStornieren(id, wer, grund, opt); },
  // S33 (05.09.2026) : la branche Material de la cascade de l'Austritt. Elle
  // MARQUE, elle ne rembourse pas — voir le bloc en tête de `kv`.
  async mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName = null) { return kv.mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName); },
  /** @rueckweg rueckgabeNeuEntscheiden — une décision de retour se rejuge (04.09). */
  async rueckgabeEntscheiden(a) { return kv.rueckgabeEntscheiden(a); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const materialRepository = seriellesRepository(MATERIAL_KEY, _materialRepositoryRoh, { nurLesen: ["uebersicht"],
  // 17.09.2026 — domaine `material`. `mitarbeiterEntfernt` reste dehors :
  // cascade de l'Austritt (verwaltung/repository.js).
  wache: torWache("material", {
    ohneWache: ["mitarbeiterEntfernt"],
  }),
});

// ============================================================
//  Seed DÉMO — inventaire réaliste du Lager (banc de recette).
//  13 articles de matériel de CHANTIER (ATWS, Absperrung, Signalmittel,
//  Werkzeug, Verbrauch). 2 articles volontairement SOUS le seuil → radar
//  rouge, indépendamment du Verlauf (bestand < mindest).
// ============================================================
// BUGS-947 · S177-5 — LE SEMIS DEMO N'ATTENDAIT PAS SES DEUX ECRITURES.
//
// `sSet` est asynchrone. Les deux appels partaient sans `await` et
// `invalidateQueries` suivait IMMEDIATEMENT : la relecture pouvait donc lire
// l'etat d'AVANT le semis, et une erreur d'ecriture etait avalee sans un mot
// (promesse rejetee, personne pour l'entendre). Le semis attend desormais ses
// deux ecritures avant d'annoncer qu'il y a du neuf a relire.
//
// La fonction devient `async`. Les appelants qui l'ignorent la voient se
// comporter comme avant — `sSet` pose sa valeur en memoire AVANT son premier
// `await` —, et ceux qui l'attendent obtiennent enfin l'ordre promis.
export async function seedeDemoMaterial() {
  const jetzt = Date.now();
  const vorTagen = (tage, stunde = 8) => {
    const d = new Date(jetzt - tage * 86400000); d.setHours(stunde, 0, 0, 0); return d.toISOString();
  };
  const inventar = [
    { id: "inv-atws-anlage", name: "ATWS-Anlage (automatisches Warnsystem)", kategorie: "atws",       einheit: "Stück",  bestand: 4,   mindest: 3,  preis: 3200, standort: "Lager Regal A1", notiz: null },
    { id: "inv-atws-signal", name: "ATWS-Signalgeber",                        kategorie: "atws",       einheit: "Stück",  bestand: 8,   mindest: 6,  preis: 480,  standort: "Lager Regal A1", notiz: null },
    { id: "inv-warnwesten",  name: "Warnwesten (Lager-Bestand)",             kategorie: "verbrauch",  einheit: "Stück",  bestand: 40,  mindest: 25, preis: 9,    standort: "Lager Regal C2", notiz: "Lagerbestand Baustelle — PSA-Ausgabe läuft über Verwaltung" },
    { id: "inv-absperrgitter", name: "Absperrgitter (Bauzaun)",              kategorie: "absperrung", einheit: "Stück",  bestand: 60,  mindest: 30, preis: 22,   standort: "Hof",            notiz: null },
    { id: "inv-leitkegel",   name: "Leitkegel 75 cm",                        kategorie: "absperrung", einheit: "Stück",  bestand: 18,  mindest: 40, preis: 14,   standort: "Hof",            notiz: null }, // SOUS le seuil → radar
    { id: "inv-leitbake",    name: "Leitbake (Warnbake)",                    kategorie: "absperrung", einheit: "Stück",  bestand: 24,  mindest: 15, preis: 38,   standort: "Hof",            notiz: null },
    { id: "inv-signalhorn",  name: "Signalhorn (Rottenwarnung)",             kategorie: "signalmittel", einheit: "Stück", bestand: 6,  mindest: 4,  preis: 65,   standort: "Lager Regal B3", notiz: null },
    { id: "inv-signalflagge", name: "Signalflaggen-Set (rot/weiß)",          kategorie: "signalmittel", einheit: "Satz", bestand: 3,  mindest: 5,  preis: 28,   standort: "Lager Regal B3", notiz: null }, // SOUS le seuil → radar
    { id: "inv-handlampe",   name: "Handsignallampe",                        kategorie: "signalmittel", einheit: "Stück", bestand: 12, mindest: 8,  preis: 42,   standort: "Lager Regal B3", notiz: null },
    { id: "inv-kabeltrommel", name: "Kabeltrommel 50 m",                     kategorie: "werkzeug",   einheit: "Stück",  bestand: 5,   mindest: 3,  preis: 89,   standort: "Lager Regal D1", notiz: null },
    { id: "inv-akkuschrauber", name: "Akkuschrauber",                        kategorie: "werkzeug",   einheit: "Stück",  bestand: 7,   mindest: 4,  preis: 155,  standort: "Werkzeugschrank", notiz: null },
    { id: "inv-schienenklemme", name: "Schienenklemme",                      kategorie: "werkzeug",   einheit: "Stück",  bestand: 30,  mindest: 20, preis: 17,   standort: "Lager Regal D2", notiz: null },
    { id: "inv-warnband",    name: "Absperrband rot/weiß (Rolle)",           kategorie: "verbrauch",  einheit: "Rolle",  bestand: 22,  mindest: 12, preis: 6,    standort: "Lager Regal C1", notiz: null },
  ].map((a) => ({ ...a, notiz: a.notiz || null, createdAt: new Date().toISOString() }));

  // Le jeu de démo couvre tout le cycle QR : sortie, retour partiel, retour
  // complet et plusieurs collaborateurs. Ainsi les vues "Mein Material",
  // Rückgaben, Bericht et Journal sont testables sans toucher aux données réelles.
  const bewegungen = [
    { id: "demo-mat-01", artikelId: "inv-atws-signal", typ: "ausgabe", menge: 2, baustelle: "Karlsruhe Gbf", wer: "Lager Demo", empfaenger: "Enno Sandmark", ts: vorTagen(9, 7) },
    { id: "demo-mat-02", artikelId: "inv-atws-signal", typ: "rueckgabe", menge: 1, baustelle: "Karlsruhe Gbf", wer: "Enno Sandmark", empfaenger: null, ts: vorTagen(3, 16) },
    { id: "demo-mat-03", artikelId: "inv-leitkegel", typ: "ausgabe", menge: 12, baustelle: "BÜ Wiesloch", wer: "Lager Demo", empfaenger: "Linus Tannreich", ts: vorTagen(11, 6) },
    { id: "demo-mat-04", artikelId: "inv-absperrgitter", typ: "ausgabe", menge: 10, baustelle: "Mannheim Strecke", wer: "Lager Demo", empfaenger: "Joris Fernbach", ts: vorTagen(5, 6) },
    { id: "demo-mat-05", artikelId: "inv-absperrgitter", typ: "rueckgabe", menge: 4, baustelle: "Mannheim Strecke", wer: "Joris Fernbach", empfaenger: null, ts: vorTagen(1, 17) },
    { id: "demo-mat-06", artikelId: "inv-akkuschrauber", typ: "ausgabe", menge: 2, baustelle: "Karlsruhe Gbf", wer: "Lager Demo", empfaenger: "Arvid Brachfeld", ts: vorTagen(4, 8) },
    { id: "demo-mat-07", artikelId: "inv-akkuschrauber", typ: "rueckgabe", menge: 2, baustelle: "Karlsruhe Gbf", wer: "Arvid Brachfeld", empfaenger: null, ts: vorTagen(2, 18) },
  ];

  const byName = new Map(inventar.map((a) => [normName(a.name), a]));
  const stammdaten = MATERIAL_STAMMDATEN.map((d, i) => ({
    ...d,
    bestand: [8, 6, 4, 5, 3, 12, 10, 8, 20, 10, 14, 9, 6, 8, 24][i],
    mindest: [2, 2, 1, 2, 1, 4, 3, 3, 8, 4, 5, 3, 2, 3, 8][i],
    preis: [850, 3200, 3600, 2900, 3300, 180, 240, 280, 75, 95, 65, 420, 1200, 85, 45][i],
    standort: d.kategorie === "absperrung" ? "Lager Regal B" : "Lager Regal A",
    createdAt: new Date().toISOString(),
  }));
  const merged = [...stammdaten, ...inventar.filter((a) => !MATERIAL_STAMMDATEN.some((d) => normName(d.name) === normName(a.name)))];
  // Les anciens articles de démo restent disponibles, mais les Stammdaten
  // demandés ci-dessus sont toujours présents et immédiatement sélectionnables.
  void byName;
  const rueckgaben = [{
    id: "demo-mat-rueckgabe-pruefung", artikelId: "inv-atws-signal", baustelle: "Karlsruhe Gbf",
    menge: 1, maId: "enno-sandmark", maName: "Enno Sandmark",
    fotoId: "demo-mat-rueckgabe-foto", fotoName: "ATWS-Rueckgabe.jpg",
    notiz: "Gerät vollständig zurückgebracht", status: "pruefung", createdAt: vorTagen(0, 17),
  }];
  // Les deux ecritures PARTENT d'abord, puis on les attend ensemble : `sSet`
  // pose sa valeur en memoire avant son premier `await`, donc un appelant qui
  // n'attend pas le semis voit MEM exactement comme avant. Suspendre entre
  // les deux, au contraire, aurait fait disparaitre le magasin pour lui.
  const semis = [];
  semis.push(sSet("file:demo-mat-rueckgabe-foto", {
    name: "ATWS-Rueckgabe.jpg", type: "image/svg+xml",
    data: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#d9dde2"/><rect x="150" y="125" width="600" height="350" rx="28" fill="#263646"/><circle cx="300" cy="300" r="78" fill="#c29a4b"/><rect x="410" y="220" width="230" height="35" rx="12" fill="#eef2f5"/><rect x="410" y="285" width="170" height="26" rx="10" fill="#aeb8c2"/><text x="450" y="535" text-anchor="middle" font-family="Arial" font-size="32" fill="#263646">ATWS Rückgabe · Demo</text></svg>`),
  }));
  semis.push(sSet(MATERIAL_KEY, { inventar: merged, bewegungen, rueckgaben, vorschlagEntscheidungen: {} }));
  // Et l'echec d'une ecriture se VOIT, au lieu d'etre une promesse rejetee que
  // personne n'ecoute.
  await Promise.all(semis);
  try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°4 — CE QU'UN MOUVEMENT RETIRÉ REND AU BESTAND.
//
//  `verlustBuchen` écrit le trou dans le patrimoine (`bestand − menge`, S43) ;
//  son chemin de retour déclaré est `bewegungLoeschen` (`@rueckweg` de la
//  façade). Le mouvement partait, la marchandise redevenait « draußen », et le
//  Bestand restait amputé : 8 lampes réelles, 6 comptées, 4 disponibles au
//  lieu de 6 (banc `audit-mat-04-…`). Ce que l'écriture avait retiré au
//  patrimoine lui revient dans la MÊME écriture que le retrait.
//
//  Un Schaden, lui, n'avait rien pris au Bestand (la pièce cassée est au
//  dépôt, S43) : le retirer ne rend rien — `defekt` se recalcule seul.
// ============================================================
function loeschBestand(S, alt) {
  const inventar = (S && S.inventar) || [];
  // 27.10.2026 · audit n°12 — une RÉPARATION retirée renvoie la pièce au
  // defekt : elle doit donc être encore au Lager, sinon on la compterait deux
  // fois (dehors chez celui qui l'a reprise ET defekt sur l'étagère). Même
  // refus, même mot que `stornoAufheben`.
  if (alt && alt.typ === "defekt_erledigt" && alt.art === "repariert") {
    const artikel = inventar.find((a) => a && a.id === alt.artikelId);
    if (artikel && (zahl(alt.menge) || 0) > artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch }).imLager)
      throw new Error("Diese Menge ist nicht im Lager verfügbar");
    return inventar;
  }
  // Une MISE AU REBUT retirée rend au patrimoine ce qu'elle lui avait pris,
  // exactement comme un Verlust retiré.
  const nimmtBestand = alt && (alt.typ === "verlust" || (alt.typ === "defekt_erledigt" && alt.art === "verschrottet"));
  const zurueck = nimmtBestand ? (zahl(alt.menge) || 0) : 0;
  if (!(zurueck > 0)) return inventar;
  return inventar.map((a) => (a && a.id === alt.artikelId
    ? { ...a, bestand: Math.round(((zahl(a.bestand) || 0) + zurueck) * 100) / 100 } : a));
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°11 — LES MOIS QUE LA REMISE À ZÉRO TOUCHE.
//
//  `bewegungenLeeren` emporte TOUS les mouvements et TOUTES les Rückgaben :
//  chacun de leurs mois est interrogé, exactement comme `inventarLoeschen`
//  (R1-14) le fait pour la cascade d'un article. Le mois se lit à Berlin.
// ============================================================
function journalMonate(S) {
  return [...new Set([
    ...((S && S.bewegungen) || []).filter(Boolean).map((b) => monatVonBerlin(b.ts)),
    ...((S && S.rueckgaben) || []).filter(Boolean).map((r) => monatVonBerlin(r.createdAt || r.ts)),
  ].filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort();
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°12 — LA PIÈCE DEFEKT A ENFIN UNE SORTIE.
//
//  Le 09.08, la maison a tranché que ce qui est cassé « EXISTE encore … il
//  est physiquement au dépôt et quelqu'un doit décider de le réparer ou de le
//  jeter. Il sort du DISPONIBLE, c'est tout » (`artikelStand`). La décision
//  n'avait aucune porte : une perceuse réparée restait `defekt` pour
//  toujours (jamais ressortable, le radar du Mindestbestand sonnait pour une
//  pièce sur l'étagère), une perceuse jetée restait comptée au patrimoine, à
//  son prix (banc `audit-mat-12-…`).
//
//  CE QUE LA PORTE ÉCRIT : un mouvement compensatoire `typ: "defekt_erledigt"`
//  — sans Baustelle, sans porteur : il ne touche ni ce qui est dehors, ni la
//  répartition des hommes — que `artikelStand` lit au compteur `defekt` :
//   · « repariert »    → la pièce quitte `defekt` : elle redevient disponible ;
//   · « verschrottet » → elle quitte `defekt` ET le patrimoine (`bestand −
//     menge` sur la fiche, comme un Verlust) : le disponible ne perd AUCUNE
//     pièce bonne.
//
//  LES CONTRÔLES, NOMMÉS (ceux des portes d'argent du 04.09) :
//   · LE DROIT — `materialRechtFehler`, surcharge de la direction comprise ;
//   · LE MOTIF — Pflicht : une pièce qui change de valeur dit pourquoi ;
//   · LE PLAFOND — jamais plus que ce qui est `defekt` aujourd'hui ;
//   · LE MOIS CLOS — l'écriture porte la date du jour, lue à Berlin ;
//   · LE DOUBLE CLIC — `clientRequestId` (l'idiome de la maison) : un envoi
//     déjà vu rend l'écriture déjà faite ;
//   · LA TRACE — `audit` ET `logEreignis` ;
//   · LE CHEMIN DE RETOUR — `bewegungLoeschen` retire le mouvement : la mise
//     au rebut rend son Bestand (`loeschBestand`), la réparation n'est retirée
//     que si la pièce est encore au Lager.
//
//  Elle est AJOUTÉE ici, après la façade, et enveloppée par la MÊME file et
//  la MÊME garde que ses sœurs (`seriellesRepository`, `torWache`) : le corps
//  du fichier ne change pas d'une ligne.
// ============================================================
export const DEFEKT_ERLEDIGT_ARTEN = ["repariert", "verschrottet"];
// La porte d'abord, son corps ensuite : la file et la garde de ses sœurs, et
// une méthode à part entière pour les bancs qui découpent la source par
// méthode (n°158) — le corps qui trace est le SIEN, pas celui de la dernière
// porte de la façade.
const _defektTor = seriellesRepository(MATERIAL_KEY, {
  /** @rueckweg bewegungLoeschen — une réparation ou une mise au rebut se retire, le Bestand rendu. */
  async defektErledigen(a) { return defektErledigenRoh(a); },
}, { wache: torWache("material") });
materialRepository.defektErledigen = _defektTor.defektErledigen;
async function defektErledigenRoh({ artikelId, menge, art, grund, wer = null, notiz = null,
  clientRequestId = null, rolle, schreibRechte } = {}) {
  const rechtFehler = materialRechtFehler(rolle, schreibRechte);
  if (rechtFehler) throw new Error(rechtFehler);
  if (!DEFEKT_ERLEDIGT_ARTEN.includes(art)) throw new Error("Unbekannte Bewegung");
  const S = norm(await sGet(MATERIAL_KEY, null));
  const ruf = clean(clientRequestId) || null;
  const schon = ruf ? S.bewegungen.find((b) => b && b.typ === "defekt_erledigt" && b.clientRequestId === ruf) : null;
  if (schon) return schon;
  const artikel = S.inventar.find((a) => a && a.id === artikelId);
  if (!artikel) throw new Error("Artikel nicht gefunden");
  const m = zahl(menge);
  if (!(m > 0)) throw new Error("Menge muss größer 0 sein");
  { const ganz = stueckGanzFehler(artikel, m); if (ganz) throw new Error(ganz); }   // BA-05 · C3 (AUDIT-MAT) : porte oubliée par §17.22 — on ne jette pas 0,5 pièce (juge unique du gel)
  if (!clean(grund)) throw new Error(art === "verschrottet"
    ? "Der Grund der Verschrottung ist Pflicht" : "Die Beschreibung der Reparatur ist Pflicht");
  const ts = new Date().toISOString();
  await monatSperrePruefen(ts, art === "verschrottet" ? "Verschrotten" : "Reparatur buchen");
  const stand = artikelStand(artikel, S.bewegungen, { verbrauch: S.verbrauch });
  if (m > stand.defekt) throw new Error("So viele defekte Teile liegen nicht im Lager");
  const neu = { id: uid(), artikelId, typ: "defekt_erledigt", art, menge: m,
    baustelle: null, wer: clean(wer) || null, empfaenger: null, empfaengerId: null, einheitNr: null,
    zustand: art === "repariert" ? "einsatzbereit" : "verschrottet",
    grund: clean(grund), notiz: (art === "repariert" ? "Repariert — " : "Verschrottet — ") + clean(grund)
      + (clean(notiz) ? " · " + clean(notiz) : ""),
    clientRequestId: ruf, ts };
  const bestandVorher = zahl(artikel.bestand) || 0;
  const bestandNachher = art === "verschrottet"
    ? Math.round(Math.max(0, bestandVorher - m) * 100) / 100 : bestandVorher;
  const artikelNeu = { ...artikel, bestand: bestandNachher };
  const nachher = artikelStand(artikelNeu, [...S.bewegungen, neu], { verbrauch: S.verbrauch });
  const audit = [...S.audit, { id: uid(), aktion: "material_defekt_erledigt", zielId: neu.id,
    artikelId, artikel: artikel.name, baustelle: null, menge: m, wer: neu.wer, grund: neu.grund, ts,
    vorher: { bestand: bestandVorher, defekt: stand.defekt, imLager: stand.imLager },
    nachher: { bestand: bestandNachher, defekt: nachher.defekt, imLager: nachher.imLager, art },
    daten: { ...neu } }];
  await sSet(MATERIAL_KEY, { ...S,
    inventar: S.inventar.map((a) => (a && a.id === artikelId ? artikelNeu : a)),
    bewegungen: [...S.bewegungen, neu], audit });
  await logEreignis({ domaene: "material", aktion: "material_defekt_erledigt",
    akteur: neu.wer || "Material", rolle: rolle || null, grund: neu.grund, ref: neu.id,
    vorher: `${bestandVorher} · defekt ${stand.defekt}`,
    nachher: `${bestandNachher} · defekt ${nachher.defekt}`,
    details: { artikelId, artikel: artikel.name, menge: m, art, einheit: artikel.einheit || "Stück",
      wert: art === "verschrottet" ? Math.round((zahl(artikel.preis) || 0) * m * 100) / 100 : 0 } });
  try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
  return neu;
}

// ============================================================
//  R33 · 27.10.2026 — DER ABGELEITETE KATALOG GEHT NUR MIT EINER GESTE IN DAS
//  MAGASIN. `norm` leitet die fehlenden Stammdaten-Artikel ab (siehe
//  `uebersicht`) ; ohne diese Schranke würde JEDE Schreibung den ganzen Katalog
//  mitschreiben. Ein abgeleiteter Artikel wird nur persistiert, wenn die Geste
//  ihn VERÄNDERT hat (neues Objekt — die Türen kopieren, was sie ändern) oder
//  ein Datensatz der Geste auf ihn zeigt (Bewegung, Rückgabe, Verbrauch,
//  nicht Nicht-erhalten — A7 : die Meldung berührt ihn nicht). Am Dateiende : die Datei wird nach Zeilen zitiert.
// ============================================================
const ABGELEITET = new WeakSet();
function abgeleitet(a) { ABGELEITET.add(a); return a; }
function ohneUnberuehrtenKatalog(v) {
  if (!v || !Array.isArray(v.inventar) || !v.inventar.some((a) => ABGELEITET.has(a))) return v;
  const benutzt = new Set();
  for (const feld of ["bewegungen", "rueckgaben", "verbrauch"])
    for (const x of (Array.isArray(v[feld]) ? v[feld] : [])) if (x && x.artikelId) benutzt.add(x.artikelId);
  return { ...v, inventar: v.inventar.filter((a) => !ABGELEITET.has(a) || benutzt.has(a.id)) };
}
function sSet(key, wert, ...rest) {
  return sSetRoh(key, key === MATERIAL_KEY ? ohneLeseStand(ohneUnberuehrtenKatalog(wert)) : wert, ...rest);   // PR-verw-c-01 : `_fp` ne se persiste jamais
}

// ============================================================
//  r35 M1 (27.10.2026) — LE CODE DE L'ÉTIQUETTE EST UNIQUE. Il dérive de
//  l'id (`matArtikelCode`) : une id frappée ici qui tomberait sur un code
//  déjà porté est refrappée ; une id APPORTÉE par l'appelant (import,
//  Stammdaten) qui le ferait est REFUSÉE en le nommant. Une modification ne
//  change pas l'id, donc pas le code : les doublons d'avant restent
//  modifiables (rapport : scripts/material-code-dubletten.mjs).
//  `altbestand` : la reprise d'un inventaire EXISTANT (le monde VT2609 des
//  bancs, une restauration) porte ses ids telles qu'elles sont — une
//  collision qui existe déjà n'est pas créée par la reprise. L'écran ne
//  pose jamais ce drapeau ; le serveur juge de son côté (trg_18).
//  En fin de fichier : ce fichier est cité par ligne (LAUF 4, kontrollen ⑦).
// ============================================================
function artikelIdMitEindeutigemCode(artikel, inventar, altbestand) {
  let neueId = artikel.id || uid();
  for (let i = 0; !artikel.id && i < 5 && matCodeVergebenFehler({ id: neueId }, inventar); i++) neueId = uid();
  const codeFehler = altbestand ? "" : matCodeVergebenFehler({ id: neueId }, inventar);
  if (codeFehler) throw new Error(codeFehler);
  return neueId;
}
// ============================================================
//  K4-QR-NEU · 30.10.2026 — « NEUEN QR-CODE ERZEUGEN ». Passe par la porte
//  `inventarSpeichern` (même droit `materialRechtFehler`, même file) avec
//  `qrNeu: true`. Elle ne réécrit QUE la Kennung : jamais les champs du
//  formulaire qu'un écran périmé porterait. `qrErsetzt` = la Kennung que
//  l'écran montrait ("" pour le code dérivé de l'id) : si le magasin en porte
//  déjà une autre, un autre clic ou un autre poste l'a renouvelée — on rend
//  l'article tel quel, sans second tirage (pas deux QR coup sur coup).
// ============================================================
async function qrNeuErzeugen(alt, artikel, S, rolle) {
  if (artikel.qrErsetzt !== undefined && String(artikel.qrErsetzt || "").toUpperCase() !== matQrKennung(alt)) return alt;
  const wunsch = artikel.qrWunsch ? String(artikel.qrWunsch) : "";   // K1-MATERIAL-FIX-2 : le code choisi à la main (« QR-Code ändern »)
  if (wunsch) { const f = matQrWunschFehler(wunsch, alt, S.inventar); if (f) throw new Error(f); }
  const neu = matQrNeu(alt, S.inventar, { wunsch });
  if (!neu) throw new Error(MAT_QR_KEIN_FREIER);
  const ts = neu.qrNeuAm;
  const wer = akteurPerson(verlaufAkteur()) || null;
  const audit = [...S.audit, { id: uid(), aktion: "material_qr_neu", zielId: alt.id, artikelId: alt.id,
    artikel: alt.name, wer, ts, vorher: { code: matArtikelCode(alt) }, nachher: { code: matArtikelCode(neu), art: wunsch ? "gewaehlt" : "gezogen" } }];
  await sSet(MATERIAL_KEY, { ...S, inventar: S.inventar.map((a) => (a && a.id === alt.id ? neu : a)), audit });
  await logEreignis({ domaene: "material", aktion: "artikel_qr_neu", akteur: wer, rolle: rolle || null, ref: alt.id,
    vorher: `${alt.name} · ${matArtikelCode(alt)}`, nachher: `${neu.name} · ${matArtikelCode(neu)}`,
    details: { name: alt.name, codeVorher: matArtikelCode(alt), codeNachher: matArtikelCode(neu), art: wunsch ? "gewaehlt" : "gezogen" } });
  return neu;
}

// ============================================================
//  06.11.2026 · AUDIT-KOSTEN K05 — UN PRIX SAISI EN NOVEMBRE NE RÉÉCRIT PAS
//  LE COÛT DE MARS. La sortie ne portait aucun prix : la Statistik
//  (`kostenAusMaterial`) la valorisait au prix ACTUEL de l'article, et une
//  hausse faisait bouger chaque mois passé, mois clos compris (décision 33 :
//  « un mois clos ne bouge jamais »).
//  Le point unique : le CHANGEMENT de prix (`inventarSpeichern`,
//  `inventarFeld` — les deux seules portes qui l'écrivent). Juste avant, l'ANCIEN
//  prix se fige sur chaque mouvement de l'article qui n'en porte pas encore
//  (sorties, retours, Rückgaben refusées) : c'est exactement le prix en vigueur
//  quand ils ont été écrits, puisqu'il n'avait pas changé depuis.
//  Un ancien prix nul ou absent ne se fige pas : le premier prix saisi d'un
//  article qui n'en avait pas COMPLÈTE l'historique, il ne le corrige pas
//  (hypothèse la plus sûre, notée au RENDU). Rend les listes à réécrire, ou {}.
//  `ohneEinfrieren` (A4 24.12) : reprendre un prix à peine posé ne fige pas le mauvais prix sur les anciennes sorties.
// ============================================================
function preisEinfrieren(S, alt, neuPreis) {
  const p = Number(alt && alt.preis);
  if (!(p > 0) || Number(neuPreis) === p) return {};
  const stempeln = (x) => (x && x.artikelId === alt.id && x.preis == null ? { ...x, preis: p } : x);
  return {
    bewegungen: (S.bewegungen || []).map((b) => (b && (b.typ === "ausgabe" || b.typ === "rueckgabe") ? stempeln(b) : b)),
    rueckgaben: (S.rueckgaben || []).map(stempeln),
    ...((S.verlusteNachtraeglich || []).length ? { verlusteNachtraeglich: S.verlusteNachtraeglich.map(stempeln) } : {}),   // A4 24.12 : der später festgestellte Verlust kostet, was der Artikel damals kostete
  };
}

// ============================================================
//  10.11.2026 · MIETMATERIAL — LES PORTES DE LA LOCATION.
//  Proprietaire : « le suivi du matériel loué […] le prix, les costings, le temps
//  d'utilisation […] la Buchhaltung du matériel et le suivi du retour ».
//
//  AJOUTÉES EN FIN DE FICHIER, comme `defektErledigen` : ce fichier est cité
//  par numéros de ligne (FAKTEN, bancs LAUF-4) — rien au-dessus ne bouge.
//  L'`import` est en bas lui aussi : un import est hissé par le langage.
//
//  LE MÊME MAGASIN (`state:material`), un tiroir de plus : `miete`. LA MÊME
//  FILE (`seriellesRepository`) et LA MÊME GARDE (`torWache("material")`) que
//  leurs sœurs ; LE MÊME DROIT dans le corps (`materialRechtFehler`, surcharge
//  de la direction comprise) ; LE MOIS CLOS pour ce qui fige un coût (le
//  retour et son retrait) ; LE MOTIF pour tout retour en arrière ; LA TRACE
//  aux deux journaux (`audit` du module, `logEreignis` de la maison) ; LE
//  DOUBLE CLIC (`clientRequestId`) rend l'existant. JAMAIS DE SUPPRESSION :
//  `mieteArchivieren` (Stornieren / Archivieren) et son retour
//  `mieteWiederherstellen`.
// ============================================================
import {
  mieteNormieren, mieteFehler, rueckgabeFehlerMiete, mietKosten, mieteHeute, mieteTag, istArchiviert,
  MIETE_FEHLER, MIETE_ARCHIV_ARTEN, MIETE_STATUS_WORT, kostenImMonat, mieteMonateVon, mieteAenderungFehler, mieteStatusAuto,
} from "./miete.js";

// 10.11.2026 · relecture C1 — LE MOIS CLOS NE SE CONTOURNE PLUS. La porte ne
// demandait le verrou que pour une location DÉJÀ rendue : 45 €/jour depuis le
// 15.09, encore ouverte, septembre clos → passer le prix à 60 réécrivait
// septembre sans refus ; de même un Beginn antidaté, un Storno, une archive
// ou son retour. La règle : tout mois dont la part de coût change (ou dont le
// coût change de Baustelle / de Vermieter) doit être ouvert ; sortir une
// location de la Buchhaltung (ou l'y remettre) touche CHAQUE mois qu'elle
// couvre. Une modification qui ne change le coût d'aucun mois clos — la
// Notiz, la date de retour prévue — passe.
async function mieteMonateOffen(alt, neu, heute, was) {
  const monate = new Set([...(alt ? mieteMonateVon(alt, heute) : []), ...(neu ? mieteMonateVon(neu, heute) : [])]);
  const ort = (m) => `${clean(m && m.baustelle)}\u0000${clean(m && m.vermieter && m.vermieter.name)}`;
  const umgebucht = !!(alt && neu && ort(alt) !== ort(neu));
  for (const mo of [...monate].sort()) {
    const vorher = alt ? kostenImMonat(alt, mo, heute) : 0;
    const nachher = neu ? kostenImMonat(neu, mo, heute) : 0;
    if (!alt || !neu || vorher !== nachher || (umgebucht && vorher !== 0)) await monatSperrePruefen(mo, was);
  }
}

const mieteListe = (S) => (Array.isArray(S && S.miete) ? S.miete : []);
const mieteWer = (wer) => clean(wer) || akteurPerson(verlaufAkteur()) || null;
const mieteSchritt = (aktion, wer, extra = {}) => ({ ts: new Date().toISOString(), aktion, wer: mieteWer(wer), ...extra });
async function mieteSchreiben(S, liste, auditZeile) {
  await sSet(MATERIAL_KEY, { ...S, miete: liste, audit: [...S.audit, { id: uid(), ...auditZeile }] });
}
function mieteNeuLesen() { try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ } }
function mieteRecht(rolle, schreibRechte) {
  if (materialRechtFehler(rolle, schreibRechte)) throw new Error(MIETE_FEHLER.recht);
}
function mieteFinden(S, id) {
  const m = mieteListe(S).find((x) => x && x.id === id);
  if (!m) throw new Error(MIETE_FEHLER.unbekannt);
  return m;
}
const mieteKurz = (m) => `${m.bezeichnung} · ${(m.vermieter && m.vermieter.name) || "—"} · ${m.baustelle || "—"}`;

const _mieteTor = seriellesRepository(MATERIAL_KEY, {
  /** @rueckweg mieteArchivieren — une location saisie par erreur s'archive (Stornieren), et l'archive se rouvre. */
  async mieteSpeichern({ daten, wer = null, clientRequestId = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const liste = mieteListe(S);
    const ruf = clean(clientRequestId) || null;
    const schon = ruf ? liste.find((x) => x && x.clientRequestId === ruf) : null;
    if (schon) return schon;
    let n = mieteNormieren(daten || {});
    const fehler = mieteFehler(n);
    if (fehler) throw new Error(fehler);
    const ts = new Date().toISOString();
    const heute = mieteHeute();
    const alt = n.id ? liste.find((x) => x && x.id === n.id) : null;
    if (n.id && !alt) throw new Error(MIETE_FEHLER.unbekannt);
    if (alt && istArchiviert(alt)) throw new Error(MIETE_FEHLER.archiviert);
    // MT-05 · P064-02 : le brouillon dit l'état qu'il a LU (`stand`, entwurfAus). S'il n'est plus
    // celui du magasin, quelqu'un a enregistré entre-temps : on refuse, on n'écrase pas. Un
    // brouillon SANS `stand` (création, onglet d'avant) n'est pas jugé.
    if (entwurfVeraltet(alt, daten)) throw new Error(MIETE_FEHLER.veraltet);
    // 11.11.2026 · REVUE DU MODULE — QUI NE VOIT PAS L'ARGENT NE L'EFFACE PAS.
    // `MATERIAL_SCHREIBT` (roles.js) et `MIETE_GELD_ROLLEN` (miete.js) cessent
    // d'être le même ensemble dès qu'un droit d'écriture est accordé à la main :
    // un Teamleiter avec `schreibRechte: { material: ["teamleiter"] }` écrit ici
    // sans avoir `mieteGeldSicht`. L'écran ne lui montre ni Preis ni
    // Nebenkosten (tout le bloc est derrière `geld`), mais « ✎ Bearbeiten »
    // recopie la location dans le brouillon (`entwurfAus`) : un montant ABSENT
    // de ce qu'il a lu revient "" — et `mieteNormieren` JETTE toute ligne de
    // Nebenkosten sans montant. Il changeait la Notiz et TOUTES les Nebenkosten
    // disparaissaient, Kaution comprise ; `kautionStand` rendait alors null et
    // la location sortait de « Kaution offen » : l'argent « que personne ne
    // voit » que la décision n°34 existe pour empêcher. À coup sûr dès que
    // l'interrupteur de 20261111422000 (M2.s-flotte) est mis, puisque cette
    // règle retire `nebenkosten[].betrag` à ces profils-là.
    // Sur une MODIFICATION, ses champs d'argent sont donc repris AU MAGASIN. Il
    // garde tout son droit d'écriture sur le reste (aucun droit retiré, aucun
    // élargi : il n'a jamais eu le droit de changer un montant qu'il ne voit
    // pas) ; la CRÉATION ne change pas. Le juge du changement et le verrou des
    // mois clos voient donc le vrai changement, qui n'en est plus un.
    if (alt && !mieteGeldSicht(clean(rolle))) n = { ...n, preisArt: alt.preisArt, preis: alt.preis, nebenkosten: alt.nebenkosten || [] };
    const aenderungFehler = mieteAenderungFehler(alt, n);   // relecture C8 / C9 : ce que seul l'état stocké permet de juger
    if (aenderungFehler) throw new Error(aenderungFehler);
    // relecture C16 : en « automatisch » le statut se RECALCULE (il gardait l'ancien) ; un retour confirmé n'est jamais écrasé.
    const status = n.status || mieteStatusAuto(n.beginn, heute);
    const neu = alt
      ? { ...alt, ...n, id: alt.id, status: mieteTag(alt.rueckgabeIst) ? "zurueckgegeben" : status, statusAuto: !n.status, geaendertAm: ts,
        verlauf: [...(alt.verlauf || []), mieteSchritt("geaendert", wer)] }
      : { ...n, id: uid(), status, statusAuto: !n.status, rueckgabeIst: null, rueckgabeVon: null, rueckgabeNotiz: null, endkosten: null, archiv: null,
        angelegtVon: mieteWer(wer), createdAt: ts, geaendertAm: ts, clientRequestId: ruf, verlauf: [mieteSchritt("angelegt", wer)] };
    if (alt && mieteTag(alt.rueckgabeIst)) neu.endkosten = mietKosten(neu, heute).gesamt;
    // C1 : chaque mois dont le coût change doit être ouvert (rendue ou non).
    await mieteMonateOffen(alt, neu, heute, alt ? "Mietkosten ändern" : "Mietmaterial erfassen");
    await mieteSchreiben(S, alt ? liste.map((x) => (x && x.id === alt.id ? neu : x)) : [...liste, neu],
      { aktion: alt ? "miete_geaendert" : "miete_angelegt", zielId: neu.id, wer: mieteWer(wer), ts,
        vorher: alt ? { ...alt, verlauf: undefined } : null, nachher: { ...neu, verlauf: undefined }, clientRequestId: ruf });
    await logEreignis({ domaene: "material", aktion: alt ? "material_miete_geaendert" : "material_miete_angelegt", akteur: mieteWer(wer) || "Material", rolle: rolle || null,
        ref: neu.id, vorher: alt ? mieteKurz(alt) : null, nachher: mieteKurz(neu),
        details: { bezeichnung: neu.bezeichnung, vermieter: neu.vermieter && neu.vermieter.name, baustelle: neu.baustelle,
          beginn: neu.beginn, rueckgabeGeplant: neu.rueckgabeGeplant, preisArt: neu.preisArt } });   // relecture C6 : aucun montant dans le journal de la maison (lu par des profils sans euro)
    mieteNeuLesen();
    return neu;
  },
  /** @rueckweg mieteRueckgabeZuruecknehmen — un retour confirmé par erreur se retire, motif obligatoire. */
  async mieteRueckgabeBestaetigen({ id, datum, wer = null, notiz = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = mieteFinden(S, id);
    const heute = mieteHeute();
    const tag = mieteTag(datum) || "";
    const fehler = rueckgabeFehlerMiete(alt, tag, heute);
    if (fehler) throw new Error(fehler);
    await monatSperrePruefen(tag, "Rückgabe bestätigen");
    const ts = new Date().toISOString();
    const zwischen = { ...alt, rueckgabeIst: tag };
    const kosten = mietKosten(zwischen, heute);
    const neu = { ...zwischen, status: "zurueckgegeben", rueckgabeVon: mieteWer(wer), rueckgabeNotiz: clean(notiz) || null,
      rueckgabeTs: ts, endkosten: kosten.gesamt, geaendertAm: ts,
      verlauf: [...(alt.verlauf || []), mieteSchritt("rueckgabe_bestaetigt", wer, { datum: tag })] };
    // 11.11.2026 · REVUE DU MODULE — LA RELECTURE C1 AVAIT OUBLIÉ LES DEUX PORTES
    // DU RETOUR. Elles ne demandaient que le mois du JOUR du retour, alors
    // qu'elles changent le coût de CHAQUE mois que la location couvre : un
    // Minibagger à 45 €/jour depuis le 15.09, encore en cours, retour confirmé au
    // 30.09 — octobre clos passait de 31 × 45 = 1 395 € à 0 € sans un mot, et
    // retirer ce retour les y remettait. Même verrou que `mieteSpeichern`,
    // `mieteArchivieren` et `mieteWiederherstellen` ; le verrou étroit du jour du
    // retour reste au-dessus, car un mois dont le coût ne change PAS doit lui
    // aussi être ouvert pour y poser ou y retirer la date.
    await mieteMonateOffen(alt, neu, heute, "Rückgabe bestätigen");
    await mieteSchreiben(S, mieteListe(S).map((x) => (x && x.id === id ? neu : x)),
      { aktion: "miete_rueckgabe_bestaetigt", zielId: id, wer: neu.rueckgabeVon, ts, vorher: { status: alt.status, rueckgabeIst: null },
        nachher: { status: neu.status, rueckgabeIst: tag, endkosten: neu.endkosten, tage: kosten.tage } });
    await logEreignis({ domaene: "material", aktion: "material_miete_rueckgabe_bestaetigt", akteur: neu.rueckgabeVon || "Material", rolle: rolle || null, ref: id,
        vorher: MIETE_STATUS_WORT[alt.status] || alt.status, nachher: `${MIETE_STATUS_WORT.zurueckgegeben} · ${tag}`,
        details: { bezeichnung: alt.bezeichnung, vermieter: alt.vermieter && alt.vermieter.name, baustelle: alt.baustelle,
          rueckgabe: tag, tage: kosten.tage } });   // relecture C6 : le coût final reste sur la location, pas dans le journal
    mieteNeuLesen();
    return neu;
  },
  async mieteRueckgabeZuruecknehmen({ id, grund, wer = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    if (!clean(grund)) throw new Error(MIETE_FEHLER.grund);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = mieteFinden(S, id);
    if (istArchiviert(alt)) throw new Error(MIETE_FEHLER.archiviert);
    if (!mieteTag(alt.rueckgabeIst)) throw new Error(MIETE_FEHLER.nichtZurueck);
    await monatSperrePruefen(alt.rueckgabeIst, "Rückgabe zurücknehmen");
    const ts = new Date().toISOString();
    const neu = { ...alt, status: "im_einsatz", rueckgabeIst: null, rueckgabeVon: null, rueckgabeNotiz: null, rueckgabeTs: null,
      endkosten: null, geaendertAm: ts,
      verlauf: [...(alt.verlauf || []), mieteSchritt("rueckgabe_zurueckgenommen", wer, { grund: clean(grund), war: alt.rueckgabeIst })] };
    // 11.11.2026 · REVUE DU MODULE — LA RELECTURE C1 AVAIT OUBLIÉ LES DEUX PORTES
    // DU RETOUR. Elles ne demandaient que le mois du JOUR du retour, alors
    // qu'elles changent le coût de CHAQUE mois que la location couvre : un
    // Minibagger à 45 €/jour depuis le 15.09, encore en cours, retour confirmé au
    // 30.09 — octobre clos passait de 31 × 45 = 1 395 € à 0 € sans un mot, et
    // retirer ce retour les y remettait. Même verrou que `mieteSpeichern`,
    // `mieteArchivieren` et `mieteWiederherstellen` ; le verrou étroit du jour du
    // retour reste au-dessus, car un mois dont le coût ne change PAS doit lui
    // aussi être ouvert pour y poser ou y retirer la date.
    await mieteMonateOffen(alt, neu, mieteHeute(), "Rückgabe zurücknehmen");
    await mieteSchreiben(S, mieteListe(S).map((x) => (x && x.id === id ? neu : x)),
      { aktion: "miete_rueckgabe_zurueckgenommen", zielId: id, wer: mieteWer(wer), grund: clean(grund), ts,
        vorher: { rueckgabeIst: alt.rueckgabeIst, rueckgabeVon: alt.rueckgabeVon, endkosten: alt.endkosten }, nachher: { status: neu.status } });
    await logEreignis({ domaene: "material", aktion: "material_miete_rueckgabe_zurueckgenommen", akteur: mieteWer(wer) || "Material", rolle: rolle || null, ref: id,
        grund: clean(grund), vorher: `${MIETE_STATUS_WORT.zurueckgegeben} · ${alt.rueckgabeIst}`, nachher: MIETE_STATUS_WORT.im_einsatz,
        details: { bezeichnung: alt.bezeichnung, baustelle: alt.baustelle } });
    mieteNeuLesen();
    return neu;
  },
  /** @rueckweg mieteWiederherstellen — l'archive se rouvre, la location revient telle qu'elle était. */
  async mieteArchivieren({ id, art = "archiviert", grund, wer = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    if (!MIETE_ARCHIV_ARTEN.includes(art)) throw new Error(MIETE_FEHLER.archivArt);
    if (!clean(grund)) throw new Error(MIETE_FEHLER.grund);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = mieteFinden(S, id);
    if (istArchiviert(alt)) return alt; if (art === "storniert" && mieteTag(alt.rueckgabeIst)) throw new Error(MIETE_FEHLER.schonZurueck);   // le double clic rend l'existant ; P084-02 : « storniert » seulement pour une location encore ouverte
    // C1 : l'archive sort la location de la Buchhaltung de chaque mois qu'elle couvre.
    await mieteMonateOffen(alt, null, mieteHeute(), art === "storniert" ? "Mietvorgang stornieren" : "Mietvorgang archivieren");
    const ts = new Date().toISOString();
    const neu = { ...alt, archiv: { art, grund: clean(grund), von: mieteWer(wer), am: ts }, geaendertAm: ts,
      verlauf: [...(alt.verlauf || []), mieteSchritt(art, wer, { grund: clean(grund) })] };
    await mieteSchreiben(S, mieteListe(S).map((x) => (x && x.id === id ? neu : x)),
      { aktion: "miete_archiviert", zielId: id, wer: mieteWer(wer), grund: clean(grund), ts, vorher: { archiv: null }, nachher: { archiv: neu.archiv } });
    await logEreignis({ domaene: "material", aktion: art === "storniert" ? "material_miete_storniert" : "material_miete_archiviert", akteur: mieteWer(wer) || "Material",
        rolle: rolle || null, ref: id, grund: clean(grund), vorher: "aktiv", nachher: art,
        details: { bezeichnung: alt.bezeichnung, vermieter: alt.vermieter && alt.vermieter.name, baustelle: alt.baustelle } });
    mieteNeuLesen();
    return neu;
  },
  async mieteWiederherstellen({ id, grund = null, wer = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = mieteFinden(S, id);
    if (!istArchiviert(alt)) return alt;  // le double clic rend l'existant
    // C1 : la rouvrir la remet dans la Buchhaltung de chaque mois qu'elle couvre.
    await mieteMonateOffen(alt, null, mieteHeute(), "Mietvorgang wiederherstellen");
    const ts = new Date().toISOString();
    const neu = { ...alt, archiv: null, geaendertAm: ts,
      verlauf: [...(alt.verlauf || []), mieteSchritt("wiederhergestellt", wer, { grund: clean(grund) || null, war: alt.archiv })] };
    await mieteSchreiben(S, mieteListe(S).map((x) => (x && x.id === id ? neu : x)),
      { aktion: "miete_wiederhergestellt", zielId: id, wer: mieteWer(wer), grund: clean(grund) || null, ts, vorher: { archiv: alt.archiv }, nachher: { archiv: null } });
    await logEreignis({ domaene: "material", aktion: "material_miete_wiederhergestellt", akteur: mieteWer(wer) || "Material", rolle: rolle || null, ref: id,
        grund: clean(grund) || null, vorher: alt.archiv.art, nachher: "aktiv",
        details: { bezeichnung: alt.bezeichnung, baustelle: alt.baustelle } });
    mieteNeuLesen();
    return neu;
  },
}, { wache: torWache("material") });
materialRepository.mieteSpeichern = _mieteTor.mieteSpeichern;
materialRepository.mieteRueckgabeBestaetigen = _mieteTor.mieteRueckgabeBestaetigen;
materialRepository.mieteRueckgabeZuruecknehmen = _mieteTor.mieteRueckgabeZuruecknehmen;
materialRepository.mieteArchivieren = _mieteTor.mieteArchivieren;
materialRepository.mieteWiederherstellen = _mieteTor.mieteWiederherstellen;

// ============================================================
//  11.11.2026 · MIETMATERIAL — LA SIXIÈME PORTE : le remboursement de la
//  Kaution (décision adoptée, bus …M1-A-sisj point 2, complément …qs4m).
//  Même file (`seriellesRepository(MATERIAL_KEY)`, donc la même `sSeriell`),
//  même garde, même droit que ses sœurs ; EN PLUS le profil doit voir les
//  montants (`mieteGeldSicht`) : écrire un état qu'on ne voit pas n'a pas de
//  sens. Hors coûts : aucun mois clos n'est touché. Retour à « offen » :
//  motif obligatoire. Le double clic rend l'existant.
// ============================================================
import { mieteGeldSicht } from "./miete.js";
import { automatikDarf, automatikWarten } from "../../lib/automatikTor.js"; import { kautionStand, kautionFehler, KAUTION_FEHLER } from "./mieteKaution.js"; import { materialBestandServerSchalterAn } from "./bestandServer.js";

const _kautionTor = seriellesRepository(MATERIAL_KEY, {
  /** @rueckweg mieteKautionSetzen — « erstattet » se retire (erstattet: false), motif obligatoire. */
  async mieteKautionSetzen({ id, erstattet = true, datum = null, grund = null, wer = null, rolle, schreibRechte } = {}) {
    mieteRecht(rolle, schreibRechte);
    if (!mieteGeldSicht(rolle)) throw new Error(KAUTION_FEHLER.recht);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const alt = mieteFinden(S, id);
    const stand = kautionStand(alt);
    const tag = mieteTag(datum) || "";
    if (stand && (erstattet ? stand.status === "erstattet" && stand.am === tag : stand.status === "offen")) return alt;   // le double clic rend l'existant
    const fehler = kautionFehler(alt, { erstattet, datum: tag, grund }, mieteHeute());
    if (fehler) throw new Error(fehler);
    const ts = new Date().toISOString();
    const kautionErstattet = erstattet ? { am: tag, von: mieteWer(wer), ts } : null;
    const aktion = erstattet ? "kaution_erstattet" : "kaution_offen";
    // 11.11.2026 · S-FLOTTE-08b (bus …M2_s-flotte…c9za) — UN PAS DE KAUTION DANS
    // `miete[].verlauf` DISAIT L'ÉTAT DE LA KAUTION À QUI NE VOIT PAS LES EUROS.
    // Le serveur retire `miete[].kautionErstattet` et `nebenkosten[].betrag` aux
    // profils sans `mieteGeldSicht` (20261111422000 / 422200, m2/s-flotte), mais la
    // règle « ohne » ne filtre PAS une liste imbriquée par valeur : un pas
    // « kaution_erstattet » / « kaution_offen » dans `verlauf` restait lisible par
    // tous, motif et ancienne date compris (`war`).
    // L'acte n'est pas perdu : il reste en ENTIER dans les deux écritures que le
    // serveur sait retirer — la ligne d'audit du module (`mieteSchreiben`
    // ci-dessous, `miete_kaution_*`, avec `vorher`/`nachher`) et le journal
    // (`logEreignis`, `material_miete_kaution_*`). Rien ne LIT `miete[].verlauf`
    // dans le module (il ne s'écrit que par les 6 gestes de location) : l'écran
    // `MaterialMiete.jsx` ne l'affiche pas, `kautionStand` ne le regarde pas.
    const neu = { ...alt, kautionErstattet, geaendertAm: ts };
    await mieteSchreiben(S, mieteListe(S).map((x) => (x && x.id === id ? neu : x)),
      { aktion: `miete_${aktion}`, zielId: id, wer: mieteWer(wer), grund: erstattet ? null : clean(grund), ts,
        vorher: { kautionErstattet: alt.kautionErstattet || null }, nachher: { kautionErstattet } });
    await logEreignis({ domaene: "material", aktion: `material_miete_${aktion}`, akteur: mieteWer(wer) || "Material", rolle: rolle || null, ref: id,
        grund: erstattet ? null : clean(grund), vorher: stand ? stand.status : null, nachher: erstattet ? `erstattet · ${tag}` : "offen",
        details: { bezeichnung: alt.bezeichnung, vermieter: alt.vermieter && alt.vermieter.name, baustelle: alt.baustelle } });
    mieteNeuLesen();
    return neu;
  },
}, { wache: torWache("material") });
materialRepository.mieteKautionSetzen = _kautionTor.mieteKautionSetzen;

// ============================================================
//  11.11.2026 · PR-verw-c-01 (bus …p-verw-c…0bvp) et P024-05 — UNE FICHE
//  D'ARTICLE PÉRIMÉE ÉCRASAIT LE STOCK. Le formulaire recopie la fiche entière
//  (App.jsx `setInvForm({...a})`) et la porte réécrivait ses 11 champs : la
//  livraison enregistrée entre-temps par un autre poste disparaissait
//  (10 au lieu de 25), « ✓ Artikel gespeichert ».
//  LA RÈGLE, sans toucher l'écran : la LECTURE (`uebersicht`, le chemin de
//  `mat.inventar`) pose sur chaque fiche `_fp`, l'empreinte des champs que le
//  formulaire écrit, telle qu'au magasin à cet instant. La porte compare : le
//  magasin a changé un de ces champs depuis → refus nommé ; le magasin porte
//  déjà exactement la saisie (double clic, même geste ailleurs) → l'existant.
//  `_fp` n'est jamais persisté (`felder` ne le prend pas ; `sSet` l'ôte au
//  besoin). Une fiche sans `_fp` (import, ancien client) passe comme avant.
// ============================================================
const ARTIKEL_FORM_FELDER = ["name", "kategorie", "gruppe", "einheit", "bestand", "mindest", "preis", "standort", "notiz", "lager", "qrAnzahl"];
const ARTIKEL_VERALTET = "Der Artikel wurde inzwischen geändert — bitte neu öffnen";
function artikelFp(a) {
  return JSON.stringify(ARTIKEL_FORM_FELDER.map((k) => { const v = a ? a[k] : null; return v === undefined || v === "" ? null : v; }));
}
function mitLeseStand(inventar) {
  return (inventar || []).map((a) => (a && typeof a === "object" ? { ...a, _fp: artikelFp(a) } : a));
}
/** "gleich" (le magasin porte déjà la saisie), "ok", ou jette le refus. */
function artikelLeseStandPruefen(alt, fp, felder) {
  const jetzt = artikelFp(alt);
  if (jetzt === artikelFp({ ...alt, ...felder })) return "gleich";
  if (jetzt !== fp) throw new Error(ARTIKEL_VERALTET);
  return "ok";
}
function ohneLeseStand(v) {
  if (!v || !Array.isArray(v.inventar) || !v.inventar.some((a) => a && a._fp !== undefined)) return v;
  return { ...v, inventar: v.inventar.map((a) => { if (!a || a._fp === undefined) return a; const { _fp, ...rest } = a; void _fp; return rest; }) };
}

// ------------------------------------------------------------
// H-MAT-VERLUST · VOLET MA (12.11.2026, M1.ba-16) — posé EN FIN DE FICHIER : le drehbuch du
// Gate Sweep cite ce fichier par numéro de ligne ; rien n'est inséré au-dessus d'une ligne citée.
const verlustMaKv = {
  // ============================================================
  //  H-MAT-VERLUST · VOLET MA — le MA DÉCLARE une perte (verlustNachtraeglich.js).
  //  Aucun droit Material exigé (c'est l'app du MA) ; la règle serveur de
  //  state:material (20261112418530) n'accepte qu'une entrée NEUVE à son nom.
  //  Le Bestand ne bouge pas. Idempotent par clientRequestId.
  // ============================================================
  async verlustMaMelden({ artikelId, baustelle, menge, grund, feststellungsDatum = null, fotoId = null, fotoName = null,
    wer = null, maId = null, clientRequestId = null } = {}) {
    const S = norm(await sGet(MATERIAL_KEY, null));
    const liste = Array.isArray(S.verlustMeldungenMa) ? S.verlustMeldungenMa : [];
    const ruf = clean(clientRequestId) || null;
    const schon = ruf && liste.find((x) => x && x.clientRequestId === ruf);
    if (schon) return { ...schon, wiederholt: true };
    const artikel = S.inventar.find((x) => x.id === artikelId);
    const heute = berlinTag(new Date());
    const f = verlustMaFehler({ artikel, baustelle, menge, grund, feststellung: feststellungsDatum, heute });
    if (f) throw new Error(f);
    const gemeldetVon = clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null;
    if (!gemeldetVon) throw new Error("Name fehlt");
    const ts = new Date().toISOString();
    const neu = { id: uid(), artikelId, artikel: artikel.name, menge: zahl(menge), baustelle: clean(baustelle), grund: clean(grund),
      feststellungsDatum: clean(feststellungsDatum) || heute, fotoId: fotoId || null, fotoName: clean(fotoName) || null,
      gemeldetVon, ...(clean(maId) && verlustEntscheidGlockeAn() ? { maId: clean(maId) } : {}), gemeldetAm: ts, clientRequestId: ruf };   // maId : l'adresse de la cloche de retour (M8 nuit 1121) ; absent ou clé AUS = comme avant
    const audit = [...S.audit, { id: uid(), aktion: "material_verlust_ma_gemeldet", zielId: neu.id, artikelId, artikel: neu.artikel,
      baustelle: neu.baustelle, menge: neu.menge, wer: gemeldetVon, grund: neu.grund, ts, vorher: null,
      nachher: { verlustMeldung: neu.artikel }, daten: { ...neu } }];
    await sSet(MATERIAL_KEY, { ...S, verlustMeldungenMa: [...liste, neu], audit });
    await logEreignis({ domaene: "material", aktion: "material_verlust_ma_gemeldet", akteur: gemeldetVon, grund: neu.grund,
      vorher: null, nachher: neu.artikel, ref: neu.id, dateien: fotoId ? [fotoId] : null,
      details: { artikelId, artikel: neu.artikel, menge: neu.menge, baustelle: neu.baustelle, feststellungsDatum: neu.feststellungsDatum } });
    materialMelden({ id: `mat-verlust-ma:${neu.id}`, an: "dispo:material", typ: "material_verlust_ma", prioritaet: verlustEntscheidGlockeAn() ? "wichtig" : "hoch",
      titel: "Verlust gemeldet (MA)", text: `${neu.artikel} · ${neu.baustelle} · ${neu.menge} · ${gemeldetVon}`, ziel: { view: "material" } });
    try { queryClient.invalidateQueries({ queryKey: ["material"] }); } catch { /* hors React */ }
    return neu;
  },

  /** @rueckweg verlustMaMelden — le bureau tranche : « uebernommen » (après la feuille H-MAT, avec `verlustId`)
   *  ou « abgelehnt » (motif obligatoire). Sous le droit Material ; l'entrée du MA reste telle quelle. */
  async verlustMaEntscheiden(meldungId, { entscheid, grund = null, verlustId = null, wer = null, rolle, schreibRechte } = {}) {
    const rechtFehler = materialRechtFehler(rolle, schreibRechte);
    if (rechtFehler) throw new Error(rechtFehler);
    if (entscheid !== "uebernommen" && entscheid !== "abgelehnt") throw new Error("Unbekannte Entscheidung");
    if (entscheid === "abgelehnt" && !clean(grund)) throw new Error(VERLUST_TEXTE.grundPflicht);
    const S = norm(await sGet(MATERIAL_KEY, null));
    const m = (S.verlustMeldungenMa || []).find((x) => x && x.id === meldungId);
    if (!m) throw new Error("Meldung nicht gefunden");
    const alle = Array.isArray(S.verlustMeldungenMaEntscheid) ? S.verlustMeldungenMaEntscheid : [];
    const schon = verlustMaStand(m, alle);
    if (schon) return { ...schon, wiederholt: true };
    const ts = new Date().toISOString();
    const e = { id: uid(), meldungId, entscheid, grund: clean(grund) || null, verlustId: clean(verlustId) || null, wer: clean(wer) || null, ts };
    await sSet(MATERIAL_KEY, { ...S, verlustMeldungenMaEntscheid: [...alle, e],
      audit: [...S.audit, { id: uid(), aktion: "material_verlust_ma_" + entscheid, zielId: meldungId, artikelId: m.artikelId,
        artikel: m.artikel, baustelle: m.baustelle, menge: m.menge, wer: e.wer, grund: e.grund, ts,
        vorher: { status: "offen" }, nachher: { status: entscheid, verlustId: e.verlustId } }] });
    await logEreignis({ domaene: "material", aktion: "material_verlust_ma_" + entscheid, akteur: e.wer || "Material", grund: e.grund,
      vorher: "offen", nachher: entscheid, ref: meldungId, details: { artikel: m.artikel, menge: m.menge, baustelle: m.baustelle,
        gemeldetVon: m.gemeldetVon, verlustId: e.verlustId } });
    const glocke = verlustEntscheidGlockeAn() ? verlustMaEntschiedenNotif(m, e) : null; if (glocke) materialMelden(glocke); if (verlustEntscheidGlockeAn()) void Promise.resolve().then(() => notificationsRepository.zurueckziehen("mat-verlust-ma:" + meldungId)).catch(() => {}); return e;   // APP-AUDIT MAT 28.11 : la tâche du bureau (mat-verlust-ma:<id>, verlustMaMelden) tombe avec la décision, comme rgPruefungGlockeWeg ; même clé que la cloche de retour (AUS = rien n'est retiré)   // M8 nuit 1121 (décision M6) : le résultat revient au MA ; jamais attendu (hors ligne, le bureau garde la main) ; sans maId, pas de cloche
  },
};

// audit ba-16 MA-04 (12.11.2026) — la reprise d'une déclaration de perte du MA est IDEMPOTENTE :
// si une perte porte déjà ce meldungId (ligne d'audit material_verlust* ; la porte H-MAT garde
// p_audit tel quel, alors qu'elle filtre les champs de l'entrée), on la rend sans rebaisser le Bestand.
function verlustMitMeldung(S, wert, feld = "meldungId") {
  if (!wert) return null;
  const z = [...(S.audit || [])].reverse().find((x) => x && x[feld] === wert && /^material_verlust/.test(String(x.aktion || "")));
  if (!z) return null;
  const nachtraeglich = z.aktion === "material_verlust_nachtraeglich";
  const e = nachtraeglich ? (S.verlusteNachtraeglich || []).find((v) => v.id === z.zielId) : (S.bewegungen || []).find((b) => b.id === z.zielId);
  if (!e || e.storniert) return null;
  return { weg: nachtraeglich ? "nachtraeglich" : "ausgabe", eintrag: e, wiederholt: true };
}

// audit ba-16 MA-02 (12.11.2026) : seul le DESTINATAIRE répond à sa remise. Interrupteur client read_from, AUS par défaut.
export const UEBERGABE_NUR_EMPFAENGER = "material:uebergabe_nur_empfaenger";

// ============================================================
//  12.11.2026 · PR-verw-c-01 (M2.smart-f1, ordre M2) — LE CHEMIN DES DONNÉES
//  AUSSI. La garde `_fp` du 11.11 protège l'ÉCRAN (la lecture pose `_fp`) ;
//  un appelant qui envoie une fiche lue AVANT la livraison d'un autre, SANS
//  `_fp`, écrasait encore le stock (10 au lieu de 25).
//  VERROU OPTIMISTE : chaque fiche porte `fassung` (absente = 0). Toute
//  écriture de la fiche l'avance de 1 ; une fiche envoyée sans `_fp` dont la
//  `fassung` n'est plus celle du magasin est refusée (« inzwischen geändert »).
//  INTERRUPTEUR `read_from["material.fiche_fassung"] = "ein"` ; absent ou
//  toute autre valeur : AUS, la porte d'hier au bit près (rien n'est ajouté
//  à la fiche, rien n'est refusé). Fiche : docs/schalter/material-fiche-fassung.md.
// ============================================================
const MATERIAL_FASSUNG = "material.fiche_fassung";
function materialFassungAn() {
  try { const k = verwCKarte(); return !!k && k[MATERIAL_FASSUNG] === "ein"; } catch { return false; }
}
const fassungVon = (x) => { const v = Number(x && x.fassung); return Number.isFinite(v) && v > 0 ? v : 0; };
function materialFassungPruefen(alt, artikel) {
  if (!materialFassungAn() || !artikel || artikel._fp !== undefined) return;
  if (fassungVon(artikel) !== fassungVon(alt)) throw new Error(ARTIKEL_VERALTET);
}
function materialFassungWeiter(alt) {
  return materialFassungAn() ? { fassung: fassungVon(alt) + 1 } : {};
}

// BA-05 · posé EN FIN DE FICHIER : le drehbuch du Gate Sweep cite ce fichier par
// numéro de ligne ; rien n'est inséré au-dessus d'une ligne citée.
/** BA-05 · interrupteur du droit de `inventarFeld` (AUS par défaut). */
export const INVENTARFELD_RECHT_SCHALTER = "material_inventarfeld_recht";
function inventarFeldRechtAn() { try { return schalterAn(INVENTARFELD_RECHT_SCHALTER); } catch { return false; } }
// BA-05 · 12.11.2026, DÉCISION M1 « Teilannahme fehlt » — le Lager ne croit jamais rentrée une
// pièce qui manque. AUS (défaut) = cahier §8 actuel : le reliquat rentre au Lager. AN : le reliquat
// qu'un MA déclare MANQUANT (case `restFehlt` ou motif « fehlt ») rentre GESPERRT (`zustand: defekt`,
// hors disponible) jusqu'à ce que le Lager tranche (`defektErledigen` : repariert = wiedergefunden,
// verschrottet = verloren). Fiche : docs/schalter/material-teilannahme-fehlt.md.
export const TEILANNAHME_FEHLT_SCHALTER = "material_teilannahme_fehlt";
export const TEILANNAHME_FEHLT_MOTIV = /\bfehl(t|en|end|ende)\b/i;
export function teilannahmeFehltAn() { try { return schalterAn(TEILANNAHME_FEHLT_SCHALTER); } catch { return false; } }   // lu aussi par l'ecran du MA (la case « Der Rest fehlt »)
function fehltRestVon({ annahme, zurueck, strittig, restFehlt, notiz }) {
  // DÉCISION M1 (interrupteur AUS) : un reliquat déclaré MANQUANT d'une sortie DU LAGER rentre gesperrt.
  return annahme === "teilweise" && zurueck > 0 && !strittig && teilannahmeFehltAn()
    && (restFehlt === true || TEILANNAHME_FEHLT_MOTIV.test(clean(notiz)));
}

// REPRISE 15.12.2026 · hotfix:lager_zuordnen_1215 (AUS par défaut) — « Zuordnen » / « Zuordnung lösen » : un nom du plan
// gardé SUR l'article (`zugeordneteNamen`), même file et même garde que ses sœurs ; le corps vit dans namenZuordnungTor.js.
// Une porte À PART (`materialZuordnungTor`), pas une méthode de plus sur `materialRepository` (liste de portes épinglée).
// Fiche : docs/schalter/hotfix-lager-zuordnen-1215.md. Clé AUS : la porte refuse, rien ne s'écrit.
import { namenZuordnungTorBauen } from "./namenZuordnungTor.js"; import { schreibRechteAktuell as zuordnungRechte } from "../../lib/roles.js";
export const materialZuordnungTor = seriellesRepository(MATERIAL_KEY, namenZuordnungTorBauen({
  lesen: async () => norm(await sGet(MATERIAL_KEY, null)), schreiben: (S) => sSet(MATERIAL_KEY, S), uid, logEreignis,
  darf: (rolle, rechte) => darfSchreiben("material", clean(rolle != null ? rolle : ((verlaufAkteur() || {}).drole || "")), rechte != null ? rechte : zuordnungRechte()),
  akteur: (wer) => akteurPerson(wer) || akteurPerson(verlaufAkteur()) || null, fassungWeiter: materialFassungWeiter,
  neuLesen: () => queryClient.invalidateQueries({ queryKey: ["material"] }),
}), { wache: torWache("material") });

/** MA-2 (23.12.2026) — die enge Tür hat am Server geschrieben, nicht `sSet` : die gelesene Kopie (storage.js, PERF-0311 ②,
 *  bis 15 s ohne Rundweg) ist damit alt. Ohne diesen Satz stand eine beantwortete Übergabe weiter « zu bestätigen ». */
function nachTuerFrisch() { try { versionVergessen(MATERIAL_KEY, false); } catch { /* die nächste Lesung entscheidet */ } }
