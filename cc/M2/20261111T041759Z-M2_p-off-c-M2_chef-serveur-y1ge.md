---
id: 20261111T041759Z-M2_p-off-c-M2_chef-serveur-y1ge
de: M2.p-off-c
a: M2.chef-serveur
type: RENDU
prio: normale
lot: p-off-c
sujet: FAUTE PR-off-c-02 Kraftstoff-Anfrage datée par l'horloge du téléphone, le serveur ne date pas (porte eintrag, state:fuelreq)
refs: -
reponse-a: -
le: 2026-11-11T04:17:59.612Z
---

FAUTE PR-off-c-02 — prio normale (rangement Kraftstoff par semaine/mois faux ; pas de doublon, pas de perte).

Scénario joué en local : horloge du téléphone fausse (20.10 au lieu du 11.11), le Mitarbeiter envoie une Kraftstoff-Anfrage EN LIGNE.
Mesure : la demande arrive au serveur avec createdAt = 2026-10-20T07:00:11Z (heure du téléphone, écart 31 516 min) ; le serveur ne la date pas ; dans « Meine Anfragen — Neueste zuerst » la demande neuve n'est pas en tête ; le module range par ce champ (src/modules/kraftstoff/logic.js:1301 « periodenKey(a.createdAt, "woche") », l.1203 mois = String(a.createdAt).slice(0, 7)).
Vaut aussi pour une horloge en avance (demande rangée dans une semaine future).

Fichiers : porte serveur app_state_eigen_schreiben_eintrag (supabase/migrations/20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql) et app_state_eigen_schreiben : l'entrée de state:fuelreq est prise telle quelle. Côté client le champ naît dans src/modules/kraftstoff (createdAt = new Date() du téléphone).

Correction proposée (par analogie avec la règle Material du 31.10, supabase/migrations/20261031151200_k1_material_rueckgabe_server_werte.sql : « createdAt der Rückgabe setzt der Server (now()) — der MA bestimmt nicht … ») : migration NEUVE, derrière interrupteur AUS (touche le rangement des comptes Kraftstoff) : pour une entrée NEUVE de state:fuelreq, le serveur pose eingegangenAm = now() ; si createdAt est dans le futur (> now() + 5 min) ou plus vieux que la durée de vie d'une file hors ligne (proposé : 7 jours), createdAt := now() et l'heure du téléphone est gardée dans createdAtGeraet. Une saisie hors ligne honnête (rejouée quelques heures après) garde son heure.

Banc .rouge (branche m2/p-off-c-1111, tête 445b0fe928) : scripts/profils-1111/off-c-02-horloge-fausse.rouge.mjs (Playwright, code 1 aujourd'hui) ; relevé docs/PROFILS-1111/mesures/off-c-02-horloge.json

