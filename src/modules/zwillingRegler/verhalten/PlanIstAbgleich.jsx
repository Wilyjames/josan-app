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
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../../lib/storage.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { planRefVon } from "../../durchfuehrung/planTor.js";
import { modulVerhaltenAn } from "./schalter.js";
import { durchfuehrungAbgleich, zeitbefundAbgleich } from "./planIstAbgleich.js";
import { ZVH_CSS } from "./stil.js"; import { ImBlock, UnterKarte, Woher } from "../../gemeinsam/EinBlock.jsx"; import { unterDerKarte, useBlockTeile } from "../../gemeinsam/einBlock.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MAX = 8;
const WIE = "Präsenz, Ist-Zeit (± 15 Min.), Bestätigung und genehmigte Abwesenheit verglichen. Ohne Präsenz oder Ist-Zeit wird nichts vorgeschlagen.";
const tagVon = (d) => {
  const x = d instanceof Date ? d : d ? new Date(d) : null;
  return x && !Number.isNaN(x.getTime()) ? `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")}.` : "";
};

function Widersprueche({ liste, zeile, label }) {
  const [alle, setAlle] = useState(false);
  if (!liste.length) return null;
  const sicht = alle ? liste : liste.slice(0, MAX);
  return (
    <>
      <ul className="zvh-liste" aria-label={tt(label)}>
        {sicht.map((x, i) => (
          <li key={i} className="zvh-z" data-ton="orange" data-anker="zwilling.widerspruch">
            <span className="zvh-tag">{zeile(x.z).tag}{zeile(x.z).zeit ? <small>{zeile(x.z).zeit}</small> : null}</span>
            <span className="zvh-was"><b>{zeile(x.z).wer}</b>{zeile(x.z).was ? ` · ${zeile(x.z).was}` : ""}</span>
            <span className="zvh-grund">{x.gruende.map((g) => tt(g)).join(" · ")}</span>
          </li>
        ))}
      </ul>
      {liste.length > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${liste.length})`}</button> : null}
    </>
  );
}

/**
 * @param {{ zeilen, machbar, ist, anwesen, darf, df, week, akteur, maIdVon, toast, an? }} p — `an` : bancs et scènes.
 */
export function DurchfuehrungAbgleichPanel({ zeilen = [], machbar = [], ist = null, anwesen = null, darf = false, df = null, week = null, akteur = "", maIdVon = () => null, toast = null, an = undefined } = {}) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an, unter = unterDerKarte("zwilling.durchfuehrung-abgleich", useBlockTeile());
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
  const zeile = (z) => ({ tag: `${tt(TAGE[z.tag] || "")} ${tagVon(z.datum)}`.trim(), zeit: z.uhrzeit || "", wer: z.name, was: z.baustelle || "" });
  const w = a.widerspruch.length;
  const knopf = darf || a.stimmt.length ? (
      <button type="button" className="zvh-k" data-haupt="" data-anker="zwilling.gesammelt-feststellen" disabled={!!grund} title={tt(grund)} onClick={feststellen}>
        ✓ {a.stimmt.length} {tt(a.stimmt.length === 1 ? "übereinstimmende feststellen" : "übereinstimmende gesammelt feststellen")}
      </button>
    ) : null;
  const titel = w ? `${w} ${tt(w === 1 ? "Widerspruch zwischen Plan und Ist" : "Widersprüche zwischen Plan und Ist")}` : tt("Keine Widersprüche zwischen Plan und Ist");
  const tafel = (imBlock) => (
    <section className="zvh no-print" data-anker="zwilling.durchfuehrung-abgleich" aria-label={tt("Zwilling · Abgleich Plan und Ist")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Plan gegen Ist")}</span>
          <h3 className="zvh-titel">{titel}</h3>
          {imBlock ? null : <p className="zvh-sub">{tt(WIE)}</p>}
        </div>
        {imBlock && unter ? null : knopf}
      </div>
      <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
        <li className="zvh-zahl" data-ton={w ? "orange" : "ok"}><b>{w}</b><span>{tt("Widersprüche")}</span></li>
        <li className="zvh-zahl" data-ton="ok"><b>{a.stimmt.length}</b><span>{tt("stimmen überein")}</span></li>
        <li className="zvh-zahl" data-ton="info"><b>{a.ohneBeleg.length}</b><span>{tt("ohne Präsenz oder Ist-Zeit")}</span></li>
      </ul>
      <Widersprueche liste={a.widerspruch} zeile={zeile} label="Widersprüche zwischen Plan und Ist" />
    </section>
  );
  const drin = <>{tafel(true)}<Woher text={WIE} /></>;   // seite:ein_block_1224 : sous la carte « Was jetzt zählt », qui compte les mêmes Schichten
  return <ImBlock ueberall id="zwilling.durchfuehrung-abgleich" meta={{ art: w ? "befund" : a.stimmt.length ? "stand" : "gut", titel: "Plan gegen Ist", satz: titel, zahl: w }} sonst={tafel(false)}>{unter && w ? <UnterKarte geste={a.stimmt.length ? knopf : null}>{drin}</UnterKarte> : drin}</ImBlock>;
}

/**
 * @param {{ zeilen, darf, refus, onFreigeben, sicht, an? }} p — `onFreigeben(z)` : le geste unitaire de la Zeiterfassung.
 */
export function ZeitbefundAbgleichPanel(p = {}) {
  const { sicht = "durchfuehrung", an = undefined, checkins = undefined, ln = undefined } = p;
  const ein = (an === undefined ? modulVerhaltenAn() : !!an) && sicht === "durchfuehrung";
  if (!ein) return null;
  // F5b : le check-in du téléphone et le LN — lus SEULEMENT clé allumée (AUS : aucune lecture). `checkins`, `ln` : bancs.
  return checkins !== undefined && ln !== undefined ? <ZeitbefundInnen {...p} ciDaten={checkins} lnDaten={ln} /> : <ZeitbefundLeser {...p} />;
}
function ZeitbefundLeser(p) {
  const qc = useQuery({ queryKey: ["sonstige_antraege", "uebersicht"], queryFn: () => sonstigeAntraegeRepository.uebersicht(), enabled: p.checkins === undefined, staleTime: 60000 });
  const ql = useQuery({ queryKey: ["ln", "zwilling-verhalten"], queryFn: () => sGet("state:ln", {}), enabled: p.ln === undefined, staleTime: 60000 });
  return <ZeitbefundInnen {...p} ciDaten={p.checkins !== undefined ? p.checkins : (qc.data && qc.data.checkins) || null} lnDaten={p.ln !== undefined ? p.ln : ql.data || null} {...(keinFalschesGruenAn() && ((p.checkins === undefined && !qc.isSuccess) || (p.ln === undefined && (!ql.isSuccess || !!leseFehlerFuer("state:ln")))) ? { quelleFehlt: true } : {})} />;
}
function ZeitbefundInnen({ zeilen = null, darf = false, refus = "", onFreigeben = null, ciDaten = null, lnDaten = null, quelleFehlt = false }) {
  const a = useMemo(() => (Array.isArray(zeilen) ? zeitbefundAbgleich({ zeilen, checkins: ciDaten, ln: lnDaten }) : null), [zeilen, ciDaten, lnDaten]);
  const [laeuft, setLaeuft] = useState(false);
  if (!a) return null;
  if (!a.freigeben.length && !a.abweichungen.length) return null;
  const grund = !darf ? (refus || "Kein Recht zur Freigabe.") : quelleFehlt ? "Check-in oder Leistungsnachweis nicht gelesen — Freigabe erst nach Abgleich." : laeuft ? "Die Freigabe läuft gerade." : !a.freigeben.length ? "Keine Ist-Zeit stimmt mit Plan und Präsenz überein." : typeof onFreigeben !== "function" ? "Freigabe auf diesem Schirm nicht verfügbar." : "";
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
    return { tag: t ? `${t[3]}.${t[2]}.` : "", zeit: z.plan && z.plan.von && z.plan.bis ? `${z.plan.von}–${z.plan.bis}` : "", wer: (z.person && z.person.name) || "", was: z.baustelle || "" };
  };
  const w = a.abweichungen.length;
  return (
    <section className="zvh no-print" data-anker="zwilling.zeitbefund-abgleich" aria-label={tt("Zwilling · Zeitbefund")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Zeitbefund")}</span>
          <h3 className="zvh-titel">{w ? `${w} ${tt(w === 1 ? "Abweichung zu klären" : "Abweichungen zu klären")}` : quelleFehlt ? tt("Check-in oder Leistungsnachweis nicht gelesen") : tt("Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit")}</h3>
          <p className="zvh-sub">{tt("Plan, Präsenz, Check-in per Telefon, Leistungsnachweis und Ist-Zeit abgeglichen. Nur die Abweichungen erscheinen; was übereinstimmt, ist zur Freigabe vorbereitet.")}</p>
        </div>
        <button type="button" className="zvh-k" data-haupt="" data-anker="zwilling.gesammelt-freigeben" disabled={!!grund} title={tt(grund)} onClick={freigeben}>
          {quelleFehlt ? tt("Freigabe wartet auf Check-in und Leistungsnachweis") : <>✓ {a.freigeben.length} {tt(a.freigeben.length === 1 ? "Ist-Zeit freigeben" : "Ist-Zeiten gesammelt freigeben")}</>}
        </button>
      </div>
      <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
        <li className="zvh-zahl" data-ton={w ? "orange" : "ok"}><b>{w}</b><span>{tt("Abweichungen")}</span></li>
        <li className="zvh-zahl" data-ton={quelleFehlt ? undefined : "ok"}><b>{quelleFehlt ? "—" : a.freigeben.length}</b><span>{tt("zur Freigabe bereit")}</span></li>
      </ul>
      <Widersprueche liste={a.abweichungen} zeile={zeile} label="Abweichungen zwischen Plan, Präsenz und Ist-Zeit" />
    </section>
  );
}
