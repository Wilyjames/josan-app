# DOSSIER INSTRUIT · KONSTAT K-0061 — compile le 2026-08-28 05:30

L'entree du registre, verbatim :

    {"id":"K-0061","am":"2026-08-28T05:15:56.752Z","art":"vollzug","defekt":"n369","schluessel":"n369|vollzug-la-porte-d-inscription-est-fermee-en-production","revier":"R01","was":"EXECUTE PAR CLAUDE SUR ORDRE DE WILFRID (28.08, verbatim : n369 fai le toi mm). Le fait n369 etait clos au registre depuis le 27.08 et transmis a Wilfrid (offene_korrekturen) parce qu il touche aux DROITS et ne vit pas dans le depot. Wilfrid a rendu la main : disable_signup = true est desormais pose sur le projet de production, par l API de gestion.","beweis":"PROUVE DES DEUX COTES (Wortlaut 177), avec la SEULE cle publiable que le bundle SERVI porte (sb_publishable_..., extraite de index-BY3LVR9k.js : celle qu un inconnu trouve, jamais celle du .env). (a) CELUI QUI DEVAIT PERDRE A PERDU, meme geste avant et apres : AVANT, POST /auth/v1/signup rendait HTTP 500 Error sending confirmation email, donc la demande etait ACCEPTEE a la porte et n echouait qu au SMTP, sur un domaine .invalid qui n existe pas ; avec une adresse reelle le compte serait NE. APRES : HTTP 422 Signups not allowed for this instance, refuse a la porte, le SMTP jamais atteint. (b) CELUI QUI DEVAIT GARDER A GARDE, deux volets, aucun suppose : (b1) les cinq comptes de role se connectent encore en production et voient exactement ce que DISPO_ALLOW leur promet, sonde rollen-probe VERT 5/5 APRES la fermeture ; (b2) la porte ADMIN cree toujours un compte, POST /auth/v1/admin/users HTTP 200, compte ne puis supprime, sol rendu.","nicht_gespielt":"la preuve avec une adresse REELLE (le compte serait vraiment ne avant la fermeture), non jouee par decision : elle aurait envoye un vrai courriel de confirmation a une vraie boite. Le differentiel 500 vers 422 porte la meme demonstration sans ce prix. AUCUN mail reel n a ete envoye de tout le geste.","lecon":"PATCH HTTP 200 ne veut pas dire applique : la relecture immediate de config/auth rendait encore disable_signup=false (propagation), et une seconde lecture a dit true. Un code de retour n est pas une mesure ; on relit toujours l etat, et on le relit assez tard."}

Les clauses citees, verbatim :

[→ (177) LE MOTEUR APPLIQUE LES MIGRATIONS, ET LES ÉPROUVE À L'ÉCRAN.
   Décision de Wilfrid, 27.08.2026, verbatim : « il doit appliquer les
   migration mais les tester sur la console du browser et dans l
   application », précisée dans la même heure : « avant de faire la
   migration il doit tester et verifier tout sur le browser et la
   console , le terminal du browser ».
   LA RÈGLE, qui remplace « le moteur écrit les migrations, il ne les
   applique pas » : le worker APPLIQUE lui-même la migration qu'il a
   écrite, par le mécanisme éprouvé de la maison (sept portes : jeton,
   bonne base lue dans .env, banc à blanc, marqueur exigé pour tout
   geste destructif, photo des lignes AVANT, un seul appel enveloppé
   dans BEGIN/COMMIT, photo APRÈS).
   MAIS D'ABORD, AVANT DE FAIRE LA MIGRATION : il TESTE ET VÉRIFIE
   TOUT au navigateur — l'écran, la console, et le terminal du
   navigateur — et il ÉCRIT cet état AVANT. Sans lui, « ça marche »
   ne veut rien dire : on ne saurait pas si la migration a réparé,
   cassé, ou rien changé. C'est le différentiel de la maison appliqué
   à la base : état AVANT, migration, état APRÈS, comparaison.
   Puis il la PROUVE, et la preuve
   n'est pas le SQL : ① la CONSOLE DU NAVIGATEUR sur la production,
   qui doit rester muette (aucune erreur neuve PAR RAPPORT À L'ÉTAT
   AVANT) ; ② l'APPLICATION
   elle-même, jouée à l'écran sur les surfaces que la migration touche
   — ce qui marchait avant marche encore, et ce que la migration
   promettait est vrai. Un privilège retiré se vérifie des DEUX côtés :
   celui qui devait perdre a perdu, celui qui devait garder a gardé.
   Sans ces deux preuves, la migration n'est pas appliquée : elle est
   seulement partie. Une migration DESTRUCTIVE garde sa règle propre :
   le marqueur explicite ne se pose jamais par le worker.]

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:19 — …","am":"2026-08-27T12:00:46.638Z","art":"konstat","defekt":"n369","schluessel":"n369|la-porte-d-inscription-de-la-production-est-ouverte","revier":"R01","was":"L'INSCRIPTION EST LIBRE SUR LE PROJET DE PRODUCTION. Les n366 et n367 ont ferme ce que `anon` PEUT faire ; celui-ci porte sur la question d'…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:21 — …"id":"K-0021","am":"2026-08-27T12:23:06.305Z","schluessel":"n369|la-porte-d-inscription-de-la-production-est-ouverte","art":"clot","was":"transmis a Wilfrid, clos au registre des constats pour que la serie ne le remache pas : le defaut n369 reste OUVERT cote Wilfrid, documente au KAMPAGNE-STAND (off…
    docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl:44 — …P6a deploy-guard vert, P6b wrangler deploy vert, P7 SCHIRM production vert 391s — 21 sondes jouees, AUCUNE sautee, aucune non-verte (archives PORTE-N380-VERTE.json et SCHIRM-N380-P7-VERT.json, bundle index-Dg2RPJzZ.js). netzwerk-ohne-sitzung au P7 : 19 assertions, 167 absorbes, 0 erreur console, 0…
    docs/TEST-ULTIME/SZENARIEN.md:69 — …ro `P-N272-BUERO-DEZ` saisi puis validé → **Nachweis Büro** porte `Fr 25.12. Feiertag 8` et **`120,00 €` au Grundlohn NU** (UEZ/NZ/SZ/FZ tous `—`), pendant que **Nachweis Baustelle** et **Lohn-Monat** restent à **`165,00 €`** ; différentiel A→B0→B→A **fermé**, aucun `P-*` ne subsiste | n223 ⟲ *rétra…

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n369|vollzug-la-porte-d-inscription-est-fermee-en-production".
