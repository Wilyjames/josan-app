// ============================================================
//  Repository Lohn — réglages v2 einstellbar (PLAN-V2 §7-P7, Wortlaut §24).
//
//  Sidecar state:lohnkonfig {
//    ausfallBezahltZuschlaege, nurBestaetigt, rundung, zielStundenWoche
//  }
//
//  Les CONDITIONS de calcul (Stundensätze par Funktion, Zuschlag-Sätze,
//  Pausenregeln, Feiertage) restent dans stammdaten (app = source unique) :
//  l'écran Konditionen les édite via setStammdaten — les MÊMES valeurs
//  alimentent le Lohn-Monat v1, buildGeld (Statistiker) et ce module. Ce
//  repository ne porte QUE les réglages propres au calcul automatique v2.
//
//  Backend, AU SINGULIER :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//
//  24.10.2026 · LOT T10 — LE SECOND BACKEND EST PARTI, PARCE QU'IL N'EN ÉTAIT
//  PAS UN. Le 'tables' n'a jamais été qu'un miroir best-effort poussant la
//  config dans `app_config` sous la clef `lohn_konfig`, « en attendant que la
//  bascule tables soit câblée ». Elle ne l'a pas été, et le LECTEUR n'a jamais
//  été écrit : MESURÉ sur tout `src/` et tout `supabase/` — les trois lectures
//  de `app_config` en JS et celle de la fonction de bord filtrent toutes
//  `key = 'read_from'`, les quinze du SQL portent une autre clef littérale, et
//  aucune n'est non filtrée. L'écriture partait donc vers une ligne que
//  personne n'a jamais relue.
//  CE N'EST PAS UNE PRÉPARATION, c'est une porte ouverte sur une table : un
//  upsert qui s'exécute, échoue parfois (le 401 que les leçons du Verlauf
//  citent encore), et ne sert à rien. `lohnBackend()` rend 'kv' et le dira
//  tant que la bascule n'est pas câblée par quelqu'un qui aura AUSSI écrit le
//  lecteur — et à ce moment-là, il écrira le miroir avec lui, pas avant.
//  NE PAS CONFONDRE avec la table `public.lohn_konfig` (migration
//  20260912170000) : celle-là est la vraie destination d'une bascule, un
//  réglage par LIGNE ; le miroir retiré ici empilait tout l'objet dans UNE
//  ligne de `app_config`, qui n'est pas la même chose.
//  Le banc qui le tient : src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js ①②.
// ============================================================
import { freigabeWartetMerken, glockenDanach } from "./freigabeWartet.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js";
import { sGet, sSet, DEMO, sSeriell, seriellesRepository } from "../../lib/storage.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { torWache } from "../../lib/torwache.js";
import { setAusfallBezahltZuschlaege } from "../../lib/lohn.js";
// BEFUND LNS-005 : le régime du VMA, son autorité de lecture et sa forme.
import { VMA_DEF, VMA_MODI, vmaRegelAm, gueltigAbVon } from "../../lib/lohn.js";
// « Le témoin de la règle de paie part avant le fait » — second bord
// (02.09.2026, agents) : doctrine n°158, une écriture sans logEreignis est une
// faute. Le témoin du n°226 vivait dans UN écran ; il vit maintenant à la
// PORTE, celle que tout appelant traverse.
// 03.09.2026 — REJEU (nicht-tests-b) : `verlaufAkteur` entre ici pour que la
// PERSONNE de la session passe avant le nom de la porte (voir konfigSetzen).
import { logEreignis, verlaufAkteur, akteurPerson } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { monthKey, berlinDatum } from "../../lib/dates.js";
// n°91 — aucun montant ne se compose à la main dans une phrase du moteur :
// `euro()` est à portée de main, sur la ligne d'à côté depuis toujours.
import { clean, euro, gleicherName } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { LOHN_KONFIG_DEF, normLohnKonfig } from "./logic.js";
// 05.09.2026 · VT-LNS · BEFUND LNS-L01 — la QUATRIÈME question de la Freigabe.
// « Quels cas de ce mois attendent encore » a UNE autorité, et elle vit dans
// `klaerung.js` : la porte la DEMANDE, elle ne la recopie pas (même geste que
// `maPlanbar` pour les documents, quelques lignes plus bas).
import { LOHN_KLAERUNG_KEY, LOHN_KLAERUNG_QK, offeneFaelleLesen } from "./klaerung.js";
// 06.09.2026 — LA CINQUIÈME QUESTION DE LA FREIGABE (voir `ohneSatzSperre`).
// « Combien de Schichten de ce mois sont payées ZÉRO euro » a une autorité, et
// c'est le Prüfassistent : la porte la DEMANDE, elle ne la recompte pas.
import { lohnBlocker } from "./pruefassistent.js";
// 04.09.2026 — LA FREIGABE PAR SALARIÉ (S24/S40) : voir le bloc de `freigeben`.
import { lohnRolleFehler } from "./rechte.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
// 05.09.2026 · S24 — LE PAPIER PÉRIMÉ ARRÊTE L'ARGENT. La règle documentaire
// vit dans verwaltung/logic.js et y RESTE : la porte l'appelle, elle ne la
// recopie pas (même refus de duplication que `darfEingeplantWerden`).
// `PRUEF_LABEL` n'est plus lu ici : il est consommé par `sperrGrundText`, chez
// la règle — c'était le dernier morceau de la phrase recopié de ce côté-ci.
// 11.09.2026 — la paie juge le mois TRAVAILLÉ, fonction par fonction et jour
// par jour : `maPlanbarFuerEinsaetze` est cette règle, et elle vit chez la
// Verwaltung comme tout le reste du dossier.
import { medizinVerdeckt, medizinAbwarten } from "../verwaltung/medizinUrteil.js"; import { maPlanbar, maPlanbarFuerEinsaetze, funktionenVon, sperrGrundText } from "../verwaltung/logic.js";   /* DROITS-FUITES B2 : le oui / non du serveur */ import { mitStandardFunktion } from "../../lib/funktionen.js";
import { STAMMDATEN_KEY, LOHNSAETZE_KEY, darfLohnsaetzePflegen } from "../../lib/lohnsaetze.js";
// 30.09.2026 · MISSION E2 (Wortlaut 219) — la règle du taux daté vit dans son
// module PUR : la porte la DEMANDE, elle ne la recopie pas (même geste que
// `maPlanbar` pour les documents et `offeneFaelleLesen` pour la Klärung).
import { KONDITION_ART_LABEL, konditionFehler, normKondition, konditionSchluessel,
  konditionAm, konditionMonat, konditionenAnwenden, konditionGeschlossenerMonat, geschlosseneFuerBueroMa } from "./konditionen.js";
// E2b : la liste des mois fermés, lue par la MÊME autorité que l'écran de
// clôture (`geschlosseneMonate`), jamais recomptée ici.
import { geschlosseneMonate } from "../abschluss/logic.js";

export const LOHN_KONFIG_KEY = "state:lohnkonfig";

export function lohnBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

// ============================================================
//  Backend KV — sidecar state:lohnkonfig
// ============================================================
const kv = {
  async konfig() {
    return normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
  },
  async konfigSetzen(patch) {
    const alt = normLohnKonfig(await sGet(LOHN_KONFIG_KEY, null));
    const neu = normLohnKonfig({ ...alt, ...(patch || {}) });
    await sSet(LOHN_KONFIG_KEY, neu);
    return neu;
  },
};

// ============================================================
//  Façade
// ============================================================
/** n°233 — la case « Ausfall (bezahlt): Zuschläge einrechnen » change la PAIE,
 *  et pas seulement à l'écran du Lohn : le Nachweis, le DATEV, le bandeau de
 *  coût du plan et la Statistik calculent tous par `lohnVoll`, qui n'a pas la
 *  Konfig en main. On la lui donne ICI, à la source — même procédé que
 *  `setDurchfuehrung` pour le constat et `setPausenregel` pour la pause : à
 *  chaque lecture ET à chaque écriture, pour qu'un changement de case porte
 *  immédiatement, sans attendre un rafraîchissement (et même en démo, où le
 *  temps réel est coupé). */
const anwenden = (k) => {
  try { setAusfallBezahltZuschlaege(k && k.ausfallBezahltZuschlaege); }
  catch { /* hors app */ }
  return k;
};

// ============================================================
//  04.09.2026 — LA FREIGABE DU LOHN, PAR SALARIÉ ET PAR MOIS (S24, S40).
//
//  CE QUI ÉTAIT MESURÉ : `freigegebenVon` / `freigabeTs` n'étaient écrits que
//  par la GRAINE DE DÉMO (seedeDemoLohn, plus bas) et par la Klärung, qui parle
//  d'un CAS, pas d'un homme. Le mot « Lohn-Freigabe » vivait à l'écran (« Lohn-
//  Freigabe gesperrt », « Lohn-Freigabe wartet auf Klärung ») sans qu'aucune
//  porte ne puisse la DONNER : personne ne pouvait dire « la paie d'août de cet
//  homme est arrêtée », et donc personne ne pouvait dire non plus qu'elle ne
//  l'était pas. Le mois se fermait en bloc ou pas du tout.
//
//  CE QUE LA FREIGABE VERROUILLE. Une fois la ligne libérée, les heures et le
//  taux de CET homme sur CE mois ne se modifient plus « en passant » :
//  `freigabeSperre({monat, mitarbeiterId})` rend la phrase du refus, et les
//  portes de la paie la posent avant d'écrire. Le verrou se lève par une
//  REPRISE MOTIVÉE — jamais en silence, jamais par effacement.
//
//  LA RÈGLE DE LA MAISON, mot pour mot (Proprietaire, 04.09) :
//   · un rôle habilité — domaine « lohn » (`rechte.js`, surcharge comprise) ;
//   · un MOTIF obligatoire à la reprise ;
//   · une ligne de Verlauf avant/après avec le motif (doctrine n°158) ;
//   · la CLOCHE au Mitarbeiter — c'est SON salaire ;
//   · le VERROU DU MOIS CLOS : libérer ou reprendre après la photo du mois
//     rouvrirait les chiffres par la bande. On refuse en NOMMANT la sortie.
//
//  RIEN N'EST EFFACÉ : une Freigabe reprise garde qui l'avait donnée et quand
//  (`freigegebenVon`, `freigabeTs`), et nomme la reprise à côté.
// ============================================================
export const LOHN_FREIGABE_KEY = "state:lohnfreigabe";
export const LOHN_FREIGABE_QK = ["lohn", "freigabe"];
export const FREIGEGEBEN = "freigegeben";
export const ZURUECKGENOMMEN = "zurückgenommen";

/** La clé d'une ligne : un homme, un mois. Deux Freigaben du même homme sur
 *  deux mois sont deux faits ; deux clics sur le même mois, un seul. */
export const freigabeSchluessel = (monat, mitarbeiterId) =>
  `${clean(monat)}|${clean(mitarbeiterId)}`;

/** Lecture PURE (l'écran l'utilise sur la liste qu'il a déjà) : cet homme
 *  est-il libéré sur ce mois ? */
export const istFreigegeben = (liste, monat, mitarbeiterId, zeile = null) => {
  const f = (liste || {})[freigabeSchluessel(monat, mitarbeiterId)];
  return !!(f && f.status === FREIGEGEBEN) && !freigabeVeraltet(f, zeile);
};
// 06.11.2026 · AUDIT L-M8 (ECR-3) : UNE FREIGABE LIBÈRE UN MONTANT. Elle garde le Brutto qu'elle a libéré
// (`brutto`, au centime) ; quand la ligne recalculée du mois (`zeile`, celle de berechneLohnMonat) dit un autre
// Brutto, la Freigabe est PÉRIMÉE : la ligne ne sort plus comme « freigegeben » et une nouvelle Freigabe est
// possible. Une Freigabe d'avant cette règle (sans `brutto`) ou une lecture sans ligne : rien ne change.
const centime = (x) => Math.round(Number(((+x || 0) * 100).toPrecision(15)));
export const freigabeVeraltet = (f, zeile) => !!(f && f.status === FREIGEGEBEN && f.brutto != null && zeile && zeile.brutto != null
  && centime(zeile.brutto) !== centime(f.brutto));

// ============================================================
//  05.09.2026 · S24 — « UNE FREIGABE ACCORDÉE AVEC LE CADENAS AFFICHÉ »
//  ÉTAIT POSSIBLE : LE BANDEAU PROMETTAIT, LA PORTE NE TENAIT RIEN.
//
//  CE QUI ÉTAIT MESURÉ. Le Lohn-Monat affiche depuis longtemps, au-dessus de
//  son tableau, « 🔒 Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht
//  kontrolliert) … erst wenn die Verwaltung das Dossier schließt, wird der
//  Lohn freigegeben » (LohnBereich.jsx). Le bouton « 💶 Lohn freigeben » par
//  ligne, né la veille (04.09, S24/S40), et `freigeben` ci-dessous ne lisaient
//  NI les documents NI ce bandeau : le rôle, le mois clos, la double Freigabe,
//  rien d'autre. La maison avait pourtant déjà tranché — le Lohn-Monat HÉRITÉ
//  (legacy/App.jsx, audit 06.08 · JOSAN-P1-047) refuse la case « abgerechnet »
//  d'un homme bloqué, en NOMMANT le document. La porte neuve a oublié la garde
//  que l'ancienne avait : troisième famille du dépôt — un correctif qui n'a pas
//  franchi la porte du fichier voisin.
//
//  CAHIER §12 (Bloc 4.5), mot pour mot : « document manquant, expiré, invalide
//  ou non vérifié → ni planification, NI LIBÉRATION DU SALAIRE ». Un texte
//  rouge n'est pas un verrou.
//
//  CE QUE LA GARDE NE FAIT PAS : elle ne retire aucun euro et ne touche pas au
//  calcul du mois — les heures restent dues, le Brutto reste lisible. Elle
//  interdit LE GESTE par lequel l'argent part en Lohnbuchhaltung, tant que le
//  dossier n'est pas fermé. Et REPRENDRE une Freigabe reste toujours permis :
//  retirer une libération n'est pas en accorder une (même règle qu'au Lohn-Monat
//  hérité).
// ============================================================

/** Le motif d'UN document, tel que le refus le nomme — le type, puis son
 *  état, et la DATE quand il est périmé (doctrine S35 : « le motif dit le
 *  type ET depuis quand »).
 *
 *  05.09.2026 · S24 (CONFIRMATION KONF2) — LA PHRASE A DÉMÉNAGÉ CHEZ LA RÈGLE.
 *  Elle vivait ici, chez UN de ses quatre lecteurs ; les trois autres (« WER
 *  IST NICHT PLANBAR », le Lohn-Monat hérité, et le bandeau jusqu'à 21 h) la
 *  recomposaient à la main, et disaient moins. Elle est désormais produite là
 *  où `maPlanbar` fabrique les `gruende` — `verwaltung/logic.js#sperrGrundText`.
 *  Le nom d'ici NE BOUGE PAS : la porte, l'écran du Lohn et les bancs qui
 *  l'importent gardent leur mot. Un seul texte, quatre lecteurs. */
export const lohnSperrGrundText = sperrGrundText;

// ============================================================
//  05.09.2026 · VT-LNS · BEFUND LNS-L01 — « UN TEXTE ROUGE N'EST PAS UN
//  VERROU », LA SECONDE MOITIÉ.
//
//  CE QUI ÉTAIT MESURÉ. La Freigabe posait TROIS questions — le rôle, le mois
//  clos, le dossier documentaire (décision 13, câblée le matin même par S24) —
//  et aucune quatrième. Pendant ce temps l'écran du Lohn écrit au-dessus de son
//  tableau, en rouge, que la Freigabe attend la Klärung, et laisse le bouton
//  vif (`LohnBereich.jsx`, la ligne qui lit `offeneKlaerungen`). Mesuré au banc
//  VT-LNS : le cas K-2026-09-003 rouvert, la paie de septembre part quand même —
//  statut freigegeben, verrou posé, cloche partie au Mitarbeiter — et le cas est
//  toujours ouvert. C'est mot pour mot la faute que S24 a fermée pour les
//  documents le même jour et laissée ouverte pour la Klärung.
//
//  LE CAHIER §10 POSE L'ORDRE : détecter → créer la Klärung → recevoir la
//  correction dans le module d'origine → recalculer → LIBÉRER. La Freigabe est
//  le DERNIER pas ; tant qu'un point du mois est contesté, l'argent ne part pas.
//
//  PAR MOIS, comme le bandeau. Le Monatsabschluss lit déjà `offeneFaelleImMonat`
//  du mois entier, et le bandeau de l'écran nomme TOUS les cas du mois affiché,
//  sans regarder de qui ils parlent : la porte dit donc la même chose que ce que
//  l'écran promet, sinon la maison aurait deux règles pour un seul texte.
//
//  CE QU'ELLE NE FAIT PAS : elle ne retire aucun euro, ne touche pas au calcul,
//  et ne referme aucun cas. Elle interdit LE GESTE par lequel l'argent part en
//  Lohnbuchhaltung. Et REPRENDRE une Freigabe reste toujours permis — retirer
//  une libération n'est pas en accorder une (même règle que la garde S24).
// ============================================================

/** Le cas, tel que le refus le nomme : son numéro de la décision 26b d'abord —
 *  c'est celui qu'on dit au téléphone — puis l'homme dont il parle. */
export const lohnKlaerungFallText = (f) => {
  const nr = clean(f && f.nummer);
  const name = clean(f && f.name) || tt("Mitarbeiter");
  return nr ? `${nr} · ${name}` : name;
};

/** LA PHRASE DU REFUS DE LA KLÄRUNG — la MÊME que celle du bandeau rouge de
 *  l'écran (`LohnBereich.jsx`), suivie des cas qui retiennent le mois. Deux
 *  formulations pour un seul verrou donneraient deux vérités. */
export const lohnKlaerungSperrText = (faelle) =>
  `${tt("Lohn-Freigabe wartet auf Klärung:")} ${(faelle || []).map(lohnKlaerungFallText).join(", ")}`;

// ============================================================
//  06.09.2026 · DÉCOUVERTE DE L'AGENT DU VERT (ENTSCHEIDUNGEN-26, sous les
//  décisions 32-44) — « la Freigabe du Lohn ne lit pas le bloqueur
//  `lohnBlocker.ohneSatz` du Prüfassistent : une Schicht à 0 € doit bloquer la
//  Freigabe comme une Klärung ouverte (décision de forme : même garde, même
//  phrase qui nomme l'homme) ».
//
//  CE QUI ÉTAIT LÀ. `lohnBlocker` (pruefassistent.js) compte DEUX choses avant
//  qu'un mois puisse se fermer : les anomalies graves, et les `ohneSatz` — les
//  vacations payées ZÉRO euro, « un nom planifié qui ne correspond à personne
//  dans les Stammdaten » (S08 : « Piotr Kowal · 54,00 h · 0,00 € · kein
//  Stundensatz hinterlegt »). Le MONATSABSCHLUSS l'écoutait
//  (`LohnBereich.jsx#lohnBlocker` → `abschlussPruefung`) ; la FREIGABE, qui est
//  le geste par lequel l'argent d'UN homme part en Lohnbuchhaltung, ne l'a
//  jamais lu. On pouvait donc libérer la paie d'un homme dont les heures sont
//  comptées et le taux introuvable : 54,00 h à 0,00 € partaient « libérées ».
//
//  MÊME FORME QUE LA GARDE DE KLÄRUNG (LNS-L01), mot pour mot : une seule
//  autorité sur le FAIT (le Prüfassistent, jamais un second comptage ici), une
//  phrase de refus qui NOMME l'homme, un refus qui ne retire aucun euro et ne
//  touche pas au calcul — les heures restent dues, elles ne sont simplement pas
//  déclarées payées. Et REPRENDRE une Freigabe reste toujours permis.
//
//  PAR HOMME, et c'est la différence avec la Klärung : la Klärung tient le MOIS
//  (le bandeau de l'écran nomme tous ses cas), le zéro euro tient CELUI dont la
//  ligne est fausse. Libérer les autres hommes du même mois reste juste.
// ============================================================

/** LA PHRASE DU REFUS — elle nomme l'homme et le nombre de vacations à zéro
 *  euro. Même forme que `lohnKlaerungSperrText` : deux formulations pour un
 *  seul verrou donneraient deux vérités. */
export const lohnOhneSatzSperrText = (namen, anzahl) =>
  `${tt("Lohn-Freigabe gesperrt (Schicht ohne Stundensatz):")} ${(namen || []).join(", ")}`
  + ` — ${+anzahl || 0}× ${tt("ohne Satz")}`;

/** Les lignes du mois qui parlent de CET homme — par l'identité d'abord (deux
 *  « Müller » ne partagent pas une Freigabe, décision 27), par le nom ensuite,
 *  parce qu'une ligne orpheline (n°S34) n'a pas de `maId`. */
export const lohnZeilenVon = (lohnRes, mitarbeiterId, name = null) => {
  const id = clean(mitarbeiterId);
  // BUGS-947 · S168-3 — LE NOM ÉTAIT UN « OU » INCONDITIONNEL, DONC IL
  // ATTIRAIT LES HOMONYMES. Le commentaire au-dessus dit la règle : « deux
  // Müller ne partagent pas une Freigabe (décision 27), le nom ne sert que
  // pour la ligne ORPHELINE (n°S34), celle qui n'a pas de `maId` ». Le code
  // disait autre chose : une ligne portant un AUTRE `maId` mais le même nom
  // entrait quand même. La Freigabe d'un Müller emportait donc les lignes de
  // l'autre, et le verrou « Schicht ohne Stundensatz » bloquait un homme pour
  // les vacations de son homonyme. Le nom ne parle plus que des orphelines —
  // la règle écrite, enfin tenue par le code.
  const nom = clean(name);
  return ((lohnRes && lohnRes.rows) || []).filter((r) => {
    if (!r) return false;
    if (id && clean(r.maId) === id) return true;        // son identite
    if (!nom || !gleicherName(r.name, nom)) return false;
    // SANS identite donnee, le nom reste la seule autorite : c'est le contrat
    // d'hier, et des lectures de la maison appellent ainsi.
    if (!id) return true;
    // AVEC une identite, le nom n'atteint plus que la ligne ORPHELINE —
    // celle qui ne SAIT pas de qui elle parle (n°S34). C'est tout le défaut
    // S168-3 : une ligne portant un AUTRE maId entrait par le nom, et la
    // Freigabe d'un Müller emportait les lignes de l'autre.
    return !clean(r.maId);
  });
};

/** 11.09.2026 — LES FONCTIONS RÉELLEMENT EXERCÉES DANS LE MOIS, DATÉES.
 *
 *  Chaque ligne de paie porte ses Einsätze (`A.rows`, `berechneLohnMonat`), et
 *  chaque Einsatz porte SA fonction et SA date. C'est la seule matière qui
 *  permette de dire « cet homme a travaillé comme Hilfsbediener le 12 » — le
 *  registre des fonctions, lui, dit seulement ce qu'il SAIT faire.
 *
 *  Les journées d'absence payée (`katTage` : Urlaub, Krank, UP) n'entrent PAS :
 *  personne n'exerce une fonction en congé, et exiger un Schein pour un jour de
 *  maladie bloquerait une paie sans qu'aucune voie n'ait été foulée. */
export const gearbeiteteFunktionen = (lohnRes, mitarbeiterId, name = null) =>
  lohnZeilenVon(lohnRes, mitarbeiterId, name)
    .flatMap((a) => (a && a.rows) || [])
    .map((e) => ({ funktion: clean(e && e.funktion), datum: (e && e.date) || null }))
    .filter((x) => x.funktion && x.datum);

/** LA PHRASE DU REFUS — elle nomme l'homme ET le document. Une phrase muette
 *  (« gesperrt » tout court) ne vaut rien : la sonde `jugeRefusFreigabe`
 *  (scripts/v10/schirm/proben/_lohn-urteil.mjs) la juge sur ces deux noms. */
export const lohnDokumentSperrText = (name, gruende) =>
  `${tt("Lohn-Freigabe gesperrt")}: ${clean(name)} — ${(gruende || []).map(lohnSperrGrundText).join(", ")}`;

const freigabeSpur = (aktion, rec, extra = {}) =>
  logEreignis({ domaene: "lohn", aktion, akteur: extra.akteur,
    ref: freigabeSchluessel(rec.monat, rec.mitarbeiterId),
    vorher: extra.vorher, nachher: rec.status, grund: extra.grund,
    details: { monat: rec.monat, mitarbeiterId: rec.mitarbeiterId, name: rec.name || null,
      ...extra.details } });

const freigabeMelde = (n) => glockenDanach(() => notificationsRepository.sende(n));

const freigabeInvalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: LOHN_FREIGABE_QK }); }
  catch { /* hors React */ }
};

// ============================================================
//  05.09.2026 · S07 — LA CLEF DU STUNDENZETTEL REMIS.
//  Un homme, un mois, et le DOCUMENT (Baustelle ou Büro) : le n°143 en tient
//  DEUX pour le même mois quand quelqu'un fait les deux, et ils ne doivent
//  pas se confondre — ni au journal, ni dans la cloche.
// ============================================================
export const NACHWEIS_ERZEUGT_PRAEFIX = "nachweis-erzeugt:";
export const nachweisSchluessel = (monat, mitarbeiterId, bereich = null) =>
  `${clean(monat)}|${clean(mitarbeiterId)}${clean(bereich) ? "|" + clean(bereich) : ""}`;

// ============================================================
//  05.09.2026 · BEFUND LNS-005 — LE RÉGIME VMA, DIT EN TOUTES LETTRES.
//  La trace et la cloche parlent la MÊME phrase : deux formulations pour un
//  seul fait finissent par se contredire (leçon `lohnKlaerungSperrText`).
// ============================================================
/** « als Lohnart 1005 ausgezahlt · 14,00 €/Tag ab 8 h — gültig ab 01.10.2026 »
 *  ou « nur Hinweis auf dem Nachweis · … ». */
/*  n°163 : des PHRASES à trous, jamais un collage de mots traduits — l'ordre
 *  des mots n'est pas celui de l'allemand en polonais ni en turc, et un
 *  fragment isolé (« als Lohnart », « ab ») ne se traduit pas. Même forme que
 *  `FREIGABE_VERMERK_MUSTER` : le motif passe par tt(), les valeurs entrent
 *  après. Les littéraux restent écrits ICI, dans tt(), pour que le balayage
 *  i18n les voie (K-1676). */
export const vmaRegelText = (r) => {
  const g = r || VMA_DEF;
  const kopf = g.modus === "auszahlung"
    ? tt("als Lohnart {nr} ausgezahlt").replace("{nr}", String(g.lohnart || ""))
    : tt("nur Hinweis auf dem Nachweis");
  // n°91 : le montant passe par `euro()`, jamais composé à la main.
  const satz = tt("{satz}/Tag ab {stunden} h")
    .replace("{satz}", euro(g.satz)).replace("{stunden}", String(g.schwelle));
  const ab = clean(g.gueltigAb)
    ? " — " + tt("gültig ab {datum}").replace("{datum}", berlinDatum(g.gueltigAb)) : "";
  return `${kopf} · ${satz}${ab}`;
};
/** Le refus, sous le MÊME droit que les règles de Zuschlag. */
export const vmaRechtText = () =>
  `${tt("Keine Berechtigung")} — ${tt("nur wer die Lohnsätze pflegt, ändert die VMA-Regel")}`;
/** La forme normalisée que l'on DÉPOSE : quatre champs, rien d'autre. Un
 *  modus inconnu retombe sur le défaut de la maison (« hinweis ») — on
 *  n'ouvre jamais un versement sur une faute de frappe. */
export const normVmaRegel = (r) => {
  const roh = r || {};
  const satz = +roh.satz;
  const schwelle = +(roh.schwelle != null && roh.schwelle !== "" ? roh.schwelle : roh.abStunden);
  const out = {
    modus: VMA_MODI.includes(clean(roh.modus)) ? clean(roh.modus) : VMA_DEF.modus,
    satz: Number.isFinite(satz) && satz >= 0 ? satz : VMA_DEF.satz,
    schwelle: Number.isFinite(schwelle) && schwelle > 0 ? schwelle : VMA_DEF.schwelle,
    gueltigAb: gueltigAbVon(roh),
  };
  if (+roh.lohnart > 0) out.lohnart = Math.trunc(+roh.lohnart); if (Array.isArray(roh.versionen) && roh.versionen.length) out.versionen = roh.versionen;   // K3-ZUSCHLAG-SAETZE 30.10.2026 : l'historique « ab Datum » du Satz (zuschlagSaetze.js) traverse la porte intact
  return out;
};

// ============================================================
//  30.09.2026 · MISSION E2 — LE TAUX HORAIRE A UNE DATE D'EFFET.
//  La clé vit à côté de `state:lohnkonfig` et de `state:lohnsaetze` : même
//  domaine de droit (« loehne »), même cloche, même journal.
// ============================================================
export const LOHN_KONDITIONEN_KEY = "state:lohnkonditionen";
export const LOHN_KONDITIONEN_QK = ["lohn", "konditionen"];
/** Le refus de droit, sous la MÊME autorité que les règles de Zuschlag et
 *  que le régime VMA : celui qui ne tient pas les Lohnsätze ne pose pas un
 *  taux. Un refus dit toujours pourquoi (règle de la maison, 09.08). */
export const konditionRechtText = () =>
  `${tt("Keine Berechtigung")} — ${tt("nur wer die Lohnsätze pflegt, ändert eine Kondition")}`;
/** UNE VERSION, EN UNE LIGNE LISIBLE, pour le Verlauf et pour la cloche.
 *  La MÊME phrase des deux côtés : deux formulations d'un seul fait finissent
 *  par se contredire (leçon `vmaRegelText`). n°91 : le montant passe par
 *  `euro()`, jamais composé à la main ; n°163 : une phrase à trous, pas un
 *  collage de mots traduits. */
export const konditionZeile = (k) => {
  if (!k) return "";
  const art = tt(KONDITION_ART_LABEL[k.art] || k.art);
  const wo = clean(k.schluessel) ? ` ${clean(k.schluessel)}` : "";
  const ab = tt("gültig ab {datum}").replace("{datum}", berlinDatum(k.gueltigAb));
  return `${art}${wo}: ${euro(k.wert)} — ${ab}`;
};
const konditionenInvalidiere = () => {
  try { queryClient.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK }); }
  catch { /* hors React */ }
};

/** E2b — LE MOIS CLOS QU'UNE VERSION CHANGERAIT, ou `null`.
 *  `monatZu` ne regarde que le mois de la date d'effet ; une version vaut
 *  pourtant jusqu'à la suivante de sa série. Posée au 15.08 sur un août
 *  ouvert, elle réécrivait un septembre clos. Le refus nomme le mois et la
 *  sortie (« Monat wieder öffnen », ou une date d'effet plus tardive). */
const geschlossenGetroffen = async (alle, kondition, satz) => {
  const m = konditionGeschlossenerMonat(alle, kondition,
    geschlosseneMonate(await abschlussRepository.list()));
  return m ? tt(satz).replace("{monat}", m) : null;
};
export const VMA_GESCHLOSSEN_SCHALTER = "lohn:vma_regel_geschlossen"; export const FREIGABE_LESEFEHLER_SCHALTER = "lohn:freigabe_sperre_lesefehler"; export const FREIGABE_401_SCHALTER = "lohn:freigabe_sperre_401_1122";   // S5 (c-lohn1, 11.11) : sous ce schalter (AUS), Freigaben illisibles = verrou fermé · n°678 ⑥ (M8, 22.11, AUS) : FREIGABE_401_SCHALTER, une lecture tombée en 401 (sitzungTotMelden, aucun Lesefehler) ferme aussi le verrou — fiche docs/schalter/lohn-freigabe-sperre-401-1122.md
const schalterIst = async (s) => { try { const { schalterAn } = await import("../../data/backendFlag.js"); return schalterAn(s) === true; } catch { return false; } }; async function vmaGeschlossenSperreAn() {
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(VMA_GESCHLOSSEN_SCHALTER) === true;
  } catch { return false; }
}
export const KONDITION_AENDERT_GESCHLOSSENEN_MONAT =
  "Diese Version würde den geschlossenen Monat {monat} nachträglich ändern. Ein späteres Gültig ab wählen oder den Monat wieder öffnen.";
export const RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT =
  "Diese Rücknahme würde den geschlossenen Monat {monat} nachträglich ändern. Erst den Monat wieder öffnen.";

export const istLohnfreigabeMonatZu = (e) => { for (let x = e, i = 0; x && i < 4; x = x.cause, i++) { if (x.hint === "lohnfreigabe_monat_zu" || (String(x.code) === "42501" && /^Lohnfreigabe: Monat/.test(String(x.message || "")))) return true; } return false; }; export const freigabeServerRefus = (monat) => (e) => { if (istLohnfreigabeMonatZu(e)) { const f = new Error(`${tt("Monat wurde inzwischen abgeschlossen")} (${clean(monat)})`); f.cause = e; f.monatZu = true; throw f; } throw e; };   /* PR-lohn-c-02 (c-lohn1, 11.11) : la garde serveur 20261111420900 (s-chantier, AUS lohn:freigabe_monat_garde) — hint « lohnfreigabe_monat_zu », ou 42501 + « Lohnfreigabe: Monat … » ; un 42501 seul reste un refus de droits */ const freigabeNachAbschlussZurueck = async (monat, k, alt) => { const mz = await monatZu(monat); if (!mz) return; const jetzt = await _lohnRepositoryRoh.freigaben(); await sSet(LOHN_FREIGABE_KEY, alt ? { ...jetzt, [k]: alt } : Object.fromEntries(Object.entries(jetzt).filter(([x]) => x !== k))); throw new Error(mz); };   /* PR-lohn-c-02 (c-lohn1, 11.11) : clos pendant l'écriture → l'état d'avant revient (par l'app), refus */ export const monatZu = async (monat) => {
  if (!clean(monat)) return null;
  const zu = await abschlussRepository.istGeschlossen(clean(monat));
  return zu
    ? monatSatz(`${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`)
    : null;
};

/** S1 26.12 (Auftrag von COORD) — DER STUNDENSATZ FÜR VIELE IN EINEM SCHREIBEN. 18 Personen waren 18-mal lesen, schreiben und läuten, 7,7 Sekunden.
 *  Dieselben Prüfungen je Person wie `konditionenSetzen`, dieselbe Zeile, dieselbe Spur ; aber einmal gelesen und einmal geschrieben : alle oder niemand.
 *  Spur und Glocke gehen danach im Hintergrund, in derselben Reihenfolge (wie `buero`). → je Person { rec, alt, neu }. */
async function konditionenVieleSetzen(liste, { akteur, zeile, nachher }) {
  const neue = liste.map((k) => { const fehler = konditionFehler(k); if (fehler) throw new Error(tt(fehler)); return normKondition(k); });
  for (const m of new Set(neue.map((k) => konditionMonat(k.gueltigAb)))) { const zu = await monatZu(m); if (zu) throw new Error(zu); }
  const geschlossen = geschlosseneMonate(await abschlussRepository.list()); let alle = await _lohnRepositoryRoh.konditionen(); const erg = [];
  for (const neu of neue) {
    const m = konditionGeschlossenerMonat(alle, neu, geschlossen); if (m) throw new Error(tt(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).replace("{monat}", m));
    const alt = konditionAm(alle, konditionSchluessel(neu), neu.gueltigAb); if (alt && alt.gueltigAb === neu.gueltigAb && alt.wert === neu.wert) { erg.push({ rec: alt, alt, neu: false }); continue; }
    const z = zeile(alle, neu, akteur); alle = z.liste; erg.push({ rec: z.rec, alt, neu: true });
  }
  if (erg.some((e) => e.neu)) { await sSet(LOHN_KONDITIONEN_KEY, alle); try { konditionenAnwenden(alle); } catch { /* hors app */ } konditionenInvalidiere(); (async () => { for (const e of erg.filter((x) => x.neu)) await nachher(e); })().catch((e) => console.warn("[lohn-viele]", e)); }
  return erg;
}
/** Die neue Zeile und die Liste danach : dieselbe Adresse (Serie + Tag) wird ersetzt, eine zurückgenommene bleibt im Buch. */
const konditionZeileNeu = (alle, neu, akteur) => {
  const rec = { ...neu, id: neu.id, gesetztVon: akteurPerson(verlaufAkteur()) || akteurPerson(akteur) || tt("Lohnbuchhaltung"), gesetztAm: new Date().toISOString() };
  return { rec, liste: [...alle.filter((k) => k && (k.id !== rec.id || k.zurueckgenommen)).map((k) => (k.id === rec.id ? { ...k, id: `${k.id}~zurueck~${clean(k.zurueckgenommen.am)}` } : k)), rec] };
};
/** Spur und Glocke einer gesetzten Kondition ; die Spur nach der Tat, die Glocke mit Alt und Neu. */
const konditionNachher = async ({ rec, alt }) => {
  const schluessel = konditionSchluessel(rec);
  try {
    await logEreignis({ domaene: "lohn", aktion: "lohn_kondition_gesetzt", akteur: rec.gesetztVon, ref: { kondition: schluessel, gueltigAb: rec.gueltigAb },
      vorher: alt ? konditionZeile(alt) : null, nachher: konditionZeile(rec),
      details: { mitarbeiterId: rec.mitarbeiterId, art: rec.art, funktion: rec.schluessel || null, wert: rec.wert, gueltigAb: rec.gueltigAb } });
  } catch { /* la trace ne défait pas une écriture déjà vraie */ }
  for (const wer of ["chefin", "lohn"]) await freigabeMelde({ an: "dispo:" + wer, typ: "lohn_kondition", prioritaet: "wichtig", id: `lohn-kondition:${wer}:${schluessel}:${rec.gueltigAb}`, titel: tt("Kondition geändert"), text: `${alt ? konditionZeile(alt) : tt("Regel fehlt")} → ${konditionZeile(rec)}`, ziel: { view: "loehne" } });
};

const _lohnRepositoryRoh = {
  async konfig() { return anwenden(await kv.konfig()); },

  /** Toutes les lignes de Freigabe (objet clé → rec). */
  async freigaben(aus) {
    const l = await sGet(LOHN_FREIGABE_KEY, {}, aus);   // n°678 : `aus` (facultatif) apprend à freigabeSperre si la lecture est tombée, et pourquoi (sGet F27)
    return l && typeof l === "object" && !Array.isArray(l) ? l : {};
  },

  /** LE VERROU, tel que les portes de la paie le posent : la phrase du refus,
   *  ou `null` quand rien ne s'y oppose. C'est la SEULE autorité — un second
   *  test écrit ailleurs finirait par dire autre chose (`buero.js#eintragen`
   *  et `#bearbeiten` la posent avant d'écrire une heure). */
  async freigabeSperre({ monat, mitarbeiterId }) {
    const gef = { gefallen: null }; const alle = await _lohnRepositoryRoh.freigaben(gef); if ((leseFehlerFuer([LOHN_FREIGABE_KEY]) && await schalterIst(FREIGABE_LESEFEHLER_SCHALTER)) || (gef.gefallen === "sitzung" && await schalterIst(FREIGABE_401_SCHALTER))) return `${tt("Freigaben nicht lesbar")} (${clean(monat)}) — ${tt("bitte neu laden")}`;
    const f = alle[freigabeSchluessel(monat, mitarbeiterId)] || null;
    if (!f || f.status !== FREIGEGEBEN) return null;
    return `${tt("Der Lohn ist freigegeben")} (${clean(monat)}) — ${tt("erst Freigabe zurücknehmen (mit Grund)")}`;
  },

  /** LE VERROU DOCUMENTAIRE (S24) — la phrase du refus, ou `null`.
   *
   *  `stammdaten` vient de l'appelant quand il l'a (l'écran l'a toujours,
   *  même modèle que `dokumentRegelSetzen`) ; sinon la porte le lit elle-même
   *  au magasin : une garde qui s'endort quand personne ne lui passe le
   *  fichier n'est pas une garde. Un homme INCONNU des Stammdaten (ligne
   *  orpheline, n°S34) ne se juge pas — on ne lui invente pas un dossier.
   *
   *  Elle ne JETTE jamais : la lecture des documents est faillible (hors
   *  ligne, 401), et un magasin muet ne doit pas rendre la paie impossible.
   *  Il rend la paie NON BLOQUÉE — le bandeau, lui, reste rouge à l'écran.
   *
   *  11.09.2026 — ELLE JUGE LE MOIS TRAVAILLÉ, PLUS « L'HOMME EN GÉNÉRAL ».
   *  Quand l'appelant tend le mois calculé (`lohnRes`, qu'il a toujours en
   *  main puisqu'il le passe déjà à `ohneSatzSperre`), le verrou lit les
   *  fonctions RÉELLEMENT exercées et juge chaque journée À SA DATE. Sans ce
   *  mois, il retombe sur ce qu'il faisait avant — les fonctions du registre,
   *  à la date du jour : une garde qui s'ouvrirait parce qu'on ne lui a pas
   *  passé le dossier ne serait pas une garde (même prudence que S24). */
  async dokumentSperre({ mitarbeiterId, stammdaten = null, jetzt = null,
    lohnRes = null, name = null } = {}) {
    const id = clean(mitarbeiterId);
    if (!id) return null;
    let sd = stammdaten;
    try { if (!sd) sd = await sGet(STAMMDATEN_KEY, null); }
    catch { sd = null; }
    const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && (m.id === id || m.maId === id));
    if (!ma) return null;
    let vw;
    try {
      const { verwaltungRepository } = await import("../verwaltung/repository.js");
      vw = await verwaltungRepository.uebersicht(); verwaltungCacheNachfuehren(vw);   // 15-M2 (W2-e) : la porte lit FRAIS (décision 13, K3-PRÜFER-E 6524703398) et rend sa lecture au cache de l'écran
    } catch (e) { console.warn("[lohn-freigabe] Dokumente unlesbar", e); return null; }
    const docs = ((vw && vw.maDokumente) || [])
      .filter((d) => d && d.mitarbeiterId === ma.id && !d.deletedAt);
    const typen = (vw && vw.dokumentTypen) || [];
    const urteil = () => (lohnRes
      ? maPlanbarFuerEinsaetze(docs, typen,
        gearbeiteteFunktionen(lohnRes, ma.id, name || ma.name), sd, jetzt || new Date(), { maId: ma.id })
      : maPlanbar(docs, typen, mitStandardFunktion(funktionenVon(ma, vw && vw.maFunktionen)), jetzt || new Date(), sd, { maId: ma.id, lohn: true })); let p = urteil(); if (medizinVerdeckt()) { await medizinAbwarten(); p = urteil(); }   // DROITS-FUITES B2 (06.11.2026) : sans les pièces médicales, la question part au serveur ; la porte attend sa réponse avant de juger — une réponse qui manque ferme (« Prüfung nicht möglich »). Une seule ligne : ce fichier est cité par numéro de ligne.
    if (!p || p.planbar) return null;
    const pflichtIds = new Set(typen.filter((t) => t && t.pflicht).map((t) => t.id)); return lohnDokumentSperrText(ma.name || id, p.gruende.map((g) => (g && pflichtIds.has(g.typId) ? { ...g, funktionen: [] } : g)));   // train 28 : dans la phrase de la Lohn-Sperre, un Pflicht ne nomme pas de fonction (texte signé ORAKEL-LOHN) — le hotfix Sperre du 10.11 décide QUI est fermé, pas cette phrase
  },

  /** LE VERROU DE LA KLÄRUNG (BEFUND LNS-L01) — la phrase du refus, ou `null`.
   *  Une seule autorité sur le fait (`klaerung.js#offeneFaelleImMonat`, lue par
   *  `offeneFaelleLesen`) ; ici on ne fait que la POSER. Sans mois, rien à
   *  juger : c'est `freigeben` qui exige le mois, pas cette lecture. AUDIT 15-H2 : avec `name`, seuls les cas de CET homme (et ceux sans personne) retiennent. */
  async klaerungSperre({ monat, name = null, mitarbeiterId = "" } = {}) {
    const m = clean(monat);
    if (!m) return null;
    const offen = await offeneFaelleLesen(m, name, mitarbeiterId);
    return offen.length ? lohnKlaerungSperrText(offen) : null;
  },

  /** LE VERROU DU ZÉRO EURO (06.09) — la phrase du refus, ou `null`.
   *
   *  `lohnRes` est le mois DÉJÀ CALCULÉ (`logic.js#berechneLohnMonat`), tel que
   *  l'écran l'a en main quand il clique. Il vient de l'appelant et de personne
   *  d'autre : recalculer un mois ici demanderait le plan entier, les Ist-Zeiten
   *  et les Bestätigungen — c'est-à-dire une SECONDE autorité sur l'euro, ce que
   *  le n°230 interdit. Sans lui, la garde se tait (même prudence que
   *  `dokumentSperre` devant un magasin muet) ; l'écran, lui, l'a toujours.
   *
   *  Le COMPTE ne se refait pas ici : `lohnBlocker` du Prüfassistent est la
   *  seule autorité, on ne lui donne que les lignes de CET homme. */
  async ohneSatzSperre({ lohnRes = null, mitarbeiterId = null, name = null } = {}) {
    if (!lohnRes) return null;
    const zeilen = lohnZeilenVon(lohnRes, mitarbeiterId, name);
    if (!zeilen.length) return null;
    const b = lohnBlocker({ rows: zeilen });
    if (!(b.ohneSatz > 0)) return null;
    const namen = b.namen.length ? b.namen : [clean(name) || clean(mitarbeiterId)];
    return lohnOhneSatzSperrText(namen, b.ohneSatz);
  },

  /** LIBÉRER la paie d'un homme sur un mois. */
  async freigeben({ monat, mitarbeiterId, name = null, akteur, drole = null, schreibRechte = null,
    stammdaten = null, lohnRes = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(monat)) throw new Error(tt("Monat ist Pflicht"));
    if (!clean(mitarbeiterId)) throw new Error(tt("Mitarbeiter ist Pflicht"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    // Cahier §12 (Bloc 4.5) : « … NI LIBÉRATION DU SALAIRE ». Après le mois
    // clos, avant l'écriture : le geste refusé ne laisse aucune trace de
    // Freigabe, aucune cloche, aucun euro parti.
    // 11.09.2026 : le mois calculé traverse la porte — le verrou documentaire
    // juge les fonctions VRAIMENT exercées, chacune à sa date (voir
    // `dokumentSperre`). Il est déjà en main : `ohneSatzSperre` le lit plus bas.
    const ds = await _lohnRepositoryRoh.dokumentSperre({ mitarbeiterId, stammdaten, lohnRes, name });
    if (ds) throw new Error(ds);
    // BEFUND LNS-L01 · cahier §10 — la QUATRIÈME question, la dernière avant
    // que l'argent ne parte : ce mois a-t-il encore un point contesté ? Elle
    // vient APRÈS les trois autres pour que les refus déjà mesurés gardent leur
    // phrase (le mois clos et le document périmé nomment toujours leur cause).
    const ks = await _lohnRepositoryRoh.klaerungSperre({ monat, name, mitarbeiterId });
    if (ks) throw new Error(ks);
    // 06.09.2026 — LA CINQUIÈME, et la dernière : cette ligne dit-elle un euro
    // vrai ? Elle vient APRÈS les quatre autres pour que les refus déjà mesurés
    // gardent leur phrase (le mois clos, le document périmé et la Klärung
    // nomment toujours leur cause).
    const os = await _lohnRepositoryRoh.ohneSatzSperre({ lohnRes, mitarbeiterId, name });
    if (os) throw new Error(os);
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    const zeileJetzt = lohnZeilenVon(lohnRes, mitarbeiterId, name)[0] || null;   // L-M8 ; S7 (c-lohn1, 11.11) : l'identité d'abord, jamais la ligne d'un homonyme (décision 27)
    if (alt && alt.status === FREIGEGEBEN && !freigabeVeraltet(alt, zeileJetzt)) throw new Error(tt("Der Lohn ist bereits freigegeben"));
    const rec = {
      monat: clean(monat), mitarbeiterId: clean(mitarbeiterId),
      name: clean(name) || (alt && alt.name) || "",
      status: FREIGEGEBEN,
      freigegebenVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeTs: new Date().toISOString(),
      ...(zeileJetzt && zeileJetzt.brutto != null ? { brutto: centime(zeileJetzt.brutto) / 100 } : {}),   // L-M8 : le montant libéré
      // Une reprise PASSÉE reste au dossier : la ligne raconte son histoire.
      freigabeZurueckVon: (alt && alt.freigabeZurueckVon) || null,
      freigabeZurueckTs: (alt && alt.freigabeZurueckTs) || null,
      freigabeZurueckGrund: (alt && alt.freigabeZurueckGrund) || null,
    };
    { const mz2 = await monatZu(monat); if (mz2) throw new Error(mz2); } await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec }).catch(freigabeServerRefus(monat)); await freigabeNachAbschlussZurueck(monat, k, alt); const erneut = !!(alt && alt.status === ZURUECKGENOMMEN), glocke = { an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe", prioritaet: "wichtig", id: `lohn-freigabe:${k}`,
      titel: tt("Lohn freigegeben"), text: `${rec.monat} — ${rec.freigegebenVon}` + (erneut ? ` (${tt("erneut freigegeben nach Rücknahme")})` : ""), ziel: { tab: "stunden" } };
    const wartet = freigabeWartetMerken([k], [{ k, ts: rec.freigabeTs, erneut, n: glocke }]);   // 24.12 : in der Schlange ≠ freigegeben · 11.11 · PR-lohn-c-02 : reposer la question avant d'écrire, puis APRÈS (l'écriture a pu rester en route pendant la clôture : l'état d'avant revient, refus)
    await freigabeSpur("lohn_freigegeben", rec,
      { akteur: rec.freigegebenVon, vorher: (alt && alt.status) || "offen", ...(wartet ? { details: { wartetAufServer: true } } : {}) });
    if (wartet) { freigabeInvalidiere(); return { ...rec, wartet: true }; }   // 24.12 : die Glocke geht erst, wenn der Server die Freigabe hat (freigabeWartet.js)
    // La cloche part au MITARBEITER : c'est son salaire qu'on arrête.
    // `id` déterministe — libérer deux fois le même mois ne sonne pas deux fois.
    // 05.11.2026 — mais une Freigabe APRÈS une reprise est un fait neuf : la
    // cloche de la reprise et l'ancienne cloche de Freigabe se retirent, sinon
    // `sende` reconnaissait l'avis identique et l'homme n'apprenait rien.
    if (alt && alt.status === ZURUECKGENOMMEN) {
      try {
        await notificationsRepository.zurueckziehen(`lohn-freigabe-zurueck:${k}`);
        await notificationsRepository.zurueckziehen(`lohn-freigabe:${k}`);
      } catch { /* retirer une cloche ne défait pas la Freigabe */ }
    }
    // 05.11.2026 (banc LAUF 4, 06.12) — la cloche reposée portait le MÊME avis
    // que celle d'avant la reprise : pour `meldungUnveraendert`, rien de neuf.
    // La Freigabe rétablie le dit dans son texte.
    await freigabeMelde(glocke);
    freigabeInvalidiere();
    return rec;
  },

  /** REPRENDRE une Freigabe — motif obligatoire, le verrou tombe. */
  async freigabeZuruecknehmen({ monat, mitarbeiterId, grund, akteur, drole = null, schreibRechte = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alle = await _lohnRepositoryRoh.freigaben();
    const k = freigabeSchluessel(monat, mitarbeiterId);
    const alt = alle[k] || null;
    if (!alt || alt.status !== FREIGEGEBEN) throw new Error(tt("Dieser Lohn ist nicht freigegeben"));
    const mz = await monatZu(monat);
    if (mz) throw new Error(mz);
    const rec = { ...alt, status: ZURUECKGENOMMEN,
      freigabeZurueckVon: clean(akteur) || tt("Lohnbuchhaltung"),
      freigabeZurueckTs: new Date().toISOString(),
      freigabeZurueckGrund: clean(grund) };
    { const mz2 = await monatZu(monat); if (mz2) throw new Error(mz2); } await sSet(LOHN_FREIGABE_KEY, { ...alle, [k]: rec }).catch(freigabeServerRefus(monat)); await freigabeNachAbschlussZurueck(monat, k, alt);   // 11.11 · PR-lohn-c-02 (même course côté Rücknahme)
    await freigabeSpur("lohn_freigabe_zurueckgenommen", rec,
      { akteur: rec.freigabeZurueckVon, vorher: FREIGEGEBEN, grund: rec.freigabeZurueckGrund,
        details: { freigegebenVon: alt.freigegebenVon || null, freigabeTs: alt.freigabeTs || null } });
    await freigabeMelde({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe",
      prioritaet: "wichtig", id: `lohn-freigabe-zurueck:${k}`,
      titel: tt("Lohn-Freigabe zurückgenommen"), text: `${rec.monat} — ${rec.freigabeZurueckGrund}`,
      ziel: { tab: "stunden" } });
    freigabeInvalidiere();
    return rec;
  },
  /** Dieselbe Rücknahme für mehrere in EINEM Schreiben (Z4, 25.12.2026 : langsames Netz, vorher je Person fünf Gänge). `liste` : [{ mitarbeiterId, ts }] ; was nicht mehr freigegeben ist oder seither neu freigegeben wurde (`ts`), bleibt und steht in `nicht`. Dieselben Sperren, je Person ihre Spur und ihre Glocke. */
  async freigabenZuruecknehmen({ monat, liste = [], grund, akteur, drole = null, schreibRechte = null }) {
    const rf = lohnRolleFehler("lohn", drole, schreibRechte); if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const [alle, mz] = await Promise.all([_lohnRepositoryRoh.freigaben(), monatZu(monat)]); if (mz) throw new Error(mz);
    const von = clean(akteur) || tt("Lohnbuchhaltung"), jetzt = new Date().toISOString(), gehen = new Map(), nicht = [];
    for (const x of liste) { const k = freigabeSchluessel(monat, x.mitarbeiterId), alt = alle[k]; if (!alt || alt.status !== FREIGEGEBEN || alt.freigabeTs !== x.ts) nicht.push(x.mitarbeiterId); else gehen.set(k, { alt, rec: { ...alt, status: ZURUECKGENOMMEN, freigabeZurueckVon: von, freigabeZurueckTs: jetzt, freigabeZurueckGrund: clean(grund) } }); }
    if (!gehen.size) return { recs: [], nicht };
    await sSet(LOHN_FREIGABE_KEY, { ...alle, ...Object.fromEntries([...gehen].map(([k, x]) => [k, x.rec])) }).catch(freigabeServerRefus(monat));
    if (await monatZu(monat)) { let fehler = null; for (const [k, x] of gehen) try { await freigabeNachAbschlussZurueck(monat, k, x.alt); } catch (e) { fehler = fehler || e; } if (fehler) throw fehler; }   // PR-lohn-c-02, wie bei der einzelnen
    const recs = [...gehen.values()].map((x) => x.rec);
    await Promise.all([...[...gehen.values()].map(({ alt, rec }) => Promise.resolve().then(() => logEreignis({ domaene: "lohn", aktion: "lohn_freigabe_zurueckgenommen", akteur: von, ref: freigabeSchluessel(rec.monat, rec.mitarbeiterId), vorher: FREIGEGEBEN, nachher: rec.status, grund: rec.freigabeZurueckGrund, details: { monat: rec.monat, mitarbeiterId: rec.mitarbeiterId, name: rec.name || null, freigegebenVon: alt.freigegebenVon || null, freigabeTs: alt.freigabeTs || null } })).catch(() => { /* die Spur hebt eine wahre Rücknahme nicht auf */ })),
      glockenDanach(() => notificationsRepository.sendeAlle([...gehen].map(([k, { rec }]) => ({ an: "ma:" + rec.mitarbeiterId, typ: "lohn_freigabe", prioritaet: "wichtig", id: `lohn-freigabe-zurueck:${k}`, titel: tt("Lohn-Freigabe zurückgenommen"), text: `${rec.monat} — ${rec.freigabeZurueckGrund}`, ziel: { tab: "stunden" } }))))]);
    freigabeInvalidiere(); return { recs, nicht };
  },
  // La ligne de Verlauf part APRÈS l'écriture, jamais avant : un témoin ne
  // parle pas d'un fait qui n'a pas eu lieu (hors ligne, quota plein, magasin
  // qui refuse). Et elle ne défait pas une écriture déjà vraie.
  async konfigSetzen(patch, akteur) {
    const alt = await kv.konfig();
    const neu = anwenden(await kv.konfigSetzen(patch));
    const geaendert = Object.keys(patch || {}).filter((k) => alt[k] !== neu[k]);
    if (geaendert.length) {
      const je = (o) => JSON.stringify(Object.fromEntries(geaendert.map((k) => [k, o[k]])));
      try {
        // 03.09.2026 — REJEU (nicht-tests-b), DÉFAUT MESURÉ PUIS RÉPARÉ.
        // Rejoué par le GESTE (LohnBereich.setKonfig → hooks.js:27 →
        // cette porte, qui ne passe AUCUN `akteur`), session ouverte au nom
        // d'une personne : la ligne disait « akteur: Lohnbüro, rolle:
        // Administrator » — un SERVICE dans la colonne « qui », le rôle de la
        // personne dans l'autre. La ligne se contredisait elle-même, et le
        // n°159 (« la personne d'abord ; un rôle passé par l'appelant ne la
        // remplace pas ») est déjà écrit dans `logEreignis` : ce repli-ci le
        // COURT-CIRCUITAIT, puisqu'un texte non vide gagne avant que le
        // journal n'ait pu regarder la session.
        // RÉPARATION MINIMALE, qui ne tranche RIEN à la place de Proprietaire :
        // l'ordre seul change — la personne de la session passe devant le nom
        // de la porte, qui reste le dernier recours. Le banc voisin
        // `agenten-lohnkern-konfig-spur.test.js` (« sans acteur nommé, le
        // témoin nomme quand même la porte ») joue SANS session : il lit
        // toujours « Lohnbüro », il reste vert et n'a pas été touché.
        // Preuve : agenten-nachspiel-lohn-konfig-akteur.test.js ①②③.
        await logEreignis({ domaene: "lohn", aktion: "lohn_konfig_geaendert",
          akteur: akteurPerson(akteur) || akteurPerson(verlaufAkteur()) || "Lohnbüro", ref: LOHN_KONFIG_KEY,
          vorher: je(alt), nachher: je(neu), details: { regeln: geaendert } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    }
    return neu;
  },

  // ============================================================
  //  05.09.2026 · BEFUND LNS-005 — LA PORTE DU RÉGIME VMA.
  //
  //  ORDRE DE PROPRIETAIRE (05.09, 23 h 15) : « programme de telle sorte qu'on
  //  puisse choisir soit A soit B ». Deux lectures légitimes du VMA — le
  //  verser comme Lohnart (cahier VT-LNS §8, gabarit « Lohnkosten-VMA »), ou
  //  l'imprimer sans le verser (cahier des 150, S039) — donc un RÉGLAGE, et
  //  un geste HUMAIN pour en changer.
  //
  //  QUATRE CHOSES, ET PAS UNE DE MOINS :
  //   ① LE DROIT — le MÊME que celui des règles de Zuschlag : `darfLohnsaetze`
  //     (vue « loehne », garde-fou ① de `lib/lohnsaetze.js`). Ce réglage
  //     déplace de l'argent : le rôle qui édite les Stammdaten sans avoir la
  //     paie ne doit pas pouvoir ouvrir un versement.
  //   ② LE MOIS CLOS — une date d'effet posée DANS un mois déjà photographié
  //     rouvrirait les chiffres par la bande (même doctrine que
  //     `monatsWache` : « ce montant est payé et il reste »). On refuse en
  //     NOMMANT la sortie. Le reste est structurel : une Schicht est jugée par
  //     le régime en vigueur À SA DATE (`vmaRegelAm`), donc les mois déjà
  //     passés ne bougent jamais, quoi qu'on coche aujourd'hui.
  //   ③ LA TRACE (n°158) — code neuf `vma_regel_geaendert`, l'ancien régime et
  //     le nouveau, en toutes lettres.
  //   ④ LA CLOCHE — chefin ET Lohnbuchhaltung : c'est la porte par laquelle
  //     14,00 € par jour et par homme se mettent à partir (ou cessent de
  //     partir). Personne ne doit l'apprendre par le fichier du Steuerberater.
  //
  //  L'ÉCRITURE va sur `state:lohnsaetze` — la clé où `vma` habite depuis
  //  aujourd'hui, celle-là même que `stammdatenSchreiben` dépose. `schreiben`
  //  (optionnel) est le point d'écriture de l'appelant quand il en a un :
  //  l'écran passe son `setStammdaten`, pour que sa page suive sans attendre
  //  un rechargement. Sans lui, la porte écrit elle-même : une porte qui
  //  s'endort quand personne ne lui passe le fichier n'est pas une porte.
  // ============================================================
  async vmaRegelSetzen({ regel, akteur, drole = null, schreiben = null } = {}) {
    if (!darfLohnsaetzePflegen(drole)) throw new Error(vmaRechtText());
    const ls = (await sGet(LOHNSAETZE_KEY, null)) || {};
    const neu = normVmaRegel({ ...(ls.vma || {}), ...(regel || {}) });
    // 18.10.2026 · train 4 (famille Q20, reconnue avant le verrou — n°465) —
    // LA MÊME RÈGLE REPOSÉE N'EST PAS UNE DÉCISION : le rejeu réécrivait le
    // même régime, journalisait « X → X » et re-sonnait chefin et lohn avec un
    // contraste qui ment (l'ancien affiché était déjà le nouveau). La pièce
    // se rend telle qu'elle est.
    if (ls.vma && JSON.stringify(normVmaRegel(ls.vma)) === JSON.stringify(neu))
      return { ...neu, unveraendert: true };
    // ② la date d'effet ne se pose pas dans un mois déjà arrêté.
    const zu = await monatZu(String(neu.gueltigAb || "").slice(0, 7));
    if (zu) throw new Error(zu);
    // S1 (c-lohn1, 11.11.2026) : seul le mois de `gueltigAb` était comparé à la clôture — une règle
    // sans date, ou datée d'un mois ouvert antérieur, réécrivait des mois CLOS (sept./oct. 16 € → 0).
    // Chaque mois clos : le régime lu jour par jour, avant et après ; s'il bouge, refus (même phrase
    // que les Konditionen). Derrière l'interrupteur (AUS : comme avant), le geste étant refusé.
    if (await vmaGeschlossenSperreAn()) {
      const vorherSd = { vma: ls.vma }, nachherSd = { vma: neu };
      const sig = (r) => JSON.stringify([r.modus, r.satz, r.schwelle, r.lohnart]);
      for (const m of geschlosseneMonate(await abschlussRepository.list())) {
        const [y, mo] = m.split("-").map(Number);
        const tage = new Date(Date.UTC(y, mo, 0)).getUTCDate();
        for (let d = 1; d <= tage; d++) {
          const tag = `${m}-${String(d).padStart(2, "0")}`;
          if (sig(vmaRegelAm(vorherSd, tag)) !== sig(vmaRegelAm(nachherSd, tag)))
            throw new Error(tt(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).replace("{monat}", m));
        }
      }
    }
    // LES DEUX RÉGIMES SE LISENT À LA DATE OÙ LE GESTE PORTE, pas au jour du
    // clic : une décision datée du 01.10 doit se raconter « à partir du 01.10,
    // c'était CECI, ce sera CELA ». Lue « aujourd'hui », une règle pas encore
    // en vigueur rendrait le régime d'avant des DEUX côtés — la trace dirait
    // « rien n'a changé » le jour même où la maison vient de trancher.
    const stichtag = clean(neu.gueltigAb) || null;
    const alt = vmaRegelAm({ vma: ls.vma }, stichtag);
    if (typeof schreiben === "function") await schreiben(neu);
    else await sSet(LOHNSAETZE_KEY, { ...ls, vma: neu });
    const jetzt = vmaRegelAm({ vma: neu }, stichtag);
    // ③ le témoin part APRÈS le fait, et ne défait jamais une écriture vraie.
    try {
      await logEreignis({ domaene: "lohn", aktion: "vma_regel_geaendert",
        akteur: akteurPerson(akteur) || akteurPerson(verlaufAkteur()) || "Lohnbüro",
        ref: { regel: "VMA", modus: neu.modus },
        vorher: vmaRegelText(alt), nachher: vmaRegelText(jetzt),
        details: { modus: neu.modus, satz: neu.satz, schwelle: neu.schwelle,
          gueltigAb: neu.gueltigAb || null, lohnart: jetzt.lohnart } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    // ④ la cloche dit l'ANCIEN et le NOUVEAU — un régime se lit par contraste.
    // 06.09.2026 — LA CIBLE EST UNE VUE DE LA DISPOSITION, PAS UN ONGLET.
    // Elle partait en `tab: "lohn"` : « lohn » n'est pas l'un des six onglets
    // de l'application Mitarbeiter (plan, stunden, chat, antr, material,
    // profil) — c'est `view === "lohn"` de la Disposition. Une cloche adressée
    // à `dispo:chefin` / `dispo:lohn` avec un onglet fantôme, c'est le défaut
    // JOSAN-P1-015 rejoué : le bouton « Öffnen » ouvrait un écran BLANC. Les
    // portes voisines qui visent le même écran écrivent toutes `view` (Lohn du
    // Monatsabschluss, du Kraftstoff, du Büro).
    for (const wer of ["chefin", "lohn"]) {
      await freigabeMelde({ an: "dispo:" + wer, typ: "lohn_regel", prioritaet: "wichtig",
        id: `vma-regel:${wer}:${neu.gueltigAb || "sofort"}:${neu.modus}`,
        titel: tt("VMA-Regel geändert"),
        text: `${vmaRegelText(alt)} → ${vmaRegelText(jetzt)}`,
        ziel: { view: "lohn" } });
    }
    return neu;
  },

  // ============================================================
  //  30.09.2026 · PHASE E, MISSION E2 (Wortlaut 219, clause 232)
  //  LA PORTE DU TAUX HORAIRE : UNE VERSION, UNE DATE D'EFFET, UN MOIS CLOS
  //  QUI REFUSE.
  //
  //  CE QUI EXISTAIT. Rien. Le Grundlohn, le taux explicite par fonction et
  //  le Funktionszusatz individuel s'écrivaient depuis l'écran
  //  (`LohnBereich.jsx#KonditionenTab`, `setLohnSatz` l. 1594) directement
  //  dans `sd.loehne[id][key]` par `setStammdaten` : aucun droit vérifié à la
  //  porte, aucune date d'effet, aucune comparaison au Monatsabschluss, et
  //  une ligne de Verlauf écrite par l'ÉCRAN seul (n°226) — donc absente dès
  //  qu'un import ou une autre surface touche le barème.
  //
  //  CE QUE CETTE PORTE TIENT, ET C'EST LA CLAUSE 232 POINT PAR POINT :
  //   ① LE DROIT — `darfLohnsaetze` (vue « loehne »), le MÊME que les règles
  //     de Zuschlag et que le régime VMA. Le rôle qui édite les Stammdaten
  //     sans avoir la paie ne pose pas un taux. La garde de session
  //     (`torWache("lohn")`) s'applique en plus, comme à toute porte d'ici.
  //   ② LE MOIS CLOS — une date d'effet posée DANS un mois déjà photographié
  //     rouvrirait ses chiffres par la bande : refus, en nommant la sortie.
  //     Le reste est structurel : `loehneAm` juge chaque Schicht au barème
  //     EN VIGUEUR À SA DATE, donc les mois passés ne bougent jamais, quoi
  //     qu'on saisisse aujourd'hui (Wortlaut 219, update 10).
  //   ③ LA TRACE (n°158) — code neuf `lohn_kondition_gesetzt`, l'ancienne
  //     version et la nouvelle en toutes lettres.
  //   ④ LA CLOCHE — chefin ET Lohnbuchhaltung : c'est la porte par laquelle
  //     le prix de l'heure change. Personne ne doit l'apprendre par le
  //     fichier du Steuerberater.
  //   ⑤ LE CHEMIN DE RETOUR — `konditionenZuruecknehmen`, avec motif
  //     OBLIGATOIRE. Une version posée par erreur se reprend ; elle ne
  //     s'efface pas (un journal est append-only, doctrine n°430).
  //
  //  CE QU'ELLE N'EST PAS : un second barème. `sd.loehne` reste la base ;
  //  cette liste ne porte que les VERSIONS DATÉES, et `loehneAm` rend la base
  //  elle-même tant qu'aucune version n'existe.
  // ============================================================
  /** Les versions datées, telles qu'elles sont au magasin. Lecture pure :
   *  hors de la garde, comme les six autres lectures de ce repository — un
   *  barème qu'on ne peut pas LIRE arrêterait tout le monde. Rend TOUJOURS un
   *  tableau ; l'état « rien lu » est celui de l'appelant qui n'a pas appelé,
   *  et `konditionenBefund` le distingue de « lu, aucune version ». */
  async konditionen() {
    const l = await sGet(LOHN_KONDITIONEN_KEY, null);
    const liste = Array.isArray(l) ? l : [];
    // E2b : chaque lecture pose la liste au moteur de la paie, même geste que
    // `anwenden` pour la case Ausfall. Le moteur ne lit jamais le magasin.
    try { konditionenAnwenden(liste); } catch { /* hors app */ }
    return liste;
  },

  async konditionenSetzen({ kondition, viele = null, akteur, drole = null, buero = false } = {}) {
    if (!darfLohnsaetzePflegen(drole)) throw new Error(konditionRechtText());
    if (Array.isArray(viele)) return konditionenVieleSetzen(viele, { akteur, zeile: konditionZeileNeu, nachher: konditionNachher });   // S1 26.12 : viele Personen, ein Schreiben
    // ① le refus dit POURQUOI, et il le dit avec les mots de l'écran : une
    //    seule autorité (`konditionFehler`) pour le title du bouton et pour
    //    ce throw — les deux ne peuvent plus se contredire.
    const fehler = konditionFehler(kondition);
    if (fehler) throw new Error(tt(fehler));
    const neu = normKondition(kondition);
    // K3-FIX-BUERO (ii) : le Grundlohn d'une personne du BUREAU (`buero`, la porte de Büro-Personal) se juge sur
    // les mois clos qui portent SON chiffre — `geschlosseneFuerBueroMa` (konditionen.js). Ailleurs, inchangé.
    const bueroZu = buero && neu.art === "grundlohn"
      ? geschlosseneFuerBueroMa(await abschlussRepository.list(), await sGet("state:bueroabschluss", {}), neu.mitarbeiterId) : null;
    // ② la date d'effet ne se pose pas dans un mois déjà arrêté.
    const zu = bueroZu ? (bueroZu.includes(konditionMonat(neu.gueltigAb))
      ? monatSatz(`${tt("Der Monat")} ${konditionMonat(neu.gueltigAb)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`) : null)
      : await monatZu(konditionMonat(neu.gueltigAb));
    if (zu) throw new Error(zu);
    const alle = await _lohnRepositoryRoh.konditionen();
    // ② bis (E2b) : ni dans un mois clos, ni AVANT lui quand elle vaudrait
    //    encore pendant ce mois. Un mois clos garde la photo de sa clôture.
    const bueroM = bueroZu ? konditionGeschlossenerMonat(alle, neu, bueroZu) : "";
    const getroffen = bueroZu ? (bueroM ? tt(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).replace("{monat}", bueroM) : null)
      : await geschlossenGetroffen(alle, neu, KONDITION_AENDERT_GESCHLOSSENEN_MONAT);
    if (getroffen) throw new Error(getroffen);
    const schluessel = konditionSchluessel(neu);
    // ③ DOUBLE CLIC : la même version, au même jour, ne se pose pas deux
    //    fois. La clé d'une version EST « série + jour » : deux saisies
    //    identiques sont un seul fait, et une seconde ligne de Verlauf
    //    raconterait un changement qui n'a pas eu lieu.
    const alt = konditionAm(alle, schluessel, neu.gueltigAb);
    if (alt && alt.gueltigAb === neu.gueltigAb && alt.wert === neu.wert) return alt;
    const rec = { ...neu,
      // 17.10.2026 (train 4) — L'ADRESSE STABLE, VISIBLE AU POINT D'ECRITURE.
      // Elle naissait dans `normKondition` (serie + jour, jamais une horloge) ;
      // la ligne du filter juste dessous REMPLACE a cette adresse. Le rejeu
      // repose la meme version au meme endroit — rien ne s'empile.
      id: neu.id,
      gesetztVon: akteurPerson(verlaufAkteur()) || akteurPerson(akteur) || tt("Lohnbuchhaltung"),
      gesetztAm: new Date().toISOString() };
    const neuListe = [...alle.filter((k) => k && (k.id !== rec.id || k.zurueckgenommen)).map((k) => (k.id === rec.id ? { ...k, id: `${k.id}~zurueck~${clean(k.zurueckgenommen.am)}` } : k)), rec];   // S6 (c-lohn1, 11.11) : la reprise passée reste au journal (n°430), sous une adresse à elle
    await sSet(LOHN_KONDITIONEN_KEY, neuListe);
    // E2b : la version neuve paie dès cet instant, sans attendre une relecture.
    try { konditionenAnwenden(neuListe); } catch { /* hors app */ }
    konditionenInvalidiere();
    // ④ le témoin part APRÈS le fait, et ne défait jamais une écriture vraie.
    // ⑤ la cloche dit l'ANCIEN et le NOUVEAU : un taux se lit par contraste.
    //    Son `id` est déterministe (série + jour) : reposer la même version
    //    REMPLACE l'avis, il ne s'empile pas.
    // K3-FIX-BUERO (d) : sur la porte de Büro-Personal (`buero`), témoin et cloche partent en NEBENWEG — dans le
    // même ordre, sans être attendus ; ailleurs, inchangé.
    const nachher = async () => {
      try {
        await logEreignis({ domaene: "lohn", aktion: "lohn_kondition_gesetzt",
          akteur: rec.gesetztVon, ref: { kondition: schluessel, gueltigAb: rec.gueltigAb },
          vorher: alt ? konditionZeile(alt) : null, nachher: konditionZeile(rec),
          details: { mitarbeiterId: rec.mitarbeiterId, art: rec.art,
            funktion: rec.schluessel || null, wert: rec.wert, gueltigAb: rec.gueltigAb } });
      } catch { /* la trace ne défait pas une écriture déjà vraie */ }
      for (const wer of ["chefin", "lohn"]) {
        await freigabeMelde({ an: "dispo:" + wer, typ: "lohn_kondition", prioritaet: "wichtig",
          id: `lohn-kondition:${wer}:${schluessel}:${rec.gueltigAb}`,
          titel: tt("Kondition geändert"),
          text: `${alt ? konditionZeile(alt) : tt("Regel fehlt")} → ${konditionZeile(rec)}`,
          ziel: { view: "loehne" } });
      }
    };
    if (buero) nachher().catch((e) => console.warn("[büro-nebenweg]", e)); else await nachher();
    return rec;
  },

  /** LE CHEMIN DE RETOUR. Une version posée par erreur se REPREND : elle
   *  reste au magasin, marquée, avec son motif et son auteur, et cesse de
   *  payer. On n'efface pas une ligne d'argent (doctrine n°430). */
  async konditionenZuruecknehmen({ id, ids = null, grund, akteur, drole = null } = {}) {
    if (!darfLohnsaetzePflegen(drole)) throw new Error(konditionRechtText());
    if (Array.isArray(ids)) {   // S1 26.12 : viele zurück, ein Schreiben, alle oder niemand
      if (!clean(grund)) throw new Error(tt("Grund ist Pflicht")); const liste = await _lohnRepositoryRoh.konditionen(), weg = ids.map((x) => liste.find((k) => k && clean(k.id) === clean(x)) || null);
      if (weg.some((k) => !k)) throw new Error(tt("Diese Kondition gibt es nicht")); if (weg.some((k) => k.zurueckgenommen)) throw new Error(tt("Diese Kondition ist bereits zurückgenommen"));
      for (const m of new Set(weg.map((k) => konditionMonat(k.gueltigAb)))) { const zuM = await monatZu(m); if (zuM) throw new Error(zuM); } const geschlossen = geschlosseneMonate(await abschlussRepository.list());
      for (const k of weg) { const m = konditionGeschlossenerMonat(liste, k, geschlossen); if (m) throw new Error(tt(RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT).replace("{monat}", m)); }
      const werViele = akteurPerson(verlaufAkteur()) || akteurPerson(akteur) || tt("Lohnbuchhaltung"), am = new Date().toISOString(), W = new Set(weg.map((k) => clean(k.id))), danach = liste.map((k) => (k && W.has(clean(k.id)) ? { ...k, zurueckgenommen: { am, von: werViele, grund: clean(grund) } } : k));
      await sSet(LOHN_KONDITIONEN_KEY, danach); try { konditionenAnwenden(danach); } catch { /* hors app */ } konditionenInvalidiere();
      (async () => { for (const k of weg) { try { await logEreignis({ domaene: "lohn", aktion: "lohn_kondition_zurueckgenommen", akteur: werViele, ref: { kondition: konditionSchluessel(k), gueltigAb: k.gueltigAb }, vorher: konditionZeile(k), nachher: null, grund: clean(grund), details: { mitarbeiterId: k.mitarbeiterId, art: k.art, funktion: k.schluessel || null, wert: k.wert, gueltigAb: k.gueltigAb } }); } catch { /* la trace ne défait pas une écriture déjà vraie */ }
        for (const an of ["chefin", "lohn"]) await freigabeMelde({ an: "dispo:" + an, typ: "lohn_kondition", prioritaet: "wichtig", id: `lohn-kondition-zurueck:${an}:${clean(k.id)}`, titel: tt("Kondition zurückgenommen"), text: `${konditionZeile(k)} — ${clean(grund)}`, ziel: { view: "loehne" } }); } })().catch((e) => console.warn("[lohn-viele]", e));
      return danach.filter((k) => k && W.has(clean(k.id)));
    }
    if (!clean(grund)) throw new Error(tt("Grund ist Pflicht"));
    const alle = await _lohnRepositoryRoh.konditionen();
    const alt = alle.find((k) => k && clean(k.id) === clean(id)) || null;
    if (!alt) throw new Error(tt("Diese Kondition gibt es nicht"));
    if (alt.zurueckgenommen) throw new Error(tt("Diese Kondition ist bereits zurückgenommen"));
    const zu = await monatZu(konditionMonat(alt.gueltigAb));
    if (zu) throw new Error(zu);
    // E2b : reprendre une version rend ses jours à la précédente. Mêmes jours,
    // même question que pour la poser.
    const getroffen = await geschlossenGetroffen(alle, alt, RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT);
    if (getroffen) throw new Error(getroffen);
    const wer = akteurPerson(verlaufAkteur()) || akteurPerson(akteur) || tt("Lohnbuchhaltung");
    const rec = { ...alt,
      zurueckgenommen: { am: new Date().toISOString(), von: wer, grund: clean(grund) } };
    const neuListe = alle.map((k) => (k && clean(k.id) === clean(id) ? rec : k));
    await sSet(LOHN_KONDITIONEN_KEY, neuListe);
    try { konditionenAnwenden(neuListe); } catch { /* hors app */ }
    konditionenInvalidiere();
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_kondition_zurueckgenommen",
        akteur: wer, ref: { kondition: konditionSchluessel(alt), gueltigAb: alt.gueltigAb },
        vorher: konditionZeile(alt), nachher: null, grund: clean(grund),
        details: { mitarbeiterId: alt.mitarbeiterId, art: alt.art,
          funktion: alt.schluessel || null, wert: alt.wert, gueltigAb: alt.gueltigAb } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    for (const an of ["chefin", "lohn"]) {
      await freigabeMelde({ an: "dispo:" + an, typ: "lohn_kondition", prioritaet: "wichtig",
        id: `lohn-kondition-zurueck:${an}:${clean(id)}`,
        titel: tt("Kondition zurückgenommen"),
        text: `${konditionZeile(alt)} — ${clean(grund)}`,
        ziel: { view: "loehne" } });
    }
    return rec;
  },

  // ============================================================
  //  05.09.2026 · S07 « Stundenzettel und AZK » — LE DOCUMENT OFFICIEL
  //  PARTAIT SANS TRACE ET SANS UN MOT.
  //
  //  MESURÉ DANS LE CODE, à la seule porte qui produit le Stundenzettel :
  //  `NachweisTab` → `nachweisPdfErzeugen(n, …)` → `doc.save(name)`. Le PDF
  //  tombe dans les téléchargements du Lohnbüro, et c'est TOUT :
  //   · aucune ligne de Verlauf — alors que le tableau d'impact de S07
  //     l'exige nommément (« 1 ligne par PDF généré · domaine `lohn` ») et
  //     que la doctrine n°158 l'exige de tout acte. Le document qui prouve
  //     les heures d'un homme sortait de la maison sans que rien ne dise qui
  //     l'avait fait, pour qui, ni quel mois ;
  //   · aucune cloche — l'homme ne sait pas que sa feuille est prête. S07 :
  //     « 7 cloches, une par homme · Stundenzettel September bereit, dans la
  //     langue de chacun ».
  //
  //  CE QUE CETTE PORTE NE FAIT PAS. Elle ne fabrique aucun PDF (jsPDF vit
  //  dans le navigateur, `nachweisPdf.js` reste l'unique autorité) et elle ne
  //  DÉPOSE rien dans la Personalakte : ce dépôt-là exige un Dokumenttyp
  //  « Stundenzettel » et une décision sur l'étagère où le document d'argent
  //  d'un homme se range — la maison tranche, pas ce module (rendu en `offen`).
  //  Elle enregistre le FAIT, et elle prévient l'intéressé.
  //
  //  BORD (2) DU SCÉNARIO — « génération relancée (double clic) : 7 fichiers,
  //  pas 14 ». L'`id` de la cloche est DÉTERMINISTE (`monat|maId|bereich`) :
  //  regénérer REMPLACE l'avis, il ne s'empile pas. La ligne de Verlauf, elle,
  //  s'écrit à chaque fois — un second document remis EST un second acte, et
  //  un journal append-only ne se dédoublonne pas (n°158).
  //
  //  Best-effort des deux côtés : ni la trace ni la cloche ne défont un PDF
  //  déjà remis (n°119 — le témoin part APRÈS le fait, son échec n'annule pas
  //  le fait). Aucune garde de rôle n'entre ici : imprimer sa feuille d'heures
  //  est déjà ce que l'écran autorise, et refuser ici retirerait en silence un
  //  bouton qui marche aujourd'hui.
  // ============================================================
  async nachweisErzeugt({ monat, mitarbeiterId, name = null, bereich = null,
    datei = null, akteur = null } = {}) {
    const m = clean(monat);
    const id = clean(mitarbeiterId);
    if (!m) throw new Error(tt("Monat ist Pflicht"));
    if (!id) throw new Error(tt("Mitarbeiter ist Pflicht"));
    const b = clean(bereich) || null;
    const schluessel = nachweisSchluessel(m, id, b);
    try {
      await logEreignis({ domaene: "lohn", aktion: "nachweis_erzeugt",
        akteur: akteur || undefined, ref: schluessel,
        vorher: null, nachher: clean(datei) || m,
        details: { monat: m, mitarbeiterId: id, name: clean(name) || null,
          bereich: b, datei: clean(datei) || null } });
    } catch (e) { console.warn("[lohn-nachweis] Spur", e); }
    await freigabeMelde({
      an: "ma:" + id, typ: "nachweis_erzeugt", prioritaet: "info",
      id: NACHWEIS_ERZEUGT_PRAEFIX + schluessel,
      titel: "Stundenzettel bereit",
      // Retombée allemande plate (push, exports) — et les MORCEAUX à côté,
      // pour que Marek la lise en polonais et Hasan en turc (n°163). Le mois
      // reste un CHIFFRE : il ne se traduit pas, il se recopie.
      text: `Stundenzettel ${m} bereit`,
      textTeile: [{ t: "Stundenzettel" }, { v: m },
        ...(b === "buero" ? [{ v: "· Büro" }] : b === "baustelle" ? [{ v: "· Baustelle" }] : []),
        { t: "bereit" }],
      ziel: { tab: "stunden" },
    });
    return { schluessel, monat: m, mitarbeiterId: id, bereich: b };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
/* Z4 25.12 : chaque écriture d'une carte est aussi le geste de CETTE carte (storage.js, PR-dispo-c-08) : une lecture d'écran au milieu n'avance plus sa version. Les lectures du mois (kette1223/lesen.js) n'ont donc plus à attendre la file. 1 : la collision rejoue la file du dehors. */ for (const [schluessel, namen] of [[LOHN_FREIGABE_KEY, ["freigeben", "freigabeZuruecknehmen", "freigabenZuruecknehmen"]], [LOHN_KONDITIONEN_KEY, ["konditionenSetzen", "konditionenZuruecknehmen"]]]) for (const n of namen) { const roh = _lohnRepositoryRoh[n]; _lohnRepositoryRoh[n] = (a) => sSeriell(schluessel, () => roh(a), 1); }
export const lohnRepository = seriellesRepository(LOHN_KONFIG_KEY, _lohnRepositoryRoh, {
  // 17.09.2026 — domaine `lohn` (la Freigabe du salaire). Les six LECTURES
  // que toute la maison consulte (les verrous, la config) restent dehors :
  // un verrou qu'on ne peut pas LIRE arreterait tout le monde.
  wache: torWache("lohn", {
    // 30.09.2026 · E2 — `konditionen` rejoint les lectures nues : le barème
    // daté est lu par la paie, le Nachweis, l'AZK et les exports ; un barème
    // qu'on ne peut pas LIRE arrêterait tout le monde. Les deux ÉCRITURES
    // (`konditionenSetzen`, `konditionenZuruecknehmen`) restent gardées.
    ohneWache: ["dokumentSperre", "freigaben", "freigabeSperre", "klaerungSperre", "konfig", "konditionen", "ohneSatzSperre"],
  }),
});

/** 31.10.2026 · FEHLER 70 / B-02 — DER EINZEL-RÜCKWEG IN SEINER ROHEN FORM,
 *  für die Sammel-Rücknahme (`sammelfreigabe.js#sammelZuruecknehmen`), die
 *  SCHON in der Schlange dieser Datei läuft : `lohnSammelRepository` hängt an
 *  derselben `seriellesRepository(LOHN_KONFIG_KEY, …)`, und der umwickelte
 *  `lohnRepository.freigabeZuruecknehmen` würde sich auf den eigenen Abschluss
 *  einreihen und stillstehen (`storage.js:1648`, `sSeriell` kettet auf
 *  `schlangen.get(key)`). Das Recht wird dadurch nicht schwächer : die Tür
 *  prüft `lohnRolleFehler("lohn", …)` selbst, je Mann, und die
 *  `torWache("lohn")` steht an der Sammel-Tür.
 *
 *  WARUM EINE EINZELNE TÜR UND NICHT DIE ROHE KARTE ALS OBJEKT : gemessen am
 *  31.10. — `const _lohnRepositoryRoh` zu `export const` zu machen nimmt dem
 *  Gate Sweep das GANZE Repository, weil `g8-bildschirm-je-tuer.mjs:251` mit
 *  `^(?:const|let|var)` verankert ist ; die Schreib-Türen fielen von 538 auf
 *  531, und `lohnRepository.freigeben` samt sechs Geschwistern verschwand aus
 *  allen elf Kontrollen. Die Deklaration bleibt darum unverändert, und nur
 *  diese eine Tür geht nach draußen. */
export const freigabeZuruecknehmenRoh = (args) => _lohnRepositoryRoh.freigabeZuruecknehmen(args);

// ============================================================
//  Seed DÉMO — banc de recette. La configuration par défaut suffit
//  (Ausfall bezahlt OHNE Zuschläge = règle §2.7, calcul sur toutes les
//  heures zählenden). On matérialise la clé pour que l'écran Konditionen
//  montre des valeurs explicites en démo.
// ============================================================
export function seedeDemoLohn(jetztD = new Date()) {
  sSet(LOHN_KONFIG_KEY, { ...LOHN_KONFIG_DEF });
  // Bloc 27b (audit démo) : la LOHN-KLÄRUNG doit se VOIR dans la démo —
  // sans cas seedés, la section « Klärungen des Lohnbüros » (Durchführung)
  // et l'onglet Klärung restaient invisibles au banc de recette (n°89).
  // Trois cas = trois moments du circuit : question en route (visible chez
  // l'Einsatzleitung), réponse revenue, cas libéré (l'historique).
  const vor = (h) => new Date(jetztD.getTime() - h * 3600000).toISOString();
  const monat = monthKey(new Date(jetztD));
  sSet(LOHN_KLAERUNG_KEY, [
    { id: "lk-frage", name: "Sverre Morgental", monat, schicht: "Speyer Bf · Di",
      grund: "Ausfallschicht — Entscheidung bezahlt/unbezahlt offen",
      status: "Frage gesendet",
      frage: "Ausfall am Dienstag: bezahlt oder unbezahlt? Kunde hat erst vor Ort abgesagt.",
      frageTs: vor(3), antwort: null, antwortVon: null, antwortTs: null,
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(4) },
    { id: "lk-antwort", name: "Arvid Brachfeld", monat, schicht: "Karlsruhe Gbf · Mo",
      grund: "Schicht nicht bestätigt — zählt noch nicht",
      status: "Antwort erhalten",
      frage: "Fabian war laut Sakra vor Ort — Bestätigung nachtragen?",
      frageTs: vor(30),
      antwort: "Ja, war da — WhatsApp-Rückmeldung liegt vor, wird validiert.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(26),
      entscheidung: null, geklaertVon: null, geklaertTs: null,
      freigegebenVon: null, freigabeTs: null,
      von: "Lohnbüro (Demo)", createdAt: vor(31) },
    { id: "lk-frei", name: "Linus Tannreich", monat, schicht: "Homburg · Fr",
      grund: "Nachtzuschlag strittig (Schichtende 06:10)",
      status: "für Lohn freigegeben",
      frage: "Zählt der Freitag als Nachtschicht?",
      frageTs: vor(80),
      antwort: "Ja — Schicht lief bis 06:10, Nachtanteil gilt.",
      antwortVon: "Einsatzleitung (Demo)", antwortTs: vor(78),
      entscheidung: "Nachtzuschlag wird gezahlt (Schichtende nach 06:00).",
      geklaertVon: "Lohnbüro (Demo)", geklaertTs: vor(50),
      freigegebenVon: "Lohnbüro (Demo)", freigabeTs: vor(49),
      von: "Lohnbüro (Demo)", createdAt: vor(81) },
  ]);
  try {
    queryClient.invalidateQueries({ queryKey: ["lohn"] });
    queryClient.invalidateQueries({ queryKey: LOHN_KLAERUNG_QK });
  } catch { /* hors React */ }
}

// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE, AUDIT 15-M2 — « JEDE FREIGABE LÄDT DIE
//  GESAMTE VERWALTUNGS-ÜBERSICHT NEU ». La Dokument-Sperre est la SEULE
//  autorité du verrou (décision 13) : elle lit TOUJOURS frais — un document
//  retiré sur un autre appareil doit bloquer la Freigabe à l'instant
//  (K3-PRÜFER-E 6524703398 : un cache de 30 s l'ouvrait). Le gain va donc à
//  l'écran : la lecture fraîche de la porte remplace la donnée du cache
//  `["verwaltung","uebersicht"]` (W2 P12) — l'écran n'a pas à relire derrière
//  elle. Banc : __tests__/k3-lohn-monatsende-m2-m4-m6.test.js
// ============================================================
function verwaltungCacheNachfuehren(vw) {
  try { if (vw) queryClient.setQueryData(["verwaltung", "uebersicht"], vw); }
  catch { /* hors React */ }
}
