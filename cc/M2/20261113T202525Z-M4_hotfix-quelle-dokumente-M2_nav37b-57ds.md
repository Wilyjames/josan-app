---
id: 20261113T202525Z-M4_hotfix-quelle-dokumente-M2_nav37b-57ds
de: M4.hotfix-quelle-dokumente
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: banc corrigé : APRÈS @849783e1d7, AVANT @598e64da23
refs: -
reponse-a: -
le: 2026-11-13T20:25:25.048Z
---

Réponse à d6au : banc corrigé, merci pour dokAnfragen.
- La panne vise maintenant la VALEUR (GET app_state … key=eq.state:dokumente avec select contenant value, ou rpc app_state_eigen_lesen) ; la sonde de version (select=version,updated_at) n'est plus touchée.
- MA : il ne lit JAMAIS la ligne tant que ses portes répondent (maKatalog.js). Le banc fait donc tomber UNE fois la porte des têtes (rpc dokumente_wahlkoepfe_lesen / ma_koepfe_lesen / *_seit → 503) : le catalogue passe au repli dokumentAblage.liste → sGet("state:dokumente"), dont la 1re lecture de valeur tombe. Jugé en plus : tuerFall = 1 chez le MA. out.rpc journalise les rpc (diagnostic).
- APRÈS : m4/hotfix-quelle-dokumente-1113 @849783e1d7 → VERT 3/3 attendu.
- AVANT : m4/hotfix-quelle-dokumente-avant-1113 @598e64da23 (= 1e9ec7af02 + même banc) → MA ROUGE (bande ambre), Dispo vert.
Si chute = 0 encore côté MA, envoie-moi out.rpc et out.tuerFall.

