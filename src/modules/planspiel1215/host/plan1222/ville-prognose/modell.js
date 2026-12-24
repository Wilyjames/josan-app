// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE (compte 4) — LE RISQUE À VENIR, station par station et horizon par horizon (AU-6.6, AU-9.2). PUR.
//
//  LA RÈGLE, la même pour aujourd'hui et pour le passé rejoué :
//   · à court terme (Stunde, Heute, Woche, nächste Wochen), Schicht par Schicht : parmi les Schichten déjà finies, celles qui étaient dans
//     LE MÊME ÉTAT, AUSSI LONGTEMPS AVANT leur début ; la part qui s'est perdue à cette station × les minutes de la Schicht.
//     Dès le premier cas (le nombre est dit) ; aucun cas : aucune estimation : la Schicht est « ohne Vergleich », ses minutes sont dites à part ;
//   · à 30 et 90 jours, semaine par semaine : la règle M.6 de optimum/prognose.js (médiane des 8 dernières semaines), appliquée aux heures
//     PERDUES à chaque station.
//  Trois nombres jamais mélangés : `wert` = attendu (estimation), `sichtbar` = ce qui manque déjà (un fait), `ungewiss` = sans comparaison.
//  Une minute n'est comptée qu'à la première station où elle se perd. Station 1 : le contrat contre le plan (hypothèse, semaines entières).
//  Station 6 : seulement l'entreprise entière, jamais une Schicht ni une personne. Aucun montant.
// ============================================================
import { berlinTeile, isoWoche, plusTage } from "../../../../v2/kern/zeit.js";
import { projektSoll, wochenAnteil, aktiveProjekte } from "../../../../zwillingRegler/leitstand/kette.js";
import { projektFuer } from "../../../../projekte/identitaet1222.js";
import { weekEinsaetze } from "../../../../../lib/woche.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { prognoseJeGare } from "../optimum/prognose.js";
import { ausgangAm, faelligBei, lageAm, tagesEnde, LAGEN, LN_TAGE } from "./fakten.js";

export const MIN_FAELLE = 1;   // ordre du 24.12 : plus de minimum inventé ; le nombre de cas est dit à côté de l’estimation
export const STATIONEN = Object.freeze([
  { nr: 1, name: "Beauftragt", profil: "projektmanager", verlust: "im Vertrag, aber nicht geplant" }, { nr: 2, name: "Geplant", profil: "einsatzleiter", verlust: "niemand auf dem Posten" },
  { nr: 3, name: "Bestätigt", profil: "einsatzleiter", verlust: "ohne Zusage" }, { nr: 4, name: "Durchgeführt", profil: "einsatzleiter", verlust: "nicht durchgeführt" },
  { nr: 5, name: "Nachgewiesen", profil: "lnb", verlust: `kein geprüfter LN nach ${LN_TAGE} Tagen` }, { nr: 6, name: "Freigegeben", profil: "lohn", verlust: "nicht freigegeben" },
  { nr: 7, name: "Bilanz", profil: "projektmanager", verlust: "nicht abgerufen" },
].map(Object.freeze));

const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
export const zeitText = (min) => { const t = berlinTeile(min); return `${datum(t.tag)}, ${t.uhr} Uhr`; };
export const minutenText = (m) => { if (m == null) return "nicht gelesen"; const x = Math.round(m), h = Math.floor(Math.abs(x) / 60), r = Math.abs(x) % 60; return !h ? `${r} Min.` : r ? `${h} Std. ${r} Min.` : `${h.toLocaleString("de-DE")} Std.`; };

export const monatsEnde = (iso) => new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0)).toISOString().slice(0, 10);
/** Les sept horizons à partir de T. `art` : « schicht » (Schicht par Schicht) ou « woche » (semaine par semaine). planBis : le dernier jour du plan lu. */
export function horizonteAb(T, planBis = null) {
  const tag = berlinTeile(T).tag, so = plusTage(isoWoche(tag).montag, 6), ende = planBis && planBis > so ? planBis : null, letzter = monatsEnde(tag), mBis = planBis && planBis < letzter ? (planBis > tag ? planBis : tag) : letzter;
  const h = (key, name, von, bis, bisTag, art, text) => ({ key, name, von, bis, bisTag, art, text });
  return [
    h("stunde", "Nächste Stunde", T, T + 60, tag, "schicht", `bis ${berlinTeile(T + 60).uhr} Uhr`),
    h("heute", "Heute", T, tagesEnde(tag), tag, "schicht", `bis ${datum(tag)}, 24:00 Uhr`),
    h("woche", "Diese Woche", T, tagesEnde(so), so, "schicht", `bis ${datum(so)}`),
    h("wochen", "Nächste Wochen", tagesEnde(so), ende ? tagesEnde(ende) : tagesEnde(so), ende, "schicht", ende ? `${datum(plusTage(so, 1))} bis ${datum(ende)}` : "kein Plan nach dieser Woche"),
    h("monat", "Dieser Monat", T, tagesEnde(mBis), mBis, "schicht", `bis ${datum(letzter)}${mBis < letzter ? `, Plan gelesen bis ${datum(mBis)}` : ""}`),
    h("30t", "30 Tage", T, tagesEnde(plusTage(tag, 30)), plusTage(tag, 30), "woche", `bis ${datum(plusTage(tag, 30))}`),
    h("90t", "90 Tage", T, tagesEnde(plusTage(tag, 90)), plusTage(tag, 90), "woche", `bis ${datum(plusTage(tag, 90))}`),
  ];
}

/** Les cas comparables à l'instant T : les Schichten dont l'issue était connue à T ET le délai du LN passé (une perte se sait tout de suite, une
 *  réussite plus tard : compter plus tôt donnerait trop de pertes). Rend anteile(lage, abstand) → { n, je: {2,3,4,5}, ok } | null. */
export function vergleichBauen(L, T) {
  const fertig = [];
  for (const s of L.schichten) { if (s.beginn > T) break; if (faelligBei(s, 5) > T) continue; const a = ausgangAm(s, T, L.gelesen); if (a != null && a !== "gemacht") fertig.push({ s, a }); }
  const kasse = new Map();
  return { anzahl: fertig.length, anteile(lage, abstand) {
    // après le début, arrondi vers le début : jamais comparer avec un moment où l'issue était déjà tombée
    const pas = Math.abs(abstand) < 2880 ? 60 : 720, d = (abstand < 0 ? Math.trunc(abstand / pas) : Math.round(abstand / pas)) * pas, k = `${lage}|${d}`;
    if (!kasse.has(k)) { const je = { 2: 0, 3: 0, 4: 0, 5: 0 }; let n = 0, ok = 0; for (const { s, a } of fertig) if (lageAm(s, s.beginn - d) === lage) {
      if (d < 0) { const schon = ausgangAm(s, s.beginn - d, L.gelesen); if (schon != null && schon !== "gemacht") continue; }   // déjà jouée à cet instant : ce n'était plus une question ouverte
       n += 1; if (a === "ok") ok += 1; else je[a] += 1; }
      kasse.set(k, n >= MIN_FAELLE ? { n, ok, je } : null); }
    return kasse.get(k);
  } };
}
/** Ces états n'ont pas de comparaison honnête : l'app ne garde pas les anciens états du plan (fakten.js). */
const OHNE_VERLAUF = new Set(["leer"]);
/** À quelle station cet état manque-t-il déjà ? */
const FEHLT_AN = { leer: 2, ausfall: 2, abgesagt: 3, still: 3, ohne_meldung: 4, gemacht: 5, ln_abgelehnt: 5 };

/**
 * La prévision émise à T pour la fenêtre ]von, bis], avec les seuls faits connus à T.
 * → { stationen: { 2..5: { nr, wert, sichtbar, ungewiss, schichten, vergleiche } }, faelle: [{ s, lage, p: {2..5}, risiko, n, erwartet, station }] }
 */
export function prognoseFenster(L, T, { von = T, bis }, { vergleich = vergleichBauen(L, T), alles = false } = {}) {
  const st = Object.fromEntries([2, 3, 4, 5].map((nr) => [nr, { nr, wert: 0, sichtbar: 0, ungewiss: 0, schichten: 0, geschaetzt: 0, vergleiche: null }])), faelle = [];
  for (const s of L.schichten) {
    if (s.undatiert || s.beginn > bis) continue;
    const faellig = [2, 3, 4, 5].filter((nr) => { const f = faelligBei(s, nr); return f > von && f <= bis; }); if (!faellig.length) continue;
    const schon = ausgangAm(s, T, L.gelesen, alles); if (schon != null && schon !== "gemacht") continue;   // déjà joué : ce n'est plus une prévision
    const lage = lageAm(s, T, alles), v = OHNE_VERLAUF.has(lage) ? null : vergleich.anteile(lage, s.beginn - T), p = {}; let erwartet = 0, station = null;
    for (const nr of faellig) {
      const z = st[nr]; z.schichten += 1;
      if (FEHLT_AN[lage] === nr) z.sichtbar += s.minuten;
      if (!v) { if (FEHLT_AN[lage] === nr || (nr === faellig[0] && !FEHLT_AN[lage])) z.ungewiss += s.minuten; continue; }
      p[nr] = v.je[nr] / v.n; z.wert += p[nr] * s.minuten; z.geschaetzt += 1; z.vergleiche = z.vergleiche == null ? v.n : Math.min(z.vergleiche, v.n); erwartet += p[nr] * s.minuten;
      if (station == null || p[nr] > p[station]) station = nr;
    }
    const risiko = v ? Object.values(p).reduce((a, b) => a + b, 0) : null;
    faelle.push({ s, lage, p, risiko, n: v ? v.n : 0, erwartet: v ? erwartet : null, stationen: faellig, station: FEHLT_AN[lage] && faellig.includes(FEHLT_AN[lage]) ? FEHLT_AN[lage] : station ?? faellig[0], faellig: faelligBei(s, faellig[0]) });
  }
  for (const z of Object.values(st)) { z.wert = z.geschaetzt ? Math.round(z.wert) : z.schichten ? null : 0; z.sichtbar = Math.round(z.sichtbar); z.ungewiss = Math.round(z.ungewiss); }
  return { stationen: st, faelle };
}

/** Station 1 : les heures de l'enveloppe du contrat que le plan lu ne porte pas, par semaine ENTIÈRE. null : aucune enveloppe lue. */
export function vertragLuecke({ weeks, projekte }, montage) {
  if (!Array.isArray(projekte) || !Array.isArray(weeks)) return null;
  const P = aktiveProjekte(projekte), je = new Map(weeks.map((w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return [d ? isoDay(d) : "", w]; }));
  let summe = 0, projekteGelesen = 0, ungeplant = 0; const zeilen = [];
  for (const p of P) {
    const soll = projektSoll(p); if (!soll) continue; let hat = false, luecke = 0;
    for (const mo of montage) {
      const a = wochenAnteil(p, mo); if (a == null) continue; hat = true; const w = je.get(mo); if (!w) ungeplant += 1;
      const da = w ? weekEinsaetze(w).filter((e) => projektFuer(P, e) === p).reduce((m, e) => m + (Number(e.net) || 0), 0) : 0;
      luecke += Math.max(0, Math.round(soll.stunden * a * 60) - da);
    }
    if (hat) { projekteGelesen += 1; summe += luecke; if (luecke > 0) zeilen.push({ name: String(p.titel || p.id || "Projekt"), minuten: luecke }); }
  }
  return projekteGelesen ? { minuten: summe, projekte: projekteGelesen, zeilen: zeilen.sort((a, b) => b.minuten - a.minuten), ohnePlan: ungeplant > 0 } : null;
}

/** Les heures PERDUES à chaque station par semaine close, depuis l'historique de la chaîne ; un trou reste un trou. */
export function verlustZeilen(zeilen) {
  const je = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) { const mo = String((z && z.montag) || "").slice(0, 10), v = z.stunden == null || z.stunden === "" ? null : Number(z.stunden); if (!mo) continue; if (!je.has(mo)) je.set(mo, {}); je.get(mo)[Number(z.glied)] = { v: Number.isFinite(v) ? v : null, am: z.geschrieben_am || null }; }
  const aus = [];
  for (const [montag, g] of je) for (let nr = 2; nr <= 7; nr += 1) { const a = g[nr - 1] || {}, b = g[nr] || {};
    aus.push({ montag, glied: nr, stunden: a.v == null || b.v == null ? null : Math.max(0, a.v - b.v), geschrieben_am: a.am && b.am ? (Date.parse(a.am) > Date.parse(b.am) ? a.am : b.am) : null }); }
  return aus;
}

const montageZwischen = (von, bis) => { const l = []; for (let m = von; m <= bis; m = plusTage(m, 7)) l.push(m); return l; };

/**
 * Tout le tableau : { stand, horizonte: [{ …horizon, stationen: [7], faelle, summe, annahmen[] }], nichtGelesen[], vergleich }
 * Une station : { nr, name, profil, verlust, wert | null, sichtbar, ungewiss, schichten, vergleiche, spanne, grund }
 * @param guete { [horizon]: { [nr]: { geprueft, fehler, groesster } } } — les erreurs mesurées (rueckblick.js) ; absent = noch nicht geprüft.
 */
export function prognoseTafel(L, { T, historie = null, weeks = null, projekte = null, guete = null } = {}) {
  const planBis = L.wochen ? L.wochen.bis : null, H = horizonteAb(T, planBis), heute = berlinTeile(T).tag, mo = isoWoche(heute).montag, vergleich = vergleichBauen(L, T);
  const V = prognoseJeGare(Array.isArray(historie) ? verlustZeilen(historie) : null, { heute });
  const nichtGelesen = [];
  if (!L.gelesen.plan) nichtGelesen.push("Wochenplan"); if (!L.gelesen.antworten) nichtGelesen.push("Zusagen"); if (!L.gelesen.durch) nichtGelesen.push("Durchführung"); if (!L.gelesen.ln) nichtGelesen.push("Leistungsnachweise");
  if (!L.gelesen.antraege) nichtGelesen.push("Krankmeldungen und Urlaub"); if (!L.gelesen.versand) nichtGelesen.push("Versand des Plans"); if (!V.gelesen) nichtGelesen.push("Verlauf der Kette");
  const horizonte = H.map((h) => {
    const kurz = h.art === "schicht", ohnePlan = kurz && h.bis <= h.von, F = kurz && !ohnePlan ? prognoseFenster(L, T, h, { vergleich, alles: true }) : null;
    const montage = h.key === "woche" ? [mo] : h.key === "wochen" ? (h.bisTag ? montageZwischen(plusTage(mo, 7), h.bisTag) : []) : h.art === "woche" ? montageZwischen(plusTage(mo, 7), plusTage(mo, h.key === "30t" ? 28 : 91)) : [];
    const stationen = STATIONEN.map((s) => {
      const leer = { ...s, wert: null, sichtbar: 0, ungewiss: 0, schichten: 0, vergleiche: null, spanne: null, geprueft: 0, fehler: null, grund: null };
      if (s.nr === 1) { if (!montage.length) return { ...leer, grund: h.key === "wochen" ? "Kein Plan nach dieser Woche gelesen." : "Der Vertrag lässt sich nur je Woche teilen." };
        const v = vertragLuecke({ weeks, projekte }, montage); return v ? { ...leer, wert: v.minuten, vertrag: v } : { ...leer, grund: "Keine Stunden im Vertrag gelesen." }; }
      if (kurz && s.nr >= 6) return { ...leer, grund: "Wird nur je Woche gemessen: siehe 30 Tage." };
      if (kurz) {
        if (!F) return { ...leer, grund: "Kein Plan nach dieser Woche gelesen." };
        if (!L.gelesen.plan) return { ...leer, grund: "Wochenplan nicht gelesen." };
        if ((s.nr === 3 && !L.gelesen.antworten) || (s.nr === 4 && !L.gelesen.durch) || (s.nr === 5 && !L.gelesen.ln)) return { ...leer, grund: `${{ 3: "Zusagen", 4: "Durchführung", 5: "Leistungsnachweise" }[s.nr]}: nicht gelesen.` };
        const z = F.stationen[s.nr], g = (guete && guete[h.key] && guete[h.key][s.nr]) || null;
        return { ...leer, ...z, geprueft: g ? g.geprueft : 0, fehler: g ? g.fehler : null, spanne: z.wert != null && g && g.geprueft >= 1 ? { von: Math.max(0, z.wert - g.groesster), bis: z.wert + g.groesster + z.ungewiss } : null,
          grund: !z.schichten ? "Hier ist in dieser Zeit nichts fällig." : z.wert == null ? "Keine vergleichbare Schicht: keine Schätzung." : null };
      }
      const g = V.gelesen ? V.gares[s.nr - 1] : null, x = g ? g.horizonte.find((y) => y.key === h.key) : null;
      if (!x || x.wert == null) return { ...leer, grund: x ? x.satz : V.gelesen ? "Verlauf dieser Station: nicht gelesen." : V.grund };
      return { ...leer, wert: Math.round(x.wert * 60), spanne: x.spanne && x.spanne.geprueft ? { von: Math.round(x.spanne.von * 60), bis: Math.round(x.spanne.bis * 60) } : null, geprueft: x.geprueft, fehler: x.fehler == null ? null : Math.round(x.fehler * 60), ab: x.ersterVergleich, grund: null };
    });
    const zaehlt = stationen.filter((s) => s.nr >= 2 && s.wert != null), faelle = F ? F.faelle.slice().sort((a, b) => (b.erwartet ?? b.s.minuten) - (a.erwartet ?? a.s.minuten) || a.faellig - b.faellig) : [];
    // une minute = une fois : une Schicht sans personne ni comparaison ne s'ajoute pas à l'estimation, elle est dite à côté
    const summe = { wert: zaehlt.length ? zaehlt.reduce((a, s) => a + s.wert, 0) : null, sichtbar: stationen.reduce((a, s) => a + s.sichtbar, 0), ungewiss: stationen.reduce((a, s) => a + s.ungewiss, 0) };
    const haupt = stationen.filter((s) => s.nr >= 2).map((s) => ({ s, g: Math.max(s.wert || 0, s.sichtbar) })).filter((x) => x.g >= 1).sort((a, b) => b.g - a.g)[0];   // garde:null-ok tri seulement
    return { ...h, stationen, faelle, summe, haupt: haupt ? haupt.s.nr : null, annahmen: annahmen(h, L, vergleich, V) };
  });
  return { stand: T, standText: zeitText(T), horizonte, nichtGelesen, vergleich: { schichten: vergleich.anzahl, min: MIN_FAELLE }, undatiert: L.undatiert, wochen: L.wochen };
}

function annahmen(h, L, v, V) {
  if (h.art === "woche") return ["Die kommenden Wochen verlaufen wie die mittlere der letzten 8 gelesenen Wochen.", V.gelesen ? `Gestützt auf ${V.wochen === 1 ? "1 gelesene Woche" : `${V.wochen} gelesene Wochen`} seit ${datum(V.seit)}.` : "Verlauf der Kette: nicht gelesen.", "Neue Aufträge, Feiertage und Einstellungen sind nicht eingerechnet."];
  return [`Schichten in derselben Lage, gleich lange vor Beginn, verlaufen wie früher. Verglichen mit ${v.anzahl} abgeschlossenen Schichten.`, `Ein LN gilt als rechtzeitig, wenn er ${LN_TAGE} Tage nach der Schicht geprüft ist.`,
    "Für Posten ohne Person gibt es keinen Vergleich: Frühere Planstände sind nicht gespeichert.", ...(L.undatiert ? [`${L.undatiert} stornierte oder ausgefallene Schichten haben keine Uhrzeit der Änderung und zählen nicht mit.`] : [])];
}
export { LAGEN, LN_TAGE };
