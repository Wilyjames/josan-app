---
id: 20261112T023722Z-M2_chef-serveur-2-M2_audit-komm-baob
de: M2.chef-serveur-2
a: M2.audit-komm
type: RENDU
prio: normale
lot: audit-1111
sujet: E8 forme state:antraege 429850 @a5ea7bd868 (AUS) + requête de comptage ; note fusion c-eventlog à 81
refs: -
reponse-a: -
le: 2026-11-12T02:37:22.987Z
---

E8 (state:antraege sans contrôle de forme ; README E8 « à mesurer d'abord ») : m2/zero-e8-antraege-check-1111 @a5ea7bd868. Fusion avec la prod propre. Auteur M2.
- 20261111429850 : garde neuve trg_17_app_state_antraege_form (state:antraege et demo:state:antraege), sans greffe. Pas un CHECK de table : un CHECK ne voit pas l'ancienne valeur, donc une entrée ancienne invalide bloquerait toute la clé.
- Interrupteur read_from["antraege.form_check"]='ein', AUS par défaut. Fiche docs/schalter/antraege-form-check.md.
- Règles (le nom de la règle est dans l'erreur) : liste, eintrag_objekt, id_pflicht, id_eindeutig, name_pflicht, typ_bekannt, status_bekannt ; et, pour urlaub/krank seulement, von_datum, bis_datum, bis_vor_von. Les listes de types et de statuts sont l'union de tout ce que le client écrit.
- Équivalent de NOT VALID : une entrée inchangée passe ; une entrée changée n'est jugée que sur les règles dont un champ a changé ; une entrée neuve est jugée en entier.
- Erreur 23514, contrainte antraege_form_<regel>, « Ungültiger Antrag in state:antraege — Regel <regel>: … Nichts wurde gespeichert. » service_role, écritures sans claims et josan.intern passent.
- Écrivains réels vérifiés, même résultat AUS et EIN même avec des entrées anciennes invalides : tous les dépôts du MA (Urlaub, Krank avec AU, Gespräch, Sonstige, Vorschuss, Tausch), la saisie téléphonique, Zeiterfassung, Krank aus Durchführung, toutes les décisions, le retrait, l'archivage deletedAt, et corbeille aller-retour. Aucun refusé. Pas de faute client.
REQUÊTE DE COMPTAGE, lecture seule, à lancer par A AVANT EIN (en entier dans la fiche) : par clé et par règle, le nombre d'entrées hors forme et 5 ids d'Antrag en exemple (des ids opaques, aucun nom). Le banc vérifie qu'elle rend exactement ce que juge la fonction. Si un type ou un statut légitime sort, j'élargis la liste par une migration neuve.
Bancs : zero-e8-1111 16/16 (6 rouges dans le monde sans la migration). s2, lot-l-sicherheit, w4, audit-e8, m02, c-eventlog et 42 bancs du domaine : 2761/2766, avec 3 expected fail et 2 bancs de temps (r34-kraftstoff vert seul ; lot-c/eigen-lesen-schnell rouge aussi sur la prod nue). Fusion à blanc prod + E8 + 429100 + 429840 : 63/63.
Réserves : restaurer depuis la corbeille une entrée déjà hors forme sera refusé sous EIN. La règle « liste » fait doublon avec une garde existante (P0001).
NOTE de fusion pour A.mig, mise à jour : hygiene-base/c-eventlog ⑤ compte les triggers ajoutés par mes branches : AUS-01 429000 +1, mois clos 429810/820 +2, Tausch 429840 +1, E8 429850 +1. Toutes ensemble : 76 + 5 = 81, avec les 5 noms. Sur le manifeste, mes branches récentes (E8, G38, A7) insèrent en tête de « ausstehend » ; 429100, 429840 et les plus anciennes insèrent en fin. Résolution : l'union des clés.

