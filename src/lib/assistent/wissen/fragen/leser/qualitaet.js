// JOSAN · Fragen des Katalogs : QUALITÄT (qm-f1 … qm-f10). Abweichungen: abweichungenAntwort (faktenraum.js) mit seiner Sicht je Profil. Nachweise: die Audit-Mappe (wochenBefunde, ketteFuer).
// DB-Erklärung: die Matrix von lib/audit/db-anforderungen.js. Ihr Stand ist erklärt, nicht geprüft: die Antwort sagt es.
import { abweichungenAntwort } from "../../../faktenraum.js";
import { nkSichtbarFuer, NK_STATUS_WORT, NK_SCHWERE_WORT } from "../../../../audit/nichtkonformitaeten.js";
import { ketteFuer, MAILLON_STAND } from "../../../../audit/auditMappe.js";
import { baustellenAusWochen, wochenBefunde } from "../../../../../modules/audit/mappeQuellen.js";
import { DB_ANFORDERUNGEN, DB_STAND } from "../../../../audit/db-anforderungen.js";
import { lektionenFuerLage } from "../../../../../modules/erfahrung/lageQuellen.js";
import { entscheidungenFuer, regelkreisLesen } from "../../../../entscheidungen.js";
import { hatRecht } from "../../../../rechte.js";
import { satz, zahlWort, zeitraum, inZeit, istOrt, datum, txt, liste, einmal, plusTage, nichtGelesen, wochenJeBaustelle } from "../werkzeug.js";

import { berlinTag, berlinTagPlus } from "../../../../dates.js";

const ABW = { view: "abweichungen" }, QM = { view: "qmcockpit" }, MAPPE = { view: "auditmappe" };
/** Eine Ansicht, die jedes Büro-Profil im Menü hat. */
const BUERO_ANSICHT = ["assistent", "kommunikation", "plan"];
/** Wer das Verbandbuch lesen darf (lesen.verbandbuch, 20261130160200) : Verwaltung, Lohn, Geschäftsführung, Administrator. */
export const darfVerbandbuch = (drole) => !!drole && hatRecht("lesen.verbandbuch", drole, ["master", "chefin", "verwaltung", "lohn"]);
const klein = (s) => txt(s).toLowerCase();
const SCHWERE = ["hoch", "mittel", "gering"];
const rang = (k) => { const i = SCHWERE.indexOf(k.schwere); return i < 0 ? 1.5 : i; };

/** Z0 26.12 (COORD : Wily sagt, was der Schirm der Person zeigt, nicht mehr) : das QM liest das Verbandbuch nicht. Es sieht im Register die Abweichungen, die ein Arbeitsunfall eröffnet hat (arbeitsunfall/nkAuto.js) : Ort und Stand, keine Person, keine Verletzung. */
const UNFALL_LESER = ["master", "chefin", "verwaltung", "lohn"];
const VORJAHR = /(?:letzte[sn]?|vergangene[sn]?|vorige[sn]?)\s+jahr|vorjahr/iu;
const jahreIn = (roh, heuer) => [...new Set((roh.match(/20\d\d/gu) || []).concat(VORJAHR.test(roh) ? [String(+heuer - 1)] : []))].sort().reverse();
/** « Wie viele Arbeitsunfälle gab es 2025 » : das Jahr im Satz, sonst dieses. */
const genanntesJahr = (roh, heuer) => { const J = jahreIn(roh, heuer); return J.length === 1 ? J[0] : heuer; };
/** « mehr oder weniger wie 2025 », « im Vergleich zum letzten Jahr » : die zwei Jahre, oder null. */
function gegenJahr(roh, heuer) {
  if (!/mehr|weniger|vergl(?:ichen|eich)|gegenüber|gegen(?=\s)/iu.test(roh)) return null;
  const J = jahreIn(roh, heuer); if (!J.length || (J.length === 1 && J[0] === heuer)) return null;
  return J.length > 1 ? { jetzt: J[0], zuvor: J[1] } : { jetzt: heuer, zuvor: J[0] };
}
function unfallImRegister(x) {
  if (!register(x)) return nichtGelesen("Arbeitsunfälle"); const l = nkSichtbarFuer(liste(x.welt.abweichungen), { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).filter((k) => k && txt(k.herkunftRef).startsWith("arbeitsunfall:"));
  if (!l.length) return { gemessen: false, recht: true, nur: UNFALL_LESER, kopf: "In den Abweichungen steht kein Arbeitsunfall. Das Verbandbuch liest dein Profil nicht.", zeilen: [] };
  const offen = l.filter((k) => k.status !== "geschlossen").length;
  return satz(`In den Abweichungen ${l.length === 1 ? "steht 1 Arbeitsunfall" : `stehen ${l.length} Arbeitsunfälle`}, ${offen ? `${offen} noch nicht abgeschlossen` : "alle abgeschlossen"}.`, l.map((k) => ({ text: [txt((k.ziel || {}).bezeichnung) || "ohne Baustelle", NK_STATUS_WORT[k.status] || ""].filter(Boolean).join(", "), ziel: ABW })), { ziel: ABW, grenze: "Hier stehen nur Unfälle, aus denen eine Abweichung wurde. Das Verbandbuch lesen Geschäftsführung, Verwaltung und Lohnbuchhaltung." });
}

// ---------- Abweichungen ----------
/** Das Register dieses Profils, oder null, wenn es nicht gelesen ist. */
export function register(x) {
  const a = abweichungenAntwort({ drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }, { abweichungen: x.welt.abweichungen, jetzt: x.jetzt });
  return a.gemessen ? a : null;
}
/** Dieses Profil sieht nur, was es selbst betrifft (nkSichtbarFuer) : dann heißt „keine“ nicht, dass es keine gibt. */
export const nurEigene = (x) => !nkSichtbarFuer([{ id: "fremd", status: "erfasst" }], { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).length;
/** Was die Lage dieses Profils zählt (dieselbe Regel, dieselbe Welt) : die Zahl im ganzen Haus, ohne Inhalt. null : nicht gemessen oder nicht erlaubt. */
const HAUS = { "qm-f1": ["nk_bewertung_offen", "Abweichung ist", "Abweichungen sind", "noch nicht bewertet"], "qm-f2": ["nk_frist_ueberschritten", "Abweichung ist", "Abweichungen sind", "über der Frist"], "qm-f4": ["nk_wirksamkeit_offen", "Abweichung wartet", "Abweichungen warten", "auf die Prüfung der Wirksamkeit"] };
function imHaus(x, id) {
  if (!HAUS[id] || !x.welt.file) return null; const [regel, ein, viele, was] = HAUS[id];
  // Das Gerät kennt nur, was dieses Profil sehen darf (nkLage.js) ; die Lage zeigt dazu, was ein anderer Platz an den Server gemeldet hat. Darum beide Wege, das Größere (jeder Fall einmal).
  let hier = 0, lage;
  try { const r = regelkreisLesen(x.drole, [regel], x.welt.file)[regel]; if (r && r.gemessen) hier = r.faelle || 0; } catch { hier = 0; }
  try { lage = entscheidungenFuer(x.drole, x.welt.file).filter((f) => f.regel === regel && !f.nichtGemessen).reduce((n, f) => n + (f.anzahl > 0 ? Math.trunc(f.anzahl) : 1), 0); } catch { lage = 0; }
  const n = Math.max(hier, lage); return n > 0 ? `${zahlWort(n, ein, viele)} ${was}` : null;
}
export function eigene(x, a, id) {
  if (!a.gemessen || !nurEigene(x)) return a;
  const eng = x.f.baustelle || x.f.auftrag || x.f.person || x.f.zeit.genannt, haus = eng ? null : imHaus(x, id), leer = !(a.zeilen || []).length;
  return { ...a, kopf: haus && leer ? `Im ganzen Haus: ${haus}. Dich betrifft davon keine.` : `Für dich sichtbar: ${a.kopf}`, grenze: [a.grenze, haus && !leer ? `Im ganzen Haus: ${haus}.` : "", "Du siehst nur Abweichungen, die dich betreffen. Das ganze Register führt das Qualitätsmanagement."].filter(Boolean).join(" ") };
}
/** « älter als zwei Wochen », « seit mehr als 10 Tagen » : der Tag, vor dem es erfasst sein muss. S1 25.12 */
const EINS12 = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const aelterAls = (x) => { const m = /(?:älter\s+als|(?:schon\s+)?(?:seit\s+)?(?:länger|mehr)\s+als|seit\s+über)\s+(\d+|\p{L}+?)(?:e[nrsm]?)?\s+(tag|woche|monat)(?:e?n?)(?!\p{L})/iu.exec(txt(x.f.roh)); const n = m && (Number(m[1]) || EINS12.indexOf(m[1].toLowerCase())); if (!(n > 0)) return null; const tage = n * (/tag/iu.test(m[2]) ? 1 : /woche/iu.test(m[2]) ? 7 : 30); return { vor: berlinTagPlus(berlinTag(x.jetzt), -tage), wort: `${n} ${/tag/iu.test(m[2]) ? (n === 1 ? "Tag" : "Tage") : /woche/iu.test(m[2]) ? (n === 1 ? "Woche" : "Wochen") : n === 1 ? "Monat" : "Monate"}` }; };
const passt = (x) => (k) => istOrt(x, k.ort) && (!x.f.auftrag || klein(k.ort).includes(klein(x.f.auftrag)));
export const ungelesen = (titel) => nichtGelesen(titel, "Das Register der Abweichungen konnte gerade nicht gelesen werden. Das ist keine Null.", ABW);
const wo = (x) => (x.f.baustelle || x.f.auftrag ? ` auf ${x.f.baustelle || x.f.auftrag}` : "");
const karte = (k, mitOrt = true, dazu = "") => ({ text: `${k.titel || "Ohne Titel"}: ${[mitOrt ? k.ort : "", NK_STATUS_WORT[k.stand] || k.stand, k.schwere ? `Schwere ${klein(NK_SCHWERE_WORT[k.schwere] || k.schwere)}` : "noch nicht bewertet", datum(k.erfasstAm) ? `erfasst am ${datum(k.erfasstAm)}` : "", dazu].filter(Boolean).join(", ")}`, ziel: ABW });
/** Warum sie noch offen ist : eine Maßnahme über der Frist, die Wirksamkeit, sonst die fehlende Ursache. */
const stehtWarum = (x, a, k) => { const n = liste(x.welt.abweichungen).find((y) => txt(y.id) === k.id) || {}; return a.ueberfaellig.some((m) => m.id === k.id) ? "eine Maßnahme ist über der Frist" : a.wirksamkeitOffen.some((m) => m.id === k.id) ? "die Wirksamkeit ist noch nicht geprüft" : !n.ursache ? "die Ursache ist noch nicht eingetragen" : ""; };
const nachSchwere = (a, b) => rang(a) - rang(b) || txt(a.erfasstAm).localeCompare(txt(b.erfasstAm));

// ---------- Nachweise ----------
/** Ein Hinweis der Kette, Daten auf Deutsch ; bei mehr als fünf Tagen reicht die Zahl. */
const hinweis = (s) => ((txt(s).match(/\d{4}-\d{2}-\d{2}/g) || []).length > 5 ? txt(s).split(":")[0] : txt(s)).replace(/\d{4}-\d{2}-\d{2}/g, (m) => datum(m)).replace(/\s*—\s*/g, ", ");
const nachweise = (x, b) => ketteFuer(b, wochenBefunde({ ...x.q.dokMappe, weeks: (x.wochenJe ||= wochenJeBaustelle(x.q.dokMappe.weeks, (l) => liste(baustellenAusWochen(l)).map((y) => y.aNummer)))(b.aNummer), aNummer: b.aNummer, stichtag: x.heute, jetzt: x.jetzt }));
const fehlt = (k) => k.glieder.filter((g) => g.stand === MAILLON_STAND.FEHLT);
const PROBE = "Das ist eine Vorschau aus den Daten der App, kein Urteil eines Prüfers.";
/** Die Baustellen mit Schichten im Zeitraum, höchstens bis heute (spätere Tage hat noch niemand geleistet). */
const baustellenIn = (x, z) => liste(baustellenAusWochen(x.q.dokMappe.weeks)).filter((b) => b.von && b.von <= x.heute && b.von <= z.bis && b.bis >= z.von);

// ---------- Wiederholungen ----------
function mehrfach(eintraege) {
  const m = new Map(); for (const e of eintraege) { const k = klein(e.was).replace(/\s+/g, " "); if (!k) continue; if (!m.has(k)) m.set(k, { was: e.was, orte: [], n: 0 }); const g = m.get(k); g.n += 1; if (txt(e.ort)) g.orte.push(e.ort); }
  return [...m.values()].filter((g) => g.n > 1).map((g) => ({ ...g, orte: einmal(g.orte) })).sort((a, b) => b.n - a.n || a.was.localeCompare(b.was));
}

const STAND_WORT = { [DB_STAND.vorhanden]: "vorhanden", [DB_STAND.teilweise]: "teilweise", [DB_STAND.nicht_vorhanden]: "noch nicht vorhanden" };

export const QUALITAET = {
  "qm-f1": {
    titel: "Offene Abweichungen", quelle: "Register der Abweichungen",
    leser(x) {
      const a = register(x); if (!a) return ungelesen("Offene Abweichungen");
      const alt = aelterAls(x), z = !alt && x.f.zeit.genannt ? zeitraum(x.f) : null, l = a.offen.filter(passt(x)).filter((k) => (alt ? txt(k.erfasstAm).slice(0, 10) < alt.vor : !z || inZeit(k.erfasstAm, z))).sort(nachSchwere), hoch = l.filter((k) => k.schwere === "hoch").length;
      const wann = alt ? `Älter als ${alt.wort}: ` : z ? `${z.wort}: ` : "";
      if (/\bmeisten\b/iu.test(txt(x.f.roh)) && !x.f.baustelle) {   // S2 25.12 : « Wo gab es die meisten Mängel? » zählt je Baustelle, auch die erledigten
        const auf = new Set(a.offen.map((k) => txt(k.id))), alle = nkSichtbarFuer(liste(x.welt.abweichungen), { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).filter((k) => !k.geloescht && !k.deletedAt), je = new Map(); for (const k of alle.filter((e) => !z || inZeit(e.erfasstAm, z))) { const n = txt((k.ziel || {}).bezeichnung) || "ohne Baustelle", e = je.get(n) || { n, g: 0, o: 0 }; e.g += 1; if (auf.has(txt(k.id))) e.o += 1; je.set(n, e); }
        const r = [...je.values()].sort((p, q) => q.g - p.g || q.o - p.o || p.n.localeCompare(q.n)), vorn = r.filter((e) => r.length && e.g === r[0].g);
        return satz(!r.length ? `${wann}Es ist keine Abweichung erfasst.` : vorn.length > 1 ? `${wann}Gleich viele auf ${vorn.length} Baustellen: ${vorn.slice(0, 3).map((e) => e.n).join(", ")}${vorn.length > 3 ? ` und ${vorn.length - 3} weitere` : ""}, je ${zahlWort(r[0].g, "Abweichung", "Abweichungen")}.` : `${wann}Die meisten Abweichungen gab es auf ${r[0].n}: ${r[0].g}.`, r.map((e) => ({ text: `${e.n}: ${e.g}, davon ${e.o} offen`, ziel: ABW })), { ziel: ABW, max: 12 });
      }
      if (!l.length) return satz(`${wann}Es ist keine Abweichung offen${wo(x)}.`, [], { ziel: ABW });
      return satz(`${wann}${zahlWort(l.length, "Abweichung ist", "Abweichungen sind")} offen${wo(x)}${hoch ? `, ${hoch} davon mit hoher Schwere` : ""}.`, l.map((k) => karte(k, !x.f.baustelle, stehtWarum(x, a, k))), { ziel: ABW });
    },
  },
  "qm-f8": {   // l'origine « Reklamation eines Auftraggebers » du registre
    titel: "Offene Reklamationen", quelle: "Register der Abweichungen (Reklamation eines Auftraggebers)",
    leser(x) {
      const a = register(x); if (!a) return ungelesen("Offene Reklamationen");
      const R = new Set(liste(x.welt.abweichungen).filter((n) => txt(n.herkunft && typeof n.herkunft === "object" ? n.herkunft.art : n.herkunft) === "reklamation").map((n) => txt(n.id)));
      const z = x.f.zeit.genannt ? zeitraum(x.f) : null, l = a.offen.filter((k) => R.has(txt(k.id))).filter(passt(x)).filter((k) => !z || inZeit(k.erfasstAm, z)).sort(nachSchwere), wann = z ? `${z.wort}: ` : "", grenze = "Gezählt ist, was im Register als Reklamation eines Auftraggebers eingetragen ist.";
      return satz(l.length ? `${wann}${zahlWort(l.length, "Reklamation ist", "Reklamationen sind")} offen${wo(x)}.` : `${wann}Es ist keine Reklamation offen${wo(x)}.`, l.map((k) => karte(k, !x.f.baustelle, stehtWarum(x, a, k))), { ziel: ABW, grenze });
    },
  },
  "qm-f9": {   // aucune date d'Audit dans l'app (verwAudit.js : « Kein Auditdatum im System »)
    titel: "Termin für das nächste Audit", quelle: "App (dort ist kein Feld für einen Audit-Termin)", ansicht: BUERO_ANSICHT,   // niemand hat das Datum : jedes Büro-Profil hört dasselbe
    leser: (x) => satz("Den Termin für das nächste Audit kennt die App nicht.", [], !["qmcockpit", "auditmappe"].every((v) => x.menu.includes(v)) ? {} : { ziel: MAPPE, grenze: "Ob die Nachweise bereit sind, kann ich prüfen. Frag mich: « Sind wir bereit für das Audit? »" }),
  },
  "qm-f10": {   // SANTÉ : le nombre seul (vertrag.js). Ni nom, ni lieu, ni blessure ; qui les lit les trouve au Verbandbuch
    titel: "Arbeitsunfälle", ansicht: ["medizinisch", "lohnauto"], quelle: "Verbandbuch (gemeldete Arbeitsunfälle)", darf: (d) => d === "qm" || darfVerbandbuch(d), ansichtFrei: ["qm"], brauchtFuer: { qm: [] }, quelleFuer: { qm: "Register der Abweichungen" }, braucht: ["unfaelle"],
    leser(x) {
      if (!darfVerbandbuch(x.drole)) return unfallImRegister(x);
      const jahr = x.heute.slice(0, 4), z = x.f.zeit.genannt ? zeitraum(x.f) : ((j) => ({ von: `${j}-01-01`, bis: `${j}-12-31`, wort: `Im Jahr ${j}` }))(genanntesJahr(txt(x.f.roh), jahr)), l = x.q.unfaelle.filter((u) => inZeit(u.tag, z)), offen = l.filter((u) => u.offen).length, ohne = x.q.unfaelle.filter((u) => !u.tag).length;
      if (/unfallfrei|seit wann|wie lange|tage?n? seit|letzte[rn]? (?:arbeits)?unfall/iu.test(txt(x.f.roh))) {   // S1 25.12 : « unfallfrei seit wie viel Tagen »
        const t = x.q.unfaelle.map((u) => txt(u.tag).slice(0, 10)).filter((d) => d && d <= x.heute).sort().pop(), n = t ? Math.round((Date.parse(x.heute) - Date.parse(t)) / 864e5) : 0;
        return satz(t ? `Der letzte gemeldete Arbeitsunfall war am ${datum(t)}, ${n ? `vor ${zahlWort(n, "Tag", "Tagen")}` : "heute"}.` : "Es ist kein Arbeitsunfall gemeldet.", [], { grenze: `Gezählt sind die Meldungen in der App.${ohne ? ` ${zahlWort(ohne, "Meldung hat", "Meldungen haben")} kein Datum und ${ohne === 1 ? "zählt" : "zählen"} nicht mit.` : ""}` });
      }
      const gegen = gegenJahr(txt(x.f.roh), jahr);
      if (gegen) { const im = (j) => x.q.unfaelle.filter((u) => txt(u.tag).slice(0, 4) === j).length, a = im(gegen.jetzt), b = im(gegen.zuvor), wort = (n) => (n ? zahlWort(n, "Arbeitsunfall", "Arbeitsunfälle") : "kein Arbeitsunfall"); return satz(`${a === b ? `Gleich viele wie ${gegen.zuvor}` : `${a > b ? "Mehr" : "Weniger"} als ${gegen.zuvor}`}: ${wort(a)} im Jahr ${gegen.jetzt}, ${wort(b)} im Jahr ${gegen.zuvor}.`, [], { grenze: `${gegen.jetzt === jahr ? `${jahr} ist noch nicht vorbei. ` : ""}Gezählt sind die Meldungen in der App.${ohne ? ` ${zahlWort(ohne, "Meldung hat", "Meldungen haben")} kein Datum und ${ohne === 1 ? "zählt" : "zählen"} nicht mit.` : ""}` }); }
      return satz(l.length ? `${z.wort}: ${zahlWort(l.length, "Arbeitsunfall ist", "Arbeitsunfälle sind")} gemeldet${offen ? `, ${offen} noch nicht fertig bearbeitet` : ""}.` : `${z.wort}: Es ist kein Arbeitsunfall gemeldet.`, [],
        { grenze: `Namen und Einzelheiten nenne ich nicht. Sie stehen im Verbandbuch.${ohne ? ` ${zahlWort(ohne, "Meldung hat", "Meldungen haben")} kein Datum und ${ohne === 1 ? "zählt" : "zählen"} nicht mit.` : ""}` });
    },
  },
  "qm-f2": {
    titel: "Überfällige Maßnahmen", quelle: "Register der Abweichungen (Fristen der Maßnahmen)",
    leser(x) {
      const a = register(x); if (!a) return ungelesen("Überfällige Maßnahmen");
      const l = a.ueberfaellig.filter(passt(x)).filter((m) => !x.f.person || klein(m.verantwortlich) === klein(x.f.person)).sort((p, q) => p.frist.localeCompare(q.frist)), wer = x.f.person ? ` bei ${x.f.person}` : "";
      if (!l.length) return satz(`Keine Maßnahme ist überfällig${wo(x)}${wer}.`, [], { ziel: ABW, grenze: "Maßnahmen ohne Frist können nicht überfällig werden." });
      return satz(`${zahlWort(l.length, "Maßnahme ist", "Maßnahmen sind")} überfällig${wo(x)}${wer}.`, l.map((m) => ({ text: `${m.titel || "Ohne Titel"}: ${[m.ort, `Frist war ${datum(m.frist)}`, m.verantwortlich ? `verantwortlich ${m.verantwortlich}` : "niemand benannt"].filter(Boolean).join(", ")}`, ziel: ABW })), { ziel: ABW });
    },
  },
  "qm-f3": {
    titel: "Abweichungen auf einer Baustelle", quelle: "Register der Abweichungen",
    leser(x) {
      const a = register(x); if (!a) return ungelesen("Abweichungen auf einer Baustelle");
      const l = a.offen.filter(passt(x)).sort(nachSchwere);
      if (x.f.baustelle || x.f.auftrag) {
        const zu = nkSichtbarFuer(liste(x.welt.abweichungen), { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }).filter((n) => n.abschluss && passt(x)({ ort: txt(n.ziel && n.ziel.bezeichnung) })).length;
        const spaet = new Set(a.ueberfaellig.filter(passt(x)).map((m) => m.id));
        return satz(l.length ? `${zahlWort(l.length, "Abweichung ist", "Abweichungen sind")} offen${wo(x)}${zu ? `, ${zu} abgeschlossen` : ""}.` : `Es ist keine Abweichung offen${wo(x)}${zu ? `, ${zu} abgeschlossen` : ""}.`,
          l.map((k) => { const c = karte(k, false); return spaet.has(k.id) ? { ...c, text: `${c.text}, Maßnahme überfällig` } : c; }), { ziel: ABW });
      }
      const je = new Map(); for (const k of l) { const o = k.ort || "ohne Baustelle"; je.set(o, [...(je.get(o) || []), k]); }
      if (!l.length) return satz("Auf keiner Baustelle ist eine Abweichung offen.", [], { ziel: ABW });
      return satz(`${zahlWort(l.length, "Abweichung ist", "Abweichungen sind")} offen${je.size > 1 && !je.has("ohne Baustelle") ? `, verteilt auf ${je.size} Baustellen` : ""}.`, [...je].sort((p, q) => q[1].length - p[1].length).map(([o, k]) => ({ text: `${o}: ${k.length} offen (${k.map((n) => n.titel).join(", ")})`, ziel: ABW })), { ziel: ABW, grenze: "Nenne eine Baustelle für die Einzelheiten." });
    },
  },
  "qm-f4": {
    titel: "Wirksamkeit prüfen", quelle: "Register der Abweichungen (Maßnahmen und Wirksamkeit)",
    leser(x) {
      const a = register(x); if (!a) return ungelesen("Wirksamkeit prüfen");
      const l = a.wirksamkeitOffen.filter(passt(x));
      return satz(l.length ? `Bei ${zahlWort(l.length, "Abweichung", "Abweichungen")}${wo(x)} ist die Wirksamkeit noch zu prüfen.` : `Keine Prüfung der Wirksamkeit steht aus${wo(x)}.`, l.map((n) => ({ text: `${n.titel || "Ohne Titel"}${n.ort ? `: ${n.ort}` : ""}, alle Maßnahmen sind erledigt gemeldet`, ziel: ABW })),
        { ziel: ABW, grenze: "Geprüft wird erst, wenn alle Maßnahmen erledigt gemeldet sind." });
    },
  },
  "qm-f5": {
    titel: "Blick des Prüfers", quelle: "Audit-Mappe (Nachweise je Baustelle) und Register der Abweichungen", braucht: ["dokMappe"], gern: ["projekteListe"], gernNur: { projekteListe: ["projektmanager"] }, auch: ["auditmappe"], ansichtFrei: ["projektmanager"],   // Chef 24.12., 18:44, Recht 7 : der Projektmanager sieht, was ein Prüfer fände, NUR für die Baustellen seiner Projekte (der Filter `eigen`)
    leser(x) {
      const pm = x.drole === "projektmanager", P = pm ? x.q.projekteListe : null, MAPPE = { view: pm ? "projekte" : "auditmappe" };
      if (pm && !(P && Array.isArray(P.projekte))) return nichtGelesen("Blick des Prüfers", "Die Projekte konnten nicht gelesen werden. Ohne sie sage ich nichts zu einer Baustelle.", MAPPE);
      const eigen = (b) => !pm || P.projekte.some((p) => liste(p.anrs).some((a) => klein(a) === klein(b.aNummer)) || liste(p.baustellen).some((n) => klein(n) === klein(b.name))), alleOrte = liste(baustellenAusWochen(x.q.dokMappe.weeks)), orte = alleOrte.filter(eigen), NUR = pm ? "Nur die Baustellen deiner Projekte. " : "";
      if (x.f.baustelle || x.f.auftrag) {
        const name = x.f.baustelle || x.f.auftrag, meine = orte.filter((b) => (x.f.baustelle ? istOrt(x, b.name) || liste(x.q.dokMappe.weeks).some((w) => liste(w.blocks).some((k) => liste(k.titles).some((t) => istOrt(x, t)) && liste(k.days).some((d) => d && klein(d.anr) === klein(b.aNummer)))) : klein(b.aNummer) === klein(x.f.auftrag)));
        if (!meine.length && pm && alleOrte.some((b) => (x.f.baustelle ? istOrt(x, b.name) : klein(b.aNummer) === klein(x.f.auftrag)))) return { gemessen: false, recht: true, kopf: `${name} gehört zu keinem deiner Projekte.`, zeilen: [], ziel: MAPPE };
        if (!meine.length) return satz(`${name} steht in keiner lesbaren Woche.`, [], { ziel: MAPPE });
        const K = meine.map((b) => nachweise(x, b)), f = K.flatMap((k) => fehlt(k).map((g) => ({ ...g, nr: k.aNummer }))), un = einmal(K.flatMap((k) => k.glieder.filter((g) => g.stand === MAILLON_STAND.UNGEMESSEN).map((g) => g.wort)));
        const grenze = [un.length ? `Nicht gemessen: ${un.join(", ")}.` : "", x.f.baustelle && meine.some((b) => !istOrt(x, b.name)) ? "Die Nachweise zählen für die ganze A-Nummer." : "", PROBE].filter(Boolean).join(" ");
        if (!meine.some((b) => b.von && b.von <= x.heute)) return satz(`${name} hat noch keinen geleisteten Tag. Ein Prüfer fände noch nichts zu prüfen.`, [], { ziel: MAPPE });
        return satz(f.length ? `Ein Prüfer würde auf ${name} ${zahlWort(f.length, "Lücke", "Lücken")} finden.` : `Ein Prüfer würde auf ${name} keine gemessene Lücke finden.`, f.map((g) => ({ text: `${g.wort}${K.length > 1 ? ` (${g.nr})` : ""}${g.hinweis ? `: ${hinweis(g.hinweis)}` : ""}`, ziel: MAPPE })), { ziel: MAPPE, grenze });
      }
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: plusTage(x.heute, -28), bis: x.heute, wort: "Letzte vier Wochen" }, l = baustellenIn(x, z).filter(eigen).map((b) => ({ b, f: fehlt(nachweise(x, b)) })).sort((p, q) => q.f.length - p.f.length), mit = l.filter((k) => k.f.length);
      if (!l.length) return satz(`${z.wort}: Keine Baustelle ${pm ? "deiner Projekte " : ""}mit geleisteten Tagen.`, [], { ziel: MAPPE });
      return satz(mit.length ? `${z.wort}: Ein Prüfer würde bei ${mit.length} von ${l.length} Baustellen Lücken finden.` : `${z.wort}: Ein Prüfer würde keine gemessene Lücke finden.`, mit.map(({ b, f }) => ({ text: `${txt(b.name) || b.aNummer}, offen: ${f.map((g) => g.wort).join("; ")}`, ziel: MAPPE })), { ziel: MAPPE, grenze: `${NUR}Nenne eine Baustelle für die Einzelheiten. ${PROBE}` });
    },
  },
  "qm-f6": {
    titel: "Was sich wiederholt", quelle: "Register der Abweichungen, Audit-Mappe und Lehren aus der Erfahrung", gern: ["dokMappe", "qualitaetLehren"], auch: ["auditmappe"],
    leser(x) {
      const R = Array.isArray(x.welt.abweichungen) ? nkSichtbarFuer(x.welt.abweichungen, { drole: x.drole, person: x.person, schreibRechte: (x.kontext && x.kontext.schreibRechte) || null }) : null, L = x.q.qualitaetLehren, M = x.q.dokMappe;
      if (!R && !L && !M) return nichtGelesen("Was sich wiederholt", "Weder Abweichungen noch Nachweise noch Lehren konnten gelesen werden. Das ist keine Null.", QM);
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: plusTage(x.heute, -90), bis: x.heute, wort: "Letzte 90 Tage" };
      const alle = M ? baustellenIn(x, z) : [], hier = x.f.baustelle ? alle.find((b) => istOrt(x, b.name)) : null, kunde = klein(hier && hier.kunde), vergleich = kunde ? alle.filter((b) => klein(b.kunde) === kunde) : alle;
      const abw = mehrfach(liste(R).filter((n) => inZeit(n.erfasstAm, z)).map((n) => ({ was: txt(n.titel), ort: txt(n.ziel && n.ziel.bezeichnung) }))).filter((g) => !x.f.baustelle || g.orte.some((o) => istOrt(x, o)));
      const nw = mehrfach(vergleich.flatMap((b) => fehlt(nachweise(x, b)).map((g) => ({ was: g.wort, ort: txt(b.name) || b.aNummer }))));
      const lehren = L ? liste(lektionenFuerLage(L, { baustellen: vergleich.map((b) => ({ name: txt(b.name), kunde: txt(b.kunde) })) })).filter((l) => l.stand === "treffen") : [];
      const n = abw.length + nw.length, fehlen = [R ? "" : "Abweichungen", M ? "" : "Nachweise", L ? "" : "Lehren"].filter(Boolean);
      const grenze = [fehlen.length ? `Nicht gelesen: ${fehlen.join(", ")}.` : "", kunde ? "Verglichen mit den Baustellen desselben Kunden." : "Verglichen sind alle Baustellen."].filter(Boolean).join(" ");
      return satz(n ? `${z.wort}: ${zahlWort(n, "Punkt wiederholt", "Punkte wiederholen")} sich${x.f.baustelle ? `, auch für ${x.f.baustelle}` : ""}.` : `${z.wort}: Nichts Gelesenes wiederholt sich.`,
        [...abw.map((g) => ({ text: `Abweichung « ${g.was} »: ${g.n} Mal${g.orte.length ? ` (${g.orte.join(", ")})` : ""}`, ziel: ABW })), ...nw.map((g) => ({ text: `${g.was} fehlt auf ${g.orte.length} Baustellen (${g.orte.join(", ")})`, ziel: MAPPE })), ...lehren.map((l) => ({ text: `Lehre: ${l.text}`, ziel: QM }))], { ziel: QM, grenze });
    },
  },
  "qm-f7": {
    titel: "DB-Erklärung", quelle: "Matrix der DB-Erklärung (17 Punkte, Reformen R1 bis R17)", ansicht: ["qmcockpit"],
    leser() {
      const je = (s) => DB_ANFORDERUNGEN.filter((a) => a.erklaert === s), R = Array.from({ length: 17 }, (_, i) => `R${i + 1}`);
      const zeilen = R.map((r) => { const P = DB_ANFORDERUNGEN.filter((a) => a.reformen.includes(r)); return { text: P.length ? `${r}: ${P.map((a) => `${STAND_WORT[a.erklaert] || a.erklaert}, ${a.anforderung.replace(/\.$/, "")} (${a.code})`).join("; ")}` : `${r}: in der Matrix keinem Punkt zugeordnet`, ziel: QM }; });
      const ohne = DB_ANFORDERUNGEN.filter((a) => !a.reformen.length).map((a) => ({ text: `Ohne Reform: ${STAND_WORT[a.erklaert] || a.erklaert}, ${a.anforderung.replace(/\.$/, "")} (${a.code})`, ziel: QM }));
      return satz(`Von ${DB_ANFORDERUNGEN.length} Punkten der DB-Erklärung sind ${je(DB_STAND.vorhanden).length} vorhanden, ${je(DB_STAND.teilweise).length} teilweise und ${je(DB_STAND.nicht_vorhanden).length} noch nicht vorhanden.`, [...zeilen, ...ohne], { ziel: QM, max: 20, grenze: "Das ist der erklärte Stand, eine Obergrenze. Ob ein Punkt erfüllt ist, prüft ein Mensch im Audit." });
    },
  },
};
for (const id of ["qm-f1", "qm-f2", "qm-f3", "qm-f4", "qm-f8"]) { const L = QUALITAET[id], lesen = L.leser; L.leser = (x) => eigene(x, lesen.call(L, x), id); }
