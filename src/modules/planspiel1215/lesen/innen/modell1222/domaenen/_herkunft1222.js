// ============================================================
//  C2-NICHT-GELESEN P12 · 22.12.2026 — WORAUF BERUHT DAS, WAS WAR WANN BEKANNT (clé fix:planspiel_herkunft_1222, lue par l'hôte : sans
//  `gelesen.planStand1222.herkunft`, chaque fonction rend null et le bâtiment est celui d'hier). AUDIT-CHEF-1222 §5 et §9 (AU-5.3, AU-9.1).
//  PUR : ni lecture, ni horloge. Une sorte de donnée = un mot ET un signe, toujours les mêmes ; un total connu en partie dit ce qui manque.
// ============================================================
import { planStandVon } from "./_planStand1222.js";

export const SORTEN = Object.freeze({
  plan: { zeichen: "▣", wort: "veröffentlichter Plan" }, entwurf: { zeichen: "▢", wort: "Planentwurf" }, annahme: { zeichen: "≈", wort: "Annahme" },
  festgestellt: { zeichen: "●", wort: "festgestellt" }, belegt: { zeichen: "✓", wort: "belegt" }, korrigiert: { zeichen: "↻", wort: "nachträglich korrigiert" },
  nicht_gelesen: { zeichen: "?", wort: "nicht gelesen" }, wartet: { zeichen: "…", wort: "wartet" }, geschaetzt: { zeichen: "~", wort: "geschätzt" },
  entfaellt: { zeichen: "–", wort: "trifft nicht zu" }, null: { zeichen: "0", wort: "gemessen: 0" }, teil: { zeichen: "◐", wort: "nur teilweise bekannt" }, fehlt: { zeichen: "!", wort: "fehlt" },
});
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v : []);
const std = (h) => `${String(Math.round(h * 100) / 100).replace(".", ",")} Std.`;
const zeile = (name, sorte, text = "") => ({ name, sorte, text });
const herkunft = (q) => (istObj(q) && istObj(q.planStand1222) && istObj(q.planStand1222.herkunft) ? q.planStand1222.herkunft : null);
const gleich = (x, s) => istObj(x) && x.montag === s.montag && Number(x.bi) === s.bi && Number(x.d) === s.d;

const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const uhrText = (iso) => { const ms = Date.parse(iso || ""); return Number.isFinite(ms) ? BERLIN.format(ms).replace(",", "") : "Zeit nicht hinterlegt"; };
const TAG = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const berlinTag = (iso) => { const ms = Date.parse(iso || ""); return Number.isFinite(ms) ? TAG.format(ms) : null; };
const tageNach = (iso, datum) => { const t = berlinTag(iso); return t && datum ? Math.round((Date.parse(`${t}T00:00:00Z`) - Date.parse(`${datum}T00:00:00Z`)) / 86400000) : null; };
const nachText = (n) => (n == null ? "" : n <= 0 ? ", am Tag der Schicht" : `, ${n} ${n === 1 ? "Tag" : "Tage"} nach der Schicht`);

/** Un total : tout connu → `sorte` ; connu en partie → « nur teilweise bekannt », avec ce qui manque ; rien de connu → null. `werte` : nombre ou null. */
export function summeSorte(name, werte, { sorte = "geschaetzt", fehlt }) {
  const da = werte.filter((x) => typeof x === "number"), ohne = werte.length - da.length;
  if (!da.length) return null;
  const s = std(da.reduce((a, b) => a + b, 0));
  return ohne ? zeile(name, "teil", `mindestens ${s}, es fehlt: ${fehlt(ohne, werte.length)}`) : zeile(name, sorte, s);
}
/** Les heures d'un groupe de Schichten (Baustelle, Woche…) ; null sans la clé ou si rien n'est partiel. */
export function gruppeSorten(q, werte) {
  if (!herkunft(q)) return null;
  const z = summeSorte("Stunden", werte, { fehlt: (n, m) => `die Uhrzeit oder Besetzung bei ${n} von ${m} Schichten` });
  return z && z.sorte === "teil" ? [z] : null;
}

/** Les lignes « Worauf beruht das? » d'une Schicht : Plan, Zusagen, Stunden, Leistungsnachweis, Korrektur ; null sans la clé. */
export function sortenVon(q, s, { bestaetigungen = false, durchfuehrung = false } = {}) {
  if (!herkunft(q)) return null;
  if (s.storniert || s.ausfall) return ["Stunden", "Leistungsnachweis"].map((n) => zeile(n, "entfaellt", s.storniert ? "die Schicht ist storniert" : "Ausfall, es wurde nicht gearbeitet"));
  const aus = [], n = s.personen.length, p = planStandVon(q, s);
  if (p) aus.push(zeile("Plan", p.art === "ng" ? "nicht_gelesen" : p.art, p.art === "entwurf" ? p.text.replace(/^Planentwurf, /, "") : ""));
  if (n && !s.vorbei) {
    const ja = s.personen.filter((x) => x.bestaetigt === "bestaetigt").length, nein = s.personen.filter((x) => x.bestaetigt === "abgelehnt").length;
    aus.push(!bestaetigungen ? zeile("Zusagen", "nicht_gelesen") : ja === n ? zeile("Zusagen", "festgestellt", `${n} von ${n}`)
      : nein ? zeile("Zusagen", "fehlt", `${nein} von ${n} abgelehnt`) : zeile("Zusagen", "wartet", `${n - ja} von ${n} Antworten stehen noch aus`));
  }
  if (!n) aus.push(zeile("Stunden", "fehlt", "niemand ist eingeteilt"));
  else if (s.je == null) aus.push(zeile("Stunden", "fehlt", "die Uhrzeit ist nicht eingetragen"));
  else if (!s.vorbei) aus.push(zeile("Stunden", "geschaetzt", `${std(s.je * n)} aus dem Plan, ohne die Pause`));
  else if (!durchfuehrung) aus.push(zeile("Stunden", "nicht_gelesen", `Durchführung; laut Plan ${std(s.je * n)}`));
  else {
    const ja = s.personen.filter((x) => x.durch === "durchgefuehrt").length, nein = s.personen.filter((x) => x.durch === "nicht_durchgefuehrt").length, offen = n - ja - nein;
    aus.push(offen === n ? zeile("Stunden", "annahme", `${std(s.je * n)} laut Plan, die Durchführung ist noch nicht festgestellt`)
      : offen ? zeile("Stunden", "teil", `${std(s.je * ja)}, es fehlt: die Feststellung bei ${offen} von ${n} Personen`)
        : ja ? zeile("Stunden", "festgestellt", `${std(s.je * ja)}, Uhrzeit laut Plan`) : zeile("Stunden", "null", "0 Std., niemand hat gearbeitet"));
  }
  if (s.ln) {
    const st = s.ln.st, L = { akzeptiert: ["belegt", ""], unterschrieben: ["belegt", "in der App unterschrieben"], eingereicht: ["wartet", "auf die Prüfung"], abgeleitet: ["wartet", "auf die Unterschrift"],
      spaeter: ["wartet", "erst nach der Schicht fällig"], abgelehnt: ["fehlt", "der Nachweis ist abgelehnt"], fehlt: ["fehlt", ""], entfaellt: ["entfaellt", ""] }[st];
    aus.push(L ? zeile("Leistungsnachweis", ...L) : zeile("Leistungsnachweis", "nicht_gelesen"));
  }
  const k = korrekturenVon(q, s), l = k && k[k.length - 1];
  if (l) aus.push(zeile(l.fakt, "korrigiert", `am ${uhrText(l.am)}: ${l.alt} → ${l.neu}${nachText(tageNach(l.am, s.datum))}`));
  return aus;
}

const LN_ROH = { hochgeladen: "eingereicht", digital: "eingereicht", eingereicht: "eingereicht", geprueft: "akzeptiert", whatsapp: "akzeptiert", excel: "akzeptiert", akzeptiert: "akzeptiert", unterschrieben: "unterschrieben", abgeleitet: "abgeleitet", abgelehnt: "abgelehnt" };
/** Le bâtiment « Einsatzleitung » (la forme de planStandDazu) : les mêmes lignes ; {} sans la clé. */
export function herkunftDazu(q, s) {
  const ln = { st: s.lnRoh === "nicht gelesen" ? null : LN_ROH[s.lnRoh] || (s.vorbei ? "fehlt" : "spaeter") };
  const sorten = sortenVon(q, { ...s, ln }, { bestaetigungen: s.personen.every((p) => p.bestaetigt != null), durchfuehrung: s.personen.every((p) => p.durch != null) }), wissen = wissenVon(q, s);
  return { ...(sorten ? { sorten } : {}), ...(wissen ? { wissen } : {}) };
}

const FAKT = { durch: "Durchführung", ln: "Leistungsnachweis", kontrolle: "Prüfung der Einsatzleitung" };
const WERT = {
  durch: { offen: "noch nicht festgestellt", durchgefuehrt: "durchgeführt", nicht_durchgefuehrt: "nicht durchgeführt" },
  ln: { fehlt: "kein Nachweis", eingereicht: "eingereicht", angenommen: "angenommen", abgelehnt: "abgelehnt", zurueck: "Annahme zurückgenommen" },
  kontrolle: { offen: "wieder offen", bestaetigt: "bestätigt", abgeschlossen: "abgeschlossen" },
};
const LEER = { durch: "offen", ln: "fehlt", kontrolle: "offen" };
const wert = (art, v) => WERT[art][v] || "nicht gelesen";

/** Les faits d'une Schicht dans l'ordre du temps : [{ art, pi, name, lauf: [{ am, alt, neu }] }]. */
function laeufe(H, s) {
  const je = new Map();
  for (const e of liste(H.verlauf && H.verlauf.eintraege)) {
    if (!gleich(e, s) || !WERT[e.art]) continue;
    const k = `${e.art}|${e.pi == null ? "" : e.pi}`;
    if (!je.has(k)) je.set(k, { art: e.art, pi: e.pi == null ? null : e.pi, lauf: [] });
    je.get(k).lauf.push(e);
  }
  for (const f of je.values()) {
    f.lauf.sort((a, b) => String(a.am).localeCompare(String(b.am)));
    // une geste du LN-Management ne dit pas l'état d'avant : c'est celui de l'entrée précédente ; sans elle, il n'est pas lu
    f.lauf = f.lauf.map((e, i) => ({ am: e.am, neu: e.neu, alt: e.alt != null ? e.alt : i ? f.lauf[i - 1].neu : null }));
  }
  return [...je.values()].sort((a, b) => ["durch", "ln", "kontrolle"].indexOf(a.art) - ["durch", "ln", "kontrolle"].indexOf(b.art) || (a.pi || 0) - (b.pi || 0));
}
const person = (s, pi) => { if (pi == null) return ""; const p = s.personen.find((x) => x.pi === pi); return `, ${p && p.anzeige ? p.anzeige : `Platz ${pi + 1}`}`; };
/** Une correction : un état déjà constaté remplacé par un autre (la première constatation n'en est pas une). */
const istKorrektur = (art, e) => e.alt !== e.neu && (e.alt != null && e.alt !== LEER[art]) && !(art === "ln" && e.alt === "eingereicht" && (e.neu === "angenommen" || e.neu === "abgelehnt")) && !(art === "kontrolle" && e.alt === "bestaetigt" && e.neu === "abgeschlossen");
export function korrekturenVon(q, s) {
  const H = herkunft(q);
  if (!H || !H.verlauf) return null;
  return laeufe(H, s).flatMap((f) => f.lauf.filter((e) => istKorrektur(f.art, e)).map((e) => ({ fakt: `${FAKT[f.art]}${person(s, f.pi)}`, am: e.am, alt: wert(f.art, e.alt), neu: wert(f.art, e.neu) }))).sort((a, b) => a.am.localeCompare(b.am));
}

/** « Was war wann bekannt? » d'une Schicht passée : chaque état avec sa date, ce qu'on savait à la fin du jour, ce qu'on sait aujourd'hui.
 *  Le journal ne couvre pas la Schicht, est incomplet, ou ne contient pas un fait que l'app connaît : « nicht gelesen », jamais « keine Korrektur ». */
export function wissenVon(q, s) {
  const H = herkunft(q);
  if (!H || s.storniert || s.ausfall || !s.vorbei) return null;
  const nur = (text) => [{ name: "Verlauf", zeilen: [text] }];
  if (!H.verlauf) return nur("nicht gelesen");
  const F = laeufe(H, s), D = istObj(q.planStand1222.daten) ? q.planStand1222.daten : {}, ab = H.verlauf.ab, lueckenhaft = H.verlauf.unvollstaendig === true || !ab || s.datum < (berlinTag(ab) || "9");
  const bekannt = (l, art) => liste(l).some((x) => gleich(x, s) && x.am && !F.some((f) => f.art === art));
  // l'état que l'app lit aujourd'hui l'emporte sur le journal ; s'ils diffèrent, un changement manque au journal
  const jetzt = (f) => { if (f.art !== "durch") return null; const p = s.personen.find((x) => x.pi === f.pi); return p && WERT.durch[p.durch] ? p.durch : null; };
  const anders = (f) => jetzt(f) != null && jetzt(f) !== f.lauf[f.lauf.length - 1].neu;
  const luecke = lueckenhaft || F.some(anders) || bekannt(D.durch, "durch") || bekannt(D.ln, "ln");
  const aus = F.map((f) => {
    const vor = f.lauf.filter((e) => (berlinTag(e.am) || "9") <= s.datum), damals = vor.length ? vor[vor.length - 1].neu : f.lauf[0].alt, heute = jetzt(f) || f.lauf[f.lauf.length - 1].neu;
    return { name: `${FAKT[f.art]}${person(s, f.pi)}`, zeilen: [
      `Am Ende des Schichttags bekannt: ${damals == null ? (luecke ? "nicht gelesen" : wert(f.art, LEER[f.art])) : wert(f.art, damals)}`,
      ...f.lauf.map((e) => (istKorrektur(f.art, e) ? `${uhrText(e.am)}: korrigiert, ${wert(f.art, e.alt)} → ${wert(f.art, e.neu)}${nachText(tageNach(e.am, s.datum))}` : `${uhrText(e.am)}: ${wert(f.art, e.neu)}`)),
      `Heute bekannt: ${wert(f.art, heute)}`] };
  });
  if (luecke) aus.push({ name: "Verlauf", zeilen: [ab ? `nicht vollständig gelesen (gelesen ab ${uhrText(ab).slice(0, 10)})` : "nicht vollständig gelesen"] });
  return aus.length ? aus : nur("keine Änderung festgehalten");
}

/** Le Ergebnis d'une Baustelle aux Finanzen : un coût connu en partie est dit partiel. `o` = l'objet du contrat ; le même objet s'il n'y a rien à dire. */
export function ergebnisSorten(o) {
  if (!istObj(o) || !/^ergebnis:/.test(o.id || "") || !istObj(o.fuenf)) return o;
  const z = (id) => (liste(o.bedingungen).find((b) => b.id === id) || {}).zustand, betrag = (t, w) => { const m = new RegExp(`${w} (-?[\\d.,]+\\s*€)`).exec(Array.isArray(t) ? t.join(" ") : t || ""); return m ? m[1] : null; };
  const teil = (name, b, da, fehlt) => (da == null || da === "ohne" ? zeile(name, "nicht_gelesen") : da === "ok" ? (b ? zeile(name, "belegt", b) : null) : b ? zeile(name, "teil", `${b}, es fehlt: ${fehlt}`) : zeile(name, "fehlt", fehlt));
  const l = [teil("Erlös", betrag(o.fuenf.geplant, "Erlös"), z("erloes"), "die Rechnung"), teil("Kosten", betrag(o.fuenf.getan, "Kosten"), z("kosten"), "die übrigen Kosten")].filter(Boolean);
  return l.length ? { ...o, sorten: l } : o;
}
