# Passe 3 de couverture : TRAIN-42, 1re moitié (45 lignes), M3.lnp3

Méthode :
- Lecture seule, par CONTENU, dans origin/m4/train42-cand-v2-1114 @62841b3bc4.
- Dernière migration présente : 20261113433310.
- Format : PRÉSENT @fichier:ligne, ou ABSENT + porteur au registre.
- PARTIEL = une part est là, une autre manque.
- GESTE = action dans l'app ou rapport : rien à chercher dans le code.

| l. | Ligne | Résultat |
|---|---|---|
| 1 | P1 P47 Teamleiter paie (migration role_permissions) | ABSENT : aucune migration Teamleiter/paie dans le candidat (rien après 433310). Porteur : LD |
| 2 | P1 P48 GF dans le droit Urlaub | ABSENT : aucune migration ni ligne rechteKatalog. Porteur : LD |
| 4 | P1 P50 E4 tableau paie prod / documents | GESTE / rapport (42 rapport, 43 gestes) : pas de code attendu. Script de lecture non trouvé. Porteur : m3/t41-plan-a-1114 |
| 5 | P1 P51 « P0 » des 2 Main KORIDOR KW47 | GESTE dans l'app (lohn:ohne_pause_schicht déjà AN) : rien dans le code. Porteur : m3/t41-plan-a-1114 |
| 6 | P1 P52 R5-15 revue des pointages | GESTE (Lohn-Manager) : rien dans le code. Porteur : m3/t41-plan-b-1114 |
| 7 | P1 P53 Wortlaut règle n°560 | ABSENT : aucune entrée n°560 dans docs/ANFORDERUNGEN-WORTLAUT.md. Porteur : — (aucun) |
| 12 | P1 P58 fn-retours antrag:neu | PRÉSENT @src/modules/abwesenheit/repository.js:260, sous abwesenheit:zurueck_ehrlich (@src/modules/abwesenheit/luSchalter.js:18) (cand42-v2 @62841b3bc4) |
| 15 | P1 P61 C2Vorschuss jamais testée | À CONTRÔLER, essai réel (pas de code attendu). La feuille est câblée : @src/modules/ma-einreichen/MaC2Antrag.jsx:21 (SICHT.vorschuss) et @ma-c2-verdrahtung.js:33 (pièce jointe). Porteur : LU |
| 16 | P2 A9 masque du permis côté client | PARTIEL : refus avant écriture sans le droit @src/modules/fuhrpark/components/FuhrparkBereich.jsx:951 (darfFs, FS_PFLEGE_REFUS) ; fuehrerscheinRecht.js de la source absent. Lecture de la base non masquée : à juger. Porteur : — |
| 17 | P2 A11 Teamleiter et paie | ABSENT : roles.js sans changement Teamleiter/lohn, migration 433390 absente. Porteur : jeton (roles.js) + SQL |
| 18 | P2 A12 matrice B4 (QM medizinisch, TL verdienst) | ABSENT : migration 433400 absente. Porteur : jeton + SQL |
| 19 | P2 A16 seul schreiben.plan écrit le plan | ABSENT : migration 433310 du plan absente. Le numéro 433310 du candidat est un AUTRE item (b5_urlaubkuerzung_entscheidung) : collision de numéro à signaler à A.mig. Porteur : SQL |
| 20 | P2 A17 cloches des veilleurs liées au droit | ABSENT : migration 433330 absente. Porteur : SQL |
| 21 | P2 A18 correction « feld » sous dateien | PRÉSENT @src/lib/dokument/ablage.js:1135, sous dokumente:korrektur_feld_recht (cand42-v2 @62841b3bc4) |
| 22 | P2 A19 fil archivé / message retiré, verrou serveur | ABSENT : migration 433410 absente. Porteur : SQL |
| 23 | P2 A20 file:a1 écrit par un salarié | ABSENT : migration 433420 absente. Porteur : SQL |
| 24 | P2 A21 id chat préfixé + limite de débit | PARTIEL : client PRÉSENT @src/modules/chat/gruppen.js:32 (P101, sous chat:teamchat_id_drossel) ; migration serveur 20261113433740 ABSENTE du candidat. Porteur : SQL (A.mig) |
| 25 | P2 A22 restes audit-droits | PARTIEL : message PRÉSENT @src/lib/fehlerKlartext.js:226 (A22 (42)) ; migration 433430 (clé conf) ABSENTE. Porteur : SQL |
| 28 | P2 B2 masque Lohn du Verlauf (G10) | PREUVE SEULE : déjà couvert par 431350 (verlauf:lohn_verdeckt = an). La tranche KV (③ de G10) reste à prouver par un banc. Porteur : BANCS |
| 29 | P2 B4 fakt pseudonymes Wiedervorlage | PRÉSENT @src/modules/datencenter/zurueckstellung.js:26, sous datencenter:fakt_ohne_ids (l.12) (cand42-v2 @62841b3bc4) |
| 30 | P2 B5 planErledigt survit à la fermeture | PRÉSENT @src/modules/datencenter/planErledigt.js:31 (datencenter:plan_erledigt_bleibt), lu @DatencenterSituationen.jsx:30 (cand42-v2 @62841b3bc4) |
| 37 | P2 B17 « abwesend » aussi pour les congés | PRÉSENT @src/modules/dispoteam/komm/kommRubriken.js:91, sous komm:abwesenheit_maske (l.17) (cand42-v2 @62841b3bc4) |
| 46 | P2 H7 Profil MA, Lohnabrechnungen/Unterweisungen 5 min | PRÉSENT @src/modules/lohn/meineAbrechnungen.js:28 et @src/lib/eigene-unterweisungen.js:68 (H7, train 42) (cand42-v2 @62841b3bc4) |
| 54 | P2 K3 angle mort IDIOM.anhaengen | À JUGER : anhaengenGeklammert existe @scripts/v10/gardes/gate-sweep.mjs:250 depuis le 16.10 (1eb4bb1a55). L'angle mort « T50 file commune » de la ligne n'est pas identifié. Porteur : DIAG |
