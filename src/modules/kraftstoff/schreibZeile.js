// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — KRAFTSTOFF : DIE ZEILE STATT DES BLOBS.
//
//  Meldet die Domänen des Loses U5 beim KERN von K1-UMZUG-U1 an
//  (lib/schreibZeile.js, lib/storage.js zeilenTuerSetzen ; Server
//  kv_zeilen_setzen, Migration 20261031161100) — dieselbe Spezifikation wie
//  die Anmeldung in kv_zeilen_domaenen (Migrationen 2026103119xxxx_umzug_u5_*).
//  Je Domäne ein Schalter `read_from["schreib_zeile.<domaene>"] = "ein"`,
//  STANDARD AUS : ohne ihn schreibt sSet den ganzen Wert, byte-gleich wie heute.
//
//  ENTSCHIEDEN (Inhaber-Regel « die Variante, die das heutige Verhalten
//  behält ») : ein Browser, der den Schlüssel « en part » liest (Mitarbeiter,
//  window.storage.alsTeilGelesen), bleibt beim heutigen Weg
//  (app_state_eigen_schreiben) — die Tür des KERNS schreibt mit der RLS des
//  Aufrufers, und die Part ist nicht die ganze Zeile.
//
//  Alle Schreiber der Schlüssel gehen über sSet (kraftstoff/repository.js,
//  ln/managementRepository.js, legacy/App.jsx spiegelSchreiben, Demo nur
//  `demo:`) : die Tür in storage.js fängt sie alle. Geladen über
//  kraftstoff/repository.js (Ende der Datei), das App.jsx statisch lädt.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB } from "../../lib/storage.js";
import { zeileSchreibenAn, zeileSchreiben, ZEILEN_DOMAENEN } from "../../lib/schreibZeile.js";

const L = (teil) => ({ teil, pfad: teil, form: "liste" });

export const KRAFTSTOFF_ZEILEN = Object.freeze([
  { domaene: "fuelreq", re: /^state:fuelreq$/,
    // Je Zeile NUR die Teile ohne Regel über mehrere Einträge (Migration 20261031190300) :
    // chats (Nachricht anhängen ; liest nur die Transaktion, die nie entfernt wird) und
    // verbrauchRegeln (ein Wert, eine Zeile).
    teile: [L("chats"), { teil: "verbrauchRegeln", pfad: "verbrauchRegeln", form: "wert" }],
    // WRITE-SKEW (Deploy-Review KERN v2, 31.10. 11:07Z ; Koordinator an U5) : je Zeile kollidieren
    // nur GEMEINSAME Zeilen — eine Regel über MEHRERE Einträge schützte bisher nur das CAS des
    // Schlüssels. Diese Teile stehen deshalb NICHT in der Spezifikation : eine Geste, die einen davon
    // ändert, ist nicht je Zeile ausdrückbar (eintragAenderungenNachSpec → null) und geht auch bei
    // EIN den heutigen Weg (ganzer Wert, CAS des Schlüssels). Die Regeln (Inventar DELTA #36) :
    //   anfragen      clientRequestId einmal (einreichen) ; Wiederöffnen liest belege/transaktionen
    //   transaktionen eine je angenommener Anfrage (annehmen, Saldo über bewegungen)
    //   belege        Doppelbeleg-Sperre über alle belege (doppelTor) ; ein Beleg je Transaktion
    //   bewegungen    Saldo/Schuld = Summe über bewegungen ; storno_vorschuss(_storno) je refId einmal
    //   konten        Saldo je Mitarbeiter, aus bewegungen gerechnet
    //   lohnabzuege   ein « vorgeschlagen » je Mitarbeiter ; Bestätigen gedeckelt auf die Schuld
    //   rueckzahlungen eine « offen » je Anfrage (anfordern, wieder öffnen)
    //   belegverluste Prüfung über transaktionen/belege, bucht bewegungen
    //   doppelFreigaben / doppelVersuche  einmal verbraucht / ein offener Versuch je Schlüssel
    // Zurück auf Zeilen erst mit Prüfzeilen des KERNS (pruefen [{teil,id,alt}]).
    blobTeile: Object.freeze(["anfragen", "transaktionen", "belege", "bewegungen", "konten", "lohnabzuege",
      "rueckzahlungen", "belegverluste", "doppelFreigaben", "doppelVersuche"]) },
  // eine Zeile je Beleg (Schlüssel = Beleg-id) ; Schreiber : Leitstand-Zuordnung und LN-Management
  { domaene: "tankbelegzuordnung", re: /^state:tankbelegzuordnung$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
  // eine Zeile je Woche (Schlüssel = Woche) ; Schreiber : legacy/App.jsx spiegelSchreiben nach calcFuelWeek
  { domaene: "fuelwk", re: /^state:fuelwk$/, teile: [{ teil: "", pfad: null, form: "objekt" }] },
]);

/** Liest DIESER Browser den Schlüssel « en part » (Mitarbeiter) ? Im Zweifel ja. */
export function alsTeilGelesen(key) {
  try {
    const s = typeof window !== "undefined" ? window.storage : null;
    return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(key));
  } catch { return true; }
}

// Wie zeilenDomaeneAnmelden (lib/schreibZeile.js, KERN v2), dazu nur : ZEILE_BLOB (heutiger Weg) für einen
// Part-Leser (KERN v2 #43 6542276989, Punkt b « Teilsicht » : das Los schaltet für ihn ab ; an() kennt den Schlüssel nicht).
for (const d of KRAFTSTOFF_ZEILEN) {
  const spec = { domaene: d.domaene, teile: d.teile };
  ZEILEN_DOMAENEN.set(d.domaene, { domaene: d.domaene, re: d.re, teile: d.teile });
  zeilenTuerSetzen({
    domaene: d.domaene,
    passt: (key) => !String(key || "").startsWith("demo:") && d.re.test(String(key || "")),
    an: () => zeileSchreibenAn(d.domaene),
    schreiben: (key, wert, basis, ent) => (alsTeilGelesen(key) ? ZEILE_BLOB : zeileSchreiben(key, wert, basis, spec, ent)),
    nachsenden: (key, json, eintrag) => {
      if (!eintrag || typeof eintrag.zeileBasis !== "string" || alsTeilGelesen(key)) return ZEILE_BLOB;
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return zeileSchreiben(key, wert, basis, spec, null);
    },
  });
}
