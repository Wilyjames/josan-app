# josan:assistent_premium_1213 — les écrans du Josan-Assistent en premium (Z1 · AP, 13.12.2026)

**Clé** : `read_from["josan:assistent_premium_1213"] = "an"` — **AUS par défaut**. Clé CLIENT (lue par `schalterAn`, `src/data/backendFlag.js`), aucune migration.

**Pourquoi.** Les écrans du « Josan-Assistent » (SMART › Josan-Assistent : en-tête, bouton « Assistent KI », onglets Heute · Unterhaltung · Aufträge · Favoriten · Verlauf, barre « Fragen ») étaient jugés « immondes » : lignes plates sans carte, compteurs « · 48 » minuscules collés à droite, « nicht gemessen » perdu à droite, titres en gris pâle, bouton « Assistent KI » isolé dans un grand vide, zone vide en pointillés, barre de saisie sans hiérarchie. Le modèle de qualité : les écrans Zwilling premium (`src/modules/zwillingRegler/premium/*`).

**Pas de couleur nouvelle.** Seulement les jetons de l'app (`--tinte`, `--flaeche`, `--grund`, `--linie*`, `--tx-*`, `--akzent*`, `--st-*`, `--sp-*`), la nuit et l'or déjà posés sur la racine par la refonte (`--rfa-nacht`, `--rfa-nacht-tx`, `--rfa-gold`), l'échelle `--fs-*`. Mesures en rem (1px pour les bordures seulement).

## AN

Tant que l'écran Assistent (grand format) est monté :

- `body` porte `data-ap="1213"` ;
- UNE balise `<style id="josan-assistent-premium-1213">` est posée dans `<head>` ;
- chaque règle commence par `body[data-ap="1213"]` : au démontage l'attribut est retiré, la feuille ne touche plus rien.

Part A — la coque et l'onglet Heute :

1. **En-tête** : marque « J » en nuit et or, salutation en grand, métier en dessous, filet d'or en haut de la carte ;
2. **« Assistent KI »** : un interrupteur en pastille, posé dans l'en-tête à droite (point d'or = an, gris = aus) ; sous 620 px, sous l'en-tête ;
3. **Onglets** : un sélecteur segmenté, l'onglet actif en nuit ; sous 620 px, deux rangées équilibrées (3 + 2) ;
4. **Barre « Fragen »** : champ haut, micro rond, « Fragen » en bouton principal ; la réserve du bouton flottant Josan est gardée ;
5. **Heute** : trois cartes (le matin, le soir, les Daueraufträge) — deux colonnes dès 960 px, trois dès 1920 px ;
   - les chiffres en tuiles (chiffre en grand, libellé dessous), un 0 en gris ;
   - « nicht gemessen » à la place du chiffre, en tuile pointillée — jamais un 0 ;
   - une phrase sans chiffre (« Heute ist nichts offen geblieben. ») en ligne de synthèse ;
   - les Daueraufträge en liste à lignes : la phrase, le rythme et l'état en pastilles (aktiv vert, pausiert ambre, beendet pointillé), les gestes à droite ; un ordre dû porte le filet d'or ;
   - l'état vide « Noch kein Dauerauftrag auf diesem Gerät. » : un panneau plein avec un « + » ;
   - le formulaire « Anlegen » en panneau, une ligne en grand, empilé en étroit.

6. **« Was kann ich dich fragen? »** (le Katalog sous l'écran, `KatalogSchirm.jsx`, racine `.kat-wrap`) — CSS seulement :
   - le titre avec le filet d'or, la ligne « … Sätze für dein Profil » dessous ;
   - la recherche et la case « Auch zeigen, was mein Profil nicht darf » dans un panneau ; la case est dessinée (nuit et or), pas la case du navigateur ;
   - chaque domaine en carte repliable : le compteur en pastille COLLÉE au titre (plus perdu à droite), le chevron à droite ; ouvert, le compteur passe en nuit ;
   - les phrases en lignes séparées, « Frage » / « Auftrag » en pastille, « noch nicht lesbar » en pastille pointillée ; les listes ne défilent plus dans un cadre ;
   - deux colonnes de cartes dès 1920 px.

7. **« Wörterbuch der Firma »** (`WoerterbuchSchirm.jsx`, admin) et **« Josan denkt mit »** (`JosanBand.jsx`) — CSS seulement, et seulement tant que l'écran Assistent est monté (le bandeau ne change pas sur les autres écrans : l'attribut de `body` n'y est pas) :
   - le Wörterbuch en carte, ses deux blocs en panneaux, les compteurs en pastilles ;
   - le bandeau en carte avec le filet d'or, son titre en casse normale, « in deiner Lage wartet etwas » dans un panneau, le nombre en pastille nuit, « Lage öffnen » à droite.

Les parts B (`teil-gespraech.js`, Unterhaltung) et C (`teil-verlauf.js`, Verlauf/Favoriten) ajoutent leurs règles avec le même préfixe.

## Assemblage (13.12.2026)

Sur z1/ap-a-1213 : part A + fusion de z1/ap-b-1213 (@dff1d3227c, `teil-gespraech.js` : Unterhaltung, Aufträge, Favoriten) + fusion de z1/ap-c-1213 (@ca65e42c2c, `teil-verlauf.js` : Verlauf, carte « Josan warnt vor », coquille du Wochenplan). Une seule correction apportée à B : `@media (max-width:600px)` → `37.5rem` (même largeur ; règle : pas de px hors 1px). Le banc `ap-a-1213-premium` lit les trois fragments.

Captures : `docs/releves/assistent-premium-1213/ap-a/` — les 5 onglets, le Katalog (fermé et un domaine ouvert), le Wörterbuch et le bandeau, clé aus et an, à 390, 1440 et 2560 px ; les noms de personnes (données inventées du banc) sont floutés.

## AUS

L'écran d'hier, au caractère près : `AssistentPremiumStil` rend `null` et ne pose ni attribut ni feuille ; `HeuteReiter` ne pose aucun des deux attributs (`data-null`, `data-stand` valent `undefined`). Relevé au banc local (clé AUS, 1007 clés de prod sur « an ») : le HTML de `.ja.ja-gross` du build prod et du build de cette branche est identique sur les cinq onglets, à 390 et 1440 px (seule l'heure d'une réponse diffère).

## Code

- `src/modules/assistent/premium/Stil.jsx` : la clé (`assistentPremiumAn`), le point de montage commun (`AssistentPremiumStil`), la pose de la feuille (`apStilEinsetzen`), l'attribut de `body`.
- `src/modules/assistent/premium/teil-schale.js`, `teil-heute.js` (part A) ; `teil-gespraech.js` (part B) ; `teil-verlauf.js` (part C) : une chaîne CSS chacun.
- `src/modules/smart/components/KiSchalter.jsx` : monte `AssistentPremiumStil` (rendu sur tous les onglets du grand écran), dans un fragment — AUS, le DOM est inchangé.
- `src/modules/assistent/components/HeuteReiter.jsx` : AN seulement, `data-null` sur un chiffre 0 et `data-stand` sur l'état d'un Dauerauftrag.
- `src/legacy/App.jsx`, `src/modules/assistent/components/AssistentFrage.jsx` : **non touchés**.

## Retour arrière

Retirer la clé (ou la mettre ≠ « an ») : effet à la prochaine lecture de la carte (5 minutes au plus), puis au prochain montage de l'écran.
