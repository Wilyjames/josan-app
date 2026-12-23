// ============================================================
//  L6 · 01.10.2026 : LA BANDE « UNTERWEGS » DE LA SAKRA-MAPPE.
//  Concept LN digital v1 §8, entreprise vivante v1 §13 ; conception
//  docs/AUTOPILOT/PHASE-L/L6-STOCKAGE-LOCAL-HORS-LIGNE.md.
//
//  CE QU'ELLE DIT, ET RIEN D'AUTRE :
//   1. D'OÙ VIENT CE QUE LA MAPPE MONTRE : du serveur, de l'appareil avec
//      « gelesen am … », ou de nulle part, avec la cause. Jamais « aucun
//      document » sur une lecture absente.
//   2. LA COPIE POUR UNTERWEGS : préparée à chaque lecture fraîche, ou
//      pourquoi elle ne l'a pas été (quota, plan non lu).
//   3. LES GESTES PRIS SANS RÉSEAU, chacun avec son état et l'heure vraie du
//      geste : « lokal erfasst, nicht bestätigt » tant que le serveur ne l'a
//      pas confirmé ; « erneut prüfen » quand le document a changé, avec le
//      motif et la sortie ; « abgelehnt » avec le refus de la porte.
//   4. LA SYNCHRONISATION : au montage, à l'événement `online` et au bouton
//      « Jetzt übertragen », tous derrière le même verrou.
//
//  CE QU'ELLE NE FAIT PAS. Elle ne signe rien, et ne décide d'aucun droit :
//  la porte du magasin rejuge chaque geste au retour du réseau.
//
//  UN BANC N'EST PAS UN NAVIGATEUR. Ce que cette bande promet à l'écran (le
//  passage hors ligne puis en ligne d'un vrai téléphone, le cache du Service
//  Worker) se prouve par une recette sur staging, pas par le banc de rendu.
// ============================================================
import { klartextBreit } from "../lib/klartextBreit.js"; import { useCallback, useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js"; import { anrufHref } from "../lib/kontakt.js";
import { kontoAktuell, gelesenVersion } from "../lib/storage.js"; import { dokumenteFrisch } from "../lib/dokument/dokumenteFrisch.js";   // R3638 : lecture KV OU portes serveur
import {
  GESTE_STATUS, GESTE_STATUS_TEXT, GESTE_STATUS_CHIP, GESTE_ART_LABEL, MAPPE_GRUND_TEXT,
  UNTERWEGS_EREIGNIS, mappeVorbereiten, gestenLesen, fremdeGestenZahl, verworfeneGesten, zeitText,
} from "../lib/unterwegs-mappe.js";

const DOKUMENTE_KEY = "state:dokumente";
const CHIP_FARBE = { ausstehend: "amber", bestaetigt: "green", reexamen: "red", abgelehnt: "red" };

/** Le morceau du PDF est tiré UNE fois après la première copie préparée : le
 *  Service Worker le garde alors, et la feuille se peint encore sans réseau. */
let pdfVorgeladen = false;
function pdfVorladen() {
  if (pdfVorgeladen) return;
  pdfVorgeladen = true;
  import("jspdf").catch(() => { pdfVorgeladen = false; });
}

/** Les phrases de la synchronisation, chargées avec elle. `null` tant que le
 *  module n'est pas là : l'écran ne compose aucun code en attendant. */
function useSyncModul() {
  const [m, setM] = useState(null);
  useEffect(() => {
    let lebt = true;
    import("../lib/dokument/unterwegs-sync.js").then((x) => { if (lebt) setM(x); }, () => null);
    return () => { lebt = false; };
  }, []);
  return m;
}

function lies(konto) {
  return {
    gesten: gestenLesen({ konto }),
    fremd: fremdeGestenZahl({ konto }),
    korb: verworfeneGesten({ konto }),
  };
}

/** Une Schicht de la copie, quand le plan lui-même n'a pas pu être lu. */
function KopieSchicht({ s, dokumente, onDokument }) {
  const e = s && s.einsatz ? s.einsatz : null;
  const ids = Array.isArray(s && s.dokumentIds) ? s.dokumentIds : null;
  const kontakte = s && s.kontakte && s.kontakte.gemessen === true && Array.isArray(s.kontakte.liste) ? s.kontakte.liste : null;
  return (
    <li className="uw-schicht" data-anker="ln-unterwegs-schicht">
      <b>{e && e.baustelle ? e.baustelle : tt("Baustelle")}</b>
      <span className="sm-sub">{` · ${e && e.uhrzeit ? e.uhrzeit : tt("nicht angegeben")}`}</span>
      <span className="sm-sub">{` · ${tt("Treffpunkt")}: ${e && e.treffpunkt ? e.treffpunkt : tt("nicht angegeben")}`}</span>
      {kontakte === null
        ? <em className="sm-leer">{` · ${tt("Kontakte")}: ${tt("nicht gelesen")}`}</em>
        : kontakte.map((k, j) => (
          <span key={j} className="sm-sub" data-anker="ln-unterwegs-kontakt">
            {` · ${k.name || tt("ohne Namen")}`}
            {k.telefon ? <> · <a className="sm-tel" href={anrufHref(k.telefon) || `tel:${String(k.telefon).replace(/[^\d+]/g, "")}`}>{k.telefon}</a></> : null}
          </span>))}
      {ids === null
        ? <p className="sm-leer" data-anker="ln-unterwegs-dokumente-ungelesen">{tt("Die Dokumente dieser Schicht wurden nicht gelesen.")}</p>
        : ids.length === 0
          ? <p className="sm-leer" data-anker="ln-unterwegs-dokumente-leer">{tt("Für diese Schicht liegt kein Dokument vor.")}</p>
          : <ul className="sm-liste">
            {ids.map((id) => {
              const d = dokumente.find((x) => x && x.id === id) || null;
              return (
                <li key={id} data-anker="ln-unterwegs-dokument" data-dokument={id}>
                  <b>{d ? `${d.vorlage} · ${tt("Version")} ${d.version}` : id}</b>
                  {typeof onDokument === "function" && d
                    ? <button type="button" className="btn-ghost" data-anker="ln-unterwegs-dokument-oeffnen"
                      data-dokument={id} onClick={() => onDokument(id)}>{tt("Öffnen")}</button>
                    : null}
                </li>);
            })}
          </ul>}
    </li>
  );
}

// 09.11 MA-DESIGN-2c (A, audit de parité) : Heute palette la remonte, `still` — elle tourne (file, copie, `online`,
// « Jetzt übertragen ») mais ne se montre que si elle a quelque chose à dire hors ligne ; `klasse` = l'habit palette.
export default function UnterwegsLeiste({ unterwegs = null, mappe = null, name = "", maId = null, onDokument = null, person = null, still = false, klasse = "sm-abs uw" }) {
  const sync = useSyncModul();
  const konto = kontoAktuell(), mitNetz = typeof navigator !== "undefined" && navigator.onLine === true;   // une lecture tombée n'est pas toujours un réseau coupé
  const [stand, setStand] = useState(() => lies(konto));
  const [kopie, setKopie] = useState(null);       // null = pas encore tenté
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState(null);
  const [verwerfen, setVerwerfen] = useState(null); // { id, grund }
  const [fehler, setFehler] = useState("");
  const lebt = useRef(true); const holt = useRef(false);   // mod-components 6 : EIN « Zurückholen » auf einmal (Doppeltipp)
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);

  const neuLesen = useCallback(() => { if (lebt.current) setStand(lies(kontoAktuell())); }, []);

  // LA FILE A CHANGÉ (un geste pris dans MaDokument, un passage terminé).
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    window.addEventListener(UNTERWEGS_EREIGNIS, neuLesen);
    return () => window.removeEventListener(UNTERWEGS_EREIGNIS, neuLesen);
  }, [neuLesen]);

  // LA COPIE POUR UNTERWEGS : à chaque lecture FRAÎCHE, et seulement alors.
  const quelle = unterwegs && typeof unterwegs === "object" ? unterwegs.quelle : null;
  const liveDokumente = quelle === "live" ? unterwegs.dokumente : null; const gelesenUm = useRef({ liste: null, um: null });   // mod-components 6 : « gelesen am » = l'heure où CETTE liste est arrivée, pas celle du dernier rendu
  useEffect(() => {
    if (quelle !== "live" || !Array.isArray(liveDokumente) || !dokumenteFrisch()) return;
    if (gelesenUm.current.liste !== liveDokumente) gelesenUm.current = { liste: liveDokumente, um: new Date() }; const r = mappeVorbereiten({
      mappe, dokumente: liveDokumente, konto: kontoAktuell(), name, maId,
      jetzt: gelesenUm.current.um, revision: gelesenVersion(DOKUMENTE_KEY),
    });
    // Le disque est écrit ici (le système extérieur) ; l'écran l'apprend au
    // tour suivant, pas dans le corps de l'effet.
    Promise.resolve().then(() => { if (lebt.current) setKopie(r); });
    if (r.gespeichert) pdfVorladen();
  }, [quelle, liveDokumente, mappe, name, maId]);

  const uebertragen = useCallback(async () => {
    if (!sync) return null;
    setLaeuft(true); setFehler("");
    try {
      const r = await sync.synchronisieren({ konto: kontoAktuell() });
      if (lebt.current) setErgebnis(r);
      if (r && r.gelaufen) {
        try { (await import("../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["dokumente"] }); } catch { /* hors React */ }
      }
      return r;
    } catch (e) {
      if (lebt.current) setFehler(klartextBreit(String((e && e.message) || e)));
      return null;
    } finally { if (lebt.current) { setLaeuft(false); neuLesen(); } }
  }, [sync, neuLesen]);

  // LES DEUX DÉCLENCHEURS AUTOMATIQUES : l'ouverture et le retour du réseau.
  useEffect(() => {
    if (!sync) return undefined;
    const g = gestenLesen({ konto: kontoAktuell() });
    const start = Array.isArray(g) && g.some((x) => x.status === GESTE_STATUS.AUSSTEHEND)
      ? setTimeout(() => { uebertragen(); }, 0) : null;
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") {
      return () => { if (start) clearTimeout(start); };
    }
    const an = () => { uebertragen(); };
    window.addEventListener("online", an);
    return () => { if (start) clearTimeout(start); window.removeEventListener("online", an); };
  }, [sync, uebertragen]);

  // R3638 (NOTFALL Prod) — LE TROISIÈME DÉCLENCHEUR : une NOUVELLE lecture
  // fraîche de l'hôte relance la file qui attend, une fois par file
  // (`nachFrischerLesung`, unterwegs-sync.js). Le passage relit lui-même.
  const nachLesung = useRef("");
  useEffect(() => {
    if (!sync || typeof sync.nachFrischerLesung !== "function") return;
    const sig = sync.nachFrischerLesung({ quelle, dokumente: liveDokumente, frisch: dokumenteFrisch(),
      gesten: gestenLesen({ konto: kontoAktuell() }), zuletzt: nachLesung.current });
    if (!sig) return;
    nachLesung.current = sig;
    uebertragen();
  }, [sync, quelle, liveDokumente, uebertragen]);

  // BUGS-947 · S010-4 — CES DEUX PORTES-CI N'AVAIENT PAS LE FILET DE LEUR
  // VOISINE. `uebertragen`, juste au-dessus, attrape la panne, la montre et
  // ne touche à l'état que si la bande vit encore (`lebt.current`). Ces deux
  // gestes-ci n'avaient ni `catch` ni garde : une porte qui JETTE (stockage
  // refusé, Verlauf hors ligne, clé abîmée) partait en « unhandled
  // rejection », et la personne voyait un bouton qui rend la main SANS un
  // mot — son geste n'était ni écarté ni rendu, et rien ne le disait.
  // Et `r.refus` était lu SANS garde : une porte qui ne rend rien du tout
  // levait là, sur la ligne censée AFFICHER l'erreur.
  const verwerfenBestaetigen = async () => {
    if (!sync || !verwerfen) return;
    try {
      const r = await sync.gesteVerwerfenMitSpur(verwerfen.id, {
        konto: kontoAktuell(), von: (person && person.name) || name, grund: verwerfen.grund,
      });
      if (!lebt.current) return;
      if (r?.refus) { setFehler(r.refus.text); return; }
      setVerwerfen(null); setFehler(""); neuLesen();
    } catch (e) {
      if (lebt.current) setFehler(klartextBreit(String((e && e.message) || e)));
    }
  };
  const wiederherstellen = async (id) => {
    if (!sync || holt.current) return;
    holt.current = true; try {
      const r = await sync.gesteWiederherstellenMitSpur(id, { konto: kontoAktuell(), von: (person && person.name) || name });
      if (!lebt.current) return;
      if (r?.refus) { setFehler(r.refus.text); return; }
      setFehler(""); neuLesen();
    } catch (e) {
      if (lebt.current) setFehler(klartextBreit(String((e && e.message) || e)));
    } finally { holt.current = false; }
  };

  const gesten = stand.gesten;
  const sichtbar = Array.isArray(gesten) ? gesten.filter((g) => g.status !== GESTE_STATUS.BESTAETIGT) : null;
  const bestaetigt = Array.isArray(gesten) ? gesten.filter((g) => g.status === GESTE_STATUS.BESTAETIGT) : [];
  const offen = Array.isArray(gesten) ? gesten.filter((g) => g.status === GESTE_STATUS.AUSSTEHEND).length : 0;
  const mappeGemessen = !!(mappe && mappe.gemessen === true);
  const kopieMappe = quelle === "geraet" && unterwegs.mappe ? unterwegs.mappe : null;

  // RIEN À DIRE, RIEN DE RENDU : sans lecture fournie par l'hôte et sans
  // aucun geste sur l'appareil, la bande se tait (la Mappe dit le reste).
  const etwas = (still ? quelle === "geraet" || quelle === "keine" : !!quelle) || sichtbar === null || (sichtbar && sichtbar.length > 0) || bestaetigt.length > 0
    || (typeof stand.fremd === "number" && stand.fremd > 0) || stand.korb === null
    || (Array.isArray(stand.korb) && stand.korb.length > 0);
  if (!etwas) return null;

  return (
    <section className={klasse} data-anker="ln-unterwegs" data-quelle={quelle || "unbekannt"}>
      <h3 className="sm-abs-h"><span>{tt("Unterwegs")}</span>
        {offen ? <span className="sm-chip" data-anker="ln-unterwegs-offen">{offen}</span> : null}
      </h3>

      {/* 1 — D'OÙ VIENT CE QUE LA MAPPE MONTRE. */}
      {quelle === "live" &&
        <p className="sm-sub" data-anker="ln-unterwegs-lesestand">
          <span className="wchip green">{tt("Mit Netz")}</span> {tt("Vom Server gelesen.")}
        </p>}
      {quelle === "geraet" &&
        <p data-anker="ln-unterwegs-lesestand">
          <span className="wchip amber">{tt(mitNetz ? "Nicht neu gelesen" : "Kein Netz")}</span> {tt("Mappe vom Gerät")}
          {" · "}<span data-anker="ln-unterwegs-gelesen-am">{tt("gelesen am")} {zeitText(unterwegs.gelesenAm) || tt("nicht bekannt")}</span>
        </p>}
      {quelle === "keine" &&
        <p className="sm-stumm" data-anker="ln-unterwegs-nicht-gelesen">
          <span className="sm-stumm-t">{tt("nicht gelesen")}</span>
          <em className="sm-stumm-w">{tt((unterwegs.grund !== "keine" && MAPPE_GRUND_TEXT[unterwegs.grund]) || MAPPE_GRUND_TEXT[mitNetz ? "keine_trotz_netz" : "keine"])}</em>
        </p>}
      {quelle === "laedt" &&
        <p className="sm-leer" data-anker="ln-unterwegs-laedt">{tt("Wird geladen, noch nichts gelesen.")}</p>}

      {/* 2 — LA COPIE POUR UNTERWEGS. */}
      {kopie && kopie.gespeichert &&
        <p className="sm-sub" data-anker="ln-unterwegs-kopie">
          {tt("Für unterwegs auf diesem Gerät gespeichert")} · {zeitText(kopie.mappe.gelesenAm) || tt("nicht bekannt")}
        </p>}
      {kopie && !kopie.gespeichert &&
        <p className="sm-leer" data-anker="ln-unterwegs-kopie-fehlt">{tt(MAPPE_GRUND_TEXT[kopie.grund] || kopie.grund)}</p>}

      {/* La copie, quand le plan lui-même n'a pas pu être lu : sans elle, la
          Mappe dirait seulement « Der Plan wurde nicht gelesen ». */}
      {kopieMappe && !mappeGemessen &&
        (kopieMappe.schichten.length
          ? <ul className="sm-liste" data-anker="ln-unterwegs-schichten">
            {kopieMappe.schichten.map((s, i) => (
              <KopieSchicht key={(s.einsatz && s.einsatz.id) || i} s={s}
                dokumente={kopieMappe.dokumente} onDokument={onDokument} />))}
          </ul>
          : <p className="sm-leer" data-anker="ln-unterwegs-schichten-leer">{tt("Für heute steht keine Schicht in deinem Plan.")}</p>)}

      {/* 3 — LES GESTES PRIS SANS RÉSEAU. */}
      {sichtbar === null &&
        <p className="kmo-fehler" role="alert" data-anker="ln-unterwegs-gesten-unlesbar">
          {tt("Die Erfassungen auf diesem Gerät sind nicht lesbar. Es wird nichts überschrieben.")}</p>}
      {sichtbar && sichtbar.length > 0 &&
        <ul className="sm-liste" data-anker="ln-unterwegs-gesten">
          {sichtbar.map((g) => (
            <li key={g.ereignisId} data-anker="ln-unterwegs-geste" data-status={g.status} data-ereignis={g.ereignisId}>
              <span className={`wchip ${CHIP_FARBE[g.status] || "amber"}`} data-anker="ln-unterwegs-status">
                {tt(GESTE_STATUS_CHIP[g.status] || g.status)}</span>
              <b>{` ${tt(GESTE_ART_LABEL[g.art] || g.art)}`}</b>
              {g.zoneLabel || g.zone ? <span className="sm-sub">{` · ${tt(g.zoneLabel || g.zone)}`}</span> : null}
              {g.betreff ? <span className="sm-sub">{` · ${g.betreff}`}</span> : null}
              <span className="sm-sub" data-anker="ln-unterwegs-geste-zeit">
                {` · ${tt("erfasst am")} ${zeitText(g.gesteAm) || tt("nicht bekannt")}`}</span>
              <p className="sm-sub">{tt(GESTE_STATUS_TEXT[g.status] || g.status)}</p>
              {g.status === GESTE_STATUS.AUSSTEHEND && g.wartet && sync && sync.WARTET_TEXT[g.wartet] &&
                <p className="sm-sub" data-anker="ln-unterwegs-wartet">{tt(sync.WARTET_TEXT[g.wartet])}</p>}
              {g.status === GESTE_STATUS.REEXAMEN && sync &&
                <div data-anker="ln-unterwegs-reexamen">
                  <p className="kmo-fehler">{tt(sync.REEXAMEN_GRUND[g.grund] || g.grund)}</p>
                  <p className="sm-sub">{tt(sync.REEXAMEN_AUSWEG)}</p>
                  {typeof g.gemeldet === "number"
                    ? <p className="sm-sub" data-anker="ln-unterwegs-gemeldet">{`${g.gemeldet} ${tt("Benachrichtigungen")}`}</p> : null}
                </div>}
              {g.status === GESTE_STATUS.ABGELEHNT && g.refus &&
                <p className="kmo-fehler" data-anker="ln-unterwegs-abgelehnt">{tt(g.refus.text || g.refus.code)}</p>}
              {g.status !== GESTE_STATUS.AUSSTEHEND && sync &&
                (verwerfen && verwerfen.id === g.ereignisId
                  ? <div className="kmo-akt">
                    <input className="inp" value={verwerfen.grund} aria-label={tt("Grund")}
                      data-anker="ln-unterwegs-verwerfen-grund"
                      onChange={(ev) => { const v = ev.target.value; setVerwerfen((x) => ({ ...x, grund: v })); }} />
                    <button type="button" className="btn-prim" disabled={!String(verwerfen.grund).trim()}
                      title={String(verwerfen.grund).trim() ? tt("Die Erfassung mit diesem Grund verwerfen. Sie bleibt im Papierkorb.") : tt("Zuerst einen Grund eintragen.")}
                      data-anker="ln-unterwegs-verwerfen-bestaetigen" onClick={verwerfenBestaetigen}>{tt("Verwerfen")}</button>
                    <button type="button" className="btn-ghost" data-anker="ln-unterwegs-verwerfen-abbrechen"
                      onClick={() => setVerwerfen(null)}>{tt("Abbrechen")}</button>
                  </div>
                  : <button type="button" className="btn-ghost" data-anker="ln-unterwegs-verwerfen"
                    title={tt("Die Erfassung mit Grund verwerfen. Sie bleibt im Papierkorb und kann zurückgeholt werden.")}
                    onClick={() => setVerwerfen({ id: g.ereignisId, grund: "" })}>{tt("Verwerfen")}</button>)}
            </li>))}
        </ul>}
      {bestaetigt.length > 0 &&
        <p className="sm-sub" data-anker="ln-unterwegs-bestaetigt">{`${bestaetigt.length} ${tt("vom Server bestätigt")}`}</p>}
      {typeof stand.fremd === "number" && stand.fremd > 0 &&
        <p className="sm-sub" data-anker="ln-unterwegs-fremd">
          {`${stand.fremd} ${tt("Erfassungen eines anderen Kontos liegen auf diesem Gerät. Sie werden hier weder gezeigt noch gesendet.")}`}</p>}
      {Array.isArray(stand.korb) && stand.korb.length > 0 &&
        <ul className="sm-liste" data-anker="ln-unterwegs-papierkorb">
          {stand.korb.map((e) => (
            <li key={e.geste.ereignisId} data-anker="ln-unterwegs-verworfen">
              <span className="sm-sub">{`${tt("Verworfen")} · ${tt(GESTE_ART_LABEL[e.geste.art] || e.geste.art)} · ${e.verworfen.grund}`}</span>
              {sync
                ? <button type="button" className="btn-ghost" data-anker="ln-unterwegs-wiederherstellen"
                  onClick={() => wiederherstellen(e.geste.ereignisId)}>{tt("Zurückholen")}</button> : null}
            </li>))}
        </ul>}

      {/* 4 — LA SYNCHRONISATION, à la main. */}
      <div className="aktionen-unten sm-akt">
        <button type="button" className="btn-ghost" data-anker="ln-unterwegs-uebertragen"
          disabled={laeuft || !sync || !offen}
          title={laeuft ? tt("Wird übertragen …") : !offen ? tt("Keine Erfassung wartet auf die Übertragung.") : tt("Die Erfassungen jetzt an den Server übertragen.")}
          onClick={uebertragen}>{tt("Jetzt übertragen")}</button>
      </div>
      {ergebnis && ergebnis.gelaufen === false && ergebnis.grund && sync &&
        <p className="sm-sub" data-anker="ln-unterwegs-ergebnis">{tt(sync.SYNC_GRUND[ergebnis.grund] || ergebnis.grund)}</p>}
      {fehler && <p className="kmo-fehler" role="alert" data-anker="ln-unterwegs-fehler">{tt(fehler)}</p>}
    </section>
  );
}
