/** Infomaniak MCP Server mark: the Infomaniak "K" avatar at the centre, with curved branches reaching out to AI assistants, on a dark rounded square (assets/favicon.svg). */
export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return <img className={className} src="/favicon.svg" width={size} height={size} alt="Infomaniak MCP Server" />;
}
