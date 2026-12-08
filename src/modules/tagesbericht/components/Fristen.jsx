// ============================================================
//  TAGESBERICHT · D5 — LES ÉCRANS DES FRISTEN (clé tagesbericht:fristen, avec tagesbericht:modul).
//  Montés SEULEMENT sous la clé (TagEditor, StammEditor, TagesberichteTeam) ; AUS : aucun de ces composants n'est
//  rendu, aucune requête ne part — les écrans d'hier, aux mêmes octets.
//   · <FristMarke faelle heute /> : sur la carte d'une Aufgabe de « Mein Tagesbericht », « Frist: Mo 10.12. » pour chaque
//     échéance de la tâche que la personne PORTE ce jour-là (le serveur en juge : titulaire présent, remplaçant les
//     seuls jours où il porte la fonction ; un titulaire absent ne reçoit rien), dans les 7 jours ; ROUGE (tb-fehler)
//     si elle est dépassée ; « Erledigt » (RPC tagesbericht_frist_erledigen) ; « Rückgängig » archive la coche.
//   · <FristenListe faelle heute /> : les mêmes, pour les tâches qui n'ont pas de carte ce jour-là (un remplaçant voit
//     la tâche d'un autre jour qu'il portera).
//   · <FristEditor thema regel heute /> : GF, onglet Stamm, sur chaque Aufgabe : « Frist » avec la règle dans la
//     LISTE FERMÉE (monatlich am Tag N / letzter Werktag, wöchentlich am Wochentag, quartalsweise, jährlich am TT.MM.)
//     et la Vorschau des 3 prochaines dates (fristen.js, la jumelle du serveur).
//   · <FristenWoche heute /> : GF, Cockpit : les échéances de la semaine PAR FONCTION, jamais par personne :
//     erledigt / offen / überfällig (et « niemand trägt die Funktion » quand elle est ungedeckt).
//  Seulement des classes tb-* existantes (feuille du module inchangée). Aucun lien avec la paie.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native
import {
  FRIST_ARTEN, WOCHENTAGE_LANG, fristDatumKurz, fristZustand, fristenFuerThema, naechsteTermine, plusTage, regelNorm, regelText, wochenAnfang,
} from "../fristen.js";
import { fristenNeuLaden, useFristErledigen, useFristRegeln, useFristSchreiben, useFristenWoche, useMeineFristen } from "../fristenHooks.js";
import { fristNachzuholen, fristUmziehen } from "../fristenRepository.js";

const ZUSTAND_TEXT = Object.freeze({ erledigt: "erledigt", offen: "offen", ueberfaellig: "überfällig" });
const klasseVon = (zustand) => (zustand === "ueberfaellig" ? "tb-fehler" : zustand === "erledigt" ? "tb-hinweis" : "tb-hinweis--zukunft");
const datumLang = (iso) => `${fristDatumKurz(iso)}${iso.slice(0, 4)}`;

/** Une échéance : « Frist: Mo 10.12. », son état, et le geste. */
function FristZeile({ fall, heute, mitTitel = false, erledigen, laeuft }) {
  const zustand = fristZustand(fall, heute);
  const label = `${tt("Frist")}: ${fristDatumKurz(fall.faellig_am)}`;
  return (
    <p className={klasseVon(zustand)} data-anker="tagesbericht.frist" data-zustand={zustand} data-frist={fall.frist_id} data-faellig={fall.faellig_am}>
      <span>{mitTitel ? `${fall.titel} · ` : ""}{label}{zustand !== "offen" ? ` · ${tt(ZUSTAND_TEXT[zustand])}` : ""}</span>{" "}
      {zustand === "erledigt"
        ? <button type="button" className="tb-knopf" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined}
            onClick={() => erledigen({ frist_id: fall.frist_id, faellig_am: fall.faellig_am, zurueck: true })}>{tt("Rückgängig")}</button>
        : <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined}
            onClick={() => erledigen({ frist_id: fall.frist_id, faellig_am: fall.faellig_am })}>{tt("Erledigt")}</button>}
    </p>
  );
}

function useGeste() {
  const { erledigen, laeuft } = useFristErledigen();
  const [fehler, setFehler] = useState(null);
  const los = async (args) => {
    setFehler(null);
    const r = await erledigen(args);
    if (r && typeof r.fehler === "string") setFehler(r.fehler);
  };
  return { los, laeuft, fehler };
}

/** Mes échéances (une lecture partagée : la même requête pour toutes les cartes). */
function useMeineListe() {
  const { daten } = useMeineFristen();
  return daten && Array.isArray(daten.fristen) ? daten.fristen : [];
}

/** Sur la carte d'une Aufgabe : ses échéances (au plus 7 jours avant ; dépassées en rouge). Monté SEULEMENT sous la clé. */
export function FristMarke({ themaId, heute }) {
  const liste = useMeineListe();
  const faelle = fristenFuerThema(liste, themaId);
  const g = useGeste();
  if (!Array.isArray(faelle) || !faelle.length) return null;
  return (
    <div className="tb-werkzeug" data-anker="tagesbericht.fristen.karte">
      {faelle.map((f) => <FristZeile key={f.frist_id + f.faellig_am} fall={f} heute={heute} erledigen={g.los} laeuft={g.laeuft} />)}
      {g.fehler ? <p className="tb-fehler" role="alert">{g.fehler}</p> : null}
    </div>
  );
}

/** Les échéances dont la tâche n'a pas de carte ce jour-là (`ausser` : les tâches qui ont une carte). */
export function FristenListe({ ausser = [], heute }) {
  const liste = useMeineListe();
  const faelle = liste.filter((x) => x && !ausser.includes(x.thema_id));
  const g = useGeste();
  if (!Array.isArray(faelle) || !faelle.length) return null;
  return (
    <section className="tb-funktion" aria-label={tt("Fristen")} data-anker="tagesbericht.fristen.liste">
      <header className="tb-funktion-kopf"><h3>{tt("Fristen")}</h3></header>
      {faelle.map((f) => <FristZeile key={f.frist_id + f.faellig_am} fall={f} heute={heute} mitTitel erledigen={g.los} laeuft={g.laeuft} />)}
      {g.fehler ? <p className="tb-fehler" role="alert">{g.fehler}</p> : null}
    </section>
  );
}

const ART_LABEL = Object.freeze({
  monatlich: "monatlich am Tag …", monatlich_letzter: "monatlich am letzten Werktag", woechentlich: "wöchentlich am …",
  quartalsweise: "quartalsweise", jaehrlich: "jährlich am TT.MM.",
});
const zahl = (v) => (v === "" || v == null || !/^\d{1,2}$/.test(String(v)) ? null : Number(v));
function entwurfAus(regel) {
  const r = regelNorm(regel) || { art: "monatlich", tag: 10 };
  return { art: r.art, tag: String(r.tag ?? 10), wochentag: String(r.wochentag ?? 1), monat: String(r.monat ?? 1) };
}
function regelAus(e) {
  if (e.art === "monatlich_letzter") return { art: e.art };
  if (e.art === "woechentlich") return { art: e.art, wochentag: zahl(e.wochentag) };
  if (e.art === "monatlich") return { art: e.art, tag: zahl(e.tag) };
  return { art: e.art, monat: zahl(e.monat), tag: zahl(e.tag) };
}

/** Stamm › Aufgaben : la règle d'échéance d'une tâche, sa Vorschau, enregistrer / retirer. */
export function FristEditor({ thema, regel = null, heute, offenStart = false }) {
  const [offen, setOffen] = useState(!!offenStart);
  const [e, setE] = useState(() => entwurfAus(regel && regel.regel));
  const [meldung, setMeldung] = useState(null);   // { art, text }
  const { schreiben, laeuft } = useFristSchreiben();
  const entwurf = useMemo(() => regelNorm(regelAus(e)), [e]);
  const ab = regel && regel.gueltig_ab && regel.gueltig_ab > heute ? regel.gueltig_ab : heute;
  const vorschau = useMemo(() => (entwurf ? naechsteTermine(entwurf, ab, 3) : []), [entwurf, ab]);
  const setze = (k) => (ev) => setE((x) => ({ ...x, [k]: ev.target.value }));
  const tid = String((thema && thema.id) || "");

  async function senden(frist, version) {
    setMeldung(null);
    const r = await schreiben({ frist, version });
    if (r && typeof r.fehler === "string") { setMeldung({ art: "fehler", text: r.fehler }); return; }
    setMeldung({ art: "ok", text: frist.archiviert ? tt("Frist entfernt") : tt("Frist gespeichert") });
    if (frist.archiviert) setOffen(false);
  }

  const kopf = regel ? `${tt("Frist")}: ${tt(regelText(regel.regel))}` : tt("Keine Frist");
  if (!offen) {
    return (
      <div className="tb-werkzeug" data-anker="tagesbericht.frist.stamm" data-thema={tid}>
        <span className="tb-hinweis">{kopf}</span>
        <button type="button" className="tb-knopf" data-aktion={`frist.${tid}`} onClick={() => setOffen(true)}>
          {regel ? tt("Frist ändern") : tt("Frist festlegen")}
        </button>
        {meldung ? <span className={meldung.art === "fehler" ? "tb-fehler" : "tb-hinweis"} role={meldung.art === "fehler" ? "alert" : undefined}>{meldung.text}</span> : null}
      </div>
    );
  }
  const feld = (label, k, { min = 1, max = 31 } = {}) => (
    <label className="tb-feld">
      <span className="tb-feld-label">{label}</span>
      <input className="tb-feld-text" type="number" inputMode="numeric" min={min} max={max} name={`frist.${k}.${tid}`} value={e[k]} onChange={setze(k)} />
    </label>
  );
  return (
    <div className="tb-stamm-form" data-anker="tagesbericht.frist.stamm" data-thema={tid}>
      <label className="tb-feld">
        <span className="tb-feld-label">{tt("Frist")}</span>
        <JosanWahl className="tb-feld-text" name={`frist.art.${tid}`} aria-label={tt("Frist")} value={e.art} onChange={setze("art")}>
          {FRIST_ARTEN.map((a) => <option key={a} value={a}>{tt(ART_LABEL[a])}</option>)}
        </JosanWahl>
      </label>
      {e.art === "woechentlich" ? (
        <label className="tb-feld">
          <span className="tb-feld-label">{tt("Wochentag")}</span>
          <JosanWahl className="tb-feld-text" name={`frist.wochentag.${tid}`} aria-label={tt("Wochentag")} value={e.wochentag} onChange={setze("wochentag")}>
            {WOCHENTAGE_LANG.map((w, i) => <option key={w} value={String(i + 1)}>{tt(w)}</option>)}
          </JosanWahl>
        </label>
      ) : null}
      {e.art === "quartalsweise" ? (
        <label className="tb-feld">
          <span className="tb-feld-label">{tt("Monat im Quartal")}</span>
          <JosanWahl className="tb-feld-text" name={`frist.monat.${tid}`} aria-label={tt("Monat im Quartal")} value={e.monat} onChange={setze("monat")}>
            {["1", "2", "3"].map((m) => <option key={m} value={m}>{`${m}. ${tt("Monat")}`}</option>)}
          </JosanWahl>
        </label>
      ) : null}
      {e.art === "jaehrlich" ? feld(tt("Monat"), "monat", { max: 12 }) : null}
      {e.art === "monatlich" || e.art === "quartalsweise" || e.art === "jaehrlich" ? feld(tt("Tag"), "tag") : null}
      <p className="tb-hinweis" data-anker="tagesbericht.frist.vorschau">
        {entwurf
          ? `${tt("Vorschau")}: ${vorschau.map(datumLang).join(" · ")}`
          : tt("Regel ungültig — monatlich (Tag 1–31), letzter Werktag, wöchentlich (Wochentag), quartalsweise oder jährlich (TT.MM.)")}
      </p>
      <p className="tb-hinweis">{tt("Fällt die Frist auf ein Wochenende oder einen Feiertag (RP), gilt der Werktag davor.")}</p>
      <div className="tb-werkzeug">
        <button type="button" className="tb-knopf tb-knopf-prim" data-aktion={`frist.speichern.${tid}`}
          disabled={!entwurf || laeuft} title={!entwurf ? tt("Regel ungültig") : laeuft ? tt("Wird gespeichert …") : undefined}
          onClick={() => senden(regel ? { id: regel.id, regel: entwurf } : { thema_id: tid, regel: entwurf }, regel ? regel.version : null)}>
          {tt("Frist speichern")}
        </button>
        {regel ? (
          <button type="button" className="tb-knopf" data-aktion={`frist.entfernen.${tid}`} disabled={laeuft}
            title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={() => senden({ id: regel.id, archiviert: true }, regel.version)}>
            {tt("Frist entfernen")}
          </button>
        ) : null}
        <button type="button" className="tb-knopf" onClick={() => { setOffen(false); setMeldung(null); }}>{tt("Schließen")}</button>
      </div>
      {meldung ? <p className={meldung.art === "fehler" ? "tb-fehler" : "tb-hinweis"} role={meldung.art === "fehler" ? "alert" : undefined}>{meldung.text}</p> : null}
    </div>
  );
}

/** Stamm › Aufgaben : la règle active de la tâche (lecture partagée des règles), puis l'éditeur. Monté SEULEMENT sous la clé. */
export function FristStamm({ thema, heute, vorgaenger = null }) {
  const { daten } = useFristRegeln();
  const regel = Array.isArray(daten) ? daten.find((r) => r && thema && r.thema_id === thema.id) || null : null;
  const editor = <FristEditor key={`frist-${(thema && thema.id) || ""}-${(regel && regel.version) || 0}`} thema={thema} regel={regel} heute={heute} />;
  // k97p R1 : seulement quand la Frist du prédécesseur n'est pas reportée (sinon : le rendu d'avant, aux mêmes octets)
  if (!fristNachzuholen(thema, vorgaenger, daten, heute)) return editor;   // k97p R1' : borné à la fenêtre de rattrapage
  return <>{editor}<FristNachholen thema={thema} vorgaenger={vorgaenger} heute={heute} /></>;
}

/** k97p R1 : « Frist erneut übertragen » — rejoue le report (idempotent) ; disparaît dès que la règle est posée. */
function FristNachholen({ thema, vorgaenger, heute }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  async function los() {
    if (laeuft) return;
    setLaeuft(true);
    setFehler(null);
    try {
      const u = await fristUmziehen({ alt: String(vorgaenger.id), neu: String(thema.id), ab: thema.gueltig_ab, heute });
      if (u && u.fehler) setFehler(tt("Frist nicht übertragen — bitte erneut versuchen."));   // M3 audit-fix 08.12 (22) : jamais le mot brut du serveur
      fristenNeuLaden();
    } catch { setFehler(tt("Frist nicht übertragen — bitte erneut versuchen.")); } finally {   // M3 audit-fix 08.12 (22) : une exception se dit
      setLaeuft(false);
    }
  }
  return (
    <p className="tb-hinweis" data-anker="tagesbericht.frist.nachholen">
      <span>{tt("Die Frist der bisherigen Aufgabe ist noch nicht übertragen.")}</span>{" "}
      <button type="button" className="tb-knopf" data-aktion={`fnachholen.${thema.id}`} disabled={laeuft}
        title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={los}>{tt("Frist erneut übertragen")}</button>
      {fehler ? <span className="tb-fehler" role="alert">{` ${fehler}`}</span> : null}
    </p>
  );
}

/** Cockpit der Leitung : die Fristen der Woche je Funktion — nie je Person. */
export function FristenWoche({ heute }) {
  const [von, setVon] = useState(() => wochenAnfang(heute));
  const { daten, laedt, fehler } = useFristenWoche(von);
  const funktionen = (daten && Array.isArray(daten.funktionen)) ? daten.funktionen : [];
  return (
    <section className="tb-funktion" aria-label={tt("Fristen der Woche")} data-anker="tagesbericht.fristen.woche">
      <header className="tb-funktion-kopf">
        <h3>{tt("Fristen der Woche")}</h3>
        <span className="tb-hinweis">{`${fristDatumKurz(von)} – ${fristDatumKurz(plusTage(von, 6))}`}</span>
      </header>
      <div className="tb-werkzeug">
        <button type="button" className="tb-knopf" aria-label={tt("Vorherige Woche")} onClick={() => setVon(plusTage(von, -7))}>‹</button>
        <button type="button" className="tb-knopf" onClick={() => setVon(wochenAnfang(heute))}>{tt("Diese Woche")}</button>
        <button type="button" className="tb-knopf" aria-label={tt("Nächste Woche")} onClick={() => setVon(plusTage(von, 7))}>›</button>
      </div>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt ? <p className="tb-hinweis">{tt("Lädt …")}</p> : null}
      {!laedt && !fehler && !funktionen.length ? <p className="tb-hinweis">{tt("Keine Fristen in dieser Woche.")}</p> : null}
      {funktionen.map((f) => (
        <div key={f.funktion_id} data-funktion={f.funktion_id}>
          <h4>{f.funktion}</h4>
          <ul className="tb-stamm-liste">
            {(f.termine || []).map((t) => (
              <li key={t.frist_id + t.faellig_am} className="tb-stamm-zeile" data-zustand={t.zustand}>
                <span>{`${fristDatumKurz(t.faellig_am)} · ${t.titel}`}</span>{" "}
                <span className={klasseVon(t.zustand)}>{tt(ZUSTAND_TEXT[t.zustand] || t.zustand)}</span>
                {t.ungedeckt ? <span className="tb-hinweis">{` · ${tt("niemand trägt die Funktion")}`}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
