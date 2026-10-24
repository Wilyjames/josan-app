// ============================================================
//  MESURE M5 (lot verif-anforderungen-2410) — KRAFTSTOFF : L'ADRESSE EST-ELLE
//  DEDUITE, ET LES AUTRES CHAMPS DERIVES ?
//
//  Les Wortlaute mesures :
//   ① « si on ecrit par exemple darmstadt hbf (le systeme doit connaitre
//     l adresse en cherchant sur le net).. bref le systeme doit etre capable
//     de tirer l adresse de ce qui est ecrit »
//     (src/modules/einsatzsteuerung/components/AdressenErfassen.jsx l.27-33)
//   ② « ca doit proposer le treffpunkt qui est lier au chantier » — propose,
//     jamais impose (src/modules/kraftstoff/treffpunkt.js l.1-34)
//   ③ « on peut par exemple ajouter 5% sur le trajet. Et ce n est pas encore
//     paramétrable » (src/modules/kraftstoff/wegToleranz.js l.2-6, migration
//     supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql)
//
//  Node ne charge pas le .jsx : la chaine d'ECRAN de ① se mesure donc par
//  LECTURE DE SOURCE ici (et par son banc nomme dans le RENDU) ; tout le
//  reste s'EXECUTE. Aucun reseau, aucune ecriture, aucune correction.
// ============================================================
import { readFileSync } from "node:fs";
import { treffpunktAdresse, TREFFPUNKT_GRUND } from "../../src/modules/kraftstoff/treffpunkt.js";
import { wegToleranzWert, wegToleranzHinweis, WEG_TOLERANZ_STANDARD } from "../../src/modules/kraftstoff/wegToleranz.js";
import { betragVorschlag, adresseGenau } from "../../src/modules/kraftstoff/logic.js";

let rouges = 0;
const dit = (nom, ok, detail) => { if (!ok) rouges += 1; console.log(`  ${ok ? "OK   " : "ROUGE"} ${nom}${detail ? " — " + detail : ""}`); };

// ---------- ① la chaine qui TIRE l'adresse du texte (lecture de source) ----------
console.log("① l'adresse DEDUITE du texte libre — la chaine, lue dans les sources :");
const ADR = readFileSync("src/modules/einsatzsteuerung/components/AdressenErfassen.jsx", "utf8");
const KFA = readFileSync("src/modules/kraftstoff/components/KraftstoffAnfrage.jsx", "utf8");
const GEO = readFileSync("src/lib/geo.js", "utf8");
dit("le fabricant de la proposition existe (vorschlagLage)", /export function vorschlagLage/.test(ADR));
dit("il distingue les QUATRE etats", ["\"motiv\"", "\"nichts\"", "\"gefunden\"", "\"gleich\""].every((s) => ADR.includes(s)));
dit("la recherche part au BLUR, pas a la frappe (signal)", /signal = 0/.test(ADR) && /\}, \[signal\]\)/.test(ADR));
dit("elle n'entre dans le champ qu'au clic « Übernehmen »", /onUebernehmen\(lage\.adresse\.anzeige\)/.test(ADR) && /Übernehmen/.test(ADR));
dit("la source est nommee a l'ecran (OpenStreetMap)", /Quelle: OpenStreetMap/.test(ADR));
dit("un motif de silence se NOMME (5 motifs + repli)", (ADR.match(/^\s{2}\w+:/gm) || []).length >= 6 && /ADRESS_MOTIV_WORT/.test(ADR));
dit("le juge d'adresse reelle existe (Nominatim/OSM, Allemagne)", /adressePruefen/.test(GEO) && /adresseAusText/.test(GEO));
dit("Kraftstoff COMPOSE cette proposition, il ne la refait pas", /import \{ AdressVorschlag \} from "\.\.\/\.\.\/einsatzsteuerung\/components\/AdressenErfassen\.jsx"/.test(KFA));
dit("la Ziel-Adresse se DEDUIT de la Schicht choisie", /zielAdresse: s\.zielAdresse/.test(KFA));
dit("la Start-Adresse se DEDUIT de la fiche du MA", /startAdresse: me\.start/.test(KFA));
dit("une cle de proposition PAR MONTAGE (deux Ziel-Adresse a l'ecran)", /adrSuchSignal/.test(KFA));
dit("les trois sortes de champ sont jugees (start, ziel, umweg-i)", /\["start", entwurf\.startAdresse, 2\], \["ziel", entwurf\.zielAdresse, 2\]/.test(KFA) && /umweg\$\{i\}/.test(KFA));
console.log("  (les champs DERIVES du montant : Verbrauch de la fiche vehicule, Preis des Stammdaten,");
console.log("   km de la route, Vorschlag = betragVorschlag — KraftstoffAnfrage.jsx:290-301)");
dit("le juge GENAU accepte l'adresse deduite (rue + ville)", adresseGenau("Am Hauptbahnhof 1, 64293 Darmstadt") === true);
dit("TEMOIN : « Mannheim, Deutschland » est REFUSE par GENAU", adresseGenau("Mannheim, Deutschland") === false);

// ---------- ② le Treffpunkt du chantier : propose, jamais impose ----------
console.log("\n② le Treffpunkt du chantier (treffpunktAdresse, execute) :");
const tpOk = treffpunktAdresse("Bahnhofstr. 5, 67346 Speyer");
dit("un tp qui EST une adresse -> propose", !!(tpOk && tpOk.adresse), `adresse=« ${tpOk && tpOk.adresse} », plz=${tpOk && tpOk.plz}`);
//  L'etiquette « Treffpunkt: » est RETIREE a l'import (etikettLesen /
//  etikettWert, src/lib/dispoImport.js:162-169 et :690 : la cellule stocke
//  la VALEUR seule) — les 199 cellules « Treffpunkt: 07:00 » arrivent donc
//  ici comme « 07:00 ». C'est cette forme-la qu'on mesure.
const tpZeit = treffpunktAdresse("07:00");
dit("un tp qui est une HEURE -> rien a proposer, motif nomme", !!(tpZeit && !tpZeit.adresse && tpZeit.grund === TREFFPUNKT_GRUND.zeit), `grund=« ${tpZeit && tpZeit.grund} »`);
const tpUhr = treffpunktAdresse("07:00 Uhr");
dit("« 07:00 Uhr » aussi", !!(tpUhr && !tpUhr.adresse && tpUhr.grund === TREFFPUNKT_GRUND.zeit));
const tpLien = treffpunktAdresse("https://maps.app.goo.gl/xyz");
dit("un lien de carte seul -> refus nomme, le lien est garde", !!(tpLien && !tpLien.adresse && tpLien.grund === TREFFPUNKT_GRUND.nurLink && tpLien.url), `host=${tpLien && tpLien.host}`);
//  LA NUANCE, mesuree et NON tranchee comme un defaut : un tp tape a la main
//  qui MELANGE lieu et heure (« Halle 3 um 07:00 ») passe STRASSE_RE et se
//  propose tel quel. Le garde-fou aval est le juge GENAU du Stepper, qui
//  refuse une adresse sans PLZ : la ligne ne peut pas partir avec ce texte.
const tpMix = treffpunktAdresse("Halle 3 um 07:00");
console.log(`  NOTE  « Halle 3 um 07:00 » -> propose « ${tpMix && tpMix.adresse} » ;`);
console.log(`        adresseGenau le refuse ensuite : ${adresseGenau("Halle 3 um 07:00")} (le Stepper bloque)`);
const tpNu = treffpunktAdresse("hinter der Halle");
dit("un tp sans PLZ ni rue -> refus nomme, on ne devine pas", !!(tpNu && !tpNu.adresse && tpNu.grund === TREFFPUNKT_GRUND.ohneStrasse), `grund=« ${tpNu && tpNu.grund} »`);

// ---------- ③ la Weg-Toleranz : reglable, defaut 5 %, 0 = 0 ----------
console.log("\n③ la Weg-Toleranz (wegToleranzWert / betragVorschlag, execute) :");
dit(`regle absente -> defaut ${WEG_TOLERANZ_STANDARD} %`, wegToleranzWert(null) === 5, `rendu ${wegToleranzWert(null)}`);
dit("0 REGLE = 0 VOULU (jamais un retour au defaut)", wegToleranzWert({ wegToleranzProzent: 0 }) === 0);
dit("7 regle -> 7", wegToleranzWert({ wegToleranzProzent: 7 }) === 7);
dit("valeur invalide -> defaut", wegToleranzWert({ wegToleranzProzent: "abc" }) === 5);
const b0 = betragVorschlag(100, 8, 1.8);
const b5 = betragVorschlag(100, 8, 1.8, 5);
const b7 = betragVorschlag(100, 8, 1.8, 7);
dit("sans 4e argument -> formule d'hier", b0 === 14.4, `100 km x 8 l/100 km x 1,80 €/l = ${b0} €`);
dit("+5 % sur le TRAJET", b5 === 15.12, `= ${b5} € (14,40 x 1,05)`);
dit("+7 % -> 15,41", b7 === 15.41, `= ${b7} €`);
dit("l'ecran NOMME la tolerance quand elle est dans le chiffre", wegToleranzHinweis(5) === "inkl. Weg-Toleranz +5 %", `« ${wegToleranzHinweis(5)} »`);
dit("et se TAIT quand elle est nulle", wegToleranzHinweis(0) === "");

// le miroir serveur : la migration est ECRITE sur la tete posee (jamais jouee ici)
const SQL = "supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql";
let sql = ""; try { sql = readFileSync(SQL, "utf8"); } catch { /* absente */ }
console.log("\n④ le miroir SERVEUR de la tolerance (migration ECRITE, non jouee ici) :");
dit("la migration est presente sur la tete posee", sql.length > 0, `${SQL}`);
dit("elle lit la MEME regle que le client (state:fuelreq)", /state:fuelreq/.test(sql));
dit("elle porte le MEME defaut (5) : null ou < 0 -> 5, donc 0 REGLE passe",
  /if v_weg_toleranz is null or v_weg_toleranz < 0 then\s*\n\s*v_weg_toleranz := 5;/.test(sql));
dit("sa formule est celle du client, au signe pres",
  sql.includes("round(v_km * (1 + v_weg_toleranz / 100) * v_verbrauch / 100 * v_preis, 2)"));
dit("elle applique la tolerance au MONTANT du Vorschlag", /v_weg_toleranz/.test(sql) && /v_betrag/.test(sql));
dit("elle est rejouable (create or replace), sans grant neuf", /create or replace function public\.kraftstoff_anfrage_einreichen/.test(sql));

console.log(`\nM5 : ${rouges} ROUGE(S)`);
process.exit(rouges ? 1 : 0);
