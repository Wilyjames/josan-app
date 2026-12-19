// ============================================================
//  V2 · KRISE COMPLÈTE · KriseChronik.jsx (plan 1217, V2-TERRAIN LOT 4 / D1-2, concept 9.5) — la journée du dossier,
//  de 16:00 au mardi : un dossier (id), ses quatre événements sources, chaque confirmation avec sa stelle responsable et
//  sa Frist, puis les étapes une à une (geste « Zusage erfasst » / « Weiter », SUR LA COPIE : rien n'est enregistré).
//  Ce qui est obtenu reste obtenu ; ce qui a échoué est repris seul ; « bereit » n'est pas « erledigt ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { NeuMarke } from "../Teile.jsx";
import { OPTIONEN } from "../kriseWelt.js";
import { chronikBild } from "./uebung.js"; import { chronikInWorten } from "./sprache.js"; import { chronikFinition } from "../zwilling/kriseFinition.js";   /* fenêtre P lot P-B (AUS : à l'octet) */ import { verantwortlichAn } from "../verantwortlich/verantwortlich.js"; import { BedingungenVerantwortlich, TeilstandVier } from "../verantwortlich/KriseVerantwortlich.jsx";   /* F37 compte 2 (P-C), intégré par P : concept:v2_bestaetigung_verantwortlich_1219, AUS → à l'octet */

const NAME = Object.fromEntries(OPTIONEN.map((o) => [o.id, o.text]));
const name = (id) => NAME[id] || id;
const TEIL = { offen: "offen", teilweise: "teilweise erreicht", ausgefuehrt: "alles bestätigt", gescheitert: "gescheitert" };
const Liste = ({ titel, ids, ton }) => (ids.length ? <p className="v2e-leise" data-liste={ton}><b>{tt(titel)}:</b> {ids.map((x) => tt(name(x))).join(", ")}</p> : null);

export function KriseChronik({ start = 0 } = {}) {
  const c = useMemo(() => chronikFinition(chronikInWorten(chronikBild())), []);   /* fenêtre C lot LANGUE : « Mietwagen V-L erhalten. » (clé de l'écran) */
  const [i, setI] = useState(start); const [stellen, setStellen] = useState({}); const vAn = verantwortlichAn();   // F37 : la Stelle choisie par Zusage, sur la copie
  if (!c) return null;
  const n = Math.max(0, Math.min(i, c.schritte.length - 1));
  const s = c.schritte[n];
  const naechster = c.schritte[n + 1] || null;
  return (
    <div className="v2e-karte v2e-neu" data-anker="v2.krise.chronik" data-dossier={c.dossierId}>
      <NeuMarke />
      <h3>{tt("Verlauf des Dossiers")}</h3>
      <p className="v2e-leise">{tt("Dossier")} <span className="v2e-id" title={c.dossierId}>{c.dossierId}</span> · {tt("Übung auf der Kopie")}{c.marke ? <> · <span data-finition-marke="">{tt(c.marke)}</span></> : null}</p>
      <details>
        <summary>{tt(`Quellen: ${c.quellen.length} Ereignisse`)}</summary>
        <ul>{c.quellen.map((q) => <li key={q.text}>{tt(q.text)}</li>)}</ul>
      </details>
      {vAn ? <BedingungenVerantwortlich c={c} n={n} stellen={stellen} setzen={setStellen} /> : (<div className="v2e-stapel" data-anker="v2.krise.bedingungen">
        {c.bedingungen.map((b) => (
          <div key={b.option} className="v2e-vgl-zeile" data-bedingung={b.option}>
            <span>{tt(b.was)}</span>
            <span>{tt("Verantwortlich")}: {tt(b.verantwortlich)} · {tt(b.frist)}{s.erhalten.includes(b.option) ? <> · <b>{tt("erhalten")}</b></> : s.gescheitert.includes(b.option) ? <> · <b>{tt("gescheitert")}</b></> : null}</span>
          </div>
        ))}
      </div>)}
      <ol className="v2k-zeit" aria-label={tt("Zeitleiste")}>
        {c.schritte.map((x) => <li key={x.i} aria-current={x.i === n ? "step" : undefined} data-schritt={x.i}><button type="button" onClick={() => setI(x.i)}>{tt(x.zeit)}</button></li>)}
      </ol>
      <div className="v2e-ergebnis" data-schritt-art={s.art} data-teil={s.teil}>
        <p><b>{tt(s.zeit)}</b> · {tt(TEIL[s.teil] || s.teil)}</p>
        <p>{tt(s.text)}</p>
        {vAn ? <TeilstandVier c={c} n={n} stellen={stellen} /> : (<><Liste titel="Erhalten" ids={s.erhalten} ton="erhalten" />
        <Liste titel="Offen" ids={s.offen} ton="offen" />
        <Liste titel="Gescheitert" ids={s.gescheitert} ton="gescheitert" /></>)}
        {s.reprise.length ? <p className="v2e-leise" data-reprise="">{s.reprise.map((r) => tt(r.vorschlag)).join(" ")}</p> : null}
      </div>
      {naechster ? (
        <div className="v2e-reihe">
          <button type="button" className="v2e-knopf" data-haupt="" data-geste={naechster.art === "bestaetigt" ? "v2-krise-zusage" : "v2-krise-weiter"} onClick={() => setI(n + 1)}>
            {tt(naechster.geste)}{naechster.option ? ` · ${tt(name(naechster.option))}` : ""}
          </button>
          <span className="v2e-leise" role="status">{tt("Auf der Kopie: nichts wird gespeichert.")}</span>
        </div>
      ) : null}
    </div>
  );
}
