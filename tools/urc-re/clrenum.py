import sys,struct

def main(path):
    d=open(path,'rb').read()
    i=d.find(b'BSJB')
    if i<0: print("no metadata"); return
    md=d[i:]
    # metadata root
    ver_len=struct.unpack_from('<I',md,12)[0]
    off=16+((ver_len+3)&~3)
    off+=2  # flags
    nstreams=struct.unpack_from('<H',md,off)[0]; off+=2
    streams={}
    for _ in range(nstreams):
        so,ss=struct.unpack_from('<II',md,off); off+=8
        # name null-terminated, padded to 4
        e=md.index(b'\0',off)
        name=md[off:e].decode()
        ln=e-off+1; ln=(ln+3)&~3
        off+=ln
        streams[name]=(so,ss)
    tilde=md[streams['#~'][0]:streams['#~'][0]+streams['#~'][1]]
    strings=md[streams['#Strings'][0]:streams['#Strings'][0]+streams['#Strings'][1]]
    blob=md[streams['#Blob'][0]:streams['#Blob'][0]+streams['#Blob'][1]]
    # #~ header
    heap=tilde[6]
    valid=struct.unpack_from('<Q',tilde,8)[0]
    p=24
    present=[b for b in range(64) if (valid>>b)&1]
    rows={}
    for b in present:
        rows[b]=struct.unpack_from('<I',tilde,p)[0]; p+=4
    def rc(t): return rows.get(t,0)
    sidx=4 if heap&1 else 2
    gidx=4 if heap&2 else 2
    bidx=4 if heap&4 else 2
    def ridsize(t): return 4 if rc(t)>=65536 else 2
    def coded(tables,tagbits):
        mx=max((rc(t) for t in tables),default=0)
        return 4 if mx >= (1<<(16-tagbits)) else 2
    TypeDefOrRef=lambda:coded([2,1,27],2)
    ResolutionScope=lambda:coded([0,26,35,1],2)
    MemberRefParent=lambda:coded([2,1,26,6,27],3)
    HasConstant=lambda:coded([4,8,23],2)
    # schemas for tables 0..0x0B (column byte-sizes)
    def cols(t):
        if t==0x00: return [2,sidx,gidx,gidx,gidx]
        if t==0x01: return [ResolutionScope(),sidx,sidx]
        if t==0x02: return [4,sidx,sidx,TypeDefOrRef(),ridsize(0x04),ridsize(0x06)]
        if t==0x03: return [ridsize(0x04)]
        if t==0x04: return [2,sidx,bidx]           # Field: Flags,Name,Sig
        if t==0x05: return [ridsize(0x06)]
        if t==0x06: return [4,2,2,sidx,bidx,ridsize(0x08)]
        if t==0x07: return [ridsize(0x08)]
        if t==0x08: return [2,2,sidx]
        if t==0x09: return [ridsize(0x02),TypeDefOrRef()]
        if t==0x0A: return [MemberRefParent(),sidx,bidx]
        if t==0x0B: return [2,HasConstant(),bidx]  # Constant: Type+pad(2),Parent,Value
        return None
    def rowsize(t):
        c=cols(t)
        return sum(c) if c else 0
    # offsets of each present table
    toff={}
    cur=p
    for t in sorted(present):
        toff[t]=cur
        cur+=rowsize(t)*rc(t)
    def readcol(base,colsizes,ci,rowidx,rsize):
        o=base+rowidx*rsize+sum(colsizes[:ci])
        s=colsizes[ci]
        if s==2: return struct.unpack_from('<H',tilde,o)[0]
        return struct.unpack_from('<I',tilde,o)[0]
    def getstr(idx):
        e=strings.index(b'\0',idx); return strings[idx:e].decode('utf-8','replace')
    # Field names
    fc=cols(0x04); frs=rowsize(0x04); fbase=toff.get(0x04)
    def fieldname(rid):  # 1-based
        return getstr(readcol(fbase,fc,1,rid-1,frs))
    # Constant table
    cc=cols(0x0B); crs=rowsize(0x0B); cbase=toff.get(0x0B)
    out={}
    for r in range(rc(0x0B)):
        o=cbase+r*crs
        typ=tilde[o]
        parent=readcol(cbase,cc,1,r,crs)
        valoff=readcol(cbase,cc,2,r,crs)
        tag=parent&0x3; ridx=parent>>2
        if tag!=0: continue   # 0=Field
        # blob value
        bo=valoff
        l=blob[bo]; bo+=1
        if l&0x80:
            if l&0x40:
                l=struct.unpack_from('>I',blob,valoff)[0]&0x1FFFFFFF; bo=valoff+4
            else:
                l=struct.unpack_from('>H',blob,valoff)[0]&0x3FFF; bo=valoff+2
        raw=blob[bo:bo+l]
        val=None
        if typ in (0x08,0x09) and len(raw)>=4: val=struct.unpack('<i',raw[:4])[0]   # I4/U4
        elif typ in (0x06,0x07) and len(raw)>=2: val=struct.unpack('<h',raw[:2])[0] # I2/U2
        if val is None: continue
        try: nm=fieldname(ridx)
        except: continue
        out[nm]=val
    # filter
    q=[s.lower() for s in sys.argv[2:]] or ['dali','telegram','pincode','unixtime','pushbutton','ledping','relay','sensor']
    for nm in sorted(out, key=lambda k:out[k]):
        low=nm.lower()
        if any(x in low for x in q):
            print(f"{out[nm]:6d}  0x{out[nm]&0xffff:04x}  {nm}")

main(sys.argv[1])
