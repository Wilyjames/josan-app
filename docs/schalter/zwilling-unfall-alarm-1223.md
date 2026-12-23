# zwilling:unfall_alarm_1223 — Ein Arbeitsunfall klingelt sofort bei der Geschäftsführung (23.12.2026)

**Clé** : `read_from["zwilling:unfall_alarm_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223158100. Exige `ma:arbeitsunfall`.

**Pourquoi** : point 4.8 du verdict du plan. Hier, les cloches partent du téléphone du salarié, et la Geschäftsführung n'en reçoit aucune.

## Ce que fait la clé AN
- Dès que la déclaration est enregistrée, le serveur envoie une cloche « kritisch » à la Geschäftsführung. Aucune autre étape n'est attendue.
- Toute la Geschäftsführung est absente ou sans compte utilisé : aussi chez sa Vertretung, sinon l'Einsatzleitung, sinon l'Administrator.
- Le texte dit la Baustelle et l'heure. Jamais le nom, le déroulé, la partie du corps ni l'incapacité : cela reste au Verbandbuch.
- Une cloche en échec ne bloque pas la déclaration. Une déclaration archivée retire la cloche.

**Rückweg** : « aus » ou absente → comme hier. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-plafonds-1223/`.
