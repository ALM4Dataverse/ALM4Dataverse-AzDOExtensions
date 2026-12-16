import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repositoryRoot = process.cwd();
const requestedVersion = (process.argv[2] ?? "").trim().replace(/^v/, "");

if (!/^\d+\.\d+\.\d+$/.test(requestedVersion)) {
    console.error("Usage: npm run release:prepare -- <major.minor.patch>");
    process.exit(1);
}

function readJson(relativePath) {
    return JSON.parse(readFileSync(join(repositoryRoot, relativePath), "utf8"));
}

function writeJson(relativePath, value) {
    writeFileSync(join(repositoryRoot, relativePath), `${JSON.stringify(value, null, 2)}\n`);
}

const packagePath = "package.json";
const lockPath = "package-lock.json";
const extensionPath = "vss-extension.json";
const taskPath = "src/tasks/set-connection-variables/task.json";
const overviewPath = "overview.md";
const [major, minor, patch] = requestedVersion.split(".");
const docsUrl = `https://alm4dataverse.github.io/azdo-extensions/v${requestedVersion}/`;

const packageJson = readJson(packagePath);
packageJson.version = requestedVersion;
writeJson(packagePath, packageJson);

const packageLock = readJson(lockPath);
packageLock.version = requestedVersion;
if (packageLock.packages?.[""]) {
    packageLock.packages[""].version = requestedVersion;
}
writeJson(lockPath, packageLock);

const extension = readJson(extensionPath);
extension.version = requestedVersion;
extension.links.getstarted.uri = `${docsUrl}guide/#service-connection-setup`;
extension.links.learn.uri = `${docsUrl}guide/`;
writeJson(extensionPath, extension);

const task = readJson(taskPath);
task.version = { Major: major, Minor: minor, Patch: patch };
writeJson(taskPath, task);

const overview = readFileSync(join(repositoryRoot, overviewPath), "utf8");
const docsLinkPattern = /https:\/\/alm4dataverse\.github\.io\/azdo-extensions\/(?:latest|v\d+\.\d+\.\d+)\//;
if (!docsLinkPattern.test(overview)) {
    throw new Error(`No AzDO extension documentation link was found in ${overviewPath}.`);
}
writeFileSync(
    join(repositoryRoot, overviewPath),
    overview.replace(docsLinkPattern, docsUrl),
);

console.log(`Set ALM4Dataverse Azure DevOps Extensions to ${requestedVersion}.`);
console.log(`Next: run npm run release:check -- v${requestedVersion}, review and commit, then create and push v${requestedVersion}.`);
