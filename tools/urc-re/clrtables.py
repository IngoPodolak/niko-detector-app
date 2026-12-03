import sys,struct
d=open(sys.argv[1],'rb').read()
peoff=struct.unpack_from('<I',d,0x3c)[0]; nsec=struct.unpack_from('<H',d,peoff+6)[0]; optsz=struct.unpack_from('<H',d,peoff+20)[0]
secoff=peoff+24+optsz; secs=[]
for i in range(nsec):
    o=secoff+i*40; vsz,vrva,rsz,rptr=struct.unpack_from('<IIII',d,o+8); secs.append((vrva,vsz,rptr,rsz))
def rva2off(rva):
    for vrva,vsz,rptr,rsz in secs:
        if vrva<=rva<vrva+max(vsz,rsz): return rptr+(rva-vrva)
i=d.find(b'BSJB'); md=d[i:]
vl=struct.unpack_from('<I',md,12)[0]; off=16+((vl+3)&~3)+2
ns=struct.unpack_from('<H',md,off)[0]; off+=2; st={}
for _ in range(ns):
    so,ss=struct.unpack_from('<II',md,off); off+=8
    e=md.index(b'\0',off); nm=md[off:e].decode(); off+=(e-off+1+3)&~3; st[nm]=(so,ss)
T=md[st['#~'][0]:][:st['#~'][1]]; S=md[st['#Strings'][0]:][:st['#Strings'][1]]
heap=T[6]; valid=struct.unpack_from('<Q',T,8)[0]; p=24; pres=[b for b in range(64) if (valid>>b)&1]; rows={}
for b in pres: rows[b]=struct.unpack_from('<I',T,p)[0]; p+=4
def rc(t): return rows.get(t,0)
sidx=4 if heap&1 else 2; gidx=4 if heap&2 else 2; bidx=4 if heap&4 else 2
def rid(t): return 4 if rc(t)>=65536 else 2
def cdd(ts,tb): return 4 if max((rc(t) for t in ts),default=0)>=(1<<(16-tb)) else 2
TDR=lambda:cdd([2,1,27],2); RS=lambda:cdd([0,26,35,1],2); MRP=lambda:cdd([2,1,26,6,27],3); HC=lambda:cdd([4,8,23],2)
HFM=lambda:cdd([4,8],1); HDS=lambda:cdd([2,6,32],2); MF=lambda:cdd([4,6],1); HS=lambda:cdd([20,23],1)
MDOR=lambda:cdd([6,10],1); CAT=lambda:cdd([6,10],3); IMPL=lambda:cdd([38,35,39],2); TOMD=lambda:cdd([2,6],1)
HCA=lambda:cdd([2,4,1,8,9,10,0,3,5,6,7,20,21,17,26,27,23,32,33,35,38,40],5)
def cols(t):
    return {0x00:[2,sidx,gidx,gidx,gidx],0x01:[RS(),sidx,sidx],0x02:[4,sidx,sidx,TDR(),rid(0x04),rid(0x06)],
    0x03:[rid(0x04)],0x04:[2,sidx,bidx],0x05:[rid(0x06)],0x06:[4,2,2,sidx,bidx,rid(0x08)],
    0x07:[rid(0x08)],0x08:[2,2,sidx],0x09:[rid(0x02),TDR()],0x0A:[MRP(),sidx,bidx],0x0B:[2,HC(),bidx],
    0x0C:[HCA(),CAT(),bidx],0x0D:[HFM(),bidx],0x0E:[2,HDS(),bidx],0x0F:[2,4,rid(0x02)],
    0x10:[4,rid(0x04)],0x11:[bidx],0x12:[rid(0x02),rid(0x14)],
    0x13:[rid(0x14)],0x14:[2,sidx,TDR()],0x15:[rid(0x02),rid(0x17)],0x16:[rid(0x17)],
    0x17:[2,sidx,bidx],0x18:[2,rid(0x06),HS()],0x19:[rid(0x02),MDOR(),MDOR()],0x1A:[sidx],
    0x1B:[bidx],0x1C:[2,MF(),sidx,rid(0x1A)],0x1D:[4,rid(0x04)]}.get(t,[0])
def rs(t): return sum(cols(t))
toff={}; cur=p
for t in sorted(pres): toff[t]=cur; cur+=rs(t)*rc(t)
def col(t,ci,r): c=cols(t); o=toff[t]+r*rs(t)+sum(c[:ci]); s=c[ci]; return struct.unpack_from('<H' if s==2 else '<I',T,o)[0]
def gs(x): e=S.index(b'\0',x); return S[x:e].decode('utf-8','replace')
# FieldRVA: field rid -> rva
frva={}
for r in range(rc(0x1D)): frva[col(0x1D,1,r)]=col(0x1D,0,r)
def fname(r): return gs(col(0x04,1,r-1))
# locate CodeTypeHelper .cctor IL
def method_il(typ,mn):
    nm_meth=rc(0x06)
    for r in range(1,rc(0x02)+1):
        if gs(col(0x02,1,r-1))!=typ: continue
        ms=col(0x02,5,r-1); me=col(0x02,5,r) if r<rc(0x02) else nm_meth+1
        for mi in range(ms,me):
            if gs(col(0x06,3,mi-1))!=mn: continue
            rva=col(0x06,0,mi-1); fo=rva2off(rva); b0=d[fo]
            if (b0&3)==2: hsz=1; csz=b0>>2
            else: csz=struct.unpack_from('<I',d,fo+4)[0]; hsz=12
            return d[fo+hsz:fo+hsz+csz]
il=method_il('CodeTypeHelper','.cctor')
# walk IL
LEN={0x00:0,0x25:0,0x2a:0,0xa2:0}
for op in range(0x16,0x1f): LEN[op]=0   # ldc.i4.m1..8
tables={}; cur=[]; stack=[]; pos=0; curfield=None
def read_token(j): return struct.unpack_from('<I',il,j)[0]
while pos<len(il):
    op=il[pos]
    if op==0xfe:  # two-byte
        pos+=2; continue
    if 0x16<=op<=0x1e: stack.append(op-0x16); pos+=1; continue
    if op==0x1f: stack.append(il[pos+1]); pos+=2; continue
    if op==0x20: stack.append(struct.unpack_from('<i',il,pos+1)[0]); pos+=5; continue
    if op==0x25: pos+=1; continue  # dup
    if op==0x8d: # newarr
        tok=read_token(pos+1); pos+=5
        # if element byte (token to byte type) -> inner row of size stack[-1]
        stack.append(('newarr',tok)); continue
    if op==0xd0: # ldtoken
        tok=read_token(pos+1); pos+=5; stack.append(('tok',tok)); continue
    if op==0x28: # call
        pos+=5
        # InitializeArray(array, field): consume
        # find field token and size on stack
        fld=None
        for x in reversed(stack):
            if isinstance(x,tuple) and x[0]=='tok': fld=x[1]; break
        # size = int just before the inner newarr
        # gather ints in stack
        ints=[x for x in stack if isinstance(x,int)]
        size=ints[-1] if ints else 0
        idx=ints[-2] if len(ints)>=2 else len(cur)
        if fld is not None:
            frid=fld&0xFFFFFF; rva=frva.get(frid)
            if rva is not None:
                o=rva2off(rva); data=d[o:o+size]
                while len(cur)<=idx: cur.append(None)
                cur[idx]=data
        stack=[]; continue
    if op==0xa2: pos+=1; stack=[]; continue  # stelem.ref
    if op==0x80: # stsfld -> close current table
        tok=read_token(pos+1); pos+=5; frid=tok&0xFFFFFF
        tables[fname(frid)]=cur; cur=[]; stack=[]; continue
    if op==0x7e: pos+=5; stack=[]; continue # ldsfld
    if op==0x2a: break
    # unknown single-byte opcodes: skip 1
    pos+=1
# report
for nm,tbl in tables.items():
    if 'CodeBits' not in nm: continue
    print(f"=== {nm} : {len(tbl)} Zeilen ===")
    for i,rowd in enumerate(tbl[:14]):
        print(f"  [{i}] {rowd.hex() if rowd else '-'}")
