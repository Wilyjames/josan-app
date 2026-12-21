# fix:planspiel_l14_ecrans_v2_1221 — Planspiel · Vorlieben (Planspiel › « Quartiere » › Team, Posten, Ressourcen) : la partie réelle (HÔTES, 21.12.2026)

**Clé** : `read_from["fix:planspiel_l14_ecrans_v2_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/PraeferenzenTeil1221.jsx` (`ecransV2An`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_praeferenzen_1221` AN (la partie ④ n'est rendue que sous elle) et, pour lire ou écrire, la clé du lot 22
`concept:v2_praeferenzen_1220` AN (sinon la partie le dit).

**Autorisation** : le Chef, 21.12 — « J'autorise l'inscription des hôtes du Planspiel listés dans LISTE-BLOQUE-HOTES-1221.md dans V2_HOSTS. Refaites
les lots concernés pour afficher les vrais écrans. » ; décision de l'utilisateur (21.12) pour L14 §7.3 : « seul le concept est plus grand… si ça entre
dans le concept il n'y a pas d'interdit ». Aucun import de la V2 (pas d'entrée V2_HOSTS) : la partie utilise le client de l'app (`src/supabase.js`,
import() à la demande). Garde planspiel-1215 H4 ③ : les trois fonctions du lot 22 sont inscrites, seules, au nachtrag 21.12
(`garde-serveur.test.js`) :
- `v2_praeferenzen_lesen` (lire)
- `v2_praeferenz_setzen` (ajouter)
- `v2_praeferenz_loeschen` (retirer)

**Clé AUS** : la partie dit « Hier nicht verfügbar. » ; rendu identique à l'octet à celui d'avant ; aucun appel, rien chargé ; R33 (recette.test.js) inchangé et vert.

**Clé AN** : §7.3 voir, ajouter, retirer une préférence (Fahrzeug, Material, Büro ; Projekt refusé, domaine manuel). Une préférence ne départage que deux
solutions sinon équivalentes : jamais une contrainte. Le serveur revérifie la clé `concept:v2_praeferenzen_1220` et le droit `schreiben.plan`.
Tant que les fonctions n'existent pas au serveur (besoin SQL du lot 22, COORD2) : « Vorlieben: nicht gelesen » ; une écriture refusée est dite en
allemand (« Server-Funktion fehlt », droit, clé), jamais le code brut.

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Les préférences déjà écrites restent dans la table du lot 22 (elles ne départagent
que sous `concept:v2_praeferenzen_1220` AN) ; les retirer : « Entfernen » sous la clé AN, ou la clé du lot 22 AUS (aucun effet).
Banc : `src/modules/planspiel1215/host/__tests__/praeferenzen-1221.test.jsx`.

## Empfehlung

**Profil** : wie der Planspiel-Lot `planspiel:v2_praeferenzen_1221` (Leitung mit Wochenplan-Recht) ; keine neuen Rechte, der Server prüft `schreiben.plan`.
**Empfehlung: an**, sobald die drei Server-Funktionen des Lots 22 stehen und `planspiel:v2_praeferenzen_1221` an ist — echte Vorlieben statt „nicht verfügbar“.
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/PraeferenzenTeil1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge (Projekt refusé).
