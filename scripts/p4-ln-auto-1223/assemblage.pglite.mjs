// ============================================================
//  P4-LN-AUTO + P5-MAIL-LN (23.12.2026) — L'ASSEMBLAGE : libérer → rien ne part → Ja dans « LN-Versand » → départ au Termin.
//  Le LN et son PDF sont ceux que l'app a écrits (P4_DOK, banc kette-plan-bis-rechnung) ; la base est PGlite avec toutes les
//  migrations ; la fonction de bord est celle du dépôt ; Microsoft est SIMULÉ (toute autre adresse lève). DONNÉES INVENTÉES.
//  Pas un banc vitest : lancé à la main, depuis la racine.
//    P4_DOK=/tmp/p4.json npx vitest run src/__tests__/p4-ln-auto-1223/kette-plan-bis-rechnung.test.js
//    npx esbuild scripts/p4-ln-auto-1223/assemblage.pglite.mjs --bundle --format=esm --platform=node --external:vite --external:@electric-sql/* \
//      --define:import.meta.env='{}' --outfile=.p4-assemblage.mjs && P4_DOK=/tmp/p4.json node .p4-assemblage.mjs
// ============================================================
import fs from "node:fs";
import assert from "node:assert/strict";
import { weltAufbauen } from "../../src/modules/projekte/lnVersand/__tests__/offenbach-mail-1204-welt.js";
import { versandAussicht } from "../../src/modules/ln/freigabeVersand1223.js";

const { projekt, vorher, frei, datei, pdf } = JSON.parse(fs.readFileSync(process.env.P4_DOK, "utf8"));
const Echt = Date; let jetzt = null;
globalThis.Date = class extends Echt { constructor(...a) { super(...(a.length || !jetzt ? a : [jetzt])); } static now() { return jetzt ? Echt.parse(jetzt) : Echt.now(); } };
const schritt = (n, text) => console.log(`${n}. ${text}`);

const w = await weltAufbauen(); await w.beginn();
const AN = "bauueberwachung@example.com";
await w.setzen("state:projekte", [projekt]);
await w.db.exec("delete from public.ln_mail_einstellungen where projekt_key <> '*'");
await w.q("insert into public.ln_mail_einstellungen (projekt_key, aktiv, zustaendig, an) values ($1, true, 'z1@example.com', array[$2])", [projekt.id, AN]);
await w.q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "ln:mail_nummer_pflicht_1204": "an", "ln:mail_signatur_pflicht_1204": "an", "ln:mail_regeln_1204": "an" })]);
const zeilen = () => w.q("select * from public.ln_mail_einstellungen");
const lage = async () => (await w.ruf("lage")).projekte.find((p) => p.key === projekt.id);
const post = () => w.graph.postfach.length;
const box = async () => versandAussicht({ dokument: vorher, einstellungen: await zeilen(), projektId: projekt.id, mailAn: true, jetzt: new Date() });

jetzt = "2026-06-22T07:05:00Z";
await w.setzen("state:dokumente", [vorher]); await w.dienst();
assert.equal(post(), 0); assert.ok((await lage()).maengel.some((m) => m.code === "nicht_freigegeben"));
schritt(1, "signé, pas libéré : le Termin du lundi 22.06. passe, 0 e-mail, « nicht freigegeben » est dit");

const vorJa = await box(); const code = (l) => l.map((x) => x.code);
assert.deepEqual(code(vorJa), ["was", "an", "ja_fehlt", "termin"]); assert.ok(vorJa[1].wert.includes(AN)); assert.ok(vorJa[0].wert.startsWith(frei.lnNummer));
schritt(2, "la boîte avant la Freigabe : " + vorJa.map((x) => [x.text, x.wert].filter(Boolean).join(" ")).join(" | "));

await w.setzen("state:dokumente", [frei]); await w.q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [`file:${datei}`, pdf]);
for (const t of ["2026-06-22T07:15:00Z", "2026-06-29T07:05:00Z", "2026-06-29T07:15:00Z"]) { jetzt = t; await w.dienst(); }
assert.equal(post(), 0); assert.deepEqual(w.graph.gesendet(), []);
const l = await lage(); assert.ok(l.maengel.some((m) => m.code === "bestaetigung")); assert.deepEqual(l.wartend.map((x) => x.nummer), [frei.lnNummer]);
schritt(3, "libéré, sans Ja : trois passages, un Termin compris, 0 e-mail ; « LN-Versand » montre " + l.wartend[0].nummer + " pour " + l.empfaenger.an.join(", "));

const ja = await w.ruf("bestaetigen", { projekt_key: projekt.id, art: "immer", gesehen: l.wartend.map((x) => `${x.id}:${x.version}`), stand: l.stand });
assert.equal(ja.ok, true); assert.equal(post(), 0);
assert.deepEqual(code(await box()), ["was", "an", "termin", "von_selbst"]);
schritt(4, "« Ja, auch künftig » dans « LN-Versand » : accepté, rien ne part au clic ; la boîte d'une Freigabe suivante avertit maintenant du départ sans question");

jetzt = "2026-07-06T07:05:00Z"; await w.dienst(); jetzt = "2026-07-06T07:15:00Z"; await w.dienst(); jetzt = "2026-07-13T07:05:00Z"; await w.dienst();
assert.equal(post(), 1); const m = w.graph.postfach[0].message;
assert.deepEqual(m.toRecipients.map((x) => x.emailAddress.address), [AN]); assert.equal(m.attachments.length, 1);
assert.equal(m.attachments[0].contentBytes, JSON.parse(pdf).data.split(",")[1]);
schritt(5, "Termin du lundi 06.07. : 1 e-mail à " + AN + ", 1 pièce (" + m.attachments[0].name + "), le PDF de la Freigabe à l'octet ; les passages suivants n'envoient rien");
await w.ende(); await w.db.close(); console.log("ASSEMBLAGE OK");
