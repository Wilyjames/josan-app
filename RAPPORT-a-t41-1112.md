# RAPPORT a/t41-1112 — T41 « LN signé : signataire identifié par son compte »

Base : prod 33a @bcf6e6d236. Interrupteur `read_from["ln:signatur_konto"] = "an"`, STANDARD AUS.

## Fait
- `src/lib/dokument/signaturKonto.js` (neuf) : `gastgeberGleich` (hôte du mode client par `konto`, sinon `maId` ; nom seulement si aucun id des deux côtés), `kontoStempel` (`konto` sur la signature), `mitKonto` (person.konto depuis la session supabase).
- `unterschrift.js` : l.41 (import, même ligne), **l.305** (`gastgeberGleich` au lieu de `gleicherName`), l.605 (`...kontoStempel(person)`). Aucune ligne insérée (657 lignes avant/après).
- `objekt.js` : la ligne `zone/name/maId` de `unterschriftEintrag` garde `konto` s'il existe (absent = aucune clé).
- `ablage.js` : l.92 (import, même ligne), l.2197 `person: await mitKonto(person)`.
- Le nom reste affiché (champ `name` inchangé ; le refus nomme toujours l'hôte).

## Migration
`20261112402150_t41_ln_signatur_konto.sql` — trigger `trg_41b_ln_signatur_konto` BEFORE INSERT/UPDATE OF value sur app_state (state:dokumente, demo:), AN seulement, appelant connecté seulement : toute signature AJOUTÉE (fiche, zone neuve) doit porter `konto` = auth.uid() et un `maId` vide ou = profiles.mitarbeiter_id de l'appelant ; sinon 42501, rien n'est écrit. Fin de migration : `dokumente_probe_wachen_angleichen()` (jumeau probe_* sur dokumente_wache_probe, parité LOT B). Aucun droit changé, aucun DELETE, rejouable. À relire par A.mig ; A pose (staging puis prod).

## Bancs (env -u VITE_SUPABASE_*)
- `src/lib/dokument/__tests__/t41-signatur-konto.test.js` 7/7 vert ; sans correctif : 3 rouges (homonyme l.305, sans id, konto).
- `src/__tests__/t41/ln-signatur-konto-pglite.test.js` 4/4 vert ; sans la migration : 1 rouge (homonyme accepté par le serveur).
- AUS identique : banc ③ (client et serveur).
- Voisins (vitest seul, env -u VITE_SUPABASE_*, liste explicite sans *-browser ni parcours-*) : 277 fichiers (lecteurs de unterschrift/objekt/kundenmodus/ablage, dokument_setzen, state:dokumente) → 274 verts, 3 rouges : lotb-wachen-probe + lotb-nachzug (parité de la Probe : corrigé par la migration, verts rejoués), lotb-kopf-je-fiche ③ (temps sous charge, vert rejoué seul). + 41 bancs de déclencheurs (pg_trigger/probe) : 40 verts, 1 rouge = registre `c-eventlog-stand-ohne-transition-pglite` ⑤ (77 → 78, trg_41b_ln_signatur_konto) : acte de registre, pas mon fichier → FAUTE à A.chef-lib.
- v2 : src/lib/echtzeitKarte.js refabriqué par `node scripts/echtzeit-karte.mjs` (seule ligne : "ln:signatur_konto": [["dokumente"]]) ; --check « aktuell » ; 5 bancs lecteurs 20/20 verts.
- Navigateur : aucun lancé aujourd'hui.

## Limites (écrites, non traitées)
- Zones LIGNE/FONCTION/KUNDE (`darfZoneUnterschreiben`, l.382/392/403) jugent encore par nom côté client : la zone ne porte que le nom de la ligne. Le serveur refuse désormais une signature sous la fiche d'un autre (`maId`), mais un homonyme signant sous SA propre fiche une ligne au même nom passe. Suite possible : `maId` dans `recht` de `zeilenZonen` (l.111) si les lignes le portent.
- Allumer AN suppose le client T41 déployé partout (un client d'avant n'écrit pas `konto` → refusé).

## POINT D'ARRÊT
fini — RENDU envoyé à A.chef-lib ; attend la relecture A.mig et l'acte de registre 77 → 78.
