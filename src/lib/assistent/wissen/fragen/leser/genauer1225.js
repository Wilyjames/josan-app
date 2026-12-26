// WILY · DAS GESAGTE DETAIL BLEIBT (S2, 25.12.2026, nach den 80 Fragen der Leitung von Z0) — Zusätze zu Lesern, die es schon gibt.
// Verloren gingen : das Projekt (« Projekt Zwei »), das Jahr, « insgesamt », die Vor-Ort-Meldung vom Plan-Schirm, die Bescheinigung einer Meldung, die noch auf ihre Entscheidung wartet.
// Ohne dieses Detail antwortet der Leser wie bisher. Gerechnet wird mit denselben Funktionen wie auf dem Bildschirm. PUR.
import { aufteilungJeBaustelle, aktivAb } from "../../../../../modules/unterkunft/logic.js"; import { krankMitAU } from "../../../../../modules/abwesenheit/regeln.js";
import { gleicherName } from "../../../../format.js"; import { funktionsCode, funktionsLabel } from "../../../../funktionen.js";
import { projektDer } from "./dinge1224.js"; import { projektName, lebend, sollIst } from "./projekte.js"; import { wortlaut } from "./abfrage1224.js";
import { satz, zahlWort, zeitraum, datum, txt, liste, lebt, euro, einmal, monatWort, schichtenIn, wochenIn, offenePostenMit, istOrt, istPerson, inZeit, tagWort, uhr, plusTage, zahl } from "../werkzeug.js";

const PLAN = { view: "plan" }, PRO = { view: "projekte" }, UK = { view: "unterkunft" }, ABW = { view: "abwesenheiten" };
const gesagt = (x, re) => re.test(` ${wortlaut(x)} `), sagt = (x, m) => txt(x.f.text).includes(m) || txt(x.f.roh).includes(m);
const std = (n) => `${zahl(Math.round(n * 10) / 10, Number.isInteger(Math.round(n * 10) / 10) ? 0 : 1)} Stunden`;
/** Das Projekt, das der Satz nennt, ohne dass eine Baustelle genannt ist. */
const nurProjekt = (x) => (!x.f.baustelle && !x.f.person && x.q.projekteListe && gesagt(x, / (?:projekt\w*|auftrag|ubung) /) ? projektDer(x) : null);
/** Dieselbe Antwort, je Baustelle des Projekts einmal gefragt, der Name des Projekts davor. */
function jeBaustelle(x, lies) {
  const p = nurProjekt(x), B = p ? liste(p.baustellen).map(txt).filter(Boolean) : []; if (!B.length) return null;
  const A = B.map((b) => ({ b, a: lies({ ...x, f: { ...x.f, baustelle: b, kunde: null, auftrag: null, unbekannt: null } }) })).filter((e) => e.a && e.a.kopf); if (!A.length) return null; if (A.length === 1) return { ...A[0].a, kopf: `${projektName(p)}: ${A[0].a.kopf}` };
  return { ...A[0].a, kopf: `${projektName(p)} hat ${B.length} Baustellen: ${B.join(" und ")}. ${A.map((e) => (e.a.kopf.includes(e.b) ? e.a.kopf : `${e.b}: ${e.a.kopf}`)).join(" ")}`, zeilen: A.flatMap((e) => liste(e.a.zeilen).slice(0, 4).map((z) => ({ ...z, text: txt(z.text).includes(e.b) ? z.text : `${e.b}: ${z.text}` }))) };
}
/** « dieses Jahr alles zusammen für die Unterkünfte » : jeder Monat für sich gerechnet, wie auf der Karte, und zusammengezählt. */
function unterkunftJahr(x) {
  const J = x.f.zeit.jahrSpanne, U = x.q.unterkunft || {}; if (!Array.isArray(U.vertraege) || !(J || gesagt(x, / (?:jahr|insgesamt|bisher|bis jetzt) /)) || gesagt(x, / (?:im|pro|je|ganzes|aufs) jahr |jahrlich/)) return null;
  const j = J ? J.von.slice(0, 4) : x.heute.slice(0, 4), bis = j === x.heute.slice(0, 4) ? +x.heute.slice(5, 7) : j < x.heute.slice(0, 4) ? 12 : 0, M = Array.from({ length: bis }, (_, i) => `${j}-${String(i + 1).padStart(2, "0")}`);
  const H = liste(U.liste).filter((u) => lebt(u) && !u.archiviert && istOrt(x, u.baustelle) && (!x.f.haus || gleicherName(u.name, x.f.haus))), ab = (u) => [...U.vertraege.filter((v) => v && !v.deletedAt && v.unterkunftId === u.id).map((v) => txt(v.von).slice(0, 7)), txt(aktivAb(u)).slice(0, 7)].filter(Boolean).sort()[0] || "";
  const l = H.map((u) => { const start = ab(u); return { n: txt(u.name), je: M.filter((mk) => !start || mk >= start).map((mk) => ({ mk, b: +aufteilungJeBaustelle({ unterkunft: u, zuordnungen: U.zuordnungen || [], monat: mk, vertraege: U.vertraege }).betragMonat || 0 })).filter((e) => e.b > 0), start }; }), mit = l.filter((h) => h.je.length), summe = (h) => h.je.reduce((s, e) => s + e.b, 0), ohneAnfang = mit.filter((h) => !h.start);
  if (!mit.length) return satz(`${j}: Für die Unterkünfte sind keine Kosten eingetragen.`, [], { ziel: UK });
  return satz(`${j}${bis < 12 || j === x.heute.slice(0, 4) ? " bis heute" : ""}: ${euro(mit.reduce((s, h) => s + summe(h), 0))} für ${zahlWort(mit.length, "Unterkunft", "Unterkünfte")}, alles zusammen.`, mit.map((h) => ({ text: `${h.n}: ${euro(summe(h))}, ${zahlWort(h.je.length, "Monat", "Monate")}${h.start ? ` seit ${monatWort(h.je[0].mk)}` : ""}`, ziel: UK })), { ziel: UK, grenze: `Miete laut Vertrag oder Karte, jeder angefangene Monat ganz. Der Schirm zeigt einen Monat, die Summe rechne ich.${ohneAnfang.length ? ` Bei ${ohneAnfang.map((h) => h.n).join(", ")} ist kein Beginn eingetragen, dort zählt das ganze Jahr.` : ""}` });
}
const WARTET = ["beantragt", "eingereicht", "offen"];
/** Eine Krankmeldung, die noch auf ihre Entscheidung wartet, mahnt die App nicht ; ob die Bescheinigung da ist, fragt man trotzdem. */
function scheinFehlt(x, lies) {
  const a = lies(x), da = new Set(liste(a && a.zeilen).map((z) => txt(z.text).split(":")[0])), l = liste(x.q.antraege).filter((k) => lebt(k) && k.typ === "krank" && WARTET.includes(txt(k.status)) && !krankMitAU(k) && txt(k.von).slice(0, 10) <= x.heute && istPerson(x, k.name, k.maId || k.mitarbeiterId) && !da.has(txt(k.name)));
  if (!a || a.gemessen === false || !l.length) return a; const zeilen = l.map((k) => ({ text: `${txt(k.name)}: Krankmeldung vom ${datum(k.von)}${k.bis && k.bis !== k.von ? ` bis ${datum(k.bis)}` : ""}, keine Bescheinigung, die Meldung wartet noch auf die Entscheidung`, ziel: ABW })), n = da.size + l.length;
  return { ...a, kopf: x.f.person ? `Nein. Bei ${x.f.person} liegt zur Krankmeldung vom ${datum(l[0].von)} noch keine Bescheinigung vom Arzt.` : `Es ${n === 1 ? "fehlt eine Bescheinigung" : `fehlen ${n} Bescheinigungen`} vom Arzt.`, zeilen: [...liste(a.zeilen), ...zeilen] };
}
/** « hat Piet heute eingestempelt » : keine Schicht, weil er abwesend gemeldet ist. Die Art nur, wo die Seite sie diesem Profil zeigt. */
function warumNichtDa(x, a) {
  if (!x.f.person || !a || !/keine Schicht/u.test(txt(a.kopf))) return a; const tag = x.f.zeit.genannt === "tag" ? x.f.zeit.tag : x.heute, k = liste(x.q.antraege).find((y) => lebt(y) && ["krank", "urlaub", "abwesend"].includes(y.typ) && y.status === "genehmigt" && istPerson(x, y.name, y.maId || y.mitarbeiterId) && txt(y.von).slice(0, 10) <= tag && txt(y.bis || y.von).slice(0, 10) >= tag);
  if (!k) return { ...a, kopf: `${a.kopf} Es gibt auch keine Meldung.` }; const sieht = x.menu.includes("antr") || x.menu.includes("abwesenheiten"), art = sieht && k.typ === "krank" ? "krank gemeldet" : sieht && k.typ === "urlaub" ? "im Urlaub" : "abwesend gemeldet";
  return { ...a, kopf: `Nein, ${x.f.person} hat sich nicht vor Ort gemeldet und ist ${art}, ${datum(k.von)} bis ${datum(k.bis || k.von)}. Eine Schicht ist nicht geplant.` };
}
/** « für welchen Kunden ist Testdorf » : der Kunde des Projekts, das diese Baustelle führt. */
function kundeVomOrt(x) {
  if (!x.f.baustelle || !gesagt(x, / kunden? | auftraggeber | fur wen /) || !x.q.projekteListe) return null; const P = lebend(x.q.projekteListe.projekte).filter((p) => liste(p.baustellen).some((b) => txt(b).toLowerCase() === x.f.baustelle.toLowerCase()));
  if (!P.length) return satz(`${x.f.baustelle} gehört zu keinem Projekt, deshalb steht kein Kunde dabei.`, [], { ziel: PRO }); const K = einmal(P.map((p) => txt(p.kunde)).filter(Boolean));
  return satz(K.length ? `${x.f.baustelle} ist für ${K.join(" und ")}.` : `${x.f.baustelle}: Beim Projekt ist kein Kunde eingetragen.`, P.map((p) => ({ text: `${projektName(p)}${txt(p.pnr) ? ` (${txt(p.pnr)})` : ""}${txt(p.kunde) ? `, ${txt(p.kunde)}` : ""}`, ziel: PRO })), { ziel: PRO });
}
/** « was braucht Übungstal für Funktionen » : was dort je Schicht im Plan steht, besetzt und offen, ab heute. */
function funktionenAm(x) {
  if (!x.f.baustelle) return null; const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 13), wort: "Ab heute" }, je = new Map(), S = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)), O = wochenIn(x, z).flatMap((w) => offenePostenMit(w)).filter((p) => inZeit(p.iso, z) && istOrt(x, p.baustelle));
  const plus = (iso, code, n, frei) => { const k = funktionsCode(code) || txt(code); if (!k) return; const t = je.get(iso) || je.set(iso, new Map()).get(iso), e = t.get(k) || { n: 0, frei: 0 }; e.n += n; e.frei += frei; t.set(k, e); };
  for (const e of S) plus(e.iso, e.funktion, 1, 0); for (const p of O) for (const o of liste(p.offen)) plus(p.iso, o.code, o.anzahl, o.anzahl);
  if (!je.size) return satz(`${x.f.baustelle}: ${z.wort} ist nichts geplant, deshalb weiß ich keine Funktionen.`, [], { ziel: PLAN });
  const max = new Map(); for (const t of je.values()) for (const [k, e] of t) max.set(k, Math.max(max.get(k) || 0, e.n)); const frei = [...je].flatMap(([iso, t]) => [...t].filter(([, e]) => e.frei).map(([k, e]) => ({ text: `${tagWort(iso)}: ${e.frei} × ${funktionsLabel(k)} ohne Person`, ziel: PLAN })));
  return satz(`${x.f.baustelle} braucht je Tag ${[...max].map(([k, n]) => `${n} × ${funktionsLabel(k)}`).join(" und ")}.`, frei.length ? frei : [{ text: "Alle diese Posten sind besetzt.", ziel: PLAN }], { ziel: PLAN, grenze: "Aus dem Wochenplan: das, was dort je Tag eingeteilt oder offen ist." });
}
/** « wann hat Piet das letzte Mal gearbeitet » : die letzte Schicht bis heute, sonst seit wann der Plan keine kennt. */
function letzteSchicht(x) {
  if (!x.f.person) return null; const E = schichtenIn(x, { von: "2000-01-01", bis: "2099-12-31" }), l = E.filter((e) => istPerson(x, e.name, e.maId)), vor = l.filter((e) => e.iso < x.heute || (e.iso === x.heute)).sort((a, b) => b.iso.localeCompare(a.iso))[0], ab = l.filter((e) => e.iso > x.heute).sort((a, b) => a.iso.localeCompare(b.iso))[0], seit = E.map((e) => e.iso).sort()[0];
  const zeilen = ab ? [{ text: `Nächste Schicht: ${tagWort(ab.iso)}, ${[txt(ab.baustelle), uhr(ab)].filter(Boolean).join(", ")}`, ziel: PLAN }] : [{ text: "Eine kommende Schicht ist nicht geplant.", ziel: PLAN }];
  return satz(vor ? `${x.f.person} hat zuletzt am ${tagWort(vor.iso)} gearbeitet, ${[txt(vor.baustelle), uhr(vor)].filter(Boolean).join(", ")}.` : `${x.f.person} steht seit ${seit ? datum(seit) : "Beginn"} in keinem Wochenplan.`, zeilen, { ziel: PLAN, grenze: "Aus dem Wochenplan, so weit er hier geladen ist." });
}
/** « wie viele Stunden haben wir da schon drauf » : alles bis gestern, nicht nur dieser Monat. */
function stundenGesamt(x) {
  if (x.f.person || x.f.zeit.genannt || !gesagt(x, / (?:schon|insgesamt|bisher|bis jetzt|bislang|alles zusammen|gesamt) /) || !gesagt(x, / (?:stunden|std) /)) return null; const p = x.f.baustelle ? null : nurProjekt(x); if (!x.f.baustelle && !p) return null;
  if (p) { const h = sollIst(x, p); return satz(`${projektName(p)}: bisher ${std(h.ist || 0)}${h.soll ? ` von ${std(h.soll)}` : ""}.`, [], { ziel: PRO, grenze: "Gezählt sind die Stunden im Wochenplan bis heute." }); }
  const E = schichtenIn(x, { von: "2000-01-01", bis: plusTage(x.heute, -1) }).filter((e) => istOrt(x, e.baustelle) && (!e.wirk || e.wirk.zaehlt)), n = E.reduce((s, e) => s + (Number(e.net) || 0), 0) / 60, ab = E.map((e) => e.iso).sort()[0];
  return satz(E.length ? `${x.f.baustelle}: bis gestern ${std(n)} in ${zahlWort(E.length, "Schicht", "Schichten")}, seit ${datum(ab)}.` : `${x.f.baustelle}: Bis gestern ist keine Stunde im Plan.`, [], { ziel: PLAN, grenze: "Aus dem Wochenplan, ohne Pausen, so weit er hier geladen ist." });
}
/** « Mängel oder einen Unfall » : beide Hälften. */
function mitMangel(x, a) {
  if (!gesagt(x, / (?:mangel|mangeln|abweichung\w*|beanstandung\w*) /) || !a || !Array.isArray(x.welt.abweichungen)) return a; const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = x.welt.abweichungen.filter((n) => n && !n.deletedAt && (!x.f.baustelle || txt(n.baustelle || (n.ziel || {}).bezeichnung).toLowerCase().includes(x.f.baustelle.toLowerCase())) && (!z || inZeit(txt(n.erfasstAm), z)));
  return { ...a, kopf: `${l.length ? `${zahlWort(l.length, "Mangel ist", "Mängel sind")} erfasst` : "Kein Mangel ist erfasst"}${x.f.baustelle ? ` für ${x.f.baustelle}` : ""}. ${a.kopf}`, zeilen: [...l.map((n) => ({ text: `${txt(n.titel)}: ${txt(n.baustelle)}, ${datum(n.erfasstAm)}`, ziel: { view: "abweichungen" } })), ...liste(a.zeilen)] };
}
/** « wer hat am meisten in Musterstadt gearbeitet », « wer ist unser bester Mann » : die Stunden je Person bis gestern. Wer gut ist, sagt keine Zahl ; Wily bewertet niemanden. */
function meisteStunden(x) {
  const best = sagt(x, "#bester"); if (x.f.person || !(best || sagt(x, "#meiste"))) return null;
  const z = x.f.zeit.genannt ? zeitraum(x.f) : null, bis = z && z.bis < x.heute ? z.bis : plusTage(x.heute, -1), m = new Map();
  for (const e of schichtenIn(x, { von: z ? z.von : "2000-01-01", bis })) if (txt(e.name) && istOrt(x, e.baustelle) && (!e.wirk || e.wirk.zaehlt)) { const t = m.get(txt(e.name)) || { h: 0, n: 0 }; t.h += (Number(e.net) || 0) / 60; t.n += 1; m.set(txt(e.name), t); }
  const r = [...m].map(([name, t]) => ({ name, ...t })).sort((a, b) => b.h - a.h || a.name.localeCompare(b.name)), wo = `${x.f.baustelle ? `${x.f.baustelle}, ` : ""}${z ? z.wort : "bis gestern"}`, vor = best ? "Wer der Beste ist, bewerte ich nicht. " : "";
  if (!r.length) return satz(`${vor}${wo}: Niemand hat dort eine Schicht im Plan.`, [], { ziel: PLAN }); const oben = r.filter((e) => Math.abs(e.h - r[0].h) < 0.05).map((e) => e.name);
  return satz(`${vor}${wo[0].toUpperCase()}${wo.slice(1)}: Am meisten gearbeitet ${oben.length > 1 ? "haben" : "hat"} ${oben.length > 1 ? `${oben.slice(0, -1).join(", ")} und ${oben.at(-1)}` : oben[0]}, ${oben.length > 1 ? "je " : ""}${std(r[0].h)} in ${zahlWort(r[0].n, "Schicht", "Schichten")}.`, r.map((e) => ({ text: `${e.name}: ${std(e.h)}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: "Aus dem Wochenplan, ohne Pausen." });
}
/** « wie lange arbeiten wir schon in Testdorf » : der erste Tag dort und wie viele Arbeitstage seitdem. */
function seitWannDort(x) {
  if (!x.f.baustelle || !sagt(x, "#seitwann")) return null; const l = [...new Set(schichtenIn(x, { von: "2000-01-01", bis: x.heute }).filter((e) => istOrt(x, e.baustelle) && (!e.wirk || e.wirk.zaehlt)).map((e) => e.iso))].sort();
  return l.length ? satz(`${x.f.baustelle}: seit ${datum(l[0])}, bis heute ${zahlWort(l.length, "Arbeitstag", "Arbeitstage")}.`, [], { ziel: PLAN, grenze: "Aus dem Wochenplan, so weit er hier geladen ist." }) : satz(`${x.f.baustelle}: Bis heute war dort keine Schicht im Plan.`, [], { ziel: PLAN });
}
/** « welche Schicht ist die längste », « wer arbeitet am längsten » : nach der Uhr, ohne die Pause. */
function laengsteSchicht(x) {
  if (!sagt(x, "#laengste")) return null; const z = zeitraum(x.f), l = schichtenIn(x, z).filter((e) => txt(e.name) && +e.net > 0 && istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)).sort((a, b) => b.net - a.net || a.iso.localeCompare(b.iso)); if (!l.length) return satz(`${z.wort}: Es ist keine Schicht mit Uhrzeit geplant.`, [], { ziel: PLAN });
  const o = l.filter((e) => +e.net === +l[0].net), alle = o.length === l.length;
  return satz(alle && l.length > 1 ? `${z.wort}: Alle ${l.length} Schichten sind gleich lang, je ${std(l[0].net / 60)}.` : `${z.wort}: Die längste Schicht hat ${std(l[0].net / 60)}: ${txt(o[0].name)}, ${tagWort(o[0].iso)}, ${txt(o[0].baustelle)}.${o.length > 1 ? ` Gleich lang: ${zahlWort(o.length - 1, "weitere Schicht", "weitere Schichten")}.` : ""}`, alle ? [] : o.slice(0, 8).map((e) => ({ text: `${tagWort(e.iso)}: ${txt(e.name)}, ${txt(e.baustelle)}, ${uhr(e)}`, ziel: PLAN })), { ziel: PLAN, grenze: "Aus dem Wochenplan, ohne Pausen." });
}
/** « was kostet uns ein Tag in Musterstadt » : dieselben Kosten wie auf der Seite, geteilt durch die Arbeitstage dort. */
function kostenJeTag(x, a) {
  if (!a || !x.f.baustelle || !gesagt(x, / (?:ein|einen|pro|je|jeder|jeden|am) (?:arbeits)?tag /) || !gesagt(x, / (?:kost\w*|teuer) /)) return a; const m = /(-?[\d.]+,\d\d) €/u.exec(txt(a.kopf)), j = /(\d{4})/u.exec(txt(a.kopf)); if (!m || !j || !x.q.plan) return a;
  const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: `${j[1]}-01-01`, bis: x.heute }, T = new Set(schichtenIn(x, { von: z.von, bis: z.bis < x.heute ? z.bis : x.heute }).filter((e) => istOrt(x, e.baustelle) && (!e.wirk || e.wirk.zaehlt)).map((e) => e.iso)).size, k = Number(m[1].replace(/\./gu, "").replace(",", ".")); if (!T || !(k > 0)) return a;
  return { ...a, kopf: `${x.f.baustelle}: im Schnitt ${euro(k / T)} am Tag.`, kern: undefined, zeilen: [{ text: `${txt(a.kopf)}`, ziel: { view: "rentab" } }, { text: `${zahlWort(T, "Arbeitstag", "Arbeitstage")} im Plan`, ziel: PLAN }, ...liste(a.zeilen)], grenze: `Alle bekannten Kosten, geteilt durch die Tage mit Schicht.${a.grenze ? ` ${txt(a.grenze)}` : ""}` };
}
/** « wem gehört das Projekt Übung Zwei » : zuerst der Kunde, dann der Rest der Karte. */
function kundeZuerst(x, a) {
  if (!a || !gesagt(x, / (?:wem gehört|wem gehort|für wen|fur wen|welcher kunde|welchen kunden|wer ist der kunde|auftraggeber) /)) return a; const k = liste(a.zeilen).map((z) => (/^Kunde: (.+)$/u.exec(txt(z.text)) || [])[1]).find(Boolean), p = (/^(Projekt [^:]+):/u.exec(txt(a.kopf)) || [])[1]; if (!k || !p) return a;
  return { ...a, kopf: `${p} ist für ${k}.`, kern: undefined, zeilen: [{ text: txt(a.kopf), ziel: { view: "projekte" } }, ...liste(a.zeilen).filter((z) => !/^Kunde: /u.test(txt(z.text)))] };
}
const ZUSATZ = {
  "frei-f5": (x, lies) => kundeZuerst(x, lies(x)),
  "wi-f35": (x, lies) => kostenJeTag(x, lies(x)),
  "wi-f1": (x, lies) => jeBaustelle(x, lies) || lies(x),
  "wi-f2": (x, lies) => jeBaustelle(x, lies) || lies(x),
  "unt-f10": (x, lies) => unterkunftJahr(x) || lies(x),
  "pers-f22": scheinFehlt,
  "plan-f22": (x, lies) => warumNichtDa(x, lies(x)),
  "pro-f10": (x, lies) => kundeVomOrt(x) || lies(x),
  "plan-f23": (x, lies) => (sagt(x, "#brauchtort") && funktionenAm(x)) || lies(x),
  "nb-f1": (x, lies) => letzteSchicht(x) || lies(x),
  "plan-f40": (x, lies) => laengsteSchicht(x) || seitWannDort(x) || meisteStunden(x) || stundenGesamt(x) || lies(x),
  "pro-f3": (x, lies) => stundenGesamt(x) || lies(x),
  "qm-f10": (x, lies) => mitMangel(x, lies(x)),
};
const GERN = { "wi-f1": ["projekteListe"], "wi-f2": ["projekteListe"], "plan-f22": ["antraege"], "pro-f10": ["projekteListe"], "plan-f40": ["projekteListe"], "wi-f35": ["plan"] };
export const mitGenauer = (alle) => Object.fromEntries(Object.entries(ZUSATZ).filter(([id]) => alle[id]).map(([id, z]) => { const L = alle[id]; return [id, { ...L, ...(GERN[id] ? { gern: [...new Set([...(L.gern || []), ...GERN[id].filter((n) => !(L.braucht || []).includes(n))])] } : {}), leser(x) { return z(x, (y) => L.leser.call(L, y)); } }]; }));
