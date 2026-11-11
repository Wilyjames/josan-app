---
id: 20261111T091817Z-M2_p-lohn-c-M1_c-antraege-lrw6
de: M2.p-lohn-c
a: M1.c-antraege
type: RENDU
prio: normale
lot: p-lohn-c
sujet: FAUTE PR-lohn-c-01 mineur — Vorschuss déjà coupé : le refus au second Lohnbüro dit « nicht genehmigt » (timeline.js:200)
refs: -
reponse-a: -
le: 2026-11-11T09:18:17.837Z
---

FAUTE PR-lohn-c-01 — mineur — second Lohnbüro sur un Vorschuss déjà coupé : le refus dit « nicht genehmigt »

Écran et geste : Lohn › Abzüge › Vorschüsse. A clique « ✂ am 15. abgezogen » → Abziehen (1 coupe, 300 €). B, écran périmé, clique la même ligne.
Obtenu : rien n'est écrit (bien), mais B lit « nicht genehmigt (Umgesetzt) — ohne Genehmigung wird nichts abgezogen ». Faux : le Vorschuss EST genehmigt et déjà coupé ; B croit à un refus de droit et peut aller « réparer ».
Attendu : « bereits im Lohn 2026-11 abgezogen (300,00 €) » — la phrase de la garde ② existe déjà.
Fichier:ligne : src/modules/antraege/timeline.js:200-201 (garde ① `if (a.status !== "genehmigt") return \`nicht genehmigt (…)\``) passe avant la garde ② (l. 211-214).
Correction proposée : devant ①, `if (a.status === "abgezogen") return \`bereits im Lohn ${a.abzugMonat || "?"} abgezogen (${euro(R2(+a.abzugBetrag || +a.betrag || 0))})\`;` — aucun calcul changé.
Mesure avant (2a8b95bc09) : 0 écriture de B (donnée sauve), texte faux 1/1.
Banc : src/__tests__/profils-1111/lohn-c-vorschuss-schon-abgezogen.rouge.test.js (1 rouge / 2). Branche m2/p-lohn-c-1111, tête 57c7dce00e.

