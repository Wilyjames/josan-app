# RAPPORT M1.ba-14 — T49 « retirer un message envoyé » (12.11.2026)

Branche `m1/t49-1112`, tirée de la prod @ed6b4c7ad0. Concept `coord/bus-1111:travail/concepts/T49.md` (décision d'A §5). Interrupteur `read_from["komm:zuruecknehmen"] = "an"` (AUS), fiche `docs/schalter/komm-zuruecknehmen.md`. Migration NEUVE `20261112418500_komm_zuruecknehmen_nur_autor.sql` (numéro de M1, relecture demandée à A.mig : 20261112T083353Z-M1_ba-14-A_mig-ngre). Rien dans App.jsx, styles.js, roles.js, src/lib.

| à livrer | fait |
|---|---|
| l'auteur retire son message | `kanalRepository.zuruecknehmen` — vonId, fenêtre de la maison (chat `BEARBEITEN_FENSTER_MIN` = 30 min), motif exigé comme au chat (`zuruecknehmenEntscheid`), idempotente |
| reste au Verlauf, marqué (pas de DELETE) | marque `zurueckgenommen` {am, von, grund} sur le message ; Verlauf `sakra_nachricht_zurueckgenommen` (début du texte, motif) |
| les autres voient « Nachricht zurückgenommen » | `ln/kanal.js#nachrichtAnzeige` dans `kanalNachrichten` : tous les écrans du canal (SakraKanal, Team MA, Baustellen-Postfach) ; EIN comme AUS |
| contrôle serveur : seul l'auteur | `trg_17_sakrakanal_zurueck_nur_autor` (EIN) : la marque ne change que par l'auteur (source_key ou drole:<rôle>), sinon 42501 |
| AUS = pas de bouton | ↩ rendu seulement si `zuruecknehmenAn()` ; la porte refuse AUS |
| senden → « Symmetrisches Tor » | `@rueckweg zuruecknehmen` ; gate-sweep (lecture seule) : `senden` RÜCKWEG gruen « Symmetrisches Tor: zuruecknehmen », `zuruecknehmen` sans rouge ; total rouges 61 → 60 |

## Bancs

- `src/__tests__/t49-1112/t49-zuruecknehmen.test.jsx` (vitest/jsdom) : 9/9 verts — rouge sur la prod (exports absents).
- `src/__tests__/t49-1112/t49-zuruecknehmen-nur-autor-pglite.test.js` (PGlite) : 6/6 verts ; `T49_OHNE=1` (sans la migration) : ② et ③bis ROUGES.
- Rejeu sous le lanceur-piège de M2 (garde @6dfaaf9adb, vitest, env -u VITE_SUPABASE_*) de 452 fichiers qui lisent le module ln, le canal, ou le registre LAUF 4 (2 fichiers qui nomment chromium exclus : lauf4/chromium-resoudre, lauf4/heritage) : **tentatives sortantes : 0**.
  - préexistants (rouges aussi sur la prod, même jeu) : lauf4/sceaux-morts-aucun-de-plus ② (le sceau que T49 doit sortir : à rejouer par la fenêtre sceaux de M2), lauf4/gs0-d1 ② (sans lien).
  - dû à T49 et corrigé : bugs947/l09/kanal-senden-rejeu (lisait le premier bloc d'erreur de SakraKanal) → vert.
  - dus à T49, NON corrigeables par moi : lauf4/kontrollen ①, lauf4/leser-anker-poser ⑬, lauf4/liens ④⑦⑧⑩ — artefacts de la chaîne en retard sur le code (+1 porte, senden reclassé). Leurs fichiers sont au drehbuch (jours), à A.q-liens (LIENS-LAUF-4.json) et à la chaîne (src/diagnose/gate-sweep.json) : je ne les écris pas. À refabriquer par la chaîne au train, comme au 33a.

## Limites

- Les profils bureau écrivent comme `drole:<rôle>` : deux comptes du même rôle sont le même auteur (client et serveur).
- Dans le monde du banc, un compte Mitarbeiter n'écrit pas du tout `state:sakrakanal` (`app_state_ma_eigene_garde`, déjà avant T49) : le cas MA du déclencheur est prouvé garde MA hors service.

## POINT D'ARRÊT

Code, migration, fiche et bancs livrés ; attente : relecture A.mig, puis chaîne au train et rejeu du sceau par M2.

## Renumérotation (12.11.2026, décision d'A 09:07Z)

Le numéro 20261112418470 était inscrit deux fois ; il revient à T48. La migration de T49 devient **20261112418500_komm_zuruecknehmen_nur_autor.sql** (git mv, contenu identique). Les citations sont mises à jour dans la fiche, le banc et le commentaire de kanalRepository ; `git grep 418470` ne trouve plus rien. Bancs t49-1112 : 2/2 fichiers, 15/15 verts.
