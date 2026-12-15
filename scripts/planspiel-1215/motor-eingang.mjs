// Planspiel 1215 · maquette — L'ENTRÉE DU VRAI MOTEUR : les fonctions pures de l'app, telles quelles, sous UN objet (ZS_ECHT).
// Aucun calcul ici. Chaque fonction exposée est celle du fichier de l'app nommé à côté ; la colle (marquée « COLLE ») ne fait
// que choisir une source ou passer des arguments. Ce fichier n'est pas chargé par la page : scripts/planspiel-1215/motor-bauen.mjs
// l'empaquette en docs/planspiel-1215/stadt/motor-echt.gen.js (script classique, window.ZS_ECHT).
// Règles : rien sous src/ n'est modifié ; aucune paie (lohn / paie), aucune Machbarkeit, aucun engagement de service.
// Notice : docs/planspiel-1215/stadt/MOTOR-ECHT.md.

// ---- les clés (Schalter) : dans le paquet, ce module est REMPLACÉ par une table de clés (tout AUS au départ) ; mêmes noms que l'app
import { schalterAn, readFromKarte, _readFromFuerBank } from "../../src/data/backendFlag.js";

// ---- la chaîne des heures (Kette) et son Soll
import {
  GLIEDER, BEDINGUNGEN, STARTWERTE, SOLL_QUELLEN, STUNDENKETTE_SCHALTER,
  ketteRechnen, ketteSumme, sollJeGlied, sollAbleiten, historienSoll, frische, frischeText,
} from "../../src/modules/zwillingRegler/stundenKette.js";
import {
  sollJeGliederVoll, sollBewertung, profilSollAusGesamt, anteileAusHistorie, wochenZeile, messbareGlieder,
} from "../../src/modules/zwillingRegler/leitstand/kette.js";
import {
  gliederZiele, gesamtZiel, querWirkung, gliedTrend, FRIST_ARTEN, FRIST_PORTEES, fristenZeilen,
} from "../../src/modules/zwillingRegler/reglerPremium/modellVoll.js";
import {
  Q1_SCHALTER, engpassNachSoll, ketteMitSollEngpass, sollLuecken, gesamtAbgeleitet, verlustBudget,
} from "../../src/modules/zwillingRegler/q1Konzept/q1Konzept.js";

// ---- les Fristen
import {
  FRISTEN_KATALOG, F2B_FRISTEN_SCHALTER, FRISTEN_PORTEE_SCHALTER, fristenKatalog, fristenSetzen, fristenStand, fristGefunden, fristWirkt,
} from "../../src/modules/zwillingRegler/leitstand/fristenWirken.js";
import { FRISTEN_SCHALTER } from "../../src/modules/zwillingRegler/leitstand/schalter.js";

// ---- le réseau (Netz) : noyau du câblage, réseau des Abläufe, catalogue, liens proposés
import { netzBauen } from "../../src/lib/zwilling/netzBasis.js";
import {
  verdrahten, reaktion, stufeVon, STUFE, STUFE_FREIGEGEBEN, STUFE_STANDARD, SCHUTZ, WIRKUNG, QUELLE,
} from "../../src/lib/zwilling/verdrahtungKern.js";
import { netzPruefen, netzStand, ausfallWirkung, ausfuehrendeKette } from "../../src/lib/zwilling/ablaufNetz.js";
import {
  KATALOG_KETTEN, KATALOG_1204_SCHALTER, katalogQuelle, katalogSchritte, katalogKette, katalogVerknuepfungen,
} from "../../src/lib/zwilling/katalog.js";
import {
  drahtKatalog, t2Schalter, T2_STARTER, T2_SCHALTER, DRAHT_QE_SCHALTER, DRAHT_T45_SCHALTER,
} from "../../src/lib/zwilling/drahtVorschlaege.js";
import { t15Schalter, drahtKatalogT15 } from "../../src/lib/zwilling/drahtT15.js";
import { t15bisSchalter, drahtKatalogT15bis } from "../../src/lib/zwilling/drahtT15bis.js";
import { lnOffenbachSchalter, drahtKatalogLnOffenbach } from "../../src/lib/zwilling/drahtLnOffenbach1208.js";
import { nkVerwSchalter, drahtKatalogNkVerw } from "../../src/lib/zwilling/drahtNkVerw1214.js";
import { resPsaSchalter, drahtKatalogResPsa } from "../../src/lib/zwilling/drahtResPsa1214.js";
import { simNetz } from "../../src/modules/tagesbericht/wasWaere.js";
import KERN from "../../src/lib/zwilling/netzKern.gen.json";                    // l'instantané de signalRegister() (46 signaux, 8 démarreurs)
import MODELLE_2811 from "../../src/lib/zwilling/katalogModelle.gen.json";       // les modèles d'Ablauf du 28.11
import MODELLE_1204 from "../../src/lib/zwilling/katalogModelle-1204.gen.json";  // les modèles d'Ablauf du 04.12

// ---- la Selbstständigkeit (côté client) et le lecteur commun de l'autopilote
import { SELBST_STUFEN, SELBST_BEREICHE, SELBST_TEXT, selbstAn, vorschauSatz } from "../../src/modules/zwillingRegler/selbst/selbst.js";
import {
  AUTOPILOT_SCHALTER, AUTOPILOT_DOMAENEN, AUTOPILOT_REGEL, autopilotDomaeneSchalter, autopilotAn, autopilotStufenSetzen, autopilotStufe, autopilotDarf,
} from "../../src/lib/autopilot/autopilot.js";

// ---- la Vertretung proposée
import { vorschlagFuer, offeneVorschlaege } from "../../src/modules/zwillingRegler/vertretungVorschlag.js";

// ---- la boucle de réglage (Hebel starten → wirkt / wirkt nicht)
import {
  schleifeSchritt, schleifeStarten, besterHebel, gliedHebel, GLIED_VIEW, MESS_ABSTAND_MS,
} from "../../src/modules/zwillingRegler/q1Konzept/regelschleife.js";

// ---- LE CALENDRIER DES JOURS OUVRÉS. Sans l'option --mit-feiertagskalender, motor-bauen.mjs remplace ce bloc par
//      « const KALENDER = null; » : la simulation datée n'est alors pas dans le paquet (voir MOTOR-ECHT.md, « Ce qui manque »).
/* ZS:KALENDER:ANFANG */
import { simuliereSignal, istWerktag } from "../../src/lib/zwilling/ablaufNetz.js";
import { werktagePlus } from "../../src/modules/tagesbericht/ablauf.js";
const KALENDER = { simuliereSignal, istWerktag, werktagePlus };
/* ZS:KALENDER:ENDE */

// ------------------------------------------------------------------------------------------------------------------
//  COLLE (triviale) : choisir une source, passer des arguments. Aucun chiffre n'est calculé ici.
// ------------------------------------------------------------------------------------------------------------------
/** Une clé de la table : true → « an » ; false / null → retirée (AUS) ; un texte → ce texte. Rend la table. */
function schalterSetzen(name, an) {
  const k = { ...readFromKarte() };
  if (an === true) k[String(name)] = "an";
  else if (typeof an === "string" && an) k[String(name)] = an;
  else delete k[String(name)];
  _readFromFuerBank(k);
  return { ...readFromKarte() };
}

/** Les modèles et les fonctions de l'instantané que lit katalog.js (clé zwilling:katalog_1204 : AUS = 28.11, AN = 04.12). */
const modelleStand = () => (katalogQuelle() === "1204" ? MODELLE_1204 : MODELLE_2811);

/** Les liens proposés, composés depuis la table des clés EXACTEMENT comme la fonction edge netz-vorschlaege (index.ts, lignes 68–74 et 100). */
function draehte() {
  const karte = readFromKarte();
  const qeAn = karte[DRAHT_QE_SCHALTER] === "an";
  const t2 = t2Schalter(karte);
  const t45 = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, karte[k] === "an"]));
  const lnOffenbach = lnOffenbachSchalter(karte); const resPsa = resPsaSchalter(karte);
  const t15bis = t15bisSchalter(karte);
  const t15 = t15Schalter(karte);
  return drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(drahtKatalogT15bis(drahtKatalogT15(drahtKatalog(qeAn, t2, t45), t15), t15bis), lnOffenbach), nkVerwSchalter(karte)), resPsa);
}

/** Les règles signal → fonction → Aufgabe : la ligne de signalRegister.js#netzSignalRegeln, appliquée à l'instantané (seuls les signaux routés, jamais la paie). */
const signalRegeln = () => KERN.register.filter((s) => s.funktion_id).map((s) => ({ typ: s.typ, funktion_id: s.funktion_id, aufgabe: s.aufgabe, quelle: s.familie }));

/** Le réseau lisible hors ligne. `aufgaben` (table du serveur) reste null = « nicht gelesen » tant que l'appelant ne la passe pas.
 *  Les liens viennent du câblage par la fonction de l'app wasWaere.js#simNetz, plus ceux du catalogue (Ablauf → chaîne). */
function netzOffline({ stichtag = null, aufgaben = null, unter = false, ketteStart = false, quellen = null } = {}) {
  const st = modelleStand();
  return netzBauen({
    funktionen: st.funktionen, aufgaben, ablaeufe: st.modelle, signalRegeln: signalRegeln(), ketten: Object.values(KATALOG_KETTEN),
    verknuepfungen: [...simNetz(st.modelle, draehte(), { unter, ketteStart }).verknuepfungen, ...katalogVerknuepfungen()],
    ...(quellen && typeof quellen === "object" ? quellen : {}),
  }, { stichtag });
}

/** Le câblage du jour, comme le banc netz-t2-starter-1204 : modèles et fonctions de l'instantané, registre de l'instantané. */
function verdrahtenOffline({ stichtag = null, aufgaben = null, funktionen = null, ablaeufe = null, draehte: d = null } = {}) {
  const st = modelleStand();
  return verdrahten({ funktionen: funktionen || st.funktionen, aufgaben, ablaeufe: ablaeufe || st.modelle, draehte: d || draehte(), stichtag, register: KERN.register });
}

// ------------------------------------------------------------------------------------------------------------------
//  L'OBJET UNIQUE
// ------------------------------------------------------------------------------------------------------------------
const ZS_ECHT = {
  schalter: {
    setzen: schalterSetzen,
    an: (name) => schalterAn(name),
    alle: () => ({ ...readFromKarte() }),
    NAMEN: {
      kette: STUNDENKETTE_SCHALTER, q1: Q1_SCHALTER, fristenWirken: FRISTEN_SCHALTER, fristenPortee: FRISTEN_PORTEE_SCHALTER, fristenF2b: F2B_FRISTEN_SCHALTER,
      katalog1204: KATALOG_1204_SCHALTER, drahtQe: DRAHT_QE_SCHALTER, starter: T2_SCHALTER, autopilot: AUTOPILOT_SCHALTER,
    },
  },
  kette: {
    GLIEDER, BEDINGUNGEN, STARTWERTE, SOLL_QUELLEN,
    summe: ketteSumme, rechnen: ketteRechnen,
    sollJeGlied, sollAbleiten, historienSoll, sollBewertung, sollJeGliederVoll,
    wochenZeile, anteileAusHistorie, messbareGlieder,
    gliederZiele, gesamtZiel, querWirkung, gliedTrend,
    profilGewichte: profilSollAusGesamt,
    engpassNachSoll, mitSollEngpass: ketteMitSollEngpass, sollLuecken, gesamtAbgeleitet, verlustBudget,
    frische, frischeText,
  },
  fristen: {
    ARTEN: FRIST_ARTEN, PORTEES: FRIST_PORTEES, KATALOG_HIER: FRISTEN_KATALOG,
    katalog: fristenKatalog, zeilen: fristenZeilen,
    setzen: fristenSetzen, stand: fristenStand, gefunden: fristGefunden, wirkt: fristWirkt,
  },
  netz: {
    STUFE, STUFE_FREIGEGEBEN, STUFE_STANDARD, SCHUTZ, WIRKUNG, QUELLE,
    bauen: netzOffline, pruefen: netzPruefen, stand: netzStand,
    verdrahten: verdrahtenOffline, reaktion, stufeVon,
    ausfallWirkung, ausfuehrendeKette,
    signalRegister: () => KERN.register, starter: () => T2_STARTER,
    draehte, katalogQuelle, katalogSchritte, katalogKette,
    modelle: () => modelleStand().modelle, funktionen: () => modelleStand().funktionen,
    simNetz: ({ unter = false, ketteStart = false } = {}) => simNetz(modelleStand().modelle, draehte(), { unter, ketteStart }),
    ...(KALENDER || {}),
  },
  selbst: {
    STUFEN: SELBST_STUFEN, BEREICHE: SELBST_BEREICHE, TEXT: SELBST_TEXT, an: selbstAn, vorschauSatz,
    DOMAENEN: AUTOPILOT_DOMAENEN, REGEL: AUTOPILOT_REGEL, domaeneSchalter: autopilotDomaeneSchalter,
    domaeneAn: autopilotAn, stufenSetzen: autopilotStufenSetzen, stufe: autopilotStufe, darf: autopilotDarf,
  },
  vertretung: { vorschlag: vorschlagFuer, offene: offeneVorschlaege },
  regelschleife: { schritt: schleifeSchritt, starten: schleifeStarten, besterHebel, gliedHebel, GLIED_VIEW, MESS_ABSTAND_MS },
  version: { stand: "@ZS_STAND@", kalender: KALENDER !== null, quellen: "@ZS_QUELLEN@" },
};

if (typeof window !== "undefined") window.ZS_ECHT = ZS_ECHT;
