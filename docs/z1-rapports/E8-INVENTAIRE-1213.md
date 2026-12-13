# E8 · Inventaire des 10 cartes du Cockpit Netz (13.12.2026)

Base : `91e1d21d51` (fusion de la pose 2). Lecture seule, aucun code modifié.
Question posée pour chaque réglage : a-t-il déjà, dans le Regler (`src/modules/zwillingRegler/**`), un équivalent au même effet (même RPC, même table) ?

**Réponse courte : non, pour tous les réglages qui écrivent.**
- Le Regler n'appelle aucune RPC `netz_*` ni `tagesbericht_draht*` (grep sur `src/modules/zwillingRegler`).
- Ses RPC d'écriture sont `zwilling_frist_setzen`, `zwilling_regler_soll_setzen`, `zwilling_autonomie_setzen`, `zwilling_profil_traeger_setzen`, `zwilling_vertretung_setzen`, `zwilling_szenario_*` et `zwilling_katalog_setzen`. Elles écrivent dans d'autres tables (catalogue, Fristen, Soll, niveaux, Träger).
- Le Cockpit écrit dans le moteur du Netz : `netz_motor_*`, `netz_steuerung_*`, `netz_signal_kanaele`, `netz_funktion_last`, `netz_pause_fragt` et `tagesbericht_draht_entscheidungen`.

Montage commun : `AblaufVerwaltung.jsx:351`, `cockpitAn` = Leitung + `netz:cockpit_1202` ; `an.steuerung` = `tagesbericht:netz` (+ `modul`, `ablauf`) + `zwilling:steuerung_1201`. « Leitung » côté client : `wasWaereDarf` = `istProfil && istAdmin` (`sonder.vollzugriff`).

## 1. Steuerung des Netzes — `NetzSteuerung.jsx`
Montage : `NetzVorschlaege.jsx:147`, `darfEntscheiden && netzSteuerungAn()`. Sous Cockpit, seulement dans l'« Expertenansicht ».
Garde serveur : `netz_steuerung_leitung()` → `netz_motor_leitung()` (Leitung + `netz:motor_1201`) + `netz:steuerung_1201`.

| Réglage | Écrit par | RPC (args) | Tables | Équivalent Regler |
|---|---|---|---|---|
| Testmodus, höchste Stufe, Einspruchsfrist Stufe 2, Höchstens Gesten / Glocken-Empfänger pro Lauf, Standardstufe ×4, Eskalation ×4 (brouillon `werte`) | « Simulieren » puis « Übernehmen » | `netz_steuerung_simulation_melden(p_werte,p_stufen,p_version,p_ergebnis)` ; `netz_steuerung_anwenden(p_werte,p_stufen,p_grund,p_version,p_simulation)` (déf. 20261205100800) | `netz_steuerung_simulationen`, `netz_motor_einstellungen` (+`_verlauf`), `netz_steuerung_versionen`, `netz_steuerung_freigaben` | **non** |
| Stufe par Signal / Ablauf / Schritt / Funktion (brouillon `stufen`) | idem | idem | `netz_motor_stufen` (via `netz_motor_stufe_setzen`) | **non**. Le niveau 1–5 du Regler (`zwilling_autonomie_setzen`) est celui d'une ligne du catalogue, pas `netz_motor_stufen`. |
| Revenir à une version | « Zurücksetzen » (+ « Zurücksetzen simulieren ») | `netz_steuerung_zurueck(p_version,p_grund[,p_simulation])` (déf. 20261205101100) | mêmes tables | **non** |
| Einstufung frei / geschützt (sous-carte NetzSchutzEinstufung, `netz:schutz_liste_1202`) | « Einstufen » | `netz_schutz_einstufen(p_art,p_element,p_kategorie,p_version,p_bestaetigt,p_grund)` | `netz_schutz_klassen` | **non** |
| Schritt steuern (sous-carte, `zwilling:schritt_steuerung_1204`) : ordre, condition de fin, Automatik, Einstufung | « Übernehmen » / « Zurücksetzen » | `netz_schritt_steuerung_anwenden/ende/zurueck` (+ `_pruefen` qui n'écrit rien) | `netz_schritt_steuerung_versionen`, `tagesbericht_ablaeufe`, `netz_schutz_klassen` | **non**. Le Regler règle la Frist d'une étape (`zwilling_frist_setzen`), ni l'ordre, ni la fin, ni l'Automatik. |
| Rapport « Drucken », onglets | — | aucune (`window.print`) | — | vue |

## 2. Verbindungen (Stufe) — `NetzVerbindungen.jsx`
Montage : `NetzVorschlaege.jsx:146`, `darfEntscheiden` (toujours vrai) ; aucune clé propre. Serveur : `tagesbericht_ablauf_konto()='leitung'`.

| Réglage | RPC (args) | Table | Équivalent Regler |
|---|---|---|---|
| « Ja » (Vorschlagen erlauben, Stufe 1) | `tagesbericht_draht_entscheiden(p_draht_id,p_entscheidung:'ja',p_stufe:1,p_version)` | `tagesbericht_draht_entscheidungen` | **non** |
| « Nein » | idem, `'nein'`, `p_stufe:0` | idem | **non** |
| « Zurücknehmen » | idem, `'offen'`, `p_stufe:0` | idem | **non** |

## 3. Funktion einstellen — `FunktionReglerKarte.jsx`
Montage : `NetzCockpit.jsx:495`, `funktionReglerHier` (`an.wasWaere` + `an.steuerung` + `zwilling:funktion_regler_1204` + Leitung). Serveur : `netz_funktion_last_leitung()`.

| Réglage | RPC | Table | Équivalent Regler |
|---|---|---|---|
| Höchstlast pro Tag d'une Funktion (« Übernehmen », après « Durchspielen ») | `netz_funktion_last_anwenden(p_entwurf,p_grund,p_stand,p_ergebnis)` | `netz_funktion_last`, `netz_funktion_last_versionen` | **non** |
| « Zurücksetzen » d'une version | `netz_funktion_last_zurueck(p_version,p_grund)` | idem | **non** |

Remarque : ce sont les 17 Funktionen du Tagesbericht, pas des profils de l'app. Ce réglage n'est pas un destinataire du catalogue et ne le double pas (fiche alt_rueckbau).

## 4. Kanal und Ruhezeiten — `SignalKanalKarte.jsx`
Montage : `NetzCockpit.jsx:503`, `an.steuerung` + Leitung + `netz:signal_kanal_1204`. Serveur : `netz_signal_kanal_leitung()`.

| Réglage | RPC | Tables | Équivalent Regler |
|---|---|---|---|
| Kanal, Ruhezeit von–bis, Sammelmeldung um, Wochenende ruhig (par signal ou `*`) | `netz_signal_kanal_anwenden(p_entwurf,p_grund,p_stand,p_ergebnis)` | `netz_signal_kanaele`, `netz_signal_kanal_versionen` | **non** |
| « Zurücksetzen » | `netz_signal_kanal_zurueck(p_version,p_grund)` | idem | **non** |

## 5. Entlastung — `EntlastungKarte.jsx`
**N'écrit rien.** « Durchspielen » calcule en mémoire (lectures `netz_messung`, `netz_schutz_einstufung`) ; « Simulieren und entscheiden » transmet un brouillon en mémoire à NetzRegelTest (`entwurfOeffnen`). C'est une vue de calcul, sans réglage propre. Le Regler n'a pas cette vue.

## 6. Ablauf und Kette — `KetteFusionKarte.jsx`
**N'écrit rien.** Vue : Ablauf ↔ Kette sur une ligne, double départ, double cloche (lecture `state:ketten`). Pas de réglage. Le Regler n'a pas cette vue.

## 7. Pause — `NetzPauseFragtKarte.jsx`
Montage : `NetzCockpit.jsx:514`, `an.steuerung` + `netz:pause_fragt_1204` (aucune garde expertenZu). Serveur : `netz:pause_fragt_1204` + `netz_steuerung_leitung()`.

| Réglage | RPC | Tables | Équivalent Regler |
|---|---|---|---|
| « Automatik pausieren » (stufe_max → 1) | `netz_pause_fragt_setzen()` | `netz_motor_einstellungen` (+`_verlauf`), `netz_steuerung_versionen`, `netz_pause_fragt` (+`_verlauf`) | **non** |
| « Automatik fortsetzen » | `netz_pause_fragt_fortsetzen()` | idem | **non** |

## 8. Lernen — `LernKarte.jsx` — VUE
N'écrit rien : des propositions (Frist par médiane, escalades, étapes déplaçables) et un brouillon transmis en mémoire à NetzRegelTest. **Aucune vue équivalente** dans le Regler : `leitstand/lernen.js` montre prévision et réel, ce sont d'autres données. **Elle reste.**

## 9. Messung — `MessungKarte` (NetzCockpit.jsx:687) — VUE
N'écrit rien (lecture `netz_messung`). **Aucune vue équivalente** : `zwillingRegler/messung/` mesure maillons et objectifs (`zwilling_messung_lesen`), pas les durées réelles des étapes du Netz. **Elle reste.**

## 10. Was wäre — `WasWaereKarte` (NetzCockpit.jsx:560) — VUE
Calcul en mémoire. La seule écriture vient d'`AusfallUebernehmen` (`zwilling:q6_konzept_1213`), qui appelle `zwilling_szenario_speichern/uebernehmen/verwerfen`, déjà des portes du Regler (même RPC).
Équivalent partiel : « Ausfall » existe dans `etape5/WasWaerePanel.jsx`, à la bande de module, pas dans le Regler. « Ereignis », « Mehr » et « Kombi » n'existent pas dans le Regler. **Elle reste.**

## Ce que je propose de coder (étapes 2 à 5)
1. Une section repliée « Erweitert » dans l'Übersicht du Regler, sous la page unique, derrière la clé neuve `zwilling:eine_seite_rueckbau_1213`. Elle porte les réglages sans équivalent : Steuerung (avec Schutz et Schritt steuern), Verbindungen, Funktion einstellen, Kanal und Ruhezeiten, Pause.
   - On réutilise les **mêmes composants et les mêmes repositories**, donc les mêmes RPC et les mêmes arguments, aucune logique serveur neuve, aucune migration.
   - On garde les mêmes conditions de montage (clés et Leitung).
2. Sous la même clé (avec la page unique allumée), le Cockpit cache ces 5 cartes.
3. Un banc prouve, pour chaque réglage, que l'appel parti du Regler est le même que celui parti du Cockpit : même RPC, mêmes arguments.
4. Restent au Cockpit : Messung, Lernen, Was wäre (vues sans équivalent), Entlastung et Ablauf und Kette (vues sans réglage, sans équivalent).
5. Page : aucun réglage ajouté par profil, la règle des trois par profil reste tenue. Tout le reste va dans « Erweitert ».

## Constat en passant (non corrigé, hors périmètre)
- `NetzVorschlaege.jsx:20` : l'import de `fehlerKlartext` est derrière un `//` sur la même ligne, mais il est appelé à la l.92. Si une geste lève une erreur, ReferenceError dans le `catch`.
