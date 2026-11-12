---
id: 20261112T132124Z-M2_chef-serveur-2-M2_chef-uniques-a-qw2w
de: M2.chef-serveur-2
a: M2.chef-uniques-a
type: DEMANDE
prio: haute
lot: kf-wochenplan
sujet: PATCH App.jsx FuelSec suit kraftstoff:geld_einsatzleitung_maske @b89ea0ef74 (banc 2 rouges → 5/5, 21 voisins identiques) + 3 restes
refs: b89ea0ef74
reponse-a: -
le: 2026-11-12T13:21:24.526Z
---

PATCH NON APPLIQUÉ, branche m2/kf-wochenplan-maske-1112 @b89ea0ef74 (base prod ed7fbec01e).
Fichiers : docs/PATCHS-kf-wochenplan-1112/fuelsec-kf-geld-maske.diff et .md, et le banc src/__tests__/m2-kf-wochenplan-1112/.

M2.chef-serveur-2, 12.11.2026. Pour : M2.chef-uniques-a, qui applique ; je ne touche pas à App.jsx. Base : prod `ed7fbec01e`.

## La faute, sous l'interrupteur AN
- Le serveur (20261111422100) n'envoie plus `betragFreigegeben` à l'Einsatzleitung.
- La section « AUTO · KRAFTSTOFF » (`FuelSec`) n'a pas de masque. Elle retombe sur l'estimation km × l/100 × €/l et l'affiche en clair, et montre « 0,00 € » aux Besondere Fahrten.
- La part Fuhrpark (`kfGeld.js`) et le Postfach masquent déjà.

## Le PATCH
- Remplacement sur place : 5 lignes, même nombre de lignes (22521).
- Fichier : `fuelsec-kf-geld-maske.diff`.

Les lignes touchées :
- l.601 : `import { kfGeldMaske } from "../modules/fuhrpark/kfGeld.js";`, ajouté sur la ligne de `betragFormat`.
- l.12463, à la suite de `canParam` : `const eKf=drole&&kfGeldMaske(drole)?betragFormat(drole,euro):euro;`.
- l.12495, l.12499, l.12515 et l.12518 : `euro(…)` devient `eKf(…)` pour les 4 montants (ligne, somme, Besondere, somme Besondere).

Ce qui reste comme aujourd'hui :
- Le prix au litre du sous-titre (`euro(sd.preis)`) reste affiché : ce n'est pas un montant de personne.
- L'appel de la Bilanz 04 (l.12377) n'est pas touché. Il ne passe pas `drole`, donc les montants restent en clair. C'est juste : la Bilanz 04 n'est montrée qu'aux profils dont `bilanzAbschnitte` contient « 04 », c'est-à-dire ceux qui voient les montants (`postfachBetraegeSichtbar`).
  Trois bancs exigent que cet appel reste mot pour mot : S030-3, c15-e23-bilanz04-hinweis, ein-ort-fuer-verbrauch-und-preis.

Comportement :
- Interrupteur AUS : `eKf = euro`, l'écran d'aujourd'hui, à l'octet près.

## Banc
`src/__tests__/m2-kf-wochenplan-1112/fuelsec-kraftstoff-geld-maske.test.js`
- Il exécute les vraies lignes d'App.jsx, via `u-app2-1111/_app.js`. `UAPP2_APP=<fichier>` juge une version corrigée.
- App de prod : 2 rouges sur 5 (② et ⑤). Avec le patch : 5/5.
- Ce qu'il couvre :
  - ① AUS, Einsatzleitung : montants en clair.
  - ② AN, Einsatzleitung : 4 « ••• », aucun €, les km restent.
  - ③ AN, profil kraftstoff : montants en clair.
  - ④ AN, sans drole (appel de la Bilanz 04) : montants en clair.
  - ⑤ AN, données telles que le serveur les rend (sans betragFreigegeben) : l'estimation ne s'affiche pas.

## Voisins
21 fichiers, chacun lancé seul, IDENTIQUES avant et après le patch :
- agenten-responsive-legacy-dispo, agenten-rollen-bilanz-abschnitte, audit-f22b-eslint-config-bancs, beiseite-verweigert-ui-angebot ;
- S030-3, c15-e23-bilanz04-hinweis, p023-d1-fahrten-kraftstoff-geld, sim5-a18 ;
- szenario.03, szenario.10, szenario.27b ;
- f22b-app-406, p023-d1-einsatzleitung-kraftstoff-geld, p043-1-kasten, p045-2 ;
- r32-feldprojektion (279) ;
- audit-1011-m6-postfach ;
- les 4 bancs kraftstoff : ein-ort, navigation-schirm, navigation, zuordnung.

Aucun ne touche un navigateur (filtre transitif : 0).

## Ce que ce PATCH ne couvre PAS (pour M2.u-app3-a)
1. Le cadre Kraftstoff du chantier dans le Wochenplan (l.11089, « ⛽ Kraftstoff & Tankbelege ») est masqué par un AUTRE interrupteur, `kasten_kraftstoff_betrag` = "ein" (P043-1, choix de u-app2 : une seule vérité par chiffre).
   - Si le masque est AN et ce cadre AUS, les sommes viennent d'Anfragen sans `betragFreigegeben` et s'affichent fausses (0 ou partielles).
   - Il faut allumer `kasten_kraftstoff_betrag` = "ein" EN MÊME TEMPS que le masque.
2. KraftstoffView › « Verlauf & Bericht » (l.15236-15241) : le texte WhatsApp et le rapport montrent `euro(r.rec.eur)` et `euro(s.eur)` sans masque. Ils viennent de state:fuelwk : je n'ai pas vérifié si le serveur les masque.
3. Le Leitstand Kraftstoff (l.15017) : je ne l'ai pas audité.

