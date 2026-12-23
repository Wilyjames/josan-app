# zwilling:vertretung_lauf_1223 — Wer fehlt, wird vertreten; danach kommt alles zurück (23.12.2026)

**Clé** : `read_from["zwilling:vertretung_lauf_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose des migrations 20261223158100 puis 20261223158200.

**Pourquoi** : point 9.6 du verdict du plan. Les faits du Zwilling passaient déjà au remplaçant ; les cloches du profil, non.

## Ce que fait la clé AN (toutes les 15 minutes)
- Plus personne d'un profil n'est là : ses cloches de travail non lues sont aussi chez la Vertretung, avec « In Vertretung für … ». Sans Vertretung présente : l'Einsatzleitung, puis la Geschäftsführung, puis l'Administrator.
- Une seule annonce : « Du vertrittst jetzt: Verwaltung », avec le nombre et le jour du retour. Ce qui attendait déjà ne sonne pas une par une.
- Réglé chez le titulaire : la copie est retirée.
- Au retour : les copies non lues sont retirées, et le titulaire lit combien reste ouvert et combien sa Vertretung a vu.
- Jamais : la paie, et ce qui touche la santé, une absence, un accident ou une candidature. L'annonce dit combien restent chez le profil.
- Aucun droit d'écran n'est ajouté : la Vertretung voit la cloche, pas forcément l'écran derrière. Les droits du jour sont une autre clé (`fix:vertretung_recht_1217`).

**Rückweg** : « aus » ou absente → au passage suivant, les copies non lues sont retirées. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-plafonds-1223/`.
