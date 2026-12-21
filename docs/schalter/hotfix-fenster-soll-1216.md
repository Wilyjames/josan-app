# hotfix:fenster_soll_1216 — le Soll d'une condition sur la même fenêtre, la période du maillon 5 dite (FIX-CHIFFRES, audit 1 : G9, G10 — 16.12.2026)

**Clé** : `read_from["hotfix:fenster_soll_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixFensterSoll1216.js` (`fensterSollAn`, `fensterTage`, `sollImFenster`, `erlaubtText`, `zeitraumText`).
Client seul ; aucune migration, aucune écriture.

**Rückweg** : clé absente ou ≠ "an" → `profilSollAusGesamt` et `ketteImLeitstandRechnen` rendent la forme d'hier, à l'octet
(banc `src/__tests__/fix-chiffres-1216/fenster-soll-1216.test.js`). Retour : retirer la clé de `read_from`.

## Ce que fait la clé

| # | Écran | AVANT | APRÈS | Fichier |
|---|---|---|---|---|
| G9 | Leitstand › profil « blockiert … (erlaubt …) », poids du profil | Soll « je Woche » retranché d'heures comptées sur 29 jours : « blockiert 64 Std. (erlaubt 16 Std.) » pèse 48 | Soll × 29 / 7 : « blockiert 64 Std. (erlaubt 66,3 Std. in 29 Tagen (16 Std. je Woche)) » pèse 0 | `leitstand/kette.js` (`profilSollAusGesamt`), `LeitstandPremium.jsx` |
| G10 | Leitstand › maillon « Nachgewiesen » › « Noch nicht nachgewiesen » | des heures de la fenêtre de la Kette, sans période, sous le curseur du Leitstand | la période est écrite : « Zeitraum: KW 50–51 · 07.12.–15.12.2026 » | `leitstandPremium/ketteImLeitstand.js`, `kettePremium/VertragListe.jsx` |

État prod (lecture seule, 16.12) : `zwilling_soll` vide → G9 latent (aucun Soll de condition réglé).
Paie : rien lu, rien écrit. App.jsx, AssistentFrage.jsx : intouchés. Fichiers existants : lignes complétées, aucune ajoutée.
