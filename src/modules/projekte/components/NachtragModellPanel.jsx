// ============================================================
//  NACHTRAG-MODELL-1203 (M11, 03.12.2026) — les ÉCRANS du Nachtrag pour les projets du modèle du propriétaire
//  (spec : bus travail/M3/NACHTRAG-MODELL-1203.md §1.4–§1.7, §3, §4, §7). Monté par LvLosePanel SEULEMENT sous
//  read_from["projekte:nachtrag_modell_1203"] ET projekt.nachtragModell === true ; clé AUS : jamais peint.
//
//  Une seconde ligne de navigation standard (seg2) : Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los <code>… ·
//  LV · Parameter. Le calcul : nachtragModell.js#modellStand, UNE fois par useMemo. Les vues réutilisent les écrans
//  Tracker* existants (forme de tracker.js), alimentés par le modèle ; rien n'est recalculé ici.
//
//  Écritures : portes existantes seulement — projekteRepository.nachtragErfassen / nachtragStatus (droit `nachtrag`,
//  la décision jugée par la porte avec istGf), projekteRepository.aendern (droit `projekte`). Aucun droit neuf.
//  Le drapeau nachtragModell du projet : la Leitung seule (décision M3, `darfLeitung`).
// ============================================================
import { useMemo, useState } from "react";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // 04.12 (M11)
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { projekteRepository } from "../repository.js";
import { schreibGeste } from "../eingabe.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js"; import { NACHTRAG_KEY } from "../logic.js";
import { nachtragNaechste } from "../nachtrag.js"; import { betreffAnzeige } from "../kandidatenGruppen.js";
import { mengenFuerEntscheid, mengenGenehmigtAnwenden, betragGenehmigtVorschau } from "../trackerStatus.js";
import { modellStand, modellSchritte, ntAntragZuNachtrag, naechsteNtNr, MODELL_STATUS, brutto, preiseFixFuer, modellStatus } from "../nachtragModell.js";
import { LnErfassen, LnRechnungNrFeld, RechnungsSchluesselFeld } from "./LvLosePanel.jsx";   // revue M3 (M2) : les saisies de LosBlock, réutilisées
import AbrufVorschlaege from "./AbrufVorschlaege.jsx"; import AbrufRechnungVorschlag from "./AbrufRechnungVorschlag.jsx"; import { lnAbrufVorschlagAn } from "../../../lib/lv/lnAbrufTabelle.js";   // D1 branché (M10 06.12, clé projekte:ln_abruf_vorschlag_1204, AUS = hier)
import { lvRechnungenLesen, lvImportieren, fuerSchirm, modellNachtraege } from "../nachtragModellSchirm.js";
import TrackerCockpit from "./TrackerCockpit.jsx";
import TrackerAlarm from "./TrackerAlarm.jsx";
import TrackerLos from "./TrackerLos.jsx";
import TrackerAntrag from "./TrackerAntrag.jsx";
import TrackerLv from "./TrackerLv.jsx";
import TrackerParameter from "./TrackerParameter.jsx";
import TrackerMengeGenehmigt from "./TrackerMengeGenehmigt.jsx";
import { nachtragPremiumAn } from "../nachtragPremium1213.js";   // NM 14.12 : projekte:nachtrag_premium_1213 (AUS : rendu d'hier)
import LnStandKarte from "./LnStandKarte.jsx"; import { useLnStandDaten, lnStandFuer } from "../useLnStand.js"; import { lnStandProjekt, modellStandLn } from "../lnStandMassgeblich.js";   // projekte:ln_stand_massgeblich_1211 (AUS : requête fermée, modellStand d'hier)

const LV_QK = ["projekte", "lv-rechnungen"];
const LEER = { reg: [], zuordnung: {}, nachtraege: [] };
const menge = (x) => (x == null ? "" : (+x).toLocaleString("de-DE", { maximumFractionDigits: 3 }));
const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const ctEuro = (c) => euro((+c || 0) / 100);
const STATUS_CHIP = { [MODELL_STATUS.ENTWURF]: "grau", [MODELL_STATUS.BEANTRAGT]: "orange", [MODELL_STATUS.GENEHMIGT]: "gruen", [MODELL_STATUS.ABGELEHNT]: "rot", [MODELL_STATUS.STORNIERT]: "grau" };
const NM_ICON = { [MODELL_STATUS.BEANTRAGT]: "send", [MODELL_STATUS.GENEHMIGT]: "check", [MODELL_STATUS.ABGELEHNT]: "kreuz", [MODELL_STATUS.STORNIERT]: "kreuz" };   // 04.12 (M11) : plus de « → »
const GESTE_WORT = { [MODELL_STATUS.BEANTRAGT]: "beantragen", [MODELL_STATUS.GENEHMIGT]: "genehmigt (Kunde)", [MODELL_STATUS.ABGELEHNT]: "abgelehnt (Kunde)", [MODELL_STATUS.STORNIERT]: "stornieren" };

/** Le bouton « Mengenermittlung importieren (xlsx) » — partagé avec NachtragModellPanel (M11). */
export function LvImportFeld({ onDatei }) {
  return (
    <label className="btn-ghost sm no-print" style={{ minHeight: 44, display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
      {tt("Mengenermittlung importieren (xlsx)")}
      <input type="file" accept=".xlsx,.xls" style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
        onChange={(e) => { onDatei(e.target.files && e.target.files[0]); e.target.value = ""; }} />
    </label>
  );
}


/** La case « Nachtrag-Modell für dieses Projekt » : pose projekt.nachtragModell par la porte aendern ; la Leitung seule. */
export function ModellSchalter({ projekt = {}, darfLeitung = false, onSpeichern = null }) {
  const an = projekt.nachtragModell === true;
  return (
    <div className="no-print pj-abstand" data-testid="nm-schalter">
      <label className={"nm-schalter-l" + (darfLeitung ? " klickbar" : "")}>   {/* 04.12 (M11, M3 a) : case à la taille de la maison, plus 22 px */}
        <input type="checkbox" data-testid="nm-schalter-box" checked={an} disabled={!darfLeitung}
          onChange={(e) => { if (darfLeitung && onSpeichern) onSpeichern({ nachtragModell: !!e.target.checked }); }} />
        {tt("Nachtrag-Modell für dieses Projekt")}
      </label>
      {!darfLeitung && <div className="hint" data-testid="nm-schalter-leitung">{tt("Nur die Leitung schaltet das Nachtrag-Modell ein.")}</div>}
    </div>
  );
}

// 04.12 (M11, M3 « PAS POSABLE » tour 2, points 1-2) : des en-têtes COURTS (libellé entier en title et data-lbl) — le
// tableau tient dans 1280 sans rien cacher ; au téléphone, une ligne par Los (styles/projektFormat.js ⑧).
const Kopf = ({ kurz, lang, r: rechts, mehr }) => <th className={[rechts && "r", mehr && "nm-mehr-sp"].filter(Boolean).join(" ") || undefined} title={tt(lang)}>{tt(kurz)}</th>;
function Uebersicht({ stand, projekt }) {
  const name = (t) => clean(((projekt.lose || []).find((l) => l && l.id === t.losId) || {}).kurz) || `Los ${t.code}`;
  return (
    <div className="nm-tbl-wrap">
      <table className="tbl" data-testid="nm-uebersicht"><thead><tr>
        <Kopf kurz="Los" lang="Los" /><Kopf r kurz="Entwürfe" lang="Entwürfe" /><Kopf r kurz="Beantragt" lang="beantragt offen (Anz.)" /><Kopf r kurz="Überfällig" lang="davon überfällig" /><Kopf r kurz="o. Pos." lang="ohne Position" />
        <Kopf r kurz="Gen." lang="genehmigt (Anz.)" /><Kopf r kurz="Abgel." lang="abgelehnt (Anz.)" />
        <Kopf r kurz="Beantragt netto" lang="Beantragt offen netto" /><Kopf r kurz="Gen. netto" lang="Genehmigt netto" /><Kopf r kurz="Gen. brutto" lang="Genehmigt brutto" />
      </tr></thead><tbody>
        {stand.lose.map((t) => (
          <tr key={t.losId} data-testid={`nm-uebersicht-${t.losId}`}>
            <td data-lbl={tt("Los")}>{name(t)}</td><td className="r tnum" data-lbl={tt("Entwürfe")} data-k={tt("Entw.")}>{t.kpi.entwuerfe}</td><td className="r tnum" data-lbl={tt("beantragt offen (Anz.)")} data-k={tt("offen")}>{t.kpi.beantragtOffen}</td>
            <td className={"r tnum" + (t.kpi.ueberfaellig > 0 ? " trk-rot" : "")} data-lbl={tt("davon überfällig")} data-k={tt("überf.")}>{t.kpi.ueberfaellig}</td><td className={"r tnum" + (t.kpi.ohnePosition > 0 ? " trk-rot" : "")} data-lbl={tt("ohne Position")} data-k={tt("o. Pos.")}>{t.kpi.ohnePosition}</td>
            <td className="r tnum" data-lbl={tt("genehmigt (Anz.)")} data-k={tt("gen.")}>{t.kpi.genehmigt}</td><td className="r tnum" data-lbl={tt("abgelehnt (Anz.)")} data-k={tt("abgel.")}>{t.kpi.abgelehnt}</td>
            <td className="r tnum" data-lbl={tt("Beantragt offen netto")} data-k={tt("offen")}>{ctEuro(t.kpi.beantragtOffenCt)}</td><td className="r tnum nm-ue-gen" data-lbl={tt("Genehmigt netto")} data-k={tt("genehmigt")}>{ctEuro(t.kpi.genehmigtCt)}</td><td className="r tnum" data-lbl={tt("Genehmigt brutto")} data-k={tt("brutto")}>{ctEuro(t.kpi.genehmigtBruttoCt)}</td>
          </tr>))}
      </tbody></table>
    </div>
  );
}

// 04.12 (M11, M3 tour 2, points 1, 2 et 4) : au bureau un tableau de 9 colonnes + ⌄ ; Preis, beantragt am, brutto,
// Bemerkung ET les gestes d'aujourd'hui d'un NT sans décision en cours (« … » = modellExtras) se déplient sous la ligne —
// plus de liste NT en doublon sous le tableau. Au téléphone (≤ 620 px) : une carte par ligne (NT-Nr + Status en tête,
// Los · Position, Kurztext, montant à droite), le reste derrière le même ⌄.
function Register({ stand, projekt, extras = null }) {
  const [auf, setAuf] = useState(() => new Set());
  const name = (losId) => { const t = stand.lose.find((x) => x.losId === losId) || {}; return clean(((projekt.lose || []).find((l) => l && l.id === losId) || {}).kurz) || `Los ${t.code || ""}`; };
  const tage = (stand.param && stand.param.nachfassenTage) || 14;
  if (!stand.register.length) return <div className="hint" data-testid="nm-register-leer">{tt("Noch kein Nachtrag im Register.")}</div>;
  const kippen = (k) => setAuf((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const gesehen = new Set();
  return (
    <div className="nm-tbl-wrap">
      <table className="tbl trk-tbl" data-testid="nm-register"><thead><tr>
        <Kopf kurz="NT-Nr." lang="NT-Nr." /><Kopf kurz="Los" lang="Los" /><Kopf kurz="Pos." lang="Position" /><Kopf kurz="Kurztext" lang="Kurztext" /><Kopf r mehr kurz="Preis €" lang="Preis €" />
        <Kopf r kurz="Menge" lang="Menge beantragt" /><Kopf r kurz="Betrag" lang="Betrag beantragt netto" /><Kopf mehr kurz="beantragt am" lang="beantragt am" /><Kopf kurz="Status" lang="Status" />
        <Kopf r kurz="Menge gen." lang="Menge genehmigt" /><Kopf r kurz="Betrag gen." lang="Betrag genehmigt netto" /><Kopf r mehr kurz="Budget-Wirkung brutto" lang="Budget-Wirkung brutto" /><Kopf mehr kurz="Bemerkung" lang="Bemerkung" />
        <th className="nm-auf" aria-label={tt("Details")} />
      </tr></thead><tbody>
        {stand.register.map((z) => {
          const erste = !gesehen.has(z.nachtragId); gesehen.add(z.nachtragId);
          const mehr = erste && typeof extras === "function" ? extras(z.nachtragId) : null;
          const offen = auf.has(z.schluessel);
          return [
          <tr key={z.schluessel} data-testid="nm-register-zeile" data-status={z.status} className={offen ? "nm-offen" : undefined}>
            <td className="tnum" data-lbl={tt("NT-Nr.")}>{z.ntNr}</td><td data-lbl={tt("Los")}>{name(z.losId)}</td><td className="tnum" data-lbl={tt("Position")}>{z.ohnePosition ? <span className="kf-chip rot" data-testid="nm-ohne-position">{tt("ohne Position")}</span> : z.position}</td><td data-lbl={tt("Kurztext")}>{z.kurztext}</td>
            <td className="r tnum nm-mehr-sp" data-lbl={tt("Preis €")}>{euro(z.preis)}<div className="fns" data-testid="nm-preis-art">{tt(z.preisFix ? "fest (beim Beantragen)" : "LV-Preis (vorläufig)")}</div></td>
            <td className="r tnum" data-lbl={tt("Menge beantragt")}>{menge(z.mengeBeantragt)}</td><td className="r tnum" data-lbl={tt("Betrag beantragt netto")}>{ctEuro(z.betragBeantragtCt)}</td><td className="tnum nm-mehr-sp" data-lbl={tt("beantragt am")}>{tag(z.beantragtAm)}</td>
            <td data-lbl={tt("Status")}><span className={"kf-chip " + (STATUS_CHIP[z.status] || "grau")}>{tt(z.status)}</span>
              {z.auto && <div><span className="kf-chip blau" data-testid="nm-auto" title={tt("Aus gesendeten LN berechnet, noch nicht gespeichert")}>{tt("automatisch aus LN")}</span></div>}{/* ln_stand_massgeblich_1211 : AUS, jamais de z.auto */}
              {z.ueberfaellig && <div><span className="kf-chip rot" data-testid="nm-ueberfaellig">{tt("nachfassen")} ({z.alterTage} {tt("Tage")} &gt; {tage})</span></div>}</td>
            <td className={"r tnum" + (z.mengeFehlt ? " trk-rot" : "")} data-lbl={tt("Menge genehmigt")}>{z.status === MODELL_STATUS.GENEHMIGT ? (z.mengeFehlt ? tt("fehlt") : menge(z.mengeGenehmigt)) : ""}</td>
            <td className="r tnum" data-lbl={tt("Betrag genehmigt netto")}>{ctEuro(z.betragGenehmigtCt)}</td><td className="r tnum nm-mehr-sp" data-lbl={tt("Budget-Wirkung brutto")}>{ctEuro(z.bruttoCt)}</td><td className="nm-mehr-sp" data-lbl={tt("Bemerkung")}>{z.bemerkung}</td>
            <td className="nm-auf"><button type="button" className="btn-ghost sm pj-reg-knopf" aria-expanded={offen} aria-label={tt("Details")} title={tt("Details")} onClick={() => kippen(z.schluessel)}><span className="pj-reg-chev" aria-hidden="true" /></button></td>
          </tr>,
          offen && <tr key={z.schluessel + ":d"} className="nm-detail"><td colSpan={14}>
            <dl className="pj-reg-dl">
              <div><dt>{tt("Preis €")}</dt><dd className="tnum">{euro(z.preis)} · {tt(z.preisFix ? "fest (beim Beantragen)" : "LV-Preis (vorläufig)")}</dd></div>
              <div><dt>{tt("beantragt am")}</dt><dd className="tnum">{tag(z.beantragtAm) || "—"}</dd></div>
              <div><dt>{tt("Budget-Wirkung brutto")}</dt><dd className="tnum">{ctEuro(z.bruttoCt)}</dd></div>
              <div className="pj-reg-dl-breit"><dt>{tt("Bemerkung")}</dt><dd>{z.bemerkung || "—"}</dd></div>
            </dl>
            {mehr && <div className="kf-lt-akt no-print nm-akt" data-testid="nm-mehr">{mehr}</div>}</td></tr>,
        ]; })}
      </tbody></table>
    </div>
  );
}

export default function NachtragModellPanel({ projekt = {}, darf = false, darfNachtrag = false, darfEntscheiden = false, darfLeitung = false, drole = null,
  akteur = null, toast = null, ansichtStart = "cockpit", modellExtras = null }) {   // modellExtras(n) : les gestes d'aujourd'hui hors du modèle (PDF, Bearbeiten, Zahlung, Nachweis, abgerechnet), rendus par ProjekteBereich avec SES portes
  const q = useQuery({ queryKey: LV_QK, queryFn: lvRechnungenLesen });
  const heute = heuteIso();
  const daten = q.data || LEER;
  const lnDaten = useLnStandDaten(lnStandProjekt(projekt)); const lnRecs = useMemo(() => lnStandFuer(projekt, lnDaten), [projekt, lnDaten]);   // ln_stand_massgeblich_1211 : AUS → null
  const stand = useMemo(() => {
    try { return fuerSchirm(lnRecs ? modellStandLn(projekt, daten, { heute, records: lnRecs }) : modellStand(projekt, daten, { heute })); } catch (e) { return { fehler: String((e && e.message) || e) }; }   // un calcul qui casse ne fait pas tomber l'écran
  }, [projekt, daten, heute, lnRecs]);
  const [ansicht, setAnsicht] = useState(ansichtStart);
  const [antragLos, setAntragLos] = useState(null);
  const [grund, setGrund] = useState({});        // id du Nachtrag → motif saisi
  const [mengen, setMengen] = useState({});      // id du Nachtrag → Menge genehmigt saisie
  const [laeuft, setLaeuft] = useState(null);
  const melde = (t, art) => { if (toast) toast(t, art); };
  const istGf = rechtOderStandard("nachtrag.entscheiden", drole, ["master", "chefin"]);   // la même règle que la commande nachtragEinreichen
  const alle = daten.nachtraege || [];
  const speichern = async (patch) => (projekt.id ? schreibGeste(() => projekteRepository.aendern(projekt.id, patch, akteur), toast) : false);
  const ungelesen = q.isError || !!leseFehlerFuer(["state:rechnreg", RECHNUNG_ZUORDNUNG_KEY, NACHTRAG_KEY]); const ok = !ungelesen && stand && !stand.fehler;   // P1 (23.12) : non lu ≠ « 0 € bezahlt, alles OK »
  const lose = ok ? stand.lose : [];
  const kurz = (t) => `Los ${t.code}`;
  const losVon = (n) => (projekt.lose || []).find((l) => l && `lv:${l.id}` === clean(n && n.ref)) || null;   // D11 : le Los dont le LV fige le prix
  // revue M3 13:38 (a)(b) : la carte de décision lit Kurztext et prix au LV du Los, comme le registre du dessus
  // (Entwurf → prix du LV ; dès Beantragt → le prix figé de la position, sinon celui du LV). Vue seulement, rien n'est écrit.
  const kartenSicht = (n) => {
    const los = losVon(n); const nk = (x) => clean(x).replace(/\.+$/, "");
    const lv = new Map(((los && los.positionen) || []).filter(Boolean).map((p) => [nk(p.nr), p]));
    const entwurf = modellStatus(n && n.status) === MODELL_STATUS.ENTWURF;
    return { ...n, positionen: ((n && n.positionen) || []).map((p) => { const q = p && lv.get(nk(p.nr)); if (!q) return p;
      const zahl = p.preis !== "" && p.preis != null && Number.isFinite(+p.preis);
      return { ...p, kurztext: clean(q.kurztext) || p.kurztext, preis: entwurf || !zahl ? q.preis : p.preis }; }) };
  };
  const onLos = (id) => (fn) => speichern((p) => ({ lose: (p.lose || []).map((l) => (l && l.id === id ? fn(l) : l)) }));
  // revue M3 (9) : un NT encore en cours (Entwurf ou Beantragt) pour ce Los → avertissement, SANS blocage.
  const laufendFuer = (losId) => (losId ? alle.filter((x) => x && clean(x.ref) === `lv:${losId}` && ["erfasst", "pruefung", "eingereicht"].includes(x.status)) : []);
  // Le montant d'un Nachtrag = celui du MODÈLE (Σ des lignes du registre : genehmigt s'il l'est, sinon beantragt, au prix figé D11), jamais `n.betrag` saisi à part.
  const betragModell = (n) => euro(((ok && stand.register) || []).filter((z) => z.nachtragId === n.id).reduce((s, z) => s + (z.status === MODELL_STATUS.GENEHMIGT ? z.betragGenehmigtCt : z.betragBeantragtCt), 0) / 100);

  // D13 : un geste = ses pas du circuit d'aujourd'hui, en série, par la porte nachtragStatus.
  const geste = async (eintrag, g) => {
    const { n, ntNr } = eintrag; if (laeuft) return;
    const notiz = clean(grund[n.id]);
    if (g.motif && !notiz) { melde(tt(g.nach === MODELL_STATUS.STORNIERT ? "Eine Stornierung braucht ihren Grund." : "Eine Ablehnung braucht ihren Grund."), "err"); return; }
    let mengenGenehmigt = null;
    if (g.schritte.includes("genehmigt") && (n.positionen || []).length) {
      mengenGenehmigt = mengenFuerEntscheid(n, mengen[n.id]);
      try { mengenGenehmigtAnwenden(n, mengenGenehmigt); } catch (e) { melde(String((e && e.message) || e), "err"); return; }
    }
    if (g.entscheiden) {
      const wirkung = g.nach === MODELL_STATUS.GENEHMIGT ? tt("Menge und Budget des Loses steigen um die genehmigte Menge.")
        : g.nach === MODELL_STATUS.ABGELEHNT ? tt("Der Nachtrag zählt nur noch als abgelehnt.") : tt("Der genehmigte Nachtrag wird storniert: Menge und Budget des Loses sinken wieder.");
      const sicher = await frage({ titel: tt("Bist du sicher?"), text: `${clean(n.betreff).startsWith(ntNr) ? clean(n.betreff) : `${ntNr} · ${betreffAnzeige(clean(n.betreff))}`} — ${betragModell(n)}`,
        details: (mengenGenehmigt ? `${tt("Betrag genehmigt netto")}: ${euro(betragGenehmigtVorschau(kartenSicht(n), mengenGenehmigt))}\n\n` : "") + wirkung + (notiz ? `\n\n${tt("Grund der Entscheidung")}: ${notiz}` : ""),
        gefahr: g.nach !== MODELL_STATUS.GENEHMIGT, okLabel: tt(GESTE_WORT[g.nach] || g.nach) });
      if (!sicher) return;
    }
    setLaeuft(n.id);
    try {
      for (let i = 0; i < g.schritte.length; i++) {
        const s = g.schritte[i], letzter = i === g.schritte.length - 1;
        await projekteRepository.nachtragStatus(n.id, s, akteur, letzter ? notiz : "", { istGf, ...(s === "genehmigt" && mengenGenehmigt ? { mengenGenehmigt } : {}), ...(s === "eingereicht" ? { preiseFix: preiseFixFuer(n, losVon(n)) } : {}) });
      }
      melde(`${tt("Gespeichert ✓")} · ${ntNr} → ${tt(g.nach)}`);
      setGrund((x) => ({ ...x, [n.id]: "" })); setMengen((x) => ({ ...x, [n.id]: undefined }));
    } catch (e) { melde(String((e && e.message) || e), "err"); }
    setLaeuft(null);
  };

  // D10 : le NT-Antrag ÉCRIT au registre — nachtragErfassen, puis Prüfung → eingereicht (« Beantragt »), n° NT-<Los>-NNN.
  const uebernehmen = async ({ antrag, los, nrKunde, crid }) => {
    const t = lose.find((x) => x.losId === los.id) || {};
    const neu = ntAntragZuNachtrag({ projektId: projekt.id, los, rang: t.rang || 0, antrag, nachtraege: alle });
    if (!neu) throw new Error(tt("Mindestens eine Menge NT eintragen."));
    const { ntNr, ...eintrag } = neu; void ntNr;
    const n = await projekteRepository.nachtragErfassen({ ...eintrag, nrKunde, clientRequestId: crid }, akteur);
    const weg = modellSchritte(n.status).find((g) => g.nach === MODELL_STATUS.BEANTRAGT);
    for (const s of (weg ? weg.schritte : [])) await projekteRepository.nachtragStatus(n.id, s, akteur, "", { istGf, ...(s === "eingereicht" ? { preiseFix: preiseFixFuer(n, los) } : {}) });
    return n;
  };
  const nrVorschau = (losId, gespeichert) => {
    const i = (projekt.lose || []).filter(Boolean).findIndex((l) => l.id === losId); if (i < 0) return null;
    if (gespeichert) { const e = modellNachtraege(projekt, alle).find((x) => x.n.id === gespeichert.id); return e ? e.ntNr : null; }
    return naechsteNtNr(projekt.lose.filter(Boolean)[i], i, alle);
  };

  const ansichten = [["cockpit", tt("Cockpit")], ["alarm", tt("Alarm-Zentrale")], ["nachtraege", tt("Nachträge")], ["antrag", tt("NT-Antrag")],
    ...lose.map((t) => [`los:${t.losId}`, kurz(t)]), ["lv", tt("LV")], ["parameter", tt("Parameter")]];
  const stornoAn = nachtragNaechste("genehmigt").includes("storniert");
  const eintraege = ok ? modellNachtraege(projekt, alle) : [];
  const v = projekt.vertrag || {}; const prem = nachtragPremiumAn();   // NM 14.12 : projekte:nachtrag_premium_1213
  const c = ok ? stand.cockpit : {};
  const dbAbw = lose.filter((t) => t.kpi.budgetDbAbweichungCt != null && t.kpi.budgetDbAbweichungCt !== 0);

  return (
    <section className={prem ? "sec nm nm-p13" : "sec nm"} data-testid="nachtrag-modell">
      <div className="sec-h"><span className="sec-t">{tt("Nachtrag-Modell")}</span>
        {ok && <span className="fns">{tt("Stand")} {tag(heute)} · {tt("Beträge netto")}</span>}</div>
      <div className="sec-b" style={{ minWidth: 0 }}>
        {/* 04.12.2026 · M11 PROJEKT-FORMAT-1204 (cahier M3) : le contexte du contrat en ligne de méta sous le titre (le Kunde
            en tête, puis Vergabe-Nr., puis la Maßnahme), et les onglets de la maison (soulignés, jamais tronqués). */}
        {(v.auftraggeber || v.vergabeNr || v.massnahme) && <div className="nm-kontext" data-testid="nm-kontext">
          {v.auftraggeber && <span className="nm-kontext-kunde">{v.auftraggeber}</span>}
          {v.vergabeNr && <span>{tt("Vergabe-Nr.")} {v.vergabeNr}</span>}
          {v.massnahme && <span>{v.massnahme}</span>}
        </div>}
        <div className="nm-reiter no-print" role="tablist" aria-label={tt("Nachtrag-Modell")} data-testid="nm-ansichten">
          {ansichten.map(([id, wort]) => (
            <button key={id} type="button" role="tab" aria-selected={ansicht === id} className={ansicht === id ? "on" : ""}
              data-testid={`nm-ansicht-${id}`} onClick={() => setAnsicht(id)}>{wort}</button>
          ))}
        </div>
        {ungelesen ? <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("Rechnungen und Nachträge nicht gelesen — Budget, Rest und Alarm nicht berechnet")} /> : !ok && <div className="hint" role="alert" data-testid="nm-rechenfehler">{tt("Berechnung des Nachtrag-Modells nicht möglich")}: {stand && stand.fehler}</div>}

        {ok && ansicht === "cockpit" && <>
          <TrackerCockpit projekt={projekt} stand={stand} bloecke={lose.map((t) => t.alarm)} onLos={(id) => setAnsicht(`los:${id}`)} />
          {stand.lnStand && <LnStandKarte lnStand={stand.lnStand} versandGelesen={!lnDaten || lnDaten.versandGelesen !== false} />}
          <div className="fns" data-testid="nm-cockpit-register">
            {tt("Nachträge")}: {tt("Entwürfe")} {c.entwuerfe} · {tt("beantragt offen")} {c.beantragtOffen} · <span className={c.ueberfaellig > 0 ? "trk-rot" : undefined} data-testid="nm-cockpit-ueberfaellig">{tt("überfällig")} (&gt; {stand.param.nachfassenTage} {tt("Tage")}) {c.ueberfaellig}</span> · {tt("genehmigt")} {c.genehmigt} · {tt("abgelehnt")} {c.abgelehnt}{c.ohnePosition > 0 && <> · <span className="trk-rot" data-testid="nm-cockpit-ohne-position">⚠ {tt("ohne Position")} {c.ohnePosition}</span></>}
          </div>
          <div className="fns" data-testid="nm-cockpit-ln-abweichung">{tt("Bezahlt = Rechnungen brutto ÷ (1 + MwSt.)")} · {tt("LN-Wert × Preis − Rechnung netto (Information)")}: {c.lnWertAbweichungCt > 0 ? "+" : ""}{ctEuro(c.lnWertAbweichungCt)}{c.bezahltZukunft > 0 && <> · <span className="trk-ocker" data-testid="nm-cockpit-zukunft">⚠ {tt("Zahlungsdatum in der Zukunft")}: {c.bezahltZukunft}</span></>}</div>
          {dbAbw.length > 0 && <div className="fns" data-testid="nm-cockpit-budget-db">{tt("Budget DB (Information)")}: {dbAbw.map((t) => `${kurz(t)} ${ctEuro(t.kpi.budgetDbCt)} (${tt("Abweichung")} ${t.kpi.budgetDbAbweichungCt > 0 ? "+" : ""}${ctEuro(t.kpi.budgetDbAbweichungCt)})`).join(" · ")}</div>}
        </>}

        {ok && ansicht === "alarm" && <TrackerAlarm projekt={projekt} daten={daten} heute={heute} an bloecke={lose.map((t) => t.alarm)} darf={darfNachtrag}
          onAktion={({ art, losId }) => { if (art === "beantragen") { setAntragLos(losId); setAnsicht("antrag"); } else if (art === "nachfassen") setAnsicht("nachtraege"); }} />}

        {ok && ansicht === "nachtraege" && <div data-testid="nm-nachtraege" className="nm-nachtraege">
          {/* 04.12 (M11, M3 tour 2, points 3-5) : l'aide repliée ; une CARTE par NT à décider (en-tête Nr · Status · Betreff ·
              montant ; Menge genehmigt et Grund sur une ligne ; UNE action principale, la secondaire, le reste dans « … ») ;
              les NT sans décision en cours n'ont plus de liste en doublon — leurs gestes vivent dans le ⌄ du registre. */}
          <details className="pj-hilfe"><summary className="pj-hilfe-k"><LinienIcon name="info" size={16} />{tt("So funktioniert's")}</summary>
            <div className="hint">{tt("Status Genehmigt + Menge genehmigt → Menge der Position UND Budget des Loses steigen. Beantragt → Alarm-Zentrale „NT läuft – nachfassen“. Der Preis wird beim Beantragen festgeschrieben.")}</div></details>
          <Uebersicht stand={stand} projekt={projekt} />
          <Register stand={stand} projekt={projekt} extras={typeof modellExtras === "function" ? (id) => { const e = eintraege.find((x) => x.n.id === id); if (!e) return null; const g = modellSchritte(e.n.status, { stornoAn }).filter((x) => darfNachtrag && (!x.entscheiden || darfEntscheiden)); return g.length ? null : modellExtras(e.n); } : null} />
          {eintraege.some((e) => modellSchritte(e.n.status, { stornoAn }).some((g) => darfNachtrag && (!g.entscheiden || darfEntscheiden))) && <ul className="nm-karten" data-testid="nm-gesten">
            {eintraege.map((e) => {
              const { n } = e;
              const gesten = modellSchritte(n.status, { stornoAn }).filter((g) => darfNachtrag && (!g.entscheiden || darfEntscheiden));
              if (!gesten.length) return null;
              const ueber = stand.register.some((z) => z.nachtragId === n.id && z.ueberfaellig);
              const prim = gesten.find((g) => g.nach === MODELL_STATUS.GENEHMIGT || g.nach === MODELL_STATUS.BEANTRAGT);
              const sek = gesten.find((g) => g !== prim && g.nach === MODELL_STATUS.ABGELEHNT);
              const rest = gesten.filter((g) => g !== prim && g !== sek);
              const knopf = (g, art) => (
                <button key={g.nach} type="button" className={art} data-testid="nm-geste" data-id={n.id} data-nach={g.nach}
                  disabled={!!laeuft} onClick={() => geste(e, g)}><LinienIcon name={NM_ICON[g.nach] || "punkt"} size={16} />{tt(GESTE_WORT[g.nach] || g.nach)}</button>);
              const mitMenge = gesten.some((g) => g.schritte.includes("genehmigt")) && (n.positionen || []).length > 0;
              const mitGrund = gesten.some((g) => g.motif);
              return (
                <li key={n.id} className="kf-item nm-karte" data-testid={`nm-nt-${n.id}`}>
                  <div className="nm-karte-kopf">
                    <span className="kf-chip grau">{e.ntNr}</span><span className={"kf-chip " + (STATUS_CHIP[e.wort] || "grau")}>{tt(e.wort)}</span>
                    {ueber && <span className="kf-chip rot">{tt("nachfassen")}</span>}
                    <span className="nm-karte-t">{betreffAnzeige(clean(n.betreff))}</span><b className="nm-karte-betrag tnum" data-testid="nm-betrag">{betragModell(n)}</b>
                  </div>
                  {(mitMenge || mitGrund) && <div className="nm-karte-felder">
                    {mitMenge && <TrackerMengeGenehmigt n={kartenSicht(n)} value={mengen[n.id]} onChange={(m) => setMengen((x) => ({ ...x, [n.id]: m }))} />}
                    {mitGrund && <label className="nm-grund-l"><span className="lbl">{tt("Grund der Entscheidung")}</span>
                      <input type="text" className="inp" data-testid="nm-grund" value={grund[n.id] || ""} onChange={(ev) => setGrund((x) => ({ ...x, [n.id]: ev.target.value }))} />
                      <span className="fns">{tt("Pflicht bei Ablehnung und Storno")}</span></label>}
                  </div>}
                  <div className="kf-lt-akt no-print nm-akt">
                    {prim && knopf(prim, "btn-dark sm")}
                    {sek && knopf(sek, "btn-ghost sm")}
                    {(rest.length > 0 || typeof modellExtras === "function") && <details className="nm-mehr-d" data-testid={typeof modellExtras === "function" ? "nm-mehr" : undefined}>
                      <summary className="btn-ghost sm" aria-label={tt("Weitere Aktionen")} title={tt("Weitere Aktionen")}>…</summary>
                      <div className="nm-mehr-menue">{rest.map((g) => knopf(g, "btn-ghost sm"))}{typeof modellExtras === "function" && modellExtras(n)}</div></details>}
                  </div>
                </li>);
            })}
          </ul>}
        </div>}

        {ok && ansicht === "antrag" && lose.length > 0 && laufendFuer(antragLos || lose[0].losId).length > 0 && <div className="hint" role="status" data-testid="nm-antrag-laeuft">⚠ {tt("Für dieses Los läuft bereits ein Nachtrag")}: {laufendFuer(antragLos || lose[0].losId).map((x) => { const e = eintraege.find((y) => y.n.id === x.id); return `${e ? e.ntNr : clean(x.nr)} (${tt(MODELL_STATUS[x.status === "eingereicht" ? "BEANTRAGT" : "ENTWURF"])})`; }).join(", ")} — {tt("nachfassen oder trotzdem einen neuen beantragen")}.</div>}
        {ok && ansicht === "antrag" && (lose.length
          ? <TrackerAntrag key={antragLos || "erst"} onLos={setAntragLos} projekt={projekt} losId={antragLos || ""} param={stand.param}
            lose={(projekt.lose || []).filter(Boolean).map((los) => ({ los, losT: lose.find((x) => x.losId === los.id) })).filter((x) => x.losT)}
            nachtraege={alle} akteur={akteur} darf={darfNachtrag} toast={toast} onGeaendert={() => q.refetch && q.refetch()}
            onUebernehmen={uebernehmen} nrVorschau={nrVorschau} />
          : <div className="hint">{tt("Noch kein LV. Mengenermittlung (xlsx) importieren: ein Blatt je Los.")}</div>)}

        {ok && lose.map((t, i) => ansicht === `los:${t.losId}` && (
          <div key={t.losId} data-testid={`nm-los-${t.losId}`}>
            {(t.bestellNr || (t.zeitraum && t.zeitraum.von)) && <div className="fns">{t.bestellNr ? `${tt("Bestell-Nr.")} ${t.bestellNr}` : ""}{t.bestellNr && t.zeitraum && t.zeitraum.von ? " · " : ""}{t.zeitraum && t.zeitraum.von ? `${tt("Zeitraum")} ${tag(t.zeitraum.von)} – ${tag(t.zeitraum.bis)}` : ""}</div>}
            <TrackerLos los={(projekt.lose || []).find((l) => l && l.id === t.losId) || {}} t={t} rang={i} param={stand.param} darf={darf} onSpeichern={speichern} premium={prem} />
            {stand.lnStand && <LnStandKarte lnStand={stand.lnStand} losId={t.losId} positionen={((projekt.lose || []).find((l) => l && l.id === t.losId) || {}).positionen} soll={Object.fromEntries(t.positionen.map((x) => [x.nr, x.gesamt]))} versandGelesen={!lnDaten || lnDaten.versandGelesen !== false} />}
            {t.ln.some((x) => x.bezahltZukunft) && <div className="hint" data-testid="nm-zahlung-zukunft">⚠ {tt("Zahlungsdatum in der Zukunft")}: {t.ln.filter((x) => x.bezahltZukunft).map((x) => `${x.ln || x.rechnungNr} (${tag(x.bezahltAm)})`).join(", ")} — {tt("zählt als bezahlt, wie im Modell")}</div>}
            {darf && (() => { const appLos = (projekt.lose || []).find((l) => l && l.id === t.losId) || {}; const ohneRe = (appLos.abrufe || []).map((a, j) => [a, j]).filter(([a]) => a && !a.rechnungNr); return (
              <div data-testid="nm-ln-erfassung">
                {ohneRe.length > 0 && <ul className="kf-liste pj-abstand" data-testid="nm-ohne-rechnung">{ohneRe.map(([a, j]) => (
                  <li key={j} className="kf-item-z" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 44 }}><b>{a.ln || `LN ${j + 1}`}</b><span className="fns">{tt("ohne Rechnung")}</span><AbrufRechnungVorschlag a={a} projektId={projekt.id} onLos={onLos(t.losId)} /><LnRechnungNrFeld a={a} i={j} onLos={onLos(t.losId)} /></li>))}</ul>}
                <RechnungsSchluesselFeld losId={t.losId} schluessel={appLos.rechnungsSchluessel} onLos={onLos(t.losId)} />
                {lnAbrufVorschlagAn() && <AbrufVorschlaege projekt={projekt} losId={t.losId} positionen={(appLos.positionen || []).filter(Boolean)} onLos={onLos(t.losId)} />}
                <LnErfassen premium={prem} los={{ positionen: (appLos.positionen || []).filter(Boolean) }} onSpeichern={(abruf) => onLos(t.losId)((l) => ({ ...l, abrufe: [...(l.abrufe || []), abruf] }))} />
              </div>); })()}
          </div>))}

        {ok && ansicht === "lv" && <>
          <TrackerLv projekt={projekt} darf={darf} onSpeichern={speichern} modell premium={prem} />
          {darf && <LvImportFeld onDatei={(f) => lvImportieren(f, { speichern, melde, an: true })} />}
        </>}

        {ok && ansicht === "parameter" && <>
          {(darf || darfLeitung) && <ModellSchalter projekt={projekt} darfLeitung={darfLeitung} onSpeichern={speichern} />}
          <TrackerParameter projekt={projekt} nachtraege={alle} darf={darf} onSpeichern={speichern} modell zahlen={ok ? Object.fromEntries(lose.map((t) => [t.losId, { lvNetto: t.kpi.lvNetto, lvBrutto: brutto(t.kpi.lvNettoCt, stand.param.mwst) / 100, ntRegisterNetto: t.kpi.genehmigtCt / 100 }])) : null} />
        </>}
      </div>
    </section>
  );
}
