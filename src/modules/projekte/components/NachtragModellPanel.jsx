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
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { projekteRepository } from "../repository.js";
import { schreibGeste } from "../eingabe.js";
import { nachtragNaechste } from "../nachtrag.js";
import { mengenFuerEntscheid, mengenGenehmigtAnwenden, betragGenehmigtVorschau } from "../trackerStatus.js";
import { modellStand, modellSchritte, ntAntragZuNachtrag, naechsteNtNr, MODELL_STATUS, brutto, preiseFixFuer } from "../nachtragModell.js";
import { LnErfassen, LnRechnungNrFeld, RechnungsSchluesselFeld } from "./LvLosePanel.jsx";   // revue M3 (M2) : les saisies de LosBlock, réutilisées
import { lvRechnungenLesen, lvImportieren, fuerSchirm, modellNachtraege } from "../nachtragModellSchirm.js";
import TrackerCockpit from "./TrackerCockpit.jsx";
import TrackerAlarm from "./TrackerAlarm.jsx";
import TrackerLos from "./TrackerLos.jsx";
import TrackerAntrag from "./TrackerAntrag.jsx";
import TrackerLv from "./TrackerLv.jsx";
import TrackerParameter from "./TrackerParameter.jsx";
import TrackerMengeGenehmigt from "./TrackerMengeGenehmigt.jsx";

const LV_QK = ["projekte", "lv-rechnungen"];
const LEER = { reg: [], zuordnung: {}, nachtraege: [] };
const menge = (x) => (x == null ? "" : (+x).toLocaleString("de-DE", { maximumFractionDigits: 3 }));
const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const ctEuro = (c) => euro((+c || 0) / 100);
const STATUS_CHIP = { [MODELL_STATUS.ENTWURF]: "grau", [MODELL_STATUS.BEANTRAGT]: "orange", [MODELL_STATUS.GENEHMIGT]: "gruen", [MODELL_STATUS.ABGELEHNT]: "rot", [MODELL_STATUS.STORNIERT]: "grau" };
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
      <label style={{ minHeight: 44, display: "inline-flex", alignItems: "center", gap: 8, cursor: darfLeitung ? "pointer" : "default" }}>
        <input type="checkbox" data-testid="nm-schalter-box" checked={an} disabled={!darfLeitung} style={{ width: 22, height: 22 }}
          onChange={(e) => { if (darfLeitung && onSpeichern) onSpeichern({ nachtragModell: !!e.target.checked }); }} />
        {tt("Nachtrag-Modell für dieses Projekt")}
      </label>
      {!darfLeitung && <div className="hint" data-testid="nm-schalter-leitung">{tt("Nur die Leitung schaltet das Nachtrag-Modell ein.")}</div>}
    </div>
  );
}

function Uebersicht({ stand, projekt }) {
  const name = (t) => clean(((projekt.lose || []).find((l) => l && l.id === t.losId) || {}).kurz) || `Los ${t.code}`;
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="tbl" data-testid="nm-uebersicht"><thead><tr>
        <th>{tt("Los")}</th><th className="r">{tt("Entwürfe")}</th><th className="r">{tt("beantragt offen (Anz.)")}</th><th className="r">{tt("davon überfällig")}</th><th className="r">{tt("ohne Position")}</th>
        <th className="r">{tt("genehmigt (Anz.)")}</th><th className="r">{tt("abgelehnt (Anz.)")}</th>
        <th className="r">{tt("Beantragt offen netto")}</th><th className="r">{tt("Genehmigt netto")}</th><th className="r">{tt("Genehmigt brutto")}</th>
      </tr></thead><tbody>
        {stand.lose.map((t) => (
          <tr key={t.losId} data-testid={`nm-uebersicht-${t.losId}`}>
            <td>{name(t)}</td><td className="r tnum">{t.kpi.entwuerfe}</td><td className="r tnum">{t.kpi.beantragtOffen}</td>
            <td className={"r tnum" + (t.kpi.ueberfaellig > 0 ? " trk-rot" : "")}>{t.kpi.ueberfaellig}</td><td className={"r tnum" + (t.kpi.ohnePosition > 0 ? " trk-rot" : "")}>{t.kpi.ohnePosition}</td>
            <td className="r tnum">{t.kpi.genehmigt}</td><td className="r tnum">{t.kpi.abgelehnt}</td>
            <td className="r tnum">{ctEuro(t.kpi.beantragtOffenCt)}</td><td className="r tnum">{ctEuro(t.kpi.genehmigtCt)}</td><td className="r tnum">{ctEuro(t.kpi.genehmigtBruttoCt)}</td>
          </tr>))}
      </tbody></table>
    </div>
  );
}

function Register({ stand, projekt }) {
  const name = (losId) => { const t = stand.lose.find((x) => x.losId === losId) || {}; return clean(((projekt.lose || []).find((l) => l && l.id === losId) || {}).kurz) || `Los ${t.code || ""}`; };
  const tage = (stand.param && stand.param.nachfassenTage) || 14;
  if (!stand.register.length) return <div className="hint" data-testid="nm-register-leer">{tt("Noch kein Nachtrag im Register.")}</div>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="tbl trk-tbl" data-testid="nm-register"><thead><tr>
        <th>{tt("NT-Nr.")}</th><th>{tt("Los")}</th><th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th className="r">{tt("Preis €")}</th>
        <th className="r">{tt("Menge beantragt")}</th><th className="r">{tt("Betrag beantragt netto")}</th><th>{tt("beantragt am")}</th><th>{tt("Status")}</th>
        <th className="r">{tt("Menge genehmigt")}</th><th className="r">{tt("Betrag genehmigt netto")}</th><th className="r">{tt("Budget-Wirkung brutto")}</th><th>{tt("Bemerkung")}</th>
      </tr></thead><tbody>
        {stand.register.map((z) => (
          <tr key={z.schluessel} data-testid="nm-register-zeile" data-status={z.status}>
            <td className="tnum">{z.ntNr}</td><td>{name(z.losId)}</td><td className="tnum">{z.ohnePosition ? <span className="kf-chip rot" data-testid="nm-ohne-position">⚠ {tt("ohne Position")}</span> : z.position}</td><td>{z.kurztext}</td>
            <td className="r tnum">{euro(z.preis)}<div className="fns" data-testid="nm-preis-art">{tt(z.preisFix ? "fest (beim Beantragen)" : "LV-Preis (vorläufig)")}</div></td>
            <td className="r tnum">{menge(z.mengeBeantragt)}</td><td className="r tnum">{ctEuro(z.betragBeantragtCt)}</td><td className="tnum">{tag(z.beantragtAm)}</td>
            <td><span className={"kf-chip " + (STATUS_CHIP[z.status] || "grau")}>{tt(z.status)}</span>
              {z.ueberfaellig && <div><span className="kf-chip rot" data-testid="nm-ueberfaellig">{tt("nachfassen")} ({z.alterTage} {tt("Tage")} &gt; {tage})</span></div>}</td>
            <td className={"r tnum" + (z.mengeFehlt ? " trk-rot" : "")}>{z.status === MODELL_STATUS.GENEHMIGT ? (z.mengeFehlt ? tt("fehlt") : menge(z.mengeGenehmigt)) : ""}</td>
            <td className="r tnum">{ctEuro(z.betragGenehmigtCt)}</td><td className="r tnum">{ctEuro(z.bruttoCt)}</td><td>{z.bemerkung}</td>
          </tr>))}
      </tbody></table>
    </div>
  );
}

export default function NachtragModellPanel({ projekt = {}, darf = false, darfNachtrag = false, darfEntscheiden = false, darfLeitung = false, drole = null,
  akteur = null, toast = null, ansichtStart = "cockpit", modellExtras = null }) {   // modellExtras(n) : les gestes d'aujourd'hui hors du modèle (PDF, Bearbeiten, Zahlung, Nachweis, abgerechnet), rendus par ProjekteBereich avec SES portes
  const q = useQuery({ queryKey: LV_QK, queryFn: lvRechnungenLesen });
  const heute = heuteIso();
  const daten = q.data || LEER;
  const stand = useMemo(() => {
    try { return fuerSchirm(modellStand(projekt, daten, { heute })); } catch (e) { return { fehler: String((e && e.message) || e) }; }   // un calcul qui casse ne fait pas tomber l'écran
  }, [projekt, daten, heute]);
  const [ansicht, setAnsicht] = useState(ansichtStart);
  const [antragLos, setAntragLos] = useState(null);
  const [grund, setGrund] = useState({});        // id du Nachtrag → motif saisi
  const [mengen, setMengen] = useState({});      // id du Nachtrag → Menge genehmigt saisie
  const [laeuft, setLaeuft] = useState(null);
  const melde = (t, art) => { if (toast) toast(t, art); };
  const istGf = rechtOderStandard("nachtrag.entscheiden", drole, ["master", "chefin"]);   // la même règle que la commande nachtragEinreichen
  const alle = daten.nachtraege || [];
  const speichern = async (patch) => (projekt.id ? schreibGeste(() => projekteRepository.aendern(projekt.id, patch, akteur), toast) : false);
  const ok = stand && !stand.fehler;
  const lose = ok ? stand.lose : [];
  const kurz = (t) => `Los ${t.code}`;
  const losVon = (n) => (projekt.lose || []).find((l) => l && `lv:${l.id}` === clean(n && n.ref)) || null;   // D11 : le Los dont le LV fige le prix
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
      const sicher = await frage({ titel: tt("Bist du sicher?"), text: `${ntNr} · ${clean(n.betreff)} — ${betragModell(n)}`,
        details: (mengenGenehmigt ? `${tt("Betrag genehmigt netto")}: ${euro(betragGenehmigtVorschau(n, mengenGenehmigt))}\n\n` : "") + wirkung + (notiz ? `\n\n${tt("Grund der Entscheidung")}: ${notiz}` : ""),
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
  const v = projekt.vertrag || {};
  const c = ok ? stand.cockpit : {};
  const dbAbw = lose.filter((t) => t.kpi.budgetDbAbweichungCt != null && t.kpi.budgetDbAbweichungCt !== 0);

  return (
    <section className="sec nm" data-testid="nachtrag-modell">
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
        {!ok && <div className="hint" role="alert" data-testid="nm-rechenfehler">{tt("Berechnung des Nachtrag-Modells nicht möglich")}: {stand && stand.fehler}</div>}

        {ok && ansicht === "cockpit" && <>
          <TrackerCockpit projekt={projekt} stand={stand} bloecke={lose.map((t) => t.alarm)} onLos={(id) => setAnsicht(`los:${id}`)} />
          <div className="fns" data-testid="nm-cockpit-register">
            {tt("Nachträge")}: {tt("Entwürfe")} {c.entwuerfe} · {tt("beantragt offen")} {c.beantragtOffen} · <span className={c.ueberfaellig > 0 ? "trk-rot" : undefined} data-testid="nm-cockpit-ueberfaellig">{tt("überfällig")} (&gt; {stand.param.nachfassenTage} {tt("Tage")}) {c.ueberfaellig}</span> · {tt("genehmigt")} {c.genehmigt} · {tt("abgelehnt")} {c.abgelehnt}{c.ohnePosition > 0 && <> · <span className="trk-rot" data-testid="nm-cockpit-ohne-position">⚠ {tt("ohne Position")} {c.ohnePosition}</span></>}
          </div>
          <div className="fns" data-testid="nm-cockpit-ln-abweichung">{tt("Bezahlt = Rechnungen brutto ÷ (1 + MwSt.)")} · {tt("LN-Wert × Preis − Rechnung netto (Information)")}: {c.lnWertAbweichungCt > 0 ? "+" : ""}{ctEuro(c.lnWertAbweichungCt)}{c.bezahltZukunft > 0 && <> · <span className="trk-ocker" data-testid="nm-cockpit-zukunft">⚠ {tt("Zahlungsdatum in der Zukunft")}: {c.bezahltZukunft}</span></>}</div>
          {dbAbw.length > 0 && <div className="fns" data-testid="nm-cockpit-budget-db">{tt("Budget DB (Information)")}: {dbAbw.map((t) => `${kurz(t)} ${ctEuro(t.kpi.budgetDbCt)} (${tt("Abweichung")} ${t.kpi.budgetDbAbweichungCt > 0 ? "+" : ""}${ctEuro(t.kpi.budgetDbAbweichungCt)})`).join(" · ")}</div>}
        </>}

        {ok && ansicht === "alarm" && <TrackerAlarm projekt={projekt} daten={daten} heute={heute} an bloecke={lose.map((t) => t.alarm)} darf={darfNachtrag}
          onAktion={({ art, losId }) => { if (art === "beantragen") { setAntragLos(losId); setAnsicht("antrag"); } else if (art === "nachfassen") setAnsicht("nachtraege"); }} />}

        {ok && ansicht === "nachtraege" && <div data-testid="nm-nachtraege">
          <Uebersicht stand={stand} projekt={projekt} />
          <Register stand={stand} projekt={projekt} />
          <div className="hint">{tt("Status Genehmigt + Menge genehmigt → Menge der Position UND Budget des Loses steigen. Beantragt → Alarm-Zentrale „NT läuft – nachfassen“. Der Preis wird beim Beantragen festgeschrieben.")}</div>
          {eintraege.length > 0 && <ul className="kf-liste pj-abstand" data-testid="nm-gesten">
            {eintraege.map((e) => {
              const { n } = e;
              const gesten = modellSchritte(n.status, { stornoAn }).filter((g) => darfNachtrag && (!g.entscheiden || darfEntscheiden));
              const ueber = stand.register.some((z) => z.nachtragId === n.id && z.ueberfaellig);
              return (
                <li key={n.id} className="kf-item-z" data-testid={`nm-nt-${n.id}`} style={{ display: "block", minWidth: 0 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                    <span className="kf-chip grau">{e.ntNr}</span><span className={"kf-chip " + (STATUS_CHIP[e.wort] || "grau")}>{tt(e.wort)}</span>
                    {ueber && <span className="kf-chip rot">{tt("nachfassen")}</span>}
                    <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{clean(n.betreff)}</span><span className="fns tnum" data-testid="nm-betrag">{betragModell(n)}</span>
                  </div>
                  {gesten.some((g) => g.schritte.includes("genehmigt")) && (n.positionen || []).length > 0 && (
                    <details><summary className="linkbtn" style={{ minHeight: 44, display: "flex", alignItems: "center" }}>{tt("Menge genehmigt")}</summary>
                      <TrackerMengeGenehmigt n={n} value={mengen[n.id]} onChange={(m) => setMengen((x) => ({ ...x, [n.id]: m }))} /></details>)}
                  {gesten.some((g) => g.motif) && (
                    <label className="lbl pj-abstand">{tt("Grund der Entscheidung (Pflicht bei Ablehnung und Storno)")}
                      <input type="text" className="inp" data-testid="nm-grund" value={grund[n.id] || ""} onChange={(ev) => setGrund((x) => ({ ...x, [n.id]: ev.target.value }))} /></label>)}
                  {gesten.length > 0 && <div className="kf-lt-akt no-print" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {gesten.map((g) => (
                      <button key={g.nach} type="button" className="btn-ghost sm" style={{ minHeight: 44 }} data-testid="nm-geste" data-id={n.id} data-nach={g.nach}
                        disabled={!!laeuft} onClick={() => geste(e, g)}>→ {tt(GESTE_WORT[g.nach] || g.nach)}</button>))}
                  </div>}
                  {typeof modellExtras === "function" && <details className="no-print" data-testid="nm-mehr"><summary className="linkbtn" aria-label={tt("Weitere Aktionen")} title={tt("Weitere Aktionen")} style={{ minHeight: 44, minWidth: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>…</summary>
                    <div className="kf-lt-akt" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{modellExtras(n)}</div></details>}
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
            <TrackerLos los={(projekt.lose || []).find((l) => l && l.id === t.losId) || {}} t={t} rang={i} param={stand.param} darf={darf} onSpeichern={speichern} />
            {t.ln.some((x) => x.bezahltZukunft) && <div className="hint" data-testid="nm-zahlung-zukunft">⚠ {tt("Zahlungsdatum in der Zukunft")}: {t.ln.filter((x) => x.bezahltZukunft).map((x) => `${x.ln || x.rechnungNr} (${tag(x.bezahltAm)})`).join(", ")} — {tt("zählt als bezahlt, wie im Modell")}</div>}
            {darf && (() => { const appLos = (projekt.lose || []).find((l) => l && l.id === t.losId) || {}; const ohneRe = (appLos.abrufe || []).map((a, j) => [a, j]).filter(([a]) => a && !a.rechnungNr); return (
              <div data-testid="nm-ln-erfassung">
                {ohneRe.length > 0 && <ul className="kf-liste pj-abstand" data-testid="nm-ohne-rechnung">{ohneRe.map(([a, j]) => (
                  <li key={j} className="kf-item-z" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 44 }}><b>{a.ln || `LN ${j + 1}`}</b><span className="fns">{tt("ohne Rechnung")}</span><LnRechnungNrFeld a={a} i={j} onLos={onLos(t.losId)} /></li>))}</ul>}
                <RechnungsSchluesselFeld losId={t.losId} schluessel={appLos.rechnungsSchluessel} onLos={onLos(t.losId)} />
                <LnErfassen los={{ positionen: (appLos.positionen || []).filter(Boolean) }} onSpeichern={(abruf) => onLos(t.losId)((l) => ({ ...l, abrufe: [...(l.abrufe || []), abruf] }))} />
              </div>); })()}
          </div>))}

        {ok && ansicht === "lv" && <>
          <TrackerLv projekt={projekt} darf={darf} onSpeichern={speichern} modell />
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
