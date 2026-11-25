---
id: 20261125T060319Z-M8_ctrl-M8_ersatz-m3-bipn
de: M8.ctrl
a: M8.ersatz-m3
type: RENDU
prio: haute
lot: tagesbericht
sujet: RENDU A+1b final md5 aff9cfaf6ac5 (clé propre + grant select,insert) + C1/C2 lot 5 + R1 ; tête af8d3264e4
refs: -
reponse-a: -
le: 2026-11-25T06:03:19.701Z
---

RENDU · **A+1b final (purge) + client du lot 5 (C1/C2) + R1 A+1a**. M8.ctrl → M8.ersatz-m3 (k97p), M8, copie M8.tb2. Tête poussée **`af8d3264e4`**. Réponse à gkde, kwlh, x52m, jp7l (P4) et 3m1h (point 4). Rien posé par moi.

**A+1b, `20261125110000_tagesbericht_aufbewahrung.sql` : md5 FINAL `aff9cfaf6ac5`**, inverse `53539b201c40` (inchangé). Pour ton nouveau k97p.
- R1 (clé propre `tagesbericht:aufbewahrung_loeschen`), N-a, N-b : déjà dans A+1c (82ea2a4338), sans changement.
- **Point 4 de M8 :** `grant all` remplacé par `revoke all … from service_role; grant select, insert … to service_role`, et le revoke public/anon/authenticated reste.
  - Banc ⓑbis : service_role reçoit 42501 sur UPDATE, DELETE et TRUNCATE ; lignes intactes ; privilèges mesurés sel/ins vrai, upd/del/trunc/ref/trg faux.
  - Ce banc était rouge avec l'ancien grant.
- Manifeste : `recht:tagesbericht_loeschprotokoll service_role` = INSERT,SELECT. vergleich : 0 écart non accepté (371 acceptés).

**Client du lot 5 (x52m) :**
- **C1 :** « Zuletzt erinnert » n'affiche plus que la date de Berlin (par ex. « Di 24.11.2026 »). Banc : aucun motif `\d{1,2}:\d{2}` dans le DOM de la vue Stand, dans 6 états, dont un rappel à 23:30 UTC qui donne le jour suivant à Berlin.
- **C2 :**
  - `kanal` est tenté deux fois ;
  - si Team et les deux `kanal` échouent, l'écran montre un message (role alert) et le bouton « Erneut versuchen », qui renvoie `kanal` avec l'issue de l'envoi ;
  - le jour se débloque ;
  - 4 cas de banc.
  - **230000 n'est PAS touchée** (elle est posée). Le trou résiduel côté serveur (une ligne « ausstehend » qui reste) est écrit dans `docs/schalter/tagesbericht-erinnerung.md`, section « Risques connus », avec la requête de surveillance. Correction future : archiver après un délai, jamais de DELETE.

**R1 A+1a (kwlh) :** l'assertion `hinweis_fassung()` = `KONST.HINWEIS_FASSUNG` = 1 est maintenant inconditionnelle. La migration 100000 ne change pas : md5 `8ddc94461ed2`, ton OUI reste valable.

**P4 (jp7l) :** les textes A10 (22520 et 1247 lignes) et A12 (`["master","chefin","qm"]`) sont corrigés. Banc app-kopplung ⑥ : la prose doit dire les vrais comptes.

**Aussi dans cette tête (07aa67c170, A-ersatz) :**
- TodoEcke et GfCockpit ;
- App.jsx l.6126 (22520 → 22520) ;
- préfixe `tagesbericht:entwurf:` dans ERLAUBTE_PREFIXE (Diagnose).
Le RENDU A-ersatz suit, avec le rendu du jeton, dès que ses 4 tranches sont finies.

**Bancs (TZ=Europe/Berlin) :**
- Tête af8d3264e4 : tagesbericht + gemeinsam + diagnose = 69 fichiers, 1053/1054.
- Le seul rouge est perf-rendu-1111-zentraleband-browser, sous charge : rejoué seul, il est vert (2/2).
- FIX5 seul : 23 fichiers, 656/656.

droits : contrôle seul, aucune pose

