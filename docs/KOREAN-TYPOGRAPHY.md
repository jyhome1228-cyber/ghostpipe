# Korean editorial wrapping standard

- Preserve meaning units: modifiers with nouns, predicates with their natural phrase, and numbers with units.
- Prefer breaks after meaningful commas or connective endings when appropriate, not every comma.
- Separate distinct thoughts into paragraphs; avoid orphaned endings and excessive short lines.
- Use `.meaning-line` spans with a literal separating space for editorial desktop breaks. At widths <=700px spans become inline, allowing natural wrapping. Never use nowrap for long phrases.
- Use keep-all, overflow-wrap: break-word, and progressive text-wrap: pretty for prose; balance for selected headings.
- Review actual card widths, tablet and mobile views. Manual breaks are preferences, not guarantees at every viewport. Do not change factual claims merely to fit a line.
- Example: 기름때와 음식물 찌꺼기가 축적된 주방 배관의 / 반복적인 막힘 및 세척 필요 여부를 상담합니다.
- Applied initially to the sink detail page and shared CSS; other pages require editorial review as they are updated.
