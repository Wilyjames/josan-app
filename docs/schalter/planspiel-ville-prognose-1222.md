# planspiel:ville_prognose_1222 — Planspiel : la prévision dans la ville (compte 4, C4-PROGNOSE, 22.12.2026)

**Clé** : `read_from["planspiel:ville_prognose_1222"] = "an"` — **livrée AUS** (absente). Lignes AU-6.6, AU-9.2, AU-9.3 (minutes), AU-3b.6.

**Retour / Rückweg** : « aus » ou absente → ni bouton ni maison, rien n'est chargé, la ville d'avant. Aucune migration, aucune donnée à défaire : la prévision n'est écrite nulle part.

**Empfehlung: an**

**Profil** : ceux qui lisent le plan (`darf.plan`). Les autres voient le refus habituel, sans chiffre. Un écran que le profil n'ouvre pas est nommé avec son responsable, sans bouton.

**Ce que fait la clé** (AN) :
- sur la carte, à côté de la semaine : « Vorschau ». Un seul mode à la fois (`leben/modus.js`), « Zurück zu Jetzt » rend le direct ; les compteurs du direct ne changent pas ;
- sept arrêts : prochaine heure, aujourd'hui, cette semaine, les suivantes, ce mois, 30 et 90 jours. En ambre pointillé ce qui est attendu, en plein ce qui est déjà ouvert ; ce qui n'a pas de comparaison est dit à part ;
- sur les gares, une pastille par étape ; un trait pointillé avec une horloge mène à l'étape la plus exposée, puis au service responsable ;
- dans la maison « Vorausschau » (`org.voraus`), au-dessus de l'intérieur existant : une pièce par étape de la chaîne, et les Schichten à risque dans leur pièce. Chaque fiche dit ce qui est attendu, ce qui est déjà ouvert, la fiabilité mesurée, les hypothèses, l'heure du calcul et le responsable.
- dans la même maison, « Was eingetroffen ist » : les semaines closes rejouées depuis le lundi 05:40, prévu contre arrivé en minutes, par Baustelle ou par état connu ce lundi (« Je Lage ») ; alertes justes, alertes sans suite, pertes sans alerte, refus, délai de réponse (la moitié des réponses), nombre de cas. L'écart est mesuré, la cause ne l'est pas, aucun euro.

**D'où vient le nombre** : la part des Schichten passées qui se sont perdues alors qu'elles étaient dans le même état, aussi longtemps avant leur début. Moins de 5 cas : aucune estimation. À 30 et 90 jours : la perte médiane des 8 dernières semaines de la chaîne (règle M.6). Étape 1 : une division du contrat sur ses jours ouvrés, dite comme telle.

**La fiabilité** : les semaines passées sont rejouées en masquant tout ce qui est arrivé après l'instant de la décision ; l'écart moyen est écrit à côté du nombre. Sans rejeu possible : « Noch nie geprüft ».

**Correction hors de la clé** : `optimum/prognose.js` (gares, clé `planspiel:plan_konzept_1222`) masque maintenant dans sa relecture les semaines écrites après la prévision (`geschrieben_am`) et dit combien.

**Ce qu'elle ne fait pas** : elle n'écrit rien, ne propose rien au serveur, ne montre ni euro ni paie ; Freigegeben et Bilanz sont des sommes de l'entreprise entière.

**Hypothèse affichée** : un Leistungsnachweis non validé 7 jours après la Schicht compte comme perdu à cette étape.

**Lectures existantes** : celles de la ville (`app._q.leitstand`), `state:conf2`, `state:wa`, `state:antraege` (types et dates seulement).

**Bancs** : `src/modules/planspiel1215/host/plan1222/ville-prognose/__tests__/`, `TZ=UTC` et `TZ=Europe/Berlin` ; passé inventé pour l'app montée : `scripts/planspiel-ville-prognose-1222/vergangenheit.mjs`.
