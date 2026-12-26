// ============================================================
//  10.11.2026 · MIETMATERIAL — le Bereich « Mietmaterial » du module Material.
//  Proprietaire : « un matériel qu'on a loué […] doit être remis là où on a loué
//  […] le prix, les costings, le temps d'utilisation […] la Buchhaltung du
//  matériel et le suivi du retour ».
//
//  Deux vues :
//    · Übersicht   — les alertes de retour (≤ 3 jours, en retard, chantier
//                    terminé), les locations ouvertes, la saisie ;
//    · Buchhaltung — la liste filtrable (mois, Baustelle, loueur), les coûts,
//                    les totaux par Baustelle et par loueur, l'export CSV.
//  La logique est pure (`../miete.js`) ; les écritures passent par les portes
//  du repository (même magasin, même file, même garde). Les montants ne se
//  montrent qu'aux profils de `MIETE_GELD_ROLLEN` ; les autres suivent les
//  retours sans un euro.
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { berlinTagPlus } from "../../../lib/dates.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { kopfWocheVon, useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE, oderLuecke } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
import { getFile, prepFile } from "../../../lib/files.js";
import { csvDownload } from "../../../lib/export/datev.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { leererEntwurf, entwurfAus, rueckgabeBestaetigenGeste, mitGrundGeste, mieteSpeichernGeste, heuteWaechter, deTag } from "../mieteGesten.js";
import {
  MIETE_STATUS, MIETE_STATUS_WORT, MIETE_PREIS_ARTEN, MIETE_PREIS_WORT, MIETE_NEBEN_ARTEN, MIETE_NEBEN_WORT,
  MIETE_ARCHIV_WORT, mieteHeute, mieteTag, mietKosten, mieteStatus, istArchiviert,
  mieteNormieren, mieteFehler, mieteAenderungFehler, rueckgabeFehlerMiete, mieteGeldSicht, mieteFiltern, mieteSummen, mieteFilterWahl,
  mieteCsv, zeilenKosten, MIETE_PREIS_FELD,
} from "../miete.js";
import { mieteEndeLeser, mieteHinweiseVoll, mieteKennzahlenVoll } from "../mieteEnde.js";   // 11.11 · décision Mietmaterial (ii)/(iii)
import { useProjekteFuerEnde } from "../useProjekteFuerEnde.js";   // 14.11 · train 42 : la clôture du projet termine la Baustelle (interrupteur AUS)
import { kautionStand, kautionFehler, kautionOffenListe, KAUTION_STATUS_WORT } from "../mieteKaution.js";   // 11.11 · décision Mietmaterial (i)
import { mieteMengeSpalteAn, mieteMengeText } from "../mieteMengeSpalte.js"; import { mieteFormularZeigen } from "../mieteFormularZeigen.js"; import MaterialWochenRueckblick from "./MaterialWochenRueckblick.jsx";   // HOTFIX-FLOTTE 11.11 : récapitulatif de la semaine (complément 2, point 4)

const OHNE_RECHT = "Nur die Materialverwaltung (Materialwirtschaft, Einsatzleitung, Geschäftsführung, Administrator) erfasst Mietmaterial";
const GELD_HINWEIS = "Beträge nur für Materialwirtschaft, Einsatzleitung, Lohnbuchhaltung, Geschäftsführung und Administrator";
const STATUS_FARBE = { unterwegs: "blau", im_einsatz: "gruen", rueckgabe_faellig: "orange", zurueckgegeben: "grau" };
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const monatWort = (m) => (/^\d{4}-\d{2}$/.test(m) ? `${tt(MONATE[Number(m.slice(5, 7)) - 1])} ${m.slice(0, 4)}` : m);

export default function MaterialMiete({ mat = {}, weeks = [], stammdaten = null, drole = "", schreibRechte = null, kannSchreiben = false,
  wer = "", toast = null, jetzt = null, startAnsicht = "uebersicht", startEntwurf = null, week = null }) {
  // relecture C14 : « heute » était figé au montage — il se recalcule quand la fenêtre reprend le focus ou redevient visible.
  const [heuteLive, setHeuteLive] = useState(() => mieteHeute());
  useEffect(() => heuteWaechter(() => setHeuteLive(mieteHeute())), []);
  const heute = jetzt ? mieteHeute(jetzt) : heuteLive;
  const liste = useMemo(() => (Array.isArray(mat.miete) ? mat.miete : []), [mat.miete]);
  const geld = mieteGeldSicht(drole); const mengeSpalte = mieteMengeSpalteAn();   // P064-03 : la colonne « Menge » de la Buchhaltung (AUS par défaut)
  // 11.11 · décision (ii) : le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ; l'archive de la Baustelle ne vaut fin que sans jour à venir.
  const projekte = useProjekteFuerEnde();   // 14.11 · train 42 : AUS → null, rien n'est lu
  const leser = useMemo(() => mieteEndeLeser(weeks, stammdaten, heute, projekte), [weeks, stammdaten, heute, projekte]);
  const endeVon = leser.ende;
  const baustellen = useMemo(() => aktiveBaustellenNamen(weeks), [weeks]);
  const [ansicht, setAnsicht] = useState(startAnsicht === "buchhaltung" ? "buchhaltung" : "uebersicht");
  const [entwurf, setEntwurf] = useState(startEntwurf);
  const [rueck, setRueck] = useState(null);           // { id, datum, notiz, kaution }
  const [kautionForm, setKautionForm] = useState(null);   // { id, datum } — 11.11 · décision (i)
  const [archivZeigen, setArchivZeigen] = useState(false);
  const [filter, setFilter] = useState({ monat: "", baustelle: "", vermieter: "" });
  const [vorschau, setVorschau] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const ruf = useRef(null);
  const formularRef = useRef(null); const formularSchluessel = entwurf ? (entwurf.id || "neu") : null; useEffect(() => { if (formularSchluessel) mieteFormularZeigen(formularRef.current); }, [formularSchluessel]);   // P064-01 (interrupteur material:miete_formular_zeigen, AUS) : le formulaire ouvert se montre à l'écran
  const sperre = useRef(false);   // relecture C10 : la garde du double clic est synchrone (une ref), l'état `laeuft` ne fait que griser

  const aktive = useMemo(() => liste.filter((m) => m && !istArchiviert(m)), [liste]);
  const archiv = useMemo(() => liste.filter((m) => m && istArchiviert(m)), [liste]);
  const k = useMemo(() => mieteKennzahlenVoll(liste, heute, leser), [liste, heute, leser]);
  const offene = useMemo(() => aktive.filter((m) => mieteStatus(m, heute) !== "zurueckgegeben")
    .map((m) => ({ m, h: mieteHinweiseVoll(m, heute, leser) }))
    .sort((a, b) => (b.h.length - a.h.length) || String(a.m.rueckgabeGeplant).localeCompare(String(b.m.rueckgabeGeplant))), [aktive, heute, leser]);
  const zurueck = useMemo(() => aktive.filter((m) => mieteStatus(m, heute) === "zurueckgegeben")
    .sort((a, b) => String(b.rueckgabeIst).localeCompare(String(a.rueckgabeIst))), [aktive, heute]);
  const alarme = offene.filter((x) => x.h.length); const wf = useWochenFilter(kopfWocheVon(week)), so = wf.an ? berlinTagPlus(wf.kopf.montag, 6) : "", inWoche = (m) => !wf.an || (mieteTag(m.beginn) <= so && (!mieteTag(m.rueckgabeIst) || mieteTag(m.rueckgabeIst) >= wf.kopf.montag)), offeneW = offene.filter((x) => inWoche(x.m)), zurueckW = zurueck.filter(inWoche);   // 25.12 (Chef) : was in der Woche oben gemietet war ; Summen und Warnungen bleiben ganz
  const ohneRecht = kannSchreiben ? undefined : tt(OHNE_RECHT);
  const betrag = (n) => (geld ? euro(n) : "—");

  // ---------- Saisie ----------
  const entwurfNorm = entwurf ? mieteNormieren(geld ? entwurf : { ...entwurf, preis: entwurf.preis === "" ? "0" : entwurf.preis }) : null;
  // relecture C8 / C9 : le juge de la modification est celui de la porte — le motif se lit AVANT le clic.
  const entwurfFehler = entwurf ? (mieteFehler(entwurfNorm) || mieteAenderungFehler(entwurf.id ? liste.find((x) => x && x.id === entwurf.id) : null, entwurfNorm)) : null;
  const setze = (feld, wert) => setEntwurf((e) => ({ ...e, [feld]: wert }));
  const speichern = async () => {
    if (!entwurf || sperre.current || !kannSchreiben) return;
    if (entwurfFehler) { toast && toast(tt(entwurfFehler), "err"); return; }
    setLaeuft(true);
    try { if (await mieteSpeichernGeste({ entwurf, geld, mat, wer, drole, schreibRechte, sperre, ruf, toast })) setEntwurf(null); }
    finally { setLaeuft(false); }
  };

  const bestaetigen = async (m) => {
    if (!rueck || sperre.current) return;
    sperre.current = true; setLaeuft(true);
    try {
      if (await rueckgabeBestaetigenGeste({ m, datum: rueck.datum, notiz: rueck.notiz, mat, wer, drole, schreibRechte, geld, heute, toast })) {
        // 11.11 · décision (i) : la Kaution se marque « erstattet » dès « Rückgabe bestätigen », si coché.
        if (geld && rueck.kaution && kautionStand(m)) {
          try { await mat.mieteKautionSetzen({ id: m.id, erstattet: true, datum: rueck.datum, wer, rolle: drole, schreibRechte }); toast && toast(tt("Kaution erstattet"), "ok"); }
          catch (e) { toast && toast(tt(e.message), "err"); }
        }
        setRueck(null);
      }
    }
    finally { sperre.current = false; setLaeuft(false); }
  };
  // 11.11 · décision (i) : « erstattet » après coup (date au choix), et son retour à « offen » avec motif.
  const kautionErstatten = async (m) => {
    if (!kautionForm || sperre.current) return;
    const f = kautionFehler(m, { erstattet: true, datum: kautionForm.datum }, heute);
    if (f) { toast && toast(tt(f), "err"); return; }
    sperre.current = true; setLaeuft(true);
    try { await mat.mieteKautionSetzen({ id: m.id, erstattet: true, datum: kautionForm.datum, wer, rolle: drole, schreibRechte }); toast && toast(tt("Kaution erstattet"), "ok"); setKautionForm(null); }
    catch (e) { toast && toast(tt(e.message), "err"); }
    finally { sperre.current = false; setLaeuft(false); }
  };
  const kautionWiederOffen = (m) => mitGrundGeste({ titel: tt("Kaution wieder offen"), toast, okLabel: tt("Wieder offen"),
    text: `${m.bezeichnung} · ${tt("Kaution erstattet am")} ${deTag(kautionStand(m) && kautionStand(m).am)}`,
    tun: (grund) => mat.mieteKautionSetzen({ id: m.id, erstattet: false, grund, wer, rolle: drole, schreibRechte }), erfolg: tt("Kaution wieder offen") });
  const zuruecknehmen = (m) => mitGrundGeste({ titel: tt("Rückgabe zurücknehmen"), toast, okLabel: tt("Zurücknehmen"),
    text: `${m.bezeichnung} · ${tt("zurückgegeben am")} ${deTag(m.rueckgabeIst)} — ${tt("die Miete läuft wieder, bis die Rückgabe neu bestätigt ist.")}`,
    tun: (grund) => mat.mieteRueckgabeZuruecknehmen({ id: m.id, grund, wer, rolle: drole, schreibRechte }), erfolg: tt("Rückgabe zurückgenommen") });
  const archivieren = (m, art) => mitGrundGeste({ folgen: art === "storniert" ? folgeFuer("mat_miete_zurueck", { id: m.id, name: m.bezeichnung, baustelle: m.baustelle, datum: heute }) : null, titel: tt(art === "storniert" ? "Mietvorgang stornieren" : "Mietvorgang archivieren"),
    toast, gefahr: art === "storniert", okLabel: tt(art === "storniert" ? "Stornieren" : "Archivieren"),
    text: `${m.bezeichnung} · ${(m.vermieter && m.vermieter.name) || "—"} — ${tt("nichts wird gelöscht; unter „Archiv“ lässt er sich wiederherstellen.")}`,
    tun: (grund) => mat.mieteArchivieren({ id: m.id, art, grund, wer, rolle: drole, schreibRechte }),
    erfolg: tt(art === "storniert" ? "Mietvorgang storniert" : "Mietvorgang archiviert") });
  const wiederherstellen = (m) => mitGrundGeste({ titel: tt("Mietvorgang wiederherstellen"), toast, okLabel: tt("Wiederherstellen"),
    text: `${m.bezeichnung} · ${tt(MIETE_ARCHIV_WORT[m.archiv && m.archiv.art] || "Archiviert")}`,
    tun: (grund) => mat.mieteWiederherstellen({ id: m.id, grund, wer, rolle: drole, schreibRechte }), erfolg: tt("Mietvorgang wiederhergestellt") });
  const anhangOeffnen = async (m) => {
    try { const f = await getFile(m.anhangId); if (f && f.data) setVorschau({ ...f, name: f.name || m.anhangName }); else toast && toast(tt("Datei nicht gefunden"), "err"); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ---------- Buchhaltung ----------
  const wahl = useMemo(() => mieteFilterWahl(liste, heute), [liste, heute]);
  const buch = useMemo(() => mieteFiltern(liste, { ...filter, heute, archiv: false }), [liste, filter, heute]);
  const kautionOffen = useMemo(() => (geld ? kautionOffenListe(buch) : []), [buch, geld]);   // 11.11 · décision (i) : seulement pour qui voit les montants
  const buchSumme = useMemo(() => buch.reduce((s, m) => s + zeilenKosten(m, heute, filter.monat), 0), [buch, heute, filter.monat]);
  const jeBaustelle = useMemo(() => mieteSummen(buch, heute, "baustelle", filter.monat, geld), [buch, heute, filter.monat, geld]);
  const jeVermieter = useMemo(() => mieteSummen(buch, heute, "vermieter", filter.monat, geld), [buch, heute, filter.monat, geld]);
  const exportieren = () => {
    if (!geld || !buch.length) return;
    csvDownload(mieteCsv(buch, { heute, monat: filter.monat, endeVon }), `Josan_Mietmaterial_${filter.monat || heute}.csv`);
  };

  const karte = (m, hinweise = []) => {
    const kosten = mietKosten(m, heute);
    const st = mieteStatus(m, heute, endeVon(m.baustelle));
    const offen = st !== "zurueckgegeben";
    const imRueck = rueck && rueck.id === m.id;
    const rueckFehler = imRueck ? rueckgabeFehlerMiete(m, rueck.datum, heute) : null;
    const ks = geld ? kautionStand(m) : null;   // décision (i) : l'état de la Kaution, aux seuls profils qui voient les montants
    const imKaution = ks && kautionForm && kautionForm.id === m.id;
    const kautionFormFehler = imKaution ? kautionFehler(m, { erstattet: true, datum: kautionForm.datum }, heute) : null;
    return (
      <article key={m.id} className={"kf-item mat-miete-karte" + (hinweise.length ? (hinweise[0].art === "bald" || hinweise[0].art === "nicht_im_plan" ? " orange" : " rot") : "")}
        data-anker="material-miete-karte" data-status={st}>
        <div className="kf-item-h">
          <b className="kf-item-t">{m.bezeichnung}{Number(m.menge) > 1 ? ` · ${String(m.menge).replace(".", ",")}×` : ""}</b>
          <span className="grow" />
          <span className={"kf-chip " + (STATUS_FARBE[st] || "")}>{tt(MIETE_STATUS_WORT[st])}</span>
        </div>
        {hinweise.map((h) => <div key={h.art} className="warnrow mat-miete-hinweis" data-art={h.art}>{zeichen("⚠")} <span>{tt(h.text)}</span></div>)}
        <dl className="mat-miete-daten">
          <div><dt>{tt("Vermieter")}</dt><dd>{(m.vermieter && m.vermieter.name) || "—"}{m.vermieter && m.vermieter.kontakt ? <small> · {m.vermieter.kontakt}</small> : null}</dd></div>
          <div><dt>{tt("Baustelle")}</dt><dd>{m.baustelle || "—"}</dd></div>
          <div><dt>{tt("Zeitraum")}</dt><dd>{deTag(m.beginn)} → {offen ? `${deTag(m.rueckgabeGeplant)} (${tt("geplant")})` : deTag(m.rueckgabeIst)}</dd></div>
          <div><dt>{tt("Nutzungsdauer")}</dt><dd className="tnum">{kosten.tage} {tt(kosten.tage === 1 ? "Tag" : "Tage")}</dd></div>
          {m.vertragNr && <div><dt>{tt("Mietschein")}</dt><dd>{m.vertragNr}</dd></div>}
          <div><dt>{tt(offen ? "Kosten bis heute" : "Endkosten")}</dt>
            <dd className="tnum" title={geld ? undefined : tt(GELD_HINWEIS)}>{betrag(kosten.gesamt)}{geld && m.preisArt ? <small> · {euro(m.preis)} {tt(MIETE_PREIS_WORT[m.preisArt])}{m.preisArt === "pauschal" ? "" : ` ${tt("je Stück")}`}</small> : null}</dd></div>
          {geld && kosten.kaution > 0 && <div data-anker="material-miete-kaution" data-kaution={ks ? ks.status : ""}><dt>{tt("Kaution")}</dt>
            <dd className="tnum">{euro(kosten.kaution)}{ks && <small> · {tt(KAUTION_STATUS_WORT[ks.status])}{ks.am ? ` ${tt("am")} ${deTag(ks.am)}` : ""}</small>}</dd></div>}
          {!offen && <div><dt>{tt("Bestätigt von")}</dt><dd>{m.rueckgabeVon || "—"}</dd></div>}
          {/* relecture C13 : les deux notes étaient saisies et ne se lisaient nulle part */}
          {m.notiz && <div className="mat-miete-notiz" data-anker="material-miete-notiz"><dt>{tt("Notiz")}</dt><dd>{m.notiz}</dd></div>}
          {m.rueckgabeNotiz && <div className="mat-miete-notiz" data-anker="material-miete-rueckgabe-notiz"><dt>{tt("Notiz zur Rückgabe")}</dt><dd>{m.rueckgabeNotiz}</dd></div>}
        </dl>
        {imRueck && (
          <div className="mat-miete-rueck" data-anker="material-miete-rueckgabe-form">
            <label className="lbl">{tt("Rückgabedatum")}
              <DatumFeld value={rueck.datum} max={heute} onChange={(e) => setRueck((r) => ({ ...r, datum: e.target.value }))} /></label>
            <label className="lbl">{tt("Notiz (optional)")}
              <input className="inp" value={rueck.notiz} onChange={(e) => setRueck((r) => ({ ...r, notiz: e.target.value }))} /></label>
            {ks && ks.status === "offen" && <label className="lbl mat-miete-check" data-anker="material-miete-rueckgabe-kaution">
              <input type="checkbox" checked={!!rueck.kaution} onChange={(e) => setRueck((r) => ({ ...r, kaution: e.target.checked }))} />
              {" "}{tt("Kaution erstattet")} ({euro(ks.betrag)})</label>}
            {rueckFehler && <div className="hint rot">{tt(rueckFehler)}</div>}{/* M9 (29.11) : le motif qui bloque « Rückgabe bestätigen » est une ERREUR — .hint.rot, comme dans la maison (hier : .hint, note pointillée) */}
            {!rueckFehler ? <FolgenTor geste="haus" folge={folgeFuer("mat_miete_zurueck", { id: m.id, name: m.bezeichnung, baustelle: m.baustelle, datum: rueck.datum })} onStatt={() => setRueck(null)} /> : null}
            <div className="mat-miete-knoepfe">
              <button type="button" className="btn-dark" disabled={!!rueckFehler || laeuft} title={rueckFehler ? tt(rueckFehler) : (laeuft ? tt("Wird gespeichert …") : undefined)}
                data-anker="material-miete-rueckgabe-bestaetigen" onClick={() => bestaetigen(m)}>✓ {tt("Rückgabe bestätigen")}</button>
              <button type="button" className="btn-ghost" onClick={() => setRueck(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {imKaution && (
          <div className="mat-miete-rueck" data-anker="material-miete-kaution-form">
            <label className="lbl">{tt("Kaution erstattet am")}
              <DatumFeld value={kautionForm.datum} max={heute} onChange={(e) => setKautionForm((f) => ({ ...f, datum: e.target.value }))} /></label>
            {kautionFormFehler && <div className="hint rot">{tt(kautionFormFehler)}</div>}{/* M9 (29.11) : le motif qui bloque « Kaution erstattet » est une ERREUR — .hint.rot (hier : .hint, note pointillée) */}
            <div className="mat-miete-knoepfe">
              {/* S38 (FAUTE audit-knopf-ohne-grund, A.u-app1 le 11.11) : le bouton refuse ET DIT POURQUOI.
                  Le motif est celui que le formulaire affiche déjà au-dessus — une seule autorité, `kautionFormFehler`. */}
              <button type="button" className="btn-dark" disabled={!!kautionFormFehler || laeuft} data-anker="material-miete-kaution-bestaetigen"
                title={kautionFormFehler ? tt(kautionFormFehler) : ""}
                onClick={() => kautionErstatten(m)}>✓ {tt("Kaution erstattet")}</button>
              <button type="button" className="btn-ghost" onClick={() => setKautionForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {!imRueck && !imKaution && (
          <div className="mat-miete-knoepfe no-print">
            {offen && <button type="button" className="btn-dark sm" disabled={!kannSchreiben} title={ohneRecht} data-anker="material-miete-rueckgabe"
              onClick={() => { setKautionForm(null); setRueck({ id: m.id, datum: heute, notiz: "", kaution: false }); }}>↩ {tt("Rückgabe bestätigen")}</button>}
            <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} onClick={() => setEntwurf(entwurfAus(m))}>✎ {tt("Bearbeiten")}</button>
            {!offen && <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} onClick={() => zuruecknehmen(m)}>{tt("Rückgabe zurücknehmen")}</button>}
            <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} data-anker="material-miete-archivieren"
              onClick={() => archivieren(m, offen ? "storniert" : "archiviert")}>{tt(offen ? "Stornieren" : "Archivieren")}</button>
            {ks && ks.status === "offen" && <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} data-anker="material-miete-kaution-erstatten"
              onClick={() => setKautionForm({ id: m.id, datum: mieteTag(m.rueckgabeIst) || heute })}>💶 {tt("Kaution erstattet")}</button>}
            {ks && ks.status === "erstattet" && <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} data-anker="material-miete-kaution-offen"
              onClick={() => kautionWiederOffen(m)}>{tt("Kaution wieder offen")}</button>}
            {/* relecture C2 : le contrat porte les prix — seuls les profils qui lisent les montants l'ouvrent */}
            {geld && m.anhangId && <button type="button" className="btn-ghost sm" onClick={() => anhangOeffnen(m)}>{zeichen("📎")} {tt("Mietschein ansehen")}</button>}
          </div>
        )}
      </article>
    );
  };

  const formular = entwurf && (
    <section ref={formularRef} className="sec mat-miete-form" data-anker="material-miete-formular">
      <div className="sec-h"><span className="sec-n">{secIkone("✍")}</span>
        <span className="sec-t">{tt(entwurf.id ? "MIETVORGANG BEARBEITEN" : "MIETMATERIAL ERFASSEN")}</span></div>
      <div className="sec-b">
        <div className="mat-miete-felder">
          <label className="lbl">{tt("Bezeichnung")}
            <input className="inp" value={entwurf.bezeichnung} placeholder={tt("z. B. Minibagger 1,7 t")} onChange={(e) => setze("bezeichnung", e.target.value)} /></label>
          <label className="lbl">{tt("Menge")}
            <input className="inp" inputMode="decimal" value={entwurf.menge} onChange={(e) => setze("menge", e.target.value)} /></label>
          <label className="lbl">{tt("Vermieter")}
            <input className="inp" value={entwurf.vermieter.name} onChange={(e) => setze("vermieter", { ...entwurf.vermieter, name: e.target.value })} /></label>
          <label className="lbl">{tt("Kontakt (Telefon, E-Mail, Ansprechpartner)")}
            <input className="inp" value={entwurf.vermieter.kontakt} onChange={(e) => setze("vermieter", { ...entwurf.vermieter, kontakt: e.target.value })} /></label>
          <label className="lbl">{tt("Baustelle")}
            <input className="inp" list="mat-miete-baustellen" value={entwurf.baustelle} onChange={(e) => setze("baustelle", e.target.value)} />
            <datalist id="mat-miete-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist></label>
          <label className="lbl">{tt("Mietschein / Vertragsnummer")}
            <input className="inp" value={entwurf.vertragNr} onChange={(e) => setze("vertragNr", e.target.value)} /></label>
          <label className="lbl">{tt("Beginn der Nutzung")}
            <DatumFeld value={entwurf.beginn} onChange={(e) => setze("beginn", e.target.value)} /></label>
          <label className="lbl">{tt("Rückgabe geplant")}
            <DatumFeld value={entwurf.rueckgabeGeplant} min={entwurf.beginn || undefined} onChange={(e) => setze("rueckgabeGeplant", e.target.value)} /></label>
          <label className="lbl">{tt("Status")}
            <JosanWahl className="inp" value={entwurf.status} onChange={(e) => setze("status", e.target.value)}>
              <option value="">{tt("automatisch")}</option>
              {MIETE_STATUS.filter((s) => s !== "zurueckgegeben").map((s) => <option key={s} value={s}>{tt(MIETE_STATUS_WORT[s])}</option>)}
            </JosanWahl></label>
          {geld && <label className="lbl">{tt("Preisart")}
            <JosanWahl className="inp" value={entwurf.preisArt} onChange={(e) => setze("preisArt", e.target.value)}>
              {MIETE_PREIS_ARTEN.map((p) => <option key={p} value={p}>{tt(MIETE_PREIS_WORT[p])}</option>)}
            </JosanWahl></label>}
          {geld && <label className="lbl">{tt(MIETE_PREIS_FELD[entwurf.preisArt] || "Preis (€)")}
            <input className="inp" inputMode="decimal" value={entwurf.preis} placeholder="0,00" onChange={(e) => setze("preis", e.target.value)} /></label>}
        </div>
        {!geld && <div className="hint">{tt(GELD_HINWEIS)}</div>}
        {geld && <div className="mat-miete-neben" data-anker="material-miete-nebenkosten">
          <div className="lbl">{tt("Nebenkosten (Lieferung, Abholung, Kaution …)")}</div>
          {entwurf.nebenkosten.map((n, i) => (
            <div key={n.id || i} className="mat-miete-neben-zeile">
              <JosanWahl className="inp" aria-label={tt("Art")} value={n.art}
                onChange={(e) => setze("nebenkosten", entwurf.nebenkosten.map((x, j) => (j === i ? { ...x, art: e.target.value } : x)))}>
                {MIETE_NEBEN_ARTEN.map((a) => <option key={a} value={a}>{tt(MIETE_NEBEN_WORT[a])}</option>)}
              </JosanWahl>
              <input className="inp" inputMode="decimal" aria-label={tt("Betrag (€)")} placeholder="0,00" value={n.betrag}
                onChange={(e) => setze("nebenkosten", entwurf.nebenkosten.map((x, j) => (j === i ? { ...x, betrag: e.target.value } : x)))} />
              <input className="inp" aria-label={tt("Notiz")} placeholder={tt("Notiz")} value={n.notiz}
                onChange={(e) => setze("nebenkosten", entwurf.nebenkosten.map((x, j) => (j === i ? { ...x, notiz: e.target.value } : x)))} />
              <button type="button" className="btn-ghost sm" aria-label={tt("Position entfernen")}
                onClick={() => setze("nebenkosten", entwurf.nebenkosten.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          <button type="button" className="btn-ghost sm" onClick={() => setze("nebenkosten", [...entwurf.nebenkosten, { id: `nk${Date.now()}`, art: "lieferung", betrag: "", notiz: "" }])}>
            + {tt("Nebenkosten hinzufügen")}</button>
          <div className="hint">{tt("Die Kaution wird hinterlegt und zurückgefordert — sie zählt nicht zu den Kosten.")}</div>
        </div>}
        <label className="lbl">{tt("Notiz")}
          <input className="inp" value={entwurf.notiz} onChange={(e) => setze("notiz", e.target.value)} /></label>
        <label className="lbl mat-miete-datei">{tt("Mietschein als Foto oder PDF (optional)")}
          <input type="file" accept="image/*,application/pdf" onChange={async (e) => {
            const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
            try { const pf = await prepFile(f, 1600); setEntwurf((x) => ({ ...x, _datei: pf })); } catch (err) { toast && toast(tt(err.message), "err"); }
          }} />
          <small>{entwurf._datei ? `✓ ${entwurf._datei.name}` : entwurf.anhangName ? `📎 ${entwurf.anhangName}` : tt("keine Datei")}</small></label>
        {entwurfFehler && <div className="hint rot" data-anker="material-miete-formular-fehler">{tt(entwurfFehler)}</div>}{/* M9 (29.11) : le motif qui bloque « Speichern » est une ERREUR — .hint.rot, comme dans la maison (hier : .hint, note pointillée) */}
        <div className="mat-miete-knoepfe">
          <button type="button" className="btn-dark" disabled={!!entwurfFehler || laeuft || !kannSchreiben}
            title={!kannSchreiben ? ohneRecht : entwurfFehler ? tt(entwurfFehler) : laeuft ? tt("Wird gespeichert …") : undefined}
            data-anker="material-miete-speichern" onClick={speichern}>{tt("Speichern")}</button>
          <button type="button" className="btn-ghost" onClick={() => { setEntwurf(null); ruf.current = null; }}>{tt("Abbrechen")}</button>
        </div>
      </div>
    </section>
  );

  return (
    <div className="mat-miete" data-anker="material-miete">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("💼")}</span>
          <span className="sec-t">{tt("MIETMATERIAL")}</span>
          <span className="sec-act fns">{k.offen} {tt("offen")} · {k.zurueck} {tt("zurückgegeben")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Gemietetes Material gehört dem Vermieter: Preis, Nutzungsdauer und Kosten laufen mit, bis die Rückgabe bestätigt ist.")}</div>
          <div className="mat-miete-leiste no-print">
            <div className="seg2" role="tablist" aria-label={tt("Mietmaterial")}>
              <button type="button" role="tab" aria-selected={ansicht === "uebersicht"} className={ansicht === "uebersicht" ? "on" : ""}
                data-anker="material-miete-uebersicht" onClick={() => setAnsicht("uebersicht")}>{tt("Übersicht & Rückgabe")}</button>
              <button type="button" role="tab" aria-selected={ansicht === "buchhaltung"} className={ansicht === "buchhaltung" ? "on" : ""}
                data-anker="material-miete-buchhaltung" onClick={() => setAnsicht("buchhaltung")}>{tt("Buchhaltung")}</button>
            </div>
            <button type="button" className="btn-dark" disabled={!kannSchreiben} title={ohneRecht} data-anker="material-miete-neu"
              onClick={() => { ruf.current = null; setEntwurf(leererEntwurf(heute, filter.baustelle)); setAnsicht("uebersicht"); }}>+ {tt("Mietmaterial erfassen")}</button>
          </div>
          <div className="kf-zahlen mat-miete-zahlen">
            <div className="kf-zahl"><b className="tnum">{k.offen}</b><span>{tt("offen")}</span></div>
            <div className="kf-zahl"><b className={"tnum" + (k.bald ? " amber" : "")}>{k.bald}</b><span>{tt("Rückgabe in ≤ 3 Tagen")}</span></div>
            <div className="kf-zahl"><b className={"tnum" + (k.ueberfaellig ? " red" : "")}>{k.ueberfaellig}</b><span>{tt("überfällig")}</span></div>
            <div className="kf-zahl"><b className={"tnum" + (k.baustelleBeendet ? " red" : "")}>{k.baustelleBeendet}</b><span>{tt("Baustelle beendet")}</span></div>
            {k.nichtImPlan > 0 && <div className="kf-zahl" data-anker="material-miete-nicht-im-plan"><b className="tnum amber">{k.nichtImPlan}</b><span>{tt("Baustelle nicht im Plan")}</span></div>}
            <div className="kf-zahl" title={geld ? undefined : tt(GELD_HINWEIS)}><b className="tnum">{betrag(k.kostenOffen)}</b><span>{tt("laufende Mietkosten")}</span></div>
          </div>
        </div>
      </section>

      {ansicht === "uebersicht" && <>
        {alarme.length > 0 && (
          <div className="warn-gross mat-miete-alarm" role="alert" data-anker="material-miete-alarm">
            <b>{zeichen("⚠")} {tt("RÜCKGABE AN DEN VERMIETER")} ({alarme.length})</b>
            <ul>{alarme.map(({ m, h }) => <li key={m.id}><b>{m.bezeichnung}</b> · {(m.vermieter && m.vermieter.name) || "—"} · {m.baustelle || "—"} — {h.map((x) => tt(x.text)).join(" · ")}</li>)}</ul>
          </div>
        )}
        {formular}
        <KopfWocheZeile filter={wf} n={offeneW.length + zurueckW.length} von={offene.length + zurueck.length} />
        <section className="sec" data-anker="material-miete-offen">
          <div className="sec-h"><span className="sec-n">{secIkone("⏳")}</span>
            <span className="sec-t">{tt("LAUFENDE MIETEN")}</span><span className="sec-act fns">{zahlOderStrich(offeneW.length, QUELLE.material)}</span></div>
          <div className="sec-b">
            {!offeneW.length && <div className="hint">{offene.length ? tt("In dieser Woche nichts. „Alle Wochen zeigen“ zeigt den Rest.") : tt(leerSatz("Kein gemietetes Material draußen.", QUELLE.material))}</div>}
            <div className="mat-miete-raster">{offeneW.map(({ m, h }) => karte(m, h))}</div>
          </div>
        </section>
        {zurueckW.length > 0 && (
          <section className="sec" data-anker="material-miete-zurueck">
            <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
              <span className="sec-t">{tt("ZURÜCKGEGEBEN")}</span><span className="sec-act fns">{zurueckW.length}</span></div>
            <div className="sec-b"><div className="mat-miete-raster">{zurueckW.map((m) => karte(m))}</div></div>
          </section>
        )}
        <section className="sec" data-anker="material-miete-archiv">
          <div className="sec-h"><span className="sec-n">{secIkone("🗄")}</span>
            <span className="sec-t">{tt("ARCHIV")}</span><span className="sec-act fns">{zahlOderStrich(archiv.length, QUELLE.material)}</span></div>
          <div className="sec-b">
            <button type="button" className="btn-ghost sm" aria-expanded={archivZeigen} onClick={() => setArchivZeigen((x) => !x)}>
              {tt(archivZeigen ? "Archiv ausblenden" : "Archiv anzeigen")}</button>
            {archivZeigen && !archiv.length && <div className="hint">{tt(leerSatz("Nichts archiviert.", QUELLE.material))}</div>}
            {archivZeigen && archiv.map((m) => (
              <div key={m.id} className="kf-item grau mat-miete-archivzeile">
                <div className="kf-item-h"><b className="kf-item-t">{m.bezeichnung}</b><span className="grow" />
                  <span className="kf-chip">{tt(MIETE_ARCHIV_WORT[m.archiv.art] || "Archiviert")}</span></div>
                <div className="fns">{(m.vermieter && m.vermieter.name) || "—"} · {m.baustelle || "—"} · {tt("Grund")}: {m.archiv.grund || "—"} · {m.archiv.von || "—"}</div>
                <button type="button" className="btn-ghost sm" disabled={!kannSchreiben} title={ohneRecht} onClick={() => wiederherstellen(m)}>↺ {tt("Wiederherstellen")}</button>
              </div>
            ))}
          </div>
        </section>
      </>}

      {ansicht === "buchhaltung" && <MaterialWochenRueckblick mat={mat} weeks={weeks} geld={geld} jetzt={jetzt} />}
      {ansicht === "buchhaltung" && (
        <section className="sec" data-anker="material-miete-buchhaltung-ansicht">
          <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
            <span className="sec-t">{tt("BUCHHALTUNG MIETMATERIAL")}</span>
            <span className="sec-act fns" title={geld ? undefined : tt(GELD_HINWEIS)}>{zahlOderStrich(buch.length, QUELLE.material)} {tt(buch.length === 1 ? "Vorgang" : "Vorgänge")} · {zahlOderStrich(betrag(buchSumme), QUELLE.material)}</span></div>
          <div className="sec-b">
            {!geld && <div className="hint" data-anker="material-miete-ohne-betraege">{zeichen("🔒")} {tt(GELD_HINWEIS)}</div>}
            <div className="mat-miete-filter no-print">
              <label className="lbl">{tt("Monat")}
                <JosanWahl lesen className="inp" value={filter.monat} onChange={(e) => setFilter((f) => ({ ...f, monat: e.target.value }))}>
                  <option value="">{tt("Alle Monate")}</option>
                  {wahl.monate.map((m) => <option key={m} value={m}>{monatWort(m)}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Baustelle")}
                <JosanWahl lesen className="inp" value={filter.baustelle} onChange={(e) => setFilter((f) => ({ ...f, baustelle: e.target.value }))}>
                  <option value="">{tt("Alle Baustellen")}</option>
                  {wahl.baustellen.map((b) => <option key={b} value={b}>{b}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Vermieter")}
                <JosanWahl lesen className="inp" value={filter.vermieter} onChange={(e) => setFilter((f) => ({ ...f, vermieter: e.target.value }))}>
                  <option value="">{tt("Alle Vermieter")}</option>
                  {wahl.vermieter.map((v) => <option key={v} value={v}>{v}</option>)}
                </JosanWahl></label>
              <button type="button" className="btn-dark" disabled={!geld || !buch.length}
                title={!geld ? tt(GELD_HINWEIS) : !buch.length ? tt("Keine Mietvorgänge im Filter") : undefined}
                data-anker="material-miete-csv" onClick={exportieren}>⬇ {tt("CSV exportieren")}</button>
            </div>
            {filter.monat && geld && <div className="hint">{tt("Kosten im gewählten Monat: Tagesmiete je Tag und Stück, Wochenmiete je begonnener Woche und Stück (im Monat ihres ersten Tages), Pauschale und Nebenkosten im Monat des Beginns.")}</div>}
            {geld && kautionOffen.length > 0 && (
              <div className="kf-liste mat-miete-kaution-offen" data-anker="material-miete-kaution-offen-liste">
                <div className="lbl">{tt("Kaution offen")} ({kautionOffen.length}) · {euro(kautionOffen.reduce((s, m) => s + kautionStand(m).betrag, 0))}</div>
                {kautionOffen.map((m) => (
                  <div key={m.id} className="kf-item" data-anker="material-miete-kaution-offen-zeile">
                    <div className="kf-item-h"><b className="kf-item-t">{m.bezeichnung}</b><span className="grow" /><b className="tnum">{euro(kautionStand(m).betrag)}</b></div>
                    <div className="fns">{(m.vermieter && m.vermieter.name) || "—"} · {m.baustelle || "—"} · {mieteTag(m.rueckgabeIst) ? `${tt("zurückgegeben am")} ${deTag(m.rueckgabeIst)}` : tt("noch im Einsatz")}</div>
                  </div>
                ))}
              </div>
            )}
            {!buch.length && <div className="hint">{tt(oderLuecke("Keine Mietvorgänge im Filter.", QUELLE.material))}</div>}
            {buch.length > 0 && (
              <div className="tbl-wrap">
                <table className="tbl tbl-karten mat-miete-tabelle">
                  <thead><tr>
                    <th>{tt("Bezeichnung")}</th>{mengeSpalte && <th className="num">{tt("Menge")}</th>}<th>{tt("Vermieter")}</th><th>{tt("Baustelle")}</th><th>{tt("Zeitraum")}</th>
                    <th className="num">{tt("Tage")}</th><th>{tt("Status")}</th>
                    {geld && <th className="num">{tt("Preis")}</th>}{geld && <th className="num">{tt("Nebenkosten")}</th>}
                    {geld && <th className="num">{tt(filter.monat ? "Kosten im Monat" : "Kosten")}</th>}
                  </tr></thead>
                  <tbody>{buch.map((m) => {
                    const kk = mietKosten(m, heute);
                    const st = mieteStatus(m, heute, endeVon(m.baustelle));
                    return (<tr key={m.id} data-status={st}>
                      <td data-label={tt("Bezeichnung")}><b>{m.bezeichnung}</b>{m.vertragNr ? <small> · {m.vertragNr}</small> : null}</td>{mengeSpalte && <td className="num tnum" data-label={tt("Menge")}>{mieteMengeText(m.menge)}</td>}
                      <td data-label={tt("Vermieter")}>{(m.vermieter && m.vermieter.name) || "—"}</td>
                      <td data-label={tt("Baustelle")}>{m.baustelle || "—"}</td>
                      <td data-label={tt("Zeitraum")}>{deTag(m.beginn)} → {mieteTag(m.rueckgabeIst) ? deTag(m.rueckgabeIst) : `${deTag(m.rueckgabeGeplant)} (${tt("geplant")})`}</td>
                      <td className="num tnum" data-label={tt("Tage")}>{kk.tage}</td>
                      <td data-label={tt("Status")}>{tt(MIETE_STATUS_WORT[st])}{m.rueckgabeVon ? <small> · {m.rueckgabeVon}</small> : null}</td>
                      {geld && <td className="num tnum" data-label={tt("Preis")}>{euro(m.preis)} <small>{tt(MIETE_PREIS_WORT[m.preisArt] || "")}{m.preisArt === "pauschal" ? "" : ` ${tt("je Stück")}`}</small></td>}
                      {geld && <td className="num tnum" data-label={tt("Nebenkosten")}>{euro(kk.neben)}{kk.kaution ? <small> · {tt("Kaution")} {euro(kk.kaution)}</small> : null}</td>}
                      {geld && <td className="num tnum" data-label={tt(filter.monat ? "Kosten im Monat" : "Kosten")}><b>{euro(zeilenKosten(m, heute, filter.monat))}</b></td>}
                    </tr>);
                  })}</tbody>
                </table>
              </div>
            )}
            {buch.length > 0 && (
              <div className="mat-miete-summen">
                {[["Je Baustelle", jeBaustelle, "material-miete-summe-baustelle"], ["Je Vermieter", jeVermieter, "material-miete-summe-vermieter"]].map(([titel, zeilen, anker]) => (
                  <div key={titel} className="kf-liste" data-anker={anker}>
                    <div className="lbl">{tt(titel)}</div>
                    {zeilen.map((z) => (
                      <div key={z.name} className="kf-item">
                        <div className="kf-item-h"><b className="kf-item-t">{z.name}</b><span className="grow" />
                          <span className="fns">{z.anzahl} {tt(z.anzahl === 1 ? "Vorgang" : "Vorgänge")}</span>
                          <b className="tnum" title={geld ? undefined : tt(GELD_HINWEIS)}>{betrag(z.kosten)}</b></div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </div>
  );
}

