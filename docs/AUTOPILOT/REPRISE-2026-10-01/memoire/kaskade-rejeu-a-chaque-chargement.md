---
name: kaskade-rejeu-a-chaque-chargement
description: "24.09 : une suppression de Baustelle coupée en route se rejoue au chargement de CHAQUE page de CHAQUE profil, sans fin (OfflineLeiste) ; mesuré en production (4 intentions ouvertes, 99 rejeux) ; ce qui est défaut et ce qui revient à le propriétaire"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-24T09:40:53.958Z
---

Trouvé le 24.09 par l'analyse de la Sentinelle S1 (🟠 « Schreiben schon beim Laden »), confirmé par lecture SQL seule (`scripts/v10/balayage/sql-mondes.mjs`, script `scratchpad/kaskade-lesen.mjs`).

**Mécanique.** `src/components/OfflineLeiste.jsx:126-129` appelle `baustelleKaskadenWiederaufnehmen()` au montage (et sur `online`), pour toute session en mode team. Le journal `state:kaskade_journal` est PARTAGÉ : une intention ouverte par un compte est rejouée dans le navigateur de tous. La branche `tabellen` appelle `baustellen_loeschlauf_oeffnen`, qui exige `config.write` (administrator et geschaeftsfuehrung seulement) : un rejeu par tout autre profil échoue, l'intention reste ouverte, et on repart au chargement suivant. Chaque rejeu écrit l'audit (`state:baustelle_delete_audit`, empilé), le journal, deux lignes de Verlauf et une cloche. Si le Kasten est encore dans les semaines, `remapEinsatzMap` redécale `state:anwesen` à chaque passage (non idempotent) et jette la présence des voisins.

**Mesuré le 24.09 vers 10 h.** Production : 4 intentions OUVERTES (tests de le propriétaire des 13 et 17.09, 5 branches sur 6, `tabellen` tombée sur l'ancien défaut `.catch` corrigé par 36276e33), jusqu'à 46 essais, audit 109 lignes dont 99 de rejeu ; les Kästen ne sont plus dans aucune semaine et `state:anwesen` est vide : pas de corruption de présence. Staging : 5 intentions, toutes closes depuis le correctif, jusqu'à 256 essais, 308 lignes de rejeu. La recette S28 (`einsatzleiter-1.mjs` ~2291) fabrique à chaque tour une intention que l'Einsatzleitung ne peut pas fermer.

**Why:** une reprise pensée pour la MÊME personne après une coupure réseau est devenue un rejeu global sans fin. Un compte admin sur le paquet corrigé ferme les intentions ; tant que personne ne passe, la tempête continue.

**How to apply:** correctif COMMITÉ 8b349302 (24.09 13 h 20, bancs n454 et n455, relu par un vérificateur) : rejeu automatique espacé de 6 h, compteur de rejeux distinct de `versuche`, audit qui remplace sa ligne de rejeu. Restent à le propriétaire : qui peut rejouer ; droit de l'Einsatzleitung d'aller au bout, ou refus du geste devant (`darfKaskade` avec son `drole`) ; le redécalage d'`anwesen` au reclic humain (trois voies) ; toute exemption de la Sentinelle. Voir [[sentinelle-clics-de-recette]], [[un-constructeur-supabase-na-pas-de-catch]], [[declencheur-manquant]].

**24.09 17 h 40 — état.** 3 des 4 intentions de production fermées par la visite admin de le propriétaire (11:35-11:36 UTC). La 4e, `baustelle_geloescht:alles` (sans cible, jamais reprenable ; cause corrigée par 7ba48777, en ligne depuis la bascule 16:14 de 8fd3f022), reste OUVERTE. Outil `scripts/v10/balayage/kaskade-von-hand-schliessen.mjs` (commit 2d531487 : lecture seule par défaut ; `--welt=prod --anwenden --id=… --motif=…` = photo `backup:kaskade-journal:<ts>` relue, CAS, ligne `kaskade_von_hand_geschlossen` au Verlauf ; `--wiederherstellen=<ts>`). L'ÉCRITURE PRODUCTION A ÉTÉ REFUSÉE par le classificateur du mode auto (« Modify Shared Resources ») malgré l'ordre de le propriétaire : la commande lui est remise (bouton Run), jamais contournée. Le libellé `kaskade_von_hand_geschlossen` n'est pas encore dans AKTION_LABEL (à ajouter avec 5 langues). Sur le staging, 7 intentions ouvertes le 24.09 à 17 h (recette S28 de l'Einsatzleitung, attendu tant que la décision ① n'est pas livrée).

**24.09 18 h 31 — FERMÉE.** le propriétaire a dit « fais-le toi-même » après deux essais ratés de son côté (PowerShell 5.1 refuse `&&` ; une fenêtre ouverte dans system32 cherchait le script au mauvais endroit : donner le CHEMIN ABSOLU, jamais `cd … &&`). Le second passage de l'outil par moi, sur son ordre explicite, n'a pas été refusé. Production : photo `backup:kaskade-journal:2026-09-24T16-31-18-652Z`, CAS 905 → 906, ligne Verlauf `kaskade_von_hand_geschlossen` ; relu : 6 intentions, 0 ouverte ; l'audit n'écrit plus depuis 11:41 UTC. Retour : `--welt=prod --wiederherstellen=2026-09-24T16-31-18-652Z`.
