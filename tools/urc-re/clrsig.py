import sys,struct
ET={0x02:'bool',0x04:'i1',0x05:'u1',0x06:'i2',0x07:'u2',0x08:'i4',0x09:'u4',0x0a:'i8',0x0b:'u8',0x0c:'r4',0x0d:'r8',0x0e:'str',0x1c:'obj'}
def main(path,*names):
    d=open(path,'rb').read(); i=d.find(b'BSJB'); md=d[i:]
    vl=struct.unpack_from('<I',md,12)[0]; off=16+((vl+3)&~3)+2
    ns=struct.unpack_from('<H',md,off)[0]; off+=2; st={}
    for _ in range(ns):
        so,ss=struct.unpack_from('<II',md,off); off+=8
        e=md.index(b'\0',off); nm=md[off:e].decode(); off+=(e-off+1+3)&~3; st[nm]=(so,ss)
    T=md[st['#~'][0]:][:st['#~'][1]]; S=md[st['#Strings'][0]:][:st['#Strings'][1]]; B=md[st['#Blob'][0]:][:st['#Blob'][1]]
    heap=T[6]; valid=struct.unpack_from('<Q',T,8)[0]; p=24; pres=[b for b in range(64) if (valid>>b)&1]; rows={}
    for b in pres: rows[b]=struct.unpack_from('<I',T,p)[0]; p+=4
    def rc(t): return rows.get(t,0)
    sidx=4 if heap&1 else 2; gidx=4 if heap&2 else 2; bidx=4 if heap&4 else 2
    def rid(t): return 4 if rc(t)>=65536 else 2
    def cd(ts,tb): return 4 if max((rc(t) for t in ts),default=0)>=(1<<(16-tb)) else 2
    TDR=lambda:cd([2,1,27],2); RS=lambda:cd([0,26,35,1],2); MRP=lambda:cd([2,1,26,6,27],3); HC=lambda:cd([4,8,23],2)
    def cols(t): return {0x00:[2,sidx,gidx,gidx,gidx],0x01:[RS(),sidx,sidx],0x02:[4,sidx,sidx,TDR(),rid(0x04),rid(0x06)],0x03:[rid(0x04)],0x04:[2,sidx,bidx],0x05:[rid(0x06)],0x06:[4,2,2,sidx,bidx,rid(0x08)],0x07:[rid(0x08)],0x08:[2,2,sidx],0x09:[rid(0x02),TDR()],0x0A:[MRP(),sidx,bidx],0x0B:[2,HC(),bidx]}.get(t)
    def rs(t): c=cols(t); return sum(c) if c else 0
    toff={}; cur=p
    for t in sorted(pres): toff[t]=cur; cur+=rs(t)*rc(t)
    def col(t,ci,r): c=cols(t); o=toff[t]+r*rs(t)+sum(c[:ci]); s=c[ci]; return struct.unpack_from('<H' if s==2 else '<I',T,o)[0]
    def gs(x): e=S.index(b'\0',x); return S[x:e].decode('utf-8','replace')
    def blobval(x):
        l=B[x]; o=x+1
        if l&0x80:
            if l&0x40: l=struct.unpack_from('>I',B,x)[0]&0x1FFFFFFF; o=x+4
            else: l=struct.unpack_from('>H',B,x)[0]&0x3FFF; o=x+2
        return B[o:o+l]
    def fieldtype(sig):
        b=blobval(sig)  # 0x06 then type
        if len(b)<2: return '?'
        return ET.get(b[1],hex(b[1]))
    nf=rc(0x04)
    for r in range(rc(0x02)):
        tn=gs(col(0x02,1,r))
        if tn not in names: continue
        fs=col(0x02,4,r); fe=col(0x02,4,r+1) if r+1<rc(0x02) else nf+1
        print(f"=== {tn} ===")
        for fi in range(fs,fe):
            fl=col(0x04,0,fi-1); fn=gs(col(0x04,1,fi-1)); sg=col(0x04,2,fi-1)
            if fl&0x10 or fl&0x40: continue
            print(f"   {fn:22s} {fieldtype(sg)}")
main(sys.argv[1],*sys.argv[2:])
