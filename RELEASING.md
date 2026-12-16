# Releasing ALM4Dataverse Azure DevOps Extensions

The extension is published to the Azure DevOps Marketplace and attached to a GitHub Release by the
[Release workflow](.github/workflows/release.yml).

## One-time setup

Create an Azure DevOps personal access token with the **Marketplace (Manage)** scope for the
publisher account, then add it as a repository or organization Actions secret named
`AZDO_MARKETPLACE_TOKEN` (the workflow also accepts `MARKETPLACE_TOKEN` as a fallback name).

The workflow publishes under the `alm4dataverse` publisher. The publisher must own the
`alm4dataverse-azdo-extensions` extension in the Marketplace.

## Prepare and publish a release

1. Choose the next stable version and prepare the version metadata and versioned documentation
   links:

   ```sh
   npm run release:prepare -- 1.1.17
   ```

2. Review and commit the version changes, then create and push the matching tag:

   ```sh
   git commit -am "chore: release 1.1.17"
   git tag v1.1.17
   git push origin main v1.1.17
   ```

Pushing the tag runs the Release workflow. It checks that the version matches in `package.json`,
`package-lock.json`, `vss-extension.json` and the task manifest, and that the package and overview
links use the versioned documentation path. It then builds the VSIX, publishes it to the
Marketplace, and creates or updates the GitHub Release with the versioned documentation link and
the VSIX asset.

To retry an existing tag without moving it, run the **Release** workflow manually and enter the
tag name, for example `v1.1.17`.
