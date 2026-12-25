// ============================================================
//  LeitstandZuordnung — le KRAFTSTOFF-Manager rattache les Tankbelege à une
//  Baustelle DANS SON PROFIL (Wortlaut 18.07 §111) :
//    (a) MANUELLE  — choisir le Baustellenkasten (+ note) ;
//    (b) AUTOMATIQUE — reprendre le Vorschlag issu de la conso du « Mitarbeiter
//        mit Auto » de la Schicht (schichtId → Baustelle du bloc / nom du trajet) ;
//    · BESONDERE FAHRTEN non rattachables → PAUSCHALISIERT (Kosten répartis sur
//      toutes les Baustellen) — mais restent manuellement zuordenbar (override).
//  Le statut de rattachement est visible par Tankbeleg. La Zuordnung persiste
//  dans le même sidecar `state:tankbelegzuordnung` que le LN-Management et le
//  Baustellenkasten (une seule source) via onZuordnen/onAufheben (câblés au
//  niveau legacy avec le repository partagé).
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { useMemo, useState } from "react"; import { leerSatz, LUECKE_TEXT, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { tankbelegeLeitstand } from "../logic.js";
import DateiLink from "./DateiLink.jsx";
import { auditFix1208An } from "../../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (C5, clé fuhrpark:audit_fix_1208)
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import { zuordnungVorwahl, ZUORDNUNG_WAEHLEN } from "../zuordnungVorwahl.js";   // BA-05 F-01

const STATUS_META = {
  manuell:  { farbe: "gruen",  ic: "🛠", label: "manuell zugeordnet" },
  auto:     { farbe: "blau",   ic: "🔗", label: "automatisch (Schicht)" }, ausZiel: { farbe: "blau", ic: "🔗", label: "automatisch (Ziel der Fahrt)" },
  automatisch: { farbe: "blau", ic: "🔗", label: "automatisch zugeordnet" },   // R3.4 K3 : « manuell » seulement après un vrai geste
  pauschal: { farbe: "orange", ic: "Σ",  label: "pauschal (alle Baustellen)" },
  offen:    { farbe: "rot",    ic: "○",  label: "ohne Zuordnung" },
};

export default function LeitstandZuordnung({ wochenFilter = null, lt, kaesten = [], zuordnung = {}, onZuordnen, onAufheben, toast }) {
  const [pickFor, setPickFor] = useState(null);   // belegId ciblé par le panneau
  const [pickKey, setPickKey] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const liste = useMemo(
    () => tankbelegeLeitstand({ anfragen: lt.anfragen, zuordnung, kaesten }),
    [lt.anfragen, zuordnung, kaesten]);

  const gruppen = useMemo(() => {
    const g = { offen: [], auto: [], pauschal: [], manuell: [] };
    for (const t of liste) (g[t.status] || g.offen).push(t);
    return g;
  }, [liste]);

  // Pauschal (Wortlaut 18.07) : somme des Besondere-Fahrt-Belege non rattachables,
  // répartie à parts égales sur TOUS les Baustellenkästen.
  const pausch = useMemo(() => {
    const ct = gruppen.pauschal.reduce((s, t) => s + Math.round((+t.betrag || 0) * 100), 0);
    const n = kaesten.length;
    return { summe: ct / 100, anzahl: gruppen.pauschal.length, anzahlBaustellen: n,
      proBaustelle: n > 0 ? Math.round(ct / n) / 100 : 0 };
  }, [gruppen.pauschal, kaesten.length]);

  const kastenTitel = (key) => (kaesten.find((k) => k.key === key) || {}).title || "";

  const start = (t) => {
    setPickFor(t.belegId);
    // BA-05 F-01 : sans Zuordnung ni Vorschlag, aucun Kasten n'est choisi à la place du Manager.
    setPickKey(zuordnungVorwahl(t));
    setNote(t.note || "");
  };
  const abbrechen = () => { setPickFor(null); setNote(""); };

  const zuordnen = async (t) => {
    if (!pickKey) { toast && toast(tt("Bitte einen Baustellenkasten wählen"), "warn"); return; }
    setBusy(true);
    try { await onZuordnen(t.belegId, pickKey, kastenTitel(pickKey), note.trim());
      setPickFor(null); setNote(""); }
    catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  const autoUebernehmen = async (t) => {
    if (!t.autoKey) return;
    setBusy(true);
    try { await onZuordnen(t.belegId, t.autoKey, t.autoBaustelle, t.ausZiel ? tt("Automatisch übernommen (Ziel der Fahrt)") : tt("Automatisch übernommen (Schicht-Baustelle)")); }
    catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  const alleAutoUebernehmen = async () => {
    if (!gruppen.auto.length) return;
    // AUDIT 08.12 (C5, clé fuhrpark:audit_fix_1208) : un refus n'arrête plus le lot, et le compte dit ce qui est fait et ce qui ne l'est pas.
    const c5 = auditFix1208An(); let ok = 0; const fehl = [];
    setBusy(true);
    try {
      for (const t of gruppen.auto)
        if (t.autoKey) { try { await onZuordnen(t.belegId, t.autoKey, t.autoBaustelle, t.ausZiel ? tt("Automatisch übernommen (Ziel der Fahrt)") : tt("Automatisch übernommen (Schicht-Baustelle)")); ok++; } catch (e) { if (!c5) throw e; fehl.push((e && e.message) || "Fehler"); } }
      if (fehl.length) toast && toast(`${ok} ${tt("von")} ${ok + fehl.length} ${tt("Tankbelege automatisch zugeordnet")} — ${fehl.length} ${tt("nicht")}: ${[...new Set(fehl)].join(" · ")}`, "err");
      else toast && toast(`✓ ${c5 ? ok : gruppen.auto.length} ${tt("Tankbelege automatisch zugeordnet")}`);
    } catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  const aufheben = async (t) => {
    setBusy(true);
    try { await onAufheben(t.belegId, t.baustelle); }
    catch (e) { toast && toast(e.message, "err"); }
    setBusy(false);
  };

  const PickPanel = (t) => (pickFor !== t.belegId ? null : (
    <div className="kf-lt-form no-print">
      <label className="kf-k">{tt("Baustellenkasten wählen")}</label>
      {kaesten.length
        ? <JosanWahl className="inp" value={pickKey} onChange={(e) => setPickKey(e.target.value)}>
            <option value="">{tt(ZUORDNUNG_WAEHLEN)}</option>
            {kaesten.map((k) => <option key={k.key} value={k.key}>{k.title}</option>)}
          </JosanWahl>
        : <div className="hint">{tt("Keine Baustelle in den geladenen Wochen.")}</div>}
      <textarea className="inp" rows={2} value={note}
        placeholder={tt("Erklärende Notiz (z. B. „Diesel Materialfahrt Lager → Baustelle“)")}
        onChange={(e) => setNote(e.target.value)} />
      {pickKey ? <FolgenTor geste="haus" folge={folgeFuer("kf_zuordnung", { baustelle: kastenTitel(pickKey), betrag: t.betrag, schon: Object.values(gruppen).flat().filter((x) => x && x.belegId !== t.belegId && x.status === "manuell" && x.baustelle === kastenTitel(pickKey)).reduce((n, x) => n + (+x.betrag || 0), 0), pauschal: t.status === "pauschal" })} /> : null}
      <div className="kf-lt-akt">
        {/* S38 (11.09.2026) — SOURCE UNIQUE : la phrase est celle du `hint`
            qui remplace déjà le sélecteur quand aucune Baustelle n'est là. */}
        <button className="bst-ok" data-anker="kraftstoff-zuordnung-manuell" data-id={t.belegId} data-wert="zuordnen" disabled={busy || !kaesten.length || !pickKey}
          title={!kaesten.length ? tt("Keine Baustelle in den geladenen Wochen.") : !pickKey ? tt("Zuerst einen Baustellenkasten wählen.") : ""}
          onClick={() => zuordnen(t)}>
          ✓ {tt("Zuordnen")}
        </button>
        <button className="linkbtn" onClick={abbrechen}>{tt("Abbrechen")}</button>
      </div>
    </div>
  ));

  const Karte = (t) => {
    const meta = (t.automatisch && STATUS_META.automatisch) || (t.ausZiel && STATUS_META.ausZiel) || STATUS_META[t.status] || STATUS_META.offen;
    return (
      <div key={t.belegId} className={"kf-item " + (t.status === "manuell" ? "gruen" : t.status === "pauschal" ? "orange" : t.status === "offen" ? "" : "blau")}>
        <div className="kf-item-h">
          <b className="kf-item-t">⛽ {t.maName}</b>
          <span className="kf-item-g" style={{ margin: 0 }}>
            {t.besonderheit ? "⭐ " : "🛠 "}{t.fahrt || tt("Fahrt")}
            {/* R3.4 K2 : le jour qui compte est celui de la Schicht */}
            {/^\d{4}-\d{2}-\d{2}/.test(String(t.datum || "")) && !t.besonderheit
              && ` · 📅 ${String(t.datum).slice(8, 10)}.${String(t.datum).slice(5, 7)}.${String(t.datum).slice(2, 4)}`}
          </span>
          <span className={"kf-chip " + meta.farbe}>{meta.ic} {tt(meta.label)}</span>
          <span className="kf-item-d">{t.betrag != null ? euro(t.betrag) : "—"}</span>
        </div>
        <div className="kf-item-z">
          {(t.status === "manuell") && t.baustelle &&
            <span>🛠 <b>{t.baustelle}</b>{t.note ? ` · 📝 „${t.note}“` : ""}
              {t.herkunft ? ` · ${t.herkunft}` : ""}</span>}
          {(t.status === "auto") &&
            <span>{tt("Vorschlag")}: 🛠 <b>{t.autoBaustelle}</b> — {t.ausZiel ? tt("aus dem Ziel der Fahrt, ohne Schicht") : tt("aus der Schicht des Mitarbeiters mit Auto")}</span>}
          {(t.status === "pauschal") &&
            <span>{tt("Nicht zuordenbar — Kosten werden pauschal auf alle Baustellen verteilt.")}</span>}
          {(t.status === "offen") &&
            <span>{tt("Keine Baustelle erkannt — bitte manuell zuordnen.")}</span>}
          {t.belegBetrag != null && <span>🧾 {tt("Beleg")}: <b>{euro(t.belegBetrag)}</b></span>}
          {(t.dateien && t.dateien.length ? t.dateien : [t.dateiId].filter(Boolean)).map((id, i, all) => <DateiLink key={id} dateiId={id} name={tt("Beleg-Foto") + (all.length > 1 ? " " + (i + 1) : "")} />)}
        </div>
        <div className="kf-lt-akt no-print">
          {t.status === "auto" &&
            <button className="bst-ok" data-anker="kraftstoff-zuordnung-auto" data-id={t.belegId} disabled={busy} onClick={() => autoUebernehmen(t)}>
              ✓ {tt("Vorschlag übernehmen")}
            </button>}
          <button className="btn-ghost sm" data-anker="kraftstoff-zuordnung-manuell" data-id={t.belegId} data-wert="waehlen" disabled={busy} onClick={() => start(t)}>
            {t.status === "manuell" ? "✎ " + tt("Zuordnung ändern")
              : t.status === "pauschal" ? "🛠 " + tt("Doch einer Baustelle zuordnen")
              : "🛠 " + tt("Andere Baustelle wählen")}
          </button>
          {t.status === "manuell" &&
            <button className="linkbtn del" data-anker="kraftstoff-zuordnung-aufheben" data-id={t.belegId} disabled={busy} onClick={() => aufheben(t)}>
              ✕ {tt("Zuordnung aufheben")}
            </button>}
        </div>
        {PickPanel(t)}
      </div>
    );
  };

  const Section = (schluessel, ic, titel, hinweis) => {
    const items = wochenFilter ? wochenFilter.nur(gruppen[schluessel], (t) => t.datum) : gruppen[schluessel] || [];   // die Summen oben zählen weiter alle Belege
    if (!items.length) return null;
    return (
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{ic}</span>
          <span className="sec-t">{tt(titel)} ({items.length})</span></div>
        {/* `sec-b` : la respiration commune a toutes les sections. */}
        <div className="sec-b">
          {hinweis && <div className="hint">{tt(hinweis)}</div>}
          <div className="kf-liste">{items.map((t) => Karte(t))}</div>
        </div>
      </section>
    );
  };

  return (<>
    {/* ---- Bandeau pauschal + action de masse ---- */}
    <div className="kf-vorschlag" style={{ marginBottom: 12 }}>
      <div className="kf-vt">Σ {tt("Pauschale Besondere Fahrten")}</div>
      <div className="kf-vv">{euro(pausch.summe)}</div>
      <div className="kf-vh">
        {/* AUD-D11-403 (04.11.2026) : « verteilt auf 285 Baustellen » — 285 sont des Kästen (Baustelle × Woche × Block), la base compte 108 Baustellen. Le texte dit ce que le calcul fait ; le dénominateur (Wortlaut 18.07 « sur TOUS les Baustellenkästen ») reste la règle écrite. */}{pausch.anzahl
          ? !pausch.anzahlBaustellen && nichtAllesGeladen(QUELLE.kraftstoff) ? `${pausch.anzahl} ${tt(pausch.anzahl === 1 ? "nicht zuordenbarer Tankbeleg" : "nicht zuordenbare Tankbelege")} — ${tt(LUECKE_TEXT)}` : `${pausch.anzahl} ${tt(pausch.anzahl === 1 ? "nicht zuordenbarer Tankbeleg" : "nicht zuordenbare Tankbelege")} — ${tt("verteilt auf")} ${pausch.anzahlBaustellen} ${tt(pausch.anzahlBaustellen === 1 ? "Baustellenkasten" : "Baustellenkästen")} (${tt("Baustelle je Woche und Block")}) = ${euro(pausch.proBaustelle)} ${tt("je Kasten")}`
          : tt(leerSatz("Keine pauschalisierten Tankbelege — alles ist zugeordnet oder zuordenbar.", QUELLE.kraftstoff))}
      </div>
    </div>

    {gruppen.auto.length > 0 && (
      <div className="kf-lt-akt no-print" style={{ marginBottom: 10 }}>
        <button className="btn-prim" data-anker="kraftstoff-zuordnung-auto" data-wert="alle" disabled={busy} onClick={alleAutoUebernehmen}>
          🔗 {tt("Alle automatischen Vorschläge übernehmen")} ({gruppen.auto.length})
        </button>
        <span className="hint" style={{ margin: 0 }}>
          {tt("Aus der Schicht des Mitarbeiters mit Auto oder aus dem Ziel der Fahrt — jederzeit einzeln änderbar.")}
        </span>
      </div>
    )}

    <KopfWocheZeile filter={wochenFilter} n={wochenFilter ? wochenFilter.nur(liste, (t) => t.datum).length : 0} von={liste.length} />
    {Section("offen", "○", "OHNE ZUORDNUNG — BITTE ZUORDNEN",
      "Schicht-Belege ohne erkannte Baustelle. Manuell einem Baustellenkasten zuordnen.")}
    {Section("auto", "🔗", "AUTOMATISCH ZUORDENBAR (SCHICHT · MITARBEITER MIT AUTO)",
      "Aus der genehmigten Fahrtstrecke des Mitarbeiters vorgeschlagen — übernehmen oder andere Baustelle wählen.")}
    {Section("pauschal", "Σ", "BESONDERE FAHRTEN — PAUSCHAL",
      "Nicht zuordenbar → Kosten werden auf alle Baustellen verteilt. Bei Bedarf doch manuell einer Baustelle zuordnen (Override).")}
    {Section("manuell", "🛠", "ZUGEORDNET", null)}

    {/* 05.09.2026, vague PREMIUM — un ecran vide se DESSINE (langue §7) :
        l icone au-dessus du mot, le cadre pointille, la respiration. Meme
        phrase, meme clef ; c est la forme qui change. */}
    {!liste.length &&
      <div className="empty">
        <span className="empty-ic">🧾</span>
        {tt(leerSatz("Noch keine genehmigten Tankbelege zum Zuordnen.", QUELLE.kraftstoff))}</div>}
    <div className="hint">
      {tt("Zuordnung wirkt sofort auf den Baustellenkasten (Kraftstoff & Tankbelege der Baustelle) — dieselbe Quelle wie im LN-Management.")}
    </div>
  </>);
}
