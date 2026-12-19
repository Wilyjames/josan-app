# ma:heute_block_1219 — MSK.A : « Heute » und die nächste Schicht im schlanken MA-Einstieg

**Clé** : `read_from["ma:heute_block_1219"] = "an"`. AUS par défaut (absente). **Empfehlung : an** (QCM MSK.A, réponse du Chef « a) Oui »). Clé client seulement : aucune migration, aucune écriture serveur, aucun réseau, aucune paie.

**Lue par** : `src/ma/maSchale.js` `heuteBlockAn()` (constante `MA_HEUTE_BLOCK_SCHALTER`), appelée par `src/ma/MaSchlank.jsx`.
- La coque MA tourne AVANT l'app et n'importe rien de `src/` (F4). Elle ne peut donc pas lire la carte des clés : elle lit la mémoire de l'appareil `v2:schalter_gemerkt`.
- Cette mémoire est réécrite par `data/backendFlag.js` `schalterMerken` à chaque carte lue. La clé est ajoutée à `GEMERKTE_SCHALTER` (ligne existante complétée).
- Après une extinction, la coque suit donc à la prochaine carte lue sur ce téléphone.

**Ce que montre le bloc (AN)** : la carte `josan:ma:heute` écrite par App.jsx (clé `ma:heute_karte`), lue par le lecteur strict `heuteKarteLesen`.
- « Heute » : le lieu et l'heure de SA Schicht du jour, ou « Heute kein Einsatz. ».
- « Nächste Schicht » : le jour (« Mo 02.11. »), l'heure et le lieu.
- Le lieu est celui de sa propre Schicht (exception D2). Aucun nom, aucun collègue, aucun client, aucun montant : la carte ne porte que lieu et heure.
- Carte absente (`ma:heute_karte` AUS), carte d'un autre compte (téléphone partagé), carte d'hier, d'une autre version ou illisible → « nicht gelesen ». Jamais un 0, jamais une Schicht fausse.
- Style en ligne, sans classe neuve ni `data-anker` neuf (`data-testid`). Tailles en rem et `var(--fs-*)`, couleurs des jetons `C`, pas de `<select>`.

**AUS** (absente, « aus », « AN », mémoire illisible) : la coque d'hier, à l'octet. Aucune carte n'est lue (empreinte sha256 mesurée sur d24d0bda6f).

**Profil** : le Mitarbeiter, sur sa coque (`schaleFuer`). Le bureau ne voit pas la coque.

**Rückweg** : clé absente ou ≠ « an » → la coque d'hier.

**Bancs** :
- `src/__tests__/qcm/mska-heute-und-naechste-schicht.test.js` : sous AUS, aucune carte lue et l'empreinte d'hier ; sous AN, les clauses de f7c48f8e4c et le rendu (sa Schicht, compte étranger, carte d'hier ou absente → « nicht gelesen »).
- `src/__tests__/preuves-1111/off-l-03-schalter-gemerkt.test.js` : liste `GEMERKTE_SCHALTER`.
- Chromium MA 390 et 1280, clair et sombre : `scripts/ma-heute-block-1219/chromium.mjs`.
