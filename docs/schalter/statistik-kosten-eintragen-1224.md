# statistik:kosten_eintragen_1224 : die fehlenden Kosten in einer Liste eintragen

**Clé** : `read_from["statistik:kosten_eintragen_1224"] = "an"`. Absente ou « aus » : la ligne « In diesen Kosten fehlt: … » d'hier, chaque mot mène à son écran. Ne fait rien sans `statistik:kosten_fehlen_1224`.

**Écrans** : Statistik, Rentabilität et Kosten. Un clic sur « Material », « Fuhrpark », « Unterkunft », « Schulungen » ou « PSA » ouvre la liste sous la ligne : les articles sans prix l'un sous l'autre, un champ par article. Entrée enregistre et passe au suivant ; au téléphone, le bouton « Speichern » fait la même chose. Fuhrpark, Unterkunft, Schulungen et PSA ont en plus une ligne pour une nouvelle entrée.

**Rien d'inventé** : un champ vide n'écrit rien ; une date qui manque est demandée, jamais remplie avec aujourd'hui.

**Enregistrement** : par les portes de chaque domaine (`inventarFeld`, `mieteSpeichern`, `kfzKostenSpeichern`, `versicherungSpeichern`, `ereignisSpeichern`, `schulungSpeichern`, `psaBestellungSpeichern`, `unterkunftRepository`) : leurs droits, leur mois clos, leur trace. « Rückgängig » sur chaque ligne ; si quelqu'un a changé le montant entre-temps, le sien reste. Aucune migration, aucun droit changé.

**Rückweg** : « aus » ; ce qui a été enregistré reste dans son domaine.

**Empfehlung: an**

**Banc** : `src/__tests__/kosten-eintragen-liste-1224/kosten-eintragen-liste.test.jsx`.
