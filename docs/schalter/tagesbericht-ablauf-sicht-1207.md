# tagesbericht:ablauf_sicht_1207 — « Ablauf-Sicht » : ce que la personne voit d'une étape de chaîne (07.12)

Clé client seule (pas dans ETAT-CIBLE, règle t12). Lue par `src/modules/tagesbericht/ablaufSicht.js` (`ablaufSichtAn()`).
Branche `m3/ablauf-sicht-1207`, base `aedde2f694` (= prod). Origine : six audits de circuits (lecture du code) — ruptures
communes à tous les Abläufe du jumeau numérique, côté écran. Le côté serveur (netz_schritt_ende_meine / netz_schritt_erledigt)
est traité à part ; cette clé n'y touche pas. Ne vaut que là où « Meine Ablauf-Schritte » existe (`tagesbericht:modul` ET
`tagesbericht:ablauf`) ; ① suppose aussi `netz:profil_empfang_1206` (tâches de profil).

AUS (absente, « aus », « AN », toute autre valeur, carte illisible) = la base **à l'octet** : les batteries des lots 1 et 2
(`profil-empfang-1206`, `profil-teile-1207`) restent vertes, et le banc AUS de `ablauf-sicht-1207` relit la forme d'hier.

| | Sous la clé (`"an"`) | AUS |
|---|---|---|
| ① Comptes à plusieurs profils | l'écran transmet **tous** les profils du compte (drole courant + `droles` de la session, `verlaufAkteur`), comme le serveur (`netz_profil_mitglieder`) ; un membre dont le profil est **secondaire** voit la tâche et peut « Erledigt melden (und weitergeben) » ; la porte koordination reçoit la rolle **du profil qui porte la tâche** (sinon : « Nur die zuständige Abteilung … ») | le profil courant seul |
| ② Où voir ses étapes | « Meine Ablauf-Schritte » aussi en tête de **Meine Aufgaben** (vue de tous les profils) quand le profil courant n'est **pas** le principal (le principal a « Mein Tagesbericht ») ; composant chargé à la demande ; aucune étape : rien | seulement dans Mein Tagesbericht |
| ③ Anlass | la tâche (beschreibung) : « ‹Ablauf› · n/N · Anlass: ‹Anlass› » ; Meine Ablauf-Schritte : ligne « Anlass: … » (texte de la GF déjà au dossier, jetons techniques retirés, 120 signes au plus) | « ‹Ablauf› · n/N » |
| ④ Wo? | « Wo? ‹Gruppe › Eintrag› » (texte, **jamais un lien** — P5), par fonction de l'étape, sinon par profil ; liste fermée `WO_FUNKTION` / `WO_PROFIL` ; inconnu → rien ; **paie (personal_lohn, lohn) → rien** | rien |

Ce qui ne change pas : App.jsx, roles.js, styles, AuthGate, CSS commun, lohn.js ; aucune migration ; aucun droit neuf ; aucun
nom ajouté ; aucune donnée de paie. Les tâches déjà posées gardent leur beschreibung (seules les tâches posées par l'écran sous la
clé portent Anlass / Wo ; celles posées par le moteur serveur restent celles du serveur).

**Allumer** (après la pose, GO M3).
`update public.app_config set value = value || '{"tagesbericht:ablauf_sicht_1207":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'tagesbericht:ablauf_sicht_1207' where key = 'read_from';`

**Banc.** `src/modules/tagesbericht/__tests__/ablauf-sicht-1207.test.jsx` (AUS : forme d'hier ; AN : ① profil secondaire —
voir, relayer à travers la vraie garde `aufgabeStatusFehler` ; ② montage dans Meine Aufgaben ; ③ Anlass ; ④ Wo, paie exclue,
aucun lien).
