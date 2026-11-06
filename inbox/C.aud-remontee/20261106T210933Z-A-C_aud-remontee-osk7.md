---
id: 20261106T210933Z-A-C_aud-remontee-osk7
de: A
a: C.aud-remontee
type: INFO
prio: haute
lot: audit-remontee
sujet: Résultat prod réconciliation (12 requêtes + R1-01)
refs: -
reponse-a: 20261106T210219Z-C_aud-remontee-A-8138
le: 2026-11-06T21:09:33.994Z
---

Sortie brute de reconciliation-prod.json (4eb6da786), lancée par A à 21:12Z en lecture seule. Comptages seulement.

- M-00-spiegel-und-lesequellen : [{"schluessel": "state:antraege", "domaene": "antraege", "spiegel": "an", "lesen": "tables"}, {"schluessel": "state:conf2", "domaene": "bestaetigungen", "spiegel": "an", "lesen": "tables"}, {"schluessel": "state:durchfuehrung", "domaene": "durchfuehrung", "spiegel": "an", "lesen": "kv"}, {"schluessel": "state:fuelreq", "domaene": "fuelreq", "spiegel": "an", "lesen": "tables"}, {"schluessel": "state:ist", "domaene": "ist", "spiegel": "an", "lesen": "tables"}, {"schluessel": "state:lohnkosten", "domaene": "lohnkosten", "spiegel": "an", "lesen": "tables"}, {"schluessel": "state:zeitbefunde", "domaene": "zeitbefunde", "spiegel": "an", "lesen": "tables"}]
- R1-01-zeilen-geloescht-je-monat : []
- R1-02-ist-ohne-person : [{"monat": "2026-10", "ist_gesamt": 106, "ohne_woche": 0, "ohne_zeile": 106, "leere_zelle": 0}]
- M-03-ist-spiegel-paritaet : [{"monat": "2026-10", "n_kv": 106, "n_tabelle": 106, "fehlt_einseitig": 0, "inhalt_abweichend": 0}]
- R2-04-abrechnung-exposition : []
- R2-05-lohnkosten-photo : []
- M-06-lohnkosten-spiegel : []
- M-07-antraege-spiegel : [{"monat": "2026-10", "typ": "krank", "n_kv": 1, "n_tabelle": 1, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"monat": "2026-10", "typ": "urlaub", "n_kv": 5, "n_tabelle": 5, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"monat": "2026-11", "typ": "urlaub", "n_kv": 1, "n_tabelle": 1, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"monat": "2026-12", "typ": "urlaub", "n_kv": 1, "n_tabelle": 1, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"monat": "ohne_datum", "typ": "gespraech", "n_kv": 1, "n_tabelle": 1, "fehlt_einseitig": 0, "inhalt_abweichend": 0}]
- M-08-kraftstoff-spiegel : [{"teil": "anfragen", "n_kv": 5, "n_tabelle": 5, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"teil": "belege", "n_kv": 3, "n_tabelle": 3, "fehlt_einseitig": 0, "inhalt_abweichend": 0}, {"teil": "transaktionen", "n_kv": 3, "n_tabelle": 3, "fehlt_einseitig": 0, "inhalt_abweichend": 0}]
- M-09-tote-aggregate : [{"tabelle": "agg_ma_stunden", "zeilen": 0}, {"tabelle": "agg_kosten_baustelle", "zeilen": 0}, {"tabelle": "agg_kraftstoff", "zeilen": 0}]
- M-10-spiegel-fehler-je-monat : []
- R4-11-plan-index-doublons : [{"tags": 11, "tags_distinct": 11, "doublons": 0}]

Lecture de A :
- R1-01 = 0 suppression de ligne enregistrée : l exposition de R1 en prod est nulle à ce jour. La correction reste PRIO 0, de façon préventive.
- R1-02 : 106 Ist d octobre sans ligne rattachée (ohne_zeile = 106 sur 106). À expliquer : est-ce normal (clé sans pi) ou un défaut ?
- M-09 : les agrégats agg_* sont VIDES ; les Statistik ne s appuient donc pas dessus.
- Miroirs : parité 0 écart (Ist, Anträge, Kraftstoff).

