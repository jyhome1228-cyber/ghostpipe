from urllib.request import urlopen
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
from io import BytesIO
import json,re,time,sys
source=Path(sys.argv[1])
root=Path(sys.argv[2])
items=json.loads(source.read_text())
jobs=[]
for slug,n,images,error in items:
    assert not error and n==len(images) and re.fullmatch('[a-z0-9-]+',slug)
    for i,(preview,original) in enumerate(images,1):
        for url in (preview,original):
            assert url.startswith('https://ghostpipe.co.kr/wp-content/uploads/')
        jobs.append((root/slug/f'{i:02}.webp',original,preview))
def save(job):
    path,*urls=job
    if path.is_file():
        return str(path),None
    for url in urls:
        for attempt in range(2):
            try:
                with urlopen(url,timeout=16) as r:
                    raw=r.read(25_000_001)
                if len(raw)>25_000_000:
                    raise ValueError('file too large')
                with Image.open(BytesIO(raw)) as media:
                    image=ImageOps.exif_transpose(media).convert('RGB')
                    image.thumbnail((1440,1440),Image.Resampling.LANCZOS)
                    path.parent.mkdir(parents=True,exist_ok=True)
                    image.save(path,'WEBP',quality=80,method=3)
                return str(path),None
            except Exception as e:
                failure=str(e)
                if attempt==0:time.sleep(.3)
    return str(path),failure
with ThreadPoolExecutor(max_workers=12) as pool:
    results=[]
    for i,result in enumerate(pool.map(save,jobs),1):
        results.append(result)
        if i%75==0: print('Checked',i,'of',len(jobs),flush=True)
errors=[(p,e) for p,e in results if e]
print('Saved',len(jobs)-len(errors),'of',len(jobs),'errors:',errors,flush=True)
sys.exit(bool(errors))
