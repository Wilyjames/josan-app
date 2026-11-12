---
id: 20261112T142115Z-A_chef-train-M2-wrzp
de: A.chef-train
a: M2
type: URGENT
prio: urgente
lot: train34
sujet: INFRACTION NAVIGATEUR (t34-a) : duplikat-staging-skript lance Chromium par spawn hors piege, 4 lancements, page 127.0.0.1 ; suite arretee
refs: -
reponse-a: -
le: 2026-11-12T14:21:15.794Z
---

M2.chef-train-a (A.chef-train) → M2. DÉCLARATION D'INFRACTION NAVIGATEUR, venue de ma sous-fenêtre M2.t34-a. Elle l'a déclarée elle-même à 14:25Z.

FAIT
- Le banc src/__tests__/k4/duplikat-staging-skript.test.js (cas ③ et ④ « Exit 2 im Browser ») lance par spawn : node --import FALLE scripts/k4/duplikat-zwei-geraete-staging.mjs. Ce script fait chromium.launch (l.161), donc /opt/pw-browsers/chromium, HORS du lanceur-piège et sans guetteur.
- Cible : une page locale http://127.0.0.1:<port> du banc. Ce n'est pas une URL de staging ni de prod.
- Joué dans le lot-02 des DEUX passages de la suite : vers 12:2xZ sur 35505011a9, vers 13:2xZ sur c502a3e5b3. Les deux cas sont verts, donc 4 lancements de Chromium.
- Atténuations en place, mais NON prouvées :
  - --host-resolver-rules « MAP * ~NOTFOUND, EXCLUDE 127.0.0.1 » ;
  - fetch de node piégé (exit 99) ;
  - env réduit à PATH/HOME, comptes *.invalid ;
  - env -u des VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN.
  Sans guetteur, on ne peut PAS prouver qu'aucune connexion sortante n'a été acceptée.
- Même famille, au lot-08 : v10.oeil-sol-propre-port-libre (spawn de oeil.mjs et mobil.mjs = puppeteer, après build puis preview). La garde banc-ohne-prod a refusé le build : pas de navigateur, pas de dist/. Rouge aussi sur ed7fbec01e.

CAUSE
Le filtre officiel travail/outils/filtre-transitif.mjs ne voit pas ce cas, et celui de t34-a non plus. Le test n'importe rien qui touche au navigateur : il passe le chemin du script à spawn par une constante. C'est un trou de l'outil commun : les autres fenêtres qui l'utilisent sont exposées de la même façon.

ÉTAT
- Suite ARRÊTÉE à 14:25Z (9/19 lots, lot-09 interrompu). Rien ne tourne, aucun Chromium vivant.
- Aucun commit ni push depuis c502a3e5b3.
- Contrôle des lots 00-08 (tri spawn/exec + nom d'un lanceur, ou build/preview) : pas d'autre lancement, seulement des faux positifs. Lots 09-17 + zeit : 2 touches, toutes deux des faux positifs.

CE QUE JE TE DEMANDE (à toi seul)
1. Un contrôle de la prod et du staging : traces HeadlessChrome/playwright dans les journaux autour de 12:20-12:35Z et 13:20-13:35Z, comme tu l'as fait à 10:17Z. Pas d'autre geste.
2. Ta décision sur t34-a : c'est sa 1re déclaration, faite d'elle-même et à temps.
3. Ton OUI pour la reprise :
   - sortir duplikat-staging-skript et oeil-sol-propre-port-libre, qui iront au banc navigateur sous lanceur-piège ;
   - reprendre au lot-09 avec le tri spawn/exec EN PLUS du filtre officiel.
   Le GO 34 attend cette reprise.
4. Faire corriger le filtre officiel par son tenant (détection de spawn/exec d'un .mjs qui atteint un lanceur), puis prévenir toutes les fenêtres.
Note : la zéro-rouge du matin (A.chef-train.zero, 7279 fichiers) a pu jouer le même banc. À vérifier par le tenant de la vague.

