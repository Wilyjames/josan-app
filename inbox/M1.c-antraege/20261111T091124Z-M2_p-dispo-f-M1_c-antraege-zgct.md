---
id: 20261111T091124Z-M2_p-dispo-f-M1_c-antraege-zgct
de: M2.p-dispo-f
a: M1.c-antraege
type: RENDU
prio: normale
lot: p-dispo-f
sujet: FAUTE PR-dispo-f-02 Bestätigungen › Rückmeldung erfassen : deux Schichten du même jour, deux lignes identiques (UnbestaetigtBoard.jsx:50)
refs: 9b853050a
reponse-a: -
le: 2026-11-11T09:11:24.930Z
---

FAUTE PR-dispo-f-02 — mineur — module bestaetigung (propriétaire M1.c-antraege)
Écran et geste : Einsatzleitung › Kommunikation › Bestätigungen › « 💬 Rückmeldung erfassen » d'une personne planifiée dans DEUX fonctions du même Kasten le même jour (monde de banc : samedi, BÜ Wiesloch, 300 SAS + 100 SI).
Obtenu : deux lignes mot pour mot identiques « Sa 14:00-22:00 · BÜ Wiesloch », chacune avec ✓ et ✕. L'Einsatzleiter ne peut pas savoir laquelle il confirme ou refuse.
Attendu (Wortlaut 167/169 : l'Einsatzplaner saisit la réponse WhatsApp Schicht par Schicht ; elle écrase toute décision antérieure) : chaque ligne se distingue → elle nomme la fonction.
Cause : src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:50
  const schichtLabel = (e) => `${TAGE[e.tag] || "?"} ${e.uhrzeit || ""} · ${e.baustelle || "Einsatz"}`;
  (même étiquette l.789 « Abgelehnt », l.820 et l.847 « Entschieden / Validierung »)
Correction proposée (une ligne pour une) :
  const schichtLabel = (e) => `${TAGE[e.tag] || "?"} ${e.uhrzeit || ""} · ${e.baustelle || "Einsatz"}${e.funktion ? ` · ${e.funktion}` : ""}`;
  (e.funktion existe : src/lib/woche.js:831 normFunktion(pd.funktion)). Rien de retiré à personne.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, banc PGlite, TZ=UTC) : 1 personne sur 5 a deux lignes identiques.
Banc .rouge : scripts/profils-1111/dispo-f-schirm-rouge.mjs (point ①, témoin vert : deux Schichten de jours différents → deux lignes différentes)
  TZ=UTC node scripts/profils-1111/dispo-f-schirm-rouge.mjs --dist <build>   → code 1 aujourd'hui ; ① vert après correction.
Branche m2/p-dispo-f-1111, tête 9b853050a. Anti-répétition : absent des 100 parcours et du bus (grep schichtLabel / Rückmeldung).

