# planung:bester_plan_vor_senden_1224 — le meilleur plan proposé avant « Plan senden » (compte 4, FONCTIONS-1, 24.12.2026)

**Clé** : `read_from["planung:bester_plan_vor_senden_1224"] = "an"`. Lue par `src/modules/einsatzsteuerung/besterPlan/schalter.js` (`besterPlanVorSendenAn()`), nulle part ailleurs.
**Profil** : qui envoie déjà le plan (`schreiben.plan` : Einsatzleitung, Geschäftsführung, Administrator). Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → la ligne « Plan senden » d'hier, rien de lu, rien de calculé. SQL : `update public.app_config set value = value - 'planung:bester_plan_vor_senden_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:40 : « il faille peut-être avoir une option de telle en sorte que ça lui soit proposé avant qu'il n'appuie sur plan senden » (prets/NICHT-GELESEN-1224.md, part P).

## Ce qu'elle change
- Dans le Wochenplan, juste au-dessus de la ligne « Plan senden », pour la semaine en cours : « Besserer Plan möglich: 22,5 Std. mehr besetzt. 1 Person springt ein, 1 Fahrzeug wechselt. » · **Ansehen** · **Übernehmen** · **So senden**.
- Le calcul est celui de « Der beste Plan » du Digitalen Zwilling (`optimum/zwillingModell.js#vorschlagen`, appelé comme `planspielFassung/direkt/teile/eingang.js`) : le même nombre aux deux endroits, aucun deuxième moteur. Il part après l'affichage et son code n'est chargé qu'alors.
- « Ansehen » : les pas, ligne par ligne (qui, où, quand, quel véhicule et son conducteur), ce qui reste à confirmer, « Fehlt noch » ; un pas se décoche.
- « Übernehmen » : la feuille existante de l'app (le chemin des « Entscheidungen » : elle relit tout, dit ce qui est ouvert avant le Ja, demande le Ja, garde « Rückgängig »). Seuls les pas cochés partent. Ensuite « Plan senden » comme d'habitude.
- « So senden » : l'envoi de la ligne, tel quel (il ne se montre que si quelqu'un attend son plan). La proposition ne bloque jamais l'envoi.
- Rien de mieux : « Dein Plan ist der beste, der heute geht. » Toute la semaine couverte, plan non lu, autre semaine que celle en cours : rien.

## Ce qu'elle ne fait pas encore
- Une autre semaine que celle en cours (le Zwilling ne calcule que celle-ci).
- La question à Josan « Was ist der beste Plan für diese Woche? » : lot suivant.

**Empfehlung: an**, après un regard sur l'écran réel.

Banc : `src/__tests__/bester-plan-vor-senden-1224/bester-plan-vor-senden.test.jsx` ; écran joué au navigateur (1440 et 390), « Übernehmen » jusqu'à la feuille de l'app.

## Josan (24.12.)

Mit demselben Schlüssel beantwortet Josan « Was ist der beste Plan für diese Woche? » (auch « Gibt es einen besseren Plan? »), für wen den Plan schreiben darf. Dieselbe Rechnung, dieselbe Zahl und dieselben Zeilen wie die Karte ; « Übernehmen » öffnet das Blatt der App, das « Ja » fragt. Dateien : `src/modules/einsatzsteuerung/besterPlan/josan.js`, drei Zeilen in `src/modules/planspielFassung/josan/kopf.js`, ein Blocktitel in `src/lib/assistent/lesart.js`. Die Suche rechnet im Hintergrund (`rechnen.worker.js`) ; ohne Worker rechnet die Seite.
