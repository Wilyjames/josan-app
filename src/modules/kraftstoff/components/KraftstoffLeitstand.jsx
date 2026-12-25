// ============================================================
//  KraftstoffLeitstand — écran du GESTIONNAIRE Kraftstoff (P3
//  étape 3, PLAN-V2 §4.3 profil Kraftstoff) : quatre volets —
//  ① Anfragen (Freigabe vorschlag→freigegeben, notiz/grund Pflicht)
//  ② Transaktionen & Belege (relance, Prüfung OCR, saldi, chat)
//  ③ Zuordnung (Tankbelege → Baustelle : manuel/auto/pauschal — Wortlaut 18.07)
//  ④ Bericht (Baustellen vs Besonderheiten, Tag/Woche/Monat/Jahr).
//  S'affiche EN PLUS du tableau Kraftstoff v1 (state:fuelwk intact).
//  Le volet Zuordnung n'apparaît que si le legacy fournit kaesten + actions
//  (câblées au repository partagé state:tankbelegzuordnung).
// ============================================================
import { useMemo, useState } from "react"; import { useKsAuswertung, ksAuswertungBand } from "../ksAuswertung.js"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { kraftstoffSuchQuellen } from "../sucheQuellen.js";   /* SUCHE-MODULE L3 */ import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx"; import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js"; import { KF_BEREICHE as KF_BEREICHE_BASIS, KF_REITER_LABEL as KF_REITER_LABEL_BASIS } from "../kfBereiche.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx"; import { enteteModellAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   // n°1055 · ui:entete_modell_1123
import KraftstoffZwillingPanel from "../../zwillingRegler/verhalten/KraftstoffZwilling.jsx"; /* Z1 F5b (13.12) : zwilling:modul_verhalten_1213, profil principal « kraftstoff » seul */ import { lexofficeTabAn, KF_BEREICHE_1212, KF_REITER_LABEL_1212 } from "../lexofficeTab1212.js"; import LeitstandLexoffice from "./LeitstandLexoffice.jsx"; import { useLexofficeTabZahl } from "../lexofficeTabKarte.js";   // M3 12.12 kraftstoff:lexoffice_tab_1212 (AUS : les tables d'hier, rien de monté)
import { useQuery } from "@tanstack/react-query"; import { reiterEmoji } from "../../../lib/ohneEmoji1222.js";
import { tt } from "../../../i18n.js"; import { euro as euroText } from "../../../lib/format.js";   // Q13c (04.11.2026)
import { sGet } from "../../../lib/storage.js";
import { DURCH_KEY, DURCH_QK } from "../../durchfuehrung/logic.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; const DURCH_UNGELESEN = "Durchführung nicht gelesen — Rückzahlungsfälle unvollständig"; import { keinFalscherNullAn } from "../../../lib/keinFalscherNull.js"; import NichtGelesenZustand from "../../../components/NichtGelesenZustand.jsx";   // N4 (13.12) : sGet ne jette pas — la Durchführung non lue se lit au Lesefehler-Stand
import { useLeitstand, useFahrzeuge, VERBRAUCH_REGELN_QK } from "../hooks.js";
import { kopfWocheVon, useWochenFilter, useWechsel } from "../kopfWoche1225.js"; import KraftstoffPostfach from "./KraftstoffPostfach.jsx";   // BA-05 E-01 : Wortlaut 523 ③
import BaustellenAdressenPanel from "../../stammdaten/BaustellenAdressenPanel.jsx";   // BA-05 E-03 : Wortlaut 29, le panneau central de la maison
import LeitstandAnfragen from "./LeitstandAnfragen.jsx";
import LeitstandBelege from "./LeitstandBelege.jsx";
import LeitstandRueckzahlungen from "./LeitstandRueckzahlungen.jsx";
import LeitstandBericht from "./LeitstandBericht.jsx";
import LeitstandZuordnung from "./LeitstandZuordnung.jsx"; import LeitstandDoppelbelege from "./LeitstandDoppelbelege.jsx";
// ORDRE DE L'INHABER (30.10.2026) : « pareil pour le Kraftstoff.. ça doit
// être bien visible avec un excellent système de navigation ». La file se
// regarde chantier par chantier, véhicule par véhicule, homme par homme.
import KraftstoffNavigationsListe from "./KraftstoffNavigationsListe.jsx";
import { kraftstoffNavigation, kraftstoffZeilen } from "../navigation.js";
// La tête commune des quatre modules (K1-NAVI) porte l'état : recherche,
// filtres, regroupement, KW — gardés par module sur cet appareil.
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js"; import KraftstoffAusgabeRueckgabe from "./KraftstoffAusgabeRueckgabe.jsx"; import KraftstoffMaEingang from "./KraftstoffMaEingang.jsx"; import { kraftstoffAusgabeRueckgabe, kraftstoffArWorte, KRAFTSTOFF_AR_STAND, kraftstoffMaEingangTitel as maEingangTitel } from "../ausgabeRueckgabe.js"; // K1-AUSGABE-RUECKGABE (31.10.2026)
// Clauses 416 et 419 : la semaine estimee, ce qui s en defalque, et l alerte.
import VerbrauchWoche, { VerbrauchAlarm } from "./VerbrauchWoche.jsx"; import Wochenprognose from "./Wochenprognose.jsx"; // HOTFIX-FLOTTE K-PROGNOSE : collé, aucune ligne ne bouge
import { leitstandKopfSatz } from "../leitstandKopf.js"; import KraftstoffDossier from "./KraftstoffDossier.jsx"; // M2.reste-non-fait 12.11 : Wortlaut 523 ① (collé)
import { tankbelegeLeitstand, belegFehlt, auszahlungenOhneBeleg } from "../logic.js"; import { faelleHeute } from "../teilRueckforderung1224.js"; import { nichtDurchgefuehrtAn, nichtDurchgefuehrtLeser } from "../nichtDurchgefuehrt1224.js"; import { kfDesignAttr } from "../kfDesign1211.js"; import "../kf-design-1211.css";   // HOTFIX 11.12 kraftstoff:design_1211 (AUS : aucun attribut, rien ne change)
// WORTLAUT 269 — le carburant regarde l'Unterkunft AVANT d'überweisen : les
// maisons (un lit déjà là ?), les décisions de la Dispo (le contrôle déjà
// fait ?) et les seuils confirmés par JOSAN. Trois lectures du module
// Unterkunft, par ses portes, sans copie.
import { unterkunftRepository, unterkunftEntscheidungRepository,
  unterkunftEntscheidungRegelnRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js"; import KraftstoffEinstellungen from "./KraftstoffEinstellungen.jsx"; import { kraftstoffRepository } from "../repository.js"; // RELECTURE LOT C : collee, aucune ligne ne bouge

export default function KraftstoffLeitstand({ kopfWoche = null, wer, drole, toast, kaesten, zuordnung, onZuordnen, onAufheben, weeks = [], preisEurL = null, schreibRechte = null, mitarbeiter = [], baustellenAdr = null, stammdaten = null, mutiereStammdaten = null }) {
  // 04.09.2026 — le PROFIL descend jusqu'au magasin : les portes de révision
  // (rouvrir un refus, corriger un montant libéré) se gardent sur lui.
  // 05.09.2026 · S71 — et avec lui la SURCHARGE de la maison (tableau
  // SCHREIBRECHTE des Stammdaten). Sans elle, le magasin jugeait sur la liste
  // standard : un droit retiré à l'écran des droits ne changeait rien ici.
  const lt = useLeitstand({ bearbeiter: wer || "Kraftstoff", rolle: drole, schreibRechte }); const kfLeer = keinFalscherNullAn() && lt.gelesen === false;   // N4 (13.12, fix:kein_falscher_null_1213) : anfragen non lues ou en cours = aucun compte, l'écran le dit
  // M3 12.12 kraftstoff:lexoffice_tab_1212 — AN : l'onglet « Lexoffice » (Bereich Belege & Geld) rassemble tout l'envoi vers
  // Lexoffice ; les cartes Belege n'en gardent qu'un renvoi. AUS : les tables d'hier (mêmes objets), aucun onglet, rien de lu.
  const lxTab = lexofficeTabAn(); const KF_BEREICHE = lxTab ? KF_BEREICHE_1212 : KF_BEREICHE_BASIS; const KF_REITER_LABEL = lxTab ? KF_REITER_LABEL_1212 : KF_REITER_LABEL_BASIS;
  const [lxFokus, setLxFokus] = useState(null); const lxZahl = useLexofficeTabZahl(lxTab, lt.anfragen);
  const { fahrzeuge } = useFahrzeuge();
  const [seg, setSeg] = useState("anfragen"); const ksA = useKsAuswertung(); const [ksGenommen, setKsGenommen] = useState(false); if (ksA && ksA.start && !ksGenommen) { setKsGenommen(true); setSeg(ksA.start); }   /* n°1058-b : l'onglet choisi depuis l'Auswertung (AUS : null, rien ne bouge) */ const suchQuellen = useMemo(() => kraftstoffSuchQuellen({ anfragen: lt.anfragen, fahrzeuge, oeffnen: (zielSeg, k) => zuSchirm("fuel", k, { extra: { seg: zielSeg }, aktuelleView: "fuel" }) }), [lt.anfragen, fahrzeuge]);   // SUCHE-MODULE L3
  // L'état de la navigation — recherche, filtres, regroupement, KW — vit
  // dans le hook commun, qui le garde par module (`app:modulnav:kraftstoff`).
  // Le regroupement par défaut est le CHANTIER : c'est le mot de l'ordre
  // (« Baustelle par Baustelle »). La KW part sur la semaine en cours.
  const modulNav = useModulNavigation("kraftstoff", { standard: { gruppe: "baustelle", kw: "heute" } }); const qRegeln = useQuery({ queryKey: VERBRAUCH_REGELN_QK, queryFn: () => kraftstoffRepository.verbrauchRegeln() }); // RELECTURE LOT C : meme cle que VerbrauchWoche, collee, rien ne bouge
  const kopf = kopfWocheVon(kopfWoche), wochenFilter = useWochenFilter(kopf); useWechsel(kopf ? kopf.key : "", () => { if (kopf) modulNav.setKw(kopf.key); });   // 25.12.2026 (Chef) : die Woche im Kopf gilt in jedem Reiter
  const qUk = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qUkE = useQuery({ queryKey: ["unterkunft", "entscheidungen"],
    queryFn: () => unterkunftEntscheidungRepository.liste() });
  const qUkR = useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"],
    queryFn: () => unterkunftEntscheidungRegelnRepository.lesen() });
  // `null` = pas encore lu : la carte ne conclut pas « aucun lit » d'une
  // lecture qui n'a pas abouti.
  const unterkunftKontext = {
    unterkuenfte: qUk.isSuccess && Array.isArray(qUk.data) ? qUk.data : null,
    entscheidungen: qUkE.isSuccess && Array.isArray(qUkE.data) ? qUkE.data : null,
    regeln: qUkR.isSuccess ? qUkR.data : null,
  };

  // LES LIGNES DE LA NAVIGATION SE GARDENT. Mesuré sur 2 000 demandes : les
  // fabriquer coûte 33 ms des 40 ms d'une passe complète, et elles ne
  // dépendent QUE des demandes et des véhicules — ni de l'axe, ni de la
  // recherche à venir. Sans cette garde, chaque lettre tapée dans la barre de
  // `ModulNavigation` les referait pour rien.
  //
  // `null` pendant le chargement : `useLeitstand` rend `anfragen: []` tant que
  // la lecture n'a pas abouti, et « Keine Kraftstoff-Anfragen » sur un dépôt
  // non lu est un mensonge tranquille — zéro veut dire « j'ai regardé »
  // (clause 305).
  const navZeilen = useMemo(() => (lt.laedt ? undefined : kraftstoffZeilen(lt.anfragen, { fahrzeuge })),
    [lt.laedt, lt.anfragen, fahrzeuge]);

  const kannZuordnen = !!(onZuordnen && onAufheben); /* K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe (Geld/Karte) ↔ Rückgabe (Beleg/Geld zurück), je Baustelle und KW ; ein NEUER Reiter, nichts entfernt. */ const ar = useMemo(() => (lt.laedt || kfLeer ? null : kraftstoffAusgabeRueckgabe(lt.anfragen, { fahrzeuge })), [lt.laedt, kfLeer, lt.anfragen, fahrzeuge]);
  // Bloc 17 : le cas « non exécutée » lit le constat de la Durchführung.
  const durchQ = useQuery({ queryKey: DURCH_QK, queryFn: () => sGet(DURCH_KEY, {}) }); const durchGelesen = !!durchQ.isSuccess && !leseFehlerFuer(DURCH_KEY), durchFehlt = !durchGelesen && (!!durchQ.isError || !!durchQ.isSuccess);   // N4 (13.12, app-B MOYEN) : lecture tombée = les cas « nicht durchgeführt » manquent — le compteur dit « — » et l'écran le dit ; en cours : aucun chiffre incomplet
  // 24.12 (kraftstoff:nicht_durchgefuehrt_lesen_1224, AUS) : une seule lecture du constat, partagée avec les Fragen.
  // AN et lecture tombée : ni chiffre ni « alles sauber », l'écran dit « nicht gelesen ».
  const durchfuehrungNicht = nichtDurchgefuehrtLeser(durchQ.data);
  const durchNichtGelesen = nichtDurchgefuehrtAn() && durchFehlt;

  // Wortlaut 23.07 (8) : cas de remboursement détectés + offene
  const rueckFaelle = faelleHeute({ anfragen: lt.anfragen, weeks, rueckzahlungen: lt.rueckzahlungen, durchfuehrungNicht });   // BA-05 E-01 : lu une fois, pour le compteur et le Postfach
  const rueckOffen = rueckFaelle.length
    + (lt.rueckzahlungen || []).filter((r) => r.status === "offen").length;
  const offen = lt.anfragen.filter((a) => a.status === "eingereicht").length;
  const zuPruefen = lt.anfragen.filter((a) => a.beleg && a.beleg.status === "eingereicht").length;
  const fehlt = lt.anfragen.filter((a) => a.beleg && a.beleg.status === "fehlt").length;
  // Badge Zuordnung : Tankbelege qui attendent une décision (offen ou auto-Vorschlag).
  const zuordnungListe = kannZuordnen
    ? tankbelegeLeitstand({ anfragen: lt.anfragen, zuordnung: zuordnung || {}, kaesten: kaesten || [] })
    : null;   // BA-05 E-01 : sans le droit de Zuordnung, le Postfach dit « nicht geladen »
  const offeneZuordnung = zuordnungListe ? zuordnungListe.filter((t) => t.status === "offen" || t.status === "auto").length : 0; useModulBandMelden("fuel", enteteModellAn() ? { bereiche: KF_BEREICHE, aktiv: bereichVonSeg(KF_BEREICHE, seg, "eingang"), da: (x) => x !== "zuordnung" || kannZuordnen, onWahl: setSeg, ...ksAuswertungBand(ksA, setSeg) } : null);   // n°1055 : sous AN, les Bereiche passent dans la bande du Ressort

  return (
    <div className="kf-lt" data-kf-zentrale="ja" data-kf-gruppe={bereichVonSeg(KF_BEREICHE, seg, "eingang")} {...kfDesignAttr()}>{enteteModellAn() ? null : <><ModulKopf anker="kraftstoff" ueber={tt("Kraftstoff")} titel="Kraftstoff" satz={lt.gelesen === false ? "—" : leitstandKopfSatz({ offen, belege: zuPruefen + fehlt, zuordnung: offeneZuordnung, rueck: rueckOffen }, tt)} kennzahl={{ wert: lt.gelesen === false ? "—" : offen + zuPruefen + fehlt + offeneZuordnung + rueckOffen, label: "offen" }} aktionen={[offen > 0 && { text: `${offen} ${tt(offen === 1 ? "Anfrage prüfen" : "Anfragen prüfen")} →`, onClick: () => setSeg("anfragen"), anker: "kraftstoff.kopf-anfragen" }, (zuPruefen + fehlt) > 0 && { text: tt("Belege prüfen"), art: "ghost", onClick: () => setSeg("belege"), anker: "kraftstoff.kopf-belege" }, rueckOffen > 0 && { text: tt("Rückzahlungen"), art: "ghost", onClick: () => setSeg("rueck"), anker: "kraftstoff.kopf-rueck" }]} {...(kfLeer ? { satz: tt(lt.fehler ? "Kraftstoff-Anfragen nicht gelesen" : "Wird geladen …"), kennzahl: { wert: "—", label: "offen" } } : durchNichtGelesen ? { satz: tt(DURCH_UNGELESEN), kennzahl: { wert: "—", label: "offen" } } : {})} /><ModulBereiche anker="kraftstoff" bereiche={KF_BEREICHE} aktiv={bereichVonSeg(KF_BEREICHE, seg, "eingang")} zahlen={lt.gelesen === false ? {} : { eingang: offen, belege: durchNichtGelesen ? null : zuPruefen + fehlt + offeneZuordnung + rueckOffen }} da={(x) => x !== "zuordnung" || kannZuordnen} onWahl={setSeg} reiterLabel={KF_REITER_LABEL} /></>}{kfLeer ? null : <>{lt.fehler && <LeseFehlerHinweis fehler onErneut={lt.erneut} />}</>}<SucheKopf modulId="kraftstoff" quellen={suchQuellen} views={["fuel"]} view="fuel" beimZiel={(z) => { if (z && z.extra && z.extra.seg) setSeg(z.extra.seg); }} label={tt("Kraftstoff durchsuchen")} platzhalter={tt("Mitarbeiter, Baustelle, Kennzeichen oder Status suchen")} kurz={tt("Kraftstoff durchsuchen")} /><KraftstoffZwillingPanel drole={drole} anfragen={lt.anfragen} transaktionen={lt.transaktionen} fahrzeuge={fahrzeuge} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} zuLexoffice={lxTab ? () => setSeg("lexoffice") : null} lexofficeZahl={lxTab ? lxZahl : null} />
      {/* n°110 : LE GROS WARNUNG du Tankbeleg-Managers — argent versé,
          Beleg inexistant. Il crie aussi chez le Mitarbeiter. */}
      {(() => {
        const ohneBeleg = lt.anfragen.filter((a) => belegFehlt(a));
        // Q13c (04.11.2026, décision du propriétaire) : « chaque virement doit avoir son Tankbeleg ».
        // Les versements dont la RELANCE ne court plus (Belegverlust enregistré, Rückforderung offen)
        // restent des versements sans Beleg : ils se disent ici, à part, avec leur somme.
        const ob = auszahlungenOhneBeleg(lt.anfragen) || { ohneMahnung: [] };
        const ruhend = ob.ohneMahnung;
        if (!ohneBeleg.length && !ruhend.length) return null;
        // AUD-D11-304 (04.11.2026) : « 3 Tankbeleg-Plural-e FEHLEN » avec le même nom deux fois —
        // une personne par nom, avec son nombre, et le singulier pour UN.
        const jePerson = new Map();
        for (const a of ohneBeleg) { const n = a.name || a.maName || "?"; jePerson.set(n, (jePerson.get(n) || 0) + 1); }
        const personen = [...jePerson.entries()].map(([n, k]) => (k > 1 ? `${n} (${k})` : n));
        const ruhendSumme = ruhend.reduce((sum, a) => sum + Math.round(((a.transaktion && a.transaktion.betrag != null ? +a.transaktion.betrag : +a.betragFreigegeben) || 0) * 100), 0) / 100;
        const ruhendZeile = ruhend.length > 0 && (
          <div className="warn-gross" role="alert" data-anker="kraftstoff.auszahlung-ohne-beleg-ruhend">
            <LinienIcon name="alert" size={16} className="warn-ic" /> {ruhend.length} {tt(ruhend.length === 1 ? "Auszahlung ohne Tankbeleg (Belegverlust erfasst oder Rückforderung offen) — gilt nicht als erledigt:" : "Auszahlungen ohne Tankbeleg (Belegverlust erfasst oder Rückforderung offen) — gelten nicht als erledigt:")} {euroText(ruhendSumme)}
            <button className="linkbtn" style={{ marginLeft: 8 }} onClick={() => setSeg("belege")}>→ {tt("Belege & Konten")}</button>
          </div>);
        if (!ohneBeleg.length) return ruhendZeile;
        return (<>
          <div className="warn-gross" role="alert">
            <LinienIcon name="alert" size={16} className="warn-ic" /> {ohneBeleg.length} {tt(ohneBeleg.length === 1 ? "Tankbeleg FEHLT — Tankgeld freigegeben (Auszahlung außerhalb der App):" : "Tankbelege FEHLEN — Tankgeld freigegeben (Auszahlung außerhalb der App):")} {" "}
            {personen.slice(0, 4).join(", ")}
            {personen.length > 4 ? " …" : ""}
            <button className="linkbtn" style={{ marginLeft: 8 }} onClick={() => setSeg("belege")}>→ {tt("Belege & Konten")}</button>
          </div>{ruhendZeile}</>);
      })()}
      {/* Clause 419 ④ : au-dela du seuil, la Kraftstoff-Leitung le lit ici,
          en tete, sans ouvrir le volet. Rien n est bloque. */}
      <VerbrauchAlarm lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL}
        onOeffnen={() => setSeg("verbrauch")} /><LeitstandDoppelbelege wer={wer} drole={drole} schreibRechte={schreibRechte} toast={toast} />{/* 27.10.2026 (R3.2) : les Belege refusés comme doublons, et la décision du Kraftstoff-Manager */} {ar && <KraftstoffMaEingang eintraege={ar.maAnfragen} titel={maEingangTitel(ar.maAnfragen)} leer="Keine neue Kraftstoff-Anfrage und kein neuer Beleg von Mitarbeitern." />}
      <div className="seg2 wide no-print kf-reiter" role="tablist"> <button className={seg === "postfach" ? "on" : ""} data-gruppe="eingang" role="tab" data-anker="kraftstoff.reiter-postfach" aria-selected={seg === "postfach"} onClick={() => setSeg("postfach")}>{reiterEmoji("📥 ")}{tt("Postfach")}</button> <button className={seg === "ar" ? "on" : ""} data-gruppe="eingang" role="tab" data-anker="kraftstoff.reiter-ausgabe-rueckgabe" aria-selected={seg === "ar"} onClick={() => setSeg("ar")}>{reiterEmoji("⇄ ")}{tt("Ausgabe · Rückgabe")}</button>
        <button className={seg === "anfragen" ? "on" : ""} data-gruppe="eingang" role="tab" data-anker="kraftstoff.reiter-anfragen" aria-selected={seg === "anfragen"}
          onClick={() => setSeg("anfragen")}>{reiterEmoji("⛽ ")}{tt("Anfragen")}{offen > 0 && <i className="seg-badge">{offen}</i>}</button>
        <button className={seg === "belege" ? "on" : ""} data-gruppe="belege" role="tab" data-anker="kraftstoff.reiter-belege" aria-selected={seg === "belege"}
          onClick={() => setSeg("belege")}>{reiterEmoji("🧾 ")}{tt("Belege & Konten")}{(zuPruefen + fehlt) > 0 && <i className="seg-badge">{zuPruefen + fehlt}</i>}</button>
        {kannZuordnen &&
          <button className={seg === "zuordnung" ? "on" : ""} data-gruppe="belege" role="tab" aria-selected={seg === "zuordnung"}
            onClick={() => setSeg("zuordnung")}>{reiterEmoji("🛠 ")}{tt("Zuordnung")}{offeneZuordnung > 0 && <i className="seg-badge">{offeneZuordnung}</i>}</button>}
        <button className={seg === "rueck" ? "on" : ""} data-gruppe="belege" role="tab" data-anker="kraftstoff.reiter-rueck" aria-selected={seg === "rueck"}
          onClick={() => setSeg("rueck")}>{reiterEmoji("↩ ")}{tt("Rückzahlungen")}{durchFehlt ? <i className="seg-badge" data-anker="kraftstoff.rueck-ungelesen" title={tt(DURCH_UNGELESEN)} aria-label={tt(DURCH_UNGELESEN)}>—</i> : durchGelesen && rueckOffen > 0 && <i className="seg-badge">{rueckOffen}</i>}</button>{lxTab && <button className={seg === "lexoffice" ? "on" : ""} data-gruppe="belege" role="tab" data-anker="kraftstoff.reiter-lexoffice" aria-selected={seg === "lexoffice"} onClick={() => { setLxFokus(null); setSeg("lexoffice"); }}>{reiterEmoji("📤 ")}{tt("Lexoffice")}{lxZahl > 0 && <i className="seg-badge">{lxZahl}</i>}</button>}
        <button className={seg === "verbrauch" ? "on" : ""} data-gruppe="analyse" role="tab" data-anker="kraftstoff.reiter-verbrauch"
          aria-selected={seg === "verbrauch"} onClick={() => setSeg("verbrauch")}>{reiterEmoji("📈 ")}{tt("Verbrauch")}</button>
        <button className={seg === "navigation" ? "on" : ""} data-gruppe="analyse" role="tab" data-anker="kraftstoff.reiter-navigation"
          aria-selected={seg === "navigation"} onClick={() => setSeg("navigation")}>{reiterEmoji("🧭 ")}{tt("Navigation")}</button>
        <button className={seg === "bericht" ? "on" : ""} data-gruppe="analyse" role="tab" aria-selected={seg === "bericht"}
          onClick={() => setSeg("bericht")}>Σ {tt("Bericht")}</button><button className={seg === "einstellungen" ? "on" : ""} data-gruppe="einstellungen" role="tab" data-anker="kraftstoff.reiter-einstellungen" aria-selected={seg === "einstellungen"} onClick={() => setSeg("einstellungen")}>{reiterEmoji("⚙ ")}{tt("Einstellungen")}</button>
      </div>
      {kfLeer && seg !== "einstellungen" ? <NichtGelesenZustand fehler={!!lt.fehler} ikone="⛽" anker="kraftstoff.nicht-gelesen" titel={tt("Kraftstoff-Anfragen nicht gelesen")} grund={tt("Die Daten konnten nicht gelesen werden — offene Anfragen, fehlende Tankbelege und Rückzahlungen werden darum nicht gezählt.")} ladeGrund={tt("Anfragen, Belege und Konten werden gelesen.")} onErneut={lt.erneut} /> : <>{seg === "postfach" && <KraftstoffPostfach wochenFilter={wochenFilter} anfragen={lt.anfragen} laedt={lt.laedt} zuordnungListe={zuordnungListe} rueckFaelle={durchGelesen ? rueckFaelle : null} rueckzahlungen={lt.rueckzahlungen || []} onOeffnen={setSeg} />}
      {seg === "anfragen" && <LeitstandAnfragen wochenFilter={wochenFilter} lt={lt} fahrzeuge={fahrzeuge} toast={toast} weeks={weeks} drole={drole}
        schreibRechte={schreibRechte} unterkunftKontext={unterkunftKontext} schwelleProzent={qRegeln.data ? qRegeln.data.schwelleProzent : null} schwelleBereit={qRegeln.isSuccess} />}
      {seg === "belege" && <LeitstandBelege lt={lt} wer={wer} toast={toast} mitarbeiter={mitarbeiter} wochenFilter={wochenFilter} onLexoffice={lxTab ? (id) => { setLxFokus(id); setSeg("lexoffice"); } : null}
        fahrzeuge={fahrzeuge} preisEurL={preisEurL} drole={drole} />}
      {/* BUGS-947 S147-7 / S147-5 : la trace nomme l homme courant, et le
          droit de bucher « fehlendes Geld » se lit dans la surcharge. */}
      {seg === "rueck" && durchFehlt && <div data-anker="kraftstoff.durchfuehrung-ungelesen"><LeseFehlerHinweis fehler text={tt(DURCH_UNGELESEN)} onErneut={() => durchQ.refetch()} /></div>}{seg === "rueck" && <LeitstandRueckzahlungen lt={lt} weeks={weeks} toast={toast}
        drole={drole} wochenFilter={wochenFilter} durchfuehrungNicht={durchfuehrungNicht} nichtGelesen={durchNichtGelesen}
        wer={wer} schreibRechte={schreibRechte} />}
      {seg === "zuordnung" && kannZuordnen &&
        <LeitstandZuordnung wochenFilter={wochenFilter} lt={lt} kaesten={kaesten || []} zuordnung={zuordnung || {}}
          onZuordnen={onZuordnen} onAufheben={onAufheben} toast={toast} />}
      {seg === "verbrauch" && <Wochenprognose kopf={kopf} lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} />}{seg === "verbrauch" && <VerbrauchWoche kopf={kopf} lt={lt} weeks={weeks} mitarbeiter={mitarbeiter}
        preisEurL={preisEurL} drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} onEinstellungenOeffnen={() => setSeg("einstellungen")} />}{seg === "verbrauch" && <KraftstoffDossier lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} />/* M2.reste-non-fait : Wortlaut 523 ①, AUS kraftstoff:wochen_archiv */}
      {/* La recherche, les chips et le sélecteur ◀ KW nn ▶ viendront de
          `ModulNavigation` (K1-NAVI, `feat/modul-navigation`) : cet écran
          garde leur place libre plutôt que d'en bâtir une seconde — les
          quatre modules de l'ordre doivent se tenir d'un seul geste. */}
      {/* `buch` : das zentrale Adressbuch der Baustellen (K1-UNTERKUNFT-ADRESSEN).
          Nach Baustelle gruppiert steht die Adresse am Gruppenkopf — ohne sie
          ist „165,8 km" nicht zu beurteilen. Gelesen, nie hier geschrieben. */}
      {seg === "navigation" && <KraftstoffNavigationsListe nav={modulNav} buch={baustellenAdr}
        daten={kraftstoffNavigation({ zeilen: navZeilen, nav: modulNav })} />} {seg === "ar" && (ar ? <KraftstoffAusgabeRueckgabe ar={ar} kopf={kopf} worteVon={kraftstoffArWorte} status={KRAFTSTOFF_AR_STAND} /> : <div className="empty" role="status">{tt("Wird geladen …")}</div>)}
      {seg === "lexoffice" && lxTab && <LeitstandLexoffice lt={lt} wochenFilter={wochenFilter} drole={drole} schreibRechte={schreibRechte} toast={toast} mitarbeiter={mitarbeiter} fokus={lxFokus} />}
      {seg === "bericht" && <LeitstandBericht kopf={kopf} lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} />}{seg === "einstellungen" && kopf && kopf.andere && <p className="hint no-print" role="status" data-anker="kraftstoff.woche-ohne-datum">{tt("Die Einstellungen gelten für alle Wochen.")}</p>}{seg === "einstellungen" && <KraftstoffEinstellungen regeln={qRegeln.data || null} drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} />}{seg === "einstellungen" && stammdaten && <BaustellenAdressenPanel weeks={weeks} stammdaten={stammdaten} mutiereStammdaten={mutiereStammdaten} drole={drole} toast={toast} />}
    </>}</div>
  );
}
