# zwilling:plafonds_1223 — Sieben kleine Schritte macht der Zwilling allein (23.12.2026)

**Clé** : `read_from["zwilling:plafonds_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose des migrations 20261223140000 puis 20261223158000.

**Pourquoi** : ordre du Chef du 23.12.2026, « tout réglé pour que ça tourne seul ».

## Ce que fait la clé AN
Sept pas passent de « nach Ja » (niveau 3) à « seul » (niveau 4) : 24 h pour dire Einspruch, puis l'app exécute.
- Überfällige Anforderung erinnern (une fois par jour, sept jours au plus ; ensuite une question Ja / Nein)
- Überfällige Tankanfrage nachfassen (la cloche va au bureau)
- Ablaufendes Dokument beim Mitarbeiter anfordern (une cloche dans l'app, par palier)
- Ersetztes Dokument ins Archiv (seulement si un plus récent est vérifié ; jamais un papier médical)
- Doppeltes Foto in den Papierkorb (même fichier, même Kasten)
- Zeiger auf ein Objekt schließen, das es nicht mehr gibt
- Bestand einer stornierten PSA-Ausgabe zurückbuchen

Ce qui attendait déjà un Ja pour ces pas reçoit le même délai de 24 h.

## Les garde-fous
- Juste avant d'écrire, le fait est relu. Disparu : rien n'est écrit, et l'ordre est retiré avec sa raison s'il manque encore 24 h plus tard. Pas lisible : rien, nouvel essai au passage suivant.
- Seule une session qui a le droit d'écrire dans le Bereich exécute. Sinon l'ordre attend une session qui l'a.
- Le niveau réglé reste au-dessus : réglé sur 3, la question Ja / Nein reste.
- Trois de ces pas ont un « Rückgängig » (Dokument, Foto, Zeiger). Une cloche partie et un retour de stock n'en ont pas.
- L'exécution se fait dans une app de bureau ouverte.

**Rückweg** : « aus » ou absente → les plafonds d'hier ; un ordre pas encore exécuté redevient une question Ja / Nein. Inverse dans `supabase/rollback/`.

**Bancs** : `src/lib/vernetzung/__tests__/plafonds-1223.test.js`, `src/__tests__/c2-plafonds-1223/`.
