# DOK · coordination reprise de Z1 (14.12.2026)

Ordre de la propriétaire (dans la fenêtre DOK) : « Prends la passation et continue le travail et les fenêtres de l'autre compte ici », puis « c'est urgent ».
DOK = coordination. Rendus : send_message vers session_01XpNVG498HdkQGJ7YzCpC6T.

## Fenêtres relancées chez DOK (~06:43Z), chacune depuis la tête de sa branche à la passation
| Fenêtre | Session | Branche @ tête de reprise |
|---|---|---|
| AUTO | session_01XpNVG6N7gTjX9DwkEjuJfy | z1/autopilot-1214 @ cebf5628b4 |
| AUTO-PLAN | session_01XpNVG5rKo7SP255eUUYvHQ | z1/auto-plan-1214 @ d4e0de96bd (aucun état au bus : à écrire en premier) |
| AUTO-TERRAIN | session_01XpNVG64HdX1ynoRA9PMvkk | z1/auto-terrain-1214 @ 8d6281d354 |
| AUTO-LN | session_01XpNVG2b7fNapVkKmX7cuig | z1/auto-ln-1214 @ fde63d4f90 |
| AUTO-GELD | session_01XpNVG2bwmb2abUcWQNGTJS | z1/auto-geld-1214 @ dd64153cd9 |
| AUTO-RES | session_01XpNVG735ybD5uUtNGkXUVL | z1/auto-res-1214 @ 68b24a13d3 |
| AUTO-VERW | session_01XpNVG6QXo56T73KDnj66Wg | z1/auto-verw-1214 @ 3b7a018cd6 |
| AUTO-KOMM | session_01XpNVG34MkjMrwnmvgogCr7 | z1/auto-komm-1214 @ 4e34b2f7ee |
| HF-TEXTE | session_01XpNVG5YevADYHzyWfd2Ytu | z1/hf-texte-1214 @ 2a454d88e5 (corrigé par message) |
| FUSION | session_01XpNVG4UYL6U8YoKBtnvyRj | z1/zwilling-fusion-1213 @ a9210cc06a → verse DOK 0b8693e6a6 (sans le hunk ProjekteBereich du patch) |

Archivées chez Z1 (rien à relancer) : PORTE ×4, t1, t6, C. Les sessions de Z1 restent sur son compte.

## Décisions ouvertes (non tranchées, attendent la propriétaire)
AUTO (a) kunde niveau 2, (b) geld > 1 sous la clé, (c) netz:motor_1201 AN + pg_cron, (d) cas mort 14 j ;
GELD (1) Freigabe Lexoffice automatique (choix humain de la propriétaire 20261201005100) ; KOMM A3 (tâche acceptée sans réponse 24 h) ;
RES tickers serveur sous clé ; VERW garde-fou zwilling_ereignis_profile.

## PROD
Rien posé ni allumé par DOK. Groupe 3 TERMINÉ par Z1 à 06:50:47Z (cmp IDENTIQUE f967c8e8…, carte 1580, 0 cloche à +5 min) : les 13 clés oubliées sont toutes an ; confirmé par Z1 (bus 4bda0fbd55), aucune vérification DOK requise. Plus aucun allumage en cours nulle part.
En attente de la propriétaire : poses de hotfix-anzeige 8d41935037, josan-katalog 0ab7d1d462, Dokumentation (après FUSION) ; contrôle du 20.12 (contenu inconnu chez DOK).

## Décisions de la propriétaire (dans la fenêtre DOK)
- ~07:15Z · KOMM A3 (Weitergabe sans réponse) : « Le délai c'est 3 jours avec plusieurs cloches. » → acceptation automatique à 72 Std. ; rappels au destinataire à +24 / +48 Std. et préavis « in 24 Std. » ; cloche au destinataire et à l'expéditeur à l'acceptation ; réponse = chaîne arrêtée ; plafonds gardés. Transmis à AUTO-KOMM.
- ~07:10Z · Poses en prod : « Oui fais les poses en prod avec le contrôle de paie. » → travail/DOK/POSE-1214.md.
- ~07:20Z · « Avec avertissement » (réponse aux 3 décisions restantes, lue par DOK comme un OUI conditionnel) :
  GELD 1 Freigabe Lexoffice automatique après 24 Std. AVEC avertissement préalable au profil (Einspruch possible) → AUTO-GELD ;
  AUTO (a) kunde (et unumkehrbar) automatique avec Einspruch 24 Std. ET avertissement préalable → AUTO ;
  AUTO (c) netz:motor_1201 AN + pg_cron : oui sur le principe, posé par DOK avec le lot AUTO. Restent ouverts : AUTO (b) geld > 1, (d) 14 j ; RES tickers ; VERW garde.
- ~07:25Z · CORRECTIONS de la propriétaire :
  · Lexoffice : « droit d'opposition 3 jours » → Freigabe automatique seulement après 72 Std. sans Einspruch, avertissement dès l'entrée dans le délai, préavis 24 Std. avant → AUTO-GELD.
  · « Tout ce qui est Projekte ne doit pas laufen automatiquement » → module Projekte (Projekte, Nachträge, LV/Tracker/Alarm, Abrufe, Baustellen-Register, Projekt-Dokumentation, LN-Versand de l'onglet Projekte) = HUMAIN partout ; au plus proposition/cloche à un profil. Transmis à AUTO (exclusion par domaine dans 120100/120200), AUTO-LN (lot 2 repassé en « mensch »), et vérification demandée à PLAN, TERRAIN, RES, VERW, KOMM. Question en suspens : LN anfordern / Erneut erinnern (module LN) restent s'ils ne touchent aucun objet Projekte.

## ~07:35Z · ORDRE DE LA PROPRIÉTAIRE — phase suivante : LA CONSOLE
« Continue d'abord et finis ce qui est en train d'être fait. Ensuite, tu fais la console avec tous les niveaux. Le but, c'était que tous les
uploads et tout soit interconnecté. Je veux voir le jumeau numérique actif dans son plein potentiel dans l'application. »
1. D'abord : finir les lots en cours (AUTO-*, HF-TEXTE), FUSION, pose prod (POSE-1214.md).
2. Ensuite : UNE console d'autonomie (Digitaler Zwilling) — niveau 1 Vorschlag / 2 Warnung + Einspruchsfrist réglable / 3 automatisch,
   par domaine ET par classe ; la propriétaire règle dans l'app, sans programmation. Serveur : paie figée à 1. Départs : Projekte 1,
   Lexoffice 2 (3 Tage), Weitergabe 2 (3 Tage), reste 3. Le verrou serveur netz_motor_stufen_schutz (classé ⇒ ≤ 1) devient « ≤ niveau
   de la console pour cette classe ». Tous les automatismes des domaines lisent leur niveau et leur délai dans cette console.
3. Interconnexion : chaque upload / document / fait de chaque module alimente le jumeau (file unique de faits, Verlauf, Abläufe).
- ~07:40Z · DÉCISION DE LA PROPRIÉTAIRE : OPTION B — la condition « gemessener Verlauf » (§14 : 10 / 30 exécutions en 28 j) est levée : niveau 4 tout de suite
  pour les actions du catalogue, SAUF paie (lohn 1, ancres paie 2) et Projekte (reste 2 = proposer). Lignes de la propriétaire (eig) intouchées.
  Réalisé par AUTO 20261214120200 (zwilling_autopilot_frei, sous zwilling:autopilot_1214), corrigé pour exclure Projekte. Constat DOK en prod (lecture
  seule, 07:35Z) : zwilling_autonomie vide, zwilling_autonomie_messung vide (0 exécution mesurée), erlaubt = 2 pour les 765 actions.
- ~07:45Z · ORDRE DE LA PROPRIÉTAIRE : « On doit pouvoir choisir 1, 2, 3, 4, 5 dans le panel de contrôle. Tout flexible. Pas 100 ou 150 paramètres. Tout
  interconnecté : on appuie sur un Ja, point. Le plus simple possible ; pas besoin d'être expert. » → AUTO : UN réglage global 1–5 (+ au plus 9 domaines),
  un aperçu chiffré, un bouton « Ja, so einstellen », dans Regler › Selbstständigkeit et EineSeite ; UNE échelle lue par Netz (eine_hand), assistants,
  Josan et autopilot_an(domaine) des autres fenêtres ; paie figée (lohn 1, ancres 2) ; départ global 4, Projekte 2 ; délais d'opposition décidés
  attachés à leurs gestes, pas à la page. Les autres fenêtres AUTO se brancheront sur ce lecteur commun (consigne quand AUTO l'aura livré).
- ~07:45Z · ULTRA (contre-audit 160000) : NON CONFORME — D2 bloquant (délai d'Einspruch contourné par re-Prüfung / changement de montant), D1 faible, R3, R4 → transmis à AUTO-GELD, correction en place avant toute pose.
- ~07:50Z · ORDRE DE LA PROPRIÉTAIRE, capture de l'écran PROD Abläufe · Netz (Wartet auf dich 100, Probleme 29, heute erledigt 0, 30 laufende) : « Tout cet ancien système doit être updaté. » → AUTO (lot 1b écran + 120100 + réglage 1–5) : avec clé AN et niveau 4, ces propositions s'exécutent seules et comptent dans « Heute automatisch erledigt » ; « Wartet » = vrai humain seulement ; captures avant/après ; requête SELECT pour mesurer en prod.

## Décisions de la propriétaire ~08:45Z
- Escalade d'une Meldung non lue vers la GF après 2 h : NON pour l'instant, mais RÉGLABLE (« on doit pouvoir einstellen ») → éteinte par défaut, un seul interrupteur, GF seule (→ AUTO-TERRAIN).
- 3 libellés du menu HF-TEXTE (« Bestätigungen je Person », « Personalkosten », « Medizinische Unterlagen ») : OUI → lot 2 64a6775a23 accepté, prochaine fusion.
- ULTRA : travail profond, pas de lecture seule → mission 3 = construire le branchement des uploads au Zwilling (PROMPT-ULTRA-3-1214.md, 90f82a1f5b).

## Passation Z1 b2b0bbc6ef (Zwilling du Mitarbeiter) — suite DOK ~08:55Z
- (1) Écran téléphone : FAIT par DOK. Code prod dfa3a8d662, 1580 clés de la carte prod (07:40Z), banc PGlite (données inventées), 390×844, Berlin : Heute clair et sombre, profil, Anträge, 5 vues hors ligne. 0 débordement, 0 message technique, 0 <select>, 0 champ date. « Dein Stand » monté (Schicht, Fahrt « dringend », Material, « Als Nächstes »). Les 403/400 de la console = sources absentes du banc (Mitteilungen), pas la prod.
  Précision : avec ma:zwilling_einfach_1213 « an », la bande et le tiroir de raccord_7 ne sont PLUS montés pour le MA (fiche docs/schalter/ma-zwilling-einfach-1213.md) ; c'est « Dein Stand » qu'il voit.
- (2) Lot 1 AUTO-TERRAIN (8d6281d354, 140000) : avant la pose, question des doublons posée (son propre pg_cron + journal = 2e moteur ?) ; il s'active seulement avec la clé maîtresse d'AUTO → pose dans le train qui suit la Dokumentation, avec AUTO.
- (3) Lot 2 : 3f2d7ee98a + d529ef6f6c déjà codés ; restent à confirmer « Ist-Zeit non saisie » (rappel seul) et « Anträge non-paie » ; escalade GF éteinte par défaut + un interrupteur.
