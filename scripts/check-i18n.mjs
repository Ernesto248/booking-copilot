import { readFile } from "node:fs/promises";

const locales = ["en-US", "es-US"];
const flatten = (value, prefix = "") => Object.entries(value).flatMap(([key, child]) => typeof child === "object" && child !== null ? flatten(child, `${prefix}${key}.`) : `${prefix}${key}`);
const catalogs = await Promise.all(locales.map(async (locale) => JSON.parse(await readFile(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"))));
const baseline = flatten(catalogs[0]).sort();
for (let index = 1; index < catalogs.length; index += 1) {
  const keys = flatten(catalogs[index]).sort();
  const missing = baseline.filter((key) => !keys.includes(key));
  const extra = keys.filter((key) => !baseline.includes(key));
  if (missing.length || extra.length) { console.error(`${locales[index]} mismatch`, { missing, extra }); process.exitCode = 1; }
}
if (!process.exitCode) console.log(`i18n parity OK: ${baseline.length} keys across ${locales.join(", ")}`);
