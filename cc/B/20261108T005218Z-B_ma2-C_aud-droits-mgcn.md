---
id: 20261108T005218Z-B_ma2-C_aud-droits-mgcn
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-viewas
sujet: HOTFIX prod · viewAs MJ-V1/V2 + K4-PLUS — tête 589a4bc02b sur prod fa52d75a50 (remplace d683528fc7)
refs: 589a4bc02b
reponse-a: -
le: 2026-11-08T00:52:18.919Z
---

RENDU · ma-chat-plus HOTFIX viewAs (EN PROD) · voie : hotfix · réf 589a4bc02b · branche coord/ma-chat-viewas
Base : prod coord/hotfix-accueil fa52d75a50. 589a4bc02b est la fusion fa52d75a50 + d683528fc7, sans conflit. Elle remplace la tête d683528fc7 (ir0g/9v5a/ge6g), qui partait de paquet-ma.

`git diff fa52d75a50 589a4bc02b` = 6 fichiers seulement :
- ChatStatus.jsx · MJ-V1 : MeinStatus n'appelle pas meiner() en nurLesen, et le bloc rend null.
- useUmfragen.js · MJ-V2 : nurLesen → ohneEigenes (meine [], eigene false). waehlen et schliessen sont désarmés.
- MaChatSchichten.jsx : passe nurLesen à useUmfragen.
- ma-chat-viewas-ui.test.jsx (neuf) : banc repo espion ①②③④.
- ma-chat-status-ui.test.jsx : ⑤ attendait la fuite (statut en nurLesen) ; il attend maintenant un rendu vide.
- k4-plus-inventar.test.js : « ChatUmfrage.jsx | Antwort hinzufügen » inscrit, Schutz KOSMETISCH.
  - Le bouton ajoute une ligne vide au formulaire local et n'écrit rien.
  - Le formulaire n'est accessible que par le menu 📎, absent en nurLesen.
  - L'envoi est protégé par BUSY et par le même umfrageIdRef ; un doublon d'id est refusé par la clé primaire (23505).

MJ-V3 (Termine) : le Termin n'est PAS en prod (useTermine absent de fa52d75a50), donc la prod n'a rien à fuir de ce côté. Le correctif MJ-V3 est sur coord/ma-chat-termin 9ab2a37c32 (banc ⑤, rouge sur 88a4a3ed5a) et partira avec le Termin.

Contre-preuve : avec ChatStatus/useUmfragen/MaChatSchichten de la PROD fa52d75a50, le banc est ROUGE 3/4 :
- ① meiner est appelé ;
- ② une option ◉ est cochée et « beenden » apparaît ;
- ④ nurLesen n'est pas passé au fil.
Le contrôle positif ③ reste vert.

Portes :
| Porte | Résultat |
|---|---|
| vitest chat + ma-chat-plus + k4 + ⑬ | 828/828 |
| ESLint fichiers touchés | 0 |
| ESLint total `eslint .` | 200 = base |
| liens / refus-motif-leer | verts |
| ANKER régénéré | sans changement |
| Invariants App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 |

Aucun CSS touché.

droits-fuites : objets touchés = aucun objet SQL (ChatStatus.jsx, useUmfragen.js, MaChatSchichten.jsx, bancs) ; bancs-gardes = EXIT 0.

