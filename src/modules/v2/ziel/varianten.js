// ============================================================
//  V2 · ZIEL · varianten.js (T-B, 16.12.2026) — LE JUMEAU INVERSÉ : DU RÉSULTAT RECHERCHÉ AUX VARIANTES (concept 8.1–8.2).
//  Entrée : un mandat (8.1) + l'état de référence. Sortie :
//    · trois variantes au plus — « Bestehende Zusagen halten » (référence), « Sparsam », « Robust » (contre une
//      perturbation définie par le mandat) — classées selon l'ordre 8.2 ;
//    · deux variantes identiques (couverture, coût, dépendances) ne sont jamais présentées comme différentes ;
//    · les solutions REJETÉES et leur motif, les conséquences sur les autres chantiers, les hypothèses qui décident du
//      résultat, les postes encore sans solution, le maximum démontré si la cible est impossible ;
//    · un Verdikt du kern par engagement et par variante (kopie:true) ; « bereit » jamais sans sources lues ni
//      dépendances confirmées.
//  Ordre 8.2 appliqué (comparateur `rang`) : 1 obligations/droits (seules les solutions admissibles existent),
//  2 engagements fermes protégés, 3 volume tenable, 4 réserve, 5 coûts connus puis nombre de coûts inconnus,
//  6 moins de changements et de dépendances. Égalité : signature triée (résultat stable, R02).
//  Le mot « optimal » n'est jamais employé : `vollstaendig` dit seulement si toutes les affectations ont été énumérées.
//  PUR : importe ../kern et les fichiers du lot.
// ============================================================
import { verdikt, datenFehlen, schlechtester, GRUND, stundenText } from "../kern/index.js";
import { alleLoesungen, blockade, serviceMinuten, passt, slotsVon, engpass, slotText } from "./suche.js";
import { kostenVon, mehrkosten, mandatPruefen } from "./kosten.js";
import { mandatLesen } from "./mandat.js";
import { HEBEL, PRUEFER_LIMIT } from "./schnittstelle.js";

export const DOMAENE = "ziel";
export const MAX_ENGAGEMENTS = 10;
export const RANGFOLGE = Object.freeze([
  "Pflichten und geltende Rechte",
  "Feste Zusagen halten",
  "Möglichst viel neuer Dienst, der wirklich trägt",
  "Reserve erhalten",
  "Bekannte Mehrkosten, dann unbekannte Kosten",
  "Möglichst wenige Änderungen und offene Abhängigkeiten",
]);
export const TITEL = Object.freeze({ referenz: "Bestehende Zusagen halten", sparsam: "Sparsam", robust: "Robust" });

const txt = (v) => (v == null ? "" : String(v)).trim();
const eig = (r) => (r && r.eigenschaften) || {};
const sortiert = (a) => [...a].sort();

function bewerten(loesung, ctx) {
  const ids = loesung.zuteilungen.map((z) => z.ressourceId);
  const benutzt = new Set(ids);
  const abgedeckt = sortiert(new Set(loesung.zuteilungen.map((z) => z.engagementId)));
  const minuten = abgedeckt.reduce((s, id) => s + serviceMinuten(ctx.eng.get(id)), 0);
  const geschuetztOk = ctx.M.geschuetzt.every((g) => abgedeckt.includes(g));
  const reserve = sortiert([...ctx.reservePool].filter((id) => !benutzt.has(id)));
  const kosten = kostenVon(ids, ctx.rid);
  const abh = sortiert([...benutzt].filter((id) => eig(ctx.rid.get(id)).bestaetigt !== true));
  const bestand = ctx.bestehend;
  const aenderungen = bestand.filter((b) => abgedeckt.includes(b.engagementId) && !loesung.zuteilungen.some((z) => z.ressourceId === b.ressourceId && z.engagementId === b.engagementId)).length;
  const signatur = `${abgedeckt.join(",")}|${kosten.summe == null ? `?${kosten.bekannt}/${kosten.fehlt.length}` : kosten.summe}|${abh.join(",")}`;
  const voll = sortiert(loesung.zuteilungen.map((z) => `${z.engagementId}:${z.rolle}:${z.ressourceId}`)).join(";");
  return { loesung, ids: sortiert(benutzt), abgedeckt, minuten, geschuetztOk, reserve, kosten, abh, aenderungen, signatur, voll };
}

/** Comparateur 8.2 : négatif si `a` passe avant `b`. */
export function rang(a, b) {
  if (a.geschuetztOk !== b.geschuetztOk) return a.geschuetztOk ? -1 : 1;
  if (a.minuten !== b.minuten) return b.minuten - a.minuten;
  if (a.reserve.length !== b.reserve.length) return b.reserve.length - a.reserve.length;
  const ka = a.kosten.vollstaendig ? 0 : 1, kb = b.kosten.vollstaendig ? 0 : 1;
  if (a.kosten.bekannt !== b.kosten.bekannt) return a.kosten.bekannt - b.kosten.bekannt;
  if (ka !== kb) return ka - kb;
  if (a.kosten.fehlt.length !== b.kosten.fehlt.length) return a.kosten.fehlt.length - b.kosten.fehlt.length;
  const wa = a.aenderungen + a.abh.length, wb = b.aenderungen + b.abh.length;
  if (wa !== wb) return wa - wb;
  return a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0;
}

const ressourcenText = (bw, ctx, engagementId) => bw.loesung.zuteilungen.filter((z) => z.engagementId === engagementId)
  .map((z) => z.ressourceId).join(" + ");

function verdikteVon(bw, umfang, ctx) {
  return umfang.map((id) => {
    const e = ctx.eng.get(id);
    const quellen = ctx.quellen;
    if (!bw || !bw.abgedeckt.includes(id)) {
      const bl = blockade([e], ctx.ressourcen, ctx.opt);
      const fehlend = bl.art === "kein_kandidat"
        ? bl.slots.map((s) => ({ [s.slot.art === "person" ? "funktion" : "typ"]: s.slot.art === "person" ? s.slot.funktion : s.slot.art, segment: s.slot.segment, anzahl: 1 }))
        : slotsVon(e).filter((s) => s.art === "person").map((s) => ({ funktion: s.funktion, segment: s.segment, anzahl: 1 }));
      const grund = bl.art === "kein_kandidat"
        ? `Kein zulässiger Kandidat für ${[...new Set(bl.slots.map((s) => slotText(s.slot)))].join(", ")}. Das ganze Team (${stundenText(serviceMinuten(e))}) ist verhindert.`
        : `Gemeinsam nicht möglich: umstrittene Mittel ${bl.umstritten.join(", ") || "unbekannt"}. Das ganze Team (${stundenText(serviceMinuten(e))}) ist verhindert.`;
      return verdikt({ engagementId: id, segment: e.segment, domaene: DOMAENE, zustand: "nicht_moeglich", quellen,
        gruende: [{ code: GRUND.TEAM_UNVOLLSTAENDIG, text: grund, quelle: "ziel" }], fehlend: zusammenfassen(fehlend) });
    }
    const zt = bw.loesung.zuteilungen.filter((z) => z.engagementId === id);
    const offen = sortiert(new Set(zt.filter((z) => eig(ctx.rid.get(z.ressourceId)).bestaetigt !== true || z.unsicher).map((z) => z.ressourceId)));
    const gruende = offen.map((r) => ({ code: "NICHT_BESTAETIGT", text: `${r} ist noch nicht bestätigt. Bis zur Bestätigung bleibt das Team nur möglich.`, quelle: "ziel" }));
    if (!ctx.pruefer) gruende.push(datenFehlen(["Personal- und Ressourcenprüfung (R-B/R-C)"], "ziel"));
    const zustand = offen.length || !ctx.pruefer ? "zu_bestaetigen" : "bereit";
    return verdikt({ engagementId: id, segment: e.segment, domaene: DOMAENE, zustand, quellen, gruende });
  });
}

function zusammenfassen(fehlend) {
  const m = new Map();
  for (const f of fehlend) {
    const k = `${f.funktion || ""}|${f.typ || ""}|${f.segment.von}|${f.segment.bis}`;
    const x = m.get(k);
    if (x) x.anzahl += 1; else m.set(k, { ...f });
  }
  return [...m.values()];
}

function folgenGegen(bw, ref, ctx) {
  if (!bw || !ref) return [];
  const out = [];
  for (const g of ctx.M.geschuetzt) {
    if (!ctx.eng.has(g)) continue;
    const a = ressourcenText(ref, ctx, g), b = ressourcenText(bw, ctx, g);
    if (!bw.abgedeckt.includes(g)) out.push({ engagementId: g, art: "verloren", text: `${ctx.eng.get(g).baustelle}: feste Zusage nicht mehr gedeckt.` });
    else if (a !== b) out.push({ engagementId: g, art: "umbesetzt", vorher: a, nachher: b, text: `${ctx.eng.get(g).baustelle}: ${b} statt ${a}.` });
  }
  const neu = new Set(bw.loesung.zuteilungen.filter((z) => !ctx.M.geschuetzt.includes(z.engagementId)).map((z) => z.ressourceId));
  const ausReserve = ref.reserve.filter((id) => neu.has(id));
  if (ausReserve.length) out.push({ art: "reserve", ids: ausReserve, text: `Reserve verbraucht: ${ausReserve.join(", ")}.` });
  return out;
}

function varianteBauen(key, bw, ref, ctx, umfang) {
  const verd = verdikteVon(bw, umfang, ctx);
  const kosten = bw ? bw.kosten : kostenVon([], ctx.rid);
  return Object.freeze({
    key, titel: TITEL[key],
    abgedeckt: bw ? bw.abgedeckt : [],
    zuteilungen: bw ? bw.loesung.zuteilungen.map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, segment: z.segment, rolle: z.rolle })) : [],
    volumen: { minuten: bw ? bw.minuten : 0, text: stundenText(bw ? bw.minuten : 0), bedingung: "möglich, wenn alle Abhängigkeiten bestätigt sind" },
    kosten,
    mehrGegenReferenz: key === "referenz" ? { betrag: 0, text: "Referenz" } : mehrkosten(kosten, ref && ref.kosten),
    mandat: mandatPruefen(kosten, ctx.M.obergrenze),
    abhaengigkeiten: bw ? bw.abh : [],
    reserve: bw ? bw.reserve : [],
    aenderungen: bw ? bw.aenderungen : 0,
    widersteht: bw ? ctx.M.robustheit.filter((s) => uebersteht(bw, s)).map((s) => s.id) : [],
    folgen: key === "referenz" ? [] : folgenGegen(bw, ref, ctx),
    verdikte: verd,
    zustand: schlechtester(verd.map((v) => v.zustand)),
    signatur: bw ? bw.signatur : "",
  });
}

/** Une variante tient-elle telle quelle face à une perturbation ? (aucune ressource retirée n'y sert) */
export function uebersteht(bw, stoerung) {
  if (stoerung.art === "engagement_weg") return true;
  const weg = new Set((stoerung.ids || []).map(txt));
  return !bw.ids.some((id) => weg.has(id));
}

/**
 * Le jumeau inversé.
 * @param mandatRoh  voir mandat.js
 * @param zustand    voir schnittstelle.js
 * @param o.analyse  false : pas de calcul des hypothèses décisives (usage interne)
 */
export function zielSuche(mandatRoh = {}, zustand = {}, { analyse = true } = {}) {
  const M = mandatLesen(mandatRoh, zustand);
  const engagements = (zustand.engagements || []).filter(Boolean);
  const eng = new Map(engagements.map((e) => [txt(e.engagementId), e]));
  const ressourcen = (zustand.ressourcen || []).filter(Boolean);
  const rid = new Map(ressourcen.map((r) => [txt(r.id), r]));
  const quellen = { ...(zustand.quellen || {}) };
  const pruefer = zustand.pruefer || null;
  const opt = { hebel: M.hebel, pruefer };
  const zielIds = [...new Set([...M.geschuetzt, ...M.neue])].filter((id) => eng.has(id));
  const hinweise = [];
  if (!pruefer) hinweise.push(PRUEFER_LIMIT);
  if (zielIds.length > MAX_ENGAGEMENTS) return { fehler: "zu_gross", text: `Mehr als ${MAX_ENGAGEMENTS} Engagements: Suche nicht gestartet, teile den Auftrag.`, kopie: true };

  // réserve : ressources admissibles sur au moins un slot d'un engagement protégé
  const reservePool = new Set();
  for (const g of M.geschuetzt) {
    const e = eng.get(g);
    if (!e) continue;
    for (const s of slotsVon(e)) for (const r of ressourcen) if (passt(r, s, e, opt).ok) reservePool.add(r.id);
  }
  const ctx = { M, eng, rid, ressourcen, quellen, pruefer, opt, reservePool, bestehend: Array.isArray(zustand.bestehend) ? zustand.bestehend : [] };

  // énumération de tous les sous-ensembles de la cible
  let vollstaendig = true;
  const alle = [];
  const n = zielIds.length;
  for (let mask = 1; mask < 1 << n; mask += 1) {
    const sub = zielIds.filter((_, i) => mask & (1 << i)).map((id) => eng.get(id));
    const r = alleLoesungen(sub, ressourcen, opt);
    if (!r.vollstaendig) vollstaendig = false;
    for (const l of r.loesungen) alle.push(bewerten(l, ctx));
  }
  alle.sort(rang);

  const gIds = M.geschuetzt.filter((id) => eng.has(id));
  const istGenau = (bw, ids) => bw.abgedeckt.length === ids.length && ids.every((x) => bw.abgedeckt.includes(x));
  // référence : uniquement les engagements protégés ; sinon le plus grand sous-ensemble protégé tenable
  let refBw = alle.find((bw) => istGenau(bw, sortiert(gIds))) || null;
  if (!refBw && gIds.length) refBw = alle.filter((bw) => bw.abgedeckt.every((x) => gIds.includes(x))).sort((a, b) => b.minuten - a.minuten || rang(a, b))[0] || null;
  const referenz = varianteBauen("referenz", refBw, null, ctx, gIds);

  const gueltig = alle.filter((bw) => bw.geschuetztOk);
  const maxMin = gueltig.length ? Math.max(...gueltig.map((x) => x.minuten)) : 0;
  const refMin = refBw ? refBw.minuten : 0;
  const top = gueltig.filter((bw) => bw.minuten === maxMin);
  const sparBw = maxMin > refMin ? top[0] : null;
  const varianten = [referenz];
  let sparsam = null, robust = null;
  if (sparBw) {
    sparsam = varianteBauen("sparsam", sparBw, refBw, ctx, zielIds);
    varianten.push(sparsam);
    const gleich = top.filter((bw) => bw !== sparBw && bw.signatur === sparBw.signatur).length;
    if (gleich) hinweise.push(`${gleich} weitere Zuteilung(en) mit gleicher Deckung, gleichen Kosten und gleichen Abhängigkeiten: als eine Variante gezeigt.`);
    if (M.robustheit.length) {
      const robBw = [...top].sort((a, b) => M.robustheit.filter((s) => uebersteht(b, s)).length - M.robustheit.filter((s) => uebersteht(a, s)).length || rang(a, b))[0];
      if (robBw.signatur === sparBw.signatur) hinweise.push("Die robuste Variante ist dieselbe wie die sparsame (gleiche Deckung, gleiche Kosten, gleiche Abhängigkeiten): sie wird nicht doppelt gezeigt.");
      else if (!M.robustheit.some((s) => uebersteht(robBw, s))) hinweise.push("Keine Variante mit voller Deckung übersteht die vorgegebene Störung unverändert.");
      else { robust = varianteBauen("robust", robBw, refBw, ctx, zielIds); varianten.push(robust); }
    }
  }

  // solutions rejetées
  const abgelehnt = [];
  const gesehen = new Set([refBw, sparBw, robust && top.find((b) => b.signatur === robust.signatur)].filter(Boolean).map((b) => b.signatur));
  const verletzt = new Map();
  for (const bw of alle) {
    if (bw.geschuetztOk || !bw.abgedeckt.some((id) => M.neue.includes(id))) continue;
    const k = bw.abgedeckt.join(",");
    if (!verletzt.has(k)) verletzt.set(k, bw);
  }
  for (const bw of verletzt.values()) {
    const fehlt = gIds.filter((g) => !bw.abgedeckt.includes(g));
    abgelehnt.push({ art: "zusage_verletzt", abgedeckt: bw.abgedeckt, ids: bw.ids, saldoMinuten: bw.minuten - refMin,
      motiv: `Verletzt die feste Zusage ${fehlt.map((g) => eng.get(g).baustelle).join(", ")}. Rechnerisch ${bw.minuten - refMin > 0 ? "+" : bw.minuten - refMin < 0 ? "−" : "±"}${stundenText(Math.abs(bw.minuten - refMin))}, trotzdem ausgeschlossen.` });
  }
  const basis = sparBw || refBw;
  for (const bw of (sparBw ? top : gueltig.filter((b) => refBw && istGenau(b, refBw.abgedeckt)))) {
    if (abgelehnt.filter((a) => a.art === "schlechter").length >= 5) break;
    if (gesehen.has(bw.signatur)) continue;
    gesehen.add(bw.signatur);
    const d = mehrkosten(bw.kosten, basis.kosten);
    const motiv = bw.reserve.length < basis.reserve.length ? `Gleiche Deckung, weniger Reserve (${bw.reserve.length} statt ${basis.reserve.length}).`
      : d.betrag != null && d.betrag > 0 ? `Gleiche Deckung, ${d.text} gegenüber „${sparBw ? TITEL.sparsam : TITEL.referenz}“.`
        : bw.kosten.summe == null ? `Gleiche Deckung, Kosten ${bw.kosten.text}.` : "Gleiche Deckung, mehr Änderungen oder offene Abhängigkeiten.";
    abgelehnt.push({ art: "schlechter", abgedeckt: bw.abgedeckt, ids: bw.ids, kosten: bw.kosten, motiv });
  }
  if (M.hebel) for (const r of ressourcen) {
    const h = txt(eig(r).hebel) || "intern";
    if (!M.hebel.has(h)) abgelehnt.push({ art: "hebel", ids: [r.id], motiv: `Hebel nicht zugelassen: ${HEBEL[h] || h} (${r.id}).` });
  }

  // cible impossible : maximum démontré, contraintes et concessions
  const zielMin = zielIds.reduce((s, id) => s + serviceMinuten(eng.get(id)), 0);
  const besteMax = sparBw || (gueltig.length ? refBw : alle[0] || refBw);
  let maximum = null;
  const offenePosten = [];
  const nichtAbgedeckt = zielIds.filter((id) => !besteMax || !besteMax.abgedeckt.includes(id));
  for (const id of nichtAbgedeckt) {
    const bl = blockade([eng.get(id)], ressourcen, opt);
    const gemeinsam = bl.art === "konkurrenz" && besteMax ? blockade([eng.get(id), ...besteMax.abgedeckt.map((x) => eng.get(x))], ressourcen, opt) : bl;
    offenePosten.push({ engagementId: id, baustelle: eng.get(id).baustelle, minuten: serviceMinuten(eng.get(id)), blockade: gemeinsam,
      text: gemeinsam.art === "kein_kandidat"
        ? `${eng.get(id).baustelle}: kein zulässiger Kandidat für ${[...new Set(gemeinsam.slots.map((s) => slotText(s.slot)))].join(", ")}.`
        : `${eng.get(id).baustelle}: nur auf Kosten einer anderen Schicht möglich (umstritten: ${gemeinsam.umstritten.join(", ") || "unbekannt"}).` });
    if (gemeinsam.art === "konkurrenz" && besteMax) {
      const ep = engpass(eng.get(id), besteMax.abgedeckt.map((x) => eng.get(x)), ressourcen, opt);
      const p = offenePosten[offenePosten.length - 1];
      p.engpass = ep.map((s) => ({ art: s.art, funktion: s.funktion || null }));
      if (ep.length) p.text = `${eng.get(id).baustelle}: es fehlt gleichzeitig ${ep.map(slotText).join(" oder ")}; die vorhandenen sind für feste Zusagen gebunden.`;
    }
  }
  if (nichtAbgedeckt.length) {
    const zugestaendnisse = [];
    if (M.hebel) {
      const frei = zielSuche({ ...mandatRoh, hebel: undefined, robustheit: [] }, zustand, { analyse: false });
      const fm = frei.varianten ? Math.max(...frei.varianten.map((v) => v.volumen.minuten)) : 0;
      if (fm > (besteMax ? besteMax.minuten : 0)) zugestaendnisse.push(`Weitere Hebel zulassen: bis ${stundenText(fm)} möglich.`);
    }
    for (const a of abgelehnt.filter((x) => x.art === "zusage_verletzt")) zugestaendnisse.push(`Mit dem Kunden verhandeln: ${a.motiv}`);
    for (const p of offenePosten) if (p.blockade.art === "kein_kandidat" || (p.engpass && p.engpass.length)) zugestaendnisse.push(`Andere Lösung suchen oder Termin verschieben: ${p.text}`);
    maximum = { minuten: besteMax ? besteMax.minuten : 0, text: `Höchstens ${stundenText(besteMax ? besteMax.minuten : 0)} von ${stundenText(zielMin)} nachgewiesen.`,
      abgedeckt: besteMax ? besteMax.abgedeckt : [], zugestaendnisse, geschuetztGehalten: !!(refBw && refBw.geschuetztOk) };
  }

  // lits à obtenir : tâche de recherche (Josan ne réserve jamais)
  const suchAuftraege = [];
  for (const v of varianten.slice(1)) for (const z of v.zuteilungen) {
    const r = rid.get(z.ressourceId);
    if (r.typ === "bett" && eig(r).bestaetigt !== true && !suchAuftraege.some((s) => s.ressourceId === r.id)) {
      suchAuftraege.push({ ressourceId: r.id, engagementId: z.engagementId, art: "bett_bestaetigen", zustand: "zu_bestaetigen",
        text: `Bett für die Nacht prüfen und bestätigen lassen (${r.id}). Suche mit den vorhandenen Links (suchLinks, suchFiche); Josan bucht nie selbst.` });
    }
  }
  for (const p of offenePosten) if (p.blockade.art === "kein_kandidat") for (const s of p.blockade.slots.filter((x) => x.slot.art === "bett")) {
    suchAuftraege.push({ engagementId: p.engagementId, nacht: s.slot.nacht, art: "bett_suchen", zustand: "zu_bestaetigen",
      text: `Kein Bett in den erfassten Unterkünften für die Nacht ${s.slot.nacht}. Suche mit suchLinks/suchFiche; Josan bucht nie selbst.` });
  }

  // hypothèses décisives : retirer chaque dépendance non confirmée de la variante retenue et recalculer
  const entscheidend = [];
  const gewaehlt = sparsam || referenz;
  if (analyse && gewaehlt.abhaengigkeiten.length) {
    for (const id of gewaehlt.abhaengigkeiten) {
      const ohne = zielSuche({ ...mandatRoh, robustheit: [] }, { ...zustand, ressourcen: ressourcen.filter((r) => r.id !== id) }, { analyse: false });
      const best = (sparsam ? ohne.sparsam : null) || ohne.referenz;
      const vorMin = gewaehlt.volumen.minuten;
      const nachMin = best ? best.volumen.minuten : 0;
      const d = best ? mehrkosten(best.kosten, gewaehlt.kosten) : { betrag: null, text: "nicht gemessen" };
      const refDelta = mehrkosten(ohne.referenz ? ohne.referenz.kosten : null, referenz.kosten);
      if (nachMin !== vorMin || d.betrag !== 0 || refDelta.betrag !== 0) {
        entscheidend.push({ annahme: `${id} wird bestätigt`, ressourceId: id,
          folge: nachMin < vorMin ? `Ohne ${id}: höchstens ${stundenText(nachMin)} statt ${stundenText(vorMin)}`
            : `Ohne ${id}: gleiche Deckung, Kosten ${best ? best.kosten.text : "nicht gemessen"} (${d.text}); Referenz ${ohne.referenz ? ohne.referenz.kosten.text : "nicht gemessen"}.`,
          minutenOhne: nachMin, kostenOhne: best ? best.kosten.summe : null, referenzOhne: ohne.referenz ? ohne.referenz.kosten.summe : null });
      }
    }
  }

  return Object.freeze({
    mandat: { id: M.id, annahmen: M.annahmen, fragen: M.fragen, geschuetzt: M.geschuetzt, neue: M.neue, obergrenze: M.obergrenze },
    rangfolge: RANGFOLGE,
    referenz, sparsam, robust, varianten,
    abgelehnt, offenePosten, maximum, suchAuftraege,
    entscheidendeAnnahmen: entscheidend,
    vollstaendig, geprueft: alle.length,
    zielMinuten: zielMin,
    quellen, hinweise,
    satz: satzVon(referenz, sparsam, maximum, M),
    kopie: true,
  });
}

function satzVon(referenz, sparsam, maximum, M) {
  const g = M.geschuetzt.join(" und ") || "keine";
  if (referenz.zustand === "nicht_moeglich") return `Feste Zusagen (${g}) sind nicht alle haltbar. ${maximum ? maximum.text : ""}`.trim();
  if (!sparsam) return `${g} bleiben geschützt. Der neue Auftrag ist so nicht haltbar. ${maximum ? maximum.text : ""}`.trim();
  return `${g} bleiben geschützt. ${TITEL.sparsam}: ${sparsam.volumen.text} möglich unter Bedingungen, ${sparsam.kosten.text} modellierte Mehrkosten, ${sparsam.mehrGegenReferenz.text} gegenüber „${TITEL.referenz}“.`;
}

