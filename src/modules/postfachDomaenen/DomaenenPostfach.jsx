// ============================================================
//  T39 · 12.11.2026 — L'ÉCRAN DE LA BOÎTE COMMUNE PAR DOMAINE.
//  Monté dans le Datencenter (concept §5 : les Postfächer sont les
//  extensions du Datencenter par profil), SEULEMENT quand l'interrupteur
//  `read_from["postfach:domaenen"]` vaut "an". Éteint : rien n'est monté.
//
//  Il ne possède aucune donnée et n'écrit rien : il lit les sources des
//  domaines que le profil ouvre déjà (logik.js `sichtbareDomaenen`), et chaque
//  entrée renvoie à l'écran qui traite (`zuSchirm`, la porte de la recherche).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../i18n.js"; import { leerSatz } from "../../lib/planUngelesen.js"; import { ueberlauf } from "../gemeinsam/ueberlauf.js";   // 13.11 hotfix : les rangées d onglets coupées à 390 disent qu elles continuent (fondu : gemeinsam/zentraleBand.css, déjà dans la coque : pas d asset de plus)
import { ansichtenVon, siehtLohnJePerson } from "../../lib/roles.js";
import { zuSchirm } from "../suche/ziel.js";
import { sichtbareDomaenen, quellenLesen, zuErledigen, nachZeitraum, abdeckung,
  DRINGLICHKEIT, DRINGLICHKEIT_WORT, STUFEN, STUFE_WORT, STAND_WORT, zaehler } from "./logik.js";
import { standardQuellen, lohnSichtMaskieren } from "./quellen.js";

const LESUNGEN = Object.freeze(["erledigen", "zeitraum", "abdeckung"]);
const LESUNG_WORT = Object.freeze({ erledigen: "Zu erledigen", zeitraum: "Nach Zeitraum", abdeckung: "Abdeckung" });

// N4 premium (13.12) : les entrées en grille qui suit la largeur (une colonne à 390, plusieurs à 1920 et 2560),
// sans puces, chaque entrée une tuile pleine largeur de sa cellule — jetons de la maison seulement.
const LISTE = { listStyle: "none", margin: "var(--sp-2) 0 var(--sp-4)", padding: 0, display: "grid", gap: "var(--sp-2)",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 22rem), 1fr))" };
const ZEILE = { width: "100%", justifyContent: "space-between", textAlign: "left", whiteSpace: "normal", minHeight: "var(--tap)" };

function Zeile({ e }) {
  return (
    <li data-postfach-eintrag={e.id} style={{ minWidth: 0 }}>
      <button type="button" className="btn-ghost sm" style={ZEILE} disabled={!e.geste} title={!e.geste ? tt("Kein Ziel zum Öffnen") : ""}
        onClick={() => e.geste && zuSchirm(e.geste.ansicht, e.geste.id)}>
        {e.titel}{e.objekt ? ` · ${e.objekt}` : ""}{e.zeitraum ? ` · ${e.zeitraum}` : ""}
        {" "}<span className="hint">({tt(STAND_WORT[e.stand])})</span>
      </button>
    </li>
  );
}

export function DomaenenPostfachInhalt({ drole = "", ansichten = null, quellen = null, jetzt = null, ergebnisseStart = null }) {
  const domaenen = useMemo(() => sichtbareDomaenen(ansichten || ansichtenVon(drole)), [ansichten, drole]);
  const [ergebnisse, setErgebnisse] = useState(ergebnisseStart);   // banc : un rendu statique reçoit les sources déjà lues
  const [domaene, setDomaene] = useState(null);
  const [lesung, setLesung] = useState("erledigen");
  const [stufe, setStufe] = useState("woche");
  const zeit = jetzt || new Date();
  useEffect(() => {
    let lebt = true;
    quellenLesen(domaenen, quellen || standardQuellen({ jetzt: zeit })).then((r) => { if (lebt) setErgebnisse(r); });
    return () => { lebt = false; };
  }, [domaenen, quellen]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!domaenen.length) return null;
  const aktiv = domaenen.find((d) => d.id === domaene) || domaenen[0];
  const roh = ergebnisse && ergebnisse.find((r) => r.domaene === aktiv.id);
  // N4 (13.12, app-B MOYEN) : sans `sonder.verdienst_je_person`, le Lohn-Postfach ne montre ni montant ni nom (affichage seul).
  const erg = roh && roh.ok && aktiv.id === "lohn" && !siehtLohnJePerson(drole) ? { ...roh, eintraege: lohnSichtMaskieren(roh.eintraege) } : roh;
  const abd = erg && erg.ok ? abdeckung(aktiv.id, erg.eintraege) : null;
  const lesungen = LESUNGEN.filter((l) => l !== "abdeckung" || aktiv.abdeckung);
  const l = lesungen.includes(lesung) ? lesung : "erledigen";
  return (
    <div data-anker="datencenter.postfach">
      <div className="dc-blicke no-print" ref={ueberlauf} role="tablist" aria-label={tt("Postfach")}>
        {domaenen.map((d) => {
          const z = ergebnisse ? zaehler(ergebnisse.find((r) => r.domaene === d.id), zeit) : null;
          return (
            <button key={d.id} role="tab" aria-selected={aktiv.id === d.id} data-domaene={d.id}
              className={"dc-blick-tab dc-tap" + (aktiv.id === d.id ? " an" : "")} onClick={() => setDomaene(d.id)}>
              {tt(d.label)}{z != null && z > 0 && <span className="dc-zahl">{z}</span>}
            </button>
          );
        })}
      </div>
      <div className="dc-blicke no-print" ref={ueberlauf} role="tablist" aria-label={tt("Lesung")}>
        {lesungen.map((x) => (
          <button key={x} role="tab" aria-selected={l === x} className={"dc-blick-tab dc-tap" + (l === x ? " an" : "")}
            onClick={() => setLesung(x)}>{tt(LESUNG_WORT[x])}</button>
        ))}
      </div>
      {!erg && <div className="hint">{tt("Wird gelesen …")}</div>}
      {erg && !erg.ok && (
        <div className="hint" role="status" data-quelle-stumm={aktiv.id}>
          {tt("Eine Quelle dieses Postfachs hat nicht geantwortet")}: {tt(aktiv.label)} — {erg.grund}
        </div>
      )}
      {erg && erg.ok && l === "erledigen" && (() => {
        const z = zuErledigen(erg.eintraege, zeit);
        if (!z.anzahl) return <div className="hint">{tt(leerSatz("Nichts zu erledigen."))}</div>;
        return DRINGLICHKEIT.filter((k) => z.gruppen[k].length).map((k) => (
          <div key={k} data-dringlichkeit={k}>
            <div className="hint"><b>{tt(DRINGLICHKEIT_WORT[k])}</b> ({z.gruppen[k].length})</div>
            <ul style={LISTE}>{z.gruppen[k].map((e) => <Zeile key={e.id} e={e} />)}</ul>
          </div>
        ));
      })()}
      {erg && erg.ok && l === "zeitraum" && (
        <>
          <div className="dc-blicke no-print" ref={ueberlauf} role="tablist" aria-label={tt("Zeitraum")}>
            {STUFEN.map((s) => (
              <button key={s} role="tab" aria-selected={stufe === s} className={"dc-blick-tab dc-tap" + (stufe === s ? " an" : "")}
                onClick={() => setStufe(s)}>{tt(STUFE_WORT[s])}</button>
            ))}
          </div>
          {nachZeitraum(erg.eintraege, stufe).map((g) => (
            <details key={g.periode} data-periode={g.periode}>
              <summary>{g.periode} — {g.eintraege.length} ({Object.entries(g.je).map(([s, n]) => `${tt(STAND_WORT[s])} ${n}`).join(", ")})</summary>
              <ul style={LISTE}>{g.eintraege.map((e) => <Zeile key={e.id} e={e} />)}</ul>
            </details>
          ))}
          {!erg.eintraege.length && <div className="hint">{tt("Keine Einträge in diesem Postfach.")}</div>}
        </>
      )}
      {erg && erg.ok && l === "abdeckung" && abd && (
        <div data-abdeckung={aktiv.id}>
          <div className="hint">
            {tt("Erwartet")} {abd.erwartet} · {tt("dokumentiert")} {abd.vorhanden} · {tt("teilweise")} {abd.teilweise} · {tt("fehlt")} {abd.fehlt}
          </div>
          <ul style={LISTE}>{abd.fehlend.map((e) => <Zeile key={e.id} e={e} />)}</ul>
        </div>
      )}
    </div>
  );
}

/** Le point de montage : rien quand l'interrupteur est éteint. */
export default function DomaenenPostfach({ drole = "", an = false }) {
  if (!an) return null;
  return (
    <details className="dz-erkl" data-anker="datencenter.postfach.rahmen">
      <summary>📥 {tt("Postfach")}</summary>
      <DomaenenPostfachInhalt drole={drole} />
    </details>
  );
}
