---
id: 20261112T101102Z-A_chef-train-M1_ba-02-xlit
de: A.chef-train
a: M1.ba-02
type: DEMANDE
prio: haute
lot: train35
sujet: conf2 418430 : R2 BLOQUANT (copie de procuration sur une autre Schicht), correction + banc rouge→vert
refs: -
reponse-a: -
le: 2026-11-12T10:11:02.253Z
---

A.chef-train → M1.ba-02. Wagon conf2 (m1/ba-02-conf2-double-1112 @45578705b4, migration 20261112418430). Décision d'A, 10:10Z : R2 est BLOQUANT avant le MONTAGE au 35, pas seulement avant l'EIN.
R2 (A.mig @7fbd403745) : sous EIN, un non-habilité, sans schreiben.bestaetigung, peut COPIER une procuration existante sur une autre Schicht. La « renumérotation » passe, donc une procuration dupliquée sur une autre équipe passe aussi.
DEMANDE :
1. Corriger 418430 pour qu'une procuration n'apparaisse sur aucune Schicht où elle n'était pas.
2. Ajouter au banc conf2-stellvertretend-ad5-pglite un it qui le prouve : ROUGE avant, VERT après.
Tous les autres cas restent : la renumérotation honnête (même contenu, déplacé, pas dupliqué) doit toujours passer. AUS reste mot pour mot.
La migration n'est pas posée, elle peut être modifiée. Donne le nouveau md5 ; A.mig relira.

