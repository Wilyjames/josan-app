// S5, 25.12.2026 (dritte Prüfung, 149 Fragen) — FRAGEN, DIE EIN LESER SCHON FAST KONNTE : der längste offene Nachweis, der Anteil zu spät, wie oft zurückgegeben, welche Baustelle fertig ist,
// die Bemerkung, wie lange ein Mangel offen war, wer ihn geschlossen hat, zwei Häuser im Vergleich. Das erste Wort der Frage (⇢ln-f1 laengste …, klartextMehr1225.js) wählt die Rechnung ; ohne dieses Wort antwortet der Leser von gestern. PUR.
import { satz, zahlWort, zeitraum, wochenIn, inZeit, datum, tagWort, tagVon, txt, zahl, euro, istOrt } from "../werkzeug.js";
import { gleicherName } from "../../../../format.js"; import { nkSichtbarFuer, nkSichtbareMassnahmen } from "../../../../audit/nichtkonformitaeten.js"; import { tage } from "./ln.js"; import { ungelesen } from "./qualitaet.js"; import { TEAM_NEU } from "./team1225.js"; import { LN_FEHLT } from "./lnFehlt1226.js";

const LNZ = { view: "ln" }, ABW = { view: "abweichungen" }, UK = { view: "unterkunft" }, GELADEN = "Gezählt ist der geladene Plan, je Tag.";
const wort = (x) => txt(x.f.text).toLowerCase().split(/\s+/u)[0], abstand = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 864e5)), rund = (n) => zahl(n, Number.isInteger(n) ? 0 : 1);
const lnIn = (x, sonst) => { const z = x.f.zeit.genannt || sonst ? zeitraum(x.f, sonst || "monat") : null; return { z, l: z ? tage(x, wochenIn(x, z)).filter((e) => inZeit(e.iso, z)) : tage(x, x.weeks) }; };
const jeEinmal = (l) => [...new Map(l.filter((e) => e.rec).map((e) => [e.gedecktVon || e.key, e])).values()];
const register = (x) => (Array.isArray(x.welt.abweichungen) ? nkSichtbarFuer(x.welt.abweichungen, { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }) : null);
const ortVon = (n) => txt(n.ziel && n.ziel.bezeichnung), imOrt = (x, n) => !x.f.baustelle || istOrt(x, ortVon(n)), ORT = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : "");

const NEU = [
  ["ln-f1", { laengste(x) {
    const l = tage(x, x.weeks).filter((e) => e.lnStand === "fehlt").sort((a, b) => a.iso.localeCompare(b.iso)); if (!l.length) return satz("Es ist kein Leistungsnachweis überfällig.", [], { ziel: LNZ }); const e = l[0], n = abstand(e.iso, x.heute);
    return satz(`Am längsten offen ist ${e.title}, ${tagWort(e.iso)}: seit ${zahlWort(n, "Tag", "Tagen")}${e.sakra ? `, zuständig ist ${e.sakra}` : ""}.`, l.slice(1).map((y) => ({ text: `${y.title}, ${tagWort(y.iso)}: seit ${zahlWort(abstand(y.iso, x.heute), "Tag", "Tagen")}${y.sakra ? `, ${y.sakra}` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 10, grenze: GELADEN });
  } }],
  ["ln-f10", { zuspaet(x) {
    const { z, l } = lnIn(x, "monat"), da = jeEinmal(l).filter((e) => tagVon(e.rec.ts)), spaet = da.filter((e) => abstand(e.iso, tagVon(e.rec.ts)) > 1).sort((a, b) => abstand(b.iso, tagVon(b.rec.ts)) - abstand(a.iso, tagVon(a.rec.ts))), fehlt = l.filter((e) => e.lnStand === "fehlt").length;
    if (!da.length) return satz(`${z.wort}: Zu keinem Leistungsnachweis ist der Tag des Eingangs bekannt.`, [], { ziel: LNZ });
    return satz(`${z.wort}: ${rund(Math.round(spaet.length / da.length * 1000) / 10)} % kamen zu spät, ${spaet.length} von ${zahlWort(da.length, "Leistungsnachweis", "Leistungsnachweisen")}.`, spaet.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}: ${abstand(e.iso, tagVon(e.rec.ts))} Tage nach der Schicht${e.sakra ? `, ${e.sakra}` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 15, grenze: `Zu spät heißt hier: später als am Tag nach der Schicht.${fehlt ? ` ${zahlWort(fehlt, "Nachweis fehlt", "Nachweise fehlen")} noch ganz und ${fehlt === 1 ? "zählt" : "zählen"} nicht mit.` : ""}` });
  }, wieoft(x) {
    const P = x.f.person, { z, l } = lnIn(x), s = l.filter((e) => !e.gedecktVon && (!P || gleicherName(e.sakra, P)) && (e.anzahlAblehnungen > 0 || e.lnStatus === "abgelehnt")), n = s.reduce((k, e) => k + Math.max(1, e.anzahlAblehnungen), 0), wo = z ? z.wort : "Im geladenen Plan";
    return satz(`${wo}: ${P ? `${P} hat ${n ? `${n}-mal` : "keinen Leistungsnachweis"} ${n ? "einen Leistungsnachweis " : ""}zurückbekommen` : `${zahlWort(n, "Leistungsnachweis wurde", "Leistungsnachweise wurden")} zurückgegeben`}.`, s.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}: ${Math.max(1, e.anzahlAblehnungen)}-mal${e.motiv ? `, ${e.motiv}` : ""}${e.lnStatus === "abgelehnt" ? ", noch nicht ersetzt" : ""}`, ziel: LNZ })), { ziel: LNZ, max: 15, grenze: `${GELADEN}${P ? " Es zählt, wer im Plan für den Nachweis zuständig ist." : ""}` });
  } }],
  ["ln-f11", { komplett(x) {
    const { z, l } = lnIn(x, "monat"), je = new Map(); for (const e of l) { const a = je.get(e.title) || { n: 0, ok: 0, f: 0, p: 0 }; a.n += 1; if (e.lnStatus === "akzeptiert") a.ok += 1; else if (e.lnStand === "fehlt") a.f += 1; else a.p += 1; je.set(e.title, a); }
    const G = [...je], fertig = G.filter(([, a]) => a.ok === a.n); if (!G.length) return satz(`${z.wort}: Es ist kein Tag geplant, der einen Leistungsnachweis braucht.`, [], { ziel: LNZ });
    return satz(`${z.wort}: ${fertig.length ? `${fertig.length} von ${zahlWort(G.length, "Baustelle ist", "Baustellen sind")} fertig: ${fertig.slice(0, 5).map(([t]) => t).join(", ")}` : `Noch keine von ${zahlWort(G.length, "Baustelle", "Baustellen")} ist fertig`}.`, G.filter(([, a]) => a.ok < a.n).sort((a, b) => (a[1].n - a[1].ok) - (b[1].n - b[1].ok)).map(([t, a]) => ({ text: `${t}: ${a.ok} von ${a.n} angenommen${a.f ? `, ${a.f} ${a.f === 1 ? "fehlt" : "fehlen"}` : ""}${a.p ? `, ${a.p} noch zu prüfen oder noch nicht fällig` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 15, grenze: "Fertig heißt: Jeder Tag im Plan hat einen angenommenen Leistungsnachweis." });
  } }],
  ["ln-f4", {
    bemerkung(x) {
      const { z, l } = lnIn(x), s = jeEinmal(l).filter((e) => txt(e.note) || txt(e.motiv)), wo = [x.f.baustelle, z && z.wort].filter(Boolean).join(", ") || "Im geladenen Plan"; if (!s.length) return satz(`${wo}: Zu keinem Leistungsnachweis steht eine Bemerkung in der App.`, [], { ziel: LNZ, grenze: "Was von Hand auf dem Blatt steht, liest die App nicht. Öffne dafür die Datei." });
      const t = (e) => [txt(e.note), txt(e.motiv) ? `Grund der Ablehnung: ${txt(e.motiv)}` : ""].filter(Boolean).join(". "); return satz(s.length === 1 ? `${s[0].title}, ${tagWort(s[0].iso)}: „${t(s[0])}“` : `${wo}: ${s.length} Leistungsnachweise haben eine Bemerkung.`, s.length === 1 ? [] : s.map((e) => ({ text: `${e.title}, ${tagWort(e.iso)}: ${t(e)}`, ziel: LNZ })), { ziel: LNZ, max: 10, grenze: "Was von Hand auf dem Blatt steht, liest die App nicht." });
    },
  }],
  ["qm-f14", { dauer(x) {
    const R = register(x); if (!R) return ungelesen("Dauer bis zum Beheben"); const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = R.filter((n) => imOrt(x, n) && n.abschluss && tagVon(n.erfasstAm) && tagVon(n.abschluss.am) && (!z || inZeit(tagVon(n.abschluss.am), z))).map((n) => ({ n, d: abstand(tagVon(n.erfasstAm), tagVon(n.abschluss.am)) })).sort((a, b) => b.d - a.d), offen = R.filter((n) => imOrt(x, n) && !n.abschluss).length;
    if (!l.length) return satz(`Es ist noch keine Abweichung${ORT(x)} abgeschlossen. Eine Dauer gibt es erst danach.`, [], { ziel: ABW, ...(offen ? { grenze: `${zahlWort(offen, "Abweichung ist", "Abweichungen sind")} noch offen.` } : {}) }); const s = l.reduce((k, e) => k + e.d, 0) / l.length;
    return satz(`Im Schnitt ${rund(Math.round(s * 10) / 10)} ${s === 1 ? "Tag" : "Tage"} von der Erfassung bis zum Abschluss, bei ${zahlWort(l.length, "Abweichung", "Abweichungen")}.`, l.map(({ n, d }) => ({ text: `${txt(n.titel) || "Ohne Titel"}${ortVon(n) ? ` (${ortVon(n)})` : ""}: ${zahlWort(d, "Tag", "Tage")}`, ziel: ABW })), { ziel: ABW, max: 10, ...(offen ? { grenze: `${zahlWort(offen, "Abweichung ist", "Abweichungen sind")} noch offen und ${offen === 1 ? "zählt" : "zählen"} nicht mit.` } : {}) });
  } }],
  ["qm-f12", { geschlossen(x) {
    const R = register(x); if (!R) return ungelesen("Geschlossene Maßnahmen"); const l = R.filter((n) => imOrt(x, n)), zu = l.filter((n) => n.abschluss).sort((a, b) => txt(b.abschluss.am).localeCompare(txt(a.abschluss.am))), m = l.filter((n) => !n.abschluss).flatMap((n) => nkSichtbareMassnahmen(n).filter((y) => y.gemeldetAm).map((y) => ({ n, y })));
    const wer = (n) => `${txt(n.abschluss.von) || "ohne Namen"}${datum(tagVon(n.abschluss.am)) ? ` am ${datum(tagVon(n.abschluss.am))}` : ""}`, zeilen = [...zu.map((n) => ({ text: `${txt(n.titel)}: geschlossen von ${wer(n)}${txt(n.abschluss.text) ? `, „${txt(n.abschluss.text)}“` : ", ohne Vermerk"}`, ziel: ABW })), ...m.map(({ n, y }) => ({ text: `${txt(n.titel)}: Maßnahme erledigt gemeldet${txt(y.gemeldetVon) ? ` von ${txt(y.gemeldetVon)}` : ""}${datum(tagVon(y.gemeldetAm)) ? ` am ${datum(tagVon(y.gemeldetAm))}` : ""}, noch nicht geschlossen`, ziel: ABW }))];
    return satz(zu.length ? `„${txt(zu[0].titel)}“${ortVon(zu[0]) ? ` auf ${ortVon(zu[0])}` : ""} hat ${wer(zu[0])} geschlossen.` : `${x.f.baustelle ? `Auf ${x.f.baustelle}` : "Im Register"} ist noch keine Maßnahme geschlossen.`, zu.length === 1 && !m.length ? zeilen : zeilen, { ziel: ABW, max: 10, ...(!zu.length && l.length ? { grenze: `${zahlWort(l.length, "Abweichung ist", "Abweichungen sind")} dort offen.` } : {}) });
  } }],
];
/** Zwei Häuser im selben Satz : nur sie, das billigere zuerst. */
function vergleich(L, x) {
  const s = txt(x.f.roh || x.f.text).toLowerCase(), H = ((x.q.unterkunft || {}).liste || []).filter((u) => txt(u.name) && s.includes(txt(u.name).toLowerCase())); if (H.length < 2) return null; const a = L.leser({ ...x, q: { ...x.q, unterkunft: { ...x.q.unterkunft, liste: H } } }); if (!a || !Array.isArray(a.zeilen)) return a;
  const preis = (t) => { const m = /([\d.]+,\d{2})\s*€\s*je Bett/u.exec(t); return m ? Number(m[1].replace(/\./gu, "").replace(",", ".")) : null; }, l = a.zeilen.map((z) => ({ z, n: txt(z.text).split(":")[0], p: preis(txt(z.text)) })).filter((e) => e.p != null).sort((p, q) => p.p - q.p), ohne = H.filter((u) => !l.some((e) => e.n === txt(u.name)) && !/\d\s*€\s*je Bett/u.test(txt(a.kopf).split(`${txt(u.name)}:`)[1] || "")).map((u) => txt(u.name));
  return l.length < 2 ? { ...a, kopf: `${a.kopf}${ohne.length ? ` Für ${ohne.join(" und ")} sind keine Kosten oder keine Betten eingetragen.` : ""}`, ziel: UK } : { ...a, kopf: l[0].p === l[1].p ? `${l[0].n} und ${l[1].n} kosten gleich viel: ${euro(l[0].p)} je Bett und Nacht.` : `${l[0].n} ist billiger: ${euro(l[0].p)} je Bett und Nacht, ${l[1].n} ${euro(l[1].p)}.`, zeilen: l.map((e) => e.z) };
}
/** Legt die neuen Rechnungen vor die Leser, die es schon gibt ; Recht, Quellen und Titel bleiben ihre. */
export function mitGenau(LESER) {
  const neu = {}, je = {}; for (const [id, W] of [...NEU, ...TEAM_NEU, ...LN_FEHLT]) je[id] = { ...je[id], ...W }; for (const [id, W] of Object.entries(je)) if (LESER[id]) neu[id] = { ...LESER[id], leser: (x) => { const k = wort(x); return Object.hasOwn(W, k) ? W[k](x, LESER[id]) : LESER[id].leser(x); } };
  if (LESER["unt-f17"]) neu["unt-f17"] = { ...LESER["unt-f17"], leser: (x) => vergleich(LESER["unt-f17"], x) || LESER["unt-f17"].leser(x) }; return neu;
}
