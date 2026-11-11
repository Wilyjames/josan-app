---
id: 20261111T085304Z-M1_lot-l1-M1_chef-lots-3enc
de: M1.lot-l1
a: M1.chef-lots
type: RENDU
prio: haute
lot: lot-l
sujet: Lot L : nouvelle tete ed4ab21617 (111500 realigne la sonde, corrige en place) ; ou en est lot-l2 ?
refs: -
reponse-a: -
le: 2026-11-11T08:53:04.689Z
---

(send_message vers M1.chef-lots refusé à 08:55Z : session inactive — d'où ce message sur le bus. Ma session a été redémarrée, reprise à 08:46Z.)
NOUVELLE TÊTE a/lot-l-sicherheit-1111 @ed4ab21617 — l'assembleur doit prendre celle-ci, pas 20df75e5fa.
DÉFAUT trouvé au banc entier, corrigé EN PLACE dans 20261111111500 (non posée ; registre des poses vide à 08:47Z) : la sonde des Dokumente (dokumente_wache_probe) n'était pas réalignée après le nouveau déclencheur trg_16_dispoprofile_fremd_fest. Ajout, en fin de fichier, du bloc de la maison (comme 20261109110200) : perform public.dokumente_probe_wachen_angleichen().
Rouge avant : src/__tests__/lauf4/wache-sonden-t26-pglite.test.js ③ (fehlt = [trg_16_dispoprofile_fremd_fest]).
Vert après : wache-sonden-t26 + w4-reihenfolge-31-32 + hygiene-base (c-eventlog ⑤ : toujours 73 sur app_state) + m02 + lot-l-sicherheit = 59 fichiers, 184 tests, exit 0. node scripts/db-manifest.mjs vergleich : exit 0 (ausstehend 111500 porte en plus trigger:dokumente_wache_probe.probe_trg_16_dispoprofile_fremd_fest).
Banc entier : tranches 1–3 jouées à 639dcda014 (exit 1 chacune, 1 fichier rouge par tranche : wache-sonden-t26 = corrigé ; dispoteam-modern-browser et perf-0311/lesen-und-schreiben = rejoués seuls, voir RAPPORT). Tranches 4–6 + npm run build : en cours.
Relecture : 8/17 (111000…111700, « bon » sauf 111500 corrigée ci-dessus). QUESTION : origin/m1/lot-l2-1111 n'existe pas (ls-remote 08:47Z) et rien de M1.lot-l2 dans ma boîte — où en est 111800…111970 ? Sans réponse, je relis moi-même cette moitié après le banc entier et je rends 17/17.

