// JOSAN · DIE FRAGEN, DIE BISHER EINE ANTWORT DANEBEN BEKAMEN (S1, 24.12.2026 ; gesprochenNeben1224.js nennt sie). PUR.
// nb-f1 Am längsten ohne Schicht · nb-f2 Beginn und Ende je Baustelle · nb-f3 Nächte im Haus · nb-f4 Noch nie dort · nb-f5 Leute im Auto · nb-f6 Genehmigt (Kraftstoff) · nb-f7 Tankanfragen ohne Schicht · nb-f8 Zahl der Tankanfragen
// nb-f9 Doppelte Tankbelege · nb-f10 Offene LN je Baustelle · nb-f11 Was ich geprüft habe · nb-f13 Wer etwas schreiben darf · nb-f14 Welche Daten · nb-f16 Lehren · nb-f17 Fertige Projekte · ma-f30 Geändert oder abgesagt
import { lehreStand } from "../../../../erfahrung/lehren.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { gleicherName } from "../../../../format.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { istStorniert } from "../../../../istStorniert.js";
import { SCHREIB_BEREICHE, schreibRollen, DROLE_LABEL } from "../../../../roles.js";
import { anfrageZeitpunkt, istGenehmigt } from "../../../../../modules/kraftstoff/logic.js";
import { doppelBelege } from "../../../../../modules/kraftstoff/doppelbeleg.js";
import { tage as lnTage } from "./ln.js";
import { leuteImAuto } from "./fahrt.js";
import { lebend, projektName } from "./projekte.js";
import { amTag, nochNicht, schicht, zielTag, ohneAkte, bestaetigt } from "./mitarbeiter.js";
import { satz, zahlWort, zeitraum, wochenIn, schichtenIn, inZeit, istOrt, istPerson, datum, tagWort, tagVon, txt, liste, lebt, einmal, aktive, plusTage, uhr, zahl, nameVon, zaehlen, rueckfrage, nichtGelesen, ohnePlan, spanne } from "../werkzeug.js";

const PLAN = { view: "plan" }, FUEL = { view: "fuel" }, LNZ = { view: "ln" }, UK = { view: "unterkunft" }, STAMM = { view: "stamm" }, PROJEKTE_ZIEL = { view: "projekte" }, QM = { view: "qmcockpit" };
const klein = (s) => txt(s).toLowerCase(), ALLES = { von: "0000-01-01", bis: "9999-12-31" };
const ersterTag = (x) => x.weeks.map((w) => w && w.monday && isoDay(dayDate(w.monday, 0))).filter(Boolean).sort()[0] || "";
const gesehen = (x) => { const a = ersterTag(x); return a ? `Gesehen ist der geladene Plan, ab ${datum(a)}.` : ""; };
const tageSeit = (x, iso) => Math.round((Date.parse(x.heute) - Date.parse(iso)) / 864e5);
const minuten = (von, bis) => { const m = (t) => { const k = /^(\d{1,2}):(\d{2})/.exec(txt(t)); return k ? +k[1] * 60 + +k[2] : null; }, a = m(von), b = m(bis); return a === null || b === null ? null : b <= a ? b - a + 1440 : b - a; };
const dauer = (n) => `${zahl(n / 60, n % 60 ? (n % 30 ? 2 : 1) : 0)} Stunden`;
const tankTag = (a) => { const t = anfrageZeitpunkt(a); return t ? (/T12:00:00$/.test(t) ? t.slice(0, 10) : tagVon(t)) : ""; };
const tanker = (x, a) => txt(a.name) || txt(a.maName) || nameVon(x, a.maId);
const tankZeile = (x, a, dazu = "") => ({ text: [`${tanker(x, a)}: ${txt((a.schichtInfo || {}).baustelle) || (a.besonderheit ? "besondere Fahrt" : "ohne Baustelle")}`, datum(tankTag(a)), dazu].filter(Boolean).join(", "), ziel: FUEL });
const anfragen = (x) => x.q.kraftstoff.anfragen.filter(lebt);

export const NEBEN = {
  "nb-f1": {
    titel: "Am längsten ohne Schicht", quelle: "Wochenplan und Stammdaten", ansicht: "plan", braucht: ["plan", "stammdaten"],
    leser(x) {
      const E = schichtenIn(x, ALLES), P = aktive(x).filter((m) => !istBuero(m)), von = ersterTag(x); if (!E.length || !P.length) return ohnePlan(x, this.titel, null, PLAN);
      const l = P.map((m) => { const e = E.filter((k) => (txt(k.maId) && txt(m.id) ? txt(k.maId) === txt(m.id) : gleicherName(k.name, m.name))); return { n: txt(m.name), vor: e.filter((k) => k.iso < x.heute).map((k) => k.iso).sort().pop() || "", ab: e.filter((k) => k.iso >= x.heute).map((k) => k.iso).sort()[0] || "" }; }).filter((e) => e.ab !== x.heute);
      if (!l.length) return satz("Heute ist jeder eingeplant.", [], { ziel: PLAN });
      l.sort((a, b) => (a.vor || "").localeCompare(b.vor || "") || (b.ab || "9999").localeCompare(a.ab || "9999") || a.n.localeCompare(b.n));
      const wort = (e) => `${e.vor ? `letzte Schicht am ${datum(e.vor)}, vor ${zahlWort(tageSeit(x, e.vor), "Tag", "Tagen")}` : "keine Schicht im geladenen Plan bis heute"}${e.ab ? `, wieder ab ${datum(e.ab)}` : ", keine kommende Schicht"}`, ohne = l.filter((e) => !e.vor);
      const kopf = ohne.length === 1 ? `Am längsten ohne Schicht: ${ohne[0].n}, seit mindestens ${datum(von)}.` : ohne.length ? `${zahlWort(ohne.length, "Person hatte", "Personen hatten")} seit mindestens ${datum(von)} keine Schicht.` : `Am längsten ohne Schicht: ${l.filter((e) => e.vor === l[0].vor).map((e) => e.n).slice(0, 3).join(", ")}, seit ${datum(l[0].vor)}.`;
      return satz(kopf, l.map((e) => ({ text: `${e.n}: ${wort(e)}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: `${gesehen(x)} Urlaub und Krankheit sind nicht abgezogen.` });
    },
  },
  "nb-f2": {
    titel: "Beginn und Ende der Schichten", quelle: "Wochenplan (Uhrzeit der Einsätze)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      let z = zeitraum(x.f, "tag"); const da = (k) => schichtenIn(x, k).filter((e) => istOrt(x, e.baustelle)); let l = da(z);
      if (!l.length && !x.f.zeit.genannt && x.f.baustelle) { const n = da({ von: x.heute, bis: plusTage(x.heute, 90) }).map((e) => e.iso).sort()[0]; if (n) { z = { art: "tag", von: n, bis: n, wort: tagWort(n) }; l = da(z); } }
      if (!wochenIn(x, z).length) return ohnePlan(x, this.titel, z, PLAN);
      if (!l.length) return satz(`${z.wort}: Es ist keine Schicht geplant${x.f.baustelle ? ` auf ${x.f.baustelle}` : ""}.`, [], { ziel: PLAN });
      const je = new Map(); for (const e of l) { const k = `${e.iso}|${txt(e.baustelle)}|${uhr(e)}`; je.set(k, [...(je.get(k) || []), e]); }
      const G = [...je.values()].map((es) => ({ e: es[0], n: es.length, min: minuten(es[0].von, es[0].bis) })).sort((a, b) => a.e.iso.localeCompare(b.e.iso) || txt(a.e.von).localeCompare(txt(b.e.von))), mehr = z.art !== "tag", eins = G[0];
      const zeile = ({ e, n, min }) => ({ text: `${mehr ? `${tagWort(e.iso)}: ` : ""}${txt(e.baustelle)}: ${uhr(e) ? `${uhr(e)} Uhr` : "ohne Uhrzeit"}${min ? `, ${dauer(min)}` : ""}, ${zahlWort(n, "Person", "Personen")}`, ziel: PLAN });
      const frag = txt(x.f.roh || x.f.text).toLowerCase().replace(/ä/gu, "a").replace(/ö/gu, "o");
      if (G.length === 1 && txt(eins.e.von) && /\b(?:fang\w*|beginn\w*|los|start\w*|anfang)\b/.test(frag)) return satz(`${z.wort}: Die Schicht auf ${txt(eins.e.baustelle)} beginnt um ${txt(eins.e.von)} Uhr${eins.e.bis ? ` und geht bis ${eins.e.bis} Uhr` : ""}.`, [], { ziel: PLAN });
      if (G.length === 1 && eins.e.bis && /\b(?:hort|ende\w*|feierabend|fertig|schluss|bis wann)\b/.test(frag)) return satz(`${z.wort}: Die Schicht auf ${txt(eins.e.baustelle)} endet um ${eins.e.bis} Uhr${txt(eins.e.von) && eins.e.bis <= txt(eins.e.von) ? " am nächsten Tag" : ""}.`, txt(eins.e.von) ? [{ text: `Beginn: ${txt(eins.e.von)} Uhr`, ziel: PLAN }] : [], { ziel: PLAN });
      if (G.length === 1) return satz(!uhr(eins.e) ? `${z.wort}, ${txt(eins.e.baustelle)}: Die Uhrzeit ist nicht eingetragen.` : `${z.wort}, ${txt(eins.e.baustelle)}: von ${txt(eins.e.von) || uhr(eins.e)}${eins.e.bis ? ` bis ${eins.e.bis} Uhr` : ""}${eins.min ? `, ${dauer(eins.min)}` : ""}.`, [], { ziel: PLAN, ...(eins.min ? { grenze: "Die Pause ist darin enthalten." } : {}) });
      const anfang = G.map((g) => txt(g.e.von)).filter(Boolean).sort()[0], enden = G.filter((g) => g.e.bis).map((g) => `${plusTage(g.e.iso, txt(g.e.von) && g.e.bis <= g.e.von ? 1 : 0)}T${g.e.bis}`).sort(), letzte = enden[enden.length - 1];
      return satz(`${z.wort}: ${zahlWort(einmal(G.map((g) => g.e.baustelle)).length, "Baustelle", "Baustellen")}${letzte && !mehr ? `${anfang ? `, die erste Schicht beginnt um ${anfang} Uhr` : ""}, die letzte endet um ${letzte.slice(11)} Uhr${letzte.slice(0, 10) > z.von ? " am nächsten Tag" : ""}` : ` mit ${zahlWort(G.length, "Schichtzeit", "Schichtzeiten")}`}.`, G.map(zeile), { ziel: PLAN, max: 20 });
    },
  },
  "nb-f3": {
    titel: "Nächte in einer Unterkunft", quelle: "Unterkünfte (Belegungen)", ansicht: "unterkunft", braucht: ["unterkunft"],
    leser(x) {
      if (!x.f.person) return rueckfrage("Für welche Person?", []);
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: `${x.heute.slice(0, 4)}-01-01`, bis: x.heute, wort: `Im Jahr ${x.heute.slice(0, 4)} bis heute` };
      const B = x.q.unterkunft.liste.filter(lebt).flatMap((u) => liste(u.belegungen).filter((b) => lebt(b) && istPerson(x, b.name, b.maId) && txt(b.von)).map((b) => ({ u, von: txt(b.von).slice(0, 10), bis: txt(b.bis).slice(0, 10) })));
      const naechte = (b) => { const s = new Set(); for (let t = b.von > z.von ? b.von : z.von, i = 0; i < 800 && t <= z.bis && (!b.bis || t < b.bis); t = plusTage(t, 1), i += 1) s.add(t); return s; };
      const l = B.map((b) => ({ b, n: naechte(b) })).filter((e) => e.n.size), alle = new Set(l.flatMap((e) => [...e.n]));
      return satz(`${z.wort}: ${x.f.person} hat ${alle.size ? zahlWort(alle.size, "Nacht", "Nächte") : "keine Nacht"} in einer Unterkunft.`, l.map(({ b, n }) => ({ text: `${txt(b.u.name)}: ${zahlWort(n.size, "Nacht", "Nächte")}, ${b.bis ? spanne(b.von, b.bis) : `ab ${datum(b.von)}`}`, ziel: UK })), { ziel: UK, grenze: "Gezählt sind die Nächte zwischen Einzug und Auszug, wie sie eingetragen sind." });
    },
  },
  "nb-f4": {
    titel: "Noch nie auf dieser Baustelle", quelle: "Wochenplan und Stammdaten", ansicht: "plan", braucht: ["plan", "stammdaten"],
    leser(x) {
      const E = schichtenIn(x, ALLES); if (!x.f.baustelle) return rueckfrage("Auf welcher Baustelle?", einmal(E.map((e) => txt(e.baustelle)))); if (!E.length) return ohnePlan(x, this.titel, null, PLAN);
      const dort = E.filter((e) => istOrt(x, e.baustelle) && e.iso <= x.heute), P = aktive(x).filter((m) => !istBuero(m)), nie = P.filter((m) => !dort.some((e) => (txt(e.maId) && txt(m.id) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name)))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b));
      const frage = txt(x.f.roh || x.f.text).toLowerCase(), wort = (l) => zahlWort(l.length, "Person hat", "Personen haben");   // « Wer kennt Testdorf schon? » und « Wer war am längsten nicht mehr dort? » : die anderen als « nie »
      if (/\bkennt\b|schon (?:ein)?mal|\bnicht mehr\b/u.test(frage) && !/\bnie\b/u.test(frage)) {
        const weg = /\bnicht mehr\b/u.test(frage), l = P.map((m) => ({ n: txt(m.name), t: dort.filter((e) => (txt(e.maId) && txt(m.id) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name))).map((e) => e.iso).sort() })).filter((p) => p.t.length).sort((p, q) => (weg ? 1 : -1) * p.t.at(-1).localeCompare(q.t.at(-1)) || p.n.localeCompare(q.n));
        const kopf = !l.length ? `Im geladenen Plan hat noch niemand auf ${x.f.baustelle} gearbeitet.` : weg ? `Am längsten nicht mehr auf ${x.f.baustelle}: ${l[0].n}, zuletzt am ${datum(l[0].t.at(-1))}.` : `${wort(l)} schon auf ${x.f.baustelle} gearbeitet.`;
        return satz(kopf, l.map((p) => ({ text: `${p.n}: ${zahlWort(new Set(p.t).size, "Tag", "Tage")}, zuletzt am ${datum(p.t.at(-1))}`, ziel: PLAN })), { ziel: PLAN, max: 30, grenze: `${gesehen(x)} Was davor war, sehe ich hier nicht.` });
      }
      return satz(nie.length ? `${zahlWort(nie.length, "Person hat", "Personen haben")} im geladenen Plan noch nie auf ${x.f.baustelle} gearbeitet.` : `Alle haben im geladenen Plan schon auf ${x.f.baustelle} gearbeitet.`, nie.map((n) => ({ text: n, ziel: PLAN })), { ziel: PLAN, max: 30, grenze: `${gesehen(x)} Was davor war, sehe ich hier nicht.` });
    },
  },
  "nb-f5": {
    titel: "Leute in einem Auto", quelle: "Fahrgemeinschaften (Fahrer und Mitfahrer)", ansicht: "fahrgemeinschaft", braucht: ["fahrtListe"],
    leser: leuteImAuto,
  },
  "nb-f6": {
    titel: "Genehmigte Tankanfragen", quelle: "Kraftstoff (Auszahlungen mit Tag und Name)", ansicht: "fuel", braucht: ["kraftstoff"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), ich = txt((x.person || {}).name), von = (a) => txt((a.transaktion || {}).gesendetVon) || txt(a.bearbeiter), A = anfragen(x).filter((a) => istGenehmigt(a.status) && inZeit(tagVon((a.transaktion || {}).gesendetAm) || tankTag(a), z)), mein = A.filter((a) => ich && gleicherName(von(a), ich)), l = mein.length ? mein : A;
      const wer = (a) => (mein.length ? "" : (von(a) ? `genehmigt von ${von(a)}` : "wer genehmigt hat, ist nicht eingetragen"));
      return satz(mein.length ? `${z.wort}: Du hast ${zahlWort(mein.length, "Tankanfrage", "Tankanfragen")} genehmigt.` : `${z.wort}: Von dir ist keine genehmigte Tankanfrage eingetragen.${A.length ? ` Insgesamt ${A.length === 1 ? "ist 1" : `sind ${A.length}`} genehmigt.` : ""}`, l.map((a) => tankZeile(x, a, wer(a))), { ziel: FUEL, max: 20, grenze: "Beträge nenne ich hier nicht." });
    },
  },
  "nb-f7": {
    titel: "Tankanfragen ohne Schicht", quelle: "Kraftstoff (Anfragen und ihre Schicht)", ansicht: "fuel", braucht: ["kraftstoff"],
    leser(x) {
      const A = anfragen(x).filter((a) => txt(a.status) !== "abgelehnt" && !a.zurueckgezogen), ohne = A.filter((a) => !txt(a.schichtId) && !txt((a.schichtInfo || {}).baustelle)), bes = ohne.filter((a) => a.besonderheit), rein = ohne.filter((a) => !a.besonderheit);
      return satz(rein.length ? `${zahlWort(rein.length, "Tankanfrage hat", "Tankanfragen haben")} keine Schicht.` : `Keine Tankanfrage ist ohne Schicht${bes.length ? `, außer ${zahlWort(bes.length, "besonderen Fahrt", "besonderen Fahrten")}` : ""}.`, [...rein.map((a) => tankZeile(x, a, "ohne Schicht")), ...bes.map((a) => tankZeile(x, a, "als besondere Fahrt eingetragen"))], { ziel: FUEL, max: 20, grenze: `Geprüft: ${zahlWort(A.length, "Tankanfrage", "Tankanfragen")}.` });
    },
  },
  "nb-f8": {
    titel: "Zahl der Tankanfragen", quelle: "Kraftstoff (Anfragen nach dem Tag der Einreichung)", ansicht: "fuel", braucht: ["kraftstoff"],
    leser(x) {
      const z = zeitraum(x.f), A = anfragen(x).filter((a) => inZeit(tagVon(a.createdAt) || tankTag(a), z)), n = (f) => A.filter(f).length;
      const teile = [["genehmigt", n((a) => istGenehmigt(a.status))], ["abgelehnt", n((a) => a.status === "abgelehnt")], ["noch nicht entschieden", n((a) => a.status === "eingereicht")]].filter((t) => t[1]), rest = A.length - teile.reduce((s, t) => s + t[1], 0);
      return satz(A.length ? `${z.wort}: ${zahlWort(A.length, "Tankanfrage wurde", "Tankanfragen wurden")} gestellt.` : `${z.wort}: Es wurde keine Tankanfrage gestellt.`, [...teile, ...(rest ? [["mit anderem Stand", rest]] : [])].map(([w, k]) => ({ text: `${k} ${w}`, ziel: FUEL })), { ziel: FUEL });
    },
  },
  "nb-f9": {
    titel: "Doppelte Tankbelege", quelle: "Kraftstoff (Vergleich der eingereichten Belege)", ansicht: "fuel", braucht: ["kraftstoff"],
    leser(x) {
      const B = anfragen(x).filter((a) => a.beleg && a.beleg.status !== "fehlt"), paare = [];   // jedes Paar einmal, dieselbe Regel wie die Warnung im Leitstand (doppelBelege)
      B.forEach((a, i) => { const f = doppelBelege(a.beleg, B.slice(i + 1).map((b) => b.beleg)); for (const d of f) { const b = B.find((k) => k.beleg === d.andere || (d.andere && k.beleg.id === d.andere.id)); if (b) paare.push([a, b]); } });
      return satz(paare.length ? `${zahlWort(paare.length, "Paar Tankbelege sieht", "Paare Tankbelege sehen")} doppelt aus.` : `Kein Tankbeleg ist doppelt, geprüft sind ${B.length}.`, paare.map(([a, b]) => ({ text: `${tanker(x, a)}, ${datum(tankTag(a))} und ${tanker(x, b)}, ${datum(tankTag(b))}`, ziel: FUEL })), { ziel: FUEL, max: 20, ...(paare.length ? { grenze: "Ob es derselbe Beleg ist, entscheidet ein Mensch." } : {}) });
    },
  },
  "nb-f10": {
    titel: "Offene Leistungsnachweise je Baustelle", quelle: "Wochenplan und LN-Management", ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = lnTage(x, z ? wochenIn(x, z) : x.weeks).filter((e) => e.needsLn && ["fehlt", "pruefen"].includes(e.lnStand) && (!z || inZeit(e.iso, z))), je = zaehlen(l, (e) => txt(e.title)), fehlt = (o) => l.filter((e) => txt(e.title) === o && e.lnStand === "fehlt").length;
      if (!je.length) return satz(`${z ? `${z.wort}: ` : ""}Auf keiner Baustelle ist ein Leistungsnachweis offen.`, [], { ziel: LNZ, grenze: gesehen(x) });
      const oben = je.filter((e) => e[1] === je[0][1]).map((e) => e[0]);
      return satz(`${z ? `${z.wort}: ` : ""}Die meisten offenen Leistungsnachweise ${oben.length > 1 ? "haben" : "hat"} ${oben.slice(0, 3).join(", ")}: ${oben.length > 1 ? "je " : ""}${je[0][1]}.`, je.map(([o, n]) => ({ text: `${o}: ${n} offen, ${fehlt(o)} davon ${fehlt(o) === 1 ? "fehlt" : "fehlen"}`, ziel: LNZ })), { ziel: LNZ, max: 15, grenze: `${gesehen(x)} Tage, deren Schicht noch kommt, zählen nicht.` });
    },
  },
  "nb-f11": {
    titel: "Geprüfte Leistungsnachweise", quelle: "LN-Management (Prüfer und Tag der Prüfung)", ansicht: "ln", braucht: ["plan", "lnMagazin"],
    leser(x) {
      const z = zeitraum(x.f, "tag"), ich = txt((x.person || {}).name), S = x.q.lnMagazin.lnState || {}, l = lnTage(x, x.weeks).map((e) => ({ e, r: S[e.key] || {} })).filter(({ r }) => txt(r.pruefTs) && inZeit(tagVon(r.pruefTs), z)), mein = l.filter(({ r }) => ich && gleicherName(r.pruefer, ich)), k = mein.length ? mein : l;
      const wort = (r) => (r.st === "abgelehnt" ? "abgelehnt" : "angenommen");
      return satz(mein.length ? `${z.wort}: Du hast ${zahlWort(mein.length, "Leistungsnachweis", "Leistungsnachweise")} geprüft.` : `${z.wort}: Du hast keinen Leistungsnachweis geprüft.${l.length ? ` Andere haben ${l.length} geprüft.` : ""}`, k.map(({ e, r }) => ({ text: `${e.title}, ${tagWort(e.iso)}: ${wort(r)}${mein.length ? "" : `, von ${txt(r.pruefer) || "nicht eingetragen"}`}`, ziel: LNZ })), { ziel: LNZ, max: 20 });
    },
  },
  "nb-f13": {
    titel: "Wer einen Bereich bearbeiten darf", quelle: "Rechte der Profile (Schreibrechte)", ansicht: "stamm", braucht: ["stammdaten"],
    leser(x) {
      const t = klein(x.f.text).replace(/\b(?:wochen|dienst|einsatz|schicht)?plan\b/, "einsatztabelle"), alle = Object.entries(SCHREIB_BEREICHE).map(([id, b]) => ({ id, label: txt(b.label) })), l = alle.filter((b) => t === b.id || (t.length >= 4 && (klein(b.label).includes(t) || t.includes(klein(b.label)))));
      if (!l.length) return rueckfrage(`Einen Bereich „${txt(x.f.text)}“ kenne ich nicht. Welchen meinst du?`, alle.map((b) => b.label));
      const rollen = (b) => schreibRollen(b.id, x.sd.schreibrechte || null).map((r) => DROLE_LABEL[r] || r), wort = l[0].id === "plan" ? "Den Wochenplan" : `„${l[0].label}“`, r = rollen(l[0]);
      return satz(r.length ? `${wort} ${r.length === 1 ? "darf" : "dürfen"} bearbeiten: ${r.join(", ")}.` : `${wort} darf kein Profil bearbeiten.`, l.slice(1).map((b) => ({ text: `${b.label}: ${rollen(b).join(", ") || "niemand"}`, ziel: STAMM })), { ziel: STAMM, max: 10 });
    },
  },
  "nb-f14": {
    titel: "Welche Daten", quelle: "Bereiche der App", ansicht: "assistent", braucht: [],
    leser() { const F = ["Welche Leistungsnachweise fehlen?", "Welche Ist-Zeiten fehlen noch?", "Welche Schichten sind unvollständig?", "Bei wem fehlt der Vertrag?", "Welche Tankbelege fehlen?", "Welche Dokumente fehlen für eine Baustelle?"]; return { ...rueckfrage("Welche Daten meinst du? Das kann ich dir sagen:"), zeilen: F.map((t) => ({ text: t, ersetzen: t })) }; },
  },
  "nb-f16": {
    titel: "Lehren", quelle: "Lehren aus der Erfahrung", ansicht: "assistent", auch: ["auditmappe"], braucht: ["qualitaetLehren"],
    leser(x) {
      const L = liste(x.q.qualitaetLehren), offen = L.filter((l) => lehreStand(l) === "aktiv"), am = (l) => tagVon(l.am || "");
      return satz(offen.length ? `${zahlWort(offen.length, "Lehre ist", "Lehren sind")} festgehalten und ${offen.length === 1 ? "gilt" : "gelten"}.` : L.length ? "Alle festgehaltenen Lehren sind geschlossen." : "Es ist noch keine Lehre festgehalten.", offen.map((l) => ({ text: [txt(l.text), am(l) ? datum(am(l)) : ""].filter(Boolean).join(", "), ziel: QM })), { ziel: QM, max: 15, ...(L.length ? {} : { grenze: "Eine Lehre hältst du bei der Vorbereitung fest, in der Karte „Erfahrung“." }) });
    },
  },
  "nb-f17": {
    titel: "Fertige Projekte", quelle: "Projekte (Ende des Zeitraums)", ansicht: "projekte", braucht: ["projekteListe"],
    leser(x) {
      const P = lebend(x.q.projekteListe.projekte), ende = (p) => txt(p.zeitraum && p.zeitraum.bis).slice(0, 10), fertig = P.filter((p) => ende(p) && ende(p) < x.heute).sort((a, b) => ende(b).localeCompare(ende(a))), naechste = P.filter((p) => ende(p) >= x.heute).sort((a, b) => ende(a).localeCompare(ende(b))), ohne = P.length - fertig.length - naechste.length;
      if (!P.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PROJEKTE_ZIEL });
      if (x.f.zeit.genannt && x.f.zeit.genannt !== "tag") {   // Z0 r21, v23 : « welche Baustellen sind bis Ende Januar fertig »
        const roh = zeitraum(x.f), z = roh.bis < x.heute && +x.heute.slice(5, 7) - +roh.bis.slice(5, 7) >= 6 && x.f.zeit.genannt === "monat" ? { von: `${+roh.von.slice(0, 4) + 1}${roh.von.slice(4)}`, bis: `${+roh.bis.slice(0, 4) + 1}${roh.bis.slice(4)}`, wort: `${roh.wort.replace(/ 20\d\d$/u, "")} ${+roh.von.slice(0, 4) + 1}` } : roh, l = P.filter((p) => ende(p) && inZeit(ende(p), z)).sort((a, b) => ende(a).localeCompare(ende(b)));
        return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Projekt endet", "Projekte enden")}` : "Kein Projekt endet"}.`, l.map((p) => ({ text: `${projektName(p)}${liste(p.baustellen).length ? ` (${liste(p.baustellen).map(txt).join(", ")})` : ""}: Ende am ${datum(ende(p))}`, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, max: 20, grenze: `Gelesen ist das eingetragene Ende.${ohne ? ` Bei ${zahlWort(ohne, "Projekt", "Projekten")} fehlt es.` : ""}` });
      }
      return satz(fertig.length ? `${zahlWort(fertig.length, "Projekt ist", "Projekte sind")} zu Ende.` : `Noch kein Projekt ist zu Ende.${naechste.length ? ` Als Nächstes endet ${projektName(naechste[0])}, am ${datum(ende(naechste[0]))}.` : ""}`, fertig.map((p) => ({ text: `${projektName(p)}: Ende war am ${datum(ende(p))}`, ziel: PROJEKTE_ZIEL })), { ziel: PROJEKTE_ZIEL, max: 20, grenze: `Gelesen ist das eingetragene Ende.${ohne ? ` Bei ${zahlWort(ohne, "Projekt", "Projekten")} fehlt es.` : ""}` });
    },
  },
  "ma-f30": {
    titel: "Änderungen an meinem Plan", quelle: "Mein Wochenplan und meine Antworten", braucht: ["plan"],
    leser(x) {
      const Z = { tab: "plan" }, zu = ohneAkte(x, this.titel, Z); if (zu) return zu; const absage = /^abgesagt/.test(txt(x.f.text));
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: "9999-12-31", wort: "Ab heute" }, geladen = wochenIn(x, z).length; if (!geladen) return ohnePlan(x, this.titel, z, Z);
      const weg = amTag(x, z, { alle: true }).filter((e) => istStorniert(e.status)), da = nochNicht(x).filter((e) => inZeit(e.iso, z)), zeile = (e, w = "") => ({ text: `${tagWort(e.iso)}: ${schicht(e)}${w}`, ziel: zielTag(e) });
      if (absage) return weg.length ? satz(`Ja, ${zahlWort(weg.length, "Schicht ist", "Schichten sind")} abgesagt.`, weg.map((e) => zeile(e)), { ziel: Z }) : satz(da.length ? `Nein, deine nächste Schicht steht im Plan: ${tagWort(da[0].iso)}, ${schicht(da[0])}.` : `${z.wort}: Keine Schicht von dir ist abgesagt, und es ist auch keine geplant.`, da.slice(1, 6).map((e) => zeile(e)), { ziel: Z });
      const neu = da.filter((e) => bestaetigt(e) === false);
      const kopf = neu.length || weg.length ? [neu.length ? `${zahlWort(neu.length, "Schicht wartet", "Schichten warten")} auf deine Bestätigung` : "", weg.length ? `${zahlWort(weg.length, "Schicht ist", "Schichten sind")} abgesagt` : ""].filter(Boolean).join(", ") : da.length ? "Keine Schicht wartet auf eine neue Bestätigung, und keine ist abgesagt" : "Für dich ist keine kommende Schicht geplant";
      return satz(`${kopf}.`, [...weg.map((e) => zeile(e, ", abgesagt")), ...neu.map((e) => zeile(e, ", bitte bestätigen"))], { ziel: Z, max: 12, grenze: "Ändert das Büro eine Schicht, musst du sie neu bestätigen." });
    },
  },
};
