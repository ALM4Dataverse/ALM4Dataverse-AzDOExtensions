# Repository guidance

## User documentation style

`README.md` is the published extension guide and `overview.md` is the Marketplace overview. Both are
user-facing documentation; write them for pipeline authors:

- Lead with what the task does, supported authentication choices, a minimal valid YAML example,
  actual output/Azure SDK variables, service-connection setup and actionable troubleshooting.
- Keep every example aligned with the real task inputs in `src/tasks/set-connection-variables/task.json`
  and implementation in `src/tasks/set-connection-variables/index.ts`. Do not document unsupported
  inputs, output variables or auth schemes, and do not show placeholder options that do nothing.
- Use plain language: spell out workload identity federation, managed service identity and service
  principal with client secret; use Microsoft Entra ID terminology consistently; distinguish the
  task input `authenticationType` from the service-connection authentication scheme; explain
  environment variables only where the user needs to map or configure them.
- Keep build commands, project layout, implementation references and release/testing instructions
  out of `README.md` and `overview.md`. Put contributor build/reference material in `CONTRIBUTING.md`
  and release/version/Marketplace details in `RELEASING.md`.
- Keep README, overview, task metadata and landing-page copy consistent. Verify headings, anchors,
  options, examples and links, and remove stale “New!”/marketing wording or unused snippets.
- Package/manifest overview links, Marketplace metadata and generated GitHub release notes must use
  the documentation version matching the release tag (for example `/vX.Y.Z/`) rather than a floating
  URL. Update version/metadata scripts and tests when changing this behavior.
- When task behavior, inputs, outputs, authentication support or version metadata changes, update
  the task implementation, README, overview, tests, `check-release` and docs in the same change.
  Validate Markdown links, heading anchors, YAML examples, `npm run build` and `release:check`.
