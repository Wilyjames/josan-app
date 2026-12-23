// ============================================================
//  S6-PLANEN (V5 §7.5) — LE PRÜFASSISTENT RÉPOND, GROUPE PAR GESTE, ANNONCE ET SE SOUVIENT. PUR.
//  Il ne recompte RIEN : il reçoit `zeilen` (lohnZeilenAus), `punkte` (pruefPunkte) et `res` (berechneLohnMonat), les mêmes que l'écran.
//  Le montant d'UNE personne ne sort jamais d'ici : seulement des heures, des jours, des noms, et la somme du mois que l'écran montre déjà.
//  Une source absente se dit (« hier nicht gelesen »), jamais un zéro.
// ============================================================
import { clean, euro } from "../../../lib/format.js";
import { normalisieren } from "../../../lib/assistent/lesehilfe.js";
import { PRUEF_URSACHE, pruefGruppen, gemischteStunden, lohnZeilenAus, lohnAnomalien, pruefPunkte } from "../../lohn/pruefassistent.js";
import { personenIm } from "../gemeinsam/namen.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
export const MONATE = Object.freeze(["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]);
export const monatWort = (m) => { const [j, n] = String(m || "").split("-"); return MONATE[+n - 1] ? `${MONATE[+n - 1]} ${j}` : String(m || ""); };
const satzVon = (typ) => (PRUEF_URSACHE[typ] || {}).satz || typ;

/** Les Schichten qui attendent une réponse de la personne. `null` : la source n'a pas été lue (aucune Schicht ne porte le champ). */
export function offeneSchichten(zeilen = [], art) {
  const feld = art === "bestaetigung" ? "bestaetigt" : "durchgefuehrt", alle = zeilen.flatMap((z) => z.schichten || []).filter((s) => +s.stunden > 0);
  if (alle.length && alle.every((s) => s[feld] === undefined)) return null;
  return zeilen.map((z) => ({ maId: z.maId || "", name: clean(z.name), schichten: (z.schichten || []).filter((s) => +s.stunden > 0 && s[feld] === false).map((s) => ({ datum: s.datum, baustelle: s.baustelle, weekTag: s.weekTag, block: s.block, tag: s.tag })) })).filter((p) => p.schichten.length);
}
const URSACHE_BITTE = { nicht_bestaetigt: "bestaetigung", stunden_ohne_durchfuehrung: "ist" };

/** Le geste d'une cause : { bitte?:{art, personen}, relais:[profil], satz?:{name, offen}, ansicht?:{text, ziel} }. */
export function gesteFuer(gruppe, { zeilen = [], profil = "" } = {}) {
  const typ = gruppe.key, art = URSACHE_BITTE[typ], personen = art ? offeneSchichten(zeilen, art) || [] : [];
  const g = { bitte: art && personen.length ? { art, personen } : null, relais: gruppe.verantwortlich.filter((r) => r !== "mitarbeiter" && r !== "lohn" && r !== profil), satz: null, ansicht: null };
  if (typ === "ohne_stundensatz") { const l = [...new Map(gruppe.punkte.map((p) => [p.name, p])).values()].sort((a, b) => a.name.localeCompare(b.name)); g.satz = { name: l[0].name, offen: l.length, ziel: l[0].ziel }; }
  if (typ === "vorschuss_offen") g.ansicht = { text: "Josan schlägt vor: in diesem Monat einbehalten. Entschieden wird bei den Abzügen, von dir.", knopf: "Einbehaltung ansehen", ziel: gruppe.ziel };
  return g;
}
/** La question du relais : cause, noms, jours — sans texte d'anomalie qui porterait un montant. */
export function relaisInhalt(gruppe, monat) {
  const wer = [...gruppe.personen].slice(0, 12).join(", ") + (gruppe.personen.length > 12 ? ` + ${gruppe.personen.length - 12}` : "");
  return { frage: `Prüfassistent, ${monatWort(monat)}: ${satzVon(gruppe.key)} (${gruppe.anzahl}). Bitte klären.`, fakten: wer ? [wer] : [] };
}

/** §7.5.5 — à partir du 25 : ce qui empêchera de clore si rien ne bouge. Les Schichten à venir ne comptent pas (elles passeront). `null` : rien à dire. */
export function vorschau({ monat, heute, punkte = [], zeilen = [], abschluss = null } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) || heute.slice(0, 7) !== monat || +heute.slice(8) < 25 || (abschluss && abschluss.status === "geschlossen")) return null;
  const ende = new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5), 0)).getUTCDate();
  const blockiert = pruefGruppen(punkte.filter((p) => p.typ !== "zukunft_gezaehlt"), "ursache").filter((g) => g.blockiert).map((g) => ({ typ: g.key, satz: g.satz, anzahl: g.anzahl }));
  const offen = offeneSchichten(zeilen, "bestaetigung"), unbestaetigt = (offen || []).reduce((n, p) => n + p.schichten.filter((s) => s.datum <= heute).length, 0);
  if (!blockiert.length && !unbestaetigt) return null;
  return { ende: `${String(ende).padStart(2, "0")}.${monat.slice(5)}.${monat.slice(0, 4)}`, blockiert, unbestaetigt };
}

/** Les mois passés par la MÊME porte que le mois courant (la liste entière de lohnZeilenAus, jamais filtrée avant lohnAnomalien). */
export const vergangeneMonate = ({ vormonate = null, statusMap = null, sd = null, heute = null } = {}) => (Array.isArray(vormonate) ? vormonate : []).filter((v) => v && v.res).map((v) => {
  const zeilen = lohnZeilenAus({ res: v.res, vorschuesse: [], kraftstoff: [], statusMap, sd });
  return { monat: v.monat, res: v.res, zeilen, punkte: pruefPunkte(lohnAnomalien(zeilen, null, heute), v.res) };
});

/** §7.5.6 — ce qui revient sur un même chantier ou chez un même client : le nombre de mois où il manquait quelque chose, sur les mois où il a travaillé.
 *  monate : [{ monat, zeilen, res }] du plus récent au plus ancien. Un seul mois lu ne fait pas une mémoire : null. */
export function gedaechtnisOrte(monate = []) {
  const l = monate.filter((m) => m && Array.isArray(m.zeilen));
  if (l.length < 2) return null;
  const je = new Map(), merke = (art, name, monat, typ) => {
    if (!name) return;
    const k = `${art}\u0000${normalisieren(name)}`, e = je.get(k) || { art, name, gearbeitet: new Set(), typen: new Map() };
    e.gearbeitet.add(monat); if (typ) e.typen.set(typ, new Set([...(e.typen.get(typ) || []), monat])); je.set(k, e);
  };
  for (const m of l) for (const [i, z] of m.zeilen.entries()) for (const [j, s] of (z.schichten || []).entries()) {
    if (!(+s.stunden > 0)) continue;
    const kunde = clean(m.res?.rows?.[i]?.rows?.[j]?.kunde), typen = [s.durchgefuehrt === false ? "stunden_ohne_durchfuehrung" : null, s.bestaetigt === false ? "nicht_bestaetigt" : null].filter(Boolean);
    for (const [art, name] of [["baustelle", clean(s.baustelle)], ["kunde", kunde]]) { merke(art, name, m.monat, null); for (const t of typen) merke(art, name, m.monat, t); }
  }
  const out = [];
  for (const e of je.values()) for (const [typ, ms] of e.typen) if (ms.size >= 2) out.push({ art: e.art, name: e.name, typ, satz: satzVon(typ), monate: [...ms], von: e.gearbeitet.size, lehre: typ === "nicht_bestaetigt" ? "Vorschlag: vor dem letzten Einsatztag an die Bestätigung erinnern." : "Vorschlag: die Ist-Zeiten am letzten Einsatztag anfordern." });
  return { gelesen: l.length, liste: out.sort((a, b) => b.monate.length - a.monate.length || a.name.localeCompare(b.name)) };
}

/** « Simuliere den Abschluss ohne die offenen Punkte » : la somme du mois sans les Schichten en cause (et sans les personnes dont le mois entier est en cause). */
export function ohneOffene({ res = null, zeilen = [], punkte = [] } = {}) {
  if (!res || !Array.isArray(res.rows)) return null;
  const schwer = punkte.filter((p) => p.schwere === "hoch" && p.typ !== "vorschuss_offen"), ganz = new Set(), tage = new Set(), schichten = new Set();
  for (const p of schwer) {
    const z = zeilen.find((x) => clean(x.name) === p.name), k = p.typ === "stunden_ohne_durchfuehrung" ? (s) => s.durchgefuehrt === false : p.typ === "zukunft_gezaehlt" ? null : undefined;
    if (p.typ === "ohne_stundensatz") continue;                                              // zéro euro : rien à retirer, nommé à part
    if (z && k) (z.schichten || []).forEach((s, i) => { if (+s.stunden > 0 && k(s)) schichten.add(`${p.name}|${i}`); }); else if (p.ziel && p.ziel.weekTag && p.ziel.tag != null) tage.add(`${p.name}|${p.ziel.weekTag}|${p.ziel.tag}`); else ganz.add(p.name);
  }
  let brutto = 0, stunden = 0, weg = 0; const personen = new Set();
  for (const r of res.rows) {
    const n = clean(r.name); if (ganz.has(n)) { weg += (r.rows || []).length; personen.add(n); continue; }
    brutto += +r.brutto || 0; stunden += (+r.netMin || 0) / 60;
    (r.rows || []).forEach((e, i) => { if (schichten.has(`${n}|${i}`) || tage.has(`${n}|${e.weekTag}|${e.tag}`)) { weg += 1; personen.add(n); brutto -= +(e.L && e.L.brutto) || 0; stunden -= (+(e.L && e.L.netMin) || 0) / 60; } });
  }
  return { brutto: R2(brutto), stunden: R2(stunden), schichten: weg, personen: [...personen], ohneSatz: punkte.filter((p) => p.typ === "ohne_stundensatz").length };
}
const NICHT_NACHGELESEN = new Set(["vorschuss_offen", "kraftstoff_abzug_offen", "kraftstoff_ueber_schaetzung"]);   // le mois passé ne les relit pas : un « 0 → 1 » serait faux
const summe = (res) => ({ brutto: R2((res.rows || []).reduce((s, r) => s + (+r.brutto || 0), 0)), stunden: R2((res.rows || []).reduce((s, r) => s + (+r.netMin || 0), 0) / 60), personen: (res.rows || []).length });

export const PRUEF_BEISPIELE = Object.freeze(["Was blockiert den Abschluss?", "Was blockiert Adel?", "Welche Ist-Zeiten fehlen?", "Fordere die fehlenden Ist-Zeiten an", "Erinnere an die Bestätigung", "Wer hat Ist unter Plan?", "Wie viele Überstunden hat das Team Hanau?", "Simuliere den Abschluss ohne die offenen Punkte", "Was war im Vormonat anders?", "Was wiederholt sich?", "Bereite den Abschluss vor"]);
const antwort = (titel, zeilen = [], extra = {}) => ({ titel, zeilen, hinweis: null, bitte: null, ziel: null, ...extra });
const datumDe = (iso) => { const [y, m, d] = String(iso || "").slice(0, 10).split("-"); return d ? `${d}.${m}.${y}` : ""; };
const planZiel = (s) => (s.weekTag ? { view: "plan", weekTag: s.weekTag, bi: s.block, tag: s.tag } : { view: "plan" });
const schichtZeile = (name, s) => ({ text: `${name} · ${datumDe(s.datum)}${s.baustelle ? ` · ${s.baustelle}` : ""}`, ziel: planZiel(s) });
const zahl = (x) => R2(x).toLocaleString("de-DE");

/** La question → la réponse ; `null` : pas compris (l'écran montre les exemples).
 *  welt : { zeilen, punkte, kopf, res, monat, sd, vergangen:[{monat, zeilen, punkte, res}], orte } */
export function pruefAntwort(frage, welt) {
  const n = normalisieren(String(frage || "")), { zeilen = [], punkte = [], kopf = null, res = null, monat = "", sd = null, vergangen = [], orte = null, heute = "" } = welt;
  if (!n.trim()) return null;
  const P = personenIm(frage, sd), wer = P.personen[0] || null, mi = MONATE.findIndex((m) => new RegExp(`(^|[^a-z])${normalisieren(m)}($|[^a-z])`).test(n)), hier = +String(monat).slice(5) - 1;
  const mehr = P.mehrdeutig.length && !P.personen.length ? antwort("Welche Person meinst du? Schreib bitte den ganzen Namen.", [], { auswahl: P.mehrdeutig[0] }) : null;
  const zWer = wer && zeilen.find((z) => (wer.id && z.maId === wer.id) || clean(z.name) === wer.name);

  if (/\banders\b|\bvergleich|\bunterschied\w*\b.*\bmonat/.test(n)) {
    const v = vergangen.find((x) => mi < 0 || +x.monat.slice(5) - 1 === mi);
    if (!v || !res) return antwort(mi >= 0 ? `${MONATE[mi]} ist hier nicht gelesen.` : "Der Vormonat ist hier nicht gelesen.");
    const a = summe(v.res), b = summe(res), diff = (x, y, e) => `${zahl(x)} → ${zahl(y)}${e} (${y >= x ? "+" : ""}${zahl(y - x)})`;
    const g = (ps) => new Map(pruefGruppen(ps, "ursache").map((x) => [x.key, x])), ga = g(v.punkte), gb = g(punkte);
    return antwort(`${monatWort(v.monat)} → ${monatWort(monat)}`, [{ text: `Stunden: ${diff(a.stunden, b.stunden, " h")}` }, { text: `Brutto gesamt: ${diff(a.brutto, b.brutto, " €")}` }, { text: `Personen: ${a.personen} → ${b.personen}` },
      ...[...new Set([...ga.keys(), ...gb.keys()])].filter((k) => !NICHT_NACHGELESEN.has(k) && (ga.get(k)?.anzahl || 0) !== (gb.get(k)?.anzahl || 0)).map((k) => ({ text: `${satzVon(k)}: ${ga.get(k)?.anzahl || 0} → ${gb.get(k)?.anzahl || 0}` }))], { hinweis: `${monat === String(heute || "").slice(0, 7) ? "Der Monat läuft noch, die Zahlen sind noch nicht vergleichbar. " : ""}Vorschüsse und Kraftstoff-Abzüge des Vormonats werden hier nicht nachgelesen.` });
  }
  if (mi >= 0 && mi !== hier) return antwort(`Angezeigt ist ${monatWort(monat)}. Bitte zuerst oben ${MONATE[mi]} wählen, dann noch einmal fragen.`);
  if (/\bwiederhol|\bkommt wieder\b/.test(n)) {
    if (!orte) return antwort("Dafür braucht es mindestens zwei gelesene Monate.");
    const l = orte.liste.filter((x) => !/\bkunde/.test(n) || x.art === "kunde");
    return antwort(l.length ? "Das kommt wieder" : "Nichts wiederholt sich in den gelesenen Monaten.", l.map((x) => ({ text: `${x.name}: ${x.satz} in ${x.monate.length} von ${x.von} Monaten` })));
  }
  if (/\bsimulier|\bohne die offenen\b/.test(n)) {
    const o = ohneOffene({ res, zeilen, punkte }); if (!o) return antwort("Der Lohn dieses Monats ist hier nicht gelesen.");
    const s = summe(res);
    return antwort("Der Monat ohne die offenen Punkte", [{ text: `Brutto gesamt: ${euro(s.brutto)} → ${euro(o.brutto)}` }, { text: `Stunden: ${zahl(s.stunden)} h → ${zahl(o.stunden)} h` }, { text: `Herausgenommen: ${o.schichten} Schichten${o.personen.length ? ` (${o.personen.join(", ")})` : ""}` }, ...(o.ohneSatz ? [{ text: `${o.ohneSatz} Personen ohne Stundensatz bleiben mit 0 € drin: ihr Betrag ist noch nicht berechenbar.` }] : [])], { hinweis: "Nur durchgerechnet. Am Lohn ändert sich nichts. Zuschläge auf den ganzen Monat sind nicht neu verteilt." });
  }
  if (/\buberstunden|\bueberstunden/.test(n)) {
    if (!res) return antwort("Der Lohn dieses Monats ist hier nicht gelesen.");
    const je = new Map(); let min = 0, treffer = 0, uez = 0;
    for (const r of res.rows) for (const e of r.rows || []) { const t = normalisieren(clean(e.baustelle)), nm = clean(e.baustelle); if (!nm || !t.split(/[^a-z0-9]+/).some((w) => w.length >= 4 && new RegExp(`(^|[^a-z0-9])${w}($|[^a-z0-9])`).test(n))) continue; treffer += 1; min += +(e.L && e.L.netMin) || 0; const h = ((e.L && e.L.zuschlaege && e.L.zuschlaege.list) || []).filter((z) => /uberstunden/.test(normalisieren(z.name))).reduce((s, z) => s + (+z.h || 0), 0); uez += h; if (h) je.set(clean(r.name), (je.get(clean(r.name)) || 0) + h); }
    if (!treffer) return antwort("Welche Baustelle meinst du? In diesem Monat finde ich sie nicht im Lohn.");
    return antwort(`${zahl(uez)} Überstunden bei ${zahl(min / 60)} Stunden`, [...je].sort((a, b) => b[1] - a[1]).map(([k, h]) => ({ text: `${k}: ${zahl(h)} h` })), { hinweis: "Gezählt sind die Stunden, für die der Lohn einen Überstundenzuschlag rechnet." });
  }
  if (/\bburo|\bbuero/.test(n)) { const l = zeilen.map((z) => ({ z, g: gemischteStunden(z) })).filter((x) => x.g.gemischt); return antwort("Büro und Baustelle werden getrennt gerechnet, jede mit eigenem Nachweis und eigenem Abschluss.", l.map(({ z, g }) => ({ text: `${clean(z.name)}: ${zahl(g.baustelle.stunden)} h Baustelle, ${zahl(g.buero.stunden)} h Büro` })), { hinweis: l.length ? "Der Gesamtbetrag addiert beide Rechnungen. Ein Satz wird nie gemittelt." : "In diesem Monat hat niemand beides." }); }
  if (/\bbeleg|\btankbeleg/.test(n)) { const ps = P.personen.map((p) => ({ maId: p.id, name: p.name, schichten: [] })); if (mehr) return mehr; return ps.length ? antwort("Tankbelege anfordern", [], { bitte: { art: "beleg", personen: ps } }) : antwort("Welche Belege fehlen, steht beim Kraftstoff. Hier werden sie nicht gelesen.", [], { ziel: { view: "fuel" }, hinweis: "Für eine Anforderung bitte die Namen schreiben, zum Beispiel: Fordere den Tankbeleg von Adel an." }); }
  if (/\bist\b.*\bunter\b|\bweniger\b.*\bplan\b/.test(n)) {
    if (!res) return antwort("Der Lohn dieses Monats ist hier nicht gelesen.");
    const l = res.rows.flatMap((r) => (r.rows || []).filter((e) => e.L && e.L.ist && +e.net > 0 && +e.L.netMin < +e.net).map((e) => ({ r, e }))), mitIst = res.rows.some((r) => (r.rows || []).some((e) => e.L && e.L.ist));
    return antwort(l.length ? `${l.length} Schichten liegen unter dem Plan` : mitIst ? "Keine Schicht liegt unter dem Plan." : "In diesem Monat sind noch keine Ist-Zeiten eingerechnet.", l.map(({ r, e }) => ({ text: `${clean(r.name)}${e.baustelle ? ` · ${e.baustelle}` : ""}: ${zahl(e.net / 60)} h geplant, ${zahl(e.L.netMin / 60)} h Ist`, ziel: planZiel(e) })), l.length ? { hinweis: "Ob ein Grund eingetragen ist, wird hier nicht gelesen. Bitte bei der Schicht ansehen." } : {});
  }
  const istF = /\bist\b.*\bzeit|\bistzeit|\bist-zeit/.test(n), bstF = /\bbestatig|\bbestaetig/.test(n);
  if (istF || bstF) {
    const art = istF ? "ist" : "bestaetigung", o = offeneSchichten(zeilen, art); if (mehr) return mehr;
    if (o === null) return antwort(istF ? "Die Durchführung ist hier nicht gelesen." : "Die Bestätigungen sind hier nicht gelesen.");
    const l = P.personen.length ? o.filter((p) => P.personen.some((x) => x.id === p.maId || x.name === p.name)) : o, z = l.reduce((s, p) => s + p.schichten.length, 0);
    return antwort(z ? `${z} ${z === 1 ? "Schicht" : "Schichten"} ${istF ? "ohne Ist-Zeiten" : "nicht bestätigt"} (${l.length} ${l.length === 1 ? "Person" : "Personen"})` : istF ? "Es fehlen keine Ist-Zeiten." : "Alle Schichten sind bestätigt.", l.flatMap((p) => p.schichten.map((s) => schichtZeile(p.name, s))), { bitte: l.length ? { art, personen: l } : null });
  }
  if (mehr && /\bblockier|\bpruf|\berklar|\bzeig|\bzuschlag|\bbetrag|\bvertrag/.test(n)) return mehr;
  const dm = /\b(\d{1,2})\.(\d{1,2})\b/.exec(n);
  if (dm && wer) { const iso = `${String(monat).slice(0, 4)}-${dm[2].padStart(2, "0")}-${dm[1].padStart(2, "0")}`, l = ((zWer && zWer.schichten) || []).filter((s) => s.datum === iso); return antwort(l.length ? `${wer.name}, ${datumDe(iso)}` : `${wer.name} hat am ${datumDe(iso)} keine Schicht im Lohn.`, l.map((s) => ({ text: `${s.baustelle || "ohne Titel"}: ${s.von && s.bis ? `${s.von}-${s.bis}, ` : ""}${zahl(s.stunden)} h`, ziel: planZiel(s) }))); }
  if (wer && /\berklar|\bzuschlag|\bbetrag|\bzustande/.test(n)) return zWer ? antwort(`Der Nachweis zeigt, wie der Betrag von ${wer.name} zustande kommt.`, [], { ziel: { lohnSeg: "nachweis", name: clean(zWer.name) }, knopf: "Nachweis öffnen" }) : antwort(`${wer.name} steht in diesem Monat nicht im Lohn.`);
  if (wer) { const l = punkte.filter((p) => (wer.id && p.maId === wer.id) || p.name === wer.name); return antwort(l.length ? `${wer.name}: ${l.length} ${l.length === 1 ? "Punkt" : "Punkte"}` : `Bei ${wer.name} ist nichts offen.`, l.map((p) => ({ text: satzVon(p.typ), ziel: p.ziel }))); }
  if (/\babschluss vor|\bbereite\b/.test(n)) return antwort("So wird der Monat abschließbar", (kopf && kopf.punkte.length ? kopf.punkte.map((p) => ({ text: `${p.anzahl} × ${p.satz}`, ziel: p.ziel })) : [{ text: "Alle blockierenden Punkte sind geklärt." }]), { hinweis: "Den Monat schließt immer ein Mensch in der Lohnbuchhaltung, mit eigenem Klick." });
  if (/\bblockier|\bpruf|\boffen|\babschluss/.test(n)) return antwort(kopf && kopf.geschlossen ? "Der Monat ist schon geschlossen." : kopf && !kopf.abschliessbar ? `Der Monat ist noch nicht abschließbar: ${kopf.punkte.length} ${kopf.punkte.length === 1 ? "Ursache" : "Ursachen"}` : "Nichts blockiert den Abschluss.", ((kopf && kopf.punkte) || []).map((p) => ({ text: `${p.anzahl} × ${p.satz}`, ziel: p.ziel })));
  return null;
}
