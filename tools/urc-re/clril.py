import sys,struct
def main(path,typ,*mnames):
    d=open(path,'rb').read()
    # PE sections for RVA->offset
    peoff=struct.unpack_from('<I',d,0x3c)[0]
    nsec=struct.unpack_from('<H',d,peoff+6)[0]
    optsz=struct.unpack_from('<H',d,peoff+20)[0]
    secoff=peoff+24+optsz
    secs=[]
    for i in range(nsec):
        o=secoff+i*40
        vsz,vrva,rsz,rptr=struct.unpack_from('<IIII',d,o+8)
        secs.append((vrva,vsz,rptr,rsz))
    def rva2off(rva):
        for vrva,vsz,rptr,rsz in secs:
            if vrva<=rva<vrva+max(vsz,rsz): return rptr+(rva-vrva)
        return None
    i=d.find(b'BSJB'); md=d[i:]; base=i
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
    HFM=lambda:cdd([4,8],1); HDS=lambda:cdd([2,6,20],2); MF=lambda:cdd([4,6],1); HS=lambda:cdd([20,23],1)
    MDOR=lambda:cdd([6,10],1); CAT=lambda:cdd([6,10],3); IMPL=lambda:cdd([38,35,39],2); RESCOPE=RS; TOMD=lambda:cdd([2,6],1)
    HCA=lambda:cdd([2,4,1,8,9,10,0,3,5,6,7,20,21,17,26,27,23,32,33,35,38,40],5)
    def cols(t):
        return {0x00:[2,sidx,gidx,gidx,gidx],0x01:[RS(),sidx,sidx],0x02:[4,sidx,sidx,TDR(),rid(0x04),rid(0x06)],
        0x03:[rid(0x04)],0x04:[2,sidx,bidx],0x05:[rid(0x06)],0x06:[4,2,2,sidx,bidx,rid(0x08)],
        0x07:[rid(0x08)],0x08:[2,2,sidx],0x09:[rid(0x02),TDR()],0x0A:[MRP(),sidx,bidx],0x0B:[2,HC(),bidx],
        0x0C:[HCA(),CAT(),bidx],0x0D:[HFM(),bidx],0x0E:[2,HDS(),bidx],0x0F:[2,rid(0x02)],
        0x10:[2,2,2,2,sidx,rid(0x04)],0x11:[rid(0x02),MF(),bidx],0x12:[4,rid(0x06),MDOR()],
        0x13:[rid(0x02)],0x14:[2,sidx,TDR()],0x15:[HS(),rid(0x14)],0x16:[rid(0x02),rid(0x06)],
        0x17:[TDR(),bidx],0x18:[MDOR(),MDOR()],0x19:[rid(0x06),MDOR()],0x1A:[sidx],
        0x1B:[bidx],0x1C:[rid(0x26),rid(0x1A)],0x1D:[4,rid(0x04)]}.get(t,[0])
    def rs(t): return sum(cols(t))
    toff={}; cur=p
    for t in sorted(pres): toff[t]=cur; cur+=rs(t)*rc(t)
    def col(t,ci,r): c=cols(t); o=toff[t]+r*rs(t)+sum(c[:ci]); s=c[ci]; return struct.unpack_from('<H' if s==2 else '<I',T,o)[0]
    def gs(x): e=S.index(b'\0',x); return S[x:e].decode('utf-8','replace')
    # find type, its method range
    nm_meth=rc(0x06)
    for r in range(1,rc(0x02)+1):
        if gs(col(0x02,1,r-1))!=typ: continue
        ms=col(0x02,5,r-1); me=col(0x02,5,r) if r<rc(0x02) else nm_meth+1
        for mi in range(ms,me):
            mn=gs(col(0x06,3,mi-1))
            if mnames and mn not in mnames: continue
            rva=col(0x06,0,mi-1)
            if rva==0: print(f"-- {mn}: abstract"); continue
            fo=rva2off(rva); b0=d[fo]
            if (b0&3)==2: hsz=1; codesz=b0>>2
            else: codesz=struct.unpack_from('<I',d,fo+4)[0]; hsz=12
            il=d[fo+hsz:fo+hsz+codesz]
            print(f"== {typ}::{mn}  (IL {codesz} bytes) ==")
            print(il.hex())
    # also dump FieldRVA blobs sizes
main(*sys.argv[1:])
