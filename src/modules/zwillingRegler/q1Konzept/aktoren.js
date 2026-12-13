// ============================================================
//  HF2 · Q1 chantier ③ (13.12.2026) — LES ACTIONNEURS PORTENT LEUR LIGNE DU CATALOGUE
//  (clé zwilling:q1_konzept_1213 ; AUS : rien de ce fichier n'est lu). Pur.
//   · #17 : chaque option proposée par le régulateur (Ausnahmen) nomme la ligne du catalogue (action ou décision) qui
//     fait ce geste. « Jetzt lösen » nomme la ligne de la règle elle-même. Un geste sans ligne propre reste `null`,
//     dit tel quel : rien n'est inventé.
//   · #17 : les leviers du ch. 11 qui pointaient vers une ligne « meldung » (un avis, pas un geste) pointent vers le geste.
// ============================================================

/** regel → texte de l'option → id de la ligne du catalogue (action / entscheidung). */
export const OPTION_ZEILE = Object.freeze({
  schicht_problem: { "Ersatz vorschlagen": "7b53b1dddf", "Schicht umplanen": "fcc3ef068a", "Kunde informieren": "6671fab705" },
  ma_nicht_planbar: { "Akte vervollständigen": "7366d95638", "Ersatz einplanen": "0903859721" },
  schicht_unbestaetigt: { "Bestätigung nachfassen": "0f78b2a649", "Ersatz vorschlagen": "7b53b1dddf" },
  abwesenheit_offen: { "Abwesenheit klären": "7844a79b37", "Ersatz einplanen": "0903859721" },
  einweisung_fehlt: { "Einweisung festhalten": "991b283ab2", "Person tauschen": "7b53b1dddf" },
  pflicht_vor_einsatz: { "Nachweis erneuern": "7366d95638", "Person tauschen": "7b53b1dddf" },
  nachweis_laeuft_ab: { "Nachweis erneuern": "7366d95638", "Einsatz prüfen": "8edaba26d8" },
  unterkunft_fehlt: { "Unterkunft entscheiden": "fd63bfef84", "Tankgeld statt Bett": "fd63bfef84" },
  fahrt_nach_planaenderung: { "Gruppe neu bilden": "8a0bd763f2", "Plan prüfen": "7e4e2400c6" },
  material_nicht_bereit: { "Bereitstellung klären": "c31efc3c4f", "Schicht verschieben": "fcc3ef068a" },
  ln_fehlt: { "LN vorbereiten": "f4cbdba847", "Sakra erinnern": "ad821d01a3" },
  ln_abgelehnt: { "Korrektur anfordern": "08099938b4", "Projekt informieren": null },
  lv_alarm: { "Nachtrag erfassen": "b1f574de96", "Machbarkeit prüfen": "b87759d370" },
  kraftstoff_offen: { "Anfrage entscheiden": "6c57baae85", "Rückfrage stellen": null },
  aufgabe_ueberfaellig: { "Aufgabe übernehmen": "d2ce10573c", "Neu zuweisen": "9963932999" },
  aufgabe_blockiert: { "Blockade lösen": "96b4f57ba1", "Neu zuweisen": "9963932999" },
  konto_fehlt: { "Konto anlegen": "069dfd0446", "Ersatz einplanen": "0903859721" },
});

/** La ligne d'une option : « Jetzt lösen » → la ligne de la règle ; sinon la table ; sinon null. */
export function optionZeile(regel, text, regelZeile = null) {
  if (text === "Jetzt lösen") return regelZeile || null;
  const t = OPTION_ZEILE[regel];
  return (t && t[text]) || null;
}

/** Les leviers « meldung » → le geste (ancienne ligne → ligne d'action / de décision qui va au même profil). */
export const HEBEL_GESTE = Object.freeze({
  d89f26f139: "0b216c7c90",   // lohn · « Urlaubskonto prüfen » → Urlaubsanspruch: Kürzung anwenden / Nicht kürzen
  "945965b688": "6c57baae85", // kraftstoff · « Tankgeld-Anfrage entscheiden » → Anfrage annehmen & senden
  cd6faebfd4: "5bef0563d6",   // material · « Nachbestellen prüfen » → Bestand unter Mindestmenge — nachbestellen
  e7d22331bf: "bb8cac2e06",   // qm · « Kontrolle vervollständigen » → Erfassung speichern (Akte · Kontrolle erfassen)
});

/** Les leviers d'un profil, chacun vers un geste. */
export function hebelMitGeste(liste = []) {
  return (Array.isArray(liste) ? liste : []).map((x) => (x && HEBEL_GESTE[x.katalog] ? Object.freeze({ ...x, katalog: HEBEL_GESTE[x.katalog] }) : x));
}
