// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — L'INVENTAIRE DU DOMAINE RESSOURCES : chaque endroit où le système attend un humain.
//  Source : le code des modules (fuhrpark, material, unterkunft, fahrgemeinschaft, verwaltung/PSA), KATALOG-1213.json
//  (domaine « ressourcen », art aktion/entscheidung/meldung), SMART-INVENTAR-1213 §F.
//  entscheid :
//    "auto"      réversible, interne → tout de suite (stunden 0)
//    "auto_24h"  part vers une personne hors du bureau / irréversible → après 24 h d'Einspruch, annulable
//    "server"    la famille serveur existe déjà (ticker pg_cron) : le pilote la mène sous la clé (lot 2)
//    "netz"      porté par le Netz (signal + Ablauf existants) : le pilote n'y touche pas (une seule main, DOK 14.12)
//    "mensch"    reste humain ; grund dit pourquoi ; profil = UN profil précis (jamais « alle », jamais une Funktion)
//  klasse "paie" : jamais automatique, jamais dans le journal du pilote.
// ============================================================

export const INVENTAR = Object.freeze([
  // — automatiques (lot 1, codés) —
  { id: "res-aufgabe-fakt", modul: "fuhrpark", katalog: "9c7259e6e5", wo: "Entscheidungs-File › Übernehmen (TÜV läuft ab, Führerschein läuft ab, Fahrzeug-Bedarf)", wartet: "Klick „Übernehmen“, damit aus dem Fakt eine Aufgabe wird", entscheid: "netz", stunden: 0, profil: "fuhrpark", grund: "Idempotent (clientRequestId = Fakt-ID), Aufgabe an die Rolle, rücknehmbar" },
  { id: "res-aufgabe-material", modul: "material", katalog: "6b737b95a1", wo: "Entscheidungs-File › Übernehmen (Rückgabe überfällig, Bestand niedrig)", wartet: "Klick „Übernehmen“", entscheid: "netz", stunden: 0, profil: "material", grund: "Idempotent, Aufgabe an die Rolle, rücknehmbar" },
  { id: "res-psa-mindest", modul: "psa", katalog: "psa-mindest", wo: "Verwaltung › PSA › „PSA unter Mindestbestand“", wartet: "Jemand muss die Liste sehen und „＋ Bestellung“ klicken", entscheid: "netz", stunden: 0, profil: "verwaltung", grund: "Über den Netz: Fakt psa:unter_mindest (20261214170100) und Verbindung S112 → Ablauf materialbestellung; die Stufe des Netzes entscheidet" },
  { id: "res-fg-analyse", modul: "fahrgemeinschaft", katalog: "f164df6659", wo: "Fahrgemeinschaft › Vorschläge › „Analyse aktualisieren“", wartet: "Manueller Lauf je Baustelle und Tag", entscheid: "auto", stunden: 0, profil: "fahrgemeinschaft", grund: "Rechnet nur Vorschläge; nichts wird bestätigt" },
  // — server : familles existantes, à mener sous la clé (lot 2) —
  { id: "res-miete-glocken", modul: "material", katalog: "743804ba60", wo: "Material › Mietmaterial: Rückgabe fällig / Kaution offen", wartet: "Glocken nur bei geöffnetem Browser (Server-Ticker hinter AUS-Schlüssel)", entscheid: "server", stunden: 0, profil: "material", grund: "material_miete_ende_ticken existiert" },
  { id: "res-fz-bedarf-glocke", modul: "fuhrpark", katalog: "0aa9c4414f", wo: "Fuhrpark › „braucht ein Fahrzeug“ / „ohne Übergabe-Protokoll“", wartet: "Browser-Wächter; 99 alte Glocken nie geräumt", entscheid: "server", stunden: 0, profil: "fuhrpark", grund: "Muster fuhrpark_glocken_ticken" },
  { id: "res-tuev-60", modul: "fuhrpark", katalog: "96f6497876", wo: "Fuhrpark › TÜV / Führerschein 60 Tage", wartet: "Server-Ticker hinter AUS-Schlüssel", entscheid: "server", stunden: 0, profil: "fuhrpark", grund: "fuhrpark_tuev60_ticken / fs60 existieren" },
  { id: "res-uk-familien", modul: "unterkunft", katalog: "51455adebb", wo: "Unterkunft › Bedarf offen / Leerstand / Freigabe", wartet: "Nur wenn ein Profil mit schreiben.unterkunft online ist", entscheid: "server", stunden: 0, profil: "unterkunft", grund: "waechter_uhr kann uk-bedarf, uk-leerstand, uk-freigabe führen" },
  { id: "res-psa-signatur", modul: "psa", katalog: "psa-signatur", wo: "PSA-Ausgabe: Unterschrift des MA", wartet: "Eine Erinnerung nach 7 Tagen, danach nichts", entscheid: "server", stunden: 0, profil: "verwaltung", grund: "psa_ausgabe_erinnern_ticken existiert; nach der Erinnerung an die Verwaltung" },
  { id: "res-panne-werkstatt", modul: "fuhrpark", katalog: "a5a9f78996", wo: "Panne gemeldet → Fahrzeug bleibt „verfügbar“", wartet: "Schlüssel AUS", entscheid: "auto", stunden: 0, profil: "fuhrpark", grund: "Fahrzeug auf „Werkstatt“, rücknehmbar" },
  // — auto après Einspruch (lot 2) —
  { id: "res-uk-auszug", modul: "unterkunft", katalog: "40c54061b6", wo: "Unterkunft › „zieht heute aus“ (offener Aufenthalt nach Planende)", wartet: "Manueller Klick", entscheid: "auto_24h", stunden: 24, profil: "unterkunft", grund: "Bett frei nach Planende; Daten bleiben änderbar" },
  { id: "res-uk-nachfassen", modul: "unterkunft", katalog: "6c2d4a29a5", wo: "Unterkunft › „Noch aktuell?“ nach 168 Std.", wartet: "Bestätigung", entscheid: "auto", stunden: 0, profil: "unterkunft", grund: "Der Plan sagt, ob der Bedarf noch besteht" },
  { id: "res-mieteende-projekt", modul: "material", katalog: "5c4aa4d5cd", wo: "Material › Miete bei Baustellenende abschließen", wartet: "Schlüssel AUS", entscheid: "mensch", profil: "material", grund: "Hängt am Projekt (Baustellenende): Projekte laufen nie automatisch (Inhaberin 14.12) — höchstens Vorschlag an Material" },
  { id: "res-anfrage-zuordnen", modul: "fuhrpark", katalog: "8de5868103", wo: "Fuhrpark › Anfrage: Zuordnen & beantworten", wartet: "Mensch wählt das Fahrzeug", entscheid: "auto", stunden: 0, profil: "fuhrpark", grund: "Nur wenn genau EIN passendes freies Fahrzeug und gültiger Führerschein; Zuordnung beendbar" },
  { id: "res-fz-bedarf-zuordnen", modul: "fuhrpark", katalog: "9c7259e6e5", wo: "Fuhrpark › Fahrzeug-Bedarf: Zuordnen", wartet: "Mensch wählt unter bis zu 3 Fahrzeugen", entscheid: "auto", stunden: 0, profil: "fuhrpark", grund: "Nur bei eindeutigem Vorschlag und gültigem Führerschein" },
  { id: "res-fg-bestaetigen", modul: "fahrgemeinschaft", katalog: "a0de82e8b3", wo: "Fahrgemeinschaft › Vorschlag bestätigen", wartet: "Einsatzleitung bestätigt, MA werden benachrichtigt", entscheid: "auto_24h", stunden: 24, profil: "fahrgemeinschaft", grund: "Geht an die MA; „Bestätigung zurücknehmen“ existiert" },
  { id: "res-versicherung-frist", modul: "fuhrpark", katalog: "3a2536f618", wo: "Fuhrpark › Versicherung „bis“", wartet: "Keine Glocke, Frist läuft still ab", entscheid: "auto", stunden: 0, profil: "fuhrpark", grund: "Neue Erinnerung an Fuhrpark" },
  // — reste humain —
  { id: "res-bussgeld-abzug", modul: "fuhrpark", katalog: "4c15645aee", klasse: "paie", wo: "Fuhrpark › Bußgeld/Schaden: Lohnabzug vorschlagen", wartet: "Lohnbuchhaltung entscheidet", entscheid: "mensch", profil: "lohn", grund: "Paie" },
  { id: "res-kaution-abzug", modul: "unterkunft", katalog: "8ea55f5439", klasse: "paie", wo: "Unterkunft › Kaution einbehalten mit Lohnabzug", wartet: "Lohn entscheidet", entscheid: "mensch", profil: "lohn", grund: "Paie" },
  { id: "res-verlust-verschuldet", modul: "material", katalog: "2ddd111856", klasse: "paie", wo: "Material › Verlust verschuldet (Kosten)", wartet: "Büro entscheidet", entscheid: "mensch", profil: "verwaltung", grund: "Kosten können beim MA landen (Paie)" },
  { id: "res-reparatur-freigabe", modul: "fuhrpark", katalog: "7d35e7a31d", wo: "Fuhrpark › Reparatur freigeben", wartet: "Kostenfreigabe", entscheid: "mensch", profil: "chefin", grund: "Geld an die Werkstatt, Recht sonder.reparatur_freigeben" },
  { id: "res-protokoll-signatur", modul: "fuhrpark", katalog: "5e4d4355f2", wo: "Übergabe-/Rückgabe-Protokoll unterschreiben", wartet: "Unterschrift des MA", entscheid: "mensch", profil: "fuhrpark", grund: "Unterschrift ist einer Person vorbehalten" },
  { id: "res-rueckgabe-freigabe", modul: "material", katalog: "3ea7240c6b", wo: "Material › Rückgabe des MA freigeben (Foto, Menge)", wartet: "Prüfung durch das Büro", entscheid: "mensch", profil: "material", grund: "Automatisch würde fehlendes Material verdecken" },
  { id: "res-radar-rueckgabe", modul: "material", katalog: "6b737b95a1", wo: "Material › Radar „Rückgabe fällig“ übernehmen (= zurückgebucht)", wartet: "Mensch", entscheid: "mensch", profil: "material", grund: "Würde fehlendes Material verdecken" },
  { id: "res-uk-buchen", modul: "unterkunft", katalog: "fd63bfef84", wo: "Unterkunft › Entscheidung festhalten / buchen", wartet: "Unterkunft-Manager", entscheid: "mensch", profil: "unterkunft", grund: "Entscheidung der Inhaberin (Klausel 317): Buchung bleibt menschlich; Geld an den Vermieter" },
  { id: "res-uk-plan-erkennung", modul: "unterkunft", katalog: "51455adebb", wo: "Plan › „Unterkunft fehlt“ melden", wartet: "Einsatzleiter", entscheid: "mensch", profil: "unterkunft", grund: "Regel der Inhaberin (elPrime): erst nach Freigabe des Unterkunft-Managers" },
  { id: "res-kaution-erstattet", modul: "material", katalog: "e718afb378", wo: "Material › Kaution erstattet", wartet: "Zahlungseingang beim Vermieter", entscheid: "mensch", profil: "material", grund: "Geld von außen, nur ein Mensch sieht den Eingang" },
  { id: "res-psa-geliefert", modul: "psa", katalog: "psa-geliefert", wo: "PSA › „geliefert“ (Bestand, Kosten)", wartet: "Ware kommt an", entscheid: "mensch", profil: "verwaltung", grund: "Physischer Wareneingang" },
]);

/** Les éléments que le pilote a le droit d'exécuter (jamais la paie, jamais « mensch », jamais ce que porte le Netz). */
export function automatisierbar(eintrag) {
  return !!eintrag && eintrag.klasse !== "paie" && eintrag.entscheid !== "mensch" && eintrag.entscheid !== "netz";
}

export function inventarVon(id) {
  return INVENTAR.find((e) => e.id === id) || null;
}

/** Le résumé de l'inventaire : combien deviennent automatiques, combien restent humains. */
export function inventarZaehlen(liste = INVENTAR) {
  const z = { auto: 0, auto_24h: 0, server: 0, netz: 0, mensch: 0, paie: 0 };
  for (const e of liste) {
    z[e.entscheid] += 1;
    if (e.klasse === "paie") z.paie += 1;
  }
  return z;
}
