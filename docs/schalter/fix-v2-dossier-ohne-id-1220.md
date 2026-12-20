# fix:v2_dossier_ohne_id_1220 — V2 · Dossier, Lage, Wochenplan : kein technischer Schlüssel im Grund « zweimal eingeteilt » (compte 3, ordre C3 08:44Z, 20.12.2026)

**Clé** : `read_from["fix:v2_dossier_ohne_id_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/anschluss/dossierOhneId1220.js` (`dossierOhneIdAn()`).

**Profil** : jedes Profil, das die V2-Verdikte mit Gründen sieht (Dossier, Lage « Warum? », Wochenplan), also wie `concept:v2_echte_daten_1217`. Die Clé ändert nicht, wer was sieht.

**Retour** : la clé absente (ou « aus », ou toute autre valeur) rend le texte du moteur, tel quel (même chaîne, rendu identique à l'octet).

## Pourquoi

K-ROUGES-T6 a relevé, dans le Dossier, un identifiant technique écrit en clair : le grund `DOPPELT_EINGEPLANT` du moteur
personnel (`personal/motor.js`) met les engagementIds bruts entre parenthèses, par exemple
« … zweimal eingeteilt (KW51-2026|0|0 und KW51-2026|1|0). Nur eine Einteilung kann gelten. ». Le grund `RESSOURCE_GETEILT`
passe par le même canal et a le même défaut : « … in der gemeinsamen Lösung bei KW51-2026|1|0 eingeteilt … ».
On applique la règle I de `concept:v2_ohne_id_null_1219` : aucun identifiant technique visible ; là où l'id servait de nom,
on écrit la Baustelle et la Schicht.

## Ce que fait la clé AN

- `anschluss/echt.js` `anzeigeEcht` : le texte de chaque grund passe par `grundOhneId`. Les autres codes de grund ne changent pas.
  - `DOPPELT_EINGEPLANT` donne « MA-01 ist im Plan zur selben Zeit zweimal eingeteilt (Baustelle Nord · Mo 14.12., 22–6 Uhr
    und Baustelle Süd · Mo 14.12., 22–6 Uhr). Nur eine Einteilung kann gelten. »
  - `RESSOURCE_GETEILT` donne « … bei Baustelle Ost · Mi 16.12., 6–14 Uhr eingeteilt … ».
- La Schicht est lue dans les bedarfe de la saisie (Baustelle, puis l'horaire écrit par `segmentText`).
- Si un id n'a pas de Schicht lue, l'écran dit « eine andere Schicht ». L'id n'apparaît jamais.
- Aucun nom n'est ajouté : le début de la phrase (la personne, telle que le moteur l'affiche déjà) reste mot pour mot.
- Le moteur n'est pas touché. Les ids restent dans les attributs `data-*`, qui ne s'affichent pas.

## Hors de cette clé (signalé, non corrigé)

`personal/fragen.js` (« Gelöst: <id> … », « Weiterhin offen: <id> … ») et `personal/antwortWirkung.js` (« <id> wird … »)
écrivent aussi des engagementIds dans des textes. Ces textes ne passent pas par `anzeigeEcht` ; un autre lot devra les traiter.

## Bancs

`src/__tests__/dossier-ohne-id-1220/dossier-ohne-id-1220.test.jsx`, sur la scène VRAIES DONNÉES de c2-vsk-1219, monde du lot A :

- ① AUS = octet. La référence est le rendu clé absente, dans le même processus. On compare « aus », « ein », « AN », « » et « true »,
  puis une clé CASSÉE (sa lecture lève). Contre-épreuve : avec la clé AN, le rendu diffère de la référence.
- ② AN : sur Dossier, Lage et Wochenplan, aucun id technique, ni dans le texte ni dans title, aria-label, alt ou placeholder.
  La phrase lisible est exacte, et aucun nom n'est ajouté.
- ③ Fonctions pures : id inconnu, Baustelle vide, autre code, autre forme de texte.

**Empfehlung: an** (avec `concept:v2_ohne_id_null_1219`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).
