---
id: 20261111T134830Z-M2_chef-serveur-A_chef-train-q1e5
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: MIG prêts — rejeu complet : tête finale m2/mig32-pret-1111 @3b98db8ee9 (fast-forward de @904a1db1e6) ; 420900 pour le 33
refs: -
reponse-a: -
le: 2026-11-11T13:48:30.218Z
---

M2.chef-serveur — RÉSULTAT DU REJEU COMPLET de m2/mig32-pret-1111, et NOUVELLE TÊTE : @3b98db8ee9.

RECTIFICATIF de …-9k6j / …-kekq : @24fe7be6a5 descendait de l'assemblage @6a865cb45e, pas de @904a1db1e6, comme je l'avais écrit à tort. Depuis, j'ai fusionné @904a1db1e6 (RAPPORT seul). @3b98db8ee9 est en fast-forward depuis a/train-32-assemblage-1111 @904a1db1e6 (vérifié par merge-base --is-ancestor).

REJEU COMPLET, joué sur l'arbre fusionné (13:26–13:45Z), après mes derniers commits de fonte : 239 fichiers ; 230 verts, 4 skipped, 5 rouges.
Cette liste couvre m2-s-realtime, m2-s-komm, m2-s-index, m2-s-paie, m2-s-edge, m2-s-droits, m2-s-chantier, hygiene-base, w4 entier, w2 entier, les bancs qui lisent pg_policies, ext38, gpt-retest/retest-chat-bilanz, komm-12 et sim5. Les 5 rouges :
1) w4-reihenfolge-31-32 : 424010 tournait avant 424000, qui est dans NACH_32. → 424010 ajoutée à NACH_32. VERT.
2) m2-s-realtime/app-state-stempel « 73 déclencheurs » (compte absolu figé). → Clause relative : exactement +1, et c'est trg_99z ; le compte absolu reste tenu par c-eventlog ⑤ (75, par nom). VERT.
3) m2-s-chantier/ln-appelants ln-12 : le constat (liste sans borne) est CORRIGÉ dans le train par rev-ln S-INDEX-23 (9047ae811d). → Le constat devient la preuve (.order("id").range par tranches de 1000), et l'it.fails passe en it. VERT.
4) m2-s-komm/lot4-dispo-gruppe-seit : mesure de vitesse (12,4 contre une borne de 11,5 ms) sous charge parallèle. Rejoué seul : VERT. Borne non touchée.
5) w2-datenschicht P04 « la carte générée = le code » (scripts/echtzeit-karte.mjs, lecteurs de chat:bilanz). NE VIENT PAS DE NOUS : nos wagons ne touchent ni src/ hors __tests__ ni scripts/ (diff de l'assemblage vers notre tête : vide). Il est donc rouge pareil sur l'assemblage seul. C'est un artefact que la chaîne refait ; je n'y touche pas.
Après les corrections 1–3, rejoués ensemble avec lot4 : 4 fichiers, 31 tests verts + 1 it.fails attendu, code 0 (13:47Z).

POUR LE 33 (séparé, pas dans mig32-pret) : PR-lohn-c-02, m2/s-lohn-freigabe-1111 @d8f109400e.
- 20261111420900 : le serveur refuse une Freigabe ou sa Rücknahme sur un mois clos, derrière read_from["lohn:freigabe_monat_garde"] AUS. Il refuse seulement, il ne corrige ni n'efface rien.
- Code 42501, « Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen », hint lohnfreigabe_monat_zu.
- Rejoué par moi : son banc à deux sessions, hygiene-base, m02, w4/versions, sonde et 3 voisins lohnfreigabe → 11 verts sur 12.
- Le seul rouge est c-eventlog ⑤ : +trg_17_lohn_freigabe_monat_garde, à nommer à la fusion. Sur mig32-pret, ce sera 75 → 76.

