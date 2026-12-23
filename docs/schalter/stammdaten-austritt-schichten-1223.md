# stammdaten:austritt_schichten_1223 — qui part libère ses Schichten, même retiré par la Verwaltung

**Clé** : `read_from["stammdaten:austritt_schichten_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : Verwaltung (retire la personne), Einsatzleitung et tout profil qui a déjà le Schreibrecht du plan (libère). Aucun droit changé, aucun calcul de paie touché.

**Le défaut** : la Verwaltung peut retirer une personne, mais pas écrire le plan. Les Schichten à venir restaient à son nom, « bestätigt », et l'Einsatzleitung n'apprenait rien : le matin, personne ne vient.

**Ce que fait la clé** :
- au retrait, une cloche à l'Einsatzleitung : « 12 Schichten neu besetzen », le nom et les premiers jours ; « kritisch » si la première est dans les trois jours ; elle ouvre la Baustelle ;
- au Wochenplan, une bande : « … ist ausgeschieden und steht noch in 12 Schichten », avec la liste (jour, heure, Baustelle, Funktion) et « Ersatz suchen » pour chacune (la Ersatzkette qui existe) ;
- « Alle aus dem Plan nehmen » : rien ne part tout seul, seulement à ce clic. Le nom part, le poste reste ouvert, une ligne de Verlauf par Schicht. Les jours passés ne bougent pas.

**Sans clé, corrigé quand même** : la Ersatzkette accepte une personne partie (elle exigeait une Abwesenheit déclarée, donc jamais) ; le Verlauf n'écrit plus « entfernt » pour des Schichten qui sont restées, et la boîte dit à la Verwaltung que les Schichten restent au plan.

**Rückweg** : « aus » ou absente → plus de cloche ni de bande ; rien à ramener.

**Empfehlung: an**

**Bancs** : `src/modules/stammdaten/__tests__/austritt-plan-1223.test.jsx`.
