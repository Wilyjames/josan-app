// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE DIREKTNACHRICHTEN (state:dispomsgs).
//  Dieselbe Liste wie der Showroom. Jede Schreibung in der File des
//  Schlüssels (seriellesRepository) : frisch lesen, den Unterschied schreiben —
//  nie mehr die ganze Liste aus einem alten Bild.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { notificationsRepository } from "../notifications/repository.js";
import { praesenzJetzt } from "./praesenzSpeicher.js";
import {
  NACHRICHTEN_KEY, kontoIdVon, nachrichtBauen, gelesenSetzen, nachrichtenZusammenfuehren,
  aufgabeVermerkt, dmGlocke,
} from "./logic.js";

const lies = async () => { const l = await sGet(NACHRICHTEN_KEY, []); return Array.isArray(l) ? l : []; };

const _nachrichtenRoh = {
  /** Eine neue Direktnachricht (Nachricht oder Empfehlung) anhängen, dann die
   *  Glocke an das Konto des Empfängers — aus der Adressierung (toIds) oder,
   *  für einen Eintrag ohne id, aus dem Kanal der Präsenz (praesenzSpeicher.js).
   *  Rendet { nachricht, liste, glocke }. */
  async senden(eingabe) {
    const m = nachrichtBauen(eingabe);
    const alt = await lies();
    const liste = alt.some((x) => x && x.id === m.id) ? alt : [...alt, m];
    if (liste !== alt) await sSet(NACHRICHTEN_KEY, liste);
    let glocke = false;
    try {
      // Über das Konto adressiert (toIds, aus state:dispoprofiles) : die Glocke
      // findet den Empfänger auch, wenn er gerade nicht verbunden ist.
      const praesenz = praesenzJetzt();
      const konten = new Set([...(m.toIds || []), ...m.to.map((an) => kontoIdVon(praesenz, an))].filter(Boolean));
      for (const konto of konten) {
        const n = dmGlocke(m, konto);
        if (n) { await notificationsRepository.sende(n); glocke = true; }
      }
    } catch (e) { console.warn("[dispoteam] Glocke", e); }   // die Glocke ist best-effort : die Nachricht steht
    return { nachricht: m, liste, glocke };
  },
  /** Meinen gelesen-Vermerk auf diese Ids setzen. `ich` : Adresse oder { email, id }. */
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
    if (JSON.stringify(zus) !== JSON.stringify(server)) await sSet(NACHRICHTEN_KEY, zus);
    return zus;
  },
  /** Die Empfehlung trägt die Aufgabe, die aus ihr wurde. */
  async aufgabeVermerken(id, aufgabeId) {
    const neu = aufgabeVermerkt(await lies(), id, aufgabeId);
    await sSet(NACHRICHTEN_KEY, neu);
    return { gesetzt: true, liste: neu };
  },
};

// KEINE Garde hier, und das ist Absicht : `state:dispomsgs` wurde bis heute
// ohne Torwache geschrieben (Showroom, `spiegelSchreiben`) und steht in keiner
// Zeile der Server-Matrix. Eine Garde machte daraus eine Zeile
// (state:dispomsgs | nachrichten, _matrix-aus-dem-code.js) — ein NEUES Recht
// auf einen alten Schlüssel. Inhaber : « ne change aucun droit d'accès ».
// Die File (sSeriell) bleibt : sie allein beseitigt das Überschreiben.
export const dispoNachrichtenRepository = seriellesRepository(NACHRICHTEN_KEY, _nachrichtenRoh);

export const _fuerBank = { _nachrichtenRoh };
