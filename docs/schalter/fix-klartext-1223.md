# fix:klartext_1223 — Kein Wort aus der Informatik mehr vor den Augen des Büros

**Clé** : `read_from["fix:klartext_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/lib/klartext1223.js`, appliquée dans `src/i18n.js` (`tt`, `ttSatz`) : le seul endroit où passe tout texte de l'app.

**Profil** : alle. Sichtbar dort, wo bisher « Server », « Kennung », « Cache », « JSON », « Browser », « Parameter » stand.

**Rückweg** : clé absente, illisible ou ≠ « an » → chaque texte tel quel, à l'octet. Relue au plus une fois par seconde : l'effet arrive au prochain affichage.

**Empfehlung: an** — seulement des mots. Aucun calcul, aucun droit, aucune donnée ne change.

## Ce que fait la clé AN
Une table, texte exact → phrase qui dit quoi, où, et qui fait quoi maintenant. Exemples :
- « Im Browser blockiert » → « Auf diesem Gerät ausgeschaltet »
- « Am Server ist dieses Konto mit keiner Personalakte verknüpft » → « Dieses Konto gehört noch zu keiner Personalakte. Die Person sieht deshalb keine eigenen Daten und bekommt keine Meldungen. »
- « App-Cache leeren & neu laden » → « App neu laden »

## Ce qu'elle ne couvre pas
- Les écrans du Zwilling : liste avec phrases proposées dans `docs/plan-1217/planspiel-direkt-1223/prets/C2-NICHT-GELESEN.md` (bus).
- Les phrases composées en dehors de `tt()`. Depuis le 24.12, les messages d'erreur de `lib/fehlerKlartext.js` y passent ; 44 phrases ajoutées (Konto, Speicher, Meldungen aufs Handy, Lohn, Fuhrpark).
- « Fassung » d'un document et « Share-ID » restent : le bureau les dit.

## Standardwerte
Aucune valeur à régler.

## Bancs
`src/lib/__tests__/klartext-1223.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (cette clé ne change que des mots).
