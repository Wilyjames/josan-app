# zwilling:autopilot_bericht_1224 — un seul compte rendu de ce que le Zwilling a fait seul aujourd'hui (compte 4, ZWILLING-SMART-3, 24.12.2026)

**Clé** : `read_from["zwilling:autopilot_bericht_1224"] = "an"`. Lue par `src/modules/zwillingBericht/schalter.js` (`autopilotBerichtAn()`), nulle part ailleurs.
**Profil** : chacun voit ce que les portes existantes lui donnent déjà (ordres : le Büro ; Verlauf du Netz : la Leitung). Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → rien n'est lu, rien ne se montre. SQL : `update public.app_config set value = value - 'zwilling:autopilot_bericht_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026, 15:47 : « Je ne suis pas satisfait de cette intégration du smart et du zwilling. Ça peut être plus. » Mission T5 (prets/SMART-ZWILLING-TIEF-1224.md) : l'autopilote fait ce que son niveau permet et le rapporte dans la même liste.

## Ce qu'elle change
- Dans la Lage, sous la ligne des Ersatzpläne : « Der Zwilling hat heute 4 Schritte allein erledigt. » puis, s'il y en a : faits après un « Ja », annoncés (Einspruch encore possible), repris, pas réussis.
- « Ansehen » : chaque pas avec son heure, son Ablauf et son résultat relu ; l'annoncé d'abord, avec l'heure de fin de l'Einspruch. « Zur Steuerung » mène à la Zwilling-Steuerung, où « Rückgängig » existe déjà.
- Un seul compte : les traces sont celles de la ville (`plan1222/ville-autopilot/spuren.js`, `spurenVon`), lues par les mêmes portes (`MOTOR_LESER`). Moteur du Netz et ordres des domaines y sont ensemble.
- Coût : deux lectures déjà existantes à l'ouverture de la Lage, après l'affichage (une seule hors Leitung). Aucune écriture.

## Ce qu'elle ne fait pas
- Elle ne règle rien : aucun niveau n'est écrit, aucun pas n'est lancé. `autopilot:geld_1214` et Lexoffice ne sont pas touchés.
- Lohn n'est jamais nommé. Les mails classés et les autres journaux hors de ces deux portes ne sont pas encore dans ce compte.

**Empfehlung: an**, après un regard sur l'écran réel (images 1440 et 390, clair et sombre).

Banc : `src/modules/zwillingBericht/__tests__/bericht-1224.test.jsx`.
