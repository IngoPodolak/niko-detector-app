import sys,struct
def main(path,typename):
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
    def cols(t): return {0x00:[2,sidx,gidx,gidx,gidx],0x01:[RS(),sidx,sidx],0x02:[4,sidx,sidx,TDR(),rid(0x04),rid(0x06)],0x04:[2,sidx,bidx],0x06:[4,2,2,sidx,bidx,rid(0x08)],0x08:[2,2,sidx],0x09:[rid(0x02),TDR()],0x0A:[MRP(),sidx,bidx],0x0B:[2,HC(),bidx]}.get(t,[0])
    def rs(t): c=cols(t); return sum(c)
    toff={}; cur=p
    for t in sorted(pres): toff[t]=cur; cur+=rs(t)*rc(t)
    def col(t,ci,r): c=cols(t); o=toff[t]+r*rs(t)+sum(c[:ci]); s=c[ci]; return struct.unpack_from('<H' if s==2 else '<I',T,o)[0]
    def gs(x): e=S.index(b'\0',x); return S[x:e].decode('utf-8','replace')
    # constants: Field -> value
    cvals={}
    for r in range(rc(0x0B)):
        o=toff[0x0B]+r*rs(0x0B); typ=T[o]; parent=col(0x0B,1,r); valoff=col(0x0B,2,r)
        if parent&3!=0: continue
        fr=parent>>2
        l=B[valoff]; bo=valoff+1
        raw=B[bo:bo+l]
        v=None
        if typ in(0x08,0x09) and len(raw)>=4: v=struct.unpack('<i',raw[:4])[0]
        elif typ in(0x06,0x07) and len(raw)>=2: v=struct.unpack('<h',raw[:2])[0]
        elif typ in(0x04,0x05) and len(raw)>=1: v=raw[0]
        if v is not None: cvals[fr]=v
    nf=rc(0x04)
    for r in range(rc(0x02)):
        if gs(col(0x02,1,r))!=typename: continue
        fs=col(0x02,4,r); fe=col(0x02,4,r+1) if r+1<rc(0x02) else nf+1
        for fi in range(fs,fe):
            fl=col(0x04,0,fi-1); fn=gs(col(0x04,1,fi-1))
            if not (fl&0x10): continue
            print(f"  {cvals.get(fi,'?'):>3}  {fn}")
main(sys.argv[1],sys.argv[2])
