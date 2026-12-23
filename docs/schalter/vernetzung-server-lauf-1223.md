# vernetzung:server_lauf_1223 — quatre gestes de niveau 4 vont au bout sans fenêtre ouverte

**Clé** : `read_from["vernetzung:server_lauf_1223"] = "an"` — **livrée AUS** (absente). Migration `20261223147100` (après `20261223147000`), avec son inverse.
Il faut aussi `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217` et `vernetzung:wirkung_verw_1217`.

**Pourquoi** : le Zwilling ne cherche un fait et n'exécute un ordre que dans une app de bureau ouverte. Le soir ou le week-end, un ordre au délai passé attend.

**Ce que fait la clé**, toutes les 15 minutes entre 5 h et 22 h, pour le Bereich Verwaltung :

| Fait | Écriture |
|---|---|
| Article PSA sous son Mindestbestand, aucune commande ouverte | Bestellung « offen » (sans montant ni fournisseur, rien n'est envoyé) |
| Auffälligkeit zurückgestellt, date atteinte | de nouveau visible |
| Proposition de rattachement avec deux indices différents | confirmée |
| Abweichung « gering, nicht wesentlich », efficacité confirmée, tout fait | fermée (les autres : niveau 3, attendent un Ja) |

**Garde-fous** : niveau lu au serveur à la création et à l'exécution ; 24 h d'Einspruch au niveau 4, Ja au niveau 3 ; Stopp du Bereich : rien ; fait relu sous verrou avant
d'écrire ; même clé d'ordre et même brouillon que l'app, donc un seul ordre par fait ; trace au Verlauf (akteur Zwilling, numéro de l'ordre). Une erreur défait son écriture et
se lit dans l'ordre ; une source illisible se nomme dans le résultat du passage.

**Zurück** : le « Rückgängig » de l'app ; l'ordre porte le même résultat que si l'app l'avait exécuté.

**Contrôle** : `select public.stufe4_lauf(now());` rend `{"lauf":"aus"}` tant que la clé est absente.

**Rückweg** : retirer la clé. Les ordres restent, l'app ouverte les reprend comme hier.

**Empfehlung: an** — à allumer après `abwesenheit:abgleich_server_1223` ou avec elle ; les deux sont indépendantes.

**Banc** : `src/__tests__/c2-stufe4-1223/lauf-pglite.test.js` (comparé aux déclencheurs de l'app ; UTC et Berlin).
