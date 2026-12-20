# Planspiel — inventaire de la maquette (E8, généré)

Généré par `scripts/planspiel-1218/maquette-inventar.py` (ne pas éditer). Classement d'après ÉTUDE-3 §A.5, A.6, D.8.

**325 endroits** dans 34 fichiers : inventé 247, chiffre en dur 45, figé (date de copie) 20, minuterie / hasard 8, figé (copie du 13.12.) 2, figé (relevé) 1, figé (généré) 1, figé (relevé V23) 1.

Endroits dans `host/**` ou `docs/planspiel-1215/**` (chez PLANSPIEL, à son accord) : **320** dans 31 fichiers.

## Par fichier

| Fichier | Endroits | Ce que c'est | Remplaçant | Vraie source déjà là ? |
|---|---:|---|---|---|
| `docs/planspiel-1215/katalog-1213.json` | 1 | copie du catalogue du 13.12. | lesen/ablaeufeV2_1216.gen.json / zwilling_katalog_stand lu | oui |
| `docs/planspiel-1215/zahlen-register.json` | 1 | registre des chiffres du 13.12. | lecteurs O3 (gares) / « nicht gelesen » | en partie |
| `docs/planspiel-1215/element-motor.json` | 1 | relevé élément → code | lesen/innen/zuordnung.gen.json (élément → lecteur) | oui |
| `docs/planspiel-1215/stadt.json` | 1 | profils de la ville (généré) | lesen/innen/profil/** (intérieur des 16 profils) | oui |
| `docs/planspiel-1215/adapter.js` | 1 | adaptateur du monde factice fixe | lecteurs lesen/** (contrat innen) | oui |
| `docs/planspiel-1215/daten.json` | 1 | Übungswelt (chaîne, 3 Baustellen, Abläufe, signaux) | lectures réelles (gares O3, projets, dossiers) + quartiers V2 (E5) | en partie |
| `docs/planspiel-1215/plan/p1-daten.js` | 3 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p1a-korrektur.js` | 4 | corrections de texte à la main du 15.12. | phrase lue (catalogue, carte des clés) ou description sans quantité | oui |
| `docs/planspiel-1215/plan/p1b-app.js` | 8 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p2-motor.js` | 3 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p3-karte.js` | 2 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p4-blatt.js` | 4 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p5-spiel.js` | 3 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/plan/p6-seite.js` | 2 | plan de la ville (arcs, histoires sur l'Übungswelt) | arcs des relations réelles ; histoires rejouées depuis le fil E3 | non (E3) |
| `docs/planspiel-1215/stadt/kern.js` | 1 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/mitarbeiter-app.json` | 1 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/motor-echt.gen.js` | 2 | copie des fonctions pures du 15.12. | modules purs de l'app importés par les lecteurs | oui |
| `docs/planspiel-1215/stadt/motor-kern.json` | 4 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/motor-netz.json` | 1 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/motor-zeit.json` | 6 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-kern.js` | 29 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-kette.js` | 33 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-netz.js` | 22 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-stell.js` | 1 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-wechsel.js` | 2 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `docs/planspiel-1215/stadt/schicht-zeit.js` | 26 | calendrier figé « KW 51 = jetzt » | heute réel passé par l'hôte (lesen/innen/kw.js) | oui |
| `docs/planspiel-1215/stadt/schluessel.gen.json` | 1 | clés lues le 15.12. | schalterAn / carte des clés lue | oui (déjà dans l'app) |
| `docs/planspiel-1215/stadt/signale-app.json` | 1 | couches figées de l'ancienne ville 3D (phrases, entités inventées) | un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen » | non (E5) |
| `src/modules/planspiel1215/host/appDaten.jsx` | 3 | relecture des dossiers toutes les 60 s | pouls E1/E2 (sonnette app_state_rt, regroupé 2 s) ; 60 s = filet seulement | oui (E1/E2 lancés) |
| `src/modules/planspiel1215/host/planspiel.gen.js` | 151 | ville générée (app-bauen.mjs) : embarque daten.json, stadt/schicht-*.js, katalog-1213, motor-echt | lecteurs innen (lesen/innen/zuordnung.gen.json) + quartiers E5 (PLANSPIEL-2) + fil E3 ; sinon « nicht gelesen » | en partie (1 327 éléments servis par un lecteur innen) |
| `src/modules/planspiel1215/host/quellenLeser.js` | 1 | hôte (lit la maquette à l'affichage) | PL.appLeben() / lecteurs innen | en partie |
| `src/modules/planspiel1215/lesen/fiche.gen.json` | 1 | relevé figé V23 des fiches (nettoyé par hilfe/ficheSaeubern.js) | lecteur innen de l'élément (zuordnung.gen.json), clé planspiel:ohne_maquette_1218 | oui pour 1 327 / 1 412 |
| `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx` | 1 | couche V2E « Baustellen A·B·C (erfunden) » (hors Planspiel) | verdicts réels anschlussLesen (concept:v2_echte_daten_1217) | oui (clé AUS) |
| `src/modules/v2/ansicht/tranche172.js` | 3 | données de la tranche 17.2 inventées (hors Planspiel) | anschlussLesen | oui (clé AUS) |

## Endroit par endroit

| fichier:ligne | Nature | Extrait |
|---|---|---|
| `docs/planspiel-1215/katalog-1213.json` | figé (copie du 13.12.) | 1 535 lignes du catalogue copiées le 13.12. (fiches de ligne, p4-blatt.js) |
| `docs/planspiel-1215/zahlen-register.json` | figé (copie du 13.12.) | 84 chiffres « d'or » du registre 1215 |
| `docs/planspiel-1215/element-motor.json` | figé (relevé) | éléments → fichier/fonction de l'app au moment du relevé |
| `docs/planspiel-1215/stadt.json` | figé (généré) | rôles, objectifs, « last » des profils (stadt-daten.mjs) |
| `docs/planspiel-1215/adapter.js:18` | chiffre en dur | // Katalog 1213 (1535 Zeilen, Wortlaut der Seed-Datei) : facultatif, la page marche sans lui |
| `docs/planspiel-1215/daten.json:1` | inventé | s/planspiel-1215/zahlen.mjs — monde factice fixe (erfunden), calculé par stundenKette.js#ketteSumme ; ne pas éditer à la |
| `docs/planspiel-1215/plan/p1-daten.js:143` | chiffre en dur | n", name: "Netz der Abläufe", kurz: "53 Abläufe · 17 Funktionen", wer: "beide", satz: "Jeder Ablauf ist ein fester Weg m |
| `docs/planspiel-1215/plan/p1-daten.js:144` | chiffre en dur | id: "kat", typ: "boden", name: "Katalog", kurz: "1535 Zeilen: wer bekommt was", wer: "zwilling", satz: "Der Katalog ist  |
| `docs/planspiel-1215/plan/p1-daten.js:316` | inventé | "; } else { o.name = `Baustelle ${b}`; o.kurz = "(erfunden)"; } });   // HOTFIX 16.12 : dans l'app, jamais un chantier i |
| `docs/planspiel-1215/plan/p1a-korrektur.js:35` | inventé | icht bis zum Ende der Kette gekommen sind. In der Übungswelt: 69 Std.", quelle: "src/lib/hotfixPruefenStattVerlust1215.j |
| `docs/planspiel-1215/plan/p1a-korrektur.js:36` | inventé | mit dem Fuß „X Std. unter dem Soll von …“. In der Übungswelt: Bestätigt, 69 Std. unter dem Ziel.", quelle: "src/modules/ |
| `docs/planspiel-1215/plan/p1a-korrektur.js:38` | inventé | n der App: „Sonderfälle mit Handlungsbedarf“. Die Übungswelt hat keine Fallliste: „nicht gelesen“, keine falsche Null.", |
| `docs/planspiel-1215/plan/p1a-korrektur.js:50` | chiffre en dur | "kat.art.aktion": { satz: "Aktion: 765 Zeilen des Katalogs haben diese Farbe. Ihre Stufe ist der eigene Wert der Zeile;  |
| `docs/planspiel-1215/plan/p1b-app.js:16` | inventé | tellen? [ABC]\b/g, "Viertel der Baustellen"], [/\bBaustellen A · B · C\b/g, "Projekte der Woche"], [/\bBaustellen? [ABC] |
| `docs/planspiel-1215/plan/p1b-app.js:80` | inventé | // une phrase de l'Übungswelt (chiffres inventés) n'a rien à faire dans l'app |
| `docs/planspiel-1215/plan/p1b-app.js:81` | inventé | ([.!?])\s+/g, "$1\n").split("\n").filter((x) => !/Übungswelt¦\(erfunden\)/.test(x)).join(" ") : s); |
| `docs/planspiel-1215/plan/p1b-app.js:85` | inventé | const VB = [...(window.PL_VERBOTEN ¦¦ []), "Übungswelt", "\\(erfunden\\)"].map((x) => { const m = typeof x === "string"  |
| `docs/planspiel-1215/plan/p1b-app.js:115` | inventé | fiche lue (O7), passée au crible : sans phrase d'Übungswelt, avec les mots de l'app |
| `docs/planspiel-1215/plan/p1b-app.js:148` | inventé | vrai projet de la semaine (Leitstand) ; jamais « Baustelle A/B/C » |
| `docs/planspiel-1215/plan/p1b-app.js:207` | inventé | // l'Übungswelt. Gare non mesurée (ou Regelkreis non lu) → grise ; pas de goulot mesuré → pas d'anneau rouge. |
| `docs/planspiel-1215/plan/p1b-app.js:218` | inventé | Was läuft? »), jamais les dossiers inventés de l'Übungswelt. |
| `docs/planspiel-1215/plan/p2-motor.js:106` | inventé | g.nr, g.gemessen ? { stunden: g.stunden, quelle: "Übungswelt", stand: "2026-12-14T05:30:00+01:00" } : {}])) }; }); |
| `docs/planspiel-1215/plan/p2-motor.js:163` | figé (date de copie) | E.kette.mitSollEngpass(k, soll), aus: [], jetzt: "2026-12-14T06:00:00.000Z" }); |
| `docs/planspiel-1215/plan/p2-motor.js:164` | figé (date de copie) | === "vorschlag") z = E.regelschleife.starten(z, "2026-12-14T06:10:00.000Z"); |
| `docs/planspiel-1215/plan/p3-karte.js:24` | inventé | (conditions) ne montrent jamais l'« offen » de l'Übungswelt : la file du Kompass n'est |
| `docs/planspiel-1215/plan/p3-karte.js:375` | inventé | && !zwN) { if (bst !== "B") return null; name = "Baustellen A · B · C"; } Z.push(["(erfunden)", "z-leise"]); } |
| `docs/planspiel-1215/plan/p4-blatt.js:76` | inventé | sh(`<p class="pl-hinweis">Erfundene Baustelle der Übungswelt.</p>`, bewohnerFaecher(id)); } |
| `docs/planspiel-1215/plan/p4-blatt.js:120` | inventé | e ist ein Dossier, das dort wartet. Beispiele der Übungswelt (erfunden).</p>`); |
| `docs/planspiel-1215/plan/p4-blatt.js:170` | chiffre en dur | T.push(fach("nz2", "Die 17 Funktionen", A.funktionen().length, `<div class="pl-liste">${A.funktionen().map((f) => zeile( |
| `docs/planspiel-1215/plan/p4-blatt.js:214` | inventé | is">Gerechnet mit den Funktionen der App, auf der Übungswelt (erfunden).</p>`; } |
| `docs/planspiel-1215/plan/p5-spiel.js:236` | inventé | {zuerst.map((x) => x[1]).join(" · ")}.` : "In der Übungswelt wartet bei dir gerade nichts.", licht: [id, ...zuerst.map(( |
| `docs/planspiel-1215/plan/p5-spiel.js:300` | minuterie / hasard | F.i, 1) < 0 && !wartet) { if (LAUF.dauer) timer = setTimeout(fertig, 3200); else fertig(); return; } |
| `docs/planspiel-1215/plan/p5-spiel.js:417` | inventé | } Dossiers`, `<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder Zug im Bild ist eines dieser Dossiers.</p |
| `docs/planspiel-1215/plan/p6-seite.js:39` | inventé | : dans l'app, les dossiers lus (jamais ceux de l'Übungswelt) |
| `docs/planspiel-1215/plan/p6-seite.js:188` | inventé | v>`).join("")}<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder kleine Zug steht vor dem Gebäude, bei dem |
| `docs/planspiel-1215/stadt/kern.js:162` | minuterie / hasard | e().lerp(b, i / 8); if (i > 0 && i < 8) { p.x += (Math.random() - 0.5) * 0.8; p.z += (Math.random() - 0.5) * 0.8; } pts. |
| `docs/planspiel-1215/stadt/mitarbeiter-app.json:2` | figé (date de copie) | Prüfung des Codes der App (Produktion 68cdb3a561, 15.12.2026): wer was vom Mitarbeiter bekommt und was an ihn geht. Jede |
| `docs/planspiel-1215/stadt/motor-echt.gen.js:1` | figé (date de copie) | scripts/planspiel-1215/motor-eingang.mjs), Stand 2026-12-15T14:34:17Z — ne pas éditer à la main. Le vrai code de l'app,  |
| `docs/planspiel-1215/stadt/motor-echt.gen.js:9125` | figé (date de copie) | stand: "2026-12-15T14:34:17Z", |
| `docs/planspiel-1215/stadt/motor-kern.json:1068` | inventé | "datei": "src/modules/zwillingRegler/leitstand/uebungswelt.js", |
| `docs/planspiel-1215/stadt/motor-kern.json:1069` | inventé | "funktion": "Übungswelt", |
| `docs/planspiel-1215/stadt/motor-kern.json:2789` | inventé | "datei": "src/modules/zwillingRegler/leitstand/uebungswelt.js", |
| `docs/planspiel-1215/stadt/motor-kern.json:2790` | inventé | "funktion": "Übungswelt (die Stadt als Regelstrecke)", |
| `docs/planspiel-1215/stadt/motor-netz.json:3906` | inventé | "funktion": "Übungswelt W11: Kästen A 15 · B 9 · C 9 Personen (gezählt, nie genannt)", |
| `docs/planspiel-1215/stadt/motor-zeit.json:390` | inventé | "datei": "src/modules/zwillingRegler/leitstand/uebungswelt.js", |
| `docs/planspiel-1215/stadt/motor-zeit.json:391` | inventé | "funktion": "uebungswelt · uebungsPorten · alsUebung (Modus „training“) · lib/tutorial/welt.js#auftragLesen", |
| `docs/planspiel-1215/stadt/motor-zeit.json:392` | inventé | "schirm": "Tutorial › Übungswelt (Regler im Übungsmodus)", |
| `docs/planspiel-1215/stadt/motor-zeit.json:607` | inventé | "datei": "src/modules/zwillingRegler/leitstand/uebungswelt.js", |
| `docs/planspiel-1215/stadt/motor-zeit.json:608` | inventé | "funktion": "uebungswelt · alsUebung (Modus „training“) · lib/impakt.js#abwesenheitsImpakt · lib/ketten/abwesenheit.js", |
| `docs/planspiel-1215/stadt/motor-zeit.json:609` | inventé | "schirm": "Tutorial › Übungswelt", |
| `docs/planspiel-1215/stadt/schicht-kern.js:5` | chiffre en dur | m, fünfte Schleife) · 7 Organ-Pavillons mit allen 184 Assistenten (Inventar 6) · die Störungswolke · |
| `docs/planspiel-1215/stadt/schicht-kern.js:7` | chiffre en dur | //  (1535 Zeilen, 11 Verteilregeln, Selbstständigkeit 1–5). |
| `docs/planspiel-1215/stadt/schicht-kern.js:9` | chiffre en dur | : erzeugt aus inventar/6-assistenten.md (Teil A, 184 Zeilen). |
| `docs/planspiel-1215/stadt/schicht-kern.js:13` | inventé | euerung","r":"/zwilling_regler"},{"id":"Z23","n":"Übungswelt","o":"SIM","s":"ja","a":"4","f":"src/modules/zwillingRegler |
| `docs/planspiel-1215/stadt/schicht-kern.js:45` | figé (date de copie) | // Anschlüsse : im Code geprüft (15.12.) — Statut ici = code, pas le concept (voir le rapport : stadt-daten.mjs à corrig |
| `docs/planspiel-1215/stadt/schicht-kern.js:58` | inventé | · q5t7/tempo.js", "Antworten und üben": "Josan · Übungswelt (Z23)", |
| `docs/planspiel-1215/stadt/schicht-kern.js:117` | chiffre en dur | rbeitsunfall: feste Liste (mig 20261213170000)", "76 Zeilen an cockpit", "betroffene_person: true", "zwilling_vertretung |
| `docs/planspiel-1215/stadt/schicht-kern.js:259` | chiffre en dur | z: "Der Kompass rechnet im Browser jedes Profils: 52 Regeln sind in der Produktion an (33 der Liste, 2 Schalter, 11 aus  |
| `docs/planspiel-1215/stadt/schicht-kern.js:281` | inventé | en sind und welche Ausnahmen eine Handlung haben. Übungswelt: ${K ? zahl(K.luecke) + " Std. fehlen" : "nicht gelesen"}.` |
| `docs/planspiel-1215/stadt/schicht-kern.js:292` | inventé | m Bahnhof, der Stunden verliert, zum Regler hoch. Übungswelt: ${K ? zahl(K.luecke) + " Std. Lücke" : "nicht gelesen"}, a |
| `docs/planspiel-1215/stadt/schicht-kern.js:329` | inventé | fakten: [["Fälle (Übungswelt)", d.faelle], ["Regel", d.regel], ["Bedingung", d.bed ¦¦ "keine"]], datei: "src/modules/zwi |
| `docs/planspiel-1215/stadt/schicht-kern.js:333` | inventé | on hat noch keine eigene Katalogzeile (wird nicht erfunden)"}.`}`, |
| `docs/planspiel-1215/stadt/schicht-kern.js:341` | chiffre en dur | , gruppe: "Katalog", zustand: "ok", zustandText: "1535 Zeilen", |
| `docs/planspiel-1215/stadt/schicht-kern.js:372` | inventé | hl(K.luecke) + " Std." : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-07", "Z-LEI-13"]], |
| `docs/planspiel-1215/stadt/schicht-kern.js:373` | inventé | rlust)} Std. verloren` : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-08", "Z-LEI-12"]], |
| `docs/planspiel-1215/stadt/schicht-kern.js:375` | inventé | elesen", "nm", "Ausnahmen mit einer Handlung: die Übungswelt hat keine Fallliste, darum „nicht gelesen“ — keine falsche  |
| `docs/planspiel-1215/stadt/schicht-kern.js:378` | inventé | eitstand/ausnahmen.js#zustandKacheln"], ["Welt", "Übungswelt (erfunden)"]], register: T_[4], datei: "src/modules/zwillin |
| `docs/planspiel-1215/stadt/schicht-kern.js:539` | inventé | W_ - 0.2, 0.42, (c, W, H) => text(c, "LEITSTAND · Übungswelt " + (A.welt ? A.welt().kw : ""), W / 2, H / 2, passend(c, " |
| `docs/planspiel-1215/stadt/schicht-kern.js:666` | chiffre en dur | // ===== 3 · Organ-Pavillons + 184 Assistenten ===== |
| `docs/planspiel-1215/stadt/schicht-kern.js:734` | inventé | gewicht: 800 }); text(c, "Regel · Profil · Fälle (Übungswelt)                         Fahrkarten = Optionen (Katalogzeil |
| `docs/planspiel-1215/stadt/schicht-kern.js:903` | chiffre en dur | ": [["E-0539", "11 Felder je Zeile"], ["E-0540", "91 Zeilen „von der Inhaberin gewählt“"], ["E-0542", "77 Quell-Module"] |
| `docs/planspiel-1215/stadt/schicht-kern.js:914` | chiffre en dur | "zw.tuerme": [["E-0638", "~90 Bausteine / 184 Zeilen in 7 Organen"]], |
| `docs/planspiel-1215/stadt/schicht-kern.js:974` | inventé | satz: `Hier wird Soll gegen Ist gelegt. Übungswelt: ${K ? zahl(K.luecke) + " Std. zu prüfen" : "nicht gemessen"}${g ? `, |
| `docs/planspiel-1215/stadt/schicht-kern.js:975` | inventé | ` : "—"], ["Tendenz", "nicht gemessen (eine Woche Übungswelt)"], ["Prognose", "Vorausblick (etape6/vorausblick.js) · hie |
| `docs/planspiel-1215/stadt/schicht-kern.js:982` | inventé | ruppe: "Regelkreis", zustand: "ok", zustandText: "Übungswelt", |
| `docs/planspiel-1215/stadt/schicht-kern.js:987` | inventé | st wird nie eingetippt: es kommt aus den Modulen. Übungswelt: ${gem} Glieder gemessen, ${ges} geschätzt, der Rest nicht  |
| `docs/planspiel-1215/stadt/schicht-kern.js:995` | inventé | icht). Die heutige Stufe kommt vom Server: in der Übungswelt nicht gelesen.", |
| `docs/planspiel-1215/stadt/schicht-kern.js:1070` | inventé | ) && W) out.push({ t: W.stand, text: `Messung der Übungswelt (${W.kw}).`, ids: ["ring.ist", ...mit("g")] }); |
| `docs/planspiel-1215/stadt/schicht-kern.js:1071` | inventé | t gemessen (zwilling_autonomie_messung ist in der Übungswelt leer).", ids: [id, "auto.verlauf"] }); |
| `docs/planspiel-1215/stadt/schicht-kette.js:6` | inventé | métier calculé ici : tout vient de l'adaptateur (Übungswelt, erfunden). |
| `docs/planspiel-1215/stadt/schicht-kette.js:154` | inventé | // ===== Baustellen (Übungswelt, erfunden) → Schichten nach g1 ===== |
| `docs/planspiel-1215/stadt/schicht-kette.js:165` | inventé | "klein">${pr ? std(pr.basis) : "nicht gelesen"} · erfunden</span>`, 2.6, 1.9, z + 0.6, { k: id, lod: 3, cls: "t" }); |
| `docs/planspiel-1215/stadt/schicht-kette.js:203` | inventé | // Sanduhr der Totzeit (in der Übungswelt nicht gemessen → grau) |
| `docs/planspiel-1215/stadt/schicht-kette.js:214` | inventé | Postamt : 9 Schalter = LN-Schritte (Stufen in der Übungswelt nicht gelesen → graue Lampen) |
| `docs/planspiel-1215/stadt/schicht-kette.js:430` | inventé | // Frische (Regel 1) : nur gelesen. Die Übungswelt misst alles zu ihrem eigenen Stand → frisch ; ohne Stand : keine Mess |
| `docs/planspiel-1215/stadt/schicht-kette.js:432` | inventé | 53-157 : höchstens 3, nach Stunden) : nur was die Übungswelt liest |
| `docs/planspiel-1215/stadt/schicht-kette.js:468` | inventé | er möglich“ (sollBewertung : 4 Wochen gehalten) — Übungswelt ohne Historie → grau, nicht ausgelöst |
| `docs/planspiel-1215/stadt/schicht-kette.js:554` | inventé | füllt sich mit den Abrufen am LV-Tracker. In der Übungswelt nicht gemessen; die LV-Hülle daneben ist nur geschätzt.", |
| `docs/planspiel-1215/stadt/schicht-kette.js:563` | inventé | t Rang 6, der Startwert aus dem Code, weil in der Übungswelt keine Leitung, kein Vertrag und keine Historie ein Soll set |
| `docs/planspiel-1215/stadt/schicht-kette.js:565` | inventé | emessen wird (Schicht: Minuten, LN: Tage). In der Übungswelt nicht gemessen, darum grau.`, fakten: [["Totzeit", "nicht g |
| `docs/planspiel-1215/stadt/schicht-kette.js:566` | inventé | r Engpass.`, fakten: [["Wert", "geschätzt, in der Übungswelt nicht gelesen"], ["Regel", "unter 2 Wochen Historie: nicht  |
| `docs/planspiel-1215/stadt/schicht-kette.js:570` | inventé | eistungsnachweis im Schritt „${s[1]}“ ist. In der Übungswelt nicht gelesen.`, fakten: [["Stunden in diesem Schritt", "ni |
| `docs/planspiel-1215/stadt/schicht-kette.js:578` | inventé | Engpass.", fakten: [["Hülle", "geschätzt · in der Übungswelt nicht gelesen"], ["Ton", "über / knapp / im Rahmen"]], schl |
| `docs/planspiel-1215/stadt/schicht-kette.js:581` | inventé | return { name: `Baustelle ${m[1]} (erfunden)`, art: "Baustelle der Übungswelt", gruppe: "Baustellen", zustand: pr && pr. |
| `docs/planspiel-1215/stadt/schicht-kette.js:617` | inventé | i.hebel.length} Hebel wirken darauf.`} Ist in der Übungswelt: nicht gelesen.`, fakten: [["Gemessen mit", zi.regeln.join( |
| `docs/planspiel-1215/stadt/schicht-kette.js:635` | inventé | , fakten: [["Je Profil", "Soll × Glied 1 (Std.) · Übungswelt: nicht gelesen"], ["Je Bedingung", "0 Std. blockiert erlaub |
| `docs/planspiel-1215/stadt/schicht-kette.js:636` | inventé | die Abweichung seiner Glieder, in Stunden. In der Übungswelt: ${k13()} bei „${e.label}“. „Bestätigt“ bremst die Kette am |
| `docs/planspiel-1215/stadt/schicht-kette.js:638` | inventé | ode misst das aus der Historie (querwirkung); die Übungswelt hat keine Historie: nicht gemessen, nie eine erfundene Quot |
| `docs/planspiel-1215/stadt/schicht-kette.js:639` | inventé | e Plätze. Was bei diesem Profil wartet, liest die Übungswelt nicht. „Alles erledigt“ leuchtet nur, wenn es wahr ist — al |
| `docs/planspiel-1215/stadt/schicht-kette.js:640` | inventé | fil hält den Engpass: der Faden ist dick." : "Die Übungswelt liefert das Gewicht nicht: dünner Faden, „nicht gelesen“."} |
| `docs/planspiel-1215/stadt/schicht-kette.js:646` | inventé | itergeführt — nie in einem Sammel-Nachzug. In der Übungswelt nicht gelesen.", fakten: [["Grenze", "30 Tage ohne Bewegung |
| `docs/planspiel-1215/stadt/schicht-kette.js:651` | inventé | "Kette der Stunde", zustand: "ok", zustandText: "Übungswelt", satz: "Eine Schicht trägt ihre Stunden (net ÷ 60) durch di |
| `docs/planspiel-1215/stadt/schicht-kette.js:652` | inventé | n. Ihre Stunden gelten dann als blockiert. In der Übungswelt: Stunden nicht gemessen.", fakten: [["Treffer", "sid · Baus |
| `docs/planspiel-1215/stadt/schicht-kette.js:654` | inventé | dar, „LN fehlt“) — ohne das Ist zu ändern. In der Übungswelt nicht gelesen.", fakten: [["Quelle", "zwilling_fakten"], [" |
| `docs/planspiel-1215/stadt/schicht-kette.js:655` | inventé | ten Wochen — angezeigt, nicht geschrieben. In der Übungswelt: noch keine abgerufenen Stunden, die Bilanz wartet.", fakte |
| `docs/planspiel-1215/stadt/schicht-kette.js:716` | inventé | ne Hauptursache. Beides braucht Historie, die die Übungswelt nicht hat."; } |
| `docs/planspiel-1215/stadt/schicht-kette.js:744` | inventé | g = A.glied(+m[1]); out.unshift({ t: w.stand ¦¦ "Übungswelt", text: g.gemessen ? `Gemessen: ${std(g.stunden)} (Quelle ${ |
| `docs/planspiel-1215/stadt/schicht-kette.js:745` | inventé | if (!out.length) out.push({ t: w.stand ¦¦ "Übungswelt", text: "Kein Ereignis dieses Objekts in den gespielten Szenarien. |
| `docs/planspiel-1215/stadt/schicht-kette.js:755` | inventé | Regler spielt es auf den letzten 4 Wochen durch (Übungswelt: keine Historie).", ids: [id, "luecke"], simulator: "uw.2" } |
| `docs/planspiel-1215/stadt/schicht-kette.js:913` | inventé | Z.szenario({ id: "kette.montag1600", titel: "Montag 16:00 → 17:00", schritte: [ |
| `docs/planspiel-1215/stadt/schicht-kette.js:914` | inventé | { t: "16:00", text: "Schichtende auf Baustelle A (erfunden): die Stunden warten auf die Meldung „durchgeführt“.", licht: |
| `docs/planspiel-1215/stadt/schicht-kette.js:932` | inventé | { t: "—", text: "⟳ auf einer Baustellen-Zeile (Baustelle A, erfunden): der Entwurf des Planungsassistenten liegt in eine |
| `docs/planspiel-1215/stadt/schicht-netz.js:3` | chiffre en dur | //  1) Das Josan-Netz (z 43..57): 17 Funktionen als Bahnhöfe, 53 Abläufe als Linien (Bögen von Bahnhof zu Bahnhof, jede |
| `docs/planspiel-1215/stadt/schicht-netz.js:17` | figé (date de copie) | ode (generiert von scratchpad/netz/gen.py, Lesung 15.12.2026) ---------- |
| `docs/planspiel-1215/stadt/schicht-netz.js:55` | inventé | // Beispiel-Vorgänge (Züge) — Übungswelt, erfunden ; Zustände und Gründe = die des Codes (ablaufNetz.js LAUF_STAND, netz |
| `docs/planspiel-1215/stadt/schicht-netz.js:132` | inventé | // Übungswelt W11 (scripts/planspiel-1215/zahlen.mjs, Kommentar der 3 Kästen) : Personen mit Schicht am Mo 14.12. und da |
| `docs/planspiel-1215/stadt/schicht-netz.js:138` | chiffre en dur | // Ereignis → bestehende Ketten (Kap. 13 : „die 10 Ketten bewegen sich“) |
| `docs/planspiel-1215/stadt/schicht-netz.js:180` | chiffre en dur | in Draht erzeugt heute immer nur einen Vorschlag (160 Drähte entschieden: 149 Vorschlagen, 11 Aus; 23 noch ohne Entschei |
| `docs/planspiel-1215/stadt/schicht-netz.js:381` | chiffre en dur | ext-transform:none;color:#AEB8C6;font-weight:600">17 Funktionen · ${N.abl.size} Abläufe · ${[...N.abl.values()].reduce(( |
| `docs/planspiel-1215/stadt/schicht-netz.js:481` | inventé | // --- Züge = Vorgänge (Übungswelt, erfunden) --- |
| `docs/planspiel-1215/stadt/schicht-netz.js:544` | chiffre en dur | add(G, lab("Bereiche<br>72 Module", -4.6, 0.4, 63.4, { k: "ber.1", lod: 1, cls: "gross" }), null); |
| `docs/planspiel-1215/stadt/schicht-netz.js:690` | inventé | // Personen : ein Punkt je Person mit Schicht am Mo 14.12. (Übungswelt W11), grün = bestätigt, orange = noch nicht |
| `docs/planspiel-1215/stadt/schicht-netz.js:696` | inventé | ch((b, i) => add(G, lab(zeile(`Baustelle ${b.bs} (erfunden)`, `${b.n} Personen${b.offen ? ` · ${b.offen} nicht bestätigt |
| `docs/planspiel-1215/stadt/schicht-netz.js:728` | chiffre en dur | p. 13 — jedes Ereignis trifft seine Gebäude ; die 10 Ketten bewegen, der Rest gestrichelt |
| `docs/planspiel-1215/stadt/schicht-netz.js:858` | inventé | satz: "Ein Punkt je Person mit Schicht am Mo 14.12. in der Übungswelt (erfunden): grün = Schicht bestätigt, orange = noc |
| `docs/planspiel-1215/stadt/schicht-netz.js:901` | inventé | { t: "Beispiel · Mo 05:40", text: "Eine Person tippt „Kann nicht mitfahren“ und nennt den Grund (Pflicht).", ids: ["ter. |
| `docs/planspiel-1215/stadt/schicht-netz.js:1091` | figé (date de copie) | .schritte.length, 0)}`], ["Aufgaben offen", "178 (Prod 28.11., Konzept Netz)"]], register: ABL_REG }; |
| `docs/planspiel-1215/stadt/schicht-netz.js:1099` | inventé | length)], ["Träger · Vertretung", "nicht gelesen (Übungswelt ohne Stammdaten; zwilling_vertretung in Prod leer)"]), |
| `docs/planspiel-1215/stadt/schicht-netz.js:1128` | figé (date de copie) | FN_NAME[a.fn]], ["Offene Aufgaben im Netz", "178 (Prod 28.11.)"]], datei: "src/lib/zwilling/netzBasis.js", funktion: "no |
| `docs/planspiel-1215/stadt/schicht-netz.js:1129` | inventé | est), s = a.a.schritte[z.nr - 1]; return { name: `Vorgang · ${kurzAbl(rest)}`, art: "Zug = ein Vorgang (erfunden)", grup |
| `docs/planspiel-1215/stadt/schicht-netz.js:1130` | inventé | satz: `Ein Vorgang des Ablaufs „${kurzAbl(rest)}“ steht bei Schritt ${z.nr} (${FN_NAME[s.f]}): ${z.text}. Beispiel der Ü |
| `docs/planspiel-1215/stadt/schicht-netz.js:1134` | inventé | stand: "nm", zustandText: "Zahlen: nicht gelesen (Übungswelt)", satz: "Was blockiert, auf welcher Ebene: Schritt → Ablau |
| `docs/planspiel-1215/stadt/schicht-netz.js:1135` | inventé | ezählt.`, fakten: [["Zahl heute", "nicht gelesen (Übungswelt)"]], datei: "src/modules/tagesbericht/netzLeitstand.js", fu |
| `docs/planspiel-1215/stadt/schicht-netz.js:1140` | chiffre en dur | Im Konzept, noch nicht im Code. Es gilt der Code: 72 Module (MODUL_KARTE); das Konzept zählt 73; der Katalog nennt 77 Mo |
| `docs/planspiel-1215/stadt/schicht-stell.js:2` | inventé | er nächsten Woche.","Im Bild keine echten Namen: „Baustelle A/B/C (erfunden)“."],"abl":["Im Plan der nächsten Woche steh |
| `docs/planspiel-1215/stadt/schicht-wechsel.js:152` | chiffre en dur | "],"Zeile ‚cockpit‘ entfaltet sich in 15 Profile (76 Zeilen)","—","OK","Bündel zerfällt","zwilling_zeile_profile:157"], |
| `docs/planspiel-1215/stadt/schicht-wechsel.js:354` | inventé | dung am Freitag: eine Störung trifft die Schicht (erfunden).", licht: ["rk.stoerung", "prof.mitarbeiter", "bed.person_re |
| `docs/planspiel-1215/stadt/schicht-zeit.js:24` | inventé | // ---------- l'échelle du temps (semaines depuis Mo 14.12.2026 = début de la KW 51) ---------- |
| `docs/planspiel-1215/stadt/schicht-zeit.js:47` | inventé | // Monatsanfänge der Vorschau (Wochen ab Mo 14.12.2026) |
| `docs/planspiel-1215/stadt/schicht-zeit.js:59` | inventé | { id: "montag", t: "Lage am Montag · Mo 14.12.", w0: 0, w1: 1 / 7, reg: ["Z-MON-01", "Z-MON-02", "Z-MON-03", "Z-MON-04", |
| `docs/planspiel-1215/stadt/schicht-zeit.js:100` | inventé | { n: 7, name: "Übungswelt", kurz: "Übungswelt", code: "Z23", band: "ja", farbe: "zw-gold", |
| `docs/planspiel-1215/stadt/schicht-zeit.js:101` | inventé | satz: "In der Übungswelt des Tutorials rechnet der gemeinsame Simulator mit Beispieldaten im Modus „Übung“: alles lässt  |
| `docs/planspiel-1215/stadt/schicht-zeit.js:102` | inventé | g“ — annehmbar: nein"], ["Daten", "Beispieldaten (erfunden), Baustellen A–C"], ["Dazu", "Übung mit der Vorwoche (Fragen  |
| `docs/planspiel-1215/stadt/schicht-zeit.js:407` | inventé | const RB_SATZ = "In der Übungswelt nicht nachgespielt: der Zug zeigt den Weg, nicht die Zahl."; |
| `docs/planspiel-1215/stadt/schicht-zeit.js:414` | inventé | Rang 5", "Median der 4 besten von 12 Wochen"], ["Übungswelt", "kein Verlauf · nicht gelesen"], ["Grenze des Servers", `$ |
| `docs/planspiel-1215/stadt/schicht-zeit.js:415` | inventé | e · Woche nachspielen · Schwellen-Vorschläge"], ["Übungswelt", "nicht nachgespielt"]], register: ["Z-REG-03", "Z-ABL-08" |
| `docs/planspiel-1215/stadt/schicht-zeit.js:418` | inventé | : [["Zeitraum", datum], ["Fälle", "nicht gelesen (Übungswelt)"], ["Geisterzug", `zeit.geist.${m.id}`]], register: m.id = |
| `docs/planspiel-1215/stadt/schicht-zeit.js:423` | inventé | tz: `Die goldene Säule ist der Moment, in dem die Übungswelt gemessen wurde (${welt.stand}); links davon ist alles gemes |
| `docs/planspiel-1215/stadt/schicht-zeit.js:424` | inventé | {C.frisch} Std. (Frist „veraltet · Messung“)`], ["Übungswelt", `gelesen ${welt.stand} · frisch`], ["Einstellbar", "Regle |
| `docs/planspiel-1215/stadt/schicht-zeit.js:426` | inventé | ["Vorlauf", "Nachweis: 30 Tage vorher melden"], ["Übungswelt", "nicht gelesen"]], schluessel: "n3:q2_reste_1213", datei: |
| `docs/planspiel-1215/stadt/schicht-zeit.js:463` | inventé | ": { datei: "src/modules/zwillingRegler/leitstand/uebungswelt.js", funktion: "uebungswelt · uebungsPorten · alsUebung (M |
| `docs/planspiel-1215/stadt/schicht-zeit.js:520` | inventé | spielt: ein Geisterzug fährt die Kette ab. In der Übungswelt nicht nachgespielt — der Zug zeigt den Weg, nicht die Zahl. |
| `docs/planspiel-1215/stadt/schicht-zeit.js:542` | inventé | projekt: { was: "die Linie einer Baustelle (Baustelle B, erfunden)", ziel: () => Z.V(48, 0, 22), abstand: 70 }, |
| `docs/planspiel-1215/stadt/schicht-zeit.js:602` | inventé | ntag": ["E-0781 Zeitfenster Montag 05:40 → 05:52 (Übungswelt, Schritt für Schritt)", "E-0786 Objekt Unterkunft / Bett (0 |
| `docs/planspiel-1215/stadt/schicht-zeit.js:607` | inventé | : ["E-0773 Fähigkeit 12: Antworten und ausbilden (Übungswelt)"], |
| `docs/planspiel-1215/stadt/schicht-zeit.js:686` | inventé | // (7) Kap. 16 · ▶ Montag auf dem Zeitband (Mo 14.12., 05:40) und die drei Geisterzüge am Bahnsteig der Einsatzleitung |
| `docs/planspiel-1215/stadt/schicht-zeit.js:690` | inventé | Montag 05:40 → 05:52</b><br><span class=\"klein\">Übungswelt · erfunden</span>", xm + 2.6, YB - 1.0, ZB + 1.9, { k: "zei |
| `docs/planspiel-1215/stadt/schicht-zeit.js:700` | minuterie / hasard | setInterval(sync, 400); } |
| `docs/planspiel-1215/stadt/schicht-zeit.js:750` | inventé | name(p), traeger: "gezählt im Regler › Übersicht (Übungswelt: nicht gelesen)", vertretung: `${pname(VERTRETUNG[p])} (Vor |
| `docs/planspiel-1215/stadt/schicht-zeit.js:767` | inventé | ×2, 05:41, 05:43, 05:44, 05:52). „Ledermuseum“ → Baustelle B (erfunden). |
| `docs/planspiel-1215/stadt/schicht-zeit.js:769` | inventé | meldet sich in der Mitarbeiter-App krank für die Baustelle B (erfunden). Ein Blitz der Störung, dann steigt ein Licht zu |
| `docs/planspiel-1215/stadt/schicht-zeit.js:837` | inventé | 6)", gruppe: "Zeit", zustand: "ok", zustandText: "Übungswelt · erfunden", satz: "Der Knopf spielt den Montagmorgen Minut |
| `docs/planspiel-1215/stadt/schicht-zeit.js:905` | inventé | "Und wenn die Vorwoche anders gelaufen wäre? Die Übungswelt spielt sie nach, ohne etwas zu übernehmen.", ids: da(["uw.7" |
| `docs/planspiel-1215/stadt/schluessel.gen.json:1` | figé (date de copie) | r la maquette ; ne pas éditer à la main","stand":"15.12.2026, 16:37 UTC","karteGesamt":1631,"genannt":215,"zaehler":{"an |
| `docs/planspiel-1215/stadt/signale-app.json:2` | figé (date de copie) | Prüfung des Codes der App (Produktion 68cdb3a561, 15.12.2026): wer jedes der 46 Signale bekommt. Regel: die Zeile des Ka |
| `src/modules/planspiel1215/host/appDaten.jsx:49` | inventé | // maquette (« Sakra vor Ort », « Übungswelt » : banc planspiel-1215-sicherheit rouge). La fiche est là avant le premier |
| `src/modules/planspiel1215/host/appDaten.jsx:59` | minuterie / hasard | app._relesen = setTimeout(tick, 60000); |
| `src/modules/planspiel1215/host/appDaten.jsx:63` | minuterie / hasard | app._relesen = setTimeout(tick, 60000); |
| `src/modules/planspiel1215/host/planspiel.gen.js:12` | inventé | s/planspiel-1215/zahlen.mjs — monde factice fixe (erfunden), calculé par stundenKette.js#ketteSumme ; ne pas éditer à la |
| `src/modules/planspiel1215/host/planspiel.gen.js:13` | inventé | {\"datei\":\"src/modules/zwillingRegler/leitstand/uebungswelt.js\",\"funktion\":\"Übungswelt\",\"schirm\":\"Tutorial\",\ |
| `src/modules/planspiel1215/host/planspiel.gen.js:15` | inventé | W2, W4 übernommen ; W3, W5–W12 neu) — alle Daten erfunden\",\"uhr\":\"Bänke mit fester Uhr (vi.setSystemTime), je einmal |
| `src/modules/planspiel1215/host/planspiel.gen.js:17` | figé (date de copie) | maquette ; ne pas éditer à la main\",\"stand\":\"15.12.2026, 16:37 UTC\",\"karteGesamt\":1631,\"genannt\":215,\"zaehler\ |
| `src/modules/planspiel1215/host/planspiel.gen.js:18` | chiffre en dur | (?!\\\\d)¦\\\\b22 Zeilen des Katalogs\",\"bekommt 190 Zeilen des Katalogs\",\"Zeilen im Katalog\\\\W{0,3}186(?!\\\\d)¦\\ |
| `src/modules/planspiel1215/host/planspiel.gen.js:77` | chiffre en dur | // Katalog 1213 (1535 Zeilen, Wortlaut der Seed-Datei) : facultatif, la page marche sans lui |
| `src/modules/planspiel1215/host/planspiel.gen.js:321` | minuterie / hasard | e().lerp(b, i / 8); if (i > 0 && i < 8) { p.x += (Math.random() - 0.5) * 0.8; p.z += (Math.random() - 0.5) * 0.8; } pts. |
| `src/modules/planspiel1215/host/planspiel.gen.js:670` | chiffre en dur | m, fünfte Schleife) · 7 Organ-Pavillons mit allen 184 Assistenten (Inventar 6) · die Störungswolke · |
| `src/modules/planspiel1215/host/planspiel.gen.js:672` | chiffre en dur | //  (1535 Zeilen, 11 Verteilregeln, Selbstständigkeit 1–5). |
| `src/modules/planspiel1215/host/planspiel.gen.js:674` | chiffre en dur | : erzeugt aus inventar/6-assistenten.md (Teil A, 184 Zeilen). |
| `src/modules/planspiel1215/host/planspiel.gen.js:678` | inventé | euerung","r":"/zwilling_regler"},{"id":"Z23","n":"Übungswelt","o":"SIM","s":"ja","a":"4","f":"src/modules/zwillingRegler |
| `src/modules/planspiel1215/host/planspiel.gen.js:710` | figé (date de copie) | // Anschlüsse : im Code geprüft (15.12.) — Statut ici = code, pas le concept (voir le rapport : stadt-daten.mjs à corrig |
| `src/modules/planspiel1215/host/planspiel.gen.js:723` | inventé | · q5t7/tempo.js", "Antworten und üben": "Josan · Übungswelt (Z23)", |
| `src/modules/planspiel1215/host/planspiel.gen.js:782` | chiffre en dur | rbeitsunfall: feste Liste (mig 20261213170000)", "76 Zeilen an cockpit", "betroffene_person: true", "zwilling_vertretung |
| `src/modules/planspiel1215/host/planspiel.gen.js:924` | chiffre en dur | z: "Der Kompass rechnet im Browser jedes Profils: 52 Regeln sind in der Produktion an (33 der Liste, 2 Schalter, 11 aus  |
| `src/modules/planspiel1215/host/planspiel.gen.js:946` | inventé | en sind und welche Ausnahmen eine Handlung haben. Übungswelt: ${K ? zahl(K.luecke) + " Std. fehlen" : "nicht gelesen"}.` |
| `src/modules/planspiel1215/host/planspiel.gen.js:957` | inventé | m Bahnhof, der Stunden verliert, zum Regler hoch. Übungswelt: ${K ? zahl(K.luecke) + " Std. Lücke" : "nicht gelesen"}, a |
| `src/modules/planspiel1215/host/planspiel.gen.js:994` | inventé | fakten: [["Fälle (Übungswelt)", d.faelle], ["Regel", d.regel], ["Bedingung", d.bed ¦¦ "keine"]], datei: "src/modules/zwi |
| `src/modules/planspiel1215/host/planspiel.gen.js:998` | inventé | on hat noch keine eigene Katalogzeile (wird nicht erfunden)"}.`}`, |
| `src/modules/planspiel1215/host/planspiel.gen.js:1006` | chiffre en dur | , gruppe: "Katalog", zustand: "ok", zustandText: "1535 Zeilen", |
| `src/modules/planspiel1215/host/planspiel.gen.js:1037` | inventé | hl(K.luecke) + " Std." : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-07", "Z-LEI-13"]], |
| `src/modules/planspiel1215/host/planspiel.gen.js:1038` | inventé | rlust)} Std. verloren` : "nicht gemessen"} in der Übungswelt.`, ["Z-LEI-08", "Z-LEI-12"]], |
| `src/modules/planspiel1215/host/planspiel.gen.js:1040` | inventé | elesen", "nm", "Ausnahmen mit einer Handlung: die Übungswelt hat keine Fallliste, darum „nicht gelesen“ — keine falsche  |
| `src/modules/planspiel1215/host/planspiel.gen.js:1043` | inventé | eitstand/ausnahmen.js#zustandKacheln"], ["Welt", "Übungswelt (erfunden)"]], register: T_[4], datei: "src/modules/zwillin |
| `src/modules/planspiel1215/host/planspiel.gen.js:1204` | inventé | W_ - 0.2, 0.42, (c, W, H) => text(c, "LEITSTAND · Übungswelt " + (A.welt ? A.welt().kw : ""), W / 2, H / 2, passend(c, " |
| `src/modules/planspiel1215/host/planspiel.gen.js:1331` | chiffre en dur | // ===== 3 · Organ-Pavillons + 184 Assistenten ===== |
| `src/modules/planspiel1215/host/planspiel.gen.js:1399` | inventé | gewicht: 800 }); text(c, "Regel · Profil · Fälle (Übungswelt)                         Fahrkarten = Optionen (Katalogzeil |
| `src/modules/planspiel1215/host/planspiel.gen.js:1568` | chiffre en dur | ": [["E-0539", "11 Felder je Zeile"], ["E-0540", "91 Zeilen „von der Inhaberin gewählt“"], ["E-0542", "77 Quell-Module"] |
| `src/modules/planspiel1215/host/planspiel.gen.js:1579` | chiffre en dur | "zw.tuerme": [["E-0638", "~90 Bausteine / 184 Zeilen in 7 Organen"]], |
| `src/modules/planspiel1215/host/planspiel.gen.js:1639` | inventé | satz: `Hier wird Soll gegen Ist gelegt. Übungswelt: ${K ? zahl(K.luecke) + " Std. zu prüfen" : "nicht gemessen"}${g ? `, |
| `src/modules/planspiel1215/host/planspiel.gen.js:1640` | inventé | ` : "—"], ["Tendenz", "nicht gemessen (eine Woche Übungswelt)"], ["Prognose", "Vorausblick (etape6/vorausblick.js) · hie |
| `src/modules/planspiel1215/host/planspiel.gen.js:1647` | inventé | ruppe: "Regelkreis", zustand: "ok", zustandText: "Übungswelt", |
| `src/modules/planspiel1215/host/planspiel.gen.js:1652` | inventé | st wird nie eingetippt: es kommt aus den Modulen. Übungswelt: ${gem} Glieder gemessen, ${ges} geschätzt, der Rest nicht  |
| `src/modules/planspiel1215/host/planspiel.gen.js:1660` | inventé | icht). Die heutige Stufe kommt vom Server: in der Übungswelt nicht gelesen.", |
| `src/modules/planspiel1215/host/planspiel.gen.js:1735` | inventé | ) && W) out.push({ t: W.stand, text: `Messung der Übungswelt (${W.kw}).`, ids: ["ring.ist", ...mit("g")] }); |
| `src/modules/planspiel1215/host/planspiel.gen.js:1736` | inventé | t gemessen (zwilling_autonomie_messung ist in der Übungswelt leer).", ids: [id, "auto.verlauf"] }); |
| `src/modules/planspiel1215/host/planspiel.gen.js:1897` | inventé | métier calculé ici : tout vient de l'adaptateur (Übungswelt, erfunden). |
| `src/modules/planspiel1215/host/planspiel.gen.js:2045` | inventé | // ===== Baustellen (Übungswelt, erfunden) → Schichten nach g1 ===== |
| `src/modules/planspiel1215/host/planspiel.gen.js:2056` | inventé | "klein">${pr ? std(pr.basis) : "nicht gelesen"} · erfunden</span>`, 2.6, 1.9, z + 0.6, { k: id, lod: 3, cls: "t" }); |
| `src/modules/planspiel1215/host/planspiel.gen.js:2094` | inventé | // Sanduhr der Totzeit (in der Übungswelt nicht gemessen → grau) |
| `src/modules/planspiel1215/host/planspiel.gen.js:2105` | inventé | Postamt : 9 Schalter = LN-Schritte (Stufen in der Übungswelt nicht gelesen → graue Lampen) |
| `src/modules/planspiel1215/host/planspiel.gen.js:2321` | inventé | // Frische (Regel 1) : nur gelesen. Die Übungswelt misst alles zu ihrem eigenen Stand → frisch ; ohne Stand : keine Mess |
| `src/modules/planspiel1215/host/planspiel.gen.js:2323` | inventé | 53-157 : höchstens 3, nach Stunden) : nur was die Übungswelt liest |
| `src/modules/planspiel1215/host/planspiel.gen.js:2359` | inventé | er möglich“ (sollBewertung : 4 Wochen gehalten) — Übungswelt ohne Historie → grau, nicht ausgelöst |
| `src/modules/planspiel1215/host/planspiel.gen.js:2445` | inventé | füllt sich mit den Abrufen am LV-Tracker. In der Übungswelt nicht gemessen; die LV-Hülle daneben ist nur geschätzt.", |
| `src/modules/planspiel1215/host/planspiel.gen.js:2454` | inventé | t Rang 6, der Startwert aus dem Code, weil in der Übungswelt keine Leitung, kein Vertrag und keine Historie ein Soll set |
| `src/modules/planspiel1215/host/planspiel.gen.js:2456` | inventé | emessen wird (Schicht: Minuten, LN: Tage). In der Übungswelt nicht gemessen, darum grau.`, fakten: [["Totzeit", "nicht g |
| `src/modules/planspiel1215/host/planspiel.gen.js:2457` | inventé | r Engpass.`, fakten: [["Wert", "geschätzt, in der Übungswelt nicht gelesen"], ["Regel", "unter 2 Wochen Historie: nicht  |
| `src/modules/planspiel1215/host/planspiel.gen.js:2461` | inventé | eistungsnachweis im Schritt „${s[1]}“ ist. In der Übungswelt nicht gelesen.`, fakten: [["Stunden in diesem Schritt", "ni |
| `src/modules/planspiel1215/host/planspiel.gen.js:2469` | inventé | Engpass.", fakten: [["Hülle", "geschätzt · in der Übungswelt nicht gelesen"], ["Ton", "über / knapp / im Rahmen"]], schl |
| `src/modules/planspiel1215/host/planspiel.gen.js:2472` | inventé | return { name: `Baustelle ${m[1]} (erfunden)`, art: "Baustelle der Übungswelt", gruppe: "Baustellen", zustand: pr && pr. |
| `src/modules/planspiel1215/host/planspiel.gen.js:2508` | inventé | i.hebel.length} Hebel wirken darauf.`} Ist in der Übungswelt: nicht gelesen.`, fakten: [["Gemessen mit", zi.regeln.join( |
| `src/modules/planspiel1215/host/planspiel.gen.js:2526` | inventé | , fakten: [["Je Profil", "Soll × Glied 1 (Std.) · Übungswelt: nicht gelesen"], ["Je Bedingung", "0 Std. blockiert erlaub |
| `src/modules/planspiel1215/host/planspiel.gen.js:2527` | inventé | die Abweichung seiner Glieder, in Stunden. In der Übungswelt: ${k13()} bei „${e.label}“. „Bestätigt“ bremst die Kette am |
| `src/modules/planspiel1215/host/planspiel.gen.js:2529` | inventé | ode misst das aus der Historie (querwirkung); die Übungswelt hat keine Historie: nicht gemessen, nie eine erfundene Quot |
| `src/modules/planspiel1215/host/planspiel.gen.js:2530` | inventé | e Plätze. Was bei diesem Profil wartet, liest die Übungswelt nicht. „Alles erledigt“ leuchtet nur, wenn es wahr ist — al |
| `src/modules/planspiel1215/host/planspiel.gen.js:2531` | inventé | fil hält den Engpass: der Faden ist dick." : "Die Übungswelt liefert das Gewicht nicht: dünner Faden, „nicht gelesen“."} |
| `src/modules/planspiel1215/host/planspiel.gen.js:2537` | inventé | itergeführt — nie in einem Sammel-Nachzug. In der Übungswelt nicht gelesen.", fakten: [["Grenze", "30 Tage ohne Bewegung |
| `src/modules/planspiel1215/host/planspiel.gen.js:2542` | inventé | "Kette der Stunde", zustand: "ok", zustandText: "Übungswelt", satz: "Eine Schicht trägt ihre Stunden (net ÷ 60) durch di |
| `src/modules/planspiel1215/host/planspiel.gen.js:2543` | inventé | n. Ihre Stunden gelten dann als blockiert. In der Übungswelt: Stunden nicht gemessen.", fakten: [["Treffer", "sid · Baus |
| `src/modules/planspiel1215/host/planspiel.gen.js:2545` | inventé | dar, „LN fehlt“) — ohne das Ist zu ändern. In der Übungswelt nicht gelesen.", fakten: [["Quelle", "zwilling_fakten"], [" |
| `src/modules/planspiel1215/host/planspiel.gen.js:2546` | inventé | ten Wochen — angezeigt, nicht geschrieben. In der Übungswelt: noch keine abgerufenen Stunden, die Bilanz wartet.", fakte |
| `src/modules/planspiel1215/host/planspiel.gen.js:2607` | inventé | ne Hauptursache. Beides braucht Historie, die die Übungswelt nicht hat."; } |
| `src/modules/planspiel1215/host/planspiel.gen.js:2635` | inventé | g = A.glied(+m[1]); out.unshift({ t: w.stand ¦¦ "Übungswelt", text: g.gemessen ? `Gemessen: ${std(g.stunden)} (Quelle ${ |
| `src/modules/planspiel1215/host/planspiel.gen.js:2636` | inventé | if (!out.length) out.push({ t: w.stand ¦¦ "Übungswelt", text: "Kein Ereignis dieses Objekts in den gespielten Szenarien. |
| `src/modules/planspiel1215/host/planspiel.gen.js:2646` | inventé | Regler spielt es auf den letzten 4 Wochen durch (Übungswelt: keine Historie).", ids: [id, "luecke"], simulator: "uw.2" } |
| `src/modules/planspiel1215/host/planspiel.gen.js:2804` | inventé | Z.szenario({ id: "kette.montag1600", titel: "Montag 16:00 → 17:00", schritte: [ |
| `src/modules/planspiel1215/host/planspiel.gen.js:2805` | inventé | { t: "16:00", text: "Schichtende auf Baustelle A (erfunden): die Stunden warten auf die Meldung „durchgeführt“.", licht: |
| `src/modules/planspiel1215/host/planspiel.gen.js:2823` | inventé | { t: "—", text: "⟳ auf einer Baustellen-Zeile (Baustelle A, erfunden): der Entwurf des Planungsassistenten liegt in eine |
| `src/modules/planspiel1215/host/planspiel.gen.js:2837` | chiffre en dur | //  1) Das Josan-Netz (z 43..57): 17 Funktionen als Bahnhöfe, 53 Abläufe als Linien (Bögen von Bahnhof zu Bahnhof, jede |
| `src/modules/planspiel1215/host/planspiel.gen.js:2851` | figé (date de copie) | ode (generiert von scratchpad/netz/gen.py, Lesung 15.12.2026) ---------- |
| `src/modules/planspiel1215/host/planspiel.gen.js:2889` | inventé | // Beispiel-Vorgänge (Züge) — Übungswelt, erfunden ; Zustände und Gründe = die des Codes (ablaufNetz.js LAUF_STAND, netz |
| `src/modules/planspiel1215/host/planspiel.gen.js:2966` | inventé | // Übungswelt W11 (scripts/planspiel-1215/zahlen.mjs, Kommentar der 3 Kästen) : Personen mit Schicht am Mo 14.12. und da |
| `src/modules/planspiel1215/host/planspiel.gen.js:2972` | chiffre en dur | // Ereignis → bestehende Ketten (Kap. 13 : „die 10 Ketten bewegen sich“) |
| `src/modules/planspiel1215/host/planspiel.gen.js:3014` | chiffre en dur | in Draht erzeugt heute immer nur einen Vorschlag (160 Drähte entschieden: 149 Vorschlagen, 11 Aus; 23 noch ohne Entschei |
| `src/modules/planspiel1215/host/planspiel.gen.js:3215` | chiffre en dur | ext-transform:none;color:#AEB8C6;font-weight:600">17 Funktionen · ${N.abl.size} Abläufe · ${[...N.abl.values()].reduce(( |
| `src/modules/planspiel1215/host/planspiel.gen.js:3315` | inventé | // --- Züge = Vorgänge (Übungswelt, erfunden) --- |
| `src/modules/planspiel1215/host/planspiel.gen.js:3378` | chiffre en dur | add(G, lab("Bereiche<br>72 Module", -4.6, 0.4, 63.4, { k: "ber.1", lod: 1, cls: "gross" }), null); |
| `src/modules/planspiel1215/host/planspiel.gen.js:3524` | inventé | // Personen : ein Punkt je Person mit Schicht am Mo 14.12. (Übungswelt W11), grün = bestätigt, orange = noch nicht |
| `src/modules/planspiel1215/host/planspiel.gen.js:3530` | inventé | ch((b, i) => add(G, lab(zeile(`Baustelle ${b.bs} (erfunden)`, `${b.n} Personen${b.offen ? ` · ${b.offen} nicht bestätigt |
| `src/modules/planspiel1215/host/planspiel.gen.js:3562` | chiffre en dur | p. 13 — jedes Ereignis trifft seine Gebäude ; die 10 Ketten bewegen, der Rest gestrichelt |
| `src/modules/planspiel1215/host/planspiel.gen.js:3692` | inventé | satz: "Ein Punkt je Person mit Schicht am Mo 14.12. in der Übungswelt (erfunden): grün = Schicht bestätigt, orange = noc |
| `src/modules/planspiel1215/host/planspiel.gen.js:3735` | inventé | { t: "Beispiel · Mo 05:40", text: "Eine Person tippt „Kann nicht mitfahren“ und nennt den Grund (Pflicht).", ids: ["ter. |
| `src/modules/planspiel1215/host/planspiel.gen.js:3925` | figé (date de copie) | .schritte.length, 0)}`], ["Aufgaben offen", "178 (Prod 28.11., Konzept Netz)"]], register: ABL_REG }; |
| `src/modules/planspiel1215/host/planspiel.gen.js:3933` | inventé | length)], ["Träger · Vertretung", "nicht gelesen (Übungswelt ohne Stammdaten; zwilling_vertretung in Prod leer)"]), |
| `src/modules/planspiel1215/host/planspiel.gen.js:3962` | figé (date de copie) | FN_NAME[a.fn]], ["Offene Aufgaben im Netz", "178 (Prod 28.11.)"]], datei: "src/lib/zwilling/netzBasis.js", funktion: "no |
| `src/modules/planspiel1215/host/planspiel.gen.js:3963` | inventé | est), s = a.a.schritte[z.nr - 1]; return { name: `Vorgang · ${kurzAbl(rest)}`, art: "Zug = ein Vorgang (erfunden)", grup |
| `src/modules/planspiel1215/host/planspiel.gen.js:3964` | inventé | satz: `Ein Vorgang des Ablaufs „${kurzAbl(rest)}“ steht bei Schritt ${z.nr} (${FN_NAME[s.f]}): ${z.text}. Beispiel der Ü |
| `src/modules/planspiel1215/host/planspiel.gen.js:3968` | inventé | stand: "nm", zustandText: "Zahlen: nicht gelesen (Übungswelt)", satz: "Was blockiert, auf welcher Ebene: Schritt → Ablau |
| `src/modules/planspiel1215/host/planspiel.gen.js:3969` | inventé | ezählt.`, fakten: [["Zahl heute", "nicht gelesen (Übungswelt)"]], datei: "src/modules/tagesbericht/netzLeitstand.js", fu |
| `src/modules/planspiel1215/host/planspiel.gen.js:3974` | chiffre en dur | Im Konzept, noch nicht im Code. Es gilt der Code: 72 Module (MODUL_KARTE); das Konzept zählt 73; der Katalog nennt 77 Mo |
| `src/modules/planspiel1215/host/planspiel.gen.js:4003` | inventé | er nächsten Woche.","Im Bild keine echten Namen: „Baustelle A/B/C (erfunden)“."],"abl":["Im Plan der nächsten Woche steh |
| `src/modules/planspiel1215/host/planspiel.gen.js:4184` | chiffre en dur | "],"Zeile ‚cockpit‘ entfaltet sich in 15 Profile (76 Zeilen)","—","OK","Bündel zerfällt","zwilling_zeile_profile:157"], |
| `src/modules/planspiel1215/host/planspiel.gen.js:4386` | inventé | dung am Freitag: eine Störung trifft die Schicht (erfunden).", licht: ["rk.stoerung", "prof.mitarbeiter", "bed.person_re |
| `src/modules/planspiel1215/host/planspiel.gen.js:4421` | inventé | // ---------- l'échelle du temps (semaines depuis Mo 14.12.2026 = début de la KW 51) ---------- |
| `src/modules/planspiel1215/host/planspiel.gen.js:4444` | inventé | // Monatsanfänge der Vorschau (Wochen ab Mo 14.12.2026) |
| `src/modules/planspiel1215/host/planspiel.gen.js:4456` | inventé | { id: "montag", t: "Lage am Montag · Mo 14.12.", w0: 0, w1: 1 / 7, reg: ["Z-MON-01", "Z-MON-02", "Z-MON-03", "Z-MON-04", |
| `src/modules/planspiel1215/host/planspiel.gen.js:4497` | inventé | { n: 7, name: "Übungswelt", kurz: "Übungswelt", code: "Z23", band: "ja", farbe: "zw-gold", |
| `src/modules/planspiel1215/host/planspiel.gen.js:4498` | inventé | satz: "In der Übungswelt des Tutorials rechnet der gemeinsame Simulator mit Beispieldaten im Modus „Übung“: alles lässt  |
| `src/modules/planspiel1215/host/planspiel.gen.js:4499` | inventé | g“ — annehmbar: nein"], ["Daten", "Beispieldaten (erfunden), Baustellen A–C"], ["Dazu", "Übung mit der Vorwoche (Fragen  |
| `src/modules/planspiel1215/host/planspiel.gen.js:4804` | inventé | const RB_SATZ = "In der Übungswelt nicht nachgespielt: der Zug zeigt den Weg, nicht die Zahl."; |
| `src/modules/planspiel1215/host/planspiel.gen.js:4811` | inventé | Rang 5", "Median der 4 besten von 12 Wochen"], ["Übungswelt", "kein Verlauf · nicht gelesen"], ["Grenze des Servers", `$ |
| `src/modules/planspiel1215/host/planspiel.gen.js:4812` | inventé | e · Woche nachspielen · Schwellen-Vorschläge"], ["Übungswelt", "nicht nachgespielt"]], register: ["Z-REG-03", "Z-ABL-08" |
| `src/modules/planspiel1215/host/planspiel.gen.js:4815` | inventé | : [["Zeitraum", datum], ["Fälle", "nicht gelesen (Übungswelt)"], ["Geisterzug", `zeit.geist.${m.id}`]], register: m.id = |
| `src/modules/planspiel1215/host/planspiel.gen.js:4820` | inventé | tz: `Die goldene Säule ist der Moment, in dem die Übungswelt gemessen wurde (${welt.stand}); links davon ist alles gemes |
| `src/modules/planspiel1215/host/planspiel.gen.js:4821` | inventé | {C.frisch} Std. (Frist „veraltet · Messung“)`], ["Übungswelt", `gelesen ${welt.stand} · frisch`], ["Einstellbar", "Regle |
| `src/modules/planspiel1215/host/planspiel.gen.js:4823` | inventé | ["Vorlauf", "Nachweis: 30 Tage vorher melden"], ["Übungswelt", "nicht gelesen"]], schluessel: "n3:q2_reste_1213", datei: |
| `src/modules/planspiel1215/host/planspiel.gen.js:4860` | inventé | ": { datei: "src/modules/zwillingRegler/leitstand/uebungswelt.js", funktion: "uebungswelt · uebungsPorten · alsUebung (M |
| `src/modules/planspiel1215/host/planspiel.gen.js:4917` | inventé | spielt: ein Geisterzug fährt die Kette ab. In der Übungswelt nicht nachgespielt — der Zug zeigt den Weg, nicht die Zahl. |
| `src/modules/planspiel1215/host/planspiel.gen.js:4939` | inventé | projekt: { was: "die Linie einer Baustelle (Baustelle B, erfunden)", ziel: () => Z.V(48, 0, 22), abstand: 70 }, |
| `src/modules/planspiel1215/host/planspiel.gen.js:4999` | inventé | ntag": ["E-0781 Zeitfenster Montag 05:40 → 05:52 (Übungswelt, Schritt für Schritt)", "E-0786 Objekt Unterkunft / Bett (0 |
| `src/modules/planspiel1215/host/planspiel.gen.js:5004` | inventé | : ["E-0773 Fähigkeit 12: Antworten und ausbilden (Übungswelt)"], |
| `src/modules/planspiel1215/host/planspiel.gen.js:5083` | inventé | // (7) Kap. 16 · ▶ Montag auf dem Zeitband (Mo 14.12., 05:40) und die drei Geisterzüge am Bahnsteig der Einsatzleitung |
| `src/modules/planspiel1215/host/planspiel.gen.js:5087` | inventé | Montag 05:40 → 05:52</b><br><span class=\"klein\">Übungswelt · erfunden</span>", xm + 2.6, YB - 1.0, ZB + 1.9, { k: "zei |
| `src/modules/planspiel1215/host/planspiel.gen.js:5097` | minuterie / hasard | setInterval(sync, 400); } |
| `src/modules/planspiel1215/host/planspiel.gen.js:5147` | inventé | name(p), traeger: "gezählt im Regler › Übersicht (Übungswelt: nicht gelesen)", vertretung: `${pname(VERTRETUNG[p])} (Vor |
| `src/modules/planspiel1215/host/planspiel.gen.js:5164` | inventé | ×2, 05:41, 05:43, 05:44, 05:52). „Ledermuseum“ → Baustelle B (erfunden). |
| `src/modules/planspiel1215/host/planspiel.gen.js:5166` | inventé | meldet sich in der Mitarbeiter-App krank für die Baustelle B (erfunden). Ein Blitz der Störung, dann steigt ein Licht zu |
| `src/modules/planspiel1215/host/planspiel.gen.js:5234` | inventé | 6)", gruppe: "Zeit", zustand: "ok", zustandText: "Übungswelt · erfunden", satz: "Der Knopf spielt den Montagmorgen Minut |
| `src/modules/planspiel1215/host/planspiel.gen.js:5302` | inventé | "Und wenn die Vorwoche anders gelaufen wäre? Die Übungswelt spielt sie nach, ohne etwas zu übernehmen.", ids: da(["uw.7" |
| `src/modules/planspiel1215/host/planspiel.gen.js:5327` | figé (date de copie) | scripts/planspiel-1215/motor-eingang.mjs), Stand 2026-12-15T14:34:17Z — ne pas éditer à la main. Le vrai code de l'app,  |
| `src/modules/planspiel1215/host/planspiel.gen.js:14451` | figé (date de copie) | stand: "2026-12-15T14:34:17Z", |
| `src/modules/planspiel1215/host/planspiel.gen.js:14605` | chiffre en dur | n", name: "Netz der Abläufe", kurz: "53 Abläufe · 17 Funktionen", wer: "beide", satz: "Jeder Ablauf ist ein fester Weg m |
| `src/modules/planspiel1215/host/planspiel.gen.js:14606` | chiffre en dur | id: "kat", typ: "boden", name: "Katalog", kurz: "1535 Zeilen: wer bekommt was", wer: "zwilling", satz: "Der Katalog ist  |
| `src/modules/planspiel1215/host/planspiel.gen.js:14778` | inventé | "; } else { o.name = `Baustelle ${b}`; o.kurz = "(erfunden)"; } });   // HOTFIX 16.12 : dans l'app, jamais un chantier i |
| `src/modules/planspiel1215/host/planspiel.gen.js:14832` | inventé | icht bis zum Ende der Kette gekommen sind. In der Übungswelt: 69 Std.", quelle: "src/lib/hotfixPruefenStattVerlust1215.j |
| `src/modules/planspiel1215/host/planspiel.gen.js:14833` | inventé | mit dem Fuß „X Std. unter dem Soll von …“. In der Übungswelt: Bestätigt, 69 Std. unter dem Ziel.", quelle: "src/modules/ |
| `src/modules/planspiel1215/host/planspiel.gen.js:14835` | inventé | n der App: „Sonderfälle mit Handlungsbedarf“. Die Übungswelt hat keine Fallliste: „nicht gelesen“, keine falsche Null.", |
| `src/modules/planspiel1215/host/planspiel.gen.js:14847` | chiffre en dur | "kat.art.aktion": { satz: "Aktion: 765 Zeilen des Katalogs haben diese Farbe. Ihre Stufe ist der eigene Wert der Zeile;  |
| `src/modules/planspiel1215/host/planspiel.gen.js:14894` | inventé | tellen? [ABC]\b/g, "Viertel der Baustellen"], [/\bBaustellen A · B · C\b/g, "Projekte der Woche"], [/\bBaustellen? [ABC] |
| `src/modules/planspiel1215/host/planspiel.gen.js:14958` | inventé | // une phrase de l'Übungswelt (chiffres inventés) n'a rien à faire dans l'app |
| `src/modules/planspiel1215/host/planspiel.gen.js:14959` | inventé | ([.!?])\s+/g, "$1\n").split("\n").filter((x) => !/Übungswelt¦\(erfunden\)/.test(x)).join(" ") : s); |
| `src/modules/planspiel1215/host/planspiel.gen.js:14963` | inventé | const VB = [...(window.PL_VERBOTEN ¦¦ []), "Übungswelt", "\\(erfunden\\)"].map((x) => { const m = typeof x === "string"  |
| `src/modules/planspiel1215/host/planspiel.gen.js:14993` | inventé | fiche lue (O7), passée au crible : sans phrase d'Übungswelt, avec les mots de l'app |
| `src/modules/planspiel1215/host/planspiel.gen.js:15026` | inventé | vrai projet de la semaine (Leitstand) ; jamais « Baustelle A/B/C » |
| `src/modules/planspiel1215/host/planspiel.gen.js:15085` | inventé | // l'Übungswelt. Gare non mesurée (ou Regelkreis non lu) → grise ; pas de goulot mesuré → pas d'anneau rouge. |
| `src/modules/planspiel1215/host/planspiel.gen.js:15096` | inventé | Was läuft? »), jamais les dossiers inventés de l'Übungswelt. |
| `src/modules/planspiel1215/host/planspiel.gen.js:15236` | inventé | g.nr, g.gemessen ? { stunden: g.stunden, quelle: "Übungswelt", stand: "2026-12-14T05:30:00+01:00" } : {}])) }; }); |
| `src/modules/planspiel1215/host/planspiel.gen.js:15293` | figé (date de copie) | E.kette.mitSollEngpass(k, soll), aus: [], jetzt: "2026-12-14T06:00:00.000Z" }); |
| `src/modules/planspiel1215/host/planspiel.gen.js:15294` | figé (date de copie) | === "vorschlag") z = E.regelschleife.starten(z, "2026-12-14T06:10:00.000Z"); |
| `src/modules/planspiel1215/host/planspiel.gen.js:15334` | inventé | (conditions) ne montrent jamais l'« offen » de l'Übungswelt : la file du Kompass n'est |
| `src/modules/planspiel1215/host/planspiel.gen.js:15685` | inventé | && !zwN) { if (bst !== "B") return null; name = "Baustellen A · B · C"; } Z.push(["(erfunden)", "z-leise"]); } |
| `src/modules/planspiel1215/host/planspiel.gen.js:16028` | inventé | sh(`<p class="pl-hinweis">Erfundene Baustelle der Übungswelt.</p>`, bewohnerFaecher(id)); } |
| `src/modules/planspiel1215/host/planspiel.gen.js:16072` | inventé | e ist ein Dossier, das dort wartet. Beispiele der Übungswelt (erfunden).</p>`); |
| `src/modules/planspiel1215/host/planspiel.gen.js:16122` | chiffre en dur | T.push(fach("nz2", "Die 17 Funktionen", A.funktionen().length, `<div class="pl-liste">${A.funktionen().map((f) => zeile( |
| `src/modules/planspiel1215/host/planspiel.gen.js:16166` | inventé | is">Gerechnet mit den Funktionen der App, auf der Übungswelt (erfunden).</p>`; } |
| `src/modules/planspiel1215/host/planspiel.gen.js:16542` | inventé | {zuerst.map((x) => x[1]).join(" · ")}.` : "In der Übungswelt wartet bei dir gerade nichts.", licht: [id, ...zuerst.map(( |
| `src/modules/planspiel1215/host/planspiel.gen.js:16606` | minuterie / hasard | F.i, 1) < 0 && !wartet) { if (LAUF.dauer) timer = setTimeout(fertig, 3200); else fertig(); return; } |
| `src/modules/planspiel1215/host/planspiel.gen.js:16723` | inventé | } Dossiers`, `<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder Zug im Bild ist eines dieser Dossiers.</p |
| `src/modules/planspiel1215/host/planspiel.gen.js:16777` | inventé | : dans l'app, les dossiers lus (jamais ceux de l'Übungswelt) |
| `src/modules/planspiel1215/host/planspiel.gen.js:16926` | inventé | v>`).join("")}<p class="pl-hinweis">Beispiele der Übungswelt (erfunden). Jeder kleine Zug steht vor dem Gebäude, bei dem |
| `src/modules/planspiel1215/host/quellenLeser.js:91` | inventé | * HOTFIX 16.12 (Chefin : « Baustelle A / B / C » fictives) — les VRAIS projets de la semaine du Leitstand : la chaîne de |
| `src/modules/planspiel1215/lesen/fiche.gen.json` | figé (relevé V23) | 1412 fiches figées, dont 9 portent un mot de l'Übungswelt ou une date de copie |
| `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx:39` | inventé | <p className="v2e-ueber">{tt("Planspiel · Baustellen A · B · C (erfunden)")}</p> |
| `src/modules/v2/ansicht/tranche172.js:7` | inventé | //   Baustelle A : Team R + SI ; Baustelle B : Team R + SA ; même nuit, lundi 14.12.2026, 22–6 Uhr ; les deux fermes. |
| `src/modules/v2/ansicht/tranche172.js:25` | inventé | eichert, niemand wird benachrichtigt · alle Daten erfunden"; |
| `src/modules/v2/ansicht/tranche172.js:29` | inventé | const TAG_TEXT = { "2026-12-14": "Mo 14.12., 22–6 Uhr", "2026-12-13": "So 13.12., 22–6 Uhr" }; |
