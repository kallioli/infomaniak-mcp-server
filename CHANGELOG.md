# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- Support tickets: replying to a ticket and closing it were executed with an API token and are no longer flagged
  `verified: false`. Opening a ticket is still unverified.
- Support tickets: the `with` query parameter is now required on `GET /api/web-components/1/chatbot/init` and
  `GET /api/web-components/1/support/contact`, which answer 200 without any data when it is missing.
- The README names the scopes a connection token needs (`accounts`, `user_info`) and the application to create it on.

## [0.1.4] - 2026-12-31

### Added
- Support tickets: reading the tickets with their messages, replying, closing and opening a ticket, through the
  manager's helpdesk API on `welcome.infomaniak.com` (`/api/web-components/1/…`). Reading works with an API token; the write
  operations accept the token but were never sent for real, and ask for a confirmation.
- `infomaniak_request` sends `multipart/form-data` bodies: scalar fields, and files given as
  `{name, content (base64), type}`.

### Changed
- New logo: the Infomaniak K avatar with two white AI sparkles inside the blue square.
- Tool output no longer uses em dashes: operations are listed as `METHOD path: summary` and organisations as
  `name, account id`. The admin portal shows a hyphen in empty cells.

## [0.1.3] - 2026-11-15

### Security
- API paths are now checked in the exact form they are sent. Backslashes, dot segments (also percent-encoded), `?`
  and `#` in `path` are refused: they let a path accepted as an allowed operation reach another endpoint, bypassing
  the categories allowed per token or OAuth rule, the categories disabled by default (Orders, Invoicing & Payments)
  and the confirmation of risky operations.
- OAuth: before sending the user to Infomaniak, the server asks them to allow the client that registered itself and
  shows where the access will be sent. The approval is remembered per browser. The authorization can only be approved
  and completed in the browser that started it, so a link to a sign-in started by someone else is refused.
- OAuth refresh tokens expire after 90 days without use.

### Fixed
- Without `PUBLIC_URL`, the icon URLs follow `X-Forwarded-Host` behind a trusted reverse proxy.
- A missing logo file no longer stops the server; its route answers 404.

### Changed
- The admin portal shows the logo from `assets/favicon.svg` instead of its own copy.

## [0.1.2] - 2026-11-08

### Added
- The MCP port serves the server logo without authentication (`/favicon.svg`, `/favicon.png`, `/favicon.ico`) and a
  minimal home page linking to it, and the `initialize` response declares it in `serverInfo.icons`, so clients such
  as claude.ai show it next to the connector.

## [0.1.1] - 2026-11-08

### Changed
- Errors returned by Infomaniak during OAuth (authorization callback, code and refresh token exchange, userinfo) are
  logged, and the error description from Infomaniak is passed on to the client.

## [0.1.0] - 2026-11-08

First release.

### MCP server
- Remote MCP server over Streamable HTTP (stateless, horizontally scalable), plus a stdio mode for local use.
- The whole Infomaniak API through a catalog compiled from the official OpenAPI spec: 1,787 operations, including
  192 undocumented ones (web hosting, `/domain` DNS API, orders and cart, invoicing, account users) and 10 corrected
  official operations.
- Tools: `infomaniak_list_accounts`, `infomaniak_list_categories`, `infomaniak_search_operations`,
  `infomaniak_describe_operation`, `infomaniak_get` (read-only) and `infomaniak_request` (writes). Calls are validated
  against the catalog; kChat calls are routed to `<team>.kchat.infomaniak.com`.
- Several Infomaniak connections and organisations per client, chosen per call with `connection` and `account`
  (name or id), both listed in the tool schemas.
- Deletions, restores, orders and transfers need the user's explicit confirmation (MCP elicitation when the client
  supports it, `confirm: true` otherwise).

### Authentication
- Managed MCP tokens (hashed, shown once) with read-only mode, allowed API categories, IP/CIDR allow-list and expiry.
- "Sign in with Infomaniak" OAuth for claude.ai and other OAuth clients, with admin rules granting shared connections
  by user id, verified e-mail or domain.
- Infomaniak API token passthrough and static API keys.

### Admin portal
- Web UI on a separate port (9090), in English and French.
- First-launch onboarding unlocked by a one-time setup code.
- Dashboard, Infomaniak connections (live test, default organisation), MCP tokens, OAuth access rules, tool exposure
  (Orders and Invoicing & Payments disabled by default) and settings stored in the database and applied without
  restart.

### Distribution
- Container image for linux/amd64 and linux/arm64 on `ghcr.io/kallioli/infomaniak-mcp-server`.

[0.1.4]: https://github.com/kallioli/infomaniak-mcp-server/releases/tag/v0.1.4
[0.1.3]: https://github.com/kallioli/infomaniak-mcp-server/releases/tag/v0.1.3
[0.1.2]: https://github.com/kallioli/infomaniak-mcp-server/releases/tag/v0.1.2
[0.1.1]: https://github.com/kallioli/infomaniak-mcp-server/releases/tag/v0.1.1
[0.1.0]: https://github.com/kallioli/infomaniak-mcp-server/releases/tag/v0.1.0
