---
name: affichage-trois-etages
description: "app:ui est un magasin PARTAGÉ ; thème, taille et police vivent désormais sur l'appareil, avec un standard maison posé par l'admin"
metadata: 
  node_type: memory
  type: project
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T05:41:44.710Z
---

`app:ui` part par `sSet`, donc dans le magasin **partagé**, exactement comme les semaines ou les Stammdaten. Tout ce qu'on y écrit s'impose à **tous les comptes** à leur prochaine lecture. La clef date d'un temps où l'app n'avait qu'un utilisateur, et personne ne s'en était aperçu.

Décision de le propriétaire le 12.09.2026 : « la sélection de la taille ou de la fonte ne doit agir que sur la session locale », puis « mais l'admin, de son profil, peut setzen la fonte standard qui s'impose à tout le monde ». D'où **trois étages**, du plus faible au plus fort :

1. les valeurs de la maison (100 %, police « Standard ») ;
2. le **standard** posé par le profil `master` seul, dans Mein Konto, rangé dans `app:ui.standard` (langue, police, taille) — le seul réglage d'affichage qui voyage encore ;
3. le choix **personnel**, dans `localStorage` sous la clef `josan:anzeige` (thème, `fs`, `fsProzent`, `schrift`, `lang`), qui gagne sur les deux autres et ne descend chez personne.

Les fonctions sont dans `src/lib/ui-schrift.js` : `ohneAnzeige` (ce qui a le droit de partir en partagé), `lokaleAnzeige` / `lokaleAnzeigeSchreiben` / `lokaleAnzeigeLoeschen`, `hausStandard`, `mitLokalerAnzeige` (la fusion des trois étages). Dans App.jsx, `setUi` écrit local + partagé amputé, et `setUiStandard` écrit le standard **sans jamais toucher le localStorage** — sinon l'admin se donnerait une surcharge personnelle en posant le standard et cesserait de suivre ce qu'il vient de décider.

**Pourquoi :** un réglage d'affichage est personnel ; le faire voyager transforme une préférence en décision d'entreprise, à l'insu de tout le monde.

La **langue** a suivi quelques heures plus tard, le même 12.09.2026, sur décision de le propriétaire (« la langue se change aussi localement », puis « seul le master peut changer ces détails pour toute l'app ») : elle est personnelle, et le master en pose le standard. Le **thème** n'a pas de standard, clair ou sombre ne se décide pas pour autrui. La langue d'un salarié reste celle de son dossier (`stammdaten.sprache`), qui l'emporte dans son portail.

**Comment l'appliquer :** avant d'ajouter un champ à `app:ui`, demander « est-ce que cela doit s'imposer à tous ? ». Si non, il va dans `josan:anzeige`. Garde : `n439` ⑪ à ⑮ ; preuve à l'écran par le pupitre, deux profils et deux navigateurs, recette `rz-anzeige-lokal` (voir [[sonde-efface-sa-propre-preuve]]). Voir [[banc-nest-pas-navigateur]] et [[correctif-non-deploye]].
