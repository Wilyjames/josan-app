# URGENCE 14.10.2026 (soir) — Echtzeit ohne OK, Neuladen nach der Eingabe, Sakra-Zeile, kein durchgestrichener Titel, Funktion 310 weg

Wilfrid, 14.10.2026, 19:11 bis 19:40 (mot pour mot) :

- « les änderung ne sont pas en echtzeit… on ne doit pas prüfen et senden un update… on a pas besoin de bestätigen un changement ça doit se faire tout seul »
- « quand on fait un update quand quelqu'un travaille sur l'app ça le déconnecte »
- « j'ai fait un test le nom du mitarbeiter ne sort pas »
- « quand on efface un mitarbeiter d'un chantier… quand on le replanifie à ce même chantier le nom de baustelle est barré »
- « la fonction SAT doit être effacée et la fonction SAS conservée… c'est la fonction 310, ça doit être complètement supprimé de l'app et la définition de SAS doit être adaptée… la 310 doit complètement disparaître de tout »

## 0. Ce qui a été mesuré (avant de toucher quoi que ce soit)

| Fait | Mesure |
|---|---|
| Bandeau « 2 warten auf dein OK (die Sitzung war abgelaufen…) » | `storage.js` : `HALTEGRUENDE = {sitzung, kollision, verweigert}` — une saisie refusée par un 401 était RETENUE jusqu'au clic « Prüfen & senden » (règle n°404 du 28.08). |
| « ça le déconnecte » pendant une mise à jour | `public/sw.js` l.130-135 : à l'activation, `client.navigate(client.url)` rechargeait CHAQUE fenêtre à l'instant, saisie ou renouvellement de jeton en vol compris. `supabase.js#sitzungBeenden` fermait la session au PREMIER 401 sans tenter de la renouveler (auth-js 2.110.2 rend `session: null` quand le jeton est périmé et que le renouvellement n'a pas encore abouti → requête en `anon` → 401). Le journal d'audit auth de la production est vide (0 ligne) : la chaîne exacte de 19:11 n'est pas relisible, les deux mécanismes le sont. |
| « le nom ne sort pas » (écran MA, 19:15) | `styles.js` l.1085 `.mc-sakra.self{background:gradient;color:#fff}` puis l.19485 `.maapp :is(…,.mc-sakra,…){background:none}` : la ligne « ⭐ Du bist Sakra dieser Schicht (150 SA) » était blanche sur blanc ; seul l'émoji restait visible (la capture montre « ( ⭐ » : le liseré gauche et l'étoile). |
| Titre de chantier barré | `App.jsx` l.20787 : `className={"mcard"+(!e.wirk.zaehlt?" storno":"")…}` et `styles.js` l.1678 `.mcard.storno .mc-t b{text-decoration:line-through}`. Or `woche.js` l.866 pose `wirk = NICHT_BESTAETIGT` (`zaehlt:false`) sur TOUTE Schicht qui attend sa confirmation : une Schicht replanifiée (donc à reconfirmer) était affichée comme annulée. Vérifié sur la semaine de production 12.10-18.10.26, Fr 16 : « ( FSG ) Bruchsal », pers `Wilfrid Romuald` (maId pn1accl), `marken.geplant`, non confirmée. |
| Fonction 310 | `app:stammdaten.funktionen` : `{code:"310", kuerzel:"SAT", name:"Schaltantragsteller"}` (fonction maison, jamais dans le code). Production : 16 Mitarbeiter la portent (KV `app:stammdaten.mitarbeiter[].funktionen` ET `state:verwaltung.maFunktionen` ET table `mitarbeiter.funktionen`), 12 `state:lohnsaetze.loehne[*].zusaetze["310"]`, 1 Dokumenttyp « Prüfungsschein 310 SAT Schaltantragsteller » (0 document), 4 textes d'avis « Funktionen bestätigt » dans `state:notifv2`. Aucune Schicht planifiée en 310 (`plan:week:*` : 0), tables `ma_funktionen`, `schicht_zeilen`, `lohn_funktionszusaetze`, `dokument_typen` : 0. Staging : 17 Mitarbeiter, même structure. |

## A. Le correctif (code)

1. **File d'attente** (`src/lib/storage.js`) : `HALTEGRUENDE = {kollision, verweigert}` ; « sitzung » reste une CAUSE écrite (`BEKANNTE_GRUENDE`) mais ne retient plus : la saisie repart seule au prochain rejeu (10 s, retour du réseau, démarrage) dès qu'une session est là. Sa version lue (`erw`) voyage toujours avec elle : si quelqu'un a écrit entre-temps, le serveur refuse et la saisie devient une collision, qui attend un OK (n°428 intact).
2. **Bandeau** (`OfflineLeiste.jsx`, `kollisionsText.js`, `VerwaltungBereich.jsx`) : plus de « (die Sitzung war abgelaufen, als du sie eingegeben hast) » ; ce qui attend un OK est nommé avec sa cause réelle (`haltGrundSatz`). La phrase du geste raté devient « Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus. » (5/5 traduite). `neuZurueckgehalten` compte aussi la cause « sitzung » : l'écran ne dit jamais « gespeichert » pour ce qui n'est pas parti (S41 intact).
3. **401** (`src/supabase.js#sitzungBeenden`) : avant de fermer la session, `refreshSession()` une fois ; si elle revit, personne n'est déconnecté (`return false`) et la file repart seule. Seul un refus définitif (4xx, « refresh token », « session ») ferme la porte comme avant.
4. **Nouvelle version** (`public/sw.js`, `src/main.jsx`) : le worker ne recharge plus les fenêtres (`client.navigate` retiré) ; il poste `{typ:"neue-version", build}`. La page écoute et se recharge par `nachDerEingabe(saisieLaeuftIrgendwo, reload)` : jamais sous les doigts, une seule fois par annonce. Une fenêtre d'un ancien build se recharge au prochain chunk manquant (n°361, `lib/neuladung.js`) : la transition vers ce build se fait donc d'elle-même.
5. **Écran MA** : `App.jsx` l.20787 `storno` seulement si `!e.wirk.zaehlt && !e.unbestaetigt` (même ligne, aucune citation LAUF 4 déplacée) ; `styles.js` l.19487 `.maapp .mc-sakra.self{color:var(--tinte)}` (même ligne).
6. **SAS = Schaltantragsteller** (`funktionen.js` : nom de 300 et de la combinaison 302 ; `planungsAssistent.js` : « SCHALTANTRAGSTELLER » lu ; `kunden.js` : « O » devient la lettre SÛRE de 300 sur FWD/FSG, l'interdit `VERBOT_300_FWD` tombe car il reposait sur « SAS ≠ Schaltantragsteller »). `psa.js` (PSA et consignes de sécurité de 300) n'a pas été touché : à régler par Wilfrid si la liste d'équipement d'un Schaltantragsteller diffère.

## B. Les bancs

- Nouveau témoin : `src/__tests__/urgence-1410-echtzeit-ohne-ok-und-310-weg.test.js` (file jouée avec session morte puis revenue, collision toujours retenue, source du bandeau, de `sitzungBeenden`, du worker et de `main.jsx`, règle `storno`, couleur Sakra, catalogue 300/310, lettre « O »).
- 13 bancs recalés sur la règle du 14.10 (n°404, S41 ×3, n°339 ⑭, S10, band-nennt-was-wartet, update1-302, s10-antwort, u5 ×2, r24-a3 A5⑧, s88) : chacun porte la citation de Wilfrid en tête du cas modifié.
- Rejoués : 20 fichiers / 412 cas verts, puis 9 fichiers / 117 cas verts (après `neuZurueckgehalten`). Lint : 0 erreur sur les 18 fichiers touchés.

## C. Les données (fonction 310)

Script : `scripts/einmalig/2026-10-14-funktion-310-entfernen.mjs <racine> <monde> [--anwenden]` (lecture seule sans `--anwenden` ; CAS sur la version KV ; égalité sur l'ancien tableau en table ; l'état d'avant de chaque magasin est écrit dans le scratchpad `f310-vorher-<monde>-*.json`).

Ce qu'il fait : retire 310 de `app:stammdaten.funktionen` ; remplace « 310 SAT » par « 300 SAS » (sans doublon, même place) dans `app:stammdaten.mitarbeiter[].funktionen`, `state:verwaltung.maFunktionen` et la table `mitarbeiter.funktionen` ; renomme « Sakra Selbstsicherung » → « Schaltantragsteller » (Prüfungsschein 300, combinaison 302) ; RETIRE le Dokumenttyp 310 (0 document, pas de Papierkorb : « complètement de tout ») ; retire la clé `zusaetze["310"]` des Lohnsätze ; retire « 310 SAT » des textes d'avis « Funktionen bestätigt ». Il ne touche ni aux `backup:*` ni au Verlauf (ce sont des archives).

**Staging, appliqué le 14.10 à 17:49 UTC** (`docs/AUTOPILOT/f310-bericht-staging-angewendet.json`) : stammdaten v2056→2057 (17 MA, 1 combinaison), verwaltung v585→586 (17 MA, 1 type retiré, 1 renommé), table mitarbeiter 17/17 lignes, relecture : `tabelle_310 = 0`, `kv_310 = 0`.

**Production : à lancer par Wilfrid** (le classifieur refuse mes écritures en production), voir la commande dans la réponse.

## D. Ce qui n'est pas prouvé ici

- La chaîne exacte de la déconnexion de 19:11 (journal d'audit auth vide). Les deux mécanismes capables de la produire sont fermés ; la prochaine mise à jour pendant un travail en cours est la mesure réelle.
- L'écran du Mitarbeiter sous une vraie session (je ne me connecte pas) : la règle `storno` et la couleur de la ligne Sakra sont tenues par la source et le banc.

## E. Suite complète et build (14.10, 19:54 → 20:43)

- Suite complète (un ouvrier, 2 911 s) : 2 278 fichiers, 31 898 cas verts, 16 rouges. Quatre sont les rouges connus du poseur (imports-pass, leser-anker ①③⑤, instruments K4/K7 du matin). Les douze autres venaient de ce lot et ont été corrigés : banc LN  (le code sans lettre du FWD devient 275 MO LF), recette  (nom de 300), fiches de jour K6 et Gate Sweep (la suite a rafraîchi  :  avait glissé de 24 lignes au lot de l'après-midi, le registre ne l'avait pas suivi ;  a recalé 418 citations,  a régénéré les fiches). Rejoués après correction :  +  + témoin = 95 fichiers, 1 081 verts, les 4 rouges connus.
- Build : vite build rend index-ga88qGUR.js (8,6 s), aucune erreur.
