# `concept:v2_lernen_1219` — V2 · Lektionen aus geprüften Fällen: Motor und Tabelle (compte 3, K-R9)

**Profil** : Geschäftsführung (`chefin`) und Administrator (`master`) entscheiden über einen Hinweis („Übernehmen“ / „Ablehnen“). Notieren und lesen: Büro-Profile mit der Ansicht „Plan“ (`hat_recht('ansicht.plan')`). Kein Mitarbeiter-Profil, kein Planspiel.

**Clé** : `read_from["concept:v2_lernen_1219"]` = "an" (AUS par défaut) — lue par le client ET par la base (`public.v2_lernen_an()`). **Empfehlung: an** (après la pose de la migration par COORD2 ; utile avec `concept:v2_assistent_1218`).

**Rückweg** : clé absente, ≠ "an" ou carte illisible → aucun fichier de l'app n'importe `src/modules/v2/gedaechtnis/lernen1219.js` (l'app est identique à l'octet) ; côté base, la table `v2_lektion` n'est ni lisible ni écrivable (règles RLS : `v2_lernen_an()` faux). Preuves : `src/modules/v2/gedaechtnis/__tests__/lernen-1219.test.js` ⑥ (aucun importeur, contre-épreuve : un importeur ajouté est trouvé). Côté base (clé AUS : noter refusé, lire vide ; retour `supabase/rollback/20261219680000_v2_lektion_inverse.sql` rejoué) : **NON PROUVÉ** — l'ancien banc `lernen-1219-pglite.test.js` est EXCLU (retiré de `gedaechtnis/__tests__`, K-R9R4-PAIE 19.12) : il importait le monde `src/__tests__/m2-s-droits/_welt.js`, module de l'app, contraire à la règle de pureté du lot (`reinheit.test.js`, « vague 2 ») ; il ne peut pas tenir cette règle sans être allégé. Son texte reste dans l'historique (0923a9d94d).

**Migration** : `supabase/migrations/20261219680000_v2_lektion.sql` — ÉCRITE SEULEMENT, jamais appliquée par ce lot ; inverse ci-dessus ; ajoutée à la liste NACH de `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js`. Table `v2_lektion` (une leçon par engagement et type de cas), trois fonctions (`v2_lernen_an`, `v2_lektion_entscheider`, `v2_lektion_garde`), aucune suppression, aucune action sur une autre table.

**Ce que fait la clé** (lot K-R9 du compte 3 ; concept V2 §15.2 leçons, §15.3 Josan-Assistent ; LISTE-RESTE-V2-1218 R9) :
- **Leçon notée** après un engagement VÉRIFIÉ (`lektionAusEngagement`) : le type de cas et ses conditions comparables, la prévision, le résultat (eingetreten / nicht eingetreten), l'écart en Std. s'il est mesuré, la source et sa date de lecture. Non vérifié, résultat, prévision, source ou date illisible → **aucune leçon**, la raison est rendue (rien d'inventé).
- **Proposée la fois suivante** (`vorschlagen`) dans un cas SEMBLABLE (même type, mêmes conditions) : « Beim letzten Mal (TT.MM.JJJJ, <Fall>): Prognose „…“ — nicht eingetreten · Abweichung -2,5 Std. · Quelle: Tagesbericht, gelesen am TT.MM.JJJJ. Ein Hinweis aus einem früheren Fall, keine Regel: nichts wird automatisch ausgeführt. » Jamais un identifiant ni un code. Une leçon rejetée n'est plus proposée.
- **Le Chef décide** (`entscheiden`, et dans la base : seuls chefin / master, une fois) ; `ausgefuehrt: false` partout : rien n'est exécuté.
- Ce lot ne branche pas encore l'écran de Josan (`AssistentFrage` est épinglé) : le branchement passera par un fichier voisin, sous cette même clé, dans un sous-lot suivant.

**Standardwerte** (valeurs par défaut posées, sources) :
| Valeur | Défaut | Source |
|---|---|---|
| Cas « semblable » | même type, mêmes conditions (mêmes clés, mêmes valeurs), au moins une condition | concept §15.2 « conditions comparables » |
| Leçon proposée | la plus récente non rejetée, jamais celle du même engagement | concept §15.2 (révision, ancienne valeur gardée) |
| Écart | en Std., seulement si prévision et constat sont tous deux en Std. | règle « Std. » de l'interface |
| Qui décide | Geschäftsführung, Administrator | concept §15.3 ; ordre du lot (« le Chef accepte / rejette ») |

**Question ouverte (au Chef, pas tranchée ici)** : `lektionPruefung.js` (lot R9.3 du V2) recalcule ses leçons sans stockage, en citant « Lot H question 4 ». Cette question (étude-1 l.629 : stockage des brouillons de scénario et des dossiers de décision) n'a pas de réponse écrite dans les sources relues. Cette migration reste donc écrite seulement : sa pose suit la décision.

**Signale** : aucun signal créé.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant, aucun nom, aucune ville, aucun motif.
