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

import { wahreOption, WAHRE_OPTION } from "../../../lib/kohaerenz1216.js"; /* FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) */ const urOption = (text) => (Object.entries(WAHRE_OPTION).find(([, neu]) => neu === text) || [])[0]; /** La ligne d'une option : « Jetzt lösen » → la ligne de la règle ; sinon la table ; sinon null. */
export function optionZeile(regel, text, regelZeile = null) {
  if (text === "Jetzt lösen") return regelZeile || null;
  const t = OPTION_ZEILE[regel];
  return (t && (t[text] || t[urOption(text)])) || null;   // FIX-COHÉRENCE 16.12 : le mot vrai garde sa ligne ; AUS : urOption ne trouve rien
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

// ------------------------------------------------------------
//  #22 · PAS D'OBJECTIF SANS LEVIER : le lien par OBJECTIF (hier : par profil).
//  Les leviers d'un objectif = les gestes des options de ses règles (OPTION_ZEILE) + les leviers du ch. 11 du profil qui
//  agissent sur CET objectif (par leur texte, table ci-dessous) + une ligne du catalogue quand le ch. 11 n'en a pas.
//  Un objectif sans aucun levier est dit « ohne Hebel » ; le Regler refuse d'y poser un Soll (zielSollGrund).
// ------------------------------------------------------------
const L = (text, katalog) => Object.freeze({ text, katalog });
export const ZIEL_HEBEL = Object.freeze({
  "chefin:entscheidung_2t": ["Urlaubsantrag genehmigen / ablehnen", "Vorschuss genehmigen / ablehnen"],
  "chefin:lv_takt": ["Wochenkontingent freigeben"],
  "chefin:kreise_gruen": ["Planungs-Strategie wählen"],
  "teamleiter:ablauf_frist": ["Aufgabe zuweisen", "Fakt: Delegieren / Übernehmen"],
  "teamleiter:blockiert_2t": ["Aufgabe zuweisen", "Abschließen (geprüft) / Unzureichend"],
  "teamleiter:ziele_zu": ["Ziel anlegen", "Abschließen (geprüft) / Unzureichend"],
  "master:konto_akte": ["Rechte und Rollen setzen"],
  "master:diagnose": [L("Befund reparieren", "2589afa624")],
  "master:schalter_fiche": [],   // le catalogue n'a aucune ligne pour la fiche d'un Schalter : dit, pas inventé
  "einsatzleiter:unbesetzt": ["Ersatz vorschlagen / Ersetzen"],
  "einsatzleiter:plan_bestaetigt": ["Plan senden"],
  "einsatzleiter:abwesenheit_tag": ["Krankmeldung bestätigen / ablehnen", "Anwesenheit qualifizieren"],
  "einsatzleiter:einweisung_nachweis": ["Ersatz vorschlagen / Ersetzen"],
  "lohn:monatsabschluss": ["Ist-Zeit „Freigeben“", L("Monat schließen", "53ae828569")],
  "lohn:ist_freigabe": ["Ist-Zeit „Freigeben“"],
  "lohn:au_3t": [L("AU-Bescheinigung für den Mitarbeiter hochladen", "9225f958e5")],
  "lohn:vorschuss_2t": ["Vorschuss genehmigen / ablehnen", "Genehmigten Vorschuss vom Lohn abziehen"],
  "verwaltung:nachweis_schicht": ["Nachweis erneuern"],
  "verwaltung:nicht_planbar": ["Nachweis erneuern", "Mitarbeiter anlegen / ändern"],
  "verwaltung:stammdaten": ["Mitarbeiter anlegen / ändern"],
  "lnb:ln_3t": ["LN freigeben", "LN versenden (Vorschau, Senden)"],
  "lnb:ln_unterschrift": ["Rücklauf prüfen / Korrektur anfordern", "Nachweis-Vorlage wählen"],
  "lnb:ruecklauf_2t": ["Rücklauf prüfen / Korrektur anfordern"],
  "projektmanager:lv_verbrauch": ["Soll je Funktion setzen", "Machbarkeit prüfen und entscheiden"],
  "projektmanager:nachtrag_frueh": ["Nachtrag erfassen / einreichen"],
  "projektmanager:ausser_lv": ["Mehrleistung bestätigen", "Nachtrag erfassen / einreichen"],
  "kraftstoff:beleg_48h": ["Tankbeleg prüfen", "Zuordnung freigeben / verwerfen"],
  "kraftstoff:lexoffice": ["An Lexoffice senden"],
  "kraftstoff:anfrage": ["Tankgeld-Anfrage entscheiden"],
  "fuhrpark:tuev": [L("TÜV-Termin für das Fahrzeug vereinbaren", "61ad65acb2"), "Fahrzeug zuordnen / entziehen"],
  "fuhrpark:fuehrerschein": [L("Erneuerung des Führerscheins anstoßen", "cb5490dc9a")],
  "fuhrpark:schaden": ["Schaden bearbeiten", "Arbeitsunfall als bearbeitet markieren"],
  "material:bereit": ["Bereitstellung bestätigen", "Nachbestellen prüfen"],
  "material:rueckgabe": ["Rückgabe buchen"],
  "material:rueckgabe_ende": ["Rückgabe buchen"],   // GETRENNT (ziele.js) : les deux moitiés de l'objectif d'hier
  "material:miete": ["Rückgabe buchen"],
  "unterkunft:entscheidung": ["Entscheidung festhalten (Unterkunft oder Tankgeld)"],
  "unterkunft:anpassung": ["Belegung ändern"],
  "unterkunft:leer": ["Vertrag beenden / stornieren"],
  "fahrgemeinschaft:fahrt": ["Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)", "Gruppe neu bilden nach Planänderung"],
  "fahrgemeinschaft:fahrt_person": ["Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt)"],
  "fahrgemeinschaft:gruppe_fahrer": ["Gruppe neu bilden nach Planänderung"],
  "qm:nk_5t": ["Nichtkonformität bewerten"],
  "qm:massnahme": ["Abschließen (geprüft) / Unzureichend"],
  "qm:wirksamkeit": ["Wirksamkeit prüfen"],
  "qm:einweisung": ["Einweisung Pflicht setzen", "Kontrolle vervollständigen"],
  "statistiker:wirtschaft": [L("Befund anlegen und den Eigentümer benachrichtigen", "58342655ef")],
  "statistiker:befund": ["Befund abschließen"],
});

/**
 * Les leviers d'UN objectif : [{ text, katalog, quelle: "regel" | "kap11" | "katalog" }], sans doublon de ligne.
 * @param profilHebel  les leviers du ch. 11 du profil (HEBEL[profil])
 * @param regeln       les règles qui mesurent l'objectif
 */
export function zielHebel(profil, ziel, { profilHebel = [], regeln = [] } = {}) {
  const out = [], ids = new Set();
  const dazu = (text, katalog, quelle) => { if (!katalog || ids.has(katalog)) return; ids.add(katalog); out.push({ text, katalog, quelle }); };
  const kap = hebelMitGeste(profilHebel);
  for (const e of ZIEL_HEBEL[`${profil}:${ziel}`] || []) {
    if (typeof e === "string") { const h = kap.find((x) => x.text === e); if (h) dazu(h.text, h.katalog, "kap11"); } else dazu(e.text, e.katalog, "katalog");
  }
  for (const r of regeln || []) for (const [text, id] of Object.entries(OPTION_ZEILE[r] || {})) dazu(wahreOption(text), id, "regel");   // FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) ; AUS : tel quel
  return out;
}

/** Le refus du Regler : poser un Soll (Frist « objektiv ») sur un objectif sans levier. null = permis. */
export function zielSollGrund(element, { regelkreise = {}, hebel = {} } = {}) {
  const el = String(element || "").trim();
  if (!el) return null;
  const treffer = Object.entries(regelkreise || {}).flatMap(([p, d]) => (d.ziele || []).filter((z) => z.id === el).map((z) => [p, z]));
  if (!treffer.length) return "Dieses Ziel kennt der Zwilling nicht: ohne Hebel wird kein Ziel gesetzt.";
  const mit = treffer.some(([p, z]) => zielHebel(p, z.id, { profilHebel: hebel[p] || [], regeln: z.regeln }).length > 0);
  return mit ? null : "Für dieses Ziel gibt es keinen Hebel im Katalog: ohne Hebel wird kein Ziel gesetzt.";
}
