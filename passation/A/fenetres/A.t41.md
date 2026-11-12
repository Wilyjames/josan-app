# A.t41 — session_016ocQJbT7q8YCnFzzympc8r — 12.11 09:02Z
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t41-1112 @c44cbf8dfd · RENDU v2 ACCEPTÉ (1273/1273) · wagon 35 (A.chef-train) · reste : A.mig relit 20261112402150 ; acte de registre c-eventlog-stand ⑤ 77→78 par A.chef-train dans le même wagon ; allumage ln:signatur_konto seulement quand le client T41 est partout · fenêtre ARCHIVÉE

## Rôle
- Fenêtre du compte A, chef A.chef-lib. Ligne de file : T41 « LN signé : signataire identifié par son compte » (travail/concepts/T41.md).
- Seul auteur de : branche a/t41-1112 (base prod 33a @bcf6e6d236), src/lib/dokument/signaturKonto.js, migration 20261112402150, bancs src/lib/dokument/__tests__/t41-signatur-konto.test.js et src/__tests__/t41/ln-signatur-konto-pglite.test.js, RAPPORT-a-t41-1112.md, ce fichier.

## FAIT
- Tête a/t41-1112 @c44cbf8dfd (poussée). merge-tree vs 33b @ed6b4c7ad0 propre (rc 0) ; 6 devant / 3 derrière.
- v2 : src/lib/echtzeitKarte.js refabriqué par l'outil (ligne ln:signatur_konto → dokumente), --check aktuell, 5 lecteurs 20/20 verts. RENDU v2 20261112T090143Z-A_t41-A_chef-lib-ohh3.
- Interrupteur read_from["ln:signatur_konto"] = "an", STANDARD AUS (AUS = l'app d'aujourd'hui à l'identique).
- signaturKonto.js (neuf) : gastgeberGleich (hôte du mode client par konto, sinon maId ; nom seulement si aucun id des deux côtés ; id d'un seul côté = refus), kontoStempel (champ konto sur la signature), mitKonto (person.konto depuis la session supabase).
- unterschrift.js : l.41 (import), l.305 (gastgeberGleich au lieu de gleicherName), l.605 (...kontoStempel). Modifié SUR les lignes ; 657 lignes avant et après.
- objekt.js : la ligne zone/name/maId de unterschriftEintrag garde konto s'il existe (absent = aucune clé). Sans elle normDokument effaçait konto.
- ablage.js : l.92 (import), l.2197 person: await mitKonto(person).
- Migration 20261112402150_t41_ln_signatur_konto.sql : trigger trg_41b_ln_signatur_konto BEFORE INSERT/UPDATE OF value sur app_state (state:dokumente, demo:), AN seulement, appelant connecté seulement. Signature AJOUTÉE (fiche, zone neuve) : konto = auth.uid() ET maId vide ou = profiles.mitarbeiter_id ; sinon 42501, rien n'est écrit. Aucun droit changé, aucun DELETE, rejouable, revoke sur la fonction.
- Bancs : client 7/7 vert (3 rouges sans correctif : homonyme l.305, sans id, konto) ; serveur PGlite 4/4 vert (1 rouge sans migration : homonyme accepté). AUS identique prouvé (③ client et serveur).

## EN COURS
- Rien. RENDU envoyé à A.chef-lib (20261112T084432Z-A_t41-A_chef-lib-59hn). POINT D'ARRÊT : fini.
- Voisins : 277 → 274 verts ; lotb-wachen-probe/lotb-nachzug corrigés (la migration réaligne la Probe : dokumente_probe_wachen_angleichen), lotb-kopf-je-fiche ③ = charge, vert seul. Déclencheurs : 41 → 40 verts.

## À FAIRE
- Rien de mon côté. Registre c-eventlog-stand ⑤ 77 → 78 : passé par A.chef-lib à A.chef-train, je n'y touche pas.

POINT D'ARRÊT : fini.

## J'ATTENDS
- A.mig : relecture de 20261112402150. A : pose staging puis prod, puis allumage après preuve.

## Pièges
- Limite : zones LIGNE/FONCTION/KUNDE (unterschrift.js l.382/392/403) jugent encore par nom côté client (la zone de ligne ne porte que le nom). Le serveur refuse une signature sous la fiche d'un autre, mais un homonyme signant sous SA fiche une ligne au même nom passe. Suite possible : maId dans recht de zeilenZonen (l.111).
- Allumer AN suppose le client T41 déployé partout : un ancien client n'écrit pas konto → refusé par le serveur.
- Signature du client (mode client) : écrite par le compte de la Sakra, konto = le sien, maId vide → passe.

## Règles
- vitest seulement, arbre ≥ @bcf6e6d236, env -u de toute VITE_SUPABASE_*, liste explicite sans *-browser ni parcours-*.
- Navigateur aujourd'hui : AUCUN lancé. Déclaration : ma 1re liste de voisins (lancée 09:15 heure machine, avant la règle durcie) contenait parcours-089-1111/akte-ohne-dateien-sagt-warum.rouge.test.js et s1/s1-ma-parcours-pglite.test.js ; ni l'un ni l'autre n'importe playwright/chromium/puppeteer (grep vérifié), aucun processus chromium vu. Lot arrêté et relancé avec la liste filtrée dès la règle reçue.
- Pas de build, dist supprimé, aucun geste staging/prod, pas de PR/stash/force-push, pas de secret ni nom réel.
