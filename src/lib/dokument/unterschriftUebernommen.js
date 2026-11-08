// ============================================================
//  K4-SIGNATUR · 30.10.2026 (HOTFIX r363.1, Koordinator #43 6520666634 /
//  6520671591) — EINE UNTERSCHRIFT GILT ERST ALS GESPEICHERT, WENN DER SERVER
//  SIE TRÄGT.
//
//  GEMESSEN (PGlite, alle Migrationen, supabase.js + storage.js + ablage.js
//  echt : src/__tests__/k4/signatur-speichern-pglite.test.js). Die Wache des
//  Mitarbeiterkontos (trg_15, `app_state_ma_dokumente`) lehnt eine Änderung,
//  die sie nicht als eigene erkennt, NICHT ab : sie näht die Liste ohne sie
//  wieder zusammen, und `dokument_setzen` antwortet « ok ». So verschwand die
//  Unterschrift des Bauüberwachers auf dem Gerät der Sakra (maId leer), und
//  ebenso die eigene Unterschrift eines Kontos, dessen Fiche der Server unter
//  einer anderen Kennung führt als das Gerät. Das Gerät sagte « gespeichert »,
//  die Glocke ging an den LN-Manager, der Server behielt « gesendet ».
//
//  DIE REGEL. Nach dem Schreiben eines Mitarbeiter-Geräts (eigene Zone oder
//  Kundenmodus) wird der Katalog EINMAL frisch gelesen. Fehlt die eben
//  gesetzte Unterschrift dort, sagt die Tür es mit einem deutschen Satz statt
//  « gespeichert », und es bleibt nichts in der Warteschlange hängen.
//  Steht die Schreibung noch in der Warteschlange (kein Netz), wird nicht
//  geprüft : dann gilt die Regel von L6 (« nicht bestätigt », `wartetAufNetz`).
//  Dispo-Konten werden nicht geprüft : ihre Wache (trg_16) lehnt mit 42501 ab,
//  sie näht nichts still um.
// ============================================================

export const UNTERSCHRIFT_NICHT_UEBERNOMMEN = "unterschrift_nicht_uebernommen";
export const UNTERSCHRIFT_NICHT_UEBERNOMMEN_TEXT =
  "Die Unterschrift wurde vom Server nicht übernommen und ist NICHT gespeichert. "
  + "Bitte auf Papier unterschreiben lassen und den Leistungsnachweis-Manager informieren.";

const txt = (v) => String(v == null ? "" : v).trim();
// K1-BAU-SIGNATUR (Koordinator 22:06Z) : ein Konto ohne Akte am Server (Person
// `ohneAkte`, unterschriftKennung.js) bekommt den Grund statt des allgemeinen Satzes.
export const UNTERSCHRIFT_OHNE_AKTE_TEXT = "Dein Konto ist keinem Mitarbeiter-Datensatz zugeordnet. Bitte Büro informieren. "
  + "Die Unterschrift ist NICHT gespeichert; der Strich bleibt auf diesem Gerät.";

/** Prüft dieses Gerät nach dem Schreiben ? Mitarbeiter-Gerät (eigene Zone)
 *  oder Kundenmodus : nur dort kann die Wache still umnähen. */
export function mussPruefen({ person = null, kundenModus = null } = {}) {
  if (kundenModus) return true;
  return txt(person && person.drole) === "mitarbeiter";
}

/** Dieselbe Unterschrift (Zone, Name, Zeit, Ereignis) im Dokument ? */
export function traegtUnterschrift(dok, u) {
  const liste = dok && Array.isArray(dok.unterschriften) ? dok.unterschriften : [];
  return liste.some((x) => x && x.zone === u.zone && txt(x.name) === txt(u.name) && txt(x.zeit) === txt(u.zeit)
    && txt(x.ereignisId) === txt(u.ereignisId));
}

/**
 *  Nach `sSet` : `null` (übernommen, oder noch unterwegs) oder `{ refus }`.
 *  `lies` liest den Katalog frisch, `wartet` sagt, ob die Schlüssel-Schreibung
 *  noch in der Warteschlange steht.
 */
export async function uebernahmePruefen({ id, u, person = null, kundenModus = null, lies, wartet, vormerken = null }) {
  if (!mussPruefen({ person, kundenModus })) return null;
  try { if (wartet()) { if (typeof vormerken === "function") { try { vormerken(); } catch { /* Merkzettel voll */ } } return null; } } catch { return null; }   // K1-BAU-SIGNATUR : hängt sie in der Warteschlange, wird sie nach dem Nachsenden geprüft (unterschriftNachpruefen.js)
  let liste;
  try { liste = await lies(); } catch { return null; }   // Lesefehler : die Schreibung ist durch, L6 sagt den Rest
  const dok = Array.isArray(liste) ? liste.find((d) => d && d.id === id) : null;
  if (dok && traegtUnterschrift(dok, u)) return null;
  return {
    refus: {
      code: UNTERSCHRIFT_NICHT_UEBERNOMMEN, text: person && person.ohneAkte ? UNTERSCHRIFT_OHNE_AKTE_TEXT : UNTERSCHRIFT_NICHT_UEBERNOMMEN_TEXT,
      ...(person && person.ohneAkte ? { ohneAkte: true } : {}),
      zone: u.zone, name: u.name, gespeichert: false,
    },
  };
}
