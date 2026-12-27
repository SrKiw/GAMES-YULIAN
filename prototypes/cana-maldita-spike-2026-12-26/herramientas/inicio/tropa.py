# PROTOTYPE - NOT FOR PRODUCTION
# Question: ¿Es divertido masacrar una horda frenética con los controles de League of Legends en un cañaveral dominicano maldito?
# Date: 2026-12-27
# The four of them, cut out of their illustrations and bent by the lens: Aguesto in the middle and close, the others at his sides
from comun import *
import json
K=8; C2={}
for r in ['abrigo','piel','verde','violeta','azul','oro','hueso']:
    for i,c in enumerate(R[r]):
        if i and tuple(hx(c)) not in C2: C2[tuple(hx(c))]=(r,i)
FAM=['negro','abrigo','piel','verde','violeta','azul','oro','hueso']
# where he stands (X), how low his feet, how tall in the world, how much the boots grow; then the wind: from, to, dots, calm axis
DONDE={'aguesto':(-4,-24,306,.62,(.45,.89,8,.52)),'masa':(-176,-15,268,.30,(.36,.88,6,.50)),'rudecindo':(168,-15,262,.30,(.42,.80,10,.30)),'guru':(-318,6,262,.14,(.55,.88,6,.55))}
v,u=np.mgrid[0:H,0:W].astype(float); MX,MH=mundo(u+.5,v+.5); dat={}
for n,(X0,F0,ALT,GR,(a,b,amp,ej)) in DONDE.items():
    im=np.asarray(Image.open(G+f'arte/{n}.png').convert('RGB').resize((324,576),Image.NEAREST)).astype(int)
    crema=(im==hx('#fff1cf')).all(-1); m=nd.binary_closing(crema,iterations=2); lab,_=nd.label(~m); borde=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])); fuera=np.isin(lab,list(borde))&~m
    dentro=nd.binary_erosion(~fuera,iterations=2); lab,k=nd.label(dentro); dentro=lab==(1+np.argmax(nd.sum(dentro,lab,range(1,k+1))))
    luna=np.zeros(m.shape,bool)
    for c in ['#3a2590','#8a45b8','#e0689a','#ffb27a','#ffe9b8','#1f1452']: luna|=(im==hx(c)).all(-1)
    hu=nd.uniform_filter(luna.astype(float),7)>.55; dentro&=~(nd.binary_dilation(nd.binary_opening(hu,iterations=2),iterations=2)&(luna|(nd.uniform_filter(luna.astype(float),3)>.45)))
    if n in('aguesto','masa'): dentro[int(576*.945):]=False
    cl=np.zeros(im.shape[:2],int); tono=np.zeros(im.shape[:2])
    for c,(r,i) in C2.items(): q=(im==np.array(c)).all(-1); cl[q]=FAM.index(r); tono[q]=i/4
    ys,xs=np.where(dentro); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; pie=dentro[y1-70:y1]; ejeX=np.where(pie)[1].mean() if n!='rudecindo' else (x0+x1)/2-10
    esc=(y1-y0)/ALT; fy=1-(MH-F0)/ALT; crece=1+GR*(np.clip(fy,0,1)-.5) # the boots are nearer than the head
    XX=(MX-X0)/crece; e=np.clip(esc*1.35,1.3,3); f_=lambda A:nd.uniform_filter(A.astype(float),e)
    capas=[f_((cl==i)&dentro) for i in range(8)]; tn=[f_(np.where(cl==i,tono,0)) for i in range(8)]; sil=f_(dentro); fr=[]
    for k in range(K):
        ang=2*np.pi*k/K; fx=(ejeX+XX*esc-x0)/(x1-x0); pes=np.clip((fy-a)/(b-a),0,1)**1.4*np.clip(np.abs(fx-ej)/.32,0,1)*(fy<b+.03)
        if n=='rudecindo': pes=np.clip((fy-a)/(b-a),0,1)**1.2*np.clip((fx-.52)/.3,0,1)*(1-np.clip((fy-.64)/.06,0,1)*(fx<.78))
        sx=ejeX+(XX-amp*pes*(.45+np.sin(ang-fy*9))*.8)*esc; sy=y0+(fy*ALT-pes*np.cos(ang-fx*5)*1.6)*esc; g=lambda A:nd.map_coordinates(A,[sy,sx],order=1,cval=0)
        mas=g(sil)>.5; den=np.stack([g(q) for q in capas]); den[0]*=.8; c=den.argmax(0); t=np.stack([g(tn[i])/np.maximum(den[i],.02) for i in range(8)]); t=np.take_along_axis(t,c[None],0)[0]
        o=np.zeros((H,W,4)); pinta(o,mas,'noche',np.zeros((H,W)))
        for i in range(1,8): pinta(o,mas&(c==i),FAM[i],np.clip(t+.03*(FAM[i]!='abrigo'),0,1))
        # the fire is behind the middle: whoever stands at the side is lit from there
        d=np.sign(CX0-(CX0+X0)) if n!='aguesto' else 0; osc=c==0; der=mas&~np.roll(mas,-1,1); izq=mas&~np.roll(mas,1,1); arr=mas&~np.roll(mas,1,0)
        cal,fri=(der,izq) if d>0 else (izq,der) if d<0 else (der|izq,arr)
        o[(fri|arr)&osc&~cal]=[*hx('#5a3fc4'),255]; o[cal&osc]=[*hx('#ff8a1f'),255]
        fu=nd.binary_dilation(mas)&~mas; o[fu]=[*hx('#0c0820'),255]; fr.append(o)
    al=np.any([q[...,3]>0 for q in fr],0); ys,xs=np.where(al); Y0,Y1,X0_,X1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    guarda(np.concatenate([q[Y0:Y1,X0_:X1] for q in fr],1),'inicio-'+n); dat[n]=[int(X0_),int(Y0),int(X1-X0_),int(Y1-Y0)]; print(n,dat[n])
json.dump(dat,open('tropa.json','w'))
