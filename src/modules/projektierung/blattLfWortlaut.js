// ============================================================
//  PROJEKTIERUNG · LE WORTLAUT IMPRIMÉ SUR LA FEUILLE DE LF-SIGNALISIERUNG
//
//  Même doctrine que `blattWortlaut.js` : ce fichier ne porte QUE des textes
//  qui partent tels quels dans un document allemand, lu par la BzS, par
//  l'équipe qui pose les signaux et par le Fahrdienstleiter. Ce ne sont ni
//  des libellés d'écran ni des messages : les traduire en ferait un autre
//  document. Ils sont ici, nommés un par un, et nulle part ailleurs. Tout ce
//  que l'ÉCRAN dit au planificateur passe par `tt()`.
//
//  Les désignations des signaux sont celles du Signalbuch (DB InfraGO AG,
//  Ril 301, Modul 301.0501, édition INB 2027) ; celles des aimants, celles
//  de la Ril 483.0101 Abschnitt 4 et de son annexe A01 (14.12.2025).
// ============================================================

export const LF_TITEL = "Lf-Signalisierung";
export const lfTitelBetra = (nr) => `Lf-Signalisierung zur Betra Nr. ${nr}`;
export const lfBlattZaehler = (nr, von) => `Blatt ${nr} von ${von}`;
export const LF_ENTWURF = "ENTWURF – nicht geprüft";
export const LF_FORTSETZUNG_TABELLE = "Fortsetzung: Signale und Gleismagnete";
export const LF_FORTSETZUNG_SCHEMA = "Fortsetzung: Schema";
export const LF_FORTSETZUNG_MATERIAL = "Fortsetzung: Material";

// ── En-tête ──
export const LF_KOPF_STRECKE = "Strecke";
export const LF_KOPF_BETRIEBSSTELLE = "Betriebsstelle / Abschnitt";
export const LF_KOPF_BETRA = "Betra Nr.";
export const LF_KOPF_BREMSWEG = "Bremsweg der Strecke";
export const LF_KOPF_GUELTIG_VOM = "Gültig vom";
export const LF_KOPF_GUELTIG_BIS = "Gültig bis";
export const LF_KOPF_ANZAHL = "Langsamfahrstellen";
export const LF_KOPF_REGEL = "Regelwerk";
export const LF_REGEL_STAND = "Ril 301.0501, 301.0002";
export const LF_SIEHE_TABELLE = "je Stelle, siehe Tabelle";

// ── Les signaux (Signalbuch, Modul 301.0501) ──
export const LF_SIGNAL = Object.freeze({ lf1: "Lf 1 Langsamfahrscheibe", lf2: "Lf 2 Anfangscheibe", lf3: "Lf 3 Endscheibe", lf12: "Lf 1/2 Langsamfahrbeginnscheibe" });
export const LF_SIGNAL_KURZ = Object.freeze({ lf1: "Lf 1", lf2: "Lf 2", lf3: "Lf 3", lf12: "Lf 1/2" });

// ── Les aimants (Ril 483.0101 Abschn. 4 ; A01 Abschn. 1) ──
export const LF_MAGNET = Object.freeze({ gm1000: "GM 1000 Hz", gm500: "GM 500 Hz", gue1000: "GÜ mit GM 1000 Hz", gue2000: "GÜ mit GM 2000 Hz" });
/** Un aimant saisi d'après la Betra garde le nom que le planificateur lui a donné. */
export const lfMagnetName = (art) => LF_MAGNET[art] || String(art);

// ── Tableau ──
export const LF_SPALTE_GLEIS = "Gleis";
export const LF_SPALTE_RICHTUNG = "Fahrtrichtung";
export const LF_SPALTE_SIGNAL = "Signal / Gleismagnet";
export const LF_SPALTE_KZ = "Kz";
export const LF_SPALTE_KM = "km";
export const LF_SPALTE_SEITE = "Seite";
export const LF_SPALTE_ZUSATZ = "Ausführung / Bezug";
export const LF_RICHTUNG = Object.freeze({ steigend: "km steigend", fallend: "km fallend" });
export const LF_SEITE = Object.freeze({ rechts: "rechts", links: "links" });
export const LF_SEITE_SCHIENE = "rechte Schiene";
export const LF_KM_OFFEN = "offen";
export const LF_OHNE_GLEIS = "ohne Angabe";

/** Ce qu'un signal porte en plus, ou d'où vient un aimant. */
export const LF_MERKMAL = Object.freeze({
  ohne_lichter: "ohne gelbe Lichter", richtungspfeil: "mit Richtungspfeil", bue: "mit Tafel „BÜ“",
  wiederholung: "zweites Lf 1 (Abschn. 2 Abs. 12)", innen: "in der Lfst (Abschn. 4 Abs. 7)",
  unmittelbar: "unmittelbar vor Lf 2 (Abschn. 2 Abs. 10)", hinter_lf2: "hinter Lf 2 der ersten Lfst (Abschn. 2 Abs. 10)",
  betra: "laut Betra", ril483: "Ril 483.0101A01",
});
export const lfBezugText = (bezug, versatzM) => {
  const signal = LF_SIGNAL_KURZ[bezug] || "";
  if (!signal) return "";
  if (!versatzM) return `am ${signal}`;
  return versatzM < 0 ? `${-versatzM} m vor ${signal}` : `${versatzM} m hinter ${signal}`;
};
export const lfPruefText = (kmh) => `Vprüf ${kmh} km/h`;

// ── Liste de matériel ──
export const LF_MATERIAL_TITEL = "Material";
export const LF_STUECK = "Stück";
export const lfMaterialSignal = (signal, kennziffer) => `${LF_SIGNAL[signal]}, Kennziffer ${kennziffer}`;
export const LF_MATERIAL_LICHTER = "Lf 1: zwei gelbe Lichter (Nachtzeichen), Signale";
export const LF_MATERIAL_PFEIL = "Richtungspfeil (gelb, schwarzer Rand)";
export const LF_MATERIAL_BUE = "Tafel „BÜ“ unter Lf 3";
export const LF_MATERIAL_LEER = "keine Signale berechnet";
export const lfMaterialSieheBlatt = (nr) => `siehe Blatt ${nr}`;

// ── Remarques fixes ──
export const LF_BEMERKUNG_TITEL = "Bemerkungen";
export const LF_BEMERKUNG_AUFTRAG = "Lf 1, Lf 1/2, Lf 2 und Lf 3 sind nicht ortsfest und dürfen nur auf besonderen Auftrag des Eisenbahninfrastrukturunternehmers aufgestellt werden (Ril 301.0501 Abschn. 1 Abs. 4).";
export const LF_BEMERKUNG_KM = "Kilometrierung durchgehend angenommen: Kilometersprünge und Fehllängen vor dem Aufstellen prüfen.";
export const lfBemerkungHinweise = (anzahl) => `Offene Hinweise aus der Berechnung: ${anzahl}.`;
export const LF_LEGENDE = "Schema: km-Achse maßstäblich, Draufsicht. Dreieck = Lf 1 (Kennziffer), A = Lf 2, E = Lf 3, Rechteck mit Kennziffer = Lf 1/2, kleines Feld am Gleis = Gleismagnet (Frequenz in Hz). Signale stehen auf der Seite des Gleises, auf der sie gezeichnet sind.";
export const LF_SCHEMA_FEHLT = "Schema nicht darstellbar: km fehlt";

// ── Signatures : jamais fabriquées ──
export const LF_UNTERSCHRIFT_SPALTEN = Object.freeze(["Firma", "Name", "Datum", "Unterschrift"]);
export const LF_ROLLE_PLANER = "Planer";
export const LF_ROLLE_PRUEFER = "Planprüfer";
export const LF_ROLLE_AUFSTELLUNG = "Aufgestellt";
