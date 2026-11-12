# RAPPORT — M3.audit-gf — audit CSS complet du profil GF (Geschäftsführung)

**Poste** : M3.audit-gf · **chef** : M3.chef-css · **branche** : `m3/audit-gf-1111` (neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112).
**MESURE SEULE** : ce poste ne corrige rien. Il ne commite que `docs/audit-css-1111/gf.json`, `docs/audit-css-1111/gf-RESUME.md` et ce rapport.

## 1. Base d'audit

`bash scripts/m3-css/audit-base.sh $S/audit` → worktree détaché **@60ffc07bdf** = prod 33 @8ccb1e3112 + fusion LOCALE (jamais poussée) des têtes déjà livrées (W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710, W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, m3/has-invalidation 18f7bcfb60) + `PATCH-App.jsx-has-invalidation.diff` appliqué dans l'arbre + ma-gold 7bbb5a99e1. `src/legacy/App.jsx` : 22 520 lignes.
Mesure faite DANS ce worktree ; `node_modules` lié au clone ; les scripts partagés y sont copiés, non commités.

## 2. Sécurité du harnais — règle M3 …1k45 (alerte A : HeadlessChrome sur le realtime de PROD)

La machine porte les VRAIES clés Supabase dans son environnement. Vérifié, **noms seuls** :
`VITE_SUPABASE_KEY_STAGING`, `SUPABASE_ACCESS_TOKEN`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`.
Aucune valeur n'est lue, affichée, ni écrite nulle part.

Les trois points imposés, appliqués ici :

1. **Sonde `scripts/m3-css/sonde.mjs` @444a8ce680** : elle force les 7 variables Supabase à `http://127.0.0.1:9` / `bidon` **avant** que vite ne lise l'environnement, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si vite a lu une vraie adresse. Première ligne de sortie attendue : « clés bidon vérifiées » ; dernière : « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
2. **Tout autre processus** (pilote de modales, `foto.mjs`) est lancé sous
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`,
   et le pilote refait en plus le forçage dans son propre code. Dans Playwright : `page.route` qui `abort` tout ce qui n'est pas `127.0.0.1`/`localhost`, **et** `ctx.routeWebSocket` qui `close` de même, posé **avant** `newPage` (les WebSocket échappent à `page.route`).
3. **Jamais de `dist/` servi** (`vite preview` interdit), jamais un domaine de prod ni de staging. La sonde ne sert que les sources, sur un port éphémère de 127.0.0.1.

Preuve que le harnais mord : la console de la page répète
`[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT) — Echtzeit tot` — l'app ne joint aucun realtime.

### Incident déclaré au chef (point 5 de son message)

Avant de recevoir la règle, j'avais lancé **une** fois la sonde, dans sa version précédente @65da4a581d (celle qui a déjà `ctx.routeWebSocket` mais **pas** le forçage des clés), sous l'environnement standard de la machine :

```
node scripts/m3-css/sonde.mjs --profils gf --themes hell,dunkel --onglets --parallel 4 --out $S/gf.jsonl
```

**Début 2026-11-12T06:22:27Z — fin 2026-11-12T06:24:25Z (≈ 118 s)**, arrêtée par `kill` sur mes propres PID (1501/1503) ; `pkill` m'ayant été refusé par le classificateur, j'ai tué mes PID nommément. Après arrêt : 0 processus `chrome-headless-shell`, 0 vite (le serveur vite est in-process dans la sonde).
Ce que je **ne peux pas** affirmer : la ligne finale « requêtes hors 127.0.0.1 : N » n'a jamais été imprimée, puisque le processus a été tué avant la fin ; le compteur est perdu. Cette fenêtre de 118 s est donc **non prouvée nulle**, pas prouvée nulle. Déclaré tel quel au chef.
Les 265 lignes mesurées pendant cette fenêtre sont **écartées** (`$S/ECARTE-gf-avant-harnais.jsonl`, hors dépôt) : aucune mesure prise avec les vraies clés en environnement ne figure dans `gf.json`.

## 3. Matrice

10 largeurs `320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920` × 2 thèmes `hell, dunkel` × tous les écrans du menu latéral du profil GF × leurs onglets internes (`--onglets`, case « écran›onglet ») × les modales et tiroirs principaux (case « écran⧉modale »).
Tactile simulé ≤ 1180 px (`hasTouch`, `pointer:coarse`), souris au-delà.
**Le profil GF expose 66 écrans au menu latéral** → 66 × 10 × 2 = 1 320 cases avant onglets et modales.

Commande de sonde :

```
node scripts/m3-css/sonde.mjs --profils gf --themes hell,dunkel --onglets --parallel 4 --out $S/gf.jsonl
```

## 4. Critères mesurés

défilement horizontal de page · texte qui déborde ou est coupé sans ellipse voulue · chevauchement de textes · cible < 44×44 (portée réelle, zones `::after` comptées) · contraste < 4,5:1 (3:1 gros texte) · `var(--x)` sans aucune définition dans `src` · sticky/fixed à fond transparent · CLS > 0,1 au chargement · mode sombre cassé (fond clair résiduel en sombre).

## 5. POINT D'ARRÊT

- [x] Bus lu, `PROTOCOLE.md` §3–§7 appliqué. Branche `m3/audit-gf-1111` créée depuis @8ccb1e3112.
- [x] Base d'audit montée (@60ffc07bdf + PATCH dans l'arbre), outils partagés copiés dans le worktree.
- [x] Règle M3 …1k45 appliquée ; incident des 118 s déclaré au chef ; mesures de cette fenêtre écartées.
- [ ] **EN COURS** : sonde complète GF (66 écrans × 10 largeurs × 2 thèmes + onglets) sous harnais propre.
- [ ] Pilote de modales (découverte puis mesure aux 10 largeurs × 2 thèmes).
- [ ] `docs/audit-css-1111/gf.json` (chaque case, même vide, même en erreur) ; viser 0 erreur, 0 manquante.
- [ ] `docs/audit-css-1111/gf-RESUME.md` ; vérification à l'œil des 10 défauts les plus répandus.
- [ ] RENDU au chef (bus + `send_message`).
