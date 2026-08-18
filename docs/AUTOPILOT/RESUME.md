PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE** (`TEST-ULTIME-COMPLET.md`
  l. 864) — MAIS le mode de travail au prochain boot reste **RETEST** : deux
  lignes restent `OPEN` (le **P1 neuf** puis le P3 ci-dessous), et le BOOT les
  traite d'abord, par priorité.
STATUS=✅ **TICK_CLOSED — RETEST P2 (n°243) CLOS (PASS-JOUÉ).** Aucun code
  touché : lectures à l'écran + registres. Serveur Playwright relancé à neuf
  (`about:blank`), mais **session retrouvée sur disque** (écran `Profil wählen`,
  aucun AUTH_BOOTSTRAP) et **chunk servi identique** (`index-uFjM8ZXK.js`) :
  rien n'a été re-joué « à cause du redémarrage ».
LAST_CLOSED=**RETEST P2 — les quatre branches restantes de `MaAntraege`.**
  Sur `T4-MA-STORNO`, `KW 34`. ① `ln` : `6 offene` + 7 cartes (1 refusée avec
  motif, 5 demandées, 1 déposée), compteur cohérent avec sa phrase ; **3 des
  cartes `ANGEFORDERT` sont les 3 Schichten `⛔ NICHT BESTÄTIGT` du n°243** —
  deux listes séparées, même homme, mêmes jours. ② `tausch` : **68/69**
  collègues (le sien absent), `Antrag senden` `disabled` + `Grund oder Schicht
  angeben`. ③ `vorschuss` : écran distinct (0 select — la séparation P5 tient),
  garde en différentiel A→B→A' (`disabled` → `250` → ouvert → revidé →
  `disabled`), **rien envoyé**. ④ `checkin` : 2 entrées, retour à la grille.
  Les quatre montent, rendent et reviennent.
NEXT_DEFECT=n244 (nextN = 244 — aucun défaut nommé ce tick ; le constat neuf
  ci-dessous est en file, pas encore corrigé)
LAST_COMMIT=(voir git log — commit de ce tick, poussé sur origin/v2-socle)
LAST_BUILD=**index-uFjM8ZXK.js**, Version ID `8c6b5739-daa7-4868-9ffc-135a3015f397`
AUTH_STATE=**AUTHENTIFIÉ**, profil GESCHÄFTSFÜHRUNG. ⚠ Le groupe latéral
  **MITARBEITER-ANSICHT se replie** à chaque re-rendu : cliquer
  `button.side-grp-h:has-text("MITARBEITER-ANSICHT")` AVANT l'homme. ⚠ Sortir
  de la vue MA = `browser_navigate` sur la racine (le profil GF y survit).
  ⚠ `browser_take_screenshot` accepte un chemin ABSOLU — les 3 captures
  `p2-n243-*` sont allées directement dans `docs/AUTOPILOT/local/captures/`.
  ⚠ « Belege & Konten » existe en DEUX exemplaires (`.linkbtn` et `[role=tab]`) :
  viser `[role="tab"]`.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc seul).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**DEUX** (le P2 est CLOSED ce tick ; une ligne NEUVE est née).
  · **P1 — la Schicht ANNULÉE reste offerte au Check-in et au Schicht-Tausch.**
    Mesuré ce tick, même homme/semaine/jour : Check-in offre `📍 Ich bin vor
    Ort` sur le **Mi 19.08.26** et Tausch l'offre au menu, pendant que le Plan
    dit `STORNIERT` et refuse (`🚫 Nicht bestätigbar: Mittwoch`) et que
    Kraftstoff l'exclut (§508/509). Contre-épreuve : le Do 20.08 `✓ bestätigt`
    est offert partout. **Pas une régression** (`MaSonstigeAntraege.jsx` n'a pas
    été touché par le n°243). **P1 parce qu'un Check-in écrit une présence**, et
    la présence est « die Grundlage der LN-Prüfung » (n°95) → LN → argent.
    Lire le Wortlaut AVANT de nommer la règle ; balayer TOUS les actes que le MA
    peut poser sur une Schicht, pas ces deux-là seulement.
  · **P3 — la garde du Bloc 17 ne vit qu'à l'écran** : `kraftstoffRepository.
    einreichen` ne relit pas la confirmation. À trancher explicitement (règle de
    magasin ou d'écran), pas à mesurer.
STALE_PASSES=**aucun.** Sol re-mesuré ce tick, identique au repère :
  `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`,
  `daniel-hebinger −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`,
  `T4-MA-STORNO 0,00 €`, **0 erreur console**. Aucune donnée métier touchée.
FLAKY_BLOCKERS=aucun. Aucune suite lancée ce tick — aucun code touché.
NEXT_ACTION=traiter le **P1 neuf** (Schicht annulée offerte au Check-in et au
  Tausch : Wortlaut, famille, balayage, banc deux étages, i18n, re-jeu écran) ;
  puis le **P3** (une décision à écrire) ; **ensuite seulement** TEST 57.
