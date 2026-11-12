# MOD-UNTERKUNFT-1111 — ce que l'audit a vu HORS de `src/modules/unterkunft/` (non corrigé ici)

Fenêtre de lot `a/mod-unterkunft-1111`, 11.11.2026. Chaque ligne : fichier:ligne · obtenu → attendu · correction proposée.
Rien de ceci n'est modifié par ce lot : une autre fenêtre tient chaque dossier.

## 1. `src/modules/dokumentation/__tests__/buecher.test.js:632` — banc ROUGE sur la base intacte (ee22ef58b5)
- Obtenu : `Kosten` du Wirtschaftsbuch 2026 = « 175.885,22 € » ; attendu par l'oracle : « 130.830,00 € » (écart 45 055,22 €).
- Rouge AVANT tout changement de ce lot (mesuré en remettant les quatre fichiers touchés à la base : même rouge).
- Piste : l'appel passe `jetzt: new Date()` sur un monde de campagne daté (fenêtre du 26.11 au 09.12) — l'oracle
  est figé, le jour ne l'est pas. À faire par la fenêtre `dokumentation`/`statistik` : figer `jetzt` dans le banc
  (une date de la campagne) ou trouver le coût qui court avec le calendrier.

## 2. `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` (artefact fabriqué, jamais committé par un lot)
- `src/__tests__/lauf4/liens.test.js` ⑧ : « unterkunftVertragRepository.stornieren>kv:state:unterkunft_zahlungen :
  ni ouvert par un geste ni rendu dans sansGeste ».
- Cause : correction n°5 de ce lot — `stornieren` retire désormais les échéances ouvertes du bail annulé
  (`planAbgleichen`, comme `beenden` le fait déjà). C'est un lien NEUF et voulu entre la porte et `state:unterkunft_zahlungen`.
- Correction : refabriquer le relevé au train (`scripts/v10/lauf4/liens.mjs`), comme pour chaque lot qui ajoute une
  écriture ; le lien se range à côté de `unterkunftVertragRepository.beenden>kv:state:unterkunft_zahlungen`.

## 3. `src/i18n.js` — libellés allemands neufs sans traduction (ils sortent en allemand dans les autres langues)
Clés à ajouter : « Nacht », « Person mit Bedarf », « unvollständig gelesen », « nichts wird entfernt »,
« Entfernungen », « Baustellen-Adressen », « Tank-Anfragen », « Regeln »,
« Tatsächliche Kosten: bitte eine Zahl ab 0 eintragen — nichts wurde gespeichert. ».

## 4. `src/legacy/App.jsx:4442` — `startVonMenue` ne connaît le domicile que par le NOM
- `const startVonMenue=(n)=>{const m=maByName(data.stammdaten,n);return (m&&m.start)||"";};`
- Avant ce lot, `unterkunft/menue.js` lui passait le `maId` de la cellule : domicile "" → « pruefung » → le compteur
  « Unterkunft fehlt » du menu restait à « nicht gemessen » pour toute cellule posée depuis U0.1. Corrigé DANS le
  périmètre (menue.js passe le nom). Rien à faire dans App.jsx ; noté pour qui ajouterait un autre appelant.

## 5. Appelants de `maUnterkunftAm` avec un identifiant possiblement vide
- `src/modules/einsatzsteuerung/logic.js:984` (`ma.id`), `src/legacy/App.jsx:7343`, `:9552` (`clean(altName)`), `:11630` (`m.id`).
- Avant : `""`/`undefined` trouvait le lit du premier séjour sans nom, `null` celui de tout séjour saisi par le nom
  → « Keine Unterkunft » tu à tort. Corrigé à la source (logic.js : un identifiant vide ne trouve personne).
  Rien à faire chez les appelants.

## POUR LE PROPRIÉTAIRE — cacher à un profil ce qu'il voit (NON livré : proposé)
- `components/UnterkunftZuordnungen.jsx:325-352` : le formulaire « + Neue Zuordnung » est offert à tout profil qui voit
  l'onglet (teamleiter, fahrgemeinschaft) ; « Anlegen » y est TOUJOURS refusé par la porte (« Keine Berechtigung… »).
  Proposition : l.325 `{darfIchSchreiben && <div className="uk-karte no-print" …>` et l.352 `</div>}` — comme les
  formulaires jumeaux (Verträge l.386, Häuser l.837). Aucun droit ne change : seul un formulaire inutilisable disparaît.
- `components/UnterkunftUebersicht.jsx:805-808` : « ⏰ Noch aktuell » est offert à tout profil ; qui n'écrit pas reçoit
  « Nur die Unterkunft darf eine Belegung nachfassen. ». Proposition : `{darfSchreiben("unterkunft", drole) && <button …>}`.

## TRANCHÉ au plus prudent (message du coordinateur du 10.11, délégation rapportée de le propriétaire) : on GARDE l'état actuel
Pour chaque point ci-dessous le choix retenu est « ne rien changer » — c'est ce qui change le moins ce que voit chaque
profil, ne touche aucun chiffre et n'a rien à défaire. L'alternative écartée est la correction décrite sur la ligne.
- `logic.js#sollKostenMonat` : un bail qui ne couvre pas le 15 du mois laisse le Soll au repli de la fiche (900 € au lieu
  des 1200 € de l'échéance). Épinglé par `sim5-monatssperre-etendues-porte-14…` ④ (« le 15 lit le repli, le refus tient »).
- `logic.js#aufteilungJeBaustelle` (l.1691) : la répartition du loyer ignore les Belegungen dès qu'une Zuordnung couvre le
  mois (Zuordnung 0/0 + 3 dormeurs → Leerstand 100 %). Les compteurs de têtes sont corrigés ; la clé d'ARGENT, non.
- `pruefung.js:730` : un candidat retiré par la MACHINE ne revient jamais sur la même clé exacte (commentaire l.562-566
  et banc S199 : « la clé exacte garde son comportement d'avant »). Cas : Einsatz retiré du lundi puis remis le même lundi.
- `entscheidung.js:594` : le seuil d'économie se juge sur le pourcentage arrondi au dixième (14,96 % affiché « 15 % » ≥ 15 %).
- Hauskarte (`UnterkunftHaeuser.jsx`) : dates ISO « 2026-06-01 » — épinglées par `agenten-bau-r6…` et `r34-u3-u4…`.
- `UnterkunftHaeuser.jsx:595-604` : un séjour en cours avec un `bis` FUTUR prévu reçoit « ↺ Auszug zurücknehmen » (aucun
  Auszug n'a eu lieu) et pas « ↩ auszieht heute ».
- `UnterkunftVertraege.jsx:289/407` : le « Zyklus » (wöchentlich, pro Nacht…) est saisi et affiché, aucun calcul ne le lit :
  300 € « wöchentlich » comptent 300 €/Monat.
- `glocken.js#planEintraegeAb` : groupe sur le titre et le nom BRUTS (« Hbf » / « Hbf␠ », deux casses d'un nom) — la règle
  serveur `_uk_bedarf_soll` épingle la même clé (« le nom tel quel », parité B.k5 ②) ; à changer des deux côtés ensemble.
- `logic.js` gardes (`unterkunftFehler`, `vertragFehler`, `zahlungFehler`) : « 900,50 » en CHAÎNE reçoit le motif « nicht
  negativ » ; inatteignable aujourd'hui (tous les écrans passent par ZahlFeld, qui émet un nombre à point).
