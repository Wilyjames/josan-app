// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR DER GESTE · KRAFTSTOFF. PUR.
//  Freigeben, ablehnen, einen Beleg prüfen, Geld zurückfordern : findet die Fahrt noch statt, wer fährt mit, was steht danach auf dem Konto der Person. Die Regeln sind die des Hauses (kraftstoff/logic.js), hier wird nur gelesen.
//  An Lexoffice geht von hier nichts.
// ============================================================
import { belegBasis, belegDifferenz, betragDerAnfrage, betragVerborgen, gegenstandsloseAnfragen, kontoSchuld, schichtKoordinaten, verbuchteBelegDifferenz } from "../kraftstoff/logic.js";
import { fahrerHinweise } from "../kraftstoff/fahrerHinweise.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { anzeigeTag, berlinTag, dayDate } from "../../lib/dates.js";
import { euro } from "../../lib/format.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), klein = (v) => txt(v).toLowerCase(), rund = (n) => Math.round(n * 100) / 100;
export const geldAus = (v) => { const s = txt(v); return /^\d+(?:[.,]\d+)?$/u.test(s) ? Number(s.replace(",", ".")) : null; };
/** Die Fahrt hinter der Anfrage : { da, tag, ort, mit } ; null : nicht im geladenen Plan, dann sagt niemand etwas darüber. */
function fahrt(a, weeks) {
  const k = a.schichtId ? schichtKoordinaten(a.schichtId) : null, w = k && L(weeks).find((x) => x.tag === k.tag); if (!w) return null;
  const weg = gegenstandsloseAnfragen({ anfragen: [{ ...a, status: "eingereicht" }], weeks })[0], b = (w.blocks || [])[k.bi], roh = dayDate(w.monday, k.d), tag = roh ? berlinTag(roh) : "", ort = txt(((b || {}).titles || [])[k.d]);
  const mit = weekEinsaetze(w).filter((p) => p.block === k.bi && p.tag === k.d && txt(p.name) && klein(p.name) !== klein(a.name)).length; return { da: !weg, grund: !weg ? "" : weg.grund === "nicht_erschienen" && (!tag || tag >= berlinTag(new Date())) ? "nicht mehr im Plan eingeteilt" : txt(weg.grundLabel), tag, ort, mit };
}
const wann = (f) => [f.tag ? `am ${anzeigeTag(f.tag)}` : "", f.ort ? `nach ${f.ort}` : ""].filter(Boolean).join(" "), ruhig = (satz) => ({ art: "ruhig", satz, schritte: [] });
const folgen = (zahl, was, satz, mehr = {}) => ({ art: "folgen", zahl, was, loesung: { da: false, satz }, satz: "", teile: [], dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte: [], knopf: "", ...mehr });
/** Ein Knopf, der etwas ANDERES tut als die Geste : die Frage geht zu, die Lösung läuft. */
const statt = (knopf, satz, schritte) => ({ loesung: { da: true, satz }, schritte, knopf, statt: true });
const ding = (a) => ({ id: `anfrage:${a.id}`, name: `Tankgeld ${txt(a.name)}` });
const konto = (W, a) => (betragVerborgen(L(W.tank.bewegungen).filter((b) => b.maId === a.maId)) ? null : kontoSchuld(W.tank.bewegungen, a.maId));

const GESTEN = {
  kf_frei: (d, W) => {
    const { a } = d, b = geldAus(d.betrag); if (!(b > 0)) return null; const f = fahrt(a, W.weeks), name = txt(a.name) || "Die Person";
    if (f && !f.da) return folgen(euro(b), `gehen an ${name}, aber die Fahrt ${wann(f)} findet nicht statt`, "", { ...statt("Stattdessen ablehnen", `Besser ablehnen: ${f.grund}.`, [{ ursache: "ja", loesung: "ja-tankgeld-ablehnen", dinge: [ding(a)], eingabe: `Die Fahrt findet nicht statt: ${f.grund}` }]), teile: [{ key: "zurueck", label: "Sonst", text: `Nach der Freigabe muss das Geld zurückgefordert werden.` }] });
    const fehlt = L(W.tank.anfragen).filter((x) => x.maId === a.maId && x.id !== a.id && x.status === "angenommen" && !x.belegVerlust && (!x.beleg || x.beleg.status === "fehlt")).length;
    return ruhig([`${name} bekommt ${euro(b)}${f && f.da ? ` für die Fahrt ${wann(f)}` : ""} und schickt danach den Tankbeleg.`, fehlt ? `${fehlt === 1 ? "Ein Beleg fehlt" : `${fehlt} Belege fehlen`} schon von früher.` : ""].filter(Boolean).join(" "));
  },
  kf_nein: (d, W) => {
    const { a } = d, f = fahrt(a, W.weeks), name = txt(a.name) || "Die Person", b = a.betragVorschlag != null ? +a.betragVorschlag : betragDerAnfrage(a); if (!f) return ruhig(`${name} trägt das Tanken dann selbst${b > 0 ? `, vorgeschlagen waren ${euro(b)}` : ""}. Dein Grund geht als Nachricht hin.`);
    if (!f.da) return ruhig(`Die Fahrt findet nicht statt (${f.grund}). Ablehnen passt.`); if (f.tag && f.tag < W.heute) return ruhig(`Die Fahrt ${wann(f)} ist schon gefahren. ${name} trägt das Tanken dann selbst.`);
    const nicht = W.fuhr ? fahrerHinweise(a, { fuehrerscheine: W.fuhr.fuehrerscheine || null, zuordnungen: W.fuhr.zuordnungen, fahrzeuge: W.fuhr.fahrzeuge }, W.jetzt)[0] : null;   // die Tür gibt damit nur mit Begründung frei : dann kein Knopf, der Grund steht da
    return folgen(name, `fährt ${wann(f)}${f.mit ? ` und ${f.mit === 1 ? "eine Person ist" : `${f.mit} Personen sind`} dort mit eingeteilt` : ""}, danach ohne Tankgeld`, nicht ? `Freigeben geht nur mit Begründung: ${nicht.text}.` : "Die Fahrt steht weiter im Wochenplan.", b > 0 && !nicht ? { ...statt("Stattdessen freigeben", `Die Fahrt steht im Wochenplan. Vorgeschlagen sind ${euro(b)}.`, [{ ursache: "ja", loesung: "ja-tankgeld-freigeben", dinge: [ding(a)] }]), teile: [{ key: "fahrt", label: "Fahrt", text: `${name} ist ${wann(f)} eingeteilt. Daran ändert dein Nein nichts.` }] } : {});
  },
  kf_wieder: (d, W) => { const { a } = d, f = fahrt(a, W.weeks), name = txt(a.name) || "Die Person"; return ruhig(`${!f ? "" : !f.da ? `Die Fahrt findet nicht statt (${f.grund}). ` : f.tag && f.tag < W.heute ? `Die Fahrt ${wann(f)} ist schon gefahren. ` : `Die Fahrt ${wann(f)} steht im Wochenplan. `}Die Anfrage von ${name} wartet danach wieder auf deine Entscheidung.`); },
  kf_korrigieren: (d) => { const { a } = d, b = geldAus(d.betrag), alt = +(a.betragFreigegeben ?? betragDerAnfrage(a)); if (b == null || !Number.isFinite(alt)) return null; const x = rund(b - alt), name = txt(a.name) || "Die Person"; return ruhig(x === 0 ? "Der Betrag bleibt gleich." : `${name} bekommt ${euro(Math.abs(x))} ${x > 0 ? "mehr" : "weniger"}. Der Tankbeleg wird danach mit ${euro(b)} verglichen.`); },
  kf_beleg_ja: (d, W) => {
    const { a } = d, be = a.beleg || {}, b = geldAus(d.betrag); if (b == null) return null; const basis = belegBasis(be), x = belegDifferenz(b, basis), name = txt(a.name) || "Die Person", neu = rund(Math.min(x, 0) - verbuchteBelegDifferenz(be)), s = konto(W, a);
    if (x >= 0) return ruhig(`Die Anfrage ist damit abgeschlossen.${x > 0 ? ` Der Beleg liegt ${euro(x)} über der Freigabe, das zahlt die App nicht nach.` : " Beleg und Freigabe passen genau."}${neu > 0 ? ` ${name} bekommt ${euro(neu)} auf dem Konto zurück.` : ""}`);
    return folgen(euro(-x), `fehlen zum freigegebenen Betrag von ${euro(basis)}`, "", { ...statt("Zuerst nach dem Rest fragen", `Vielleicht fehlt nur ein zweiter Beleg.`, [{ ursache: "pruefen", loesung: "pruefen-beleg-fragen", dinge: [{ ...ding(a), grund: "Beleg prüfen" }], eingabe: `Dein Tankbeleg zeigt ${euro(b)}, freigegeben waren ${euro(basis)}. Hast du für die ${euro(-x)} noch einen Beleg?` }]), teile: [{ key: "konto", label: name, text: s == null ? `Die ${euro(-x)} stehen als offen auf dem Kraftstoff-Konto.` : `Schuldet auf dem Kraftstoff-Konto danach ${euro(Math.max(0, rund(s - neu)))}.` }] });
  },
  kf_beleg_nein: (d) => { const { a } = d, v = verbuchteBelegDifferenz(a.beleg), name = txt(a.name) || "Die Person"; return ruhig(`${name} bekommt Bescheid und lädt einen neuen Beleg hoch. Bis dahin fehlt der Nachweis über ${euro(belegBasis(a.beleg))}.${v < 0 ? ` Die gebuchten ${euro(-v)} gehen zurück auf das Konto.` : ""}`); },
  kf_beleg_teil: (d) => { const { a } = d, b = geldAus(d.betrag); if (b == null) return null; const r = rund(belegBasis(a.beleg) - b), name = txt(a.name) || "Die Person"; return ruhig(r > 0 ? `${name} bekommt Bescheid und reicht einen Beleg über ${euro(r)} nach. Bis dahin bleiben sie offen.` : "Der angenommene Betrag deckt die Freigabe ganz. Es bleibt nichts offen."); },
  kf_verloren: (d) => ruhig(`${txt(d.a.name) || "Die Person"} bekommt keine Erinnerung mehr. Es entsteht keine Schuld, der Nachweis über ${euro(+(d.a.betragFreigegeben ?? betragDerAnfrage(d.a)) || 0)} fehlt auf Dauer.`),
  kf_rueck: (d, W) => { const s = konto(W, d.a), b = geldAus(d.betrag); return b == null ? null : ruhig(`„Zurückgezahlt“ schließt den Fall. „Mit Lohn aufgerechnet“ zieht ${euro(b)} vom Lohn ab.${s == null ? "" : ` „Nicht zurückgezahlt“ bucht sie als Schuld aufs Konto, dort stehen dann ${euro(rund(s + b))}.`}`); },
  kf_zuordnung: (d) => { const b = +d.betrag; return b > 0 && txt(d.baustelle) ? ruhig(`${txt(d.baustelle)} trägt danach ${euro(rund((+d.schon || 0) + b))} Kraftstoff${+d.schon > 0 ? ` statt ${euro(+d.schon)}` : ""}.${d.pauschal ? " Der Beleg zählt nicht mehr zu den pauschalen Kosten." : ""}`) : null; },
  kf_zurueck: (d, W) => { const s = konto(W, d.a), b = geldAus(d.betrag), name = txt(d.a.name) || "Die Person"; return b == null ? null : ruhig(`${name} bekommt eine Nachricht und soll ${euro(b)} zurückzahlen.${s > 0 ? ` Auf dem Kraftstoff-Konto stehen schon ${euro(s)} offen.` : ""}`); },
  kf_fehlt: (d, W) => { const s = konto(W, d.a), b = geldAus(d.betrag); return s == null || b == null ? null : ruhig(`${txt(d.a.name) || "Die Person"} schuldet auf dem Kraftstoff-Konto danach ${euro(rund(s + b))} statt ${euro(s)}.`); },
};
export const TANK_GESTEN = Object.freeze(Object.keys(GESTEN));
/** @param W { weeks, tank: { anfragen, bewegungen }, heute } */
export const tankFolge = (was, d, W) => (GESTEN[was] && (d.a || was === "kf_zuordnung") && W.tank ? GESTEN[was](d, W) : null);
