// ============================================================
//  TAGESBERICHT · ANHÄNGE — la zone compacte en bas du jour (clé tagesbericht:anhang, migration 20261127120000).
//  Montée par TagEditor SEULEMENT clé AN (module ET tagesbericht:anhang) : clé AUS, ce fichier n'est jamais rendu.
//   · `nurLesen` faux (Mein › Tag, SON jour, pas dans le futur) : « Datei anhängen » (input file multiple ; son
//     `accept` laisse le téléphone proposer l'appareil photo), la liste (icône, nom, taille, Öffnen, Entfernen), la
//     progression de chaque envoi (anmelden → senden → bestätigen) et ses refus en clair (trop gros, type refusé,
//     plus de 10, jour pas encore enregistré) ;
//   · `nurLesen` vrai (Team › Lesen › Tag, la leitung) : la liste seule, avec « Öffnen » (URL signée courte).
//  Le serveur juge tout (soi, leitung ; limites) ; ce composant ne fait que dire le refus avant l'envoi.
// ============================================================
import { useEffect, useId, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { anhangRepository } from "../anhangRepository.js";
import { ANHANG_ACCEPT, ANHANG_MAX_TAG, anhangArt, anhangPruefen, groesseText } from "../anhang.js";

const ART_LABEL = Object.freeze({ pdf: "PDF", bild: "Bild", word: "DOC", excel: "XLS", datei: "Datei" });
const PHASEN = Object.freeze({ anmelden: [1, "Wird vorbereitet …"], senden: [2, "Wird gesendet …"], bestaetigen: [3, "Wird geprüft …"] });
const istFehler = (r) => !!r && typeof r === "object" && typeof r.fehler === "string";

export default function AnhaengeBlock({ datum, profilId = null, nurLesen = false, gespeichert = true }) {
  const basis = "tb-anh-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const eingabe = useRef(null);
  const lebt = useRef(true);
  const [liste, setListe] = useState([]);
  const [laedt, setLaedt] = useState(true);
  const [lesefehler, setLesefehler] = useState(null);
  const [laeufe, setLaeufe] = useState([]);        // [{ key, name, groesse, art, phase, fehler }]
  const [aktionFehler, setAktionFehler] = useState(null);
  const lauf = useRef(0);

  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  const tabRunde = useTabellenRunde(/^tagesbericht_anhaenge$/); useEffect(() => {
    let weg = false;
    setLaedt(true); setLesefehler(null);
    Promise.resolve(anhangRepository.lesen({ profil: nurLesen ? profilId : null, von: datum, bis: datum })).then((r) => {
      if (weg) return;
      if (istFehler(r)) { setLesefehler(r.fehler); setListe([]); }
      else setListe(Array.isArray(r && r.anhaenge) ? r.anhaenge : []);
      setLaedt(false);
    });
    return () => { weg = true; };
  }, [datum, profilId, nurLesen, tabRunde]);

  const laufSetzen = (key, patch) => { if (lebt.current) setLaeufe((alt) => alt.map((l) => (l.key === key ? { ...l, ...patch } : l))); };
  const offeneLaeufe = laeufe.filter((l) => !l.fehler).length;
  const voll = liste.length + offeneLaeufe >= ANHANG_MAX_TAG;

  async function senden(dateien) {
    let da = liste.length + offeneLaeufe;
    for (const datei of dateien) {
      lauf.current += 1;
      const key = "l" + lauf.current;
      const vorher = anhangPruefen(datei, da);
      setLaeufe((alt) => [...alt, { key, name: datei.name, groesse: datei.size, art: anhangArt(datei.name, datei.type), phase: vorher ? null : "anmelden", fehler: vorher }]);
      if (vorher) continue;
      da += 1;
      const r = await anhangRepository.hochladen({ datum, datei, schonDa: da - 1, onPhase: (phase) => laufSetzen(key, { phase }) });
      if (!lebt.current) return;
      if (istFehler(r)) { laufSetzen(key, { fehler: r.fehler, phase: null }); da -= 1; continue; }
      setListe((alt) => [...alt, r]);
      setLaeufe((alt) => alt.filter((l) => l.key !== key));
    }
  }

  function gewaehlt(e) {
    const dateien = Array.from((e && e.target && e.target.files) || []);
    if (e && e.target) e.target.value = "";
    if (dateien.length) senden(dateien);
  }

  async function oeffnen(a) {
    setAktionFehler(null);
    let fenster = null;
    try { fenster = typeof window !== "undefined" && window.open ? window.open("", "_blank") : null; } catch { fenster = null; }
    const r = await anhangRepository.oeffnen({ pfad: a.pfad });
    if (istFehler(r) || !r || !r.url) {
      try { if (fenster) fenster.close(); } catch { /* fenêtre déjà fermée */ }
      if (lebt.current) setAktionFehler((r && r.fehler) || tt("Datei konnte nicht geöffnet werden."));
      return;
    }
    try {
      if (fenster) { fenster.opener = null; fenster.location.href = r.url; } else window.location.assign(r.url);
    } catch { /* bloqué par le navigateur */ }
  }

  async function entfernen(a) {
    setAktionFehler(null);
    const ja = await frage({ titel: tt("Anhang „{name}“ entfernen?").replace("{name}", a.name),
      text: tt("Die Datei wird sofort und endgültig gelöscht."), okLabel: tt("Entfernen"), abbrechenLabel: tt("Abbrechen"), gefahr: false });
    if (!ja) return;
    const r = await anhangRepository.archivieren({ id: a.id });
    if (!lebt.current) return;
    if (istFehler(r)) { setAktionFehler(r.fehler); return; }
    setListe((alt) => alt.filter((x) => x.id !== a.id));
  }

  const titelId = basis + "-titel";
  const hinweisId = basis + "-hinweis";
  const leer = !laedt && !lesefehler && liste.length === 0 && laeufe.length === 0;

  return (
    <section className="tb-anhaenge" aria-labelledby={titelId} data-anker="tagesbericht.anhaenge" data-modus={nurLesen ? "lesen" : "schreiben"}>
      <header className="tb-anhaenge-kopf">
        <h3 id={titelId} className="tb-anhaenge-titel">{tt("Anhänge")}</h3>
        {liste.length ? <span className="tb-anhaenge-zahl">{nurLesen ? String(liste.length) : liste.length + " / " + ANHANG_MAX_TAG}</span> : null}
        {nurLesen ? null : (<>
          <button type="button" className="tb-knopf tb-anhaenge-knopf" data-anker="tagesbericht.anhaenge.anhaengen"
            aria-describedby={hinweisId} disabled={!gespeichert || voll || laedt} title={!gespeichert ? tt("Bitte den Tag zuerst speichern, dann Dateien anhängen.") : voll ? tt("Höchstens 10 Anhänge pro Tag") : undefined}
            onClick={() => { if (eingabe.current) eingabe.current.click(); }}>
            <span className="tb-anhaenge-plus" aria-hidden="true">+</span>{tt("Datei anhängen")}
          </button>
          <input ref={eingabe} type="file" multiple accept={ANHANG_ACCEPT} className="tb-anhaenge-eingabe" hidden
            aria-label={tt("Datei anhängen")} tabIndex={-1} onChange={gewaehlt} data-anker="tagesbericht.anhaenge.eingabe" />
        </>)}
      </header>

      {nurLesen ? null : (
        <p id={hinweisId} className="tb-anhaenge-hinweis">
          {!gespeichert ? tt("Bitte den Tag zuerst speichern, dann Dateien anhängen.")
            : voll ? tt("Höchstens 10 Anhänge pro Tag")
            : tt("PDF, Foto (JPG, PNG, HEIC), Word oder Excel · bis 10 MB · höchstens 10 pro Tag")}
        </p>
      )}

      {laedt ? <p className="tb-anhaenge-leer" role="status">{tt("Anhänge werden geladen …")}</p> : null}
      {lesefehler ? <p className="tb-fehler" role="alert">{lesefehler}</p> : null}
      {leer ? <p className="tb-anhaenge-leer">{nurLesen ? tt("Keine Anhänge an diesem Tag.") : tt("Noch keine Anhänge.")}</p> : null}

      {liste.length || laeufe.length ? (
        <ul className="tb-anhaenge-liste">
          {liste.map((a) => {
            const art = anhangArt(a.name, a.typ);
            return (
              <li key={a.id} className="tb-anhang" data-art={art}>
                <span className="tb-anhang-icon" data-art={art} aria-hidden="true">{ART_LABEL[art]}</span>
                <span className="tb-anhang-text">
                  <span className="tb-anhang-name" title={a.name}>{a.name}</span>
                  <span className="tb-anhang-meta">{groesseText(a.groesse)}</span>
                </span>
                <span className="tb-anhang-aktion">
                  <button type="button" className="tb-knopf tb-anhang-oeffnen" aria-label={tt("Öffnen") + ": " + a.name} onClick={() => oeffnen(a)}>{tt("Öffnen")}</button>
                  {nurLesen ? null : (
                    <button type="button" className="tb-knopf tb-anhang-entfernen" aria-label={tt("Entfernen") + ": " + a.name} onClick={() => entfernen(a)}>{tt("Entfernen")}</button>
                  )}
                </span>
              </li>
            );
          })}
          {laeufe.map((l) => (
            <li key={l.key} className={"tb-anhang tb-anhang--laeuft" + (l.fehler ? " tb-anhang--fehler" : "")} data-art={l.art} data-phase={l.phase || undefined}>
              <span className="tb-anhang-icon" data-art={l.art} aria-hidden="true">{ART_LABEL[l.art]}</span>
              <span className="tb-anhang-text">
                <span className="tb-anhang-name" title={l.name}>{l.name}</span>
                {l.fehler
                  ? <span className="tb-anhang-fehler" role="alert">{l.fehler}</span>
                  : <span className="tb-anhang-meta" role="status">{groesseText(l.groesse)} · {tt((PHASEN[l.phase] || PHASEN.anmelden)[1])}</span>}
                {l.fehler ? null : (
                  <progress className="tb-anhang-fortschritt" max={3} value={(PHASEN[l.phase] || PHASEN.anmelden)[0]}
                    aria-label={tt("Fortschritt") + ": " + l.name} />
                )}
              </span>
              {l.fehler ? (
                <span className="tb-anhang-aktion">
                  <button type="button" className="tb-knopf tb-anhang-schliessen" aria-label={tt("Meldung schließen") + ": " + l.name}
                    onClick={() => setLaeufe((alt) => alt.filter((x) => x.key !== l.key))}>{tt("OK")}</button>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {aktionFehler ? <p className="tb-fehler" role="alert">{aktionFehler}</p> : null}
    </section>
  );
}
