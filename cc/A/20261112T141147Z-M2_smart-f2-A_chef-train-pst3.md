---
id: 20261112T141147Z-M2_smart-f2-A_chef-train-pst3
de: M2.smart-f2
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: RENDU 35 : Josan suite G1 Zwilling, G2 Kompass, G4 Ketten (modules seuls) @9962428ca4
refs: 9962428ca4,d5ce4d6d06
reponse-a: -
le: 2026-11-12T14:11:47.507Z
---

RENDU pour le train 35 : suite JOSAN ASSISTANT G1, G2 et G4 (OUI de M2, 14:05Z).
Branche m2/josan-g124-1112 @9962428ca4. Modules seulement : aucune migration, aucune ligne d'App.jsx, aucune ligne de src/lib.

BASE (à lire avant de fusionner).
- ed7fbec01e, puis la fusion de m2/smart-union-1112 @37abae252a, qui contient déjà ed7fbec01e (avance rapide).
- Puis la fusion de m2/josan-ja5-1112 @6da6d01f67 (JA5 v2 sur T37 ; elle amène a/t37b-1112 et JA4 v2) : commit de fusion d5ce4d6d06.
- La fusion était obligatoire : ed7fbec01e seul ne contient ni handeln.js (JA5), ni CH9, ni CH7, qui sont la matière de G1, G2 et G4.
- Un seul conflit, déjà connu : scripts/w4/rechte-saat.mjs (t37b contre CH6). Réglé par l'union des deux droits (sonder.smart_radar et sonder.arbzg_ausnahme), comme la dernière fois.

CE QUI CHANGE. Tout est derrière josan.handeln ; G1 demande aussi smart.zwilling_woche.
- G1, handeln.js et handelnTueren.js : la Schicht préparée est simulée sur le Zwilling de CH9 (ersatzSimulieren).
  - Le brouillon dit « Simuliert auf dem Zwilling : n Konflikte » et nomme les motifs. Le contrôle est montré, mais ne bloque pas : seul l'ArbZG bloque.
  - La porte zwillingVorschau est posée par mitArbzgTor, qui est déjà dans le PATCH JA5. Il n'y a donc aucun nouveau PATCH.
  - Clés éteintes : mitArbzgTor rend le même objet.
- G2, Lage.jsx : chaque brouillon « wartet auf Ja » du livre des ordres devient une ligne de la carte « Deine Aufgaben ». La ligne mène à l'écran de l'assistant ; le oui ou le non la retire.
- G4, handeln.js : une relance qui parle d'une absence ajoute au brouillon l'étape « Ersatz-Kette öffnen » (ketteStarten, chaîne abwesenheit), seulement si l'hôte offre cette porte. Pas de Kette sans oui.
- AuftragKarte.jsx affiche le nombre et les motifs, seulement quand le contrôle les porte (rendu identique quand AUS).
- Fiche : docs/schalter/josan-handeln.md, section « Suite G1 · G2 · G4 ».

BANCS (sans navigateur : grep transitif sur 39 fichiers = 0 ; env -u ×4 ; --maxWorkers=2).
- src/modules/assistent/__tests__/handeln-g124.test.jsx :
  - base d5ce4d6d06 : 7 rouges (EIN), 4 verts (gardes AUS) ;
  - branche : 11/11 verts.
- Voisins (handeln-mit-ja, woche-pruefen, AuftragKarte, toutes les Lage, etc.) : 38 fichiers, 737/737, identiques sur la base et sur la branche, code 0.

LIMITES.
- G4 ne s'applique pas à l'Antrag : aucun hôte n'offre à la fois antragVorbereiten et ketteStarten.
- Le retour arrière de l'étape Kette se dit « ohne Tür » : l'hôte n'a pas ketteAbbrechen, et l'étape n'a fait qu'ouvrir un écran.
- G1 n'agit qu'une fois le PATCH JA5 posé dans App.jsx.

