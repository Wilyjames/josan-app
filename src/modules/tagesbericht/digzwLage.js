// Z1 · HOTFIX 4 (13.12.2026) — les Lagen (fonctions PURES) de chaque onglet du « Digitaler Zwilling » (clé zwilling:digzw_premium_1213).
// Rendues par components/DigZwLage.jsx avec le langage commun zwillingRegler/premium/Lage.jsx. Banc : __tests__/hotfix-digzw-1213.test.jsx.
// Ce qui n'est pas lu est « nicht gemessen » (wert null), jamais 0.
import { tonVon } from "../zwillingRegler/premium/ton.js"; export const HEUTE_UNTERWEGS = Object.freeze([]);   /* keinFalschesGruen, 24.12.2026 : die Liste des Tages ist noch nicht da */ import { hfTexteAn } from "../../lib/hotfixTexte1214.js"; import { cockpitZiel } from "../zwillingRegler/premium/kachelKnopf1214.jsx"; import { teamStunden, offenText } from "../../lib/hotfixZahlen1215.js"; import { uebersichtOffenText } from "../../lib/hotfixRest1215.js"; import { kalenderStunden, quoteLabel, czWert } from "../../lib/hotfixChiffresZwilling1215.js"; import { chiffres1216An, stundenSumme } from "../../lib/hotfixChiffres1216.js";   /* REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-01 à Z-03 ; AUS : les valeurs d'hier) · Z 15.12 hotfix:zahlen_1215 : « Stunden » sans heure saisie → nicht gemessen (AUS : hier) */

const zahl = (n) => (n === null || n === undefined ? null : Number(n).toLocaleString("de-DE"));
const prozent = (q) => (q === null || q === undefined || Number.isNaN(Number(q)) ? null : `${Math.round(Number(q) * 100)} %`);
const stunden = (h) => (h === null || h === undefined ? null : `${Number(h).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h`);
const wort = (n, eins, viele) => (n === 1 ? eins : viele);
/** Revue d'intégration 13.12 : un total SANS aucun Soll-Tag ni jour saisi (personne n'a de Tagesbericht dans la période)
 *  ne mesure rien — « nicht gemessen », jamais « 0 offene Tage · 0 h · Lückenlos / Alles erfasst ». */
export const gesamtGemessen = (g) => (g && (Number(g.soll) > 0 || Number(g.erfasst) > 0 || Number(g.heuteOffen) > 0) ? g : null);   // FIX-CHIFFRES 16.12 G2 : seul aujourd'hui dû (clé hotfix:chiffres_1216) n'est pas « nichts gemessen » ; AUS : heuteOffen > 0 implique soll > 0 (inchangé)

/** Le geste « aller à » : défile jusqu'à l'élément et lui donne le focus (un bouton, un champ). Rend true s'il existe. */
export function zuAnker(selektor) {
  try {
    const el = typeof document !== "undefined" ? [...document.querySelectorAll(selektor)].find((x) => !x.closest("[data-zw-lage]") && !x.disabled) || null : null;   // jamais la Lage elle-même
    if (!el) return false;
    if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "center", behavior: "smooth" });
    if (typeof el.focus === "function") el.focus({ preventScroll: true });
    return true;
  } catch { return false; }
}

// ---------------------------------------------------------------- ① Übersicht
/** @param {{ heute: Array<{profil_id,name,abgegeben}>, gesehen: Set, gesamt: object|null, periode: string,
 *   ungedeckt: {heute:number,woche:number}|null, fristen: number|null }} d */
export function uebersichtLage(d, gesten = {}) {
  const liste = Array.isArray(d.heute) ? d.heute : [];
  const n = liste.length;
  const ab = liste.filter((x) => x && x.abgegeben).length;
  const fehlen = n - ab;
  const gesehen = d.gesehen instanceof Set ? d.gesehen : new Set();
  const ungelesen = liste.filter((x) => x && x.abgegeben && !gesehen.has(x.profil_id));
  const g = gesamtGemessen(d.gesamt || null);
  const offen = g ? Number(g.offen) || 0 : null;
  const ung = d.ungedeckt || null;
  const ueb = g && chiffres1216An() && Number.isInteger(g.heuteOffen) ? Math.max(0, (offen || 0) - g.heuteOffen) : (offen || 0); const ton = ung && ung.heute > 0 ? "rot" : (fehlen > 0 || ueb > 0) ? "orange" : (n || g) ? "ok" : "grau";   /* FIX-CHIFFRES 16.12 G2 : la couleur sur les jours clos, comme le Kalender ; AUS : ueb = offen */
  const titel = ung && ung.heute > 0 ? `${ung.heute} ${wort(ung.heute, "Funktion ist", "Funktionen sind")} heute ungedeckt`
    : !n ? (d.fehlerHeute ? "Berichte von heute: nicht gelesen" : "Heute ist noch kein Bericht fällig")
    : fehlen > 0 ? `${ab} von ${n} Berichten von heute sind da`
    : `Alle ${n} Berichte von heute sind da`;
  const statusText = ton === "rot" ? "Handeln: Vertretung fehlt" : ton === "orange" ? (offen ? uebersichtOffenText(g, offen, `${offen} ${wort(offen, "Tag", "Tage")} offen im Zeitraum`) : `${fehlen} heute noch offen`)   /* REPRISE 15.12 hotfix:rest_1215 (R26/R53) : les jours déjà dus séparés d'aujourd'hui (AUS : le texte d'hier) */
    : ton === "ok" ? "Alles erfasst" : "Noch nichts gemessen";
  const haupt = ung && ung.heute > 0 && gesten.vertretung ? { label: "Vertretung regeln", onClick: gesten.vertretung, anker: "digzw.haupt" }
    : ungelesen.length && gesten.lesen ? { label: `Nächsten Bericht lesen · ${ungelesen[0].name}`, onClick: () => gesten.lesen(ungelesen[0].profil_id), anker: "digzw.haupt" }
    : offen && gesten.stand ? { label: "Offene Berichte ansehen", onClick: gesten.stand, anker: "digzw.haupt" }
    : gesten.kalender ? { label: "Kalender öffnen", onClick: gesten.kalender, anker: "digzw.haupt" } : null;
  return {
    anker: "digzw.lage.uebersicht", ueber: `Übersicht · ${d.periode || ""}`.replace(/ · $/, ""), titel: d.heute === HEUTE_UNTERWEGS && !(ung && ung.heute > 0) ? "Berichte von heute werden gelesen" : titel,   // keinFalschesGruen, 24.12.2026
    satz: [ungelesen.length ? czWert(`${ungelesen.length} ${wort(ungelesen.length, "Bericht von heute ist", "Berichte von heute sind")} noch ungelesen.`, `${ungelesen.length} ${wort(ungelesen.length, "Bericht von heute ist", "Berichte von heute sind")} in dieser Sitzung noch nicht geöffnet.`) : n && !fehlen ? czWert("Alle Berichte von heute sind gelesen.", "Alle Berichte von heute sind in dieser Sitzung geöffnet.") : "",
      d.fristen ? `${d.fristen} ${wort(d.fristen, "Frist", "Fristen")} diese Woche.` : ""].filter(Boolean).join(" ") || null,
    status: { ton, text: statusText },
    zahlen: [
      { key: "heute", label: "heute abgegeben", wert: n ? `${ab} / ${n}` : null, ton: n ? (fehlen ? "orange" : "ok") : null },
      { key: "quote", label: quoteLabel(g), wert: g ? prozent(g.quote) : null, ton: g && g.quote !== null && g.quote !== undefined ? (g.quote >= 0.95 ? "ok" : g.quote >= 0.8 ? "orange" : "rot") : null },
      { key: "offen", label: "offene Tage", wert: zahl(offen), ton: tonVon(offen) },
      { key: "ungedeckt", label: "heute ungedeckt", wert: ung ? zahl(ung.heute) : null, ton: ung ? tonVon(ung.heute, { schwer: true }) : null },
    ],
    haupt,
  };
}

// ---------------------------------------------------------------- ② Kalender
export function kalenderLage({ gesamt = null, personen = 0, periode = "", fehler = null, laedt = false /* keinFalschesGruen, 24.12.2026 */ }, gesten = {}) { if (fehler) return { fehler };   /* fix:kein_falsches_gruen_1219 : lecture tombée ≠ « noch keine Berichte » (fehler n'arrive que sous la clé) */
  const g = gesamtGemessen(gesamt);
  const offen = g ? Number(g.offen) || 0 : null;
  const ue = g && chiffres1216An() && Number.isInteger(g.heuteOffen) ? Math.max(0, offen - g.heuteOffen) : offen; const ton = !g ? "grau" : ue ? (g.quote !== null && g.quote < 0.8 ? "rot" : "orange") : "ok";   /* FIX-CHIFFRES 16.12 G2 (hotfix:chiffres_1216) : la couleur sur les jours clos, « heute offen » à part ; AUS : ue = offen */
  return {
    anker: "digzw.lage.kalender", ueber: `Kalender · ${periode}`,
    titel: !g && laedt ? "Berichte werden gelesen" /* keinFalschesGruen */ : !g ? "Noch keine Berichte im Zeitraum" : g.quote === null || g.quote === undefined ? `${zahl(g.erfasst)} Tage erfasst` : `${prozent(g.quote)} der Soll-Tage erfasst`,
    satz: g ? `${zahl(g.erfasst)} von ${zahl(g.soll)} Soll-Tagen bis heute · ${personen} ${wort(personen, "Person", "Personen")}` : null,
    status: { ton, text: ton === "ok" ? "Lückenlos" : ton === "grau" ? "Noch nichts gemessen" : offenText(g, offen, `${offen} ${wort(offen, "Lücke", "Lücken")}`) },
    zahlen: [
      { key: "erfasst", label: "erfasste Tage", wert: g ? zahl(g.erfasst) : null, ton: g ? "info" : null },
      { key: "offen", label: "offene Tage", wert: zahl(offen), ton: tonVon(offen) },
      { key: "ohneZeit", label: "ohne Zeit", wert: g ? zahl(g.ohneZeit) : null, ton: g ? tonVon(g.ohneZeit) : null },
      { key: "stunden", label: "Stunden", wert: g ? (chiffres1216An() ? stundenSumme({ summe: g.stunden, mit: g.tageMitZeit, ohne: g.ohneZeit }).wert != null ? stundenSumme({ summe: g.stunden, mit: g.tageMitZeit, ohne: g.ohneZeit }).text : null : kalenderStunden(g, () => teamStunden(g, stunden))) : null },   /* FIX-CHIFFRES 16.12 G3 : une seule fonction avec le Team-Cockpit ; AUS : comme hier */
    ],
    haupt: offen && gesten.stand ? { label: "Offene Berichte ansehen", onClick: gesten.stand, anker: "digzw.haupt" }
      : gesten.heute ? { label: "Zu heute", onClick: gesten.heute, anker: "digzw.haupt" } : null,
  };
}

// ---------------------------------------------------------------- ③ Berichte
export function berichteLage({ heute = [], gesehen = new Set(), personen = 0, fehler = null }, gesten = {}) { if (fehler) return { fehler };   /* fix:kein_falsches_gruen_1219 : lecture du jour tombée ≠ « kein Bericht fällig » */
  const n = heute.length;
  const ab = heute.filter((x) => x && x.abgegeben);
  const ungelesen = ab.filter((x) => !gesehen.has(x.profil_id));
  const ton = !n ? "grau" : ungelesen.length ? "orange" : ab.length === n ? "ok" : "orange";
  return {
    anker: "digzw.lage.berichte", ueber: "Berichte · heute",
    titel: heute === HEUTE_UNTERWEGS ? "Berichte von heute werden gelesen" : /* keinFalschesGruen, 24.12.2026 */ !n ? "Heute ist noch kein Bericht fällig" : ungelesen.length ? `${ungelesen.length} ${wort(ungelesen.length, "Bericht wartet", "Berichte warten")} auf dich` : czWert("Alle Berichte von heute gelesen", "Alle Berichte von heute in dieser Sitzung geöffnet"),
    satz: "Links eine Person wählen, oder der Reihe nach lesen. Schreiben kann nur die Person selbst.",
    status: { ton, text: ton === "ok" ? czWert("Alles gelesen", "Alles geöffnet") : ton === "grau" ? "Noch nichts da" : `${n - ab.length} noch nicht abgegeben`.replace(/^0 noch nicht abgegeben$/, czWert("Ungelesen", "Noch nicht geöffnet")) },
    zahlen: [
      { key: "ab", label: "heute abgegeben", wert: n ? `${ab.length} / ${n}` : null, ton: n ? (ab.length === n ? "ok" : "orange") : null },
      { key: "ungelesen", label: czWert("ungelesen", "in dieser Sitzung nicht geöffnet"), wert: n ? zahl(ungelesen.length) : null, ton: n ? tonVon(ungelesen.length) : null },
      { key: "personen", label: "Personen", wert: zahl(personen) },
    ],
    haupt: ungelesen.length && gesten.lesen ? { label: `Lesen · ${ungelesen[0].name}`, onClick: () => gesten.lesen(ungelesen[0].profil_id), anker: "digzw.haupt" } : null,
  };
}

// ---------------------------------------------------------------- ④ Offene Berichte
/** `lage` = { verzug:[{name, offen:[], heute_erinnert}], aktuell:[], zeitraum } (onLage d'ErfassungsStand) ou null. */
export function standLage(lage) {
  if (!lage) return null;
  if (lage.fehler) return { fehler: lage.fehler };
  const v = lage.verzug || [], a = lage.aktuell || [];
  const tage = v.reduce((s, z) => s + (z.offen || []).length, 0);
  const erinnerbar = v.filter((z) => !z.heute_erinnert).length;
  // Revue d'intégration 13.12 : personne n'est zugeordnet dans la période — rien n'est mesuré, pas « Alle auf dem Laufenden · 0 ».
  if (!lage.laedt && !v.length && !a.length) {
    return { anker: "digzw.lage.stand", ueber: `Offene Berichte · ${lage.zeitraum || ""}`.replace(/ · $/, ""), titel: "Im Zeitraum ist niemand zugeordnet", satz: null,
      status: { ton: "grau", text: "Noch nichts gemessen" },
      zahlen: [{ key: "verzug", label: "nicht auf dem Laufenden", wert: null }, { key: "tage", label: "offene Tage", wert: null },
        { key: "aktuell", label: "auf dem Laufenden", wert: null }, { key: "erinnerbar", label: "heute noch erinnerbar", wert: null }],
      haupt: null };
  }
  const ton = lage.laedt ? "grau" : v.length ? (tage >= 5 ? "rot" : "orange") : "ok";
  return {
    anker: "digzw.lage.stand", ueber: `Offene Berichte · ${lage.zeitraum || ""}`.replace(/ · $/, ""),
    titel: lage.laedt ? "Stand wird geladen" : v.length ? `${v.length} ${wort(v.length, "Person ist", "Personen sind")} nicht auf dem Laufenden` : "Alle sind auf dem Laufenden",
    satz: v.length ? `${tage} ${wort(tage, "Tag fehlt", "Tage fehlen")} insgesamt. „Erinnern“ zeigt die Nachricht vor dem Senden.` : null,
    status: { ton, text: ton === "ok" ? "Keine Lücke" : ton === "grau" ? "Noch nichts gemessen" : `${tage} ${wort(tage, "Tag", "Tage")} offen` },
    zahlen: lage.laedt ? [] : [
      { key: "verzug", label: "nicht auf dem Laufenden", wert: zahl(v.length), ton: tonVon(v.length) },
      { key: "tage", label: "offene Tage", wert: zahl(tage), ton: tonVon(tage, { schwer: tage >= 5 }) },
      { key: "aktuell", label: "auf dem Laufenden", wert: zahl(a.length), ton: a.length ? "ok" : null },
      { key: "erinnerbar", label: "heute noch erinnerbar", wert: zahl(erinnerbar), ton: erinnerbar ? "info" : null },
    ],
    haupt: erinnerbar ? { label: `${v.find((z) => !z.heute_erinnert).name} erinnern`, anker: "digzw.haupt",
      onClick: () => zuAnker('[data-anker="tagesbericht.stand"] button[data-aktion="erinnern"]:not(:disabled)') } : null,
  };
}

// ---------------------------------------------------------------- ⑤ Aufträge
/** `lage` = { liste:[{zustand}], fehler, laedt } (onLage d'AuftraegeLeitung). */
export function auftraegeLage(lage) {
  if (!lage) return null;
  if (lage.fehler) return { fehler: lage.fehler };
  const l = lage.liste || [];
  const z = (k) => l.filter((a) => a && a.zustand === k).length;
  const ueber = z("ueberfaellig"), ohne = z("ohne_quittung"), offen = z("offen"), ok = z("uebernommen");
  const ton = lage.laedt ? "grau" : ueber ? "rot" : (ohne || offen) ? "orange" : l.length ? "ok" : "grau";
  return {
    anker: "digzw.lage.auftraege", ueber: "Aufträge · letzte 60 Tage",
    titel: lage.laedt ? "Aufträge werden geladen" : !l.length ? "Noch kein Auftrag an eine Funktion" : ueber ? `${ueber} ${wort(ueber, "Auftrag ist", "Aufträge sind")} überfällig` : (offen + ohne) ? `${offen + ohne} ${wort(offen + ohne, "Auftrag läuft", "Aufträge laufen")}` : "Alle Aufträge übernommen",
    satz: "Ein Auftrag geht an die Funktion: die Person des Tages erhält ihn (Inhaber, sonst Vertretung).",
    status: { ton, text: ton === "rot" ? "Frist verpasst" : ton === "orange" ? "In Arbeit" : ton === "ok" ? "Alles übernommen" : "Noch nichts da" },
    zahlen: lage.laedt || !l.length ? [] : [
      { key: "ueberfaellig", label: "überfällig", wert: zahl(ueber), ton: tonVon(ueber, { schwer: true }) },
      { key: "offen", label: "offen", wert: zahl(offen), ton: offen ? "info" : null },
      { key: "ohne", label: "ohne Quittung", wert: zahl(ohne), ton: tonVon(ohne) },
      { key: "uebernommen", label: "übernommen", wert: zahl(ok), ton: ok ? "ok" : null },
    ],
    haupt: { label: "Neuen Auftrag schreiben", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="auftraege"] input[type="text"], [data-digzw="premium"][data-panel="auftraege"] input:not([type])') },
  };
}

// ---------------------------------------------------------------- ⑥ Vertretung
/** `lage` = { daten (planProjizieren), heute, zeitraum, fehler, laedt } (onLage du Vertretungsplan). */
export function vertretungLage(lage) {
  if (!lage) return null;
  if (lage.fehler) return { fehler: lage.fehler };
  const d = lage.daten;
  if (!d || lage.laedt) return { anker: "digzw.lage.vertretung", ueber: "Vertretung", titel: "Vertretungsplan wird geladen", status: { ton: "grau", text: "Noch nichts gemessen" }, zahlen: [] };
  const h = Array.isArray(d.hinweise) ? d.hinweise : [];
  const ung = h.filter((x) => x.art === "ungedeckt").length;
  const ohneEnde = h.filter((x) => x.art === "ohne_ende").length;
  const vertreten = (d.funktionen || []).reduce((n, f) => n + (d.tage || []).filter((t) => t >= lage.heute && f.zellen && f.zellen[t] && f.zellen[t].art === "vertreten").length, 0);
  // Revue d'intégration 13.12 : aucune Funktion au plan — rien n'est couvert ni découvert, pas « Jede Funktion ist gedeckt · 0 ».
  if (!(d.funktionen || []).length) {
    return { anker: "digzw.lage.vertretung", ueber: `Vertretung · ${lage.zeitraum || ""}`.replace(/ · $/, ""), titel: "Keine Funktion im Plan",
      satz: "Sobald eine Funktion im Plan steht, zählt hier ab heute: ungedeckte Tage, Tage in Vertretung, Abwesenheiten ohne Ende.",
      status: { ton: "grau", text: "Noch nichts gemessen" },
      zahlen: [{ key: "ungedeckt", label: "ungedeckt", wert: null }, { key: "vertreten", label: "in Vertretung", wert: null }, { key: "ohneEnde", label: "ohne Ende", wert: null }],
      haupt: null };
  }
  const ton = ung ? "rot" : ohneEnde ? "orange" : "ok";
  return {
    anker: "digzw.lage.vertretung", ueber: `Vertretung · ${lage.zeitraum || ""}`.replace(/ · $/, ""),
    titel: ung ? `${ung} ${wort(ung, "Tag ist", "Tage sind")} ungedeckt` : `Jede Funktion ist gedeckt`,
    satz: `${(d.funktionen || []).length} ${wort((d.funktionen || []).length, "Funktion", "Funktionen")} im Plan. Gezählt wird ab heute: ungedeckte Tage, Tage in Vertretung, Abwesenheiten ohne Ende.`,
    status: { ton, text: ung ? "Handeln: niemand vertritt" : ohneEnde ? "Abwesenheit ohne Ende" : "Gedeckt" },
    zahlen: [
      { key: "ungedeckt", label: "ungedeckt", wert: zahl(ung), ton: tonVon(ung, { schwer: true }) },
      { key: "vertreten", label: "in Vertretung", wert: zahl(vertreten), ton: vertreten ? "info" : null },
      { key: "ohneEnde", label: "ohne Ende", wert: zahl(ohneEnde), ton: tonVon(ohneEnde) },
    ],
    haupt: { label: "Vertretung eintragen", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="vertretung"] .tb-vertr-form button, [data-digzw="premium"][data-panel="vertretung"] [role="combobox"], [data-digzw="premium"][data-panel="vertretung"] button[aria-haspopup]') },
  };
}

// ---------------------------------------------------------------- ⑦ Ziele
/** `lage` = { quartal, funktionsziele:[{funktion_id,status}], funktionen:[{id}], entwicklung:[], fehler, laedt }. */
export function zieleLage(lage) {
  if (!lage) return null;
  if (lage.fehler) return { fehler: lage.fehler };
  const fz = lage.funktionsziele || [], fn = lage.funktionen || [], ez = lage.entwicklung || [];
  const mitZiel = new Set(fz.map((z) => z.funktion_id));
  const ohne = lage.funktionen === null ? null : fn.filter((f) => !mitZiel.has(f.id)).length;   // null : Funktionen non lues (fix:kein_falsches_gruen_1219 seulement)
  const ton = lage.laedt ? "grau" : !fz.length ? "orange" : ohne === null ? "grau" : ohne ? "orange" : "ok";
  return {
    anker: "digzw.lage.ziele", ueber: `Ziele · ${lage.quartal || ""}`.replace(/ · $/, ""),
    titel: lage.laedt ? "Ziele werden geladen" : !fz.length ? "Noch kein Funktionsziel in diesem Quartal" : ohne === null ? "Funktionen nicht gelesen" : ohne ? `${ohne} ${wort(ohne, "Funktion hat", "Funktionen haben")} noch kein Ziel` : "Jede Funktion hat ein Ziel",
    satz: "Ziele steuern die Arbeit, sie bewerten keine Person.",
    status: { ton, text: ton === "ok" ? "Vollständig" : ton === "grau" ? "Noch nichts gemessen" : "Ziel fehlt" },
    zahlen: lage.laedt ? [] : [
      { key: "fz", label: "Funktionsziele", wert: zahl(fz.length), ton: fz.length ? "info" : null },
      { key: "ohne", label: "Funktionen ohne Ziel", wert: fn.length ? zahl(ohne) : null, ton: fn.length ? tonVon(ohne) : null },
      { key: "ez", label: "Entwicklungsziele", wert: zahl(ez.length) },
    ],
    haupt: lage.laedt || (fz.length && !ohne) ? null : { label: "Funktionsziel anlegen", anker: "digzw.haupt", onClick: () => zuAnker('.tb-zt-neu button') },
  };
}

// ---------------------------------------------------------------- ⑧ Lernen
/** Les propositions par Funktion, la plus chargée d'abord : [{ funktion_id, funktion, n }]. */
export function jeFunktion(vorschlaege) {
  const m = new Map();
  for (const v of Array.isArray(vorschlaege) ? vorschlaege : []) {
    if (!v) continue;
    const g = m.get(v.funktion_id) || { funktion_id: v.funktion_id, funktion: v.funktion, n: 0 };
    g.n += 1; m.set(v.funktion_id, g);
  }
  return [...m.values()].sort((a, b) => b.n - a.n || String(a.funktion).localeCompare(String(b.funktion), "de"));
}
export function lernenLage(lage) {
  if (!lage) return null;
  if (lage.fehler) return { fehler: lage.fehler };
  const n = (lage.vorschlaege || []).length;
  const ton = lage.laedt ? "grau" : n ? "info" : "ok";
  return {
    anker: "digzw.lage.lernen", ueber: "Lernen · letzte 4 Wochen",
    titel: lage.laedt ? "Berichte werden gelesen" : n ? `${n} ${wort(n, "Vorschlag wartet", "Vorschläge warten")} auf deine Entscheidung` : "Nichts wiederholt sich gerade",
    satz: "Texte, die in den Berichten einer Funktion an 3 Tagen in 4 Wochen wiederkehren, werden zur festen Aufgabe vorgeschlagen.",
    status: { ton: ton === "info" ? "orange" : ton, text: n ? (lage.darf ? "Entscheidung offen" : "Nur die Geschäftsführung entscheidet") : ton === "grau" ? "Noch nichts gemessen" : "Kein Vorschlag" },
    zahlen: lage.laedt || !n ? [] : jeFunktion(lage.vorschlaege).slice(0, 4).map((g) => ({ key: g.funktion_id, label: g.funktion || "Funktion", wert: zahl(g.n), ton: "orange" })),
    haupt: n ? { label: "Ersten Vorschlag prüfen", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="vorschlaege"] button') } : null,
  };
}

// ---------------------------------------------------------------- ⑨ Einstellungen (Stamm)
export function stammLage(stamm, heute) {
  if (!stamm) return null;
  if (stamm.fehler) return { fehler: stamm.fehler };
  const gilt = (z) => !z.archiviert && (!z.gueltig_ab || z.gueltig_ab <= heute) && (!z.gueltig_bis || z.gueltig_bis >= heute);
  const fn = (stamm.funktionen || []).filter((f) => f && !f.archiviert);
  const zu = (stamm.zuordnungen || []).filter((z) => z && gilt(z));
  const auf = (stamm.themen || stamm.aufgaben || []).filter((a) => a && !a.archiviert);
  const ohne = fn.filter((f) => !zu.some((z) => z.funktion_id === f.id && z.art !== "vertretung")).length;
  const personen = new Set(zu.map((z) => z.profil_id)).size;
  return {
    anker: "digzw.lage.stamm", ueber: "Einstellungen",
    titel: !fn.length ? "Noch keine Funktion angelegt" : ohne ? `${ohne} ${wort(ohne, "Funktion hat", "Funktionen haben")} heute keinen Inhaber` : `${fn.length} ${wort(fn.length, "Funktion", "Funktionen")}, alle besetzt`,
    satz: "Nichts wird gelöscht: Änderungen gelten ab einem Datum, die Vergangenheit bleibt.",
    status: { ton: !fn.length ? "orange" : ohne ? "orange" : "ok", text: !fn.length ? "Leer" : ohne ? "Inhaber fehlt" : "Besetzt" },
    zahlen: [
      { key: "fn", label: "Funktionen", wert: zahl(fn.length), ton: fn.length ? "info" : null },
      { key: "auf", label: "Aufgaben", wert: zahl(auf.length) },
      { key: "personen", label: "Personen zugeordnet", wert: zahl(personen) },
      { key: "ohne", label: "ohne Inhaber heute", wert: fn.length ? zahl(ohne) : null, ton: fn.length ? tonVon(ohne) : null },
    ],
    haupt: { label: "Neue Funktion anlegen", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="stamm"] input[type="text"], [data-digzw="premium"][data-panel="stamm"] input:not([type])') },
  };
}

// ---------------------------------------------------------------- ⑩ Abläufe
/** `lage` = { modelle:[{archiviert}]|null, laufend:[], fehler, demo } (onLage d'AblaufVerwaltung). */
export function ablaufLage(lage) {
  if (!lage) return null;
  if (lage.demo) return { anker: "digzw.lage.ablauf", ueber: "Abläufe", titel: "Abläufe sind in der Demo nicht verfügbar", satz: "Vorlagen und laufende Abläufe erscheinen hier mit echten Daten.", status: { ton: "grau", text: "Nicht gemessen" }, zahlen: [] };
  if (lage.fehler) return { fehler: lage.fehler };
  const nz = lage.netz || null;
  if (nz) {   // le Netz-Cockpit est monté : ses chiffres SONT la Lage (décisions, problèmes), le reste vient après
    const w = Number(nz.warten) || 0, pr = Number(nz.probleme) || 0, er = Number(nz.erledigt) || 0;
    const lf = Array.isArray(lage.laufend) ? lage.laufend.length : null; const unklar = nz.unklar && !w && !pr;   // keinFalschesGruen, 24.12.2026 : unterwegs oder gefallen ist nicht « Ruhig »
    return {
      anker: "digzw.lage.ablauf", ueber: "Abläufe · Netz",
      titel: w ? `${w} ${wort(w, "Entscheidung wartet", "Entscheidungen warten")} auf dich` : pr ? `${pr} ${wort(pr, "Ablauf hängt", "Abläufe hängen")}` : unklar ? (nz.unklar === "laedt" ? "Abläufe werden geladen" : "Abläufe: nicht alles gelesen") /* keinFalschesGruen */ : "Das Netz arbeitet automatisch",
      satz: pr && w ? `${pr} ${wort(pr, "Ablauf hängt", "Abläufe hängen")} — ein Klick zeigt, was zu tun ist.` : "Ketten von Funktionen: jede Stufe geht an die Person, die die Funktion heute trägt.",
      status: { ton: pr ? "rot" : w ? "orange" : unklar /* keinFalschesGruen */ ? "grau" : "ok", text: pr ? `${pr} ${wort(pr, "Problem", "Probleme")}` : w ? "Entscheidung offen" : unklar ? "Noch nichts gemessen" : "Ruhig" },
      zahlen: [
        { key: "warten", label: "wartet auf dich", wert: unklar /* keinFalschesGruen */ ? null : zahl(w), ton: w ? "orange" : unklar ? null : "ok", ...(hfTexteAn() ? { ziel: cockpitZiel("warten", w, '[data-digzw="premium"][data-panel="ablauf"]') } : {}) },
        { key: "probleme", label: "Probleme", wert: unklar /* keinFalschesGruen */ ? null : zahl(pr), ton: unklar ? null : tonVon(pr, { schwer: true }), ...(hfTexteAn() ? { ziel: cockpitZiel("probleme", pr, '[data-digzw="premium"][data-panel="ablauf"]') } : {}) },
        { key: "erledigt", label: "heute erledigt", wert: unklar && !er /* keinFalschesGruen */ ? null : zahl(er), ton: er ? "ok" : null, ...(hfTexteAn() ? { ziel: cockpitZiel("erledigt", er, '[data-digzw="premium"][data-panel="ablauf"]') } : {}) },
        { key: "laufend", label: "laufende Abläufe", wert: zahl(lf), ton: lf ? "info" : null, ...(hfTexteAn() ? { ziel: cockpitZiel("laufend", lf, '[data-digzw="premium"][data-panel="ablauf"]') } : {}) },
      ],
      haupt: w ? { label: "Zu den Entscheidungen", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="ablauf"] [data-cockpit-karte="warten"] button.tb-knopf-prim') }
        : { label: "Neuer Ablauf", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="ablauf"] button') },
    };
  }
  const m = Array.isArray(lage.modelle) ? lage.modelle.filter((x) => x && !x.archiviert) : null;
  const l = Array.isArray(lage.laufend) ? lage.laufend : [];
  const ton = m === null ? "grau" : l.length ? "info" : m.length ? "ok" : "orange";
  return {
    anker: "digzw.lage.ablauf", ueber: "Abläufe",
    titel: m === null ? "Abläufe werden geladen" : l.length ? `${l.length} ${wort(l.length, "Ablauf läuft", "Abläufe laufen")}` : m.length ? "Kein Ablauf läuft gerade" : "Noch keine Ablaufvorlage",
    satz: "Ketten von Funktionen: jede Stufe geht an die Person, die die Funktion heute trägt.",
    status: { ton: ton === "info" ? "ok" : ton, text: ton === "info" ? "In Bewegung" : ton === "ok" ? "Ruhig" : ton === "grau" ? "Noch nichts gemessen" : "Leer" },
    zahlen: m === null ? [] : [
      { key: "vorlagen", label: "Vorlagen", wert: zahl(m.length), ton: m.length ? "info" : null },
      { key: "laufend", label: "laufende Abläufe", wert: zahl(l.length), ton: l.length ? "info" : null },
    ],
    haupt: { label: "Neuer Ablauf", anker: "digzw.haupt", onClick: () => zuAnker('[data-digzw="premium"][data-panel="ablauf"] button') },
  };
}

