// ============================================================
//  08.10.2026 · WORTLAUT 484 — LES ÉCRANS ANCIENS QUI S'OUVRAIENT VIDES.
//  (« …et meme celles qui n en avait pas.. »)
//
//  L'inventaire du 08.10 (docs/AUTOPILOT/DEMO-484/INVENTAR.md), relevé au
//  navigateur sur les quinze profils et le Mitarbeiter, a trouvé deux écrans
//  anciens qui ne montraient QUE leur phrase de sol vide sur presque tous les
//  profils. Ce semis leur donne le cas qui les explique.
//
//  ① LA BOÎTE DES ABTEILUNGEN (« Noch keine Nachricht von einem Mitarbeiter
//    an deine Abteilung », sur neuf profils, et « Noch keine Nachricht » dans
//    l'onglet Chat du Mitarbeiter). Les hommes de la démo écrivent à leur
//    Abteilung, chacun avec une vraie question de chantier : Mitarbeiter 115
//    demande à la Lohnbuchhaltung pourquoi son supplément de nuit manque, et
//    la Lohnbuchhaltung lui RÉPOND (le fil montre les deux sens) ; Mitarbeiter 90
//    signale au Kraftstoff que la carte carburant est refusée ; Mitarbeiter 84
//    dit au Fuhrpark que le Crafter fait un bruit au freinage ; Bertil
//    Bornemann demande à l'Unterkunft s'il garde sa chambre à Wiesloch ;
//    Mitarbeiter 114 envoie à la Verwaltung la question de son permis qui expire ;
//    Mitarbeiter 115 demande à la Fahrgemeinschaft s'il peut prendre Milan.
//    Chaque message passe par la porte du chat (`senden`, et `dispoSenden`
//    pour la réponse) : il sonne dans l'Abteilung comme un vrai message.
//
//  ② L'ASSURANCE DES VÉHICULES (« Noch keine Versicherungsverträge », sur
//    cinq profils). Deux contrats du parc de la démo : le Caddy, assuré pour
//    l'année ; le Crafter, dont le contrat finit dans trois semaines. Par la
//    porte du Fuhrpark (`versicherungSpeichern`), qui garde le mois clos.
//
//  Une clé déjà remplie n'est pas touchée ; les dates suivent le jour du
//  chargement ; les personnes sont celles de la démo.
// ============================================================
import { sGet } from "../storage.js";
import { isoDay } from "../dates.js";

const TAG_MS = 24 * 3600 * 1000;

/** Les fils : l'Abteilung, l'homme (par son id de la démo), sa question, et
 *  la réponse du bureau quand il y en a une. */
const FAEDEN = Object.freeze([
  { abteilung: "lohn", maId: "enno-sandmark", text: "Auf meiner letzten Abrechnung fehlt der Nachtzuschlag für die Schicht in Karlsruhe.",
    antwort: { drole: "lohn", text: "Danke, ist notiert: der Zuschlag kommt mit der nächsten Abrechnung." } },
  { abteilung: "kraftstoff", maId: "sverre-morgental", text: "Die Tankkarte 2 wird an der Tankstelle abgelehnt. Ich habe privat vorgestreckt." },
  { abteilung: "fuhrpark", maId: "linus-tannreich", text: "Der Crafter quietscht beim Bremsen. Bitte vor der Nachtschicht in Bruchsal ansehen." },
  { abteilung: "unterkunft", maId: "joris-fernbach", text: "Behalte ich mein Zimmer für die Schichten am Bahnübergang Wiesloch?" },
  { abteilung: "verwaltung", maId: "arvid-brachfeld", text: "Mein Nachweis läuft bald ab. Welche Unterlagen braucht ihr von mir?" },
  { abteilung: "fahrgemeinschaft", maId: "enno-sandmark", text: "Kann ich Milan am Montag nach Kaiserslautern mitnehmen?" },
]);

async function chats(l) {
  const { chatRepository, CHAT_KONV_KEY } = await import("../../modules/chat/repository.js");
  const { abteilungKonvId } = await import("../../modules/chat/logic.js");
  const name = (id) => ((l && l.ma) || []).find((m) => m.id === id)?.name || null;
  let neu = 0, schon = 0, antworten = 0;
  for (const f of FAEDEN) {
    const wer = name(f.maId);
    if (!wer) continue;
    const konvId = abteilungKonvId(f.abteilung, wer);
    const st = await sGet(CHAT_KONV_KEY(konvId), null);
    if (st && Array.isArray(st.messages) && st.messages.length) { schon += 1; continue; }
    const r = await chatRepository.senden(konvId, { vonId: f.maId, vonName: wer, text: f.text });
    if (!r || r.verboten || r.leer) continue;
    neu += 1;
    if (f.antwort) {
      const a = await chatRepository.dispoSenden(konvId, { text: f.antwort.text, vonId: null, vonName: "Demo" },
        { drole: f.antwort.drole });
      if (a && !a.verboten && !a.leer && !a.refus) antworten += 1;
    }
  }
  return `${neu} Abteilungs-Chat(s), ${antworten} Antwort(en)` + (schon ? `, ${schon} schon da` : "");
}

async function versicherungen() {
  const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
  const u = await fuhrparkRepository.uebersicht();
  const fz = (u && Array.isArray(u.fahrzeuge)) ? u.fahrzeuge : [];
  if (u && Array.isArray(u.versicherungen) && u.versicherungen.length) return `${u.versicherungen.length} Versicherung(en) schon da`;
  const heute = new Date();
  const monatsanfang = isoDay(new Date(heute.getFullYear(), heute.getMonth(), 1));
  const plaene = [
    { id: "fz-caddy", nummer: "KH-DEMO-0214", bis: isoDay(new Date(heute.getFullYear() + 1, heute.getMonth(), 0)), beitrag: 74.5 },
    { id: "fz-crafter", nummer: "KH-DEMO-0377", bis: isoDay(new Date(heute.getTime() + 21 * TAG_MS)), beitrag: 118 },
  ];
  let n = 0;
  for (const p of plaene) {
    const f = fz.find((x) => x.id === p.id);
    if (!f) continue;
    try {
      await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: f.id, kennzeichen: f.kennzeichen || "",
        versicherungsnummer: p.nummer, von: monatsanfang, bis: p.bis, beitrag: p.beitrag, status: "aktiv",
        rolle: "fuhrpark", quelle: "Demo" });
      n += 1;
    } catch (e) { return `Versicherung abgelehnt: ${String((e && e.message) || e).slice(0, 60)}`; }
  }
  return `${n} Versicherung(en)`;
}

export async function seede(l) {
  // Les deux parties tournent l'une sans l'autre ; un échec n'est pas tu : il
  // remonte au semis d'octobre, qui le nomme dans `fehler`.
  const teile = []; const fehler = [];
  for (const [name, fn] of [["Chat", chats], ["Fuhrpark", versicherungen]]) {
    try { teile.push(await fn(l)); }
    catch (e) { fehler.push(`${name}: ${String((e && e.message) || e).slice(0, 60)}`); }
  }
  if (fehler.length) throw new Error([...fehler, ...teile].join(" · "));
  return teile.join(" · ");
}
