# ALM4Dataverse Azure DevOps Extensions

Read the selected Power Platform service connection and publish its environment URL, application
(client) ID and tenant ID as pipeline variables for later tasks. The task also sets Azure SDK
environment variables so tools such as Azure CLI, Az PowerShell and .NET applications can authenticate
automatically.

Read the versioned documentation at [alm4dataverse.github.io/azdo-extensions](https://alm4dataverse.github.io/azdo-extensions/).

## Supported authentication

The task supports three authentication schemes on the Power Platform service connection:

- **Workload identity federation (recommended):** passwordless authentication using Microsoft Entra
  workload identity federation.
- **Managed service identity:** passwordless authentication using an Azure-hosted managed identity,
  either system-assigned or user-assigned.
- **Service principal with client secret:** traditional application ID, tenant ID and client secret
  authentication.

## Task configuration

Add `ALM4DataverseSetConnectionVariables@1` to your pipeline with the service connection name:

```yaml
- task: ALM4DataverseSetConnectionVariables@1
  inputs:
    authenticationType: 'PowerPlatformSPN'
    PowerPlatformSPN: 'MyPowerPlatformConnection'
```

The environment URL comes from the selected service connection. The `authenticationType` task input
identifies the service-connection input name; it is always `PowerPlatformSPN`. The authentication
scheme (`WorkloadIdentityFederation`, `ManagedServiceIdentity` or client secret) is configured on the
service connection itself.

The task sets the Azure SDK environment variables automatically, so no extra task input is needed.

## Output variables

The task sets these variables for later pipeline steps:

| Variable | Value |
| --- | --- |
| `ALM4DataverseSetConnectionVariables.EnvironmentUrl` | Power Platform environment URL |
| `ALM4DataverseSetConnectionVariables.ApplicationId` | Application or managed identity client ID |
| `ALM4DataverseSetConnectionVariables.TenantId` | Microsoft Entra tenant ID |
| `ALM4DataverseSetConnectionVariables.AuthenticationType` | Authentication scheme used: `WorkloadIdentityFederation`, `ManagedServiceIdentity` or `ClientSecret` |

It also sets Azure SDK environment variables:

| Variable | When it is set |
| --- | --- |
| `AZURE_TENANT_ID` | All supported authentication schemes |
| `AZURE_CLIENT_ID` | All supported schemes; for managed identity this is set when a user-assigned identity is configured |
| `AZURE_CLIENT_SECRET` | Client-secret authentication only. Marked as a secret, so map it explicitly into any later task that needs it |
| `AZURE_AUTHORITY_HOST` | Workload identity federation |
| `AZURE_FEDERATED_TOKEN_FILE` | Workload identity federation: path to a short-lived token file |

For workload identity federation and managed service identity, the task clears any inherited
`AZURE_CLIENT_SECRET` value.

## Using output variables

Use `$(ALM4DataverseSetConnectionVariables.<Name>)` in later pipeline steps:

```yaml
- task: PowerShell@2
  inputs:
    targetType: 'inline'
    script: |
      Write-Host "Environment URL: $(ALM4DataverseSetConnectionVariables.EnvironmentUrl)"
      Write-Host "Application ID: $(ALM4DataverseSetConnectionVariables.ApplicationId)"
      Write-Host "Tenant ID: $(ALM4DataverseSetConnectionVariables.TenantId)"
```

## Using with DefaultAzureCredential

Tools that read Azure SDK environment variables can sign in automatically because the task sets
`AZURE_TENANT_ID`, `AZURE_CLIENT_ID` and the authentication-specific variables. Examples include Azure
CLI, Az PowerShell modules and .NET applications using `DefaultAzureCredential`.

```yaml
- task: ALM4DataverseSetConnectionVariables@1
  inputs:
    authenticationType: 'PowerPlatformSPN'
    PowerPlatformSPN: 'MyPowerPlatformConnection'

# For example, Azure CLI can now use the configured Azure credentials.
- task: AzureCLI@2
  inputs:
    scriptType: 'pscore'
    scriptLocation: 'inlineScript'
    inlineScript: 'az account show'
```

For a client-secret service connection, map the secret explicitly into each task that needs it:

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
identity federation, the task writes a short-lived token to a temporary file and sets
`AZURE_FEDERATED_TOKEN_FILE` and `AZURE_AUTHORITY_HOST`, so tools using `DefaultAzureCredential` or
`WorkloadIdentityCredential` can authenticate automatically.

## Service connection setup

Create a Power Platform service connection in Azure DevOps (**Project settings > Service connections
> New service connection > Power Platform**) using the authentication scheme you want. The service
connection name is the value you pass to `PowerPlatformSPN` in the task.

### Workload identity federation (recommended)

1. Register or choose an application in Microsoft Entra ID.
2. Configure a federated credential for Azure DevOps and grant the application permission to the
   target Power Platform environment.
3. Create the Power Platform service connection with authentication scheme
   **WorkloadIdentityFederation**, using the application (client) ID and tenant ID.

The federated credential must match this Azure DevOps organization, project, pipeline and
environment/service connection. Do not copy a federated credential from another repository or
pipeline.

### Managed service identity

1. Use an Azure-hosted agent with a system-assigned or user-assigned managed identity.
2. Grant the managed identity permission to the target Power Platform environment.
3. Create the Power Platform service connection with authentication scheme
   **ManagedServiceIdentity**. Enter the tenant ID and, for a user-assigned identity, the client ID.

### Service principal with client secret

1. Register or choose an application in Microsoft Entra ID and create a client secret.
2. Grant the application permission to the target Power Platform environment.
3. Create the Power Platform service connection with authentication scheme **Service principal
   (automatic)** or the client-secret option offered by your Azure DevOps version, using the
   application (client) ID, client secret and tenant ID.

For general help with Azure DevOps service connections, see
[Manage service connections](https://learn.microsoft.com/en-us/azure/devops/pipelines/library/service-endpoints).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Service connection is not found | Check the `PowerPlatformSPN` value matches the service connection name and that the connection is authorized for this pipeline. |
| `Unsupported authentication scheme` | Recreate or edit the service connection with `WorkloadIdentityFederation`, `ManagedServiceIdentity` or client-secret authentication. |
| Azure tools cannot authenticate | Check the task runs before the tool, verify `AZURE_TENANT_ID`/`AZURE_CLIENT_ID`, and for client-secret auth map `AZURE_CLIENT_SECRET` into the later task. |
| Workload identity federation fails | Verify the federated credential issuer, subject and audience match this Azure DevOps pipeline/service connection. |
| Managed identity gets no client ID | Set the user-assigned identity client ID on the service connection, or use a system-assigned identity on an Azure-hosted agent. |

## Contributing and license

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for build and packaging
instructions and [RELEASING.md](RELEASING.md) for the release process.

This project is licensed under the [MIT License](LICENSE).
