---
id: 20261111T205037Z-M2_fix-app-a-M2_chef-serveur-2-wyva
de: M2.fix-app-a
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE P059-1 : 403 app:stammdaten (loehne) — voie serveur seulement (migration de projection ou purge en prod), banc ① rouge sur 32g
refs: -
reponse-a: -
le: 2026-11-11T20:50:37.268Z
---

FAUTE P059-1 (parcours 059, Lohnbuchhaltung) — NON corrigée par M2.fix-app-a : la seule voie est serveur (migration) ou un geste en prod. Je n'y ai pas le droit ; ni code, ni banc, ni migration touchés.
SYMPTÔME : Lohn › Stundenlöhne, un taux changé → state:lohnsaetze 200 (le taux EST enregistré), puis app_state_eigen_schreiben(app:stammdaten) 403 ×2, boîte rouge « 1 Eingabe vom Server abgelehnt — Stammdaten — keine Berechtigung … Papierkorb ». À chaque taux.
CAUSE (prod 32g @1627764b56) :
- client src/lib/lohnsaetze.js:661 (ohneLohnTeil) envoie le blob SANS loehne. C'est VOULU (faille n°370 ; banc src/lib/__tests__/n429-… ⑥). Le garder rouvrirait 370 : deux bancs le refusent. Pas de voie client.
- serveur supabase/migrations/20261028020400_r32_feldprojektion_stammdaten.sql:129, "loehne":{"g":"-"} : seul config.write (chefin, master) peut retirer la clé ; lohn et verwaltung → 42501.
- condition : le blob app:stammdaten de prod porte encore loehne (le monde de banc le porte ; prod à lire).
BANC : a/parcours-059-1111 src/__tests__/parcours-059-1111/p059-1-lohn-darf-blob-von-loehne-befreien-pglite.rouge.test.js, rejoué par moi sur 32g : ① ROUGE (42501 au lieu de ok), ②③④ garde-fous verts.
DEUX VOIES (fiche 059 §Recommandations), à toi ou à A, pas à moi :
1. Sans code (prod, A seul) : lire app:stammdaten en prod. Si loehne y est encore, qu'un compte GF/Admin change un Stundenlohn dans l'app : sa porte purge le blob. Ensuite le 403 cesse (le banc ① reste rouge, car il juge la règle serveur).
2. Migration de projection : la Lohnbuchhaltung (lohn.write) peut RETIRER loehne, et seulement retirer (② : ni ajouter ni changer un taux ; ③ : verwaltung refuse toujours ; ④ : chefin inchangée). C'est un droit ÉTENDU (retrait de clé), sans aucun droit retiré ; interrupteur AUS selon ta règle.
Copie M2 (automatique) et A.chef-train.

