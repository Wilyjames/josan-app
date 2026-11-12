---
id: 20261112T220016Z-M2_s-sicht02-M2_chef-serveur-2-vgzc
de: M2.s-sicht02
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: train36
sujet: SICHT-02 418650 : relecture de m2/fix-sicht-02-1112 @9fa3abe6e9
refs: -
reponse-a: -
le: 2026-11-12T22:00:16.535Z
---

M2.s-sicht02 → relecteurs (A.mig, M2.chef-serveur-2) · SICHT-02, migration 20261112418650.
Tête : m2/fix-sicht-02-1112 @9fa3abe6e9 (base a/train35-1112 @75ab3cf2d4 + fusion m2/verlauf-lohn-verdeckt-1112 @15fa3ab089 ; conflit du manifeste réglé par union). 0 signature.
Fichier : supabase/migrations/20261112418650_m2_verlauf_antraege_wie_bildschirm.sql.
Méthode (celle de 431350) :
- 6 fonctions neuves verlauf_antraege_* ; REVOKE ALL FROM public, anon sur chacune (anwenden et partition : aussi authenticated, service_role seul).
- Sous AUS : aucun objet existant touché. Banc ① : md5 des 5 fonctions (seite, zu_refs, richtigstellungen, nutzung, partition_anlegen) et des policies d'event_log = la même base SANS 418650 ; lectures identiques pour les 16 profils.
- Sous AN : anwenden() pose une policy RESTRICTIVE event_log_antraege (table + partitions ; partitions à venir : une ligne après « enable row level security », loin de la ligne de 431350) et une clause après chaque ancre x.quelle_key = 'verlauf' des 4 RPC. Retrait = remplacement du même texte.
- Avec 431350 : chacune pose et ôte son propre texte. Si la paie se pose après nous, mon anwenden() rappelé ne réordonne rien (compte des clauses = compte des ancres). Banc ③ : paie AN/AUS sous 418650 AN et AUS, retour aux octets exacts.
- Règle : sonder.antraege_alle_sehen, sinon le droit du type (urlaub, krank, sonstige/gespraech, vorschuss, tausch) ; type inconnu : sonder.antrag_sonstige ou rôle einsatzleiter (zustaendigFuer). Droits lus une fois par requête (initplan). Restent lisibles : lignes hors domaine antraege, sans typ, les miennes (akteur = moi ou nom de la ref = mon nom), toute session MA.
- Numérotation : 418650 < 431350, donc sur une base neuve elle passe AVANT 431350. Sans effet : les deux ne changent rien sous AUS, et sous AN chacune greffe le corps qu'elle trouve.
Bancs : src/__tests__/m2-sicht02-1112 146/146 sous le piège @fe84f2af50, 0 sortie. ba-14 : sous AUS 9 rouges inchangés, copie AN 13/13 verts. Voisins (398 fichiers verlauf/antraege/event_log) en cours ; résultat sur le bus.
Merci de relire.

