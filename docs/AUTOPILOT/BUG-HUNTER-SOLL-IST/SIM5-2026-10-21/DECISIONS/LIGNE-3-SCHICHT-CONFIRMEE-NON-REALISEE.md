# Décision de le propriétaire — ligne ③ « Schicht confirmée non réalisée »

Donnée le 25.10.2026 (~08h05 UTC), par écrit, à la coordination d2, en réponse
à la question ouverte du dossier KORREKTUR-LOHN (RENDU.md § « Le trou de la
ligne ③, nommé sans être déclaré »).

## Le mot de le propriétaire (verbatim, fautes de frappe comprises)

> Pour les schichtd confirmées non réalisées, il y a 3 cas. Il y a trois cas.
> Lorsque le schicht est storniert, le mitarbeiter ne reçoit pas d'argent.
> Il y a le cas où le schicht est ausfallschicht non bezahlt. Dans ce cas, le
> mitarbeiter ne recois pas ne reçoit pas d'argent. Et il y a maintenant le
> cas où le schicht est un aisfallschicht est bézahlt Là, le mitarbeiter
> eçoit de l'argent. Pour les ausfallschicht bezahlt il ya pss de zuschläge..

## La règle, transcrite

Une Schicht confirmée mais non réalisée se résout TOUJOURS en l'un de TROIS
états — il n'y a pas de quatrième cas :

| État | Paie |
|---|---|
| ① storniert | 0 — le Mitarbeiter ne reçoit rien |
| ② Ausfallschicht unbezahlt | 0 — le Mitarbeiter ne reçoit rien |
| ③ Ausfallschicht bezahlt | payée, **SANS Zuschläge** (pas de majorations) |

## Conséquences pour la mesure et le code

- Le comportement actuel de `statusWirkung` (src/lib/lohn.js:89-98) — payer
  PLEIN, Zuschläge compris, une Schicht confirmée non réalisée restée dans
  son état brut — N'EST PAS la règle : un tel paiement est un ÉCART. Une
  Schicht confirmée non réalisée qui ne s'est résolue en aucun des trois
  états ne doit pas être payée comme réalisée.
- À mesurer aussi : la branche « Ausfallschicht bezahlt » du code paie-t-elle
  aujourd'hui des Zuschläge ? Si oui, c'est un second écart (la règle dit :
  sans Zuschläge).
- Tout correctif de code part sur une branche séparée, banc rouge d'abord
  (prescription d2 déjà au dossier).
