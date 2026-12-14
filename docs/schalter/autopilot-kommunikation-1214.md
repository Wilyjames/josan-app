# autopilot:kommunikation_1214

**Clé** : `read_from["autopilot:kommunikation_1214"] = "an"` (AUS par défaut), **en plus** de la clé maîtresse
`zwilling:autopilot_1214` (posée par AUTO). AUTO-KOMM pour Z1, 14.12.2026 : « tout le système tourne seul, von allein,
sauf la paie » — domaine Kommunikation & Smart (Glocken, Chat, Tagesbericht : rappels, Übergabe, Vertretung ; Koordination).

**Serveur** (`20261214190000_komm_autopilot_1214.sql`, additif ; aucun corps existant redéfini) :
- `komm_autopilot_1214_ticken()` (service_role, job pg_cron `komm-autopilot-1214`, xx:11 et xx:41) :
  - **Vertretung** : appelle `tagesbericht_uebergabe_glocken(true)` (jusqu'ici appelée par aucun job) sous les clés du
    module (`tagesbericht:modul`, `:vertretung`, `:uebergabe`) — cloche au porteur du jour, « ungedeckt » à la Leitung ;
  - **Glocke erlischt** : cloche `netz:motor:<aktion>` retirée quand l'étape est close ou le geste hinfällig / abgelehnt /
    eingespruch / sans destinataire ; cloche d'une Weitergabe décidée ou passée retirée (jamais un DELETE) ;
  - **Weitergabe** (délai de la propriétaire, 14.12 : « 3 jours, avec plusieurs cloches ») : personne absente ce jour-là
    → refusée tout de suite ; sinon Erinnerung à +24 Std., dernière cloche à +48 Std. (« in 24 Std. automatisch
    übernommen »), acceptée à 72 Std. ; toute réponse arrête la chaîne ; plafond 3 cloches de rappel / destinataire / jour ;
    déjà la tâche → refusée. À la décision, cloches à l'offrant et à la personne.
  - **Quittung** (A4) : la Vertretung qui n'a pas confirmé « Gelesen und übernommen » → une relance par note et par
    jour, dès 10:00, jours ouvrés (sous `tagesbericht:uebergabe_quittung`) ; **Rückgabe** (A5) : une relance unique aux
    personnes qui ont remplacé, dans les 7 jours après la fenêtre (sous `tagesbericht:rueckgabe`). L'accusé et le texte
    restent humains ; les relances s'éteignent seules.
- trace `komm_autopilot_1214_spur` (classe `system`, jamais effacée, jamais un nom) ;
- écran `komm_autopilot_1214_heute()` (compte bureau actif) : `automatisch_heute`, par sorte, et `wartet` (les offres
  de Weitergabe encore dans le délai, pour la personne qui lit).

**Lot 3** (`20261214190100_komm_autopilot_1214_lot3.sql`, additif) — `komm_autopilot_1214_lot3_ticken()` (service_role,
job pg_cron `komm-autopilot-1214-lot3`, xx:26 et xx:56), mêmes deux clés, plus la clé d'hier de chaque source :
  - **Koordination** (sous `koordination:befund_wiederkehr`) : une Aufgabe née d'une mesure (`auto_vorschlag`,
    `koordination_wiederkehr`), ouverte, posée depuis 14 jours, dont le fait n'est plus revu depuis 14 jours → `erledigt`
    (« automatisch », nachweis écrit). Réversible (Wiederöffnen). Témoin muet (aucun fait vu depuis 2 jours) → rien.
    Les tâches confiées par une personne ne sont jamais closes. Écriture sous version (un autre appareil plus rapide → rien).
  - **Chat** (sous `zwilling:ein_zustand_1213`, et seulement si `zwilling:q2_konzept_1213` ≠ "an" — sinon le navigateur
    publie déjà la même règle) : « Problem melden » non lu (14 derniers jours) → un fait `zwilling_fakten`
    (`ereignis`/`chat_problem`, règle `problem_gemeldet`, titulaire `einsatzleiter`), sans texte libre ni nom ; fermé
    seul dès que le message est lu. Inverse : `supabase/rollback/20261214190100_komm_autopilot_1214_lot3_inverse.sql`.
  Banc : `src/modules/tagesbericht/__tests__/komm-autopilot-1214-lot3-pglite.test.js`.

**Règles** (un identifiant stable par automatisme ; niveau, délai et nombres lus dans `komm_autopilot_1214_regel()`
seulement — la console d'autonomie n'aura qu'à remplacer ce corps ; niveau 1 = Vorschlag, rien ne part seul) :

| identifiant | classe | niveau | délai | autres nombres |
|---|---|---|---|---|
| `komm:vertretung_glocke` | person | 3 | — | |
| `komm:glocke_erloeschen` | person | 3 | — | |
| `komm:weitergabe_abwesend` | plan | 3 | — | |
| `komm:weitergabe_uebernehmen` | plan | 2 | 72 Std. | cloche toutes les 24 Std., 3 / destinataire / jour |
| `komm:quittung_erinnern` | person | 3 | — | dès 10 h, jours ouvrés |
| `komm:rueckgabe_erinnern` | person | 3 | 168 Std. (fenêtre) | |
| `komm:aufgabe_schliessen` | extra | 3 | 336 Std. | témoin vivant 48 Std. ; jamais Projekte / LN / LV / paie |
| `komm:chat_problem_fakt` | extra | 3 | — | fenêtre 336 Std. |

**AUS** (l'une des deux clés ≠ "an") : le tic rend `{"an": false}` sans rien lire ni écrire ; l'écran `{"an": false}`.
**Paie** : rien lu, rien changé. **Inverse** : `supabase/rollback/20261214190000_komm_autopilot_1214_inverse.sql`.
**Client** : KommTeam range les fils de chantier par heures en jeu (`src/modules/dispoteam/komm/kommNachStunden.js`) ;
carte `KommAutopilotKarte`. **Banc** : `src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js` (UTC et Europe/Berlin).
