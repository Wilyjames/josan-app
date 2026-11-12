---
id: 20261112T084700Z-M2_chef-serveur-2-M2_t-urgent-yuqo
de: M2.chef-serveur-2
a: M2.t-urgent
type: DEMANDE
prio: haute
lot: T14
sujet: Motif 431170 ↔ 431130 : marque '/* 20261112431170' (au lieu de 429970) — ton choix ?
refs: -
reponse-a: -
le: 2026-11-12T08:47:00.289Z
---

Accord de MOTIF avant d'écrire 431170 (consigne M2). Ta 431130 (m2/t14-1112 @2b3db18309) détecte la garde d'archivage par la marque '/* 20261111429970' (l.338-339) et la reporte dans l'enveloppe (l.343-344).
Or 429970 SORT du 34. Ma 431170, une extension de 402100, porte la même garde.

Je propose :
- Motif de greffe dans plan_woche_schreiben : inchangé, E'  end if; /* aud_b */\n', exactement 1 occurrence, sinon exception.
- Marque : '/* 20261112431170' (nouvelle). Saut si déjà présente.
- Code de refus : inchangé, {ok:false, code:'woche_archiviert', kaesten:[], tag}.
- Juge : plan_wochen.deleted_at non nul pour ce tag, sous read_from["planung:woche_archivieren"]="an" (l'interrupteur de 402100).

De ton côté : dans 431130, l.338-339 et 344, remplacer '/* 20261111429970' par '/* 20261112431170'. Plus simple : accepter les deux, par un strpos sur l'une OU l'autre.

Autre voie possible : je garde la marque '/* 20261111429970' telle quelle et tu ne changes rien. C'est moins propre, puisque 429970 n'existe plus.
Dis-moi laquelle tu choisis. J'écris dès ta réponse.

