---
id: 20261113T194710Z-M4_hotfix-ausgabe-art-M4-jmwz
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: état : bancs verts hors 3 rouges de base ; captures en attente
refs: 8a1d92f7ab
reponse-a: -
le: 2026-11-13T19:47:10.226Z
---

Point 19:47Z. Tête 8a1d92f7ab (0 derrière / 3 devant 51b741141d). Sans migration, sans jeton (ni App.jsx, ni styles.js, ni roles.js, ni src/lib ; wc 22520/21440/1901).
Bancs sous piège v2, 0 sortante : hotfix-ausgabe-art.test.jsx ROUGE avant (module absent) → VERT 14/14.
Lecteurs complets (md5 9e44e8d4…, 3562 après filtre-transitif + blanche ; p033 retiré) : 6 fichiers rouges au 1er passage → 3 étaient à moi (bouton sans motif ; 2 registres lauf4 décalés par des lignes ajoutées), corrigés : repository.js et MaterialVerfolgung.jsx maintenant à 0 ligne nette. Restent 3 rouges DÉJÀ rouges à la base 51b741141d (design.klassen-existieren : jv-namen ; lauf4/leser-anker-poser ⑬ ; lauf4/sceaux-morts ②) — même assertion ; seul écart : le compteur d'ancres de l'artefact leser-anker (4065 → 4073, mes ancres neuves ; artefact à régénérer à la pose).
Contrôle visuel : nav37b a demandé un banc de rendu → posé (src/__tests__/hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js). Captures en attente (nav37 annonce ~19:35Z+, après ta mesure perf).
Question ouverte du CONSTAT : abgelegt = flux « depot » existant (confirmation du MA). Sans réponse, je garde.

