# `team:alle_testkonto_hinweis` — Team › « Josan Mitarbeiter » (Alle), compte de test

18.11.2026 · HOTFIX, sur ordre du propriétaire. La clé est neuve et AUS par défaut.

## Constat (prod, 02:46:45Z et 02:47:06Z)
- `POST rpc/team_alle_senden` a répondu 403 (42501) pour le compte de test `p-rolle-chefin` (@josan-test.invalid).
- L'écran ne disait que « Die Nachricht konnte nicht gesendet werden ».
- Le refus du serveur est **voulu** : `team_alle_mitglied()` exclut `ist_testkonto` (20261108202200). Ainsi, aucun message de test ne part aux vraies personnes.
- Rien ne change au serveur.

## Comportement
- **AUS** (clé absente, autre valeur, lecture ratée) : l'écran d'hier, au mot près.
- **`"an"`** :
  - Compte de test (adresse en `@josan-test.invalid`) : la saisie de « Alle » est remplacée par la barre verrouillée, le même dessin que « Nur lesen ». Elle porte le texte « Testkonto: In „Alle“ wird nichts an echte Mitarbeiter gesendet. » Le bouton du vœu d'anniversaire ne s'offre pas.
  - Filet, pour tout compte : un refus de droit (42501 / 403) d'un envoi « Alle » montre un texte clair, au lieu du toast générique. C'est le texte Testkonto pour un compte de test, sinon « In „Alle“ kannst du mit diesem Konto nicht schreiben. ». Cela vaut pour la saisie et le vœu d'anniversaire. Le transfert vers Alle reste tel quel (sa ligne est épinglée par komm-12-weiterleiten ④) : un transfert refusé garde le toast d'hier.
- Les vrais comptes écrivent comme avant.

## Code
- `src/modules/chat/alleTestkonto.js` : la clé, le verrou et le filet.
- `src/modules/dispoteam/komm/KommTeam.jsx` : 5 lignes remplacées, la longueur du fichier reste 1270.
- `src/modules/dispoteam/kommServer.js` : l'erreur d'une RPC garde son `code`. Le message ne change pas.

## Allumage
```sql
update public.app_config set value = value || '{"team:alle_testkonto_hinweis":"an"}'::jsonb where key = 'read_from';
```
Retour : `value - 'team:alle_testkonto_hinweis'`.

R9 :
- avec un compte de test, ouvrir Team › Josan Mitarbeiter, à 1280 et à 390 : la barre verrouillée et son texte sont là, et il n'y a pas de champ de saisie ;
- avec un vrai compte Dispo : la saisie est là, et l'envoi part.

## Banc
`src/__tests__/alle-testkonto-1118/alle-testkonto.test.js`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
