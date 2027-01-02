#!/usr/bin/env python3
"""Build the McGuire family tree from this folder.

    python3 build.py              the website, in ./site
    python3 build.py --one        the website and the single file, "McGuire family tree.html"

Needs Python 3.9+ and Pillow 11.3+ (pip install pillow). See HOW TO UPDATE.md.
Nothing is written if a check fails; the message says which file to look at."""
import json,os,re,sys,io,glob,gzip,base64,hashlib,shutil,datetime,html
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
ONE='--one' in sys.argv; SITE='site'; CACHE='.cache'
rd=lambda f:open(f,encoding='utf8').read()
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
bad=[];warn=[]
KINDS='LTSMHPON'

# ---- pictures on disk
PIC={}
for f in sorted(os.listdir('pictures')):
    n,e=os.path.splitext(f)
    if e.lower() not in('.webp','.jpeg','.jpg','.png'): continue
    if n in PIC: bad.append(f'two pictures are called {n}')
    if not re.fullmatch(r'[A-Za-z0-9_-]+',n): bad.append(f'pictures/{f}: use only letters, numbers and hyphens in the name')
    with Image.open('pictures/'+f) as im: PIC[n]=[f,*im.size]

# ---- people and stories
people=json.loads(rd('people.json')); ROW={p[0]:p for p in people}
if len(ROW)!=len(people): bad.append('people.json: a row number is used twice')
for p in people:
    if p[5]!=-1 and p[5] not in ROW: bad.append(f'people.json: {p[0]} {p[1]} is joined to row {p[5]}, which is not there')
def picture(b,where):
    ls=b.split('\n'); i=re.match(r'\[picture ([^\]]+)\]',ls[0]); d={}
    if not i: bad.append(f'{where}: cannot read “{ls[0][:60]}”'); return None
    for l in ls[1:]:
        k,_,v=l.partition(':'); d[k.strip().lower()]=v.strip()
    i=i[1].strip()
    if i not in PIC: bad.append(f'{where}: there is no picture called {i} in the pictures folder'); return None
    if d.get('kind') not in list(KINDS): bad.append(f'{where}: picture {i} needs a Kind, one of {KINDS}')
    if not d.get('caption'): bad.append(f'{where}: picture {i} has no Caption')
    return [i,d.get('kind',''),d.get('caption',''),d.get('credit',''),d.get('source',''),PIC[i][1],PIC[i][2]]
S={}
for f in sorted(glob.glob('stories/*.md')):
    bl=[b.strip() for b in re.split(r'\n\s*\n',rd(f).replace('\r','')) if b.strip()]
    m=re.match(r'# (\d+)\b',bl[0]) if bl else None
    if not m: bad.append(f'{f}: the first line must be “# number name”'); continue
    r=int(m[1])
    if r not in ROW: bad.append(f'{f}: row {r} is not in people.json'); continue
    if r in S: bad.append(f'{f}: row {r} has two story files'); continue
    head={};k=1
    if len(bl)>1 and re.match(r'(Full life|Portrait|Summary):',bl[1]):
        for l in bl[1].split('\n'): a,_,v=l.partition(':'); head[a.strip().lower()]=v.strip()
        k=2
    B=[];pics=[];words=0;notes=[];srcs=[];np=-1  # np: the paragraph that a note would belong to
    for b in bl[k:]:
        if re.search(r'\n\[(note|sources|picture)\b',b): bad.append(f'{f}: leave an empty line before this, or it shows on the page: “{re.search(r"\n(\[(?:note|sources|picture).{0,40})",b)[1]}”')
        if b.startswith('[picture'):
            q=picture(b,f)
            if q: B.append(len(pics)); pics.append(q)
        elif b.startswith('[note'):
            t=' '.join(b.partition(']')[2].split())
            if not b.startswith('[note]') or not t: bad.append(f'{f}: a note is “[note]” on a line of its own, then the note: “{b[:60]}”')
            elif np<0: bad.append(f'{f}: this note has no paragraph before it in its chapter: “{t[:60]}”')
            elif notes and notes[-1][0]==np: bad.append(f'{f}: two notes follow one paragraph. Make them one: “{t[:60]}”')
            else: notes.append([np,re.sub(r'\b(pp?|vol|nos?|cols?)\. (?=\d)','\\1.\u00a0',t)])
        elif b.startswith('[sources'):
            i=re.match(r'\[sources ([^\]]+)\]',b); ls=[l.strip() for l in b.split('\n')[1:] if l.strip()]
            if not i or not ls: bad.append(f'{f}: a list of sources is “[sources Newspapers]” on a line of its own, then one source to a line: “{b[:60]}”')
            else: srcs.append([i[1].strip(),ls])
        elif b.startswith('## '): B.append(['h',b[3:].strip()]); np=-1
        else:
            if b.startswith('>'):  # a letter or a document set apart: its line breaks are kept
                t=re.sub(r'(?m)^>[ \t]?','',b).strip(); words+=len(t.split()); t='> '+t
            else: t=' '.join(b.split('\n')); words+=len(t.split())
            B.append(t); np=sum(isinstance(x,str) for x in B)-1
    full=head.get('full life','').lower()=='yes'; por=head.get('portrait')
    if por:
        pk=next((i for i,q in enumerate(pics) if q[0]==por),None)
        if pk is None: bad.append(f'{f}: the Portrait, {por}, is not one of the pictures in this story')
    else: pk=next((i for i,q in enumerate(pics) if q[1] not in 'NOH'),next((i for i,q in enumerate(pics) if q[1]!='N'),None))
    if full and not head.get('summary'): bad.append(f'{f}: a full life needs a Summary')
    if full and not any(isinstance(b,list) for b in B): warn.append(f'{f}: a full life with no chapters')
    S[r]=dict(b=B,p=pics,w=words,f=full,s=head.get('summary',''),k=-1 if pk is None else pk,n=notes,r=srcs)
used={q[0] for s in S.values() for q in s['p']}
if set(PIC)-used: warn.append(f'{len(set(PIC)-used)} pictures are not in any story: {sorted(set(PIC)-used)[:6]}')
settings=json.loads(rd('settings.json')); links=json.loads(rd('records/links.json'))
recs={k[0]:json.loads(rd(f'records/{k[0]}.json')) for k in settings['records']}
npic=len(used); nst=sum(1 for s in S.values() if s['w']); words=sum(s['w'] for s in S.values()); nnote=sum(len(s['n']) for s in S.values())
if os.path.exists('last-build.json'):
    o=json.loads(rd('last-build.json'))
    for k,v in dict(people=len(people),pictures=npic,stories=nst,notes=nnote).items():
        if v<o.get(k,0) and '--fewer' not in sys.argv: bad.append(f'there are fewer {k} than last time ({v}, was {o[k]}). If that is right, build again with --fewer')
    if words<o.get('words',0)*.97 and '--fewer' not in sys.argv: bad.append(f'the stories are shorter than last time ({words:,} words, was {o["words"]:,}). If that is right, build again with --fewer')
if bad:
    print('STOP. Nothing was built.'); [print(' -',b) for b in bad[:40]]; sys.exit(1)

# ---- small pictures, made once and kept
os.makedirs(CACHE,exist_ok=True)
news={q[0] for s in S.values() for q in s['p'] if q[1]=='N'}
SUM={n:hashlib.sha1(open('pictures/'+PIC[n][0],'rb').read()).hexdigest()[:12] for n in used}
cached=lambda mode,n:f'{CACHE}/{mode}-{SUM[n]}'+('-n' if mode=='one' and n in news else '')+('.avif' if mode=='one' else '.webp')
def small(a):
    n,f,mode,news=a; src='pictures/'+f; out=cached(mode,n)
    if os.path.exists(out): return out
    im=Image.open(src).convert('RGB'); w,h=(260,320) if mode=='thumb' else (680,2600) if news else (560,800)
    k=min(1,w/im.width,h/im.height)
    if k<1: im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    im.save(out,**(dict(quality=36,speed=4) if mode=='one' else dict(quality=62,method=6))); return out
jobs=[(n,PIC[n][0],m,n in news) for n in sorted(used) for m in (('thumb','one') if ONE else ('thumb',))]
with ProcessPoolExecutor() as ex: list(ex.map(small,jobs,chunksize=8))
def atlas():
    import math
    ids=sorted(used); c=80; n=math.ceil(math.sqrt(len(ids))); A=Image.new('RGB',(n*c,math.ceil(len(ids)/n)*c))
    for i,k in enumerate(ids):
        im=Image.open(cached('thumb',k)).convert('RGB'); a=min(1.6,max(.66,im.width/im.height))
        w,h=(c,round(c/a)) if a>=1 else (round(c*a),c); r=max(w/im.width,h/im.height)
        im=im.resize((max(w,round(im.width*r)),max(h,round(im.height*r))),Image.LANCZOS); x=(im.width-w)//2; y=round((im.height-h)*(0 if k in news else .15))
        A.paste(im.crop((x,y,x+w,y+h)),((i%n)*c,(i//n)*c))
    b=io.BytesIO(); A.save(b,'WEBP',quality=60,method=6); return dict(c=c,n=n,i={k:i for i,k in enumerate(ids)}),b.getvalue()
AT,atl=atlas()

# ---- data files. The first holds what the tree needs to draw; stories follow as they are opened.
now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=10)))
built=now.strftime('%-d %B %Y') if os.name!='nt' else now.strftime('%d %B %Y').lstrip('0')
D={}; shard={}; cur={}; size=0; n=0
def flush():
    global cur,size,n
    if cur: D[f's{n}']=cur; n+=1; cur={}; size=0
for r in [p[0] for p in people if p[0] in S]:
    s=S[r]; rec={'b':s['b'],'p':[[*q[2:5],q[0]] for q in s['p']],**({'n':s['n']} if s['n'] else {}),**({'r':s['r']} if s['r'] else {})}; z=len(J(rec))
    if s['f']: flush(); cur={r:rec}; shard[r]=n; flush(); continue
    if size+z>140000: flush()
    cur[r]=rec; shard[r]=n; size+=z
flush()
def snip(s):
    t=re.sub(r'\*([^*\s](?:[^*]*[^*\s])?)\*',r'\1',next((b for b in s['b'] if isinstance(b,str)),'')); return t if len(t)<230 else t[:230].rsplit(' ',1)[0]
def lifeinfo(s):
    ch=[];i=0
    for b in s['b']:
        if isinstance(b,list): ch.append([b[1],i])
        elif isinstance(b,str): i+=1
    return [s['s'],ch]
ext=lambda f:{'.webp':0,'.jpeg':1,'.jpg':2,'.png':3}[os.path.splitext(f)[1].lower()]
D['tree']=dict(people=people,built=built,words=words,**settings,
  st=[[r,shard[r],s['w'],snip(s),s['k'],[[q[0],q[1],q[5],q[6],ext(PIC[q[0]][0])] for q in s['p']],*([lifeinfo(s)] if s['f'] else [])] for r,s in S.items()])
D['links']=links
for k,v in recs.items(): D['r-'+k]=v
D['atlas']=AT

# ---- the website
css=rd('page/page.css'); js=rd('page/page.js'); shell=rd('page/page.html')
ver={k:hashlib.sha256(J(v).encode()).hexdigest()[:8] for k,v in D.items()}; ver['atl']=hashlib.sha256(atl).hexdigest()[:8]
def page(css,js,extra='',late=''): 
    return shell.replace('/*CSS*/',css).replace('<!--DATA-->',extra).replace('/*JS*/',js.replace('</script','<\\/script')).replace('<!--LATE-->',late)
new=SITE+'.new'; shutil.rmtree(new,ignore_errors=True)
for d in('d','p','t','f'): os.makedirs(f'{new}/{d}')
for k,v in D.items(): open(f'{new}/d/{k}.js','w',encoding='utf8').write(f'T({J(k)},{J(v)})')
for n_ in used:
    shutil.copy2('pictures/'+PIC[n_][0],f'{new}/p/'); shutil.copy2(cached('thumb',n_),f'{new}/t/{n_}.webp')
open(f'{new}/t/_all.webp','wb').write(atl)
for f in os.listdir('page/fonts'): shutil.copy2('page/fonts/'+f,f'{new}/f/')
for f in os.listdir('page/icons') if os.path.isdir('page/icons') else []: shutil.copy2('page/icons/'+f,new)
open(f'{new}/index.html','w',encoding='utf8').write(page(css,js,f'<script>var V={J(ver)}</script>'))
open(f'{new}/.nojekyll','w').write('')
open(f'{new}/robots.txt','w').write('User-agent: *\nDisallow: /\n')
shutil.rmtree(SITE,ignore_errors=True); os.rename(new,SITE)

# ---- the single file: everything inside one page, with smaller pictures
if ONE:
    b64=lambda b:base64.b64encode(b).decode()
    css1=re.sub(r'url\(f/([^)]+)\)',lambda m:f"url(data:font/woff2;base64,{b64(open('page/fonts/'+m[1],'rb').read())})",css)
    tag=lambda i,s:f'<script type="text/plain" id="{i}">{s}</script>\n'
    late=''.join(tag('d-'+k,b64(gzip.compress(J(v).encode(),9,mtime=0))) for k,v in D.items())+tag('d-atl',b64(atl))
    late+=''.join(tag('i-'+k,b64(open(cached('one',k),'rb').read())) for k in sorted(used))
    # pictures come after the page itself, so that the heading shows while the rest is read
    out=page(css1,js,'<script>var ONE=1</script>',late)
    ic='data:image/png;base64,'+b64(open('page/icons/icon.png','rb').read()); out=out.replace('href="icon.png"',f'href="{ic}"')
    open('McGuire family tree.html','w',encoding='utf8').write(out); shutil.copy2('McGuire family tree.html',SITE+'/McGuire-family-tree.html')
json.dump(dict(built=built,people=len(people),pictures=npic,stories=nst,notes=nnote,words=words),open('last-build.json','w'))
for w in warn: print('note:',w)
# ---- new or changed paragraphs with no note to say where they come from. Said and not stopped: a few need none
def unsourced():
    import subprocess
    git=lambda *a:subprocess.run(['git','-c','core.quotepath=off',*a],capture_output=True,text=True,encoding='utf8').stdout
    for f in sorted({l for l in (git('diff','--name-only','HEAD','--','stories')+git('ls-files','-o','--exclude-standard','stories')).split('\n') if l.endswith('.md') and os.path.exists(l)}):
        cut=lambda t:[b.strip() for b in re.split(r'\n\s*\n',t.replace('\r','')) if b.strip()]
        old=set(cut(git('show','HEAD:'+f))); new=cut(rd(f))
        new.append('')
        no=[b for b,after in zip(new,new[1:]) if b not in old and not re.match(r'[\[#]|(Full life|Portrait|Summary):',b) and not after.startswith('[note]')]
        if no:
            print(f'SOURCES: {f}: {len(no)} new or changed paragraph{"s have" if len(no)>1 else " has"} no note. Give each its source (HOW TO UPDATE.md, “Notes and sources”), or tell Harry why it has none:')
            for b in no[:12]: print('   -',b[:80])
try: unsourced()
except Exception as e: print('note: could not look for paragraphs without a note:',e)
fl=[ROW[r][1] for r,s in S.items() if s['f']]
print(f'OK. {len(people):,} people, {nst:,} stories, {npic:,} pictures, {nnote:,} notes, {words:,} words. Full lives: {", ".join(fl)}.')
print(f'site: {sum(os.path.getsize(os.path.join(a,f)) for a,_,c in os.walk(SITE) for f in c)/1e6:.1f} MB; to open the tree: {os.path.getsize(SITE+"/d/tree.js")/1e3:.0f} KB'+(f'; single file: {os.path.getsize("McGuire family tree.html")/1e6:.1f} MB' if ONE else ''))
