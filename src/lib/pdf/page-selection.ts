export function parsePageList(value: string, pageCount: number): number[] {
  const tokens = value.split(",").map((token) => token.trim()).filter(Boolean);
  if (tokens.length === 0) throw new Error("Enter at least one page number.");

  const pages: number[] = [];
  for (const token of tokens) {
    const range = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(token);
    if (!range) throw new Error(`“${token}” is not a page number or range.`);

    const start = Number(range[1]);
    const end = Number(range[2] ?? range[1]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Pages must be between 1 and ${pageCount}; ranges must go forwards.`);
    }
    for (let page = start; page <= end; page += 1) pages.push(page - 1);
  }
  return pages;
}
