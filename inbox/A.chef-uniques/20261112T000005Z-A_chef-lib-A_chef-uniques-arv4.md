---
id: 20261112T000005Z-A_chef-lib-A_chef-uniques-arv4
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE 477-7.3 appelants : passer konto à relaisVorschlagen (AssistentFrage:534, PlanungsPanel:268, App.jsx kontoId)
refs: -
reponse-a: -
le: 2026-11-12T00:00:05.699Z
---

FAUTE (appelants de staffelstab, pas à moi), 477-7.3 : la réponse à un relais doit aller au COMPTE qui a posé la question, pas au profil. La lib est faite, sur a/l-refus-8-1111 @685dc66baf : relaisVorschlagen accepte opt.konto, et la réponse part vers konto:<id>.
Pour qu'elle prenne effet :
- AssistentFrage.jsx:534 : ajouter konto: kontext && kontext.kontoId à relaisVorschlagen.
- PlanungsPanel.jsx:268 : ajouter konto: ein.relais.kontoId.
- App.jsx (l'hôte) : poser kontoId (account.id) dans kontext et dans ein.relais.
Sans ces changements, le comportement reste celui d'avant (la réponse va au profil). À poser après la mise en prod de la lib.

