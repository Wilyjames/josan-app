# C2-PLAFONDS, lot 5 : les phrases « Folge » des cartes, relues avec les règles de l'app (23.12.2026)

**Résultat : 35 phrases relues, 14 corrigées, 2 ajoutées.** Les phrases ne sont pas dans `dingkarte.js` : les cartes les prennent dans `seite/raum-lage.js` (`FOLGE`), par `seite/ding-sieben.js`.
La correction est un patch, car la page vit sur le bus : `git apply docs/plan-1217/planspiel-direkt-1223/prets/C2-FOLGE-SAETZE.patch` (vérifié sur le bus à `cbb49776d7b`).

## Fausses, corrigées
| Cause | Avant | Maintenant | La vraie règle |
|---|---|---|---|
| Nachweis | Bis der neue Nachweis da ist, kommt nichts weiter, was ihn braucht | Der Nachweis bleibt offen. Aus dem Plan hält er die Person nur, wenn die Sperre dafür eingeschaltet ist | ordre du Chef de 14:00, C2-SPERRE : sans Sperre, aucun blocage |
| Fahrzeug | Ohne TÜV, Versicherung und Werkstatt-Eintrag fährt das Fahrzeug nicht | Mit abgelaufenem TÜV oder in der Werkstatt nimmt die App das Fahrzeug für keine Fahrt. Eine fehlende Versicherung meldet sie nur | `fahrzeugNutzungssperre` (TÜV seul) et `fahrzeugEinsatzFehler` (Werkstatt, stillgelegt) |
| Durchführung | Ohne diesen Eintrag geht es nicht weiter zum Leistungsnachweis | Die App weiß nicht, ob die Schicht stattgefunden hat. Der Leistungsnachweis bleibt trotzdem fällig | `lnGrund` et `lnBaustellenboxen` ne regardent pas la Durchführung |
| Material | Bis dahin fehlt das Material auf der Baustelle | In der App liegt das Material noch im Lager. Ob es schon auf der Baustelle ist, weiß sie nicht | la cause est une Ausgabe pas notée, pas un manque constaté |
| Person fehlt | Ohne Person findet die Schicht nicht statt | Der Platz bleibt leer. Ist sonst niemand eingeteilt, findet die Schicht nicht statt | la même cause compte aussi « es fehlt 1 × » dans une équipe |
| Plan pas envoyé | Die eingeteilten Personen kennen die Änderung noch nicht | Die eingeteilten Personen sind über diesen Stand noch nicht benachrichtigt | des réponses arrivent aussi avant l'envoi (`UnbestaetigtBoard`) |
| Frist à venir | Noch hält es nichts auf. Nach der Frist schon | Noch ist Zeit. Nach der Frist steht es hier als überfällig | une date passée ne bloque rien à elle seule |
| Meldung (3 causes) | Die Meldung bleibt stehen. Sie hält keine Arbeit auf | Sie hält keine Arbeit auf | après la pose de 143000, l'app range elle-même les vieilles Meldungen |

## Imprécises, corrigées
| Cause | Maintenant |
|---|---|
| Ja | Ohne Entscheidung passiert hier nichts (une question du Zwilling se ferme seule après 14 jours, clé `zwilling:selbst_aufraeumen_1223`) |
| Bett | In der App steht für die Nacht kein Bett |
| Sakra | Ohne Sakra ist das ganze Team für den Leistungsnachweis zuständig |
| Recht | Dieses Profil kann den Schritt nicht abschließen. Es braucht das Recht, oder jemand anders übernimmt |

## Ajoutées : ces deux causes n'avaient aucune phrase
Aufenthalt : « Das Bett gilt weiter als belegt, auch wenn niemand mehr dort wohnt. » Fahrt : « In der App steht nicht, wie die Person zur Baustelle kommt. »
Seule la cause « Anderer Grund » reste sans phrase, exprès : on ne sait pas laquelle c'est.

## Vu chez d'autres, pas touché
- `seite/stau.js` dit encore « schließt sich nicht von selbst » (Veraltet) et « erst, wenn jemand sie bestätigt ». Ce sera faux dès que 143000 est posée et `zwilling:meldungen_ablegen_1223` allumée.
- `seite/lage.js` : pour un Nachweis, « … geplante Schichten hängen daran » laisse croire à un blocage. À dire comme ci-dessus.

## Essais
Contrôlé : le patch s'applique, le fichier est lisible par JavaScript, chaque cause sauf une a sa phrase.
**Pas joué** : la page dans un navigateur. Sa construction demande les données de la page (`seite/echt/bau`), qui ne sont pas dans le dépôt. À jouer par qui la construit : `test-28-menues` et `test-35-dingkarte`.
