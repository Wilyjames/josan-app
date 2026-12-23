# zwilling:selbst_aufraeumen_1223 — Der Zwilling räumt selbst auf, was keinen Grund mehr hat (23.12.2026)

**Clé** : `read_from["zwilling:selbst_aufraeumen_1223"] = "an"` — **livrée AUS** (absente). **Empfehlung: an**, après la pose de la migration 20261223140000 et 20261223142000.

**Pourquoi** : ordre du Chef du 23.12.2026, « pourquoi est-ce que ça ne va pas plus loin ? ».

## Ce que fait la clé AN
- **App** : après un passage des déclencheurs (`src/lib/vernetzung/lauf.js`), elle dit au serveur quels faits existent encore (`zwilling_auftraege_gesehen`), une fois par heure et par session.
- **Serveur, chaque heure à la minute 38** (job `zwilling-stau-waechter`) :
  - un ordre remplacé par un plus récent pour la même chose est retiré ;
  - un ordre dont le fait n'est plus vu depuis 5 jours est retiré (14 jours si ce geste n'a plus aucun fait), seulement si l'app a tourné dans les 48 dernières heures ;
  - un ordre sans réponse depuis 14 jours est « abgelaufen » (migration 20261223143000) ; il ne revient qu'après 7 jours, si son fait existe encore ;
  - un fait du Kompass qu'aucun navigateur ne redit depuis 7 jours est fermé ;
  - une cloche de bureau restée chez un compte désactivé est retirée ; si aucun compte actif ne l'a eue, une copie part d'abord à la personne qui porte ce profil aujourd'hui (30 jours au plus, jamais une simple info).
- La raison est gardée à chaque fois. Un ordre retiré dont le fait revient est rouvert. Un « Nein » d'une personne ne l'est jamais.
- Jamais : la paie, un ordre de niveau 4, un ordre d'un dossier, une suppression.

**Rückweg** : « aus » ou absente → comme hier. Inverse dans `supabase/rollback/`.

**Bancs** : `src/__tests__/c2-blockaden-1223/`, `src/lib/vernetzung/__tests__/pflege-1223.test.jsx`, `src/modules/zwillingRegler/stau/__tests__/`.
