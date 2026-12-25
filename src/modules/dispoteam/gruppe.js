// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE GRUPPE « Dispo » (Client).
//  Ein fester Faden für die ganze Disposition. Der Server (Migration
//  20261106150100) hält Nachrichten, Vermerke, Reaktionen und « stumm » ; er
//  prüft die Mitgliedschaft und setzt den Absender aus auth.uid(). Die Demo
//  spielt DIESELBEN Funktionen im Speicher des Tabs (MEM), ohne Netz.
//  Hier : die Form der Nachrichten (wie die Direktnachrichten, damit Blase,
//  Reaktionen, Zitat, Audio dieselben bleiben), die Haken der Gruppe, die
//  Liste « Gelesen von / Zugestellt an », die Zahl der Ungelesenen.
// ============================================================
import { DEMO, sGet, sSet } from "../../lib/storage.js"; import { rpcFehler } from "../../lib/netzAusfall.js"; import { mitLetztemStand } from "../../lib/letzterStand1225.js"; import { dispoGruppeSeit } from "../chat/gruppeSeit.js";
import { kommWelt } from "../../lib/demo/kommWelt.js";   // 08.11 KOMM-DESIGN-2 : monde « komm » (DEV)
import { personName } from "../../lib/roles.js";
import { em, kennungen, istTestkonto, uhrzeit, verweisNorm, TITEL_MAX } from "./logic.js";

export const GRUPPE_ID = "gruppe:dispo";
export const GRUPPE_NAME = "Dispo";
/** KOMM-12 : le nom AFFICHÉ du groupe tant que personne ne l'a changé — « Dispo » est son nom INTERNE
 *  (GRUPPE_ID = "gruppe:dispo") et, dans la liste, un groupe de Team s'appelle déjà « Dispo ». */
export const GRUPPE_ANZEIGE = "Ganzes Team";
/** Was im Gruppen-Faden geschrieben werden kann (Proprietaire : Text, Emojis, Reaktionen, Antworten, Audio). */
// Décision coordination 06.11 : Nachricht, Sprachnachricht, Empfehlung, Verweis — jamais Aufgabe, Frage, Erinnerung
// (non proposées au composer ; refusées par dispo_gruppe_senden, 20261106150100).
export const GRUPPE_ARTEN = Object.freeze(["nachricht", "audio", "empfehlung", "verweis"]);
const DEMO_KEY = "demo:dispogruppe";
const liste = (x) => (Array.isArray(x) ? x : []);
const clean = (s) => String(s == null ? "" : s).trim();

/** Die Mitglieder : aktive Dispo-Konten, kein Testkonto — aus der Server-Lesung, sonst (Demo) aus dem Register. */
export function mitgliederAus({ mitglieder = null, konten = null, dispoProfiles = {} } = {}) {
  const roh = Array.isArray(mitglieder) ? mitglieder
    : Array.isArray(konten) ? konten.filter((k) => k && k.aktiv !== false)
    : Object.values(dispoProfiles || {}).map((p) => ({ id: p && (p.id || p.kontoId), email: p && p.email, name: p && p.name, drole: p && p.drole }));
  const aus = new Map();
  for (const m of roh) {
    const email = em(m && m.email), id = em(m && m.id);
    if (!email || istTestkonto(email)) continue;
    aus.set(id || email, { id: id || null, email, name: personName(email, null, clean(m.name)), drole: clean(m && m.drole) });
  }
  return [...aus.values()];
}
const schluesselVon = (m) => em(m && (m.id || m.email));

// m5 : liste blanche du contenu (même liste que dispo_gruppe_senden, 20261106150100) — jamais Absender,
// Vermerke, Reaktionen ou Name aus dem Inhalt.
// 08.11 KOMM-DESIGN-6 : + l'API e de B.k7-s (team-dispo-server-k7.md) — frage `antworten`, aufgabe `faellig`, erinnerung `sichtbarAb`,
// `dringend` sur toute art. Tant que le serveur ne les rend pas, ils sont absents : la bulle reste une Nachricht (rien de faux).
const INHALT_KEYS = Object.freeze(["text", "art", "titel", "verweis", "zitat", "audio", "antworten", "faellig", "sichtbarAb", "dringend"]);
const inhaltKeys = (x) => {
  const aus = {};
  if (x && typeof x === "object") for (const k of INHALT_KEYS) if (x[k] !== undefined) aus[k] = x[k];
  return aus;
};
/** Die Server-Antwort → Nachrichten in der Form der Direktnachrichten. */
export function gruppeNormalisieren(roh, dispoProfiles = {}) {
  const r = roh && typeof roh === "object" ? roh : {};
  const mitglieder = mitgliederAus({ mitglieder: r.mitglieder, dispoProfiles });
  const jeId = new Map(mitglieder.map((m) => [m.id || m.email, m]));
  const zugestellt = {}, gelesen = {}, reaktionen = {};
  for (const v of liste(r.vermerke)) {
    const k = em(v.p);
    (zugestellt[v.n] = zugestellt[v.n] || {})[k] = v.z;
    if (v.g) (gelesen[v.n] = gelesen[v.n] || {})[k] = v.g;
  }
  for (const x of liste(r.reaktionen)) {
    const rr = (reaktionen[x.n] = reaktionen[x.n] || {});
    (rr[x.e] = rr[x.e] || []).push(em(x.p));
  }
  const weg = new Set(liste(r.nachrichten).filter((n) => n && n.id && n.zurueckgezogen_am).map((n) => n.id));   /* rev B5 : ein Zitat auf eine zurückgenommene Nachricht verliert ihren Text */ const nachrichten = liste(r.nachrichten).filter((n) => n && n.id && !n.zurueckgezogen_am).map((n) => {
    const i = inhaltKeys(n.inhalt);
    const von = jeId.get(em(n.von));
    return {
      ...i, ...(i.zitat && weg.has(i.zitat.id) ? { zitat: { ...i.zitat, text: "Nachricht zurückgezogen", weg: true } } : {}), id: n.id, gruppe: GRUPPE_ID, fromId: em(n.von), from: von ? von.email : "", fromName: von ? von.name : personName("", null, ""),
      to: [], ts: n.ts, readBy: [],
      ...(zugestellt[n.id] ? { zugestellt: zugestellt[n.id] } : {}), ...(gelesen[n.id] ? { gelesenAm: gelesen[n.id] } : {}),
      ...(reaktionen[n.id] ? { reaktionen: reaktionen[n.id] } : {}),
      // 260970 : `erledigt` (le mien) à côté d'inhalt, seulement sur une Erinnerung vivante — passé tel quel s'il est booléen, sinon absent.
      ...(typeof n.erledigt === "boolean" ? { erledigt: n.erledigt } : {}),
    };
  }).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  return { nachrichten, mitglieder, stumm: !!r.stumm, profil: gruppeProfil(r.gruppe) };
}

/** KOMM-12 (ordre de Proprietaire : photo et nom d'un groupe) — le profil du groupe Dispo.
 *  Le serveur ne le rend QUE si 20261109100000 est posée ; sans elle on garde le nom d'avant,
 *  aucune photo, et personne ne peut l'ouvrir : l'écran marche exactement comme avant. */
export function gruppeProfil(roh) {
  const g = roh && typeof roh === "object" ? roh : null;
  const txt = (x, max) => String(x == null ? "" : x).trim().slice(0, max);
  return {
    name: txt(g && g.name, 80) || GRUPPE_ANZEIGE,
    beschreibung: txt(g && g.beschreibung, 500),
    bild: g && typeof g.bild === "string" && g.bild.startsWith("data:image/") ? g.bild : null,
    darfVerwalten: !!(g && g.darf_verwalten),
    vomServer: !!g,
  };
}

/** Die anderen Mitglieder (ohne den Autor). */
const andere = (m, mitglieder) => liste(mitglieder).filter((x) => !kennungen({ email: m.from, id: m.fromId }).some((k) => k === x.id || k === x.email));
const hat = (karte, x) => !!(karte && ((x.id && karte[x.id]) || karte[x.email]));

/** Die Haken der Gruppe : 1 gesendet ; 2 grau, wenn ALLE es haben ; 2 blau, wenn ALLE es gelesen haben. */
export function gruppeHaken(m, mitglieder) {
  const a = andere(m, mitglieder);
  if (!a.length) return "gesendet";
  if (a.every((x) => hat(m.gelesenAm, x))) return "gelesen";
  return a.every((x) => hat(m.zugestellt, x) || hat(m.gelesenAm, x)) ? "zugestellt" : "gesendet";
}

/** « Gelesen von » / « Zugestellt an » / « noch nicht » — mit Namen und Uhrzeit. */
export function gruppeInfo(m, mitglieder) {
  const a = andere(m, mitglieder);
  const zeit = (karte, x) => (karte && ((x.id && karte[x.id]) || karte[x.email])) || null;
  const gelesen = a.filter((x) => zeit(m.gelesenAm, x)).map((x) => ({ name: x.name, am: zeit(m.gelesenAm, x) }));
  const zugestellt = a.filter((x) => !zeit(m.gelesenAm, x) && zeit(m.zugestellt, x)).map((x) => ({ name: x.name, am: zeit(m.zugestellt, x) }));
  const offen = a.filter((x) => !zeit(m.gelesenAm, x) && !zeit(m.zugestellt, x)).map((x) => ({ name: x.name }));
  const zeilen = (l) => l.map((x) => x.name + (x.am ? " " + uhrzeit(x.am) : "")).join(", ");
  return { gelesen, zugestellt, offen, text: [gelesen.length ? "Gelesen von " + zeilen(gelesen) : "", zugestellt.length ? "Zugestellt an " + zeilen(zugestellt) : "",
    offen.length ? "Noch nicht bei " + offen.map((x) => x.name).join(", ") : ""].filter(Boolean).join(" · ") };
}

const vonMir = (m, ich) => kennungen(ich).some((k) => k === em(m.fromId) || k === em(m.from));
const meinVermerk = (karte, ich) => kennungen(ich).some((k) => karte && karte[k]);
/** Ungelesen in der Gruppe (für die Pastille — auch, wenn stumm). */
export const gruppeUngelesen = (msgs, ich) => liste(msgs).filter((m) => !vonMir(m, ich) && !meinVermerk(m.gelesenAm, ich)).length;
/** Was ICH noch als zugestellt / gelesen vermerken muss. */
export const gruppeZuzustellen = (msgs, ich) => liste(msgs).filter((m) => !vonMir(m, ich) && !meinVermerk(m.zugestellt, ich) && !meinVermerk(m.gelesenAm, ich)).map((m) => m.id);
export const gruppeZuLesen = (msgs, ich) => liste(msgs).filter((m) => !vonMir(m, ich) && !meinVermerk(m.gelesenAm, ich)).map((m) => m.id);

/** Wer schreibt gerade in der Gruppe (nicht ich) : Namen. */
export function gruppeSchreibt(signale, mitglieder, ich, jetzt = Date.now(), ausMs = 6000) {
  const me = kennungen(ich);
  return liste(mitglieder).filter((x) => !me.includes(x.id) && !me.includes(x.email)).filter((x) => {
    const s = (signale || {})[x.id || x.email];
    return !!s && s.an === GRUPPE_ID && jetzt - Number(s.ts || 0) < ausMs;
  }).map((x) => x.name);
}

/** 06.11 (relecture finale m4) : l'id d'un envoi reste LA MÊME tant que le brouillon ne change
 *  pas — un nouvel essai après une réponse perdue ne double pas le message (le serveur :
 *  on conflict do nothing). `merker` = { id, schluessel } (un useRef) ; `inhalt` = ce qui part ;
 *  après un succès : `merker.id = null`. */
export function stabileId(merker, inhalt, neu) {
  const k = JSON.stringify(inhalt == null ? null : inhalt);
  if (!merker.id || merker.schluessel !== k) { merker.id = neu(); merker.schluessel = k; }
  return merker.id;
}

/** Der Inhalt, wie er zum Server geht : nie Absender-Felder (der Server nimmt auth.uid()). */
export function gruppeInhalt({ text = "", art = "nachricht", zitat = null, audio = null, titel = "", verweis = null, dringend = false } = {}) {
  let t = clean(text); if (t.length > 4000) throw new Error("Nachricht zu lang");   // rev F2 (P087) : nie still abschneiden — wie ein Direkt-Nachricht (logic.js nachrichtFehler)
  if (!GRUPPE_ARTEN.includes(art)) throw new Error("In der Gruppe nicht möglich");
  if (art === "nachricht" && !t) throw new Error("Nachricht eingeben");
  const v = art === "verweis" ? verweisNorm(verweis) : null;
  if (art === "empfehlung" && !clean(titel)) throw new Error("Titel der Empfehlung fehlt");
  if (art === "verweis" && !v) throw new Error("Verweis wählen");
  if (art === "verweis" && !t) t = "Verweis: " + v.label;
  const aus = { text: t };
  if (art === "empfehlung") aus.titel = clean(titel).slice(0, TITEL_MAX);
  if (v) aus.verweis = v;
  if (art !== "nachricht") aus.art = art;
  if (zitat && clean(zitat.id)) aus.zitat = { id: clean(zitat.id), name: clean(zitat.name).includes("@") ? "" : clean(zitat.name).slice(0, 80), text: clean(zitat.text).slice(0, 120) };
  if (art === "audio" && audio) aus.audio = audio; if (dringend === true) aus.dringend = true;   // 11.11 (Audit K1) : « Dringend » im Ganzen Team ging verloren — der Server nimmt es seit 20261108260500 (nur true)
  return aus;
}

// ------------------------------------------------------------
//  Das Magazin : Server (RPC) oder Demo (MEM) — dieselben fünf Gesten.
// ------------------------------------------------------------
const demoLesen = async () => { const d = await sGet(DEMO_KEY, null); const kw = kommWelt(); if (kw && !(d && typeof d === "object")) return kw.gruppe; return d && typeof d === "object" ? d : { nachrichten: [], vermerke: [], reaktionen: [], stumm: {} }; };
const demo = {
  /** KOMM-12 · en démo le profil vit dans le même magasin, et tout le monde peut l'ouvrir. */
  async profilSetzen(_ich, { name = null, beschreibung = null, bild = null, bildSetzen = false } = {}) {
    const d = await demoLesen();
    const alt = d.gruppe && typeof d.gruppe === "object" ? d.gruppe : {};
    const g = {
      name: name == null ? alt.name || GRUPPE_ANZEIGE : String(name).trim().slice(0, 80) || alt.name || GRUPPE_ANZEIGE,
      beschreibung: beschreibung == null ? alt.beschreibung || null : String(beschreibung).trim().slice(0, 500) || null,
      bild: bildSetzen ? bild || null : alt.bild || null,
      darf_verwalten: true,
    };
    await sSet(DEMO_KEY, { ...d, gruppe: g });
    return g;
  },
  async lesen(ich, dispoProfiles) {
    const d = await demoLesen();
    const mitglieder = mitgliederAus({ dispoProfiles }).map((m) => ({ id: m.id || m.email, email: m.email, name: m.name, drole: m.drole }));
    if (!ich || istTestkonto(ich.email)) return null;
    return { ...d, mitglieder, stumm: !!(d.stumm || {})[schluesselVon(ich)], gruppe: d.gruppe || { name: GRUPPE_ANZEIGE, beschreibung: null, bild: null, darf_verwalten: true } };
  },
  async senden(ich, id, inhalt) {
    const d = await demoLesen();
    if (d.nachrichten.some((n) => n.id === id)) return { id, neu: false };
    const k = schluesselVon(ich), jetzt = new Date().toISOString();
    await sSet(DEMO_KEY, { ...d, nachrichten: [...d.nachrichten, { id, von: k, ts: jetzt, inhalt }], vermerke: [...d.vermerke, { n: id, p: k, z: jetzt, g: jetzt }] });
    return { id, neu: true };
  },
  async vermerken(ich, ids, gelesen) {
    const d = await demoLesen(), k = schluesselVon(ich), jetzt = new Date().toISOString();
    const v = d.vermerke.slice();
    for (const id of ids) {
      const i = v.findIndex((x) => x.n === id && x.p === k);
      if (i < 0) v.push({ n: id, p: k, z: jetzt, g: gelesen ? jetzt : null });
      else if (gelesen && !v[i].g) v[i] = { ...v[i], g: jetzt };
    }
    await sSet(DEMO_KEY, { ...d, vermerke: v });
  },
  async reagieren(ich, id, emoji) {
    const d = await demoLesen(), k = schluesselVon(ich);
    const da = d.reaktionen.some((x) => x.n === id && x.p === k && x.e === emoji);
    await sSet(DEMO_KEY, { ...d, reaktionen: da ? d.reaktionen.filter((x) => !(x.n === id && x.p === k && x.e === emoji)) : [...d.reaktionen, { n: id, p: k, e: emoji }] });
    return !da;
  },
  // 260970 en démo (monde komm) : MON « erledigt » d'une Erinnerung vivante.
  async erledigt(id) {
    const d = await demoLesen();
    const n = d.nachrichten.find((x) => x.id === id && x.inhalt && x.inhalt.art === "erinnerung" && x.erledigt === false);
    if (!n) return null;
    await sSet(DEMO_KEY, { ...d, nachrichten: d.nachrichten.map((x) => (x === n ? { ...x, erledigt: true } : x)) });
    return true;
  },
  async zurueckziehen(ich, id) { const d = await demoLesen(), k = schluesselVon(ich); await sSet(DEMO_KEY, { ...d, nachrichten: d.nachrichten.map((x) => (x.id === id && x.von === k && !x.zurueckgezogen_am ? { ...x, zurueckgezogen_am: new Date().toISOString() } : x)) }); },
  async stumm(ich, an) { const d = await demoLesen(); await sSet(DEMO_KEY, { ...d, stumm: { ...(d.stumm || {}), [schluesselVon(ich)]: !!an } }); return !!an; },
};
const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const r = await supabase.rpc(name, args);
  if (r.error) throw rpcFehler(r, "Gruppe nicht erreichbar");   // 25.12 : der Code und « Störung » gehen mit (Kopie des Geräts, Warteliste)
  return r.data;
};
const server = {
  lesen: (ich) => dispoGruppeSeit(rpc, (ich && (ich.id || ich.kontoId || ich.email)) || ""),   // SERVEUR RAPIDE : seulement ce qui a changé si le serveur le sait (20261110110900) ; sinon TEAM CONFORT 1 (sans la photo, 20261110111000), dispo_gruppe_lesen sinon
  senden: (_ich, id, inhalt) => rpc("dispo_gruppe_senden", { p_id: id, p_inhalt: inhalt }),
  vermerken: (_ich, ids, gelesen) => rpc("dispo_gruppe_vermerken", { p_ids: ids, p_gelesen: !!gelesen }),
  reagieren: (_ich, id, emoji) => rpc("dispo_gruppe_reagieren", { p_id: id, p_emoji: emoji }),
  stumm: (_ich, an) => rpc("dispo_gruppe_stumm_setzen", { p_stumm: !!an }),
  zurueckziehen: (_ich, id) => rpc("dispo_gruppe_zurueckziehen", { p_id: id }),   // KOMM-12 ③ : « Für alle löschen » (le serveur ne retire que MES messages)
  profilSetzen: (_ich, { name = null, beschreibung = null, bild = null, bildSetzen = false } = {}) =>
    rpc("dispo_gruppe_profil_setzen", { p_name: name, p_beschreibung: beschreibung, p_bild: bild, p_bild_setzen: !!bildSetzen }),
};
const weg = () => (DEMO ? demo : server);
/** Démo seulement (kommServer.gruppeErledigt dans le monde komm) : le serveur réel passe par dispo_gruppe_erledigt_setzen. */
export const gruppeDemoErledigt = (id) => (DEMO ? demo.erledigt(id) : Promise.resolve(null));   let leseFehler = false; /** 11.11 (Audit D3) : die LETZTE Lesung ist an einem Fehler gescheitert (Netz, Server) — nicht « kein Mitglied » (null ohne Fehler). */ export const gruppeLeseFehler = () => leseFehler;

export const dispoGruppeRepository = {
  /** { nachrichten, mitglieder, stumm } — oder null (kein Mitglied, oder die Migration fehlt noch). */
  async lesen(ich, dispoProfiles = {}) {
    try { const r = await (DEMO ? demo.lesen(ich, dispoProfiles) : mitLetztemStand("team", () => server.lesen(ich, dispoProfiles))); leseFehler = false; return r ? gruppeNormalisieren(r, dispoProfiles) : null; }
    catch (e) { console.warn("[dispoteam] Gruppe lesen", e); leseFehler = true; return null; }
  },
  /** KOMM-12 · nom, description et photo du groupe Dispo. Rend le profil normalisé. */
  async profilSetzen(ich, aenderung) {
    if (!ich || istTestkonto(ich.email)) throw new Error("Testkonten nehmen nicht am Dispo-Team teil");
    return gruppeProfil(await weg().profilSetzen(ich, aenderung));
  },
  async senden(ich, id, eingabe) {
    if (!ich || istTestkonto(ich.email)) throw new Error("Testkonten nehmen nicht am Dispo-Team teil");
    return weg().senden(ich, id, gruppeInhalt(eingabe));
  },
  /** Was gesendet würde, geprüft wie in `senden`. */
  inhalt(ich, eingabe) { if (!ich || istTestkonto(ich.email)) throw new Error("Testkonten nehmen nicht am Dispo-Team teil"); return gruppeInhalt(eingabe); },
  /** Der fertige Inhalt aus der Warteliste (chat/kanalWarten.js) : dieselbe Tür, dieselbe Id. */
  sendenRoh: (id, inhalt) => server.senden(null, id, inhalt),
  /** EINE Schreibung für alle Ids (zugestellt, oder gelesen). Nichts zu tun → nichts. */
  async vermerken(ich, ids, gelesen = false) { if (liste(ids).length) await weg().vermerken(ich, liste(ids), gelesen); },
  /** Meine Reaktion umschalten ; die Glocke NUR an den Autor (dieselben Regeln wie im Zweiergespräch :
   *  eine Zeile je (Nachricht, Reagierender), Rücknahme zieht zurück, nie an mich selbst). */
  async reagieren(ich, id, emoji, m = null) {
    const dazu = await weg().reagieren(ich, id, emoji);
    if (m && m.fromId && !kennungen(ich).includes(em(m.fromId))) {
      try {
        const { notificationsRepository } = await import("../notifications/repository.js");
        const { reaktionGlocke, reaktionGlockeId, meinSchluessel, reaktionUmschalten, meineReaktionen } = await import("./modern.js");
        const nachher = reaktionUmschalten([m], id, emoji, ich)[0];
        const noch = meineReaktionen(nachher, ich);
        const von = meinSchluessel(ich);
        if (noch.length) {
          const n = reaktionGlocke(m, dazu ? emoji : noch[noch.length - 1], m.fromId, personName(clean(ich.email), null, clean(ich.name)), von, ich);
          if (n) await notificationsRepository.sende({ ...n, ziel: { dispoTeam: GRUPPE_ID } });
        } else await notificationsRepository.zurueckziehenAlle([reaktionGlockeId(m, von, m.fromId)]);
      } catch (e) { console.warn("[dispoteam] Glocke Reaktion (Gruppe)", e); }
    }
    return dazu;
  },
  async stumm(ich, an) { return weg().stumm(ich, an); },
  async zurueckziehen(ich, id) { if (!ich || istTestkonto(ich.email)) throw new Error("Testkonten nehmen nicht am Dispo-Team teil"); return weg().zurueckziehen(ich, id); },
};
