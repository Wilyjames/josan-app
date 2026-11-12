# BUGS-947 · TRAIN 3 — LE REGISTRE DES DETTES NOMMÉES

Ouvert le 16.10.2026 au soir, tête `1519e9b0e`. Une dette entre ici avec son
rang, son motif et son périmètre ; elle n'en sort que jouée ou rayée avec
cause. Les éléments viennent des rapports des lots (L01–L16), des verdicts de
la coordinatrice cloud et des mesures de la fenêtre du bureau.

## 1 · Zeiterfassung : le repli du jour masque une garde — JOUÉE le 16.10 au soir

**Sortie du registre le soir même, sur ordre de le propriétaire (« corrige ») :** le
repli est supprimé (`heuteIso = clean(heute)`), les cinq montages passent le
jour, et le témoin `z5-le-jour-vient-de-l-hote` tient les trois termes — la
source sans repli, chaque montage de production avec `heute=`, et le chemin
de production qui fait rougir la garde. Détail d’origine conservé ci-dessous.

**Rang (corrigé par la coordinatrice, 16.10) : affichage dans quatre vues,
PLUS une garde inatteignable dans la cinquième.** Pas urgent — aucune
écriture fausse, aucun refus de garde faux — mais le rang étroit
(« affichage ») était une faute de rang.

- `Zeiterfassung.jsx:164` ne change pas : le `useMemo` est le bon gardien de
  la valeur qu'il reçoit (un jour qui bascule sous le doigt est pire).
- Le défaut est l'ASYMÉTRIE : un seul des cinq montages passe `heute`
  (`App.jsx:20871`, vue sakra) ; les quatre autres (`App.jsx:5793`, `:5885`,
  `:16959`, `LnManagementView.jsx:1318`) laissent le repli
  `isoDay(new Date())` répondre.
- **Motif du remède (formulation L09, retenue par la coordinatrice) :
  « supprimer le repli, et la garde `SAKRA_OHNE_TAG` redevient atteignable ».**
  `sichtHindernis` ne teste la présence du jour que pour `nurHeute` (sakra),
  et `heuteIso` n'est jamais vide — la garde est morte à ses DEUX sites
  (`Zeiterfassung.jsx:266` et `zeiterfassung.js:194` via `zeilenAus`), par la
  même cause. Seul un banc (`z2-schirm`) atteint `SAKRA_OHNE_TAG`, en
  appelant la règle en direct : un banc peut couvrir une branche que la
  production ne peut pas emprunter.
- Geste : passer `heute` par prop dans les quatre montages, supprimer le
  repli de la ligne 164, et donner à la garde un chemin de production qui la
  fait rougir (le cadre : une garde qui ne PEUT PAS rougir n'est pas une
  garde).
- Périmètre : fenêtre du bureau (App.jsx ×3) et L01 ; LnManagementView ×1.

## 2 · Les citations d'adresse restées ambiguës après la passe du 16.10 — JOUÉE le 17.10

**Sortie du registre le 17.10 (train 3, ordre de le propriétaire « le 3 ») :** les onze
tranchées en lisant leur contexte. Les 4 `veraltet` d'`auditMappe.js:130` et
les 5 comportements de `befunde.js` (:122, :201, :240, :269, :298) étaient
JUSTES — la phrase vit aussi ailleurs, mais la ligne citée la porte. Deux
recalées sur leur vraie ligne : `bestaetigung/repository.js` 518→543 (×2, la
clause `if (!r.geaendert.length)`), `lohn/buero.js` 279→327 (×3, la clause
`if (weg.geloescht) return false`). Et un mensonge de CONTENU trouvé en
tranchant : l'essai de `bueroRepository.eintragen` décrivait la porte d'avant
le 14.10 (« aucune clé d'unicité, la répétition s'empile ») alors que D-IDEM
lui a donné ses deux gardes (clef d'envoi l.262, contenu identique dans la
minute l.310) — les deux essais réécrits à la vérité du jour. Détail d'origine :

La passe générale a recalé ~70 citations de `kontrollen.mjs` ; le RESTE
nommé par l'outil (`citations-recaler.py`, phrase ambiguë même à 40
caractères) : `auditMappe.js` 'veraltet' ×4 · `befunde.js` 'Monat' ×6 ·
`bestaetigung` 518 'ohne_grund' · `buero.js` 238 'Büro-Monat'. Chacune se
tranche en lisant son contexte, pas par l'outil.

## 3 · Les douze mensonges d'adresse en prose — JOUÉE le 17.10

**Sortie du registre le 17.10 (train 3) :** les douze sont les 6 occurrences
d'`App.jsx:5653` et les 6 d'`App.jsx:4552` (ROUTAGE-DEPUIS-L11 §17), jamais
justes (faux de 55 puis 61). Remède écrit appliqué, jamais un recalage :
les deux instruments DÉRIVENT (`p5-juger-les-mesures.mjs` calcule la ligne du
texte `const bilanzSichtbar=aufLage` au moment d'imprimer son conseil, et dit
la disparition du texte s'il ne le trouve plus ; `p5-ancres-vivantes.mjs:89`
désigne par l'ancre), et les six proses de campagne (P5-A-OUVRIR.json ×4,
PORTE-3-PREPARATION-M3, M3-PORTE-3, K12, BRIEF-PORTE-3-CLOUD) désignent par
ce que la chose EST — le texte unique, aucun numéro stocké. Les rapports
BUGS-947 qui CITENT le mensonge comme mesure ne sont pas touchés. Détail :

Douze commentaires/proses citaient des lignes qui ont bougé (inventaire L11) —
un correctif périme des PHRASES, pas seulement des numéros.

## 4 · Les fenêtres figées — JOUÉE le 17.10

**Sortie du registre le 17.10 (train 3).** Ni la liste des « 22 » de L11 ni
celle « en octets » de L13 n'ont jamais été écrites (L11 l'avoue : elles ne
vivaient que dans ses messages) — la dette s'est donc rejouée AU CRITÈRE,
jamais au chiffre : toute fenêtre numérique figée posée sur un TEXTE SOURCE
dans les bancs des périmètres L11 (koordination, todo, chat, notifications,
anschlaege) et L13 (statistik, unterkunft) — `slice(i, i+N)` et distances
d'index `toBeLessThan(N)`. Relevé : 11 fenêtres dans 7 bancs, toutes
DÉRIVÉES de leur contenu : le corps d'un rappel jusqu'à `}, [`, le corps
d'une méthode de façade jusqu'à la tête `async ` suivante (helper
`methodeKoerper`), une section JSX jusqu'à `</section>`, un reset avant le
premier `await` (n479 ×2, r17-quer ×2, r17-aufraeumen ×3, push-kette-tieflink
×2, alarm-oeffnen ×1, n413 ×1). Hors critère, nommés : k1677 ⑧ (proximité
dans le HTML RENDU, pas une fenêtre source — insensible au code intercalé),
les durées en ms (r13, r19), les comptes et montants (r20, bords-argent,
e1-wirtschaft). Les fenêtres figées HORS de ces deux périmètres (lohn, ln,
verwaltung, material, notation, phasec, projekte, …) restent de la dette
nommée au balayage du 17.10 : même remède quand leur lot s'ouvre.

**17.10, suite et FIN : les fenêtres hors périmètres sont jouées aussi.**
Sur l'ordre de le propriétaire (« 3 », puis « continue »), le même critère a couvert
TOUT le dépôt : bugs947 l01 (35) et l02-l15 (39), lauf4 (14), la racine des
bancs (21+34), lib (23) et les modules hors L11/L13 (66) — 232 fenêtres
dérivées en tout, l'outil commun `src/__tests__/_fenster.js` portant la loi
(bisMarke, bisDeps, bisNaechsteMethode, bisNaechsteFunktion, bisElementende,
koerperAb). Une douzaine de bornes ont rougi à la première mesure et ont été
relues (le banc disait juste à chaque fois) ; les fenêtres sur HTML RENDU
(k1677 ⑧, S99, 06-09, 266 rendu, les seg2 de s11) restent hors critère,
nommées : une proximité d'interface n'est pas fragile au code intercalé.

Détail d'origine :
- Les 22 fenêtres à largeur fixe de l'inventaire L11 (deux de
  `p1.schirme-premium` déjà dérivées le 16.10 : la borne suit `</table>`).
- La liste des fenêtres en octets de L13. Loi : une borne se dérive du
  contenu (début du composant → prochain `export function`), jamais d'un
  chiffre.

## 5 · Rappels hors train 3 (pour mémoire, rangés ailleurs)

- Train 2 : les deux portes qui écrivent sans droit
  (`materialRepository.uebersicht`, `chatRepository.abteilungPosteingang`) —
  « une porte qui écrit demande un droit ».
- `"J-" + n` construit hors `tt()` dans `VerwaltungBereich.jsx` (hors banc).
- Dix noms du KW42 sans fiche sûre : décision de le propriétaire, pas une dette de
  code.
