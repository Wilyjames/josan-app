# planspiel:fassung_alle_profile_1223 — Planspiel : la nouvelle page pour les 13 autres profils du bureau (compte 2, C2-PROFILE13, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_alle_profile_1223"]` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/fassungRecht1223.js` (`fassungFuer`), appelée par `host/fassungKnopf1223.jsx` (l'onglet) et `host/codeVorladen1219.js`
(la ville d'avant n'est plus chargée d'avance quand l'onglet ouvre la nouvelle page).

| Valeur | Effet |
|---|---|
| absente, « aus » ou autre chose | comme avant : la nouvelle page pour la Leitung seule |
| « einsatzleiter,verwaltung » | en plus, ces profils-là (noms séparés par des virgules) |
| « an » | en plus, les 13 autres profils du bureau |

**Profile** : teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm.
Un Mitarbeiter ou un profil inconnu : jamais, quelle que soit la valeur.

**Dépend de** : `planspiel:fassung_1223` = « an » (sans elle, rien) et la migration `20261223149000_planspiel_fassung_alle_profile_1223.sql`, à poser AVANT.

**Pourquoi** : le Chef : « Où sont les 15 autres profils ? » ; chaque profil a son jumeau et son Regelkreis ; « Tout doit être dans le Planspiel ».

## Ce que fait la clé AN

1. L'onglet « Planspiel » de « Mein Zwilling » ouvre la nouvelle page en plein cadre. La ville d'avant reste derrière « Bisherige Ansicht ».
2. La page lit avec la session de la personne : les droits de la base décident, comme dans ses écrans. Ce qui lui est fermé est nommé
   « für dein Profil nicht sichtbar », jamais 0. Une lecture réservée à la Leitung n'est pas demandée du tout.
3. Aucun montant sans droit : il est retiré de la donnée avant l'envoi à la page (`planspielFassung/direkt/ohneBetraege.js`), aussi dans la lecture gardée.
4. Chacun arrive comme lui-même, dans son bâtiment, sur son travail, et ne peut pas prendre la vue d'un autre (seule la Leitung le peut).
5. La dernière lecture est gardée par compte, par profil actif et par droits (`planspiel_fassung`, place calculée par le serveur). Elle n'est montrée que si le
   profil et les droits aux montants sont ceux d'aujourd'hui.

## Empfehlung

**Empfehlung: an** — d'abord par groupes, puis « an ». Einsatzleiter, Verwaltung, Projektmanager, LN-Management et Teamleiter en premier.

## Standardwerte

Rien à régler.

**Rückweg** : clé « aus » ou absente → l'écran d'avant pour les 13 profils, unverändert. Les lectures gardées restent en base, chacune visible de son seul compte ;
pour les retirer : `supabase/rollback/20261223149000_planspiel_fassung_alle_profile_1223_inverse.sql` (après avoir éteint la clé).

## Bancs

- `src/modules/planspiel1215/host/__tests__/fassung-1223.test.jsx` (③b) : la clé, les valeurs, les 15 profils.
- `src/modules/planspielFassung/host/__tests__/host.test.js`, `vorab.test.js` : la lecture gardée par profil et par montants.
- `src/modules/planspielFassung/direkt/__tests__/nurLeitung.test.js` : aucune demande refusée.
- `src/__tests__/c2-direkt-serveur-1223/fassung-alle-profile-pglite.test.js` : chacun sa place, Pose et Inverse.
- `scripts/planspiel-direkt-1223/app-profile.mjs` : l'app montée, un compte par profil, 1440 et 390.
