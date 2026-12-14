#!/usr/bin/env python3
"""Build a separate production artifact only after explicit manifest approval."""
import argparse, json, pathlib, re, shutil, tempfile, xml.etree.ElementTree as ET

root=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("--output",required=True)
args=parser.parse_args()
m=json.loads((root/"data/seo-routes.json").read_text(encoding="utf-8"))
required_checks=("legacyUrlInventory","originalArticlesAndMedia","regionalCoverageApproved","businessTermsApproved","browserAndMobileQA","backupAndRollback","redirectsAndArchiveLinksVerified","adminAccessDecision")
checks=m.get("releaseChecks",{})
pending=[key for key in required_checks if checks.get(key) is not True]
if m.get("publishApproved") is not True or pending:
    parser.error("Release blocked: approval and release checks required. Pending: "+", ".join(pending))
origin=m["productionOrigin"].rstrip("/")
preview=m["previewOrigin"].rstrip("/")
if origin!="https://pipeghost.co.kr":
    parser.error("Unexpected production origin.")
routes=m["routes"]
actual={"/"+p.relative_to(root).as_posix().removesuffix("index.html") for p in root.rglob("index.html") if not any(part.startswith(".") for part in p.relative_to(root).parts) and p.relative_to(root).parts[0]!="admin"}
listed=[r["path"] for r in routes]
if len(listed)!=len(set(listed)) or set(listed)!=actual:
    parser.error("Public route inventory does not match HTML files.")
content=json.loads((root/"data/content.json").read_text(encoding="utf-8"))
for case in content.get("cases",[]):
    image=case.get("image","")
    if not image or image.startswith(("/", "http:", "https:", "//")) or ".." in pathlib.PurePosixPath(image).parts or not (root/image).is_file():
        parser.error("Case representative image not locally migrated: "+str(case.get("id")))
    if case.get("originalMigrationVerified") is not True:
        parser.error("Case full article/media verification pending: "+str(case.get("id")))
approved=[r["path"] for r in routes if r.get("approved") is True and r.get("status")=="approved"]
if "/" not in approved:
    parser.error("Homepage is not approved.")
if len(set(approved))!=len(approved):
    parser.error("Duplicate approved routes.")
for path in approved:
    if not re.fullmatch(r"/(?:[a-z0-9-]+/)*",path) or path.startswith("/admin/"):
        parser.error("Invalid public route: "+path)
    if not (root/path.lstrip("/")/"index.html").is_file():
        parser.error("Missing approved route: "+path)
out=pathlib.Path(args.output).resolve()
if out==root or root in out.parents or out in root.parents or out.exists():
    parser.error("Output must be a new directory outside the repository.")
with tempfile.TemporaryDirectory(dir=out.parent) as temp:
    dest=pathlib.Path(temp)/"site"
    shutil.copytree(root,dest,ignore=shutil.ignore_patterns(".git",".github","scripts","docs","README.md","firestore.rules","admin","__pycache__"))
    for file in dest.rglob("*.html"):
        route="/"+file.relative_to(dest).as_posix().removesuffix("index.html")
        s=file.read_text(encoding="utf-8")
        s=s.replace(preview,origin)
        if route in approved:
            s=re.sub(r'<meta\s+name="robots"[^>]*>', '<meta name="robots" content="index,follow">',s,count=1)
            if 'content="index,follow"' not in s:
                raise ValueError("Missing robots tag: "+route)
            s=re.sub(r'<link\s+rel="canonical"[^>]*>','',s)
            s=s.replace("</head>",f'<link rel="canonical" href="{origin}{route}"></head>',1)
        elif 'noindex' not in s:
            raise ValueError("Unexpected indexable unapproved page: "+route)
        if file.name=="404.html":
            s=s.replace('href="/ghostpipe/"','href="/"')
        file.write_text(s,encoding="utf-8")
    ns="http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("",ns)
    xml=ET.Element("{"+ns+"}urlset")
    for path in sorted(approved):
        node=ET.SubElement(xml,"{"+ns+"}url")
        ET.SubElement(node,"{"+ns+"}loc").text=origin+path
    ET.ElementTree(xml).write(dest/"sitemap.xml",encoding="utf-8",xml_declaration=True)
    (dest/"robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n",encoding="utf-8")
    shutil.move(str(dest),str(out))
print(f"Prepared {len(approved)} approved indexable routes at {out}; not deployed.")
