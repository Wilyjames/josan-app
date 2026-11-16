# BILAN 39-42 (CTRL, seul écrivain) — 2026-11-16T09:40:15Z

Base : gel 4672bbf22b, en PROD depuis 09:22:08Z. Lecture par git seul. Les décisions de M4 sont dans DECISIONS-PROPRIETAIRE.md:1019-1025 (2026-11-16T09:37:41Z) : **tous les MANQUANT → 44**.

## Sources (une ligne = un item du plan, avec sa preuve fichier:ligne / sha)
| part | auteur | fichier |
|---|---|---|
| P1 39-42 | M5 | travail/M5/BILAN-P1-39-42.md |
| 39 P2+ | CTRL (agent, puis échantillon CTRL) | bilan/39-CTRL.md |
| 40 P2+ | CTRL (agent, puis échantillon CTRL) | bilan/40-CTRL.md |
| 41 P2-P4 | DIAG | bilan/41-DIAG.md |
| 42 P2/P3 | ASM-41-42 | bilan/42-ASM.md |
| 42 P4 | M6 | bilan/42-M6.md |

Contrôle CTRL : j'ai tiré 6 sha au hasard dans 39-CTRL et 40-CTRL ; les 6 sont ancêtres de 4672bbf22b (6/6 OK). Les comptes ci-dessous sont recomptés sur les fichiers.

## Comptes (après les décisions M4 09:37:41Z, Fable M6 8tl3 et Fable M4 125n — 10:59Z)
| part | LIVRÉ | LIVRÉ ÉTEINT | GESTE EN ATTENTE | MANQUANT → 44 | PARTIEL → 44 | ABANDONNÉ | INCERTAIN | total |
|---|---|---|---|---|---|---|---|---|
| P1 (M5) | 15 | 42 | 4 | 3 | 1 | 0 | 1 | 66 |
| 39 P2+ | 25 | 25 | 1 | 0 | 0 | 1 | 0 | 52 |
| 40 P2+ | 26 | 13 | 2 | 0 | 1 | 1 | 0 | 43 |
| 41 P2-P4 | 67 | 65 | 11 | 15 | 7 | 3 | 0 | 168 |
| 42 P2/P3 | 13 | 28 | 3 | 14 | 4 | 1 | 0 | 63 |
| 42 P4 | 16 | 7 | 0 | 11 | 0 | 0 | 0 | 34 |
| **TOTAL** | **162** | **180** | **21** | **43** | **13** | **6** | **1** | **426** |

À faire au 44 : 43 MANQUANT + 13 PARTIEL = **56 points**.

Ce qui a changé par décision :
- P1 P34 : INCERTAIN → **LIVRÉ**. Preuve CTRL : MonatsAbschluss.jsx:181 refuse de clôturer le mois en cours, sans condition, avec le message « Monat schließen — erst nach dem Monatsende möglich » ; l.328 affiche le cadenas avec la date. La porte serveur `abschluss.laufender_monat_zu` reste HORS (INVENTAIRE l.33).
- P1 P55 : LIVRÉ avec réserve, confirmé par preuve. S-PAIE-07 a posé 3 policies RESTRICTIVE ins/upd/del (mig 20261111420200:64-69).
- 42 P4 : GF-24 → LIVRÉ sans correctif (banc vert) ; VW-14 → LIVRÉ ÉTEINT (stammdaten.adresse_nur_recht) ; SM-09 et ST-19 → instruire au 44 (comptés dans MANQUANT → 44).

Les INCERTAIN (3 à 09:40Z ; A4 et GF-16 tranchés à 09:55Z, voir plus bas → il en reste 1) :
- P1 P61 : tranché au visuel NAV37 de la V3.
- 39 P2 A4 : la porte C15 e18_01 est scharf=false par défaut. On ne peut pas savoir sans lire l'état en prod.
- 39 P4 GF-16 : on ne peut pas voir si 432920 a été posée.

Reco CTRL : DIAG lit en lecture seule `app_state_c15_schalter` e18_01 et la présence de 432920. Si la ligne est absente ou false, l'item devient GESTE EN ATTENTE.

## Liste 44 (MANQUANT, 50)
- P1 (3) : P44, P54b, P56.
- 41 (17) : C8, H5, P37, P38, P39, P44, P47, P48, P53, P57, P58, P65, P73, P78, SM-04, VW-04, VW-06.
- 42 P2/P3 (18) : A23, A24, B9, B14, C10, C11, I1, I2, I4, I5, K2, K3, L3, P90, P92, P94, P103, P122.
- 42 P4 (12) : PN-18, PN-20, ST-16, KS-03, KS-16, FZ-05, FZ-13, FZ-14, VW-13, VW-15, SM-09, ST-19.

## GESTES EN ATTENTE (21)
Chacun est listé dans son fichier source, avec qui le fait. À signaler : 40 P2 L6 et 40 P3 P34. Le code est là, mais rien ne prouve que l'Edge push-dispatch a été redéployée.

## Constats de bord
- 39 P2 A3 : la clé `rechte:menue_erst_nach_tabelle` manquait dans l'inventaire v2. Elle est maintenant classée POSER, en V5b.9 (CLASSEMENT-53).
- 39 P4 VW-01 : la clé « av12 » n'existe pas dans le code.
- 40 P3 P32 : il est arrivé au 41 (9e8c3547dc), pas au 40.
- DIAG 41 : les lignes 111 et 190 de l'INVENTAIRE citent DECISIONS sans la bonne source. Elles seront corrigées dans l'INVENTAIRE v3 (DIAG 6wwl).

## 09:55Z — incertains 39 tranchés (M4 wj79, lecture seule prod M4/M6 llg5)
- 39 P2 A4 et 39 P4 GF-16 → **LIVRÉ ÉTEINT** : 432920 posée (schema_migrations), e18_01 scharf = false, c15_e18_garde appelle koord_t1_urteil. L'armement = V5b.11. Reste 1 INCERTAIN : P1 P61 (visuel NAV37 V3).

## 10:41Z — corrections après le contrôle Fable (M6 8tl3), relues par CTRL
- 42 P4 VW-14 : LIVRÉ ÉTEINT → **LIVRÉ (ALLUMÉ)**. La carte prod 07:20Z l.519 porte `"stammdaten.adresse_nur_recht": "ein"`.
- P1 P12 : LIVRÉ → **MANQUANT → 44**. C'est la décision M4 (DECISIONS:1023 : « l'appel App.jsx n'est pas posé → MANQUANT 44 »). La fonction lohnabrechnungen.js:19 n'a aucun appelant.
- 41 P3 P74 : LIVRÉ ÉTEINT → **MANQUANT → 44**, pour la part « ménage » : menageArchivieren (menage.js:28) n'est appelé par aucun écran. ln:menage reste en V1, sans effet.
- 42 P2 L3 (MANQUANT) : les clés waechter:glocken_recht et glocke_nur_mit_recht restent en V5. Elles sont inertes tant que waechter_uhr.aktiv = false (433630:33-34).
- 42 P3 P94 (MANQUANT, part client) : ln:sakra_aendern reste en V5, porte serveur seule.
- Le texte « 3 INCERTAIN » est corrigé : il en reste 1 (P61).
- Nouveaux comptes : LIVRÉ 162, ÉTEINT 184, MANQUANT 52 → 44, INCERTAIN 1.
- Pour le 44, non inventoriés ici : les interrupteurs hors read_from (VITE_RECHTE_RT_SITZUNG, VITE_DATUM_STRENG, VITE_DUPLIKAT_NACH_SPEICHERN, VITE_MA_SCHLANK, rechte_nur_aktives_profil, kollision_spur, waechter_uhr) et environ 30 clés livrées qui restent éteintes après V6 (liste A.3 de Fable).

## 10:59Z — corrections après le contrôle Fable M4 (125n, DECISIONS § « Contrôle Fable M4 »), relues par CTRL dans le code
- **Écran mort** : App.jsx:654 \`const MQ_PROFIL=true\`, et l.20045, 20053, 20057 \`!MQ_PROFIL&&\`. Conséquence : MaProfil, MaUnterkunftPanel et MaFahrgemeinschaftPanel ne sont jamais montés.
  - 41 P3 P60, 41 P3 P64 et 41 P4 FZ-08 passent de LIVRÉ ÉTEINT à **MANQUANT → 44**.
  - 41 P4 FZ-09 passe de LIVRÉ ÉTEINT à **PARTIEL → 44**.
- **LIVRÉ EN PARTIE** : 11 points passent de MANQUANT à **PARTIEL → 44** : P1 P54, 41 P3 P44, P47, P57 (part A sans effet, écran mort), P58, P78, 41 P4 VW-04, 42 P2 B14, 42 P2 I5 (sans effet), 42 P3 P90, 42 P3 P94.
- 42 P4 VW-13 : MANQUANT → **LIVRÉ (allumé)**. StammdatenSchirm.jsx:130 lit stamm:rechte_zu (déjà en prod).
- 40 P2 C7 : LIVRÉ → **PARTIEL → 44**, relu par CTRL. passwortFehlerText de kontenFehler.js:162 n'est importé nulle part (App.jsx:314 n'importe que adminAntwortFehler). La version utilisée (profilHilfen.js, App.jsx:112 et 21654) vit dans MaProfil, qui est mort. L'écran du salarié (ProfilMaquette) ne passe pas par là. Le bureau est couvert (fehlerKlartext) ; le salarié ne l'est pas.
- IMPOSSIBLE À DIRE pour Fable, gardés MANQUANT (décision M4 09:37:41Z : SM-09 et ST-19 à instruire au 44) : 41 P3 P73, 42 P4 SM-09, ST-19.
- 12 portes C15 restent à scharf=false, hors e18_01 (V5b.12) → inventaire au 44.
