// ============================================================
//  Z1 · fix 5 (13.12.2026) — DURCHFÜHRUNG et ZEITBEFUND à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien).
//
//  · DurchfuehrungAbgleichPanel — au-dessus des « Beendete Schichten » : seulement les contradictions Plan/Ist, et
//    « N stimmen überein — gesammelt feststellen » : le MÊME geste de masse que le board (df.alleDurchgefuehrt, la boîte
//    qui nomme les personnes, le mois clos exclu), mais sur les seules lignes qui concordent.
//  · ZeitbefundAbgleichPanel — en tête de la Zeiterfassung (vue Durchführung) : les écarts seuls, et « N Ist-Zeiten
//    stimmen — gesammelt freigeben » : le MÊME geste unitaire (istFreigeben, sa porte, son motif tardif), ligne après ligne.
//  Aucun montant n'est lu (la double valeur de la Zeiterfassung reste à l'écran d'hier) ; aucune donnée de santé (une
//  absence accordée se dit sans son type).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { planRefVon } from "../../durchfuehrung/planTor.js";
import { modulVerhaltenAn } from "./schalter.js";
import { durchfuehrungAbgleich, zeitbefundAbgleich } from "./planIstAbgleich.js";
import { ZVH_CSS } from "./stil.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MAX = 8;
const tagVon = (d) => {
  const x = d instanceof Date ? d : d ? new Date(d) : null;
  return x && !Number.isNaN(x.getTime()) ? `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")}.` : "";
};

function Widersprueche({ liste, zeile }) {
  const [alle, setAlle] = useState(false);
  if (!liste.length) return null;
  const sicht = alle ? liste : liste.slice(0, MAX);
  return (
    <>
      <ul className="zvh-liste" aria-label={tt("Widersprüche zwischen Plan und Ist")}>
        {sicht.map((x, i) => (
          <li key={i} className="zvh-z" data-anker="zwilling.widerspruch">
            <span className="zvh-tag">{zeile(x.z).tag}</span>
            <span className="zvh-was">{zeile(x.z).was}<span className="zvh-grund">{x.gruende.map((g) => tt(g)).join(" · ")}</span></span>
            <span className="zvh-pille" data-ton="orange">{tt("Widerspruch")}</span>
          </li>
        ))}
      </ul>
      {liste.length > MAX ? <button type="button" className="zvh-k" onClick={() => setAlle(!alle)} style={{ alignSelf: "flex-start" }}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${liste.length})`}</button> : null}
    </>
  );
}

/**
 * @param {{ zeilen, machbar, ist, anwesen, darf, df, week, akteur, maIdVon, toast, an? }} p — `an` : bancs et scènes.
 */
export function DurchfuehrungAbgleichPanel({ zeilen = [], machbar = [], ist = null, anwesen = null, darf = false, df = null, week = null, akteur = "", maIdVon = () => null, toast = null, an = undefined } = {}) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const a = useMemo(() => (ein ? durchfuehrungAbgleich({ zeilen, machbar, ist, anwesen }) : null), [ein, zeilen, machbar, ist, anwesen]);
  if (!a || !week) return null;
  const offen = a.stimmt.length + a.widerspruch.length + a.ohneBeleg.length;
  if (!offen) return null;
  const busy = !!(df && df.busy);
  const grund = !darf ? "Kein Schreibrecht für die Durchführung." : busy ? "Eine Feststellung läuft gerade." : !a.stimmt.length ? "Keine offene Schicht stimmt mit Plan und Ist überein." : "";
  const feststellen = async () => {
    if (grund || !df || typeof df.alleDurchgefuehrt !== "function") return;
    const eintraege = a.stimmt.map((z) => ({ ...z, planRef: planRefVon(z), maId: maIdVon(z.name), gesehen: z.status }));
    if (!await frage({
      titel: tt("Übereinstimmende Schichten gesammelt feststellen?"), gefahr: false,
      text: `${eintraege.length} ${tt("Schicht(en) stimmen mit Präsenz und Ist-Zeit überein")}`,
      details: [...new Set(eintraege.map((o) => o.name).filter(Boolean))].join(", ") || undefined,
      okLabel: tt("Gesammelt feststellen"),
    })) return;
    try {
      const res = await df.alleDurchgefuehrt({ tag: week.tag, eintraege, akteur });
      const ueber = res && res.uebersprungen ? res.uebersprungen.length : 0;
      if (toast) toast("✓ " + tt("Übereinstimmende Schichten festgestellt") + ` (${(res && res.anzahl) || 0})` + (ueber ? ` · ${ueber} ${tt("aus abgeschlossenen Monaten übersprungen")}` : "") + (res && res.geaendert && res.geaendert.length ? ` · ${tt("inzwischen anders festgestellt, nicht überschrieben")}: ${res.geaendert.map((g) => g.name).join(", ")}` : ""));
    } catch (e) { if (toast) toast(tt((e && e.message) || "Fehlgeschlagen"), "err"); }
  };
  const zeile = (z) => ({ tag: `${tt(TAGE[z.tag] || "")} ${tagVon(z.datum)}`.trim(), was: [z.name, z.uhrzeit, z.baustelle].filter(Boolean).join(" · ") });
  return (
    <section className="zvh no-print" data-anker="zwilling.durchfuehrung-abgleich" aria-label={tt("Zwilling · Abgleich Plan und Ist")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <span className="zvh-marke">{tt("Zwilling")}</span>
        <span className="zvh-titel">{a.widerspruch.length ? `${a.widerspruch.length} ${tt(a.widerspruch.length === 1 ? "Widerspruch zwischen Plan und Ist" : "Widersprüche zwischen Plan und Ist")}` : tt("Keine Widersprüche zwischen Plan und Ist")}</span>
        {a.stimmt.length ? <span className="zvh-pille" data-ton="ok">{a.stimmt.length} {tt("stimmen überein")}</span> : null}
        {a.ohneBeleg.length ? <span className="zvh-pille" data-ton="info">{a.ohneBeleg.length} {tt("ohne Präsenz oder Ist-Zeit")}</span> : null}
      </div>
      <p className="zvh-sub">{tt("Verglichen werden Präsenz, Ist-Zeit (Toleranz 15 Min.), Bestätigung und genehmigte Abwesenheit. Was übereinstimmt, wird gesammelt zur Feststellung vorgeschlagen; ohne Präsenz oder Ist-Zeit wird nichts vorgeschlagen.")}</p>
      <Widersprueche liste={a.widerspruch} zeile={zeile} />
      {darf || a.stimmt.length ? (
        <div className="zvh-kopf">
          <button type="button" className="zvh-k" data-haupt="" data-anker="zwilling.gesammelt-feststellen" disabled={!!grund} title={tt(grund)} onClick={feststellen}>
            ✓ {tt("Übereinstimmende gesammelt feststellen")} ({a.stimmt.length})
          </button>
        </div>
      ) : null}
    </section>
  );
}

/**
 * @param {{ zeilen, darf, refus, onFreigeben, sicht, an? }} p — `onFreigeben(z)` : le geste unitaire de la Zeiterfassung.
 */
export function ZeitbefundAbgleichPanel({ zeilen = null, darf = false, refus = "", onFreigeben = null, sicht = "durchfuehrung", an = undefined } = {}) {
  const ein = (an === undefined ? modulVerhaltenAn() : !!an) && sicht === "durchfuehrung";
  const a = useMemo(() => (ein && Array.isArray(zeilen) ? zeitbefundAbgleich({ zeilen }) : null), [ein, zeilen]);
  const [laeuft, setLaeuft] = useState(false);
  if (!a) return null;
  if (!a.freigeben.length && !a.abweichungen.length) return null;
  const grund = !darf ? (refus || "Kein Recht zur Freigabe.") : laeuft ? "Die Freigabe läuft gerade." : !a.freigeben.length ? "Keine Ist-Zeit stimmt mit Plan und Präsenz überein." : typeof onFreigeben !== "function" ? "Freigabe auf diesem Schirm nicht verfügbar." : "";
  const freigeben = async () => {
    if (grund) return;
    if (!await frage({
      titel: tt("Übereinstimmende Ist-Zeiten freigeben?"), gefahr: false,
      text: `${a.freigeben.length} ${tt("Ist-Zeit(en) stimmen mit Plan und Präsenz überein")}`,
      details: [...new Set(a.freigeben.map((z) => z.person && z.person.name).filter(Boolean))].join(", ") || undefined,
      okLabel: tt("Gesammelt freigeben"),
    })) return;
    setLaeuft(true);
    try { for (const z of a.freigeben) await onFreigeben(z); } finally { setLaeuft(false); }
  };
  const zeile = (z) => {
    const t = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(z.tag || ""));
    return { tag: t ? `${t[3]}.${t[2]}.` : "", was: [z.person && z.person.name, z.plan && z.plan.von && z.plan.bis ? `${z.plan.von}–${z.plan.bis}` : "", z.baustelle].filter(Boolean).join(" · ") };
  };
  return (
    <section className="zvh no-print" data-anker="zwilling.zeitbefund-abgleich" aria-label={tt("Zwilling · Zeitbefund")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <span className="zvh-marke">{tt("Zwilling")}</span>
        <span className="zvh-titel">{a.abweichungen.length ? `${a.abweichungen.length} ${tt(a.abweichungen.length === 1 ? "Abweichung zu klären" : "Abweichungen zu klären")}` : tt("Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit")}</span>
        {a.freigeben.length ? <span className="zvh-pille" data-ton="ok">{a.freigeben.length} {tt("zur Freigabe bereit")}</span> : null}
      </div>
      <Widersprueche liste={a.abweichungen} zeile={zeile} />
      <div className="zvh-kopf">
        <button type="button" className="zvh-k" data-haupt="" data-anker="zwilling.gesammelt-freigeben" disabled={!!grund} title={tt(grund)} onClick={freigeben}>
          ✓ {tt("Übereinstimmende Ist-Zeiten freigeben")} ({a.freigeben.length})
        </button>
      </div>
    </section>
  );
}
