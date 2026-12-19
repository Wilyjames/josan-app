# planspiel:ablauf_innen_1218

**Clé** : `read_from["planspiel:ablauf_innen_1218"]` = "an". AUS par défaut, côté client seulement : aucune fonction serveur neuve, aucune migration, aucune écriture.
**Rückweg** : clé absente, illisible ou différente de "an" → l'hôte ne monte pas l'intérieur d'un Ablauf ; la liste des Abläufe et le Steuerpult restent ceux d'aujourd'hui, à l'octet (ce lot ne touche aucun fichier de l'hôte).

**Profil** : Büro-Profile im Planspiel: Leitung und Büro sehen das Innere aller 700 Abläufe, andere Profile nur ihre eigenen; nur Lesen, Lohn nur als Titel. Rechte unverändert.

**Pourquoi** : ordre COORD (18.12. 22:31Z) — « un INTÉRIEUR pour CHACUN des 700 Abläufe » : chaque élément du Planspiel est un Planspiel en lui-même (ordre du Chef, 18.12. 19:50 Berlin) ; un seul catalogue, celui du Steuerpult (décision D1, `lesen/ablaeufeKatalog1217.gen.json`).

**Ce que fait la clé** (PLANSPIEL-2 : lecteur et vue ; PLANSPIEL : montage) :
- **Lecteur pur** `src/modules/planspiel1215/lesen/innen/ablauf.js#lesenInnenAblauf(quellen, { profil, heute, rechte, selbst, ziel, kw })` au contrat des intérieurs (`_innen.js`) :
  - pour chaque pas : l'écran, le droit, le déclencheur (repris du pas 1216 du même geste, sinon « nicht gelesen »), qui le porte (le profil ; noms par `namenRegel` : bureau = nom passé par l'hôte dans `profilNamen`, Mitarbeiter = « Du » sur ses propres pas, sinon aucun nom), l'Obergrenze du pas, la Stufe wirksam, le Rückweg, les Aufträge offen ;
  - pour l'Ablauf : la Stufe, la Stufe wirksam, l'Obergrenze, ce qu'il fait seul — LE relevé du Steuerpult (`lesen/pupitre.js#pupitreLesen`, lecteur unique `stufeFuer`), jamais recalculé ;
  - la semaine (curseur KW `kw`, sinon celle de `heute`) : Aufträge neu, offen, ausgeführt, abgelehnt dans la KW ;
  - le signal du relevé (Glocke, Chat, …, à qui) et son compte dans la file `signale` ;
  - les liens pas → pas suivant, Ablauf → Abläufe suivants (`weiter`, avec leurs titres).
- **Paie** (72 Abläufe « lohn ») : le titre seul, « Lohn: manuell », aucun pas, aucune semaine.
- **Absence** : un ordre ne dit que « Schritt einer Abwesenheit » ; jamais `entwurf`, `ergebnis` ni `grund` d'un ordre.
- **Droits** : `rechte` lisible ET (Leitung ou bureau : les 700 ; un autre profil : les Abläufe qui portent son profil ou « jedes »). Sinon `{ domaene: "ablauf", verweigert: true }`, rien d'autre.
- **`ablaufInnen(id)`** : vrai pour les 700 ids 1217 et les ids 1216 qui ont un pendant ; c'est ce que `lesen/liste.js` (PLANSPIEL) branche pour le bouton « Innen » d'une ligne. `ablaufInnenId(id)` rend l'id 1217.
- **Vue** `lesen/innen/ansicht/AblaufAnsicht.jsx` : InnenAnsicht, plus le curseur de la semaine (← KW, KW, KW →, « Diese Woche ») et « Danach » (les Abläufe suivants, ouvrables par `onAblauf`). Sans hook ni état.

**Sources** (l'hôte les lit — les mêmes que `host/pupitre/pupitreDaten.js#pultLesen`) : `{ karte, ablaufStufen, autopilotStufen, auftraege, netzVerlauf, profilNamen, signale }`. Une source absente → « nicht gelesen », jamais 0.

**Ce que la clé ne fait PAS** : aucune écriture, aucun geste neuf, aucune minuterie, aucune paie, aucun motif d'absence, aucun montant.

**Bancs** : `lesen/innen/__tests__/ablauf-innen.test.js` (les 700, paie, droits, noms, ordres, KW, garde H4), `lesen/innen/ansicht/__tests__/ablauf-ansicht.test.jsx` (vue, boutons, libellés allemands des 700, garde UI).

**Montage dans l'hôte** (PLANSPIEL, 19.12. ; `host/innen.js`, `host/innenMotor.jsx`, `host/innenAnsichten.js`) : « ablauf.<id 1217> » (la Liste, `PL_SEITE.innen`) et « ablauf:<id> » (« Danach », les liens du lecteur, et « Ablauf öffnen » des listes « Abläufe » des intérieurs de domaine, par `ablaufZiel`) ouvrent l'intérieur de CET Ablauf dans la couche des intérieurs. À l'ouverture, les lectures brutes du Steuerpult (`host/pupitre/pupitreDaten.js#pultRohLesen` : Stufen, Autopilot, Aufträge, Netz-Verlauf — aucune porte neuve) ; `signale` n'a aucune lecture dans l'hôte : « nicht gelesen ». Hors « Jetzt » (`planspiel:zeit_1218`), rien de ce qui n'est lu que pour maintenant. Le curseur de la semaine est celui de la ville (`PL.bauWoche` ; avec ZEIT, le Zeitregler, et rien ne bouge hors de sa plage). Aucun « Einstellen » : lecture seule. Clé AUS : aucune de ces portes, l'app d'hier à l'octet. Bancs : `host/__tests__/ablauf-montage-1218.test.jsx` (10) et `host/__tests__/ablauf-browser-1218.test.js` (6, Chromium ; captures dans `docs/plan-1217/planspiel-ablauf/` avec `RELEVES=`).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — lecture seule. Chaque valeur vient du relevé du Steuerpult ou d'une porte existante ; une source absente dit « nicht gelesen », jamais 0 ; aucune écriture, hors R3. Paie : le titre « Lohn: manuell » seul, aucun pas ni compte.
**À allumer avec** : dans le paquet PLANSPIEL intérieurs (`planspiel:innen_ansicht_1218` d'abord), APRÈS le HOTFIX PLANSPIEL (keine_fakezahlen) en prod, et avec `fix:planspiel_namen_recht_1219` (noms par droit). Le bouton « Innen » de la Liste demande aussi `planspiel:liste_1218`. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:ablauf_innen_1218' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** 72 Abläufe « lohn » réduits au titre ; aucun projet réglé ni écrit.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
