// =============================================================================
//  scripts/stimme/vosk-packen.mjs <dossier du modèle> <vosk.js du paquet vosk-browser 0.0.8>        (SRV2, 24.12.2026)
//  Prépare UNE FOIS ce que l'app sert elle-même sous /stimme/ : la reconnaissance vocale sur l'appareil. Aucun serveur tiers à l'exécution.
//
//  LE MODÈLE (vosk-model-small-de-0.15, Apache 2.0) : chaque fichier compressé à part (gzip), le tout coupé en morceaux de 4 Mio. Cloudflare refuse un
//    fichier de plus de 25 Mio ; et une coupure ne fait reprendre que le morceau en cours. Chaque morceau porte son empreinte, dans son nom et dans la liste.
//  LE MOTEUR (vosk-browser 0.0.8, Apache 2.0) : le programme du Worker tel quel, sauf cinq endroits :
//    · trois fonctions du collage fabriquaient du code (« new Function »), ce que la politique de sécurité de l'app interdit : réécrites en fonctions ordinaires ;
//    · le chargement prend les morceaux qu'on lui donne et les décompresse là, au lieu de télécharger et de garder une deuxième copie décompressée ; une fois le modèle construit,
//      ses fichiers quittent la mémoire ;
//    · la dernière réponse d'une écoute dit qu'elle est la dernière (schluss).
//  Écrit public/stimme/<version>/ et src/lib/stimme/geraet-liste.js. Rejouable : mêmes entrées, mêmes octets.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import process from "node:process";
import { createHash } from "node:crypto";

const [, , MODELL, VOSK] = process.argv, VERSION = "vosk-de-015-1", ZIEL = path.join("public", "stimme", VERSION), TEIL = 4 * 1024 * 1024;
const sha = (b) => createHash("sha256").update(b).digest("hex");
const zwischen = (text, a, b, neu) => { const i = text.indexOf(a), j = text.indexOf(b, i + a.length); if (i < 0 || j < 0 || text.indexOf(a, i + 1) >= 0) throw new Error("Stelle nicht genau einmal: " + a); return text.slice(0, i) + neu + text.slice(j); };

// --- le moteur ---
let m = Buffer.from(fs.readFileSync(VOSK, "latin1").split(/['"]/).reduce((a, b) => (b.length > a.length ? b : a)), "base64").toString("latin1");
m = zwischen(m, "function createNamedFunction(name,body){", "var emval_free_list",
  'function createNamedFunction(name,body){name=makeLegalFunctionName(name);var f=function(){"use strict";return body.apply(this,arguments)};Object.defineProperty(f,"name",{value:name});return f}');
m = zwischen(m, 'var returns=argTypes[0].name!=="void";var argsList="";', "function heap32VectorToArray",
  'var returns=argTypes[0].name!=="void";var ab=isClassMethodFunc?1:2;return function(){if(arguments.length!==argCount-2)throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+(argCount-2)+" args!");'
  + "var ds=needsDestructorStack?[]:null,w=[];if(isClassMethodFunc)w.push(argTypes[1].toWireType(ds,this));for(var i=2;i<argCount;++i)w.push(argTypes[i].toWireType(ds,arguments[i-2]));"
  + "var rv=cppInvokerFunc.apply(null,[cppTargetFunc].concat(w));if(needsDestructorStack)runDestructors(ds);else for(var i=ab;i<argCount;++i)if(argTypes[i].destructorFunction!==null)argTypes[i].destructorFunction(w[i-ab]);"
  + "if(returns)return argTypes[0].fromWireType(rv)}}");
m = zwischen(m, 'var signatureName=retType.name+"_$"+types.slice(1)', "function __emval_incref",
  "var argN=argCount-1;return __emval_addMethodCaller(function(handle,name,destructors,args){var off=0,v=[];for(var i=0;i<argN;++i){v.push(types[i+1].readValueFromPointer(args+off));off+=types[i+1].argPackAdvance}"
  + "var rv=handle[name].apply(handle,v);for(var i=0;i<argN;++i)if(types[i+1].deleteObject)types[i+1].deleteObject(v[i]);if(!retType.isVoid)return retType.toWireType(destructors,rv)})}");
m = zwischen(m, "load(modelUrl) {", "allocateBuffer(size, recognizer) {", `load({ alles, dateien }) {
            return LoadVosk().then((v) => __awaiter(this, void 0, void 0, function* () {
                this.Vosk = v; v.SetLogLevel(-1);
                const ordner = new Set(), mach = (p) => { if (!ordner.has(p)) { v.FS.mkdir(p); ordner.add(p); } }; mach("/modell");
                for (const d of dateien) {
                    const roh = yield new Response(alles.slice(d.ab, d.ab + d.gz).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
                    if (roh.byteLength !== d.roh) throw new Error("Die Spracherkennung auf diesem Gerät ist beschädigt.");
                    let p = "/modell"; for (const t of d.pfad.split("/").slice(0, -1)) mach(p += "/" + t);
                    v.FS.writeFile("/modell/" + d.pfad, new Uint8Array(roh), { canOwn: true });
                }
                this.model = new v.Model("/modell");
                for (const d of dateien) v.FS.unlink("/modell/" + d.pfad);
                return true;
            }));
        }
        `);
{ const i = m.lastIndexOf("retrieveFinalResult(recognizerId) {"), kopf = m.slice(0, i); m = kopf + m.slice(i).replace("result: JSON.parse(finalResult),", "result: JSON.parse(finalResult), schluss: true,"); if (m.split("schluss: true").length !== 2) throw new Error("schluss fehlt"); }
m = m.replace(/this\.logger\.\w+\([^\n]*JSON\.stringify\(message\)[^\n]*\);/g, "");   // le journal du moteur recopiait chaque message en texte, son compris
if (/JSON\.stringify\(message\)\)?\s*;/.test(m) || /new Function|new_\(Function/.test(m)) throw new Error("Es bleibt « new Function » im Motor");
m = m.replaceAll("Gerät ist beschädigt", "Ger\\u00e4t ist besch\\u00e4digt");
m = m.replace(/\r\n/g, "\n");   // git changerait les fins de ligne, donc l'empreinte
const motor = Buffer.from(m, "latin1");

// --- le modèle ---
const dateien = [], packen = [];
const lauf = (d) => { for (const n of fs.readdirSync(path.join(MODELL, d)).sort()) { const p = path.posix.join(d, n); if (fs.statSync(path.join(MODELL, p)).isDirectory()) lauf(p); else if (!/^(README|COPYING)/.test(n)) dateien.push(p); } };
lauf("");
let ab = 0;
const liste = dateien.map((pfad) => { const roh = fs.readFileSync(path.join(MODELL, pfad)), gz = zlib.gzipSync(roh, { level: 9 }); gz[9] = 3; packen.push(gz); const e = { pfad, ab, gz: gz.length, roh: roh.length }; ab += gz.length; return e; });
const alles = Buffer.concat(packen), teile = [];
fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
const legen = (name, endung, b) => { const h = sha(b), datei = `${name}-${h.slice(0, 12)}.${endung}`; fs.writeFileSync(path.join(ZIEL, datei), b); return { datei, bytes: b.length, sha: h }; };
for (let i = 0; i * TEIL < alles.length; i++) teile.push(legen(`teil-${String(i).padStart(2, "0")}`, "bin", alles.subarray(i * TEIL, (i + 1) * TEIL)));
const mo = legen("motor", "js", motor);
fs.writeFileSync(path.join(ZIEL, "LIZENZ.txt"), `Spracherkennung auf dem Gerät
Modell: vosk-model-small-de-0.15, Copyright 2020 Alpha Cephei Inc, Apache License 2.0 (https://alphacephei.com/vosk/models)
Programm: vosk-browser 0.0.8 (https://github.com/ccoreilly/vosk-browser) mit Vosk und Kaldi, Apache License 2.0; geändert in scripts/stimme/vosk-packen.mjs

` + fs.readFileSync(path.join(MODELL, "COPYING"), "utf8"));
fs.writeFileSync(path.join("src", "lib", "stimme", "geraet-liste.js"), `// Écrit par scripts/stimme/vosk-packen.mjs : ne pas changer à la main.
export const LISTE = Object.freeze(${JSON.stringify({ version: VERSION, basis: `/stimme/${VERSION}/`, teilGroesse: TEIL, motor: mo, teile, dateien: liste }, null, 1)});
`);
console.log(`${teile.length} Teile, ${alles.length} Bytes, Motor ${motor.length}, ${liste.length} Dateien`);
