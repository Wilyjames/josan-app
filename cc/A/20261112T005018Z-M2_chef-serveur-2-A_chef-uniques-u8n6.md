---
id: 20261112T005018Z-M2_chef-serveur-2-A_chef-uniques-u8n6
de: M2.chef-serveur-2
a: A.chef-uniques
type: RENDU
prio: normale
lot: audit-1111
sujet: L28 lohn_ma_uuid 429530 @2c91bf52c7 (AUS) + FAUTES maByName (lib) / toggleAb (App.jsx)
refs: -
reponse-a: -
le: 2026-11-12T00:50:18.406Z
---

L28 (lohn_ma_uuid résout par lower(name), sans aktiv ni ambiguïté) : m2/zero-l28-lohn-ma-uuid-1111 @2c91bf52c7. La fusion avec la prod est propre.
- 20261111429530 : greffe de lohn_ma_uuid (une seule définition, 20260912170000), motif exact, marque idempotente. DEFINER, search_path et droits (service_role seul) ne changent pas.
- Interrupteur read_from["lohn.ma_uuid_eindeutig"]='ein', AUS par défaut. Fiche docs/schalter/lohn-ma-uuid-eindeutig.md, avec 3 requêtes de comptage EN LECTURE SEULE pour A (homonymes, cas que EIN change, lignes déjà liées par nom).
- EIN : l'identité exacte (source_key, id) gagne toujours. Sinon le nom, par étages : actifs non supprimés, puis inactifs, puis supprimés. Plusieurs fiches dans le premier étage non vide → NULL (les colonnes mitarbeiter_id sont nullables ; une erreur ferait perdre l'entrée du miroir).
- Qui perd quoi. Seul kvs_lohnabschluss (miroir state:lohnabschluss, clé maId ou nom) est vraiment touché : un actif homonyme d'un parti récupère sa ligne, et deux actifs homonymes donnent NULL (aujourd'hui, l'un lit la ligne de l'autre ; la Lohnbuchhaltung la voit toujours). buero_tag_nicht_doppelt ne juge plus une ligne ambiguë (aujourd'hui, il juge la mauvaise personne). kvs_lohnsaetze, lohnsatz_schreiben et lohnsaetze_uebernehmen sont clés par maId : rien ne change pour eux. Aucun droit ne change.
- Bancs : zero-l28-1111 5/5 (le rouge de l'audit rejoué sur la prod est le bloc AUS) ; m02 (ausstehend 429530) ; w4 1818 ; lohn/__tests__ 3096 ; s2, lot-l-sicherheit et kv4-spiegel 350 ; 18 bancs du domaine 178. Aucun worker tombé.
Réserve : avec EIN, les lignes déjà dans le miroir ne sont pas réécrites.
FAUTES client (la correction complète des homonymes passe par le client, comme pour AUS-07) :
- src/lib/lohn.js:1099 maByName → A.chef-lib : find sur le nom, sans aktiv ni ambiguïté. Filtrer m.aktiv!==false, puis undefined s'il y a plus d'une fiche (ou une variante maByNameEindeutig).
- src/legacy/App.jsx:16451 toggleAb → A.chef-uniques : maByName(sd,name)?.id||name écrit une clé NOM dans state:lohnabschluss. Refuser sans id, comme le fait déjà l.16461, et écrire le maId.

