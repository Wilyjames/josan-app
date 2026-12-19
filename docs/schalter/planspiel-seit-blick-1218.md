# planspiel:seit_blick_1218

**Clé** : `read_from["planspiel:seit_blick_1218"] = "an"` — AUS par défaut, côté client seulement (aucune migration, aucune
fonction serveur neuve). Lue par `src/modules/planspiel1215/seit/schalter.js` (`seitBlickAn`). N'agit que dans la ville
(`concept:planspiel_1215` AN, profils du bureau). Lot E3 du Planspiel jumeau (LISTE-RESTE-V2-1218 §A ; étude V2·3 §D.3, §D.9, §E3).

**Ce que livre ce lot (fenêtre V2)** :
- `src/modules/planspiel1215/lesen/fil.js` — lecteur PUR `lesenFil(quellen, { profil, heute })` (garde ④) : les entrées du
  Verlauf (lues par l'hôte avec `tabelleLesen({ von, max: 200 })`, porte `verlauf_seite`) → une ligne par événement, rangée
  sur son bâtiment (table §D.9 : Woche, Projekte, Garage, Tankstelle, Gästehäuser, Lager, Rathaus, Schule, Markt, Abläufe,
  Zentrale, Kiosk, Post, Portal, Unfallmeldung, Hinterhof ; domaine inconnu → « ohne Gebäude », jamais deviné), heure de
  Berlin, « nachgereicht » (arrivée après le dernier regard, datée d'avant), sans doublon (id, ids déjà montrés ; R22 : un
  dossier = une ligne avec son compte).
- `src/modules/planspiel1215/seit/SeitBlick.jsx` — le journal « Seit deinem letzten Blick » : titre + compte, boutons des
  bâtiments touchés (`onGebaeude`), liste. Aucune lecture, aucun état, aucune minuterie ; styles en rem posés clé AN.
- Le montage (lecture du Verlauf dans `host/puls.js`, « zuletzt gesehen », ouverture, allumage du bâtiment) est fait par
  PLANSPIEL dans `host/**` : ce lot n'y touche pas.

**Jamais montré** : la paie (domaines `lohn*`, `zeitbefund`, `geld`, `abschluss`, `monatsabschluss`, `bueroabschluss`,
`steuerfaelle`, `erloeszuordnung` ; demandes Vorschuss, Reklamation, Nachmeldung) — retirée, seulement comptée en interne ;
une absence (Krank, Urlaub, domaine `abwesenheit`) devient « abwesend » sur la Woche, sans type, sans motif, sans objet, sans
nom ; un texte de message ; `grund`, `details`, `vorher`, `nachher` ; un montant ; un nom de personne hors Leitung
(chefin, master). Technique, démo et Glocke : hors ville.

**AUS** (absente, illisible, ≠ « an ») : `SeitBlick` rend `null` (chaîne vide), aucun style posé : la ville d'hier.
**AN** : le journal se rend avec ce que l'hôte lui passe ; sans lecture du Verlauf, il dit « Verlauf nicht gelesen »,
jamais « 0 Ereignisse ».

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/fil.test.js` (22) et
`src/modules/planspiel1215/seit/__tests__/seit-blick-1218.test.jsx` (11), UTC et Europe/Berlin (23:30 UTC le 27.03.2027 →
28.03. à Berlin, nuit du passage à l'heure d'été, vacation 22:00 → 06:00) ; gardes `planspiel-1215-garde/*` vertes.

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS (aucun état serveur).
