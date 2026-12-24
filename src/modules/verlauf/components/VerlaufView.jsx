// ============================================================
//  VERLAUF — LE JOURNAL DE TOUTE L'APPLICATION (n°99, 06.08.2026).
//
//  Wortlaut principal, mot à mot : « on doit avoir un verlauf dans
//  l'application pour savoir qui a fait quoi et ce verlauf est accessible
//  pr l'administrateur , le geschaffuhrung et le chef d'equipe. »
//
//  LE TROU (audit n°89/94) : chaque module ÉCRIVAIT sa trace — planning,
//  matériel, Lohn, Anträge, carburant, Unterkunft, système… — mais AUCUN
//  écran ne les montrait. Seul le domaine « ln » était lisible, depuis le
//  LN-Management. Les archives (au-delà de 500 entrées) n'étaient visibles
//  nulle part. Tout était donc écrit pour personne.
//
//  Cet écran rend le journal LISIBLE : compteurs, filtres (domaine,
//  personne, période, recherche), archives dépliables, export CSV.
//  Lecture SEULE — un journal ne se corrige pas.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { VerlaufZwillingPanel } from "../../zwillingRegler/verhalten/GedaechtnisZwilling.jsx";   /* Z1 F5b (13.12) : nachspielen, belegen, rückgängig — clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { dazu, useVerlaufFrisch } from "../frisch.js"; import KwWahl from "./KwWahl.jsx";   // MOBIL-B · P2-8
import { tt } from "../../../i18n.js";
import { verlaufListe, verlaufArchiv, gedeckteTage } from "../../../lib/verlauf.js"; import { gehaltMaskieren, lohnsatzMaskeAn } from "../lohnMaske.js"; import { archivStandNur, verlaufAkteur, verlaufListeGezielt } from "../../../lib/verlauf.js";   // OPT-02 : le COMPTE de l'archive sans lire l'archive — en SECOND import, pour laisser mot pour mot la citation de n192-die-woche-nannte-ihre-tage-nicht.test.js
import { berlinZeit, berlinDatum, DAYS, heuteIso } from "../../../lib/dates.js";
// 05.09.2026 · S69 — les bornes de calendrier d'une période nommée.
import { verlaufSpanne, mitKorrekturenDerSpanne, verlaufHeuteFelder } from "../zeitraum.js";
import { ROLLEN_WORT as DROLE_LABEL } from "../wer.js"; import { rolleWort } from "../wer.js";   // rolleWort : aussi le nom de rôle du serveur (« geschaeftsfuehrung »)
import { downloadText } from "../../../lib/files.js";
// 05.09.2026 · S69 — le jour du filtre se choisit avec le champ de date de
// la maison, comme partout ailleurs (DatumFeld, Wortlaut 04.09).
import DatumFeld from "../../../components/DatumFeld.jsx";
// §12.3 — les conséquences d'un changement, et la règle « un événement ne
// se modifie pas : une correction est une entrée de plus ».
// §12.3 : la recherche ET le texte des références vivent dans
// konsequenzen.js — l'écran n'en tient pas une seconde version, sinon il
// afficherait autre chose que ce sur quoi on cherche.
import { konsequenzen, istKorrektur,
  verlaufSuchen, bezugText } from "../../../lib/konsequenzen.js";
// 05.09.2026 · S18 — la Richtigstellung passe désormais par la PORTE du
// module (`verlauf/repository.js`) : elle y trouve son AVANT → APRÈS, ses
// deux cloches, et la garde qui fait qu'un double clic n'écrit qu'une ligne.
// L'écran ne compose plus l'entrée lui-même : il pose la question et rend
// le refus, mot pour mot.
import { verlaufRepository, richtigstellenErlaubt } from "../repository.js";
// 05.09.2026 (KONF2) · S18 — le fichier CSV : l'en-tête, l'ORDRE DU TEMPS et
// la colonne « Richtigstellung ». Sorti de l'écran pour qu'un banc puisse
// enfin le RECOMPTER, et non le lire dans le code source.
import { verlaufCsvText, verlaufCsvDateiname, teilweiseVermerk, verlaufCsvDatei } from "../csv.js"; import { heuteZahl, bereichsWahl, ohneDoppelte, zeilenSchluessel, msBisBerlinMitternacht, ohneVerdeckteInEngerSicht } from "../sicht.js";
// 06.09.2026 · DÉCISION 42 — le grand chiffre de la tuile, et le drapeau de
// la fenêtre pleine : « 500+ », jamais un nombre figé qui se lit comme un total.
import { eintraegeZahl, nullVermerk, fensterVoll } from "../zaehler.js";
// 03.09.2026 · K-1676 — le nom lisible d'une action (table + familles).
import { aktionLabel as aktionText } from "../aktionen.js";
// 06.09.2026 — QUI : le NOM devant, l'adresse dessous et en petit (ordre de
// Proprietaire, 03 h 40). Hors de l'écran, comme `csv.js` : une règle enfermée
// dans un composant qui ne montre ses lignes qu'après deux effets
// asynchrones n'a pour preuve possible que « code lu ».
import { werName, werMail } from "../wer.js"; import { bereichName, bereichIcon, bereichsAuswahl, bereichFiltern } from "../bereiche.js"; import MonatFeld from "../../../components/MonatFeld.jsx";   // N2 13.12 : champ de la maison, plus de champ natif

// Le nom lisible d'un domaine — un code inconnu se lit quand même
// (« Kaskade journal »), aucun domaine ne « disparaît » faute d'étiquette.
// 11.11.2026 · rev-verlauf V1 : les deux tables sont parties dans
// `../bereiche.js`, où un banc les appelle. Elles ne connaissaient pas
// `plan` — le domaine le PLUS écrit du journal (Einsatzplan) —, ni
// `stammdaten`, `zeitbefund`, `projekte`, `einsatzsteuerung`… : le filtre
// « Bereich » proposait alors « plan » et « stammdaten » en code brut,
// sans icône, entre « Lohn » et « Material ».
//
// Les lignes d'ici restent à leur place (les bancs de l'écran citent les
// numéros de ligne plus bas) : seul le contenu de ces deux tables a changé
// de fichier ; `dLabel` / `dIc` gardent leurs noms et leurs appels.
//
// (bereichName : l'étiquette passe par tt() comme avant ;
//  bereichIcon : « • » pour un code inconnu, comme avant.)
//
const dLabel = (d) => bereichName(d, tt);
const dIc = (d) => bereichIcon(d);
// 03.09.2026 · K-1676 — L'ACTION SE DISAIT EN ALLEMAND BRICOLÉ, HORS tt().
// L'écran écrivait `String(a).replace(/_/g," ")` : « lohnabzug bestaetigt ».
// Lisible pour un germanophone, intraduisible pour les cinq autres langues,
// puisque la chaîne ne passait par aucun dictionnaire. Le libellé vient
// désormais d'une table tenue par un BALAYAGE du dépôt (aktionen.js), et il
// passe par tt(). Un code inconnu garde le repli d'avant, mot pour mot.
const aktionLabel = (a) => aktionText(a, tt);

// 04.09.2026 — MISE EN PAGE : le journal se lit PAR JOUR.
// Un mur de 150 lignes toutes identiques ne se parcourt pas. Les entrées se
// regroupent donc sous un en-tête de jour (`.dayblk` / `.dayname`, les classes
// que la maison emploie déjà pour l'Einsatzplan) — AUCUNE entrée n'est
// retirée, aucun ordre ne change : on ne fait qu'insérer des intertitres.
// Le jour se prend en heure de BERLIN, comme l'horodatage de chaque ligne
// (`berlinZeit`) : sinon une entrée de 23 h 40 se rangerait sous un autre
// intertitre que celui qu'elle affiche.
const tagName = (dstr) => {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(dstr || ""));
  if (!m) return "";
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return isNaN(d) ? "" : tt(DAYS[(d.getDay() + 6) % 7]);
};

// ============================================================
//  TEST 3 (13.08) — DÉFAUT n°128, SECONDE MOITIÉ : L'ÉCRAN D'AUDIT NE DOIT
//  PAS TOMBER À CAUSE D'UNE SEULE ENTRÉE.
//
//  Deux entrées sur 139 portaient un OBJET dans `akteur` (`{name, rolle}`) au
//  lieu d'un nom. Elles ont suffi à casser tout l'écran Verlauf en
//  production : « Minified React error #31 — object with keys {name, rolle} ».
//  La trace universelle, rendue illisible par la trace elle-même.
//
//  L'émetteur est corrigé (App.jsx). Mais le journal est APPEND-ONLY : il
//  contiendra toujours ce que d'anciennes versions y ont écrit, et une
//  version future pourra se tromper de la même façon. **Un écran d'audit qui
//  dépend de la propreté de son historique n'est pas un écran d'audit.**
//
//  On rend donc TOUT lisible : un nom reste un nom, un objet se dit par son
//  champ le plus parlant plutôt que de faire tomber la page.
// ============================================================
const personText = (v) => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object") return String(v.name || v.email || v.akteur || v.id || JSON.stringify(v));
  return String(v);
};
/** n°129 — CE QUE L'ACTE A EMPORTÉ, nommé.
 *
 *  `details.geloescht` porte les noms des objets détruits ; `kaesten`,
 *  `bereiche` et `dateien` en disent l'ampleur. L'émetteur les range depuis
 *  toujours (`baustelleCascade.js`) — cette fonction est ce qui manquait pour
 *  les lire.
 *
 *  Comme `personText` (n°128), elle ne doit JAMAIS tomber : le journal est
 *  append-only et contiendra toujours ce que d'anciennes versions y ont écrit.
 *  Elle rend `null` plutôt que de lever, quoi qu'elle lise.
 */
/** n°192 — CE QUE LE CLIC A COUVERT, nommé.
 *
 *  Mesuré au TEST 27 : « Ganze Woche bestätigen » sur DEUX Schichten fait
 *  passer le Verlauf de 381 à **382** entrées — une seule ligne, où aucun des
 *  deux jours n'est nommé. Le Wortlaut demande l'inverse : « chaque jour est
 *  traité individuellement dans le Verlauf ».
 *
 *  L'information n'a jamais manqué. `wocheBestaetigen` range depuis toujours
 *  `details:{anzahl, schichten:[schichtKey…]}`, sous un commentaire qui dit
 *  mot pour mot « CE QUE LE CLIC A COUVERT, écrit noir sur blanc ». Personne
 *  ne la lisait — exactement comme `details.geloescht` avant le n°129, dont
 *  cette fonction-ci est la sœur.
 *
 *  Le `schichtKey` s'écrit `b<bloc>:t<jour>:p<ligne>` : on en tire le JOUR,
 *  parce qu'un humain lit « Mittwoch », pas « b2:t3:p0 ». Repli sur la clé
 *  brute si elle ne se laisse pas lire — comme `personText` et
 *  `betroffenText`, cette fonction ne doit JAMAIS tomber : le journal est
 *  append-only et contiendra toujours ce que d'anciennes versions y ont mis.
 */
function gedeckteSchichtenText(details) {
  const g = gedeckteTage(details, (i) => tt(DAYS[i]));
  if (!g) return null;
  return (
    <div className="vlf-grund">
      ✓✓ <b>{g.tage.join(" · ")}</b>
      {g.tage.length !== g.anzahl ? ` — ${g.anzahl} ${tt("Schichten")}` : ""}
    </div>
  );
}
function betroffenText(details) {
  try {
    if (!details || typeof details !== "object") return null;
    const noms = Array.isArray(details.geloescht)
      ? details.geloescht.map((x) => (typeof x === "string" ? x : personText(x))).filter(Boolean)
      : [];
    const n = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);
    const masse = [
      n(details.kaesten) && `${n(details.kaesten)} ${tt("Kasten/Kästen")}`,
      n(details.bereiche) && `${n(details.bereiche)} ${tt("Bereiche")}`,
      n(details.dateien) && `${n(details.dateien)} ${tt("Dateien")}`,
    ].filter(Boolean).join(" · ");
    if (!noms.length && !masse) return null;
    return (
      <div className="vlf-grund">
        🗑 {noms.length ? <b>{noms.join(" · ")}</b> : tt("ohne Namen")}
        {masse ? ` — ${masse}` : ""}
      </div>
    );
  } catch { return null; }
}

// ============================================================
//  05.09.2026 — LE SQUELETTE DU JOURNAL (langue de design premium, §7).
//
//  L'écran se montait sur « Wird geladen … », une phrase seule au milieu du
//  blanc : rien ne disait la FORME de ce qui allait arriver. Le journal a
//  pourtant une forme parfaitement connue — quatre compteurs, puis des
//  lignes. Trois barres de largeurs différentes valent mieux qu'une roue qui
//  tourne : l'œil sait déjà où regarder quand les données arrivent.
//
//  Le mot ne change pas — c'est toujours « Wird geladen … », rendu sous le
//  squelette. `aria-busy` le dit à ceux qui n'ont pas d'yeux ; le balayage
//  s'arrête sous `prefers-reduced-motion` (garde globale de styles.js).
// ============================================================
function VerlaufSkelett() {
  return (
    <div className="vlf-skel" aria-busy="true" aria-live="polite">
      <div className="vlf-skel-kopf">
        <div className="skel" /><div className="skel" /><div className="skel" /><div className="skel" />
      </div>
      <div className="vlf-skel-z">
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
        <div className="skel skel-z lang" />
        <div className="skel skel-z kurz" />
        <div className="skel skel-z mittel" />
      </div>
      <div className="fns">{tt("Wird geladen …")}</div>
    </div>
  );
}

// ============================================================
//  04.09.2026 — LE JOURNAL DE SON PROPRE DOMAINE (audit des écrans, §« aucun
//  écran de Verlauf pour material, kraftstoff, fuhrpark, unterkunft,
//  fahrgemeinschaft, statistiker, lohn, lnb, verwaltung, projektmanager,
//  alors que les scénarios S41-S60 leur demandent d'y relire leurs propres
//  écritures »).
//
//  `DISPO_ALLOW` ne donne la vue « verlauf » qu'à master / chefin /
//  teamleiter, et c'est VOULU pour le journal GLOBAL : il montre la paie, les
//  notes, les décisions de tout le monde. Ce que les scénarios demandent est
//  autre chose — RELIRE SES PROPRES ÉCRITURES.
//
//  `nurDomaenen` est cette porte-là, et rien d'autre :
//   · une liste de domaines : tout le reste du journal est invisible, y
//     compris dans le filtre (on ne propose pas ce qu'on ne montre pas) ;
//   · la CORRECTION (§12.3) est retirée : corriger une entrée est une
//     décision de la maison, elle reste à ceux qui voient tout le journal.
//  `null` / absent = l'écran global d'avant, au mot près.
// ============================================================
export default function VerlaufView({ toast, nurDomaenen = null }) {
  // Clé STABLE — l'effet ne se rejoue pas à chaque rendu pour un tableau neuf.
  const nurKey = Array.isArray(nurDomaenen) && nurDomaenen.length
    ? nurDomaenen.map((d) => String(d)).join(",") : "";
  const erlaubt = nurKey ? new Set(nurKey.split(",")) : null;
  const [alle, setAlle] = useState([]);
  const [archiv, setArchiv] = useState([]);  const [archivStand, setArchivStand] = useState(null);   // OPT-02 : `null` = « je ne sais pas », JAMAIS zéro (verlauf.js#archivStandNur)
  const [mitArchiv, setMitArchiv] = useState(false);  const [spaeteKorr, setSpaeteKorr] = useState([]);   // rev-verlauf V4 : les Richtigstellungen écrites HORS de la période montrée
  const [laedt, setLaedt] = useState(true);
  const [fDomaene, setFDomaene] = useState("");
  const [fAkteur, setFAkteur] = useState("");
  // 05.09.2026 · S69 — l'unité de CALENDRIER, et la période choisie dans
  // cette unité. `alle` = tout le journal, comme avant.
  const [fPeriode, setFPeriode] = useState("alle"); // alle | tag | woche | monat | jahr
  const [fTag, setFTag] = useState("");    // AAAA-MM-JJ
  const [fWoche, setFWoche] = useState(""); // AAAA-Www
  const [fMonat, setFMonat] = useState(""); // AAAA-MM
  const [fJahr, setFJahr] = useState("");   // AAAA
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(150);
  // L'instant de référence est ANCRÉ à l'ouverture de l'écran : la tuile
  // « heute » et les valeurs par défaut des champs de période ne glissent
  // donc pas d'un rendu à l'autre (et le rendu reste pur — react-hooks/purity).
  const [jetzt, setJetzt] = useState(() => 0);  const [liest, setLiest] = useState(false);  useEffect(() => { const ms = msBisBerlinMitternacht(jetzt); if (ms == null) return undefined; const t = setTimeout(() => setJetzt(Date.now()), ms); return () => clearTimeout(t); }, [jetzt]);   // P020-F12 : minuit (Berlin) passe écran ouvert → « heute » repart du nouveau jour   // mod-verlauf 11.11 : une relecture en route se DIT — sinon l'ancienne période, filtrée par la nouvelle, affichait « Keine Einträge » le temps de l'aller-retour
  // 06.09.2026 · DÉCISION 42 — la fenêtre vive est-elle PLEINE ? Le drapeau
  // se prend sur la liste BRUTE, avant le filtre de domaine : une part d'une
  // fenêtre pleine reste un plancher (`zaehler.js`).
  const [voll, setVoll] = useState(false);  const [unvollstaendig, setUnvollstaendig] = useState(false); const [takt, setTakt] = useState(0); const neuLesen = () => setTakt((n) => n + 1);   // W2 P16 : une lecture coupée ou tombée se DIT à l'écran (verlauf.js#verlaufMarkiert), pas seulement à la console

  useEffect(() => {
    let ok = true;
    (async () => { setLiest(true);
      const sp = verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr });  const [live, arch, stand, korr] = await Promise.all([verlaufListe(null, sp), mitArchiv ? verlaufArchiv(null, sp) : Promise.resolve([]), archivStandNur(), sp.von ? verlaufListeGezielt({ aktionen: ["eintrag_richtiggestellt"] }).catch(() => []) : Promise.resolve([])]);   // OPT-01 : bornée par la période montrée · OPT-02 : les ENTRÉES de l'archive ne se lisent QU'AU CLIC, son COMPTE vient du compteur
      if (!ok) return;
      const nun = Date.now();
      setJetzt(nun);
      // S69 — les champs de période s'ouvrent sur AUJOURD'HUI, sans jamais
      // écraser un choix déjà posé (l'effet se rejoue si `nurDomaenen` change).
      const hf = verlaufHeuteFelder(nun);   // AUDIT-FIX modB 08.12 (B13) : le jour de Berlin, pas celui de l'appareil
      setFTag((v) => v || hf.tag);
      setFWoche((v) => v || hf.woche);
      setFMonat((v) => v || hf.monat);
      setFJahr((v) => v || hf.jahr);
      // Le filtre est posé À LA SOURCE : ni le compteur, ni le CSV, ni la
      // recherche ne peuvent laisser fuir un domaine qu'on ne montre pas.
      const nurSet = nurKey ? new Set(nurKey.split(",")) : null;
      const nur = (l) => (nurSet ? ohneVerdeckteInEngerSicht((l || []).filter((e) => nurSet.has(String(e.domaene || "")))) : (l || []));   // VW-03 : une vue BORNÉE se tait aussi sur `stammdaten/mitarbeiter_entfernt`, qui recopie le Stundenlohn (sicht.js ⑤) — le filtre de domaine et ce silence vont ensemble, À LA SOURCE
      // n°484 : le drapeau dit « il y en a davantage derrière », donc il lit
      // AUSSI l'archive — la fenêtre se vide par paquets et n'est plus toujours
      // pleine à l'entrée près.
      setVoll(fensterVoll(live, undefined, (arch || []).length > 0));  if (stand == null || stand > 0) setVoll(true);   // OPT-02 : l'archive n'est plus CHARGÉE à l'ouverture, donc sa longueur ne dit plus si elle existe — le COMPTE le dit, et un compte inconnu penche du côté prudent (« 500+ », jamais un chiffre qui se lirait comme un total)
      setUnvollstaendig(!!(live && live.unvollstaendig) || !!(arch && arch.unvollstaendig));  setSpaeteKorr(nur(korr));  setAlle(nur(live)); setArchiv(nur(arch)); setLaedt(false); setLiest(false);  setArchivStand(nurKey && stand !== 0 ? null : stand);   // OPT-02 : `arch` est vide tant que personne n'a cliqué — et le COMPTE, lui, est su · relecture T5 : le compteur compte TOUS les domaines ; une vue bornée (Verwaltung) ne le montre pas, sauf vide
    })().catch(() => { if (ok) { setUnvollstaendig(true); setLaedt(false); setLiest(false); } });   // mod-verlauf 11.11 : une lecture TOMBÉE se dit (« unvollständig gelesen »), elle ne se déguise plus en journal vide
    return () => { ok = false; };
  }, [nurKey, mitArchiv, verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr }).von, verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr }).bis, takt]);   // OPT-01 : on se rejoue quand les BORNES changent — et PAS quand l'effet sème ses propres champs (« alle » ne porte aucune borne, donc le semis ne relit rien) · OPT-02 : et au CLIC sur l'archive, qui est le moment où ses entrées se lisent

  // §12.3 — une entrée corrigée reste lisible telle qu'elle a été écrite,
  // mais elle porte le renvoi vers sa correction. On ne réécrit rien.
  // 27.10.2026 — Inhaber-QCM : le Fixgehalt d'une personne se tait hors master / chefin / lohn (lohnMaske.js).
  const nichtGelesen = unvollstaendig && !alle.length && !archiv.length;   /* MA-1 24.12 : nicht gelesen ist nicht 0 */ useVerlaufFrisch({ liste: alle, gefallen: unvollstaendig && !alle.length, bereit: !laedt && !liest, neuLesen, mehr: (z) => setAlle((l) => dazu(l, erlaubt ? ohneVerdeckteInEngerSicht(z.filter((e) => erlaubt.has(String(e.domaene || "")))) : z)) }); const drole = (verlaufAkteur() || {}).drole || "";  const lsm = lohnsatzMaskeAn();
  const quelle = useMemo(() => mitKorrekturenDerSpanne(ohneDoppelte(mitArchiv ? [...alle, ...archiv] : alle), spaeteKorr).map((e) => gehaltMaskieren(e, drole, lsm)),   // rev-verlauf V4 : une période bornée (OPT-01) ne lit pas la correction écrite le mois suivant — la ligne d'origine perdait « später korrigiert » et offrait encore « richtigstellen »
    [alle, archiv, mitArchiv, drole, spaeteKorr, lsm]);   // n° 26 : l'interrupteur relu (5 min) refait le masque

  // §12.3 — la correction. Elle n'efface RIEN : elle ajoute une entrée qui
  // pointe l'ancienne et fige ce qu'elle disait. Réservée à ceux qui
  // peuvent déjà lire le journal (Admin / GF / Teamleiter, garde `allow`).
  const [korrFuer, setKorrFuer] = useState(null);
  const [korrGrund, setKorrGrund] = useState("");
  // 05.09.2026 · S18 — CE QUI EST JUSTE. Le panneau n'avait qu'un champ, le
  // MOTIF ; la ligne de correction n'avait donc jamais d'« après » et
  // affichait « … → — ». Le scénario demande « avant: akteur=Kevin Braun /
  // après: akteur=Nadine Roth » : il faut un endroit pour l'écrire.
  const [korrRichtig, setKorrRichtig] = useState("");
  // S18, bord (4) — « double clic → UNE seule ligne de correction ». Le
  // bouton se ferme pendant l'écriture ; la porte, elle, refuse le doublon
  // même si le clic passe deux fois (un bouton grisé n'est pas un refus).
  const [korrLaeuft, setKorrLaeuft] = useState(false);
  // 05.09.2026 (KONF2) — ET UNE `ref`, PARCE QU'UN ÉTAT REACT ARRIVE TROP
  // TARD. `setKorrLaeuft(true)` ne change rien AVANT le rendu suivant : deux
  // clics du même battement lisent la même fermeture, donc `korrLaeuft ===
  // false` tous les deux, et partent tous les deux. Une `ref` change à
  // l'instant. C'est la moitié écran de la garde ; l'autre moitié (la
  // mémoire des gestes en vol) est à la PORTE, parce qu'un écran ne garde
  // rien — mesuré au banc `agenten-konf2-S18-doppelklick-und-csv.test.js` ①.
  const korrLaeuftRef = useRef(false);
  const korrSchliessen = () => { setKorrFuer(null); setKorrGrund(""); setKorrRichtig(""); };
  // Un journal de domaine se LIT : la correction reste à ceux qui voient tout.
  const darfKorrigieren = !erlaubt && (!lsm || richtigstellenErlaubt(drole));   // F-080-1 derrière verlauf:lohnsatz_maske : AUS = l’offre de la prod (!erlaubt), AN = même règle que la porte
  const korrigieren = async (e) => {
    if (korrLaeuftRef.current) return;
    korrLaeuftRef.current = true;
    setKorrLaeuft(true);
    try {
      const r = await verlaufRepository.richtigstellen({
        original: e, grund: korrGrund, richtig: korrRichtig });
      if (!r.ok) { toast && toast(tt(r.fehler || "Fehlgeschlagen"), "err"); return; }
      korrSchliessen();
      toast && toast("✓ " + tt(r.doppelt
        ? "Diese Richtigstellung stand schon — es wurde keine zweite Zeile geschrieben."
        : "Richtigstellung eingetragen — die ursprüngliche Zeile bleibt stehen."));
      const spN = verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr });  const [frisch, korrN] = await Promise.all([verlaufListe(null, spN), spN.von ? verlaufListeGezielt({ aktionen: ["eintrag_richtiggestellt"] }).catch(() => []) : Promise.resolve([])]);  setSpaeteKorr(korrN || []);  setUnvollstaendig(!!(frisch && frisch.unvollstaendig));   // rev-verlauf V4 : relue dans la MÊME période qu'à l'ouverture (la tuile ne saute plus au journal entier), avec ses corrections
      // DÉCISION 42 — une correction est une entrée de plus : la fenêtre peut
      // atteindre son plafond ICI, sans rechargement de page. Le drapeau se
      // reprend donc avec la liste, sinon la tuile repasserait à « 500 » nu.
      setVoll(fensterVoll(frisch, undefined, archiv.length > 0));  if (archivStand == null || archivStand > 0) setVoll(true);   // OPT-02 : même raison qu'à la ligne 284 — les entrées de l'archive peuvent n'avoir jamais été lues, son COMPTE est su
      setAlle(Array.isArray(frisch) ? frisch : []); if (frisch && frisch.unvollstaendig) setUnvollstaendig(true);
    } catch (err) { toast && toast(tt(err.message || "Fehlgeschlagen"), "err"); }
    finally { korrLaeuftRef.current = false; setKorrLaeuft(false); }
  };

  // Les domaines viennent des DONNÉES — un nouveau module apparaît tout seul.
  const domaenen = useMemo(
    () => bereichsAuswahl(quelle.map((e) => e.domaene)),   // P100-05 : un Bereich = une entrée (plan et planung ensemble)
    [quelle]);

  // §12.3 — UNE SEULE RECHERCHE, celle de konsequenzen.js. L'écran tenait la
  // sienne : les deux ne trouvaient pas la même chose, et une recherche qui
  // ne trouve pas fait conclure que le fait n'existe pas.
  const gefiltert = useMemo(() => {
    // S69 — deux bornes de CALENDRIER, jamais une fenêtre glissante.
    const { von = "", bis = "" } = verlaufSpanne(fPeriode,
      { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr });
    return bereichFiltern(verlaufSuchen(quelle, { bereich: "", akteur: fAkteur.trim(),
      von, bis, text: q.trim() }), fDomaene);   // P100-05 : le Bereich filtre par code canonique (plan et planung ensemble)
  }, [quelle, fDomaene, fAkteur, fPeriode, fTag, fWoche, fMonat, fJahr, q]);

  const heute = useMemo(() => {
    // mod-verlauf 11.11 : le jour de BERLIN, comme chaque ligne ; et hors de
    // la période lue, la tuile ne sait pas — `null`, rendu « — » (sicht.js ①).
    return heuteZahl(alle, jetzt, verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr }));
  }, [alle, jetzt, fPeriode, fTag, fWoche, fMonat, fJahr]);

  // Les jours, dans l'ordre où ils arrivent — la page affichée est découpée,
  // pas triée : `gefiltert` garde l'ordre que verlaufSuchen lui a donné.
  const gruppen = useMemo(() => {
    const out = [];
    for (const e of gefiltert.slice(0, limit)) {
      const tag = berlinDatum(e.ts);
      const letzte = out[out.length - 1];
      if (letzte && letzte.tag === tag) letzte.eintraege.push(e);
      else out.push({ tag, eintraege: [e] });
    }
    return out;
  }, [gefiltert, limit]);

  // 05.09.2026 (KONF2) · S18 — L'EN-TÊTE, L'ORDRE ET LA COLONNE VIVENT
  // MAINTENANT DANS `../csv.js`. Ils vivaient ici, dans une fonction
  // qu'aucun banc ne peut appeler (la vue ne montre ses données qu'après
  // deux effets asynchrones), et la seule preuve possible était « code lu » —
  // ce que la confirmation KONF2 a refusé de compter pour vert. L'écran
  // garde toute SA mise en forme : il rend les neuf premières cellules,
  // exactement comme avant. La dixième — la marque de Richtigstellung — et
  // l'ORDRE DU TEMPS sont désormais recomptés sur le texte du fichier.
  //
  // 06.09.2026 · DÉCISION 41 — ET LE FICHIER DIT S'IL EST UN EXTRAIT. Le
  // bouton sort `gefiltert` ; `quelle` est ce que l'écran tenait avant les
  // filtres. Ces deux nombres suffisent : le fichier porte la mention en tête
  // et dans son NOM, et sans filtre il ne bouge pas d'un octet.
  const csvExport = () => {
    const vmk = teilweiseVermerk(gefiltert.length, quelle.length, tt);
    const datei = verlaufCsvDatei(verlaufCsvDateiname(heuteIso(), gefiltert.length, quelle.length),
      verlaufCsvText(gefiltert, (e) => [
        berlinZeit(e.ts), dLabel(e.domaene), aktionLabel(e.aktion),
        [werName(personText(e.akteur)), werMail(personText(e.akteur))].filter(Boolean).join(" · "), e.rolle ? tt(rolleWort(e.rolle)) : "",   // 050-F6 : le NOM comme à l'écran (wer.js), l'adresse seule suit en second
        personText(e.vorher), personText(e.nachher), personText(e.grund),
        // n°136 : la colonne « Bezug » de l'export sortait l'UUID nu, comme l'écran.
        bezugText(e),
      ], quelle.length)); downloadText(datei.name, datei.inhalt, datei.typ);   // P100-03 : csv.js#verlaufCsvDatei (BOM + text/csv) · mod-verlauf 11.11 : Excel ne lit l'UTF-8 qu'avec BOM (règle R34, brand.js#csvMitBom) — sans lui « Einträge » sortait « EintrÃ¤ge »
    // L'homme qui vient de cliquer l'apprend AVANT d'envoyer le fichier —
    // dans SA langue, elle (le fichier, lui, est une pièce d'archive).
    toast && toast("✓ " + tt("Verlauf exportiert") + (vmk ? " · " + vmk : ""));
  };

  if (laedt) return <VerlaufSkelett />;

  return (
    <div className="kf-lt vlf" data-anker="verlauf">{!nichtGelesen && <VerlaufZwillingPanel eintraege={quelle} nachspielen={setQ} />}
      <section className="sec" data-anker="verlauf.liste">
        <div className="sec-h">
          <span className="sec-n">{secIkone("🧾")}</span>
          <span className="sec-t">{tt("VERLAUF — WER HAT WAS GETAN")}</span>
          <span className="grow" />
          <span className="sec-act no-print">
            <button className="btn-ghost sm" disabled={nichtGelesen} title={nichtGelesen ? tt("Der Verlauf ist gerade nicht geladen.") : undefined} onClick={csvExport}>⬇ {tt("CSV")}</button>
          </span>
        </div>
        <div className="sec-sub">{tt("Jede Entscheidung der App steht hier: wer, wann, was — vorher und nachher, mit Grund. Nur Lesen: kein Eintrag wird überschrieben oder gelöscht — eine Richtigstellung kommt als neue Zeile dazu.")}</div>
        <div className="sec-b">
          {nichtGelesen ? <div className="hint orange" role="alert" data-anker="verlauf.nicht-gelesen">⚠ {tt("Der Verlauf ist gerade nicht geladen.")}{" "}<button type="button" className="btn-ghost sm" data-anker="verlauf.erneut" disabled={liest} title={liest ? tt("Wird geladen …") : undefined} onClick={neuLesen}>{liest ? tt("Wird geladen …") : tt("Erneut laden")}</button></div> : <div className="kpis">
            {/* DÉCISION 42 — « 500+ » quand la fenêtre vive est pleine : le
                nombre affiché est alors un plancher, pas un total. La valeur
                exacte se lit à côté (« im Archiv ») et sous « mit Archiv ». */}
            <div className="kpi"><div className="ka" /><div className="kpi-row"><div className="kv">{unvollstaendig && !alle.length ? "–" : eintraegeZahl(alle.length, voll)}</div></div><div className="kl">{tt("Einträge (aktuell)")}</div></div>
            <div className="kpi"><div className="ka" /><div className="kpi-row"><div className="kv">{heute == null ? "—" : unvollstaendig && !heute ? "–" : heute}</div></div><div className="kl">{tt("heute")}</div></div>
            <div className="kpi"><div className="ka" /><div className="kpi-row"><div className="kv">{unvollstaendig && !domaenen.length ? "–" : domaenen.length}</div></div><div className="kl">{tt("Bereiche")}</div></div>
            <div className="kpi"><div className="ka" /><div className="kpi-row"><div className="kv">{archivStand == null ? tt("unbekannt") : archivStand}</div></div><div className="kl">{tt("im Archiv")}</div></div>{/* OPT-02 : le COMPTE vient du compteur, et un compte inconnu SE DIT inconnu — jamais 0 sur une archive de sept mille entrées */}
          </div>}

          {/* Les filtres — domaine, personne, période, recherche libre.
              04.09.2026 : chaque champ porte enfin son ÉTIQUETTE (`.lbl`). Un
              menu déroulant qui dit « alle Bereiche » ne dit pas SUR QUOI il
              porte ; à côté d'un champ « Person … » et d'un champ de recherche,
              on devinait. La rangée reste UNE rangée flex qui replie — l'ordre
              du DOM ne change pas (le premier <select> est toujours celui des
              domaines, la recherche porte toujours `.vlf-such`). */}
          <div className="vlf-filter no-print">
            <label className="vlf-f grow">
              <span className="lbl">{tt("Bereich")}</span>
              <JosanWahl className="inp" data-anker="verlauf.filter-bereich" value={fDomaene} onChange={(e) => setFDomaene(e.target.value)}>
                <option value="">{tt("alle Bereiche")}</option>
                {bereichsWahl(domaenen, fDomaene).map((d) => <option key={d} value={d}>{dIc(d)} {dLabel(d)}</option>)}
              </JosanWahl>
            </label>
            <label className="vlf-f grow">
              <span className="lbl">{tt("Wer")}</span>
              <input className="inp" data-anker="verlauf.filter-person" placeholder={tt("Person …")} value={fAkteur}
                onChange={(e) => setFAkteur(e.target.value)} />
            </label>
            <label className="vlf-f grow">
              <span className="lbl">{tt("Zeitraum")}</span>
              <JosanWahl className="inp vlf-einheit" data-anker="verlauf.filter-zeitraum" value={fPeriode} onChange={(e) => setFPeriode(e.target.value)}>
                <option value="tag">{tt("Tag")}</option>
                <option value="woche">{tt("Woche (KW)")}</option>
                <option value="monat">{tt("Monat")}</option>
                <option value="jahr">{tt("Jahr")}</option>
                <option value="alle">{tt("alles")}</option>
              </JosanWahl>
            </label>
            {/* S69 — l'unité nomme UNE période du calendrier, et le champ qui
                suit dit LAQUELLE. Il n'a pas d'étiquette à lui : le sélecteur
                juste avant la porte déjà, et la barre reste à quatre `.lbl`.
                « alles » ne montre aucun champ — il n'y a rien à choisir. */}
            {fPeriode !== "alle" &&
              <div className="vlf-f vlf-wann">
                {fPeriode === "tag" &&
                  <DatumFeld value={fTag} aria-label={tt("Tag")}
                    onChange={(e) => setFTag(e.target.value)} />}
                {fPeriode === "woche" &&
                  <KwWahl value={fWoche} onChange={(e) => setFWoche(e.target.value)} />}{/* MOBIL-B (30.11.2026) · P2-8 : plus de champ semaine natif (inconnu d’iOS Safari) — année + KW, même valeur « AAAA-Www » */}
                {fPeriode === "monat" &&
                  <MonatFeld className="inp" aria-label={tt("Monat")}
                    value={fMonat} onChange={(e) => setFMonat(e.target.value)} />}
                {fPeriode === "jahr" &&
                  <input className="inp" type="number" min="2000" max="2100" step="1"
                    aria-label={tt("Jahr")} value={fJahr}
                    onChange={(e) => setFJahr(e.target.value)} />}
              </div>}
            <label className="vlf-f grow wide">
              <span className="lbl">{tt("Suche")}</span>
              <input className="inp vlf-such" data-anker="verlauf.suche" placeholder={tt("Suchen (Aktion, Grund, Bezug) …")}
                value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            {(archivStand == null || archivStand > 0) &&   /* OPT-02 : OFFERT même quand le compte est inconnu — sans quoi une archive de sept mille entrées deviendrait inatteignable sur un compteur absent */
              <button className={"btn-ghost sm" + (mitArchiv ? " on" : "")} aria-pressed={mitArchiv}
                onClick={() => setMitArchiv((v) => !v)}>
                🗄 {mitArchiv ? tt("Archiv ausblenden") : (archivStand == null ? tt("Archiv einblenden") : `${tt("Archiv einblenden")} (${archivStand})`)}
              </button>}
          </div>

          {!nichtGelesen && <div className="vlf-zahl fns">
            {/* DÉCISION 42, le MÊME nombre trois lignes plus bas. Ce compte-là
                sort de `quelle` : tant que l'archive n'est pas dépliée, sa
                source est la fenêtre vive, et une fenêtre PLEINE n'en rend
                qu'un plancher — sans filtre, la tuile dirait « 500+ » et cette
                ligne « 500 » sur le même écran. Archive dépliée, le compte est
                entier : le « + » tombe de lui-même. */}
            <b>{unvollstaendig && !gefiltert.length ? "–" : eintraegeZahl(gefiltert.length, voll && !mitArchiv)}</b> {tt("Einträge")}{nullVermerk(gefiltert.length, voll && !mitArchiv) ? ` · ${tt(nullVermerk(gefiltert.length, voll && !mitArchiv))}` : ""}{unvollstaendig ? <span className="vlf-luecke" role="status"> · ⚠ {tt("unvollständig gelesen — der Speicher hat nicht alles geliefert")}{" "}<button type="button" className="btn-ghost sm no-print" data-anker="verlauf.erneut" disabled={liest} title={liest ? tt("Wird geladen …") : undefined} onClick={neuLesen}>{liest ? tt("Wird geladen …") : tt("Erneut laden")}</button></span> : null}
            {gefiltert.length > limit
              ? <span>· {tt("angezeigt")}: <b>{limit}</b></span> : null}
          </div>}

          {/* 05.09.2026 — L'ÉTAT VIDE EST UNE FORME, pas une phrase perdue au
              milieu du blanc (langue de design premium, §7). Le mot ne bouge
              pas : c'est la surface qui dit « il n'y a rien ici ». */}
          {!gefiltert.length && !nichtGelesen &&
            <div className="empty">
              <span className="empty-ic" aria-hidden="true">🧾</span>
              {liest ? tt("Wird geladen …") : tt(unvollstaendig && !alle.length ? "Der Verlauf konnte gerade nicht gelesen werden." : "Keine Einträge für diese Auswahl.")}
            </div>}

          {/* La clé porte le RANG et non le jour : le journal est
              append-only, rien ne garantit qu'il soit parfaitement ordonné,
              et deux blocs du même jour ne doivent pas se marcher dessus.
              07.10.2026 · Wortlaut 442 : « il doit avoir partout un system
              pour scroller ». Les jours défilent dans leur corps
              (.vlf-koerper) ; le filtre et le compte restent au-dessus, hors
              du défilement. */}
          {gruppen.length > 0 &&
          <div className="vlf-koerper" data-anker="verlauf.koerper">
          {gruppen.map((g, i) => (
            <div className="dayblk" key={`${i}-${g.tag}`}>
              {/* L'intertitre du jour — discret : la classe de jour de la
                  maison, plus le nombre d'entrées à droite en `.fns`. */}
              <div className="dayname">
                {tagName(g.tag)} · {g.tag} <span className="fns">· {g.eintraege.length}</span>
              </div>
              <div className="vlf-liste">
                {g.eintraege.map((e, j) => (
                <div key={zeilenSchluessel(e, i, j)} className="vlf-e" data-anker="verlauf-zeile" data-wert={e.aktion}>
                  {/* La ligne de tête : QUAND en colonne fixe tabulaire, PUIS le
                      domaine, PUIS l'acte. L'horodatage passait à droite derrière
                      un `.grow` : sur 150 lignes, aucune colonne ne s'alignait et
                      l'œil ne pouvait pas descendre le temps.

                      06.09.2026 — `data-l` porte le NOM du fait. Sous 640 px la
                      ligne devient une carte et les deux faits qui perdent leur
                      colonne — l'heure et l'acte — disent ce qu'ils sont, avec la
                      grammaire que la maison emploie déjà pour ses tableaux.
                      Au-dessus de 640 px l'attribut ne se voit pas : la colonne
                      suffit à nommer. Les puces, elles, se nomment toutes seules. */}
                  <div className="vlf-e-h">
                    <span className="vlf-zeit w150 mono" data-l={tt("Uhrzeit")}>{berlinZeit(e.ts)}</span>
                    <span className="vlf-dom">{dIc(e.domaene)} {dLabel(e.domaene)}</span>
                    <b className="vlf-akt b grow" data-l={tt("Aktion")}>{aktionLabel(e.aktion)}</b>
                    {e.demo && <span className="wchip amber">{tt("Demo")}</span>}
                  </div>
                  {/* La seconde moitié de la structure fixe : QUI · CIBLE ·
                      AVANT → APRÈS, dans cet ordre et toujours le même. La
                      cible (`bezugText`) se lisait tout en bas de la carte,
                      dix lignes après le nom de l'homme : on ne pouvait pas
                      dire d'un coup d'œil sur QUOI il avait agi. */}
                  <div className="vlf-e-m fns">
                    <span className="kf-chip grau">👤 {personText(e.akteur)
                      ? <>
                          <span className="vlf-wer-n">{werName(personText(e.akteur))}</span>
                          {werMail(personText(e.akteur))
                            ? <span className="vlf-wer-m mono">{werMail(personText(e.akteur))}</span>
                            : null}
                        </>
                      : tt("System")}{e.rolle && personText(e.akteur) !== (rolleWort(e.rolle)) ? ` · ${tt(rolleWort(e.rolle))}` : ""}{/* AUD-E1 05.11.2026 : auteur = profil (compte sans nom, lib/verlauf.js#eintragBauen) → le profil ne se dit pas deux fois */}</span>
                    {/* n°136 : `bezugText` et non `refText` — quand `ref` ne porte
                        qu'un UUID, le sujet se lit dans `details`. Corrigé ici, à
                        la lecture, donc les 158 entrées déjà écrites en profitent. */}
                    {bezugText(e) && <div className="fns vlf-ref">{bezugText(e)}</div>}
                    {/* AVANT → APRÈS. L'enveloppe porte l'étiquette de la carte :
                        la cellule elle-même est lue mot pour mot par deux sondes
                        d'écran (`.vlf-wandel`), on ne touche pas à sa balise. */}
                    {(e.vorher != null || e.nachher != null) &&
                      <span className="vlf-e-f" data-l={tt("Änderung")}><span className="vlf-wandel">{personText(e.vorher) || "—"} <em>→</em> <b>{personText(e.nachher) || "—"}</b></span></span>}
                    {Array.isArray(e.dateien) && e.dateien.length > 0 && <span className="vlf-e-f">📎 {e.dateien.length}</span>}
                  </div>
                  {personText(e.grund) && <div className="vlf-grund">💬 {personText(e.grund)}</div>}
                  {/* ============================================================
                      13.08 · DÉFAUT n°129 — LE JOURNAL NE DISAIT PAS QUOI AVAIT
                      ÉTÉ SUPPRIMÉ.
                      Mesuré au TEST 5. La suppression d'une Baustelle — l'acte le
                      plus destructeur de l'app, « betrifft die ganze Anwendung
                      und kann nur über ein Backup wiederhergestellt werden » —
                      laissait cette ligne :
                          baustelle geloescht · 👤 master · 💬 Baustelle im
                          Einsatzplan gelöscht
                      Le nom manquait. Il était pourtant là, dans la donnée :
                          details: { geloescht: ["T5-BAU-DELETE"], kaesten: 1,
                                     bereiche: 41, dateien: 0 }
                      Troisième forme de défaut de ce projet : la donnée existe,
                      l'émetteur la range bien, personne ne l'affiche. Trois
                      suppressions donnaient trois lignes identiques — un journal
                      d'audit qui ne distingue pas ses actes n'en est pas un.
                      ============================================================ */}
                  {betroffenText(e.details)}
                  {/* n°192 — une confirmation « toute la semaine » couvre
                      plusieurs jours : ils se nomment, sinon l'entrée ne dit
                      pas ce qu'elle a signé. */}
                  {gedeckteSchichtenText(e.details)}
                  {/* §12.3 — CE QUE ÇA A ENTRAÎNÉ. « Uhrzeit geändert » ne
                      sert qu'à prouver qu'on a changé quelque chose ; la
                      suite sert à comprendre pourquoi six personnes n'ont
                      plus confirmé. */}
                  {(() => {
                    const k = konsequenzen((e.details && e.details.wirkung) || e.wirkung || {});
                    return k.punkte.length || k.betroffene.length
                      ? <div className="vlf-folgen">➜ {tt(k.langtext)}</div> : null;
                  })()}
                  {/* §12.3 — un événement ne se modifie pas : une correction
                      est une entrée de plus, et l'ancienne le dit. */}
                  {e.korrigiertDurch && (
                    <div className="vlf-korrigiert">
                      ✎ {tt("später korrigiert")}
                      {personText(e.korrigiertDurch[0].grund) ? ` — ${personText(e.korrigiertDurch[0].grund)}` : ""}
                      {personText(e.korrigiertDurch[0].akteur) ? ` (${personText(e.korrigiertDurch[0].akteur)})` : ""}
                    </div>
                  )}
                  {istKorrektur(e).korrektur && (
                    <div className="vlf-korrektur">✎ {tt("Korrektur einer früheren Eintragung")}</div>
                  )}
                  {/* §12.3 — CORRIGER, C'EST ÉCRIRE UNE ENTRÉE DE PLUS. L'ancienne
                      reste telle qu'elle a été écrite : sinon le journal ne prouve
                      plus rien, il raconte la dernière version de l'histoire. */}
                  {darfKorrigieren && !e.ueberholt && !istKorrektur(e).korrektur && (
                    <div className="vlf-korr-akt no-print">
                      {korrFuer === e.id ? (
                        <>
                          <input className="inp sm w-kurz" data-anker="teamleiter-verlauf-richtigstellen-grund"
                            placeholder={tt("Was war falsch? (Pflicht)")} aria-label={tt("Was war falsch? (Pflicht)")}
                            value={korrGrund} onChange={(ev) => setKorrGrund(ev.target.value)} />
                          {/* S18 — le second champ : CE QUI EST JUSTE. Sans lui,
                              la ligne de correction ne pouvait dire qu'un « avant »
                              et jamais un « après ». Facultatif : une correction
                              peut n'être qu'un démenti, mais quand la bonne valeur
                              est connue, elle doit pouvoir s'écrire. */}
                          <input className="inp sm w-kurz" data-anker="teamleiter-verlauf-richtigstellen-richtig"
                            placeholder={tt("Was ist richtig?")} aria-label={tt("Was ist richtig?")}
                            value={korrRichtig} onChange={(ev) => setKorrRichtig(ev.target.value)} />
                          <button className="btn-ghost sm" data-anker="teamleiter-verlauf-richtigstellen-eintragen" disabled={!korrGrund.trim() || korrLaeuft}
                            onClick={() => korrigieren(e)}>✎ {tt("Korrektur eintragen")}</button>
                          <button className="linkbtn" onClick={korrSchliessen}>{tt("Abbrechen")}</button>
                        </>
                      ) : (
                        <button className="linkbtn" data-anker="teamleiter-verlauf-richtigstellen"
                          onClick={() => { setKorrFuer(e.id); setKorrGrund(""); setKorrRichtig(""); }}>
                          ✎ {tt("Diese Eintragung richtigstellen")}</button>
                      )}
                    </div>
                  )}
                  {/* 06.09.2026 — la CIBLE a rejoint la structure fixe, deux
                      lignes plus haut (juste après QUI). Elle occupait ici la
                      dernière place de la carte : le sujet de l'acte arrivait
                      après le motif, les conséquences et les corrections. */}
                </div>
                ))}
              </div>
            </div>
          ))}

          {gefiltert.length > limit &&
            <div className="vlf-mehr no-print">
              <button className="btn-ghost sm" onClick={() => setLimit((l) => l + 150)}>
                {tt("Mehr anzeigen")} (+150)
              </button>
            </div>}
          </div>}
        </div>
      </section>
    </div>
  );
}
