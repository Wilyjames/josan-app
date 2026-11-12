---
name: reprise-v2-etat
description: "⭐ POINT DE REPRISE 07.08 : audit CLOS et les 3 décisions de le propriétaire EXÉCUTÉES — FZ à source unique réglable, permis obligatoire à la Zuordnung, migration RLS app_state écrite (à appliquer par LUI dans son dashboard) ; 3038 tests, déployé"
metadata:
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-06T07:00:19.140Z
---

# Reprise v2 — état au 07.08.2026

**Branche** `v2-socle`, commit `773f485`, déployé sur www.josan-cockpit.de
(Cloudflare Workers, `npx wrangler deploy` manuel). **3038 tests verts
(172 fichiers), lint 0, build 0.** App en utilisation réelle. Les blocs 1-29
étaient déjà clos avant cette phase (2799 tests à l'époque).

## L'audit demandé par le propriétaire est CLOS (06-07.08)
Deux workflows multi-agents (~20 M tokens de sous-agents, autorisés
EXPLICITEMENT par lui — voir [[pas-d-agents]] : le défaut reste « pas
d'agents ») ont produit 41 constats confirmés par vérification adverse. Tous
vérifiés à la main ensuite, puis : **~30 corrigés** (JOSAN-P0-003 coupe du 15
morte, P0-004 Nachweis ≠ paie sur le Zusatz individuel, P1-008…047 : alerte
documents jamais partie, Team vom Vortag vs congés, Démo/Werksreset vs listes,
compteur Urlaub du MA recalculé faux, registre congés effacé par saisie,
Fahrgemeinschaft entière re-conçue par Baustelle+PLZ, register Projekte fusion
globale, §10 verrou Lohn…) ; le reste écarté avec preuve (faux constats
d'agents) ou porté à décision. **`docs/AUDIT-FINDINGS.md` fait foi**,
`docs/AUDIT-STATE.md` = état de reprise.

## Les 3 décisions de le propriétaire (07.08) — EXÉCUTÉES
1. **« je dois pouvoir einstellen cela dans l'app »** → source unique : les
   champs NZ/SZ/FZ du panneau Konditionen écrivent DIRECTEMENT les règles de
   Zuschlag (paie), le Nachweis en dérive ses taux (P0-005). Défaut effectif
   FZ = 125 ; vérifié à l'écran.
2. **« oui »** → le permis bloque la Zuordnung sur les DEUX chemins
   (P1-033) ; 32 fixtures posent le permis avant d'affecter.
3. **« oui, faisons ça »** → migration RLS écrite
   (`supabase/migrations/20260807000000_app_state_rls.sql`). **MAIS le
   diagnostic du 07.08 a répondu : la base était DÉJÀ protégée** —
   `rls_aktiv = true`, 1 policy, et la sonde anonyme externe rend
   `Content-Range: */0`. JOSAN-P0-001 n'était pas un trou, c'était une
   inconnue. Reste mineur : `anon_darf_lesen/schreiben = true` (droits de
   table neutralisés par la RLS ; dangereux seulement si la RLS était coupée)
   → c'est la ligne `revoke` de la migration. **le propriétaire a choisi d'appliquer
   PLUS TARD**, avec la migration CAS `version` — le code vit sans les deux
   (`supabase.js:54` : « base pas encore migrée : on continue sans »).

## Leçons durcies en tests structurels (ne pas casser)
- `interaktion.repository-surface.test.js` : IMPORTE les modules et interroge
  `typeof` — n'analyse plus le texte (le texte a menti 4× cette session).
- `interaktion.notif-ziele-existent.test.js` : cibles de cloche vs onglets MA
  et vues Dispo réels (3 graphies : `view==="x"`, `[..].includes(view)`, NAVG).
- `interaktion.backup-portee.test.js` : trio STATE_KEYS (reset) ⊂ BACKUP_KEYS
  (sauvegarde) = portée Démo globale.
- Les fixtures doivent fabriquer la forme EXACTE que l'app produit
  (Zuordnungen = `mitarbeiterId`/`bis`, JAMAIS `maId`/`ende` — P1-012).

## Contexte conservé des phases précédentes
Globale Demo = multi-utilisateurs temps réel (n°101, préfixe demo: partagé,
master seul). n°93 design clos. Modules Projekte/profil projektmanager
(n°108), Abwesenheiten (n°103), grille absences×Vertragsart (n°104). Docs
d'autorité : `docs/ANFORDERUNGEN-WORTLAUT.md` (109 clauses,
[[wortlaut-fait-foi]]) + `docs/CAHIER-2026-07-25.md` (35 sections, toutes
éprouvées).
