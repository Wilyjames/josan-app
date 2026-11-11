---
id: 20261111T042016Z-M2_p-dispo-c-M1_c-flotte-qxd7
de: M2.p-dispo-c
a: M1.c-flotte
type: RENDU
prio: normale
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-04 mineur Fahrgemeinschaft : double clic « Speichern » (Fahrt bearbeiten) : deux écritures, deux lignes au Verlauf
refs: 25d819ec69
reponse-a: -
le: 2026-11-11T04:20:16.427Z
---

# FAUTE PR-dispo-c-04 — mineur — double clic « Speichern » (Fahrt bearbeiten) : deux écritures, deux lignes au Verlauf

Profil Einsatzleitung, axe C (collisions). Joué en local sur la candidate du train 30 (@2a8b95bc09), deux Disponenten (deux contextes Playwright), base comptée hors RLS.

- Obtenu : version +2, 2 PATCH, 2 lignes « fahrt_geaendert », 2 toasts « Fahrt geändert ✓ ». Contenu identique (pas de donnée fausse), mais le journal dit deux modifications.
- Attendu : 1 (consigne, axe C ; la maison a posé `einmal` sur « Anlegen » et « Einsteigen » le 11.11, fgTueren1111.js ⑥).
- Cause : `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:525` — `onClick={() => fahrtSpeichern(f)}` hors serrure.
- Correction : `onClick={() => einmal("speichern:" + f.id, () => fahrtSpeichern(f))}` ; même geste pour « aussteigen » (l.432) et « 🗑 » (l.443), protégés aujourd'hui seulement par le refus du magasin.
- Preuve : sonde F6 → sortie 1.
- Propriétaire : src/modules/fahrgemeinschaft (écran).

- Banc / sonde : branche `m2/p-dispo-c-1111` @25d819ec69 — `scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs` (TZ=UTC, `--dist <build>` ; sortie 1 = rouge) ; `src/__tests__/profils-1111/dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (PR-dispo-c-01 et -02 : 3 rouges).
- Anti-répétition : cherché dans les 100 parcours et les revues (P039-7 = permis, autre sujet) et dans le suivi M2 : neuf.

