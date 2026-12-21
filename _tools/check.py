"""Local website integrity check, using only the Python standard library."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json,os
from collections import Counter
os.chdir(Path(__file__).resolve().parents[1])
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.ids=set()
        self.links=[]
        self.rows=[]
        self.layer=None
        self.layers=Counter()
        self.controls={}
        self.figures=[]
        self.feed(path.read_text('utf8'))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids,a['id']
            self.ids.add(a['id'])
        if 'data-layer' in a:self.controls[a['data-layer']]=a['aria-controls']
        if a.get('class')=='group':self.layer=a['id'].removeprefix('papers-')
        if 'data-topics' in a:
            self.rows.append(a)
            self.layers[self.layer]+=1
        if 'data-figure' in a:self.figures.append(a)
        for k in ('src','href'):
            if k in a:self.links.append(a[k])
    def handle_endtag(self,tag):
        if tag=='section':self.layer=None
pages={p.resolve():Page(p) for p in map(Path,('index.html','adjuvant/index.html'))}
for path,page in pages.items():
    for ref in page.links:
        url=urlsplit(ref)
        if url.scheme:continue
        dest=(path.parent/unquote(url.path)).resolve() if url.path else path
        assert dest.is_file(),ref
        if url.fragment:assert url.fragment in pages[dest].ids,ref
    assert not any('a7kfqTZ5mi' in link for link in page.links)
    assert 'https://aclanthology.org/2026.findings-emnlp.369/' in page.links
home=pages[Path('index.html').resolve()]
data=json.loads(Path('_data/papers.json').read_text('utf8'))
assert len(home.rows)==len(data)
assert home.layers==Counter(p['layer'] for p in data)
assert set(home.controls)==set(home.layers)
for key,detail in home.controls.items():
    assert detail in home.ids and '#papers-'+key in home.links
assert len(home.figures)==sum(bool(p.get('feature')) for p in data)
assert len({p['title'] for p in data})==len(data)
assert sum(r['data-lead']=='1' for r in home.rows)==sum(p['authors'].startswith('Yi Chen') or 'Yi Chen*' in p['authors'] for p in data if not p.get('team'))
print('Static files, internal links, anchor IDs, SAVANT URLs, author flags, figures and catalogue OK.',len(home.rows),'papers.')
