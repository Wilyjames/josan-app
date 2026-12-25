// ============================================================
//  25.12.2026 (A6) — DIE FOLGEN VOR JEDER GESTE · LOHN. PUR.
//  Vor « Freigeben », « Abziehen », « Satz speichern » sagt eine Zeile, was sich für die Person und für den Monat ändert. Kein eigener Lohn : die Zahlen kommen vom Schirm selbst oder aus dem Lohn-Monat (kette1223/lesen.js).
//  Beträge je Person nur, wenn die Kette sie schon gibt (`jePerson`). `null` : nicht gelesen, die Zeile schweigt.
// ============================================================
import { euro } from "../../lib/format.js";
import { monthLabel } from "../../lib/dates.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), txt = (x) => String(x == null ? "" : x).trim(), r2 = (x) => Math.round((+x || 0) * 100) / 100;
const mon = (m) => (/^\d{4}-\d{2}/.test(txt(m)) ? monthLabel(txt(m).slice(0, 7)) : ""), std = (x) => `${r2(x).toLocaleString("de-DE")} ${Math.abs(r2(x)) === 1 ? "Stunde" : "Stunden"}`;
const ruhig = (satz) => ({ art: "ruhig", satz }), sicht = (x) => ({ art: "folgen", teile: [], dazu: [], wer: [], kosten: "", nichtGelesen: [], ...x });
const loehne = (n) => `${n} ${n === 1 ? "Lohn" : "Löhne"}`, kurz = (l, max = 4) => l.slice(0, max).join(", ") + (l.length > max ? ` und ${l.length - max} weitere` : "");
const zeile = (rows, { maId, name }) => L(rows).find((A) => txt(maId) && txt(A.maId) === txt(maId)) || L(rows).find((A) => !txt(A.maId) && txt(name) && txt(A.name) === txt(name)) || null;

/** Ein Lohn wird frei. `frei` : schon frei, ohne diesen ; `alle` : Löhne des Monats. */
export function freigabeSicht({ frei, alle, monat }) {
  const n = +frei + 1, rest = +alle - n; if (!(alle > 0) || rest < 0) return null;
  return ruhig(rest ? `Danach ${n === 1 ? "ist" : "sind"} ${n} von ${+alle} Löhnen im ${mon(monat)} frei. ${rest === 1 ? "Einer fehlt" : `${rest} fehlen`} dann noch für die DATEV-Datei.` : `Damit sind alle ${loehne(+alle)} im ${mon(monat)} frei. Als Nächstes kommen die DATEV-Datei und der Abschluss.`);
}
/** Eine oder mehrere Freigaben gehen zurück. `frei` : heute frei. */
export function ruecknahmeSicht({ namen = [], frei, alle, monat }) {
  const n = L(namen).length, bleibt = Math.max(0, +frei - n); if (!n || !(alle > 0)) return null;
  return ruhig(`${n === 1 ? `${namen[0]} fehlt` : `${loehne(n)} fehlen`} dann in der DATEV-Datei für ${mon(monat)}, bis der Lohn wieder frei ist. Frei ${bleibt === 1 ? "bleibt" : "bleiben"} ${bleibt} von ${+alle}.`);
}
/** DATEV, solange Löhne nicht frei sind. Beste Lösung : die fertigen zuerst freigeben (« Der Zwilling löst »). */
export function datevSicht({ ohne = [], alle, monat }) {
  const l = L(ohne); if (!l.length) return null; const namen = l.map((p) => p.name);
  return sicht({ zahl: loehne(l.length), was: `von ${+alle} ${l.length === 1 ? "fehlt" : "fehlen"} dann in der Datei für ${mon(monat)}: ${kurz(namen)}`, loesung: { da: true, satz: "Beste Lösung: zuerst freigeben, dann die Datei." }, teile: namen.slice(0, 8).map((n, i) => ({ key: `p${i}`, label: n, text: "noch nicht freigegeben" })),
    loesen: { ursache: "lohn", dinge: l.filter((p) => txt(p.maId)).map((p) => ({ id: `lohnperson:${p.maId}`, name: p.name, namen: [p.name], jeId: { bereit: true } })) } });
}
/** Der Monat wird abgeschlossen. `ohne` : Löhne, die noch nicht frei sind ; danach geht das erst wieder, wenn der Monat offen ist. */
export function abschlussSicht({ ohne = [], alle, monat }) {
  const l = L(ohne); if (!(alle > 0)) return null; if (!l.length) return ruhig(`Alle ${loehne(+alle)} im ${mon(monat)} sind frei. Der Monat geht vollständig in den Abschluss.`); const s = datevSicht({ ohne: l, alle, monat });
  return { ...s, was: `von ${+alle} ${l.length === 1 ? "ist" : "sind"} noch nicht frei: ${kurz(l.map((p) => p.name))}. Nach dem Abschluss geht das erst wieder, wenn der Monat offen ist`, loesung: { da: true, satz: "Beste Lösung: zuerst freigeben, dann abschließen." } };
}
/** Ein Fall wird für den Lohn frei (`auf` falsch) oder wieder geöffnet. `offen` : Fälle, die den Monat HEUTE halten. */
export function klaerungSicht({ offen, monat, auf = false }) {
  if (offen == null) return null; const n = auf ? +offen + 1 : Math.max(0, +offen - 1);
  if (auf) return ruhig(`Der Fall hält den Abschluss von ${mon(monat)} dann wieder auf. Offen ${n === 1 ? "ist dann 1 Fall" : `sind dann ${n} Fälle`}.`);
  return ruhig(n ? `Danach ${n === 1 ? "hält noch 1 offener Fall" : `halten noch ${n} offene Fälle`} den Abschluss von ${mon(monat)} auf.` : `Das ist der letzte offene Fall im ${mon(monat)}. Danach hält keine Klärung mehr den Abschluss auf.`);
}
/** Urlaubsanspruch : gekürzt oder nicht. */
export function kuerzungSicht({ anspruch, tage, name }) {
  if (anspruch == null || txt(anspruch) === "") return sicht({ zahl: "", was: `Der Urlaubsanspruch von ${txt(name) || "dieser Person"} ist nicht eingetragen. Ohne ihn lässt sich keine Kürzung rechnen`, loesung: { da: true, satz: "Beste Lösung: zuerst den Anspruch in der Verwaltung eintragen." } });
  const a = Number(anspruch), t = Number(txt(tage).replace(",", ".")); if (!Number.isFinite(a) || !Number.isFinite(t) || !(a > 0) || t < 0) return null; const z = (x) => r2(x).toLocaleString("de-DE");
  return t > a ? sicht({ zahl: `${z(t)} Tage`, was: `sind mehr als der ganze Anspruch von ${z(a)} Tagen`, loesung: { da: false, satz: "Bitte die Tage prüfen." } }) : ruhig(`Mit der Kürzung hat ${txt(name) || "die Person"} dieses Jahr ${z(a - t)} statt ${z(a)} Urlaubstage.`);
}
/** AZK-Korrektur : der Stand danach. `stunden` mit Vorzeichen ; `zurueck` : diese Korrektur fällt weg. */
export function azkSicht({ saldo, stunden, zurueck = false }) {
  const s = Number(saldo), h = Number(txt(stunden).replace(",", ".")); if (saldo == null || !Number.isFinite(s) || !txt(stunden) || !Number.isFinite(h) || !h) return null; const neu = r2(s + (zurueck ? -h : h));
  return neu < 0 ? sicht({ zahl: std(neu), was: `stehen danach im Stundenkonto, heute sind es ${std(s)}`, loesung: { da: s > 0, satz: s > 0 ? `Beste Lösung: höchstens ${std(s)} abziehen.` : "Das Konto ist dann im Minus." }, ...(s > 0 && !zurueck ? { neu: { stunden: String(-s).replace(".", ",") }, knopf: `${std(s)} abziehen` } : {}) }) : ruhig(`Das Stundenkonto steht danach auf ${std(neu)}, heute sind es ${std(s)}.`);
}
/** Büro-Stunden gehen weg. `summe` : Stunden der Person in diesem Monat, mit diesem Eintrag ; `soll` : Vertrag, wenn bekannt. */
export function bueroWegSicht({ name, stunden, summe, soll = null, fix = false, monat }) {
  if (summe == null) return null; const rest = Math.max(0, r2(+summe - +stunden));
  return ruhig(`${txt(name) || "Die Person"} hat dann im ${mon(monat)} noch ${std(rest)}${+soll > 0 ? ` von ${std(soll)}` : ""} im Büro.${fix ? " Das Fixgehalt bleibt gleich." : ""}`);
}
/** Büro-Stunden kommen dazu. */
export function bueroNeuSicht({ name, stunden, summe, soll = null, fix = false, monat }) {
  if (summe == null || !(+stunden > 0)) return null; const neu = r2(+summe + +stunden), ueber = +soll > 0 ? r2(neu - +soll) : 0;
  return ruhig(`${txt(name) || "Die Person"} hat dann im ${mon(monat)} ${std(neu)}${+soll > 0 ? ` von ${std(soll)}` : ""} im Büro.${ueber > 0 ? ` Das sind ${std(ueber)} mehr als vereinbart.` : ""}${fix ? " Das Fixgehalt bleibt gleich." : ""}`);
}
/** Büro-Kondition : Fixgehalt oder Stundenlohn, ab dem gezeigten Monat. */
export function bueroKonditionSicht({ name, monat, vorher = {}, nachher = {} }) {
  const fix = (k) => (k && k.modus && k.modus !== "stunden" && +k.fixgehalt > 0 ? r2(k.fixgehalt) : 0), a = fix(vorher), b = fix(nachher), wer = txt(name) || "Die Person", zahl = (x) => (x == null || txt(x) === "" ? 0 : r2(x));
  if (a === b) { const v = zahl(vorher && vorher.stundenMonat), n = zahl(nachher && nachher.stundenMonat); return v !== n && n > 0 ? ruhig(`${wer} soll ab ${mon(monat)} ${std(n)} im Monat arbeiten${v ? `, heute sind es ${std(v)}` : ""}. Der Lohn bleibt gleich.`) : null; }
  return ruhig(b ? `${wer} bekommt ab ${mon(monat)} ${euro(b)} fest im Monat${a ? `, heute sind es ${euro(a)}` : " statt Stundenlohn"}.` : `${wer} bekommt ab ${mon(monat)} Stundenlohn, das Fixgehalt von ${euro(a)} fällt weg.`);
}
/** Büro-Monat zu oder wieder auf. */
export function bueroMonatSicht({ stunden, personen, monat, auf = false }) {
  if (!(personen > 0)) return null; const wer = `${std(stunden)} von ${personen} ${personen === 1 ? "Person" : "Personen"} im ${mon(monat)}`;
  return ruhig(auf ? `${wer} ${"sind"} dann wieder änderbar. Schließe den Monat danach neu, sonst fehlt er im Abschluss.` : `${wer} ${"stehen"} dann fest.`);
}

/** Was ein Betrag mit der Auszahlung macht : `betrag` > 0 geht ab, < 0 kommt dazu. `frei` : ist dieser Lohn schon freigegeben. */
export function auszahlungSicht(D, { maId = "", name = "", betrag, monat = "", teilbar = false }) {
  const b = r2(betrag); if (!D || !D.jePerson || !D.res || !b) return null; const m = txt(monat).slice(0, 7); if (m && m !== D.monat) return null;
  if (D.abschluss && D.abschluss[D.monat] && D.abschluss[D.monat].status === "geschlossen") return ruhig(`Der Monat ${mon(D.monat)} ist abgeschlossen und bleibt gleich. Der Betrag kommt in den nächsten offenen Monat.`);
  const A = zeile(D.res.rows, { maId, name }), wer = txt(name) || (A && A.name) || "Die Person", jetzt = txt(D.heute).slice(0, 7), kommt = !!jetzt && D.monat > jetzt, laeuft = !!jetzt && D.monat === jetzt;
  if (kommt) return ruhig(b > 0 ? `Der Lohn von ${wer} für ${mon(D.monat)} ist noch nicht verdient. Dort gehen dann ${euro(b)} ab.` : `${wer} bekommt ${euro(-b)} mit dem Lohn für ${mon(D.monat)} dazu.`);
  if (!A) return b > 0 ? sicht({ zahl: euro(b), was: `gehen ab, aber ${wer} hat im ${mon(D.monat)} ${laeuft ? "bisher " : ""}keinen Lohn`, loesung: { da: true, satz: "Beste Lösung: erst abziehen, wenn wieder ein Lohn da ist." } }) : null;
  if (D.istFrei && D.istFrei(A)) return ruhig(`Der Lohn von ${wer} für ${mon(D.monat)} ist schon frei und bleibt bei ${euro(A.auszahlung)}. Der Betrag kommt in den nächsten offenen Monat.`);
  const vorher = r2(A.auszahlung), nachher = r2(vorher - b);
  if (laeuft && nachher >= 0) return ruhig(`${wer} hat im ${mon(D.monat)} bisher ${euro(vorher)} zu bekommen, danach sind es ${euro(nachher)}.`);
  if (nachher >= 0) return ruhig(`${wer} bekommt für ${mon(D.monat)} dann ${euro(nachher)} statt ${euro(vorher)} ausgezahlt.`);
  const geht = Math.max(0, vorher); return sicht({ zahl: euro(r2(b - geht)), was: `fehlen dafür: ${wer} bekommt für ${mon(D.monat)} ${laeuft ? "bisher " : ""}${geht > 0 ? `nur ${euro(geht)}` : "noch nichts"}`, loesung: geht > 0 ? { da: true, satz: `Beste Lösung: jetzt ${euro(geht)} abziehen, der Rest bleibt offen.` } : { da: true, satz: laeuft ? "Beste Lösung: bis zum Monatsende warten." : "Beste Lösung: warten, bis wieder Lohn da ist." }, ...(geht > 0 && teilbar ? { neu: { betrag: geht }, knopf: `Nur ${euro(geht)} abziehen` } : {}) });
}
/** Ein Satz oder eine Regel ändert sich : der Lohn vorher und nachher, je Monat gerechnet. `laeufe` : [{ monat, vorher, nachher }]. */
export function satzSicht(laeufe, { ab = "", nurZukunft = false } = {}) {
  const je = new Map(); for (const l of L(laeufe)) for (const A of L(l.nachher)) { const V = zeile(l.vorher, A), v = r2(V && (+V.brutto || 0) + (+V.vma || 0)), n = r2((+A.brutto || 0) + (+A.vma || 0)); if (v === n) continue; const k = txt(A.maId) || txt(A.name), x = je.get(k) || { name: A.name, v: 0, n: 0, monate: [] }; x.v = r2(x.v + v); x.n = r2(x.n + n); x.monate.push(l.monat); je.set(k, x); }
  const p = [...je.values()].sort((a, b) => Math.abs(b.n - b.v) - Math.abs(a.n - a.v)), monate = [...new Set(L(laeufe).map((l) => l.monat))], wann = monate.length === 1 ? `im ${mon(monate[0])}` : `von ${mon(monate[0])} bis ${mon(monate.at(-1))}`, gross = wann[0].toUpperCase() + wann.slice(1);
  if (!laeufe || !laeufe.length) return null; if (!p.length) return ruhig(nurZukunft ? `${gross} ändert sich noch kein Lohn. Die neue Regel zählt für Schichten ab ${ab}.` : `${gross} ändert sich dadurch kein Lohn.`);
  if (p.length === 1) return ruhig(`Der Lohn von ${p[0].name} ${wann}: ${euro(p[0].n)} statt ${euro(p[0].v)}, vor Abzügen.`);
  const d = r2(p.reduce((s, x) => s + x.n - x.v, 0)); return sicht({ zahl: loehne(p.length), was: `ändern sich ${wann}, zusammen ${euro(Math.abs(d))} ${d < 0 ? "weniger" : "mehr"}`, loesung: { da: true, satz: "Schon freigegebene Löhne gibst du danach neu frei." }, teile: p.slice(0, 6).map((x, i) => ({ key: `l${i}`, label: x.name, text: `${euro(x.n)} statt ${euro(x.v)}` })).concat(p.length > 6 ? [{ key: "mehr", label: "", text: `und ${p.length - 6} weitere` }] : []) });
}

/** Ein geschlossener Monat wird wieder geöffnet. `abw` : abweichungZumSchnappschuss (heute gerechnet gegen das Bild vom Abschluss) ; `ausgezahlt` : "ja", "nein" oder null (nicht gesagt). */
export function oeffnenSicht({ monat, abw = null, ausgezahlt = null }) {
  const n = String(monat || ""), folge = /^\d{4}-\d{2}$/.test(n) ? mon(n.endsWith("-12") ? `${+n.slice(0, 4) + 1}-01` : `${n.slice(0, 5)}${String(+n.slice(5) + 1).padStart(2, "0")}`) : "", danach = ausgezahlt === "ja" ? `Der Lohn ist schon ausgezahlt: Was sich ändert, kommt mit dem Lohn für ${folge}.` : ausgezahlt === "nein" ? "Ausgezahlt wird, was der neue Abschluss festhält." : "";
  const [alt, neu] = abw && abw.auszahlungDifferenz != null ? [abw.auszahlungDamals, abw.auszahlungJetzt] : abw && abw.damals != null && abw.jetzt != null ? [abw.damals, abw.jetzt] : [null, null]; if (alt == null) return danach ? ruhig(danach) : null;
  const d = r2(neu - alt), art = abw.auszahlungDifferenz != null ? "Auszahlung" : "Brutto"; if (Math.abs(d) < 0.01) return ruhig(`Seit dem Abschluss hat sich nichts geändert: ${euro(alt)} ${art}. Öffne ihn nur, wenn du etwas korrigieren willst.${danach ? ` ${danach}` : ""}`);
  return sicht({ zahl: euro(Math.abs(d)), was: `${d > 0 ? "mehr" : "weniger"} ${art} als beim Abschluss: heute gerechnet ${euro(neu)} statt ${euro(alt)}. Diesen Betrag hält der neue Abschluss fest${danach ? `. ${danach.replace(/\.$/u, "")}` : ""}`, loesung: { da: true, satz: "Beste Lösung: zuerst prüfen, woher der Unterschied kommt." } });
}

/** Aus dem Schirm selbst, sofort. */
export const SOFORT = Object.freeze({ freigabe: freigabeSicht, ruecknahme: ruecknahmeSicht, datev: datevSicht, abschluss: abschlussSicht, oeffnen: oeffnenSicht, klaerung: klaerungSicht, kuerzung: kuerzungSicht, azk: azkSicht, buero_weg: bueroWegSicht, buero_neu: bueroNeuSicht, buero_kondition: bueroKonditionSicht, buero_monat: bueroMonatSicht });
