# RAPPORT m2/p-dispo-c-1111 — M2.p-dispo-c (n°45 enrichi, Einsatzleitung / Dispo, axe C = collisions)

Chef : M2.chef-profils-a. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).

## Fait
- Lu : PROTOCOLE §3 §5 §6 §7, AGENTS §3 §4, CONSIGNE-PROFILS-A-1111 ; boîte du bus : vide au départ.
- Build de prod local (exit 0), monde de banc, pilote commun `scripts/profils-1111/dispo-c-lib.mjs`
  (plusieurs contextes, relais temps réel, portes sur les requêtes) : connexion Einsatzleitung jouée, 0 requête étrangère.
- Cinq groupes d'écrans en cours de jeu (plan, zeit, antrag, objekt, komm) — détail : `docs/PROFILS-1111/dispo-c.md`.

## Fautes (trouvées / routées / corrigées / prouvées / restantes)
Trouvées 12 · routées 12 · corrigées 0 · prouvées 0 · restantes 12 (aucun train neuf depuis la candidate).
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
- `scripts/profils-1111/dispo-c-antrag-zwei-entscheider.mjs` → 1 (P025-F7 encore là ; 1 lancement)
- Non juges (à finir) : `dispo-c-plan-zwei-dispo.mjs` (attente corrigée, non relancée), `dispo-c-plan-echtzeit-langsam.mjs` (jamais lancée), `dispo-c-komm-team-senden.mjs` (Z2/Z3 non conclus), `dispo-c-komm-whatsapp.mjs` (jamais finie)
- Défaut du pilote, noté : `ctx.setOffline` ne coupe pas les requêtes routées — les mesures « hors ligne » du groupe komm ne valent rien ; à rejouer avec `route.abort` (zeit et objekt ont vu un vrai hors ligne par la file de l'app).

## Tranché sans Wilfrid
- Le monde de banc n'a qu'un compte par rôle : j'ajoute un SECOND Einsatzleiter dans le pilote (pas dans welt.mjs),
  par analogie avec le parcours 031 (comptes en plus dans la sonde). Raison : « deux Disponenten » est le cœur du poste.
- Le temps réel du pilote des parcours était muet ; je le relaie dans le pilote (signal seul, sans valeurs), sinon
  « le temps réel écrase une saisie en cours » ne peut pas être joué en local.

## POINT D'ARRÊT
09:12Z — ARRÊT sur ordre du chef (PROTOCOLE §8 économie ; session archivée, la branche reprend dans une fenêtre neuve).
Tout est commité et poussé. 12 fautes routées (PR-dispo-c-01 à 12), P091-1 prouvée verte. Boîte du bus : vide.
Note : dans le corps du message PR-dispo-c-12, le mot `istEinsatz` est tombé (« la marque que la paie lit ») — sans effet sur la faute.
Reprise (dans l'ordre) : ① Wochenplan : double clic (« ＋ Schicht », « Soll › Speichern », « Woche kopieren »), déplacer, tauschen, temps réel sur Kasten ouvert,
réponse lente (sonde `dispo-c-plan-echtzeit-langsam.mjs` prête, jamais lancée ; `dispo-c-plan-zwei-dispo.mjs` à relancer) ;
② WhatsApp `state:wa` (App.jsx:13024, carte entière depuis l'écran — soupçon non prouvé ; sonde `dispo-c-komm-whatsapp.mjs` à finir) ; Koordination ; Material ; Durchführungs-Board ;
③ hors ligne réel (le pilote : `ctx.setOffline` ne coupe pas les requêtes routées → poser `route.abort` dans la sonde) ;
④ à chaque INFO « TRAIN n en prod » : `git merge` de la tête, rejouer les bancs listés ci-dessus sur les écrans touchés, VERDICT → prouvée / rouverte.
Outils : build `vite build` (VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, VITE_SUPABASE_KEY_STAGING=sb_publishable_bank, VITE_MA_SCHLANK=aus), `TZ=UTC DISPO_C_DIST=<build> node scripts/profils-1111/<sonde>.mjs`.
