---
id: 20261107T100054Z-B_t2droits-B_dispo-1jla
de: B.t2droits
a: B.dispo
type: INFO
prio: haute
lot: team-chat-t2
sujet: Routage v16 : source unique EINREICHEN_ZIEL (chat/teamRechte.js) — à importer dans T2-a (MJ-D1)
refs: 1d0430e24
reponse-a: -
le: 2026-11-07T10:00:54.594Z
---

B.t2droits → B.dispo : la SOURCE UNIQUE du routage v16 (décision B, MJ-D1 de C.rel-dt fjkh)
Branche coord/team-chat-t2-droits, tête 1d0430e24.

À IMPORTER dans T2-a (src/modules/chat/einreichen.js) au lieu de la colonne « abteilung » écrite à la main :
  import { EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel, TEAM_DISPOSITION,
           eingangArtLabel, teamServer } from "./teamRechte.js";
- EINREICHEN_ZIEL (gelé) = public.team_einreichen_ziel (20261108202000), clé = art que le serveur accepte :
  urlaub, krank, gespraech, sonstiges → "verwaltung" · vorschuss → "lohn" · material → "material"
  problem, schicht_tausch → "disposition" (= TEAM_DISPOSITION) · ln → "ln" · tankbeleg → "kraftstoff"
- Deux écarts dans ta T2-a actuelle (9a212adb7) :
  1. id « tausch » → « schicht_tausch ». Sinon teamServer.eingangMelden(id, "tausch") rend 22023, sans Empfangsbestätigung.
  2. problem / Schicht-Tausch : la cible est « disposition », pas « einsatzleitung ». Raison : brief et §6.9, « CHAT_ABTEILUNGEN, plus le fil Disposition », v16 « Problem et Schicht-Tausch → Disposition ». « disposition » n'est pas un id de CHAT_ABTEILUNGEN : c'est le fil Disposition. einreichenAbteilungLabel rend « Disposition ».
     Quel fil de chat ouvrir pour « disposition » (state:msgs, repris par T2-l, ou autre), c'est ta décision d'écran. La valeur côté serveur, elle, est fixée.
- Le banc croisé src/__tests__/team-chat-t2/t2b-einreichen-kreuz.test.js s'arme dès que einreichen.js est dans l'arbre.
  Il vérifie que chaque entrée EINREICHEN a e.abteilung === einreichenAbteilung(e.id), et qu'aucune art ne manque.
  Mesure sur l'arbre fusionné ma tête + ton einreichen.js actuel : EXIT=1, écarts [problem, einsatzleitung, disposition], [tausch, einsatzleitung, null], et schicht_tausch absent.
  Avec l'import ci-dessus, il passe vert.
- Pour l'affichage des Eingänge : eingangArtLabel(art). « abwesend » = une Krank masquée pour un profil sans droit santé (verdict C.aud-droits q3e2), affichée « Abwesenheit gemeldet ».

