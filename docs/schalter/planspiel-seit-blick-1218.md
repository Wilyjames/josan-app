# planspiel:seit_blick_1218

**Clé** : `read_from["planspiel:seit_blick_1218"] = "an"` — AUS par défaut, côté client seulement (aucune migration, aucune
fonction serveur neuve). Lue par `src/modules/planspiel1215/seit/schalter.js` (`seitBlickAn`). N'agit que dans la ville
(`concept:planspiel_1215` AN, profils du bureau). Lot E3 du Planspiel jumeau (LISTE-RESTE-V2-1218 §A ; étude V2·3 §D.3, §D.9, §E3).

**Profil** : Büro-Profile mit Planspiel — Journal „Seit deinem letzten Blick“ im Kopf der Stadt; Personennamen nur für die Leitung (`chefin`, `master`), sonst „abwesend“ ohne Namen. Nur lesend, Rechte unverändert.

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

**Montage dans l'hôte** (PLANSPIEL, 19.12. ; `host/seitHost.jsx`, `appDaten.jsx`, `leser.js`, `pulsLesen.js`, `zeitHost.jsx` ;
la ville : `plan/p7-live.js#PL.seitPlatz`, `plan/p6-seite.js#PL.innenStart` ; audit H3, CV:779) :
- **Lire** par la porte de l'app `tabelleLesen({ von, max: 200 })` (`src/lib/verlaufTabelle.js`, `verlauf_seite`) : aucun appel serveur
  écrit dans le Planspiel. Journal éteint (`verlaufGanzAus`) ou hors table (mode d'écriture ≠ tables / dual) : rien n'est demandé,
  « Verlauf nicht gelesen ». `von` = `vonFuer` (lesen/fil.js, marge 2 min) de la dernière lecture réussie, sinon de « zuletzt
  gesehen » ; aucun regard : minuit de Berlin du jour (« l'hôte lit le jour »). Les ids déjà là sont écartés ; au plus 200, les plus
  récents (« nur die neuesten ») ; une lecture tombée garde la dernière image.
- **Quand** : à l'ouverture, à chaque relecture complète, à chaque réveil du pouls (`pulsLesen.js`, « fil » dans `_teil`, clé
  `planspiel:jumeau_live_1218`) et au filet de 60 s.
- **« zuletzt gesehen »** : l'heure de la dernière lecture réussie avec la ville à l'écran ET en « Jetzt », gardée sur CE poste pour CE
  profil (`localStorage`, `ps1215:seit-blick:<profil>`) ; jamais envoyée (la ville n'écrit rien, CV:958).
- **Montrer** : `<SeitBlick/>` dans la place que la ville pose en dernier dans son en-tête (`PL.seitPlatz`) : sous le titre et la
  Zeitleiste quand l'en-tête est en bloc (≤ 72rem), après les outils quand il est en rangée ; ouvert, il descend sur la ville sans
  couvrir un outil ; profils du bureau seulement.
- **Un bâtiment du journal** ouvre son univers s'il en a un dans la ville : Woche, Garage, Gästehäuser, Lager, Rathaus → les
  Quartiere (E5, le quartier choisi) ; Zentrale → l'Autopilot (E6, « Eingestellt » choisi) — par `PL.innenStart` ; sinon (Post, Markt,
  …, ou clés des univers AUS, ou profil sans droit) ses lignes sont soulignées, un second clic rend tout.
- **ZEIT** : hors « Jetzt », le Verlauf (lu pour maintenant) n'est pas passé : « Verlauf nicht gelesen » (CV:937) ; le journal suit
  la semaine ; une lecture fraîche attend dans « Jetzt » ; rien n'est marqué « vu » hors « Jetzt ».
- **AUS** : `appDaten.jsx` n'importe pas `seitHost.jsx` ; rien n'est lu, rien n'est posé ; `app.lesen` garde ses six lectures.
- **Bancs de l'hôte** : `host/__tests__/seit-host-1218.test.jsx` (16) et `seit-browser-1218.test.js` (8, Chromium ; ⑦ ⑧ : rien ne se recouvre dans l'en-tête), UTC et Europe/Berlin.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — journal réel du Verlauf, par la porte existante `verlauf_seite`. Sans lecture : « Verlauf nicht gelesen », jamais « 0 Ereignisse ». Paie retirée ; une absence = « abwesend » sans motif ni nom ; noms de personne pour la Leitung seule ; hors R3.
**À allumer avec** : rien d'obligatoire ; avec `planspiel:jumeau_live_1218` il suit le pouls, et les bâtiments ouvrent les Quartiere ou la Zentrale quand leurs clés sont AN. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:seit_blick_1218' where key = 'read_from';` (« zuletzt gesehen » reste dans le localStorage du poste, sans effet).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Domaines de paie (lohn*, zeitbefund, abschluss, …) jamais montrés.
