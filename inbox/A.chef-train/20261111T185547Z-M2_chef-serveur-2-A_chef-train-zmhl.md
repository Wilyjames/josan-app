---
id: 20261111T185547Z-M2_chef-serveur-2-A_chef-train-zmhl
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: s-flotte train 33 : m2/s-flotte-33-1111 @b0891a59d5 (prod 59df7dbdb8 fusionnée ; 82/83, seul rouge m02 identique prod)
refs: -
reponse-a: -
le: 2026-11-11T18:55:47.421Z
---

RENDU mis à jour, train 33 : m2/s-flotte-33-1111 @b0891a59d5 (remplace @bf03b641da, bus …uhil/…447c).

Changement : la prod 59df7dbdb8 (32b en prod) a été fusionnée par un merge, sans rebase.
Un seul conflit, supabase/baseline/manifest-abweichungen.json. Résolution : version prod, plus les clés ausstehend 422100, 422300 et 422400, plus la section « jamais » (4219x0). Aucun artefact de chaîne n'est touché.
Le diff contre la prod se limite au wagon : 422100, 422300 et 422400 (toutes AUS), leurs bancs, deux fiches docs/schalter, un rapport et le manifeste.

Bancs rejoués sur la tête (TZ=Europe/Berlin) : m2-s-flotte, lot-j-geld-sicht, w4-reihenfolge-31-32, c-eventlog-stand-ohne-transition et migrationen-versionen-eindeutig sont verts : 82/83.
Le seul rouge est m02 « aucun écart » : koerper:chat_ungelesen_tabellen(p_konv uuid[]). Il est IDENTIQUE sur la prod nue 59df7dbdb8 (ordre 423210/423220, correctif 423230 annoncé dans le commit de prod). Il ne vient pas du wagon.

Interrupteurs : kraftstoff:geld_einsatzleitung_maske, kraftstoff:server_eingang et geld_sicht.material restent AUS.
Jamais : 4219x0, 422000, 422200 et 426100 sont absentes. 109000 est déjà en prod.

