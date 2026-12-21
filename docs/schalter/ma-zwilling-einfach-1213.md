# ma:zwilling_einfach_1213 — « Dein Stand » : le Zwilling du Mitarbeiter en mots de chantier (Z1 · HOTFIX 5, 13.12.2026)

**Clé** : `read_from["ma:zwilling_einfach_1213"] = "an"` — **AUS par défaut**.

**Pourquoi.** Capture de la propriétaire (app Mitarbeiter, Heute, 390 px) : la carte « Mein digitaler Zwilling · keine Funktion — Funktionen, Abläufe und Vertretungen werden im Büro geführt. Dir ist keine Funktion zugeordnet. » Ses mots : « chez les Mitarbeiter on parle de Funktionen, Abläufe, Vertretung ? Tu vas le perdre… il ne faut pas le faire fuir avec des choses ultra compliquées. »

Décision de Z1 : pour le Mitarbeiter, le Zwilling est simplement SON point du jour, en mots de chantier. Aucun mot de bureau : ni Funktion, ni Ablauf, ni Vertretung, ni Profil, ni Regelkreis, ni Kette.

## AN

- **Plus montées pour le Mitarbeiter :**
  - la carte « Mein digitaler Zwilling · keine Funktion » (`maHeute/components/MeinZwillingPlatz.jsx`) ;
  - la bande « Zwilling » et son tiroir (« bei dir · beim Büro », « Was mich betrifft », `zwillingRegler/raccord7/MaZwilling.jsx`).
- **« Dein Stand » = SA PROPRE CHAÎNE** (HOTFIX 5 bis, correction de Z1 du 13.12 d'après le concept, ch. 6 « Terrain » : « l'employé voit sa propre chaîne : Schicht, trajet, logement, matériel, documents à signer. Une seule prochaine action. »).
  - **Où.** `maHeute/components/DeinStand.jsx` (`DeinStandKette`) et le calcul pur `maHeute/maKette.js`. La carte est collée sous l'en-tête de Heute, dans l'emplacement `held` : l'ordre de Heute au téléphone, fixé le 11.11, ne bouge pas.
  - **Une ligne par maillon, avec un état en forme + couleur + mot** (kit `zp-` de D1 : `ZpZeile`, `ZpStatus`, `ZpErst`) :
    - **Schicht** : la prochaine, jour court, heure, lieu (« Mo 14.12. · 07:00 · Karlsruhe Gbf »), ou « Keine Schicht geplant ».
    - **Fahrt** :
      - « Du fährst · <Kennzeichen> » ;
      - avec le permis : « läuft in 9 Tagen ab » = bitte prüfen ; « abgelaufen » = dringend, « Ohne gültigen Führerschein fällt deine Fahrt am Mo 14.12. weg. » ; « nicht hinterlegt » = dringend, « Bitte vorzeigen, sonst … » ;
      - « noch kein Fahrzeug » = bitte prüfen ;
      - ou « Mit <Fahrer> » (Fahrgemeinschaft confirmée ou la carte du Plan) ;
      - ou « Mitfahrt abgesagt » ;
      - ou « Keine Mitfahrt eingetragen » (neutre).
    - **Unterkunft** : « Pension Muster · bis Mi 16.12. ». La ligne n'existe que s'il en a une.
    - **Material** : celui de la Schicht (« Für die Schicht: … », information), ou « Nichts eingetragen ».
    - **Dokumente** : la pièce qui expire et la Schicht qu'il perdrait (« Sehtest G25 läuft am 20.12. ab — sonst fällt deine Schicht am Mo 21.12. weg » ; déjà échue : « ist am … abgelaufen — deine Schicht am … fällt weg »), le permis qui expire s'il ne conduit pas, « N zum Unterschreiben », « N Aushänge zu lesen », ou « Alles erledigt ».
  - **Puis UNE seule prochaine action, avec son bouton** (« Als Nächstes … Öffnen ») : le maillon le plus grave de SA chaîne. Arbitrage Z1 (13.12, revue d'intégration) : la première ligne de la liste de Heute n'y est plus répétée — elle reste une fois, dans « Für dich ».
  - **Tout est bon** : une seule ligne, « Alles bereit für Mo 14.12. ».
  - **Pas lu** : « noch nicht bekannt » (forme en pointillés), jamais un faux ✓. `undefined` veut dire non lu, `null` veut dire lu et vide.
  - **Lectures** : rien de neuf, seulement ce que l'app du MA lit déjà pour lui, dans SES parts (RLS) :
    - le Plan (`q.data`, `schichtModell` de la carte du Plan) ;
    - les Fahrgemeinschaften (la requête de Heute) ;
    - le Fuhrpark (`useFuhrpark` : son véhicule, son permis) ;
    - l'Unterkunft (`UNTERKUNFT_QK`, comme son Profil) ;
    - la Mappe du jour ;
    - la Lage (`lage`, passée de `MaHeuteTor` à `MaHeute` : les pièces qui expirent avec les Schichten touchées, `vorschauFuerPerson`).
  - **Montage** : seulement clé allumée. Clé éteinte, aucune requête de plus.
  - **Doublon « Für dich »** : supprimé (arbitrage Z1 13.12) ; la ligne de la liste, plus complète (bouton, Frist, compteurs), est gardée. Banc : « un seul exemplaire » dans `dein-stand.test.jsx`.
- **Aucun montant** (les morceaux du sous-texte avec « € » ou « EUR » tombent), **aucun détail médical** (les pièces se nomment par leur nom au catalogue). **Aucun mot de bureau** (le banc les cherche). Vue empruntée (viewAs) : rien.
- **Rendu** : 390, 1440 et 2560 px, clair et sombre, sans débordement.

## AUS

Heute d'aujourd'hui au caractère près (les empreintes de prod du banc K2 restent vraies). Les cartes « keine Funktion » et la bande restent gouvernées par leurs propres clés (`zwilling:mein_zwilling_ma_1205`, `zwilling:raccord_7_1213`).

## Bancs

- `src/__tests__/hotfix5-ma-einfach-1213/dein-stand.test.jsx` :
  - clé éteinte = empreintes de prod ;
  - clé allumée : la chaîne, puis l'action et son bouton, à sa place ; aucun mot de bureau, aucun montant ; vue empruntée = rien ; cartes de bureau démontées.
- `ma-kette.test.jsx` : chaque maillon, « pas lu = noch nicht bekannt », tout bon = une ligne, le texte exact de la carte.
- `ma-kette-lesen-pglite.test.js` (droits de prod, vrai client) : le MA lit SON véhicule, SON permis, SA Belegung, et jamais ceux d'un collègue.
- Scènes navigateur (`src/__tests__/hotfix5-ma-einfach-1213/browser/`) :
  - `heute.html` (`?vorher=1`, `?m=vor|laeuft|frei`, `?leer=1`, `?dark=1`) ;
  - `kette.html` (`?z=gut|voll|unbekannt`, `?dark=1`).
- Vrai Heute dans l'app construite : `node src/__tests__/q8-ma-app-1213/browser/ma-rundgang.mjs --dist <dir> --reiter heute --gesten keine --schalter ma:zwilling_einfach_1213=an`.

## Retour

`read_from` sans la clé (ou ≠ « an ») ; relu dans les 5 minutes. Rien en base, aucune migration.

## « Als Nächstes » = le maillon le plus grave (Z1, 13.12, même clé)

- Un maillon « dringend » passe avant tout. Par exemple : un Führerschein non hinterlegt qui fait tomber la Fahrt, ou une pièce échue qui fait tomber une Schicht.
- Puis un maillon « bitte prüfen » : pas de véhicule, Mitfahrt abgesagt, ou Führerschein qui expire bientôt.
- Puis seulement la première tâche de « Für dich » (signature, Aushang…).
- Dans un même rang, c'est l'ordre de la chaîne qui décide. Un maillon pas lu (« noch nicht bekannt ») ne donne jamais d'action.
- Les portes :
  - Fahrt → Team (`onTab("chat")`), bouton « Im Team melden » ou « Im Team fragen » ;
  - pièce échue → Profil › Nachweise (`onProfil("mitarbeiter-nachweise")`), bouton « Nachweise öffnen ».
  - Sans porte, pas de bouton.
- Pur : `naechsterSchritt(kette, fuerDich, tueren)` (maKette.js). Banc : `ma-kette.test.jsx` ⑥. Scène : `kette.html?z=fehlt`.

## Après un Einreichen : « wer bearbeitet / was passiert jetzt » (Z1, 13.12, même clé)

- Sur chaque carte de « Für dich › Gesendet », sous « An <Stelle> », une phrase dit qui décide. Ce sont les profils qui décident vraiment : `antragZiel(typ).entscheiden`, dans l'ordre de la maison, l'Administrator en dernier.
- La même phrase dit la suite, d'après le statut posé par le serveur (rien n'est inventé côté client) :
  - « Du bekommst hier Bescheid » ;
  - « Wartet auf die Zusage deines Kollegen » ;
  - « Rückfrage — bitte im Team antworten » ;
  - « Genehmigt — die Tage sind für dich frei » ;
  - « Abgelehnt — Fragen dazu? Schreib im Team ».
- La Krankmeldung n'a pas de phrase : c'est une donnée de santé, hors portée.
- Clé éteinte : la carte d'hier, octet pour octet (aucun champ `weiter`).
- Code : `maTeamB1/wasPassiertJetzt.js` (pur), `gesendetGruppen.js`, `TeamGesendet.jsx` (une ligne).
- Banc : `hotfix5-ma-einfach-1213/einreichen-weiter.test.jsx`. Scène : `browser/gesendet.html`.

## Kraftstoff proposé d'après le trajet planifié (Z1, 13.12, même clé)

- Page Tank, sous « Neue Anfrage » : la carte « Nach deinem Plan ». Elle montre la prochaine Fahrt (aujourd'hui ou après) qui n'a pas encore d'Anfrage en cours, avec son montant proposé : « Vorschlag ca. 32,40 € · Mo 14.12. · BS · 186 km hin und zurück — geschätzt aus Plan und Fahrzeug, die Disposition prüft ». Le bouton « Anfrage stellen » ouvre l'assistant.
- Le montant ne se recalcule pas : c'est la ligne `z` du MA (`useMeineWoche` → `wochenVerbrauch`). Elle prend le trajet du plan (depuis le lit ou le domicile), le véhicule attribué et le prix de la maison, avec le même fabricant que le Vorschlag de l'Anfrage (`betragVorschlag`, Weg-Toleranz comprise).
- Un montant manquant garde son motif (« Adresse fehlt », « kein Verbrauch bekannt »…), sans chiffre inventé.
- Clé éteinte, ou en Nur-Ansicht : rien.
- Code : `kraftstoff/naechsteFahrt.js` (pur), `maB3/TankPlanVorschlag.jsx`, `TankMa.jsx` (une ligne et un import).
- Banc : `kraftstoff-plan-vorschlag.test.jsx`, de bout en bout avec le vrai fabricant. Scène : `browser/tank-plan.html`.
