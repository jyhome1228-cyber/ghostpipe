# QA08 release gate
Repository: 161 public routes, 108 case summary pages, 163 HTML files including admin and 404. All public route approvals remain false. Production remains unchanged.

The production builder now requires explicit approval plus eight release checks, exact route inventory and local representative images and originalMigrationVerified=true for each case. The flag must reflect verified full article and media migration, not merely a summary page. These checks are safeguards, not a substitute for human review. Admin remains excluded from the production artifact by default; decide whether an authenticated admin deployment is required.

Release order:
1. Export and back up existing WordPress database, files, media and DNS. Obtain legacy URLs and preserve paths or configure verified redirects.
2. Restore full case articles and local media; confirm region inventory and actual operating terms.
3. Validate archive links and redirects, mobile/desktop rendering, price/search behavior, and administrator access. Confirm backup restoration and rollback.
4. Only after approval, update releaseChecks, individual approved routes and publishApproved. Run python3 scripts/build-production.py --output /absolute/new/output-directory.
5. Inspect the separate artifact, deploy to staging, verify HTTPS, paths, sitemap and canonical URLs. Switch DNS only with explicit approval; monitor and retain rollback.

Current blockers: 108 representative images remote, 771 original photo records not verified, 83 reported region listings pending, original guide inventory unknown, browser QA pending, Firebase config null. No DNS changes, production deployment or search submission performed. The build gate has been edited but not exercised against a complete local checkout.
