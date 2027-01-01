import type { ApiResponse, InfomaniakClient } from "./infomaniak.js";

export interface ConnectionCheck {
  ok: boolean;
  /** One line shown in the admin portal. */
  detail: string;
}

/** One harmless read per product scope, to tell which products a token can reach. */
const PRODUCT_PROBES: { scope: string; path: string; perAccount?: boolean }[] = [
  { scope: "domain:read", path: "/2/domains/domains" },
  { scope: "mail", path: "/2/mail_hostings" },
  { scope: "drive", path: "/2/drive", perAccount: true },
  { scope: "public_cloud", path: "/1/public_clouds", perAccount: true },
  { scope: "web", path: "/1/web_hostings/sites", perAccount: true },
  { scope: "ai-tools", path: "/1/ai" },
];

/** Scopes Infomaniak says the token lacks for a request; empty for any other answer. */
export function missingScopes(res: ApiResponse): string[] {
  const error = (res.data as { error?: { code?: string; context?: { scopes?: unknown } } } | null)?.error;
  if (res.status !== 403 || error?.code !== "all_scopes" || !Array.isArray(error.context?.scopes)) return [];
  return error.context.scopes.map(String);
}

/**
 * Tests a token against the API. Without the "accounts" scope the check fails, since organisations cannot be listed;
 * the other missing scopes are only reported, as a token may be restricted on purpose.
 */
export async function checkConnection(client: InfomaniakClient, token: string): Promise<ConnectionCheck> {
  const get = (path: string, query?: Record<string, unknown>) => client.request({ token, method: "GET", path, query });

  let profile: ApiResponse;
  let accounts: ApiResponse;
  try {
    profile = await get("/2/profile");
    if (profile.status === 401) return { ok: false, detail: "Token invalid or expired" };
    if (!profile.ok && profile.status !== 403) {
      const code = (profile.data as { error?: { code?: string } } | null)?.error?.code;
      return { ok: false, detail: `HTTP ${profile.status}${code ? ` ${code}` : ""}` };
    }
    accounts = await get("/1/accounts");
  } catch (err) {
    return { ok: false, detail: `Unreachable: ${(err as Error).message}` };
  }

  const data = (profile.data as { data?: Record<string, unknown> } | null)?.data;
  const who = profile.ok ? (data?.display_name ?? data?.email ?? data?.login) : undefined;
  const parts = [who ? `Authenticated as ${who}` : "Token accepted"];

  const missing = [...missingScopes(accounts), ...missingScopes(profile)];
  if (missing.length) parts.push(`missing scopes: ${missing.join(", ")}`);

  const list = (accounts.data as { data?: unknown } | null)?.data;
  const organisations = accounts.ok && Array.isArray(list) ? (list as { id: number }[]) : [];
  if (accounts.ok) parts.push(`${organisations.length} organisation${organisations.length > 1 ? "s" : ""}`);
  else if (!missingScopes(accounts).length) parts.push(`organisations not visible (HTTP ${accounts.status})`);

  // Only what Infomaniak explicitly refuses is reported: a probe failing for another reason says nothing on scopes.
  const refused = await Promise.all(
    PRODUCT_PROBES.map(async ({ scope, path, perAccount }) => {
      const query = { per_page: 1, ...(perAccount && organisations[0] ? { account_id: organisations[0].id } : {}) };
      const res = await get(path, query).catch(() => undefined);
      return res && missingScopes(res).includes(scope) ? scope : undefined;
    }),
  );
  const products = refused.filter((s) => s !== undefined);
  if (products.length) parts.push(`no access to: ${products.join(", ")}`);

  return { ok: accounts.ok, detail: parts.join(" · ") };
}
