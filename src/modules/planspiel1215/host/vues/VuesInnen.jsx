// ============================================================
//  PLANSPIEL 1215 · O6 VUES — les deux vues du Planspiel (concept 1-KONZEPT §1 : « Leitstand = le Planspiel en vue
//  exceptions ; Regler = le Planspiel en mode réglage »). Clé concept:planspiel_1215 ; AUS : jamais montées.
//   · PlanspielAusnahmen  (Lage › Leitstand)  : la ville cadrée « Ausnahmen » + ce qui sort de la norme, rangé.
//   · PlanspielEinstellen (Zwilling-Steuerung) : la ville cadrée « Einstellen » + chaque Stellschraube et son geste
//                         EXISTANT (l'onglet qui règle déjà) ; sans droit : bouton gris et la raison dite.
//  La ville est celle de l'hôte H1 (stadt.js) ; elle ne démarre qu'à l'ouverture. Données : lecteurs lesen/*.js (leser.js).
//  Aucun <select>, aucun champ date, pas de px sauf 1px, « Std. » jamais « h ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js";
import { vuesLesen } from "./leser.js";
import { ausnahmenFiltern, stellschraubenFiltern, wertText } from "./filter.js";
import { PlanspielBuehne } from "./stadt.js";

const karte = () => { try { return readFromKarte(); } catch { return null; } };
// Les Fristen que le Regler a lues (zwilling_regler_lesen), actives seulement : même forme que zwilling_fristen_wirksam
// ({ art, element, portee, wert, einheit }) — O4 les tient pour équivalentes (« sert si regler.fristen manque »).
const reglerQuellen = (daten) => ({ regler: daten, karte: karte(), leitstand: daten && Array.isArray(daten.fristen) ? { fristen: daten.fristen.filter((f) => f && f.aktiv !== false) } : null });
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const RAHMEN = { margin: "1rem 0", padding: "0.875rem 1rem", border: "1px solid var(--tbd-line-weich, var(--linie))", borderRadius: "0.75rem", background: "var(--tbd-card, var(--flaeche))", color: "var(--tbd-ink, var(--tinte))" };
const KOPF = { cursor: "pointer", fontWeight: 650, fontSize: "var(--tbd-t-md, 1rem)" };
const SATZ = { margin: "0.375rem 0 0.75rem", fontSize: "var(--tbd-t-sm, 0.875rem)", color: "var(--tbd-body, var(--tx-muted))", lineHeight: 1.45 };
const LISTE = { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.5rem" };
const ZEILE = { display: "grid", gridTemplateColumns: "auto minmax(0,1fr) auto", alignItems: "center", gap: "0.75rem", padding: "0.625rem 0.75rem", border: "1px solid var(--tbd-line-weich, var(--linie))", borderRadius: "0.625rem" };
const PUNKT = (t) => ({ width: "0.625rem", height: "0.625rem", borderRadius: "50%", background: t === "rot" ? "var(--tbd-gefahr, #B3261E)" : "var(--tbd-warn, #B7791F)" });
const KNOPF = { minHeight: "2.5rem", padding: "0 1rem", border: "1px solid var(--tbd-line, var(--linie))", borderRadius: "999rem", background: "var(--tbd-card, var(--flaeche))", color: "var(--tbd-ink, var(--tinte))", font: "inherit", fontSize: "var(--tbd-t-sm, 0.875rem)", fontWeight: 600, cursor: "pointer" };
const GRAU = { ...KNOPF, opacity: 0.5, cursor: "default" };
const KLEIN = { margin: "0.5rem 0 0", fontSize: "var(--tbd-t-xs, 0.75rem)", color: "var(--tbd-muted, var(--tx-muted))", lineHeight: 1.5 };

function NichtGemessen({ liste }) {
  if (!liste.length) return null;
  return <p style={KLEIN} data-anker="planspiel-1215.vues.nicht-gemessen">{tt("Nicht gemessen")}: {liste.map((x) => `${tt(x.quelle)} (${x.was})`).join(" · ")}</p>;
}
function Stadt({ offen, profil, blick }) {
  if (!offen || !PlanspielBuehne || !profil) return null;
  return <PlanspielBuehne profil={profil} blick={blick} />;
}

/** Blick Leitstand : `daten` = ce que le Leitstand a déjà lu (useLeitstandDaten) ; rien de neuf n'est chargé. */
export function PlanspielAusnahmen({ daten = null, drole = null, heute = "", onGehZu = null, leser = undefined }) {
  const [offen, setOffen] = useState(false);
  const lesen = useMemo(() => vuesLesen({ leitstand: daten, karte: karte() }, { profil: drole, heute: heute || heuteIso() }, leser), [daten, drole, heute, leser]);
  const a = useMemo(() => ausnahmenFiltern(lesen), [lesen]);
  return (
    <details style={RAHMEN} data-anker="planspiel-1215.vues.ausnahmen" onToggle={(e) => setOffen(e.currentTarget.open)}>
      <summary style={KOPF}>{tt("Digitaler Zwilling · Ausnahmen")}</summary>
      <p style={SATZ}>{tt("Die Stadt zeigt nur, was von der Norm abweicht: Abweichungen, Verspätungen, offene Signale. Das Rote zuerst.")}</p>
      <Stadt offen={offen} profil={drole} blick="ausnahmen" />
      {a.zeigen.length ? (
        <ul style={LISTE}>
          {a.zeigen.map((x, i) => (
            <li key={`${x.id || x.titel}-${i}`} style={ZEILE} data-ton={x.ton}>
              <i aria-hidden="true" style={PUNKT(x.ton)} />
              <span style={{ minWidth: 0 }}><b style={{ overflowWrap: "anywhere" }}>{x.titel}</b>{x.grund ? <span style={{ display: "block", ...KLEIN, margin: 0 }}>{x.grund}</span> : null}<span style={{ display: "block", ...KLEIN, margin: 0 }}>{tt(x.quelle)}{x.profil ? ` · ${x.profil}` : ""}{x.stunden != null ? ` · ${wertText(x.stunden, "Std.")}` : ""}</span></span>
              <button type="button" style={onGehZu ? KNOPF : GRAU} disabled={!onGehZu} title={onGehZu ? "" : tt("Hier nicht zu öffnen")} data-geste="planspiel-ausnahme-oeffnen" onClick={() => onGehZu && onGehZu(x.geste)}>{tt("Öffnen")}</button>
            </li>
          ))}
        </ul>
      ) : <p style={SATZ}>{a.gelesen ? tt("Keine Ausnahme mit Geste gerade.") : tt("Noch nichts gelesen: die Ausnahmen sind nicht gemessen.")}</p>}
      {a.ohneGeste ? <p style={KLEIN}>{a.ohneGeste} {tt(a.ohneGeste === 1 ? "weitere Abweichung ohne Geste — nicht gezeigt." : "weitere Abweichungen ohne Geste — nicht gezeigt.")}</p> : null}
      <NichtGemessen liste={a.nichtGemessen} />
    </details>
  );
}

/** Blick Regler : `daten` = la réponse du Regler (zwilling_regler_lesen) ; `zuTab` ouvre l'onglet du geste existant. */
export function PlanspielEinstellen({ daten = null, profil = null, zuTab = null, heute = "", leser = undefined }) {
  const lesen = useMemo(() => vuesLesen(reglerQuellen(daten), { profil, heute: heute || (daten && daten.tag) || heuteIso() }, leser), [daten, profil, heute, leser]);
  const s = useMemo(() => stellschraubenFiltern(lesen, { profil, serverDarf: !!(daten && daten.darf_regeln === true) }), [lesen, profil, daten]);
  return (
    <section style={RAHMEN} data-anker="planspiel-1215.vues.einstellen">
      <h3 style={{ ...KOPF, margin: 0, cursor: "default" }}>{tt("Digitaler Zwilling · Einstellen")}</h3>
      <p style={SATZ}>{tt("Jede Stellschraube auf ihrem Platz in der Stadt. Einstellen geht über den Knopf, den es schon gibt — mit denselben Rechten und demselben Verlauf.")}</p>
      <Stadt offen profil={profil} blick="einstellen" />
      {s.schrauben.length ? (
        <ul style={LISTE}>
          {s.schrauben.map((x, i) => (
            <li key={`${x.id || x.titel}-${i}`} style={ZEILE}>
              <span aria-hidden="true" style={{ ...KLEIN, margin: 0 }}>{tt(x.quelle)}</span>
              <span style={{ minWidth: 0 }}><b style={{ overflowWrap: "anywhere" }}>{x.titel}</b><span style={{ display: "block", ...KLEIN, margin: 0 }}>{tt(wertText(x.wert, x.einheit))}{!x.darf && x.grund ? ` · ${tt(x.grund)}` : ""}</span></span>
              <button type="button" style={x.darf && zuTab ? KNOPF : GRAU} disabled={!(x.darf && zuTab)} title={x.darf ? undefined : tt(x.grund || "")} data-geste="planspiel-einstellen" onClick={() => x.darf && zuTab && zuTab(x.geste)}>{tt("Einstellen")}</button>
            </li>
          ))}
        </ul>
      ) : <p style={SATZ}>{tt("Keine Stellschraube gelesen: nicht gemessen.")}</p>}
      <NichtGemessen liste={s.nichtGemessen} />
    </section>
  );
}
