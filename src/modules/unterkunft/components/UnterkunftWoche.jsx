// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — « 📅 Woche » : l'Unterkunft
//  Kalenderwoche par Kalenderwoche.
//
//  Inhaber, 30.10 ~22:55 : « dans le module Unterkunft aussi un excellent
//  système de navigation Kalenderwoche par Kalenderwoche ».
//
//  La tête est la navigation COMMUNE (`ModulNavigation`, K1-NAVI) : ◀ KW ▶ et
//  « Heute », recherche (Person, Unterkunft, Baustelle, Ort), filtres
//  (Baustelle, Unterkunft, Status), regroupement, état gardé par module. Le
//  calcul est pur (`kwBelegung.js`) ; cet écran ne fait que le montrer.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useMemo } from "react"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import ModulNavigation, { ModulGruppe } from "../../gemeinsam/ModulNavigation.jsx";
import { useModulNavigation } from "../../gemeinsam/useModulNavigation.js";
import { optionenAus, datumDe, zahlDe, kwLabel } from "../../gemeinsam/modulNavigation.js";
import { kwBelegung, KW_HAUS_STATUS, KW_SUCHFELDER, KW_PRUEFER, BEDARF_SUCHFELDER, BEDARF_PRUEFER } from "../kwBelegung.js";

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const STATUS_CHIP = { frei: "green", voll: "amber", ueberbelegt: "red", leer: "slate", ohne_plaetze: "slate" };
const GRUPPEN = [{ id: "keine", label: "Unterkunft" }, { id: "baustelle", label: "Baustelle" }, { id: "ort", label: "Ort" }];

function HausKarte({ h, tage }) {
  return (
    <div className="table-scroll uk-wochen-haus" data-haus={h.id}>
      <div className="uk-kopf">
        <span className="uk-name">{zeichen("🏠")} {h.name}</span>
        {h.ort && <span className="fns"> · {h.ort}</span>}
        {h.baustellen.length > 0 && <span className="fns"> · 🏗 {h.baustellen.join(", ")}</span>}
        {" "}<span className={"wchip " + (STATUS_CHIP[h.status] || "slate")}>{tt(KW_HAUS_STATUS[h.status] || h.status)}</span>
        {" "}<span className="tnum">{zahlDe(h.belegtMax)}/{zahlDe(h.plaetze)} · {zahlDe(h.frei)} {tt("frei")}</span>
      </div>
      <table className="tbl tbl-karten"><thead><tr>
        <th>{tt("Person")}</th><th>{tt("Bett")}</th><th>{tt("Baustelle")}</th><th>{tt("Zeitraum")}</th>
        {tage.map((t, i) => <th key={t} className="r" title={datumDe(t)}>{WT[i]}</th>)}
      </tr></thead>
        <tbody>
          {h.schlaefer.map((s, i) => (
            <tr key={s.name + i}>
              <td className="b" data-label={tt("Person")}>{s.name}</td>
              <td data-label={tt("Bett")}>{s.bett || "—"}</td>
              <td data-label={tt("Baustelle")}>{s.baustelle || "—"}</td>
              <td className="tnum" data-label={tt("Zeitraum")}>{datumDe(s.von)}–{s.bis ? datumDe(s.bis) : tt("offen")}</td>
              {tage.map((t, j) => <td key={t} className="r" data-label={WT[j]}>{t >= s.von && (!s.bis || t <= s.bis) ? "●" : "·"}</td>)}
            </tr>))}
          <tr>
            <td className="b" data-label={tt("Belegung")} colSpan={4}>{tt("Belegt je Nacht")}</td>
            {h.jeNacht.map((n, j) => <td key={j} className="r tnum" data-label={WT[j]}>{h.plaetze && n > h.plaetze ? `⚠ ${n}` : n}</td>)}
          </tr>
        </tbody></table>
      {!h.schlaefer.length && <div className="hint">{tt("Diese Woche schläft hier niemand.")}</div>}
    </div>);
}

export default function UnterkunftWoche({ unterkuenfte = [], zuordnungen = [], weeks = [], mitarbeiter = [],
  baustellenAdr = {}, regeln = null, speicher, schmal }) {
  const nav = useModulNavigation("unterkunft-woche", { standard: { kw: "heute", gruppe: "keine" }, speicher, schmal });
  const lage = useMemo(() => kwBelegung({ kw: nav.kw, unterkuenfte, zuordnungen, weeks, mitarbeiter, baustellenAdr, regeln }),
    [nav.kw, unterkuenfte, zuordnungen, weeks, mitarbeiter, baustellenAdr, regeln]);
  const haeuser = nav.treffer(lage.haeuser, KW_SUCHFELDER, { pruefer: KW_PRUEFER });
  const bedarf = nav.treffer(lage.bedarf, BEDARF_SUCHFELDER, { pruefer: BEDARF_PRUEFER });
  const filter = [
    { id: "baustelle", label: "Baustelle", optionen: optionenAus(lage.haeuser, "baustellen") },
    { id: "unterkunft", label: "Unterkunft", optionen: lage.haeuser.map((h) => ({ wert: String(h.id), label: h.name })) },
    { id: "status", label: "Status", optionen: [...Object.entries(KW_HAUS_STATUS).map(([wert, label]) => ({ wert, label: tt(label),
      anzahl: lage.haeuser.filter((h) => h.status === wert).length })).filter((o) => o.anzahl),
    { wert: "konflikt", label: tt("Konflikt"), anzahl: lage.haeuser.filter((h) => h.konflikte).length }] },
  ];
  const gruppen = nav.gruppe && nav.gruppe !== "keine"
    ? nav.gruppieren(haeuser, nav.gruppe, { ohne: nav.gruppe === "ort" ? "Ohne Ort" : "Ohne Baustelle" })
    : [{ schluessel: "", label: "", anzahl: haeuser.length, eintraege: haeuser }];
  const S = lage.summe;

  return (
    <div className="stk" data-anker="unterkunft.woche">
      <ModulNavigation nav={nav} suche={tt("Person, Unterkunft, Baustelle, Ort …")} filter={filter} gruppen={GRUPPEN} kw
        zaehler={{ treffer: haeuser.length, gesamt: lage.haeuser.length, einheit: ["Unterkunft", "Unterkünfte"] }}
        leer="Keine Unterkunft in dieser Auswahl." />
      <div className="hint" data-anker="unterkunft.woche.summe">
        <b>{kwLabel(lage.kw)}</b>{" · "}
        {zahlDe(S.belegt)}/{zahlDe(S.plaetze)} {tt("Plätze belegt")} · {zahlDe(S.frei)} {tt("frei")} · {zahlDe(S.eingeplant)} {tt("eingeplant")}
        {S.ohneBett ? ` · ⚠ ${zahlDe(S.ohneBett)} ${tt("ohne Bett")}` : ""}{S.konflikte ? ` · ${zahlDe(S.konflikte)} ${tt("Konflikte")}` : ""}
      </div>
      {lage.konflikte.length > 0 && <section className="sec" data-anker="unterkunft.woche.konflikte">
        <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span><span className="sec-t">{tt("Konflikte dieser Woche")} ({lage.konflikte.length})</span></div>
        <div className="sec-b">{lage.konflikte.map((k, i) => <div key={i} className="hint" data-konflikt={k.art}>{k.text}</div>)}</div>
      </section>}
      <div className="stk lange-liste" data-ganz="">{gruppen.map((g) => g.label
        ? <ModulGruppe key={g.schluessel || "ohne"} schluessel={g.schluessel} titel={g.label} anzahl={g.anzahl} einheit={["Unterkunft", "Unterkünfte"]}>
          {g.eintraege.map((h) => <HausKarte key={h.id} h={h} tage={lage.tage} />)}</ModulGruppe>
        : g.eintraege.map((h) => <HausKarte key={h.id} h={h} tage={lage.tage} />))}</div>
      <section className="sec" data-anker="unterkunft.woche.bedarf">
        <div className="sec-h"><span className="sec-n">{secIkone("🏗")}</span><span className="sec-t">{tt("Bedarf aus dem Plan")} ({bedarf.length})</span></div>
        <div className="sec-b">
          {bedarf.length ? <div className="table-scroll"><table className={"tbl" + karten(bedarf.length, 3)}><thead><tr>
            <th>{tt("Baustelle")}</th><th>{tt("Ort")}</th><th className="r">{tt("eingeplant")}</th><th className="r">{tt("mit Bett")}</th><th>{tt("ohne Bett")}</th><th>{tt("Prüfen")}</th>
          </tr></thead><tbody>{bedarf.map((b) => (
            <tr key={b.baustelle}>
              <td className="b" data-label={tt("Baustelle")}>{b.baustelle}</td>
              <td data-label={tt("Ort")}>{b.ort || "—"}</td>
              <td className="r tnum" data-label={tt("eingeplant")}>{b.eingeplant.length}</td>
              <td className="r tnum" data-label={tt("mit Bett")}>{b.mitBett.length}</td>
              <td data-label={tt("ohne Bett")}>{b.ohneBett.length ? <span className="wchip red">{zeichen("⚠")} {b.ohneBett.join(", ")}</span> : "—"}</td>
              <td data-label={tt("Prüfen")}>{b.pruefen.length ? <span className="wchip amber" title={tt("Start- oder Baustellenadresse fehlt")}>{b.pruefen.join(", ")}</span> : "—"}</td>
            </tr>))}</tbody></table></div>
            : <div className="hint">{tt("In dieser Woche ist niemand eingeplant.")}</div>}
        </div>
      </section>
    </div>);
}
