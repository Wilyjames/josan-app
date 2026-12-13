// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ② « Funktion im Ablauf fehlt » übernehmen, LÀ où le Netz le simule (carte
//  « Was wäre, wenn » du NetzCockpit). Le serveur (20261213730400) enregistre le scénario, pose la Rückfrage puis la décision
//  (Leitung ; Zuordnungen changées depuis → refus ; Verlauf). Ensuite l'onglet « Vertretung » s'ouvre : la personne y décide.
//  RIEN d'autre n'est écrit : ni Vertretung, ni événement. La garde santé de N3 (« ausfall » refusé par
//  zwilling_ereignis_melden) n'est pas touchée ; une porte « funktion_ausfall » reste à N3 (limite nommée).
//  Clé zwilling:q6_konzept_1213 — AUS : rien n'est rendu (la carte d'hier, à l'octet).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { q6An } from "./schalter.js";
import { zurVertretung } from "./netzReiter.js";

const zahl = (x) => (Array.isArray(x) ? x.length : Number(x) || 0);
const TEXT = {
  geaendert: "Wer die Funktion hält oder vertritt, hat sich seit dem Durchrechnen geändert. Bitte neu rechnen.",
};

/** Sous le résultat « Jemand fällt aus ». `porten` : bancs et scène. */
export function AusfallUebernehmen({ art, ergebnis, funktion, ab, tage, porten = null }) {
  const [rueck, setRueck] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  if (!q6An() || art !== "ausfall" || !ergebnis || !ergebnis.gueltig || !funktion) return null;
  const P = async () => porten || (await import("../etape7/stand.js")).reglerPorten();
  const refus = async (r) => { const { refusText } = await import("../etape7/stand.js"); setRueck({ text: refusText(r) }); };
  const fragen = async () => {
    setLaeuft(true);
    try {
      const p = await P();
      const abTag = Math.max(0, Math.min(60, Math.trunc(Number(ab) || 0)));
      const dauer = Math.max(1, Math.min(60, Math.trunc(Number(tage) || 10)));
      const g = await p.speichern({ titel: `${tt("Funktion fehlt")}: ${funktion} · ${dauer} ${tt("Tage")}`, art: "ablauf_ausfall", modus: "entwurf",
        eingaben: { funktion, ab_tag: abTag, tage: dauer, zeilen: [{ key: "schritte", heute: 0, simuliert: zahl(ergebnis.schritte) }, { key: "ablaeufe", heute: 0, simuliert: zahl(ergebnis.ablaeufe) }] } });
      if (g.fehler) { await refus(g); return; }
      const r = await p.uebernehmen(g.id, false);
      if (r.fehler) { await refus(r); return; }
      if (r.grund === "vertretung_geaendert") { setRueck({ text: TEXT.geaendert }); return; }
      setRueck({ id: g.id, name: r.funktion_name || funktion, schritte: zahl(ergebnis.schritte) });
    } finally { setLaeuft(false); }
  };
  const ja = async () => {
    setLaeuft(true);
    try {
      const p = await P();
      const r = await p.uebernehmen(rueck.id, true);
      if (r.fehler) { await refus(r); return; }
      if (!r.angenommen) { setRueck({ text: TEXT.geaendert }); return; }
      setRueck(null);
      zurVertretung();
    } finally { setLaeuft(false); }
  };
  const abbrechen = async () => {
    const id = rueck && rueck.id;
    setRueck(null);
    if (id) { try { await (await P()).verwerfen(id); } catch { /* il reste un Entwurf, écartable dans le Regler */ } }
  };
  return (
    <div className="tb-hinweis" data-anker="netz.was-waere.uebernehmen" style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0, marginTop: "var(--sp-2)" }}>
      {!rueck ? <button type="button" className="tb-knopf" data-geste="ausfall-uebernehmen" disabled={laeuft} onClick={fragen}>{tt("Vertretung dafür regeln …")}</button> : null}
      {rueck && rueck.id ? (
        <div role="alertdialog" aria-label={tt("Rückfrage")} data-anker="netz.was-waere.rueckfrage" style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }}>
          <p style={{ margin: 0, overflowWrap: "anywhere" }}><b>{tt("Vertretung für")} „{rueck.name}“ {tt("regeln?")}</b> {tt("Die Entscheidung wird festgehalten; dann öffnet sich der Reiter „Vertretung“. Dort entscheidest du, wer vertritt — hier wird nichts eingetragen.")}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)" }}>
            <button type="button" className="tb-knopf-prim" data-geste="ausfall-uebernehmen-ja" disabled={laeuft} onClick={ja}>{tt("Ja, zur Vertretung")}</button>
            <button type="button" className="tb-knopf" disabled={laeuft} onClick={abbrechen}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : rueck && rueck.text ? <p role="status" style={{ margin: 0 }}>{tt(rueck.text)}</p> : null}
    </div>
  );
}
