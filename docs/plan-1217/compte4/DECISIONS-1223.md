# Décisions tranchées par COORD4 (23.12., 13:15), sur délégation du Chef

Le Chef, 23.12., vers 13:08 (Berlin) : « Les questions qui me sont désignées, tu réponds toi-même selon ton Vorschlag. […] tu n'as pas le droit de te donner des propres règles de travail. »
Donc : ces points sont décidés, plus personne n'attend le Chef dessus. Les fenêtres font, COORD2 pose et allume. **Aucune fenêtre ne s'invente une règle ou une protection en plus des ordres du Chef.** La règle « une correction de paie est toujours derrière une clé éteinte », ajoutée par moi, est retirée : c'est l'ordre 3 du Chef qui vaut (preuve, relecture, mois clos inchangé, nombre de cas si déjà payé).

## Paie et congés
| Point | Décidé |
|---|---|
| Sortie d'un Mitarbeiter (`lohn:austritt_abwesenheit_1223` + `lohn:nach_austritt_unbezahlt_1223`) | oui, les deux ensemble, après le nombre de cas ; un mois rouvert se règle sur la paie suivante |
| Contrat à partir d'une date (`lohn:vertrag_ab_datum_1223`) | oui |
| Salaire du Büro (`lohn:buero_kondition_monat_1223`) | oui, les mois d'avant ne changent pas |
| Vorschuss seulement ce que le mois peut payer (`lohn:vorschuss_grenze_monat_1223`) | oui |
| Euro sur le Nachweis du Büro (`lohn:nachweis_buero_euro_1223`), DATEV sans heures Krank non payées (`lohn:datev_stunden_bezahlt_1223`), `fix:controlling_jahreslohn_1223` | oui |
| Urlaub au prorata (« an » → « ein ») | oui, après la liste des soldes qui changent |
| Congé de décembre corrigé en janvier | corrige aussi le report |
| Report négatif | reste possible, comme aujourd'hui, dit clairement à l'écran |
| Année d'après une année incomplète | repart de l'année entière |

## Plan, LN, projets
| Point | Décidé |
|---|---|
| LN dans l'ordre, même si un autre de la semaine manque | oui |
| LN-Management « 3 fehlen · 13 kommen noch » | oui |
| Unterkunft le même jour, avec choix de la date | oui |
| Prorata du congé (entrée, sortie) | oui, mais la règle est d'abord corrigée : jamais sous le minimum légal (§ 5 BUrlG) ; clé éteinte jusque-là |
| « Tutorial » et « Diese Seite erklären » | une seule entrée : « Diese Seite erklären » |
| « Ich bin vor Ort » : à partir de quand | 3 heures avant le début ; plus tôt, la carte dit l'heure de début |
| Congé : maladie de décembre déclarée après le passage d'année | corrige aussi le report |
| Coût du jour incomplet | « unvollständig », jamais montré comme un total |
| Matériel dans le PDF et l'Excel de la semaine | oui |
| Handschalter à un seul sens | reste à 2 personnes, l'écart est dit |
| Samedi | reste Werktag |
| Groupe de candidats | un bouton « als einen Nachtrag erfassen » |
| Automatisation des projets (`vernetzung:wirkung_projekte_1217`), avec P3 c4a45c68277 | oui |
| `projekte:abruf_rechnung_vorschlag_1223`, `projekte:stammdaten_bearbeiten_1223`, `planung:zutun_vorbei_1223`, `ketten:ersatz_ruhe_1223`, `abwesenheit:aenderung_glocke_1223` | oui |
| Proposer une personne | une seule règle partout, celle du Chef (18.12.) : proposée sauf si l'app, avec ses réglages, la dit gesperrt ; un Nachweis qui manque se dit |

| Fuhrpark : l'attribution vaut dès aujourd'hui (`ressourcen:zuweisen_ab_heute_1223`) | oui |
| Unterkunft : « Eingeplant, noch ohne Unterkunft » | oui |
| Fahrgemeinschaft « durchgeführt » | seulement après l'heure de départ |
| Verlauf : Geburtstag, Adresse, Telefon, E-Mail | la trace reste (quoi, qui, quand), sans la valeur ; rien d'effacé |

## Zwilling, Josan, Planspiel
| Point | Décidé |
|---|---|
| Einsatzleitung voit « Entscheidungen » | oui |
| Prendre un Weg d'un clic (`planspiel:fassung_geste_1223`) | oui, avec le Stopp et ses migrations |
| Carte des ordres sur « Mein digitaler Zwilling » d'aujourd'hui | oui, maintenant |
| Geld : 2 Abläufe sur 22 faits seuls | reste comme aujourd'hui |
| Ordre des Wege : sans obstacle d'abord (`zwilling:wege_folge_1223`) | oui, pour les trois écrans |
| « Aufgabe zuweisen », « Fahrzeug zuordnen » par Josan | oui |
| « Heute zuerst » en haut de la Lage, recherche qui pardonne les fautes | oui |
| `fix:vorwarnung_eine_zeile_1223` | oui |

## Mitarbeiter, messages, réseau
| Point | Décidé |
|---|---|
| « Feierabend » sur Heute | oui |
| « App installieren » dans le menu | oui, bureau et Mitarbeiter |
| Langue | reste l'allemand seul : le Chef l'a décidé le 26.10. (`src/i18n.js`) |
| « Ich kann doch kommen », raisons d'Absage, « Nachweis gilt nicht » dit à l'Einsatzleiter | oui |
| Une personne krank ne compte plus « bestätigt » | oui |
| Motif du refus dans le chat | enlevé du message, il reste dans l'Antrag |
| Message d'un Mitarbeiter à la Disposition | cloche à l'Einsatzleiter responsable |
| Cœur réseau : `start_wiederholt_1223` + `fix:plan_funkloch_1223` | oui, ensemble, avec `c4/fix-start-wiederholt-1223` @ a5b38332920 |
| Correction du curseur (`fix:feld_cursor_1223`) | oui |
| « Passwort vergessen? » | oui |
| Vieille image avec trois prénoms de comptes de démonstration | reste dans l'historique |

## Reste au Chef, parce que cela coûte de l'argent
Une sauvegarde chez un deuxième fournisseur (`docs/sicherung/INSTALLATION-SIMPLE.md`).

Les 14 clés que le Chef veut éteintes restent éteintes.

## Tranché l'après-midi (selon mon Vorschlag, le Chef est informé)

- 14:20 · Six sortes de cloches que rien ne ferme (A5) : oui, elles se ferment quand l'affaire est réglée, clé éteinte à la livraison.
- 14:20 · Lohn-Einstellungen, « Ändern » : propose le mois en cours, pas le premier mois ouvert. Aucun montant enregistré ne change.
- 14:20 · 11 h de repos et 60 h par semaine : personne proposée, classée après, le manque dit avant le oui, sauf si l'app la dit gesperrt (règle du Chef du 18.12.).
- 14:20 · Clés `glocke:ma_nachricht_buero_1223`, `lage:baustelle_oeffnet_karte_1223`, `durchfuehrung:masse_ohne_abwesende_1223`, `fix:netz_schritt_eins_1223` : oui, après le BON.
- 14:30 · Personne sans Nachweis (cas 325 BÜP) : proposée, « Nachweis fehlt » dit avant le oui, jamais « zulässig » ni « gerettet » ; même phrase chez Josan et dans le Planungsassistent ; écartée seulement si la Sperre est activée (ordres du Chef du 18.12. et de 14:00).

## 15:11 · tranché par COORD4, selon son Vorschlag (ordre du Chef du 23.12.)
- « Tutorial » : une seule entrée, « Diese Seite erklären ».
- Josan écrit « krank » seulement à qui en a déjà le droit ; pour les autres « abwesend ».
- QM voit les Nachweise qui manquent, avec les droits existants.
- Vitesse : les trois clés oui, après la grande série et RECETTE.
- `fix:vorwarnung_eine_zeile_1223` oui (un avertissement n'est plus compté deux fois : les nombres du menu baissent, à dire au Chef).
- `durchfuehrung:abschluss_eine_frage_1223`, `suche:tippfehler_1223`, `glocke:info_standard_1223`, `ui:tastatur_1223` : oui après le BON.
- Effacement des notifications lues : reste éteint.
- Leistungsnachweise : deux nombres partout (offen, überfällig).
- DATEV, dépenses sans compte connu : aucun compte inventé ; l'écran dit combien restent dehors et les montre. Le compte lui-même est au Steuerberater.
- « Lohn-Grundlage » avec des personnes non libérées : contenu et montants inchangés, l'écran le dit avant l'export.
- `netz:wieder_lesen_1223` : oui, après la correction du bandeau.

## 15:21 · corrigé
- `zwilling:entscheidungen_einsatzleitung_1223` : mon « oui » est retiré. La clé élargit ce qu'un profil voit : c'est au Chef. Éteinte.
- `komm:ohne_antwort_1223`, `ma:zeiten_nach_schicht_1223` : oui après le BON.
- L'Abgleich des absences ne se lance pas tout seul au démarrage (il écrit) ; la liste dit ce qui vient de s'ajouter.

## 16:03 · le Chef : « Tranche toutes les questions selon ton Vorschlag. Ne me pose plus rien. »
- `zwilling:entscheidungen_einsatzleitung_1223` : oui (remplace la ligne de 15:21), avec `zwilling:nach_planspiel_1223`.
- Führerschein pas saisi : le refus d'aujourd'hui reste.
- LOTS-VILLE : les quatre pièces neuves partent visibles, `planspiel:ville_prognose_1222` oui.
- Congés avant le 01.01. : les trois clés oui, après les migrations.
- « Mehr dazu » reste un lien au-dessus du bouton.
- `personal:lage_zuerst_1223`, `ressourcen:info_1223`, `ln:postfach_je_baustelle_1223`, `zeiterfassung:lage_zuerst_1223` : oui après le BON.

## 16:31 · suite
- Menu du téléphone : version B, deux touches partout (ordre du 23.12.), les Zentralen en haut.
- Wochenplan au bureau : l'ordre des bandeaux fixé par le Chef reste.
- `ui:direkt_zu_1223`, `komm:reiter_sichtbar_1223`, `projekte:info_standard_1223`, `projekte:nachtrag_gruppe_1223` : oui après le BON ; `fix:nachtrag_quelle_1223` après sa migration 20261222181100.
