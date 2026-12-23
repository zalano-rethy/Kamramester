"""Turns the daily Árfigyelő workbook into the two data files the site reads.
usage: python3 -I build.py WORKBOOK.xlsx cats_en.txt OUTDIR"""
import sys,re,json,collections,statistics,warnings,openpyxl
warnings.simplefilter('ignore')
src,catfile,out=sys.argv[1:4]
CH=['Aldi','Auchan','Lidl','Penny','Spar','Tesco','dm','Müller','Rossmann']
LOOSE=set([10,*range(15,22),*range(23,46),64,*range(85,94),97,105,106,*range(107,114),118,119])
FORCE={39:'kg',36:'kg'}
f=lambda s:float(str(s).replace(',','.'))
wb=openpyxl.load_workbook(src); ws=wb.worksheets[0]
date=re.search(r'\d{4}-\d\d-\d\d',ws.title).group()
rows=list(ws.iter_rows(values_only=True))
assert rows[0][0]=='Termék azonosító' and len(rows[0])==14,'file layout changed'
en={int(a):(g,n) for a,g,n in (l.rstrip('\n').split('|') for l in open(catfile,encoding='utf8'))}
def clean(n):
    n=re.sub(r'\*\s*(NEU|INT|AT|F)\b|\bQQ\b|\\','',n.replace('\xa0',' '))
    n=re.sub(r'\s+',' ',n).strip(' ,')
    L=[c for c in n if c.isalpha()]
    if L and sum(c.isupper() for c in L)/len(L)>.6: n=n.lower()
    return n[:1].upper()+n[1:]
K={'kg':('kg',1),'g':('kg',.001),'gr':('kg',.001),'dkg':('kg',.01),'ml':('l',.001),'cl':('l',.01),'dl':('l',.1),'l':('l',1),'db':('db',1),'tekercs':('db',1)}
pat=re.compile(r'(?:(\d+)\s*[x*×]\s*)?(\d+(?:[.,]\d+)?)\s*(kg|gr?|dkg|ml|cl|dl|l|db|tekercs)\b',re.I)
def suspicious(name,unit,size,cat):
    "stated pack size is clearly larger than the size in the name, so unit price would look too low"
    if size==1 and unit=='kg': return False
    name=re.sub(r'(\d)\s(\d{3})\b',r'\1\2',name)
    v=[f(b)*K[u.lower()][1]*int(a or 1) for a,b,u in pat.findall(name) if K[u.lower()][0]==unit]
    return bool(v) and '+' not in name and size>1.15*max(v)
P={};cats=collections.defaultdict(lambda:[None,collections.Counter()]);shops={}
for r in rows[1:]:
    c=int(r[2]);u,s=r[5],f(r[6])
    if u in('g','ml'): u,s={'g':'kg','ml':'l'}[u],s/1000
    cats[c][0]=re.sub(r' zsírtart\.','',r[3]);cats[c][1][u]+=1;shops[r[4]]=int(r[13])
    p=P.setdefault(r[0],[r[0],clean(r[1]),c,u,round(s,4),0,{}])
    p[6][CH.index(r[4])]=[round(f(r[7])),round(f(r[8])),int(r[12])]
DEF={10:.5,26:.2,27:.2,32:.5,35:.5,37:.5,39:.2,42:2,58:.5,94:.3,105:.5}  # sensible shopping amounts
unit={c:FORCE.get(c,v[1].most_common(1)[0][0]) for c,v in cats.items()}
for p in P.values():
    flag=suspicious(p[1],p[3],p[4],p[2]) or p[4]<=0 or (p[2]==126 and p[4]>40) or (p[2]==127 and p[4]>12)  # sheets counted as rolls
    p[5]=(1 if flag else 0)|(2 if p[2] in LOOSE and p[3]=='kg' and p[4]==1 else 0)
# goods priced per kg but sold as a piece ("ca 1,4kg", "egész"): smallest amount you can actually buy
def piece(p):
    m=re.search(r'\b(?:ca|kb)\.?\s*(\d+(?:[.,]\d+)?)\s*(kg|g)\b',p[1],re.I)
    if m: return round(f(m[1])*(1 if m[2].lower()=='kg' else .001),3)
    if p[2]==10 and re.search('egész',p[1],re.I): return 1.4  # assumption: typical whole trappista block
    return 0
for p in P.values():
    if p[5]&2 and piece(p): p.append(piece(p))
def med(c):
    if c in DEF: return DEF[c]
    s=statistics.median_low([p[4] for p in P.values() if p[2]==c and p[3]==unit[c]]);return s
C=[[c,v[0],en.get(c,('home',v[0]))[1],en.get(c,('home',''))[0],unit[c],med(c)] for c,v in sorted(cats.items())]
missing=[c for c in cats if c not in en]
if missing: print('no English name for',missing)
assert len(P)>8000 and len(shops)==len(CH),'price file looks incomplete, keeping the old prices'
json.dump({'date':date,'chains':[[n,shops[n]] for n in CH],'cats':C},open(out+'/meta.json','w',encoding='utf8'),ensure_ascii=False)
with open(out+'/products.json','w',encoding='utf8') as o:
    o.write('[\n'+',\n'.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in P.values())+'\n]')
print(date,len(P),'products',len(C),'types; flagged',sum(p[5]&1 for p in P.values()))
if __name__=='__main__' and '--check' in sys.argv:
    for c in C:
        b={}
        for p in P.values():
            if p[2]==c[0] and p[3]==c[4] and not p[5]&1:
                for h,v in p[6].items():
                    if v[2]/shops[CH[h]]>=.25: b[h]=min(b.get(h,(9e9,)),(v[0]/p[4],p[1]))
        if len(b)>2:
            m=statistics.median(x[0] for x in b.values())
            for h,x in b.items():
                if x[0]<.5*m: print(c[1],'|',CH[h],round(x[0]),'median',round(m),x[1])
