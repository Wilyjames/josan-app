// ============================================================
//  20.11.2026 · L'ÉCRAN « PLANUNG NACH VERTRAG » (ordre du propriétaire : « Où est
//  l'écran où on peut régler tous les détails ? »). Clé
//  read_from["planung:vertrag_kontingent_durchgehend_1120"] = "an" (AUS par défaut)
//  avec planung:vertrag_kontingent_1119 AN. Monté par App.jsx en TÊTE de la vue
//  Stammdaten (section « Planung nach Vertrag »), à la place de la section
//  « Wochenkontingent ohne Vertrag » du 19.11, qu'il reprend dans son tableau.
//  AUS : rien n'est monté ; la section d'hier reste telle quelle.
//
//  A. RÉGLAGES — « Einplanung über der Toleranz sperren » (clé …_sperre_1119) et
//     « Toleranz über Vertrag (%) » (0–100, défaut 15). Écriture : RPC
//     vertrag_kontingent_regelung_setzen, droit EXISTANT sonder.vollzugriff
//     (Administrator, Geschäftsführung). Les autres profils lisent. AUCUNE requête
//     au montage : la carte read_from déjà chargée ; relue fraîche au clic.
//  B. WOCHE — replié par défaut (aucune requête). Ouvert : une ligne par
//     Mitarbeiter actif (quota + source, heures planifiées, écart, état, Freigabe),
//     sélecteur de semaine, filtres. UNE requête par semaine affichée (les
//     Freigaben durables, vertrag_kontingent_freigaben_lesen). Les heures viennent
//     des semaines déjà chargées par l'app : aucune lecture de plan ici.
//  Chaque geste laisse sa trace au Verlauf (serveur pour réglages et Freigaben ;
//  client pour le Wochenkontingent, comme le 19.11). Rien n'écrit la paie.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRunde } from "../../lib/useTabellenRunde.js";
import { tt } from "../../i18n.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import GeduldigesFeld from "../../components/GeduldigesFeld.jsx";
import { darfSchreiben, stammGruppeDarf, istAdmin } from "../../lib/roles.js";
import { hatRecht } from "../../lib/rechte.js";
import { zahlUrteil, zahlWert } from "../../lib/eingabeUrteil.js";
import { logEreignis } from "../../lib/verlauf.js";
import { weekTagFor, weekLabel, montagVonWeekTag } from "../../lib/dates.js";
import { KONTINGENT_FREIGABE_RECHT, KONTINGENT_MAX_H, KONTINGENT_TOLERANZ_MAX,
  kontingentFreigabe, stundenText, STUFE, KONTINGENT_TEXT } from "../../lib/planung/vertragsKontingent.js";
import { kontingentFreigabenLaden, kontingentFreigabeGeben, kontingentFreigabeZuruecknehmen,
  planungNachVertragAnfrageNehmen } from "../../lib/planung/kontingentDurchgehend.js";
import { kontingentWochenZeilen, zeilenFiltern, quelleText, abweichungText, freigabeText, montagVonDatum, isoTag, FILTER } from "../../lib/planung/kontingentWoche.js";
import { karteLesen, frischLesen, regelungSetzen, umschalten, toleranzEingabe, PNV_TEXT, PNV_BASIS_TEXT, basisSatz } from "./planungNachVertragQuellen.js";
import { stilEinsetzen } from "./planungNachVertragStil.js";
import { StufeChip } from "../einsatzsteuerung/components/KontingentPanel.jsx";

// ---------------------------------------------------------------- A. Réglages
function Regelung({ drole, karte, lesen, setzen, anfang, toast }) {
  const darf = !!drole && (istAdmin(drole) || hatRecht(KONTINGENT_FREIGABE_RECHT, drole) === true);   // HF3 20.11 (ordre propriétaire) : l Einsatzleitung pilote de A à Z, droit existant
  const [stand, setStand] = useState(anfang);
  const [tolFeld, setTolFeld] = useState(anfang ? String(anfang.toleranz) : "");
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState(null);
  useEffect(() => {
    if (anfang) return undefined;
    let lebt = true;
    karte().then((s) => { if (lebt) { setStand(s); setTolFeld(String(s.toleranz)); } }).catch(() => {});
    return () => { lebt = false; };
  }, [anfang, karte]);
  const schreiben = async (feld, neu) => {
    if (!darf || busy || !stand) return;
    if (feld === "toleranz" && neu == null) { setMeldung({ art: "err", text: tt(PNV_TEXT.toleranzFalsch) }); return; }
    if (stand[feld] === neu) return;
    setBusy(true); setMeldung(null);
    try {
      const r = await umschalten({ angezeigt: stand, feld, neu, lesen, setzen });
      setStand(r.stand); setTolFeld(String(r.stand.toleranz));
      setMeldung(r.geaendert ? { art: "info", text: tt(PNV_TEXT.geaendert) } : { art: "ok", text: tt(PNV_TEXT.gespeichert) });
      if (!r.geaendert && toast) toast(tt(PNV_TEXT.gespeichert), "ok");
    } catch (e) {
      const m = fehlerKlartext((e && e.message) || String(e)); setMeldung({ art: "err", text: m }); if (toast) toast(m, "err");   // Q9 : jamais le texte brut du serveur à l'écran
    } finally { setBusy(false); }
  };
  const gelesen = !!stand;
  const aus = !darf || !gelesen || busy;
  const ausGrund = !darf ? tt(PNV_TEXT.ohneRecht) : (!gelesen ? tt("Einstellung wird gelesen …") : "");
  return (
    <div className="card pnv-teil" data-anker="stammdaten.planung_nach_vertrag.regelung">
      <div className="pnv-zeile">
        <span className="pnv-name">{tt(PNV_TEXT.sperre)}</span>
        <div className="seg" role="group" aria-label={tt(PNV_TEXT.sperre)}>
          <button type="button" className={stand && stand.sperre ? "on" : ""} aria-pressed={!!(stand && stand.sperre)} disabled={aus} title={aus ? ausGrund : ""}
            onClick={() => schreiben("sperre", true)} data-testid="pnv-sperre-an">{tt("An")}</button>
          <button type="button" className={stand && !stand.sperre ? "on" : ""} aria-pressed={!!(stand && !stand.sperre)} disabled={aus} title={aus ? ausGrund : ""}
            onClick={() => schreiben("sperre", false)} data-testid="pnv-sperre-aus">{tt("Aus")}</button>
        </div>
      </div>
      <div className="pnv-zeile">
        <label className="pnv-name" htmlFor="pnv-toleranz">{tt(PNV_TEXT.toleranz)}</label>
        <input id="pnv-toleranz" className="inp pnv-tol" type="number" inputMode="numeric" min="0" max={String(KONTINGENT_TOLERANZ_MAX)} step="1"
          value={tolFeld} disabled={aus} onChange={(e) => setTolFeld(e.target.value)} data-testid="pnv-toleranz"
          onKeyDown={(e) => { if (e.key === "Enter") schreiben("toleranz", toleranzEingabe(tolFeld)); }} />
        <button type="button" className="btn-ghost" disabled={aus || String(stand && stand.toleranz) === String(tolFeld).trim()}
          title={aus ? ausGrund : (String(stand && stand.toleranz) === String(tolFeld).trim() ? tt("Toleranz unverändert") : "")}
          onClick={() => schreiben("toleranz", toleranzEingabe(tolFeld))} data-testid="pnv-toleranz-speichern">{tt("Speichern")}</button>
      </div>
      {stand && stand.basis && <BasisZeile stand={stand} aus={aus} ausGrund={ausGrund} schreiben={schreiben} />}<p className="hint" data-testid="pnv-stand">
        {gelesen
          ? <><b>{tt("Jetzt")}: {tt("Sperre")} {stand.sperre ? tt("an") : tt("aus")} · {tt("Toleranz")} {stand.toleranz} %.</b> {stand.sperre
            ? tt("Über der Toleranz wird die Einplanung gesperrt, außer mit Freigabe für die Woche.")
            : tt("Über der Toleranz: nur Warnung, die Einplanung wird geschrieben.")}</>
          : tt("Wird gelesen …")}
      </p>
      {!darf && <p className="hint" data-testid="pnv-nur-lesen">{tt(PNV_TEXT.nurLesen)}</p>}
      {meldung && <p className="hint" role={meldung.art === "err" ? "alert" : "status"} style={meldung.art === "err" ? { color: "var(--st-gefahr)" } : undefined}>{meldung.text}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- B. Woche
// MOBIL-B (30.11.2026) · P2-7 — l'h/Woche (pas de 0,5) se tapait dans un `type="number"` : sur un iPhone
// allemand « 37,5 » y devenait vide. Le champ passe en TEXTE à clavier décimal ; il garde sa porte
// (GeduldigesFeld : jugé au blur par `zahlUrteil`, écrit par `zahlWert`), qui lit déjà la virgule ET le
// point par `deZahl`. Valeur posée inchangée : « 37.5 » et « 37,5 » posent le nombre 37.5, « 40 » pose 40.
function WochenKontingentFeld({ ma, darf, mutiere, toast }) {
  const setzen = async (v) => {
    if (!darf) return;
    const wert = zahlWert(v);
    const alt = ma.planKontingentH ?? null;
    if ((alt ?? "") === (wert ?? "")) return;
    try {
      await mutiere((fr) => ({ ...fr, mitarbeiter: (fr.mitarbeiter || []).map((x) => (x && x.id === ma.id ? { ...x, planKontingentH: wert } : x)) }));
    } catch (e) { if (toast) toast(tt("Nicht gespeichert") + (e && e.message ? `: ${e.message}` : ""), "err"); return; }
    logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: ma.id, vorher: alt, nachher: wert,
      details: { feld: "planKontingentH", name: ma.name || "" } }).catch(() => {});
  };
  return (
    <GeduldigesFeld className="inp cell w-menge" disabled={!darf} ankerName="ma-wochenkontingent" type="text" inputMode="decimal" autoComplete="off"
      value={ma.planKontingentH ?? ""} placeholder={tt("Std./Woche")} title={tt("Wochenkontingent ohne Vertrag — nur Planung, nie Lohn.")}
      pruefen={(v) => zahlUrteil(v, { min: 0, max: KONTINGENT_MAX_H })} onCommit={setzen} />
  );
}

function Woche({ sd, weeks, drole, mutiere, toast, vonName, freigabenLesen, heute, offenAnfang, wocheAnfang }) {
  const [offen, setOffen] = useState(!!offenAnfang); const tabRunde = useTabellenRunde(/^vertrag_kontingent_freigaben$/);
  const [montag, setMontag] = useState(() => {
    const m = wocheAnfang && montagVonWeekTag(wocheAnfang);
    return m || montagVonDatum(heute ? new Date(heute) : new Date());
  });
  const [filter, setFilter] = useState(FILTER.ALLE);
  const [stand, setStand] = useState(0);   // relecture des Freigaben de la page
  const [gelesen, setGelesen] = useState({ tag: null, fehler: "" });   // la semaine dont les Freigaben sont relues
  const [busy, setBusy] = useState("");
  const tag = weekTagFor(montag);
  const week = useMemo(() => (weeks || []).find((w) => w && w.tag === tag && Array.isArray(w.blocks)) || null, [weeks, tag]);
  useEffect(() => {
    if (!offen) return undefined;   // replié : aucune requête
    let lebt = true;
    kontingentFreigabenLaden([tag], { lesen: freigabenLesen })
      .then(() => { if (lebt) setGelesen({ tag, fehler: "" }); })
      .catch((e) => { if (lebt) setGelesen({ tag, fehler: tt("Freigaben nicht gelesen") + ": " + fehlerKlartext(e) }); })
      .finally(() => { if (lebt) setStand((x) => x + 1); });
    return () => { lebt = false; };
  }, [offen, tag, freigabenLesen, tabRunde]);
  const laedt = offen && gelesen.tag !== tag;
  const fehler = gelesen.tag === tag ? gelesen.fehler : "";
  const sr = (sd && sd.schreibrechte) || null;
  const darfKontingent = !!mutiere && ((stammGruppeDarf("mitarbeiter", drole, sr) && darfSchreiben("plan", drole, sr)) || (!!drole && hatRecht(KONTINGENT_FREIGABE_RECHT, drole) === true));   // HF3 : + le groupe serveur plan_kontingent (ce seul champ)
  const darfFreigabe = !!drole && hatRecht(KONTINGENT_FREIGABE_RECHT, drole) === true;
  const zeilen = useMemo(() => kontingentWochenZeilen({ sd, week, montag: isoTag(montag), toleranz: null,
    freigabe: (ref) => kontingentFreigabe(ref, tag) }), [sd, week, montag, tag, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  const sichtbar = zeilenFiltern(zeilen, filter);
  const anzahl = (f) => zeilenFiltern(zeilen, f).length;
  const verschieben = (n) => setMontag((m) => { const x = new Date(m); x.setDate(x.getDate() + 7 * n); return x; });
  const geben = async (z) => {
    setBusy(z.maRef);
    try { await kontingentFreigabeGeben({ maRef: z.maRef, woche: tag, name: z.name, urteil: z.urteil, von: vonName });
      if (toast) toast(`${z.name}: ${tt("für diese Woche freigegeben")}`, "ok"); }
    catch (e) { if (toast) toast((e && e.message) || String(e), "err"); }
    finally { setBusy(""); setStand((x) => x + 1); }
  };
  const nehmen = async (z) => {
    setBusy(z.maRef);
    try { await kontingentFreigabeZuruecknehmen({ maRef: z.maRef, woche: tag, von: vonName });
      if (toast) toast(`${z.name}: ${tt("Freigabe zurückgenommen")}`, "ok"); }
    catch (e) { if (toast) toast((e && e.message) || String(e), "err"); }
    finally { setBusy(""); setStand((x) => x + 1); }
  };
  return (
    <div className="card pnv-teil" data-anker="stammdaten.planung_nach_vertrag.woche">
      <div className="pnv-kopf">
        <b>{tt("Woche")}</b>
        <button type="button" className="btn-ghost" aria-expanded={offen} onClick={() => setOffen((o) => !o)} data-testid="pnv-woche-schalter">
          {offen ? tt(PNV_TEXT.wocheAuf) : tt(PNV_TEXT.wocheZu)}</button>
      </div>
      {offen && <>
        <div className="pnv-woche">
          <button type="button" className="btn-ghost" aria-label={tt("Woche zurück")} onClick={() => verschieben(-1)} data-testid="pnv-zurueck">←</button>
          <b data-testid="pnv-woche-label">{weekLabel({ monday: montag, tag })}</b>
          <button type="button" className="btn-ghost" aria-label={tt("Woche vor")} onClick={() => verschieben(1)} data-testid="pnv-vor">→</button>
        </div>
        <div className="seg" role="group" aria-label={tt("Filter")}>
          {[[FILTER.ALLE, "alle"], [FILTER.UEBER, "über"], [FILTER.TOLERANZ, "Toleranz"], [FILTER.OHNE, "ohne Vertrag"]].map(([f, t]) => (
            <button key={f} type="button" className={filter === f ? "on" : ""} aria-pressed={filter === f} onClick={() => setFilter(f)} data-testid={`pnv-filter-${f}`}>
              {tt(t)} ({anzahl(f)})</button>))}
        </div>
        {!week && <p className="hint" data-testid="pnv-nicht-geladen">{tt(PNV_TEXT.nichtGeladen)}</p>}
        {laedt && <p className="hint">{tt("Freigaben werden gelesen …")}</p>}
        {fehler && <p className="hint" role="alert" style={{ color: "var(--st-gefahr)" }}>{fehler}</p>}
        {!sichtbar.length ? <p className="muted">{tt("Keine Mitarbeiter in dieser Auswahl.")}</p> : (
          <table className="tbl tbl-karten pnv-tabelle" data-testid="pnv-tabelle">
            <thead><tr><th>{tt("Name")}</th><th>{tt("Wochenkontingent")}</th><th>{tt("Geplant")}</th><th>{tt("Abweichung")}</th><th>{tt("Stand")}</th><th>{tt("Freigabe")}</th></tr></thead>
            <tbody>{sichtbar.map((z) => (
              <tr key={z.maRef} data-anker="stamm.pnv-zeile" data-stufe={z.stufe}>
                <td data-lbl={tt("Name")}>{z.name}</td>
                <td data-lbl={tt("Wochenkontingent")}>
                  {z.sollMin != null && <b>{stundenText(z.sollMin)} h</b>}
                  <span className="pnv-klein">{quelleText(z.detail, tt)}</span>
                  {(!z.detail || z.detail.quelle === "plan") && <WochenKontingentFeld ma={z.ma} darf={darfKontingent} mutiere={mutiere} toast={toast} />}
                </td>
                <td data-lbl={tt("Geplant")}>{stundenText(z.istMin)} h</td>
                <td data-lbl={tt("Abweichung")}>{abweichungText(z.prozent)}</td>
                <td data-lbl={tt("Stand")}><StufeChip stufe={z.stufe} tt={tt} /></td>
                <td data-lbl={tt("Freigabe")}>
                  {!z.detail ? <span className="muted">—</span> : z.freigabe ? (
                    <span className="pnv-freigabe">
                      <span data-testid="pnv-freigegeben">{freigabeText(z.freigabe, tt)}</span>
                      {darfFreigabe && <button type="button" className="btn-ghost" disabled={busy === z.maRef} onClick={() => nehmen(z)} data-testid="pnv-zuruecknehmen">{tt(PNV_TEXT.zuruecknehmen)}</button>}
                    </span>
                  ) : darfFreigabe && z.stufe === STUFE.UEBER ? (
                    <button type="button" className="btn-ghost" disabled={busy === z.maRef} onClick={() => geben(z)} data-testid="pnv-freigeben">{tt(PNV_TEXT.freigeben)}</button>
                  ) : z.stufe === STUFE.FREI || z.stufe === STUFE.TOLERANZ ? <span className="muted" data-testid="pnv-automatisch">{tt(KONTINGENT_TEXT.automatisch)}</span> : <span className="muted">—</span>}
                </td>
              </tr>))}
            </tbody>
          </table>
        )}
      </>}
    </div>
  );
}

/**
 *  @param karte / lesen / setzen  les sources des réglages (bancs) ; par défaut la carte du démarrage,
 *         la lecture fraîche au clic et la RPC.
 *  @param freigabenLesen          la lecture des Freigaben (bancs) ; par défaut la RPC.
 *  @param anfang                  stand initial des réglages (bancs, captures).
 *  @param heute                   date de référence de la semaine (bancs) ; défaut : maintenant.
 */
export default function PlanungNachVertrag({ sd, weeks = [], drole, mutiere = null, toast = null, vonName = "",
  karte = karteLesen, lesen = frischLesen, setzen = regelungSetzen, freigabenLesen = null, anfang = null, heute = null, offen = null }) {
  const [anfrage] = useState(() => planungNachVertragAnfrageNehmen());
  const wurzel = useRef(null);
  useEffect(() => { stilEinsetzen(); }, []);
  useEffect(() => {
    if (anfrage && wurzel.current && wurzel.current.scrollIntoView) { try { wurzel.current.scrollIntoView({ block: "start", behavior: "smooth" }); } catch { /* ancien navigateur */ } }
  }, [anfrage]);
  return (
    <div className="pnv-wurzel" ref={wurzel} data-anker="stammdaten.planung_nach_vertrag.inhalt">
      <Regelung drole={drole} karte={karte} lesen={lesen} setzen={setzen} anfang={anfang} toast={toast} />
      <Woche sd={sd} weeks={weeks} drole={drole} mutiere={mutiere} toast={toast} vonName={vonName} freigabenLesen={freigabenLesen}
        heute={heute} offenAnfang={offen != null ? offen : !!anfrage} wocheAnfang={anfrage && anfrage.woche} />
    </div>
  );
}

// 22.11 (2) · le second réglage : bloquer selon la semaine, le mois, les deux, ou selon le contrat.
// Montée seulement quand le stand porte `basis` (clé planung:vertrag_kontingent_monat_1122 AN). Fin de fichier : le registre de liens compte les lignes.
function BasisZeile({ stand, aus, ausGrund, schreiben }) {
  return (
    <div className="pnv-zeile" data-anker="stammdaten.planung_nach_vertrag.basis">
      <span className="pnv-name">{tt(PNV_BASIS_TEXT.name)}<span className="pnv-klein" data-testid="pnv-basis-satz">{tt(basisSatz(stand.basis))}</span></span>
      <div className="seg" role="group" aria-label={tt(PNV_BASIS_TEXT.name)}>
        {PNV_BASIS_TEXT.wahl.map(([wert, wort, satz]) => (
          <button key={wert} type="button" className={stand.basis === wert ? "on" : ""} aria-pressed={stand.basis === wert} disabled={aus} title={aus ? ausGrund : tt(satz)}
            onClick={() => schreiben("basis", wert)} data-testid={`pnv-basis-${wert}`}>{tt(wort)}</button>
        ))}
      </div>
    </div>
  );
}
