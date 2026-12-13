"""Build case galleries from the verified ordered inventory and local photos."""
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
from PIL import Image

root = Path(__file__).resolve().parents[1]
inventory = json.loads((root / 'scripts/case-gallery-sources.json').read_text())
data_file = root / 'data/content.json'
data = json.loads(data_file.read_text())
cases = {case['id']: case for case in data['cases']}
assert len(cases) == len(inventory) == 108
assert sum(len(images) for _, _, images, _ in inventory) == 771

def match_name(address):
    return re.sub(r'-\d+x\d+(?=\.[^.]+$)', '', Path(urlsplit(address).path).name)

for slug, count, sources, error in inventory:
    case = cases[slug]
    assert count == len(sources) == case['photoCount'] and not error
    folder = Path('assets/case-photos') / slug
    source_image = case.get('sourceImage', case['image'])
    cover = next((i for i, pair in enumerate(sources, 1) if match_name(source_image) in {match_name(u) for u in pair}), 1)
    thumbnails = []
    sizes = {}
    for i in range(1, count + 1):
        photo = folder / f'{i:02}.webp'
        thumb = folder / f'{i:02}-thumb.webp'
        with Image.open(root / photo) as image:
            original_size = image.size
            image.thumbnail((480, 480), Image.Resampling.LANCZOS)
            image.save(root / thumb, 'WEBP', quality=78, method=3)
            sizes[i] = original_size
        thumbnails.append(f'<a href="../../{photo}" aria-label="현장 사진 {i} 크게 보기"><img src="../../{thumb}" alt="" loading="lazy" decoding="async"><span aria-hidden="true">{i}</span></a>')
    case.update(sourceImage=source_image, image=(folder / f'{cover:02}-thumb.webp').as_posix())
    page = root / case['detailPath'] / 'index.html'
    content = page.read_text()
    cover_photo = folder / f'{cover:02}.webp'
    w, h = sizes[cover]
    cover_html = (
        f'<div class="case-detail-photo"><img src="../../{cover_photo}" alt="{escape(case["title"], quote=True)} 대표 사진" width="{w}" height="{h}" decoding="async">'
        '<p class="case-photo-fallback" hidden>대표 사진을 불러오지 못했습니다.</p></div>'
    )
    content, replaced = re.subn(r'<div class="case-detail-photo">.*?</div>', lambda _: cover_html, content, count=1, flags=re.S)
    assert replaced == 1, slug
    gallery = (
        f'<section class="detail-block case-gallery" aria-labelledby="case-gallery-title">'
        f'<h2 id="case-gallery-title">현장 사진 <small>{count}장</small></h2>'
        f'<div class="case-gallery-grid">{"".join(thumbnails)}</div></section>'
    )
    content, replaced = re.subn(r'</article><aside',lambda _: gallery+'</article><aside',content,count=1)
    assert replaced == 1, slug
    content = content.replace('원본 게시글의 전체 내용과 사진은 아직 이전되지 않았습니다.', '원본 게시글에서 전체 작업 내용을 확인할 수 있습니다.')
    content = re.sub(r'(assets/case-detail\.(?:css|js))(?:\?[^"]*)?"', r'\1?v=gallery"', content)
    page.write_text(content)
data_file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print('Rendered 108 galleries and 771 photo links')
