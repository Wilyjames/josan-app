# planspiel:wirtschaft_1222 — Planspiel : la Wirtschaft par projet (M.7, C2, 22.12.2026)

**Clé** : `read_from["planspiel:wirtschaft_1222"] = "an"` — **livrée AUS** (absente). Lue strictement === "an" par `src/modules/planspiel1215/host/wirtschaft1222.js` (`wirtschaftAn`).
**Profil** : Geschäftsführung et Admin, ou un profil qui a le droit `sonder.gewinn_sehen` (règle existante `v2/ziel/rahmen.js#betraegeFuer`). Les autres lisent seulement « Beträge nur für die im Auftrag genannten Personen sichtbar. » et rien n'est lu pour eux.
**Retour / Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est posé sur `PL_APP`, aucun pied, aucun module chargé, rien n'est lu : la ville d'hier. SQL : `update public.app_config set value = value - 'planspiel:wirtschaft_1222' where key = 'read_from';`

**Pourquoi** : inventaire des manques du Planspiel (Chef, 22.12), M.7 : par projet le LV-Volumen, les coûts, les recettes, le Defizit, prévu contre réel, et l'effet en euros d'une décision ou d'une simulation.

## Où, dans la ville

- **Finanzen et Projekte** : sous l'intérieur du bâtiment et en bas de sa fiche. Le total, une carte par projet, une carte par Baustelle sans projet propre.
- **Chaque Baustelle** : sous son intérieur et en bas de sa fiche, sa carte.

## Ce que montre une carte

LV-Volumen, Kosten, Erlös, Ergebnis ; le verdict (« Defizit bestätigt », « Defizit vermutet », « Ergebnis unbekannt ») avec ce qui manque ; un tableau « Geplant und tatsächlich » (abgerufen, Erlös, Kosten contre Budget, Stunden) ; les coûts connus par nature ; les factures ; les Nachträge ; la suite jusqu'à la fin du projet ; les décisions (prévu, mesuré) ; « Was wäre, wenn? » : l'effet en euros d'une hypothèse, calculé sur l'écran, jamais écrit.

## Aucun calcul neuf

`statistik/firmenkosten.js#firmenErgebnisse` (année par année), `statistik/wirtschaft.js` (`budgetAbweichung`, `erloesStufenJeBaustelle`, `lueckenJeBaustelle`, `defizitUrteil`, `pilotUebersicht`, `szenarioRechnen`, `wirkungBewerten`), `projekte/projektPremium.js#pjpZahlen`. Les intérieurs du modèle 1222 (`planspiel:innen_modell_1222`) lisent les mêmes cartes.

- Une valeur non lue = « nicht gelesen ». Une Baustelle sans somme de travail déposée : Kosten « nicht vollständig », aucun Ergebnis.
- Une Baustelle portée par plusieurs projets n'est attribuée à aucun : elle a sa propre carte.
- **Paie** : lecture et calcul des coûts dans `statistik/baustellenKosten1222.js` ; le Planspiel n'importe aucun module de paie et ne reçoit que des sommes. `state:lohnsaetze` n'est pas lu, aucun calcul par personne ; seule la somme déjà déposée par Baustelle (`state:lohnkosten`) entre dans le total.

## Mehrkosten in « Was wäre, wenn? » (compte 4, 22.12.2026, AU-6.7 et AU-8.0)

Avec `planspiel:wenn_eins_optionen_1222` AN aussi. Code : `host/plan1222/wirtschaft/` ; crochet dans `host/WennEinsOptionen1222.jsx`.

- **Chaque Möglichkeit porte ses Mehrkosten** : trajet, Unterkunft, Verstärkung, Ersatzfahrzeug, Material ; chaque poste avec son calcul et sa source.
- **Un prix absent est nommé** (« ab 151,20 €, unvollständig. Es fehlt: Preis der Unterkunft (3 Nächte) »), jamais 0 €. On peut taper une hypothèse, marquée « deine Annahme » ; rien n'est enregistré.
- **Recommandation** : à heures égales, sans annulation ni aide extérieure en plus, la moins chère. Une possibilité incomplète n'est jamais classée devant une complète ; l'écran dit pourquoi.
- **Was die Schichten bringen** : projet, position LV et heures encore libres, prix par heure, montant facturable si c'est geleistet et nachgewiesen, Budget libre avec ce choix.
- **Règles existantes** : `unterkunft/entscheidung.js` (Fahrtregel, seuil de nuitée), `unterkunft/erfahrung.js` (dernier prix payé par nuit), matrice de distances et Kraftstoffanfragen (aucune requête neuve), `projekte/sollLvGruppen1212.js`, `projekte/lvLose.js`.
- **Limites, dites à l'écran** : Arbeitskosten non comprises (la paie n'est pas lue), trajets sans Fahrgemeinschaft, ce que l'absence économise n'est pas déduit. L'app n'a aucun prix pour la Verstärkung, l'Ersatzfahrzeug et le Material.
- Clé AUS ou sans droit aux montants : ni chargé, ni lu ; l'ordre des possibilités est celui d'hier.

## Der Weg des Geldes (compte 4, 22.12.2026, AU-4.2k)

**Depuis le 23.12.2026 : seulement avec `planspiel:geldweg_1223` AN aussi (livrée AUS).**

Sous l'intérieur de **Finanzen** et de **Statistik und Rechnung** : un bâtiment dessiné de six pièces, Vertrag, Geplant, Gebunden, Erbracht, Abweichung, Bilanz (`host/pied1221/wirtschaftGeldweg.js`, `host/plan1222/wirtschaft/Geldweg.jsx`). Chaque projet se tient une fois dans chaque pièce, avec son montant ou le nom de ce qui manque ; un clic ouvre sa fiche avec les six étapes.

- **Gebunden** (`gebunden.js`) : loyers jusqu'à la fin du contrat et matériel loué jusqu'au jour de retour prévu, avec les collecteurs de la Statistik, seulement après ce que « Kosten & Erlöse » compte déjà. Contrat sans fin ou location sans retour : nommés. Tankgeld accordé : déjà dans les coûts, pas compté deux fois. Nachunternehmer et commandes ouvertes : l'app ne les enregistre pas, l'écran le dit.
- **Erbracht** dit si la prestation est nachgewiesen (LN et facture) ou seulement au Wochenplan.
- **Abweichung** : jusqu'à aujourd'hui, puis avec ce qui est gebunden. Des coûts incomplets déjà au-dessus du Budget : « ab … zu viel ».
- Le mot « Defizit » vient seulement du verdict de l'app. Sans le droit aux montants : une phrase, rien n'est lu.

## Was war geplant, was kam heraus? (compte 4, 22.12.2026, AU-9.3 en euros)

Sous le bâtiment, un tableau par Baustelle et motif, avec le nombre de cas (`wirkung.js`, `Wirkung.jsx`). Trois colonnes jamais mélangées : **Festgestellt** (Befunde et leur montant), **Ursache** (belegt seulement avec un document nommé, sinon vermutet), **Nachgewiesene Wirkung** (ce qu'une décision a rapporté, mesuré, contre le prévu, en euros par mois). Le résultat d'un chantier après un Befund clos n'est montré que si la cause est belegt, et jamais additionné. Une entrée qui touche au Lohn n'est ni montrée ni chiffrée, seulement comptée. Rien de mesuré = « noch nicht nachgewiesen », jamais 0 €.

## Empfehlung

**Empfehlung: an** — lecture seule, mêmes montants que la Statistik, visible seulement avec le droit aux montants.

## Bancs

`src/modules/planspiel1215/host/__tests__/wirtschaft-1222.test.jsx` (UTC et Europe/Berlin).
`src/modules/planspiel1215/host/plan1222/wirtschaft/__tests__/` : `mehrkosten-1222.test.jsx`, `geldweg-1222.test.jsx`, `wirkung-1222.test.jsx` (UTC et Europe/Berlin).
