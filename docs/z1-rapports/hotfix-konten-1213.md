# Rapport HOTFIX 5 — Comptes Mitarbeiter sans fiche, doubles, fiches sans accès (13.12.2026)

Branche `z1/hotfix-konten-1213` (partie de `z1/zwilling-fusion-1213` @ 095a96c556). Rien n'est posé, aucune clé allumée,
rien n'a été exécuté contre la prod ni le staging. Données de banc inventées (noms fabriqués, domaine `.test`).

## 1. La règle, écrite une fois

- **Rattachement = la règle de l'app** : `eigeneAkte` (src/lib/profil-laden.js) — `mitarbeiter_id` = id/source_key d'une fiche
  vivante, sinon l'e-mail. Client : `appAkte()` (kontenHotfix1213.js) l'appelle telle quelle. Serveur : `konten_hotfix_akte_von()`
  en est la copie (ma_von_source sur une fiche non supprimée, sinon e-mail).
- **Compte de test** : `istTestkonto()` = adresse au domaine `@josan-test.invalid` **et** jamais connecté (`last_sign_in_at`
  vide quand l'administration le reçoit, sinon `confirmed` faux). Seule copie ; ignoré dans tous les nouveaux décomptes.

## 2. Serveur — `supabase/migrations/20261213680000_konten_hotfix_akte_verknuepfen.sql` (additive)

Objets neufs seulement, aucune table (donc aucune RLS à poser), aucune ligne modifiée par la migration, aucun DELETE :
- `konten_hotfix_garde()` : compte **Disposition actif** portant le droit existant `sonder.mitarbeiter_einladen`
  (Administrator, Geschäftsführung, Verwaltung — lu par `hat_recht`), sinon 42501.
- `konto_akte_verknuepfen(profil, akte)` : compte Mitarbeiter que l'app ne relie à rien → pose **`mitarbeiter_id` (= la clé
  que l'écran envoie, celle que l'app lit) ET `mitarbeiter_uuid`** dans la même écriture (trg_06 garde l'uuid). Refus
  (mots courts traduits par le client) : `schon_verknuepft`, `akte_hat_konto` (fiche tenue par un compte par uuid, id ou e-mail),
  `akte_ausgetreten`, `akte_unbekannt`, `kein_ma_konto`, `eingabe`.
- `konto_zweitkonto_deaktivieren(profil)` : `aktiv=false` sur un compte Mitarbeiter dont la fiche a **un autre compte actif** ;
  jamais le dernier (`kein_zweitkonto`), jamais soi-même, jamais un compte Disposition. (L'action `setActive` existante de
  l'edge est réservée à Master/Geschäftsführung : la Verwaltung n'y a pas droit, d'où la RPC neuve.)
- Chaque geste écrit son **Verlauf** par `verlauf_anhaengen` (domaine `zugaenge`, `konto_mit_akte_verknuepft` /
  `zugang_deaktiviert`) : qui (auth.uid + nom), quand, vorher, nachher (+ détails id/uuid avant → après).
- Fonctions SECURITY DEFINER, `search_path` fixé, retirées à public/anon. Inverse : `supabase/rollback/…_inverse.sql`
  (retire les 4 fonctions, n'efface aucune donnée). Pas de message dans la liste blanche N1 (horodatage 68xxxx > 600400).

## 3. Écran — clé neuve `verwaltung:konten_hotfix_1213` (AUS par défaut ; fiche docs/schalter/verwaltung-konten-hotfix-1213.md)

Stammdaten › Mitarbeiter, pour qui voit déjà la colonne Konto (Administrator ou droit d'inviter). Nouveau panneau
**« Konten prüfen »** (`KontenPruefung.jsx`, feuille `kontenPruefungStil.js` posée seulement clé AN) :
1. **Konto ohne Personalakte** → « Mit Akte verknüpfen » : liste des fiches actives **sans compte** avec recherche (nom, e-mail,
   Personalnummer ; pas de `<select>`), choix → confirmation (`frage`) → RPC → relecture de la liste.
2. **G11** : sous la clé, « ⚠ nicht verknüpft » ne s'affiche que si l'app ne relie vraiment pas (`appNichtVerknuepft`) — plus
   pour un compte relié par source_key sans uuid ni pour un double. AUS : `nichtVerknuepft(a)` comme hier.
3. **Zweites Konto derselben Akte** : marque sur les deux comptes (panneau + cellule Konto de la fiche), « Konto deaktivieren »
   sur chacun (confirmation, RPC ; le serveur garde le dernier actif).
4. Bandeau **« N Mitarbeiter ohne App-Zugang »** (chiffre calculé : fiches actives sans compte réel) avec « Einladen » existant
   (`inviteMA`) ; désactivé et expliqué pour une fiche sans e-mail.
5. Chiffres en tête : comptes sans fiche, comptes en trop, sans accès ; état calme quand tout est en ordre.

`src/App.jsx`, `src/legacy/App.jsx`, `AssistentFrage.jsx` : aucune ligne. Rien sous `src/modules/lohn/**`, `lohn*.js`,
`AbwesenheitenView.jsx`. StammdatenSchirm.jsx : 6 insertions en fin de lignes existantes (aucune ligne ajoutée, ancres intactes).

## 4. Bancs (UTC et Europe/Berlin)

| Banc | Résultat |
|---|---|
| `konten-hotfix-1213-pglite` (arbre entier, droits de prod) : additif, porte (ma, lohn, material, fuhrpark, inaktiv, anon → 42501 ; Verwaltung et Administrator passent), liaison + Verlauf, **avant : `maStartZiel` = keine_akte ; après : `eigeneAkte` → la fiche, `maStartZiel` → « ma » avec son nom, `weltFuerMa` garde sa Schicht, `eigene_mitarbeiter_id()` rend sa fiche**, 9 refus, désactivation du double (aucune ligne supprimée, jamais le dernier), inverse + rejeu | 18/18 · 18/18 |
| `konten-hotfix-1213.test.jsx` : clé, **AUS à l'octet** (les 6 ajouts ramenés → sha256 du fichier @095a96c556), règles, décomptes sur la répartition de prod (1 orphelin, 2 doubles → 4 marques, 17 sans accès, comptes de test ignorés, 30+2 faux G11 d'hier → 0), rendu allemand sans select/date, feuille --fs-* sans noir, refus traduits | 17/17 · 17/17 |
| `konten-hotfix-1213-browser` (Chromium, 2560×1080, 1920, 1440, 390, clair/sombre, liste ouverte + bandeau ouvert) : débord 0, rien hors du panneau, aucun texte coupé, contraste ≥ 4.5 ; gestes (recherche, verknüpfen, deaktivieren, einladen) | 9/9 · 9/9 |
| Liste liée (132 fichiers : bancs lisant l'arbre des migrations, Stammdaten, konto-fix 1208, design, T36 e1, vertretung-pglite, les 3 bancs ci-dessus) | 130/132 fichiers, 1153 verts, 4 rouges (§ 5, déjà rouges sur la base) · idem à Berlin |

Captures relues : `docs/z1-rapports/captures-hotfix-konten-1213/` (vue d'ensemble et liste ouverte, 4 largeurs × clair/sombre,
+ après les gestes).

Bancs mis à jour (assertion inchangée, liste/retour seulement) : `vertretung-pglite` (+ 680000), `t36/e1-stammdaten-gleicher-text`
(+ `_1213-konten-stamm.js`, les 6 ajouts ramenés comme pour 1208), `design.klassen-existieren` (+ feuille `khf-*`),
`m3-konto-fix-1208/konto-fix-client` (la ligne G11 sous les deux clés).

## 5. Rouges restants, déjà rouges sur la base 095a96c556 (vérifié dans un worktree)

- `design.schrift-einheitlich` : `modules/diagnose/components/ClientFehlerTafel.jsx: fontSize:12` (sortie identique à la base).
- `anciens-39/a1-stamm-konten-404` (3) : `window.__start is not a function` (assemblage rolldown du banc), identique sur la base.

## 6. Après la pose (Z1)

1. Poser `20261213680000` (staging puis prod). 2. Front. 3. Allumer `verwaltung:konten_hotfix_1213`.
4. À l'écran : relier le compte orphelin à sa fiche (la propriétaire sait laquelle — aucune règle ne la devine), désactiver le
   compte inutilisé de chaque double, inviter les fiches sans accès.
