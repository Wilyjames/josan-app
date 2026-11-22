# Interrupteur `read_from["notifications:schicht_ziel_teil_1122"]` — un avis de Schicht à ziel PARTIEL ne propose plus « Bestätigen / Ablehnen » (K11, 22.11.2026)

M8 (nuit), 22.11.2026, branche `m8/nuit-k11-ziel-teil-1122`, partie de 1b24a72e31. OUI CODER signé M3.
**Clé purement CLIENT : aucune migration ne la lit, elle n'entre donc PAS dans `docs/schalter/ETAT-CIBLE.json`.** Aucune migration, aucun Edge, aucun montant.
**Ce document ne bascule rien.** Seul A bascule, sur preuve, staging d'abord, puis prod.

## Où la clé est lue

- Constante : `src/modules/notifications/logic.js:782` (`SCHICHT_ZIEL_TEIL_SCHALTER = "notifications:schicht_ziel_teil_1122"`), exportée.
- Lecture : `logic.js:783-786`, `zielTeilAn()` → `schalterAn(SCHICHT_ZIEL_TEIL_SCHALTER)`. Elle n'est lue que pour un avis `schicht_zuweisung` / `schicht_aenderung` (FRIST_TYPEN) qui porte un ziel non vide.
- `schalterAn` (`src/data/backendFlag.js:169-172`) : `konfig[cle] === "an"`. **Valeur EIN = `"an"`.** Absente ou toute autre valeur = AUS. Interrupteur illisible = AUS (`try/catch`).
- Règle : `zielTeilOhneSchicht` (`logic.js:789-793`) — vraie seulement sous AN, quand un des ziels que `gruppeEntscheiden` passera à l'hôte (`schichtZiele`, schichtGruppe.js) n'a pas `block` ou pas `tag` (`== null`). C'est mot pour mot la garde de l'hôte (App.jsx `onEntscheidung` : `if(z.block==null||z.tag==null)return true;`) et la règle de la source `fix/cockpit-k11-schichtglocke` @1db3e476be (logic.js:658-659).
- Points d'effet : `registerAktionen` (`logic.js:794`, appelé l.388), `istErsatzNav` (`logic.js:751`), et le repli de consultation dans `aktionenFuer` (`logic.js:445`).
- Surcharge d'essai : `aktionenFuer(n, { zielTeil: true|false })`. Elle ne sert qu'aux bancs ; l'app ne la passe jamais.

## Ce que fait chaque valeur

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**Standard : AUS**) | **L'écran d'aujourd'hui, octet pour octet.** Un ziel partiel (`{view}`, `{tab:"plan"}`, `{view, weekTag, tag:null}`, `{weekTag}`) garde « Bestätigen / Neu bestätigen / Ablehnen ». |
| `"an"` | Un ziel sans block ou sans tag est traité comme un ziel absent : repli « Im Plan öffnen » + « Erinnerung ». En consultation (`nurAnsicht`), le même traitement qu'un ziel absent (le repli selon `notifications:postfach_ohne_ziel_kein_plan`, et pas d'« Öffnen » de remplacement). Un ziel complet garde ses boutons. |

## Pourquoi

Sur un ziel partiel, l'hôte du Mitarbeiter ne trouve aucune Schicht et rend `true` ; `gruppeEntscheiden` (schichtGruppe.js:38) puis `NotificationBell.jsx` acquittent l'avis : il passait « erledigt » ou « abgelehnt » **sans qu'aucune Bestätigung soit écrite**, et le bureau voyait toujours « offen ». Sans jour, `schichtVergangen` ne retirait jamais non plus les boutons. Mesure prod de M6 (22.11) : 71 avis ouverts à ziel partiel, tous de la forme `{view}` seule (66 `schicht_zuweisung`, 5 `schicht_aenderung`).

## Ce qui ne change dans aucun des deux états

- Le correctif ne change que les BOUTONS : aucun avis n'est effacé ni modifié, aucune Bestätigung n'est écrite ni défaite par la clé. Les 71 avis restent tels quels ; « Im Plan öffnen » mène au plan, où la vraie Bestätigung se donne (le clic marque l'avis lu, comme tout geste « nav » d'aujourd'hui).
- App.jsx n'est pas touché.
- Les avis d'autres types ne sont pas touchés.

## Bancs

`src/__tests__/k11-ziel-teil-1122/` :
- `schicht-ziel-teil.test.js` — AN : les 4 formes partielles (dont `{view}`) reçoivent le repli, comme un ziel absent ; témoin ziel complet (simple et groupé) ; consultation partiel = absent ; l'avis n'est pas modifié ; **AUS = empreinte de 1b24a72e31** (`aus-empreinte.json`, 1792 cas mesurés sur le code d'avant) pour la clé absente, `"aus"` et la surcharge `false` ; la vraie porte `read_from`.
- `schicht-ziel-teil-glocke.test.jsx` — chaque geste offert passe par la vraie `NotificationBell` avec un hôte qui recopie la garde d'App.jsx : sous AN, ni `bestaetigen` ni `ablehnen`, l'hôte n'est jamais appelé, aucune Bestätigung écrite ni effacée ; témoin : un ziel complet atteint l'hôte et écrit la Bestätigung.

## Retour en arrière

Retirer la valeur de `read_from`. Le cache se relit toutes les 5 minutes, sans redéploiement. Rien n'est écrit nulle part par cette clé : il n'y a aucune donnée à défaire.
