// JOSAN · Zwanzig weitere Fragen für die STATISTIK (S1-FRAGEN, 24.12.2026). Kosten : die Rechnung des Kosten-Inventars (wirtschaft.js#monatKosten) ; Umsatz : das Bild der Finanzen ; Besetzung und Ausfälle : der Wochenplan. Nie ein Satz je Stunde. PUR.
import { satz, zahlWort, zeitraum, wochenIn, schichtenIn, inZeit, istOrt, tagWort, monatWort, txt, euro, zahl, nichtGelesen, offenePostenMit, spitze } from "../werkzeug.js";
import { KAT_LABEL } from "../../../../../modules/statistik/kostenKategorien.js";
import { allEinsaetze } from "../../../../woche.js";
import { istStorniert } from "../../../../istStorniert.js";
import { statusWirkung } from "../../../../lohn.js";
import { karten, monatKosten, verborgen, summe, OHNE_LOHN } from "./wirtschaft.js";

const KOSTEN = { view: "statkosten" }, RENTAB = { view: "rentab" }, PLAN = { view: "plan" };
const runden = (n) => Math.round(n * 100) / 100;
const monatPlus = (mk, n) => { const d = new Date(Date.UTC(+mk.slice(0, 4), +mk.slice(5, 7) - 1 + n, 15)); return d.toISOString().slice(0, 7); };
const ART = [[/kraftstoff|sprit|tank|diesel|benzin/i, "kraftstoff"], [/material/i, "material"], [/unterk|hotel|wohnung/i, "unterkunft"]];

export const MEHR_STATISTIK = {
  "wi-f12": {
    titel: "Kosten Monat für Monat", quelle: "Statistik (Kosten-Inventar): alle Kostenpositionen der Abteilungen", ansicht: "statkosten", braucht: ["wirtschaftKosten"], gern: ["plan"],
    leser(x) {
      const t = txt(x.f.text), art = (ART.find(([re]) => re.test(t)) || [])[1], was = art ? KAT_LABEL[art] : "Kosten", dieser = x.heute.slice(0, 7), eins = allEinsaetze({ weeks: x.weeks });
      const M = [-5, -4, -3, -2, -1, 0].map((n) => monatPlus(dieser, n)).map((mk) => { const m = monatKosten(x, mk, eins); return { mk, n: art ? m.get(art) || 0 : summe(m) }; }), da = M.filter((m) => m.n > 0), voll = da.filter((m) => m.mk < dieser);
      const zeilen = M.map((m) => ({ text: `${monatWort(m.mk)}: ${m.n ? euro(m.n) : "nichts erfasst"}${m.mk === dieser ? " bisher" : ""}`, ziel: KOSTEN }));
      if (!da.length) return satz(`In den letzten sechs Monaten ist nichts für ${art ? was : "Kosten"} erfasst.`, [], { ziel: KOSTEN, grenze: OHNE_LOHN });
      if (/^monat\b/.test(t)) { const s = [...voll].sort((a, b) => a.n - b.n); return satz(`${s.length > 1 && s[0].n === s[s.length - 1].n ? `Alle ${s.length} fertigen Monate mit Kosten haben gleich viel, je ${euro(s[0].n)}.` : s.length === 1 ? `Nur ein fertiger Monat hat Kosten: ${monatWort(s[0].mk)} mit ${euro(s[0].n)}.` : s.length ? `Am wenigsten Kosten hatte ${monatWort(s[0].mk)} mit ${euro(s[0].n)}, am meisten ${monatWort(s[s.length - 1].mk)} mit ${euro(s[s.length - 1].n)}.` : "Es gibt noch keinen fertigen Monat mit Kosten."}`, zeilen, { ziel: KOSTEN, grenze: `Welcher Monat am meisten gebracht hat, kann ich nicht sagen: Umsatz je Monat rechne ich nicht. ${OHNE_LOHN}` }); }
      const [vor, jetzt] = voll.slice(-2), d = jetzt ? runden(jetzt.n - vor.n) : 0;
      return satz(jetzt ? `${was}: ${monatWort(jetzt.mk)} ${euro(jetzt.n)}, ${d ? `${euro(Math.abs(d))} ${d > 0 ? "mehr" : "weniger"} als` : "gleich viel wie"} im ${monatWort(vor.mk)}.` : `${was}: Für einen Vergleich fehlt ein zweiter fertiger Monat.`, zeilen, { ziel: KOSTEN, grenze: `${art ? "" : `${OHNE_LOHN} `}${monatWort(dieser)} ist noch nicht vorbei.` });
    },
  },
  "wi-f13": {
    titel: "Umsatz je Kunde", quelle: "Statistik (Rentabilität): Erlös je Baustelle, Rechnungsausgang", ansicht: "rentab", braucht: ["wirtschaftBild"], gern: ["plan"],
    leser(x) {
      const zu = verborgen(x, "Umsatz je Kunde"); if (zu) return zu; if ((x.q.wirtschaftBild.gesamt || {}).erloes == null) return nichtGelesen("Umsatz je Kunde", "Der Rechnungsausgang konnte gerade nicht gelesen werden. Das ist keine Null.", RENTAB);
      const je = new Map(); for (const k of karten(x).alle) if (k.erloes && k.erloes.betrag > 0) { const n = txt(k.kunde) || "Ohne Kunde"; je.set(n, runden((je.get(n) || 0) + k.erloes.betrag)); }
      const l = [...je].filter(([n]) => n !== "Ohne Kunde").sort((a, b) => (x.f.wenig ? a[1] - b[1] : b[1] - a[1]) || a[0].localeCompare(b[0])), jahre = x.q.wirtschaftBild.jahre.join(", "), rest = je.get("Ohne Kunde");
      if (!l.length) return satz("Noch kein Kunde hat Umsatz.", [], { ziel: RENTAB }); const vorn = spitze(l, (e) => e[1], (e) => e[0]);
      return satz(`${x.f.wenig ? "Am wenigsten" : "Am meisten"} Umsatz ${vorn.n > 1 ? "machen" : "macht"} ${vorn.wort} mit ${vorn.n > 1 ? "je " : ""}${euro(l[0][1])}${jahre ? `, ${jahre} zusammen` : ""}.`, l.map(([n, b]) => ({ text: `${n}: ${euro(b)}`, ziel: RENTAB })), { ziel: RENTAB, max: 20, grenze: `Wie schnell ein Kunde zahlt, steht im Rechnungsausgang.${rest ? ` ${euro(rest)} haben keinen Kunden.` : ""}` });
    },
  },
  "plan-f26": {   // besetzt gegen offen : dieselben offenen Posten wie plan-f6
    titel: "Wie viel ist besetzt", quelle: "Wochenplan (Personen und offene Posten)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f), W = wochenIn(x, z), wo = x.f.baustelle ? ` für ${x.f.baustelle}` : ""; if (!W.length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      const da = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)), offen = W.flatMap((w) => offenePostenMit(w)).filter((p) => inZeit(p.iso, z) && istOrt(x, p.baustelle)), n = offen.reduce((s, p) => s + p.offen.reduce((k, o) => k + o.anzahl, 0), 0), alle = da.length + n;
      if (!alle) return satz(`${z.wort}${wo}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      const p = da.length / alle * 100;   // « 100 Prozent » nur, wenn wirklich nichts offen ist
      return satz(`${z.wort}${wo}: ${n ? zahl(Math.min(p, 99.9), p > 99 || !Number.isInteger(p) ? 1 : 0) : "100"} Prozent sind besetzt, ${da.length} von ${zahlWort(alle, "Posten", "Posten")}.`, offen.map((o) => ({ text: `${tagWort(o.iso)}, ${o.baustelle || "ohne Baustelle"}: ${o.ohneFunktion ? "niemand eingeteilt, Funktion fehlt" : `${o.offen.reduce((k, y) => k + y.anzahl, 0)} ohne Person`}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: "Ein Posten ist eine Person an einem Tag." });
    },
  },
  "plan-f27": {
    titel: "Ausfälle und Stornierungen", quelle: "Wochenplan (Status der Schicht)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f, "monat"), wo = x.f.baustelle ? ` für ${x.f.baustelle}` : ""; if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es ${z.bis < x.heute ? "" : "noch "}keinen Wochenplan.`, [], { ziel: PLAN });
      const l = schichtenIn(x, z, { alle: true }).filter((e) => istOrt(x, e.baustelle)), st = l.filter((e) => istStorniert(e.status)), au = l.filter((e) => /^Ausfall/.test(statusWirkung(e.status).label)), je = new Map();
      for (const e of [...au, ...st]) { const k = `${e.iso}|${txt(e.baustelle)}|${istStorniert(e.status) ? "storniert" : statusWirkung(e.status).label.replace("Ausfall · ", "Ausfall, ")}`; je.set(k, (je.get(k) || 0) + 1); }
      if (!je.size) return satz(`${z.wort}${wo}: Keine Schicht ist ausgefallen oder storniert.`, [], { ziel: PLAN });
      return satz(`${z.wort}${wo}: ${zahlWort(au.length, "Schicht ist", "Schichten sind")} ausgefallen, ${st.length} storniert.`, [...je].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => { const [iso, ort, was] = k.split("|"); return { text: `${tagWort(iso)}, ${ort}: ${was}${n > 1 ? `, ${n} Personen` : ""}`, ziel: PLAN }; }), { ziel: PLAN, max: 20, grenze: "Gezählt ist jede Schicht jeder Person." });
    },
  },
};
