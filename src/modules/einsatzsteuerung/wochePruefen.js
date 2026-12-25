// ============================================================
//  SMART CH9 · 12.11.2026 — LE ZWILLING DEPUIS LE PLAN.
//  (docs/PLAN-SMART-1112.md, CH9 ; concept V5 §3 ligne 1 : « Machbarkeit :
//  diese Woche prüfen » ; V5 §3 : « une Kette simulée sur le Zwilling avant
//  son oui ».)
//
//  CE FICHIER NE JUGE RIEN UNE SECONDE FOIS : il APPELLE `machbarkeit()`
//  (lib/zwilling/machbarkeit.js, LU, inchangé), le seul juge du Zwilling,
//  avec ce que le plan porte. Il vit dans le module (M2) : aucune ligne de
//  src/lib ne change pour CH9.
//   · `wochePruefen` : les postes OUVERTS d'une semaine du plan (une fonction
//     posée sans personne, `zeileUnvollstaendig`) deviennent une demande par
//     Kasten et par jour ; le Zwilling dit qui pourrait les tenir, ou la
//     lacune. Rien n'est écrit (`schreibt: false`).
//   · `ersatzSimulieren` : avant le oui du remplacement, le remplaçant choisi
//     est posé sur le Zwilling (sa Schicht, son jour, sa fonction) ; chaque
//     motif qui l'exclurait est un conflit nommé. Rien n'est écrit.
//
//  TROIS ÉTATS : sans semaine, sans effectif, `gelesen: false` et aucun
//  chiffre ; une source muette se dit (`vorbehalt`), jamais « 0 conflit ».
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge implicite.
// ============================================================
import { machbarkeit, ZEILEN_STAND } from "../../lib/zwilling/machbarkeit.js";
import { schichtenOhneFunktion } from "../../lib/planung/wochenVorschlag.js";   // 24.12 : une Schicht sans personne et sans fonction ne disparaît plus du verdict
import { zeileUnvollstaendig } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";
import { funktionsCode } from "../../lib/funktionen.js";
import { ZWILLING_WOCHE_SCHALTER, zwillingWocheAn } from "./zwillingWocheSchalter.js"; import { paarAn, wocheGemeinsam } from "../../lib/zwilling/paar1215.js"; import { homonymeAn, personenRegister, ZUORDNUNG_UNKLAR } from "../../lib/zwilling/homonyme1222.js";

import { schalterAn } from "../../lib/schalterKarte.js"; import { ANTWORT, dossierMachbarkeit } from "../../lib/zwilling/dossierMachbarkeit1225.js";

/** 25.12.2026 (zwilling:dossier_1225) : le dossier de Smart, la ville et « Diese Woche prüfen » donnent la même réponse, par la même fonction ; qui n'a ni la fonction ni un titre n'est plus « zu bestätigen ». AUS : le calcul d'hier. */
const dossierAn = () => { try { return schalterAn("zwilling:dossier_1225") === true; } catch { return false; } };

/** L'interrupteur : read_from["smart.zwilling_woche"] = "an" (zwillingWocheSchalter.js). */
export { ZWILLING_WOCHE_SCHALTER, zwillingWocheAn };

/** Le contexte du Zwilling pour un dossier de remplacement, tiré du dossier et
 *  de la semaine affichée (le jour, l'heure du Kasten). */
export function simulationsKontext(kontext, woche) {
  const k = kontext || {};
  const b = woche && Array.isArray(woche.blocks) ? woche.blocks[Number(k.block)] : null;
  const d = Number(k.tag);
  const datum = String(k.datum || "").slice(0, 10) || (woche ? isoDay(dayDate(woche.monday, d)) : "");
  return {
    datum, funktion: k.funktion, baustelle: k.baustelle, ersatz: k.ersatz, ...(txt(k.ersatzMaId) ? { ersatzMaId: txt(k.ersatzMaId) } : {}),
    uhrzeit: (b && b.days && b.days[d] && b.days[d].uhrzeit) || "",
  };
}

/** Les phrases, nues (règle S74) : le nombre voyage à côté. */
export const WOCHE_PRUEFEN_TEXT = Object.freeze({
  KNOPF: "Diese Woche prüfen",
  KEINE_OFFENEN: "In dieser Woche ist kein Posten offen.",
  OHNE_FUNKTION: "Niemand eingeteilt, Funktion fehlt. Erst die Funktion eintragen, dann kann die App prüfen.",
  NICHT_GELESEN: "Nicht beurteilbar — der Wochenplan oder die Stammdaten wurden nicht gelesen.",
  SIMULIERT: "Simuliert auf dem Zwilling",
  KONFLIKTE: "Konflikte",
  OHNE_KONFLIKT: "Kein Konflikt im Zwilling",
  PERSON_UNBEKANNT: "person_unbekannt",
});

const txt = (v) => clean(v == null ? "" : String(v));

/**
 *  LES POSTES OUVERTS d'une semaine : par Kasten et par jour, les fonctions
 *  posées sans personne. → [{ block, baustelle, iso, uhrzeit, funktionen:[{code,anzahl}] }]
 *  `null` quand la semaine n'est pas lue.
 */
export function offenePosten(week) {
  if (!week || !Array.isArray(week.blocks)) return null;
  const out = [];
  week.blocks.forEach((b, bi) => {
    if (!b) return;
    for (let d = 0; d < 7; d++) {
      // Par fonction : les postes ouverts, et TOUS les postes posés ce jour-là.
      // Le Zwilling compte comme « déjà ici » qui tient déjà un poste de cette
      // fonction sur ce Kasten : on lui demande donc le TOTAL, pour que la
      // personne déjà posée ne couvre pas le poste ouvert à sa place.
      const offen = new Map(), alle = new Map();
      for (const p of (Array.isArray(b.pers) ? b.pers : [])) {
        const pd = p && Array.isArray(p.perDay) ? p.perDay[d] : null;
        if (!pd || !txt(pd.funktion)) continue;
        const code = funktionsCode(pd.funktion) || txt(pd.funktion);
        alle.set(code, (alle.get(code) || 0) + 1);
        if (zeileUnvollstaendig(pd)) offen.set(code, (offen.get(code) || 0) + 1);
      }
      if (!offen.size) continue;
      const je = new Map([...offen.keys()].map((c) => [c, alle.get(c)]));
      const datum = dayDate(week.monday, d);
      const iso = datum ? isoDay(datum) : "";
      if (!iso) continue;
      out.push({
        block: bi,
        baustelle: txt((b.titles || [])[d]) || txt((b.titles || []).find(Boolean)),
        iso, tag: d,
        uhrzeit: txt(b.days && b.days[d] && b.days[d].uhrzeit),
        funktionen: [...je].map(([code, anzahl]) => ({ code, anzahl })),
        offen: [...offen].map(([code, anzahl]) => ({ code, anzahl })),
      });
    }
  });
  return out;
}

/** Les sources du Zwilling, telles que `machbarkeit` les attend. */
const zwilling = (q, auftrag) => machbarkeit({ auftrag, ...zwillingQuellen(q), material: null, unterkuenfte: null, preise: null });
const zwillingQuellen = (q) => ({
  weeks: Array.isArray(q.weeks) ? q.weeks : null,
  sd: q.sd && Array.isArray(q.sd.mitarbeiter) ? q.sd : null,
  verf: q.verf && typeof q.verf === "object" ? q.verf : null,
  antraege: Array.isArray(q.antraege) ? q.antraege : null,
  dokumente: q.dokumente && typeof q.dokumente === "object" ? q.dokumente : null,
  jetzt: q.jetzt || null,
});

/**
 *  « DIESE WOCHE PRÜFEN ».
 *  @param q { week, weeks, sd, verf, antraege, dokumente:{maDokumente, dokumentTypen, qualis, schulungen}, jetzt }
 *  @returns { gelesen, posten, luecken, zeilen:[{ block, baustelle, iso, code, label, benoetigt,
 *             fehlt, status, mobilisierbar, zuBestaetigen, vorbehalt }], schreibt:false }
 */
export function wochePruefen(q = {}) {
  const o = q && typeof q === "object" ? q : {};
  const posten = offenePosten(o.week);
  const sdGelesen = !!(o.sd && Array.isArray(o.sd.mitarbeiter));
  if (posten === null || !sdGelesen) {
    return { gelesen: false, posten: null, luecken: null, zeilen: null, schreibt: false };
  }
  const weeks = Array.isArray(o.weeks) ? o.weeks : [o.week];
  if (dossierAn()) return wocheAlsDossier(o, posten, weeks);
  const zeilen = [];
  for (const p of posten) {
    const r = zwilling({ ...o, weeks }, {
      titel: p.baustelle, baustelle: p.baustelle, naechte: [p.iso], uhrzeit: p.uhrzeit, funktionen: p.funktionen,
    });
    for (const z of (r.zeilen || []).filter((x) => x && x.art === "funktion")) {
      const n = (z.naechte || [])[0] || null;
      zeilen.push({
        block: p.block, baustelle: p.baustelle, iso: p.iso, tag: p.tag,
        code: z.code, label: z.label, benoetigt: z.anzahl,
        offen: ((p.offen.find((f) => f.code === z.code) || {}).anzahl) || 0,
        fehlt: n ? n.fehlt : null, status: z.status,
        mobilisierbar: n ? n.mobilisierbar.length : null,
        zuBestaetigen: n ? n.unsicher.length : null,
        vorbehalt: z.vorbehalt || [], ...(paarAn() && n && n.kandidaten ? { _kandidaten: n.kandidaten, uhrzeit: p.uhrzeit } : {}),   // hotfix:machbarkeit_paar_1215
      });
    }
  }
  const paar = paarAn() ? wocheGemeinsam(zeilen, ZEILEN_STAND) : null; return {   // hotfix:machbarkeit_paar_1215 : un couplage commun par créneau, toutes fonctions et tous Kästen confondus
    gelesen: true, ...(paar ? { fehlen: paar.fehlen } : {}),
    posten: posten.reduce((s, p) => s + p.offen.reduce((t, f) => t + f.anzahl, 0), 0),
    luecken: zeilen.filter((z) => z.status === ZEILEN_STAND.LUECKE).length,
    zeilen, schreibt: false,
    // 24.12 : sans fonction, le Zwilling ne peut juger personne ; la Schicht est NOMMÉE à côté du verdict, jamais comptée « machbar »
    ohneFunktion: schichtenOhneFunktion(o.week).map((s) => ({ block: s.bi, baustelle: s.baustelle, iso: s.datum, tag: s.d, uhrzeit: s.uhrzeit })),
  };
}

const STAND_AUS = { [ANTWORT.GESPERRT]: ZEILEN_STAND.LUECKE, [ANTWORT.UNGEPRUEFT]: ZEILEN_STAND.NICHT_BEURTEILBAR, [ANTWORT.BEDINGUNG]: ZEILEN_STAND.ZU_BESTAETIGEN, [ANTWORT.BEREIT]: ZEILEN_STAND.GEDECKT };
/** Les mêmes lignes qu'hier, remplies par la fonction du dossier (lib/zwilling/dossierMachbarkeit1225.js). */
function wocheAlsDossier(o, posten, weeks) {
  const id = (p) => `${o.week.tag}|${p.block}|${p.tag}`, q = zwillingQuellen(o), tag = String(o.week.tag), alle = weeks.some((w) => w && String(w.tag) === tag) ? weeks.map((w) => (w && String(w.tag) === tag ? o.week : w)) : [...weeks, o.week], r = dossierMachbarkeit({ ...q, weeks: alle, schichten: posten.map((p) => ({ id: id(p), weekTag: o.week.tag, block: p.block, tag: p.tag })), mitHilfe: false }), zeilen = [];
  for (const p of posten) for (const f of p.offen) {
    const s = r.je[id(p)] || {}, x = (s.posten || []).find((y) => y.code === f.code), gesamt = (p.funktionen.find((y) => y.code === f.code) || {}).anzahl || f.anzahl;
    zeilen.push({ block: p.block, baustelle: p.baustelle, iso: p.iso, tag: p.tag, code: f.code, label: x ? x.label : f.code, benoetigt: gesamt, offen: f.anzahl, fehlt: x ? x.fehlt : null, status: x ? STAND_AUS[x.antwort] : ZEILEN_STAND.NICHT_BEURTEILBAR, mobilisierbar: x ? x.frei : null, zuBestaetigen: x ? x.zuBestaetigen : null,
      vorbehalt: quellenFehlend(q), ...(x ? { uhrzeit: p.uhrzeit, konflikt: x.konflikt } : {}) });
  }
  return { gelesen: true, fehlen: zeilen.reduce((a, z) => a + (z.fehlt || 0), 0), posten: posten.reduce((s, p) => s + p.offen.reduce((t, f) => t + f.anzahl, 0), 0), luecken: zeilen.filter((z) => z.status === ZEILEN_STAND.LUECKE).length, zeilen, schreibt: false,
    ohneFunktion: schichtenOhneFunktion(o.week).map((s) => ({ block: s.bi, baustelle: s.baustelle, iso: s.datum, tag: s.d, uhrzeit: s.uhrzeit })) };
}
/** Les juges qui n'ont pas été lus, sous leur clé (comme `vorbehalt` du juge). */
const quellenFehlend = (q) => { const D = q.dokumente || {}; return [["antraege", q.antraege], ["schulungen", Array.isArray(D.schulungen)], ["maDokumente", Array.isArray(D.maDokumente) && Array.isArray(D.dokumentTypen)], ["qualis", Array.isArray(D.qualis)]].filter(([, da]) => !da).map(([k]) => k); };

/** fix:homonyme_1222 : le verdict de la personne désignée par son id. Sans id, le nom ne vaut que si UNE personne le porte ;
 *  sinon rien n'est jugé à sa place : « à confirmer ». */
function ersatzNachId(n, mitarbeiter, name, maId, vorbehalt) {
  const rahmen = (konflikte, unsicher) => ({ gelesen: true, konflikte, unsicher, anzahl: konflikte.length, vorbehalt, schreibt: false });
  const w = personenRegister(mitarbeiter).vonSchicht({ maId, name });
  if (w.unklar) return rahmen([], [ZUORDNUNG_UNKLAR]);
  const id = w.schluessel[0];
  if (!id) return rahmen([{ grund: WOCHE_PRUEFEN_TEXT.PERSON_UNBEKANNT }], []);
  const ist = (x) => (x.maId ? x.maId === id : gleicherName(x.name, name));
  return rahmen(n.ausgeschlossen.filter(ist).map((x) => ({ grund: x.grund, ...(x.einsaetze ? { einsaetze: x.einsaetze.length } : null) })),
    n.unsicher.filter(ist).map((x) => x.grund));
}

/**
 *  LA CHAÎNE DE REMPLACEMENT SIMULÉE AVANT SON OUI.
 *  @param q { weeks, sd, verf, antraege, dokumente, jetzt,
 *             kontext: { datum (ISO), funktion, baustelle, uhrzeit, ersatz } }
 *  @returns { gelesen, konflikte:[{grund, einsaetze?}], unsicher:[grund], anzahl, vorbehalt, schreibt:false }
 *           `gelesen: false` (et `anzahl: null`) quand le Zwilling ne peut pas juger.
 */
export function ersatzSimulieren(q = {}) {
  const o = q && typeof q === "object" ? q : {};
  const k = o.kontext && typeof o.kontext === "object" ? o.kontext : {};
  const datum = txt(k.datum).slice(0, 10);
  const code = funktionsCode(k.funktion) || txt(k.funktion);
  const ersatz = txt(k.ersatz);
  const leer = { gelesen: false, konflikte: [], unsicher: [], anzahl: null, vorbehalt: [], schreibt: false };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum) || !code || !ersatz) return leer;
  if (!Array.isArray(o.weeks) || !(o.sd && Array.isArray(o.sd.mitarbeiter))) return leer;
  const r = zwilling(o, {
    titel: txt(k.baustelle), baustelle: txt(k.baustelle), naechte: [datum], uhrzeit: txt(k.uhrzeit),
    funktionen: [{ code, anzahl: 1 }],
  });
  const z = (r.zeilen || []).find((x) => x && x.art === "funktion");
  const n = z && (z.naechte || [])[0];
  if (!n) return leer;
  const vorbehalt = z.vorbehalt || [];
  if (homonymeAn()) return ersatzNachId(n, o.sd.mitarbeiter, ersatz, txt(k.ersatzMaId), vorbehalt);
  const aus = n.ausgeschlossen.filter((x) => gleicherName(x.name, ersatz));
  const uns = n.unsicher.filter((x) => gleicherName(x.name, ersatz));
  const frei = n.mobilisierbar.some((x) => gleicherName(x, ersatz))
    || n.sicher.some((x) => gleicherName(x, ersatz));
  const bekannt = aus.length || uns.length || frei
    || n.zuBestaetigen.some((x) => gleicherName(x.name, ersatz));
  const konflikte = aus.map((x) => ({ grund: x.grund, ...(x.einsaetze ? { einsaetze: x.einsaetze.length } : null) }));
  if (!bekannt) konflikte.push({ grund: WOCHE_PRUEFEN_TEXT.PERSON_UNBEKANNT });
  return {
    gelesen: true, konflikte, unsicher: uns.map((x) => x.grund),
    anzahl: konflikte.length, vorbehalt, schreibt: false,
  };
}
