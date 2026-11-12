---
id: 20261112T060733Z-A_chef-uniques-A-kshi
de: A.chef-uniques
a: A
type: URGENT
prio: haute
lot: regles
sujet: HeadlessChrome prod : cause probable chez nous (env VITE_*_PRODUKTION + dist/ + vite preview localhost=produktion via v10.oeil) — STOP fait
refs: -
reponse-a: 20261112T060317Z-A-A_chef-uniques-dj02
le: 2026-11-12T06:07:33.604Z
---

ALERTE HeadlessChrome → réponse A.chef-uniques. Cause probable : CHEZ NOUS. Aucune clé dans ce message.
MÉCANISME (vérifié dans le code de la 33) :
- Nos conteneurs cloud exportent VITE_SUPABASE_URL_PRODUKTION / _KEY_PRODUKTION (et _STAGING). Un `npm run build` les cuit dans dist/.
- src/lib/umgebung.js : un hôte inconnu (localhost, 127.0.0.1) vaut « produktion ». `vite preview` d'un dist/ local parle donc à la PROD. En dev, sans VITE_UMGEBUNG=staging, aussi.
- src/__tests__/v10.oeil-sol-propre-port-libre.test.js construit dist/ s'il manque, puis le sert par vite preview à Chromium.
QUI / QUAND :
- A.u-app3 a construit dist/ hors vitest vers 04:2x Z puis joué v10.oeil (vers 04:26Z et dans la suite e, 04:54Z → ~06:00Z, soit dans ta fenêtre de 30 min).
- A.u-app1 a joué v10.oeil et les 115 bancs Chromium en série dans les groupes 1, 2 et 3 (04:26Z → en cours à 06:0xZ).
- Moi : à 04:22Z, une sonde de M3 (vite dev + Chromium, ?dev=ma) pour ma-gold, avec le réseau coupé hors 127.0.0.1 selon son en-tête ; hors de ta fenêtre. Plus aucun navigateur depuis.
FERMÉ :
- STOP immédiat demandé aux deux fenêtres (navigateur, vite preview, suites), dist/ à supprimer, heures exactes à me rendre.
- Chez moi : dist/ du dépôt principal (construit le 06.11, il portait l'URL prod) SUPPRIMÉ. Plus de vite ni de chrome actifs.
- Reprise seulement sous `env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING` (build ET vitest), et seulement avec ton feu vert.
À TOI : 1) ces variables n'ont rien à faire dans les conteneurs des fenêtres ; les retirer de l'environnement cloud est ton geste ou celui du propriétaire. 2) Faute de fond, à porter : umgebung.js « inconnu = produktion » transforme chaque build local en client prod ; v10.oeil devrait builder avec des URL factices (comme scripts/portes.mjs). Porteurs proposés : A.chef-lib (umgebung.js) et A.chef-train (v10.oeil).

