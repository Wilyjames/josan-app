// ============================================================
//  LAUF 4 · LES DIX-HUIT PRÜFUNGEN DU SOIR (lot M7).
//
//  Une par invariant de `INVARIANTEN-LAUF-4.json`, même `id`. Chacune reçoit
//  le monde et les lois de l'app (`gesetze.mjs`), et rend `gruen`, `rot` avec
//  LES PAIRES QUI SE CONTREDISENT, ou `ohne_gegenstand` quand le monde ne
//  porte pas la matière. Aucune n'écrit, aucune ne demande l'heure à la
//  machine, aucune ne refait un calcul que l'app sait faire.
//
//  L'ORDRE DE LECTURE D'UNE PAIRE : `a` est ce que porte le premier écrivain,
//  `b` ce que porte le lecteur ou le second porteur. Le rapport les montre
//  côte à côte, sans dire lequel a tort : c'est à l'homme de trancher.
// ============================================================
import {
  gruen, rot, ohne, paar, kvLesen, kvDa, wochen, stammdaten, verlaufEintraege,
  glocken, glockenDateiDa, schliessIntervalle, imIntervall, zeitraumBeruehrt, messungenNachFakt,
  monatVon, tagVon, istObjekt,
} from "./welt.mjs";
import { mitDurchfuehrung } from "./gesetze.mjs";
import { clean, gleicherName } from "../../../../src/lib/format.js";
import { dayDate, isoDay } from "../../../../src/lib/dates.js";
import { DISPO_ALLOW } from "../../../../src/lib/roles.js";

// ---------- outils communs, et rien de métier ----------

/** Une plage d'heures comparable : « 07:00–15:00 », « 7.00 - 15:00 » et
 *  « 07:00-15:00 » sont la même phrase. Les tirets de la maison diffèrent
 *  selon l'écrivain (le Verlauf écrit « – », les cases « - »). */
const spanne = (v) => String(v == null ? "" : v)
  .replace(/[‐-―]/g, "-").replace(/\s+/g, "").replace(/\./g, ":");

/** Tous les Einsätze du monde, par semaine, avec leur jour résolu.
 *  `weekEinsaetze` est la loi (lib/woche.js) ; le jour se calcule comme elle
 *  le fait partout : `dayDate(monday, index)`. */
function einsaetze(welt, G) {
  const durch = kvLesen(welt, "state:durchfuehrung", {});
  const out = [];
  for (const { tag, week } of wochen(welt)) {
    if (!week || !week.monday) continue;
    const liste = mitDurchfuehrung(durch, () => G.weekEinsaetze(week));
    for (const e of liste) {
      const d = dayDate(week.monday, e.tag);
      out.push({ e, week, weekTag: tag, datum: d ? isoDay(d) : "" });
    }
  }
  return out;
}

/** Le journal, indexé par action — une seule traversée pour dix-huit
 *  questions. */
function verlaufNachAktion(welt) {
  const m = new Map();
  for (const ev of verlaufEintraege(welt)) {
    const a = String(ev.aktion || "");
    if (!m.has(a)) m.set(a, []);
    m.get(a).push(ev);
  }
  return m;
}

const refVon = (ev, feld) => {
  const r = ev && ev.ref;
  if (r == null) return "";
  if (typeof r === "string") return feld ? "" : r;
  return istObjekt(r) ? String(r[feld] == null ? "" : r[feld]) : "";
};

// ============================================================
//  ① IST-SPANNE-GLEICH
// ============================================================
export function IST_SPANNE_GLEICH(welt, G) {
  if (!kvDa(welt, "state:ist")) return ohne("`state:ist` fehlt in der Welt");
  const I = kvLesen(welt, "state:ist", {}) || {};
  const zellen = Object.entries(I).filter(([, v]) => istObjekt(v));
  if (!zellen.length) return ohne("keine Ist-Zeit erfasst");
  const plan = new Map(einsaetze(welt, G).map((x) => [x.e.id, x]));
  const spuren = verlaufNachAktion(welt).get("zeitbefund_ist_gesetzt") || [];
  const paare = [];
  let geprueft = 0;
  for (const [k, zelle] of zellen) {
    const ort = plan.get(k);
    if (!ort) continue;                       // Zelle ohne Schicht im Plan: ② sagt es
    const treffer = spuren.filter((ev) =>
      tagVon(refVon(ev, "tag")) === ort.datum && gleicherName(refVon(ev, "name"), ort.e.name));
    if (!treffer.length) continue;            // Eintrag aus dem lebenden Fenster gelaufen
    geprueft++;
    const letzter = treffer[treffer.length - 1];
    const imLog = spanne(letzter.nachher);
    const inZelle = (clean(zelle.von) || clean(zelle.bis))
      ? spanne(`${clean(zelle.von)}-${clean(zelle.bis)}`) : spanne("—");
    if (imLog !== inZelle)
      paare.push(paar(`Ist-Zeit ${ort.datum} · ${ort.e.name}`,
        `state:ist[${k}]`, inZelle,
        `Verlauf zeitbefund_ist_gesetzt (${letzter.ts || "ohne ts"})`, imLog,
        { baustelle: ort.e.baustelle }));
  }
  if (!geprueft) return ohne("keine Ist-Zeit mit Verlaufseintrag in dieser Welt");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ② IST-HAT-QUELLE
// ============================================================
export function IST_HAT_QUELLE(welt, G) {
  if (!kvDa(welt, "state:ist")) return ohne("`state:ist` fehlt in der Welt");
  if (!kvDa(welt, "state:zeitbefunde")) return ohne("`state:zeitbefunde` fehlt in der Welt");
  const I = kvLesen(welt, "state:ist", {}) || {};
  const Z = kvLesen(welt, "state:zeitbefunde", {}) || {};
  const plan = new Map(einsaetze(welt, G).map((x) => [x.e.id, x]));
  // Der Beiwagen ist nach `zeitbefundId` indiziert; wir finden ihn über Ort
  // (ort.weekTag/bi/d/pi) oder über Tag + Name — beides schreibt `istSetzen`.
  const nachOrt = new Map();
  for (const [id, z] of Object.entries(Z)) {
    if (!istObjekt(z)) continue;
    const o = z.ort;
    if (istObjekt(o) && o.weekTag != null)
      nachOrt.set(`${o.weekTag}_${o.bi}_${o.d}_${o.pi}`, { id, z });
  }
  const paare = [];
  let geprueft = 0;
  for (const [k, zelle] of Object.entries(I)) {
    if (!istObjekt(zelle)) continue;
    const ort = plan.get(k);
    geprueft++;
    const eintrag = nachOrt.get(k)
      || [...Object.entries(Z)].map(([id, z]) => ({ id, z })).find(({ z }) =>
        istObjekt(z) && ort && tagVon(z.tag) === ort.datum
        && gleicherName((z.person && z.person.name) || "", ort.e.name));
    const quelle = eintrag && istObjekt(eintrag.z.quellen) ? eintrag.z.quellen.ist : null;
    if (!quelle || !istObjekt(quelle) || !clean(quelle.wer))
      paare.push(paar(`Herkunft der Ist-Zeit ${ort ? ort.datum + " · " + ort.e.name : k}`,
        `state:ist[${k}]`, `${clean(zelle.von)}-${clean(zelle.bis)}`,
        "state:zeitbefunde[…].quellen.ist", quelle ? JSON.stringify(quelle) : "fehlt"));
  }
  if (!geprueft) return ohne("keine Ist-Zeit erfasst");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ③ BESTAETIGUNG-FINGERPRINT
// ============================================================
export function BESTAETIGUNG_FINGERPRINT(welt, G) {
  if (!kvDa(welt, "state:conf2")) return ohne("`state:conf2` fehlt in der Welt");
  const C2 = kvLesen(welt, "state:conf2", {}) || {};
  const C1 = kvLesen(welt, "state:conf", {}) || {};
  const paare = [];
  let geprueft = 0;
  for (const { e, week, weekTag, datum } of einsaetze(welt, G)) {
    const k = G.wKey(weekTag, e.name);
    const woche = C2[k];
    if (!istObjekt(woche) || !istObjekt(woche.schichten)) continue;
    const eintrag = woche.schichten[G.sKey(e)];
    if (!istObjekt(eintrag) || eintrag.st !== "bestaetigt" || !eintrag.v) continue;
    geprueft++;
    const jetzt = G.fingerprint(G.schnappschuss(e, week.monday));
    if (G.gleicherFingerprint(jetzt, eintrag.v)) continue;
    // Der Plan hat sich geändert — die App MUSS es sagen.
    const st = G.statusFuer(e, week.monday, (C1 || {})[k], eintrag, true);
    if (st && st.st === "geaendert") continue; // benannt, also kein Widerspruch
    paare.push(paar(`Bestätigung ${datum} · ${e.name}`,
      "state:conf2[…].v (was der Mitarbeiter gesehen hat)", String(eintrag.v),
      "Plan von heute (fingerprint)", String(jetzt),
      { abgeleiteterZustand: (st && st.st) || "unbekannt", baustelle: e.baustelle }));
  }
  if (!geprueft) return ohne("keine bestätigte Schicht mit Unterschrift");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ③ bis BESTAETIGUNG-HAT-SUBJEKT
// ============================================================
export function BESTAETIGUNG_HAT_SUBJEKT(welt) {
  if (!kvDa(welt, "state:conf2")) return ohne("`state:conf2` fehlt in der Welt");
  const C2 = kvLesen(welt, "state:conf2", {}) || {};
  const zeilen = Object.keys(C2);
  if (!zeilen.length) return ohne("keine Bestätigungszeile in der Welt");
  const bekannteWochen = new Set(wochen(welt).map((x) => x.tag));
  const paare = [];
  for (const k of zeilen) {
    const rec = C2[k];
    if (!istObjekt(rec)) continue;
    // Die Zeile heisst `<wochenTag>_<namensSchluessel>` (bestaetigung/logic.js
    // Z. 56). Beide Teile müssen da sein: ohne sie findet `statusFuer` die
    // Zeile nie wieder, und sie liegt stumm im Magazin.
    const i = k.indexOf("_");
    const wocheTeil = i < 0 ? k : k.slice(0, i);
    const nameTeil = i < 0 ? "" : k.slice(i + 1);
    const fehlt = [];
    if (!wocheTeil || wocheTeil === "undefined" || wocheTeil === "null") fehlt.push("Woche");
    if (!clean(nameTeil)) fehlt.push("Mensch");
    if (fehlt.length) {
      paare.push(paar(`Bestätigungszeile ohne ${fehlt.join(" und ohne ")}`,
        "state:conf2[…]", k,
        "verlangt", "<wochenTag>_<namensSchluessel>",
        { ts: rec.ts || null, schichten: Object.keys(rec.schichten || {}).length }));
      continue;
    }
    // Eine Zeile, deren Woche die Welt nicht trägt, ist nicht automatisch
    // falsch (eine alte Woche kann aus dem Monde gefallen sein) : sie wird
    // nur gezählt, nicht angeklagt.
    if (bekannteWochen.size && !bekannteWochen.has(wocheTeil)) continue;
  }
  return paare.length ? rot(paare, zeilen.length) : gruen(zeilen.length);
}

// ============================================================
//  ④ DAUER-EINE-AUTORITAET
// ============================================================
export function DAUER_EINE_AUTORITAET(welt, G) {
  const messungen = messungenNachFakt(welt);
  if (!messungen.size) return ohne("keine Messungen in der Welt — ohne zwei Leser gibt es nichts zu vergleichen");
  const I = kvLesen(welt, "state:ist", {}) || {};
  const paare = [];
  let geprueft = 0;
  for (const { e, datum } of einsaetze(welt, G)) {
    const liste = messungen.get(`dauer:${e.id}`);
    if (!liste || !liste.length) continue;
    geprueft++;
    const soll = G.istEinsatz(e, istObjekt(I[e.id]) ? I[e.id] : null, datum);   // LN-KONFORMITÄT 05.11.2026 : der Tag der Schicht — die Pausenregel ist datiert (6 h ohne Pause ab 01.09.2026), ohne Tag rechnete das Soll die alte
    const sollMin = Number((soll && soll.e && soll.e.net) || 0);
    for (const m of liste) {
      if (Number(m.wert) === sollMin) continue;
      const q = m.quelle || {};
      paare.push(paar(`Dauer ${datum} · ${e.name}`,
        `istEinsatz (lib/lohn.js:621)`, sollMin,
        `${q.modul || "?"} · ${q.leser || "?"}${q.datei ? ` (${q.datei}:${q.zeile || "?"})` : ""}`, Number(m.wert),
        { quelleDerDauer: soll && soll.abrechnung ? "Abrechnung" : (soll && soll.ist ? "Ist-Zeit" : "Plan") }));
    }
    // Zwei Leser, die einander widersprechen, auch wenn keiner das Soll trifft.
    const werte = [...new Set(liste.map((m) => Number(m.wert)))];
    if (werte.length > 1)
      paare.push(paar(`Dauer ${datum} · ${e.name} — zwei Leser`,
        `${(liste[0].quelle || {}).modul || "?"}`, werte[0],
        `${(liste[1].quelle || {}).modul || "?"}`, werte[1]));
  }
  if (!geprueft) return ohne("keine Messung `dauer:<einsatzId>` in der Welt");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑤ GESCHLOSSENER-MONAT-KEINE-SCHRIFT
// ============================================================
export function GESCHLOSSENER_MONAT_KEINE_SCHRIFT(welt, G) {
  const iv = schliessIntervalle(welt);
  if (!iv) return ohne("`state:monatsabschluss` fehlt in der Welt");
  if (!Object.keys(iv).length) return ohne("kein Monat war je geschlossen");
  const paare = [];
  let geprueft = 0;
  // (a) die Ist-Zeiten — datiert über den Plan, geschrieben mit `ts`
  const I = kvLesen(welt, "state:ist", {}) || {};
  for (const { e, datum } of einsaetze(welt, G)) {
    const zelle = I[e.id];
    if (!istObjekt(zelle) || !zelle.ts || !datum) continue;
    const intervalle = iv[monatVon(datum)];
    if (!intervalle) continue;
    geprueft++;
    const treffer = imIntervall(zelle.ts, intervalle);
    if (treffer)
      paare.push(paar(`Ist-Zeit im geschlossenen Monat ${monatVon(datum)} (${datum} · ${e.name})`,
        `state:ist[${e.id}].ts`, String(zelle.ts),
        `Monat geschlossen am`, treffer.von, { bisWiederOffen: treffer.bis }));
  }
  // (b) die Vorschuss-Abzüge — sie nennen ihren Monat selbst
  const S = kvLesen(welt, "state:sonstige_antraege", {}) || {};
  for (const a of (Array.isArray(S.antraege) ? S.antraege : [])) {
    if (!istObjekt(a) || a.typ !== "vorschuss") continue;
    for (const z of (Array.isArray(a.abzuege) ? a.abzuege : [])) {
      const m = monatVon((z && z.monat) || "");
      const intervalle = iv[m];
      if (!intervalle || !a.updatedAt) continue;
      geprueft++;
      const treffer = imIntervall(a.updatedAt, intervalle);
      if (treffer)
        paare.push(paar(`Vorschuss-Abzug im geschlossenen Monat ${m} (${a.name || a.mitarbeiterId || a.id})`,
          `sonstige_antraege[${a.id}].updatedAt`, String(a.updatedAt),
          "Monat geschlossen am", treffer.von, { betrag: z.betrag }));
    }
  }
  // (c) die Rechnungs-Zuordnungen — mit dem Leistungszeitraum, den sie tragen.
  //     BEIDE Grenzen werden gefragt. Das Tor fragt heute nur die ERSTE
  //     (rechnungMonatVerriegelt(zrVon), ln/rechnungRepository.js l. 104 und
  //     140) : eine Periode, die im offenen Monat beginnt und im geschlossenen
  //     endet, geht durch. Das ist ein BEKANNTER Befund (BEFUNDE.jsonl,
  //     12.10.2026, Klasse A und C) — der LAUF 4 soll ihn ZEIGEN, nicht
  //     unterwegs flicken. Dieser Invariant ist die Stelle, wo er sich zeigt.
  const Rz = kvLesen(welt, "state:rechnungzuordnung", {}) || {};
  for (const [key, rec] of Object.entries(Rz)) {
    if (!istObjekt(rec)) continue;
    const ts = rec.ts || rec.zugeordnetAm;
    if (!ts) continue;
    for (const [feld, wert] of [["zr_von", rec.zr_von], ["zr_bis", rec.zr_bis]]) {
      const m = monatVon(wert || "");
      const intervalle = m ? iv[m] : null;
      if (!intervalle) continue;
      geprueft++;
      const treffer = imIntervall(ts, intervalle);
      if (treffer)
        paare.push(paar(`Rechnung im geschlossenen Monat ${m} (${clean(rec.nr)} · ${key} · ${feld})`,
          `rechnungzuordnung[${key}].ts`, String(ts),
          "Monat geschlossen am", treffer.von,
          { betrag: rec.betrag, leistungszeitraum: `${rec.zr_von || "?"} … ${rec.zr_bis || "?"}`,
            bekannt: "BEFUNDE.jsonl 12.10.2026 — das Tor prüft nur den Anfang der Periode" }));
    }
  }
  if (!geprueft) return ohne("kein datiertes Faktum in einem je geschlossenen Monat");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑥ KASKADE-NICHT-HALB
// ============================================================
const ABKLINGZEIT_MS = 6 * 60 * 60 * 1000; // lib/kaskade-journal.js l. 102

export function KASKADE_NICHT_HALB(welt) {
  if (!kvDa(welt, "state:kaskade_journal")) return ohne("`state:kaskade_journal` fehlt in der Welt");
  const J = kvLesen(welt, "state:kaskade_journal", []) || [];
  const offene = (Array.isArray(J) ? J : []).filter((e) => istObjekt(e) && e.offen);
  if (!offene.length) return gruen(Array.isArray(J) ? J.length : 0, "keine offene Absicht");
  const jetzt = new Date(welt.uhr).getTime();
  const paare = [];
  for (const e of offene) {
    const zweige = Array.isArray(e.zweige) ? e.zweige : [];
    const erledigt = istObjekt(e.erledigt) ? e.erledigt : {};
    const fehler = istObjekt(e.fehler) ? e.fehler : {};
    const unerledigt = zweige.filter((z) => !erledigt[z] && !fehler[z]);
    if (!unerledigt.length) continue;
    const letzter = new Date(e.letzterVersuchAm || e.begonnenAm || 0).getTime();
    if (Number.isFinite(jetzt) && Number.isFinite(letzter) && (jetzt - letzter) <= ABKLINGZEIT_MS) continue;
    paare.push(paar(`Kaskade ${e.art || "?"} (${e.id})`,
      "angemeldete Zweige", zweige.join(", ") || "keine",
      "erledigt oder benannt gescheitert", [...Object.keys(erledigt), ...Object.keys(fehler)].join(", ") || "keine",
      { offenSeit: e.begonnenAm || null, letzterVersuchAm: e.letzterVersuchAm || null,
        fehlen: unerledigt }));
  }
  return paare.length ? rot(paare, offene.length) : gruen(offene.length, "offene Absichten, aber keine über die Abklingzeit hinaus");
}

// ============================================================
//  ⑦ AUSTRITT-IM-REGISTER
// ============================================================
export function AUSTRITT_IM_REGISTER(welt) {
  const sd = stammdaten(welt);
  if (!sd) return ohne("`app:stammdaten` fehlt in der Welt");
  const reg = istObjekt(sd.austritte) ? sd.austritte : null;
  if (!reg || !Object.keys(reg).length) return ohne("niemand ist ausgetreten");
  const lebende = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.filter(istObjekt) : [];
  const loehne = istObjekt(sd.loehne) ? sd.loehne : {};
  const paare = [];
  for (const [id, e] of Object.entries(reg)) {
    if (!istObjekt(e)) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tagVon(e.datum)))
      paare.push(paar(`Austritt ohne Tag (${e.name || id})`,
        `austritte[${id}].datum`, String(e.datum == null ? "fehlt" : e.datum),
        "verlangt", "YYYY-MM-DD"));
    const nochDa = lebende.find((m) => m.id === id);
    if (nochDa)
      paare.push(paar(`Ausgetretener steht noch in der lebenden Liste (${e.name || id})`,
        `austritte[${id}].datum`, String(e.datum || ""),
        `mitarbeiter[].id`, String(nochDa.id)));
    if (Object.prototype.hasOwnProperty.call(loehne, id))
      paare.push(paar(`Lohnsatz eines Ausgetretenen steht noch in der Tabelle (${e.name || id})`,
        `loehne[${id}]`, JSON.stringify(loehne[id]),
        `austritte[${id}].satz`, JSON.stringify(e.satz == null ? null : e.satz)));
  }
  return paare.length ? rot(paare, Object.keys(reg).length) : gruen(Object.keys(reg).length);
}

// ============================================================
//  ⑧ AUSTRITT-KEINE-PLANUNG
// ============================================================
export function AUSTRITT_KEINE_PLANUNG(welt, G) {
  const sd = stammdaten(welt);
  if (!sd) return ohne("`app:stammdaten` fehlt in der Welt");
  const reg = istObjekt(sd.austritte) ? sd.austritte : {};
  if (!Object.keys(reg).length) return ohne("niemand ist ausgetreten");
  const lebende = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.filter(istObjekt) : [];
  // `Qui revient n'est plus parti` (lib/stammdaten.js l. 199-207) : une fiche
  // vivante du même nom annule le départ pour la lecture.
  const austrittFuer = (name, maId) => {
    if (maId && istObjekt(reg[maId]) && reg[maId].datum) return reg[maId];
    if (lebende.some((m) => m.name && gleicherName(m.name, name))) return null;
    for (const e of Object.values(reg))
      if (istObjekt(e) && e.datum && e.name && gleicherName(e.name, name)) return e;
    return null;
  };
  const paare = [];
  let geprueft = 0;
  for (const { e, datum } of einsaetze(welt, G)) {
    if (!datum) continue;
    // Jeder Einsatz wird dem Register GEGENÜBERGESTELLT — auch der eines
    // Menschen, der nicht gegangen ist. Nur so heisst Grün hier wirklich
    // «geprüft» und nicht «nichts gefunden, weil nichts gesucht wurde».
    geprueft++;
    const aus = austrittFuer(e.name, e.maId);
    if (!aus) continue;
    if (datum > tagVon(aus.datum))
      paare.push(paar(`Einsatz nach dem Austritt (${e.name})`,
        "Austrittstag", tagVon(aus.datum),
        "Einsatztag im Plan", datum,
        { kasten: `${e.weekTag}:b${e.block}:p${e.pi}`, baustelle: e.baustelle, uhrzeit: e.uhrzeit || "" }));
  }
  if (!geprueft) return ohne("kein Einsatz eines Ausgetretenen im Plan der Welt");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑨ AUSTRITT-KEIN-OFFENER-WAGEN
// ============================================================
export function AUSTRITT_KEIN_OFFENER_WAGEN(welt) {
  const sd = stammdaten(welt);
  if (!sd) return ohne("`app:stammdaten` fehlt in der Welt");
  const reg = istObjekt(sd.austritte) ? sd.austritte : {};
  if (!Object.keys(reg).length) return ohne("niemand ist ausgetreten");
  if (!kvDa(welt, "state:fuhrpark")) return ohne("`state:fuhrpark` fehlt in der Welt");
  const F = kvLesen(welt, "state:fuhrpark", {}) || {};
  const zuord = Array.isArray(F.zuordnungen) ? F.zuordnungen.filter(istObjekt) : [];
  const wagen = Array.isArray(F.fahrzeuge) ? F.fahrzeuge.filter(istObjekt) : [];
  const paare = [];
  for (const [id, e] of Object.entries(reg)) {
    if (!istObjekt(e)) continue;
    for (const z of zuord.filter((x) => x.mitarbeiterId === id && !x.bis))
      paare.push(paar(`Offene Fahrzeug-Zuordnung eines Ausgetretenen (${e.name || id})`,
        "Austrittstag", tagVon(e.datum),
        `fuhrpark.zuordnungen[${z.id}] (ohne bis)`, `${z.fahrzeugId} seit ${z.von || "?"}`));
    for (const f of wagen.filter((x) => x.mitarbeiterId === id))
      paare.push(paar(`Fahrzeug trägt noch einen Ausgetretenen als Fahrer (${e.name || id})`,
        "Austrittstag", tagVon(e.datum),
        `fahrzeuge[${f.id}].mitarbeiterId`, String(f.mitarbeiterId),
        { kennzeichen: f.kennzeichen || null }));
  }
  return paare.length ? rot(paare, Object.keys(reg).length) : gruen(Object.keys(reg).length);
}

// ============================================================
//  ⑨ bis AUSTRITT-KEIN-OFFENES-BETT
// ============================================================
/** Les maisons, sous les deux formes que le magasin a portées : une liste
 *  nue, ou l'enveloppe `{ unterkuenfte: [...] }` (n°125 b). */
function haeuserVon(welt) {
  const U = kvLesen(welt, "state:unterkunft", null);
  if (Array.isArray(U)) return U.filter(istObjekt);
  if (istObjekt(U) && Array.isArray(U.unterkuenfte)) return U.unterkuenfte.filter(istObjekt);
  return [];
}

export function AUSTRITT_KEIN_OFFENES_BETT(welt) {
  const sd = stammdaten(welt);
  if (!sd) return ohne("`app:stammdaten` fehlt in der Welt");
  const reg = istObjekt(sd.austritte) ? sd.austritte : {};
  if (!Object.keys(reg).length) return ohne("niemand ist ausgetreten");
  if (!kvDa(welt, "state:unterkunft")) return ohne("`state:unterkunft` fehlt in der Welt");
  const haeuser = haeuserVon(welt);
  const evs = verlaufEintraege(welt).filter((e) => String(e.aktion) === "belegung_beendet");
  const alle = glocken(welt);
  const paare = [];
  let geprueft = 0;
  for (const [id, aus] of Object.entries(reg)) {
    if (!istObjekt(aus)) continue;
    for (const u of haeuser) {
      for (const b of (Array.isArray(u.belegungen) ? u.belegungen : []).filter(istObjekt)) {
        if (b.maId !== id) continue;
        geprueft++;
        if (!b.bis) {
          paare.push(paar(`Offenes Bett eines Ausgetretenen (${aus.name || id})`,
            "Austrittstag", tagVon(aus.datum),
            `unterkunft[${u.id}].belegungen[${b.id}]`,
            `${u.name || u.id}${b.bett ? ` · Bett ${b.bett}` : ""} seit ${tagVon(b.von)}, ohne Ende`));
          continue;
        }
        if (!clean(b.beendetGrund))
          paare.push(paar(`Belegung beendet, ohne zu sagen warum (${aus.name || id})`,
            `belegungen[${b.id}].bis`, tagVon(b.bis),
            `belegungen[${b.id}].beendetGrund`, "leer"));
        if (tagVon(b.bis) < tagVon(b.von))
          paare.push(paar(`Belegung endet vor ihrem Anfang (${aus.name || id})`,
            `belegungen[${b.id}].von`, tagVon(b.von),
            `belegungen[${b.id}].bis`, tagVon(b.bis)));
        const imVerlauf = evs.some((e) => String(refVon(e, "") || e.ref) === String(u.id));
        const glocke = alle.some((n) => String(n.id) === `uk-austritt:${id}`);
        if (!imVerlauf && !glocke)
          paare.push(paar(`Bett frei geworden, ohne ein Wort (${aus.name || id})`,
            `belegungen[${b.id}].bis`, tagVon(b.bis),
            "Verlauf belegung_beendet / Glocke uk-austritt", "keines von beiden"));
      }
    }
  }
  if (!geprueft) return ohne("kein Bett eines Ausgetretenen in dieser Welt");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑩ FAHRZEUG-EIN-OFFENER-FAHRER
// ============================================================
export function FAHRZEUG_EIN_OFFENER_FAHRER(welt) {
  if (!kvDa(welt, "state:fuhrpark")) return ohne("`state:fuhrpark` fehlt in der Welt");
  const F = kvLesen(welt, "state:fuhrpark", {}) || {};
  const wagen = Array.isArray(F.fahrzeuge) ? F.fahrzeuge.filter(istObjekt) : [];
  if (!wagen.length) return ohne("kein Fahrzeug im Bestand");
  const zuord = Array.isArray(F.zuordnungen) ? F.zuordnungen.filter(istObjekt) : [];
  const paare = [];
  for (const f of wagen) {
    const offen = zuord.filter((z) => z.fahrzeugId === f.id && !z.bis);
    if (offen.length > 1) {
      paare.push(paar(`Zwei offene Fahrer am selben Fahrzeug (${f.kennzeichen || f.id})`,
        `zuordnungen[${offen[0].id}]`, `${offen[0].mitarbeiterName || offen[0].mitarbeiterId} seit ${offen[0].von || "?"}`,
        `zuordnungen[${offen[1].id}]`, `${offen[1].mitarbeiterName || offen[1].mitarbeiterId} seit ${offen[1].von || "?"}`));
      continue;
    }
    const amWagen = f.mitarbeiterId || null;
    const inPeriode = offen.length ? (offen[0].mitarbeiterId || null) : null;
    if (String(amWagen || "") !== String(inPeriode || ""))
      paare.push(paar(`Fahrer am Fahrzeug und Fahrer in der offenen Periode (${f.kennzeichen || f.id})`,
        `fahrzeuge[${f.id}].mitarbeiterId`, String(amWagen == null ? "niemand" : amWagen),
        offen.length ? `zuordnungen[${offen[0].id}].mitarbeiterId` : "keine offene Periode",
        String(inPeriode == null ? "niemand" : inPeriode)));
  }
  return paare.length ? rot(paare, wagen.length) : gruen(wagen.length);
}

// ============================================================
//  ⑪ VORSCHUSS-REST
// ============================================================
export function VORSCHUSS_REST(welt, G) {
  if (!kvDa(welt, "state:sonstige_antraege")) return ohne("`state:sonstige_antraege` fehlt in der Welt");
  const S = kvLesen(welt, "state:sonstige_antraege", {}) || {};
  const liste = (Array.isArray(S.antraege) ? S.antraege : []).filter((a) => istObjekt(a) && a.typ === "vorschuss");
  if (!liste.length) return ohne("kein Vorschuss in der Welt");
  const paare = [];
  for (const a of liste) {
    // Die alte Form zählt mit, genau wie der Lohn sie liest (lohn/logic.js l. 788-795).
    const abzuege = Array.isArray(a.abzuege) && a.abzuege.length
      ? a.abzuege
      : (a.status === "abgezogen"
        ? [{ monat: a.abzugMonat, betrag: a.abzugBetrag != null ? a.abzugBetrag : a.betrag }]
        : []);
    const r = G.vorschussRest(a, abzuege.map((z) => ({ antragId: a.id, betrag: (z && z.betrag) || 0 })));
    const wer = a.name || a.mitarbeiterId || a.id;
    if (r.bereits > r.soll)
      paare.push(paar(`Mehr abgezogen als gewährt (${wer})`,
        `antrag[${a.id}].betrag`, r.soll,
        "Summe der Abzüge", r.bereits, { abzuege }));
    if (a.status === "abgezogen" && r.rest > 0)
      paare.push(paar(`Status "abgezogen" bei offenem Rest (${wer})`,
        `antrag[${a.id}].status`, "abgezogen",
        "vorschussRest.rest", r.rest));
    if (a.status === "genehmigt" && abzuege.length && r.rest === 0)
      paare.push(paar(`Rest null, aber der Antrag gilt noch als offen (${wer})`,
        `antrag[${a.id}].status`, "genehmigt",
        "vorschussRest.rest", r.rest));
  }
  return paare.length ? rot(paare, liste.length) : gruen(liste.length);
}

// ============================================================
//  ⑫ RECHNUNG-EIN-BETRAG-JE-NUMMER
// ============================================================
const istStorno = (s) => /storn/i.test(String(s == null ? "" : s));
const cent = (v) => (v == null || v === "" ? null : Math.round(Number(v) * 100));

export function RECHNUNG_EIN_BETRAG_JE_NUMMER(welt) {
  if (!kvDa(welt, "state:rechnungzuordnung")) return ohne("`state:rechnungzuordnung` fehlt in der Welt");
  const Z = kvLesen(welt, "state:rechnungzuordnung", {}) || {};
  const nachNr = new Map();
  for (const [key, rec] of Object.entries(Z)) {
    if (!istObjekt(rec)) continue;
    const nr = clean(rec.nr);
    if (!nr) continue;
    if (!nachNr.has(nr)) nachNr.set(nr, []);
    nachNr.get(nr).push({ key, rec });
  }
  if (!nachNr.size) return ohne("keine Rechnung einem Kasten zugeordnet");
  const paare = [];
  for (const [nr, eintraege] of nachNr) {
    const erster = eintraege[0];
    for (const x of eintraege.slice(1)) {
      if (cent(x.rec.betrag) === cent(erster.rec.betrag)) continue;
      paare.push(paar(`Rechnung ${nr} — zwei Kästen, zwei Beträge`,
        `rechnungzuordnung[${erster.key}].betrag`, erster.rec.betrag,
        `rechnungzuordnung[${x.key}].betrag`, x.rec.betrag));
    }
  }
  // Gegen das Register, wenn die Welt es trägt.
  const reg = kvLesen(welt, "state:rechnreg", null);
  const rows = istObjekt(reg) && Array.isArray(reg.rows) ? reg.rows : (Array.isArray(reg) ? reg : null);
  if (rows) {
    for (const r of rows) {
      if (!istObjekt(r) || istStorno(r.status)) continue;
      const nr = clean(r.nr);
      const eintraege = nachNr.get(nr);
      if (!nr || !eintraege) continue;
      const imRegister = cent(r.eingNetto != null ? r.eingNetto : r.betrag);
      if (imRegister == null) continue;
      for (const x of eintraege) {
        const imKasten = cent(x.rec.betrag);
        if (imKasten == null || imKasten === imRegister) continue;
        paare.push(paar(`Rechnung ${nr} — Beiwagen gegen Register`,
          `rechnungzuordnung[${x.key}].betrag`, x.rec.betrag,
          "rechnreg.rows[].eingNetto", r.eingNetto != null ? r.eingNetto : r.betrag));
      }
    }
  }
  return paare.length ? rot(paare, nachNr.size) : gruen(nachNr.size);
}

// ============================================================
//  ⑬ KEIN-AKT-OHNE-SPUR
// ============================================================
/** Ce que chaque porte écrit au journal quand elle écrit son fait. Les noms
 *  sont relevés dans le code, pas devinés — un nom faux rendrait un rouge
 *  faux. */
const SPUREN = Object.freeze({
  ist: ["zeitbefund_ist_gesetzt"],                          // zeitbefund/repository.js:395
  bestaetigung: ["schicht_bestaetigt", "schicht_abgelehnt", "schicht_pendeln"], // bestaetigung/repository.js:185
  fahrzeug: ["zuordnung_angelegt", "zuordnung_beendet"],    // fuhrpark/repository.js:356
  rechnung: ["rechnung_zugeordnet", "rechnung_manuell_zugeordnet",
    "rechnung_zeitraum_zugeordnet", "rechnung_anr_zugeordnet"],  // ln/rechnungRepository.js:121 und 158
  bett: ["belegt"],                                         // unterkunft/repository.js:277
  abschluss: ["lohn_monat_geschlossen", "lohn_monat_wieder_geoeffnet"], // abschluss/repository.js:245
});

export function KEIN_AKT_OHNE_SPUR(welt, G) {
  const tag = tagVon(welt.tag);
  const evs = verlaufEintraege(welt);
  if (!evs.length && !kvDa(welt, "state:eventlog")) return ohne("`state:eventlog` fehlt in der Welt");
  const heute = evs.filter((e) => tagVon(e.ts) === tag);
  const hat = (aktionen, pruefer) => heute.some((e) => aktionen.includes(String(e.aktion)) && (!pruefer || pruefer(e)));
  const paare = [];
  let geprueft = 0;

  const I = kvLesen(welt, "state:ist", {}) || {};
  const plan = new Map(einsaetze(welt, G).map((x) => [x.e.id, x]));
  for (const [k, zelle] of Object.entries(I)) {
    if (!istObjekt(zelle) || tagVon(zelle.ts) !== tag) continue;
    geprueft++;
    const ort = plan.get(k);
    if (!hat(SPUREN.ist, (e) => !ort || (tagVon(refVon(e, "tag")) === ort.datum && gleicherName(refVon(e, "name"), ort.e.name))))
      paare.push(paar(`Ist-Zeit heute geschrieben, ohne Spur (${ort ? ort.datum + " · " + ort.e.name : k})`,
        `state:ist[${k}].ts`, String(zelle.ts), "Verlauf", "kein Eintrag"));
  }

  const C2 = kvLesen(welt, "state:conf2", {}) || {};
  for (const [k, woche] of Object.entries(C2)) {
    if (!istObjekt(woche) || !istObjekt(woche.schichten)) continue;
    for (const [sk, eintrag] of Object.entries(woche.schichten)) {
      if (!istObjekt(eintrag) || tagVon(eintrag.ts) !== tag) continue;
      geprueft++;
      if (!hat(SPUREN.bestaetigung))
        paare.push(paar(`Antwort auf eine Schicht ohne Spur (${k} · ${sk})`,
          `state:conf2[${k}].schichten[${sk}].ts`, String(eintrag.ts),
          "Verlauf", "kein Eintrag"));
    }
  }

  const F = kvLesen(welt, "state:fuhrpark", {}) || {};
  for (const z of (Array.isArray(F.zuordnungen) ? F.zuordnungen : [])) {
    if (!istObjekt(z) || tagVon(z.von) !== tag) continue;
    geprueft++;
    if (!hat(SPUREN.fahrzeug, (e) => !refVon(e, "") || String(refVon(e, "")) === String(z.fahrzeugId)))
      paare.push(paar(`Fahrzeug-Zuordnung ohne Spur (${z.fahrzeugId})`,
        `fuhrpark.zuordnungen[${z.id}].von`, String(z.von), "Verlauf", "kein Eintrag"));
  }

  const Rz = kvLesen(welt, "state:rechnungzuordnung", {}) || {};
  for (const [key, rec] of Object.entries(Rz)) {
    if (!istObjekt(rec)) continue;
    const ts = rec.ts || rec.zugeordnetAm;
    if (tagVon(ts) !== tag) continue;
    geprueft++;
    if (!hat(SPUREN.rechnung))
      paare.push(paar(`Rechnung zugeordnet ohne Spur (${key})`,
        `rechnungzuordnung[${key}]`, `${clean(rec.nr)} · ${rec.betrag}`, "Verlauf", "kein Eintrag"));
  }

  const A = kvLesen(welt, "state:monatsabschluss", {}) || {};
  for (const [monat, rec] of Object.entries(A)) {
    if (!istObjekt(rec)) continue;
    for (const s of (Array.isArray(rec.verlauf) ? rec.verlauf : [])) {
      if (!istObjekt(s) || tagVon(s.ts) !== tag) continue;
      geprueft++;
      if (!hat(SPUREN.abschluss))
        paare.push(paar(`Monatsabschluss ohne Spur (${monat} · ${s.aktion})`,
          `monatsabschluss[${monat}].verlauf[].ts`, String(s.ts), "Verlauf", "kein Eintrag"));
    }
  }

  if (!geprueft) return ohne("heute hat keine der beobachteten Türen geschrieben");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑭ ENTSCHEID-HAT-GLOCKE
// ============================================================
export function ENTSCHEID_HAT_GLOCKE(welt) {
  if (!kvDa(welt, "state:sonstige_antraege")) return ohne("`state:sonstige_antraege` fehlt in der Welt");
  if (!glockenDateiDa(welt)) return ohne("die Welt trägt keine Glocken-Datei (weder `state:notifv2` noch `meldungen`)");
  const S = kvLesen(welt, "state:sonstige_antraege", {}) || {};
  const entschieden = (Array.isArray(S.antraege) ? S.antraege : [])
    .filter((a) => istObjekt(a) && (a.status === "genehmigt" || a.status === "abgelehnt") && a.mitarbeiterId);
  if (!entschieden.length) return ohne("kein entschiedener Antrag mit Mitarbeiter");
  const alle = glocken(welt);
  const zurueck = verlaufEintraege(welt).filter((e) => /zurueckgezogen|zurueckziehen/i.test(String(e.aktion)));
  const paare = [];
  for (const a of entschieden) {
    const id = "antrag-entscheid:" + a.id;
    const da = alle.some((n) => String(n.id) === id && String(n.an) === "ma:" + a.mitarbeiterId);
    const benannt = zurueck.some((e) => JSON.stringify(e.ref || "").includes(String(a.id))
      || JSON.stringify(e.details || "").includes(String(a.id)));
    if (!da && !benannt)
      paare.push(paar(`Entscheid ohne Glocke beim Mitarbeiter (${a.name || a.mitarbeiterId})`,
        `antrag[${a.id}].status`, String(a.status),
        `notifv2[id=${id}, an=ma:${a.mitarbeiterId}]`, "fehlt"));
    if (a.status === "abgelehnt" && !clean(a.bearbeitungNotiz))
      paare.push(paar(`Ablehnung ohne Grund (${a.name || a.mitarbeiterId})`,
        `antrag[${a.id}].status`, "abgelehnt",
        `antrag[${a.id}].bearbeitungNotiz`, "leer"));
  }
  return paare.length ? rot(paare, entschieden.length) : gruen(entschieden.length);
}

// ============================================================
//  ⑮ GLOCKE-HAT-EMPFAENGER
// ============================================================
export function GLOCKE_HAT_EMPFAENGER(welt, G) {
  if (!glockenDateiDa(welt)) return ohne("die Welt trägt keine Glocken-Datei (weder `state:notifv2` noch `meldungen`)");
  const meldungen = glocken(welt).map((n) => ({ id: n.id, an: n.an }));
  if (!meldungen.length) return ohne("keine Glocke gestellt");
  const sd = stammdaten(welt);
  if (!sd || !Array.isArray(sd.mitarbeiter))
    return ohne("ohne `app:stammdaten` lässt sich die Liste der gültigen Adressen nicht bilden — ein Grün hier hätte nichts gemessen (diagnose.js l. 126)");
  const gueltigeZiele = [
    ...sd.mitarbeiter.filter(istObjekt).map((m) => "ma:" + m.id),
    ...Object.keys(DISPO_ALLOW).map((r) => "dispo:" + r),
    "dispo",  // le tronc commun, que `wirdGeliefert` route lui-même
    "ma:*",   // la diffusion à TOUS les Mitarbeiter : l'app la route
              // (notifications/logic.js l. 137, `n.an === "ma:*"`). Elle
              // manquait ici, et sept cloches du monde du banc passaient pour
              // sans adresse le 12.10 — la liste des adresses valides se lit
              // chez celui qui livre, pas de mémoire.
  ];
  const d = G.diagnose({ meldungen, gueltigeZiele });
  const befund = d.befunde.find((b) => b.pruefung === "meldungen_ohne_empfaenger");
  if (!befund) return ohne("die Kontrolle ist nicht gelaufen");
  if (befund.schwere === "hinweis") return gruen(meldungen.length);
  return rot([paar("Glocken ohne Empfänger",
    "state:notifv2", (befund.betroffen || []).join(", "),
    "gültige Adressen", `${gueltigeZiele.length} (ma:* und dispo:*)`)], meldungen.length);
}

// ============================================================
//  ⑯ DOPPELBETT-NIE-STUMM
// ============================================================
export function DOPPELBETT_NIE_STUMM(welt) {
  if (!kvDa(welt, "state:unterkunft")) return ohne("`state:unterkunft` fehlt in der Welt");
  const haeuser = haeuserVon(welt);
  if (!haeuser.length) return ohne("keine Unterkunft in der Welt");
  const evs = verlaufEintraege(welt).filter((e) => String(e.aktion) === "bett_doppelt_belegt");
  const alle = glocken(welt);
  const paare = [];
  let geprueft = 0;
  for (const u of haeuser) {
    const bel = (Array.isArray(u.belegungen) ? u.belegungen : []).filter(istObjekt);
    for (let i = 0; i < bel.length; i++) {
      for (let j = i + 1; j < bel.length; j++) {
        const a = bel[i], b = bel[j];
        const bett = clean(a.bett);
        // Jedes Paar wird ANGESEHEN (darum zählt es), aber nur ein wirkliches
        // Zusammentreffen im selben Bett verlangt ein Wort.
        geprueft++;
        if (!bett || bett !== clean(b.bett)) continue;
        if (!zeitraumBeruehrt(a.von, a.bis, b.von, b.bis)) continue;
        const imVerlauf = evs.some((e) => String(refVon(e, "") || e.ref) === String(u.id));
        const glocke = alle.some((n) => String(n.id).startsWith(`uk-bett-doppelt:${u.id}:`));
        if (imVerlauf || glocke) continue;
        paare.push(paar(`Doppelt belegtes Bett ohne ein Wort (${u.name || u.id} · Bett ${bett})`,
          `belegung[${a.id}]`, `${a.name || a.maId} ${tagVon(a.von)}–${tagVon(a.bis) || "offen"}`,
          `belegung[${b.id}]`, `${b.name || b.maId} ${tagVon(b.von)}–${tagVon(b.bis) || "offen"}`,
          { verlauf: "kein bett_doppelt_belegt", glocke: "keine uk-bett-doppelt" }));
      }
    }
  }
  if (!geprueft) return ohne("keine zwei Belegungen, die sich treffen könnten");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

// ============================================================
//  ⑰ PERSON-NICHT-ZWEIMAL
// ============================================================
export function PERSON_NICHT_ZWEIMAL(welt, G) {
  const alle = einsaetze(welt, G);
  if (!alle.length) return ohne("kein Einsatz im Plan der Welt");
  const schichten = alle
    .filter((x) => x.datum && clean(x.e.name))
    .map((x) => ({ maName: x.e.name, datum: x.datum, von: x.e.von, bis: x.e.bis, baustelle: x.e.baustelle }));
  const d = G.diagnose({ schichten });
  const befund = d.befunde.find((b) => b.pruefung === "widerspruechliche_schichten");
  if (!befund) return ohne("die Kontrolle ist nicht gelaufen");
  if (befund.schwere === "hinweis") return gruen(schichten.length);
  return rot((befund.betroffen || []).map((t) => {
    const [kopf, orte] = String(t).split(": ");
    const [a, b] = String(orte || "").split(" / ");
    return paar(`Zwei Orte zur selben Stunde (${kopf})`, "Baustelle A", a || "?", "Baustelle B", b || "?");
  }), schichten.length);
}

// ============================================================
//  ⑱ PLAN-KV-UND-TABELLEN-GLEICH
// ============================================================
export function PLAN_KV_UND_TABELLEN_GLEICH(welt, G) {
  const t = welt && welt.tabellen;
  if (!istObjekt(t) || !Array.isArray(t.schichten))
    return ohne("die Welt trägt keine Tabellen (am Bank in MEM ist das der Normalfall)");
  if (typeof G.weekToRows !== "function")
    return ohne("`weekToRows` ist nicht eingespeist — ohne die Regel der App wird hier nichts geraten");
  const ausTabellen = new Map();
  for (const z of t.schichten) if (istObjekt(z) && z.source_key) ausTabellen.set(String(z.source_key), z);
  const paare = [];
  let geprueft = 0;
  for (const { week } of wochen(welt)) {
    const rows = G.weekToRows(week);
    if (!rows || !Array.isArray(rows.schichten)) continue;
    for (const s of rows.schichten) {
      const z = ausTabellen.get(String(s.source_key));
      geprueft++;
      if (!z) {
        paare.push(paar(`Schicht nur im KV (${s.source_key})`,
          "plan:week", `${s.datum} ${s.von || ""}-${s.bis || ""}`, "tabelle schichten", "fehlt"));
        continue;
      }
      // Die Datumsspalten der Tabellen gelten NICHT als Wahrheit (ein Tag
      // Rückstand, Migration 20261010100000, Los K14) : das Datum kommt aus
      // dem KV, verglichen werden Spanne, Typ und Status.
      for (const feld of ["von", "bis", "typ", "status"]) {
        const a = s[feld] == null ? "" : String(s[feld]);
        const b = z[feld] == null ? "" : String(z[feld]);
        if (spanne(a) !== spanne(b))
          paare.push(paar(`${feld} der Schicht ${s.source_key} (${s.datum})`,
            "plan:week (KV)", a, "tabelle schichten", b));
      }
    }
  }
  if (!geprueft) return ohne("keine Schicht zu vergleichen");
  return paare.length ? rot(paare, geprueft) : gruen(geprueft);
}

/** Le registre : id de l'invariant -> sa prüfung. Les clefs sont celles du
 *  JSON, à la lettre. */
export const PRUEFER = Object.freeze({
  "IST-SPANNE-GLEICH": IST_SPANNE_GLEICH,
  "IST-HAT-QUELLE": IST_HAT_QUELLE,
  "BESTAETIGUNG-FINGERPRINT": BESTAETIGUNG_FINGERPRINT,
  "BESTAETIGUNG-HAT-SUBJEKT": BESTAETIGUNG_HAT_SUBJEKT,
  "DAUER-EINE-AUTORITAET": DAUER_EINE_AUTORITAET,
  "GESCHLOSSENER-MONAT-KEINE-SCHRIFT": GESCHLOSSENER_MONAT_KEINE_SCHRIFT,
  "KASKADE-NICHT-HALB": KASKADE_NICHT_HALB,
  "AUSTRITT-IM-REGISTER": AUSTRITT_IM_REGISTER,
  "AUSTRITT-KEINE-PLANUNG": AUSTRITT_KEINE_PLANUNG,
  "AUSTRITT-KEIN-OFFENER-WAGEN": AUSTRITT_KEIN_OFFENER_WAGEN,
  "AUSTRITT-KEIN-OFFENES-BETT": AUSTRITT_KEIN_OFFENES_BETT,
  "FAHRZEUG-EIN-OFFENER-FAHRER": FAHRZEUG_EIN_OFFENER_FAHRER,
  "VORSCHUSS-REST": VORSCHUSS_REST,
  "RECHNUNG-EIN-BETRAG-JE-NUMMER": RECHNUNG_EIN_BETRAG_JE_NUMMER,
  "KEIN-AKT-OHNE-SPUR": KEIN_AKT_OHNE_SPUR,
  "ENTSCHEID-HAT-GLOCKE": ENTSCHEID_HAT_GLOCKE,
  "GLOCKE-HAT-EMPFAENGER": GLOCKE_HAT_EMPFAENGER,
  "DOPPELBETT-NIE-STUMM": DOPPELBETT_NIE_STUMM,
  "PERSON-NICHT-ZWEIMAL": PERSON_NICHT_ZWEIMAL,
  "PLAN-KV-UND-TABELLEN-GLEICH": PLAN_KV_UND_TABELLEN_GLEICH,
});
