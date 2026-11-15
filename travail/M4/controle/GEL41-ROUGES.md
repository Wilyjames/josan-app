# Gel 41 · rouges connus (CTRL)

Un rouge n'est « connu » que s'il est aussi rouge en prod, ou déclaré ici avec son remède.

## 13:03Z · sceaux-morts-aucun-de-plus ② — ROUGE ANCIEN, déclaré par DIAG (uh9r, zmzo)
- 17 au gel 39 (en prod, fe28c08b14), 19 au 41 @3aaf77858c (+2 : gf ohne-g0 antragBearbeiten, banc et écran, passé de MISSING REASON à gruen au 40).
- Liste des 19 : travail/M6.diag/GEL41-SCEAUX-MORTS-19.md.
- Remède : DIAG rejoue les cellules (banc et écran) APRÈS la régénération de gate-sweep, puis CONNUS avec [rejeu: <id>] ; remesure à la tête finale. Le rouge n'est accepté à la tête finale que si ces 19 sont rejoués ou nommés.

## 14:18Z · koordinationRepository.faktenGesehen (GF-21, ee0ba7a072) — CAS rot, AUDIT rot
- Blob entier réécrit sans version, sans audit. Derrière AUS koordination:befund_wiederkehr. Condition : pas d'allumage avant une écriture sous version avec audit, et la porte verte au Sweep.

## 17:15Z — t40-regel-graph-rein (VERLAUF n°4) : le rouge connu a GRANDI, 3 → 5 chemins vers backendFlag
- Passage complet tr.015.m.02 sur 643d1e3cc2. En prod 9f6868d3eb : 0/5 imports ; au 41 3aaf77858c et 643d1e3cc2 : 5/5.
- Nommés hier (VERLAUF n°4, sur 2d4c8191ba) : fz02Schalter.js (55de415555), schichtFahrtNachtrag.js (674f850c85), zfMineurs.js (7e6cdbe0b0).
- NOUVEAUX, non nommés : unterkunft/logic.js (a584361035, M1.ba-18 UK-05) ; verwaltung/medizinOriginal.js (f432274882, M1.ba-18 VW-02 part 1).
- Remède connu (LISEZMOI 5) : lire via schalterKarte.schalterAn (lecteur pur), comme P76. Décision M4 : nommer les 2 pour la prod du 41, ou corriger.
- 17:25Z — NOMMÉS rouge connu du 41 par M4 (bus 74e3, 17:19Z) : unterkunft/logic.js (a584361035) et verwaltung/medizinOriginal.js (f432274882). Famille VERLAUF n°4 = 5 chemins. Correctif des 5 au 42, écrivain M6.verlauf (62xe). Ne bloque plus la prod du 41.

## 17:28Z — passage complet du 41 (gel 643d1e3cc2), tranches tr.016/tr.017 : 4 ROUGES NEUFS, NON NOMMÉS
Rejoués SEULS (maxWorkers=1) : rouges sur 643d1e3cc2, VERTS sur la prod 9f6868d3eb. Pas des rouges de charge.
1. wortlaut-459-keine-nativen-listen : zeitbefund/components/IstOhnePerson.jsx a un <select> natif sans exception nommée. ← 7e6cdbe0b0 (t41 rech P17, M3.rech).
2. wortlaut-532-stammdaten-fiche-pglite ⑪ : la fonction ist_person_zuordnen lève 40001 (au lieu de PT409). ← migration 20261113433120 (D6), arrivée par d2db6353a1 (SQL-v2, A.mig). Fonction derrière AUS zeit:ist_person_zuordnen.
3. u-app1-w3 w3-umbenennen-adresse-nur-mit-recht : « adressSchluessel is not defined ». App.jsx l.8772 l'utilise et l'importe (l.34) ; le banc extrait la ligne sans l'import → défaut probable du banc. ← d9c0e7cda9 (lignes App.jsx vague 1, même commit que rollenlisten ⑥).
4. wortlaut-507-ln-unterschrift-scroll ⑤ : la feuille CSS ne finit plus par un bloc « fin WORTLAUT N ». Cause pas encore trouvée (fin de styles.js : ${CSS_RESPONSIVE_GESAMT}+TABLET_CSS+QUALITAET_CSS). À diagnostiquer.
Ancien (rouge aussi en prod, pas bloquant) : v10.loi ③c (document committé dérivé de sa source).

## 17:29Z — tranche tr.018 : 5 ROUGES NEUFS de plus (seuls : rouges sur 643d, verts en prod)
5. n124-keine-systemfenster ① : IstOhnePerson.jsx ouvre une fenêtre système (prompt/confirm/alert) ← 7e6cdbe0b0 (P17, même fichier que le 459).
6. wortlaut-ein-klick ⑯ : la ligne « const down=… getFile » a changé (dateiLaden, 04-11, voulu) ← d9c0e7cda9. Épingle en retard.
7. agenten-konf2-s37 ⑦ et 8. agenten-szenario-s37 ⑩ : sonstige → + nachmeldung/reklamation, siehtAltAntrag → istZeitMeldung ? … (T05, voulu) ← d9c0e7cda9. Épingles en retard (même famille que rollenlisten ⑥).
9. s01-quellen-register ② : verlaufTabelle.js n'appelle plus rpc("verlauf_seite") ← ae6df3e1dc (VERLAUF F3/H1). Registre en retard ou vrai écart : à VERLAUF.
CLASSEMENT des 9 (avec tr.016/017) :
- A, épingle/banc en retard sur un changement voulu : 6, 7, 8, 3 (w3), 9 (à confirmer).
- B, défaut du code neuf : 1+5 (IstOhnePerson.jsx : <select> natif + fenêtre système, 7e6cdbe0b0) ; 2 (433120 lève 40001, AUS).
- C, cause inconnue : 4 (wortlaut-507 ⑤).
- 17:36Z — M4 t27y + pzu5 : A (wortlaut-ein-klick ⑯, konf2-s37 ⑦, szenario-s37 ⑩, w3, s01 ②) et B (459, n124, 532) NOMMÉS rouges connus du 41, correctifs/épingles au 42. Gel 41 intact (aucune pose, même de banc). C (wortlaut-507 ⑤) : cause par DIAG avant le FEU.

## 17:37Z — tranches tr.020/tr.021 : 3 ROUGES NEUFS de plus (seuls : rouges sur 643d, verts en prod)
10. r33-lohn-sieht-urlaub-und-krank (4 cas) : « istZeitMeldung is not defined » ; le banc extrait sees/seesAntrag d'App.jsx sans le nouvel import ← d9c0e7cda9 (T05). Classe A (banc en retard).
11. smart-a-die-sieben ① : REGEL_DIMENSION nomme nk_bewertung_offen, qui est dans SCHALTER_REGELN (entscheidungen.js l.1567), pas dans ENTSCHEIDUNG_REGELN ← e6728f94a6 (P84, M5.QM). Classe A (même famille que s4-kompass ac96065143 : bekannt = ENTSCHEIDUNG ∪ SCHALTER).
12. wortlaut-477 ⑦ : faecherZusammenfassen rend 4 au lieu de 2 ← cceedc314c (P71). P71 dit : « aufgabe:<id>:<rôle>:status » est l'id PROPRE d'une Abteilung, pas une copie ; le banc (réécrit 11.11, P097-4) dit le contraire. Classe A, MAIS deux décisions se contredisent → à trancher par M4 (effet d'écran : l'Administrator voit 3 lignes au lieu d'1 pour une même Aufgabe).
tr.022 verte.
- 17:38Z — 4. wortlaut-507 ⑤ (DIAG rk0g, vérifié par CTRL) : 845d5629fa (lignes styles.js P3 P87, au 41) ajoute ${CSS_RESPONSIVE_GESAMT} après « fin WORTLAUT 517 ». Ordre de blocs. La feuille responsive-gesamt.js porte ses règles sous html[data-r311] (51 sélecteurs), posé au démarrage sous la clé ui:responsive_gesamt (responsiveGesamtStart.js). Je n'ai pas relu chaque règle une à une. À NOMMER par M4.
- 3. w3 : DIAG confirme défaut du banc (adressSchluessel hors portée), comme mon constat.
- 17:43Z — M4 vf7v : 507, w3, r33, smart-a et 477 (P71 gagne) NOMMÉS rouges connus du 41 ; remèdes au 42. Les 12 rouges neufs du passage sont tous nommés.

## 17:44Z — tranche tr.023 : 1 ROUGE NEUF (seul : rouge sur 643d, vert en prod)
13. praefixliste-faellt-nicht-hinter-dem-code-zurueck : la liste des clés calculées attend « legacy/App.jsx k », reçoit « modules/dateien/SpeicherView.jsx k ». C'est la boucle clearCache déplacée d'App.jsx vers SpeicherView.jsx ← bf3d9a1ad9 (5C-R1, VERLAUF ; même déplacement que heritage ⑧, épinglé 4efc005ef6). Classe A : épingle en retard, même nombre de clés (28).
tr.024 verte.
- 17:53Z — M4 ot17 : 13 (praefixliste) NOMMÉ ; p050 : nommé au 41 s'il rougit au 41 (rejeu des 60 en cours le dira).

## 18:03Z — REJEU des 60 fichiers rouges du passage, SEULS (maxWorkers=1), sur 643d1e3cc2 et sur la prod 9f6868d3eb
- 643d : 45 rouges / 60. Prod : 13 rouges / 60. Rouges des deux côtés (ANCIENS, pas du 41) : leser-anker ⑪, garde-p015, tl-abwesenheiten-schirm, tl-antraege-schirm, p068-azk, verw-c-sondes, v10.loi ③c.
- Rouges au 41 SEULEMENT : 38 fichiers. Déjà nommés : t40 (5 chemins), 459, 532, w3, 507, n124, ein-klick ⑯, s37 ⑦/⑩, s01 ②, r33, smart-a, 477 ⑦, praefixliste, p050, kontrollen ⑦, eventlog-direkt-garde, qcm-f8 ③, audit-gesten ③ (VERLAUF n°3).
- 15 rejoués verts seuls = rouges de CHARGE (dont verlauf-lohn-kosten-pglite, gate-sweep, sceaux-morts, heritage…).
- NON NOMMÉS (17 fichiers, venus des tranches tr.000-014 sur 3aaf que je n'avais pas encore classées — mon écart) :
  · banc qui extrait App.jsx sans le scope neuf (classe A probable) : audit1011-teamleiter ①② (istZeitMeldung), l16-routes X18 (seesAntrag), p005-02 (luAn), p015-antraege (darfEntscheiden), woche-anlegen-schreibt-eine (jahrFrei), konf2-S41 ③ (HALTEGRUENDE), kein-rueckfall-auf-prod (dernière ligne de supabase.js) ;
  · registres/inventaires qui comptent un de plus : kv-paritaet-lesen (122 ≠ 121 domaines), k436 (25 ≠ 24 lectures), rollen-inventar-wache (Stelle neuve), audit-knopf-ohne-grund (5 boutons) ;
  · RÈGLES DE L'APP enfreintes par du code neuf : agenten-datumfeld (input date nu : LnZeitraumEinstellung.jsx:64/67, VerwaltungBereich.jsx:2100), aud-d10-301 (champ décimal en type=number : NachtragZahlung.jsx:44), n176 (le champ « typ » manque au jeu partagé création/correction), QUESTIONS Q2 (identifiant non-ASCII : GfReiter.jsx:20 « hôte »), design.kein-backtick (2 backticks dans responsiveGesamtSchalter.js l.28/33), interaktion.invalidation (abwesenheit lu par AbwesenheitenView.jsx sans invalidation ciblée) ;
  · À REGARDER EN PREMIER : interaktion.repository-methodes : koordinationRepository.faktenGesehen() appelé dans koordination/hooks.js mais absent du repository → l'appel lève et devient liste vide (GF-21, clé AUS ?) ; audit-schirm-rendu : unterkunft/UnterkunftBereich TOMBE au rendu sans droits (« (qKand.data || []).filter is not a function »).

## 18:18Z — DIAG tpgc vérifié + tranches tr.028-031
- faktenGesehen : VÉRIFIÉ. repository.js:1991 porte « const _koordinationRepositoryRoh = {   async faktenGesehen(a) … » sur la ligne d'ouverture ; le banc (interaktion.repository-methodes l.58) ne lit que « ^\s*async » en début de ligne → faux positif du banc. App saine.
- UnterkunftBereich : VÉRIFIÉ que le useQuery simulé d'audit-schirm-rendu (l.70-90) n'applique pas select (0 occurrence) → défaut du mock. App saine (DIAG : prod 375/375).
- tr.028 verte, tr.030 verte. tr.031 : stamm-oeffnen-browser = ANCIEN (rouge aussi en prod).
- tr.029 : 3 ROUGES NEUFS (seuls : rouges sur 643d, verts en prod) : mq2-nurlesen-schreiben ①, mq2-stunden, mq2-woche-urlaub-app ②. Épingles de la ligne App.jsx « tab==="stunden" » : d9c0e7cda9 ajoute « onMeldung={nurLesen?null:submit} ». La garde nurLesen est GARDÉE (onUrlaub et onMeldung nuls sous nurLesen). Classe A, même famille que les autres de d9c0e7cda9.

## 18:25Z — M4 itqw + 37bw : les 2 « à regarder » + 15 + 3 mq2 NOMMÉS rouges connus du 41 ; correctifs au 42.
- tr.032 : 1 ROUGE NEUF (seul : 41 rouge, prod vert) : verlauf/k1676-aktionen-sprechen-sechs-sprachen ② : 2 codes d'action sans libellé au Verlauf : nachtrag_nachweis_ergaenzt ← e31648e3f7 (PN-08, projekte/repository.js:913 ; le commentaire l.895 dit « libellé demandé à M4 VERLAUF ») et rueckzahlung_ausnahme_gewaehrt ← f4c4063eef (KS-04, derrière AUS kraftstoff:rueckzahlung_ausnahme). Effet visible : le Verlauf montre le code brut au lieu du libellé, pour PN-08 (vivant ?). À NOMMER par M4.
- tr.033 verte. Reprise FINIE (FINI-REPRISE). Le delta --changed 3aaf77858c tourne.
- 21:21Z — INSTABLE (décision M4 em19) : src/__tests__/rechte/c13-rolle-folgt-profilwechsel-pglite.test.js, rouge 1 fois sous charge (passage du 41 en parallèle), vert 2/2 seul sur 0ba29f945b et vert à 037b1441be. Sans lien avec ROLLEN.
- 22:54Z — Bilan final du passage 41 @643d1e3cc2 : 65 fichiers rouges distincts, tous nommés ; 0 neuf. Les rc=124 sont tous résolus en vert, fichier par fichier.
