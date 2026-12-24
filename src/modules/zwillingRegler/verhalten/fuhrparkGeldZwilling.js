// ============================================================
//  Z1 · F5b (13.12.2026) — FUHRPARK · EINGÄNGE, FAHRTEN, KOSTEN (concept ch. 6 : « Eingänge des Fuhrparks an ihrem
//  Fahrzeug. » · « Fahrten gegen den Plan abgeglichen. » · « Kosten je Fahrzeug, gemessen und vorhergesagt. »).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  LE JOUR PLANIFIÉ D'UN VÉHICULE = la règle de `fahrtenJeFahrzeug` (fuhrpark/logic.js) : un Einsatz « mit Auto » qui
//  compte, de la personne qui tient le véhicule ce jour-là (période historisée `fahrzeugFuerMitarbeiterAm`, sinon le
//  miroir courant `fahrzeuge.mitarbeiterId`). Rien n'est inventé : sans jour mesuré, pas de prévision (« nicht gemessen »).
//  LA PRÉVISION est une projection : Kosten je gemessenem Einsatztag × Einsatztage geplant (8 semaines), et elle le dit.
// ============================================================
import { LUECKE_TEXT, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { fahrzeugFuerMitarbeiterAm } from "../../fuhrpark/logic.js";
import { betragDerAnfrage, istGenehmigt, anfrageZeitpunkt, kmDerAnfrage } from "../../kraftstoff/logic.js";
import { eur0, PROGNOSE_TAGE } from "./geldZwilling.js";

const iso = (x) => String(x || "").slice(0, 10);
const plusTage = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); if (Number.isNaN(d.getTime())) return ""; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const wt = (t) => { const d = new Date(`${t}T12:00:00Z`); return Number.isNaN(d.getTime()) ? "" : WT[d.getUTCDay()]; };
const zahl = (x) => (Number.isFinite(+x) ? +x : 0);
const median = (xs) => { const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); if (!s.length) return 0; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const ORDNUNG = { rot: 0, orange: 1, info: 2, ok: 3 };
const sortiert = (zeilen) => zeilen.sort((a, b) => (ORDNUNG[a.ton] - ORDNUNG[b.ton]) || ((b._w || 0) - (a._w || 0))).map(({ _w, ...z }) => z);
const kennz = (fahrzeuge, id) => { const f = (fahrzeuge || []).find((x) => x && x.id === id); return f ? (f.kennzeichen || f.name || "Fahrzeug") : "Fahrzeug"; };
const AUSSER_DIENST = new Set(["stillgelegt", "verkauft", "abgemeldet"]);

/** Les Einsätze du plan rattachés à leur véhicule : [{ schichtId, datum, name, baustelle, auto, fzId }].
 *  einsaetze : [{ id, name, maId?, datum (ISO), baustelle, auto, zaehlt }]. */
export function planFahrten({ fahrzeuge = [], mitarbeiter = [], einsaetze = [], zuordnungen = [] } = {}) {
  const idVonName = new Map((mitarbeiter || []).map((m) => [String((m && m.name) || "").trim().toLowerCase(), m && m.id]));
  const spiegel = new Map();
  for (const f of fahrzeuge || []) if (f && f.mitarbeiterId) spiegel.set(f.mitarbeiterId, f.id);
  const out = [];
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!e || e.zaehlt === false) continue;
    const t = iso(e.datum); if (!t) continue;
    const maId = String(e.maId || "").trim() || idVonName.get(String(e.name || "").trim().toLowerCase()) || null;
    const fzId = maId ? (fahrzeugFuerMitarbeiterAm(zuordnungen, maId, t) || spiegel.get(maId) || null) : null;
    out.push({ schichtId: e.id || null, datum: t, name: e.name || "", baustelle: e.baustelle || "", auto: !!e.auto, fzId });
  }
  return out;
}

/** Les jours planifiés de chaque véhicule (Einsätze « mit Auto ») : Map(fzId → Set(jour)). */
export function fahrzeugTage(plan = []) {
  const m = new Map();
  for (const p of plan) if (p && p.auto && p.fzId) { if (!m.has(p.fzId)) m.set(p.fzId, new Set()); m.get(p.fzId).add(p.datum); }
  return m;
}
const tageIn = (set, von, bis) => [...(set || [])].filter((t) => t >= von && t <= bis).sort();

// ------------------------------------------------------------------------------------------------
//  fzkosten — « Kosten je Fahrzeug, gemessen und vorhergesagt. »
// ------------------------------------------------------------------------------------------------
export function fzKostenBefund({ fahrzeuge = [], kfzKosten = [], ereignisse = [], anfragen = null, kraftstoffWeg = false, plan = [], heute = "" } = {}) {
  const von = plusTage(heute, -364), morgen = plusTage(heute, 1), ende = plusTage(heute, PROGNOSE_TAGE);
  const tage = fahrzeugTage(plan);
  const gem = new Map(); let flotte = 0;
  const buche = (id, t, b) => { if (!t || t < von || t > heute || !(b > 0)) return; if (!id) { flotte += b; return; } gem.set(id, (gem.get(id) || 0) + b); };
  for (const k of Array.isArray(kfzKosten) ? kfzKosten : []) if (k && !k.geloescht) buche(k.fahrzeugId || "", iso(k.datum), zahl(k.betrag));
  for (const e of Array.isArray(ereignisse) ? ereignisse : []) if (e && !e.geloescht && zahl(e.kosten) > 0) buche(e.fahrzeugId || "", iso(e.datum || e.zeitpunkt), zahl(e.kosten));
  // N6 24.12 : der Kraftstoff je Fahrzeug steht in den genehmigten Anfragen (dieselbe Liste wie « Fahrten ») ; null = nicht gelesen, dann bleibt er weg und die Karte sagt es.
  const kraft = new Map(); for (const a of Array.isArray(anfragen) ? anfragen : []) { if (!a || !a.fahrzeugId || !istGenehmigt(a.status)) continue; const t = iso(anfrageZeitpunkt(a) || a.createdAt), b = betragDerAnfrage(a); if (t >= von && t <= heute && b > 0) kraft.set(a.fahrzeugId, (kraft.get(a.fahrzeugId) || 0) + b); }
  const liste = (fahrzeuge || []).filter((f) => f && f.id && (!AUSSER_DIENST.has(String(f.status || "")) || gem.get(f.id))).map((f) => {
    const kfz = gem.get(f.id) || 0, kr = kraft.get(f.id) || 0, g = kfz + kr, mt = tageIn(tage.get(f.id), von, heute).length, pt = tageIn(tage.get(f.id), morgen, ende);
    const satz = mt && g > 0 ? g / mt : null;
    return { f, g, kfz, kr, mt, pt: pt.length, ab: pt[0] || "", satz, prog: satz != null ? satz * pt.length : null };
  }).filter((x) => x.g > 0 || x.pt > 0);
  const med = median(liste.filter((x) => x.satz != null).map((x) => x.satz));
  const genug = liste.filter((x) => x.satz != null).length >= 3;
  let ohnePlan = 0, teuer = 0;
  const zeilen = sortiert(liste.map((x) => {
    const luecke = !x.pt && nichtAllesGeladen(QUELLE.plan);   // MA-3 23.12 : ein nicht gelesener Plan ist nicht « 0 Tage geplant »
    let ton = "ok", grund;
    if (luecke) { ton = "info"; grund = LUECKE_TEXT; }
    else if (x.satz != null && x.pt > 0 && genug && med > 0 && x.satz > 2 * med) { ton = "rot"; teuer += 1; grund = `${eur0(x.satz)} je Einsatztag — mehr als doppelt so viel wie der Schnitt (${eur0(med)})`; }
    else if (x.g > 0 && x.pt === 0) { ton = "orange"; ohnePlan += 1; grund = "Kostet weiter, aber kein Einsatztag in den nächsten 8 Wochen geplant"; }
    else if (x.pt > 0 && x.satz == null) { ton = "info"; grund = x.g > 0 ? "Kosten ohne gemessenen Einsatztag — keine Prognose" : kraftstoffWeg ? "Der Kraftstoff ist gerade nicht gelesen — die Prognose kommt danach" : "Noch keine Kosten gebucht — Kosten für dieses Fahrzeug erfassen, dann kommt die Prognose"; }
    else grund = `Prognose aus ${eur0(x.satz)} je Einsatztag × ${x.pt} geplante Tage`;
    return {
      key: x.f.id, _w: x.prog || x.g, tag: luecke ? "–" : String(x.pt), klein: x.ab ? `${x.pt === 1 ? "Tag" : "Tage"} ab ${kurz(x.ab)}` : "Tage geplant",
      wer: x.f.kennzeichen || x.f.name || "Fahrzeug", was: `Kfz-Kosten ${eur0(x.kfz)}${x.kr ? ` · Kraftstoff ${eur0(x.kr)}` : ""} · ${x.prog != null ? `Prognose ${eur0(x.prog)}` : x.g > 0 ? "Prognose braucht einen Einsatztag" : kraftstoffWeg ? "Kraftstoff nicht gelesen" : "noch keine Kosten eingetragen"}`,
      grund, ton,
      warum: luecke ? [LUECKE_TEXT] : [`Gemessen in 12 Monaten: ${eur0(x.kfz)} Kfz-Kosten und Ereignisse${x.kr ? `, ${eur0(x.kr)} Kraftstoff` : ""} an ${x.mt} Einsatztag${x.mt === 1 ? "" : "en"}.`, `Geplant: ${x.pt} Einsatztag${x.pt === 1 ? "" : "e"} mit diesem Fahrzeug in den nächsten 8 Wochen.`],
    };
  }));
  const summe = liste.reduce((s, x) => s + x.g, 0), prog = liste.reduce((s, x) => s + (x.prog || 0), 0);
  // A4 23.12 : sans aucun coût mesuré, « 0 € vorhergesagt » était un faux zéro (les lignes disent « nicht gemessen »).
  const geplant = liste.filter((x) => x.pt > 0), mitProg = geplant.filter((x) => x.prog != null).length, ohneProg = geplant.length > 0 && !mitProg;
  const ohneKraft = kraftstoffWeg ? " ohne Kraftstoff" : "";   // N6 24.12 : eine gefallene Quelle ist keine 0
  const teilProg = mitProg > 0 && mitProg < geplant.length ? ` (${mitProg} von ${geplant.length} Fahrzeugen)` : "";
  return {
    titel: teuer || ohnePlan ? [teuer ? `${teuer} Fahrzeug${teuer === 1 ? "" : "e"} auffällig teuer` : "", ohnePlan ? `${ohnePlan} ${ohnePlan === 1 ? "kostet" : "kosten"} ohne geplanten Einsatz` : ""].filter(Boolean).join(" · ") : `Kosten je Fahrzeug: ${eur0(summe)} gemessen${ohneKraft}, ${ohneProg ? "Prognose noch nicht möglich" : `${eur0(prog)} vorhergesagt${teilProg}`}`,
    ruhig: !liste.length,
    ruhigText: "Keine Kfz-Kosten gemessen und kein Fahrzeug im Plan",
    sub: `Gemessen: Kfz-Kosten, Ereignisse${Array.isArray(anfragen) ? " und Kraftstoff" : ""} der letzten 12 Monate je Fahrzeug. Prognose aus den gemessenen Kosten je Einsatztag × den geplanten Einsatztagen der nächsten 8 Wochen.${kraftstoffWeg ? " Der Kraftstoff ist gerade nicht gelesen und fehlt in jedem Betrag; die App liest ihn von allein neu." : ""}${flotte > 0 ? ` ${eur0(flotte)} Flottenkosten ohne Fahrzeug sind nicht verteilt.` : ""}`,
    zahlen: [
      { n: kraftstoffWeg && !(summe > 0) ? "–" : eur0(summe), text: `gemessen 12 Monate${ohneKraft}`, ton: "info" },
      { n: ohneProg ? "–" : eur0(prog), text: ohneProg ? (kraftstoffWeg ? "Prognose 8 Wochen: erst mit dem Kraftstoff" : "Prognose 8 Wochen: noch keine Kosten eingetragen") : `Prognose 8 Wochen${teilProg}`, ton: "info" },
      { n: ohnePlan, text: "ohne Einsatzplan", ton: ohnePlan ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Fahrzeuge nach Prognose",
  };
}

// ------------------------------------------------------------------------------------------------
//  fzfahrten — « Fahrten gegen den Plan abgeglichen. »
// ------------------------------------------------------------------------------------------------
/** Les Fahrten erfasst (Kraftstoff-Anfragen genehmigt avec véhicule) des 4 dernières semaines, contre le plan. */
export function fzFahrtenBefund({ fahrzeuge = [], plan = [], anfragen = [], heute = "" } = {}) {
  const von = plusTage(heute, -27);
  const jeSchicht = new Map(plan.filter((p) => p.schichtId).map((p) => [p.schichtId, p]));
  const gedeckt = new Set();
  let passt = 0;
  const zeilenRoh = [];
  for (const a of Array.isArray(anfragen) ? anfragen : []) {
    if (!a || !a.fahrzeugId || !istGenehmigt(a.status)) continue;
    const t = iso(anfrageZeitpunkt(a) || a.createdAt);
    if (!t || t < von || t > heute) continue;
    const p = a.schichtId ? jeSchicht.get(a.schichtId) : null;
    if (p) gedeckt.add(p.schichtId);
    const k = kennz(fahrzeuge, a.fahrzeugId), km = kmDerAnfrage(a);
    let grund = null, ton = "orange";
    if (!p) { if (a.besonderheit) { grund = `Besondere Fahrt: ${a.besonderheitGrund || "ohne Schicht im Plan"}`; ton = "info"; } else grund = "Fahrt ohne Schicht im Plan"; }
    else if (!p.auto) grund = `Im Plan ohne Auto — Fahrt mit ${k} erfasst`;
    else if (!p.fzId) { grund = `Laut Plan kein Fahrzeug zugeordnet — ${k} genutzt`; ton = "info"; }
    else if (p.fzId !== a.fahrzeugId) grund = `Anderes Fahrzeug als geplant (Plan: ${kennz(fahrzeuge, p.fzId)})`;
    if (!grund) { passt += 1; continue; }
    zeilenRoh.push({
      key: a.id || `${a.fahrzeugId}|${t}`, _w: Date.parse(`${t}T12:00:00Z`) || 0, tag: kurz(t), klein: wt(t),
      wer: a.name || (p && p.name) || "", was: [k, (p && p.baustelle) || (a.schichtInfo && a.schichtInfo.baustelle) || a.zielAdresse || ""].filter(Boolean).join(" · "),
      grund, ton,
      warum: [...(km ? [`${String(km).replace(".", ",")} km laut Anfrage.`] : []), p ? `Schicht im Plan: ${kurz(p.datum)} · ${p.baustelle || "ohne Baustelle"}${p.auto ? " · mit Auto" : ""}.` : "Keine Schicht im Plan trägt diese Fahrt."],
    });
  }
  const nurPlan = plan.filter((p) => p.auto && p.fzId && p.datum >= von && p.datum <= heute && !(p.schichtId && gedeckt.has(p.schichtId))).length;
  const abw = zeilenRoh.filter((z) => z.ton === "orange").length;
  return {
    titel: zeilenRoh.length ? `${zeilenRoh.length} Fahrt${zeilenRoh.length === 1 ? " weicht" : "en weichen"} vom Plan ab` : `Alle ${passt} erfassten Fahrten passen zum Plan`,
    ruhig: !zeilenRoh.length,
    ruhigText: passt ? `Alle ${passt} erfassten Fahrten der letzten 4 Wochen passen zum Plan` : "Keine erfasste Fahrt in den letzten 4 Wochen",
    ruhigSub: nurPlan ? `${nurPlan} geplante Fahrt${nurPlan === 1 ? "" : "en"} mit Auto ohne eigene Erfassung.` : "",
    sub: "Abgeglichen: jede genehmigte Kraftstoff-Anfrage mit Fahrzeug der letzten 4 Wochen gegen ihre Schicht im Plan — Fahrzeug, Auto ja/nein, Schicht vorhanden.",
    zahlen: [
      { n: passt, text: "passen zum Plan", ton: "ok" },
      { n: zeilenRoh.length, text: "weichen ab", ton: abw ? "orange" : zeilenRoh.length ? "info" : "ok" },
      { n: nurPlan, text: "nur im Plan", ton: "info" },
    ],
    zeilen: sortiert(zeilenRoh),
    listeLabel: "Abweichungen vom Plan",
  };
}

// ------------------------------------------------------------------------------------------------
//  fzpostfach — « Eingänge des Fuhrparks an ihrem Fahrzeug. »
// ------------------------------------------------------------------------------------------------
const DOK = { uebergabeprotokoll: "Übergabeprotokoll", fahrzeugschein: "Fahrzeugschein", versicherung: "Versicherung", tuev: "TÜV / HU-Bericht", adac: "ADAC-Ausweis", rechnung: "Rechnung / Werkstatt", sonstiges: "Sonstiges" };
const PFLICHT = [["fahrzeugschein", "Fahrzeugschein"], ["versicherung", "Versicherung"]];

export function fzPostfachBefund({ fahrzeuge = [], dokumente = [], kfzKosten = [], ereignisse = [], plan = [], heute = "" } = {}) {
  const morgen = plusTage(heute, 1), ende = plusTage(heute, PROGNOSE_TAGE), vor7 = plusTage(heute, -6), vor60 = plusTage(heute, -59);
  const tage = fahrzeugTage(plan);
  const docs = (Array.isArray(dokumente) ? dokumente : []).filter((d) => d && d.fahrzeugId);
  const kostenAb = (id, t) => (kfzKosten || []).some((k) => k && !k.geloescht && k.fahrzeugId === id && iso(k.datum) >= plusTage(t, -14))
    || (ereignisse || []).some((e) => e && e.fahrzeugId === id && zahl(e.kosten) > 0 && iso(e.datum || e.zeitpunkt) >= plusTage(t, -14));
  let fehlt = 0, ohneKosten = 0, neu = 0;
  const zeilenRoh = [];
  for (const f of fahrzeuge || []) {
    if (!f || !f.id || AUSSER_DIENST.has(String(f.status || ""))) continue;
    const eigen = docs.filter((d) => d.fahrzeugId === f.id);
    const geplant = tageIn(tage.get(f.id), morgen, ende);
    const k = f.kennzeichen || f.name || "Fahrzeug";
    const ohne = geplant.length ? PFLICHT.filter(([art]) => !eigen.some((d) => d.art === art)).map(([, l]) => l) : [];
    if (ohne.length) {
      fehlt += 1;
      zeilenRoh.push({ key: `p|${f.id}`, _w: 1e13 - (Date.parse(`${geplant[0]}T12:00:00Z`) || 0), tag: kurz(geplant[0]), klein: "erste Fahrt", wer: k, was: `${geplant.length} Einsatztag${geplant.length === 1 ? "" : "e"} geplant`,
        grund: `${ohne.join(" und ")} ${ohne.length === 1 ? "fehlt" : "fehlen"} im Postfach`, ton: "rot",
        warum: [`Laut Plan fährt ${k} ab ${kurz(geplant[0])}`, `Im Postfach: ${eigen.length ? [...new Set(eigen.map((d) => DOK[d.art] || "Sonstiges"))].join(", ") : "kein Dokument"}.`] });
    }
    for (const d of eigen) {
      const t = iso(d.ts);
      if (d.art === "rechnung" && t >= vor60 && t <= heute && !kostenAb(f.id, t)) {
        ohneKosten += 1;
        zeilenRoh.push({ key: `r|${d.id || t}`, _w: Date.parse(`${t}T12:00:00Z`) || 0, tag: kurz(t), klein: "Eingang", wer: k, was: d.titel || d.dateiName || "Rechnung",
          grund: "Rechnung eingegangen — keine Kfz-Kosten erfasst", ton: "orange",
          warum: ["Seit 14 Tagen vor dem Eingang steht für dieses Fahrzeug keine Kfz-Kosten-Position und kein Ereignis mit Kosten.", "Erfassen unter Kfz-Kosten, damit der Betrag in die Statistik fließt."] });
      } else if (t >= vor7 && t <= heute) {
        neu += 1;
        zeilenRoh.push({ key: `n|${d.id || t}`, _w: Date.parse(`${t}T12:00:00Z`) || 0, tag: kurz(t), klein: "neu", wer: k, was: d.titel || d.dateiName || "Dokument",
          grund: `Eingegangen: ${DOK[d.art] || "Sonstiges"}`, ton: "info", warum: ["Im Postfach dieses Fahrzeugs abgelegt."] });
      }
    }
  }
  return {
    titel: fehlt ? `${fehlt} geplante${fehlt === 1 ? "s Fahrzeug" : " Fahrzeuge"} ohne Pflichtpapier im Postfach` : ohneKosten ? `${ohneKosten} Rechnung${ohneKosten === 1 ? "" : "en"} eingegangen, ohne Kfz-Kosten` : neu ? `${neu} neue${neu === 1 ? "r Eingang" : " Eingänge"} an ihrem Fahrzeug` : "Jedes geplante Fahrzeug hat seine Papiere im Postfach",
    ruhig: !zeilenRoh.length,
    ruhigText: "Jedes geplante Fahrzeug hat Fahrzeugschein und Versicherung im Postfach",
    ruhigSub: "Keine neue Rechnung ohne Kfz-Kosten.",
    sub: "Die Eingänge des Postfachs, Fahrzeug für Fahrzeug: Pflichtpapiere der Fahrzeuge, die laut Plan in den nächsten 8 Wochen fahren, und eingegangene Rechnungen gegen die erfassten Kfz-Kosten.",
    zahlen: [
      { n: fehlt, text: "Papier fehlt", ton: fehlt ? "rot" : "ok" },
      { n: ohneKosten, text: "Rechnung ohne Kosten", ton: ohneKosten ? "orange" : "ok" },
      { n: neu, text: "neu (7 Tage)", ton: "info" },
    ],
    zeilen: sortiert(zeilenRoh),
    listeLabel: "Eingänge je Fahrzeug",
  };
}
