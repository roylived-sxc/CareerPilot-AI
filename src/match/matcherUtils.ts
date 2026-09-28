export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Robust case-insensitive phrase matching that avoids naive substring false positives.
 * E.g., 'Java' will not match 'JavaScript', 'React' will not match 'Reactive',
 * and 'AI' will not match inside 'Email'.
 */
export function matchPhrase(text: string, phrase: string): boolean {
  if (!text || !phrase) return false;
  const cleanPhrase = phrase.trim();
  if (!cleanPhrase) return false;

  const escaped = escapeRegex(cleanPhrase);

  // If the phrase starts/ends with special characters (e.g. C++, C#, .NET),
  // handle custom boundaries so symbols aren't stripped or mishandled by standard \b.
  let patternStr: string;

  const startsWithWord = /^[a-zA-Z0-9_]/.test(cleanPhrase);
  const endsWithWord = /[a-zA-Z0-9_]$/.test(cleanPhrase);

  const prefix = startsWithWord ? "(?<![a-zA-Z0-9_])" : "(?:^|\\s)";
  let suffix: string;

  if (cleanPhrase.endsWith("+")) {
    suffix = "(?![+])";
  } else if (cleanPhrase.endsWith("#")) {
    suffix = "(?![#])";
  } else if (endsWithWord) {
    suffix = "(?![a-zA-Z0-9_])";
  } else {
    suffix = "(?:$|\\s)";
  }

  patternStr = `${prefix}${escaped}${suffix}`;

  try {
    const reg = new RegExp(patternStr, "i");
    return reg.test(text);
  } catch {
    // Fallback safe boundary
    return text.toLowerCase().includes(cleanPhrase.toLowerCase());
  }
}
