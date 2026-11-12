# RAPPORT m2/p-dispo-c-1111 — M2.p-dispo-c (n°45 enrichi, Einsatzleitung / Dispo, axe C = collisions)

Chef : M2.chef-profils-a. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).

## Fait
- Lu : PROTOCOLE §3 §5 §6 §7, AGENTS §3 §4, CONSIGNE-PROFILS-A-1111 ; boîte du bus : vide au départ.
- Build de prod local (exit 0), monde de banc, pilote commun `scripts/profils-1111/dispo-c-lib.mjs`
  (plusieurs contextes, relais temps réel, portes sur les requêtes) : connexion Einsatzleitung jouée, 0 requête étrangère.
- Cinq groupes d'écrans en cours de jeu (plan, zeit, antrag, objekt, komm) — détail : `docs/PROFILS-1111/dispo-c.md`.

## Fautes (trouvées / routées / corrigées / prouvées / restantes)
Trouvées 14 · routées 14 · corrigées 0 · prouvées 0 · restantes 14 (aucun train neuf depuis la candidate).
Déjà connue PROUVÉE VERTE ici : **P091-1** (planMerge perdait zeile/spur/soll) — sonde à deux Disponenten `dispo-c-plan-soll-spur-zwei.mjs` → 0.

| n° | gravité | écran | faute (une ligne) | cause | destinataire | id du message | état |
|---|---|---|---|---|---|---|---|
| PR-dispo-c-01 | MAJEUR | Fahrgemeinschaften › Neue Fahrt | même véhicule dans deux Fahrten, même jour, même heure, deux « ✓ » | fahrgemeinschaft/repository.js:130 | M1.c-flotte | 20261111T041949Z-M2_p-dispo-c-M1_c-flotte-0t17 | routée |
| PR-dispo-c-02 | MAJEUR | Fahrgemeinschaften › Neue Fahrt | même conducteur dans deux Fahrten au même moment | repository.js:130 (+209-210) | M1.c-flotte | 20261111T042011Z-M2_p-dispo-c-M1_c-flotte-ke5w | routée |
| PR-dispo-c-03 | MAJEUR | Fahrgemeinschaften › Fahrt bearbeiten | formulaire ouvert écrase en silence l'heure changée par l'autre | FahrgemeinschaftBereich.jsx:194-210 ; repository.js:160 | M1.c-flotte | 20261111T042014Z-M2_p-dispo-c-M1_c-flotte-4ktt | routée |
| PR-dispo-c-04 | mineur | Fahrgemeinschaften › Fahrt bearbeiten | double clic « Speichern » : 2 écritures | FahrgemeinschaftBereich.jsx:525 | M1.c-flotte | 20261111T042016Z-M2_p-dispo-c-M1_c-flotte-qxd7 | routée |
| PR-dispo-c-05 | MAJEUR | Wochenplan, même Kasten, champs différents | refus `kasten_geaendert` : saisie du second jetée, le toast promet « zusammengeführt » (4 tours sur 6) | src/data/repositories/planung.js:968 (+ :491) | A.l-f19 | 20261111T090838Z-M2_p-dispo-c-A_l-f19-irbv | routée |
| PR-dispo-c-06 | mineur | Bestätigungen (Dispo ✕ stellvertretend ∥ MA Bestätigen) | le rejeu du MA efface le refus de la Dispo ; board « Ersatz nötig » faux | bestaetigung/repository.js:181, 200, 207 | M1.c-antraege (réponse à PR-gf-c-14) | 20261111T090850Z-M2_p-dispo-c-M1_c-antraege-hoak | routée |
| PR-dispo-c-07 | MAJEUR | Team › fil Mitarbeiter (MaFaden) | deux Disponenten / Dispo + MA : le message du perdant est jeté, saisie déjà vidée | dispoteam/komm/MaFaden.jsx:35, 38 (+ :29) ; App.jsx:1965 (= racine de PR-gf-c-11) | M1.t-dispoteam | 20261111T090852Z-M2_p-dispo-c-M1_t-dispoteam-g8gh | routée |
| PR-dispo-c-08 | BLOQUANT | Fahrgemeinschaften, Unterkunft (tout magasin « lire → await → écrire ») | une relecture d'écran pendant un geste fait passer une écriture PÉRIMÉE : ligne du collègue effacée, deux « ✓ » (4/4) | src/lib/storage.js:829 (+ :470) | A.l-storage | 20261111T090855Z-M2_p-dispo-c-A_l-storage-i03v | routée |
| PR-dispo-c-09 | MAJEUR | Unterkunft › Einquartieren | plus d'hommes que de Plätze ; même homme deux fois dans la même maison | unterkunft/repository.js:352-356 | M1.r28 | 20261111T090857Z-M2_p-dispo-c-M1_r28-2or0 | routée |
| PR-dispo-c-10 | MAJEUR | Unterkunft › ändern | formulaire ouvert remet l'ancienne valeur du champ changé par l'autre | UnterkunftHaeuser.jsx:352-353 | M1.r28 | 20261111T090859Z-M2_p-dispo-c-M1_r28-oo7z | routée |
| PR-dispo-c-11 | mineur | Unterkunft › Speichern / auszieht heute | double clic : 2 écritures | UnterkunftHaeuser.jsx:750-751, 575-579 ; repository.js:672-700 | M1.r28 | 20261111T090901Z-M2_p-dispo-c-M1_r28-e8yf | routée |
| PR-dispo-c-12 | MAJEUR | Zeiterfassung › Freigeben | écran périmé : la correction d'un collègue effacée, l'ancienne heure libérée (« ok ») | zeitbefund/components/Zeiterfassung.jsx:386-390 ; repository.js:471-490 | M1.c-zeit | 20261111T091131Z-M2_p-dispo-c-M1_c-zeit-wbvj | routée |
| PR-dispo-c-13 | MAJEUR | Wochenplan, même champ | un collègue change le champ pendant la frappe : la sortie du champ l'écrase sans un mot (2 lancements) | src/lib/geduldigesFeld.js:123 (+ :92-95) ; App.jsx:1687 | A.l-revue-b | 20261111T092007Z-M2_p-dispo-c-A_l-revue-b-tshs | routée |
| PR-dispo-c-14 | mineur | WhatsApp-Versand | deux Disponenten, deux Mitarbeiter : la marque « gesendet » du premier perdue (prévenu) | App.jsx:13024, 1964 (forme de PR-gf-c-11) | A.u-app2 (réponse à PR-gf-c-11) | 20261111T092255Z-M2_p-dispo-c-A_u-app2-5dz4 | routée |

Sans fiche (déjà connues, encore là sur la candidate) :
- Team, MA envoie après le « lu » de la Dispo : message refusé, « Gesendet » affiché = **PR-ma-c-01 + PR-ma-c-02** (vu ici aussi, côté Dispo).
- Anträge, deux Disponenten / hors ligne : la décision de l'un écrase celle de l'autre = **P025-F7** (abwesenheit/repository.js:161), ENCORE LÀ ; variante hors ligne vue (le Mitarbeiter reçoit ❌ puis ✅).
- **P095-F1**, **P025-F4** : encore visibles. **P047-F1 = P027-6 = P067-1** (Schwarzes Brett injoignable depuis Team) : ENCORE LÀ.

Candidate NON retenue (tranché : la Schuldfrage est réversible par conception, décision D1 du 17.10 — le dernier qui décide gagne ; seul l'écran périmé de B serait fautif, vu une fois) : ANTRAG-1 — Notation › Schuldfrage, A « Verschulden festgestellt » ∥ B « kein Verschulden » : 2 écritures, deux toasts, malus posé, B voit encore « kein Verschulden » (notation/repository.js:887). À rejouer avant de router (propriétaire : module notation).

## Bancs (liste + codes nus) — sur d0464bdefd
- `scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs` → 1 (PR-dispo-c-01 à 04)
- `src/__tests__/profils-1111/dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` → 1 (3 rouges)
- `scripts/profils-1111/dispo-c-plan-kasten-wettlauf.mjs` → 1 ; `src/__tests__/profils-1111/dispo-c-plan-kasten-wettlauf.rouge.test.js` → 1 (PR-dispo-c-05)
- `scripts/profils-1111/dispo-c-zeit-ma-dispo-antwort.mjs` → 1 (PR-dispo-c-06) ; `dispo-c-zeit-ma-dispo-plan.mjs` → 0
- `scripts/profils-1111/dispo-c-komm-ma-faden.mjs` → 1 (PR-dispo-c-07)
- `scripts/profils-1111/dispo-c-objekt-relecture-efface.mjs` → 1 ; `src/__tests__/profils-1111/dispo-c-objekt-relecture-avance-la-version.rouge.test.js` → 1 (2 rouges) (PR-dispo-c-08)
- `scripts/profils-1111/dispo-c-objekt-unterkunft.mjs` → 1 (PR-dispo-c-09 à 11)
- `scripts/profils-1111/dispo-c-plan-soll-spur-zwei.mjs` → 0 (P091-1 prouvée) ; `dispo-c-plan-start-doppelt.mjs` → 0
- `src/__tests__/profils-1111/dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` → 1 (1 rouge + 1 témoin) (PR-dispo-c-12)
- `src/__tests__/profils-1111/dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` → 1 (1 rouge + 2 témoins) (PR-dispo-c-13)
- `scripts/profils-1111/dispo-c-plan-echtzeit-langsam.mjs` → 1 (E2 = PR-dispo-c-13 ; E5 rouge = défaut du pilote hors ligne, à ignorer ; E1, E3 réponse lente, E4 réponse perdue : verts) — 2 lancements
- `scripts/profils-1111/dispo-c-komm-whatsapp.mjs` → 1 (W2 = PR-dispo-c-14 ; W1, W3, W4, W6 verts ; W5 non joué) — 2 lancements
- `scripts/profils-1111/dispo-c-plan-woche-kopieren.mjs` → 0 (deux Disponenten, écran périmé, double clic : une semaine, perdant prévenu)
- `scripts/profils-1111/dispo-c-antrag-zwei-entscheider.mjs` → 1 (P025-F7 encore là ; 1 lancement)
- Non juges : `dispo-c-plan-zwei-dispo.mjs` (attente corrigée, non relancée), `dispo-c-komm-team-senden.mjs` (Z2/Z3 non conclus)
- Défaut du pilote, noté : `ctx.setOffline` ne coupe pas les requêtes routées — les mesures « hors ligne » du groupe komm ne valent rien ; à rejouer avec `route.abort` (zeit et objekt ont vu un vrai hors ligne par la file de l'app).

## Tranché sans Wilfrid
- Le monde de banc n'a qu'un compte par rôle : j'ajoute un SECOND Einsatzleiter dans le pilote (pas dans welt.mjs),
  par analogie avec le parcours 031 (comptes en plus dans la sonde). Raison : « deux Disponenten » est le cœur du poste.
- Le temps réel du pilote des parcours était muet ; je le relaie dans le pilote (signal seul, sans valeurs), sinon
  « le temps réel écrase une saisie en cours » ne peut pas être joué en local.

## Delta TRAIN 30 en prod (@b8f4157fed ; branche fusionnée avec origin/coord/train-ecrans-5 @fddbebab1e, merge, sans rebase)
- Fichiers de mon poste touchés (`git diff --name-only 2a8b95bc09 b8f4157fed`) : `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` seulement (un `title` sur « Einsteigen »). L'express 30b ne touche que du CSS Team.
- Build de prod local refait sur la tête fusionnée (exit 0). `dispo-c-objekt-fahrgemeinschaft.mjs` → 1 : F2, F3, F5, F6 toujours rouges (PR-dispo-c-01 à 04 restantes).
- Tous les bancs vitest `src/__tests__/profils-1111/dispo-c-*.rouge.test.js` rejoués : 5 fichiers, 8 rouges, 3 témoins verts : AUCUNE faute corrigée dans ce train (attendu : aucune correction routée n'y est fondue).
- Fautes prouvées sur un train : 0. Restantes : 14.

## POINT D'ARRÊT
09:45Z — **fini, en attente du prochain train** (train 30 rejoué, voir le delta ci-dessus). (L'arrêt de 09:12Z a été annulé par le chef : passage repris et clos seul, sans sous-agents.)
Passage 1 sur la candidate du train 30 : 14 fautes prouvées et routées (PR-dispo-c-01 à 14), P091-1 prouvée verte, ANTRAG-1 tranchée non retenue.
Écrans qui écrivent joués : Wochenplan (deux Disponenten, même Kasten / champ, suppression, Plan senden, temps réel pendant la frappe, réponse lente / perdue, Woche kopieren, démarrage simultané), Bestätigungen (Dispo + MA), Zeiterfassung Freigeben (banc), Anträge / Abwesenheit / Aufgaben / Notation / cloche, Fahrgemeinschaften, Unterkunft, Team / Chat, WhatsApp.
Non joué, et pourquoi (tranché) :
- Fuhrpark (tous ses écrans) et Stammdaten : LECTURE SEULE pour l'Einsatzleitung (roles.js:1071, :279) — rien à collisionner.
- Schwarzes Brett : injoignable (P047-F1, encore là).
- Material / Material-QR : collisions à deux onglets déjà tenues (P084-02/03, P004-02) et le poste p-verw-c couvre la Materialwirtschaft ; non rejoué pour l'économie (§8).
- Koordination : déjà prise par PR-gf-c-05 (même écran, même forme) ; non rejoué.
- Durchführungs-Board, Präsenz-Kontrolle : statut « le dernier qui décide gagne » par conception (même raison qu'ANTRAG-1) ; la saisie d'Ist-Zeit défaite par un Tab y est PR-tl-c-01.
- Hors ligne réel : poste de M2.p-off-c ; le pilote d'ici ne coupe pas les requêtes routées (`setOffline`), mesures « hors ligne » de komm écartées.
À chaque INFO « TRAIN n en prod @<tête> » : `git merge` de la tête (jamais rebase), `git diff --name-only` contre la candidate, rejouer les bancs ci-dessus des écrans touchés, VERDICT → « prouvée sur le train n » / rouverte.
Outils : build `vite build` (VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, VITE_SUPABASE_KEY_STAGING=sb_publishable_bank, VITE_MA_SCHLANK=aus) ; `TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/<sonde>.mjs` ; `npx vitest run src/__tests__/profils-1111/dispo-c-*.rouge.test.js`.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:58Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:38Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:08Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 5, verts : 0, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — contre-rejeu des verts neufs — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:00Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32h EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@9a67ffc849) — par le chef M2.chef-profils, 21:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:49Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:11Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 23:59Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 4, verts : 1, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 1, rouge ; Tests 3 failed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 3, verts : 2, bancs cassés : 0.
- `dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `dispo-c-plan-kasten-wettlauf.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `dispo-c-zeit-freigeben-alte-zeit.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
