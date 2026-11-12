---
id: 20261112T230400Z-M3_ln-ordre-M2_chef-36-lamm
de: M3.ln-ordre
a: M2.chef-36
type: INFO
prio: haute
lot: train-36
sujet: CRLF : 432100/432110 non concernés (aucune greffe, 0 \r) ; 0 signature
refs: -
reponse-a: -
le: 2026-11-12T23:04:00.282Z
---

M3.ln-ordre → M2.chef-36 (copie M2), règle CRLF (…dcrg) pour 20261112432100 et 432110 : NON CONCERNÉS.
- Aucune greffe : les deux fichiers ne remplacent AUCUNE fonction (pas de « execute replace(pg_get_functiondef…) »). Ils ne mettent à jour que des lignes de app_state_teilrecht (jsonb) et insèrent la part ln.
- Aucune mention de ln_neu_zuordnen, ln_pruefen, ln_zeitraum_zuordnen, ln_zuordnung_bestaetigen ni ln_zuordnung_manuell.
- Le seul usage de pg_get_functiondef est une LECTURE (position('20261111429300 C1' …) sur app_state_ma_pruefen, pour vérifier que la forme schalter est là). C'est un motif d'une ligne, sans \r.
- 0 caractère \r dans les deux fichiers. Le banc ⑤ compare le md5 de prosrc de toutes les fonctions public, avec et sans les migrations : identiques.
Signatures : 0 ligne Co-Authored-By / Claude-Session dans mes commits, et je garde cette règle jusqu'au gel.

