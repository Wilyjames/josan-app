# H2-ter — plan chiffré des défauts gate-sweep ouverts (§13.8 · 1, 2, 3, 4, 6, 8) — 06.11.2026

Branche `coord/h2-ter`, partie de `4aeeb0f2c` (tête H2-bis T7, intacte). **Aucune correction posée** : seulement
ce plan et les bancs ROUGES. Lignes = `src/lib/storage.js` à `4aeeb0f2c` (22520 lignes pour App.jsx).

## Principe commun (une seule mécanique, des sorties qui existent déjà)

Les retraits de H2 (`50210212c`, `79072620a`, `d196f7cac`, puis `2c107f52c` pour teil_umfang) avaient tous la même
cause : ils garaient une écriture **sans sortie atteignable**. Proposition : **ne créer aucun nouveau motif de
file**. Chaque cas est garé comme une entrée `kollision` munie de `geparkt.ursache` neuve
(`konto_rueckkehr`, `konto_unbekannt`, `teil_umfang`). Ainsi `wartetAufBestaetigung` vaut vrai, l'entrée reste
visible et elle hérite des deux sorties existantes :
`ausstandBestaetigen` (« Prüfen & senden », qui envoie sous le compte connecté, lequel l'assume) et
`ausstandVerwerfen` (Papierkorb, restaurable). Le point 8 ajoute la seule pièce manquante : « Prüfen & senden »
**en ligne**, dans le tiroir du bureau.

## Point par point

| # | Défaut (ligne) | Scénario concret de perte ou de mauvaise attribution | Correction proposée | Geste d'écran | App.jsx | Risque |
|---|---|---|---|---|---|---|
| 1 | `kontoAngleichen`, l. 1024 `const meins=fremd[id]` | A saisit hors ligne lundi. B se connecte sur l'appareil, et l'entrée de A part dans `ausstand:fremd`. Entre-temps, un collègue écrit la clé. A revient vendredi : l'entrée retourne SEULE dans la file active et le rejeu l'envoie. Sans `erw` (dépôt `vorab`, entrée ancienne), la valeur du collègue est écrasée sans regard. **Banc ① : 1 écriture, attendu 0.** | Au retour, chaque entrée revient garée `kollision` + `geparkt:{ursache:"konto_rueckkehr",am}` ; journal `fremd_zurueck`. | Aucun neuf : celui du point 8 (en ligne), « Prüfen & senden » (hors ligne). | 0 (via 8) | Moyen. Le contrat 1024 est épinglé par R24 a2 A10⑧ et par ~13 bancs « compte » (liste en bas), qui sont à mesurer et à réécrire seulement s'ils épinglent le retour automatique. |
| 2 | `ausstandMerken`, l. 1113/1114 (`if(konto)o[key].konto=konto`) | Session morte, personne de connu (`kontoId()` null). Une saisie hors ligne est déposée **sans signature**. B se connecte ensuite et le rejeu l'envoie **sous B** (mauvaise attribution, et droits de B). **Banc ② : 1 écriture de B, attendu 0.** | Au dépôt sans compte : `konto:null` explicite, `geparkt:{ursache:"konto_unbekannt"}`, `grund:"kollision"`. Elle n'est **pas** rangée dans `fremd["?"]` (point 6). | Comme 1. | 0 (via 8) | Faible. Une saisie sans compte arrive rarement, mais la session morte de K1-OFFLINE (G35/G36) est à rejouer. |
| 3 | `kontoAngleichen`, l. 1021/1022 (`if(!kt\|\|kt===id)continue`) | Entrée non signée dans la file : elle vient de 2, ou d'avant le 03.09. B se connecte et l'entrée part **sous B**. **Banc ③ : 1 écriture, attendu 0.** | Dans `kontoAngleichen`, une entrée sans `konto` qui n'est pas encore garée est garée comme en 2 (`konto_unbekannt`). On n'écrit pas dans `fremd`. | Comme 1. | 0 (via 8) | Faible. Les entrées antérieures au 03.09 ont plus de deux mois ; si une existe encore, elle demandera un geste au lieu de partir. |
| 4 | `supabase.js:353` (`set()` saute `eigenSchreiben` dès que `eigenGelesen` est vide) | Compte à lecture restreinte : il lit sa PART de `state:anwesen` et la saisie tombe en file. L'admin accorde la lecture complète, puis la page se recharge. Le rejeu fait un CAS ordinaire avec la vraie version, et la part devient la valeur ENTIÈRE : **les lignes des autres disparaissent** (banc : version 7 → 8, `[m1,o1,o2]` → `[m1,m1b]`). `sGet` sert aussi la part comme valeur entière. | Reprendre `c34265b29` + `17b26727c` (portée `teil` notée au dépôt ; part inconnue = part) **mais** garer en `kollision` + `ursache:"teil_umfang"` (pas de motif à part). `ausstandWert` ne sert pas une entrée garée (déjà le cas pour `HALTEGRUENDE`). | Comme 1. « Prüfen & senden » relâche l'entrée ; au rejeu suivant, elle part par `eigen_schreiben` si la clé est relue en part, sinon par la fusion à trois voies, jamais par un CAS sur la valeur entière. **À trancher, voir Q.** | 0 (via 8) | Moyen. Il touche `ausstandWert` et le rejeu ; 15 bancs citent `teilVorlesen`/`alsTeilGelesen`. Le témoin (toujours lue en part → `eigen_schreiben`) est vert et doit le rester. |
| 6 | Quarantaine « ? » sans sortie (`geparkteZurueckholen` refuse `KONTO_UNBEKANNT`) | Si 2/3 rangeaient l'entrée dans `fremd["?"]`, elle y resterait à jamais, comptée « auf einem anderen Konto geparkt » et sans aucun geste. **Bancs ⑥ : aucune sortie aujourd'hui (`ausstandBestaetigen` → false, `ausstandVerwerfen` → ok:false).** | Pas de dépôt « ? » : elle reste dans la file active, garée avec les deux sorties existantes. | Comme 1. | 0 | Nul. C'est une contrainte sur 2/3, pas du code en plus. |
| 8a | « Prüfen & senden » atteignable hors ligne seulement | En ligne, OfflineLeiste ne s'affiche jamais. Le tiroir n'offre que « ✕ Verwerfen » : une entrée retenue n'a qu'une sortie en ligne, la jeter (Papierkorb). Avec 1-4, cela deviendrait la règle. **Banc 8 : 2 rouges.** | Bouton `fuss-pruefen` dans la branche « autres motifs » de l'alternative `z.zuGross` : `ausstandBestaetigen(x.key)`, puis `ausstandSenden()`, puis rafraîchissement. Jamais pour `spur_zu_gross` (tour 5). Libellé `tt("Prüfen & senden")`, existant. | **Oui, le seul neuf.** | **1 ligne, l. 3947** (remplacement pur ; le fichier reste à 22520 ; épingle bau7 « ✕ Verwerfen à moins de 220 signes de fuss-verwerfen » tenue). | Faible. Envoi en ligne sous le compte connecté : c'est le même geste qu'hors ligne. |
| 8b | `zurEntscheidungParken` (l. 2985) pose `kollision` sur un `verweigert` | Une entrée refusée (RLS) puis prise dans une fusion est regarée `kollision` : elle perd son motif de refus et son empreinte de droits `rf`, et « Prüfen & senden » la renvoie sous des droits qu'elle n'avait pas (contournement de 888). | Garder `grund` s'il est déjà dans `HALTEGRUENDE` ; ne poser que `geparkt`. | Non | 0 | Faible. Le banc rouge est à écrire si le point est accordé (le chemin demande un refus puis une fusion). |
| 8c | `korbAnhaengen` (l. 1224) sans plafond | Le Papierkorb grossit sans borne jusqu'au quota de `localStorage`. Ensuite, tout dépôt de file échoue (`nurImSpeicher`) : **perte au rechargement**. | **À trancher (voir Q)** : plafonner, c'est purger, donc perdre. Proposition : pas de purge ; un compteur d'octets dans la Diagnose « Warteschlange & Papierkorb », plus un avertissement au-delà de 1 Mio. | Non (Diagnose existante) | 0 | Faible. |
| 8d | `h2GleicheIndizes` (l. 2974) | Il compare seulement des **jeux** de chemins : deux valeurs aux mêmes index mais dans un autre ordre passent pour « mêmes index », d'où une fusion positionnelle à tort. | Comparer les listes ordonnées. | Non | 0 | Faible. Banc à écrire avec le correctif. |
| 8e | Bancs qui ne prouvent rien (vorab de `schreibungVormerken`, garde 2986, `\|\|stand.am`) | Aucun scénario de perte : des mutants y survivent. | Durcir chaque banc pour qu'il tue son mutant (mutant donné dans le RENDU). Supprimer `\|\|stand.am`, qui est mort. | Non | 0 | Nul |

Hors périmètre : 5 (`state:dispomsgs`, dispoteam-modern), 7 (`portee()`, outil d'un autre lot), 9 (report vers A
après le verdict T7), 10.

## Bancs ROUGES posés (sur `4aeeb0f2c`, aucune correction)

| Banc | Rouges / total | Raison du rouge |
|---|---|---|
| `src/__tests__/h2ter/h2ter-file-comptes.test.js` | 6 / 6 | ① 1 envoi au retour de A ; ① témoin : pas de geste ; ② envoi sous B ; ③ envoi sous B ; ⑥ `ausstandBestaetigen` refuse ; ⑥ `ausstandVerwerfen` refuse |
| `src/__tests__/h2ter/h2ter-teil-353.test.js` | 2 / 3 | version 7 → 8 (lignes des autres perdues) ; `sGet` sert la part. Le témoin `eigen_schreiben` est vert. |
| `src/__tests__/h2ter/h2ter-8-pruefen-online.test.js` | 2 / 3 | pas de « Prüfen & senden » dans `fuss-halt`. Le repère est vert. |

Commande : `TZ=Europe/Berlin npx vitest run src/__tests__/h2ter` → EXIT 1, 10 rouges / 12.

## Ordre et coût estimés (après accord)

1. Point 8a (jeton App.jsx 3947) puis 6, 2 et 3 dans un commit `kontoAngleichen` + `ausstandMerken`, puis 1.
2. Point 4 (portée `teil` + parcage `teil_umfang` en `kollision`).
3. 8b, 8d, 8e. 8c selon la décision.
Pour chaque point : banc vert, mutants tués, portes 0/0, ERZEUGEN 40/40, build 0, App.jsx 22520. Environ trois
tours de relecture prévus.

Bancs « compte » à mesurer avant et après (ils peuvent épingler le retour automatique) : r24-a2 (A10⑧),
s86-warteschlange-konto, k4/meldung-aenderung-wartet-weg, vt10f-g8-offline-account-isolation, sim5-x12, sim5-x14 (×3),
bau7, bau-app-ronde6, h2bis-1, h2bis-6, ein-cache-loescht-kopien, agenten-reparatur-r24-warteschlange-konto.

## Q (une seule, avec recommandation)

Phrases des nouveaux motifs dans `haltZeile` (kollisionsText.js), par `tt()` sans registre. Je n'en trouve pas à
réutiliser. Recommandation : « Gespeichert, als ein anderes Konto angemeldet war — bitte prüfen » (1),
« Ohne angemeldetes Konto gespeichert — bitte prüfen » (2/3), « Nur ein Teil war sichtbar — bitte prüfen » (4).
Pour 8c : pas de purge, un compteur et un avertissement (recommandé).
