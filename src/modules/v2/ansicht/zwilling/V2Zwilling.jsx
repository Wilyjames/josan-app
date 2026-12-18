// ============================================================
//  V2 · ÉCRANS · LOT D-2 · V2Zwilling.jsx (fenêtre P, 18.12.2026) — trois écrans, chacun sous SA clé (AUS : rien, aucun
//  calcul) :
//   · <V2Steuerung>  accueil « Zwilling-Steuerung » à 4 choix + « Gleiches Ziel, vier Blickwinkel »
//                    (concept:v2_ecran_steuerung_1218 ; monté en tête de la Zwilling-Steuerung, ligne existante) ;
//   · <V2Szenarien>  entrée unique « Was willst du wissen? » (concept:v2_ecran_szenarien_1218 ; onglet « Szenarien ») ;
//   · <V2Modi>       Digitaler Zwilling en 4 modes (concept:v2_ecran_modi_1218 ; Cockpit du Digitaler Zwilling).
//  Tout se calcule sur COPIE (bandeau « Simulation · keine Änderungen am Einsatzplan ») ; rien n'est écrit, aucun
//  réglage n'est doublé (les niveaux : pupitre du Planspiel, Geschäftsführung seule). La seule mémoire est
//  « dein letzter Besuch » : une empreinte des états dans le stockage du navigateur, par profil (aucune base).
// ============================================================
import { useMemo, useState, useEffect } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, VerdiktChip } from "../Teile.jsx";
import { V2Krise } from "../V2Krise.jsx";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { v2KriseAn, v2VergleichAn } from "../schalter.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { v2SteuerungAn, v2SzenarienAn, v2ModiAn } from "./schalter.js";
import { V2Z_CSS } from "./stil.js"; import { useZielEcht, zielBand } from "./zielEcht.jsx";
import { steuerungWahl, zielVergleich, FRAGEN, OFFEN_SATZ, neueBaustelleBild, MODI, unternehmenBild, seitBesuch, besuchSchluessel, karteListe,
  UEBUNG_SATZ, ERFUNDEN_SATZ, NICHT_GEMESSEN } from "./modell.js";

const Stil = () => <><V2Stil /><style>{V2Z_CSS}</style></>;
const Chip = ({ z }) => <VerdiktChip v={{ zustand: z }} />;

function UebungBand() {
  return <>
    <p className="v2e-kopie" role="note" data-v2-simulation="">{tt(UEBUNG_SATZ)}</p>
    <p className="v2e-leise" data-v2-erfunden="">{tt(ERFUNDEN_SATZ)}</p>
  </>;
}

// ---------------------------------------------------------------- Gleiches Ziel, vier Blickwinkel
function ZielVier() {
  const z = useZielEcht(useMemo(() => zielVergleich(), []));   // QUELLEN P-F (concept:v2_ziel_echt_1218 ; AUS : l'exercice, le même objet)
  return (
    <div className="v2e-karte v2e-neu" data-anker="v2.steuerung.ziel">
      <NeuMarke />
      <h3>{tt("Gleiches Ziel, vier Blickwinkel")}</h3>
      <p className="v2e-leise">{tt(z.ziel)}</p>
      {zielBand(z, <UebungBand />)}
      <div className="v2z-vier">
        {z.spalten.map((s) => (
          <div key={s.id} className="v2z-feld" data-spalte={s.id}>
            <h3>{tt(s.titel)}</h3>
            {s.gemessen ? <p className="v2z-wert">{s.wert}</p> : <p className="v2z-wert v2e-ng">{tt(NICHT_GEMESSEN)}</p>}
            <p className="v2e-leise">{tt(s.satz)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Zwilling-Steuerung : 4 choix
function SteuerungInhalt({ tabs, zuTab }) {
  const wahl = useMemo(() => steuerungWahl(tabs), [tabs]);
  return (
    <section className="v2e" aria-label={tt("Zwilling-Steuerung")} data-anker="v2.steuerung">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Zwilling-Steuerung")}</p>
        <h2>{tt("Was willst du steuern?")}</h2>
        <p className="v2e-leise">{tt("Vier Wege. Jeder öffnet die Reiter, die es heute schon gibt.")}</p>
      </div>
      <div className="v2z-wahl">
        {wahl.map((w) => (
          <div key={w.id} className="v2e-karte" data-wahl={w.id}>
            <h3>{tt(w.titel)}</h3>
            <p className="v2e-leise">{tt(w.frage)}</p>
            {w.ziele.length
              ? <div className="v2e-reihe">{w.ziele.map((x) => <button key={x.tab} type="button" className="v2e-knopf" data-klein="" data-geste={`v2-steuerung-${x.tab}`} disabled={typeof zuTab !== "function"} onClick={() => zuTab(x.tab)}>{tt(x.label)}</button>)}</div>
              : <p className="v2e-leise">{tt("Kein Reiter dafür eingeschaltet.")}</p>}
            {w.link ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-ziel-anker={w.link.anker} disabled={!w.link.verfuegbar}>{tt(w.link.label)}</button>{w.link.verfuegbar ? null : <span className="v2e-leise" data-nicht-verfuegbar="">{tt("noch nicht verfügbar")}</span>}</div> : null}
            {w.hinweis ? <p className="v2e-leise">{tt(w.hinweis)}</p> : null}
          </div>
        ))}
      </div>
      <ZielVier />
    </section>
  );
}

/** `tabs` : [[clé, libellé], …] de l'hôte ; `zuTab(clé)` : ouvre l'onglet. */
export function V2Steuerung({ tabs = [], zuTab = null }) {
  if (!v2SteuerungAn()) return null;
  return <SteuerungInhalt tabs={tabs} zuTab={zuTab} />;
}

// ---------------------------------------------------------------- Szenarien
function NeueBaustelle() {
  const b = useMemo(() => neueBaustelleBild(), []);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.neu">
      <h3>{tt(b.titel)}</h3>
      <p className="v2e-leise">{tt("Jeder Tag einzeln geprüft; die schon zugesagten Einsätze werden mitgerechnet.")}</p>
      {b.spalten.map((s) => (
        <div key={s.tag} className="v2z-zeile" data-tag={s.tag}>
          <span><b>{tt(s.tagText)}</b> · {tt(s.text)}{s.aenderung ? <> · {tt(s.aenderung)}</> : null}</span>
          <Chip z={s.zustand} />
        </div>
      ))}
      <p className="v2e-leise"><b>{tt("Möglich")}:</b> {b.moeglich.length ? b.moeglich.join(", ") : tt("kein Tag")}</p>
    </div>
  );
}

function Antwort({ f, zuTab, hier }) {
  if (f.id === "krise") {
    if (!v2KriseAn()) return <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>;
    return hier ? <V2Krise /> : <p className="v2e-leise">{tt("Die Krise steht direkt darunter.")}</p>;
  }
  if (f.id === "vergleich") {
    if (typeof zuTab === "function") return <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-szenarien-vergleich" onClick={() => zuTab(f.tab)}>{tt("Vergleich öffnen")}</button></div>;
    return v2VergleichAn() ? <V2Vergleich /> : <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>;
  }
  if (f.id === "neu") return <NeueBaustelle />;
  return <div className="v2e-karte" data-offen={f.id}><p className="v2e-leise">{tt(OFFEN_SATZ)}</p><p className="v2e-id">{f.kern}</p></div>;
}

function SzenarienInhalt({ zuTab = null, hier = false }) {
  const [wahl, setWahl] = useState(null);
  const f = FRAGEN.find((x) => x.id === wahl) || null;
  return (
    <section className="v2e" aria-label={tt("Szenarien")} data-anker="v2.szenarien">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Szenarien")}</p>
        <h2>{tt("Was willst du wissen?")}</h2>
        <UebungBand />
        <div className="v2z-fragen" role="group" aria-label={tt("Fragen")}>
          {FRAGEN.map((x) => <button key={x.id} type="button" aria-pressed={wahl === x.id} data-frage={x.id} onClick={() => setWahl(wahl === x.id ? null : x.id)}>{tt(x.frage)}</button>)}
        </div>
      </div>
      {f ? <Antwort f={f} zuTab={zuTab} hier={hier} /> : null}
    </section>
  );
}

/** `zuTab` : ouvre un onglet de l'hôte (Vergleich) ; `hier` : l'écran Krise est rendu ici (il n'est pas déjà dessous). */
export function V2Szenarien({ zuTab = null, hier = false }) {
  if (!v2SzenarienAn()) return null;
  return <SzenarienInhalt zuTab={zuTab} hier={hier} />;
}

// ---------------------------------------------------------------- Digitaler Zwilling : 4 modes
const ZUSTAND_WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };

/** → { ok: false } si le navigateur ne garde rien (navigation privée, stockage bloqué) ; sinon { ok: true, wert }. */
function besuchLesen(k) { try { const t = window.localStorage.getItem(k); return { ok: true, wert: t ? JSON.parse(t) : null }; } catch { return { ok: false, wert: null }; } }
function besuchSchreiben(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible : rien */ } }

function Unternehmen({ profil }) {
  const u = useMemo(() => unternehmenBild(), []);
  const k = besuchSchluessel(profil);
  const [vorher] = useState(() => besuchLesen(k));
  useEffect(() => { besuchSchreiben(k, { abdruck: u.abdruck }); }, [k, u]);
  const neu = vorher.ok ? seitBesuch(vorher.wert && vorher.wert.abdruck, u.abdruck) : null;
  return (
    <div className="v2e-stapel" data-modus="unternehmen">
      <div className="v2e-karte" data-anker="v2.modi.dienste">
        <h3>{tt("Dienste")}</h3>
        {u.dienste.map((d) => (
          <div key={d.id} className="v2z-zeile"><span><b>{tt(`Baustelle ${d.baustelle}`)}</b> · {tt(d.zeit)} · {d.bereit} {tt("von")} {d.gefordert} {tt("bereit")}</span><Chip z={d.zustand} /></div>
        ))}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.einzelpunkte">
        <h3>{tt("Einzelne Ausfallpunkte")}</h3>
        <p className="v2e-leise">{tt("Fällt nur diese eine Person oder dieses eine Fahrzeug weg, wird ein Einsatz schlechter.")}</p>
        {u.einzelpunkte.length ? u.einzelpunkte.map((p) => (
          <div key={p.id} className="v2z-zeile"><span><b>{p.id}</b> ({tt(p.art)})</span><span>{tt("betrifft")} {p.faellt.map((x) => `Baustelle ${x}`).join(", ")}</span></div>
        )) : <p className="v2e-leise">{tt("Kein einzelner Ausfallpunkt.")}</p>}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.fristen">
        <h3>{tt("Optionen, die bald verfallen")}</h3>
        <p className="v2z-wert v2e-ng">{tt(NICHT_GEMESSEN)}</p>
        <p className="v2e-leise">{tt(u.fristen.satz)}</p>
      </div>
      <div className="v2e-karte" data-anker="v2.modi.seit">
        <h3>{tt("Seit deinem letzten Besuch")}</h3>
        {!vorher.ok ? <p className="v2e-leise" data-seit="kein-speicher">{tt("Dieser Browser speichert nichts: kein Vergleich mit deinem letzten Besuch möglich.")}</p>
          : neu == null ? <p className="v2e-leise" data-seit="erst">{tt("Erster Besuch auf diesem Gerät: ab jetzt wird verglichen.")}</p>
          : neu.length ? neu.map((x) => <div key={x.id} className="v2z-zeile"><span><b>{tt(`Baustelle ${x.id}`)}</b></span><span>{tt(ZUSTAND_WORT[x.vorher] || x.vorher)} → {tt(ZUSTAND_WORT[x.jetzt] || x.jetzt)}</span></div>)
            : <p className="v2e-leise" data-seit="gleich">{tt("Nichts hat sich geändert.")}</p>}
      </div>
    </div>
  );
}

function Karte() {
  const l = useMemo(() => karteListe(), []);
  return (
    <div className="v2e-karte" data-modus="karte">
      <h3>{tt("Orte und Abhängigkeiten")}</h3>
      <p className="v2e-leise">{tt("Als Liste: kein GPS, keine Ortsdaten, darum keine Fahrzeiten.")}</p>
      {l.map((x) => (
        <div key={x.id} className="v2z-zeile" data-ort={x.id}>
          <span><b>{tt(x.ort)}</b> · {tt("hängt an")} {x.haengtAn.length ? x.haengtAn.join(", ") : "—"}{x.fahrzeug ? ` · ${x.fahrzeug}` : ""} · {tt("Fahrt")}: {tt(x.trasse)}</span>
          <Chip z={x.zustand} />
        </div>
      ))}
    </div>
  );
}

function ModiInhalt() {
  const [modus, setModus] = useState("unternehmen");
  const profil = String((verlaufAkteur() || {}).drole || "");
  const m = MODI.find((x) => x.id === modus);
  return (
    <section className="v2e" aria-label={tt("Digitaler Zwilling")} data-anker="v2.modi">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Digitaler Zwilling")}</p>
        <div className="v2e-wahl" role="group" aria-label={tt("Ansicht")}>
          {MODI.map((x) => <button key={x.id} type="button" aria-pressed={modus === x.id} data-modus-wahl={x.id} onClick={() => setModus(x.id)}>{tt(x.titel)}</button>)}
        </div>
        <p className="v2e-leise">{tt(m.satz)}</p>
        {modus !== "organisation" ? <UebungBand /> : null}
      </div>
      {modus === "unternehmen" ? <Unternehmen profil={profil} /> : null}
      {modus === "karte" ? <Karte /> : null}
      {modus === "szenarien" ? (v2SzenarienAn() ? <SzenarienInhalt hier /> : <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>) : null}
    </section>
  );
}

export function V2Modi() {
  if (!v2ModiAn()) return null;
  return <ModiInhalt />;
}
