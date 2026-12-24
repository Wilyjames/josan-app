# planspiel:alles_lesen_1223 — tout le Planspiel en lecture, pour les 15 profils du bureau (compte 2, 23.12.2026)

**Clé** : `read_from["planspiel:alles_lesen_1223"] = "an"` — **livrée AUS** (absente). Lue par le serveur (`planspiel_alles_lesen()`) et par l'app (`planspielFassung/direkt/lesesicht.js`).
**Migrations** : `20261223149100` puis, après 20261223621000, `20261223659100`. Le droit vient de `20261223661000` (C2-ROLLEN16) : sans elle, rien ne s'ouvre.
**Profil** : les 13 profils du bureau hors direction. **Retour / Rückweg** : clé absente ou ≠ "an" → le jugement d'hier. SQL : `update public.app_config set value = value - 'planspiel:alles_lesen_1223' where key = 'read_from';` Retour complet : l'inverse de 659100, puis celle de 149100.

- Avec la clé, le moteur du Planspiel lit comme la Geschäftsführung ; la personne garde son profil, ses boutons et ses passations. Coûts et résultats compris.
- **Pièces médicales** : la barrière est la catégorie, au serveur (sans catégorie = médicale). Aucune ne sort. Le Planspiel ne reçoit que « planbar » ou « fehlt / abgelaufen / ungeprüft » par personne et par jour, sans type de visite ni date.
- **Kraftstoff-Beträge** : le masque de l'Einsatzleitung (P023-D1) tombe sur le chemin de lecture du Planspiel seulement ; dans l'app et à l'écriture, il reste.
- **Champ par champ** (`20261223156000`, C2-ANSCHLUSS-MITTEL) : compte de congés, points de la Notation avec leur jour, coûts de la Verwaltung (sans libellé ni personne, jamais un poste qui sonne la paie), état des Tankbelege en comptabilité (`planspiel_buchung_stand_1223`). Les clés et la table restent fermées. Retour : son inverse, avant celle de 659100. Banc : `felder-lesen-pglite.mjs`.
- `planspiel:rechte_1223` éteinte : tout le bureau lit. Allumée : seulement qui porte `planspiel.lesen`.
- L'ouverture ne vaut que pour les demandes du Planspiel (en-tête `x-client-info: josan-planspiel`). Aucun autre écran ne montre davantage.
- **Reste fermé** : paie et coûts par personne, somme des salaires par chantier, mesure du Lohn, Verbandbuch, documents médicaux, motifs privés d'absence. Aucune écriture ne s'ouvre.
- Bancs : `scripts/planspiel-direkt-1223/alles-lesen-pglite.mjs`, `alles-lesen-app.mjs`, `lese-unterschied.mjs`.

**24.12 (A4) : la question « planbar ? » part de nouveau.** Deux gardes du client, plus jeunes que cette clé, ne la posaient plus pour un profil sans les six droits (Fuhrpark, LN-Management …) : « Nachweise der Personen: nicht gelesen » à la place de « Nichts ». Dans le moteur du Planspiel elle part, le serveur juge (149100) ; ailleurs, rien ne change. Restent différents, exprès : Vertragsstunden, jour d’une demande d’absence.
