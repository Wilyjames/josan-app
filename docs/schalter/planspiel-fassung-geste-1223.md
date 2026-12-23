# planspiel:fassung_geste_1223 — Planspiel : « In der App übernehmen » (compte 2, C2-UEBERNEHMEN, ligne 26, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_geste_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/geste/schalter.js` (`fassungGesteAn`), appelée par `src/modules/planspiel1215/host/plan1222/hand/fenster.js`.

**AUS** : `handFensterMelden` rend null comme hier, aucun morceau n'est chargé, l'app n'écoute aucun message. La page du Planspiel ne trouve
pas la marque de l'app (`josan-planspiel-geste-an` dans sessionStorage) : le bouton n'existe pas, « Ja, übernehmen » reste la probe d'hier.

**Migration** : aucune. **Droits** : aucun nouveau ; chaque geste passe par les chemins, les droits et les règles de l'app.

## Ce que fait la clé AN

1. Dans la page, « In der App übernehmen » (fenêtre « Das passiert nach deinem Ja », et « Stand der Übernahme ») envoie le choix : les Schichten,
   les personnes, les fonctions, le véhicule et son conducteur, qui manque, la raison. La page n'écrit rien.
2. L'app vérifie l'origine, le cadre et chaque champ, relit la semaine, la Stammdatei et le Fuhrpark, retrouve la place exacte, puis ouvre
   sa vraie liste « Übernehmen » devant la ville, même en plein écran.
3. Un humain dit Ja (ou écarte un pas). Succès, échec, « nur zum Teil », « Rückgängig » et Verlauf sont ceux de l'app.
4. L'app répond à la page ; la ville montre le résultat avec le passage suivant du direct.

**Jamais deviné** : nom double ou inconnu, autre Baustelle à cette place, place déjà prise, personne tenue ailleurs, véhicule inconnu ou sans
conducteur → « von Hand », avec la raison et le vrai écran. Tant qu'un tel pas reste ouvert dans la semaine, « Plan senden » n'est pas proposé.
**Dit avant le Ja** (« Vor deinem Ja noch offen ») : chaque point que la page laisse ouvert (lit et nombre de nuits, trajet, véhicule, qualification,
matériel, vrai début de la Schicht), et ce que l'app sait elle-même : personne n'a encore zugesagt, Schicht déjà refusée, véhicule à l'atelier.
Un lit, un trajet ou un véhicule qui manque, ou un véhicule que le Fuhrpark ou le droit du profil refuse, retient « Plan senden » de sa semaine,
comme une personne non placée. « Noch zu bestätigen » est dit, sans rien retenir. Le matériel ne retient rien.
Une Aufgabe sans date : le champ est dans la feuille. « Gesendet an n von m » est relu au serveur.
Lit, Mitfahrt, matériel : une Aufgabe par profil. La paie n'est ni lue ni envoyée.

**Dépend de** : la page `/planspiel-fassung/` ouverte dans « Mein Zwilling » (même origine). Page ouverte seule : le choix revient dans l'app par
sessionStorage, une fois, dix minutes au plus.

## Empfehlung

**Empfehlung: an** — rien ne part sans le Ja d'un humain, par les chemins et les droits existants.
