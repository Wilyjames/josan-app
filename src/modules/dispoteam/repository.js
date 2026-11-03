// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE ZWEI MAGAZINE, JE IN DER FILE IHRES SCHLÜSSELS.
//
//  `state:dispopraesenz` : Schlag / Abschied / Lesen (TTL 90 s, Takt 30 s).
//  `state:dispomsgs`     : Senden, Gelesen, Zusammenführen (Showroom), Aufgabe.
//  Beide unter `seriellesRepository` (lib/storage.js) : jede Schreibung liest
//  den Server FRISCH in der File des Schlüssels und schreibt den Unterschied —
//  nie mehr die ganze Liste aus einem alten Bild (der Showroom verlor so eine
//  Nachricht, wenn zwei gleichzeitig schrieben). Garde der PRÄSENZ :
//  `nachrichten` (roles.js, SCHREIB_BEREICHE — Standard : alle Profile) ; der
//  Schlag ist eine Hintergrund-Geste (`still`) : ohne Recht still übersprungen.
//  Die Nachrichten behalten ihr Recht von gestern (keine Garde, siehe unten).
//
//  Nur die DISPOSITION schlägt : die Komponente, die den Takt hält, wird nur
//  in der Dispo-Schale montiert (App.jsx, Kopfleiste) — nie bei einem MA.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { sitzungsKennung } from "../../data/repositories/planung.js";
import { praesenzLesen } from "./praesenzLesen.js";
import { PRAESENZ_KEY, praesenzNachSchlag, praesenzNachAbschied } from "./logic.js";
// Die Nachrichten wohnen in ihrer EIGENEN Datei (ohne Torwache) : die Matrix aus
// dem Code (_matrix-aus-dem-code.js) gibt den Bereich einer Garde allen
// Schlüsseln der Datei — `state:dispomsgs` bekäme sonst ein neues Recht.
export { dispoNachrichtenRepository } from "./nachrichtenRepository.js";

const _praesenzRoh = {
  /** Mein Schlag. `ich` = { email, name, drole, kontoId }. Schreibt nur, wenn
   *  sich etwas geändert hat oder der Eintrag bald abläuft. */
  async schlagen(ich) {
    const sz = sitzungsKennung();
    const alt = (await sGet(PRAESENZ_KEY, {})) || {};
    const { wert, geaendert } = praesenzNachSchlag(alt, sz, ich, Date.now());
    if (!geaendert) return { gesetzt: false, unveraendert: true, wert: alt };
    await sSet(PRAESENZ_KEY, wert);
    return { gesetzt: true, sitzung: sz, wert };
  },
  /** Ich gehe : meine Sitzung fällt sofort, ohne auf den TTL zu warten. */
  async verlassen() {
    const sz = sitzungsKennung();
    const alt = (await sGet(PRAESENZ_KEY, {})) || {};
    const { wert, geaendert } = praesenzNachAbschied(alt, sz, Date.now());
    if (!geaendert) return { gesetzt: false, unveraendert: true };
    await sSet(PRAESENZ_KEY, wert);
    return { gesetzt: true };
  },
  /** Lesen — rein, außerhalb der File. */
  async lesen() { return praesenzLesen(); },
};

export const dispoPraesenzRepository = seriellesRepository(PRAESENZ_KEY, _praesenzRoh, {
  nurLesen: ["lesen"], wache: torWache("nachrichten"), still: ["schlagen", "verlassen"],
});

export const _fuerBank = { _praesenzRoh };
