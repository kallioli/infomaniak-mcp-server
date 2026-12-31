/** Infomaniak MCP Server mark: the Infomaniak "K" avatar with two white AI sparkles inside the blue square (assets/favicon.svg). */
export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return <img className={className} src="/favicon.svg" width={size} height={size} alt="Infomaniak MCP Server" />;
}
