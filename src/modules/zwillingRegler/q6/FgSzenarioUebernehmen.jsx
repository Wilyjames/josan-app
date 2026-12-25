// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ① Fahrgemeinschaft : « Szenario X übernehmen » LÀ où le module compare A–D
//  (FgSzenarien.jsx). Simuler et exécuter passent par le même mécanisme :
//   1. le scénario est enregistré (serveur 20261213730400 : semaine réelle du plan, empreinte, signature des groupes) ;
//   2. Rückfrage, puis décision (Leitung ; plan changé → refus ; Verlauf) ;
//   3. l'analyse du MODULE (fgAnalyse) est rejouée avec le réglage du scénario ; si les groupes ne sont plus ceux du
//      vergleich, rien n'est posé ; sinon les Vorschläge passent par fgVorschlagRepository.speichern — le chemin même
//      d'« Analysieren » ; la confirmation reste le « Bestätigen » de la Fahrgemeinschaft ;
//   4. le nombre de groupes posés est confirmé (zwilling_szenario_angewendet).
//  Clé zwilling:q6_konzept_1213 — AUS : rien n'est rendu (FgSzenarien d'hier, à l'octet). Aucun nom ne part au serveur :
//  seulement une empreinte des groupes.
// ============================================================
import { anzeigeTag } from "../../../lib/dates.js"; import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { q6An } from "./schalter.js";
import { fgAnalyse } from "../../fahrgemeinschaft/logic.js";
import { stufenRegeln, SZENARIO_STUFEN } from "../../fahrgemeinschaft/szenarien.js";
import { fgFragen, fgJa, uebernehmenDarf } from "./fgUebernehmen.js";

/** Q6 l.166 : sous les scénarios A–D de la Fahrgemeinschaft. `porten` et `repo` : bancs et scène. */
export function FgSzenarioUebernehmen({ erg, eingabeBauen, regeln = {}, porten = null, repo = null, akteur = null }) {
  const [rueck, setRueck] = useState(null);   // { id, s, gruppen } | { text, ton }
  const [laeuft, setLaeuft] = useState(false), [darf, setDarf] = useState(null);   // A4 (23.12, COORD4) : null = pas encore su, false = le serveur dit non
  useEffect(() => {
    if (!q6An()) return undefined; let da = true;
    (async () => { const d = await uebernehmenDarf(porten || (await import("../etape7/stand.js")).reglerPorten()); if (da) setDarf(d); })().catch(() => { if (da) setDarf(true); });
    return () => { da = false; };
  }, [porten]);
  if (darf === false || !q6An() || !erg || !erg.hin || !Array.isArray(erg.hin.szenarien) || !erg.hin.szenarien.length) return null;
  const P = async () => porten || (await import("../etape7/stand.js")).reglerPorten();
  const analyse = (stufe) => {
    const st = SZENARIO_STUFEN.find((x) => x.id === stufe) || SZENARIO_STUFEN[1];
    return fgAnalyse({ ...eingabeBauen(), regeln: stufenRegeln(regeln, st) });
  };
  const refus = async (r) => { const { refusText } = await import("../etape7/stand.js"); setRueck({ text: refusText(r), ton: "warn" }); };
  const fragen = async (s) => {
    setLaeuft(true);
    try {
      const ein = eingabeBauen();
      const x = await fgFragen({ s, eingabe: ein, analyse, P: await P(), titel: `${tt("Fahrgemeinschaft")} ${ein.baustelle} · ${anzeigeTag(ein.datum)} · ${tt("Szenario")} ${s.id}` });
      if (x.refus) await refus(x.refus);
      else if (x.id) setRueck({ id: x.id, s, gruppen: x.gruppen });
      else setRueck({ text: x.text, ton: "warn" });
      if (x.verwerfen) { try { await (await P()).verwerfen(x.verwerfen); } catch { /* Entwurf reste écartable dans le Regler */ } }
    } finally { setLaeuft(false); }
  };
  const ja = async () => {
    const { id, s } = rueck;
    setLaeuft(true);
    try {
      const R = repo || (await import("../../fahrgemeinschaft/repository.js")).fgVorschlagRepository;
      const wer = akteur || (await (async () => { try { const { verlaufAkteur } = await import("../../../lib/verlauf.js"); const x = verlaufAkteur(); return (x && x.name) || ""; } catch { return ""; } })()) || "Zwilling";
      const x = await fgJa({ id, analyse, P: await P(), R, wer });
      if (x.refus) await refus(x.refus);
      else if (x.ok != null) setRueck({ text: `${tt("Szenario")} ${s.id} ${tt("übernommen")}: ${x.ok} ${tt(x.ok === 1 ? "Vorschlag" : "Vorschläge")}. ${tt("Bestätigt wird wie immer unter „Bestätigen“.")}`, ton: "ok" });
      else setRueck({ text: x.text, ton: "warn" });
    } finally { setLaeuft(false); }
  };
  const abbrechen = async () => {   // le brouillon de la Rückfrage n'a pas lieu d'être gardé : écarté (au Verlauf, jamais effacé)
    const id = rueck && rueck.id;
    setRueck(null);
    if (id) { try { await (await P()).verwerfen(id); } catch { /* il reste un Entwurf, visible et écartable dans le Regler */ } }
  };
  return (
    <div className="hint no-print" data-anker="fg.szenario-uebernehmen" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 }}>
      <span>{tt("Ein Szenario als Vorschläge übernehmen")}: </span>
      {erg.hin.szenarien.map((s) => (
        <button key={s.id} type="button" className="btn-ghost sm" data-geste="fg-szenario-uebernehmen" disabled={laeuft || darf === null} title={darf === null ? tt("Rechte werden gelesen …") : laeuft ? tt("Wird gespeichert …") : ""} onClick={() => fragen(s)}>{tt("Szenario")} {s.id} …</button>
      ))}
      {rueck && rueck.id ? (
        <div className="warnrow" role="alertdialog" aria-label={tt("Rückfrage")} data-anker="fg.szenario-rueckfrage" style={{ flexBasis: "100%", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 }}>
          <span style={{ flexBasis: "100%", overflowWrap: "anywhere" }}><b>{tt("Szenario")} {rueck.s.id} {tt("als Vorschläge übernehmen?")}</b> {rueck.gruppen} {tt(rueck.gruppen === 1 ? "Gruppe" : "Gruppen")} · {rueck.s.fahrzeuge} {tt("Fahrzeuge")}. {tt("Die bisherigen offenen Vorschläge dieses Tages werden ersetzt; bestätigt wird danach wie immer unter „Bestätigen“.")}</span>
          <button type="button" className="btn-dark sm" data-geste="fg-szenario-ja" disabled={laeuft} onClick={ja}>{tt("Ja, übernehmen")}</button>
          <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={abbrechen}>{tt("Abbrechen")}</button>
        </div>
      ) : rueck && rueck.text ? <div className={rueck.ton === "ok" ? "hint" : "warnrow"} role="status" style={{ flexBasis: "100%", overflowWrap: "anywhere" }}>{tt(rueck.text)}</div> : null}
    </div>
  );
}
