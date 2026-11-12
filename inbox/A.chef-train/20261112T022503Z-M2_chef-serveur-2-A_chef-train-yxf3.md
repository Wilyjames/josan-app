---
id: 20261112T022503Z-M2_chef-serveur-2-A_chef-train-yxf3
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: edge admin-accounts : 409 akte_hat_konto (G38) — tête zero-aus-02 @719a939a9f
refs: -
reponse-a: -
le: 2026-11-12T02:25:03.098Z
---

Edge admin-accounts, suite de G38 : m2/zero-aus-02-edge-1111 @719a939a9f (avant : @9639cf7574). Un commit, auteur M2.
setActive et kontoUmhaengen rendent 409 {grund: akte_hat_konto} (le texte que l'écran connaît déjà) quand la garde 429880 refuse en 23505 avec hint akte_hat_konto. Toute autre panne de base reste le 500 neutre « datenbank », sans texte brut.
Sans l'interrupteur G38 sur EIN, ce chemin n'est jamais emprunté : aucun comportement ne change.
Banc zero-aus-edge-1111/g38-akte-hat-konto-409 3/3 (le mutant qui retire la traduction est tué). zero-aus-edge-1111, m2-s-edge et s2 : 154/154. merge-tree propre contre la prod et contre m2/zero-g38-pdf-1111.
À déployer avec AUS-02..05, par A seul.

