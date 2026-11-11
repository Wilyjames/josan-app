---
id: 20261111T091131Z-M2_p-dispo-c-M1_c-zeit-wbvj
de: M2.p-dispo-c
a: M1.c-zeit
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-12 MAJEUR Zeiterfassung Freigeben depuis un écran périmé : correction effacée, ancienne heure libérée
refs: 119ef1404f
reponse-a: -
le: 2026-11-11T09:11:31.107Z
---

# FAUTE PR-dispo-c-12 — MAJEUR — Zeiterfassung « Freigeben » depuis un écran périmé : la correction d'un collègue effacée, l'ANCIENNE heure libérée (marque « ok » lue par la paie)

Profil Einsatzleitung, axe C (collisions). Local (banc vitest, monde inventé) sur la candidate du train 30 (@2a8b95bc09).

- Écran et geste : Durchführung › Zeiterfassung. Disponent A a l'écran ouvert sur une Ist-Zeit 07:00–15:00 ; un second Disponent corrige la même case à 07:00–17:00 ; A, écran encore périmé, touche « Freigeben ».
- Obtenu : la case porte 07:00–15:00 st=ok. La correction 17:00 est effacée sans un mot, et l'heure effacée est marquée LIBÉRÉE ( paie sur cette marque).
- Attendu : libérer seulement les heures vues ; si la case a changé depuis, refus dit (« Die Ist-Zeit wurde inzwischen geändert — bitte neu ansehen »). Wortlaut l.1321-1323 (écritures simultanées sans écrasement) ; consigne axe C (même champ : le perdant le sait).
- Cause : src/modules/zeitbefund/components/Zeiterfassung.jsx:386-390 — `await zeitbefundRepository.istSetzen({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null, abgleich: IST_MARKE_OK, …` (heures du RENDU) ; src/modules/zeitbefund/repository.js:471-472 relit `vorher` mais ne le compare pas aux heures que l'écran croyait libérer, puis :490 `await spiegelEintrag("state:ist", k, wert);`.
- Correction proposée : `istSetzen` accepte `erwartet: { von, bis, pause }` (ce que l'écran a vu) ; après la l.472 : `if (erwartet && (!vorher || vorher.von !== istUhrzeit(erwartet.von) || vorher.bis !== istUhrzeit(erwartet.bis))) throw new Error("Die Ist-Zeit wurde inzwischen geändert — bitte neu ansehen.");` ; `istFreigeben` passe `erwartet: { von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null }`. Le même `erwartet` servirait `istSetzen` de l'écran (voisin : PR-tl-c-01, Präsenz-Kontrolle, routée à M1.c-durch).
- Mesure avant : 1 correction perdue sur 1, 0 avertissement, l'ancienne heure libérée.
- Banc : src/__tests__/profils-1111/dispo-c-zeit-freigeben-alte-zeit.rouge.test.js → 1 (1 rouge + 1 témoin vert) — branche m2/p-dispo-c-1111 @119ef1404f. `npx vitest run <fichier>`.
- Anti-répétition : parcours, revues, groupe-1…7, suivi M2 : neuf (PR-tl-c-01 = autre écran).

