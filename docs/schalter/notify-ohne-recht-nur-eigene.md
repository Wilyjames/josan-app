# notify.ohne_recht_nur_eigene — fiche de préparation (aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : clé absente du read_from = AUS (LECTURE-HORS-READ_FROM-M4).

## Où la clé est lue
- `supabase/functions/notify/index.ts:241` — `NOTIFY_OHNE_RECHT_SCHALTER = "notify.ohne_recht_nur_eigene"`.
- `supabase/functions/notify/index.ts:398-403` — lecture de `app_config` ligne `read_from` (objet), clé ci-dessus.
- Critère « sans droit » : `ohneRechtMessen` l.340-348 (`rollen_von`, puis 1 ligne `role_permissions` ; erreur = sans droit).
- Aucun lecteur dans `src/` (hors banc) ni dans les migrations.
- **Valeur qui allume : `"ein"` exactement** (l.402). Toute autre valeur, ou lecture en erreur = AUS.

## AUS → EIN
- Ne touche QUE un profil `role = disposition` SANS AUCUN droit (aucune ligne `role_permissions` pour ses rôles).
- Pour lui : `an = "ma:*"` (toute prio) → 403 `grund: "ohne_recht"` ; `konto:<autre>` en `kritisch` → 403.
- Inchangé : son propre konto, `dispo`, `konto:<autre>` en `info`, tout Dispo AVEC droits, tout MA.
- Qui le voit : la Disposition « sans droit » (message d'erreur allemand, l.406). Les MA ne reçoivent plus ces avis/push.

## Envoi / écriture ?
**OUI — ENVOI** (avis + push refusés, aucune ligne `notification_upsert` écrite ; banc : `geschrieben(w) = 0`).
→ **essai de geste R9 obligatoire** (M6, staging) :
1. Poser la clé au staging. 2. Avec un profil Dispo de test SANS droit : envoyer `ma:*` info → 403 ; `konto:<autre>` kritisch → 403 ; `konto:<autre>` info → 200 ; `dispo` kritisch → 200.
3. Avec un Dispo AVEC droits : `ma:*` kritisch → 200, la cloche/push arrive.
4. Vérifier qu'aucun émetteur automatique (Wächter, envois `kritisch` depuis une session Dispo, commentaire l.394-396) ne tombe en 403 pour un profil réel.
5. Retirer la clé → tout redevient 200.

## Allumer / revenir
- C'est une clé DANS l'objet `app_config.read_from` (pas une ligne à part). Une mise à jour de cette ligne :
  `update public.app_config set value = value || '{"notify.ohne_recht_nur_eigene":"ein"}'::jsonb where key = 'read_from';`
- Retour : `update public.app_config set value = value - 'notify.ohne_recht_nur_eigene' where key = 'read_from';`
- Effet : à la requête suivante (lu à chaque appel concerné, pas de cache vu).

## Banc
- `src/__tests__/zero-aus-edge-1111/aus04-notify-ohne-recht.test.js` — lancé : **6/6 vert** (AUS, EIN, rollen_von en erreur, Dispo avec droits).

## Doutes
- `read_from` est AUSSI lu par le client (`src/data/backendFlag.js:63-71`, relu toutes les 5 min, l.76). Une clé inconnue y semble sans effet (lecture par nom), non prouvé par un banc dédié.
- Si `rechte_nur_aktives_profil` est allumée aussi, `rollen_von` change → le critère « sans droit » peut changer pour un compte multi-profils.
- Écrire `read_from` à la main : ne pas écraser l'objet (utiliser `||` / `-`, pas `set value = '{…}'`).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Vorbereitungsfiche ohne Entscheidung (T44.16); einschaltender Wert ist « ein ». Entscheidung der Koordination.
- **Profil** : kein Bildschirm — Edge-Funktion notify; betrifft Konten ohne Recht (nur eigene Benachrichtigungen).
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
