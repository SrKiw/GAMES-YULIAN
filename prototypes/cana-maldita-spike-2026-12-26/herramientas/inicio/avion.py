# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
# The plane, head on and from below, through the same lens. Windows, burns and engine mouths stay transparent
from comun import *
v,u=np.mgrid[0:H,0:W].astype(float); px,py=plano(u+.5,v+.5)
CAM=5.2; FOC=158*(CAM-1.2); d=np.stack([(px-320)/FOC,(py-112)/FOC,np.ones((H,W))],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); o=np.array([0,0,-CAM])
a=np.array([.0,.30,-1.]); a/=np.linalg.norm(a); arr0=np.array([.03,-1.,0]); arriba=arr0-a*(arr0@a); arriba/=np.linalg.norm(arriba); lado=np.cross(a,arriba); lado*=np.sign(lado[0]); p0=a*1.0
def campos(p): q=p-p0; s=-(q@a); hun=.20*np.clip(1-s/1.9,0,1)**2; x=q@lado; y=q@arriba+hun; return s,x,y
perfil=lambda s:np.sqrt(np.clip(1-np.clip(1-s/1.9,0,1)**2.3,0,1))
def caja(x,y,z,b): qx,qy,qz=np.abs(x)-b[0],np.abs(y)-b[1],np.abs(z)-b[2]; return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)
MOT=((2.35,-.72,2.55),(4.3,-.50,3.5))
def partes(p):
    s,x,y=campos(p); r=np.hypot(x,y); cu=np.maximum((r-perfil(s))*.7,np.maximum(-s,(s-9)*.7))
    ax=np.abs(x); ala=caja(x,y+.52-.10*ax,s-(3.6+.42*ax),(7.5,.07+.05*np.clip(1-ax/5,0,1),.85-.07*np.clip(ax,0,7)))*.75
    mo=np.full(s.shape,9.)
    for mx_,my_,ms in MOT: rr=np.hypot(ax-mx_,y-my_); dz=np.abs(s-ms-.55)-.62; anillo=np.maximum(np.maximum(rr-(.40-.10*np.clip((s-ms)/1.2,0,1)),dz),-np.maximum(rr-.31,s-ms-.45)); mo=np.minimum(mo,anillo*.8); mo=np.minimum(mo,caja(ax-mx_,y-(my_+.40),s-ms-.9,(.05,.2,.4))*.8)
    return cu,ala,mo,s,x,y
def sdf(p): c,al,m,*_=partes(p); return np.minimum(np.minimum(c,al),m)
t=np.full((H,W),CAM-2.3); viva=np.ones((H,W),bool)
for i in range(120): e=sdf(o+d*t[...,None]); t=np.where(viva,t+e*.8,t); viva&=t<20
p=o+d*t[...,None]; dio=(sdf(p)<.02)&(t<20); h=.012; n=np.stack([sdf(p+np.eye(3)[i]*h)-sdf(p-np.eye(3)[i]*h) for i in range(3)],-1); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
cu,al,mo,s,x,y=partes(p); fus=(cu<=al)&(cu<=mo); mot=(mo<cu)&(mo<al); g=np.degrees(np.arctan2(x,y)); G2=np.abs(g); r=np.hypot(x,y)
f1=np.array([0,.93,-.30]); f1/=np.linalg.norm(f1); cal=n@f1+.45*np.abs(n[...,0])*(n[...,1]>-.35); fri=n@np.array([0,-.86,-.5]); mu=ruido(H,W,30,8,4); man=ruido(H,W,14,9,3)
out=np.zeros((H,W,4)); pinta(out,dio,'noche',np.zeros((H,W)))
pinta(out,dio&(cal>.20),'fuego',np.clip((cal-.10)*.72+(mu-.5)*.9,0,.86)); pinta(out,dio&(cal<=.20)&(fri>.25),'noche',np.clip((fri-.2)*.85+(mu-.5)*.9,0,.8)); ink=[*hx('#0c0820'),255]
sut=fus&((np.abs(s-.09)<.007)|(np.abs(s-1.9)<.02)|(np.abs(s-2.8)<.03)); 
for q in (-150,-120,-95,95,120,150): sut|=fus&(np.abs(g-q)<1.2)&(s>.35)
ala=(al<cu)&(al<mo); sut|=ala&((np.abs((np.abs(x)*1.4)%1-.5)<.03)|(np.abs(s-(3.6+.42*np.abs(x))-.35)<.03)); out[dio&sut]=ink; out[dio&(man>.63)&(s>.5),:3]=ink[:3]
cab=dio&fus&(s>.30)&(s<.80-.0016*G2)&(G2<80); po=np.zeros((H,W),bool)
for q in (0,27,54): po|=np.abs(G2-q)<2.2
po|=(np.abs(s-.30)<.02)|(np.abs(s-(.80-.0016*G2))<.035)|(np.abs(G2-80)<3); hueco=cab&~po; out[dio&fus&(s>.255)&(s<.89-.0016*G2)&(G2<88)&~hueco]=ink
boca=np.zeros((H,W),bool)
for mx_,my_,ms in MOT: rr=np.hypot(np.abs(x)-mx_,y-my_); an=np.degrees(np.arctan2(np.abs(x)-mx_,y-my_)); dn=mot&dio&(rr<.33)&(s>ms+.02); boca|=dn&(rr>.09)&(np.abs((an%36)-18)<11)|(dn&(rr<.05)); out[dn&~boca]=ink
rot=dio&(ruido(H,W,26,23,4)>.61)&(ala|(fus&(s>1.2))); out[nd.binary_dilation(rot,iterations=2)&dio]=ink; cos=rot&(np.abs((np.abs(x)*3)%1-.5)<.12); nada=(hueco|boca|rot)&~cos; out[nada]=0; out[cos]=ink
out[dio&~np.roll(dio,1,0)]=[*hx('#8f9bff'),255]; out[dio&~np.roll(dio,-1,0)&~nada]=[*hx('#ff8a1f'),255]; out[nd.binary_dilation(dio)&~dio]=ink
guarda(out,'inicio-avion'); q=np.zeros((H,W,4)); q[nada]=255; guarda(q,'inicio-hueco'); np.save('dio.npy',dio)
