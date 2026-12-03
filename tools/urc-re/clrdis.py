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
US=md[st['#US'][0]:][:st['#US'][1]] if '#US' in st else b''
B=md[st['#Blob'][0]:][:st['#Blob'][1]]
heap=T[6]; valid=struct.unpack_from('<Q',T,8)[0]; p=24; pres=[b for b in range(64) if (valid>>b)&1]; rows={}
for b in pres: rows[b]=struct.unpack_from('<I',T,p)[0]; p+=4
def rc(t): return rows.get(t,0)
sidx=4 if heap&1 else 2; gidx=4 if heap&2 else 2; bidx=4 if heap&4 else 2
def rid(t): return 4 if rc(t)>=65536 else 2
def cdd(ts,tb): return 4 if max((rc(t) for t in ts),default=0)>=(1<<(16-tb)) else 2
TDR=lambda:cdd([2,1,27],2); RS=lambda:cdd([0,26,35,1],2); MRP=lambda:cdd([2,1,26,6,27],3); HC=lambda:cdd([4,8,23],2)
HFM=lambda:cdd([4,8],1); HDS=lambda:cdd([2,6,32],2); MF=lambda:cdd([4,6],1); HS=lambda:cdd([20,23],1)
MDOR=lambda:cdd([6,10],1); CAT=lambda:cdd([6,10],3)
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
def rsz(t): return sum(cols(t))
toff={}; cur=p
for t in sorted(pres): toff[t]=cur; cur+=rsz(t)*rc(t)
def col(t,ci,r): c=cols(t); o=toff[t]+r*rsz(t)+sum(c[:ci]); s=c[ci]; return struct.unpack_from('<H' if s==2 else '<I',T,o)[0]
def gs(x):
    if x==0: return ''
    e=S.index(b'\0',x); return S[x:e].decode('utf-8','replace')
def fieldname(r): return gs(col(0x04,1,r-1))
def methname(r): return gs(col(0x06,3,r-1))
def typename(r): return gs(col(0x02,1,r-1))
def typerefname(r): return gs(col(0x01,1,r-1))
def memberref(r):
    nm=gs(col(0x0A,1,r-1)); par=col(0x0A,0,r-1); tag=par&7; ri=par>>3
    pn='?'
    if tag==0 and ri<=rc(0x02): pn=typename(ri)
    elif tag==1 and ri<=rc(0x01): pn=typerefname(ri)
    return pn+'::'+nm
def resolve(tok):
    tb=tok>>24; r=tok&0xFFFFFF
    if tb==0x06: return 'M:'+methname(r)
    if tb==0x0A: return 'MR:'+memberref(r)
    if tb==0x04: return 'F:'+fieldname(r)
    if tb==0x01: return 'T:'+typerefname(r)
    if tb==0x02: return 'T:'+typename(r)
    if tb==0x70:  # userstring
        o=r; l=US[o]; o2=o+1
        if l&0x80: l=((l&0x7f)<<8)|US[o+1]; o2=o+2
        return 'S:"'+US[o2:o2+l-1].decode('utf-16-le','replace')+'"'
    return hex(tok)
# opcode tables
OPS={0x00:'nop',0x01:'break',0x02:'ldarg.0',0x03:'ldarg.1',0x04:'ldarg.2',0x05:'ldarg.3',
0x06:'ldloc.0',0x07:'ldloc.1',0x08:'ldloc.2',0x09:'ldloc.3',0x0a:'stloc.0',0x0b:'stloc.1',0x0c:'stloc.2',0x0d:'stloc.3',
0x0e:('ldarg.s',1),0x0f:('ldarga.s',1),0x10:('starg.s',1),0x11:('ldloc.s',1),0x12:('ldloca.s',1),0x13:('stloc.s',1),
0x14:'ldnull',0x15:'ldc.i4.m1',0x16:'ldc.i4.0',0x17:'ldc.i4.1',0x18:'ldc.i4.2',0x19:'ldc.i4.3',0x1a:'ldc.i4.4',0x1b:'ldc.i4.5',0x1c:'ldc.i4.6',0x1d:'ldc.i4.7',0x1e:'ldc.i4.8',
0x1f:('ldc.i4.s',1),0x20:('ldc.i4',4),0x21:('ldc.i8',8),0x22:('ldc.r4',4),0x23:('ldc.r8',8),
0x25:'dup',0x26:'pop',0x28:('call',4,'t'),0x29:('calli',4),0x2a:'ret',
0x2b:('br.s',1,'b'),0x2c:('brfalse.s',1,'b'),0x2d:('brtrue.s',1,'b'),0x2e:('beq.s',1,'b'),0x2f:('bge.s',1,'b'),0x30:('bgt.s',1,'b'),0x31:('ble.s',1,'b'),0x32:('blt.s',1,'b'),0x33:('bne.un.s',1,'b'),0x34:('bge.un.s',1,'b'),0x35:('bgt.un.s',1,'b'),0x36:('ble.un.s',1,'b'),0x37:('blt.un.s',1,'b'),
0x38:('br',4,'b'),0x39:('brfalse',4,'b'),0x3a:('brtrue',4,'b'),0x3b:('beq',4,'b'),0x3c:('bge',4,'b'),0x3d:('bgt',4,'b'),0x3e:('ble',4,'b'),0x3f:('blt',4,'b'),0x40:('bne.un',4,'b'),
0x45:('switch','sw'),0x4a:'ldind.u2',0x51:'stind.ref',0x52:'stind.i1',0x54:'stind.i4',
0x58:'add',0x59:'sub',0x5a:'mul',0x5b:'div',0x5f:'and',0x60:'or',0x62:'shl',0x63:'shr',0x65:'neg',0x66:'not',
0x69:'conv.i4',0x6a:'conv.i8',0x6f:('callvirt',4,'t'),0x72:('ldstr',4,'t'),0x73:('newobj',4,'t'),0x74:('castclass',4,'t'),0x75:('isinst',4,'t'),
0x7b:('ldfld',4,'t'),0x7c:('ldflda',4,'t'),0x7d:('stfld',4,'t'),0x7e:('ldsfld',4,'t'),0x80:('stsfld',4,'t'),
0x8c:('box',4,'t'),0x8d:('newarr',4,'t'),0x8e:'ldlen',0x91:'ldelem.u1',0x9a:'ldelem.ref',0xa2:'stelem.ref',0xa5:('unbox.any',4,'t'),
0xd0:('ldtoken',4,'t'),0xdd:('leave',4,'b'),0xde:('leave.s',1,'b'),0x20:('ldc.i4',4)}
OPS2={0x01:'ceq',0x02:'cgt',0x04:'clt',0x09:('ldarg.s',2),0x0b:('ldloc',2),0x0c:('ldloca',2),0x0e:('starg',2),0x1e:'readonly.'}
def disasm(il):
    out=[]; pos=0
    while pos<len(il):
        st0=pos; op=il[pos]; pos+=1
        if op==0xfe:
            op2=il[pos]; pos+=1; info=OPS2.get(op2,'fe%02x'%op2)
            if isinstance(info,tuple): nm,sz=info[0],info[1]; val=int.from_bytes(il[pos:pos+sz],'little'); pos+=sz; out.append((st0,nm+' '+str(val)))
            else: out.append((st0,info))
            continue
        info=OPS.get(op)
        if info is None: out.append((st0,'op%02x'%op)); continue
        if isinstance(info,str): out.append((st0,info)); continue
        nm=info[0]; sz=info[1]
        if sz=='sw':
            n=struct.unpack_from('<I',il,pos)[0]; pos+=4; tgts=[]
            for k in range(n): tgts.append(struct.unpack_from('<i',il,pos)[0]); pos+=4
            base=pos; out.append((st0,'switch ->['+','.join(str(base+t) for t in tgts)+']')); continue
        raw=il[pos:pos+sz]; pos+=sz
        if len(info)>2 and info[2]=='t':
            tok=struct.unpack_from('<I',raw,0)[0]; out.append((st0,nm+' '+resolve(tok)))
        elif len(info)>2 and info[2]=='b':
            disp=int.from_bytes(raw,'little',signed=True); out.append((st0,nm+' ->'+str(pos+disp)))
        else:
            v=int.from_bytes(raw,'little',signed=(sz in(1,4,8))); out.append((st0,nm+' '+str(v)))
    return out
def method_il(typ,mn):
    nm_meth=rc(0x06)
    for r in range(1,rc(0x02)+1):
        if typename(r)!=typ: continue
        ms=col(0x02,5,r-1); me=col(0x02,5,r) if r<rc(0x02) else nm_meth+1
        for mi in range(ms,me):
            if methname(mi)!=mn: continue
            rva=col(0x06,0,mi-1)
            if rva==0: return None
            fo=rva2off(rva); b0=d[fo]
            if (b0&3)==2: hsz=1; csz=b0>>2
            else: csz=struct.unpack_from('<I',d,fo+4)[0]; hsz=12
            return d[fo+hsz:fo+hsz+csz]
    return None
typ=sys.argv[2]; mn=sys.argv[3]
il=method_il(typ,mn)
if il is None: print("not found / abstract")
else:
    for off_,txt in disasm(il): print("  L%04x: %s"%(off_,txt))
