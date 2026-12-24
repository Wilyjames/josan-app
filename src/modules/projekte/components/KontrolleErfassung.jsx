// ============================================================
//  KontrolleErfassung — R34 · 27.10.2026. Inhaber : « on doit pouvoir
//  choisir ». Je Bogen : „Auf Papier ausfüllen“ (Standard, wie bisher) oder
//  „In der App ausfüllen“ — Bewertungen, Sicherungskräfte, Bemerkungen
//  (mit dem zweiten Bereich des Abschnitts 7), Mängel mit Frist,
//  Verantwortlichem und Fotos. Das Modell ist `lib/kontrolleErfassung.js`,
//  das Speichern `kontrolleErfassungSpeichern.js` (über das Hôte).
//
//  RECHTE : schreiben darf, wer „dateien“ ODER „qm_freigabe“ hat (Koordinator
//  27.10, Variante a ; das Hôte rechnet `darfSchreiben`, die Tür
//  `dokumentAblage.kontrolleErfassen` prüft es noch einmal) ; alle anderen
//  sehen die Erfassung, ohne sie zu ändern. Ein unterschriebener Bogen
//  ändert sich nur in einer neuen Version.
//
//  CHARTE 4B : nur bestehende Klassen (`kvb-`, `chip-pick`, `inp`, Knöpfe),
//  jedes Wort durch `tt()`.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { lnAuditFixAn } from "../../ln/auditFix1208.js";   // M3 AUDIT C22
import { tt } from "../../../i18n.js"; import { entwurfAbmelden } from "../../../lib/entwurfWache.js"; import { entwurfStart, istGeaendert, entwurfSichern, nachGespeichert, nachNeuemStand, entwurfVerwerfen, fotoAnMangel } from "../kontrolleEntwurf.js"; // AUDIT 14-H2 : en fin de ligne, la l.35 (getFile) est citée par LAUF-4/liens
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { prepFile } from "../../../lib/files.js"; import { dateiFuerAnsicht } from "../../../lib/dateiGemerkt.js";   // 18.11 lenteur : pièce AFFICHÉE au montage (perf:datei_ansicht_merken, AUS = getFile tel quel)
import {
  erfassungLesen, kraefteVorschlag, fristText, ERFASSUNG, BEWERTUNG_SKALA, PRUEFPUNKTE, BEMERKUNGEN,
  KRAEFTE_SPALTEN, KRAEFTE_ZEILEN_AUF_DEM_BOGEN, MANGEL_ABSCHNITTE,
} from "../../../lib/kontrolleErfassung.js";

const LEERE_KRAFT = () => Object.fromEntries(KRAEFTE_SPALTEN.map((s) => [s.feld, ""]));
const naechsteId = (maengel) => `M${maengel.reduce((m, x) => Math.max(m, Number(String(x.id || "").replace(/\D/g, "")) || 0), 0) + 1}`;

function FotoVorschau({ id }) {
  const [url, setUrl] = useState(null); const [kaputt, setKaputt] = useState(false);   // M3 AUDIT C22 (clé ln:audit_fix_1208) : AN, une photo illisible (introuvable, réseau) le DIT au lieu d'un libellé muet
  useEffect(() => {
    let lebt = true;
    dateiFuerAnsicht(id).then((f) => { if (lebt) { setUrl(f && f.data ? f.data : null); setKaputt(!(f && f.data)); } }).catch(() => { if (lebt) setKaputt(true); });
    return () => { lebt = false; };
  }, [id]);
  return url
    ? <img src={url} alt={tt("Foto zum Mangel")} width={72} height={72} />
    : <span className="kvb-e-grund">{tt("Foto")} {id}{kaputt && lnAuditFixAn() ? ` — ${tt("nicht ladbar")}` : ""}</span>;
}

export default function KontrolleErfassung({ dokument, darfSchreiben = false, onSpeichern, onFoto, toast, gleichApp = false }) {
  const gespeichert = useMemo(() => erfassungLesen(dokument), [dokument]);
  // AUDIT 14-H2 (30.10.2026, delta H) — la saisie ne se perd plus sans un mot.
  // Les décisions vivent dans `../kontrolleEntwurf.js` (pures, au banc) ; ici
  // on ne fait que les appeler aux bons moments.
  const schluessel = dokument && dokument.id ? `kontrolle:${dokument.id}` : null;
  const [z, setZ] = useState(() => entwurfStart(dokument, schluessel));
  const e = z.e;
  const setE = (f) => setZ((alt) => ({ ...alt, e: typeof f === "function" ? f(alt.e) : f, gespeichertStand: null }));
  const ueberholt = z.ueberholt;
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const zRef = useRef(z);
  useEffect(() => { zRef.current = z; });
  const vorherRef = useRef(gespeichert);
  // Ein anderer Bogen, oder eine neue Fassung desselben : das Formular folgt —
  // AUSSER es trägt ungespeicherte Eingaben (dann „überholt“).
  useEffect(() => {
    const vorher = vorherRef.current; vorherRef.current = gespeichert;
    if (vorher === gespeichert) return;
    setZ(nachNeuemStand(dokument, zRef.current, schluessel)); setFehler("");
  }, [gespeichert, dokument, schluessel]);

  const gesperrt = !!(dokument && Array.isArray(dokument.unterschriften) && dokument.unterschriften.length);
  const kannAendern = darfSchreiben && !gesperrt && typeof onSpeichern === "function";
  const geaendert = istGeaendert(dokument, z);
  useEffect(() => { entwurfSichern(dokument, z, schluessel); }, [dokument, z, schluessel]);
  useEffect(() => () => { if (schluessel) entwurfAbmelden(schluessel); }, [schluessel]);

  const speichern = async (naechste = e) => {
    if (!kannAendern || laeuft) return;
    setLaeuft(true); setFehler("");
    try {
      const r = await onSpeichern(naechste);
      if (r && r.refus) { setFehler(tt(r.refus.text || "Speichern abgelehnt.")); return; }
      setZ((alt) => nachGespeichert(alt, naechste, schluessel));
      if (toast) {
        const nk = r && r.nk;
        const n = nk ? nk.erfasst.length + nk.massnahmen.length : 0;
        toast(n ? `${tt("Erfassung gespeichert")} · ${tt("Nichtkonformitäten-Register nachgeführt")}` : tt("Erfassung gespeichert"));
        if (nk && nk.ohneRecht.length) toast(tt("Mängel mit Frist bleiben auf dem Bogen: das Recht für das Nichtkonformitäten-Register fehlt."), "warn");
      }
    } catch {
      setFehler(tt("Speichern fehlgeschlagen."));
    } finally { setLaeuft(false); }
  };

  const modusWaehlen = (modus) => {
    if (!kannAendern || e.modus === modus) return;
    const naechste = { ...e, modus,
      kraefte: modus === ERFASSUNG.APP && !e.kraefte.length ? kraefteVorschlag(dokument) : e.kraefte };
    setE(naechste);
    speichern(naechste);
  };
  // 24.12.2026 — « Kontrolle jetzt machen » (Quality Manager) : le Bogen vide s'ouvre déjà sur « In der App ausfüllen », une fois. Rien n'est écrit avant « Speichern » ; un Bogen commencé garde son choix.
  const gleich = useRef(gleichApp);
  useEffect(() => {
    if (!gleich.current || !kannAendern || !dokument) return; gleich.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- un vœu lu une fois, quand le Bogen est là
    if (e.modus !== ERFASSUNG.APP) setE((alt) => ({ ...alt, modus: ERFASSUNG.APP, kraefte: alt.kraefte.length ? alt.kraefte : kraefteVorschlag(dokument) }));
  });
  const setze = (patch) => setE((alt) => ({ ...alt, ...patch }));
  const kraftSetzen = (i, feld, wert) => setze({ kraefte: e.kraefte.map((r, j) => (j === i ? { ...r, [feld]: wert } : r)) });
  const mangelSetzen = (i, patch) => setze({ maengel: e.maengel.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  const fotoHinzufuegen = async (i, datei) => {
    if (!datei || typeof onFoto !== "function") return; const ziel = (e.maengel[i] || {}).id || i;   // audit 11.11 : le Mangel VISÉ, retenu avant l'attente
    try {
      const pf = await prepFile(datei);
      const id = await onFoto(pf);
      if (id) setE((alt) => fotoAnMangel(alt, ziel, id));   // audit 11.11 : sur la saisie COURANTE — l'ancienne ligne réécrivait les Mängel d'AVANT l'envoi (le texte tapé pendant l'envoi de la photo disparaissait, une 2e photo effaçait la 1re)
    } catch { if (toast) toast(tt("Das Foto konnte nicht abgelegt werden."), "warn"); }
  };

  const app = e.modus === ERFASSUNG.APP;
  return (
    <section className="kvb-block" data-testid="kvb-erfassung" data-anker="kontrolle.erfassung">
      <h4>{tt("Kontrollbogen ausfüllen")}</h4>
      <div className="kvb-wahl" role="group" aria-label={tt("Art der Erfassung")}>
        {[[ERFASSUNG.PAPIER, "Auf Papier ausfüllen"], [ERFASSUNG.APP, "In der App ausfüllen"]].map(([m, label]) => (
          <button key={m} type="button" className={"chip-pick" + (e.modus === m ? " on" : "")}
            aria-pressed={e.modus === m} disabled={!kannAendern || laeuft}
            title={!darfSchreiben ? tt("Nur lesen: es fehlt das Recht für Dateien und Postfach oder für die QM-Freigabe.") : gesperrt ? tt("Unterschrieben — Änderungen nur in einer neuen Version.") : ""}
            data-testid={"kvb-erfassung-" + m} data-anker="kontrolle.erfassung-modus" onClick={() => modusWaehlen(m)}>
            {tt(label)}
          </button>
        ))}
      </div>
      {!app &&
        <p className="kvb-leer">{tt("Bewertungen, Mängel und Bemerkungen schreibt der Kontrolleur von Hand auf den ausgedruckten Bogen.")}</p>}
      {gesperrt && <p className="kvb-warn">{tt("Unterschrieben — Änderungen nur in einer neuen Version.")}</p>}
      {!darfSchreiben && <p className="kvb-leer" data-testid="kvb-erfassung-nur-lesen">{tt("Nur lesen.")}</p>}

      {app && <>
        <h4>{tt("Bewertungen")}</h4>
        <ul className="kvb-liste">
          {PRUEFPUNKTE.map((p) => (
            <li key={p.feld}>
              <span className="kvb-e-label">{p.abschnitt}. {tt(p.label)}</span>
              <span className="kvb-wahl">
                {BEWERTUNG_SKALA.map((s) => (
                  <button key={s.wert} type="button" disabled={!kannAendern}
                    title={!darfSchreiben ? tt("Nur lesen: es fehlt das Recht für Dateien und Postfach oder für die QM-Freigabe.") : gesperrt ? tt("Unterschrieben — Änderungen nur in einer neuen Version.") : ""}
                    className={"chip-pick" + (e.bewertungen[p.feld] === s.wert ? " on" : "")}
                    aria-pressed={e.bewertungen[p.feld] === s.wert} data-testid={`kvb-${p.feld}-${s.wert}`}
                    onClick={() => setze({ bewertungen: { ...e.bewertungen,
                      [p.feld]: e.bewertungen[p.feld] === s.wert ? "" : s.wert } })}>
                    {tt(s.label)}
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <h4>{tt("4. Kontrollierte Sicherungskräfte und Qualifikationen")}</h4>
        {e.kraefte.length > KRAEFTE_ZEILEN_AUF_DEM_BOGEN &&
          <p className="kvb-warn">{tt("Der Bogen hat sechs Zeilen; weitere stehen unter „Im Formular gekürzt“.")}</p>}
        <ul className="kvb-liste" data-testid="kvb-kraefte">
          {e.kraefte.map((r, i) => (
            <li key={"k" + i}>
              {KRAEFTE_SPALTEN.map((sp) => (sp.werte
                ? <JosanWahl key={sp.feld} className="inp" aria-label={tt(sp.label)} disabled={!kannAendern}
                  value={r[sp.feld]} onChange={(ev) => kraftSetzen(i, sp.feld, ev.target.value)}>
                  <option value="">{tt(sp.label)}</option>
                  {sp.werte.map((w) => <option key={w} value={w}>{tt(w)}</option>)}
                </JosanWahl>
                : <input key={sp.feld} className="inp" aria-label={tt(sp.label)} placeholder={tt(sp.label)}
                  disabled={!kannAendern} value={r[sp.feld]} onChange={(ev) => kraftSetzen(i, sp.feld, ev.target.value)} />))}
              {kannAendern && <button type="button" className="btn-ghost" aria-label={tt("Zeile entfernen")}
                onClick={() => setze({ kraefte: e.kraefte.filter((_, j) => j !== i) })}>{tt("Entfernen")}</button>}
            </li>
          ))}
        </ul>
        {kannAendern && <div className="kvb-akt">
          <button type="button" className="btn-ghost" onClick={() => setze({ kraefte: [...e.kraefte, LEERE_KRAFT()] })}>
            + {tt("Sicherungskraft")}</button>
          {!e.kraefte.length && <button type="button" className="btn-ghost"
            onClick={() => setze({ kraefte: kraefteVorschlag(dokument) })}>{tt("Aus dem Personal übernehmen")}</button>}
        </div>}

        <h4>{tt("Bemerkungen")}</h4>
        {BEMERKUNGEN.map((b) => (
          <label key={b.feld} className="kvb-e-label">
            {tt(b.label)}
            <textarea className="inp" rows={2} disabled={!kannAendern} data-testid={"kvb-" + b.feld}
              value={e.bemerkungen[b.feld]}
              onChange={(ev) => setze({ bemerkungen: { ...e.bemerkungen, [b.feld]: ev.target.value } })} />
          </label>
        ))}

        <h4>{tt("Mängel")}{e.maengel.length ? " · " + e.maengel.length : ""}</h4>
        <ul className="kvb-liste" data-testid="kvb-maengel">
          {e.maengel.map((m, i) => (
            <li key={m.id}>
              <b>{tt("Mangel")} {i + 1}</b>
              <JosanWahl className="inp" aria-label={tt("Abschnitt")} disabled={!kannAendern} value={m.abschnitt}
                onChange={(ev) => mangelSetzen(i, { abschnitt: Number(ev.target.value) })}>
                {MANGEL_ABSCHNITTE.map((a) => <option key={a} value={a}>{tt("Abschnitt")} {a}</option>)}
              </JosanWahl>
              <textarea className="inp" rows={2} aria-label={tt("Beschreibung")} placeholder={tt("Beschreibung")}
                disabled={!kannAendern} value={m.beschreibung} onChange={(ev) => mangelSetzen(i, { beschreibung: ev.target.value })} />
              <DatumFeld className="inp" aria-label={tt("Frist")} disabled={!kannAendern}
                value={m.frist} onChange={(ev) => mangelSetzen(i, { frist: ev.target.value })} />
              <input className="inp" aria-label={tt("Verantwortlich")} placeholder={tt("Verantwortlich")}
                disabled={!kannAendern} value={m.verantwortlich} onChange={(ev) => mangelSetzen(i, { verantwortlich: ev.target.value })} />
              {m.frist && <span className="kvb-e-grund">{tt("Frist")} {fristText(m.frist)}</span>}
              <span className="kvb-wahl">{(m.fotos || []).map((id) => <FotoVorschau key={id} id={id} />)}</span>
              {kannAendern && typeof onFoto === "function" &&
                <label className="btn-ghost">📷 {tt("Foto hinzufügen")}
                  <input type="file" accept="image/*" capture="environment" hidden
                    onChange={(ev) => { fotoHinzufuegen(i, ev.target.files && ev.target.files[0]); ev.target.value = ""; }} />
                </label>}
              {kannAendern && <button type="button" className="btn-ghost"
                onClick={() => setze({ maengel: e.maengel.filter((_, j) => j !== i) })}>{tt("Entfernen")}</button>}
            </li>
          ))}
        </ul>
        {kannAendern && <button type="button" className="btn-ghost" data-testid="kvb-mangel-neu"
          onClick={() => setze({ maengel: [...e.maengel, { id: naechsteId(e.maengel), abschnitt: 8, beschreibung: "", frist: "", verantwortlich: "", fotos: [] }] })}>
          + {tt("Mangel")}</button>}
        <p className="kvb-leer">{tt("Mängel mit Frist und Verantwortlichem gehen beim Speichern in das Nichtkonformitäten-Register.")}</p>
      </>}

      {fehler && <p className="kvb-warn" role="alert">{fehler}</p>}
      {kannAendern && geaendert && <p className="kvb-warn" data-testid="kvb-erfassung-ungespeichert">
        {ueberholt
          ? tt("Der Bogen wurde inzwischen geändert — deine Eingaben sind noch nicht gespeichert.")
          : tt("Ungespeichert — die Eingaben bleiben als Entwurf in diesem Tab.")}</p>}
      {kannAendern && app &&
        <div className="kvb-akt">
          <button type="button" className="btn-prim" disabled={laeuft || !geaendert} data-testid="kvb-erfassung-speichern"
            title={laeuft ? tt("Wird gespeichert …") : !geaendert ? tt("Nichts geändert.") : ""}
            onClick={() => speichern()}>💾 {tt("Erfassung speichern")}</button>
          {geaendert && <button type="button" className="btn-ghost" disabled={laeuft} data-testid="kvb-erfassung-verwerfen"
            onClick={() => setZ(entwurfVerwerfen(dokument, schluessel))}>{tt("Entwurf verwerfen")}</button>}
        </div>}
    </section>
  );
}
