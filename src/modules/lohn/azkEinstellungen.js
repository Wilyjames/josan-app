// ============================================================
//  30.10.2026 · K1-AZK — DIE PORTE DER AZK-EINSTELLUNGEN.
//  Die Regel (welcher Wert gilt, was die Rechnung daraus nimmt) lebt rein in
//  azkEinstellungenRegel.js ; hier : schreiben, zurücknehmen, Verlauf.
//
//  Dieselbe Lehre wie azk.js (die manuelle Korrektur) :
//   · APPEND-ONLY : eine Zeile wird angefügt, eine Rücknahme MARKIERT sie
//     (`zurueckgenommen = { grund, akteur, ts }`) — der Verlauf bleibt ganz ;
//   · Garde `torWache("lohn")` — der Bereich der Paie, wie die Korrektur ;
//     kein neues Recht (Server : app_state_schreibmatrix, 20261031099860) ;
//   · « gültig ab » in einem GESCHLOSSENEN Monat, oder vor einem, wird
//     verweigert : ein abgeschlossener Monat rechnet weiter wie abgerechnet ;
//   · jede Schreibung steht im Verlauf ; der MA, dessen Konto sich bewegt,
//     erfährt es über die Glocke (Setzen und Rücknahme) ; ein Doppelklick
//     legt keine zweite Zeile an (Garde des Inhalts, wie azk.js).
// ============================================================
import { seriellesRepository, sGet, sSet } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { AZK_EINSTELLUNGEN_KEY, AZK_FELDER, ZIEL_STANDARD, monatOk, feldPruefen, azkEinstellungAm, WAHL_TEXT } from "./azkEinstellungenRegel.js"; import { AZK_ENTSCHEID_ART, entscheidPruefen } from "./azkMonatsentscheidRegel.js";   // 05.11.2026 · AZK-Monatsentscheid

export { AZK_EINSTELLUNGEN_KEY } from "./azkEinstellungenRegel.js";

export const EIN_MONAT_FEHLT = "„Gültig ab“ braucht einen Monat (JJJJ-MM)";
export const EIN_ZIEL_FEHLT = "Mitarbeiter oder „Standard für alle“ wählen";
export const EIN_LEER = "Kein Wert eingetragen";
export const EIN_GRENZEN = "Die Untergrenze liegt über der Obergrenze";
export const EIN_GRUND_FEHLT = "Eine Rücknahme braucht einen Grund";
export const EIN_NICHT_GEFUNDEN = "Einstellung nicht gefunden";
export const EIN_SCHON_ZURUECK = "Diese Einstellung ist bereits zurückgenommen";

const akteurVon = (akteur) => clean(akteur) || clean((verlaufAkteur() || {}).name) || "Lohnbüro";
const liste = async () => { const roh = await sGet(AZK_EINSTELLUNGEN_KEY, []); return Array.isArray(roh) ? roh : []; };

/** Der früheste geschlossene Monat ≥ `ab`, oder null. */
async function geschlossenAbOderNach(ab) {
  const alle = (await abschlussRepository.list()) || {};
  return Object.keys(alle).filter((m) => m >= ab && alle[m] && alle[m].status === "geschlossen").sort()[0] || null;
}

const wertText = (feld, w) => (w == null ? "Rückfall" : (typeof w === "string" && WAHL_TEXT[w]) || String(w).replace(".", ","));
const werteText = (werte, alt = null) => Object.entries(werte).map(([f, w]) => (alt && alt.art === AZK_ENTSCHEID_ART ? entWertText(f, w) : `${(AZK_FELDER[f] || {}).label || f}: ${wertText(f, w)}`)).join(" · ");   // Z8 (c-lohn1, 11.11) : un Monatsentscheid se dit en mots (WAHL_TEXT), pas en codes

/** Die Eingabe prüfen, OHNE Speicher : `{ werte }` oder `{ fehler: [..] }`. Rein, für Schirm und Porte. */
export function einstellungPruefen({ ziel, ab, werte } = {}, alle = []) {
  const fehler = [];
  const z = clean(ziel);
  if (!z) fehler.push(EIN_ZIEL_FEHLT);
  if (!monatOk(ab)) fehler.push(EIN_MONAT_FEHLT);
  const norm = {};
  for (const [feld, roh] of Object.entries(werte || {})) {
    if (roh === undefined || roh === "") continue;
    const r = feldPruefen(feld, roh, { ziel: z || ZIEL_STANDARD });
    if (r.fehler) fehler.push(r.fehler); else norm[feld] = r.wert;
  }
  if (!Object.keys(norm).length) fehler.push(EIN_LEER);
  if (!fehler.length) {
    // Die Grenzen, wie sie NACH dieser Zeile im Monat `ab` gelten.
    const eff = azkEinstellungAm([...alle, { ziel: z, ab, werte: norm, ts: "￿" }], ab, z === ZIEL_STANDARD ? null : z).werte;
    if (eff.obergrenze != null && eff.untergrenze != null && eff.untergrenze > eff.obergrenze) fehler.push(EIN_GRENZEN);
  }
  return fehler.length ? { fehler } : { werte: norm };
}

const _roh = {
  /** Alle Zeilen, Rücknahmen inbegriffen — der Verlauf. */
  async alle() { return liste(); },

  /** Eine Einstellung ab Monat `ab` anfügen (nie überschreiben). */
  async setzen({ ziel, name = "", ab, werte, grund = "", akteur } = {}) {
    const alle = await liste();
    const p = einstellungPruefen({ ziel, ab, werte }, alle);
    if (p.fehler) throw new Error(p.fehler.join(" · "));
    const zu = await geschlossenAbOderNach(ab);
    if (zu) throw zuFehler(`${tt("Der Monat")} ${zu} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`);
    const z = clean(ziel);
    const eintrag = {
      id: `azke-${ab}-${z}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      ziel: z, name: clean(name), ab, werte: p.werte, grund: clean(grund), akteur: akteurVon(akteur),
      ts: new Date().toISOString(), zurueckgenommen: null,
    };
    // Die Garde des Inhalts (wie azk.js, didem-19) : ein Rejeu ohne Schlüssel — Doppelklick, F5 beim
    // Senden — legt keine zweite Zeile an. Gleicher Inhalt in derselben Minute, Rücknahmen ausgenommen.
    const jetztMs = Date.parse(eintrag.ts), werteJson = JSON.stringify(p.werte);
    const gleich = alle.find((x) => x && !x.zurueckgenommen && Math.abs(jetztMs - Date.parse(x.ts)) <= 60000
      && String(x.ziel) === z && x.ab === ab && JSON.stringify(x.werte) === werteJson && x.grund === eintrag.grund && x.akteur === eintrag.akteur);
    if (gleich) return { ...gleich, wiederholung: true };
    await sSet(AZK_EINSTELLUNGEN_KEY, [...alle, eintrag]);
    try {
      await logEreignis({ domaene: "lohn", aktion: "azk_einstellung_gesetzt", akteur: eintrag.akteur,
        ref: { ziel: z, ab }, vorher: null, nachher: werteText(p.werte),
        ...(eintrag.grund ? { grund: eintrag.grund } : {}),
        details: { ziel: z, name: eintrag.name, ab, werte: p.werte } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    if (z !== ZIEL_STANDARD) {
      try {
        await notificationsRepository.sende({ an: "ma:" + z, typ: "azk_einstellung", prioritaet: "info",
          id: `azk-einstellung:${eintrag.id}`, titel: tt("AZK-Einstellung"),
          text: `${tt("ab")} ${ab}: ${werteText(p.werte)}`, ziel: { tab: "stunden" } });
      } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    }
    return eintrag;
  },

  /** Eine Zeile zurücknehmen : sie wird MARKIERT, nie entfernt. Mit Grund. */
  async zuruecknehmen({ id, grund, akteur } = {}) {
    if (!clean(grund)) throw new Error(EIN_GRUND_FEHLT);
    const alle = await liste();
    const alt = alle.find((e) => e && e.id === id);
    if (!alt) throw new Error(EIN_NICHT_GEFUNDEN);
    if (alt.zurueckgenommen) throw new Error(EIN_SCHON_ZURUECK);
    // 05.11.2026 — une ligne de Monatsentscheid porte `monat`, pas `ab` : le
    // verrou lisait `undefined` et la reprise passait dans un mois clos. Le
    // Entscheid est gelé avec l'Abschluss de SON mois (voir `entscheiden`).
    const zu = alt.art === AZK_ENTSCHEID_ART
      ? ((((await abschlussRepository.list()) || {})[alt.monat] || {}).status === "geschlossen" ? alt.monat : null)
      : await geschlossenAbOderNach(alt.ab);
    if (zu) throw zuFehler(`${tt("Der Monat")} ${zu} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`);
    const marke = { grund: clean(grund), akteur: akteurVon(akteur), ts: new Date().toISOString() };
    await sSet(AZK_EINSTELLUNGEN_KEY, alle.map((e) => (e && e.id === id ? { ...e, zurueckgenommen: marke } : e)));
    try {
      await logEreignis({ domaene: "lohn", aktion: "azk_einstellung_zurueckgenommen", akteur: marke.akteur,
        ref: { ziel: alt.ziel, ab: alt.ab }, vorher: werteText(alt.werte || {}, alt), nachher: marke.grund, grund: marke.grund,
        details: { ziel: alt.ziel, ab: alt.ab, werte: alt.werte || {} } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    if (alt.ziel !== ZIEL_STANDARD) {   // wie azk.js : der MA, dessen Konto sich bewegt, erfährt auch die Rücknahme
      try {
        await notificationsRepository.sende({ an: "ma:" + alt.ziel, typ: "azk_einstellung", prioritaet: "info",
          id: `azk-einstellung-zurueck:${alt.id}`, titel: tt("AZK-Einstellung zurückgenommen"),
          text: `${alt.ab ? `${tt("ab")} ${alt.ab}` : alt.monat}: ${werteText(alt.werte || {}, alt)} — ${marke.grund}`, ziel: { tab: "stunden" } });
      } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    }
    return { id: alt.id, zurueckgenommen: marke };
  },

  /** 05.11.2026 · Der Monatsentscheid des Lohnmanagers (AZK-Aufbau des Vormonats / Abbau) — eine neue Zeile. */
  async entscheiden({ maId, name = "", monat, werte, grund = "", akteur } = {}) {
    const p = entscheidPruefen({ maId, monat, werte });
    if (p.fehler) throw new Error(p.fehler.join(" · "));
    const alle = await liste();
    const abschluss = ((await abschlussRepository.list()) || {})[monat];
    if (abschluss && abschluss.status === "geschlossen") throw new Error(`${tt("Der Monat")} ${monat} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`);
    const z = clean(String(maId));
    const eintrag = {
      id: `azkm-${monat}-${z}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      art: AZK_ENTSCHEID_ART, ziel: z, name: clean(name), monat, werte: p.werte, grund: clean(grund), akteur: akteurVon(akteur),
      ts: new Date().toISOString(), zurueckgenommen: null,
    };
    const jetztMs = Date.parse(eintrag.ts), werteJson = JSON.stringify(p.werte);
    const gleicherInhalt = alle.find((x) => x && x.art === AZK_ENTSCHEID_ART && !x.zurueckgenommen && Math.abs(jetztMs - Date.parse(x.ts)) <= 60000
      && String(x.ziel) === z && x.monat === monat && JSON.stringify(x.werte) === werteJson && x.grund === eintrag.grund && x.akteur === eintrag.akteur);
    if (gleicherInhalt) return { ...gleicherInhalt, wiederholung: true };
    await sSet(AZK_EINSTELLUNGEN_KEY, [...alle, eintrag]);
    const text = Object.entries(p.werte).map(([f, w]) => entWertText(f, w)).join(" · ");
    try {
      await logEreignis({ domaene: "lohn", aktion: "azk_monatsentscheid", akteur: eintrag.akteur,
        ref: { ziel: z, monat }, vorher: null, nachher: text, ...(eintrag.grund ? { grund: eintrag.grund } : {}),
        details: { ziel: z, name: eintrag.name, monat, werte: p.werte } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    try {
      await notificationsRepository.sende({ an: "ma:" + z, typ: "azk_einstellung", prioritaet: "info",
        id: `azk-monatsentscheid:${eintrag.id}`, titel: tt("AZK-Entscheid"), text: `${monat}: ${text}`, ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    return eintrag;
  },
};

// ============================================================
//  05.11.2026 · AZK-MONATSENTSCHEID — die Porte (Regel : azkMonatsentscheidRegel.js).
//  Inhaber : « tu dois créer une fonctionnalité où le lohnmanager décide mois après mois ».
//  Dieselbe Liste, dieselbe Wache (« lohn »), dieselbe Lehre : jede Wahl ist eine NEUE Zeile
//  (append-only, Autor + Zeit), « zurück zum Vorschlag » ist eine Zeile mit `null` ; ein
//  GESCHLOSSENER Wirkungsmonat verweigert (der Entscheid ist mit dem Abschluss eingefroren).
// ============================================================
const ENT_TEXT = { auszahlen: "auszahlen", vortragen: "vortragen", ausgleichen: "ausgleichen" };
const entWertText = (f, w) => `${f === "abbau" ? "AZK-Abbau" : "AZK-Aufbau Vormonat"}: ${w == null ? "Vorschlag" : ENT_TEXT[w] || `${String(w).replace(".", ",")} h`}`;


export const azkEinstellungenRepository = seriellesRepository(AZK_EINSTELLUNGEN_KEY, _roh, {
  nurLesen: ["alle"],
  wache: torWache("lohn"),
});
