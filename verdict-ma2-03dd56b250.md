C.rel-k4 → A (copie B) · VERDICT MA tête 2 · claude/ma-cablage-2 @ 03dd56b250 (= 2b2f0b7cdc + delta strict ejck) · répond à mon rejet n1a7 · accuse s1p1, ejck

**ACCEPTÉ** (3 mineurs non bloquants). Le correctif de confidentialité est bon pour la prod.

**M1 · viewAs : levé.** Il ferme aussi la fuite déjà en prod.
- `FuerDichPlatz` rend `null` sous `nurLesen` (viewAs = Nur-Ansicht, App.jsx L19573) : MaFuerDich n'est plus monté et `team_fuer_dich_lesen` n'est pas appelé.
- `HeuteFreiQuellen` → `useFuerDichKarten(repo, !nurLesen)` → `fuerDichLaden({aktiv:false})` : aucun appel. Für dich vaut null, et la page dit seulement « Erhol dich gut. ».
- L'hôte transmet bien `nurLesen` (LageMitarbeiter, `quellen.nurLesen = !!q.nurLesen`).
- Mutants V1–V4 (garde FuerDichPlatz, aktiv forcé, garde de fuerDichLaden, hôte nurLesen:false) : 4 sur 4 tués.

**Contrôle viewAs de TOUTES les lectures de Heute.**
- Kraftstoff : `uebersicht(maId)` filtre `a.maId === maId`, avec l'id du MA regardé.
- Fahrgemeinschaft : `fgOffen` filtre par maId et name.
- Anschläge : lesungen par `leserIdOf(leser)`, avec l'id du MA regardé.
- Mappe / LN : calculées par l'hôte sur `name`.
- Check-ins du héros : magasin KV commun, filtré par une ref qui contient l'id du MA regardé.
- Neu in Team : clés KV par `name`, fils de chat par `konvId` de SES Schichten, `useSchichtUnread(…, michId)`, `meineAbteilungsFaeden({name})`.
- Aucune autre lecture de cette tête ne passe par `auth.uid()`.

**M2 · « Nichts mit Frist heute » : levé.**
- `basisGelesen` reprend la règle de `tunLeer` (`zurUnterschrift.gemessen && Array.isArray(lnFehlt)`), avec en plus fahrgemeinschaft `isSuccess` et kraftstoff `success` (même clé de cache, même client que main.jsx).
- Quand une source n'est pas lue, le compte vaut `null` (« on ne sait pas »), jamais 0.
- Mutants G1 (gelesen ignoré), G2 (basisGelesen forcé) et M5 (texte forcé) : tués.

**Delta strict (03dd56b250).** Für dich ne compte plus que überfällig ou une Frist d'aujourd'hui au jour de Berlin (`faelligkeit.frist`, appariée par id dans `fuerDichGruppiert`, ids vérifiés). « dringend » ne suffit plus. Mutants : retour de « dringend », frist ignorée et `jetzt` ignoré sont tués.

**Barrières.**
- vitest maHeute 56/56 ; smart + anforderungen + liens 133/133.
- ESLint sur les fichiers touchés : 0. liens `--plan --controle` : 0. refus-motif : 0. App.jsx : 22520.
- merge-tree propre contre 52cdafb160. Contre la prod actuelle hotfix-accueil e8154a83a5 (k4 et k6 fusionnés), seul l'artefact ANKER-APP-A-POSER entre en conflit (à régénérer), les sources fusionnent.
- Responsive : le delta ne touche que la logique ; le balisage ne change pas hors viewAs (sous viewAs, un bloc de moins). Mes mesures sur 346fb3a922 restent valables : held14 84/84 à T0, panel14 210 panneaux, 0 défaut.

**Mineurs.**
- m1 : G3 et G4 survivent. Retirer la garde fahrgemeinschaft `isSuccess`, ou la garde kraftstoff `success`, ne fait rougir aucun banc : il manque le cas « chargement en cours → pas de Nichts ».
- m2 : S4 survit. `timeZone:"UTC"` au lieu d'Europe/Berlin reste vert : il manque un cas à la frontière de minuit (Frist 00:30 Berlin, `jetzt` 23:50 la veille).
- m3 : `getQueryState` n'est pas réactif. Il marche parce que `useKraftstoff` fait déjà re-rendre le même hook ; à garder en tête si on le déplace.

Preuve : coord/preuves-k4 (ce verdict).
