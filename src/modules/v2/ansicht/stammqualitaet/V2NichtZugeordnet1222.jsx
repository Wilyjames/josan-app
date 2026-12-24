// ============================================================
//  V2 · ÉCRANS · V2NichtZugeordnet1222.jsx (C2-KONZEPT-RESTE P6c, concept 5.4) — « Nicht zugeordnete Stunden », tout en bas de la Lage.
//  Clé concept:v2_nicht_zugeordnet_1222 (AUS : jamais chargé). Lit les semaines DÉJÀ chargées (appStand) et, par la porte de
//  l'app (v2Zufuhr), les règles projet/Los de l'app. Montre les heures laissées sans projet sûr, les candidats, ce qui manque
//  et qui lève le doute. Rien n'est rattaché, rien n'est écrit. Non lu = « nicht gelesen ». `lader` : banc.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { heuteIso } from "../../../../lib/dates.js";
import { appStand, appStandVersion } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { appTorTeil } from "../../kern/appTor.js";
import { plusTage } from "../../kern/zeit.js";
import { nichtZugeordnet, kopfSatz, stundenText, RUECKBLICK_WOCHEN } from "../../stammqualitaet/nichtZugeordnet1222.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

const tag = (iso) => iso.split("-").reverse().join(".");
const zeitraum = (g) => (g.von === g.bis ? tag(g.von) : `${tag(g.von)} – ${tag(g.bis)}`);
const MAX = 12;
const ueberTor = (p) => { const f = appTorTeil("v2Zufuhr"); return typeof f === "function" ? Promise.resolve(f()).then((m) => m.v2NichtZugeordnetLaden(p)) : Promise.resolve(null); };

function Gruppe({ g, onGehZu }) {
  if (!g.schichten) return null;
  return (
    <details className="v2e-karte" data-v2-nz-gruppe={g.art}>
      <summary>{tt(g.titel)}: {stundenText(g.stunden)} · {g.schichten} {tt(g.schichten === 1 ? "Schicht" : "Schichten")}</summary>
      <p className="v2e-leise">{tt("Fehlt")}: {tt(g.fehlt)} · {tt("Klärt")}: {tt(g.zustaendig)}</p>
      {g.ohneZeit ? <p className="v2e-leise">{g.ohneZeit} {tt("Einsätze ohne Uhrzeit: Stunden nicht berechenbar")}</p> : null}
      <ul>{g.faelle.slice(0, MAX).map((f) => (
        <li key={`${f.baustelle}|${f.kandidaten.join("|")}`}><b>{f.baustelle}</b> — {stundenText(f.stunden)} · {f.schichten} {tt(f.schichten === 1 ? "Schicht" : "Schichten")} · {zeitraum(f)}
          {f.kandidaten.length ? <> · {tt("Kandidaten")}: {f.kandidaten.join(" / ")}</> : null}</li>))}</ul>
      {g.faelle.length > MAX ? <p className="v2e-leise">{tt("und")} {g.faelle.length - MAX} {tt("weitere Baustellen")}</p> : null}
      <div className="v2e-reihe">
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-nz-zum-plan" disabled={!onGehZu}
          title={onGehZu ? undefined : tt("Von hier aus lässt sich kein Bildschirm öffnen.")} onClick={() => onGehZu && onGehZu(g.ziel)}>{tt("Zum Wochenplan")}</button>
      </div>
    </details>
  );
}

function Personen({ p }) {
  const zeilen = [["mehrere", "Mehrere Personen mit diesem Namen"], ["unbekannt", "Name nicht in den Stammdaten"], ["nurName", "Nur über den Namen erkannt, bitte bestätigen"]].filter(([k]) => p[k].einsaetze);
  if (!zeilen.length) return <p className="v2e-satz">{tt("Personen: jeder Einsatz trägt eine Personalnummer.")}</p>;
  return (
    <details className="v2e-karte" data-v2-nz-gruppe="personen">
      <summary>{tt("Personen ohne sichere Personalnummer")}: {stundenText(zeilen.reduce((n, [k]) => n + p[k].stunden, 0))}</summary>
      <p className="v2e-leise">{tt("Fehlt")}: {tt(p.fehlt)} · {tt("Klärt")}: {tt(p.zustaendig)}</p>
      <ul>{zeilen.map(([k, text]) => <li key={k} data-v2-nz-person={k}>{tt(text)}: {stundenText(p[k].stunden)} · {p[k].namen.slice(0, MAX).join(", ")}{p[k].namen.length > MAX ? ` … +${p[k].namen.length - MAX}` : ""}</li>)}</ul>
    </details>
  );
}

export function V2NichtZugeordnet1222({ onGehZu = null, stand, heute = "", lader = ueberTor }) {
  const version = useSyncExternalStore(appStandLesend, appStandVersion, appStandVersion);
  const s = stand !== undefined ? stand : appStand();
  const weeks = (s && s.weeks) || null, von = plusTage(heute || heuteIso(), -7 * RUECKBLICK_WOCHEN);
  const [zeilen, setZeilen] = useState(undefined);   // undefined : en cours ; null : non lu
  useEffect(() => {
    let da = true;
    if (!weeks) { setZeilen(null); return undefined; }
    lader({ weeks, von }).then((z) => { if (da) setZeilen(z || null); }, () => { if (da) setZeilen(null); });
    return () => { da = false; };
  }, [weeks, von, lader]);
  const r = useMemo(() => nichtZugeordnet({ zeilen: zeilen || null, mitarbeiter: s && s.sd && s.sd.mitarbeiter, zuordnungen: s && s.fuhrpark && s.fuhrpark.zuordnungen }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [zeilen, s, version]);
  return <V2NichtZugeordnetBild r={r} liest={zeilen === undefined} von={von} onGehZu={onGehZu} />;
}

/** L'image, sans lecture : `liest` = la lecture court encore. */
export function V2NichtZugeordnetBild({ r, liest = false, von, onGehZu = null }) {
  return (
    <section className="v2e" aria-label={tt("Nicht zugeordnete Stunden")} data-anker="v2.nicht_zugeordnet">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Nicht zugeordnete Stunden")}</p>
        <p className="v2e-satz" data-v2-satz="" {...(r.projekte ? {} : { "data-ton": "ungemessen" })}>{tt(liest ? "Wird gelesen …" : kopfSatz(r))}</p>
        <p className="v2e-leise">{tt("Geplante Stunden ab")} {tag(von)} · {tt("nichts wird automatisch zugeordnet")}</p>
        {liest ? null : <div className="v2e-stapel">
          {r.projekte ? r.projekte.gruppen.map((g) => <Gruppe key={g.art} g={g} onGehZu={onGehZu} />) : null}
          {r.personen ? <Personen p={r.personen} /> : <p className="v2e-satz" data-ton="ungemessen">{tt("Personen: nicht gelesen")}</p>}
          <p className="v2e-satz" data-v2-nz-fahrzeuge="" {...(r.fahrzeuge ? {} : { "data-ton": "ungemessen" })}>{r.fahrzeuge ? `${tt("Fahrzeug-Zuordnungen ohne Personalnummer")}: ${r.fahrzeuge.anzahl}` : tt("Fahrzeuge: nicht gelesen")}</p>
        </div>}
      </div>
    </section>
  );
}
