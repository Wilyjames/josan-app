// ============================================================
//  04.11.2026 · LN-ABGLEICH — VORHER / NACHHER, JE PERSON UND MONAT.
//
//  Inhaber (Koordination 18:15) : « On corrige partout staging et prod » — September und Oktober
//  2026 werden nach den Regeln der Lohnnachweise neu gerechnet. Bevor das geschieht, will der
//  Inhaber sehen, was sich ändert. Diese Funktion ist REIN : sie liest eine Sicherung der App
//  (`lib/backup.js#sammleBackup`, Feld `keys`) und rechnet jeden Monat ZWEIMAL — mit dem
//  Abgleich (« neu ») und mit `lnAbgleichAb: "aus"` (« alt », die Rechnung von vorher) — durch
//  DIESELBEN Türen wie der Schirm (berechneLohnMonat, azkAuszahlungJeMa, bueroLohnMonat).
//  Sie schreibt nichts, nirgends. Ein geschlossener Monat wird hier nur GEZEIGT ; korrigiert wird
//  er in der App (Monatsabschluss öffnen, mit Grund — im Verlauf —, prüfen, neu schließen).
//
//  « BEREITS AUSGEZAHLT » UND AUSGLEICH (Entscheid « B », lohnAusgleich.js) : ein Monat, der eine
//  Abschluss-Photo hat (state:monatsabschluss) — oder den `bezahltAlt` als « nach der alten Regel
//  ausgezahlt » nennt (dann ist « bereits ausgezahlt » die Rechnung « alt ») —, wird so gezeigt, als
//  würde er wieder geöffnet : seine Zeile trägt `bereitsAusgezahlt` und `ausgleichFolgemonat`
//  (neu − bereits ausgezahlt), der Folgemonat `ausgleichAusVormonat` — und sein `bruttoNeu`
//  ENTHÄLT ihn (wie der Schirm, Lohnarten 1012/1013). Brutto neu nie < 0 (azkFolgemonat.js ③).
//
//  Aufruf : scripts/ln-abgleich-vergleich.mjs (Mode d'emploi dort).
// ============================================================
import { normSd } from "../../lib/lohn.js";
import { unpackWeek } from "../../lib/woche.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "./lohnMonatQuelle.js"; import { statusMapMitIst, statusMapMitAbrechnung } from "./istGilt.js"; import { statusMapOhneAbwesende } from "./abwesendSofort1224.js";
import { berechneLohnMonat, statusMapAlle, zaehltMit } from "./logic.js";
import { kategorienAusDaten } from "./nachweis.js";
import { azkAuszahlungJeMa } from "./azkAuszahlungMonat.js";
import { bueroLohnMonat, bueroKategorienJeMa } from "./buero.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";
import { lohnFicheSchluessel, lohnZeileSchluessel } from "./lohnGruppeMaId.js";   // lohn:gruppe_maid_1122 (T3) : AUS = namensSchluessel, à l'octet
import { sdOhneAbgleich, bereitsAusgezahltAltMonate } from "../../lib/lnAbgleich.js";
import { lohnAusgleich, altRegelAbschluss } from "./lohnAusgleich.js";
import { bueroAusgleich, bueroMitAusgleich } from "./bueroAusgleich.js";   // 05.11.2026 : der Büro-Ausgleich (1014)

const monatDavor = (m) => { const t = /^(\d{4})-(\d{2})$/.exec(String(m || "")); if (!t) return ""; return +t[2] === 1 ? `${+t[1] - 1}-12` : `${t[1]}-${String(+t[2] - 1).padStart(2, "0")}`; };

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Die Stammdaten der Rechnung « alt » : lebt in lib/lnAbgleich.js (auch « bereits ausgezahlt (alte Regel) » liest sie). */
export { sdOhneAbgleich };

function rechne(keys, sdRoh, monate, heute, standFuer = null, bueroBezahlt = null) {
  const sd = normSd(sdRoh);   // setzt auch die Pausenregel und ihren Stichtag (global) — vor dem Entpacken der Wochen
  const weeks = (keys["plan:index"] || []).map((t) => keys["plan:week:" + t]).filter(Boolean).map((w) => (w.blocks && w.blocks[0] && w.blocks[0].days ? w : unpackWeek(w)));
  const data = { weeks, stammdaten: sd };
  const einsaetze = lohnEinsaetzeAus(data).map((e) => ({ ...e }));
  const konfig = lohnMonatKonfig(keys["state:lohnkonfig"] || {}, heute);
  const statusMap = konfig.nurBestaetigt ? statusMapMitAbrechnung(statusMapMitIst(statusMapOhneAbwesende(statusMapAlle(data, keys["state:conf"] || {}, keys["state:conf2"] || {}), data, { antraege: keys["state:antraege"], freigaben: (keys["state:verwaltung"] || {}).urlaubFreigaben, abschluesse: keys["state:monatsabschluss"] || {}, durchfuehrung: keys["state:durchfuehrung"] || {}, ist: keys["state:ist"] }), keys["state:ist"] || {}), keys["state:zeitbefunde"] || {}, data) : null;   // 17.11 : unter lohn:ist_gilt_bestaetigt_1117
  const ist = keys["state:ist"] || {};
  const antraege = keys["state:antraege"] || [];
  const vw = keys["state:verwaltung"] || {};
  const schulungen = (vw && vw.schulungen) || [];
  const feiertage = (sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  // 04.11.2026 · AZK-AUFBAU > GEARBEITET (Befund Koordination, prod Okt. 2026 : 151 h Aufbau bei 136 h, 35,25 h bei
  // 24,5 h). Diese Tafel läuft OHNE die Bestätigungs-Tür der App (lib/woche.js#setBestaetigungsTor, in der App gesetzt :
  // eine unbestätigte Schicht trägt dort `wirk.zaehlt = false`). Der Lohn (berechneLohnMonat) prüft « nur bestätigt »
  // selbst über `statusMap` ; das AZK (azkAuszahlungJeMa → nachweisMonat) und die Kategorien lasen die ROHEN Einsätze :
  // das Ist zählte jede geplante, unbestätigte Schicht, und der « Aufbau » wurde vom Brutto der bezahlten Stunden
  // einbehalten. Das AZK sieht hier dieselben Schichten wie der Lohn (`zaehltMit`, dieselbe Frage, dieselbe Konfig).
  const gezaehlt = einsaetze.filter((e) => zaehltMit(e, konfig, statusMap));
  const merk = keys["state:nachweis"] || {};
  const azkKorrekturen = keys["state:azkkorrektur"] || [];
  const azkEinstellungen = keys["state:azkeinstellungen"] || [];
  const buero = keys["state:buero"] || [];
  const bkonfig = keys["state:buerokonfig"] || {};
  const katCache = new Map();
  const kategorienJeMaFuer = (m) => {
    if (katCache.has(m)) return katCache.get(m);
    const map = new Map();
    for (const ma of baustellenPersonal(sd.mitarbeiter || [])) {
      const k = kategorienAusDaten({ monat: m, ma, antraege, schulungen, feiertage, einsaetze: gezaehlt, sd, ist });
      if (k.length) map.set(lohnFicheSchluessel(sd, ma), k);
    }
    katCache.set(m, map); return map;
  };
  const out = {}; const resJe = {}; const ausgleichJe = {};
  for (const monat of [...monate].sort()) {
    const azk = azkAuszahlungJeMa({ monat, sd, einsaetze: gezaehlt, kategorienJeMaFuer, ist, azkEinstellungen, azkKorrekturen, merk, personal: baustellenPersonal(sd.mitarbeiter || []) });
    const vm = monatDavor(monat), stand = standFuer && resJe[vm] ? standFuer(vm) : null;
    const aus = stand ? lohnAusgleich({ monat: vm, abschluss: stand, res: resJe[vm], sd }) : null;   // der Vormonat, als würde er wieder geöffnet
    if (aus) ausgleichJe[vm] = aus;
    const res = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap, kategorienJeMa: kategorienJeMaFuer(monat), azkAuszahlungJeMa: azk, ...(aus ? { ausgleichJeMa: aus.jeMa } : {}) });
    resJe[monat] = res;
    const zeilen = {};
    for (const A of res.rows || []) {
      zeilen["baustelle|" + lohnZeileSchluessel(sd, A)] = { bereich: "baustelle", name: A.name, stunden: R2((A.netMin || 0) / 60),
        grundlohn: R2(A.grund), zuschlaege: R2(A.zuschlagSum), abwesenheiten: R2(A.katBetrag), aufstockung: R2(A.mindest),
        azk: R2(A.azkAuszahlung), brutto: R2(A.brutto), vma: R2(A.vma), ausgleichAusVormonat: R2(A.ausgleich), ausgleichOffen: R2(A.ausgleichOffen) };
    }
    const bk = bueroKategorienJeMa({ sd, monat, eintraege: buero, antraege, schulungen, konfig: bkonfig, einsaetze: gezaehlt, ist });
    const bAus = bueroBezahlt && bueroBezahlt.length ? bueroAusgleich({ monat, bezahltAlt: bueroBezahlt, eintraege: buero, sd, konfig: bkonfig, antraege, schulungen, einsaetze: gezaehlt, ist }) : null;   // derselbe Bauer wie der Büro-Schirm
    const bl = bueroMitAusgleich(bueroLohnMonat(buero, sd, monat, bkonfig, bk), bAus, sd);
    for (const [maId, b] of Object.entries(bl || {})) {
      const ma = (sd.mitarbeiter || []).find((m) => m && m.id === maId);
      zeilen["buero|" + maId] = { bereich: "buero", name: (ma && ma.name) || maId, stunden: R2(b.stunden), grundlohn: R2(b.betrag - ((b.abwesenheit && b.abwesenheit.betrag) || 0) - (+b.ausgleich || 0)),
        zuschlaege: 0, abwesenheiten: R2(b.abwesenheit && b.abwesenheit.betrag), aufstockung: 0, azk: 0, brutto: R2(b.betrag), vma: 0, fix: !!b.fix, ausgleichAusVormonat: R2(b.ausgleich), ausgleichOffen: R2(b.ausgleichOffen) };
    }
    out[monat] = zeilen;
  }
  // 04.11.2026 (Befund prod : Okt. « Brutto alt 62.284,00 € », « bereits ausgezahlt 58.886,24 € ») : JEDE Person des
  // ausgezahlten Monats trägt ihr « bereits ausgezahlt » — vorher nur die mit einem Ausgleich ≠ 0 (`jeMa`) : wer sich
  // nicht bewegte, stand leer und zählte 0 in der Summe. Die Büro-Zeilen siehe lnAbgleichVergleich.
  for (const [vm, aus] of Object.entries(ausgleichJe)) for (const z of aus.alle || aus.jeMa.values()) {
    const k = "baustelle|" + lohnZeileSchluessel(sd, z);
    const ziel = out[vm] && (out[vm][k] || (out[vm][k] = { bereich: "baustelle", name: z.name }));
    if (ziel) Object.assign(ziel, { bereitsAusgezahlt: z.bereitsAusgezahlt, ausgleichFolgemonat: z.ausgleich, azkBereitsAusgezahltStunden: z.azkBereitsAusgezahltStunden });
  }
  return { zeilen: out, res: resJe, ausgleich: ausgleichJe };
}

/** Die Tabelle vorher/nachher. `keys` : `backup.keys` ; `monate` : « YYYY-MM » ; `heute` : der letzte
 *  bezahlbare Tag (Standard : ohne Grenze). Rend `{ zeilen, summe }`, eine Zeile je Person × Monat × Bereich. */
export function lnAbgleichVergleich({ keys = {}, monate = ["2026-09", "2026-10", "2026-11"], heute = null, bezahltAlt = undefined } = {}) {
  const sdRoh = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) };   // comme les écrans de la paie (dokumentation/repository.js#stammdatenNorm) : les Stundenlöhne vivent dans state:lohnsaetze
  const altR = rechne(keys, sdOhneAbgleich(sdRoh), monate, heute);
  // « bereits ausgezahlt » je Monat : die Abschluss-Photo (als wieder geöffnet gezeigt), sonst — für einen Monat aus
  // `bezahltAlt` — die Rechnung « alt » als Photo. Ohne beides : kein Ausgleich (der Monat ist nicht ausgezahlt).
  const abschluesse = keys["state:monatsabschluss"] || {};
  // `bezahltAlt` : wie die App — ohne Angabe die Liste der Stammdaten / LN_BEREITS_AUSGEZAHLT_ALT (lib/lnAbgleich.js) ; « aus » oder [] : keine
  const bezahlt = new Set(bezahltAlt === undefined || bezahltAlt === null ? bereitsAusgezahltAltMonate(sdRoh)
    : String(bezahltAlt).toLowerCase() === "aus" ? [] : (Array.isArray(bezahltAlt) ? bezahltAlt : String(bezahltAlt).split(",")).map((m) => String(m).trim()).filter((m) => m && m !== "aus"));
  const standFuer = (m) => {
    const ab = abschluesse[m];
    if (ab && ab.schnappschuss) return { ...ab, wiedergeoeffnetAm: ab.wiedergeoeffnetAm || "vergleich" };
    if (bezahlt.has(m) && altR.res[m]) return altRegelAbschluss(m, altR.res[m]);   // dieselbe Tür wie die App (lohnAusgleich.js)
    return null;
  };
  const neuR = rechne(keys, sdRoh, monate, heute, standFuer, [...bezahlt]);
  const alt = altR.zeilen, neu = neuR.zeilen;
  normSd(sdRoh);   // der globale Zustand (Pausenregel) wieder auf « neu »
  const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
  const zeilen = [];
  for (const monat of monate) {
    const schluessel = new Set([...Object.keys(alt[monat] || {}), ...Object.keys(neu[monat] || {})]);
    for (const k of [...schluessel].sort()) {
      const a = (alt[monat] || {})[k] || null, n = (neu[monat] || {})[k] || null;
      const z = { monat, bereich: (a || n).bereich, name: (a || n).name };
      for (const f of FELDER) { z[f + "Alt"] = a ? a[f] || 0 : 0; z[f + "Neu"] = n ? n[f] || 0 : 0; }
      z.bereitsAusgezahlt = n && n.bereitsAusgezahlt != null ? n.bereitsAusgezahlt : "";   // leer : der Monat ist (noch) nicht ausgezahlt
      // Büro (Lohn › Büro) : in einem Monat « alt ausgezahlt » ist ausgezahlt, was « alt » sagt (Ausgleich : bueroAusgleich.js, 1014) —
      // vorher leer, und die Summe « bereits ausgezahlt » lag um das Büro-Brutto unter « Brutto alt »
      if (z.bereich === "buero" && bezahlt.has(monat) && !(abschluesse[monat] && abschluesse[monat].schnappschuss)) z.bereitsAusgezahlt = z.bruttoAlt;
      z.ausgleichFolgemonat = n && n.ausgleichFolgemonat != null ? n.ausgleichFolgemonat : 0;
      if (z.bereich === "buero" && bezahlt.has(monat)) z.ausgleichFolgemonat = R2(z.bruttoNeu - z.bruttoAlt);   // 05.11.2026 : der Büro-Ausgleich — im ersten nicht ausgezahlten Monat (Lohnart 1014, bueroAusgleich.js)
      z.azkBereitsAusgezahltStunden = n && n.azkBereitsAusgezahltStunden ? n.azkBereitsAusgezahltStunden : 0;
      z.ausgleichAusVormonat = n && n.ausgleichAusVormonat ? n.ausgleichAusVormonat : 0;
      z.ausgleichOffen = n && n.ausgleichOffen ? n.ausgleichOffen : 0;
      z.differenzBrutto = R2(z.bruttoNeu - z.bruttoAlt);
      z.differenzAuszahlungMitVma = R2(z.bruttoNeu + z.vmaNeu - z.bruttoAlt - z.vmaAlt);
      zeilen.push(z);
    }
  }
  const summe = {};
  for (const monat of monate) {
    const zs = zeilen.filter((z) => z.monat === monat);
    summe[monat] = { bruttoAlt: R2(zs.reduce((s, z) => s + z.bruttoAlt, 0)), bruttoNeu: R2(zs.reduce((s, z) => s + z.bruttoNeu, 0)),
      vmaAlt: R2(zs.reduce((s, z) => s + z.vmaAlt, 0)), vmaNeu: R2(zs.reduce((s, z) => s + z.vmaNeu, 0)),
      bereitsAusgezahlt: zs.some((z) => z.bereitsAusgezahlt !== "") ? R2(zs.reduce((s, z) => s + (+z.bereitsAusgezahlt || 0), 0)) : null,
      ausgleichFolgemonat: R2(zs.reduce((s, z) => s + z.ausgleichFolgemonat, 0)), ausgleichAusVormonat: R2(zs.reduce((s, z) => s + z.ausgleichAusVormonat, 0)),
      azkBereitsAusgezahltStunden: R2(zs.reduce((s, z) => s + z.azkBereitsAusgezahltStunden, 0)),
      ausgleichOffen: R2(zs.reduce((s, z) => s + z.ausgleichOffen, 0)) };   // nicht verrechenbar (Brutto ≥ 0), je Person in der Spalte ausgleichOffen
    summe[monat].differenzBrutto = R2(summe[monat].bruttoNeu - summe[monat].bruttoAlt);
  }
  return { zeilen, summe, bezahltAlt: [...bezahlt].sort() };
}

/** Dieselbe Tabelle als CSV (Semikolon, deutsches Komma) — für die Vorlage beim Inhaber. */
export function lnAbgleichVergleichCsv(erg) {
  const K = ["monat", "bereich", "name", "stundenAlt", "stundenNeu", "grundlohnAlt", "grundlohnNeu", "zuschlaegeAlt", "zuschlaegeNeu",
    "abwesenheitenAlt", "abwesenheitenNeu", "azkAlt", "azkNeu", "bruttoAlt", "bruttoNeu", "differenzBrutto", "vmaAlt", "vmaNeu", "differenzAuszahlungMitVma",
    "bereitsAusgezahlt", "ausgleichFolgemonat", "azkBereitsAusgezahltStunden", "ausgleichAusVormonat", "ausgleichOffen"];   // LN-ABGLEICH « B » : am Ende, die Spalten davor bleiben, wo sie waren
  const zelle = (v) => (typeof v === "number" ? String(v).replace(".", ",") : `"${String(v == null ? "" : v).replace(/"/g, '""')}"`);
  return [K.join(";"), ...(erg.zeilen || []).map((z) => K.map((k) => zelle(z[k])).join(";"))].join("\n") + "\n";
}
