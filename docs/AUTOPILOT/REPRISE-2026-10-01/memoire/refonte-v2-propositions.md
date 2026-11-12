---
name: refonte-v2-propositions
description: "Résultat de l'audit multi-agents du 17.07.2026 — trous du concept, améliorations proposées, bonus, 10 questions à trancher, noms de profils proposés (en attente des décisions de le propriétaire)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 808717cc-176c-4494-a6b9-0982dc2e6c79
---

# Propositions issues de l'audit concept du 17.07.2026

Audit : 6 lecteurs code + 6 lentilles d'idéation + synthèse (62 idées consolidées). Complète [[refonte-v2-anforderungen]].

## Constat technique majeur (cartographie)
- Toute l'app vit dans **un seul App.jsx (~4790 lignes)** ; persistance = **une table KV Supabase `app_state`** (blobs JSON par clé) via `window.storage`, repli localStorage, mode démo.
- **Pas de vraies tables métier, pas de RLS par domaine** : les droits (DISPO_ALLOW etc.) ne sont que des masques d'affichage React — tout compte authentifié peut lire/écrire n'importe quelle clé (y compris Löhne).
- **Realtime naïf** : un seul channel qui fait tout recharger à chaque écriture → O(N²) à 200 Mitarbeiter. La refonte doit éclater app_state en tables métier + realtime ciblé + event log (Verlauf).

## Trous du concept identifiés (à trancher par le propriétaire)
1. Deadline de Bestätigung + comportement à expiration.
2. Règle de priorité conflit app↔WhatsApp (horodatage, trace).
3. Tankbeleg jamais uploadé (blocage après X jours ?) / Beleg > montant envoyé (remboursement ?).
4. Document Voraussetzung qui expire en cours de semaine déjà bestätigt.
5. Rechnung groupée multi-chantiers, Storno, avoirs, factures partielles.
6. Boucle de rejet LN sans fin — nombre max de rejets avant escalade ; facturer sans LN ?
7. Presence posée après Bestätigung (Urlaub après confirmation) — qui tranche.
8. Notation Mitarbeiter : critères, visibilité, DSGVO/droit du travail allemand.
9. Heures/Lohn d'un MA qui a travaillé mais jamais confirmé dans l'app.
10. Migration des données existantes vs démarrage à vide.

## Améliorations proposées retenues dans la synthèse
- **Planification** : tri-état vert/orange/rouge + relances escaladantes + vue « qui n'a pas répondu » ; compteur de charge (heures cumulées, alerte ArbZG) ; alertes documents J-30/J-7 avant blocage ; saisie retour WhatsApp en 1 clic validée par l'Einsatzleiter ; bandeau Stellungnahme à la planification ; **Bestätigung versionnée** (toute modif d'un Schicht après confirmation invalide la confirmation).
- **Kraftstoff** : montant proposé vs freigegeben toujours visibles ; consommation par véhicule réel du Fuhrpark (pas juste Auto/Bus) ; compte-solde transparent visible par le MA ; file des Belege manquants avec statuts (eingereicht→freigegeben→Beleg erhalten→abgeschlossen) ; chat live attaché à la transaction.
- **LN & RE** : file de travail unique « Baustellen ohne LN/RE » avec toutes les actions ; rapprochement Rechnung semi-auto (Vorschlag + validation) ; motifs de rejet LN standardisés → stats qualité par Sakra.
- **Communication** : chat par Schicht à cycle de vie automatique (créé à la planif, archivé à la clôture) ; centre de notifications unifié (une cloche, priorités, accusés de lecture) ; appels v1 = liens tel:/WhatsApp, v2 = WebRTC si besoin confirmé ; canal groupe Sakras avec messages épinglés.
- **Rôles** : matrice de droits par colonne du planning + journal des changements de droits ; dossier véhicule complet avec rappels TÜV J-60/J-30 ; registre documentaire par fonction pilotant le blocage de planification ; audit trail global filtrable/exportable.
- **Données** : architecture événementielle (chaque action = événement → tableaux, coûts, notifs, stats) ; agrégats précalculés Tag/Woche/Monat/Jahr ; todo intelligent généré depuis les anomalies.
- **Exports** : gabarit premium unique (logo, typo, en-têtes) ; export Lohn compatible Steuerberater/DATEV ; rapport rentabilité par chantier automatique.

## Bonus proposés
Note de fiabilité objective (auto-calculée) ; PWA hors-ligne (zones blanches) ; digest matinal Chefin/GF ; OCR des Tankbelege ; prévision carburant hebdo ; checklist onboarding auto ; Baustellen-Postfach (tout le dossier d'un chantier au même endroit) ; check-in « je suis sur place » sans GPS ; signature électronique du LN sur place par le Bauleiter DB.

## Noms proposés
- Profil admin RH+véhicules : **Verwaltung** (recommandé), Personalbüro, Innendienst.
- Chef d'équipe : **Teamleiter/Teamleitung** (recommandé), Dispo-Leiter, Koordinator.

## Décisions de le propriétaire (17.07.2026)
**Retenu :**
- Design : site aussi beau/moderne/professionnel qu'un site très moderne — exigence forte.
- Planification : Bestätigung versionnée (modif après confirmation → coche saute, re-confirmation) ; relances escaladantes auto + vue « qui n'a pas répondu » avec relance groupée ; alertes documents J-30/J-7.
- Communication : chat par Schicht à cycle de vie automatique ; cloche de notifications unifiée (priorités + accusés de lecture).
- Exports : gabarit premium unique ; export Lohn compatible **DATEV et PDF** pour le Steuerberater.
- **PWA hors-ligne** (zones blanches).
- Bonus retenus : digest matinal Chefin/GF ; note de fiabilité objective ; prévision carburant hebdo ; Baustellen-Postfach ; check-in « je suis sur place » sans GPS.
- Noms : **Verwaltung** (admin RH+véhicules) et **Teamleiter** (chef d'équipe).

**Non retenus (pas mentionnés dans sa sélection) :** signature électronique LN, appels WebRTC v2 explicites, consommation par véhicule réel (le propriétaire garde Auto/Bus programmable du cahier des charges initial — à re-proposer éventuellement à l'implémentation).
- **OCR des Tankbelege : réintégré le 17.07.2026** — lecture automatique du montant sur la photo, mais **uniquement en Vorschlag validé par le gestionnaire Kraftstoff** (jamais auto-appliqué). Inscrit au PLAN-V2.md §2.3 + phase P3.

## Décisions finales (17.07.2026, via questionnaire)
- **Migration : migrer l'existant** — toutes les données actuelles reprises dans la v2.
- **Rechnung : cas simple auto (1 RE = 1 Baustelle) + file manuelle** pour multi-chantiers/Storno/avoirs.
- **Note Mitarbeiter visible par : Dispo + direction** (Einsatzplaner/-leiter, Teamleiter, GF, Admin, Chefin) — pas par le Mitarbeiter.
- **Tankbeleg manquant : rappel après délai** (corrigé par le propriétaire le 17.07.2026) — relances automatiques après un délai configurable, **pas de blocage automatique** ; le gestionnaire Kraftstoff décide au cas par cas.

## Défauts proposés (acceptés sauf objection future)
- Deadline Bestätigung : 24 h configurable → rappel → escalade Einsatzplaner.
- Conflit app↔WhatsApp : décision la plus récente horodatée fait foi, validation Einsatzleiter obligatoire avant écriture.
- Doc expirant en semaine confirmée : alerte Einsatzplaner + Verwaltung, décision manuelle (pas d'annulation auto).
- Boucle rejet LN : escalade Teamleiter après 2 rejets (configurable).
- Urlaub après Bestätigung : Schicht → pendeln + notif + documentation du Fall.
- Beleg > montant envoyé : différence en faveur du MA, tracée ; gestionnaire décide (remboursement ou crédit).

## Statut
- 17.07.2026 : concept validé, toutes les questions structurantes tranchées.
- 17.07.2026 : **Plan directeur v1.0 écrit dans le dépôt : `C:/Users/wilfr/josan-app/PLAN-V2.md`** (document de référence unique — schéma de données, RLS/14 profils, frontend strangler-fig + design tokens, notifications/pg_cron, migration KV→tables par domaine en double-écriture, phasage P0–P8 sur 5–6 mois). Produit par workflow 3 architectes + critique de couverture (15 manques, 10 contradictions corrigés). Décisions techniques clés : tables `zuweisungen`/`event_log`, Realtime Broadcast privé (jamais postgres_changes), Chefin = rôle geschaeftsfuehrung, Sakra = fonction dérivée pas un rôle, RPC `woche_bestaetigen`, fichiers → Storage/R2, gate DSGVO avant P5, passage Supabase Pro dès P2.
- En attente : validation du plan et du phasage par le propriétaire avant de démarrer P0 (staging + socle strangler-fig).
