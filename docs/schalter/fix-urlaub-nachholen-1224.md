# fix:urlaub_nachholen_1224 — un Urlaub accordé pendant une panne se décompte seul au retour du serveur

**Clé** : `read_from["fix:urlaub_nachholen_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : les personnes qui accordent un Urlaub (Anträge, Abwesenheiten, Zeiterfassung). Aucun droit changé, aucun calcul changé : c'est le même décompte, par la même porte.

**Le défaut** (RECETTE) : quand le serveur ne répond pas au moment du « Ja », l'app disait « Urlaubstage konnten NICHT vom Konto abgezogen werden ». Il fallait les retirer à la main, et y penser.

**Ce que fait la clé** :
- la phrase devient « Urlaubstage noch nicht abgezogen: Der Server antwortet nicht. Das wird von allein nachgeholt. » ;
- l'appareil note l'Antrag et refait le décompte dès que le serveur répond, même après une fermeture de l'app ;
- la demande de libération à l'Einsatzleitung et sa cloche partent alors aussi ;
- le Verlauf porte une ligne « Urlaub verbucht » avec la raison « Nachgeholt: Beim Genehmigen antwortete der Server nicht » ;
- un congé raccourci dont les jours restants n'ont pas pu être recomptés est repris de la même façon.

**Une seule fois** : la note part avant le geste, et le compte refuse un Antrag déjà décompté, aussi par un autre poste. Un Antrag repris entre-temps n'est pas décompté.

**Limites** : la reprise se fait sur l'appareil qui a accordé, avec le même compte, dans le bureau. Un vrai refus (droit, règle) n'est jamais rejoué. Un congé annulé dont les jours n'ont pas pu être rendus garde le chemin d'hier (« Rückbuchung fehlgeschlagen »).

**Rückweg** : « aus » ou absente → la phrase d'hier, rien n'est noté.

**Empfehlung: an**

**Banc** : `src/modules/abwesenheit/__tests__/urlaub-nachholen-1224.test.js`.
