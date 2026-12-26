// ============================================================
//  BÜRO-TAB — cahier §6 (Bloc 2.3) + Bloc 15 (mission 48).
//  Le Lohn-Manager SAISIT, CORRIGE et VALIDE les heures Büro (jamais
//  déduites du plan) — seules les heures VALIDÉES font foi. Chaque MA de
//  bureau peut porter un salaire mensuel FIXE et des heures prévues
//  Tag/Woche/Monat ; le mois se CLÔTURE. La ventilation affiche
//  Baustelle | Büro | Gesamt — trois colonnes, jamais fusionnées.
//  Accessible : Lohn, GF, Admin — et Einsatzleitung en LECTURE (Bloc 15).
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { Fragment, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import MonatFeld from "../../../components/MonatFeld.jsx"; import { dateiAusgeben } from "../../../lib/dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob (mêmes octets), même nom ; seule la livraison change
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { euroTausend as euro } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
// 30.09.2026 : un jour se lit « 28.09.2026 », comme ailleurs dans le Lohn
// (KonditionenGueltigAb) — jamais « 2026-09-28 », la clé brute du magasin.
import { monthKey, monthLabel, berlinZeit, berlinDatum } from "../../../lib/dates.js";
import { lohnDateiname } from "../../../lib/export/brand.js";
import { berechneLohnMonat } from "../logic.js"; import { useAzkAuszahlungBuero } from "../useAzkAuszahlung.js";   // B-13 Folge r363.6
// n°392 : qui peut LIRE les taux se lit à la source, jamais recopié ici.
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";
// R05/A1 (03.09.2026) : qui FERME le mois se lit dans la matrice, comme au
// Monatsabschluss — même service, même domaine « abschluss ».
import { rechteDienst } from "../../../lib/dienste.js";
// Q25 (03.09.2026) : qui SAISIT les heures de bureau se lit dans la même
// matrice — domaine « buero », posé dans roles.js le même matin.
import { darfSchreiben, siehtLohnJePerson } from "../../../lib/roles.js";
// 17.09.2026 (bloc BE) : qui fait SORTIR un fichier de paie de la maison se lit
// au même domaine que les quatre exports du Lohn-Monat — `lohn_export`, via la
// lecture qui tient quand la matrice ignore encore le domaine (rechte.js).
import { darfLohn } from "../rechte.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
// 29.09.2026 — WORTLAUT 227 (update 17 bis). LA SECONDE OPTION, DANS LE MÊME
// ONGLET. « une autre option doit pouvoir lui être proposée […] un panel
// visuel » : le calendrier du mois vient À CÔTÉ de « Büro-Tag erfassen », il
// ne le remplace pas. Les deux écrivent le même `state:buero` par la même
// porte, et la validation du mois ne change pas d'un octet.
import BueroKalender from "./BueroKalender.jsx"; import { bueroRueckfragen, bueroOhneSatzPruefliste, bueroOhneSatzVerweigern, bueroUeberlappungGrenze } from "../bueroPlausi.js";   // W1-d (16-H1/H2/H3) : Rückfrage vor dem Speichern, Prüfliste vor DATEV
import { konfigImMonat, konditionMonatAn } from "../bueroDatiert.js"; import { BUERO_KEY, bueroNetto } from "../buero.js"; import { leerSatz } from "../../../lib/planUngelesen.js"; import { bueroAusgleich, bueroMitAusgleich, bueroStandAlt } from "../bueroAusgleich.js"; import { bueroEinsaetzeFuer } from "../../../lib/lohnSchalter1117b1e.js"; import { datevZeilenOhnePnr, datevOhnePnrFragen } from "../datevOhnePnr.js"; import { useLohnAusgleich } from "../useLohnAusgleich.js"; import { lohnMonatMitAusgleich } from "../lohnMonatQuelle.js"; import { vierAugenFehler, VIER_AUGEN_TEXT } from "../buero.js"; import { bueroRepository, bueroMonat, bueroLohnMonat, bueroFixAbzugHinweis, bueroSoll, ventilation, bueroCsvDatev, bueroDatevZeilen, BUERO_QK, bueroOffeneEintraege, BUERO_OFFEN_TEXT, BUERO_OFFEN_NACH_ABSCHLUSS, bueroKategorienJeMa, bueroAbwesenheitDazu, bueroMitFoto, bueroStundenkonto } from "../buero.js"; import { sGet } from "../../../lib/storage.js"; import { verwaltungRepository } from "../../verwaltung/repository.js"; import { datevPnrPrueflisteBuero, datevPnrVerweigern } from "../../../lib/datevPersonalnr.js";
// n°238 : l'état du mois vient de son autorité, jamais d'un second calcul.
<<<<<<< ours
import { abschlussRepository } from "../../abschluss/repository.js"; import { abschlussVermerk } from "../../abschluss/logic.js"; import { bueroOhneNetzMelden } from "../bueroNetz.js"; import { useContext, useEffect } from "react"; import { MonatGeteiltKontext } from "./monatGeteilt.js"; import { bueroExportVermerk, bueroExportOffenBestaetigt, datevVermerkMonatAn, bueroSatzEinOrtAn } from "../bueroExportVermerk.js"; import { bueroStundenlohnAnzeige } from "../bueroPersonal.js";   /* P28, P29, P31 (LE-a) */
=======
import { abschlussRepository } from "../../abschluss/repository.js"; import { abschlussVermerk } from "../../abschluss/logic.js"; import { bueroOhneNetzMelden } from "../bueroNetz.js"; import { useContext, useEffect } from "react"; import { MonatGeteiltKontext } from "./monatGeteilt.js"; import { bueroMinijobAn, bueroMinijobUeber } from "../bueroMinijob1226.js"; import { bueroMonatZahl, bueroExportVermerk, bueroExportOffenBestaetigt, datevVermerkMonatAn, bueroSatzEinOrtAn } from "../bueroExportVermerk.js"; import { bueroStundenlohnAnzeige } from "../bueroPersonal.js";   /* P28, P29, P31 (LE-a) */
>>>>>>> theirs
// 05.09.2026 · S14 — LA HUITIÈME PORTE D'EXPORT DU MODULE ÉTAIT MUETTE.
// `LohnBereich.jsx#exportSpur` (l.145) promet en toutes lettres : « UNE SEULE
// PORTE […] les sept boutons d'export du module passent par ici, donc aucun ne
// peut redevenir muet en silence ». Le DATEV du BÜRO, ouvert plus tôt par le
// n°143 et vivant dans un AUTRE fichier, n'y passait pas. Mesuré par S14
// (« Verlauf : 2 × datev.exportiert avec le nom du fichier ») : deux fichiers
// de paie sortent de la maison pour le MÊME mois vers le MÊME Steuerberater,
// et le journal n'en nommait qu'un — l'audit qui demande « quelle paie est
// sortie, quand, dans quel fichier » ne voyait pas la moitié bureau.
// Même geste que les sept autres, à la lettre : domaine `lohn`, code
// `export_<art>` (souligné — R01/A13), `ref` qui NOMME le fichier. Le journal
// n'est pas une porte : le `catch` est vide, un témoin qui échoue ne retient
// jamais un fichier déjà parti.
import { logEreignis, verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js"; import { werWort } from "../../datencenter/hausWorte.js"; import BueroPersonal from "./BueroPersonal.jsx"; import { BueroHinweis } from "./EinsatzbereichFeld.jsx"; import { bueroZuerst, istBuero } from "../../../lib/einsatzbereich.js";

const fh = (h) => (Math.round((+h || 0) * 100) / 100).toLocaleString("de-DE");

export default function BueroTab({ einsaetze, sd, konfig, ist, statusMap, toast, suche, drole, befund = null, sonderfaelle = undefined, onZiel = null, mutiereStammdaten = null }) {
  const { gemeinsamerMonat = null, onMonat = null } = useContext(MonatGeteiltKontext) || {}; const [monat, setMonat] = useState(monthKey(new Date())); const [gmGesehen, setGmGesehen] = useState(null); if (gemeinsamerMonat && gemeinsamerMonat !== gmGesehen) { setGmGesehen(gemeinsamerMonat); if (gemeinsamerMonat !== monat) setMonat(gemeinsamerMonat); } useEffect(() => { if (onMonat && monat) onMonat(monat); }, [monat, onMonat]);   // P28 (16-M1, lohn:monat_geteilt) : l'état d'avant reste mot pour mot (épingle r05) ; le mois commun s'adopte au rendu et le choix y retourne par un effet ; AUS = {} → rien
  const [form, setForm] = useState({ maId: "", datum: "", von: "", bis: "", stunden: "", notiz: "" });
  // Wortlaut 227 : les DEUX options de saisie, dans le même onglet. « tag »
  // est celle d'hier et reste le défaut — personne ne perd son geste en
  // ouvrant l'écran ; « kalender » est la seconde, celle du panneau visuel.
  const [erfassungsArt, setErfassungsArt] = useState("tag");
  // Bloc 15 : les Konditionen d'un MA de bureau (fixe, Soll Tag/Woche/Monat).
  const [kForm, setKForm] = useState({ maId: "", modus: "stunden", fixgehalt: "", stundenTag: "", stundenWoche: "", stundenMonat: "", notiz: "" });
  // R05/A3 (03.09.2026) : le chemin du retour — un motif, jamais un silence.
  const [oeffnenOffen, setOeffnenOffen] = useState(false);
  const [grund, setGrund] = useState("");
  // 04.09.2026 — la reprise d'une validation d'heures : jamais sans motif.
  const [aufhebenFuer, setAufhebenFuer] = useState(null);
  const [aufhebenGrund, setAufhebenGrund] = useState("");
  // 04.09.2026 — la CORRECTION d'une écriture : la ligne ciblée, ses champs et
  // son motif. Le motif ne vit pas dans `korrForm` : il ne se garde pas d'une
  // correction à l'autre.
  const [korrFuer, setKorrFuer] = useState(null);
  const [korrGrund, setKorrGrund] = useState("");
  const [korrForm, setKorrForm] = useState({ datum: "", von: "", bis: "", stunden: "", notiz: "" });

  const schreibRechte = (sd && sd.schreibrechte) || null;
  // ============================================================
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q25). SAISIR LES HEURES DE BUREAU EST UN
  //  DOMAINE, PAS UNE LISTE RECOPIÉE DANS L'ÉCRAN.
  //
  //  CE QUI EST REMPLACÉ, mot pour mot :
  //    const darfBuchen = !drole || ["master","chefin","lohn"].includes(drole);
  //  La même faute que le n°392 a retirée aux taux et R05/A1 à la clôture,
  //  dans ce fichier même : trois verrous sur la MÊME matière — la paie du
  //  bureau — dont deux lisaient la matrice et le troisième une copie. La GF
  //  pouvait ouvrir le domaine « abschluss » à la Verwaltung sans jamais
  //  pouvoir lui ouvrir la SAISIE qui le précède.
  //
  //  MESURE : le domaine `buero` naît avec EXACTEMENT les trois profils que
  //  cette ligne nommait (roles.js#SCHREIB_BEREICHE.buero, standard
  //  ["master","chefin","lohn"]). Personne ne gagne ni ne perd un droit ce
  //  matin — Bloc 15 tient toujours : l'Einsatzleitung SUIT, elle ne saisit
  //  pas. Ce qui change : le droit se lit et se règle au tableau des droits.
  //  `!drole` (montage sans profil, bancs & vue Master) reste le repli.
  // ============================================================
  const darfBuchen = !drole || darfSchreiben("buero", drole, schreibRechte);
  // ============================================================
  //  R05/A1 (03.09.2026) — FERMER LA PAIE DU BUREAU N'EST PAS SAISIR.
  //
  //  Le bouton « Monat schließen » vivait derrière `darfBuchen`, une liste
  //  RECOPIÉE dans l'écran — le défaut que le n°392 a déjà corrigé six lignes
  //  plus haut pour les taux, et que le Monatsabschluss a corrigé le 02.09
  //  pour ce même domaine : la GF ajoutait la Verwaltung au domaine
  //  « abschluss », l'écran gardait le bouton caché ; elle retirait la
  //  Lohnbuchhaltung, le bouton restait affiché ET le dépôt acceptait, la
  //  `rolle` n'étant jamais passée. Deux verrous sur la MÊME matière — la paie
  //  d'un mois — répondaient deux choses.
  //
  //  Les deux étages lisent maintenant la même surcharge : l'écran ici, le
  //  dépôt dans `monatSchliessen(..., drole, schreibRechte)`. La SAISIE, elle,
  //  garde `darfBuchen` : Bloc 15 la donne au Lohnmanager, ce n'est pas la
  //  même décision et elle n'est pas tranchée ici.
  // ============================================================
  const darfSchliessen = darfBuchen
    && (!drole || rechteDienst.darf("abschluss", drole, schreibRechte));
  // ============================================================
  //  17.09.2026 (bloc BE) — LA HUITIÈME PORTE D'EXPORT N'AVAIT PAS DE SERRURE.
  //
  //  MESURÉ À LA LECTURE : les deux cartes de saisie et le bloc « prüfen &
  //  schließen », dans cet écran même, sont sous `darfBuchen` / `darfSchliessen`
  //  ; le bouton « ⬇ DATEV (Büro) » de l'en-tête, lui, n'avait AUCUNE garde.
  //  L'Einsatzleitung a le segment « buero » (sa seule vue Lohn, Q23) : elle
  //  atteignait donc ce bouton et faisait sortir de la maison le CSV des
  //  salaires de bureau — noms, heures, montants — à son nom dans le Verlauf.
  //  La fiche du document est explicite pour elle : « elle LIT le Lohn calculé
  //  […] elle n'écrit RIEN — ni Abzug, ni export, ni taux nominatif ».
  //
  //  MÊME DOMAINE QUE LES QUATRE AUTRES, pas un neuf : un export de paie
  //  appartient à `lohn_export` (décision C5), qu'il parle du chantier ou du
  //  bureau — deux fichiers, un seul droit. `!drole` reste le repli du fichier
  //  (montage sans profil, bancs & vue Master) : personne qui porte le droit
  //  aujourd'hui ne le perd.
  // ============================================================
  const darfExportieren = !drole || darfLohn("lohn_export", drole, schreibRechte);
  // ============================================================
  //  n°392 (28.08) — UN ZÉRO QUI ÉTAIT UN REFUS DE DROIT.
  //
  //  Depuis le n°370 les taux vivent dans `state:lohnsaetze`, derrière la
  //  serrure de la paie. L'Einsatzleitung a le SUIVI (Bloc 15, mission 48)
  //  mais pas `lohn.select` : la RLS lui rend zéro ligne, `rateFor` ne
  //  trouve aucun Grundlohn et rend 0 — et la ventilation imprimait
  //  « 4 h → 0,00 € ». Mesuré à l'écran le 28.08 : les six lignes du mois
  //  sont passées de 150,00/135,00/225,00/88,00 € à 0,00 €, heures
  //  inchangées, console muette.
  //
  //  Un droit retiré doit SE VOIR. Un montant qu'on n'a pas le droit de
  //  lire s'écrit « — », jamais « 0,00 € » : sinon il ne se distingue plus
  //  du zéro légitime (n°138), et deux lignes de ce même tableau valent
  //  vraiment zéro faute de Grundlohn réglé.
  //
  //  LE DRAPEAU SE LIT AU RÔLE, pas à la donnée : `sd.loehne` vide ne dit
  //  pas SI c'est un refus ou une entreprise qui n'a rien réglé — seul le
  //  rôle le sait de façon certaine. `darfLohnsaetze` est la liste de
  //  l'écran Stundenlöhne, la même que celle des écritures (lohnsaetze.js).
  //  03.09.2026 (Q15) — CORRECTION DE CE COMMENTAIRE : il disait « elle
  //  coïncide aujourd'hui avec `lohn.select` ». C'est FAUX depuis deux
  //  décisions. `lohn.select` est la permission du SUIVI, et Q23 (02.09) l'a
  //  ouverte à un 4ᵉ profil — l'Einsatzleitung l'a. Ce que `darfLohnsaetze`
  //  reproduit côté écran, c'est `lohnsatz.select` : la permission NEUVE des
  //  BARÈMES, posée le 03.09 par la migration 20260903091000, tenue aux trois
  //  profils d'hier (administrator, geschaeftsfuehrung, lohn) — exactement les
  //  trois que ce garde laisse passer. Les deux nombres devaient différer :
  //  4 rôles lisent le suivi, 3 lisent les taux. Si un jour la liste de
  //  l'écran et `lohnsatz.select` divergent, ce garde se ferme de trop et non
  //  de trop peu : il montre « inconnu » là où la donnée serait lisible —
  //  jamais un faux montant.
  // ============================================================
  //  ------------------------------------------------------------
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q15 / Q16). LA PAIE SE LIT À DEUX ÉTAGES.
  //
  //  La question que le n°392 laissait ouverte en toutes lettres —
  //  « l'Einsatzleitung DOIT-ELLE voir ces euros ? » — est tranchée :
  //   ① les TAUX NOMINATIFS (le €/h de CHACUN, écran Stundenlöhne) restent
  //      aux trois profils d'hier, derrière la permission neuve
  //      `lohnsatz.select` (posée par la migration du même matin) ;
  //   ② les EUROS DU SUIVI (Verdienst, Lohnkosten) restent LISIBLES à
  //      l'Einsatzleitung : le Bloc 15 lui donne le suivi, un suivi sans
  //      euros n'en est pas un.
  //
  //  `saetzeLesbar` garde donc son nom et sa source — c'est l'étage ① —, et
  //  `darfLohnsaetze("einsatzleiter")` reste FAUX. Ce qui change ici : les
  //  deux colonnes € de la ventilation ne sont plus gardées par lui.
  //  ------------------------------------------------------------
  const saetzeLesbar = !drole || darfLohnsaetze(drole);
  // Le bandeau ne cite plus `lohn.select` : ce n'est plus lui qui coupe.
  const N392_HINWEIS = tt("Stundensätze bleiben der Lohnbuchhaltung vorbehalten — Euro je Mitarbeiter sehen nur Geschäftsführung, Administration und Lohnbuchhaltung.");
  // ------------------------------------------------------------
  //  27.10.2026 — INHABER-QCM ERSETZT Q16. « Verdienst € » je Person sehen
  //  NUR master / chefin / lohn (`LOHN_JE_PERSON`, roles.js) ; l'option
  //  « Einsatzleiter » n'a PAS été choisie. Les deux colonnes € de la
  //  ventilation se ferment donc à tout autre profil — Einsatzleitung et QM
  //  compris, photo du mois clos (📷) comprise. Les HEURES restent : on masque
  //  le prix, pas le travail. Sans profil (banc, montage) : AUCUN montant —
  //  liste blanche (K4-QCM-LUECKEN 30.10.2026, Lücke 3).
  // ------------------------------------------------------------
  const euroJePerson = siehtLohnJePerson(drole);   // W4 → hatRecht('sonder.verdienst_je_person')
  const NUR_LOHN_JE_PERSON = tt("Euro je Mitarbeiter: nur Geschäftsführung, Administration und Lohnbuchhaltung.");
  const STRICH = <span className="fns" data-testid="buero-euro-gesperrt" title={NUR_LOHN_JE_PERSON}>—</span>;
  // CHOIX SECONDAIRE, LECTURE LA PLUS PRUDENTE (non tranché par Q16) : tant
  // que la migration n'a pas ouvert la lecture des montants à ce profil,
  // `rateFor` ne trouve aucun Grundlohn et rend 0. Écrire « 0,00 € » sur des
  // heures travaillées serait le mensonge exact que le n°392 a retiré — un
  // euro INVENTÉ. Un montant nul, sur des heures réelles, sans droit de lire
  // le taux, reste donc « — » et le dit. Dès que le montant existe, il
  // s'affiche : la décision n'attend rien.
  const BETRAG_UNBEKANNT = tt("Kein Betrag berechenbar — die Stunden stehen, der Stundensatz ist für dieses Profil nicht lesbar.");
  const betragZeigen = (betrag, stunden) => saetzeLesbar || +betrag > 0 || !(+stunden > 0);
  // ============================================================
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q15, LA MOITIÉ QUI RESTAIT).
  //  UN MONTANT DÉRIVÉ QU'ON NE PEUT PLUS CALCULER SE LIT SUR LA PHOTO.
  //
  //  Ce qui restait ouvert au-dessus (« CHOIX SECONDAIRE ») : l'Einsatzleitung
  //  voit les montants STOCKÉS du suivi, mais les DÉRIVÉS — les deux colonnes
  //  € de cette ventilation — se calculent ICI, dans le navigateur, avec le
  //  barème `sd.loehne` que Q15 lui a retiré (`rateFor` ne trouve rien, rend
  //  0, et `betragZeigen` écrit « — »). Elle suit un mois sans en voir un euro.
  //
  //  CE QU'ON NE FAIT PAS : recalculer la paie ailleurs. L'argent n'a qu'une
  //  autorité — lohn/logic.js —, pas une seconde en SQL ni une troisième ici.
  //  CE QU'ON FAIT : lire une valeur FIGÉE, celle que la clôture du mois a
  //  déjà prise. `schnappschuss` (abschluss/logic.js) gardait les totaux ; il
  //  garde depuis ce matin la ligne de chaque homme — même instant, mêmes
  //  chiffres. Ce n'est pas un calcul, c'est une photo qu'on relit.
  //
  //  UN MOIS PAS ENCORE CLOS N'A PAS DE PHOTO, et on n'en fabrique pas :
  //  « — » reste, et la phrase le dit franchement au lieu de laisser croire à
  //  une panne. Même doctrine que le n°392 — un montant absent se distingue
  //  d'un zéro, et il DIT pourquoi il est absent.
  //
  //  Le mois clos n'est lu que s'il est VRAIMENT clos : un mois rouvert n'a
  //  plus de vérité figée (`status !== "geschlossen"`), et sa photo redevient
  //  un souvenir — la même règle qu'`abweichungZumSchnappschuss`.
  // ============================================================
  const NUR_NACH_ABSCHLUSS = tt("Erst nach Monatsabschluss sichtbar");
  const AUS_DER_FOTO = tt("Festgehaltener Betrag aus dem Monatsabschluss — beim Schließen eingefroren, hier nicht neu gerechnet.");
  // ------------------------------------------------------------
  //  03.09.2026 — K-1675. LA COLONNE BÜRO A SA PROPRE PHOTO.
  //
  //  Ce commentaire disait, ce matin encore : « le verrou du bureau ne fige
  //  aucun montant, on ne fabrique pas la photo qui n'existe pas ». C'était
  //  vrai et c'était la MOITIÉ du défaut : la colonne Baustelle lisait la
  //  photo du Monatsabschluss, la colonne Büro restait à « — » même sur un
  //  mois définitivement clos. Depuis K-1675, `buero.js#monatSchliessen`
  //  prend sa photo à lui (`bueroSchnappschuss`, par personne : stunden,
  //  betrag, brutto) au moment de fermer. On la LIT — on ne la recalcule pas,
  //  et on n'en fabrique toujours pas là où il n'y en a pas.
  //
  //  DEUX PHOTOS, DEUX SOURCES, JAMAIS MÉLANGÉES : la colonne Baustelle lit
  //  `abschluss` (le mois de paie du chantier), la colonne Büro lit
  //  `bueroabschluss` (le verrou du bureau). Les deux verrous se posent
  //  séparément — le cahier §6 : « deux calculs qui ne se mélangent jamais ».
  //  Un mois dont le chantier est clos et le bureau ouvert affiche donc un
  //  euro à gauche et un tiret à droite : c'est l'état réel, pas une panne.
  // ------------------------------------------------------------
  const qAbschluss = useQuery({
    // Même clé que l'écran de clôture (MonatsAbschluss.jsx) : une seule
    // lecture pour les deux écrans, et le cache se vide au même moment.
    queryKey: ["abschluss", monat],
    queryFn: () => abschlussRepository.fuerMonat(monat),
  });
  const foto = useMemo(() => {
    const ab = qAbschluss.data;
    return ab && ab.status === "geschlossen" && ab.schnappschuss ? ab.schnappschuss : null;
  }, [qAbschluss.data]);
  // La photo se retrouve par `maId` d'abord (l'identifiant ne ment pas), par
  // le nom ensuite : les lignes ouvertes par la seule retenue (Q11) n'ont pas
  // d'Einsatz, donc pas de `maId`, et le nom est tout ce qu'elles portent.
  const fotoJe = useMemo(() => {
    const m = new Map();
    for (const z of (foto && foto.lohn && foto.lohn.jeMitarbeiter) || []) {
      if (z && z.maId) m.set("id:" + String(z.maId), z);
      const n = String((z && z.name) || "").trim().toLowerCase();
      if (n && !m.has("na:" + n)) m.set("na:" + n, z);
    }
    return m;
  }, [foto]);
  const fotoBetrag = (z) => {
    const t = fotoJe.get("id:" + String((z && z.maId) || ""))
      || fotoJe.get("na:" + String((z && z.name) || "").trim().toLowerCase());
    return t && t.brutto != null ? t.brutto : null;
  };
  // ------------------------------------------------------------
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q4). LE BULLETIN NE SE VÉRIFIE PAS À LA
  //  CALCULETTE, ET IL DOIT LE DIRE.
  //
  //  MESURE (R02, ce matin, nachweis.js) : 06:45–15:20 moins 30 min de pause
  //  = 485 min nettes, 18,00 €/h. La colonne des heures imprime R2(485/60) =
  //  8,08 h ; la paie, elle, compte 485/60 × 18,00 = 145,50 €. Qui multiplie
  //  ce qu'il LIT trouve 145,44 € et croit à une erreur de six centimes.
  //  L'euro NE CHANGE PAS — c'est le bon, il vient de la vraie durée. Seule
  //  la raison de l'écart devient visible. Même règle ici : `fh()` arrondit
  //  les heures à deux décimales, les euros viennent de `bueroLohnMonat`.
  // ------------------------------------------------------------
  const RUNDUNG_HINWEIS = tt("Stunden gerundet angezeigt — der Lohn rechnet mit der exakten Dauer.");
  // 01.10.2026 · n°159 : QUI AGIT A UN NOM — la personne de la session
  // d abord ; le libellé du profil seulement quand personne n est connu.
  const wer = akteurPerson(verlaufAkteur()) || (drole === "master" ? tt("Admin") : drole === "chefin" ? tt("Geschäftsführung") : tt("Lohnbüro"));

  const q = useQuery({ queryKey: BUERO_QK, queryFn: async () => { const [liste, papierkorb, bkonfig, abschluesse] = await Promise.all([
    bueroRepository.liste(),
    // 04.09.2026 — la corbeille se LIT à l'écran : une pièce jetée qui ne
    // s'affiche nulle part est effacée pour de bon aux yeux de qui l'utilise.
    bueroRepository.papierkorb(),
    bueroRepository.konfigListe(),
    bueroRepository.abschluesse()]);   // R3.4 Lohn-Perf : les quatre lectures ENSEMBLE (en file : 4 allers-retours, 1,35 s à RTT 250)
    return { liste, papierkorb, bkonfig, abschluesse }; } });
  const liste = useMemo(() => (q.data && q.data.liste) || [], [q.data]);
  const bkonfig = useMemo(() => (q.data && q.data.bkonfig) || {}, [q.data]); const konfigMonat = useMemo(() => konfigImMonat(bkonfig, monat), [bkonfig, monat]);
  // « Le verrou du Büro ne se lève jamais » (02.09.2026, agents) : depuis que
  // monatOeffnen existe, la clé SURVIT à la levée — elle porte son histoire —
  // et seul `status: "geschlossen"` ferme, comme au verrou du mois.
  const bAbschluss = ((q.data && q.data.abschluesse) || {})[monat] || null;
  const geschlossen = !!bAbschluss && bAbschluss.status !== "offen";
  // K-1675 : la photo du BUREAU. Même règle de lecture que celle du chantier
  // — seul un mois VRAIMENT clos porte une vérité figée ; un mois rouvert la
  // garde en mémoire (la clé survit) mais ne l'affiche plus.
  const bFoto = useMemo(
    () => (bAbschluss && bAbschluss.status === "geschlossen" && bAbschluss.schnappschuss
      ? bAbschluss.schnappschuss : null),
    [bAbschluss]
  );
  // Les écritures du bureau portent un `maId` et rien d'autre : pas de ligne
  // sans identifiant ici (le cas Q11 est propre au chantier). On garde
  // néanmoins le repli par le nom, pour la même raison qu'à côté — un
  // Mitarbeiter renommé ne doit pas perdre son euro.
  const bFotoJe = useMemo(() => {
    const m = new Map();
    for (const z of (bFoto && bFoto.lohn && bFoto.lohn.jeMitarbeiter) || []) {
      if (z && z.maId) m.set("id:" + String(z.maId), z);
      const n = String((z && z.name) || "").trim().toLowerCase();
      if (n && !m.has("na:" + n)) m.set("na:" + n, z);
    }
    return m;
  }, [bFoto]);
  const bueroFotoBetrag = (z) => {
    const t = bFotoJe.get("id:" + String((z && z.maId) || ""))
      || bFotoJe.get("na:" + String((z && z.name) || "").trim().toLowerCase());
    return t && t.betrag != null ? t.betrag : null;
  };

  const eintraege = useMemo(() => liste.filter((e) => String(e.datum || "").slice(0, 7) === monat)
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum))), [liste, monat]);
  // r35 W3 : les écritures du mois que personne n'a jugées — elles bloquent la clôture.
  const monatZahl = () => ({ monat, stunden: eintraege.reduce((s, e) => s + (+e.stunden || 0), 0), personen: new Set(eintraege.map((e) => e.maId)).size });   // 25.12 (A6)
  const offeneImMonat = useMemo(() => bueroOffeneEintraege(eintraege, monat).length, [eintraege, monat]);
  const korb = useMemo(() => ((q.data && q.data.papierkorb) || [])
    .filter((e) => String(e.datum || "").slice(0, 7) === monat), [q.data, monat]);

  const { fuer: azkAuszahlungFuer, kategorienJeMaFuer: bstKategorienFuer } = useAzkAuszahlungBuero({ sd, einsaetze, ist, befund }); const bstAusgleichFuer = useLohnAusgleich({ sd, einsaetze, konfig, ist, statusMap, kategorienJeMaFuer: bstKategorienFuer, befund, sonderfaelle, azkAuszahlungFuer });   /* LOT K 5 : l'Ausgleich d'un mois rouvert, du même bâtisseur que le Lohn-Monat */   // Baustelle : le calcul EXISTANT du Lohn-Monat — pas un deuxième moteur. · B-13 Folge r363.6 : + das AZK-Geld (Abbau bezahlt) aus DERSELBEN Quelle wie Lohn-Monat und DATEV (useAzkAuszahlung.js)
  const baustelleOhneAusgleich = useMemo(
    () => berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, kategorienJeMa: bstKategorienFuer(monat), azkAuszahlungJeMa: azkAuszahlungFuer(monat) }),   // paie A3 : + les absences payées (Urlaub, Krank, Feiertag, UP) — sans elles « Baustelle € » restait sous le Brutto du Lohn-Monat
    [einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, azkAuszahlungFuer, bstKategorienFuer]
  ); const baustelle = useMemo(() => lohnMonatMitAusgleich(baustelleOhneAusgleich, { einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, kategorienJeMa: bstKategorienFuer(monat), azkAuszahlungJeMa: azkAuszahlungFuer(monat) }, bstAusgleichFuer), [baustelleOhneAusgleich, einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, azkAuszahlungFuer, bstKategorienFuer, bstAusgleichFuer]);   // LOT K 5 (11.11.2026) : « Baustelle € » = le Brutto que le Lohn-Monat paie, Ausgleich d'un mois rouvert compris — recalculé SEULEMENT quand ce mois en porte un
  // Bloc 15 : le Büro FOI — heures VALIDÉES (et salaire fixe si réglé).
  const abwQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) }); const abwVwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() }); const bAusQ = { eintraege: liste, sd, konfig: bkonfig, antraege: abwQ.data || [], schulungen: (abwVwQ.data && abwVwQ.data.schulungen) || [], einsaetze: bueroEinsaetzeFuer(einsaetze), ist, befund }; const bueroAus = useMemo(() => bueroAusgleich({ ...bAusQ, monat }), [liste, sd, bkonfig, abwQ.data, abwVwQ.data, monat, einsaetze, ist, befund]); const bueroAltStand = useMemo(() => bueroStandAlt({ ...bAusQ, monat }), [liste, sd, bkonfig, abwQ.data, abwVwQ.data, monat, einsaetze, ist, befund]); const buero = useMemo(() => bueroMitAusgleich(bueroMitFoto(bueroAbwesenheitDazu(bueroLohnMonat(liste, sd, monat, bkonfig), sd, monat, bueroKategorienJeMa({ sd, monat, eintraege: liste, antraege: abwQ.data || [], schulungen: (abwVwQ.data && abwVwQ.data.schulungen) || [], konfig: bkonfig, einsaetze: bueroEinsaetzeFuer(einsaetze), ist, befund })), bFoto), bFoto ? null : bueroAus, sd), [liste, sd, monat, bkonfig, abwQ.data, abwVwQ.data, bFoto, bueroAus, einsaetze, ist, befund]);   /* 05.11.2026 · LN-ABGLEICH : nur mit sd.bereitsAusgezahltAlt — der Büro-Ausgleich der alt ausgezahlten Vormonate (bueroAusgleich.js, Lohnart 1014) ; ein geschlossener Monat trägt ihn in seiner Photo */ const kontoJe = useMemo(() => Object.fromEntries(((sd && sd.mitarbeiter) || []).filter((m) => m && m.einsatzbereich === "buero").map((m) => [m.id, bueroStundenkonto({ sd, maId: m.id, bisMonat: monat, eintraege: liste, antraege: abwQ.data || [], schulungen: (abwVwQ.data && abwVwQ.data.schulungen) || [], konfig: bkonfig, einsaetze: bueroEinsaetzeFuer(einsaetze), istKarte: ist, befund }).pop()]).filter(([, k]) => k)), [sd, monat, liste, abwQ.data, abwVwQ.data, bkonfig, einsaetze, ist, befund]);   // F0 (R354) : die bezahlten Abwesenheiten im Stundenlohn — dieselben Schlüssel wie LohnBereich (Q_ANTRAEGE, Q_VERWALTUNG)
  const erfasst = useMemo(() => bueroMonat(liste, sd, monat), [liste, sd, monat]);

  // ============================================================
  //  16.10.2026 · BUGS-947 (S162-3) — LE RÉCAPITULATIF PERDAIT DEUX HOMMES
  //  SUR TROIS CHEMINS.
  //
  //  (a) CELUI QUI N'A QUE DES HEURES NON VALIDÉES N'AVAIT PAS DE LIGNE.
  //  La boucle parcourait `buero` — le calcul FOI, c'est-à-dire les heures
  //  VALIDÉES (Bloc 15). `erfasst` ne venait qu'Être LU à l'intérieur, pour
  //  le jeton rouge « +x » (« erfasst, aber noch nicht validiert »). Un
  //  homme dont TOUTES les heures du mois attendent encore la validation
  //  n'entrait donc dans aucune des deux boucles : pas de ligne, pas de
  //  jeton, et le seul écran qui réclame cette validation ne la réclamait
  //  pas. C'est le cas le plus courant du début de mois, et celui qui coûte :
  //  des heures saisies qui ne seront jamais payées parce que personne ne
  //  sait qu'elles attendent.
  //
  //  (b) UNE LIGNE DE CHANTIER SANS `maId` NE SE RETROUVAIT JAMAIS.
  //  Elle est rangée sous `r.maId || r.name` — donc sous un NOM quand
  //  l'identifiant manque (le cas de l'homme sorti du registre, déjà nommé
  //  par le jeton « Nicht mehr in den Stammdaten » de cet écran) — et la
  //  seconde boucle demandait `je.get(maId)`. Elle ne trouvait rien, ouvrait
  //  une DEUXIÈME ligne pour le même homme, et le total du mois le comptait
  //  deux fois : une fois son chantier, une fois son bureau, côte à côte,
  //  comme deux personnes.
  //
  //  LE NOM NE SERT QUE LÀ OÜ IL N'Y A PAS D'IDENTIFIANT. C'est la même
  //  discipline que `lohnZeilenVon` (repository.js, S168-3) : l'index par nom
  //  ne contient QUE les lignes orphelines, donc un homonyme ne peut pas
  //  attraper la ligne de l'autre — deux « Müller » identifiés restent deux
  //  lignes.
  // ============================================================
  const zeilen = useMemo(() => {
    const je = new Map();
    // L'index des lignes de chantier ORPHELINES, par nom : la seule
    // population où le nom a encore autorité.
    const ohneId = new Map();
    for (const r of baustelle.rows) {
      const schluessel = r.maId || r.name;
      je.set(schluessel, { name: r.name, maId: r.maId,
        bst: { stunden: r.netMin / 60, betrag: r.brutto, azk: r.azkAuszahlung || 0 } });   // B-13 Folge : `azk` = der Teil von `brutto`, der AZK-Abbau bezahlt ist
      if (!r.maId && r.name) ohneId.set(r.name, schluessel);
    }
    // (a) les deux mondes du Büro : ce qui est VALIDÉ et ce qui est seulement
    // SAISI. L'union, pour qu'aucun des deux ne fasse disparaître un homme.
    for (const maId of new Set([...Object.keys(buero), ...Object.keys(erfasst)])) {
      const b = buero[maId] || { stunden: 0, betrag: 0, fix: undefined };
      const m = (sd.mitarbeiter || []).find((x) => x.id === maId);
      // (b) la ligne de chantier se cherche par l'identifiant, puis — à défaut
      // seulement — par le nom des lignes qui n'en portent pas.
      const name = (m && m.name) || maId;
      const vorhanden = je.get(maId)
        || (m && m.name && ohneId.has(m.name) ? je.get(ohneId.get(m.name)) : null);
      // n°137 : un Mitarbeiter absent des Stammdaten laissait son ID passer
      // pour un nom dans le récapitulatif aussi. `unbekannt` porte le doute
      // jusqu'à l'affichage, au lieu de le dissoudre dans une chaîne.
      const k = vorhanden || { name, unbekannt: !m, maId, bst: { stunden: 0, betrag: 0 } };
      // La ligne retrouvée par le nom n'avait pas d'identifiant : elle le
      // reçoit, sinon le reste de l'écran (freigabe, jetons) ne saurait
      // toujours pas de qui il parle.
      if (!k.maId) k.maId = maId;
      k.buero = { stunden: b.stunden, betrag: b.betrag }; k.fixAbzug = bueroFixAbzugHinweis(b.fixAbzug); k.vma = +((b.vmaAussendienst || {}).betrag) || 0;   // C.aud-lohn n°4 (07.11) : les jours retirés du Fixgehalt
      k.fix = b.fix; k.erfasst = (erfasst[maId] || {}).stunden || 0;
      // La ligne orpheline qu'on vient de rattacher change de clef : sans
      // cela elle resterait aussi sous son nom, et se compterait deux fois.
      if (m && m.name && ohneId.has(m.name)) je.delete(ohneId.get(m.name));
      je.set(maId, k);
    }
    return [...je.values()].map((x) => ({ ...x, v: ventilation(x.bst, x.buero) }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  }, [baustelle, buero, erfasst, sd]);

  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend la ligne deja ecrite. Une matinee de bureau saisie
  // deux fois faisait deux journees PAYABLES.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const rueckfrageJa = async (fragen) => !fragen.length || !!(await frage({ titel: tt("Büro-Stunden prüfen"), text: tt("Bitte bestätigen:"), details: fragen.map((f) => f.text).join("\n"), okLabel: tt("Trotzdem speichern") }));   // W1-d (16-H1, 16-H2) : über 10 h, über Mitternacht, schon erfasster Tag, Überlappung — erst nach einem Ja ; die harte Grenze (12 h) hält die Porte
  const speichern = async () => {
    try { bueroUeberlappungGrenze(liste, form); if (!await rueckfrageJa(bueroRueckfragen({ alt: liste, maId: form.maId, datum: form.datum, von: form.von, bis: form.bis, stunden: form.stunden, einsaetze, sd }))) return;   /* P1 P23 (AUS) : W1D.1 Überschneidung → gleich der Refus der Porte ; W1D.3 Baustelle am selben Tag */
      bueroOhneNetzMelden(toast, tt); await bueroRepository.eintragen({ ...form, akteur: wer, clientRequestId: ruf() });   // P052-6 : hors ligne, l'écran le dit avant d'attendre la porte
      rufRef.current = null;
      setForm({ maId: form.maId, datum: form.datum, von: "", bis: "", stunden: "", notiz: "" });
      toast && toast(tt("Büro-Stunden erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const konditionSpeichern = async () => {
    try {
      if (!kForm.maId) throw new Error(tt("Mitarbeiter wählen"));
      await bueroRepository.konditionSetzen(kForm.maId, {
        modus: kForm.modus, fixgehalt: kForm.fixgehalt === "" ? null : +kForm.fixgehalt,
        stundenTag: kForm.stundenTag === "" ? null : +kForm.stundenTag,
        stundenWoche: kForm.stundenWoche === "" ? null : +kForm.stundenWoche,
        stundenMonat: kForm.stundenMonat === "" ? null : +kForm.stundenMonat,
        notiz: kForm.notiz,
        // 03.09.2026 (R05 A1) — LE MOIS AFFICHÉ, PAS LE MOIS COURANT. La
        // garde `wennOffen` posée le même jour dans `buero.js` retombe sur
        // `laufenderMonat()` quand l'appelant se tait : cet écran, ouvert sur
        // un JUILLET CLOS, laissait donc encore poser un Fixgehalt de 2 400 €
        // qui déplace la ventilation du mois clos (`bueroLohnMonat` écrase le
        // calcul horaire par le Fixgehalt). Ce panneau a son sélecteur de
        // mois : il le nomme, et le verrou protège ce qu'on regarde.
      }, wer, monat);
      toast && toast(tt("Büro-Konditionen gespeichert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // ============================================================
  //  24.09.2026 (VT2609, BE|lohn|lohn-buero-konditionen) — LA PORTE DE
  //  RETOUR DE LA CARTE « Büro-Konditionen ». `konditionSetzen` (plus haut)
  //  crée une clé qu'aucun bouton ne retirait (buero.js#konditionEntfernen,
  //  section « LA PORTE QUE konditionSetzen N'A JAMAIS EUE ») : le ⚙ devant
  //  le nom et la ligne « Zuletzt gesetzt » restaient pour toujours. Même
  //  question que le « × » de la corbeille plus bas dans cet écran (frage(),
  //  motif obligatoire) : le clic n'écrit rien, il pose la question ; la
  //  porte écrit, et son propre refus (droit, mois clos) revient tel quel
  //  dans le toast.
  // ============================================================
  const konditionEntfernenKlick = async () => {
    const km = (sd.mitarbeiter || []).find((x) => x.id === kForm.maId);
    const a = await frage({ gefahr: true,
      titel: tt("Büro-Kondition entfernen?"),
      text: km ? km.name : kForm.maId,
      details: tt("Der Mitarbeiter fällt auf den Stundenlohn (Grundlohn) zurück: kein Fixgehalt, keine Soll-Stunden mehr.") + " " + (konditionMonatAn() ? `${tt("Ab")} ${monthLabel(monat)}; ${tt("frühere Monate behalten ihre Kondition.")}` : tt("Das gilt auch für frühere Monate, die noch nicht geschlossen sind.")),
      okLabel: tt("Kondition entfernen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
    if (!a || !a.ok) return;
    try {
      await bueroRepository.konditionEntfernen(kForm.maId, wer, a.text, monat);
      setKForm({ maId: kForm.maId, modus: "stunden", fixgehalt: "", stundenTag: "", stundenWoche: "", stundenMonat: "", notiz: "" });
      toast && toast(tt("Büro-Kondition entfernt"));
    } catch (err) { toast && toast(err.message, "err"); }
  };

  const kondVon = (maId) => konfigImMonat(bkonfig, monat)[maId] || {}, nameVon = (maId) => ((sd.mitarbeiter || []).find((x) => x.id === maId) || {}).name || "";
  const kWahl = (maId) => {
    const k = konfigImMonat(bkonfig, monat)[maId] || {};   // P7-LOHN : AN, la condition du mois affiché
    setKForm({ maId, modus: k.modus || "stunden",
      fixgehalt: k.fixgehalt ?? "", stundenTag: k.stundenTag ?? "",
      stundenWoche: k.stundenWoche ?? "", stundenMonat: k.stundenMonat ?? "", notiz: k.notiz || "" });
  };
  const [kMonat, setKMonat] = useState(monat); if (monat !== kMonat) { setKMonat(monat); if (kForm.maId && konditionMonatAn()) kWahl(kForm.maId); }   // P7-LOHN : autre mois affiché, sa condition ; sinon « Speichern » poserait ici celle du mois d'avant

  return (
    <div className="kf-lt"><BueroPersonal sd={sd} drole={drole} toast={toast} mutiere={mutiereStammdaten} schreibRechte={schreibRechte} urlaubKonto={(abwVwQ.data && abwVwQ.data.urlaubKonto) || null} />{/* 12.11 · le compte Urlaub de la Verwaltung (abwVwQ, l.360 — aucune requête de plus) */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🏢")}</span>
          <span className="sec-t">{tt("BÜRO-STUNDEN")} · {monthLabel(monat)}</span>
          {geschlossen && <span className="wchip green" style={{ marginLeft: 8 }}>{tt("Monat geschlossen")}</span>}
          <span className="grow" />
          {/* n°143 : le personnel de bureau n'apparaissait NULLE PART dans le
              DATEV — `berechneLohnMonat` ne part que des Einsätze. Son export
              vit ici, séparé, comme son Nachweis. */}
          {darfExportieren ? <button className="btn-ghost sm no-print"
            title={tt("Eigener DATEV-Export für die Bürolöhne — getrennt vom Baustellen-Export")}
            onClick={async () => {
              // n°238 : l'état du MOIS (Monatsabschluss), lu au moment d'écrire
              // le fichier — même autorité que les quatre portes du n°231, et
              // la même paire d'arguments (`abschluss`, Lohn Baustelle vivant).
              // Un magasin illisible ne bloque pas l'export : le vermerk reste
              // `null` et les trois colonnes sortent vides.
              if (datevVermerkMonatAn() && !(await bueroExportOffenBestaetigt({ geschlossen, monat, frage }))) return; let vermerk = null;   // P29 (16-M2, buero:datev_vermerk_monat) : Büro-Monat ouvert → une question avant le fichier ; AUS = rien
              try { vermerk = datevVermerkMonatAn() ? bueroExportVermerk(bAbschluss) : abschlussVermerk(await abschlussRepository.fuerMonat(monat), baustelle); }   // P29 : sous AN le vermerk dit le BÜRO-Monat (state:bueroabschluss) ; AUS = celui du chantier, comme avant
              catch (e) { console.warn("[buero] Abschluss-Vermerk", e); }
              const csv = bueroCsvDatev(buero, sd, monat, vermerk); const pnrFehler = datevPnrPrueflisteBuero(buero, sd); if (pnrFehler.length) return datevPnrVerweigern(pnrFehler, { frage, oeffne: onZiel, toast }); const ohneSatz = bueroOhneSatzPruefliste(buero, liste, sd, monat); if (ohneSatz.length) return bueroOhneSatzVerweigern(ohneSatz, { frage, oeffne: onZiel, toast }); if (!(await datevOhnePnrFragen(datevZeilenOhnePnr(bueroDatevZeilen(buero, sd, monat)), { frage, toast }))) return;   /* LOT K 3 : jede Zeile ohne DATEV-Personalnummer wird vor dem Export genannt (Ausgleich ohne Betrag, ausgeschiedene Person) — die Datei bleibt möglich */   // W1-d (16-H3) : kein MA fehlt still   // EXT-06b : Prüfliste DATEV-Personalnummer
              const zeilen = csv.trim().split("\n").length - 1;
              if (!zeilen) return toast && toast(tt("Keine validierten Bürostunden in diesem Monat"), "warn");
              // MOBIL-B (30.11.2026) : le MÊME Blob qu'hier (mêmes octets), livré par la porte de sortie commune.
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
              // n°241 : même autorité de nommage que les quatre portes du
              // chantier. Nom INCHANGÉ (il nommait déjà sa portée, et il est
              // prouvé à l'écran sous ce nom au n°238) — cette porte entre
              // dans la table pour qu'elle dise TOUTES les portes.
              const datei = lohnDateiname("DATEV", "buero", monat);
              // au bureau : le lien `download` d'hier, synchrone ; au téléphone : la fenêtre de partage.
              dateiAusgeben({ blob, name: datei }).catch(() => null);
              // S14 : le témoin s'écrit APRÈS la fabrication réussie du
              // fichier — un export qui n'a rien fait sortir (0 ligne, sortie
              // plus haut) n'écrit rien. `ref` porte le module, le mois, le
              // NOM du fichier et le nombre de personnes : sans eux la ligne
              // dirait « un export » sans dire lequel (leçon n°129/n°136).
              try {
                logEreignis({ domaene: "lohn", aktion: "export_datev",
                  ref: { modul: "Büro-Stunden", monat, datei, mitarbeiter: zeilen } });
              } catch { /* le journal ne retient jamais un fichier déjà parti */ }
              toast && toast(tt("DATEV-Export Büro erzeugt") + ` · ${zeilen}`);
            }}>⬇ {tt("DATEV (Büro)")}</button>
            /* Le refus se LIT, il ne se devine pas — même phrase, déjà traduite,
               que les quatre exports du Lohn-Monat (LohnBereich.jsx). */
            : <span className="hint no-print">{tt("Export nur für die Lohnbuchhaltung")}</span>}
          <MonatFeld className="inp no-print" type="month" value={monat} onChange={(e) => setMonat(e.target.value)} aria-label={tt("Monat")} />
        </div>
        <div className="sec-b">
          {bueroAus && bueroAus.summe.personen > 0 && <div className="hint" data-testid="buero-ausgleich-vormonat" style={{ fontWeight: 700 }}>↺ {tt("Büro-Ausgleich aus den nach der alten Regel ausgezahlten Monaten")} {bueroAus.monate.map(monthLabel).join(", ")}: {!euroJePerson ? `${bueroAus.summe.personen} ${tt("Personen")} · ${euro(bueroAus.summe.ausgleich)}` : Object.entries(bueroAus.jeMa).filter(([, z]) => z.ausgleich).map(([maId, z]) => `${((sd.mitarbeiter || []).find((m) => m.id === maId) || {}).name || maId} ${z.ausgleich > 0 ? "+" : ""}${euro(z.ausgleich)}${buero[maId] && buero[maId].ausgleichOffen ? ` (${tt("offen")} −${euro(buero[maId].ausgleichOffen)})` : ""}`).join(" · ")} — {tt("Lohnart")} 1014 ({tt("auch im DATEV Büro")}).</div>}{bueroAltStand && <div className="hint" data-testid="buero-bereits-ausgezahlt" style={{ fontWeight: 700 }}>💶 {monthLabel(monat)}: {tt("Büro bereits ausgezahlt (alte Regel)")} {euro(bueroAltStand.summe.bereitsAusgezahlt)} · {tt("neu")} {euro(bueroAltStand.summe.neu)} → {tt("Ausgleich im ersten nicht ausgezahlten Folgemonat")} {bueroAltStand.summe.differenz > 0 ? "+" : ""}{euro(bueroAltStand.summe.differenz)}. {tt("Dieser Monat ist schon nach der alten Regel ausgezahlt: hier nicht noch einmal auszahlen oder exportieren.")}</div>}<div className="hint">{tt("Baustelle und Büro werden GETRENNT gerechnet. Büro folgt dem, was der Lohnmanager erfasst und VALIDIERT — nur validierte Stunden zählen. Grundlohn oder Fixgehalt, kein Funktionszusatz, keine Zuschläge.")}</div><div className="hint" data-testid="abrechnung-buero-regel">🏢 {tt("Abrechnung Büro (Code 999): 08:00–16:30, Pause 0:30 = 8 h je Tag · Urlaub und Feiertag 8 h zum Grundlohn (Minijob ohne Feiertag) · keine Zuschläge, kein VMA, kein AZK-Geld. Der Nachweis Büro (Excel, Vorlage der Firma) steht unter Lohn › Nachweis.")}</div><BueroHinweis sd={sd} eintraege={liste} drole={drole} mutiere={mutiereStammdaten} toast={toast} />

          {/* ---------- Bloc 15 : Konditionen je Büro-Mitarbeiter ---------- */}
          {darfBuchen &&
            <div className="uk-karte no-print" style={{ marginTop: 10 }}>
              <div className="uk-kopf"><b className="uk-name">⚙ {tt("Büro-Konditionen — Fixgehalt & Soll-Stunden")}</b></div>
              <div className="fgrid" style={{ marginTop: 8 }}>
                <label>{tt("Mitarbeiter")}
                  <JosanWahl className="inp" value={kForm.maId} onChange={(e) => kWahl(e.target.value)}>
                    <option value="">{tt("— Mitarbeiter —")}</option>
                    {bueroZuerst(sd.mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}{bkonfig[m.id] && !bkonfig[m.id].entfernt ? " ⚙" : ""}{istBuero(m) ? "" : ` · ${tt("Baustelle")}`}</option>)}
                  </JosanWahl></label>
                <label>{tt("Modus")}
                  <JosanWahl className="inp" value={kForm.modus} onChange={(e) => setKForm({ ...kForm, modus: e.target.value })}>
                    <option value="stunden">{tt("Stundenlohn (Grundlohn)")}</option>
                    <option value="fix">{tt("Fixgehalt / Monat")}</option>
                  </JosanWahl></label>
                {bueroSatzEinOrtAn() && kForm.modus !== "fix" ? <label data-testid="buero-kondition-stundenlohn">{tt("Stundenlohn")} <span className="fns">{tt("— wird in „Büro-Personal“ gesetzt (mit Gültig ab)")}</span>{/* P31 (16-K2, lohn:buero_satz_ein_ort) : le taux ne se pose qu'à UN endroit ; ici on le MONTRE, et seulement à qui voit les montants */}<input className="inp" readOnly value={kForm.maId && euroJePerson ? `${euro(bueroStundenlohnAnzeige(sd, kForm.maId).satz)} / h` : "—"} /></label> : <label>{tt("Fix €/Monat")}
                  <ZahlFeld className="inp"
                    value={kForm.fixgehalt} onChange={(e) => setKForm({ ...kForm, fixgehalt: e.target.value })} /></label>}{/* P31 : AUS = le champ Fix d'avant, toujours */}
                <label>{tt("Soll/Tag")}
                  <ZahlFeld className="inp" punktIstDezimal
                    value={kForm.stundenTag} onChange={(e) => setKForm({ ...kForm, stundenTag: e.target.value })} /></label>
                <label>{tt("Soll/Woche")}
                  <ZahlFeld className="inp" punktIstDezimal
                    value={kForm.stundenWoche} onChange={(e) => setKForm({ ...kForm, stundenWoche: e.target.value })} /></label>
                <label>{tt("Soll/Monat")}
                  <ZahlFeld className="inp" punktIstDezimal
                    value={kForm.stundenMonat} onChange={(e) => setKForm({ ...kForm, stundenMonat: e.target.value })} /></label>
                <label className="f2">{tt("Zahlungskonditionen / Notiz")}
                  <input className="inp" value={kForm.notiz} onChange={(e) => setKForm({ ...kForm, notiz: e.target.value })} /></label>
                <div className="fakt">
                  {kForm.maId && <FolgenLohnTor geste="buero_kondition" daten={{ name: nameVon(kForm.maId), monat, vorher: kondVon(kForm.maId), nachher: kForm }} />}
                  <button data-anker="lohn-buero-konditionen" className="btn-mini" onClick={konditionSpeichern}>{tt("Speichern")}</button>
                  {/* 24.09.2026 (VT2609, BE|lohn|lohn-buero-konditionen) — ne se
                      rend que si une condition existe déjà pour cet homme : la
                      question porte sur ce qui EST posé, jamais sur du vide. */}
                  {kForm.maId && bkonfig[kForm.maId] && !bkonfig[kForm.maId].entfernt &&
                    <button className="btn-mini red" data-testid="buero-kondition-entfernen"
                      onClick={konditionEntfernenKlick}>✕ {tt("Kondition entfernen")}</button>}
                </div>
              </div>
              {kForm.maId && bkonfig[kForm.maId] && !bkonfig[kForm.maId].entfernt &&
                <div className="fns" style={{ marginTop: 4 }}>
                  {tt("Zuletzt gesetzt")}: {bkonfig[kForm.maId].von} · {berlinZeit(bkonfig[kForm.maId].ts)}</div>}
            </div>}

          {/* ---------- Wortlaut 227 : DEUX OPTIONS, UN SEUL MAGASIN ----------
              Le choix ne cache RIEN : la saisie jour par jour reste le défaut
              et garde sa carte entière. La seconde option est le panneau
              visuel du mois. Les deux écrivent par `bueroRepository`, avec
              les mêmes droits, le même verrou et la même validation. */}
          {darfBuchen && !geschlossen &&
            <div className="seg no-print" style={{ marginTop: 10 }} role="tablist"
              data-anker="buero-erfassungsart"
              aria-label={tt("Art der Erfassung")}>
              <button role="tab" aria-selected={erfassungsArt === "tag"}
                className={erfassungsArt === "tag" ? "on" : ""}
                data-anker="buero-erfassung-tag"
                onClick={() => setErfassungsArt("tag")}>🕐 {tt("Tag für Tag")}</button>
              <button role="tab" aria-selected={erfassungsArt === "kalender"}
                className={erfassungsArt === "kalender" ? "on" : ""}
                data-anker="buero-erfassung-kalender"
                data-testid="buero-erfassung-kalender"
                onClick={() => setErfassungsArt("kalender")}>🗓 {tt("Monatskalender")}</button>
            </div>}

          {/* ---------- Le calendrier du mois (update 17 bis) ---------- */}
          {darfBuchen && !geschlossen && erfassungsArt === "kalender" &&
            <div className="uk-karte no-print" data-anker="buero-kalender-karte" style={{ marginTop: 10 }}>
              {/* `null` ≠ `[]` : tant que la lecture n'a pas rendu, le
                  calendrier ne doit pas croire que le mois est vierge — il
                  reposerait une journée par-dessus celle qui existe. Le
                  tableau d'en dessous, lui, rend légitimement une liste vide
                  pendant ce temps : il MONTRE, il n'écrit pas. */}
              <BueroKalender monat={monat} sd={sd} bkonfig={konfigMonat}
                liste={q.data ? liste : null}
                geschlossen={geschlossen} darfBuchen={darfBuchen} wer={wer} toast={toast} />
            </div>}

          {/* ---------- Saisie (Lohnmanager) — jour après jour (n°71) ---------- */}
          {darfBuchen && !geschlossen && erfassungsArt === "tag" &&
            <div className="uk-karte no-print" style={{ marginTop: 10 }}>
              <div className="uk-kopf"><b className="uk-name">🕐 {tt("Büro-Tag erfassen")}</b></div>
              <div className="fgrid" style={{ marginTop: 8 }}>
                <label>{tt("Mitarbeiter")}
                  <JosanWahl className="inp" value={form.maId}
                    onChange={(e) => setForm({ ...form, maId: e.target.value })}>
                    <option value="">{tt("— Mitarbeiter —")}</option>
                    {bueroZuerst(sd.mitarbeiter || []).map((m) => <option key={m.id} value={m.id}>{m.name}{istBuero(m) ? "" : ` · ${tt("Baustelle")}`}</option>)}
                  </JosanWahl></label>
                <label>{tt("Datum")}
                  <DatumFeld className="inp" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
                <label>{tt("von")}
                  <input className="inp" placeholder="09:00" value={form.von}
                    onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
                <label>{tt("bis")}
                  <input className="inp" placeholder="17:00" value={form.bis}
                    onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
                <label>{tt("oder Std.")}
                  <ZahlFeld className="inp" punktIstDezimal
                    value={form.stunden} onChange={(e) => setForm({ ...form, stunden: e.target.value })} /></label>
                <label className="f2">{tt("Notiz")}
                  <input className="inp" value={form.notiz}
                    onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
                <div className="fakt">
                  {form.maId && bueroNetto(form) > 0 && <FolgenLohnTor geste="buero_neu" daten={{ name: nameVon(form.maId), monat: String(form.datum || monat).slice(0, 7), stunden: bueroNetto(form), summe: String(form.datum || "").slice(0, 7) === monat ? eintraege.filter((x) => x.maId === form.maId).reduce((s, x) => s + (+x.stunden || 0), 0) : null, soll: kondVon(form.maId).stundenMonat || null, fix: +kondVon(form.maId).fixgehalt > 0 }} />}
                  <button data-anker="lohn-buero-eintragen" className="btn-prim" style={{ width: "auto" }} onClick={speichern}>{tt("Erfassen")}</button>
                </div>
              </div>
            </div>}

          {/* ---------- Écritures du mois — valider fait foi ---------- */}
          {!!eintraege.length &&
            /* 05.09.2026 — PREMIUM §9.2 : sous 620 px chaque écriture du mois
               devient une carte nommée. `.tbl` et l'ordre des colonnes restent
               intacts — seules la forme et le nom des cellules changent. */
            <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
              <table className={"tbl" + karten(eintraege.length) + " lohn-tbl"}><thead><tr>
                <th>{tt("Datum")}</th><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Std.")}</th>
                <th>{tt("Notiz")}</th><th>{tt("Erfasst von")}</th><th>{tt("Validiert")}</th><th className="no-print" />
              </tr></thead><tbody>
                {eintraege.map((e) => {
                  const m = (sd.mitarbeiter || []).find((x) => x.id === e.maId);
                  return (<Fragment key={e.id}><tr>
                    {/* n°137 : sans le Mitarbeiter dans les Stammdaten, la case
                        affichait son ID BRUT — « 22zxqsj » — comme s'il
                        s'agissait d'un nom. On valide ici des heures qui
                        deviennent de l'argent : un identifiant présenté comme
                        un nom, c'est une paie qu'on approuve sans savoir à qui
                        elle va. Le repli le DIT maintenant. */}
                    <td className="tnum" data-lbl={tt("Datum")}>{berlinDatum(e.datum)}</td><td className="b" data-lbl={tt("Mitarbeiter")}>{m ? m.name
                      : <span className="wchip warn" title={tt("Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.")}>
                          ⚠ {tt("Unbekannt")} · {e.maId}</span>}</td>
                    <td className="r tnum" data-lbl={tt("Std.")}>{fh(e.stunden)}</td><td data-lbl={tt("Notiz")}>{e.notiz || "—"}</td>
                    <td className="fns" data-lbl={tt("Erfasst von")}>{werWort(e.akteur)}</td>
                    {/* ============================================================
                        04.09.2026 — LE HAKEN VERT N'ÉTAIT PLUS UN CLIC.
                        « Seules les heures VALIDÉES font foi » (en-tête) : une
                        validation posée sur la mauvaise ligne devenait la vérité
                        de la paie, et l'écran n'offrait plus qu'une chip. Le seul
                        recours était de SUPPRIMER l'écriture et de la ressaisir —
                        l'auteur d'origine et sa note partaient avec. La porte
                        `bueroRepository.pruefungAufheben` reprend la validation
                        SANS toucher aux heures ; ici, son bouton.
                        ============================================================ */}
                    <td className="fns" data-lbl={tt("Validiert")}>{e.geprueft
                      ? <>
                          <span className="wchip green" data-anker="lohn.buero.geprueft" data-ma={e.maId} data-datum={e.datum} title={berlinZeit(e.geprueft.ts)}>✓ {e.geprueft.von}</span>
                          {darfBuchen && !geschlossen && (aufhebenFuer !== e.id
                            ? <button className="linkbtn" style={{ marginLeft: 6 }}
                                onClick={() => { setAufhebenFuer(e.id); setAufhebenGrund(""); }}>
                                ↩ {tt("Entscheidung zurücknehmen")}</button>
                            : <span className="rowbtns" style={{ gap: 6, marginTop: 4 }}>
                                {/* 04.09 — RÈGLE (3) : label visible + 3 lignes. */}
                                <label className="lbl grow" style={{ minWidth: 0 }}>
                                  {tt("Grund (Pflicht)")}
                                  <textarea className="inp ta" rows={3} value={aufhebenGrund}
                                    onChange={(ev) => setAufhebenGrund(ev.target.value)} /></label>
                                <button className="btn-mini" data-anker="lohn.buero.pruefung-aufheben" data-buero-key={e.id} disabled={!aufhebenGrund.trim()} onClick={async () => {
                                  try {
                                    await bueroRepository.pruefungAufheben(e.id, aufhebenGrund, wer, drole || null, schreibRechte);
                                    setAufhebenFuer(null); setAufhebenGrund("");
                                    toast && toast(tt("Entscheidung zurückgenommen"));
                                  } catch (err) { toast && toast(err.message, "err"); }
                                }}>{tt("Zurücknehmen")}</button>
                                <button className="linkbtn" onClick={() => setAufhebenFuer(null)}>{tt("Abbrechen")}</button>
                              </span>)}
                        </>
                      : darfBuchen && !geschlossen
                        ? <button className="btn-mini" data-anker="lohn.buero.pruefen" data-buero-key={e.id} data-ma={e.maId} data-datum={e.datum} disabled={!!vierAugenFehler(e, wer)} title={vierAugenFehler(e, wer) ? tt(VIER_AUGEN_TEXT) : undefined} onClick={async () => {   /* audit 10.11 Lohn m5 : les quatre yeux se disent AVANT le clic (même règle que la porte, buero.js#vierAugenFehler) */
                            // BUGS-947 · S161-8 : la validation NOMME son profil,
                            // comme `pruefungAufheben` juste au-dessus. La porte
                            // juge quand l'ecran le nomme ; sans ce mot, elle se
                            // taisait, et des heures d'un mois libere pouvaient
                            // encore passer au vert.
                            try { await bueroRepository.pruefen(e.id, wer, drole || null, schreibRechte); toast && toast(tt("Validiert ✓")); }
                            catch (err) { toast && toast(err.message, "err"); }
                          }}>{tt("Validieren")}</button>
                        : <span className="wchip red" data-anker="lohn.buero.offen-nach-abschluss" title={geschlossen ? tt(BUERO_OFFEN_NACH_ABSCHLUSS) : undefined}>
                            {geschlossen ? `${tt("offen")} — ${tt(BUERO_OFFEN_NACH_ABSCHLUSS)}` : tt("offen")}</span>}</td>
                    {/* ============================================================
                        04.09.2026 — LE « × » QUI DÉTRUISAIT DES HEURES PAYABLES.
                        Aucune confirmation, aucun motif, et un `filter` sec sur
                        une ligne qui porte de l'argent : un doigt distrait sur
                        un téléphone effaçait la date, les heures, l'auteur, la
                        note et le haken vert. Désormais : une question de la
                        maison (danger + motif obligatoire), puis la CORBEILLE —
                        la ligne survit, la paie ne la compte plus, et le bloc
                        « Papierkorb » plus bas la ramène.
                        ============================================================ */}
                    <td className="no-print lohn-zeile-akt">{darfBuchen && !geschlossen && <>
                      <button className="linkbtn" style={{ marginRight: 6 }}
                        onClick={() => { setKorrFuer(e.id); setKorrGrund("");
                          setKorrForm({ datum: e.datum, von: e.von || "", bis: e.bis || "",
                            stunden: e.stunden, notiz: e.notiz || "" }); }}>
                        ✎ {tt("Korrigieren")}</button>
                      <button className="edp-del" data-anker="lohn.buero.loeschen" data-buero-key={e.id} onClick={async () => {
                        const a = await frage({ gefahr: true,
                          titel: tt("Büro-Stunden in den Papierkorb legen?"),
                          text: `${berlinDatum(e.datum)} · ${fh(e.stunden)} h${m ? " · " + m.name : ""}`,
                          details: <>{tt("Der Eintrag bleibt im Papierkorb und kann wiederhergestellt werden. Für den Lohn zählt er ab sofort nicht mehr.")}<FolgenLohnTor geste="buero_weg" daten={{ monat, name: m ? m.name : "", stunden: e.stunden, summe: eintraege.filter((x) => x.maId === e.maId).reduce((s, x) => s + (+x.stunden || 0), 0), soll: kondVon(e.maId).stundenMonat || null, fix: +kondVon(e.maId).fixgehalt > 0 }} /></>,
                          okLabel: tt("In den Papierkorb"),
                          eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
                        if (!a || !a.ok) return;
                        try { await bueroRepository.loeschen(e.id, wer, a.text, drole || null, schreibRechte);
                          toast && toast(tt("In den Papierkorb gelegt")); }
                        catch (err) { toast && toast(err.message, "err"); }
                      }}>{tt("×")}</button></>}</td>
                  </tr>
                  {/* ============================================================
                      04.09.2026 — « SAISIR, CORRIGER, VALIDER » : LE VERBE DU
                      MILIEU N'AVAIT PAS D'ÉCRAN. Corriger 7,50 h en 5,00 h
                      exigeait de DÉTRUIRE la ligne et de la ressaisir. Ici, le
                      chiffre bouge et la ligne reste : le Verlauf porte l'avant
                      et l'après, le motif est obligatoire, et le haken tombe —
                      ce qui avait été validé n'était pas ce chiffre-là.
                      ============================================================ */}
                  {korrFuer === e.id &&
                    <tr><td colSpan={7} className="no-print">
                      <div className="uk-karte">
                        <div className="uk-kopf"><b className="uk-name">✎ {tt("Büro-Stunden korrigieren")}</b></div>
                        <div className="fgrid" style={{ marginTop: 8 }}>
                          <label>{tt("Datum")}
                            <DatumFeld className="inp" value={korrForm.datum}
                              onChange={(ev) => setKorrForm({ ...korrForm, datum: ev.target.value })} /></label>
                          <label>{tt("von")}
                            <input className="inp" placeholder="09:00" value={korrForm.von}
                              onChange={(ev) => setKorrForm({ ...korrForm, von: ev.target.value })} /></label>
                          <label>{tt("bis")}
                            <input className="inp" placeholder="17:00" value={korrForm.bis}
                              onChange={(ev) => setKorrForm({ ...korrForm, bis: ev.target.value })} /></label>
                          <label>{tt("oder Std.")}
                            <ZahlFeld className="inp" punktIstDezimal value={korrForm.stunden}
                              onChange={(ev) => setKorrForm({ ...korrForm, stunden: ev.target.value })} /></label>
                          <label className="f2">{tt("Notiz")}
                            <input className="inp" value={korrForm.notiz}
                              onChange={(ev) => setKorrForm({ ...korrForm, notiz: ev.target.value })} /></label>
                          {/* 04.09 — RÈGLE (3) : le label était déjà juste ;
                              il manquait la hauteur d'un vrai motif. */}
                          <label className="f2">{tt("Grund der Korrektur (Pflicht)")}
                            <textarea className="inp ta" rows={3} value={korrGrund}
                              onChange={(ev) => setKorrGrund(ev.target.value)} /></label>
                          <div className="fakt">
                            <button className="btn-mini" data-anker="lohn.buero.bearbeiten" data-buero-key={e.id} disabled={!korrGrund.trim()}
                              title={korrGrund.trim() ? "" : tt("Grund ist Pflicht")}
                              onClick={async () => {
                                try {
                                  if (!await rueckfrageJa(bueroRueckfragen({ alt: liste, ohneId: e.id, maId: e.maId, datum: (korrForm.datum && String(korrForm.datum).trim()) || e.datum, von: korrForm.von, bis: korrForm.bis, stunden: korrForm.stunden, einsaetze, sd }))) return; await bueroRepository.bearbeiten({ id: e.id, ...korrForm,
                                    grund: korrGrund, akteur: wer, rolle: drole || null, schreibRechte });
                                  setKorrFuer(null); setKorrGrund("");
                                  toast && toast(tt("Büro-Stunden korrigiert"));
                                } catch (err) { toast && toast(err.message, "err"); }
                              }}>{tt("Korrektur speichern")}</button>
                            <button className="linkbtn" onClick={() => setKorrFuer(null)}>{tt("Abbrechen")}</button>
                          </div>
                        </div>
                        {e.korrigiert &&
                          <div className="fns">{`✎ ${e.korrigiert.von} · ${fh(e.korrigiert.warStunden)} h → ${fh(e.stunden)} h · „${e.korrigiert.grund}“`}</div>}
                      </div>
                    </td></tr>}
                  </Fragment>);
                })}
              </tbody></table>
            </div>}

          {/* ============================================================
              04.09.2026 — LE PAPIERKORB DU BÜRO.
              Une suppression n'est plus une disparition : la ligne jetée est
              ICI, avec qui l'a jetée, quand et pourquoi — et un bouton pour la
              ramener. Sans ce bloc, la corbeille serait un effacement de plus,
              simplement plus poli.
              ============================================================ */}
          {!!korb.length &&
            <div className="uk-karte no-print" style={{ marginTop: 10 }}>
              <div className="uk-kopf"><b className="uk-name">🗑 {tt("Papierkorb")} ({korb.length})</b></div>
              {korb.map((e) => {
                const m = (sd.mitarbeiter || []).find((x) => x.id === e.maId);
                return (<div key={e.id} className="rowbtns" style={{ marginTop: 4, alignItems: "center", gap: 8 }}>
                  <span className="fns"><b>{berlinDatum(e.datum)}</b>
                    {` · ${fh(e.stunden)} h · ${m ? m.name : e.maId}`}
                    {e.loeschGrund ? ` — „${e.loeschGrund}“` : ""}
                    {e.geloeschtVon ? ` · ${e.geloeschtVon}` : ""}
                    {e.deletedAt ? ` · ${berlinZeit(e.deletedAt)}` : ""}</span>
                  <span className="grow" />
                  {darfBuchen && !geschlossen &&
                    <button className="btn-mini" data-anker="lohn.buero.wiederherstellen" data-buero-key={e.id} onClick={async () => {
                      try { await bueroRepository.wiederherstellen(e.id, wer, drole || null, schreibRechte);
                        toast && toast(tt("Wiederhergestellt")); }
                      catch (err) { toast && toast(err.message, "err"); }
                    }}>↩ {tt("Wiederherstellen")}</button>}
                </div>);
              })}
            </div>}

          {/* ============================================================
              R05/A3 (03.09.2026) — LE CHEMIN DU RETOUR N'AVAIT PAS DE PORTE.

              « On visait juillet, on a frappé le mois courant » : le verrou du
              Büro se posait, et les heures de bureau du mois étaient perdues
              pour la paie. Le 02.09 a donné au dépôt son `monatOeffnen` (motif
              exigé, ligne au Verlauf) — mais AUCUN écran ne l'appelait. Du
              fauteuil de Proprietaire, le défaut mesuré tenait entier : la chip
              verte « Monat geschlossen » et rien d'autre.

              Même geste qu'au Monatsabschluss (MonatsAbschluss.jsx#oeffnen),
              mêmes mots : on ne rouvre pas la paie d'un mois autrement dans
              deux écrans. Le motif part au Verlauf avec la ligne du dépôt.

              17.09.2026 (bloc BE) — LA PARITÉ CI-DESSUS N'EST PLUS VRAIE, ET
              CE COMMENTAIRE NE DOIT PAS LA PROMETTRE. Le 05.09 (S79) a mis une
              `frage()` devant la réouverture du mois CHANTIER ; celle du BUREAU
              part toujours au premier clic, gardée par le seul motif non vide.
              Rien n'est changé ici : la fiche `lohn-buero-abschluss` n'exige
              que le motif (« motif obligatoire, jamais silencieux »), et les
              mots du voisin ne se recopient pas tels quels — ils annoncent une
              cloche au Mitarbeiter que ce geste-ci n'envoie pas (« Aucune
              cloche directe à ce geste »). La question à poser, et sa phrase,
              sont au pupitre.
              ============================================================ */}
          {geschlossen && bAbschluss &&
            <div className="uk-karte no-print" style={{ marginTop: 10 }}>
              <div className="uk-kopf">
                <b className="uk-name">🔒 {tt("Monat geschlossen")} · {bAbschluss.von || "—"}
                  {bAbschluss.ts ? " · " + berlinZeit(bAbschluss.ts) : ""}</b>
              </div>
              {/* r35 W3 : un mois fermé avant la règle peut porter des heures jamais
                  jugées — elles ne comptent pas (photo = validé), et l'écran le DIT. */}
              {offeneImMonat > 0 &&
                <div className="wchip red" data-anker="lohn.buero.offen-nach-abschluss-summe" style={{ marginTop: 6 }}>
                  ⚠ {offeneImMonat} {tt("Einträge")} {tt(BUERO_OFFEN_NACH_ABSCHLUSS)} — {tt("nicht im Monatslohn gezählt")}</div>}
              {darfSchliessen && !oeffnenOffen &&
                <button className="linkbtn" onClick={() => setOeffnenOffen(true)}>
                  {tt("Monat wieder öffnen")}</button>}
              {darfSchliessen && oeffnenOffen &&
                <div className="rowbtns" style={{ marginTop: 8, gap: 8 }}>
                  {/* 04.09 — RÈGLE (3) : rouvrir un mois de paie est grave, le
                      champ qui le motive doit être à sa mesure. */}
                  <label className="lbl grow" style={{ minWidth: 0 }}>
                    {tt("Warum wird der Monat wieder geöffnet?")}
                    <textarea className="inp ta" rows={3} value={grund}
                      onChange={(e) => setGrund(e.target.value)} /></label>
                  <button className="btn-mini" disabled={!grund.trim()} onClick={async () => {
                    if (!(await frage({ titel: tt("Büro-Monat wieder öffnen"), text: `${monat} · „${grund.trim()}“`, details: <>{tt("Die Büro-Stunden und Sätze dieses Monats werden wieder änderbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf.")}<FolgenLohnTor geste="buero_monat" daten={{ ...monatZahl(), auf: true }} /></>, gefahr: true, okLabel: tt("Öffnen") }))) return; try {   // L29 (M1.ba-03b) : comme le mois chantier (MonatsAbschluss.jsx:231), une confirmation avant de rouvrir
                      await bueroRepository.monatOeffnen(monat, grund, wer, drole || null, schreibRechte);
                      setOeffnenOffen(false); setGrund("");
                      toast && toast(tt("Monat wieder geöffnet"));
                    } catch (err) { toast && toast(err.message, "err"); }
                  }}>{tt("Öffnen")}</button>
                </div>}
              {Array.isArray(bAbschluss.verlauf) && bAbschluss.verlauf.length > 1 &&
                <div className="fns" style={{ marginTop: 6 }}>
                  {bAbschluss.verlauf.length} {tt("Einträge im Verlauf")}
                  {bAbschluss.wiedergeoeffnetGrund
                    ? ` · ${tt("zuletzt geöffnet")}: „${bAbschluss.wiedergeoeffnetGrund}“` : ""}
                </div>}
            </div>}

          {/* ---------- Bloc 15 : Monat prüfen & schließen ---------- */}
          {darfBuchen && !geschlossen && !!eintraege.length &&
            <div className="rowbtns no-print" style={{ marginTop: 8, gap: 8 }}>
              <button className="btn-mini" data-anker="lohn-buero-pruefen" onClick={async () => {
                try { const n = await bueroRepository.monatPruefen(monat, wer);
                  toast && toast(tt("Validiert") + `: ${n}`); }
                catch (err) { toast && toast(err.message, "err"); }
              }}>✓ {tt("Alle Einträge des Monats validieren")}</button>
              {darfSchliessen && offeneImMonat > 0 &&
                <span className="wchip red" data-anker="lohn.buero.schliessen-offen">
                  {offeneImMonat} {tt(BUERO_OFFEN_TEXT)}</span>}
              {darfSchliessen &&
              <button data-anker="lohn-buero-abschluss" className="btn-mini" disabled={offeneImMonat > 0}
                title={offeneImMonat > 0 ? `${offeneImMonat} ${tt(BUERO_OFFEN_TEXT)}` : undefined} onClick={async () => {
                // 03.09.2026, R05/A3 : l'en-tête disait « une clôture de mois ne
                // se rouvre pas ». Elle se rouvre depuis le 02.09 — avec un
                // motif, et la porte est juste au-dessus. Le mot reste exigé :
                // ce qui se rouvre à la main se ferme aussi à la main.
                if (!await frage({
                  // 04.09.2026 — RÈGLE (1), 2ᵉ moitié (audit A2-9). La boîte
                  // était là, avec son mot à taper ; il n'y manquait QUE la
                  // phrase. « Keine Änderungen mehr möglich » décrit l'état,
                  // pas la portée du geste : la doctrine du 04.09 exige l'un
                  // des trois mots — unwiderruflich / kann nicht rückgängig
                  // gemacht werden / endgültig. Le mois se rouvre à la main,
                  // par la porte juste au-dessus : « endgültig », avec sa
                  // suite, dit exactement cela et rien de plus.
                  titel: tt("Büro-Monat schließen?"), text: monthLabel(monat),
                  details: <>{tt("Danach sind keine Änderungen mehr möglich. Dieser Schritt ist endgültig — nur wer das Recht dazu hat, kann den Monat mit einem Grund wieder öffnen.")}<FolgenLohnTor geste="buero_monat" daten={monatZahl()} /></>,
                  gefahr: true,
                  wort: tt("SCHLIESSEN"), okLabel: tt("Monat schließen"),
                })) return;
                // R05/A1 : la `rolle` et la surcharge partent au dépôt — sans
                // elles, `rolleFehler` ne jugeait personne (Q14, 02.09).
                try { await bueroRepository.monatSchliessen(monat, wer, drole || null, schreibRechte); toast && toast(tt("Monat geschlossen ✓")); }
                catch (err) { toast && toast(err.message, "err"); }
              }}>🔒 {tt("Monat schließen")}</button>}
            </div>}

          {/* ---------- LA VENTILATION : Baustelle | Büro | Gesamt ---------- */}
          <div className="ln-panel" style={{ marginTop: 12 }}>
            {/* n°143 (09.08) : la colonne « Gesamt » est RETIRÉE. Baustelle et
                Büro sont deux paies indépendantes, avec deux Nachweise et deux
                exports ; les additionner suggérait un total qui n'existe dans
                aucun document officiel. */}
            <div className="ln-panel-t">{tt("Ventilation — Baustelle und Büro getrennt (Büro: nur validierte Stunden)")}</div>
            {/* n°392 : le motif s'écrit EN CLAIR dans le panneau. Une infobulle
                ne se survole pas au doigt, et un lecteur qui ne survole rien
                verrait six tirets sans jamais apprendre pourquoi.
                Q16 (03.09) : le motif ne parle plus des euros du suivi — ils
                s'affichent — mais des TAUX, qui restent au Lohnbüro. */}
            {!saetzeLesbar && <div className="hint">🔒 {N392_HINWEIS}</div>}
            {/* Q15 (03.09, la moitié qui restait) : le motif s'écrit EN CLAIR,
                comme au n°392 — une infobulle ne se survole pas au doigt. Deux
                phrases, deux états : le mois est clos et ses euros viennent de
                la photo ; il ne l'est pas et ils ne viennent de nulle part.
                K-1675 : DEUX verrous nourrissent ce tableau (chantier et
                bureau). Il suffit de l'un pour que la ligne « 📷 » soit vraie —
                elle explique le pictogramme, colonne par colonne c'est la
                cellule qui le porte. */}
            {!saetzeLesbar && <div className="hint">{(foto || bFoto) ? `📷 ${AUS_DER_FOTO}` : `ℹ ${NUR_NACH_ABSCHLUSS}`}</div>}
            {/* Q4 (03.09) : les heures de la colonne sont ARRONDIES, l'euro ne
                l'est pas. Sans cette ligne, l'écart de quelques centimes passe
                pour une erreur de calcul. */}
            <div className="hint">ℹ {RUNDUNG_HINWEIS}</div>
            <div className="table-scroll ts-karten">
              <table className={"tbl" + karten(zeilen.length) + " lohn-tbl"}><thead><tr>
                <th>{tt("Mitarbeiter")}</th>
                <th className="r">{tt("Baustelle (h)")}</th><th className="r">{tt("Baustelle (€)")}</th>
                <th className="r">{tt("Büro (h)")}</th><th className="r">{tt("Büro (€)")}</th>
                <th className="r" title={tt("Soll-Stunden des Monats (Büro-Konditionen)")}>{tt("Büro-Soll")}</th>
              </tr></thead><tbody>
                {/* Bloc 11 : recherche globale par Mitarbeiter. */}
                {zeilen.filter((z) => !suche || String(z.name || "").toLowerCase().includes(String(suche).toLowerCase())).map((z) => {
                  const soll = bueroSoll(konfigMonat[z.maId]);
                  // Q15 : le montant calculable d'abord ; à défaut, la photo
                  // du mois clos ; à défaut, « — » qui dit pourquoi.
                  const bstOk = betragZeigen(z.v.baustelle.betrag, z.v.baustelle.stunden);
                  const bstFoto = bstOk ? null : fotoBetrag(z);
                  // K-1675 : la même cascade pour la colonne du bureau, sur la
                  // photo du bureau. On ne relit la photo que si le calcul
                  // d'aujourd'hui ne donne rien — jamais l'inverse. Même forme
                  // qu'au-dessus, à dessein : le banc du n°392 compte UN garde
                  // par colonne € et refuse qu'un `euro()` en échappe.
                  const bueroOk = betragZeigen(z.v.buero.betrag, z.v.buero.stunden);
                  const bueroFoto = bueroOk ? null : bueroFotoBetrag(z);
                  return (<tr key={z.maId || z.name}>
                    <td className="b" data-lbl={tt("Mitarbeiter")}>{z.unbekannt
                      ? <span className="wchip warn" title={tt("Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.")}>
                          ⚠ {tt("Unbekannt")} · {z.maId}</span>
                      : z.name}{z.fix && <span className="wchip blue" style={{ marginLeft: 4 }} title={tt("Fixgehalt / Monat")}>{tt("fix")}</span>}</td>
                    <td className="r tnum" data-lbl={tt("Baustelle (h)")}>{fh(z.v.baustelle.stunden)}</td>
                    {/* 27.10.2026 : l'Inhaber-QCM remplace Q16 — garde de RÔLE `euroJePerson` en tête de cellule. Q15 : la
                        photo du mois clos (📷) prend le relais — jamais
                        confondue avec un euro d'aujourd'hui — quand
                        `bstOk` (= betragZeigen) dit non. */}
                    <td className="r" data-lbl={tt("Baustelle (€)")}>{!euroJePerson ? STRICH : bstOk ? euro(z.v.baustelle.betrag)
                      : bstFoto != null
                        ? <span title={AUS_DER_FOTO}>{euro(bstFoto)} <span className="fns">📷</span></span>
                        : <span className="fns" title={`${BETRAG_UNBEKANNT} — ${NUR_NACH_ABSCHLUSS}`}>—</span>}{euroJePerson && bstOk && z.bst && z.bst.azk > 0 && <span className="wchip" data-testid="lohn-buero-azk-chip" style={{ marginLeft: 6 }} title={tt("Im Baustellen-Betrag enthalten — dieselbe Zahl wie Lohn-Monat und DATEV (Lohnart 1007)")}>{tt("AZK bez.")} {euro(z.bst.azk)}</span>}</td>
                    <td className="r tnum" data-lbl={tt("Büro (h)")}>{z.v.buero.stunden ? fh(z.v.buero.stunden) : "—"}
                      {z.erfasst > (z.v.buero.stunden || 0) &&
                        <span className="wchip red" style={{ marginLeft: 4 }} title={tt("erfasst, aber noch nicht validiert")}>+{fh(z.erfasst - (z.v.buero.stunden || 0))}</span>}{kontoJe[z.maId] && <span className="fns" data-anker="lohn.buero.konto" style={{ marginLeft: 4 }} title={`${tt("Stundenkonto (nur Anzeige)")} · Soll ${fh(kontoJe[z.maId].soll)} h · Ist ${fh(kontoJe[z.maId].ist)} h · ${tt("Vortrag")} ${fh(kontoJe[z.maId].vortrag)} h`}>{tt("Konto")} {kontoJe[z.maId].stand > 0 ? "+" : ""}{fh(kontoJe[z.maId].stand)} h</span>}</td>
                    {/* K-1675 (03.09) : la colonne Büro a désormais SA photo —
                        celle que `monatSchliessen` prend sur le verrou du
                        bureau. Même cascade qu'à gauche : le calculable
                        d'abord, la valeur figée ensuite, le tiret qui DIT
                        pourquoi en dernier. Photo du bureau ≠ photo du
                        chantier : deux verrous, deux clés, jamais mélangés.
                        Même garde qu'à la colonne d'à côté (n°392), après
                        celle du rôle : `bueroOk` (= betragZeigen). */}
                    <td className="r" data-lbl={tt("Büro (€)")}>{!euroJePerson ? STRICH : bueroOk
                      ? (z.v.buero.betrag ? euro(z.v.buero.betrag) : "—")
                      : bueroFoto != null
                        ? <span title={AUS_DER_FOTO}>{euro(bueroFoto)} <span className="fns">📷</span></span>
                        : <span className="fns" title={`${BETRAG_UNBEKANNT} — ${NUR_NACH_ABSCHLUSS}`}>—</span>}{euroJePerson && bueroOk && bueroMinijobAn() && ((u) => u && <span className="wchip warn" data-testid="lohn-buero-minijob" style={{ display: "block", width: "fit-content", maxWidth: "100%", whiteSpace: "normal", textAlign: "right", marginLeft: "auto", marginTop: 4, paddingLeft: 0, paddingRight: 0 }} title={tt("Das Büro zahlt den ganzen Betrag. Über der Grenze ist es kein Minijob mehr: Stunden oder Vertrag prüfen.")}>{tt("Minijob")}: {euro(u.mehr)} {tt("über der Grenze von")} {euro(u.grenze)}</span>)(bueroMinijobUeber(sd, z.maId, monat, z.v.buero.betrag))}{euroJePerson && bueroOk && z.vma > 0 && <span className="wchip" data-testid="lohn-buero-vma" style={{ marginLeft: 6 }} title={tt("VMA Außendienst — steuerfrei, zusätzlich zum Büro-Betrag (Lohnart 1005)")}>+ {euro(z.vma)} VMA</span>}{euroJePerson && bueroOk && z.fixAbzug && <span className="wchip" data-testid="lohn-buero-fixabzug" style={{ marginLeft: 6 }} title={`${tt("Fixgehalt-Abzug")}: ${z.fixAbzug.n}/${z.fixAbzug.basis} ${tt("Arbeitstage")} (${z.fixAbzug.tage}) = ${euro(z.fixAbzug.betrag)}`}>−{z.fixAbzug.n} {tt("T.")} ({z.fixAbzug.tage})</span>}</td>
                    {/* Les deux colonnes « (€) » : `agenten-buero-foto-k1675` (③) et
                        `n392` épinglent la garde de rôle puis `betragZeigen` en
                        tête de cellule — le FOND (le droit de lire un euro).
                        P052-5 (11.11) : elles portent aussi leur `data-lbl`
                        (lecture en cartes à 390 px), comme leurs voisines. */}
                    <td className="r fns tnum" data-lbl={tt("Büro-Soll")}>{soll.monat ? fh(soll.monat) : "—"}</td>
                  </tr>);
                })}
                {!zeilen.length && <tr><td colSpan={6} className="fns">{tt(leerSatz("Kein Eintrag in diesem Monat.", BUERO_KEY))}</td></tr>}
              </tbody></table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
