# RENDU ULTRA — contre-audit migration geld_autopilot_lexoffice — 14.12.2026 (2e passage, relecture complète)

Statut : **terminé**. Lecture seule. Aucun code modifié, aucun accès prod/staging, aucune clé allumée.
Bancs lancés dans une copie jetable de la branche (worktree local, rien poussé).

## Branche lue
- Branche `z1/auto-geld-1214`.
- Sha lu au 1er passage : `dd64153cd926ed8acc600b208f8fb3bde1562135`.
- Tête actuelle : **`ef04bb42b70fbe33b557a595e2222b571b41fd79`**.
- Les deux fichiers audités sont **identiques** entre ces deux sha (`git diff` vide) :
  - `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql` (M)
  - `supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql` (R)
- Entre-temps, la tête a reçu le lot 2 (`20261214160100_geld_autopilot_lot2.sql`). Il est hors mission ; je n'en ai vu que le croisement avec le lot 1 (R4).

## Verdict global : **NON CONFORME** (un défaut bloquant, D2 ; le reste est conforme)
Le délai d'Einspruch de 24 Std. est la promesse centrale du lot : rien ne part chez un tiers (Lexware, irréversible) sans 24 Std. d'opposition possible. **Il est contourné** :
- pour une unité refusée puis re-geprüft ;
- pour une unité dont le montant ou les pièces changent pendant l'attente.

Démontré sur base pglite (voir D2). Les 7 points demandés sont, eux, à OUI.

## Bancs
- Banc de la branche `src/__tests__/auto-geld-1214/` (2 fichiers) : **12/12 verts en UTC, 12/12 verts en Europe/Berlin**.
- Contre-épreuve ULTRA (7 cas, jetable, non poussée) : monde complet (`weltAufbauen`, toutes les migrations + seed), tout vert en Europe/Berlin. Les résultats sont repris point par point ci-dessous.
- Lacunes du banc de la branche :
  - il ne teste ni `name_abweichend`, ni le chemin verworfen → re-Prüfung, ni un changement de montant pendant le délai ;
  - le test ⑥ pose `abgleich_am` à l'heure JS et non par `kraftstoff_lexoffice_schon_da_melden`.

## Les 7 points

### 1. Clés AUS → aucun effet : **OUI**
- M:136-138 `if not public.geld_autopilot_an() then return jsonb_build_object('lauf', 'aus');`, avant toute lecture.
- M:45-46 : il faut les DEUX clés à 'an' (`coalesce(..., false)`).
- Einspruch M:190-191 → 55000. Carte M:230-231 → `{an:false}`. Cloche seulement si `v_n > 0` (M:160).
- Contre-épreuve, avec une seule des deux clés et une unité mûre de 100 h : passage `{lauf:"aus"}`, statut inchangé, 0 ligne au Verlauf, 0 notification.
- Le job cron existe (M:255) mais ne fait rien quand c'est AUS.

### 2. SECURITY DEFINER, search_path '', droit de l'appelant, REVOKE public/anon : **OUI**
- Les 6 fonctions sont definer avec `search_path=""` (M:44, 100, 115, 126, 184, 226). Mesuré dans pg (`proconfig`).
- Droits EXECUTE mesurés (`has_function_privilege`) :
  - anon : **aucune** ;
  - authenticated : seulement `geld_lexoffice_einspruch_setzen` et `geld_autopilot_heute` ;
  - service_role : aucune.
- Les 4 fonctions internes (an, einspruch_stunden, auto_reif, auto_freigeben) n'ont pas de contrôle dans leur corps, mais sont réservées au propriétaire (job cron) par REVOKE (M:48, 111, 122, 180).
- `einspruch_setzen` : droit vérifié par `kraftstoff_lexoffice_tor` (M:193) → 20261201005120:14-18 (auth.uid() exigé, `kraftstoff.bearbeiten` ou `sonder.vollzugriff`, sinon 42501). Le banc de la branche vérifie que MA, Lohn et anon reçoivent 42501.
- `heute` : contrôle à M:233-234.
- Tables : anon sans SELECT ; authenticated sans INSERT, UPDATE ni DELETE, SELECT seulement sous policy (M:62-66, 79-83).

### 3. Ni paie ni nom : **OUI**
- Aucune table ni fonction lohn, stundenzettel ou abwesenheiten dans M ou R. Le seul « lohn » est un commentaire (M:35).
- Graphe d'appel complet de `glocke_empfaenger` (M:162), relu :
  - `glocke_empfaenger` lit `profiles` (id, aktiv, role, drole, droles, mitarbeiter_id) ;
  - `zwilling_nur_hauptprofil_an` lit `app_config` ;
  - `zwilling_hp_traeger` lit `profiles` (id, konto, profil, aktiv, entfernt_am…) et `zwilling_profil_traeger` ;
  - `zwilling_buero_profile` et `zwilling_hp_konten` ne lisent aucune table.
  - Résultat : **aucune lecture d'absences ni de paie, aucun nom** ; seulement des uuid de profils.
- `netz_motor_werte` (20261201001000:254-269) lit `netz_motor_standard()` et `netz_motor_einstellungen` : réglages, pas de personnes.
- Texte de la cloche : sans nom ni montant (M:166-167). Verlauf : `beleg_id:teil_id` seulement (M:156).

### 4. Les quatre refus et le plafond : **OUI** pour la liste demandée (voir D2 pour le délai)
- `geld_lexoffice_auto_reif`, M:116-120 :
  - Einspruch ouvert : `not exists (... aufgehoben_am is null)` ;
  - `pruefen_grund is null` ;
  - `not coalesce(name_abweichend,false)` ;
  - retiré : `zurueckgezogen_am is null`. De plus, `kraftstoff_lexoffice_zurueckziehen` fait passer une unité `wartet_freigabe` en `verworfen` (20261201005130:40-48).
- En plus : `lexoffice_voucher_id is null`, et le contrôle anti-doublon si la clé `schon_da_1208` est allumée.
- Contre-épreuve : une unité `name_abweichend` mûre de 100 h **n'est pas libérée**.
- Plafond : M:147 `limit 25` (identique à `max_aktionen_pro_lauf` = 25 du Netz). Le banc vérifie qu'avec 27 unités, il en part 25 puis 2.
- Mise à jour gardée par `status = 'wartet_freigabe'` (M:152). Un Einspruch arrivé trop tard est refusé (M:209-210).
- La mise à jour est identique à la Freigabe humaine (20261208033000:203-206), sauf `freigegeben_von = null`.

### 5. Pas de DELETE ni de TRUNCATE ; RLS ; tabellen_klassen : **OUI**
- Aucun DELETE ni TRUNCATE dans M ou R.
- RLS mesurée active sur les 2 tables.
- `tabellen_klassen` : 2 lignes 'betrieb' (M:90-93), présentes dans le monde de test.
- Aucune table existante n'est modifiée.
- Remarque : `on conflict do update` (M:214) écrase von/am d'un ancien Einspruch déjà levé. Ce n'est pas un effacement, et la trace reste au Verlauf.

### 6. Inverse sans effacement, retour à l'état d'avant : **OUI**
- Contenu de R : `cron.unschedule` (R:9-11) puis 6 `drop function` (R:17-22).
- Contre-épreuve après l'inverse :
  - les 6 fonctions ont disparu ;
  - le nombre de lignes du Verlauf et des Einsprüche est **inchangé** ;
  - les 2 lignes tabellen_klassen et les 2 policies sont gardées ;
  - la migration peut être rejouée ensuite.
- Le front reste silencieux après l'inverse (`geldAutopilotLaden` : `if (error) return null`).
- Assumé en R:4-5 : les unités déjà libérées restent libérées (irréversible chez Lexware).
- Voir R4 pour l'ordre des inverses depuis l'arrivée du lot 2.

### 7. Pas de redéfinition de `waechter_uhr_ticken` ni de `zwilling_autonomie_grenze` : **OUI**
- Absentes de M et de R (grep).
- Aucun des 8 noms neufs (6 fonctions, 2 tables) ni le nom du job n'existent dans une autre migration.
- Le banc de la branche contrôle le md5 de toutes les fonctions `kraftstoff_lexoffice_*` avant et après : inchangées.

## Défauts (je ne corrige PAS)

### D2 — BLOQUANT — délai d'Einspruch contourné (M:144, et M:116-120 qui ne regarde pas l'âge)
Le délai court depuis `eingereiht_am`, qui n'est posé qu'à l'INSERT (20261201005100:72). L'upsert de re-Prüfung (`kraftstoff_lexoffice_eintragen`, 20261206100500:72-105) et `kraftstoff_lexoffice_betrag_folgen` (20261201005130:69-71) ne le remettent jamais à zéro.

**Démontré (pglite, clés AN) :**
- **D2a :** une unité `verworfen` mise en file il y a 20 jours est re-geprüft avec un nouveau ticket. Elle repasse en `wartet_freigabe` (eingereiht_am toujours vieux de 20 jours, aktualisiert_am = maintenant) puis **part au passage suivant** : `{freigegeben:1}`, statut `wartet`, 2 cloches. Délai réel : 0 au lieu de 24 Std.
- **D2b :** une unité en attente depuis 30 h voit son montant corrigé à 99.99 juste avant le passage. Elle **part aussitôt** avec `betrag_gesendet = 99.99`. Le nouveau montant n'a eu aucune minute d'opposition.

Il en va de même pour des pièces (datei_ids) ou une date remplacées pendant l'attente.

**Correction proposée :** compter le délai depuis `greatest(eingereiht_am, aktualisiert_am)`. C'est prudent : toute modification de la ligne relance les 24 Std. L'Abgleich, qui touche aussi aktualisiert_am, le relance également, ce qui va dans le sens sûr. Ajouter au banc les cas D2a et D2b, et `name_abweichend`.

### D1 — faible — course Einspruch / passage (M:143-152)
Postgres, READ COMMITTED :
- le SELECT `for update skip locked` évalue la sous-requête `not exists (einspruch ouvert)` sur l'instantané pris au début de l'instruction ;
- `einspruch_setzen` verrouille la ligne de belege sans la modifier (M:194). S'il valide entre l'instantané du passage et le verrou de cette ligne, Postgres ne revérifie pas la condition (verrou seul, pas de nouvelle version de ligne) ;
- **l'unité part malgré l'Einspruch**. La fenêtre est de quelques millisecondes. Ce cas n'est pas démontrable en pglite (une seule connexion) ; c'est une conclusion tirée de la sémantique de Postgres.

**Correction proposée :** ajouter `and not exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = r.id and e.aufgehoben_am is null)` au WHERE de l'UPDATE M:152. C'est une nouvelle instruction, donc un nouvel instantané.

### Remarques
- **R1 — nom du fichier.** L'horodatage 20261214160000 est hors de la plage 20261214120000–129999 des « Règles » de travail/Z1/AUTO-1214.md. Il est unique et postérieur à 20261214110000. → DOK confirme la plage valable pour AUTO-GELD.
- **R2 — M:230-233.** `geld_autopilot_heute` renvoie `{an:false}` à tout utilisateur connecté (MA compris, vérifié) avant le contrôle des droits. Cela ne révèle que l'état de la clé. Sans gravité.
- **R3 — montant NULL.** Une unité à montant NULL (illisible) est libérée (vérifié). Elle n'arrive pas chez Lexware (la fonction de bord refuse : `betrag_ungueltig`, kern.js:99) mais tombe en erreur au lieu d'attendre un humain. C'est le même comportement que le clic humain.
  → Proposition : exiger `coalesce(betrag_manuell, betrag_aktuell) > 0` dans `auto_reif`.
- **R4 — ordre des inverses depuis le lot 2.** Le lot 2 (`20261214160100`) appelle `geld_autopilot_an()` du lot 1 (lot2 l. 165) et élargit le check de `geld_autopilot_verlauf.art` (lot2 l. 43-44). Jouer l'inverse du lot 1 seul, lot 2 en place, laisse le job quotidien du lot 2 en erreur (fonction absente).
  → L'ordre à documenter : inverse du lot 2 d'abord, puis celui du lot 1.
  → Contrôle rapide du lot 2 : il ne redéfinit aucune fonction du lot 1, et ne contient ni DELETE, ni TRUNCATE, ni paie, ni `waechter_uhr_ticken`, ni `zwilling_autonomie_grenze`. Il n'est pas audité au-delà.
