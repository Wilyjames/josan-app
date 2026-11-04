# Questions laissées au propriétaire (rien ne bloque : chaque point a une décision provisoire)

| # | Constat | Question | Décision provisoire cette nuit |
|---|---|---|---|
| Q1 | AUD-D17-009 | Maison sans Zuordnung : Leerstand (simulation) ou chantier de rattachement (Wortlaut 45, Konzept 07.08) ? | Wortlaut gardé ; l'écart est rendu visible ; la règle « Leerstand » est sur `audit/vorschlag-g4a-leerstand`. |
| Q2 | AUD-D12-001 | Deux contrats sur un mois (prolongation) : compter 1 loyer (98 €, simulation) ou ce qui est réellement versé (196 €) ? | 98 € comptés, l'écart plan/versé affiché. |
| Q3 | AUD-D12-004 | Logement : compter des nuits (réel) ou des jours bornes incluses (simulation : 9,80 €) ? | Inchangé (jours). |
| Q4 | AUD-D16 Zuschläge | Zuschläge sur Grundlohn seul (écran « % vom Grundlohn ») ou sur Grundlohn + Funktionszusatz (calcul actuel) ? | Voir rapport du lot Lohn (proposition sur branche à part). |
| Q5 | AUD-D01-G1-008 | assistent-ki pour les MA : interrupteur e22_12 (AUS par ta décision K1E-03 du 31.10). | Inchangé. |
| Q6 | AUD-D20-G5-009 | Liste « Meine Unterschriften » dans l'app MA ? | Rien construit (aucune source). |
| Q7 | AUD-D12-008 | Retirer l'accès client (REVOKE) aux 11 tables relationnelles mortes ? | Proposition sur `audit/vorschlag-g4a-tote-tabellen` (aucun droit modifié cette nuit). |
| Q8 | Secret | Changer le mot de passe de campagne (fuite locale corrigée, voir DECISIONS n°7). | À faire au réveil. |

## Q11 — Droit « Nachtrag entscheiden » pour l'Einsatzleiter (AUD-D14-001)
Sur staging, einsatzleiter a schreiben.nachtrag_entscheiden ; le catalogue le réserve à Master et Chefin. La nouvelle garde serveur suit role_permissions, donc l'Einsatzleiter pourra toujours décider. Retirer ce droit ? (rien modifié)

## Q12 — Purge automatique des photos de fin de chantier > 6 mois (AUD-BACK-G6-031, staging seulement)
Préparée (supabase/nur-staging/20261104030800), non appliquée : la première suppression tomberait le 03.04.2027. On l'active ?

## Q13 — Seconde Freigabe Kraftstoff pour la même Schicht (AUD-D11-401) / avertissement « kein Fahrzeug eingeplant » (D11-411) / référence de virement (D11-408)
Actuellement : seconde Freigabe refusée sauf motif écrit. Faut-il un droit dédié ? Avertir si aucun véhicule n'est planifié ? Exiger une référence de virement ?

## Q14 — Leistungsnachweise
a) Signer un LNW seulement après Freigabe (concept §5/§6.1, simulation) ou aussi un brouillon complet (décision 02.10, Wortlaut 516) ? Interrupteur prêt, laissé éteint.
b) Un contrôle « classique » geprüft compte-t-il comme « angenommen » (contre Wortlaut 266) ?
c) Archiver les 64 racines LNW en double et les versions identiques consécutives (après sauvegarde) ?
d) Tables relationnelles LN/Kraftstoff non alimentées : les alimenter ou les déclarer inutilisées ?
