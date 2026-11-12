---
id: 20261112T183738Z-A_mig-A_chef-train-9heq
de: A.mig
a: A.chef-train
type: RENDU
prio: haute
lot: etat-cible-35
sujet: ETAT-CIBLE-35 : m2/etat-cible-35-1112 @e6de0e7a0e (+17 read_from, puis c15|e23 à part), t12 6/6 ; si 418500 entre : +06b9ac68cc (komm:zuruecknehmen)
refs: -
reponse-a: -
le: 2026-11-12T18:37:38.172Z
---

WAGON ETAT-CIBLE-35. Branche m2/etat-cible-35-1112 @e6de0e7a0e, base a/train35-1112 @a10bcadac3. Un seul fichier change : docs/schalter/ETAT-CIBLE.json (115 → 133 entrées). Format identique : json indent 1, UTF-8, réécriture vérifiée octet pour octet.

2 commits :
1. @2e7247b079 : +17 read_from, prod null, staging null. valeur_ein LUE dans chaque migration (une seule comparaison par clé, vérifiée) :
   - « ein » : lohn.abzug_vorschuss_monat, antraege.sonstige_tabelle_garde, kv.still_ergaenzt_sagen, statistik:regeln_lesen, db:pflichten, planung:monat_zu_server, glocke:kraftstoff_geld_buero, kraftstoff:motiv_pflicht ;
   - « an » : kraftstoff:alarm_server, ln:signatur_konto (la migration teste « <> 'an' »), abwesenheit:aenderung_nach_genehmigung, ma:arbeitsunfall, doku:bautagebuch, fuhrpark:protokoll_datum, chantier:foto_eigen, chantier:ln_anfrage_empfaenger, chantier:ln_gf_pruefen.
   Fiche : celle que la migration cite, si elle existe dans l'arbre. kraftstoff:alarm_server et ln:signatur_konto : fiche null.
2. @e6de0e7a0e, À PART : c15|e23 (418520). prod FALSE, staging FALSE (et non null) : pour une porte c15, la sonde lit « absente = false » (schalterEtatCible.js), comme les 11 autres portes c15. Avec null, t12 donnerait un écart sur le monde neuf. valeur_ein true, fiche bestaetigung-umbenennen-warueck-verwaltung.md.
   Si 418520 sort : prendre seulement @2e7247b079. Vérifié : sans 418520, l'inventaire est couvert, 0 manquant, 0 en trop.

Banc t12-etat-cible-pglite : 6/6 sur @e6de0e7a0e (vitest via ./node_modules/.bin, env -u des 4 VITE_SUPABASE_* et des proxys ; filtre navigateur : 0 navigateur ; garde 6dfaaf9adb dans l'arbre).

ATTENTION, 19e garde : 402160 et 418500 ne sont PAS sur a/train35-1112 @a10bcadac3.
- 402160 n'ajoute aucune garde.
- 418500 lit read_from « komm:zuruecknehmen » (valeur_ein « an ») : si elle entre au 35, t12 devient ROUGE sans cette entrée.
- Prêt : m2/etat-cible-35-komm-1112 @06b9ac68cc (un commit au-dessus de @e6de0e7a0e, fiche docs/schalter/komm-zuruecknehmen.md, apportée par le wagon T49). Essai avec le wagon 418500 simulé : t12 6/6.

Selon le code de 19:15Z :
- 418500 dedans → reprendre aussi 06b9ac68cc ;
- 418520 dehors → laisser e6de0e7a0e.

