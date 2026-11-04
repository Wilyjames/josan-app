# JOSAN — Simulation d’entreprise & Schulung (KW 46 / novembre 2026)

Formation par profil fondée sur le code en production (commit `de20c45f`). Trois chantiers fictifs (SIM-A Landau Hbf, SIM-B Ludwigshafen Rbf, SIM-C BÜ Wiesloch), onze salariés fictifs, paie bureau et chantier.

> **À jouer uniquement sur Staging** (josan-app-staging.josan-cockpit.workers.dev) — jamais sur la production : elle contient déjà les KW 43/44. Toutes les données sont fictives.

Cette branche ne contient **que des documents** (aucun code). Lire d’abord le Regiebuch.

## 1. Regiebuch (meneur de jeu)

- [JOSAN_Simulation_00_Regiebuch_Konzept.pdf](pdf/JOSAN_Simulation_00_Regiebuch_Konzept.pdf) — 20.8 Mo

## 2. Documents par profil (15)

| Profil | Document |
|---|---|
| 🛡 Administrator | [JOSAN_Simulation_01_Administrator.pdf](pdf/JOSAN_Simulation_01_Administrator.pdf) |
| 👔 Geschäftsführung | [JOSAN_Simulation_02_Geschaftsfuhrung.pdf](pdf/JOSAN_Simulation_02_Geschaftsfuhrung.pdf) |
| 🧭 Teamleiter | [JOSAN_Simulation_03_Teamleiter.pdf](pdf/JOSAN_Simulation_03_Teamleiter.pdf) |
| 🗓 Einsatzleitung | [JOSAN_Simulation_04_Einsatzleitung.pdf](pdf/JOSAN_Simulation_04_Einsatzleitung.pdf) |
| 🏠 Unterkunft | [JOSAN_Simulation_05_Unterkunft.pdf](pdf/JOSAN_Simulation_05_Unterkunft.pdf) |
| 🚗 Fahrgemeinschaft | [JOSAN_Simulation_06_Fahrgemeinschaft.pdf](pdf/JOSAN_Simulation_06_Fahrgemeinschaft.pdf) |
| 📊 Statistiker | [JOSAN_Simulation_07_Statistiker.pdf](pdf/JOSAN_Simulation_07_Statistiker.pdf) |
| 📁 Projektmanager | [JOSAN_Simulation_08_Projektmanager.pdf](pdf/JOSAN_Simulation_08_Projektmanager.pdf) |
| 💶 Lohnbuchhaltung | [JOSAN_Simulation_09_Lohnbuchhaltung.pdf](pdf/JOSAN_Simulation_09_Lohnbuchhaltung.pdf) |
| ⛽ Kraftstoff | [JOSAN_Simulation_10_Kraftstoff.pdf](pdf/JOSAN_Simulation_10_Kraftstoff.pdf) |
| 🚚 Fuhrpark | [JOSAN_Simulation_11_Fuhrpark.pdf](pdf/JOSAN_Simulation_11_Fuhrpark.pdf) |
| 🗂 Verwaltung | [JOSAN_Simulation_12_Verwaltung.pdf](pdf/JOSAN_Simulation_12_Verwaltung.pdf) |
| 📦 Materialwirtschaft | [JOSAN_Simulation_13_Materialwirtschaft.pdf](pdf/JOSAN_Simulation_13_Materialwirtschaft.pdf) |
| 📄 LN-Management | [JOSAN_Simulation_14_LN-Management.pdf](pdf/JOSAN_Simulation_14_LN-Management.pdf) |
| ✅ Qualitätsmanagement | [JOSAN_Simulation_15_Qualitatsmanagement.pdf](pdf/JOSAN_Simulation_15_Qualitatsmanagement.pdf) |

## 3. Documents par salarié fictif (11)

| Salarié | Fonction | Document |
|---|---|---|
| Jonas Keller | 150 SA (Sakra) | [JOSAN_Simulation_MA_Jonas-Keller.pdf](pdf/JOSAN_Simulation_MA_Jonas-Keller.pdf) |
| Emre Aydin | 100 SI | [JOSAN_Simulation_MA_Emre-Aydin.pdf](pdf/JOSAN_Simulation_MA_Emre-Aydin.pdf) |
| Paul Wagner | 100 SI | [JOSAN_Simulation_MA_Paul-Wagner.pdf](pdf/JOSAN_Simulation_MA_Paul-Wagner.pdf) |
| Mihai Popescu | 150 SA (Sakra) | [JOSAN_Simulation_MA_Mihai-Popescu.pdf](pdf/JOSAN_Simulation_MA_Mihai-Popescu.pdf) |
| Tomasz Nowak | 225 ARB W | [JOSAN_Simulation_MA_Tomasz-Nowak.pdf](pdf/JOSAN_Simulation_MA_Tomasz-Nowak.pdf) |
| Lena Hoffmann | 100 SI | [JOSAN_Simulation_MA_Lena-Hoffmann.pdf](pdf/JOSAN_Simulation_MA_Lena-Hoffmann.pdf) |
| Kevin Brandt | 225 ARB W et 100 SI | [JOSAN_Simulation_MA_Kevin-Brandt.pdf](pdf/JOSAN_Simulation_MA_Kevin-Brandt.pdf) |
| Ali Demir | 150 SA (Sakra) | [JOSAN_Simulation_MA_Ali-Demir.pdf](pdf/JOSAN_Simulation_MA_Ali-Demir.pdf) |
| Jan Schulz | 302 SAS/BAE (Kombination) | [JOSAN_Simulation_MA_Jan-Schulz.pdf](pdf/JOSAN_Simulation_MA_Jan-Schulz.pdf) |
| Felix Braun | 325 BÜP | [JOSAN_Simulation_MA_Felix-Braun.pdf](pdf/JOSAN_Simulation_MA_Felix-Braun.pdf) |
| Sabine Kraus | Büro (salariée de bureau) | [JOSAN_Simulation_MA_Sabine-Kraus.pdf](pdf/JOSAN_Simulation_MA_Sabine-Kraus.pdf) |

## 4. Übungsmappe (fichiers à téléverser pendant le jeu)

Dossier [uebungsmappe/](uebungsmappe/) — 35 fichiers MUSTER (AU, LN, Tankbeleg, Beherbergungsvertrag, Rechnungsausgang, Lohnabrechnungen…).

## 5. Reprise (pour modifier les documents plus tard)

- [reprise/UEBERGABE.md](reprise/UEBERGABE.md) — prompt de reprise pour une session Claude Code
- [reprise/josan-sim-uebergabe.zip](reprise/josan-sim-uebergabe.zip) — sources des étapes, captures, générateur de PDF, rapports de vérification

## Paie attendue (moteur de paie, novembre 2026)

| Salarié | Brutto | Abzüge | Auszahlung |
|---|---|---|---|
| Jonas Keller | 504,00 € | — | 504,00 € |
| Emre Aydin | 455,00 € | −150,00 € Vorschuss | 305,00 € |
| Paul Wagner | 455,00 € → 468,13 € | — | 455,00 € → 468,13 € |
| Mihai Popescu | 504,00 € | — | 504,00 € |
| Tomasz Nowak | 432,00 € | — | 432,00 € |
| Lena Hoffmann | 280,00 € | — | 280,00 € |
| Kevin Brandt | 432,00 € | — | 432,00 € |
| Ali Demir | 504,00 € | −5,70 € Kraftstoff | 498,30 € |
| Jan Schulz | 492,00 € | — | 492,00 € |
| Felix Braun | 148,00 € | — | 148,00 € |
| Total chantiers | 4206,00 € → 4219,13 € | −155,70 € | 4050,30 € → 4063,43 € |
| Sabine Kraus (bureau) | 760,00 € | — | 760,00 € |
