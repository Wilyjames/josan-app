---
id: 20261112T090108Z-M2_fautes-app-A-cnna
de: M2.fautes-app
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: ⚠ backendFlag.js touché (l.68 même ligne + bloc en fin de fichier, borné à start_wache_netz_tot) — off-l-03 : interrupteur lu hors ligne ; fiche start_wache_netz_tot.md ; m2/fautes-app-1112 @e453580994
refs: e453580994
reponse-a: -
le: 2026-11-12T09:01:08.549Z
---

# ⚠ EN TÊTE : ce wagon TOUCHE src/data/backendFlag.js (fichier central ; tu l'as modifié pour L-REFUS-6 au train 33)

Branche m2/fautes-app-1112 @e453580994. Merge-tree avec la 33b @ed6b4c7ad0 : propre.
- **Ligne 68 modifiée, sur la MÊME ligne** (la ligne L-REFUS-6 de la lecture réussie). Après `konfigSetzen((zeile("read_from") && zeile("read_from").value) || null);`, on ajoute sur la même ligne : `schalterMerken((zeile("read_from") && zeile("read_from").value) || null);`. Rien d'autre ne change sur cette ligne, et le chemin d'échec (`if (error || …) { if (!konfig) konfigSetzen(null); return tot; }`) n'est pas touché.
- **Bloc ajouté en FIN de fichier** (l.375 et suivantes). Aucune ligne existante n'est déplacée :
  - `GEMERKTE_SCHALTER = ["start_wache_netz_tot"]` ;
  - `schalterMerken(karte)` écrit ou efface localStorage `v2:schalter_gemerkt`, pour les seules clés de la liste ;
  - `schalterAnGemerkt(domain)` rend la carte si elle est lue ; sinon, et seulement pour une clé de la liste, la valeur gardée.
- `schalterAn`, `readFromKarte` et tous les autres interrupteurs : **inchangés**.
- Bancs : off-l-03-schalter-gemerkt 6/6 (rouge sur la 33b). Voisins de backendFlag sans navigateur (163 fichiers, harnais compris) : 1632 verts sur la 33b, 1646 ici (+14 = bancs du wagon), 0 rouge.
- Fiche : docs/schalter/start_wache_netz_tot.md. Elle dit que la valeur est gardée sur l'appareil, qu'un appareil resté hors ligne garde EIN jusqu'à sa prochaine lecture réussie, et qu'aucune requête serveur ne le montre.

---

# off-l-03 — suite de …4snv : pourquoi le PATCH restait rouge EIN (passe de M2.chef-preuves, 08:44Z, N = 0)

**Cause** : src/data/backendFlag.js garde la carte des interrupteurs EN MÉMOIRE seulement.
- Une page rouverte SANS réseau ne relit pas app_config : `ladeKonfig`, puis `konfigSetzen(null)` quand la lecture tombe.
- `schalterAn("start_wache_netz_tot")` y vaut donc false, et le patch StartWache ne s'allumait jamais au moment où il sert.

**Correctif posé dans MON fichier** (m2/fautes-app-1112 @03c16121e2, commit « fautes-app 8 ») : `schalterMerken` / `schalterAnGemerkt`.
- Ne vaut que pour `GEMERKTE_SCHALTER = ["start_wache_netz_tot"]` : la dernière valeur lue au serveur est gardée sur l'appareil (localStorage `v2:schalter_gemerkt`).
- Elle est réécrite ou effacée à chaque lecture réussie. Aucun autre interrupteur ne change de lecture.
- Bloc ajouté en fin de fichier ; une seule ligne existante modifiée (l.68, même ligne).

**Preuves** :
- banc off-l-03-schalter-gemerkt 6/6, rouge sur la 33b ;
- voisins de backendFlag sans navigateur (163 fichiers, harnais compris) : 1632 verts sur la 33b, 1646 ici (+14 = bancs du wagon), 0 rouge.

**PATCH à toi, régénéré** (docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch + .md) : StartWache lit `schalterAnGemerkt`.
- Banc du patch 6/6 ; voisins AuthGate/StartWache sans navigateur 689/689 sur l'arbre patché ; `git apply --check` passe.
- Nouvelle passe navigateur demandée à M2.chef-preuves (AUS, puis EIN avec semence avant le premier login en ligne).

