// ============================================================
//  V2 · ÉCRANS · V2Dossier.jsx — « Zwei Baustellen, ein Mitarbeiter » (concept 17.2, maquette #dossier).
//  Clé concept:v2_ecran_dossier_1217 (AUS : rien). Tout sur COPIE : l'état ne vit que dans ce composant ;
//  aucun message, aucune affectation, aucune lecture, aucune écriture (17.2 point 7). Le calcul : tranche172.js
//  → moteur V2 personal (en prod). Mêmes verdicts, mêmes ids que la Lage et le Wochenplan.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2SichtbarFuerIch, V2_ECRAN_DOSSIER } from "./schalter.js";   /* C2-MONTAGES-C2 (F33) : porte par profil (concept:v2_pilot_profil_1219 AUS = schalterAn) */
import { dossier172, SZENARIEN } from "./tranche172.js";
import { kennungText, kennungTitel } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "./Teile.jsx"; import { useDossierWarum } from "./warum/DossierWarum.jsx";   /* V2-MZ Lot C : « Warum? » du dossier (concept:v2_warum_1218 ; AUS : rien) */ import { datenWahl } from "../anschluss/schalter.js"; import { EchtDossier } from "../anschluss/EchtAnsicht.jsx";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */ import { ArbeitsstandMarke } from "./ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */ import { ZugangC1Stil } from "./zugangc1/ZugangC1Stil.jsx";   /* C2-ZUGANG-C1 (concept:v2_zugang_c1_1219 ; AUS : null, à l'octet) */ import { belegDazu } from "./ressourcen/nachweisHost.jsx";   /* C3 20.12 : concept:v2_beleg_stand_1220 (AUS : l'élément tel quel) */ import { antwortDazu } from "./antwort1220/antwortHost.jsx";   /* C3 20.12 : concept:v2_antwort_ecran_1220 (AUS : l'élément tel quel) */

const postenText = (liste) => { const n = liste.reduce((s, v) => s + v.fehlend.length, 0); return n === 1 ? "1 Posten fehlt" : `${n} Posten fehlen`; };

function Ergebnis({ d, mitY }) {
  const [a, b] = d.bedarf;
  const va = d.verdikte[a.id], vb = d.verdikte[b.id];
  if (d.quelleFehlt) {
    return (
      <div className="v2e-ergebnis" data-ergebnis="daten-fehlen">
        <p className="v2e-reihe"><VerdiktChip v={{ zustand: "zu_bestaetigen" }} /><b>{tt("Daten fehlen: Abwesenheiten nicht gelesen.")}</b></p>
        <p className="v2e-leise">{tt("Ohne diese Pflichtquelle zeigt Josan kein „bereit“. Erneut lesen, dann neu rechnen.")}</p>
      </div>
    );
  }
  const offen = [va, vb].filter((v) => v.zustand === "nicht_moeglich");
  return (
    <div className="v2e-stapel">
      <div className="v2e-ergebnis" data-ton={offen.length ? "gefahr" : "warn"} data-ergebnis={offen.length ? "posten-fehlt" : "geloest"}>
        <p><b>{offen.length ? `${tt(postenText(offen))}: ${offen.map((v) => `${v.baustelle} · ${v.fehlend.join(", ")}`).join("; ")}.` : tt("Die Verstärkung löst den fehlenden Posten.")}</b></p>
        <p className="v2e-leise">{tt(d.satz)}</p>
        <p className="v2e-reihe">{[va, vb].map((v) => <span key={v.id} className="v2e-reihe"><VerdiktChip v={v} vor={`${v.baustelle} · `} /><span className="v2e-id" title={kennungTitel(v.id)}>{kennungText(v.kurz)}</span></span>)}</p>
      </div>
      {mitY ? (
        <div className="v2e-scroll"><table data-tabelle="vorher-nachher">
          <thead><tr><th scope="col" /><th scope="col">{tt("ohne Y")}</th><th scope="col">{tt("mit Y")}</th></tr></thead>
          <tbody>{d.vorherNachher.map((z) => <tr key={z.was}><td>{tt(z.was)}</td><td>{z.ohne}</td><td>{z.mit == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span> : <b>{z.mit}</b>}</td></tr>)}</tbody>
        </table></div>
      ) : null}
      <p className="v2e-leise">{tt("Noch kein „bereit“: Fahrzeug und Bett sind nicht gelesen. Niemand wurde gefragt, niemand eingeteilt.")}</p>
    </div>
  );
}

/** Le dossier ; `zu` (facultatif) le referme. */
export function V2Dossier({ zu = null, start = "normal" }) {
  const [szenario, setSzenario] = useState(start);
  const [mitY, setMitY] = useState(false);
  const d = useMemo(() => dossier172({ szenario, mitY }), [szenario, mitY]); const W = useDossierWarum(arguments[0], { d, szenario, mitY });   // V2-MZ Lot C (AUS : { panel: null })
  if (!v2SichtbarFuerIch(V2_ECRAN_DOSSIER)) return null; const echt = datenWahl({ fiktiv: () => null, echt: () => <EchtDossier zu={zu} /> }).daten; if (echt) return belegDazu(antwortDazu(echt));
  return (
    <section className="v2e" aria-label={tt("Zwei Baustellen, ein Mitarbeiter")} data-anker="v2.dossier.172" data-kopie="">
      <V2Stil /><ZugangC1Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Was wäre, wenn? · auf einer Kopie")}</p>
        <h2>{tt(d.frage)}</h2>
        <p className="v2e-leise">{d.tag} · {tt("nur Personal geprüft · Fahrzeug und Bett kommen im nächsten Schritt")}</p>
        <KopieBand /><ArbeitsstandMarke stand="kopie" />
        {zu ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" onClick={zu}>{tt("Dossier schließen")}</button></div> : null}
      </div>
      <div className="v2e-raster" data-zwei="">
        <div className="v2e-karte"><h3>{tt("1 · Bedarf")}</h3>
          <div className="v2e-stapel">{d.bedarf.map((b) => <p key={b.id} data-bedarf={b.id}><b>{tt("Baustelle")} {b.id}</b> · {b.funktion} · {d.tag} · {tt(b.team)} · {tt("fest")}</p>)}</div>
          <p className="v2e-leise">{tt("Geschützt: beide Einsätze sind fest. Josan verschiebt sie nicht.")}</p>
        </div>
        <div className="v2e-karte"><h3>{tt("2 · Wer kommt in Frage?")}</h3>
          <div className="v2e-stapel">{d.kandidaten.map((k) => <p key={k.id}><span className="v2e-person" {...(k.fiktiv ? { "data-fiktiv": "" } : {})}><i>{k.id}</i>{tt(k.text)} ({tt("erfunden")})</span> {tt(k.was)}</p>)}</div>
          <p className="v2e-leise">{tt("Andere: nicht frei oder ohne Qualifikation (der Grund bleibt im Modul, kein Name).")}</p>
        </div>
      </div>
      <div className="v2e-karte"><h3>{tt("3 · Was einzeln gesagt wird, und was zusammen gilt")}</h3>
        <div className="v2e-scroll"><table data-tabelle="einzeln-zusammen">
          <thead><tr><th scope="col">{tt("Prüfung")}</th><th scope="col">{tt("heute (einzeln je Baustelle)")}</th><th scope="col">{tt("zusammen (V2)")}</th></tr></thead>
          <tbody>{d.vergleich.map((z) => <tr key={z.id}><td>{tt("Baustelle")} {z.id} · {z.funktion}</td><td>{tt(z.einzeln)}</td><td>{z.zusammen ? z.zusammen : <b>{tt("niemand frei")}</b>}</td></tr>)}</tbody>
        </table></div>
      </div>
      <div className="v2e-karte"><h3>{tt("4 · Ergebnis")}</h3>
        <Ergebnis d={d} mitY={mitY} />
        <div className="v2e-reihe">
          <button type="button" className="v2e-knopf" {...(mitY ? {} : { "data-haupt": "" })} aria-pressed={mitY} data-geste="v2-verstaerkung" disabled={d.quelleFehlt} title={d.quelleFehlt ? tt("Pflichtquelle fehlt: erst erneut lesen") : undefined} onClick={() => setMitY(!mitY)}>
            {tt(mitY ? "Verstärkung wieder entfernen" : "Verstärkung auf der Kopie hinzufügen")}
          </button>
        </div>
      </div>
      <div className="v2e-karte"><h3>{tt("5 · Gegenproben")}</h3>
        <p className="v2e-leise">{tt("Dasselbe Ergebnis muss halten.")}</p>
        <div className="v2e-wahl" role="group" aria-label={tt("Gegenproben")}>
          {SZENARIEN.map((s) => <button key={s.key} type="button" aria-pressed={szenario === s.key} data-szenario={s.key} onClick={() => { setSzenario(s.key); if (s.key === "quelle") setMitY(false); }}>{tt(s.text)}</button>)}
        </div>
        <details><summary>{tt("Verdikte im Einzelnen")}</summary>
          <div className="v2e-stapel">{d.bedarf.map((b) => <VerdiktBlock key={b.id} v={d.verdikte[b.id]} />)}</div>
        </details>
      </div>{W.panel}
    </section>
  );
}
