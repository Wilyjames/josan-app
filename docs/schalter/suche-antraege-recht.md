# Interrupteur `suche:antraege_recht` — la recherche globale ne montre que les Anträge qu'on a le droit de lire (T43)

**Position par défaut : AUS.** A l'allume après la preuve (PROTOCOLE §5 ; accord permanent du propriétaire du 12.11 07:45Z : staging d'abord, contrôle avant et après).

## Ce qu'il change (src/lib/globalSuche.js, `sucheAlles`, seul)
| Profil | AUS (aujourd'hui) | AN |
|---|---|---|
| un profil pour qui `sichtbarTyp(drole, typ)` est vrai (Verwaltung, Einsatzleiter, Lohn, Chefin, Teamleiter, Master, ou le droit `sonder.antraege_alle_sehen`) | tous les Anträge | tous les Anträge du type (inchangé) |
| les autres (Mitarbeiter…) | tous les Anträge | **seulement les siens** (`mitarbeiterId`) |
| un appelant qui ne passe ni `drole` ni `mitarbeiterId` | tous | **aucun** |

La règle est CELLE de l'écran des Anträge (`modules/antraege/logic.js` : `sichtbarTyp`, `antraegeVon`) : elle n'est pas recopiée, elle est appelée.

## Avant d'allumer
`src/components/GlobalSearch.jsx` doit passer `drole` et `mitarbeiterId` à `sucheAlles`. Sans cela, AN rend **aucun** Antrag dans la loupe : c'est un refus sûr, mais visible. La demande est faite à A.chef-uniques.
Preuve : les comptes `master` et `mitarbeiter` sur le staging, la loupe « Antrag » avant et après.

## Retour arrière
Retirer la valeur (ou toute valeur autre que `"an"`). La carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
src/lib/__tests__/t43/suche-antraege-recht.test.js : 6/6 avec la correction ; 3 rouges sans.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5602` (`GlobalSearch`).
