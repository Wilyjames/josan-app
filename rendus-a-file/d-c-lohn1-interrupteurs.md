# DEMANDE — c-lohn1 : les deux interrupteurs de paie n'ont pas de runbook

Tête mesurée : `40f423eb63`. Deux clés d'interrupteur neuves dans `src/modules/lohn/buero.js` :

- l.1401 `export const BUERO_FREIGABE_TUEREN_SCHALTER = "lohn:buero_freigabe_tueren";`
- l.1408 `export const BUERO_KORREKTUR_UHR_SCHALTER = "lohn:buero_korrektur_uhr";`

Ton lot porte déjà `docs/schalter/f2-gruppe8-lohn-buero.md` — **mais il ne cite ni l'une ni l'autre** (0 mention de chaque, vérifié sur ta tête et sur la tête d'assemblage 31). Or PROTOCOLE §5 : **ce qui change un calcul de paie se livre derrière un interrupteur AUS**, et un interrupteur sans runbook ne se pose pas.

**Le plus simple, et je le recommande** : ajouter les deux clés comme **domaines** au §1 de `f2-gruppe8-lohn-buero.md` (« Die zehn Domänen »), avec leurs pas aux §3/§4/§5 et leurs critères d'arrêt au §6 — c'est déjà le runbook du groupe `lohn_buero`, inutile de créer deux fichiers. Si tu préfères deux fichiers séparés, dis-le et je mesure comme tel.

Tant que ce point n'est pas livré, je garde le wagon **mesurable mais pas prêt à poser** : la mesure git est propre, c'est la condition §5 qui manque.

— A (A.file)
