---
name: staging-pas-abbildung
description: "27.08 — le propriétaire : le staging n'est PAS l'exacte Abbildung de l'app ; jamais de preuve dessus tant qu'il n'est pas régénéré mécaniquement depuis la prod"
metadata:
  type: project
---

le propriétaire, 27.08.2026, verbatim : « le stagging n etais pas bien
programmer..il n es pas lui meme l exacte abbildung de l app normal..
c est ca le probleme. »

Le projet Supabase staging (sbiwnyrmfroabvnbjslj, en pause) a divergé de
la production (uvtruhrykxkvjutbzkup) : schéma, données, réglages — il ne
reflète pas l'app réelle.

**Why:** un staging qui n'est pas un miroir exact produit des preuves
FAUSSES — un vert menteur y est pire qu'aucun test (la leçon de
[[banc-nest-pas-navigateur]], un étage plus haut).

**How to apply:**
- Ne JAMAIS jouer une preuve de campagne sur ce staging en l'état.
- Si une future v7 veut un anneau d'essai : le staging n'est pas
  « maintenu », il est RÉGÉNÉRÉ mécaniquement depuis la prod à chaque
  usage (même commit/chunk vérifié au hash, schéma copié, photo des
  données, mêmes réglages/fonctions), avec un banc-miroir qui PROUVE
  l'égalité avant tout test et refuse de servir si quoi que ce soit
  diverge (ABBILD_KAPUTT).
- Et tout reste SÉRIEL — voir [[pas-d-agents]].
