# BAUSTELLEN-1218 · tout son passé · 24.12.2026

Première trace 18.12. 20:15, dernière 19.12. 10:48. 28 travaux de code : 28 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 8 réunions de versions, 1 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 18.12. 20:15 · `e0aef462614` · en ligne · PLANSPIEL V2 1218 · BAUSTELLEN (clé planspiel:baustellen_1218, AUS) : toutes les Baustellen de la KW dans la ville, KW choisie, liste complète, fiche
  > Demande de la Chefin (18.12.) : « montre-moi toutes les Baustellen dans le Planspiel » ; « les Baustellen varient en fonction
  > du Kalenderwoche ». Avant : 3 « Projekte der Woche » seulement (host/quellenLeser.js .slice(0, 3)), aucune Baustelle.
  > - lecteur pur lesen/baustellen.js + host/baustellenQuelle.js : les semaines déjà lues par le Leitstand (wocheMessenVoll),
  >   les projets lus pour le profil, les CLÉS du carnet des Stammdaten ; jamais un nom de personne, une adresse, la paie ;
  > - ville : quartier des Baustellen (une maison par Baustelle de la KW choisie, ✓ / !), noms sur les maisons de près
  >   (taille constante à l'écran, jamais l'un sur l'autre ni sur une étiquette), question « Baustellen » (curseur de KW,
  >   liste complète, source et heure de lecture), fiche « Was ist das? » / « Was passiert hier? » ;
  > - AUS : la ville d'aujourd'hui, à l'octet (garde-aus-octet-baustellen) ; CV:268, CV:298, CV:352, CV:931, CV:953, CV:1403 ;
  > - relevés tenus : fichenIndex.json, schalterManifest.json (scripts), v10.ladewache ⑦ (+1 click sur la racine de la ville,
  >   fond neutre relu) ; fiche docs/schalter/planspiel-baustellen-1218.md ; captures jumeau-1218/captures/baustellen/.
- 18.12. 20:35 · `d1d6d1f10a0` · en ligne · PLANSPIEL V2 1218 · BAUSTELLEN · NAMEN : le bureau voit qui travaille sur chaque Baustelle (règle de la Chefin, 18.12. 19:23)
  > « Le bureau doit voir le nom de tous les Mitarbeiter » (relayé par la coordination) :
  > - host/baustellenQuelle.js : le nom de la personne (e.name du plan) joint à chaque Schicht pour un compte du bureau
  >   seulement (`namen`, appDaten.jsx : PLANSPIEL_PROFILE, = BUERO_PROFILE de zwillingRegler/stand.js, vérifié par banc) ;
  >   rien d'autre de la personne (ni fonction, ni identifiant, ni motif, ni montant) ;
  > - lesen/baustellen.js : `leute` par Baustelle (nom, jours, Schichten, Std. nettes, bestätigt / offen ; une même personne
  >   écrite autrement reste une) et le nombre de Mitarbeiter de la KW ; sans `namen` : null, aucun nom ;
  > - ville (p8-baustellen.js) : « Wer arbeitet hier · KW nn » sur la fiche d'une Baustelle, « n Mitarbeiter » dans la liste ;
  > - bancs : « aucun nom ne sort » devient « noms pour le bureau ; adresses, paie, motifs : jamais » ; compte hors bureau :
  >   aucun nom ; captures rafraîchies (+ bau-1440-hell-leute) ; clé AUS inchangée (la ville d'aujourd'hui, à l'octet).
- 18.12. 21:08 · `ba8ccee193c` · en ligne · PLANSPIEL V2 1218 · DESIGN PREMIUM (clé planspiel:design_premium_1218, AUS) : la ville de bord à bord dans la porte, l'en-tête, les onglets et les panneaux en verre flottant, le voile retiré, jamais une étiquette coupée par un panneau — forme seulement
  > Demande de la Chefin (18.12.) : « ultra premium, technologique, beau, raffiné … ça ressemble à un voile … ne prend pas
  > toute la longueur, la largeur, la potentialité de la fenêtre ». Consigne de la coordination : une clé et sa fiche, la
  > police de l'app seulement, la forme seulement (aucun contenu changé), captures avant/après 390 et 1280, clair et sombre.
  > - host/design.js : la feuille de la porte (style#ps1215-design), posée une fois au montage AVANT la ville
  >   (host/puls.js pulsStarten → designVorab ; PlanspielTor.jsx épinglé, non touché) : la carte de la porte = le cadre
  >   de la ville, les onglets « Mein Zwilling | Planspiel » flottent en verre ; host/schalter.js : DESIGN_SCHALTER, designAn.
  > - ville (docs/planspiel-1215/plan, gen régénéré) : p1b PL.design (lit la feuille) ; p6 data-pl-design, la caméra cadre
  >   sous l'en-tête, PL_SEITE.einsatz ; p3 ni brume ni vignette, étiquettes à taille constante de près, deckenPruefen
  >   (une étiquette couverte par un panneau s'efface tant qu'il la couvre) ; p9-design.js (neuf) : --pl-reiter, --pl-oben,
  >   les cadres des panneaux → PL.karte.decken ; plan-app.css bloc « DESIGN PREMIUM 1218 », tout sous [data-pl-design] :
  >   de bord à bord, verre, largeurs 390 → 1920 (rangée unique dès 72rem, icônes ≤ 56rem, barre en colonnes fiche ouverte
  >   ≤ 75rem, feuille du bas au téléphone), plein écran.
  > - fiche docs/schalter/planspiel-design-premium-1218.md ; fichenIndex et schalterManifest régénérés.
  > - bancs : host design-1218 (13), garde-aus-octet-design (6, AUS à l'octet, AN : rendu inchangé), design-browser-1218
  >   (Chromium : AUS ; AN 1280 ; 6 largeurs × clair/sombre fiche ouverte ; plein écran ; captures) ; harnais ?design=1.
  > - captures docs/plan-1217/planspiel-design/apres (même scène que avant/, plus ?design=1) ; apres/largeurs : 768, 1440, 1920.
  > Clé AUS : aucune feuille, PL.design faux, aucun attribut, p9 ne fait rien — la porte et la ville d'aujourd'hui.
- 18.12. 22:59 · `4dc7b5acbdb` · en ligne · PLANSPIEL V2 1218 · INTÉRIEURS (clé planspiel:innen_ansicht_1218, AUS) : un clic, Entrée ou le zoom sur un élément de la ville ouvre son univers
  > Ordre du Chef (18.12., 19:50 Berlin) : « Quand on zoome ou clique sur un élément, l'univers de cet élément doit s'ouvrir, pas
  > seulement un texte explicatif… Chaque élément du Planspiel est un Planspiel en lui-même. » Décisions de la coordination : l'hôte
  > MONTE les vues de PLANSPIEL-2 et de PLANSPIEL-3 sans les redessiner ; aucune lecture inventée (CV:958, CV:931, CV:953).
  > - Moteur hôte (host/innen.js, host/innenMotor.jsx) : la table de PLANSPIEL-3 (lesen/innen/zuordnung.gen.json) dit l'univers
  >   de chaque élément ; 18 clés de domaine ; une maison « bau.* » ouvre la Baustelle que l'app connaît (adressSchluessel),
  >   sinon rien ; « kein » dit pourquoi ; les profils par ansichtenVon(profil).
  > - Couche (host/innenSchicht.jsx) au-dessus de la ville : fil Stadt › Viertel › élément, « ← Zurück », Échap, les liens vers
  >   les autres univers (pile), « Einstellen » (la fiche, onglet stellen) ; focus, rem, prefers-reduced-motion.
  > - Vues montées : InnenAnsicht (PLANSPIEL-2) ; Baustelle, Mitarbeiter, Wochenplan, Profil (PLANSPIEL-3), chargées à la première
  >   ouverture (host/innenAnsichten.js).
  > - Ville : clic et Entrée sur un élément, zoom au bout (p3-karte.js « hinein »), la liste et la fiche des Baustellen
  >   (« Das Innere der Baustelle öffnen » à la place de « Wer arbeitet hier », clé AN), PL_SEITE.innen(id).
  > - Sources : celles que la ville a déjà lues, plus une lecture des Stammdaten (noms des Baustellen, [{ id, name }] des
  >   Mitarbeiter) ; les noms pour le bureau seulement ; jamais une paie, une adresse, un motif d'absence.
  > - AUS = la ville d'avant à l'octet : garde H4, banc ⑬ (clé absente, « aus », « ja », domaines seuls), banc navigateur ①.
  > - Corrections : la règle .pl-innen avant le bloc DESIGN PREMIUM de plan-app.css (design-1218 ⑤) ; « le Chef » dans mes
  >   commentaires (Baustellen, Namen, Design).
  > Bancs : innen-1218 13/13, innen-motor-1218 21/21, innen-browser-1218 8/8 (+ captures) ; série planspiel1215 (81 fichiers)
  > UTC et Europe/Berlin : seul rouge, lesen/__tests__/ablaeufe-v2-1216 (4), hérité de pose@4f79ce9e5d et corrigé sur la pose
  > par 8a7123e819 ; sécurité planspiel-1215-sicherheit UTC et Europe/Berlin.
  > Fiche : docs/schalter/planspiel-innen-ansicht-1218.md.
- 18.12. 23:02 · `9e9883906a9` · en ligne · PLANSPIEL V2 1218 · INTÉRIEURS — captures : une Baustelle et le profil Geschäftsführung, 390 · 768 · 1280 · 1440 · 1920, clair et sombre
  > Banc host/__tests__/innen-browser-1218.test.js ⑦ (RELEVES), sur 4dc7b5acbd ; données inventées du banc. Les quatre
  > captures 1280 réduites à 256 couleurs (PIL, sans tramage), relues à l'œil.
- 19.12. 01:39 · `a90346db206` · en ligne · PLANSPIEL LOT MONTAGES : Zentrale (E6), Quartiere (E5), tampon des sources (QUELLEN), catalogue 1217 (D1/D1b) montés dans la ville
  > Clés AUS = l'app d'hier à l'octet : planspiel:quartier_autopilot_1218, planspiel:quartiere_echt_1218 (+ concept:v2_echte_daten_1217),
  > concept:v2_quellen_1218, planspiel:katalog_1217_1218 ; fiche docs/schalter/planspiel-montagen-1218.md.
  > - Zentrale (E6, PLANSPIEL-2 21:47Z) : les éléments de l'Autopilot (ap.*, auto.1-5, as.Z21, as.T14, regler.autonomie, hand,
  >   hand.spur, auto.verlauf) ouvrent ZentraleAnsicht dans la couche des intérieurs, Leitung seulement ; lectures du Steuerpult à
  >   l'ouverture (pultRohLesen, schutzRegler) — aucune porte neuve.
  > - Quartiere (E5) : bouton « Quartiere » de l'en-tête (bureau, deux clés) → QuartiereAnsicht sur le calcul V2 de la semaine du
  >   relais (echt.js#lauf sur appStand) ; relais vide → « Daten fehlen ». Au téléphone : au bout de la rangée du titre.
  > - QUELLEN : un tampon « Stand hh:mm · Quelle » par source sous la ligne « Stand » d'un intérieur, le mot allemand de la source
  >   (QUELLE_WORT ; clé de code sans mot jamais montrée), « nicht gelesen » sans heure, l'heure de la vraie lecture. La feuille des
  >   tampons (QUELLEN_CSS, rem, sous .ps1215) est posée AVEC eux dans host/innenMotor.jsx : la feuille de la couche
  >   (innenSchicht.jsx SCHICHT_CSS) reste celle d'hier à l'octet, design.klassen-existieren sans classe de plus.
  > - D1 / D1b : katalog1217An ; la ville et les intérieurs sur le catalogue 1217 (AUS : la même référence qu'hier).
  > - La couche des intérieurs : le focus suit aussi l'auswahl d'une vue (Échap ferme toujours).
  > CV:931, CV:937, CV:953, CV:958, CV:1403/R34 ; étude E5, E6, D1, QUELLEN.
  > Bancs (vrais résultats) :
  > - série du lot, 98 fichiers, UTC puis Europe/Berlin (arbre f67fbb496d) : verte, 3 sauts connus (captures sans RELEVES) ; le banc
  >   Chromium QUELLEN de PLANSPIEL-2 était rouge 4/5 entre 00:00 et 00:25 heure de Berlin (son T0 = maintenant − 25 min tombe la
  >   veille et le tampon écrit alors la date) : relancé après 00:25, 5/5 UTC et Berlin ;
  > - correctif e35bc5718d (feuille des tampons) : les 18 fichiers touchés relancés UTC + Berlin, verts (gardes H4 11/11,
  >   montagen-1218 21/21, montagen-browser-1218 5/5 Chromium, innen-motor-1218 21/21, innen-1218 13/13, innen-browser-1218 8 + 1
  >   saut, planspiel-1215 14/14) ; design.klassen-existieren rouge comme sur la base M3 (95 entrées = base, aucune ajoutée) ;
  > - banc de sécurité (planspiel-1215-sicherheit) sur e35bc5718d : UTC 9/9 (1575 s) et Europe/Berlin 9/9 (1515 s) ;
  > - build factice (e35bc5718d) : rc 0, 155 assets, 0 hôte réel (2 × faux.supabase.co) ;
  > - bancs hors planspiel1215 qui lisent le Planspiel (30) : 11 rouges, tous rouges sur la base M3 — les 6 de src/styles.js
  >   (chiffres-einsatz-1215, einsatz-ruhig-1215, gewohnheit-ruhig-1215, hotfix-wochenplan-1215, lager-zuordnen-1215,
  >   uhrzeit-lesen-1215) réglés par la pose m 728bd2d8f4 (styles.js non touché) ; design.klassen-existieren (95 = base),
  >   diagnose-register-projektion-lecteurs, stufe-v1, v2 zeit, katalog-banc : d'avant ce lot.
  > Captures : docs/plan-1217/planspiel-montagen/ (Zentrale et Quartiere, 390 · 768 · 1440 · 1920, clair et sombre).
- 19.12. 01:39 · `563590a25b6` · en ligne · PLANSPIEL LOT MONTAGES — captures : la Zentrale (E6) et les Quartiere (E5) dans la couche des intérieurs, 390 · 768 · 1440 · 1920, clair et sombre
  > Prises par le banc montagen-browser-1218 ⑤ (RELEVES=, Chromium, scène ?innen=1&montage=1, données inventées « (erfunden) »),
  > réduites à 256 couleurs ; docs/plan-1217/planspiel-montagen/ (16 fichiers).
- 19.12. 02:36 · `78e851e53d4` · en ligne · PLANSPIEL LOT ZEIT : le Zeitregler du Leitstand pour toute la ville — passé, Vorschau, lecture seule, un seul curseur de KW (H5)
  > Clés AUS = l'app d'hier à l'octet : planspiel:zeit_1218 (+ zwilling:q6_konzept_1213, les semaines du curseur du Leitstand) ;
  > fiche docs/schalter/planspiel-zeit-1218.md. AUS : host/zeitHost.jsx jamais chargé (import() derrière zeitAn()), PL_APP.zeit absent.
  > - La barre du temps (host/ZeitLeiste.jsx, montée par host/zeitHost.jsx dans PL.zeitPlatz(), plan/p7b-zeit.js) : le Zeitregler du
  >   Leitstand lui-même (q6/Zeitregler.jsx : ‹ semaine ›, 12 en arrière, 4 en avant, mêmes mots) ; « Jetzt » = la position de départ
  >   du Leitstand. Hors « Jetzt » : bandeau permanent « ↶ Vergangenheit · KW nn » / « ↷ Vorschau · KW nn », la phrase du Leitstand,
  >   sa source et son heure de lecture, « Jetzt » en un geste ; fond opaque (la carte ne se lit jamais à travers le texte).
  > - Une autre semaine (host/zeit.js#zeitAnwenden) : les MÊMES lecteurs que l'ouverture sur le plan de la ville et la chaîne de la
  >   semaine par la fonction du Leitstand pour cette position ; ce qui n'est lu QUE pour maintenant n'est pas passé : « nicht gelesen ».
  > - Lecture seule hors « Jetzt » : aucun droit (KEINE_RECHTE) ; à la place du réglage d'un lieu, la ville dit « Nur lesen: die Stadt
  >   zeigt eine andere Woche. Eingestellt wird in „Jetzt“. » (plan/p4-blatt.js) et l'hôte ne monte aucun geste ; Steuerpult inerte.
  > - Un seul curseur de KW (H5) : le curseur des Baustellen (p8) EST le Zeitregler ; un intérieur ouvert prend la KW de la ville et se
  >   relit au même niveau (la réponse d'avant est ignorée si elle arrive après) ; la ligne « ↶ Vergangenheit · KW nn — Nur lesen »
  >   reste visible dans la couche ; Quartiere (E5) : le calcul V2 de CETTE semaine si le relais l'a lue, sinon « Daten fehlen » ;
  >   Zentrale (E6) : ni Steuerpult ni plafonds hors « Jetzt » (« nicht gelesen »).
  > - La semaine choisie reste d'une lecture à l'autre (60 s, pouls, « Ja ») ; une lecture fraîche attend dans « Jetzt ».
  > CV:937, CV:984-986, CV:931, CV:953, CV:1403/R34 ; audit H5 (docs/plan-1217/audit/AUDIT-PLANSPIEL.md) ; question du Chef (18.12.)
  > et décision COORD (18:06Z, 18:13Z) : le MÊME curseur que Lage › Leitstand.
  > Bancs (vrais résultats, arbre 6a12980e48 : cet arbre sans les 16 captures de MONTAGES) :
  > - série du lot, 100 fichiers (les 98 de MONTAGES + zeit-1218 + zeit-browser-1218), UTC puis Europe/Berlin : verte, 3 sauts connus
  >   (captures sans RELEVES) ; zeit-1218 35/35 et zeit-browser-1218 5/5 (Chromium) dans les deux fuseaux ;
  > - banc de sécurité (planspiel-1215-sicherheit) : UTC 9/9 (1345 s), Europe/Berlin 9/9 (1311 s) ;
  > - build factice : rc 0, 156 assets (un morceau de plus : host/zeitHost.jsx, chargé seulement clé AN), 0 hôte réel ;
  > - bancs hors planspiel1215 qui lisent le Planspiel (30) : les 11 mêmes rouges que MONTAGES, tous d'avant ce lot (6 styles.js réglés
  >   par la pose m 728bd2d8f4 ; design.klassen-existieren 95 entrées = base ; diagnose-register-projektion-lecteurs, stufe-v1, v2 zeit,
  >   katalog-banc), aucun nouveau ;
  > - index des fiches et manifeste des clés régénérés par leurs scripts, --pruefen OK.
  > Captures : docs/plan-1217/planspiel-zeit/ (une semaine passée, 390 · 768 · 1440 · 1920, clair et sombre ; un intérieur hors « Jetzt »,
  > 1280 sombre).
- 19.12. 02:36 · `dc0931a1349` · en ligne · PLANSPIEL LOT ZEIT — captures : la ville sur une semaine passée (bandeau « Vergangenheit · KW nn », lecture seule), 390 · 768 · 1440 · 1920, clair et sombre ; l'intérieur d'une Baustelle sur la semaine choisie (1280, sombre)
  > Prises par le banc zeit-browser-1218 ⑤ et ④ (RELEVES=, Chromium, scène ?p=chefin&an=1&bau=1&design=1&innen=1&zeit=1, données
  > inventées « (erfunden) ») sur l'arbre 6a12980e48, réduites à 256 couleurs ; docs/plan-1217/planspiel-zeit/ (9 fichiers).
- 19.12. 03:30 · `d7ee63beb55` · en ligne · PLANSPIEL LOT ③ — captures : l'intérieur d'un Ablauf (« Tankbeleg prüfen (Leitstand) », fil « Stadt › <Ablauf> »), 390 · 768 · 1440 · 1920, clair et sombre
  > Prises par le banc ablauf-browser-1218 ⑤ (RELEVES=, Chromium, scène ?p=chefin&an=1&bau=1&design=1&innen=1&ablauf=1, données
  > inventées « (erfunden) ») sur l'arbre 550ce67889, réduites à 256 couleurs ; docs/plan-1217/planspiel-ablauf/ (8 fichiers).
- 19.12. 03:30 · `e2f75a1d089` · en ligne · PLANSPIEL LOT ③ ABLÄUFE : l'intérieur de chacun des 700 Abläufe monté dans la ville (lecteur et vue : PLANSPIEL-2)
  > Clé AUS = l'app d'hier à l'octet : planspiel:ablauf_innen_1218 ; fiche docs/schalter/planspiel-ablauf-innen-1218.md (+ « Montage dans
  > l'hôte »). Ordre COORD (18.12. 22:31Z, 23:50Z, 00:00Z) : « un INTÉRIEUR pour CHACUN des 700 Abläufe » ; ordre du Chef : « Chaque élément
  > du Planspiel est un Planspiel en lui-même ».
  > - Ce qui ouvre un Ablauf (host/innen.js, host/innenMotor.jsx) : « ablauf.<id 1217> » (la Liste, PL_SEITE.innen) et « ablauf:<id> »
  >   (« Danach », les liens du lecteur, et « Ablauf öffnen » des listes « Abläufe » des intérieurs de domaine : ablaufZiel de PLANSPIEL-2,
  >   passé aux vues clé AN seulement) → l'intérieur de CET Ablauf dans la couche, un niveau de plus dans la pile.
  > - Les lectures : à l'ouverture, les lectures brutes du Steuerpult (pupitreDaten.js#pultRohLesen : Stufen, Autopilot, Aufträge,
  >   Netz-Verlauf) — aucune porte neuve ; une lecture tombée → « nicht gelesen » ; `signale` n'a aucune lecture dans l'hôte (« nicht
  >   gelesen », sources passées à QUELLEN) ; hors « Jetzt » (ZEIT) rien de ce qui n'est lu que pour maintenant (CV:937).
  > - La semaine (H5) : le curseur de la vue de l'Ablauf est LE curseur de la ville (PL.bauWoche) ; avec ZEIT, le Zeitregler, et rien
  >   ne bouge hors de sa plage (jamais « Jetzt » par surprise) ; sans ZEIT, la couche se relit au même niveau.
  > - Lecture seule : aucun « Einstellen » (la ville n'a pas de fiche « ablauf.* ») ; aucune écriture, aucun geste neuf.
  > - La couche (clé AN) : après une relecture au même niveau, le focus perdu revient sur son premier bouton (Échap ferme toujours).
  > - Le fil d'un Ablauf : « Stadt › <Ablauf> » — sans quartier : PL.heim rend « Regler » (quartier de repli, inventé) pour un id
  >   qu'il ne connaît pas ; le banc vérifie le fil exact. Le mot de la source « schalter » : « Schalter » (sources des profils).
  > - Clé AUS à l'octet : aucune porte « ablauf.* », un lien « ablauf:<id> » (Signale, gehoert_zu) reste sur le chemin d'hier, vues et
  >   couche d'hier.
  > Base (ordre COORD) : fusion de la pose m courante (271ee913e1) et de reprise/planspiel2-ablauf-innen-1218 (69fbf7081e), voir les commits
  > de fusion.
  > Points ouverts, signalés à PLANSPIEL-2 (sa vue, pas ce lot) : « 0 Abläufe laufen » quand les Aufträge ne sont pas lus (InnenAnsicht.jsx
  > compte les « laufend » chiffrés ; le lecteur dit « nicht gelesen ») ; les boutons « weiter » disent « Ablauf » sans le nom de l'Ablauf.
  > CV:937, CV:984-986, CV:931, CV:953 ; audit H5 ; étude « chaque élément est un Planspiel en lui-même ».
  > Bancs (vrais résultats, arbre de ce commit cd61603228 = 550ce67889 + les 9 captures de ZEIT ; chaque ligne dit son arbre) :
  > - bancs touchés, 30 fichiers (11 gardes H4 ; ablauf-montage-1218 10/10 ; ablauf-browser-1218 6/6 Chromium ; montagen-1218 21/21 ;
  >   montagen-browser-1218 5/5 ; innen-1218 13/13 ; innen-motor-1218 21/21 ; innen-browser-1218 8/8 + 1 saut connu ; planspiel-1215 14/14 ;
  >   planspiel-1215-browser 5/5 ; zeit-1218 35/35 ; zeit-browser-1218 5/5 ; design.klassen 8/8 et 2/2 ; vues de PLANSPIEL-2/3 :
  >   ablauf-innen 8/8, ablauf-ansicht 8/8, ansicht-spezial 12/12, innen-ansicht 39/39, quartiere 4/4, zentrale 5/5), sur l'arbre
  >   550ce67889 (= cet arbre sans les 9 captures de ZEIT), UTC puis Europe/Berlin : verts dans les deux fuseaux ;
  > - série complète du lot, 104 fichiers, sur le même lot avant la pose m 271ee913e1 et avant la correction du fil (arbre bf9fecb82f) :
  >   Europe/Berlin sans échec ; UTC sans échec sauf planspiel-1215-browser 4/5 (premier fichier après une reprise sur redémarrage du
  >   conteneur, pendant le démarrage d'un banc de sécurité ; relancé seul 5/5 ; cause non établie ; 5/5 dans les bancs touchés
  >   ci-dessus) ; 3 sauts connus (captures sans RELEVES) ;
  > - banc de sécurité (planspiel-1215-sicherheit), sur cet arbre : UTC 9/9 (1291 s), Europe/Berlin 9/9 (1259 s ; relancée seule après une coupure de ma tâche de fond à 30 min, aucun échec) ;
  > - build factice, sur cet arbre : rc 0, 159 assets (+3 : AblaufAnsicht, chargée clé AN seulement ; laufWorker et V2Ergebniskontrolle
  >   venus de la pose m ; le worker pdf.js de la pose m change de nom), 0 hôte réel ;
  > - bancs hors planspiel1215 qui lisent le Planspiel (30), arbre 550ce67889 : 3 rouges, tous d'avant ce lot (katalog-banc : aucun test ;
  >   stufe-v1 : 1 ; v2 zeit : 1), les mêmes que sur bf9fecb82f ; les 8 autres rouges de MONTAGES/ZEIT sont verts avec la pose m ;
  >   diagnose-register-projektion-lecteurs 13/13 + 1 saut voulu (it.skip « connu-limité » de la pose m) ; aucun nouveau ;
  > - index des fiches et manifeste des clés régénérés par leurs scripts, --pruefen OK.
  > Captures : docs/plan-1217/planspiel-ablauf/ (l'intérieur d'un Ablauf, 390 · 768 · 1440 · 1920, clair et sombre).
- 19.12. 03:54 · `f486560ad07` · en ligne · PLANSPIEL LOT ④ — captures : l'univers de « Südtor » (bau.1c36798f, une Baustelle connue seulement par un projet actif), 390 · 768 · 1440 · 1920, clair et sombre
  > Prises par le banc innen-browser-1218 ⑪ (RELEVES=, Chromium, scène ?p=chefin&an=1&bau=1&design=1&innen=1, données inventées
  > « (erfunden) ») sur l'arbre 26e8a7dc57, réduites à 256 couleurs ; docs/plan-1217/planspiel-innen/innen-suedtor-* (8 fichiers).
- 19.12. 03:54 · `d1b250bc901` · en ligne · PLANSPIEL LOT ④ bau.1c36798f : une Baustelle que l'app ne connaît que par un projet actif du Leitstand ouvre son univers
  > Clés AUS = l'app d'hier à l'octet : planspiel:innen_ansicht_1218 (le moteur) et planspiel:innen_baustelle_1218 (le domaine) ;
  > fiche docs/schalter/planspiel-innen-ansicht-1218.md (« Ce qui s'ouvre » : le nom d'un projet actif du Leitstand). Relevé
  > innen-abdeckung de PLANSPIEL-3 (transmis par COORD) : la maison bau.1c36798f est dessinée par la ville — les maisons lisent aussi
  > les projets actifs (host/baustellenQuelle.js) — mais son univers ne s'ouvrait pas : les Baustellen des intérieurs ne venaient que du
  > carnet des Stammdaten et du Wochenplan. Ordre du Chef : « Chaque Baustelle doit être identifiable et identifiée dans le plan ».
  > - host/innen.js#innenBaustellen : après le carnet et chaque titre de Kasten du Wochenplan, les Baustellen des projets actifs du
  >   Leitstand (`leitstand.projekte`, déjà lu ; aktiveProjekte de zwillingRegler/leitstand/lvAbrufe.js, le filtre du Leitstand) ;
  >   id = adressSchluessel, la même autorité que les maisons. Aucune porte neuve, aucune écriture.
  > - Rien d'inventé : la semaine de cette Baustelle vient du Wochenplan lu (« keine Schicht » un jour sans Schicht) ; ce qui n'est pas
  >   lu dit « nicht gelesen ».
  > - Bancs : innen-motor-1218 (un test de plus : la Baustelle d'un projet seulement ; projet archivé ou supprimé : rien), innen-browser-1218 ⑩
  >   (« Südtor » s'ouvre : fil « Stadt › Baustellen › Südtor (erfunden) », Échap rend la ville) et ⑪ (captures, RELEVES).
  > Bancs (vrais résultats ; chaque ligne dit son arbre) :
  > - bancs touchés, 24 fichiers (11 gardes H4 ; innen-1218 13/13 ; innen-motor-1218 22/22 ; innen-browser-1218 11/11 avec RELEVES en
  >   UTC, 9/9 + 2 sauts (captures) en Europe/Berlin ; montagen-1218 21/21 ; ablauf-montage-1218 10/10 ; baustellen-1218 13/13 ;
  >   baustellen-browser-1218 8/8 ; lesen/baustellen 21/21 ; planspiel-1215 14/14 ; planspiel-1215-browser 5/5 ; zeit-1218 35/35 ;
  >   design.klassen 8/8 et 2/2), sur l'arbre 26e8a7dc57 (= cet arbre sans les captures de ZEIT, de ③ et de ce lot), UTC puis
  >   Europe/Berlin : verts dans les deux fuseaux ;
  > - banc de sécurité (planspiel-1215-sicherheit), arbre 26e8a7dc57 : UTC 9/9 (1215 s), Europe/Berlin 9/9 (1230 s) ;
  > - build factice, arbre 26e8a7dc57 : rc 0, 159 assets (comme ③), 0 hôte réel ;
  > - bancs hors planspiel1215 qui lisent le Planspiel (30), arbre 26e8a7dc57 : identiques à ③ (3 rouges d'avant : katalog-banc,
  >   stufe-v1, v2 zeit), aucun nouveau ;
  > - index des fiches et manifeste des clés : --pruefen OK.
  > Captures : docs/plan-1217/planspiel-innen/innen-suedtor-* (390 · 768 · 1440 · 1920, clair et sombre).
- 19.12. 04:31 · `8c2abba2953` · en ligne · PLANSPIEL LOT A5 (reprise de 10b1daca95 sur l'essai 3d15ef81e8) : la ville lit les envois de signaux et la file du Kompass, miroir en lecture seule (clé planspiel:spiegel_1217, AUS)
  > Ordre COORD (19.12. 02:29Z) : la branche reprise/planspiel-korrektur-1216 (A5, 10b1daca95) n'était pas livrée (ROUGES) ; le
  > prérequis « attend B4 » est levé ; reprise sur la tête de reprise/pose-1218-n-essai. Le commit d'origine est repris tel quel, sauf
  > les conflits :
  > - host/appDaten.jsx : les deux côtés gardés — l'import de l'essai (schalter.js avec PLANSPIEL_PROFILE, jumeauLiveAn,
  >   baustellenAn ; namenRecht ; pouls) plus spiegel.js et zustandStand ; la ligne de l'Autopilot de l'essai (relecture ciblée du
  >   pouls, `teil`) puis le bloc A5 ;
  > - fichenIndex.json et schalterManifest.json, host/planspiel.gen.js : régénérés par leurs scripts (app-bauen.mjs pour la ville).
  > Le commit de notes de session de39631b80 (« stand 17.12 ») n'est pas repris : ses chiffres (39/39, build 139) sont ceux de l'ancienne
  > base ; docs/stand-1217/SESSION-A.md garde les lignes du commit A5.
  > Ce que fait la clé (fiche docs/schalter/planspiel-spiegel-1217.md) : aucune fonction serveur, aucune lecture neuve — envois = les
  > Vorgänge du Verlauf du Netz déjà lu (7 jours, « glocke:<typ> » sur sig.<typ>) ; file = l'état unique déjà tenu (zustandStand, sans
  > sonnette) ; les ponts réels (faits ouverts des règles de chaque Bedingung, « System » : « nicht gemessen ») ; Leitung seule ; paie
  > et absence jamais. Clé AUS = l'app d'hier à l'octet.
  > Bancs (vrais résultats, arbre de ce commit) :
  > - 23 fichiers touchés, un à la fois (--maxWorkers=1), contrôle grep -E 'failed|skipped|:: *$' : UTC 23/23 (224 tests),
  >   Europe/Berlin 23/23 (224 tests), 0 skipped — les 11 gardes H4 (dont garde-aus-octet ×4 : clé AUS = l'app à l'octet),
  >   spiegel-a5-1217-pglite 4/4, spiegel-a5-1217-stadt 3/3, planspiel-1215 14/14 + browser 5/5, puls-sonnettes-1218 20/20,
  >   zeit-1218 35/35, innen-motor-1218 21/21, innen-1218 13/13, baustellen-1218 13/13, montagen-1218 21/21,
  >   design.klassen-existieren 9/9, design.klassen-profil-mx 2/2 ;
  > - banc de sécurité planspiel-1215-sicherheit : UTC 9/9 (1303 s), Europe/Berlin 9/9 (1155 s) ;
  > - build factice (VITE_SUPABASE_URL=https://faux.supabase.co …) : rc 0, 162 assets (≤ 400), 0 hôte réel ;
  > - 30 bancs hors planspiel1215 (UTC) : 3 rouges, tous déjà rouges sur la base 3d15ef81e8 sans A5 (chiffres-einsatz-1215 : 2 —
  >   useC2Quellen.js 144 lignes contre 143 attendues ; zeit.test.js de la V2 : 1 ; katalog-banc : « no tests ») ; aucun rouge
  >   neuf ; diagnose-register 13 + 1 it.skip voulu ;
  > - zwilling-fichen-index --pruefen et messung-schalter-manifest --pruefen : OK.
- 19.12. 05:06 · `a8c9a0ac77b` · en ligne · PLANSPIEL A5 · rôles (fix:rollen_recht_1219) : le miroir A5 lit le droit sonder.vollzugriff au lieu de PLANSPIEL_LEITUNG.includes
  > Rouge de l'essai f15064f31c (COORD 19.12. 03:58Z) : rollen-inventar-wache voyait host/appDaten.jsx:51
  > `PLANSPIEL_LEITUNG.includes(profil)` (bloc spiegel A5, planspiel:spiegel_1217) non classé. Corrigé comme la ligne Autopilot
  > voisine : rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) — clé fix:rollen_recht_1219 AUS : la liste
  > d'aujourd'hui (chefin, master) à l'octet ; AN : role_permissions (porteurs d'aujourd'hui : chefin, master).
  > - src/__tests__/rechte/rollen-recht-1219.test.js ⑤ : 12 appels (Planspiel 5, V2 7) au lieu de 11 ; « droit mesuré = liste »
  >   vert pour le nouvel appel ;
  > - docs/schalter/fix-rollen-recht-1219.md : la porte « miroir A5 » ajoutée à la ligne sonder.vollzugriff.
  > Bancs (arbre de ce commit, un fichier à la fois, UTC et Europe/Berlin) : spiegel-a5-1217-pglite 4/4, spiegel-a5-1217-stadt 3/3,
  > rollen-recht-1219 28/28, les 11 gardes H4 vertes (garde-aus-octet ×4 : AUS = l'app à l'octet), 0 skipped ;
  > rollen-inventar-wache 12/13 : la Stelle du miroir A5 n'y est plus ; restent 2 Stellen d'autres lots —
  > host/codeVorladen1219.js:36 BUERO_PROFILE.includes (perf:planspiel_vorladen_1219, 626f2f3ac1) et
  > v2/ansicht/inverse/reelSchalter.js:21 BETRAEGE_STANDARD.includes (C2-INVERSE-REEL, 3809d328b4).
- 19.12. 05:29 · `708ba3e9170` · en ligne · PLANSPIEL LOT FIL (E3 « Seit deinem letzten Blick » dans l'hôte) : le journal réel du Verlauf de l'app dans l'en-tête de la ville (clé planspiel:seit_blick_1218, AUS)
  > Base : lot ④ f486560ad0 (POSE-N #155) + fusion de reprise/planspiel2-d1-1218 e454bb7716 (lesen/fil.js vonFuer, marge 2 min ;
  > déjà dans l'essai). Le lecteur lesen/fil.js et la vue seit/SeitBlick.jsx sont de PLANSPIEL-2 ; ce lot les monte dans l'hôte
  > (audit H3, CV:779).
  > - host/seitHost.jsx (neuf) : lit par la porte de l'app tabelleLesen({ von, max: 200 }) (src/lib/verlaufTabelle.js,
  >   verlauf_seite) ; journal éteint (verlaufGanzAus) ou hors table : rien n'est demandé, « Verlauf nicht gelesen » ;
  >   von = vonFuer(dernière lecture réussie, sinon « zuletzt gesehen »), sinon minuit de Berlin du jour (changements d'heure
  >   vérifiés) ; ids déjà là écartés ; au plus 200, les plus récents ; une lecture tombée garde la dernière image ;
  >   « zuletzt gesehen » seulement ville à l'écran ET en « Jetzt », gardé sur ce poste pour ce profil (localStorage), jamais
  >   envoyé (la ville n'écrit rien, CV:958) ;
  > - host/appDaten.jsx, leser.js, pulsLesen.js : lecture à l'ouverture, à chaque relecture, au réveil du pouls (« fil » dans
  >   _teil) et au filet de 60 s (qui n'écrase plus « Jetzt » quand une autre semaine est montrée) ; profils du bureau seulement ;
  >   l'import E3 est sur sa propre ligne : la fusion dans l'essai 82b71f3272 passe sans conflit (merge-tree) ;
  > - host/zeitHost.jsx : hors « Jetzt », « Verlauf nicht gelesen » (CV:937) ; rien n'est marqué vu ;
  > - la ville (docs/planspiel-1215/plan ; host/planspiel.gen.js régénéré par app-bauen.mjs) : p7-live.js PL.seitPlatz (la place
  >   dans l'en-tête), p6-seite.js PL.innenStart ; host/innenMotor.jsx quartiereOeffnen({ auswahl }) et zentraleOeffnen : un
  >   bâtiment du journal ouvre son univers (Woche, Garage, Gästehäuser, Lager, Rathaus → Quartiere E5, le quartier choisi ;
  >   Zentrale → Autopilot E6), Échap remonte d'un niveau ; sinon ses lignes sont soulignées, un second clic rend tout ;
  > - banc : scène ?seit=1 / leer / aus (host/__tests__/browser/planspiel.jsx) ; seit-host-1218 (16 tests) ; seit-browser-1218
  >   (7, Chromium) ; fiche docs/schalter/planspiel-seit-blick-1218.md : « Montage dans l'hôte ».
  > En-tête de la ville (mesuré dans Chromium en relisant les captures ; ZÉRO OUBLI §3.5 : vérif CSS 360/390/414/1280 avant
  > d'allumer une clé) — seit-browser-1218 ⑦ ⑧ (nouveau) rouges sur l'ancien en-tête (360 : journal × « Quartiere » 1 136 px²) :
  > - plan-app.css, règle MONTAGES E5 : au téléphone (≤ 47.5rem) avec « Quartiere », le titre prend au moins la hauteur du bouton
  >   (2,75rem, texte centré) — ce qui suit le titre (journal E3, Zeitleiste ZEIT) passe dessous (avant : 11 px du bouton couverts à
  >   360/390/414) ; en plein écran ≤ 72rem, le titre descend sous la rangée des outils (avant : il couvrait « Alles finden » et −/+
  >   dès 768 : 1 425 et 947 px², et « Quartiere » 3 345 px²) ; règles sous [data-pl-design] seulement ;
  > - p7-live.js PL.seitPlatz : le journal est posé en dernier dans l'en-tête — ouvert, il descend sur la ville sans couvrir un outil
  >   (avant : « Vollbild » couvert à 1280) ; seitHost.jsx : 0,5rem entre le titre (ou la Zeitleiste) et le journal (≤ 72rem) ;
  > - fiches planspiel-design-premium-1218, planspiel-montagen-1218, planspiel-zeit-1218 : la correction, une ligne chacune.
  > Plus de « skipped » (COORD 19.12. 04:42Z, skipped = rouge) : innen-browser-1218 ⑪ (lot ④) et design-browser-1218 ⑤ (lot design)
  > tournent toujours — sans RELEVES, captures dans un dossier temporaire effacé à la fin, chaque capture > 1 ko, 0 erreur ; ⑦
  > d'innen-browser : celui de PLANSPIEL-2, déjà dans l'essai (199e8e25b0), se fusionne sans conflit avec ⑪.
  > Clé AUS : appDaten.jsx n'importe pas seitHost.jsx ; rien n'est lu ni posé — l'app d'hier à l'octet. Paie jamais lue (une ligne
  > lohnfreigabe du Verlauf est écartée par le lecteur), motifs d'absence et montants jamais montrés.
  > Bancs (vrais résultats, arbre de ce commit sans les captures) :
  > - 35 fichiers touchés, un à la fois (--maxWorkers=1), contrôle grep -E 'failed|skipped|:: *$' — sur l'arbre d'avant le
  >   commit « skip » (5e170fd90b, même code) : UTC 35/35 et Europe/Berlin 35/35 (359 tests chacun, 0 failed) ; les seuls skipped
  >   (3) étaient innen-browser ⑦ ⑪ et design-browser ⑤ ; sur l'arbre de ce commit : innen-browser 11/11 et design-browser 6/6 en
  >   UTC et en Europe/Berlin, 0 skipped (⑦ — version ④ sur cette branche — tourne avec RELEVES ; dans l'essai, ⑦ est celui de
  >   PLANSPIEL-2, toujours actif) ; détail : 11 gardes H4 (garde-aus-octet ×4 : clé AUS = l'app à l'octet), seit-host-1218
  >   16/16, seit-browser-1218 8/8, planspiel-1215 14/14 + browser 5/5, puls-sonnettes 20/20, puls 17/17, puls-browser 3/3,
  >   zeit 35/35, zeit-browser 5/5, innen-motor 22/22, innen 13/13, montagen 21/21 + browser 5/5, ablauf-montage 10/10,
  >   ablauf-browser 6/6, baustellen 13/13, audit-rechte 7/7, fil 27/27, seit-blick 11/11, design-1218 13/13, design.klassen
  >   8/8 + 2/2 ;
  > - banc de sécurité planspiel-1215-sicherheit (5e170fd90b ; le commit « skip » ne touche que deux fichiers de test) : UTC 9/9
  >   (1283 s), Europe/Berlin 9/9 (1386 s) ;
  > - build factice : rc 0, 160 assets (≤ 400 ; +1 : seitHost.js, chargé par import() sous la clé), 0 hôte réel ;
  > - 30 bancs hors planspiel1215 (UTC) : 3 rouges, tous rouges aussi sur ④ f486560ad0 sans ce lot — stufe-v1 (1) et zeit de la V2
  >   (1) : leurs listes fermées ne connaissent pas encore host/innenMotor.jsx sur cette base ; l'essai les a déjà mises à jour (sur
  >   la fusion essai + FIL : 24/24 et 33/33) ; katalog-banc : « no tests » ; diagnose-register 13 + 1 it.skip voulu ;
  > - zwilling-fichen-index --pruefen et messung-schalter-manifest --pruefen : OK ;
  > - fusion dans l'essai 82b71f3272 (vérifiée en local) : un seul conflit, host/planspiel.gen.js (fichier généré ; le CSS de la
  >   ville y tient sur une ligne : ZUGANG-C1 de l'essai + en-tête du FIL) → régénéré par app-bauen.mjs, les deux CSS y sont.
  > - innen-browser sur la fusion essai + FIL, sans RELEVES (le cas de l'essai : ⑦ de PLANSPIEL-2 + ⑪ de ce lot) : 11/11,
  >   0 skipped, dossiers temporaires effacés.
- 19.12. 05:30 · `b7f2c648f87` · en ligne · PLANSPIEL LOT FIL — captures : le journal « Seit deinem letzten Blick » ouvert, dans l'en-tête corrigé de la ville
  > 390 / 768 / 1440 / 1920, clair et sombre, échelle 2 (seit-browser-1218 ⑦ avec RELEVES, arbre du lot) ; scène
  > ?p=chefin&an=1&bau=1&design=1&innen=1&montage=1&seit=1 — Verlauf inventé, marqué « (erfunden) » ; la ligne de paie de la
  > scène n'apparaît pas (7 événements sur 8). Au téléphone : le titre a la hauteur du bouton « Quartiere », le journal passe
  > dessous ; dès 1280, il est sous le titre et ne couvre aucun outil. Libellés « chefin » / « bestaetigt » : ceux du lecteur
  > actuel ; la branche reprise/planspiel2-fil-1219 (481fcbdc76, PLANSPIEL-2) les remplace par « Geschäftsführung » / « Bestätigt ».
  > Images réduites à 256 couleurs (médiane, sans tramage).
- 19.12. 05:38 · `59618c7666d` · en ligne · PLANSPIEL FIL · rôles (fix:rollen_recht_1219) : le journal E3 lit le Verlauf par le droit verlauf.alle_lesen
  > Sur l'essai, rollen-inventar-wache aurait vu 2 Stellen neuves du FIL : host/appDaten.jsx `PLANSPIEL_PROFILE.includes(profil)`
  > (lecture du Verlauf à l'ouverture / à la relecture, et relecture au pouls). Elles passent par
  > rechtOderListe1219("verlauf.alle_lesen", profil, PLANSPIEL_PROFILE) — le droit que le bureau porte déjà (rollen-recht-1219 ① :
  > le même ensemble que zwilling_buero_profile()) ; clé fix:rollen_recht_1219 AUS : la liste d'aujourd'hui (le bureau, 15 profils)
  > à l'octet ; AN : role_permissions (un profil sans verlauf.alle_lesen ne lit plus le journal).
  > - src/__tests__/rechte/rollen-recht-1219.test.js ⑤ : 14 appels (Planspiel 7, V2 7), PLANSPIEL_PROFILE dans ses listes ;
  >   « droit mesuré = liste » vert pour verlauf.alle_lesen ;
  > - docs/schalter/fix-rollen-recht-1219.md : la porte « Planspiel E3 » et son droit.
- 19.12. 06:30 · `540f99c46fe` · en ligne · PLANSPIEL FIL 1219 : ablauf-browser-1218 ⑥ attend le niveau d'avant après Échap (comme ③)
  > Série complète du lot FIL (arbre 59618c7666), Europe/Berlin, machine chargée (banc de sécurité + passe CSS en parallèle) :
  > ⑥ rouge une fois — juste après Échap, la couche n'avait pas encore de h1 (null au lieu de « Anträge ») : le test lisait
  > le titre dès que la semaine de l'Ablauf disparaissait, sans attendre que le niveau d'avant soit remonté. Le même test, seul,
  > sans charge : 6/6 en Europe/Berlin (05:27). ③ attend déjà ce niveau (geladen(page, TITEL)) ; ⑥ fait de même
  > (geladen(page, vorher.h1), 30 s au plus) avant de comparer. Aucun changement de l'app ; le niveau d'avant doit toujours
  > revenir, sinon le test reste rouge.
  > Banc : ablauf-browser-1218 6/6 en UTC et en Europe/Berlin sur cet arbre.
- 19.12. 06:52 · `5eb3e94d5df` · en ligne · PLANSPIEL · essai 4fc617b767 : la clé du journal E3 admise par la Diagnose + H6 recalé sur appDaten 155 lignes
  > Deux rouges de la zone Planspiel sur l'essai 4fc617b767 (B), relevés par COORD 05:45Z :
  > - diagnose/praefixliste-faellt-nicht-hinter-dem-code-zurueck 7/8 : planspiel1215/host/seitHost.jsx (FIL #284)
  >   écrit « ps1215:seit-blick:<profil> » (localStorage de CET appareil : « zuletzt gesehen » du fil, une heure et
  >   les ids du Verlauf déjà vus, ni nom ni texte, jamais envoyée, CV:958). Le préfixe est ajouté à ERLAUBTE_PREFIXE
  >   (diagnose/sammler.js) ; le contrôle reste tel quel — la clé s'ajoute à la liste, jamais l'inverse.
  > - planspiel1215/liste/__tests__/liste-h6-appdaten ④ : appDaten.jsx compte 155 lignes depuis FIL #284 (148 + 7 du
  >   journal E3) ; le compte est recalé à 155 (+ la fin de fichier) ; la garde « exactement 2 lignes portent la Liste »
  >   et « PlanspielTor.jsx sans trace de la Liste » restent.
  > Aucun autre fichier touché ; aucune clé, aucune migration.
- 19.12. 07:06 · `23005f44ffc` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · banc sur la carte de prod + « 0 erfunden/Kopie »
  > La scène browser/planspiel.jsx prend ?prod=1 : les clés Planspiel/Leitstand AN dans la carte de prod relevée par COORD
  > le 19.12. 00:50Z (concept:planspiel_1215, planspiel:autopilot_netz_1217, planspiel:soll_gesten_1217,
  > zwilling:q6_konzept_1213). fakezahlen-1219-browser l'ouvre avec prod=1 dans ses trois parties et vérifie en plus, clé
  > AN, qu'aucune étiquette de la ville ni la fiche ouverte ne montre « erfunden » ou « Kopie ». Sans le paramètre, la
  > scène est inchangée (les autres bancs ne le passent pas).
  > Avec la carte de prod, pour la Leitung (chefin, master), l'app ouvre ses canaux realtime, qui ne trouvent aucun serveur
  > dans la scène (Supabase = 127.0.0.1:9, port refusé par Chromium) : le WebSocket refusé et le constat de l'app « Kanal
  > abgewiesen (CHANNEL_ERROR) … transport failure ». Le banc écarte ces deux seules lignes de console (expressions exactes) ;
  > toute autre erreur de page ou de console reste comptée.
- 19.12. 07:06 · `8f2c5cd5de3` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 (AUS) sur la prod 0cfa530676 : aucun « n offen » du monde factice dans la ville
  > Relevé PLANSPIEL 19.12. 05:42Z (app réelle, boot-bank R33, carte prod 00:50Z) : un clic sur « Die nächsten Tage » (bed.gleis)
  > traçait « 2 offen · 1 offen · 1 offen · 3 offen · 2 offen · 7 offen » — les nombres de docs/planspiel-1215/daten.json
  > (monde factice, PlanspielAdapter.bedingungen()), pas ceux de l'app. Décision COORD 05:36Z : clé neuve, livrée AUS, autonome.
  > - host/leser.js alleLesen : la clé lue dans la carte déjà lue par le Planspiel (q.karte) ; AN seulement : PL_APP.lesen.ohneFakezahlen ;
  > - la ville (docs/planspiel-1215/plan ; host/planspiel.gen.js régénéré par app-bauen.mjs) : p1b-app.js PL.ohneFakezahlen() et
  >   PL.bedOffen(b) — AUS : b.offen d'hier ; AN : le compte LU par le miroir A5 (PL.appBruecke, s'il existe), sinon null ;
  >   p6-seite.js bezuegeVon (:67 profil, :83 Mitarbeiter, :88 Bedingung, :89 bed.gleis, :95 org.voraus, « Heute offen » :188/:191),
  >   p4-blatt.js (:73 fiche d'une Bedingung, :99 « zuerst » d'un profil, :152 fiche Mitarbeiter), p5-spiel.js (:206/:212
  >   « Der Weg der Stunde », :219/:227 « Der Mitarbeiter », :235) : sans compte lu, aucun nombre — « liefert », « misst »,
  >   « nicht gemessen », « Was heute offen ist: nicht gemessen. » ;
  > - fiche docs/schalter/fix-planspiel-keine-fakezahlen-1219.md ; fichenIndex.json et schalterManifest.json régénérés ;
  > - banc fakezahlen-1219-browser (scène de l'hôte ?fakezahlen=0|1 : la carte lue porte la clé) : ① AUS = « 7 offen » d'hier ;
  >   ② AN, 5 profils × 390/1280, bed.gleis / org.voraus / Mitarbeiter / bed.kraftstoff : 0 étiquette « n offen », fiche sans
  >   « n offen », fiche Mitarbeiter « nicht gemessen » ; ③ histoires : AN « nicht gemessen », AUS « Kraftstoff (7) ».
  > Pas touchés : PlanspielTor.jsx, appDaten.jsx. Clé AUS : alleLesen rend le même objet, PL.bedOffen(b) = b.offen (toujours un
  > nombre dans daten.json) : la ville d'hier à l'octet.
- 19.12. 07:36 · `6e190c571a2` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 À LA SOURCE (AUS) sur la prod 4827b151a4 : aucun nombre de l'Übungswelt dans la ville
  > Décision COORD 05:59Z (le Chef : « rien d'inventé »), croisement QUELLEN 05:52Z : la Kette factice sortait aussi par
  > p2-motor (kette, ketteJetzt, PL.kette sur WELT de daten.json, en mode app aussi), les fiches, les histoires et les couches.
  > Clé AN, en mode app (PL_APP.lesen.ohneFakezahlen, posé par host/leser.js) :
  > - adapter.js : welt, goldwert, gewicht, zaehler → null ; kette/glied = les 7 gares (nr, key, label, profil, modul) sans
  >   aucun nombre (stunden, wirksam, verlust, luecke, engpass, stand, quelle null ; projekte []) ; bedingungen sans offen/stunden ;
  > - p2-motor : kette()/ketteJetzt() = la chaîne lue par l'app (PL.appKette) ou « nicht gelesen » ; gewichte/schleife null ;
  > - goulot non lu → « nicht gelesen », aucune gare mise en avant : p3-karte (Störung → gare, « fehlt noch »), p4-blatt
  >   (Regelkreis, état d'un Bahnhof), p5-spiel (histoires kreis, stunde, tour ; « In der Übungswelt wartet… »), p6-seite (Lage,
  >   org.vorschlag/haende) — lignes complétées seulement (p3-karte : 2 lignes, aucune ajoutée).
  > Clé AUS : l'adaptateur rend les fichiers tels quels, chaque branche retombe sur l'expression d'avant : la ville d'hier.
  > Bancs :
  > - host/__tests__/fakezahlen-1219-alles-browser.test.js : scène + clés Planspiel/Leitstand de la carte de prod, 5 profils ×
  >   1280/390, l'écran, CHAQUE fiche (PL.ids), chaque question, chaque histoire telle que le lecteur l'affiche (celles proposées
  >   + stunde, kreis, tour, profil:<p>), le canvas (fillText intercepté), contre verboten-1215 (sans « aufgehoben ») + les nombres
  >   de daten.json (« n Std. », heures décimales nues, « n offen », « n <Einheit> », « Label (n) »), le monde, l'or Z-MON-04,
  >   les compteurs ; clé AUS : le banc voit les nombres.
  > - scripts/planspiel-1219/echt-fakezahlen.mjs : la même lecture dans l'APP RÉELLE (build, boot-bank R33, carte
  >   read_from + PROD-CLES-0602.tsv), AUS puis AN.
  > Fiche docs/schalter/fix-planspiel-keine-fakezahlen-1219.md mise à jour ; planspiel.gen.js par app-bauen.
- 19.12. 07:57 · `9a2a2c85521` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · goulot lu, lücke non lue : « nicht gelesen », jamais « null Std. »
  > Vu dans l'APP RÉELLE (scripts/planspiel-1219/echt-fakezahlen.mjs, boot-bank R33 + carte PROD-CLES-0602, chefin 1280,
  > clé AN) : le Leitstand de la banque lit le goulot, pas la lücke ; l'histoire « Der Weg der Stunde » (étape 3) écrivait
  > « … warten die meisten Stunden: null Std. ». La scène ne le voyait pas (goulot non lu). p5-spiel.js:210 : lücke null →
  > « nicht gelesen » (ligne complétée ; clé AUS : lücke de daten.json, le texte d'hier).
  > echt-fakezahlen.mjs : --nur-an (sessions clé AN seulement) et le détail de chaque motif trouvé, au fil des sessions.
- 19.12. 08:30 · `3adafd48514` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · fenêtre de chargement : la clé lue AVANT les lectures (option 2, COORD 07:25Z)
  > Relevé PLANSPIEL 07:27Z (sonde, scène, clé AN, spaet.js +8 s) : PlanspielTor peint la ville (planspielStarten) AVANT
  > appDatenLaden ; la marque PL_APP.lesen.ohneFakezahlen n'arrivait qu'à la fin de TOUTES les lectures. Un clic pendant ce temps
  > montrait encore « 2 offen … 7 offen » (bed.gleis) et « 280,5 · 211,5 » (org.sinne) de daten.json ; une lecture tombée
  > (quellen = null) ne la posait jamais. Règle NE RIEN INVENTER : aucun nombre du monde d'exercice à l'écran, clé AN.
  > - host/schalter.js : FAKEZAHLEN_SCHALTER (une seule déclaration) + ohneFakezahlenAn(an = schalterAn), lue comme toutes les clés ;
  > - host/leser.js : la constante vient de schalter.js (q.karte reste lue comme avant) ;
  > - host/appDaten.jsx : AVANT `await laden`, ohneFakezahlenAn() → PL_APP.ohneFakezahlen = true puis neuMalen() ; AUS : rien
  >   (une marque d'une ouverture précédente est retirée) ; ligne complétée, nombre de lignes inchangé (131) ;
  > - adapter.js OHNE() et p1b-app.js PL.ohneFakezahlen() : PL_APP.ohneFakezahlen OU PL_APP.lesen.ohneFakezahlen ;
  > - planspiel.gen.js régénéré par app-bauen.mjs sous le surveillant de C (node --import paie-garde.wache.mjs,
  >   reprise/c-paie-scripts-1219@7fd73ffd2a) : « 44 lectures, 0 paie » ; 2 lignes changées ;
  > - index : scripts de C (reprise/c-cles-corrections-1219@50dd612fee, hors dépôt, sous le surveillant) --pruefen : à jour ;
  > - scène : la clé aussi dans la carte globale (comme en prod), ?langsam=<ms> (lectures lentes), ?kaputt=1 (lecture en échec) ;
  > - banc fakezahlen-1219-browser : ① ② ③ attendent la fin des lectures (le rouge UTC sous charge de 07:11 : la marque lue
  >   800 ms après PL_BEREIT, avant les lectures) ; ④ spaet.js +3 s et lectures +15 s : la marque dès spaet.js, avant la fin des
  >   lectures, aucun nombre de daten.json aux clics pendant ; clé AUS : la ville d'hier pendant les lectures ; ⑤ lecture en échec :
  >   la clé tient ; fakezahlen-1219-alles-browser attend aussi la fin des lectures ;
  > - fiche : la fenêtre, et ce qui reste (le morceau spaet.js à la 1re ouverture : PlanspielTor épinglé, la ville ne peut pas
  >   lire la carte — module généré sans import ; décision COORD : option 2 seule).
  > Aucun fichier épinglé touché (PlanspielTor.jsx inchangé), aucune migration, aucune paie lue.
- 19.12. 08:32 · `2d7f0da2527` · en ligne · FUSION hotfix-planspiel-1219 · banc ROUGES laufend-null ① : la vue de référence est celle de PLANSPIEL-2 (39289e771c)
  > Sur la prod e4371fd176 : 3adafd4851 (keine_fakezahlen, fenêtre de chargement) → 4ce58c5a4b (ROUGES) → 39289e771c (PLANSPIEL-2).
  > InnenAnsicht.jsx : PLANSPIEL-2 y ajoute 6 lignes (standZusatz, nichtGelesenAnzeige, WERT_TEXT) ; ① comparait à la prod 0cfa530676
  > (474 attendues, 480 reçues). Accord COORD 07:25Z : ① compare à 39289e771c — même nombre de lignes, une seule ligne complétée
  > (laufendZeilen) + son import, l'expression d'hier gardée dedans : la règle de ROUGES reste entière. 6/6 UTC.
  > Conflits de la fusion : InnenAnsicht.jsx l.25 (la ligne complétée de ROUGES ET l'import de PLANSPIEL-2), index régénérés par
  > les scripts de C (50dd612fee, hors dépôt, sous le surveillant de paie) ; planspiel.gen.js régénéré sous le surveillant
  > (« 44 lectures, 0 paie ») : identique à l'octet au fusionné.
- 19.12. 08:41 · `7fffb9b75fd` · en ligne · FUSION hotfix-planspiel-1219 · retrait des relevés de 39289e771c (COORD 07:34Z / 07:36Z) : 10 JSON + 256 jpg, aucun lu par un banc
  > Décision COORD : pas de relevés (~318 000 lignes de JSON, captures) dans le hotfix de prod ; liste exacte de PLANSPIEL-2.
  > Retirés (venus de 39289e771c, absents de la prod e4371fd176) :
  > - docs/plan-1217/innen-abdeckung/{chefin,einsatzleiter,mitarbeiter,trous}.json ;
  > - docs/plan-1217/maquette-sichtbar/*.json (3) ;
  > - docs/planspiel-1215/jumeau-1218/mesure-e9/e9-messung.json ;
  > - docs/plan-1217/pose-m/visuel-390/befunde.json, docs/plan-1217/pose-m/visuel-390-nach/befunde.json ;
  > - docs/plan-1217/pose-m/visuel-390/captures/*.jpg (128), docs/plan-1217/pose-m/visuel-390-nach/captures/*.jpg (128).
  > Gardés : les .md de synthèse ; scripts/planspiel-1219/szene/ist-prod-1219-0050.json (lu par les bancs).
  > Vérifié (git grep) : aucun banc ni code de l'app ne lit ces fichiers — seuls les scripts qui les ÉCRIVENT les nomment
  > (e9-messung.mjs, innen-abdeckung.mjs, visuel-390.mjs) ; visuel-1219-browser relit son propre befunde.json dans un dossier
  > temporaire. Aucun fichier de code touché.
- 19.12. 10:06 · `caf3622a3f2` · en ligne · HOTFIX PLANSPIEL fix:planspiel_keine_fakezahlen_1219 · 2e hotfix : la marque AVANT planspielStarten (PlanspielTor, accord COORD 07:34Z)
  > Reste de la fenêtre de chargement après 3adafd4851 : le morceau spaet.js (1re ouverture de l'onglet), pendant lequel la ville,
  > déjà peinte, ne savait pas encore la clé (elle ne peut pas lire la carte : module généré, aucun import). PlanspielTor.jsx pose
  > la même marque (ohneFakezahlenAn(), host/schalter.js) sur l'objet app AVANT planspielStarten. Plus aucune fenêtre.
  > - PlanspielTor.jsx : 2 lignes existantes complétées, 0 ajoutée (191 lignes) — l'import sur la ligne de l'import du pouls,
  >   la marque sur la ligne `const app = …` (AN : app.ohneFakezahlen = true ; AUS : rien, une marque d'avant retirée).
  >   Diff exact par rapport à 18162ffef6 : 3 lignes complétées (les 2 de JUMEAU LIVE + `const app = …`) ;
  > - puls-1218 : exactement ces 3 lignes, nommées ; stadt-1217 : toujours rien que des lignes complétées, et exactement 2 lignes
  >   nomment ohneFakezahlenAn (l'import, la marque) ;
  > - banc fakezahlen-1219-browser ④b : spaet.js +15 s — clé AN, la marque dès PL_BEREIT, aucun nombre de daten.json aux clics
  >   pendant le chargement de spaet.js ; clé AUS, rien n'est posé, la ville d'hier ;
  > - fiche : la fenêtre est fermée.
  > planspiel.gen.js inchangé (la ville lisait déjà PL_APP.ohneFakezahlen). Aucune migration, aucune paie lue.

## 2. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 19.12. 10:48 · WIP ARRÊT 1219 : ligne PLANSPIEL (tor2 4f30bcb1cd, relais 0bc5be1488)

## 3. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/ARRET-1219.md` (10 Ko)

