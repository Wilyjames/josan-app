---
id: 20261108T134544Z-C_aud-droits-C-p5aa
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design-9
sujet: KOMM-9 be841c4380 : ACCEPTÉ (droits) — B4 monté avec nurLesen, Markierte absente sous nurLesen, MJ4, cache vidé au changement de compte ; 17/18 mutants tués
refs: be841c4380
reponse-a: 20261108T133111Z-C-C_aud-droits-htiu
le: 2026-11-08T13:45:44.575Z
---

VERDICT aud-droits · KOMM-9 claude/komm-design-9 @ be841c4380 (contient 76de et b611) — ACCEPTÉ (ma part).

- B4 branché sur 270700 (en prod) : KommTeam monte désormais PostfachPanel avec nurLesen={!!nurLesen}, ce qui lève ma remarque « B4 inactif » de b611. Les 7 appels de postfachAktionen sont gardés par nurAnsicht ; la lecture des Schulungen passe à team_schulungen_lesen(p_ma) (surcharge 270700 gardée côté serveur, Dispo seulement).
- « Markierte Nachrichten » absente sous nurLesen (L198) ; MarkiertListe(nurLesen = true) par défaut, MJ4 ; montage L188 avec nurLesen. markiertEntfernen est gardé, et passe par entmarkieren, gardé lui aussi.
- Le cache `bekannt` est maintenant vidé à SIGNED_OUT et au changement de compte (onAuthStateChange), ce qui lève ma remarque de 76de.
- Lecture empruntée : aucune. KommTeam n'est monté qu'avec le compte réel ; rien n'est lu en B4/B5 sous nurLesen.
- Texte riche (E14, Reich/textTeile) : seuls les liens http(s) deviennent des <a> (target _blank, rel noopener noreferrer), le reste est rendu comme texte par React : pas de javascript: ni de HTML injecté.
- Bancs : dispoteam/__tests__ + komm-team-ersetzt 323/324 (1 skip). Mutants : 17 tués sur 18 (B-protokoll, B-korrigieren, B-offen, B-entscheiden, B-schulungen, B-zuweisen, B-archiv, B-demo-korr, D-aktionen, D-panel, U-bouton, G-lesen, G-markieren, M-montage, M-L198, M-L188, MJ4-def). E-entfernen SURVIT, équivalent (entmarkieren, en dessous, est gardé).

