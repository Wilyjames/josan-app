# zwilling:lohn_kette_1223 — le mois de paie comme Ablauf du nouveau Zwilling (compte 4, Z4, 23.12.2026)

**Clé** : `read_from["zwilling:lohn_kette_1223"] = "an"` — livrée AUS (absente). Lue par `src/modules/zwillingNeu/ablaeufe/lohnSchalter.js`, nulle part ailleurs. Demande `zwilling:nach_planspiel_1223` (les écrans « Abläufe » et « Mein Zwilling »).
**Profil** : qui a l'écran « Lohn (automatisch) » dans son menu, sauf Einsatzleitung et QM (ils n'y ont que le suivi du Büro). Aucun droit élargi : montants par personne seulement pour qui les lit déjà (`siehtLohnJePerson`).
**Retour / Rückweg** : clé absente ou ≠ "an" → rien n'est chargé ni montré. SQL : `update public.app_config set value = value - 'zwilling:lohn_kette_1223' where key = 'read_from';`

## Ce qu'elle montre
Une ligne « Lohn-Monat MM.JJJJ » dans « Abläufe » ; sa feuille montre dix étapes : Nachweise und Stunden, Urlaub und Krankheit, Abzüge, Vorschuss, Arbeitszeitkonto, Prüfung, Freigabe je Person, Monatsabschluss, Export für DATEV, Abrechnung an die Mitarbeiter.
Chez le Lohn, qui n’a pas l’onglet « Abläufe », la même ligne se tient en haut de « Mein digitaler Zwilling » ; elle ne compte pas dans « n offen ».
Chaque étape dit son état, ce qui manque, ce qu'elle attend, qui est dran, qui est concerné, et le bouton ouvre l'endroit de l'écran Lohn, sur le même mois (`lohn/monatWunsch1223.js`, sans clé : personne d'autre ne le demande). Une écriture de la paie, ici ou sur un autre appareil, fait relire la ligne. Rien ne s'écrit d'ici.

## Stunden anders als geplant (24.12)
Au-dessus des étapes, pour qui a déjà le droit de décompter (Lohn, Geschäftsführung, Administrator) : les Schichten dont l'heure réelle confirmée s'écarte du plan et que le Lohn n'a pas encore décomptées, par Baustelle, Person ou Tag. Même règle et même nombre de Schichten que la file (`istAbweichungFuerLohn`).
La personne coche, dit une fois la catégorie et la phrase, et règle : une écriture et une trace par Schicht, par la porte d'aujourd'hui (`abrechnungSetzen` ; mois clos : `abrechnungNachtragen`, Geschäftsführung). Rien n'est coché d'avance. Les minutes sont celles que la paie compte déjà : aucun montant ne change. Un jour sous 8 Stunden (Baustelle, dès le 09.11.2026) se décide seul, dans la Zeiterfassung. Une cloche par destinataire et par mois pour le groupe.
Dessous, chez la Geschäftsführung et l'Administrator : les décomptes pas encore vus, par raison, « Alle gesehen ». Le Teamleiter n'a pas l'écran Lohn : il les vise dans la Zeiterfassung, comme hier.

## Auszahlung, étape 11 (24.12)
Migration `20261224000600` (inverse : `supabase/rollback/`). Sans elle, la feuille garde ses dix étapes ; lecture tombée : « nicht gelesen ».
L'Administrator confirme « bezahlt am », pour toutes les personnes freigegeben d'un mois ou pour quelques-unes, et peut le reprendre avec une raison ; Lohn et Geschäftsführung lisent. Le serveur juge ce droit. Aucun montant n'est gardé, aucun virement ne part.
Une personne freigegeben et pas confirmée est un cas (« Auszahlung : n offen ») ; son lien ouvre la feuille à cette étape. Un salaire de 0 ou moins n'attend rien. Dès qu'une première confirmation existe, le mois reste montré tant qu'il en manque une.

## Règles
- Même recette et mêmes contrôles que l'écran Lohn-Monat (`lohnMonatRezept.js`, `abschlussPruefung`, `lohnAnomalien`) : aucun second calcul.
- Qui est gesperrt pour ses documents : le jugement même de l'écran Lohn-Monat (`lohn/lohnSperren1223.js`, appelé par les deux). Un profil sans le droit médical attend la réponse du serveur ; sans elle, « Dokumente nicht geprüft », jamais « fehlen », et la réponse qui arrive fait relire.
- Une semaine du plan pas lue est nommée (« Nicht gelesen: KW … ») et le mois reste bloqué.
- Un ordre que le Zwilling a préparé (`vernetzung:wirkung_lohn_1217`) se tient à son étape, avec la personne et le montant ; Ja ou Nein se dit là.
- Sans « Beträge je Person », la lecture elle-même ne rend aucun montant (`kette1223/ohneBetraege.js`, liste blanche), et aucun ordre de paie n'est montré.
- Le mois en cours ne compte que les jours passés, et le dit : « (bis gestern) ».
- Une source tombée : « nicht gelesen », jamais 0 ni « Fertig ».
- Le mois montré : le mois d'avant tant qu'il n'est pas clos, ou que sa DATEV-Datei ou ses Abrechnungen manquent (si la maison les fait ici d'habitude), sinon le mois en cours. L'Abschluss attend aussi la Prüfung. Après le 15 (jour du salaire), une étape encore ouverte « hängt ».
- Les cinq Abläufe sans niveau réglé (`vernetzung:wirkung_lohn_1217` an) : la feuille le dit, et la Geschäftsführung les met à 3 (« nach Ja ») par « Vorbereiten lassen » ; les autres lisent qui le fait. Même porte qu'avant, aucun droit de plus.
- Une Freigabe reprise dit qui manque et la raison, et n’entre plus dans un Ja groupé ; un lohn changé depuis la Freigabe le dit aussi.
- Rien de la paie n'est gardé sur l'appareil.

Bancs : `src/modules/lohn/kette1223/__tests__/`, `src/modules/zwillingNeu/ablaeufe/__tests__/`.
**Empfehlung: an** — après la réception.
