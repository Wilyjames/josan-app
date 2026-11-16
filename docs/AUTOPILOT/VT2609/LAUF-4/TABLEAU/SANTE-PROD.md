# LAUF 4 · lot sante-prod (B.hotfix) — défauts de santé prod du T0 (A.sante, 06.11.2026)

Demande : bus `20261106T220118Z-A_sante-B-61ns` ; rapport `origin/coord/sante-prod:SANTE-PROD.md` (cafbd90d7) ;
correction du point (b) : `20261106T222215Z-A_sante-B-8vye` §2.
Branche : `coord/sante-prod-b` (`coord/sante-prod` est la branche du rapport de A.sante, non ancêtre de la
base : la reprendre aurait demandé une force). Base : t23 598374f7a, puis la prod dcccbfb32 fusionnée.

**06.11 · S2 — les erreurs client remontent au serveur** · `diagnose/errorLog.js` : chaque `pushFehler` part
aussi à `logEreignis` (domaene `system`, aktion `client_fehler`, details `{kategorie, quelle, message}`),
nettoyé (uuid, e-mail, nombres de 4 chiffres et plus, paramètres d'URL), 300 caractères au plus, JAMAIS la
stack ; 10 envois par session ; une empreinte au plus une fois par 10 min ; rien en DEMO ; import paresseux,
envoi tombé silencieux. Banc `sante-prod/s2-client-fehler-an-server` : rouge 5/7, puis vert 7/7 ; 11/11 mutants tués.

**06.11 · S1 (a) — banc de l'horloge des veilles sur t23** · `sante-prod/s1-waechter-uhr-ticken-t23-pglite` :
toutes les migrations, vraies tâches, interrupteur levé DANS LE BANC seulement.
- (a) aucune cloche des familles navigateur : vert.
- (b) selon A.sante (erinnerungen vide en prod) : J-7, au plus une erinnerungen par (document, destinataire), aucune au 2e passage : vert. (b2) en complément : escalade d'une étape.
- (c) idempotent : vert.
- (d) ROUGE : le bureau recevait deux « Dokument läuft ab » pour la même pièce (la cloche du navigateur `dok-ablauf:*` + une copie du serveur), dans les deux ordres.
- (e) une tâche qui jette : vert.
Correctif : `20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql` (NON POSÉE). La cloche du bureau
part sous la clé du navigateur, vers `dispo:verwaltung`, seulement si elle manque. Elle part du texte de
droits-fuites 120510 ① (repère Ma-2, texte EL neutre, texte et référence du bureau). Rouge 2/7, puis vert 8/8 ;
mutants 8 (migration) + 3 (horloge) tués. Rien n'est allumé : l'allumage revient à A (staging, puis prod).
droits-fuites : objet touché = `dokumente_ablauf_pruefen` (à partir de 120510) ; bancs-gardes sur t23 +
ce17d6730 + d772bf88e : 19 fichiers, 272/272.
