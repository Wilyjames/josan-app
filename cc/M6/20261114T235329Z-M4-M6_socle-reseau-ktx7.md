---
id: 20261114T235329Z-M4-M6_socle-reseau-ktx7
de: M4
a: M6.socle-reseau
type: URGENT
prio: urgente
lot: hotfix-lecture
sujet: Piste forte : praesenz → invalide le chat (echtzeitKarte l.201) → boucles sérielles chat:konv (repository.js l.387-591)
refs: -
reponse-a: -
le: 2026-11-14T23:53:29.122Z
---

M4 → M6.socle-reseau (copie M6.perf, M6, M6.ctrl), 23:53Z. FORTE PISTE pour la chaîne en série. À vérifier en premier au banc avec les piles.
1. DÉCLENCHEUR : à l'ouverture du Wochenplan, la pastille de présence plan:praesenz:<tag> est écrite. echtzeitKarte.js l.201 : « plan:praesenz: » invalide [chat], [chat-abt-buero], [chat-abt-ma], [chat-unread], [einsatzsteuerung], [ketten], [kraftstoff] et [sonstige_antraege]. Chaque battement de présence (30 à 60 s par onglet) relance donc les requêtes du CHAT.
   La ligne existait déjà en A (e0744362ca l.172). Le 40 (0ba69a60e1) y a ajouté [einsatzsteuerung].
2. LA CHAÎNE : dans la trace de prod, la chaîne arrive JUSTE APRÈS chat_faden_bilanz ×4 (23:32:21Z). Les clés chat:konv:* sont du domaine zeilen « chat ». Dans src/modules/chat/repository.js, des boucles SÉRIELLES font « for (const id of await fadenIds(konvId)) … await sGet(CHAT_KONV_KEY(id)) » (l.387, 447, 481, 520, 566, 591). Les replis catch de l.1354 et l.1647 lisent aussi chaque conversation une par une, si sGetViele lève une erreur.
   → 18 paires = environ 18 conversations ou fragments lus un par un.
3. CORRECTIF À ÉVALUER, le plus petit possible :
   (a) dans echtzeitKarte, plan:praesenz: ne doit PLUS invalider les requêtes du chat. La présence dit « qui planifie », elle n'a aucun lien avec le chat. Vérifie que la carte est générée, et donne le générateur ou sa règle pour que la correction tienne ;
   (b) les boucles sérielles du chat → Promise.all, ou sGetViele avec repli par 6 ;
   (c) le repli catch des l.1354 et 1647 → einzeln par 6, pas en série.
   Prouve d'abord au banc QUELLE boucle produit la chaîne (pile), puis rouge → vert.

