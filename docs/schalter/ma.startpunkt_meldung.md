# Interrupteur `read_from["ma:startpunkt_meldung"]` — le point de départ changé se dit (M3.ma-a, 14.11.2026)

Item : P3 P60 (= P1 P45), train 41, couloir C-MA-a. Source `feat/qcm-m1 @42657836eb` (QCM B9), réécrit sur le gel 39.
Clé **client** : lue par `src/legacy/App.jsx` (`readFromKarte`) — **aucune migration**.
Code : `src/modules/notifications/startpunktMeldung.js`. Banc : `src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js`.

## Ce que c'est
Un salarié qui change lui-même son point de départ dans son profil changeait les Stammdaten en silence.
Kraftstoff (qui calcule des trajets depuis ce point) et la Disposition (qui planifie depuis ce point) ne l'apprenaient pas.

## AUS (défaut : pas de champ dans `app_config.read_from`)
Le point de départ s'enregistre exactement comme aujourd'hui, et aucun avis ne part. Une lecture de la clé qui échoue vaut AUS.

## EIN (`"an"`)
Au changement, un avis part aux destinataires de `STARTPUNKT_EMPFAENGER` (Kraftstoff, Disposition).

L'avis ne part **que si l'écriture est tenue** (`rueckmeldung(...).then(r => r.ok)`) : hors ligne, ou si le serveur refuse,
rien n'est annoncé — on ne prévient pas d'un changement qui n'a pas eu lieu. C'est la différence avec la source du QCM,
qui envoyait l'avis sans attendre ; le gel 39 attend cette confirmation, et l'item a été réécrit dessus.

## T44.9 (16.11.2026) — le portage dans l'écran vivant, et le défaut qu'il a découvert

Depuis `MQ_PROFIL=true` (`src/legacy/App.jsx:654`), `MaProfil` n'est plus monté : le champ « Startpunkt / Adresse » de l'écran vivant est celui de `ProfilMaquette.jsx` (`saveStart`), qui n'avait jamais reçu la cloche. Elle y est portée.

**Le défaut.** La source lisait `kastenKarte(STARTPUNKT_SCHALTER) === "an"`. `readFromKarte()` ne prend AUCUN argument : elle rend la carte entière. Comparer un objet à `"an"` est toujours faux — **la cloche n'aurait jamais sonné, même la clé allumée**. La lecture se fait maintenant comme partout ailleurs dans App.jsx (l.2601, l.4040) : la carte d'abord, la clé ensuite.

**Où est la décision.** `startpunktMeldungSenden({ ma, zeit, karte, senden })` dans `src/modules/notifications/startpunktMeldung.js` — sortie de l'écran pour être mesurable sans monter le profil. Elle rend le nombre d'avis mis en route, `0` quand rien ne part. Une carte illisible, une identité absente ou un envoi qui tombe valent tous `0` : le profil ne casse jamais parce qu'un avis n'est pas parti.

**L'écriture tenue reste la règle.** `saveStart` passe la cloche en `nachOk`, appelé seulement dans la branche `r.ok` de `speichern` ; un refus ne sonne pas, et la garde « seulement si la valeur a changé » est intacte. Un seul envoi groupé pour les deux destinataires : pas de cloche en double.

Banc : les clauses `T44.9 P60 (a)` de `src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js` (décision mesurée dans les deux positions + clauses sur le fichier cible). Les clauses qui lisent `App.jsx` ne sont ni retirées ni désarmées : elles restent le contrôle d'assemblage de la zone morte.

## T44.9 bis (16.11.2026, décision M6 c97p) — DEUX clés pour l'écran vivant

`ma:startpunkt_meldung` est **posée en V5**. Elle allume la cloche telle que le train 41 l'a écrite. Or T44.9 vient de brancher cette même cloche sur l'écran que le Mitarbeiter ouvre vraiment (`ProfilMaquette.jsx`) : déployée après la pose de V5, elle se serait allumée **toute seule**, et chaque changement de Startpunkt aurait sonné chez Kraftstoff et la Dispo sans que personne ne l'ait demandé.

La cloche du profil exige donc **les deux clés à `"an"`** :

| `ma:startpunkt_meldung` | `ma:startpunkt_meldung_profil` | la cloche du profil |
|---|---|---|
| absente | absente | ne part pas |
| **`"an"` (V5)** | absente | **ne part pas** — c'est le cas que cette clé protège |
| absente | `"an"` | ne part pas |
| `"an"` | `"an"` | part, une fois, aux deux destinataires |

`ma:startpunkt_meldung_profil` est **neuve et AUS**. Tant qu'elle n'est pas posée, la pose de V5 ne change rien pour l'écran vivant. Toute autre valeur que `"an"` sur l'une ou l'autre vaut AUS, et une lecture de carte qui échoue vaut AUS.

### Allumage
Dans cet ordre, staging d'abord : `read_from["ma:startpunkt_meldung"] = "an"` (déjà prévue en V5), **puis** `read_from["ma:startpunkt_meldung_profil"] = "an"`.

### Retour arrière
Retirer `ma:startpunkt_meldung_profil` suffit à taire l'écran vivant, sans toucher à la clé du train 41.

Banc : les clauses `T44.9 · la cloche du profil exige LES DEUX clés` dans `src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js` — elles séparent les deux clés **dans les deux sens**.

## T44.9 — la lecture passe par `schalterAn`, plus par la carte (M6 94ec)

DIAG a confirmé ce que le portage avait trouvé : `kastenKarte(clé)` ignore son argument. `readFromKarte()` ne prend **aucun** argument et rend la carte entière — comparer un objet à `"an"` est toujours faux, donc la cloche de B9 n'aurait **jamais** sonné, même les clés posées.

Les deux clés se lisent désormais par `schalterAn(clé) === true`, la porte de la maison. L'écran n'a plus de carte à transmettre : `startpunktMeldungSenden({ ma, zeit, senden })` ne prend plus de paramètre `karte`, et `ProfilMaquette` n'importe plus `readFromKarte`.

Porte unique : `startpunktMeldungAn()` — les **deux** clés à `"an"`, jamais une seule.

## Le banc, et un piège qu'il a lui-même révélé

Les essais séparent les deux clés **dans les deux sens**, et nomment le cas de ce soir : `ma:startpunkt_meldung` posée en V5, `ma:startpunkt_meldung_profil` pas posée → rien ne part.

En réécrivant le banc, un essai qui laissait la carte en panne (`krach`) n'était remis à neuf que dans son propre bloc : tous les blocs suivants lisaient une carte cassée et rendaient donc « rien ne part » — verts, mais pour la mauvaise raison. La remise à neuf est maintenant au niveau du fichier, avant **chaque** essai.

## Banc
`src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js` (32 clauses).
