# RENDU — dok-pruefung-glocke — 2026-11-21T01:40:16Z
CLÉ NEUVE, AUS : verwaltung:pruefung_glocke_erledigt_1121 ("an"). Peut passer dans le train (aucun droit neuf, aucune écriture Lohn/Zeitbefund).
Branche m8/nuit-dok-pruefung-glocke-1121 · tête 4b32a05158 · tree 1e6291ec39 · base 3858760959.
Fichiers : src/modules/verwaltung/repository.js 2+/2− (4121 lignes, inchangé) ; src/modules/verwaltung/pruefungGlocke.js +50 (neuf) ; docs/schalter/verwaltung-pruefung-glocke-erledigt-1121.md +26 ; banc +91.
Geste VIVANT : VerwaltungBereich.jsx:1212 → hooks.js:108 → dokumentPruefen (repository.js:1276).
Défaut : la Verwaltung déclare une pièce « ungültig » / « unklar » → cloche dok-pruefung:<dokId> chez le Mitarbeiter (« Dokument ungültig » + motif, wichtig). Elle reprend son verdict en « geprüft » : aucune porte ne retire la cloche (mesure : « dok-pruefung » n'apparaît qu'à l'émission l.1308 et au lecteur nachweisStand.js). Le profil dit « geprüft », la cloche dit encore « Dokument ungültig ».
ROUGE avant (base) : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/dok-pruefung-glocke-erledigt.test.js --maxWorkers=2 → EXIT=1, 2 échecs / 4 : « expected "Mock" to be called 1 times, but got 0 times » (zurueckziehenAlle jamais appelée) et le cas HORS LIGNE.
VERT après : même commande → EXIT=0, 4/4 : verdict repris = retrait de CETTE cloche seule ; refus sur refus = rien retiré ; HORS LIGNE (porte muette, puis porte qui lève) = le contrôle rend la main, verdict écrit ; TÉMOIN clé absente / "aus" / "ein" = porte jamais appelée.
Le retrait est en tâche de fond (void), jamais attendu.
Banc à la PORTE (espions sende / zurueckziehenAlle), dit : la cloche d'une pièce ne vit que dans la table (notifications/repository.js l.906), le monde en mémoire ne la garde pas — pas de mesure sur la table (PGlite non monté ici).
Voisins : nuit-1121-personal, src/__tests__/verwaltung, modules/verwaltung/__tests__, modules/ma-profil/__tests__, corr-verwaltung-1111, gate-sweep ×3, torwache-zitat, droits-fuites, df-push-spiegel-pglite → 189 fichiers, 2020 tests, EXIT=0 ; lauf4/kontrollen.test.js 10/10 ; eslint 0.
Ce que voit l'utilisateur : AUS — rien ne change. "an" — profil Mitarbeiter, cloche : la ligne « Dokument ungültig — <motif> » disparaît quand la Verwaltung pose « geprüft » sur la pièce.
Non corrigé, dit : la pièce refusée supprimée ou remplacée par une neuve garde sa cloche (non mesuré). Hérités : aucun. Pas lancé : chaîne LAUF 4 entière et navigateur (aucun écran touché : une porte de repository), suite complète.
