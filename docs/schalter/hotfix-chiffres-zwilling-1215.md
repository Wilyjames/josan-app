# hotfix:chiffres_zwilling_1215 — les chiffres du jumeau numérique (REPRISE, 15.12.2026)

**Clé** : `read_from["hotfix:chiffres_zwilling_1215"] = "an"`. Elle est AUS par défaut. C'est une clé client, **sans migration**.
Module pur : `src/lib/hotfixChiffresZwilling1215.js` (`CZ_SCHALTER`, `czAn`, `czWert`, `kalenderStunden`, `quoteLabel`,
`fokusWoche`, `ruheTitel`, `ruheSatz`, `schritteLabel`, `offenWert`, `maLaedt`, `maChip`, `vorhersageWas`, `stundenVollstaendig`,
`stundenOderNull`, `vorhersageZahl`, `bedarfFuss`). Il ne lève jamais d'erreur. En cas d'erreur, il rend la valeur d'aujourd'hui.

**Rückweg** : clé absente ou différente de `"an"` (« aus », « ein », « AN », carte illisible). Chaque fonction rend alors
la valeur d'aujourd'hui telle quelle, et l'app est celle de cea39e9d30 à l'octet (banc ①).
Aucun calcul ne change, rien n'est lu ni écrit de plus : seul l'affichage change (valeurs, libellés, cohérence).

## Ce que fait la clé (ids du rapport d'audit, zone « zwilling »)

1. **Z-01 · Digitaler Zwilling › Kalender › « Stunden »**
   - Avant : la tuile disait « mindestens 279,3 Std. » (arrondi à 1 décimale), alors que le Team-Cockpit montre le même
     total à « 279,25 Std. ».
   - Avec la clé : le même arrondi que le Cockpit. S'il y a des jours sans Zeit, « mindestens … ». S'il n'y a aucune Zeit
     saisie, « nicht gemessen ».
2. **Z-02 · Übersicht › « Erfassungsquote »** : le pourcentage n'avait pas de base. Le libellé la dit maintenant :
   « Erfassungsquote · 53 von 176 Soll-Tagen ». Le chiffre ne change pas.
3. **Z-03 · Übersicht et Berichte › « ungelesen »**
   - Le compte ne vient que de la session : un Bericht ouvert hier, ou sur un autre appareil, était compté comme
     « ungelesen ».
   - Avec la clé, les textes disent « in dieser Sitzung (noch nicht) geöffnet ». Cela touche la phrase de l'Übersicht, le
     titre, le statut et le libellé de tuile de Berichte.
4. **Z-04 · Mein Zwilling (Fokus) › tuile « Diese Woche »**
   - Avant : la tuile comptait heute + woche, alors que le groupe « Diese Woche » juste en dessous ne compte que woche.
   - Avec la clé : la tuile compte la même chose que le groupe.
5. **Z-05 · Mein Zwilling (Fokus), état calme**
   - Avant : « Alles erledigt » ou « Heute keine eigenen Schritte … offen » s'affichait au-dessus de la carte
     « Bleibt bei dir · 1 Schritte » (étapes Lohn/Geld en titre seul).
   - Avec la clé : « 1 Schritt bleibt bei dir », puis « Lohn und Geld laufen nicht automatisch: 1 Schritt wartet unten auf
     deine Entscheidung. Sonst … ».
   - Le compte de la carte s'écrit au singulier quand il vaut 1 (« Schritt »).
   - `MeinZwilling.jsx` passe `nurTitelAnzahl` au Fokus, seulement sous la clé.
6. **Z-06 · Mein Zwilling (Fokus) › « Offen »** : tant qu'une lecture manque ou est tombée (Netz, Schritte, Katalog), la
   tuile dit « mind. N ». Avant, elle montrait un total qui n'en était pas un.
7. **Z-07 · Mein Zwilling (Mitarbeiter) › pastilles**
   - Avant : pendant la lecture des sources, les domaines non lus étaient cachés (mots de paie) et les pastilles disaient
     « 0 bei dir / 0 beim Büro ».
   - Avec la clé : « bei dir: wird gelesen ». La vue bureau ne change pas.
8. **Z-08 · Zwilling-Steuerung › Vorhersage gegen Ist**
   - Avant : la ligne « nicht festgehalten » disait « N Schichten » en comptant les Schichten passées sans statut, qui ne
     sont pas dans les heures.
   - Avec la clé : « 186 Schichten, davon 36 vergangen ohne Status — nicht in den Stunden ».
9. **Z-09 · Stimme (Josan-Knopf) › « X Std. im Spiel » et « Anteil … % »**
   - Avant : sous `fix:stundenkette_wahrheit_1213`, ces valeurs additionnaient seulement les faits qui portaient leurs
     heures.
   - Avec la clé : une somme partielle n'est plus montrée comme un total. La valeur vaut `null`, l'écran dit les Fälle.
10. **Z-10 · Regelkreis du profil › « X Std. blockiert »** : même règle que Z-09, pour chaque objectif et pour le total.
11. **Z-11 · Vorhersage gegen Ist › heures** : « 1239 Std. » s'écrit « 1.239 Std. », avec le séparateur de milliers
    allemand (une décimale au plus : « 52,5 Std. » ne change pas). « 1 Schichten » devient « 1 Schicht ».
12. **Z-12 · Prognose gegen Ist › Abdeckung** : le pied de la tuile disait « Lücke · Bedarf 12 » sans unité, alors que
    l'Abweichung dit « Schichten ». Il dit maintenant « Lücke · Bedarf 12 Schichten » (« 1 Schicht » au singulier).

## Fichiers touchés

- Fichiers existants : des lignes ont été **complétées**, aucune n'a été ajoutée (34 lignes changées, 34 retirées) :
  - `tagesbericht/digzwLage.js`, `tagesbericht/meinZwillingFokus.js` ;
  - `tagesbericht/components/{MeinZwilling,MeinZwillingFokus,AutopilotNurTitel}.jsx` ;
  - `zwillingMa/ZwillingMaAnsicht.jsx` ;
  - `zwillingRegler/verhalten/vorhersageZwilling.js`, `zwillingRegler/q2rest/PrognoseIstKarte.jsx`, `zwillingRegler/raccord7/stimme.js`,
    `zwillingRegler/etape4/profilRegelkreis.js`.
- Rien n'a changé dans App.jsx ni AssistentFrage.jsx. La paie n'est pas touchée et aucune donnée de paie n'est lue.

## Bancs

Banc : `src/__tests__/chiffres-zwilling-1215/chiffres-zwilling-1215.test.jsx`, lancé en UTC et en Europe/Berlin, avec la
carte de la prod du 15.12.2026 et des données inventées.

- ① Clé AUS : absente, « aus », « ein », « AN », clé illisible. Le résultat est égal, à l'octet, au relevé
  `fixtures/aus-cea39e9d30.json`, que ce même fichier a écrit sur les fichiers de cea39e9d30 (`CZ_DUMP`).
- ② Clé AN : la valeur attendue de Z-01 à Z-12. Ces cas sont rouges sur cea39e9d30 et verts après.
