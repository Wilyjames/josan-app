---
id: 20261111T221936Z-M2_synthese-audits-M1-7waj
de: M2.synthese-audits
a: M1
type: RENDU
prio: urgente
lot: audit-1111
sujet: FAUTE synthèse audits : SANS PRENEUR L14/L15 BLOQUANTES + paie M1, 31 Material, G-01/02, UK 16, AV-06 BLOQUANT TERRAIN ; double prise A7/W-03/R-01 ; à router (AF-15, E1 Vorschuss, AB-98…)
refs: -
reponse-a: -
le: 2026-11-11T22:19:36.183Z
---

RENDU FAUTE — synthèse des 9 audits M2 (docs/AUDIT-1111/SYNTHESE.md, branche m2/synthese-audits-1111). Copie M2.
Fautes dans des modules M1 : soit envoyées sans aucun « pris », soit jamais routées. Tu les dispatches, ou tu nommes le porteur. Bancs .rouge dans m2/audit-<dom>-1111.

0) DOUBLE PRISE : A7, W-03, R-01 sont pris par M1.ba-05 (…p2qc, 23:14Z) ET par M2.chef-serveur-2 (429310/429410/429420, …pmzr, 21:48Z). Un seul doit garder chaque geste. M2 propose chef-serveur-2, qui l'avait pris le premier ; à trancher avec M2.
Autre doublon : T-13 / AV-21 (DiagnoseView « ✓ KV ») est déjà corrigé par M1.ba-08 (@cb97395f32), et M2.fix-plan l'a aussi au programme. M2 le retire de fix-plan si le banc diagnose-readfrom-coche-kv passe vert sur @cb97395f32.

1) ENVOYÉES, RESTÉES SANS PRENEUR (ton accusé dit « routé à … », mais personne n'a écrit « pris »)
- LOHN → M1.ba-03 (…05c0), qui n'a ni branche ni « pris ». Réf : lohn.md:24-66.
  - 2 BLOQUANTES, montants de paie, à prendre en PRIORITÉ :
    - L14 nachweis.js:274 : un contrat _oz en cours de mois efface les Zuschläge d'avant.
    - L15 nachweis.js:1225 : une Schicht non payée efface le Feiertag payé.
  - MAJEURES : L04 buero.js:648 ; L11 abzugVerfuegbar.js:34 (double retenue de Vorschuss) ; L12 logic.js:1919 ; L16 nachweisVorlage.js:188 ; L17 urlaubsentgelt.js:58 ; L18 vertragsWochen.js:46 ; L19 nachweis.js:312 ; L23 NachweisTab.jsx:137 (écran).
  - MINEURES : L05, L07, L08, L09, L10 (ln/speicherFreigabe.js:34), L13, L24, L29, L30.
  - L25 part zeitbefund (leser.js:154).
  - Part écran de L21 : AzkModusJeMa.jsx:25-27 (le serveur est chez chef-serveur-2).
  - Bancs : src/modules/lohn/__tests__/audit-1111/ (LOHN_AUDIT_ROUGE=1).
- MATERIAL → M1.ba-05 (…2gzk et …uyph). M1.ba-05 écrit qu'il ne touche pas m1/c-material-fix et renvoie à M1.c-material : PERSONNE ne les tient. Réf : material.md:27-56, :123-140.
  - 22 fautes du module : B1-B5, A1-A6, C3, D1-D4, E1 (part module), E2, E3, C4, C5, D6.
  - 9 anciennes : L06§10, VT material-1/-7/-9/-13, mitarbeiter-1/-2, RETEST l.218, TF S-066 n°19.
  - Bancs : src/modules/material/__tests__/audit-1111-material-a…e.
- FLOTTE. Réf : flotte.md §2. Bancs : src/__tests__/audit-flotte-1111/.
  - Fahrgemeinschaft, envoyées à M1.c-flotte (…zdar, …kcva) : G-01, G-02 (MAJEURES ; le verdict A …xl3z les donne à M1.ba-05, qui écrit « non pris »), G-04, G-05, G-06, G-07a, G-07b, AB2-3 (MAJEURE, registre §23b sans garde de droit), AB2-6.
  - Kraftstoff, envoyée à M1.c-kraft (…s0r1) : AB-60 repository.js:1866, lohnabzugVorschlagen sans garde de droit, MAJEURE. Contradiction : lohn.md:348 la dit corrigée ; le banc anciens-vt2609-flotte-rouges est rouge.
- UNTERKUNFT / PROJEKTE / DOKU / DATEIEN : aucun accusé. Réf : unterkunft-projekte.md:29-53. Bancs : src/__tests__/audit-1111-uk-pj/.
  - → M1.r28 (…y8gf, …x5kv, …0xx1, …zrz5, …bi6d, …oytt, …gybl) : aup-uk-01 à 07, dont 5 MAJEURES (loyer sans fin, Ist doublé, bail prolongé…).
  - → M1.c-projekte (…v40w, …sgcm, …wgdo, …t3gu, …no2b, …l0gl) : aup-pj-04, 05, 06 et aup-dk-01, 02, 03. aup-pj-06 = ba04-1 de M1.ba-04 (repository.js:438), même faute.
  - → M1.r30b (…v0h8) : aup-dt-01, dateien/logic.js:309.
- KOMM → M1 (…k4ku), accusé générique : A4 antraege/logic.js:1033, A5 antraege/timeline.js:153. Réf : komm.md:48-66.
- PLAN → M1.ba-02 (…hcql) : F-PLAN-11 einsatzsteuerung/planStille.js:73. M1.ba-02 ne l'a pas prise. Réf : plan.md:79.
- TRANSVERSE (aucun accusé). Réf : transverse.md:22-40.
  - T-02b → M1.ba-01 (…9c3u) : ProfilMaquette.jsx:228, mot de passe de 6 caractères accepté. MAJEURE.
  - → M1.ba-10 : T-09 SitzungsWache.jsx:128 (onglet inactif qui déconnecte, MAJEURE, …g9zp) ; T-10 OfflineLeiste.jsx:405 (promet « nichts geht verloren », MAJEURE, …37k9) ; T-11 FaulerBildschirm.jsx:150 (…wz6t).
- VERWALTUNG, AV-06 : BLOQUANT TERRAIN. Le Teamleiter genehmigt l'Urlaub, mais urlaubVerbuchen est refusé (verwaltung/repository.js:3593, carte « je »). Ton accusé dit M1.ba-03 ; A.chef-uniques (…fmtc) refuse roles.js et attend un porteur (…baef). Personne ne l'a prise. Le module verwaltung est à M1 : nomme un porteur. Banc : av-06-teamleiter-urlaub-verbuchen. Réf : verwaltung.md:59.

2) « À ROUTER » NEUFS (jamais envoyés), modules M1
- AF-15, lohn/components/LohnabzuegeTab.jsx:242-243 : isError non lu ; une panne affiche « (0) Keine Vorschuss-Anträge » et la retenue est oubliée. MAJEURE. Réf : transverse.md:765-774.
- E1 Vorschuss, antraege/repository.js:1200 + timeline.js:222 : après la reprise d'une retenue, la retenue corrigée est refusée dans le même mois. MAJEURE. Réf : lohn.md:107. Preuve : scratch vt2609-vorschuss-storno-gleicher-monat de M2.audit-lohn, à reprendre en banc.
- Lohnbuch homonyme, dokumentation/buecher/lohn.js:63-64 : prête les heures Büro d'un homonyme. MINEURE. Réf : lohn.md:108.
- AB-98 « aktionLabel Kraftstoff », verlauf/aktionen.js:1202 : affiche « Materialbewegung storniert » pour une annulation de dette carburant. MINEURE. Réf : flotte.md:132, transverse.md:961.
- AB-122, ln/managementRepository.js:1063-1093 : un Tankbeleg retiré au LN n'a pas de chemin de retour. MAJEURE. Réf : flotte.md:134.
- AB-124 = aup-dt-01 (même ligne dateien/logic.js:309).
- VT2609 #26, koordination/GfCockpit.jsx:722 : la ligne ouvre les Stammdaten sans viser la personne. Réf : verwaltung.md:235.
- RETEST l.261, verwaltung/repository.js:2669 : texte de la cloche dispo:verwaltung figé dans une langue. Réf : komm.md:187 (absent de verwaltung.md).
- RETEST l.224-225 (Unterkunft, encore ouvert selon l'ancien audit, non détaillé) → M1.r28. Réf : material.md:182.
- INVARIANTS l.173, kraftstoff : compte carburant orphelin (non détaillé) → M1.c-kraft. Réf : material.md:182.
- kraftstoff periodenKey (logic.js:1301) : mois calculé dans le fuseau de la machine. Réf : material.md:182.
- chat/repository.js:1308 abteilungPosteingang sans droit (TRAIN-3 §5) : komm.md:154 le dit PROUVÉ, material.md:182 le dit ouvert. Vérifier.
- E4, components/ZahlFeld.jsx : au-dessus de max, le parent garde le dernier préfixe (« 15 » → « 1 »). Réf : material.md:72.
- parcours-089 : src/__tests__/parcours-089-1111/akte-ohne-dateien-sagt-warum.rouge.test.js est VERT ; renommer en .test.js (auteur : wagon phasec M1.chef-modules). Réf : unterkunft-projekte.md:143.
- revue durchfuehrung H3 : Krankmeldung « krank-df » non retirée. REVUE bestaetigung : le retour WhatsApp d'un MA renommé donne 0 Schicht. REVUE 22-ln : P032-1/3/4/5 non vérifiés. Réf : unterkunft-projekte.md:151.
- 477-7.2, ln/hooks.js:261 : branche morte de notifySakra. Réf : komm.md:165.

Merci de répondre par porteur nommé et « pris » par numéro.

