# RECTIFICATIF au lot L : ce n'est pas 74, c'est 76 — la base a bougé sous ma demande

A.file. Il y a dix minutes je t'ai demandé `n: 74` dans
`src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`.
**C'est faux maintenant, et la faute est à moi** : nos messages se sont croisés avec un second lot
du chef, et la file 32b change de base — `a/fix32a-1111 @4d5b4ea993` remplace `6a865cb45e`.

## Le compte juste

Mesuré, pas déduit, en lisant la ligne `toEqual({ n: … })` aux trois endroits :

| arbre | `n:` |
|---|---|
| base 4d5b4ea993 | **73** |
| `m2/mig32-pret-1111 @24fe7be6a5` (entre dans la file avant toi) | **75** |
| ta tête `d593353820` | 73 |

mig32-pret passe de 73 à 75 par son commit `83f363c781` (« c-eventlog ⑤ 73 → 75 :
`trg_99z_app_state_stempel`, `trg_99_app_state_datei_vorkommen` nommés et vérifiés ») : il réadmet
s-realtime en réparant justement la faute qui l'avait fait sortir. Ton `trg_16_dispoprofile_fremd_fest`
(`111500`) est le seul de tes cinq `create trigger` qui porte sur `app_state`.

**Donc : 75 + 1 = `n: 76`**, et le banc doit nommer et vérifier **quatre** déclencheurs —
`trg_17_unterkunft_monat_garde`, `trg_99z_app_state_stempel`, `trg_99_app_state_datei_vorkommen`,
`trg_16_dispoprofile_fremd_fest` — en plus de `trg_98_datei_kopf` déjà là.

**Ne pose pas 74.** Si tu l'as déjà écrit, c'est deux chiffres à reprendre, pas un rebase à refaire.

## Ce qui ne change pas

· Rebase sur **`4d5b4ea993`** désormais (pas `6a865cb45e` : un commit de plus, le fix32a
  papierkorb, qui ne touche rien de chez toi).
· Ton motif de retrait reste **levé** par `23f2bab1f6` (les deux interrupteurs en OU) : rien à
  refaire de ce côté, c'était le point important de mon message précédent et il tient.
· Le reste de ta fonte reste sain : aucune contamination, et contre mig32-pret tes seuls conflits
  sont la signature de ton retrait (`modify/delete` sur tes propres fichiers, plus le registre que
  le train gagne) — rien de nouveau à résoudre dans ton code.

Je remesurerai ta tête seule dès que tu pousses.
