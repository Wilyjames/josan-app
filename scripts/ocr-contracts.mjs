import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createScheduler, createWorker, PSM } from "tesseract.js";

const repo = path.resolve(".");
const indexPath = path.resolve("tmp/personalakte-text/index.json");
const imageRoot = path.resolve("tmp/contract-ocr-images");
const outputRoot = path.resolve("tmp/contract-ocr-text");
const poppler = "C:/Users/wilfr/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/Library/bin/pdftoppm.exe";

mkdirSync(imageRoot, { recursive: true });
mkdirSync(outputRoot, { recursive: true });
const records = JSON.parse(readFileSync(indexPath, "utf8"))
  .filter((record) => record.extension === ".pdf" && record.characters < 500 && !record.error);

const tasks = [];
for (const record of records) {
  const input = path.resolve(record.file);
  const safe = path.basename(record.textFile, ".txt");
  const folder = path.join(imageRoot, safe);
  mkdirSync(folder, { recursive: true });
  const prefix = path.join(folder, "page");
  if (!readdirSync(folder).some((name) => name.endsWith(".jpg"))) {
    execFileSync(poppler, ["-r", "150", "-jpeg", input, prefix], { stdio: "inherit" });
  }
  const images = readdirSync(folder).filter((name) => name.endsWith(".jpg")).sort()
    .map((name) => path.join(folder, name));
  tasks.push({ record, safe, images });
}

const scheduler = createScheduler();
for (let i = 0; i < 2; i += 1) {
  const worker = await createWorker("deu+eng", 1, {
    langPath: repo,
    gzip: false,
    cacheMethod: "none",
  });
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.AUTO,
    preserve_interword_spaces: "1",
  });
  scheduler.addWorker(worker);
}

let complete = 0;
const total = tasks.reduce((sum, task) => sum + task.images.length, 0);
for (const task of tasks) {
  const pages = await Promise.all(task.images.map(async (image, index) => {
    const result = await scheduler.addJob("recognize", image);
    complete += 1;
    console.log(`${complete}/${total} ${task.safe} page ${index + 1} confidence ${Math.round(result.data.confidence)}`);
    return `\n--- PAGE ${index + 1} ---\n${result.data.text}`;
  }));
  writeFileSync(path.join(outputRoot, `${task.safe}.txt`), pages.join("\n"), "utf8");
}
await scheduler.terminate();
console.log(JSON.stringify({ contracts: tasks.length, pages: total, outputRoot }));
