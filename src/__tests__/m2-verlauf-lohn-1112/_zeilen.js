// M2 · 12.11.2026 — lignes INVENTÉES posées dans event_log pour le banc verlauf-lohn (431350).
// [nom, est de paie (prédicat de M2), colonnes]. « zora-z » est un tiers, « anna-a » le MA du monde.
export const ZEILEN = [
  // — de paie —
  ["a-stundensatz", true, { typ: "lohn_stundensaetze.insert", tabelle: "lohn_stundensaetze", payload: { satz: 17.5, mitarbeiter_ref: "zora-z" } }],
  ["v-fester-satz", true, { quelle_key: "verlauf", typ: "lohn.fester_stundensatz_geaendert", domaene: "lohn", aktion: "fester_stundensatz_geaendert", ref_text: "{\"funktion\":\"x\"}", payload: { id: "v-fester-satz", details: { wert: 18 } } }],
  ["v-buero-kond", true, { quelle_key: "verlauf", typ: "lohn.buero_kondition", domaene: "lohn", aktion: "buero_kondition", ref_text: "ma:zora-z", vorher: "{\"fixgehalt\":3000}", nachher: "{\"fixgehalt\":3100}", payload: { id: "v-buero-kond", details: { maId: "zora-z" } } }],
  ["v-ausstand", true, { quelle_key: "verlauf", typ: "system.ausstand_automatisch_zusammengefuehrt", domaene: "system", aktion: "ausstand_automatisch_zusammengefuehrt", ref_text: "state:lohnsaetze", payload: { id: "v-ausstand", details: { konflikte: 1 } } }],
  ["a-klaerung", true, { typ: "lohn_klaerungsfaelle.insert", tabelle: "lohn_klaerungsfaelle", payload: { grund: "x" } }],
  ["a-kfz-abzug", true, { typ: "kraftstoff_lohnabzuege.insert", tabelle: "kraftstoff_lohnabzuege", payload: { betrag: 9 } }],
  ["v-richt-lohn", true, { quelle_key: "verlauf", typ: "lohn.eintrag_richtiggestellt", domaene: "lohn", aktion: "eintrag_richtiggestellt", ref_text: "ma:zora-z", payload: { id: "v-richt-lohn", details: { korrigierteAktion: "grundlohn_geaendert" } } }],
  ["v-eigen-lohn", true, { quelle_key: "verlauf", typ: "lohn.nachweis_erzeugt", domaene: "lohn", aktion: "nachweis_erzeugt", ref_text: "ma:anna-a", payload: { id: "v-eigen-lohn", details: { maId: "anna-a", monat: "2026-10" } } }],
  // — hors paie —
  ["v-plan", false, { quelle_key: "verlauf", typ: "plan.schicht_geaendert", domaene: "plan", aktion: "schicht_geaendert", ref_text: "ma:zora-z", payload: { id: "v-plan", details: { maId: "zora-z" } } }],
  ["v-eigen-plan", false, { quelle_key: "verlauf", typ: "plan.schicht_geaendert", domaene: "plan", aktion: "schicht_geaendert", ref_text: "ma:anna-a", payload: { id: "v-eigen-plan", details: { maId: "anna-a" } } }],
  ["v-zeit", false, { quelle_key: "verlauf", typ: "zeitbefund.zeitbefund_gemeldet", domaene: "zeitbefund", aktion: "zeitbefund_gemeldet", ref_text: "ma:zora-z", payload: { id: "v-zeit", details: {} } }],
  ["v-notif", false, { quelle_key: "verlauf", typ: "notifications.notification_gesendet", domaene: "notifications", aktion: "notification_gesendet", ref_text: "antrag-lohnabzug-1", payload: { id: "v-notif", details: { typ: "antrag" } } }],
  ["v-richt-plan", false, { quelle_key: "verlauf", typ: "plan.eintrag_richtiggestellt", domaene: "plan", aktion: "eintrag_richtiggestellt", ref_text: "ma:zora-z", payload: { id: "v-richt-plan", details: { korrigierteAktion: "schicht_geaendert" } } }],
  ["a-app-config", false, { typ: "app_config.update", tabelle: "app_config", payload: { alt: { lohnklaerung_frist: 1 }, neu: {} } }],
  ["a-rechte", false, { typ: "role_permissions.insert", tabelle: "role_permissions", payload: { rolle: "lohn", permission: "lohn.select" } }],
  ["a-fz", false, { typ: "fahrzeuge.update", tabelle: "fahrzeuge", payload: { alt: {}, neu: {} } }],
  // Fixgehalt (buero_konditionen) : de la paie depuis 17:36Z (M2) — le cas de G10.
  ["a-buero-kond", true, { typ: "buero_konditionen.update", tabelle: "buero_konditionen", payload: { alt: { fixgehalt: 3000 }, neu: { fixgehalt: 3100 } } }],
  ["a-monatsabschl", false, { typ: "monatsabschluesse.update", tabelle: "monatsabschluesse", payload: { alt: {}, neu: { daten: { brutto: 1 } } } }],
];
export const LOHN = new Set(ZEILEN.filter((z) => z[1]).map((z) => z[0]));
export const REFS = ["ma:zora-z", "ma:anna-a", "state:lohnsaetze", "antrag-lohnabzug-1", "{\"funktion\":\"x\"}"];
