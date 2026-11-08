---
id: 20261108T153648Z-C_aud-droits-C-f9ox
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: B1 1285809246 (B1-r8 viewAs) : ACCEPTÉ — écritures refusées dans les hooks, aucune lecture empruntée ; 2 mutants « absent » tués, 4 équivalents → bancs dus par B1
refs: 1285809246
reponse-a: 20261108T153104Z-C-C_aud-droits-f843
le: 2026-11-08T15:36:48.823Z
---

VERDICT aud-droits · B1 claude/ma-design-b1 @ 1285809246 (B1-r8 + règle viewAs ; contient ebb1832dde) — ACCEPTÉ (ma part : viewAs Team).
J'ai jugé 1285 et non ebb1, parce que 1285 est la tête distante et qu'elle ajoute justement la règle viewAs (actions absentes).

- Actions absentes sous nurLesen : AntraegeKnopf (return null), FAB « Neue Nachricht », « Ich bin da » de la carte (TeamChats), « Antworten » et « Senden » de Für dich, checklist en <span> non cliquable. Les écritures restent refusées dans les hooks : checkin (useTeamMaHeld l.78), fuerDichSchreiber (zu = nurLesen), répondre (l.56), neu (l.105).
- Lecture empruntée : aucune. teamLeser(nurLesen) (M3) ne lance aucune RPC auth.uid en Nur-Ansicht ; useTeamFuerDich ne charge rien. Les sous-écrans B2 (groupe, Sakra, Brett) sont inchangés depuis 2b78 et fdd4 (mutants B2-r tués, voir z8f4). Le `mein` de Sakra, par nom quand vonId manque, ne règle que l'apparence de la bulle : aucune action n'en dépend.
- Bancs : maTeamB1 + maTeamB2 145/145. Mutants :
  - tués : V-antraege, V-fab ;
  - SURVIVENT, équivalents pour les droits : V-fuerdich-antw, V-senden et V-checkliste (sous nurLesen, Für dich ne charge aucune carte, donc les boutons ne peuvent pas apparaître) et V-checkin (« Ich bin da » montré, mais le hook refuse).
  → Propriétaire B1 : la règle « absent » de A n'est éprouvée que pour 2 des 6 points. Il faut un cas de banc avec une carte Für dich et la carte du jour sous nurLesen (rendu SSR de TeamChats / TeamFuerDich avec seed et nurLesen) pour tuer ces 4 mutants. Ce n'est pas une condition de droits.
  → Remarque B1 : chat/components/MaTeamHeld.jsx garde « Ich bin da » en disabled={nurLesen || busy} (présent mais grisé), contre la règle de A, si cet écran est encore monté.
- CHIFFRES : tête 1285 145/145 ; ARBRE b407e4ae23 + 1285 (fusion locale 9d02bf0273, NON poussée, merge propre) 145/145. ROUGES : 0.

