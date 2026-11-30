# AEAT certificate upload errors — reviewed extract

Source: [Domain Services — Spain AEAT certificate error handling](https://internaldeveloper.sage.com/domain-services/docs/v1.0.0/solutions/connections/certificates/spain-aeat-certificate/error-handling), original link supplied by Jiaxin He on 25 November 2026. The documentation URL uses `v1.0.0`; page revision and publication date were not supplied. This extract is based on the user-supplied **Example client errors for AEAT Certificate Upload**, received the same day. This curated extract preserves error fields, codes and source conflicts. It omits example correlation IDs and raw HTML. The original attachment remains in the conversation.

## Error structure and scope

The examples return an `errors[]` array. Each item can contain `id`, `title`, `detail`, `code`, `status` and `source.pointer`. `status` is a string. `detail` and `source.pointer` may be absent; some examples also omit `code` or `status`. An error ID supports investigation and correlation.

The source covers certificate-upload and related Connections Service errors. It does not establish a complete catalogue for every Tax Connections operation or Spain B2B implementation coverage. Certificate provisioning scope remains in the [AEAT upload guide extract](aeat-certificate-upload-guide-extract.md#source-conflicts-and-limits).

## Product request errors

| Source scenario | Stated HTTP status | Example code / detail | Limit |
|---|---|---|---|
| Domain Services authentication fails | `401` | No body supplied. | Authentication to Connections Service through Sage ID. |
| Connection ID is invalid or not found | `404` | `NotFound`; body `status: "404"`. | Preserve the requested connection context. |
| Requested provider does not exist | `404` in prose | `ValidationError`; body `status: "400"`; pointer `/data/attributes/providerId`. | Conflicting status evidence; API owner must confirm. |
| Wrong request resource type | `400` | Detail `Value type should be: Connection`; body `status: "400"`. | Example omits `code`. |
| Mandatory header is missing | `400` | `ValidationError`; pointer `traceparent` or `idempotency-key`. | Header names and exact wire casing need the selected contract. |
| Too many incoming requests | `429` | Source instructs exponential backoff. | No numerical delay, retry budget or idempotency guarantee is supplied. |

## Wrapped Connections Service errors

The source explicitly labels the outer HTTP response as **`200`** for the cases below. The body can still carry a failure. A consumer must inspect `errors[]`; HTTP success alone cannot establish successful provisioning.

| Downstream condition | Example `errors[].status` | Example `errors[].code` |
|---|---|---|
| Connections Service returns `403` | `"403"` | Placeholder: code returned by Connections Service. |
| Connections Service returns `429` | `"429"` | `TOO-MANY-REQUESTS` |
| Connections Service returns `500` | `"500"` | `SERVICE-UNAVAILABLE` |
| Connections Service returns `503` | `"503"` | `InternalServerError` |
| Connections Service returns `504` | `"504"` | `CONNECTION-TIMEOUT` |
| Connection lookup fails or its DynamoDB access raises an exception | `"400"` | `ERROR` |
| Connections Service does not respond | Omitted | `CONNECTION-TIMEOUT` |

The `403` example's accompanying field table instead gives `status: "500"` and `SERVICE-UNAVAILABLE`. Keep this discrepancy separate from the provider-not-found conflict above. Confirm the actual outer/body status mapping and operation coverage with the API owner. An error name or timeout alone does not establish that a provisioning change had no effect or that repeating it is safe.
