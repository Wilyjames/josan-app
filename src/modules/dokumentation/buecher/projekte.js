// ============================================================
//  LE PROJEKTBUCH — le projet (12.09.2026). Pur.
//
//  Concept §4.11 : Budget, Nachträge (eingereicht, entschieden, abrechenbar,
//  mit Betrag und Grund), changements de statut, Kataloge. Soll commandé
//  contre Ist exécuté : `projekte/logic.js#projektIst` et `budgetStand`.
// ============================================================
import { projektIst, budgetStand } from "../../projekte/logic.js"; import { planLaedtNoch, PLAN_LAEDT_TEXT } from "../../../lib/ladeplan.js";   // BA-04 · G23
import {
  neuesBuch, objekt, tabelle, postenTabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, imZeitraum, euro, rund2,
  korrekturenAus, schwelle,
 tagen, dez } from "./_gemeinsam.js";

export const PJ_DOMAENEN = ["projekte"];
const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };
const OFFEN = /erfasst|pruefung|eingereicht/i; const STUFE_WORT = { ok: "im Rahmen", warnung: "Warnung ab 80 %", ueber: "überschritten", ohne_preis: "nicht messbar: kein Katalogpreis für die geleisteten Stunden", offen: "kein Budget hinterlegt" };   // mod-dokumentation 11 (11.11.2026) : le mot, jamais la clé

/**
 *  @param welt  { projekte, nachtraege, kataloge, weeks, verlauf }
 */
export function projektbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "projekte", spanne });
  const stichtag = stichtagVon(spanne, jetzt);   if (planLaedtNoch(null, stichtag)) buch.hinweise.push(PLAN_LAEDT_TEXT);   // BA-04 · G23 : l'Ist va jusqu'au stichtag — une semaine passée encore en chargement le rend trop petit
  const anfrageTage = schwelle(schwellen.anfrageTage, 5);
  const projekte = (welt.projekte || []).filter(Boolean).map((p) => ({ ...p, name: p.name || p.titel || "", nummer: p.nummer || p.pnr || "",   // m1/ba-04 (11.11) : la porte rend titel/pnr — le livre lisait name/nummer (« Budget undefined » vu au navigateur)
    ts: p.ts || p.angelegt }));   // `angelegt` = sa date de création (le statut reste celui d'avant : un projet archivé qui a travaillé dans la période reste au livre)
  const nachtraege = (welt.nachtraege || []).filter(Boolean);
  const kataloge = welt.kataloge || {};
  const weeks = welt.weeks || [];
  const objekte = [];
  const auff = [];
  const offen = [];
  let budgetGesamt = 0, verbrauchtGesamt = 0, ueberN = 0, ntGenehmigt = 0;
  // 16.10.2026 · BUGS-947 S114-1 — LA KENNZAHL COMPTAIT DES NACHTRAEGE QUE LE
  // LIVRE NE MONTRE PAS. « Nachtraege offen » se calculait sur le tableau
  // `nachtraege` ENTIER, pendant que les pages du livre et la liste `offen`
  // ne portent que les `meineNt` des projets qui ont passe le fokus et le
  // saut d'inactivite. Un livre tire sur un projet annoncait donc les
  // Nachtraege de toute la maison, et un livre complet ceux de projets qui
  // n'y figurent pas. Le compte se tient donc DANS la boucle, sur ce que le
  // livre montre vraiment.
  let ntOffenN = 0;

  for (const p of projekte.slice().sort((a, b) => String(a.name || a.nummer).localeCompare(String(b.name || b.nummer)))) {
    if (!fokusPasst(fokus, p.name, p.nummer, p.kunde)) continue;
    const meineNt = nachtraege.filter((n) => n.projektId === p.id);
    const ntImZ = meineNt.filter((n) => imZeitraum(dat(n, "ts", "createdAt", "datum"), spanne));
    let ist;
    try { ist = projektIst({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute: stichtag || null }); } catch { ist = null; }   // AUD-D14-004 : l'Ist au jour du livre, jamais l'avenir planifié
    const budget = budgetStand(p, ist, meineNt);
    const aktivImZ = ntImZ.length || imZeitraum(dat(p, "ts", "createdAt"), spanne) || (ist && Array.isArray(ist.schichten) && ist.schichten.some((s) => imZeitraum(s.datum || (s.date && s.date.toISOString ? s.date.toISOString() : ""), spanne)));
    if (!aktivImZ && !/laufend|aktiv|offen/i.test(String(p.status || "laufend"))) continue;
    budgetGesamt += budget.gesamt; verbrauchtGesamt += budget.verbraucht; ntGenehmigt += budget.nachtrag;
    ntOffenN += meineNt.filter((n) => OFFEN.test(String(n.status))).length;  // S114-1
    if (budget.stufe === "ueber") ueberN += 1;
    const bloecke = [];
    if (ist && ist.stunden && Object.keys(ist.stunden).length)
      bloecke.push(tabelle(buch, { titel: "Ist: geleistete Stunden je Funktion", spalten: [["Funktion", "code"], ["Stunden", "_std"], ["Preis (Katalog)", "preis", "euro"]],
        objekte: Object.entries(ist.stunden).map(([code, h]) => ({ code, _std: `${dez(rund2(h))} h`, preis: (kataloge[p.kunde] || {})[code] != null ? (kataloge[p.kunde] || {})[code] : null })) }));
    if (ntImZ.length || spanne.art === "jahr") {
      const liste = spanne.art === "jahr" ? meineNt : ntImZ;
      if (liste.length) bloecke.push(tabelle(buch, { titel: "Nachträge", spalten: [["Datum", "_datum", "datum"], ["Nr.", "nr"], ["Betreff", "betreff"], ["Typ", "typ"], ["Menge", "menge", "zahl"], ["Betrag", "betrag", "euro"], ["Status", "status"], ["Entschieden von", "_von"], ["Grund", "grund"]],
        objekte: liste.map((n) => ({ ...n, _datum: dat(n, "ts", "createdAt", "datum"), _von: n.entschiedenVon || n.akteur || "" })) }));
    }
    bloecke.push(postenTabelle(`Budget ${p.name || p.nummer}`, [
      ["Kunde", p.kunde || "—"], ["Nummer", p.nummer || "—"], ["Status", p.status || "laufend"],
      ["Budget (Auftrag)", euro(budget.basis)], ["Nachträge genehmigt", euro(budget.nachtrag)], ["Budget gesamt", euro(budget.gesamt)],
      ["Verbraucht (Ist)", euro(budget.verbraucht)], ["Rest", euro(budget.rest)], ["Verbrauch", budget.quote == null ? (budget.stufe === "ohne_preis" ? STUFE_WORT.ohne_preis : "—") : `${Math.round(budget.quote * 100)} % (${STUFE_WORT[budget.stufe] || budget.stufe})`],
      ["Geleistete Stunden", ist && ist.gesamtStunden != null ? `${dez(rund2(ist.gesamtStunden))} h` : "—"],
      ["Nachträge offen", meineNt.filter((n) => OFFEN.test(String(n.status))).length],
    ]));
    objekte.push(objekt({ art: "projekt", id: p.id, titel: p.name || p.nummer || p.id, untertitel: `${p.kunde ? p.kunde + " · " : ""}Budget ${euro(budget.gesamt)} · verbraucht ${budget.quote == null ? "—" : Math.round(budget.quote * 100) + " %"}`, bloecke }));
    const obj = p.name || p.nummer || p.id;
    if (budget.stufe === "ueber") auff.push(auffaelligkeit({ regel: "Budget überschritten", objekt: obj, tag: stichtag, seit: stichtag, text: `Verbraucht ${euro(budget.verbraucht)} von ${euro(budget.gesamt)}.` }));
    else if (budget.stufe === "warnung") auff.push(auffaelligkeit({ regel: "Budget fast verbraucht", objekt: obj, tag: stichtag, seit: stichtag, text: `${Math.round(budget.quote * 100)} % des Budgets verbraucht.` }));
    for (const n of meineNt.filter((x) => OFFEN.test(String(x.status)))) {
      const seit = dat(n, "ts", "createdAt", "datum"); const t = tageZwischen(seit, stichtag);
      if (t != null && t > anfrageTage) auff.push(auffaelligkeit({ regel: "Nachtrag ohne Entscheidung", objekt: `${obj} · ${n.betreff || n.nr || ""}`, tag: seit, seit, text: `Seit ${tagen(t)} im Status „${n.status}“ (Schwelle ${anfrageTage}).` }));
      offen.push({ was: `Nachtrag ${n.status}`, objekt: `${obj} · ${n.betreff || n.nr || ""}`, seit, wer: "Projektmanager" });
    }
  }

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Projekte", wert: objekte.length },
    { label: "Budget gesamt", wert: euro(budgetGesamt) },
    { label: "Verbraucht", wert: euro(verbrauchtGesamt) },
    { label: "Nachträge genehmigt", wert: euro(ntGenehmigt) },
    { label: "Nachträge offen", wert: ntOffenN },  // S114-1
    { label: "Projekte über Budget", wert: ueberN },
  ];
  buch.eroeffnung = [];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: PJ_DOMAENEN, aktionName });
  buch.anlagen = [];
  return { buch, maskieren: [] };
}
