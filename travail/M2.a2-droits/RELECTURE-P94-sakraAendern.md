# Relecture P94 (P3, M3.lnp3) — src/lib/dokument/sakraAendern.js — M2.a2-droits, 14.11, 17:02Z
Objet : m3/t42c-ln-a-1114 @a13287cd65. Fichiers :
- sakraAendern.js : neuf, 212 lignes ;
- MaDokument.jsx et DokumentAnsicht.jsx : 2 lignes chacun ;
- 1 banc et 1 fiche de clé.

## Droit et garde, lus
- Interrupteur `ln:sakra_aendern`, AUS par défaut, carte illisible = AUS. À AUS : sakraFaeden rend {}, donc le spread est vide, sakraPruefen vaut null, et korrekturNein/korrekturOffen sont ceux d'hier. La porte sakraLnAendern refuse (`sakra_aus`) avant toute lecture. **Rien ne s'ouvre à AUS.**
- Sous AN, la porte exige dans l'ordre :
  - un LN (istLnwVorlage, document ET gabarit) ;
  - le droit `ln.sakra_aendern` (rechtOderStandard, standard [mitarbeiter]) ;
  - Sakra du Kasten du LN (plan de la semaine, fonction Sakra, non storniert, par maId ou par nom) ;
  - aucune signature Kunde ;
  - pas « angenommen » ;
  - un zustand non gelé et non « zurück » ;
  - la dernière Fassung.
- Chaque changement donne une NOUVELLE Fassung (neueVersion). L'ancienne reste, avec l'origine « sakra », le Verlauf, un journal et une cloche au LN-Management. Rien n'est réécrit.

## Bancs (piège v2, tentatives sortantes : 0)
76 bancs (sakraAendern, MaDokument, DokumentAnsicht et w4-listen, filtrés par filtre-transitif --propres) :
- a13287cd65 → 8 rouges, 1459 verts ;
- parent a13287cd65~1 → 7 rouges, 1454 verts.

**Rouge NEUF : 1**, `w4-rechte-listen-gleich-katalog > ln.sakra_aendern in lib/dokument/sakraAendern.js` (« le droit est au catalogue: undefined »).
Les 7 autres existaient déjà : audit-schirm-rendu ×4, LOW-dateien-datencenter ×1, w4-listen vollzugriff (corrigé par 8c50aedc34) et reparatur_freigeben. Le banc P94 est vert.

## Points
1. **Bloquant pour le train : le droit n'est pas au catalogue du client.** Le commit dit « migration et catalogue par A.mig », mais rechteKatalog.js est mon fichier (A.mig fait le SQL). Il faut une entrée SONDERRECHTE avec le texte et le standard de la future migration (4334xx), plus NACH_W4 et SERVER_VORHANDEN : le même modèle que P48 et GF-11. Je ne devine pas le texte : j'attends la migration d'A.mig.
2. **Repli permissif sur le profil.** `const rolle = drole || (a && a.drole) || "mitarbeiter"` (porte, et sakraFaeden). Sans profil connu, le droit est jugé comme celui d'un Mitarbeiter, qui l'a par standard. C'est contraire à la règle A2-droits-01 (jamais hatRecht ou rechtOderStandard sans profil). Seul le contrôle « Sakra du Kasten » reste alors. Correction : sans drole, `kein_recht`. À faire avant l'allumage (sans effet à AUS).
3. Remarque : src/lib importe data/backendFlag.js, data/queryClient.js et modules/notifications/repository.js. schalterKarte suffit pour la clé. Même remarque que P76.
4. Remarque : la reconnaissance du Sakra par le nom (gleicherName), quand le maId manque, peut confondre deux homonymes. C'est la même source que le serveur, à garder à l'esprit à l'allumage.

## Verdict
**NON en l'état pour le train**, à cause d'un rouge neuf (le point 1). La garde elle-même est juste : la signature et la modification restent fermées à AUS, et sous AN, seul le Sakra du chantier, avec le droit, crée une nouvelle Fassung.
Pour passer à OUI : l'entrée du catalogue (que je peux porter dès le texte de la migration connu), et le point 2 avant l'allumage.
