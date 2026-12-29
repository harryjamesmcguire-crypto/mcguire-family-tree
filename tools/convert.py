import json,re,os,shutil,glob,sys
from place import place2,fold
L=json.load(open('live/lives.json'));P={p[0]:p for p in json.load(open('live/people.json'))}
OV={ # placed by hand after reading
36:{'36a':0,'rb1780':5,'36truce':48,'36flood':43,'36ypres':78,'36nash':87,'36vb':106,'36ai':117,'36musc':123,'36map':155,'36o':301,'36ob2':302,'36sale':305,'36sp':256,'36race':268},
24:{'24d':60,'24patna':17,'24log':28,'24lancet':43},
25:{'w25d':36,'w25e':23,'w25f':78,'w25x':86,'w25y':96},
22:{'22cr':22,'22hc':66,'22al':75,'22ro':95,'22gc':60,'22per':115,'22alf':119,'22bu':122,'22hv':106},
23:{'23r':30,'23b':36,'23c':24},20:{'20a':0},21:{'21a':0},47:{'47a':1,'47b':1}}
CH={36:[(0,'Who Henry was'),(3,'Boyhood and school, 1883 to 1905'),(15,'The regiment, Malta and Egypt, 1905 to 1911'),(26,'Home on sick leave, 1911 to 1913'),(34,'Tasmania, 1914'),(36,'The first winter of the war, 1914 to 1915'),(53,'Ypres, 1915'),(66,'The Isle of Sheppey, 1915 to 1917'),(74,'Colonel of the Somersets, 1917'),(96,'Marriage and Villers-Bretonneux, 1918'),(114,'The Aisne, 1918'),(128,'Home to Rossfad, 1919 to 1921'),(143,'The troubles in Fermanagh, 1919 to 1922'),(175,'The Specials and the border, 1922 to 1925'),(185,'Rossfad in the 1920s'),(196,'The council and the workhouse, 1927 to 1932'),(218,'Racing, and the years before the war, 1933 to 1939'),(224,'The Second World War'),(252,'Peace, 1945 to 1948'),(260,'The election and the Senate, 1949 to 1953'),(279,'The shootings, 1954 to 1955'),(290,'The last years, 1955 to 1958'),(302,'Afterwards')],
24:[(0,'Who George was'),(3,'St Kitts and Bristol, 1775 to 1792'),(6,'Learning medicine, 1792 to 1797'),(12,'India, 1797 to 1800'),(16,'The surgeon at Arrah'),(26,'The voyage home, 1809'),(30,'Setting up at Richmond, 1809 to 1818'),(36,'The Queen’s household, and the daily round'),(40,'The robbery, 1824'),(42,'A death in childbirth, 1827'),(48,'Church, children and patients, 1821 to 1846'),(56,'Old age, 1846 to 1866')],
25:[(0,'Who William was'),(1,'Growing up on St Kitts, 1726 to 1752'),(10,'The killing at Frigate Bay, 1752 to 1753'),(20,'Marriage and the Mansion, 1753'),(28,'A year of sugar, 1753 to 1754'),(40,'To England, 1755 to 1764'),(50,'The money from the sugar'),(58,'Wimpole Street, 1765 to 1770'),(72,'Imley Park and Harrow, 1770 to 1772'),(82,'The hurricane, 1772'),(91,'Back on St Kitts, 1775 to 1778'),(108,'The will, 1779'),(120,'The last voyage, 1779 to 1780'),(125,'What became of the Mansion')],
22:[(0,'The police notice, 1903'),(2,'Southery, and out to Queensland, 1852 to 1873'),(9,'Alice, 1875 to 1877'),(13,'Barton Turf, 1877 to 1879'),(22,'Crowfield, 1879 to 1881'),(37,'Tasmania, 1881 to 1882'),(55,'Gayndah, 1882 to 1885'),(65,'The prosecution, 1883'),(70,'The last years at Gayndah, 1883 to 1885'),(75,'Allora, 1885 to 1887'),(95,'Roma and Harrisville, 1888'),(109,'The family he left'),(118,'The search, 1903'),(122,'John Davidson of Burwood, 1889 to 1918'),(138,'His death, and afterwards')]}
FULL={36:('36a','A landowner’s son from Lough Erne who commanded two battalions on the Western Front, came home to a county cut by a new border, and led the Special Constabulary there for more than twenty years.'),
24:('24b','A sugar planter’s youngest son who went out to India as a surgeon, came home through a storm that sank four ships, and doctored Richmond for more than thirty years.'),
25:('w25a','A sugar planter of St Kitts who lived as a gentleman in Wimpole Street and Northamptonshire on the work of the people he kept as slaves.'),
22:('22por','A clergyman of the Queensland bush who left his wife and six children in 1888 and lived out his life in Sydney under another name.')}
def conv():
    for f in glob.glob('master/stories/*.md'): os.remove(f)
    two={'p-muncaster','p-littlecote'}; seen={}; auto=0
    packs={}
    for x in L:
        for k in x[2]:
            if k[0] in two: packs.setdefault(k[0],set()).add(k[7])
    print('double ids',packs)
    imgs={f.rsplit('.',1)[0]:f for f in os.listdir('img')}
    for r,t,pics in [(x[0],x[1],[list(k) for k in x[2]]) for x in L]:
        for k in pics:
            if (k[0],k[7]) in (('p-littlecote',130),('p-muncaster',128)): k[0]+='-b'
        ps=[p.strip() for p in t.split('\n') if p.strip()] if t else []
        nm=P[r][1]; at={i:[] for i in range(-1,len(ps))}
        if pics:
            pl=place2(ps,[k[2] for k in pics],nm) if ps else [(-1,0,0)]*len(pics)
            for k,(i,s,m) in zip(pics,pl):
                j=OV.get(r,{}).get(k[0])
                if j is None:
                    j=i
                    if ps and s<8 and k[1] in 'LM' and len(ps)>3: j=0
                    elif ps and s==0: j=len(ps)-1 if k[1]=='T' else 0
                at[j].append(k)
        o=[f'# {r} {nm}']
        if r in FULL:
            o.append('Full life: yes\nPortrait: %s\nSummary: %s'%FULL[r])
        elif len(pics)>1:
            c=next((k for k in pics if k[1] not in 'NOH'),None) or next((k for k in pics if k[1]!='N'),None)
            if c: o.append('Portrait: '+c[0])
        def pic(k):
            pid=k[0]
            return f'[picture {pid}]\nKind: {k[1]}\nCaption: {k[2]}\nCredit: {k[3]}\nSource: {k[4]}'.replace('\r','')
        for k in at[-1]: o.append(pic(k))
        heads=dict(CH.get(r,[]))
        for i,p in enumerate(ps):
            if i in heads: o.append('## '+heads[i])
            o.append(p); o+= [pic(k) for k in at[i]]
        fn=re.sub(r'\s+',' ',re.sub(r'[^A-Za-z0-9 -]','',fold(nm))).strip()
        open(f'master/stories/{r} {fn}.md','w',encoding='utf8').write('\n\n'.join(o)+'\n')
if __name__=='__main__':
    conv()
    for f in os.listdir('img'): shutil.copy('img/'+f,'master/pictures/'+f)
    for f in glob.glob('live/rec-*.json'): shutil.copy(f,'master/records/'+os.path.basename(f)[4:])
    shutil.copy('live/people.json','master/people.json');shutil.copy('live/links.json','master/records/links.json')
    m=json.load(open('live/meta.json')); json.dump({k:m[k] for k in('kings','fam','records')},open('master/settings.json','w'),ensure_ascii=False,indent=1)
    print(len(os.listdir('master/stories')))
