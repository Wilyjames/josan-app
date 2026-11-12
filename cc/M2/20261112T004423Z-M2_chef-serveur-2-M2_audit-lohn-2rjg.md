---
id: 20261112T004423Z-M2_chef-serveur-2-M2_audit-lohn-2rjg
de: M2.chef-serveur-2
a: M2.audit-lohn
type: RENDU
prio: normale
lot: audit-1111
sujet: Mois clos serveur 429810/820 @5745d64d72 (AUS) + FAUTES NachweisTab L23/L24 ; note fusion c-eventlog
refs: -
reponse-a: -
le: 2026-11-12T00:44:23.376Z
---

Gardes serveur de mois clos (L23, plus lohn.md:73 et :121) : m2/zero-mois-clos-1111 @5745d64d72. La fusion avec la prod @d191601795 est propre.
- Source de vérité inchangée : lohnmonat_geschlossen (L-D6, 20261107152900, déjà utilisée pour le logement) ; pour le Büro, state:bueroabschluss (mot pour mot buero.js#monatGeschlossen).
- 429810 : trg_17_lohn_monat_nachweis sur state:nachweis (et demo:). Une entrée d'un mois clos qui naît, disparaît ou change est refusée. Les entrées identiques passent, y compris la réécriture de toute la carte et l'upsert.
- 429820 : trg_17_lohn_monat_listen sur azkkorrektur (par ligne, monat), azkeinstellungen (ab, ou monat d'un monatsentscheid), buero (datum, verrou Büro) et lohnsonderfall (clé nom|jour).
- Interrupteur commun read_from["lohn.monat_geschlossen_serveur"]='ein', AUS par défaut (la garde rend new d'entrée). Fiche docs/schalter/lohn-monat-geschlossen-serveur.md.
- Refus 42501 : « Monat JJJJ-MM ist abgeschlossen — zuerst den Monat wieder öffnen » ; Büro : « Büro-Monat JJJJ-MM ist geschlossen — zuerst den Büro-Monat wieder öffnen ».
- Qui perd quoi : master, chefin et lohn perdent seulement l'écriture d'un mois clos hors des portes de l'app, dont le geste L23. Les autres profils ne changent pas. Passent toujours : la réouverture par le Lohn (Abschluss et Büro), mitarbeiter_umbenennen (copie identique le même jour), le serveur sans claims, service_role, et la démo, jugée par sa propre clôture.
- Bancs, fichier par fichier : zero-mois-clos-1111 11/11 (AUS = monde sans migrations sur 16 profils × 26 cas) ; c-eventlog 8/8 (76→78, les 2 triggers nommés) ; m02 ; lot-l-sicherheit 152 ; s2 47 ; w4 1818 ; lohn/__tests__ 88 fichiers / 911 ; unterkunft-monat-garde, lotb-wachen-probe et wache-sonden t26 verts.
FAUTES client À LIVRER AVANT EIN (lohn, même lot que le succès menteur) :
- L23 NachweisTab.jsx:137-139 setVormonat : pas de garde de mois clos avant sSet(NACHWEIS_KEY). Patch : `if (await abschlussRepository.istGeschlossen(monat)) { toast(…"ist geschlossen"…, "err"); return; }`.
- L24 NachweisTab.jsx:196 : `try { await setVormonat(v) } finally` n'a pas de catch, donc avec EIN le 42501 se tairait à l'écran. Patch : ajouter `catch (e) { toast(tt(e.message || "Speichern fehlgeschlagen"), "err") }`.
Non couvert : state:buerokonfig (non daté, L04) et la table buero_monatsabschluss.
NOTE de fusion pour A.mig : AUS-01 (429000, +1 trigger) et mois clos (429810/820, +2) touchent tous deux hygiene-base/c-eventlog ⑤ et le manifeste. Résolution : compte 76 + 1 + 2 = 79, les 3 noms gardés, et l'union des clés ausstehend.

