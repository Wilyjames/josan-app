# R9 · gf:profil_v2 — « menu GF + 4 onglets » — staging seul, 22.11.2026

**Verdict : OUI avec réserve.** AUS = même écran qu'avant. AN = menu GF réduit et 4 onglets, Aufgabenblick d'abord, menu Administrator inchangé, 0 écriture. Réserves : le menu ne suit pas la fiche sur Material/Kraftstoff et Projektierung, et les noms des onglets prêtent à confusion.

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (17:57Z). **Laissée « an ».** Pendant l'essai, gf:cockpit_periode et gf:kachel_nicht_gemessen étaient déjà « an ».
- Paquet servi : index-CAgI4k_b.js (build annoncé fd93c08627). Compte r9-m6-1117 : profil **Geschäftsführung** (chefin) à 390 et 1280, et profil **Administrator** (master) à 1280 pour le contrôle.
- Essais : AUS 17:52Z, AN 17:53Z, arrivée et « Details ansehen » 17:56Z.
- Garde réseau : prod bloquée (0 requête) ; toute écriture coupée avant le serveur.

## AUS
- Empreinte du texte de l'écran Cockpit (chiffres masqués) : **identique** à celle prise juste avant d'allumer, à 390 et à 1280. Pas d'onglets. Menu chefin : les 20 groupes d'aujourd'hui.

## AN
| | Constat |
|---|---|
| Menu chefin | GESCHÄFTSFÜHRUNG (une entrée, le cockpit) · PLANUNG (Wochenplan, Wochen-Übersicht, Wochenbilanz, Postfach, Datencenter, LN, Notation) · KOMMUNIKATION · UNTERKUNFT & FAHRTEN · **et SICHERUNGSPLANUNG / Projektierung** |
| Onglets | Aufgabenblick, Lagebild, Abteilungen im Blick, Steuerung & Leitlinien ; hauts de 44 px ; à l'arrivée c'est **Aufgabenblick** qui est ouvert |
| Aufgabenblick | Offene Entscheidungen, Meine Aufgaben, Neue Berichte, Ziele zu prüfen |
| Abteilungen im Blick | Lagebild (Ampel « handeln », Gewinn = montant affiché, Abteilungen handeln, décisions ouvertes) + une Kachel par Abteilung avec Ampel, décisions ouvertes et « Details ansehen » (11 boutons) |
| Details ansehen (lecture) | ouvre l'écran existant (essayé une fois, Verwaltung) ; 0 écriture |
| Menu Administrator | **identique** en AUS et en AN (même empreinte, 91 entrées, pas d'onglets) |
| Défilement en travers | non, sur les 4 onglets, à 390 et 1280 |

## Réserves (à trancher par M4 / le propriétaire, pas un défaut de sécurité)
1. **Material et Kraftstoff sortent du menu de la chefin.** La fiche dit « PLANUNG (Material et Kraftstoff y sont) ». Le code copie le groupe PLANUNG de NAVG tel quel, et Material et Kraftstoff y sont des groupes à part. Cela suit la phrase du propriétaire (« tout sort sauf Disposition et Kommunikation »), mais pas la fiche.
2. **Projektierung (SICHERUNGSPLANUNG) reste dans le menu**, alors que la fiche dit que tout le reste sort.
3. **Noms.** L'onglet « Lagebild » montre l'ancien Zahlen-Cockpit (Kompass, Gesamtlage, Dashboards), alors que la section nommée « LAGEBILD » est dans l'onglet « Abteilungen im Blick ». Cet onglet contient aussi une section « Steuerung & Leitlinien », qui a déjà son propre onglet. En haut, le titre reste « Zahlen-Cockpit », alors que la barre du bas dit « Geschäftsführung ».
4. À 390, « Details ansehen » ouvre l'écran cible déjà défilé vers le milieu, pas en haut.

## Écritures, erreurs
- AUS et AN : **0 écriture**, 0 requête vers la prod.
- Erreurs de page : 0. HTTP ≥ 400 : 0. Console : 0.

## Limites
- Aucun bouton qui décide ou écrit n'a été pressé. Seuls les onglets, le menu et un « Details ansehen » ont été touchés. Les Offene Entscheidungen n'ont pas été ouvertes.
- « Au bit près » est vérifié sur le texte de l'écran et sur la liste du menu, pas pixel par pixel (les compteurs vivants bougent).
- Captures `scratchpad/r9-1122/gf3/shots/k3-*` ; sorties `gf3/out-k3-*.json`.
