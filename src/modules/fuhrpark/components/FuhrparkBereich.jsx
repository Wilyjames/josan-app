// ============================================================
//  FuhrparkBereich — écran du profil FUHRPARK (P5, PLAN-V2 §7-P5,
//  Wortlaut 17.07 « fuhrpark est un profil à lui tout seul … ses menus
//  doivent être ultra détaillés » / 18.07 transfert net depuis Kraftstoff).
//  SIX menus DÉTAILLÉS, routés par la prop `view` (le sidebar de la Dispo
//  fournit les entrées ; chaque entrée rend son panneau ici) :
//    · fzliste    — Fahrzeugliste (Verbrauch Auto & Bus, TÜV, Status)
//    · fzzuord    — Zuordnung Auto ↔ Mitarbeiter (historisiert)
//    · fzwartung  — TÜV & Wartung (Erinnerungen J-60/J-30)
//    · fzereignis — Ereignisse (Panne/Unfall/Wartung/TÜV, Kosten, Anhang)
//    · fzfahrten  — Fahrten je Fahrzeug (aus Einsatzplan + Anfragen)
//    · fzkosten   — Kfz-Kosten (Steuer/Versicherung/Leasing/Reparatur)
// ============================================================
import "../../fuhrpark/wiederTelefon1225.css"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { kopfWocheVon, useWechsel, useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import { kostenFuerNehmen } from "../kostenFuer1224.js"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { WARTET_TEXT, wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js"; import { rueckholungOffen } from "../austrittRueckholung1223.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { bezug } from "../../gemeinsam/barrierefrei.js"; import { createContext, createElement, useContext, useEffect, useInsertionEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { adacStufe, fz4I, fz4Toast, fzI, fzS, fzT, lot3An, mitIkone, ohneEmoji } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx"; const ik = (name, size = 14) => <><LinienIcon name={name} size={size} className="zeile-ic" />{" "}</>;   /* audit M12 lot 2 · F4 : l'icône au trait devant l'étiquette, sans balise entre le bouton et son texte (gardes n°406, K4 : `{ik("plus")}{tt(…)}` comme V-C2-3) */

/** Wortlaut 24.07 : « on clique sur bearbeiten en bas de liste, il faut
 *  remonter en haut ». Les formulaires des TABLEAUX (Versicherung, Kfz-Kosten)
 *  restent au-dessus du tableau — on les amène à l'écran au lieu d'obliger
 *  l'utilisateur à faire défiler (les listes en CARTES, elles, ouvrent le
 *  formulaire à la place de la carte cliquée). */
function useFormularSichtbar(offen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!offen || !ref.current) return;
    try { ref.current.scrollIntoView({ behavior: "smooth", block: "center" }); }
    catch { ref.current.scrollIntoView(); }
  }, [offen]);
  return ref;
}
import { tt, ttSatz } from "../../../i18n.js"; import LetzteUebergaben from "./LetzteUebergaben1223.jsx"; import { infoAn } from "../../zwillingRegler/verhalten/ressourcenInfo1223.js"; /* ressourcen:info_1223 */ import FuhrparkZwillingPanel from "../../zwillingRegler/verhalten/FuhrparkZwilling.jsx";   /* Z1 F5b (13.12) : Fahrzeug aus dem Plan, TÜV/Führerschein/Versicherung vor der Schicht, Schaden, clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { frage } from "../../../lib/frage.js"; import BearbeitetGerade from "../../dispoteam/components/BearbeitetGerade.jsx"; import AnfrageZuordnen from "./AnfrageZuordnen.jsx"; import ReparaturFreigabe from "./ReparaturFreigabe.jsx"; import { gf11ReparaturFreigabeAn } from "../reparaturFreigabe.js"; import { fz02An } from "../fz02Schalter.js";   /* FZ-02 */   // 11.11 · Lot E
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js"; import { gleichzeitigAn, istGleichzeitig, gleichzeitigAufloesen, GLEICHZEITIG_MELDUNG } from "../gleichzeitig.js"; import GleichzeitigFrage from "./GleichzeitigFrage.jsx";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { Erklaerung, Kurz } from "../../gemeinsam/Platz1223.jsx"; import { platzAn } from "../../gemeinsam/platz1223.js";   /* ressourcen:platz_1223 */
import { herkunftText } from "../../../lib/herkunft.js"; import { baldTage, warnText } from "../../../lib/warnFristen1225.js";
import { dateLabel, isoDay, dayDate, heuteIso, berlinTag, monthKey as monthKeyLokal } from "../../../lib/dates.js";
import { clean, euro } from "../../../lib/format.js"; import { BETRAG_VERDECKT } from "../../dateien/postfachGeld.js"; import { kfGeldMaske } from "../kfGeld.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { prepFile, saveFile, getFile, dateiEntfernen } from "../../../lib/files.js"; import { protokollBefund } from "../fotoAnhang.js";   // BA-05 terrain (12.11) : Zustand · Mängel · Fotos au bureau
import {
  verbrauchPlausibelFrage, kostenPlausibelFrage, /* AUD-D10-302 (04.11.2026) */ FAHRZEUG_STATUS, statusInfo, tuevInfo, tuevAmpelFarbe, fahrzeugNutzungssperre, effektiverVerbrauch, historieVon,
  // Inventaire 08.08 : existait, testée, jamais appelée.
  // n°330 : la carte lit désormais la période DU CONDUCTEUR COURANT, pas
  // n'importe laquelle couvrant le jour.
  laufendePeriodeDesFahrers,
  tuevWartungInfo, wartungFaellig,
  EREIGNIS_TYPEN, ereignisTypLabel, ereignisTypInfo, ereignisseAngereichert, ereignisseKosten,
  ereignisZeitlage,
  KFZ_KOSTEN_ART, kfzKostenArtLabel, kfzKostenSumme, kfzKostenNachArt, kfzKostenAngereichert,
  fahrtenJeFahrzeug, periodenLabel, periodenKey, zuordnungPeriodeFehler,
  panneStatusInfo, fuehrerscheinStatus, fuehrerscheinSperre, fuehrerscheinSperreFuerZeitraum, fuehrerscheinBestand,
  fahrerOptionLabel, FS_KLASSEN,
  // 05.09.2026, S48 — la date du permis se LIT (« 09.09.2026 »), pas l'ISO.
  fuehrerscheinDatumLabel,
  // 05.09.2026 au soir, S45 KONF2 — le MOT et la DATE du refus, pris à la
  // source unique du dépôt : décision 26c, « abgelaufen seit 30.06.2026 ».
  fuehrerscheinSperrTeile,
  fahrzeugWarnung, FUHRPARK_WARN_STUFEN,
  fahrzeugAuswahlLabel,
  // 05.09.2026, S46 — l'emport CHIFFRÉ de la suppression (boîte + trace).
  fahrzeugKaskadeUmfang, fahrzeugKaskadeText, befristetZugeordnet,
} from "../logic.js"; import { tuevNeuEintragen } from "../tuevNeu.js"; import { FS_PFLEGE_REFUS } from "../logic.js"; import { hatRecht } from "../../../lib/rechte.js"; import { schalterAn } from "../../../data/backendFlag.js";   // A9 (T42)
// Konzept Optimierung 08.08 §4.1 — le repérage de ce qui coûte pour rien.
import { mitGelesenem, useEffizienzQuellen } from "../effizienzQuellen.js"; import { unnoetigeFahrzeuge, fahrzeugEmpfehlung, effizienzDatenJeFahrzeug, effizienzAnzeige } from "../effizienz.js";
// La capacité en places vit chez la Fahrgemeinschaft (sitze ou standard
// par type) — on la LIT, on ne la recopie pas.
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { useFuhrpark } from "../hooks.js"; import { papierkorbAn, KORB_SATZ } from "../papierkorb1224.js"; import Papierkorb1224 from "./Papierkorb1224.jsx"; import TeamFahrzeugeAnsicht from "./TeamFahrzeugeAnsicht.jsx";   // 13.11 (chef-39 …wam1) : l'écran fzteam voyage dans CE chunk — pas de fichier neuf (borne sw.js 140)
import { darfFuhrparkSchreiben } from "../../../lib/roles.js"; import { werSchreibt } from "../../../lib/werDarf.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { fzDeepLink } from "../../../lib/qr.js";
import { druckeQrEtiketten } from "../../../components/QrCode.jsx";
// 23.10.2026 · Wortlaut de Proprietaire — « tout ce qui est upload dans l app doit
// pouvoir etre visible etreouvrable..lorsquon clik dessus ». Le geste d ouverture
// est celui de la maison, une fois : `DateiVorschau` montre, le hook lit et dit.
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { zahlAusWert } from "../../../lib/zahlEingabe.js"; import Hinweis from "../../../components/Hinweis.jsx"; // AUD-D10-301 (04.11.2026) : la virgule ne tombe plus
import { auditFix1208An } from "../auditFix1208.js"; import { stammFehlt, stammUngelesen } from "../../../lib/quellenGelesen1223.js"; import FahrzeugProtokollSheet from "./FahrzeugProtokollSheet.jsx"; import FsEintragen1223 from "./FsEintragen1223.jsx"; import { UebergabeKarteAkte, UebergabeAkteBereich } from "./FahrzeugAkte.jsx"; import { fahrzeugAkteAn } from "../fahrzeugAkte.js"; import { josanFormularAn } from "../josanFormular.js"; import { josanPdfLaden } from "../josanPdf.js"; import { LOGO as JOSAN_LOGO } from "../../../lib/logo.js";   /* HF-FUHRPARK-ÜBERGABE 18.11 : Akte, Verlauf, Fahrtenbuch (AUS fuhrpark:fahrzeug_akte) */ import { BussgeldFormTeil, BussgeldZeileTeil, SchadenAngabenZeile } from "./BussgeldTeil.jsx"; import { bussgeldAbzugAn, EREIGNIS_TYP_BUSSGELD } from "../bussgeld.js";   /* T07 — derrière fuhrpark:bussgeld_abzug */ import FahrzeugBedarf from "./FahrzeugBedarf.jsx";   // HOTFIX-FLOTTE F-BEDARF
import { periodeGrundKlaeren } from "../periodeGrund.js"; import { inTagenWort, tageZahl, ueberfaelligWort } from "../tageWort.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";
// 11.09.2026 · ORDRE DE PROPRIETAIRE — « le Fahrzeug-Postfach doit pouvoir être
// téléchargeable ». Le bouton vit dans le module Dokumentation, avec celui du
// Baustellen-Postfach : un seul comportement, un seul journal.
import GeldwertVorschlag from "../../standardwerte/GeldwertVorschlag.jsx"; import { PostfachDownload } from "../../dokumentation/components/DokumentationBereich.jsx"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import FuhrparkSuche from "../suche/FuhrparkSuche.jsx"; import ListenFilter from "../../gemeinsam/ListenFilter.jsx"; import { listePasst } from "../../gemeinsam/modulSuche.js"; import { useFuhrparkFilter } from "../suche/useFuhrparkFilter.js"; import { fahrzeugFelder, postfachFelder, ereignisFelder, protokollFelder, fuehrerscheinFelder, versicherungFelder, kostenFelder, fahrtenFelder } from "../suche/listenFelder.js"; import { rufSchluessel } from "../rufSchluessel.js"; import { stilEinsetzen as fuhrparkZieleStil } from "./fuhrparkZieleStil.js";   /* M3.css-cibles-2 (12.11.2026, wagon W5c) : zone de 44 px du sélecteur des Fahrten en tactile, posée dans <head> — aucun fichier de plus dans dist/assets, et le fichier garde ses 2377 lignes (banc lauf4-fuhrpark-suche ⑤) */ import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx";   // PLAN SMART 12.11 · CH5 : « Verbunden » sur le véhicule (AUS smart.verbunden_alle)

const lKm = (v) => `${String(v).replace(".", ",")} l/100 km`;
const tagLbl = (iso) => (iso ? dateLabel(auditFix1208An() ? nurTagDatum(iso) : new Date(iso)) : "—"); const NUR_TAG = /^\d{4}-\d{2}-\d{2}$/; const nurTagDatum = (iso) => { const s = String(iso).trim(); return NUR_TAG.test(s) ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12) : new Date(iso); }; const heuteTag = () => (auditFix1208An() ? heuteIso() : isoDay(new Date())); const tagAus = (x) => (auditFix1208An() && NUR_TAG.test(String(x || "").trim()) ? String(x).trim() : isoDay(new Date(x))); const monthKey = (d) => (auditFix1208An() && d instanceof Date && !isNaN(d) ? berlinTag(d).slice(0, 7) : monthKeyLokal(d));   // AUDIT gros-1 08.12 (clé fuhrpark:audit_fix_1208) — n°21 : « AAAA-MM-JJ » seul se lit à MIDI local, pas à minuit UTC (la veille à l'ouest de Greenwich) ; n°20 : « aujourd'hui » = le jour de Berlin, une date seule se garde telle quelle ; n°19 : le mois d'un instant = le mois de Berlin (seul appelant : effizienzMonat). Clé AUS : l'écran d'hier.
// ============================================================
//  BUGS-947 S136-7 — UN POINT MILLIER N EST PAS UN POINT DECIMAL.
//
//  Mesure : `zahl("1.234,56")` rendait 1.234 — `replace(",", ".")` fabriquait
//  « 1.234.56 », et `parseFloat` s arrete au second point. Le montant FAUX
//  partait en magasin sans un mot : beitrag d une Versicherung, betrag d un
//  Kfz-Kosten, kosten d un Ereignis — mille deux cent trente-quatre euros
//  devenaient un euro vingt-trois.
//
//  Trois formes arrivent du clavier, et la maison est allemande : « 1234,56 »,
//  « 1.234,56 » et — pave numerique — « 1234.56 ». La virgule, quand elle est
//  la, EST la decimale : tout point qui la precede est donc un millier. Sans
//  virgule, le point reste la decimale, exactement comme avant (« 12.5 » vaut
//  toujours douze et demi).
// ============================================================
const zahl = (s) => {
  const t = s == null ? "" : clean(String(s));   // 11.11 : null ≠ « null » (NaN)
  if (t === "") return null;
  return parseFloat((t.includes(",") ? t.replace(/\./g, "") : t).replace(",", "."));
}; /* AUD-D10-302 (04.11.2026) — au-delà du seuil (logic.js), la boîte RÉPÈTE le chiffre lu (75 l/100 km, 38 050 € partaient avec « ✓ Gespeichert ») ; « Korrigieren » rend le formulaire intact. Sur la même ligne : FuhrparkBereich est cité par numéro de ligne (k3-fuhrpark-mittel-09). */ const plausibelBestaetigt = async (frageText) => !frageText || frage({ titel: tt("Bitte Wert prüfen"), text: tt(frageText), okLabel: tt("Ja, so speichern"), abbrechenLabel: tt("Korrigieren"), gefahr: false });

const LEERES_FORMULAR = {
  id: null, kennzeichen: "", name: "", typ: "auto",
  verbrauch: "", tuevBis: "", status: "verfuegbar", notiz: "",
  adac: false, adacNummer: "", adacBis: "", // Wortlaut 23.07 : ADAC-Schutz
};

// 05.09.2026, S46/KONF2 — AU BOUT DE COMBIEN L'ATTENTE SE DIT. Le mesureur a
// sondé 8,8 s avant de rendre « cause non élucidée » ; une écriture réseau
// normale de cette maison revient bien en deçà (les Zuordnungen du même
// passage sont revenues sous la seconde). 6 s : assez long pour ne pas
// alarmer un réseau lent, assez court pour qu'un homme — et une sonde —
// lisent la phrase AVANT de conclure au silence.
const ANTWORT_FRIST_MS = 6000;

// ============================================================
//  ① Panneau Einstellungen — Verbrauch Auto & Bus (cahier §1)
// ============================================================
function VerbrauchEinstellungen({ einstellungen, speichern, toast }) {
  const [auto, setAuto] = useState(einstellungen.verbrauchAuto == null ? "" : String(einstellungen.verbrauchAuto));
  const [bus, setBus] = useState(einstellungen.verbrauchBus == null ? "" : String(einstellungen.verbrauchBus));
  const [busy, setBusy] = useState(false); const gzBasis = useRef({ verbrauchAuto: einstellungen.verbrauchAuto ?? null, verbrauchBus: einstellungen.verbrauchBus ?? null }); const [gzE, setGzE] = useState(null); const gzEingabe = useRef(null); const gzNeuRef = useRef(null); const gzWahl = (feld, wahl) => { const k = (gzE || []).find((x) => x.feld === feld); if (!k) return; const neu = gleichzeitigAufloesen(gzEingabe.current, [k], { [feld]: wahl }); gzEingabe.current = neu; const rest = gzE.filter((x) => x.feld !== feld); setGzE(rest.length ? rest : null); if (!rest.length) { gzNeuRef.current = neu; tuSpeichern(); } };   /* fix:fuhrpark_gleichzeitig_1218 (AUS : jamais lu) */
  const tuSpeichern = async () => { // busy VOR dem ersten await (K4-PLUS ①) : die Rückfrage AUD-D10-302 wartet, der zweite Klick trifft einen gesperrten Knopf
    setBusy(true); if (!await plausibelBestaetigt(verbrauchPlausibelFrage(zahl(auto)) || verbrauchPlausibelFrage(zahl(bus)))) { setBusy(false); return; }
    try {
      const gzNeu = gzNeuRef.current; gzNeuRef.current = null; const gzGesendet = gzNeu ? { verbrauchAuto: gzNeu.verbrauchAuto, verbrauchBus: gzNeu.verbrauchBus, vorher: gzNeu.vorher } : { verbrauchAuto: zahl(auto), verbrauchBus: zahl(bus), ...(gleichzeitigAn() ? { vorher: gzBasis.current } : {}) }; gzEingabe.current = gzGesendet; const gzErg = await speichern(gzGesendet); if (gleichzeitigAn() && gzErg) { gzBasis.current = { verbrauchAuto: gzErg.verbrauchAuto ?? null, verbrauchBus: gzErg.verbrauchBus ?? null }; setAuto(gzErg.verbrauchAuto == null ? "" : String(gzErg.verbrauchAuto)); setBus(gzErg.verbrauchBus == null ? "" : String(gzErg.verbrauchBus)); setGzE(null); }
      toast && toast(fz4Toast("✓", tt("Einstellungen gespeichert")));
    } catch (e) { if (gleichzeitigAn() && istGleichzeitig(e)) { setGzE(e.gleichzeitig); toast && toast(tt(GLEICHZEITIG_MELDUNG), "err"); } else toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("⚙️")}</span>
        <span className="sec-t">{tt("EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)")}</span></div>
      {/* `sec-b` porte la respiration de TOUTES les sections de l app. Sans
          lui, ce corps se collait au bord de la carte pendant que ses
          voisines s en ecartaient de 20 px — c est ca, le « disharmonieux ». */}
      <div className="sec-b">
      <div className="fp-einst" data-anker="fuhrpark-verbrauch-einstellungen">
        <label className="lbl">{tt("Auto l/100 km")}
          <ZahlFeld className="inp" min="0" nachkomma={2}
            value={auto} placeholder="8" onChange={(e) => setAuto(e.target.value)} /></label>
        <label className="lbl">{tt("Bus l/100 km")}
          <ZahlFeld className="inp" min="0" nachkomma={2}
            value={bus} placeholder="12" onChange={(e) => setBus(e.target.value)} /></label>
        {/* 05.09.2026, S73 — n°145 : LE BOUTON NOMME SA TÂCHE. Cet écran
            portait DEUX boutons au mot identique « Speichern » : celui-ci, qui
            écrit un réglage GLOBAL du parc (Verbrauch Auto/Bus), et celui du
            formulaire « ＋ Fahrzeug hinzufügen » qui vient plus bas dans la même
            page. Le mesureur de S73 a saisi son véhicule, cliqué « Speichern »
            — et c'est CE bouton-ci, premier dans le document, qui a répondu :
            le véhicule n'a jamais été enregistré (rendu « n'a pas persisté,
            motif non capturé »), et un réglage de toute la maison a été
            réécrit sans que personne l'ait demandé. Chaque bouton dit
            désormais CE QU'IL enregistre. */}
        {gzE ? <GleichzeitigFrage konflikte={gzE} onWahl={gzWahl} laeuft={busy} /> : null}<button className="btn-prim fp-einst-btn" disabled={busy} onClick={tuSpeichern}>{tt("Verbrauch speichern")}</button>
      </div>
      <div className="hint">{tt("Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.")}</div><GeldwertVorschlag toast={toast} onWert={(f, w) => { const a = f === "verbrauch"; (a ? setAuto : setBus)(String(w)); gzBasis.current = { ...gzBasis.current, [a ? "verbrauchAuto" : "verbrauchBus"]: w }; }} />
      </div>
    </section>
  );
}

// ============================================================
//  ② Carte véhicule (Fahrzeugliste) — TÜV-Ampel, Verbrauch, Status
// ============================================================
const EFFIZIENZ_FARBE = { wirtschaftlich: "gruen", in_ordnung: "gruen", pruefen: "orange", unwirtschaftlich: "rot" };

/** Lot G du 455 (OPTIMIERUNG §4.1) : le score d'efficacité d'UN véhicule — le
 *  mot, les points, les raisons, et ce que le Fuhrpark ne mesure pas. */
export function FahrzeugEffizienz({ e }) {
  if (!e) return null;
  return (
    <div className="kf-item-g kf-effizienz" data-anker="fp.effizienz">
      <div className="kf-item-z">
        <span className={"kf-chip " + (EFFIZIENZ_FARBE[e.stufe] || "grau")}>{tt("Effizienz")}: {tt(e.wort)}</span>
        <span className="fns mono">{e.summe} {tt("Punkte")}</span>
        {(e.punkte || []).map((pk, i) => <span key={i} className="fns">{ttSatz(pk.grund)}</span>)}
      </div>
      {(e.leer || []).length > 0 && <div className="fns" data-anker="fp.effizienz-leer">{tt("Diesen Monat nicht eingetragen")}: {e.leer.map((x) => tt(x)).join(", ")}</div>}{e.luecken.length > 0 &&
        <div className="fns" data-anker="fp.effizienz-luecken">
          {tt(e.laedt ? "wird gelesen" : "nicht gelesen")}: {e.luecken.map((x) => tt(x)).join(", ")}
        </div>}
    </div>
  );
}

function FahrzeugKarte({ f, einstellungen, mitarbeiter, bearbeiten, loeschen, zuordnungen = [], effizienz = null, verbundenWelt = null, protokolle = null }) {   // protokolle : le véhicule pas encore rendu ; CH5 : le monde du volet Verbunden, lu par la liste
  const st = statusInfo(f.status);
  const tuev = tuevInfo(f.tuevBis);
  const v = effektiverVerbrauch(f, einstellungen);
  const ma = (mitarbeiter || []).find((m) => m.id === f.mitarbeiterId) || null;
  // DEPUIS QUAND. `mitarbeiterFuerFahrzeugAm` existait, était testée, et
  // n'était appelée par personne (inventaire 08.08). La carte disait QUI
  // conduit — jamais depuis quand, alors que la période est historisée juste
  // à côté, dans l'onglet Zuordnung.
  // DÉFAUT n°330 : elle prenait N'IMPORTE QUELLE période couvrant le jour —
  // une période BORNÉE d'un autre homme suffisait à écrire « niemand
  // zugeordnet · seit 22.08.26 ». Nom et date viennent de la même période.
  const periode = laufendePeriodeDesFahrers(zuordnungen, f, heuteIso());

  return (
    <div className={"kf-item " + st.farbe} data-anker="fp.fahrzeug" data-fuhrpark-key={f.id}>
      <div className="kf-item-h">
        <b className="kf-item-t"><LinienIcon name={f.typ === "bus" ? "truck" : "auto"} size={18} className="zeile-ic" /> {f.kennzeichen}{f.name ? " · " + f.name : ""}</b>
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
        {f.adac && (() => { const bis = f.adacBis ? String(f.adacBis).slice(0, 10) : "", tage = bis ? Math.round((Date.parse(bis) - Date.parse(heuteIso())) / 864e5) : null; /* F5 (audit M12 05.12) : l'échéance comme l'onglet ADAC ; bald = 30 Tage, le palier du serveur (fuhrpark:adac_frist_1204) */ return <Hinweis className={"kf-chip " + (tage == null ? "gruen" : tage < 0 ? "rot" : tage <= FUHRPARK_WARN_STUFEN[1] ? "orange" : "gruen")} title={(f.adacNummer ? tt("ADAC-Nr.") + " " + f.adacNummer : "") + (f.adacBis ? " · " + tt("bis") + " " + fuehrerscheinDatumLabel(f.adacBis) : "")}><LinienIcon name="schild" size={14} className="zeile-ic" /> {tt("ADAC")}{bis ? " · " + tt("bis") + " " + fuehrerscheinDatumLabel(f.adacBis) : ""}{tage == null ? "" : tage < 0 ? " · " + tt("abgelaufen") : tage <= FUHRPARK_WARN_STUFEN[1] ? " · " + tt(inTagenWort(tage)) : ""}</Hinweis>; })()}
        {tuev && (
          <Hinweis className={"kf-chip " + tuev.farbe} title={warnText(tt(fz02An() ? "TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen. Im Radar „TÜV & Wartung“ gilt das Erinnerungsfenster: orange ≤ 60 · rot ≤ 30." : "TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen."))}>
            TÜV {tagLbl(f.tuevBis)}
            {tuev.stufe === "abgelaufen" ? " · " + tt("abgelaufen")
              : tuev.tage <= baldTage() ? ` · ${tt(tageZahl(tuev.tage))}` : ""}   {/* REP.5 : 30 */}
          </Hinweis>
        )}
      </div>
      <div className="kf-item-z">
        <span><LinienIcon name="fuel" size={16} className="zeile-ic" /> {lKm(v.wert)}{v.quelle !== "fahrzeug" ? ` (${tt(v.quelle === "einstellung" ? "Einstellung" : "Standard")})` : ""}</span>
        {/* n°218 : un Mitarbeiter disparu se dit, il ne s'affiche pas en id nu. */}
        <span><LinienIcon name="person" size={16} className="zeile-ic" /> {f.mitarbeiterId ? ((ma && ma.name) || (stammUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : f.mitarbeiterId + " · " + tt("nicht mehr vorhanden"))) : rueckholungOffen({ zuordnungen, protokolle: protokolle || [], fahrzeuge: [f] }, f.id) ? `${tt("noch nicht zurück")}: ${rueckholungOffen({ zuordnungen, protokolle: protokolle || [], fahrzeuge: [f] }, f.id).mitarbeiterName || ""}` : befristetZugeordnet(zuordnungen, f, heuteIso()) ? tt("kein fester Fahrer") : tt("niemand zugeordnet")}<Befristet f={f} zuordnungen={zuordnungen} />
          {periode && periode.von ? ` · ${tt("seit")} ${tagLbl(periode.von)}` : ""}</span>
        {f.halterName&&<span><LinienIcon name="schloss" size={16} className="zeile-ic" /> {tt("Halter")}: {f.halterName}</span>}
        {f.versicherungsnummer&&<span><LinienIcon name="schild" size={16} className="zeile-ic" /> {tt("Versicherung")}: {f.versicherungsnummer}</span>}
      </div>
      {f.notiz && <div className="kf-item-g"><LinienIcon name="stift" size={14} className="zeile-ic" /> {f.notiz}</div>}<BearbeitetGerade art="fahrzeug" id={f.id} />
      {effizienz && <FahrzeugEffizienz e={effizienz} />}
      <div className="kf-lt-akt no-print">
        <button className="btn-ghost sm" data-anker="fp.fahrzeug-bearbeiten" onClick={() => bearbeiten(f)}>{ik("stift")}{tt("Bearbeiten")}</button>
        <button className="btn-ghost sm" data-anker="fuhrpark-fahrzeug-loeschen" data-id={f.id} onClick={() => loeschen(f)}>{ik("kreuz")}{tt("Löschen")}</button>
      </div><VerbundenKnopf objekt={{ art: "fahrzeug", id: f.id }} welt={verbundenWelt} />
    </div>
  );
}

// ---------- Formulaire ajout / édition d'un véhicule ----------
function FahrzeugFormular({ start, speichern, schliessen, toast }) {
  const [f, setF] = useState(() => (start && start.id ? { ...start, vorher: start } : start)); const [gz, setGz] = useState(null); const fJetzt = useRef(null); fJetzt.current = f; const [gzNochmal, setGzNochmal] = useState(0); useEffect(() => { if (gzNochmal) tuSpeichern(); }, [gzNochmal]); const gzWahl = (feld, wahl) => { const k = (gz || []).find((x) => x.feld === feld); if (!k) return; const neu = gleichzeitigAufloesen(fJetzt.current, [k], { [feld]: wahl }); if (wahl === "server" && typeof neu[feld] === "number") neu[feld] = String(neu[feld]); fJetzt.current = neu; setF(neu); const rest = gz.filter((x) => x.feld !== feld); setGz(rest.length ? rest : null); if (!rest.length) setGzNochmal((n) => n + 1); };   /* fix:fuhrpark_gleichzeitig_1218 (AUS : jamais lu) */
  const [busy, setBusy] = useState(false);
  // ============================================================
  //  BUGS-947 S136-1 — LE FORMULAIRE QUI FERMAIT CELUI DU VOISIN.
  //
  //  Passe la Frist de 6 s, « Abbrechen » revit et rend l ecran a l homme
  //  (S46/KONF2) — mais `tuSpeichern` CONTINUE. Quand l ecriture revenait, elle
  //  appelait encore `schliessen()`, c est-a-dire `setForm(null)` chez le
  //  parent : le formulaire ALORS ouvert — un autre vehicule, deja a moitie
  //  rempli — se fermait tout seul, et sa saisie etait perdue. Et le toast
  //  « Fahrzeug gespeichert » parlait d un geste que l homme avait abandonne.
  //
  //  Une fois parti, il est parti : ce formulaire-ci ne ferme plus rien et ne
  //  dit plus rien. La phrase deja affichee tient sa promesse — ce qui est
  //  arrive, c est la LISTE qui le dira.
  // ============================================================
  const verlassen = useRef(false);
  const verlassenUndSchliessen = () => { verlassen.current = true; schliessen(); };
  // 05.09.2026, S11 — LE REFUS QUE PERSONNE NE LISAIT. Le mesureur a tenté
  // DEUX fois de semer `H-JS 412` par ce formulaire ; il a rendu « n'ont pas
  // persisté » sans pouvoir dire pourquoi, parce que le seul mot que la porte
  // rendait (« Kennzeichen ist Pflicht », « Kennzeichen bereits vergeben »,
  // « Verbrauch muss größer 0 sein » — logic.js#fahrzeugFehler) partait dans un
  // toast qui s'efface. Doctrine n°83 : ce qui refuse une saisie paraît À
  // L'ENDROIT MÊME OÙ ON L'A SAISIE, et il y reste tant que rien n'a changé.
  // Le toast demeure (il alerte) ; le motif, lui, s'écrit au formulaire.
  const [fehler, setFehler] = useState("");
  // ============================================================
  //  05.09.2026 (soir), S46/KONF2 — L'ATTENTE QUI NE DIT RIEN.
  //
  //  TROIS passages de mesure, le MÊME jour, sur CE formulaire, ont rendu la
  //  même phrase — et aucun n'a pu nommer la cause :
  //   · S73 (matin) : « Kennzeichen et date TÜV saisis et relus corrects,
  //     Speichern cliqué — mais le véhicule N'A PAS PERSISTÉ. Le message de
  //     refus éventuel n'a pas été capturé : cause exacte non isolée. »
  //   · S44 (04 h) : DEUX sondes de rattrapage écrites pour la seule création
  //     d'un véhicule (`s44-retry-creation-207`, `s44-creation-precise`).
  //   · S46/KONF2 (21 h 08, SCHIRM-KONF2-VOIE5.json, mesures `s46_*`) :
  //     `formEncoreOuvert:true`, `erreurForm:null`, plaque absente de la liste
  //     — après 8,8 s d'attente active. Trois tentatives, zéro mot à l'écran,
  //     zéro erreur console (`console_erreurs: 0`).
  //
  //  CE QUE LA PORTE DIT, ELLE : rien à lui reprocher. Le banc
  //  `agenten-konf2-s46-die-tuer-die-nicht-antwortet` rejoue la charge EXACTE
  //  de ce formulaire — injection { rolle, schreibRechte } de S45 comprise —
  //  et le véhicule est créé, ou refusé EN SE NOMMANT. La porte répond.
  //
  //  CE QUI MANQUAIT EST DONC ICI : entre le clic et la réponse, l'écran
  //  n'avait AUCUN état lisible. `busy` grisait le bouton, et c'est tout. Si le
  //  magasin ne répond jamais — une écriture réseau n'a pas d'échéance
  //  (`lib/storage.js#sSet` attend `window.storage.set` sans délai, et
  //  `sSeriell` range la suivante DERRIÈRE elle) — la promesse reste pendante,
  //  `schliessen()` n'arrive pas, le `catch` non plus : le formulaire se fige
  //  SANS UN MOT. C'est le n°83 d'un cran plus loin : ce qui refuse une saisie
  //  se dit là où on l'a saisie — ET CE QUI NE RÉPOND PAS AUSSI.
  //
  //  Deux écrits, jamais un mensonge sur l'issue :
  //   · pendant l'envoi, le formulaire DIT qu'il envoie ;
  //   · passé le délai, il dit que le magasin N'A PAS ENCORE répondu et que la
  //     saisie reste — il ne dit pas « échoué » : il ne le sait pas.
  //  Le bouton, lui, ne change pas de mot (S73, n°145 : un seul « Fahrzeug
  //  speichern » dans l'écran, et les sondes le visent par ce mot-là).
  // ============================================================
  const [wartet, setWartet] = useState(false);
  const wartUhr = useRef(null);
  useEffect(() => () => { if (wartUhr.current) clearTimeout(wartUhr.current); }, []);
  const patch = (p) => { setFehler(""); setF((x) => ({ ...x, ...p })); };
  const tuSpeichern = async () => {
    setBusy(true); if (!await plausibelBestaetigt(verbrauchPlausibelFrage(zahl(f.verbrauch)))) { setBusy(false); return; } // K4-PLUS ① : busy VOR dem ersten await, auch vor der Rückfrage AUD-D10-302
    setFehler("");
    setWartet(false);
    if (wartUhr.current) clearTimeout(wartUhr.current);
    wartUhr.current = setTimeout(() => setWartet(true), ANTWORT_FRIST_MS);
    try {
      await speichern({
        ...f,
        kennzeichen: clean(f.kennzeichen), name: clean(f.name) || null,
        // BUGS-947 S136-7 : la MEME lecture que partout ailleurs dans cet
        // ecran — une consommation tapee « 8,5 » ou « 8.5 » se lit pareil.
        verbrauch: zahl(f.verbrauch),
        tuevBis: f.tuevBis || null, notiz: clean(f.notiz) || null,   // REV-FUHRPARK 11 (P069-09) : `f.vorher` (posé à l'ouverture) voyage avec `...f` — seuls les champs touchés s'écrivent
      });
      // BUGS-947 S136-1 : l homme a ferme — on ne touche plus a l ecran.
      if (verlassen.current) return;
      toast && toast(fz4Toast("✓", tt("Fahrzeug gespeichert")));
      schliessen();
    } catch (e) {
      if (verlassen.current) return; if (gleichzeitigAn() && istGleichzeitig(e)) { setGz(e.gleichzeitig); setFehler(tt(GLEICHZEITIG_MELDUNG)); return; }
      // Le formulaire NE SE FERME PAS et garde la saisie : l'homme corrige ce
      // qu'on vient de lui nommer, il ne retape pas huit champs.
      setFehler(klartextBreit(tt(e && e.message ? e.message : "Fahrzeug nicht gespeichert")));
      // BUGS-947 S136-2 : `tt(undefined)` rend undefined — un rejet qui porte
      // une chaine nue (ou null) donnait un toast VIDE, et `e.message` sur un
      // rejet `null` jetait DANS le catch, laissant `busy` accroche. Le toast
      // dit la meme phrase de repli que le champ juste au-dessus.
      toast && toast(tt(e && e.message ? e.message : "Fahrzeug nicht gespeichert"), "err");
    } finally {
      // La réponse est là (bonne ou mauvaise) : l'attente s'éteint AVANT que le
      // bouton se rende, sinon un envoi lent laisserait sa phrase derrière lui.
      // Dans un `finally` depuis S136-1 : les deux sorties ci-dessus rendent
      // la main, et l horloge ne doit pas leur survivre.
      if (wartUhr.current) { clearTimeout(wartUhr.current); wartUhr.current = null; }
      setWartet(false);
      setBusy(false);
    }
  };
  return (
    <div className="kf-item blau rf-fuhrpark-form" data-anker="fuhrpark-fahrzeug-anlegen">
      <div className="kf-item-h"><b className="kf-item-t">
        {f.id ? <><LinienIcon name="stift" size={16} className="zeile-ic" /> {tt("Fahrzeug bearbeiten")}</> : <>{ik("plus", 16)}{tt("Fahrzeug hinzufügen")}</>}</b></div>{f.id ? <BearbeitetGerade art="fahrzeug" id={f.id} ich /> : null}
      <div className="fp-form">
        <label className="lbl">{tt("Kennzeichen")} *
          <input className="inp" value={f.kennzeichen} placeholder="GG-JS 123"
            onChange={(e) => patch({ kennzeichen: e.target.value })} /></label>
        <label className="lbl">{tt("Bezeichnung (z. B. VW Caddy)")}
          <input className="inp" value={f.name || ""}
            onChange={(e) => patch({ name: e.target.value })} /></label>
        <div className="lbl">{tt("Fahrzeugtyp")}
          <div className="fp-typ">
            {[["auto", "auto", "Auto"], ["bus", "truck", "Bus"]].map(([typ, ic, lbl]) => (
              <button key={typ} className={"btn-ghost sm" + (f.typ === typ ? " fp-typ-on" : "")} aria-pressed={f.typ === typ}
                onClick={() => patch({ typ })}><LinienIcon name={ic} size={16} className="zeile-ic" /> {tt(lbl)}</button>
            ))}
          </div>
        </div>
        <label className="lbl">{tt("Eigener Verbrauch l/100 km (leer = Einstellung/Standard)")}
          <ZahlFeld className="inp" min="0" nachkomma={2}
            value={f.verbrauch == null ? "" : f.verbrauch}
            onChange={(e) => patch({ verbrauch: e.target.value })} /></label>
        <label className="lbl">{tt("TÜV bis")}
          <DatumFeld className="inp" value={f.tuevBis || ""}
            onChange={(e) => patch({ tuevBis: e.target.value })} /></label>
        <label className="lbl">{tt("Status")}
          <JosanWahl className="inp" value={f.status}
            onChange={(e) => patch({ status: e.target.value })}>
            {FAHRZEUG_STATUS.map((s) => <option key={s} value={s}>{tt(statusInfo(s).label)}</option>)}
          </JosanWahl></label>
        <label className="lbl fz-prot-check">{/* Wortlaut 23.07 : quelles voitures ont déjà l'ADAC */}
          <input type="checkbox" checked={!!f.adac} onChange={(e) => patch({ adac: e.target.checked })} />
          <span><LinienIcon name="schild" size={16} className="zeile-ic" /> {tt("Hat ADAC-Schutz")}</span></label>
        {f.adac && <>
          <label className="lbl">{tt("ADAC-Nr. (optional)")}
            <input className="inp" value={f.adacNummer || ""} onChange={(e) => patch({ adacNummer: e.target.value })} /></label>
          <label className="lbl">{tt("ADAC gültig bis (optional)")}
            <DatumFeld className="inp" value={f.adacBis || ""} onChange={(e) => patch({ adacBis: e.target.value })} /></label>
        </>}
        <label className="lbl">{tt("Notiz (optional)")}
          <textarea className="inp ta" rows={2} value={f.notiz || ""}
            onChange={(e) => patch({ notiz: e.target.value })} /></label>
      </div>
      {/* S11 : le motif du refus, écrit ici, et il y reste jusqu'à la correction. */}
      {fehler && <div className="hint rot fp-form-fehler">{fzI("✕")}{fehler}</div>}
      {/* S46/KONF2 : l'envoi a une VOIX, et le silence a une fin nommée.
          Deux lignes distinctes du motif de refus — un refus et une attente
          ne sont pas la même nouvelle, et un mesureur doit pouvoir les
          distinguer d'un seul regard (`.fp-form-warte`, `.fp-form-stumm`). */}
      {busy && !wartet && <div className="hint fp-form-warte" role="status"><LinienIcon name="clock" size={14} className="zeile-ic" /> {tt("Wird gespeichert …")}</div>}
      {busy && wartet && <div className="hint rot fp-form-stumm" role="status">
        <LinienIcon name="clock" size={14} className="zeile-ic" /> {tt("Der Speicher hat noch nicht geantwortet. Deine Eingabe bleibt stehen — nichts ist verloren.")}</div>}
      {/* ============================================================
          06.09.2026, S46/KONF2 — LA SORTIE DE SECOURS DU SILENCE.
          Trouvée en REPRENANT le ROUGE de confirmation, à la lecture de ce
          bloc : la phrase ci-dessus promet « nichts ist verloren », et l'écran
          la CONTREDISAIT dans la même carte. Les DEUX boutons portaient
          `disabled={busy}` — « Abbrechen » compris. Une écriture qui ne revient
          jamais laisse `busy` vrai POUR TOUJOURS (lib/storage.js#sSet attend
          `window.storage.set` sans échéance, et `sSeriell` range la suivante
          derrière elle) : l'homme lit « ta saisie reste » devant deux boutons
          morts, et sa seule issue est de recharger la page — le seul geste qui,
          lui, perd VRAIMENT la saisie. La promesse était juste ; la porte de
          sortie manquait.
          Passé la Frist, la carte REND LA MAIN. « Abbrechen » revit : il ne
          coupe rien — l'écriture partie continue son chemin et son toast
          viendra — il rend l'écran à l'homme. Et la ligne ci-dessous dit ce que
          fermer COÛTE, et où la vérité se lira. On ne troque pas un mensonge
          contre un autre : l'écran ne prétend ni que c'est perdu, ni que c'est
          arrivé — il nomme le seul endroit qui le saura, la liste.
          ============================================================ */}
      {busy && wartet && <div className="hint fp-form-stumm-weg">
        {tt("Du kannst trotzdem schließen — die Felder sind dann fort, und ob die Schreibung ankommt, sagt dir erst die Liste.")}</div>}
      {gz ? <GleichzeitigFrage konflikte={gz} onWahl={gzWahl} laeuft={busy} /> : null}<div className="kf-lt-akt no-print">
        {/* 05.09.2026, S73 — n°145 (voir VerbrauchEinstellungen) : le bouton
            qui enregistre LE VÉHICULE le dit, et ne se confond plus avec le
            « Speichern » des réglages de Verbrauch posé plus haut. */}
        {f.id && f.vorher && f.status !== f.vorher.status && (f.status === "werkstatt" || f.status === "stillgelegt") ? <FolgenTor geste="fahrzeug_aus" daten={{ fahrzeugId: f.id, kennzeichen: f.kennzeichen }} toast={toast} /> : null}<button className="btn-prim fp-einst-btn" disabled={busy} onClick={tuSpeichern}>{tt("Fahrzeug speichern")}</button>
        {/* S46/KONF2 : `busy && !wartet` et non `busy`. Tant que la réponse peut
            encore venir vite, on ne laisse pas partir au milieu d'un envoi ;
            passé la Frist, l'homme n'est plus l'otage d'une promesse pendante. */}
        <button className="btn-ghost sm" disabled={busy && !wartet} onClick={verlassenUndSchliessen}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

function FahrzeuglisteTab({ fp, mitarbeiter, toast, akteur, preisEurL = null }) { const ltE = useLeitstand({ enabled: true }), effQ = useEffizienzQuellen({ anfragen: ltE.anfragen, anfragenLaedt: ltE.laedt || !!ltE.leseFehler });   // N6 24.12 : km, Liter, Plätze, Stillstand — gelesen statt « nicht gemessen »
  const [form, setForm] = useState(null); const lf = useFuhrparkFilter(fp.fahrzeuge, fahrzeugFelder, fp, mitarbeiter);
  const loeschen=async(f)=>{
    // Cascade : le véhicule emporte ses affectations, ses événements, ses coûts.
    // 04.09.2026 (règle 1 de Proprietaire) — la boîte disait la cascade mais jamais
    // qu'elle est SANS RETOUR : `fp.loeschen` n'a aucune corbeille (audit A2-17,
    // §0.3). La phrase qui vaut « irréversible » est désormais écrite, et le
    // bouton nomme sa tâche (n°145).
    // 05.09.2026, S46 (mesuré à l'écran) — la boîte récitait des CATÉGORIES
    // (« Zuordnungen, Ereignisse, Kosten und Versicherungen ») sans un seul
    // chiffre : celui qui décide ne savait pas s'il perdait un papier ou
    // quarante. Elle annonce désormais l'emport COMPTÉ, lu de la même source
    // que la cascade elle-même — et quand rien ne pend au véhicule, elle le dit
    // au lieu de menacer dans le vide.
    const umfang = fahrzeugKaskadeUmfang(fp, f.id);
    // 23.09.2026 (Gate Sweep ⑤) — et le MOTIF, que la porte exige depuis le
    // 17.09 : la voiture emporte ses coûts, ses assurances et ses papiers.
    const fo=folgeFuer("fz_weg",{fahrzeugId:f.id},"Löschen");const antwortFz=await frage({folgen:fo,titel:tt("Fahrzeug wirklich löschen?"),text:f.kennzeichen+(f.name?" · "+f.name:""),
      details:fahrzeugKaskadeText(umfang, tt)
        +" "+(papierkorbAn()?tt(KORB_SATZ):tt("Es gibt keinen Papierkorb für Fahrzeuge.")+" "+tt("Dieser Schritt ist unwiderruflich.")),
      gefahr:true,okLabel:tt("Ja, Fahrzeug löschen"),
      wort:tt("LÖSCHEN"),eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}});
    if(!antwortFz||!antwortFz.ok)return;
    // 03.09.2026, R12/A13 — la corbeille signait « System » : l'akteur du
    // profil courant part avec le geste (n°129, la suppression NOMME son objet
    // ET son auteur ; la facade repository.loeschen(id, akteur) le porte).
    // 06.09.2026 · S45, SECONDE CONFIRMATION KONF2 — LE GESTE LE PLUS
    // DESTRUCTEUR DE CET ÉCRAN ÉTAIT LE SEUL SANS BOUCHE. Ces deux lignes
    // n'avaient AUCUN `catch` : la promesse rejetée du dépôt partait dans le
    // vide, et l'homme voyait la boîte se fermer sans un mot — ni « c'est
    // fait », ni « on te l'a refusé ». Tant que la porte réseau laissait tout
    // passer, le trou ne se voyait pas ; du jour où elle refuse (le droit
    // `fuhrpark` retiré en session vivante, cellule « Rollen & droits » de
    // S45), un refus MUET aurait été pire que pas de porte du tout — l'homme
    // aurait cru la voiture effacée. Le motif du dépôt est celui qu'on lit :
    // même geste que `tuZuordnen` douze cartes plus bas.
    try {
      await fp.loeschen({ id: f.id, akteur, grund: String(antwortFz.text || "").trim() });
      toast && toast(wortOderWartet(tt("Fahrzeug gelöscht"), "state:fuhrpark", tt(WARTET_TEXT))); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }};

  // Konzept Optimierung 08.08 §4.1 — ce qui coûte pour rien dans le parc.
  // Les chiffres viennent des sources OFFICIELLES du Fuhrpark : Ereignisse
  // (pannes, coûts) et Kfz-Kosten. Ce qui n'est pas connu se tait.
  // BUGS-947 S136-3 : le mois etait frappe DANS le memo et absent de ses
  // dependances — une session laissee ouverte par-dessus le 1er du mois gardait
  // les chiffres de l ancien mois jusqu a ce qu une autre source bouge. Le mois
  // est calcule dehors (en heure de Berlin sous la clé : `monthKey` du module, gros-1 n°19) et compte dans les deps.
  const effizienzMonat = monthKey(new Date());
  const effizienzDaten = useMemo(() => mitGelesenem(effizienzDatenJeFahrzeug({
    fahrzeuge: fp.fahrzeuge, ereignisse: fp.ereignisse, kfzKosten: fp.kfzKosten,
    zuordnungen: fp.zuordnungen, monat: effizienzMonat, heute: heuteIso() }), { ...effQ, fahrzeuge: fp.fahrzeuge, preisEurL, monat: effizienzMonat, heute: heuteIso() }), // AUD-D10-304 : jours observés
  [fp.fahrzeuge, fp.ereignisse, fp.kfzKosten, fp.zuordnungen, effizienzMonat, effQ, preisEurL]);
  // Lot G du 455 (OPTIMIERUNG §4.1) : le SCORE de chaque véhicule, lu ici et
  // nulle part ailleurs auparavant. Ce que le Fuhrpark ne mesure pas (km,
  // consommation réelle, places occupées) est dit « nicht gemessen », jamais 0.
  const effizienz = useMemo(() => Object.fromEntries((fp.fahrzeuge || []).map((f) =>
    [f.id, { ...effizienzAnzeige(f, effizienzDaten[f.id], null, { sitzeFn: sitzplaetze }), laedt: effQ.laedt }])),
  [fp.fahrzeuge, effizienzDaten, effQ.laedt]); const verbundenWelt = useMemo(() => ({ jetzt: new Date().toISOString(), fahrzeuge: fp.fahrzeuge || null, fzZuordnungen: fp.zuordnungen || null, stammdaten: { mitarbeiter: mitarbeiter || [] }, fzEreignisse: fp.ereignisse || null, fzKosten: fp.kfzKosten || null }), [fp.fahrzeuge, fp.zuordnungen, fp.ereignisse, fp.kfzKosten, mitarbeiter]);   // PLAN SMART 12.11 · CH5 : ce que la liste a DÉJÀ lu, rien de plus (une clé absente = « nicht gelesen »)
  const unnoetig = useMemo(() => {
    // Le motif « … ohne gefahrene Kilometer » affirmerait une absence de
    // kilomètres que personne ici n'a relevée : il se tait tant que le parc
    // n'en mesure pas. Les autres motifs, eux, reposent sur des faits du mois.
    return unnoetigeFahrzeuge(fp.fahrzeuge || [], effizienzDaten, null, { sitzeFn: sitzplaetze })
      .filter((u) => u.typ !== "kosten_ohne_aktivitaet");
  }, [fp.fahrzeuge, effizienzDaten]);

  return (
    <div className="kf-lt rf-fuhrpark rf-fuhrpark-liste" data-anker="fzliste">
      {unnoetig.length > 0 &&
        <section className="sec" data-anker="fp.unnoetig">
          <div className="sec-h"><span className="sec-n">{secIkone("💡")}</span>
            <span className="sec-t">{tt("WAS DER FUHRPARK UNNÖTIG KOSTET")} ({unnoetig.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Vorschläge aus den eigenen Zahlen des Fuhrparks — entschieden wird hier, nicht automatisch.")}</div>
            {unnoetig.map((u, i) => (
              <div key={i} className="drow">
                <span className="wchip amber">{u.kennzeichen || u.baustelle}</span>
                <span className="grow">{u.text} <span className="fns">{fzI("→")}{tt(u.empfehlung)}</span></span>
                {u.ersparnisMonat > 0 && <span className="wchip green">{euro(u.ersparnisMonat)}/{tt("Monat")}</span>}
              </div>))}
          </div>
        </section>}
      <Kurz was={tt("Verbrauch einstellen")} wert="l/100 km" art="bereich" unten><VerbrauchEinstellungen einstellungen={fp.einstellungen}
        speichern={fp.einstellungenSpeichern} toast={toast} /></Kurz>
      <section className="sec" data-anker="fp.fahrzeuge">
        <div className="sec-h"><span className="sec-n">{secIkone("🚙")}</span>
          <span className="sec-t">{tt("FUHRPARK — FAHRZEUGE")} ({fp.fahrzeuge.length})</span>
          <span className="grow" />
          {!form && <button className="btn-ghost sm no-print"
            onClick={() => setForm({ ...LEERES_FORMULAR })}>{ik("plus")}{tt("Fahrzeug hinzufügen")}</button>}
        </div>
        <div className="sec-b">
        {/* 05.09.2026, vague PREMIUM — UN CONTENU DE FORME CONNUE ARRIVE EN
            SQUELETTE (langue de design, §7) : trois barres de largeurs
            differentes disent OU regarder quand la liste des vehicules
            arrive. Le mot reste le meme, a la meme clef ; il coiffe le
            squelette et porte le role=status pour le lecteur d ecran. */}
        {fp.laedt && <div className="kf-laden" role="status">
          <span className="kf-laden-t">{tt("Wird geladen …")}</span>
          <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
        </div>}
        {!fp.laedt && !fp.fahrzeuge.length && !form &&
          <div className="hint">{tt(leerSatz("Noch keine Fahrzeuge — lege das erste an.", QUELLE.fuhrpark))}</div>}
        {fp.fahrzeuge.length > 0 && <ListenFilter lf={lf} label={tt("Fahrzeuge filtern")} platzhalter={tt("Kennzeichen, Modell, Fahrer …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />}<div className="kf-liste">
          {/* Nouveau véhicule : formulaire en tête. ÉDITION : le formulaire
              remplace la carte cliquée (42 véhicules → plus de remontée en
              haut de page pour modifier le dernier de la liste). */}
          {form && !form.id && <FahrzeugFormular start={form} speichern={fp.speichern}
            schliessen={() => setForm(null)} toast={toast} />}
          {fp.fahrzeuge.filter((f) => (form && form.id === f.id) || lf.passt(f)).map((f) => (
            form && form.id === f.id
              ? <FahrzeugFormular key={f.id} start={form} speichern={fp.speichern}
                  schliessen={() => setForm(null)} toast={toast} />
              : <Kurz key={f.id} {...fzZeile(f, fp, mitarbeiter)}><FahrzeugKarte f={f} einstellungen={fp.einstellungen} mitarbeiter={mitarbeiter}
                  loeschen={loeschen} zuordnungen={fp.zuordnungen} effizienz={effizienz[f.id]} verbundenWelt={verbundenWelt} protokolle={fp.protokolle}
                  bearbeiten={(x) => setForm({ ...LEERES_FORMULAR, ...x, verbrauch: x.verbrauch == null ? "" : x.verbrauch, notiz: x.notiz || "", tuevBis: x.tuevBis || "" })} /></Kurz>
          ))}
        </div>
        <Erklaerung><div className="hint">{warnText(tt("TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen. Frühere Erinnerung (J-60/J-30) im Menü „TÜV & Wartung“."))}</div></Erklaerung>
        </div>
      </section>{infoAn() ? <LetzteUebergaben fahrzeuge={fp.fahrzeuge} protokolle={fp.protokolle} /> : null}
    </div>
  );
}

// ============================================================
//  ③ Zuordnung Auto ↔ Mitarbeiter (historisiert)
// ============================================================
// ============================================================
//  §4.1 — QUEL VÉHICULE POUR CE TRAJET ? On dit combien de personnes et
//  combien de kilomètres ; la liste répond, chaque ligne avec SES raisons.
//  Un véhicule qui ne peut pas rouler ou dans lequel l'équipe ne rentre
//  pas ne figure pas dans la liste : ce n'est pas un mauvais choix, c'est
//  un choix impossible.
// ============================================================
// 04.09.2026, Proprietaire, 17 h 20 — « WELCHES FAHRZEUG … Schließen doit être
// mieux formaté ». Ce qui était mesuré AVANT le geste, dans ce seul panneau :
//   · le « Schließen » était un `.linkbtn` nu poussé par un `<span className="grow">`
//     — un lien perdu au bout d'un en-tête, là où toutes les sections de la
//     maison posent un `.btn-ghost.sm` dans `.sec-act` (la Fahrzeugliste juste
//     au-dessus le fait déjà) ;
//   · SIX tailles en px vivaient en style de ligne dans ce panneau
//     (marginBottom:10, marginTop:8, marginTop:8, marginTop:10, maxWidth:90,
//     maxWidth:110 — plus un gap:8) alors que la maison nomme ses largeurs
//     en `ch` (`.inp.w-menge`, R8 du 04.09) ;
//   · les raisons d'un véhicule sortaient en UNE phrase `join(" · ")` — la
//     ligne interdite de 200 caractères — et leurs nombres portaient le POINT
//     décimal de JavaScript (« 7.5 l/100 »), pendant que tout l'écran allemand
//     à côté écrit la virgule ;
//   · les places et la consommation, deux faits chiffrés, n'étaient nulle part :
//     elles ne vivaient que noyées dans la phrase des raisons.
// Formatage seulement : le classement, le filtre et les points restent le fait
// de `fahrzeugEmpfehlung` — on ne fait que le mettre en page.

/** Les raisons arrivent de la logique avec le point décimal de JavaScript
 *  (`${verbrauch} l/100`, `~${R2(x)} l für …`). L'écran allemand écrit la
 *  virgule : conversion D'AFFICHAGE, la donnée n'est pas touchée.
 *  La règle ne mord QUE sur une décimale isolée d'une ou deux positions —
 *  `R2` n'en rend jamais davantage. Un point pris dans une chaîne de points
 *  (04.09.2026) ou suivi d'un troisième chiffre (1.250, le séparateur de
 *  milliers ALLEMAND, qui est déjà le bon caractère) reste intact : un
 *  formateur d'affichage n'a pas le droit d'abîmer une date. */
const kommaZahl = (s) => String(s).replace(/(^|[^\d.])(\d+)\.(\d{1,2})(?![\d.])/g, "$1$2,$3");   // HF-IOS 30.11 : sans lookbehind (iOS < 16.4) — le caractère d'avant est rendu tel quel (banc hf-ios)

/** Une proposition = UNE ligne de liste : rang à gauche (jeton de largeur
 *  fixe), plaque qui replie, points à droite en tabulaire ; puis les faits
 *  chiffrés en lignes alignées `étiquette .fns / valeur`, et les raisons en
 *  jetons qui replient — jamais une phrase d'un seul tenant. */
export function FahrzeugVorschlagZeile({ v, rang }) {
  const best = rang === 1;
  return (
    <div className={"kf-item " + (best ? "gruen" : "grau")}>
      <div className="kf-item-h">
        <span className={"wchip " + (best ? "gold" : "blue")}>{best ? "★ 1" : rang}</span>
        <b className="kf-item-t">{v.kennzeichen}</b>
        {best && <span className="kf-chip gruen">{tt("Empfehlung")}</span>}
        <span className="grow" />
        <span className="kf-chip grau mono">{v.punkte} {tt("Punkte")}</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Plätze")}</span>
        <span className="grow mono">{v.sitze > 0 ? v.sitze : "—"}</span>
      </div>
      <div className="drow">
        <span className="w150 fns">{tt("Verbrauch")}</span>
        <span className="grow mono">{v.verbrauch > 0 ? lKm(v.verbrauch) : "—"}</span>
      </div>
      {(v.gruende || []).length > 0 &&
        <div className="kf-item-z">
          {v.gruende.map((g, j) => <span key={j} className="fns">{kommaZahl(g)}</span>)}
        </div>}
    </div>
  );
}

export function FahrzeugVorschlag({ fahrzeuge = [] }) {
  const [offen, setOffen] = useState(false);
  const [personen, setPersonen] = useState("");
  const [km, setKm] = useState("");
  if (!fahrzeuge.length) return null;
  // Fermé, l'outil garde SON en-tête : la même barre `.sec-h` que le panneau
  // ouvert et que la section d'en dessous — plus un bouton flottant à qui il
  // fallait une marge en px pour ne pas coller à ses voisins.
  if (!offen) return (
    <section className="sec no-print">
      <div className="sec-h"><span className="sec-n">{secIkone("🚐")}</span>
        <span className="sec-t">{tt("WELCHES FAHRZEUG")}</span>
        <span className="sec-act">
          <LeseKnopf className="btn-ghost sm" onClick={() => setOffen(true)}>{tt("Öffnen")}</LeseKnopf>
        </span>
      </div>
      {/* La question de l'outil reste dite fermé (clé du lot L208, banc n337 ⑱). */}
      <div className="sec-b"><div className="hint">{tt("Welches Fahrzeug für welchen Einsatz?")}</div></div>
    </section>
  );
  const liste = (+personen > 0 || (zahlAusWert(km) || 0) > 0)
    /* Le panneau PROMET, deux lignes plus bas, que les voitures qui n'ont pas
       le droit de rouler ne sont « pas mal classées, absentes ». Sans
       `sperreFn`, aucun TÜV n'était regardé : l'outil pouvait recommander une
       plaque que la Zuordnung refuse ensuite. La serrure n'est pas recopiée
       ici — on lui passe celle de la maison. */
    ? fahrzeugEmpfehlung(fahrzeuge, { personen: +personen || 0, distanzKm: zahlAusWert(km) || 0 },
      { sperreFn: fahrzeugNutzungssperre, sitzeFn: sitzplaetze })
    : [];
  const best = liste[0] || null;
  return (
    <section className="sec" data-anker="fuhrpark-welches-fahrzeug">
      <div className="sec-h"><span className="sec-n">{secIkone("🚐")}</span>
        <span className="sec-t">{tt("WELCHES FAHRZEUG")}</span>
        {best && <span className="kf-chip gruen">{fz4I("★")}{best.kennzeichen}</span>}
        <span className="sec-act no-print">
          <LeseKnopf className="btn-ghost sm" onClick={() => setOffen(false)}>{tt("Schließen")}</LeseKnopf>
        </span>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Ein Vorschlag, keine Zuweisung. Fahrzeuge, in die das Team nicht passt oder die nicht fahren dürfen, stehen gar nicht erst in der Liste.")}</div>
        <div className="drow no-print">
          <label className="lbl">{tt("Personen")}
            <LeseFeld className="inp sm w-menge" type="number" min="1" inputMode="numeric"
              value={personen} onChange={(e) => setPersonen(e.target.value)} /></label>
          <label className="lbl">{tt("Strecke (km)")}
            <LeseFeld className="inp sm w-menge" type="text" inputMode="decimal" autoComplete="off"
              value={km} onChange={(e) => setKm(e.target.value)} /></label>
        </div>
        {!liste.length
          ? <div className="hint">
            {(+personen > 0 || (zahlAusWert(km) || 0) > 0)
              ? tt("Kein Fahrzeug passt zu diesem Bedarf.")
              : tt("Personen und/oder Strecke eintragen.")}</div>
          /* `.ganz` : six propositions au plus, chacune décidée en la lisant —
             elles ne vivent pas dans une lucarne de 60 vh (règle du 04.09). */
          : <div className="kf-liste ganz">
            {liste.slice(0, 6).map((v, i) => (
              <FahrzeugVorschlagZeile key={v.fahrzeugId || i} v={v} rang={i + 1} />
            ))}
          </div>}
      </div>
    </section>
  );
}

function ZuordnungKarte({ f, zuordnungen, mitarbeiter, fuehrerscheine, zuordnen, zuordnenPeriode, periodeBearbeiten, periodeLoeschen, toast, akteur, fp = null, drole = "" }) {
  const [busy, setBusy] = useState(false); const [fsFehlt, setFsFehlt] = useState(null);   // A4 23.12 : la personne refusée faute de permis → le bouton pour l'enregistrer, sous le refus
  const [historie, setHistorie] = useState(false);
  // Formulaire « Neue Periode » (saisie rapide von→bis, Wortlaut §126).
  const [periodeOffen, setPeriodeOffen] = useState(false);
  const [pMa, setPMa] = useState("");
  const [pVon, setPVon] = useState(heuteTag);
  const [pBis, setPBis] = useState("");
  const [editId, setEditId] = useState(null);   // période en cours d'édition
  const [eVon, setEVon] = useState("");
  const [eBis, setEBis] = useState("");   const pRufRef = useRef(null), pRuf = () => (pRufRef.current = pRufRef.current || rufSchluessel());   // Lot 11 (05.11.2026) : la clef de CET envoi de période, frappée au premier clic, gardée jusqu'au succès (idiome `ereignisSpeichern`)
  const ma = (mitarbeiter || []).find((m) => m.id === f.mitarbeiterId) || null;
  const eintraege = historieVon(zuordnungen, f.id);
  const offene = eintraege.find((z) => !z.bis);
  // n°218 : l'id nu ne se montre qu'accompagne de « nicht mehr vorhanden ».
  const maName = (ma && ma.name) || (offene && offene.mitarbeiterName)
    || (f.mitarbeiterId ? (stammUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : f.mitarbeiterId + " · " + tt("nicht mehr vorhanden")) : f.mitarbeiterId);

  // 289 : impossible d'affecter un conducteur à un véhicule au TÜV expiré
  // (interdiction de rouler). L'affectation VIDE (retrait) reste permise.
  const sperre = fahrzeugNutzungssperre(f);
  const warnung = fahrzeugWarnung(f);   // n°418 : l'atelier se dit, sans refuser

  // n°332 : le permis se lit ICI, à l'endroit où l'on remet une voiture —
  // avant le geste, pas après le refus. Celui du conducteur EN PLACE aussi :
  // un permis expire pendant que la voiture est déjà chez lui.
  const akteVon = (id) => (fuehrerscheine || {})[id];        // la FICHE (porte la date)
  const fsVon = (id) => fuehrerscheinStatus(akteVon(id));     // le STATUT (porte l'état)
  const fsAktuell = f.mitarbeiterId ? fsVon(f.mitarbeiterId) : null;
  /** Refus DIFFÉRENCIÉ, nommant l'homme, la date du document et l'endroit où
   *  compléter. La date vient de la FICHE : le statut ne la porte pas — le
   *  premier jet lisait `statut.gueltigBis`, et l'écran a rendu le refus SANS
   *  sa date là où le dépôt la citait. Mesuré à l'écran, corrigé, rejoué. */
  /** Le refus DIT, en six langues. Les morceaux se traduisent un par un —
   *  jamais la phrase entière : composée, elle n'est dans aucun dictionnaire
   *  et ressortirait en allemand (A8 : les motifs de refus dans les six
   *  langues). C'est pourquoi l'écran ne réutilise pas le texte tout fait du
   *  dépôt et se contente de sa DÉCISION. */
  /** 05.09.2026 au soir · S45, CONFIRMATION KONF2 — L'ÉCRAN DISAIT ENCORE
   *  L'ANCIENNE PHRASE. La décision de Proprietaire n°26c (ENTSCHEIDUNGEN-26 §C)
   *  fixe la valeur attendue de S45 : « Führerschein abgelaufen SEIT
   *  30.06.2026 ». Le dépôt l'a reçue le 05.09 au matin
   *  (`fuehrerscheinSperrText`, quatre portes) ; CET écran, lui, recomposait
   *  la sienne à la main et rendait « Führerschein abgelaufen (30.06.2026) ».
   *  Ce n'est pas un détail de forme : ces quatre lignes refusent AVANT
   *  l'aller-retour (`fsRefus` court avant `zuordnen`), donc le texte du dépôt
   *  n'atteint JAMAIS l'homme sur ce chemin — la décision était câblée là où
   *  personne ne la lit. Le mesureur KONF2 a lu la phrase à parenthèses à
   *  l'écran et l'a classée « doctrine non tranchée » : elle l'était.
   *  Le mot et la date viennent désormais de la source unique du dépôt
   *  (`fuehrerscheinSperrTeile`) — et l'écran garde sa règle : on traduit le
   *  MOT, jamais la phrase composée (A8, les six langues), et jamais la date. */
  const fsMelden = (mitarbeiterId, sp, zeitraum) => {
    const m = (mitarbeiter || []).find((x) => x.id === mitarbeiterId) || null;
    const akte = akteVon(mitarbeiterId);
    // S48 : l'ISO n'est pas une date pour un homme — même formateur que S44.
    const { wort, datum } = fuehrerscheinSperrTeile(sp, akte);
    const kopf = tt(wort) + (datum ? " " + datum : "");
    const nach = zeitraum ? " — " + tt("innerhalb der Periode") + ` (${zeitraum})` : "";
    toast && toast((m ? m.name + " · " : "") + kopf + " — " + tt(sp.hinweis) + nach, "err"); setFsFehlt(sp.art === "fehlt" ? { maId: mitarbeiterId, name: (m && m.name) || "" } : null);
    return true;
  };
  const fsRefus = (mitarbeiterId) => {
    const sp = mitarbeiterId ? fuehrerscheinSperre(fsVon(mitarbeiterId)) : null;
    return sp ? fsMelden(mitarbeiterId, sp, null) : false;
  };
  /** n°408, le reste (03.09) — une PÉRIODE se juge sur ses propres dates, pas
   *  à l'instant du clic. Même décision que le dépôt (`repository.js` l.232 et
   *  l.278), prise ici AVANT l'aller-retour, comme l'écran le fait déjà pour
   *  le créneau occupé. */
  const fsRefusZeitraum = (mitarbeiterId, von, bis) => {
    const t = mitarbeiterId ? fuehrerscheinSperreFuerZeitraum(akteVon(mitarbeiterId), von, bis) : null;
    if (!t) return false;
    return fsMelden(mitarbeiterId, t.sperre,
      t.imZeitraum ? `${fuehrerscheinDatumLabel(von)} – ${fuehrerscheinDatumLabel(bis)}` : null);
  };
  const fahrerOptionen = (mitarbeiter || []).map((m) => (
    <option key={m.id} value={m.id}>{ohneEmoji(fahrerOptionLabel(m.name, fsVon(m.id), tt))}</option>
  ));

  const tuZuordnen = async (mitarbeiterId) => {
    if (mitarbeiterId && sperre) return toast && toast(tt(sperre), "err");
    if (fsRefus(mitarbeiterId)) return; const neuName = ((mitarbeiter || []).find((x) => x.id === mitarbeiterId) || {}).name || tt("niemand"); // audit 10.11 tank m8 : le changement immédiat se CONFIRME
    const fo = folgeFuer("fz_fahrer", { fahrzeugId: f.id, maId: mitarbeiterId || null, name: mitarbeiterId ? neuName : "" }, "Wechseln"); if (!await frage({ folgen: fo, titel: tt("Fahrer sofort wechseln?"), text: `${f.kennzeichen}: ${f.mitarbeiterId ? maName : tt("niemand")} → ${neuName}`, details: tt("Die Änderung gilt sofort (Kraftstoff, Fahrtenbuch)."), okLabel: tt("Wechseln"), gefahr: false })) return; setBusy(true);
    try {
      const m = (mitarbeiter || []).find((x) => x.id === mitarbeiterId) || null;
      // n°405 : l'écran dit ce qu'il a vu — le conducteur au moment du geste.
      const ruf = (grund) => zuordnen({ fahrzeugId: f.id, mitarbeiterId: mitarbeiterId || null, mitarbeiterName: m ? m.name : null, akteur, erwartetMaId: f.mitarbeiterId || null, ...(grund ? { grund } : {}) });
      try { await ruf(null); } catch (e) {
        // R33 · décision du 27.10 : une seconde voiture se donne AVEC motif —
        // la porte le réclame (« … Grund angeben »), l'écran le demande.
        const k = await periodeGrundKlaeren({ fehler: e && e.message, frage });
        if (!k.ok && k.meldung) throw e;
        if (k.ok) await ruf(k.grund);
        if (!k.ok) { setBusy(false); return; }
      }
      toast && toast(fz4Toast("✓", tt("Zuordnung gespeichert") + ` · ${f.kennzeichen} → ${neuName}`)); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  const periodeSpeichern = async (fo = null) => {
    if (sperre) return toast && toast(tt(sperre), "err");
    if (fsRefusZeitraum(pMa, pVon, pBis || null)) return;
    // 02.09.2026, agents — « Deux Zuordnungen concurrentes sur le même véhicule
    // le même jour » : l'écran validait sans jamais regarder les périodes déjà
    // posées, le créneau pris lui était invisible. Il les passe désormais, comme
    // le dépôt, et refuse AVANT l'aller-retour (DOSSIER R12 §IV).
    const fehler = zuordnungPeriodeFehler({ mitarbeiterId: pMa, von: pVon, bis: pBis || null,
      fahrzeugId: f.id, zuordnungen });
    // R33 : « Grund angeben » verlangte einen Grund, den dieses Formular nicht
    // erfassen konnte — die Periode war nie speicherbar. Er wird jetzt erfragt.
    const k = await periodeGrundKlaeren({ fehler, frage });
    if (!k.ok) return k.meldung && toast && toast(tt(k.meldung), "warn");
    setBusy(true);
    try {
      const m = (mitarbeiter || []).find((x) => x.id === pMa) || null;
      await zuordnenPeriode({ fahrzeugId: f.id, mitarbeiterId: pMa, mitarbeiterName: m ? m.name : null, von: pVon, bis: pBis || null, akteur, ...(k.grund ? { grund: k.grund } : {}), clientRequestId: pRuf() }); pRufRef.current = null;
      toast && toast(fz4Toast("✓", tt("Periode gespeichert"))); folgeTun(fo);
      setPeriodeOffen(false); setPMa(""); setPBis("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  const editStart = (z) => { setEditId(z.id); setEVon(tagAus(z.von)); setEBis(z.bis ? tagAus(z.bis) : ""); };
  const editSpeichern = async (z, fo = null) => { if (auditFix1208An()) { const von = eVon || tagAus(z.von), bis = eBis || null; if (fsRefusZeitraum(z.mitarbeiterId, von, bis)) return; const fehler = zuordnungPeriodeFehler({ mitarbeiterId: z.mitarbeiterId, von, bis, fahrzeugId: f.id, id: z.id, zuordnungen }); if (fehler) return toast && toast(tt(fehler), "err"); }   // AUDIT gros-1 n°26 (clé) : ✎ rejoue avant l'aller-retour les contrôles de la création que la porte refait (permis sur la période, créneau pris, la période exclue d'elle-même) ; le TÜV reste à la porte (elle ne juge que l'ALLONGEMENT : rendre la voiture passe)
    setBusy(true);
    try {
      await periodeBearbeiten({ id: z.id, von: eVon, bis: eBis });
      toast && toast(fz4Toast("✓", tt("Periode aktualisiert"))); folgeTun(fo);
      setEditId(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };
  const periodeEntfernen = async (z) => {
    // 04.09.2026 (règle 1) — audit A1-35 : ce bouton effaçait SANS RIEN
    // DEMANDER qui conduisait ce véhicule et quand, alors que le même fichier
    // exige de taper « LÖSCHEN » pour le véhicule lui-même. La période est la
    // preuve qui répond aux amendes, aux accidents et aux décomptes.
    const werFuhr = z.mitarbeiterName || z.mitarbeiterId || tt("unbekannt");
    const wann = z.bis
      ? `${tt("von")} ${tagLbl(z.von)} ${tt("bis")} ${tagLbl(z.bis)}`
      : `${tt("seit")} ${tagLbl(z.von)}`;
    // 24.09.2026 (Gate Sweep ⑤, reste — trouve par contre-verification BE) :
    // et le MOTIF, que la porte exige depuis le 17.09
    // (repository.js#zuordnungPeriodeLoeschen, « Grund ist Pflicht »). Les
    // quatre AUTRES suppressions du meme audit (Fahrzeug, Ereignis, Kfz-
    // Kosten, Versicherung) ont deja recu leur `eingabe` le 23.09 ; celle-ci,
    // qui demandait deja LE DROIT depuis S45/KONF2, ne demandait pas encore
    // LE MOTIF que le meme depot exige. Sans ce champ le magasin refusait
    // TOUJOURS — silencieusement pour l ecran, qui n annoncait ni la
    // question posee ni le refus recu : la ligne restait dans l Historie,
    // sans un mot.
    const fo = folgeFuer("fz_periode_weg", { id: z.id, fahrzeugId: f.id }, "Löschen"); const a = await frage({ folgen: fo,
      titel: tt("Zuordnung endgültig löschen?"),
      text: `${f.kennzeichen}${f.name ? " · " + f.name : ""} · ${werFuhr} · ${wann}`,
      details: tt("Damit verschwindet der Nachweis, wer dieses Fahrzeug in diesem Zeitraum gefahren hat.")
        + " " + tt("Dieser Schritt ist unwiderruflich."),
      gefahr: true, okLabel: tt("Ja, Zuordnung löschen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      await periodeLoeschen({ id: z.id, grund: String(a.text || "").trim() });
      toast && toast(fz4Toast("✓", tt("Periode gelöscht"))); folgeTun(fo);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-item" data-anker="fuhrpark-zuordnen-periode" data-id={f.id}>
      <div className="kf-item-h">
        <b className="kf-item-t"><LinienIcon name={f.typ === "bus" ? "truck" : "auto"} size={18} className="zeile-ic" /> {f.kennzeichen}{f.name ? " · " + f.name : ""}</b>
        <span className="kf-chip grau"><LinienIcon name="person" size={16} className="zeile-ic" /> {f.mitarbeiterId ? maName : rueckholungOffen({ zuordnungen, protokolle: (fp && fp.protokolle) || [], fahrzeuge: [f] }, f.id) ? `${tt("noch nicht zurück")}: ${rueckholungOffen({ zuordnungen, protokolle: (fp && fp.protokolle) || [], fahrzeuge: [f] }, f.id).mitarbeiterName || ""}` : befristetZugeordnet(zuordnungen, f, heuteIso()) ? tt("kein fester Fahrer") : tt("niemand zugeordnet")}<Befristet f={f} zuordnungen={zuordnungen} /></span>
        {/* n°332 : l'état du permis du conducteur EN PLACE — la carte le
            calculait déjà pour personne. Un permis périmé après coup ne
            défait aucune Zuordnung : au moins il se voit. */}
        {fsAktuell && <span className={"kf-chip " + fsAktuell.farbe}
          title={tt("Führerschein")}>{fzI("🪪")}{tt(fsAktuell.label)}</span>}
        <span className="grow" />
        {eintraege.length > 0 &&
          <LeseKnopf className="linkbtn no-print" onClick={() => setHistorie((x) => !x)}>{fzI("🕓")}{tt("Historie")} ({eintraege.length})</LeseKnopf>}
      </div>
      {sperre && <div className="kf-abl">{fzI("⛔")}{tt(sperre)}</div>}
      {!sperre && warnung && <div className="kf-abl kf-hinweis">{fz4I("⚠")}{tt(warnung)}</div>}
      <div className="kf-lt-form no-print" data-anker="fuhrpark-zuordnen-sofort" data-id={f.id}>
        <label className="lbl" {...bezug("fp-1").lbl}>{tt("Aktueller Fahrer (sofort)")}</label>
        <JosanWahl {...bezug("fp-1").feld} className="inp" disabled={busy} value={f.mitarbeiterId || ""}
          onChange={(e) => tuZuordnen(e.target.value)}>
          <option value="">{tt("— niemand (Fahrzeug freigeben) —")}</option>
          {fahrerOptionen}
        </JosanWahl>
      </div>{fsFehlt && fuehrerscheinSperre(fsVon(fsFehlt.maId)) && <div className="kf-abl" data-anker="fuhrpark-fs-fehlt">{fzI("⛔")}{fsFehlt.name} · {tt("Kein Führerschein erfasst")} — {tt(fuehrerscheinSperre(fsVon(fsFehlt.maId)).hinweis)}<div style={{ marginTop: 6 }}><FsEintragen1223 fp={fp} maId={fsFehlt.maId} name={fsFehlt.name} akte={akteVon(fsFehlt.maId)} drole={drole} toast={toast} /></div></div>}
      {/* Saisie rapide d'une PÉRIODE précise (von→bis) — les conducteurs changent vite */}
      <div className="kf-lt-form no-print" style={{ marginTop: 6 }}>
        {!periodeOffen
          ? <button className="linkbtn" onClick={() => { setPeriodeOffen(true); setPMa(f.mitarbeiterId || ""); }}>{fzI("➕")}{tt("Neue Periode (von–bis)")}</button>
          : <div className="fp-periode-form">
              <label className="lbl" {...bezug("fp-2").lbl}>{tt("Fahrer für Periode")}</label>
              <JosanWahl {...bezug("fp-2").feld} className="inp" disabled={busy} value={pMa} onChange={(e) => setPMa(e.target.value)}>
                <option value="">{tt("— Mitarbeiter wählen —")}</option>
                {fahrerOptionen}
              </JosanWahl>
              <div className="rowbtns" style={{ marginTop: 4 }}>
                <label className="lbl">{tt("Von")} <DatumFeld className="inp" value={pVon} onChange={(e) => setPVon(e.target.value)} /></label>
                <label className="lbl">{tt("Bis (leer = laufend)")} <DatumFeld className="inp" value={pBis} onChange={(e) => setPBis(e.target.value)} /></label>
              </div>
              <div className="fns" style={{ margin: "4px 0" }}>
                {pBis ? tt("Begrenzte Periode — ändert den aktuellen Fahrer nicht.") : tt("Offene Periode = neuer aktueller Fahrer (schließt die laufende Periode).")}
              </div>{pMa && pVon && (!pBis || pBis >= pVon) ? <FolgenTor geste="haus" folge={folgeFuer("fz_periode", { fahrzeugId: f.id, maId: pMa, name: ((mitarbeiter || []).find((x) => x.id === pMa) || {}).name || "", von: pVon, bis: pBis || null }, "Speichern")} onTun={(fo) => { if (busy) return false; periodeSpeichern(fo); return true; }} /> : null}
              <div className="rowbtns">
                <button className="btn-mini gruen" disabled={busy} onClick={() => periodeSpeichern()} data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern">{fzI("✓")}{tt("Periode speichern")}</button>
                <button className="linkbtn" onClick={() => setPeriodeOffen(false)}>{tt("Abbrechen")}</button>
              </div>
            </div>}
      </div>
      {historie && (
        <div className="fp-hist">
          {!eintraege.length && <div className="hint">{tt(leerSatz("Keine Zuordnungs-Historie.", QUELLE.fuhrpark))}</div>}
          {eintraege.map((z) => (
            <div key={z.id} className="fp-hist-z" data-anker="fuhrpark-periode-bearbeiten" data-id={z.id}>
              {editId === z.id
                ? <>
                    <b>{z.mitarbeiterName || (stammUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : z.mitarbeiterId + " · " + tt("nicht mehr vorhanden"))}</b>
                    <label className="lbl">{tt("Von")} <DatumFeld className="inp" value={eVon} onChange={(e) => setEVon(e.target.value)} /></label>
                    <label className="lbl">{tt("Bis")} <DatumFeld className="inp" value={eBis} onChange={(e) => setEBis(e.target.value)} /></label>
                    <button className="linkbtn" disabled={busy} onClick={() => editSpeichern(z)}>{fzI("✓")}{tt("Speichern")}</button>
                    <button className="linkbtn" onClick={() => setEditId(null)}>{tt("Abbrechen")}</button>{eVon !== tagAus(z.von) || eBis !== (z.bis ? tagAus(z.bis) : "") ? <FolgenTor geste="haus" folge={folgeFuer("fz_periode_aendern", { id: z.id, fahrzeugId: f.id, von: eVon, bis: eBis || null }, "Speichern")} onTun={(fo) => { if (busy) return false; editSpeichern(z, fo); return true; }} /> : null}
                  </>
                : <>
                    <b>{z.mitarbeiterName || (stammUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : z.mitarbeiterId + " · " + tt("nicht mehr vorhanden"))}</b>
                    <span>{z.bis ? `${tt("von")} ${tagLbl(z.von)} ${tt("bis")} ${tagLbl(z.bis)}` : `${tt("seit")} ${tagLbl(z.von)}`}</span>
                    {!z.bis && <span className="kf-chip gruen">{tt("aktiv")}</span>}
                    {/* Wortlaut 24.07 : nom + date de CELUI qui a attribué. */}
                    {herkunftText(z) && <span className="fns">· {herkunftText(z)}</span>}
                    <span className="grow" />
                    <button className="linkbtn no-print" onClick={() => editStart(z)}>{fzI("✎")}{tt("bearbeiten")}</button>
                    <button className="linkbtn del no-print" data-anker="fuhrpark-periode-loeschen" data-id={z.id} onClick={() => periodeEntfernen(z)}>{fzI("🗑")}{tt("löschen")}</button>
                  </>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- Wortlaut 23.07 (1) : FÜHRERSCHEIN-DATENBANK — contrôle du permis de
//      chaque Mitarbeiter avant toute remise de véhicule. ----
function FuehrerscheinPanel({ fp, mitarbeiter, toast, drole = "" }) {   // REV-FUHRPARK 12 (P069-02) : `drole` — sans le droit « Führerscheine pflegen », ✎ le dit dès le tap
  const lf = useFuhrparkFilter(mitarbeiter, fuehrerscheinFelder, fp, null);   // 09.11 (LAUF 4, FUHRPARK-SUCHE) : la recherche « Mitarbeiter suchen » parle la grammaire du module
  const [edit, setEditRoh] = useState(null); const [fsBusy, setFsBusy] = useState(false); const darfFs = !drole || hatRecht("sonder.fuehrerschein_pflegen", drole); const fsNurLesenAn = (() => { try { return schalterAn("fuhrpark:fuehrerschein_nur_lesen"); } catch { return false; } })();   /* A9 (T42) : l'avis « Nur lesen » seulement sous Schalter EIN */ const setEdit = (x) => (x && !edit && !darfFs ? toast && toast(tt(FS_PFLEGE_REFUS), "err") : setEditRoh(x)); const fsRef = useFormularSichtbar(!!edit); // {maId,nummer,klasse,gueltigBis} — REV-FUHRPARK 17 (P099-02) : le formulaire vient à l'écran
  const liste = lf.liste;
  // n°333 : le compteur parle des HOMMES du tableau, pas des clés du magasin.
  const bestand = fuehrerscheinBestand(fp.fuehrerscheine, mitarbeiter);
  const speichern = async () => {
    if (fsBusy) return; setFsBusy(true); try { if (!clean(edit && edit.nummer) && !clean(((fp.fuehrerscheine || {})[edit && edit.maId] || {}).nummer)) throw new Error("Führerschein-Nr. ist Pflicht"); await fp.fuehrerscheinSetzen({ geprueftVon: akteurPerson(verlaufAkteur()) || null, ...edit }); if (clean(edit && edit.nummer)) toast && toast(fz4Toast("✓", tt("Führerschein gespeichert"))); else toast && toast(fz4Toast("⚠", tt("Gespeichert — ohne Führerschein-Nr. gilt der Führerschein als „fehlt“: keine Fahrzeug-Übernahme, keine Zuordnung.")), "warn"); setEdit(null); }   // REV-FUHRPARK 6 · TRANCHÉ (n°10) + 17 (P099-03/08) : sans numéro ni numéro d'avant → refus ; numéro effacé exprès → enregistré avec l'avertissement « fehlt » ; le contrôleur = la personne connectée
    catch (e) { toast && toast(tt(e.message), "err"); } finally { setFsBusy(false); }
  }; if (stammFehlt(mitarbeiter)) return <section className="sec"><div className="sec-h"><span className="sec-n">{secIkone("🪪")}</span><span className="sec-t">{tt("FÜHRERSCHEIN-DATENBANK")}</span></div><div className="sec-b"><LeseFehlerHinweis quelle="app:stammdaten" className="hint" /></div></section>;   // A4 23.12 : non lu ≠ « 0/0 »
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🪪")}</span>
        <span className="sec-t">{tt("FÜHRERSCHEIN-DATENBANK")} ({bestand.erfasst}/{bestand.gesamt})</span></div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Der Führerschein JEDES Mitarbeiters wird hier geprüft und erfasst — ohne gültigen Führerschein keine Fahrzeug-Übernahme (auch nicht per QR).")}</div></Erklaerung>{fsNurLesenAn && !darfFs && <div className="hint" data-anker="fuhrpark-fuehrerschein-nur-lesen">{fzI("👁")}{tt("Nur lesen: Führerscheine pflegt, wer das Recht „Führerscheine pflegen“ hat.")}</div>}{/* A9 (T42) : sans le droit, la base des permis se LIT, et l'écran le dit d'emblée */}
        {/* n°333 : les quatre états, comptés sur le MÊME ensemble que le
            tableau — et les entrées qui n'appartiennent à personne se disent
            au lieu d'être silencieusement retirées du compte. */}
        <div className="kf-lt-akt" style={{ margin: "6px 0", flexWrap: "wrap", gap: 6 }}>
          <span className="kf-chip gruen">{bestand.fahrbereit} {tt("fahrbereit")}</span>
          {bestand.laeuftAb > 0 && <span className="kf-chip orange">{bestand.laeuftAb} {tt("läuft bald ab")}</span>}
          {bestand.abgelaufen > 0 && <span className="kf-chip rot">{bestand.abgelaufen} {tt("abgelaufen")}</span>}
          {bestand.fehlt > 0 && <span className="kf-chip grau">{bestand.fehlt} {tt("ohne Führerschein")}</span>}
          {bestand.verwaist > 0 && <span className="kf-chip orange" title={bestand.verwaisteIds.join(", ")}>
            {bestand.verwaist} {tt("Einträge ohne Mitarbeiter")}</span>}
        </div>
        <ListenFilter lf={lf} label={tt("Mitarbeiter suchen")} platzhalter={tt("Mitarbeiter suchen …")} einheit={["Mitarbeiter", "Mitarbeiter"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />
        {edit && <div ref={fsRef} className="kf-item blau rf-fuhrpark-form" style={{ marginBottom: 8 }}><b>{fzI("🪪")}{((mitarbeiter || []).find((m) => m.id === edit.maId) || {}).name || edit.maId}</b>
          <div className="fp-form">
            <label className="lbl">{tt("Führerschein-Nr.")} *<input className="inp" value={edit.nummer || ""} onChange={(e) => setEditRoh({ ...edit, nummer: e.target.value })} /></label>
            <label className="lbl">{tt("Klasse")}<JosanWahl className="inp" value={edit.klasse || "B"} onChange={(e) => setEditRoh({ ...edit, klasse: e.target.value })}>
              {FS_KLASSEN.map((k) => <option key={k} value={k}>{k}</option>)}</JosanWahl></label>
            <label className="lbl">{tt("Gültig bis")}<DatumFeld className="inp" value={edit.gueltigBis || ""} onChange={(e) => setEditRoh({ ...edit, gueltigBis: e.target.value })} /></label>
            <label className="lbl fz-prot-check">{/* Wortlaut 23.07 (11) : le planner doit savoir qui a une voiture privée */}
              <input type="checkbox" checked={!!edit.privatAuto} onChange={(e) => setEditRoh({ ...edit, privatAuto: e.target.checked })} />
              <span>{fzI("🚙")}{tt("Hat ein PRIVATES Auto")}</span></label>
          </div>
          <div className="kf-lt-akt" style={{ marginTop: 8 }}>
            {edit.gueltigBis ? <FolgenTor geste="haus" folge={folgeFuer("fz_schein", { maId: edit.maId, schein: { nummer: edit.nummer || "", gueltigBis: edit.gueltigBis } })} /> : null}<button className="btn-prim fp-einst-btn" disabled={fsBusy} onClick={speichern}>{tt("Speichern")}</button>
            <button className="btn-ghost sm" onClick={() => setEdit(null)}>{tt("Abbrechen")}</button></div>
        </div>}
        {/* 04.09.2026, ronde RESPONSIVE — la hauteur en px (320) redoublait
            `.table-scroll` (62 vh au bureau, 70 vh sur telephone) et bornait
            la fenetre de lecture PLUS court sur un ecran plus petit. La maison
            borne deja ses tableaux : on lui laisse sa regle. */}
        {/* 05.09.2026, vague PREMIUM (loi II de Proprietaire : « les tableaux
            deviennent des cartes nommees sous 620 px »). SEPT COLONNES DE
            PERMIS sur 360 px ne se lisaient qu en glissant le doigt — et la
            colonne qu on vient lire, le STATUT, etait justement la derniere
            visible. L enveloppe `.table-scroll.tbl-karten` est la grammaire
            que la maison emploie deja (Datencenter, Material, LN) : chaque
            cellule dit son en-tete par `data-l`, le tableau du bureau ne
            bouge pas d un pixel. */}
        <div className={"table-scroll" + karten(liste.length)}><table className="tbl">
          <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Nr.")}</th><th>{tt("Klasse")}</th><th>{tt("Gültig bis")}</th><th>{tt("Status")}</th><th>{tt("Privatauto")}</th><th className="no-print" /></tr></thead>
          <tbody>{liste.map((m) => {
            const f = (fp.fuehrerscheine || {})[m.id];
            const st = fuehrerscheinStatus(f);
            return (<tr key={m.id} data-anker="fuhrpark-fuehrerschein-datenbank" data-id={m.id} data-fuhrpark-key={m.id}>
              <td className="b" data-l={tt("Mitarbeiter")}>{m.name}</td>
              <td className="mono fns" data-l={tt("Nr.")}>{f?.nummer || "—"}</td>
              <td className="fns" data-l={tt("Klasse")}>{f?.klasse || "—"}</td>
              {/* S48 (05.09.2026) — cette colonne rendait `gueltigBis` BRUT :
                  « 2029-03-12 ». Le mesureur a posé le permis, cherché
                  « 12.03.2029 » et conclu à un défaut de son instrument ;
                  c'était l'écran. Même formateur pur que le TÜV (S44). */}
              <td className="fns" data-l={tt("Gültig bis")}>{f?.gueltigBis ? fuehrerscheinDatumLabel(f.gueltigBis) : "—"}</td>
              <td data-l={tt("Status")}><span className={"kf-chip " + st.farbe}>{tt(st.label)}</span></td>
              <td data-l={tt("Privatauto")} title={tt("Eigenes Auto des Mitarbeiters — nicht das zugeordnete Firmenfahrzeug")}>{f?.privatAuto ? <span className="kf-chip gruen">{fzI("🚙")}{tt("privat")}</span> : <span className="fns">—</span>}</td>
              <td className="no-print" data-l={tt("Aktionen")}><button className="linkbtn" aria-label={`${tt("Führerschein bearbeiten")}: ${m.name || ""}`} title={tt("Führerschein bearbeiten")} onClick={() => setEdit({ maId: m.id, nummer: f?.nummer || "", klasse: f?.klasse || "B", gueltigBis: f?.gueltigBis || "", privatAuto: !!f?.privatAuto })}>{fzI("✎", { allein: true })}</button></td>
            </tr>);
          })}</tbody></table></div>
      </div>
    </section>
  );
}

// ---- Wortlaut 23.07 (6)+(7) : FAHRZEUGPOSTFACH — chaque voiture a son
//      Postfach : upload de TOUS ses documents (Übergabeprotokoll scanné,
//      Fahrzeugschein, Versicherung, TÜV, Rechnungen …), aperçu intégré. ----
const DOK_ARTEN = [["uebergabeprotokoll", "Übergabeprotokoll (unterschrieben)"], ["fahrzeugschein", "Fahrzeugschein"],
  ["versicherung", "Versicherung"], ["tuev", "TÜV / HU-Bericht"], ["adac", "ADAC-Ausweis"],
  ["rechnung", "Rechnung / Werkstatt"], ["sonstiges", "Sonstiges"]];
const dokArtLabel = (a) => (DOK_ARTEN.find(([k]) => k === a) || [null, "Sonstiges"])[1];

/** DÉFAUT n°406 — UN GESTE QUI N'OUVRE QU'UNE LECTURE N'EST PAS UN
 *  FORMULAIRE.
 *
 *  Le garde de lecture seule du Fuhrpark (plus bas, l.~1467) enveloppe
 *  tout le module dans un `<fieldset disabled>`. C'est un bon garde :
 *  HTML neutralise ainsi TOUS les contrôles de formulaire descendants,
 *  donc aucun bouton d'écriture ne peut être oublié — même ajouté plus
 *  tard. Mais il neutralisait de la même façon les gestes qui n'ÉCRIVENT
 *  RIEN et ne font qu'ouvrir une lecture, et les documents du
 *  Fahrzeugpostfach ne vivent QUE derrière un tel geste. Mesuré à
 *  l'écran le 28.08 en production, avec son différentiel : le rôle
 *  `fuhrpark` ouvrait la boîte et lisait les deux documents de
 *  P-R12-FLOTTE ; le rôle `kraftstoff`, sur le MÊME écran, voyait la
 *  pastille « 2 DOKUMENT(E) » et n'ouvrait RIEN — pas de boîte, pas de
 *  document, pas de motif. Le Wortlaut (23) dit pourtant les DEUX
 *  moitiés : « il VOIT TOUT (… Postfach …) et ne peut RIEN modifier ».
 *
 *  La correction la plus étroite qui existe : cesser d'être un contrôle
 *  de formulaire. `<fieldset disabled>` ne désactive QUE les contrôles
 *  de formulaire, jamais un `role="button"` — le garde traverse donc
 *  intact, et il continue d'attraper chaque VRAI bouton d'écriture.
 *  À n'employer que pour ouvrir une lecture : jamais pour enregistrer,
 *  téléverser ou supprimer quoi que ce soit. */
function LeseKnopf({ className = "", onClick, title, children, style, ...rest }) {
  const los = () => onClick && onClick();
  return (
    <span className={className} role="button" tabIndex={0} title={title} {...rest}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", ...style }}
      onClick={los}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); los(); } }}>
      {children}
    </span>
  );
}

function FahrzeugPostfach({ f, fp, wer, artStart, toast, onClose, drole = "" }) {
  const [art, setArt] = useState(artStart || "uebergabeprotokoll");
  const [busy, setBusy] = useState(false); const fondGeste = useRef(false);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.1133
  const [vorschau, setVorschau] = useState(null);
  const fileRef = useRef(null);
  const dokumente = (fp.dokumente || []).filter((d) => d.fahrzeugId === f.id)
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CE DEPOT. Frappee au
  // premier essai, gardee tant que le depot n'a pas reussi : un second choix
  // du meme fichier, un F5 pendant l'envoi ou un rejeu de la file hors-ligne
  // repart avec la MEME clef, et la porte rend la piece deja rangee. Elle
  // retombe apres un succes : le prochain fichier est un depot neuf.
  //  POURQUOI LA CLEF NE PEUT PAS ETRE `dateiId` : il est frappe LIGNE SUIVANTE,
  //  a chaque essai. Un nouvel essai presenterait une clef neuve, et une garde
  //  posee sur lui ne verrait jamais le doublon. La clef juge l'ENVOI.
  const dokRufRef = useRef(null);
  const dokRuf = () => (dokRufRef.current = dokRufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  // BUGS-947 S134-1 — LE BLOB QUE PERSONNE NE RECLAMAIT PLUS. `saveFile` posait
  // l octet sous un dateiId FRAPPE NEUF a chaque essai, AVANT la ligne de
  // metadonnees. Si la porte refusait la ligne (droit retire, mois ferme,
  // reseau), l homme recliquait : un second octet partait sous un second id, et
  // le premier restait dans le magasin sans une ligne qui le nomme — invisible,
  // impossible a retrouver, impossible a effacer. L id suit donc la MEME regle
  // que la clef d envoi juste au-dessus : frappe au premier essai, GARDE tant
  // que l envoi n a pas abouti, repose apres un succes. Le second essai reecrit
  // le meme octet au meme endroit au lieu d en abandonner un derriere lui.
  const dokDateiRef = useRef(null);
  const dokDatei = () => (dokDateiRef.current = dokDateiRef.current
    || ("file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)));
  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const prep = await prepFile(file);
      const dateiId = dokDatei();
      await saveFile(dateiId, prep);
      await fp.fahrzeugDokumentAnlegen({ fahrzeugId: f.id, art, titel: prep.name, dateiId, dateiName: prep.name, wer, maId: f.mitarbeiterId || null,
        clientRequestId: dokRuf() });
      dokRufRef.current = null;
      dokDateiRef.current = null;
      toast && toast(fz4Toast("✓", tt(dokArtLabel(art)) + " " + tt("im Fahrzeugpostfach abgelegt")));
    } catch (err) { toast && toast(tt(err.message), "err"); }
    setBusy(false);
  };
  const oeffnen = async (d) => {
    // BUGS-947 S134-2 : le magasin peut refuser la lecture (hors ligne, droit
    // retire). Sans `catch`, le rejet partait dans le vide et l ecran ne disait
    // RIEN — ni la piece, ni le refus. Meme geste que partout ailleurs ici.
    try {
      const file = await getFile(d.dateiId);
      if (file && file.data) setVorschau({ ...file, name: d.titel || d.dateiName });
      else toast && toast(tt("Datei nicht gefunden"), "err");
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Datei nicht gefunden"), "err"); }
  };
  const loeschen = async (d) => {
    // 04.09.2026 (règle 1) — audit A2-30 : la boîte ne nommait NI le document
    // NI ce qu'on perd. Un Fahrzeugschein, un protocole signé, une facture :
    // rien de tout cela ne revient (§0.3, aucune corbeille côté Fuhrpark).
    // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige depuis le 17.09.
    const a = await frage({
      titel: tt("Dokument wirklich aus dem Fahrzeugpostfach entfernen?"),
      text: `${d.titel || d.dateiName || tt("Dokument")} · ${f.kennzeichen}`,
      details: papierkorbAn() ? tt(KORB_SATZ) : tt("Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden.")
        + " " + tt("Dieser Schritt ist unwiderruflich."),
      gefahr: true, okLabel: tt("Ja, Dokument entfernen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    // BUGS-947 S134-3 : un refus MUET laissait le document en place et l homme
    // croyait l avoir retire. La porte se nomme, comme pour `fp.loeschen`.
    try {
      await fp.fahrzeugDokumentLoeschen({ id: d.id, grund: String(a.text || "").trim() });
      toast && toast(wortOderWartet(tt("Dokument entfernt"), "state:fuhrpark", tt(WARTET_TEXT)));
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Dokument nicht entfernt"), "err"); }
  };
  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose(); }}>
      <div className="modal ma-mat-sheet" {...dialogA11y(tt("Fahrzeugpostfach"))} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{fzI("📮")}{tt("Fahrzeugpostfach")} · {f.kennzeichen}{f.name ? ` · ${f.name}` : ""}</b>
          {/* n°406 : refermer n'écrit rien — un rôle en lecture seule doit
              pouvoir sortir de la boîte qu'il vient enfin d'ouvrir. */}
          <LeseKnopf className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</LeseKnopf></div>
        <div className="modal-b">
          <div className="kf-lt-akt" style={{ flexWrap: "wrap", gap: 6 }}>
            {/* 04.09.2026, ronde RESPONSIVE : 260 px reinventes dans le JSX —
                la maison nomme ses largeurs en ch (`.inp.w-kurz` = 20 ch, R8),
                et `select.inp{max-width:100%}` sous 1020 px les borne. */}
            <label className="lbl">{tt("Art")}
              <JosanWahl className="inp w-kurz" value={art} onChange={(e) => setArt(e.target.value)}>
                {DOK_ARTEN.map(([k, l]) => <option key={k} value={k}>{tt(l)}</option>)}</JosanWahl></label>
            <button className="btn-prim fp-einst-btn" data-anker="fuhrpark-postfach-hochladen" data-id={f.id} disabled={busy} onClick={() => fileRef.current && fileRef.current.click()}>
              {fzI("📎")}{busy ? tt("…") : tt("Dokument hochladen")}</button>
            <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={upload} />
            {/* 11.09.2026 · ORDRE DE PROPRIETAIRE — « le Fahrzeug-Postfach doit
                pouvoir être téléchargeable ». Tout le dossier du véhicule part
                en une archive, avec son inventaire en PDF. Le bouton est celui
                du module Dokumentation : un seul comportement, un seul journal,
                le même pour le Baustellen-Postfach. */}
            <PostfachDownload art="fahrzeug" toast={toast}
              titel={`${f.kennzeichen}${f.name ? " " + f.name : ""}`}
              akteur={wer} drole={drole}
              stuecke={dokumente.map((d) => ({
                dateiId: d.dateiId, datei: d.dateiName || d.titel,
                art: dokArtLabel(d.art), datum: d.ts, wer: d.wer, notiz: d.titel || "",
              }))} />
          </div>
          {!dokumente.length && <div className="hint" style={{ marginTop: 10 }}>{tt(leerSatz("Noch keine Dokumente — alles zu diesem Fahrzeug gehört hierher (Übergabeprotokolle, Fahrzeugschein, Versicherung, TÜV, Rechnungen …).", QUELLE.fuhrpark))}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {dokumente.map((d) => (
              <div key={d.id} className="kf-item" data-anker="fuhrpark-postfach-oeffnen" data-id={d.id}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{fzI("📄")}{d.titel || d.dateiName}</b>
                  <span className="grow" />
                  <span className="kf-chip blau">{tt(dokArtLabel(d.art))}</span>
                  <span className="kf-chip grau">{dateLabel(new Date(d.ts))}</span>
                  {/* n°406 : montrer le document est une LECTURE ; le
                      supprimer, juste à côté, reste une écriture gardée. */}
                  <LeseKnopf className="linkbtn no-print" onClick={() => oeffnen(d)}>{fzI("👁")}{tt("Öffnen")}</LeseKnopf>
                  <button className="linkbtn no-print" data-anker="fuhrpark-postfach-loeschen" aria-label={tt("Löschen")} title={tt("Löschen")} data-id={d.id} onClick={() => loeschen(d)}>{fzI("🗑", { allein: true })}</button>
                </div>
                {d.wer && <div className="fns"><LinienIcon name="person" size={16} className="zeile-ic" /> {d.wer}</div>}
              </div>
            ))}
          </div>
          {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
        </div>
      </div>
    </div>
  );
}

// ---- Wortlaut 23.07 (2)+(5) : Protokolle Übernahme/Rückgabe signés ----
function ProtokollListe({ kopf = null, fp, toast, drole = "", schreibRechte = null, akteur = "", q = "", oeffnenAkte = null }) {   /* HF 18.11 : oeffnenAkte (AN fuhrpark:fahrzeug_akte) ouvre la pièce dans l'Akte */
  const [vorschau, setVorschau] = useState(null);
  // 04.09.2026, constructeur B — DIGNITÉ. Le procès-verbal SIGNÉ attribue ou
  // libère un véhicule, grave un kilométrage et porte une clause
  // « Schäden/Strafen ». Le QR le laisse poser sans le Fuhrpark-Manager, et
  // aucun écran ne pouvait le retirer : un homme gardait au dossier une
  // voiture qu'il n'avait jamais prise. Le bouton NE SUPPRIME PAS — il
  // marque, avec motif Pflicht, et remet le véhicule dans la main d'avant.
  const darfWiderrufen = darfFuhrparkSchreiben(drole, schreibRechte);
  const widerrufen = async (p) => {
    const fo = folgeFuer("fz_protokoll_weg", { id: p.id, fahrzeugId: p.fahrzeugId }, "Widerrufen"); const a = await frage({ folgen: fo,
      titel: tt("Protokoll widerrufen — warum? (Pflicht)"),
      text: `${p.kennzeichen} · ${p.maName} · ${p.km} km`,
      details: tt("Das Protokoll bleibt stehen, als widerrufen markiert. Das Fahrzeug kehrt in die Zuordnung von vorher zurück. Der Mitarbeiter wird benachrichtigt."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Protokoll widerrufen") });
    if (!a || !a.ok || !clean(a.text)) return;
    try { await fp.protokollWiderrufen(p.id, a.text, akteur, { rolle: drole, schreibRechte });
      toast && toast(fz4Toast("✓", tt("Protokoll widerrufen — die Zuordnung ist zurückgesetzt"))); folgeTun(fo); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const oeffnen = async (p) => {
    // BUGS-947 S134-2 (second site) : meme trou que dans le Fahrzeugpostfach.
    try {
      const f = await getFile(p.unterschriftId);
      if (f && f.data) setVorschau({ ...f, name: `Unterschrift · ${p.kennzeichen} · ${p.maName}` });
      else toast && toast(tt("Unterschrift nicht gefunden"), "err");
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Unterschrift nicht gefunden"), "err"); }
  }; const oeffnenPdf = async (p) => { const lies = async (id) => { try { const d = id ? await getFile(id) : null; return d && d.data ? d.data : null; } catch { return null; } }; try { const fo = p.formular || {}; const [unterschrift, unterschriftFirma, skizze, ...fotos] = await Promise.all([lies(p.unterschriftId), lies(fo.unterschriftUebergeberId), lies(fo.skizzeId), ...(p.fotoIds || []).map(lies)]); const name = await josanPdfLaden(p, (fp.fahrzeuge || []).find((f) => f.id === p.fahrzeugId) || null, { logo: JOSAN_LOGO, unterschrift, unterschriftFirma, skizze, fotos: fotos.filter(Boolean) }); toast && toast(fz4Toast("✓", name, { nurHier: true })); } catch (err) { toast && toast(tt((err && err.message) || "PDF konnte nicht erstellt werden"), "err"); } };   /* HF 18.11 (AN fuhrpark:protokoll_josan_formular) : le PDF du formulaire Josan */ const fotoOeffnen = async (p, id, i) => { try { const f = await getFile(id); if (f && f.data) setVorschau({ ...f, name: `Foto ${i + 1} · ${p.kennzeichen} · ${p.maName}` }); else toast && toast(tt("Foto nicht gefunden"), "err"); } catch (err) { toast && toast(tt(err && err.message ? err.message : "Foto nicht gefunden"), "err"); } };
  const wf = useWochenFilter(kopf), gesucht = [...(fp.protokolle || [])].filter((p) => listePasst(protokollFelder(p, fp), q)); const treffer = wf.nur(gesucht, (p) => p.ts).sort((a, b) => String(b.ts).localeCompare(String(a.ts))); const liste = treffer.slice(0, 60); const weitere = treffer.length - liste.length;   // REV-FUHRPARK 4 (11.11.2026, n°11) : au-delà de 60, les plus anciens tombaient sans un mot
  const c1208 = auditFix1208An(); if (!liste.length && !(wf.an && gesucht.length) && !(c1208 && (fp.protokolle || []).length)) return null;   // AUDIT gros-1 n°24 (clé) : une recherche sans procès-verbal le dit au lieu d'effacer la section ; le compteur compte les résultats
  return (
    <section className="sec" data-anker="fp.protokolle">
      <div className="sec-h"><span className="sec-n">{secIkone("📝")}</span><span className="sec-t">{tt("ÜBERGABE / RÜCKGABE — PROTOKOLLE")} ({c1208 ? gesucht.length : fp.protokolle.length})</span></div>
      {/* 05.09.2026, vague PREMIUM (loi II) — NEUF COLONNES SUR UN TELEPHONE.
          Le proces-verbal signe est ce qu on relit le plus souvent depuis le
          parking : sous 620 px chaque ligne devient une carte nommee, par la
          meme enveloppe `.table-scroll.tbl-karten` que le reste de la maison.
          Au bureau, rien ne change. */}
      <div className="sec-b"><KopfWocheZeile filter={wf} n={treffer.length} von={gesucht.length} Knopf={LeseKnopf} />{!gesucht.length && <p className="hint" data-anker="fp.protokolle-keine-treffer">{tt("Keine Protokolle zu dieser Suche.")}</p>}<div className={"table-scroll" + karten(liste.length)} hidden={!liste.length || undefined}><table className="tbl">
        <thead><tr><th>{tt("Datum")}</th><th>{tt("Fahrzeug")}</th><th>{tt("Art")}</th><th>{tt("Mitarbeiter")}</th><th className="r">km</th><th>{tt("Tank")}</th><th>{tt("Ort")}</th><th /><th className="no-print" /></tr></thead>
        <tbody>{liste.map((p) => (<tr key={p.id} data-fuhrpark-key={p.id}>
          <td className="fns" data-l={tt("Datum")} style={{ whiteSpace: "nowrap" }}>{dateLabel(new Date(p.ts))}</td>
          <td className="b" data-l={tt("Fahrzeug")}>{oeffnenAkte && fahrzeugAkteAn() ? <LeseKnopf className="linkbtn" data-anker="fp.protokoll-akte" onClick={() => { const f = (fp.fahrzeuge || []).find((x) => x.id === p.fahrzeugId); if (f) oeffnenAkte({ f, start: { typ: "protokoll", id: "p:" + p.id, ref: p } }); }}>{p.kennzeichen}</LeseKnopf> : p.kennzeichen}</td>
          <td data-l={tt("Art")}>{p.art === "uebernahme" ? fzT("➡", tt("Übernahme")) : fzT("↩", tt("Rückgabe"))}{p.selbstAbholung && <span className="kf-chip orange" style={{ marginLeft: 5 }}>{tt("QR")}</span>}</td>
          <td data-l={tt("Mitarbeiter")}>{p.maName}</td><td className="r mono" data-l={tt("km")}>{p.km}</td><td className="fns" data-l={tt("Tank")}>{p.tank || "—"}</td><td className="fns" data-l={tt("Ort")}>{tt("Betrieb")}</td>
          <td className="fns" data-l={tt("Hinweis")}>{p.schaedenUebernahme ? fzT("✔", tt("Schäden/Strafen übernommen")) : ""}{(() => { const b = protokollBefund(p); return <span data-anker="fp.protokoll-befund">{b.zustand && <div>{tt("Zustand")}: {b.zustand}</div>}{b.maengel && <div>{tt("Mängel")}: {b.maengel}</div>}{b.fotos.map((id, i) => <button key={id} className="linkbtn" data-anker="fp.protokoll-foto" onClick={() => fotoOeffnen(p, id, i)}>{fzI("📷")}{tt("Foto")} {i + 1}</button>)}</span>; })()}
            {p.widerrufen && <span className="kf-chip rot" style={{ marginLeft: 5 }}
              title={(p.widerrufGrund || "") + (p.widerrufVon ? ` · ${p.widerrufVon}` : "")}>
              {tt("widerrufen")}</span>}</td>
          <td className="no-print" data-l={tt("Aktionen")}><button className="linkbtn" data-anker="fp.protokoll-unterschrift" onClick={() => oeffnen(p)}>{fzI("✍")}{tt("Unterschrift")}</button>{p.formular && josanFormularAn() && <LeseKnopf className="linkbtn" data-anker="fp.protokoll-pdf" onClick={() => oeffnenPdf(p)}>{fzI("⬇")}{tt("PDF")}</LeseKnopf>}
            {darfWiderrufen && !p.widerrufen && <button className="linkbtn"
              title={tt("Dieses Protokoll war ein Irrtum — es bleibt stehen, die Zuordnung wird zurückgesetzt")}
              onClick={() => widerrufen(p)} data-anker="fuhrpark.fuhrpark.protokoll-widerrufen">{fzI("↩")}{tt("Widerrufen")}</button>}</td>
        </tr>))}</tbody></table></div>{weitere > 0 && <p className="hint" data-anker="fp.protokolle-weitere">{weitere === 1 ? tt("1 weiteres, älteres Protokoll ist hier nicht aufgeführt — mit der Suche eingrenzen.") : ttSatz(`${weitere} weitere, ältere Protokolle sind hier nicht aufgeführt — mit der Suche eingrenzen.`)}</p>}
        {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      </div>
    </section>
  );
}

// ---- Wortlaut 23.07 (9) : MENUS PRINCIPAUX — Übergabe-Protokolle,
//      Fahrzeugpostfach et Führerscheine sont des vues à part entière. ----
function ProtokollTab({ kopf = null, fp, mitarbeiter, toast, drole = "", schreibRechte = null, akteur = "", data = null }) {
  const [protFz, setProtFz] = useState(null); const [akte, setAkte] = useState(null); const lf = useFuhrparkFilter(fp.fahrzeuge, fahrzeugFelder, fp, mitarbeiter);
  const [postfach, setPostfach] = useState(null);
  const maVon = (id) => (mitarbeiter || []).find((m) => m.id === id) || null;
  const offeneAnfragen = (fp.fahrzeugAnfragen || []).filter((a) => a.status === "offen"); const istZurueck = async (f, weg) => { /* A4 23.12 : la personne partie ne signe plus */ const fo = folgeFuer("fz_wieder_da", { fahrzeugId: f.id }, "Ist zurück"); if (!await frage({ folgen: fo, titel: tt("Fahrzeug und Schlüssel sind zurück?"), text: `${f.kennzeichen}${weg.mitarbeiterName ? ` · ${weg.mitarbeiterName}` : ""}`, details: tt("Danach gilt das Fahrzeug wieder als frei. Kilometerstand und Zustand bleiben ohne Protokoll unbekannt."), okLabel: tt("Ist zurück"), gefahr: false })) return; try { await fp.rueckholungZurueck({ fahrzeugId: f.id, rolle: drole, schreibRechte, akteur }); toast && toast(tt("Eingetragen: Das Fahrzeug ist zurück")); folgeTun(fo); } catch (e) { toast && toast(tt(e.message), "err"); } };
  const beantworten = async (a, entscheidung = null) => {   // AUDIT 08.12 (G16, clé fuhrpark:audit_fix_1208) : « bewilligt » / « abgelehnt », réponse OBLIGATOIRE
    // La réponse part chez le Mitarbeiter : annuler la boîte n'envoie RIEN.
    // Un `window.prompt` annulé rendait `null`, que le `|| ""` transformait en
    // réponse vide — la demande était close sans qu'un mot lui soit dit.
    const fo = entscheidung && a.maId ? folgeFuer("fz_anfrage", { maId: a.maId }, entscheidung === "bewilligt" ? "Bewilligen" : "Ablehnen") : null, r = await frage({ folgen: fo,
      titel: tt("Anfrage beantworten"), gefahr: false, text: a.maName,
      details: a.grund || a.text || undefined,   // R33 : die Anfrage trägt `grund` (repository.js#fahrzeugAnfrageStellen), nie `text`
      eingabe: { label: entscheidung ? tt("Antwort an den Mitarbeiter (Pflicht)") : tt("Antwort an den Mitarbeiter"), mehrzeilig: true, ...(entscheidung ? { pflicht: true } : {}) },
      okLabel: entscheidung === "bewilligt" ? tt("Bewilligen") : entscheidung === "abgelehnt" ? tt("Ablehnen") : tt("Antworten & erledigen"), ...(entscheidung === "abgelehnt" ? { gefahr: true } : {}),
    });
    if (!r.ok) return;
    const antwort = r.text;
    try { await fp.fahrzeugAnfrageErledigen({ id: a.id, antwort, ...(entscheidung ? { entscheidung } : {}) });
      toast && toast(fz4Toast("✓", tt("Anfrage beantwortet — der Mitarbeiter wurde benachrichtigt"))); folgeTun(fo); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (<>
    {offeneAnfragen.length > 0 && <section className="sec" data-anker="fp.anfragen">
      <div className="sec-h"><span className="sec-n">{secIkone("🙋")}</span>
        <span className="sec-t">{tt("FAHRZEUG-ANFRAGEN DER MITARBEITER")} ({offeneAnfragen.length})</span></div>
      <div className="sec-b"><div className="kf-liste">
        {/* 24.09.2026 — DEUX DEMANDES DU MÊME HOMME SONT LE MÊME OBJET À
            L'ÉCRAN. Un Mitarbeiter peut redemander une voiture le même jour
            avec le même motif : les deux cartes portent alors le même nom, le
            même motif et la même pastille de date, au mot près. Rien ne les
            distinguait — `key={a.id}` est une clé React, elle ne s'écrit nulle
            part dans le document. Après une réponse, ni l'homme qui a répondu
            ni une relecture ne pouvaient dire LAQUELLE des deux venait de se
            fermer. La carte porte donc son identifiant, comme le tableau des
            permis porte déjà ses `data-l` : l'écran nomme ce qu'il montre. */}
        {offeneAnfragen.map((a) => (
          <div key={a.id} data-anfrage-id={a.id} className="kf-item orange">
            <div className="kf-item-h"><b className="kf-item-t">{fzI("🙋")}{a.maName}</b>
              <span className="grow" />
              {/* S46 (05.09.2026) — la demande peut désormais NOMMER sa
                  voiture ; celui qui répond doit voir laquelle, sinon le
                  champ ne servirait qu'à la cascade. Sans lien nommé, rien
                  ne s'affiche : c'est la demande d'un véhicule en général. */}
              {a.kennzeichen && <span className="kf-chip grau"><LinienIcon name="auto" size={16} className="zeile-ic" /> {a.kennzeichen}</span>}
              <span className="kf-chip grau">{fzI("📅")}{dateLabel(new Date(a.createdAt))}</span>
              <button className="btn-prim fp-einst-btn no-print" data-anker="fuhrpark-anfrage-beantworten" data-id={a.id} onClick={() => beantworten(a, auditFix1208An() ? "bewilligt" : null)}>{fzI("✓")}{tt(auditFix1208An() ? "Bewilligen" : "Beantworten")}</button>{auditFix1208An() && <button className="btn-ghost sm no-print" data-anker="fuhrpark-anfrage-ablehnen" data-id={a.id} onClick={() => beantworten(a, "abgelehnt")}>{fzI("✕")}{tt("Ablehnen")}</button>}<AnfrageZuordnen fp={fp} anfrage={a} akteur={akteur} toast={toast} /></div>   {/* FZ-02 (09-K5) : AUS = rien */}
            <div className="kf-item-g">{a.grund}</div>
          </div>
        ))}
      </div></div>
    </section>}
    <section className="sec" data-anker="fp.uebergabe">
      <div className="sec-h"><span className="sec-n">{secIkone("📝")}</span>
        <span className="sec-t">{tt("ÜBERGABE / RÜCKGABE JE FAHRZEUG")} ({fp.fahrzeuge.length})</span></div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Übergabe und Rückgabe finden im Betrieb statt: Protokoll in der App, Unterschrift auf dem Telefon — oder das PAPIER-Protokoll hier hochladen. Der QR am Fahrzeug erlaubt die Übernahme, wenn der Manager nicht da ist.")}</div></Erklaerung>
        <ListenFilter lf={lf} label={tt("Fahrzeuge und Protokolle filtern")} platzhalter={tt("Kennzeichen, Fahrer, Übernahme …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} /><div className="kf-liste" style={{ marginTop: 10 }}>
          {lf.liste.map((f) => {
            const fahrer = f.mitarbeiterId ? maVon(f.mitarbeiterId) : null;
            // DÉFAUT n°331 : c'est ICI qu'on choisit la voiture dont on remet
            // les clés — et un TÜV dépassé de 21 jours s'affichait EXACTEMENT
            // comme un TÜV valable jusqu'en 2027. Le refus existait, mais tout
            // au bout du couloir : après le kilométrage, le réservoir, l'état,
            // les deux cases cochées et la signature au doigt. Le motif se dit
            // à l'entrée, comme il se dit déjà sur la Zuordnung (n°289).
            const sperre = fahrzeugNutzungssperre(f), weg = rueckholungOffen(fp, f.id);   // A4 23.12 : `weg` — la personne est partie, la voiture pas encore revenue
            const warnung = fahrzeugWarnung(f);   // n°418 : l'atelier se dit, sans refuser
            return (
              <Kurz key={f.id} {...fzZeile(f, fp, mitarbeiter)}><div className={"kf-item" + (sperre ? " rot" : "")}>
                <div className="kf-item-h"><b className="kf-item-t"><LinienIcon name="auto" size={16} className="zeile-ic" /> {f.kennzeichen}{f.name ? ` · ${f.name}` : ""}</b>
                  {sperre && <Hinweis className="kf-chip rot" title={tt(sperre)}>{fz4I("⛔")}{tt("TÜV abgelaufen")}</Hinweis>}
                  <span className="grow" />
                  {fahrer ? <span className="kf-chip blau"><LinienIcon name="person" size={16} className="zeile-ic" /> {fahrer.name}<Befristet f={f} zuordnungen={fp.zuordnungen} /></span> : weg ? <span className="kf-chip rot" data-anker="fuhrpark-noch-nicht-zurueck"><LinienIcon name="person" size={16} className="zeile-ic" /> {tt("noch nicht zurück")}{weg.mitarbeiterName ? `: ${weg.mitarbeiterName}` : ""}</span> : <span className="kf-chip grau">{befristetZugeordnet(fp.zuordnungen, f, heuteIso()) ? tt("kein fester Fahrer") : tt("frei")}<Befristet f={f} zuordnungen={fp.zuordnungen} /></span>}</div>
                {sperre && <div className="kf-abl">{fzI("⛔")}{tt(sperre)}</div>}
                {!sperre && warnung && <div className="kf-abl kf-hinweis">{fz4I("⚠")}{tt(warnung)}</div>}
                <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                  <button className="btn-prim fp-einst-btn" data-anker="fuhrpark-protokoll-unterschreiben" data-id={f.id} {...(auditFix1208An() && sperre && !f.mitarbeiterId && !weg ? { disabled: true, title: tt(sperre) } : {})} onClick={() => setProtFz(f)}>{fzI("📝")}{tt("Protokoll unterschreiben")}</button>{weg ? <button className="btn-ghost sm" data-anker="fuhrpark-ist-zurueck" data-id={f.id} onClick={() => istZurueck(f, weg)}>{tt("Ist zurück, ohne Protokoll")}</button> : null}
                  <button className="btn-ghost sm" data-anker="fuhrpark-protokoll-papier-hochladen" data-id={f.id} onClick={() => setPostfach({ f, artStart: "uebergabeprotokoll" })}>{fzI("📥")}{tt("Papier-Protokoll hochladen")}</button>
                  {/* n°289 : la liste est écrite en dur (une étiquette, vérifié
                      à l'écran le 20.08) — mais le motif de la porte se montre. */}
                  <LeseKnopf className="btn-ghost sm" onClick={() => { const fe = druckeQrEtiketten([{ value: fzDeepLink(f.id), name: f.kennzeichen, code: f.name || "Fahrzeug", sub: tt("Scannen: Übernahme / Rückgabe in der App"), badge: "🚗" }], { titel: `Fahrzeug-QR · ${f.kennzeichen}` });
                    if (fe) toast && toast(tt(fe), "warn"); }} data-anker="fuhrpark-qr-drucken" data-id={f.id}>{fzI("🖨")}{tt("Fahrzeug-QR")}</LeseKnopf>{/* audit 10.11 (écrans M3) : imprimer n'écrit rien */}
                </div><UebergabeKarteAkte f={f} fp={fp} maName={(id) => (maVon(id) || {}).name || (stammFehlt(mitarbeiter) ? tt("Name nicht gelesen") : null)} onAkte={(x) => setAkte({ f: x })} />
              </div></Kurz>
            );
          })}
        </div>
      </div>
    </section>
    <ProtokollListe kopf={kopf} fp={fp} toast={toast} drole={drole} schreibRechte={schreibRechte} akteur={akteur} q={lf.q} oeffnenAkte={setAkte} /><UebergabeAkteBereich fp={fp} data={data} maName={(id) => (maVon(id) || {}).name || (stammFehlt(mitarbeiter) ? tt("Name nicht gelesen") : null)} akte={akte} setAkte={setAkte} toast={toast} Eingabe={LeseFeld} drole={drole} />
    {/* Q58 (02.09.2026) : la Rückgabe ne se signe plus par n'importe qui. Cet
        écran EST celui du Fuhrpark — la SIGNATURE du protocole nomme donc son
        rôle (wer="Fuhrpark-Manager", juste en dessous), et le flux QR
        self-service, lui, ne le nomme pas : là-bas, seul le conducteur courant
        peut signer. 25.10.2026 : ne pas lire ce « il porte déjà » comme valant
        pour tout l'écran — le Postfach, qui JOURNALISE un dépôt au lieu de
        signer un protocole, nomme désormais la personne (`wer={akteur}`). */}
    {protFz && <FahrzeugProtokollSheet fahrzeug={protFz} fp={fp} mitarbeiter={mitarbeiter}
      wer="Fuhrpark-Manager" rolle="fuhrpark" fsRolle={drole} toast={toast} onClose={() => setProtFz(null)} />}
    {/* 11.09.2026, reprise — `drole` manquait ici : le téléchargement du
        Fahrzeugpostfach part au journal SANS rôle, et « qui a emporté le
        dossier d'un véhicule » est justement ce qu'on relit. */}
    {/* 25.10.2026 · GATE SWEEP ⓿ — LE POSTFACH NOMME LA PERSONNE, PAS LE RÔLE.
        `wer` voyage jusqu'au journal (`fuhrparkRepository.fahrzeugDokumentAnlegen`
        écrit `akteur: neu.wer`, repository.js:1094) ET s'affiche dans la liste des
        pièces. Il portait le littéral « Fuhrpark-Manager » : le Verlauf ne pouvait
        donc pas dire QUI a déposé la pièce, alors que `rolle` l'indiquait déjà.
        M4 tient ce rouge ouvert exprès (`banc/pruefer.mjs:124-128` : « le journal y
        enregistre un RÔLE là où il doit enregistrer une personne. Les absorber
        serait éteindre le défaut au lieu de le montrer »). `akteur` (l.2266) est
        déjà la bonne valeur : la personne de session, le libellé du rôle en repli —
        donc rien ne régresse quand il n'y a pas de session nommée.
        LA SIGNATURE DE LA RÜCKGABE NE CHANGE PAS : Q58 (02.09.2026) a décidé que
        le protocole se signe du RÔLE, pour le distinguer du flux QR self-service
        où seul le conducteur signe. Les deux `FahrzeugProtokollSheet` gardent donc
        leur littéral, et c'est une décision, pas un oubli. */}
    {postfach && <FahrzeugPostfach f={postfach.f} fp={fp} wer={akteur} drole={drole}
      artStart={postfach.artStart} toast={toast} onClose={() => setPostfach(null)} />}
  </>);
}

function PostfachTab({ fp, toast, drole = "", akteur = "" }) {
  const [postfach, setPostfach] = useState(null); const lf = useFuhrparkFilter(fp.fahrzeuge, postfachFelder, fp, null);
  return (<>
    <section className="sec rf-fuhrpark rf-fuhrpark-postfach">
      <div className="sec-h"><span className="sec-n">{secIkone("📮")}</span>
        <span className="sec-t">{tt("FAHRZEUGPOSTFACH — JE FAHRZEUG")} ({fp.fahrzeuge.length})</span></div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Jedes Fahrzeug hat sein Postfach: ALLE Dokumente des Autos an einem Ort — Übergabeprotokolle, Fahrzeugschein, Versicherung, TÜV, Rechnungen.")}</div></Erklaerung>
        <ListenFilter lf={lf} label={tt("Postfächer filtern")} platzhalter={tt("Kennzeichen, Modell, Dokument …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} /><div className="kf-liste fp-postfach-liste" style={{ marginTop: 10 }}>
          {lf.liste.map((f) => {
            const n = (fp.dokumente || []).filter((d) => d.fahrzeugId === f.id).length;
            return platzAn() ? <LeseKnopf key={f.id} className="pz pz-knopf" data-fuhrpark-key={f.id} onClick={() => setPostfach(f)}><b>{f.kennzeichen}{f.name ? ` · ${f.name}` : ""}</b><span>{n} {tt(n === 1 ? "Dokument" : "Dokumente")}</span></LeseKnopf> : (
              <div key={f.id} className="kf-item" data-fuhrpark-key={f.id}>
                <div className="kf-item-h fp-postfach-kopf"><b className="kf-item-t"><LinienIcon name="auto" size={16} className="zeile-ic" /> {f.kennzeichen}{f.name ? ` · ${f.name}` : ""}</b>
                  <span className="grow" />
                  <span className={"kf-chip " + (n ? "blau" : "grau")}>{n} {tt(n === 1 ? "Dokument" : "Dokumente")}</span>
                  {/* n°406 : la SEULE porte vers les documents du véhicule —
                      elle n'écrit rien, elle ne doit donc pas être gardée
                      comme une écriture (Wortlaut 23 : « il VOIT TOUT »). */}
                  <LeseKnopf className="btn-prim fp-einst-btn no-print" onClick={() => setPostfach(f)}>{fzI("📮")}{tt("Postfach öffnen")}</LeseKnopf></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
    {/* 25.10.2026 · GATE SWEEP ⓿ — la personne, pas le rôle (voir ProtokollTab). */}
    {postfach && <FahrzeugPostfach f={postfach} fp={fp} wer={akteur} drole={drole} toast={toast} onClose={() => setPostfach(null)} />}
  </>);
}

// ---- Wortlaut 23.07 : menu principal ADAC — quelles voitures ont l'ADAC ----
// 11.09.2026, reprise — `drole` traverse jusqu'au Fahrzeugpostfach : le
// téléchargement du dossier laisse sa ligne au journal AVEC le rôle de celui
// qui l'emporte, ici comme dans les trois autres onglets.
function AdacTab({ fp, toast, drole = "", akteur = "" }) {
  const [edit, setAdacEdit] = useState(null); const lf = useFuhrparkFilter(fp.fahrzeuge, fahrzeugFelder, fp, null); // edit = {id, adac, adacNummer, adacBis}
  const [postfach, setPostfach] = useState(null);
  const adacGilt = (f) => !!f.adac && !(f.adacBis && String(f.adacBis).slice(0, 10) < heuteIso()); const mit = (fp.fahrzeuge || []).filter(adacGilt).length;   // P029-4 : un ADAC expiré n'est pas une protection
  const adacLaeuft = useRef(false); const [adacBusy, setAdacBusy] = useState(false); const speichern = async () => { const an = auditFix1208An(); if (an) { if (adacLaeuft.current) return; adacLaeuft.current = true; setAdacBusy(true); }   // AUDIT gros-1 n°23 (clé) : un double appui n'envoie qu'une écriture
    const f = fp.fahrzeuge.find((x) => x.id === edit.id);
    try { await fp.speichern({ ...f, ...edit, vorher: { ...f, ...(edit.vorher || {}) } }); toast && toast(fz4Toast("✓", tt("ADAC gespeichert"))); setAdacEdit(null); }   // REV-FUHRPARK 11 (P069-09) : seuls les champs ADAC touchés s'écrivent
    catch (e) { toast && toast(tt(e.message), "err"); } if (an) { adacLaeuft.current = false; setAdacBusy(false); }
  };
  return (<>
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🛟")}</span>
        <span className="sec-t">{tt("ADAC-SCHUTZ — ÜBERSICHT")} ({mit}/{(fp.fahrzeuge || []).length})</span></div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Welche Fahrzeuge haben bereits ADAC? Hier abhaken, Nr./Gültigkeit erfassen — und den ADAC-Ausweis direkt ins Fahrzeugpostfach hochladen.")}</div></Erklaerung>
        <ListenFilter lf={lf} label={tt("Fahrzeuge filtern")} platzhalter={tt("Kennzeichen, Modell, ADAC-Nr. …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} /><div className="kf-liste" style={{ marginTop: 10 }}>
          {lf.liste.map((f) => (
            <Kurz key={f.id} was={`${f.kennzeichen}${f.name ? ` · ${f.name}` : ""}`} wert={!f.adac ? tt("kein ADAC") : `${tt("ADAC")}${f.adacBis ? ` ${tt("bis")} ${tagLbl(f.adacBis)}` : ""}`} ton={!adacGilt(f) ? "orange" : ""}><div className={"kf-item " + (adacGilt(f) ? "gruen" : "orange")}>
              <div className="kf-item-h">
                <b className="kf-item-t"><LinienIcon name={f.typ === "bus" ? "truck" : "auto"} size={18} className="zeile-ic" /> {f.kennzeichen}{f.name ? " · " + f.name : ""}</b>
                <span className="grow" />
                {f.adac
                  ? <span className={"kf-chip " + (lot3An() ? adacStufe(f, heuteIso()).farbe : adacGilt(f) ? "gruen" : "rot")}><LinienIcon name="schild" size={14} className="zeile-ic" /> {tt("ADAC")}{f.adacNummer ? " · " + f.adacNummer : ""}{f.adacBis ? " · " + tt("bis") + " " + fuehrerscheinDatumLabel(f.adacBis) : ""}{adacGilt(f) ? (lot3An() && adacStufe(f, heuteIso()).farbe === "orange" ? " · " + tt(inTagenWort(adacStufe(f, heuteIso()).tage)) : "") : " · " + tt("abgelaufen")}</span>   /* MOD-FUHRPARK 6 (11.11.2026) : « bis 2027-03-31 » — une date ISO n'est pas une date (S48) */
                  : <span className="kf-chip rot">{tt("kein ADAC")}</span>}
              </div>
              {edit && edit.id === f.id
                ? <div className="fp-form" style={{ marginTop: 8 }}>
                    <label className="lbl fz-prot-check">
                      <input type="checkbox" checked={!!edit.adac} onChange={(e) => setAdacEdit({ ...edit, adac: e.target.checked })} />
                      <span><LinienIcon name="schild" size={16} className="zeile-ic" /> {tt("Hat ADAC-Schutz")}</span></label>
                    <label className="lbl">{tt("ADAC-Nr. (optional)")}
                      <input className="inp" value={edit.adacNummer || ""} onChange={(e) => setAdacEdit({ ...edit, adacNummer: e.target.value })} /></label>
                    <label className="lbl">{tt("ADAC gültig bis (optional)")}
                      <DatumFeld className="inp" value={edit.adacBis || ""} onChange={(e) => setAdacEdit({ ...edit, adacBis: e.target.value })} /></label>
                    <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                      <button className="btn-prim fp-einst-btn" disabled={adacBusy} data-anker="fuhrpark-adac-speichern" onClick={speichern}>{tt("Speichern")}</button>
                      <button className="btn-ghost sm" onClick={() => setAdacEdit(null)}>{tt("Abbrechen")}</button></div>
                  </div>
                : <div className="kf-lt-akt no-print" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                    <button className="btn-ghost sm" data-anker="fuhrpark-adac-bearbeiten" data-id={f.id} onClick={() => setAdacEdit({ id: f.id, adac: !!f.adac, adacNummer: f.adacNummer || "", adacBis: f.adacBis || "", vorher: { adac: !!f.adac, adacNummer: f.adacNummer || "", adacBis: f.adacBis || "" } })}>{ik("stift")}{tt("Bearbeiten")}</button>
                    <button className="btn-ghost sm" data-anker="fuhrpark-adac-postfach" data-id={f.id} onClick={() => setPostfach(f)}>{ik("inbox")}{tt("ADAC-Ausweis hochladen")}</button>
                  </div>}
            </div></Kurz>
          ))}
        </div>
      </div>
    </section>
    {/* 25.10.2026 · GATE SWEEP ⓿ — la personne, pas le rôle (voir ProtokollTab). */}
    {postfach && <FahrzeugPostfach f={postfach} fp={fp} wer={akteur} drole={drole} artStart="adac" toast={toast} onClose={() => setPostfach(null)} />}
  </>);
}

function ZuordnungTab({ kopf = null, fp, mitarbeiter, toast, akteur, drole = "", schreibRechte = null }) {
  const [protFz, setProtFz] = useState(null);
  const [postfach, setPostfach] = useState(null); const lf = useFuhrparkFilter(fp.fahrzeuge, fahrzeugFelder, fp, mitarbeiter); // postfach = {f, artStart}
  return (<>
    <Kurz was={tt("Führerscheine")} wert={fsKurz(fp, mitarbeiter)} art="bereich" unten><FuehrerscheinPanel fp={fp} mitarbeiter={mitarbeiter} toast={toast} drole={drole} /></Kurz>
    {/* Konzept Optimierung 08.08 §4.1 — QUEL VÉHICULE POUR CE TRAJET.
        La recommandation existait, testée, et n'était appelée nulle part :
        personne ne pouvait s'en servir. Elle vit ici, là où l'on attribue
        un véhicule. Elle propose ; elle n'attribue pas. */}
    <Kurz was={tt("Welches Fahrzeug für welchen Einsatz?")} art="bereich"><FahrzeugVorschlag fahrzeuge={fp.fahrzeuge} /></Kurz>
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🔗")}</span>
        <span className="sec-t">{mitIkone(tt("ZUORDNUNG — AUTO ↔ MITARBEITER"), "↔")} ({fp.fahrzeuge.length})</span></div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Wer fährt welches Fahrzeug — und in WELCHEM Zeitraum? Fahrer wechseln schnell: jede Zuordnung trägt einen Gültigkeitszeitraum (von→bis), die Historie sagt, wer wann fuhr. „Fahrten je Fahrzeug“ und der Verbrauch nutzen die zum Fahrtdatum gültige Zuordnung. Die offene Periode liefert das Standard-Fahrzeug im Wochenplan (Spalte „mit Auto“) und für die Kraftstoff-Anfrage.")}</div></Erklaerung>
        <ListenFilter lf={lf} label={tt("Fahrzeuge filtern")} platzhalter={tt("Kennzeichen, Modell, Fahrer …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} /><div className="kf-liste" style={{ marginTop: 10 }}>
          {lf.liste.map((f) => (
            <div key={f.id} data-fuhrpark-key={f.id}>
              <Kurz {...fzZeile(f, fp, mitarbeiter)}><ZuordnungKarte f={f} zuordnungen={fp.zuordnungen}
                mitarbeiter={mitarbeiter} fuehrerscheine={fp.fuehrerscheine} zuordnen={fp.zuordnen}
                zuordnenPeriode={fp.zuordnenPeriode} periodeBearbeiten={fp.periodeBearbeiten}
                periodeLoeschen={fp.periodeLoeschen} toast={toast} akteur={akteur} fp={fp} drole={drole} />
              <div className="kf-lt-akt no-print" style={{ margin: "4px 0 10px", flexWrap: "wrap", gap: 6 }}>
                <button className="btn-ghost sm" onClick={() => setProtFz(f)}>{fzI("📝")}{tt("Übergabe / Rückgabe-Protokoll (unterschreiben)")}</button>
                {/* Wortlaut 23.07 (6) : le Protokoll signé sur PAPIER s'uploade
                    ICI, à la Zuordnung — directement dans le Fahrzeugpostfach. */}
                <button className="btn-ghost sm" onClick={() => setPostfach({ f, artStart: "uebergabeprotokoll" })}>{fzI("📥")}{tt("Übergabeprotokoll hochladen")}</button>
                <LeseKnopf className="btn-ghost sm" onClick={() => setPostfach({ f, artStart: null })}>{fzI("📮")}{tt("Fahrzeugpostfach")} ({(fp.dokumente || []).filter((d) => d.fahrzeugId === f.id).length})</LeseKnopf>
                {/* n°289 : même porte, même motif montré (vérifié à l'écran). */}
                <LeseKnopf className="btn-ghost sm" onClick={() => { const fe = druckeQrEtiketten([{ value: fzDeepLink(f.id), name: f.kennzeichen, code: f.name || "Fahrzeug", sub: tt("Scannen: Übernahme / Rückgabe in der App"), badge: "🚗" }], { titel: `Fahrzeug-QR · ${f.kennzeichen}` });
                  if (fe) toast && toast(tt(fe), "warn"); }}>{fzI("🖨")}{tt("Fahrzeug-QR drucken")}</LeseKnopf>{/* audit 10.11 (écrans M3) */}
              </div></Kurz>
            </div>
          ))}
        </div>
      </div>
    </section>
    <ProtokollListe kopf={kopf} fp={fp} toast={toast} drole={drole} schreibRechte={schreibRechte} akteur={akteur} q={lf.q} />
    {/* Q58 (02.09.2026) : la Rückgabe ne se signe plus par n'importe qui. Cet
        écran EST celui du Fuhrpark — la SIGNATURE du protocole nomme donc son
        rôle (wer="Fuhrpark-Manager", juste en dessous), et le flux QR
        self-service, lui, ne le nomme pas : là-bas, seul le conducteur courant
        peut signer. 25.10.2026 : ne pas lire ce « il porte déjà » comme valant
        pour tout l'écran — le Postfach, qui JOURNALISE un dépôt au lieu de
        signer un protocole, nomme désormais la personne (`wer={akteur}`). */}
    {protFz && <FahrzeugProtokollSheet fahrzeug={protFz} fp={fp} mitarbeiter={mitarbeiter}
      wer="Fuhrpark-Manager" rolle="fuhrpark" fsRolle={drole} toast={toast} onClose={() => setProtFz(null)} />}
    {/* 11.09.2026, reprise — `drole` manquait ici : le téléchargement du
        Fahrzeugpostfach part au journal SANS rôle, et « qui a emporté le
        dossier d'un véhicule » est justement ce qu'on relit. */}
    {/* 25.10.2026 · GATE SWEEP ⓿ — la personne, pas le rôle (voir ProtokollTab). */}
    {postfach && <FahrzeugPostfach f={postfach.f} fp={fp} wer={akteur} drole={drole}
      artStart={postfach.artStart} toast={toast} onClose={() => setPostfach(null)} />}
  </>);
}

// ============================================================
//  ④ TÜV & Wartung — Erinnerungen J-60 / J-30
// ============================================================
function WartungTab({ fp, toast, nurLesen = false }) {
  const now = new Date(); const lf = useFuhrparkFilter(fp.fahrzeuge, fahrzeugFelder, fp, null); const lfPasst = lf.passt;
  const faellig = wartungFaellig(fp.fahrzeuge, now).filter((x) => lf.passt(x.fahrzeug)); for (const x of faellig) x.tuev = { ...x.tuev, farbe: tuevAmpelFarbe(x.fahrzeug.tuevBis, now) }; // audit 10.11 tank m2 : UNE couleur, celle de la TÜV-Ampel
  const alle = useMemo(() => [...fp.fahrzeuge]
    .filter((f) => f.tuevBis && lfPasst(f))
    .sort((a, b) => String(a.tuevBis).localeCompare(String(b.tuevBis))), [fp.fahrzeuge, lfPasst]);
  const wartungen = useMemo(() => ereignisseAngereichert(fp.ereignisse, fp.fahrzeuge)
    .filter((e) => (e.typ === "wartung" || e.typ === "tuev") && listePasst(ereignisFelder(e, fp), lf.q)).slice(0, 8), [fp, lf.q]);

  // 04.09.2026 (règle 2 de Proprietaire) — audit C-8 / C-9 : ces deux listes de
  // tuiles nommaient un problème (TÜV qui expire, entretien coûteux) et ne
  // s'ouvraient sur RIEN. Le Fuhrpark route ses écrans par la prop `view`
  // (voir FuhrparkBereich, en bas de fichier) : aucun `goto` n'arrive jusqu'ici.
  // La tuile ouvre donc la BOÎTE DE LECTURE de la maison — elle dit tout ce que
  // la carte porte et NOMME l'écran où l'objet se corrige.
  const fahrzeugLesen = (f, tuev) => frage({ folgen: nurLesen ? null : folgeFuer("fz_tuev", { fahrzeugId: f.id, tuevBis: "2999-12-31" }),
    titel: `${f.kennzeichen}${f.name ? " · " + f.name : ""}`,
    text: `${tt("TÜV bis")}: ${tagLbl(f.tuevBis)} · ${tuev.stufe === "abgelaufen"
      ? `${tt("abgelaufen")} · ${tt(ueberfaelligWort(tuev.tage))}`
      : tt(inTagenWort(tuev.tage))}`,
    details: `${tt("Status")}: ${tt(statusInfo(f.status).label)}\n`
      + tt(nurLesen ? "Das TÜV-Datum wird im Menü „Fahrzeugliste“ am Fahrzeug geändert." : "Neuer TÜV? Datum hier eintragen — es gilt sofort und steht danach als Ereignis „TÜV“ in der Liste."),
    gefahr: false, okLabel: tt(nurLesen ? "Schließen" : "Neues TÜV-Datum eintragen"), ...(nurLesen ? {} : { abbrechenLabel: tt("Schließen"), eingabe: { label: tt("Neues TÜV-Datum (TT.MM.JJJJ)"), platzhalter: "TT.MM.JJJJ" } }),   // Audit 09-M5 (30.10.2026)
  }).then((a) => (a && a.ok ? tuevNeuEintragen(fp, f, a.text, toast) : null));
  const ereignisLesen = (e) => frage({
    titel: `${fzS(ereignisTypInfo(e.typ).ic)}${tt(ereignisTypLabel(e.typ))} · ${e.kennzeichen || ""}`,
    text: `${tagLbl(e.datum)}${Number(e.kosten) > 0 ? " · " + euro(Number(e.kosten)) : ""}`,
    details: (e.beschreibung ? e.beschreibung + "\n" : "")
      + tt("Dieses Ereignis wird im Menü „Ereignisse“ bearbeitet oder entfernt."),
    gefahr: false, okLabel: tt("Schließen"),
  });
  /** Enter/Espace = clic : une tuile qui s'ouvre s'ouvre aussi au clavier. */
  const tasteOeffnen = (fn) => (ev) => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    ev.preventDefault(); fn();
  };

  return (
    <div className="kf-lt rf-fuhrpark rf-fuhrpark-wartung" data-anker="fzwartung">{/* 09.11 Proprietaire (hotfix) : « 2 barres de recherche, efface 1 » — la recherche du module (en tête) suffit ; plus de filtre de liste ici */}
      <section className="sec" data-anker="fp.tuev-faellig">
        <div className="sec-h"><span className="sec-n">{secIkone("⏰")}</span>
          <span className="sec-t">{tt("TÜV FÄLLIG / DEMNÄCHST")} ({faellig.length})</span></div>
        <div className="sec-b">
          <Erklaerung><div className="hint">{warnText(tt("Erinnerung ab 60 Tagen vor dem TÜV. Farbe wie die TÜV-Ampel der Fahrzeugliste: orange ≤ 30 · rot ≤ 7 oder abgelaufen · grau = nur Erinnerung."))}</div></Erklaerung>
          {!faellig.length && <div className="hint" style={{ marginTop: 8 }}>{tt(leerSatz("Kein Fahrzeug im Erinnerungsfenster (J-60/J-30).", QUELLE.fuhrpark))}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {faellig.map(({ fahrzeug: f, tuev }) => (
              <div key={f.id} className={"kf-item klickbar " + tuev.farbe}
                role="button" tabIndex={0} title={tt("Öffnen")}
                onClick={() => fahrzeugLesen(f, tuev)}
                onKeyDown={tasteOeffnen(() => fahrzeugLesen(f, tuev))}>
                <div className="kf-item-h">
                  <b className="kf-item-t"><LinienIcon name={f.typ === "bus" ? "truck" : "auto"} size={18} className="zeile-ic" /> {f.kennzeichen}{f.name ? " · " + f.name : ""}</b>
                  <span className={"kf-chip " + tuev.farbe}>
                    {tuev.stufe === "abgelaufen"
                      ? `TÜV ${tt("abgelaufen")} · ${tt(ueberfaelligWort(tuev.tage))}`
                      : `TÜV ${tt(inTagenWort(tuev.tage))}`}
                  </span>
                  <span className="grow" />
                  <span className="kf-chip grau"><LinienIcon name="plan" size={14} className="zeile-ic" /> {tagLbl(f.tuevBis)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Kurz was={tt("Alle TÜV-Termine")} wert={String(alle.length)} art="bereich"><section className="sec" data-anker="fp.tuev-alle">
        <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
          <span className="sec-t">{tt("ALLE TÜV-TERMINE")} ({alle.length})</span></div>
        <div className="sec-b">
          {!alle.length && <div className="hint">{tt(leerSatz("Für kein Fahrzeug ist ein TÜV-Datum hinterlegt.", QUELLE.fuhrpark))}</div>}
          {/* 04.09.2026, ronde RESPONSIVE (loi L1/L3) — QUATRE COLONNES DE
              LECTURE NE SE LISENT PAS EN GLISSANT DU DOIGT. Ce tableau ne
              porte aucun champ ni aucun bouton : sous 620 px, `.tbl-karten`
              le rend en CARTES (une ligne = une carte, chaque cellule sur sa
              ligne avec son etiquette, tiree de `data-label`). Au bureau,
              rien ne bouge — c'est le meme tableau. */}
          <div className="table-scroll">
            <table className={"tbl" + karten(alle.length)}>
              <thead><tr><th>{tt("Fahrzeug")}</th><th>{tt("Status")}</th><th>{tt("TÜV bis")}</th><th>{tt("Erinnerung")}</th></tr></thead>
              <tbody>
                {alle.map((f) => {
                  const w = tuevWartungInfo(f.tuevBis, now);
                  return (
                    <tr key={f.id} data-fuhrpark-key={f.id}>
                      <td className="b" data-label={tt("Fahrzeug")}><LinienIcon name={f.typ === "bus" ? "truck" : "auto"} size={16} className="zeile-ic" /> {f.kennzeichen}{f.name ? " · " + f.name : ""}</td>
                      <td data-label={tt("Status")}><span className={"kf-chip " + statusInfo(f.status).farbe}>{tt(statusInfo(f.status).label)}</span></td>
                      <td data-label={tt("TÜV bis")}>{tagLbl(f.tuevBis)}</td>
                      <td data-label={tt("Erinnerung")} data-anker="fuhrpark-tuev-waechter" data-id={f.id}>{w && <span className={"kf-chip " + w.farbe}>{w.stufe === "ok" ? "✓ " + tt("in Ordnung") : w.stufe === "abgelaufen" ? tt("abgelaufen") : tt(tageZahl(w.tage))}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section></Kurz>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔧")}</span>
          {/* n°329 : la boîte s'appelait « LETZTE WARTUNGEN » — ce qui est
              FAIT — et mettait en tête un entretien daté de 54 jours plus
              tard. Le titre ne promet plus le passé, et chaque ligne dit
              laquelle n'a pas encore eu lieu. */}
          <span className="sec-t">{tt("WARTUNGEN & TÜV-EREIGNISSE")} ({wartungen.length})</span></div>
        <div className="sec-b">
          {!wartungen.length && <div className="hint">{tt(leerSatz("Noch keine Wartungs-/TÜV-Ereignisse erfasst — im Menü „Ereignisse“ hinzufügen.", QUELLE.fuhrpark))}</div>}
          <div className="kf-liste">
            {wartungen.map((e) => {
              const info = ereignisTypInfo(e.typ);
              const zl = ereignisZeitlage(e.datum, now);
              return (
                <div key={e.id} className={"kf-item klickbar" + (zl && zl.kuenftig ? " orange" : "")}
                  role="button" tabIndex={0} title={tt("Öffnen")}
                  onClick={() => ereignisLesen(e)}
                  onKeyDown={tasteOeffnen(() => ereignisLesen(e))}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">{lot3An() ? fzI(info.ic) : <>{info.ic} </>}{tt(ereignisTypLabel(e.typ))} · {e.kennzeichen}</b>
                    {zl && zl.kuenftig &&
                      <span className="kf-chip orange">{fzI("⏳")}{tt("geplant")} · {tt(inTagenWort(zl.tage))}</span>}
                    <span className="grow" />
                    <span className="kf-chip grau">{fzI("📅")}{tagLbl(e.datum)}</span>
                    {e.kosten > 0 && <span className="kf-chip blau">{euro(e.kosten)}</span>}
                  </div>
                  <div className="kf-item-g">{e.beschreibung}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  ⑤ Ereignisse (Panne / Unfall / Wartung / TÜV) — CRUD + Anhang
// ============================================================
function EreignisseTab({ kopf = null, fp, toast, mitarbeiter = [], akteur = "", drole = "" }) { const bgAn = bussgeldAbzugAn(); const rfAn = gf11ReparaturFreigabeAn();   /* GF-11 */   // T07 : mitarbeiter/akteur ne servent qu'au Bußgeld (interrupteur)
  const fileRef = useRef(null);
  const [form, setForm] = useState(null); const anhangRef = useRef(null), anhangGesendet = useRef(false); const anhangId = () => (anhangRef.current = anhangRef.current || ("file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)));   // AUDIT gros-1 n°8 (clé) : l'Anhang d'un formulaire garde son id jusqu'à la réussite ; formulaire quitté sans envoi : le fichier posé est retiré ; un envoi tenté (la porte a peut-être écrit) le garde — un fichier en trop vaut mieux qu'une ligne qui nomme un fichier effacé
  const [busy, setBusy] = useState(false);
  const [fzFilter, setFzFilter] = useState("");
  const list = useMemo(() => ereignisseAngereichert(fp.ereignisse, fp.fahrzeuge, fzFilter || null),
    [fp.ereignisse, fp.fahrzeuge, fzFilter]); const wf = useWochenFilter(kopf), listW = wf.nur(list, (e) => e.datum); const lf = useFuhrparkFilter(listW, ereignisFelder, fp, null);
  const summe = ereignisseKosten(fp.ereignisse);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend la ligne deja ecrite. Apres un succes elle retombe,
  // et le prochain formulaire est une piece neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));

  const formSchluessel = form ? (form.id || "neu") : null; useEffect(() => { if (!auditFix1208An()) return; rufRef.current = null; const id = anhangRef.current; anhangRef.current = null; if (id && !anhangGesendet.current) dateiEntfernen(id).catch(() => {}); anhangGesendet.current = false; }, [formSchluessel]); const speichern = async (fo = null) => { if (!await plausibelBestaetigt(kostenPlausibelFrage(zahl(form.kosten)))) return;   // AUDIT gros-1 n°11 (clé) : clef d'envoi et Anhang appartiennent à UN formulaire — l'ouvrir, en changer ou le fermer les rend
    try {
      if (anhangRef.current && form.dateiId === anhangRef.current) anhangGesendet.current = true; await fp.ereignisSpeichern({ ...form, kosten: zahl(form.kosten), clientRequestId: ruf() });
      toast && toast(fz4Toast("✓", tt("Ereignis gespeichert"))); folgeTun(fo);
      rufRef.current = null; anhangRef.current = null;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (e) => {
    // 04.09.2026 (règle 1) — audit A2-14 : `titel` seul, alors que l'Ereignis
    // porte un COÛT qui compte dans les statistiques du parc. La boîte nomme
    // maintenant l'objet, son montant, et dit que rien ne revient.
    const kosten = Number(e && e.kosten) || 0;
    const antwortEr = await frage({
      titel: tt("Ereignis wirklich entfernen?"),
      text: `${tt(ereignisTypLabel(e.typ))} · ${e.kennzeichen || ""} · ${tagLbl(e.datum)}`
        + (kosten > 0 ? " · " + euro(kosten) : ""),
      details: (kosten > 0
        ? tt("Die Kosten dieses Ereignisses zählen danach nicht mehr in der Fuhrpark-Statistik.") + " "
        : "") + tt("Dieser Schritt ist unwiderruflich."),
      gefahr: true, okLabel: tt("Ja, Ereignis entfernen"),
      // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige depuis le 17.09.
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!antwortEr || !antwortEr.ok) return;
    // BUGS-947 S135-1 : `hooks.js#aktion` laisse passer l erreur telle quelle.
    // Sans `catch`, un effacement refuse ne disait rien du tout.
    try {
      await fp.ereignisLoeschen({ id: e.id, grund: String(antwortEr.text || "").trim() });
      toast && toast(wortOderWartet(tt("Ereignis entfernt"), "state:fuhrpark", tt(WARTET_TEXT)));
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Ereignis nicht entfernt"), "err"); }
  };
  const filePick = () => fileRef.current && fileRef.current.click();
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || !form) return;
    setBusy(true);
    try {
      const prep = await prepFile(f);
      const dateiId = auditFix1208An() ? anhangId() : "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      await saveFile(dateiId, prep);
      // BUGS-947 S135-2 : `form` etait capture AVANT les deux attentes ; tout ce
      // que l homme tapait pendant la compression et le depot etait reecrit par
      // l ancienne copie. On n ajoute que les deux champs du fichier, sur l etat
      // COURANT.
      setForm((prev) => ({ ...(prev || {}), dateiId, fname: prep.name }));
      toast && toast(fz4Toast("✓", tt("Datei angehängt") + ": " + prep.name));
    } catch (err) { toast && toast(tt(err.message), "err"); }
    setBusy(false);
  };
  //  BUGS-947 S134-2 avait rendu la parole a ce geste (il se taisait au refus
  //  du magasin ET sur une piece absente) ; il lui manquait encore de MONTRER
  //  quelque chose. Le hook garde les deux mots et ouvre la piece.
  const anhangOeffnen = (e) => ansicht.oeffnen(e.dateiId, e.fname || tt("Anhang"));
  // ---- Wortlaut 23.07 : cycle Panne (schätzen → Rechnung an Leitung) ----
  const [schaetzung, setSchaetzung] = useState({});
  // AUDIT 06.08 (JOSAN-P1-038) — la facture de reparation etait ATTACHEE et son
  // nom s'affichait sur le bouton, mais rien ne permettait de L'OUVRIR. Le
  // Wortlaut 23.07 (4) dit que le Fuhrpark « soumet la facture au leitung » :
  // une facture qu'on soumet doit pouvoir etre LUE par celui a qui on la
  // soumet. Le bouton ne servait qu'a la remplacer.
  //  23.10.2026 — LES DEUX PIECES DE CET ECRAN S OUVRENT PAR LE MEME GESTE.
  //  `rechnungOeffnen` le faisait deja bien, a la main ; `anhangOeffnen`, son
  //  voisin immediat, TELECHARGEAIT en silence. Le hook porte les deux, et il
  //  porte aussi le refus du magasin, qui etait recopie ici.
  const ansicht = useDateiAnsicht({ toast });
  const rechnungOeffnen = (e) => ansicht.oeffnen(e.rechnungDateiId, e.rechnungDateiName || tt("Rechnung"));
  // BUGS-947 S135-4 — « KOSTEN SCHATZEN » SUR UN CHAMP VIDE. `zahl(undefined)`
  // lisait la chaine « undefined » et rendait NaN ; un champ vide rendait null.
  // Dans les deux cas la panne passait en « geschaetzt » SANS chiffre, et le
  // cycle du Wortlaut 23.07 avancait sur une estimation qui n existe pas. Le
  // montant est lu AVANT, et l ecran dit ce qu il attend.
  const panneAktion = async (id, patch) => {
    try { await fp.panneStatusSetzen({ id, ...patch });
      toast && toast(fz4Toast("✓", (patch.panneStatus === "an_leitung" ? tt("Rechnung an die Leitung gesendet — sie wurde benachrichtigt") : tt("Gespeichert"))));
    } catch (err) { toast && toast(tt(err.message), "err"); return false; }
  };
  // La phrase est celle que la maison dit deja ailleurs (`i18n.js` :
  // « Bitte Betrag angeben. ») — aucune clef neuve hors du lot L02.
  const panneSchaetzen = async (e) => {
    const k = zahl(schaetzung[e.id]);
    if (!Number.isFinite(k) || k < 0) { toast && toast(tt("Bitte Betrag angeben."), "err"); return; } if (!await plausibelBestaetigt(kostenPlausibelFrage(k))) return;
    return panneAktion(e.id, { panneStatus: "geschaetzt", kosten: k });
  };
  const rechnungIds = useRef({}); const rechnungAnhaengen = async (e) => {   // AUDIT gros-1 n°8 (clé) : la Rechnung d'une Panne garde son id d'un essai refusé au suivant
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*,application/pdf";
    input.onchange = async () => {
      const f = input.files && input.files[0]; if (!f) return;
      setBusy(true);
      try {
        const prep = await prepFile(f);
        const neu = () => "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); const dateiId = auditFix1208An() ? (rechnungIds.current[e.id] = rechnungIds.current[e.id] || neu()) : neu();
        await saveFile(dateiId, prep);
        await fp.panneStatusSetzen({ id: e.id, rechnungDateiId: dateiId, rechnungDateiName: prep.name }); delete rechnungIds.current[e.id];
        toast && toast(fz4Toast("✓", tt("Rechnung angehängt") + ": " + prep.name));
      } catch (err) { toast && toast(tt(err.message), "err"); }
      setBusy(false);
    };
    input.click();
  };

  return (
    <section className="sec rf-fuhrpark rf-fuhrpark-ereignis" data-anker="fzereignis">
      <div className="sec-h"><span className="sec-n">{secIkone("⚠️")}</span>
        <span className="sec-t">{tt("EREIGNISSE")} ({fp.ereignisse.length})</span>
        <span className="grow" />
        {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setForm({ fahrzeugId: (fp.fahrzeuge[0] || {}).id || "", typ: "panne", datum: heuteTag(), beschreibung: "", kosten: "", dateiId: null, fname: null })}>{!lot3An() ? <>＋ {tt("Ereignis")}</> : <>{fzI("＋")}{tt("Ereignis")}</>}</button>}
      </div>
      <div className="sec-b">
        <div className="conf-pill" style={{ display: "inline-block", marginBottom: 10 }}>
          {tt("Kosten gesamt")}: {euro(summe)} · {tt("Eine Reparatur, die unter Kfz-Kosten diesem Ereignis zugeordnet ist, zählt in der Statistik nur einmal")}{/* AUD-D10-308 (04.11.2026) : « zusätzlich » annonçait le double comptage */}
        </div>
        <KopfWocheZeile filter={wf} n={listW.length} von={list.length} Knopf={LeseKnopf} /><ListenFilter lf={lf} label={tt("Ereignisse filtern")} platzhalter={tt("Kennzeichen, Art, Beschreibung …")} einheit={["Ereignis", "Ereignisse"]} Eingabe={LeseFeld} Knopf={LeseKnopf} /><div style={{ marginBottom: 10 }}>
          <label className="lbl" style={{ display: "inline-block" }}>{tt("Filter Fahrzeug")}
            <JosanWahl className="inp" lesen value={fzFilter} onChange={(e) => setFzFilter(e.target.value)}>{/* audit 10.11 (écrans M3) : un filtre n'écrit rien */}
              <option value="">{tt("— alle Fahrzeuge —")}</option>
              {fp.fahrzeuge.map((f) => <option key={f.id} value={f.id}>{fahrzeugAuswahlLabel(f)}</option>)}
            </JosanWahl></label>
        </div>

        {form && (
          <div className="kf-item blau rf-fuhrpark-form" style={{ marginBottom: 10 }} data-anker="fuhrpark-ereignis-anlegen">
            <div className="fp-form">
              <label className="lbl">{tt("Fahrzeug")} *
                <JosanWahl className="inp" value={form.fahrzeugId} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  {fp.fahrzeuge.map((f) => <option key={f.id} value={f.id}>{fahrzeugAuswahlLabel(f)}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Ereignistyp")} *
                <JosanWahl className="inp" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value })}>
                  {(bgAn ? [...EREIGNIS_TYPEN, EREIGNIS_TYP_BUSSGELD] : EREIGNIS_TYPEN).map((t) => <option key={t} value={t}>{tt(ereignisTypLabel(t))}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Datum")} *
                <DatumFeld className="inp" value={form.datum || ""} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
              <label className="lbl">{tt("Kosten (€)")}
                <ZahlFeld className="inp" min="0" geld value={form.kosten} onChange={(e) => setForm({ ...form, kosten: e.target.value })} /></label>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")} *
                <textarea className="inp ta" rows={2} value={form.beschreibung} onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} /></label>{bgAn && <BussgeldFormTeil form={form} setForm={setForm} fp={fp} mitarbeiter={mitarbeiter} akteur={akteur} />}
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-ghost sm" disabled={busy} onClick={filePick}>{fzI("📎")}{form.fname ? form.fname : tt("Datei anhängen")}</button>
              {form.typ === "panne" && !form.id && form.fahrzeugId ? <FolgenTor geste="haus" folge={folgeFuer("fz_panne", { fahrzeugId: form.fahrzeugId }, "Speichern")} onTun={(fo) => { if (busy || !clean(form.beschreibung)) return false; speichern(fo); return true; }} /> : null}<button className="btn-prim fp-einst-btn" disabled={busy} onClick={() => speichern()}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" disabled={busy} onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
            <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={onFile} />
          </div>
        )}

        {!list.length && <div className="hint">{tt(leerSatz("Keine Ereignisse.", QUELLE.fuhrpark))}</div>}
        <div className="kf-liste">
          {lf.liste.map((e) => {
            const info = ereignisTypInfo(e.typ);
            // BALAYAGE n°329 — même lecteur aveugle : la liste des Ereignisse
            // range elle aussi le futur et le passé sous le même libellé.
            const zl = ereignisZeitlage(e.datum);
            return (
              <Kurz key={e.id} was={`${tt(ereignisTypLabel(e.typ))} · ${e.kennzeichen}`} wert={e.typ === "panne" && e.panneStatus ? tt(panneStatusInfo(e.panneStatus, e).label) : tagLbl(e.datum)} ton={e.typ === "panne" && e.panneStatus && e.panneStatus !== "erledigt" ? "orange" : ""}><div className={"kf-item " + info.farbe} data-fuhrpark-key={e.id} data-anker="fuhrpark-panne-erledigt" data-id={e.id}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{lot3An() ? fzI(info.ic) : <>{info.ic} </>}{tt(ereignisTypLabel(e.typ))} · {e.kennzeichen}{e.fahrzeugName ? " · " + e.fahrzeugName : ""}</b>
                  {zl && zl.kuenftig &&
                    <span className="kf-chip orange">{fzI("⏳")}{tt("geplant")} · {tt(inTagenWort(zl.tage))}</span>}
                  <span className="grow" />
                  <span className="kf-chip grau">{fzI("📅")}{tagLbl(e.datum)}</span>
                  {e.kosten > 0 && <span className="kf-chip blau">{euro(e.kosten)}</span>}
                  {e.dateiId && <button className="linkbtn no-print" onClick={() => anhangOeffnen(e)}>{fzI("📎")}{tt("Anhang")}</button>}{e.fotoId && <button className="linkbtn no-print" data-anker="fuhrpark-panne-foto" onClick={() => ansicht.oeffnen(e.fotoId, `${tt("Foto der Panne")} · ${e.meldungVon || ""}`)}>{fzI("📷")}{tt("Foto")}</button>}{/* BA-05 terrain (12.11, geste 2) : la photo du MA */}
                  <button className="linkbtn no-print" aria-label={tt("Bearbeiten")} title={tt("Bearbeiten")} onClick={() => setForm({ ...e, kosten: e.kosten })}>{fzI("✎", { allein: true })}</button>
                  <button className="linkbtn no-print" aria-label={tt("Löschen")} title={tt("Löschen")} data-anker="fuhrpark.fuhrpark.ereignis-loeschen" onClick={() => loeschen(e)}>{fz4I("🗑", { allein: true })}</button>
                </div>
                <div className="kf-item-g">{e.beschreibung}</div>{auditFix1208An() && (e.schadenArt || e.zeitpunkt || e.ort || e.spaetGrund) && <SchadenAngabenZeile e={e} />}{bgAn && <BussgeldZeileTeil e={e} fp={fp} toast={toast} akteur={akteur} />}
                {/* Wortlaut 23.07 — cycle PANNE : MA meldet → Manager schätzt die
                    Reparaturkosten → Rechnung an die LEITUNG → erledigt. */}
                {e.typ === "panne" && e.panneStatus && (() => {
                  const ps = panneStatusInfo(e.panneStatus, e); // AUD-D10-305
                  return (<div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                    <span className={"kf-chip " + ps.farbe}>{fzI("🛠")}{tt(ps.label)}</span>
                    {e.meldungVon && <span className="fns">{fzI("👤")}{e.meldungVon}</span>}
                    {e.panneStatus === "gemeldet" && <>
                      {/* 04.09.2026, audit des champs (B, territoire 3) : une
                          largeur de 110 px réinventée, sans étiquette. La
                          maison a `.inp.w-betrag` (R8) et `.lbl`. */}
                      <label className="lbl">{tt("Kosten €")}
                        <ZahlFeld className="inp w-betrag" min="0" geld placeholder={tt("Kosten €")}
                          value={schaetzung[e.id] ?? ""} onChange={(ev) => setSchaetzung({ ...schaetzung, [e.id]: ev.target.value })} />
                      </label>
                      <button className="btn-ghost sm" data-anker="fuhrpark-panne-schaetzen" data-id={e.id} onClick={() => panneSchaetzen(e)}>
                        {fzI("💶")}{tt("Kosten schätzen")}</button></>}
                    {(e.panneStatus === "geschaetzt" || (rfAn && e.panneStatus === "abgelehnt")) && <>{rfAn && <ReparaturFreigabe e={e} drole={drole} akteur={akteur} panneAktion={panneAktion} />}
                      <button className="btn-ghost sm" disabled={busy} onClick={() => rechnungAnhaengen(e)}>{fzI("📎")}{e.rechnungDateiName || tt("Rechnung anhängen")}</button>
                      {e.rechnungDateiId &&
                        <LeseKnopf className="linkbtn no-print" onClick={() => rechnungOeffnen(e)}>{fzI("👁")}{tt("Öffnen")}</LeseKnopf>}
                      <button className="btn-prim fp-einst-btn" data-anker="fuhrpark-panne-leitung" data-id={e.id} onClick={() => panneAktion(e.id, { panneStatus: "an_leitung" })}>
                        {fzI("➡")}{tt("Rechnung an die Leitung senden")}</button></>}
                    {(e.panneStatus === "an_leitung" || (rfAn && e.panneStatus === "freigegeben")) && <>
                      {e.rechnungDateiId &&
                        <LeseKnopf className="linkbtn no-print" onClick={() => rechnungOeffnen(e)}>{fzI("👁")}{tt("Rechnung ansehen")}</LeseKnopf>}
                      {rfAn ? <ReparaturFreigabe e={e} drole={drole} akteur={akteur} panneAktion={panneAktion} /> : <button className="btn-ghost sm" onClick={() => panneAktion(e.id, { panneStatus: "erledigt" })}>{fzI("✓")}{tt("Erledigt")}</button>}</>}   {/* GF-11 (09-H2) : Freigabe der GF, „Erledigt“ erst danach — AUS : comme avant */}
                  </div>);
                })()}
              </div></Kurz>
            );
          })}
        </div>
      </div>
      {ansicht.datei &&
        <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </section>
  );
}

// ============================================================
//  ⑥ Fahrten je Fahrzeug — aus Einsatzplan + Anfragen (Tag/Woche/Monat)
// ============================================================
function FahrtenTab({ kopf = null, fp, mitarbeiter, data, drole = "" }) { useInsertionEffect(() => { fuhrparkZieleStil(); }, []);   /* M3.css-cibles-2 (12.11.2026, wagon W5c) : posée avant la mise en page, une seule fois (patron de gemeinsam/ModulSuche.jsx) */ const kfMaske = kfGeldMaske(drole); const euroKf = kfMaske ? () => BETRAG_VERDECKT : euro;   // P023-D1 / S-FLOTTE-03c : interrupteur AUS « kraftstoff:geld_einsatzleitung_maske » ; AN, un profil sans la vue des montants (règle du Postfach) lit « ••• »
  const [periode, setPeriode] = useState(kopf && kopf.andere ? "woche" : "monat");
  const [anker, setAnker] = useState(() => (kopf && kopf.andere ? kopf.montag : heuteTag())); const [vorher, setVorher] = useState(kopf && kopf.andere ? "monat" : null); useWechsel(kopf ? kopf.key : null, () => { const an = !!(kopf && kopf.andere); if (an && (periode === "monat" || periode === "alle")) { setVorher(periode); setPeriode("woche"); } if (!an && vorher) { setPeriode(vorher); setVorher(null); } setAnker(an ? kopf.montag : heuteTag()); });   // 25.12 : die gewählte Woche ; zurück in der laufenden steht wieder, was vorher gewählt war

  const einsaetze = useMemo(() => {
    if (!data || !data.weeks || !data.weeks.length) return [];
    return allEinsaetze(data)
      .filter((e) => e.auto)
      .map((e) => {
        const d = dayDate(e.monday, e.tag);
        return { id: e.id, name: e.name, auto: true, baustelle: e.baustelle, uhrzeit: e.uhrzeit, datumIso: d ? isoDay(d) : null };
      })
      .filter((e) => e.datumIso);
  }, [data]);

  const lt = useLeitstand({ enabled: true });
  const ankerIso = periode === "alle" ? null : (anker ? new Date(anker).toISOString() : null);
  const proFz = useMemo(() => fahrtenJeFahrzeug({
    fahrzeuge: fp.fahrzeuge, mitarbeiter, einsaetze, anfragen: lt.anfragen, zuordnungen: fp.zuordnungen,
    periode: periode === "alle" ? "monat" : periode, ankerIso,
  }), [fp.fahrzeuge, mitarbeiter, einsaetze, lt.anfragen, fp.zuordnungen, periode, ankerIso]); const lf = useFuhrparkFilter(proFz, fahrtenFelder, fp, mitarbeiter);

  const gesamt = proFz.reduce((s, x) => ({
    anzahl: s.anzahl + x.summe.anzahl, km: s.km + x.summe.km, betrag: s.betrag + x.summe.betrag,
  }), { anzahl: 0, km: 0, betrag: 0 });
  const zeitraumLabel = periode === "alle" ? tt("alle Zeiträume")
    : periodenLabel(periodenKey(ankerIso, periode), periode);

  return (
    <div className="kf-lt rf-fuhrpark rf-fuhrpark-fahrten" data-anker="fzfahrten">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
          <span className="sec-t">{tt("FAHRTEN JE FAHRZEUG")} ({lf.liste.length})</span>
          <span className="grow" />
          <span className="kf-chip grau">{zeitraumLabel}</span>
        </div>
        <div className="sec-b">
          <Erklaerung><div className="hint">{tt("Rekonstruiert aus dem Einsatzplan (Einsätze „mit Auto“ → zugeordnetes Fahrzeug) und den genehmigten Kraftstoff-Anfragen (frei gewähltes Fahrzeug, km & Betrag).")}</div></Erklaerung>
          <div className="seg2 wide no-print" style={{ marginTop: 10 }}>
            {[["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"], ["alle", "Alle"]].map(([k, l]) => (
              <button key={k} className={periode === k ? "on" : ""} onClick={() => { setPeriode(k); setVorher(null); }}>{tt(l)}</button>
            ))}
          </div>
          {/* 04.09.2026, ronde RESPONSIVE : 220 px reinventes — `.datum-feld
              .inp` porte deja sa largeur nommee (12 ch + 44) et passe en
              pleine largeur sous 560 px. */}
          {periode !== "alle" && (
            <div className="kf-lt-form no-print" style={{ marginTop: 8 }}>
              <label className="lbl">{tt("Zeitraum-Anker (Datum)")}
                <DatumFeld className="inp" value={anker} onChange={(e) => setAnker(e.target.value)} /></label>
            </div>
          )}
          <div className="kf-lt-betraege" style={{ marginTop: 10 }}>
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Fahrten")}</span><b>{gesamt.anzahl}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kilometer")}</span><b>{String(Math.round(gesamt.km * 10) / 10).replace(".", ",")} km</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Kraftstoff")}</span><b>{euroKf(gesamt.betrag)}</b></div>
          </div>
        </div>
      </section>
      <ListenFilter lf={lf} label={tt("Fahrzeuge filtern")} platzhalter={tt("Kennzeichen, Modell, Mitarbeiter …")} einheit={["Fahrzeug", "Fahrzeuge"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />
      <div className="fp-fahrten-liste">{lf.liste.map(({ fahrzeug: f, fahrten, summe }) => (
        <Kurz key={f.id} was={`${f.kennzeichen}${f.name ? ` · ${f.name}` : ""}`} wert={fahrtenKurz(fahrten, summe, kfMaske, euroKf)}><section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone(f.typ === "bus" ? "🚐" : "🚗")}</span>
            <span className="sec-t">{f.kennzeichen}{f.name ? " · " + f.name : ""} ({summe.anzahl})</span>
            <span className="grow" />
            {summe.km > 0 && <span className="kf-chip grau">{String(summe.km).replace(".", ",")} km</span>}
            {(summe.betrag > 0 || (kfMaske && fahrten.some((fa) => fa.quelle === "anfrage"))) && <span className="kf-chip blau">{euroKf(summe.betrag)}</span>}
          </div>
          <div className="sec-b">
            {!fahrten.length && <div className="hint">{tt(leerSatz("Keine Fahrten in diesem Zeitraum.", QUELLE.fuhrpark))}</div>}
            {/* 04.09.2026, ronde RESPONSIVE — SIX COLONNES SUR 390 px. Ce
                tableau se LIT (aucun champ, aucun bouton) : sous 620 px il
                devient une liste de cartes par `.tbl-karten`, chaque fait
                sur sa ligne avec son etiquette. */}
            {fahrten.length > 0 && (
              <div className="table-scroll">
                <table className={"tbl" + karten(fahrten.length, 5, true)}>
                  <thead><tr><th>{tt("Datum")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Strecke / Zweck")}</th><th className="r">{tt("km")}</th><th className="r">{tt("Betrag")}</th><th>{tt("Quelle")}</th></tr></thead>
                  <tbody>
                    {fahrten.map((fa) => (
                      <tr key={fa.id} data-anker="fuhrpark-fahrten" data-id={fa.id}>
                        <td data-label={tt("Datum")}>{tagLbl(fa.datumIso)}</td>
                        <td className="b" data-label={tt("Mitarbeiter")}>{fa.name || "—"}</td>
                        <td data-label={tt("Strecke / Zweck")}><span className="fp-fahrt-strecke">
                          <span className="fp-fahrt-route">{fa.von ? `${fa.von} → ${fa.nach || "—"}` : (fa.nach || fa.zweck || "—")}</span>
                          {fa.besonderheit ? <span className="kf-chip orange">{tt("Besondere Fahrt")}</span> : ""}
                        </span></td>
                        <td className="r" data-label={tt("km")}>{fa.km != null ? String(Math.round(fa.km * 10) / 10).replace(".", ",") : "—"}</td>
                        <td className="r" data-label={tt("Betrag")}>{(fa.betrag != null && fa.betrag > 0) || (kfMaske && fa.quelle === "anfrage") ? euroKf(fa.betrag) : "—"}</td>
                        <td data-label={tt("Quelle")}>{fa.quelle === "anfrage" ? <span className="kf-chip gruen">{fzI("⛽")}{tt("Anfrage")}</span> : <span className="kf-chip grau">{fzI("🗓")}{tt("Einsatzplan")}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section></Kurz>
      ))}</div>
    </div>
  );
}

// ============================================================
//  ⑦ Versicherungsverträge
// ============================================================
function versicherungStatusFarbe(s) { const t = String(s == null ? "" : s).trim().toLowerCase(); if (!t || t === "aktiv") return "gruen"; return /(gekündigt|gekuendigt|abgelaufen|beendet|storniert|inaktiv|ruht|ruhend|gesperrt)/.test(t) ? "rot" : "grau"; }   /* AUDIT gros-1 n°22 (clé) : la puce du statut (texte libre) suit le mot */ function VersicherungTab({ fp, toast }) {
  const [form,setForm]=useState(null);
  const vsRef=useFormularSichtbar(!!form);
  const byId=useMemo(()=>new Map(fp.fahrzeuge.map((f)=>[f.id,f])),[fp.fahrzeuge]);
  const rows=useMemo(()=>[...(fp.versicherungen||[])].sort((a,b)=>String(a.kennzeichen||"").localeCompare(String(b.kennzeichen||""))),[fp.versicherungen]); const lf=useFuhrparkFilter(rows,versicherungFelder,fp,null);
  const summe=rows.reduce((s,v)=>s+(Number(v.beitrag)||0)+(Number(v.beitragBisJanuar)||0),0);
  // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que la police n'a pas ete ecrite : un double
  // clic, un F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec
  // la MEME clef, et la porte rend la police deja ecrite. Elle retombe au
  // SUCCES, la ou le formulaire se vide — un contrat suivant (changement
  // d'assureur) est donc un envoi neuf, et reste un second contrat.
  const vsRufRef=useRef(null); const vsSchluessel=form?(form.id||"neu"):null; useEffect(()=>{if(auditFix1208An())vsRufRef.current=null;},[vsSchluessel]);   // AUDIT gros-1 n°11 (clé) : une clef par formulaire ouvert
  const vsRuf=()=>(vsRufRef.current=vsRufRef.current
    ||("r-"+Math.random().toString(36).slice(2,12)+"-"+Date.now().toString(36)));
  const speichern=async()=>{if(!await plausibelBestaetigt(kostenPlausibelFrage(zahl(form.beitrag))||kostenPlausibelFrage(zahl(form.beitragBisJanuar))))return;try{await fp.versicherungSpeichern({...form,beitrag:zahl(form.beitrag),beitragBisJanuar:zahl(form.beitragBisJanuar),clientRequestId:vsRuf()});vsRufRef.current=null;setForm(null);toast&&toast(fz4Toast("✓", tt("Versicherung gespeichert")));}catch(e){toast&&toast(tt(e.message),"err");}};
  // 04.09.2026 (règle 1) — audit A2-15 : `titel` seul pour un CONTRAT qui porte
  // des cotisations. La boîte nomme le véhicule, le numéro et le montant.
  const loeschen=async(v)=>{
    const summeV=(Number(v.beitrag)||0)+(Number(v.beitragBisJanuar)||0);
    const fz=byId.get(v.fahrzeugId);
    // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige depuis le 17.09.
    const fo=folgeFuer("fz_police_weg",{id:v.id,fahrzeugId:v.fahrzeugId},"Löschen"); const a=await frage({folgen:fo,
      titel:tt("Versicherungsvertrag wirklich löschen?"),
      text:`${fz?.kennzeichen||v.kennzeichen||"—"} · ${v.versicherungsnummer||tt("ohne Nummer")}`
        +(summeV>0?" · "+euro(summeV):""),
      details:tt("Der Vertrag und seine Beiträge verschwinden aus der Fuhrpark-Auswertung.")
        +" "+(papierkorbAn()?tt(KORB_SATZ):tt("Dieser Schritt ist unwiderruflich.")),
      gefahr:true,okLabel:tt("Ja, Vertrag löschen"),
      eingabe:{label:tt("Grund (Pflicht)"),pflicht:true},
    });
    if(!a||!a.ok)return;
    // BUGS-947 S135-1 (second site) : un refus MUET laissait le contrat en
    // place sans un mot. La porte se nomme, comme `speichern` juste au-dessus.
    try{await fp.versicherungLoeschen({id:v.id,grund:String(a.text||"").trim()});toast&&toast(wortOderWartet(tt("Versicherung gelöscht"), "state:fuhrpark", tt(WARTET_TEXT)));folgeTun(fo);}
    catch(err){toast&&toast(tt(err&&err.message?err.message:"Versicherung nicht gelöscht"),"err");}};
  return <section className="sec rf-fuhrpark rf-fuhrpark-versicherung" data-anker="fzversicherung">
    <div className="sec-h"><span className="sec-n">{secIkone("🛡️")}</span><span className="sec-t">{tt("FAHRZEUGVERSICHERUNG")} ({rows.length})</span><span className="grow"/>
      {!form&&<button data-anker="fuhrpark-versicherung-neu" className="btn-ghost sm no-print" style={{margin:"0 12px"}} onClick={()=>setForm({fahrzeugId:fp.fahrzeuge[0]?.id||"",kennzeichen:fp.fahrzeuge[0]?.kennzeichen||"",versicherungsnummer:"",von:"",bis:"",beitrag:"",status:"aktiv",beitragBisJanuar:"",statusBisJanuar:""})}>{!lot3An() ? <>＋ {tt("Versicherung")}</> : <>{fzI("＋")}{tt("Versicherung")}</>}</button>}</div>
    <div className="sec-b">
      <Erklaerung><div className="hint">{tt("Versicherungsnummer, Zeitraum und Beiträge je Fahrzeug. Importierte Daten können geprüft, bearbeitet oder gelöscht werden.")}</div></Erklaerung>{rows.length>0&&<ListenFilter lf={lf} label={tt("Versicherungen filtern")} platzhalter={tt("Kennzeichen, Versicherungsnummer …")} einheit={["Versicherung", "Versicherungen"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />}
      <div className="kf-lt-betraege" style={{marginTop:10}}><div className="kf-lt-b frei"><span className="lbl" style={{margin:0}}>{tt("Gesamte Versicherungsbeiträge")}</span><b>{euro(summe)}</b></div></div>
      {form&&<div ref={vsRef} className="kf-item blau rf-fuhrpark-form" style={{margin:"12px 0"}} data-anker="fuhrpark-versicherung-anlegen"><div className="fp-form">
        <label className="lbl">{tt("Fahrzeug")} *<JosanWahl className="inp" value={form.fahrzeugId||""} onChange={(e)=>{const f=byId.get(e.target.value);setForm({...form,fahrzeugId:e.target.value,kennzeichen:f?.kennzeichen||""});}}>{fp.fahrzeuge.map((f)=><option key={f.id} value={f.id}>{fahrzeugAuswahlLabel(f)}</option>)}</JosanWahl></label>
        <label className="lbl">{tt("Versicherungsnummer")} *<input className="inp" value={form.versicherungsnummer||""} onChange={(e)=>setForm({...form,versicherungsnummer:e.target.value})}/></label>
        <label className="lbl">{tt("Von")}<DatumFeld className="inp" value={form.von||""} onChange={(e)=>setForm({...form,von:e.target.value})}/></label>
        <label className="lbl">{tt("Bis")}<DatumFeld className="inp" value={form.bis||""} onChange={(e)=>setForm({...form,bis:e.target.value})}/></label>
        <label className="lbl">{tt("Beitrag (€)")}<ZahlFeld className="inp" data-ziel-feld="beitrag" min="0" geld value={form.beitrag??""} onChange={(e)=>setForm({...form,beitrag:e.target.value})}/></label>
        <label className="lbl">{tt("Beitrag bis Januar (€)")}<ZahlFeld className="inp" min="0" geld value={form.beitragBisJanuar??""} onChange={(e)=>setForm({...form,beitragBisJanuar:e.target.value})}/></label>
        <label className="lbl">{tt("Status")}<input className="inp" value={form.status||""} onChange={(e)=>setForm({...form,status:e.target.value})}/></label>
      </div><div className="kf-lt-akt" style={{marginTop:8}}><button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button><button className="btn-ghost sm" onClick={()=>setForm(null)}>{tt("Abbrechen")}</button></div></div>}
      {!rows.length&&<div className="hint" style={{marginTop:10}}>{tt(leerSatz("Noch keine Versicherungsverträge.", QUELLE.fuhrpark))}</div>}
      {/* 05.09.2026, vague PREMIUM (loi II) — sept colonnes de contrat : sous
          620 px la ligne devient une carte nommee (`data-l`), au bureau rien
          ne change. */}
      <div className={"table-scroll" + karten(lf.liste.length)} style={{marginTop:10}}><table className="tbl"><thead><tr><th>{tt("Fahrzeug")}</th><th>{tt("Versicherungsnummer")}</th><th>{tt("Zeitraum")}</th><th className="r">{tt("Beitrag")}</th><th className="r">{tt("Bis Januar")}</th><th>{tt("Status")}</th><th/></tr></thead><tbody>
        {lf.liste.map((v)=>{const f=byId.get(v.fahrzeugId);return <tr key={v.id} data-fuhrpark-key={v.id}><td className="b" data-l={tt("Fahrzeug")}><LinienIcon name="auto" size={16} className="zeile-ic" /> {f?.kennzeichen||v.kennzeichen||"—"}{f?.name?" · "+f.name:""}</td><td data-l={tt("Versicherungsnummer")}>{v.versicherungsnummer||"—"}</td><td data-l={tt("Zeitraum")}>{v.von?tagLbl(v.von):"—"} → {v.bis?tagLbl(v.bis):"—"}</td><td className="r b" data-l={tt("Beitrag")}>{euro(v.beitrag||0)}</td><td className="r" data-l={tt("Bis Januar")}>{euro(v.beitragBisJanuar||0)}</td><td data-l={tt("Status")}><span className={"kf-chip "+(auditFix1208An()?versicherungStatusFarbe(v.status):"gruen")}>{tt(v.status||"aktiv")}</span></td><td className="no-print" data-l={tt("Aktionen")}><button aria-label={tt("Bearbeiten")} className="linkbtn" onClick={()=>setForm({...v})}>{fzI("✎", { allein: true })}</button> <button aria-label={tt("Löschen")} className="linkbtn del" data-anker="fuhrpark-versicherung-loeschen" data-id={v.id} onClick={()=>loeschen(v)}>{fz4I("🗑", { allein: true })}</button></td></tr>;})}
      </tbody></table></div>
    </div>
  </section>;
}

// ============================================================
//  ⑧ Kfz-Kosten (Steuer / Versicherung / Leasing / Reparatur)
// ============================================================
function KfzKostenTab({ kopf = null, fp, toast }) {
  const [form, setForm] = useState(null);
  const kkRef = useFormularSichtbar(!!form);
  const summe = kfzKostenSumme(fp.kfzKosten);
  const nachArt = useMemo(() => kfzKostenNachArt(fp.kfzKosten), [fp.kfzKosten]);
  const rows = useMemo(() => kfzKostenAngereichert(fp.kfzKosten, fp.fahrzeuge), [fp.kfzKosten, fp.fahrzeuge]); const wf = useWochenFilter(kopf), rowsW = wf.nur(rows, (p) => p.datum); const lf = useFuhrparkFilter(rowsW, kostenFelder, fp, null);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend la ligne deja ecrite. Apres un succes elle retombe,
  // et le prochain formulaire est une piece neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));

  const speichern = async () => { if (!await plausibelBestaetigt(kostenPlausibelFrage(zahl(form.betrag)))) return;
    try {
      await fp.kfzKostenSpeichern({ ...form, betrag: zahl(form.betrag), clientRequestId: ruf() });
      toast && toast(fz4Toast("✓", tt("Kfz-Kosten gespeichert")));
      rufRef.current = null;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 04.09.2026 (règle 1) — audit A2-16 : une position de COÛT s'effaçait sur un
  // titre seul. Le montant part avec elle de toutes les additions du parc.
  const kkSchluessel = form ? (form.id || "neu") : null; useEffect(() => { if (auditFix1208An()) rufRef.current = null; }, [kkSchluessel]); const loeschen = async (p) => {   // AUDIT gros-1 n°11 (clé) : une clef par formulaire ouvert
    const fz = (fp.fahrzeuge || []).find((x) => x.id === p.fahrzeugId) || null;
    // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige depuis le 17.09.
    const a = await frage({
      titel: tt("Kostenposition wirklich entfernen?"),
      text: `${tt(kfzKostenArtLabel(p.art))} · ${fz ? fz.kennzeichen : (p.kennzeichen || "—")}`
        + ` · ${euro(Number(p.betrag) || 0)}` + (p.datum ? " · " + tagLbl(p.datum) : ""),
      details: tt("Der Betrag zählt danach in keiner Kfz-Kosten-Summe mehr mit.")
        + " " + (papierkorbAn() ? tt(KORB_SATZ) : tt("Dieser Schritt ist unwiderruflich.")),
      gefahr: true, okLabel: tt("Ja, Kostenposition entfernen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    // BUGS-947 S135-1 (troisieme site) : meme trou — la ligne de cout restait
    // et l ecran se taisait.
    try {
      await fp.kfzKostenLoeschen({ id: p.id, grund: String(a.text || "").trim() });
      toast && toast(wortOderWartet(tt("Kostenposition entfernt"), "state:fuhrpark", tt(WARTET_TEXT)));
    } catch (err) { toast && toast(tt(err && err.message ? err.message : "Kostenposition nicht entfernt"), "err"); }
  };

  return (
    <section className="sec rf-fuhrpark rf-fuhrpark-kosten" data-anker="fzkosten">
      <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
        <span className="sec-t">{tt("KFZ-KOSTEN")} ({fp.kfzKosten.length})</span>
        <span className="grow" />
        {/* La fiche pose les deux cas à égalité, « soit un véhicule précis,
            soit Flotte générale » : ouvrir sur la PREMIÈRE voiture du parc
            imputait en silence une dépense de flotte à une plaque qui n'avait
            rien demandé, et ce montant remonte tel quel au Statistiker et à la
            Verwaltung. Le vide d'abord, comme la boîte Fahrzeug anfragen. */}
        {!form && <button data-anker="fuhrpark-kfzkosten-neu" className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setForm({ art: "kfz_steuer", fahrzeugId: kostenFuerNehmen(), bezeichnung: "", betrag: "", datum: heuteTag() })}>{!lot3An() ? <>＋ {tt("Kfz-Kosten")}</> : <>{fzI("＋")}{tt("Kfz-Kosten")}</>}</button>}
      </div>
      <div className="sec-b">
        <Erklaerung><div className="hint">{tt("Kfz-Steuer, Versicherung, Leasing und Reparaturen — fließen in die Statistik (Statistiker) und sind für die Verwaltung sichtbar.")}</div></Erklaerung>

        <div className="kf-lt-betraege" style={{ marginTop: 10 }}>
          <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Gesamt")}</span><b>{euro(summe)}</b></div>
          {KFZ_KOSTEN_ART.filter((a) => nachArt[a]).map((a) => (
            <div key={a} className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt(kfzKostenArtLabel(a))}</span><b>{euro(nachArt[a])}</b></div>
          ))}
        </div>

        {form && (
          <div ref={kkRef} className="kf-item blau rf-fuhrpark-form" style={{ margin: "12px 0" }} data-anker="fuhrpark-kfzkosten-erfassen">
            <div className="fp-form">
              <label className="lbl">{tt("Kostenart")} *
                <JosanWahl className="inp" value={form.art} onChange={(e) => setForm({ ...form, art: e.target.value })}>
                  {KFZ_KOSTEN_ART.map((a) => <option key={a} value={a}>{tt(kfzKostenArtLabel(a))}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Fahrzeug")}
                <JosanWahl className="inp" value={form.fahrzeugId || ""} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value, ...(auditFix1208An() && e.target.value !== (form.fahrzeugId || "") ? { ereignisId: null } : {}) })}>{/* AUDIT gros-1 n°1 (clé) : l'Ereignis d'un autre véhicule ne suit pas le changement */}
                  <option value="">{tt("— kein Fahrzeug (Flotte) —")}</option>
                  {fp.fahrzeuge.map((f) => <option key={f.id} value={f.id}>{fahrzeugAuswahlLabel(f)}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Bezeichnung")}
                <input className="inp" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} /></label>{/* AUD-D10-308 (04.11.2026) : la Reparatur d'une panne se RELIE à son Ereignis — sinon le même coût comptait deux fois (Ereignisse 5 260 € + Kfz-Kosten 5 503,40 €) */}{fp.ereignisse.some((e) => e.fahrzeugId === form.fahrzeugId && (+e.kosten || 0) > 0) && <label className="lbl">{tt("Gehört zu Ereignis (Panne/Unfall)")}<JosanWahl className="inp" value={form.ereignisId || ""} onChange={(e) => { const ev = fp.ereignisse.find((x) => x.id === e.target.value); setForm({ ...form, ereignisId: e.target.value || null, ...(ev && !clean(form.betrag) ? { betrag: String(ev.kosten) } : {}) }); }}><option value="">{tt("— keinem Ereignis zugeordnet —")}</option>{fp.ereignisse.filter((e) => e.fahrzeugId === form.fahrzeugId && (+e.kosten || 0) > 0).map((e) => <option key={e.id} value={e.id}>{tagLbl(e.datum)} · {tt(ereignisTypLabel(e.typ))} · {euro(e.kosten)}</option>)}</JosanWahl><span className="fns">{tt("Zugeordnet: der Betrag zählt nur hier, nicht zusätzlich beim Ereignis.")}</span></label>}
              <label className="lbl">{tt("Betrag (€)")} *
                <ZahlFeld className="inp" data-ziel-feld="betrag" min="0" geld value={form.betrag} onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
              <label className="lbl">{tt("Datum")}
                <DatumFeld className="inp" value={form.datum || ""} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}

        {!rows.length && <div className="hint" style={{ marginTop: 10 }}>{tt(leerSatz("Noch keine Kfz-Kosten.", QUELLE.fuhrpark))}</div>}<KopfWocheZeile filter={wf} n={rowsW.length} von={rows.length} Knopf={LeseKnopf} />{rows.length > 0 && <ListenFilter lf={lf} label={tt("Kosten filtern")} platzhalter={tt("Kennzeichen, Kostenart, Bezeichnung …")} einheit={["Position", "Positionen"]} Eingabe={LeseFeld} Knopf={LeseKnopf} />}
        {/* 05.09.2026, vague PREMIUM (loi II) — la colonne qu on vient lire
            ici est le MONTANT, et c etait la derniere du glissement. Sous
            620 px chaque position devient une carte nommee. */}
        <div className={"table-scroll" + karten(lf.liste.length)} style={{ marginTop: 10 }}>
          <table className="tbl">
            <thead><tr><th>{tt("Kostenart")}</th><th>{tt("Fahrzeug")}</th><th>{tt("Bezeichnung")}</th><th>{tt("Datum")}</th><th className="r">{tt("Betrag")}</th><th /></tr></thead>
            <tbody>
              {lf.liste.map((p) => (
                <tr key={p.id} data-fuhrpark-key={p.id}>
                  <td className="b" data-l={tt("Kostenart")}>{tt(kfzKostenArtLabel(p.art))}</td>
                  <td data-l={tt("Fahrzeug")}>{p.fahrzeugId ? fzT("🚗", p.kennzeichen + (p.fahrzeugName ? " · " + p.fahrzeugName : "")) : tt("Flotte")}</td>
                  <td data-l={tt("Bezeichnung")}>{p.bezeichnung || "—"}</td>
                  <td data-l={tt("Datum")}>{tagLbl(p.datum)}</td>
                  <td className="r b" data-l={tt("Betrag")}>{euro(p.betrag)}</td>
                  <td className="no-print" data-l={tt("Aktionen")}><button className="linkbtn" aria-label={tt("Bearbeiten")} title={tt("Bearbeiten")} onClick={() => setForm({ ...p, betrag: p.betrag })}>{fz4I("✎", { allein: true })}</button> <button className="linkbtn" aria-label={tt("Löschen")} title={tt("Löschen")} data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen" data-testid="fuhrpark-kfzkosten-loeschen" data-id={p.id} onClick={() => loeschen(p)}>{fz4I("🗑", { allein: true })}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const mitRecht = (a, recht) =>
  (a && typeof a === "object") ? { ...a, ...recht } : { id: a, ...recht };

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
export default function FuhrparkBereich(p) { return p.view === "fzteam" ? <TeamFahrzeugeAnsicht data={p.data} account={p.account}/> : p.wochenWahl ? <>{MIT_WOCHE.has(p.view) ? <div className="wo-wahl no-print" data-anker="fuhrpark.woche">{p.wochenWahl}</div> : null}{FuhrparkBereichInnen(p)}</> : FuhrparkBereichInnen(p); } function FuhrparkBereichInnen({ view, mitarbeiter, data, toast, drole = "", week = null }) { const kw = kopfWocheVon(week);   // fzteam : aiguillage AVANT tout hook ; dans App, l'instance fzteam et celle des autres vues sont deux places distinctes → nombre de hooks stable par instance ; hors fzteam : même arbre qu'avant
  // Surcharge des droits d'écriture décidée par la direction (Wortlaut).
  const schreibRechte = (data && data.stammdaten && data.stammdaten.schreibrechte) || null;
  const fpRoh = useFuhrpark();
  // ============================================================
  //  05.09.2026 · S45 — LE DROIT VOYAGE JUSQU'À LA PORTE, PAS SEULEMENT
  //  JUSQU'AU BOUTON. Le `<fieldset disabled>` plus bas cache les commandes ;
  //  il ne remplace pas un magasin qui refuse (n°403 : « la porte écran n'est
  //  pas la porte réseau »). Les SEPT portes d'écriture du dépôt demandent
  //  désormais le droit (`repository.js#fuhrparkRechtFehler`) ; elles ne
  //  peuvent refuser que ce qu'elles REÇOIVENT — d'où cette injection, en un
  //  seul endroit plutôt qu'à trente sites d'appel.
  //  Le rôle vient de la session VIVANTE, et la surcharge du tableau
  //  SCHREIBRECHTE des Stammdaten voyage avec : le retrait mord sans
  //  reconnexion, ce que la cellule « Rollen & droits » de S45 exige mot pour
  //  mot. Même geste que `useLeitstand` du module Kraftstoff après S71.
  // ============================================================
  const fp = useMemo(() => {
    const recht = { rolle: drole, schreibRechte };
    return {
      ...fpRoh,
      speichern: (f) => fpRoh.speichern({ ...f, ...recht }),
      zuordnen: (a) => fpRoh.zuordnen({ ...a, ...recht }),
      zuordnenPeriode: (a) => fpRoh.zuordnenPeriode({ ...a, ...recht }),
      fuehrerscheinSetzen: (a) => fpRoh.fuehrerscheinSetzen({ ...a, ...recht }),
      // 05.09 au soir (S45, KONF2) : les deux gestes qui DÉFONT la Zuordnung —
      // ✎ déplacer les bornes, 🗑 effacer la période — partaient sans droit
      // alors que celui qui la CRÉE en demandait un. Le ✎ et le 🗑 sont douze
      // lignes sous le select, dans la MÊME carte (ZuordnungKarte) : l'écran
      // les cachait, le réseau les laissait passer.
      periodeBearbeiten: (a) => fpRoh.periodeBearbeiten({ ...a, ...recht }),
      periodeLoeschen: (a) => fpRoh.periodeLoeschen({ ...a, ...recht }),
      // 06.09 · S45, SECONDE CONFIRMATION KONF2 — LA PLUS GRANDE DES PORTES DU
      // RETOUR. Effacer UNE période demandait le droit depuis hier soir ;
      // effacer LA VOITURE — et avec elle TOUTES ses périodes, ses événements,
      // ses coûts, ses assurances, ses documents et ses procès-verbaux — n'en
      // demandait toujours aucun. Le bouton Löschen de la FahrzeugKarte est le
      // geste le plus destructeur de cet écran, et c'était le seul qui partait
      // nu. La forme courte `loeschen(id)` du hook reste intacte : on
      // n'enveloppe que l'objet, jamais la chaîne.
      loeschen: (a) => fpRoh.loeschen(a && typeof a === "object" ? { ...a, ...recht } : a),
      // 06.09 · K035 — LE FIELDSET RESTAIT LA SEULE SERRURE DE CES DIX-LÀ.
      // Sept portes recevaient le droit ; ces dix partaient nues sous
      // le même `<fieldset disabled>` (plus bas, l.2003-2012), qui couvre TOUT
      // l'écran dès que le rôle n'écrit pas — le cas du Kraftstoff-Manager,
      // qui voit le parc entier et n'y écrit rien. Or derrière ce fieldset il
      // y a le TÜV dont dépend la décision 11, les l/100 km qui multiplient
      // tous les décomptes de carburant, le ledger qui remonte au Statistiker,
      // les polices d'assurance et les pièces du Fahrzeugpostfach. Même geste
      // qu'au-dessus, même endroit unique : l'écran injecte, la porte refuse.
      // Les quatre 🗑 gardent leur appel court `X(id)` côté cartes — c'est ici
      // que l'id devient { id, rolle, schreibRechte }, jamais au site d'appel.
      einstellungenSpeichern: (a) => fpRoh.einstellungenSpeichern({ ...a, ...recht }),
      ereignisSpeichern: (a) => fpRoh.ereignisSpeichern({ ...a, ...recht }),
      ereignisLoeschen: (a) => fpRoh.ereignisLoeschen(mitRecht(a, recht)), abzugVorschlagen: (a) => fpRoh.abzugVorschlagen({ ...a, ...recht }), abzugZurueckziehen: (a) => fpRoh.abzugZurueckziehen({ ...a, ...recht }),   // T07
      kfzKostenSpeichern: (a) => fpRoh.kfzKostenSpeichern({ ...a, ...recht }),
      kfzKostenLoeschen: (a) => fpRoh.kfzKostenLoeschen(mitRecht(a, recht)),
      versicherungSpeichern: (a) => fpRoh.versicherungSpeichern({ ...a, ...recht }),
      versicherungLoeschen: (a) => fpRoh.versicherungLoeschen(mitRecht(a, recht)),
      fahrzeugDokumentAnlegen: (a) => fpRoh.fahrzeugDokumentAnlegen({ ...a, ...recht }),
      fahrzeugDokumentLoeschen: (a) => fpRoh.fahrzeugDokumentLoeschen(mitRecht(a, recht)), wiederherstellen: (a) => fpRoh.wiederherstellen({ ...a, ...recht }),
      fahrzeugAnfrageErledigen: (a) => fpRoh.fahrzeugAnfrageErledigen({ ...a, ...recht }),
      // BUGS-947 S138-2 (16.10.2026) — ET LA ONZIEME. La porte
      // `panneStatusSetzen` demande le droit en parametre depuis le paquet
      // `1c5d23f60` — elle etait la seule porte d argent de ce depot sans
      // serrure de parametre, ses trois voisines en ont une. Mais elle
      // n entrait PAS dans cette injection : le dépôt lisait
      // `patch?.rolle`, l ecran ne le posait jamais, et
      // `fuhrparkRechtFehler(null, …)` rend `null` — donc la serrure ne
      // fermait rien depuis l ecran. C est exactement le trou que ce bloc
      // existe pour boucher (« l'écran injecte, la porte refuse »), et ce
      // n est pas un geste du Mitarbeiter : chiffrer une reparation et
      // envoyer la facture a la Leitung, c est le Fuhrpark-Manager.
      panneStatusSetzen: (a) => fpRoh.panneStatusSetzen({ ...a, ...recht }),   protokollAnlegen: (a) => fpRoh.protokollAnlegen({ schreibRechte, ...a }),   // 03.11.2026 : le PV fait suivre la Zuordnung par la porte `zuordnen` — la surcharge SCHREIBRECHTE voyage avec (même droit que le select « sofort ») ; le rôle reste celui de la feuille (le flux QR n'en a pas)
      // `fahrzeugAnfrageStellen` et `panneMelden` restent SANS droit : ce sont
      // les deux gestes du Mitarbeiter, et il n'a aucun droit d'écriture ici.
    };
  }, [fpRoh, drole, schreibRechte]);
  const ma = mitarbeiter || [];
  // 05.09.2026, vague PREMIUM — squelette plutot qu une phrase seule au
  // milieu du blanc : l ecran garde sa forme pendant que le parc arrive.
  if (fp.laedt) return (
    <div className="kf-laden" role="status">
      <span className="kf-laden-t">{tt("Wird geladen …")}</span>
      <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
    </div>
  ); if (fp.fehler) return <LeseFehlerHinweis fehler onErneut={fp.erneut} className="hint" text={tt("Der Fuhrpark konnte nicht geladen werden — die Liste ist also nicht unbedingt leer.")} />; // W1-j (09-M3): Lesefehler ist kein leerer Fuhrpark

  // Wortlaut 24.07 (23) : le Kraftstoff-Manager voit TOUT le Fuhrpark mais
  // n'y écrit RIEN. Le serveur l'impose déjà (pas de permission
  // fuhrpark.write) ; ici on neutralise les commandes plutôt que de laisser
  // l'utilisateur cliquer sur des boutons qui échoueraient.
  //   <fieldset disabled> désactive TOUS les contrôles descendants — aucun
  //   bouton d'écriture ne peut être oublié, y compris ceux ajoutés plus tard.
  const nurLesen = !darfFuhrparkSchreiben(drole, schreibRechte);
  // Wortlaut 24.07 : toute Zuordnung porte le NOM de qui l'a faite + la DATE.
  // 01.10.2026 — QUI AGIT A UN NOM. Ce module passait un libellé de rôle pour
  // une personne dans chaque écriture ; la personne de la session d'abord, le
  // rôle en dernier recours (patron de la maison, App.jsx l.2530).
  const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("Fuhrpark");
  // ============================================================
  //  14.10.2026, ANC3 — LA RACINE D'UN ÉCRAN PORTE LE NOM DE L'ÉCRAN (décision
  //  ④ du 14.10, forme K16), comme `BilanzSchirm.jsx:39`. Six des onze écrans du
  //  Fuhrpark ont une racine à eux où le poser (`fzliste`, `fzwartung`,
  //  `fzereignis`, `fzfahrten`, `fzkosten`, `fzversicherung`). Les CINQ autres
  //  n'en ont pas :
  //    · `fzzuord`, `fzprotokoll`, `fzpostfach`, `fzadac` rendent un FRAGMENT
  //      (`<>`), qui n'est pas un élément du document ;
  //    · `fzfuehrerschein` rend `FuehrerscheinPanel`, que `ZuordnungTab` rend
  //      AUSSI — l'ancre y serait en double dès qu'on est sur `fzzuord`, et une
  //      ancre nomme UN élément (banc n°467 ④).
  //  Elles se posent donc ICI, au dispatch, le seul endroit qui sait quel écran
  //  est à l'écran. L'enveloppe porte `.jt-tor`, la classe `display:contents` de
  //  la maison (`styles.js:20207`), déjà employée avec une ancre à
  //  `App.jsx:6174` : aucune boîte produite, aucun pixel déplacé, et aucun style
  //  en ligne — la maison nomme ses graphies en CSS, pas dans le JSX.
  // ============================================================
  const inhalt = <><FuhrparkZwillingPanel view={view} fp={fp} data={data} mitarbeiter={ma} akteur={akteur} toast={toast} nurLesen={nurLesen} />{(() => {   /* Z1 F5b (13.12) : le Zwilling en tête de chaque écran du Fuhrpark, clé zwilling:modul_verhalten_1213 (AUS : rien) */
    switch (view) {
    case "fzzuord":    return <div className="jt-tor rf-fuhrpark rf-fuhrpark-zuord" data-anker="fzzuord"><FahrzeugBedarf fp={fp} data={data} kopf={kw} mitarbeiter={ma} akteur={akteur} toast={toast} nurLesen={nurLesen} drole={drole} /><ZuordnungTab kopf={kw} fp={fp} mitarbeiter={ma} toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRechte} /></div>;
    // Wortlaut 23.07 (9) : le paquet Fuhrpark en MENUS PRINCIPAUX.
    case "fzprotokoll": return <div className="jt-tor rf-fuhrpark rf-fuhrpark-protokoll" data-anker="fzprotokoll"><ProtokollTab kopf={kw} fp={fp} data={data} mitarbeiter={ma} toast={toast} drole={drole} schreibRechte={schreibRechte} akteur={akteur} /></div>;
    case "fzpostfach":  return <div className="jt-tor" data-anker="fzpostfach"><PostfachTab fp={fp} toast={toast} drole={drole} akteur={akteur} /></div>;
    case "fzfuehrerschein": return <div className="jt-tor rf-fuhrpark rf-fuhrpark-fuehrerschein" data-anker="fzfuehrerschein"><FuehrerscheinPanel fp={fp} mitarbeiter={ma} toast={toast} drole={drole} /></div>;
    case "fzadac":     return <div className="jt-tor rf-fuhrpark rf-fuhrpark-adac" data-anker="fzadac"><AdacTab fp={fp} toast={toast} drole={drole} akteur={akteur} /></div>;
    case "fzwartung":  return <WartungTab fp={fp} toast={toast} nurLesen={nurLesen} />;
    case "fzereignis": return <EreignisseTab kopf={kw} fp={fp} toast={toast} mitarbeiter={ma} akteur={akteur} drole={drole} />;
    case "fzbedarf":   return <FahrzeugBedarf fp={fp} data={data} kopf={kw} mitarbeiter={ma} akteur={akteur} toast={toast} nurLesen={nurLesen} drole={drole} />; case "fzfahrten":  return <FahrtenTab fp={fp} mitarbeiter={ma} data={data} drole={drole} kopf={kw} />;
    case "fzversicherung": return <VersicherungTab fp={fp} toast={toast} />;
    case "fzkosten":   return <KfzKostenTab kopf={kw} fp={fp} toast={toast} />;
    case "fzliste":
    default:           return <FahrzeuglisteTab fp={fp} mitarbeiter={ma} toast={toast} akteur={akteur} preisEurL={+((data && data.stammdaten && data.stammdaten.preis) || 0) || null} />;
    }
  })()}<Papierkorb1224 view={view} fp={fp} akteur={akteur} toast={toast} nurLesen={nurLesen} /></>;

  const kopf = <FuhrparkSuche fp={fp} mitarbeiter={ma} view={view} dokArtLabel={dokArtLabel} />; if (!nurLesen || view === "fzfahrten") return <>{kopf}{inhalt}</>;   // audit 10.11 (écrans M3) : « Fahrten je Fahrzeug » n'écrit rien — ses filtres (période, date, recherche) restent vivants
  return (
    <div>{kopf}
      <div className="hint" style={{ marginBottom: 8 }}>
        {fzI("👁")}{tt("Nur-Lese-Zugriff: Du siehst den kompletten Fuhrpark, kannst aber nichts ändern.")} {werSchreibt("fuhrpark", schreibRechte)}
      </div>
      <NurLesenKontext.Provider value={true}><fieldset disabled title={tt("Nur-Lese-Zugriff: Ändern ist für dein Profil gesperrt")} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {inhalt}
      </fieldset></NurLesenKontext.Provider>
    </div>
  );
}

// AUDIT 09-H1 — en fin de fichier : les lignes au-dessus sont citées par numéro
// (LAUF-4/drehbuch), rien ne se décale.
// AUDIT 09-H1 (30.10.2026) — LE MÊME ÉCHAPPEMENT POUR UNE SAISIE QUI N'ÉCRIT
// RIEN (filtre, calcul). Sous le garde, un `<input>` est gris quoi qu'on fasse
// (`readOnly` n'y change rien, et le garde ne se perce pas d'un portail —
// banc R33). Hors lecture seule, c'est l'`<input>` de toujours ; en lecture
// seule, une zone `role="textbox"` éditable qui n'est pas un contrôle de
// formulaire. `onChange` reçoit `{ target: { value } }`, comme d'un input.
const MIT_WOCHE = new Set(["fzzuord", "fzprotokoll", "fzereignis", "fzfahrten", "fzkosten"]); const NurLesenKontext = createContext(false);
function LeseFeld({ value, onChange, className = "", style, placeholder, inputMode, ...rest }) {
  const nurLesen = useContext(NurLesenKontext);
  const ref = useRef(null);
  useEffect(() => {
    // Le texte ne se réécrit que s'il diffère : sinon le curseur sauterait.
    if (nurLesen && ref.current && ref.current.textContent !== String(value ?? ""))
      ref.current.textContent = String(value ?? "");
  }, [nurLesen, value]);
  // L'étiquette est celle de l'APPELANT (« Personen », « Strecke (km) » dans
  // leur <label>, la loupe par son placeholder) : ce composant n'en invente pas.
  if (!nurLesen)
    return createElement("input", { className, style, placeholder, inputMode, value, onChange, ...rest });
  return (
    <span ref={ref} className={className} role="textbox" tabIndex={0} contentEditable
      suppressContentEditableWarning aria-placeholder={placeholder} inputMode={inputMode}
      style={{ display: "inline-block", ...style }}
      onInput={(e) => onChange && onChange({ target: { value: e.currentTarget.textContent || "" } })} />
  );
} /* A4 23.12 : la voiture attribuée pour une période en cours se dit à côté du conducteur permanent. */ function Befristet({ f, zuordnungen }) { const z = befristetZugeordnet(zuordnungen, f, heuteIso()); return z ? <span data-anker="fp.befristet">{`\u00a0· ${tt("bis")} ${tagLbl(z.bis)}: ${z.name || tt("eine Person")}`}</span> : null; } /* ressourcen:platz_1223 : ce que la ligne fermée d'une voiture dit, le plus grave d'abord ; les mots des cartes. */ function fzZeile(f, fp, mitarbeiter) { const sperre = fahrzeugNutzungssperre(f), tuev = tuevInfo(f.tuevBis), weg = rueckholungOffen(fp, f.id), st = statusInfo(f.status), ma = (mitarbeiter || []).find((m) => m.id === f.mitarbeiterId), wer = f.mitarbeiterId ? (ma && ma.name) || tt("nicht mehr vorhanden") : weg ? `${tt("noch nicht zurück")}: ${weg.mitarbeiterName || ""}` : (() => { const z = befristetZugeordnet(fp.zuordnungen, f, heuteIso()); return z ? `${tt("bis")} ${tagLbl(z.bis)}: ${z.name || tt("eine Person")}` : tt("frei"); })(); const abgelaufen = tuev && tuev.stufe === "abgelaufen", ton = sperre || abgelaufen || weg ? "rot" : st.farbe !== "gruen" || (tuev && tuev.farbe !== "gruen") ? "orange" : ""; return { was: `${f.kennzeichen} · ${wer}`, wert: abgelaufen ? tt("TÜV abgelaufen") : st.farbe !== "gruen" ? tt(st.label) : ton === "orange" ? `TÜV ${tagLbl(f.tuevBis)}` : "", ton }; } function fahrtenKurz(fahrten, s, maske, eur) { const geld = s.betrag > 0 || (maske && fahrten.some((x) => x.quelle === "anfrage")); return !fahrten.length ? tt("keine Fahrt") : [`${s.anzahl} ${tt(s.anzahl === 1 ? "Fahrt" : "Fahrten")}`, s.km > 0 ? `${String(s.km).replace(".", ",")} km` : "", geld ? eur(s.betrag) : ""].filter(Boolean).join(" · "); } function fsKurz(fp, mitarbeiter) { const b = fuehrerscheinBestand(fp.fuehrerscheine, mitarbeiter); return `${b.erfasst} ${tt("von")} ${b.gesamt} ${tt("erfasst")}`; }
