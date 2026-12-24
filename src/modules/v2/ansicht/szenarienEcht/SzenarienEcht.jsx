// ============================================================
//  V2 · ÉCRANS · szenarienEcht/SzenarienEcht.jsx (compte 3, lot K-SZENARIEN-ECHT, 19.12.2026) — l'entrée unique
//  « Was willst du wissen? » sur la SEMAINE RÉELLE (concept 10.3 l. 783 ; 8.1 l. 570-587). Montée par V2Szenarien
//  (zwilling/V2Zwilling.jsx) SEULEMENT sous concept:v2_szenarien_echt_1219 ; AUS : V2Szenarien d'hier, à l'octet.
//  Le premier choix est la question métier ; bandeau permanent « Simulation · keine Änderungen am Einsatzplan ».
//  Lecture : appStand() (abonné) ; calcul : modell.js (moteurs existants, copie de l'état, rien d'écrit). Aucun <select>,
//  aucune taille en px, aucun identifiant technique en texte, aucun montant, aucune paie. Aucun nouveau CSS : les classes v2e.
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, VerdiktChip } from "../Teile.jsx";
import { appStand, appStandVersion } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { aktuellerLeser } from "../../anschluss/sicht.js";
import { FRAGEN, BAND, wocheLesen, personenDerWoche, ausfall, fahrzeugeLesen, fahrzeugWeg } from "./modell.js";
import { useLadephase } from "../../../../lib/ladephase.js"; import { v2InfoWertEchtAn, auskunftBeiAusfall } from "./infoWertEcht.js";   // K-INFO-WERT-ECHT (clé AUS : rien de plus à l'écran)

const heuteIsoBerlin = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

function Band() {
  return <p className="v2e-satz" role="note" data-v2-band="simulation">{tt(BAND)}</p>;
}

function NichtGelesen({ was }) {
  const laedt = useLadephase();   // 23.12. : au démarrage « wird geladen », pas « nicht gelesen »
  return <p className="v2e-leise" data-nicht-gelesen="">{`${tt(was)}: ${tt(laedt ? "wird geladen …" : "nicht gelesen")}`}</p>;
}

function Wahl({ label, eintraege, gewaehlt, setze, anker }) {
  return (
    <div className="v2e-wahl" role="group" aria-label={tt(label)} data-wahl={anker}>
      {eintraege.map((x, i) => (
        <button key={i} type="button" aria-pressed={gewaehlt === x.schluessel} onClick={() => setze(gewaehlt === x.schluessel ? null : x.schluessel)}>{x.name}</button>
      ))}
    </div>
  );
}

/** K-INFO-WERT-ECHT : « Welche Auskunft entscheidet? » — calculé seulement sur demande (bouton), jamais à l'ouverture. */
function Auskunft({ w, wer, start = false }) {
  const [offen, setOffen] = useState(start);
  const r = useMemo(() => (offen ? auskunftBeiAusfall(w, wer) : null), [offen, w, wer]);
  return (
    <div className="v2e-karte" data-antwort="auskunft">
      <button type="button" className="v2e-knopf" aria-pressed={offen} data-geste="v2-szenarien-echt-auskunft" onClick={() => setOffen(!offen)}>{tt("Welche Auskunft entscheidet?")}</button>
      {r ? <>
        <p className="v2e-satz">{tt(r.text)}</p>
        {r.fragen.length ? (
          <ul className="v2e-stapel" style={{ listStyle: "none", padding: "0rem" }}>
            {r.fragen.map((f, i) => <li key={i} data-wirkung={f.wirkung}><b>{`${tt(f.frage)}${f.anzahl > 1 ? ` (${f.anzahl} ×)` : ""}`}</b><div>{tt(f.text)}</div></li>)}
          </ul>
        ) : null}
        {r.preis ? <p className="v2e-leise" data-preis="">{tt(r.preis)}</p> : null}
      </> : null}
    </div>
  );
}

function Ausfall({ w, start = null, startInfo = false }) {
  const [wer, setWer] = useState(start);
  const personen = useMemo(() => personenDerWoche(w), [w]);
  const r = useMemo(() => (wer == null ? null : ausfall(w, wer)), [w, wer]);
  if (!personen.length) return <p className="v2e-leise" data-leer="">{tt("In dieser Woche ist niemand eingeplant.")}</p>;
  return (
    <div className="v2e-karte" data-antwort="ausfall">
      <h3>{tt("Wer fällt aus?")}</h3>
      <Wahl label="Person" eintraege={personen} gewaehlt={wer} setze={setWer} anker="person" />
      {r ? <>
        {r.fehler ? <p className="v2e-satz" data-fehler="">{tt(r.fehler)}</p> : r.keinePlanung ? <p className="v2e-satz">{tt("Keine Schicht dieser Woche ist betroffen.")}</p> : (
          <ul className="v2e-stapel" style={{ listStyle: "none", padding: "0rem" }}>
            {r.zeilen.map((z, i) => (
              <li key={i} data-zustand={z.zustand}>
                <b>{`${z.wo} · ${z.wann}`}</b> <VerdiktChip v={{ zustand: z.zustand }} />
                <div className="v2e-leise">{`${tt("Betroffene Stunden")}: ${z.stunden}`}</div>
                {z.ersatz ? <div>{tt(z.ersatz)}</div> : <div>{`${tt("Es fehlt")}: ${z.fehlt || tt("nicht gelesen")}`}</div>}
                {z.umbau ? <div className="v2e-leise">{tt(z.umbau)}</div> : null}
                {z.fahrt ? <div className="v2e-leise" data-fahrt="">{tt(z.fahrt)}</div> : null}
              </li>
            ))}
          </ul>
        )}
        {(r.bestehend || []).map((x, i) => <p key={`d${i}`} className="v2e-leise" data-bestehend="">{tt(x)}</p>)}
        {!r.fehler && r.zeilen.some((z) => !z.ersatz) && v2InfoWertEchtAn() ? <Auskunft key={wer} w={w} wer={wer} start={startInfo} /> : null}
        {r.nichtGelesen.length ? <p className="v2e-leise" data-quellen="">{`${tt("Nicht gelesen")}: ${r.nichtGelesen.map((q) => tt(q)).join(", ")}`}</p> : null}
      </> : null}
    </div>
  );
}

function FahrzeugWeg({ stand, heute, start = null }) {
  const [welches, setWelches] = useState(start);
  const fz = useMemo(() => fahrzeugeLesen(stand), [stand]);
  const r = useMemo(() => (welches == null ? null : fahrzeugWeg(stand, welches, { heute })), [stand, welches, heute]);
  if (!fz.gelesen) return <NichtGelesen was="Fuhrpark" />;
  if (!fz.fahrzeuge.length) return <p className="v2e-leise" data-leer="">{tt("Im Fuhrpark ist kein Fahrzeug eingetragen.")}</p>;
  return (
    <div className="v2e-karte" data-antwort="fahrzeug">
      <h3>{tt("Welches Fahrzeug fällt weg?")}</h3>
      <Wahl label="Fahrzeug" eintraege={fz.fahrzeuge} gewaehlt={welches} setze={setWelches} anker="fahrzeug" />
      {r ? (r.keineWirkung ? <p className="v2e-satz">{tt("Keine Schicht dieser Woche wird dadurch schlechter.")}</p> : (
        <ul className="v2e-stapel" style={{ listStyle: "none", padding: "0rem" }}>
          {r.zeilen.map((z, i) => <li key={i} data-zustand={z.zustand}><b>{`${z.wo} · ${z.wann}`}</b><div>{`${tt(z.vorher)} → ${tt(z.nachher)}`}</div></li>)}
        </ul>
      )) : null}
    </div>
  );
}

function Antwort({ id, w, stand, heute, zuTab, start = null, startInfo = false }) {
  if (id === "ausfall") return <Ausfall w={w} start={start} startInfo={startInfo} />;
  if (id === "fahrzeug") return <FahrzeugWeg stand={stand} heute={heute} start={start} />;
  if (id === "neu") return <p className="v2e-leise" data-offen="neu">{tt("Eine neue Baustelle auf dem echten Plan ist hier noch nicht angeschlossen. Nichts wird angenommen.")}</p>;
  if (id === "ziel") {
    return typeof zuTab === "function"
      ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-szenarien-echt-ziele" onClick={() => zuTab("ziele")}>{tt("Ziele öffnen")}</button></div>
      : <p className="v2e-leise" data-offen="ziel">{tt("Ziele stehen im Reiter „Ziele“.")}</p>;
  }
  return null;
}

/** `stand`/`heute` : pour le banc ; sinon l'état déposé par l'app et le jour de Berlin. `start` ({ frage, wahl }) : banc seulement
 *  (rendu statique d'une réponse ; `info` : la carte « Welche Auskunft entscheidet? » ouverte) ; absent dans l'app → rien de choisi, comme hier. */
export function SzenarienEcht({ zuTab = null, stand = undefined, heute = undefined, profil = undefined, start = null }) {
  useSyncExternalStore(appStandLesend, appStandVersion, appStandVersion);
  const st = stand === undefined ? appStand() : stand;
  const tag = heute || heuteIsoBerlin();
  const wer = profil === undefined ? ((aktuellerLeser() || {}).profil || null) : profil;   // le profil qui lit : la règle des noms en dépend
  const w = useMemo(() => wocheLesen(st, { heute: tag, profil: wer }), [st, tag, wer]);
  const [wahl, setWahl] = useState(start ? start.frage : null);
  return (
    <section className="v2e" aria-label={tt("Szenarien")} data-anker="v2.szenarien" data-v2-szenarien-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Szenarien")}</p>
        <h2>{tt("Was willst du wissen?")}</h2>
        <Band />
        <div className="v2e-wahl" role="group" aria-label={tt("Fragen")}>
          {FRAGEN.map((x) => <button key={x.id} type="button" aria-pressed={wahl === x.id} data-frage={x.id} onClick={() => setWahl(wahl === x.id ? null : x.id)}>{tt(x.frage)}</button>)}
        </div>
      </div>
      {!w.gelesen ? <NichtGelesen was="Wochenplan" /> : wahl ? <Antwort id={wahl} w={w} stand={st} heute={tag} zuTab={zuTab} start={start && start.frage === wahl ? start.wahl : null} startInfo={!!(start && start.frage === wahl && start.info)} /> : null}
    </section>
  );
}
