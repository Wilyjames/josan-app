// ============================================================
//  Audit Business 30.10.2026 · Folgepaket MA-Stunden (K3) :
//   03-M1 : Stundenkonto zeigte −8 h für einen genehmigten Urlaubstag in einer
//           Woche mit vier Schichten — Urlaub, Krank, Feiertag ohne Gutschrift.
//   03-K2 : „Noch unsicher“ stand nur hinter „Ablehnen“.
//   03-K3 : die Tageszeile im Stunden-Reiter führte nirgends hin.
//
//  ERFUNDENE DATEN : „Rio Rechenprobe“, Baustelle „KONTO-PRÜFSTAND“.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock, allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { stundenkontoSoll } from "../vertragsWochen.js";
import { stundenkontoGutschrift, abwesenheitsTage } from "../stundenkontoGutschrift.js";
import { maStundenTeilen } from "../../zeitbefund/maStundenZeitraum.js";
import SchichtBestaetigung from "../../bestaetigung/components/SchichtBestaetigung.jsx";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const V5 = readFileSync(new URL("../../ma/MaStundenV5.jsx", import.meta.url), "utf8") + readFileSync(new URL("../../ma/maStundenV5Logik.js", import.meta.url), "utf8");   // d-1 (07.11) : le rendu de MaStunden vit dans le module
const RIO = "Rio Rechenprobe";
const MA = { id: "ma-k3-konto", name: RIO };
const SD = { mitarbeiter: [MA] };

/** Eine Woche, Rio an `tage`, 07:00–15:00 (netto nach Pause). */
function woche(montag, tage) {
  const b = emptyBlock();
  tage.forEach((d) => { b.titles[d] = "KONTO-PRÜFSTAND"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00" }; });
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({
    funktion: tage.includes(d) ? "100 SI" : "", gemeldet: tage.includes(d) ? RIO : "", abgerechnet: "", auto: "" })) }];
  const dd = (x) => String(x.getDate()).padStart(2, "0") + "." + String(x.getMonth() + 1).padStart(2, "0");
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return { tag: `${dd(montag)}-${dd(so)}.${String(so.getFullYear()).slice(2)}`, monday: montag.toISOString(), blocks: [b] };
}
const einsaetze = (data) => allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
  .filter((e) => e.date && e.wirk.zaehlt).map((e) => ({ ...e, sp: { echt: e.net, von: e.von, bis: e.bis } }));
const summe = (l) => l.reduce((s, e) => s + e.sp.echt, 0);

// Montag 26.10.2026 : Rio arbeitet Mo–Do, Freitag 30.10. genehmigter Urlaub.
const JETZT = new Date(2026, 10, 5, 10, 0);   // Do 05.11. — die Woche vom 26.10. ist abgeschlossen
const URLAUB = { typ: "urlaub", status: "genehmigt", maId: MA.id, name: RIO, von: "2026-10-30", bis: "2026-10-30" };

describe("03-M1 · Stundenkonto mit Gutschrift für Urlaub, Krank, Feiertag", () => {
  const t = maStundenTeilen(einsaetze({ weeks: [woche(new Date(2026, 9, 26), [0, 1, 2, 3])] }), JETZT);
  const ist = summe(t.konto);
  const soll = stundenkontoSoll(SD, MA, t.konto, 40).sollMin;

  it("VORHER (rot) : 4 Schichten + 1 Urlaubstag → −8 h im Konto", () => {
    expect(soll).toBe(40 * 60);
    expect(ist - soll).toBeLessThanOrEqual(-8 * 60);
  });

  it("NACHHER : der Urlaubstag wird mit 1/5 der Vertragswoche gutgeschrieben", () => {
    const gs = stundenkontoGutschrift(SD, MA, t.konto, abwesenheitsTage({ ma: MA, antraege: [URLAUB] }), t.zeitraum.kontoBis, 40);
    expect(gs.tage).toEqual([{ tag: "2026-10-30", art: "Urlaub", minuten: 8 * 60 }]);
    expect(ist + gs.minuten - soll).toBe(ist - 32 * 60);   // nur noch die Pausen, nicht der Urlaubstag
  });

  it("Krank und Feiertag ebenso ; offen, abgelehnt, fremd oder gearbeitet : keine Gutschrift", () => {
    const tage = abwesenheitsTage({ ma: MA, feiertage: ["2026-10-29"], antraege: [
      { ...URLAUB, typ: "krank" },
      { ...URLAUB, status: "offen", von: "2026-10-28", bis: "2026-10-28" },
      { ...URLAUB, maId: "jemand-anders", name: "Jemand Anders", von: "2026-10-27", bis: "2026-10-27" },
    ] });
    expect(tage).toEqual({ "2026-10-29": "Feiertag", "2026-10-30": "Krank" });
    const gs = stundenkontoGutschrift(SD, MA, t.konto, tage, t.zeitraum.kontoBis, 40);
    expect(gs.tage.map((x) => x.tag)).toEqual(["2026-10-30"]);   // am 29. hat Rio gearbeitet
  });

  it("die Regel „geleistete Wochen“ bleibt : eine ganze Urlaubswoche ist neutral", () => {
    const leer = stundenkontoGutschrift(SD, MA, [], abwesenheitsTage({ ma: MA, antraege: [{ ...URLAUB, von: "2026-10-19", bis: "2026-10-23" }] }), t.zeitraum.kontoBis, 40);
    expect(leer.minuten).toBe(0);
  });

  it("nur vor dem Konto-Schnitt (laufende Woche nicht)", () => {
    const gs = stundenkontoGutschrift(SD, MA, t.konto, { "2026-10-30": "Urlaub" }, new Date(2026, 9, 30), 40);
    expect(gs.minuten).toBe(0);
  });

  it("der Schirm rechnet die Gutschrift in den Saldo und sagt es", () => {
    expect(APP).toContain("const gs=stundenkontoGutschrift(sd,ma,teil.konto,abwesenheitsTage({ma,antraege:antraegeU,");
    expect(APP).toContain("const soll=sk.sollMin;const saldo=kontoNet+gs.minuten-soll;");
    expect(APP).toContain("gutschrift:gs.minuten");   // d-1 : affiché par MaStundenV5
    expect(V5).toContain('data-testid="stundenkonto-gutschrift"');
  });
});

describe("03-K2 · „Noch unsicher“ steht in der Zeile", () => {
  const E = { id: "02.11-08.11.26_0_1_0", name: RIO, wirk: { zaehlt: true } };
  const html = (status) => renderToStaticMarkup(<SchichtBestaetigung e={E} status={status} onAntwort={() => {}} busy={false} />);
  it("offen : Bestätigen, Ablehnen UND Noch unsicher, ohne das Ablehnen-Formular zu öffnen", () => {
    const h = html(null);
    expect(h).toContain('data-testid="bst-unsicher-zeile"');
    expect(h).toContain("Noch unsicher");
    expect(h).not.toContain("Grund (Pflicht)");
  });
  it("schon „pendeln“ : der Knopf fällt weg ; gesperrt : ebenso", () => {
    expect(html({ st: "pendeln" })).not.toContain('data-testid="bst-unsicher-zeile"');
    expect(html({ st: "offen", sperre: "plan" })).not.toContain('data-testid="bst-unsicher-zeile"');
  });
});

describe("03-K3 · die Tageszeile führt in den Plan", () => {
  it("MaStunden bekommt die Tür und jede Tageszeile trägt ihr Ziel", () => {
    expect(APP).toContain("<MaStunden data={data} name={name} befund={befund} onZuSchicht={zuSchichtImPlan} onZuUrlaub={zuUrlaubImAntrag}/>");
    expect(APP).toContain('const zuSchichtImPlan=(z)=>{if(!z)return;setTab("plan");if(data.weeks[z.wi])setWi(z.wi);setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});};');
    // d-1 (07.11.2026) : la ligne ouvre la feuille du jour, dont les boutons mènent au Plan.
    expect(APP).toContain("onZuSchicht={onZuSchicht}");
    expect(V5).toContain("ziel: { wi: e.wi, block: e.block, tag: e.tag }");
    expect(V5).toContain('data-testid="ma-stunden-tag-zeile"');
    expect(V5).toContain("const oeffnen = onZuSchicht ? () => { onClose(); onZuSchicht(r.ziel); } : null;");
  });
});
