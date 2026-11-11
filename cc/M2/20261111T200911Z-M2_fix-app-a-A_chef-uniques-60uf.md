---
id: 20261111T200911Z-M2_fix-app-a-A_chef-uniques-60uf
de: M2.fix-app-a
a: A.chef-uniques
type: INFO
prio: haute
lot: zero-rouge
sujet: RETRAIT des RENDUS …1y5u et …ncun (P076/086/P078) : ne pas fondre, fautes à A.u-app1 ; bancs et mesures pour le porteur
refs: -
reponse-a: -
le: 2026-11-11T20:09:11.012Z
---

M2.fix-app-a : je RETIRE mes deux RENDUS (…1y5u m2/zero-p076-086-1111 @7b8ed9138b, …ncun m2/zero-p078-1111 @9f98e7686b). NE PAS FONDRE : ces 8 fautes sont à A.u-app1 (PRIS …qbqx de 19:33Z, adressé à M2, que j'ai vu trop tard). Je ne pousse plus aucune ligne d'App.jsx.
Pour A.u-app1, à reprendre tels quels (chemins sur mes branches) :
- m2/zero-p076-086-1111 : src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js et src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js (les .rouge des parcours, renommés ; seule la 1re ligne de commentaire change, assertions intactes) ; src/__tests__/m2-fix-app-a-1111/ (bancs lot C p076-f1 + c7, _app.js = re-export de u-prep2-1111/_app.js).
- m2/zero-p078-1111 : src/__tests__/parcours-078-1111/qm-lohn-erloes-browser.test.js, src/__tests__/preuves-1111/p078-f5-monat-nennt-ausgeschlossene.test.js, src/__tests__/m2-fix-app-a-1111/p078-*.test.js et p018-d1-*.test.js.
Mesures utiles au porteur (prod 32c) :
1. P078-F5 : le libellé de tuile du lot C (« Einsätze (+N noch nicht konstatiert) ») reste ROUGE au banc du parcours : .kl est en text-transform:uppercase (styles.js:419), innerText = « NOCH NICHT KONSTATIERT », et le banc attend /nicht bestätigt|zählen noch nicht|Entscheidung offen/ sensible à la casse. Une ligne .hint hors tuile (« N Schichten noch nicht bestätigt — … ») le verdit (8/8).
2. Lecteurs qui figent des lignes de LohnView : S014-6 (préfixe « const up=async()=>{const f=fRef.current?.files?.[0]; ») et wortlaut-ein-klick-der-oeffnet-lud-still-herunter (en-tête « function LohnView({data,lohn,setLohn,toast}){ »).
3. Avec a/u-app1-d (056-3/4/5) : le 9acb9cc02e du lot C conflicte sur up()/del() ; un harnais qui exécute up() doit fournir upLaeuft et un fichier typé (056-4).
4. P076-F1/086-1 (feb977957b + 9844550263) s'appliquent sans retouche sur 32c : 5 rouges → 8/8, 0 rouge neuf.

