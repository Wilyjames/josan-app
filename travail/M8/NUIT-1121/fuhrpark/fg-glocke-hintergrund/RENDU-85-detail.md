# n°85 variante B — détail du RENDU (tête a229a24022)

## 1. Tests adaptés, un par un
AVANT : la ligne du geste, puis la lecture de la cloche. APRÈS : la MÊME ligne + « await _fgGlockenRuhe(); » en bout de ligne (aucune ligne insérée, aucune assertion touchée). « ROUGE sous B » = rouge avec le correctif et sans l'attente (sorties gardées) ; « fragile » = vert par chance d'horloge, rouge dès que la file est ralentie de 25 ms (mesure), adapté pour ne plus dépendre du nombre de micro-tâches.

### src/__tests__/lauf4/gs0-d3-trois-boites-silencieuses-trois-raisons.test.js  — HORS MODULE  (par F._fgGlockenRuhe, import existant)
- « ③ empfangBestaetigen : le conducteur qui se confirme lui-même ne sonne personne ; un passager sonne le conducteur » — l.110 après empfangBestaetigen ; l.113 après empfangBestaetigen — fragile (file ralentie) ou même fichier → VERT
### src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js  — HORS MODULE  (import : l.48, « _fgGlockenRuhe » ajouté à l'import existant)
- « (beforeEach / hors test) » — l.318 après bestaetigen — fragile (file ralentie) ou même fichier → VERT
- « le CONDUCTEUR qui confirme n'écrit à personne » — l.326 après empfangBestaetigen — ROUGE sous B → VERT
- « un PASSAGER qui confirme écrit au conducteur : la garde est bien la seule cause » — l.332 après empfangBestaetigen — ROUGE sous B → VERT
### src/__tests__/lauf4/train4-fg-aendern-rejeu.test.js  — HORS MODULE  (import : l.13, « _fgGlockenRuhe » ajouté à l'import existant)
- « un patch identique : ni écriture, ni ligne, ni cloche — et il se nomme » — l.37 après aendern ; l.42 après aendern — ROUGE sous B → VERT
- « l'autre bout : un VRAI changement écrit, trace et sonne encore » — l.53 après aendern — ROUGE sous B → VERT
### src/__tests__/lauf4/train4-rejeux-lot-d.test.js  — HORS MODULE  (import : l.70, « _fgGlockenRuhe » ajouté à l'import existant)
- « ③ la même Absage ne sonne pas deux fois, et la pièce garde sa première main » — l.76 après mitfahrtAbsagen ; l.80 après mitfahrtAbsagen ; l.85 après mitfahrtAbsagen — ROUGE sous B → VERT
### src/__tests__/m8-nuit-1121/fg-glocke-wieder-tabellen-pglite.test.js  (import : l.111, « _fgGlockenRuhe » ajouté à l'import existant)
### src/__tests__/m8-nuit-1121/fg-glocke-wieder.test.js  (import : l.18, « _fgGlockenRuhe » ajouté à l'import existant)
- « témoin : la première Zusage sonne chez le conducteur » — l.44 après empfangBestaetigen — ROUGE sous B → VERT
- « témoin : « ich komme » deux fois de suite n'est pas un second fait — la cloche lue reste lue » — l.50 après empfangBestaetigen ; l.52 après empfangBestaetigen — fragile (file ralentie) ou même fichier → VERT
- « Zusage, retrait, Zusage : le conducteur a de nouveau une cloche NON LUE » — l.56 après empfangBestaetigen ; l.58 après empfangZurueckziehen ; l.61 après empfangBestaetigen — ROUGE sous B → VERT
- « témoin : le conducteur tombe (ronde d'actualité) → le passager a sa cloche » — l.70 après aktualitaetPruefen — ROUGE sous B → VERT
- « le conducteur tombe, la Dispo répare, il RETOMBE : le passager a une cloche NON LUE » — l.77 après aktualitaetPruefen ; l.80 après aktualitaetPruefen — fragile (file ralentie) ou même fichier → VERT
- « cascade d'annulation, deux fois la Schicht du conducteur : le passager a une cloche NON LUE » — l.85 après stornoKaskade ; l.90 après stornoKaskade — fragile (file ralentie) ou même fichier → VERT
- « cascade d'annulation, deux fois la Schicht du même passager : le conducteur a une cloche NON LUE » — l.94 après stornoKaskade ; l.99 après stornoKaskade — fragile (file ralentie) ou même fichier → VERT
- « témoin : la ronde repassée sur une Fahrt déjà « Problem » ne re-sonne pas (pas de bruit) » — l.103 après aktualitaetPruefen ; l.105 après aktualitaetPruefen — fragile (file ralentie) ou même fichier → VERT
### src/__tests__/rev-fahrgemeinschaft-1111/d1-glocken-datum-deutsch.test.js  — HORS MODULE  (import : l.6, « _fgGlockenRuhe » ajouté à l'import existant)
- « le refus : texte « 10.08.2026 · Grund », même id de cloche » — l.26 après ablehnen — ROUGE sous B → VERT
- « la confirmation : le passager lit « am 10.08.2026 » » — l.34 après bestaetigen — ROUGE sous B → VERT
### src/modules/durchfuehrung/__tests__/agenten-szenario-s63-glocke-des-negativen-befunds.test.js  — HORS MODULE  (import : l.36, « _fgGlockenRuhe » ajouté à l'import existant)
- « ⑧ UNE cloche `wichtig`, chez le profil Fahrgemeinschaft et chez personne d'autre » — l.162 après setzen — fragile (file ralentie) ou même fichier → VERT
- « ⑨ bord (3) — rejouer le fait ne fait pas sonner deux fois » — l.172 après setzen ; l.173 après setzen — fragile (file ralentie) ou même fichier → VERT
### src/modules/fahrgemeinschaft/__tests__/agenten-axe-r14-a3-a5-a6-a7-leben-raender.test.js  (import : l.21, « _fgGlockenRuhe » ajouté à l'import existant)
- « A3 · CE QUE LE CHANGEMENT LAISSE : les concernes sont prevenus, et les couts suivent l'equipage » — l.85 après aendern — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/agenten-bau-r6-die-vier-rueckwege.test.js  (import : l.40, « _fgGlockenRuhe » ajouté à l'import existant)
- « motif Pflicht, retour à `offen`, Verlauf avant/après, cloche aux deux profils » — l.186 après geklaert ; l.190 après wiederOeffnen — fragile (file ralentie) ou même fichier → VERT
### src/modules/fahrgemeinschaft/__tests__/agenten-vt2609-absage-meldet-den-fahrer-2026-09-11.test.js  (import : l.19, « _fgGlockenRuhe » ajouté à l'import existant)
- « avec motif : Problem, engagement levé, refus journalisé, et le conducteur le lit dans sa cloche » — l.51 après mitfahrtAbsagen — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-01-fahrerwechsel-nach-fahrer-fehlt.test.js  (import : l.20, « _fgGlockenRuhe » ajouté à l'import existant)
- « après « Fahrer fehlt », le nouveau conducteur est propre et la cloche part » — l.41 après fahrerAusgefallen ; l.44 après fahrerWechseln — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-02-beenden-meldet-die-besatzung.test.js  (import : l.16, « _fgGlockenRuhe » ajouté à l'import existant)
- « « Beendet » prévient conducteur et passager, avec le motif » — l.35 après bestaetigen ; l.37 après statusSetzen — ROUGE sous B → VERT
- « « wieder aktivieren » prévient aussi » — l.47 après statusSetzen ; l.49 après statusSetzen — fragile (file ralentie) ou même fichier → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-03-storno-meldet-die-uebrigen.test.js  (import : l.20, « _fgGlockenRuhe » ajouté à l'import existant)
- « conducteur annulé → chaque passager restant reçoit sa cloche `fg-ausfall` » — l.42 après bestaetigen ; l.45 après stornoKaskade — ROUGE sous B → VERT
- « passager annulé → le conducteur l'apprend » — l.55 après bestaetigen ; l.58 après stornoKaskade — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-05-fahrer-fehlt-je-tag.test.js  (import : l.17, « _fgGlockenRuhe » ajouté à l'import existant)
- « deux jours manqués = deux cloches ; retirer le lundi garde le mardi » — l.39 après fahrerAusgefallen ; l.42 après fahrerZurueck — ROUGE sous B → VERT
- « le même jour, « Mitarbeiter entfernt » et le constat partagent la cloche (S63, bord 3) » — l.50 après mitarbeiterEntfernt — ROUGE sous B → VERT
- « « Mitarbeiter entfernt » sur deux jours sonne une cloche par jour » — l.58 après mitarbeiterEntfernt — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-06-fahrer-ist-kein-mitfahrer.test.js  (import : l.17, « _fgGlockenRuhe » ajouté à l'import existant)
- « le nouveau conducteur quitte la banquette, l'ancien est prévenu » — l.54 après bestaetigen ; l.57 après fahrerWechseln — fragile (file ralentie) ou même fichier → VERT
### src/modules/fahrgemeinschaft/__tests__/audit-fg-13-storno-glocke-geht-mit-dem-fall.test.js  (import : l.17, « _fgGlockenRuhe » ajouté à l'import existant)
- « geklärt → plus de `fg-storno` chez les deux profils » — l.37 après stornoKaskade ; l.41 après geklaert — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/ext02-eine-geste-ein-schreiben.test.js  (import : l.38, « _fgGlockenRuhe » ajouté à l'import existant)
- « ① « Kann nicht mitfahren » : UN appel, et le cas est là pour la Dispo — posé au nom du MA » — l.61 après mitfahrtAbsagen — fragile (file ralentie) ou même fichier → VERT
- « ① la Dispo reçoit UNE cloche par profil pour un refus, celle du cas (retirée quand il est geklärt) » — l.81 après mitfahrtAbsagen — ROUGE sous B → VERT
- « ② celui qui se décommande n'est pas prévenu de son propre refus ; le conducteur et l'autre passager, si » — l.91 après mitfahrtAbsagen — ROUGE sous B (au 2e passage, une fois ses voisins adaptés) → VERT
- « ② idem pour « Doch nicht mitfahren » » — l.99 après empfangZurueckziehen — ROUGE sous B → VERT
- « le rejeu (double clic) de l'absage n'écrit plus rien, nulle part » — l.105 après mitfahrtAbsagen — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js  (import : l.11, « _fgGlockenRuhe » ajouté à l'import existant)
- « Einsteigen: der Mitfahrer und der Fahrer erfahren es » — l.31 après einsteigen — ROUGE sous B → VERT
- « Aussteigen: ebenso, und eine Glocke je Geste » — l.40 après einsteigen ; l.42 après aussteigen — fragile (file ralentie) ou même fichier → VERT
- « ein, aus, WIEDER ein: das zweite « ein » läutet neu (K3-PRÜFER-H, Hinweis 3) » — l.50 après einsteigen — fragile (file ralentie) ou même fichier → VERT
- « ohne maId (nur Name) keine Glocke an niemanden erfunden — der Fahrer erfährt es trotzdem » — l.56 après einsteigen — fragile (file ralentie) ou même fichier → VERT
### src/modules/fahrgemeinschaft/__tests__/konzept-repository.test.js  (import : l.16, « _fgGlockenRuhe » ajouté à l'import existant)
- « speichern écrit avec un id déterministe et prévient l'Einsatzleitung » — l.41 après speichern — ROUGE sous B → VERT
- « valide, trace, retire le Vorschlag traité, informe chacun (§12) » — l.78 après bestaetigen — ROUGE sous B → VERT
- « aendern trace l'ancien → nouveau et prévient les participants » — l.128 après bestaetigen ; l.130 après aendern — ROUGE sous B → VERT
- « conducteur retiré → Problem + fiche + cloches EL et passagers, ids déterministes » — l.159 après aktualitaetPruefen — ROUGE sous B → VERT
- « un Problem se signale (EL prévenu) et se clarifie — tracé » — l.242 après melden ; l.244 après geklaert — ROUGE sous B → VERT
### src/modules/fahrgemeinschaft/__tests__/lot-g-455-die-glocken-der-fahrgemeinschaft.test.js  (import : l.15, « _fgGlockenRuhe » ajouté à l'import existant)
- « un second refus du meme jour REMPLACE l avis, il ne l empile pas » — l.77 après ablehnen — fragile (file ralentie) ou même fichier → VERT
- « la confirmation d une Fahrgemeinschaft du meme jour et de la meme Baustelle retire l avis » — l.83 après ablehnen ; l.85 après bestaetigen — ROUGE sous B → VERT
- « la confirmation d une AUTRE Baustelle laisse l avis sonner » — l.94 après bestaetigen — fragile (file ralentie) ou même fichier → VERT
- « lever le refus (avec son motif) retire l avis : le fait n est plus vrai » — l.99 après ablehnen ; l.101 après ablehnungAufheben — fragile (file ralentie) ou même fichier → VERT
- « un probleme signale par un humain porte l id du probleme et part avec lui » — l.109 après melden ; l.113 après geklaert — ROUGE sous B → VERT
- « le meme probleme signale deux fois ne double pas la cloche » — l.120 après melden — ROUGE sous B → VERT
- « le controle d actualite pose les cloches sous les ids du module pur, et clarifier les retire » — l.125 après bestaetigen ; l.130 après aktualitaetPruefen ; l.137 après geklaert — ROUGE sous B → VERT
### src/modules/verwaltung/__tests__/agenten-szenario-s33-austritt-kaskade.test.js  — HORS MODULE  (import : l.39, « _fgGlockenRuhe » ajouté à l'import existant)
- « ⑧ Notifications : une cloche par domaine concerné, AUCUN doublon au rejeu » — l.207 après mitarbeiterEntfernt — fragile (file ralentie) ou même fichier → VERT

COMPTE : 54 lignes-tests adaptées dans 22 fichiers. MODULE (13 fichiers) : 34 = 24 ROUGES sous B (23 des 24 de la liste o35b + ext02 ②, rouge au 2e passage) + 10 fragiles ; le 24e de la liste (ext02 « on ne se décommande que pour soi : un étranger est refusé ») n'a AUCUNE ligne changée : il rougissait de la cloche du test d'avant, il est vert dès que son voisin attend la file. FG-GLOCKE-WIEDER (2 fichiers) : KV 3 rouges + 5 fragiles ; PGlite 1 rouge, adapté par son helper « tun » (1 ligne). HORS MODULE (7 fichiers) : 7 ROUGES (4 fichiers) + 5 fragiles (4 fichiers, dont le beforeEach de t10).

## 2. Le banc du lot — diff b0e178bcff..b0ec120f32 (commit séparé, avant le correctif)
```diff
diff --git a/src/__tests__/m8-nuit-1121/fg-glocke-hintergrund.test.js b/src/__tests__/m8-nuit-1121/fg-glocke-hintergrund.test.js
index fcd4b06c63..a74bc89c2c 100644
--- a/src/__tests__/m8-nuit-1121/fg-glocke-hintergrund.test.js
+++ b/src/__tests__/m8-nuit-1121/fg-glocke-hintergrund.test.js
@@ -26,6 +26,13 @@ let sende;
 const stumm = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {})); vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(() => new Promise(() => {})); };
 const wirft = () => { sende = vi.spyOn(notificationsRepository, "sende").mockImplementation(() => Promise.reject(new Error("42501"))); vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockImplementation(() => Promise.reject(new Error("42501"))); };
 const typen = () => sende.mock.calls.map(([n]) => n && n.typ);
+// VERDICT DE M6 (evso, 21.11 03:59Z) — DEUX cas lisent une cloche qui sort DERRIÈRE une cloche muette : la file garde l'ordre, une muette
+// retient la suivante pendant la borne (4 s). Dans ces deux cas seulement, la lecture attend 3 × la borne aux horloges factices (l'Absage
+// émet QUATRE cloches : dispo:fahrgemeinschaft, dispo:einsatzleiter, le conducteur, l'autre passager — la dernière sort après trois muettes) ; la
+// garde « FIGÉ » reste à l'horloge vraie (posée avant) ; les assertions sont mot pour mot celles du banc rouge.
+const BORNE_MS = 4000;
+const mitFalscherUhr = async (geste) => { const grenze = frist(1500); vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
+  try { const r = await Promise.race([geste(), grenze]); await vi.advanceTimersByTimeAsync(3 * BORNE_MS); return r; } finally { vi.useRealTimers(); } };
 
 /** Les gestes du circuit : [nom, geste, l'acte est-il écrit ?, la cloche attendue]. */
 const GESTEN = [
@@ -58,7 +65,7 @@ describe("NUIT 21.11 · Fahrgemeinschaft — un geste n'attend pas sa cloche", (
   for (const [name, geste, geschrieben, typ] of GESTEN) {
     it(`porte muette — ${name} : la cloche ne répond jamais, le geste rend quand même`, async () => {
       stumm();
-      const r = await Promise.race([geste(), frist(1500)]);
+      const r = name.startsWith("Absage") ? await mitFalscherUhr(geste) : await Promise.race([geste(), frist(1500)]);
       expect(await geschrieben(), "l'acte est écrit").toBe(true);
       expect(typen(), "la cloche est bien partie").toContain(typ);
       expect(r, "le geste ne reste pas figé derrière la cloche").not.toBe("FIGÉ");
@@ -79,12 +86,22 @@ describe("NUIT 21.11 · Fahrgemeinschaft — un geste n'attend pas sa cloche", (
     expect((await fg()).empfangen.M1).toBeUndefined();
   });
 
-  it("porte muette — toutes les cloches du geste partent (aucune n'attend la précédente) : l'Absage prévient le conducteur ET l'autre passager", async () => {
+  it("porte muette — toutes les cloches du geste partent (une cloche muette ne retient la suivante que 4 s) : l'Absage prévient le conducteur ET l'autre passager", async () => {
     stumm();
-    await Promise.race([R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name), frist(1500)]);
+    await mitFalscherUhr(() => R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name));
     await new Promise((r) => { setTimeout(r, 50); });
     const an = sende.mock.calls.map(([n]) => n && n.an);
     expect(an).toContain("ma:F1");
     expect(an).toContain("ma:M2");
   });
+
+  it("témoin — l'ordre des cloches est celui d'aujourd'hui : chacune part quand la précédente a fini (porte lente, puis rapide)", async () => {
+    const lauf = [];
+    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { lauf.push("début " + n.an);
+      return new Promise((r) => { setTimeout(() => { lauf.push("fin " + n.an); r(); }, lauf.length === 1 ? 60 : 0); }); });
+    await R.mitfahrtAbsagen("fg1", MIT, "Krank", MIT.name);
+    await new Promise((r) => { setTimeout(r, 400); });
+    expect(lauf).toEqual(["début dispo:fahrgemeinschaft", "fin dispo:fahrgemeinschaft", "début dispo:einsatzleiter", "fin dispo:einsatzleiter",
+      "début ma:F1", "fin ma:F1", "début ma:M2", "fin ma:M2"]);
+  });
 });

```
## 3. Bancs HORS module qui lisent ces cloches ou importent fahrgemeinschaft/repository — 93 fichiers joués sous B
(grep fg-empfang|fg-ausfall|fahrgemeinschaft_ et « fahrgemeinschaft/repository » dans src/**/*.test.*, hors src/modules/fahrgemeinschaft et hors les 3 bancs fg-glocke du lot)

- src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/agenten-hundert-s17-s33-die-zwei-schirme-die-nichts-sagten.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/audit-e8/e8-status-check-12-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/audit-e9/e9-status-check-4-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/audit2-1113/a2-gestes/a2-gestes-01-fg-zwei-autos-am-tag.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/audit2-1113/a2-gestes/a2-gestes-05-fahrer-wechsel-banquette.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/bugs947/l01/lot8-index-et-fuites.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/bugs947/l07/L07-FICHES-monat.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/bugs947/l07/S131-S133-low-fg.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/bugs947/l07/S133-7-mois-cloture.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/demo-welt-deckung.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/demo.vollstaendig.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/ext-f2/f2-unterkunft-16-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/glocke-droits/a1-glocke-legitime-aufrufer-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/h3-module/h3-fahrgemeinschaft-kaskade-wie-geschlossen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/h3-module/h3-fahrgemeinschaft-unbekannter-monat-ist-zu.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/interaktion.cloche-tous-profils.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/interaktion.fahrgemeinschaft-fahrzeug.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/interaktion.repository-surface.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/k4/k4-plus-formulare.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/kollision-0311/aufraeumen-indizes-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/kv-droits/kv-droits-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/l-storage-1111/verw-c-09-nachpruefung-parkt.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/banc-spielen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/gs0-d3-deux-phrases-que-le-resolveur-ne-sait-pas-lire.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/gs0-d3-trois-boites-silencieuses-trois-raisons.test.js — ADAPTÉ (voir 1.)
- src/__tests__/lauf4/gs1-rejeu-garde-douze-portes.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/s2-gabarit-aufloesen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js — ADAPTÉ (voir 1.)
- src/__tests__/lauf4/train4-fg-aendern-rejeu.test.js — ADAPTÉ (voir 1.)
- src/__tests__/lauf4/train4-rejeux-lot-d.test.js — ADAPTÉ (voir 1.)
- src/__tests__/lauf4/un-trou-de-motif-accepte-n-importe-quel-libelle.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/lauf4/woche3.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/migrationen-selbstnennung.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/mod-dispoteam-1111/p027-team-einsatzleiter-browser.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/mod-fahrgemeinschaft-1111/f1-einsteigen-ohne-person.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/mod-fahrgemeinschaft-1111/f2-f3-entscheidung-auf-wiederkehrendem-vorschlag.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/mod-fahrgemeinschaft-1111/f4-f5-ablehnung-simulation-und-privatadressen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/mod-fahrgemeinschaft-1111/f7-empfang-nur-fuer-die-besatzung.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/n481-das-problem-nahm-den-anderen-das-wort.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/parcours-006-1111/profil-nachweise-dokument.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/parcours-009-1111/profil-fg-unterkunft.test.jsx — intact, VERT sous B, VERT file ralentie
- src/__tests__/parcours-010-1111/profil-telefon-falsch.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/parcours-097-1111/glocke-master-doppelt.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/parcours-099-1111/fg-einsteigen-leer.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/perf-0311/perf-realtime-publikation-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/preuves-1111/p006-f2-f4-f5-f6-profil-nachweise.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/preuves-1111/p009-01-02-05-profil-fg-unterkunft.test.jsx — intact, VERT sous B, VERT file ralentie
- src/__tests__/preuves-1111/p010-3-profil-telefon-falsch.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/profils-1111/verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/profils-1111/verw-c-10-fg-fahrzeug-veraltete-liste.rouge.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/qcm/qcm-los-n1-server-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rechte/c15/c15-e20-finanzen-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-fahrgemeinschaft-1111/d1-glocken-datum-deutsch.test.js — ADAPTÉ (voir 1.)
- src/__tests__/rev-fahrgemeinschaft-1111/f4-simulation-ablehnung-bleibt.test.jsx — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-fahrgemeinschaft-1111/pr-dispo-c-01-02-doppelt-vergeben.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-fahrgemeinschaft-1111/pr-dispo-c-03-formular-ueberschreibt.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-fahrgemeinschaft-1111/pr-verw-c-09-nachpruefung.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-fahrgemeinschaft-1111/pr-verw-c-10-fahrzeug-frisch.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-ma-profil-1111/revue-profil.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/rev-notifications-1111/glocke-master-doppelt.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/schalter/f2-pruefen.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/szenario200.03-tag.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/t25-1112/t25-deleted-at-lot1-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/t25-1112/t25-wiederherstellung-generiert-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug-u8/u8-fg-vorschlaege-stand-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug-u8/u8-ma-eigen-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug-u8/u8-nachsenden-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug-u8/u8-write-skew-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug-u8/u8-zeilen-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/umzug/zeile-a-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/vt10f/g4/vt10f-g4-c1-krank-fahrer.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/vt10f/g4/vt10f-g4-c3-panne.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/vt10f/g4/vt10f-g4-fahrgemeinschaft.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/vt10f/g4/vt10f-g4-profile.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/w4/r35-fahrgemeinschaft-nachzug-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/w4/r35-ma-nur-eigene-zeilen-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/w4/rollen-16-pglite.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/w4/w4-hintergrund-schreibt-still.test.js — intact, VERT sous B, VERT file ralentie
- src/__tests__/werksreset.rien-ne-casse.test.js — intact, VERT sous B, VERT file ralentie
- src/lib/__tests__/n121-kaskade-kennt-die-neuen-module.test.js — intact, VERT sous B, VERT file ralentie
- src/lib/__tests__/r34-kaskade-jede-domaene-null.test.js — intact, VERT sous B, VERT file ralentie
- src/modules/durchfuehrung/__tests__/agenten-szenario-s63-glocke-des-negativen-befunds.test.js — ADAPTÉ (voir 1.)
- src/modules/kraftstoff/__tests__/messung-transversal2-r14-r15-fgid-jamais-ecrit.test.js — intact, VERT sous B, VERT file ralentie
- src/modules/ma-profil/__tests__/audit-1111.test.jsx — intact, VERT sous B, VERT file ralentie
- src/modules/ma-profil/__tests__/ba04-dok-nachweis-verdikt-offline.test.js — intact, VERT sous B, VERT file ralentie
- src/modules/ma-profil/__tests__/e7-meine-dokumente.test.jsx — intact, VERT sous B, VERT file ralentie
- src/modules/ma-profil/__tests__/profil-maquette.test.jsx — intact, VERT sous B, VERT file ralentie
- src/modules/maHeute/__tests__/audit-1111-fg-problem-text.test.jsx — intact, VERT sous B, VERT file ralentie
- src/modules/maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx — intact, VERT sous B, VERT file ralentie
- src/modules/notifications/__tests__/qcm-los-n1-glocken.test.js — intact, VERT sous B, VERT file ralentie
- src/modules/statistik/__tests__/r34-ausnahmen-wochenbild-lohnablage.test.js — intact, VERT sous B, VERT file ralentie
- src/modules/verwaltung/__tests__/agenten-szenario-s33-austritt-kaskade.test.js — ADAPTÉ (voir 1.)
