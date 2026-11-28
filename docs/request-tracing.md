# Frontend request tracing: deployment and handoff

## Configuration and CORS (deployment prerequisite)

Vite substitutes these values at **build time**:

- `VITE_API_BASE_URL`: API base URL; defaults to `https://ecommerce.api.readils.com`. A same-origin proxy path can also be supplied.
- `VITE_TRACING_ALLOWED_ORIGINS`: comma-separated absolute origins (scheme, host and optional port); defaults to the origin resolved from `VITE_API_BASE_URL`. If set, this list replaces the default. Include the frontend origin explicitly when routing API requests through a same-origin proxy. Empty or invalid entries are ignored.
- `VITE_TRACING_ENABLED=false`: disable injection of the three headers (default is enabled). Local IDs and logging continue.
- `VITE_LOGOUT_URL`: optional full URL for the legacy application-screen logout; defaults to `${VITE_API_BASE_URL}/auth/logout`. Its origin must be explicitly allowed for tracing.

For **cross-origin** API calls, deploy gateway CORS support before enabling injection:

```
Access-Control-Allow-Headers: X-Request-Id, X-Trace-Id, X-Session-Id, Authorization, Content-Type
Access-Control-Expose-Headers: X-Request-Id, X-Trace-Id
```

The gateway must also allow the actual frontend origin and required methods, and retain any additional headers/credential policy already needed by the app. These are required additions, not a claim that the gateway is already configured. The existing Vite config has no API proxy. If one is introduced, it must pass request and response headers through, and any cross-origin browser-facing proxy must meet the same CORS requirements. No live gateway or browser CORS verification was performed.

## Using a trace

`withTrace` is explicit: pass its `trace` to each related API call. Calls without one create a trace per request. For example:

```ts
import Api from '../../resources/apis';
import { withTrace } from '../tracing/trace';

await withTrace('save-and-reload', async (trace) => {
  await Api.POST_('/v1/example/save', payload, trace);
  await Api.GET_('/v1/example/list', trace);
});
```

The action label is not logged. The final optional argument on `POST_`, `PUT_`, `DELETE`, `POST_FORM_DATA`, and `GET_` is a `Trace`; Axios callers can instead pass `{ trace }` in their request config. Service methods that currently hide the API wrapper need an optional trace parameter added when they are used for multi-call actions. On the auth client's existing 401 retry, each attempt gets a new request ID; the retry and separate refresh request use the same trace. There is no implicit async context and no new automatic retry policy.

## Sessions, logout and limitations

The session is created on first use, stored only in sessionStorage plus memory, and rotated after successful login/registration. Clicks and key presses are throttled; route changes and API calls also count as activity. Expiry is recorded without a timer and acted on at the next API request. Logout defers generating a new ID; a previous ID is retained in sessionStorage only until the next session is created, so its `session_rotated` event survives a redirect. Rotations are emitted at warning level so they remain visible under the production warn/error policy. Storage access is guarded in the tracing service. Browser sessionStorage can initially be **cloned from an opener** for a newly opened tab; use `noopener` for app-created tabs or account for that browser behavior if absolute uniqueness between such tabs is required. If storage is unavailable, a reload cannot preserve the in-memory session. Auth tokens are shared through localStorage but tracing sessions are tab-scoped; a login as another user in a different already-open tab is not currently propagated as a tracing-session rotation to this tab. Coordinate cross-tab auth changes before relying on that guarantee.

There are two existing logout flows. The application screen's legacy logout reads `sessionStorage.token`, sends its request with the captured tracing session, removes its five legacy sessionStorage keys and redirects. Its old CRA-style `process.env.REACT_APP_API_URL` was not configured in this Vite app, so the default endpoint above is an assumption that must be confirmed. It does **not** clear the auth service's localStorage tokens. Conversely, `AuthProvider.logout` calls `authService.logout`, which removes `auth_tokens` and `auth_user` in localStorage, and then clears sessionStorage; it does not call a logout endpoint. Those token-clearing behaviors remain distinct. Confirm the intended server endpoint and whether the flows should eventually be unified. `LoginPage` also separately writes `authToken` in localStorage, which these existing logout flows do not clear.

Only Axios calls are instrumented. The application source contains no direct `fetch(...)`, `XMLHttpRequest` or `sendBeacon` calls or workers. The installed Iconify library has its own `fetch` client for third-party icon APIs; it is intentionally not instrumented. Browser-managed image loads bypass Axios and cannot carry these custom headers: `Home.tsx`, `Items.tsx`, `UserManagement.tsx`, the category/feature/purpose sections, `Application.tsx`, `Customize.tsx`, `VideoTile.tsx`, and `GetCroppedImage.tsx` use `<img>` or `new Image()`. If any image URL points to the gateway, the gateway must exempt those asset requests or the app must fetch and manage blob URLs instead; the every-backend-request contract is not fully achievable for these native resource loads as currently written. Browser redirects from an allowed URL are also outside the interceptor's final-destination control; backend API endpoints should not redirect to third-party origins. Both pre-existing auth interceptors attach bearer tokens without checking the target origin; this tracing change does not alter that behavior. Avoid absolute third-party URLs through those authenticated clients until that separate security issue is addressed.

There is no existing Sentry-like SDK or error boundary. A boundary was added with only session/last-request references in its fallback; no reporting SDK was installed. HTTP 200 responses remain successful at the transport layer, even when the existing application treats their bodies as failures. Request IDs are extracted from `error.request_id`, then top-level `request_id`, then response header, then the client ID, without changing error detection. Untrusted non-UUID response IDs can be shown/copied as references, but are not included in structured logs. There is no optional ring buffer.

## Error sites deliberately not converted

References are displayed only on login and the main application screen. Existing string-only errors, discarded errors, and response wrappers elsewhere remain as before (apart from removal of unsafe console output):

- `resources/providers/AuthProvider.tsx`: registration, `fetchUserSession`, and `refreshSession` failures; `src/pages/SignUpPage.tsx` displays the registration message.
- `src/hooks/useAuth.ts`: `useLogin`, token-refresh rejection, and navigation-context fallback.
- `src/services/authService.ts`: stored-user and stored-token parsing fallbacks; `src/services/applicationLogout.ts` / `Application.tsx` preserve the legacy silent logout failure and redirect.
- `src/pages/loggedIn/orders/Orders.tsx`: place-order error message; `src/pages/loggedIn/userManagement/UserManagement.tsx`: image-upload alert.
- `src/pages/loggedIn/customize/Customize.tsx`: appearance/application selection, image/logo upload, application create/update/delete, theme add/config/remove, shop create/update/delete, branch create/update/delete and shop/branch association, appearance/banner settings and banner upload, plus theme JSON parse fallback. These use string errors, alerts, or discard errors.
- `resources/providers/ApplicationProvider.tsx`: all of its existing catch paths: `fetchSystemConfigs`, `fetchCategories`, `fetchIdTypes`, `fetchFeatures`, `fetchPurposes`, `fetchItems`, `fetchOrders`, `fetchOrder`, `placeOrder`, `fetchLanguages`, `fetchRoles`, `addRole`, `fetchActions`, `fetchPermissions`, `updateRolePermission`, `addCustomer`, `fetchCustomers`, `addUser`, `fetchUsers`, `addCategory`, `addFeature`, `addPurpose`, `addItem`, `updateItem`, `uploadItemImage`, `uploadSystemImage`, `uploadUserImage`, `fetchApplications`, `fetchApplication`, `fetchThemes`, `addApplication`, `updateApplication`, `updateApplicationTheme`, `deleteApplication`, `addTheme`, `addThemeConfig`, `removeTheme`, `fetchShops`, `fetchShop`, `addShop`, `updateShop`, `deleteShop`, `fetchBranches`, `fetchBranchById`, `addBranch`, `updateBranch`, `deleteBranch`, `addShopBranch`, `removeShopBranch`, `addApplicationShop`, `removeApplicationShop`, `fetchApplicationShops`, `updateApplicationShopBanner`, `toggleApplicationShopBanner`, `updateApplicationThemeSettings`, `deleteItem`, `deleteCategory`, `deleteFeature`, and `deletePurpose`. Some return string-only fallback DTOs or set string state; others discard the caught error.

## Sensitive logging removed

The console cleanup is isolated in commit `a05393e`. Locations below refer to the original base revision, before that cleanup:

- Credentials and signup PII: `src/pages/LoginPage.tsx:33`, `src/pages/SignUpPage.tsx:52`, `src/services/authService.ts:80,115`; auth-provider login included email (`resources/providers/AuthProvider.tsx:121`).
- Access/refresh tokens and auth responses: `src/services/authService.ts:86-89,121,153-162,269,303`, `resources/apis.ts:20`, `resources/providers/AuthProvider.tsx:124,176`, `src/hooks/useAuth.ts:112`.
- Request bodies, headers, responses and errors potentially containing tokens/PII: `resources/apis.ts:32-103`, `resources/providers/ApplicationProvider.tsx` catch logs throughout, `src/services/applicationService.ts:39,152-187,224-392`, `src/pages/loggedIn/application/Application.tsx:35-150`.
- Potential personal or business data in forms, users, files and responses: `src/pages/loggedIn/customize/Customize.tsx:239,347,552-588,731,805,1097`, `src/pages/loggedIn/Items.tsx:74`, `src/pages/loggedIn/categories/CategoriesSection.tsx:26`, `src/pages/loggedIn/userManagement/UserManagement.tsx:157`, `src/pages/components/ImageUploadWithCrop.tsx:20,24`, and `resources/providers/ApplicationProvider.tsx:110,477,830`.

Do not assume previously emitted browser-console data has been erased from developer tools, log collection, screenshots, or recordings.
