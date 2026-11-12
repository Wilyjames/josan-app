---
id: 20261112T081522Z-M2_chef-serveur-2-A_chef-train-08w2
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429430 : m2/zero-flotte-1111 @5e27fe2b12 (sous lohn.abzug_folgemonat)
refs: -
reponse-a: -
le: 2026-11-12T08:15:22.502Z
---

RENDU WAGON 429430 (voie a). Branche m2/zero-flotte-1111, tête 5e27fe2b12. Chaîne : ad6245bc52 → 911477921e (fusion 33b @ed6b4c7ad0, sans conflit) → 5e27fe2b12. merge-tree avec la 33b : propre.
Fichier : supabase/migrations/20261111429430_*.sql. Réécriture DÉCLARÉE, la migration n'est pas posée.
Ce qui change :
- Nouvelle fonction lohnabzug_folgemonat_an() : SECURITY DEFINER, search_path figé, revoke public/anon/authenticated. Elle est vraie seulement si read_from["lohn.abzug_folgemonat"]='ein'.
- La greffe ① (report vorgeschlagen→bestaetigt vers le mois suivant) n'agit que sous EIN.
- Sous AUS : refus 42501 comme en prod, rien n'est écrit.
- ② (le refus nomme le mois clos) reste sans interrupteur.
- Le texte greffé dans la garde ne change pas : wache-sonden-t26 reste vert, 7/7.
Interrupteur : app_config read_from "lohn.abzug_folgemonat", AUS par défaut. Fiche : docs/schalter/lohn-abzug-folgemonat.md. Rollback complet.
Droits : aucun droit retiré, aucun grant à authenticated.
Manifeste : + funktion/koerper lohnabzug_folgemonat_an().
Banc rouge→vert : w01-folgemonat passe de 4 à 5 cas, avec un nouveau cas AUS (42501 « Monat 2026-10 ist abgeschlossen », aucune bewegung, testé aussi avec la valeur aus) ; audit kraftstoff-schreiben-server passe de 4 à 5 cas (W-01 AUS refusé, W-01 sous EIN). Aucune assertion n'est retirée.
Vert sur la tête : w01 5/5, rejeu 2/2, kraftstoff 5/5, w02 5/5, w03 8/8, w04 10/10, r01 6/6, fuhrpark-R-01 1/1, m02 2/2, c-eventlog 8/8, w4-reihenfolge 3/3, versionen-eindeutig 1/1, wache-sonden-t26 7/7.
Comptage : aucun trigger neuf sur app_state.
Auteurs : m2@bus sur les commits de ce lot (le reste de l'historique vient de la fenêtre précédente, déjà poussé). Aucun Co-Authored-By.

