const COMPLETE_FENCE = /```(?:jsx|tsx|js|javascript|react)?\s*\n([\s\S]*?)```/g;
const PARTIAL_FENCE = /```(?:jsx|tsx|js|javascript|react)?\s*\n([\s\S]*)$/;

/**
 * Extracts the most relevant React code block from a Claude response.
 *
 * During streaming, returns partial code from an incomplete fence so the
 * preview updates progressively. Once the fence closes, returns the final
 * trimmed content of the last complete block.
 */
export function extractCode(text: string): string {
  COMPLETE_FENCE.lastIndex = 0;

  let lastComplete: string | null = null;
  let match: RegExpExecArray | null;
  let lastCompleteEnd = 0;

  while ((match = COMPLETE_FENCE.exec(text)) !== null) {
    lastComplete = match[1].trim();
    lastCompleteEnd = match.index + match[0].length;
  }

  // If there's a partial fence that starts AFTER the last complete fence,
  // return its content (streaming in progress on a new block).
  const tail = lastCompleteEnd > 0 ? text.slice(lastCompleteEnd) : text;
  const partial = tail.match(PARTIAL_FENCE);
  if (partial) return partial[1].trimStart();

  if (lastComplete !== null) return lastComplete;

  return '';
}
