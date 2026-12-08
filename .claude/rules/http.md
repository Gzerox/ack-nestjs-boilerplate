---
paths:
    - 'src/modules/**/controllers/**'
    - 'src/router/**'
    - 'src/app/**'
    - '**/decorators/**'
---

# HTTP layer

## Controllers

- The class carries `@ApiTags('modules.<scope>[.<parent>].<moduleCamel>')` and `@Controller({ version: '1', path })`; only the health and hello controllers are `VERSION_NEUTRAL`.
- One `async` endpoint, one use case of its own feature, the whole request DTO passed in (`null-safety.md`), plus each context the use case reads, in this order: `@RequestContext()` (`IRequestContext`: request log, language; `src/common/request/`), `@ApiKeyContext()`, one of `@AuthJwtAccessContext()`, `@AuthJwtRefreshContext()`, or `@AuthSocialContext()`, `@UserContext()`, `@WorkspaceContext()`, `@ProjectContext()`, each typed `I<Module>[<Concern>]Context` from its module and read only on a route whose guard writes it (`guards.md`). Its body is `return this.<module>[<Concern>]<Action>UseCase.execute(...);` and nothing else: the use case builds every envelope (`use-case.md`).
- One controller per scope (`admin public user system shared`), registered by `router.http.<scope>.module.ts` (`src/router/http/`); what that module imports: `module-files.md`, Module files.
- A path or query value binds a named schema, except an id only a guard reads (`guards.md`, Guards): a shared validation (`@Param('userId', { schema: DatabaseMongoIdSchema })`) or its module's request DTO; a value bounded beyond the shared validation is its module's request DTO (`WorkspaceSlugRequestSchema`). A controller builds or chains no schema. Params are camelCase and explicit, never a bare `:id`; the template and the `@Param` key agree or the value is `undefined`. A new `x-*` header: `config.md`, Files.

## Route path shape

Everything in the controller's `path:` is its own resource: `/<action>[/:<id>[/<target>]]`. A noun a route decorator introduces opens a sub-resource: `/<sub-resource>[/:<scope-id>][/:<id>][/<target>]/<action>`, action last. The action is one verb; `<verb>-all` only with no row id; a target is its own segment, never folded into the verb (`/update/:id/status`); one verb per path; method and verb agree, except a removal that reads a body (below). A resource noun is singular; a target after an id may be plural. A path closes on a noun only for how the action is performed (`/login/credential`). The health and hello controllers, `VERSION_NEUTRAL` probes, name what they check and carry no action. An analytic route is a read-only `@Get('/<area>/<metric>[/list]')`, or `@Get('/<area>/<metric>/<noun>/:<id>')` for one subject's read (`/fraud/risk-score/user/:userId`) (`analytic.admin.controller.ts`).

A route that reads a body is never `DELETE`: a removal that carries a re-authentication proof is `POST` with `@HttpCode(HttpStatus.OK)`.

## Responses and OpenAPI

A `@Response` or `@ResponsePagination` argument is an i18n path, and `@ResponsePagination` takes one item's schema; `@ResponseFile` takes its options and no message. `IResponseOptions` carries `schema` only; status comes from `@HttpCode` or the default, overridable through `metadata` on the return.

OpenAPI rides on the runtime decorators: no `*.doc.ts` factory, no bare `@ApiOperation`. OpenAPI error responses come only from defaults:

- The public doc decorators are `Doc`, `DocErrors`, `DocSecurity`, and `DocSuccess` (`src/common/doc/decorators/doc.decorator.ts`); a controller uses `Doc` only. `DocErrors` and `DocSecurity` record on the method; `Doc`, the first decorator of every route and so the last to run, writes one response per error status, the `ResponseError` schema (`ResponseErrorSchema`) with one linked example per message path recorded for that status, and one security requirement holding every recorded scheme.
- `ProjectProtected` alone adds `ApiParam`, for `projectId`, the one param a guard reads and no handler binds. `WorkspaceProtected` adds one `ApiHeader` for `x-workspace-id`, and `FeatureFlagProtected`, only on a route with no recorded `EnumAuthDocSecurityName.jwtAccess`, which it reads from the method's metadata for the document alone, one for `x-anonymous-id`.
- Every documented error set is an `IDocResponseEntry[]` data constant (`httpStatus`, `module`, `statusCode`, `statusCodeKey`, `messagePath`, an optional `errors`, the sample field or row errors of a validation entry; `module` and `statusCodeKey`, the status-code enum's member name, are those of the exception that throws the message path) named `<Decorator>DocErrors`, `DocGlobalErrors` for `Doc`, in its owner's `constants/<owner>.constant.ts`: the kit's in `src/common/{doc,response,file,request}/constants/`, each `*Protected` decorator's in its module's `<module>.constant.ts`. A decorator whose error set depends on its arguments takes one constant per branch (`<Decorator>DocErrors` with no roles, `<Module>RoleProtectedDocErrors` with roles); one with no error set takes none. An entry is never a method decorator. One message path has one `statusCode`: each documented error is one entry of `components.examples`, keyed by its message path.
- `@Doc({ summary })` emits `DocGlobalErrors`; the summary is a lowercase phrase, an acronym or an identifier written as lower-case words (`get list of roles`, `delete a term or policy by id`, `no mfa`). A list route's `@Doc` also carries a `description` naming its sort presets (`pagination.md`). A controller method carries one `@Doc` and no status, `statusCode`, or `messagePath` stacked as its own decorator.
- Each kit decorator (`@Response*`, `@FileUpload*`, `@FileImportSingle`) and each `*Protected` decorator calls `DocErrors(...<Its>DocErrors)` for its own guard or interceptor; `@Response` and `@ResponsePagination` document their success response through `DocSuccess`, which writes it at once, and `@ResponseFile` writes its own binary response. A `*Protected` decorator that reads a credential from a header (API key, JWT) also calls `DocSecurity`, never `ApiSecurity` or `ApiBearerAuth`, with its security scheme, named by a module enum member or constant (`EnumAuthDocSecurityName.jwtAccess`) shared with `src/swagger.ts`; one whose credential travels in the body (a social sign-in) records none.
- `IDocOptions.errors` takes the same entries for a custom error a flow adds. No controller passes it.

Request shape comes from the zod schema; `src/swagger.ts` rewrites `generated/swagger.json` at every boot outside production.
