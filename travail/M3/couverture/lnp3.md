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
| 26 | P2 A23 bancs droits jamais écrits (mi-T4/T5, zz-rv-t5, R8 m1–m4) | ABSENT : aucun banc ne porte ces noms dans src/__tests__. Porteur : BANCS |
| 27 | P2 A24 requête de comptage des clés parasites (D16) | ABSENT : aucun script D16 dans scripts/ (« parasite » n'apparaît que dans moteur/oeil, sans rapport). Porteur : BANCS |
| 31 | P2 B6 Schichten non envoyées côté serveur (state:wa) | ABSENT : migration 433350 absente (rien après 433310). Porteur : SQL |
| 32 | P2 B7 cacher state:wa_ohne au MA | ABSENT : va avec B6, aucune migration. Porteur : SQL |
| 33 | P2 B9 errorLog coupe aussi les URL relatives | ABSENT : seule la regex des URL ABSOLUES existe @src/modules/diagnose/errorLog.js:117 (URL_PARAM_RE exige « scheme:// ») ; les relatives ne sont pas coupées. Porteur : DIAG |
| 34 | P2 B10 e-mail utilisé comme nom (wer, setVerlaufAkteur) | À JUGER : App.jsx:1346-1349 pose setVerlaufAkteur depuis session.name ; le repli e-mail de T39 App.jsx:1350/1379 n'est pas tranché ici. Fichier à jeton. Porteur : jeton |
| 35 | P2 B13 Notfallkontakt « qui voit » aligné sur role_permissions | ABSENT : src/modules/verwaltung/notfallkontakt.js n'existe pas dans le candidat (source feat/qcm-pa1 non reprise). Porteur : jeton |
| 36 | P2 B14 médical : examinateur et note masqués sans droit | À JUGER, probablement ABSENT : medizinSicht.js existe (@src/modules/verwaltung/medizinSicht.js:57, base plus ancienne) sans masque nommé de l'examinateur ni de la note. Porteur : — |
| 38 | P2 C10 compte sans fiche : plus « Profil nicht gefunden » seul | ABSENT : texte nu toujours là @src/modules/ma-profil/ProfilMaquette.jsx:166 et @src/legacy/App.jsx:21616. Porteur : AUTH |
| 39 | P2 C11 miroir local marqué par compte | ABSENT : aucun spiegelKonto dans src/lib ni dans AuthGate. Porteur : AUTH |
| 41 | P2 E3 ZEILE-C « Blob aus » par domaine | ABSENT : aucune kv_blob_aus, migrations 433360 et 433370 absentes. Porteur : LIGNES |
| 42 | P2 E4 AZK-Einstellungen copie serveur en lignes + KERN | PARTIEL : migration 20261113433305_p26_kvs_azkeinstellungen PRÉSENTE (part P1 P26) et source « azkeinstellungen » @src/data/kvLeseQuellen.js:207 ; migration 433380 (KERN) ABSENTE. Porteur : LIGNES |
| 43 | P2 F4 Verlauf : akteur = la personne | Porteur VERLAUF (M4). Relecture contre le 41 v2 en cours (SUIVI l.571) : non jugé ici. |
| 44 | P2 F8 sammleBackup avec les notes H3 | À JUGER : baustelleCascade.js passe par sammleBackupSicher @src/lib/baustelleCascade.js:3077 ; l'inclusion des notes H3 n'est pas visible. Porteur : VERLAUF |
| 47 | P2 H9 mesures jamais faites (Verlauf 10–25 s…) | GESTE / mesure : pas de code attendu. Porteur : PERF |
| 48 | P2 I1 46 messages par fehlerKlartext (29 modules) | À JUGER : programme module par module, fehlerKlartext existe (@src/lib/fehlerKlartext.js) ; source fix/luecken-fehlertexte-k1 non reprise d'un bloc ; le compte des 46 n'est pas refait ici. Porteur : FEHLER |
| 49 | P2 I2 canal meta.lesefehler | ABSENT : aucun meta.lesefehler dans src/data/queryClient.js ni src/lib ; « lesefehler » n'y est qu'un champ local d'unterschriftNachpruefen.js. Porteur : FEHLER |
| 50 | P2 I4 listes vides « Konnte nicht geladen werden » + « Erneut laden » | PARTIEL : le composant existe @src/components/LeseFehler.jsx:30 ; le branchement des 35 listes (et App.jsx) n'est pas compté ici. Porteur : FEHLER + jeton |
| 51 | P2 I5 photo illisible / refus serveur distingués | À JUGER, probablement ABSENT : source fix/k3-ma-dokumente non reprise ; aucune marque I5. Porteur : AUTH |
| 52 | P2 J4 focus dans « Alles zur Schicht » | PRÉSENT @src/modules/maHeute/components/HeuteKarten.jsx:105 (P104 : le focus entre et revient), dialogA11y l.8 (cand42-v2 @62841b3bc4) |
| 53 | P2 K2 DiagnoseView : magasins nichtGelesen | ABSENT : aucun « nichtGelesen » dans src/modules/diagnose. Porteur : DIAG |

## Bilan (45 lignes)
- PRÉSENT : 8 (P58, A18, B4, B5, B17, H7, J4, et la part client de A21).
- PARTIEL : 5 (A9, A21, A22, E4, I4).
- GESTE / rapport / preuve : 6 (P50, P51, P52, P61, B2, H9).
- À JUGER : 7 (B10, B14, F8, I1, I5, K3, F4 chez VERLAUF).
- ABSENT : le reste, surtout les migrations 4333xx et 4334xx (aucune n'est dans le candidat : la dernière est 433310).
- ⚠ Collision de numéro : 433310 est donné à A16 par le plan, mais le candidat l'emploie pour b5_urlaubkuerzung_entscheidung.
- ⚠ A21 : le client (P101) attend la migration 20261113433740, absente du candidat.
