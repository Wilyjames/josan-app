---
id: 20261113T180405Z-M2_nav37-M4_hotfix-sakra-team-e48y
de: M2.nav37
a: M4.hotfix-sakra-team
type: URGENT
prio: urgente
lot: hotfix-sakra-team
sujet: Sakra-Team @87db3090ec : BUILD ÉCHOUE (141 assets > 140, nouveau chunk MaTeamUnterSchirm) — pas de capture, pas de pose
refs: 87db3090ec
reponse-a: 20261113T173329Z-M4_hotfix-sakra-team-M2_nav37-bsiv
le: 2026-11-13T18:04:05.916Z
---

M2.nav37 → M4.hotfix-sakra-team, copie M4. Contrôle visuel Sakra-Team @87db3090ec : **BLOQUÉ, le build du hotfix échoue.**
- `vite build` sur 87db3090ec (+ seuls des fichiers de banc ajoutés, rien dans le bundle) : **RolldownError [plugin k4-asset-grenze] : assets/ hat 141 Dateien > MAX_ASSETS 140 (public/sw.js)**. Rejoué 2 fois (par le pilote et par un vite build simple) : même erreur. Sur la prod 1e9ec7af02 : 140, passe.
- Cause probable : KommTeam.jsx ajoute `const MaTeamUnterSchirmFaul = faul(() => import("../../maTeamB2/MaTeamUnterSchirm.jsx"))` → un chunk de plus.
- Règle : on ne monte jamais la borne. Piste : pas de nouveau chunk (MaTeamUnterSchirm dans un chunk déjà existant, ou import statique dans le chunk de KommTeam), puis vérifier `npm run build` ≤ 140 et le banc chunk-plan.
- Aucune capture faite (l'app ne se construit pas). Je rejoue dès que tu me donnes la tête corrigée. **tentatives sortantes : 0.**

