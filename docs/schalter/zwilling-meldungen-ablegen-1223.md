# zwilling:meldungen_ablegen_1223 — Alte reine Informationen verlassen die Glocke (23.12.2026)

**Clé** : `read_from["zwilling:meldungen_ablegen_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223143000 (et de 20261223142000, qui porte la tâche de l'heure).

**Pourquoi** : 7 763 messages ouverts du bureau ont plus de 14 jours ; la plupart ne demandent rien. Décision relayée par COORD2 le 23.12.2026.

## Ce que fait la clé AN
- Chaque heure, une cloche du bureau de plus de 14 jours qui ne fait qu'informer est retirée : réponses au Wochenplan, Tankfreigabe, protocole de véhicule, attribution d'un logement, Antrag tranché, statistique. 5 000 par passage.
- Retirée, jamais effacée ; la raison est gardée (`daten.zurueck_grund = "info_abgelegt"`).
- Avec la migration 20261223143200 : une Bewertung tranchée, un Nachweis repris dans l'Akte et une Absage d'un jour passé sont retirés aussi, sans attendre 14 jours (raison « erledigt » ou « vorbei »).
- Avec la migration 20261223144200, **même kritisch** : après 14 jours, un droit changé, une Baustelle supprimée du plan, un problème de Schicht ; une Schicht modifiée quand sa semaine est passée ; un rappel du Netz dès que son étape n'est plus ouverte ; une tâche attribuée quand elle est finie.
- Un rappel du Netz dont l'étape est encore ouverte reste, même vieux : quelqu'un doit agir.
- Jamais : une autre cloche kritisch, la paie, un Mitarbeiter, une Absage, un Nachweis ou une Bewertung qui attend encore un geste.

**Rückweg** : « aus » ou absente → plus rien n'est retiré ; ce qui l'a été reste retiré. Inverse dans `supabase/rollback/`.

**Banc** : `src/__tests__/c2-blockaden-1223/`.
