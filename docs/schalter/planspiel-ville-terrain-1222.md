# planspiel:ville_terrain_1222 — Planspiel : l'employé et le Sakra sur place, leur chaîne et une seule prochaine action (compte 4, K8, 22.12.2026)

**Clé** : `read_from["planspiel:ville_terrain_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/ville-terrain/schalter.js`.
**Retour** : « aus » ou absente → la ville, ses intérieurs et l'app Mitarbeiter d'hier ; aucun morceau chargé, aucune lecture de plus. Aucune donnée écrite.

**Pourquoi** : concept V1 ch. 6 « Terrain » (« l'employé voit sa propre chaîne… Une seule prochaine action »), V2 §10.5, Planspiel §2 plan B (l'employé et le Sakra sur place sont des nœuds). Lignes G.7, 2B.2.

**Profil** : les 15 profils du bureau dans le Planspiel ; le nom d'une personne seulement avec le droit `ansicht.plan`, chaque source seulement si le profil a son écran. Le Mitarbeiter dans son app : ses propres données.

## Ce que fait la clé AN

- **Carte** : l'étiquette des deux nœuds dit combien aujourd'hui et la prochaine chose à faire, sans nom. Les plaques de nom ont leur propre clé, `planspiel:ville_terrain_namen_1222`. Une personne choisie : son chemin numéroté, tracé de lieu en lieu dans la ville.
- **Fiche et intérieur** des deux nœuds : le chemin dessiné de la personne (Schicht, Fahrt, Unterkunft, Material, Dokumente, Arbeit ; pour le Sakra : Team, Arbeit, Leistungsnachweis, Prüfung), une seule prochaine action, puis Treffpunkt, Mitbringen, Ansprechpartner, Änderungen. « In der Stadt zeigen » mène à la carte. L'intérieur garde dessous « Terrain und Telefon » et les autres sections du lieu (h94 : plusieurs pieds) ; avec `planspiel:innen_modell_1222`, le Sakra a son intérieur et le chemin s'y pose.
- **App Mitarbeiter › Heute › « Mein digitaler Zwilling »** : en TEXTE, aucun dessin (ordre du Chef, 23.12.2026 : « la version text est suffisante ») : le titre, chaque maillon de sa chaîne, « Als Nächstes », « Alles ansehen ». Aucun morceau de la ville n'est chargé sur son téléphone.
- **Une seule source sur « Heute »** (AU-4.2c) : « Als Nächstes » de cette carte montre la ligne « Dringend » de « Noch offen », sinon le maillon à régler, sinon la première ligne de la liste ; avec la porte de cette ligne et « danach N weitere ». Jamais « Alles erledigt » tant que la liste n'est pas vide ou pas toute lue. Au retour sur Heute, les Nachweise sont relus.
- **Dans le Planspiel** : sous le chemin, « Schicht jetzt » ou « Letzte Schicht » (Ankunft aus « Ich bin vor Ort », Anwesenheit, puis Nachweis) et, pour le Sakra, « Letzter Nachweis » (im Büro, angenommen). Un membre du Team pas encore gemeldet aujourd'hui est la première action du Sakra.
- Schicht refusée : « abgelehnt », on attend la Planung ; modifiée ou à confirmer : la barrière est devant la Schicht.
- Une source non lue se dit « nicht gelesen » ; un nom de pièce médicale seulement avec l'écran Medizinisch, un Führerschein seulement avec son écran. Les Aushänge viennent de la lecture du Wochenplan (« Lesebestätigung fehlt »), les signatures de l'écran Leistungsnachweise ; ce que le profil n'ouvre pas est nommé : « Dein Profil öffnet nicht: … ».

## Empfehlung

**Empfehlung: an** — avec `concept:planspiel_1215`. Les confirmations viennent de la même lecture que `fix:planspiel_l9b_status_1221`.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : le dossier `plan1222/ville-terrain/`, `host/pied1221/ortVorOrt1222.js`, le fichier `plan1222/compte4/lots/ville-terrain.js`, la lecture de la clé dans `maHeute/components/DeinStand.jsx` (« Als Nächstes » d'après la liste), le prop `offen` dans `ma-design/MaHeute.jsx`, cette fiche.

## Standardwerte

Les pièces : la Vorschau de l'app Mitarbeiter, 30 jours, comme aujourd'hui.
