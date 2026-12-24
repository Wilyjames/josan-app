// ============================================================
//  Z2, 24.12.2026 (COORD) — die Geldsätze des Zwillings (geldZwilling.js) öffnen, woraus sie bestehen : gleicher Klick, gleiche Liste und
//  gleicher Schalter wie die Statistik (statistik/zahlTeile1224.js, components/ZahlAuf.jsx). REIN ; nichts wird neu entschieden.
//  `k` : die Zeile des Befunds (ihre Baustelle) oder « kachel:0 » ; `s` : « was » (der gemessene Betrag), « grund » (die Prognose), oder eine Spalte
//  der Rentabilität : dann antwortet zahlTeile, wie in der Tabelle darunter.
//  Lohn : nie allein. « Kosten bis heute » steht je Tag, ohne Spalten ; die Spalten zeigt die Rentabilität nach ihren eigenen Rechten.
// ============================================================
import { clean } from "../../../lib/format.js"; import { zahlTeile, positionZiel } from "../../statistik/zahlTeile1224.js"; import { kostenPositionLabel } from "../../statistik/logic.js";
import { einsatzTage, kostenBis } from "./geldZwilling.js";

const LOHN = /lohn|gehalt|paie/i, zahl = (x) => (Number.isFinite(+x) ? +x : 0), rund = (x) => Math.round(zahl(x) * 100) / 100, iso = (x) => String(x || "").slice(0, 10);
const gross = (a, b) => Math.abs(b.betrag) - Math.abs(a.betrag), neu = (a, b) => String(b.tag || "").localeCompare(String(a.tag || ""));
const liste = (titel, teile, sorte = gross) => ({ titel, wert: rund(teile.reduce((a, t) => a + rund(t.betrag), 0)), teile: teile.filter((t) => rund(t.betrag)).map((t) => ({ ...t, betrag: rund(t.betrag) })).sort(sorte) });
const anzahl = (m, b) => (m.get(b) ? m.get(b).size : 0);

/** Die Prognose einer Baustelle : je Einsatztag gemessen, mal die geplanten Tage. */
const prognose = (b, erloes, kosten, mt, pt) => ({ titel: [b, "Prognose 8 Wochen"], wert: rund((erloes - kosten) / mt * pt), teile: [...(erloes ? [{ wort: `Erlös: ${pt} geplante Tage`, betrag: rund(erloes / mt * pt) }] : []), { wort: `Kosten: ${pt} geplante Tage`, betrag: -rund(kosten / mt * pt) }] });

function wirtschaft(d, q) {
  const ende = d.bis && d.bis < d.heute ? d.bis : d.heute, { mess, plan } = einsatzTage(d.einsaetze, { von: d.von, bis: ende, heute: d.heute });
  const je = new Map((d.zeilen || []).filter((z) => z && z.baustelle && z.baustelle !== "—").map((z) => { const b = z.baustelle, mt = anzahl(mess, b), erloes = zahl(z.erloes), kosten = kostenBis(z, ende); return [b, { z, b, mt, pt: anzahl(plan, b), erloes, kosten, prog: mt && erloes > 0 }]; }));
  const jeTag = (x) => !!q.jePerson || !zahl(x.z.lohn);   // ein Tag mit einer Person wäre ihr Lohn : ohne dieses Recht bleibt es bei der Summe
  const progWert = (x) => (x.erloes - x.kosten) / x.mt * x.pt, voll = [...je.values()].filter((x) => !x.z.lohnkostenFehlen);
  const kachel = { "kachel:0": () => liste([null, "Gewinn bis heute"], voll.filter((x) => x.erloes > 0).map((x) => ({ wort: x.b, name: true, betrag: x.erloes - x.kosten, sprung: { k: x.b, s: "was" } }))),
    "kachel:1": () => liste([null, "Prognose 8 Wochen"], voll.filter((x) => x.prog).map((x) => ({ wort: x.b, name: true, betrag: progWert(x), sprung: { k: x.b, s: "grund" } }))),
    "kachel:2": () => liste([null, "Prognose im Minus"], voll.filter((x) => x.prog && x.pt > 0 && progWert(x) < 0).map((x) => ({ wort: x.b, name: true, betrag: progWert(x), sprung: { k: x.b, s: "grund" } }))) };
  return (k, s) => {
    if (kachel[k]) return kachel[k](); const x = je.get(k); if (!x) return null;
    if (s === "was") return { titel: [x.b, x.erloes > 0 ? "Gewinn bis heute" : "Kosten bis heute"], wert: rund(x.erloes > 0 ? x.erloes - x.kosten : x.kosten), teile: [...(x.erloes > 0 ? [{ wort: "Erlös", betrag: x.erloes, sprung: { k, s: "erloes" } }] : []), { wort: "Kosten bis heute", betrag: x.erloes > 0 ? -x.kosten : x.kosten, sprung: jeTag(x) ? { k, s: "kostenBis" } : null }] };
    if (s === "kostenBis") return !jeTag(x) ? null : liste([x.b, "Kosten bis heute"], Object.entries(x.z.kostenJeTag || {}).filter(([t]) => !t || t <= ende).map(([t, b]) => ({ wort: t ? "" : "Ohne Tag", tag: t || null, betrag: b })), neu);
    if (s === "grund") return x.prog && x.pt ? prognose(x.b, x.erloes, x.kosten, x.mt, x.pt) : null;
    return zahlTeile({ ...q, k, s });
  };
}

function defizite(d, q) {
  const alle = (d.zeilen || []).filter((z) => z && z.baustelle && z.baustelle !== "—"), minus = alle.filter((z) => z.defizit && !z.lohnkostenFehlen), ohne = alle.filter((z) => z.erloesFehlt), name = (k) => String(k).replace(/^[el]\|/, "");
  const je = (l, s) => l.map((z) => ({ wort: z.baustelle, name: true, betrag: z[s], sprung: { k: z.baustelle, s } }));
  return (k, s) => {
    if (k === "kachel:0" || k === "kachel:1") return liste([null, "Verlust gesamt"], je(minus, "gewinn"));
    if (k === "kachel:2") return liste([null, "Kosten ohne Erlös"], je(ohne, "kosten"));
    return zahlTeile({ ...q, k: name(k), s: s !== "was" ? s : String(k).startsWith("e|") ? "kosten" : "gewinn" });
  };
}

function kosten(d) {
  const { mess, plan } = einsatzTage(d.einsaetze, { von: d.von, bis: d.heute, heute: d.heute }), je = new Map();
  for (const p of d.posten || []) { const b = clean(p && p.baustelle), t = iso(p && p.datum); if (!b || !t || t > d.heute || (d.von && t < d.von)) continue; je.set(b, [...(je.get(b) || []), p]); }
  const summe = (b) => (je.get(b) || []).reduce((a, p) => a + zahl(p.betrag), 0), prog = (b) => (anzahl(mess, b) && summe(b) > 0 ? summe(b) / anzahl(mess, b) * anzahl(plan, b) : 0), orte = [...je.keys()];
  return (k, s) => {
    if (k === "kachel:0") return liste([null, "Gemessen"], orte.map((b) => ({ wort: b, name: true, betrag: summe(b), sprung: { k: b, s: "was" } })));
    if (k === "kachel:1") return liste([null, "Prognose 8 Wochen"], orte.map((b) => ({ wort: b, name: true, betrag: prog(b), sprung: { k: b, s: "grund" } })));
    if (!je.has(k)) return null;
    if (s === "was") return liste([k, "Gemessen"], je.get(k).map((p) => ({ wort: p.label || "", name: !!p.label, tag: iso(p.datum), neben: p.neben || "", betrag: p.betrag, ziel: p.kp ? positionZiel(p.kp, d.darf) : null })), neu);
    if (s !== "grund" || !prog(k)) return null; const n = anzahl(plan, k);
    return { titel: [k, "Prognose 8 Wochen"], satz: { art: "geteilt", ganz: summe(k), zahl: anzahl(mess, k), wort: "Einsatztage" }, wert: rund(prog(k)), teile: [{ wort: `Kosten: ${n} geplante Tage`, betrag: rund(prog(k)), sprung: { k, s: "was" } }] };
  };
}

function zuordnung(d) {
  const offen = (d.liste || []).filter((kp) => kp && kp.status === "vorschlag" && !kp.nichtUmlegen && !LOHN.test(String(kp.kategorie || "")) && kp.satzModus !== "satz");
  const teil = (kp) => ({ wort: kostenPositionLabel(kp), name: true, tag: iso(kp.datum) || null, neben: clean(kp.zielBaustelle), betrag: kp.betrag, ziel: positionZiel(kp, d.darf) });
  return (k) => {
    if (k === "kachel:0" || k === "kachel:2") return liste([null, "Festbeträge offen"], offen.map(teil));
    if (k === "kachel:1") return liste([null, "Ohne Baustelle"], offen.filter((kp) => kp.vorschlag && kp.vorschlag.offen).map(teil));
    const kp = offen.find((x) => x.id === k); return kp ? liste([kostenPositionLabel(kp), "Betrag"], [teil(kp)]) : null;
  };
}

const ARTEN = Object.freeze({ rentab: wirtschaft, defizit: defizite, statkosten: kosten, kosten, statzuord: zuordnung });
/** → (auf, darf) => Teile oder null. `daten` : genau die des Befunds ; `q` : was zahlTeile braucht (res, geld, weeks, alleKosten, periode, anker, jePerson …). */
export function geldTeile(view, daten, q = {}) {
  const f = ARTEN[view]; if (!f || !daten) return () => null;
  return (auf, darf = () => true) => { try { return (auf && f({ ...daten, darf }, { ...q, darf })(String(auf.k), auf.s)) || null; } catch { return null; } };
}
