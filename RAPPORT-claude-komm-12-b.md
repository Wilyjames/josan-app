# RAPPORT — claude/komm-12-b (fenêtre KOMM-12 : Team Dispo, Team Mitarbeiter, messagerie)

Écrit le 11.11.2026, avant l'archivage de la fenêtre (ordre de Wilfrid, relayé par A).

## 1. En PROD

- Dernière tête fusionnée et déployée : **6993d2dfae** (train 26c @b5ae5e4a89, index BmPE5mkt).
- Migration **20261110110000_komm12_alle_geburtstage.sql** (anniversaires, lecture seule) : en prod depuis le 10.11, 11:20Z.
- Hotfix du 10.11, tous en prod :

| n° | commit | contenu |
|----|--------|---------|
| (7) | 4b21ef05ea | saisie WhatsApp Dispo (§55) + MA (§20, `WaEmoji.jsx`), feuille « Anhängen » |
| (8) | be76c71cfd | photo d'un groupe neuf affichée (`kommAnsicht.js` bild) + choix de la photo dans « Neue Gruppe » |
| (9) | 95c3f9209f | vocal lisible au téléphone, `#pinned` vide retiré, saisie premium (§57–58) |
| (10) | e069a97677 | Nachrichteninfo au téléphone (§59) |
| (11) | abafafa3f1 | saisie au zoom : texte 16 px, rangée sans débordement (§60, MA §21) |
| (12)+(12b) | fad34638ac + 6993d2dfae | Kamera / Galerie respectent la garde des pièces jointes |

## 2. Poussé mais PAS en prod

Rien : seul ce rapport (un fichier `.md` à la racine, sans effet sur l'app) est au-delà de 6993d2dfae.

## 3. POINT D'ARRÊT

Aucun travail en cours, aucun WIP. Le dernier lot (12b) est livré et déployé.
Prochaine action possible, si Wilfrid la choisit (voir §5) : point 2, 8 ou 10 de la liste ci-dessous.

## 4. Points faibles de Team (liste demandée par Wilfrid le 10.11)

1. **Pièces jointes dans les groupes** : pas d'envoi de photo ou de document dans un groupe, Ganzes Team ni Alle Mitarbeiter (`GRUPPE_ANHANG_SERVER = false`, `src/modules/dispoteam/kommServer.js:261`). Le message « Anhänge in Gruppen kommen bald » s'affiche. Il faut une migration serveur.
2. **Vidéos** : borne d'environ 2,5 MB (`prepFile`, `src/lib/files.js:18`), donc presque aucune vidéo ne passe. Galerie est limitée aux images.
3. **Messages vocaux côté Mitarbeiter** : envoi seulement côté Dispo ; le Mitarbeiter ne peut qu'écouter.
4. **Anniversaires** : aucun champ de refus ou de confidentialité (DETTE notée dans la migration 20261110110000). Il faudra une colonne et une migration.
5. **Zoom** : le défaut exact de Wilfrid n'a pas été reproduit. La cause la plus probable (zoom automatique de Safari sous 16 px) est corrigée. À reconfirmer avec l'appareil, le navigateur et le niveau de zoom si le défaut revient.
6. **Alle Mitarbeiter côté MA** : pas vérifiable à l'écran en DEV (le composant rend `null` sans session serveur).
7. **Tests** : la suite complète ne tient pas dans le temps d'exécution d'une session. Seuls les bancs ciblés ont tourné, tous verts.
8. **Photos de groupe** : stockées en data URL dans `team_gruppen.bild` et renvoyées par `team_gruppen_meine` à chaque rafraîchissement. La liste peut devenir lourde sur réseau mobile.
9. **Bouton Josan** : masqué au téléphone en plein écran quand un fil est ouvert (§58), donc inaccessible pendant l'écriture.
10. **Émojis** : choix réduit (24 côté MA, liste `EMO` fixe côté Dispo), sans recherche.

Points 2, 8 et 10 : faisables sans migration. Points 1, 3 et 4 : migration (numéro du coordinateur et phrase de Wilfrid).

## 5. Demandes de Wilfrid encore ouvertes

- **Choix** parmi les points 2, 8 ou 10 ci-dessus : en attente de sa réponse.
- **Joindre le nouveau coordinateur** (session_01UVC4SsMGAjbDYWFiz6cwMd, autre compte) : injoignable par send_message (« resource not found »). Trois options proposées à Wilfrid : il fait le relais, un fichier de RENDUS sur la branche, ou une session sur son compte. En attente de sa réponse.
- **Module « matériel loué »** : confié à A, puis au train 27 (branche a/miet-material-1011). KOMM-12 n'y a rien fait.

## 6. Règles à garder pour la suite

- Staging avant prod ; pas de `--nur-produktion`.
- Une migration en prod exige la phrase de Wilfrid.
- Ne jamais réécrire une migration déjà appliquée.
- Quand les lignes de `KommTeam.jsx` bougent, refabriquer lauf4/liens ⑦.
- Bancs à lancer après un changement dans Team : `src/modules/dispoteam`, `src/modules/chat`, `src/modules/maTeamB1`, `src/modules/maTeamB2`, `src/__tests__/design*`, `src/__tests__/komm*`.
- Le banc `komm-rubriken` lit la garde des pièces jointes **mot pour mot** : `if (istGruppe && !GRUPPE_ANHANG_SERVER) { … }`.
