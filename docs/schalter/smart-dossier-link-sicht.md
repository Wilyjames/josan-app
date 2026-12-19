# Interrupteur `read_from["smart:dossier_link_sicht"]` — un dossier ouvert par lien suit la même règle que la liste

AUDIT2-1113, faute A2-outils-08 (M1.a2-outils, 13.11.2026). **Défaut : AUS** (clé absente). Pas de migration.
Seul l'agent de déploiement bascule : staging d'abord, puis prod.

## Constat
La liste « Deine Dossiers » filtre par `dossierSichtbar` (src/lib/smart/dossierBestand.js:647 et :683) : celui qui l'a ouvert, ceux à qui il a été passé, le responsable du fait, Administrator et Geschäftsführung.
Le lien (« Link kopieren » → `ortDossierAufloesen`, src/legacy/App.jsx:4857 et :4886) cherche dans TOUS les dossiers gardés, sans profil. Un profil hors de la règle voit la page entière (fait, personnes, Verlauf, motifs) et ses gestes (Entscheiden, Aufschieben, Weitergeben).

## AUS (clé absente ou toute valeur autre que `ein`)
Au bit près comme aujourd'hui.

## EIN (`'ein'`)
`DossierSchirm` (src/modules/smart/components/DossierSchirm.jsx) : si le dossier gardé (`akte`) n'est pas visible pour le profil de la session, la page dit « nicht freigegeben — Dieses Dossier ist für dein Profil nicht freigegeben. » et offre « Alle Dossiers ». Un dossier sans `akte` (simple lecture d'un fait) n'est pas concerné.

## Qui perd quoi
| profil | AUS | EIN |
|---|---|---|
| master, chefin | tout | tout |
| celui qui a ouvert le dossier, ceux à qui il a été passé, le responsable du fait | tout | tout |
| tout autre profil qui reçoit le lien | page entière et gestes | plus rien (comme dans la liste) |

## Limite
Le serveur (lecture de `smart_dossiers`) n'a pas été relu pour ce lot : si la liste gardée arrive entière au navigateur, la règle reste une règle d'écran.

## Basculer / revenir
```sql
update public.app_config set value = value || '{"smart:dossier_link_sicht":"ein"}'::jsonb where key = 'read_from' returning value->>'smart:dossier_link_sicht';
-- retour
update public.app_config set value = value - 'smart:dossier_link_sicht' where key = 'read_from';
```
Banc : src/__tests__/audit2-1113/a2-outils/a2-outils-08-dossier-link-sicht.test.js.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5662` (`DossierSchirm`).
