// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Diagnose #43 6549525164) — DIE KENNUNG DES
//  UNTERSCHREIBENDEN KOMMT AUS DERSELBEN QUELLE WIE AM SERVER.
//
//  BEFUND. Auf dem Mitarbeiter-Gerät nahm die Mappe die `maId` über den Namen
//  (`maByName`, App.jsx). Der Server (`app_state_ma_akte`,
//  20261027035900_w4_rls_schreiben_eigene_eintraege.sql) nimmt sie über das
//  Profil: zuerst `profiles.mitarbeiter_id`, wenn diese Id in den Stammdaten
//  steht, dann den E-Mail-Treffer in den Stammdaten, sonst die rohe
//  `mitarbeiter_id`. Die MA-Wache (trg_15, 20261031099500…:80-86) behält nur
//  eine Unterschrift mit `maId` = Server-Id und entfernt jede andere still.
//  Für ein Konto, dessen Profil-Id nicht zum Namenstreffer passt, ging die
//  Unterschrift deshalb JEDES Mal verloren.
//
//  DIE REGEL. Dieselbe Reihenfolge wie der Server:
//    ① Profil-`mitarbeiter_id`, wenn sie in den Stammdaten steht;
//    ② E-Mail-Treffer in den Stammdaten (Groß-/Kleinschreibung egal);
//    ③ die rohe Profil-`mitarbeiter_id`;
//    ④ erst zuletzt der Namenstreffer (Gerät ohne Profil, Demo, geliehene
//       Ansicht) — das Verhalten von heute.
//  Kein Recht hängt daran: die Zone wird weiter über den Namen beurteilt
//  (`darfZoneUnterschreiben`), die Kennung wird nur mitgeschrieben.
// ============================================================
import { eigeneAkte } from "../profil-laden.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Die `maId`, unter der der Server dieses Konto führt — ohne Server-Aufruf.
 *  `konto` = das Profil ({ mitarbeiter_id, email }) oder `null`;
 *  `mitarbeiter` = `stammdaten.mitarbeiter`; `nameId` = Id des Namenstreffers.
 *  @returns {string|null} */
export function unterschriftMaId({ konto = null, mitarbeiter = null, nameId = null } = {}) {
  const mid = txt(konto && konto.mitarbeiter_id);
  const email = txt(konto && konto.email);
  if (mid || email) {
    const akte = eigeneAkte({ mitarbeiterId: mid, email, mitarbeiter: Array.isArray(mitarbeiter) ? mitarbeiter : [] });
    if (akte && txt(akte.id)) return txt(akte.id);
    // Der Server nimmt die Id auch dann, wenn die Akte keinen Namen trägt.
    const roh = Array.isArray(mitarbeiter) ? mitarbeiter.find((x) => x && mid && txt(x.id) === mid) : null;
    if (roh) return mid;
    const perMail = Array.isArray(mitarbeiter) && email
      ? mitarbeiter.find((x) => x && txt(x.email).toLowerCase() === email.toLowerCase()) : null;
    if (perMail && txt(perMail.id)) return txt(perMail.id);
    if (mid) return mid;
  }
  return txt(nameId) || null;
}

/** Die Person für die Unterschrift: dieselbe wie `person`, nur mit der
 *  Server-Kennung. Gleiche Kennung → dasselbe Objekt (keine neue Identität). */
export function unterschriftPerson(person, { konto = null, mitarbeiter = null } = {}) {
  if (!person || typeof person !== "object") return person;
  const maId = unterschriftMaId({ konto, mitarbeiter, nameId: person.maId });
  return txt(maId) === txt(person.maId) ? person : { ...person, maId };
}
