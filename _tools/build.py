"""Generate both static pages from one publication catalogue. No runtime dependencies."""
from pathlib import Path
from html import escape as esc
import re,json,os
from icons import icon
os.chdir(Path(__file__).resolve().parents[1])
papers=json.loads(Path('_data/papers.json').read_text('utf8'))
topics={'all':('All topics','全部方向'),'adjuvant':('Adjuvant design','佐剂设计'),'vision':('Multimodal AI','多模态智能'),'language':('Language & agents','语言与智能体'),'science':('Other AI for Science','其他科学应用'),'pattern':('Pattern recognition','模式识别')}
statuses={'all':('All statuses','全部状态'),'pub':('Published / accepted','已发表或录用'),'pre':('Preprint','预印本'),'report':('Technical report','技术报告')}
def status_of(p):
    return p.get('status','pre' if p['venue'].startswith('Preprint') else 'pub')
assert len({p['id'] for p in papers})==len(papers)
for p in papers:
    assert re.fullmatch('[a-z0-9-]+',p['id']) and p['topics'] and set(p['topics'])<=topics.keys()
    assert p['title'] and p['venue'] and status_of(p) in statuses.keys()-{'all'}
    assert 'Yi Chen' in p['authors']
    for k in ['url','pdf','code','bib','data','arxiv']:
        if p.get(k):assert p[k].startswith('https://')
    if p.get('feature'):
        assert Path('images',p['figure']).is_file() and len(p['summary'])==2
def T(en,zh):
    return f'<span lang="en">{en}</span><span lang="zh-CN">{zh}</span>'
def a(href,name,cls=''):
    return f'<a href="{esc(href,quote=True)}" class="{cls}">{name}</a>'
def section(id,name,zh,body,ico='folder',extra=''):
    return f'<section id="{id}" class="block"><div class="sectionbar"><h2>{icon(ico)}{T(name,zh)}</h2>{extra}</div>{body}</section>'
def authors(p):
    names=re.sub(r'\bYi Chen\b\*?',r'<strong>\g<0></strong>',esc(p['authors']))
    if p.get('team'):
        return esc(p['team'])+' '+T('(alphabetical order): ','（按字母顺序）：')+names
    return names
def venue_text(p):
    status=status_of(p)
    if status in ('pre','report'):
        return T(*statuses[status])+' '+str(p['year'])
    award=p.get('award')
    if not award:return esc(p['venue'])
    badge={'Oral':'oral','Best Paper':'trophy','Highlight':'glint'}[award]
    return esc(p['venue'])+f'<span class="award">{icon(badge)}{esc(award)}</span>'
def title(p):
    return a(p['url'],esc(p['title'])) if p['url'] else esc(p['title'])
def resources(p):
    labs={'url':('Paper','论文'),'pdf':('PDF','PDF'),'code':('Code','代码'),'data':('Dataset','数据'),'bib':('BibTeX','引用')}
    if p.get('arxiv'):labs={'url':labs.pop('url'),'arxiv':('arXiv','arXiv'),**labs}
    if p.get('url','').startswith('https://arxiv.org/'):labs['url']=('arXiv','arXiv')
    if p.get('url','').startswith('https://openreview.net/forum?'):labs['url']=('OpenReview','OpenReview')
    return ''.join(a(p[k],T(*v)+' ↗') for k,v in labs.items() if p.get(k))
def diagram(p):
    seq={'benchmark':('book','message','check'),'savant':('graph','book','glass'),'flashback':('movie','chip','message'),'vistopo':('photo','graph','pin'),'compression':('photo','chip','photo')}
    ids=seq.get(p['id'],('book','chip','check'))
    labels={'benchmark':('Evidence · Questions · Evaluation','资料 · 问题 · 评测'),'savant':('Claims · Literature · Verification','命题 · 文献 · 核验'),'flashback':('Video · Memory · Answer','视频 · 记忆 · 回答'),'vistopo':('Image · Relations · Location','图像 · 关系 · 定位'),'compression':('Image · Compression · Recovery','图像 · 压缩 · 恢复')}
    return f'<span class="diagram">{"".join(icon(i) for i in (ids[0],"arrow",ids[1],"arrow",ids[2]))}</span><span class="caption">{T(*labels.get(p["id"],p["label"]))}</span>'
def featured(p):
    key=p['id']
    summary=T(*p['summary'])
    extra=''
    if key=='benchmark':
        summary=summary.replace('1,294','<span class="mosaic-key">1,294</span>')
        extra=f"""<figure id="questions" hidden><img src="assets/pixel/questions.png" width="217" height="97" alt="" loading="lazy"><figcaption>{T("One tile per expert-checked question and answer. There are 1,294 in this landscape.","每一格代表一组经专家核查的问答。整幅山水，共 1,294 格。")}</figcaption></figure>"""
    return f"""<article class="work" id="{key}">
    <a href="images/{esc(p['figure']).replace(' ','%20')}" class="figure {key}" data-figure>{diagram(p)}<span class="expand">{T("View figure","查看原图")} ⤢</span></a>
    <div><div class="venue">{venue_text(p)} <i>/</i> {T(*p['label'])}</div>
    <h3>{title(p)}</h3><div class="authors">{authors(p)}</div>
    <p>{summary}</p>{extra}<div class="actions">{resources(p)}</div></div></article>"""
def rank(p):return p['authors'].split('Yi Chen')[0].count(',')
def entry(p):
    lead=int(not p.get('team') and (rank(p)==0 or 'Yi Chen*' in p['authors']))
    status=status_of(p)
    alias=T('Formerly ','原名 ')+esc(p['alias']) if p.get('alias') else ''
    if alias:alias=f'<div class="alias">{alias}</div>'
    return f"""<li data-topics="{' '.join(p['topics'])}" data-lead="{lead}" data-status="{status}">
    <div class="venue">{venue_text(p)}</div><div><h3>{title(p)}</h3>{alias}<div class="authors">{authors(p)}</div></div>
    <div class="actions">{resources(p) if p.get('url') else ''}</div></li>"""
def select(key,lab,opts):
    options=''.join(f'<option value="{k}" data-en="{esc(v[0])}" data-zh="{v[1]}">{esc(v[0])}</option>' for k,v in opts.items())
    return f'<label>{T(*lab)}<select id="{key}">{options}</select></label>'
email='yi.chen@nlpr.ia.ac.cn'
scholar='https://scholar.google.com/citations?user=XoiT9wMAAAAJ'
github='https://github.com/banjiuyufen'
person=T('Yi Chen','陈懿')
prof=a('https://scholar.google.com/citations?user=8r3y8IMAAAAJ','Cheng-Lin Liu')
profzh=a('https://scholar.google.com/citations?user=8r3y8IMAAAAJ','刘成林')
def frame(body,sub=False):
    root='../' if sub else ''
    home=root+'index.html' if sub else ''
    program='#overview' if sub else 'adjuvant/index.html'
    name='AI for Vaccine Adjuvant Design | Yi Chen' if sub else 'Yi Chen | AI for Vaccine Adjuvant Design'
    anchors=[(home+'#research-agenda','Research','研究方向'),(home+'#selected-work','Selected work','代表作'),(program,'Adjuvant','佐剂研究'),(home+'#publications','Publications','论文'),(home+'#service-contact','Background','经历')]
    nav=''.join(a(h,T(en,zh)) for h,en,zh in anchors)
    canonical='https://banjiuyufen.github.io/'+('adjuvant/' if sub else '')
    extra=('<link rel="stylesheet" href="../assets/pixel/nightwatch.css?v=1"><script src="../assets/pixel/nightwatch.js?v=1" defer></script>'
           if sub else '<script src="assets/pixel/lake.js?v=1" defer></script>')
    return f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name}</title>
<meta name="description" content="Yi Chen, PhD candidate at CASIA and Zhongguancun Academy. Research on vaccine adjuvant design, multimodal learning and verifiable reasoning.">
<link rel="canonical" href="{canonical}"><link rel="icon" href="{root}assets/pixel/pc.svg">
<link rel="preload" href="{root}assets/pixel/lake.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="{root}assets/pixel/site.css?v=4"><script src="{root}assets/pixel/site.js?v=3" defer></script>{extra}
</head>
<body id="overview"><div class="margins" aria-hidden="true"><div class="west"></div><div class="east"></div></div><a class="skip" href="#main-content">{T('Skip to content','跳到正文')}</a>
<header><div class="wrap navbar">
<a class="brand" href="{home}#overview">{icon('pc')}Yi Chen</a>
<nav id="nav">{nav}</nav>
<button id="lang" class="control" lang="zh-CN">中文</button>
<button id="menu" class="control" aria-controls="nav" aria-expanded="false">{T('Menu','菜单')}</button>
</div></header>
<main class="wrap" id="main-content">{body}</main>
<footer id="contact-heading"><div class="wrap"><div><h2>{icon('mail')}{T('Get in touch','联系我')}</h2>
<p>{T('State Key Laboratory of Multimodal Artificial Intelligence Systems, CASIA · Beijing, China','中国科学院自动化研究所多模态人工智能系统全国重点实验室 · 北京')}</p>
{a('mailto:'+email,email)}</div>{a('#overview',T('Back to top','回到顶部')+' ↑','top')}</div></footer>
<dialog aria-labelledby="fig-title"><div class="dialogtop"><strong id="fig-title"></strong><button id="zoom">{T('Zoom','缩放')}</button><button id="close">{T('Close','关闭')} ×</button></div><div class="canvas"><img alt=""></div></dialog>
</body></html>
"""
links=''.join([a('mailto:'+email,icon('mail')+T('Email','邮箱')),a(scholar,T('Google Scholar','谷歌学术')+' ↗'),a(github,'GitHub ↗'),a('https://orcid.org/0009-0005-0720-6372','ORCID ↗'),a('https://www.researchgate.net/profile/Yi-Chen-287','ResearchGate ↗')])
hero=f"""<section class="hero">
<div class="intro"><div class="identity"><img class="portrait" src="images/ychen.jpg" alt="Yi Chen"><div>
<h1>Yi Chen <span lang="zh-CN">陈懿</span></h1>
<div class="role">{T('PhD Candidate · CASIA &amp; Zhongguancun Academy','博士研究生 · 中国科学院自动化研究所与中关村学院联合培养')}</div></div></div>
<h2>{T('AI for Vaccine Adjuvant Design','人工智能与疫苗佐剂设计')}</h2>
<p>{T('I study how AI can help design vaccine adjuvants and how we can check the reasoning behind each proposal against published evidence. My advisor is Prof. '+prof+'.','我研究如何用人工智能辅助疫苗佐剂设计，以及如何依据文献逐步核查设计方案背后的推理。我在中国科学院自动化研究所攻读博士学位，导师为'+profzh+'研究员。')}</p>
<div class="contacts">{links}</div></div>
<div class="scene">
<img id="landscape" src="assets/pixel/lake.png" width="244" height="156" alt="">
<div id="lake-controls" hidden>
<button id="sun" type="button" aria-pressed="false">{T('Sunset / moonrise','日落 / 月升')}</button>
<button id="tower" type="button" aria-pressed="false">{T('Harmonica · play / stop','口琴 · 播放或停止')}</button>
<button id="boat" type="button">{T('A bite?','鱼上钩了？')}</button>
<button id="camera" type="button" aria-haspopup="dialog">{icon('camera')}{T('Take a photo','拍张照片')}</button>
<div id="leap">{icon('trout')}</div><div id="tune" aria-hidden="true">♫</div>
<div id="hint" role="status"></div>
</div></div>
<dialog id="photo" aria-labelledby="photo-title">
<div class="dialogtop"><strong id="photo-title">{icon('camera')} 70–200 mm</strong><button type="button" id="photo-close">{T('Close','关闭')} ×</button></div>
<canvas id="print" width="1300" height="920">{T('Pixel lake postcard','像素湖景明信片')}</canvas>
<div class="lens"><button type="button" data-mm="70">70 mm</button><button type="button" data-mm="135">135 mm</button><button type="button" data-mm="200">200 mm</button>
<a id="save-photo" download>{T('Save PNG','保存 PNG')} ↓</a></div>
</dialog>
</section>"""
core=''.join(featured(p) for p in papers if p.get('feature')=='core')
more=''.join(featured(p) for p in papers if p.get('feature')=='other')
# Keep the intellectual role of each paper separate from its topical filters.
layers={
'adjuvant':{
    'icon':'book','role':('Primary agenda','核心研究主线'),
    'title':('AI for Vaccine Adjuvant Design','人工智能与疫苗佐剂设计'),
    'intro':('Can a model propose a design and show which steps in its reasoning the evidence supports? I study both how to reason from a design goal and how to verify an existing proposal.','模型能否提出设计方案，并指出哪些推理步骤有据可查？我关注两个问题，一是从目标出发推导佐剂方案，二是核验已有方案的机制解释。'),
    'path':[('Formalize','形式化'),('Benchmark','评测'),('Model','建模'),('Verify','核验'),('Design','设计推理')],
    'links':[('adjuvant/index.html','Research program','佐剂研究专题'),('#selected-work','Selected work','代表作')]},
'methods':{
    'icon':'chip','role':('Technical foundation','方法基础'),
    'title':('Structured Multimodal Modeling','结构化多模态建模'),
    'intro':('What evidence does a model need to answer a question? I study how it selects visual tokens, locates objects through spatial relations and decides when to revisit earlier frames. These questions also arise when reading scientific figures.','回答一个问题需要哪些证据？我研究模型如何选择视觉词元、依据空间关系定位目标，以及判断何时需要回看历史画面。读懂科研图表也需要这些能力。'),
    'path':[('Represent','高效表示'),('Ground','空间定位'),('Recall','记忆访问'),('Align','事实对齐')],
    'links':[('#technical','Selected methods','方法代表作')]},
'applications':{
    'icon':'graph','role':('Broader applications','拓展应用'),
    'title':('Science, Action &amp; Sequential Data','科学应用、具身智能与序列数据'),
    'intro':('My earlier work on handwriting modeled the order and shape of pen strokes. In collaborations on materials, weather, navigation and scientific agents, I study how representations of structure guide prediction and action.','早期的在线手写识别工作关注笔画的形状和书写顺序。在材料、气象、具身导航和科研智能体等合作中，我继续探索如何用结构化表示支持预测和决策。'),
    'path':[('Structure data','表示数据'),('Predict','预测'),('Act','行动'),('Transfer','跨领域迁移')],
    'links':[]}}
assert all(p.get('layer') in layers for p in papers)
def layer_button(key,d):
    return f"""<button type="button" class="layer" id="choose-{key}" aria-controls="detail-{key}" data-layer="{key}">{icon(d['icon'])}<span><small>{T(*d['role'])}</small><b>{T(*d['title'])}</b></span></button>"""
def layer_panel(key,d):
    steps=''.join(f'<li>{T(*pair)}</li>' for pair in d['path'])
    links=''.join(a(h,T(en,zh)+' →','textlink') for h,en,zh in d['links'])
    link=a('#papers-'+key,T('View papers','查看该方向论文')+' ↓','textlink group-jump')
    return f"""<div id="detail-{key}" class="detail" aria-labelledby="choose-{key}" role="region">
    <h3>{T(*d['title'])}</h3><p>{T(*d['intro'])}</p>
    <ol class="trail">{steps}</ol><div class="actions">{links}{link}</div></div>"""
overview=f"""<div class="map"><div class="tree">{''.join(layer_button(k,d) for k,d in layers.items())}</div>
<div id="agenda-path">{''.join(layer_panel(k,d) for k,d in layers.items())}</div></div>"""
updates=[
('2026.08','Our survey of scientific agents was accepted to TPAMI. SAVANT, ElementCheck and CL-OCR were accepted to EMNLP 2026 Findings.','科研智能体综述被 TPAMI 接收。SAVANT、ElementCheck 和 CL-OCR 被 EMNLP 2026 Findings 接收。'),
('2026.04','MR-ALIGN was accepted to ACL 2026 Findings.','MR-ALIGN 被 ACL 2026 Findings 接收。'),
('2026.03','Our study of learning with limited materials data was accepted to Materials Genome Engineering Advances.','材料科学中的数据受限学习研究被 Materials Genome Engineering Advances 接收。'),
('2026.02','MeteorPred and our work on vision-language model quantization were accepted to CVPR 2026. ChartAgent was accepted to CVPR 2026 Findings.','MeteorPred 和视觉语言模型量化工作被 CVPR 2026 接收，ChartAgent 被 CVPR 2026 Findings 接收。'),
('2026.01','Our adjuvant benchmark and adaptive patching work were accepted to ICLR 2026. RANGER was accepted to ICRA 2026.','佐剂评测基准与自适应图像分块研究被 ICLR 2026 接收，RANGER 被 ICRA 2026 接收。')]
# Keep News in plain text. Paper links belong in Publications.
notices={}
for p in papers:
    if not p.get('news'):continue
    note=p['news']
    assert status_of(p)=='pub' and re.fullmatch(r'\d{4}\.(0[1-9]|1[0-2])',note['month'])
    notices.setdefault((note['month'],p['venue']),[]).append(esc(note['label']))
for (month,venue),names in notices.items():
    en=', '.join(names[:-1])+' and '+names[-1] if len(names)>1 else names[0]
    zh='、'.join(names[:-1])+' 和 '+names[-1] if len(names)>1 else names[0]
    verb='were' if len(names)>1 else 'was'
    updates.append((month,f'{en} {verb} accepted to {esc(venue)}.',f'{zh} 被 {esc(venue)} 接收。'))
updates.sort(key=lambda row:row[0],reverse=True)
news=''.join(f'<div class="item"><time>{d}</time><div>{T(en,zh)}</div></div>' for d,en,zh in updates)
filters=select('topic',('Research area','研究领域'),topics)+select('author',('Authorship','作者身份'),{'all':('All authorships','所有署名'),'lead':('First / co-first','第一或共同第一作者')})+select('status',('Publication status','发表状态'),{k:v for k,v in statuses.items() if k=='all' or any(status_of(p)==k for p in papers)})
def paper_group(key,d):
    items=[p for p in papers if p['layer']==key]
    rows=''.join(entry(p) for p in sorted(items,key=lambda p:(-p['year'],rank(p))))
    return f"""<section class="group" id="papers-{key}"><div class="groupname">{icon(d['icon'])}<div><small>{T(*d['role'])}</small><h3>{T(*d['title'])}</h3></div><span class="tally">{len(items)}</span></div><ol>{rows}</ol></section>"""
listing=''.join(paper_group(k,d) for k,d in layers.items())
catalogue=f"""<form id="filters">{filters}<button class="control" type="reset">{T('Reset','重置')}</button></form>
<div class="results"><output id="count" aria-live="polite"></output>{T('* Equal contribution','* 共同贡献')}</div>
<div id="list">{listing}</div><p id="empty" hidden>{T('No papers match these filters. Try resetting them.','没有符合条件的论文，请重置筛选。')}</p>"""
def panel(en,zh,rows):
    return '<div><h3>'+T(en,zh)+'</h3>'+''.join(f'<div class="item"><div>{date}</div><div>{T(e,z)}</div></div>' for date,e,z in rows)+'</div>'
bio=panel('Education','教育经历',[(T('2024–Now','2024 至今'),'PhD candidate in Pattern Recognition and Intelligent Systems, MAIS, CASIA','中国科学院自动化研究所，模式识别与智能系统，博士在读'),('2021–2024','MS in Electronic Information, NLPR, CASIA','中国科学院自动化研究所，电子信息，硕士'),('2017–2021','Detection, Guidance and Control Technology, School of Space Science and Technology, Xidian University','西安电子科技大学空间科学与技术学院，探测制导与控制技术')])
bio+=panel('Selected honors','荣誉与奖励',[('2026','ICML Gold Reviewer','ICML 金牌审稿人'),('2025','Academic Research Star, Zhongguancun Academy','北京中关村学院科研学术之星'),('2025','AIHCIR Best Paper Award','AIHCIR 最佳论文奖'),('2024','3rd place, ICDAR Multi-Font Group Recognition &amp; OCR Competition','ICDAR 多字体分组识别与 OCR 竞赛第三名')])
bio+=panel('Academic service','学术服务',[(T('Journals','期刊审稿'),'IEEE TCSVT, TMLR','IEEE TCSVT、TMLR'),(T('Program committee','程序委员会'),'AAAI 2026, 2027','AAAI 2026、2027'),(T('Reviewer','会议审稿'),'ICLR 2026 &amp; 2027, CVPR 2026, ICML 2026, ECCV 2026','ICLR 2026、2027，CVPR、ICML、ECCV 2026')])
bio+=f"""<div><h3>{T('Open source','开源贡献')}</h3><p>{T('Contributed Crystal Graph CNN to PaddleScience, including crystal data processing and graph network training.','为 PaddleScience 贡献晶体图卷积网络实现，包括晶体数据处理与图网络训练。')}</p>{a('https://github.com/PaddlePaddle/PaddleScience/pull/977','PaddleScience #977 ↗','textlink')}</div>"""
index=hero+section('research-agenda','Research','研究方向',overview,'graph')
index+=section('selected-work','Selected work','代表作',core,'folder',a('#publications',T('All publications','全部论文')+' ↓','textlink'))
index+=section('news','News','研究进展',news,'star')
index+=section('technical','Selected methods','方法代表作',more,'chip')+section('publications','Publications','论文列表',catalogue,'book')
index+=section('service-contact','Background','学术经历','<div class="background">'+bio+'</div>','pc')


stages=[
('book','Evaluation','评测','Can models answer the questions that researchers actually ask? We collected 1,294 expert-verified questions and answers from research papers, textbooks and figures.','模型能回答研究者实际关心的问题吗？我们从论文、教材和图表中整理了 1,294 组经专家核查的问答。'),
('chip','Domain models','领域模型','I study how to teach models the relationships between scientific concepts and assess whether their answers stay consistent with evidence.','我研究如何让模型学习专业概念之间的关系，并评估回答与科学证据是否一致。'),
('glass','Verification','方案核验','SAVANT breaks a proposed explanation into claims. Researchers can inspect the literature behind each claim and see where the rationale lacks support.','SAVANT 把已有方案的机制解释拆分成可核查的命题，让研究者检查每一步的文献依据，找出证据不足之处。'),
('graph','Design reasoning','设计推理','I am studying how a research agent can work from a goal, record its assumptions and produce a reasoning trace that an independent checker can replay.','目前，我在研究如何让科研智能体从目标出发，记录推理所用的前提，并输出可由独立程序重放和检验的推导过程。')]
subject=f"""<div class="subject">{a('../index.html#research-agenda','← '+T('Research overview','返回研究方向'),'textlink')}
<h1 id="adjuvant-title">{T('AI for Vaccine Adjuvant Design','人工智能与疫苗佐剂设计')}</h1>
<p>{T('A language model can suggest a vaccine adjuvant and give a convincing explanation. How much of that explanation actually follows from the evidence?','语言模型可以提出佐剂方案，也能给出看似合理的解释。其中有多少结论能从已有证据中推导出来？')}</p>
</div>"""
subject+=section('problem','The research problem','研究问题','<p>'+T('Evidence is scattered across studies that use different experimental settings. A claim that holds in one setting may not carry over to another. My research asks how to make those assumptions explicit when models answer questions, explain a proposal or reason from a design goal.','支持一项设计的证据往往分散在实验条件不同的研究中。同一个结论换到另一种情境下，可能就不再成立。我关注如何让模型在回答问题、解释现有方案或从目标出发推理时，明确写出每一步依赖的前提。')+'</p>','message')
cards=''
for k,(ic,en,zh,de,dz) in enumerate(stages):
    related=''.join(f'<div class="related"><b>{esc(p["venue"])}</b> · {a(p["url"],esc(p["title"]))}<div class="actions">{resources(p)}</div></div>' for p in papers if p.get('stage')==k+1)
    cards+=f'<article class="stage">{icon(ic)}<div><h3><small>0{k+1}</small> {T(en,zh)}</h3><p>{T(de,dz)}</p>{related}</div></article>'
subject+=section('program-stages-title','Research program','研究路线',cards,'folder')
subject+=section('program-outcome-title','Looking ahead','后续方向','<p>'+T('A derivation can show that a conclusion follows from stated assumptions. Its scientific value still depends on the evidence for those assumptions. My long-term goal is to make proposals easier for domain experts to scrutinize and evaluate experimentally.','一段推导可以说明结论是否由给定前提推出。它的科学价值仍取决于这些前提是否有可靠证据。我的长期目标是让领域专家能够审查方案的依据，并进一步通过实验检验。')+'</p>'+a('../index.html#publications',T('Browse all publications','查看全部论文')+' →','textlink'),'star')
Path('assets/pixel/pc.svg').write_text(icon('pc'),encoding='utf8')
Path('adjuvant').mkdir(exist_ok=True)
for name,content in [('index.html',frame(index)),('adjuvant/index.html',frame('<div class="reading">'+subject+'</div>',True))]:
    Path(name).write_bytes(content.encode('utf8'))
    print('Wrote',name)
