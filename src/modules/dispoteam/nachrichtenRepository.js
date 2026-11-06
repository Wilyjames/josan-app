// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE DIREKTNACHRICHTEN (state:dispomsgs).
//  Dieselbe Liste wie der Showroom. Jede Schreibung in der File des
//  Schlüssels (seriellesRepository) : frisch lesen, den Unterschied schreiben —
//  nie mehr die ganze Liste aus einem alten Bild.
//
//  05.11.2026 · GATE SWEEP — DIE VIERZEHN ROTEN DIESES MAGASINS (Inhaber :
//  « tout ceci doit être 100 % grün », und auf die Frage nach dem Recht :
//  « Poser torWache(nachrichten) »).
//   · GOOD / WRONG ACTOR : die Garde des Bereichs `nachrichten` (roles.js,
//     Standard = ALLE Profile). Niemand verliert den Zugang ; was die
//     Geschäftsführung in den Schreibrechten zurücknimmt, gilt jetzt auch hier.
//   · AUDIT : jede Geste trägt ihre Zeile im Verlauf — NIE der Text. Das
//     Gespräch bleibt « zwischen euch beiden » (DispoTeamPanel) : der Verlauf
//     nennt Kennung, Art und Zahl, nicht den Inhalt. `gelesen` bleibt still
//     (Q8 : eine Lesung ist kein Akt).
//   · DOUBLE CLICK : `aufgabeVermerken` schreibt nicht ein zweites Mal, was
//     schon vermerkt ist.
//   · RÜCKWEG : `zuruecknehmen` — der Absender nimmt seine Nachricht zurück,
//     MIT Grund ; die Blase bleibt, geleert und als zurückgenommen markiert
//     (wie der Chat, chat/repository.js `nachrichtZuruecknehmen`), und die
//     Glocke beim Empfänger wird zurückgezogen.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { praesenzJetzt } from "./praesenzSpeicher.js";
import {
  NACHRICHTEN_KEY, kontoIdVon, nachrichtBauen, gelesenSetzen, nachrichtenZusammenfuehren,
  aufgabeVermerkt, dmGlocke, istVon, em, abgleichZahlen,
} from "./logic.js";

const lies = async () => { const l = await sGet(NACHRICHTEN_KEY, []); return Array.isArray(l) ? l : []; };

/** Die Zeile im Verlauf — best-effort : ein stummes Journal lässt die Geste
 *  nicht scheitern (dasselbe Wort wie nachfassenRepository.js `spure`). */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "nachrichten", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[dispoteam] Verlauf", err); }
}

/** Die Konten, die die Glocke einer Nachricht erreicht hat (toIds, sonst der
 *  Kanal der Präsenz) — dieselbe Rechnung für Senden und Zurücknehmen. */
function glockenKonten(m) {
  const praesenz = praesenzJetzt();
  return [...new Set([...(m.toIds || []), ...(m.to || []).map((an) => kontoIdVon(praesenz, an))].filter(Boolean))];
}

const _nachrichtenRoh = {
  /** Eine neue Direktnachricht (Nachricht oder Empfehlung) anhängen, dann die
   *  Glocke an das Konto des Empfängers — aus der Adressierung (toIds) oder,
   *  für einen Eintrag ohne id, aus dem Kanal der Präsenz (praesenzSpeicher.js).
   *  Rendet { nachricht, liste, glocke }.
   *  @rueckweg zuruecknehmen */
  async senden(eingabe) {
    const m = nachrichtBauen(eingabe);
    const alt = await lies();
    const schon = alt.find((x) => x && x.id === m.id) || null;
    if (schon) return { nachricht: schon, liste: alt, glocke: false, wiederholung: true };
    const liste = [...alt, m];
    await sSet(NACHRICHTEN_KEY, liste);
    await spure({ aktion: "dispo_nachricht_gesendet", akteur: m.fromName || m.from || null, ref: m.id,
      details: { art: m.art || "nachricht", an: (m.toIds || m.to || []).length, datei: !!m.dateiId, bezug: !!m.bezug } });
    let glocke = false;
    try {
      // Über das Konto adressiert (toIds, aus state:dispoprofiles) : die Glocke
      // findet den Empfänger auch, wenn er gerade nicht verbunden ist.
      for (const konto of glockenKonten(m)) {
        const n = dmGlocke(m, konto);
        if (n) { await notificationsRepository.sende(n); glocke = true; }
      }
    } catch (e) { console.warn("[dispoteam] Glocke", e); }   // die Glocke ist best-effort : die Nachricht steht
    return { nachricht: m, liste, glocke };
  },
  /** Meinen gelesen-Vermerk auf diese Ids setzen. `ich` : Adresse oder { email, id }.
   *  Eine Lesequittung : sie geht nicht in den Verlauf (Q8). */
  async gelesen(ich, ids) {
    const alt = await lies();
    const neu = gelesenSetzen(alt, ich, ids);
    if (neu.every((m, i) => m === alt[i])) return { gesetzt: false, liste: alt };
    await sSet(NACHRICHTEN_KEY, neu);
    return { gesetzt: true, liste: neu };
  },
  /** Der Showroom (App.jsx `setDispoMsgs`) : der Unterschied alt → neu auf
   *  die frische Serverliste. Rendet die zusammengeführte Liste. */
  async uebernehmen(alt, neu) {
    const server = await lies();
    const zus = nachrichtenZusammenfuehren(server, alt, neu);
    if (JSON.stringify(zus) === JSON.stringify(server)) return zus;
    await sSet(NACHRICHTEN_KEY, zus);
    await spure({ aktion: "dispo_nachrichten_uebernommen", vorher: String(server.length), nachher: String(zus.length),
      details: abgleichZahlen(server, zus) });
    return zus;
  },
  /** Die Empfehlung trägt die Aufgabe, die aus ihr wurde. */
  async aufgabeVermerken(id, aufgabeId) {
    const alt = await lies();
    const schon = alt.find((m) => m && m.id === id) || null;
    if (schon && schon.aufgabe && schon.aufgabe.id === clean(aufgabeId)) return { gesetzt: false, liste: alt };
    const neu = aufgabeVermerkt(alt, id, aufgabeId);
    await sSet(NACHRICHTEN_KEY, neu);
    await spure({ aktion: "dispo_empfehlung_als_aufgabe", ref: clean(id), nachher: clean(aufgabeId) || null });
    return { gesetzt: true, liste: neu };
  },
  /** Der ABSENDER nimmt seine Nachricht zurück — mit Grund. Die Blase bleibt,
   *  geleert, als zurückgenommen markiert ; die Glocke beim Empfänger geht.
   *  Rendet { gesetzt, liste } oder { verboten } (wie der Chat : das Fenster
   *  liest den Refus, ohne zu fallen). */
  async zuruecknehmen(id, ich, { grund = "" } = {}) {
    if (!clean(grund)) return { verboten: "grund" };
    const alt = await lies();
    const m = alt.find((x) => x && x.id === clean(id)) || null;
    if (!m) return { verboten: "unbekannt" };
    if (!istVon(m, ich)) return { verboten: "nicht_absender" };
    if (m.zurueckgezogen) return { gesetzt: false, liste: alt };
    const jetzt = new Date().toISOString();
    const leer = { ...m, text: "", titel: "", dateiId: null, dateiName: null, bezug: null,
      zurueckgezogen: true, zurueckgezogenAm: jetzt, zurueckgezogenVon: em((ich && ich.email) || ich) || null };
    const neu = alt.map((x) => (x === m ? leer : x));
    await sSet(NACHRICHTEN_KEY, neu);
    await spure({ aktion: "dispo_nachricht_zurueckgenommen", akteur: m.fromName || m.from || null, ref: m.id,
      grund: clean(grund), vorher: String(String(m.text || "").length), nachher: "0",
      details: { art: m.art || "nachricht", datei: !!m.dateiId } });
    try { for (const konto of glockenKonten(m)) await notificationsRepository.zurueckziehen("dm:" + m.id + ":konto:" + konto); }
    catch (e) { console.warn("[dispoteam] Glocke zurück", e); }   // die Rücknahme steht, auch wenn die Glocke bleibt
    return { gesetzt: true, liste: neu };
  },
};

// DIE GARDE (05.11.2026, Inhaber) : der Bereich `nachrichten` der Matrix
// (roles.js — Standard : alle Profile). Der Schlüssel hat weitere Schreiber
// ohne Tor (Showroom-Spiegel) : die Server-Matrix nimmt ihn deshalb NICHT
// auf (_matrix-aus-dem-code.js : nur wenn ALLE Schreiber durch ein Tor gehen)
// — dieses Tor fügt kein Server-Recht hinzu, es prüft das vorhandene.
export const dispoNachrichtenRepository = seriellesRepository(NACHRICHTEN_KEY, _nachrichtenRoh, {
  wache: torWache("nachrichten"),
});

export const _fuerBank = { _nachrichtenRoh };
