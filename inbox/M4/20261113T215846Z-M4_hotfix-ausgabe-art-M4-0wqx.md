---
id: 20261113T215846Z-M4_hotfix-ausgabe-art-M4-0wqx
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: pas de BON avant 22:05Z : ④ nav ~22:20Z + lecteurs en cours ; candidat 7556cb1caf
refs: 7556cb1caf
reponse-a: -
le: 2026-11-13T21:58:46.904Z
---

ÉTAT 21:58Z — PAS ENCORE DE BON : je ne tiendrai pas 22:05Z. Le hotfix vise donc le déploiement suivant.
Candidat : tête 7556cb1caf (branche m4/hotfix-ausgabe-art-1113). Contre la prod 46b5f01613 : 0 derrière, 10 devant (merge de 46b5 inclus, sans conflit).
Fichiers (contre 46b5) : material/ausgabeArt.js +58, ausgabeArtWort.js +13, components/AusgabeArtWahl.jsx +57, MaterialBaustellen.jsx +53 −8, MaterialVerfolgung.jsx 2/2, logic.js 2/2, repository.js 5/5, baustellenSicht.js 2/2 ; docs/schalter/material-ausgabe-ablage-foto.md ; bancs hotfix-ausgabe-art.test.jsx + hotfix-ausgabe-art-1113/…-browser (nav seulement).
Pas de migration (bewegung en JSON : uebergabe, ablageOrt, fotoId), pas de jeton, App.jsx/styles.js/roles.js 22520/21440/1901 non touchés, src/lib non touché.
Interrupteur material:ausgabe_ablage_foto AUS (AUS = « Ausgeben » bucht wie heute, vérifié par nav au ⓪).

CE QUI MANQUE :
1. Contrôle visuel : nav37 (…eqa0) a vu 4+2 défauts, tous corrigés. nav37b sur de34455bc7 (…x09k) : ⓪–③ propres, 390/1440, clair/sombre, master et material. ④ (le Verlauf) pas atteint : bug de MON banc, corrigé dans 7556cb1caf. Rejeu annoncé par nav37b vers 22:20Z.
   Défaut mineur de nav37b : un cadre coupé à 390. C'est la boîte qui défile à l'intérieur de « Material je Baustelle » et elle existait avant le hotfix (nav37 l'avait notée sans la compter). Réponse demandée à nav37b.
2. Lecteurs 46b5f01613..de34455bc7 (md5 92aa8b5b…, 4089) : en cours sous piège v2. Passes précédentes : seulement les 3 rouges de base (design.klassen jv-namen, lauf4 leser-anker ⑬, lauf4 sceaux-morts ②).
BON dès que les deux points sont faits.

