# UI10 production release preparation

Current production: https://ghostpipe.co.kr/ (unchanged).
Preview: https://jyhome1228-cyber.github.io/ghostpipe/ (noindex,nofollow).

The manifest lists 53 candidate public routes; none is approved for indexing yet. The production builder is intentionally blocked until publishApproved and individual route approvals are explicitly set. It builds a separate directory outside the repository; it does not change DNS, deploy, or update the preview.

Before approval:
- Obtain original WordPress URL export, sitemap, media and case inventory; map each legacy URL to its corresponding new page. Do not invent redirects. 83 regional listings remain unverified. 108 case index records now exist in data/content.json, but all 108 detail URLs and representative images point to the original site; original full articles and image files remain unverified and not locally migrated.
- Confirm legal company details, region labels, actual coverage, prices, response times, and warranty terms.
- Complete actual browser, mobile, link, accessibility and Firebase QA. Admin is excluded from production artifact by default.
- Back up current WordPress files, database and DNS records. Choose a host that supports permanent HTTP redirects. Check HTTPS and rollback plan.
- Approve individual routes in data/seo-routes.json, then set publishApproved=true. Run python3 scripts/build-production.py --output /absolute/new/output-directory. Inspect sitemap.xml, robots.txt, canonicals, OG and structured data; verify all public URLs and redirects on the target host before DNS changes.
- Existing official-site archive links currently target /case/ and /tips/, and case records point to legacy detail and image URLs. Resolve those destinations before switching the domain to avoid loops or lost archival content.
- Submit the final sitemap in Google Search Console and Naver Search Advisor only after launch. Monitor indexation and errors.

No DNS change, custom-domain attachment, or production deployment has been performed. Search visibility is not guaranteed.

QA07 update: 108 case summary routes added to manifest with approval withheld. Original article and photo migration remains a release blocker; do not index summaries as complete articles.
