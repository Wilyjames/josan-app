# MA-1 · Meine Arbeit : tableau des écrans et des gestes

Branche `c4/ma-arbeit-1223` @ 7b837fe67ec, base 630a1ddafe2 (h96e). Vraie app compilée, monde inventé, 23.12., de 11:10 à 12:30.
Images : `inventaire/ma1/lot1-avant-apres-360.jpg` (avant / après à 360, noms inventés).

**D'où vient la liste :** `scripts/ma-arbeit-1223/inventar.mjs` la calcule depuis le code. Anmeldung : 16 gestes. Heute : 44 gestes, 75 repères. Plan : 50 gestes, 29 repères. Team : 61 gestes, 41 repères. Beaucoup ne se montrent que dans un cas précis : ceux que je n'ai pas vus sont écrits MANQUE plus bas.

**Lecture :** FAIT = ouvert, corrigé s'il le fallait, revu après, et rien ne reste ouvert. MANQUE = il reste ce qui est écrit. « CSS » : chaque écran a été mesuré aux largeurs notées sous le tableau ; tant que CSS-TELEFON n'a pas passé sur ces points, l'écran entier reste MANQUE.
**Personnes :** Schicht aujourd'hui (2), aucune cette semaine, nuit avec Unterkunft, conducteur avec véhicule et Tank, Ersatz, Schicht changée, Teamleiter, compte neuf.

## Écrans

| Écran | Ouvert à 360 | Juste ? | Compréhensible ? | Rapide ? | Console | CSS aux sept largeurs | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|---|---|---|---|
| Anmeldung | 12:09 | oui | oui | 0,5 s | 0 | 360 seulement ; tous les boutons font 44 | aucun | image | MANQUE : six largeurs |
| Passwort vergessen (P6) | 12:14 | sur la base, envoi impossible = « nur die Verbindung fehlt » | oui avec P6 | oui | 0 | 360 seulement | corrigé par P6 (aa630191bed), **vérifié** réuni avec ma branche : demandé, limite atteinte, pas parti disent vrai et quoi faire | trois messages relus | FAIT à 360, MANQUE ailleurs |
| Ouverture (arrive sur Plan) | 11:52 | oui | oui | processeur ×4 : prochaine Schicht à 0,8 s, Plan à 3,1 s | 403 à chaque ouverture → 0 | mesuré | un Mitarbeiter demandait la liste du bureau `bautagebuch_liste` → 43c10c48925 | 27 passages, 0 refus | MANQUE : 3,1 s au lieu de 3 ; premier chargement en 4G environ 9 s |
| Heute | 11:52 | voir défauts 1 à 9 | oui | 2,6 s la première fois, 1,2 à 1,7 s ensuite | 0 | mesuré | défauts 1 à 9 | image et banc | MANQUE : CSS |
| Plan, semaine | 11:52 | voir 6, 10, 11 | oui | 0,3 à 0,4 s | 0 | mesuré | défauts 6, 10, 11 | image et banc | MANQUE : CSS |
| Semaine vide, compte neuf | 12:26 | oui | oui (« KW 52 · keine Einsätze ») | oui | 0 | 360 | aucun | image | MANQUE : six largeurs |
| Schicht ouverte | 11:54 | oui | oui | 0,3 s | 0 | 360 | « Treffpunkt » écrit deux fois → b0fb348bb10 | relu | MANQUE : CSS, autres largeurs |
| Nuit après minuit | 12:12 | la Schicht en cours s'appelait « bestätigt » | oui | oui | 0 | 360 | 11 → b0fb348bb10 | image | FAIT à 360, MANQUE ailleurs |
| Team | 12:08 | « Alles erledigt » alors que le Plan attend | oui | 0,9 à 1,2 s, puis 0,4 à 0,5 s | 0 | mesuré | 12 → 43c10c48925 | relu | MANQUE : CSS |
| Teamleiter : Heute, Plan, Schicht | 12:26 | la question « Ich komme? » au conducteur | la partie « Zeiterfassung — mein Team » parle de Lohn-Monat, LNW-Vorbereitung, Befund | oui | 0 | mesuré | 13 → 77d34f939b4 | banc ; pas revu à l'écran | MANQUE : les mots de la Zeiterfassung, voir « Reste » |

**Largeurs mesurées par script** (Heute, Plan, Team) : 320, 390, 414 avec trois personnes ; 360 avec neuf ; 768, 1024, 1440 avec trois. Aucune page plus large que l'écran, 0 erreur. Certaines photos de Heute sont parties trop tôt : ses chiffres CSS sont à refaire. Mode sombre : pas essayé.

## Gestes

« Base » = l'écriture est arrivée dans la base du banc.

| Geste | Essayé à | Ce qui se passe | État |
|---|---|---|---|
| Schicht bestätigen (Plan) | 12:06 | écrit, la pastille baisse | FAIT |
| Wochenplan bestätigen | 12:06 | « Alle offenen Schichten bestätigt ✓ » | FAIT |
| Noch unsicher | 12:06 | « Als unsicher gespeichert » | FAIT |
| Ablehnen, avec raison | 11:54 | écrit ; Heute, Plan et pastille passent de 3 à 2 (avant : 3) ; la carte garde ses heures | FAIT, corrigé |
| Kann nicht (Schicht confirmée) | 11:57 | « Absage gemeldet 06:00 · die Einsatzleitung plant um » reste sur la carte (avant : rien) | FAIT, corrigé |
| Autre semaine : « KW 53: 4 Schichten warten auf deine Antwort » | 11:54 | ouvre la semaine | FAIT, nouveau |
| Demande d'Ersatz : cloche, « Öffnen » | 12:12 | la bonne Schicht s'ouvre avec les trois réponses | FAIT |
| Vor Ort depuis Plan, Heute et Team | 11:54 | les trois écrans disent la même chose (avant : redemandé) | FAIT, corrigé |
| Unterwegs, Feierabend | 11:30 et 12:14 | écrit ; refusé si « Vor Ort » a été posé par le Teamleiter : la phrase dit maintenant quoi toucher | FAIT ; la phrase vérifiée au banc seulement |
| Problem melden, envoyé | 12:12 | « Problem gemeldet — Einsatzleitung & Cockpit sind informiert » | FAIT |
| PSA bestätigen depuis Heute | 12:28 | la bonne partie s'ouvre, écrit, la tâche disparaît | FAIT |
| Message à la Disposition | 12:28 | « Gesendet (Allgemein) » | FAIT |
| Heute : 28 boutons touchés un à un | 12:02 | chacun ouvre quelque chose ; Route part vers la carte (bloquée au banc) | FAIT |
| Team : 22 boutons touchés un à un | 12:08 | chacun ouvre quelque chose | FAIT |
| Fahrt : Ich komme, Kann nicht mitfahren | 11:30 | écrit ; mais la cloche du conducteur « kommt mit » reste (refus du serveur) | MANQUE, voir « Reste » |
| Wecker laden, Push aufs Handy | 12:06 | fichier chargé ; Push ouvert, pas activé | MANQUE : Push |
| Notfall | 12:06 | ouvert ; Standort pas envoyé | MANQUE |
| Abweichung melden, Verhinderung, Rückfrage | 12:02 | ouverts, pas envoyés | MANQUE |
| Erinnerung et « Alle als gelesen » dans la cloche | | pas essayé | MANQUE |
| Entzogene Schicht, Schicht changée à reconfirmer | | pas essayé (la Schicht changée est affichée, sa confirmation reste valable) | MANQUE |
| Teamleiter : anwesend / abwesend, Zeiten speichern | | vu, pas touché | MANQUE |
| Zeiten erfassen, LN hochladen | | ouverts, pas envoyés | MANQUE |
| Team : Mein Status, Archiv, Suche, Tausch, Anhang, Sprache | | pas essayé | MANQUE |

## Les défauts

| # | Ce que lisait le Mitarbeiter | Maintenant |
|---|---|---|
| 1 | « Vor Ort » dit dans Plan, et Heute redemande « Ich bin vor Ort » | un seul état pour Heute, Plan et Team |
| 2 | un Nachweis encore valable « ist abgelaufen » | « läuft bald ab » |
| 3 | « Alles unterschrieben » sans aucun document | rien n'est dit |
| 4 | « Treffpunkt: Treffpunkt Musterstadt » | « Treffpunkt: Musterstadt » |
| 5 | « Arbeitsstand: Real festgestellt » | « Aus deinem echten Plan » |
| 6 | une Schicht refusée comptait encore « à confirmer » | elle ne compte plus |
| 7 | « Ich komme? bis heute Abend » pour une voiture de 07:00 | « bis 07:00 » |
| 8 | « 2026-12-23 » dans deux questions | « 23.12.2026 » |
| 9 | une erreur 403 à chaque ouverture | plus aucune |
| 10 | pastille rouge 4 sur Plan, rien à confirmer à l'écran | la semaine et le nombre, à toucher |
| 11 | « Kann nicht » sans trace ; nuit en cours « bestätigt » | trace visible ; « läuft · bestätigt » |
| 12 | Team : « Alles erledigt · Nichts offen für dich » avec 4 réponses en attente | « Alles erledigt im Team · Deine Schichten bestätigst du im Plan. » |
| 13 | le conducteur recevait « Ich komme? » sans bouton pour répondre : tâche sans fin | la question ne va qu'aux passagers |

## Reste

1. **Fahrt, à décider (COORD4) :** quand un passager se retire, le serveur refuse d'enlever sa cloche « kommt mit » chez le conducteur, qui lit donc les deux. Il faudrait lui permettre d'enlever la cloche qu'il a lui-même envoyée. Cela touche un droit : pas fait.
2. **Teamleiter, à décider :** la Zeiterfassung montre des phrases du bureau (« Lohn-Monat », « LNW-Vorbereitung »). Écran voisin de la paie et déjà touché par A2 : pas modifié.
3. **« Feierabend » manque sur Heute** ; il faut passer par Plan. Proposition, pas fait.
4. **Heute compte 4 Schichten, Plan 3** la même semaine : Heute compte une Schicht passée jamais confirmée. Pas fait.
5. **Premier chargement :** environ 7 Mo compressés, dont un paquet de 2,8 Mo qui sert surtout le bureau. À C2-VITESSE.
6. **Lectures lentes :** pour la personne testée, `state:ln` ne contient que ses Schichten ; ouverture 290 Ko, Heute 43 Ko. `state:ln` et la Durchführung partent deux fois. Le temps du serveur en production n'est pas mesuré ici.
7. **Pour CSS-TELEFON :** initiales trop pâles et à 11 ; « Antrag » vert à 2,5 ; « Dringend », « Später » à 11,5 ; noms coupés dans « Diese Woche » ; « Treffpu… » sur une carte passée ; « Nachrich… » dans le champ du chat ; « Noch unsicher » sur deux lignes ; « PSA & Sicherheit » sans signe qu'on peut l'ouvrir ; « Kann nicht mitfahren » déborde ; « Guten Morgen, Nele » sur deux lignes dans Team.
