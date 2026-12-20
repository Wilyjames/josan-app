#!/usr/bin/env node
// ============================================================
//  M12 (03.12) — OF-2 : LECTURE D'UN RETOUR SIMULÉ, HORS LIGNE (aucun réseau, aucune base, données inventées).
//  Rejoue la chaîne de l'edge sur un message Graph fabriqué : reconnaissance (conversation / [LN …] dans l'objet),
//  tri des pièces (PDF, ≤ 10 Mo, ≤ 5), rattachement au LN (nom de fichier > objet > envoi unique), marque
//  « Absender unbekannt ». Sortie : ce que ln_mail_eingang_ablegen recevrait (sans contenu).
//    node scripts/of2-of3-staging/4-retour-simule.mjs
// ============================================================
import * as K from "../../supabase/functions/ln-mail/kern.js";
import { lnNummerParse } from "../../src/modules/ln/lnNummerKern.js";

const PDF = Buffer.from("%PDF-1.4\n% test\n").toString("base64");
const versand = { id: 1, conversation_id: "conv-test-1", empfaenger_hash: [await K.adresseHash("bauueberwacher@example.com")] };
const versandLns = [{ id: "dok-test-1", nummer: "T-2026-0001" }, { id: "dok-test-2", nummer: "T-2026-0002" }];

const faelle = [
  { titel: "réponse dans la conversation, PDF nommé par numéro",
    n: { id: "m1", conversationId: "conv-test-1", subject: "AW: Leistungsnachweise", from: { emailAddress: { address: "bauueberwacher@example.com" } } },
    an: [{ "@odata.type": "#microsoft.graph.fileAttachment", name: "T-2026-0002_unterschrieben.pdf", contentType: "application/pdf", contentBytes: PDF }] },
  { titel: "nouveau message, numéro dans l'objet, expéditeur inconnu, pièces mêlées",
    n: { id: "m2", conversationId: "conv-autre", subject: "[LN T-2026-0001] zurück", from: { emailAddress: { address: "fremd@example.com" } } },
    an: [{ "@odata.type": "#microsoft.graph.fileAttachment", name: "scan.pdf", contentType: "application/pdf", contentBytes: PDF },
         { "@odata.type": "#microsoft.graph.fileAttachment", name: "foto.jpg", contentType: "image/jpeg", contentBytes: PDF }] },
  { titel: "message sans rapport (doit être ignoré)",
    n: { id: "m3", conversationId: "x", subject: "Rechnung", from: { emailAddress: { address: "x@example.com" } } }, an: [] },
];

let fehler = 0;
for (const f of faelle) {
  const p = K.rueckmeldungPruefen(f.n, new Set([versand.conversation_id]), lnNummerParse);
  const lns = p.via === "konversation" ? versandLns : versandLns.filter((l) => p.nummern.includes(l.nummer));
  const unbekannt = !versand.empfaenger_hash.includes(await K.adresseHash(f.n.from.emailAddress.address));
  const wahl = K.pdfAnhaengeAuswahl(f.an);
  const ablage = wahl.behalten.map((a) => { const z = K.anhangZuordnen(a, { nummern: p.nummern, versandLns: lns });
    return { anhang: a.name, dok_id: z?.ln_id ?? null, via: z ? z.via : p.via, status: z?.ln_id ? "vorschlag" : "zuordnen" }; });
  console.log(JSON.stringify({ fall: f.titel, treffer: p.treffer, via: p.via, nummern: p.nummern, absender_unbekannt: unbekannt,
    abgelehnt: wahl.abgelehnt, ablage }, null, 2));
  if (f.n.id === "m1" && !(p.treffer && ablage[0]?.dok_id === "dok-test-2" && !unbekannt)) fehler++;
  if (f.n.id === "m2" && !(p.treffer && ablage[0]?.dok_id === "dok-test-1" && unbekannt && wahl.abgelehnt.typ === 1)) fehler++;
  if (f.n.id === "m3" && p.treffer) fehler++;
}
console.log(fehler ? `FEHLER: ${fehler} Fall/Fälle` : "OK: 3/3 Fälle wie erwartet");
process.exit(fehler ? 1 : 0);
