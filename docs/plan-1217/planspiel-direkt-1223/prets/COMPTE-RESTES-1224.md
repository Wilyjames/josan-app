# Ce que les fenêtres archivées ont laissé · 24.12.2026 (LOTS-RESTES)

Lu : les fiches `inventaire/` et `prets/` de P1 à P7, SRV1, SRV3, S3, S4, S6, S7, A2, A3, K1 à K12. K6 n'a pas de fiche à elle. P1, K7 et K11 travaillent encore : leurs restes leur sont rendus.
Vérifié dans le code de c4/h98-naechste-1224 @ ae178fef865, dans `registre/stand-prod.json` (24.12., 05:59) et dans les fiches des autres. **Rien n'a été rejoué à l'écran pour ce tableau.**
**[code]** = relu dans le code ou le registre aujourd'hui · **[fiche]** = dit par une fiche, pas revérifié.

## Les cinq plus importants, pas faits

| | Reste | Preuve | Pourquoi d'abord | À qui |
|---|---|---|---|---|
| 1 | **Aucune copie prouvée hors de la base** (SRV3 n° 3). La photo de nuit est dans la même base ; les fichiers du stockage n'y sont pas du tout | [code] `workers/sicherung/wrangler.toml:32` dit encore `HYPERDRIVE_ID_A_REMPLACER` ; DECISIONS-1223 : « reste au Chef » | Base perdue = tout perdu | **Le Chef** (`docs/sicherung/INSTALLATION-SIMPLE.md`, 15 min, payant). COORD2 vérifie avant si c'est déjà branché ailleurs (lecture G1) |
| 2 | **LN : accepter la carte entière accepte aussi un jour refusé**, quand un autre jour attend encore (A2, lot 28) | [code] `ln/managementRepository.js:674` ne regarde pas les jours refusés ; `boxDateien.js:33` ne ferme que si plus rien n'attend | Un LN refusé devient facturable sans nouveau papier | Fenêtre des LN, A6 relit |
| 3 | **Krank et Schicht « durchgeführt » le même jour : les deux sont payés** (A2, demandé par COORD4, jamais tranché) | [code] dit en tête de `durchfuehrung/lageZuerst.js` ; une anomalie haute empêche de clore le mois [fiche] | C'est de la paie. Proposition d'A2 : demander ce qui est vrai, au constat | COORD4 tranche, A5 écrit, A6 relit sur 300 mois |
| 4 | **Montants peut-être mille fois trop petits, déjà enregistrés** (« 1.250 » lu 1,25 avant la correction de P1) | `P1-montants-lecture.sql` ; COORD2 l'a noté « encore dû » le 23.12., aucun résultat trouvé | Factures et Nachträge peut-être faux ; on ne sait pas combien | **COORD2** : la lecture, nombres seulement. Corriger seulement avec le oui du Chef |
| 5 | **Une personne krank compte encore « bestätigt » dans les heures du Zwilling** (K10). DECISIONS-1223 dit : « ne compte plus » | [code] `zwillingRegler/leitstand/kette.js:120` : tout ce qui n'est pas « unbestätigt », sans regarder l'absence. La Lage du jour est corrigée (A2 n° 38), pas ce compte | Décidé oui, et l'heure « sûre » est trop haute. À rejouer avant de corriger | Z1 ou Z2 |

**Deux gestes que seul le Chef peut faire** : le n° 1, et « Passwort vergessen » chez l'hébergeur (`P6-PAGE-CHEF-MAILS.md`, pas 1 à 7).

## P · Projets, LN, mails, paie

| D'où | Reste | Sort |
|---|---|---|
| P1 n° 9 | La cloche LV ne compte pas un LN envoyé sans Abruf | FAIT autrement par K11 : une ligne dans Projekte. La cloche, elle, reste comme avant : à décider |
| P1 n° 10 | Le Zwilling lit des tables de Nachträge vides et dit 0 | FAIT [code] : 20261222181100 posée, `fix:nachtrag_quelle_1223` allumée. **Reste `v2/propagation/geldAuftrag.js:177`**, même table vide ; K11 dit qu'aucun écran ne l'appelle : petit, à donner à P1 |
| P1 n° 11, 41 | Téléphone : chevron seul, « Std. » déborde ; attente des points | À DONNER : P1 (active) [fiche] |
| P1 n° 12 | « Marge nicht messbar » : aucun champ pour saisir un Erlös | À DÉCIDER : COORD4. Aussi vu par C2-BAUSTELLE-GANZ |
| P1 n° 14 | « Als einen Nachtrag erfassen » | FAIT [code] : `projekte:nachtrag_gruppe_1223` allumée |
| P1 n° 38 | Bande Josan « nichts zu entscheiden » pendant la lecture | À VÉRIFIER : S5 (active) |
| P1 | Pas essayé : Import Excel du LV, impression, paiement d'un LN | À DONNER : RECETTE |
| **P2** | **Une Schicht « Storniert », ouverte en détail, est encore jugée contre son Sicherungsplan** | À DONNER : A1. [code] `planKontrolle.js#detailWoche` met `status: ""`, `SchichtDetail.jsx:602` ne le passe pas |
| P2 M1 | Liste des dossiers coupée à droite à 1440 | À VÉRIFIER : CSS-BUERO |
| P2 D13 | Quatre yeux sur les réglages | FAIT [code] : 410000 posée |
| P2 | Handschalter à 2 personnes, samedi Werktag | TRANCHÉ (DECISIONS-1223). Restent : jours fériés non jugés pour « werktags » ; Bahnübergangsposten sans fonction propre au plan : COORD4 |
| P3 | Tout | FAIT [code] : 205000, 421000 à 423000 posées, clé allumée. Limite : une ligne réglée reste jusqu'à « Verwerfen » |
| P4 | Ordres du Zwilling invisibles, réponse hors de vue | Repris par Z1 [fiche] |
| P4 | Compter en production les LN Büro bloqués (requête de sa fiche) | LECTURE COORD2 : aucun résultat trouvé |
| P4 | Après un Ja, le journal nomme « Zwilling », pas la personne | À VÉRIFIER : Z1 |
| P5 | Un vrai envoi par Microsoft | À REGARDER par COORD2 lundi 28.12., 08:00 : premier Termin. 440000 posée [code] |
| P6 | Une personne jamais invitée n'a aucun chemin sans mail si les deux services refusent | À DÉCIDER, peu urgent |
| P6 | Message de 7 s au lieu de 9 | LAISSÉ exprès |
| P7 | Cinq gestes par vrais clics | FAIT par A6 (24.12., 00:19). Reste le fichier Excel avec la bibliothèque de production |
| P7 | Trois questions | TRANCHÉES par A6 le 23.12. ; `lohn:vertrag_anteilig_1223` attend un mot du Chef |

## SRV · Serveur

| D'où | Reste | Sort |
|---|---|---|
| SRV1 n° 13 | Ville : « nicht gelesen » au lieu de « kein Recht » au Verbandbuch | À DONNER : LOTS-VILLE. [code] aucun mot de droit dans les deux fichiers nommés |
| SRV1 | Comptes désactivés : état réel des portes (deux lectures) | LECTURE COORD2 : aucun résultat trouvé |
| SRV1 | Les refus ont-ils baissé 24 h après ? | LECTURE COORD2 |
| SRV3 n° 1 | Vérifier la photo de 01:17 UTC du 24.12. | LECTURE COORD2 : aucun résultat trouvé. Celle du jour de la pose était bonne |
| SRV3 n° 6 | Fichiers orphelins : 4,8 s par heure | À DONNER, pas pressé : SRV2 |
| SRV3 n° 7 | Un caractère dans les documents coûte 1,1 s et 475 Ko | À DONNER : SRV2 [fiche] |
| SRV3 n° 8 | Coût du temps réel aujourd'hui | LECTURE COORD2 (G2, deux fois) |
| SRV3 | 56 tables sans usage, 13 index en double, journaux qui grossissent | À DÉCIDER : rien n'est effacé sans le Chef |
| SRV3 | Douze fonctions Edge, pas relues ligne à ligne | À DONNER, pas pressé |

## S · Josan et Smart

| D'où | Reste | Sort |
|---|---|---|
| S3 | Marge des Aufträge (direction) ; Plan/Ist (Statistiker) ; paie d'une personne | LAISSÉ exprès : règle de la maison ou droits |
| S3 | Vorlagen par client, écarts de consommation, santé du serveur, invitations | À DONNER, pas pressé : une fenêtre S |
| S4 | « Was wäre, wenn » seulement dans la Lage ; blocages de plus de 200 ms depuis Stammdaten | À DONNER, pas pressé : S5 ; vitesse : K11 |
| S6 | Pas de bouton pour enregistrer une leçon ; variantes perdues à la fermeture ; coût d'une variante | À DONNER, pas pressé [code : aucun geste trouvé dans planenSmart] |
| S6 | Le lit de la personne qui part n'est pas compté libre | À DONNER : A4, petit |
| S7 | Première réponse sur la ville : 6 à 11 s, but 2 s | EN PARTIE : S1 montre d'abord la liste connue (0,2 à 2 s) ; la ville se prépare d'avance (`planspiel:vorbereiten_1224`) |
| S7 | Un ordre de Josan hors d'un Ablauf manque peut-être dans « entschieden » | À VÉRIFIER : S2 (active) |

## A · Terrain et Personal

| D'où | Reste | Sort |
|---|---|---|
| A2 | Ses clés éteintes | FAIT [code] : celles que j'ai lues sont allumées, `qm:lage_zuerst_1223` comprise |
| A2 | « Rechnung fehlt » pour une Schicht pas encore faite | À VÉRIFIER : P1 |
| A2 | « Alle messbaren Ziele erreicht » au-dessus de « LN fehlt » ; « Punkte warten 0 · ruhig » à côté d'une BG-Anzeige | CORRIGÉ par Z0, 17d07942ea1, à poser |
| A2 | « 5/5 bestätigt » pour un malade | Voir le n° 5 ; écran du plan : A1 |
| A2 | « blitz », nom de code possible dans `EntscheidungsSicht.jsx` ; cloches relues 5 fois à la Durchführung | À VÉRIFIER : A6 ; A5 |
| **A3** | **Le Mitarbeiter ne peut pas répondre à une Rückfrage sur un Tausch ou un Vorschuss** | À DONNER : MA-3. [code] rien trouvé dans MaSonstigeAntraege.jsx |
| A3 | « 📎 AU » pour n'importe quelle pièce | À DONNER : MA-TELEFON, une ligne. [code] App.jsx:21550 |
| A3 | Le check-in montre le jour, pas l'heure | À DONNER : MA-1, une ligne. [code] MaSonstigeAntraege.jsx:108 |
| A3 | Cercle d'imports alarmZentrale / nachtragModell | PLUS TROUVÉ [code] |
| A3 | Congés au prorata | FAIT [code] : « ein », 0 compte change |
| A3 | Motif d'un refus dans le chat ; fin de validité d'une Unterweisung ; Leistungsnachweise dans le Speicher | FAIT [fiche] |
| A3 | « Summe 0 · 0,00 € » au Lohn-Monat, « 0 Einsätze » au Zahlen-Cockpit quand rien n'est lu | Zahlen-Cockpit : « 0 Einsätze » déjà réglé, « 0,00 € » corrigé par Z0, 17d07942ea1, à poser. Lohn-Monat : À VÉRIFIER : A5 |
| A3 | Zones tactiles « ablehnen / genehmigen » qui se touchent | À VÉRIFIER : CSS-TELEFON |
| A3 | Verlauf : taux de paie généraux lisibles par QM et Teamleitung ; lignes du Chat et des Anträge pour tout le bureau | À DÉCIDER : le Chef. Les droits restent comme ils sont ; `verlauf:personendaten_ohne_wert_1223` attend aussi son mot |

## K · La ville

La page a été rebâtie (c4/seite-1223) : les nombres et textes écrits en dur de K1, K7 et K9 visaient l'ancienne. Je ne les ai pas rejoués un par un : **à passer en une fois par LOTS-VILLE avec la page neuve.**

| D'où | Reste | Sort |
|---|---|---|
| K8 n° 3 | Absence confirmée, Schicht dans une heure : aucun cas | FAIT [code] : `faelle/regeln.js:47` |
| K8 n° 6 | « frei, Quelle: Verfügbarkeitsmeldung » pour qui n'a rien dit | FAIT : A1 n° 23 |
| K11 | La fiche d'une Schicht se ferme quand son heure change | FAIT dans la page neuve [code] : `e1-direkt.js`, pas encore en ligne |
| K1 | Boutons trop petits au téléphone | FAIT : `fix:v2_daumen_ziel_1219` allumée |
| K4 | L'absent reste « Fahrer » en vert dans la Fahrgemeinschaft | À VÉRIFIER : LOTS-VILLE ; le filtre `s.abwesend` y est toujours, K4 dit que la valeur n'arrive jamais |
| K4 | Kraftstoff : deux liens pour la même photo, un seul libère « Prüfen » | À DONNER : A4, petit. [code] Teilbelege.jsx:217 |
| K4 | Téléphone : « Tankbeleg fehlt » ne dit pas qu'il a été refusé | À VÉRIFIER : MA-3 |
| K5 | Deux écritures sans geste pendant une panne (`state:anschlaege`, `state:smart-bilanz`) | À VÉRIFIER : MA-3 ou K11 |
| K7 | Le Stopp d'un Bereich n'arrête pas les anciens Abläufe du Netz | FAIT [code] : 206000 posée |
| K9 | Mêmes nombres partout : 7 écarts sur 16 le 23.12. | À REJOUER : LOTS-VILLE (`gleiche-zahl.mjs`) sur la page neuve |
| K10 | Après une panne, `signale` et `folgen` restent incomplets jusqu'au prochain changement | À VÉRIFIER : K7 (active) |
| K12 | Qui porte `sonder.vollzugriff` en production | LECTURE COORD2 : aucun résultat trouvé |
| K12 | 13 profils gardent l'ancienne ville | À DÉCIDER : COORD4 et COORD2 |
| K2, K3 | Moins de clés relues par passage ; « nicht sichtbar » au lieu d'une panne dans `wochenkette` | À VÉRIFIER : LOTS-VILLE |

## Les lectures que COORD2 doit encore, en une fois
`P1-montants-lecture.sql` · `SRV3-GRUND-lecture.sql` (G1 à G6, avec la photo de 01:17 UTC) · la requête de `SRV1-FEHLER.md`, ligne 41 · celle de `P4-LN-AUTO.md`, ligne 35 · qui porte `sonder.vollzugriff`.
