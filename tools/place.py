"""Work out which paragraph each picture belongs under."""
import re,math,unicodedata
from collections import Counter
STOP=set('the and of a an in on at to for from with by was were is are it its his her he she they them their that this which who whom where when as but not no or be been had has have there here into out up down over under after before about some one two three four than then so if probably photographed photograph recent picture shows show showing painted drawn drawing enlarged cropped part first last page printed notice report front back left right old new year years time man men woman women people found known name names named may might very early late still only taken'.split())
MON='january february march april may june july august september october november december'.split()
fold=lambda s:unicodedata.normalize('NFD',s.replace('’',"'").replace('‘',"'")).encode('ascii','ignore').decode()
def toks(s):
    out=[]
    for m in re.finditer(r"[A-Za-z][A-Za-z']+|\d{4}|\d{1,2}",fold(s)):
        w=m[0]; k=re.sub(r"'s$|'$",'',w)
        l=k.lower()
        if l in STOP or (len(l)<3 and not l.isdigit()): continue
        cap=k[0].isupper() and not re.search(r'(^|[.!?]["\')]*\s+["\'(]*)$',fold(s)[:m.start()])
        l=re.sub(r'(ies)$','y',l); l=re.sub(r'(?<=[a-z]{3})(ing|ed|es|s)$','',l)
        out.append((l,cap,l.isdigit() and len(l)==4))
    return out
def place(ps,caps,name,raw=False):
    """ps paragraphs, caps list of captions -> list of (index, score, margin)"""
    n=len(ps); T=[Counter(t[0] for t in toks(p)) for p in ps]
    df=Counter(w for t in T for w in t); own={t[0] for t in toks(name)}
    F=[fold(p).lower() for p in ps]; res=[]
    for c in caps:
        ct={}
        for w,cap,yr in toks(c):
            ct[w]=max(ct.get(w,0),3 if yr else 2.2 if cap else 1)
        cf=fold(c).lower(); grams=set()
        ws=re.findall(r"[a-z0-9']+",cf)
        for a,b in zip(ws,ws[1:]):
            if not(a in STOP and b in STOP): grams.add(a+' '+b)
        dates=re.findall(r'\d{1,2} (?:%s)'%'|'.join(MON),cf)
        S=[]
        for i in range(n):
            s=0
            for w,k in ct.items():
                if w in T[i] and w not in own: s+=k*math.log((n+1)/(df[w]))*(1+.15*min(3,T[i][w]-1)) if n>1 else k
            for g in grams:
                if re.search(r'\b'+re.escape(g)+r'\b',F[i]): s+=1.6*math.log((n+1)/(sum(g in f for f in F))) if n>1 else 1
            for d in dates:
                if d in F[i]: s+=4
            S.append(s)
        if raw: return S
        o=sorted(range(n),key=lambda i:(-S[i],i)); res.append((o[0],S[o[0]],S[o[0]]-(S[o[1]] if n>1 else 0)))
    return res
def scores(ps,cap,name): return place(ps,[cap],name,True)
def place2(ps,caps,name,kinds=None):
    """Second pass: a doubtful picture is pulled towards its neighbours, since the lists run roughly in order."""
    n=len(ps); base=place(ps,caps,name)
    if n<8 or len(caps)<5: return base
    import statistics
    sure=[(j,b[0]) for j,b in enumerate(base) if b[2]>=14]
    if len(sure)<3: return base
    # is the list in order at all?
    inv=sum(a[1]>b[1] for a,b in zip(sure,sure[1:]))
    if inv>len(sure)*.3: return base
    out=[]
    for j,b in enumerate(base):
        if b[2]>=14: out.append(b);continue
        lo=[s for s in sure if s[0]<j][-1:] or [(-1,0)]; hi=[s for s in sure if s[0]>j][:1] or [(len(caps),n-1)]
        e=lo[0][1]+(hi[0][1]-lo[0][1])*(j-lo[0][0])/max(1,hi[0][0]-lo[0][0])
        S=scores(ps,caps[j],name); a,z=min(lo[0][1],hi[0][1]),max(lo[0][1],hi[0][1])
        pen=lambda i:0 if a-1<=i<=z+1 else 14+60*min(abs(i-a),abs(i-z))/n
        o=sorted(range(n),key=lambda i:(-(S[i]-pen(i)),abs(i-e)))
        out.append((o[0],S[o[0]],b[2]))
    return out
