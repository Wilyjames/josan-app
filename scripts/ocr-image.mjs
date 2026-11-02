import { createWorker, PSM } from "tesseract.js";
import path from "node:path";

const [, , imagePath, outputPath] = process.argv;
if (!imagePath || !outputPath) throw new Error("usage: node ocr-image.mjs image output");

const repo = path.resolve(".");
const worker = await createWorker("deu+eng", 1, {
  langPath: repo,
  gzip: false,
  cacheMethod: "none",
});
await worker.setParameters({
  tessedit_pageseg_mode: PSM.AUTO,
  preserve_interword_spaces: "1",
});
const result = await worker.recognize(path.resolve(imagePath));
await worker.terminate();
await import("node:fs").then(({ writeFileSync }) => writeFileSync(outputPath, result.data.text, "utf8"));
console.log(JSON.stringify({ confidence: result.data.confidence, characters: result.data.text.length }));
