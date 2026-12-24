# Josan : Urlaub, Abwesenheiten, Personal, Verträge (bureau, écrit) — A6, 24.12.2026

Sha : 1156f1504ff (`c4/josan-urlaub-1224`), posé sur zug16 988db695645 + liens 360ece39cdd. Pas de clé neuve : tout vit sous `josan:zwilling_eins_1223`, déjà allumée. Pas de migration. Aucun droit changé : un essai le vérifie profil par profil.

93 phrases posées (monde inventé). Les phrases qui étaient muettes ou à côté, et ce qu'elles donnent :

| Phrase | Avant | Maintenant |
|---|---|---|
| Wie viel Urlaub hat … schon genommen? | le reste | jours pris et reste |
| Wie viele Urlaubstage stehen … zu? | le reste | le droit de l'année, le report, le reste |
| Bei wem verfällt Urlaub? | les Nachweise | qui a des jours valables seulement jusqu'au 31.03. |
| Wer hat noch Resturlaub vom letzten Jahr? | tout le reste | le report seul |
| Wer hat noch keinen Urlaub genommen? / keinen Resturlaub mehr? / zu viel genommen? | le reste, ou une autre question | la bonne liste |
| Warum wurde der Urlaub von … abgelehnt? / Welche … abgelehnt? | les Leistungsnachweise / les demandes ouvertes | les demandes refusées, personne et jours ; jamais le motif |
| Hat … im Januar Urlaub beantragt? Wer hat offene Urlaubsanträge? | aussi les échanges de Schicht | seulement l'Urlaub |
| Welche Anträge muss ich entscheiden? | refus | les demandes ouvertes |
| Wann kommt … wieder? Wie lange ist … noch krank? | rien / la prochaine absence | le jour du retour ; jamais le motif |
| Wer hat über Weihnachten / an Silvester / zwischen den Jahren Urlaub? | rien | les absences de ces jours |
| Wer hat sich krankgemeldet? Wie viele sind krank? | rien | les absences, sans le motif |
| Wie viele Krankheitstage hatte … ? | rien | dit : « sage ich nicht » |
| Welche Verträge laufen aus? Bis wann läuft der Vertrag von … ? Verlängere … | rien | dit : l'app ne tient pas la fin d'un contrat |
| Wie viele Stunden stehen im Vertrag von … ? Hat … einen Minijob? | les heures du plan | le contrat |
| Welche Personalnummer hat … ? | rien | le numéro (droit Stammdaten) |
| Wer hat Jubiläum? | « cette personne n'existe pas » | 5, 10, 15 … ans |
| Wer vertritt … im Urlaub? | les absences | dit : l'app ne tient pas de remplaçant |

Ordres (`src/modules/assistent/handelnBueroUrlaub.js`) : genehmigen, ablehnen, stornieren, eintragen, krank eintragen, aussi en forme polie. Josan montre la demande, les Schichten et qui manque en même temps, puis ouvre l'écran. **La décision se prend dans l'écran, comme avant ; Josan ne décide pas.**

Reste sans réponse : « Können … und … gleichzeitig Urlaub haben? » ; « Wer ist länger als eine Woche krank? » donne les absents du jour sans la durée.
