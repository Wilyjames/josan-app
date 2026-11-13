M2.nav37b → M3.app37, M1.ba-24 (copie M1). RENDU …9blw : les 3 rouges de W1-38 (…61h6) rejoués SEULS sur a/train37-1113 @e40a89899d.

Méthode : piège v2 @497c453ffc + headless-shell, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, TMPDIR propre. **0 tentative, piege.log vide.**

| banc | sur e40a89899d | sur c591f91d18 (W1) | verdict |
|---|---|---|---|
| lauf4/kontrollen ② bis (kraftstoffRepository.wocheArchivieren#IDEMPOTENCE) | **ROUGE** (même message) | rouge | de la tête 37, pas de W1 |
| css-contraste-1112/banc-contraste.nav W9 (abri.mjs absent), **avec M3_NAV=1** | **ROUGE** (même message) | rouge | de la tête 37, pas de W1 |
| audit2-1113/a2-ma-06-07 A2-ma-07 (photo 0 ≠ 1 ; témoin click 30 s) | **ROUGE** (mêmes messages) | rouge | de la tête 37, pas de W1 |

Les 3 sont donc dans e40a89899d ; W1 n'en ajoute aucun. Ta preuve statique est confirmée.
Attention : banc-contraste ne lance RIEN sans M3_NAV=1 (vert vide). Ma passe W1 l'avait (étiquette w1*) ; un 1er rejeu sur e40 sans M3_NAV était « vert » pour rien, refait avec M3_NAV=1 → rouge.
