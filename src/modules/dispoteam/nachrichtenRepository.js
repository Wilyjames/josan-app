// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE DIREKTNACHRICHTEN (state:dispomsgs).
//  Dieselbe Liste wie der Showroom. Jede Schreibung in der File des
//  Schlüssels (seriellesRepository) : frisch lesen, den Unterschied schreiben —
//  nie mehr die ganze Liste aus einem alten Bild.
//
//  06.11.2026 · h2-bis (277441862, 05.11) PORTÉ SUR CETTE STRUCTURE — Inhaber :
//  « Poser torWache(nachrichten) » :
//   · GARDE : torWache("nachrichten") (roles.js, Standard = alle Profile) ;
//     was die Geschäftsführung zurücknimmt, gilt auch hier.
//   · AUDIT : senden, uebernehmen (Showroom), aufgabeVermerken, zuruecknehmen
//     tragen ihre Zeile im Verlauf — nie der Text ; `gelesen` bleibt still (Q8).
//   · DOUBLE CLICK : dieselbe Id zweimal = eine Nachricht, eine Glocke
//     (`wiederholung`) ; dieselbe Aufgabe zweimal = eine Schreibung.
//   · RÜCKWEG : `zuruecknehmen` — nur der Absender, MIT Grund ; die Blase bleibt,
//     geleert und markiert ; die Glocke beim Empfänger wird zurückgezogen.
// ============================================================
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { DEMO, sGet, sSet, seriellesRepository, kontoAktuell } from "../../lib/storage.js";
import { rpcAusDiff } from "./dispomsgsGarde.js";
import { notificationsRepository } from "../notifications/repository.js";
import { koordinationRepository } from "../koordination/repository.js";
import { praesenzJetzt } from "./praesenzSpeicher.js"; import { glockeHintergrundAn, imHintergrund } from "./glockeHintergrund.js";   // n°106 : la cloche en tâche de fond (clé AUS)
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import {
  NACHRICHTEN_KEY, kontoIdVon, nachrichtBauen, gelesenSetzen, nachrichtenZusammenfuehren,
  aufgabeVermerkt, nachrichtAlsAufgabe, dmGlocke, kennungen, geplant, antwortSetzen, antwortenGesehen, aufgabeErledigtSetzen, istVon, vorname,
  abgleichZahlen, em,
} from "./logic.js";
import { zuzustellen, zugestelltSetzen, reaktionUmschalten, reaktionGlocke, reaktionGlockeId, meineReaktionen, meinSchluessel } from "./modern.js";

/** 06.11 · Teil 4.4 — die Glocke einer Reaktion (« Reaktion von <Name>: 👍 »).
 *  Entscheidung Proprietaire (06.11) : AN, und sie geht wie jede Glocke auch als Push
 *  (die bestehende Kette ; ohne Push ginge es nur mit einer Änderung am Server).
 *  EINE Zeile je (Nachricht, Reagierender) ; nur an den Autor ; nie an mich selbst ;
 *  zurückgenommen, wenn ich keine Reaktion mehr auf der Nachricht habe. */
export const REAKTION_GLOCKE = true;

/** 06.11.2026 · Der Verlauf : WER hat WELCHE Art gesendet, beantwortet,
 *  abgehakt — nie der Text, nie die Antwort selbst. Best-effort. */
// Forme objet `spure({ aktion: "…" })` : le balayage K-1676 lit le code à l'appel (aktionen-balayage.js).
async function spure(e) {
  try { await ohneWarten(logEreignis({ domaene: "dispoteam", ...e })); } catch { /* Verlauf best-effort */ }
}
/** Die Konten der Empfänger : toIds, sonst die Präsenz. */
const konten = (m) => { const p = praesenzJetzt(); return [...(m.toIds || []), ...(m.to || []).map((an) => kontoIdVon(p, an))]; };
/** Die Glocke an die Konten (toIds, sonst Präsenz). Rendet true, wenn eine ging. */
async function glocken(m, konten, opt) {
  let glocke = false;
  for (const konto of new Set([...konten].filter(Boolean))) {
    const n = dmGlocke(m, konto, opt);
    if (n) { try { await notificationsRepository.sende(n); glocke = true; } catch (e) { console.warn("[dispoteam] Glocke an", konto, e); } }   // A9 : ein Fehler überspringt die nächsten Empfänger nicht
  }
  return glocke;
}

const lies = async () => { const l = await sGet(NACHRICHTEN_KEY, []); return Array.isArray(l) ? l : []; };

/** Die Glocken-Ids einer Nachricht (für das Zurückziehen). */
const glockenIds = (m) => [...new Set(konten(m).filter(Boolean))].map((k) => dmGlocke(m, k)).filter(Boolean).map((n) => n.id);

/** Die Schreibung des Unterschieds alt → neu : in der Demo der Abgleich auf die
 *  Serverliste ; sonst die Gesten des Servers (20261106150400). Ohne Verlauf :
 *  den trägt die Geste, die schreibt. */
async function schreiben(alt, neu, ich = null) {
  if (DEMO) {
    const server = await lies();
    const zus = nachrichtenZusammenfuehren(server, alt, neu);
    if (JSON.stringify(zus) !== JSON.stringify(server)) await sSet(NACHRICHTEN_KEY, zus);
    return zus;
  }
  // 20261106150400 : der Server nimmt nur die Gesten — der Unterschied wird zu Gesten,
  // die Zeile selbst schreibt keine Sitzung mehr. Was keine Geste ausdrückt : abgewiesen.
  const aufrufe = rpcAusDiff(alt, neu, ich || await sitzungsIch());
  for (const [name, args] of aufrufe) await dispoRpc(name, args);
  return lies();
}

const _nachrichtenRoh = {
  /** Eine neue Direktnachricht (Nachricht oder Empfehlung) anhängen, dann die
   *  Glocke an das Konto des Empfängers — aus der Adressierung (toIds) oder,
   *  für einen Eintrag ohne id, aus dem Kanal der Präsenz (praesenzSpeicher.js).
   *  Rendet { nachricht, liste, glocke }. */
  async senden(eingabe) {
    const { aufgabeFuer = null, ...rest } = eingabe || {};
    const m = nachrichtBauen(rest);
    const alt = await lies();
    // h2-bis · DOUBLE CLICK : dieselbe Id ein zweites Mal — nichts geschrieben, keine zweite Glocke.
    const schon = alt.find((x) => x && x.id === m.id) || null;
    if (schon) return { nachricht: schon, liste: alt, glocke: false, wiederholung: true };
    // 06.11 (relecture P2C, mn2) : der Unterschied (eine Nachricht mehr), nie die ganze Liste aus diesem Bild.
    const liste = await schreiben(alt, [...alt, m], { email: m.from, id: m.fromId });
    let glocke = false;
    try {
      // Über das Konto adressiert (toIds, aus state:dispoprofiles) : die Glocke
      // findet den Empfänger auch, wenn er gerade nicht verbunden ist.
      // 06.11 · Teil C : eine GEPLANTE Erinnerung geht JETZT an den Server, mit
      // `sichtbarAb` — Glocke und Push erst zur Zeit (Spalte sichtbar_ab, push-uhr).
      if (glockeHintergrundAn()) { glocke = "hintergrund"; imHintergrund(() => glocken(m, konten(m)), "[dispoteam] Glocke"); } else glocke = await glocken(m, konten(m));   // n°106 : AUS = la prod
    } catch (e) { console.warn("[dispoteam] Glocke", e); }   // die Glocke ist best-effort : die Nachricht steht
    await spure({ aktion: "dispo_nachricht_gesendet", ref: m.id, details: { art: m.art || "nachricht", dringend: !!m.dringend } });
    // 06.11 (relecture P2C, MJ2) : die Aufgabe entsteht EINMAL, HIER, beim Senden, durch den Geber
    // (koordinationRepository, clientRequestId « dm-aufg-<id> » : idempotent). Der Empfänger legt nie eine an.
    if (m.art === "aufgabe" && aufgabeFuer) {
      try {
        const t = await koordinationRepository.todoSpeichern(nachrichtAlsAufgabe(m, aufgabeFuer));
        const v = await _nachrichtenRoh.aufgabeVermerken(m.id, t && t.id);
        return { nachricht: m, liste: v.liste, glocke, aufgabe: t };
      } catch (e) { console.warn("[dispoteam] Aufgabe beim Senden", e); return { nachricht: m, liste, glocke, aufgabeFehler: true }; }
    }
    return { nachricht: m, liste, glocke };
  },
  /** Meinen gelesen-Vermerk auf diese Ids setzen. `ich` : Adresse oder { email, id }. */
  async gelesen(ich, ids, kollege = null) {
    const alt = await lies();
    // 06.11 : die Antworten auf meine Fragen in diesem Faden gelten als gesehen.
    const neu = gelesenSetzen(kollege ? antwortenGesehen(alt, ich, kollege) : alt, ich, ids);
    if (neu.every((m, i) => m === alt[i])) return { gesetzt: false, liste: alt };
    return { gesetzt: true, liste: await schreiben(alt, neu, ich) };   // mn2 : der Unterschied
  },
  /** Der Showroom (App.jsx `setDispoMsgs`) : der Unterschied alt → neu auf
   *  die frische Serverliste. Rendet die zusammengeführte Liste. */
  async uebernehmen(alt, neu, ich = null) {
    const vorher = await lies();
    const zus = await schreiben(alt, neu, ich);
    if (JSON.stringify(zus) !== JSON.stringify(vorher)) {
      await spure({ aktion: "dispo_nachrichten_uebernommen", ref: null, details: abgleichZahlen(vorher, zus), vorher: String(vorher.length), nachher: String(zus.length) });
    }
    return zus;
  },
  /** h2-bis · RÜCKWEG : der ABSENDER nimmt seine Nachricht zurück — mit Grund.
   *  Die Blase bleibt, geleert, als zurückgenommen markiert ; die Glocke beim
   *  Empfänger geht. Rendet { gesetzt, liste } oder { verboten } (das Fenster
   *  liest den Refus, ohne zu fallen). Der Grund geht in den Verlauf, nie der Text. */
  async zuruecknehmen(id, ich, { grund = "" } = {}) {
    if (!clean(grund)) return { verboten: "grund" };
    const alt = await lies();
    const m = alt.find((x) => x && x.id === clean(id)) || null;
    if (!m) return { verboten: "unbekannt" };
    if (!istVon(m, ich)) return { verboten: "nicht_absender" };
    if (m.zurueckgezogen) return { gesetzt: false, liste: alt };
    const leer = { ...m, ...(m.art === "audio" ? { art: "nachricht" } : {}), audio: null, zitat: null, verweis: null, reaktionen: {}, text: "", titel: "", dateiId: null, dateiName: null, bezug: null,   // m-c : wie der Server (150400), nichts bleibt lesbar
      zurueckgezogen: true, zurueckgezogenAm: new Date().toISOString(), zurueckgezogenVon: em((ich && ich.email) || ich) || null };
    const zus = await schreiben(alt, alt.map((x) => (x === m ? leer : x)), ich);
    await spure({ aktion: "dispo_nachricht_zurueckgenommen", ref: m.id, details: { art: m.art || "nachricht", datei: !!m.dateiId }, grund: clean(grund), vorher: String(String(m.text || "").length), nachher: "0" });
    try { const ids = glockenIds(m); if (ids.length) await notificationsRepository.zurueckziehenAlle(ids); }
    catch (e) { console.warn("[dispoteam] Glocke zurück", e); }   // die Rücknahme steht, auch wenn die Glocke bleibt
    return { gesetzt: true, liste: zus };
  },
  /** 06.11 · Teil 4.1 : « zugestellt » — der EMPFÄNGER vermerkt, dass ein Gerät
   *  sie bekommen hat. EINE gebündelte Schreibung je Öffnen oder Empfang, über
   *  den Unterschied ; nichts zuzustellen → keine Schreibung. */
  async zustellen(ich, jetzt = new Date().toISOString()) {
    const alt = await lies();
    const ids = zuzustellen(alt, ich);
    if (!ids.length) return { gesetzt: false, liste: alt };
    const zus = await schreiben(alt, zugestelltSetzen(alt, ich, ids, jetzt), ich);
    return { gesetzt: true, liste: zus, zahl: ids.length };
  },
  /** 06.11 · Teil 4.4 : meine Reaktion umschalten (ein zweiter Klick nimmt sie). */
  async reagieren(id, emoji, ich) {
    const alt = await lies();
    const neu = reaktionUmschalten(alt, id, emoji, ich);
    const m = neu.find((x) => x && x.id === id);
    if (!m || m === alt.find((x) => x && x.id === id)) return { gesetzt: false, liste: alt };
    const zus = await schreiben(alt, neu, ich);
    const vorher = ((alt.find((x) => x && x.id === id) || {}).reaktionen || {})[emoji] || [];
    const dazu = ((m.reaktionen || {})[emoji] || []).length > vorher.length;
    if (REAKTION_GLOCKE && !istVon(m, ich)) { const laeute = async () => {   // n°106 : le corps de la cloche, attendu (AUS) ou en tâche de fond (AN)
      try {
        const autor = m.fromId || kontoIdVon(praesenzJetzt(), m.from);
        const von = meinSchluessel(ich);
        const noch = meineReaktionen(m, ich);
        if (autor && dazu) {
          const n = reaktionGlocke(m, emoji, autor, vorname(ich && ich.name, ich && ich.email), von, ich);
          if (n) await notificationsRepository.sende(n);   // dieselbe Id : ein anderes Emoji ersetzt (Upsert)
        } else if (autor && !noch.length) {
          await notificationsRepository.zurueckziehenAlle([reaktionGlockeId(m, von, autor)]);
        } else if (autor && noch.length) {
          const n = reaktionGlocke(m, noch[noch.length - 1], autor, vorname(ich && ich.name, ich && ich.email), von, ich);
          if (n) await notificationsRepository.sende(n);
        }
      } catch (e) { console.warn("[dispoteam] Glocke Reaktion", e); }
    }; if (glockeHintergrundAn()) imHintergrund(laeute, "[dispoteam] Glocke Reaktion"); else await laeute(); }
    await spure({ aktion: "dispo_reaktion", ref: id, details: { art: "reaktion" } });
    return { gesetzt: true, liste: zus };
  },
  /** 06.11 · Der Empfänger beantwortet eine Frage — eine Antwort, änderbar,
   *  bis der Fragende sie gesehen hat. Die Glocke geht an den Fragenden. */
  async antworten(id, wert, wer) {
    const alt = await lies();
    const neu = antwortSetzen(alt, id, wert, wer);
    const m = neu.find((x) => x && x.id === id);
    if (!m || m === alt.find((x) => x && x.id === id)) return { gesetzt: false, liste: alt };
    const zus = await schreiben(alt, neu, wer);
    try {
      await glocken(m, [m.fromId, kontoIdVon(praesenzJetzt(), m.from)], { art: "antwort", wer: vorname(wer && wer.name, wer && wer.email) });
    } catch (e) { console.warn("[dispoteam] Glocke", e); }
    await spure({ aktion: "dispo_frage_beantwortet", ref: id, details: { art: "frage" } });
    return { gesetzt: true, liste: zus };
  },
  /** 06.11 · Der Empfänger hakt die Aufgabe ab — der Absender sieht es in der Blase. */
  async aufgabeErledigt(id, wer = null) {
    const alt = await lies();
    // 06.11 (relecture P2C, mn10) : nur der Empfänger oder der Geber hakt ab.
    const m = alt.find((x) => x && x.id === id);
    if (!m || !wer || !(istVon(m, wer) || [m.toIds || [], m.to || []].flat().map((x) => String(x).toLowerCase()).some((x) => kennungen(wer).includes(x)))) {
      return { gesetzt: false, liste: alt };
    }
    const zus = await schreiben(alt, aufgabeErledigtSetzen(alt, id), wer);
    await spure({ aktion: "dispo_aufgabe_erledigt", ref: id, details: { art: "aufgabe" } });
    return { gesetzt: true, liste: zus };
  },
  /** 06.11 · Der Absender sagt eine noch geplante Erinnerung ab (nur seine). */
  async erinnerungAbsagen(id, ich) {
    const alt = await lies();
    const m = alt.find((x) => x && x.id === id);
    if (!m || !geplant(m) || !istVon(m, ich)) return { gesetzt: false, liste: alt };
    const zus = await schreiben(alt, alt.filter((x) => x !== m), ich);
    // Teil C : die geplante Glocke zieht der bestehende Rückzug zurück (notify, aktion zurueckziehen).
    try {
      const ids = [...new Set(konten(m).filter(Boolean))].map((k) => dmGlocke(m, k)).filter(Boolean).map((n) => n.id);
      if (ids.length) await notificationsRepository.zurueckziehenAlle(ids);
    } catch (e) { console.warn("[dispoteam] Glocke zurückziehen", e); }
    await spure({ aktion: "dispo_erinnerung_abgesagt", ref: id, details: { art: "erinnerung" } });
    return { gesetzt: true, liste: zus };
  },
  /** 06.11 · Eine Aufgabe von jemandem, der keine geben darf : nur vermerkt. */
  async aufgabeAbgelehnt(id) { await spure({ aktion: "aufgabe_abgelehnt", ref: id, details: { art: "aufgabe" } }); return { gesetzt: false }; },
  /** Die Empfehlung trägt die Aufgabe, die aus ihr wurde. */
  async aufgabeVermerken(id, aufgabeId) {
    const alt = await lies();
    // h2-bis · DOUBLE CLICK : dieselbe Aufgabe ein zweites Mal — keine Schreibung.
    const schon = alt.find((m) => m && m.id === id) || null;
    if (schon && schon.aufgabe && schon.aufgabe.id === clean(aufgabeId)) return { gesetzt: false, liste: alt };
    const zus = await schreiben(alt, aufgabeVermerkt(alt, id, aufgabeId));   // 06.11 : der Unterschied, nie die ganze Liste
    await spure({ aktion: "dispo_empfehlung_als_aufgabe", ref: clean(id), details: null, nachher: clean(aufgabeId) || null });
    return { gesetzt: true, liste: zus };
  },
};

// 06.11 · Lot dispomsgs-garde (20261106150400) : die Torwache steht auf dem SERVER —
// trg_00_dispomsgs_garde weist jedes direkte Schreiben der Zeile ab, nur die Gesten
// dispo_nachricht_* (Absender = auth.uid(), Vermerke nur für sich) schreiben. Kein
// neues Recht : lesen und schreiben bleiben bei schreiben.nachrichten (die Disposition).
// Die frühere Regel « ne change aucun droit d'accès » ist hier aufgehoben — Entscheid der
// Koordination (06.11, von Proprietaire übertragen) : das direkte Schreiben zurückzunehmen ist
// eine Sicherheitskorrektur ; das MA-Lesen war in der Prod (S1 EIN) schon zu, 150400 macht
// es nur strukturell.
// Die File (sSeriell) bleibt : eine Geste nach der anderen.
// h2-bis (Inhaber 05.11) : die Garde des Bereichs `nachrichten` (roles.js, Standard :
// alle Profile) — sie fügt kein Recht hinzu, sie prüft das vorhandene. Lesen und
// Zustellen sind Gesten im Hintergrund : ohne das Recht still übersprungen.
export const dispoNachrichtenRepository = seriellesRepository(NACHRICHTEN_KEY, _nachrichtenRoh, {
  wache: torWache("nachrichten"), still: ["gelesen", "zustellen"],
});

export const _fuerBank = { _nachrichtenRoh };

/** Wer schreibt, wenn der Aufrufer es nicht sagt (Showroom über App.jsx setDispoMsgs,
 *  aufgabeVermerken) : das Konto der Sitzung, die Adresse aus der Präsenz oder der Sitzung. */
async function sitzungsIch() {
  const id = kontoAktuell();
  const p = (praesenzJetzt().personen || []).find((x) => x && id && x.kontoId === id);
  if (p && p.email) return { id, email: p.email };
  try {
    const { supabase } = await import("../../supabase.js");
    const { data } = await supabase.auth.getSession();
    const u = data && data.session && data.session.user;
    return { id: id || (u && u.id) || "", email: (u && u.email) || "" };
  } catch { return { id: id || "", email: "" }; }
}

/** M4 (relecture P4) : un appel RPC du Dispo-Team (ex. dispo_status_setzen) — jamais en démo. */
export async function dispoRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Nicht gespeichert");
  return data;
}
