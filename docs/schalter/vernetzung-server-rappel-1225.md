# vernetzung:server_rappel_1225 — deux rappels partent sans fenêtre ouverte

**Clé** : `read_from["vernetzung:server_rappel_1225"] = "an"` — **livrée AUS** (absente). Migration `20261224021500` avec son inverse. Il faut aussi `concept:vernetzung_1217`,
`vernetzung:ausfuehrer_1217`, `vernetzung:wirkung_verw_1217`, `vernetzung:wirkung_plan_1217` et `zwilling:plafonds_1223`.

| Fait | Écriture |
|---|---|
| Un papier arrive à un palier ou a expiré, rien n'est encore demandé | une seule cloche à la personne, même pour plusieurs papiers ; le médical est compté, jamais nommé |
| Une demande interne est en retard depuis sept jours au plus | rappel à qui n'a pas répondu ; au-delà, une personne décide |
| Une remise de PSA est annulée, son stock n'est pas revenu (migration `20261224022300`, avec `psa:ausgabe_storno_bestand_1201`) | le stock revient, une seule fois |
| Un document est rattaché à une personne ou un véhicule qui n'existe plus (`20261224022300`) | le lien se ferme avec sa raison ; rien n'est effacé ; une liste vide ou illisible ne ferme rien |

Toutes les 15 minutes, de 7 h à 21 h. Le niveau réglé décide : 4 = 24 h pour dire non, puis exécution ; 3 = attend un Ja ; 2 = proposition. Le fait est relu juste avant d'écrire.
Ni le plan, ni la paie, ni rien vers un client.

**Contrôle** : `select public.zwilling_server_rappel(now());` et `select public.zwilling_server_ablage(now());` rendent `{"lauf":"aus"}` sans la clé.
**Rückweg** : retirer la clé ; l'app ouverte reprend les ordres comme avant.
**Empfehlung: an**
**Banc** : `src/__tests__/c2-stufe4-1223/rappel-pglite.test.js`, `ablage-pglite.test.js`
