# zwilling:stadt_sprechen_1224 — Mit der Stadt sprechen (T1 de l'ordre du Chef du 24.12.2026, 15:47)

**Clé** : `read_from["zwilling:stadt_sprechen_1224"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume à la pose.
Module : `src/modules/planspielFassung/stadtSprechen/schalter.js`.

**Retour / Rückweg** : « aus » ou absente → Josan et la ville lisent les phrases d'hier, exactement ; aucune phrase de plus, aucun bouton de plus.

## Ce que la clé AN change

- « Zeig mir, was morgen gefährlich ist. » (aussi heute, übermorgen, un jour de la semaine, une date ; « Was droht am Freitag? », « Welche Schichten sind morgen in Gefahr? », « Wo wird es morgen eng? ») : Josan nomme le lieu et l'heure, la cause, la chaîne de ce qui est touché (les suites du cas, dans les mots de la ville), ce qui manque, qui est dran, le meilleur Weg, et un doigt ouvre le cas dans la ville.
- La même phrase reçoit la même réponse dans l'assistant et dans la fenêtre de Josan de la ville.
- Un seul calcul : les Schichten sont celles de la tuile « In Gefahr » (`josan/gefahr.js#gefahrVon`), filtrées sur le jour. La somme des jours de la semaine est le nombre de « Wie viele Stunden sind in Gefahr? » (essai `stadtSprechen/__tests__/gefahr-tag.test.js`).

- « Zeig mir … » dans la ville : la réponse porte un but (`zeig`) et la page y va d'elle-même : le cas, sa chaîne « Was daran hängt », la réponse de Josan rangée au bord (page : `seite/stadt-sprechen.js`, branche `c4/zwilling-smart-1-seite-1224`).
- « Was wäre, wenn … fehlt? » dans la ville : la page pose la panne elle-même dans « Was wäre wenn? » (simulation ; rien n'est écrit).
- « Mach das » (aussi « Ja », « ok ») après la réponse, écrit ou dit (la réponse finit par sa question « Soll ich … dort einplanen? », le micro se rouvre avec le lot d'A5) : le meilleur Weg devient une phrase d'ordre que Josan exécute déjà, avec sa carte « Ja » et son Rückgängig : « Plane <Name> am <Datum> in <Baustelle> als <Funktion> » quand une place est libre et qu'une seule personne entre, sinon « Such einen Ersatz am <Datum> in <Baustelle> » (Planungsassistent). Un véhicule seul pour une personne qui conduit : « Weise <Name> das Fahrzeug <Kennzeichen> am <Datum> zu » (ordre du Fuhrpark). Aucun Weg : rien n'est proposé.

- « Zeig mir … » dit dans l'assistant de l'app : quand la réponse est là, la ville s'ouvre d'elle-même sur le cas et sa chaîne (but `{ fall, zeig: true }` ; cas non lus : la maison « Hier hakt es »). Sans « zeig mir » : le bouton de la réponse, comme avant.

- « Mach weiter » (aussi « Weiter », « Und dann? », « Die nächste Schicht ») dans les dix minutes après la réponse : la Schicht en danger suivante de la même question, une seule carte, « Das ist Schicht 2 von 3. », sa proposition ; avec « zeig mir », la ville va à ce cas. La liste finie : « Das waren alle 3 Schichten in Gefahr … ». Sans réponse avant, ou pour une phrase que Josan lisait déjà : rien ne change.

- « Was passiert, wenn ich den Urlaub von <Name> genehmige? » : la phrase même de la carte avant le geste (`zwillingFolgen/`), sur les dates de l'Antrag ouvert. Plusieurs Anträge : Wily demande lequel. Aucun : il le dit. Rien n'est genehmigt.

- « Was wäre, wenn <Name> ausfällt? » dans l'assistant : quand quelqu'un peut entrer, la réponse finit par « Soll ich für <Name> am <Datum> in <Baustelle> einen Ersatz suchen? » ; « Mach das » ou « Ja » ouvre la carte d'ordre, qui attend son propre Ja.

## Ce que la clé ne change pas

Les droits (seul qui ouvre la ville reçoit ces réponses ; un cas qu'un profil ne voit pas n'est pas dit), la paie, l'entête, le menu, la navigation. Rien n'est écrit : « Gerechnet, nicht ausgeführt. » Une lecture qui manque se dit, jamais 0. Demande `josan:zwilling_eins_1223` allumée.
