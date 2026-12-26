// S5, 25.12.2026 — ACHT FRAGEN, DIE WILY NOCH DANEBEN VERSTAND : das Auto, die Anwesenheit und die Abwesenden MEINES Teams, wer montags und freitags fehlt,
// wer den letzten Leistungsnachweis geändert hat, doppelte Leistungsnachweise, die Positionen im LV. genau1225.js legt sie vor die Leser ; Recht und Quellen bleiben deren.
// « Mein Team » ist dasselbe wie auf der Seite « Fahrzeuge meines Teams » (fuhrpark/teamDerWoche.js) : wer in der Woche auf denselben Baustellen steht wie ich. PUR.
import { satz, zahlWort, zeitraum, wochenIn, beruehrt, einTag, plusTage, tagWort, tagVon, datum, zeitpunkt, txt, liste, lebt, einmal, spitze, schichtenIn, uhr, offenePostenMit } from "../werkzeug.js";
import { gleicherName } from "../../../../format.js";
import { teamDerWoche } from "../../../../../modules/fuhrpark/teamDerWoche.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { projektName, lebend } from "./projekte.js"; import { tage } from "./ln.js"; import { krankTage } from "./leute1224.js"; import { fahrten } from "./fahrt.js";

const ABW = { view: "abwesenheiten" }, FG = { view: "fahrgemeinschaft" }, LNZ = { view: "ln" }, PRO = { view: "projekte" };
export const TEAM_IST = "Zu deinem Team zählt, wer in dieser Woche auf deinen Baustellen steht.";
export const derselbe = (m, name, id) => (txt(m.id) && txt(id) ? txt(m.id) === txt(id) : gleicherName(m.name, name));
/** Die Akte des Kontos (App.jsx, wie auf der Seite) ; das Konto im Büro trägt sonst nur den Vornamen, und der findet im Plan niemanden. */
const ich = (x) => { const a = (x.kontext && x.kontext.akte) || x.person || {}; return { id: txt(a.maId || a.mitarbeiterId || a.id), name: txt(a.name) }; };
export const teamAm = (x, iso) => teamDerWoche({ weeks: x.weeks, ich: ich(x), jetzt: new Date(`${iso}T12:00:00`) });
/** Wer selbst nicht im Plan steht, hat dort kein Team : gesagt, und dann die Antwort für alle. */
const ohneTeam = (x, a) => (a && a.kopf ? { ...a, kopf: `${x.kontext && x.kontext.akte ? "Du stehst in dieser Woche nicht im Plan oder allein, darum gibt es dort kein Team von dir." : "Dein Konto ist mit keiner Mitarbeiter-Akte verbunden, darum kenne ich dein Team nicht. Die Verwaltung kann das eintragen."} Für alle: ${a.kopf}` } : a);
const fehltAm = (x, z) => { const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: x.q.maVerfuegbar || {}, mitarbeiter: x.leute, heute: `${z.von}T12:00:00` }); const fest = [...A.urlaub, ...A.krank, ...A.abwesend, ...A.nichtVerfuegbar].filter((a) => beruehrt(a.von, a.bis, z));
  return [...fest, ...x.q.antraege.filter((a) => lebt(a) && ["urlaub", "krank", "abwesend"].includes(a.typ) && ["beantragt", "eingereicht", "offen", "in_pruefung"].includes(txt(a.status)) && beruehrt(a.von, a.bis, z) && !fest.some((f) => derselbe({ id: a.maId || a.mitarbeiterId, name: a.name }, f.name, f.maId))).map((a) => ({ name: a.name, maId: a.maId || a.mitarbeiterId, von: a.von, bis: a.bis, offen: true, urlaub: a.typ === "urlaub" }))]; };

function teamDa(x, L) {
  const tag = einTag(x) || x.heute, z = { von: tag, bis: tag }, team = teamAm(x, tag); if (!team.length) return ohneTeam(x, L.leser({ ...x, f: { ...x.f, text: x.f.text.replace(/^team\s*/, "") } }));
  const S = schichtenIn(x, z), dran = team.filter((m) => S.some((e) => derselbe(m, e.name, e.maId))), weg = fehltAm(x, z), fort = team.map((m) => ({ m, a: weg.find((a) => derselbe(m, a.name, a.maId)) })).filter((e) => e.a);
  const orte = einmal([...team.flatMap((m) => m.baustellen), ...S.filter((e) => derselbe(ich(x), e.name, e.maId)).map((e) => txt(e.baustelle))]), offen = wochenIn(x, z).flatMap((w) => offenePostenMit(w)).filter((p) => p.iso === tag && orte.includes(txt(p.baustelle))), n = offen.reduce((s, p) => s + p.offen.reduce((t, o) => t + o.anzahl, 0), 0);
  const sicher = fort.filter((e) => !e.a.offen), wartet = fort.filter((e) => e.a.offen), W = wartet.map((e) => e.m.name).join(", ");
  const kopf = `${tagWort(tag)}: ${sicher.length ? `Aus deinem Team ${sicher.length === 1 ? "fehlt" : "fehlen"} ${sicher.map((e) => e.m.name).join(", ")}${W ? `. Noch nicht entschieden: ${W}` : ""}` : W ? `Aus deinem Team fehlt vielleicht ${W}, die Abwesenheit ist noch nicht entschieden` : !dran.length ? "Dein Team hat an dem Tag keine Schicht" : "Aus deinem Team ist niemand abwesend gemeldet"}${n ? `. ${zahlWort(n, "Posten ist", "Posten sind")} noch ohne Person` : ""}.`;
  return satz(kopf, [...fort.map(({ m, a }) => ({ text: `${m.name}: ${datum(a.von)}${a.bis && a.bis !== a.von ? ` bis ${datum(a.bis)}` : ""}${a.offen ? " (noch nicht entschieden)" : ""}${dran.includes(m) ? ", steht noch im Wochenplan" : ""}`, ziel: ABW })), ...dran.filter((m) => !fort.some((e) => e.m === m)).map((m) => { const e = S.find((s) => derselbe(m, s.name, s.maId)); return { text: `Eingeplant: ${m.name}, ${[txt(e.baustelle), uhr(e)].filter(Boolean).join(", ")}`, ziel: { view: "plan" } }; }), ...offen.map((p) => ({ text: `Ohne Person: ${[txt(p.baustelle), txt(p.uhrzeit)].filter(Boolean).join(", ")}`, ziel: { view: "plan" } }))],
    { ziel: ABW, max: 20, grenze: `${TEAM_IST} Den Grund einer Abwesenheit nenne ich nicht.${x.q.maVerfuegbar ? "" : " Selbst gemeldete freie Tage: nicht gelesen."}` });
}
function teamZeit(x, L) {
  const g = zeitraum(x.f, "monat"), z = { ...g, bis: g.bis > x.heute ? x.heute : g.bis }, team = teamAm(x, x.heute); if (g.von > x.heute) return satz(`${g.wort}: Diese Zeit kommt erst noch.`, [], { ziel: ABW });
  if (!team.length) return ohneTeam(x, L.leser({ ...x, f: { ...x.f, text: x.f.text.replace(/^teamzeit\s*/, "") } }));
  const S = schichtenIn(x, z), A = fehltAm(x, z), l = team.map((m) => { const tg = einmal(S.filter((e) => derselbe(m, e.name, e.maId)).map((e) => e.iso)), a = A.filter((y) => !(y.offen && y.urlaub) && derselbe(m, y.name, y.maId)); let fehl = 0; for (let t = z.von; t <= z.bis; t = plusTage(t, 1)) if (a.some((y) => beruehrt(y.von, y.bis, { von: t, bis: t }))) fehl += 1; return { m, tg: tg.length, fehl }; }).sort((a, b) => b.fehl - a.fehl || a.m.name.localeCompare(b.m.name));
  const mit = l.filter((e) => e.fehl);
  return satz(`${g.wort}${z.bis < g.bis ? ", bis heute" : ""}: ${mit.length ? `Von ${zahlWort(l.length, "Person", "Personen")} in deinem Team ${mit.length === 1 ? "hat" : "haben"} ${mit.length} gefehlt` : `In deinem Team (${zahlWort(l.length, "Person", "Personen")}) hat niemand gefehlt`}.`, l.map((e) => ({ text: `${e.m.name}: ${zahlWort(e.tg, "Tag", "Tage")} im Plan, ${e.fehl ? `${zahlWort(e.fehl, "Kalendertag", "Kalendertage")} abwesend` : "nicht abwesend gemeldet"}`, ziel: ABW })), { ziel: ABW, max: 30, grenze: `${TEAM_IST} Gezählt sind genehmigte und gemeldete Abwesenheiten, ein offener Urlaubsantrag nicht. Den Grund nenne ich nicht.` });
}
function teamAuto(x, L) {
  const fest = einTag(x), team = teamAm(x, fest || x.heute), rest = () => L.leser({ ...x, f: { ...x.f, text: x.f.text.replace(/^team\s*/, "") } }); if (!team.length) return ohneTeam(x, rest());
  const alle = [...team, ich(x)], drin = (f) => alle.some((m) => derselbe(m, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((p) => derselbe(m, p.name, p.maId)));
  let tag = fest || x.heute, F = fahrten(x, tag).filter(drin); if (!fest) for (let i = 1; i <= 7 && !F.length; i += 1) { const t = plusTage(x.heute, i), G = fahrten(x, t).filter(drin); if (G.length) { tag = t; F = G; } }
  if (!F.length) return satz(`${fest ? tagWort(fest) : "In den nächsten 7 Tagen"}: Für dein Team ist kein Auto eingetragen.`, team.map((m) => ({ text: m.name, ziel: FG })), { ziel: FG, grenze: TEAM_IST });
  const W = liste((x.q.fuhrpark || {}).fahrzeuge), auto = (f) => { if (f.fahrzeugId === "privat") return "privates Auto"; const v = W.find((w) => txt(w.id) && txt(w.id) === txt(f.fahrzeugId)); return txt(f.kennzeichen) || txt(v && v.kennzeichen) || txt(f.fahrzeugName) || txt(v && v.name) || "Kennzeichen nicht eingetragen"; }, zeile = (f) => `${auto(f)}, Fahrer: ${txt(f.fahrerName) || "offen"}${liste(f.mitfahrer).length ? `, dabei: ${f.mitfahrer.map((p) => txt(p.name)).join(", ")}` : ""}`;
  const ohne = team.filter((m) => !F.some((f) => derselbe(m, f.fahrerName, f.fahrerId) || liste(f.mitfahrer).some((p) => derselbe(m, p.name, p.maId))));
  return satz(`${tagWort(tag)}: ${F.length === 1 ? `Dein Team fährt mit ${zeile(F[0])}` : `Dein Team hat ${F.length} Autos`}.`, [...(F.length > 1 ? F.map((f) => ({ text: zeile(f), ziel: FG })) : []), ...ohne.map((m) => ({ text: `Ohne Fahrt: ${m.name}`, ziel: FG }))], { ziel: FG, max: 20, grenze: TEAM_IST });
}
function montagFreitag(x) {
  const J = x.heute.slice(0, 4), z = x.f.zeit.genannt === "monat" || x.f.zeit.genannt === "spanne" ? zeitraum(x.f, "monat") : { von: `${J}-01-01`, bis: `${J}-12-31`, wort: `${J}` }, je = new Map();
  const roh = txt(x.f.roh || x.f.text), nur = /montag/i.test(roh) && !/freitag/i.test(roh) ? [1] : /freitag/i.test(roh) && !/montag/i.test(roh) ? [5] : [1, 5], wort = nur.length > 1 ? "montags und freitags" : nur[0] === 1 ? "montags" : "freitags";
  const krank = x.q.antraege.filter((a) => lebt(a) && txt(a.typ) === "krank" && !["abgelehnt", "zurueckgezogen"].includes(txt(a.status)));
  for (const { a } of krankTage(x, krank, z)) for (let t = txt(a.von).slice(0, 10) < z.von ? z.von : txt(a.von).slice(0, 10), ende = [txt(a.bis || x.heute).slice(0, 10), z.bis, x.heute].sort()[0]; t <= ende; t = plusTage(t, 1)) { const n = txt(a.name), e = je.get(n) || { n, treffer: new Set(), alle: new Set() }; e.alle.add(t); if (nur.includes(new Date(`${t}T12:00:00`).getDay())) e.treffer.add(t); je.set(n, e); }
  const l = [...je.values()].filter((e) => e.treffer.size).sort((a, b) => b.treffer.size - a.treffer.size || a.n.localeCompare(b.n)), s = spitze(l, (e) => e.treffer.size, (e) => e.n);
  return satz(l.length ? `${z.wort}: Am meisten ${s.n > 1 ? "fehlten" : "fehlte"} ${wort} ${s.wort}, ${s.n > 1 ? "je " : ""}${zahlWort(l[0].treffer.size, "Tag", "Tage")}.` : `${z.wort}: ${wort[0].toUpperCase()}${wort.slice(1)} war niemand krank gemeldet.`, l.map((e) => ({ text: `${e.n}: ${zahlWort(e.treffer.size, "Tag", "Tage")} ${wort}, ${zahlWort(e.alle.size, "Krankheitstag", "Krankheitstage")} insgesamt`, ziel: ABW })), { ziel: ABW, max: 20, grenze: "Gezählt sind Krankmeldungen bis heute, Urlaub nicht. Eine lange Krankheit zählt jeden Montag und Freitag mit, das allein sagt nichts." });
}
const LN_TAT = { geprueft: "angenommen", akzeptiert: "angenommen", abgelehnt: "abgelehnt" };
function lnLetzter(x) {
  const l = [...new Map(tage(x, x.weeks).filter((e) => e.rec && (e.rec.ts || e.rec.pruefTs)).map((e) => [e.gedecktVon || e.key, e])).values()].map((e) => { const p = txt(e.rec.pruefTs), t = txt(e.rec.ts), nach = !!p && p >= t; return { e, am: nach ? p : t, wer: nach ? txt(e.rec.pruefer) || txt(e.rec.wer) : txt(e.rec.wer), was: nach ? LN_TAT[e.rec.st] || "geprüft" : "eingereicht" }; }).filter((y) => tagVon(y.am) && (!x.f.person || [y.e.rec.wer, y.e.rec.pruefer].some((n) => gleicherName(txt(n), x.f.person)))).sort((a, b) => b.am.localeCompare(a.am));   // A1 26.12 : « am LN von Piet » nannte die aller anderen
  const wo = x.f.baustelle ? ` für ${x.f.baustelle}` : "", z = (y) => `${y.e.title}, ${tagWort(y.e.iso)}: ${y.was} von ${y.wer || "einem Konto ohne Namen"}, ${zeitpunkt(y.am)}`;
  return l.length ? satz(`Zuletzt hat ${l[0].wer || "ein Konto ohne Namen"} einen Leistungsnachweis${wo} ${l[0].was}: ${l[0].e.title}, ${tagWort(l[0].e.iso)}, am ${zeitpunkt(l[0].am)}.`, l.slice(1).map((y) => ({ text: z(y), ziel: LNZ })), { ziel: LNZ, max: 6, grenze: "Gesehen ist der geladene Plan." }) : satz(`Im geladenen Plan ist noch kein Leistungsnachweis${wo}${x.f.person ? ` von ${x.f.person}` : ""} eingegangen.`, [], { ziel: LNZ });
}
/** Zweimal dasselbe Blatt : dieselbe Vorlage für dieselbe Baustelle und dieselbe Zeit, dieselbe LN-Nummer, oder dieselbe Datei unter zwei Uploads. */
function lnDoppelt(x) {
  const D = new Map(); for (const d of liste(x.q.lnMagazin.dokumente)) { if (/ersetzt|storn|gelöscht|geloescht|archiv/i.test(txt(d.zustand))) continue; const w = txt(d.wurzel) || txt(d.id), a = D.get(w); if (!a || (d.version || 1) > (a.version || 1)) D.set(w, d); }
  const je = new Map(), dazu = (k, e) => je.set(k, [...(je.get(k) || []), e]), wann = (d) => (d.zeitraum && txt(d.zeitraum.von) ? `${datum(d.zeitraum.von)}${txt(d.zeitraum.bis) && d.zeitraum.bis !== d.zeitraum.von ? ` bis ${datum(d.zeitraum.bis)}` : ""}` : "");
  for (const d of D.values()) { if (txt(d.lnNummer)) dazu(`n|${txt(d.lnNummer)}`, { was: `LN-Nummer ${txt(d.lnNummer)}`, id: d.id }); else if (txt(d.baustelle) && wann(d)) dazu(`d|${txt(d.vorlage)}|${txt(d.baustelle)}|${txt(d.anr)}|${wann(d)}`, { was: `${txt(d.baustelle)}, ${wann(d)}`, id: d.id }); }
  for (const e of tage(x, x.weeks)) if (e.rec && !e.gedecktVon && txt(e.fname) && txt(e.fileId)) dazu(`f|${txt(e.fname).toLowerCase()}`, { was: `Datei „${txt(e.fname)}“`, id: e.fileId, tag: `${e.title}, ${datum(e.iso)}` });
  const l = [...je.values()].map((g) => [...new Map(g.map((e) => [e.id, e])).values()]).filter((g) => g.length > 1);
  return satz(l.length ? `${zahlWort(l.length, "Leistungsnachweis ist", "Leistungsnachweise sind")} vermutlich doppelt da.` : "Nein, kein Leistungsnachweis ist doppelt da.", l.map((g) => ({ text: `${g[0].was}: ${g.length}-mal${g[0].tag ? ` (${g.map((e) => e.tag).join(" und ")})` : ""}`, ziel: LNZ })), { ziel: LNZ, max: 20, grenze: "Verglichen sind Baustelle und Zeitraum, LN-Nummer und Dateiname. Den Inhalt der Dateien vergleiche ich nicht." });
}
/** « Welche LV-Positionen hat das Projekt … » : das genannte Projekt, dann der Leser von gestern ; ohne Namen jedes Projekt mit seiner Zahl. */
function lvPositionen(x, L) {
  const P = lebend(x.q.projekteListe.projekte), roh = ` ${txt(x.f.roh || x.f.text).toLowerCase()} `, da = (n) => txt(n).length > 2 && roh.includes(txt(n).toLowerCase()), kurz = (n) => txt(n).split(/\s+/u)[0].length > 4 && !/^(?:projekt|kunde|bahnhof|strecke|gleis|tunnel|brücke|baustelle)$/iu.test(txt(n).split(/\s+/u)[0]) && da(txt(n).split(/\s+/u)[0]);
  const p = P.find((q) => da(projektName(q))) || P.find((q) => [...liste(q.baustellen), q.kunde].some((n) => da(n) || (x.f.baustelle && gleicherName(n, x.f.baustelle)))) || P.find((q) => [projektName(q), ...liste(q.baustellen)].some(kurz)), eins = p || (P.length === 1 ? P[0] : null);
  if (eins) return L.leser({ ...x, f: { ...x.f, text: `lv 〔${projektName(eins)}〕` } });
  const l = P.map((q) => ({ q, n: liste(q.lose).reduce((s, los) => s + liste(los && los.positionen).length, 0) })), mit = l.filter((e) => e.n), genannt = /projekt\s+(?!im|in|haben|mit)\p{L}/iu.test(roh);
  return satz(`${genannt ? "Dieses Projekt finde ich nicht. " : ""}${mit.length ? `${zahlWort(mit.length, "Projekt hat", "Projekte haben")} ein LV mit Positionen.` : "In keinem Projekt ist ein LV mit Positionen eingetragen."}`, l.map((e) => ({ text: `${projektName(e.q)}: ${e.n ? zahlWort(e.n, "Position", "Positionen") : "kein LV mit Positionen"}`, ziel: PRO })), { ziel: PRO, max: 20, ...(l.length ? { grenze: "Nenne mir ein Projekt, dann zeige ich seine Positionen." } : {}) });
}
export const TEAM_NEU = [["plan-f8", { team: teamDa, teamzeit: teamZeit }], ["fg-f1", { team: teamAuto }], ["pers-f32", { mofr: montagFreitag }], ["ln-f4", { letzter: lnLetzter, doppelt: lnDoppelt }], ["pro-f14", { positionen: lvPositionen }]];
