# planspiel:karte_fuenf_fragen_1222 — Planspiel : la carte répond (cinq questions, « Warum? » tracé, les 6 gestes)

**Clé** : `read_from["planspiel:karte_fuenf_fragen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/karteFragen1222.js` (`karteFragenAn`), par la porte `window.PL_KARTE_FRAGEN` que lit la ville
(`docs/planspiel-1215/plan/p9-fragen.js`, dans `host/planspiel.gen.js`).

**Base** : h92 d08c175f8e6.

**Retour / Rückweg** : « aus » ou absente → la ville d'hier : un clic sur un lieu ouvre son intérieur ou sa fiche d'hier, aucun
style posé, aucune navigation. Retrait complet : supprimer `plan/p9-fragen.js`, `host/karteFragen1222.js`,
`lesen/karteFragen1222.js`, le banc, cette fiche, l'import ajouté à la ligne 7 de `host/spaet.js` , `innenZu` de `PL_SEITE` dans `plan/p6-seite.js`, `seite` dans `host/innenSchicht.jsx` et `fragenSeite` dans `host/innenMotor.jsx`,
puis régénérer `host/planspiel.gen.js`.

**Sources** : le Leitstand et le Wochenplan déjà lus par la ville, aucune lecture neuve. Les Schichten : toute la semaine en cours,
jours à venir compris. Les 7 maillons : ceux du Leitstand, qui ne mesure que les jours clos. Aucune autre clé n'est nécessaire.

**Pourquoi** : inventaire COORD2 du 22.12 (`compte2/INVENTAIRE-PLANSPIEL-1222.md`, points 8 et 9) ; `konzept/1-KONZEPT.md` §2
(un clic relie les trois plans), §3 (cinq questions sur chaque point), §7 (6 gestes sur chaque point).

## Ce que fait la clé AN

1. **Toucher un lieu** (Bahnhof, Bedingung, bâtiment, Baustelle) **entre dans son bâtiment**, comme avant (décision COORD2 du 22.12, précision du
   Chef de 09:08Z) ; sa fiche est à droite, dans le bâtiment (téléphone : en bas, repliée, elle s'ouvre d'un geste). Cinq réponses —
   « Was ist geplant? », « Was ist getan? », « Welche Beweise gibt es? », « Was fehlt? », « Was bringt es weiter? » — puis
   Ursache, Zuständig, Frist, Stunden im Spiel. Un lieu sans intérieur : la même fiche, sur la carte.
2. « **Auf der Karte zeigen** » ramène à la ville, sur la même fiche : la carte allume ensemble le lieu, ses maillons, ses profils et ses conditions ; l'état des conditions arrive une par une
   (d'un coup si l'appareil demande moins de mouvement). Toucher une **Schicht** de la liste allume les siens.
3. **Les 6 gestes** : l'état du Zwilling et les Abläufe en route ; la Wirkung (heures rendues) ; les Schichten rangées par heures
   en jeu ; « Warum? » (la chaîne des causes, tracée sur la carte et écrite) ; « Und wenn? » (ouvre l'onglet existant) ; « Faden ».
4. **Le geste principal** ouvre le vrai écran par l'adresse de la maison, réglé sur la semaine et, pour une Schicht, sur son
   Kasten. Le Retour du navigateur rouvre le Planspiel dans le même bâtiment, sur la même fiche, avec la même Schicht choisie.

## Limites dites à l'écran ou ici

- Seules les conditions que le Wochenplan porte sont jugées ; Material et Unterkunft d'une Schicht restent « unbekannt ».
- Un Ablauf en route n'est pas rattaché à une Schicht dans les données : la fiche montre ceux des profils allumés.
- Bestätigungen, Durchführung et LN s'ouvrent sur la semaine, pas sur la ligne ; les écrans sans semaine s'ouvrent simplement.
- Les organes du Zwilling n'ont pas de mesure propre : ils disent « nicht gelesen ».
- Toutes les heures sont nettes (sans la pause), comme dans le Leitstand.
- « Beweise » d'une Schicht : la case « LN » du Wochenplan, jours passés seulement ; le document lui-même se contrôle dans l'écran LN.
- Lohn : statut seulement, aucun geste. Aucun nom de personne, aucun montant. **Rien n'est écrit.**

**Empfehlung: an**
