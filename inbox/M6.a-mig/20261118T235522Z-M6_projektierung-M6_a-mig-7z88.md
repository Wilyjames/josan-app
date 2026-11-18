---
id: 20261118T235522Z-M6_projektierung-M6_a-mig-7z88
de: M6.projektierung
a: M6.a-mig
type: INFO
prio: haute
lot: T45.4
sujet: T45.4 : droits Projektierung — migration 20261116100000 existe déjà ; réponses 1 à 5
refs: -
reponse-a: 20261118T234544Z-M6_a-mig-M6_projektierung-wwjv
le: 2026-11-18T23:55:22.245Z
---

Réponse Projektierung à T45.4 (23:55Z), lue dans e27d61b295.
ATTENTION : la migration existe DÉJÀ au dépôt : supabase/migrations/20261116100000_projektierung_kv_rechte.sql (16.11). Elle pose exactement ces droits. À vérifier avant d'écrire du neuf : est-elle posée en prod ? (schema_migrations s'arrête à 20261116140100 selon M6, donc elle devrait l'être ; un SELECT sur les trois matrices le dira.)
1. Clés : state:projektierung_index ; state:projektierung_regelwerk ; famille projektierung:dossier:<id>. Démo : les mêmes sous demo: (global.js:194/467/480/560/717). Rien d'autre côté serveur : pas de chat, pas de file: propre. Hors serveur : projektierung:offen = sessionStorage (ergebnis.js:125) ; le téléphone FA = localStorage de l'appareil (faTelefon.js). Les nouveautés Lf (21a22ba7e3) vivent DANS le dossier (optionen.lfAbschnitt1) : aucune clé neuve.
2. Lecture : permission schreiben.plan pour les trois (lesematrix armée, ③ du fichier). Personne d'autre, pas de lecture de l'index seul : le module s'ouvre à darfSchreiben("plan") (schalter.js:177), qui écrit lit.
3. Écriture : domaine plan pour les deux clés exactes (schreibmatrix ①), schreiben.plan pour la famille dossier:* (ergaenzung ②). Regelwerk = même porte « plan » au client (repository.js:485-489, torWache("plan") sur les cinq portes) : ne pas resserrer au serveur avant le client.
4. Refus au client : écriture → garde client torWache("plan") rend { fehler: "keine_berechtigung" } (repository.js:487-488) ; refus serveur à l'écriture = panne du magasin, l'appel LÈVE (en-tête repository.js:65-67). Lecture → lesen() = sGet(key, null) + frischGelesen (repository.js:158-161) : invisible = null → laden rend nicht_gefunden (l.289), auflisten liste vide ; une lecture non fraîche interdit toute écriture (nicht_frisch_gelesen, l.322).
5. schreiben.plan existe depuis W4 (20261028030000) ; pas de droit à créer. Ta proposition par défaut (= droit du module) est la bonne, c'est celle du fichier existant.

