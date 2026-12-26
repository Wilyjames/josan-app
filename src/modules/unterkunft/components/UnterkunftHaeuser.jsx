// ============================================================
//  VUE ② — UNTERKÜNFTE (Konzept 07.08 §9.2) : la liste des maisons.
//  Anlegen, ändern, Belegungen par personne (périodes réglables, noms
//  libres), Zahlungsstand legacy, statut décidé (Aktiv/Voll/Nicht
//  verfügbar/Beendet) et type. La 🏠 de l'Einsatztabelle et le
//  Statistiker lisent ce qui s'écrit ici.
// ============================================================
import { folgeFuer, folgeTun, folgeWennSchwer } from "../../zwillingFolgen/folge.js";   // JUMEAU-2 25.12 : was die Geste auslöst, und die Lösung
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useState, useRef, useEffect } from "react"; import { gleichzeitigAn, istGleichzeitig } from "../../fuhrpark/gleichzeitig.js"; import GleichzeitigFrage from "../../fuhrpark/components/GleichzeitigFrage.jsx"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import HausFotos1225 from "./HausFotos1225.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx";   // 24.12 : « Verbunden » sur la carte (josan:zwilling_eins_1223)
import { tt } from "../../../i18n.js"; import MonatFeld from "../../../components/MonatFeld.jsx";   // N4 (13.12, app-B BAS) : plus de type="month" natif
import { euro, gleicherName } from "../../../lib/format.js"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js";   // EXT-15 : Büro-Personal steht nicht zur Belegung
import { monthKey, heuteIso as heute } from "../../../lib/dates.js";
// 05.09.2026 · S54 — la carte encaisse par la porte qui COMPTE : quand une
// échéance (§5D) tient le mois, le versement entre par elle.
import { unterkunftRepository, unterkunftZahlungRepository } from "../repository.js";
import { aufenthaltRepository, aufenthaltKuenftig } from "../aufenthaltEntfernen.js";
import { unterkunftMitVertragAnlegen, vertragZurFiche, lebenderVertrag, hausAenderungGegenBasis, vertragsfelderAusVertrag, vertragsPeriodeFehler } from "../anlegenMitVertrag.js"; import { KOLLISION_MELDUNG } from "../../../lib/storage.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
// 03.09.2026, agents (R13 · batterie V10, axe A1) — LA MATRICE D'ECRITURE,
// lue par l'ECRAN et non plus seulement par UNE commande sur six.
import { darfSchreiben } from "../../../lib/roles.js"; import Papierkorb1224 from "./Papierkorb1224.jsx"; import { KORB_SATZ, papierkorbAn } from "../papierkorb1224.js";
// ============================================================
//  13.08 · DÉFAUT n°124 — LES FENÊTRES SYSTÈME ÉTAIENT REVENUES.
//
//  Décision du 10.08, écrite dans App.jsx : la boîte de la maison « remplace
//  les fenêtres système — invisibles en WebView native, incapables de dire ce
//  qu'on perd, et validées d'un geste distrait ».
//
//  Trouvé en finissant S-150 : dix `prompt()` subsistaient, TOUS dans
//  Unterkunft et Fahrgemeinschaft — les deux modules nés les 07 et 08.08,
//  après que la règle a été posée ailleurs. Même motif que le n°121 : un
//  module né après la règle ne l'apprend pas tout seul.
//
//  Mesuré : cliquer « 🗑 Löschen » sur un logement ne faisait RIEN. Le
//  `prompt()` ne s'ouvrait pas, et rien ne le disait. Sur une suppression,
//  c'est le pire des silences.
// ============================================================
import { frage } from "../../../lib/frage.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { UNTERKUNFT_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »

// ============================================================
//  BUGS-947 · LA MOITIE ECRAN DE L'IDIOME D'IDEMPOTENCE, POUR LE LOYER.
//
//  `unterkunftRepository.zahlungErfassen` EMPILE sur `zahlungen` : rejoue,
//  le geste encaisse le loyer DEUX FOIS. Sa moitie magasin refuse desormais
//  une clef deja vue — mais une garde de magasin seule ne garde rien contre
//  un double clic NU : sans clef, les deux appels se ressemblent. La clef
//  est donc frappee ici, par l'emetteur.
//
//  ET ELLE EST FRAPPEE AU NIVEAU MODULE, PAS DANS LE RENDU. C'est la moitie
//  difficile de l'idiome : `react-hooks/purity` interdit d'appeler
//  `Math.random()` dans le corps d'un composant, et la reparation naturelle
//  — frapper la clef au rendu — DETRUIT la garde en silence, parce qu'un
//  rendu de plus donne une clef de plus et que deux appels portent alors
//  deux clefs differentes. Le lint passerait au vert et la garde serait
//  morte. Une fabrique au niveau module, appelee depuis le geste et retenue
//  dans un `ref`, satisfait les deux.
//
//  Modele : `kanalRepository.senden` / `SakraKanal.jsx` (L09), et
//  `StellungnahmeBereich.jsx` l.43 dans ce lot.
// ============================================================
const neuerZahlungsRuf = () => "r-uk-zahlung-" + Math.random().toString(36).slice(2, 12); const neuerBelegRuf = () => "r-uk-beleg-" + Math.random().toString(36).slice(2, 12);   // 26.10 : la même garde pour « Einquartieren »

import { belegungAm, auslastungAm, kostenJeKopf, koepfeAm, zahlungsStand,
  unterkunftStatus, UNTERKUNFT_STATUS, kapazitaetsBilanz,   // UK-06 : UNTERKUNFT_TYPEN n'est plus lu ici
  belegungsAnzeige, monatsKostenAm, mieteAnzeige, mitVorlaeufigenBelegungen, offeneVorlaeufige, vertragsZeitraum,
  // 04.09.2026, ronde ABC — décision C1 : les lits nommés (B1…Bn par défaut).
  bettenNamen,
  // 05.09.2026 · S98 — la colonne 🛏 lit le conflit de la MÊME autorité que
  // le repository, et le DIT avec la même phrase : une seule définition du
  // chevauchement, une seule façon de le raconter à l'écran.
  bettKonflikte, bettKonfliktSatz,
  // 05.09.2026 · S53 — et la MÊME question une maison plus loin : la tête
  // dort-elle déjà ailleurs ces nuits-là ? Deux loyers pour un corps.
  hausKonflikte, hausKonfliktSatz,
  // 05.09.2026 · S54 — le RESTE du mois et l'échéance qui le tient : la
  // boîte d'encaissement de la carte ne fait plus d'arithmétique à elle.
  restMieteFuerMonat, faelligkeitFuerMonat, datumDe } from "../logic.js"; import { zahlungTeileFuer, einmal, zahlDe } from "../schirmRegeln.js";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ 
const FORM_LEER = { name: "", typ: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "",
  kostenMonat: "", vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" };

// ============================================================
//  TEST 15 · DÉFAUT n°176 — UN LOGEMENT NE SE CORRIGEAIT JAMAIS.
//
//  Ces douze champs n'existaient QUE dans le formulaire de création. Sur une
//  Unterkunft déjà enregistrée, la carte n'offrait aucun champ : deux dates
//  d'occupation, un select de statut, et c'est tout. Adresse, chantier, km,
//  places, loyer, contrat, contact, propriétaire, remarques — saisis une
//  fois, faux pour toujours.
//
//  CAUSE, famille (iii) — le déclencheur manquant. `unterkunftRepository.
//  aendern(id, patch, akteur)` accepte N'IMPORTE QUEL champ, valide le
//  résultat, préserve occupations et paiements, et journalise « geaendert »
//  avec la liste des champs touchés. La porte était prête ; deux boutons
//  seulement l'ouvraient — `entfernungKm` et `status`.
//
//  Le dépôt le SAVAIT : le commentaire du n°100, vingt lignes plus bas,
//  écrit « un champ que plus aucun écran ne peut renseigner après la
//  création ». On avait soigné le symptôme (lire le loyer dans le contrat)
//  et laissé la cause.
//
//  CE QUE ÇA COÛTAIT : une faute de frappe dans une adresse rendait le
//  logement faux à vie — et avec lui la distance, le besoin en lits, les
//  coûts par tête. La seule issue était « 🗑 Löschen » puis recréer, ce qui
//  emmène les Zuordnungen. Corriger une virgule coûtait l'historique.
//
//  Un seul jeu de champs sert désormais aux deux gestes : ce qu'on peut
//  saisir, on peut le corriger.
// ============================================================
export function UkFelder({ werte, setzen, baustellen, kmBerechnen, toast, id, vertragGesperrt = false, zuVertraegen = null }) {
  const f = (k) => (e) => setzen({ ...werte, [k]: e.target.value });
  // R35 · U4″ : un bail vivant tient loyer et terme — la fiche ne les réécrit pas.
  const gesperrt = vertragGesperrt ? { disabled: true, title: tt("Miete ändern → Verträge & Zahlungen (neuer Vertrag ab Datum)") } : {};
  return (
    <>
      <label>{tt("Name")}
        <input className="inp" value={werte.name} onChange={f("name")} /></label>
      {/* UK-06 (ordre du propriétaire du 24.10.2026) : le menu « Typ » quitte la fiche maison.
          `typ` reste dans le magasin et dans UNTERKUNFT_TYPEN (logic.js l.1134) : les maisons déjà
          renseignées gardent leur valeur, plus personne ne la saisit ni ne la lit à l'écran. */}
      <label className="f2">{tt("Adresse")}
        <input className="inp" value={werte.adresse} onChange={f("adresse")} /></label>
      <label>{tt("Baustelle")}
        <input className="inp" list={`uk-baustellen-${id}`} value={werte.baustelle} onChange={f("baustelle")} /></label>
      <datalist id={`uk-baustellen-${id}`}>{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
      <label>{tt("km")}
        <ZahlFeld className="inp" value={werte.entfernungKm} onChange={f("entfernungKm")} /></label>
      <label>{tt("Plätze")}
        <input className="inp" type="number" value={werte.plaetze} onChange={f("plaetze")} /></label>
      <label>{tt("€/Monat")}
        <ZahlFeld className="inp" value={werte.kostenMonat} onChange={f("kostenMonat")} {...gesperrt} /></label>
      <label>{tt("Vertrag von")}
        <DatumFeld className="inp" value={werte.vertragsBeginn} onChange={f("vertragsBeginn")} {...gesperrt} /></label>
      <label>{tt("bis")}
        <DatumFeld className="inp" value={werte.vertragsEnde} onChange={f("vertragsEnde")} {...gesperrt} /></label>
      {vertragGesperrt && <div className="hint f2" data-anker="unterkunft.haeuser.aendern.vertrag-gesperrt">
        {zeichen("🔒")} {tt("Miete ändern → Verträge & Zahlungen (neuer Vertrag ab Datum)")}
        {zuVertraegen && <> · <button className="btn-ghost sm" onClick={zuVertraegen}>{zeichen("📄")} {tt("Verträge & Zahlungen")}</button></>}
      </div>}
      <label>{tt("Kontakt (Tel./E-Mail)")}
        <input className="inp" value={werte.kontakt} onChange={f("kontakt")} /></label>
      <label>{tt("Eigentümer")}
        <input className="inp" value={werte.eigentuemer} onChange={f("eigentuemer")} /></label>
      {/* 04.09.2026, règle (3) de Proprietaire · audit des champs, territoire 3 :
          le `f2` annonce la DOUBLE largeur d'un champ où l'on écrit une
          remarque — il lui manquait la hauteur. Une remarque de logement
          (« Schlüssel beim Nachbarn, Heizung defekt ») n'est pas un mot. */}
      <label className="f2">{tt("Bemerkungen")}
        <textarea className="inp ta" rows={3} value={werte.notiz} onChange={f("notiz")} /></label>
      <div className="fakt">
        <button className="btn-ghost sm" title={tt("Entfernung Unterkunft → Baustelle automatisch berechnen (OpenStreetMap-Route)")}
          onClick={async () => {
            try {
              const km = await kmBerechnen(werte.adresse, werte.baustelle);
              setzen({ ...werte, entfernungKm: km });
              toast && toast(tt("Entfernung berechnet:") + " " + zahlDe(km) + " km");
            } catch (e) { toast && toast(e.message, "err"); }
          }}>🌍 {tt("km berechnen")}</button>
      </div>
    </>
  );
}

/** Les champs corrigeables d'un logement, tels qu'on les lui a saisis. */
const felderVon = (u) => ({
  name: u.name || "", typ: u.typ || "", adresse: u.adresse || "",
  baustelle: u.baustelle || "", entfernungKm: u.entfernungKm ?? "",
  plaetze: u.plaetze ?? "", kostenMonat: u.kostenMonat ?? "",
  vertragsBeginn: u.vertragsBeginn || "", vertragsEnde: u.vertragsEnde || "",
  kontakt: u.kontakt || "", eigentuemer: u.eigentuemer || "", notiz: u.notiz || "",
});

const STATUS_FARBE = { Aktiv: "green", Voll: "blue", "Nicht verfügbar": "amber", Beendet: "red" };

export default function UnterkunftHaeuser({ unterkuenfte = [], zuordnungen = [],
  zahlungen = [], vertraege = [], mitarbeiter = [], baustellen = [], baustellenAdr = {}, toast,
  akteur = "Verwaltung", drole = "verwaltung", schreibRechte = null,   /* UK-07 (08-B7) : la surcharge des Stammdaten, AUS unterkunft:schreibrechte */
  // 04.09.2026, audit C-10 — la maison qu'une alerte de l'Übersicht a
  // désignée. C'est un FOCUS, pas un filtre de recherche : il s'annonce en
  // toutes lettres et se lève d'un clic, sinon on croit la liste vidée.
  fokusHaus = null, fokusLoeschen = null, zuVertraegen = null }) {   // R35 U4″ : le lien vers « Verträge & Zahlungen »
  // ============================================================
  //  03.09.2026, agents (R13 · batterie V10, axe A1) — UN MENU OUVERT ET
  //  UNE MAIN LIBRE : L'INVERSE DU DEFAUT HABITUEL, AUSSI GRAVE.
  //
  //  DEUX MATRICES, DEUX REPONSES. `DISPO_ALLOW` (roles.js l.152 et l.176)
  //  laisse `teamleiter` ET `fahrgemeinschaft` OUVRIR cet ecran ;
  //  `SCHREIB_BEREICHE.unterkunft` (l.702) ne donne le droit d'ECRIRE qu'a
  //  master · chefin · einsatzleiter · verwaltung · unterkunft. Une SEULE
  //  des six portes de cet ecran consultait la seconde matrice : le Befehl
  //  `unterkunftZuordnen` (befehle.metier.js l.168, « rechte.fehler
  //  ("unterkunft", drole) »), pour le seul « einquartieren ». Les cinq
  //  autres — ✏️ Aendern, 💶 Zahlung erfassen, le statut, la creation, et
  //  surtout 🗑 Loeschen — appelaient le repository EN DIRECT.
  //
  //  MESURE (banc A1 ②, ecran RENDU) : le meme HTML sort pour `verwaltung`
  //  et pour un profil sans droit d'ecriture — bouton « 🗑 Loeschen »
  //  compris. Un Teamleiter pouvait donc supprimer une maison (cascade des
  //  Zuordnungen, cloches retirees) et encaisser un loyer, alors que la
  //  matrice du domaine le lui refuse. Le commentaire de roles.js l.699 dit
  //  le defaut symetrique — « un menu ouvert, une main liee » ; ici la main
  //  etait libre.
  //
  //  LE DROIT EST UNE REGLE, PAS UNE LISTE DE PROFILS RECOPIEE : il vient de
  //  la matrice, une seule fois, et les gestes d'ecriture s'effacent quand
  //  elle dit non. LA LECTURE NE CHANGE PAS — la maison, ses occupants et
  //  son etat de paiement restent lisibles pour qui a le menu.
  // ============================================================
  const darfIchSchreiben = darfSchreiben("unterkunft", drole, schreibRechte);
  // Wortlaut 47.6 : la distance se CALCULE (géocodage + route) — le champ
  // reste éditable, le calcul est une offre, pas une vérité imposée.
  // ============================================================
  //  TEST 15 · DÉFAUT n°175 — ON GÉOCODAIT LE NOM DU CHANTIER.
  //
  //  `baustellenAdr[baustelle] || baustelle` : faute d'adresse, on envoyait
  //  au service de géocodage le NOM du chantier — « T12-C ». Mesuré en
  //  production le 16.08 : la carte de l'Unterkunft affichait « 🌍 482.8 km »
  //  entre Speyer et… ce que le service a bien voulu comprendre de « T12-C ».
  //  Un chiffre inventé, écrit comme un fait, avec son icône et sans réserve
  //  — et il nourrit la décision « qui a besoin d'un lit » puis les coûts.
  //
  //  Le reste de l'app ne fait jamais ça : `fehlendeStrecken` refuse de
  //  calculer un trajet depuis une adresse absente (« sans adresse, rien à
  //  calculer »), et le tableau des besoins affiche « ADRESSEN PRÜFEN »
  //  plutôt que de deviner. Ici le même manque était comblé par un pari.
  //
  //  CAUSE, famille (i) — une porte de trop, à l'envers : le repli `||` a
  //  transformé « je n'ai pas l'adresse » en « prends ça à la place ».
  //  On refuse désormais AVANT l'appel, en disant quoi faire.
  // ============================================================
  const kmBerechnen = async (adresse, baustelle) => {
    const { distanceKm } = await import("../../../lib/geo.js");
    if (!adresse) throw new Error(tt("Adresse der Unterkunft angeben"));
    if (!baustelle) throw new Error(tt("Baustelle angeben"));
    const ziel = baustellenAdresse(baustellenAdr, baustelle);
    if (!ziel) throw new Error(tt("Für diese Baustelle ist keine Adresse hinterlegt"));
    const km = await distanceKm(adresse, ziel);
    if (km == null) throw new Error("Adresse nicht gefunden — km bitte von Hand eintragen");
    return km;
  };
  const [form, setForm] = useState(FORM_LEER);
  const [aendern, setAendern] = useState(null); // n°176 : { id, ...felder }
  const [beleg, setBeleg] = useState(null);     // { unterkunftId, wer, von, bis }
  const [zahlung, setZahlung] = useState(null); // { unterkunftId, monat, betrag }
  //  La clef du geste en cours : frappee a la demande par la fabrique du
  //  module, retenue hors du rendu, EFFACEE AU SUCCES SEULEMENT. Vide =
  //  aucun geste en vol.
  const [vorlaeufige, setVorlaeufige] = useState([]);   // R34 : séjours posés, pas encore relus
  const zahlungRufRef = useRef(""); const zahlungTeileRef = useRef({ ruf: "", teile: [] }); const aendernLaeuftRef = useRef({}); const [gzU, setGzU] = useState(null); const [gzUNochmal, setGzUNochmal] = useState(0); useEffect(() => { if (gzUNochmal) aenderungSpeichern(); }, [gzUNochmal]); const gzUWahl = (feld, wahl) => { const k = (gzU || []).find((x) => x.feld === feld); if (!k) return; if (wahl === "server") setAendern((a) => (a ? { ...a, [feld]: typeof k.server === "number" ? String(k.server) : (k.server ?? "") } : a)); else setAendern((a) => (a ? { ...a, gzBehalten: [...(a.gzBehalten || []), feld] } : a)); const rest = gzU.filter((x) => x.feld !== feld); setGzU(rest.length ? rest : null); if (!rest.length) setGzUNochmal((n) => n + 1); };   /* fix:fuhrpark_gleichzeitig_1218 (AUS : jamais lu) */ const belegRufRef = useRef("");   // 26.10 : un double clic sur « Einquartieren » ne pose plus deux séjours

  const anlegen = async () => {
    try {
      // R34 · U4 : la maison ET son bail, quand la fiche en décrit un.
      const { vertrag, vertragFehler } = await unterkunftMitVertragAnlegen(form, akteur);
      if (vertragFehler) { toast && toast(`${tt("Unterkunft angelegt — Vertrag NICHT angelegt:")} ${vertragFehler}`, "err"); return; }
      setForm(FORM_LEER);
      toast && toast(tt("Unterkunft angelegt ✓") + (vertrag ? " · " + tt("Vertrag angelegt ✓") : ""));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const belegen = async () => {
    // R34 — le séjour se voit tout de suite (provisoire, jusqu'à ce que la
    // lecture le porte) ; un refus le retire.
    let ruf = "";
    try {
      // Wortlaut 45 : le nom s'écrit LIBREMENT — s'il correspond à un
      // Mitarbeiter connu, on garde aussi son id (la 🏠 du plan matche par id OU nom).
      //
      // n°319 — et « correspond » se dit ICI comme partout ailleurs dans le
      // module. Ce `find` comparait à l'octet près pendant que `tagSetzen`
      // (repository.js) et `maUnterkunftAm` (logic.js) normalisaient les
      // espaces : un salarié connu, saisi avec un espace en trop dans un
      // champ que l'écran annonce LIBRE, tombait dans la branche « sans
      // compte » — jamais prévenu de son logement, et une cloche
      // `uk-belegt-namenlos` irrétractable posée à sa place.
      const ma = mitarbeiter.find((m) => gleicherName(m.name, beleg.wer)); if (!belegRufRef.current) belegRufRef.current = neuerBelegRuf();
      ruf = belegRufRef.current;
      setVorlaeufige((l) => [...l.filter((v) => v.belegung.clientRequestId !== ruf), { unterkunftId: beleg.unterkunftId,
        belegung: { maId: (ma && ma.id) || null, name: beleg.wer, von: beleg.von, bis: beleg.bis || "", bett: beleg.bett || "",
          clientRequestId: ruf } }]);
      const { auswirkungen, ergebnis } = await unterkunftZuordnen({
        unterkunftId: beleg.unterkunftId, akteur, drole,
        // C1 : le lit voyage avec le séjour. `unterkunftZuordnen` (befehle.metier)
        // transmet la Belegung telle quelle — rien à changer côté lib.
        belegung: { maId: (ma && ma.id) || null, name: beleg.wer, von: beleg.von,
          bis: beleg.bis || "", bett: beleg.bett || "", clientRequestId: belegRufRef.current } });
      setBeleg(null); belegRufRef.current = "";
      const k = auswirkungen.find((a) => a.was === "kosten");
      // ============================================================
      //  05.09.2026 · S98 — LE MÊME TOAST POUR DEUX GESTES OPPOSÉS.
      //
      //  Mesuré à l'écran : B1 donné à Marlène (14→18.09), puis LE MÊME B1,
      //  LES MÊMES nuits, donné à Ibrahim — « Belegt ✓ · … », mot pour mot
      //  le même toast, pas un mot du conflit. Le repository écrivait
      //  pourtant sa ligne de Verlauf et sonnait le profil Unterkunft depuis
      //  le 04.09 (décision C1) : c'est l'ÉCRAN qui avalait le fait. Un
      //  avertissement que l'auteur du geste ne voit pas ne l'avertit pas.
      //
      //  Règle 15 (Proprietaire, 04.09) tenue : ALERTE, JAMAIS BLOCAGE. Le séjour
      //  est écrit, il n'est pas refusé — on le DIT, en `warn`, pour que les
      //  deux gestes cessent de se ressembler.
      // ============================================================
      const dbl = auswirkungen.find((a) => a.was === "bett_doppelt");
      // ============================================================
      //  05.09.2026 · S53 — LE DOUBLE LOYER, DIT AU GESTE.
      //
      //  Mesuré à l'écran : deux têtes einquartiert à la Rosenstraße
      //  14→18.09 alors qu'elles occupent le Lindenweg 14→30.09. Toast
      //  « Belegt ✓ », rien d'autre — et le mesureur a dû se demander si le
      //  doublon venait de SON geste : l'écran ne tranchait pas.
      //
      //  La maison doublée passe AVANT le lit doublé : elle coûte un loyer
      //  entier là où l'autre coûte une place. Règle 15 — on le DIT, on
      //  n'a rien refusé : le séjour est écrit.
      // ============================================================
      const hdbl = auswirkungen.find((a) => a.was === "haus_doppelt");
      if (hdbl) toast && toast(hausKonfliktSatz(hdbl.konflikte), "warn");
      else if (ergebnis && (ergebnis.selbstWarnung || ergebnis.platzWarnung)) toast && toast(tt(ergebnis.selbstWarnung || ergebnis.platzWarnung), "warn");   // PR-dispo-c-09 : le même homme deux fois, la maison pleine — dits au geste (règle 15)
      else if (dbl) toast && toast(bettKonfliktSatz(dbl.bett, dbl.konflikte), "warn");
      else toast && toast(tt("Belegt ✓") + (k ? " · " + tt(k.text) : ""));
    } catch (e) { if (ruf) setVorlaeufige((l) => l.filter((v) => v.belegung.clientRequestId !== ruf)); toast && toast(e.message, "err"); }
  };
  // R33 — LES CELLULES DE DATE SUIVENT LA DONNÉE. `DatumFeld` non contrôlé
  // ne lit `defaultValue` qu'au montage : après « ↩ zieht heute aus » ou
  // « ↺ Auszug zurücknehmen » le calque disait encore l'ancienne date (et un
  // champ déjà touché pouvait la réécrire au blur suivant). La clef porte la
  // date — elle remonte au changement ; un refus remonte aussi la cellule
  // pour qu'elle reprenne la valeur gardée.
  const [neuZeichnen, setNeuZeichnen] = useState(0);
  const periodeSetzen = async (u, b, feld, wert) => {
    const fo = await folgeWennSchwer("uk_periode", { id: u.id, belegungId: b.id, feld, wert }, "Ändern"); if (fo && !await frage({ folgen: fo, gefahr: false, titel: tt("Zeitraum ändern?"), text: `${b.name || ""} · ${u.name || ""} · ${tt(feld)} ${datumDe(wert) || tt("offen")}`, okLabel: tt("Ändern") })) { setNeuZeichnen((n) => n + 1); return; }
    try {
      // S98 : déplacer les dates peut créer le même chevauchement que la
      // saisie initiale — même phrase, même absence de refus (règle 15).
      const nb = await unterkunftRepository.belegungAendern(u.id, b.id, { [feld]: wert }, akteur);
      // S53 : c'est ICI que le déplacement se termine — on borne le séjour
      // d'ici après avoir logé là-bas. Tant que les deux se chevauchent,
      // l'écran le dit ; dès que le `bis` recule, le toast redevient neutre
      // et la cloche part (repository) : l'avis meurt avec son problème.
      if (nb && nb.hausWarnung) toast && toast(hausKonfliktSatz(nb.hausKonflikte), "warn");
      else if (nb && nb.bettWarnung) toast && toast(bettKonfliktSatz(nb.bett, nb.bettKonflikte), "warn");
      else toast && toast(tt("Periode angepasst ✓")); folgeTun(fo);
    } catch (e) { toast && toast(e.message, "err"); setNeuZeichnen((n) => n + 1); }
  };
  // n°176 — la correction. `aendern` valide, préserve occupations et
  // paiements, et journalise les champs touchés : on n'envoie que ce qui a
  // VRAIMENT changé, pour que le Verlauf dise « adresse » et non les douze.
  const aenderungSpeichern = () => einmal(aendernLaeuftRef, "aendern", async () => {   // MOD-1111 : deux appuis avant la réponse écrivaient deux fois
    const u = unterkuenfte.find((x) => x.id === aendern.id);
    if (!u) { setAendern(null); return; }
    const alt = felderVon(u);
    // PR-dispo-c-10 (r28) : contre la PHOTO D'OUVERTURE (`aendern.basis`), pas contre la maison fraîche ; collision nommée
    const frisch = { ...alt, ...vertragsfelderAusVertrag(lebenderVertrag(u.id, vertraege)) };
    const { patch, kollision } = hausAenderungGegenBasis(aendern.basis || frisch, frisch, aendern, { vertragGesperrt: !!lebenderVertrag(u.id, vertraege) });   // R35 U4″ : un bail vivant ne se réécrit pas d'ici
    if (kollision.length) { toast && toast(tt(KOLLISION_MELDUNG), "err"); setAendern({ id: u.id, ...frisch, basis: frisch }); return; }
    if (!Object.keys(patch).length) { setAendern(null); toast && toast(tt("Nichts geändert")); return; } const periodeFehler = vertragsPeriodeFehler(alt, patch); if (periodeFehler) { toast && toast(tt(periodeFehler), "err"); return; }   // P069-03 · porte « Ändern » : refus avant écriture, saisie gardée
    try {
      await unterkunftRepository.aendern(aendern.id, patch, akteur, ...(gleichzeitigAn() ? [{ basis: aendern.basis || frisch, behalten: aendern.gzBehalten || [] }] : [])); if (gleichzeitigAn()) setGzU(null);
      // R34 · U4′ : la fiche corrigée qui décrit un bail le pose, une fois.
      const vertrag = await vertragZurFiche(u, aendern, akteur, vertraege);
      setAendern(null);
      toast && toast(tt("Unterkunft geändert ✓") + " · " + Object.keys(patch).length + " " + tt("Feld(er)")
        + (vertrag && !vertraege.some((x) => x && x.id === vertrag.id) ? " · " + tt("Vertrag angelegt ✓") : ""));
    } catch (e) { if (gleichzeitigAn() && istGleichzeitig(e)) setGzU(e.gleichzeitig); toast && toast(e.message, "err"); }
  });
  // ============================================================
  //  05.09.2026 · S54 — LA CARTE ENCAISSAIT DANS UN COMPTEUR QUE
  //  PERSONNE NE LIT.
  //
  //  `zahlungsStand` ignore un paiement legacy posé sur un mois DÉJÀ tenu
  //  par une échéance (§5D) — « ce serait un doublon ». Or cette boîte
  //  écrivait toujours par la porte legacy : 900,00 € encaissés sur un mois
  //  planifié faisaient une pastille, et le tableau du dessous continuait
  //  d'annoncer le mois OFFEN au Soll entier. De l'argent reçu, tracé au
  //  Verlauf, et invisible de tous les compteurs — jusqu'au second
  //  versement du même loyer.
  //
  //  Le geste ne change pas, sa porte oui : quand une échéance tient le
  //  mois, le versement entre par elle (`erfassen` AJOUTE, l'acompte fait
  //  un Teilbezahlt, le solde un Bezahlt). Sans échéance, la porte legacy
  //  reste — une maison sans plan doit pouvoir encaisser.
  // ============================================================
  const zahlungSpeichern = async () => {
    try {
      const haus = unterkuenfte.find((x) => x.id === zahlung.unterkunftId);
      const faellig = faelligkeitFuerMonat(haus, zahlung.monat, zahlungen);
      if (!zahlungRufRef.current) zahlungRufRef.current = neuerZahlungsRuf(); const ruf = zahlungRufRef.current; const verteilt = zahlungTeileFuer(zahlungTeileRef.current, ruf, zahlungen, zahlung.unterkunftId, zahlung.monat, +zahlung.betrag); zahlungTeileRef.current = verteilt.cache; const teile = verteilt.teile;   // MOD-1111 ; REV-1111 : le montant corrigé refait la répartition
      // PR-verw-c-05 : l'Ist AFFICHÉ part avec chaque versement ; une échéance
      // soldée demande une confirmation nommée au lieu d'encaisser en silence.
      const einzahlen = async (zid, betrag, rufKey) => {
        const basis = { betrag, clientRequestId: rufKey, erwartetIst: +((zahlungen || []).find((x) => x && x.id === zid) || {}).betragIst || 0 };
        try { await unterkunftZahlungRepository.erfassen(zid, basis, akteur); }
        catch (e) {
          if (!e || e.code !== "bereits_bezahlt") throw e;
          const b = await frage({ titel: tt("Bereits bezahlt — trotzdem erfassen?"), text: `${datumDe(zahlung.monat)} · ${tt("Überzahlung")}`,
            okLabel: tt("Trotzdem erfassen") });
          if (!b || !b.ok) { const s = new Error(tt("Nicht erfasst.")); s.still = true; throw s; }
          await unterkunftZahlungRepository.erfassen(zid, { ...basis, ueberzahlungBestaetigt: true }, akteur);
        }
      };
      if (faellig && teile.some((t) => t.id !== faellig.id)) for (const t of teile) await einzahlen(t.id, t.betrag, ruf + ":" + t.id); else if (faellig) await einzahlen(faellig.id, +zahlung.betrag, zahlungRufRef.current);
      else await unterkunftRepository.zahlungErfassen(zahlung.unterkunftId,
        { monat: zahlung.monat, betrag: zahlung.betrag,
          clientRequestId: zahlungRufRef.current }, akteur);
      // AU SUCCES SEULEMENT : un echec garde la clef, pour que le geste
      // repris reste LE MEME geste et non un second versement.
      zahlungRufRef.current = "";
      setZahlung(null);
      toast && toast(tt("Zahlung erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  // C-10 — le focus venu de l'Übersicht. S'il ne trouve rien (maison
  // supprimée entre-temps), la liste complète reste : un écran vide sans
  // explication serait un pire mensonge que pas de porte du tout.
  const fokusTreffer = fokusHaus ? unterkuenfte.filter((u) => u.id === fokusHaus) : [];
  const gezeigt = mitVorlaeufigenBelegungen(fokusTreffer.length ? fokusTreffer : unterkuenfte, offeneVorlaeufige(unterkuenfte, vorlaeufige));

  return (
    <section className="sec" data-anker="unterkunft.haeuser">
      <div className="sec-h"><span className="sec-n">{secIkone("🏠")}</span>
        <span className="sec-t">{tt("UNTERKÜNFTE")} ({unterkuenfte.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Adresse, Baustelle, Entfernung, Plätze, Kosten, Vertragszeitraum — wer wann dort schläft (Perioden frei einstellbar, Namen frei schreibbar), und der Miet-Zahlungsstand Monat für Monat. Die 🏠-Spalte der Einsatztabelle zeigt und setzt die Belegung je Tag; die Mieten steigen automatisch zu den Kosten des Statistikers auf.")}</div>
        <datalist id="uk-manames">{baustellenPersonal(mitarbeiter).map((m) => <option key={m.id} value={m.name} />)}</datalist>
        {/* C-10 — la ligne d'alerte a mené ICI. On le DIT, avec le nom, et
            on laisse la porte de sortie ouverte. Une maison entre-temps
            supprimée ne vide pas l'écran : la liste entière revient. */}
        {!!fokusTreffer.length &&
          <div className="drow no-print" data-testid="uk-fokus" data-anker="unterkunft.haeuser.fokus">
            <span className="wchip blue">{tt("Aus der Übersicht geöffnet")}</span>
            <span className="grow">{zeichen("🏠")} {fokusTreffer[0].name}</span>
            {fokusLoeschen && <button className="linkbtn" onClick={fokusLoeschen}>{tt("alle Unterkünfte zeigen")}</button>}
          </div>}
        <div className="lange-liste" data-ganz="">{gezeigt.map((u) => {
          const belegt = belegungAm(u, heute());
          // AUDIT G05 : meme source de verite que la carte du dessous.
          const quote = auslastungAm(u, heute(), zuordnungen);
          const stand = zahlungsStand(u, monthKey(heute()), zahlungen, vertraege);   // MOD-1111 : le mois de BERLIN, comme `heute()` partout ailleurs
          const status = unterkunftStatus(u, zuordnungen, heute());
          const bilanz = kapazitaetsBilanz(u, zuordnungen, heute());
          // n°99 : la SEULE source de la façon de dire une occupation.
          const anzeige = belegungsAnzeige(u, zuordnungen, heute(), belegt.length);
          const miete = monatsKostenAm(u, vertraege, heute()); const mieteKuenftig = mieteAnzeige(u, vertraege, heute());
          // n°253 : la puce « 📄 Vertrag » recopiait les champs de la FICHE
          // pendant que le loyer juste au-dessus venait du CONTRAT. Mesuré à
          // l'écran : « 1,00 €/MONAT » sur la même carte que « 📄 Vertrag
          // 2027-02-01 → 2027-03-31 ». Une carte qui affiche le prix d'un
          // engagement et la période d'un autre ne se lit pas : elle trompe.
          const zeitraum = vertragsZeitraum(u, vertraege, heute());
          return (
            <div key={u.id} className="uk-karte" data-anker="unterkunft.haeuser.karte" data-such-key={fokusHaus === u.id ? "haus:fokus" : undefined}>
              <div className="uk-kopf">
                <b className="uk-name" style={{ minWidth: 0, overflowWrap: "anywhere" }}>{zeichen("🏠")} {u.name}</b>{/* UK-06 : plus de « · Typ » sur la carte */}
                {/* Konzept §5A : le statut — dérivé, ou DÉCIDÉ via le select. */}
                <span className={"wchip " + (STATUS_FARBE[status] || "slate")}>{tt(status)}</span>
                {/* n°99 : le QUATRIÈME lecteur du même fait. La pastille disait
                    « 0/12 belegt » et la ligne du dessous « 9 Plätze frei » —
                    0 + 9 ≠ 12, les trois places RÉSERVÉES disparaissaient entre
                    les deux. Pire : sa COULEUR vient de `quote`, qui compte
                    max(geplant, tatsächlich) = 3. Le même chip était donc ambre
                    à cause d'un nombre qu'il refusait d'écrire. Même remède que
                    le n°97 — on ne fusionne pas, on nomme. */}
                {quote != null && <span className={"wchip " + (quote >= 0.5 ? "green" : "amber")}>
                  {anzeige.belegt}/{u.plaetze} {tt("belegt")}
                  {anzeige.zeigeGeplant && <> · {anzeige.geplant} {tt("geplant")}</>}</span>}
                {/* n°100 : la pastille lisait `u.kostenMonat` — un champ que
                    plus aucun écran ne peut renseigner après la création. Une
                    maison à 3 000 €/Monat par contrat n'affichait donc AUCUN
                    montant ici, pendant que le KPI en annonçait 3 000. */}
                {/* 02.09.2026 — décision de Proprietaire, les 245 : sans tête, la
                    carte n'affiche PAS « je Kopf ». Elle imprimait « 800,00
                    €/Monat · 800,00 € je Kopf » sur une maison où personne ne
                    dort — sa SEULE garde était `miete > 0`, rien ne regardait
                    le dénominateur. Ce qui est remplacé est cette garde-là, pas
                    la règle de fond : `kostenJeKopf` (logic.js l.215-219, « sans
                    occupant, le coût par tête vaut le loyer ENTIER : ça coûte,
                    et personne n'y dort », verrouillée par lauf500.familie05 et
                    sollist.f01-komplett) reste intacte. C'est l'ÉCRAN qui cesse
                    de coller le mot « je Kopf » derrière un ratio sur zéro.
                    Zéro tête ⇒ un tiret — la même honnêteté que
                    `unterkunftImpakt`, qui rend déjà `jeKopf: null`, et que le
                    repérage, qui dit « 800,00 €/Monat für niemanden ». */}
                {miete > 0 && <span className="wchip blue" data-anker="unterkunft.haeuser.karte.miete">
                  {euro(miete)}/{tt("Monat")} · {koepfeAm(u, heute(), zuordnungen) > 0
                    ? <>{euro(kostenJeKopf(u, heute(), zuordnungen, vertraege))} {tt("je Kopf")}</>
                    : "—"}</span>}
                {/* R34 · U3 — le loyer convenu qui ne court pas encore se DIT. */}
                {!(miete > 0) && mieteKuenftig && <span className="wchip slate" data-anker="unterkunft.haeuser.karte.miete">
                  {euro(mieteKuenftig.betrag)}/{tt("Monat")}{mieteKuenftig.ab ? ` · ${tt("ab")} ${datumDe(mieteKuenftig.ab)}` : ""}</span>}
                {stand.summeOffen > 0 && <span className="wchip red">
                  {euro(stand.summeOffen)} {tt("Miete offen")}</span>}
              </div>
              {/* Les faits — chacun sa puce, plus jamais une ligne-serpent. */}
              <div className="uk-fakten">
                {u.adresse && <span>{zeichen("📍")} {u.adresse}</span>}
                {u.baustelle && <span>{zeichen("🏗")} {u.baustelle}</span>}
                {u.entfernungKm ? <span>🌍 {zahlDe(u.entfernungKm)} km</span> : null}
                {(zeitraum.von || zeitraum.bis) && <span>{zeichen("📄")} {tt("Vertrag")} {zeitraum.von ? datumDe(zeitraum.von) : "…"} → {zeitraum.bis ? datumDe(zeitraum.bis) : tt("offen")}</span>}
                {u.plaetze > 0 ? <span>{zeichen("🛏")} {bilanz.frei} {tt("Plätze frei")}</span> : null}
                {u.kontakt && <span>{zeichen("☎")} {u.kontakt}</span>}
                {u.eigentuemer && <span>{zeichen("👤")} {u.eigentuemer}</span>}
                {u.notiz && <span>{zeichen("📝")} {u.notiz}</span>}
              </div>{(u.dateien || []).length > 0 && <HausFotos1225 dateien={u.dateien} />}<VerbundenKnopf objekt={{ art: "haus", id: u.id }} />

              {/* ---- Occupations : périodes RÉGLABLES, noms libres ---- */}
              {(u.belegungen || []).length > 0 &&
                <div className="table-scroll" style={{ marginTop: 8 }}>
                {/* ============================================================
                    05.09.2026 · S98 — LE LIT ÉTAIT ÉCRIT ET NULLE PART LU.
                    `belegen` enregistre `bett` depuis le 04.09 (décision C1)
                    et le formulaire au-dessus le demande — mais AUCUNE
                    colonne ne le rendait. Mesuré à l'écran : deux séjours sur
                    le même B1, mêmes nuits, et la carte n'en montrait pas la
                    trace une fois le toast évanoui. Le toast dure 2,6 s ; le
                    conflit dure cinq nuits. Il se lit donc ICI, après F5,
                    pour qui rouvre la carte trois jours plus tard.
                    ============================================================ */}
                {/* 05.09.2026, ronde PREMIUM (loi L2 de Proprietaire) — CINQ
                    COLONNES DONT DEUX CHAMPS DE DATE DANS UNE CARTE DE
                    350 px. Le sejour devient une carte par occupant sous
                    620 px (`.tbl-karten`), chaque cellule nommee par son
                    `data-label` ; au bureau le tableau ne bouge pas. */}
                <table className={"tbl" + karten(u.belegungen.length)}><thead><tr>
                  <th>{tt("Wer")}</th><th>{tt("Bett")}</th><th>{tt("von")}</th><th>{tt("bis")}</th><th className="no-print" />
                </tr></thead><tbody>
                  {/* ============================================================
                      04.09.2026, constructeur R6 — LES QUATRE ÉCRITURES QUI
                      PASSAIENT SOUS LE GARDE.

                      L'audit ENTSCHEIDUNGEN-OHNE-RUECKWEG (§3, note « ⚠ Trois
                      gestes d'écriture Unterkunft échappent au garde de rôle »)
                      a mesuré ici quatre portes ouvertes : les deux
                      `<input type=date>` (von / bis), le « zieht heute aus » et
                      le « × » du loyer — tous AU-DESSUS du bloc
                      `darfIchSchreiben` qui ne commençait qu'aux Actions.

                      Le commentaire de tête de cet écran (l.130-156) déclare
                      pourtant la règle : « les gestes d'écriture s'effacent
                      quand la matrice dit non. LA LECTURE NE CHANGE PAS. » Les
                      dates restent donc LISIBLES pour qui a le menu — en texte
                      quand il n'a pas le droit d'écrire, en champ quand il l'a.
                      ============================================================ */}
                  {u.belegungen.map((b) => (
                    <tr key={b.id}>
                      {/* ============================================================
                          05.09.2026 · S53 — LE DOUBLON QUI SURVIT AU TOAST.
                          Le toast dure 2,6 s ; le double loyer dure cinq
                          nuits. Mesuré à l'écran : les deux cartes listaient
                          les mêmes têtes, les mêmes nuits, et AUCUNE des
                          deux ne le disait. Il se lit donc ICI, après F5,
                          pour qui rouvre la carte trois jours plus tard —
                          exactement la leçon de la colonne 🛏 (S98).
                          ============================================================ */}
                      <td className="b" data-label={tt("Wer")} data-testid={"uk-haus-zeile-" + b.id}>
                        {b.name || b.maId}
                        {(() => {
                          const hk = hausKonflikte(unterkuenfte, b, { ausserHaus: u.id, ausser: b.id });
                          return hk.length
                            ? <span className="wchip red" style={{ marginLeft: 6 }}
                              title={hausKonfliktSatz(hk)}>
                              {zeichen("⚠")} {tt("auch")} {hk.map((x) => x.haus).join(" · ")}</span>
                            : null;
                        })()}</td>
                      {/* S98 : le lit, et la puce rouge quand quelqu'un
                          d'autre y dort les mêmes nuits. Règle 15 — on le
                          MONTRE, la ligne reste. */}
                      {/* `uk-bett-<unterkunftId>` est deja pris par le select
                          du formulaire (l.600) — la LIGNE porte son propre nom. */}
                      <td data-label={tt("Bett")} data-testid={"uk-bett-zeile-" + b.id}>{b.bett
                        ? (() => {
                          const kf = bettKonflikte(u, b, { ausser: b.id });
                          return kf.length
                            ? <span className="wchip red" title={bettKonfliktSatz(b.bett, kf)}>
                              {zeichen("🛏")} {b.bett} · ⚠ {kf.length} {tt("doppelt")}</span>
                            : <span className="tnum">{zeichen("🛏")} {b.bett}</span>;
                        })()
                        : <span className="dim">—</span>}</td>
                      <td data-label={tt("von")}>{darfIchSchreiben
                        ? <DatumFeld key={`${b.id}:von:${b.von}:${neuZeichnen}`} className="inp cell" defaultValue={b.von}
                          onBlur={(e) => e.target.value !== b.von && periodeSetzen(u, b, "von", e.target.value)} />
                        : <span className="tnum">{datumDe(b.von) || "—"}</span>}</td>
                      <td data-label={tt("bis")}>{darfIchSchreiben
                        ? <DatumFeld key={`${b.id}:bis:${b.bis || ""}:${neuZeichnen}`} className="inp cell" defaultValue={b.bis || ""}
                          title={b.bis ? "" : tt("offen — Ende setzen = Auszug")}
                          onBlur={(e) => (e.target.value || "") !== (b.bis || "") && periodeSetzen(u, b, "bis", e.target.value)} />
                        : <span className="tnum">{datumDe(b.bis) || tt("offen")}</span>}</td>
                      <td className="no-print">{b.vorlaeufig ? <span className="dim" data-anker="unterkunft.haeuser.karte.belegung-vorlaeufig">{zeichen("⏳")} {tt("Wird gespeichert …")}</span> : darfIchSchreiben && (!b.bis && !aufenthaltKuenftig(b, heute())
                        ? <button className="linkbtn" onClick={() => einmal(aendernLaeuftRef, "freigeben:" + b.id, async () => {   // PR-dispo-c-11 : un geste, une fois
                          const fo = folgeFuer("uk_auszug", { id: u.id, belegungId: b.id }, "Auszug eintragen"); if (fo && !await frage({ folgen: fo, gefahr: false, titel: tt("Zieht heute aus?"), text: `${b.name || ""} · ${u.name || ""}`, okLabel: tt("Auszug eintragen") })) return;
                          try {
                            await unterkunftRepository.freigeben(u.id, b.id, heute(), akteur);
                            toast && toast(tt("Freigegeben ✓")); folgeTun(fo);
                          } catch (e) { toast && toast(e.message, "err"); }
                        })}>↩ {tt("zieht heute aus")}</button>
                        /* R34 : un séjour À VENIR n'a pas eu d'Auszug — il se retire. */
                        : aufenthaltKuenftig(b, heute()) ? <button className="linkbtn" data-anker="unterkunft.haeuser.karte.aufenthalt-entfernen"
                          title={tt("Der Aufenthalt hat noch nicht begonnen — er wird entfernt")}
                          onClick={async () => {
                            const fo = folgeFuer("uk_aufenthalt_weg", { id: u.id, belegungId: b.id }, "Entfernen"); const a = await frage({ folgen: fo, titel: tt("Aufenthalt entfernen — warum? (Pflicht)"),
                              text: `${b.name || ""} · ${datumDe(b.von)} → ${datumDe(b.bis) || tt("offen")}`,
                              eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Aufenthalt entfernen") });
                            if (!a || !a.ok || !String(a.text).trim()) return;
                            try {
                              await aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, a.text, akteur);
                              toast && toast(tt("Aufenthalt entfernt ✓")); folgeTun(fo);
                            } catch (e) { toast && toast(e.message, "err"); }
                          }}>✕ {tt("Aufenthalt entfernen")}</button>
                        /* Le retour : nommé, motivé, tracé — plus « vider le champ ». */
                        : <button className="linkbtn" title={tt("Der Auszug war ein Irrtum — die Belegung läuft weiter")}
                          onClick={async () => {
                            const a = await frage({ titel: tt("Auszug zurücknehmen — warum? (Pflicht)"),
                              eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Auszug zurücknehmen") });
                            if (!a || !a.ok || !String(a.text).trim()) return;
                            try {
                              await unterkunftRepository.belegungWiederOeffnen(u.id, b.id, a.text, akteur);
                              toast && toast(tt("Auszug zurückgenommen — die Belegung läuft weiter"));
                            } catch (e) { toast && toast(e.message, "err"); }
                          }}>↺ {tt("Auszug zurücknehmen")}</button>)}</td>
                    </tr>))}
                </tbody></table></div>}

              {/* ---- Zahlungsstand : attendu / payé, mois par mois ---- */}
              {/* 04.09.2026, ronde RESPONSIVE (loi L1/L3) — QUATRE COLONNES
                  D'ARGENT DANS UNE CARTE DE 350 px. Ce tableau se LIT : pas
                  un champ, pas un bouton. Sous 620 px, `.tbl-karten` en fait
                  une carte par mois — Soll, Bezahlt et Stand chacun sur sa
                  ligne, etiquette a gauche (`data-label`), montant a droite
                  en chiffres tabulaires. Au bureau, le tableau ne bouge pas. */}
              {stand.zeilen.length > 0 &&
                <div className="table-scroll" style={{ marginTop: 8 }}>
                  <table className={"tbl" + karten(stand.zeilen.length, 1, true)}><thead><tr>
                    <th>{tt("Monat")}</th><th className="r">{tt("Soll")}</th><th className="r">{tt("Bezahlt")}</th><th>{tt("Stand")}</th>
                  </tr></thead><tbody>
                    {stand.zeilen.map((z) => (
                      <tr key={z.monat}>
                        <td className="tnum" data-label={tt("Monat")}>{datumDe(z.monat)}</td><td className="r tnum" data-label={tt("Soll")}>{euro(z.soll)}</td>
                        <td className="r tnum" data-label={tt("Bezahlt")}>{z.ist ? euro(z.ist) : "—"}</td>
                        <td data-label={tt("Stand")}><span className={"wchip " + (z.status === "bezahlt" ? "green" : z.status === "teilweise" ? "amber" : "red")}>
                          {tt(z.status)}</span>{z.ist - z.soll >= 0.01 ? <span className="wchip amber">{euro(z.ist - z.soll)} {tt("zu viel")}</span> : null}</td>
                      </tr>))}
                  </tbody></table>
                </div>}
              {(u.zahlungen || []).length > 0 &&
                <div className="uk-zahlungen">
                  {u.zahlungen.map((z) => (
                    <span key={z.id} className="wchip slate">
                      {datumDe(z.monat)}: {euro(z.betrag)} ({datumDe(z.bezahltAm) || "—"})
                      {/* 04.09.2026, R6 : de l'ARGENT ENCAISSÉ. Le rôle décide,
                          le motif est Pflicht, le mois clos refuse. */}
                      {darfIchSchreiben &&
                      <button aria-label={tt("Zahlung löschen — Grund ist Pflicht")} className="edp-del no-print" style={{ marginLeft: 4 }}
                        title={tt("Zahlung löschen — Grund ist Pflicht")}
                        onClick={async () => {
                          const a = await frage({ titel: tt("Zahlung löschen — warum? (Pflicht, bleibt im Verlauf)"),
                            eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Zahlung löschen") });
                          if (!a || !a.ok || !String(a.text).trim()) return;
                          try {
                            await unterkunftRepository.zahlungLoeschen(u.id, z.id, akteur, a.text);
                            toast && toast(tt("Zahlung entfernt — dokumentiert"));
                          } catch (e) { toast && toast(e.message, "err"); }
                        }}>{tt("×")}</button>}</span>))}
                </div>}

              {/* ---- Actions ---- (A1, 03.09.2026 : seulement pour qui a le droit) ---- */}
              {darfIchSchreiben && <div className="uk-akt no-print">
                {/* n°176 : ce qu'on peut saisir, on doit pouvoir le corriger. */}
                <button className="btn-ghost sm" data-anker="unterkunft.haeuser.karte.aendern"
                  title={tt("Adresse, Baustelle, Plätze, Miete … korrigieren")}
                  onClick={() => { const f = { ...felderVon(u), ...vertragsfelderAusVertrag(lebenderVertrag(u.id, vertraege)) }; setAendern(aendern && aendern.id === u.id ? null : { id: u.id, ...f, basis: f }); }}>
                  ✏️ {tt("Ändern")}</button>
                <button className="btn-ghost sm" data-anker="unterkunft.haeuser.karte.einquartieren"
                  onClick={() => { belegRufRef.current = ""; setBeleg({ unterkunftId: u.id, wer: "", von: heute(), bis: "", bett: "" }); }}>
                  + {tt("einquartieren")}</button>
                {/* 05.09.2026 · S54 — LA BOÎTE PROPOSE LE RESTE, PLUS JAMAIS
                    LE LOYER ENTIER. Elle offrait `u.kostenMonat` : un mois
                    déjà réglé à 900,00 € sur 1 600,00 € reproposait 1 600,00 €
                    — la signature d'échec nommée par S54, et le même défaut
                    que la boîte des Verträge a perdu le 02.09. Le reste vient
                    de `restMieteFuerMonat`, la seule autorité (celle de
                    `zahlungsStand`), et le champ suit le MOIS qu'on choisit. */}
                <button className="btn-ghost sm" data-anker="unterkunft.haeuser.karte.zahlung"
                  title={tt("Vorgeschlagen wird der Rest des Monats — nie die ganze Miete")}
                  onClick={() => { const m = monthKey(heute());
                    // Pas de `||` ici : R13 (02.09) a montré qu'il confond
                    // « rien à payer » (0) et « pas de valeur ». Un mois
                    // soldé propose 0 — le seul message vrai.
                    // Geste NEUF : la clef du precedent ne doit pas servir
                    // deux fois, sinon un second versement VOULU serait pris
                    // pour un rejeu et avale en silence.
                    zahlungRufRef.current = "";
                    setZahlung({ unterkunftId: u.id, monat: m,
                      betrag: String(restMieteFuerMonat(u, m, zahlungen, vertraege)) }); }}>
                  {zeichen("💶")} {tt("Zahlung erfassen")}</button>
                <button className="btn-ghost sm" data-anker="unterkunft.haeuser.karte.km"
                  title={tt("Entfernung zur Baustelle automatisch berechnen")}
                  onClick={async () => {
                    try { const km = await kmBerechnen(u.adresse, u.baustelle);
                      await unterkunftRepository.aendern(u.id, { entfernungKm: km }, akteur);
                      toast && toast(tt("Entfernung berechnet:") + " " + zahlDe(km) + " km"); }
                    catch (e) { toast && toast(e.message, "err"); }
                  }}>🌍 {tt("km berechnen")}</button>
                {/* Konzept §5A : « Nicht verfügbar » / « Beendet » se DÉCIDENT. */}
                {/* 04.09.2026, ronde RESPONSIVE : la largeur vient de
                    `.uk-akt select.inp` (auto au bureau, jamais plus large
                    que la carte) — plus de `style` de ligne. Et le champ
                    DIT ce qu'il regle : le seul champ de cette rangee
                    n'avait qu'un `title`, invisible au doigt (loi 5). */}
                <label className="lbl">{tt("Status")}
                <JosanWahl className="inp sm" data-anker="unterkunft.haeuser.karte.status"
                  value={u.status || "Aktiv"}
                  title={tt("Status setzen — Voll wird auch automatisch erkannt")}
                  onChange={async (e) => {
                    const status = e.target.value, fo = await folgeWennSchwer("uk_status", { id: u.id, status }, "Setzen"); if (fo && !await frage({ folgen: fo, gefahr: false, titel: tt("Status setzen?"), text: `${u.name || u.id} · ${tt(status)}`, okLabel: tt("Setzen") })) return;
                    try { await unterkunftRepository.aendern(u.id, { status }, akteur);
                      toast && toast(tt("Status gesetzt ✓")); folgeTun(fo); }
                    catch (err) { toast && toast(err.message, "err"); }
                  }}>
                  {UNTERKUNFT_STATUS.map((s) => <option key={s} value={s}>{tt(s)}</option>)}
                </JosanWahl></label>
                <button className="btn-ghost sm" data-anker="unterkunft.haeuser.karte.loeschen"
                  onClick={async () => {
                  // n°124 : on NOMME la maison, on dit ce qu'elle emporte, et
                  // on exige le mot — comme pour une Baustelle. Un logement
                  // supprimé emmène ses contrats et ses affectations.
                  const fo = folgeFuer("uk_weg", { id: u.id }, "Löschen"); const a = await frage({ folgen: fo,
                    titel: tt("Unterkunft wirklich löschen?"), text: u.name || u.id, gefahr: true,
                    // n°125 (c) : le texte disait « Verträge & Zuordnungen
                    // gehen mit ». Les contrats NE partent pas — l'écran
                    // Verträge le dit lui-même : « Ein Vertrag wird nie
                    // gelöscht ». Un dialogue qui promet une destruction qui
                    // n'a pas lieu est aussi faux que l'inverse.
                    // 04.09.2026, règle (1) de Proprietaire · audit A2-18 : la
                    // boîte nommait ce qui part, jamais le fait qu'on ne
                    // peut pas revenir. `unterkunftRepository.loeschen`
                    // n'a AUCUN Papierkorb (audit §0.3) — la maison, ses
                    // Belegungen et ses Zuordnungen s'en vont pour de bon.
                    // « Die Löschung wird im Verlauf protokolliert » dit
                    // qu'on gardera la TRACE, pas qu'on gardera la chose.
                    details: `${u.plaetze || 0} ${tt("Plätze")} · `
                      + tt("Zuordnungen dieser Unterkunft gehen mit.") + "\n"
                      + tt("Verträge & Zahlungen bleiben lesbar — sie sind Buchhaltung.") + "\n\n"
                      + (papierkorbAn() ? tt(KORB_SATZ) : tt("Dieser Schritt ist unwiderruflich: die Unterkunft kommt nicht in den Papierkorb.")) + "\n"
                      + tt("Die Löschung wird im Verlauf protokolliert."),
                    wort: tt("LÖSCHEN"), okLabel: tt("OK, löschen"),
                    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true,
                      platzhalter: tt("z. B. Testdaten") },
                  });
                  if (!a || !a.ok) return;
                  try {
                    const zw = await import("../../zwillingNacht/sofortTor.js").then((m) => m.hausSofortVor(u.id)).catch(() => null); await unterkunftRepository.loeschen(u.id, akteur, a.text); if (zw) zw();   /* T3 (24.12.) : clé zwilling:nacht_probe_1224 AUS → rien */
                    toast && toast(tt("Gelöscht — Akt im Verlauf dokumentiert.")); folgeTun(fo);
                  } catch (err) { toast && toast(err.message, "err"); }
                }}>🗑 {tt("Löschen")}</button>
              </div>}
              {/* n°176 — les mêmes champs qu'à la création, pré-remplis. */}
              {aendern && aendern.id === u.id &&
                <div className="fgrid no-print" style={{ marginTop: 8 }}>
                  <UkFelder werte={aendern} setzen={setAendern} baustellen={baustellen}
                    kmBerechnen={kmBerechnen} toast={toast} id={u.id} vertragGesperrt={!!lebenderVertrag(u.id, vertraege)} zuVertraegen={zuVertraegen} />
                  {gzU ? <div style={{ gridColumn: "1 / -1" }}><GleichzeitigFrage konflikte={gzU} onWahl={gzUWahl} /></div> : null}<div className="fakt">
                    {/* 04.09.2026, ronde RESPONSIVE — la largeur nommee de la
                        maison remplace `style={{width:"auto"}}` : `.btn-prim
                        .fp-einst-btn` porte width:auto ET le plancher de
                        44 px sous 640 px (loi du pouce, L2). */}
                    <button className="btn-prim fp-einst-btn" data-anker="unterkunft.haeuser.aendern.speichern"
                      onClick={aenderungSpeichern}>
                      {tt("Speichern")}</button>
                    <button className="btn-ghost sm" onClick={() => { setAendern(null); setGzU(null); }}>{tt("Abbrechen")}</button>
                  </div>
                </div>}
              {beleg && beleg.unterkunftId === u.id &&
                <div className="fgrid no-print" style={{ marginTop: 8 }}>
                  <label className="f2">{tt("Name (frei oder aus der Liste)")}
                    <input className="inp" list="uk-manames" value={beleg.wer}
                      onChange={(e) => { belegRufRef.current = ""; setBeleg({ ...beleg, wer: e.target.value }); }} /></label>
                  <label>{tt("von")}
                    <DatumFeld className="inp" value={beleg.von} onChange={(e) => { belegRufRef.current = ""; setBeleg({ ...beleg, von: e.target.value }); }} /></label>
                  <label>{tt("bis")}
                    <DatumFeld className="inp" value={beleg.bis} onChange={(e) => { belegRufRef.current = ""; setBeleg({ ...beleg, bis: e.target.value }); }} /></label>
                  {/* 04.09.2026, ronde ABC — DÉCISION C1 : LE LIT SE NOMME.
                      « Six places » ne dit pas qui dort où. Le champ reste
                      FACULTATIF : un séjour sans lit nommé s'écrit comme
                      avant. Un lit déjà pris sur les mêmes nuits ne refuse
                      rien (règle 15) — la porte AVERTIT, le Verlauf le garde
                      et la cloche part au profil Unterkunft. */}
                  <label>{tt("Bett (optional)")}
                    <JosanWahl className="inp" data-testid={"uk-bett-" + u.id} value={beleg.bett || ""}
                      onChange={(e) => { belegRufRef.current = ""; setBeleg({ ...beleg, bett: e.target.value }); }}>
                      <option value="">{tt("— kein bestimmtes Bett —")}</option>
                      {/* n°480 : les lits que la maison CONNAÎT — son catalogue
                          et les noms que ses séjours portent déjà (« M06 »),
                          sans quoi on ne pouvait pas viser un lit occupé, donc
                          jamais voir l'avertissement de la règle 15. */}
                      {bettenNamen(u).map((b) => <option key={b} value={b}>🛏 {b}</option>)}
                    </JosanWahl></label>
                  <div className="fakt">
                    <button className="btn-ghost sm" onClick={() => setBeleg(null)}>{tt("Abbrechen")}</button>
                    <button className="btn-prim fp-einst-btn" data-anker="unterkunft.haeuser.belegen.speichern"
                      onClick={belegen}>{tt("Einquartieren")}</button>
                  </div>
                </div>}
              {zahlung && zahlung.unterkunftId === u.id &&
                <div className="fgrid no-print" style={{ marginTop: 8 }}>
                  <label>{tt("Monat")}
                    {/* S54 : changer de mois change le RESTE — le champ suit,
                        sinon la boîte proposerait le reste d'un autre mois. */}
                    {/* ============================================================
                        BUGS-947 · LA CINQUIEME EXIGENCE (L09) — UNE CLEF GARDEE
                        APRES UN ECHEC NE DOIT PAS SURVIVRE A UN CHANGEMENT DE
                        CONTENU.

                        La clef du geste survit a un echec, pour qu'une reprise
                        reste LE MEME versement. Mais si l'ecriture a reussi au
                        magasin pendant que sa reponse s'est perdue (reprise de
                        `seriellesRepository`, coupure), l'ecran a dit « echec »
                        et la clef est encore la. L'homme corrige alors le
                        montant, reclique — et la porte, voyant une clef DEJA
                        VUE, rend le versement deja ecrit : l'ecran annonce ✓ et
                        la correction est avalee en silence. De l'argent faux,
                        sans un mot.

                        Changer le mois ou le montant, c'est donc declarer un
                        AUTRE versement : la clef se relache. Un geste repris a
                        l'identique garde la sienne.
                        ============================================================ */}
                    <MonatFeld className="inp" value={zahlung.monat}
                      onChange={(e) => { zahlungRufRef.current = "";
                        setZahlung({ ...zahlung, monat: e.target.value,
                          betrag: String(restMieteFuerMonat(u, e.target.value, zahlungen, vertraege)) }); }} /></label>
                  <label>{tt("Betrag €")}
                    <ZahlFeld className="inp" geld value={zahlung.betrag}
                      onChange={(e) => { zahlungRufRef.current = "";
                        setZahlung({ ...zahlung, betrag: e.target.value }); }} /></label>
                  <div className="fakt">
                    <button className="btn-ghost sm" onClick={() => setZahlung(null)}>{tt("Abbrechen")}</button>
                    <button className="btn-prim fp-einst-btn" data-anker="unterkunft.haeuser.zahlung.speichern"
                      onClick={zahlungSpeichern}>{tt("Erfassen")}</button>
                  </div>
                </div>}
            </div>);
        })}</div>
        {/* 05.09.2026, ronde PREMIUM (langue de design §7) — L'ETAT VIDE A UNE
            FORME. Une phrase grise perdue au milieu du blanc ne dit pas « il
            n'y a rien ici » : `.empty` (bord tirete, icone, texte centre) le
            dit. Les mots ne changent pas. */}
        {!unterkuenfte.length && <LeerOderFehlerSchalter quelle={UNTERKUNFT_KEY}><div className="empty uk-empty" data-anker="unterkunft.haeuser.leer">
          <span className="empty-ic" aria-hidden="true">🏠</span>
          {tt("Noch keine Unterkunft angelegt.")}</div></LeerOderFehlerSchalter>}

        {/* ---------- Neue Unterkunft : la grille étiquetée ----------
             A1 (03.09.2026) : creer une maison est une ECRITURE. */}
        {darfIchSchreiben && <div className="uk-karte no-print" data-anker="unterkunft.haeuser.neu" style={{ marginTop: 14 }}>
          <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Unterkunft")}</b></div>
          <div className="fgrid" style={{ marginTop: 8 }}>
            <UkFelder werte={form} setzen={setForm} baustellen={baustellen}
              kmBerechnen={kmBerechnen} toast={toast} id="neu" />
            <div className="fakt">
              <button className="btn-prim fp-einst-btn" data-anker="unterkunft.haeuser.neu.anlegen" onClick={anlegen}>{tt("Anlegen")}</button>
            </div>
          </div>
        </div>}<Papierkorb1224 akteur={akteur} rolle={drole} darf={darfIchSchreiben} toast={toast} />
      </div>
    </section>
  );
}
