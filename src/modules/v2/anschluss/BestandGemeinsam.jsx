// ============================================================
//  V2 · ANSCHLUSS · BestandGemeinsam.jsx (K-R48, compte 3, 19.12.2026) — « Material · gemeinsamer Bestand » : pour chaque
//  article, la demande cumulée de TOUTES les Baustellen de la semaine contre le stock commun, le manque, et les doublons
//  possibles (concept 7.8 l. 554, R48). Données réelles seulement (relais du Wochenplan, anschluss/echt.js `lauf`) ;
//  stock non lu → « nicht gelesen », jamais 0. Aucun id technique (nom, sinon « eine Baustelle »), aucun montant, aucune
//  liste déroulante, aucune nouvelle CSS (classes v2e-* existantes, tailles en rem). Lecture seule : rien n'est écrit.
//  Monté par bestandHost.jsx (clé concept:v2_bestand_gemeinsam_1219, AUS : jamais chargé).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { useAppStand, heuteIso } from "./QuellenBand.jsx";
import { useLeser } from "./leserHook.js";
import { lauf } from "./echt.js";
import { bestandGemeinsam, bedarfeAusWelt } from "../ressourcen/bestand1219/bestandGemeinsam.js";

const ZUSTAND_WORT = Object.freeze({ bereit: "Reicht", zu_bestaetigen: "Zu bestätigen", nicht_moeglich: "Fehlt" });

/** Pur : le stock commun de la semaine lue (exporté pour le banc). `l` = résultat de `lauf`. */
export function bestandAusLauf(l) {
  const welt = l && l.welt ? l.welt : null;
  const m = welt && welt.material ? welt.material : null;
  return bestandGemeinsam({ bedarfe: bedarfeAusWelt(welt), artikel: m && Array.isArray(m.artikel) ? m.artikel : null, reservierungen: m ? m.reservierungen || [] : [] });
}

export function BestandGemeinsam() {
  const stand = useAppStand();
  const L = useLeser();
  const d = useMemo(() => (L && L.darf && L.darf.plan ? bestandAusLauf(lauf(stand, { heute: heuteIso() })) : null), [stand, L]);
  return d ? <BestandKarte d={d} /> : null;
}

/** La carte, à partir du résultat de `bestandGemeinsam` (exportée pour le banc). */
export function BestandKarte({ d }) {
  return (
    <div className="v2e-karte" data-anker="v2.bestand.gemeinsam" data-zustand={d.zustand}>
      <p className="v2e-ueber">{tt("Material · gemeinsamer Bestand aller Baustellen")}</p>
      <p><b>{tt(ZUSTAND_WORT[d.zustand] || "")}</b>{d.gelesen ? null : <> · {tt("nicht gelesen")}</>}</p>
      <ul className="v2e-stapel" style={{ gap: ".25rem" }}>{d.saetze.map((s) => <li key={s}>{tt(s)}</li>)}</ul>
      {d.artikel.filter((a) => a.hinweis).map((a) => <p key={a.name} className="v2e-leise">{tt(a.hinweis)}</p>)}
      {d.unbekannt.length ? <ul className="v2e-stapel" data-v2-bestand-offen="" style={{ gap: ".25rem" }}>{d.unbekannt.map((u, i) => <li key={i}>{u.artikel} · {u.baustelle}: {tt(u.grund)}</li>)}</ul> : null}
      {d.artikel.some((a) => a.stuecke.length) ? (
        <details data-v2-bestand-zeiten="">
          <summary>{tt("Je Zeitraum")}</summary>
          <div className="v2e-stapel">{d.artikel.flatMap((a) => a.stuecke.map((s) => (
            <p key={`${a.name}|${s.von}`} className="v2e-leise" data-fehlt={s.fehlt}>
              {a.name} · {s.zeit}: {tt("Bedarf")} {s.bedarf} ({s.baustellen.map((b) => `${b.name} ${b.menge}`).join(", ")}) · {tt("Bestand")} {s.bestand}{s.fehlt > 0 ? <> · {tt("fehlen")} {s.fehlt}</> : null}
            </p>
          )))}</div>
        </details>
      ) : null}
    </div>
  );
}
