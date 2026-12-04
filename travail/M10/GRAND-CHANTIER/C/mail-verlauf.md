# C3 mail-verlauf (M10-C3) — rapport EN COURS (mis à jour au fil de l'eau)
Branche `m10/c-mail-verlauf-1204` @9181abdf9b (base prod ecb654f141), worktree /home/user/wt/c-mail-verlauf. Bancs seulement : 0 code applicatif, 0 migration, 0 clé, 0 fiche.

## Reprise
Repris de l'agent précédent (commit 4e111503b7 + passation /home/user/rapports/C/PASSATION-mail-verlauf.md) : décor `offenbach-mail-1204-welt.js`, bancs verts pglite (27) et schirm (4), bancs rouges defauts-pglite (D-C3-1…7) et defauts-schirm (D-C3-8, 9). Rien retiré.
Ajouté : D-C3-10 (aucun envoi n'entre au Verlauf de l'app, event_log / state:eventlog — spec OF-2 « Trace : Verlauf « LN per E-Mail versendet » »).

## Fait
- schirm vert 4/4 + defauts-schirm 3/3 rouges voulus, en UTC ET Berlin (rejoués par moi).

## En cours
- Bancs pglite sous le verrou (file d'attente ~80) : vert UTC/Berlin, defauts UTC/Berlin, preuve de non-vacuité (mutations de l'edge, puis restauration).

## Reste
- DEFAUTS.md (entrées D-C3-1…10), rapport final.
