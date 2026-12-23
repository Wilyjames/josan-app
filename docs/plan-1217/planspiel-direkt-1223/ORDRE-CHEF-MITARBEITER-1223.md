# QUATRIÈME ORDRE DU CHEF (23.12.2026, 11:24) → COORD4, compte 4 : l'app du Mitarbeiter, auditée en entier et corrigée en entier

**Les mots du Chef :**
> « Même l'app cote mitarbeiter doit être complètement auditée pour corriger tous les erreurs, tous les rouges et même les problèmes de CSS. Demande à l'autre compte de s'en occuper. »

> (11:38) « Ce n est pas seulement sur le telefone meme sur lordinateur »

**Donc aussi sur l'ordinateur :** chaque écran du Mitarbeiter est ouvert et mesuré à 360 ET à 1024 et 1440 (bureau, souris, clavier), pas seulement sur le téléphone. Même chose pour les bancs de vitesse.

Il le demande pour la deuxième fois aujourd'hui (ordre 3, partie B, ligne MA). Une seule fenêtre (MA-TELEFON) pour tout le téléphone du Mitarbeiter ne suffit pas : elle fait un très bon travail sans réseau, mais aucun tableau ne dit que **chaque** écran a été ouvert, mesuré et corrigé. C'est ce qu'il attend.

## Ce qui existe déjà : on complète, on ne recommence pas
- MA-TELEFON, lot 1 : tout ce qui se saisit sans réseau.
- CSS-TELEFON, lots 1 à 3 : bande des modules, fenêtres, en-têtes, bouton « J ».
- SRV1, en production depuis 11:09 (h96e) : la saisie d'aujourd'hui ne se perd plus quand on change de jour ; l'app ne demande plus ce que le serveur lui refuse.

## Les fenêtres (Opus 5.6, une par groupe d'écrans, fichiers séparés)
| Fenêtre | Écrans et gestes |
|---|---|
| **MA-1 · Meine Arbeit** | Anmeldung, « Passwort vergessen », Ouverture, Heute, Plan et semaines, Schicht ouverte, « Bestätigen », « Kann nicht », demande d'Ersatz reçue, Team et Teamleiter vus du Mitarbeiter, Treffpunkt, Fahrt, « vor Ort », « Feierabend » |
| **MA-2 · Meine Nachweise** | Zeiten, Tagesbericht (tous les statuts, un jour passé, un jour futur), photo et signature du LN, Checkliste, Material demandé et rendu, PSA, Unfall, Verbandbuch, Qualifikationen et leurs dates |
| **MA-3 · Meine Sachen** | Abrechnungen (lire, ouvrir, télécharger), Dokumente, Urlaub, Krank, Vorschuss, autres Anträge, Tank, Fahrzeug et Übernahme, Unterkunft, Profil, Einstellungen, Sprache, Chat, Mitteilungen, cloche, Suche, Hilfe et Tutorial, installation de l'app |
| **MA-TELEFON** (continue) | réseau coupé 8 s et 5 min, vieux téléphone, reprise, ouverture |
| **MA-CSS** (CSS-TELEFON continue ici) | chaque écran ci-dessus à **320, 360, 390, 414, 768, 1024 et 1440**, clair et sombre, texte du téléphone agrandi à 130 %, clavier ouvert, téléphone couché |
| **MA-RECETTE** | n'écrit aucun code : rejoue chaque correction dans l'app montée |

## La méthode, la même pour tous
1. **Un tableau par fenêtre, `inventaire/MA-<…>.md` : une ligne par écran ET par geste.** Colonnes : écran ou geste · ouvert à 360 (heure) · juste ? · compréhensible ? · rapide ? · erreurs de la console · CSS aux sept largeurs · défaut · correction (sha) · preuve après. Deux états seulement : FAIT ou MANQUE. **Un écran qui n'est pas dans le tableau compte comme MANQUE.** La liste des écrans se calcule depuis le code (routes, onglets, fenêtres ouvertes par le Mitarbeiter), pas de mémoire.
2. **Quatre personnes différentes** au banc : une Schicht aujourd'hui ; aucune Schicht cette semaine ; Schicht de nuit avec Unterkunft ; conducteur avec véhicule et Tank. En plus : un compte tout neuf sans aucune donnée.
3. **« Tous les rouges », c'est trois choses** : a) les tests rouges de la suite entière qui touchent le Mitarbeiter ; b) les erreurs réelles de l'app (liste ci-dessous, et la console du navigateur sur chaque écran : zéro) ; c) chaque rouge affiché au Mitarbeiter : est-il vrai, dit-il quoi faire, disparaît-il quand c'est fait ?
4. **CSS, mesuré et pas jugé à l'œil** (script de CSS-SOCLE) : rien coupé, rien caché par la barre du bas ou le clavier, rien qui déborde, zone du doigt 44 × 44, texte jamais sous 12, contraste 4,5, une seule couleur par sens.
5. Mots simples, « du » partout, aucun mot technique, dates TT.MM.JJJJ, « nicht gelesen » plutôt qu'un faux 0.
6. Vitesse au téléphone (360 × 780, processeur × 4, 4G) : chaque écran utilisable en moins de 3 s après le premier toucher ; dire la valeur avant et après.

## Les erreurs réelles en production, du 22. au 23.12. (compteur de l'app, toutes personnes)
| Demande | Erreur | 22.12. | 23.12. jusqu'à 11:25 | Où on en est |
|---|---|---|---|---|
| `arbeitsunfaelle_eigene` | refus du serveur (42501) | 52 | 20 | corrigé par SRV1, posé à 11:09 : à confirmer ce soir (doit rester à 20) |
| `verbandbuch_lesen` | refus (42501) | 36 | 11 | pareil (11) |
| `tagesbericht_vertretungsplan` | refus (42501) | 7 | 0 | pareil |
| `zwilling_frist_wirkung` | « Ausgeschaltet » (55000) | – | 156 | posé à 11:09 : à confirmer |
| `kv_zeilen_lesen`, `plan_woche_lesen`, `plan_wochen_lesen`, `app_state`, `glocke_meldungen`, `notifications` | réseau du téléphone | 69 | 16 | MA-TELEFON : aucune ne doit devenir un faux message ou un écran vide |
| `kv:state:ln`, `state:unterkunft`, `state:antraege`, `state:distanzmatrix`, `plan_woche_lesen`, `kv_tabellen_lesen` | trop long côté téléphone | 3 | 6 | MA-1 et MA-3 : lire seulement les lignes de la personne |

## Règles
Numéros de migration : MA-1 `20261223560000–564999`, MA-2 `565000–569999`, MA-3 `570000–574999`. Droits (`role_permissions`) jamais changés. Rien de la paie calculé ou modifié : le Mitarbeiter lit SES Abrechnungen, rien d'autre. Aucun message, aucune cloche, aucun mail à une vraie personne pendant les essais. Base : `reprise/c2-h96-tete-1223` @ 630a1ddafe2 (h96e, en production). Clé livrée éteinte seulement si le comportement change pour quelqu'un ; une correction de défaut part sans clé.

## À rendre
- **Un premier lot PRÊT aujourd'hui**, puis un lot par groupe d'écrans, dès qu'il est vert : `prets/MA-<…>.md` et une ligne dans `REUNION-H97.md`. Je pose.
- `inventaire/MA-TOTAL-1223.md` : combien d'écrans et de gestes, combien ouverts, combien de défauts trouvés, corrigés, restants. **Le nombre restant doit arriver à zéro.**
- Pour le Chef : une planche d'images avant et après (données inventées), à 360, sans vrai nom.
