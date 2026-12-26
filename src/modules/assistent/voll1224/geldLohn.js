// JOSAN HANDELN 12 (24.12.2026) — « Trag die fehlenden Stundensätze ein. » : Josan nomme qui n'a pas de taux ; avec une personne, un montant et une date,
// la version datée passe par la porte de l'écran « Stundenlöhne » (lohnRepository.konditionenSetzen), qui refuse un mois clos.
import { gruppeIm, jeder } from "./alleJe1226.js"; import { txt, maVon, sdVon, nein, stand, tagLesen, TAGWORT, RUECKNAHME } from "../handelnBueroHilfe.js";
import { eine, euro, betragIm, monatWort, monatText, tagVoll, tagWort, kurz, wer } from "./geldHilfe.js";
import { berlinTag } from "../../../lib/dates.js"; import { alleLesen, fuerAlle, fuerAlleOhne } from "./satzAlle1226.js";

export const LOHN_TUER = Object.freeze({ SATZ: "stundensatzSetzen", VIELE: "stundensaetzeSetzen" });
const BSP = "Zum Beispiel: Trag bei Max Muster 17,50 € Stundensatz ein ab Januar";
const RE = /^(?:bitte\s+)?(?:trag|trage|setz|setze|erfass|erfasse|ändere?|erhöhe?|leg|lege|gib)\b(?=.*(?:stundens[aä]tz|stundenl[oö]hn|grundlohn|\d\s*(?:€|euro\b)))/iu;
const LOHNWORT = /stundens[aä]tz|stundenl[oö]hn|grundlohn|(?:pro|je|die)\s+stunde/iu;
const AB = new RegExp(`\\bab\\s+(?:dem\\s+|sofort|(${TAGWORT}))`, "iu");

/** Le jour d'effet dit : « ab 15.01.2027 », « ab Januar » (le prochain premier du mois), « ab morgen », « ab sofort ». */
export function abTag(satz, jetzt) {
  const s = txt(satz); const i = s.search(/\bab\s/iu); if (i < 0) return null; const r = s.slice(i); const heute = berlinTag(jetzt);
  if (/^ab\s+(?:dem\s+)?\d{1,2}\.\d{1,2}\.\d{4}/iu.test(r)) return tagVoll(r); if (/^ab\s+(?:sofort|jetzt)\b/iu.test(r)) return heute;
  if (/^ab\s+(?:dem\s+)?(?:nächste[nm]?|kommende[nm]?)\s+monat/iu.test(r)) { const [j, m] = heute.split("-").map(Number); return m === 12 ? `${j + 1}-01-01` : `${j}-${String(m + 1).padStart(2, "0")}-01`; }
  const t = AB.exec(r.replace(/^ab\s+dem\s+/iu, "ab ")); if (t && t[1]) return tagLesen(t[1], jetzt);
  const w = monatWort(r); if (!w) return null; const j = w.j || (w.m < Number(heute.slice(5, 7)) ? Number(heute.slice(0, 4)) + 1 : Number(heute.slice(0, 4))); return `${j}-${String(w.m).padStart(2, "0")}-01`;
}

/** Les taux, lus pour de vrai : une lecture tombée rend `null`, jamais « personne n'a de taux ». */
async function saetze() {
  const [sd, ls, k, buero] = await Promise.all([stand("app:stammdaten"), stand("state:lohnsaetze", {}), stand("state:lohnkonditionen", []), stand("state:buerokonfig", {})]);
  if (!sd || !ls || !Array.isArray(k) || !buero || !Array.isArray(sd.mitarbeiter)) return null;
  const { verschmelzen } = await import("../../../lib/lohnsaetze.js"); return { sd: verschmelzen(sd, ls), k, buero };
}
const NICHT = "Die Stundensätze sind nicht gelesen. Es wird nichts eingetragen.";
/** Le mois fermé que ce taux toucherait : la même règle que la porte (`konditionGeschlossenerMonat`). Une lecture tombée ne refuse rien ici, la porte juge après le « Ja ». */
async function monatZu(q, maId, wert, ab) {
  const A = await (q.abschluss ||= stand("state:monatsabschluss", {})); if (!A || typeof A !== "object" || A.gefallen) return null; const [{ geschlosseneMonate }, { konditionGeschlossenerMonat }] = await Promise.all([import("../../abschluss/logic.js"), import("../../lohn/konditionen.js")]);
  const zu = geschlosseneMonate(A), monat = konditionGeschlossenerMonat(q.k, { art: "grundlohn", mitarbeiterId: maId, wert, gueltigAb: ab }, zu); return monat ? { monat, letzter: zu.at(-1) } : null;
}
const fingerabdruck = (s, version) => JSON.stringify([s.satz ?? null, version ? [version.id, version.wert, version.gesetztAm] : null]);
const lage = async (q, maId, ab) => {
  const [{ stundensatzAm }, { konditionAm, konditionSchluessel }] = await Promise.all([import("../../lohn/stundensatz.js"), import("../../lohn/konditionen.js")]);
  const schluessel = konditionSchluessel({ art: "grundlohn", mitarbeiterId: maId }); const s = stundensatzAm(q.sd, maId, "std", ab, q.k); const v = konditionAm(q.k, schluessel, ab);
  const spaeter = q.k.filter((x) => x && !x.zurueckgenommen && x.art === "grundlohn" && x.mitarbeiterId === maId && txt(x.gueltigAb) > ab).sort((a, b) => txt(a.gueltigAb).localeCompare(txt(b.gueltigAb)))[0] || null;
  return { s, v, spaeter, stempel: fingerabdruck(s, v) };
};

/** « Setz Max und Erika auf 15 Euro ab Januar » (S1 26.12, alleJe1226.js) ; « alle » liest satzAlle1226.js. */
const satzMehrere = jeder((o) => satzLesen(o), { lesen: { saetze: () => saetze() }, je: /^(?:Bisher an diesem Tag|Neuer Stundensatz)$/u, leer: [[/gilt an diesem Tag schon/u, "Hat diesen Betrag schon"]] }), satzJe = (o) => { const g = o.fest || o.nur ? null : gruppeIm(o.satz, o.welt); return g && g.leute && !g.einer ? satzMehrere(o) : satzLesen(o); };
async function satzLesen(o) {
  const { darfLohnsaetzePflegen } = await import("../../../lib/lohnsaetze.js"); if (!darfLohnsaetzePflegen(o.kontext.drole)) return { halt: "Stundensätze trägt nur ein, wer die Löhne pflegt. Dein Profil darf das nicht." };
  const q = await (o.lesen.saetze ? o.lesen.saetze() : saetze()); if (!q) return { halt: NICHT }; const heute = berlinTag(o.jetzt);
  if (!o.fest && (fuerAlleOhne(o.satz) || (fuerAlle(o.satz) && betragIm(o.satz)))) return alleLesen(o, q, { heute, ab: abTag(o.satz, o.jetzt), lage, monatZu, tuer: LOHN_TUER.VIELE });   // S1 26.12 : « für alle ohne Stundensatz 15 €, außer Hanno » (satzAlle1226.js)
  const p = o.fest ? { person: { maId: o.fest.maId, name: o.fest.name } } : eine(o.satz, o); if (p.halt) return p; let wert = o.fest ? o.fest.wert : betragIm(o.satz); const ab = o.fest ? o.fest.ab : abTag(o.satz, o.jetzt);   // fest : Person, Betrag und Beginn sind gewählt, nicht gesagt (Zwilling, u-lohn-schritte-tueren.js)
  if (!p.person) {
    const { stundensatzAm } = await import("../../lohn/stundensatz.js"); const da = maVon(o.welt).filter((m) => m && txt(m.name) && !m.deletedAt); const ohne = da.filter((m) => stundensatzAm(q.sd, m.id, "std", heute, q.k).satz == null); const fix = ohne.filter((m) => (q.buero[m.id] || {}).modus === "fix"); const l = ohne.filter((m) => !fix.includes(m)).map((m) => txt(m.name));
    const zeilen = [["Ohne Stundensatz", l.length ? kurz(l, 12) : "niemand"], ...(fix.length ? [["Mit festem Gehalt", kurz(fix.map((m) => txt(m.name)))]] : [])];
    return { halt: l.length ? `Wily erfindet keinen Betrag. Nenn bitte Person, Betrag und Beginn. ${BSP.replace("Max Muster", l[0])}` : "Alle haben einen Stundensatz. Es fehlt keiner.", zeilen };
  }
  const zeilen = [["Person", p.person.name], ["Neuer Stundensatz", wert ? euro(wert) : "fehlt"], ["Gilt ab", ab ? tagWort(ab) : "fehlt"]];
  const plus = !o.fest && wert && /^(?:bitte\s+)?erhöhe?\s.*\sum\s/iu.test(o.satz) ? wert : 0; if (plus && ab) { const alt = (await lage(q, p.person.maId, ab)).s.satz; if (alt == null) return { halt: "Hier ist noch kein Stundensatz eingetragen. Nenn bitte den ganzen Betrag.", zeilen: [zeilen[0]] }; wert = Math.round((alt + plus) * 100) / 100; zeilen[1] = ["Neuer Stundensatz", `${euro(wert)}, ${euro(plus)} mehr`]; }
  if (Number.isNaN(wert)) return { halt: `Bitte nur einen Betrag nennen. ${BSP}`, zeilen }; if (!wert || !ab) return { halt: `Wily braucht ${[!wert && "den Betrag", !ab && "den Beginn"].filter(Boolean).join(" und ")}. ${BSP}`, zeilen };
  if (wert > 100) return { halt: "Das ist ein ungewöhnlich hoher Stundensatz. Trag ihn bitte selbst bei den Stundenlöhnen ein.", zeilen };
  const g = await lage(q, p.person.maId, ab); zeilen.splice(1, 0, ["Bisher an diesem Tag", g.s.satz == null ? "kein Stundensatz" : euro(g.s.satz)]);
  if (g.s.satz === wert) return { halt: "Dieser Stundensatz gilt an diesem Tag schon.", zeilen };
  const zu = await monatZu(q, p.person.maId, wert, ab);   // ABNAHME-2 (24.12) : un mois fermé se dit AVANT le « Ja », avec ce qui va
  if (zu) { const [j, m] = zu.letzter.split("-").map(Number), danach = `${m === 12 ? j + 1 : j}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01`; return { zeilen: [...zeilen, ["Geschlossen", monatText(zu.monat)]], halt: `${monatText(zu.monat)} ist abgeschlossen, dieser Stundensatz würde ihn ändern. Das geht: ein Beginn ab ${tagWort(danach)}. Oder zuerst den Monat wieder öffnen, sag: Öffne den Monat ${monatText(zu.monat)} wieder.` }; }
  return { zeilen, offen: [...(g.spaeter ? [`Ab ${tagWort(txt(g.spaeter.gueltigAb))} gilt schon ein anderer Satz: ${euro(g.spaeter.wert)}. Der bleibt.`] : []), "Zuschläge für Funktionen ändern sich nicht. Schichten vor dem Beginn behalten ihren Satz.", "Geschäftsführung und Lohnbuchhaltung bekommen eine Nachricht."],
    schritt: { porte: LOHN_TUER.SATZ, args: { maId: p.person.maId, name: p.person.name, wert, ab, stempel: g.stempel, ...wer(o) }, text: `${euro(wert)} je Stunde für ${p.person.name} ab ${tagWort(ab)} eintragen` } };
}

export const LOHN_GESTEN = Object.freeze([
  { id: "stundensatz", titel: "Stundensatz eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["loehne"], recht: ["lohn"], re: RE, passt: (s) => LOHNWORT.test(s) || (/^(?:bitte\s+)?trage?\s+(?:bei|für)\s/iu.test(s) && /\bab\s/iu.test(s)), lesen: satzJe },
]);

const repo = async () => (await import("../../lohn/repository.js")).lohnRepository;
export const lohnTueren = () => ({
  [LOHN_TUER.SATZ]: async ({ maId, wert, ab, stempel, profil, von } = {}) => {
    const q = await saetze(); if (!q || !sdVon({ data: { stammdaten: q.sd } })) return nein("nicht_gelesen", NICHT); if (!q.sd.mitarbeiter.some((m) => m && m.id === maId) && !(q.sd.austritte || {})[maId]) return nein("weg", "Diese Person ist nicht mehr da.");
    const g = await lage(q, maId, ab); const alt = g.v && g.v.gueltigAb === ab ? g.v : null;
    if (alt && alt.wert === wert) return { ok: true, neu: false, hinweis: "Dieser Stundensatz ist schon eingetragen." };
    if (g.stempel !== stempel) return nein("geaendert", "Der Stundensatz wurde inzwischen geändert. Es wird nichts überschrieben.");
    const r = await (await repo()).konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: maId, wert, gueltigAb: ab }, akteur: von, drole: profil });
    return { ok: true, neu: true, id: r.id, gesetztAm: r.gesetztAm, ersetzt: alt ? alt.wert : null };
  },
  // S1 26.12 : « Erhöh alle Stundensätze um 1 Euro ». Jede Person wird geprüft wie allein ; geschrieben wird einmal, für alle oder für niemand.
  [LOHN_TUER.VIELE]: async ({ liste, ab, profil, von } = {}) => {
    const q = await saetze(), L = Array.isArray(liste) ? liste : []; if (!q || !sdVon({ data: { stammdaten: q.sd } })) return nein("nicht_gelesen", NICHT); if (!L.length) return nein("leer", "Hier ändert sich bei niemandem etwas.");
    const weg = L.filter((e) => !q.sd.mitarbeiter.some((m) => m && m.id === e.maId) && !(q.sd.austritte || {})[e.maId]); if (weg.length) return nein("weg", `Nicht mehr da: ${weg.map((e) => e.name).join(", ")}. Es ist nichts geändert.`);
    const alt = new Map(), anders = []; for (const e of L) { const g = await lage(q, e.maId, ab), a = g.v && g.v.gueltigAb === ab ? g.v : null; alt.set(e.maId, a ? a.wert : null); if (g.stempel !== e.stempel && !(a && a.wert === e.wert)) anders.push(e.name); }
    if (anders.length) return nein("geaendert", `Inzwischen geändert: ${anders.join(", ")}. Es ist bei niemandem etwas geändert.`);
    const r = await (await repo()).konditionenSetzen({ viele: L.map((e) => ({ art: "grundlohn", mitarbeiterId: e.maId, wert: e.wert, gueltigAb: ab })), akteur: von, drole: profil }), neu = r.filter((x) => x.neu);
    return { ok: true, neu: neu.length, ...(neu.length ? {} : { hinweis: "Diese Stundensätze sind schon eingetragen." }), zeilen: neu.map(({ rec }) => ({ maId: rec.mitarbeiterId, id: rec.id, wert: rec.wert, gesetztAm: rec.gesetztAm, ersetzt: alt.get(rec.mitarbeiterId) ?? null })) };
  },
  stundensaetzeZurueck: async ({ ab, profil, ergebnis, von } = {}) => {
    const L = (ergebnis && ergebnis.zeilen) || []; if (!L.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Stundensätze standen schon da."); const l = await stand("state:lohnkonditionen", []); if (!Array.isArray(l)) return nein("nicht_gelesen", NICHT);
    if (L.some((e) => { const x = l.find((k) => k && k.id === e.id && !k.zurueckgenommen); return !x || x.gesetztAm !== e.gesetztAm || x.wert !== e.wert; })) return nein("geaendert", "Ein Stundensatz wurde inzwischen geändert. Es wird nichts überschrieben.");
    const r = await repo(), wieder = L.filter((e) => e.ersetzt != null), ganz = L.filter((e) => e.ersetzt == null); if (ganz.length) await r.konditionenZuruecknehmen({ ids: ganz.map((e) => e.id), grund: RUECKNAHME, akteur: von, drole: profil });
    if (wieder.length) await r.konditionenSetzen({ viele: wieder.map((e) => ({ art: "grundlohn", mitarbeiterId: e.maId, wert: e.ersetzt, gueltigAb: ab })), akteur: von, drole: profil }); return { ok: true };
  },
  stundensatzZurueck: async ({ maId, wert, ab, profil, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Stundensatz stand schon da."); const l = await stand("state:lohnkonditionen", []); if (!Array.isArray(l)) return nein("nicht_gelesen", NICHT);
    const x = l.find((k) => k && k.id === ergebnis.id && !k.zurueckgenommen); if (!x || x.gesetztAm !== ergebnis.gesetztAm || x.wert !== wert) return nein("geaendert", "Der Stundensatz wurde inzwischen geändert. Es wird nichts überschrieben.");
    const r = await repo(); if (ergebnis.ersetzt != null) await r.konditionenSetzen({ kondition: { art: "grundlohn", mitarbeiterId: maId, wert: ergebnis.ersetzt, gueltigAb: ab }, akteur: von, drole: profil }); else await r.konditionenZuruecknehmen({ id: ergebnis.id, grund: RUECKNAHME, akteur: von, drole: profil });
    return { ok: true };
  },
});
