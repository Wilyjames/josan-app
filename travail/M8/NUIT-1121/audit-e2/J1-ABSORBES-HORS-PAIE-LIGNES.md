# J1 — Lots HORS PAIE décidés ABSORBÉ : lignes absentes de la prod

Prod = `3208db2310`. Source : decisions-M6.tsv (genre = HORS PAIE, décision = ABSORBÉ), 39 lots.
Méthode : diff `merge-base(tête,3208db2310)..tête`, fichiers `src/` et `supabase/` hors `__tests__` et `.test.` ; ligne ajoutée non vide absente si son texte (espaces normalisés) n'est pas dans le même fichier de prod (fichier disparu : tout `src/`). Les lignes REMPLACÉES donnent la ligne prod équivalente. Les noms de personnes dans les commentaires sont masqués « [nom] ».

## Synthèse

| lot | n°FILE | absentes | COMPORTEMENT | COSMÉTIQUE | REMPLACÉE | verdict proposé |
|---|---|---|---|---|---|---|
| hotfix/anmeldung-speicher-voll@c61cf83a8c | 614 | 6 | 0 | 0 | 6 | ABSORBÉ CONFIRMÉ |
| fix/cockpit-k11-schichtglocke@1db3e476be | 650 | 2 | 2 | 0 | 0 | À RÉÉCRIRE SI LE DÉFAUT EXISTE |
| hotfix/safari-update@0b2de44b0f | 684 | 2 | 0 | 0 | 2 | ABSORBÉ CONFIRMÉ |
| coord/hotfix-kaskade-ca85@89f18bce23 | 696 | 25 | 0 | 7 | 18 | ABSORBÉ CONFIRMÉ |
| coord/hotfix-kaskade-prod@ba372c1ba7 | 697 | 25 | 0 | 7 | 18 | ABSORBÉ CONFIRMÉ |
| coord/refonte-fix-b@7fba0fd3e7 | 699 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| coord/css-mobile-a929@06863467e9 | 713 | 6 | 0 | 1 | 5 | ABSORBÉ CONFIRMÉ |
| coord/ln-ml1@ae0b02b8f9 | 716 | 1 | 0 | 1 | 0 | ABSORBÉ CONFIRMÉ |
| a/l-revue-b-1111@4751b27e6e | 735 | 39 | 0 | 26 | 13 | ABSORBÉ CONFIRMÉ |
| a/rev-dateien-1111@c0e04acd4e | 736 | 6 | 0 | 3 | 3 | ABSORBÉ CONFIRMÉ |
| a/rev-fahrgemeinschaft-1111@432e0667d0 | 737 | 3 | 0 | 0 | 3 | ABSORBÉ CONFIRMÉ |
| m2/hotfix-team-css-1111@598069c11f | 744 | 5 | 0 | 5 | 0 | ABSORBÉ CONFIRMÉ |
| a/u-app3-h-1111@b58306c489 | 771 | 18 | 0 | 6 | 12 | ABSORBÉ CONFIRMÉ |
| m1/ba-01-ma-propre-1112@d6037fbe43 | 773 | 4 | 0 | 0 | 4 | ABSORBÉ CONFIRMÉ |
| m1/ba-02-dispo-1111@f5d21f9261 | 774 | 17 | 0 | 4 | 13 | ABSORBÉ CONFIRMÉ |
| m1/ba-04-t01-ohne-netz-1112@db2c8225ea | 777 | 9 | 0 | 0 | 9 | ABSORBÉ CONFIRMÉ |
| m3/ln-ordre-w1-1112@bc4ce9fa4e | 783 | 4 | 0 | 0 | 4 | ABSORBÉ CONFIRMÉ |
| m3/ln-ordre-w1-2-1112@c6bf3ec98b | 784 | 4 | 0 | 0 | 4 | ABSORBÉ CONFIRMÉ |
| m3/ln-ordre-w3-1112@3faa6d5c39 | 785 | 5 | 0 | 0 | 5 | ABSORBÉ CONFIRMÉ |
| m3/ln-ordre-w3-2-1112@aadf1f73f9 | 786 | 5 | 0 | 0 | 5 | ABSORBÉ CONFIRMÉ |
| m3/ln-ordre-w6-1112@2092874656 | 787 | 6 | 0 | 0 | 6 | ABSORBÉ CONFIRMÉ |
| m1/a3-lib-fix-1113@f32dc0cf2f | 802 | 5 | 0 | 1 | 4 | ABSORBÉ CONFIRMÉ |
| m2/verw-c-38-1113@5963b21cbd | 807 | 12 | 0 | 1 | 11 | ABSORBÉ CONFIRMÉ |
| m4/t40-socle-1114@d3882d13ba | 820 | 3 | 0 | 0 | 3 | ABSORBÉ CONFIRMÉ |
| m4/t41-a11y-1114@da3aeb8841 | 823 | 17 | 0 | 1 | 16 | ABSORBÉ CONFIRMÉ |
| m4/t42-a11y-1114@951e0e35b0 | 827 | 18 | 0 | 1 | 17 | ABSORBÉ CONFIRMÉ |
| m5/t41-c8-unterkunft-1114@9b02e7da68 | 834 | 31 | 1 | 13 | 17 | À RÉÉCRIRE SI LE DÉFAUT EXISTE |
| m5/t42-leerstand-1114@636b59b9f5 | 839 | 31 | 1 | 13 | 17 | À RÉÉCRIRE SI LE DÉFAUT EXISTE |
| m5/t41-ks04-fix-1115@8b16b09145 | 865 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| m6/diag-gel41-gatesweep-f6-1115@4cebc8f85b | 867 | 27 | 0 | 0 | 27 | ABSORBÉ CONFIRMÉ |
| m3/t44-41-p44-1116@e6e6562c01 | 873 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| m6/ma-status-heute-1117@c89632c1dc | 879 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| m6/nachfuehren-auf-kommando-1117@cba05da740 | 880 | 12 | 0 | 0 | 12 | ABSORBÉ CONFIRMÉ |
| m6/pflicht-liste@43a451c55a | 881 | 8 | 0 | 1 | 7 | ABSORBÉ CONFIRMÉ |
| m6/hotfix-direct-1128@2918eb0192 | 910 | 3 | 0 | 0 | 3 | ABSORBÉ CONFIRMÉ |
| m6/projektierung-fa-telefon-1118@7567f7f41f | 913 | 5 | 0 | 0 | 5 | ABSORBÉ CONFIRMÉ |
| m6/projektierung-fa-telefon-1129b@517bef32c0 | 914 | 5 | 0 | 0 | 5 | ABSORBÉ CONFIRMÉ |
| m6/hf-entzogen-karte-1119@6345b26513 | 926 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| m6/hf-entzogen-karte-2-1120@e503898796 | 927 | 1 | 0 | 0 | 1 | ABSORBÉ CONFIRMÉ |
| **total** | | 375 | 4 | 91 | 280 | 36 confirmés · 3 à réécrire si le défaut existe |

## hotfix/anmeldung-speicher-voll@c61cf83a8c

- n°FILE : 614
- lignes absentes de la prod : 6 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 6)

- `src/i18n.auto.js:8292` | **REMPLACÉE** | "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "La mémoire de ce navigateur est pleine — cela …
  - prod : src/lib/sessionMeldungen.js:58 : return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren."); (src/i18n.auto.js retiré de prod : allemand seul, sans traduction machine)
- `src/i18n.auto.js:22110` | **REMPLACÉE** | "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "This browser's storage is full — this is NOT b…
  - prod : src/lib/sessionMeldungen.js:58 : return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren."); (src/i18n.auto.js retiré de prod : allemand seul, sans traduction machine)
- `src/i18n.auto.js:35921` | **REMPLACÉE** | "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Bu tarayıcının belleği dolu — bunun nedeni şif…
  - prod : src/lib/sessionMeldungen.js:58 : return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren."); (src/i18n.auto.js retiré de prod : allemand seul, sans traduction machine)
- `src/i18n.auto.js:49733` | **REMPLACÉE** | "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Pamięć tej przeglądarki jest pełna — to NIE wi…
  - prod : src/lib/sessionMeldungen.js:58 : return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren."); (src/i18n.auto.js retiré de prod : allemand seul, sans traduction machine)
- `src/i18n.auto.js:63553` | **REMPLACÉE** | "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Memoria acestui browser este plină — NU este d…
  - prod : src/lib/sessionMeldungen.js:58 : return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren."); (src/i18n.auto.js retiré de prod : allemand seul, sans traduction machine)
- `src/supabase.js:58` | **REMPLACÉE** | export const supabase = createClient(welt.url, welt.key, { auth: { storage: sitzungsSpeicher((() => { try { return typeof window !== "undefined" ? window.local…
  - prod : src/supabase.js:60 : export const supabase = createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) }, auth: { storage: sitzungsSpeicher((() => { try { return typeof window !== "undefined" ? w…

## fix/cockpit-k11-schichtglocke@1db3e476be

- n°FILE : 650
- lignes absentes de la prod : 2 (COMPORTEMENT 2 · COSMÉTIQUE 0 · REMPLACÉE 0)

- `src/modules/notifications/logic.js:658` | **COMPORTEMENT** | const z = (n && n.ziel) ¦¦ {};
  - prod : src/modules/notifications/logic.js:732 : const z = (n && n.ziel) ¦¦ null; — prod ne replie que si `ziel` est VIDE (ohneZielFuer), pas si block/tag manquent
- `src/modules/notifications/logic.js:659` | **COMPORTEMENT** | if (FRIST_TYPEN.includes(n.typ) && (z.block == null ¦¦ z.tag == null))
  - prod : src/modules/notifications/logic.js:753 : if (FRIST_TYPEN.includes(n.typ) && ohneZielFuer(n)) — condition plus étroite : un avis Schicht avec ziel sans block/tag garde les actions du registre

## hotfix/safari-update@0b2de44b0f

- n°FILE : 684
- lignes absentes de la prod : 2 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 2)

- `src/lib/hartNeuLaden.js:36` | **REMPLACÉE** | .then(() => (cs ? cs.keys().then((ks) => Promise.all(ks.filter((k) => String(k).startsWith(PRAEFIX)).map((k) => cs.delete(k)))) : null))
  - prod : src/lib/hartNeuLaden.js:61 : const leeren = () => (cs ? cs.keys().then((ks) => Promise.all(ks.filter((k) => String(k).startsWith(PRAEFIX)).map((k) => cs.delete(k)))) : null);
- `src/lib/hartNeuLaden.js:38` | **REMPLACÉE** | .then(() => (sw ? sw.getRegistrations().then((rs) => Promise.all(rs.map((r) => (typeof r.update === "function" ? r.update().catch(() => null) : null)))) : null…
  - prod : src/lib/hartNeuLaden.js:65 : ? Promise.all(rs.map((r) => (typeof r.update === "function" ? Promise.resolve().then(() => r.update()).then(() => true, () => false) : true))).then((os) => os.some(Boolean))

## coord/hotfix-kaskade-ca85@89f18bce23

- n°FILE : 696
- lignes absentes de la prod : 25 (COMPORTEMENT 0 · COSMÉTIQUE 7 · REMPLACÉE 18)

- `src/components/OfflineLeiste.jsx:248` | **REMPLACÉE** | } catch (e) { setMeldung(tt((e && e.message) ¦¦ "Nichts wurde nachgeholt")); } finally {
  - prod : src/components/OfflineLeiste.jsx:268 : } catch (e) { setMeldung(klartextBreit(tt((e && e.message) ¦¦ "Nichts wurde nachgeholt"))); } finally {
- `src/components/OfflineLeiste.jsx:257` | **REMPLACÉE** | {kaskaden.map((k) => (
  - prod : src/components/OfflineLeiste.jsx:277 : <KaskadeListe kaskaden={kaskaden} kompakt={…} telefon={kaskadeTelefon()} puce={(k) => (
- `src/components/OfflineLeiste.jsx:264` | **REMPLACÉE** | const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then…
  - prod : src/components/OfflineLeiste.jsx:284 : const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then) p.then(() => setMeldung(tt("Kopiert — in eine Nachricht ein…
- `src/lib/baustelleCascade.js:121` | **COSMÉTIQUE** | //  droits (décision de [nom], l.88-94), pas une ligne de code.
- `src/lib/baustelleCascade.js:976` | **REMPLACÉE** | data.forEach((m) => clean(m) && monate.add(clean(m)));
  - prod : src/lib/baustelleCascade.js:1018 : (Array.isArray(data.gesperrt) ? data.gesperrt : []).forEach((m) => clean(m) && monate.add(clean(m)));
- `src/lib/baustelleCascade.js:1081` | **COSMÉTIQUE** | //  LOT : une reprise qui ne le rejoue pas (2 bis) et l'aperçu n'en ont pas.
- `src/lib/baustelleCascade.js:1170` | **REMPLACÉE** | zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : kaskadePlanAbdruck(plan) });
  - prod : src/lib/baustelleCascade.js:1310 : zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : abdruck });
- `src/lib/baustelleCascade.js:1576` | **REMPLACÉE** | let chatIndexImLot = false; const chatZuege = [];
  - prod : src/lib/baustelleCascade.js:1716 : let chatIndexImLot = false, chatMarke = null, chatHierVerschoben = 0; const chatZuege = [];
- `src/lib/baustelleCascade.js:1636` | **REMPLACÉE** | await Promise.all(aktionen.filter((a) => a.nach && a.store != null).map((a) => sSet("chat:konv:" + a.nach, a.store)));
  - prod : src/lib/baustelleCascade.js:1803 : await Promise.all(zielSchreiben.map((a) => sSet("chat:konv:" + a.nach, a.store)));
- `src/lib/baustelleCascade.js:2185` | **REMPLACÉE** | if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"));
  - prod : src/lib/baustelleCascade.js:2411 : if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"), chatMarke); // relecture 1 bis : la marque dit pour quel plan
- `src/lib/baustelleCascade.js:2422` | **REMPLACÉE** | const schon = [chatZuege.length ? `${chatZuege.length} Chat-Verläufe verschoben` : null,
  - prod : src/lib/baustelleCascade.js:2648 : const schon = [chatHierVerschoben ? `${chatHierVerschoben} Chat-Verläufe verschoben` : null,
- `src/lib/baustelleCascade.js:2424` | **REMPLACÉE** | const e = new Error(`${KASKADE_TABELLEN_ABGEBROCHEN} (${clean(tabellenAbbruch && tabellenAbbruch.message) ¦¦ "unbekannt"}). `
  - prod : src/lib/baustelleCascade.js:2661 : : `${KASKADE_TABELLEN_ABGEBROCHEN} (${ursache}). `
- `src/lib/baustelleCascade.js:2425` | **REMPLACÉE** | + `Planwochen und Speicher blieben unverändert${schon.length ? "; bereits ausgeführt: " + schon.join(", ") : ""}. Die Löschung bleibt offen.`);
  - prod : src/lib/baustelleCascade.js:2663 : + `Planwochen und Speicher blieben unverändert${bereits}. Die Löschung bleibt offen.`);
- `src/lib/baustelleCascade.js:2504` | **COSMÉTIQUE** | //     rien de POSITIONNEL ne se rejoue (`chat`, `speicher`, et ce qui ne vaut
- `src/lib/baustelleCascade.js:2505` | **COSMÉTIQUE** | //     qu'après eux : `dateien`, `dateiindex`, `glocke`) ; seule `tabellen` (le
- `src/lib/baustelleCascade.js:2506` | **COSMÉTIQUE** | //     serveur, avant le lot comme dans le geste) peut l'être, et seulement si
- `src/lib/baustelleCascade.js:2507` | **COSMÉTIQUE** | //     `speicher` n'a pas déjà écrit. Le reste se refait par la planification,
- `src/lib/baustelleCascade.js:2508` | **COSMÉTIQUE** | //     par le geste humain. Sinon : refus nommé.
- `src/lib/baustelleCascade.js:2527` | **REMPLACÉE** | const neuLoeschenRat = (eintrag) => ((eintrag.erledigt ¦¦ {}).speicher ¦¦ (eintrag.fehler ¦¦ {}).speicher ? NICHT_NEU_LOESCHEN : NEU_LOESCHEN);
  - prod : src/lib/baustelleCascade.js:2774 : const neuLoeschenRat = (eintrag, plan = null) => { if ((eintrag.erledigt ¦¦ {}).speicher ¦¦ (eintrag.fehler ¦¦ {}).speicher) return NICHT_NEU_LOESCHEN; …
- `src/lib/baustelleCascade.js:2528` | **REMPLACÉE** | const NACH_DEM_LOT = Object.freeze(["chat", "dateien", "dateiindex", "speicher", "glocke"]);
  - prod : src/lib/baustelleCascade.js:2796 : // Tour 3 : des Kästen encore planifiés → aucune branche ne se rejoue, `tabellen` comprise. (règle plus stricte, NACH_DEM_LOT inutile)
- `src/lib/baustelleCascade.js:2538` | **REMPLACÉE** | if (!plan ¦¦ kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag)}`);
  - prod : src/lib/baustelleCascade.js:2791 : if (!plan ¦¦ kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag, plan)}`);
- `src/lib/baustelleCascade.js:2546` | **REMPLACÉE** | const nurZweige = offen.filter((z) => !NACH_DEM_LOT.includes(z));
  - prod : src/lib/baustelleCascade.js:2796 : // Tour 3 : des Kästen encore planifiés → aucune branche ne se rejoue, `tabellen` comprise.
- `src/lib/baustelleCascade.js:2547` | **REMPLACÉE** | if (!nurZweige.length)
  - prod : src/lib/baustelleCascade.js:2800 : return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${neuLoeschenRat(eintrag, plan)}`, { kaesten });
- `src/lib/baustelleCascade.js:2548` | **REMPLACÉE** | return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${NEU_LOESCHEN}`, { kaesten });
  - prod : src/lib/baustelleCascade.js:2800 : return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${neuLoeschenRat(eintrag, plan)}`, { kaesten });
- `src/lib/baustelleCascade.js:2549` | **REMPLACÉE** | return { erlaubt: true, grund: null, nurZweige, gesperrt: offen.filter((z) => NACH_DEM_LOT.includes(z)), kaesten };
  - prod : src/lib/baustelleCascade.js:2800 : return nein(… Kasten der Planung …) — prod refuse toute reprise tant que des Kästen restent (plus strict)

## coord/hotfix-kaskade-prod@ba372c1ba7

- n°FILE : 697
- lignes absentes de la prod : 25 (COMPORTEMENT 0 · COSMÉTIQUE 7 · REMPLACÉE 18)

- `src/components/OfflineLeiste.jsx:248` | **REMPLACÉE** | } catch (e) { setMeldung(tt((e && e.message) ¦¦ "Nichts wurde nachgeholt")); } finally {
  - prod : src/components/OfflineLeiste.jsx:268 : } catch (e) { setMeldung(klartextBreit(tt((e && e.message) ¦¦ "Nichts wurde nachgeholt"))); } finally {
- `src/components/OfflineLeiste.jsx:257` | **REMPLACÉE** | {kaskaden.map((k) => (
  - prod : src/components/OfflineLeiste.jsx:277 : <KaskadeListe kaskaden={kaskaden} kompakt={…} telefon={kaskadeTelefon()} puce={(k) => (
- `src/components/OfflineLeiste.jsx:264` | **REMPLACÉE** | const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then…
  - prod : src/components/OfflineLeiste.jsx:284 : const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then) p.then(() => setMeldung(tt("Kopiert — in eine Nachricht ein…
- `src/lib/baustelleCascade.js:121` | **COSMÉTIQUE** | //  droits (décision de [nom], l.88-94), pas une ligne de code.
- `src/lib/baustelleCascade.js:976` | **REMPLACÉE** | data.forEach((m) => clean(m) && monate.add(clean(m)));
  - prod : src/lib/baustelleCascade.js:1018 : (Array.isArray(data.gesperrt) ? data.gesperrt : []).forEach((m) => clean(m) && monate.add(clean(m)));
- `src/lib/baustelleCascade.js:1081` | **COSMÉTIQUE** | //  LOT : une reprise qui ne le rejoue pas (2 bis) et l'aperçu n'en ont pas.
- `src/lib/baustelleCascade.js:1170` | **REMPLACÉE** | zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : kaskadePlanAbdruck(plan) });
  - prod : src/lib/baustelleCascade.js:1310 : zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : abdruck });
- `src/lib/baustelleCascade.js:1576` | **REMPLACÉE** | let chatIndexImLot = false; const chatZuege = [];
  - prod : src/lib/baustelleCascade.js:1716 : let chatIndexImLot = false, chatMarke = null, chatHierVerschoben = 0; const chatZuege = [];
- `src/lib/baustelleCascade.js:1636` | **REMPLACÉE** | await Promise.all(aktionen.filter((a) => a.nach && a.store != null).map((a) => sSet("chat:konv:" + a.nach, a.store)));
  - prod : src/lib/baustelleCascade.js:1803 : await Promise.all(zielSchreiben.map((a) => sSet("chat:konv:" + a.nach, a.store)));
- `src/lib/baustelleCascade.js:2185` | **REMPLACÉE** | if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"));
  - prod : src/lib/baustelleCascade.js:2411 : if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"), chatMarke); // relecture 1 bis : la marque dit pour quel plan
- `src/lib/baustelleCascade.js:2422` | **REMPLACÉE** | const schon = [chatZuege.length ? `${chatZuege.length} Chat-Verläufe verschoben` : null,
  - prod : src/lib/baustelleCascade.js:2648 : const schon = [chatHierVerschoben ? `${chatHierVerschoben} Chat-Verläufe verschoben` : null,
- `src/lib/baustelleCascade.js:2424` | **REMPLACÉE** | const e = new Error(`${KASKADE_TABELLEN_ABGEBROCHEN} (${clean(tabellenAbbruch && tabellenAbbruch.message) ¦¦ "unbekannt"}). `
  - prod : src/lib/baustelleCascade.js:2661 : : `${KASKADE_TABELLEN_ABGEBROCHEN} (${ursache}). `
- `src/lib/baustelleCascade.js:2425` | **REMPLACÉE** | + `Planwochen und Speicher blieben unverändert${schon.length ? "; bereits ausgeführt: " + schon.join(", ") : ""}. Die Löschung bleibt offen.`);
  - prod : src/lib/baustelleCascade.js:2663 : + `Planwochen und Speicher blieben unverändert${bereits}. Die Löschung bleibt offen.`);
- `src/lib/baustelleCascade.js:2504` | **COSMÉTIQUE** | //     rien de POSITIONNEL ne se rejoue (`chat`, `speicher`, et ce qui ne vaut
- `src/lib/baustelleCascade.js:2505` | **COSMÉTIQUE** | //     qu'après eux : `dateien`, `dateiindex`, `glocke`) ; seule `tabellen` (le
- `src/lib/baustelleCascade.js:2506` | **COSMÉTIQUE** | //     serveur, avant le lot comme dans le geste) peut l'être, et seulement si
- `src/lib/baustelleCascade.js:2507` | **COSMÉTIQUE** | //     `speicher` n'a pas déjà écrit. Le reste se refait par la planification,
- `src/lib/baustelleCascade.js:2508` | **COSMÉTIQUE** | //     par le geste humain. Sinon : refus nommé.
- `src/lib/baustelleCascade.js:2527` | **REMPLACÉE** | const neuLoeschenRat = (eintrag) => ((eintrag.erledigt ¦¦ {}).speicher ¦¦ (eintrag.fehler ¦¦ {}).speicher ? NICHT_NEU_LOESCHEN : NEU_LOESCHEN);
  - prod : src/lib/baustelleCascade.js:2774 : const neuLoeschenRat = (eintrag, plan = null) => { if ((eintrag.erledigt ¦¦ {}).speicher ¦¦ (eintrag.fehler ¦¦ {}).speicher) return NICHT_NEU_LOESCHEN; …
- `src/lib/baustelleCascade.js:2528` | **REMPLACÉE** | const NACH_DEM_LOT = Object.freeze(["chat", "dateien", "dateiindex", "speicher", "glocke"]);
  - prod : src/lib/baustelleCascade.js:2796 : // Tour 3 : des Kästen encore planifiés → aucune branche ne se rejoue, `tabellen` comprise. (règle plus stricte, NACH_DEM_LOT inutile)
- `src/lib/baustelleCascade.js:2538` | **REMPLACÉE** | if (!plan ¦¦ kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag)}`);
  - prod : src/lib/baustelleCascade.js:2791 : if (!plan ¦¦ kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag, plan)}`);
- `src/lib/baustelleCascade.js:2546` | **REMPLACÉE** | const nurZweige = offen.filter((z) => !NACH_DEM_LOT.includes(z));
  - prod : src/lib/baustelleCascade.js:2796 : // Tour 3 : des Kästen encore planifiés → aucune branche ne se rejoue, `tabellen` comprise.
- `src/lib/baustelleCascade.js:2547` | **REMPLACÉE** | if (!nurZweige.length)
  - prod : src/lib/baustelleCascade.js:2800 : return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${neuLoeschenRat(eintrag, plan)}`, { kaesten });
- `src/lib/baustelleCascade.js:2548` | **REMPLACÉE** | return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${NEU_LOESCHEN}`, { kaesten });
  - prod : src/lib/baustelleCascade.js:2800 : return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${neuLoeschenRat(eintrag, plan)}`, { kaesten });
- `src/lib/baustelleCascade.js:2549` | **REMPLACÉE** | return { erlaubt: true, grund: null, nurZweige, gesperrt: offen.filter((z) => NACH_DEM_LOT.includes(z)), kaesten };
  - prod : src/lib/baustelleCascade.js:2800 : return nein(… Kasten der Planung …) — prod refuse toute reprise tant que des Kästen restent (plus strict)

## coord/refonte-fix-b@7fba0fd3e7

- n°FILE : 699
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/styles/refonte/szene.js:183` | **REMPLACÉE** | ${MB} .mod-bereich .ln-card-t{white-space:normal;overflow-wrap:anywhere;text-align:left}
  - prod : src/styles/refonte/szene.js:190 : ${MB} .mod-bereich .ln-card-t{white-space:normal;overflow-wrap:break-word;text-align:left} (anywhere → break-word, choix B.t25)

## coord/css-mobile-a929@06863467e9

- n°FILE : 713
- lignes absentes de la prod : 6 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 5)

- `src/styles/mobilFein.js:4` | **COSMÉTIQUE** | //  Ordre de [nom] (21:14Z) : « le CSS doit être corrigé ». Capture d'un
- `src/styles/mobilFein.js:84` | **REMPLACÉE** | .mz-zeile-kopf>.mz-name{flex:1 1 100%;min-width:0;overflow-wrap:anywhere}
  - prod : src/styles/mobilFein.js:90 : .mz-zeile-kopf>.mz-name{flex:1 1 100%;min-width:0;overflow-wrap:break-word} /* B.t25 : un NOM, des mots — break-word (v10.ein-wort-bricht-nicht-in-der-mitte) */ (anywhere → break-word, choix B.t25)
- `src/styles/mobilFein.js:95` | **REMPLACÉE** | .maapp .mahead .ma-name{white-space:normal;text-overflow:clip;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-li…
  - prod : src/styles/mobilFein.js:101 : .maapp .mahead .ma-name{white-space:normal;text-overflow:clip;overflow:hidden;overflow-wrap:break-word;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2} (anywhere → break-word, choix B.t25)
- `src/styles/mobilFein.js:99` | **REMPLACÉE** | `;
  - prod : src/styles/mobilFein.js:105 : ` + BUERO_ECRANS_CSS;
- `src/styles/qualitaet.js:21` | **REMPLACÉE** | import { REFONTE_CSS } from "./refonte/index.js"; import { MOBIL_FEIN_CSS } from "./mobilFein.js";   /* 06.11 lot css-mobile : le téléphone, en dernier */ impo…
  - prod : src/styles/qualitaet.js:21 : import { REFONTE_CSS } from "./refonte/index.js"; import { MOBIL_FEIN_CSS } from "./mobilFein.js"; /* 06.11 lot css-mobile : le téléphone, en dernier */ import { MA_START_CSS } from "./ma-start.js"; import { MA_APP_TOKENS_CSS } fr…
- `src/styles/qualitaet.js:178` | **REMPLACÉE** | ` + WOCHENPLAN_CSS + STARTSEITE_CSS + LN_ZENTRALE_CSS + LN_MODUL_CSS + MODUL_PREMIUM_CSS + MENUE_ZENTRALEN_CSS + DUNKEL_CSS + MA_WOCHE_CSS + HAUT_DE_GAMME_CSS …
  - prod : src/styles/qualitaet.js:178 : ` + WOCHENPLAN_CSS + STARTSEITE_CSS + LN_ZENTRALE_CSS + LN_MODUL_CSS + MODUL_PREMIUM_CSS + MENUE_ZENTRALEN_CSS + DUNKEL_CSS + MA_WOCHE_CSS + HAUT_DE_GAMME_CSS + MA_PREMIUM_CSS + MITTEILUNGEN_CSS + ZENTRALE_V2_CSS + STARTSEITE_FEI…

## coord/ln-ml1@ae0b02b8f9

- n°FILE : 716
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 0)

- `src/modules/ln/logic.js:191` | **COSMÉTIQUE** | //  NE PAS ALIGNER l'une sur l'autre sans décision de [nom] : aligner

## a/l-revue-b-1111@4751b27e6e

- n°FILE : 735
- lignes absentes de la prod : 39 (COMPORTEMENT 0 · COSMÉTIQUE 26 · REMPLACÉE 13)

- `src/lib/dokument/ablage.js:492` | **REMPLACÉE** | von: erstes ? erstes.von : akteurPerson(von),
  - prod : src/lib/dokument/ablage.js:2601 : return { am: erstes ? erstes.am : new Date().toISOString(), von: erstes ? erstes.von : akteurPerson(von) };
- `src/lib/dokument/ablage.js:902` | **REMPLACÉE** | const strengHier = await strengAktiv({ schalter });
  - prod : src/lib/dokument/ablage.js:874 : if ((await strengAktiv({ schalter })) ? istUnterwegs(dok) : istVerteilt(dok)) { // A.chef-lib : sous schon_unterwegs_streng (fin de fichier)
- `src/lib/dokument/ablage.js:903` | **REMPLACÉE** | if (strengHier ? istUnterwegs(dok) : istVerteilt(dok)) {
  - prod : src/lib/dokument/ablage.js:874 : if ((await strengAktiv({ schalter })) ? istUnterwegs(dok) : istVerteilt(dok)) { // A.chef-lib : sous schon_unterwegs_streng (fin de fichier)
- `src/lib/dokument/ablage.js:1979` | **REMPLACÉE** | const gewaehlt = String(gewaehltName ¦¦ "").trim();
  - prod : src/lib/dokument/ablage.js:1956 : const treffer = (kandidaten ¦¦ []).find((k) => k.name === String(gewaehltName ¦¦ "").trim())
- `src/lib/dokument/ablage.js:1980` | **REMPLACÉE** | const treffer = (kandidaten ¦¦ []).find((k) => k.name === gewaehlt)
  - prod : src/lib/dokument/ablage.js:1956 : const treffer = (kandidaten ¦¦ []).find((k) => k.name === String(gewaehltName ¦¦ "").trim())
- `src/lib/dokument/ablage.js:1981` | **REMPLACÉE** | ¦¦ (kandidaten ¦¦ []).find((k) => gleicherName(k.name, gewaehlt))
  - prod : src/lib/dokument/ablage.js:1957 : ¦¦ (kandidaten ¦¦ []).find((k) => gleicherName(k.name, String(gewaehltName ¦¦ "").trim())) // n°49 : le juge de la maison (fin de fichier)
- `src/lib/dokument/ablage.js:2424` | **COSMÉTIQUE** | // balayage ne lit que l'appel littéral du code ; le citer ici le leurre. Les quinze
- `src/lib/dokument/kontrolleErfassenTuer.js:82` | **COSMÉTIQUE** | //  A.chef-lib, 11.11.2026 — ce refus RETIRE un geste que des écrans
- `src/lib/dokument/kontrolleErfassenTuer.js:84` | **COSMÉTIQUE** | //  `schon_unterwegs_streng`, ÉTEINT par défaut (cf. schonUnterwegsStreng.js).
- `src/lib/dokument/kontrolleErfassenTuer.js:85` | **REMPLACÉE** | if (await strengAktiv({ schalter }) && istUnterwegs(alt)) {
  - prod : src/lib/dokument/kontrolleErfassenTuer.js:81 : if (await strengAktiv({ schalter }) && istUnterwegs(alt)) return { refus: refus("schon_unterwegs", { zustand: alt.zustand, verteilt: !!alt.verteilt }) }; // sous schon_unterwegs_streng (fin de fichier)
- `src/lib/dokument/register.js:199` | **REMPLACÉE** | const rohRolle = txt(d.rolle);
  - prod : src/lib/dokument/register.js:724 : function dateiRolleLesen(v) { const roh = txt(v); return roh ? roh.toLowerCase() : "original"; }
- `src/lib/dokument/register.js:200` | **REMPLACÉE** | const rolle = rohRolle ? rohRolle.toLowerCase() : "original";
  - prod : src/lib/dokument/register.js:172 : const rolle = dateiRolleLesen(d.rolle); // n°57 : casse pliée ; absent → « original »
- `src/lib/dokument/suche.js:153` | **REMPLACÉE** | const mitGrenzen = (kern) => new RegExp(`(^¦[^A-Z0-9-])${kern}(?![A-Z0-9-])`);
  - prod : src/lib/dokument/suche.js:296 : function mitGrenzen(kern) { return new RegExp(`(^¦[^A-Z0-9-])${kern}(?![A-Z0-9-])`); }
- `src/lib/dokument/suche.js:155` | **COSMÉTIQUE** | /** L'A-Nummer : son texte, tel quel, entre les deux frontières. */
- `src/lib/dokument/suche.js:183` | **REMPLACÉE** | const kennzeichenGrenze = (wert) => {
  - prod : src/lib/dokument/suche.js:323 : function kennzeichenGrenze(wert) { (déplacée en fin de fichier, appelée l.194)
- `src/lib/dokument/vertrauen.js:1214` | **REMPLACÉE** | ? anfragen.filter((a) => {
  - prod : src/lib/dokument/vertrauen.js:1187 : : (Number.isFinite(angenommenAm) ? anfragen.filter((a) => anfrageNachAnnahme(a, angenommenAm)) : anfragen);
- `src/lib/feldPassung.js:152` | **COSMÉTIQUE** | // FUSION DU TRAIN 32c : le train avait retiré le même `¦¦ {}` par l'autre
- `src/lib/feldPassung.js:153` | **COSMÉTIQUE** | // main (`const d = w.dataset;`), ce qui laisse `d.fsProzent` JETER quand un
- `src/lib/feldPassung.js:154` | **COSMÉTIQUE** | // <html> n'a pas de `dataset` — le `catch` l'avale, et la génération se tait
- `src/lib/feldPassung.js:155` | **COSMÉTIQUE** | // sans le dire. Les deux corrigent le même défaut ; celle-ci garde UNE seule
- `src/lib/feldPassung.js:156` | **COSMÉTIQUE** | // porte et nomme le cas au lieu de le rattraper. Rien ne remet `dataset` ici.
- `src/lib/feldPassung.js:264` | **COSMÉTIQUE** | //  n°51 — et une fois de plus quand les polices du poste sont posées : la
- `src/lib/feldPassung.js:265` | **COSMÉTIQUE** | //  première mesure s'est faite avec la police de remplacement.
- `src/lib/feldVorschlaege.js:36` | **COSMÉTIQUE** | *  NE LE CONTINUE ? Alors la frappe est finie : c'est le choix dans la liste,
- `src/lib/feldVorschlaege.js:37` | **COSMÉTIQUE** | *  et la porte peut juger.
- `src/lib/herkunft.js:49` | **REMPLACÉE** | const siehtNachUhrzeitAus = (v) => /^\d{1,2}:\d{2}(:\d{2})?$/.test(String(v).trim());
  - prod : src/lib/herkunft.js:213 : function siehtNachUhrzeitAus(v) { return /^\d{1,2}:\d{2}(:\d{2})?$/.test(String(v).trim()); }
- `src/lib/herkunft.js:59` | **COSMÉTIQUE** | // n°55 — `von` n'est un NOM que s'il n'est ni une date (début de période)
- `src/lib/herkunft.js:60` | **COSMÉTIQUE** | // ni une heure (l'horaire d'une Schicht). Les deux sens étrangers.
- `src/lib/kontenFehler.js:147` | **COSMÉTIQUE** | //  l-revue-b (11.11.2026) · P100-11 — LA COPIE EST PARTIE.
- `src/lib/kontenFehler.js:148` | **COSMÉTIQUE** | //  Ce module a porté un moment `passwortFehlerText`, une SECONDE table des
- `src/lib/kontenFehler.js:149` | **COSMÉTIQUE** | //  refus d'Auth. A.chef-uniques a posé la part App.jsx (a/u-app1-e-1111
- `src/lib/kontenFehler.js:150` | **COSMÉTIQUE** | //  @266ea098ea) sur la table UNIQUE, `src/lib/fehlerKlartext.js` :
- `src/lib/kontenFehler.js:151` | **COSMÉTIQUE** | //  App.jsx:3606 dit maintenant `setErr(tt(fehlerKlartext(error)))`.
- `src/lib/kontenFehler.js:152` | **COSMÉTIQUE** | //  Deux copies d'une règle finissent par différer — celle-ci s'en va.
- `src/lib/kontenFehler.js:153` | **COSMÉTIQUE** | //  Reste dit (FAUTE routée à A.chef-uniques) : la table unique juge sur le
- `src/lib/kontenFehler.js:154` | **COSMÉTIQUE** | //  TEXTE, pas sur `error.code`, et le mot d'Auth « Password should contain at
- `src/lib/kontenFehler.js:155` | **COSMÉTIQUE** | //  least one character of each: … » (code `weak_password`,
- `src/lib/kontenFehler.js:156` | **COSMÉTIQUE** | //  AuthWeakPasswordError) n'y est reconnu par rien — il arrive à l'écran en
- `src/lib/kontenFehler.js:157` | **COSMÉTIQUE** | //  anglais. C'est le seul des cinq refus mesurés qui passe encore.

## a/rev-dateien-1111@c0e04acd4e

- n°FILE : 736
- lignes absentes de la prod : 6 (COMPORTEMENT 0 · COSMÉTIQUE 3 · REMPLACÉE 3)

- `src/modules/dateien/components/BaustellenPostfach.jsx:58` | **REMPLACÉE** | postfachMaterial, postfachEreignisse, postfachTeam, postfachNks, gleicherTagZiele, GLEICHER_TAG_HINWEIS, fotoKorbVon, fotoKorbMischen, ablageZiele, ZEITRAUM_FE…
  - prod : src/modules/dateien/components/BaustellenPostfach.jsx:56 : postfachMaterial, postfachEreignisse, postfachTeam, postfachNks, gleicherTagZiele, GLEICHER_TAG_HINWEIS, fotoKorbVon, fotoKorbMischen, ablageZiele, ZEITRAUM_FEHLT, dateiLaden, lnPlanMarkeSetzen, planS…
- `src/modules/dateien/components/BaustellenPostfach.jsx:368` | **REMPLACÉE** | lnPlanMarkeSetzen(updateWeek, z);   // P016-F5 : la marque du plan seulement pour qui peut écrire le plan
  - prod : src/modules/dateien/components/BaustellenPostfach.jsx:1721 : for (const g of r.geschrieben) lnPlanMarkeSetzen(updateWeek, g.z); // 016-F5 : la marque suit la porte du plan
- `src/modules/dateien/components/BaustellenPostfach.jsx:369` | **COSMÉTIQUE** | // (le LN déposé se lit déjà depuis state:ln — `postfachLn`) ; sans le
- `src/modules/dateien/components/BaustellenPostfach.jsx:370` | **COSMÉTIQUE** | // droit `plan`, l'écriture refusée criait « Keine Berechtigung » après
- `src/modules/dateien/components/BaustellenPostfach.jsx:371` | **COSMÉTIQUE** | // un dépôt réussi.
- `src/modules/dateien/logic.js:30` | **REMPLACÉE** | import { materialPlanStatus, keinMaterialAusgang } from "../material/logic.js"; import { nkSichtbarFuer, nkFuerBaustellen } from "../../lib/audit/nichtkonformi…
  - prod : src/modules/dateien/logic.js:26 : import { schreibWacheFehler } from "../verwaltung/components/schreibWache.js";

## a/rev-fahrgemeinschaft-1111@432e0667d0

- n°FILE : 737
- lignes absentes de la prod : 3 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 3)

- `src/modules/fahrgemeinschaft/repository.js:13` | **REMPLACÉE** | import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler } from ".…
  - prod : src/modules/fahrgemeinschaft/repository.js:13 : import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler, fgAlsFahrten, plaetzeDeckelFehler } from "./logic.js";
- `src/modules/fahrgemeinschaft/repository.js:136` | **REMPLACÉE** | throw new Error(MEHRFAHRZEUG_PFLICHT); { const belegt = belegungsFehler(alt, daten, { fahrzeuge: daten.fahrzeuge }); if (belegt) throw new Error(belegt); }   /…
  - prod : src/modules/fahrgemeinschaft/repository.js:136 : throw new Error(MEHRFAHRZEUG_PFLICHT); { const mitFg = [...alt, ...await fgDesTages(daten.datum)]; const belegt = belegungsFehler(alt, daten, { fahrzeuge: daten.fahrzeuge }) ¦¦ fahrerSitztSchon(mitFg, daten, nu…
- `src/modules/fahrgemeinschaft/repository.js:211` | **REMPLACÉE** | if (patch && ["fahrzeugId", "fahrerId", "datum", "abfahrtZeit"].some((k) => k in patch && patch[k] !== f[k])) { const belegt = belegungsFehler(alt, neu, { auss…
  - prod : src/modules/fahrgemeinschaft/repository.js:211 : if (patch && ["fahrzeugId", "fahrerId", "datum", "abfahrtZeit"].some((k) => k in patch && patch[k] !== f[k])) { const mitFg = [...alt, ...await fgDesTages(neu.datum)]; const belegt = belegungsFehler(alt, neu, {…

## m2/hotfix-team-css-1111@598069c11f

- n°FILE : 744
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 5 · REMPLACÉE 0)

- `src/modules/dispoteam/komm/kommRahmen.css:445` | **COSMÉTIQUE** | /* HOTFIX-TEAM-CSS-11 · le point 4 de [nom] EN PLEIN ÉCRAN AU BUREAU : la zone réservée au geste ne laissait que --sp-2
- `src/modules/dispoteam/komm/kommRahmen.css:446` | **COSMÉTIQUE** | (8 px) entre lui et le titre — le même 8 px que [nom] a montré du doigt pour « + Vollbild ». Elle passe à --sp-3 (12 px),
- `src/modules/dispoteam/komm/kommRahmen.css:883` | **COSMÉTIQUE** | /* HOTFIX-TEAM-CSS-10 · le point 4 de [nom] AU TÉLÉPHONE (« + Vollbild collé au titre ») : le §55 de M1.t-dispoteam le règle
- `src/modules/dispoteam/komm/kommRahmen.css:1805` | **COSMÉTIQUE** | /* ---- HOTFIX-TEAM-CSS-6 (11.11.2026 · tour des 7 onglets au téléphone, ordre de [nom] « hotfix css Team dispo (computer et tel) ») ----
- `src/modules/dispoteam/komm/kommRahmen.css:1822` | **COSMÉTIQUE** | souris l'allure du redessin est intacte, et 44 au doigt est plus près de la messagerie dont [nom] a demandé l'allure. */

## a/u-app3-h-1111@b58306c489

- n°FILE : 771
- lignes absentes de la prod : 18 (COMPORTEMENT 0 · COSMÉTIQUE 6 · REMPLACÉE 12)

- `src/legacy/App.jsx:468` | **REMPLACÉE** | import { fahrgemeinschaftenRepository, fgProblemRepository, fgVorschlagRepository, FG_PROBLEM_EMPFAENGER } from "../modules/fahrgemeinschaft/repository.js"; im…
  - prod : src/legacy/App.jsx:468 : import { fahrgemeinschaftenRepository, fgProblemRepository, fgVorschlagRepository, FG_PROBLEM_EMPFAENGER, fahrgemeinschaftRepository, FAHRG_QK } from "../modules/fahrgemeinschaft/repository.js"; import { meineHandFahrten } from "../mo…
- `src/legacy/App.jsx:1351` | **REMPLACÉE** | rolle:session.drole¦¦"dispo",drole:session.drole¦¦"",droles:droleList,email:account?.email¦¦"",maId:account?.mitarbeiter_id¦¦""});   /* S2 client (M2 t1lt) : l…
  - prod : src/legacy/App.jsx:1351 : rolle:session.drole¦¦"dispo",drole:session.drole¦¦"",droles:droleList,email:account?.email¦¦"",...(akteurMaIdAn()?{maId:account?.mitarbeiter_id¦¦""}:{})}); /* T44 C8 (verdict CTRL 21nn) : le compte de bureau porte sa fiche — même sou…
- `src/legacy/App.jsx:20188` | **REMPLACÉE** | const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste()});const fgMeldQ=useQuery({queryKey:["fahrgemein…
  - prod : src/legacy/App.jsx:20188 : const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste()});const handAn=(()=>{try{return schalterAn("fahrgemeinschaft:handfahrten_ma");}catch{return false;}})();const handQ=useQ…
- `src/legacy/App.jsx:20340` | **REMPLACÉE** | const fp=useFuhrpark();const meineMeld=meineMeldungen(fp,{maId:me?.id¦¦null,maName:me?.name¦¦""}); /* BA-05 AB2-0 : mes pannes et demandes, même source que la …
  - prod : src/legacy/App.jsx:20340 : const fp=useFuhrpark();const meldAnFz=(()=>{try{return schalterAn("ma:meine_meldungen");}catch{return false;}})();const meineMeld=meineMeldungen(fp,{maId:me?.id¦¦null,maName:me?.name¦¦""}); /* BA-05 AB2-0 : mes pannes et demandes, m…
- `src/legacy/App.jsx:20450` | **REMPLACÉE** | {!fp.laedt&&!fp.fehler&&(meineMeld.pannen.length¦¦meineMeld.anfragen.length)?<div data-anker="fuhrpark-meine-meldungen-ma" style={{marginTop:10}}><div classNam…
  - prod : src/legacy/App.jsx:20450 : {!fp.laedt&&!fp.fehler&&meldAnFz&&(meineMeld.pannen.length¦¦meineMeld.anfragen.length)?<div data-anker="fuhrpark-meine-meldungen-ma" style={{marginTop:10}}><div className="lbl">{tt("Meine Meldungen")}</div>{meineMeld.pannen.map(x=><…
- `src/lib/echtzeitKarte.js:13` | **REMPLACÉE** | "chat:bilanz": [["akten"],["antraege"],["bestaetigung"],["chat"],["chat-abt-buero"],["chat-abt-ma"],["chat-unread"],["dokumente"],["erloeszuordnung"],["eventlo…
  - prod : src/lib/echtzeitKarte.js:15 : "chat:bilanz": [["abschluss"],["akten"],… — fichier GÉNÉRÉ (scripts/echtzeit-karte.mjs), régénéré sur le code de prod
- `src/modules/fahrgemeinschaft/components/FgProbleme.jsx:28` | **REMPLACÉE** | const [alleGeklaert, setAlleGeklaert] = useState(false);   // BA-05 · VT2609 AB2-6 : au-delà des 8 derniers, un cas clarifié reste réouvrable
  - prod : src/modules/fahrgemeinschaft/components/FgProbleme.jsx:27 : const geklaert = probleme.filter((p) => p.status !== "offen"); const [alleGeklaert, setAlleGeklaert] = useState(false); /* BA-05 · VT2609 AB2-6 : au-delà des 8 derniers, un cas clarifié reste réouvra…
- `src/modules/fahrgemeinschaft/repository.js:13` | **REMPLACÉE** | import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler, fgAlsFah…
  - prod : src/modules/fahrgemeinschaft/repository.js:13 : import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler, fgAlsFahrten, plaetzeDeckelFehler } from "./logic.js";
- `src/modules/fahrgemeinschaft/repository.js:108` | **REMPLACÉE** | } export const FG_REGISTER_RECHT_SCHALTER = "fahrgemeinschaft_register_recht"; function registerRechtPruefen(rolle, schreibRechte) { let an = false; try { an =…
  - prod : src/modules/fahrgemeinschaft/repository.js:108 : } export const FG_REGISTER_RECHT_SCHALTER = "fahrgemeinschaft_register_recht"; function registerRechtPruefen(rolle, schreibRechte) { let an; try { an = schalterAn(FG_REGISTER_RECHT_SCHALTER); } catch { an = fal…
- `src/modules/material/components/MaterialMaBereich.jsx:324` | **COSMÉTIQUE** | // BA-05 · DÉCISION M1 (12.11.2026, option B) : le motif se dit AVANT l'envoi, par issue, même hors ligne — la dette ci-dessous est tranchée.
- `src/modules/material/components/MaterialVerfolgung.jsx:712` | **COSMÉTIQUE** | // BA-05 · VT2609 material-13 : le mois clos se dit AVANT la boîte — même verrou et même phrase que la porte.
- `src/modules/material/components/MaterialVerfolgung.jsx:714` | **REMPLACÉE** | if (monat) { let zu = false; try { zu = !!(await abschlussRepository.istGeschlossen(monat)); } catch { zu = false; }
  - prod : src/modules/material/components/MaterialVerfolgung.jsx:718 : const mengeKorrigieren = async (b) => { /* BA-05 · VT2609 material-13 : le mois clos se dit AVANT la boîte — même verrou et même phrase que la porte. */ const monat = berlinTag(b.ts ¦¦ "").slice(0, …
- `src/modules/material/repository.js:47` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";   // BA-05 : interrupteur material_inventarfeld_recht
  - prod : src/modules/material/repository.js:37 : … import { schalterAn } from "../../data/backendFlag.js"; (l.48 : « les interrupteurs material_* lisent le schalterAn déjà importé »)
- `src/modules/material/repository.js:842` | **COSMÉTIQUE** | // BA-05 · VT2609 material-1 (+ A9) : le droit Material, derrière l'interrupteur
- `src/modules/material/repository.js:843` | **COSMÉTIQUE** | // `material_inventarfeld_recht` (AUS = comme avant) — docs/schalter/material-inventarfeld-recht.md
- `src/modules/material/repository.js:1324` | **REMPLACÉE** | const fehltRest = annahme === "teilweise" && zurueck > 0 && !strittig && teilannahmeFehltAn()
  - prod : src/modules/material/repository.js:3752 : return annahme === "teilweise" && zurueck > 0 && !strittig && teilannahmeFehltAn()
- `src/modules/material/repository.js:2339` | **COSMÉTIQUE** | // Le reliquat « fehlt » déjà tranché par le Lager (`defektErledigen`) ne se retire plus.
- `src/modules/material/repository.js:2355` | **COSMÉTIQUE** | // DÉCISION M1 « Teilannahme fehlt » : un reliquat déclaré manquant le reste à la correction.

## m1/ba-01-ma-propre-1112@d6037fbe43

- n°FILE : 773
- lignes absentes de la prod : 4 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 4)

- `src/modules/maB3/MaterialMa.jsx:409` | **REMPLACÉE** | onArt={(id) => { setBlatt(null); setAlt({ id: artOeffnenId(id, artikelVon(id)) }); }} onScan={() => { setBlatt(null); setScan(true); }} />}
  - prod : src/modules/maB3/MaterialMa.jsx:409 : onArt={(id) => { setBlatt(null); setAlt({ id: artOeffnenId(id, artikelVon(id)) }); }} onScan={nurLesen ? null : () => { setBlatt(null); setScan(true); }} />}
- `src/modules/maDesign2/plan/Plan.jsx:236` | **REMPLACÉE** | <button className="mx-btn pri" disabled={!!gesperrt} title={gesperrt} onClick={wocheOk}>✓✓ {tt(WOCHENPLAN_KNOPF)}</button>{/* Wortlaut 558 ③ (ba-01) : le geste…
  - prod : src/modules/maDesign2/plan/Plan.jsx:236 : {wochenKnopfZeigen(best, week, abwesend) && <button className="mx-btn pri" disabled={!!gesperrt} title={gesperrt} onClick={wocheOk}>✓✓ {tt(WOCHENPLAN_KNOPF)}</button>}{/* Wortlaut 558 ③ (ba-01) : le geste de la semain…
- `src/modules/maDesign2/plan/Plan.jsx:541` | **REMPLACÉE** | useEffect(() => { const el = psaRef.current && psaRef.current.closest ? psaRef.current.closest("details") : null; if (!psaZiel ¦¦ !el) return; el.open = true; …
  - prod : src/modules/maDesign2/plan/Plan.jsx:542 : useEffect(() => { const el = psaRef.current && psaRef.current.closest ? psaRef.current.closest("details") : null; if (!psaZiel ¦¦ !el) return undefined; el.open = true; if (typeof el.scrollIntoView !== "function") ret…
- `src/modules/maTeamB1/TeamMaB1.jsx:143` | **REMPLACÉE** | useEffect(() => { const u = startUnterRef.current; if (!u) return; startUnterRef.current = null; standardOffen.current = true; setUnter(u); setAnsicht("unter")…
  - prod : src/modules/maTeamB1/TeamMaB1.jsx:143 : useEffect(() => { const u = startUnterRef.current; if (!u) return; if (u.art === "alle") { startUnterRef.current = null; standardOffen.current = true; setAnsicht("alle"); return; } startUnterRef.current = null; standard…

## m1/ba-02-dispo-1111@f5d21f9261

- n°FILE : 774
- lignes absentes de la prod : 17 (COMPORTEMENT 0 · COSMÉTIQUE 4 · REMPLACÉE 13)

- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:43` | **REMPLACÉE** | function useSendeLage({ data, week, waState, drole }) {
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:44 : function useSendeLage({ data, week, waState, drole, ausser = null }) {
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:45` | **REMPLACÉE** | const lage = useMemo(() => planSendenLage({ week, waState, stammdaten: data && data.stammdaten }),
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:49 : const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}), ...(entfernt ? { entfern…
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:46` | **REMPLACÉE** | [week, waState, data]);
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:50 : [week, waState, waOhne, data, ausser, maeAn, entfernt]);
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:47` | **REMPLACÉE** | return { darf, lage };
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:51 : return { darf, lage, maeAn };
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:51` | **REMPLACÉE** | export function PlanNichtGesendetHinweis({ data, week, waState, drole }) {
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:55 : export function PlanNichtGesendetHinweis({ data, week, waState, drole, ausser = null }) {
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:52` | **REMPLACÉE** | const { darf, lage } = useSendeLage({ data, week, waState, drole });
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:56 : const { darf, lage } = useSendeLage({ data, week, waState, drole, ausser });
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:54` | **REMPLACÉE** | if (!darf ¦¦ !week ¦¦ !n) return null;
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:59 : if (!nichtGesendetHinweisAn() ¦¦ !darf ¦¦ !week ¦¦ !n) return null;  (derrière plan:nicht_gesendet_hinweis)
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:79` | **REMPLACÉE** | const { darf, lage } = useSendeLage({ data, week, waState, drole });
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:56 : const { darf, lage } = useSendeLage({ data, week, waState, drole, ausser });
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:113` | **REMPLACÉE** | <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n ¦¦ null} offen={n > 0}>
  - prod : src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:135 : <DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n ¦¦ null} offen={nichtGesendetHinweisAn() && n > 0}>
- `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:235` | **REMPLACÉE** | const zahlZuTun = liste.gemessen ? liste.punkte.length + sollLuecken.length : null;
  - prod : src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:243 : const zahlZuTun = liste.gemessen ? liste.punkte.length + sollUngedeckt.length : null;
- `src/modules/koordination/components/Entscheidungsfeld.jsx:47` | **REMPLACÉE** | import { quellenSchweigenText } from "../quelleLabel.js";   /* BA07-F6 */
  - prod : src/modules/koordination/components/Entscheidungsfeld.jsx:47 : import { quellenSchweigenText, quellenRohText, QUELLE_LABEL_SCHALTER } from "../quelleLabel.js"; /* BA07-F6 ; P24 : derrière le Schalter entscheidungen:quelle_label (Standard AUS) */ import { scha…
- `src/modules/koordination/components/Entscheidungsfeld.jsx:715` | **REMPLACÉE** | {quellenSchweigenText(unvollstaendig)}{/* BA07-F6 : la source par le libellé de son menu, plus la clé brute */}
  - prod : src/modules/koordination/components/Entscheidungsfeld.jsx:720 : {(() => { try { return schalterAn(QUELLE_LABEL_SCHALTER); } catch { return false; } })() ? quellenSchweigenText(unvollstaendig) : quellenRohText(unvollstaendig)}{/* BA07-F6 : la source par le lib…
- `src/modules/koordination/components/GfCockpit.jsx:13` | **REMPLACÉE** | import { stammZielFuer } from "../stammZiel.js";   // VT2609 #26 (M1.ba-02) : la ligne vise la personne
  - prod : src/modules/koordination/components/GfCockpit.jsx:13 : import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { stammZielFuer } from "../stammZiel.js"; /* VT2609 #26 (M1.b…
- `src/modules/koordination/components/GfCockpit.jsx:718` | **COSMÉTIQUE** | désormais SA personne (`stammZielFuer`, ../stammZiel.js) ;
- `src/modules/koordination/components/GfCockpit.jsx:719` | **COSMÉTIQUE** | l'hôte la pose dans la recherche des Stammdaten (FAUTE à
- `src/modules/koordination/components/GfCockpit.jsx:720` | **COSMÉTIQUE** | A.u-app1). Un hôte qui jette le second argument ouvre la
- `src/modules/koordination/stammZiel.js:4` | **COSMÉTIQUE** | //  Règle (2) de [nom] (04.09.2026, audit C-17) : « ligne par Mitarbeiter :

## m1/ba-04-t01-ohne-netz-1112@db2c8225ea

- n°FILE : 777
- lignes absentes de la prod : 9 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 9)

- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:14` | **REMPLACÉE** | import { unfallFehler, jetztLokal, GESENDET_TEXT, AU_HINWEIS, WARTET_UNFALL_TEXT, FOTO_SPAETER_TEXT, WARTET_LISTE_TEXT, wannText } from "../logic.js";
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:13 : import { unfallFehler, jetztLokal, GESENDET_TEXT, AU_HINWEIS, WARTET_UNFALL_TEXT, WARTET_LISTE_TEXT, FOTO_SPAETER_TEXT, wannText } from "../logic.js";
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:50` | **REMPLACÉE** | let fotoDatei = null; let ohneFoto = false;
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:62 : const fo = unfallFotoAn() ? await unfallFotoAblegen(foto) : { fotoDatei: null, fotoSpaeter: false }; (derrière arbeitsunfall:foto)
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:53` | **REMPLACÉE** | const an = await anhangOderOhneNetz(id, pf);   // hors ligne, le binaire attend dans la file des fichiers (IndexedDB), jamais dans celle-ci
  - prod : src/modules/arbeitsunfall/foto.js:23 : export async function unfallFotoAblegen(foto, { ablegen = anhangOderOhneNetz, id = null } = {}) {
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:54` | **REMPLACÉE** | if (an.gespeichert) fotoDatei = id; else ohneFoto = true;
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:63 : setFotoSpaeter(fo.fotoSpaeter);
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:56` | **REMPLACÉE** | const r = await arbeitsunfallRepository.meldenOderWarten({ ...f, id: idRef.current, fotoDatei });
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:64 : const r = await arbeitsunfallRepository.meldenOderWarten({ ...f, id: idRef.current, fotoDatei: fo.fotoDatei });
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:57` | **REMPLACÉE** | setFertig({ ...r, ohneFoto });
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:65 : setFertig(r);  (+ fotoSpaeter tenu à part, l.63)
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:58` | **REMPLACÉE** | toast && toast(tt(r && r.wartet ? WARTET_UNFALL_TEXT : GESENDET_TEXT), r && r.wartet ? "warn" : undefined);
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:66 : toast && toast(tt(r && r.wartet ? WARTET_UNFALL_TEXT : GESENDET_TEXT) + (fo.fotoSpaeter ? " " + tt(FOTO_SPAETER_TEXT) : ""), (r && r.wartet) ¦¦ fo.fotoSpaeter ? "warn" : undefined);
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:80` | **REMPLACÉE** | {fertig.ohneFoto && <p className="mx-sd-warn sm">{tt(FOTO_SPAETER_TEXT)}</p>}
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:88 : {fotoSpaeter && <p className="mx-sd-warn sm" data-anker="arbeitsunfall.foto-spaeter">{tt(FOTO_SPAETER_TEXT)}</p>}
- `src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:88` | **REMPLACÉE** | {warten.map((w) => <small key={w.id} data-wartet={w.id}>⏳ {wannText(w.am)} · {w.baustelle}{w.fehler ? " — " + tt(w.fehler) : ""} <button type="button" classNam…
  - prod : src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx:96 : {warten.map((w) => <small key={w.id} data-wartet={w.id}>⏳ {wannText(w.am)} · {w.baustelle}{w.fehler ? " — " + tt(w.fehler) : ""} <button type="button" className="chip-pick" data-verwerfen={w.id…

## m3/ln-ordre-w1-1112@bc4ce9fa4e

- n°FILE : 783
- lignes absentes de la prod : 4 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 4)

- `src/modules/ln/components/LnManagementView.jsx:82` | **REMPLACÉE** | import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBer…
  - prod : src/modules/ln/components/LnManagementView.jsx:83 : import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js"; /* REV-LN 1111 · P032-1, P032-3 */ im…
- `src/modules/ln/components/LnManagementView.jsx:1154` | **REMPLACÉE** | <div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnK…
  - prod : src/modules/ln/components/LnManagementView.jsx:1148 : <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <L…
- `src/modules/ln/components/LnManagementView.jsx:1236` | **REMPLACÉE** | <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
  - prod : src/modules/ln/components/LnManagementView.jsx:1230 : <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
- `src/modules/ln/lnOrdre.js:16` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";
  - prod : src/modules/ln/lnOrdre.js:16 : import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

## m3/ln-ordre-w1-2-1112@c6bf3ec98b

- n°FILE : 784
- lignes absentes de la prod : 4 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 4)

- `src/modules/ln/components/LnManagementView.jsx:82` | **REMPLACÉE** | import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBer…
  - prod : src/modules/ln/components/LnManagementView.jsx:83 : import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js"; /* REV-LN 1111 · P032-1, P032-3 */ im…
- `src/modules/ln/components/LnManagementView.jsx:1154` | **REMPLACÉE** | <div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnK…
  - prod : src/modules/ln/components/LnManagementView.jsx:1148 : <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <L…
- `src/modules/ln/components/LnManagementView.jsx:1236` | **REMPLACÉE** | <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
  - prod : src/modules/ln/components/LnManagementView.jsx:1230 : <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
- `src/modules/ln/lnOrdre.js:16` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";
  - prod : src/modules/ln/lnOrdre.js:16 : import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

## m3/ln-ordre-w3-1112@3faa6d5c39

- n°FILE : 785
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 5)

- `src/modules/ln/components/LnManagementView.jsx:82` | **REMPLACÉE** | import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBer…
  - prod : src/modules/ln/components/LnManagementView.jsx:83 : import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js"; /* REV-LN 1111 · P032-1, P032-3 */ im…
- `src/modules/ln/components/LnManagementView.jsx:1154` | **REMPLACÉE** | <div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnK…
  - prod : src/modules/ln/components/LnManagementView.jsx:1148 : <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <L…
- `src/modules/ln/components/LnManagementView.jsx:1236` | **REMPLACÉE** | <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
  - prod : src/modules/ln/components/LnManagementView.jsx:1230 : <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
- `src/modules/ln/components/LnPostfach.jsx:101` | **REMPLACÉE** | import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN…
  - prod : src/modules/ln/components/LnPostfach.jsx:101 : import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn, lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../lnOrdre.js"; /* LN-ORDRE …
- `src/modules/ln/lnOrdre.js:16` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";
  - prod : src/modules/ln/lnOrdre.js:16 : import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

## m3/ln-ordre-w3-2-1112@aadf1f73f9

- n°FILE : 786
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 5)

- `src/modules/ln/components/LnManagementView.jsx:82` | **REMPLACÉE** | import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBer…
  - prod : src/modules/ln/components/LnManagementView.jsx:83 : import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js"; /* REV-LN 1111 · P032-1, P032-3 */ im…
- `src/modules/ln/components/LnManagementView.jsx:1154` | **REMPLACÉE** | <div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnK…
  - prod : src/modules/ln/components/LnManagementView.jsx:1148 : <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <L…
- `src/modules/ln/components/LnManagementView.jsx:1236` | **REMPLACÉE** | <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
  - prod : src/modules/ln/components/LnManagementView.jsx:1230 : <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
- `src/modules/ln/components/LnPostfach.jsx:101` | **REMPLACÉE** | import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN…
  - prod : src/modules/ln/components/LnPostfach.jsx:101 : import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn, lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../lnOrdre.js"; /* LN-ORDRE …
- `src/modules/ln/lnOrdre.js:16` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";
  - prod : src/modules/ln/lnOrdre.js:16 : import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

## m3/ln-ordre-w6-1112@2092874656

- n°FILE : 787
- lignes absentes de la prod : 6 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 6)

- `src/modules/ln/components/LnManagementView.jsx:82` | **REMPLACÉE** | import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBer…
  - prod : src/modules/ln/components/LnManagementView.jsx:83 : import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js"; /* REV-LN 1111 · P032-1, P032-3 */ im…
- `src/modules/ln/components/LnManagementView.jsx:1154` | **REMPLACÉE** | <div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnK…
  - prod : src/modules/ln/components/LnManagementView.jsx:1148 : <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <L…
- `src/modules/ln/components/LnManagementView.jsx:1236` | **REMPLACÉE** | <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
  - prod : src/modules/ln/components/LnManagementView.jsx:1230 : <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
- `src/modules/ln/components/LnPostfach.jsx:101` | **REMPLACÉE** | import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN…
  - prod : src/modules/ln/components/LnPostfach.jsx:101 : import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn, lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../lnOrdre.js"; /* LN-ORDRE …
- `src/modules/ln/lnOrdre.js:16` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";
  - prod : src/modules/ln/lnOrdre.js:16 : import { schalterAn, readFromKarte } from "../../data/backendFlag.js";
- `src/modules/ln/lnOrdre.js:84` | **REMPLACÉE** | try { return schalterAn(LN_ORDRE_ENTSCHEID_SCHALTER) === true; } catch { return false; }
  - prod : src/modules/ln/lnOrdre.js:86 : try { return schalterAn(LN_ORDRE_ENTSCHEID_SCHALTER) === true ¦¦ readFromKarte()[LN_ORDRE_ENTSCHEID_SCHALTER] === "ein"; } catch { return false; }

## m1/a3-lib-fix-1113@f32dc0cf2f

- n°FILE : 802
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 4)

- `src/legacy/App.jsx:4392` | **COSMÉTIQUE** | // 13.11 · A3-lib-07 : réglé = la porte du LN (kundeEntscheidung), comme l'écran Kunden.
- `src/legacy/App.jsx:4393` | **REMPLACÉE** | const e=kundeEntscheidung(sd,n);
  - prod : src/legacy/App.jsx:4392 : const e=kundeEntscheidung(sd,n),norm=e.geregelt?e.kunde:null;
- `src/legacy/App.jsx:4394` | **REMPLACÉE** | return !e.geregelt;}).length;})();
  - prod : src/legacy/App.jsx:4394 : return !norm¦¦!norm.lnwTyp;}).length;})();
- `src/lib/eigene-unterweisungen.js:56` | **REMPLACÉE** | const nurEigene = nurEigeneAn(), q = supabase   // A3-lib-03 : interrupteur `unterweisung:nur_eigene` (docs/schalter/unterweisung-nur-eigene.md) — AUS = la req…
  - prod : src/lib/eigene-unterweisungen.js:56 : const nurEigene = nurEigeneAn(); if (nurEigene && !UUID_FORM.test(String(maId ¦¦ ""))) return r; …
- `src/modules/ln/logic.js:27` | **REMPLACÉE** | import { istStorniert } from "../../lib/istStorniert.js";   // 13.11 · A3-lib-09 : « storniert » se lit plié, comme la paie
  - prod : src/modules/ln/logic.js:27 : import { istStorniert } from "../../lib/istStorniert.js"; import { lnDigitalHinweisAn } from "../../lib/dokument/lnL1Schalter.js"; import { meineZelleImTeam, lnZustaendigPerson } from "../../lib/sakraMaIdRein.js"; /* P75 · QCM D6 …

## m2/verw-c-38-1113@5963b21cbd

- n°FILE : 807
- lignes absentes de la prod : 12 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 11)

- `src/modules/kraftstoff/schaetzQuellen.js:21` | **REMPLACÉE** | import { tagEnde } from "../../lib/ladeplan.js";
  - prod : src/modules/kraftstoff/schaetzNahe.js:5 : import { tagEnde } from "../../lib/ladeplan.js"; (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:26` | **REMPLACÉE** | const TAG = 86400000;
  - prod : src/modules/kraftstoff/schaetzNahe.js:7 : const TAG = 86400000; (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:28` | **COSMÉTIQUE** | /** Les tags de l'index dont la semaine finit entre heute−21 j et heute+7 j (un tag illisible est gardé). */
- `src/modules/kraftstoff/schaetzQuellen.js:29` | **REMPLACÉE** | export function nahe(idx, heuteIsoTag) {
  - prod : src/modules/kraftstoff/schaetzNahe.js:10 : export function nahe(idx, heuteIsoTag) { (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:30` | **REMPLACÉE** | const h = Date.parse(`${heuteIsoTag}T12:00:00Z`);
  - prod : src/modules/kraftstoff/schaetzNahe.js:11 : const h = Date.parse(`${heuteIsoTag}T12:00:00Z`); (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:31` | **REMPLACÉE** | const vu = new Set(), aus = [];
  - prod : src/modules/kraftstoff/schaetzNahe.js:12 : const vu = new Set(), aus = []; (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:32` | **REMPLACÉE** | for (const t of idx ¦¦ []) {
  - prod : src/modules/kraftstoff/schaetzNahe.js:13 : for (const t of idx ¦¦ []) { (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:33` | **REMPLACÉE** | if (vu.has(t)) continue;
  - prod : src/modules/kraftstoff/schaetzNahe.js:14 : if (vu.has(t)) continue; (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:34` | **REMPLACÉE** | vu.add(t);
  - prod : src/modules/kraftstoff/schaetzNahe.js:15 : vu.add(t); (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:35` | **REMPLACÉE** | const e = tagEnde(t);
  - prod : src/modules/kraftstoff/schaetzNahe.js:16 : const e = tagEnde(t); (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:36` | **REMPLACÉE** | if (!e ¦¦ (e.getTime() >= h - 21 * TAG && e.getTime() <= h + 7 * TAG)) aus.push(t);
  - prod : src/modules/kraftstoff/schaetzNahe.js:17 : if (!e ¦¦ (e.getTime() >= h - 21 * TAG && e.getTime() <= h + 7 * TAG)) aus.push(t); (déplacée par T40 e5)
- `src/modules/kraftstoff/schaetzQuellen.js:38` | **REMPLACÉE** | return aus;
  - prod : src/modules/kraftstoff/schaetzNahe.js:19 : return aus; (déplacée par T40 e5)

## m4/t40-socle-1114@d3882d13ba

- n°FILE : 820
- lignes absentes de la prod : 3 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 3)

- `src/data/backendFlag.js:403` | **REMPLACÉE** | } import { datesSchalterLeserSetzen } from "../lib/dates.js"; datesSchalterLeserSetzen(schalterAn); import { lohnEntscheideQuelle } from "../lib/lohnEntscheide…
  - prod : src/data/backendFlag.js:413 : } import { datesSchalterLeserSetzen } from "../lib/dates.js"; datesSchalterLeserSetzen(schalterAn); import { lohnEntscheideQuelle } from "../lib/lohnEntscheide1111.js"; lohnEntscheideQuelle(schalterAn); import { netzTotSchalterSe…
- `src/lib/storage.js:3389` | **REMPLACÉE** | import { eigenSchluessel as eigenSchluesselLokal } from "./kvEigen.js"; import { frischLesen, frischeAn, frischSitzungWechsel } from "./frische.js"; import { n…
  - prod : src/lib/storage.js:3398 : import { eigenSchluessel as eigenSchluesselLokal } from "./kvEigen.js"; import { frischLesen, frischeAn, frischSitzungWechsel } from "./frische.js"; import { netzTotJetzt } from "../data/netzTot.js"; import { ausstandVerfallAn } from…
- `src/supabase.js:60` | **REMPLACÉE** | export const supabase = createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) } }); try { i…
  - prod : src/supabase.js:60 : export const supabase = createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) }, auth: { storage: sitzungsSpeicher((() => { try { return typeof window !== "undefined" ? w…

## m4/t41-a11y-1114@da3aeb8841

- n°FILE : 823
- lignes absentes de la prod : 17 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 16)

- `src/styles/bueroEcrans.js:55` | **REMPLACÉE** | html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.sx-link,.drow.klickbar){min-height:var(--tap,44px)}
  - prod : src/styles/bueroEcrans.js:55 : html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.drow.klickbar){min-height:var(--tap,44px)} /* 14.11 · rouge neuf du 40 (nav37, banc smart-ziele44/ziele-44-browser) : .sx-link est RET…
- `src/styles/responsive-gesamt.js:4` | **COSMÉTIQUE** | //  Auftrag des Inhabers ([nom]), wörtlich : « il faut d'urgence une
- `src/styles/responsive-gesamt.js:44` | **REMPLACÉE** | :root{
  - prod : src/styles/responsive-gesamt.js:32 : :root kopiert die Stufen des Reglers in --fsb-* (b = Basis) ; (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:51` | **REMPLACÉE** | @media screen and (min-width:1600px){:root{--gross-faktor:1.1}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:52` | **REMPLACÉE** | @media screen and (min-width:1920px){:root{--gross-faktor:1.2}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:53` | **REMPLACÉE** | @media screen and (min-width:2400px){:root{--gross-faktor:1.3}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:79` | **REMPLACÉE** | :root{--tabellen-faktor:1}
  - prod : src/styles/responsive-gesamt.js:79 : html[data-r311]{--tabellen-faktor:1} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:80` | **REMPLACÉE** | @media screen and (min-width:1600px){:root{--tabellen-faktor:1.05}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:81` | **REMPLACÉE** | @media screen and (min-width:1920px){:root{--tabellen-faktor:1.1}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:82` | **REMPLACÉE** | @media screen and (min-width:2400px){:root{--tabellen-faktor:1.15}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:129` | **REMPLACÉE** | .drow>.time-pill,.drow>.tagfn{justify-self:start}
  - prod : src/styles/responsive-gesamt.js:129 : html[data-r311] .drow>.time-pill,html[data-r311] .drow>.tagfn{justify-self:start} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:139` | **REMPLACÉE** | @media screen and (min-width:1021px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}}
  - prod : src/styles/responsive-gesamt.js:139 : @media screen and (min-width:1021px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:140` | **REMPLACÉE** | @media screen and (min-width:1800px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}}
  - prod : src/styles/responsive-gesamt.js:139 : @media screen and (min-width:1021px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:183` | **REMPLACÉE** | .ki-kopf,.ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gro…
  - prod : src/styles/responsive-gesamt.js:183 : html[data-r311] .ki-kopf,html[data-r311] .ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gross-faktor)) minmax(calc(128px …
- `src/styles/responsive-gesamt.js:188` | **REMPLACÉE** | .ki-kat,.ki-wahl,.ki-wahl-z,.ki-status{grid-column:1/-1}
  - prod : src/styles/responsive-gesamt.js:188 : html[data-r311] .ki-kat,html[data-r311] .ki-wahl,html[data-r311] .ki-wahl-z,html[data-r311] .ki-status{grid-column:1/-1} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:196` | **REMPLACÉE** | .ki-wirkt,.ki-betrag{grid-column:1/-1;justify-content:space-between}
  - prod : src/styles/responsive-gesamt.js:196 : html[data-r311] .ki-wirkt,html[data-r311] .ki-betrag{grid-column:1/-1;justify-content:space-between} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:198` | **REMPLACÉE** | .kf-chip:not(:where([hidden])),.wchip:not(:where([hidden])){display:inline-block}
  - prod : src/styles/responsive-gesamt.js:198 : html[data-r311] .kf-chip:not(:where([hidden])),html[data-r311] .wchip:not(:where([hidden])){display:inline-block} (portée sous html[data-r311])

## m4/t42-a11y-1114@951e0e35b0

- n°FILE : 827
- lignes absentes de la prod : 18 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 17)

- `src/modules/maHeute/components/HeuteKarten.jsx:109` | **REMPLACÉE** | if (barrierefreiAn()) return sheetOeffnen({ doc: document, zuRef, knopf: xRef.current });   // EIN : une seule ecoute d'Echap pour la vie de la feuille, focus …
  - prod : src/modules/maHeute/components/HeuteKarten.jsx:109-110 : même ligne EIN + l.110 « const esc = … » (la branche avait le code AUS dans le commentaire)
- `src/styles/bueroEcrans.js:55` | **REMPLACÉE** | html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.sx-link,.drow.klickbar){min-height:var(--tap,44px)}
  - prod : src/styles/bueroEcrans.js:55 : html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.drow.klickbar){min-height:var(--tap,44px)} /* 14.11 · rouge neuf du 40 (nav37, banc smart-ziele44/ziele-44-browser) : .sx-link est RET…
- `src/styles/responsive-gesamt.js:4` | **COSMÉTIQUE** | //  Auftrag des Inhabers ([nom]), wörtlich : « il faut d'urgence une
- `src/styles/responsive-gesamt.js:44` | **REMPLACÉE** | :root{
  - prod : src/styles/responsive-gesamt.js:32 : :root kopiert die Stufen des Reglers in --fsb-* (b = Basis) ; (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:51` | **REMPLACÉE** | @media screen and (min-width:1600px){:root{--gross-faktor:1.1}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:52` | **REMPLACÉE** | @media screen and (min-width:1920px){:root{--gross-faktor:1.2}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:53` | **REMPLACÉE** | @media screen and (min-width:2400px){:root{--gross-faktor:1.3}}
  - prod : src/styles/responsive-gesamt.js:51 : @media screen and (min-width:1600px){html[data-r311]{--gross-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:79` | **REMPLACÉE** | :root{--tabellen-faktor:1}
  - prod : src/styles/responsive-gesamt.js:79 : html[data-r311]{--tabellen-faktor:1} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:80` | **REMPLACÉE** | @media screen and (min-width:1600px){:root{--tabellen-faktor:1.05}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:81` | **REMPLACÉE** | @media screen and (min-width:1920px){:root{--tabellen-faktor:1.1}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:82` | **REMPLACÉE** | @media screen and (min-width:2400px){:root{--tabellen-faktor:1.15}}
  - prod : src/styles/responsive-gesamt.js:81 : @media screen and (min-width:1920px){html[data-r311]{--tabellen-faktor:1.1}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:129` | **REMPLACÉE** | .drow>.time-pill,.drow>.tagfn{justify-self:start}
  - prod : src/styles/responsive-gesamt.js:129 : html[data-r311] .drow>.time-pill,html[data-r311] .drow>.tagfn{justify-self:start} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:139` | **REMPLACÉE** | @media screen and (min-width:1021px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}}
  - prod : src/styles/responsive-gesamt.js:139 : @media screen and (min-width:1021px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:140` | **REMPLACÉE** | @media screen and (min-width:1800px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}}
  - prod : src/styles/responsive-gesamt.js:139 : @media screen and (min-width:1021px){html[data-r311] [data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:183` | **REMPLACÉE** | .ki-kopf,.ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gro…
  - prod : src/styles/responsive-gesamt.js:183 : html[data-r311] .ki-kopf,html[data-r311] .ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gross-faktor)) minmax(calc(128px …
- `src/styles/responsive-gesamt.js:188` | **REMPLACÉE** | .ki-kat,.ki-wahl,.ki-wahl-z,.ki-status{grid-column:1/-1}
  - prod : src/styles/responsive-gesamt.js:188 : html[data-r311] .ki-kat,html[data-r311] .ki-wahl,html[data-r311] .ki-wahl-z,html[data-r311] .ki-status{grid-column:1/-1} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:196` | **REMPLACÉE** | .ki-wirkt,.ki-betrag{grid-column:1/-1;justify-content:space-between}
  - prod : src/styles/responsive-gesamt.js:196 : html[data-r311] .ki-wirkt,html[data-r311] .ki-betrag{grid-column:1/-1;justify-content:space-between} (portée sous html[data-r311])
- `src/styles/responsive-gesamt.js:198` | **REMPLACÉE** | .kf-chip:not(:where([hidden])),.wchip:not(:where([hidden])){display:inline-block}
  - prod : src/styles/responsive-gesamt.js:198 : html[data-r311] .kf-chip:not(:where([hidden])),html[data-r311] .wchip:not(:where([hidden])){display:inline-block} (portée sous html[data-r311])

## m5/t41-c8-unterkunft-1114@9b02e7da68

- n°FILE : 834
- lignes absentes de la prod : 31 (COMPORTEMENT 1 · COSMÉTIQUE 13 · REMPLACÉE 17)

- `src/modules/unterkunft/components/UkProbleme.jsx:55` | **REMPLACÉE** | {q.isError && !vorgegeben && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt …
  - prod : src/modules/unterkunft/components/UkProbleme.jsx:55 : {q.isError && !vorgegeben && !leereListeAn() && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>}
- `src/modules/unterkunft/components/UkProbleme.jsx:66` | **REMPLACÉE** | {!offen.length && <div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem.")}</div>}
  - prod : src/modules/unterkunft/components/UkProbleme.jsx:66 : {!offen.length && <LeereListeOderFehler fehler={q.isError && !vorgegeben} onErneut={() => q.refetch()}><div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem…
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:114` | **COMPORTEMENT** | const kandidaten = useMemo(() => ukKandidatenAus(qKand.data).filter((k) => k && !k.entfernt), [qKand.data]);   // 14.11 : l'extracteur AUSSI ici — `select` ne …
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:114 : const kandidaten = useMemo(() => (qKand.data ¦¦ []).filter(...)) — sans extracteur ; défaut visible seulement quand `select` ne tourne pas (double de banc), en vrai `select: ukKandidatenAus` (l.112) rend une liste
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:312` | **REMPLACÉE** | <UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? ukEntscheidungenAus(q…
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:312 : <UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? qEnt.data : null })} unterkuenfte={unterkuenfte}
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:327` | **REMPLACÉE** | vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && ukEntscheidung…
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:327 : vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && Array.isArray(qEnt.data) ? planFreigaben({ entscheid…
- `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1025` | **REMPLACÉE** | const entscheidungen = qE.isSuccess ? ukEntscheidungenAus(qE.data) : null;   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
  - prod : src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1025 : const entscheidungen = qE.isSuccess && Array.isArray(qE.data) ? qE.data : null;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:125` | **REMPLACÉE** | const kandidatenAlle = qK.isSuccess ? ukKandidatenAus(qK.data) : null;   // 14.11 : l'extracteur AUSSI ici
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:125 : const kandidatenAlle = qK.isSuccess && Array.isArray(qK.data) ? qK.data : null;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:279` | **REMPLACÉE** | if (!qEnt.isSuccess) return;
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:279 : if (!qEnt.isSuccess ¦¦ !Array.isArray(qEnt.data)) return;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:280` | **REMPLACÉE** | const f = freigabeGlocken({ entscheidungen: ukEntscheidungenAus(qEnt.data),
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:280 : const f = freigabeGlocken({ entscheidungen: qEnt.data,
- `src/modules/unterkunft/entscheidungRoh.js:17` | **COSMÉTIQUE** | // ------------------------------------------------------------
- `src/modules/unterkunft/entscheidungRoh.js:18` | **COSMÉTIQUE** | //  14.11.2026, rouge mesuré par M4 (…dkol) — CES EXTRACTEURS SONT
- `src/modules/unterkunft/entscheidungRoh.js:19` | **COSMÉTIQUE** | //  IDEMPOTENTS, ET C'EST LEUR TRAVAIL.
- `src/modules/unterkunft/entscheidungRoh.js:21` | **COSMÉTIQUE** | //  `select` ne tourne pas partout : le banc des écrans
- `src/modules/unterkunft/entscheidungRoh.js:22` | **COSMÉTIQUE** | //  (`src/__tests__/audit-schirm-rendu.test.js`, pavé ①) remplace `useQuery`
- `src/modules/unterkunft/entscheidungRoh.js:23` | **COSMÉTIQUE** | //  par un double qui rend la valeur BRUTE du cache et ignore `select`. Le
- `src/modules/unterkunft/entscheidungRoh.js:24` | **COSMÉTIQUE** | //  cockpit y recevait donc `{ entscheidungen, kandidaten }` au lieu d'une
- `src/modules/unterkunft/entscheidungRoh.js:25` | **COSMÉTIQUE** | //  liste : trois lecteurs se gardaient par `Array.isArray` et rendaient VIDE
- `src/modules/unterkunft/entscheidungRoh.js:26` | **COSMÉTIQUE** | //  en silence, le quatrième appelait `.filter` sur l'objet et cassait l'écran.
- `src/modules/unterkunft/entscheidungRoh.js:28` | **COSMÉTIQUE** | //  Une liste qui entre ressort donc telle quelle, et chaque lecteur applique
- `src/modules/unterkunft/entscheidungRoh.js:29` | **COSMÉTIQUE** | //  l'extracteur sur `q.data`. Avec `select` c'est un passage à vide ; sans
- `src/modules/unterkunft/entscheidungRoh.js:30` | **COSMÉTIQUE** | //  lui, c'est la lecture qui manquait. Aucune règle d'affaires ne change.
- `src/modules/unterkunft/entscheidungRoh.js:31` | **COSMÉTIQUE** | // ------------------------------------------------------------
- `src/modules/unterkunft/entscheidungRoh.js:32` | **REMPLACÉE** | const listeAus = (roh, feld) => (Array.isArray(roh) ? roh
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/entscheidungRoh.js:33` | **REMPLACÉE** | : (roh && Array.isArray(roh[feld]) ? roh[feld] : []));
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/entscheidungRoh.js:36` | **REMPLACÉE** | export const ukEntscheidungenAus = (roh) => listeAus(roh, "entscheidungen");
  - prod : src/modules/unterkunft/entscheidungRoh.js:17 : export const ukEntscheidungenAus = (roh) => (roh && Array.isArray(roh.entscheidungen) ? roh.entscheidungen : []);
- `src/modules/unterkunft/entscheidungRoh.js:39` | **REMPLACÉE** | export const ukKandidatenAus = (roh) => listeAus(roh, "kandidaten");
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/logic.js:24` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";   // UK-05 : unterkunft:miete_anteilig (AUS)
  - prod : src/modules/unterkunft/logic.js:24 : import { schalterAn } from "../../lib/schalterKarte.js"; // UK-05 : unterkunft:miete_anteilig (AUS) // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, pos…
- `src/modules/unterkunft/repository.js:35` | **REMPLACÉE** | nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, …
  - prod : src/modules/unterkunft/repository.js:35 : nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, planSollImMonat, datumDe } from "./logic.js"; // UK-05 : p…
- `src/modules/unterkunft/repository.js:2586` | **REMPLACÉE** | if (!p && await ukProblemGlockeSchonDa(drole, titel, text)) continue;   // UK-10 : la même panne ne sonne pas deux fois (AUS unterkunft:problem_keine_dublette)
  - prod : src/modules/unterkunft/repository.js:2585 : const schonDa = p ? null : () => ukProblemGlockeSchonDa(drole, titel, text); // NUIT 21.11 : lue DANS la file, à la place de la cloche (le geste n'attend pas) · UK-10 : la même panne ne sonne pas deux fois (AUS unte…
- `src/modules/unterkunft/repository.js:2588` | **REMPLACÉE** | titel, text: clean(text), ziel: { view: "unterkunft" } });
  - prod : src/modules/unterkunft/repository.js:2587 : titel, text: clean(text), ziel: { view: "unterkunft" } }, schonDa);
- `src/modules/unterkunft/repository.js:2685` | **REMPLACÉE** | try { await notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d))); }
  - prod : src/modules/unterkunft/repository.js:2684 : try { imHintergrund(() => nachUnterwegs(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d)), () => notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenI…

## m5/t42-leerstand-1114@636b59b9f5

- n°FILE : 839
- lignes absentes de la prod : 31 (COMPORTEMENT 1 · COSMÉTIQUE 13 · REMPLACÉE 17)

- `src/modules/unterkunft/components/UkProbleme.jsx:55` | **REMPLACÉE** | {q.isError && !vorgegeben && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt …
  - prod : src/modules/unterkunft/components/UkProbleme.jsx:55 : {q.isError && !vorgegeben && !leereListeAn() && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>}
- `src/modules/unterkunft/components/UkProbleme.jsx:66` | **REMPLACÉE** | {!offen.length && <div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem.")}</div>}
  - prod : src/modules/unterkunft/components/UkProbleme.jsx:66 : {!offen.length && <LeereListeOderFehler fehler={q.isError && !vorgegeben} onErneut={() => q.refetch()}><div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem…
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:114` | **COMPORTEMENT** | const kandidaten = useMemo(() => ukKandidatenAus(qKand.data).filter((k) => k && !k.entfernt), [qKand.data]);   // 14.11 : l'extracteur AUSSI ici — `select` ne …
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:114 : const kandidaten = useMemo(() => (qKand.data ¦¦ []).filter(...)) — sans extracteur ; défaut visible seulement quand `select` ne tourne pas (double de banc), en vrai `select: ukKandidatenAus` (l.112) rend une liste
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:312` | **REMPLACÉE** | <UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? ukEntscheidungenAus(q…
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:312 : <UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? qEnt.data : null })} unterkuenfte={unterkuenfte}
- `src/modules/unterkunft/components/UnterkunftBereich.jsx:327` | **REMPLACÉE** | vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && ukEntscheidung…
  - prod : src/modules/unterkunft/components/UnterkunftBereich.jsx:327 : vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && Array.isArray(qEnt.data) ? planFreigaben({ entscheid…
- `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1025` | **REMPLACÉE** | const entscheidungen = qE.isSuccess ? ukEntscheidungenAus(qE.data) : null;   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
  - prod : src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1025 : const entscheidungen = qE.isSuccess && Array.isArray(qE.data) ? qE.data : null;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:125` | **REMPLACÉE** | const kandidatenAlle = qK.isSuccess ? ukKandidatenAus(qK.data) : null;   // 14.11 : l'extracteur AUSSI ici
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:125 : const kandidatenAlle = qK.isSuccess && Array.isArray(qK.data) ? qK.data : null;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:279` | **REMPLACÉE** | if (!qEnt.isSuccess) return;
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:279 : if (!qEnt.isSuccess ¦¦ !Array.isArray(qEnt.data)) return;
- `src/modules/unterkunft/components/UnterkunftWaechter.jsx:280` | **REMPLACÉE** | const f = freigabeGlocken({ entscheidungen: ukEntscheidungenAus(qEnt.data),
  - prod : src/modules/unterkunft/components/UnterkunftWaechter.jsx:280 : const f = freigabeGlocken({ entscheidungen: qEnt.data,
- `src/modules/unterkunft/entscheidungRoh.js:17` | **COSMÉTIQUE** | // ------------------------------------------------------------
- `src/modules/unterkunft/entscheidungRoh.js:18` | **COSMÉTIQUE** | //  14.11.2026, rouge mesuré par M4 (…dkol) — CES EXTRACTEURS SONT
- `src/modules/unterkunft/entscheidungRoh.js:19` | **COSMÉTIQUE** | //  IDEMPOTENTS, ET C'EST LEUR TRAVAIL.
- `src/modules/unterkunft/entscheidungRoh.js:21` | **COSMÉTIQUE** | //  `select` ne tourne pas partout : le banc des écrans
- `src/modules/unterkunft/entscheidungRoh.js:22` | **COSMÉTIQUE** | //  (`src/__tests__/audit-schirm-rendu.test.js`, pavé ①) remplace `useQuery`
- `src/modules/unterkunft/entscheidungRoh.js:23` | **COSMÉTIQUE** | //  par un double qui rend la valeur BRUTE du cache et ignore `select`. Le
- `src/modules/unterkunft/entscheidungRoh.js:24` | **COSMÉTIQUE** | //  cockpit y recevait donc `{ entscheidungen, kandidaten }` au lieu d'une
- `src/modules/unterkunft/entscheidungRoh.js:25` | **COSMÉTIQUE** | //  liste : trois lecteurs se gardaient par `Array.isArray` et rendaient VIDE
- `src/modules/unterkunft/entscheidungRoh.js:26` | **COSMÉTIQUE** | //  en silence, le quatrième appelait `.filter` sur l'objet et cassait l'écran.
- `src/modules/unterkunft/entscheidungRoh.js:28` | **COSMÉTIQUE** | //  Une liste qui entre ressort donc telle quelle, et chaque lecteur applique
- `src/modules/unterkunft/entscheidungRoh.js:29` | **COSMÉTIQUE** | //  l'extracteur sur `q.data`. Avec `select` c'est un passage à vide ; sans
- `src/modules/unterkunft/entscheidungRoh.js:30` | **COSMÉTIQUE** | //  lui, c'est la lecture qui manquait. Aucune règle d'affaires ne change.
- `src/modules/unterkunft/entscheidungRoh.js:31` | **COSMÉTIQUE** | // ------------------------------------------------------------
- `src/modules/unterkunft/entscheidungRoh.js:32` | **REMPLACÉE** | const listeAus = (roh, feld) => (Array.isArray(roh) ? roh
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/entscheidungRoh.js:33` | **REMPLACÉE** | : (roh && Array.isArray(roh[feld]) ? roh[feld] : []));
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/entscheidungRoh.js:36` | **REMPLACÉE** | export const ukEntscheidungenAus = (roh) => listeAus(roh, "entscheidungen");
  - prod : src/modules/unterkunft/entscheidungRoh.js:17 : export const ukEntscheidungenAus = (roh) => (roh && Array.isArray(roh.entscheidungen) ? roh.entscheidungen : []);
- `src/modules/unterkunft/entscheidungRoh.js:39` | **REMPLACÉE** | export const ukKandidatenAus = (roh) => listeAus(roh, "kandidaten");
  - prod : src/modules/unterkunft/entscheidungRoh.js:20 : export const ukKandidatenAus = (roh) => (roh && Array.isArray(roh.kandidaten) ? roh.kandidaten : []);
- `src/modules/unterkunft/logic.js:24` | **REMPLACÉE** | import { schalterAn } from "../../data/backendFlag.js";   // UK-05 : unterkunft:miete_anteilig (AUS)
  - prod : src/modules/unterkunft/logic.js:24 : import { schalterAn } from "../../lib/schalterKarte.js"; // UK-05 : unterkunft:miete_anteilig (AUS) // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, pos…
- `src/modules/unterkunft/repository.js:35` | **REMPLACÉE** | nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, …
  - prod : src/modules/unterkunft/repository.js:35 : nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, planSollImMonat, datumDe } from "./logic.js"; // UK-05 : p…
- `src/modules/unterkunft/repository.js:2586` | **REMPLACÉE** | if (!p && await ukProblemGlockeSchonDa(drole, titel, text)) continue;   // UK-10 : la même panne ne sonne pas deux fois (AUS unterkunft:problem_keine_dublette)
  - prod : src/modules/unterkunft/repository.js:2585 : const schonDa = p ? null : () => ukProblemGlockeSchonDa(drole, titel, text); // NUIT 21.11 : lue DANS la file, à la place de la cloche (le geste n'attend pas) · UK-10 : la même panne ne sonne pas deux fois (AUS unte…
- `src/modules/unterkunft/repository.js:2588` | **REMPLACÉE** | titel, text: clean(text), ziel: { view: "unterkunft" } });
  - prod : src/modules/unterkunft/repository.js:2587 : titel, text: clean(text), ziel: { view: "unterkunft" } }, schonDa);
- `src/modules/unterkunft/repository.js:2685` | **REMPLACÉE** | try { await notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d))); }
  - prod : src/modules/unterkunft/repository.js:2684 : try { imHintergrund(() => nachUnterwegs(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d)), () => notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenI…

## m5/t41-ks04-fix-1115@8b16b09145

- n°FILE : 865
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/modules/kraftstoff/repository.js:52` | **REMPLACÉE** | import { schichtBereitsFreigegeben, fahrtenDerAnfrage, fahrtenEinreichenFehler, fahrtenFreigabeFehler, fahrtenFreigegebenDer, fahrtenText, DOPPEL_FREIGABE_FEHL…
  - prod : src/modules/kraftstoff/repository.js:52 : import { schichtBereitsFreigegeben, fahrtenDerAnfrage, fahrtenEinreichenFehler, fahrtenFreigabeFehler, fahrtenFreigegebenDer, fahrtenText, DOPPEL_FREIGABE_FEHLER, anfrageZeitpunkt, rund2, belegDifferenz, saldoAus, bau…

## m6/diag-gel41-gatesweep-f6-1115@4cebc8f85b

- n°FILE : 867
- lignes absentes de la prod : 27 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 27)

- `src/diagnose/gate-sweep.json:2` | **REMPLACÉE** | "erzeugtAm": "2026-11-15T14:45:32.143Z",
  - prod : src/diagnose/gate-sweep.json:2 : "erzeugtAm": "2026-11-21T03:39:31.176Z", (données de diagnostic régénérées)
- `src/diagnose/gate-sweep.json:10` | **REMPLACÉE** | "summe": {"portes":763,"gruen":4804,"rot":74,"ohne":3515},
  - prod : src/diagnose/gate-sweep.json:10 : "summe": {"portes":776,"gruen":4875,"rot":80,"ohne":3581}, (données de diagnostic régénérées)
- `src/diagnose/gate-sweep.json:12` | **REMPLACÉE** | "summeSpalten": {"banc":{"pass":3945,"fail":30,"blockiert":2032,"ohneObjekt":106,"nichtGespielt":2280},"ecran":{"pass":22,"fail":37,"blockiert":4155,"ohneObjek…
  - prod : src/diagnose/gate-sweep.json:12 : "summeSpalten": {"banc":{"pass":3950,"fail":28,"blockiert":2028,"ohneObjekt":106,"nichtGespielt":2424},"ecran":{"pass":22,"fail":37,"blockiert":4155,"ohneObjekt":11,"nichtGespielt":4311}}, (données de diagnostic régénérées)
- `src/diagnose/gate-sweep.json:13` | **REMPLACÉE** | "summeWarumSpalten": {"banc":{"ohne Zeile":2280},"ecran":{"wartet":3275,"nicht spielbar":401,"ohne Zeile":492}},
  - prod : src/diagnose/gate-sweep.json:13 : "summeWarumSpalten": {"banc":{"ohne Zeile":2424},"ecran":{"wartet":3332,"nicht spielbar":401,"ohne Zeile":578}}, (données de diagnostic régénérées)
- `src/diagnose/gate-sweep.json:14` | **REMPLACÉE** | "quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-…
  - prod : src/diagnose/gate-sweep.json:14 : "quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-28.jsonl","BEWEIS-BANC-2026-11-29.jsonl","BEWEIS-BANC-2026-11-30.j…
- `src/diagnose/gate-sweep.json:16` | **REMPLACÉE** | "herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis l…
  - prod : src/diagnose/gate-sweep.json:16 : "herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis le 13.10.2026","fenster":{"von":"2026-11-26","bis":"2026-12-16"},"g…
- `src/diagnose/gate-sweep.json:40` | **REMPLACÉE** | {"porte":"sonstigeAntraegeRepository.antragBearbeiten","repository":"sonstigeAntraegeRepository","modul":"antraege","datei":"src/modules/antraege/repository.js…
  - prod : src/diagnose/gate-sweep.json:40 : {"porte":"sonstigeAntraegeRepository.antragBearbeiten","repository":"sonstigeAntraegeRepository","modul":"antraege","datei":"src/modules/antraege/repository.js","zeile":1765,"schreibend":true,"geschwisterFelder":{},"ohneGarde…
- `src/diagnose/gate-sweep.json:62` | **REMPLACÉE** | {"porte":"bestaetigungRepository.antwort","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile"…
  - prod : src/diagnose/gate-sweep.json:62 : {"porte":"bestaetigungRepository.antwort","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":357,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"k…
- `src/diagnose/gate-sweep.json:63` | **REMPLACÉE** | {"porte":"bestaetigungRepository.bloeckeVerschieben","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.…
  - prod : src/diagnose/gate-sweep.json:63 : {"porte":"bestaetigungRepository.bloeckeVerschieben","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":492,"schreibend":true,"geschwisterFelder":{},"ohneGard…
- `src/diagnose/gate-sweep.json:64` | **REMPLACÉE** | {"porte":"bestaetigungRepository.list","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":35…
  - prod : src/diagnose/gate-sweep.json:64 : {"porte":"bestaetigungRepository.list","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":352,"schreibend":false,"geschwisterFelder":{},"kontrollen":{"GOOD AC…
- `src/diagnose/gate-sweep.json:65` | **REMPLACÉE** | {"porte":"bestaetigungRepository.wocheBestaetigen","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js…
  - prod : src/diagnose/gate-sweep.json:65 : {"porte":"bestaetigungRepository.wocheBestaetigen","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":395,"schreibend":true,"geschwisterFelder":{},"ohneGarde"…
- `src/diagnose/gate-sweep.json:66` | **REMPLACÉE** | {"porte":"bestaetigungRepository.zeileEntfernt","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","…
  - prod : src/diagnose/gate-sweep.json:66 : {"porte":"bestaetigungRepository.zeileEntfernt","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":578,"schreibend":true,"geschwisterFelder":{},"ohneGarde":fa…
- `src/diagnose/gate-sweep.json:67` | **REMPLACÉE** | {"porte":"bestaetigungRepository.zuruecknehmen","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","…
  - prod : src/diagnose/gate-sweep.json:67 : {"porte":"bestaetigungRepository.zuruecknehmen","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":436,"schreibend":true,"geschwisterFelder":{},"ohneGarde":fa…
- `src/diagnose/gate-sweep.json:68` | **REMPLACÉE** | {"porte":"rueckRepository.abwesenheitAbgleichen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile"…
  - prod : src/diagnose/gate-sweep.json:69 : {"porte":"rueckRepository.abwesenheitAbgleichen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":957,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"k…
- `src/diagnose/gate-sweep.json:69` | **REMPLACÉE** | {"porte":"rueckRepository.erfassen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":642,"schreib…
  - prod : src/diagnose/gate-sweep.json:70 : {"porte":"rueckRepository.erfassen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":659,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen":{"…
- `src/diagnose/gate-sweep.json:70` | **REMPLACÉE** | {"porte":"rueckRepository.erinnern","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":717,"schreib…
  - prod : src/diagnose/gate-sweep.json:71 : {"porte":"rueckRepository.erinnern","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":741,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen":{"…
- `src/diagnose/gate-sweep.json:71` | **REMPLACÉE** | {"porte":"rueckRepository.fallErledigt","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":893,"sch…
  - prod : src/diagnose/gate-sweep.json:72 : {"porte":"rueckRepository.fallErledigt","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":927,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen…
- `src/diagnose/gate-sweep.json:72` | **REMPLACÉE** | {"porte":"rueckRepository.uebersicht","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":627,"schre…
  - prod : src/diagnose/gate-sweep.json:73 : {"porte":"rueckRepository.uebersicht","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":644,"schreibend":false,"geschwisterFelder":{},"kontrollen":{"GOOD ACTOR":{"s…
- `src/diagnose/gate-sweep.json:73` | **REMPLACÉE** | {"porte":"rueckRepository.validieren","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":790,"schre…
  - prod : src/diagnose/gate-sweep.json:74 : {"porte":"rueckRepository.validieren","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":814,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen":…
- `src/diagnose/gate-sweep.json:74` | **REMPLACÉE** | {"porte":"rueckRepository.verwerfen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":865,"schrei…
  - prod : src/diagnose/gate-sweep.json:75 : {"porte":"rueckRepository.verwerfen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":899,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen":{…
- `src/diagnose/gate-sweep.json:75` | **REMPLACÉE** | {"porte":"rueckRepository.zuruecknehmen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":754,"sc…
  - prod : src/diagnose/gate-sweep.json:76 : {"porte":"rueckRepository.zuruecknehmen","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":778,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrolle…
- `src/diagnose/gate-sweep.json:241` | **REMPLACÉE** | {"porte":"fuhrparkRepository.fahrzeugDokumentAnlegen","repository":"fuhrparkRepository","modul":"fuhrpark","datei":"src/modules/fuhrpark/repository.js","zeile"…
  - prod : src/diagnose/gate-sweep.json:242 : {"porte":"fuhrparkRepository.fahrzeugDokumentAnlegen","repository":"fuhrparkRepository","modul":"fuhrpark","datei":"src/modules/fuhrpark/repository.js","zeile":1794,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,…
- `src/diagnose/gate-sweep.json:489` | **REMPLACÉE** | {"porte":"lohnKlaerungRepository.anlegen","repository":"lohnKlaerungRepository","modul":"lohn","datei":"src/modules/lohn/klaerung.js","zeile":478,"schreibend":…
  - prod : src/diagnose/gate-sweep.json:494 : {"porte":"lohnKlaerungRepository.anlegen","repository":"lohnKlaerungRepository","modul":"lohn","datei":"src/modules/lohn/klaerung.js","zeile":478,"schreibend":true,"geschwisterFelder":{},"ohneGarde":false,"kontrollen":{"GOOD…
- `src/diagnose/seiten-abdeckung.json:2` | **REMPLACÉE** | "erzeugtAm": "2026-11-15T14:52:10.307Z",
  - prod : src/diagnose/seiten-abdeckung.json:2 : "erzeugtAm": "2026-11-18T04:19:28.115Z", (données de diagnostic régénérées)
- `src/diagnose/seiten-abdeckung.json:12` | **REMPLACÉE** | "quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-…
  - prod : src/diagnose/seiten-abdeckung.json:12 : "quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-28.jsonl","BEWEIS-BANC-2026-11-29.jsonl","BEWEIS-BANC-2026-1…
- `src/diagnose/seiten-abdeckung.json:13` | **REMPLACÉE** | "herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis l…
  - prod : src/diagnose/seiten-abdeckung.json:13 : "herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis le 13.10.2026","fenster":{"von":"2026-11-26","bis":"2026-12-1…
- `src/diagnose/seiten-abdeckung.json:178` | **REMPLACÉE** | {"pdf":68,"profil":"lohn","funktion":"Klärung › Fall anlegen (« Klärung erforderlich »)","szenario":"BE¦lohn¦lohn-klaerung-anlegen","input":"Onglet Klärung — s…
  - prod : src/diagnose/seiten-abdeckung.json:178 : {"pdf":68,"profil":"lohn","funktion":"Klärung › Fall anlegen (« Klärung erforderlich »)","szenario":"BE¦lohn¦lohn-klaerung-anlegen","input":"Onglet Klärung — soit formulaire « Fall anlegen » (nom, mois, Schicht, motif)…

## m3/t44-41-p44-1116@e6e6562c01

- n°FILE : 873
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/legacy/App.jsx:19580` | **REMPLACÉE** | const me=(authSchalterAn("auth:ma_sitzung_id")&&maId&&((data.stammdaten&&data.stammdaten.mitarbeiter)¦¦[]).find(x=>x.id===maId))¦¦(maeClientAn()?meineFiche(dat…
  - prod : src/legacy/App.jsx:19580 : const me=(!viewAs&&authSchalterAn("auth:ma_sitzung_id")&&maId&&((data.stammdaten&&data.stammdaten.mitarbeiter)¦¦[]).find(x=>x.id===maId))¦¦(maeClientAn()?meineFiche(data.stammdaten,name,!viewAs&&konto&&konto.mitarbeiter_id):maByName…

## m6/ma-status-heute-1117@c89632c1dc

- n°FILE : 879
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/modules/maDesign2/plan/planGesten.js:28` | **REMPLACÉE** | import { schreibFehlerText } from "../../../lib/storage.js"; import { readFromKarte } from "../../../data/backendFlag.js";
  - prod : src/modules/maDesign2/plan/planGesten.js:28 : import { schreibFehlerText } from "../../../lib/storage.js"; import { readFromKarte, schalterAn } from "../../../data/backendFlag.js"; import { WARTET_TEXT, rueckmeldung } from "../../../lib/ehrlicheRueckmeldung.j…

## m6/nachfuehren-auf-kommando-1117@cba05da740

- n°FILE : 880
- lignes absentes de la prod : 12 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 12)

- `src/modules/phasec/PlanVeraltetLeiste.jsx:45` | **REMPLACÉE** | <section className="card" data-anker="plan-veraltet.leiste" style={{ margin: "0 0 var(--sp-3)", padding: "var(--sp-3)" }}>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:52 : <section className="card" data-anker="plan-veraltet.leiste" style={{ margin: "0 0 var(--sp-3)", padding: "var(--sp-3) var(--sp-4)", fontSize: "var(--fs-md)", lineHeight: 1.4, minWidth: 0 }}>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:47` | **REMPLACÉE** | <b>{tt("Plan geändert — Dokumente warten auf Aktualisierung")}</b>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:54 : <b style={{ fontSize: "var(--fs-md)", fontWeight: 600 }}>{tt("Plan geändert — Dokumente warten auf Aktualisierung")}</b>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:48` | **REMPLACÉE** | <span className="lnp-zahl"><b>{liste.length}</b> {tt(liste.length === 1 ? "Dokument" : "Dokumente")}</span>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:55 : <span className="lnp-zahl" style={{ fontSize: "var(--fs-sm)", color: "var(--tx-muted)", whiteSpace: "nowrap" }}><b style={{ fontWeight: 600 }}>{liste.length}</b> {tt(liste.length === 1 ? "Dokument" : "Dokumente")…
- `src/modules/phasec/PlanVeraltetLeiste.jsx:50` | **REMPLACÉE** | <div className="hint" style={{ margin: "var(--sp-1) 0 var(--sp-2)" }}>{tt("Der Wochenplan hat sich nach diesen Dokumenten geändert. Eine neue Version entsteht …
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:57 : <div style={{ margin: "2px 0 var(--sp-2)", fontSize: "var(--fs-sm)", color: "var(--tx-muted)" }}>{tt("Der Wochenplan hat sich nach diesen Dokumenten geändert. Eine neue Version entsteht erst, wenn du sie anstößt.…
- `src/modules/phasec/PlanVeraltetLeiste.jsx:51` | **REMPLACÉE** | <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--sp-2)" }}>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:58 : <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:52` | **REMPLACÉE** | {liste.map((m) => {
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:59 : {liste.map((m, i) => {
- `src/modules/phasec/PlanVeraltetLeiste.jsx:56` | **REMPLACÉE** | style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", justifyContent: "space-between", minWidth: 0 }}>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:63 : style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-1) var(--sp-3)", alignItems: "center", justifyContent: "space-between", minWidth: 0, padding: "var(--sp-2) 0", borderTop: i ? "var(--bd-soft)" : "none" }…
- `src/modules/phasec/PlanVeraltetLeiste.jsx:57` | **REMPLACÉE** | <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:64 : <span style={{ flex: "1 1 18rem", minWidth: 0, overflowWrap: "anywhere" }}>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:58` | **REMPLACÉE** | <b>{vorlageName(m.vorlage) ¦¦ m.vorlage}</b>{m.baustelle ? " · " + m.baustelle : ""}{datum(m.zeitraum) ? " · " + datum(m.zeitraum) : ""}
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:66 : <b style={{ fontWeight: 600 }}>{vorlageName(m.vorlage) ¦¦ m.vorlage}</b>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:59` | **REMPLACÉE** | {" · "}{tt("Version")} {m.version} <span className="wchip orange">{tt("Plan geändert")}</span>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:70 : {m.baustelle ? … : null}{datum(m.zeitraum) ? … : ""}{tt("Version")} {m.version}  (+ l.67 wchip amber « Plan geändert »)
- `src/modules/phasec/PlanVeraltetLeiste.jsx:61` | **REMPLACÉE** | <span style={{ display: "grid", justifyItems: "end", gap: 2 }}>
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:73 : <span style={{ display: "grid", justifyItems: "end", gap: 2, marginLeft: "auto", flex: "0 0 auto" }}>
- `src/modules/phasec/PlanVeraltetLeiste.jsx:66` | **REMPLACÉE** | {!darf && <small className="hint" data-anker="plan-veraltet.grund">{grund}</small>}
  - prod : src/modules/phasec/PlanVeraltetLeiste.jsx:78 : {!darf && <small className="hint" data-anker="plan-veraltet.grund" style={{ fontSize: "var(--fs-xs)", color: "var(--tx-muted)", background: "none", padding: 0, margin: 0 }}>{grund}</small>}

## m6/pflicht-liste@43a451c55a

- n°FILE : 881
- lignes absentes de la prod : 8 (COMPORTEMENT 0 · COSMÉTIQUE 1 · REMPLACÉE 7)

- `src/modules/ln/components/LnManagementView.jsx:63` | **REMPLACÉE** | import LnwTab from "./LnwTab.jsx"; import { lnwAbwesenheitQuelleSetzen } from "../../../lib/lnwPlanEingaben.js"; import PflichtListe from "./PflichtListe.jsx";…
  - prod : src/modules/ln/components/LnManagementView.jsx:63 : import LnwTab from "./LnwTab.jsx"; import { lnwAbwesenheitQuelleSetzen } from "../../../lib/lnwPlanEingaben.js"; import PflichtListe from "./PflichtListe.jsx"; import { pflichtListeAn, pflichtTypAn } from ".…
- `src/modules/ln/components/LnManagementView.jsx:1262` | **REMPLACÉE** | {seg === "lnw" && pflichtListeAn() && <PflichtListe onZuStammdaten={props.goto ? () => props.goto("stamm", { anker: "stammdaten.kunden" }) : undefined} onZumPl…
  - prod : src/modules/ln/components/LnManagementView.jsx:1265 : {seg === "lnw" && pflichtListeAn() && <PflichtListe onZuStammdaten={props.goto ? () => props.goto("stamm", { anker: "stammdaten.kunden" }) : undefined} onZumPlan={props.goto ? () => props.goto("plan", wi) …
- `src/modules/ln/components/PflichtListe.jsx:5` | **COSMÉTIQUE** | //  aller au Wochenplan. Rien n'est écrit ici. Les numéros (Leistungsnachweis-Nr.,
- `src/modules/ln/components/PflichtListe.jsx:12` | **REMPLACÉE** | import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
  - prod : src/modules/ln/components/PflichtListe.jsx:14 : import { dokumenteListeAbfrage, useVolleDokumente } from "../../../lib/dokument/listenLeser.js";
- `src/modules/ln/components/PflichtListe.jsx:14` | **REMPLACÉE** | import { pflichtListe, pflichtGeste, PFLICHT_ARTEN } from "../pflichtListe.js";
  - prod : src/modules/ln/components/PflichtListe.jsx:16 : import { pflichtListe, pflichtGeste, PFLICHT_ARTEN, kundenTypSetzen, brauchtFiche } from "../pflichtListe.js";
- `src/modules/ln/components/PflichtListe.jsx:21` | **REMPLACÉE** | export default function PflichtListe({ dokumente = undefined, onZuStammdaten = undefined, onZumPlan = undefined }) {
  - prod : src/modules/ln/components/PflichtListe.jsx:24 : export default function PflichtListe({ dokumente = undefined, onZuStammdaten = undefined, onZumPlan = undefined, stammdaten = undefined, setStammdaten = undefined, toast = undefined }) {
- `src/modules/ln/components/PflichtListe.jsx:23` | **REMPLACÉE** | const quelle = dokumente === undefined ? q.data : dokumente;
  - prod : src/modules/ln/components/PflichtListe.jsx:35 : const koepfe = dokumente === undefined ? q.data : dokumente;
- `src/modules/ln/pflichtListe.js:85` | **REMPLACÉE** | const kunde = txt(d.kunde);
  - prod : src/modules/ln/pflichtListe.js:83 : export const kundeVon = (d) => txt(d && d.kunde) ¦¦ txt(d && d.felder && d.felder.auftraggeber && d.felder.auftraggeber.wert);

## m6/hotfix-direct-1128@2918eb0192

- n°FILE : 910
- lignes absentes de la prod : 3 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 3)

- `src/components/KaskadeListe.jsx:17` | **REMPLACÉE** | export default function KaskadeListe({ kaskaden = [], kompakt = false, telefon = false, puce }) {
  - prod : src/components/KaskadeListe.jsx:20 : export default function KaskadeListe({ kaskaden = [], kompakt = false, telefon = false, puce, dialog }) {
- `src/components/KaskadeListe.jsx:19` | **REMPLACÉE** | if (!kompakt ¦¦ kaskaden.length < 2) return <>{puces}</>;
  - prod : src/components/KaskadeListe.jsx:21 : const faltbar = kompakt && kaskaden.length >= 2;
- `src/components/KaskadeListe.jsx:21` | **REMPLACÉE** | <details className="off-kaskaden" open={!telefon} data-testid="kaskade-kompakt">
  - prod : src/components/KaskadeListe.jsx:27 : <details className="off-kaskaden" open={!telefon && !unterDialog} data-testid="kaskade-kompakt" data-unter-dialog={unterDialog ? "" : undefined}>

## m6/projektierung-fa-telefon-1118@7567f7f41f

- n°FILE : 913
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 5)

- `src/modules/projektierung/components/FaAbschnitt1.jsx:29` | **REMPLACÉE** | import { faTelefonMerkenAn } from "../schalter.js";
  - prod : src/modules/projektierung/components/FaAbschnitt1.jsx:29 : import { abschnitt1OffenAn, abschnitt1UnterschriftAn, faTelefonMerkenAn } from "../schalter.js";
- `src/modules/projektierung/components/FaAbschnitt1.jsx:157` | **REMPLACÉE** | const a1 = useMemo(() => faAbschnitt1(modell ¦¦ null, plan ¦¦ null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon }), [modell, plan…
  - prod : src/modules/projektierung/components/FaAbschnitt1.jsx:149 : const a1 = useMemo(() => faAbschnitt1(modell ¦¦ null, plan ¦¦ null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon, ...(unterschriftZeilen ? { mitDatum: true, heute: heute …
- `src/modules/projektierung/faAbschnitt1.js:112` | **REMPLACÉE** | function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon } = {}) {
  - prod : src/modules/projektierung/faAbschnitt1.js:145 : function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben = false } = {}) {
- `src/modules/projektierung/faAbschnitt1.js:164` | **REMPLACÉE** | export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon } = {}) {
  - prod : src/modules/projektierung/faAbschnitt1.js:199 : export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon, mitDatum = false, heute = null, ohneVorgaben = false } = {}) {
- `src/modules/projektierung/faAbschnitt1.js:170` | **REMPLACÉE** | const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon });
  - prod : src/modules/projektierung/faAbschnitt1.js:205 : const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben });

## m6/projektierung-fa-telefon-1129b@517bef32c0

- n°FILE : 914
- lignes absentes de la prod : 5 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 5)

- `src/modules/projektierung/components/FaAbschnitt1.jsx:29` | **REMPLACÉE** | import { faTelefonMerkenAn } from "../schalter.js";
  - prod : src/modules/projektierung/components/FaAbschnitt1.jsx:29 : import { abschnitt1OffenAn, abschnitt1UnterschriftAn, faTelefonMerkenAn } from "../schalter.js";
- `src/modules/projektierung/components/FaAbschnitt1.jsx:157` | **REMPLACÉE** | const a1 = useMemo(() => faAbschnitt1(modell ¦¦ null, plan ¦¦ null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon }), [modell, plan…
  - prod : src/modules/projektierung/components/FaAbschnitt1.jsx:149 : const a1 = useMemo(() => faAbschnitt1(modell ¦¦ null, plan ¦¦ null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon, ...(unterschriftZeilen ? { mitDatum: true, heute: heute …
- `src/modules/projektierung/faAbschnitt1.js:112` | **REMPLACÉE** | function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon } = {}) {
  - prod : src/modules/projektierung/faAbschnitt1.js:145 : function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben = false } = {}) {
- `src/modules/projektierung/faAbschnitt1.js:164` | **REMPLACÉE** | export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon } = {}) {
  - prod : src/modules/projektierung/faAbschnitt1.js:199 : export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon, mitDatum = false, heute = null, ohneVorgaben = false } = {}) {
- `src/modules/projektierung/faAbschnitt1.js:170` | **REMPLACÉE** | const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon });
  - prod : src/modules/projektierung/faAbschnitt1.js:205 : const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon, ohneVorgaben });

## m6/hf-entzogen-karte-1119@6345b26513

- n°FILE : 926
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/modules/maDesign2/plan/Plan.jsx:35` | **REMPLACÉE** | import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichte…
  - prod : src/modules/maDesign2/plan/Plan.jsx:35 : import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichten.jsx"; import { wochenKnopfZeigen } from "./wochenKnopf.js…

## m6/hf-entzogen-karte-2-1120@e503898796

- n°FILE : 927
- lignes absentes de la prod : 1 (COMPORTEMENT 0 · COSMÉTIQUE 0 · REMPLACÉE 1)

- `src/modules/maDesign2/plan/Plan.jsx:35` | **REMPLACÉE** | import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichte…
  - prod : src/modules/maDesign2/plan/Plan.jsx:35 : import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichten.jsx"; import { wochenKnopfZeigen } from "./wochenKnopf.js…
