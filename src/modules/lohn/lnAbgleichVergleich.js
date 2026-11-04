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
//  Aufruf : scripts/ln-abgleich-vergleich.mjs (Mode d'emploi dort).
// ============================================================
import { normSd } from "../../lib/lohn.js";
import { unpackWeek } from "../../lib/woche.js";
import { lohnEinsaetzeAus, lohnMonatKonfig } from "./lohnMonatQuelle.js";
import { berechneLohnMonat, statusMapAlle } from "./logic.js";
import { kategorienAusDaten } from "./nachweis.js";
import { azkAuszahlungJeMa } from "./azkAuszahlungMonat.js";
import { bueroLohnMonat, bueroKategorienJeMa } from "./buero.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";
import { namensSchluessel } from "../../lib/format.js";
import { LN_ABGLEICH_FELDER } from "../../lib/lnAbgleich.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Die Stammdaten der Rechnung « alt » : jeder Stichtag des Abgleichs auf « aus ». */
export function sdOhneAbgleich(sdRoh) {
  const aus = { lnAbgleichAb: "aus", lnAbgleichRegeln: "aus" };
  for (const f of LN_ABGLEICH_FELDER) aus[f] = "aus";
  // die eingespielten Versionen (falls schon gespeichert) gehören nicht zur alten Rechnung
  const z = sdRoh && sdRoh.zuschlaege;
  const regeln = z && Array.isArray(z.regeln) ? z.regeln.filter((r) => !(r && r.herkunft === "ln-abgleich")) : undefined;
  return { ...(sdRoh || {}), ...aus, ...(z ? { zuschlaege: { ...z, ...(regeln ? { regeln } : {}) } } : {}) };
}

function rechne(keys, sdRoh, monate, heute) {
  const sd = normSd(sdRoh);   // setzt auch die Pausenregel und ihren Stichtag (global) — vor dem Entpacken der Wochen
  const weeks = (keys["plan:index"] || []).map((t) => keys["plan:week:" + t]).filter(Boolean).map((w) => (w.blocks && w.blocks[0] && w.blocks[0].days ? w : unpackWeek(w)));
  const data = { weeks, stammdaten: sd };
  const einsaetze = lohnEinsaetzeAus(data).map((e) => ({ ...e }));
  const konfig = lohnMonatKonfig(keys["state:lohnkonfig"] || {}, heute);
  const statusMap = konfig.nurBestaetigt ? statusMapAlle(data, keys["state:conf"] || {}, keys["state:conf2"] || {}) : null;
  const ist = keys["state:ist"] || {};
  const antraege = keys["state:antraege"] || [];
  const vw = keys["state:verwaltung"] || {};
  const schulungen = (vw && vw.schulungen) || [];
  const feiertage = (sd.zuschlaege && sd.zuschlaege.feiertage) || [];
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
      const k = kategorienAusDaten({ monat: m, ma, antraege, schulungen, feiertage, einsaetze, sd });
      if (k.length) map.set(namensSchluessel(ma.name), k);
    }
    katCache.set(m, map); return map;
  };
  const out = {};
  for (const monat of monate) {
    const azk = azkAuszahlungJeMa({ monat, sd, einsaetze, kategorienJeMaFuer, ist, azkEinstellungen, azkKorrekturen, merk, personal: baustellenPersonal(sd.mitarbeiter || []) });
    const res = berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap, kategorienJeMa: kategorienJeMaFuer(monat), azkAuszahlungJeMa: azk });
    const zeilen = {};
    for (const A of res.rows || []) {
      zeilen["baustelle|" + namensSchluessel(A.name)] = { bereich: "baustelle", name: A.name, stunden: R2((A.netMin || 0) / 60),
        grundlohn: R2(A.grund), zuschlaege: R2(A.zuschlagSum), abwesenheiten: R2(A.katBetrag), aufstockung: R2(A.mindest),
        azk: R2(A.azkAuszahlung), brutto: R2(A.brutto), vma: R2(A.vma) };
    }
    const bk = bueroKategorienJeMa({ sd, monat, eintraege: buero, antraege, schulungen, konfig: bkonfig, einsaetze });
    const bl = bueroLohnMonat(buero, sd, monat, bkonfig, bk);
    for (const [maId, b] of Object.entries(bl || {})) {
      const ma = (sd.mitarbeiter || []).find((m) => m && m.id === maId);
      zeilen["buero|" + maId] = { bereich: "buero", name: (ma && ma.name) || maId, stunden: R2(b.stunden), grundlohn: R2(b.betrag - ((b.abwesenheit && b.abwesenheit.betrag) || 0)),
        zuschlaege: 0, abwesenheiten: R2(b.abwesenheit && b.abwesenheit.betrag), aufstockung: 0, azk: 0, brutto: R2(b.betrag), vma: 0, fix: !!b.fix };
    }
    out[monat] = zeilen;
  }
  return out;
}

/** Die Tabelle vorher/nachher. `keys` : `backup.keys` ; `monate` : « YYYY-MM » ; `heute` : der letzte
 *  bezahlbare Tag (Standard : ohne Grenze). Rend `{ zeilen, summe }`, eine Zeile je Person × Monat × Bereich. */
export function lnAbgleichVergleich({ keys = {}, monate = ["2026-09", "2026-10", "2026-11"], heute = null } = {}) {
  const sdRoh = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) };   // comme les écrans de la paie (dokumentation/repository.js#stammdatenNorm) : les Stundenlöhne vivent dans state:lohnsaetze
  const alt = rechne(keys, sdOhneAbgleich(sdRoh), monate, heute);
  const neu = rechne(keys, sdRoh, monate, heute);
  normSd(sdRoh);   // der globale Zustand (Pausenregel) wieder auf « neu »
  const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];
  const zeilen = [];
  for (const monat of monate) {
    const schluessel = new Set([...Object.keys(alt[monat] || {}), ...Object.keys(neu[monat] || {})]);
    for (const k of [...schluessel].sort()) {
      const a = (alt[monat] || {})[k] || null, n = (neu[monat] || {})[k] || null;
      const z = { monat, bereich: (a || n).bereich, name: (a || n).name };
      for (const f of FELDER) { z[f + "Alt"] = a ? a[f] || 0 : 0; z[f + "Neu"] = n ? n[f] || 0 : 0; }
      z.differenzBrutto = R2(z.bruttoNeu - z.bruttoAlt);
      z.differenzAuszahlungMitVma = R2(z.bruttoNeu + z.vmaNeu - z.bruttoAlt - z.vmaAlt);
      zeilen.push(z);
    }
  }
  const summe = {};
  for (const monat of monate) {
    const zs = zeilen.filter((z) => z.monat === monat);
    summe[monat] = { bruttoAlt: R2(zs.reduce((s, z) => s + z.bruttoAlt, 0)), bruttoNeu: R2(zs.reduce((s, z) => s + z.bruttoNeu, 0)),
      vmaAlt: R2(zs.reduce((s, z) => s + z.vmaAlt, 0)), vmaNeu: R2(zs.reduce((s, z) => s + z.vmaNeu, 0)) };
    summe[monat].differenzBrutto = R2(summe[monat].bruttoNeu - summe[monat].bruttoAlt);
  }
  return { zeilen, summe };
}

/** Dieselbe Tabelle als CSV (Semikolon, deutsches Komma) — für die Vorlage beim Inhaber. */
export function lnAbgleichVergleichCsv(erg) {
  const K = ["monat", "bereich", "name", "stundenAlt", "stundenNeu", "grundlohnAlt", "grundlohnNeu", "zuschlaegeAlt", "zuschlaegeNeu",
    "abwesenheitenAlt", "abwesenheitenNeu", "azkAlt", "azkNeu", "bruttoAlt", "bruttoNeu", "differenzBrutto", "vmaAlt", "vmaNeu", "differenzAuszahlungMitVma"];
  const zelle = (v) => (typeof v === "number" ? String(v).replace(".", ",") : `"${String(v == null ? "" : v).replace(/"/g, '""')}"`);
  return [K.join(";"), ...(erg.zeilen || []).map((z) => K.map((k) => zelle(z[k])).join(";"))].join("\n") + "\n";
}
