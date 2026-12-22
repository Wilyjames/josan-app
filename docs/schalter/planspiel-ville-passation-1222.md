# planspiel:ville_passation_1222 — Planspiel : passation et retour du titulaire dans la ville (K5, 22.12.2026)

**Clé** : `read_from["planspiel:ville_passation_1222"] = "an"`. **Livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/ville-passation/schalter.js`.
**Rückweg** : « aus » ou absente → `compte4/tor.js` ne charge pas le paquet : aucun pied, aucun lien, rien n'est chargé. Aucune migration, aucune donnée écrite par ce paquet.
**Profil** : tout profil du bureau qui ouvre le Planspiel, avec ses droits d'aujourd'hui. Le plan de toutes les absences : Geschäftsführung et Administrator seulement (`tagesbericht_vertretungsplan`) ; les autres voient leur propre absence et les profils qu'ils remplacent aujourd'hui.
**Concept** : V2 §11.1, §11.3, §14.4, §14.6, §14.7 (recettes G.12, G.16).

## Ce que fait la clé AN
- **Sur la ville** : un lien du bâtiment qui part vers celui qui reprend, avec la date de fin et le nombre de dossiers ouverts. Pointillé = prévu, violet = en cours, vert (sens inverse) = retour, jaune = quelque chose bloque. Un clic sur l'écriteau ouvre le bâtiment.
- **Dans le bâtiment d'un profil** : cinq pièces, Übergabe → Gelesen → Vertretung → Rückgabe → Zurück. Les dossiers ouverts sont les objets de la pièce « Vertretung » (rouge : en retard ; jaune : aujourd'hui). Une étape qui manque ferme sa porte.
- **Au retour** : ce qui est encore ouvert, ce qui a été terminé et décidé pendant l'absence. La passation reste visible 7 jours.
- **Écrire** : la note de passation, « gelesen », la note de retour = l'écran existant `UebergabeNotiz`, ses portes et ses droits.
- La même chose en tête de la fiche à droite.

## Les étages du bâtiment d'un profil (un seul à la fois)
- **Übergabe** : ci-dessus.
- **Dossiers** (V2 §11.1, §14.4, recette G.16) : un couloir par dossier, une pièce par résultat, UN profil responsable par pièce (une étape à plusieurs parties = une pièce par partie). « Angenommen » et « erledigt » sont séparés. Une pièce arrêtée ferme sa porte ; la fiche dit ce qui reste fait, ce qui s'arrête, une proposition. « Hier weitermachen » remet SEULEMENT cette tâche en travail, après confirmation, par la porte existante des tâches (`koordinationRepository.todoStatus`) ; proposé au profil responsable, ou à son relais s'il est absent. « Weg in der Stadt zeigen » trace le dossier de bâtiment en bâtiment.
- **Was Josan darf** (§14.6) : chaque geste connu avance devant cinq barrières (règle, droit, clés, niveau et son origine, accord ou opposition) et s'arrête à la première fermée, avec la raison. Verdict : `v2/ausfuehrung/tore.js`. Rien ne se règle ni ne part d'ici. L'écran dit l'état réel des clés : avec `fix:autonomie_ohne_deckel_1221` AN, Lexoffice suit le domaine Geld (clé éteinte en prod : proposition seulement).
- **Getan oder geschafft** (§14.7) : un escalier angefragt → angekommen → Antwort da → geprüft. Relancer ajoute une tentative, jamais une marche ; « erledigt » n'est pas « geprüft ». Quatre bâtiments ont aussi l'escalier de leur métier : Einsatzleitung et Teamleitung (Schichttausch), Fahrgemeinschaft, LN-Management (Leistungsnachweis), Kraftstoff (Tankbeleg) ; lu à l'ouverture seulement, avec les profils des écrans existants. Une marche qu'aucune source ne donne (confirmation d'un échange, Schichten couvertes, Abgleich) dit « nicht gelesen ».
- **Was hat es gebracht** (Geschäftsführung, Teamleitung, Einsatzleitung, Projektmanagement, LNB) : une décision prise dans la ville, suivie Schicht par Schicht dans sept pièces : prévu, transmis, accepté, occupation vérifiée, travaillé, preuve acceptée, euros. Chaque pièce est jugée par sa propre source ; une action réussie n'ouvre que la sienne. Sans prix enregistré par Schicht, l'euro reste « nicht gelesen ». Une décision à moitié faite dit ce qui est fait, où elle s'est arrêtée et ce qui est suspendu ; le reste se reprend par la main existante (`plan1222/hand/`), qui relit avant d'écrire. Après l'écriture, le plan est relu.

## Le porteur (titulaire, suppléant)
- **Un seul porteur** : deux bureaux dessinés, un seul allumé. Des absences qui se touchent font une seule passation. Le rôle responsable enregistré sur la tâche n'est jamais réécrit.
- **Le suppléant reprend** : le serveur juge d'abord (`zwilling_darf_schliessen`) ; la trace nomme le titulaire et dit « Vertretung ». Refus, coupure ou double clic : rien n'est écrit deux fois.
- **« Eilt »** : pendant une absence, un dossier urgent peut être porté à la Geschäftsführung, par la main existante (`aufgabe.zuweisen`) ; une demande déjà ouverte n'est pas reposée.
- **Dans le Verlauf** : sous cette clé, chaque étape d'un geste porte aussi `fall` (la case du plan, sans nom de personne). Clé AUS : la ligne d'avant.

## Sources (toutes existantes)
`tagesbericht_vertretungsplan`, `dispo_team_konten`, `tagesbericht_uebergabe_lesen`, `tagesbericht_uebergabe_quittungen_lesen`, `tagesbericht_rueckgabe_lesen`, `zwilling_vertretung_bis_lesen`, `zwilling_entscheidungen_lesen` ; `state:antraege`, `state:fahrgemeinschaft_vorschlaege`, `state:fahrgemeinschaften`, `state:fuhrpark`, `state:fuelreq` (sGet, à l'ouverture d'un escalier de métier), `kraftstoff_lexoffice_belege` ; déjà lus par la ville : dossiers, Regler (qui remplace qui), Mein Zwilling. Une source refusée ou tombée se dit « nicht gelesen », jamais 0. Aucun nom, aucun motif d'absence. Lohn : jamais transmis, aucun dossier nommé.

## Bancs
`host/plan1222/ville-passation/__tests__/` (UTC et Europe/Berlin). App montée, vrais clics, monde inventé : `scripts/planspiel-ville-passation-1222/app.mjs` et `etagen.mjs` (demandent `scripts/planspiel-abnahme-1222`, branche c2/plan-abnahme-1222).

## Standardwerte
Retour visible 7 jours ; absences prévues lues 28 jours à l'avance.

**Empfehlung: an.** Avec `tagesbericht:vertretung`, `tagesbericht:uebergabe`, `tagesbericht:uebergabe_quittung`, `tagesbericht:rueckgabe` et `planspiel:innen_ansicht_1218` (toutes AN en prod le 22.12).
