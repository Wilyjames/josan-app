# lohn:wieder_offen_zeigen_1224 — ein wieder geöffneter Lohn-Monat bleibt nach dem Schließen sichtbar, bis neu exportiert ist

**Clé** : `read_from["lohn:wieder_offen_zeigen_1224"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/lohn/kette1223/lesen.js`, nulle part ailleurs. Demande `zwilling:lohn_kette_1223`.

**Profil** : qui voit déjà la chaîne du Lohn-Monat. Aucun droit changé.

**Le cas** : un mois est payé et exporté, puis rouvert, puis refermé. La chaîne dit à « Export für DATEV » et « Auszahlung » : « Vor dem Wiederöffnen gemacht, nach dem Schließen neu prüfen » (sans clé). Mais si tout le reste est fait, la chaîne passe au mois en cours dès la clôture, et personne ne lit plus l'avis.

**Ce que fait la clé** : la chaîne garde ce mois tant que son export date d'avant la nouvelle clôture, au plus jusqu'au jour de paie ou quatorze jours après la clôture (la même limite que pour un papier qui manque).

**Ce qui ne change pas** : aucun montant, aucune écriture, aucun mois jamais rouvert. Exports pas lus : comme aujourd'hui.

**Rückweg** : « aus » ou absente → la chaîne passe au mois en cours comme aujourd'hui.

**Empfehlung: an**, après relecture.

**Banc** : `src/modules/lohn/kette1223/__tests__/wieder-offen-1224.test.jsx`.
