# concept:v2_selbst_faelle_1217 — V2 · Selbstständigkeit : Fälle je Bereich, comptés par le serveur, Stopp avec Rückgängig (plan 1217, fenêtre V2-SELBST)

**Clé** : `read_from["concept:v2_selbst_faelle_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/selbst/schalter.js` (`selbstFaelleAn`) ; montée dans `src/modules/v2/ansicht/V2Selbst.jsx`
(ligne existante complétée + un import en bas) : elle n'agit que si `concept:v2_ecran_selbst_1217` est AUSSI « an ».

**Profil** : Geschäftsführung — `v2_selbst_faelle` liest nur für `tagesbericht_ablauf_konto() = 'leitung'`.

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

## LOT 2 (18.12.2026) — delta `20261218160000_v2_selbst_faelle_2.sql` (150000 posée, jamais modifiée)
Inverse : `supabase/rollback/20261218160000_v2_selbst_faelle_2_inverse.sql` (remet le corps de 150000 à l'identique).
- **Kommunikation** : `tagesbericht_weitergaben` — beantwortet = décidée par la personne elle-même (statut + `entschieden_am`,
  sans décision automatique tracée) ; mit Nachweis geschlossen = décidée et datée, par la personne ou automatiquement.
- **Verwaltung & Nachweise** : `event_log` « sicherheitsrisiko_gemeldet » (`verw_sicherheitsrisiko_melden`) ; dossier = le
  fait de la file unique ; beantwortet = fait fermé par un titulaire (`zwilling_fakt_schliessen`) ; « mit Nachweis » :
  « nicht gemessen » (aucune pièce). Les NK et les documents passent par le Netz (comptés sous Abläufe & Netz).
- **Ressourcen** : `event_log` « autopilot_ressourcen », akteur « automatisch » (Verlauf du pilote) ; dossier = la référence ;
  réponse et preuve : « nicht gemessen ».
- **Leistungsnachweise** : aucun exécuteur ne lit `autopilot:ln_1214` ; ses pas partent par la **Vernetzung**
  (`vernetzung:wirkung_ln_1217`, B55), pas par le moteur du Netz — donc NON comptés ici (ni sous Abläufe & Netz).
  L'écran le dit en toutes lettres au lieu d'un compte (LOT 3, 18.12 : phrase corrigée ; diagnostic L7 corrigé aussi).
- Chaque domaine dit à l'écran ce qui est compté et ce qui manque (`faelle.js` `HINWEIS`).

## LOT 5 (18.12.2026) — libellé §10.2 au-dessus de l'écran
- Clé de V2-TERRAIN `concept:v2_libellen_1218` (AUS : l'écran rendu est le même objet que sans le libellé).
- Modèle pur de V2-TERRAIN réutilisé : `libellen/modell.js` `selbstLibell` + `LibellZeile.jsx` `libellDazu` ; mon adaptateur
  `faelle.js` `selbstKatalogLibell(seite)` lit les chiffres dans le catalogue réel : `zwilling_selbststaendigkeit_lesen`
  → `vorschau` du niveau global → `autonomie/katalog.js` `katalogStand` (« laut Einstellung automatisch » / « bleiben bei
  dir »). Jamais les chiffres du témoin (661/104) ; catalogue non lu ou non cohérent → le libellé dit « nicht gemessen ».
- Geste « Ausführung ansehen » : amène la liste des cas par domaine à l'écran et lui donne le focus (aucune écriture).
