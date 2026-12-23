// ============================================================
//  PLANSPIEL · WIRTSCHAFT JE PROJEKT — LE MODÈLE (compte 2, 22.12.2026, M.7). PUR : aucune lecture, aucune écriture.
//  AUCUNE règle de calcul neuve : chaque chiffre vient de la fonction que l'app utilise déjà.
//   · LV-Volumen, Vertrag, abgerufen, Nachträge, Stunden → projekte/projektPremium.js#pjpZahlen (l'écran Projekte), sur
//     projekte/logic.js#projektIstGemerkt et le catalogue du client ;
//   · Kosten, Erlös, Ergebnis         → les lignes de la Rentabilität (statistik/firmenkosten.js#firmenErgebnisse), une année après
//     l'autre, additionnées au centime ; projet ↔ Baustellen et Budget → statistik/wirtschaft.js#budgetAbweichung ;
//   · Rechnungen                      → erloesStufenJeBaustelle ;  Defizit → lueckenJeBaustelle + vollstaendigkeit + defizitUrteil ;
//   · Prognose                        → projektZeitraeume + pilotUebersicht ;  Simulation → szenarioRechnen ;
//   · Entscheidungen                  → wirkungBewerten (geplant gegen gemessen).
//  PAIE : jamais par personne, jamais un taux. Le coût du travail n'entre que par la SOMME déjà déposée par Baustelle
//  (state:lohnkosten, celle que lit la Geschäftsführung dans la Statistik) ; il n'est nommé nulle part à part. Somme absente →
//  Kosten « nicht vollständig gelesen », aucun Ergebnis (règle ohneLohnKeinGewinn), jamais un gain trop haut.
//  Une valeur non lue = null (« nicht gelesen »), jamais 0.
// ============================================================
import { clean } from "../../../lib/format.js";
import { eingangsZeile } from "../../../lib/geld.js";
import { budgetAbweichung, defizitUrteil, erloesStufenJeBaustelle, lueckenJeBaustelle, pilotUebersicht, projektZeitraeume, szenarioRechnen, vollstaendigkeit, wirkungBewerten } from "../../statistik/wirtschaft.js";
import { nachtragSummen, pjpZahlen, zeitAnteil } from "../../projekte/projektPremium.js";
import { projektIstGemerkt } from "../../projekte/logic.js";
import { NICHT_EINZELN } from "../../statistik/personalkostenSumme1223.js";

export const NG = "nicht gelesen";
const liste = (x) => (Array.isArray(x) ? x : []);
const key = (b) => clean(b).toLowerCase();
const ct = (x) => Math.round((+x || 0) * 100);
const eur = (c) => c / 100;
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
/** Σ en euros ; une seule valeur non lue → null. */
const summe = (xs) => (xs.every(istZahl) ? eur(xs.reduce((s, x) => s + ct(x), 0)) : null);

/** Les coûts montrés par nature, hors travail (contenu seulement dans la somme). */
export const KOSTEN_ARTEN = Object.freeze([["kraftstoff", "Kraftstoff"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["kfz", "Fahrzeuge"], ["pauschal", "Umlage"], ["sonstigeRest", "Sonstige"]]);

/** Die Personalkosten mehrerer Baustellen bis zu einem Monat ; {} sobald eine davon verborgen ist oder ein anderer Monat gilt. */
const bisherAlle = (zeilen) => { const L = zeilen.filter((z) => z.arbeitFehlt.length); return L.length && L.every((z) => z.arbeitBisher && z.arbeitBisher.bis === L[0].arbeitBisher?.bis) ? { arbeitBisher: { ct: L.reduce((s, z) => s + z.arbeitBisher.ct, 0), bis: L[0].arbeitBisher.bis } } : {}; };
/** Les lignes de la Rentabilität de chaque année, additionnées par Baustelle (centimes).
 *  @param jahre [{ jahr, zeilen }] (statistik/baustellenKosten1222.js) ; `arbeitFehlt` d'une ligne : la somme du travail n'est pas déposée. */
export function zeilenZusammen(jahre = []) {
  const M = new Map();
  for (const j of liste(jahre)) for (const z of liste(j && j.zeilen)) {
    const name = clean(z && z.baustelle); if (!name || name === "—") continue;
    const k = key(name);
    if (!M.has(k)) M.set(k, { baustelle: name, anr: "", kunde: "", kostenCt: 0, erloesCt: 0, eingegangenCt: 0, schichten: 0, arbeitFehlt: [], arbeitOffen: false, artCt: {} });
    const r = M.get(k), c = z._ct || {};
    if (!r.anr && z.anr) r.anr = z.anr;
    if (!r.kunde && z.kunde) r.kunde = z.kunde;
    r.kostenCt += c.kosten != null ? c.kosten : ct(z.kosten);
    r.erloesCt += c.erloes != null ? c.erloes : ct(z.erloes);
    r.eingegangenCt += ct(eingangsZeile(z).erloes);
    r.schichten += +z.anzahl || 0;
    r.rechnungBasis = r.rechnungBasis || z.margeBasis === "rechnung";
    for (const [a] of KOSTEN_ARTEN) r.artCt[a] = (r.artCt[a] || 0) + (c[a] || 0);
    if (z.arbeitFehlt) r.arbeitFehlt.push(String(j.jahr));
    if (z.arbeitFehlt && !z.arbeitVerborgen) r.arbeitOffen = true; if (z.arbeitFehlt) r.bisher = r.arbeitFehlt.length === 1 && z.arbeitBisher ? z.arbeitBisher : null;
  }
  return [...M.values()].map((r) => ({ baustelle: r.baustelle, anr: r.anr, kunde: r.kunde, schichten: r.schichten,
    basis: r.rechnungBasis ? "fakturiert" : "eingegangen", arbeitFehlt: r.arbeitFehlt, ...(r.arbeitFehlt.length && !r.arbeitOffen ? { arbeitVerborgen: true, ...(r.bisher ? { arbeitBisher: r.bisher } : {}) } : {}),
    kostenBekannt: eur(r.kostenCt), kosten: r.arbeitFehlt.length ? null : eur(r.kostenCt), erloes: eur(r.erloesCt), eingegangen: eur(r.eingegangenCt),
    pauschalUmlage: eur(r.artCt.pauschal || 0), arten: KOSTEN_ARTEN.map(([k, wort]) => ({ key: k, wort, betrag: eur(r.artCt[k] || 0) })).filter((a) => a.betrag !== 0) }));
}

/** Le contrat d'un projet : les chiffres de l'écran Projekte (pjpZahlen). Un nombre dont la source n'est pas lue vaut null.
 *  verbraucht : l'abgerufene (LN et factures) d'un projet à LV, sinon les heures du Wochenplan au prix du catalogue. */
export function vertragVon(p, { weeks, kataloge, nachtraege, lvDaten, heute }) {
  let ist = null; if (weeks) { try { ist = projektIstGemerkt({ weeks, projekt: p, katalogKunde: (kataloge || {})[p.kunde] || {}, heute }); } catch { ist = null; } }
  const v = pjpZahlen({ p, ist, nachtraege: nachtraege || [], lvDaten, heute }), s = v.stand;
  const da = v.abgerufen.lv ? !!lvDaten : !!ist && !!kataloge && s.stufe !== "ohne_preis", verbraucht = da ? v.abgerufen.wert : null;
  return { lv: v.lv.summe, positionen: v.lv.positionen, lose: v.lv.lose, gesamt: nachtraege ? s.gesamt : null, nachtrag: nachtraege ? s.nachtrag : null, abgerechnet: v.abgerufen.lv, verbraucht,
    quote: da && nachtraege && s.gesamt > 0 ? verbraucht / s.gesamt : null, stufe: s.stufe === "ohne_preis" ? s.stufe : da && nachtraege ? s.stufe : null,
    stundenIst: ist ? v.h.ist : null, stundenSoll: v.h.soll, rest: ist ? v.h.rest : null, mehr: ist ? v.h.mehr : null, prognose: ist ? v.h.prognose : null, prognoseUeber: ist ? v.h.prognoseUeber : false, zeit: zeitAnteil(p.zeitraum || null, heute) };
}

/** Une carte (un projet, ou une Baustelle seule) sur ses lignes. `geteilt` : ses Baustellen qu'un autre projet porte aussi — leurs coûts
 *  ne se partagent pas au jugé : la carte du projet le dit, la Baustelle a sa propre carte avec tous ses montants. */
function karte({ id, titel, art, projekt = null, zeilen, alleZeilen, geteilt = [], q }) {
  const { forderungen, registerGelesen, kostenGelesen, wochenFehlen, nachtraege, heute, regeln, entscheidungen } = q;
  const da = zeilen.length > 0 && kostenGelesen && !geteilt.length;
  const kosten = da ? summe(zeilen.map((z) => z.kosten)) : null;
  const stufen = zeilen.map((z) => ({ z, s: erloesStufenJeBaustelle({ zeile: { baustelle: z.baustelle, erloes: z.eingegangen, erloesFehlt: z.erloes === 0 && z.kostenBekannt > 0 }, forderungen }) }));
  const erloesDa = zeilen.length > 0 && registerGelesen && !geteilt.length;
  const erloes = !erloesDa ? null : { basis: zeilen.some((z) => z.basis === "fakturiert") ? "fakturiert" : "eingegangen", betrag: summe(zeilen.map((z) => z.erloes)),
    fakturiert: summe(stufen.map((x) => x.s.fakturiert.wert)), eingegangen: summe(zeilen.map((z) => z.eingegangen)), offen: summe(stufen.map((x) => x.s.forderung.wert)),
    nichtZugeordnet: stufen.reduce((n, x) => n + x.s.nichtZugeordnet.teile.length, 0) };
  const ergebnis = kosten != null && erloes ? eur(ct(erloes.betrag) - ct(kosten)) : null;
  // ---------- le verdict : le mot « Defizit » seulement par defizitUrteil ----------
  const luecken = [];
  if (!kostenGelesen) luecken.push({ art: "betrag_unbekannt", text: `Kosten: ${NG}` });
  if (!registerGelesen) luecken.push({ art: "betrag_unbekannt", text: `Rechnungsausgang: ${NG}` });
  if (geteilt.length) luecken.push({ art: "betrag_unbekannt", text: `${geteilt.join(", ")}: gehört zu mehreren Projekten, Kosten und Erlös sind keinem Projekt zuzuordnen` });
  if (wochenFehlen > 0) luecken.push({ art: "betrag_unbekannt", text: `${wochenFehlen} ${wochenFehlen === 1 ? "Woche" : "Wochen"} des Wochenplans: ${NG}` });
  for (const { z, s } of stufen) {
    if (z.arbeitFehlt.length) luecken.push({ art: "betrag_unbekannt", ref: z.baustelle, text: z.arbeitVerborgen ? `${z.baustelle}: ${NICHT_EINZELN}` : `${z.baustelle}: Arbeitskosten ${z.arbeitFehlt.join(", ")} nicht hinterlegt` });
    if (registerGelesen && !geteilt.length) for (const l of lueckenJeBaustelle({ zeile: { baustelle: z.baustelle, kosten: z.kostenBekannt, pauschalUmlage: z.pauschalUmlage }, stufen: s })) luecken.push({ ...l, text: `${z.baustelle}: ${l.text}` });
  }
  const urteil = zeilen.length ? defizitUrteil({ ergebnis, vollstaendig: vollstaendigkeit({ luecken }) }) : null;
  // ---------- Plan gegen Ist ----------
  let vertrag = null; if (projekt) { try { vertrag = vertragVon(projekt, q); } catch { vertrag = null; } }
  const nt = projekt && nachtraege ? nachtragSummen(nachtraege, projekt.id) : null;
  const budgetZ = projekt && zeilen.length ? budgetAbweichung({ projekte: [projekt], zeilen: alleZeilen }).find((b) => key(b.baustelle) === key(zeilen[0].baustelle)) : null;
  const budgetSoll = projekt && projekt.budget && projekt.budget.gesamt != null && projekt.budget.gesamt !== "" && Number.isFinite(+projekt.budget.gesamt) ? +projekt.budget.gesamt : null;
  const budget = budgetSoll == null ? null : { soll: budgetSoll, ist: kosten, abweichung: budgetZ && kosten != null ? budgetZ.abweichung : null, prozent: budgetZ && kosten != null ? budgetZ.abweichungProzent : null };
  // ---------- Prognose bis Projektende : le rythme couru (pilotUebersicht), jamais sans base ----------
  let prognose = null, status = null, prognoseGrund = null;
  if (ergebnis != null) {
    const zeitBy = projekt && heute ? projektZeitraeume({ projekte: [projekt], zeilen, heute: new Date(`${heute}T12:00:00`) }) : {};
    const zeit = zeitBy[key(zeilen[0].baustelle)] || null;
    const marge = erloes.betrag > 0 ? Math.round((ergebnis / erloes.betrag) * 1000) / 10 : null;
    const p = pilotUebersicht({ zeilen: [{ baustelle: titel, erloes: erloes.betrag, kosten, gewinn: ergebnis, marge }], regeln, zeitraumBy: zeit ? { [key(titel)]: zeit } : {} }).rows[0];
    status = p.status ? { stufe: p.status.stufe, marge } : null;
    if (p.prognose && zeit) prognose = { kosten: p.prognose.kostenEnde, erloes: p.prognose.erloesEnde, ergebnis: p.prognose.ergebnis, tageRest: zeit.tageRest, tageGelaufen: zeit.tageGelaufen };
    else prognoseGrund = p.prognoseVerlauf ? p.prognoseVerlauf.text : projekt ? "Kein laufender Zeitraum im Projekt." : "Kein Projekt mit Zeitraum.";
  } else prognoseGrund = "Erst wenn Kosten und Erlös vollständig gelesen sind.";
  const namen = new Set(zeilen.map((z) => key(z.baustelle)));
  const E = !entscheidungen ? null : entscheidungen.filter((e) => e && namen.has(key(e.baustelle))).map((e) => {
    const geplant = (+e.potenzialKosten || 0) + (+e.potenzialErloes || 0), erreicht = e.erreicht == null || e.erreicht === "" ? null : +e.erreicht;
    return { id: e.id || null, baustelle: clean(e.baustelle), was: clean(e.massnahme) || "Maßnahme ohne Text", status: clean(e.status) || NG,
      geplant: geplant || null, erreicht, urteil: wirkungBewerten({ geplant, erreicht }).urteil, frist: /^\d{4}-\d{2}-\d{2}/.test(String(e.frist || "")) ? String(e.frist).slice(0, 10) : null };
  });
  const arten = KOSTEN_ARTEN.map(([k, wort]) => ({ key: k, wort, betrag: summe(zeilen.map((z) => { const a = z.arten.find((x) => x.key === k); return a ? a.betrag : 0; })) })).filter((a) => a.betrag);
  return { id, projektId: projekt ? projekt.id || null : null, titel, art, geteilt, projektBaustellen: projekt ? liste(projekt.baustellen).map(clean).filter(Boolean) : [titel], zeitraum: projekt && projekt.zeitraum ? { von: projekt.zeitraum.von || null, bis: projekt.zeitraum.bis || null } : null,
    baustellen: zeilen.map((z) => z.baustelle), vertrag, nachtraege: nt,
    kosten: !da ? null : { betrag: kosten, bekannt: summe(zeilen.map((z) => z.kostenBekannt)), arten, ...(kosten == null && zeilen.every((z) => !z.arbeitFehlt.length || z.arbeitVerborgen) ? { nichtEinzeln: true, ...bisherAlle(zeilen) } : {}) }, erloes, ergebnis, erloesFehlt: zeilen.some((z) => z.erloes === 0 && z.kostenBekannt > 0), urteil, status, budget, prognose, prognoseGrund, entscheidungen: E };
}

/**
 * Le tableau entier.
 * @param o.projekte, o.nachtraege, o.entscheidungen, o.weeks : la liste lue, ou null (« nicht gelesen »)
 * @param o.jahre    [{ jahr, zeilen }] ou null (Kosten nicht gelesen)
 * @param o.forderungen les créances de buildGeld ; o.registerGelesen : le Rechnungsausgang a été lu
 * @param o.lvDaten  { reg, zuordnung, nachtraege } ou null ; o.heute AAAA-MM-JJ ; o.wochenFehlen
 */
export function wirtschaftBild(o = {}) {
  const zeilen = o.jahre ? zeilenZusammen(o.jahre) : [];
  const projekte = Array.isArray(o.projekte) ? o.projekte.filter((p) => p && !p.geloescht && !p.archiviert) : null;
  const q = { forderungen: liste(o.forderungen), registerGelesen: o.registerGelesen === true, kostenGelesen: !!o.jahre, wochenFehlen: +o.wochenFehlen || 0,
    nachtraege: Array.isArray(o.nachtraege) ? o.nachtraege : null, lvDaten: o.lvDaten || null, weeks: Array.isArray(o.weeks) ? o.weeks : null, kataloge: o.kataloge && typeof o.kataloge === "object" ? o.kataloge : null, heute: o.heute || null,
    regeln: o.regeln || null, entscheidungen: Array.isArray(o.entscheidungen) ? o.entscheidungen : null };
  const mitProjekt = new Map();   // Baustelle → combien de projets la portent (la règle projet ↔ Baustelle de budgetAbweichung)
  const jeProjekt = liste(projekte).map((p) => budgetAbweichung({ projekte: [p], zeilen }).map((b, j) => (b.zustand === "kein_projekt" ? null : zeilen[j])).filter(Boolean));
  for (const zs of jeProjekt) for (const z of zs) mitProjekt.set(key(z.baustelle), (mitProjekt.get(key(z.baustelle)) || 0) + 1);
  const karten = liste(projekte).map((p, i) => karte({ id: `projekt:${p.id || i}`, titel: clean(p.titel) || clean(p.name) || "Projekt ohne Titel", art: "projekt", projekt: p, zeilen: jeProjekt[i], alleZeilen: zeilen,
    geteilt: jeProjekt[i].map((z) => z.baustelle).filter((b) => mitProjekt.get(key(b)) > 1), q }));
  const ohne = zeilen.filter((z) => mitProjekt.get(key(z.baustelle)) !== 1)
    .map((z) => ({ ...karte({ id: `baustelle:${key(z.baustelle)}`, titel: z.baustelle, art: "baustelle", zeilen: [z], alleZeilen: zeilen, q }), projekte: mitProjekt.get(key(z.baustelle)) || 0 }));
  // le verdict de CHAQUE Baustelle, une fois : la seule source de tout l'écran Finanzen (total, projets, intérieurs)
  const eigene = new Map(ohne.map((k) => [key(k.titel), k]));
  const baustellen = zeilen.map((z) => eigene.get(key(z.baustelle)) || karte({ id: `baustelle:${key(z.baustelle)}`, titel: z.baustelle, art: "baustelle", zeilen: [z], alleZeilen: zeilen, q }));
  const rang = (k) => (k.ergebnis == null ? 1 : k.ergebnis < 0 ? 0 : 2);
  const sortiert = (xs) => xs.sort((a, b) => rang(a) - rang(b) || (a.ergebnis || 0) - (b.ergebnis || 0) || a.titel.localeCompare(b.titel, "de"));
  const je = (u) => baustellen.filter((k) => k.urteil && k.urteil.urteil === u).length;
  // le total : chaque Baustelle UNE fois (ses lignes, pas la somme des cartes)
  const kosten = zeilen.length && q.kostenGelesen ? summe(zeilen.map((z) => z.kosten)) : null;
  const erloes = zeilen.length && q.registerGelesen ? summe(zeilen.map((z) => z.erloes)) : null;
  const lvs = karten.filter((k) => k.vertrag && k.vertrag.lv != null);
  return { projekte: projekte ? sortiert(karten) : null, ohneProjekt: sortiert(ohne), baustellen: o.jahre ? baustellen : null, heute: q.heute, jahre: liste(o.jahre).map((j) => String(j.jahr)), wochenFehlen: q.wochenFehlen,
    gesamt: { lv: lvs.length ? eur(lvs.reduce((s, k) => s + ct(k.vertrag.lv), 0)) : null, ohneLv: karten.length - lvs.length, kosten, kostenUnvollstaendig: zeilen.filter((z) => z.kosten == null).length,
      kostenBekannt: zeilen.length ? summe(zeilen.map((z) => z.kostenBekannt)) : null, erloes, basis: zeilen.some((z) => z.basis === "fakturiert") ? "fakturiert" : "eingegangen",
      ergebnis: kosten != null && erloes != null ? eur(ct(erloes) - ct(kosten)) : null, defizit: je("defizit_bestaetigt"), defizitNamen: sortiert(baustellen.filter((k) => k.urteil && k.urteil.urteil === "defizit_bestaetigt")).map((k) => k.titel), vermutet: je("defizit_vermutet"), unbekannt: je("unbekannt") },
    quellen: { Projekte: !!projekte, Nachträge: !!q.nachtraege, Kosten: q.kostenGelesen, Rechnungsausgang: q.registerGelesen, Wochenplan: !!q.weeks, Entscheidungen: !!q.entscheidungen } };
}

/** Les cartes d'une Baustelle : la sienne si elle en a une (sans projet, ou partagée), puis celles des projets qui la portent. */
export function kartenFuerBaustelle(bild, name) {
  const k = key(name); if (!bild || !k) return [];
  const P = liste(bild.projekte).filter((x) => [...x.baustellen, ...x.projektBaustellen].some((b) => key(b) === k));
  return [...liste(bild.ohneProjekt).filter((x) => x.baustellen.some((b) => key(b) === k)), ...P];
}

/** La simulation d'une carte : le simulateur de la Statistik sur SES montants. Rien n'est écrit. `eingabe` = les champs de l'écran.
 *  L'effet en euros se calcule toujours ; vorher et nachher seulement si le résultat de la carte est connu (sinon null). */
export function wirtschaftSimulation(k, eingabe = {}, regeln = null) {
  if (!k) return { stand: "leer", text: "Keine Karte." };
  const e = eingabe, voll = (x) => clean(x) !== "", S = [];
  if ([e.naechte, e.preisNacht, e.fahrten, e.kostenJeFahrt].some(voll)) S.push({ art: "hotel_statt_fahrten", naechte: e.naechte, preisNacht: e.preisNacht, fahrten: e.fahrten, kostenJeFahrt: e.kostenJeFahrt });
  if (voll(e.stunden) || voll(e.satzAlt) || voll(e.satzNeu)) S.push({ art: "stundensatz", stunden: e.stunden, satzAlt: e.satzAlt, satzNeu: e.satzNeu });
  if (voll(e.rechnung)) S.push({ art: "fehlende_rechnung", betrag: e.rechnung });
  if (e.nachtraege && k.nachtraege && k.nachtraege.offen > 0) S.push({ art: "frei", erloesDelta: k.nachtraege.offen, label: "Offene Nachträge genehmigt und bezahlt" });
  if (voll(e.kostenDelta) || voll(e.erloesDelta)) S.push({ art: "frei", kostenDelta: e.kostenDelta, erloesDelta: e.erloesDelta, label: "Eigene Annahme" });
  if (!S.length) return { stand: "leer", text: "Trage eine Annahme ein." };
  const da = k.ergebnis != null;
  const r = szenarioRechnen({ erloes: da ? k.erloes.betrag : 0, kosten: da ? k.kosten.betrag : 0, szenarien: S, regeln });
  const abgelehnt = r.abgelehnt.map((a) => a.grund);
  if (!r.schritte.length) return { stand: "gesperrt", text: abgelehnt.join(" · ") };
  return { stand: "ok", vorher: da ? r.vorher.ergebnis : null, nachher: da ? r.nachher.ergebnis : null, wirkung: eur(ct(r.nachher.ergebnis) - ct(r.vorher.ergebnis)),
    schritte: r.schritte.map((s) => ({ label: s.label, formel: s.formel })), abgelehnt, hinweis: r.hinweis };
}
