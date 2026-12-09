---
title: API Documentation
description: How the OpenAPI document is built from the route decorators and the zod schemas, who documents each part of a route, and where the document is served.
---

# API Documentation

This page explains how the Swagger and OpenAPI document is assembled, for a developer who documents a route or consumes the document.

## Table of Contents

- [Related Documents](#related-documents)
- [Overview](#overview)
- [Decorators co-located with routes](#decorators-co-located-with-routes)
- [Who documents what](#who-documents-what)
- [Error kits](#error-kits)
- [Zod to OpenAPI](#zod-to-openapi)
- [Serving the document](#serving-the-document)

## Related Documents

- [API Documentation Guide][ref-doc-guide-api-documentation]: add `@Doc` to a route and get `swagger.json`
- [Request Validation][ref-doc-request-validation]: the request schemas the document reads
- [Response][ref-doc-response]: the response decorators that publish the success envelope
- [Pagination][ref-doc-pagination]: the list query schemas and the pagination error kit
- [Status Codes][ref-doc-reference-status-codes]: the code behind each documented error
- [Decorators and Guards Reference][ref-doc-authorization]: the `*Protected` decorators and their guards
- [File Upload Reference][ref-doc-reference-file-upload-decorators]: the multipart decorators

## Overview

The diagram shows how route decorators and zod schemas become the OpenAPI document and where the document is served.

```mermaid
flowchart TB
    ROUTE["Route decorators<br/>Doc, Response, Protected, FileUpload"] --> META["Swagger metadata"]
    ROUTE --> RECORD["Recorded errors and schemes<br/>DocErrors, DocSecurity"]
    SCHEMA["zod schemas<br/>@Body, @Query, @Param"] --> ZO["zod-openapi"]
    RECORD --> SVC["DocService<br/>error examples, ResponseError schema"]
    SVC --> DOC["SwaggerModule<br/>src/swagger.ts"]
    META --> DOC
    ZO --> DOC
    DOC --> UI["Swagger UI<br/>/docs"]
    DOC --> JSON["JSON<br/>/docs/json"]
    DOC --> FILE["generated/swagger.json"]
```

- The document is built from metadata that the runtime decorators of a route already carry and from the zod schemas that validate and serialize the route.
- A route that works documents itself: a decorator that mounts a guard, an interceptor, or a pipe also publishes the errors that component can raise.
- The document is the endpoint list of the API. No page of these docs repeats it.
- The document is built only when `app.env` is not `production`. In production the `/docs` UI, the JSON route, and `generated/swagger.json` do not exist.

## Decorators co-located with routes

OpenAPI rides on the decorators a route already needs, so a route has no separate documentation file.

- `@Doc` is the one decorator a controller method adds for documentation. Its options are `summary`, `description`, `operation` (the operation id), `deprecated`, and `errors`. It also sets the three optional inbound headers (`x-custom-lang`, `x-request-id`, and `x-correlation-id`) and the global kit errors.
- `DocErrors` takes `IDocResponseEntry` entries and records them on the method. Kit decorators call it with their own constants, and a controller calls it for none.
- `DocSecurity` records the name of a security scheme on the method.
- `@Doc` is the first decorator on every route, so it runs last and sees every recorded entry and scheme. It writes one response per error status and one security requirement.
- `@Response` and `@ResponsePagination` write the success response through `DocSuccess` and record the errors of their own interceptor. `@ResponseFile` writes its own binary response of the file's media type.
- Each `*Protected` decorator records the errors of the guard it mounts, and a decorator that reads a credential also records its security scheme.
- `WorkspaceProtected` documents the required `x-workspace-id` header. `FeatureFlagProtected` documents the optional `x-anonymous-id` header only on a route with no access token.
- `FileUploadSingle`, `FileUploadMultiple`, and `FileUploadMultipleFields` publish the multipart body and the upload errors.

An entry holds the `httpStatus`, the `module`, the application `statusCode` and its `statusCodeKey`, the message path, and optional validation `errors` for the example body (`src/common/doc/interfaces/doc.interface.ts`). Every set of entries is a data constant named `<Decorator>DocErrors`, in the `constants/` folder of its owner.

This is the entry shape (`src/common/doc/interfaces/doc.interface.ts`):

```typescript
export interface IDocResponseEntry {
    httpStatus: HttpStatus;
    module: string;
    statusCode: number;
    statusCodeKey: string;
    messagePath: string;
    errors?: MessageValidationErrorDto[] | MessageValidationImportErrorDto[];
}
```

## Who documents what

Each part of a route has one source.

- The body, the path params, and the query come from the zod schema bound on `@Body`, `@Param`, and `@Query`.
- A path param that only a guard reads comes from the `*Protected` decorator that mounts the guard.
- The operation summary and description come from `@Doc`.
- The success envelope and `data` come from `@Response`, `@ResponsePagination`, or `@ResponseFile`.
- The list query (page, cursor, `perPage`, `search`, `orderBy`, and filters) comes from the list schema on `@Query`, built from the pagination base schemas.
- A multipart body comes from a `FileUpload*` decorator.
- The authentication and guard errors come from the `*Protected` decorators.
- The errors every request can raise come from `@Doc`, and the errors of one flow come from `DocErrors` through the `errors` option of `@Doc`.

- A hand-written schema object beside a zod schema is a mirror that drifts, so the schema is the only source of a field.
- The security schemes are `accessToken`, `refreshToken`, and `xApiKey`. Each name is a module constant shared by the decorator and `src/swagger.ts`, and the API key scheme reads the `x-api-key` header.
- A route that records several schemes gets one security requirement holding all of them, so a request presents the API key and the token together.
- `@ResponsePagination` publishes no query parameters. The list schema on `@Query` does.

## Error kits

One error has one source, decided by where its exception lives and what raises it.

- An error raised for any request from `src/common/` or `src/app/` belongs to `@Doc`, as `DocGlobalErrors`.
- An error raised behind one runtime component of the kit belongs to that component: pagination errors to `@ResponsePagination`, upload errors to `FileUpload*`, export errors to `@ResponseFile`, and serialization errors to `@Response`.
- An error raised by a guard or an auth strategy of a module belongs to the matching `*Protected` or auth decorator.
- An error raised by one flow and required in the document belongs to `DocErrors`, through `@Doc({ errors })`.

- `DocGlobalErrors` holds the failures any route can answer: the unknown error, the request timeout, the validation error, the rate limit, the helper encryption errors, the missing schema and context errors, and the 503 answers of the kits (Redis, database, AWS) (`src/common/doc/constants/doc.constant.ts`).
- A decorator that mounts a different guard per argument takes one constant per branch.
- A `@Global()` module changes nothing here: its errors reach the document through a guard that gates them or through `DocErrors`.
- Every error response references the one `ResponseError` schema (`$ref`) and links one example per message path, so the document shows each code of that status. Entries repeated across decorators are merged by `httpStatus`, `statusCode`, and message path. The response description is the HTTP reason phrase.
- `DocService.getErrorComponents()` (`src/common/doc/services/doc.service.ts`) reads the entries recorded on every route and returns the examples, keyed by message path with a complete error body each, and the `ResponseError` schemas. `src/swagger.ts` adds both to `document.components`.
- A `*Protected` decorator publishes the errors of the guard it mounts, the guard-missing exception included: the exception that guard throws when a guard below it stored nothing, such as `WorkspaceGuardMissingException`. A decorator does not inspect the other guards on the route.

## Zod to OpenAPI

A DTO is a zod schema plus the type inferred from it, and [zod-openapi][ref-zod-openapi] produces the OpenAPI schema from the schema itself. There is no annotation layer.

- `src/swagger.ts` passes `standardSchemaConverter` to `SwaggerModule.createDocument`, which converts every schema bound on `@Body`, `@Query`, and `@Param`:

    ```typescript
    const document = SwaggerModule.createDocument(app, documentBuild, {
        deepScanRoutes: true,
        standardSchemaConverter: (schema, { schemaType }) =>
            createSchema(schema as z.core.$ZodType, { io: schemaType }),
    });
    ```

- The success response takes another path. `@Response` and `@ResponsePagination` pass the success envelope, extended with the route's data schema, to `DocSuccess`, which writes it as the response of the route's HTTP status with the message path as the example. `@ResponseFile` writes a binary response of the file's media type.
- A body, response, or nested DTO schema carries `.meta({ id })`, named after its constant without `Schema`. It appears once under `components.schemas` and every route references it. A query or path param schema and an alias of another schema carry no id.
- `.meta({ description, example })` on a field sets its description and example. A derived schema keeps the `.meta()` of every field it keeps, so only a new field carries its own.
- The constraints become OpenAPI keywords: `.min()` and `.max()` give length or range limits, `.regex()` gives `pattern`, `z.enum()` gives `enum`, `.optional()` keeps the field out of `required`, and `.nullable()` sets the nullable type.

## Serving the document

`src/swagger.ts` builds the document once at boot, after `configure(app)` and before the app listens, and serves it three ways.

- The document title is `doc.name`, its OpenAPI version is `doc.version` (`3.1.0`), and its info version is `app.version`.
- The Swagger UI answers at the `doc.prefix` path, `/docs`.
- The JSON answers at the path `doc.jsonUrlPattern` gives with the prefix filled in, `/docs/json`.
- `generated/swagger.json` is written at each boot. A write failure logs a warning and the boot continues.
- The three exist only when `app.env` is not `production`, so a production deployment publishes no route list. The UI and the JSON carry only the two security headers `src/swagger.ts` sets and no rate limit ([Security][ref-doc-security-headers]).

<!-- REFERENCES -->

[ref-zod-openapi]: https://github.com/samchungy/zod-openapi
[ref-doc-guide-api-documentation]: ../guides/api-documentation.md
[ref-doc-security-headers]: security.md#headers
[ref-doc-request-validation]: request-validation.md
[ref-doc-response]: response.md
[ref-doc-pagination]: pagination.md
[ref-doc-reference-status-codes]: ../reference/status-codes.md
[ref-doc-authorization]: ../reference/decorators-and-guards.md
[ref-doc-reference-file-upload-decorators]: ../reference/file-upload.md#decorators
