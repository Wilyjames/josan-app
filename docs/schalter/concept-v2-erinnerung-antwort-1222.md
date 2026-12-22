# concept:v2_erinnerung_antwort_1222 — V2 · eine Antwort nimmt überflüssige Erinnerungen sofort zurück (concept §4.1, C2-KONZEPT-RESTE P6d)

**Clé** : `read_from["concept:v2_erinnerung_antwort_1222"] = "an"` — AUS par défaut. Serveur (`public.v2_erinnerung_antwort_an()`, migration `20261222140000_v2_erinnerung_antwort_1222.sql`) et une ligne dans `src/modules/koordination/repository.js` (Aufgabe réattribuée).

**Profil** : kein eigener Bildschirm — alle Profile mit Glocke (Mitarbeiter, Sakra, Einsatzleitung, Geschäftsführung, Abteilungen): eine Erinnerung verschwindet, sobald die Sache beantwortet ist.

**Rückweg** : clé ≠ "an" → les quatre déclencheurs sortent tout de suite sans rien lire et la ligne client ne fait rien : comportement identique à hier. Ce qui reste en base : les cloches déjà retirées restent retirées (`zurueckgezogen_am`), rien n'est effacé. Inverse : `supabase/rollback/20261222140000_v2_erinnerung_antwort_1222_inverse.sql`.

**Empfehlung: an** — nimmt nur zurück, sendet nichts, löscht nichts. Migration zuerst.

## Was der Schlüssel tut
- **Anforderung beantwortet** : les rappels `anf:*` de cette personne partent ; quand plus personne n'est ouvert, ceux de l'émetteur aussi (`auto-terrain:anf-absender`, `:anf-schliessen`). Une checkliste à moitié cochée reste ouverte : le rappel reste.
- **« Vor Ort » gemeldet** : les rappels au Mitarbeiter, au Sakra et à l'Einsatzleitung pour CETTE Schicht et CETTE personne partent. **« Feierabend » gemeldet** : le rappel Feierabend aussi.
- **Meldung zurückgezogen** : le transfert à la Geschäftsführung part avec le message d'origine. Une simple lecture ne suffit pas.
- **Urlaub / Tankanfrage entschieden** : la relance du QM part. Une demande en Rückfrage, un statut inconnu, une demande introuvable ou une liste illisible : la relance RESTE.
- **Aufgabe neu zugewiesen** : l'ancien porteur perd son rappel d'échéance.

Toute erreur est avalée : la réponse, le check-in ou la décision s'écrivent toujours.

- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune heure ni aucun montant n'est lu.

Bancs : `src/modules/v2/propagation/__tests__/erinnerung-antwort-1222-pglite.test.js`, `src/modules/koordination/__tests__/aufgabe-neu-zugewiesen-erinnerung-1222.test.js`.
