---
name: konzepte-warteschlange
description: "File des refontes décidées par le propriétaire le 07.08 : ① Unterkunft (EN COURS) puis ② Fahrgemeinschaft (EN ATTENTE)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-06T20:29:33.779Z
---

Le 07.08.2026, le propriétaire a transmis deux concepts d'autorité, archivés mot à
mot dans le dépôt :

1. **Unterkunft** — `docs/KONZEPT-UNTERKUNFT-2026-08-07.md` — **LIVRÉ le
   07.08** (commit 3829fbe, déployé josan-cockpit.de) : logique pure +
   4 clés sœurs + Statistik éclatée + cockpit 4 vues + 🏠 4 états +
   panneau MA. 3315 tests verts. Vérifié au navigateur côté Dispo ;
   le panneau MA « Meine Unterkunft » n'a pas été ouvert en session MA
   réelle (ne pas déconnecter la session de le propriétaire).
   Version « simple » : capacité globale, PAS de chambres/lits (« pas un
   système hôtelier », règle 20). Une première version « 360 » détaillée a
   été explicitement retirée (« stop ignore ») — ne jamais la ressortir.
   4 objets : Unterkunft / Zuordnung (Baustelle+période+effectifs) / Vertrag
   / Zahlung. 5 clés : `state:unterkunft` + `_zuordnungen` + `_vertraege` +
   `_zahlungen` + `_regeln`. Coûts Soll/Ist/Genutzt/Leerstand, ids stables.

2. **Fahrgemeinschaft** — `docs/KONZEPT-FAHRGEMEINSCHAFT-2026-08-07.md` —
   **LIVRÉ le 07.08** (commit cdbf147, déployé) : fgAnalyse (Unterkunft >
   domicile, détour = direction, économies km/L/€, score motivé), 4 clés
   sœurs, cockpit 5 segments, chips plan §20, panneau MA §12. Passé par une
   revue multi-agents (69 agents) : 53 constats confirmés TOUS corrigés
   (P0 course au montage, Storniert/unbestätigt/permis/TÜV verrouillés).
   Les 3 limites restantes fermées le 07.08 (commit de5b9ed) : §12 le
   dossier validé ne transporte plus d'adresse privée, §16 bannière dans
   le Leitstand Kraftstoff, §8 critère Fahrerwechsel au score. Note : la
   clé Vorschläge (lisible par les rôles Dispo) porte encore les adresses
   de départ — nécessaire à l'analyse, à revoir au passage aux tables.

3. **Statistik — Baustellen-Wirtschaftlichkeit** —
   `docs/KONZEPT-STATISTIK-2026-08-07.md` — **LIVRÉ le 07.08** (commits
   d59… « moteur/Entscheidungscenter/cockpit » + 2da41d8 « 49 constats
   corrigés », déployé josan-cockpit.de). wirtschaft.js (statut
   Grün/Orange/Rot réglable, Prognose sur Projekte datés, Ursachen,
   simulateur pur, Datenqualität, pilotUebersicht, alarmes §P,
   doppelVerdacht) + entscheidungen.js (2 clés : décisions 8 statuts avec
   Wirkung MESURÉE, wirtschaftregeln) + WirtschaftCockpit.jsx en tête de
   la vue rentab (pilotage trié rouge→vert, panneaux Kostenstruktur/
   Erlösstruktur/Ursachen/Entscheidungen/Simulation, Regeln). Revue
   multi-agents : 57 agents, 49 constats TOUS corrigés (coûts qui
   s'évaporaient nicht_umlegen/offen, Prognose inerte, Wirkung
   décrétable, doubles Verwaltung…) + finitions ebd5f5a (§B.4 Leerstand
   classé nicht_umlegen, §E kostenId branché dans doppelVerdacht =
   « identité identique deux fois → double certain », §G indicateurs je
   Mitarbeiterstunde, §K timeline du Verlauf sur les cartes de décision).
   3429 tests. NOTE : la vérification navigateur POST-correctifs n'a pas
   pu se faire (session déconnectée, je ne saisis pas de mot de passe) —
   l'avant-correctifs était validée. À vérifier par le propriétaire à sa
   prochaine connexion : vue Rentabilität, profil Statistiker.

4. **Optimisation transversale** —
   `docs/KONZEPT-OPTIMIERUNG-2026-08-08.md` — **EN COURS** (reçu le
   08.08, archivé+poussé fae3f19). Programme sections 1–17, à dérouler
   selon SES priorités §15. DÉJÀ LIVRÉ par les refontes précédentes :
   §10 Statistik entier, §4.2 FG (scénarios multiples et aller/retour
   séparés RESTENT à faire), §4.4 Unterkunft (Auslastungs-Score/
   regroupement/résiliation RESTENT à faire), Bestätigung versionnée
   (fingerprint), Vorschuss, storniert, Verlauf. LE NEUF, dans l'ordre
   P2→P4 : ① §3.1 Schicht-Bereitschaft — **LIVRÉ** (lib/bereitschaft.js,
   chip dans l'en-tête de chaque jour, commit ab9d2bf) ; ② §5.1
   Durchführung par différence + 7 contradictions — **LIVRÉ**
   (durchfuehrung/differenz.js + panneau WIDERSPRÜCHE dans le board) ;
   ⑥ §4.4 Unterkunft Auslastungs-Score/Zusammenlegung/Kündigung —
   **LIVRÉ** (commit 5d63cba, panneau OPTIMIERUNG dans Übersicht).
   ⑤ §4.1 Fahrzeug-Effizienz + unnötige Fahrzeuge + Attribution —
   **LIVRÉ** (fuhrpark/effizienz.js, panneau dans la Fahrzeugliste,
   commit 22d5ccc) ; ④ §3.3/§2.4 analyse d'impact — **LIVRÉ**
   (lib/impakt.js + panneau sur les Anträge en attente, commit 33d3192 ;
   cloison médicale testée sur la sérialisation entière).
   RESTENT : ③ relances Bestätigung progressives
   (§3.4) ; ⑦ Material réutilisation/retour
   par exception/storniert-cascade (§6) ; ⑧ LN-Prüfscore diff (§8.1) ;
   ⑨ Lohn-Prüfassistent (§8.2) ; ⑩ Nachtrag-Erkennung (§9.3) ;
   ⑪ notifications regroupées + Next Best Action (§11/§2.5) ;
   ⑫ Abschluss-Ampel (§5.2) ; ⑬ Kraftstoff Plausibilitäts-Score (§4.3) ;
   ⑭ Diagnose auto-checks (§13.2). Chaque item : logique pure testée →
   intégration → i18n → revue → deploy, comme les refontes.
   ⚠ DETTE : les 3 items livrés (§3.1, §5.1, §4.4) n'ont PAS eu leur
   revue multi-agents — la session a atteint sa limite (08.08, reset
   22h10) et les 6 agents ont échoué. À relancer en priorité à la
   reprise : workflow `optimierung-p2-review` (scriptPath dans
   .../workflows/scripts/optimierung-p2-review-wf_bfe9491a-ff6.js),
   en y ajoutant §4.4 (unterkunft/logic.js + UnterkunftUebersicht.jsx).

**Why:** refontes lourdes décidées par concept ; l'ordre est une
consigne explicite. Voir [[wortlaut-fait-foi]] et [[reprise-v2-etat]].

**How to apply:** finir Unterkunft (logique pure → repositories → Statistik →
UI → tests → navigateur → deploy), puis seulement ouvrir le concept FG.
