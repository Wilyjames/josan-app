// JUMEAU-2 26.12.2026 — Schichten im Plan ohne Zusage : der Lohn zahlt sie nicht, hier stehen sie mit Namen und Weg (Schlüssel lohn:konstat_monat_1226).
//  « Übernehmen » : die Zusage liegt nur auf dem alten Platz (planung:zusage_folgt_1226). « Zusage nachtragen » : dieselbe Tür wie im Bestätigungsboard, mit Grund.
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { dateLabel, heuteIso, DAYS_S } from "../../../lib/dates.js";
import { queryClient } from "../../../data/queryClient.js";
import { bestaetigungRepository } from "../../bestaetigung/repository.js";
import { zusagenUmzug } from "../../bestaetigung/zusagenUmzug1226.js";
import { schichtBestaetigen } from "../../bestaetigung/befehle.js";
import { zusagenLesen } from "../../bestaetigung/zusageFolgt1226.js";
import { geltungFrisch } from "../lohnMonatQuelle.js";
import { ohneZusageWochen, namenMitZahl } from "../konstatMonat1226.js";
import "../konstatMonat1226.css";

const anzahl = (n) => `${n} ${tt(n === 1 ? "Schicht" : "Schichten")}`;
const std = (l) => `${(Math.round(l.reduce((n, e) => n + (+e.net || 0), 0) / 6) / 10).toLocaleString("de-DE")} Std.`;
/** « 07:00-15:00, Musterstadt Gbf: Mo 16.11., Di 17.11. » : je Uhrzeit und Baustelle eine Zeile. */
const wannListe = (l) => { const m = new Map(); for (const e of l) { const k = `${e.uhrzeit}, ${e.baustelle}`; m.set(k, [...(m.get(k) || []), `${tt(DAYS_S[e.tag])} ${dateLabel(e.date).slice(0, 6)}`]); } return [...m].map(([k, t]) => `${k}: ${t.join(", ")}`); };
const platz = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

export default function OhneZusage({ monat, einsaetze, statusMap, wochenPlan, mitarbeiter, drole, darf = false, schreibRechte = null, wer = "", toast, onWoche = null, repo = bestaetigungRepository, bestaetigen = schichtBestaetigen }) {
  const [laeuft, setLaeuft] = useState(false), [fertig, setFertig] = useState(null), [umzug, setUmzug] = useState([]);
  const { wochen, nein } = useMemo(() => ohneZusageWochen({ einsaetze, monat, statusMap, heute: heuteIso() }), [einsaetze, monat, statusMap]);
  const alle = wochen.flatMap((w) => w.personen.flatMap((p) => p.l)), tags = wochen.map((w) => w.tag).join("|"), offen = new Set(alle.map((e) => `${e.weekTag}|${platz(e)}`));
  useEffect(() => {
    let da = true; const plan = (wochenPlan || []).filter((w) => w && tags.split("|").includes(w.tag));
    Promise.all(plan.map(async (week) => ({ week, l: await zusagenLesen({ week, mitarbeiter: mitarbeiter || [] }) }))).then((r) => { if (da) setUmzug(r.flatMap(({ week, l }) => (l ? l.folgt.map((f) => ({ ...f, tag: week.tag })) : []))); });
    return () => { da = false; };
  }, [tags, wochenPlan, mitarbeiter, statusMap]);
  const folgt = umzug.filter((f) => offen.has(`${f.tag}|${f.nach}`));
  const frisch = async () => { await repo.list(((wochenPlan || [])[0] || {}).tag); return Promise.all([["bestaetigung"], ["unbestaetigt"], ...geltungFrisch()].map((queryKey) => queryClient.invalidateQueries({ queryKey }))); };   // `list` setzt die Tür der Zusagen neu, sonst rechnet der Lohn weiter ohne sie
  const imGriff = async (tun) => { setLaeuft(true); try { await tun(); } catch (e) { toast && toast(tt((e && e.message) || "Fehlgeschlagen"), "err"); } finally { await frisch().catch(() => {}); setLaeuft(false); } };
  const jeTag = async (l) => { let n = 0; for (const t of new Set(l.map((f) => f.tag))) n += await zusagenUmzug.zusagenFolgen(t, l.filter((f) => f.tag === t)); return n; };
  const uebernehmen = () => imGriff(async () => { const n = await jeTag(folgt); setFertig(n ? { text: `${n} ${tt(n === 1 ? "Zusage übernommen" : "Zusagen übernommen")}.`, zurueck: () => jeTag(folgt.map((f) => ({ ...f, von: f.nach, nach: f.von }))) } : null); setUmzug([]); });
  const nachtragen = async (tag, p) => {
    const week = (wochenPlan || []).find((w) => w && w.tag === tag); if (laeuft || !week) return;
    const a = await frage({ titel: `${tt("Zusage nachtragen für")} ${p.name}?`, gefahr: false, text: `${anzahl(p.l.length)}, ${std(p.l)} ${tt("zählen danach in den Lohn, sobald sie festgestellt sind.")}`, details: wannListe(p.l).join("\n"),
      eingabe: { label: tt("Warum fehlt die Zusage?"), pflicht: true, platzhalter: tt("zum Beispiel: hat am Telefon zugesagt") }, okLabel: tt("Zusage nachtragen") });
    const grund = String((a && a.text) || "").trim(); if (!a || !a.ok || !grund) return;
    await imGriff(async () => {
      const vor = (await repo.list(tag)).conf2 || {}, gut = [];
      let fehler = null; for (const e of p.l) try { await bestaetigen({ week, einsatz: e, name: e.name, status: "bestaetigt", grund, quelle: "manuell", stellvertretend: true, erfasstVon: wer, drole, schreibRechte }); gut.push(platz(e)); } catch (x) { fehler = x; break; }
      const nach = (await repo.list(tag)).conf2 || {}, posten = [];
      for (const wk of Object.keys(nach)) for (const sk of gut) { const jetzt = ((nach[wk] || {}).schichten || {})[sk], alt = ((vor[wk] || {}).schichten || {})[sk] || null; if (jetzt && jetzt.st === "bestaetigt" && (!alt || alt.ts !== jetzt.ts) && wk.startsWith(`${tag}_`)) posten.push({ wk, sk, ts: jetzt.ts, alt }); }
      if (posten.length) setFertig({ text: `${p.name}: ${anzahl(posten.length)} ${tt("nachgetragen")}.`, zurueck: async () => (await zusagenUmzug.antwortenZuruecksetzen(tag, posten, tt("Im Lohn-Monat zurückgenommen"))).anzahl });
      if (fehler) throw fehler;
    });
  };
  const zurueck = () => imGriff(async () => { const n = await fertig.zurueck(); setFertig(null); toast && toast(n ? tt("Steht wieder wie vorher") : tt("Es war nichts mehr zu tun")); });
  if (!alle.length && !nein.length && !fertig) return null;
  return (
    <div className="km-block no-print" data-anker="lohn-ohne-zusage" aria-busy={laeuft || undefined}>
      {alle.length > 0 && <p><b>{alle.length} {tt(alle.length === 1 ? "Schicht im Plan ohne Zusage" : "Schichten im Plan ohne Zusage")}</b>{", "}{std(alle)} {tt("sind deshalb nicht im Lohn.")}</p>}
      {laeuft && <p role="status">{tt("Wird geschrieben, bitte einen Moment warten.")}</p>}
      {fertig && !laeuft && <p className="km-fertig" role="status"><span>{fertig.text}</span><button type="button" className="btn-ghost sm" onClick={zurueck}>{tt("Rückgängig")}</button></p>}
      {folgt.length > 0 && <p className="km-fertig"><span>{folgt.length} {tt("davon haben zugesagt, nur der Platz im Plan ist neu")}: {[...new Set(folgt.map((f) => f.name))].join(", ")}.</span>{darf && <button type="button" className="btn sm" disabled={laeuft} onClick={uebernehmen}>{tt("Übernehmen")} ({folgt.length})</button>}</p>}
      {wochen.length > 0 && <ul className="km-liste">{wochen.map((w) => { const l = w.personen.flatMap((p) => p.l); return (
        <li key={w.tag}>
          <details><summary><b>{w.tag}</b><span>{anzahl(l.length)} · {std(l)}</span></summary>
            <ul>{w.personen.map((p) => <li key={p.name} className="km-person"><span><b>{p.name}</b> · {wannListe(p.l).join(" · ")}</span>{darf && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => nachtragen(w.tag, p)}>{tt("Zusage nachtragen")}</button>}</li>)}</ul></details>
          {onWoche && <span className="km-tun"><button type="button" className="btn-ghost sm" onClick={() => onWoche(w.tag)}>{tt("Zu den Bestätigungen")}</button></span>}
        </li>); })}</ul>}
      {nein.length > 0 && <p className="km-neben">{anzahl(nein.length)} {tt("abgesagt")}: {namenMitZahl(nein)}.</p>}
      {!darf && alle.length > 0 && <p className="km-neben">{tt("Zusagen trägt die Einsatzleitung nach.")}</p>}
    </div>
  );
}
