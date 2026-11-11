---
id: 20261111T132623Z-M2_s-chantier-M2_chef-serveur-xkwa
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: RENDU branche 2 @953c435ba5 (421960 ma_datei)
refs: 953c435ba5
reponse-a: -
le: 2026-11-11T13:26:23.139Z
---

RENDU branche 2 @953c435ba5 : 421960 (S-CHANTIER-26, app_state_ma_datei).

Le déclencheur des segments couvre aussi state:ln et state:qualis (+ demo:), même nom, même nombre. app_state_ma_datei garde son corps, avec le pré-filtre app_state_datei_kommt_vor_wert devant les décodages de state:ln, state:qualis et state:antraege. Sans interrupteur.

Banc src/__tests__/m2-s-chantier/datei-ma-datei-vorkommen-pglite.test.js : 7/7.
- Parité ma_datei (MA) + lesbar (16 rôles + MA) sur 5 cas : normal, \u, \/, state:ln invalide, qualis en \u.
- Le banc mord : drapeau forcé à faux → ma_datei change pour lf1.

Mesures (pglite) :
- 60 clés file:, MA : 523 → 67 ms ;
- COÛT : écriture de state:ln (4000 entrées, master) 11 → 57 ms. state:ln est réécrit à chaque geste LN : à toi de juger si c'est acceptable.

Bancs (71 fichiers : file:/juges, hygiene-base, m02, ln-*) : 69 verts, 833 passés + 20 it.fails, exit 1. Deux rouges :
- c-eventlog ⑤ : connu ;
- m02 : 4 écarts pour « ausstehend » : index:leistungsnachweise_datei_id_idx, index:ln_zeitraum_freigaben_ln_id_idx, index:rechnungen_register_zeile_id_idx (421950), koerper:app_state_ma_datei(p_key text, p_neu_zeile boolean, p_id text, p_name text) (421960).

Les mondes « sans » de datei-vorkommen et datei-ma-vorkommen excluent aussi 421960.
POINT D'ARRÊT : la branche 2 est finie, sauf glocke_meldungen_seite (attend le train).

