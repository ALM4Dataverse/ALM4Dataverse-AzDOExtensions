# Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Building the extension

### Install dependencies

```bash
npm install
```

### Compile TypeScript and create the VSIX

```bash
npm run build
```

### Package manually

```bash
npm install -g tfx-cli
tfx extension create --manifest-globs vss-extension.json
```

## Project structure

```
.
├── src/
│   ├── tasks/
│   │   └── set-connection-variables/
│   │       ├── index.ts          # Main task implementation
│   │       └── task.json         # Task metadata
│   ├── params/
│   │   └── auth/
│   │       ├── getAuthenticationType.ts
│   │       ├── getEndpointName.ts
│   │       └── isRunningOnAgent.ts
│   └── host/
│       └── PipelineVariables.ts  # Variable name definitions
├── dist/                          # Compiled output
├── package.json
├── tsconfig.json
└── vss-extension.json            # Extension manifest
```

## Documentation style

Keep `README.md` (the published extension guide) and `overview.md` (the Marketplace overview)
user-focused and aligned with the actual task inputs, outputs and authentication behavior. Put
build/project/reference details here rather than in the user docs and release steps in
`RELEASING.md`. Follow the [user documentation style](AGENTS.md#user-documentation-style), use
version-specific docs links in package/release metadata, and update README, overview, tests and
release metadata together.

## Releases

The extension is published to the Azure DevOps Marketplace by the
[Release workflow](.github/workflows/release.yml). See [RELEASING.md](RELEASING.md) for version
preparation, required Marketplace secret configuration and retry instructions.

## Reference

This implementation is based on the Microsoft Power Platform Build Tools:

- [set-connection-variables-v2](https://github.com/microsoft/powerplatform-build-tools/tree/main/src/tasks/set-connection-variables/set-connection-variables-v2)
- [whoami-v2](https://github.com/microsoft/powerplatform-build-tools/blob/main/src/tasks/whoami/whoami-v2/index.ts)

With extensions to support WorkloadIdentityFederation and ManagedServiceIdentity authentication as
implemented in the [getCredentials.ts](https://github.com/microsoft/powerplatform-build-tools/blob/main/src/params/auth/getCredentials.ts) module.
