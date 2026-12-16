# ALM4Dataverse Azure DevOps Extensions

Read a Power Platform service connection and pass its environment URL, application (client) ID and
tenant ID to later Azure Pipeline tasks. The task also sets Azure SDK environment variables so Azure
CLI, Az PowerShell and .NET applications can authenticate automatically.

Read the [extension guide](https://alm4dataverse.github.io/azdo-extensions/v1.1.17/guide/) for setup,
output variables and troubleshooting.

## Authentication support

The Power Platform service connection can use any of these authentication schemes:

- **Workload identity federation (recommended):** passwordless authentication using Microsoft Entra
  workload identity federation.
- **Managed service identity:** passwordless authentication using an Azure-hosted system-assigned or
  user-assigned managed identity.
- **Service principal with client secret:** traditional application ID, tenant ID and client secret
  authentication.

## Set connection variables task

Add the task to your pipeline with the name of your Power Platform service connection:

```yaml
- task: ALM4DataverseSetConnectionVariables@1
  inputs:
    authenticationType: 'PowerPlatformSPN'
    PowerPlatformSPN: 'MyPowerPlatformConnection'
```

The environment URL is read from the selected service connection. The `authenticationType` input is
always `PowerPlatformSPN`; choose the authentication scheme when creating the service connection.

The task sets these pipeline variables:

- `ALM4DataverseSetConnectionVariables.EnvironmentUrl` — Power Platform environment URL
- `ALM4DataverseSetConnectionVariables.ApplicationId` — application or managed identity client ID
- `ALM4DataverseSetConnectionVariables.TenantId` — Microsoft Entra tenant ID
- `ALM4DataverseSetConnectionVariables.AuthenticationType` — `WorkloadIdentityFederation`,
  `ManagedServiceIdentity` or `ClientSecret`

It also sets Azure SDK environment variables:

- `AZURE_TENANT_ID` and `AZURE_CLIENT_ID` for all supported authentication schemes
- `AZURE_AUTHORITY_HOST` and `AZURE_FEDERATED_TOKEN_FILE` for workload identity federation
- `AZURE_CLIENT_SECRET` for client-secret authentication only; this value is secret, so map it
  explicitly into any later task that needs it

## Using the variables

After the task runs, use the variables in later steps:

```yaml
- task: PowerShell@2
  inputs:
    targetType: 'inline'
    script: |
      Write-Host "Environment URL: $(ALM4DataverseSetConnectionVariables.EnvironmentUrl)"
      Write-Host "Application ID: $(ALM4DataverseSetConnectionVariables.ApplicationId)"
      Write-Host "Tenant ID: $(ALM4DataverseSetConnectionVariables.TenantId)"
```

## Azure SDK authentication

Because the task sets the Azure SDK environment variables, tools that read them can sign in
automatically:

```yaml
- task: ALM4DataverseSetConnectionVariables@1
  inputs:
    authenticationType: 'PowerPlatformSPN'
    PowerPlatformSPN: 'MyPowerPlatformConnection'

- task: AzureCLI@2
  inputs:
    scriptType: 'pscore'
    scriptLocation: 'inlineScript'
    inlineScript: 'az account show'
```

For a client-secret service connection, map the secret into each task that needs it:

```yaml
- task: PowerShell@2
  inputs:
    targetType: 'inline'
    script: |
      Write-Host "Environment: $(ALM4DataverseSetConnectionVariables.EnvironmentUrl)"
  env:
    AZURE_CLIENT_SECRET: $(AZURE_CLIENT_SECRET)
```

Workload identity federation and managed service identity do not use a client secret. For workload
identity federation, tools using `DefaultAzureCredential` or `WorkloadIdentityCredential` read
`AZURE_FEDERATED_TOKEN_FILE` and `AZURE_AUTHORITY_HOST` to authenticate.

## Why use workload identity federation?

- No client secrets to create or rotate.
- Passwordless authentication using Microsoft Entra federated credentials.
- Recommended for Azure-hosted and Microsoft-hosted pipelines that support workload identity
  federation.

## License

[MIT](LICENSE)
