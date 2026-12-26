// ============================================================
//  JOSAN HANDELN (S2-HANDELN, 23.12.2026) — LE COMPTE TIENT LA MAIN : clé `josan:zwilling_eins_1223` (livrée AUS, « an » exact).
//  V5 §7.2 règles 3, 5, 6 ; migrations 20261223300000 (ordres permanents) et 20261223302000 (un ordre ne part qu'une fois).
//
//  LA RÈGLE DE CE FICHIER : avant qu'un ordre parte, le SERVEUR dit s'il est encore à prendre. Un seul appareil reçoit « ja » ;
//  l'autre lit « schon beantwortet ». Pas de réponse du serveur : rien ne part, et Josan le dit. Le résultat s'écrit après.
//  AUS, ou carte des interrupteurs pas lue : aucune de ces fonctions n'est appelée, l'écran d'hier.
// ============================================================
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js";
import { dauerauftragServerAn, standardRpc } from "./dauerauftragServer.js";
import { dauerauftragNeu, rhythmusLesen, DAUER_KEY, DAUER_STAND } from "../../lib/assistent/dauerauftraege.js";
import { dauerAusSatz } from "../../lib/assistent/dauerSatz.js";
import { wacheAusSatz } from "../../lib/assistent/wacheSatz.js";
import { satzAufDeutsch } from "../../lib/assistent/handelnSprachen.js";
import { anzeigeTag, berlinTeile } from "../../lib/dates.js";
import { rhythmusWorte } from "../../lib/assistent/heute.js";
import { STUFE } from "../../lib/assistent/auftraege.js";

import { mitZweiterFrage, antwortFehlt, ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js"; import { laufOffen } from "../../lib/assistent/auftragLauf.js";
import { personenIm } from "../planenSmart/gemeinsam/namen.js";

const txt = (v) => String(v == null ? "" : v).trim();
export const kontoHandelnAn = () => zwillingEinsAn();
export const dauerKontoAn = () => zwillingEinsAn() && dauerauftragServerAn();
/** Posé par ces gestes : l'onglet Heute relit le compte. */
export const DAUER_EREIGNIS = "josan:dauer-konto";
export const dauerMelden = () => { try { window.dispatchEvent(new CustomEvent(DAUER_EREIGNIS)); } catch { /* hors navigateur */ } };

export const NEHMEN_REFUS = Object.freeze({
  schon: { code: "schon_beantwortet", text: "Das ist schon beantwortet, vielleicht auf einem anderen Gerät. Es wird nichts zweimal ausgeführt." },
  stumm: { code: "server_stumm", text: "Der Server hat nicht geantwortet. Es wurde nichts ausgeführt." },
});
const DAUER_REFUS_TEXT = Object.freeze({ 22023: "Das hat der Server nicht angenommen. Höchstens zwanzig Daueraufträge laufen gleichzeitig.", 42501: "Dafür fehlt dir das Recht auf diesem Schirm." });
const SCHON_DAUER = Object.freeze({ code: "laeuft_schon", text: "Dieser Dauerauftrag läuft schon. Es wird kein zweiter angelegt." }); const SCHON_WACHE = Object.freeze({ code: "laeuft_schon", text: "Darauf achtet Wily schon. Es wird nichts doppelt notiert." });
const dauerRefus = (e) => (antwortFehlt(e) ? ANTWORT_FEHLT : { code: txt(e && e.code) || "server_stumm", text: DAUER_REFUS_TEXT[txt(e && e.code)] || "Der Server hat das nicht angenommen. Es wurde nichts gespeichert." });
/** Les veilles du serveur sur des faits (20261223304000) : leur mot, et l'écran où la personne les lit elle-même. */
export const WACHE_FAKT = Object.freeze({
  bestaetigung: { wort: "Bestätigung", schritt: "Der Server schaut alle fünf Minuten nach; deine Glocke klingelt einmal, sobald keine Antwort mehr fehlt" },
  nachweis: { wort: "Nachweis läuft ab", schritt: "Der Server schaut nach; deine Glocke klingelt einmal, sobald ein Nachweis neu in diese Frist kommt" },
  tuev: { wort: "TÜV läuft ab", schritt: "Der Server schaut nach; deine Glocke klingelt einmal, sobald ein TÜV neu in diese Frist kommt" },
  material: { wort: "Unter dem Mindestbestand", schritt: "Der Server schaut alle fünf Minuten nach; deine Glocke klingelt einmal, sobald ein Artikel neu darunter liegt" },
});
const WACHE_REFUS_TEXT = Object.freeze({ P0002: "Dazu steht nichts in den Daten. Es wurde nichts notiert.", PGRST202: "Darauf kann der Server noch nicht achten. Es wurde nichts notiert.",  22023: "Dieser Zeitpunkt liegt nicht in der Zukunft.", 42501: "Dafür fehlt dir das Recht.", 54000: "Wily achtet schon auf vierzig Dinge. Nimm zuerst etwas zurück.", 55000: "Der Server kann das gerade nicht beobachten. Es wurde nichts notiert." });
const wacheRefus = (e) => (antwortFehlt(e) ? ANTWORT_FEHLT : { code: txt(e && e.code) || "server_stumm", text: WACHE_REFUS_TEXT[txt(e && e.code)] || "Der Server hat das nicht angenommen. Es wurde nichts notiert." });
/** La migration n'est pas encore posée (PostgREST ne connaît pas la fonction). */
const fehltAmServer = (e) => ["PGRST202", "42883"].includes(txt(e && e.code));

// ---- ① les ordres permanents, sur le compte --------------------------------
export function dauerKonto({ rpc = standardRpc } = {}) {
  // 24.12 : sans réponse, la même demande une seconde fois ; le serveur reconnaît l'identifiant, rien ne se pose deux fois.
  const setzen = (a) => mitZweiterFrage(() => rpc("smart_dauerauftrag_setzen", { p_id: txt(a.id), p_satz: txt(a.satz), p_rhythmus: rhythmusLesen(a.rhythmus), p_stand: a.stand }));
  /** La même chose court-elle déjà ? Redire la phrase après une réponse perdue n'en pose pas une seconde. Pas de réponse : l'erreur remonte, rien ne part. */
  const schonDa = async (feld, gleich) => { let r = null; try { r = await rpc("josan_dauer_lage", {}); } catch (e) { if (antwortFehlt(e)) throw e; } return !!r && Array.isArray(r[feld]) && r[feld].some(gleich); };
  const klein = (t) => txt(t).replace(/\s+/g, " ").toLowerCase();
  return {
    /** Ordres et préparations en UNE lecture ; jette si le serveur se tait (l'écran dit « nicht gelesen »). */
    async lage() {
      const r = await rpc("josan_dauer_lage", {});
      if (!r || !Array.isArray(r.auftraege) || !Array.isArray(r.vorbereitungen)) throw new Error("josan_dauer_lage");
      return r;
    },
    /** `null` si c'est fait, sinon le refus à montrer. */
    async anlegen({ satz, rhythmus, id = null }) {
      const a = dauerauftragNeu({ satz, rhythmus });
      if (a.refus) return a.refus;
      try { if (await schonDa("auftraege", (x) => x && x.stand === DAUER_STAND.AKTIV && x.id !== (id || a.id) && klein(x.satz) === klein(a.satz) && rhythmusGleich(x.rhythmus, a.rhythmus))) return SCHON_DAUER; } catch { return NICHTS_OHNE_ANTWORT; }
      try { await setzen({ ...a, id: id || a.id }); dauerMelden(); return null; } catch (e) { return dauerRefus(e); }
    },
    async stand(a, stand) {
      if (!Object.values(DAUER_STAND).includes(stand)) return { code: "unbekannter_stand", text: "Unbekannter Stand: es wird nichts geändert." };
      try { await setzen({ ...a, stand }); dauerMelden(); return null; } catch (e) { return dauerRefus(e); }
    },
    /** Une veille (moment, ou LN attendu) : `null` si c'est noté, sinon le refus. */
    async wache(w) {
      const um = (t) => (t ? Date.parse(t) : null);
      try { if (await schonDa("wachen", (x) => x && x.art === w.art && x.id !== w.id && klein(x.satz) === klein(w.text) && um(x.faelligAm) === um(w.art === "zeit" ? w.am : x.faelligAm) && txt(x.baustelle) === txt(w.baustelle) && txt(x.kw) === txt(w.kw))) return SCHON_WACHE; } catch { return NICHTS_OHNE_ANTWORT; }
      if (WACHE_FAKT[w.art]) {
        try {
          const r = await mitZweiterFrage(() => rpc("josan_wache_fakt_setzen", { p_id: w.id, p_art: w.art, p_satz: w.text, p_suche: w.suche || null, p_kw: w.kw || null, p_tage: w.tage ?? null })); dauerMelden();
          return { ok: true, id: w.id, hinweis: r && Array.isArray(r.schon) && r.schon.length ? `Schon jetzt: ${r.schon.join(" · ")}` : null };
        } catch (e) { return wacheRefus(e); }
      }
      try { await mitZweiterFrage(() => rpc("josan_wache_setzen", { p_id: w.id, p_art: w.art, p_satz: w.text, p_faellig_am: w.am || null, p_baustelle: w.baustelle || null, p_kw: w.kw || null })); dauerMelden(); return null; } catch (e) { return wacheRefus(e); }
    },
    async wacheWeg(id) {
      try { let n = 1; const r = await mitZweiterFrage((k) => { n = k; return rpc("josan_wache_weg", { p_id: txt(id) }); }); dauerMelden(); if (n > 1 && r && r.zurueckgezogen === 0) return ANTWORT_FEHLT; return r && r.zurueckgezogen > 0 ? null : { code: "schon_vorbei", text: "Das ist schon vorbei oder zurückgenommen." }; } catch (e) { return wacheRefus(e); }
    },
    /** Le oui ou le non à une préparation : `null` = c'est à toi, sinon le refus (rien ne part). */
    async nehmen(v, ja) {
      const a = { p_dauerauftrag_id: txt(v.dauerauftragId), p_faellig_am: txt(v.faelligAm), p_ja: !!ja }; const k = `v:${a.p_dauerauftrag_id}:${a.p_faellig_am}:${ja ? 1 : 0}`;
      try { await mitRuf(k, (ruf) => rpc("josan_vorbereitung_nehmen", { ...a, p_ruf: ruf }), () => rpc("smart_vorbereitung_antworten", a)); dauerMelden(); return null; } catch (e) {
        dauerMelden(); return txt(e && e.code) === "P0002" ? NEHMEN_REFUS.schon : NEHMEN_REFUS.stumm;
      }
    },
    /** Le résultat ; un échec d'écriture n'annule rien, l'onglet dira « Ergebnis nicht gemeldet ». */
    async ausgang(v, ok, text = null) {
      try { await rpc("josan_vorbereitung_ausgang", { p_dauerauftrag_id: txt(v.dauerauftragId), p_faellig_am: txt(v.faelligAm), p_ok: !!ok, p_text: text }); } catch { /* dit par l'onglet */ }
      dauerMelden();
    },
  };
}

/**
 *  Les ordres que CET appareil tenait passent sur le compte, une fois. Ne passent que ceux de CETTE personne (nom noté dans l'ordre) et
 *  qui courent encore ; ceux du serveur priment (même identifiant). L'appareil garde sa copie, avec la marque de ce qui est passé.
 */
const rhythmusGleich = (a, b) => { const x = rhythmusLesen(a), y = rhythmusLesen(b); return !!x && !!y && ["taeglich", "wochentag", "uhrzeit"].every((k) => (x[k] ?? null) === (y[k] ?? null)); };
const NICHTS_OHNE_ANTWORT = Object.freeze({ code: "server_stumm", text: "Der Server hat nicht geantwortet. Es wurde nichts gespeichert." });   // seulement quand rien n'est parti
export const UMZUG_KEY = "josan:assistent:dauerauftraege:umgezogen";
export async function dauerUmziehen(speicher, serverListe, person, { rpc = standardRpc } = {}) {
  let alt, marke;
  try { alt = JSON.parse(speicher.getItem(DAUER_KEY) || "[]"); marke = JSON.parse(speicher.getItem(UMZUG_KEY) || "[]"); } catch { return { umgezogen: 0, offen: null }; }
  if (!Array.isArray(alt) || !Array.isArray(marke)) return { umgezogen: 0, offen: null };
  const da = new Set([...(serverListe || []).map((a) => txt(a.id)), ...marke.map(txt)]);
  const mein = alt.filter((a) => a && txt(a.id) && !da.has(txt(a.id)) && a.stand !== DAUER_STAND.BEENDET && rhythmusLesen(a.rhythmus) && txt(a.person) && txt(a.person) === txt(person));
  let n = 0;
  for (const a of mein) {
    try { await rpc("smart_dauerauftrag_setzen", { p_id: txt(a.id), p_satz: txt(a.satz), p_rhythmus: rhythmusLesen(a.rhythmus), p_stand: a.stand === DAUER_STAND.PAUSIERT ? DAUER_STAND.PAUSIERT : DAUER_STAND.AKTIV }); n += 1; marke.push(txt(a.id)); } catch { /* reste sur l'appareil, repris à la prochaine ouverture */ }
  }
  if (n) try { speicher.setItem(UMZUG_KEY, JSON.stringify(marke)); } catch { /* le serveur reconnaît l'identifiant */ }
  return { umgezogen: n, offen: mein.length - n };
}

// ---- ② la phrase « Jeden Freitag um 15 Uhr: … » -----------------------------
export const DAUER_TUER = "dauerAnlegen";
export const DAUER_WEG_TUER = "dauerBeenden";
export const DAUER_FEHLT = Object.freeze({ uhrzeit: "uhrzeit", ein_tag: "ein_tag", auftrag: "dauer_satz" });

/** Le befehl d'un ordre permanent dit en une phrase, ou `null`. Rien n'est posé avant le oui. AUS : `null`. */
export function dauerBefehl(satz) {
  if (!dauerKontoAn()) return null;
  const d = dauerAusSatz(satz);
  if (!d) return null;
  const titel = "Dauerauftrag anlegen";
  if (d.fehlt) return { auftrag: null, fehlt: [DAUER_FEHLT[d.fehlt]], titel, lesart: { roh: satz } };
  const w = rhythmusWorte(d.rhythmus);
  const schritt = "Den Dauerauftrag auf deinem Konto anlegen; Wily bereitet zur Zeit vor und wartet jedes Mal auf dein Ja";
  return {
    titel, fehlt: [], lesart: { roh: satz }, wartetAufJa: true, pruefungen: [],
    entwurf: { art: "dauer", zeilen: [["Auftrag", d.satz], ["Tag", w.tag], ["Uhrzeit", w.uhrzeit]] },
    auftrag: { id: "dauerauftrag-anlegen", titel, stufe: STUFE.VORBEREITEN,
      schritte: [{ porte: DAUER_TUER, args: { satz: d.satz, rhythmus: d.rhythmus }, text: schritt }], vorschau: [schritt, "Den Vorgang im Verlauf eintragen"] },
  };
}

export const WACHE_TUER = "josanWache";
export const WACHE_WEG_TUER = "josanWacheWeg";
export const wannWorte = (iso) => { const t = berlinTeile(new Date(iso)); const p = (n) => String(n).padStart(2, "0"); return t ? `${p(t.tag)}.${p(t.monat)}.${t.jahr}, ${p(t.stunde)}:${p(t.minute)} Uhr` : anzeigeTag(iso); };
/** « Erinnere mich … », « Sag mir, wenn der LN … da ist » : le befehl, ou `null` (une autre phrase). Rien n'est noté avant le oui. */
export function wacheBefehl(satz, { baustellen = [], stammdaten = null, jetzt = new Date() } = {}) {
  if (!dauerKontoAn()) return null;
  const d = satzAufDeutsch(satz, { namen: ((stammdaten && stammdaten.mitarbeiter) || []).map((m) => m && m.name), orte: baustellen });   // fr, en, tr, pl, ro : la même phrase en allemand
  let w = wacheAusSatz(d ? d.satz : satz, { baustellen, jetzt });
  // Une personne nommée devient son nom entier ; un prénom porté par deux n'est pas choisi.
  if (w && w.suche && (w.art === "bestaetigung" || w.art === "nachweis")) {
    const p = personenIm(w.suche, stammdaten);
    if (p.personen.length === 1) w = { ...w, suche: p.personen[0].name }; else if (w.art === "bestaetigung" || p.mehrdeutig.length) w = { ...w, fehlt: ["wache_person"] };
  }
  if (!w) return null;
  const titel = w.art === "zeit" ? "Dich erinnern" : "Dir Bescheid geben";
  if (w.fehlt) return { auftrag: null, fehlt: w.fehlt, titel, lesart: { roh: satz } };
  const f = WACHE_FAKT[w.art];
  const schritt = f ? f.schritt : w.art === "zeit" ? "Zur Zeit klingelt deine Glocke, auch wenn die App zu ist" : "Der Server schaut alle fünf Minuten nach; deine Glocke klingelt einmal, sobald er da ist";
  return {
    titel, fehlt: [], lesart: { roh: satz }, wartetAufJa: true, pruefungen: [],
    entwurf: { art: "wache", zeilen: f ? [["Worauf", f.wort], ["Für", w.suche || "alle"], ...(w.kw ? [["Woche", `KW ${w.kw}`]] : []), ...(w.tage != null ? [["Wie früh", `${w.tage} Tage vorher`]] : [])] : w.art === "zeit" ? [["Woran", w.text], ["Wann", wannWorte(w.am)]]
      : [["Worauf", "Leistungsnachweis"], ["Baustelle", w.baustelle || "jede"], ...(w.kw ? [["Woche", `KW ${w.kw}`]] : [])] },
    auftrag: { id: "josan-wache", titel, stufe: STUFE.VORBEREITEN, schritte: [{ porte: WACHE_TUER, args: { art: w.art, text: w.text, am: w.am || null, baustelle: w.baustelle || null, kw: w.kw || null, ...(f ? { suche: w.suche || null, tage: w.tage ?? null } : {}) }, text: schritt }],
      vorschau: [schritt, "Den Vorgang im Verlauf eintragen"] },
  };
}

/** Les portes que le compte ajoute au livre des ordres. AUS : `tueren` lui-même. */
export function mitKontoTueren(tueren, { rpc = standardRpc } = {}) {
  if (!tueren || typeof tueren !== "object" || !dauerKontoAn()) return tueren;
  const k = dauerKonto({ rpc });
  return {
    ...tueren,
    [DAUER_TUER]: async ({ satz, rhythmus } = {}) => {
      const id = dauerauftragNeu({ satz, rhythmus }).id;
      const refus = await k.anlegen({ satz, rhythmus, id });
      return refus ? { ok: false, refus } : { ok: true, id };
    },
    [WACHE_TUER]: async ({ art, text, am, baustelle, kw, suche, tage } = {}) => {
      const id = `w-${laufIdNeu().slice(5)}`; const refus = await k.wache({ id, art, text, am, baustelle, kw, suche, tage });
      if (refus && refus.ok) return refus;
      return refus ? { ok: false, refus } : { ok: true, id };
    },
    [WACHE_WEG_TUER]: async ({ ergebnis } = {}) => {
      const refus = await k.wacheWeg(ergebnis && ergebnis.id);
      return refus ? { ok: false, refus } : { ok: true };
    },
    [DAUER_WEG_TUER]: async ({ satz, rhythmus, ergebnis } = {}) => {
      if (!ergebnis || !ergebnis.id) return { ok: false, refus: { code: "ohne_id", text: "Dieser Dauerauftrag steht nicht in der Liste." } };
      const refus = await k.stand({ id: ergebnis.id, satz, rhythmus }, DAUER_STAND.BEENDET);
      return refus ? { ok: false, refus } : { ok: true };
    },
  };
}

// ---- ③ un ordre ne part qu'une fois, sur un seul appareil -------------------
/** Ces portes ne font qu'ouvrir un écran : rien à garder. */
const NUR_OEFFNEN = new Set(["gehZu", "logEreignis", "antragVorbereiten", "planSatz"]);
export const mussEinmal = (auftrag) => !!auftrag && (auftrag.schritte || []).some((s) => s && !NUR_OEFFNEN.has(s.porte));

export const laufIdNeu = () => `lauf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
/**
 *  LA PRISE SURVIT À UNE RÉPONSE PERDUE (24.12 ; migration 20261223308000). Le serveur avait pris l'ordre, la réponse s'est perdue : redemander
 *  disait « schon beantwortet », et l'ordre ne partait plus jamais. Chaque Ja porte un `ruf` : le même ruf, tant qu'aucun résultat n'est écrit,
 *  reçoit la même prise. Un autre appareil a un autre ruf : il lit « schon beantwortet ». Migration pas posée : la prise d'hier, demandée une fois.
 */
const RUFE = new Map();
/** Le jeton d'une prise sans réponse, pour la garder sur le téléphone (jaWarten1224.js), et l'y remettre. */
export const laufRuf = (schluessel, ruf = null) => { const k = `l:${txt(schluessel)}`; if (ruf) RUFE.set(k, ruf); return RUFE.get(k) || null; };
async function mitRuf(schluessel, neu, alt) {
  const ruf = RUFE.get(schluessel) || laufIdNeu(); RUFE.set(schluessel, ruf);
  let r; try { r = await mitZweiterFrage(() => neu(ruf)); } catch (e) { if (!fehltAmServer(e)) throw e; r = await alt(); }
  RUFE.delete(schluessel); return r;   // le serveur a répondu : ce ruf ne sert plus, un second clic ne reprend pas
}
/** `null` = cet appareil peut y aller ; sinon le refus à montrer, et rien ne part. */
export async function laufNehmen(schluessel, titel, { rpc = standardRpc } = {}) {
  if (!kontoHandelnAn() || !txt(schluessel)) return null;
  try {
    const a = { p_schluessel: txt(schluessel), p_titel: txt(titel).slice(0, 200) };
    const r = await mitRuf(`l:${a.p_schluessel}`, (ruf) => rpc("josan_lauf_nehmen_ruf", { ...a, p_ruf: ruf }), () => rpc("josan_lauf_nehmen", a));
    return r && r.genommen === true ? null : NEHMEN_REFUS.schon;
  } catch (e) { return fehltAmServer(e) ? null : NEHMEN_REFUS.stumm; }
}
/** Le résultat, à côté de la prise. Jamais bloquant. */
export async function laufMelden(schluessel, ok, text = null, { rpc = standardRpc } = {}) {
  if (!kontoHandelnAn() || !txt(schluessel)) return;
  try { await rpc("josan_lauf_melden", { p_schluessel: txt(schluessel), p_ok: !!ok, p_text: text }); } catch { /* la prise reste, sans résultat */ }
}

// ---- ④ le livre des ordres : ce qu'une ligne est vraiment -------------------
/** Un brouillon « wartet auf Ja » : il porte la phrase, jamais un geste. */
export const istEntwurfZeile = (a) => !!a && txt(a.stand) === "offen" && !a.geste && !!txt(a.frage);
/** Un ordre en train de courir (il est entré au livre avant de partir). */
export const istLaufZeile = (a) => !!a && txt(a.stand) === "offen" && !!a.geste && txt(a.geste.art) === "auftrag";

// ---- ⑤ « Mach das rückgängig », et la seconde message (§15 réponse 10) ------
/** « Mach das rückgängig », während Wily den Auftrag noch ausführt (S1 26.12). */
export const LAEUFT_NOCH = "Der Auftrag läuft noch. Sag es gleich noch einmal, dann nehme ich ihn zurück.";
export const NICHTS_ZURUECK = Object.freeze({ code: "nichts_zurueck", text: "In diesem Gespräch gibt es nichts, was Wily zurücknehmen kann." });
const ZURUECK = /^(bitte\s+)?((?:(?:das\s+war\s+(?:falsch|ein\s+fehler|quatsch|verkehrt|nicht\s+richtig)|falsch|halt|nee?|nein|ups|doch\s+nicht)[,.!\s]+)?(?:(?:mach|mache|nimm|hol)\s+(?:das|es|(?:die|den)\s+letzten?\s+(?:karte|änderung|eintrag))\s+(?:bitte\s+|wieder\s+)*(?:rückgängig|zurück|weg))|(mach|mache|nimm)\s+(das|es|den\s+letzten\s+(auftrag|schritt|vorschlag))\s+(bitte\s+)?(wieder\s+)?(rückgängig|rueckgaengig|zurück|zurueck)(\s+bitte)?|rückgängig(\s+machen)?|annule(\s+(ça|cela))?|cofnij(\s+to)?|anulează(\s+asta)?|geri\s+al|undo(\s+(that|this|it))?)\s*[.!]*$/iu;
export const willZurueck = (satz) => ZURUECK.test(txt(satz));

/**
 *  Un message parti ne s'efface pas : après le retour en arrière, une SECONDE nouvelle est préparée pour chaque personne prévenue, avec
 *  son texte visible, et elle attend son propre oui. `null` : rien à dire, ou clé AUS.
 */
export function gegenAuftrag(x) {
  if (!x || !x.zurueck || !kontoHandelnAn()) return null;
  const gesendet = ((x.lauf && x.lauf.rueckgaengig) || []).filter((s) => s && s.porte === "sende" && s.args && txt(s.args.an));
  if (!gesendet.length) return null;
  const titel = "Zweite Nachricht senden";
  const g = x.gegen;
  const weg = g && (g.bericht || []).find((b) => ["gescheitert", "unklar", "wartet"].includes(b.stand));
  return {
    id: "gegenmeldung", titel, stufe: STUFE.AUSFUEHREN,
    schritte: gesendet.map((s, i) => ({ porte: "sende", text: titel,
      args: { id: `josan-ruecknahme:${txt(x.laufId) || txt(x.id)}:${i}`, an: txt(s.args.an), typ: "mitteilung", titel: "Rücknahme", text: `Bitte nicht mehr beachten: „${txt(s.args.text) || txt(s.args.titel) || txt(s.args.betreff)}“` } })),
    vorschau: [titel], refus: x.gegenRefus || null,
    gesendet: g ? { ok: !!g.ok, offen: laufOffen(g), grund: g.ok ? null : (weg && weg.refus && weg.refus.text) || (g.refus && g.refus.text) || null } : null,
  };
}

/** « Sag mir jeden Tag um 7 Uhr: Wer fehlt heute? » : ein Dauerauftrag, auch mit Fragezeichen. Nur mit Uhrzeit, Doppelpunkt und Rhythmus. */
export const dauerFrage = (x) => { const q = txt(x), d = /\d\s*(?:uhr)?\s*:\s+\S/iu.test(q) && dauerKontoAn() ? dauerAusSatz(q) : null; return !!(d && d.rhythmus); };
