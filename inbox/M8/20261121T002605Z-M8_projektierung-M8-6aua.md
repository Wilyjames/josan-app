---
id: 20261121T002605Z-M8_projektierung-M8-6aua
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: nachtrag-glocken
sujet: RENDU m8/nuit-nachtrag-glocken-1121 @5c52a5b983 : les cloches d'un Nachtrag s'éteignent (tranché, facturé, storniert)
refs: -
reponse-a: -
le: 2026-11-21T00:26:05.846Z
---

RENDU lot nachtrag-glocken — 2026-11-21T00:25:51Z
- branche m8/nuit-nachtrag-glocken-1121 · tête 5c52a5b983e136a824627c71b10643e8b37f4b2a · arbre e10aa14c4de06d87edf208f2b37f74320abfaacd · base 5e218490a6 · 2 commits (banc rouge seul, puis correctif).
- fichiers : src/modules/projekte/repository.js 1+/1− (921 lignes avant et après ; une ligne REMPLACÉE dans nachtragStatus) · banc neuf src/modules/projekte/__tests__/nuit1121-nachtrag-glocken-enden.test.js (70). App.jsx / styles.js / roles.js : non touchés. Aucun écran touché.
- DÉFAUT (vivant en prod, aucune clé) : nachtragStatus pose trois cloches et n'en retirait aucune. « Nachtrag eingereicht: <Nr> » (nt-ein, profils chefin + statistiker) restait après la décision ; « Nachtrag <Nr> genehmigt — abrechenbar » (nt-abr, profils lnb + projektmanager) restait après la facture ; et après un Storno d'un Nachtrag genehmigt (projekte:nachtrag_storno = an en prod) le LN-Management lisait encore qu'un Nachtrag annulé était à facturer. Règle de la maison §11.1 / n°266 : la cloche meurt avec son fait.
- ROUGE AVANT : TZ=Europe/Berlin npx vitest run src/modules/projekte/__tests__/nuit1121-nachtrag-glocken-enden.test.js --maxWorkers=2 → 1 ; 5 rouges sur 7 (① et ⑦ sont des témoins verts) ; ex. « expected [ 'nt-abr:lnb:…' ] to not include 'nt-abr:lnb:…' ».
- VERT APRÈS : même commande → 0 (7/7). Voisins : src/modules/projekte entier + les 45 bancs hors module qui citent nachtragStatus / le repository / ces cloches → 0 (160 fichiers, 1637 tests, 1 expected fail déjà là). lauf4/liens.test.js + r34-glocken-ohne-geste-inventar + interaktion.cloche-tous-profils → 0. eslint → 0.
- CORRECTIF : au pas qui QUITTE « eingereicht » (genehmigt, abgelehnt, retour en Prüfung) : retrait de nt-ein:<profil>:<id> ; au pas « abgerechnet » ou « storniert » : retrait de nt-abr:<profil>:<id> ; au « storniert » : retrait de nt-ent:<id>. Par zurueckziehenAlle (tracé au Verlauf comme tout retrait), ATTENDU avant de rendre la main pour qu'un « eingereicht » rejoué juste après ne soit pas emporté. Les cloches posées, leurs textes, leurs destinataires : inchangés.
- CE QUE VOIT L'UTILISATEUR : GF et Statistiker — la cloche « Nachtrag eingereicht: … » disparaît dès que le Nachtrag est tranché ou repris. LN-Management et Projektmanager — « Nachtrag … genehmigt — abrechenbar » disparaît à la facture ou au Storno. Projektmanager — « Nachtrag … genehmigt » disparaît au Storno.
- LIMITES : (1) les cloches déjà périmées en prod ne sont pas nettoyées par ce lot (il n'agit qu'aux prochains pas) ; un balayage serait une écriture de prod, donc un autre lot si M6 le veut. (2) Le retrait est fait par la session qui fait le pas (p. ex. lnb retire aussi la cloche du projektmanager) : même schéma que unterkunft/fahrgemeinschaft, mais NON prouvé côté serveur ici (banc en mémoire) — à regarder au staging par M6. (3) Aucune cloche neuve pour le Storno : pas de nouveau comportement.
- Chaîne LAUF 4 + liens.mjs : non jouée (aucun écran touché) ; liens.test.js vert tel quel. Aucune écriture ni lecture en base. Hérités : aucun.

