# planspiel:pupitre_regeln_1217

**Clé** : `read_from["planspiel:pupitre_regeln_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → le Steuerpult de `planspiel:pupitre_1217` tel quel, à l'octet (rendu), aucune feuille de style de plus, aucune écriture.
N'agit que là où `planspiel:pupitre_1217` est « an » (le Steuerpult sous la ville du Planspiel).

**Profil** : Einstellen der Stufen nur Geschäftsführung (`chefin`, mit Freigabe des Servers); andere Büro-Profile mit Steuerpult sehen „Einstellen: nur die Geschäftsführung.“ ohne Knopf. Rechte unverändert.

**Pourquoi** : ordre de la Chefin (17.12, plan 1217, fenêtre P, lot P2) — « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. On doit le voir sur le Planspiel. Sur le Planspiel, on doit pouvoir régler tout le système. » Seule la Geschäftsführung règle.

**Ce que fait la clé** (lot P2, RÉGLER) : la barre « Einstellen » du Steuerpult et, sur chaque Ablauf, « Stufe einstellen ».
- Qui : profil « chefin » ET `darf` rendu par le serveur (`zwilling_ablauf_stufen_lesen`) ; tout autre profil voit « Einstellen: nur die Geschäftsführung. » et aucun bouton. Le serveur garde ses propres refus (42501).
- Par Ablauf : Stufe 0 … son plafond (le code de ses pas, `gesteDeckel`, jamais au-dessus de 4 : Stufe 5 n'est pas construite), par `zwilling_ablauf_stufe_setzen` (la porte de « Ketten », KettenRegler.jsx), Grund de 3 à 300 signes obligatoire.
- Par Bereich : la Selbstständigkeit du Bereich 1 … 4 par le geste « selbst » existant (`zwilling_selbststaendigkeit_setzen`), pour les Bereiche de la ville (Netz, Planung, Terrain, LN, Ressourcen, Verwaltung, Kommunikation). Geld : jamais ici (décision de la Chefin, Lexoffice), ses Abläufe oui, un par un.
- « Bereich auf Maximum » et « Alles auf Maximum (außer Lohn) » : un aperçu avec le compte exact (Abläufe, Bereiche), puis « Ja, anheben ». Les Bereiche sous 4 montent à 4 (jamais baissés), puis chaque Ablauf sous son plafond reçoit son plafond (sauf s'il le tient déjà du Bereich monté). Un réglage à la fois, arrêt au premier refus du serveur, puis relecture.
- Rückgängig : le dernier réglage (ou la dernière série) est remis aux valeurs d'avant, ordre inverse, Grund « Rückgängig: … ». Sans ligne propre avant, l'Ablauf reçoit la Stufe qu'il avait avant le réglage.
- Lohn : jamais réglé (« Lohn: manuell »), l'onglet Lohn reste en lecture seule ; aucun fichier de paie n'est lu.

**Ce que la clé ne fait PAS** : aucune clé du moteur allumée ou éteinte, aucune fonction serveur neuve, aucune écriture directe en base, jamais la paie.

**Fichiers** : `src/modules/planspiel1215/host/pupitre/{regeln.js, PultRegler.jsx}`, `src/modules/zwillingRegler/vernetzung/pultPorten.js`, `host/schalter.js` (`pupitreRegelnAn`).

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-regeln-1217.test.jsx`, `pupitre-1217.test.jsx`, gardes `planspiel-1215-garde/*`, `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — Stufe par Ablauf et Selbstständigkeit par Bereich, Geschäftsführung seule, par les portes existantes. Grund obligatoire, Rückgängig ; Geld jamais au niveau Bereich, Lohn jamais réglé ; hors R3. Ordre de la Chefin (17.12).
**À allumer avec** : `planspiel:pupitre_1217` (obligatoire) et `planspiel:pupitre_probe_1218`.
**Rückweg** : `update public.app_config set value = value - 'planspiel:pupitre_regeln_1217' where key = 'read_from';` (les réglages déjà posés restent ; « Rückgängig » les défait).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** « Alles auf Maximum (außer Lohn) » ; les Abläufe projekte restent plafonnés à 2 par le serveur (migration 600000 de la pose n).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
