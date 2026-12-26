/* eslint-disable react-hooks/set-state-in-effect -- draft defaults and route results intentionally synchronize external data */
// ============================================================
//  KraftstoffAnfrage — Stepper 5 étapes du Mitarbeiter (P3,
//  cahier §1, PLAN-V2 §4.4). Mobile-first, brouillon persistant
//  (localStorage), estimation km/€ INDICATIVE à l'étape ⑤ :
//  « Vorschlag — wird von der Disposition geprüft » ; hors-ligne
//  l'Anfrage part sans km (« Berechnung folgt »).
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { bezug } from "../../gemeinsam/barrierefrei.js"; import { useEffect, useMemo, useRef, useState } from "react"; import FahrtenWahl from "./FahrtenWahl.jsx"; // cs4n
import { tt } from "../../../i18n.js"; import { KraftstoffPlanHinweis } from "../../zwillingRegler/verhalten/KraftstoffZwilling.jsx";   /* Z1 F5b (13.12) : le montant du trajet planifié, sur SA demande — clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { euro, clean, uid } from "../../../lib/format.js"; import { gesteHoechstens } from "../../../lib/storage.js";
import { DAYS, dateLabel, isoDay } from "../../../lib/dates.js";
import { dateienVorbereiten, ablehnungText, dateienAnhaengen, auswahlLauf, dateienAblegen, VORBEREITUNG_TEXT, ANFRAGE_BELEG_HINWEIS, ANFRAGE_DOK_OHNE_NETZ_TEXT, BELEG_WARTET_TEXT } from "../belegAuswahl.js";   // HOTFIX TANKBELEG 07.12 (H1/H2/H4)
import { stufeFehler } from "../stufeFehler.js";
import { treffpunktVorschlag, zielBeiSchichtwahl, treffpunktAdresse, treffpunktZiel, ZIEL_QUELLE,
  treffpunktOrt, treffpunktZielAufloesen, zielNachAufloesung, zielBehaltenVorschlag } from "../treffpunkt.js";
import { treffpunktRoute } from "../../../lib/treffpunkt.js";
import { kurzLinkPunkt } from "../../../lib/kartenlink.js";
import { ersteOffeneStufe, verbrauchFuer, routenPunkte, umwegGueltig, fahrtenBis, tageDerSchicht, wegeSumme, betragFuerFahrten, anfrageFuerSchicht } from "../logic.js"; import { korrekturAn, schichtBelegtDurch, entwurfAusAnfrage, SCHICHT_BELEGT_TEXT } from "../anfrageKorrektur.js"; // HOTFIX TANK 13.11 : (B) une Schicht offen/genehmigt ne se redemande pas, (C) corriger sa demande offen — derrière kraftstoff:anfrage_korrektur, AUS = aujourd'hui
// Bloc 17 : validation d'adresse réelle (Nominatim/OSM, Allemagne).
import { adressePruefen, adresseBlockiert, adresseAusText, adresseAusPunkt, adressenGefunden } from "../../../lib/geo.js";
// ORDRE DE PROPRIETAIRE (23.10, §0 bis) : « le systeme doit etre capable de tirer
// l adresse de ce qui est ecrit ». AUCUNE AUTORITE NEUVE — la proposition
// (recherche a la sortie du champ/Entrée, jamais à chaque frappe ; le
// remplacement n'est qu'un geste) est déjà construite et déjà testée par
// AdressenErfassen.jsx (einsatzsteuerung) ; on la COMPOSE, pas on la refait.
import { AdressVorschlag } from "../../einsatzsteuerung/components/AdressenErfassen.jsx";
import { schaetzeRoute } from "../km.js";
import { adressPruefer, zielUebernehmen } from "../adressPruefung.js"; import { tankAdressenAn, bekannteAdressen, hausHeute, passende, PAUSE_MS } from "../adressVorschlaege1224.js";   // HOTFIX TANK 07.12 : adresse de la Baustelle
import { useKraftstoff, useFahrzeuge, useMeineSchichten, VERBRAUCH_REGELN_QK } from "../hooks.js";
// ORDRE DE PROPRIETAIRE (24.10) — la Weg-Toleranz du Vorschlag : une RÈGLE lue au
// repository (même clé de cache que le Leitstand, aucune seconde autorité),
// appliquée par le fabricant unique (logic.js#betragVorschlag), jamais en dur.
import { useQuery } from "@tanstack/react-query";
import { kraftstoffRepository } from "../repository.js";
import { wegToleranzWert, wegToleranzHinweis } from "../wegToleranz.js";
// REVUE DU 24.10 (relève KW44) : la PORTE du Vorschlag — un montant ne naît
// qu'avec sa règle lue (vorschlagRegel.js), jamais avant.
import { vorschlagMitRegel } from "../vorschlagRegel.js";
import { useVerbrauchEinstellungen } from "../../fuhrpark/hooks.js";
// DÉCISION n°11 DE PROPRIETAIRE (05.09.2026) — l'étape ④ ne se contente plus
// d'avertir : elle REFUSE un véhicule sans TÜV valable, du même mot et avec
// la même date que la porte du dépôt (`kraftstoff/repository.js#tuevTor`).
import { tuevAnfrageSperre, tuevAnfrageSperrText } from "../../fuhrpark/logic.js"; import { startVorschlag } from "../startVorschlag.js"; import { startAbweichungAn, startWeichtAb, startAbweichungFuerAnfrage, START_ABWEICHUNG_ARTEN } from "../startAbweichung.js"; import { netzGesperrt } from "../../../lib/demoWeltNetz.js"; import { karteHolen, karteRuht } from "../../../lib/kartenRuhe1224.js"; // V-12 / V-13
// Clause 419 ② et ③ (07.10.2026) : la Schicht du jour proposee, le Mitarbeiter
// confirme ; hors planning, une liste fermee de motifs, « Sonstiges » avec un mot.
import { FAHRT_MOTIVE, motivInfo, motivDerAnfrage, schichtDesTages } from "../verbrauchSchaetzung.js";
import { heuteIso } from "../../../lib/dates.js";
import { bestaetigungsZiel, nichtBestaetigtText } from "../bestaetigungsZiel.js"; import { gewaehlteSchichtFehler, zeitraumBasis } from "../schichtWahl.js";   // HOTFIX 07.12 (étape ①)
import { kmOffenText } from "../kmOffen.js";
import { anfrageQuittung } from "../offlineWartend.js"; import { belegLegen, belegErledigt, belegSollWarten, belegWartenLassen, ANFRAGE_BLEIBT_TEXT } from "../belegAusgang.js"; import { fuelreqWartet } from "../offlineVorbehalt.js"; import { mitVorbehalt } from "../offlineVorbehalt.js";   // n°189 (AUS)
import { istOffline } from "../freigabeQuittung.js";
import { IC } from "../../ma-design/icons.jsx"; import { kfDesignAn, kfDesignAttr } from "../kfDesign1211.js"; import "../kf-design-1211.css";   // HOTFIX 11.12 kraftstoff:design_1211 (AUS : aucun attribut, rien ne change)
// Icône de la palette (jeu IC de ma-design), taille --mx-ic-m, écart --sp-1 — plus d'emoji (charte premium R4).
const KfIc = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: "var(--mx-ic-m, 1.125em)", height: "var(--mx-ic-m, 1.125em)", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", flex: "none", verticalAlign: "middle", marginRight: "var(--sp-1)" }} dangerouslySetInnerHTML={{ __html: IC[n] || "" }} />;

// L etape ① juge aussi le motif (lot H2) : la porte vit dans ../stufeFehler.js.
const SCHRITTE = ["Schicht", "Start", "Umwege", "Fahrzeug", "Senden"];

/** BUGS-947 S146-1 — retirer le detour `weg` et DECALER les verdicts d adresse
 *  ranges sous « umweg<index> », pour qu aucun verdict ne change d adresse. */
function umwegStatusOhne(status, weg) {
  const raus = {};
  for (const [k, v] of Object.entries(status || {})) {
    const m = /^umweg(\d+)$/.exec(k);
    if (!m) { raus[k] = v; continue; }
    const i = +m[1];
    if (i === weg) continue;                 // son verdict part avec lui
    raus["umweg" + (i > weg ? i - 1 : i)] = v;
  }
  return raus;
}

const LEERER_ENTWURF = {
  besonderheit: false, besonderheitGrund: "", motiv: null, schichtId: null, schichtInfo: null,
  startAdresse: "", zielAdresse: "", umwege: [],
  // r363.8 (01.11.) : woher die Ziel-Adresse kommt — treffpunkt | baustelle | manuell.
  zielQuelle: null,
  // Folge-Delta B : die Eingabe des MA ist beim letzten Schichtwechsel geblieben.
  zielBehalten: false,
  fahrzeugTyp: "auto", fahrzeugId: null, hinRueck: true, privatFahrzeug: "",
  // Wortlaut 19.07 : « ma demande est pour combien de Baustellen ». Le MA peut
  // indiquer que cette fahrt/Tankfüllung a servi à PLUSIEURS chantiers.
  baustellen: [],
  // ============================================================
  //  05.09.2026 · S50 (bords ①, ② et ④) — LA CLEF DE LA PORTE D'IDEMPOTENCE.
  //
  //  Le magasin sait DÉJÀ refuser un doublon : `repository.js` l.359-362,
  //  « Idempotence (rejeu outbox/offline) : même clientRequestId → rien de
  //  ré-appliqué ». Mais la façade frappait une clef NEUVE à chaque appel
  //  (l.1906, `{ clientRequestId: uid(), ...anfrage }`) et le Stepper ne lui
  //  en donnait aucune : la porte existait, personne n'y présentait jamais
  //  deux fois la même clef. Un second envoi de la MÊME demande — le pouce
  //  qui glisse à 5 h, le réseau qui revient, un F5 en plein Stepper —
  //  entrait donc comme une demande neuve, et le chantier voyait deux KA-*
  //  pour un plein. Le garde-fou d'écran (`disabled={busy}`) ne vaut que
  //  tant que l'écran vit ; la clef, elle, vit dans le brouillon — donc dans
  //  localStorage, donc elle survit au rechargement. Elle ne change qu'une
  //  fois la demande vraiment partie.
  // ============================================================
  clientRequestId: null,
  // BUGS-947 S145-3 : la marque « le refus TUEV de ce vehicule a ete
  // journalise », qui doit survivre a un remontage et a un F5.
  tuevGemeldet: null,
};

import { entwurfKey } from "../anfrageEntwurf.js";

/** Un brouillon porte toujours sa clef — neuve s'il n'en avait pas encore. */
const mitClientRequestId = (e) => (e.clientRequestId ? e : { ...e, clientRequestId: uid() });

function ladeEntwurf(maId) {
  try {
    const raw = localStorage.getItem(entwurfKey(maId));
    if (raw) return mitClientRequestId({ ...LEERER_ENTWURF, ...JSON.parse(raw) });
  } catch { /* localStorage indisponible */ }
  return mitClientRequestId({ ...LEERER_ENTWURF });
}

// RELECTURE C (23.10) : EXTRAIT en feuille nommée, testable sans monter
// tout le Stepper (renderToStaticMarkup) — avant, seule la décision pure
// (treffpunktVorschlag) était testée ; le bouton, son ancre et tt()
// pouvaient disparaître sans qu'aucun banc ne le voie.
export function TreffpunktUebernehmenKnopf({ vorschlag, onUebernehmen }) {
  if (!vorschlag) return null;
  return (
    <button type="button" className="linkbtn mt" data-anker="kraftstoff.treffpunkt-uebernehmen"
      onClick={() => onUebernehmen(vorschlag.adresse)}>
      <KfIc n="back" />{tt("Treffpunkt der Baustelle übernehmen")}
    </button>
  );
}

// r363.8 (Inhaber 01.11.) : die Ziel-Adresse kommt aus dem Wochenplan — das
// Feld SAGT es (und bleibt aenderbar). Ist der Treffpunkt der Schicht keine
// Adresse (z. B. « 07:00 »), wird er nicht eingesetzt, aber genannt.
export function ZielQuelleMarke({ quelle, tpRoh = "", lauf = null }) {
  if (quelle === ZIEL_QUELLE.treffpunkt)
    return (
      <div className="hint" data-anker="kraftstoff.ziel-aus-treffpunkt">
        <KfIc n="pin" /><b>{tt("aus dem Wochenplan (Treffpunkt)")}</b> — {tt("du kannst die Adresse jederzeit ändern.")}
      </div>);
  if (quelle === ZIEL_QUELLE.manuell) return null;
  // Zusatz 01.11. : Karten-Link/Koordinate — die Adresse wird gesucht, oder
  // es hat nicht geklappt : dann heutiges Ziel, ein Hinweis und der Link.
  if (lauf && lauf.status === "laedt")
    return <div className="hint" data-anker="kraftstoff.treffpunkt-wird-aufgeloest">⏳ {tt("Adresse zum Treffpunkt-Link wird gesucht …")}</div>;
  if (lauf && lauf.status === "fehler")
    return (
      <div className="hint" data-anker="kraftstoff.treffpunkt-link-fehler">
        {tt("Treffpunkt-Link konnte nicht in eine Adresse umgewandelt werden")}
        {lauf.url && <div><a className="linkbtn" href={lauf.url} target="_blank" rel="noopener noreferrer"
          data-anker="kraftstoff.treffpunkt-link-oeffnen"><KfIc n="route" />{tt("Link öffnen")}</a></div>}
      </div>);
  const r = treffpunktAdresse(tpRoh);
  if (!r || treffpunktZiel(tpRoh)) return null;
  const text = clean(String(tpRoh).replace(/https?:\/\/\S+/gi, "")) || tt("Kartenlink");
  return (
    <div className="hint" data-anker="kraftstoff.treffpunkt-keine-adresse">
      {tt("Treffpunkt im Wochenplan")}: „{text}“ — {tt("keine Adresse erkannt, Ziel bleibt die Baustelle.")}
    </div>);
}

// Folge-Delta B (Koordinator 01.11., ENTSCHIEDEN : Hinweis statt Rueckfrage) :
// die eigene Eingabe des MA blieb beim Schichtwechsel stehen. Das Ecran sagt
// es und bietet die Adresse der neuen Schicht an — ueberschrieben wird nichts.
export function ZielBehaltenHinweis({ entwurf, schicht, onUebernehmen }) {
  const v = zielBehaltenVorschlag(entwurf, schicht);
  if (!v) return null;
  return (
    <div className="hint" data-anker="kraftstoff.ziel-aus-eingabe">
      <KfIc n="pen" />{tt("Ziel stammt aus deiner Eingabe, nicht aus der neuen Schicht.")}
      <div>
        <button type="button" className="linkbtn" data-anker="kraftstoff.ziel-schicht-uebernehmen"
          style={{ textAlign: "left" }} onClick={() => onUebernehmen(v)}>
          <KfIc n="back" />{v.zielQuelle === ZIEL_QUELLE.treffpunkt ? tt("Treffpunkt der Schicht übernehmen")
            : tt("Adresse der Baustelle übernehmen")}: {v.zielAdresse}
        </button>
      </div>
    </div>);
}

export default function KraftstoffAnfrage({ me, name, sd, toast, onFertig, onZurBestaetigung, korrektur = null,
  adresseSuchen = adresseAusText,
  treffpunktAufloesen = (tp) => treffpunktZielAufloesen(tp, { adresseAusPunkt, kurzLinkPunkt }) }) {
  const maId = me && me.id;
  const korrekturRuf = korrektur ? `${korrektur.id}-k${((korrektur.korrektur && +korrektur.korrektur.anzahl) || 0) + 1}` : null; const [entwurf, setEntwurf] = useState(() => (korrektur ? { ...LEERER_ENTWURF, ...entwurfAusAnfrage(korrektur), clientRequestId: korrekturRuf } : ladeEntwurf(maId)));   // HOTFIX TANK (C) : la demande à corriger remplit l'assistant, sans toucher au brouillon   // HOTFIX TANK (C) : une correction a SA clef (`<id>-k<n>`), ses pièces neuves ne recouvrent jamais celles de la demande
  const [schritt, setSchritt] = useState(() => (korrektur ? 2 : Math.min(4, ersteOffeneStufe(ladeEntwurf(maId)))));
  // ============================================================
  //  BUGS-947 S146-2 — LE BROUILLON ECRIT SOUS LA CLEF « ? ».
  //
  //  Le brouillon est lu UNE SEULE FOIS, dans l initialisateur, et l effet de
  //  sauvegarde depend de `maId`. Si `me` n est pas encore la au premier
  //  rendu, la clef est `…entwurf:?` : l ecran lit le brouillon de personne,
  //  et des que le vrai `maId` arrive, l effet ECRIT ce brouillon vide sous la
  //  clef de l homme — son brouillon est efface par un brouillon qui n a
  //  jamais ete le sien.
  //
  //  La lecture suit donc l identite. C est l ajustement d etat au rendu que
  //  React prevoit pour un etat derive d une prop : pas un effet, qui rendrait
  //  une fois pour rien AVANT d ecraser, et que la maison interdit par
  //  `react-hooks/set-state-in-effect`.
  // ============================================================
  const [fuerMaId, setFuerMaId] = useState(maId || "");
  if ((maId || "") !== fuerMaId) {
    const frisch = ladeEntwurf(maId);
    setFuerMaId(maId || "");
    setEntwurf(frisch);
    setSchritt(Math.min(4, ersteOffeneStufe(frisch)));
  }
  const [fehler, setFehler] = useState(""); const [abgelehnt, setAbgelehnt] = useState(null); // BA-05 : la Schicht refusée faute de confirmation
  const [busy, setBusy] = useState(false);
  const [route, setRoute] = useState(null);       // { kmEinfach, umwege, kmGesamt } | null
  const [routeLaedt, setRouteLaedt] = useState(false);
  // ============================================================
  //  14.08 · DÉFAUT n°139 — UNE SEULE PIÈCE JOINTE PAR ANFRAGE.
  //
  //  Mesuré au TEST 34 : le premier PDF s'attache, puis le bouton
  //  « 📎 Dokument anhängen » DISPARAÎT — remplacé par le nom du fichier. On
  //  ne peut pas en ajouter un second sans supprimer le premier. Le test
  //  demande PDF 1 + PDF 2 + PDF 3 dans une même Anfrage, et le TEST 35
  //  confirme le besoin métier : « plusieurs tickets dans un PDF ; plusieurs
  //  PDF ; PDF multipage ; Multitank ».
  //
  //  Le module savait DÉJÀ le faire — mais de l'autre côté. `belegEinreichen`
  //  porte depuis longtemps « dateiId reste le premier (compat), dateien porte
  //  la liste complète », et deux écrans lisent ce patron
  //  (`LeitstandBelege:81`, `MeineAnfragen:256`). Seule l'Anfrage était restée
  //  au singulier : un plein en deux tickets, ou un ticket + une facture, ne
  //  passaient pas.
  //
  //  On aligne l'Anfrage sur le Beleg, avec la MÊME compatibilité : `dateiId`
  //  garde le premier fichier pour tout ce qui le lit déjà, `dateiIds` porte
  //  la liste. Aucune Anfrage déjà envoyée ne change de forme.
  // ============================================================
  const [dateien, setDateien] = useState([]);     // [{ name, type, data }]
  const dateiRef = useRef();
  // HOTFIX TANKBELEG 07.12 (H1) : combien de sélections se préparent encore ; le numéro du brouillon.
  const [vorbereitung, setVorbereitung] = useState(0);
  const lauf = useRef(null); if (lauf.current == null) lauf.current = auswahlLauf();
  // Bloc 17 : adresses RÉELLES — statut par champ (start/ziel/umweg-i) +
  // autocomplétion (datalist photon, deutsch). L'incorrect BLOQUE l'envoi.
  const [adressStatus, setAdressStatus] = useState({});
  const [vorschlaege, setVorschlaege] = useState([]);
  // La proposition postale tirée du texte (Nominatim/Photon) part SEULEMENT
  // à la sortie du champ ou sur Entrée — le signal change alors, jamais à
  // chaque frappe (cadence Nominatim, geoPause).
  // RELECTURE (23.10) : « Ziel-Adresse » apparaît à DEUX endroits du
  // formulaire (Besonderheit à l'étape 1, Schicht à l'étape 2) — un seul
  // champ logique, mais deux montages DIFFÉRENTS de <AdressVorschlag>. Un
  // signal partagé par NOM de champ ferait hériter au second montage la
  // valeur déjà non-nulle laissée par le premier, et JOSAN chercherait au
  // montage — exactement ce qui est interdit. Même carte que `verlassen`
  // dans AdressenErfassen.jsx : une clé par EMPLACEMENT de montage, jamais
  // par nom de champ seul.
  const [adrSuchSignal, setAdrSuchSignal] = useState({});
  const adrAbgeschlossen = (sitz) => (e) => {
    if (e && e.type === "keydown" && e.key !== "Enter") return;
    setAdrSuchSignal((s) => ({ ...s, [sitz]: (s[sitz] || 0) + 1 }));
  };
  const sucheTimer = useRef(), sucheNr = useRef(0);
  const adresseTippen = (txt) => {
    clearTimeout(sucheTimer.current); const nr = ++sucheNr.current, zuerst = tankAdressenAn(), da = zuerst ? passende(bekannte(), txt) : []; if (zuerst) setVorschlaege(da);
    if (clean(txt).length < 4 || da.length) return;   // une adresse connue correspond : rien ne part au dehors
    sucheTimer.current = setTimeout(async () => {
      try {
        if (netzGesperrt()) return; // V-13 : aucun appel extérieur en démo ni au banc (comme geo.js)
        if (karteRuht("photon")) return; const r = await karteHolen("https://photon.komoot.io/api/?limit=5&lang=de&q=" + encodeURIComponent(txt));
        const j = await r.json(); if (zuerst && nr !== sucheNr.current) return;   // une réponse en retard n'efface pas la frappe d'après
        // n°140 (même famille que geo.js) : Photon ne connaît pas de frontière.
        // Sans ce filtre, taper « Bahnhofstr » proposait des rues suisses et
        // autrichiennes — et proposer une adresse qu'on refusera ensuite à
        // l'envoi est une impasse qu'on tend soi-même à l'utilisateur.
        setVorschlaege([...new Set((j.features || [])
          .filter((f) => String(((f.properties || {}).countrycode) || "").toUpperCase() === "DE")
          .map((f) => {
            const p = f.properties || {};
            return [p.name || p.street, p.housenumber, p.postcode, p.city].filter(Boolean).join(" ");
          }).filter(Boolean))]);
      } catch { /* hors-ligne : pas de suggestions */ }
    }, zuerst ? PAUSE_MS : 500);
  };
  // HOTFIX TANK 07.12 (adressPruefung.js) : seule la DERNIÈRE vérification d'un champ écrit son statut.
  const pruefer = useMemo(() => adressPruefer({ pruefen: adressePruefen, blockiert: adresseBlockiert, setStatus: setAdressStatus }), []);
  const feldPruefen = (key, adresse) => pruefer.pruefen(key, adresse);
  const zielGeste = (v) => zielUebernehmen({ patch, pruefer }, v);
  // Simple fonction de rendu (pas un composant : l'état vit au parent).
  const adrChip = (k) => {
    const st = adressStatus[k];
    if (st === "prueft") return <span className="kf-ocr laeuft"> <KfIc n="search" />{tt("wird geprüft …")}</span>;
    if (st === "geprueft") return <span className="kf-chip gruen"> ✓ {tt("Adresse geprüft")}</span>;
    if (st === "unbekannt") return <span className="kf-chip rot"> <KfIc n="warn" />{tt("nicht gefunden — bitte echte deutsche Adresse")}</span>; if (st === "ungeprueft") return <span className="kf-chip"> ⏳ {tt("konnte gerade nicht geprüft werden — Berechnung folgt")}</span>; // AUDIT 10-H1 : source muette, rien ne bloque
    return null;
  };

  const { schichten, laedt: schichtenLaedt } = useMeineSchichten(name, sd, me && me.id);   // I156 (ma:sicht_nur_ich_1219, AUS : rien)
  // Clause 419 ② : la Schicht du jour, PROPOSEE. Le Mitarbeiter confirme d un
  // geste ; rien ne se choisit a sa place.
  // BUGS-947 S145-2 : le memo ne listait que `[schichten]`, donc `heuteIso()`
  // n etait plus relu apres minuit — un ecran laisse ouvert la nuit proposait
  // encore la Schicht de la VEILLE. Le calcul est direct : `schichtDesTages`
  // est une recherche dans une liste deja en memoire, et le jour se relit a
  // chaque rendu. Rien a memoriser, donc rien a perimer.
  const heuteSchicht = schichtDesTages(schichten, heuteIso());
  const { fahrzeuge } = useFahrzeuge();
  const kraftstoff = useKraftstoff(me); const schonAngefragt = (schichtId) => anfrageFuerSchicht(kraftstoff.anfragen, schichtId); // audit 10.11 tank m1
  const bekannte = () => bekannteAdressen({ schichten, baustellenAdr: sd && sd.baustellenAdr, haeuser: hausHeute(maId, heuteIso()), anfragen: kraftstoff.anfragen, start: me && me.start, gefunden: adressenGefunden() });   /* fix:tank_adressen_bekannt_1224 */ const korrekturSenden = async (nutzlast) => { const ohne = (o, ks) => Object.fromEntries(Object.entries(o).filter(([k]) => !ks.includes(k))); const altIds = (korrektur.dateiIds || (korrektur.dateiId ? [korrektur.dateiId] : [])).filter(Boolean); const altNamen = korrektur.dateiNamen || (korrektur.dateiName ? [korrektur.dateiName] : []); const felder = { fahrten: null, kmJeFahrt: null, betragJeFahrt: null, ...ohne(nutzlast, ["name", "clientRequestId", "schichtId", "schichtInfo", "besonderheit"]) }; const neu = (nutzlast.dateiIds || []).filter(Boolean); const eingabe = neu.length ? { ...felder, dateiId: altIds[0] || neu[0], dateiIds: [...altIds, ...neu], dateiName: altNamen[0] || nutzlast.dateiName, dateiNamen: [...altNamen, ...(nutzlast.dateiNamen || [])] } : ohne(felder, ["dateiId", "dateiIds", "dateiName", "dateiNamen"]); return kraftstoff.korrigieren({ anfrageId: korrektur.id, eingabe, akteur: name }); }; const tore = { kraftstoff: korrektur ? { einreichen: korrekturSenden } : kraftstoff }; const sperrtSchicht = (schichtId) => !korrektur && korrekturAn() && !!schichtBelegtDurch(kraftstoff.anfragen, { maId, name, schichtId });   // HOTFIX TANK (B)(C) : en correction l'envoi part vers `korrigieren` (Schicht, identité et clef fixes, pièces neuves ajoutées) ; sous EIN une Schicht offen/genehmigt ne se choisit plus
  // Brouillon persistant : chaque changement est sauvegardé.
  useEffect(() => {
    if (korrektur) return; try { localStorage.setItem(entwurfKey(maId), JSON.stringify(entwurf)); }   // HOTFIX TANK (C) : une correction n'écrase jamais le brouillon d'une demande neuve
    catch { /* localStorage indisponible */ }
  }, [entwurf, maId, korrektur]);

  const patch = (p) => { setFehler(""); setEntwurf((e) => ({ ...e, ...p })); };

  // ④ : le véhicule zugeordnet du MA est proposé d'office.
  const meinFahrzeug = useMemo(
    () => fahrzeuge.find((f) => f.mitarbeiterId && f.mitarbeiterId === maId) || null,
    [fahrzeuge, maId]);
  useEffect(() => {
    if (meinFahrzeug && !entwurf.fahrzeugId)
      setEntwurf((e) => e.fahrzeugId ? e : { ...e, fahrzeugId: meinFahrzeug.id, fahrzeugTyp: meinFahrzeug.typ || "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meinFahrzeug]);

  // ⑤ : estimation km client (indicative) — recalculée à l'entrée du récap.
  // Tout ce qui influe sur la distance — comparé par VALEUR, pas par référence.
  const routenSchluessel = JSON.stringify({
    start: clean(entwurf.startAdresse), ziel: clean(entwurf.zielAdresse),
    hinRueck: !!entwurf.hinRueck,
    umwege: (entwurf.umwege || []).map((u) => [clean(u && u.adresse), u && u.km]),
  });

  useEffect(() => {
    if (schritt !== 5) return;
    let aktiv = true;
    setRoute(null);
    if (!clean(entwurf.startAdresse) || !clean(entwurf.zielAdresse)) return;
    setRouteLaedt(true);
    schaetzeRoute({
      startAdresse: entwurf.startAdresse, zielAdresse: entwurf.zielAdresse,
      umwege: entwurf.umwege, hinRueck: entwurf.hinRueck,
    }).then((r) => { if (aktiv) { setRoute(r); setRouteLaedt(false); } })
      .catch(() => { if (aktiv) setRouteLaedt(false); });
    return () => { aktiv = false; };
    // Correctif 24.07 (« le compteur de l'estimation des distances ne prend pas
    // en compte le hin und zurück ») : la dépendance était [schritt] SEUL —
    // l'estimation n'était donc calculée qu'en ARRIVANT à l'étape, et basculer
    // « aller-retour » (ou corriger une adresse / un détour) ne la recalculait
    // jamais : le compteur restait figé sur l'ancienne valeur, donc sur un
    // montant faux. `routenSchluessel` est une signature STABLE de tout ce qui
    // change le trajet (les tableaux changent de référence à chaque frappe et
    // reboucleraient s'ils étaient mis tels quels en dépendance).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schritt, routenSchluessel]);

  const fahrzeug = fahrzeuge.find((f) => f.id === entwurf.fahrzeugId) || null;
  // Verbrauch : fiche véhicule > Einstellungen Fuhrpark (Auto ET Bus
  // programmables — Wortlaut 17.07) > Stammdaten v1 > Standard (8/12).
  const einst = useVerbrauchEinstellungen();
  const verbrauch = verbrauchFuer(entwurf.fahrzeugTyp, fahrzeug, {
    auto: einst.verbrauchAuto != null ? einst.verbrauchAuto : (sd && sd.verbrauch),
    bus: einst.verbrauchBus != null ? einst.verbrauchBus : (sd && sd.verbrauchBus),
  });
  const preis = (sd && +sd.preis) || 2;
  // Weg-Toleranz (ordre du 24.10) : la règle du module, lue — pas un chiffre
  // d'écran. REVUE DU 24.10 (relève KW44) : tant qu'elle n'est pas lue, il n'y
  // a PAS de Vorschlag — ni à l'écran (« — ») ni dans ce qui part (« Betrag
  // offen »). Avant, l'écran passait 0 % au fabricant : le montant déposé par
  // `einreichen` ne portait pas la tolérance et la ligne « inkl. Weg-Toleranz »
  // se tait à 0 — rien ne nommait le manque, et le Leitstand mesurait son
  // Abweichung sur ce faux. La discipline est celle de la Wochenschätzung
  // (`bereit` exige la lecture, hooks.js) ; la porte vit dans vorschlagRegel.js.
  const regelnQ = useQuery({ queryKey: VERBRAUCH_REGELN_QK, queryFn: () => kraftstoffRepository.verbrauchRegeln() });
  const wegToleranz = regelnQ.data ? wegToleranzWert(regelnQ.data) : 0; const gewaehlteSchicht = schichten.find((x) => x.schichtId === entwurf.schichtId) || null; const zeitraum = zeitraumBasis(schichten, gewaehlteSchicht, sperrtSchicht); /* HOTFIX 07.12 : « Gilt bis » sans jour non confirmé ni déjà demandé */ const fahrten = !entwurf.besonderheit && gewaehlteSchicht ? fahrtenBis(zeitraum, gewaehlteSchicht, entwurf.bisSchichtId, entwurf.wegeJe || {}) : []; const mehrfach = wegeSumme(fahrten) > 1; // cs4n
  const betragJeFahrt = vorschlagMitRegel({ kmGesamt: route ? route.kmGesamt : null,
    verbrauchL100: verbrauch, preisEurL: preis, regeln: regelnQ.data }); const vorschlag = mehrfach ? betragFuerFahrten(betragJeFahrt, fahrten) : betragJeFahrt; // cs4n : 1 trajet × N

  // ============================================================
  //  DÉCISION n°11 DE PROPRIETAIRE (05.09.2026) — LE TÜV REFUSE, IL N'AVERTIT PLUS.
  //
  //  L'écran disait déjà tout (« ⛔ TÜV abgelaufen — bitte melden », étapes ④
  //  et ⑤) et laissait partir la demande : l'homme lisait un avertissement,
  //  cliquait, et la voiture interdite de route entrait dans un dossier
  //  d'argent. La porte du dépôt refuse maintenant (S44) ; l'écran refuse ICI,
  //  AVANT le formulaire, comme le tableau d'impact l'exige (« refus visible
  //  avant le formulaire, motif nommé »). Le mot et la date sont les mêmes des
  //  deux côtés — une seule règle, deux surfaces.
  //
  //  Un véhicule PRIVÉ (`privatFahrzeug`) ou le seul TYPE (aucun `fahrzeugId`)
  //  ne sont pas jugés : le Fuhrpark ne les connaît pas.
  // ============================================================
  //  (Deux `const`, pas de `useMemo` : la fonction est pure et coûte trois
  //  comparaisons — et le compilateur React refuse une mémoïsation manuelle
  //  sur `fahrzeug`, qui est lui-même dérivé à chaque rendu.)
  const tuevSperre = tuevAnfrageSperre(fahrzeug);
  const tuevSperrZeile = tuevSperre ? tuevAnfrageSperrText(tuevSperre, tt) : null;

  // ============================================================
  //  06.09.2026 · K029 — LE REFUS D'ÉCRAN EST UN ACTE, LUI AUSSI.
  //
  //  La décision n°11 demande TROIS choses : ③ le refus daté — il est
  //  au-dessus, et il est vrai —, ① sa TRACE et ② la CLOCHE au Fuhrpark.
  //  Les deux dernières ne vivaient que dans la porte du magasin
  //  (`repository.js#tuevTor`), et cet écran-ci ne l'atteint JAMAIS : il
  //  refuse avant elle, et il refuse si bien que le véhicule bloqué n'est
  //  même plus choisissable (`disabled`, étape ④) ni envoyable (⑤). Mesuré
  //  en production le 06.09 (K029) : ZÉRO ligne « Anfrage abgelehnt — TÜV
  //  abgelaufen » au Verlauf, ZÉRO cloche au Fuhrpark. Le Fuhrpark
  //  n'apprenait donc jamais qu'un homme a voulu partir avec une voiture
  //  interdite de route — c'est pourtant à lui de la ranger (S44, ligne
  //  Notifications : « au Fuhrpark, PAS au Mitarbeiter »).
  //
  //  Le cas n'a rien d'exotique : le véhicule ZUGEORDNET est pré-rempli
  //  d'office (l.153-157). Si SON TÜV est tombé, l'homme arrive à l'étape ④
  //  devant un refus qu'il n'a pas provoqué — et personne ne le savait.
  //
  //  UNE FOIS par véhicule et par date : revenir à l'étape ④, recliquer
  //  « Weiter », rouvrir le brouillon ne refont ni ligne ni cloche. Et c'est
  //  le MAGASIN qui re-juge la Sperre : l'écran ne peut pas faire sonner le
  //  Fuhrpark tout seul.
  // ============================================================
  //  BUGS-947 S145-3 — « UNE FOIS » NE DURAIT QUE LE TEMPS DE L ECRAN. La
  //  memoire etait un `useRef` : elle repartait vide a CHAQUE montage. Un
  //  brouillon referme et rouvert, un aller-retour entre les onglets du
  //  profil, un F5 — et la ligne de refus repartait, avec sa cloche. Le
  //  brouillon, lui, VIT dans localStorage : la marque s y range, a cote de
  //  la clef d envoi, et « une fois par vehicule et par date » tient enfin
  //  ce que sa phrase promet. Le `useRef` reste comme garde du meme rendu
  //  (deux effets de suite avant que le brouillon soit reecrit).
  const tuevGemeldet = useRef(new Set());
  useEffect(() => {
    if (schritt < 4 || !tuevSperre || !entwurf.fahrzeugId) return;
    const schluessel = entwurf.fahrzeugId + "|" + tuevSperre.datum;
    if (tuevGemeldet.current.has(schluessel)) return;
    if (entwurf.tuevGemeldet === schluessel) return;
    tuevGemeldet.current.add(schluessel);
    setEntwurf((e) => ({ ...e, tuevGemeldet: schluessel }));
    // Best-effort, comme toute cloche de la maison : un journal muet ne fait
    // jamais échouer l'écran du Mitarbeiter. S'il a échoué, on réessaiera.
    Promise.resolve(kraftstoff.tuevAbweisen({
      fahrzeugId: entwurf.fahrzeugId, name, betragVorschlag: vorschlag,
    })).catch(() => {
      tuevGemeldet.current.delete(schluessel);
      setEntwurf((e) => (e.tuevGemeldet === schluessel ? { ...e, tuevGemeldet: null } : e));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schritt, entwurf.fahrzeugId, entwurf.tuevGemeldet, tuevSperre && tuevSperre.datum]);

  const weiter = () => {
    const f = stufeFehler(schritt, entwurf, me && me.start);
    if (f) { setFehler(schritt === 1 && !entwurf.schichtId && abgelehnt ? tt(nichtBestaetigtText(schichten.find((x) => x.schichtId === abgelehnt))) : f); return; }
    { const g = schritt === 1 && !korrektur ? gewaehlteSchichtFehler(entwurf, schichten, { laedt: schichtenLaedt }) : null; if (g) { setFehler(tt(g)); return; } }   // HOTFIX 07.12 : la Schicht CHOISIE doit être dans la liste et confirmée — sinon l'envoi renvoyait à ① et « Weiter » repassait (boucle)
    if (schritt === 4 && tuevSperrZeile) { setFehler(tuevSperrZeile); return; }
    setSchritt((s) => Math.min(5, s + 1));
  };
  const zurueck = () => { setFehler(""); setSchritt((s) => Math.max(1, s - 1)); }; const navRef = useRef(null); useEffect(() => { if (fehler && navRef.current && navRef.current.scrollIntoView) navRef.current.scrollIntoView({ block: "nearest" }); }, [fehler, schritt]);   // PARCOURS 003 F1 : le refus naît au-dessus de la rangée ; on la ramène sous le doigt (sinon « Abbrechen » y est)

  // n°243 : UNE règle, UN refus — la porte primaire et le choix « diese Fahrt
  // diente auch » appartiennent à la MÊME Anfrage, donc au même Bloc 17.
  // Le second sélecteur, lui, ne demandait rien : il n'a jamais laissé passer
  // de Schicht non confirmée uniquement parce que le filtre amont les avait
  // déjà toutes retirées. En rendant ces Schichten visibles, on ouvrait une
  // porte qui n'avait pas de serrure.
  const bestaetigungFehlt = (s) => {
    if (s.bestaetigt) { setAbgelehnt(null); return false; }
    setAbgelehnt(s.schichtId); setFehler(tt(nichtBestaetigtText(s)));   // HOTFIX 07.12 : passée → « nur die Einsatzleitung », pas une impasse
    toast && toast(tt(s.selbstBestaetigbar === false ? "Schicht vorbei — Bestätigung nur durch die Einsatzleitung" : "Schicht zuerst bestätigen (Meine Schichten)"), "warn");
    return true;
  };

  // Zusatz 01.11. : die Suche der Adresse zu einem Treffpunkt-Link. Nur die
  // JUENGSTE Suche zaehlt (Schichtwechsel waehrend der Suche).
  const [tpLauf, setTpLauf] = useState(null);
  const tpLaufNr = useRef(0);
  const zielAusTreffpunktOrt = (s) => {
    const nr = ++tpLaufNr.current;
    setTpLauf({ schichtId: s.schichtId, status: "laedt", url: null });
    Promise.resolve().then(() => treffpunktAufloesen(s.tp)).catch(() => null).then((r) => {
      if (nr !== tpLaufNr.current) return;
      if (r && r.adresse) {
        setEntwurf((e) => zielNachAufloesung(e, s.schichtId, r));
        setTpLauf(null);
      } else setTpLauf({ schichtId: s.schichtId, status: "fehler", url: (r && r.url) || treffpunktRoute(s.tp) });
    });
  };

  const waehleSchicht = (s) => {
    // Bloc 17 : « Une Tank-Anfrage ne peut être créée que pour une Schicht
    // confirmée » — bloqué ICI, avec notification et chemin vers la
    // confirmation (bouton « Zur Bestätigung » sous la liste).
    if (bestaetigungFehlt(s)) return; if (korrektur && s.schichtId !== entwurf.schichtId) { setFehler(tt("Die Schicht bleibt — für eine andere Schicht eine neue Anfrage stellen.")); return; } if (sperrtSchicht(s.schichtId)) { setFehler(SCHICHT_BELEGT_TEXT); return; }   // HOTFIX TANK (B)(C)
    const ziel = zielBeiSchichtwahl({ schicht: s, entwurf });
    // Zusatz 01.11. : Karten-Link/Koordinate → Adresse suchen (nebenher ; das
    // Feld bleibt frei, eine Eingabe des MA gewinnt immer).
    if (ziel.zielQuelle === ZIEL_QUELLE.baustelle && treffpunktOrt(s.tp)) zielAusTreffpunktOrt(s);
    else { tpLaufNr.current++; setTpLauf(null); }
    patch({
      besonderheit: false, besonderheitGrund: "", motiv: null,
      // r363.8 (Inhaber 01.11.) : Ziel = Treffpunkt DIESER Schicht, wenn er eine
      // Adresse ist ; ein selbst geaendertes Ziel bleibt (treffpunkt.js).
      schichtId: s.schichtId, ...ziel, zielBehalten: ziel.zielQuelle === ZIEL_QUELLE.manuell,
      schichtInfo: { baustelle: s.baustelle, uhrzeit: s.uhrzeit, tagLabel: DAYS[s.tag], datum: dateLabel(s.datum) },
      baustellen: [], bisSchichtId: s.schichtId, wegeJe: {}, // cs4n : la période repart du jour choisi
    });
    // MA-TELEFON 23.12 : « Heute geplant → Diese Schicht wählen » cochait une carte deux semaines plus bas, hors de l'écran.
    setTimeout(() => { const el = typeof document !== "undefined" && document.querySelector(".kfs-list .kfs-schicht.on"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); }, 60);
  };

  // n°139 : `multiple` sur l'input ET cumul des choix successifs — un
  // Mitarbeiter peut aussi bien tout sélectionner d'un coup qu'ajouter un
  // ticket puis se souvenir du second.
  const DATEIEN_MAX = 10;
  const dateiWaehlen = async (ev) => {
    const fs = [...(ev.target.files || [])];
    ev.target.value = "";
    if (!fs.length) return;
    // HOTFIX TANKBELEG 07.12 : (H2) chaque fichier se prépare seul — un refusé
    // est nommé, les autres restent ; (H1) l'envoi attend la préparation, et ce
    // qui a été préparé pour un brouillon déjà envoyé ne passe pas au suivant.
    const ticket = lauf.current.ticket();
    setVorbereitung((n) => n + 1);
    try {
      const { neue, abgelehnt } = await dateienVorbereiten(fs);
      if (abgelehnt.length) toast && toast(ablehnungText(abgelehnt, tt), "err");
      if (!neue.length || !lauf.current.gueltig(ticket)) return;
      setDateien((alt) => {
        const r = dateienAnhaengen(alt, neue, DATEIEN_MAX);
        if (r.zuViele) toast && toast(tt("Höchstens 10 Dokumente je Anfrage."), "err");
        return r.liste;
      });
    } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };

  const senden = async () => {
    if (vorbereitung > 0) { toast && toast(tt(VORBEREITUNG_TEXT), "warn"); return; }   // HOTFIX TANKBELEG 07.12 (H1)
    for (let s = 1; s <= 4; s++) {
      const f = stufeFehler(s, entwurf, me && me.start);
      if (f) { setFehler(f); setSchritt(s); return; }
    }
    // DÉCISION n°11 : la porte du véhicule, relue À L'ENVOI et pas seulement
    // au passage de l'étape ④ — un TÜV peut expirer entre le choix et le clic
    // (même raison que le n°243 pour la Schicht), et un brouillon repris
    // rentre directement à l'étape ⑤ sans repasser par `weiter()`.
    if (tuevSperrZeile) {
      setFehler(tuevSperrZeile);
      toast && toast(tt("Anfrage blockiert — TÜV abgelaufen"), "err");
      setSchritt(4);
      return;
    }
    // Bloc 17 : la porte de CONFIRMATION — pas de Tank-Anfrage pour une
    // Schicht non confirmée (blocage + notification + chemin étape ①).
    if (!entwurf.besonderheit && entwurf.schichtId) {
      // n°243 : au DÉPART on vérifie la Schicht principale ET chaque Baustelle
      // ajoutée — une Schicht peut avoir perdu sa confirmation entre le choix
      // et l'envoi (plan déplacé → « geändert », donc à re-confirmer).
      const zuPruefen = [entwurf.schichtId, ...(entwurf.baustellen || []).map((b) => b.schichtId), ...fahrten.map((f) => f.schichtId)];
      for (const id of zuPruefen) {
        const s = schichten.find((x) => x.schichtId === id);
        // BUGS-947 S145-5 : `if (s && …)` laissait passer tout id ABSENT de
        // la liste — une Schicht stornee, un plan recharge, une semaine
        // retiree. La porte du Bloc 17 ne mordait alors sur rien, et la
        // demande partait pour une Schicht qui n existe plus. Ce qu on ne
        // retrouve pas n est pas confirme : on renvoie au choix, en le
        // DISANT (une Schicht qui a disparu n est pas une Schicht non
        // confirmee, et l homme ne doit pas chercher une case a cocher qui
        // n est plus la).
        if (!s) {
          setFehler(tt("Diese Schicht steht nicht mehr im Plan."));
          toast && toast(tt("Diese Schicht steht nicht mehr im Plan."), "warn");
          setSchritt(1);
          return;
        }
        if (bestaetigungFehlt(s)) { setSchritt(1); return; }
      }
    }
    setBusy(true);
    // Bloc 17 : adresses exactes, réelles, existantes en Allemagne — ce que
    // le MA a TAPÉ se vérifie ; l'introuvable bloque (hors-ligne : le
    // serveur/l'humain revérifie, on ne punit pas une panne réseau).
    const online = typeof navigator === "undefined" || navigator.onLine !== false;
    if (online) {
      // n°76 : départ ET arrivée — les deux se vérifient, toujours.
      const zuPruefen = [["start", entwurf.startAdresse, 2], ["ziel", entwurf.zielAdresse, 2]];
      (entwurf.umwege || []).forEach((u, i) => zuPruefen.push([`umweg${i}`, u.adresse, 3]));
      // R3.4 (Kraftstoff zu langsam) : les adresses se vérifient ENSEMBLE ;
      // le verdict se lit toujours dans l'ordre (départ, arrivée, Umwege).
      const geprueft = await Promise.all(zuPruefen.map(([, adr]) => gesteHoechstens(adressePruefen(adr), { status: "unbekannt", grund: "Netz antwortet nicht", geprueft: false })));
      for (const [i, [key, adr, schrittNr]] of zuPruefen.entries()) {
        const r = geprueft[i];
        const blockiert = adresseBlockiert(r); setAdressStatus((s) => ({ ...s, [key]: blockiert || r.status === "geprueft" ? r.status : "ungeprueft" })); // AUDIT 10-H1 : source muette (429, panne, réseau) = pas une adresse inconnue
        if (blockiert) {
          setFehler(`${tt("Adresse nicht gefunden oder unvollständig")}: „${clean(adr) || "—"}“ — ${tt("bitte eine exakte, echte deutsche Adresse angeben.")}`);
          toast && toast(tt("Anfrage blockiert — Adresse prüfen"), "err");
          setSchritt(schrittNr);
          setBusy(false);
          return;
        }
      }
    }
    // R3.4 (Kraftstoff zu langsam) : l'écran confirme dès que L'ÉCRITURE de
    // la demande a passé (`geschrieben`, rendu par le magasin juste après
    // `sSet`) — la cloche à la Disposition et la ligne du Verlauf suivent
    // sans retenir le bouton. Un refus AVANT l'écriture garde le brouillon
    // entier et dit son motif, comme avant ; une panne APRÈS (cloche,
    // Verlauf) ne défait pas une demande déjà enregistrée.
    let quittiert = false, gelegt = null, bleibt = false;
    const fertig = () => {
      if (quittiert) return;
      quittiert = true; if (gelegt && !bleibt) belegErledigt(gelegt); lauf.current.neuerEntwurf(); /* HOTFIX TANKBELEG 07.12 (H1) : une préparation encore en route n'entre pas dans le brouillon suivant */ if (korrektur) { toast && toast(mitVorbehalt(tt("Anfrage korrigiert — die Disposition sieht die neue Fassung"))); setBusy(false); onFertig && onFertig(); return; }   // HOTFIX TANK (C) : le brouillon d'une demande neuve n'est pas touché
      try { localStorage.removeItem(entwurfKey(maId)); } catch { /* ok */ }
      // La clef ne se rejoue pas : la demande est partie, le brouillon suivant
      // est une AUTRE intention et reçoit la sienne.
      setEntwurf(mitClientRequestId({ ...LEERER_ENTWURF, startAdresse: startVorschlag(me) }));
      setDateien([]); setSchritt(1);
      if (bleibt) toast && toast(tt(ANFRAGE_BLEIBT_TEXT)); else toast && toast(mitVorbehalt(tt(anfrageQuittung(istOffline() || fuelreqWartet()))));   // BA-05 : hors ligne, la demande est EN FILE, pas « gesendet »
      setBusy(false);
      onFertig && onFertig();
    };
    try {
      // n°139 : même contrat que `belegEinreichen` — `dateiId` reste le
      // PREMIER (tout ce qui le lit déjà continue de marcher), `dateiIds`
      // porte la liste complète.
      // BUGS-947 S145-8 : chaque tentative frappait un `uid()` NEUF par
      // document et posait les octets AVANT `einreichen`. Un envoi refuse
      // suivi d un second clic laissait la premiere serie dans le magasin,
      // sans demande qui la nomme. Les ids DERIVENT donc de la clef du
      // brouillon — qui, elle, vit dans localStorage et ne change qu une fois
      // la demande vraiment partie : le second essai reecrit les MEMES octets
      // au MEME endroit, y compris apres un F5.
      const ruf = entwurf.clientRequestId || uid();
      // HOTFIX TANKBELEG 07.12 (H4) : réseau faible → la file hors ligne des fichiers (motif fuhrpark/fotoAnhang.js).
      //   Sans file (démo, poste seul) la demande ne part pas sans ses documents : refus AVANT l'écriture, brouillon gardé.
      const dateiIds = dateien.map((_, i) => `file-${ruf}-${i}`);
      const dateiId = dateiIds[0] || null; // HOTFIX TANK (C) : en correction, la même porte d'envoi (`tore.kraftstoff`) part vers `korrigieren`
      const kraftstoff = { einreichen: async (anfrage, wie) => {
        // MA-1 24.12 : serveur en panne, la demande était refusée et rien ne restait. Gardée AVANT le premier essai, comme le Tankbeleg (belegAusgang.js).
        if (!korrektur && entwurf.clientRequestId && await belegLegen({ schluessel: "anfrage-" + ruf, art: "anfrage", maId, args: { ...anfrage, maId }, fotos: dateien })) gelegt = "anfrage-" + ruf;
        const abgelegt = await dateienAblegen(dateiIds, dateien);
        if (abgelegt.ohneNetz) throw Object.assign(new Error(ANFRAGE_DOK_OHNE_NETZ_TEXT), { wartet: true });
        if (abgelegt.wartend) toast && toast(tt(BELEG_WARTET_TEXT), "warn");
        return tore.kraftstoff.einreichen(anfrage, wie);
      } };
      await kraftstoff.einreichen({
        name,
        // S50 bord ① : la clef du brouillon — deux envois du MÊME brouillon
        // rendent la MÊME demande (repository.js l.359-362), jamais deux.
        clientRequestId: entwurf.clientRequestId,
        schichtId: entwurf.besonderheit ? null : entwurf.schichtId,
        schichtInfo: entwurf.besonderheit ? null : entwurf.schichtInfo,
        besonderheit: entwurf.besonderheit,
        besonderheitGrund: entwurf.besonderheit ? clean(entwurf.besonderheitGrund) : null,
        // Clause 419 ③ : le motif de la liste fermee voyage avec la demande ; le
        // suivi de la semaine le range dans sa colonne.
        motiv: entwurf.besonderheit ? motivDerAnfrage({ ...entwurf, besonderheit: true }) : null,
        fahrzeugId: entwurf.fahrzeugId, fahrzeugTyp: entwurf.fahrzeugTyp,
        // JOSAN-V2-F17 : le vehicule PRIVE saisi a l etape ④ partait a la
        // poubelle — le champ existait, le brouillon le gardait, et la
        // demande arrivait sans lui. La disposition lisait « kein Fahrzeug »
        // pour une fahrt faite en voiture personnelle. Un `fahrzeugId` choisi
        // l emporte : l ecran efface deja l un quand on saisit l autre.
        privatFahrzeug: entwurf.fahrzeugId ? null : (clean(entwurf.privatFahrzeug) || null),
        startAdresse: clean(entwurf.startAdresse), zielAdresse: clean(entwurf.zielAdresse),
        ...(startAbweichungFuerAnfrage(entwurf, me && me.start) ? { startAbweichung: startAbweichungFuerAnfrage(entwurf, me && me.start) } : {}),   // HOTFIX 10.12 : départ ≠ Wohnadresse → Unterkunft | Sonstiges + Grund (AUS : rien)
        hinRueck: entwurf.hinRueck,
        umwege: (route ? route.umwege : entwurf.umwege).map((u) => ({ adresse: clean(u.adresse), grund: clean(u.grund), km: u.km == null ? null : u.km })),
        // Multi-Baustelle : chantier primaire (trajet) + Baustellen supplémentaires servies.
        baustellen: entwurf.besonderheit ? [] : [
          ...(entwurf.schichtId ? [{ schichtId: entwurf.schichtId, baustelle: (entwurf.schichtInfo && entwurf.schichtInfo.baustelle) || "", primaer: true }] : []),
          ...((entwurf.baustellen || []).map((b) => ({ schichtId: b.schichtId, baustelle: b.baustelle }))),
        ],
        kmEinfach: route ? route.kmEinfach : null,
        kmBerechnet: route ? (mehrfach && route.kmGesamt != null ? Math.round(route.kmGesamt * wegeSumme(fahrten) * 10) / 10 : route.kmGesamt) : null, ...(mehrfach ? { fahrten, kmJeFahrt: route ? route.kmGesamt : null, betragJeFahrt } : {}), // cs4n
        betragVorschlag: vorschlag,
        dateiId, dateiIds,
        dateiName: (dateien[0] && dateien[0].name) || null,
        dateiNamen: dateien.map((d) => d.name),
      }, { geschrieben: fertig });
      fertig();
    // n°245 : le magasin refuse désormais lui aussi (Schicht annulée / non
    // confirmée) et il refuse EN ALLEMAND. Ce toast était le seul de l'écran
    // à ne pas passer par `tt` — un Mitarbeiter polonais y lisait le refus
    // dans une langue qu'il n'a pas choisie.
    // 23.09.2026 (bloc BE, « un refus exige son motif ») : le toast s eteint en
    // quelques secondes et l ecran restait sur l etape ⑤ SANS un mot — le
    // Mitarbeiter ne savait plus pourquoi rien n etait parti. Le motif reste
    // ecrit dans la ligne d erreur (`.errbox`, traduite par tt au rendu),
    // comme les controles locaux le font deja.
    } catch (err) {
      // après la confirmation (cloche, Verlauf) : la demande est enregistrée, rien à défaire
      if (!quittiert && !(gelegt && belegSollWarten(err))) { if (gelegt) belegErledigt(gelegt); toast && toast(tt(err.message), "err"); setFehler(klartextBreit(String(err && err.message || err || ""))); }
      else if (!quittiert) { bleibt = true; belegWartenLassen(gelegt); fertig(); }   // la demande attend sur le téléphone
      else console.warn("[kraftstoff] nach dem Senden", err);
    }
    if (!quittiert) setBusy(false);
  };

  // ② pré-rempli depuis le profil au premier passage.
  useEffect(() => {
    if (!clean(entwurf.startAdresse) && startVorschlag(me))
      setEntwurf((e) => clean(e.startAdresse) ? e : { ...e, startAdresse: startVorschlag(me) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me && me.start]);

  return (
    <div className="kfs" {...kfDesignAttr()}>
      {/* ---- Tête premium : progression 5 étapes ---- */}
      <div className="kfs-head no-print">
        {SCHRITTE.map((s, i) => {
          const n = i + 1;
          return (
            <button key={s} className={"kfs-dot" + (n === schritt ? " on" : n < schritt ? " done" : "")}
              onClick={() => { if (n < schritt) { setFehler(""); setSchritt(n); } }}>
              <i>{n < schritt ? "✓" : n}</i><span>{tt(s)}</span>
            </button>
          );
        })}
        <div className="kfs-bar"><div style={{ width: ((schritt - 1) / 4) * 100 + "%" }} /></div>
      {/* Bloc 17 : l'autocomplétion d'adresses (photon, deutsch) — partagée
           par Start, Ziel et Umwege. */}
      <datalist id="kf-adr-liste">
        {vorschlaege.map((v) => (typeof v === "string" ? <option key={v} value={v} /> : <option key={v.v} value={v.v} label={v.l ? `${v.l} · ${v.v}` : undefined} />))}
      </datalist>
      </div>

      {/* ---- ① Schicht ou Besonderheit ---- */}
      {schritt === 1 && (
        <div className="kfs-body">
          <div className="kfs-t">{tt("Wofür brauchst du Kraftstoff?")}</div>
          <div className="kfs-opts">
            <button className={"kfs-opt" + (!entwurf.besonderheit ? " on" : "")} data-anker="kraftstoff.motiv-schicht" disabled={!!korrektur && !!korrektur.besonderheit} title={korrektur && korrektur.besonderheit ? tt("Bei einer Korrektur bleibt die Art der Fahrt") : ""}
              onClick={() => patch({ besonderheit: false, motiv: null })}>
              <KfIc n="tool" /><b>{tt("Schicht")}</b><span>{tt("Fahrt zu einem geplanten Einsatz")}</span>
            </button>
          </div>
          {/* Clause 419 ③ : hors planning, une liste FERMEE. Chaque motif a sa
              colonne dans le suivi de la semaine ; « Sonstiges » exige un mot. */}
          <div className="kfs-motive" role="group" aria-label={tt("Fahrt außerhalb des Plans")}>
            <span className="kfs-motive-t">{tt("Fahrt außerhalb des Plans")}</span>
            {FAHRT_MOTIVE.map((m) => {
              const on = entwurf.besonderheit && motivDerAnfrage(entwurf) === m.id;
              return (
                <button key={m.id} type="button" className={"kfs-motiv" + (on ? " on" : "")}
                  data-anker={"kraftstoff.motiv-" + m.id} aria-pressed={on ? "true" : "false"} disabled={!!korrektur && !korrektur.besonderheit} title={korrektur && !korrektur.besonderheit ? tt("Bei einer Korrektur bleibt die Art der Fahrt") : ""}
                  onClick={() => patch({ besonderheit: true, motiv: m.id, schichtId: null, schichtInfo: null,
                    besonderheitGrund: m.textPflicht ? "" : m.wort })}>
                  {tt(m.wort)}
                </button>);
            })}
          </div>
          {!entwurf.besonderheit ? (
            <>
            {heuteSchicht && entwurf.schichtId !== heuteSchicht.schichtId && (
              <div className="kfs-heute" data-anker="kraftstoff.schicht-heute">
                <span className="kfs-heute-t">{tt("Heute geplant")}</span>
                <span className="kfs-heute-s"><b>{heuteSchicht.baustelle}</b> · {heuteSchicht.uhrzeit}</span>
                <button type="button" className="btn-ghost sm" aria-disabled={sperrtSchicht(heuteSchicht.schichtId) ? "true" : undefined} style={sperrtSchicht(heuteSchicht.schichtId) ? { opacity: 0.6 } : undefined} title={sperrtSchicht(heuteSchicht.schichtId) ? tt(SCHICHT_BELEGT_TEXT) : ""} data-anker="kraftstoff.schicht-heute-uebernehmen"
                  onClick={() => waehleSchicht(heuteSchicht)}>{tt("Diese Schicht wählen")}</button>{sperrtSchicht(heuteSchicht.schichtId) && <span className="kf-chip rot" data-anker="kraftstoff.schicht-heute-gesperrt" title={tt(SCHICHT_BELEGT_TEXT)}><KfIc n="warn" />{tt("schon angefragt")}</span>}
              </div>
            )}
            <div className="kfs-list">
              {schichtenLaedt && <div className="hint">{tt("Schichten werden geladen …")}</div>}
              {!schichtenLaedt && !schichten.length &&
                <div className="hint">
                  {tt(leerSatz("Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.", QUELLE.kraftstoff))}
                  {/* Une liste vide sans explication laisse croire à une panne :
                      on dit POURQUOI (règle métier) au lieu de rien. */}
                  <div className="fns" style={{ marginTop: 4 }}>
                    {tt("Angezeigt werden Schichten der letzten 3 Wochen und alle kommenden — außer Storniert und Ausfallschicht, die keine Fahrtkosten auslösen.")}
                  </div>
                </div>}
              {schichten.map((s) => (
                <button key={s.schichtId} data-anker="kraftstoff.schicht" data-baustelle={s.baustelle || ""} data-datum={s.datum instanceof Date ? isoDay(s.datum) : ""}
                  className={"kfs-schicht" + (entwurf.schichtId === s.schichtId ? " on" : "")}
                  style={!s.bestaetigt || sperrtSchicht(s.schichtId) || (korrektur && entwurf.schichtId !== s.schichtId) ? { opacity: 0.6 } : undefined} aria-disabled={sperrtSchicht(s.schichtId) || (korrektur && entwurf.schichtId !== s.schichtId) ? "true" : undefined}
                  title={!s.bestaetigt ? tt("Erst bestätigen, dann Kraftstoff anfragen") : sperrtSchicht(s.schichtId) ? tt(SCHICHT_BELEGT_TEXT) : undefined}
                  onClick={() => waehleSchicht(s)}>
                  <span className="kfs-sd"><b>{dateLabel(s.datum)}</b><em>{tt(DAYS[s.tag])}</em></span>
                  <span className="kfs-sm"><b>{s.baustelle}</b><span>{s.uhrzeit} · {s.funktion}</span></span>
                  {/* Bloc 17 : l'état de la porte se VOIT sur la carte. */}
                  {!s.bestaetigt && <span className="kf-chip rot"><KfIc n="warn" />{tt("nicht bestätigt")}</span>}{schonAngefragt(s.schichtId) && sperrtSchicht(s.schichtId) && <span className="kf-chip rot" data-anker="kraftstoff.schicht-gesperrt" title={tt(SCHICHT_BELEGT_TEXT)}><KfIc n="warn" />{tt("schon angefragt")}</span>}{!sperrtSchicht(s.schichtId) && schonAngefragt(s.schichtId) && <span className="kf-chip orange" data-anker="kraftstoff.schicht-schon-angefragt" title={tt("Für diese Schicht läuft schon eine Kraftstoff-Anfrage — eine zweite wird vom Manager als « Schicht schon bezahlt » geprüft")}><KfIc n="warn" />{tt("schon angefragt")}</span>}
                  {entwurf.schichtId === s.schichtId && <span className="kfs-check">✓</span>}
                </button>
              ))}
              {/* n°243 : « ramène à l'étape manquante » — le bouton portait le
                  mot « Meine Schichten » et appelait le MÊME handler que
                  « ‹ Zurück zu den Anträgen » : il ramenait à la grille des
                  demandes, où la confirmation ne se fait pas. Il emporte
                  maintenant l'ADRESSE de l'étape : la semaine et la Schicht à
                  confirmer, celle-là même que le MA vient de se voir refuser. */}
              {schichten.some((s) => !s.bestaetigt) && onZurBestaetigung && (() => {
                const ziel = bestaetigungsZiel(schichten, abgelehnt, new Date());
                return (
                  <button className="btn-ghost sm no-print" style={{ marginTop: 6 }}
                    onClick={() => onZurBestaetigung({ weekTag: ziel.weekTag, block: ziel.block, tag: ziel.tag })}>
                    <KfIc n="check" />{tt("Zur Bestätigung — Meine Schichten")}</button>
                );
              })()}
            </div>
            {entwurf.schichtId && gewaehlteSchicht && <FahrtenWahl tage={tageDerSchicht(zeitraum, gewaehlteSchicht)} bisSchichtId={entwurf.bisSchichtId} wegeJe={entwurf.wegeJe || {}} betragJeFahrt={betragJeFahrt} onChange={patch} />}{/* cs4n · Multi-Baustelle : « pour combien de chantiers » (Wortlaut 19.07) */}
            {entwurf.schichtId && schichten.length > 1 && (
              <div className="kfs-list" style={{ marginTop: 6 }}>
                <label className="lbl">{tt("Diese Fahrt/Tankfüllung diente auch (optional):")}</label>
                {schichten.filter((s) => s.schichtId !== entwurf.schichtId && !fahrten.some((f) => f.schichtId === s.schichtId)).map((s) => {
                  const on = (entwurf.baustellen || []).some((b) => b.schichtId === s.schichtId);
                  return (
                    <button key={s.schichtId} className={"kfs-schicht" + (on ? " on" : "")}
                      style={!s.bestaetigt ? { opacity: 0.6 } : undefined}
                      title={!s.bestaetigt ? tt("Erst bestätigen, dann Kraftstoff anfragen") : undefined}
                      onClick={() => { const cur = entwurf.baustellen || [];
                        // n°243 : DÉCOCHER reste toujours possible — on ne
                        // piège pas un choix fait avant que la Schicht ne
                        // perde sa confirmation.
                        if (!on && bestaetigungFehlt(s)) return;
                        patch({ baustellen: on ? cur.filter((b) => b.schichtId !== s.schichtId)
                          : [...cur, { schichtId: s.schichtId, baustelle: s.baustelle, tag: s.tag, datum: dateLabel(s.datum) }] }); }}>
                      <span className="kfs-sm"><b>{s.baustelle}</b><span>{dateLabel(s.datum)} · {s.uhrzeit}</span></span>
                      {!s.bestaetigt && <span className="kf-chip rot"><KfIc n="warn" />{tt("nicht bestätigt")}</span>}
                      {on && <span className="kfs-check">✓</span>}
                    </button>
                  );
                })}
                <div className="hint">{tt("Wähle weitere Baustellen, für die diese Fahrt/Tankfüllung war — sie werden für die Zuordnung berücksichtigt.")}</div>
              </div>
            )}
            </>
          ) : (
            <>
              <label className="lbl" {...bezug("kfa-1").lbl}>{(motivInfo(motivDerAnfrage(entwurf)) || {}).textPflicht !== false
                ? tt("Grund der Besonderheit (Pflicht)") : tt("Bemerkung zum Grund (optional)")}</label>
              <textarea {...bezug("kfa-1").feld} className="inp ta" rows={3} value={entwurf.besonderheitGrund}
                placeholder={tt("z. B. Material vom Lager zur Baustelle bringen …")}
                onChange={(e) => patch({ besonderheitGrund: e.target.value })} />
              <label className="lbl" {...bezug("kfa-2").lbl}>{tt("Ziel-Adresse")}{adrChip("ziel")}</label>
              <input {...bezug("kfa-2").feld} data-anker="kraftstoff.besonderheit-ziel" className="inp" value={entwurf.zielAdresse} list="kf-adr-liste"
                placeholder={tt("Wohin ging die Fahrt?")}
                onChange={(e) => { patch({ zielAdresse: e.target.value, zielQuelle: ZIEL_QUELLE.manuell }); adresseTippen(e.target.value);
                  pruefer.zuruecksetzen("ziel"); }}
                onBlur={(e) => { feldPruefen("ziel", entwurf.zielAdresse); adrAbgeschlossen("besonderheit-ziel")(e); }}
                onKeyDown={adrAbgeschlossen("besonderheit-ziel")} />
              <AdressVorschlag wert={entwurf.zielAdresse} signal={adrSuchSignal["besonderheit-ziel"] || 0} tt={tt}
                suchen={adresseSuchen} onUebernehmen={(a) => zielGeste({ zielAdresse: a, zielQuelle: ZIEL_QUELLE.manuell })} />
            </>
          )}
        </div>
      )}

      {/* ---- ② Startadresse — commune à Schicht ET Besonderheit (Wortlaut 18.07
             §118 : « meme dans le anfrage … pour les besonderheit le mitarbeiter
             doit pouvoir mettre son start adresse ») : cette étape s'affiche pour
             les deux types, le champ est donc toujours disponible. ---- */}
      {schritt === 2 && (
        <div className="kfs-body">
          <div className="kfs-t">{tt("Von wo startest du?")}</div>
          <label className="lbl" {...bezug("kfa-3").lbl}>{tt("Startadresse")}{adrChip("start")}</label>
          <input {...bezug("kfa-3").feld} data-anker="kraftstoff.start-adresse" className="inp" value={entwurf.startAdresse} list="kf-adr-liste"
            placeholder={tt("Straße Nr., PLZ Ort")}
            onChange={(e) => { patch({ startAdresse: e.target.value }); adresseTippen(e.target.value);
              setAdressStatus((s) => ({ ...s, start: null })); }}
            onBlur={(e) => { feldPruefen("start", entwurf.startAdresse); adrAbgeschlossen("start")(e); }}
            onKeyDown={adrAbgeschlossen("start")} />
          <AdressVorschlag wert={entwurf.startAdresse} signal={adrSuchSignal.start || 0} tt={tt}
            suchen={adresseSuchen} onUebernehmen={(a) => patch({ startAdresse: a })} />
          {startVorschlag(me) && clean(entwurf.startAdresse) !== startVorschlag(me) &&
            <button className="linkbtn mt" onClick={() => patch({ startAdresse: startVorschlag(me) })}>
              <KfIc n="back" />{tt("Adresse aus dem Profil übernehmen")}
            </button>}
          {startAbweichungAn() && startWeichtAb(entwurf.startAdresse, me && me.start) && (
            <div data-anker="kraftstoff.start-abweichung" style={{ marginTop: 8 }}>
              <div className="hint orange">{tt("Dein Start weicht von deiner Wohnadresse ab. Warum?")}</div>
              <div className="kfs-motive" role="radiogroup" aria-label={tt("Grund für abweichenden Start")}>
                {START_ABWEICHUNG_ARTEN.map((a) => {
                  const aktiv = (entwurf.startAbweichung || {}).art === a.id;
                  return (
                    <button key={a.id} type="button" role="radio" aria-checked={aktiv} data-anker={"kraftstoff.start-abweichung-" + a.id}
                      className={"kfs-motiv" + (aktiv ? " on" : "")}
                      onClick={() => patch({ startAbweichung: { ...(entwurf.startAbweichung || {}), art: a.id } })}>
                      {tt(a.label)}
                    </button>);
                })}
              </div>
              {(entwurf.startAbweichung || {}).art && (
                <>
                  <label className="lbl" style={{ marginTop: 8 }}>
                    {(entwurf.startAbweichung || {}).art === "sonstiges" ? tt("Grund (Pflicht)") : tt("Name der Unterkunft / Hinweis (optional)")}
                  </label>
                  <input className="inp" data-anker="kraftstoff.start-abweichung-grund" value={(entwurf.startAbweichung || {}).grund || ""}
                    placeholder={(entwurf.startAbweichung || {}).art === "sonstiges" ? tt("z. B. bei Familie übernachtet") : tt("z. B. Pension Rhein, Zimmer 4")}
                    onChange={(e) => patch({ startAbweichung: { ...(entwurf.startAbweichung || {}), grund: e.target.value } })} />
                </>
              )}
            </div>
          )}
          {/* n°76 : « au départ comme à l'arrivée » — le Ziel se saisit/
               complète ICI (prérempli depuis la Schicht), Straße + Ort Pflicht. */}
          <label className="lbl" {...bezug("kfa-4").lbl} style={{ marginTop: 8 }}>{tt("Ziel-Adresse (Straße + Ort)")}{adrChip("ziel")}</label>
          <input {...bezug("kfa-4").feld} data-anker="kraftstoff.ziel-adresse" className="inp" value={entwurf.zielAdresse} list="kf-adr-liste"
            placeholder={tt("z. B. Bahnhofstr. 5, 67346 Speyer")}
            onChange={(e) => { patch({ zielAdresse: e.target.value, zielQuelle: ZIEL_QUELLE.manuell }); adresseTippen(e.target.value);
              pruefer.zuruecksetzen("ziel"); }}
            onBlur={(e) => { feldPruefen("ziel", entwurf.zielAdresse); adrAbgeschlossen("schicht-ziel")(e); }}
            onKeyDown={adrAbgeschlossen("schicht-ziel")} />
          <AdressVorschlag wert={entwurf.zielAdresse} signal={adrSuchSignal["schicht-ziel"] || 0} tt={tt}
            suchen={adresseSuchen} onUebernehmen={(a) => zielGeste({ zielAdresse: a, zielQuelle: ZIEL_QUELLE.manuell })} />
          {/* Ordre de Proprietaire, 23.10 (§0 bis point 7, A3) : « ca doit proposer
              le treffpunkt qui est lier au chantier ». Un GESTE, jamais un
              remplissage silencieux — comme le bouton « Adresse aus dem
              Profil übernehmen » juste au-dessus. */}
          {!entwurf.besonderheit && entwurf.schichtInfo && (
            <TreffpunktUebernehmenKnopf
              vorschlag={treffpunktVorschlag({ baustelle: entwurf.schichtInfo.baustelle,
                schichten, aktuelleAdresse: entwurf.zielAdresse })}
              onUebernehmen={(a) => zielGeste({ zielAdresse: a, zielQuelle: ZIEL_QUELLE.treffpunkt })} />
          )}
          {!entwurf.besonderheit && entwurf.schichtId && (
            <ZielQuelleMarke quelle={entwurf.zielQuelle}
              tpRoh={(schichten.find((x) => x.schichtId === entwurf.schichtId) || {}).tp || ""}
              lauf={tpLauf && tpLauf.schichtId === entwurf.schichtId ? tpLauf : null} />
          )}
          {!entwurf.besonderheit && entwurf.schichtId && entwurf.zielQuelle === ZIEL_QUELLE.baustelle && !clean(entwurf.zielAdresse) && (
            <div className="hint" data-anker="kraftstoff.baustelle-ohne-adresse">   {/* HOTFIX TANK 07.12 : le nom du chantier n'est pas une adresse */}
              <KfIc n="warn" />{tt("Für diese Baustelle ist keine vollständige Adresse hinterlegt — bitte Straße + Ort eintragen.")}
            </div>
          )}
          {!entwurf.besonderheit && entwurf.schichtId && (
            <ZielBehaltenHinweis entwurf={entwurf}
              schicht={schichten.find((x) => x.schichtId === entwurf.schichtId) || null}
              onUebernehmen={(v) => zielGeste({ ...v, zielBehalten: false })} />
          )}
          <div className="hint">{tt("Vorausgefüllt aus dem Treffpunkt der Schicht (Wochenplan), sonst aus deinem Profil bzw. der Baustelle — Straße UND Ort sind Pflicht, sonst kann die Anfrage nicht gesendet werden.")}</div>
        </div>
      )}

      {/* ---- ③ Umwege ---- */}
      {schritt === 3 && (
        <div className="kfs-body">
          <div className="kfs-t">{tt("Gab es Umwege?")}</div>
          {!entwurf.umwege.length &&
            <div className="hint">{tt("Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.")}</div>}
          {entwurf.umwege.map((u, i) => (
            <div key={i} className={"kfs-umweg" + (umwegGueltig(u) ? "" : " miss")}>
              <div className="kfs-un">{tt("Umweg")} {i + 1}</div>
              <input className="inp" value={u.adresse} placeholder={tt("Adresse des Umwegs")} list="kf-adr-liste"
                onChange={(e) => { patch({ umwege: entwurf.umwege.map((x, j) => j === i ? { ...x, adresse: e.target.value } : x) });
                  adresseTippen(e.target.value); setAdressStatus((s) => ({ ...s, ["umweg" + i]: null })); }}
                onBlur={() => feldPruefen("umweg" + i, u.adresse)} />
              {adrChip("umweg" + i)}
              <input className="inp" value={u.grund} placeholder={tt("Warum dieser Umweg? (Pflicht)")}
                onChange={(e) => patch({ umwege: entwurf.umwege.map((x, j) => j === i ? { ...x, grund: e.target.value } : x) })} />
              {/* BUGS-947 S146-1 : les verdicts d adresse sont ranges sous
                  « umweg<index> ». Le filtre decalait les DETOURS et laissait
                  les verdicts en place : apres un retrait, le « geprüft » vert
                  du detour 2 se lisait a cote de l adresse du detour 3, jamais
                  verifiee — et l inverse, un « unbekannt » rouge sur une
                  adresse bonne. Les verdicts se decalent avec eux. */}
              <button className="linkbtn del" onClick={() => {
                patch({ umwege: entwurf.umwege.filter((_, j) => j !== i) });
                setAdressStatus((s) => umwegStatusOhne(s, i));
              }}>
                ✕ {tt("entfernen")}
              </button>
            </div>
          ))}
          <button className="btn-ghost sm" onClick={() => patch({ umwege: [...entwurf.umwege, { adresse: "", grund: "", km: null }] })}>
            + {tt("Umweg hinzufügen")}
          </button>
        </div>
      )}

      {/* ---- ④ Fahrzeug ---- */}
      {schritt === 4 && (
        <div className="kfs-body">
          <div className="kfs-t">{tt("Womit bist du gefahren?")}</div>
          {/* DÉCISION n°11 (05.09.2026) — LE REFUS EST EN TÊTE DE L'ÉTAPE, pas
              en note sous la ligne choisie : le tableau d'impact de S44 demande
              « refus visible AVANT le formulaire, motif nommé ». Même forme et
              MÊME CLASSE que la ligne du FahrzeugProtokollSheet (S44) : ⛔, le
              mot, la date — aucune classe neuve, aucune couleur neuve. */}
          {tuevSperre && (
            <div className="okrow warte"><KfIc n="warn" /><span>
              <b>{tuevSperre.kennzeichen ? tuevSperre.kennzeichen + " · " : ""}
                {tt(tuevSperre.wort)} {tuevSperre.datum}</b>
              {" — " + tt(tuevSperre.hinweis)}</span></div>
          )}
          <div className="kfs-opts">
            {[["auto", "car", "Auto"], ["bus", "car", "Bus"]].map(([typ, ic, lbl]) => (
              <button key={typ} className={"kfs-opt" + (entwurf.fahrzeugTyp === typ ? " on" : "")}
                onClick={() => patch({ fahrzeugTyp: typ, fahrzeugId: null })}>
                <KfIc n={ic} /><b>{tt(lbl)}</b>
              </button>
            ))}
          </div>
          {/* Wortlaut 18.07 §120 (« il doit choisir aussi librement sa voiture …
             alternativement ») : le MA choisit LIBREMENT son véhicule — celui qui
             lui est zugeordnet (⭐) OU n'importe quel autre du Fuhrpark (Auto/Bus).
             La liste montre TOUS les véhicules du type choisi, aucun n'est imposé. */}
          {(() => {
            const passend = fahrzeuge.filter((f) => (f.typ || "auto") === entwurf.fahrzeugTyp);
            if (!passend.length)
              return <div className="hint">{tt("Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.")}</div>;
            return (
              <div className="kfs-list">
                <label className="lbl">{tt("Fahrzeug frei wählen")}</label>
                {passend.map((f) => {
                  // DÉCISION n°11 (05.09.2026) — la ligne du véhicule interdit
                  // reste VISIBLE (il est là, devant l'homme, sur le parking :
                  // le cacher lui ferait croire à une panne de l'app) mais elle
                  // n'est plus CHOISISSABLE, et elle dit DEPUIS QUAND. Une
                  // seule source pour les deux étapes : `tuevAnfrageSperre`.
                  const fSperre = tuevAnfrageSperre(f);
                  return (
                  <button key={f.id} className={"kfs-schicht" + (entwurf.fahrzeugId === f.id ? " on" : "")}
                    disabled={!!fSperre}
                    // S38 (11.09.2026) — SOURCE UNIQUE : l'infobulle est
                    // composée avec les mêmes trois morceaux que la ligne
                    // affichée dans le bouton (`wort`, `datum`, `hinweis`).
                    title={fSperre ? `${tt(fSperre.wort)} ${fSperre.datum} — ${tt(fSperre.hinweis)}` : ""}
                    onClick={() => patch({ fahrzeugId: entwurf.fahrzeugId === f.id ? null : f.id })}>
                    <span className="kfs-sm">
                      <b>{f.kennzeichen}{f.name ? " · " + f.name : ""}{fSperre ? <> · <KfIc n="warn" />{tt("TÜV")}</> : ""}</b>
                      <span>
                        {f.verbrauch ? `${String(f.verbrauch).replace(".", ",")} l/100 km` : tt("Standard-Verbrauch")}
                        {f.mitarbeiterId === (me && me.id) ? <> · <KfIc n="spark" />{tt("Dir zugeordnet")}</> : ""}
                        {fSperre ? " · " + tt(fSperre.wort) + " " + fSperre.datum + " — " + tt(fSperre.hinweis) : ""}
                      </span>
                    </span>
                    {entwurf.fahrzeugId === f.id && <span className="kfs-check">✓</span>}
                  </button>
                  );
                })}
                {meinFahrzeug &&
                  <div className="hint"><KfIc n="spark" />{tt("ist dein zugeordnetes Fahrzeug — du kannst aber frei ein anderes wählen (Auto oder Bus).")}</div>}
              </div>
            );
          })()}
          <label className="lbl" {...bezug("kfa-5").lbl} style={{ marginTop: 6 }}>{tt("Oder privates Fahrzeug (nicht im Fuhrpark)")}</label>
          <input {...bezug("kfa-5").feld} className="inp" value={entwurf.privatFahrzeug}
            placeholder={tt("Kennzeichen / Bezeichnung")}
            onChange={(e) => patch({ privatFahrzeug: e.target.value, fahrzeugId: e.target.value ? null : entwurf.fahrzeugId })} />
          <div className="kfs-hr">
            <span className="lbl" style={{ margin: 0 }}>{tt("Hin & zurück?")}</span>
            <div className="kfs-opts sm2">
              <button className={"kfs-opt" + (entwurf.hinRueck ? " on" : "")} onClick={() => patch({ hinRueck: true })}>
                ⇄ <b>{tt("Hin & zurück")}</b>
              </button>
              <button className={"kfs-opt" + (!entwurf.hinRueck ? " on" : "")} onClick={() => patch({ hinRueck: false })}>
                → <b>{tt("Nur Hinfahrt")}</b>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---- ⑤ Récapitulatif + envoi ---- */}
      {schritt === 5 && (
        <div className="kfs-body">
          <div className="kfs-t">{tt("Alles prüfen & senden")}</div>
          <div className="kfs-recap">
            <div className="kf-row">
              <span className="kf-k">{entwurf.besonderheit ? <><KfIc n="spark" />{tt("Besonderheit")}</> : <><KfIc n="tool" />{tt("Schicht")}</>}</span>
              <span className="kf-v">
                {entwurf.besonderheit
                  ? (() => {
                    const m = motivInfo(motivDerAnfrage(entwurf));
                    const g = clean(entwurf.besonderheitGrund);
                    return [m ? tt(m.wort) : "", g && (!m || g !== m.wort) ? g : ""].filter(Boolean).join(" · ");
                  })()
                  : entwurf.schichtInfo && `${entwurf.schichtInfo.baustelle} · ${tt(entwurf.schichtInfo.tagLabel || "")} ${entwurf.schichtInfo.datum || ""} · ${entwurf.schichtInfo.uhrzeit || ""}`}
              </span>
            </div>
            <div className="kf-route">
              {routenPunkte(entwurf).map((p, i) => (
                <div key={i} className={"kf-pt " + p.art}>
                  <i>{p.art === "start" ? "●" : p.art === "ziel" ? "◉" : "○"}</i>
                  <span>{p.adresse}{p.grund ? (kfDesignAn() ? <em>{p.grund}</em> : <em> — {p.grund}</em>) : null}</span>
                </div>
              ))}
              {entwurf.hinRueck && <div className="kf-pt rueck"><i>↩</i><span>{tt("… und zurück")}</span></div>}
            </div>
            <div className="kf-row">
              <span className="kf-k"><KfIc n="car" />{tt("Fahrzeug")}</span>
              <span className="kf-v">
                {tt(entwurf.fahrzeugTyp === "bus" ? "Bus" : "Auto")}
                {fahrzeug ? ` · ${fahrzeug.kennzeichen}` : ""}
                {` · ${String(verbrauch).replace(".", ",")} l/100 km`}
                {/* 09.08 : l'avertissement survit jusqu'à l'écran d'envoi.
                   Il existait à l'étape ④, il disparaissait ici — sur l'écran
                   qui s'intitule pourtant « Alles prüfen & senden », le dernier
                   avant l'engagement. Un avertissement qui ne suit pas la
                   décision n'avertit que celui qui n'a pas encore décidé.
                   05.09.2026, DÉCISION n°11 : ce n'est plus un avertissement,
                   c'est un REFUS — il dit donc AUSSI depuis quand, comme les
                   trois autres portes du TÜV et du permis. */}
                {tuevSperre
                  ? <b className="kf-tuev-weg"> · <KfIc n="warn" />{tt(tuevSperre.wort)} {tuevSperre.datum}</b>
                  : null}
              </span>
            </div>
            <div className="kf-row">
              <span className="kf-k"><KfIc n="route" />{tt("km")}</span>
              <span className="kf-v">
                {routeLaedt ? tt("wird berechnet …")
                  : route && route.kmGesamt != null ? `≈ ${String(route.kmGesamt).replace(".", ",")} km`
                  : tt(kmOffenText(typeof navigator === "undefined" ? undefined : navigator.onLine))}
              </span>
            </div>
          </div>
          <div className="kf-vorschlag">
            <div className="kf-vt">{tt("Geschätzter Betrag")}</div>
            <div className="kf-vv">{vorschlag != null ? euro(vorschlag) : "—"}</div>
            <div className="kf-vh"><KfIc n="info" />{tt("Vorschlag — wird von der Disposition geprüft")}</div>{!entwurf.besonderheit && <KraftstoffPlanHinweis me={me} name={name} sd={sd} schichtId={entwurf.schichtId} vorschlag={betragJeFahrt} />}{mehrfach && <div className="kf-vh" data-testid="kf-vorschlag-fahrten">{wegeSumme(fahrten)} {tt("Fahrten")}{betragJeFahrt != null ? ` × ${euro(betragJeFahrt)}` : ""} · {fahrten.map((f) => f.datumIso ? dateLabel(new Date(f.datumIso + "T12:00:00")) : "").join(", ")}</div>}
            {/* L'écran DIT la tolérance que son chiffre contient (ordre du 24.10). */}
            {vorschlag != null && wegToleranz > 0 &&
              <div className="kf-vh">{wegToleranzHinweis(wegToleranz, tt)}</div>}
          </div>
          {/* n°139 : la liste, et le bouton qui NE DISPARAÎT PLUS — c'est sa
              disparition qui rendait le second document impossible. */}
          <div className="kfs-upl">
            {dateien.map((d, i) => (
              <span className="kfs-upok" key={`${d.name}|${i}`}><KfIc n="clip" />{d.name}
                <button aria-label={tt("Dokument entfernen")} className="linkbtn del" title={tt("Dokument entfernen")}
                  onClick={() => setDateien((alt) => alt.filter((_, k) => k !== i))}>✕</button></span>
            ))}
            {dateien.length < DATEIEN_MAX &&
              <button className="btn-ghost sm" onClick={() => dateiRef.current && dateiRef.current.click()}>
                <KfIc n="clip" />{dateien.length ? tt("Weiteres Dokument anhängen") : tt("Dokument anhängen (optional)")}
              </button>}
            <input ref={dateiRef} type="file" multiple accept="image/*,application/pdf" style={{ display: "none" }} onChange={dateiWaehlen} />
            {vorbereitung > 0 && <span className="kf-ocr laeuft" role="status">{tt(VORBEREITUNG_TEXT)}</span>}
          </div>
          {/* HOTFIX TANKBELEG 07.12 : ce champ n'est PAS le Tankbeleg — il se dépose après l'envoi de l'argent. */}
          <div className="hint">{tt(ANFRAGE_BELEG_HINWEIS)}</div>
          {/* DÉCISION n°11 (05.09.2026) — le refus se VOIT aussi ici, à la
              dernière ligne avant l'engagement, et le bouton devient inerte :
              un homme ne doit pas apprendre par un toast ce que l'écran
              pouvait lui dire avant son clic (même geste que le bouton
              « Übernahme verbindlich unterschreiben » du sheet S44). */}
          {tuevSperre && <div className="okrow warte"><KfIc n="warn" /><span>{tuevSperrZeile}</span></div>}
          {/* S38 (11.09.2026) — SOURCE UNIQUE : la même `tuevSperrZeile` que la
              ligne ⛔ au-dessus et que le message d'erreur du clic (l.262). */}
          <button data-anker="mitarbeiter-kraftstoff-anfrage" className="btn-prim" disabled={busy || !!tuevSperre || vorbereitung > 0} title={tuevSperre ? tuevSperrZeile : vorbereitung ? tt(VORBEREITUNG_TEXT) : ""} onClick={senden}>
            {busy ? tt("Wird gesendet …") : vorbereitung ? tt(VORBEREITUNG_TEXT) : korrektur ? <><KfIc n="tank" />{tt("Korrektur senden")}</> : <><KfIc n="tank" />{tt("Anfrage senden")}</>}
          </button>
        </div>
      )}

      {fehler && <div className="errbox">{tt(fehler)}</div>}

      {/* ---- Navigation ---- */}
      {schritt < 5 && (
        <div className="kfs-nav no-print" ref={navRef}>
          {schritt > 1 && <button className="btn-ghost" onClick={zurueck}>‹ {tt("Zurück")}</button>}
          <span className="grow" />
          <button className="btn-prim kfs-weiter" disabled={fehler === SCHICHT_BELEGT_TEXT} title={fehler === SCHICHT_BELEGT_TEXT ? tt("Erst eine freie Schicht wählen") : ""} onClick={weiter}>{tt("Weiter")} ›</button>
        </div>
      )}
      {schritt === 5 && (
        <div className="kfs-nav no-print" ref={navRef}>
          <button className="btn-ghost" onClick={zurueck}>‹ {tt("Zurück")}</button>
        </div>
      )}
    </div>
  );
}
