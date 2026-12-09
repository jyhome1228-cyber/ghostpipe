# Content import specification

`content.json` stores two arrays: `cases` and `tips`. Both are intentionally empty pending verified source data.

Each entry should include a unique `id`, `title`, `summary`, `date` (YYYY-MM-DD where known), `service` (drain, sink, toilet, bathroom, cleaning, jetting), `area` (verified coverage label), and `url` (verified article path or HTTPS link). Unknown fields should be omitted, not invented. Original photographs and source URL should be archived with permission before import. Do not add exact customer addresses or identifying details without authorization.

Current UI loads this file from the same static site and filters by service, area and keywords. Individual article pages, static SEO rendering, service/area case feeds and admin publishing are future work. Keep preview noindex until original URL mapping and content parity are verified.
