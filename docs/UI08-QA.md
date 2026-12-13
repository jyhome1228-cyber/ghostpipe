# UI08 static QA

- Reviewed 54 HTML pages (53 public + 404), 2,294 local href/src references. 404 /ghostpipe/ is the intentional preview root; other checked paths exist. External destinations and fragment targets not verified by this pass.
- Price selection logic: 9/9 modelled cases passed. Pipe-specific known building and non-unknown condition returns building guide price, not a final estimate. Ambiguous cases return consultation.
- Region matching logic checked with 6 representative queries, including Gangseo neighborhood aliases and no-result case.
- 7 guide records; 0 verified case records. No invented cases.
- Fixed stale quote result during pending requests, guarded missing controls, validated price payload, updated open home-price modal after data load, normalized content search whitespace, preserved fallback on invalid content data, extended region search to service suffix.
- Browser runtime, external links, mobile visual rendering, clipboard permissions and Firebase require separate verification.
