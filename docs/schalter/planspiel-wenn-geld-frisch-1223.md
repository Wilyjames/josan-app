# planspiel:wenn_geld_frisch_1223 — « Was wäre, wenn? » : les coûts suivent l'app (compte 4, 23.12.2026)

**Clé** : `read_from["planspiel:wenn_geld_frisch_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/wennGeldFrisch1223.js`.
**Profil** : comme `planspiel:wirtschaft_1222`, avec laquelle elle va (et `planspiel:wenn_eins_optionen_1222`) : le droit aux montants. Sans ce droit, rien n'est lu.
**Retour / Rückweg** : clé absente ou ≠ "an" → la lecture d'hier. SQL : `update public.app_config set value = value - 'planspiel:wenn_geld_frisch_1223' where key = 'read_from';`

## Le défaut
Le budget et les projets montrés dans « Wenn? » étaient lus une fois par jour et par session ; les prix, au plus toutes les 5 minutes. Une facture, un contrat ou une Schicht changés à 9 h n'apparaissaient pas avant le lendemain ou un rechargement.

## Avec la clé
- Tout est relu **à l'ouverture** de « Wenn? ».
- Tant que l'écran est ouvert, tout changement d'une donnée utilisée ici le fait relire (cette fenêtre ou un autre poste) : 2 s de calme, puis au plus une relecture toutes les 30 s. Les anciens chiffres restent pendant la lecture.
- **Un clic ne relit rien** : autre question, autre possibilité, repeinture de la ville.
- Seule la partie touchée est relue (les prix, ou le bilan).
- L'option à l'écran reste la même si les prix changent ; seul « empfohlen » se déplace. Une hypothèse tapée reste.
- Onglet caché : au retour. Temps réel coupé : toutes les 5 minutes, écran ouvert.

## Limites
Ce qui ne passe pas par `app_state` (tables Kraftstoff, sommes calculées par le serveur) ne sonne pas : relu à la prochaine ouverture. Le bloc « Wirtschaft » des bâtiments garde sa règle et son bouton « Neu lesen » ; il profite du bilan relu ici.

**Empfehlung: an** — avec `planspiel:wirtschaft_1222`.

Bancs : `src/modules/planspiel1215/host/plan1222/wirtschaft/__tests__/frisch-1223.test.jsx` (UTC et Europe/Berlin).
