# Interrupteur `read_from["antraege:gespraech_teamleiter"] = "an"` (GF-25, train 42)

14.11.2026. **Aucune migration** : l'interrupteur est lu dans l'app seule (`src/lib/schalterKarte.js`,
le lecteur PUR — `src/modules/antraege/logic.js` reste un fichier de fonctions pures, sans import lourd).
Le serveur ne change pas : le droit nommé `sonder.antrag_sonstige` reste le juge, des deux côtés.

Décision : maquette `coord/uebergabe kommunikation/p/team-app.html:1864` (reprise
`cmp/INTERACTIONS-MAQUETTES.md:259`) — « Urlaub, Mitarbeitergespräch et Sonstiges → Geschäftsführung
ou Administrator ; le Teamleiter ne décide AUCUN Antrag ». `CHEFS-1111/DECISIONS-1111.md:13` tranche
l'écart avec `S30.fix.json:62` (« Vorschuss: Geschäftsführung / Teamleiter ») : **l'ordre du 24.10, le
plus récent, prime**. Le TEXTE même de l'ordre du 24.10 n'a pas été retrouvé (cherché : coord/uebergabe,
le bus, les commits du 23 au 27.10) ; la maquette, plus récente et plus restrictive, fait foi pour l'écran.
À REVOIR si ce texte réapparaît.

Banc : `src/modules/antraege/__tests__/gf25-gespraech-teamleiter-schalter.test.js` (5 essais : ① AUS octet
pour octet, ② EIN, ③ le droit nommé l'emporte, ④ `einreichenZiel` ne bouge pas).
État : **AUS partout** (aucune entrée). Rien ne change tant que la clé n'est pas posée.

## Ce que l'interrupteur change
Une seule table : `ENTSCHEID_RECHT` (`src/modules/antraege/logic.js:325`), lue par `entscheidRecht(typ)`
(fin du même fichier).

| type | AUS (prod d'aujourd'hui) | EIN |
|---|---|---|
| `gespraech` | `sonder.antrag_sonstige` · chefin, **teamleiter**, master | `sonder.antrag_sonstige` · chefin, master |
| `sonstige` | `sonder.antrag_sonstige` · chefin, **teamleiter**, master | `sonder.antrag_sonstige` · chefin, master |
| urlaub, krank, vorschuss, tausch | inchangés | inchangés |

Le **droit nommé ne change pas** : `sonder.antrag_sonstige` des deux côtés. Seule la liste de repli
(le Standard du code, appliqué tant que la Matrix n'a pas lu de table) perd `teamleiter`. Un Teamleiter
à qui `role_permissions` donne `sonder.antrag_sonstige` garde la main sous EIN — **aucun droit n'est
retiré sans interrupteur AUS**, et le serveur reste juge (c15-e21).

Suivent la table, sans ligne à changer : `kannBearbeiten` (le bouton Genehmigen/Ablehnen,
`SonstigeAntraegeBereich.jsx:114,199`), les cloches et la file (`mitteilungen/warteschlange.js:68,209,227`),
`antragZiel` / `antragEntscheiderWort` (le texte « Entscheidet … » du MA).

Inchangé : `chat/einreichenZiel.js` — il dit le FIL où la demande arrive (`gespraech → verwaltung`,
miroir de `public.team_einreichen_ziel`) et les destinataires du 09.11 ; **recevoir n'est pas décider**.
Inchangé aussi : le repli des types INCONNUS (`logic.js:334`), Tausch, Vorschuss, les check-ins.

## Déjà en place avant cet interrupteur
`antragEntscheidetWirklich` (`logic.js:949`) filtre déjà le Teamleiter de l'AFFICHAGE pour Urlaub, Krank,
Sonstiges et Gespräch, parce qu'il a perdu l'écriture `abwesenheit` le 24.10 (banc
`audit1011-wer-entscheidet-wirklich.test.js` ①). Ce qui restait ouvert et que GF-25 ferme à la source :
`kannBearbeiten("teamleiter", "gespraech"|"sonstige")` rendait encore `true`, donc le bouton, les cloches
et la file le nommaient toujours décideur.

## Allumer
```sql
update public.app_config set value = value || '{"antraege:gespraech_teamleiter": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement).

## À faire par l'écrivain du fichier
`docs/schalter/ETAT-CIBLE.json` est écrit par **M2.t-serveur (T12)**, pas par moi. Ligne à y ajouter :
```json
{ "quelle": "read_from", "cle": "antraege:gespraech_teamleiter", "prod": null, "staging": null, "valeur_ein": "an", "fiche": "docs/schalter/antraege-gespraech-teamleiter.md", "migration": null }
```
