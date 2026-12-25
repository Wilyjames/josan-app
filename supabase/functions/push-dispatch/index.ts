// Edge Function "push-dispatch" — fan-out Web Push VAPID (PLAN-V2 §5, phase P2).
//
// 24.09.2026, decision de Proprietaire (« Construire la chaine ») — L HORLOGE.
// L appel vient de pg_cron, par la fonction SQL public.push_uhr_ticken
// (migrations 20260925090000 et 20260925090100) : une minute au plus apres
// qu un avis attend un appareil connu, ou toutes les quinze minutes pour une
// sonde. Cette fonction :
//   ① fait verifier la signature recue par la BASE (rpc push_dispatch_tor) :
//      elle ne connait aucun secret partage. Le secret est ne dans Vault et
//      n en sort pas ; l horloge envoie un horodatage et son HMAC-SHA256,
//      valables deux minutes. (L ancien PUSH_DISPATCH_SECRET n est plus lu.)
//      LOT S2 (03.11.2026) : UNE SIGNATURE NE SERT QU UNE FOIS. La base la
//      consomme (public.push_dispatch_verbraucht, migration
//      20261103180390) : un appel rejoue dans les deux minutes rend 401.
//      Rien ne change ici — la porte reste push_dispatch_tor.
//   ② PREND ce qui est du (rpc push_faellige_beanspruchen : SKIP LOCKED et
//      reservation de trois minutes) : deux tours ne prennent jamais la meme
//      ligne ;
//   ③ envoie a chaque appareil du destinataire (ou aux seuls appareils
//      manques au tour precedent, ou au seul appareil d une sonde) ;
//   ④ REND COMPTE avis par avis, juste apres ses envois (rpc
//      push_ergebnis_melden) : servi, a reprendre pour tels appareils, clos ;
//   ⑤ purge les adresses mortes (404 / 410) et donne son pouls a la base
//      (rpc push_uhr_melden), dont la carte « Benachrichtigungen » depend.
//
// Idempotence. Un meme avis porte le meme `tag` (l appareil REMPLACE
// l affichage) et le meme `topic` (le service push remplace un message pas
// encore livre) : si un tour meurt entre l envoi et le compte rendu, la
// reprise ne fait pas sonner deux fois.
//
// Deploiement : verify_jwt=false (l horloge ne presente pas de JWT).
//   node scripts/v10/balayage/rz-fonction-deployer.mjs <monde> push-dispatch --no-verify-jwt
//
// Payload (ALIGNE sur public/sw.js et src/modules/notifications/push.js) :
//   { titel, text, url, id, prioritaet, tag }  (+ résumé E5 : anzahl, sammel)
//
// Env requis (secrets de la fonction, poses par push-schluessel-setzen.mjs) :
//   VAPID_PUBLIC_KEY   — cle publique VAPID (base64url, la meme que VITE_VAPID_PUBLIC_KEY)
//   VAPID_PRIVATE_KEY  — cle privee VAPID
//   VAPID_SUBJECT      — "mailto:…" (contact operateur, exige par la spec)
//   SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY — injectes automatiquement.

import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

// ---- f3:grenzen — AUDIT-SERVEUR S2/F3 (24.12.2026). Dieser Block steht wortgleich in jeder Funktion
//  (Bank : src/__tests__/ma2-edge-1224/edge-grenzen-1224.test.js).
//  fetchMitFrist : kein Ruf der Funktion an Base, Auth oder Ablage wartet ohne Ende (30 s, Antwort eingeschlossen).
//  Ein LESEN (GET, HEAD), das am Netz oder an 502/503/504 scheitert, wird EINMAL wiederholt ; ein Schreiben nie :
//  es kann angekommen sein. koerperLesen : ein zu grosser Koerper wird beim Lesen abgebrochen, nie ganz geladen.
const FRIST_MS = 30_000, WIEDERHOLEN_NACH_MS = 250;
async function fetchMitFrist(ziel: any, init: any = {}): Promise<Response> {
  const art = String(init?.method || ziel?.method || "GET").toUpperCase();
  const einmal = () => {
    const uhr = AbortSignal.timeout(FRIST_MS);
    return fetch(ziel, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, uhr]) : uhr });
  };
  if (art !== "GET" && art !== "HEAD") return einmal();
  let r: Response | null = null;
  try { r = await einmal(); } catch (e) { if (init?.signal?.aborted) throw e; }
  if (r && ![502, 503, 504].includes(r.status)) return r;
  try { await r?.body?.cancel(); } catch { /* leer */ }
  await new Promise((weiter) => setTimeout(weiter, WIEDERHOLEN_NACH_MS));
  return einmal();
}
async function koerperLesen(req: Request, max: number): Promise<{ zuGross: boolean; wert: any }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { zuGross: true, wert: undefined };
  try {
    const leser = req.body?.getReader();
    const teile: Uint8Array[] = [];
    let n = 0;
    while (leser) {
      const { done, value } = await leser.read();
      if (done) break;
      n += value.byteLength;
      if (n > max) { leser.cancel().catch(() => {}); return { zuGross: true, wert: undefined }; }
      teile.push(value);
    }
    return { zuGross: false, wert: JSON.parse(await new Blob(teile as BlobPart[]).text()) };
  } catch { return { zuGross: false, wert: undefined }; }
}
// ---- /f3:grenzen

const BATCH = 100;           // avis pris par tour (un tour par minute au plus)
const TTL_S = 6 * 3600;      // duree de vie chez le service push (= seuil d age de la prise)
const PARALLEL = 6;          // envois simultanes pour UN avis (ses appareils)
// M2.s-edge · 11.11.2026 (v2 du 11.11) — S-EDGE-02 : LE TOUR A UNE MONTRE.
//  `sendNotification` partait sans delai d attente : un service push qui ne
//  repond pas tenait le tour ouvert. Or la reservation d une ligne dure trois
//  minutes (push_faellige_beanspruchen) : passe ce delai, le tour suivant
//  reprend la meme ligne pendant que le premier l envoie encore — deux pushes.
//  Deux bornes : SENDE_ZEIT_MS par envoi (web-push `timeout`), et
//  TOUR_BUDGET_MS pour le tour entier. Budget epuise, les lignes restantes ne
//  sont NI envoyees NI rapportees : leur reservation expire et le tour suivant
//  les reprend, intactes. 100 s + un dernier envoi de 10 s < 180 s.
export const SENDE_ZEIT_MS = 10_000;
export const TOUR_BUDGET_MS = 100_000;
export const FUNKTION_VERSION = "push-dispatch 2026-12-24.1";

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

type Faellig = {
  id: string;
  empfaenger_id: string;
  typ: string;
  prioritaet: string; // n°344 : l'app en ecrit sept, l'enum n'en garde que trois
  titel: string;
  inhalt: string | null;
  quelle_id: string | null;
  stand: string;
  rest: string[] | null;
  nur_abo: string | null;
};

type SubRow = {
  id: string;
  profile_id: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

// Deep-link : le front route sur "?notif=<id>" (ouvre la cloche / l'element vise).
// Miroir de bauePushPayload() dans src/modules/notifications/push.js.
export function bauePushPayload(n: { id: string; titel?: string; text?: string | null; prioritaet?: string }) {
  return {
    titel: n.titel || "Josan Cockpit",
    text: n.text || "",
    url: "/?notif=" + encodeURIComponent(String(n.id)),   // AUDIT komm N2 (11.11) : un id né d'un nom de Baustelle garde « + & # » — encodé, il se relit tel quel (tieflinkLesen)
    id: n.id,
    prioritaet: n.prioritaet || "info",
    tag: "josan-" + n.id,
  };
}

// <klare-worte> — GENERIERT aus src/modules/notifications/klareWorte1225.js (node scripts/ma3-1225/klare-worte-gen.mjs), nicht von Hand ändern
const TITEL: Record<string, string> = Object.freeze({
  "Neue Schicht zugewiesen": "Neue Schicht für dich",
  "Schicht geändert — neu bestätigen": "Deine Schicht hat sich geändert",
  "Ersatzschicht — bitte bestätigen": "Neue Schicht für dich: Du springst ein",
  "Bitte Schichten bestätigen": "Bitte bestätige deine Schichten",
  "Uhrzeit geändert": "Neue Uhrzeit für deine Schicht",
  "Baustelle storniert": "Deine Schicht fällt aus (storniert)",
  "Baustelle aus dem Plan entfernt": "Deine Schicht fällt weg",
  "Deine Zusage ist aufgehoben": "Deine Zusage gilt nicht mehr",
  "Ausfall · bezahlt": "Deine Schicht fällt aus, du bekommst sie bezahlt",
  "Ausfall · unbezahlt": "Deine Schicht ist ausgefallen, sie wird nicht bezahlt",
  "Ausfall · Entscheidung offen": "Deine Schicht fällt aus. Ob sie bezahlt wird, ist noch offen",
  "AU-Bescheinigung fehlt noch": "Dein Krankenschein (AU) fehlt noch",
  "AU-Bescheinigung seit einer Woche offen": "Dein Krankenschein (AU) fehlt seit einer Woche",
  "AU-Bescheinigung seit zwei Wochen offen": "Dein Krankenschein (AU) fehlt seit zwei Wochen",
  "Tankbeleg seit zwei Wochen offen": "Dein Tankbeleg fehlt seit zwei Wochen",
  "Tankbeleg fehlt — bitte einreichen": "Dein Tankbeleg fehlt",
  "Tankbeleg fehlt": "Dein Tankbeleg fehlt",
  "Leistungsnachweis fehlt": "Der Leistungsnachweis (LN) fehlt",
  "Dokument angefordert": "Wir brauchen ein Dokument von dir",
  "Schichttausch — deine Zusage fehlt": "Schichttausch: Sag bitte Ja oder Nein",
  "Schichttausch eingetragen — dein Plan hat sich geändert": "Schichttausch ist eingetragen",
  "Antwort deines Kollegen zurückgenommen": "Dein Kollege hat seine Antwort zurückgenommen",
  "Material übernommen": "Du hast Material bekommen",
  "Material-Rückgabe fällig": "Bitte gib das Material zurück",
  "Material-Rückgabe akzeptiert": "Deine Rückgabe ist angekommen",
  "Material-Rückgabe nicht akzeptiert": "Deine Rückgabe passt noch nicht",
  "Verlustmeldung übernommen": "Dein Verlust ist eingetragen",
  "Unterkunft zugewiesen": "Du hast eine Unterkunft",
  "Aufenthalt beendet": "Deine Zeit in der Unterkunft ist zu Ende",
  "Aufenthalt läuft weiter": "Du bleibst länger in der Unterkunft",
  "Aufenthalt entfernt": "Deine Unterkunft ist aus dem Plan genommen",
  "Abzug vom Lohn vorgeschlagen": "Abzug vom Lohn wird geprüft",
  "Rückzahlung verbucht": "Deine Rückzahlung ist da",
  "Kraftstoff zurückzahlen": "Bitte Tankgeld zurückzahlen",
  "Rückzahlung offen": "Bitte Tankgeld zurückzahlen",
  "Tankbeleg-Konto angepasst": "Dein Tankkonto hat sich geändert",
  "Kraftstoff-Anfrage abgelehnt": "Deine Bitte um Tankgeld ist abgelehnt",
  "Deine Kraftstoff-Anfrage wird erneut geprüft": "Deine Bitte um Tankgeld wird noch einmal geprüft",
  "Freigegebener Betrag korrigiert": "Dein Tankgeld hat sich geändert",
  "Belegverlust zurückgenommen": "Bitte schick den Tankbeleg doch noch",
  "Fehlendes Geld auf deinem Kraftstoff-Konto": "Auf deinem Tankkonto fehlt Geld",
  "Buchung auf deinem Kraftstoff-Konto zurückgenommen": "Eine Änderung auf deinem Tankkonto gilt nicht mehr",
  "Teilbeleg abgelehnt": "Ein Teil deines Tankbelegs ist abgelehnt",
  "Tankbeleg teilweise angenommen": "Ein Teil deines Tankbelegs ist angenommen",
  "Dein Check-in wurde korrigiert": "Deine Anwesenheit ist korrigiert",
  "Deine Erklärung ist gefragt": "Bitte erkläre kurz, was passiert ist",
  "Neuer Aushang am Schwarzen Brett": "Neuer Aushang für alle",
  "Recht geändert": "Du siehst jetzt andere Bereiche",
});
const TITEL_MUSTER: [RegExp, string][] = [
  [/^Kraftstoff freigegeben: (.+)$/u, "Dein Tankgeld ist genehmigt: $1"],
  [/^Tankbeleg-Differenz: (.+)$/u, "Dein Tankbeleg ist kleiner als das Tankgeld: $1 fehlen"],
];
const TEXT: [RegExp, string][] = [
  [/^Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach\./u, "Bitte schick ein Foto vom Krankenschein. Er heißt auch AU oder Arbeitsunfähigkeitsbescheinigung."],
  [/^Ohne AU bleibt die Krankmeldung unbelegt\./u, "Bitte schick ein Foto vom Krankenschein (AU). Ohne ihn ist deine Krankmeldung nicht vollständig."],
  [/^Bitte umgehend nachreichen oder mit der Verwaltung klären\./u, "Bitte schick heute ein Foto vom Krankenschein (AU) oder ruf die Verwaltung an."],
  [/^Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären\./u, "Bitte schick heute ein Foto vom Tankbeleg oder ruf im Büro an."],
  [/^Bitte lade den Beleg deiner letzten Tankfüllung hoch\./u, "Bitte schick ein Foto vom Beleg, den du beim letzten Tanken bekommen hast."],
  [/ — bitte bestätigen\.$/u, ". Schau sie dir an und sag Ja oder Nein."],
  [/ Bitte erneut bestätigen\.$/u, " Bitte sag noch einmal Ja oder Nein."], [/ (?:· )?bitte diesen Tag erneut bestätigen\.$/iu, " Bitte sag für diesen Tag noch einmal Ja oder Nein."],
  [/Zeit\/Ort\/Datum wurde geändert\./u, "Uhrzeit, Ort oder Tag ist neu."],
  [/^Du bist als Ersatz für eine Schicht eingeplant\. Bitte bestätige sie\.$/u, "Ein Kollege fällt aus, und du sollst seine Schicht übernehmen. Bitte sag Ja oder Nein."],
  [/ wurde von der Disposition vollständig aus dem Plan entfernt\. Der Einsatz und alle zugehörigen Materialdaten gelten nicht mehr\./u, " steht nicht mehr im Plan. Du musst dort nicht hinfahren."],
  [/ — bitte Rückgabe im Blick behalten\.$/u, ". Gib es bitte zurück, wenn du es nicht mehr brauchst."],
  [/ — bitte ins Lager zurückbringen\.$/u, ". Bring es bitte ins Lager."],
  [/ — die Rückgabe wurde freigegeben und der Bestand aktualisiert\./u, ": Alles in Ordnung, es steht nicht mehr auf deinem Namen."],
  [/ — bitte Rückgabe erneut prüfen/u, ": Bitte schau noch einmal nach und gib es neu zurück."],
  [/ — die Differenz wird deinem Konto belastet\.$/u, ". Der Rest steht auf deinem Tankkonto und ist noch offen."],
  [/Die Lohnbuchhaltung prüft; du wirst informiert\./u, "Noch ist nichts abgezogen. Die Lohnbuchhaltung prüft das, und du bekommst Bescheid."],
  [/ — Konto um (.+?) angepasst\.$/u, ". Dein Tankkonto ändert sich um $1."],
  [/ — keine Korrektur, Anfrage abgeschlossen\.$/u, ". Alles stimmt, du musst nichts mehr tun."],
  [/ — der Tankbeleg wird wieder erwartet\.$/u, ". Bitte schick ein Foto vom Tankbeleg."],
  [/ Bitte zurückzahlen oder mit dem Kraftstoff-Manager klären\.$/u, " Bitte zahl das Geld zurück oder ruf im Büro an."],
  [/^Für die Zahlung von (.+?) fehlt noch der Beleg\. Bitte Foto \+ Betrag einreichen\.$/u, "Du hast $1 zum Tanken bekommen. Bitte schick ein Foto vom Tankbeleg und schreib den Betrag dazu."],
  [/^Bitte Foto und Betrag einreichen:/u, "Bitte schick ein Foto vom Tankbeleg und schreib den Betrag dazu:"],
  [/der Fahrer ist ausgefallen — die Einsatzleitung organisiert neu\./u, "Der Fahrer kann nicht. Die Einsatzleitung sucht einen neuen, du bekommst Bescheid."],
];
const durch = (s: string, l: [RegExp, string][]) => { let t = s; for (const [re, neu] of l) t = t.replace(re, neu); return t; };
function klarerTitel(s: any) { if (typeof s !== "string") return s; return Object.hasOwn(TITEL, s) ? TITEL[s] : durch(s, TITEL_MUSTER); }
const klarerText = (s: any) => (typeof s === "string" ? durch(s, TEXT) : s);
// </klare-worte>
/** MA-3 25.12 (ordre du Chef) : der Sperrbildschirm sagt dasselbe klare Wort wie die Glocke, aber nur beim Mitarbeiter. Ein Konto mit Büroprofil behält seine Worte. */
export const istMitarbeiter = (p: { role?: string | null; drole?: string | null } | null | undefined): boolean => !!p && p.role === "mitarbeiter" && !p.drole;
export function klareZeile<T extends { titel: string; inhalt?: string | null }>(n: T): T { return { ...n, titel: klarerTitel(n.titel), inhalt: klarerText(n.inhalt) }; }

// n°344 (Wortlaut 173) : `hoch` est entendu comme `wichtig` — cote client ET
// cote serveur. Miroir EXACT de prioNorm() dans src/modules/notifications/
// logic.js : le telephone et l'ecran doivent classer le meme avis pareil.
export function prioNorm(prioritaet: string): string {
  return prioritaet === "hoch" ? "wichtig" : prioritaet;
}

export function pushUrgency(prioritaet: string): "high" | "normal" | "low" {
  const p = prioNorm(prioritaet);
  if (p === "kritisch") return "high";
  if (p === "wichtig") return "normal";
  return "low";
}

// Les services push connus : miroir de public.push_endpoint_erlaubt (SQL). Une
// adresse hors liste n est jamais appelee (la fonction ne sert pas de relais).
const ENDPOINT_RE = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\/[A-Za-z0-9_:/.=%+?&~-]+$/;
export function endpointErlaubt(endpoint: string): boolean {
  return typeof endpoint === "string" && endpoint.length >= 40 && endpoint.length <= 1024 && ENDPOINT_RE.test(endpoint);
}

// Le `topic` Web Push (RFC 8030 §5.4) : 32 signes base64url au plus. Le
// service push REMPLACE un message du meme topic qui n a pas encore ete livre.
export function pushTopic(id: string): string {
  return String(id || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
}

// Ce que dit un code de retour du service push :
//   ok        → servi ;
//   tot       → 404 / 410 : l abonnement n existe plus, on le purge ;
//   abgelehnt → 400 / 403 / 413 : refus definitif pour CET envoi (403 = cle
//               VAPID qui n est pas celle de l abonnement). On ne purge pas
//               (une mauvaise cle cote serveur viderait tous les abonnements) :
//               on MARQUE l abonnement (abgelehnt_am), l appareil se reabonne a
//               son prochain chargement et sa carte ne dit plus « aktiv » ;
//   spaeter   → 429, 5xx, reseau : on reprendra cet appareil-la.
export function antwortKlasse(status: number | undefined): "ok" | "tot" | "abgelehnt" | "spaeter" {
  if (typeof status === "number" && status >= 200 && status < 300) return "ok";
  if (status === 404 || status === 410) return "tot";
  if (status === 400 || status === 403 || status === 413) return "abgelehnt";
  return "spaeter";
}

// <sammeln> — 05.11.2026 · Lot E5 : « pas de spam, une modification multiple
// = une notification résumée ». Une Planänderung touche souvent plusieurs
// Schichten d'un même homme : chaque ligne devenait UN message du téléphone,
// cinq vibrations d'affilée. Dans un même tour, à partir de SAMMEL_AB avis
// d'un même destinataire, un seul message part : « N neue Benachrichtigungen »,
// les trois titres les plus récents, le lien qui ouvre la cloche. Restent
// seuls : le kritisch (il exige l'accusé), la sonde d'un appareil (nur_abo),
// et une ligne déjà servie en partie (rest). Le banc extrait ce bloc
// (src/modules/notifications/__tests__/e5-push-sammeln-und-sw.test.js).
export const SAMMEL_AB = 3;
type SammelZeile = { id: string; empfaenger_id: string; typ: string; prioritaet: string; titel: string; quelle_id: string | null; stand: string; rest: string[] | null; nur_abo: string | null };
// 06.11.2026 · notif-bout-en-bout A11 (audit C.aud-notif) : une ligne déjà
// servie en partie (`rest`) ne part plus seule d'office. Après un 429/5xx sur
// un résumé, ses N lignes portent le MÊME `rest` : elles se regroupent encore
// (même homme, mêmes appareils, dans n'importe quel ordre) et le résumé ne
// repart que vers ces appareils-là — au lieu de N vibrations.
export function pushSammeln<T extends SammelZeile>(faellig: T[]): { einzeln: T[]; gruppen: { empfaenger_id: string; rest: string[] | null; zeilen: T[] }[] } {
  const einzeln: T[] = [];
  const je = new Map<string, { empfaenger_id: string; rest: string[] | null; zeilen: T[] }>();
  for (const n of faellig || []) {
    const allein = !!n.nur_abo || n.typ === "push_probe"
      || (n.prioritaet === "hoch" ? "wichtig" : n.prioritaet) === "kritisch";
    if (allein) { einzeln.push(n); continue; }
    const rest = n.rest && n.rest.length ? [...n.rest].sort() : null;
    const key = n.empfaenger_id + "|" + (rest ? rest.join(",") : "");
    const g = je.get(key) || { empfaenger_id: n.empfaenger_id, rest, zeilen: [] as T[] };
    g.zeilen.push(n);
    je.set(key, g);
  }
  const gruppen: { empfaenger_id: string; rest: string[] | null; zeilen: T[] }[] = [];
  for (const g of je.values()) {
    if (g.zeilen.length >= SAMMEL_AB) gruppen.push(g);
    else einzeln.push(...g.zeilen);
  }
  return { einzeln, gruppen };
}
export function sammelPayload(zeilen: SammelZeile[]) {
  const neu = [...zeilen].sort((a, b) => String(b.stand || "").localeCompare(String(a.stand || "")));
  const titel = neu.map((z) => z.titel).filter(Boolean);
  const wichtig = zeilen.some((z) => (z.prioritaet === "hoch" ? "wichtig" : z.prioritaet) === "wichtig");
  const erste = neu[0];
  const id = erste ? (erste.quelle_id || erste.id) : "";
  return {
    titel: zeilen.length + " neue Benachrichtigungen",
    text: titel.slice(0, 3).join(" · ") + (titel.length > 3 ? " …" : ""),
    url: "/?notif=" + encodeURIComponent(String(id)),   // AUDIT komm N2 (11.11) : idem
    id,
    prioritaet: wichtig ? "wichtig" : "info",
    tag: "josan-sammel",
    anzahl: zeilen.length,
    sammel: true,
  };
}
// </sammeln>

// <nichtstoeren>
// 07.11.2026 · Lot ma-checkin-ns (g) — « NICHT STÖREN AUSSERHALB MEINER
// SCHICHTEN » (maquette MA-App v21, feuille « Benachrichtigungen »). Le
// Mitarbeiter qui l'a allumé ne reçoit PAS de push hors de ses Schichten ;
// l'avis RESTE à la cloche (push_ergebnis = « nicht_stoeren », il n'est ni
// effacé ni repoussé plus tard : la cloche le montre à la prochaine ouverture).
// Passent quand même : le Notfall (ma_notfall), tout avis `kritisch` (« als
// Dringend markiert »), un avis sur SA Schicht d'aujourd'hui ou de demain
// (Berlin), la sonde d'un appareil, et une ligne déjà servie en partie (rest).
// `lage` vient de la base (rpc push_nicht_stoeren_lage, migration
// 20261108208000) : { nicht_stoeren, im_dienst, schicht_datum }. Sans lage
// (panne, migration absente), on ENVOIE : mieux vaut un push de trop qu'un
// Notfall perdu. Le banc extrait ce bloc
// (src/modules/notifications/__tests__/ma-nicht-stoeren.test.js).
export const NICHT_STOEREN_ERGEBNIS = "nicht_stoeren";
export type NsLage = { nicht_stoeren?: boolean | null; im_dienst?: boolean | null; schicht_datum?: string | null };
export function berlinTag(jetzt: Date, plusTage = 0): string {
  const d = new Date(jetzt.getTime() + plusTage * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
export function nichtStoerenHalten(
  n: { typ: string; prioritaet: string; rest?: string[] | null; nur_abo?: string | null },
  lage: NsLage | null | undefined,
  jetzt: Date,
): boolean {
  if (!lage || lage.nicht_stoeren !== true) return false;
  if (lage.im_dienst === true) return false;
  if (n.nur_abo || n.typ === "push_probe" || (n.rest && n.rest.length)) return false;
  if (n.typ === "ma_notfall") return false;
  if ((n.prioritaet === "hoch" ? "wichtig" : n.prioritaet) === "kritisch") return false;
  const d = String(lage.schicht_datum || "").slice(0, 10);
  if (d && String(n.typ || "").startsWith("schicht") && (d === berlinTag(jetzt) || d === berlinTag(jetzt, 1))) return false;
  return true;
}
// </nichtstoeren>

// S-EDGE-03 : le compte rendu de plusieurs lignes (un resume, les avis retenus)
// part sur MELDE_PARALLEL voies ; chaque ligne garde SON appel (l idempotence
// est la sienne), et dans une voie les appels se suivent.
export const MELDE_PARALLEL = 10;
export function bahnen<T>(zeilen: T[], breite = MELDE_PARALLEL): T[][] {
  const aus: T[][] = [];
  (zeilen || []).forEach((z, i) => { (aus[i % breite] = aus[i % breite] || []).push(z); });
  return aus;
}
// Le journal ne porte que l HOTE du service push, jamais l adresse (elle est
// le secret de l appareil). Une adresse illisible ne fait pas tomber l envoi.
export function endpunktHost(endpoint: string): string {
  try { return new URL(endpoint).host; } catch { return "?"; }
}

const ZEIT_RE = /^[0-9]{10}$/;
const SIG_RE = /^[0-9a-f]{64}$/;

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "POST erwartet" }, 405);   // AUD-BACK-G6-027 (04.11.2026) : deutsch

  const zeit = req.headers.get("x-push-zeit") || "";
  const sig = req.headers.get("x-push-sig") || "";
  if (!ZEIT_RE.test(zeit) || !SIG_RE.test(sig)) return json({ error: "Nicht autorisiert" }, 401);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false }, global: { fetch: fetchMitFrist } },
  );

  const tourStart = Date.now();
  // ① la base juge la signature ; cette fonction ne connait pas le secret
  const tor = await admin.rpc("push_dispatch_tor", { p_zeit: zeit, p_sig: sig });
  if (tor.error || tor.data !== true) return json({ error: "Nicht autorisiert" }, 401);

  const melden = async (ok: boolean, grund: string, zahlen: Record<string, number> | null) => {
    const r = await admin.rpc("push_uhr_melden", { p_ok: ok, p_grund: grund, p_zahlen: zahlen });
    if (r.error) console.error("push-dispatch: pouls non rendu", r.error.message);
  };

  const pub = Deno.env.get("VAPID_PUBLIC_KEY");
  const priv = Deno.env.get("VAPID_PRIVATE_KEY");
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:info@josan-gmbh.de";
  if (!pub || !priv) {
    await melden(false, "vapid_fehlt", null);
    return json({ error: "VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY fehlen" }, 500);
  }
  try {
    webpush.setVapidDetails(subject, pub, priv);
  } catch {
    await melden(false, "vapid_ungueltig", null);
    return json({ error: "VAPID ungültig" }, 500);
  }

  const gelesen = await koerperLesen(req, 64 * 1024);
  if (gelesen.zuGross) return json({ error: "Anfrage zu groß." }, 413);
  const body = gelesen.wert ?? {};
  if (body && body.probe === true) {
    // Sonde : la porte, les cles et la base repondent. Rien a envoyer.
    await melden(true, "probe", null);
    return json({ ok: true, probe: true });
  }

  try {
    // ② prendre
    const prise = await admin.rpc("push_faellige_beanspruchen", { p_limit: BATCH });
    if (prise.error) {
      // S-EDGE-04 : le texte brut de la base reste au journal du serveur.
      console.error("push-dispatch: beanspruchen", prise.error.message);
      await melden(false, "prise", null);
      return json({ error: "Fällige Mitteilungen konnten nicht gelesen werden (Details im Server-Protokoll)." }, 500);
    }
    const faellig = (prise.data || []) as Faellig[];
    if (!faellig.length) {
      await melden(true, "leer", { notifications: 0 });
      return json({ ok: true, notifications: 0, gesendet: 0 });
    }

    // (g) Nicht stören : les avis retenus restent à la cloche, sans push.
    let gehalten = 0;
    {
      const lageR = await admin.rpc("push_nicht_stoeren_lage", { p_ids: faellig.map((n) => n.id) });
      if (lageR.error) console.error("push-dispatch: nicht_stoeren_lage", lageR.error.message);
      const lage = new Map<string, NsLage>();
      for (const l of (lageR.error ? [] : lageR.data || []) as (NsLage & { id: string })[]) lage.set(l.id, l);
      const jetzt = new Date();
      // S-EDGE-03 : les comptes rendus des avis retenus partaient L UN APRES
      // L AUTRE (jusqu a 100 allers-retours). Ils sont independants (une ligne
      // chacun) : par vagues de MELDE_PARALLEL.
      const halten: Faellig[] = [];
      for (let i = faellig.length - 1; i >= 0; i--) {
        const n = faellig[i];
        if (!nichtStoerenHalten(n, lage.get(n.id), jetzt)) continue;
        faellig.splice(i, 1);
        gehalten++;
        halten.push(n);
      }
      await Promise.all(bahnen(halten).map(async (bahn) => {
        for (const n of bahn) {
          const b = await admin.rpc("push_ergebnis_melden", { p_id: n.id, p_stand: n.stand, p_rest: null, p_ergebnis: NICHT_STOEREN_ERGEBNIS });
          if (b.error) console.error("push-dispatch: compte rendu", n.id, b.error.message);
        }
      }));
      if (!faellig.length) {
        await melden(true, "gesendet", { notifications: gehalten, gesendet: 0, gehalten });
        return json({ ok: true, notifications: gehalten, gesendet: 0, gehalten });
      }
    }

    const empfaenger = [...new Set(faellig.map((n) => n.empfaenger_id))];
    const abos = await admin
      .from("push_subscriptions")
      .select("id, profile_id, endpoint, keys")
      .in("profile_id", empfaenger);
    if (abos.error) {
      console.error("push-dispatch: push_subscriptions", abos.error.message);   // S-EDGE-04
      await melden(false, "abos", null);
      return json({ error: "Geräte konnten nicht gelesen werden (Details im Server-Protokoll)." }, 500);
    }
    // Wer ist Mitarbeiter ? Nur für sie die klaren Worte ; nicht gelesen : jede Zeile geht mit ihrem alten Text raus, nichts wartet darauf.
    const wer = await admin.from("profiles").select("id, role, drole").in("id", empfaenger);
    if (wer.error) console.error("push-dispatch: profiles", wer.error.message);
    const ma = new Set(((wer.error ? [] : wer.data || []) as { id: string; role: string | null; drole: string | null }[]).filter(istMitarbeiter).map((p) => p.id));
    for (let i = 0; i < faellig.length; i++) if (ma.has(faellig[i].empfaenger_id)) faellig[i] = klareZeile(faellig[i]);
    const proProfil = new Map<string, SubRow[]>();
    for (const s of (abos.data || []) as SubRow[]) {
      const arr = proProfil.get(s.profile_id) || [];
      arr.push(s);
      proProfil.set(s.profile_id, arr);
    }

    // ③ envoyer, ④ rendre compte avis par avis
    let gesendet = 0, abgelehnt = 0, spaeter = 0;
    const tote = new Set<string>();
    const refusees = new Set<string>();
    const servies = new Set<string>();
    //  05.11.2026 · E5 — UNE RAFALE = UNE NOTIFICATION RÉSUMÉE (voir
    //  `pushSammeln`). Une Sendung = un message par appareil, et un compte
    //  rendu par LIGNE : l'idempotence reste celle de la ligne.
    type Sendung = { zeilen: Faellig[]; ziele: SubRow[]; payload: string; urgency: "high" | "normal" | "low"; topic: string; log: string };
    const { einzeln, gruppen } = pushSammeln(faellig);
    const sendungen: Sendung[] = [];
    for (const n of einzeln) {
      let ziele = proProfil.get(n.empfaenger_id) || [];
      if (n.nur_abo) ziele = ziele.filter((s) => s.id === n.nur_abo);
      else if (n.rest && n.rest.length) ziele = ziele.filter((s) => n.rest!.includes(s.id));
      //  24.09.2026 — LE LIEN DU TELEPHONE PORTE L ID QUE LA CLOCHE CONNAIT.
      //  Le `id` de la ligne est celui de la TABLE ; la cloche, en mode « kv »
      //  (les deux mondes ce jour), liste des avis dont l id vit dans
      //  `quelle_id`. Un lien bati sur l id de la table ne designait donc rien
      //  de ce que l ecran montre. Le `topic` (idempotence chez le service
      //  push) reste, lui, celui de la LIGNE : c est elle qu on n envoie pas
      //  deux fois.
      const zeigeId = n.quelle_id || n.id;
      const payload = JSON.stringify(bauePushPayload({ id: zeigeId, titel: n.titel, text: (n.inhalt || "").slice(0, 1000), prioritaet: n.prioritaet }));
      sendungen.push({ zeilen: [n], ziele, payload, urgency: pushUrgency(n.prioritaet), topic: pushTopic(n.id), log: n.id });
    }
    for (const g of gruppen) {
      const p = sammelPayload(g.zeilen);
      let ziele = proProfil.get(g.empfaenger_id) || [];
      if (g.rest) ziele = ziele.filter((s) => g.rest!.includes(s.id));   // A11 : le résumé repris ne vise que les appareils manqués
      sendungen.push({ zeilen: g.zeilen, ziele, payload: JSON.stringify(p),
        urgency: pushUrgency(p.prioritaet), topic: pushTopic("sammel" + g.empfaenger_id), log: "sammel:" + g.zeilen.length });
    }
    let aufgeschoben = 0;
    for (const sd of sendungen) {
      // S-EDGE-02 : budget du tour epuise — ni envoi, ni compte rendu : la
      // reservation expire, le tour suivant reprend ces lignes.
      if (Date.now() - tourStart > TOUR_BUDGET_MS) { aufgeschoben += sd.zeilen.length; continue; }
      const ziele = sd.ziele.filter((s) => !tote.has(s.id));
      const rest: string[] = [];
      let ok = 0, abgelehntHier = 0;
      for (let i = 0; i < ziele.length; i += PARALLEL) {
        const tranche = ziele.slice(i, i + PARALLEL);
        const ergebnisse = await Promise.all(tranche.map(async (sub) => {
          if (!endpointErlaubt(sub.endpoint)) return { sub, klasse: "tot" as const };
          try {
            await webpush.sendNotification(
              { endpoint: sub.endpoint, keys: sub.keys },
              sd.payload,
              { TTL: TTL_S, urgency: sd.urgency, topic: sd.topic, timeout: SENDE_ZEIT_MS },
            );
            return { sub, klasse: "ok" as const };
          } catch (err) {
            const code = (err as { statusCode?: number }).statusCode;
            const klasse = antwortKlasse(code);
            if (klasse !== "tot") console.error("push-dispatch:", sd.log, "→", endpunktHost(sub.endpoint), code, klasse);
            return { sub, klasse };
          }
        }));
        for (const e of ergebnisse) {
          if (e.klasse === "ok") { ok++; servies.add(e.sub.id); }
          else if (e.klasse === "tot") tote.add(e.sub.id);
          else if (e.klasse === "abgelehnt") { abgelehntHier++; refusees.add(e.sub.id); }
          else rest.push(e.sub.id);
        }
      }
      gesendet += ok; abgelehnt += abgelehntHier; spaeter += rest.length;
      const verdikt = rest.length ? null
        : ok ? "gesendet"
        : abgelehntHier ? "abgelehnt"
        : "ohne_abo";
      // S-EDGE-03 : une voie = un sous-ensemble des lignes de la Sendung,
      // rapporte ligne apres ligne ; les voies partent ensemble.
      const eineBahn = async (sd: { zeilen: Faellig[] }) => {
        for (const n of sd.zeilen) {
          const bericht = await admin.rpc("push_ergebnis_melden",
            { p_id: n.id, p_stand: n.stand, p_rest: rest.length ? rest : null, p_ergebnis: verdikt });
          if (bericht.error) console.error("push-dispatch: compte rendu", n.id, bericht.error.message);
        }
      };
      await Promise.all(bahnen(sd.zeilen).map((zeilen) => eineBahn({ zeilen })));
    }

    // ⑤ purge, marques, pouls
    //  S-EDGE-01 (11.11.2026) — UN ABONNEMENT MORT EST ARCHIVE, JAMAIS EFFACE.
    //  Avant : un DELETE nu sur push_subscriptions. La base range desormais la
    //  ligne dans push_subscriptions_archiv (rpc push_abos_archivieren,
    //  migration 20261111427000) : elle quitte le circuit, sa trace reste.
    //  RPC absente (migration pas encore posee) ou en panne : on MARQUE
    //  (abgelehnt_am) et on ne supprime rien — l adresse morte sera retentee
    //  et rangee au tour qui suivra la pose.
    let archiviert = 0;
    if (tote.size > 0) {
      const weg = await admin.rpc("push_abos_archivieren", { p_ids: [...tote], p_grund: "tot" });
      if (weg.error) {
        console.error("push-dispatch: archive", weg.error.message);
        for (const id of tote) if (!servies.has(id)) refusees.add(id);
      } else archiviert = tote.size;
    }
    for (const id of servies) refusees.delete(id);
    if (refusees.size > 0) {
      const m = await admin.from("push_subscriptions").update({ abgelehnt_am: new Date().toISOString() }).in("id", [...refusees]);
      if (m.error) console.error("push-dispatch: marque", m.error.message);
    }
    if (servies.size > 0) {
      const m = await admin.from("push_subscriptions").update({ abgelehnt_am: null }).in("id", [...servies]).not("abgelehnt_am", "is", null);
      if (m.error) console.error("push-dispatch: marque levee", m.error.message);
    }
    // `geloescht` garde son nom (la carte « Benachrichtigungen » le lit) : c est
    // le nombre d abonnements SORTIS DU CIRCUIT (archives), plus un DELETE.
    const zahlen = { notifications: faellig.length + gehalten, gesendet, abgelehnt, spaeter, geloescht: archiviert, gehalten, aufgeschoben };
    await melden(true, "gesendet", zahlen);
    return json({ ok: true, ...zahlen });
  } catch (e) {
    console.error("push-dispatch error:", e);
    await melden(false, "ausnahme", null);
    return json({ error: "Interner Fehler — Details im Server-Protokoll." }, 500);   // S-EDGE-04
  }
});
