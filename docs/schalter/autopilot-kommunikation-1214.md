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
  - **Quittung** (A4) et **Rückgabe** (A5) : PAS de cloche à part (décision DOK 14.12, une seule main) — elles passent
    par le rappel automatique existant du Tagesbericht (`tagesbericht_auto_glocke_1128`, 20261128430000 : même cloche
    « Tagesbericht ausfüllen », même job 08:30 / 16:00, une cloche par personne). Sous les deux clés (et
    `tagesbericht:uebergabe_quittung` / `tagesbericht:rueckgabe`), la cloche nomme aussi « Übergabe von <Funktion> lesen
    und bestätigen » et « Rückgabe-Notiz für <Funktion> schreiben (bis TT.MM.) ». Corps repris à l'octet + lignes
    « AUTO-KOMM » sans effet clés AUS ; l'inverse rend le corps de 20261128430000 à l'octet. L'accusé et le texte restent humains.
- trace `komm_autopilot_1214_spur` (classe `system`, jamais effacée, jamais un nom) ;
- écran `komm_autopilot_1214_heute()` (compte bureau actif) : `automatisch_heute`, par sorte, et `wartet` (les offres
  de Weitergabe encore dans le délai, pour la personne qui lit).

**Lot 3 retiré** (décision DOK 14.12, après le contrôle des doublons) : la clôture automatique des Aufgaben (K1 — « Erledigt »
est un choix de la propriétaire, eig=true) et le fait « Problem melden » côté serveur (K2 — doublon de la règle
problem_gemeldet du navigateur) n'existent plus ; la migration 20261214190100 est supprimée (jamais posée).

**Règles** (un identifiant stable par automatisme ; niveau, délai et nombres lus dans `komm_autopilot_1214_regel()`
seulement — la console d'autonomie n'aura qu'à remplacer ce corps ; niveau 1 = Vorschlag, rien ne part seul) :

| identifiant | classe | niveau | délai | autres nombres |
|---|---|---|---|---|
| `komm:vertretung_glocke` | person | 3 | — | |
| `komm:glocke_erloeschen` | person | 3 | — | |
| `komm:weitergabe_abwesend` | plan | 3 | — | |
| `komm:weitergabe_uebernehmen` | plan | 2 | 72 Std. | cloche toutes les 24 Std., 3 / destinataire / jour |
| `komm:quittung_erinnern` | person | 3 | — | dans le rappel du Tagesbericht (08:30 / 16:00) |
| `komm:rueckgabe_erinnern` | person | 3 | 168 Std. (fenêtre) | dans le rappel du Tagesbericht |

**AUS** (l'une des deux clés ≠ "an") : le tic rend `{"an": false}` sans rien lire ni écrire ; l'écran `{"an": false}`.
**Paie** : rien lu, rien changé. **Inverse** : `supabase/rollback/20261214190000_komm_autopilot_1214_inverse.sql`.
**Client** : KommTeam range les fils de chantier par heures en jeu (`src/modules/dispoteam/komm/kommNachStunden.js`) ;
carte `KommAutopilotKarte`. **Banc** : `src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js` (UTC et Europe/Berlin).
