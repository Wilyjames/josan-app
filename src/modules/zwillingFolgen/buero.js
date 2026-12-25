// ============================================================
//  25.12.2026 (A6) — DIE FOLGEN VOR JEDER GESTE · PERSONALAKTE UND SCHULUNGEN. PUR.
//  Ein Nachweis geht weg, wird angezweifelt oder Pflicht ; eine Funktion fällt weg ; eine Schulung liegt auf einer Schicht : die Zeile von SMART-2 sagt es VOR dem Druck, mit der besten Lösung.
//  Nichts wird hier neu geurteilt : die Sperre ist `maPlanbar` (die Tür des Wochenplans), an dem Tag jeder Schicht und für ihre Funktion ; die Schulung ist `schulungSchichtKonflikte`.
//  Keine Gesundheitsdaten : der Name eines Nachweises steht nicht in diesen Sätzen, der Schirm nennt ihn selbst. `null` : nicht gelesen, die Zeile schweigt.
// ============================================================
import { maPlanbar, funktionenWirksam, dokumentPruefung, istVoraussetzung, tageBis } from "../verwaltung/logic.js";
import { schulungSchichtKonflikte, schulungZeitraum } from "../verwaltung/schulungPose.js";
import { funktionsCode, funktionsLabel, mitStandardFunktion } from "../../lib/funktionen.js";
import { gleicherName, euro } from "../../lib/format.js";
import { monthLabel } from "../../lib/dates.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x == null ? "" : x).trim();
const viele = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
/** « Mo 28.12. » */
export const tagWort = (iso) => `${TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const zeile = (e) => `${tagWort(e.datum)}${e.von && e.bis ? ` ${e.von}–${e.bis}` : ""}${e.baustelle ? `, ${e.baustelle}` : ""}`, ohnePunkt = (s) => s.replace(/\.$/u, "");
const teile = (l, mitName = false) => l.slice(0, 6).map((e, i) => ({ key: `s${i}`, label: mitName ? e.name : tagWort(e.datum), text: mitName ? zeile(e) : zeile(e).replace(/^\S+ \S+ ?,? ?/u, "") || "Schicht" })).concat(l.length > 6 ? [{ key: "mehr", label: "", text: `und ${l.length - 6} weitere` }] : []);
const sicht = (x) => ({ art: "folgen", teile: [], dazu: [], wer: [], kosten: "", nichtGelesen: [], ...x }), ruhig = (satz) => ({ art: "ruhig", satz });

/** Die geplanten Schichten dieser Personen ab heute ; eine Zeile ohne Nummer zählt nur, wenn der Name eindeutig ist. */
export function schichtenVon(einsaetze, leute, heute, ids = null) {
  const L0 = L(leute), aus = []; for (const e of L(einsaetze)) {
    if (!e.datum || e.datum < heute || (e.wirk && e.wirk.zaehlt === false)) continue; let id = txt(e.maId);
    if (!id) { const g = L0.filter((m) => gleicherName(m.name, e.name)); if (g.length !== 1) continue; id = txt(g[0].id); }
    if (ids && !ids.includes(id)) continue; aus.push({ id, name: txt((L0.find((m) => txt(m.id) === id) || {}).name || e.name), funktion: txt(e.funktion), zweit: txt(e.zweitfunktion), datum: e.datum, von: txt(e.von), bis: txt(e.bis), baustelle: txt(e.baustelle) });
  }
  return aus.sort((a, b) => a.datum.localeCompare(b.datum) || a.name.localeCompare(b.name, "de"));
}
/** Die Funktionen, nach denen die Tür des Wochenplans fragt (darfEingeplantWerden) : die der Schicht, sonst die der Person, sonst Helfer. */
const fnVon = (A, e) => (e.funktion ? [...new Set([e.funktion, e.zweit].filter(Boolean))] : mitStandardFunktion(funktionenWirksam(L(A.leute).find((m) => txt(m.id) === e.id) || { id: e.id }, A.maFunktionen || {})));
const offen = (A, id, e) => maPlanbar(L(A.maDokumente).filter((d) => txt(d.mitarbeiterId) === id && !d.deletedAt), L(A.dokumentTypen), fnVon(A, e), e.datum, A.einstellungen || null, { maId: id }).planbar;
const hat = (A, id, typId, datum) => L(A.maDokumente).some((d) => !d.deletedAt && txt(d.mitarbeiterId) === id && d.typId === typId && (!d.ablaufAm || tageBis(d.ablaufAm, datum) >= 0) && dokumentPruefung(d) === "geprueft");

/** Der Vergleich : welche Schichten danach zu sind, wieder frei, oder ohne gültigen Nachweis weiterlaufen (Sperre aus). */
export function vergleich({ vorher, nachher, schichten, typId = "" }) {
  const zu = [], auf = [], ohne = []; for (const e of schichten) {
    const a = offen(vorher, e.id, e), b = offen(nachher, e.id, e); if (a && !b) zu.push(e); else if (!a && b) auf.push(e);
    else if (a && b && typId) { const t = L(vorher.dokumentTypen).find((x) => x.id === typId); if (t && istVoraussetzung(t, fnVon(vorher, e)) && hat(vorher, e.id, typId, e.datum) && !hat(nachher, e.id, typId, e.datum)) ohne.push(e); }
  }
  return { zu, auf, ohne };
}
const stueck = (maId, typId, name) => ({ ursache: "nachweis", dinge: [{ id: `nachweis_laeuft_ab:dokument:${maId}:${typId}`, name, namen: [name] }] });

/** Ein Nachweis geht weg (`weg`), gilt nicht mehr als geprüft (`zweifel`), wird geprüft (`geprueft`) oder kommt neu dazu (`neu`). */
export function dokumentSicht(S, { was, dokument = {}, maId = "", heute }) {
  const id = txt(maId || dokument.mitarbeiterId), ma = L(S.leute).find((m) => txt(m.id) === id); if (!ma || !S.einsaetze) return null; const name = txt(ma.name), typId = txt(dokument.typId), alle = L(S.maDokumente);
  const docs = was === "weg" ? alle.filter((d) => d.id !== dokument.id) : was === "neu" ? [...alle, { id: "neu", mitarbeiterId: id, typId, ablaufAm: dokument.ablaufAm || null, pruefung: { status: "geprueft" } }] : alle.map((d) => (d.id === dokument.id ? { ...d, pruefung: { ...(d.pruefung || {}), status: was === "geprueft" ? "geprueft" : "ungueltig" } } : d));
  const schichten = schichtenVon(S.einsaetze, S.leute, heute, [id]), V = vergleich({ vorher: S, nachher: { ...S, maDokumente: docs }, schichten, typId });
  if (V.zu.length || V.ohne.length) {
    const l = V.zu.length ? V.zu : V.ohne, erst = zeile(l[0]);
    return sicht({ zahl: viele(l.length, "Schicht", "Schichten"), was: V.zu.length ? `${l.length === 1 ? "ist" : "sind"} für ${name} dann gesperrt, zuerst ${ohnePunkt(erst)}` : `von ${name} ${l.length === 1 ? "läuft" : "laufen"} dann ohne gültigen Nachweis, zuerst ${ohnePunkt(erst)}. Die Sperre dafür ist aus, die Planung bleibt`,
      loesung: { da: true, satz: "Beste Lösung: den neuen Nachweis gleich anfordern." }, teile: teile(l), loesen: stueck(id, typId, name) });
  }
  if (V.auf.length) return { wirkt: true, ...ruhig(`Damit ${V.auf.length === 1 ? "ist" : "sind"} ${viele(V.auf.length, "Schicht", "Schichten")} von ${name} wieder erlaubt, zuerst ${ohnePunkt(zeile(V.auf[0]))}.`) };
  if (!schichten.length) return ruhig(`${name} hat ab heute keine geplante Schicht. Im Plan ändert sich nichts.`);
  return ruhig(schichten.every((e) => offen(S, id, e)) ? `Die Planung bleibt: ${name} darf ${schichten.length === 1 ? "die geplante Schicht" : `alle ${schichten.length} geplanten Schichten`} weiter machen.` : `Für ${schichten.length === 1 ? "die geplante Schicht" : `die ${schichten.length} geplanten Schichten`} von ${name} ändert sich nichts.`);
}

/** Ein Dokumenttyp wird Pflicht, ist es nicht mehr, oder geht weg : für alle Personen. */
export function typSicht(S, { typId, nachher, heute, funktion = "" }) {
  if (!S.einsaetze) return null; const typen = nachher ? L(S.dokumentTypen).map((t) => (t.id === typId ? nachher : t)) : L(S.dokumentTypen).filter((t) => t.id !== typId), code = (f) => funktionsCode(f) || txt(f), schichten = schichtenVon(S.einsaetze, S.leute, heute).filter((e) => !funktion || fnVon(S, e).some((f) => code(f) === code(funktion))), V = vergleich({ vorher: S, nachher: { ...S, dokumentTypen: typen }, schichten });   // `funktion` : nur diese Zelle der Plansperre ändert sich, also nur ihre Schichten
  const leute = (l) => [...new Map(l.map((e) => [e.id, e])).values()];
  if (V.zu.length) { const p = leute(V.zu); return sicht({ zahl: viele(V.zu.length, "Schicht", "Schichten"), was: `von ${viele(p.length, "Person", "Personen")} ${V.zu.length === 1 ? "ist" : "sind"} dann gesperrt, zuerst ${p[0].name} am ${ohnePunkt(zeile(p[0]))}`, loesung: { da: true, satz: "Beste Lösung: diese Nachweise zuerst anfordern." }, teile: teile(p, true), loesen: { ursache: "nachweis", dinge: p.map((e) => stueck(e.id, typId, e.name).dinge[0]) } }); }
  if (V.auf.length) return ruhig(`Dann ${V.auf.length === 1 ? "ist" : "sind"} ${viele(V.auf.length, "Schicht", "Schichten")} von ${viele(leute(V.auf).length, "Person", "Personen")} nicht mehr gesperrt, auch ohne diesen Nachweis.`);
  const neu = nachher && typen.find((t) => t.id === typId), ohne = neu ? leute(schichten.filter((e) => istVoraussetzung(neu, fnVon(S, e)) && !hat(S, e.id, typId, e.datum))) : [];
  const frei = (e) => offen({ ...S, dokumentTypen: typen }, e.id, e), zuSchon = ohne.filter((e) => !frei(e)).length;   // wer schon gesperrt ist (anderer Grund), dem sagt niemand « die Planung bleibt »
  if (ohne.length) return sicht({ zahl: viele(ohne.length, "Person", "Personen"), was: `mit geplanter Schicht ${ohne.length === 1 ? "hat" : "haben"} diesen Nachweis noch nicht. ${!zuSchon ? "Ein fehlender Nachweis sperrt heute nicht, die Planung bleibt" : zuSchon === ohne.length ? `${ohne.length === 1 ? "Diese Person ist" : "Diese Personen sind"} schon aus einem anderen Grund gesperrt` : `${viele(zuSchon, "Person", "Personen")} davon ${zuSchon === 1 ? "ist" : "sind"} schon aus einem anderen Grund gesperrt, bei den anderen bleibt die Planung`}`, loesung: { da: true, satz: "Beste Lösung: diese Nachweise gleich anfordern." }, teile: teile(ohne, true), loesen: { ursache: "nachweis", dinge: ohne.map((e) => stueck(e.id, typId, e.name).dinge[0]) } });
  return ruhig("Keine geplante Schicht ändert sich dadurch.");
}

/** Funktionen einer Person werden geändert. `behalten` : was die Zeile zurück ins Feld schreibt. */
export function funktionSicht(S, { maId, vorher = [], nachher = [], heute }) {
  if (!S.einsaetze) return null; const id = txt(maId), code = (f) => funktionsCode(f) || txt(f), neu = new Set(nachher.map(code)), weg = [...new Set(vorher.map(code))].filter((c) => !neu.has(c)); if (!weg.length) return null;
  const schichten = schichtenVon(S.einsaetze, S.leute, heute, [id]), l = schichten.filter((e) => weg.includes(code(e.funktion))), name = txt((L(S.leute).find((m) => txt(m.id) === id) || {}).name); if (!l.length) return ruhig("Keine geplante Schicht braucht diese Funktion.");
  const wege = [...new Set(l.map((e) => code(e.funktion)))], worte = wege.map((c) => funktionsLabel(c) || c).join(", ");
  return sicht({ zahl: viele(l.length, "Schicht", "Schichten"), was: `${l.length === 1 ? "ist" : "sind"} mit ${name || "dieser Person"} als ${worte} geplant, zuerst ${ohnePunkt(zeile(l[0]))}`, loesung: { da: true, satz: `Beste Lösung: ${worte} behalten bis nach dem ${ohnePunkt(tagWort(l.at(-1).datum).slice(3))}.` }, teile: teile(l), behalten: wege, knopf: wege.length === 1 ? "Funktion behalten" : "Funktionen behalten" });
}

/** Eine Schulung wird eingetragen. Beste Lösung : der nächste gleich lange Zeitraum (Mo bis Fr), in dem noch nichts geplant ist. */
export function schulungSicht(S, { schulung, heute, weit = 60 }) {
  const z = schulungZeitraum(schulung); if (!z || !S.einsaetze) return null; const sd = { mitarbeiter: L(S.leute) }, stoert = (von, bis) => schulungSchichtKonflikte({ ...schulung, von, bis, datum: "" }, S.einsaetze, sd), l = stoert(z.von, z.bis).filter((k) => k.datum >= heute), maId = txt(schulung.mitarbeiterId);
  const name = txt((sd.mitarbeiter.find((m) => txt(m.id) === maId) || {}).name); if (!l.length) return z.bis < heute ? null : ruhig(maId ? `In dieser Zeit hat ${name || "die Person"} noch keine Schicht. Danach lässt sich an diesen Tagen keine Schicht mehr planen.` : "In dieser Zeit ist noch keine Schicht geplant.");
  const lang = Math.round((Date.parse(z.bis) - Date.parse(z.von)) / 864e5), andere = L(S.schulungen).filter((s) => !s.deletedAt && s.id !== schulung.id && (!txt(s.mitarbeiterId) || !maId || txt(s.mitarbeiterId) === maId)).map(schulungZeitraum).filter(Boolean), weg = L(S.abwesend).filter((a) => maId && txt(a.maId) === maId), frei = L(S.feiertage);
  let neu = null; for (let i = 1; i <= weit && maId; i++) { const von = plus(z.von, i), bis = plus(von, lang), wt = new Date(`${von}T12:00:00Z`).getUTCDay(), we = new Date(`${bis}T12:00:00Z`).getUTCDay(); if (von < heute || (lang < 5 && (wt === 0 || wt === 6 || we === 0 || we === 6 || we < wt))) continue; if ([...andere, ...weg].some((x) => x.von <= bis && (x.bis || x.von) >= von) || frei.some((d) => d >= von && d <= bis) || stoert(von, bis).length) continue; neu = { von, bis }; break; }
  const leute = [...new Set(l.map((k) => k.name))], wann = neu && (neu.von === neu.bis ? tagWort(neu.von) : `${tagWort(neu.von)} bis ${tagWort(neu.bis)}`);
  return sicht({ zahl: viele(l.length, "Schicht", "Schichten"), was: `${l.length === 1 ? "liegt" : "liegen"} in dieser Zeit${maId ? "" : ` bei ${viele(leute.length, "Person", "Personen")}`}, zuerst ${maId ? "" : `${l[0].name} am `}${ohnePunkt(zeile(l[0]))}`, loesung: neu ? { da: true, satz: `Beste Lösung: ${wann}, da ist noch nichts geplant.` } : { da: false, satz: maId ? "In den nächsten Wochen ist kein freier Zeitraum gefunden. Die Schichten brauchen dann Ersatz." : "Diese Schichten brauchen dann Ersatz, oder die Schulung einen anderen Tag." }, teile: teile(l, !maId), ...(neu ? { neu, knopf: `Auf ${tagWort(neu.von)} legen` } : {}) });
}
/** Eine Schulung geht weg. */
export function schulungWegSicht(S, { schulung, heute }) {
  const z = schulungZeitraum(schulung); if (!z) return null; const maId = txt(schulung.mitarbeiterId), name = maId ? txt((L(S.leute).find((m) => txt(m.id) === maId) || {}).name) : "", geld = Number(schulung.kosten) > 0 ? " Ihre Kosten zählen in der Statistik nicht mehr." : ""; if (z.bis < heute) return ruhig(`Die Schulung war schon.${geld || " Im Plan ändert sich nichts."}`);
  const tage = z.von === z.bis ? `am ${ohnePunkt(tagWort(z.von))}` : `vom ${tagWort(z.von)} bis ${ohnePunkt(tagWort(z.bis))}`; return ruhig(`${name || "Das Team"} bekommt die Absage und ist ${tage} wieder planbar.${geld}`);
}

/** Urlaubskonto von Hand : der Rest danach. `vorher`, `nachher` : Rest in Tagen, wie die Tabelle ihn rechnet ; null = nicht gerechnet. */
export function urlaubSicht(S, { name, vorher, nachher }) {
  if (nachher == null) return null; const z = (x) => (Math.round(+x * 100) / 100).toLocaleString("de-DE"), wer = txt(name) || "Die Person"; if (vorher != null && z(vorher) === z(nachher)) return ruhig(`Der Rest von ${wer} bleibt bei ${z(nachher)} Tagen.`);
  return nachher < 0 ? sicht({ zahl: `${z(-nachher)} ${-nachher === 1 ? "Tag" : "Tage"}`, was: `hat ${wer} dann zu viel genommen`, loesung: { da: false, satz: "Bitte Anspruch und Genommen prüfen." } }) : ruhig(`${wer} hat dann noch ${z(nachher)} Tage Rest${vorher == null ? "" : `, heute sind es ${z(vorher)}`}.`);
}
/** Schutzkleidung : der Bestand danach. `weg` : der Artikel geht aus der Liste ; `offen` : bestellte Stück, die noch kommen. */
export function psaSicht(S, { name, bestand = 0, menge = 0, mindest = null, offen = 0, weg = false, storno = false }) {
  const b = +bestand || 0, m = +menge || 0, was = txt(name) || "Der Artikel";
  if (weg) return ruhig(`${b ? `${b} Stück` : "Kein Stück"} ${was} ${b === 1 || !b ? "zählt" : "zählen"} dann nicht mehr im Bestand.${offen > 0 ? ` ${offen} bestellte Stück sind noch unterwegs.` : ""}`);
  const neu = Math.max(0, b + m); if (mindest != null && +mindest > 0 && neu < +mindest) return sicht({ zahl: `${neu} Stück`, was: `${was} ${neu === 1 ? "bleibt" : "bleiben"} dann, das Minimum ist ${+mindest}`, loesung: storno ? { da: true, satz: "Beste Lösung: die Bestellung behalten oder gleich neu bestellen." } : { da: true, satz: `Beste Lösung: ${+mindest - neu} Stück nachbestellen.` } });
  return ruhig(`${was}: danach ${neu} Stück im Bestand, heute ${b}.`);
}
/** Eine Kostenposition geht weg. */
export function kostenSicht(S, { betrag, datum }) {
  const b = Number(betrag); if (!(b > 0)) return ruhig("Die Kosten in der Statistik ändern sich nicht."); const d = txt(datum); return ruhig(`${euro(b)} fehlen dann in den Kosten${/^\d{4}-\d{2}/.test(d) ? ` für ${monthLabel(d.slice(0, 7))}` : ""}. Holst du die Position zurück, zählen sie wieder.`);
}

/** Aus dem Schirm selbst, ohne Lesen. */
export const BUERO_SOFORT = Object.freeze({ urlaub: urlaubSicht, psa: psaSicht, kosten: kostenSicht });
export const BUERO = Object.freeze({ dokument: dokumentSicht, typ: typSicht, funktion: funktionSicht, schulung: schulungSicht, schulung_weg: schulungWegSicht });
