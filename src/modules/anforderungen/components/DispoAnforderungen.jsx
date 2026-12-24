// ============================================================
//  08.11.2026 · KOMM-2 (a) tête 1 — « Anforderungen » dans Team (côté Dispo).
//  Maquette team-app (rail « Anforderungen ») : la liste (X von Y, offen /
//  überfällig, relances), « Erinnern », « Alle Überfälligen erinnern »,
//  « Zurückziehen » (l'auteur seul), « Neue Anforderung » (7 types, Frist
//  obligatoire, destinataires Mitarbeiter).
//  Porte : anforderungenRepository → RPC team_anforderung_* (20261108203000,
//  posée). Le serveur juge tout ; sans session (démo, hors ligne) la lecture
//  échoue et le panneau le DIT — rien n'est inventé. Aucun droit ajouté :
//  team_dispo_konto décide au serveur.
// ============================================================
import AutopilotTerrainKarte from "../../maHeute/components/AutopilotTerrainKarte.jsx"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { tt } from "../../../i18n.js"; import { frage } from "../../../lib/frage.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";   // n°124 · Wortlaut 459 · charte 15:05Z (Frist : champ de date de la maison + heure, plus de datetime-local natif)
import { anforderungenRepository, ANFORDERUNG_TYPEN, neueAnforderungId } from "../index.js"; import { glockeFrischAn, useFrischeLesung } from "../../../lib/glockeFrisch.js";   // Lot 1061-b
import { ANFORDERUNG_FILTER, anforderungenAnsicht, anforderungEntwurf, empfaengerWahl, FRIST_ZEITEN, fristStandardZeit, fristBeiDatumWechsel, AUSTRITT_FILTER_SCHALTER } from "../dispoAnsicht.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { heuteIso } from "../../../lib/dates.js";   // FAUTE-A2-partiels-30

const STATUS_WORT = { offen: "offen", ueberfaellig: "überfällig", erledigt: "erledigt", abgelehnt: "abgelehnt" };

function Zeile({ z, vor = null, offen, onAuf, onErinnern, onZurueck, nurLesen, laeuft }) {
  return (
    <li className={"dt-anf" + (z.status === "ueberfaellig" || (vor && vor.some((x) => x.rot)) ? " u" : "")} data-anker={"team.anforderung." + z.id}>
      <button type="button" className="dt-anf-kopf" aria-expanded={offen} onClick={onAuf} data-anker={"team.anforderung.auf." + z.id}>
        <span className="dt-anf-text"><b>{tt(z.titel)}</b>
          <small>{z.stand}{z.erinnert ? " · " + tt("erinnert") + " " + z.erinnert + "×" : ""}{z.vonName ? " · " + tt("von") + " " + (z.meine ? tt("dir") : z.vonName) : ""}</small>
          {z.quelle && <small data-anker={"team.anforderung.quelle." + z.id}>{tt("aus")} {z.quelle}</small>}{checklisteVorSchichtText(vor) && <small data-anker={"team.anforderung.vor-schicht." + z.id} data-ton={vor.some((x) => x.rot) ? "rot" : "orange"}>{checklisteVorSchichtText(vor)}</small>}</span>
        <span className={"dt-anf-frist" + (z.status === "ueberfaellig" ? " u" : "")}>{tt(z.etikett)}</span>
      </button>
      {offen && <div className="dt-anf-detail">
        {z.text && <p className="dt-anf-notiz">{z.text}</p>}
        <ul className="dt-anf-empf">{z.empfaenger.map((e) => (
          <li key={e.profil} data-status={e.status}><span>{e.name}</span><small>{tt(e.kann === undefined ? STATUS_WORT[e.status] || e.status : e.kann ? "Kann einspringen" : "Kann nicht")}{e.erinnert ? " · " + e.erinnert + "×" : ""}</small></li>))}</ul>
        {!nurLesen && (z.darfErinnern || z.darfZurueckziehen) && <div className="dt-anf-aktionen">
          {z.darfErinnern && <button type="button" className="btn sm" disabled={laeuft} onClick={onErinnern} data-anker={"team.anforderung.erinnern." + z.id}>{tt("Erinnern")}</button>}
          {z.darfZurueckziehen && <button type="button" className="btn sm" disabled={laeuft} onClick={onZurueck} data-anker={"team.anforderung.zurueck." + z.id}>{tt("Zurückziehen")}</button>}
        </div>}
      </div>}
    </li>);
}

function Neu({ mitarbeiter, onFertig, onAbbruch, repo, toast, bezug = null }) {
  const [typ, setTyp] = useState(() => (bezug && ANFORDERUNG_TYPEN.some((t) => t.typ === bezug.typ) ? bezug.typ : ANFORDERUNG_TYPEN[0].typ));   // F3 C48 (30.11) : posée depuis un Aushang, le type « Aushang mit Lesebestätigung » est déjà choisi
  const [frist, setFristRoh] = useState(""); const setFrist = (v) => setFristRoh((alt) => { const neu = typeof v === "function" ? v(alt) : v; if (typeof neu !== "string" || neu.length < 16 || neu.slice(0, 10) === String(alt || "").slice(0, 10)) return neu; return neu.slice(0, 10) + "T" + fristBeiDatumWechsel(neu.slice(0, 10), neu.slice(11, 16)); });   // FAUTE-A2-partiels-29 (13.11) : la DATE change → l'heure gardée seulement si elle est encore à venir (sinon la prochaine heure de la liste)
  const [suche, setSuche] = useState("");
  const [wahl, setWahl] = useState([]);
  const [text, setText] = useState("");
  const [punkte, setPunkte] = useState("");
  const [fehler, setFehler] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  const [id] = useState(() => neueAnforderungId()); const unterwegs = useRef(false);   // idempotence : un double clic = la même Anforderung ; et un seul envoi à la fois (Entrée + clic dans le même instant)
  const kandidaten = useMemo(() => empfaengerWahl(mitarbeiter, suche, { austrittPruefen: (() => { try { return schalterAn(AUSTRITT_FILTER_SCHALTER); } catch { return false; } })(), heute: heuteIso() }), [mitarbeiter, suche]);   // FAUTE-A2-partiels-30 : sous EIN, les sortis ne sont plus proposés
  const umschalten = (mid) => setWahl((w) => (w.includes(mid) ? w.filter((x) => x !== mid) : [...w, mid]));
  const senden = async () => {
    const { fehler: f, anfrage } = anforderungEntwurf({ typ, fristLokal: frist, maIds: wahl, text, punkte, bezug }, id);
    setFehler(f);
    if (!anfrage || unterwegs.current) return;
    unterwegs.current = true; setLaeuft(true);
    try {
      const r = await repo.stellen(anfrage);
      const ohne = (r && Array.isArray(r.ohne_konto)) ? r.ohne_konto.length : 0;
      if (toast) toast(tt("Anforderung gesendet") + (r && r.empfaenger ? " · " + r.empfaenger : "") + (ohne ? " · " + ohne + " " + tt("ohne Konto") : ""));
      onFertig();
    } catch (e) { setFehler([klartextBreit((e && e.message) || "Nicht gespeichert")]); } finally { unterwegs.current = false; setLaeuft(false); }
  };
  return (
    <form className="dt-anf-neu" data-anker="team.anforderung.neu" onSubmit={(e) => { e.preventDefault(); senden(); }}>
      <h3>{tt("Anforderung an Mitarbeiter")}</h3>
      <label className="dt-feld"><span>{tt("Typ")}</span>
        <JosanWahl value={typ} onChange={(e) => setTyp(e.target.value)} data-anker="team.anforderung.neu.typ" aria-label={tt("Typ")}>
          {ANFORDERUNG_TYPEN.map((t) => <option key={t.typ} value={t.typ}>{tt(t.dispo)}</option>)}</JosanWahl></label>
      <label className="dt-feld"><span>{tt("Frist")} *</span>
        <span className="dt-frist"><DatumFeld required value={frist.slice(0, 10)} onChange={(e) => setFrist(e.target.value ? e.target.value + "T" + (frist.slice(11, 16) || fristStandardZeit(e.target.value)) : "")} data-anker="team.anforderung.neu.frist" aria-label={tt("Frist") + " · " + tt("Datum")} /><JosanWahl value={frist.slice(11, 16) || "12:00"} disabled={!frist} onChange={(e) => setFrist((f) => (f ? f.slice(0, 10) + "T" + e.target.value : f))} data-anker="team.anforderung.neu.uhrzeit" aria-label={tt("Frist") + " · " + tt("Uhrzeit")}>{FRIST_ZEITEN.map((z) => <option key={z} value={z}>{z}</option>)}</JosanWahl></span></label>
      {typ === "checkliste"
        ? <label className="dt-feld"><span>{tt("Punkte (einer pro Zeile)")} *</span>
          <textarea rows={4} value={punkte} onChange={(e) => setPunkte(e.target.value)} data-anker="team.anforderung.neu.punkte" /></label>
        : <label className="dt-feld"><span>{tt("Hinweis")}</span>
          <textarea rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} data-anker="team.anforderung.neu.text" /></label>}
      <fieldset className="dt-feld dt-anf-wahl"><legend>{tt("An")} * {wahl.length ? "· " + wahl.length : ""}</legend>
        <input type="search" value={suche} placeholder={tt("Mitarbeiter suchen")} aria-label={tt("Mitarbeiter suchen")} onChange={(e) => setSuche(e.target.value)} data-anker="team.anforderung.neu.suche" />
        <div className="dt-anf-kand">{kandidaten.map((m) => (
          <label key={m.id} className="dt-anf-ma"><input type="checkbox" checked={wahl.includes(m.id)} onChange={() => umschalten(m.id)} /><span>{m.name}</span></label>))}
          {!kandidaten.length && <p className="dt-keine">{tt("Kein Mitarbeiter gefunden.")}</p>}</div>
      </fieldset>
      {fehler.length > 0 && <p className="dt-anf-fehler" role="alert" data-anker="team.anforderung.neu.fehler">{fehler.map((f) => tt(fehlerKlartext(f))).join(" · ")}</p>}
      <div className="dt-anf-aktionen">
        <button type="submit" className="btn sm pri" disabled={laeuft} data-anker="team.anforderung.neu.senden">{tt("Senden")}</button>
        <button type="button" className="btn sm" onClick={onAbbruch}>{tt("Abbrechen")}</button>
      </div>
    </form>);
}

export default function DispoAnforderungen({ toast, nurLesen = false, mitarbeiter = [], repo = anforderungenRepository, bezug = null, startNeu = false, data = null, startAuf = "" }) {   // E8 : ouverte depuis un fil (＋ → Anforderung) = formulaire ouvert, source posée
  const [lesungS, setLesung] = useState(null);   // Lot 1061-b : `lesung` / `fehler` se lisent plus bas (AUS : ces deux états, comme hier)
  const [fehlerS, setFehler] = useState("");
  const [filter, setFilter] = useState("alle");
  const [aufWahl, setAuf] = useState(undefined);   // 24.12 : la cloche « … kann einspringen » ouvre SA carte, aussi quand elle est déjà erledigt
  const [neu, setNeu] = useState(!!startNeu && !nurLesen);
  const [laeuft, setLaeuft] = useState(false); const sperre = useRef(false);   // synchron : der zweite Tipp im selben Augenblick sendet nichts
  const [nachlauf, setNachlauf] = useState(0); const [frisch] = useState(glockeFrischAn); const fq = useFrischeLesung({ an: frisch, schluessel: ["anforderungen", "dispo"], lesen: () => repo.lesen(), nachlauf });   // Lot 1061-b : AN = useQuery (geste, focus, 30 s)

  useEffect(() => {
    if (frisch) return undefined; let tot = false;
    repo.lesen().then((d) => { if (!tot) { setLesung(d || { anforderungen: [] }); setFehler(""); } })
      .catch((e) => { if (!tot) setFehler(fehlerKlartext(e) || "Nicht geladen"); });
    return () => { tot = true; };
  }, [repo, nachlauf, frisch]); const lesung = frisch ? (fq.data !== undefined ? (fq.data || { anforderungen: [] }) : null) : lesungS; const fehler = frisch ? (fq.data === undefined && fq.error ? (fehlerKlartext(fq.error) || "Nicht geladen") : "") : fehlerS;

  const ansicht = useMemo(() => anforderungenAnsicht(lesung, filter), [lesung, filter]);
  const zielId = startAuf ? ([...ansicht.offen, ...ansicht.erledigt].find((z) => String(z.id).toLowerCase() === String(startAuf).toLowerCase()) || {}).id || "" : "", auf = aufWahl === undefined ? zielId || null : aufWahl;
  useEffect(() => { if (!zielId || typeof document === "undefined") return undefined; const t = setTimeout(() => { const el = [...document.querySelectorAll("[data-anker]")].find((x) => x.dataset.anker === "team.anforderung." + zielId); if (el) el.scrollIntoView({ block: "center" }); }, 60); return () => clearTimeout(t); }, [zielId]);
  const vorSchicht = useMemo(() => (modulVerhaltenAn() && data ? Object.fromEntries(((lesung && lesung.anforderungen) || []).map((a) => [a && a.id, checklisteVorSchicht(a, data)])) : {}), [lesung, data]);   // J2 13.12 (tableau C l. 104) : la Checkliste ouverte avant la Schicht — zwilling:modul_verhalten_1213 (AUS : {})
  const tun = useCallback(async (fn, ok) => {
    if (sperre.current) return; sperre.current = true; setLaeuft(true);
    try { const r = await fn(); if (toast) toast(ok(r)); setNachlauf((n) => n + 1); }
    catch (e) { if (toast) toast(tt(fehlerKlartext(e) || "Nicht gespeichert"), "err"); } finally { sperre.current = false; setLaeuft(false); }   // audit modA 08.12 : un refus (Erinnern, Zurückziehen) s'affichait comme un succès (toast sans « err »)
  }, [toast]);
  const erinnern = (ids) => tun(() => repo.erinnern(ids), (n) => (n === 0 ? tt("Keine neue Erinnerung – vor weniger als 10 Minuten schon erinnert oder ohne Konto") : tt("Erinnerung gesendet") + (Number(n) ? " · " + n : "")));
  const zurueck = async (id) => { if (!await frage({ titel: tt("Anforderung zurückziehen?"), text: tt("Die Empfänger sehen sie danach nicht mehr als offen."), okLabel: tt("Zurückziehen"), gefahr: true })) return; tun(() => repo.zurueckziehen(id), () => tt("Zurückgezogen")); };

  return (
    <section className="dt-anforderungen" aria-label={tt("Anforderungen")} data-anker="team.anforderungen">
      <div className="dt-anf-leiste">
        <h2>{tt("Anforderungen")}</h2>
        {!nurLesen && !neu && <button type="button" className="btn sm pri" onClick={() => setNeu(true)} data-anker="team.anforderung.neu.auf">{tt("Neue Anforderung")}</button>}
      </div>
      <AutopilotTerrainKarte toast={toast} />{neu && <Neu mitarbeiter={mitarbeiter} repo={repo} toast={toast} bezug={bezug} onAbbruch={() => setNeu(false)} onFertig={() => { setNeu(false); setNachlauf((n) => n + 1); }} />}
      {fehler && <p className="dt-keine" role="status" data-anker="team.anforderungen.fehler">{tt("Anforderungen gerade nicht lesbar")} — {tt(fehler)} <button type="button" className="btn sm" onClick={() => setNachlauf((n) => n + 1)} data-anker="team.anforderungen.nochmal">{tt("Erneut versuchen")}</button></p>}
      {!fehler && lesung === null && <p className="dt-keine" aria-busy="true">{tt("Wird geladen …")}</p>}
      {!fehler && lesung !== null && <>
        <div className="dt-chips" role="group" aria-label={tt("Filter")}>
          {ANFORDERUNG_FILTER.map((f) => <button key={f.k} type="button" className="dt-chip" aria-pressed={filter === f.k} onClick={() => setFilter(f.k)} data-anker={"team.anforderungen.filter." + f.k}>
            {tt(f.label)}{ansicht.zaehler[f.k] ? " · " + ansicht.zaehler[f.k] : ""}</button>)}
        </div>
        {!nurLesen && ansicht.ueberfaelligIds.length > 0 && <button type="button" className="btn sm" disabled={laeuft} onClick={() => erinnern(ansicht.ueberfaelligIds)} data-anker="team.anforderungen.alle-erinnern">
          {tt("Alle Überfälligen erinnern")} · {ansicht.ueberfaelligIds.length}</button>}
        {!ansicht.offen.length && !ansicht.erledigt.length && <p className="dt-keine" data-anker="team.anforderungen.leer">{tt("Keine offene Anforderung.")}</p>}
        <ul className="dt-anf-liste">{ansicht.offen.map((z) => <Zeile key={z.id} z={z} vor={vorSchicht[z.id]} offen={auf === z.id} laeuft={laeuft} nurLesen={nurLesen}
          onAuf={() => setAuf(auf === z.id ? null : z.id)} onErinnern={() => erinnern([z.id])} onZurueck={() => zurueck(z.id)} />)}</ul>
        {ansicht.erledigt.length > 0 && <details className="dt-anf-erledigt" open={(!!zielId && ansicht.erledigt.some((z) => z.id === zielId)) || undefined}><summary>{tt("Erledigt")} · {ansicht.erledigt.length}</summary>
          <ul className="dt-anf-liste">{ansicht.erledigt.map((z) => <Zeile key={z.id} z={z} offen={auf === z.id} laeuft={laeuft} nurLesen={nurLesen}
            onAuf={() => setAuf(auf === z.id ? null : z.id)} onErinnern={() => {}} onZurueck={() => zurueck(z.id)} />)}</ul></details>}
      </>}
    </section>);
}
import { checklisteVorSchicht, checklisteVorSchichtText } from "../checklisteVorSchicht.js"; import { modulVerhaltenAn } from "../../zwillingRegler/verhalten/schalter.js";   // J2 13.12 (tableau C l. 104)
