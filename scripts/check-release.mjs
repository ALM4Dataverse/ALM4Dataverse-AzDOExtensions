import { readFileSync } from "node:fs";
import { join } from "node:path";

const repositoryRoot = process.cwd();
const requestedTag = (process.argv[2] ?? "").trim();

if (!/^v\d+\.\d+\.\d+$/.test(requestedTag)) {
    console.error('Usage: npm run release:check -- v<major.minor.patch>');
    process.exit(1);
}

const version = requestedTag.slice(1);
const packageJson = JSON.parse(readFileSync(join(repositoryRoot, "package.json"), "utf8"));
const packageLock = JSON.parse(readFileSync(join(repositoryRoot, "package-lock.json"), "utf8"));
const extension = JSON.parse(readFileSync(join(repositoryRoot, "vss-extension.json"), "utf8"));
const task = JSON.parse(
    readFileSync(join(repositoryRoot, "src/tasks/set-connection-variables/task.json"), "utf8"),
);
const overview = readFileSync(join(repositoryRoot, "overview.md"), "utf8");
const docsUrl = `https://alm4dataverse.github.io/azdo-extensions/v${version}/`;

const taskVersion = `${task.version?.Major}.${task.version?.Minor}.${task.version?.Patch}`;
const expectedLinks = new Map([
    ["package.json version", packageJson.version],
    ["package-lock.json version", packageLock.version],
    ["package-lock.json root package version", packageLock.packages?.[""]?.version],
    ["vss-extension.json version", extension.version],
    ["task.json version", taskVersion],
    ["vss-extension.json getstarted link", extension.links?.getstarted?.uri],
    ["vss-extension.json learn link", extension.links?.learn?.uri],
]);
const expectedValues = new Map([
    ["package.json version", version],
    ["package-lock.json version", version],
    ["package-lock.json root package version", version],
    ["vss-extension.json version", version],
    ["task.json version", version],
    ["vss-extension.json getstarted link", `${docsUrl}guide/#service-connection-setup`],
    ["vss-extension.json learn link", `${docsUrl}guide/`],
]);
const mismatches = [...expectedLinks]
    .filter(([name, actual]) => actual !== expectedValues.get(name))
    .map(([name, actual]) => `  ${name}: ${actual ?? "missing"} (expected ${expectedValues.get(name)})`);

if (!overview.includes(`](${docsUrl}guide/)`)) {
    mismatches.push(`  overview.md documentation link: expected a link to ${docsUrl}guide/`);
}
if (JSON.stringify({ extension, overview }).includes("https://alm4dataverse.github.io/azdo-extensions/latest/")) {
    mismatches.push("  documentation links still use the floating /latest/ path");
}

if (mismatches.length > 0) {
    console.error(`Release metadata for ${requestedTag} is not ready:`);
    console.error(mismatches.join("\n"));
    process.exit(1);
}

console.log(`Release metadata for ${requestedTag} is consistent and uses versioned documentation links.`);
