// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE LN & GELD (K2) — LES MODULES d'aujourd'hui des groupes Abläufe, LN, Projekte et Geld :
//  pour chacun, le bâtiment de la ville qui le porte, ce que le Zwilling y fait (concept V1, ch. 6), ce qu'il lit et sa règle.
//  Forme commune avec K1 et K3 : { id, name, haus, orte, ansicht, tut, lesen({ basis, app, rechte, profil, heute }) → données | null,
//  befund(données) → Befund }. null ou une erreur « … nicht gelesen » = non lu. La règle est celle du module de l'app (zwillingRegler/verhalten/*), appelée
//  telle quelle ; les quatre qui manquaient sont dans regeln.js. Les calculs lourds sont chargés quand on ouvre le module.
//  `personen` : les lignes peuvent nommer quelqu'un (tues sans le droit de voir les noms). `schwer` : lu seulement à l'ouverture.
//  LOHN : un avancement en nombres, jamais un montant ni une personne ; aucun fichier de src/modules/lohn n'est appelé d'ici.
// ============================================================
import { lnManagementListe } from "../../../../ln/management.js";
import { lnBefund } from "../../../../zwillingRegler/verhalten/lnZwilling.js";
import { projekteBefund, projektierungBefund } from "../../../../zwillingRegler/verhalten/projekteZwilling.js";
import { koordAufgabenBefund } from "../../../../zwillingRegler/verhalten/qmZwilling.js";
import { meineAufgabenBefund, tagesberichtBefund } from "../../../../zwillingRegler/verhalten/aufgabenZwilling.js";
import { periodeBefund } from "../../../../zwillingRegler/verhalten/periodeZwilling.js";
import { FUNKTION_ABTEILUNG } from "../../../../tagesbericht/zwillingLernenKomplett.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { allEinsaetze } from "../../../../../lib/woche.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { namenNachRecht } from "../../namenRecht.js";
import { PLANSPIEL_PROFILE } from "../../schalter.js";
import { ablaufBefund, kettenBefund, anschlagBefund, abschlussBefund, lohnBefund } from "./regeln.js";

const TAG_MS = 864e5;
const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
const imMonat = (iso, monat) => String(iso || "").slice(0, 7) === monat;
const vormonat = (heute) => { const [j, m] = heute.split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; };

/** Le mot de chaque source dans la rue (« Gelesen »). */
export const WORT = Object.freeze({ wochen: "Wochenplan", stamm: "Stammdaten", lnState: "Leistungsnachweise", dokumente: "Dokumente", projekte: "Projekte", projektierung: "Sicherungspläne", anschlaege: "Anschläge", ablaeufe: "Abläufe", ketten: "Ketten", koordination: "Aufgaben", abweichungen: "Abweichungen", kraftstoff: "Tankanfragen", statistik: "Kosten", geld: "Rechnungen", bilanz: "Wochenbilder", bestaetigung: "Bestätigungen", ist: "Ist-Zeiten", abschluss: "Abschluss-Stand" });
/** Une source obligatoire tombée → tout le module est « nicht gelesen », et il dit laquelle. */
export function fehltFehler(namen) { const w = namen.map((n) => WORT[n] || n); return Object.assign(new Error(`${w.join(", ")}: nicht gelesen.`), { fehlt: w }); }
const alle = async (basis, namen) => { const w = await Promise.all(namen.map((n) => basis(n))), f = namen.filter((_, i) => w[i] == null); if (f.length) throw fehltFehler(f); return w; };
/** Les noms de personnes : la règle de la ville (namenRecht.js), sinon les phrases qui en portent se taisent. */
export const namenDarf = (profil) => namenNachRecht(profil, { an: schalterAn }) ?? PLANSPIEL_PROFILE.includes(profil);
const PERSON = / bei .+$/, MIT_PERSON = /^(Funktion fehlt bei|Eingeplant:)/;
export const ohnePersonen = (b) => ({ ...b, zeilen: (b.zeilen || []).map((z) => ({ ...z, grund: MIT_PERSON.test(z.grund || "") ? z.grund.replace(PERSON, "") : z.grund, warum: (z.warum || []).filter((x) => !MIT_PERSON.test(x)) })) });
const still = (regel) => (d) => (d.namen === false ? ohnePersonen(regel(d)) : regel(d));

/** Les LN : la liste de l'écran LN-Management, toutes semaines pour les délais, six semaines pour ce qui est attendu. */
export function lnListen({ wochen, stamm, lnState, dokumente, heute }) {
  const alleLn = wochen.flatMap((w) => { try { return lnManagementListe(w, lnState || {}, stamm, dokumente || null); } catch { return []; } });
  const ab = ms(heute) - 42 * TAG_MS;
  return { alle: alleLn, liste: alleLn.filter((e) => e && e.dd instanceof Date && e.dd.getTime() >= ab) };
}
const lnLesen = (postfach) => async ({ basis, heute, profil }) => {
  const w = await alle(basis, ["wochen", "stamm", "lnState", "dokumente"]);
  return { ...lnListen({ wochen: w[0], stamm: w[1], lnState: w[2], dokumente: w[3], heute }), heute, postfach, namen: namenDarf(profil) };
};

/** Projektierung : tous les dossiers en cours, un par ligne — le besoin calculé contre les Schichten déjà posées. */
export function projektierungAlle({ dossiers = [], anzahl = 0 }) {
  const zeilen = [];
  let ohne = 0, personen = 0;
  for (const d of dossiers) {
    const b = projektierungBefund({ bedarf: d.bedarf, schichten: d.schichten, titel: d.titel });
    if (!b.zeilen || !b.zeilen.length) { zeilen.push({ key: d.id, tag: "–", klein: "nicht berechnet", wer: d.titel, grund: "Kein Bedarf berechenbar: der Sicherungsplan ist unvollständig", ton: "info" }); continue; }
    const n = b.zeilen.reduce((s, z) => s + (parseInt(z.tag, 10) || 0), 0), leer = !d.schichten.length;
    personen += n; if (leer) ohne++;
    zeilen.push({ key: d.id, tag: `${n}×`, klein: "je Schicht", wer: d.titel, was: d.bis ? `gilt bis ${d.bis.split("-").reverse().join(".")}` : "",
      grund: leer ? "Bedarf steht, aber noch keine Schicht im Wochenplan" : `${d.schichten.length} ${d.schichten.length === 1 ? "Schicht" : "Schichten"} im Wochenplan`,
      warum: b.zeilen.map((z) => `${z.wer}: ${z.tag.replace("×", "")} ${z.klein}`), ton: leer ? "orange" : "ok" });
  }
  zeilen.sort((a, b) => (a.ton === "orange" ? 0 : 1) - (b.ton === "orange" ? 0 : 1));
  return {
    titel: ohne ? `${ohne} ${ohne === 1 ? "Sicherungsplan hat" : "Sicherungspläne haben"} noch keine Schicht im Wochenplan` : zeilen.length ? "Jeder Sicherungsplan ist im Wochenplan" : "Kein laufender Sicherungsplan",
    sub: "Aus jedem laufenden Sicherungsplan: Personen, Funktionen, und ob der Wochenplan sie schon hat.",
    zahlen: [{ n: zeilen.length, text: "laufende Pläne", ton: "info" }, { n: ohne, text: "ohne Schicht", ton: ohne ? "orange" : "ok" }, { n: personen, text: "Personen je Schicht", ton: "info" }],
    zeilen, ruhig: !ohne, ruhigText: zeilen.length ? "Jeder Sicherungsplan ist im Wochenplan" : anzahl ? "Kein laufender Sicherungsplan" : "Kein Sicherungsplan angelegt", listeLabel: "Laufende Sicherungspläne",
  };
}

/** Le jour précédent travaillé : le Tagesbericht se fait sur une journée finie. Rend { datum, week } ou null. */
export function letzterArbeitstag(wochen, heute) {
  let best = null;
  for (const e of allEinsaetze({ weeks: wochen })) {
    if (!e || (e.wirk && e.wirk.zaehlt === false)) continue;
    const d = isoDay(dayDate(e.monday, e.tag));
    if (d && d < heute && (!best || d > best.datum)) best = { datum: d, week: wochen[e.wi] };
  }
  return best;
}

/** Les Einsätze du mois, datés, une fois. */
export const einsaetzeDatiert = (wochen) => allEinsaetze({ weeks: wochen }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));

/** Le mois à clore : le précédent tant qu'il n'est pas fermé, puis celui qui court. */
export function abschlussMonat(status, heute) {
  const v = vormonat(heute);
  return !status || status[v] !== "geschlossen" ? v : heute.slice(0, 7);
}

/** Les points qui retiennent la clôture, comptés par les règles de l'écran (abschlussPruefung, istUnentschieden). null = non lu. */
export async function abschlussPunkte({ basis, heute }) {
  const [wochen, stamm, lnState, dokumente, best, ist, status, kraft, st] = await Promise.all(["wochen", "stamm", "lnState", "dokumente", "bestaetigung", "ist", "abschluss", "kraftstoff", "statistik"].map((n) => basis(n)));
  if (!wochen) throw fehltFehler(["wochen"]);
  const [{ abschlussPruefung, abschliessbarAb }, { wochenStatus }, { istUnentschieden }] = await Promise.all([import("../../../../abschluss/logic.js"), import("../../../../bestaetigung/logic.js"), import("../../../../zeitbefund/logic.js")]);
  const monat = abschlussMonat(status, heute), einsaetze = einsaetzeDatiert(wochen).filter((e) => e.date && imMonat(isoDay(e.date), monat));
  let statusMap = null;
  if (best) { statusMap = new Map(); for (const w of wochen) for (const [k, v] of wochenStatus(w, best.conf, best.conf2)) statusMap.set(k, v); }
  const pr = abschlussPruefung({ einsaetze, statusMap, monat, lnState: lnState || {}, wochen, dokumente: dokumente || undefined, nurBestaetigt: true });
  const p = (id) => pr.punkte.find((x) => x.id === id).offen;
  const je = new Map(einsaetze.map((e) => [e.id, e]));
  const istOffen = ist ? Object.entries(ist).filter(([id, r]) => r && je.has(id) && istUnentschieden({ ist: r, plan: { von: je.get(id).von, bis: je.get(id).bis } })).length : null;
  let belege = null, kosten = null;
  if (kraft) { const { belegFehlt } = await import("../../../../kraftstoff/logic.js"); belege = kraft.anfragen.filter((a) => a && !a.geloescht && a.schichtInfo && imMonat(a.schichtInfo.datum, monat) && belegFehlt(a, new Date(`${heute}T12:00:00`))).length; }
  if (st) { const { offeneVorschlaege } = await import("../../../../statistik/logic.js"); kosten = offeneVorschlaege((st.alleKosten || []).filter((k) => k && imMonat(k.datum, monat)), st.zuordnungen); }
  let lnBis = null, lnOhneTermin = 0;
  if (lnState && dokumente) {
    const { alle: a } = lnListen({ wochen, stamm, lnState, dokumente, heute });
    for (const z of lnBefund({ liste: a.filter((e) => e && e.dd instanceof Date && imMonat(isoDay(e.dd), monat)), alle: a, heute }).zeilen) {
      if (z.t) { const t = new Date(z.t).toISOString().slice(0, 10); if (t >= heute && (!lnBis || t > lnBis)) lnBis = t; else if (t < heute) lnOhneTermin++; } else lnOhneTermin++;
    }
  }
  return {
    monat, heute, frei: abschliessbarAb(monat), stand: status ? status[monat] || "offen" : null, lnBis, lnOhneTermin, unbestaetigt: best ? p("bestaetigt") : null, istOffen,
    punkte: [{ id: "bestaetigt", offen: best ? p("bestaetigt") : null }, { id: "ist", offen: istOffen }, { id: "belege", offen: belege }, { id: "ln", offen: lnState && dokumente ? p("ln") : null }, { id: "kosten", offen: kosten }],
  };
}

/** Kraftstoff : les semaines estimées par la règle du module ; les montants ne sortent que pour le profil Kraftstoff (Z1, 13.12). */
async function kraftstoffLesen({ basis, profil, heute }) {
  const w = await alle(basis, ["kraftstoff", "wochen", "stamm"]);
  const [k, wochen, stamm] = w;
  const [{ wochenVerbrauch }, { wegToleranzWert }, { echterVerbrauch }, { kraftstoffBefund }] = await Promise.all([import("../../../../kraftstoff/verbrauchSchaetzung.js"), import("../../../../kraftstoff/wegToleranz.js"), import("../../../../kraftstoff/logic.js"), import("../../../../zwillingRegler/verhalten/kraftstoffZwilling.js")]);
  const preisEurL = +(stamm.preis || 0) || null, ab = ms(heute) - 56 * TAG_MS;
  const nah = wochen.filter((x) => { const d = dayDate(x.monday, 0); return d && d.getTime() >= ab; });   // les demandes ouvertes portent sur des Schichten récentes
  const daten = { anfragen: k.anfragen, schwelleProzent: k.regeln.schwelleProzent, wochen: nah.map((week) => wochenVerbrauch({ week, mitarbeiter: stamm.mitarbeiter || [], unterkuenfte: k.unterkuenfte, matrix: k.matrix, fahrzeuge: k.fahrzeuge, preisEurL, anfragen: k.anfragen, schwelleProzent: k.regeln.schwelleProzent, wegToleranzProzent: wegToleranzWert(k.regeln) })) };
  try { daten.fahrzeugVerbrauch = echterVerbrauch({ anfragen: k.anfragen, transaktionen: k.transaktionen }, { preisEurL, fahrzeuge: k.fahrzeuge }); } catch { daten.fahrzeugVerbrauch = []; }
  return { rechne: kraftstoffBefund, daten, ohneBetrag: profil !== "kraftstoff" };
}
const EURO = /€/;
/** Sans le profil Kraftstoff : l'écart en pour cent et sa raison, aucun montant. */
export const betragWeg = (b) => ({ ...b, zeilen: (b.zeilen || []).map((z) => ({ ...z, grund: EURO.test(z.grund || "") ? (z.ton === "rot" ? "weicht ohne Begründung vom geplanten Weg ab" : z.tag === "Beleg" ? "Tankbeleg höher als die Auszahlung" : "weicht vom geplanten Weg ab, Begründung liegt vor") : z.grund, warum: (z.warum || []).filter((x) => !EURO.test(x)) })) });

/** Statistik : le résultat de l'année par Baustelle, une seule fois pour Kosten, Wirtschaftlichkeit et Defizite. */
const ERGEBNIS = new WeakMap();
async function ergebnisLesen({ basis, heute }) {
  const w = await alle(basis, ["statistik", "geld", "wochen", "stamm"]);
  const [st, g, wochen, stamm] = w, ist = (await basis("ist")) || {};
  if (ERGEBNIS.has(g)) return ERGEBNIS.get(g);
  const lauf = (async () => {
    // AU-8.8 (22.12, C2-KONZEPT-RECHTE) : la ville ne lit pas la paie. Ni lohnkonfig, ni Sonderfälle, ni Büro, ni AZK ; seule la somme déposée par Baustelle
    const [F, E, G] = await Promise.all([import("../../../../statistik/firmenkosten.js"), import("../../../../ln/erloesSchicht.js"), import("../../../../../lib/geld.js")]);
    const data = { weeks: wochen, stammdaten: stamm };
    const r = F.firmenErgebnis({ data, fin: G.normFin(g.fin), fuelwk: g.fuelwk, rechnreg: g.rechnreg || { rows: [] }, ist, st, quellen: null, periode: "jahr", anker: new Date(`${heute}T12:00:00`), lohnAgregate: g.lohnAgregate, schichtRechnung: E.schichtRechnungKarte(g.erloes), befund: null, lohnZaehlt: () => false });
    return r && r.res && Array.isArray(r.res.zeilen) ? r : null;
  })().catch((e) => { console.error(e); return null; });
  ERGEBNIS.set(g, lauf);
  return lauf;
}
const einsaetzeVon = (geld) => ((geld && geld.all) || []).map((e) => ({ baustelle: e.baustelle, datum: e.date instanceof Date ? isoDay(e.date) : String(e.date || "").slice(0, 10), zaehlt: !(e.wirk && e.wirk.zaehlt === false) }));
/** Une somme qui ne compte pas toutes les Baustellen le dit, et une perte ne s'appelle pas « Gewinn ». Le mot est court (la façade coupe), la phrase est dans `sub`. */
export function ergebnisWort(b, { zeilen = [], heute = "" } = {}) {
  const da = zeilen.filter((z) => z && z.baustelle && z.baustelle !== "—"), n = da.filter((z) => !z.lohnkostenFehlen && +z.erloes > 0).length, m = da.length, jahr = heute.slice(0, 4);
  if (!(b.zahlen || []).some((z) => z.text === "Gewinn gemessen")) return b;
  const satz = !n ? `Ergebnis ${jahr}: nicht berechenbar.` : n < m ? `Ergebnis ${jahr}: nur ${n} von ${m} Baustellen gezählt, bei den anderen fehlen Rechnung oder Kosten.` : `Ergebnis ${jahr}: alle Baustellen gezählt.`;
  return { ...b, sub: [satz, b.sub].filter(Boolean).join(" "), zahlen: b.zahlen.map((z) => (z.text !== "Gewinn gemessen" ? z : n ? { ...z, text: n < m ? `Ergebnis (${n} von ${m})` : `Ergebnis ${jahr}` } : { n: "–", text: "Ergebnis unbekannt", ton: "info" })) };
}
/** La somme déposée par année n'a pas de jour : `kostenJeTag` ne la contient pas, « gemessen bis heute » l'oubliait et montrait un gain là où « Defizite » dit une perte. Elle compte ici sans jour (""). */
export const mitSummeOhneTag = (z) => {
  if (!z || !z.kostenJeTag) return z;
  const ct = (x) => Math.round((+x || 0) * 100), rest = ct(z.kosten) - Object.values(z.kostenJeTag).reduce((s, x) => s + ct(x), 0);
  return rest ? { ...z, kostenJeTag: { ...z.kostenJeTag, "": (ct(z.kostenJeTag[""]) + rest) / 100 } } : z;
};
const statistik = (art) => async (k) => {
  const r = await ergebnisLesen(k);
  if (!r) return null;
  const Z = await import("../../../../zwillingRegler/verhalten/geldZwilling.js"), heute = k.heute, von = `${heute.slice(0, 4)}-01-01`, bis = `${heute.slice(0, 4)}-12-31`, zeilen = r.res.zeilen;
  if (art === "defizit") return { rechne: Z.defizitBefund, daten: { zeilen } };
  if (art === "rentab") return { rechne: (d) => ergebnisWort(Z.wirtschaftBefund(d), d), daten: { zeilen: zeilen.map(mitSummeOhneTag), einsaetze: einsaetzeVon(r.geld), heute, von, bis, ohneLohn: !!r.lohnFehlt } };
  return { rechne: Z.kostenBefund, daten: { posten: Z.postenAusHerkunft(zeilen), einsaetze: einsaetzeVon(r.geld), heute, von, quelle: "direkt zugeordnete Kostenpositionen, ohne Lohn und Umlage" } };
};
/** Rien trouvé parce que rien n'a pu être mesuré : dit par un objet et `ungemessen` (jamais « alles frei » sur la carte). */
export const ungemessen = (b) => (!(b.zeilen || []).length && /nicht gemessen/.test(b.titel || b.ruhigText || "") ? { ...b, ungemessen: true, zeilen: [{ key: "ungemessen", tag: "nicht gemessen", wer: "Noch kein Urteil möglich", grund: b.titel || b.ruhigText, warum: [b.sub || b.ruhigSub].filter(Boolean), ton: "info" }] } : b);
const rechnen = (d) => ungemessen(d.ohneBetrag ? betragWeg(d.rechne(d.daten)) : d.rechne(d.daten));

/** « Geste: person_eingesetzt · Name · … » : le code du Verlauf n'est pas un mot d'écran. */
export const gesteWort = (t) => String(t || "").replace(/^Geste: [a-z0-9]+(?:_[a-z0-9]+)+(?: · |(?=\s*\(Verlauf\)))/, "Geste: ");
/** Bilanz : la dernière semaine finie, avec ses deux photos ; la semaine en cours n'a pas encore la seconde.
 *  Le Verlauf se cherche par les cas de la PÉRIODE (`vorher`) : avec les photos brutes (`file`), aucune geste ne serait trouvée. */
async function bilanzLesen({ basis }) {
  const w = await alle(basis, ["bilanz", "wochen"]);
  const [{ bilanzZeitraeume, bilanzDerWoche }, { verlaufFuerBilanz }, { verlaufListe }, { wochenMessen }, { verhindertBefund }] = await Promise.all([import("../../../../../lib/smart/bilanzWoche.js"), import("../../../../../lib/verlaufMarke.js"), import("../../../../../lib/verlauf.js"), import("../../../../zwillingRegler/stundenKette.js"), import("../../../../zwillingRegler/verhalten/appZwilling.js")]);
  const z = (bilanzZeitraeume(w[0], { jetzt: new Date().toISOString() }) || []).find((x) => x && x.nachher !== "jetzt") || null;
  const { verlaufGanzAus } = await import("../../../../../lib/verlaufGanzAus.js");   // Verlauf éteint : la porte rend [] ; ici « nicht gemessen », jamais 0
  const bilanz = z ? bilanzDerWoche(z, { verlauf: verlaufGanzAus() ? null : (await verlaufFuerBilanz([z], verlaufListe).catch(() => null)) || null }) : null;
  const von = z ? ms(z.von) - 7 * TAG_MS : 0, bis = z ? ms(z.bis) + 35 * TAG_MS : 0;
  const nah = w[1].filter((x) => { const d = dayDate(x.monday, 0); return d && d.getTime() >= von && d.getTime() <= bis; });
  return { rechne: (d) => { const b = verhindertBefund(d), neu = (t) => String(t || "").replace(/[Dd]iese Woche/g, (m) => (m[0] === "D" ? "Letzte Woche" : "letzte Woche")); return { ...b, titel: neu(b.titel), ruhigText: neu(b.ruhigText), ruhigSub: neu(b.ruhigSub), zeilen: (b.zeilen || []).map((z) => ({ ...z, warum: (z.warum || []).map(gesteWort) })) }; }, daten: { bilanz, einsaetze: z ? wochenMessen(nah, {}).einsaetze : [], recht: true } };
}

/** Les mots d'un chiffre, assez courts pour le téléphone. « 3 von 3 gemessen » se tait ; « 2 von 3 gemessen » reste (mesure partielle). */
export const zahlWort = (t) => String(t || "").replace(/ · (\d+) von (\d+) gemessen$/, (x, a, b) => (a === b ? "" : x)).replace(/ · \d+ Schichten? geplant$/, "").replace(/ \((je|keine) [^)]*\)$/, "").replace(/(nicht gemessen)[: (].*$/, "$1").replace(/^Fahrzeug auffällig — nicht gemessen$/, "Fahrzeuge nicht gemessen");
const zahlenKurz = (b) => (b && Array.isArray(b.zahlen) ? { ...b, zahlen: b.zahlen.map((z) => ({ ...z, text: zahlWort(z.text) })) } : b);
/** Le profil a-t-il cet écran dans l'app ? (droits vivants, passés par l'appelant ; sans droits connus : non) */
export const darf = (rechte, ansicht) => (Array.isArray(rechte) ? rechte.includes(ansicht) : rechte instanceof Set ? rechte.has(ansicht) : false);
// `rechte: []` (Abläufe) : la ville a déjà lu les dossiers avec les droits du profil, rien de plus n'est lu.
// La garde est ICI, avant la première lecture : un profil sans l'écran ne lit rien, quel que soit l'affichage qui appelle.
const m = (id, name, haus, orte, ansicht, tut, lesen, befund, { quellen = [], rechte = [ansicht], ...extra } = {}) => Object.freeze({ id, name, haus, orte: Object.freeze(orte), ansicht, rechte: Object.freeze(rechte), tut, lesen: async (k) => { if (!k || (rechte.length && !rechte.some((r) => darf(k.rechte, r)))) throw Object.assign(new Error("kein Recht"), { art: "recht" }); return lesen(k); }, befund: (d) => zahlenKurz(befund(d)), quellen: Object.freeze(quellen.map((q) => [q, WORT[q]])), ...extra });
// LOHN : `ansicht: null` — la ville n'y ouvre rien (« Lohnbuchhaltung bleibt außen, ohne Link » : son bâtiment n'a pas d'intérieur, les deux rues sont au Bahnhof 6 « Freigegeben ») ; le droit reste celui de l'écran.

/** L'ordre de lecture : Abläufe, LN & Projekte, Geld. */
export const MODULE_LN_GELD = Object.freeze([
  m("ln", "Leistungsnachweise", "prof.lnb", ["mod.ln"], "ln", "Bereitet jeden Leistungsnachweis aus Plan und Durchführung vor, prüft ihn vor dem Versand und sagt, wann er zurückkommt.", lnLesen(false), still(lnBefund), { quellen: ["wochen", "stamm", "lnState", "dokumente"] }),
  m("postfach", "LN-Postfach", "prof.lnb", ["mod.postfach"], "postfach", "Zeigt, welche Leistungsnachweise noch fehlen und wann Nachfassen wirkt.", lnLesen(true), still(lnBefund), { quellen: ["wochen", "stamm", "lnState", "dokumente"] }),
  m("projekte", "Projekte", "prof.projektmanager", ["mod.projekte"], "projekte", "Rechnet voraus, ob die Stunden aus dem Leistungsverzeichnis bis zum Ende reichen, und meldet den Nachtrag rechtzeitig.",
    async ({ basis, heute, profil }) => { const w = await alle(basis, ["projekte", "wochen"]); return { ...w[0], weeks: w[1], heute, namen: namenDarf(profil) }; }, still(projekteBefund), { quellen: ["projekte", "wochen"] }),
  m("projektierung", "Projektierung", "prof.projektmanager", ["mod.projekte"], "projekte", "Liest den Bedarf aus dem Sicherungsplan und vergleicht ihn mit dem Wochenplan.",
    async ({ basis, heute }) => {
      const w = await alle(basis, ["projektierung", "wochen"]);
          const [{ planVon, modellMitKorrekturen }, { schichtenZumPlan, geltung }, { bedarfVon }] = await Promise.all([import("../../../../projektierung/dossier.js"), import("../../../../projektierung/wochenplan.js"), import("../../../../projektierung/besetzung.js")]);
      const dossiers = [];
      for (const d of w[0].dossiers) {
        const kopf = (d.modell && d.modell.kopf) || {}, g = geltung(kopf);
        if (g && g.bis < heute) continue;   // un plan sorti de vigueur ne demande plus personne
        let bedarf;
        try { const modell = modellMitKorrekturen(d.modell, d.korrekturen); bedarf = modell ? { personal: bedarfVon(planVon(d, { haus: w[0].haus })) } : null; } catch { bedarf = null; }
        dossiers.push({ id: d.id, titel: kopf.baustelle || kopf.titel || kopf.nummer || "Sicherungsplan", bis: g ? g.bis : null, bedarf, schichten: schichtenZumPlan(w[1], kopf).schichten || [] });
      }
      return { dossiers, anzahl: w[0].anzahl };
    }, projektierungAlle, { schwer: true, quellen: ["projektierung", "wochen"] }),
  m("anschlaege", "Anschläge", "prof.einsatzleiter", ["mod.plan"], "plan", "Zeigt, wer einen Anschlag nicht gelesen hat und welche Schicht das gefährdet.",
    async ({ basis, heute }) => {
      const w = await alle(basis, ["anschlaege", "wochen", "stamm"]);
          const [A, { aushangVorSchicht }, { isSakraFn }] = await Promise.all([import("../../../../anschlaege/logic.js"), import("../../../../zwillingRegler/verhalten/aushangVorSchicht.js"), import("../../../../../lib/lohn.js")]);
      const mitarbeiter = w[2].mitarbeiter || [], istSakra = (x) => isSakraFn(x.funktion), jetzt = heute === isoDay(new Date()) ? new Date() : new Date(`${heute}T12:00:00`);
      return { offen: A.offeneLesebestaetigungen(w[0].anschlaege, w[0].lesungen, mitarbeiter.filter((x) => x && x.name), { istSakra, jetzt }), schichten: aushangVorSchicht({ ...w[0], mitarbeiter, data: { weeks: w[1] }, istSakra, jetzt }), aktiv: A.alleAnschlaege(w[0].anschlaege).filter((a) => A.istGueltig(a, jetzt)).length };
    }, anschlagBefund, { personen: true, quellen: ["anschlaege", "wochen", "stamm"] }),

  m("ablaeufe", "Abläufe", "prof.teamleiter", ["mod.tagesberichte_team"], "mein_zwilling", "Vergleicht jeden laufenden Ablauf mit seinem Modell: Verzug, übersprungene Schritte, wer aufhält.",
    async ({ app, heute }) => { const q = (app && app._q) || {}; return q.dossiers && Array.isArray(q.dossiers.ketten) ? { dossiers: q.dossiers, verlauf: q.netzVerlauf || null, funktionProfil: FUNKTION_ABTEILUNG, heute } : null; }, ablaufBefund, { ansicht: null, rechte: [], quellen: ["ablaeufe"] }),
  m("ketten", "Ketten", "prof.teamleiter", ["mod.koord"], "koord", "Zeigt, bei welchem Schritt eine Kette steht und warum der nächste nicht startet.",
    async ({ basis }) => { const [ketten] = await alle(basis, ["ketten"]); const [{ KETTEN_DEFINITIONEN }, { SCHRITT_WORT }] = await Promise.all([import("../../../../../lib/ketten/repository.js"), import("../../../../ketten/wortlaut.js")]); return { ketten, definitionen: KETTEN_DEFINITIONEN, wort: (s) => SCHRITT_WORT[`kette.schritt.${s.code}`] || s.label || s.code }; }, kettenBefund, { quellen: ["ketten"] }),
  m("koordination", "Koordination", "prof.teamleiter", ["mod.koord"], "koord", "Schlägt eine Aufgabe zur Abnahme vor, sobald ihre Ursache verschwunden ist.", (k) => aufgabenLesen(k, true), koordAufgabenBefund, { quellen: ["koordination"] }),
  m("aufgaben", "Aufgaben", "prof.teamleiter", ["mod.todosall", "mod.todos"], "todos", "Reiht die Aufgaben nach ihrer Wirkung und misst, ob ihr Grund noch besteht.", (k) => aufgabenLesen(k, false), meineAufgabenBefund, { quellen: ["koordination"] }),
  m("tagesbericht", "Tagesbericht", "prof.teamleiter", ["mod.berichte"], "berichte", "Füllt den Tagesbericht mit dem vor, was am letzten Arbeitstag wirklich getan wurde.",
    async ({ basis, heute }) => {
      const w = await alle(basis, ["wochen", "lnState"]);
          const t = letzterArbeitstag(w[0], heute);
      return { week: t ? t.week : null, datum: t ? t.datum : heute, lnState: w[1], periode: "tag", ist: (await basis("istMagazine")) || undefined };
    }, tagesberichtBefund, { quellen: ["wochen", "lnState"] }),

  m("kraftstoff", "Kraftstoff", "prof.kraftstoff", ["mod.fuel"], "fuel", "Vergleicht jede Tankanfrage mit der geplanten Fahrt und dem Verbrauch des Fahrzeugs.", kraftstoffLesen, rechnen, { personen: true, schwer: true, quellen: ["kraftstoff", "wochen", "stamm"] }),
  m("zuordnung", "Kosten-Zuordnung", "prof.statistiker", ["mod.statzuord"], "statzuord", "Schlägt für jede Kostenposition die Baustelle vor.",
    async ({ basis, heute }) => {
      const w = await alle(basis, ["statistik", "wochen"]);
          const [{ kostenZuordnungListe }, { zuordnungBefund }] = await Promise.all([import("../../../../statistik/logic.js"), import("../../../../zwillingRegler/verhalten/geldZwilling.js")]);
      const baustellen = [...new Set(allEinsaetze({ weeks: w[1] }).map((e) => e.baustelle).filter(Boolean))];
      return { rechne: (d) => { const b = zuordnungBefund(d); return { ...b, zeilen: (b.zeilen || []).map((z) => ({ ...z, wer: String(z.wer || "").replace(/ \[[a-z_]+\]$/, "") })) }; }, daten: { liste: kostenZuordnungListe({ kostenPositionen: w[0].alleKosten || [], decisions: w[0].zuordnungen || {}, einstellungen: w[0].einstellungen || null, baustellen }), heute } };
    }, rechnen, { schwer: true, quellen: ["statistik", "wochen"] }),
  m("kosten", "Kosten je Baustelle", "prof.statistiker", ["mod.statkosten", "mod.kosten"], "statkosten", "Rechnet die Kosten je Baustelle aus dem Gemessenen voraus.", statistik("kosten"), rechnen, { schwer: true, quellen: ["statistik", "geld", "wochen", "stamm"] }),
  m("wirtschaft", "Wirtschaftlichkeit", "prof.statistiker", ["mod.rentab", "mod.finanzen"], "rentab", "Zeigt je Baustelle, was sie bringt, gemessen und vorausgerechnet.", statistik("rentab"), rechnen, { schwer: true, quellen: ["statistik", "geld", "wochen", "stamm"] }),
  m("defizit", "Defizite", "prof.statistiker", ["mod.defizit"], "defizit", "Sagt zu jedem Defizit, an welcher Stelle der Kette es entsteht.", statistik("defizit"), rechnen, { schwer: true, quellen: ["statistik", "geld", "wochen", "stamm"] }),
  m("monat", "Monat", "prof.statistiker", ["mod.monat"], "monat", "Rechnet die Stunden des Monats bis zum letzten Tag voraus.", async ({ basis, heute }) => { const [weeks] = await alle(basis, ["wochen"]); return { weeks, art: "monat", heute }; }, periodeBefund, { quellen: ["wochen"] }),
  m("quartal", "Quartal", "prof.statistiker", ["mod.quartal"], "quartal", "Rechnet die Stunden des Quartals bis zum letzten Tag voraus.", async ({ basis, heute }) => { const [weeks] = await alle(basis, ["wochen"]); return { weeks, art: "quartal", heute }; }, periodeBefund, { quellen: ["wochen"] }),
  m("bilanz", "Bilanz", "prof.chefin", ["mod.bilanz"], "bilanz", "Zählt die Stunden, die durch eine rechtzeitige Entscheidung gehalten wurden.", bilanzLesen, rechnen, { schwer: true, quellen: ["bilanz", "wochen"] }),
  m("lohn", "Lohn", "g6", ["mod.lohnmonat", "mod.lohnauto", "mod.lohn", "mod.loehne"], "lohnmonat", "Zeigt nur den Fortschritt: was die Freigabe noch aufhält. Kein Betrag, keine Person.",
    async (k) => { const p = await abschlussPunkte(k); return p && { ...p, auFehlt: auZahl(k.app) }; }, lohnBefund, { schwer: true, lohn: true, ansicht: null, quellen: ["wochen"] }),
  m("abschluss", "Monatsabschluss", "g6", ["mod.lohnmonat"], "lohnmonat", "Nennt, was den Abschluss aufhält, wer es löst und an welchem Tag er möglich wird.", abschlussPunkte, abschlussBefund, { schwer: true, lohn: true, ansicht: null, quellen: ["wochen"] }),
]);

/** AU manquantes : le compte déjà agrégé par le serveur (zwilling_messung_q_au_3t) ; aucune demande de maladie n'est lue ici. */
export function auZahl(app) {
  const q = app && app._q && app._q.leitstand && app._q.leitstand.messung && app._q.leitstand.messung.quellen;
  const a = q && q.au_3t && (q.au_3t.wert || q.au_3t);
  return a && Array.isArray(a.faelle) ? a.faelle.length : null;
}

/** Koordination et Aufgaben : le recette de MeineAufgabenInnen (AufgabenZwilling.jsx), toutes les tâches de la maison ou les miennes. */
async function aufgabenLesen({ basis, profil }, haus) {
  const [[ko], nks] = await Promise.all([alle(basis, ["koordination"]), basis("abweichungen")]);
  const [E, N, L, S, A] = await Promise.all([import("../../../../../lib/entscheidungen.js"), import("../../../../../lib/audit/nichtkonformitaeten.js"), import("../../../../koordination/logic.js"), import("../../../../koordination/sichten.js"), import("../../../../zwillingRegler/verhalten/aufgabenZwilling.js")]);
  const jetzt = new Date().toISOString(), alleT = ko.todos, todos = haus ? alleT : A.eigeneAufgaben(alleT, { rolle: profil, id: "" }) || [];
  const nk = nks ? N.nkOffeneSchritte(nks, { jetzt }) : null;
  const welt = S.weltFuerKoordination({ jetzt, akten: ko.entscheidungen, todosUeberfaellig: alleT.filter((t) => L.istUeberfaellig(t)).length,
    todosBlockiert: alleT.filter((t) => t && t.status === "blockiert").map((t) => ({ id: t.id, titel: t.titel, frist: L.massgeblicheFrist(t) })),
    nkWirksamkeitOffen: nk ? nk.wirksamkeitOffen : undefined, nkFristUeberschritten: nk ? nk.fristUeberschritten : undefined, nkBewertungOffen: nk ? nk.bewertungOffen : undefined });
  let faelle, abgleich;
  try { faelle = E.entscheidungenFuerOhneVeroeffentlichung(profil, welt); } catch { faelle = null; }
  try { abgleich = E.entscheidungAbgleich(todos.filter((t) => t && t.refTabelle === E.ENTSCHEIDUNG_REF_TABELLE).map((t) => t.refId).filter(Boolean), welt); } catch { abgleich = null; }
  return { todos, faelle, abgleich };
}
