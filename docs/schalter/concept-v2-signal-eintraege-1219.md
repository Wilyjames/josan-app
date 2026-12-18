# concept:v2_signal_eintraege_1219

**Profil** : kein Bildschirm — reine Daten für die Signale (SIGNALE verteilt). Empfänger: Einsatzleitung, Teamleitung, Statistik; die Geschäftsführung erst auf der 3. Stufe; Lohn nie.

**Clé** : `read_from["concept:v2_signal_eintraege_1219"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : clé absente ou ≠ "an" → `v2SignalEintraege` et `v2SignalEintrag` (`src/modules/v2/propagation/signalEintraege.js`) rendent `null` ; aucun écran n'importe ce fichier, `propagation/index.js` n'est pas touché : l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration. Retrait complet : supprimer `signalEintraege.js` et son banc.

**Empfehlung: an** (ordre du Chef du 18.12, 21:20 : tout est eingestellt, la COORDINATION 1 l'allume après la pose et l'import dans `signalPlan.js`).

**Ce que fait la clé** (lot C2-SIGNALE, compte 2, lot 20 ; concept V2 12.3 « Règles de notification ») — AJOUT SEULEMENT dans `v2/propagation` (aktiviert, même sortie qu'avant) : les quatre entrées de signal demandées par la vague 1, dans la forme exacte des `T(...)` de `src/modules/signale1216/signalPlan.js` (lu, jamais modifié). Chaque entrée dit ce qui a changé, qui agit (un profil), avant quand, le lieu (le dossier dans « Mein Zwilling »), la réponse utile qui ferme la demande et annule les rappels (`ende`) ; aucune ne prend la voie prioritaire du terrain.

**Valeurs par défaut posées (eingestellt)** :
| Typ | Name | An (1. Stufe) | Kanal | Moment / Frist | GF | Pas du catalogue | Source |
|---|---|---|---|---|---|---|---|
| `lektion_revision` | Lektion zur Revision fällig | einsatzleiter, statistiker | digest | am Revisionstag (+12 Wochen, Europe/Berlin) · 5 Werktage | 3. Stufe (+3 Werktage) | — (Gedächtnis, kein Schritt) | reprise/c2-lernen-1219 @ 5923740ce6 |
| `v2_falsch_bereit` | Als bereit gemeldet, war es nicht | einsatzleiter, teamleiter | digest | bei der Feststellung · 1 Werktag | 3. Stufe (+3 Werktage) | d1_app_dossier#4 | reprise/c2-nutzen-1219 @ ef229142d8 (Soll 0) |
| `v2_nachweis_neu_pruefen` | Machbarkeitsnachweis neu prüfen | einsatzleiter, teamleiter | still | 1 Werktag vor der ersten gefährdeten Frist · 1 Werktag | 3. Stufe (+3 Werktage) | d1_app_dossier_abgleich#1 | reprise/c2-ressourcen-1219 @ bbe5c5d568 |
| `team_posten_ohne_loesung` | Posten ohne Lösung | einsatzleiter | sofort | bei der Feststellung, wieder 2 Werktage vor der Schicht · 8 Std. | 3. Stufe (+8 Std.) | d1_app_ersatz_kette#1 | reprise/c2-equipe-1219 @ 2a8daad3a8 ; Rhythmus von `schicht_ohne_ersatz` |

Les paliers suivent `paliersVon` de `signalPlan.js` (porteur, Vertretung, GF). Le premier destinataire est le porteur du pas cité (vérifié dans `ablaeufeV2_1216.gen.json`).

**BESOIN COMPTE 1** : dans `src/modules/signale1216/signalPlan.js`, un import (`import { V2_SIGNAL_EINTRAEGE } from "../v2/propagation/signalEintraege.js";`) et `...V2_SIGNAL_EINTRAEGE` à la fin de `SIGNALE` ; côté serveur, les lignes de `signale_v2_plan` si le compte 1 veut la cloche serveur.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune entrée ne vise Lohn ni ne lit la paie ; aucune ne crée ni n'allume un projet, Auftrag, Nachtrag ou Angebot.

Banc : `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js` (concept 12.3).
