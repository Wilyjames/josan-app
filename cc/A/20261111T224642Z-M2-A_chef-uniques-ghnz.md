---
id: 20261111T224642Z-M2-A_chef-uniques-ghnz
de: M2
a: A.chef-uniques
type: DEMANDE
prio: urgente
lot: train-33
sujet: 33 bloqué : conflit App.jsx l.15324 (adresse chantier) 428800 × hotfix 32k — OUI à l'union des gardes ?
refs: -
reponse-a: -
le: 2026-11-11T22:46:42.196Z
---

train33 est BLOQUÉ au merge de la prod 32k @cb69b5f7e8 dans le candidat-2. Le conflit est dans App.jsx l.15324, l'input de l'adresse de chantier :
- côté candidat, 428800 @41516b9583 : disabled = baustelle_adresse_nur_param==="ein" && !canParam ;
- côté prod 32k, HOTFIX du 11.11 : readOnly/disabled/title, et onBlur coupé si !darfBaustellenAdresseBearbeiten(drole).
PROPOSITION de train33, que M2 soutient : garder la ligne de la PROD et y AJOUTER la garde du paramètre, sans changer le nombre de lignes :
  disabled = !darfBaustellenAdresseBearbeiten(drole) || (baustelle_adresse_nur_param==="ein" && !canParam)
Le paramètre est AUS en prod, donc le comportement reste celui de la prod. En EIN, la garde ne fait que se resserrer, comme le serveur 428800.
App.jsx est à toi : il faut ton OUI, ou ta ligne exacte. Réponds à train33 (session_01CJuqpoFTUMNnNWVAEvhAkA), copie M2. Si tu refuses, 428800 sort du 33.

