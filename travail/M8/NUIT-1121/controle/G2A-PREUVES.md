# G2a — preuves AUS/AN des 4 clés, sur le code de la PROD 2fa30c8c64 (F3, 09:36Z)

F3 ne fait pas de R9 staging avec écriture (MANDAT « aucune écriture en base », pas de compte de test, n°174). Voici ce qui tient lieu de preuve côté code, rejoué à 09:35Z dans un worktree détaché sur 2fa30c8c64 (le code des 4 lots est DANS la prod) :

| clé | lot | bancs (sur 2fa30c8c64) |
|---|---|---|
| bautagebuch:abgelehnt_entwurf_1121 | n°48 bautagebuch-entwurf @e1605ad49d (dans prod) | src/__tests__/nuit-1121/lnw-bautagebuch-abgelehnter-entwurf.test.jsx |
| ma:anforderung_karte_bis_dokument_1121 | n°40 anforderung-karte-bleibt @9768f54608 (dans prod) | src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js |
| ma:wochenplan_knopf_ehrlich_1121 | n°60 wochenplan-knopf @4fdce1a049 (dans prod) | src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js + wochenplan-knopf-nur-unsicher.test.jsx |
| team:pastille_vollstaendig_1121 | n°82 team-pastille @4d241224b2 (dans prod) | src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx (+ audit-schirm-rendu) |

Résultat : **5 fichiers, 25/25 verts** (témoins AUS = l'écran d'aujourd'hui inchangé ; AN = le comportement corrigé). Détail essai par essai ci-dessous.
Rouge AVANT / vert APRÈS : voir les RENDU des lots (personal/RENDU-anforderung-karte-bleibt.md, ma/RENDU-wochenplan-knopf*.md, ma/RENDU-team-pastille.md, RENDU lnw n°48).

Ce qui reste au R9 réel (écran servi par staging) : M6 en LECTURE seule, ou CTRL recalcule la carte du sous-groupe. F3 ne bloque pas.

```
 ✓ |baenke| src/__tests__/nuit-1121/lnw-bautagebuch-abgelehnter-entwurf.test.jsx > Bautagebuch · le brouillon refusé > ① clé AN : la feuille rouverte porte ce qu'il avait écrit, sous le motif 
 ✓ |baenke| src/__tests__/nuit-1121/lnw-bautagebuch-abgelehnter-entwurf.test.jsx > Bautagebuch · le brouillon refusé > ② témoin, clé AUS : aujourd'hui — le motif, et le formulaire vide
 ✓ |baenke| src/__tests__/nuit-1121/lnw-bautagebuch-abgelehnter-entwurf.test.jsx > Bautagebuch · le brouillon refusé > ③ la règle : le lieu exact, une entrée qui porte son texte, la clé AN �
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > le nom de la clé
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > carte absente → AUS : le bouton reste, même pour un clic sa
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > carte vide → AUS : le bouton reste, même pour un clic sans 
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > « aus » → AUS : le bouton reste, même pour un clic sans e
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > « ein » → AUS : le bouton reste, même pour un clic sans e
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > true → AUS : le bouton reste, même pour un clic sans effet 
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-karten.test.js > nuit 1121 · ma:wochenplan_knopf_ehrlich_1121 — les cartes > « an » seul allume : pas de bouton pour un clic sans effet, 
 ✓ |baenke| src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js > profil MA · le carton « Dokument angefordert » et la lecture de la cloche > les DEUX clés « an » : la cloche LUE
 ✓ |baenke| src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js > profil MA · le carton « Dokument angefordert » et la lecture de la cloche > les deux clés « an » : la cloche RET
 ✓ |baenke| src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js > profil MA · le carton « Dokument angefordert » et la lecture de la cloche > TÉMOIN — AUS : aujourd'hui, la cloch
 ✓ |baenke| src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js > profil MA · le carton « Dokument angefordert » et la lecture de la cloche > la clé du carton SEULE ne fait rien : 
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-nur-unsicher.test.jsx > nuit 1121 · « Wochenplan bestätigen » après un « Noch unsicher » en mode update > prémisse : la carte « unsic
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-nur-unsicher.test.jsx > nuit 1121 · « Wochenplan bestätigen » après un « Noch unsicher » en mode update > ROUGE sur la base : sous l'in
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-nur-unsicher.test.jsx > nuit 1121 · « Wochenplan bestätigen » après un « Noch unsicher » en mode update > témoin AUS : l'app d'avant �
 ✓ |baenke| src/__tests__/nuit-1121-ma/wochenplan-knopf-nur-unsicher.test.jsx > nuit 1121 · « Wochenplan bestätigen » après un « Noch unsicher » en mode update > sous l'interrupteur, une Schi
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > ROUGE sur la base : la somme prend le reste (Alle, Gruppen, Sakra-
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > le reste compte comme les lignes de la liste de Team (chatsZeilen)
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > sous EIN : le compteur lit, range 6, et la pastille de l'onglet di
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > Nur-Ansicht (vue empruntée) : Alle et Gruppen ne sont PAS demand�
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > pas Sakra : le Sakra-Kanal ne compte pas ; sans fiche : rien
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > AUS (prod d'aujourd'hui) : l'en-tête ne monte pas le compteur, la
 ✓ |baenke| src/__tests__/nuit-1121-ma/team-pastille-vollstaendig.test.jsx > nuit 1121 · pastille Team — tous les fils de Team > les deux cartes « Neu in Team » de Heute lisent le même reste q
 Test Files  5 passed (5)
      Tests  25 passed (25)
```
