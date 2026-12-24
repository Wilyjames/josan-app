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

## Ce qu'elle ne fait pas encore
- Les autres gestes (lots suivants) ; une semaine que l'app n'a pas chargée (la ligne se tait).
- Genehmigen et Ersatz en un seul « Ja » : aujourd'hui « Übernehmen » ouvre la feuille, qui demande d'abord l'absence.

Banc : `src/modules/zwillingFolgen/__tests__/folgen-vor-geste-1224.test.jsx`.
