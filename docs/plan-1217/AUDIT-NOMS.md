# AUDIT-NOMS — les noms des personnes sur les écrans V2 et Planspiel (19.12.2026)

Ordre COORD 05:02Z. Fenêtre V2-MZ. Essai `reprise/pose-1218-n-essai` @f6dfbfac68.

Règle attendue :
- les 15 profils du bureau voient le **vrai nom** de chaque Mitarbeiter ;
- un Mitarbeiter voit **« Du »** pour lui-même, et aucun autre nom, aucune ville, aucun motif d'absence.

## Méthode

- **V2 en données réelles inventées.** Banc `src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx`, construit sur `_echtWelt.js` :
  - noms fictifs ressemblant à de vrais noms (« Erika Beispiel »…) ;
  - identifiants uuid ;
  - **sans Kürzel**, comme en prod : le Kürzel est un champ des Funktionen, pas des Mitarbeiter.
- **Clés allumées.** Données réelles, écrans MZ / Lage / Wochenplan / Dossier / Krise / Vergleich, Warum, Libellen, A53, Kennung A25.
- **15 profils du bureau** (`alsProfil`, table de droits standard).
- **Rendu** côté serveur, puis Chromium à 390 et 1280, puis lecture du texte **visible**. Rejouable avec `NAMEN_RELEVE=<fichier>`, en UTC et en Berlin.
- **Mitarbeiter et Planspiel** : bancs existants rejoués sur l'essai (liste plus bas).

## Résultats

| Écran | Bureau : vrai nom ? | Ce qui s'affiche à la place | Mitarbeiter |
|---|---|---|---|
| V2 Wochenplan (EchtWochenplan) | **NON** (14 profils sur 15) | l'**uuid** : « 100 · 0b0c…0001 » | écran du bureau |
| V2 Dossier (EchtDossier) | **NON** (14 sur 15) | « 0b0c…0001 · Mo 14.12., 22–6 Uhr » | écran du bureau |
| V2 Krise | **NON** (14 sur 15) | « 0b0c…0001 zweimal eingeplant · Mo 14.12 » | écran du bureau |
| V2 Mein Zwilling, Vergleich, Fristen, Ergebniskontrolle | aucune personne nommée | — | MZ : « Deine Rolle heute: Du » (A53-5) ; aucune suppléance (A53-6) |
| V2 Terrain Leitung | OUI : vrai nom via `namenRegel` (A25, `fix:v2_leitung_kennung_1219`) | — | — |
| V2 Terrain Mitarbeiter (« Was sich für dich geändert hat ») | — | — | OUI : liste blanche, aucun collègue, aucun motif (terrain-1218-chromium 4/4, ma-echt 4/4) |
| Planspiel (intérieurs, liste, fil, quartiers) | OUI : `namenRegel` / `nurSelbst` (`lesen/innen/_innen.js`), une seule règle | — | OUI : « Du », aucun autre nom (innen-ansicht 42/42, mitarbeiter-innen 12/12, nur-selbst, profil-innen 13/13, liste-1218-chromium 8/8, liste-h6-chromium 5/5, et les 30 autres bancs des intérieurs verts) |

Contrôles globaux du relevé V2 : 210 rendus, 0 débordement, 0 erreur de rendu, aucune ville. Aucun vrai nom n'apparaît sur un seul écran V2 hors Terrain Leitung.

## Défauts et propriétaires

### N1 — BLOQUANT pour la règle des noms
**Propriétaires :** RACCORD (lecteur personnel, LOT 4) et V2 (affichage `Teile.jsx`). Modèle déjà prêt chez TERRAIN (A25).

Sur les écrans V2 du bureau, une personne est nommée par son identifiant interne.

- **Cause** : `v2/personal/lesen/personenLesen.js:100` pose `anzeige = ma.kuerzel || personSchluessel(ma.id, ma.name)`. Un Mitarbeiter réel n'a pas de Kürzel, donc l'affichage devient l'**id** (uuid). Ensuite `personal/motor.js:103` (`name = anzeige || id`) écrit cet id dans les raisons et les conflits (« <uuid> ist im Plan zur selben Zeit zweimal eingeteilt (KW51-2026|0|0 und KW51-2026|1|0) »). Les écrans affichent ces textes tels quels, par `Teile.jsx` et les écrans réels.
- **Même texte :** il contient aussi des **clés techniques d'affectation** (« KW51-2026|0|0 »).
- **Seule exception :** la carte Leitung du Terrain, qui passe chaque Kennung par `namenRegel` (A25, `terrain/kennungNamen.js`).
- **Correctif proposé** : appliquer la même règle (`namenRegel`, la règle du Planspiel) à tous les textes de verdict affichés, sous une clé AUS. Soit au moment de l'affichage (généraliser `kennungNamen` à `Teile.jsx` / VerdiktBlock), soit à la lecture (`anzeige` = vrai nom pour un lecteur du bureau). Il faut aussi remplacer les clés « KW…|b|p » par « Baustelle, Tag ».
- **Écrans touchés par le même chemin** (lecture du code, non rendus ici) : Lage voll, Warum, Tafel, Pilot, Zwilling/Steuerung (`reel.js` : `name: anzeige.get(id) || id`), Ausführung, Entscheidung. Ils sont **à rejouer avec le correctif**.

### N2 — À VÉRIFIER
**Propriétaires :** RACCORD / QUELLEN (droits).

Avec la table de droits standard du banc, le profil `master` (Administrator) voit les écrans V2 presque vides : Wochenplan 164 caractères, Dossier 49. Ni nom, ni uuid. C'est peut-être un artefact du banc (`DROLE_ZU_ROLLE` ou table standard sans master). Il faut le confirmer sur un vrai compte master avant d'en faire un défaut.

### Hors sujet, relevé en passant
`planspiel1215/lesen/innen/__tests__/quelle-wort-1219.test.js` est ROUGE sur l'essai : les sources `ablaufStufen`, `auftraege` et `plan` n'ont pas de mot allemand. Ce n'est pas un nom de personne. Propriétaire : l'auteur de 056ae1ff0f.

## Ce qui n'est pas couvert
- **Écrans V2 non rendus** : Lage voll, Warum, Tafel, Pilot, Zwilling/Steuerung, Selbst, Stadt, Ausführung, Entscheidung. Il faudrait un montage propre à chacun (adresse, dossier). Ils sont classés par la lecture du code sous N1.
- **Planspiel** : jugé par ses bancs existants, verts, dont deux bancs Chromium de la liste. Pas de relevé neuf profil par profil.
- **Données** : banc inventé uniquement. Aucune donnée de prod n'a été lue.

## V1 en prod (Leitstand, Planspiel, Mein Zwilling) — relevé du 19.12., ordre COORD

Méthode : lecture du code de la prod 0cfa530676 (lecture seule), aucune donnée de prod lue, pas de rendu.

| Écran V1 | Bureau (15 profils) | Mitarbeiter |
|---|---|---|
| Mein Zwilling (`tagesbericht_mein_zwilling_lesen`, `MeinZwilling.jsx`) | OUI : `profiles.name`. Si le nom est vide, repli sur « Vertretung » ou « Inhaber », jamais l'uuid. | Pas d'accès : le serveur refuse avec 42501 (`tagesbericht_konto` : rôle `disposition` ou `sonder.vollzugriff`). Le Mitarbeiter n'a donc pas de « Du » ici. |
| Mitarbeiter-Zwilling (`zwillingMa/kette.js`, `MaZwillingPremium.jsx`) | — | OUI : « Du bist dran » ou « Am Zug: Du ». Les autres sont nommés par leur rôle (« Einsatzleitung (Dispo) », « Lohnbuchhaltung »…), jamais par un nom de collègue. |
| Leitstand (`zwillingRegler/verhalten/*`, premium) | OUI : `name` des données (Stammdaten, Anträge, Verlauf : `akteur.name`). Une règle par profil n'est pas nécessaire : tout profil qui voit l'écran voit les noms. | Écran du bureau. |
| Planspiel | OUI (voir plus haut : `namenRegel`, bancs verts) | OUI : « Du » |

Écarts : aucun bloquant. Trois cas mineurs où l'écran affiche un identifiant à la place d'un nom manquant :
- **E1** `zwillingRegler/q2/NotationFakten.jsx:39` : `name || id`. Si le Mitarbeiter n'est plus dans les Stammdaten (supprimé), l'écran montre son uuid.
- **E2** `zwillingRegler/verhalten/fahrgemeinschaftZwilling.js:21` : `p.name || p.maId`. Le fahrer est montré par sa maId s'il n'a pas de nom.
- **E3** `tagesbericht/components/StammEditor.jsx:128` : un profil introuvable devient « Konto » suivi des 8 premiers caractères de son uuid.

Correctif proposé pour les trois : « eine Person » (ou « Konto ohne Namen ») à la place de l'id, sous une clé AUS. Propriétaires : Leitstand (E1, E2) et Tagesbericht (E3). Non fait ici : relevé en lecture seule.

### Le « Du » du Mitarbeiter et `akteur.maId` (remarque V2 sur N1) — sans objet

Sans objet : aucune surface du Mitarbeiter ne passe par ce chemin. Sonde du 19.12., profil `mitarbeiter` avec la clé `fix:v2_namen_verdikt_1219` AN, une fois avec `maId` et une fois sans :
- **V2** (Wochenplan, Dossier, Krise, Lage voll) : le lecteur du Mitarbeiter a tous ses droits fermés (plan, antraege, verwaltung, personalakte, fuhrpark, unterkunft, material). Aucun texte de personne ne s'affiche : 0 nom, 0 « Du », 0 « eine Person », 0 uuid, avec ou sans `maId`. Les « Meine Signale » passent par `leserAus`, sans noms.
- **Mitarbeiter-Zwilling** (`zwillingMa/kette.js`) : le « Du » est écrit en dur (`WER.ma`), sans `maId`.
- **V2 Mein Zwilling** (A53-5) : « Du » vient du profil (`modell.js`), sans `maId`.
- **Planspiel** : le Mitarbeiter n'a pas l'onglet. `PlanspielTor.jsx:170` n'affiche l'onglet qu'au bureau (`if (!buero) return <Inner/>`).

Pour mémoire, la session du Mitarbeiter pose bien `maId` (`App.jsx:1349`), depuis `account.mitarbeiter_id`, sinon depuis un nom unique dans les Stammdaten.
