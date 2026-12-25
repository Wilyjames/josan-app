# zwilling:folgen_vor_geste_1224 — les suites avant chaque geste (compte 4, ZWILLING-SMART-2, 24.12.2026)

**Clé** : `read_from["zwilling:folgen_vor_geste_1224"] = "an"`. Lue par `src/modules/zwillingFolgen/schalter.js` (`folgenVorGesteAn()`), nulle part ailleurs.
**Profil** : qui a déjà le bouton du geste ET le droit de lire le plan. « Übernehmen » : seulement qui écrit au plan. « Im Zwilling öffnen » : seulement qui a la ville. Le coût : seulement qui voit les montants. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → l'aperçu d'hier (« Vorschau … Wirkung ansehen »), rien de lu, rien de calculé. SQL : `update public.app_config set value = value - 'zwilling:folgen_vor_geste_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:47 : « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. » ; 16:05, le concept accepté : « le Zwilling dirige, et il est partout » (prets/SMART-ZWILLING-TIEF-1224.md, part T2).

## Ce qu'elle change
- Avant le geste, une ligne calme : « 15 Std. · offen in 1 Schicht. Beste Lösung: 1 Person springt ein. Davon bleibt nichts offen. » · **Übernehmen** · **Ansehen** · **Im Zwilling öffnen**.
- Le calcul est le moteur de la ville (`simkern/index.js#rechnen`), avec la même entrée que la page du Zwilling et que la carte avant « Plan senden » : aucun deuxième moteur. Il part après l'affichage, hors du fil de l'écran ; le bouton du geste ne l'attend jamais.
- « Ansehen » : les pas de la solution (qui, où, quand), ce qui reste à régler, ce que le geste rend rouge (Fahrzeug, Fahrt, Unterkunft, Material, Nachweis), qui l'apprend (LN-Management, Fuhrpark …), le coût, puis l'aperçu d'hier en entier.
- « Übernehmen » : la feuille existante de l'app (elle relit tout, demande le Ja, garde « Rückgängig »).
- Rien de touché : « Keine geplante Schicht betroffen. Der Plan bleibt, wie er ist. » Pas lu : la ligne se tait, l'aperçu d'hier reste.

## Gestes branchés
- Lot 1 : Urlaub genehmigen (Anträge), par `ImpaktVorschau`.
- Lot 2a : Krankmeldung bestätigen (Anträge) ; Rückmeldung erfassen, « Wenn abgelehnt » (Bestätigungen).
- Lot 3 : Fuhrpark, un véhicule passe en Werkstatt ou stillgelegt (au-dessus de « Fahrzeug speichern ») ; Unterkunft, « Vertrag beenden » (seulement quand une Schicht est touchée). Par `FolgenTor`.

- Lot 4 : Wochenplan, « Schicht absagen » : une question discrète sous le statut du Kasten (« Was löst eine Absage aus? »), rien n'est calculé avant le clic.
- Lots 5, 5b, 6 : Anträge, « Genehmigen und Ersatz übernehmen » : l'app pose sa question, puis la feuille s'ouvre seule avec le remplacement (il faut aussi `planspiel:fassung_geste_1223`).
- Lot 7 : « Plan senden » : la phrase dans la carte « bester Plan », une seule boîte.
- Lot 9 : Wochenplan, l'heure d'une Schicht changée : la phrase dans le bandeau « Wirkung dieser Änderung », à côté de « Rückgängig ».
- Lot 10 : le profil qui n'écrit pas au plan : « An die Einsatzleitung geben » (une Aufgabe, par la porte des Aufgaben ; la Frist est demandée quand cette porte l'exige).
- Lot 11 : un geste sur des jours hors des semaines chargées : les semaines du plan sont lues pour ce calcul (lecture pure).
- Lot 12 : une personne manque : l'heure de l'équipe et sa part (« 15 Std. im Team …, davon 7,5 Std. von … ») ; l'ancien panneau « Auswirkungen » du même Antrag se retire.
- Lot 13 : Material, « Ausgabe » d'un article : la ligne dit si une Schicht du jour n'a plus assez de cet article après la sortie (stock du module Material, besoin du plan, juge `v2/ressourcen/material.js` ; aucun événement).
- Lot 14 : Wochenplan, dans le même bandeau : une personne retirée (« Ohne <Name> », avec la solution ; pas d'« Übernehmen » si sa ligne est supprimée, il n'y a plus de place) ; un jour copié, seulement s'il laisse des heures ouvertes.
- Lot 15 : Bestätigungen, « Ablehnen und Ersatz übernehmen » : l'app inscrit le refus (Grund obligatoire, comme hier), puis la feuille s'ouvre avec le remplacement. « Schicht absagen » : la question dit qui devient libre et à quoi cela sert ; l'absage faite, le bandeau porte « Übernehmen ». Une Schicht « Storniert » n'occupe plus personne à la réception du geste (`planspielFassung/geste/uebersetzen.js`, règle `lib/woche.js#niemandVorOrt`).
- Lot 16 : Schichttausch (Anträge) : l'échange est posé sur une copie de la semaine par la règle de l'app (`antraege/logic.js#tauschImPlan`), le moteur juge avant et après. « Mit <Name> bleibt der Plan so besetzt wie jetzt. », ou les heures ouvertes avec la meilleure solution (jamais la personne qui rend sa Schicht), ou le motif quand l'app refuserait d'inscrire l'échange. Quand la ligne parle, l'ancienne carte « Wirkung auf den Plan » de la même demande se retire. Un jour copié propose maintenant la meilleure solution, avec « Übernehmen ».
- Lot 17 : une ligne supprimée en entier a son « Übernehmen » : avec le « Ja », la ligne revient libre au bout du Kasten, avec sa fonction, et le remplaçant y est inscrit (`platzWeg` dans `planspielFassung/geste/vertrag.js`, `neueZeile` dans `hand/handgriffe/besetzen.js`). « Rückgängig » enlève la personne (et la ligne revenue, depuis le lot 20).
- Lot 18 : Schichttausch : « Übernehmen » met la solution directement à la place de la personne qui rend sa Schicht ; l'Antrag reste ouvert, la ligne dit de le refuser ensuite. Une seule analyse : l'aperçu d'hier et la carte « Wirkung auf den Plan » se retirent dès que la ligne parle.
- Lot 19 : Präsenz-Kontrolle (Durchführung) : une personne notée « abwesend » pour aujourd'hui ou plus tard : « <Name> fehlt », les heures ouvertes, la solution, « Übernehmen ». Le motif écrit par le bureau n'entre pas dans le calcul. Correction : après un refus, « Übernehmen » trouve la place même sans absence enregistrée (le moteur dit qui la laisse, `kette.js#mitAusfall`).
- Lot 20 : 1) après une ligne supprimée, un seul « Ja » : la feuille relit les confirmations avant de montrer à qui le plan part ; « Rückgängig » retire aussi la ligne revenue, si personne ne s'en est servi. 2) Schichttausch : quand le collègue perd une autre Schicht, les deux changements sont écrits et « Genehmigen und Ersatz übernehmen » fait l'accord par le bouton de l'app (sa question), attend que l'échange soit au plan, puis ouvre la feuille pour la deuxième Schicht. Échange verrouillé par l'app (fonction, papier) : la ligne cherche qui peut prendre la place. Remplaçant déjà au plan : « Antrag ablehnen, Ersatz ist gefunden » (Notiz posée, question de l'app). 3) Hors du Wochenplan, les semaines sont relues (au plus une fois en 20 secondes pour tout l'écran) : avant, une ligne pouvait juger le plan de la dernière visite.
- Lot 21 (25.12, A4) : Fuhrpark, Kraftstoff, Material. Dans la question de la maison (`frage({ folgen })`) et sous les formulaires (`FolgenTor geste="haus"`) : qui perd son véhicule, quelle Baustelle manque de quoi, la Fahrt a-t-elle lieu ; et un bouton « <geste> und <solution> », avec « Rückgängig » pour la solution. « Stattdessen … » laisse tomber le geste et fait la solution. Sans le droit : pas de bouton, la phrase reste. Pièces : `folge.js`, `haus1225.js`, `hausMaterial.js`, `hausFuhrpark.js`, `hausTank.js`, `FolgenHaus.jsx`. Banc : `scripts/josan-handeln-1223/folgen-haus-app.mjs`.

## Ce qu'elle ne fait pas encore
- Schichttausch : l'Antrag n'est jamais refusé sans la question de l'app. Avec `zwilling:loest_alles_1224`, un appui inscrit l'échange, l'Ersatz, le lit et la voiture, avec un seul « Rückgängig » ; sans elle, la feuille d'hier.

Bancs : `src/modules/zwillingFolgen/__tests__/` (folgen-vor-geste-1224, eine-zahl-1224, material-ausgabe-1224).
