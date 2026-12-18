# concept:v2_selbst_faelle_1217 — V2 · Selbstständigkeit : Fälle je Bereich, comptés par le serveur, Stopp avec Rückgängig (plan 1217, fenêtre V2-SELBST)

**Clé** : `read_from["concept:v2_selbst_faelle_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/selbst/schalter.js` (`selbstFaelleAn`) ; montée dans `src/modules/v2/ansicht/V2Selbst.jsx`
(ligne existante complétée + un import en bas) : elle n'agit que si `concept:v2_ecran_selbst_1217` est AUSSI « an ».

**Rückweg** : clé absente ou ≠ "an" → `V2Selbst` rend l'écran de la fenêtre V2 tel quel (aucune lecture de
`v2_selbst_faelle`). Un Stopp se défait par « Rückgängig » (la valeur d'avant, rendue par la porte) ou « Wieder starten ».
Migration : inverse `supabase/rollback/20261218150000_v2_selbst_faelle_inverse.sql` (retire la fonction de lecture ;
l'écran retombe sur « nicht gemessen »).

## Ce que fait la clé (concept 10.6, 14.5–14.7 ; maquette `#selbst`)
- Par domaine (Planung, Mitarbeiter & Baustelle, Leistungsnachweise, Ressourcen, Verwaltung & Nachweise, Kommunikation,
  Abläufe & Netz ; Projekte et Zentrale si la page les lit) : **losgeschickt / beantwortet / mit Nachweis geschlossen**,
  comptés en **dossiers** (cas distincts), les **Versuche** à part (« 9 Versuche in 4 Fällen »), Heute ou 7 Tage.
- Source : `v2_selbst_faelle(p_tage)` (migration **20261218150000**, ÉCRITE, NON posée) — lecture seule, Geschäftsführung
  seule (`tagesbericht_ablauf_konto() = 'leitung'`), aucune table, aucune donnée :
  - Abläufe & Netz : départs du moteur (`netz_motor_aktionen`, non simulés) par `vorgang_id` ; beantwortet = réponse
    humaine datée après le départ ou dossier fermé ; mit Nachweis geschlossen = Vorgang fermé « erledigt » ou « fakt_da » ;
  - Planung : `autopilot_planung_spur` par `objekt` (les cloches sans objet : Versuche seulement) ;
  - Mitarbeiter & Baustelle : `autopilot_terrain_1214_journal` (une ligne = un dossier) ;
  - Kommunikation : `komm_autopilot_1214_spur` par `bezug` ; geschlossen = Weitergabe tranchée (angenommen / abgelehnt) ;
  - sans trace par dossier (Leistungsnachweise, Ressourcen, Verwaltung & Nachweise) et toute colonne sans source :
    **« nicht gemessen »**, jamais 0. Un compte incohérent (beantwortet > losgeschickt…) est refusé → « nicht gemessen ».
- Moteurs : `v2/autonomie` (`vertragsModus` : « schlägt vor / nach deinem Ja / allein ») et `v2/ausfuehrung/wirkung`
  (`NIVEAU_TEXT` : demandé ≠ réponse ≠ résultat vérifié).
- **Stopp** : le niveau du domaine passe à 1 par la porte EXISTANTE `zwilling_selbststaendigkeit_setzen` — plus de nouveaux
  départs, ce qui est parti reste vérifiable (les comptes restent affichés). **Geschäftsführung seule** (décision tranchée ;
  la porte serveur vérifie `chefin`). **Rückgängig** juste après, sinon « Wieder starten ». Übung : lecture seule.
- Lohn (toujours Stufe 1, jamais lu) et Geld · Lexoffice (jamais automatique) : « ausgeschlossen », sans Stopp.

Paie : rien lu, rien écrit.
