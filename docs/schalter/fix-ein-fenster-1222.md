# fix:ein_fenster_1222 — une seule fenêtre de jours pour la Kette der Stunde, sur tous les écrans (recette 13.5, 22.12.2026)

**Clé** : `read_from["fix:ein_fenster_1222"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture nouvelle.
Module pur : `src/lib/einFenster1222.js`.

**Retour / Rückweg** : « aus » ou absente → chaque écran garde sa fenêtre d'hier.

## Le défaut

La même semaine donnait trois « Beauftragt » : 82,5 Std. au Planspiel (jusqu'à hier), 180 Std. à la Tagesübersicht (jusqu'à aujourd'hui, journée entière), 532,5 Std. à la Zwilling-Steuerung (avec la semaine d'avant). (Semaine inventée.)

## La règle, clé AN

- La semaine en cours, du lundi à **maintenant**. Une Schicht compte dès qu'elle est **finie** (heure de Berlin) ; sans heure de fin, à la fin du jour.
- Le matin, les heures du jour ne sont donc pas « perdues » : la décision du Propriétaire du 14.12 (`hotfix:anzeige_1214` ③) reste tenue.
- Le lundi : la semaine d'avant, entière (même décision, ③ bis).
- Les jours comptés sont écrits : « 21.12.–22.12., bis jetzt » ou « 14.12.–20.12., ganze Woche ».
- La Tagesübersicht lit la **même mesure** que le Leitstand (`wocheQuelle`) : même écart, même Engpass. Elle partage sa lecture ; comme à l'ouverture du Leitstand, cette lecture lance, pour la Chefin, la sauvegarde existante de la semaine d'avant. Lecture en échec : « nicht gelesen ».
- La Zwilling-Steuerung montre la semaine en cours et, à part et nommé, ce que la semaine d'avant laisse ouvert (« Vorwoche (KW …), nicht mitgezählt: … noch offen bei … »).
- Une semaine close et l'historique écrit au serveur ne sont jamais filtrés.

| Écran | Fichier |
|---|---|
| Leitstand, Lage | `leitstand/ausnahmen.js`, `leitstand/kette.js`, `leitstandPremium/lageErgebnis.js`, `v2/ansicht/lagekopf/modell.js` |
| Planspiel (état commun) | `planspiel1215/host/plan1222/stunde/stand.js` (ville : par le Leitstand) |
| Zwilling-Steuerung | `kettePremium/wahrheit.js`, `conceptReste/KetteReste.jsx`, `etape7/KettenZiele.jsx` |
| Tagesübersicht | `verhalten/LeitungZwilling.jsx`, `verhalten/leitungZwilling.js` |
| Mein Zwilling (objectifs) | `leitstand/ProfilZieleVoll.jsx` |
| Josan (réponses) | `lib/assistent/wissen/gruppe-zwilling.js`, `gruppe-zwilling-kette.js`, `szenario.js` |

## Ce que la clé aligne aussi (lot 0 de l'audit, AU-2.1 et 5.2 à 5.8)

- **Ziel et écart** : Regler, Zwilling-Steuerung et Planspiel lisent le Ziel du Leitstand (`quelle/sollGemeinsam1222.js`) ; le Ziel est arrondi une fois, puis l'écart est calculé (5,9 Std. partout).
- **Josan** répond avec les sept maillons du Leitstand (`assistent/wissen/ketteGemeinsam1222.js`), la période écrite dans la réponse. « Wie viele Stunden sind diese Woche bestätigt? » va à la chaîne, plus aux Ist-Zeiten ; une personne ou un autre temps : comme hier.
- **« 45 Std. (30 Std. offen) »** : ce qui n'est pas encore échu est écrit à côté du chiffre.
- **Minuit, dimanche à lundi, changement d'heure** : une Schicht appartient en entier au jour où elle commence, partout ; la nuit du dimanche compte dès lundi matin dans la semaine close.
- **Une autre semaine porte ses dates** : la prévision écrit « KW 53, 28.12.–03.01., ganze Woche » ; la Tagesübersicht explique que « Netto-h Woche » compte la semaine entière, confirmée seulement.

## Ce que la clé ne change pas

- Les conditions du Leitstand restent comptées sur la fenêtre d'hier.

Banc : `src/modules/planspiel1215/host/plan1222/stunde/__tests__/ein-fenster-1222.test.js`, `neun-schirme-1222.test.js`, `mitternacht-1222.test.js`.

## Empfehlung

**Empfehlung: an** — après la recette sur les écrans.
