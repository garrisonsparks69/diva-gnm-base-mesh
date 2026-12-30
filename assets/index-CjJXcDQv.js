(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const lu=1112362567;function fa(i,t,e,n,s){const r=i*i+t*t+e*e;if(r<1e-16){n[s]=1,n[s+1]=0,n[s+2]=0,n[s+3]=0,n[s+4]=1,n[s+5]=0,n[s+6]=0,n[s+7]=0,n[s+8]=1;return}const a=Math.sqrt(r),o=1/a,c=i*o,l=t*o,h=e*o,u=Math.sin(a),d=1-Math.cos(a);n[s]=1+d*(c*c-1),n[s+1]=-u*h+d*c*l,n[s+2]=u*l+d*c*h,n[s+3]=u*h+d*l*c,n[s+4]=1+d*(l*l-1),n[s+5]=-u*c+d*l*h,n[s+6]=-u*l+d*h*c,n[s+7]=u*c+d*h*l,n[s+8]=1+d*(h*h-1)}function Tl(i,t,e,n,s,r){const a=i[t],o=i[t+1],c=i[t+2],l=i[t+3],h=i[t+4],u=i[t+5],d=i[t+6],p=i[t+7],m=i[t+8],_=e[n],g=e[n+1],f=e[n+2],M=e[n+3],b=e[n+4],w=e[n+5],v=e[n+6],T=e[n+7],A=e[n+8];s[r]=a*_+o*M+c*v,s[r+1]=a*g+o*b+c*T,s[r+2]=a*f+o*w+c*A,s[r+3]=l*_+h*M+u*v,s[r+4]=l*g+h*b+u*T,s[r+5]=l*f+h*w+u*A,s[r+6]=d*_+p*M+m*v,s[r+7]=d*g+p*b+m*T,s[r+8]=d*f+p*w+m*A}function cu(i,t,e,n,s,r){const a=.25*(i*i+t*t+e*e);let o,c;if(a<=1e-5)o=1-a*(.5-a/24),c=.5*(1-a*(1/6-a/120));else{const h=Math.sqrt(a);o=Math.cos(h),c=.5*Math.sin(h)/h}let l=c*(i*n+t*s+e*r);return o<0&&(l=-l),2*Math.atan2(l,Math.abs(o))}async function hu(i){const t=new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"));return new Response(t).arrayBuffer()}async function uu(i,t){const e=await fetch(i);if(!e.ok)throw new Error(`Failed to fetch GNM Body model (${e.status})`);let n;const s=Number(e.headers.get("content-length"))||0;if(e.body&&t){const c=e.body.getReader(),l=[];let h=0;for(;;){const{done:p,value:m}=await c.read();if(p)break;l.push(m),h+=m.byteLength;const _=s>0?Math.min(.85,h/s*.85):.4;t(_,`Downloading model (${(h/1048576).toFixed(1)} MB)`)}const u=new Uint8Array(h);let d=0;for(const p of l)u.set(p,d),d+=p.byteLength;n=u.buffer}else n=await e.arrayBuffer();const r=new Uint8Array(n,0,4),a=r[0]===31&&r[1]===139;let o=n;return a&&(t&&t(.9,"Decompressing GNM Body weights..."),o=await hu(n)),t&&t(.96,"Initializing 37k-quad solver & sculpt engine..."),new du(o)}class du{constructor(t){const e=new DataView(t);if(e.getUint32(0,!0)!==lu)throw new Error("Invalid GNM Body binary bundle magic header");const s=e.getUint32(4,!0),r=new Uint8Array(t,8,s),a=JSON.parse(new TextDecoder("utf-8").decode(r)),o=8+s;this.header=a,this.numVertices=a.numVertices,this.numQuads=a.numQuads,this.numUvCoords=a.numUvCoords,this.numControlJoints=a.numControlJoints,this.numDeformationJoints=a.numDeformationJoints,this.numIdentity=a.identityMeta.length,this.fullIdentityDim=a.fullIdentityDim,this.jointNames=a.jointNames,this.jointMap=Object.create(null);for(let m=0;m<this.jointNames.length;m++)this.jointMap[this.jointNames[m]]=m;this.jointParents=Int32Array.from(a.jointParentIndices),this.rigCtrlIdx=Int32Array.from(a.rigControlJointIndices),this.rigTwistDrv=Int32Array.from(a.rigTwistDriverIndices),this.rigTwistFrac=Float32Array.from(a.rigTwistFractions),this.skeletalStds=Float32Array.from(a.skeletalStds),this.udimGroups=a.udimGroups,this.counts=a.counts;const c=(m,_)=>{const g=a.offsets[m];return new _(t,o+g.offset,g.count)};this.templateVertices=c("templateVertices",Float32Array),this.templateJoints=c("templateJoints",Float32Array),this.boneOrientations=c("boneOrientations",Float32Array),this.skeletalPcaMapping=c("skeletalPcaMapping",Float32Array),this.quads=c("quads",Uint16Array),this.quadTiles=c("quadTiles",Uint8Array),this.uvCoords=c("uvCoords",Float32Array),this.quadUvIndices=c("quadUvIndices",Uint16Array),this.mirrorIndices=c("mirrorIndices",Uint16Array),this.vertPart=c("vertPart",Uint8Array),this.sparseJoints=c("sparseJoints",Uint8Array),this.sparseWeightsU16=c("sparseWeights",Uint16Array),this.idJointBasis=c("idJointBasis",Float32Array),this.regionMasks={face:c("faceMask",Uint16Array),hand:c("handMask",Uint16Array),eyes:c("eyesMask",Uint16Array)},this.sparseWeights=new Float32Array(this.sparseWeightsU16.length);const l=1/65535;for(let m=0;m<this.sparseWeightsU16.length;m++)this.sparseWeights[m]=this.sparseWeightsU16[m]*l;this.identityMeta=a.identityMeta,this.identityNameToPackedIdx=Object.create(null),this.identityComps=new Array(this.numIdentity);for(let m=0;m<this.numIdentity;m++){const _=a.identityMeta[m];this.identityNameToPackedIdx[_.name]=m;const g=new Int16Array(t,o+_.delOffset,_.count*3);if(_.storage==="sparse"){const f=new Uint16Array(t,o+_.idxOffset,_.count);this.identityComps[m]={storage:"sparse",count:_.count,scale:_.scale,indices:f,deltas:g}}else _.storage==="masked"?this.identityComps[m]={storage:"masked",count:_.count,scale:_.scale,indices:this.regionMasks[_.mask],deltas:g}:this.identityComps[m]={storage:"dense",count:_.count,scale:_.scale,deltas:g}}this.triangles=new Uint32Array(this.numQuads*6);const h=[],u=[];for(let m=0;m<this.numQuads;m++){const _=m*4,g=m*6,f=this.quads[_],M=this.quads[_+1],b=this.quads[_+2],w=this.quads[_+3];this.triangles[g]=f,this.triangles[g+1]=M,this.triangles[g+2]=b,this.triangles[g+3]=f,this.triangles[g+4]=b,this.triangles[g+5]=w;const v=this.quadTiles[m];v===2||v===4?u.push(f,M,b,f,b,w):h.push(f,M,b,f,b,w)}this.nonCorneaTriangles=new Uint32Array(h),this.corneaTriangles=new Uint32Array(u);const d=[];for(let m=0;m<this.numVertices;m++)this.vertPart[m]===7&&d.push(m);this.tongueIndices=new Uint16Array(d),this.quadEdgeIndices=this._buildQuadEdgeIndices();const p=this._buildVertexAdjacency();this.adjOffsets=p.offsets,this.adjNeighbors=p.neighbors,this.regionWeights=this._buildAnatomicalRegionWeights(),this.jointMirrorIndices=new Int32Array(this.numControlJoints);for(let m=0;m<this.numControlJoints;m++){const _=this.jointNames[m];let g=_;_.startsWith("left_")?g="right_"+_.slice(5):_.startsWith("right_")&&(g="left_"+_.slice(6)),this.jointMirrorIndices[m]=this.jointMap[g]??m}this.sculptDeltas=new Float32Array(this.numVertices*3),this.hasPoseActive=!1,this.vBind=new Float32Array(this.numVertices*3),this.vOut=new Float32Array(this.numVertices*3),this.vSymTmp=new Float32Array(this.numVertices*3),this.vNorm=new Float32Array(this.numVertices*3),this.jBind=new Float64Array(this.numControlJoints*3),this.rotWorld=new Float64Array(this.numControlJoints*3),this.localR=new Float64Array(this.numControlJoints*9),this.worldR=new Float64Array(this.numControlJoints*9),this.worldT=new Float64Array(this.numControlJoints*3),this.rigR=new Float64Array(this.numDeformationJoints*9),this.skinT=new Float64Array(this.numDeformationJoints*3),this.tmpTwistR=new Float64Array(9)}_buildQuadEdgeIndices(){const t=new Set,e=[];for(let n=0;n<this.numQuads;n++){if(this.quadTiles[n]!==0)continue;const s=n*4,r=this.quads[s],a=this.quads[s+1],o=this.quads[s+2],c=this.quads[s+3],l=[[r,a],[a,o],[o,c],[c,r]];for(let h=0;h<4;h++){const u=l[h][0],d=l[h][1],p=u<d?u:d,m=u<d?d:u,_=p<<16|m;t.has(_)||(t.add(_),e.push(p,m))}}return new Uint32Array(e)}_buildVertexAdjacency(){const t=this.numVertices,e=new Array(t);for(let c=0;c<t;c++)e[c]=[];const n=(c,l)=>{const h=e[c];h.includes(l)||h.push(l);const u=e[l];u.includes(c)||u.push(c)};for(let c=0;c<this.numQuads;c++){const l=c*4,h=this.quads[l],u=this.quads[l+1],d=this.quads[l+2],p=this.quads[l+3];n(h,u),n(u,d),n(d,p),n(p,h)}const s=new Int32Array(t+1);let r=0;for(let c=0;c<t;c++)s[c]=r,r+=e[c].length;s[t]=r;const a=new Uint16Array(r);let o=0;for(let c=0;c<t;c++){const l=e[c];for(let h=0;h<l.length;h++)a[o++]=l[h]}return{offsets:s,neighbors:a}}_buildAnatomicalRegionWeights(){const t=this.numVertices,e=this.numControlJoints,n=this.jointMap,s=U=>{const D=new Set,R=n[U];if(R===void 0)return D;D.add(R);let B=!0;for(;B;){B=!1;for(let W=0;W<e;W++)!D.has(W)&&D.has(this.jointParents[W])&&(D.add(W),B=!0)}return D},r=s("head"),a=s("left_hand"),o=s("right_hand"),c=s("left_foot"),l=s("right_foot"),h=n.neck,u=n.spine_1,d=n.spine_2,p=n.spine_3,m=n.hips,_=n.left_shoulder,g=n.right_shoulder,f=n.left_arm,M=n.right_arm,b=n.left_elbow,w=n.right_elbow,v=n.left_leg,T=n.right_leg,A=n.left_knee,C=n.right_knee,x={head:[],neck:[],chest:[],waist:[],hips:[],lShoulder:[],rShoulder:[],lUpperArm:[],rUpperArm:[],lForearm:[],rForearm:[],lHand:[],rHand:[],lThigh:[],rThigh:[],lShin:[],rShin:[],lFoot:[],rFoot:[]},S=this.sparseJoints,L=this.sparseWeights,F=this.rigCtrlIdx;for(let U=0;U<t;U++){let D=0,R=0,B=0,W=0,q=0,K=0,st=0,dt=0,yt=0,Et=0,Y=0,z=0,nt=0,Mt=0,lt=0,At=0,Ct=0,mt=0,Ft=0;const Nt=U*5;for(let _t=0;_t<5;_t++){const kt=L[Nt+_t];if(kt<=1e-4)break;const I=F[S[Nt+_t]];r.has(I)&&(D+=kt),I===h&&(R+=kt),(I===p||I===_||I===g)&&(B+=kt),I===d&&(B+=kt*.35),(I===u||I===d)&&(W+=kt),I===m&&(q+=kt),(I===v||I===T)&&(q+=kt*.32),I===_&&(K+=kt),I===g&&(st+=kt),I===f&&(dt+=kt,K+=kt*.35),I===M&&(yt+=kt,st+=kt*.35),I===b&&(Et+=kt),I===w&&(Y+=kt),a.has(I)&&(z+=kt),o.has(I)&&(nt+=kt),I===v&&(Mt+=kt),I===T&&(lt+=kt),I===A&&(At+=kt),I===C&&(Ct+=kt),c.has(I)&&(mt+=kt),l.has(I)&&(Ft+=kt)}D>.01&&x.head.push(U,Math.min(1,D)),R>.01&&x.neck.push(U,Math.min(1,R)),B>.01&&x.chest.push(U,Math.min(1,B)),W>.01&&x.waist.push(U,Math.min(1,W)),q>.01&&x.hips.push(U,Math.min(1,q)),K>.01&&x.lShoulder.push(U,Math.min(1,K)),st>.01&&x.rShoulder.push(U,Math.min(1,st)),dt>.01&&x.lUpperArm.push(U,Math.min(1,dt)),yt>.01&&x.rUpperArm.push(U,Math.min(1,yt)),Et>.01&&x.lForearm.push(U,Math.min(1,Et)),Y>.01&&x.rForearm.push(U,Math.min(1,Y)),z>.01&&x.lHand.push(U,Math.min(1,z)),nt>.01&&x.rHand.push(U,Math.min(1,nt)),Mt>.01&&x.lThigh.push(U,Math.min(1,Mt)),lt>.01&&x.rThigh.push(U,Math.min(1,lt)),At>.01&&x.lShin.push(U,Math.min(1,At)),Ct>.01&&x.rShin.push(U,Math.min(1,Ct)),mt>.01&&x.lFoot.push(U,Math.min(1,mt)),Ft>.01&&x.rFoot.push(U,Math.min(1,Ft))}const N=U=>{const D=U.length/2,R=new Uint16Array(D),B=new Float32Array(D);for(let W=0;W<D;W++)R[W]=U[W*2],B[W]=U[W*2+1];return{idx:R,wts:B,count:D}},O={};for(const[U,D]of Object.entries(x))O[U]=N(D);return O.jointSets={head:Array.from(r),lHand:Array.from(a),rHand:Array.from(o),lFoot:Array.from(c),rFoot:Array.from(l)},O}addSkeletalPca(t,e){const n=this.skeletalPcaMapping;for(let s=0;s<t.length;s++){const r=t[s];if(r===0)continue;const a=s*61;for(let o=0;o<61;o++)e[o]+=r*n[a+o]}}_applyRegionalDeforms(t){if(!t)return;const e=this.vBind,n=this.jBind,s=this.jointMap,r=this.regionWeights,a=(h,u,d,p)=>{if(!p)return;const m=Math.pow(2,p*.65),_=m-1,g=s[d]*3,f=n[g],M=n[g+1],b=n[g+2],{idx:w,wts:v,count:T}=h;for(let A=0;A<T;A++){const C=w[A]*3,x=_*v[A];e[C]+=(e[C]-f)*x,e[C+1]+=(e[C+1]-M)*x,e[C+2]+=(e[C+2]-b)*x}for(let A=0;A<u.length;A++){const C=u[A]*3;C!==g&&(n[C]=f+(n[C]-f)*m,n[C+1]=M+(n[C+1]-M)*m,n[C+2]=b+(n[C+2]-b)*m)}},o=(h,u,d,p)=>{if(!p)return;const m=Math.pow(2,p*.6)-1,_=s[u]*3,g=s[d]*3,f=n[_],M=n[_+1],b=n[_+2];let w=n[g]-f,v=n[g+1]-M,T=n[g+2]-b;const A=Math.hypot(w,v,T)||1;w/=A,v/=A,T/=A;const{idx:C,wts:x,count:S}=h;for(let L=0;L<S;L++){const F=C[L]*3,N=e[F]-f,O=e[F+1]-M,U=e[F+2]-b,D=N*w+O*v+U*T,R=N-D*w,B=O-D*v,W=U-D*T,q=m*x[L];e[F]+=R*q,e[F+1]+=B*q,e[F+2]+=W*q}},c=(h,u,d,p,m=0)=>{if(!d&&!p)return;const _=d?Math.pow(2,d*.55)-1:0,g=p?Math.pow(2,p*.55)-1:0,f=s[u]*3,M=n[f],b=n[f+2],{idx:w,wts:v,count:T}=h;for(let A=0;A<T;A++){const C=w[A]*3,x=v[A];if(_!==0&&(e[C]+=(e[C]-M)*(_*x)),g!==0){const S=e[C+2]-b;let L=x;m>0?L*=S>0?1.25:.35:m<0&&(L*=S<0?1.35:.25),e[C+2]+=S*(g*L)}}};c(r.chest,"spine_3",t.reg_chest_w||0,t.reg_chest_d||0,1),c(r.waist,"spine_2",t.reg_waist_w||0,t.reg_waist_d||0,0),c(r.hips,"hips",t.reg_hip_w||0,t.reg_glute_d||0,-1),t.reg_shoulder_bulk&&(o(r.lShoulder,"left_shoulder","left_arm",t.reg_shoulder_bulk),o(r.rShoulder,"right_shoulder","right_arm",t.reg_shoulder_bulk)),t.reg_neck_thick&&o(r.neck,"neck","head",t.reg_neck_thick),t.reg_uarm_girth&&(o(r.lUpperArm,"left_arm","left_elbow",t.reg_uarm_girth),o(r.rUpperArm,"right_arm","right_elbow",t.reg_uarm_girth)),t.reg_farm_girth&&(o(r.lForearm,"left_elbow","left_hand",t.reg_farm_girth),o(r.rForearm,"right_elbow","right_hand",t.reg_farm_girth)),t.reg_thigh_girth&&(o(r.lThigh,"left_leg","left_knee",t.reg_thigh_girth),o(r.rThigh,"right_leg","right_knee",t.reg_thigh_girth)),t.reg_shin_girth&&(o(r.lShin,"left_knee","left_foot",t.reg_shin_girth),o(r.rShin,"right_knee","right_foot",t.reg_shin_girth)),t.reg_head_scale&&a(r.head,r.jointSets.head,"head",t.reg_head_scale),t.reg_hand_scale&&(a(r.lHand,r.jointSets.lHand,"left_hand",t.reg_hand_scale),a(r.rHand,r.jointSets.rHand,"right_hand",t.reg_hand_scale)),t.reg_foot_scale&&(a(r.lFoot,r.jointSets.lFoot,"left_foot",t.reg_foot_scale),a(r.rFoot,r.jointSets.rFoot,"right_foot",t.reg_foot_scale));let l=1/0;for(let h=0;h<this.numVertices;h++){const u=e[h*3+1];u<l&&(l=u)}if(Math.abs(l)>1e-4&&Number.isFinite(l)){for(let h=0;h<this.numVertices;h++)e[h*3+1]-=l;for(let h=0;h<this.numControlJoints;h++)n[h*3+1]-=l}}_applyTongueDeforms(t){if(!t||this.tongueIndices.length===0||!t.reg_tongue_len&&!t.reg_tongue_width&&!t.reg_tongue_thick)return;const e=this.vBind,n=this.tongueIndices,s=n.length;let r=1/0,a=0,o=0;for(let p=0;p<s;p++){const m=n[p]*3;a+=e[m],o+=e[m+1],e[m+2]<r&&(r=e[m+2])}const c=a/s,l=o/s,h=t.reg_tongue_len?Math.pow(2,t.reg_tongue_len*.72):1,u=t.reg_tongue_width?Math.pow(2,t.reg_tongue_width*.58):1,d=t.reg_tongue_thick?Math.pow(2,t.reg_tongue_thick*.58):1;for(let p=0;p<s;p++){const m=n[p]*3;u!==1&&(e[m]=c+(e[m]-c)*u),d!==1&&(e[m+1]=l+(e[m+1]-l)*d),h!==1&&(e[m+2]=r+(e[m+2]-r)*h)}}setExpressionPack(t){this.expressionPack=t||null}evaluate(t,e=null,n=!1,s=null,r=null,a=null,o=0){const c=this.numVertices,l=this.numControlJoints,h=this.numDeformationJoints;this.vBind.set(this.templateVertices);for(let C=0;C<l*3;C++)this.jBind[C]=this.templateJoints[C];if(t){const C=l*3,x=this.vBind,S=this.jBind,L=this.idJointBasis;for(let F=0;F<this.numIdentity;F++){const N=t[F];if(N===0)continue;const O=this.identityComps[F],U=N*O.scale,D=O.deltas;if(O.storage==="dense"){const B=c*3;for(let W=0;W<B;W++)x[W]+=U*D[W]}else{const B=O.indices,W=O.count;for(let q=0;q<W;q++){const K=B[q]*3,st=q*3;x[K]+=U*D[st],x[K+1]+=U*D[st+1],x[K+2]+=U*D[st+2]}}const R=F*C;for(let B=0;B<C;B++)S[B]+=N*L[R+B]}}s&&this._applyTongueDeforms(s),r&&this.expressionPack&&this.expressionPack.applyToVertices(r,this.vBind),o&&this.expressionPack&&this.expressionPack.applyPupilDilation(o,this.vBind),s&&this._applyRegionalDeforms(s);const u=this.sculptDeltas,d=this.vBind,p=c*3;for(let C=0;C<p;C++)d[C]+=u[C];n&&(this._symmetrizeInPlace(this.vBind,"avg"),this._symmetrizeJointsInPlace(this.jBind));let m=!1;if(e){for(let C=0;C<l*3;C++)if(e[C]!==0){m=!0;break}}if(!m&&a&&(a[0]!==0||a[1]!==0||a[2]!==0)&&(m=!0),this.hasPoseActive=m,!m)return this.vOut.set(this.vBind),this.vOut;const _=this.boneOrientations;if(e)for(let C=0;C<l;C++){const x=C*3,S=C*9,L=e[x],F=e[x+1],N=e[x+2],O=_[S]*L+_[S+1]*F+_[S+2]*N,U=_[S+3]*L+_[S+4]*F+_[S+5]*N,D=_[S+6]*L+_[S+7]*F+_[S+8]*N;this.rotWorld[x]=O,this.rotWorld[x+1]=U,this.rotWorld[x+2]=D,fa(O,U,D,this.localR,S)}else{this.rotWorld.fill(0);for(let C=0;C<l;C++)fa(0,0,0,this.localR,C*9)}for(let C=0;C<9;C++)this.worldR[C]=this.localR[C];const g=a?a[0]:0,f=a?a[1]:0,M=a?a[2]:0;this.worldT[0]=this.jBind[0]+g,this.worldT[1]=this.jBind[1]+f,this.worldT[2]=this.jBind[2]+M;for(let C=1;C<l;C++){const x=this.jointParents[C],S=C*9,L=x*9,F=C*3,N=x*3;Tl(this.worldR,L,this.localR,S,this.worldR,S);const O=this.jBind[F]-this.jBind[N],U=this.jBind[F+1]-this.jBind[N+1],D=this.jBind[F+2]-this.jBind[N+2];this.worldT[F]=this.worldT[N]+this.worldR[L]*O+this.worldR[L+1]*U+this.worldR[L+2]*D,this.worldT[F+1]=this.worldT[N+1]+this.worldR[L+3]*O+this.worldR[L+4]*U+this.worldR[L+5]*D,this.worldT[F+2]=this.worldT[N+2]+this.worldR[L+6]*O+this.worldR[L+7]*U+this.worldR[L+8]*D}for(let C=0;C<h;C++){const x=this.rigCtrlIdx[C],S=x*9,L=x*3,F=C*9,N=C*3,O=this.rigTwistDrv[C];if(O!==-1){const B=_[S+2],W=_[S+5],q=_[S+8],K=O*3,st=cu(this.rotWorld[K],this.rotWorld[K+1],this.rotWorld[K+2],B,W,q),yt=(this.rigTwistFrac[C]-(O===x?1:0))*st;fa(B*yt,W*yt,q*yt,this.tmpTwistR,0),Tl(this.worldR,S,this.tmpTwistR,0,this.rigR,F)}else for(let B=0;B<9;B++)this.rigR[F+B]=this.worldR[S+B];const U=this.jBind[L],D=this.jBind[L+1],R=this.jBind[L+2];this.skinT[N]=this.worldT[L]-(this.rigR[F]*U+this.rigR[F+1]*D+this.rigR[F+2]*R),this.skinT[N+1]=this.worldT[L+1]-(this.rigR[F+3]*U+this.rigR[F+4]*D+this.rigR[F+5]*R),this.skinT[N+2]=this.worldT[L+2]-(this.rigR[F+6]*U+this.rigR[F+7]*D+this.rigR[F+8]*R)}const b=this.sparseJoints,w=this.sparseWeights,v=this.rigR,T=this.skinT,A=this.vOut;for(let C=0;C<c;C++){const x=C*3,S=C*5,L=d[x],F=d[x+1],N=d[x+2];let O=0,U=0,D=0;for(let R=0;R<5;R++){const B=w[S+R];if(B===0)break;const W=b[S+R],q=W*9,K=W*3;O+=B*(v[q]*L+v[q+1]*F+v[q+2]*N+T[K]),U+=B*(v[q+3]*L+v[q+4]*F+v[q+5]*N+T[K+1]),D+=B*(v[q+6]*L+v[q+7]*F+v[q+8]*N+T[K+2])}A[x]=O,A[x+1]=U,A[x+2]=D}return n&&this._symmetrizeInPlace(A,"avg"),A}_poseDeltaToBindDelta(t,e,n,s,r){if(!this.hasPoseActive){r[0]=e,r[1]=n,r[2]=s;return}const a=t*5,o=this.sparseJoints,c=this.sparseWeights,l=this.rigR;let h=0,u=0,d=0,p=0,m=0,_=0,g=0,f=0,M=0;for(let b=0;b<5;b++){const w=c[a+b];if(w===0)break;const v=o[a+b]*9;h+=w*l[v],u+=w*l[v+1],d+=w*l[v+2],p+=w*l[v+3],m+=w*l[v+4],_+=w*l[v+5],g+=w*l[v+6],f+=w*l[v+7],M+=w*l[v+8]}r[0]=h*e+p*n+g*s,r[1]=u*e+m*n+f*s,r[2]=d*e+_*n+M*s}beginGrabStroke(t,e,n=!0,s=!0){const r=(c,l,h)=>{const u=e*e,d=1/Math.max(u,1e-8),p=this.vOut,m=this.vertPart,_=[],g=[];for(let f=0;f<this.numVertices;f++){if(s&&m[f]!==0)continue;const M=f*3,b=p[M]-c,w=p[M+1]-l,v=p[M+2]-h,T=b*b+w*w+v*v;if(T>=u)continue;const A=1-T*d;_.push(f),g.push(A*A)}return{idx:new Uint16Array(_),wts:new Float32Array(g)}},a=r(t[0],t[1],t[2]);let o=null;return n&&(o=r(-t[0],t[1],t[2])),{primary:a,mirrored:o}}applyGrabDelta(t,e,n=1){if(!t)return!1;const s=this.sculptDeltas,r=[0,0,0];let a=!1;const o=(c,l,h,u)=>{const{idx:d,wts:p}=c;for(let m=0;m<d.length;m++){const _=d[m],g=p[m]*n;this._poseDeltaToBindDelta(_,l*g,h*g,u*g,r);const f=_*3;s[f]+=r[0],s[f+1]+=r[1],s[f+2]+=r[2],a=!0}};return o(t.primary,e[0],e[1],e[2]),t.mirrored&&o(t.mirrored,-e[0],e[1],e[2]),a}applyBrushStamp({brush:t,hitPoint:e,hitNormal:n,radius:s=.08,strength:r=.5,invert:a=!1,mirrorX:o=!0,protectEyesMouth:c=!0}){const l=(d,p,m,_,g,f)=>{const M=s*s,b=1/Math.max(M,1e-8),w=this.vOut,v=this.vNorm,T=this.vertPart,A=this.sculptDeltas,C=a?-1:1,x=[0,0,0];let S=!1;if(t==="smooth"){const F=this.adjOffsets,N=this.adjNeighbors,O=this.vBind,U=Math.min(.85,r*.65),D=[];for(let R=0;R<this.numVertices;R++){if(c&&T[R]!==0)continue;const B=R*3,W=w[B]-d,q=w[B+1]-p,K=w[B+2]-m,st=W*W+q*q+K*K;if(st>=M)continue;const dt=1-st*b,yt=dt*dt*U,Et=F[R],Y=F[R+1],z=Y-Et;if(z===0)continue;let nt=0,Mt=0,lt=0;for(let Ct=Et;Ct<Y;Ct++){const mt=N[Ct]*3;nt+=O[mt],Mt+=O[mt+1],lt+=O[mt+2]}const At=1/z;D.push(R,(nt*At-O[B])*yt,(Mt*At-O[B+1])*yt,(lt*At-O[B+2])*yt)}for(let R=0;R<D.length;R+=4){const B=D[R]*3;A[B]+=D[R+1],A[B+1]+=D[R+2],A[B+2]+=D[R+3],S=!0}return S}const L=s*.11*r*C;for(let F=0;F<this.numVertices;F++){if(c&&T[F]!==0)continue;const N=F*3,O=w[N]-d,U=w[N+1]-p,D=w[N+2]-m,R=O*O+U*U+D*D;if(R>=M)continue;const B=1-R*b,W=B*B*L;let q,K,st;t==="inflate"?(q=v[N],K=v[N+1],st=v[N+2]):(q=_*.78+v[N]*.22,K=g*.78+v[N+1]*.22,st=f*.78+v[N+2]*.22),this._poseDeltaToBindDelta(F,q*W,K*W,st*W,x),A[N]+=x[0],A[N+1]+=x[1],A[N+2]+=x[2],S=!0}return S},h=l(e[0],e[1],e[2],n[0],n[1],n[2]);let u=!1;if(o)if(Math.abs(e[0])>.004)u=l(-e[0],e[1],e[2],-n[0],n[1],n[2]);else{const d=s*s,p=this.vOut,m=this.sculptDeltas,_=this.mirrorIndices;for(let g=0;g<this.numVertices;g++){const f=g*3,M=p[f]-e[0],b=p[f+1]-e[1],w=p[f+2]-e[2];if(M*M+b*b+w*w>=d)continue;const v=_[g];if(v===g)m[f]=0;else if(v>g){const T=v*3,A=.5*(m[f]-m[T]),C=.5*(m[f+1]+m[T+1]),x=.5*(m[f+2]+m[T+2]);m[f]=A,m[f+1]=C,m[f+2]=x,m[T]=-A,m[T+1]=C,m[T+2]=x}}}return h||u}_symmetrizeJointsInPlace(t){const e=this.jointMirrorIndices,n=this.numControlJoints;for(let s=0;s<n;s++){const r=e[s],a=s*3;if(r===s)t[a]=0;else if(r>s){const o=r*3,c=.5*(t[a]-t[o]),l=.5*(t[a+1]+t[o+1]),h=.5*(t[a+2]+t[o+2]);t[a]=c,t[a+1]=l,t[a+2]=h,t[o]=-c,t[o+1]=l,t[o+2]=h}}}symmetrizeSculptDeltas(t="avg"){this._symmetrizeInPlace(this.sculptDeltas,t,this.templateVertices)}hasSculptDeltas(){const t=this.sculptDeltas;for(let e=0;e<t.length;e++)if(Math.abs(t[e])>1e-6)return!0;return!1}clearSculptDeltas(){this.sculptDeltas.fill(0)}cloneSculptDeltas(){return new Float32Array(this.sculptDeltas)}restoreSculptDeltas(t){t&&t.length===this.sculptDeltas.length?this.sculptDeltas.set(t):this.sculptDeltas.fill(0)}_symmetrizeInPlace(t,e="avg",n=null){const s=this.mirrorIndices,r=this.vSymTmp,a=n||t,o=this.numVertices;for(let c=0;c<o;c++){const l=s[c],h=c*3;if(l===c){r[h]=0,r[h+1]=t[h+1],r[h+2]=t[h+2];continue}const u=l*3;e==="l2r"?a[h]>=0?(r[h]=t[h],r[h+1]=t[h+1],r[h+2]=t[h+2]):(r[h]=-t[u],r[h+1]=t[u+1],r[h+2]=t[u+2]):e==="r2l"?a[h]<=0?(r[h]=t[h],r[h+1]=t[h+1],r[h+2]=t[h+2]):(r[h]=-t[u],r[h+1]=t[u+1],r[h+2]=t[u+2]):(r[h]=.5*(t[h]-t[u]),r[h+1]=.5*(t[h+1]+t[u+1]),r[h+2]=.5*(t[h+2]+t[u+2]))}t.set(r)}computeNormals(){const t=this.vNorm,e=this.vOut,n=this.triangles;t.fill(0);for(let s=0;s<n.length;s+=3){const r=n[s]*3,a=n[s+1]*3,o=n[s+2]*3,c=e[r],l=e[r+1],h=e[r+2],u=e[a]-c,d=e[a+1]-l,p=e[a+2]-h,m=e[o]-c,_=e[o+1]-l,g=e[o+2]-h,f=d*g-p*_,M=p*m-u*g,b=u*_-d*m;t[r]+=f,t[r+1]+=M,t[r+2]+=b,t[a]+=f,t[a+1]+=M,t[a+2]+=b,t[o]+=f,t[o+1]+=M,t[o+2]+=b}for(let s=0;s<this.numVertices;s++){const r=s*3,a=t[r],o=t[r+1],c=t[r+2],l=Math.hypot(a,o,c);if(l>1e-12){const h=1/l;t[r]=a*h,t[r+1]=o*h,t[r+2]=c*h}else t[r]=0,t[r+1]=1,t[r+2]=0}return t}toFullIdentity352(t){const e=new Array(this.fullIdentityDim).fill(0);for(let n=0;n<this.numIdentity;n++){const s=this.identityMeta[n].originalIndex;e[s]=Number(t[n].toFixed(6))}return e}computeMetrics(){const t=this.vOut;let e=1/0,n=-1/0;for(let v=0;v<this.numVertices;v++){const T=t[v*3+1];T<e&&(e=T),T>n&&(n=T)}const s=n-e,r=this.regionMasks.face,a=this.jointMap.head,o=this.jBind[a*3+1],c=this.jBind[a*3+2];let l=-1/0;for(let v=0;v<r.length;v++){const T=t[r[v]*3+1];T>l&&(l=T)}const h=Math.max(.08,l-o),u=o-h*.34;let d=1/0;for(let v=0;v<r.length;v++){const T=r[v]*3,A=t[T+1],C=t[T+2];A>u&&C>c+.03&&A<d&&(d=A)}const p=Number.isFinite(d)?Math.max(.1,l-d):h*1.3,m=s/p,_=this.jointMap.left_arm*3,g=this.jointMap.right_arm*3,f=this.jointMap.left_leg*3,M=this.jointMap.right_leg*3,b=Math.abs(this.jBind[_]-this.jBind[g]),w=Math.abs(this.jBind[f]-this.jBind[M]);return{heightM:s,heightCm:s*100,headsTall:m,shoulderSpanCm:b*100,hipSpanCm:w*100,headCenterY:o,minY:e,maxY:n}}}const Za=["index","middle","ring","pinky"],fu=[...Za.flatMap(i=>[1,2,3,4].map(t=>`skel_left_hand_${i}_${t}`)),...Za.flatMap(i=>[1,2,3,4].map(t=>`skel_right_hand_${i}_${t}`))],pu=[...[1,2,3,4].map(i=>`skel_left_hand_thumb_${i}`),...[1,2,3,4].map(i=>`skel_right_hand_thumb_${i}`)],Bs=[{section:"Head & Torso Proportions",items:[{key:"reg_head_scale",label:"Head Scale",code:"joint-safe"},{key:"reg_neck_thick",label:"Neck Thickness",code:"radial"},{key:"reg_shoulder_bulk",label:"Shoulder / Deltoid Bulk",code:"radial"},{key:"reg_chest_w",label:"Chest Width",code:"x-scale"},{key:"reg_chest_d",label:"Chest / Bust Depth",code:"z-front"},{key:"reg_waist_w",label:"Waist Width",code:"x-scale"},{key:"reg_waist_d",label:"Waist / Belly Depth",code:"z-scale"},{key:"reg_hip_w",label:"Hip / Pelvis Width",code:"x-scale"},{key:"reg_glute_d",label:"Glute / Rear Depth",code:"z-rear"}]},{section:"Limb Girth & Extremities",items:[{key:"reg_uarm_girth",label:"Upper Arm Girth",code:"radial"},{key:"reg_farm_girth",label:"Forearm Girth",code:"radial"},{key:"reg_hand_scale",label:"Hand Size",code:"joint-safe"},{key:"reg_thigh_girth",label:"Thigh Girth",code:"radial"},{key:"reg_shin_girth",label:"Calf / Shin Girth",code:"radial"},{key:"reg_foot_scale",label:"Foot Size",code:"joint-safe"}]},{section:"Tongue Proportions",items:[{key:"reg_tongue_len",label:"Tongue Length",code:"z-out"},{key:"reg_tongue_width",label:"Tongue Width",code:"x-scale"},{key:"reg_tongue_thick",label:"Tongue Thickness",code:"y-scale"}]}],Yr=[{section:"Spine & Neck Lengths",items:[{key:"bone_spine_low",label:"Lower Spine",bones:["skel_spine_1"]},{key:"bone_spine_mid",label:"Mid Spine",bones:["skel_spine_2"]},{key:"bone_spine_up",label:"Upper Spine",bones:["skel_spine_3"]},{key:"bone_thorax",label:"Upper Chest Height",bones:["skel_neck"]},{key:"bone_neck",label:"Neck Length",bones:["skel_head"]},{key:"bone_sh_height",label:"Shoulder Height",bones:["skel_left_shoulder","skel_right_shoulder"]},{key:"bone_sh_width",label:"Shoulder Span",bones:["skel_left_arm","skel_right_arm"]}]},{section:"Arm & Hand Lengths",items:[{key:"bone_upper_arm",label:"Upper Arm Length",bones:["skel_left_elbow","skel_right_elbow"]},{key:"bone_forearm",label:"Forearm Length",bones:["skel_left_hand","skel_right_hand"]},{key:"bone_fingers",label:"Finger Length",bones:fu},{key:"bone_thumb",label:"Thumb Length",bones:pu}]},{section:"Hip & Leg Lengths",items:[{key:"bone_hip_width",label:"Hip Joint Span",bones:["skel_left_leg","skel_right_leg"]},{key:"bone_thigh",label:"Thigh Length",bones:["skel_left_knee","skel_right_knee"]},{key:"bone_shin",label:"Shin Length",bones:["skel_left_foot","skel_right_foot"]},{key:"bone_foot",label:"Foot Length",bones:["skel_left_toe_base","skel_right_toe_base"]}]}],zs=12,mu={0:"Overall Mass",1:"Torso & Hip Volume",2:"Frame Taper",3:"Upper / Lower Balance",4:"Pelvis & Waist Depth",5:"Chest & Ribcage"},gu={0:"Overall Stature",1:"Limb vs Torso Ratio",2:"Shoulder / Hip Frame",3:"Leg Proportion",4:"Pelvic Breadth"},_u={0:"Hand Volume",1:"Palm Breadth",2:"Finger Taper"},xu={0:"Eyeball Size",1:"Eye Depth",2:"Cornea Curve"},vu=[{id:"neutral",name:"Neutral",tag:"Template",unrealRange:!1,values:{}},{id:"hyper_diva",name:"Hyper Diva",tag:"Stylized",unrealRange:!0,values:{spca_0:1.4,bone_thigh:2.4,bone_shin:2.6,bone_neck:1.6,bone_sh_width:-.6,bone_hip_width:1.8,reg_waist_w:-1.15,reg_waist_d:-.85,reg_chest_d:1.05,reg_hip_w:1.1,reg_glute_d:1.25,reg_thigh_girth:.45,reg_shin_girth:-.45,reg_uarm_girth:-.45,reg_head_scale:-.15,body_0:-.8,body_1:.85}},{id:"stilt_giant",name:"Stilt Giant",tag:"Unreal Tall",unrealRange:!0,values:{spca_0:3.5,bone_thigh:4.5,bone_shin:5,bone_upper_arm:4.2,bone_forearm:4.5,bone_fingers:4,bone_neck:3.8,reg_head_scale:-.7,reg_waist_w:-1,reg_uarm_girth:-.9,reg_farm_girth:-.85,reg_thigh_girth:-.85,reg_shin_girth:-.95,reg_hand_scale:.65,body_0:-1.9}},{id:"chibi_imp",name:"Chibi Imp",tag:"Bobblehead",unrealRange:!0,values:{spca_0:-2.4,bone_spine_low:-2.8,bone_spine_mid:-2.5,bone_thigh:-3.5,bone_shin:-3.5,bone_upper_arm:-2,bone_forearm:-1.8,reg_head_scale:1.25,reg_hand_scale:.75,reg_foot_scale:.75,reg_waist_d:.7,reg_waist_w:.55,body_0:.4}},{id:"hulk_titan",name:"Hulk Titan",tag:"Hyper Bulk",unrealRange:!0,values:{spca_0:2.2,bone_sh_width:4.8,bone_upper_arm:1.6,bone_forearm:1.8,bone_hip_width:1.2,reg_head_scale:-.55,reg_neck_thick:1.35,reg_shoulder_bulk:1.55,reg_chest_w:1.35,reg_chest_d:1.15,reg_uarm_girth:1.45,reg_farm_girth:1.6,reg_hand_scale:.9,reg_thigh_girth:1.25,reg_shin_girth:1.1,reg_waist_w:-.25,body_0:1.9,body_1:-1.3}},{id:"lanky_alien",name:"Lanky Alien",tag:"Surreal",unrealRange:!0,values:{spca_0:1.8,bone_spine_mid:3.5,bone_spine_up:3.2,bone_neck:5.2,bone_upper_arm:3.6,bone_forearm:4.2,bone_fingers:5.5,bone_sh_width:-2.2,reg_head_scale:.45,reg_neck_thick:-1.1,reg_chest_w:-.95,reg_waist_w:-1.15,reg_uarm_girth:-1,reg_farm_girth:-.9,reg_thigh_girth:-.8,reg_hand_scale:.7,body_0:-2.2,face_0:-2.2,face_1:2}}],Al={apose:{label:"A-Pose",rotationsDeg:[]},tpose:{label:"T-Pose",rotationsDeg:[["left_shoulder",0,-.15*46],["left_arm",0,-.85*46],["right_shoulder",0,-.15*46],["right_arm",0,-.85*46]]}};function jc(){return{pose:"apose",symmetry:!0,unrealRange:!0,sliders:{}}}function js(i){return{pose:i.pose,symmetry:i.symmetry,unrealRange:i.unrealRange,sliders:{...i.sliders}}}function Mu(i,t){return i==="region"?t?{min:-2.2,max:2.2}:{min:-1.2,max:1.2}:i==="bone"?t?{min:-7.5,max:7.5}:{min:-3,max:3}:t?{min:-6,max:6}:{min:-3,max:3}}function Fi(i,t,e=0){const n=new Float32Array(t.numIdentity),s=i.sliders||{},r=new Float32Array(61);let a=!1;for(let m=0;m<zs;m++){const _=s[`spca_${m}`]||0;_!==0&&(r[m]=_,a=!0)}a&&t.addSkeletalPca(r,n);const o=s.bone_spine||0;if(o!==0)for(const m of["skel_spine_1","skel_spine_2","skel_spine_3"]){const _=t.identityNameToPackedIdx[m];_!==void 0&&(n[_]+=o*t.skeletalStds[_])}for(const m of Yr)for(const _ of m.items){const g=s[_.key]||0;if(g!==0)for(const f of _.bones){const M=t.identityNameToPackedIdx[f];M!==void 0&&(n[M]+=g*t.skeletalStds[M])}}for(let m=0;m<t.counts.skel;m++)n[m]<-.82&&(n[m]=-.82);const c=t.counts.skel;for(let m=0;m<t.counts.body;m++){const _=s[`body_${m}`]||0;_!==0&&(n[c+m]=_)}const l=c+t.counts.body;for(let m=0;m<t.counts.face;m++){const _=s[`face_${m}`]||0;_!==0&&(n[l+m]=_)}const h=l+t.counts.face;for(let m=0;m<t.counts.hand;m++){const _=s[`hand_${m}`]||0;_!==0&&(n[h+m]=_)}const u=h+t.counts.hand;for(let m=0;m<t.counts.eyes;m++){const _=s[`eyes_${m}`]||0;_!==0&&(n[u+m]=_)}let d=null;for(const m of Bs)for(const _ of m.items){const g=s[_.key];g&&(d||(d={}),d[_.key]=g)}let p=null;if(i.pose==="mocap")p=Yc(e,t);else{const m=Al[i.pose]||Al.apose;if(m.rotationsDeg.length>0){p=new Float32Array(t.numControlJoints*3);const _=Math.PI/180;for(const[g,f,M]of m.rotationsDeg){const b=t.jointMap[g];b!==void 0&&(p[b*3+f]=M*_)}}}return{packedIdentity:n,regions:d,rotationsBone:p}}function Yc(i,t){const e=new Float32Array(t.numControlJoints*3),n=t.jointMap,s=Math.PI/180,r=(p,m,_)=>{const g=n[p];g!==void 0&&(e[g*3+m]+=_*s)},a=Math.sin(i*2.1),o=Math.cos(i*2.1),c=Math.sin(i*1.05);r("spine_1",2,a*7),r("spine_2",2,a*8),r("spine_3",2,a*6),r("spine_2",1,c*5),r("neck",2,-a*12),r("head",2,-a*16),r("head",1,Math.sin(i*1.6)*8);const l=12+c*32,h=12-c*32;r("left_shoulder",0,-.15*l),r("left_arm",0,-.85*l),r("left_arm",1,a*28),r("left_elbow",1,24+(.5+.5*a)*58),r("left_hand",2,o*42),r("right_shoulder",0,-.15*h),r("right_arm",0,-.85*h),r("right_arm",1,-a*28),r("right_elbow",1,24+(.5-.5*a)*58),r("right_hand",2,-o*42);const u=12+(.5+.5*a)*38,d=12+(.5-.5*a)*38;for(const p of Za)for(const m of[1,2,3])r(`left_hand_${p}_${m}`,1,u),r(`right_hand_${p}_${m}`,1,d);return r("left_leg",1,-(-a*20)),r("left_knee",1,Math.max(0,-o)*34+6),r("right_leg",1,-(a*20)),r("right_knee",1,Math.max(0,o)*34+6),e}function yu(){let i=0,t=0;for(;i===0;)i=Math.random();for(;t===0;)t=Math.random();return Math.sqrt(-2*Math.log(i))*Math.cos(2*Math.PI*t)}function Su(i,t,e){return Math.max(t,Math.min(e,i))}function bu(i,t=.05){return Math.round(i/t)*t}function Jc(i,t="all",e=1,n){const s=js(i),r=s.sliders,a=t==="bizarre";a&&(s.unrealRange=!0);const o=a?e*2.1:e,c=s.unrealRange?6.5:2.6,l=s.unrealRange?5.2:2.6,h=s.unrealRange?1.85:1,u=(d,p)=>bu(Su(yu()*d*o,-p,p));if(t==="all"||t==="proportions"||a){for(const d of Yr)for(const p of d.items)a?r[p.key]=u(1.45,c):delete r[p.key];for(let d=0;d<zs;d++){const p=d===0?.95:d<4?.8:.55;r[`spca_${d}`]=u(p,l)}for(const d of Bs)for(const p of d.items){if(p.key.startsWith("reg_tongue_")){a?r[p.key]=u(.32,.9):delete r[p.key];continue}a?r[p.key]=u(.55,h):t==="proportions"?r[p.key]=u(.28,.85):delete r[p.key]}}if(t==="all"||t==="body"||a){const d=n?n.counts.body:24;for(let p=0;p<d;p++){const m=p<4?.9:p<12?.7:.45;r[`body_${p}`]=u(m,l)}}if(t==="all"||t==="face"||a){const d=n?n.counts.face:24;for(let p=0;p<d;p++){const m=p<6?.95:p<14?.75:.5;r[`face_${p}`]=u(m,l)}for(let p=0;p<3;p++)r[`eyes_${p}`]=u(.55,2.5)}if(t==="all"||t==="hand"||a){const d=n?n.counts.hand:8;for(let p=0;p<d;p++)r[`hand_${p}`]=u(.8,l)}return s}function sa(i){const t=new Uint8Array(i.buffer,i.byteOffset,i.byteLength);let e="";const n=32768;for(let s=0;s<t.length;s+=n)e+=String.fromCharCode.apply(null,t.subarray(s,s+n));return btoa(e)}function rl(i){const t=atob(i),e=new Uint8Array(t.length);for(let n=0;n<t.length;n++)e[n]=t.charCodeAt(n);return new Float32Array(e.buffer)}function Eu(i,t={}){const{skinOnly:e=!1,includeUVs:n=!0,includeGroups:s=!0,pose:r="apose",symmetry:a=!1,characterName:o="diva_gnm_base"}=t,c=i.vOut,l=i.quads,h=i.quadTiles,u=i.uvCoords,d=i.quadUvIndices,p=i.numQuads,m=[];for(let x=0;x<p;x++)e&&h[x]!==0||m.push(x);let _,g;if(e){_=new Int32Array(i.numVertices).fill(-1),g=[];for(let x=0;x<m.length;x++){const S=m[x]*4;for(let L=0;L<4;L++){const F=l[S+L];_[F]===-1&&(g.push(F),_[F]=g.length)}}}else{_=new Int32Array(i.numVertices),g=new Array(i.numVertices);for(let x=0;x<i.numVertices;x++)g[x]=x,_[x]=x+1}let f=null,M=null;if(n){f=new Int32Array(i.numUvCoords).fill(-1),M=[];for(let x=0;x<m.length;x++){const S=m[x]*4;for(let L=0;L<4;L++){const F=d[S+L];f[F]===-1&&(M.push(F),f[F]=M.length)}}}const b=i.computeMetrics(),w=o.replace(/[^a-zA-Z0-9_-]/g,"_")||"diva_gnm_base",v=[];v.push(`# Diva GNM Base Mesh — Google GNM Body v4 Export
# Vertices: ${g.length} | Quads: ${m.length} (all-quad topology${e?", skin-only shell":", canonical GNM vertex order"})
# Height: ${b.heightM.toFixed(3)} m (${b.headsTall.toFixed(1)} heads) | Pose: ${r.toUpperCase()} | X-Symmetry: ${a?"ON":"OFF"}
# Blender Import: File -> Import -> Wavefront (.obj) with default Up=Y, Forward=-Z
o ${w}
`);const T=4096;for(let x=0;x<g.length;x+=T){const S=Math.min(x+T,g.length),L=new Array(S-x);for(let F=x;F<S;F++){const N=g[F]*3;L[F-x]=`v ${c[N].toFixed(6)} ${c[N+1].toFixed(6)} ${c[N+2].toFixed(6)}`}v.push(L.join(`
`)+`
`)}if(n&&M)for(let x=0;x<M.length;x+=T){const S=Math.min(x+T,M.length),L=new Array(S-x);for(let F=x;F<S;F++){const N=M[F]*2;L[F-x]=`vt ${u[N].toFixed(6)} ${u[N+1].toFixed(6)}`}v.push(L.join(`
`)+`
`)}const A=new Map;for(let x=0;x<m.length;x++){const S=m[x],L=h[S];let F=A.get(L);F||(F=[],A.set(L,F)),F.push(S)}v.push(`s 1
`);const C=Array.from(A.keys()).sort((x,S)=>x-S);for(const x of C){const S=A.get(x),L=i.udimGroups[x],F=L?L.name:`part_${x}`;s&&v.push(`g ${F}
usemtl gnm_${F}
`);for(let N=0;N<S.length;N+=T){const O=Math.min(N+T,S.length),U=new Array(O-N);if(n)for(let D=N;D<O;D++){const R=S[D]*4,B=_[l[R]],W=_[l[R+1]],q=_[l[R+2]],K=_[l[R+3]],st=f[d[R]],dt=f[d[R+1]],yt=f[d[R+2]],Et=f[d[R+3]];U[D-N]=`f ${B}/${st} ${W}/${dt} ${q}/${yt} ${K}/${Et}`}else for(let D=N;D<O;D++){const R=S[D]*4,B=_[l[R]],W=_[l[R+1]],q=_[l[R+2]],K=_[l[R+3]];U[D-N]=`f ${B} ${W} ${q} ${K}`}v.push(U.join(`
`)+`
`)}}return{blob:new Blob(v,{type:"text/plain;charset=utf-8"}),vertexCount:g.length,quadCount:m.length}}function wu(i,t,e="diva_gnm_base"){const{packedIdentity:n,rotationsBone:s}=Fi(i,t),r=t.toFullIdentity352(n),a=[],o=[];for(let u=0;u<t.numControlJoints;u++)o.push([Number(t.jBind[u*3].toFixed(6)),Number(t.jBind[u*3+1].toFixed(6)),Number(t.jBind[u*3+2].toFixed(6))]),s?a.push([Number(s[u*3].toFixed(6)),Number(s[u*3+1].toFixed(6)),Number(s[u*3+2].toFixed(6))]):a.push([0,0,0]);const c=t.computeMetrics(),l=t.hasSculptDeltas(),h={schema:"diva-gnm-base-mesh-preset-v2",model:"google/gnm-v4",variant:"body",name:e,createdAt:new Date().toISOString(),metrics:{height_m:Number(c.heightM.toFixed(4)),heads_tall:Number(c.headsTall.toFixed(2))},app_state:{pose:i.pose==="mocap"?"apose":i.pose,symmetry:i.symmetry,unrealRange:i.unrealRange,sliders:i.sliders,sculpt_deltas_f32_b64:l?sa(t.sculptDeltas):null},gnm_identity_352:r,gnm_bind_joints_64x3:o,gnm_rotations_bone_aligned_64x3:a};return new Blob([JSON.stringify(h,null,2)],{type:"application/json;charset=utf-8"})}function al(){if(typeof navigator>"u"||!navigator.share||!navigator.canShare)return!1;try{const i=new File(["x"],"probe.obj",{type:"text/plain"});return navigator.canShare({files:[i]})}catch{return!1}}async function ol(i,t,{preferShare:e=!1}={}){if(e&&al())try{const r=new File([i],t,{type:i.type||"application/octet-stream"});return await navigator.share({title:t,files:[r]}),"shared"}catch(r){if(r&&r.name==="AbortError")return"cancelled"}const n=URL.createObjectURL(i),s=document.createElement("a");return s.href=n,s.download=t,s.rel="noopener",document.body.appendChild(s),s.click(),document.body.removeChild(s),setTimeout(()=>URL.revokeObjectURL(n),4e3),"downloaded"}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ll="182",rs={ROTATE:0,DOLLY:1,PAN:2},es={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Tu=0,Cl=1,Au=2,Or=1,Cu=2,Fs=3,nn=0,sn=1,Wn=2,qn=0,as=1,Qa=2,Rl=3,Pl=4,Ru=5,Si=100,Pu=101,Lu=102,Du=103,Iu=104,Fu=200,Nu=201,Uu=202,Ou=203,to=204,eo=205,ku=206,Bu=207,zu=208,Vu=209,Gu=210,Hu=211,Wu=212,Xu=213,$u=214,no=0,io=1,so=2,ls=3,ro=4,ao=5,oo=6,lo=7,Kc=0,qu=1,ju=2,Pn=0,Zc=1,Qc=2,th=3,eh=4,nh=5,ih=6,sh=7,rh=300,Li=301,cs=302,co=303,ho=304,ra=306,uo=1e3,$n=1001,fo=1002,Ue=1003,Yu=1004,sr=1005,He=1006,pa=1007,Ti=1008,mn=1009,ah=1010,oh=1011,Hs=1012,cl=1013,Dn=1014,An=1015,Yn=1016,hl=1017,ul=1018,Ws=1020,lh=35902,ch=35899,hh=1021,uh=1022,Sn=1023,Jn=1026,Ai=1027,dh=1028,dl=1029,hs=1030,fl=1031,pl=1033,kr=33776,Br=33777,zr=33778,Vr=33779,po=35840,mo=35841,go=35842,_o=35843,xo=36196,vo=37492,Mo=37496,yo=37488,So=37489,bo=37490,Eo=37491,wo=37808,To=37809,Ao=37810,Co=37811,Ro=37812,Po=37813,Lo=37814,Do=37815,Io=37816,Fo=37817,No=37818,Uo=37819,Oo=37820,ko=37821,Bo=36492,zo=36494,Vo=36495,Go=36283,Ho=36284,Wo=36285,Xo=36286,Ju=3200,fh=0,Ku=1,li="",en="srgb",us="srgb-linear",Jr="linear",fe="srgb",zi=7680,Ll=519,Zu=512,Qu=513,td=514,ml=515,ed=516,nd=517,gl=518,id=519,Dl=35044,Il=35048,Fl="300 es",Cn=2e3,Kr=2001;function ph(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Zr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function sd(){const i=Zr("canvas");return i.style.display="block",i}const Nl={};function Ul(...i){const t="THREE."+i.shift();console.log(t,...i)}function $t(...i){const t="THREE."+i.shift();console.warn(t,...i)}function ne(...i){const t="THREE."+i.shift();console.error(t,...i)}function Xs(...i){const t=i.join(" ");t in Nl||(Nl[t]=!0,$t(...i))}function rd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}class Ni{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Gr=Math.PI/180,$o=180/Math.PI;function Ys(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function ee(i,t,e){return Math.max(t,Math.min(e,i))}function ad(i,t){return(i%t+t)%t}function ma(i,t,e){return(1-e)*i+e*t}function ys(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Qe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const od={DEG2RAD:Gr};class Kt{constructor(t=0,e=0){Kt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class di{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],p=r[a+1],m=r[a+2],_=r[a+3];if(o<=0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(o>=1){t[e+0]=d,t[e+1]=p,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==d||l!==p||h!==m){let g=c*d+l*p+h*m+u*_;g<0&&(d=-d,p=-p,m=-m,_=-_,g=-g);let f=1-o;if(g<.9995){const M=Math.acos(g),b=Math.sin(M);f=Math.sin(f*M)/b,o=Math.sin(o*M)/b,c=c*f+d*o,l=l*f+p*o,h=h*f+m*o,u=u*f+_*o}else{c=c*f+d*o,l=l*f+p*o,h=h*f+m*o,u=u*f+_*o;const M=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=M,l*=M,h*=M,u*=M}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[a],d=r[a+1],p=r[a+2],m=r[a+3];return t[e]=o*m+h*u+c*p-l*d,t[e+1]=c*m+h*d+l*u-o*p,t[e+2]=l*m+h*p+o*d-c*u,t[e+3]=h*m-o*u-c*d-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),u=o(r/2),d=c(n/2),p=c(s/2),m=c(r/2);switch(a){case"XYZ":this._x=d*h*u+l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u-d*p*m;break;case"YXZ":this._x=d*h*u+l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u+d*p*m;break;case"ZXY":this._x=d*h*u-l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u-d*p*m;break;case"ZYX":this._x=d*h*u-l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u+d*p*m;break;case"YZX":this._x=d*h*u+l*p*m,this._y=l*p*u+d*h*m,this._z=l*h*m-d*p*u,this._w=l*h*u-d*p*m;break;case"XZY":this._x=d*h*u-l*p*m,this._y=l*p*u-d*h*m,this._z=l*h*m+d*p*u,this._w=l*h*u+d*p*m;break;default:$t("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(n>o&&n>u){const p=2*Math.sqrt(1+n-o-u);this._w=(h-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>u){const p=2*Math.sqrt(1+o-n-u);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+h)/p}else{const p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ee(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e<=0)return this;if(e>=1)return this.copy(t);let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){const l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class H{constructor(t=0,e=0,n=0){H.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ol.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ol.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+c*l+a*u-o*h,this.y=n+c*h+o*l-r*u,this.z=s+c*u+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ga.copy(this).projectOnVector(t),this.sub(ga)}reflect(t){return this.sub(ga.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ga=new H,Ol=new di;class Jt{constructor(t,e,n,s,r,a,o,c,l){Jt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],p=n[5],m=n[8],_=s[0],g=s[3],f=s[6],M=s[1],b=s[4],w=s[7],v=s[2],T=s[5],A=s[8];return r[0]=a*_+o*M+c*v,r[3]=a*g+o*b+c*T,r[6]=a*f+o*w+c*A,r[1]=l*_+h*M+u*v,r[4]=l*g+h*b+u*T,r[7]=l*f+h*w+u*A,r[2]=d*_+p*M+m*v,r[5]=d*g+p*b+m*T,r[8]=d*f+p*w+m*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,d=o*c-h*r,p=l*r-a*c,m=e*u+n*d+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(s*l-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=d*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-o*e)*_,t[6]=p*_,t[7]=(n*c-l*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(_a.makeScale(t,e)),this}rotate(t){return this.premultiply(_a.makeRotation(-t)),this}translate(t,e){return this.premultiply(_a.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const _a=new Jt,kl=new Jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Bl=new Jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ld(){const i={enabled:!0,workingColorSpace:us,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===fe&&(s.r=jn(s.r),s.g=jn(s.g),s.b=jn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===fe&&(s.r=os(s.r),s.g=os(s.g),s.b=os(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===li?Jr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Xs("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Xs("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[us]:{primaries:t,whitePoint:n,transfer:Jr,toXYZ:kl,fromXYZ:Bl,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:en},outputColorSpaceConfig:{drawingBufferColorSpace:en}},[en]:{primaries:t,whitePoint:n,transfer:fe,toXYZ:kl,fromXYZ:Bl,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:en}}}),i}const ie=ld();function jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function os(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Vi;class cd{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Vi===void 0&&(Vi=Zr("canvas")),Vi.width=t.width,Vi.height=t.height;const s=Vi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Vi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Zr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=jn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(jn(e[n]/255)*255):e[n]=jn(e[n]);return{data:e,width:t.width,height:t.height}}else return $t("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let hd=0;class _l{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:hd++}),this.uuid=Ys(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(xa(s[a].image)):r.push(xa(s[a]))}else r=xa(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function xa(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?cd.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:($t("Texture: Unable to serialize Texture."),{})}let ud=0;const va=new H;class We extends Ni{constructor(t=We.DEFAULT_IMAGE,e=We.DEFAULT_MAPPING,n=$n,s=$n,r=He,a=Ti,o=Sn,c=mn,l=We.DEFAULT_ANISOTROPY,h=li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=Ys(),this.name="",this.source=new _l(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Kt(0,0),this.repeat=new Kt(1,1),this.center=new Kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(va).x}get height(){return this.source.getSize(va).y}get depth(){return this.source.getSize(va).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){$t(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){$t(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==rh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case uo:t.x=t.x-Math.floor(t.x);break;case $n:t.x=t.x<0?0:1;break;case fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case uo:t.y=t.y-Math.floor(t.y);break;case $n:t.y=t.y<0?0:1;break;case fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}We.DEFAULT_IMAGE=null;We.DEFAULT_MAPPING=rh;We.DEFAULT_ANISOTROPY=1;class we{constructor(t=0,e=0,n=0,s=1){we.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],p=c[5],m=c[9],_=c[2],g=c[6],f=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(l+1)/2,w=(p+1)/2,v=(f+1)/2,T=(h+d)/4,A=(u+_)/4,C=(m+g)/4;return b>w&&b>v?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=T/n,r=A/n):w>v?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=T/s,r=C/s):v<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(v),n=A/r,s=C/r),this.set(n,s,r,e),this}let M=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(u-_)/M,this.z=(d-h)/M,this.w=Math.acos((l+p+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this.w=ee(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this.w=ee(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class dd extends Ni{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:He,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new we(0,0,t,e),this.scissorTest=!1,this.viewport=new we(0,0,t,e);const s={width:t,height:e,depth:n.depth},r=new We(s);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:He,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new _l(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ln extends dd{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class mh extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=$n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class fd extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ue,this.minFilter=Ue,this.wrapR=$n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Js{constructor(t=new H(1/0,1/0,1/0),e=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(_n.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(_n.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=_n.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,_n):_n.fromBufferAttribute(r,a),_n.applyMatrix4(t.matrixWorld),this.expandByPoint(_n);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),rr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),rr.copy(n.boundingBox)),rr.applyMatrix4(t.matrixWorld),this.union(rr)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,_n),_n.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ss),ar.subVectors(this.max,Ss),Gi.subVectors(t.a,Ss),Hi.subVectors(t.b,Ss),Wi.subVectors(t.c,Ss),Qn.subVectors(Hi,Gi),ti.subVectors(Wi,Hi),mi.subVectors(Gi,Wi);let e=[0,-Qn.z,Qn.y,0,-ti.z,ti.y,0,-mi.z,mi.y,Qn.z,0,-Qn.x,ti.z,0,-ti.x,mi.z,0,-mi.x,-Qn.y,Qn.x,0,-ti.y,ti.x,0,-mi.y,mi.x,0];return!Ma(e,Gi,Hi,Wi,ar)||(e=[1,0,0,0,1,0,0,0,1],!Ma(e,Gi,Hi,Wi,ar))?!1:(or.crossVectors(Qn,ti),e=[or.x,or.y,or.z],Ma(e,Gi,Hi,Wi,ar))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,_n).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(_n).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Un[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Un[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Un[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Un[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Un[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Un[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Un[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Un[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Un),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Un=[new H,new H,new H,new H,new H,new H,new H,new H],_n=new H,rr=new Js,Gi=new H,Hi=new H,Wi=new H,Qn=new H,ti=new H,mi=new H,Ss=new H,ar=new H,or=new H,gi=new H;function Ma(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){gi.fromArray(i,r);const o=s.x*Math.abs(gi.x)+s.y*Math.abs(gi.y)+s.z*Math.abs(gi.z),c=t.dot(gi),l=e.dot(gi),h=n.dot(gi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const pd=new Js,bs=new H,ya=new H;class Ks{constructor(t=new H,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):pd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;bs.subVectors(t,this.center);const e=bs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(bs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ya.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(bs.copy(t.center).add(ya)),this.expandByPoint(bs.copy(t.center).sub(ya))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const On=new H,Sa=new H,lr=new H,ei=new H,ba=new H,cr=new H,Ea=new H;class aa{constructor(t=new H,e=new H(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,On)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=On.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(On.copy(this.origin).addScaledVector(this.direction,e),On.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Sa.copy(t).add(e).multiplyScalar(.5),lr.copy(e).sub(t).normalize(),ei.copy(this.origin).sub(Sa);const r=t.distanceTo(e)*.5,a=-this.direction.dot(lr),o=ei.dot(this.direction),c=-ei.dot(lr),l=ei.lengthSq(),h=Math.abs(1-a*a);let u,d,p,m;if(h>0)if(u=a*c-o,d=a*o-c,m=r*h,u>=0)if(d>=-m)if(d<=m){const _=1/h;u*=_,d*=_,p=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+l):d<=m?(u=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-c),r),p=-u*u+d*(d+2*c)+l);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Sa).addScaledVector(lr,d),p}intersectSphere(t,e){On.subVectors(t.center,this.origin);const n=On.dot(this.direction),s=On.dot(On)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,On)!==null}intersectTriangle(t,e,n,s,r){ba.subVectors(e,t),cr.subVectors(n,t),Ea.crossVectors(ba,cr);let a=this.direction.dot(Ea),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ei.subVectors(this.origin,t);const c=o*this.direction.dot(cr.crossVectors(ei,cr));if(c<0)return null;const l=o*this.direction.dot(ba.cross(ei));if(l<0||c+l>a)return null;const h=-o*ei.dot(Ea);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class be{constructor(t,e,n,s,r,a,o,c,l,h,u,d,p,m,_,g){be.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,u,d,p,m,_,g)}set(t,e,n,s,r,a,o,c,l,h,u,d,p,m,_,g){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=m,f[11]=_,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new be().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,n=t.elements,s=1/Xi.setFromMatrixColumn(t,0).length(),r=1/Xi.setFromMatrixColumn(t,1).length(),a=1/Xi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,p=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=p+m*l,e[5]=d-_*l,e[9]=-o*c,e[2]=_-d*l,e[6]=m+p*l,e[10]=a*c}else if(t.order==="YXZ"){const d=c*h,p=c*u,m=l*h,_=l*u;e[0]=d+_*o,e[4]=m*o-p,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-m,e[6]=_+d*o,e[10]=a*c}else if(t.order==="ZXY"){const d=c*h,p=c*u,m=l*h,_=l*u;e[0]=d-_*o,e[4]=-a*u,e[8]=m+p*o,e[1]=p+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const d=a*h,p=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=m*l-p,e[8]=d*l+_,e[1]=c*u,e[5]=_*l+d,e[9]=p*l-m,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const d=a*c,p=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=_-d*u,e[8]=m*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=p*u+m,e[10]=d-_*u}else if(t.order==="XZY"){const d=a*c,p=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+_,e[5]=a*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(md,t,gd)}lookAt(t,e,n){const s=this.elements;return ln.subVectors(t,e),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),ni.crossVectors(n,ln),ni.lengthSq()===0&&(Math.abs(n.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),ni.crossVectors(n,ln)),ni.normalize(),hr.crossVectors(ln,ni),s[0]=ni.x,s[4]=hr.x,s[8]=ln.x,s[1]=ni.y,s[5]=hr.y,s[9]=ln.y,s[2]=ni.z,s[6]=hr.z,s[10]=ln.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],p=n[13],m=n[2],_=n[6],g=n[10],f=n[14],M=n[3],b=n[7],w=n[11],v=n[15],T=s[0],A=s[4],C=s[8],x=s[12],S=s[1],L=s[5],F=s[9],N=s[13],O=s[2],U=s[6],D=s[10],R=s[14],B=s[3],W=s[7],q=s[11],K=s[15];return r[0]=a*T+o*S+c*O+l*B,r[4]=a*A+o*L+c*U+l*W,r[8]=a*C+o*F+c*D+l*q,r[12]=a*x+o*N+c*R+l*K,r[1]=h*T+u*S+d*O+p*B,r[5]=h*A+u*L+d*U+p*W,r[9]=h*C+u*F+d*D+p*q,r[13]=h*x+u*N+d*R+p*K,r[2]=m*T+_*S+g*O+f*B,r[6]=m*A+_*L+g*U+f*W,r[10]=m*C+_*F+g*D+f*q,r[14]=m*x+_*N+g*R+f*K,r[3]=M*T+b*S+w*O+v*B,r[7]=M*A+b*L+w*U+v*W,r[11]=M*C+b*F+w*D+v*q,r[15]=M*x+b*N+w*R+v*K,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],p=t[14],m=t[3],_=t[7],g=t[11],f=t[15],M=c*p-l*d,b=o*p-l*u,w=o*d-c*u,v=a*p-l*h,T=a*d-c*h,A=a*u-o*h;return e*(_*M-g*b+f*w)-n*(m*M-g*v+f*T)+s*(m*b-_*v+f*A)-r*(m*w-_*T+g*A)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],p=t[11],m=t[12],_=t[13],g=t[14],f=t[15],M=u*g*l-_*d*l+_*c*p-o*g*p-u*c*f+o*d*f,b=m*d*l-h*g*l-m*c*p+a*g*p+h*c*f-a*d*f,w=h*_*l-m*u*l+m*o*p-a*_*p-h*o*f+a*u*f,v=m*u*c-h*_*c-m*o*d+a*_*d+h*o*g-a*u*g,T=e*M+n*b+s*w+r*v;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/T;return t[0]=M*A,t[1]=(_*d*r-u*g*r-_*s*p+n*g*p+u*s*f-n*d*f)*A,t[2]=(o*g*r-_*c*r+_*s*l-n*g*l-o*s*f+n*c*f)*A,t[3]=(u*c*r-o*d*r-u*s*l+n*d*l+o*s*p-n*c*p)*A,t[4]=b*A,t[5]=(h*g*r-m*d*r+m*s*p-e*g*p-h*s*f+e*d*f)*A,t[6]=(m*c*r-a*g*r-m*s*l+e*g*l+a*s*f-e*c*f)*A,t[7]=(a*d*r-h*c*r+h*s*l-e*d*l-a*s*p+e*c*p)*A,t[8]=w*A,t[9]=(m*u*r-h*_*r-m*n*p+e*_*p+h*n*f-e*u*f)*A,t[10]=(a*_*r-m*o*r+m*n*l-e*_*l-a*n*f+e*o*f)*A,t[11]=(h*o*r-a*u*r-h*n*l+e*u*l+a*n*p-e*o*p)*A,t[12]=v*A,t[13]=(h*_*s-m*u*s+m*n*d-e*_*d-h*n*g+e*u*g)*A,t[14]=(m*o*s-a*_*s-m*n*c+e*_*c+a*n*g-e*o*g)*A,t[15]=(a*u*s-h*o*s+h*n*c-e*u*c-a*n*d+e*o*d)*A,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,u=o+o,d=r*l,p=r*h,m=r*u,_=a*h,g=a*u,f=o*u,M=c*l,b=c*h,w=c*u,v=n.x,T=n.y,A=n.z;return s[0]=(1-(_+f))*v,s[1]=(p+w)*v,s[2]=(m-b)*v,s[3]=0,s[4]=(p-w)*T,s[5]=(1-(d+f))*T,s[6]=(g+M)*T,s[7]=0,s[8]=(m+b)*A,s[9]=(g-M)*A,s[10]=(1-(d+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;if(t.x=s[12],t.y=s[13],t.z=s[14],this.determinant()===0)return n.set(1,1,1),e.identity(),this;let r=Xi.set(s[0],s[1],s[2]).length();const a=Xi.set(s[4],s[5],s[6]).length(),o=Xi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),xn.copy(this);const l=1/r,h=1/a,u=1/o;return xn.elements[0]*=l,xn.elements[1]*=l,xn.elements[2]*=l,xn.elements[4]*=h,xn.elements[5]*=h,xn.elements[6]*=h,xn.elements[8]*=u,xn.elements[9]*=u,xn.elements[10]*=u,e.setFromRotationMatrix(xn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Cn,c=!1){const l=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),p=(n+s)/(n-s);let m,_;if(c)m=r/(a-r),_=a*r/(a-r);else if(o===Cn)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===Kr)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Cn,c=!1){const l=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),p=-(n+s)/(n-s);let m,_;if(c)m=1/(a-r),_=a/(a-r);else if(o===Cn)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===Kr)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Xi=new H,xn=new be,md=new H(0,0,0),gd=new H(1,1,1),ni=new H,hr=new H,ln=new H,zl=new be,Vl=new di;class Kn{constructor(t=0,e=0,n=0,s=Kn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ee(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ee(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ee(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ee(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:$t("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return zl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(zl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vl.setFromEuler(this),this.setFromQuaternion(Vl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Kn.DEFAULT_ORDER="XYZ";class xl{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let _d=0;const Gl=new H,$i=new di,kn=new be,ur=new H,Es=new H,xd=new H,vd=new di,Hl=new H(1,0,0),Wl=new H(0,1,0),Xl=new H(0,0,1),$l={type:"added"},Md={type:"removed"},qi={type:"childadded",child:null},wa={type:"childremoved",child:null};class rn extends Ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=Ys(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=rn.DEFAULT_UP.clone();const t=new H,e=new Kn,n=new di,s=new H(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new be},normalMatrix:{value:new Jt}}),this.matrix=new be,this.matrixWorld=new be,this.matrixAutoUpdate=rn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=rn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return $i.setFromAxisAngle(t,e),this.quaternion.multiply($i),this}rotateOnWorldAxis(t,e){return $i.setFromAxisAngle(t,e),this.quaternion.premultiply($i),this}rotateX(t){return this.rotateOnAxis(Hl,t)}rotateY(t){return this.rotateOnAxis(Wl,t)}rotateZ(t){return this.rotateOnAxis(Xl,t)}translateOnAxis(t,e){return Gl.copy(t).applyQuaternion(this.quaternion),this.position.add(Gl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Hl,t)}translateY(t){return this.translateOnAxis(Wl,t)}translateZ(t){return this.translateOnAxis(Xl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(kn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ur.copy(t):ur.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Es.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kn.lookAt(Es,ur,this.up):kn.lookAt(ur,Es,this.up),this.quaternion.setFromRotationMatrix(kn),s&&(kn.extractRotation(s.matrixWorld),$i.setFromRotationMatrix(kn),this.quaternion.premultiply($i.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ne("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent($l),qi.child=t,this.dispatchEvent(qi),qi.child=null):ne("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Md),wa.child=t,this.dispatchEvent(wa),wa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),kn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),kn.multiply(t.parent.matrixWorld)),t.applyMatrix4(kn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent($l),qi.child=t,this.dispatchEvent(qi),qi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Es,t,xd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Es,vd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),p=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}rn.DEFAULT_UP=new H(0,1,0);rn.DEFAULT_MATRIX_AUTO_UPDATE=!0;rn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const vn=new H,Bn=new H,Ta=new H,zn=new H,ji=new H,Yi=new H,ql=new H,Aa=new H,Ca=new H,Ra=new H,Pa=new we,La=new we,Da=new we;class yn{constructor(t=new H,e=new H,n=new H){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),vn.subVectors(t,e),s.cross(vn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){vn.subVectors(s,e),Bn.subVectors(n,e),Ta.subVectors(t,e);const a=vn.dot(vn),o=vn.dot(Bn),c=vn.dot(Ta),l=Bn.dot(Bn),h=Bn.dot(Ta),u=a*l-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,p=(l*c-o*h)*d,m=(a*h-o*c)*d;return r.set(1-p-m,m,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,zn)===null?!1:zn.x>=0&&zn.y>=0&&zn.x+zn.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,zn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,zn.x),c.addScaledVector(a,zn.y),c.addScaledVector(o,zn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return Pa.setScalar(0),La.setScalar(0),Da.setScalar(0),Pa.fromBufferAttribute(t,e),La.fromBufferAttribute(t,n),Da.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Pa,r.x),a.addScaledVector(La,r.y),a.addScaledVector(Da,r.z),a}static isFrontFacing(t,e,n,s){return vn.subVectors(n,e),Bn.subVectors(t,e),vn.cross(Bn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return vn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),vn.cross(Bn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return yn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return yn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return yn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return yn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return yn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;ji.subVectors(s,n),Yi.subVectors(r,n),Aa.subVectors(t,n);const c=ji.dot(Aa),l=Yi.dot(Aa);if(c<=0&&l<=0)return e.copy(n);Ca.subVectors(t,s);const h=ji.dot(Ca),u=Yi.dot(Ca);if(h>=0&&u<=h)return e.copy(s);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(n).addScaledVector(ji,a);Ra.subVectors(t,r);const p=ji.dot(Ra),m=Yi.dot(Ra);if(m>=0&&p<=m)return e.copy(r);const _=p*l-c*m;if(_<=0&&l>=0&&m<=0)return o=l/(l-m),e.copy(n).addScaledVector(Yi,o);const g=h*m-p*u;if(g<=0&&u-h>=0&&p-m>=0)return ql.subVectors(r,s),o=(u-h)/(u-h+(p-m)),e.copy(s).addScaledVector(ql,o);const f=1/(g+_+d);return a=_*f,o=d*f,e.copy(n).addScaledVector(ji,a).addScaledVector(Yi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const gh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},dr={h:0,s:0,l:0};function Ia(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class he{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=en){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=ad(t,1),e=ee(e,0,1),n=ee(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ia(a,r,t+1/3),this.g=Ia(a,r,t),this.b=Ia(a,r,t-1/3)}return ie.colorSpaceToWorking(this,s),this}setStyle(t,e=en){function n(r){r!==void 0&&parseFloat(r)<1&&$t("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:$t("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);$t("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=en){const n=gh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):$t("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=jn(t.r),this.g=jn(t.g),this.b=jn(t.b),this}copyLinearToSRGB(t){return this.r=os(t.r),this.g=os(t.g),this.b=os(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=en){return ie.workingToColorSpace(ke.copy(this),t),Math.round(ee(ke.r*255,0,255))*65536+Math.round(ee(ke.g*255,0,255))*256+Math.round(ee(ke.b*255,0,255))}getHexString(t=en){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.workingToColorSpace(ke.copy(this),e);const n=ke.r,s=ke.g,r=ke.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.workingToColorSpace(ke.copy(this),e),t.r=ke.r,t.g=ke.g,t.b=ke.b,t}getStyle(t=en){ie.workingToColorSpace(ke.copy(this),t);const e=ke.r,n=ke.g,s=ke.b;return t!==en?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ii),this.setHSL(ii.h+t,ii.s+e,ii.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ii),t.getHSL(dr);const n=ma(ii.h,dr.h,e),s=ma(ii.s,dr.s,e),r=ma(ii.l,dr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ke=new he;he.NAMES=gh;let yd=0;class ms extends Ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yd++}),this.uuid=Ys(),this.name="",this.type="Material",this.blending=as,this.side=nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=to,this.blendDst=eo,this.blendEquation=Si,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new he(0,0,0),this.blendAlpha=0,this.depthFunc=ls,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ll,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=zi,this.stencilZFail=zi,this.stencilZPass=zi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){$t(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){$t(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==as&&(n.blending=this.blending),this.side!==nn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==to&&(n.blendSrc=this.blendSrc),this.blendDst!==eo&&(n.blendDst=this.blendDst),this.blendEquation!==Si&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ls&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ll&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==zi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==zi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==zi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Qr extends ms{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new he(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kn,this.combine=Kc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ae=new H,fr=new Kt;let Sd=0;class Ne{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Dl,this.updateRanges=[],this.gpuType=An,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)fr.fromBufferAttribute(this,e),fr.applyMatrix3(t),this.setXY(e,fr.x,fr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ys(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Qe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ys(e,this.array)),e}setX(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ys(e,this.array)),e}setY(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ys(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ys(e,this.array)),e}setW(t,e){return this.normalized&&(e=Qe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array),s=Qe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Qe(e,this.array),n=Qe(n,this.array),s=Qe(s,this.array),r=Qe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Dl&&(t.usage=this.usage),t}}class _h extends Ne{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class xh extends Ne{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class bn extends Ne{constructor(t,e,n){super(new Float32Array(t),e,n)}}let bd=0;const fn=new be,Fa=new rn,Ji=new H,cn=new Js,ws=new Js,De=new H;class ze extends Ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bd++}),this.uuid=Ys(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ph(t)?xh:_h)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return fn.makeRotationFromQuaternion(t),this.applyMatrix4(fn),this}rotateX(t){return fn.makeRotationX(t),this.applyMatrix4(fn),this}rotateY(t){return fn.makeRotationY(t),this.applyMatrix4(fn),this}rotateZ(t){return fn.makeRotationZ(t),this.applyMatrix4(fn),this}translate(t,e,n){return fn.makeTranslation(t,e,n),this.applyMatrix4(fn),this}scale(t,e,n){return fn.makeScale(t,e,n),this.applyMatrix4(fn),this}lookAt(t){return Fa.lookAt(t),Fa.updateMatrix(),this.applyMatrix4(Fa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ji).negate(),this.translate(Ji.x,Ji.y,Ji.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new bn(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&$t("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Js);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ne("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ne('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ks);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ne("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(t){const n=this.boundingSphere.center;if(cn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];ws.setFromBufferAttribute(o),this.morphTargetsRelative?(De.addVectors(cn.min,ws.min),cn.expandByPoint(De),De.addVectors(cn.max,ws.max),cn.expandByPoint(De)):(cn.expandByPoint(ws.min),cn.expandByPoint(ws.max))}cn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)De.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(De));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)De.fromBufferAttribute(o,l),c&&(Ji.fromBufferAttribute(t,l),De.add(Ji)),s=Math.max(s,n.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ne('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ne("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ne(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<n.count;C++)o[C]=new H,c[C]=new H;const l=new H,h=new H,u=new H,d=new Kt,p=new Kt,m=new Kt,_=new H,g=new H;function f(C,x,S){l.fromBufferAttribute(n,C),h.fromBufferAttribute(n,x),u.fromBufferAttribute(n,S),d.fromBufferAttribute(r,C),p.fromBufferAttribute(r,x),m.fromBufferAttribute(r,S),h.sub(l),u.sub(l),p.sub(d),m.sub(d);const L=1/(p.x*m.y-m.x*p.y);isFinite(L)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(L),g.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(L),o[C].add(_),o[x].add(_),o[S].add(_),c[C].add(g),c[x].add(g),c[S].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,x=M.length;C<x;++C){const S=M[C],L=S.start,F=S.count;for(let N=L,O=L+F;N<O;N+=3)f(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const b=new H,w=new H,v=new H,T=new H;function A(C){v.fromBufferAttribute(s,C),T.copy(v);const x=o[C];b.copy(x),b.sub(v.multiplyScalar(v.dot(x))).normalize(),w.crossVectors(T,x);const L=w.dot(c[C])<0?-1:1;a.setXYZW(C,b.x,b.y,b.z,L)}for(let C=0,x=M.length;C<x;++C){const S=M[C],L=S.start,F=S.count;for(let N=L,O=L+F;N<O;N+=3)A(t.getX(N+0)),A(t.getX(N+1)),A(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ne(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);const s=new H,r=new H,a=new H,o=new H,c=new H,l=new H,h=new H,u=new H;if(t)for(let d=0,p=t.count;d<p;d+=3){const m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)De.fromBufferAttribute(t,e),De.normalize(),t.setXYZ(e,De.x,De.y,De.z)}toNonIndexed(){function t(o,c){const l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h);let p=0,m=0;for(let _=0,g=c.length;_<g;_++){o.isInterleavedBufferAttribute?p=c[_]*o.data.stride+o.offset:p=c[_]*h;for(let f=0;f<h;f++)d[m++]=l[p++]}return new Ne(d,h,u)}if(this.index===null)return $t("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ze,n=this.index.array,s=this.attributes;for(const o in s){const c=s[o],l=t(c,n);e.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let h=0,u=l.length;h<u;h++){const d=l[h],p=t(d,n);c.push(p)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const p=l[u];h.push(p.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],u=r[l];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,h=a.length;l<h;l++){const u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const jl=new be,_i=new aa,pr=new Ks,Yl=new H,mr=new H,gr=new H,_r=new H,Na=new H,xr=new H,Jl=new H,vr=new H;class gn extends rn{constructor(t=new ze,e=new Qr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){xr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=o[c],u=r[c];h!==0&&(Na.fromBufferAttribute(u,t),a?xr.addScaledVector(Na,h):xr.addScaledVector(Na.sub(e),h))}e.add(xr)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pr.copy(n.boundingSphere),pr.applyMatrix4(r),_i.copy(t.ray).recast(t.near),!(pr.containsPoint(_i.origin)===!1&&(_i.intersectSphere(pr,Yl)===null||_i.origin.distanceToSquared(Yl)>(t.far-t.near)**2))&&(jl.copy(r).invert(),_i.copy(t.ray).applyMatrix4(jl),!(n.boundingBox!==null&&_i.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,_i)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=a[g.materialIndex],M=Math.max(g.start,p.start),b=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let w=M,v=b;w<v;w+=3){const T=o.getX(w),A=o.getX(w+1),C=o.getX(w+2);s=Mr(this,f,t,n,l,h,u,T,A,C),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const M=o.getX(g),b=o.getX(g+1),w=o.getX(g+2);s=Mr(this,a,t,n,l,h,u,M,b,w),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=a[g.materialIndex],M=Math.max(g.start,p.start),b=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let w=M,v=b;w<v;w+=3){const T=w,A=w+1,C=w+2;s=Mr(this,f,t,n,l,h,u,T,A,C),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const M=g,b=g+1,w=g+2;s=Mr(this,a,t,n,l,h,u,M,b,w),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function Ed(i,t,e,n,s,r,a,o){let c;if(t.side===sn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===nn,o),c===null)return null;vr.copy(o),vr.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(vr);return l<e.near||l>e.far?null:{distance:l,point:vr.clone(),object:i}}function Mr(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,mr),i.getVertexPosition(c,gr),i.getVertexPosition(l,_r);const h=Ed(i,t,e,n,mr,gr,_r,Jl);if(h){const u=new H;yn.getBarycoord(Jl,mr,gr,_r,u),s&&(h.uv=yn.getInterpolatedAttribute(s,o,c,l,u,new Kt)),r&&(h.uv1=yn.getInterpolatedAttribute(r,o,c,l,u,new Kt)),a&&(h.normal=yn.getInterpolatedAttribute(a,o,c,l,u,new H),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:c,c:l,normal:new H,materialIndex:0};yn.getNormal(mr,gr,_r,d.normal),h.face=d,h.barycoord=u}return h}class Zs extends ze{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],h=[],u=[];let d=0,p=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new bn(l,3)),this.setAttribute("normal",new bn(h,3)),this.setAttribute("uv",new bn(u,2));function m(_,g,f,M,b,w,v,T,A,C,x){const S=w/A,L=v/C,F=w/2,N=v/2,O=T/2,U=A+1,D=C+1;let R=0,B=0;const W=new H;for(let q=0;q<D;q++){const K=q*L-N;for(let st=0;st<U;st++){const dt=st*S-F;W[_]=dt*M,W[g]=K*b,W[f]=O,l.push(W.x,W.y,W.z),W[_]=0,W[g]=0,W[f]=T>0?1:-1,h.push(W.x,W.y,W.z),u.push(st/A),u.push(1-q/C),R+=1}}for(let q=0;q<C;q++)for(let K=0;K<A;K++){const st=d+K+U*q,dt=d+K+U*(q+1),yt=d+(K+1)+U*(q+1),Et=d+(K+1)+U*q;c.push(st,dt,Et),c.push(dt,yt,Et),B+=6}o.addGroup(p,B,x),p+=B,d+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Zs(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ds(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?($t("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function je(i){const t={};for(let e=0;e<i.length;e++){const n=ds(i[e]);for(const s in n)t[s]=n[s]}return t}function wd(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function vh(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}const Td={clone:ds,merge:je};var Ad=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class In extends ms{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ad,this.fragmentShader=Cd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ds(t.uniforms),this.uniformsGroups=wd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Mh extends rn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new be,this.projectionMatrix=new be,this.projectionMatrixInverse=new be,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const si=new H,Kl=new Kt,Zl=new Kt;class pn extends Mh{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=$o*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Gr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $o*2*Math.atan(Math.tan(Gr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){si.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(si.x,si.y).multiplyScalar(-t/si.z),si.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(si.x,si.y).multiplyScalar(-t/si.z)}getViewSize(t,e){return this.getViewBounds(t,Kl,Zl),e.subVectors(Zl,Kl)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Gr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Ki=-90,Zi=1;class Rd extends rn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new pn(Ki,Zi,t,e);s.layers=this.layers,this.add(s);const r=new pn(Ki,Zi,t,e);r.layers=this.layers,this.add(r);const a=new pn(Ki,Zi,t,e);a.layers=this.layers,this.add(a);const o=new pn(Ki,Zi,t,e);o.layers=this.layers,this.add(o);const c=new pn(Ki,Zi,t,e);c.layers=this.layers,this.add(c);const l=new pn(Ki,Zi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(const l of e)this.remove(l);if(t===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Kr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class yh extends We{constructor(t=[],e=Li,n,s,r,a,o,c,l,h){super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Sh extends Ln{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new yh(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Zs(5,5,5),r=new In({name:"CubemapFromEquirect",uniforms:ds(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:sn,blending:qn});r.uniforms.tEquirect.value=e;const a=new gn(s,r),o=e.minFilter;return e.minFilter===Ti&&(e.minFilter=He),new Rd(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}class Ns extends rn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Pd={type:"move"};class Ua{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ns,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ns,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ns,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),f=this._getHandJoint(l,_);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,m=.005;l.inputState.pinching&&d>p+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=p-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Pd)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ns;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Ld extends rn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kn,this.environmentIntensity=1,this.environmentRotation=new Kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Dd extends We{constructor(t=null,e=1,n=1,s,r,a,o,c,l=Ue,h=Ue,u,d){super(null,a,o,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Oa=new H,Id=new H,Fd=new Jt;class Hn{constructor(t=new H(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Oa.subVectors(n,e).cross(Id.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Oa),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Fd.getNormalMatrix(t),s=this.coplanarPoint(Oa).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const xi=new Ks,Nd=new Kt(.5,.5),yr=new H;class bh{constructor(t=new Hn,e=new Hn,n=new Hn,s=new Hn,r=new Hn,a=new Hn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Cn,n=!1){const s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],p=r[7],m=r[8],_=r[9],g=r[10],f=r[11],M=r[12],b=r[13],w=r[14],v=r[15];if(s[0].setComponents(l-a,p-h,f-m,v-M).normalize(),s[1].setComponents(l+a,p+h,f+m,v+M).normalize(),s[2].setComponents(l+o,p+u,f+_,v+b).normalize(),s[3].setComponents(l-o,p-u,f-_,v-b).normalize(),n)s[4].setComponents(c,d,g,w).normalize(),s[5].setComponents(l-c,p-d,f-g,v-w).normalize();else if(s[4].setComponents(l-c,p-d,f-g,v-w).normalize(),e===Cn)s[5].setComponents(l+c,p+d,f+g,v+w).normalize();else if(e===Kr)s[5].setComponents(c,d,g,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),xi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),xi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(xi)}intersectsSprite(t){xi.center.set(0,0,0);const e=Nd.distanceTo(t.center);return xi.radius=.7071067811865476+e,xi.applyMatrix4(t.matrixWorld),this.intersectsSphere(xi)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(yr.x=s.normal.x>0?t.max.x:t.min.x,yr.y=s.normal.y>0?t.max.y:t.min.y,yr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(yr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Us extends ms{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new he(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const ta=new H,ea=new H,Ql=new be,Ts=new aa,Sr=new Ks,ka=new H,tc=new H;class Hr extends rn{constructor(t=new ze,e=new Us){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)ta.fromBufferAttribute(e,s-1),ea.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=ta.distanceTo(ea);t.setAttribute("lineDistance",new bn(n,1))}else $t("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Sr.copy(n.boundingSphere),Sr.applyMatrix4(s),Sr.radius+=r,t.ray.intersectsSphere(Sr)===!1)return;Ql.copy(s).invert(),Ts.copy(t.ray).applyMatrix4(Ql);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const p=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=p,g=m-1;_<g;_+=l){const f=h.getX(_),M=h.getX(_+1),b=br(this,t,Ts,c,f,M,_);b&&e.push(b)}if(this.isLineLoop){const _=h.getX(m-1),g=h.getX(p),f=br(this,t,Ts,c,_,g,m-1);f&&e.push(f)}}else{const p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let _=p,g=m-1;_<g;_+=l){const f=br(this,t,Ts,c,_,_+1,_);f&&e.push(f)}if(this.isLineLoop){const _=br(this,t,Ts,c,m-1,p,m-1);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function br(i,t,e,n,s,r,a){const o=i.geometry.attributes.position;if(ta.fromBufferAttribute(o,s),ea.fromBufferAttribute(o,r),e.distanceSqToSegment(ta,ea,ka,tc)>n)return;ka.applyMatrix4(i.matrixWorld);const l=t.ray.origin.distanceTo(ka);if(!(l<t.near||l>t.far))return{distance:l,point:tc.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}const ec=new H,nc=new H;class Ud extends Hr{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)ec.fromBufferAttribute(e,s),nc.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ec.distanceTo(nc);t.setAttribute("lineDistance",new bn(n,1))}else $t("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Eh extends We{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class $s extends We{constructor(t,e,n=Dn,s,r,a,o=Ue,c=Ue,l,h=Jn,u=1){if(h!==Jn&&h!==Ai)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new _l(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Od extends $s{constructor(t,e=Dn,n=Li,s,r,a=Ue,o=Ue,c,l=Jn){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class wh extends We{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class Qs extends ze{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,u=t/o,d=e/c,p=[],m=[],_=[],g=[];for(let f=0;f<h;f++){const M=f*d-a;for(let b=0;b<l;b++){const w=b*u-r;m.push(w,-M,0),_.push(0,0,1),g.push(b/o),g.push(1-f/c)}}for(let f=0;f<c;f++)for(let M=0;M<o;M++){const b=M+l*f,w=M+l*(f+1),v=M+1+l*(f+1),T=M+1+l*f;p.push(b,w,T),p.push(w,v,T)}this.setIndex(p),this.setAttribute("position",new bn(m,3)),this.setAttribute("normal",new bn(_,3)),this.setAttribute("uv",new bn(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qs(t.width,t.height,t.widthSegments,t.heightSegments)}}class kd extends In{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Bd extends ms{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ju,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class zd extends ms{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class As extends ms{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new he(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=fh,this.normalScale=new Kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Th extends Mh{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Vd extends pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}const ic=new be;class Gd{constructor(t,e,n=0,s=1/0){this.ray=new aa(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new xl,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ne("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ic.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ic),this}intersectObject(t,e=!0,n=[]){return qo(t,this,n,e),n.sort(sc),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)qo(t[s],this,n,e);return n.sort(sc),n}}function sc(i,t){return i.distance-t.distance}function qo(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)qo(r[a],t,e,!0)}}class rc{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=ee(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ee(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Hd extends Ni{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){$t("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}}function ac(i,t,e,n){const s=Wd(n);switch(e){case hh:return i*t;case dh:return i*t/s.components*s.byteLength;case dl:return i*t/s.components*s.byteLength;case hs:return i*t*2/s.components*s.byteLength;case fl:return i*t*2/s.components*s.byteLength;case uh:return i*t*3/s.components*s.byteLength;case Sn:return i*t*4/s.components*s.byteLength;case pl:return i*t*4/s.components*s.byteLength;case kr:case Br:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case zr:case Vr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case mo:case _o:return Math.max(i,16)*Math.max(t,8)/4;case po:case go:return Math.max(i,8)*Math.max(t,8)/2;case xo:case vo:case yo:case So:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Mo:case bo:case Eo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case To:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ao:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Co:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ro:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Po:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Lo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Do:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Io:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case No:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Uo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Oo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ko:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Bo:case zo:case Vo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Go:case Ho:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Wo:case Xo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wd(i){switch(i){case mn:case ah:return{byteLength:1,components:1};case Hs:case oh:case Yn:return{byteLength:2,components:1};case hl:case ul:return{byteLength:2,components:4};case Dn:case cl:case An:return{byteLength:4,components:1};case lh:case ch:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ll}}));typeof window<"u"&&(window.__THREE__?$t("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ll);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ah(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Xd(i){const t=new WeakMap;function e(o,c){const l=o.array,h=o.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){const h=c.array,u=c.updateRanges;if(i.bindBuffer(l,o),u.length===0)i.bufferSubData(l,0,h);else{u.sort((p,m)=>p.start-m.start);let d=0;for(let p=1;p<u.length;p++){const m=u[d],_=u[p];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let p=0,m=u.length;p<m;p++){const _=u[p];i.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var $d=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,qd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,jd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Yd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Zd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Qd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,ef=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,af=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,of=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,uf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,df=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ff=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,gf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_f=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,xf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,vf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ef=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,wf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Tf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Af=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Cf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Pf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Df=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,If=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ff=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Nf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Uf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Of=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Bf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Hf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Xf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( vec3( 1.0 ) - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,$f=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,qf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Yf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Jf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zf=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ep=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,np=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ip=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ap=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,op=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,up=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,dp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_p=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,yp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Sp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ep=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,wp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 0, 5, phi ).x + bitangent * vogelDiskSample( 0, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 1, 5, phi ).x + bitangent * vogelDiskSample( 1, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 2, 5, phi ).x + bitangent * vogelDiskSample( 2, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 3, 5, phi ).x + bitangent * vogelDiskSample( 3, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 4, 5, phi ).x + bitangent * vogelDiskSample( 4, 5, phi ).y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadow = step( depth, dp );
			#else
				shadow = step( dp, depth );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Rp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Lp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Dp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ip=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Fp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Np=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Up=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Op=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,kp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Bp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,zp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Vp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Hp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const $p=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,qp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Yp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,tm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,em=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,nm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,im=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,am=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,om=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,um=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,fm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,_m=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ym=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Em=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Zt={alphahash_fragment:$d,alphahash_pars_fragment:qd,alphamap_fragment:jd,alphamap_pars_fragment:Yd,alphatest_fragment:Jd,alphatest_pars_fragment:Kd,aomap_fragment:Zd,aomap_pars_fragment:Qd,batching_pars_vertex:tf,batching_vertex:ef,begin_vertex:nf,beginnormal_vertex:sf,bsdfs:rf,iridescence_fragment:af,bumpmap_pars_fragment:of,clipping_planes_fragment:lf,clipping_planes_pars_fragment:cf,clipping_planes_pars_vertex:hf,clipping_planes_vertex:uf,color_fragment:df,color_pars_fragment:ff,color_pars_vertex:pf,color_vertex:mf,common:gf,cube_uv_reflection_fragment:_f,defaultnormal_vertex:xf,displacementmap_pars_vertex:vf,displacementmap_vertex:Mf,emissivemap_fragment:yf,emissivemap_pars_fragment:Sf,colorspace_fragment:bf,colorspace_pars_fragment:Ef,envmap_fragment:wf,envmap_common_pars_fragment:Tf,envmap_pars_fragment:Af,envmap_pars_vertex:Cf,envmap_physical_pars_fragment:Bf,envmap_vertex:Rf,fog_vertex:Pf,fog_pars_vertex:Lf,fog_fragment:Df,fog_pars_fragment:If,gradientmap_pars_fragment:Ff,lightmap_pars_fragment:Nf,lights_lambert_fragment:Uf,lights_lambert_pars_fragment:Of,lights_pars_begin:kf,lights_toon_fragment:zf,lights_toon_pars_fragment:Vf,lights_phong_fragment:Gf,lights_phong_pars_fragment:Hf,lights_physical_fragment:Wf,lights_physical_pars_fragment:Xf,lights_fragment_begin:$f,lights_fragment_maps:qf,lights_fragment_end:jf,logdepthbuf_fragment:Yf,logdepthbuf_pars_fragment:Jf,logdepthbuf_pars_vertex:Kf,logdepthbuf_vertex:Zf,map_fragment:Qf,map_pars_fragment:tp,map_particle_fragment:ep,map_particle_pars_fragment:np,metalnessmap_fragment:ip,metalnessmap_pars_fragment:sp,morphinstance_vertex:rp,morphcolor_vertex:ap,morphnormal_vertex:op,morphtarget_pars_vertex:lp,morphtarget_vertex:cp,normal_fragment_begin:hp,normal_fragment_maps:up,normal_pars_fragment:dp,normal_pars_vertex:fp,normal_vertex:pp,normalmap_pars_fragment:mp,clearcoat_normal_fragment_begin:gp,clearcoat_normal_fragment_maps:_p,clearcoat_pars_fragment:xp,iridescence_pars_fragment:vp,opaque_fragment:Mp,packing:yp,premultiplied_alpha_fragment:Sp,project_vertex:bp,dithering_fragment:Ep,dithering_pars_fragment:wp,roughnessmap_fragment:Tp,roughnessmap_pars_fragment:Ap,shadowmap_pars_fragment:Cp,shadowmap_pars_vertex:Rp,shadowmap_vertex:Pp,shadowmask_pars_fragment:Lp,skinbase_vertex:Dp,skinning_pars_vertex:Ip,skinning_vertex:Fp,skinnormal_vertex:Np,specularmap_fragment:Up,specularmap_pars_fragment:Op,tonemapping_fragment:kp,tonemapping_pars_fragment:Bp,transmission_fragment:zp,transmission_pars_fragment:Vp,uv_pars_fragment:Gp,uv_pars_vertex:Hp,uv_vertex:Wp,worldpos_vertex:Xp,background_vert:$p,background_frag:qp,backgroundCube_vert:jp,backgroundCube_frag:Yp,cube_vert:Jp,cube_frag:Kp,depth_vert:Zp,depth_frag:Qp,distance_vert:tm,distance_frag:em,equirect_vert:nm,equirect_frag:im,linedashed_vert:sm,linedashed_frag:rm,meshbasic_vert:am,meshbasic_frag:om,meshlambert_vert:lm,meshlambert_frag:cm,meshmatcap_vert:hm,meshmatcap_frag:um,meshnormal_vert:dm,meshnormal_frag:fm,meshphong_vert:pm,meshphong_frag:mm,meshphysical_vert:gm,meshphysical_frag:_m,meshtoon_vert:xm,meshtoon_frag:vm,points_vert:Mm,points_frag:ym,shadow_vert:Sm,shadow_frag:bm,sprite_vert:Em,sprite_frag:wm},vt={common:{diffuse:{value:new he(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Jt}},envmap:{envMap:{value:null},envMapRotation:{value:new Jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Jt},normalScale:{value:new Kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new he(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new he(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0},uvTransform:{value:new Jt}},sprite:{diffuse:{value:new he(16777215)},opacity:{value:1},center:{value:new Kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}}},Tn={basic:{uniforms:je([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:je([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new he(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:je([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new he(0)},specular:{value:new he(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:je([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new he(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:je([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new he(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:je([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:je([vt.points,vt.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:je([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:je([vt.common,vt.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:je([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:je([vt.sprite,vt.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Jt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distance:{uniforms:je([vt.common,vt.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distance_vert,fragmentShader:Zt.distance_frag},shadow:{uniforms:je([vt.lights,vt.fog,{color:{value:new he(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};Tn.physical={uniforms:je([Tn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Jt},clearcoatNormalScale:{value:new Kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Jt},sheen:{value:0},sheenColor:{value:new he(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Jt},transmissionSamplerSize:{value:new Kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Jt},attenuationDistance:{value:0},attenuationColor:{value:new he(0)},specularColor:{value:new he(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Jt},anisotropyVector:{value:new Kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Jt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};const Er={r:0,b:0,g:0},vi=new Kn,Tm=new be;function Am(i,t,e,n,s,r,a){const o=new he(0);let c=r===!0?0:1,l,h,u=null,d=0,p=null;function m(b){let w=b.isScene===!0?b.background:null;return w&&w.isTexture&&(w=(b.backgroundBlurriness>0?e:t).get(w)),w}function _(b){let w=!1;const v=m(b);v===null?f(o,c):v&&v.isColor&&(f(v,1),w=!0);const T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||w)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(b,w){const v=m(w);v&&(v.isCubeTexture||v.mapping===ra)?(h===void 0&&(h=new gn(new Zs(1,1,1),new In({name:"BackgroundCubeMaterial",uniforms:ds(Tn.backgroundCube.uniforms),vertexShader:Tn.backgroundCube.vertexShader,fragmentShader:Tn.backgroundCube.fragmentShader,side:sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,A,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),vi.copy(w.backgroundRotation),vi.x*=-1,vi.y*=-1,vi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Tm.makeRotationFromEuler(vi)),h.material.toneMapped=ie.getTransfer(v.colorSpace)!==fe,(u!==v||d!==v.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,d=v.version,p=i.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new gn(new Qs(2,2),new In({name:"BackgroundMaterial",uniforms:ds(Tn.background.uniforms),vertexShader:Tn.background.vertexShader,fragmentShader:Tn.background.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,l.material.toneMapped=ie.getTransfer(v.colorSpace)!==fe,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,p=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function f(b,w){b.getRGB(Er,vh(i)),n.buffers.color.setClear(Er.r,Er.g,Er.b,w,a)}function M(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,w=1){o.set(b),c=w,f(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(b){c=b,f(o,c)},render:_,addToRenderList:g,dispose:M}}function Cm(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(S,L,F,N,O){let U=!1;const D=u(N,F,L);r!==D&&(r=D,l(r.object)),U=p(S,N,F,O),U&&m(S,N,F,O),O!==null&&t.update(O,i.ELEMENT_ARRAY_BUFFER),(U||a)&&(a=!1,w(S,L,F,N),O!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(O).buffer))}function c(){return i.createVertexArray()}function l(S){return i.bindVertexArray(S)}function h(S){return i.deleteVertexArray(S)}function u(S,L,F){const N=F.wireframe===!0;let O=n[S.id];O===void 0&&(O={},n[S.id]=O);let U=O[L.id];U===void 0&&(U={},O[L.id]=U);let D=U[N];return D===void 0&&(D=d(c()),U[N]=D),D}function d(S){const L=[],F=[],N=[];for(let O=0;O<e;O++)L[O]=0,F[O]=0,N[O]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:F,attributeDivisors:N,object:S,attributes:{},index:null}}function p(S,L,F,N){const O=r.attributes,U=L.attributes;let D=0;const R=F.getAttributes();for(const B in R)if(R[B].location>=0){const q=O[B];let K=U[B];if(K===void 0&&(B==="instanceMatrix"&&S.instanceMatrix&&(K=S.instanceMatrix),B==="instanceColor"&&S.instanceColor&&(K=S.instanceColor)),q===void 0||q.attribute!==K||K&&q.data!==K.data)return!0;D++}return r.attributesNum!==D||r.index!==N}function m(S,L,F,N){const O={},U=L.attributes;let D=0;const R=F.getAttributes();for(const B in R)if(R[B].location>=0){let q=U[B];q===void 0&&(B==="instanceMatrix"&&S.instanceMatrix&&(q=S.instanceMatrix),B==="instanceColor"&&S.instanceColor&&(q=S.instanceColor));const K={};K.attribute=q,q&&q.data&&(K.data=q.data),O[B]=K,D++}r.attributes=O,r.attributesNum=D,r.index=N}function _(){const S=r.newAttributes;for(let L=0,F=S.length;L<F;L++)S[L]=0}function g(S){f(S,0)}function f(S,L){const F=r.newAttributes,N=r.enabledAttributes,O=r.attributeDivisors;F[S]=1,N[S]===0&&(i.enableVertexAttribArray(S),N[S]=1),O[S]!==L&&(i.vertexAttribDivisor(S,L),O[S]=L)}function M(){const S=r.newAttributes,L=r.enabledAttributes;for(let F=0,N=L.length;F<N;F++)L[F]!==S[F]&&(i.disableVertexAttribArray(F),L[F]=0)}function b(S,L,F,N,O,U,D){D===!0?i.vertexAttribIPointer(S,L,F,O,U):i.vertexAttribPointer(S,L,F,N,O,U)}function w(S,L,F,N){_();const O=N.attributes,U=F.getAttributes(),D=L.defaultAttributeValues;for(const R in U){const B=U[R];if(B.location>=0){let W=O[R];if(W===void 0&&(R==="instanceMatrix"&&S.instanceMatrix&&(W=S.instanceMatrix),R==="instanceColor"&&S.instanceColor&&(W=S.instanceColor)),W!==void 0){const q=W.normalized,K=W.itemSize,st=t.get(W);if(st===void 0)continue;const dt=st.buffer,yt=st.type,Et=st.bytesPerElement,Y=yt===i.INT||yt===i.UNSIGNED_INT||W.gpuType===cl;if(W.isInterleavedBufferAttribute){const z=W.data,nt=z.stride,Mt=W.offset;if(z.isInstancedInterleavedBuffer){for(let lt=0;lt<B.locationSize;lt++)f(B.location+lt,z.meshPerAttribute);S.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let lt=0;lt<B.locationSize;lt++)g(B.location+lt);i.bindBuffer(i.ARRAY_BUFFER,dt);for(let lt=0;lt<B.locationSize;lt++)b(B.location+lt,K/B.locationSize,yt,q,nt*Et,(Mt+K/B.locationSize*lt)*Et,Y)}else{if(W.isInstancedBufferAttribute){for(let z=0;z<B.locationSize;z++)f(B.location+z,W.meshPerAttribute);S.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let z=0;z<B.locationSize;z++)g(B.location+z);i.bindBuffer(i.ARRAY_BUFFER,dt);for(let z=0;z<B.locationSize;z++)b(B.location+z,K/B.locationSize,yt,q,K*Et,K/B.locationSize*z*Et,Y)}}else if(D!==void 0){const q=D[R];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(B.location,q);break;case 3:i.vertexAttrib3fv(B.location,q);break;case 4:i.vertexAttrib4fv(B.location,q);break;default:i.vertexAttrib1fv(B.location,q)}}}}M()}function v(){C();for(const S in n){const L=n[S];for(const F in L){const N=L[F];for(const O in N)h(N[O].object),delete N[O];delete L[F]}delete n[S]}}function T(S){if(n[S.id]===void 0)return;const L=n[S.id];for(const F in L){const N=L[F];for(const O in N)h(N[O].object),delete N[O];delete L[F]}delete n[S.id]}function A(S){for(const L in n){const F=n[L];if(F[S.id]===void 0)continue;const N=F[S.id];for(const O in N)h(N[O].object),delete N[O];delete F[S.id]}}function C(){x(),a=!0,r!==s&&(r=s,l(r.object))}function x(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:C,resetDefaultState:x,dispose:v,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:M}}function Rm(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function a(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function o(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,n,1)}function c(l,h,u,d){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<l.length;m++)a(l[m],h[m],d[m]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Pm(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==Sn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const C=A===Yn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==mn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==An&&!C)}function c(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&($t("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),v=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:w,maxSamples:v,samples:T}}function Lm(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new Hn,o=new Jt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const p=u.length!==0||d||n!==0||s;return s=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,f=i.get(u);if(!s||m===null||m.length===0||r&&!g)r?h(null):l();else{const M=r?0:n,b=M*4;let w=f.clippingState||null;c.value=w,w=h(m,d,b,p);for(let v=0;v!==b;++v)w[v]=e[v];f.clippingState=w,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const f=p+_*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<f)&&(g=new Float32Array(f));for(let b=0,w=p;b!==_;++b,w+=4)a.copy(u[b]).applyMatrix4(M,o),a.normal.toArray(g,w),g[w+3]=a.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Dm(i){let t=new WeakMap;function e(a,o){return o===co?a.mapping=Li:o===ho&&(a.mapping=cs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===co||o===ho)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Sh(c.height);return l.fromEquirectangularTexture(i,a),t.set(a,l),a.addEventListener("dispose",s),e(l.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const ui=4,oc=[.125,.215,.35,.446,.526,.582],bi=20,Im=256,Cs=new Th,lc=new he;let Ba=null,za=0,Va=0,Ga=!1;const Fm=new H;class cc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){const{size:a=256,position:o=Fm}=r;Ba=this._renderer.getRenderTarget(),za=this._renderer.getActiveCubeFace(),Va=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,o),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=dc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(Ba,za,Va),this._renderer.xr.enabled=Ga,t.scissorTest=!1,Qi(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Li||t.mapping===cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ba=this._renderer.getRenderTarget(),za=this._renderer.getActiveCubeFace(),Va=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:He,minFilter:He,generateMipmaps:!1,type:Yn,format:Sn,colorSpace:us,depthBuffer:!1},s=hc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=hc(t,e,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Nm(r)),this._blurMaterial=Om(r,t,e),this._ggxMaterial=Um(r,t,e)}return s}_compileMaterial(t){const e=new gn(new ze,t);this._renderer.compile(e,Cs)}_sceneToCubeUV(t,e,n,s,r){const c=new pn(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,p=u.toneMapping;u.getClearColor(lc),u.toneMapping=Pn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new gn(new Zs,new Qr({name:"PMREM.Background",side:sn,depthWrite:!1,depthTest:!1})));const _=this._backgroundBox,g=_.material;let f=!1;const M=t.background;M?M.isColor&&(g.color.copy(M),t.background=null,f=!0):(g.color.copy(lc),f=!0);for(let b=0;b<6;b++){const w=b%3;w===0?(c.up.set(0,l[b],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[b],r.y,r.z)):w===1?(c.up.set(0,0,l[b]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[b],r.z)):(c.up.set(0,l[b],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[b]));const v=this._cubeSize;Qi(s,w*v,b>2?v:0,v,v),u.setRenderTarget(s),f&&u.render(_,c),u.render(t,c)}u.toneMapping=p,u.autoClear=d,t.background=M}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Li||t.mapping===cs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=dc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=uc());const r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=t;const c=this._cubeSize;Qi(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,Cs)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){const s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const c=a.uniforms,l=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),u=Math.sqrt(l*l-h*h),d=0+l*1.25,p=u*d,{_lodMax:m}=this,_=this._sizeLods[n],g=3*_*(n>m-ui?n-m+ui:0),f=4*(this._cubeSize-_);c.envMap.value=t.texture,c.roughness.value=p,c.mipInt.value=m-e,Qi(r,g,f,3*_,2*_),s.setRenderTarget(r),s.render(o,Cs),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=m-n,Qi(t,g,f,3*_,2*_),s.setRenderTarget(t),s.render(o,Cs)}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ne("blur direction must be either latitudinal or longitudinal!");const h=3,u=this._lodMeshes[s];u.material=l;const d=l.uniforms,p=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*bi-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):bi;g>bi&&$t(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${bi}`);const f=[];let M=0;for(let A=0;A<bi;++A){const C=A/_,x=Math.exp(-C*C/2);f.push(x),A===0?M+=x:A<g&&(M+=2*x)}for(let A=0;A<f.length;A++)f[A]=f[A]/M;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:b}=this;d.dTheta.value=m,d.mipInt.value=b-n;const w=this._sizeLods[s],v=3*w*(s>b-ui?s-b+ui:0),T=4*(this._cubeSize-w);Qi(e,v,T,3*w,2*w),c.setRenderTarget(e),c.render(u,Cs)}}function Nm(i){const t=[],e=[],n=[];let s=i;const r=i-ui+1+oc.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let c=1/o;a>i-ui?c=oc[a-i+ui-1]:a===0&&(c=0),e.push(c);const l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,_=3,g=2,f=1,M=new Float32Array(_*m*p),b=new Float32Array(g*m*p),w=new Float32Array(f*m*p);for(let T=0;T<p;T++){const A=T%3*2/3-1,C=T>2?0:-1,x=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];M.set(x,_*m*T),b.set(d,g*m*T);const S=[T,T,T,T,T,T];w.set(S,f*m*T)}const v=new ze;v.setAttribute("position",new Ne(M,_)),v.setAttribute("uv",new Ne(b,g)),v.setAttribute("faceIndex",new Ne(w,f)),n.push(new gn(v,null)),s>ui&&s--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function hc(i,t,e){const n=new Ln(i,t,e);return n.texture.mapping=ra,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Qi(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Um(i,t,e){return new In({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Im,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:oa(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function Om(i,t,e){const n=new Float32Array(bi),s=new H(0,1,0);return new In({name:"SphericalGaussianBlur",defines:{n:bi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:oa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function uc(){return new In({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:oa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function dc(){return new In({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:oa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:qn,depthTest:!1,depthWrite:!1})}function oa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function km(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===co||c===ho,h=c===Li||c===cs;if(l||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new cc(i)),u=l?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const p=o.image;return l&&p&&p.height>0||h&&p&&s(p)?(e===null&&(e=new cc(i)),u=l?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function s(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){const c=o.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Bm(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&Xs("WebGLRenderer: "+n+" extension not supported."),s}}}function zm(i,t,e,n){const s={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const m in d.attributes)t.remove(d.attributes[m]);d.removeEventListener("dispose",a),delete s[d.id];const p=r.get(d);p&&(t.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,e.memory.geometries++),d}function c(u){const d=u.attributes;for(const p in d)t.update(d[p],i.ARRAY_BUFFER)}function l(u){const d=[],p=u.index,m=u.attributes.position;let _=0;if(p!==null){const M=p.array;_=p.version;for(let b=0,w=M.length;b<w;b+=3){const v=M[b+0],T=M[b+1],A=M[b+2];d.push(v,T,T,A,A,v)}}else if(m!==void 0){const M=m.array;_=m.version;for(let b=0,w=M.length/3-1;b<w;b+=3){const v=b+0,T=b+1,A=b+2;d.push(v,T,T,A,A,v)}}else return;const g=new(ph(d)?xh:_h)(d,1);g.version=_;const f=r.get(u);f&&t.remove(f),r.set(u,g)}function h(u){const d=r.get(u);if(d){const p=u.index;p!==null&&d.version<p.version&&l(u)}else l(u);return r.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function Vm(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function c(d,p){i.drawElements(n,p,r,d*a),e.update(p,n,1)}function l(d,p,m){m!==0&&(i.drawElementsInstanced(n,p,r,d*a,m),e.update(p,n,m))}function h(d,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,m);let g=0;for(let f=0;f<m;f++)g+=p[f];e.update(g,n,1)}function u(d,p,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<d.length;f++)l(d[f]/a,p[f],_[f]);else{g.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,_,0,m);let f=0;for(let M=0;M<m;M++)f+=p[M]*_[M];e.update(f,n,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Gm(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:ne("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Hm(i,t,e){const n=new WeakMap,s=new we;function r(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let x=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",x)};d!==void 0&&d.texture.dispose();const p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let b=0;p===!0&&(b=1),m===!0&&(b=2),_===!0&&(b=3);let w=o.attributes.position.count*b,v=1;w>t.maxTextureSize&&(v=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const T=new Float32Array(w*v*4*u),A=new mh(T,w,v,u);A.type=An,A.needsUpdate=!0;const C=b*4;for(let S=0;S<u;S++){const L=g[S],F=f[S],N=M[S],O=w*v*4*S;for(let U=0;U<L.count;U++){const D=U*C;p===!0&&(s.fromBufferAttribute(L,U),T[O+D+0]=s.x,T[O+D+1]=s.y,T[O+D+2]=s.z,T[O+D+3]=0),m===!0&&(s.fromBufferAttribute(F,U),T[O+D+4]=s.x,T[O+D+5]=s.y,T[O+D+6]=s.z,T[O+D+7]=0),_===!0&&(s.fromBufferAttribute(N,U),T[O+D+8]=s.x,T[O+D+9]=s.y,T[O+D+10]=s.z,T[O+D+11]=N.itemSize===4?s.w:1)}}d={count:u,texture:A,size:new Kt(w,v)},n.set(o,d),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let p=0;for(let _=0;_<l.length;_++)p+=l[_];const m=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Wm(i,t,e,n){let s=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function a(){s=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:a}}const Xm={[Zc]:"LINEAR_TONE_MAPPING",[Qc]:"REINHARD_TONE_MAPPING",[th]:"CINEON_TONE_MAPPING",[eh]:"ACES_FILMIC_TONE_MAPPING",[ih]:"AGX_TONE_MAPPING",[sh]:"NEUTRAL_TONE_MAPPING",[nh]:"CUSTOM_TONE_MAPPING"};function $m(i,t,e,n,s){const r=new Ln(t,e,{type:i,depthBuffer:n,stencilBuffer:s}),a=new Ln(t,e,{type:Yn,depthBuffer:!1,stencilBuffer:!1}),o=new ze;o.setAttribute("position",new bn([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new bn([0,2,0,0,2,0],2));const c=new kd({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),l=new gn(o,c),h=new Th(-1,1,1,-1,0,1);let u=null,d=null,p=!1,m,_=null,g=[],f=!1;this.setSize=function(M,b){r.setSize(M,b),a.setSize(M,b);for(let w=0;w<g.length;w++){const v=g[w];v.setSize&&v.setSize(M,b)}},this.setEffects=function(M){g=M,f=g.length>0&&g[0].isRenderPass===!0;const b=r.width,w=r.height;for(let v=0;v<g.length;v++){const T=g[v];T.setSize&&T.setSize(b,w)}},this.begin=function(M,b){if(p||M.toneMapping===Pn&&g.length===0)return!1;if(_=b,b!==null){const w=b.width,v=b.height;(r.width!==w||r.height!==v)&&this.setSize(w,v)}return f===!1&&M.setRenderTarget(r),m=M.toneMapping,M.toneMapping=Pn,!0},this.hasRenderPass=function(){return f},this.end=function(M,b){M.toneMapping=m,p=!0;let w=r,v=a;for(let T=0;T<g.length;T++){const A=g[T];if(A.enabled!==!1&&(A.render(M,v,w,b),A.needsSwap!==!1)){const C=w;w=v,v=C}}if(u!==M.outputColorSpace||d!==M.toneMapping){u=M.outputColorSpace,d=M.toneMapping,c.defines={},ie.getTransfer(u)===fe&&(c.defines.SRGB_TRANSFER="");const T=Xm[d];T&&(c.defines[T]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=w.texture,M.setRenderTarget(_),M.render(l,h),_=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),c.dispose()}}const Ch=new We,jo=new $s(1,1),Rh=new mh,Ph=new fd,Lh=new yh,fc=[],pc=[],mc=new Float32Array(16),gc=new Float32Array(9),_c=new Float32Array(4);function gs(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=fc[s];if(r===void 0&&(r=new Float32Array(s),fc[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Pe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Le(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function la(i,t){let e=pc[t];e===void 0&&(e=new Int32Array(t),pc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function qm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function jm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2fv(this.addr,t),Le(e,t)}}function Ym(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Pe(e,t))return;i.uniform3fv(this.addr,t),Le(e,t)}}function Jm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4fv(this.addr,t),Le(e,t)}}function Km(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;_c.set(n),i.uniformMatrix2fv(this.addr,!1,_c),Le(e,n)}}function Zm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;gc.set(n),i.uniformMatrix3fv(this.addr,!1,gc),Le(e,n)}}function Qm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Pe(e,n))return;mc.set(n),i.uniformMatrix4fv(this.addr,!1,mc),Le(e,n)}}function tg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function eg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2iv(this.addr,t),Le(e,t)}}function ng(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;i.uniform3iv(this.addr,t),Le(e,t)}}function ig(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4iv(this.addr,t),Le(e,t)}}function sg(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function rg(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;i.uniform2uiv(this.addr,t),Le(e,t)}}function ag(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;i.uniform3uiv(this.addr,t),Le(e,t)}}function og(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;i.uniform4uiv(this.addr,t),Le(e,t)}}function lg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(jo.compareFunction=e.isReversedDepthBuffer()?gl:ml,r=jo):r=Ch,e.setTexture2D(t||r,s)}function cg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ph,s)}function hg(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Lh,s)}function ug(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Rh,s)}function dg(i){switch(i){case 5126:return qm;case 35664:return jm;case 35665:return Ym;case 35666:return Jm;case 35674:return Km;case 35675:return Zm;case 35676:return Qm;case 5124:case 35670:return tg;case 35667:case 35671:return eg;case 35668:case 35672:return ng;case 35669:case 35673:return ig;case 5125:return sg;case 36294:return rg;case 36295:return ag;case 36296:return og;case 35678:case 36198:case 36298:case 36306:case 35682:return lg;case 35679:case 36299:case 36307:return cg;case 35680:case 36300:case 36308:case 36293:return hg;case 36289:case 36303:case 36311:case 36292:return ug}}function fg(i,t){i.uniform1fv(this.addr,t)}function pg(i,t){const e=gs(t,this.size,2);i.uniform2fv(this.addr,e)}function mg(i,t){const e=gs(t,this.size,3);i.uniform3fv(this.addr,e)}function gg(i,t){const e=gs(t,this.size,4);i.uniform4fv(this.addr,e)}function _g(i,t){const e=gs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function xg(i,t){const e=gs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function vg(i,t){const e=gs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Mg(i,t){i.uniform1iv(this.addr,t)}function yg(i,t){i.uniform2iv(this.addr,t)}function Sg(i,t){i.uniform3iv(this.addr,t)}function bg(i,t){i.uniform4iv(this.addr,t)}function Eg(i,t){i.uniform1uiv(this.addr,t)}function wg(i,t){i.uniform2uiv(this.addr,t)}function Tg(i,t){i.uniform3uiv(this.addr,t)}function Ag(i,t){i.uniform4uiv(this.addr,t)}function Cg(i,t,e){const n=this.cache,s=t.length,r=la(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=jo:a=Ch;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Rg(i,t,e){const n=this.cache,s=t.length,r=la(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Ph,r[a])}function Pg(i,t,e){const n=this.cache,s=t.length,r=la(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Lh,r[a])}function Lg(i,t,e){const n=this.cache,s=t.length,r=la(e,s);Pe(n,r)||(i.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Rh,r[a])}function Dg(i){switch(i){case 5126:return fg;case 35664:return pg;case 35665:return mg;case 35666:return gg;case 35674:return _g;case 35675:return xg;case 35676:return vg;case 5124:case 35670:return Mg;case 35667:case 35671:return yg;case 35668:case 35672:return Sg;case 35669:case 35673:return bg;case 5125:return Eg;case 36294:return wg;case 36295:return Tg;case 36296:return Ag;case 35678:case 36198:case 36298:case 36306:case 35682:return Cg;case 35679:case 36299:case 36307:return Rg;case 35680:case 36300:case 36308:case 36293:return Pg;case 36289:case 36303:case 36311:case 36292:return Lg}}class Ig{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=dg(e.type)}}class Fg{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Dg(e.type)}}class Ng{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const Ha=/(\w+)(\])?(\[|\.)?/g;function xc(i,t){i.seq.push(t),i.map[t.id]=t}function Ug(i,t,e){const n=i.name,s=n.length;for(Ha.lastIndex=0;;){const r=Ha.exec(n),a=Ha.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){xc(e,l===void 0?new Ig(o,i,t):new Fg(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new Ng(o),xc(e,u)),e=u}}}class Wr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);Ug(o,c,this)}const s=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function vc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Og=37297;let kg=0;function Bg(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Mc=new Jt;function zg(i){ie._getMatrix(Mc,ie.workingColorSpace,i);const t=`mat3( ${Mc.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(i)){case Jr:return[t,"LinearTransferOETF"];case fe:return[t,"sRGBTransferOETF"];default:return $t("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function yc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Bg(i.getShaderSource(t),o)}else return r}function Vg(i,t){const e=zg(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}const Gg={[Zc]:"Linear",[Qc]:"Reinhard",[th]:"Cineon",[eh]:"ACESFilmic",[ih]:"AgX",[sh]:"Neutral",[nh]:"Custom"};function Hg(i,t){const e=Gg[t];return e===void 0?($t("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const wr=new H;function Wg(){ie.getLuminanceCoefficients(wr);const i=wr.x.toFixed(4),t=wr.y.toFixed(4),e=wr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Os).join(`
`)}function $g(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function qg(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Os(i){return i!==""}function Sc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function bc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const jg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yo(i){return i.replace(jg,Jg)}const Yg=new Map;function Jg(i,t){let e=Zt[t];if(e===void 0){const n=Yg.get(t);if(n!==void 0)e=Zt[n],$t('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Yo(e)}const Kg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ec(i){return i.replace(Kg,Zg)}function Zg(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function wc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Qg={[Or]:"SHADOWMAP_TYPE_PCF",[Fs]:"SHADOWMAP_TYPE_VSM"};function t_(i){return Qg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const e_={[Li]:"ENVMAP_TYPE_CUBE",[cs]:"ENVMAP_TYPE_CUBE",[ra]:"ENVMAP_TYPE_CUBE_UV"};function n_(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":e_[i.envMapMode]||"ENVMAP_TYPE_CUBE"}const i_={[cs]:"ENVMAP_MODE_REFRACTION"};function s_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":i_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const r_={[Kc]:"ENVMAP_BLENDING_MULTIPLY",[qu]:"ENVMAP_BLENDING_MIX",[ju]:"ENVMAP_BLENDING_ADD"};function a_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":r_[i.combine]||"ENVMAP_BLENDING_NONE"}function o_(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function l_(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=t_(e),l=n_(e),h=s_(e),u=a_(e),d=o_(e),p=Xg(e),m=$g(r),_=s.createProgram();let g,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Os).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Os).join(`
`),f.length>0&&(f+=`
`)):(g=[wc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Os).join(`
`),f=[wc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pn?"#define TONE_MAPPING":"",e.toneMapping!==Pn?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Pn?Hg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,Vg("linearToOutputTexel",e.outputColorSpace),Wg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Os).join(`
`)),a=Yo(a),a=Sc(a,e),a=bc(a,e),o=Yo(o),o=Sc(o,e),o=bc(o,e),a=Ec(a),o=Ec(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",e.glslVersion===Fl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Fl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const b=M+g+a,w=M+f+o,v=vc(s,s.VERTEX_SHADER,b),T=vc(s,s.FRAGMENT_SHADER,w);s.attachShader(_,v),s.attachShader(_,T),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(L){if(i.debug.checkShaderErrors){const F=s.getProgramInfoLog(_)||"",N=s.getShaderInfoLog(v)||"",O=s.getShaderInfoLog(T)||"",U=F.trim(),D=N.trim(),R=O.trim();let B=!0,W=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,v,T);else{const q=yc(s,v,"vertex"),K=yc(s,T,"fragment");ne("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+U+`
`+q+`
`+K)}else U!==""?$t("WebGLProgram: Program Info Log:",U):(D===""||R==="")&&(W=!1);W&&(L.diagnostics={runnable:B,programLog:U,vertexShader:{log:D,prefix:g},fragmentShader:{log:R,prefix:f}})}s.deleteShader(v),s.deleteShader(T),C=new Wr(s,_),x=qg(s,_)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let x;this.getAttributes=function(){return x===void 0&&A(this),x};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(_,Og)),S},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=kg++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=v,this.fragmentShader=T,this}let c_=0;class h_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new u_(t),e.set(t,n)),n}}class u_{constructor(t){this.id=c_++,this.code=t,this.usedTimes=0}}function d_(i,t,e,n,s,r,a){const o=new xl,c=new h_,l=new Set,h=[],u=new Map,d=s.logarithmicDepthBuffer;let p=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(x){return l.add(x),x===0?"uv":`uv${x}`}function g(x,S,L,F,N){const O=F.fog,U=N.geometry,D=x.isMeshStandardMaterial?F.environment:null,R=(x.isMeshStandardMaterial?e:t).get(x.envMap||D),B=R&&R.mapping===ra?R.image.height:null,W=m[x.type];x.precision!==null&&(p=s.getMaxPrecision(x.precision),p!==x.precision&&$t("WebGLProgram.getParameters:",x.precision,"not supported, using",p,"instead."));const q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,K=q!==void 0?q.length:0;let st=0;U.morphAttributes.position!==void 0&&(st=1),U.morphAttributes.normal!==void 0&&(st=2),U.morphAttributes.color!==void 0&&(st=3);let dt,yt,Et,Y;if(W){const te=Tn[W];dt=te.vertexShader,yt=te.fragmentShader}else dt=x.vertexShader,yt=x.fragmentShader,c.update(x),Et=c.getVertexShaderID(x),Y=c.getFragmentShaderID(x);const z=i.getRenderTarget(),nt=i.state.buffers.depth.getReversed(),Mt=N.isInstancedMesh===!0,lt=N.isBatchedMesh===!0,At=!!x.map,Ct=!!x.matcap,mt=!!R,Ft=!!x.aoMap,Nt=!!x.lightMap,_t=!!x.bumpMap,kt=!!x.normalMap,I=!!x.displacementMap,xe=!!x.emissiveMap,Qt=!!x.metalnessMap,oe=!!x.roughnessMap,Rt=x.anisotropy>0,P=x.clearcoat>0,y=x.dispersion>0,G=x.iridescence>0,Z=x.sheen>0,it=x.transmission>0,J=Rt&&!!x.anisotropyMap,Lt=P&&!!x.clearcoatMap,ht=P&&!!x.clearcoatNormalMap,Dt=P&&!!x.clearcoatRoughnessMap,Wt=G&&!!x.iridescenceMap,at=G&&!!x.iridescenceThicknessMap,pt=Z&&!!x.sheenColorMap,Pt=Z&&!!x.sheenRoughnessMap,Ut=!!x.specularMap,ct=!!x.specularColorMap,jt=!!x.specularIntensityMap,V=it&&!!x.transmissionMap,xt=it&&!!x.thicknessMap,ot=!!x.gradientMap,St=!!x.alphaMap,rt=x.alphaTest>0,et=!!x.alphaHash,ut=!!x.extensions;let qt=Pn;x.toneMapped&&(z===null||z.isXRRenderTarget===!0)&&(qt=i.toneMapping);const le={shaderID:W,shaderType:x.type,shaderName:x.name,vertexShader:dt,fragmentShader:yt,defines:x.defines,customVertexShaderID:Et,customFragmentShaderID:Y,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:p,batching:lt,batchingColor:lt&&N._colorsTexture!==null,instancing:Mt,instancingColor:Mt&&N.instanceColor!==null,instancingMorph:Mt&&N.morphTexture!==null,outputColorSpace:z===null?i.outputColorSpace:z.isXRRenderTarget===!0?z.texture.colorSpace:us,alphaToCoverage:!!x.alphaToCoverage,map:At,matcap:Ct,envMap:mt,envMapMode:mt&&R.mapping,envMapCubeUVHeight:B,aoMap:Ft,lightMap:Nt,bumpMap:_t,normalMap:kt,displacementMap:I,emissiveMap:xe,normalMapObjectSpace:kt&&x.normalMapType===Ku,normalMapTangentSpace:kt&&x.normalMapType===fh,metalnessMap:Qt,roughnessMap:oe,anisotropy:Rt,anisotropyMap:J,clearcoat:P,clearcoatMap:Lt,clearcoatNormalMap:ht,clearcoatRoughnessMap:Dt,dispersion:y,iridescence:G,iridescenceMap:Wt,iridescenceThicknessMap:at,sheen:Z,sheenColorMap:pt,sheenRoughnessMap:Pt,specularMap:Ut,specularColorMap:ct,specularIntensityMap:jt,transmission:it,transmissionMap:V,thicknessMap:xt,gradientMap:ot,opaque:x.transparent===!1&&x.blending===as&&x.alphaToCoverage===!1,alphaMap:St,alphaTest:rt,alphaHash:et,combine:x.combine,mapUv:At&&_(x.map.channel),aoMapUv:Ft&&_(x.aoMap.channel),lightMapUv:Nt&&_(x.lightMap.channel),bumpMapUv:_t&&_(x.bumpMap.channel),normalMapUv:kt&&_(x.normalMap.channel),displacementMapUv:I&&_(x.displacementMap.channel),emissiveMapUv:xe&&_(x.emissiveMap.channel),metalnessMapUv:Qt&&_(x.metalnessMap.channel),roughnessMapUv:oe&&_(x.roughnessMap.channel),anisotropyMapUv:J&&_(x.anisotropyMap.channel),clearcoatMapUv:Lt&&_(x.clearcoatMap.channel),clearcoatNormalMapUv:ht&&_(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Dt&&_(x.clearcoatRoughnessMap.channel),iridescenceMapUv:Wt&&_(x.iridescenceMap.channel),iridescenceThicknessMapUv:at&&_(x.iridescenceThicknessMap.channel),sheenColorMapUv:pt&&_(x.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&_(x.sheenRoughnessMap.channel),specularMapUv:Ut&&_(x.specularMap.channel),specularColorMapUv:ct&&_(x.specularColorMap.channel),specularIntensityMapUv:jt&&_(x.specularIntensityMap.channel),transmissionMapUv:V&&_(x.transmissionMap.channel),thicknessMapUv:xt&&_(x.thicknessMap.channel),alphaMapUv:St&&_(x.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(kt||Rt),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!U.attributes.uv&&(At||St),fog:!!O,useFog:x.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:x.flatShading===!0&&x.wireframe===!1,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:nt,skinning:N.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:K,morphTextureStride:st,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:qt,decodeVideoTexture:At&&x.map.isVideoTexture===!0&&ie.getTransfer(x.map.colorSpace)===fe,decodeVideoTextureEmissive:xe&&x.emissiveMap.isVideoTexture===!0&&ie.getTransfer(x.emissiveMap.colorSpace)===fe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Wn,flipSided:x.side===sn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ut&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ut&&x.extensions.multiDraw===!0||lt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return le.vertexUv1s=l.has(1),le.vertexUv2s=l.has(2),le.vertexUv3s=l.has(3),l.clear(),le}function f(x){const S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(const L in x.defines)S.push(L),S.push(x.defines[L]);return x.isRawShaderMaterial===!1&&(M(S,x),b(S,x),S.push(i.outputColorSpace)),S.push(x.customProgramCacheKey),S.join()}function M(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapCubeUVHeight),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.morphAttributeCount),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbes),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function b(x,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),x.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),x.push(o.mask)}function w(x){const S=m[x.type];let L;if(S){const F=Tn[S];L=Td.clone(F.uniforms)}else L=x.uniforms;return L}function v(x,S){let L=u.get(S);return L!==void 0?++L.usedTimes:(L=new l_(i,S,x,r),h.push(L),u.set(S,L)),L}function T(x){if(--x.usedTimes===0){const S=h.indexOf(x);h[S]=h[h.length-1],h.pop(),u.delete(x.cacheKey),x.destroy()}}function A(x){c.remove(x)}function C(){c.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:w,acquireProgram:v,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:C}}function f_(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function p_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Tc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ac(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,d,p,m,_,g){let f=i[t];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},i[t]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=m,f.renderOrder=u.renderOrder,f.z=_,f.group=g),t++,f}function o(u,d,p,m,_,g){const f=a(u,d,p,m,_,g);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):e.push(f)}function c(u,d,p,m,_,g){const f=a(u,d,p,m,_,g);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):e.unshift(f)}function l(u,d){e.length>1&&e.sort(u||p_),n.length>1&&n.sort(d||Tc),s.length>1&&s.sort(d||Tc)}function h(){for(let u=t,d=i.length;u<d;u++){const p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function m_(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new Ac,i.set(n,[a])):s>=r.length?(a=new Ac,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function g_(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new H,color:new he};break;case"SpotLight":e={position:new H,direction:new H,color:new he,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new H,color:new he,distance:0,decay:0};break;case"HemisphereLight":e={direction:new H,skyColor:new he,groundColor:new he};break;case"RectAreaLight":e={color:new he,position:new H,halfWidth:new H,halfHeight:new H};break}return i[t.id]=e,e}}}function __(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let x_=0;function v_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function M_(i){const t=new g_,e=__(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new H);const s=new H,r=new be,a=new be;function o(l){let h=0,u=0,d=0;for(let x=0;x<9;x++)n.probe[x].set(0,0,0);let p=0,m=0,_=0,g=0,f=0,M=0,b=0,w=0,v=0,T=0,A=0;l.sort(v_);for(let x=0,S=l.length;x<S;x++){const L=l[x],F=L.color,N=L.intensity,O=L.distance;let U=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===hs?U=L.shadow.map.texture:U=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=F.r*N,u+=F.g*N,d+=F.b*N;else if(L.isLightProbe){for(let D=0;D<9;D++)n.probe[D].addScaledVector(L.sh.coefficients[D],N);A++}else if(L.isDirectionalLight){const D=t.get(L);if(D.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const R=L.shadow,B=e.get(L);B.shadowIntensity=R.intensity,B.shadowBias=R.bias,B.shadowNormalBias=R.normalBias,B.shadowRadius=R.radius,B.shadowMapSize=R.mapSize,n.directionalShadow[p]=B,n.directionalShadowMap[p]=U,n.directionalShadowMatrix[p]=L.shadow.matrix,M++}n.directional[p]=D,p++}else if(L.isSpotLight){const D=t.get(L);D.position.setFromMatrixPosition(L.matrixWorld),D.color.copy(F).multiplyScalar(N),D.distance=O,D.coneCos=Math.cos(L.angle),D.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),D.decay=L.decay,n.spot[_]=D;const R=L.shadow;if(L.map&&(n.spotLightMap[v]=L.map,v++,R.updateMatrices(L),L.castShadow&&T++),n.spotLightMatrix[_]=R.matrix,L.castShadow){const B=e.get(L);B.shadowIntensity=R.intensity,B.shadowBias=R.bias,B.shadowNormalBias=R.normalBias,B.shadowRadius=R.radius,B.shadowMapSize=R.mapSize,n.spotShadow[_]=B,n.spotShadowMap[_]=U,w++}_++}else if(L.isRectAreaLight){const D=t.get(L);D.color.copy(F).multiplyScalar(N),D.halfWidth.set(L.width*.5,0,0),D.halfHeight.set(0,L.height*.5,0),n.rectArea[g]=D,g++}else if(L.isPointLight){const D=t.get(L);if(D.color.copy(L.color).multiplyScalar(L.intensity),D.distance=L.distance,D.decay=L.decay,L.castShadow){const R=L.shadow,B=e.get(L);B.shadowIntensity=R.intensity,B.shadowBias=R.bias,B.shadowNormalBias=R.normalBias,B.shadowRadius=R.radius,B.shadowMapSize=R.mapSize,B.shadowCameraNear=R.camera.near,B.shadowCameraFar=R.camera.far,n.pointShadow[m]=B,n.pointShadowMap[m]=U,n.pointShadowMatrix[m]=L.shadow.matrix,b++}n.point[m]=D,m++}else if(L.isHemisphereLight){const D=t.get(L);D.skyColor.copy(L.color).multiplyScalar(N),D.groundColor.copy(L.groundColor).multiplyScalar(N),n.hemi[f]=D,f++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=vt.LTC_FLOAT_1,n.rectAreaLTC2=vt.LTC_FLOAT_2):(n.rectAreaLTC1=vt.LTC_HALF_1,n.rectAreaLTC2=vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.directionalLength!==p||C.pointLength!==m||C.spotLength!==_||C.rectAreaLength!==g||C.hemiLength!==f||C.numDirectionalShadows!==M||C.numPointShadows!==b||C.numSpotShadows!==w||C.numSpotMaps!==v||C.numLightProbes!==A)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=w,n.spotShadowMap.length=w,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=w+v-T,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,C.directionalLength=p,C.pointLength=m,C.spotLength=_,C.rectAreaLength=g,C.hemiLength=f,C.numDirectionalShadows=M,C.numPointShadows=b,C.numSpotShadows=w,C.numSpotMaps=v,C.numLightProbes=A,n.version=x_++)}function c(l,h){let u=0,d=0,p=0,m=0,_=0;const g=h.matrixWorldInverse;for(let f=0,M=l.length;f<M;f++){const b=l[f];if(b.isDirectionalLight){const w=n.directional[u];w.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),u++}else if(b.isSpotLight){const w=n.spot[p];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),p++}else if(b.isRectAreaLight){const w=n.rectArea[m];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(b.width*.5,0,0),w.halfHeight.set(0,b.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){const w=n.point[d];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),d++}else if(b.isHemisphereLight){const w=n.hemi[_];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(g),_++}}}return{setup:o,setupView:c,state:n}}function Cc(i){const t=new M_(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function y_(i){let t=new WeakMap;function e(s,r=0){const a=t.get(s);let o;return a===void 0?(o=new Cc(i),t.set(s,[o])):r>=a.length?(o=new Cc(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const S_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,b_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,E_=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],w_=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],Rc=new be,Rs=new H,Wa=new H;function T_(i,t,e){let n=new bh;const s=new Kt,r=new Kt,a=new we,o=new Bd,c=new zd,l={},h=e.maxTextureSize,u={[nn]:sn,[sn]:nn,[Wn]:Wn},d=new In({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Kt},radius:{value:4}},vertexShader:S_,fragmentShader:b_}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const m=new ze;m.setAttribute("position",new Ne(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new gn(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Or;let f=this.type;this.render=function(T,A,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;T.type===Cu&&($t("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),T.type=Or);const x=i.getRenderTarget(),S=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),F=i.state;F.setBlending(qn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const N=f!==this.type;N&&A.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(U=>U.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,U=T.length;O<U;O++){const D=T[O],R=D.shadow;if(R===void 0){$t("WebGLShadowMap:",D,"has no shadow.");continue}if(R.autoUpdate===!1&&R.needsUpdate===!1)continue;s.copy(R.mapSize);const B=R.getFrameExtents();if(s.multiply(B),r.copy(R.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/B.x),s.x=r.x*B.x,R.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/B.y),s.y=r.y*B.y,R.mapSize.y=r.y)),R.map===null||N===!0){if(R.map!==null&&(R.map.depthTexture!==null&&(R.map.depthTexture.dispose(),R.map.depthTexture=null),R.map.dispose()),this.type===Fs){if(D.isPointLight){$t("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}R.map=new Ln(s.x,s.y,{format:hs,type:Yn,minFilter:He,magFilter:He,generateMipmaps:!1}),R.map.texture.name=D.name+".shadowMap",R.map.depthTexture=new $s(s.x,s.y,An),R.map.depthTexture.name=D.name+".shadowMapDepth",R.map.depthTexture.format=Jn,R.map.depthTexture.compareFunction=null,R.map.depthTexture.minFilter=Ue,R.map.depthTexture.magFilter=Ue}else{D.isPointLight?(R.map=new Sh(s.x),R.map.depthTexture=new Od(s.x,Dn)):(R.map=new Ln(s.x,s.y),R.map.depthTexture=new $s(s.x,s.y,Dn)),R.map.depthTexture.name=D.name+".shadowMap",R.map.depthTexture.format=Jn;const q=i.state.buffers.depth.getReversed();this.type===Or?(R.map.depthTexture.compareFunction=q?gl:ml,R.map.depthTexture.minFilter=He,R.map.depthTexture.magFilter=He):(R.map.depthTexture.compareFunction=null,R.map.depthTexture.minFilter=Ue,R.map.depthTexture.magFilter=Ue)}R.camera.updateProjectionMatrix()}const W=R.map.isWebGLCubeRenderTarget?6:1;for(let q=0;q<W;q++){if(R.map.isWebGLCubeRenderTarget)i.setRenderTarget(R.map,q),i.clear();else{q===0&&(i.setRenderTarget(R.map),i.clear());const K=R.getViewport(q);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),F.viewport(a)}if(D.isPointLight){const K=R.camera,st=R.matrix,dt=D.distance||K.far;dt!==K.far&&(K.far=dt,K.updateProjectionMatrix()),Rs.setFromMatrixPosition(D.matrixWorld),K.position.copy(Rs),Wa.copy(K.position),Wa.add(E_[q]),K.up.copy(w_[q]),K.lookAt(Wa),K.updateMatrixWorld(),st.makeTranslation(-Rs.x,-Rs.y,-Rs.z),Rc.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),R._frustum.setFromProjectionMatrix(Rc,K.coordinateSystem,K.reversedDepth)}else R.updateMatrices(D);n=R.getFrustum(),w(A,C,R.camera,D,this.type)}R.isPointLightShadow!==!0&&this.type===Fs&&M(R,C),R.needsUpdate=!1}f=this.type,g.needsUpdate=!1,i.setRenderTarget(x,S,L)};function M(T,A){const C=t.update(_);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Ln(s.x,s.y,{format:hs,type:Yn})),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(A,null,C,d,_,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(A,null,C,p,_,null)}function b(T,A,C,x){let S=null;const L=C.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(L!==void 0)S=L;else if(S=C.isPointLight===!0?c:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){const F=S.uuid,N=A.uuid;let O=l[F];O===void 0&&(O={},l[F]=O);let U=O[N];U===void 0&&(U=S.clone(),O[N]=U,A.addEventListener("dispose",v)),S=U}if(S.visible=A.visible,S.wireframe=A.wireframe,x===Fs?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:u[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,C.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const F=i.properties.get(S);F.light=C}return S}function w(T,A,C,x,S){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&S===Fs)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,T.matrixWorld);const N=t.update(T),O=T.material;if(Array.isArray(O)){const U=N.groups;for(let D=0,R=U.length;D<R;D++){const B=U[D],W=O[B.materialIndex];if(W&&W.visible){const q=b(T,W,x,S);T.onBeforeShadow(i,T,A,C,N,q,B),i.renderBufferDirect(C,null,N,q,T,B),T.onAfterShadow(i,T,A,C,N,q,B)}}}else if(O.visible){const U=b(T,O,x,S);T.onBeforeShadow(i,T,A,C,N,U,null),i.renderBufferDirect(C,null,N,U,T,null),T.onAfterShadow(i,T,A,C,N,U,null)}}const F=T.children;for(let N=0,O=F.length;N<O;N++)w(F[N],A,C,x,S)}function v(T){T.target.removeEventListener("dispose",v);for(const C in l){const x=l[C],S=T.target.uuid;S in x&&(x[S].dispose(),delete x[S])}}}const A_={[no]:io,[so]:oo,[ro]:lo,[ls]:ao,[io]:no,[oo]:so,[lo]:ro,[ao]:ls};function C_(i,t){function e(){let V=!1;const xt=new we;let ot=null;const St=new we(0,0,0,0);return{setMask:function(rt){ot!==rt&&!V&&(i.colorMask(rt,rt,rt,rt),ot=rt)},setLocked:function(rt){V=rt},setClear:function(rt,et,ut,qt,le){le===!0&&(rt*=qt,et*=qt,ut*=qt),xt.set(rt,et,ut,qt),St.equals(xt)===!1&&(i.clearColor(rt,et,ut,qt),St.copy(xt))},reset:function(){V=!1,ot=null,St.set(-1,0,0,0)}}}function n(){let V=!1,xt=!1,ot=null,St=null,rt=null;return{setReversed:function(et){if(xt!==et){const ut=t.get("EXT_clip_control");et?ut.clipControlEXT(ut.LOWER_LEFT_EXT,ut.ZERO_TO_ONE_EXT):ut.clipControlEXT(ut.LOWER_LEFT_EXT,ut.NEGATIVE_ONE_TO_ONE_EXT),xt=et;const qt=rt;rt=null,this.setClear(qt)}},getReversed:function(){return xt},setTest:function(et){et?z(i.DEPTH_TEST):nt(i.DEPTH_TEST)},setMask:function(et){ot!==et&&!V&&(i.depthMask(et),ot=et)},setFunc:function(et){if(xt&&(et=A_[et]),St!==et){switch(et){case no:i.depthFunc(i.NEVER);break;case io:i.depthFunc(i.ALWAYS);break;case so:i.depthFunc(i.LESS);break;case ls:i.depthFunc(i.LEQUAL);break;case ro:i.depthFunc(i.EQUAL);break;case ao:i.depthFunc(i.GEQUAL);break;case oo:i.depthFunc(i.GREATER);break;case lo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}St=et}},setLocked:function(et){V=et},setClear:function(et){rt!==et&&(xt&&(et=1-et),i.clearDepth(et),rt=et)},reset:function(){V=!1,ot=null,St=null,rt=null,xt=!1}}}function s(){let V=!1,xt=null,ot=null,St=null,rt=null,et=null,ut=null,qt=null,le=null;return{setTest:function(te){V||(te?z(i.STENCIL_TEST):nt(i.STENCIL_TEST))},setMask:function(te){xt!==te&&!V&&(i.stencilMask(te),xt=te)},setFunc:function(te,$e,Je){(ot!==te||St!==$e||rt!==Je)&&(i.stencilFunc(te,$e,Je),ot=te,St=$e,rt=Je)},setOp:function(te,$e,Je){(et!==te||ut!==$e||qt!==Je)&&(i.stencilOp(te,$e,Je),et=te,ut=$e,qt=Je)},setLocked:function(te){V=te},setClear:function(te){le!==te&&(i.clearStencil(te),le=te)},reset:function(){V=!1,xt=null,ot=null,St=null,rt=null,et=null,ut=null,qt=null,le=null}}}const r=new e,a=new n,o=new s,c=new WeakMap,l=new WeakMap;let h={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,M=null,b=null,w=null,v=null,T=null,A=new he(0,0,0),C=0,x=!1,S=null,L=null,F=null,N=null,O=null;const U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let D=!1,R=0;const B=i.getParameter(i.VERSION);B.indexOf("WebGL")!==-1?(R=parseFloat(/^WebGL (\d)/.exec(B)[1]),D=R>=1):B.indexOf("OpenGL ES")!==-1&&(R=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),D=R>=2);let W=null,q={};const K=i.getParameter(i.SCISSOR_BOX),st=i.getParameter(i.VIEWPORT),dt=new we().fromArray(K),yt=new we().fromArray(st);function Et(V,xt,ot,St){const rt=new Uint8Array(4),et=i.createTexture();i.bindTexture(V,et),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ut=0;ut<ot;ut++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(xt,0,i.RGBA,1,1,St,0,i.RGBA,i.UNSIGNED_BYTE,rt):i.texImage2D(xt+ut,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,rt);return et}const Y={};Y[i.TEXTURE_2D]=Et(i.TEXTURE_2D,i.TEXTURE_2D,1),Y[i.TEXTURE_CUBE_MAP]=Et(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[i.TEXTURE_2D_ARRAY]=Et(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Y[i.TEXTURE_3D]=Et(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),z(i.DEPTH_TEST),a.setFunc(ls),_t(!1),kt(Cl),z(i.CULL_FACE),Ft(qn);function z(V){h[V]!==!0&&(i.enable(V),h[V]=!0)}function nt(V){h[V]!==!1&&(i.disable(V),h[V]=!1)}function Mt(V,xt){return u[V]!==xt?(i.bindFramebuffer(V,xt),u[V]=xt,V===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=xt),V===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=xt),!0):!1}function lt(V,xt){let ot=p,St=!1;if(V){ot=d.get(xt),ot===void 0&&(ot=[],d.set(xt,ot));const rt=V.textures;if(ot.length!==rt.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let et=0,ut=rt.length;et<ut;et++)ot[et]=i.COLOR_ATTACHMENT0+et;ot.length=rt.length,St=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,St=!0);St&&i.drawBuffers(ot)}function At(V){return m!==V?(i.useProgram(V),m=V,!0):!1}const Ct={[Si]:i.FUNC_ADD,[Pu]:i.FUNC_SUBTRACT,[Lu]:i.FUNC_REVERSE_SUBTRACT};Ct[Du]=i.MIN,Ct[Iu]=i.MAX;const mt={[Fu]:i.ZERO,[Nu]:i.ONE,[Uu]:i.SRC_COLOR,[to]:i.SRC_ALPHA,[Gu]:i.SRC_ALPHA_SATURATE,[zu]:i.DST_COLOR,[ku]:i.DST_ALPHA,[Ou]:i.ONE_MINUS_SRC_COLOR,[eo]:i.ONE_MINUS_SRC_ALPHA,[Vu]:i.ONE_MINUS_DST_COLOR,[Bu]:i.ONE_MINUS_DST_ALPHA,[Hu]:i.CONSTANT_COLOR,[Wu]:i.ONE_MINUS_CONSTANT_COLOR,[Xu]:i.CONSTANT_ALPHA,[$u]:i.ONE_MINUS_CONSTANT_ALPHA};function Ft(V,xt,ot,St,rt,et,ut,qt,le,te){if(V===qn){_===!0&&(nt(i.BLEND),_=!1);return}if(_===!1&&(z(i.BLEND),_=!0),V!==Ru){if(V!==g||te!==x){if((f!==Si||w!==Si)&&(i.blendEquation(i.FUNC_ADD),f=Si,w=Si),te)switch(V){case as:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qa:i.blendFunc(i.ONE,i.ONE);break;case Rl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Pl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ne("WebGLState: Invalid blending: ",V);break}else switch(V){case as:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qa:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Rl:ne("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Pl:ne("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ne("WebGLState: Invalid blending: ",V);break}M=null,b=null,v=null,T=null,A.set(0,0,0),C=0,g=V,x=te}return}rt=rt||xt,et=et||ot,ut=ut||St,(xt!==f||rt!==w)&&(i.blendEquationSeparate(Ct[xt],Ct[rt]),f=xt,w=rt),(ot!==M||St!==b||et!==v||ut!==T)&&(i.blendFuncSeparate(mt[ot],mt[St],mt[et],mt[ut]),M=ot,b=St,v=et,T=ut),(qt.equals(A)===!1||le!==C)&&(i.blendColor(qt.r,qt.g,qt.b,le),A.copy(qt),C=le),g=V,x=!1}function Nt(V,xt){V.side===Wn?nt(i.CULL_FACE):z(i.CULL_FACE);let ot=V.side===sn;xt&&(ot=!ot),_t(ot),V.blending===as&&V.transparent===!1?Ft(qn):Ft(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);const St=V.stencilWrite;o.setTest(St),St&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),xe(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?z(i.SAMPLE_ALPHA_TO_COVERAGE):nt(i.SAMPLE_ALPHA_TO_COVERAGE)}function _t(V){S!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),S=V)}function kt(V){V!==Tu?(z(i.CULL_FACE),V!==L&&(V===Cl?i.cullFace(i.BACK):V===Au?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):nt(i.CULL_FACE),L=V}function I(V){V!==F&&(D&&i.lineWidth(V),F=V)}function xe(V,xt,ot){V?(z(i.POLYGON_OFFSET_FILL),(N!==xt||O!==ot)&&(i.polygonOffset(xt,ot),N=xt,O=ot)):nt(i.POLYGON_OFFSET_FILL)}function Qt(V){V?z(i.SCISSOR_TEST):nt(i.SCISSOR_TEST)}function oe(V){V===void 0&&(V=i.TEXTURE0+U-1),W!==V&&(i.activeTexture(V),W=V)}function Rt(V,xt,ot){ot===void 0&&(W===null?ot=i.TEXTURE0+U-1:ot=W);let St=q[ot];St===void 0&&(St={type:void 0,texture:void 0},q[ot]=St),(St.type!==V||St.texture!==xt)&&(W!==ot&&(i.activeTexture(ot),W=ot),i.bindTexture(V,xt||Y[V]),St.type=V,St.texture=xt)}function P(){const V=q[W];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function y(){try{i.compressedTexImage2D(...arguments)}catch(V){ne("WebGLState:",V)}}function G(){try{i.compressedTexImage3D(...arguments)}catch(V){ne("WebGLState:",V)}}function Z(){try{i.texSubImage2D(...arguments)}catch(V){ne("WebGLState:",V)}}function it(){try{i.texSubImage3D(...arguments)}catch(V){ne("WebGLState:",V)}}function J(){try{i.compressedTexSubImage2D(...arguments)}catch(V){ne("WebGLState:",V)}}function Lt(){try{i.compressedTexSubImage3D(...arguments)}catch(V){ne("WebGLState:",V)}}function ht(){try{i.texStorage2D(...arguments)}catch(V){ne("WebGLState:",V)}}function Dt(){try{i.texStorage3D(...arguments)}catch(V){ne("WebGLState:",V)}}function Wt(){try{i.texImage2D(...arguments)}catch(V){ne("WebGLState:",V)}}function at(){try{i.texImage3D(...arguments)}catch(V){ne("WebGLState:",V)}}function pt(V){dt.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),dt.copy(V))}function Pt(V){yt.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),yt.copy(V))}function Ut(V,xt){let ot=l.get(xt);ot===void 0&&(ot=new WeakMap,l.set(xt,ot));let St=ot.get(V);St===void 0&&(St=i.getUniformBlockIndex(xt,V.name),ot.set(V,St))}function ct(V,xt){const St=l.get(xt).get(V);c.get(xt)!==St&&(i.uniformBlockBinding(xt,St,V.__bindingPointIndex),c.set(xt,St))}function jt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},W=null,q={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,M=null,b=null,w=null,v=null,T=null,A=new he(0,0,0),C=0,x=!1,S=null,L=null,F=null,N=null,O=null,dt.set(0,0,i.canvas.width,i.canvas.height),yt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:z,disable:nt,bindFramebuffer:Mt,drawBuffers:lt,useProgram:At,setBlending:Ft,setMaterial:Nt,setFlipSided:_t,setCullFace:kt,setLineWidth:I,setPolygonOffset:xe,setScissorTest:Qt,activeTexture:oe,bindTexture:Rt,unbindTexture:P,compressedTexImage2D:y,compressedTexImage3D:G,texImage2D:Wt,texImage3D:at,updateUBOMapping:Ut,uniformBlockBinding:ct,texStorage2D:ht,texStorage3D:Dt,texSubImage2D:Z,texSubImage3D:it,compressedTexSubImage2D:J,compressedTexSubImage3D:Lt,scissor:pt,viewport:Pt,reset:jt}}function R_(i,t,e,n,s,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Kt,h=new WeakMap;let u;const d=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,y){return p?new OffscreenCanvas(P,y):Zr("canvas")}function _(P,y,G){let Z=1;const it=Rt(P);if((it.width>G||it.height>G)&&(Z=G/Math.max(it.width,it.height)),Z<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const J=Math.floor(Z*it.width),Lt=Math.floor(Z*it.height);u===void 0&&(u=m(J,Lt));const ht=y?m(J,Lt):u;return ht.width=J,ht.height=Lt,ht.getContext("2d").drawImage(P,0,0,J,Lt),$t("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+J+"x"+Lt+")."),ht}else return"data"in P&&$t("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),P;return P}function g(P){return P.generateMipmaps}function f(P){i.generateMipmap(P)}function M(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(P,y,G,Z,it=!1){if(P!==null){if(i[P]!==void 0)return i[P];$t("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let J=y;if(y===i.RED&&(G===i.FLOAT&&(J=i.R32F),G===i.HALF_FLOAT&&(J=i.R16F),G===i.UNSIGNED_BYTE&&(J=i.R8)),y===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(J=i.R8UI),G===i.UNSIGNED_SHORT&&(J=i.R16UI),G===i.UNSIGNED_INT&&(J=i.R32UI),G===i.BYTE&&(J=i.R8I),G===i.SHORT&&(J=i.R16I),G===i.INT&&(J=i.R32I)),y===i.RG&&(G===i.FLOAT&&(J=i.RG32F),G===i.HALF_FLOAT&&(J=i.RG16F),G===i.UNSIGNED_BYTE&&(J=i.RG8)),y===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(J=i.RG8UI),G===i.UNSIGNED_SHORT&&(J=i.RG16UI),G===i.UNSIGNED_INT&&(J=i.RG32UI),G===i.BYTE&&(J=i.RG8I),G===i.SHORT&&(J=i.RG16I),G===i.INT&&(J=i.RG32I)),y===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(J=i.RGB8UI),G===i.UNSIGNED_SHORT&&(J=i.RGB16UI),G===i.UNSIGNED_INT&&(J=i.RGB32UI),G===i.BYTE&&(J=i.RGB8I),G===i.SHORT&&(J=i.RGB16I),G===i.INT&&(J=i.RGB32I)),y===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),G===i.UNSIGNED_INT&&(J=i.RGBA32UI),G===i.BYTE&&(J=i.RGBA8I),G===i.SHORT&&(J=i.RGBA16I),G===i.INT&&(J=i.RGBA32I)),y===i.RGB&&(G===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),y===i.RGBA){const Lt=it?Jr:ie.getTransfer(Z);G===i.FLOAT&&(J=i.RGBA32F),G===i.HALF_FLOAT&&(J=i.RGBA16F),G===i.UNSIGNED_BYTE&&(J=Lt===fe?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function w(P,y){let G;return P?y===null||y===Dn||y===Ws?G=i.DEPTH24_STENCIL8:y===An?G=i.DEPTH32F_STENCIL8:y===Hs&&(G=i.DEPTH24_STENCIL8,$t("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Dn||y===Ws?G=i.DEPTH_COMPONENT24:y===An?G=i.DEPTH_COMPONENT32F:y===Hs&&(G=i.DEPTH_COMPONENT16),G}function v(P,y){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==Ue&&P.minFilter!==He?Math.log2(Math.max(y.width,y.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?y.mipmaps.length:1}function T(P){const y=P.target;y.removeEventListener("dispose",T),C(y),y.isVideoTexture&&h.delete(y)}function A(P){const y=P.target;y.removeEventListener("dispose",A),S(y)}function C(P){const y=n.get(P);if(y.__webglInit===void 0)return;const G=P.source,Z=d.get(G);if(Z){const it=Z[y.__cacheKey];it.usedTimes--,it.usedTimes===0&&x(P),Object.keys(Z).length===0&&d.delete(G)}n.remove(P)}function x(P){const y=n.get(P);i.deleteTexture(y.__webglTexture);const G=P.source,Z=d.get(G);delete Z[y.__cacheKey],a.memory.textures--}function S(P){const y=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(y.__webglFramebuffer[Z]))for(let it=0;it<y.__webglFramebuffer[Z].length;it++)i.deleteFramebuffer(y.__webglFramebuffer[Z][it]);else i.deleteFramebuffer(y.__webglFramebuffer[Z]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[Z])}else{if(Array.isArray(y.__webglFramebuffer))for(let Z=0;Z<y.__webglFramebuffer.length;Z++)i.deleteFramebuffer(y.__webglFramebuffer[Z]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Z=0;Z<y.__webglColorRenderbuffer.length;Z++)y.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[Z]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const G=P.textures;for(let Z=0,it=G.length;Z<it;Z++){const J=n.get(G[Z]);J.__webglTexture&&(i.deleteTexture(J.__webglTexture),a.memory.textures--),n.remove(G[Z])}n.remove(P)}let L=0;function F(){L=0}function N(){const P=L;return P>=s.maxTextures&&$t("WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),L+=1,P}function O(P){const y=[];return y.push(P.wrapS),y.push(P.wrapT),y.push(P.wrapR||0),y.push(P.magFilter),y.push(P.minFilter),y.push(P.anisotropy),y.push(P.internalFormat),y.push(P.format),y.push(P.type),y.push(P.generateMipmaps),y.push(P.premultiplyAlpha),y.push(P.flipY),y.push(P.unpackAlignment),y.push(P.colorSpace),y.join()}function U(P,y){const G=n.get(P);if(P.isVideoTexture&&Qt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&G.__version!==P.version){const Z=P.image;if(Z===null)$t("WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)$t("WebGLRenderer: Texture marked for update but image is incomplete");else{Y(G,P,y);return}}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+y)}function D(P,y){const G=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){Y(G,P,y);return}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+y)}function R(P,y){const G=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){Y(G,P,y);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+y)}function B(P,y){const G=n.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&G.__version!==P.version){z(G,P,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+y)}const W={[uo]:i.REPEAT,[$n]:i.CLAMP_TO_EDGE,[fo]:i.MIRRORED_REPEAT},q={[Ue]:i.NEAREST,[Yu]:i.NEAREST_MIPMAP_NEAREST,[sr]:i.NEAREST_MIPMAP_LINEAR,[He]:i.LINEAR,[pa]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},K={[Zu]:i.NEVER,[id]:i.ALWAYS,[Qu]:i.LESS,[ml]:i.LEQUAL,[td]:i.EQUAL,[gl]:i.GEQUAL,[ed]:i.GREATER,[nd]:i.NOTEQUAL};function st(P,y){if(y.type===An&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===He||y.magFilter===pa||y.magFilter===sr||y.magFilter===Ti||y.minFilter===He||y.minFilter===pa||y.minFilter===sr||y.minFilter===Ti)&&$t("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,W[y.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,W[y.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,W[y.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,q[y.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,q[y.minFilter]),y.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,K[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===Ue||y.minFilter!==sr&&y.minFilter!==Ti||y.type===An&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const G=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function dt(P,y){let G=!1;P.__webglInit===void 0&&(P.__webglInit=!0,y.addEventListener("dispose",T));const Z=y.source;let it=d.get(Z);it===void 0&&(it={},d.set(Z,it));const J=O(y);if(J!==P.__cacheKey){it[J]===void 0&&(it[J]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),it[J].usedTimes++;const Lt=it[P.__cacheKey];Lt!==void 0&&(it[P.__cacheKey].usedTimes--,Lt.usedTimes===0&&x(y)),P.__cacheKey=J,P.__webglTexture=it[J].texture}return G}function yt(P,y,G){return Math.floor(Math.floor(P/G)/y)}function Et(P,y,G,Z){const J=P.updateRanges;if(J.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,G,Z,y.data);else{J.sort((at,pt)=>at.start-pt.start);let Lt=0;for(let at=1;at<J.length;at++){const pt=J[Lt],Pt=J[at],Ut=pt.start+pt.count,ct=yt(Pt.start,y.width,4),jt=yt(pt.start,y.width,4);Pt.start<=Ut+1&&ct===jt&&yt(Pt.start+Pt.count-1,y.width,4)===ct?pt.count=Math.max(pt.count,Pt.start+Pt.count-pt.start):(++Lt,J[Lt]=Pt)}J.length=Lt+1;const ht=i.getParameter(i.UNPACK_ROW_LENGTH),Dt=i.getParameter(i.UNPACK_SKIP_PIXELS),Wt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let at=0,pt=J.length;at<pt;at++){const Pt=J[at],Ut=Math.floor(Pt.start/4),ct=Math.ceil(Pt.count/4),jt=Ut%y.width,V=Math.floor(Ut/y.width),xt=ct,ot=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,jt),i.pixelStorei(i.UNPACK_SKIP_ROWS,V),e.texSubImage2D(i.TEXTURE_2D,0,jt,V,xt,ot,G,Z,y.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ht),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Dt),i.pixelStorei(i.UNPACK_SKIP_ROWS,Wt)}}function Y(P,y,G){let Z=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Z=i.TEXTURE_3D);const it=dt(P,y),J=y.source;e.bindTexture(Z,P.__webglTexture,i.TEXTURE0+G);const Lt=n.get(J);if(J.version!==Lt.__version||it===!0){e.activeTexture(i.TEXTURE0+G);const ht=ie.getPrimaries(ie.workingColorSpace),Dt=y.colorSpace===li?null:ie.getPrimaries(y.colorSpace),Wt=y.colorSpace===li||ht===Dt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Wt);let at=_(y.image,!1,s.maxTextureSize);at=oe(y,at);const pt=r.convert(y.format,y.colorSpace),Pt=r.convert(y.type);let Ut=b(y.internalFormat,pt,Pt,y.colorSpace,y.isVideoTexture);st(Z,y);let ct;const jt=y.mipmaps,V=y.isVideoTexture!==!0,xt=Lt.__version===void 0||it===!0,ot=J.dataReady,St=v(y,at);if(y.isDepthTexture)Ut=w(y.format===Ai,y.type),xt&&(V?e.texStorage2D(i.TEXTURE_2D,1,Ut,at.width,at.height):e.texImage2D(i.TEXTURE_2D,0,Ut,at.width,at.height,0,pt,Pt,null));else if(y.isDataTexture)if(jt.length>0){V&&xt&&e.texStorage2D(i.TEXTURE_2D,St,Ut,jt[0].width,jt[0].height);for(let rt=0,et=jt.length;rt<et;rt++)ct=jt[rt],V?ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,ct.width,ct.height,pt,Pt,ct.data):e.texImage2D(i.TEXTURE_2D,rt,Ut,ct.width,ct.height,0,pt,Pt,ct.data);y.generateMipmaps=!1}else V?(xt&&e.texStorage2D(i.TEXTURE_2D,St,Ut,at.width,at.height),ot&&Et(y,at,pt,Pt)):e.texImage2D(i.TEXTURE_2D,0,Ut,at.width,at.height,0,pt,Pt,at.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){V&&xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,Ut,jt[0].width,jt[0].height,at.depth);for(let rt=0,et=jt.length;rt<et;rt++)if(ct=jt[rt],y.format!==Sn)if(pt!==null)if(V){if(ot)if(y.layerUpdates.size>0){const ut=ac(ct.width,ct.height,y.format,y.type);for(const qt of y.layerUpdates){const le=ct.data.subarray(qt*ut/ct.data.BYTES_PER_ELEMENT,(qt+1)*ut/ct.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,qt,ct.width,ct.height,1,pt,le)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,ct.width,ct.height,at.depth,pt,ct.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,rt,Ut,ct.width,ct.height,at.depth,0,ct.data,0,0);else $t("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else V?ot&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,rt,0,0,0,ct.width,ct.height,at.depth,pt,Pt,ct.data):e.texImage3D(i.TEXTURE_2D_ARRAY,rt,Ut,ct.width,ct.height,at.depth,0,pt,Pt,ct.data)}else{V&&xt&&e.texStorage2D(i.TEXTURE_2D,St,Ut,jt[0].width,jt[0].height);for(let rt=0,et=jt.length;rt<et;rt++)ct=jt[rt],y.format!==Sn?pt!==null?V?ot&&e.compressedTexSubImage2D(i.TEXTURE_2D,rt,0,0,ct.width,ct.height,pt,ct.data):e.compressedTexImage2D(i.TEXTURE_2D,rt,Ut,ct.width,ct.height,0,ct.data):$t("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):V?ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,ct.width,ct.height,pt,Pt,ct.data):e.texImage2D(i.TEXTURE_2D,rt,Ut,ct.width,ct.height,0,pt,Pt,ct.data)}else if(y.isDataArrayTexture)if(V){if(xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,Ut,at.width,at.height,at.depth),ot)if(y.layerUpdates.size>0){const rt=ac(at.width,at.height,y.format,y.type);for(const et of y.layerUpdates){const ut=at.data.subarray(et*rt/at.data.BYTES_PER_ELEMENT,(et+1)*rt/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,at.width,at.height,1,pt,Pt,ut)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,pt,Pt,at.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ut,at.width,at.height,at.depth,0,pt,Pt,at.data);else if(y.isData3DTexture)V?(xt&&e.texStorage3D(i.TEXTURE_3D,St,Ut,at.width,at.height,at.depth),ot&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,pt,Pt,at.data)):e.texImage3D(i.TEXTURE_3D,0,Ut,at.width,at.height,at.depth,0,pt,Pt,at.data);else if(y.isFramebufferTexture){if(xt)if(V)e.texStorage2D(i.TEXTURE_2D,St,Ut,at.width,at.height);else{let rt=at.width,et=at.height;for(let ut=0;ut<St;ut++)e.texImage2D(i.TEXTURE_2D,ut,Ut,rt,et,0,pt,Pt,null),rt>>=1,et>>=1}}else if(jt.length>0){if(V&&xt){const rt=Rt(jt[0]);e.texStorage2D(i.TEXTURE_2D,St,Ut,rt.width,rt.height)}for(let rt=0,et=jt.length;rt<et;rt++)ct=jt[rt],V?ot&&e.texSubImage2D(i.TEXTURE_2D,rt,0,0,pt,Pt,ct):e.texImage2D(i.TEXTURE_2D,rt,Ut,pt,Pt,ct);y.generateMipmaps=!1}else if(V){if(xt){const rt=Rt(at);e.texStorage2D(i.TEXTURE_2D,St,Ut,rt.width,rt.height)}ot&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Pt,at)}else e.texImage2D(i.TEXTURE_2D,0,Ut,pt,Pt,at);g(y)&&f(Z),Lt.__version=J.version,y.onUpdate&&y.onUpdate(y)}P.__version=y.version}function z(P,y,G){if(y.image.length!==6)return;const Z=dt(P,y),it=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+G);const J=n.get(it);if(it.version!==J.__version||Z===!0){e.activeTexture(i.TEXTURE0+G);const Lt=ie.getPrimaries(ie.workingColorSpace),ht=y.colorSpace===li?null:ie.getPrimaries(y.colorSpace),Dt=y.colorSpace===li||Lt===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);const Wt=y.isCompressedTexture||y.image[0].isCompressedTexture,at=y.image[0]&&y.image[0].isDataTexture,pt=[];for(let et=0;et<6;et++)!Wt&&!at?pt[et]=_(y.image[et],!0,s.maxCubemapSize):pt[et]=at?y.image[et].image:y.image[et],pt[et]=oe(y,pt[et]);const Pt=pt[0],Ut=r.convert(y.format,y.colorSpace),ct=r.convert(y.type),jt=b(y.internalFormat,Ut,ct,y.colorSpace),V=y.isVideoTexture!==!0,xt=J.__version===void 0||Z===!0,ot=it.dataReady;let St=v(y,Pt);st(i.TEXTURE_CUBE_MAP,y);let rt;if(Wt){V&&xt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,St,jt,Pt.width,Pt.height);for(let et=0;et<6;et++){rt=pt[et].mipmaps;for(let ut=0;ut<rt.length;ut++){const qt=rt[ut];y.format!==Sn?Ut!==null?V?ot&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut,0,0,qt.width,qt.height,Ut,qt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut,jt,qt.width,qt.height,0,qt.data):$t("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):V?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut,0,0,qt.width,qt.height,Ut,ct,qt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut,jt,qt.width,qt.height,0,Ut,ct,qt.data)}}}else{if(rt=y.mipmaps,V&&xt){rt.length>0&&St++;const et=Rt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,St,jt,et.width,et.height)}for(let et=0;et<6;et++)if(at){V?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,pt[et].width,pt[et].height,Ut,ct,pt[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,jt,pt[et].width,pt[et].height,0,Ut,ct,pt[et].data);for(let ut=0;ut<rt.length;ut++){const le=rt[ut].image[et].image;V?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut+1,0,0,le.width,le.height,Ut,ct,le.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut+1,jt,le.width,le.height,0,Ut,ct,le.data)}}else{V?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Ut,ct,pt[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,jt,Ut,ct,pt[et]);for(let ut=0;ut<rt.length;ut++){const qt=rt[ut];V?ot&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut+1,0,0,Ut,ct,qt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,ut+1,jt,Ut,ct,qt.image[et])}}}g(y)&&f(i.TEXTURE_CUBE_MAP),J.__version=it.version,y.onUpdate&&y.onUpdate(y)}P.__version=y.version}function nt(P,y,G,Z,it,J){const Lt=r.convert(G.format,G.colorSpace),ht=r.convert(G.type),Dt=b(G.internalFormat,Lt,ht,G.colorSpace),Wt=n.get(y),at=n.get(G);if(at.__renderTarget=y,!Wt.__hasExternalTextures){const pt=Math.max(1,y.width>>J),Pt=Math.max(1,y.height>>J);it===i.TEXTURE_3D||it===i.TEXTURE_2D_ARRAY?e.texImage3D(it,J,Dt,pt,Pt,y.depth,0,Lt,ht,null):e.texImage2D(it,J,Dt,pt,Pt,0,Lt,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),xe(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,it,at.__webglTexture,0,I(y)):(it===i.TEXTURE_2D||it>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,it,at.__webglTexture,J),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mt(P,y,G){if(i.bindRenderbuffer(i.RENDERBUFFER,P),y.depthBuffer){const Z=y.depthTexture,it=Z&&Z.isDepthTexture?Z.type:null,J=w(y.stencilBuffer,it),Lt=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;xe(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,I(y),J,y.width,y.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,I(y),J,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,J,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Lt,i.RENDERBUFFER,P)}else{const Z=y.textures;for(let it=0;it<Z.length;it++){const J=Z[it],Lt=r.convert(J.format,J.colorSpace),ht=r.convert(J.type),Dt=b(J.internalFormat,Lt,ht,J.colorSpace);xe(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,I(y),Dt,y.width,y.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,I(y),Dt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Dt,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function lt(P,y,G){const Z=y.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const it=n.get(y.depthTexture);if(it.__renderTarget=y,(!it.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Z){if(it.__webglInit===void 0&&(it.__webglInit=!0,y.depthTexture.addEventListener("dispose",T)),it.__webglTexture===void 0){it.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),st(i.TEXTURE_CUBE_MAP,y.depthTexture);const Wt=r.convert(y.depthTexture.format),at=r.convert(y.depthTexture.type);let pt;y.depthTexture.format===Jn?pt=i.DEPTH_COMPONENT24:y.depthTexture.format===Ai&&(pt=i.DEPTH24_STENCIL8);for(let Pt=0;Pt<6;Pt++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,pt,y.width,y.height,0,Wt,at,null)}}else U(y.depthTexture,0);const J=it.__webglTexture,Lt=I(y),ht=Z?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,Dt=y.depthTexture.format===Ai?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===Jn)xe(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Dt,ht,J,0,Lt):i.framebufferTexture2D(i.FRAMEBUFFER,Dt,ht,J,0);else if(y.depthTexture.format===Ai)xe(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Dt,ht,J,0,Lt):i.framebufferTexture2D(i.FRAMEBUFFER,Dt,ht,J,0);else throw new Error("Unknown depthTexture format")}function At(P){const y=n.get(P),G=P.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==P.depthTexture){const Z=P.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),Z){const it=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,Z.removeEventListener("dispose",it)};Z.addEventListener("dispose",it),y.__depthDisposeCallback=it}y.__boundDepthTexture=Z}if(P.depthTexture&&!y.__autoAllocateDepthBuffer)if(G)for(let Z=0;Z<6;Z++)lt(y.__webglFramebuffer[Z],P,Z);else{const Z=P.texture.mipmaps;Z&&Z.length>0?lt(y.__webglFramebuffer[0],P,0):lt(y.__webglFramebuffer,P,0)}else if(G){y.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[Z]),y.__webglDepthbuffer[Z]===void 0)y.__webglDepthbuffer[Z]=i.createRenderbuffer(),Mt(y.__webglDepthbuffer[Z],P,!1);else{const it=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=y.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,J)}}else{const Z=P.texture.mipmaps;if(Z&&Z.length>0?e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),Mt(y.__webglDepthbuffer,P,!1);else{const it=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,J)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ct(P,y,G){const Z=n.get(P);y!==void 0&&nt(Z.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&At(P)}function mt(P){const y=P.texture,G=n.get(P),Z=n.get(y);P.addEventListener("dispose",A);const it=P.textures,J=P.isWebGLCubeRenderTarget===!0,Lt=it.length>1;if(Lt||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=y.version,a.memory.textures++),J){G.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(y.mipmaps&&y.mipmaps.length>0){G.__webglFramebuffer[ht]=[];for(let Dt=0;Dt<y.mipmaps.length;Dt++)G.__webglFramebuffer[ht][Dt]=i.createFramebuffer()}else G.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){G.__webglFramebuffer=[];for(let ht=0;ht<y.mipmaps.length;ht++)G.__webglFramebuffer[ht]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(Lt)for(let ht=0,Dt=it.length;ht<Dt;ht++){const Wt=n.get(it[ht]);Wt.__webglTexture===void 0&&(Wt.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&xe(P)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ht=0;ht<it.length;ht++){const Dt=it[ht];G.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[ht]);const Wt=r.convert(Dt.format,Dt.colorSpace),at=r.convert(Dt.type),pt=b(Dt.internalFormat,Wt,at,Dt.colorSpace,P.isXRRenderTarget===!0),Pt=I(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pt,pt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,G.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),Mt(G.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(J){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),st(i.TEXTURE_CUBE_MAP,y);for(let ht=0;ht<6;ht++)if(y.mipmaps&&y.mipmaps.length>0)for(let Dt=0;Dt<y.mipmaps.length;Dt++)nt(G.__webglFramebuffer[ht][Dt],P,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,Dt);else nt(G.__webglFramebuffer[ht],P,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);g(y)&&f(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Lt){for(let ht=0,Dt=it.length;ht<Dt;ht++){const Wt=it[ht],at=n.get(Wt);let pt=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(pt=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,at.__webglTexture),st(pt,Wt),nt(G.__webglFramebuffer,P,Wt,i.COLOR_ATTACHMENT0+ht,pt,0),g(Wt)&&f(pt)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ht=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,Z.__webglTexture),st(ht,y),y.mipmaps&&y.mipmaps.length>0)for(let Dt=0;Dt<y.mipmaps.length;Dt++)nt(G.__webglFramebuffer[Dt],P,y,i.COLOR_ATTACHMENT0,ht,Dt);else nt(G.__webglFramebuffer,P,y,i.COLOR_ATTACHMENT0,ht,0);g(y)&&f(ht),e.unbindTexture()}P.depthBuffer&&At(P)}function Ft(P){const y=P.textures;for(let G=0,Z=y.length;G<Z;G++){const it=y[G];if(g(it)){const J=M(P),Lt=n.get(it).__webglTexture;e.bindTexture(J,Lt),f(J),e.unbindTexture()}}}const Nt=[],_t=[];function kt(P){if(P.samples>0){if(xe(P)===!1){const y=P.textures,G=P.width,Z=P.height;let it=i.COLOR_BUFFER_BIT;const J=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Lt=n.get(P),ht=y.length>1;if(ht)for(let Wt=0;Wt<y.length;Wt++)e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Wt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Wt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer);const Dt=P.texture.mipmaps;Dt&&Dt.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Wt=0;Wt<y.length;Wt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(it|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(it|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Lt.__webglColorRenderbuffer[Wt]);const at=n.get(y[Wt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,at,0)}i.blitFramebuffer(0,0,G,Z,0,0,G,Z,it,i.NEAREST),c===!0&&(Nt.length=0,_t.length=0,Nt.push(i.COLOR_ATTACHMENT0+Wt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Nt.push(J),_t.push(J),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,_t)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Nt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let Wt=0;Wt<y.length;Wt++){e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Wt,i.RENDERBUFFER,Lt.__webglColorRenderbuffer[Wt]);const at=n.get(y[Wt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Wt,i.TEXTURE_2D,at,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Lt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){const y=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function I(P){return Math.min(s.maxSamples,P.samples)}function xe(P){const y=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Qt(P){const y=a.render.frame;h.get(P)!==y&&(h.set(P,y),P.update())}function oe(P,y){const G=P.colorSpace,Z=P.format,it=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||G!==us&&G!==li&&(ie.getTransfer(G)===fe?(Z!==Sn||it!==mn)&&$t("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ne("WebGLTextures: Unsupported texture color space:",G)),y}function Rt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=F,this.setTexture2D=U,this.setTexture2DArray=D,this.setTexture3D=R,this.setTextureCube=B,this.rebindTextures=Ct,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=Ft,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=At,this.setupFrameBufferTexture=nt,this.useMultisampledRTT=xe,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function P_(i,t){function e(n,s=li){let r;const a=ie.getTransfer(s);if(n===mn)return i.UNSIGNED_BYTE;if(n===hl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ul)return i.UNSIGNED_SHORT_5_5_5_1;if(n===lh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ch)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===ah)return i.BYTE;if(n===oh)return i.SHORT;if(n===Hs)return i.UNSIGNED_SHORT;if(n===cl)return i.INT;if(n===Dn)return i.UNSIGNED_INT;if(n===An)return i.FLOAT;if(n===Yn)return i.HALF_FLOAT;if(n===hh)return i.ALPHA;if(n===uh)return i.RGB;if(n===Sn)return i.RGBA;if(n===Jn)return i.DEPTH_COMPONENT;if(n===Ai)return i.DEPTH_STENCIL;if(n===dh)return i.RED;if(n===dl)return i.RED_INTEGER;if(n===hs)return i.RG;if(n===fl)return i.RG_INTEGER;if(n===pl)return i.RGBA_INTEGER;if(n===kr||n===Br||n===zr||n===Vr)if(a===fe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===kr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===zr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===kr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Br)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===zr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Vr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===po||n===mo||n===go||n===_o)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===po)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===mo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===go)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===_o)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===xo||n===vo||n===Mo||n===yo||n===So||n===bo||n===Eo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===xo||n===vo)return a===fe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Mo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===yo)return r.COMPRESSED_R11_EAC;if(n===So)return r.COMPRESSED_SIGNED_R11_EAC;if(n===bo)return r.COMPRESSED_RG11_EAC;if(n===Eo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===wo||n===To||n===Ao||n===Co||n===Ro||n===Po||n===Lo||n===Do||n===Io||n===Fo||n===No||n===Uo||n===Oo||n===ko)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===wo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===To)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ao)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Co)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ro)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Po)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Lo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Do)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Io)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Fo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===No)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Uo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Oo)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ko)return a===fe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Bo||n===zo||n===Vo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Bo)return a===fe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===zo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Vo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Go||n===Ho||n===Wo||n===Xo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Go)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ho)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Wo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Xo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ws?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const L_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,D_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class I_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new wh(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new In({vertexShader:L_,fragmentShader:D_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new gn(new Qs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class F_ extends Ni{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,p=null,m=null;const _=typeof XRWebGLBinding<"u",g=new I_,f={},M=e.getContextAttributes();let b=null,w=null;const v=[],T=[],A=new Kt;let C=null;const x=new pn;x.viewport=new we;const S=new pn;S.viewport=new we;const L=[x,S],F=new Vd;let N=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let z=v[Y];return z===void 0&&(z=new Ua,v[Y]=z),z.getTargetRaySpace()},this.getControllerGrip=function(Y){let z=v[Y];return z===void 0&&(z=new Ua,v[Y]=z),z.getGripSpace()},this.getHand=function(Y){let z=v[Y];return z===void 0&&(z=new Ua,v[Y]=z),z.getHandSpace()};function U(Y){const z=T.indexOf(Y.inputSource);if(z===-1)return;const nt=v[z];nt!==void 0&&(nt.update(Y.inputSource,Y.frame,l||a),nt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function D(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",R);for(let Y=0;Y<v.length;Y++){const z=T[Y];z!==null&&(T[Y]=null,v[Y].disconnect(z))}N=null,O=null,g.reset();for(const Y in f)delete f[Y];t.setRenderTarget(b),p=null,d=null,u=null,s=null,w=null,Et.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&$t("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&$t("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",D),s.addEventListener("inputsourceschange",R),M.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(A),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let nt=null,Mt=null,lt=null;M.depth&&(lt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=M.stencil?Ai:Jn,Mt=M.stencil?Ws:Dn);const At={colorFormat:e.RGBA8,depthFormat:lt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(At),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),w=new Ln(d.textureWidth,d.textureHeight,{format:Sn,type:mn,depthTexture:new $s(d.textureWidth,d.textureHeight,Mt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const nt={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,nt),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Ln(p.framebufferWidth,p.framebufferHeight,{format:Sn,type:mn,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Et.setContext(s),Et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function R(Y){for(let z=0;z<Y.removed.length;z++){const nt=Y.removed[z],Mt=T.indexOf(nt);Mt>=0&&(T[Mt]=null,v[Mt].disconnect(nt))}for(let z=0;z<Y.added.length;z++){const nt=Y.added[z];let Mt=T.indexOf(nt);if(Mt===-1){for(let At=0;At<v.length;At++)if(At>=T.length){T.push(nt),Mt=At;break}else if(T[At]===null){T[At]=nt,Mt=At;break}if(Mt===-1)break}const lt=v[Mt];lt&&lt.connect(nt)}}const B=new H,W=new H;function q(Y,z,nt){B.setFromMatrixPosition(z.matrixWorld),W.setFromMatrixPosition(nt.matrixWorld);const Mt=B.distanceTo(W),lt=z.projectionMatrix.elements,At=nt.projectionMatrix.elements,Ct=lt[14]/(lt[10]-1),mt=lt[14]/(lt[10]+1),Ft=(lt[9]+1)/lt[5],Nt=(lt[9]-1)/lt[5],_t=(lt[8]-1)/lt[0],kt=(At[8]+1)/At[0],I=Ct*_t,xe=Ct*kt,Qt=Mt/(-_t+kt),oe=Qt*-_t;if(z.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(oe),Y.translateZ(Qt),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),lt[10]===-1)Y.projectionMatrix.copy(z.projectionMatrix),Y.projectionMatrixInverse.copy(z.projectionMatrixInverse);else{const Rt=Ct+Qt,P=mt+Qt,y=I-oe,G=xe+(Mt-oe),Z=Ft*mt/P*Rt,it=Nt*mt/P*Rt;Y.projectionMatrix.makePerspective(y,G,Z,it,Rt,P),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function K(Y,z){z===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(z.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let z=Y.near,nt=Y.far;g.texture!==null&&(g.depthNear>0&&(z=g.depthNear),g.depthFar>0&&(nt=g.depthFar)),F.near=S.near=x.near=z,F.far=S.far=x.far=nt,(N!==F.near||O!==F.far)&&(s.updateRenderState({depthNear:F.near,depthFar:F.far}),N=F.near,O=F.far),F.layers.mask=Y.layers.mask|6,x.layers.mask=F.layers.mask&3,S.layers.mask=F.layers.mask&5;const Mt=Y.parent,lt=F.cameras;K(F,Mt);for(let At=0;At<lt.length;At++)K(lt[At],Mt);lt.length===2?q(F,x,S):F.projectionMatrix.copy(x.projectionMatrix),st(Y,F,Mt)};function st(Y,z,nt){nt===null?Y.matrix.copy(z.matrixWorld):(Y.matrix.copy(nt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(z.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(z.projectionMatrix),Y.projectionMatrixInverse.copy(z.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=$o*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(Y){c=Y,d!==null&&(d.fixedFoveation=Y),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(F)},this.getCameraTexture=function(Y){return f[Y]};let dt=null;function yt(Y,z){if(h=z.getViewerPose(l||a),m=z,h!==null){const nt=h.views;p!==null&&(t.setRenderTargetFramebuffer(w,p.framebuffer),t.setRenderTarget(w));let Mt=!1;nt.length!==F.cameras.length&&(F.cameras.length=0,Mt=!0);for(let mt=0;mt<nt.length;mt++){const Ft=nt[mt];let Nt=null;if(p!==null)Nt=p.getViewport(Ft);else{const kt=u.getViewSubImage(d,Ft);Nt=kt.viewport,mt===0&&(t.setRenderTargetTextures(w,kt.colorTexture,kt.depthStencilTexture),t.setRenderTarget(w))}let _t=L[mt];_t===void 0&&(_t=new pn,_t.layers.enable(mt),_t.viewport=new we,L[mt]=_t),_t.matrix.fromArray(Ft.transform.matrix),_t.matrix.decompose(_t.position,_t.quaternion,_t.scale),_t.projectionMatrix.fromArray(Ft.projectionMatrix),_t.projectionMatrixInverse.copy(_t.projectionMatrix).invert(),_t.viewport.set(Nt.x,Nt.y,Nt.width,Nt.height),mt===0&&(F.matrix.copy(_t.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Mt===!0&&F.cameras.push(_t)}const lt=s.enabledFeatures;if(lt&&lt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){u=n.getBinding();const mt=u.getDepthInformation(nt[0]);mt&&mt.isValid&&mt.texture&&g.init(mt,s.renderState)}if(lt&&lt.includes("camera-access")&&_){t.state.unbindTexture(),u=n.getBinding();for(let mt=0;mt<nt.length;mt++){const Ft=nt[mt].camera;if(Ft){let Nt=f[Ft];Nt||(Nt=new wh,f[Ft]=Nt);const _t=u.getCameraImage(Ft);Nt.sourceTexture=_t}}}}for(let nt=0;nt<v.length;nt++){const Mt=T[nt],lt=v[nt];Mt!==null&&lt!==void 0&&lt.update(Mt,z,l||a)}dt&&dt(Y,z),z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:z}),m=null}const Et=new Ah;Et.setAnimationLoop(yt),this.setAnimationLoop=function(Y){dt=Y},this.dispose=function(){}}}const Mi=new Kn,N_=new be;function U_(i,t){function e(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,vh(i)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,M,b,w){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(g,f):f.isMeshToonMaterial?(r(g,f),u(g,f)):f.isMeshPhongMaterial?(r(g,f),h(g,f)):f.isMeshStandardMaterial?(r(g,f),d(g,f),f.isMeshPhysicalMaterial&&p(g,f,w)):f.isMeshMatcapMaterial?(r(g,f),m(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),_(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?c(g,f,M,b):f.isSpriteMaterial?l(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,e(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===sn&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,e(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===sn&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,e(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,e(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const M=t.get(f),b=M.envMap,w=M.envMapRotation;b&&(g.envMap.value=b,Mi.copy(w),Mi.x*=-1,Mi.y*=-1,Mi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Mi.y*=-1,Mi.z*=-1),g.envMapRotation.value.setFromMatrix4(N_.makeRotationFromEuler(Mi)),g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function c(g,f,M,b){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*M,g.scale.value=b*.5,f.map&&(g.map.value=f.map,e(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function l(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function u(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function d(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function p(g,f,M){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===sn&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,f){f.matcap&&(g.matcap.value=f.matcap)}function _(g,f){const M=t.get(f).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function O_(i,t,e,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,b){const w=b.program;n.uniformBlockBinding(M,w)}function l(M,b){let w=s[M.id];w===void 0&&(m(M),w=h(M),s[M.id]=w,M.addEventListener("dispose",g));const v=b.program;n.updateUBOMapping(M,v);const T=t.render.frame;r[M.id]!==T&&(d(M),r[M.id]=T)}function h(M){const b=u();M.__bindingPointIndex=b;const w=i.createBuffer(),v=M.__size,T=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,w),i.bufferData(i.UNIFORM_BUFFER,v,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,w),w}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return ne("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){const b=s[M.id],w=M.uniforms,v=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let T=0,A=w.length;T<A;T++){const C=Array.isArray(w[T])?w[T]:[w[T]];for(let x=0,S=C.length;x<S;x++){const L=C[x];if(p(L,T,x,v)===!0){const F=L.__offset,N=Array.isArray(L.value)?L.value:[L.value];let O=0;for(let U=0;U<N.length;U++){const D=N[U],R=_(D);typeof D=="number"||typeof D=="boolean"?(L.__data[0]=D,i.bufferSubData(i.UNIFORM_BUFFER,F+O,L.__data)):D.isMatrix3?(L.__data[0]=D.elements[0],L.__data[1]=D.elements[1],L.__data[2]=D.elements[2],L.__data[3]=0,L.__data[4]=D.elements[3],L.__data[5]=D.elements[4],L.__data[6]=D.elements[5],L.__data[7]=0,L.__data[8]=D.elements[6],L.__data[9]=D.elements[7],L.__data[10]=D.elements[8],L.__data[11]=0):(D.toArray(L.__data,O),O+=R.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(M,b,w,v){const T=M.value,A=b+"_"+w;if(v[A]===void 0)return typeof T=="number"||typeof T=="boolean"?v[A]=T:v[A]=T.clone(),!0;{const C=v[A];if(typeof T=="number"||typeof T=="boolean"){if(C!==T)return v[A]=T,!0}else if(C.equals(T)===!1)return C.copy(T),!0}return!1}function m(M){const b=M.uniforms;let w=0;const v=16;for(let A=0,C=b.length;A<C;A++){const x=Array.isArray(b[A])?b[A]:[b[A]];for(let S=0,L=x.length;S<L;S++){const F=x[S],N=Array.isArray(F.value)?F.value:[F.value];for(let O=0,U=N.length;O<U;O++){const D=N[O],R=_(D),B=w%v,W=B%R.boundary,q=B+W;w+=W,q!==0&&v-q<R.storage&&(w+=v-q),F.__data=new Float32Array(R.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=w,w+=R.storage}}}const T=w%v;return T>0&&(w+=v-T),M.__size=w,M.__cache={},this}function _(M){const b={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(b.boundary=4,b.storage=4):M.isVector2?(b.boundary=8,b.storage=8):M.isVector3||M.isColor?(b.boundary=16,b.storage=12):M.isVector4?(b.boundary=16,b.storage=16):M.isMatrix3?(b.boundary=48,b.storage=48):M.isMatrix4?(b.boundary=64,b.storage=64):M.isTexture?$t("WebGLRenderer: Texture samplers can not be part of an uniforms group."):$t("WebGLRenderer: Unsupported uniform value type.",M),b}function g(M){const b=M.target;b.removeEventListener("dispose",g);const w=a.indexOf(b.__bindingPointIndex);a.splice(w,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function f(){for(const M in s)i.deleteBuffer(s[M]);a=[],s={},r={}}return{bind:c,update:l,dispose:f}}const k_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let En=null;function B_(){return En===null&&(En=new Dd(k_,16,16,hs,Yn),En.name="DFG_LUT",En.minFilter=He,En.magFilter=He,En.wrapS=$n,En.wrapT=$n,En.generateMipmaps=!1,En.needsUpdate=!0),En}class z_{constructor(t={}){const{canvas:e=sd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:p=mn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;const _=p,g=new Set([pl,fl,dl]),f=new Set([mn,Dn,Hs,Ws,hl,ul]),M=new Uint32Array(4),b=new Int32Array(4);let w=null,v=null;const T=[],A=[];let C=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Pn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let S=!1;this._outputColorSpace=en;let L=0,F=0,N=null,O=-1,U=null;const D=new we,R=new we;let B=null;const W=new he(0);let q=0,K=e.width,st=e.height,dt=1,yt=null,Et=null;const Y=new we(0,0,K,st),z=new we(0,0,K,st);let nt=!1;const Mt=new bh;let lt=!1,At=!1;const Ct=new be,mt=new H,Ft=new we,Nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let _t=!1;function kt(){return N===null?dt:1}let I=n;function xe(E,k){return e.getContext(E,k)}try{const E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ll}`),e.addEventListener("webglcontextlost",qt,!1),e.addEventListener("webglcontextrestored",le,!1),e.addEventListener("webglcontextcreationerror",te,!1),I===null){const k="webgl2";if(I=xe(k,E),I===null)throw xe(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw ne("WebGLRenderer: "+E.message),E}let Qt,oe,Rt,P,y,G,Z,it,J,Lt,ht,Dt,Wt,at,pt,Pt,Ut,ct,jt,V,xt,ot,St,rt;function et(){Qt=new Bm(I),Qt.init(),ot=new P_(I,Qt),oe=new Pm(I,Qt,t,ot),Rt=new C_(I,Qt),oe.reversedDepthBuffer&&d&&Rt.buffers.depth.setReversed(!0),P=new Gm(I),y=new f_,G=new R_(I,Qt,Rt,y,oe,ot,P),Z=new Dm(x),it=new km(x),J=new Xd(I),St=new Cm(I,J),Lt=new zm(I,J,P,St),ht=new Wm(I,Lt,J,P),jt=new Hm(I,oe,G),Pt=new Lm(y),Dt=new d_(x,Z,it,Qt,oe,St,Pt),Wt=new U_(x,y),at=new m_,pt=new y_(Qt),ct=new Am(x,Z,it,Rt,ht,m,c),Ut=new T_(x,ht,oe),rt=new O_(I,P,oe,Rt),V=new Rm(I,Qt,P),xt=new Vm(I,Qt,P),P.programs=Dt.programs,x.capabilities=oe,x.extensions=Qt,x.properties=y,x.renderLists=at,x.shadowMap=Ut,x.state=Rt,x.info=P}et(),_!==mn&&(C=new $m(_,e.width,e.height,s,r));const ut=new F_(x,I);this.xr=ut,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const E=Qt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=Qt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return dt},this.setPixelRatio=function(E){E!==void 0&&(dt=E,this.setSize(K,st,!1))},this.getSize=function(E){return E.set(K,st)},this.setSize=function(E,k,$=!0){if(ut.isPresenting){$t("WebGLRenderer: Can't change size while VR device is presenting.");return}K=E,st=k,e.width=Math.floor(E*dt),e.height=Math.floor(k*dt),$===!0&&(e.style.width=E+"px",e.style.height=k+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,E,k)},this.getDrawingBufferSize=function(E){return E.set(K*dt,st*dt).floor()},this.setDrawingBufferSize=function(E,k,$){K=E,st=k,dt=$,e.width=Math.floor(E*$),e.height=Math.floor(k*$),this.setViewport(0,0,E,k)},this.setEffects=function(E){if(_===mn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let k=0;k<E.length;k++)if(E[k].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(D)},this.getViewport=function(E){return E.copy(Y)},this.setViewport=function(E,k,$,j){E.isVector4?Y.set(E.x,E.y,E.z,E.w):Y.set(E,k,$,j),Rt.viewport(D.copy(Y).multiplyScalar(dt).round())},this.getScissor=function(E){return E.copy(z)},this.setScissor=function(E,k,$,j){E.isVector4?z.set(E.x,E.y,E.z,E.w):z.set(E,k,$,j),Rt.scissor(R.copy(z).multiplyScalar(dt).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(E){Rt.setScissorTest(nt=E)},this.setOpaqueSort=function(E){yt=E},this.setTransparentSort=function(E){Et=E},this.getClearColor=function(E){return E.copy(ct.getClearColor())},this.setClearColor=function(){ct.setClearColor(...arguments)},this.getClearAlpha=function(){return ct.getClearAlpha()},this.setClearAlpha=function(){ct.setClearAlpha(...arguments)},this.clear=function(E=!0,k=!0,$=!0){let j=0;if(E){let X=!1;if(N!==null){const tt=N.texture.format;X=g.has(tt)}if(X){const tt=N.texture.type,bt=f.has(tt),gt=ct.getClearColor(),Tt=ct.getClearAlpha(),Ot=gt.r,Ht=gt.g,zt=gt.b;bt?(M[0]=Ot,M[1]=Ht,M[2]=zt,M[3]=Tt,I.clearBufferuiv(I.COLOR,0,M)):(b[0]=Ot,b[1]=Ht,b[2]=zt,b[3]=Tt,I.clearBufferiv(I.COLOR,0,b))}else j|=I.COLOR_BUFFER_BIT}k&&(j|=I.DEPTH_BUFFER_BIT),$&&(j|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",qt,!1),e.removeEventListener("webglcontextrestored",le,!1),e.removeEventListener("webglcontextcreationerror",te,!1),ct.dispose(),at.dispose(),pt.dispose(),y.dispose(),Z.dispose(),it.dispose(),ht.dispose(),St.dispose(),rt.dispose(),Dt.dispose(),ut.dispose(),ut.removeEventListener("sessionstart",nr),ut.removeEventListener("sessionend",ir),Fn.stop()};function qt(E){E.preventDefault(),Ul("WebGLRenderer: Context Lost."),S=!0}function le(){Ul("WebGLRenderer: Context Restored."),S=!1;const E=P.autoReset,k=Ut.enabled,$=Ut.autoUpdate,j=Ut.needsUpdate,X=Ut.type;et(),P.autoReset=E,Ut.enabled=k,Ut.autoUpdate=$,Ut.needsUpdate=j,Ut.type=X}function te(E){ne("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function $e(E){const k=E.target;k.removeEventListener("dispose",$e),Je(k)}function Je(E){ua(E),y.remove(E)}function ua(E){const k=y.get(E).programs;k!==void 0&&(k.forEach(function($){Dt.releaseProgram($)}),E.isShaderMaterial&&Dt.releaseShaderCache(E))}this.renderBufferDirect=function(E,k,$,j,X,tt){k===null&&(k=Nt);const bt=X.isMesh&&X.matrixWorld.determinant()<0,gt=Q(E,k,$,j,X);Rt.setMaterial(j,bt);let Tt=$.index,Ot=1;if(j.wireframe===!0){if(Tt=Lt.getWireframeAttribute($),Tt===void 0)return;Ot=2}const Ht=$.drawRange,zt=$.attributes.position;let Yt=Ht.start*Ot,pe=(Ht.start+Ht.count)*Ot;tt!==null&&(Yt=Math.max(Yt,tt.start*Ot),pe=Math.min(pe,(tt.start+tt.count)*Ot)),Tt!==null?(Yt=Math.max(Yt,0),pe=Math.min(pe,Tt.count)):zt!=null&&(Yt=Math.max(Yt,0),pe=Math.min(pe,zt.count));const ye=pe-Yt;if(ye<0||ye===1/0)return;St.setup(X,j,gt,$,Tt);let Se,_e=V;if(Tt!==null&&(Se=J.get(Tt),_e=xt,_e.setIndex(Se)),X.isMesh)j.wireframe===!0?(Rt.setLineWidth(j.wireframeLinewidth*kt()),_e.setMode(I.LINES)):_e.setMode(I.TRIANGLES);else if(X.isLine){let Gt=j.linewidth;Gt===void 0&&(Gt=1),Rt.setLineWidth(Gt*kt()),X.isLineSegments?_e.setMode(I.LINES):X.isLineLoop?_e.setMode(I.LINE_LOOP):_e.setMode(I.LINE_STRIP)}else X.isPoints?_e.setMode(I.POINTS):X.isSprite&&_e.setMode(I.TRIANGLES);if(X.isBatchedMesh)if(X._multiDrawInstances!==null)Xs("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),_e.renderMultiDrawInstances(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount,X._multiDrawInstances);else if(Qt.get("WEBGL_multi_draw"))_e.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{const Gt=X._multiDrawStarts,de=X._multiDrawCounts,se=X._multiDrawCount,an=Tt?J.get(Tt).bytesPerElement:1,Bi=y.get(j).currentProgram.getUniforms();for(let on=0;on<se;on++)Bi.setValue(I,"_gl_DrawID",on),_e.render(Gt[on]/an,de[on])}else if(X.isInstancedMesh)_e.renderInstances(Yt,ye,X.count);else if($.isInstancedBufferGeometry){const Gt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,de=Math.min($.instanceCount,Gt);_e.renderInstances(Yt,ye,de)}else _e.render(Yt,ye)};function er(E,k,$){E.transparent===!0&&E.side===Wn&&E.forceSinglePass===!1?(E.side=sn,E.needsUpdate=!0,un(E,k,$),E.side=nn,E.needsUpdate=!0,un(E,k,$),E.side=Wn):un(E,k,$)}this.compile=function(E,k,$=null){$===null&&($=E),v=pt.get($),v.init(k),A.push(v),$.traverseVisible(function(X){X.isLight&&X.layers.test(k.layers)&&(v.pushLight(X),X.castShadow&&v.pushShadow(X))}),E!==$&&E.traverseVisible(function(X){X.isLight&&X.layers.test(k.layers)&&(v.pushLight(X),X.castShadow&&v.pushShadow(X))}),v.setupLights();const j=new Set;return E.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;const tt=X.material;if(tt)if(Array.isArray(tt))for(let bt=0;bt<tt.length;bt++){const gt=tt[bt];er(gt,$,X),j.add(gt)}else er(tt,$,X),j.add(tt)}),v=A.pop(),j},this.compileAsync=function(E,k,$=null){const j=this.compile(E,k,$);return new Promise(X=>{function tt(){if(j.forEach(function(bt){y.get(bt).currentProgram.isReady()&&j.delete(bt)}),j.size===0){X(E);return}setTimeout(tt,10)}Qt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let Ui=null;function _s(E){Ui&&Ui(E)}function nr(){Fn.stop()}function ir(){Fn.start()}const Fn=new Ah;Fn.setAnimationLoop(_s),typeof self<"u"&&Fn.setContext(self),this.setAnimationLoop=function(E){Ui=E,ut.setAnimationLoop(E),E===null?Fn.stop():Fn.start()},ut.addEventListener("sessionstart",nr),ut.addEventListener("sessionend",ir),this.render=function(E,k){if(k!==void 0&&k.isCamera!==!0){ne("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;const $=ut.enabled===!0&&ut.isPresenting===!0,j=C!==null&&(N===null||$)&&C.begin(x,N);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),ut.enabled===!0&&ut.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ut.cameraAutoUpdate===!0&&ut.updateCamera(k),k=ut.getCamera()),E.isScene===!0&&E.onBeforeRender(x,E,k,N),v=pt.get(E,A.length),v.init(k),A.push(v),Ct.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),Mt.setFromProjectionMatrix(Ct,Cn,k.reversedDepth),At=this.localClippingEnabled,lt=Pt.init(this.clippingPlanes,At),w=at.get(E,T.length),w.init(),T.push(w),ut.enabled===!0&&ut.isPresenting===!0){const bt=x.xr.getDepthSensingMesh();bt!==null&&Zn(bt,k,-1/0,x.sortObjects)}Zn(E,k,0,x.sortObjects),w.finish(),x.sortObjects===!0&&w.sort(yt,Et),_t=ut.enabled===!1||ut.isPresenting===!1||ut.hasDepthSensing()===!1,_t&&ct.addToRenderList(w,E),this.info.render.frame++,lt===!0&&Pt.beginShadows();const X=v.state.shadowsArray;if(Ut.render(X,E,k),lt===!0&&Pt.endShadows(),this.info.autoReset===!0&&this.info.reset(),(j&&C.hasRenderPass())===!1){const bt=w.opaque,gt=w.transmissive;if(v.setupLights(),k.isArrayCamera){const Tt=k.cameras;if(gt.length>0)for(let Ot=0,Ht=Tt.length;Ot<Ht;Ot++){const zt=Tt[Ot];Oi(bt,gt,E,zt)}_t&&ct.render(E);for(let Ot=0,Ht=Tt.length;Ot<Ht;Ot++){const zt=Tt[Ot];xs(w,E,zt,zt.viewport)}}else gt.length>0&&Oi(bt,gt,E,k),_t&&ct.render(E),xs(w,E,k)}N!==null&&F===0&&(G.updateMultisampleRenderTarget(N),G.updateRenderTargetMipmap(N)),j&&C.end(x),E.isScene===!0&&E.onAfterRender(x,E,k),St.resetDefaultState(),O=-1,U=null,A.pop(),A.length>0?(v=A[A.length-1],lt===!0&&Pt.setGlobalState(x.clippingPlanes,v.state.camera)):v=null,T.pop(),T.length>0?w=T[T.length-1]:w=null};function Zn(E,k,$,j){if(E.visible===!1)return;if(E.layers.test(k.layers)){if(E.isGroup)$=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(k);else if(E.isLight)v.pushLight(E),E.castShadow&&v.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Mt.intersectsSprite(E)){j&&Ft.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ct);const bt=ht.update(E),gt=E.material;gt.visible&&w.push(E,bt,gt,$,Ft.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Mt.intersectsObject(E))){const bt=ht.update(E),gt=E.material;if(j&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ft.copy(E.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),Ft.copy(bt.boundingSphere.center)),Ft.applyMatrix4(E.matrixWorld).applyMatrix4(Ct)),Array.isArray(gt)){const Tt=bt.groups;for(let Ot=0,Ht=Tt.length;Ot<Ht;Ot++){const zt=Tt[Ot],Yt=gt[zt.materialIndex];Yt&&Yt.visible&&w.push(E,bt,Yt,$,Ft.z,zt)}}else gt.visible&&w.push(E,bt,gt,$,Ft.z,null)}}const tt=E.children;for(let bt=0,gt=tt.length;bt<gt;bt++)Zn(tt[bt],k,$,j)}function xs(E,k,$,j){const{opaque:X,transmissive:tt,transparent:bt}=E;v.setupLightsView($),lt===!0&&Pt.setGlobalState(x.clippingPlanes,$),j&&Rt.viewport(D.copy(j)),X.length>0&&fi(X,k,$),tt.length>0&&fi(tt,k,$),bt.length>0&&fi(bt,k,$),Rt.buffers.depth.setTest(!0),Rt.buffers.depth.setMask(!0),Rt.buffers.color.setMask(!0),Rt.setPolygonOffset(!1)}function Oi(E,k,$,j){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(v.state.transmissionRenderTarget[j.id]===void 0){const Yt=Qt.has("EXT_color_buffer_half_float")||Qt.has("EXT_color_buffer_float");v.state.transmissionRenderTarget[j.id]=new Ln(1,1,{generateMipmaps:!0,type:Yt?Yn:mn,minFilter:Ti,samples:oe.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace})}const tt=v.state.transmissionRenderTarget[j.id],bt=j.viewport||D;tt.setSize(bt.z*x.transmissionResolutionScale,bt.w*x.transmissionResolutionScale);const gt=x.getRenderTarget(),Tt=x.getActiveCubeFace(),Ot=x.getActiveMipmapLevel();x.setRenderTarget(tt),x.getClearColor(W),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),_t&&ct.render($);const Ht=x.toneMapping;x.toneMapping=Pn;const zt=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),v.setupLightsView(j),lt===!0&&Pt.setGlobalState(x.clippingPlanes,j),fi(E,$,j),G.updateMultisampleRenderTarget(tt),G.updateRenderTargetMipmap(tt),Qt.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let pe=0,ye=k.length;pe<ye;pe++){const Se=k[pe],{object:_e,geometry:Gt,material:de,group:se}=Se;if(de.side===Wn&&_e.layers.test(j.layers)){const an=de.side;de.side=sn,de.needsUpdate=!0,Nn(_e,$,j,Gt,de,se),de.side=an,de.needsUpdate=!0,Yt=!0}}Yt===!0&&(G.updateMultisampleRenderTarget(tt),G.updateRenderTargetMipmap(tt))}x.setRenderTarget(gt,Tt,Ot),x.setClearColor(W,q),zt!==void 0&&(j.viewport=zt),x.toneMapping=Ht}function fi(E,k,$){const j=k.isScene===!0?k.overrideMaterial:null;for(let X=0,tt=E.length;X<tt;X++){const bt=E[X],{object:gt,geometry:Tt,group:Ot}=bt;let Ht=bt.material;Ht.allowOverride===!0&&j!==null&&(Ht=j),gt.layers.test($.layers)&&Nn(gt,k,$,Tt,Ht,Ot)}}function Nn(E,k,$,j,X,tt){E.onBeforeRender(x,k,$,j,X,tt),E.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),X.onBeforeRender(x,k,$,j,E,tt),X.transparent===!0&&X.side===Wn&&X.forceSinglePass===!1?(X.side=sn,X.needsUpdate=!0,x.renderBufferDirect($,k,j,X,E,tt),X.side=nn,X.needsUpdate=!0,x.renderBufferDirect($,k,j,X,E,tt),X.side=Wn):x.renderBufferDirect($,k,j,X,E,tt),E.onAfterRender(x,k,$,j,X,tt)}function un(E,k,$){k.isScene!==!0&&(k=Nt);const j=y.get(E),X=v.state.lights,tt=v.state.shadowsArray,bt=X.state.version,gt=Dt.getParameters(E,X.state,tt,k,$),Tt=Dt.getProgramCacheKey(gt);let Ot=j.programs;j.environment=E.isMeshStandardMaterial?k.environment:null,j.fog=k.fog,j.envMap=(E.isMeshStandardMaterial?it:Z).get(E.envMap||j.environment),j.envMapRotation=j.environment!==null&&E.envMap===null?k.environmentRotation:E.envMapRotation,Ot===void 0&&(E.addEventListener("dispose",$e),Ot=new Map,j.programs=Ot);let Ht=Ot.get(Tt);if(Ht!==void 0){if(j.currentProgram===Ht&&j.lightsStateVersion===bt)return vs(E,gt),Ht}else gt.uniforms=Dt.getUniforms(E),E.onBeforeCompile(gt,x),Ht=Dt.acquireProgram(gt,Tt),Ot.set(Tt,Ht),j.uniforms=gt.uniforms;const zt=j.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(zt.clippingPlanes=Pt.uniform),vs(E,gt),j.needsLights=Xt(E),j.lightsStateVersion=bt,j.needsLights&&(zt.ambientLightColor.value=X.state.ambient,zt.lightProbe.value=X.state.probe,zt.directionalLights.value=X.state.directional,zt.directionalLightShadows.value=X.state.directionalShadow,zt.spotLights.value=X.state.spot,zt.spotLightShadows.value=X.state.spotShadow,zt.rectAreaLights.value=X.state.rectArea,zt.ltc_1.value=X.state.rectAreaLTC1,zt.ltc_2.value=X.state.rectAreaLTC2,zt.pointLights.value=X.state.point,zt.pointLightShadows.value=X.state.pointShadow,zt.hemisphereLights.value=X.state.hemi,zt.directionalShadowMap.value=X.state.directionalShadowMap,zt.directionalShadowMatrix.value=X.state.directionalShadowMatrix,zt.spotShadowMap.value=X.state.spotShadowMap,zt.spotLightMatrix.value=X.state.spotLightMatrix,zt.spotLightMap.value=X.state.spotLightMap,zt.pointShadowMap.value=X.state.pointShadowMap,zt.pointShadowMatrix.value=X.state.pointShadowMatrix),j.currentProgram=Ht,j.uniformsList=null,Ht}function ki(E){if(E.uniformsList===null){const k=E.currentProgram.getUniforms();E.uniformsList=Wr.seqWithValue(k.seq,E.uniforms)}return E.uniformsList}function vs(E,k){const $=y.get(E);$.outputColorSpace=k.outputColorSpace,$.batching=k.batching,$.batchingColor=k.batchingColor,$.instancing=k.instancing,$.instancingColor=k.instancingColor,$.instancingMorph=k.instancingMorph,$.skinning=k.skinning,$.morphTargets=k.morphTargets,$.morphNormals=k.morphNormals,$.morphColors=k.morphColors,$.morphTargetsCount=k.morphTargetsCount,$.numClippingPlanes=k.numClippingPlanes,$.numIntersection=k.numClipIntersection,$.vertexAlphas=k.vertexAlphas,$.vertexTangents=k.vertexTangents,$.toneMapping=k.toneMapping}function Q(E,k,$,j,X){k.isScene!==!0&&(k=Nt),G.resetTextureUnits();const tt=k.fog,bt=j.isMeshStandardMaterial?k.environment:null,gt=N===null?x.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:us,Tt=(j.isMeshStandardMaterial?it:Z).get(j.envMap||bt),Ot=j.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,Ht=!!$.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),zt=!!$.morphAttributes.position,Yt=!!$.morphAttributes.normal,pe=!!$.morphAttributes.color;let ye=Pn;j.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(ye=x.toneMapping);const Se=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,_e=Se!==void 0?Se.length:0,Gt=y.get(j),de=v.state.lights;if(lt===!0&&(At===!0||E!==U)){const qe=E===U&&j.id===O;Pt.setState(j,E,qe)}let se=!1;j.version===Gt.__version?(Gt.needsLights&&Gt.lightsStateVersion!==de.state.version||Gt.outputColorSpace!==gt||X.isBatchedMesh&&Gt.batching===!1||!X.isBatchedMesh&&Gt.batching===!0||X.isBatchedMesh&&Gt.batchingColor===!0&&X.colorTexture===null||X.isBatchedMesh&&Gt.batchingColor===!1&&X.colorTexture!==null||X.isInstancedMesh&&Gt.instancing===!1||!X.isInstancedMesh&&Gt.instancing===!0||X.isSkinnedMesh&&Gt.skinning===!1||!X.isSkinnedMesh&&Gt.skinning===!0||X.isInstancedMesh&&Gt.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Gt.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Gt.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Gt.instancingMorph===!1&&X.morphTexture!==null||Gt.envMap!==Tt||j.fog===!0&&Gt.fog!==tt||Gt.numClippingPlanes!==void 0&&(Gt.numClippingPlanes!==Pt.numPlanes||Gt.numIntersection!==Pt.numIntersection)||Gt.vertexAlphas!==Ot||Gt.vertexTangents!==Ht||Gt.morphTargets!==zt||Gt.morphNormals!==Yt||Gt.morphColors!==pe||Gt.toneMapping!==ye||Gt.morphTargetsCount!==_e)&&(se=!0):(se=!0,Gt.__version=j.version);let an=Gt.currentProgram;se===!0&&(an=un(j,k,X));let Bi=!1,on=!1,Ms=!1;const ve=an.getUniforms(),Ke=Gt.uniforms;if(Rt.useProgram(an.program)&&(Bi=!0,on=!0,Ms=!0),j.id!==O&&(O=j.id,on=!0),Bi||U!==E){Rt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),ve.setValue(I,"projectionMatrix",E.projectionMatrix),ve.setValue(I,"viewMatrix",E.matrixWorldInverse);const Ze=ve.map.cameraPosition;Ze!==void 0&&Ze.setValue(I,mt.setFromMatrixPosition(E.matrixWorld)),oe.logarithmicDepthBuffer&&ve.setValue(I,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&ve.setValue(I,"isOrthographic",E.isOrthographicCamera===!0),U!==E&&(U=E,on=!0,Ms=!0)}if(Gt.needsLights&&(de.state.directionalShadowMap.length>0&&ve.setValue(I,"directionalShadowMap",de.state.directionalShadowMap,G),de.state.spotShadowMap.length>0&&ve.setValue(I,"spotShadowMap",de.state.spotShadowMap,G),de.state.pointShadowMap.length>0&&ve.setValue(I,"pointShadowMap",de.state.pointShadowMap,G)),X.isSkinnedMesh){ve.setOptional(I,X,"bindMatrix"),ve.setOptional(I,X,"bindMatrixInverse");const qe=X.skeleton;qe&&(qe.boneTexture===null&&qe.computeBoneTexture(),ve.setValue(I,"boneTexture",qe.boneTexture,G))}X.isBatchedMesh&&(ve.setOptional(I,X,"batchingTexture"),ve.setValue(I,"batchingTexture",X._matricesTexture,G),ve.setOptional(I,X,"batchingIdTexture"),ve.setValue(I,"batchingIdTexture",X._indirectTexture,G),ve.setOptional(I,X,"batchingColorTexture"),X._colorsTexture!==null&&ve.setValue(I,"batchingColorTexture",X._colorsTexture,G));const dn=$.morphAttributes;if((dn.position!==void 0||dn.normal!==void 0||dn.color!==void 0)&&jt.update(X,$,an),(on||Gt.receiveShadow!==X.receiveShadow)&&(Gt.receiveShadow=X.receiveShadow,ve.setValue(I,"receiveShadow",X.receiveShadow)),j.isMeshGouraudMaterial&&j.envMap!==null&&(Ke.envMap.value=Tt,Ke.flipEnvMap.value=Tt.isCubeTexture&&Tt.isRenderTargetTexture===!1?-1:1),j.isMeshStandardMaterial&&j.envMap===null&&k.environment!==null&&(Ke.envMapIntensity.value=k.environmentIntensity),Ke.dfgLUT!==void 0&&(Ke.dfgLUT.value=B_()),on&&(ve.setValue(I,"toneMappingExposure",x.toneMappingExposure),Gt.needsLights&&It(Ke,Ms),tt&&j.fog===!0&&Wt.refreshFogUniforms(Ke,tt),Wt.refreshMaterialUniforms(Ke,j,dt,st,v.state.transmissionRenderTarget[E.id]),Wr.upload(I,ki(Gt),Ke,G)),j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(Wr.upload(I,ki(Gt),Ke,G),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&ve.setValue(I,"center",X.center),ve.setValue(I,"modelViewMatrix",X.modelViewMatrix),ve.setValue(I,"normalMatrix",X.normalMatrix),ve.setValue(I,"modelMatrix",X.matrixWorld),j.isShaderMaterial||j.isRawShaderMaterial){const qe=j.uniformsGroups;for(let Ze=0,da=qe.length;Ze<da;Ze++){const pi=qe[Ze];rt.update(pi,an),rt.bind(pi,an)}}return an}function It(E,k){E.ambientLightColor.needsUpdate=k,E.lightProbe.needsUpdate=k,E.directionalLights.needsUpdate=k,E.directionalLightShadows.needsUpdate=k,E.pointLights.needsUpdate=k,E.pointLightShadows.needsUpdate=k,E.spotLights.needsUpdate=k,E.spotLightShadows.needsUpdate=k,E.rectAreaLights.needsUpdate=k,E.hemisphereLights.needsUpdate=k}function Xt(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(E,k,$){const j=y.get(E);j.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),y.get(E.texture).__webglTexture=k,y.get(E.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:$,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,k){const $=y.get(E);$.__webglFramebuffer=k,$.__useDefaultFramebuffer=k===void 0};const Bt=I.createFramebuffer();this.setRenderTarget=function(E,k=0,$=0){N=E,L=k,F=$;let j=null,X=!1,tt=!1;if(E){const gt=y.get(E);if(gt.__useDefaultFramebuffer!==void 0){Rt.bindFramebuffer(I.FRAMEBUFFER,gt.__webglFramebuffer),D.copy(E.viewport),R.copy(E.scissor),B=E.scissorTest,Rt.viewport(D),Rt.scissor(R),Rt.setScissorTest(B),O=-1;return}else if(gt.__webglFramebuffer===void 0)G.setupRenderTarget(E);else if(gt.__hasExternalTextures)G.rebindTextures(E,y.get(E.texture).__webglTexture,y.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Ht=E.depthTexture;if(gt.__boundDepthTexture!==Ht){if(Ht!==null&&y.has(Ht)&&(E.width!==Ht.image.width||E.height!==Ht.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");G.setupDepthRenderbuffer(E)}}const Tt=E.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(tt=!0);const Ot=y.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ot[k])?j=Ot[k][$]:j=Ot[k],X=!0):E.samples>0&&G.useMultisampledRTT(E)===!1?j=y.get(E).__webglMultisampledFramebuffer:Array.isArray(Ot)?j=Ot[$]:j=Ot,D.copy(E.viewport),R.copy(E.scissor),B=E.scissorTest}else D.copy(Y).multiplyScalar(dt).floor(),R.copy(z).multiplyScalar(dt).floor(),B=nt;if($!==0&&(j=Bt),Rt.bindFramebuffer(I.FRAMEBUFFER,j)&&Rt.drawBuffers(E,j),Rt.viewport(D),Rt.scissor(R),Rt.setScissorTest(B),X){const gt=y.get(E.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+k,gt.__webglTexture,$)}else if(tt){const gt=k;for(let Tt=0;Tt<E.textures.length;Tt++){const Ot=y.get(E.textures[Tt]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Tt,Ot.__webglTexture,$,gt)}}else if(E!==null&&$!==0){const gt=y.get(E.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,gt.__webglTexture,$)}O=-1},this.readRenderTargetPixels=function(E,k,$,j,X,tt,bt,gt=0){if(!(E&&E.isWebGLRenderTarget)){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=y.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&bt!==void 0&&(Tt=Tt[bt]),Tt){Rt.bindFramebuffer(I.FRAMEBUFFER,Tt);try{const Ot=E.textures[gt],Ht=Ot.format,zt=Ot.type;if(!oe.textureFormatReadable(Ht)){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!oe.textureTypeReadable(zt)){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=E.width-j&&$>=0&&$<=E.height-X&&(E.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+gt),I.readPixels(k,$,j,X,ot.convert(Ht),ot.convert(zt),tt))}finally{const Ot=N!==null?y.get(N).__webglFramebuffer:null;Rt.bindFramebuffer(I.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(E,k,$,j,X,tt,bt,gt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=y.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&bt!==void 0&&(Tt=Tt[bt]),Tt)if(k>=0&&k<=E.width-j&&$>=0&&$<=E.height-X){Rt.bindFramebuffer(I.FRAMEBUFFER,Tt);const Ot=E.textures[gt],Ht=Ot.format,zt=Ot.type;if(!oe.textureFormatReadable(Ht))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!oe.textureTypeReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Yt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Yt),I.bufferData(I.PIXEL_PACK_BUFFER,tt.byteLength,I.STREAM_READ),E.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+gt),I.readPixels(k,$,j,X,ot.convert(Ht),ot.convert(zt),0);const pe=N!==null?y.get(N).__webglFramebuffer:null;Rt.bindFramebuffer(I.FRAMEBUFFER,pe);const ye=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await rd(I,ye,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Yt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,tt),I.deleteBuffer(Yt),I.deleteSync(ye),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,k=null,$=0){const j=Math.pow(2,-$),X=Math.floor(E.image.width*j),tt=Math.floor(E.image.height*j),bt=k!==null?k.x:0,gt=k!==null?k.y:0;G.setTexture2D(E,0),I.copyTexSubImage2D(I.TEXTURE_2D,$,0,0,bt,gt,X,tt),Rt.unbindTexture()};const Vt=I.createFramebuffer(),ue=I.createFramebuffer();this.copyTextureToTexture=function(E,k,$=null,j=null,X=0,tt=null){tt===null&&(X!==0?(Xs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),tt=X,X=0):tt=0);let bt,gt,Tt,Ot,Ht,zt,Yt,pe,ye;const Se=E.isCompressedTexture?E.mipmaps[tt]:E.image;if($!==null)bt=$.max.x-$.min.x,gt=$.max.y-$.min.y,Tt=$.isBox3?$.max.z-$.min.z:1,Ot=$.min.x,Ht=$.min.y,zt=$.isBox3?$.min.z:0;else{const dn=Math.pow(2,-X);bt=Math.floor(Se.width*dn),gt=Math.floor(Se.height*dn),E.isDataArrayTexture?Tt=Se.depth:E.isData3DTexture?Tt=Math.floor(Se.depth*dn):Tt=1,Ot=0,Ht=0,zt=0}j!==null?(Yt=j.x,pe=j.y,ye=j.z):(Yt=0,pe=0,ye=0);const _e=ot.convert(k.format),Gt=ot.convert(k.type);let de;k.isData3DTexture?(G.setTexture3D(k,0),de=I.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(G.setTexture2DArray(k,0),de=I.TEXTURE_2D_ARRAY):(G.setTexture2D(k,0),de=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,k.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,k.unpackAlignment);const se=I.getParameter(I.UNPACK_ROW_LENGTH),an=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Bi=I.getParameter(I.UNPACK_SKIP_PIXELS),on=I.getParameter(I.UNPACK_SKIP_ROWS),Ms=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,Se.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Se.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Ot),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ht),I.pixelStorei(I.UNPACK_SKIP_IMAGES,zt);const ve=E.isDataArrayTexture||E.isData3DTexture,Ke=k.isDataArrayTexture||k.isData3DTexture;if(E.isDepthTexture){const dn=y.get(E),qe=y.get(k),Ze=y.get(dn.__renderTarget),da=y.get(qe.__renderTarget);Rt.bindFramebuffer(I.READ_FRAMEBUFFER,Ze.__webglFramebuffer),Rt.bindFramebuffer(I.DRAW_FRAMEBUFFER,da.__webglFramebuffer);for(let pi=0;pi<Tt;pi++)ve&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,y.get(E).__webglTexture,X,zt+pi),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,y.get(k).__webglTexture,tt,ye+pi)),I.blitFramebuffer(Ot,Ht,bt,gt,Yt,pe,bt,gt,I.DEPTH_BUFFER_BIT,I.NEAREST);Rt.bindFramebuffer(I.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(X!==0||E.isRenderTargetTexture||y.has(E)){const dn=y.get(E),qe=y.get(k);Rt.bindFramebuffer(I.READ_FRAMEBUFFER,Vt),Rt.bindFramebuffer(I.DRAW_FRAMEBUFFER,ue);for(let Ze=0;Ze<Tt;Ze++)ve?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,dn.__webglTexture,X,zt+Ze):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,dn.__webglTexture,X),Ke?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,qe.__webglTexture,tt,ye+Ze):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,qe.__webglTexture,tt),X!==0?I.blitFramebuffer(Ot,Ht,bt,gt,Yt,pe,bt,gt,I.COLOR_BUFFER_BIT,I.NEAREST):Ke?I.copyTexSubImage3D(de,tt,Yt,pe,ye+Ze,Ot,Ht,bt,gt):I.copyTexSubImage2D(de,tt,Yt,pe,Ot,Ht,bt,gt);Rt.bindFramebuffer(I.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Ke?E.isDataTexture||E.isData3DTexture?I.texSubImage3D(de,tt,Yt,pe,ye,bt,gt,Tt,_e,Gt,Se.data):k.isCompressedArrayTexture?I.compressedTexSubImage3D(de,tt,Yt,pe,ye,bt,gt,Tt,_e,Se.data):I.texSubImage3D(de,tt,Yt,pe,ye,bt,gt,Tt,_e,Gt,Se):E.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,tt,Yt,pe,bt,gt,_e,Gt,Se.data):E.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,tt,Yt,pe,Se.width,Se.height,_e,Se.data):I.texSubImage2D(I.TEXTURE_2D,tt,Yt,pe,bt,gt,_e,Gt,Se);I.pixelStorei(I.UNPACK_ROW_LENGTH,se),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,an),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Bi),I.pixelStorei(I.UNPACK_SKIP_ROWS,on),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ms),tt===0&&k.generateMipmaps&&I.generateMipmap(de),Rt.unbindTexture()},this.initRenderTarget=function(E){y.get(E).__webglFramebuffer===void 0&&G.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?G.setTextureCube(E,0):E.isData3DTexture?G.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?G.setTexture2DArray(E,0):G.setTexture2D(E,0),Rt.unbindTexture()},this.resetState=function(){L=0,F=0,N=null,Rt.reset(),St.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}}const Pc={type:"change"},vl={type:"start"},Dh={type:"end"},Tr=new aa,Lc=new Hn,V_=Math.cos(70*od.DEG2RAD),Ce=new H,tn=2*Math.PI,me={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Xa=1e-6;class G_ extends Hd{constructor(t,e=null){super(t,e),this.state=me.NONE,this.target=new H,this.cursor=new H,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:rs.ROTATE,MIDDLE:rs.DOLLY,RIGHT:rs.PAN},this.touches={ONE:es.ROTATE,TWO:es.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new H,this._lastQuaternion=new di,this._lastTargetPosition=new H,this._quat=new di().setFromUnitVectors(t.up,new H(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new rc,this._sphericalDelta=new rc,this._scale=1,this._panOffset=new H,this._rotateStart=new Kt,this._rotateEnd=new Kt,this._rotateDelta=new Kt,this._panStart=new Kt,this._panEnd=new Kt,this._panDelta=new Kt,this._dollyStart=new Kt,this._dollyEnd=new Kt,this._dollyDelta=new Kt,this._dollyDirection=new H,this._mouse=new Kt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=W_.bind(this),this._onPointerDown=H_.bind(this),this._onPointerUp=X_.bind(this),this._onContextMenu=Z_.bind(this),this._onMouseWheel=j_.bind(this),this._onKeyDown=Y_.bind(this),this._onTouchStart=J_.bind(this),this._onTouchMove=K_.bind(this),this._onMouseDown=$_.bind(this),this._onMouseMove=q_.bind(this),this._interceptControlDown=Q_.bind(this),this._interceptControlUp=t0.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Pc),this.update(),this.state=me.NONE}update(t=null){const e=this.object.position;Ce.copy(e).sub(this.target),Ce.applyQuaternion(this._quat),this._spherical.setFromVector3(Ce),this.autoRotate&&this.state===me.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=tn:n>Math.PI&&(n-=tn),s<-Math.PI?s+=tn:s>Math.PI&&(s-=tn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Ce.setFromSpherical(this._spherical),Ce.applyQuaternion(this._quatInverse),e.copy(this.target).add(Ce),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){const o=Ce.length();a=this._clampDistance(o*this._scale);const c=o-a;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){const o=new H(this._mouse.x,this._mouse.y,0);o.unproject(this.object);const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;const l=new H(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=Ce.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Tr.origin.copy(this.object.position),Tr.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Tr.direction))<V_?this.object.lookAt(this.target):(Lc.setFromNormalAndCoplanarPoint(this.object.up,this.target),Tr.intersectPlane(Lc,this.target))))}else if(this.object.isOrthographicCamera){const a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Xa||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Xa||this._lastTargetPosition.distanceToSquared(this.target)>Xa?(this.dispatchEvent(Pc),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?tn/60*this.autoRotateSpeed*t:tn/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Ce.setFromMatrixColumn(e,0),Ce.multiplyScalar(-t),this._panOffset.add(Ce)}_panUp(t,e){this.screenSpacePanning===!0?Ce.setFromMatrixColumn(e,1):(Ce.setFromMatrixColumn(e,0),Ce.crossVectors(this.object.up,Ce)),Ce.multiplyScalar(t),this._panOffset.add(Ce)}_pan(t,e){const n=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;Ce.copy(s).sub(this.target);let r=Ce.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(tn*this._rotateDelta.x/e.clientHeight),this._rotateUp(tn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(tn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-tn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(tn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-tn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(tn*this._rotateDelta.x/e.clientHeight),this._rotateUp(tn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Kt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}}function H_(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function W_(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function X_(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Dh),this.state=me.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function $_(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case rs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=me.DOLLY;break;case rs.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=me.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=me.ROTATE}break;case rs.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=me.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=me.PAN}break;default:this.state=me.NONE}this.state!==me.NONE&&this.dispatchEvent(vl)}function q_(i){switch(this.state){case me.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case me.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case me.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function j_(i){this.enabled===!1||this.enableZoom===!1||this.state!==me.NONE||(i.preventDefault(),this.dispatchEvent(vl),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Dh))}function Y_(i){this.enabled!==!1&&this._handleKeyDown(i)}function J_(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case es.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=me.TOUCH_ROTATE;break;case es.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=me.TOUCH_PAN;break;default:this.state=me.NONE}break;case 2:switch(this.touches.TWO){case es.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=me.TOUCH_DOLLY_PAN;break;case es.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=me.TOUCH_DOLLY_ROTATE;break;default:this.state=me.NONE}break;default:this.state=me.NONE}this.state!==me.NONE&&this.dispatchEvent(vl)}function K_(i){switch(this._trackPointer(i),this.state){case me.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case me.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case me.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case me.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=me.NONE}}function Z_(i){this.enabled!==!1&&i.preventDefault()}function Q_(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function t0(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Vn(i){return i<0?0:i>1?1:i}function Ar(i,t,e){const n=Math.hypot(i,t,e)||1;return[i/n,t/n,e/n]}function Cr(i){const e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d"),s=n.createImageData(256,256),r=s.data,a=Ar(-.42,.56,.71),o=Ar(.68,-.18,.52),c=Ar(.18,.45,-.87),l=Ar(a[0],a[1],a[2]+1),[h,u,d]=i.base,[p,m,_]=i.shadow,[g,f,M]=i.keyColor,[b,w,v]=i.fillColor,[T,A,C]=i.rimColor,x=i.specPow,S=i.specStr,L=i.rimStr;for(let N=0;N<256;N++){const O=1-2*(N+.5)/256;for(let U=0;U<256;U++){const D=2*(U+.5)/256-1,R=D*D+O*O;let B=D,W=O,q;if(R>=1){const _t=1/Math.sqrt(R);B*=_t,W*=_t,q=0}else q=Math.sqrt(1-R);const K=Vn((B*a[0]+W*a[1]+q*a[2]+.22)/1.22),st=Math.pow(K,1.15),dt=Vn((B*o[0]+W*o[1]+q*o[2]+.35)/1.35),yt=Vn(W*.5+.5),Et=Vn(q),Y=Math.pow(1-Et,2.8),z=Vn(B*c[0]+W*c[1]+q*c[2]+.65),nt=Y*z*L,Mt=Vn(B*l[0]+W*l[1]+q*l[2]),lt=Math.pow(Mt,x)*S;let At=p*(1-st)+h*st*g+b*dt*.24+T*nt+lt,Ct=m*(1-st)+u*st*f+w*dt*.24+A*nt+lt,mt=_*(1-st)+d*st*M+v*dt*.24+C*nt+lt;const Ft=.92+.08*yt;At*=Ft,Ct*=Ft,mt*=Ft,At=Math.pow(Vn(At/(.85+At*.35)),1/2.2),Ct=Math.pow(Vn(Ct/(.85+Ct*.35)),1/2.2),mt=Math.pow(Vn(mt/(.85+mt*.35)),1/2.2);const Nt=(N*256+U)*4;r[Nt]=Math.round(At*255),r[Nt+1]=Math.round(Ct*255),r[Nt+2]=Math.round(mt*255),r[Nt+3]=255}}n.putImageData(s,0,0);const F=new Eh(e);return F.colorSpace=en,F.needsUpdate=!0,F}function e0(){return{clay:Cr({base:[.64,.37,.28],shadow:[.16,.08,.06],keyColor:[1.14,1.04,.96],fillColor:[.42,.48,.56],rimColor:[.95,.68,.52],specPow:24,specStr:.16,rimStr:.34}),gray:Cr({base:[.56,.56,.58],shadow:[.11,.115,.13],keyColor:[1.12,1.1,1.06],fillColor:[.36,.4,.46],rimColor:[.85,.88,.92],specPow:28,specStr:.2,rimStr:.38}),chalk:Cr({base:[.8,.78,.74],shadow:[.19,.19,.21],keyColor:[1.08,1.06,1.02],fillColor:[.48,.52,.58],rimColor:[.95,.94,.9],specPow:18,specStr:.11,rimStr:.25}),cornea:Cr({base:[0,0,0],shadow:[0,0,0],keyColor:[0,0,0],fillColor:[0,0,0],rimColor:[.22,.28,.36],specPow:110,specStr:1.35,rimStr:.22})}}class n0{constructor(t,e){this.canvas=t,this.solver=e,this.shadingMode="clay",this.showWireframe=!1,this.currentFrame="full",this.currentAngle="front",this._camAnim=null,this._frameCallback=null,this.sculptEnabled=!1,this.sculptConfig={brush:"grab",radius:.09,strength:.65,invert:!1,mirrorX:!0,protectEyesMouth:!0},this.onStrokeStart=null,this.onMeshSculpted=null,this.onStrokeEnd=null,this._raycaster=new Gd,this._ndc=new Kt,this._activePointers=new Set,this._sculptPointerId=null,this._isSculpting=!1,this._strokeModified=!1,this._grabData=null,this._grabPlane=new Hn,this._lastGrabWorld=new H,this._lastStampPos=new H,this._tmpVecA=new H,this._tmpVecB=new H,this._tmpQuat=new di,this._zAxis=new H(0,0,1),this.renderer=new z_({canvas:t,antialias:!0,alpha:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=en,this.scene=new Ld,this.camera=new pn(32,1,.05,40),this.camera.position.set(0,.95,4.1),this.controls=new G_(this.camera,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.rotateSpeed=.78,this.controls.zoomSpeed=.9,this.controls.panSpeed=.7,this.controls.minDistance=.25,this.controls.maxDistance=10.5,this.controls.maxPolarAngle=Math.PI*.92,this.controls.target.set(0,.88,.02),this.controls.addEventListener("start",()=>{this._camAnim=null}),this.matcaps=e0(),this.materials={anatomy:new As({matcap:this.matcaps.chalk,vertexColors:!0,side:nn}),clay:new As({matcap:this.matcaps.clay,side:nn}),gray:new As({matcap:this.matcaps.gray,side:nn}),chalk:new As({matcap:this.matcaps.chalk,side:nn}),silhouette:new Qr({color:723982,side:nn})};const n=[[.87,.67,.58],[.97,.96,.95],[.3,.48,.42],[.03,.03,.04],[.92,.96,1],[.96,.94,.88],[.76,.38,.42],[.88,.33,.39]],s=new Float32Array(e.numVertices*3),r=e.vertPart;for(let a=0;a<e.numVertices;a++){const o=n[r[a]]||n[0];s[a*3]=o[0],s[a*3+1]=o[1],s[a*3+2]=o[2]}this.geometry=new ze,this.posAttr=new Ne(e.vOut,3),this.posAttr.setUsage(Il),this.normAttr=new Ne(e.vNorm,3),this.normAttr.setUsage(Il),this.colorAttr=new Ne(s,3),this.geometry.setAttribute("position",this.posAttr),this.geometry.setAttribute("normal",this.normAttr),this.geometry.setAttribute("color",this.colorAttr),this.fullIndexAttr=new Ne(e.triangles,1),this.nonCorneaIndexAttr=new Ne(e.nonCorneaTriangles,1),this.geometry.setIndex(this.nonCorneaIndexAttr),this.geometry.boundingSphere=new Ks(new H(0,1.2,0),6),this.shadingMode="anatomy",this.mesh=new gn(this.geometry,this.materials.anatomy),this.mesh.frustumCulled=!1,this.scene.add(this.mesh),this.corneaGeo=new ze,this.corneaGeo.setAttribute("position",this.posAttr),this.corneaGeo.setAttribute("normal",this.normAttr),this.corneaGeo.setIndex(new Ne(e.corneaTriangles,1)),this.corneaMat=new As({matcap:this.matcaps.cornea,color:16777215,transparent:!0,opacity:.72,depthWrite:!1,blending:Qa,side:nn}),this.corneaMesh=new gn(this.corneaGeo,this.corneaMat),this.corneaMesh.frustumCulled=!1,this.corneaMesh.renderOrder=1,this.corneaMesh.visible=!0,this.scene.add(this.corneaMesh),this.wireGeo=new ze,this.wireGeo.setAttribute("position",this.posAttr),this.wireGeo.setIndex(new Ne(e.quadEdgeIndices,1)),this.wireMat=new Us({color:1709330,transparent:!0,opacity:.24,depthTest:!0}),this.wireLines=new Ud(this.wireGeo,this.wireMat),this.wireLines.visible=!1,this.wireLines.frustumCulled=!1,this.wireLines.renderOrder=2,this.scene.add(this.wireLines),this.brushRing=this._createBrushRing(15763534,.92),this.mirrorRing=this._createBrushRing(16777215,.42),this.scene.add(this.brushRing),this.scene.add(this.mirrorRing),this.plinthGroup=this._createStudioPlinth(),this.scene.add(this.plinthGroup),this._onPointerDown=this._onPointerDown.bind(this),this._onPointerMove=this._onPointerMove.bind(this),this._onPointerUp=this._onPointerUp.bind(this),this._onPointerLeave=this._onPointerLeave.bind(this),t.addEventListener("pointerdown",this._onPointerDown,{capture:!0}),window.addEventListener("pointermove",this._onPointerMove),window.addEventListener("pointerup",this._onPointerUp),window.addEventListener("pointercancel",this._onPointerUp),t.addEventListener("pointerleave",this._onPointerLeave),this._ro=new ResizeObserver(()=>this.resize()),this._ro.observe(t.parentElement||t),this.resize(),this._rafId=null,this._running=!0,this._animate=this._animate.bind(this),this._animate()}_createBrushRing(t,e){const n=[];for(let c=0;c<=48;c++){const l=c/48*Math.PI*2;n.push(new H(Math.cos(l),Math.sin(l),0))}const r=new ze().setFromPoints(n),a=new Us({color:t,transparent:!0,opacity:e,depthTest:!1}),o=new Hr(r,a);return o.visible=!1,o.renderOrder=10,o}_createStudioPlinth(){const t=new Ns,e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d"),s=n.createRadialGradient(128,128,8,128,128,124);s.addColorStop(0,"rgba(0, 0, 0, 0.42)"),s.addColorStop(.45,"rgba(0, 0, 0, 0.16)"),s.addColorStop(.75,"rgba(0, 0, 0, 0.04)"),s.addColorStop(1,"rgba(0, 0, 0, 0.0)"),n.fillStyle=s,n.fillRect(0,0,256,256);const r=new Eh(e),a=new gn(new Qs(1.85,1.85),new Qr({map:r,transparent:!0,depthWrite:!1}));a.rotation.x=-Math.PI/2,a.position.y=-.002,t.add(a);const o=[],c=96,l=.65;for(let p=0;p<=c;p++){const m=p/c*Math.PI*2;o.push(new H(Math.cos(m)*l,.001,Math.sin(m)*l))}const h=new ze().setFromPoints(o);this.ringMat=new Us({color:16777215,transparent:!0,opacity:.12}),t.add(new Hr(h,this.ringMat));const u=[new H(-.04,.001,l),new H(0,.001,l+.055),new H(.04,.001,l)],d=new ze().setFromPoints(u);return this.notchMat=new Us({color:14713424,transparent:!0,opacity:.55}),t.add(new Hr(d,this.notchMat)),t}setFrameCallback(t){this._frameCallback=t}setSculptEnabled(t){this.sculptEnabled=!!t,this.sculptEnabled||(this._finishSculptStroke(),this._hideBrushRings())}setSculptConfig(t){if(Object.assign(this.sculptConfig,t),this.brushRing.visible){const e=this.sculptConfig.radius;this.brushRing.scale.set(e,e,e),this.mirrorRing.scale.set(e,e,e),this.mirrorRing.visible=this.sculptConfig.mirrorX}}_hideBrushRings(){this.brushRing.visible=!1,this.mirrorRing.visible=!1}_positionBrushRings(t,e){const n=this.sculptConfig.radius,s=this._tmpVecA.copy(e).normalize();if(this.brushRing.position.copy(t).addScaledVector(s,.003),this._tmpQuat.setFromUnitVectors(this._zAxis,s),this.brushRing.quaternion.copy(this._tmpQuat),this.brushRing.scale.set(n,n,n),this.brushRing.visible=!0,this.sculptConfig.mirrorX){const r=this._tmpVecB.set(-s.x,s.y,s.z).normalize();this.mirrorRing.position.set(-t.x,t.y,t.z).addScaledVector(r,.003),this._tmpQuat.setFromUnitVectors(this._zAxis,r),this.mirrorRing.quaternion.copy(this._tmpQuat),this.mirrorRing.scale.set(n,n,n),this.mirrorRing.visible=!0}else this.mirrorRing.visible=!1}_raycastMesh(t,e){const n=this.canvas.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;this._ndc.x=(t-n.left)/n.width*2-1,this._ndc.y=-((e-n.top)/n.height)*2+1,this._raycaster.setFromCamera(this._ndc,this.camera);const s=this._raycaster.intersectObject(this.mesh,!1);if(!s||s.length===0)return null;const r=s[0],a=r.face?r.face.normal.clone().normalize():new H(0,0,1);return{point:r.point,normal:a}}_onPointerDown(t){if(this._activePointers.add(t.pointerId),this._activePointers.size>1){this._isSculpting&&this._finishSculptStroke(),this.controls.enabled=!0;return}if(!this.sculptEnabled||t.pointerType==="mouse"&&(t.button!==0||t.altKey))return;const e=this._raycastMesh(t.clientX,t.clientY);if(!e){this.controls.enabled=!0;return}t.stopImmediatePropagation(),t.preventDefault(),this.controls.enabled=!1,this._camAnim=null,this._isSculpting=!0,this._sculptPointerId=t.pointerId,this._strokeModified=!1,this.onStrokeStart&&this.onStrokeStart();const n=this.sculptConfig;if(this._positionBrushRings(e.point,e.normal),n.brush==="grab"){const s=new H;this.camera.getWorldDirection(s),this._grabPlane.setFromNormalAndCoplanarPoint(s.negate(),e.point),this._lastGrabWorld.copy(e.point),this._grabData=this.solver.beginGrabStroke([e.point.x,e.point.y,e.point.z],n.radius,n.mirrorX,n.protectEyesMouth)}else this._lastStampPos.copy(e.point),this.solver.applyBrushStamp({brush:n.brush,hitPoint:[e.point.x,e.point.y,e.point.z],hitNormal:[e.normal.x,e.normal.y,e.normal.z],radius:n.radius,strength:n.strength,invert:n.invert,mirrorX:n.mirrorX,protectEyesMouth:n.protectEyesMouth})&&(this._strokeModified=!0,this.onMeshSculpted&&this.onMeshSculpted())}_onPointerMove(t){if(!this.sculptEnabled)return;if(!this._isSculpting){if(t.pointerType==="mouse"&&t.target===this.canvas){const c=this._raycastMesh(t.clientX,t.clientY);c?this._positionBrushRings(c.point,c.normal):this._hideBrushRings()}return}if(t.pointerId!==this._sculptPointerId)return;const e=this.sculptConfig;if(e.brush==="grab"){const c=this.canvas.getBoundingClientRect();this._ndc.x=(t.clientX-c.left)/c.width*2-1,this._ndc.y=-((t.clientY-c.top)/c.height)*2+1,this._raycaster.setFromCamera(this._ndc,this.camera);const l=new H;if(this._raycaster.ray.intersectPlane(this._grabPlane,l)){const h=l.x-this._lastGrabWorld.x,u=l.y-this._lastGrabWorld.y,d=l.z-this._lastGrabWorld.z;h*h+u*u+d*d>1e-10&&(this._lastGrabWorld.copy(l),this.solver.applyGrabDelta(this._grabData,[h,u,d],e.strength)&&(this._strokeModified=!0,this.brushRing.position.copy(l),e.mirrorX&&this.mirrorRing.position.set(-l.x,l.y,l.z),this.onMeshSculpted&&this.onMeshSculpted()))}return}const n=this._raycastMesh(t.clientX,t.clientY);if(!n)return;this._positionBrushRings(n.point,n.normal);const s=n.point.distanceTo(this._lastStampPos),r=Math.max(.008,e.radius*.24);if(s<r*.5)return;const a=Math.min(5,Math.max(1,Math.floor(s/r)));let o=!1;for(let c=1;c<=a;c++){const l=c/a,h=this._lastStampPos.x+(n.point.x-this._lastStampPos.x)*l,u=this._lastStampPos.y+(n.point.y-this._lastStampPos.y)*l,d=this._lastStampPos.z+(n.point.z-this._lastStampPos.z)*l;this.solver.applyBrushStamp({brush:e.brush,hitPoint:[h,u,d],hitNormal:[n.normal.x,n.normal.y,n.normal.z],radius:e.radius,strength:e.strength,invert:e.invert,mirrorX:e.mirrorX,protectEyesMouth:e.protectEyesMouth})&&(o=!0)}this._lastStampPos.copy(n.point),o&&(this._strokeModified=!0,this.onMeshSculpted&&this.onMeshSculpted())}_onPointerUp(t){this._activePointers.delete(t.pointerId),this._isSculpting&&t.pointerId===this._sculptPointerId&&this._finishSculptStroke(),this._activePointers.size===0&&(this.controls.enabled=!0)}_onPointerLeave(){this._isSculpting||this._hideBrushRings()}_finishSculptStroke(){const t=this._strokeModified;this._isSculpting=!1,this._sculptPointerId=null,this._grabData=null,this._strokeModified=!1,this.controls.enabled=!0,this.onStrokeEnd&&this.onStrokeEnd(t)}updateGeometry(){this.solver.computeNormals(),this.posAttr.needsUpdate=!0,this.normAttr.needsUpdate=!0}setShadingMode(t){if(!this.materials[t])return;this.shadingMode=t,this.mesh.material=this.materials[t];const e=t==="anatomy",n=t==="silhouette";this.geometry.setIndex(e?this.nonCorneaIndexAttr:this.fullIndexAttr),this.corneaMesh.visible=e,this.plinthGroup.visible=!n,this.wireMat.color.setHex(t==="clay"||e?1708558:t==="chalk"?2500138:1184792),this.wireMat.opacity=n?0:t==="chalk"||e?.2:.26,this.wireLines.visible=this.showWireframe&&!n}setWireframe(t){this.showWireframe=!!t,this.wireLines.visible=this.showWireframe&&this.shadingMode!=="silhouette"}frameCamera(t=this.currentFrame,e=this.currentAngle,n=!1){this.currentFrame=t,this.currentAngle=e;const s=this.solver.computeMetrics(),r=Math.max(.75,s.heightM||1.71),a=s.headCenterY||r*.91,c={front:0,threeQuarter:.58,side:Math.PI*.5,back:Math.PI}[e]??0;let l,h,u;if(t==="head")l=new H(0,a,.05),h=.78,u=.02;else if(t==="torso")l=new H(0,r*.67,.02),h=1.65,u=.05;else if(t==="hand"){const p=this.solver.jointMap.left_hand*3,m=this.solver.jBind[p]||.55,_=this.solver.jBind[p+1]||1,g=this.solver.jBind[p+2]||.03;l=new H(m*1.08,_-.04,g+.02),h=.65,u=.14}else{const m=(this.camera.aspect||1)<1.25?r*2.75:r*2.35;l=new H(0,r*.5,.02),h=Math.max(3.1,m),u=.05}const d=new H(l.x+Math.sin(c)*h,l.y+u*h,l.z+Math.cos(c)*h);if(n){this._camAnim=null,this.camera.position.copy(d),this.controls.target.copy(l),this.controls.update();return}this._camAnim={startTime:performance.now(),duration:340,fromPos:this.camera.position.clone(),toPos:d,fromTarget:this.controls.target.clone(),toTarget:l}}resize(){const t=this.canvas.parentElement;if(!t)return;const e=Math.max(1,t.clientWidth),n=Math.max(1,t.clientHeight);this.camera.aspect=e/n,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,n,!1)}_animate(t){if(this._running){if(this._rafId=requestAnimationFrame(this._animate),this._frameCallback&&this._frameCallback((t||performance.now())*.001),this._camAnim){const e=Math.min(1,(performance.now()-this._camAnim.startTime)/this._camAnim.duration),n=1-Math.pow(1-e,3);this.camera.position.lerpVectors(this._camAnim.fromPos,this._camAnim.toPos,n),this.controls.target.lerpVectors(this._camAnim.fromTarget,this._camAnim.toTarget,n),e>=1&&(this._camAnim=null)}this.controls.update(),this.renderer.render(this.scene,this.camera)}}dispose(){this._running=!1,this._rafId&&cancelAnimationFrame(this._rafId),this._ro.disconnect(),this.canvas.removeEventListener("pointerdown",this._onPointerDown,{capture:!0}),window.removeEventListener("pointermove",this._onPointerMove),window.removeEventListener("pointerup",this._onPointerUp),window.removeEventListener("pointercancel",this._onPointerUp),this.canvas.removeEventListener("pointerleave",this._onPointerLeave),this.geometry.dispose(),this.corneaGeo.dispose(),this.corneaMat.dispose(),this.wireGeo.dispose(),this.wireMat.dispose();for(const t of Object.values(this.materials))t.dispose();for(const t of Object.values(this.matcaps))t.dispose();this.controls.dispose(),this.renderer.dispose()}}const i0=1162694215;async function s0(i){const t=new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip"));return new Response(t).arrayBuffer()}async function r0(i="./assets/gnm_openxr_expr.bin.gz"){const t=await fetch(i);if(!t.ok)throw new Error(`Failed to fetch OpenXR expressions (${t.status})`);let e=await t.arrayBuffer();const n=new Uint8Array(e,0,4);return n[0]===31&&n[1]===139&&(e=await s0(e)),new a0(e)}class a0{constructor(t){const e=new DataView(t);if(e.getUint32(0,!0)!==i0)throw new Error("Invalid OpenXR expression binary magic header");const n=e.getUint32(4,!0),s=new Uint8Array(t,8,n),r=JSON.parse(new TextDecoder("utf-8").decode(s)),a=8+n;this.numVertices=r.numVertices,this.numExpressions=r.numExpressions,this.pcaDim=r.pcaDim,this.expressionNames=r.expressionNames,this.nameToIndex=Object.create(null);for(let o=0;o<this.expressionNames.length;o++)this.nameToIndex[this.expressionNames[o]]=o;this.openxr2pca=new Float32Array(t,a+r.openxr2pcaOffset,this.numExpressions*this.pcaDim),this.shapes=r.shapes.map(o=>({name:o.name,count:o.count,scale:o.scale,indices:new Uint16Array(t,a+o.idxOffset,o.count),deltas:new Int16Array(t,a+o.delOffset,o.count*3)})),this.pupilShape=r.pupilShape?{name:r.pupilShape.name,count:r.pupilShape.count,scale:r.pupilShape.scale,indices:new Uint16Array(t,a+r.pupilShape.idxOffset,r.pupilShape.count),deltas:new Int16Array(t,a+r.pupilShape.delOffset,r.pupilShape.count*3)}:null}applyToVertices(t,e){if(!t)return;const n=Math.min(this.numExpressions,t.length);for(let s=0;s<n;s++){const r=t[s];if(r<1e-4&&r>-1e-4)continue;const a=this.shapes[s],o=r*a.scale,c=a.indices,l=a.deltas,h=a.count;for(let u=0;u<h;u++){const d=c[u]*3,p=u*3;e[d]+=o*l[p],e[d+1]+=o*l[p+1],e[d+2]+=o*l[p+2]}}}applyPupilDilation(t,e){if(!this.pupilShape||!t)return;const n=Math.max(-1.5,Math.min(2.5,t));if(n<1e-4&&n>-1e-4)return;const s=this.pupilShape,r=n*s.scale,a=s.indices,o=s.deltas,c=s.count;for(let l=0;l<c;l++){const h=a[l]*3,u=l*3;e[h]+=r*o[u],e[h+1]+=r*o[u+1],e[h+2]+=r*o[u+2]}}toGnmPca383(t){const e=new Float32Array(this.pcaDim),n=this.openxr2pca,s=this.pcaDim;for(let r=0;r<this.numExpressions;r++){const a=t[r];if(a===0)continue;const o=r*s;for(let c=0;c<s;c++)e[c]+=a*n[o+c]}return e}mapArkitToOpenXR(t,e=new Float32Array(this.numExpressions),n=!1,s=3){e.fill(0);const r=d=>n?d.endsWith("Left")?d.slice(0,-4)+"Right":d.endsWith("Right")?d.slice(0,-5)+"Left":d:d,a=d=>t[r(d)]||0,o=(d,p)=>{const m=this.nameToIndex[d];m!==void 0&&(e[m]=Math.max(0,Math.min(s,p)))};o("brow_lowerer_l",a("browDownLeft")),o("brow_lowerer_r",a("browDownRight")),o("inner_brow_raiser_l",a("browInnerUp")),o("inner_brow_raiser_r",a("browInnerUp")),o("outer_brow_raiser_l",a("browOuterUpLeft")),o("outer_brow_raiser_r",a("browOuterUpRight")),o("cheek_puff_l",a("cheekPuff")),o("cheek_puff_r",a("cheekPuff")),o("cheek_raiser_l",a("cheekSquintLeft")),o("cheek_raiser_r",a("cheekSquintRight")),o("nose_wrinkler_l",a("noseSneerLeft")),o("nose_wrinkler_r",a("noseSneerRight")),o("eyes_closed_l",a("eyeBlinkLeft")),o("eyes_closed_r",a("eyeBlinkRight")),o("lid_tightener_l",a("eyeSquintLeft")),o("lid_tightener_r",a("eyeSquintRight")),o("upper_lid_raiser_l",a("eyeWideLeft")),o("upper_lid_raiser_r",a("eyeWideRight")),o("eyes_look_down_l",a("eyeLookDownLeft")),o("eyes_look_down_r",a("eyeLookDownRight")),o("eyes_look_up_l",a("eyeLookUpLeft")),o("eyes_look_up_r",a("eyeLookUpRight")),o("eyes_look_left_l",a("eyeLookOutLeft")),o("eyes_look_left_r",a("eyeLookInRight")),o("eyes_look_right_l",a("eyeLookInLeft")),o("eyes_look_right_r",a("eyeLookOutRight")),o("jaw_drop",a("jawOpen")),o("jaw_sideways_left",a("jawLeft")),o("jaw_sideways_right",a("jawRight")),o("jaw_thrust",a("jawForward")),o("lips_toward",a("mouthClose")),o("dimpler_l",a("mouthDimpleLeft")),o("dimpler_r",a("mouthDimpleRight")),o("lip_corner_depressor_l",a("mouthFrownLeft")),o("lip_corner_depressor_r",a("mouthFrownRight")),o("lip_corner_puller_l",a("mouthSmileLeft")),o("lip_corner_puller_r",a("mouthSmileRight")),o("lip_stretcher_l",a("mouthStretchLeft")),o("lip_stretcher_r",a("mouthStretchRight")),o("lip_pressor_l",a("mouthPressLeft")),o("lip_pressor_r",a("mouthPressRight")),o("mouth_left",a("mouthLeft")),o("mouth_right",a("mouthRight")),o("lower_lip_depressor_l",a("mouthLowerDownLeft")),o("lower_lip_depressor_r",a("mouthLowerDownRight")),o("upper_lip_raiser_l",a("mouthUpperUpLeft")),o("upper_lip_raiser_r",a("mouthUpperUpRight"));const c=a("mouthFunnel");o("lip_funneler_lb",c),o("lip_funneler_lt",c),o("lip_funneler_rb",c),o("lip_funneler_rt",c);const l=a("mouthPucker");o("lip_pucker_l",l),o("lip_pucker_r",l);const h=a("mouthRollLower"),u=a("mouthRollUpper");return o("lip_suck_lb",h),o("lip_suck_rb",h),o("lip_suck_lt",u),o("lip_suck_rt",u),o("chin_raiser_b",a("mouthShrugLower")),o("chin_raiser_t",a("mouthShrugUpper")),o("tongue_out",a("tongueOut")),e}}const o0="modulepreload",l0=function(i,t){return new URL(i,t).href},Dc={},c0=function(t,e,n){let s=Promise.resolve();if(e&&e.length>0){let a=function(h){return Promise.all(h.map(u=>Promise.resolve(u).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const o=document.getElementsByTagName("link"),c=document.querySelector("meta[property=csp-nonce]"),l=c?.nonce||c?.getAttribute("nonce");s=a(e.map(h=>{if(h=l0(h,n),h in Dc)return;Dc[h]=!0;const u=h.endsWith(".css"),d=u?'[rel="stylesheet"]':"";if(!!n)for(let _=o.length-1;_>=0;_--){const g=o[_];if(g.href===h&&(!u||g.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${d}`))return;const m=document.createElement("link");if(m.rel=u?"stylesheet":o0,u||(m.as="script"),m.crossOrigin="",m.href=h,l&&m.setAttribute("nonce",l),document.head.appendChild(m),u)return new Promise((_,g)=>{m.addEventListener("load",_),m.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${h}`)))})}))}function r(a){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=a,window.dispatchEvent(o),!o.defaultPrevented)throw a}return s.then(a=>{for(const o of a||[])o.status==="rejected"&&r(o.reason);return t().catch(r)})},h0="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm",u0="https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",d0="https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",f0="https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",Rr=24,Pr=16;function p0(i,t,e,n=!0){let s=0,r=0,a=0,o=0;for(let m=0;m<e;m++){const _=(m+.5)/e*2-1;for(let g=0;g<t;g++){const f=(g+.5)/t*2-1;if(f*f+_*_>.68)continue;o++;const M=(m*t+g)*4,b=i[M],w=i[M+1],v=i[M+2],T=w>v?w:v;if(b>110&&b>w*1.24&&b>v*1.18&&b-T>26){const A=Math.min(1,(b-T)/65*(b/150));s+=A,r+=f*A,a+=_*A}}}const c=o>0?s/o:0,l=Math.max(0,Math.min(1.2,(c-.15)*3.1));if(l<.02||s<1e-4)return{out:0,left:0,right:0,up:0,down:0,coverage:c};const h=r/s,u=a/s,d=n?-h:h,p=Math.min(1,l*1.5);return{out:l,left:Math.max(0,Math.min(1.2,d*1.65))*p,right:Math.max(0,Math.min(1.2,-d*1.65))*p,up:Math.max(0,Math.min(1.2,-u*1.65))*p,down:Math.max(0,Math.min(1.2,u*1.65))*p,coverage:c}}class m0{constructor(){this.vision=null,this.fileset=null,this.poseLandmarker=null,this.faceLandmarker=null,this.handLandmarker=null,this.videoEl=null,this.stream=null,this.facingMode="user",this.lastVideoTime=-1,this.lastTimestampMs=0,this._mouthCanvas=null,this._mouthCtx=null}async _ensureFileset(t){this.vision||(t&&t("Loading MediaPipe Vision runtime..."),this.vision=await c0(()=>import("./vision_bundle-BcZRvllZ.js"),[],import.meta.url)),this.fileset||(this.fileset=await this.vision.FilesetResolver.forVisionTasks(h0))}async ensureModels(t="upper",e=!1,n=null){await this._ensureFileset(n);const{PoseLandmarker:s,FaceLandmarker:r,HandLandmarker:a}=this.vision,o=async(c,l,h)=>{try{return await c.createFromOptions(this.fileset,{baseOptions:{...l,delegate:"GPU"},runningMode:"VIDEO",...h})}catch{return await c.createFromOptions(this.fileset,{baseOptions:{...l,delegate:"CPU"},runningMode:"VIDEO",...h})}};(t==="full"||t==="upper")&&!this.poseLandmarker&&(n&&n("Loading Pose tracker..."),this.poseLandmarker=await o(s,{modelAssetPath:u0},{numPoses:1,minPoseDetectionConfidence:.45,minTrackingConfidence:.45})),this.faceLandmarker||(n&&n("Loading Face & ARKit blendshape tracker..."),this.faceLandmarker=await o(r,{modelAssetPath:d0},{numFaces:1,outputFaceBlendshapes:!0,outputFacialTransformationMatrixes:!0,minFaceDetectionConfidence:.45,minTrackingConfidence:.45})),e&&!this.handLandmarker&&(n&&n("Loading Hand finger tracker..."),this.handLandmarker=await o(a,{modelAssetPath:f0},{numHands:2,minHandDetectionConfidence:.45,minTrackingConfidence:.45}))}async startCamera(t,{facingMode:e="user",withAudio:n=!0}={}){if(this.stopCamera(),this.videoEl=t,this.facingMode=e,this.lastVideoTime=-1,!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error("Camera access requires HTTPS or localhost");const s={video:{facingMode:{ideal:e},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:n?{echoCancellation:!1,noiseSuppression:!0,autoGainControl:!0}:!1};try{this.stream=await navigator.mediaDevices.getUserMedia(s)}catch(r){if(n)this.stream=await navigator.mediaDevices.getUserMedia({video:s.video,audio:!1});else throw r}return t.srcObject=this.stream,t.playsInline=!0,t.muted=!0,await t.play(),this.stream}stopCamera(){if(this.stream){for(const t of this.stream.getTracks())t.stop();this.stream=null}this.videoEl&&(this.videoEl.srcObject=null),this.lastVideoTime=-1}_detectCameraTongue(t,e,n,s){if(!e||e.length<309||n<.2)return null;const r=e[13],a=e[14],o=e[78],c=e[308];if(!r||!a||!o||!c)return null;const l=t.videoWidth,h=t.videoHeight,u=Math.max(0,Math.floor(Math.min(o.x,c.x)*l)),d=Math.min(l,Math.ceil(Math.max(o.x,c.x)*l)),p=Math.max(0,Math.floor(Math.min(r.y,a.y)*h)),m=Math.min(h,Math.ceil(Math.max(r.y,a.y)*h)),_=d-u,g=m-p;if(_<8||g<5||(this._mouthCanvas||(this._mouthCanvas=document.createElement("canvas"),this._mouthCanvas.width=Rr,this._mouthCanvas.height=Pr,this._mouthCtx=this._mouthCanvas.getContext("2d",{willReadFrequently:!0})),!this._mouthCtx))return null;try{this._mouthCtx.drawImage(t,u,p,_,g,0,0,Rr,Pr);const f=this._mouthCtx.getImageData(0,0,Rr,Pr);return p0(f.data,Rr,Pr,s)}catch{return null}}detectFrame(t="upper",e=!1,n={}){const{detectCameraTongue:s=!0,mirrorCamera:r=!0}=n,a=this.videoEl;if(!a||a.readyState<2||a.videoWidth===0||a.currentTime===this.lastVideoTime)return null;this.lastVideoTime=a.currentTime;let o=Math.round(performance.now());o<=this.lastTimestampMs&&(o=this.lastTimestampMs+1),this.lastTimestampMs=o;let c=null,l=null,h=null,u=null,d=null,p=null;if((t==="full"||t==="upper")&&this.poseLandmarker){const m=this.poseLandmarker.detectForVideo(a,o);m.worldLandmarks&&m.worldLandmarks.length>0&&(c=m.worldLandmarks[0]),m.landmarks&&m.landmarks.length>0&&(l=m.landmarks[0])}if(this.faceLandmarker){const m=this.faceLandmarker.detectForVideo(a,o);if(m.facialTransformationMatrixes&&m.facialTransformationMatrixes.length>0&&(h=m.facialTransformationMatrixes[0].data),m.faceBlendshapes&&m.faceBlendshapes.length>0){const _=m.faceBlendshapes[0].categories;u=Object.create(null);for(let g=0;g<_.length;g++)u[_[g].categoryName]=_[g].score}s&&m.faceLandmarks&&m.faceLandmarks.length>0&&u&&(p=this._detectCameraTongue(a,m.faceLandmarks[0],u.jawOpen||0,r))}if(e&&this.handLandmarker){const m=this.handLandmarker.detectForVideo(a,o);m.landmarks&&m.landmarks.length>0&&(d=m.landmarks.map((_,g)=>({landmarks:_,handedness:m.handednesses?.[g]?.[0]?.categoryName||"Right"})))}return{poseWorldLandmarks:c,poseImageLandmarks:l,faceMatrix4:h,arkitScores:u,handLandmarks:d,cameraTongue:p}}}function Fe(i,t,e){const n=Math.hypot(i,t,e);return n>1e-8?[i/n,t/n,e/n]:[0,1,0]}function Ei(i,t){return[i[1]*t[2]-i[2]*t[1],i[2]*t[0]-i[0]*t[2],i[0]*t[1]-i[1]*t[0]]}function Xr(i,t){return i[0]*t[0]+i[1]*t[1]+i[2]*t[2]}function ts(i,t){return[i[0]*t[0]+i[1]*t[3]+i[2]*t[6],i[0]*t[1]+i[1]*t[4]+i[2]*t[7],i[0]*t[2]+i[1]*t[5]+i[2]*t[8],i[3]*t[0]+i[4]*t[3]+i[5]*t[6],i[3]*t[1]+i[4]*t[4]+i[5]*t[7],i[3]*t[2]+i[4]*t[5]+i[5]*t[8],i[6]*t[0]+i[7]*t[3]+i[8]*t[6],i[6]*t[1]+i[7]*t[4]+i[8]*t[7],i[6]*t[2]+i[7]*t[5]+i[8]*t[8]]}function Lr(i){return[i[0],i[3],i[6],i[1],i[4],i[7],i[2],i[5],i[8]]}function Ic(i,t){return[i[0]*t[0]+i[1]*t[1]+i[2]*t[2],i[3]*t[0]+i[4]*t[1]+i[5]*t[2],i[6]*t[0]+i[7]*t[1]+i[8]*t[2]]}function ns(i,t,e,n){if(Math.abs(n)<1e-8)return[1,0,0,0,1,0,0,0,1];const s=Math.sin(n),r=1-Math.cos(n);return[1+r*(i*i-1),-s*e+r*i*t,s*t+r*i*e,s*e+r*t*i,1+r*(t*t-1),-s*i+r*t*e,-s*t+r*e*i,s*i+r*e*t,1+r*(e*e-1)]}function Fc(i,t){const e=Math.max(-1,Math.min(1,Xr(i,t)));if(e>.99999)return[1,0,0,0,1,0,0,0,1];if(e<-.99999){const a=Math.abs(i[0])<.8?[1,0,0]:[0,1,0],o=Fe(...Ei(i,a));return ns(o[0],o[1],o[2],Math.PI)}const n=Ei(i,t),s=Math.hypot(n[0],n[1],n[2]),r=Math.atan2(s,e);return ns(n[0]/s,n[1]/s,n[2]/s,r)}function Dr(i){const t=i[0]+i[4]+i[8],e=Math.max(-1,Math.min(1,(t-1)*.5)),n=Math.acos(e);if(n<1e-6)return[.5*(i[7]-i[5]),.5*(i[2]-i[6]),.5*(i[3]-i[1])];const s=Math.sin(n);if(Math.abs(s)<1e-5){const a=Math.max(0,(i[0]+1)*.5),o=Math.max(0,(i[4]+1)*.5),c=Math.max(0,(i[8]+1)*.5);let l=Math.sqrt(a),h=Math.sqrt(o),u=Math.sqrt(c);i[7]-i[5]<0&&(l=-l),i[2]-i[6]<0&&(h=-h),i[3]-i[1]<0&&(u=-u);const d=Math.hypot(l,h,u)||1;return[l/d*n,h/d*n,u/d*n]}const r=n/(2*s);return[(i[7]-i[5])*r,(i[2]-i[6])*r,(i[3]-i[1])*r]}function Ir(i,t){const e=Math.hypot(i[0],i[1],i[2]);if(e<=t||e<1e-8)return i;const n=t/e;return[i[0]*n,i[1]*n,i[2]*n]}class Ps{constructor(t,e=1.6,n=.08,s=1){this.size=t,this.minCutoff=e,this.beta=n,this.dCutoff=s,this.xPrev=new Float32Array(t),this.dxPrev=new Float32Array(t),this.initialized=!1,this.lastT=0}reset(){this.initialized=!1,this.xPrev.fill(0),this.dxPrev.fill(0)}_alpha(t,e){return 1/(1+1/(2*Math.PI*e)/Math.max(t,1e-4))}filter(t,e,n=new Float32Array(this.size)){if(!this.initialized)return this.xPrev.set(t),this.dxPrev.fill(0),this.lastT=e,this.initialized=!0,n.set(t),n;const s=Math.max(1/120,Math.min(.2,e-this.lastT));this.lastT=e;const r=this._alpha(s,this.dCutoff);for(let a=0;a<this.size;a++){const o=t[a],c=(o-this.xPrev[a])/s,l=r*c+(1-r)*this.dxPrev[a],h=this.minCutoff+this.beta*Math.abs(l),u=this._alpha(s,h),d=u*o+(1-u)*this.xPrev[a];this.xPrev[a]=d,this.dxPrev[a]=l,n[a]=d}return n}}class g0{constructor(t){this.solver=t,this.jm=t.jointMap,this.restDirs=Object.create(null);const e=[["hips","spine_1"],["spine_1","spine_2"],["spine_2","spine_3"],["spine_3","neck"],["neck","head"],["left_arm","left_elbow"],["left_elbow","left_hand"],["right_arm","right_elbow"],["right_elbow","right_hand"],["left_leg","left_knee"],["left_knee","left_foot"],["right_leg","right_knee"],["right_knee","right_foot"]],n=t.templateJoints;for(const[s,r]of e){const a=this.jm[s]*3,o=this.jm[r]*3;this.restDirs[s]=Fe(n[o]-n[a],n[o+1]-n[a+1],n[o+2]-n[a+2])}this.rotFilter=new Ps(t.numControlJoints*3,2.2,.12),this.transFilter=new Ps(3,1.8,.05),this.exprFilter=new Ps(68,3.2,.15),this.blinkFilter=new Ps(2,12,.35),this.pupilFilter=new Ps(1,3,.12),this.rawRot=new Float32Array(t.numControlJoints*3),this.rawTrans=new Float32Array(3),this.baseFaceExpr=new Float32Array(68),this.rawExpr=new Float32Array(68),this.rawBlink=new Float32Array(2),this.rawPupil=new Float32Array(1),this.outRot=new Float32Array(t.numControlJoints*3),this.outTrans=new Float32Array(3),this.outExpr=new Float32Array(68),this.outBlink=new Float32Array(2),this.outPupil=new Float32Array(1),this.baseHipCenter=null,this.faceConfig={gain:1.35,punchyCurve:!0,winkBoost:.7,browGain:1.45,eyeGain:1.25,mouthGain:1.35,jawGain:1.2,tongueGain:1.5,blinkSnap:!0,eyelidFollowGaze:!0,pupilDilation:!0,formantLipSync:!0},this.neutralBaseline=null,this._exprMetaPack=null,this._exprRegion=null,this._asymPairs=[],this._blinkIdxL=-1,this._blinkIdxR=-1}setFaceConfig(t){Object.assign(this.faceConfig,t)}calibrateNeutral(t){if(!t)return!1;const e=Object.create(null);for(const n of Object.keys(t)){const s=Math.max(0,t[n]||0),r=n==="eyeBlinkLeft"||n==="eyeBlinkRight"||n==="jawOpen"?.22:.35;e[n]=Math.min(r,s)}return this.neutralBaseline=e,!0}clearNeutralCalibration(){this.neutralBaseline=null}hasNeutralCalibration(){return this.neutralBaseline!==null}_ensureExprMetadata(t){if(!t||this._exprMetaPack===t)return;this._exprMetaPack=t;const e=t.expressionNames,n=new Uint8Array(e.length);for(let a=0;a<e.length;a++){const o=e[a];o.includes("brow")?n[a]=0:o.startsWith("eyes_")||o.includes("lid_")?n[a]=1:o.startsWith("jaw_")?n[a]=3:o.startsWith("tongue_")?n[a]=4:n[a]=2}this._exprRegion=n;const s=t.nameToIndex,r=[["eyes_closed_l","eyes_closed_r"],["outer_brow_raiser_l","outer_brow_raiser_r"],["brow_lowerer_l","brow_lowerer_r"],["lip_corner_puller_l","lip_corner_puller_r"],["lip_corner_depressor_l","lip_corner_depressor_r"],["cheek_raiser_l","cheek_raiser_r"],["nose_wrinkler_l","nose_wrinkler_r"],["upper_lip_raiser_l","upper_lip_raiser_r"]];this._asymPairs=[];for(const[a,o]of r){const c=s[a],l=s[o];c!==void 0&&l!==void 0&&this._asymPairs.push([c,l])}this._blinkIdxL=s.eyes_closed_l??-1,this._blinkIdxR=s.eyes_closed_r??-1}reset(){this.rotFilter.reset(),this.transFilter.reset(),this.exprFilter.reset(),this.blinkFilter.reset(),this.pupilFilter.reset(),this.rawRot.fill(0),this.rawTrans.fill(0),this.baseFaceExpr.fill(0),this.rawExpr.fill(0),this.rawBlink.fill(0),this.rawPupil.fill(0),this.outPupil.fill(0),this.baseHipCenter=null,this._lastPoseSec=-10,this._lastFaceSec=-10,this._lastHandSec=-10,this._lastMode=null}_orthonormalizeMat3(t){const e=Fe(t[0],t[3],t[6]),n=[t[1],t[4],t[7]],s=Xr(e,n),r=Fe(n[0]-s*e[0],n[1]-s*e[1],n[2]-s*e[2]),a=Fe(...Ei(e,r));return[e[0],r[0],a[0],e[1],r[1],a[1],e[2],r[2],a[2]]}_decayJoints(t,e){for(let n=0;n<t.length;n++){const s=this.jm[t[n]];if(s===void 0)continue;const r=s*3;this.rawRot[r]*=e,this.rawRot[r+1]*=e,this.rawRot[r+2]*=e}}setSmoothing(t){const e=4.5-t*3.4;this.rotFilter.minCutoff=e,this.transFilter.minCutoff=Math.max(.8,e*.8),this.exprFilter.minCutoff=e*1.4,this.blinkFilter.minCutoff=14-t*4.5}_writeBoneLocalFromWorld(t,e,n=2.6){const s=this.jm[t];if(s===void 0)return;const r=Ir(Dr(e),n),a=this.solver.boneOrientations,o=s*9,c=a[o]*r[0]+a[o+3]*r[1]+a[o+6]*r[2],l=a[o+1]*r[0]+a[o+4]*r[1]+a[o+7]*r[2],h=a[o+2]*r[0]+a[o+5]*r[1]+a[o+8]*r[2],u=s*3;this.rawRot[u]=c,this.rawRot[u+1]=l,this.rawRot[u+2]=h}_mpToGnm(t,e){return e?[t.x,-t.y,-t.z]:[-t.x,-t.y,-t.z]}processFrame({timeSec:t,mode:e="upper",mirrorCamera:n=!0,poseWorldLandmarks:s=null,poseImageLandmarks:r=null,faceMatrix4:a=null,arkitScores:o=null,handLandmarks:c=null,voiceLevel:l=0,voiceFormants:h=null,voiceLipSyncBoost:u=!1,cameraTongue:d=null,manualTongue:p=null}){this._lastMode!==e&&(e==="face"?(this._decayJoints(["hips","spine_1","spine_2","spine_3","left_arm","left_elbow","right_arm","right_elbow","left_leg","left_knee","right_leg","right_knee"],0),this.rawTrans.fill(0)):e==="upper"&&(this._decayJoints(["hips","left_leg","left_knee","right_leg","right_knee"],0),this.rawTrans.fill(0)),this._lastMode=e);let m=[1,0,0,0,1,0,0,0,1];if((e==="full"||e==="upper")&&s&&s.length>=29){this._lastPoseSec=t;const f=Ct=>this._mpToGnm(s[Ct],n),M=Ct=>s[Ct].visibility??1,b=n?12:11,w=n?11:12,v=n?14:13,T=n?13:14,A=n?16:15,C=n?15:16,x=n?24:23,S=n?23:24,L=n?26:25,F=n?25:26,N=n?28:27,O=n?27:28,U=f(b),D=f(w),R=f(x),B=f(S),W=[(R[0]+B[0])*.5,(R[1]+B[1])*.5,(R[2]+B[2])*.5],q=[(U[0]+D[0])*.5,(U[1]+D[1])*.5,(U[2]+D[2])*.5],K=Fe(R[0]-B[0],R[1]-B[1],R[2]-B[2]),st=Fe(q[0]-W[0],q[1]-W[1],q[2]-W[2]),dt=Fe(U[0]-D[0],U[1]-D[1],U[2]-D[2]),yt=Fe(...Ei(K,st)),Et=Fe(...Ei(st,yt)),Y=[Et[0],st[0],yt[0],Et[1],st[1],yt[1],Et[2],st[2],yt[2]],z=Fe(...Ei(dt,st)),nt=Fe(...Ei(st,z)),Mt=[nt[0],st[0],z[0],nt[1],st[1],z[1],nt[2],st[2],z[2]];let lt=[1,0,0,0,1,0,0,0,1];if(e==="full"){lt=Y,this._writeBoneLocalFromWorld("hips",lt,1.5);const Ct=ts(Lr(lt),Mt),mt=Ir(Dr(Ct),1),Ft=Math.hypot(...mt),Nt=Ft>1e-6?ns(mt[0]/Ft,mt[1]/Ft,mt[2]/Ft,Ft/3):[1,0,0,0,1,0,0,0,1];if(this._writeBoneLocalFromWorld("spine_1",Nt,.45),this._writeBoneLocalFromWorld("spine_2",Nt,.45),this._writeBoneLocalFromWorld("spine_3",Nt,.45),m=Mt,r&&r.length>=25){const _t=(r[23].x+r[24].x)*.5,kt=(r[23].y+r[24].y)*.5;this.baseHipCenter||(this.baseHipCenter=[_t,kt]);const I=n?-1:1;this.rawTrans[0]=Math.max(-.8,Math.min(.8,(_t-this.baseHipCenter[0])*1.4*I)),this.rawTrans[1]=Math.max(-.35,Math.min(.45,(this.baseHipCenter[1]-kt)*1.1))}}else{const Ct=Ir(Dr(Mt),.9),mt=Math.hypot(...Ct),Ft=mt>1e-6?ns(Ct[0]/mt,Ct[1]/mt,Ct[2]/mt,mt/3):[1,0,0,0,1,0,0,0,1];this._writeBoneLocalFromWorld("spine_1",Ft,.35),this._writeBoneLocalFromWorld("spine_2",Ft,.35),this._writeBoneLocalFromWorld("spine_3",Ft,.35),m=Mt}const At=(Ct,mt,Ft,Nt,_t,kt,I,xe)=>{if(I<.35)return;const Qt=Fe(_t[0]-Nt[0],_t[1]-Nt[1],_t[2]-Nt[2]),oe=Ic(Ft,this.restDirs[Ct]),Rt=Fc(oe,Qt),P=ts(Rt,Ft),y=ts(Lr(Ft),P);if(this._writeBoneLocalFromWorld(Ct,y,2.5),xe<.35)return;const G=Fe(kt[0]-_t[0],kt[1]-_t[1],kt[2]-_t[2]),Z=Ic(P,this.restDirs[mt]),it=Fc(Z,G),J=ts(it,P),Lt=ts(Lr(P),J);this._writeBoneLocalFromWorld(mt,Lt,2.5)};At("left_arm","left_elbow",m,U,f(v),f(A),M(v),M(A)),At("right_arm","right_elbow",m,D,f(T),f(C),M(T),M(C)),e==="full"&&(At("left_leg","left_knee",lt,R,f(L),f(N),M(L),M(N)),At("right_leg","right_knee",lt,B,f(F),f(O),M(F),M(O)))}else(e==="full"||e==="upper")&&t-this._lastPoseSec>.6&&(this._decayJoints(["hips","spine_1","spine_2","spine_3","left_arm","left_elbow","right_arm","right_elbow","left_leg","left_knee","right_leg","right_knee"],.92),this.rawTrans[0]*=.92,this.rawTrans[1]*=.92,this.rawTrans[2]*=.92);const _=this.faceConfig,g=this.solver.expressionPack;if(g&&this._ensureExprMetadata(g),a&&a.length===16){this._lastFaceSec=t;const f=a,M=n?-1:1,b=this._orthonormalizeMat3([f[0],f[4]*M,f[8]*M,f[1]*M,f[5],f[9],f[2]*M,f[6],f[10]]),w=ts(Lr(m),b),v=Ir(Dr(w),1.25),T=Math.hypot(...v);if(T>1e-6){const A=v[0]/T,C=v[1]/T,x=v[2]/T;this._writeBoneLocalFromWorld("neck",ns(A,C,x,T*.35),.55),this._writeBoneLocalFromWorld("head",ns(A,C,x,T*.65),.95)}else this._decayJoints(["neck","head"],.85)}else t-this._lastFaceSec>.5&&this._decayJoints(["neck","head","left_eye","right_eye"],.9);if(o&&g){this._lastFaceSec=t;let f=o;if(this.neutralBaseline){f=Object.create(null);for(const O of Object.keys(o)){const U=this.neutralBaseline[O]||0;f[O]=Math.max(0,(o[O]||0)-U*.85)}}if(g.mapArkitToOpenXR(f,this.baseFaceExpr,n,3),_.winkBoost>.01){const O=_.winkBoost;for(let U=0;U<this._asymPairs.length;U++){const[D,R]=this._asymPairs[U],B=this.baseFaceExpr[D],W=this.baseFaceExpr[R],q=Math.abs(B-W),K=D===this._blinkIdxL;if(q>(K?.12:.06)){const dt=q*O*.7,yt=q*O*(K?.72:.45);B>W?(this.baseFaceExpr[D]=B+dt,this.baseFaceExpr[R]=Math.max(0,W-yt)):(this.baseFaceExpr[R]=W+dt,this.baseFaceExpr[D]=Math.max(0,B-yt))}}}const M=g.nameToIndex;if(_.eyelidFollowGaze){const O=(W,q)=>{const K=M[W];K!==void 0&&q>0&&(this.baseFaceExpr[K]+=q)},U=this.baseFaceExpr[M.eyes_look_down_l]||0,D=this.baseFaceExpr[M.eyes_look_down_r]||0,R=this.baseFaceExpr[M.eyes_look_up_l]||0,B=this.baseFaceExpr[M.eyes_look_up_r]||0;O("eyes_closed_l",U*.28),O("eyes_closed_r",D*.28),O("upper_lid_raiser_l",R*.35),O("upper_lid_raiser_r",B*.35)}const b=[_.browGain,_.eyeGain,_.mouthGain,_.jawGain,_.tongueGain],w=this._exprRegion,v=_.gain,T=_.punchyCurve;for(let O=0;O<this.baseFaceExpr.length;O++){let U=this.baseFaceExpr[O];if(U<=1e-4)continue;T&&U<1&&(U=Math.pow(U,.78));const D=w?b[w[O]]:1,R=O===this._blinkIdxL||O===this._blinkIdxR?1.35:3;this.baseFaceExpr[O]=Math.min(R,U*D*v)}const A=O=>n?O.endsWith("Left")?f[O.slice(0,-4)+"Right"]||0:O.endsWith("Right")?f[O.slice(0,-5)+"Left"]||0:f[O]||0:f[O]||0,C=(A("eyeLookOutLeft")-A("eyeLookInLeft"))*.42,x=(A("eyeLookDownLeft")-A("eyeLookUpLeft"))*.34,S=(A("eyeLookInRight")-A("eyeLookOutRight"))*.42,L=(A("eyeLookDownRight")-A("eyeLookUpRight"))*.34,F=this.jm.left_eye*3,N=this.jm.right_eye*3;if(F>=0&&(this.rawRot[F+1]=x,this.rawRot[F+2]=C),N>=0&&(this.rawRot[N+1]=L,this.rawRot[N+2]=S),_.pupilDilation){const O=.5*(A("eyeWideLeft")+A("eyeWideRight")),U=.5*(A("eyeSquintLeft")+A("eyeSquintRight")),D=A("browInnerUp"),R=O*1.45+D*.75+l*.55-U*.45;this.rawPupil[0]=Math.max(-.8,Math.min(2,R*Math.min(1.5,v)))}else this.rawPupil[0]=0}else if(t-this._lastFaceSec>.5){for(let f=0;f<this.baseFaceExpr.length;f++)this.baseFaceExpr[f]*=.88;this.rawPupil[0]*=.88}if(this.rawExpr.set(this.baseFaceExpr),u&&g){const f=g.nameToIndex,M=(b,w)=>{const v=f[b];v!==void 0&&w>.01&&(this.rawExpr[v]=Math.min(3,Math.max(this.rawExpr[v],w)))};if(_.formantLipSync&&h){const b=(h.lowVowel||0)*_.jawGain,w=(h.midVowel||0)*_.mouthGain,v=(h.sibilant||0)*_.mouthGain;b>.03&&(M("jaw_drop",Math.min(1.4,b*.95)),M("lip_funneler_lt",b*.52),M("lip_funneler_lb",b*.52),M("lip_funneler_rt",b*.52),M("lip_funneler_rb",b*.52)),w>.03&&(M("lip_stretcher_l",w*.62),M("lip_stretcher_r",w*.62),M("lip_corner_puller_l",w*.34),M("lip_corner_puller_r",w*.34)),v>.03&&(M("upper_lip_raiser_l",v*.44),M("upper_lip_raiser_r",v*.44),M("lower_lip_depressor_l",v*.44),M("lower_lip_depressor_r",v*.44),M("tongue_up",v*.32))}else if(l>.04){const b=Math.min(1.15,(l-.04)*2.1*_.jawGain);M("jaw_drop",b)}}if(g&&(d||p)){const f=g.nameToIndex,M=_.tongueGain*Math.max(.75,_.gain*.75),b=(T,A)=>{const C=f[T];C!==void 0&&A>.005&&(this.rawExpr[C]=Math.min(3,Math.max(this.rawExpr[C],A*M)))};if(d&&d.out>.02&&(b("tongue_out",d.out),b("tongue_left",d.left),b("tongue_right",d.right),b("tongue_up",d.up),b("tongue_down",d.down)),p&&(p.out>.01||Math.abs(p.x)>.01||Math.abs(p.y)>.01)){const T=Math.max(0,p.out||0),A=p.x||0,C=p.y||0;b("tongue_out",T),A<0&&b("tongue_right",-A),A>0&&b("tongue_left",A),C<0&&b("tongue_up",-C),C>0&&b("tongue_down",C)}const w=f.tongue_out,v=f.jaw_drop;if(w!==void 0&&v!==void 0){const T=this.rawExpr[w];T>.2&&(this.rawExpr[v]=Math.max(this.rawExpr[v],Math.min(1.15,T*.45)))}}if(c&&c.length>0)this._lastHandSec=t,this._applyHandCurls(c,n);else if(t-this._lastHandSec>.4){const f=["index","middle","ring","pinky"];for(const M of["left","right"])for(const b of f)this._decayJoints([`${M}_hand_${b}_1`,`${M}_hand_${b}_2`,`${M}_hand_${b}_3`],.88)}return this.rotFilter.filter(this.rawRot,t,this.outRot),this.transFilter.filter(this.rawTrans,t,this.outTrans),this.exprFilter.filter(this.rawExpr,t,this.outExpr),this.pupilFilter.filter(this.rawPupil,t,this.outPupil),_.blinkSnap&&this._blinkIdxL>=0&&this._blinkIdxR>=0&&(this.rawBlink[0]=this.rawExpr[this._blinkIdxL],this.rawBlink[1]=this.rawExpr[this._blinkIdxR],this.blinkFilter.filter(this.rawBlink,t,this.outBlink),this.outExpr[this._blinkIdxL]=this.outBlink[0],this.outExpr[this._blinkIdxR]=this.outBlink[1]),{rotations:this.outRot,translation:this.outTrans,expressions:this.outExpr,pupilDilation:this.outPupil[0]}}_applyHandCurls(t,e){const n=[["index",5,6,8],["middle",9,10,12],["ring",13,14,16],["pinky",17,18,20]];for(const s of t){const r=s.landmarks;if(!r||r.length<21)continue;const o=(e?s.handedness==="Right":s.handedness==="Left")?"left":"right",c=r[0];for(const[l,h,u,d]of n){const p=Fe(r[u].x-r[h].x,r[u].y-r[h].y,r[u].z-r[h].z),m=Fe(r[d].x-r[u].x,r[d].y-r[u].y,r[d].z-r[u].z),_=Math.acos(Math.max(-1,Math.min(1,Xr(p,m)))),g=Fe(r[h].x-c.x,r[h].y-c.y,r[h].z-c.z),f=Math.acos(Math.max(-1,Math.min(1,Xr(g,p)))),M=this.jm[`${o}_hand_${l}_1`],b=this.jm[`${o}_hand_${l}_2`],w=this.jm[`${o}_hand_${l}_3`];M!==void 0&&(this.rawRot[M*3+1]=Math.min(1.4,f*.9)),b!==void 0&&(this.rawRot[b*3+1]=Math.min(1.6,_*.85)),w!==void 0&&(this.rawRot[w*3+1]=Math.min(1.3,_*.65))}}}}function Ih(i,t=48e3){const e=i?i.length:0,n=e*2,s=new ArrayBuffer(44+n),r=new DataView(s),a=(c,l)=>{for(let h=0;h<l.length;h++)r.setUint8(c+h,l.charCodeAt(h))};a(0,"RIFF"),r.setUint32(4,36+n,!0),a(8,"WAVE"),a(12,"fmt "),r.setUint32(16,16,!0),r.setUint16(20,1,!0),r.setUint16(22,1,!0),r.setUint32(24,t,!0),r.setUint32(28,t*2,!0),r.setUint16(32,2,!0),r.setUint16(34,16,!0),a(36,"data"),r.setUint32(40,n,!0);let o=44;for(let c=0;c<e;c++){const l=Math.max(-1,Math.min(1,i[c]));r.setInt16(o,l<0?l*32768:l*32767,!0),o+=2}return s}function _0(i,t,e){if(!i||i.byteLength<=44)return null;const n=new DataView(i),s=n.getUint32(24,!0)||48e3,r=n.getUint32(40,!0),a=Math.min(Math.floor((i.byteLength-44)/2),Math.floor(r/2)),o=Math.max(0,Math.min(a,Math.floor(t*s))),l=Math.max(o,Math.min(a,Math.ceil(e*s)))-o,h=new ArrayBuffer(44+l*2),u=new DataView(h);return new Uint8Array(h,0,44).set(new Uint8Array(i,0,44)),u.setUint32(4,36+l*2,!0),u.setUint32(40,l*2,!0),new Uint8Array(h,44).set(new Uint8Array(i,44+o*2,l*2)),h}class x0{constructor(){this.ctx=null,this.stream=null,this.source=null,this.analyser=null,this.fftBins=null,this.processor=null,this.muteGain=null,this.recording=!1,this.hasMic=!1,this.chunks=[],this.totalSamples=0,this.sampleRate=48e3,this.level=0,this._formants={level:0,lowVowel:0,midVowel:0,sibilant:0}}unlock(){try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;(!this.ctx||this.ctx.state==="closed")&&(this.ctx=new t),this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}catch{}}async attachStream(t){this._disconnectNodes(),this.hasMic=!1;const e=t.getAudioTracks();if(!e||e.length===0)return!1;const n=window.AudioContext||window.webkitAudioContext;return(!this.ctx||this.ctx.state==="closed")&&(this.ctx=new n),this.ctx.state==="suspended"&&await this.ctx.resume().catch(()=>{}),this.sampleRate=this.ctx.sampleRate||48e3,this.stream=t,this.source=this.ctx.createMediaStreamSource(t),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=512,this.analyser.minDecibels=-75,this.analyser.maxDecibels=-18,this.analyser.smoothingTimeConstant=.5,this.fftBins=new Uint8Array(this.analyser.frequencyBinCount),this.source.connect(this.analyser),this._lastFormantMs=performance.now(),this.processor=this.ctx.createScriptProcessor(2048,1,1),this.muteGain=this.ctx.createGain(),this.muteGain.gain.value=0,this.processor.onaudioprocess=s=>{const r=s.inputBuffer.getChannelData(0);let a=0;for(let c=0;c<r.length;c++)a+=r[c]*r[c];const o=Math.sqrt(a/r.length);if(this.level=this.level*.65+Math.min(1,o*3.8)*.35,this.recording){const c=new Float32Array(r.length);c.set(r),this.chunks.push(c),this.totalSamples+=c.length}},this.source.connect(this.processor),this.processor.connect(this.muteGain),this.muteGain.connect(this.ctx.destination),this.hasMic=!0,!0}getSpeechFormants(){const t=performance.now(),e=Math.max(.004,Math.min(.1,(t-(this._lastFormantMs||t))*.001));this._lastFormantMs=t;const n=1-Math.exp(-e*18);if(!this.hasMic||!this.analyser||!this.fftBins)return this._formants.level=this.level,this._formants.lowVowel*=1-n,this._formants.midVowel*=1-n,this._formants.sibilant*=1-n,this._formants;const s=Math.max(0,Math.min(1,(this.level-.05)/.1));let r=0,a=0,o=0;if(s>.005){this.analyser.getByteFrequencyData(this.fftBins);const c=(this.sampleRate||48e3)/(this.analyser.fftSize||512),l=this.fftBins,h=l.length-1,u=(d,p,m,_)=>{const g=Math.max(1,Math.floor(d/c)),f=Math.min(h,Math.ceil(p/c));if(f<g)return 0;let M=0;for(let w=g;w<=f;w++)M+=l[w];const b=M/((f-g+1)*255);return Math.max(0,Math.min(1,(b-m)/_))*s};r=u(200,750,.22,.55),a=u(900,2400,.18,.5),o=u(3e3,7500,.14,.46)}return this._formants.level=this.level,this._formants.lowVowel+=(r-this._formants.lowVowel)*n,this._formants.midVowel+=(a-this._formants.midVowel)*n,this._formants.sibilant+=(o-this._formants.sibilant)*n,this._formants}startRecording(){this.chunks=[],this.totalSamples=0,this.recording=!0,this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}stopRecording(){if(this.recording=!1,this.totalSamples===0)return null;const t=new Float32Array(this.totalSamples);let e=0;for(const n of this.chunks)t.set(n,e),e+=n.length;return this.chunks=[],this.totalSamples=0,{wavBuffer:Ih(t,this.sampleRate),sampleRate:this.sampleRate,durationSec:t.length/this.sampleRate}}_disconnectNodes(){try{this.analyser&&this.analyser.disconnect(),this.processor&&this.processor.disconnect(),this.source&&this.source.disconnect(),this.muteGain&&this.muteGain.disconnect()}catch{}this.analyser=null,this.fftBins=null,this.processor=null,this.source=null,this.muteGain=null}detach(){this.recording=!1,this.hasMic=!1,this.level=0,this._disconnectNodes();try{this.ctx&&this.ctx.state!=="closed"&&this.ctx.close()}catch{}this.ctx=null,this.stream=null}}class v0{constructor(){this.ctx=null,this.buffer=null,this.source=null,this.playing=!1,this.startCtxTime=0,this.startOffsetSec=0}unlock(){try{const t=window.AudioContext||window.webkitAudioContext;if(!t)return;(!this.ctx||this.ctx.state==="closed")&&(this.ctx=new t),this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}catch{}}async loadWavBuffer(t){if(this.stop(),this.buffer=null,!t||t.byteLength<=44)return!1;const e=window.AudioContext||window.webkitAudioContext;(!this.ctx||this.ctx.state==="closed")&&(this.ctx=new e);const n=t.slice(0);return this.buffer=await this.ctx.decodeAudioData(n),!0}async play(t=0,e=void 0){if(!this.buffer||!this.ctx)return!1;this.stop();const n=Math.max(0,Math.min(this.buffer.duration-.01,t));this.startOffsetSec=n,this.ctx.state==="suspended"&&await this.ctx.resume();const s=this.ctx.createBufferSource();return s.buffer=this.buffer,s.connect(this.ctx.destination),this.source=s,this.startCtxTime=this.ctx.currentTime,this.playing=!0,s.onended=()=>{this.source===s&&(this.playing=!1,this.source=null)},e!==void 0&&e>0?s.start(0,n,e):s.start(0,n),!0}stop(){if(this.source){try{this.source.stop(),this.source.disconnect()}catch{}this.source=null}this.playing=!1}getCurrentTime(){return!this.playing||!this.ctx?this.startOffsetSec:this.startOffsetSec+(this.ctx.currentTime-this.startCtxTime)}}const M0="diva_gnm_takes_db",y0=1,wn="takes";class S0{constructor(t=64,e=68){this.numJoints=t,this.numExpr=e,this.recording=!1,this.startMs=0,this.timestamps=[],this.rotFrames=[],this.transFrames=[],this.exprFrames=[],this.pupilFrames=[]}start(){this.recording=!0,this.startMs=performance.now(),this.timestamps=[],this.rotFrames=[],this.transFrames=[],this.exprFrames=[],this.pupilFrames=[]}pushFrame(t,e,n,s=0,r=performance.now()){if(!this.recording)return;const a=Math.max(0,(r-this.startMs)*.001);this.timestamps.push(a),this.rotFrames.push(new Float32Array(t)),this.transFrames.push(new Float32Array(e)),this.exprFrames.push(new Float32Array(n)),this.pupilFrames.push(Number(s)||0)}getElapsedSec(){return this.recording?Math.max(0,(performance.now()-this.startMs)*.001):0}stop(t={},e=null){this.recording=!1;const n=this.timestamps.length,s=this.numJoints*3,r=this.numExpr,a=new Float32Array(n),o=new Float32Array(n*s),c=new Float32Array(n*3),l=new Float32Array(n*r),h=new Float32Array(n);for(let _=0;_<n;_++)a[_]=this.timestamps[_],o.set(this.rotFrames[_],_*s),c.set(this.transFrames[_],_*3),l.set(this.exprFrames[_],_*r),h[_]=this.pupilFrames[_]||0;const u=n>0?a[n-1]:0,d=e?e.durationSec:0,p=Math.max(u,d,.05),m=n>1&&u>.05?Math.round((n-1)/u):30;return this.timestamps=[],this.rotFrames=[],this.transFrames=[],this.exprFrames=[],this.pupilFrames=[],{id:`take_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,slate:t.slate||"Scene 01",takeNumber:t.takeNumber||1,name:t.name||`${t.slate||"Scene 01"} — Take ${String(t.takeNumber||1).padStart(2,"0")}`,createdAt:new Date().toISOString(),mode:t.mode||"upper",favorite:!1,tags:Array.isArray(t.tags)?t.tags:[],notes:t.notes||"",fps:m,durationSec:p,trimInSec:0,trimOutSec:p,frameCount:n,numJoints:this.numJoints,numExpr:r,timestamps:a,rotations:o,translations:c,expressions:l,pupils:h,hasAudio:!!(e&&e.wavBuffer),audioSampleRate:e?e.sampleRate:0,audioWav:e?e.wavBuffer:null}}}function Fh(i,t,e,n,s){const r=i.frameCount;if(r===0)return e.fill(0),n.fill(0),s.fill(0),0;const a=i.timestamps,o=(i.numJoints||64)*3,c=i.numExpr||68,l=i.pupils;if(r===1||t<=a[0])return e.set(i.rotations.subarray(0,o)),n.set(i.translations.subarray(0,3)),s.set(i.expressions.subarray(0,c)),l&&l[0]||0;if(t>=a[r-1]){const v=r-1;return e.set(i.rotations.subarray(v*o,(v+1)*o)),n.set(i.translations.subarray(v*3,(v+1)*3)),s.set(i.expressions.subarray(v*c,(v+1)*c)),l&&l[v]||0}let h=0,u=r-1;for(;h+1<u;){const v=h+u>>1;a[v]<=t?h=v:u=v}const d=a[u]-a[h],p=d>1e-6?(t-a[h])/d:0,m=1-p,_=h*o,g=u*o;for(let v=0;v<o;v++)e[v]=i.rotations[_+v]*m+i.rotations[g+v]*p;const f=h*3,M=u*3;for(let v=0;v<3;v++)n[v]=i.translations[f+v]*m+i.translations[M+v]*p;const b=h*c,w=u*c;for(let v=0;v<c;v++)s[v]=i.expressions[b+v]*m+i.expressions[w+v]*p;return l?(l[h]||0)*m+(l[u]||0)*p:0}function tr(i){const t=Math.max(0,i.trimInSec||0),e=Math.max(t+.05,Math.min(i.durationSec,i.trimOutSec??i.durationSec)),n=e-t,s=(i.numJoints||64)*3,r=i.numExpr||68,a=Math.max(24,Math.min(60,i.fps||30)),o=Math.max(2,Math.round(n*a)+1),c=new Float32Array(o),l=new Float32Array(o*s),h=new Float32Array(o*3),u=new Float32Array(o*r),d=new Float32Array(o),p=new Float32Array(s),m=new Float32Array(3),_=new Float32Array(r);for(let f=0;f<o;f++){const M=Math.min(n,f/a);c[f]=M,d[f]=Fh(i,t+M,p,m,_),l.set(p,f*s),h.set(m,f*3),u.set(_,f*r)}const g=i.hasAudio&&i.audioWav?_0(i.audioWav,t,e):null;return{...i,fps:a,durationSec:n,trimInSec:0,trimOutSec:n,frameCount:o,timestamps:c,rotations:l,translations:h,expressions:u,pupils:d,hasAudio:!!g,audioWav:g}}function b0(i,t,e=1){const r=Math.round(120)+1,a=i.numControlJoints,o=a*3,c=68,l=new Float32Array(r),h=new Float32Array(r*o),u=new Float32Array(r*3),d=new Float32Array(r*c),p=new Float32Array(r),m=D=>t?t.nameToIndex[D]:-1,_=m("jaw_drop"),g=m("lip_corner_puller_l"),f=m("lip_corner_puller_r"),M=m("eyes_closed_l"),b=m("eyes_closed_r"),w=m("inner_brow_raiser_l"),v=m("inner_brow_raiser_r"),T=m("outer_brow_raiser_r"),A=m("lip_pucker_l"),C=m("lip_pucker_r"),x=m("tongue_out"),S=m("tongue_left"),L=m("tongue_right"),F=m("tongue_up");for(let D=0;D<r;D++){const R=D/30;l[D]=R;const B=Yc(R,i);h.set(B,D*o),u[D*3]=Math.sin(R*1.4)*.08,u[D*3+1]=Math.abs(Math.sin(R*2.1))*.025;const W=D*c,q=R>=1.55&&R<=2.8?Math.sin((R-1.55)/1.25*Math.PI):0,K=Math.min(1.25,q*1.35),st=Math.sin((R-1.55)*10.5),dt=Math.max(0,Math.sin(R*9.5)*.5+.5)*Math.max(0,Math.sin(R*2.4));_>=0&&(d[W+_]=Math.max(dt*.68,K*.62)),A>=0&&(d[W+A]=Math.max(0,Math.cos(R*6))*.35*(1-q*.7)),C>=0&&(d[W+C]=Math.max(0,Math.cos(R*6))*.35*(1-q*.7)),x>=0&&(d[W+x]=K),S>=0&&(d[W+S]=Math.max(0,st)*q*.85),L>=0&&(d[W+L]=Math.max(0,-st)*q*.85),F>=0&&(d[W+F]=Math.max(0,Math.cos((R-1.55)*6.5))*q*.35);const yt=.25+.5*(.5+.5*Math.sin(R*1.5-.5));g>=0&&(d[W+g]=yt),f>=0&&(d[W+f]=yt);const Et=Math.max(0,Math.sin(R*2.2))*.72;w>=0&&(d[W+w]=Et),v>=0&&(d[W+v]=Et);const Y=Math.exp(-Math.pow((R-.85)/.14,2)),z=Math.exp(-Math.pow((R-3.15)/.06,2));M>=0&&(d[W+M]=Math.min(1.1,Y*1.05+z)),b>=0&&(d[W+b]=Math.min(1,z)),T>=0&&(d[W+T]=Math.min(1.1,Y*.9+Et*.5)),p[D]=Math.min(1.6,Et*1.1+q*.9+dt*.35)}const N=24e3,O=Math.round(4*N),U=new Float32Array(O);for(let D=0;D<O;D++){const R=D/N,B=Math.max(0,Math.sin(R*9.5)*.5+.5)*Math.max(0,Math.sin(R*2.4)),W=185+28*Math.sin(R*3.1),q=.55*Math.sin(2*Math.PI*W*R)+.3*Math.sin(2*Math.PI*W*2*R)+.15*Math.sin(2*Math.PI*W*3*R);U[D]=q*B*.22}return{id:`take_demo_${Date.now()}`,slate:"Test Slate",takeNumber:e,name:`Test Slate — Take ${String(e).padStart(2,"0")}`,createdAt:new Date().toISOString(),mode:"full",favorite:!1,tags:["demo","test"],notes:"Synthetic body + face + tongue + synced audio reference take",fps:30,durationSec:4,trimInSec:0,trimOutSec:4,frameCount:r,numJoints:a,numExpr:c,timestamps:l,rotations:h,translations:u,expressions:d,pupils:p,hasAudio:!0,audioSampleRate:N,audioWav:Ih(U,N)}}class E0{constructor(){this.db=null,this.mem=new Map}async _open(){if(this.db)return this.db;if(typeof indexedDB>"u")return null;try{return this.db=await new Promise((t,e)=>{const n=indexedDB.open(M0,y0);n.onupgradeneeded=()=>{const s=n.result;s.objectStoreNames.contains(wn)||s.createObjectStore(wn,{keyPath:"id"})},n.onsuccess=()=>t(n.result),n.onerror=()=>e(n.error)}),this.db}catch{return null}}async list(){const t=await this._open();return t?new Promise((e,n)=>{const r=t.transaction(wn,"readonly").objectStore(wn).getAll();r.onsuccess=()=>{const a=r.result||[];a.sort((o,c)=>(c.createdAt||"").localeCompare(o.createdAt||"")),e(a)},r.onerror=()=>n(r.error)}):Array.from(this.mem.values()).sort((e,n)=>(n.createdAt||"").localeCompare(e.createdAt||""))}async get(t){const e=await this._open();return e?new Promise((n,s)=>{const a=e.transaction(wn,"readonly").objectStore(wn).get(t);a.onsuccess=()=>n(a.result||null),a.onerror=()=>s(a.error)}):this.mem.get(t)||null}async save(t){const e=await this._open();return e?new Promise((n,s)=>{const r=e.transaction(wn,"readwrite");r.objectStore(wn).put(t),r.oncomplete=()=>n(t),r.onerror=()=>s(r.error)}):(this.mem.set(t.id,t),t)}async updateMeta(t,e){const n=await this.get(t);if(!n)return null;const s={...n,...e};return this.save(s)}async duplicate(t){const e=await this.get(t);if(!e)return null;const n={...e,id:`take_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,name:`${e.name} (Copy)`,createdAt:new Date().toISOString(),timestamps:new Float32Array(e.timestamps),rotations:new Float32Array(e.rotations),translations:new Float32Array(e.translations),expressions:new Float32Array(e.expressions),pupils:e.pupils?new Float32Array(e.pupils):null,audioWav:e.audioWav?e.audioWav.slice(0):null};return this.save(n)}async remove(t){const e=await this._open();if(!e){this.mem.delete(t);return}return new Promise((n,s)=>{const r=e.transaction(wn,"readwrite");r.objectStore(wn).delete(t),r.oncomplete=()=>n(),r.onerror=()=>s(r.error)})}}var Xe=Uint8Array,hn=Uint16Array,Ml=Int32Array,yl=new Xe([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Sl=new Xe([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Nc=new Xe([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Nh=function(i,t){for(var e=new hn(31),n=0;n<31;++n)e[n]=t+=1<<i[n-1];for(var s=new Ml(e[30]),n=1;n<30;++n)for(var r=e[n];r<e[n+1];++r)s[r]=r-e[n]<<5|n;return{b:e,r:s}},Uh=Nh(yl,2),w0=Uh.b,Jo=Uh.r;w0[28]=258,Jo[258]=28;var T0=Nh(Sl,0),Uc=T0.r,Ko=new hn(32768);for(var Me=0;Me<32768;++Me){var ri=(Me&43690)>>1|(Me&21845)<<1;ri=(ri&52428)>>2|(ri&13107)<<2,ri=(ri&61680)>>4|(ri&3855)<<4,Ko[Me]=((ri&65280)>>8|(ri&255)<<8)>>1}var Vs=(function(i,t,e){for(var n=i.length,s=0,r=new hn(t);s<n;++s)i[s]&&++r[i[s]-1];var a=new hn(t);for(s=1;s<t;++s)a[s]=a[s-1]+r[s-1]<<1;var o;if(e){o=new hn(1<<t);var c=15-t;for(s=0;s<n;++s)if(i[s])for(var l=s<<4|i[s],h=t-i[s],u=a[i[s]-1]++<<h,d=u|(1<<h)-1;u<=d;++u)o[Ko[u]>>c]=l}else for(o=new hn(n),s=0;s<n;++s)i[s]&&(o[s]=Ko[a[i[s]-1]++]>>15-i[s]);return o}),Di=new Xe(288);for(var Me=0;Me<144;++Me)Di[Me]=8;for(var Me=144;Me<256;++Me)Di[Me]=9;for(var Me=256;Me<280;++Me)Di[Me]=7;for(var Me=280;Me<288;++Me)Di[Me]=8;var na=new Xe(32);for(var Me=0;Me<32;++Me)na[Me]=5;var A0=Vs(Di,9,0),C0=Vs(na,5,0),Oh=function(i){return(i+7)/8|0},kh=function(i,t,e){return(e==null||e>i.length)&&(e=i.length),new Xe(i.subarray(t,e))},R0=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],fs=function(i,t,e){var n=new Error(t||R0[i]);if(n.code=i,Error.captureStackTrace&&Error.captureStackTrace(n,fs),!e)throw n;return n},Gn=function(i,t,e){e<<=t&7;var n=t/8|0;i[n]|=e,i[n+1]|=e>>8},Ls=function(i,t,e){e<<=t&7;var n=t/8|0;i[n]|=e,i[n+1]|=e>>8,i[n+2]|=e>>16},$a=function(i,t){for(var e=[],n=0;n<i.length;++n)i[n]&&e.push({s:n,f:i[n]});var s=e.length,r=e.slice();if(s<=1){var a=s&&e[0].s,o=new Xe(a+1);return o[a]=1,{t:o,l:1}}e.sort(function(T,A){return T.f-A.f}),e.push({s:-1,f:25001});var c=e[0],l=e[1],h=0,u=1,d=2;for(e[0]={s:-1,f:c.f+l.f,l:c,r:l};u!=s-1;)c=e[e[h].f<e[d].f?h++:d++],l=e[h!=u&&e[h].f<e[d].f?h++:d++],e[u++]={s:-1,f:c.f+l.f,l:c,r:l};for(var p=r[0].s,n=1;n<s;++n)r[n].s>p&&(p=r[n].s);var m=new hn(p+1),_=Zo(e[u-1],m,0);if(_>t){var n=0,g=0,f=_-t,M=1<<f;for(r.sort(function(A,C){return m[C.s]-m[A.s]||A.f-C.f});n<s;++n){var b=r[n].s;if(m[b]>t)g+=M-(1<<_-m[b]),m[b]=t;else break}for(g>>=f;g>0;){var w=r[n].s;m[w]<t?g-=1<<t-m[w]++-1:++n}for(;n>=0&&g;--n){var v=r[n].s;m[v]==t&&(--m[v],++g)}_=t}return{t:new Xe(m),l:_}},Zo=function(i,t,e){return i.s==-1?Math.max(Zo(i.l,t,e+1),Zo(i.r,t,e+1)):t[i.s]=e},Oc=function(i){for(var t=i.length;t&&!i[--t];);for(var e=new hn(++t),n=0,s=i[0],r=1,a=function(c){e[n++]=c},o=1;o<=t;++o)if(i[o]==s&&o!=t)++r;else{if(!s&&r>2){for(;r>138;r-=138)a(32754);r>2&&(a(r>10?r-11<<5|28690:r-3<<5|12305),r=0)}else if(r>3){for(a(s),--r;r>6;r-=6)a(8304);r>2&&(a(r-3<<5|8208),r=0)}for(;r--;)a(s);r=1,s=i[o]}return{c:e.subarray(0,n),n:t}},Ds=function(i,t){for(var e=0,n=0;n<t.length;++n)e+=i[n]*t[n];return e},Bh=function(i,t,e){var n=e.length,s=Oh(t+2);i[s]=n,i[s+1]=n>>8,i[s+2]=i[s]^255,i[s+3]=i[s+1]^255;for(var r=0;r<n;++r)i[s+r+4]=e[r];return(s+4+n)*8},kc=function(i,t,e,n,s,r,a,o,c,l,h){Gn(t,h++,e),++s[256];for(var u=$a(s,15),d=u.t,p=u.l,m=$a(r,15),_=m.t,g=m.l,f=Oc(d),M=f.c,b=f.n,w=Oc(_),v=w.c,T=w.n,A=new hn(19),C=0;C<M.length;++C)++A[M[C]&31];for(var C=0;C<v.length;++C)++A[v[C]&31];for(var x=$a(A,7),S=x.t,L=x.l,F=19;F>4&&!S[Nc[F-1]];--F);var N=l+5<<3,O=Ds(s,Di)+Ds(r,na)+a,U=Ds(s,d)+Ds(r,_)+a+14+3*F+Ds(A,S)+2*A[16]+3*A[17]+7*A[18];if(c>=0&&N<=O&&N<=U)return Bh(t,h,i.subarray(c,c+l));var D,R,B,W;if(Gn(t,h,1+(U<O)),h+=2,U<O){D=Vs(d,p,0),R=d,B=Vs(_,g,0),W=_;var q=Vs(S,L,0);Gn(t,h,b-257),Gn(t,h+5,T-1),Gn(t,h+10,F-4),h+=14;for(var C=0;C<F;++C)Gn(t,h+3*C,S[Nc[C]]);h+=3*F;for(var K=[M,v],st=0;st<2;++st)for(var dt=K[st],C=0;C<dt.length;++C){var yt=dt[C]&31;Gn(t,h,q[yt]),h+=S[yt],yt>15&&(Gn(t,h,dt[C]>>5&127),h+=dt[C]>>12)}}else D=A0,R=Di,B=C0,W=na;for(var C=0;C<o;++C){var Et=n[C];if(Et>255){var yt=Et>>18&31;Ls(t,h,D[yt+257]),h+=R[yt+257],yt>7&&(Gn(t,h,Et>>23&31),h+=yl[yt]);var Y=Et&31;Ls(t,h,B[Y]),h+=W[Y],Y>3&&(Ls(t,h,Et>>5&8191),h+=Sl[Y])}else Ls(t,h,D[Et]),h+=R[Et]}return Ls(t,h,D[256]),h+R[256]},P0=new Ml([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),L0=new Xe(0),D0=function(i,t,e,n,s,r){var a=r.z==null?i.length:r.z,o=new Xe(n+a+5*(1+Math.ceil(a/7e3))+s),c=o.subarray(n,o.length-s),l=r.l,h=(r.r||0)&7,u=r.w||0;if(t){h&&(c[0]=r.r>>3);for(var d=P0[t-1],p=d>>13,m=d&8191,_=(1<<e)-1,g=r.p||new hn(32768),f=r.h||new hn(_+1),M=Math.ceil(e/3),b=2*M,w=function(Nt){return(i[Nt]^i[Nt+1]<<M^i[Nt+2]<<b)&_},v=new Ml(25e3),T=new hn(288),A=new hn(32),C=0,x=0,S=r.i||0,L=0,F=u;S+2<a;++S){var N=w(S),O=S&32767,U=f[N];if(g[O]=U,f[N]=O,u<=S){var D=a-S;if((C>7e3||L>24576)&&(D>423||!l)){h=kc(i,c,0,v,T,A,x,L,F,S-F,h),L=C=x=0,F=S;for(var R=0;R<286;++R)T[R]=0;for(var R=0;R<30;++R)A[R]=0}var B=2,W=0,q=m,K=O-U&32767;if(D>2&&N==w(S-K))for(var st=Math.min(p,D)-1,dt=Math.min(32767,S),yt=Math.min(258,D);K<=dt&&--q&&O!=U;){if(i[S+B]==i[S+B-K]){for(var Et=0;Et<yt&&i[S+Et]==i[S+Et-K];++Et);if(Et>B){if(B=Et,W=K,Et>st)break;for(var Y=Math.min(K,Et-2),z=0,R=0;R<Y;++R){var nt=S-K+R&32767,Mt=g[nt],lt=nt-Mt&32767;lt>z&&(z=lt,U=nt)}}}O=U,U=g[O],K+=O-U&32767}if(W){v[L++]=268435456|Jo[B]<<18|Uc[W];var At=Jo[B]&31,Ct=Uc[W]&31;x+=yl[At]+Sl[Ct],++T[257+At],++A[Ct],u=S+B,++C}else v[L++]=i[S],++T[i[S]]}}for(S=Math.max(S,u);S<a;++S)v[L++]=i[S],++T[i[S]];h=kc(i,c,l,v,T,A,x,L,F,S-F,h),l||(r.r=h&7|c[h/8|0]<<3,h-=7,r.h=f,r.p=g,r.i=S)}else{for(var mt=Math.max(a,u+l),S=u;S<mt;S+=65535){var Ft=S+65535;Ft>=a&&(c[h/8|0]=l,Ft=a),h=Bh(c,h+1,i.subarray(S,Ft))}r.i=a}return kh(o,0,n+Oh(h)+s)},I0=(function(){for(var i=new Int32Array(256),t=0;t<256;++t){for(var e=t,n=9;--n;)e=(e&1&&-306674912)^e>>>1;i[t]=e}return i})(),F0=function(){var i=-1;return{p:function(t){for(var e=i,n=0;n<t.length;++n)e=I0[e&255^t[n]]^e>>>8;i=e},d:function(){return~i}}},N0=function(i,t,e,n,s){if(!s&&(s={l:1},t.dictionary)){var r=t.dictionary.subarray(-32768),a=new Xe(r.length+i.length);a.set(r),a.set(i,r.length),i=a,s.w=r.length}return D0(i,t.level==null?6:t.level,t.mem==null?s.l?Math.ceil(Math.max(8,Math.min(13,Math.log(i.length)))*1.5):20:12+t.mem,e,n,s)},bl=function(i,t){var e={};for(var n in i)e[n]=i[n];for(var n in t)e[n]=t[n];return e},Re=function(i,t,e){for(;e;++t)i[t]=e,e>>>=8},ci=function(i,t,e){for(;e;++t)e-=i[t]=e%256,e/=256};function U0(i,t){return N0(i,t||{},0,0)}var zh=function(i,t,e,n){for(var s in i){var r=i[s],a=t+s,o=n;Array.isArray(r)&&(o=bl(n,r[1]),r=r[0]),ArrayBuffer.isView(r)?e[a]=[r,o]:(e[a+="/"]=[new Xe(0),o],zh(r,a,e,n))}},Bc=typeof TextEncoder<"u"&&new TextEncoder,O0=typeof TextDecoder<"u"&&new TextDecoder,k0=0;try{O0.decode(L0,{stream:!0}),k0=1}catch{}function is(i,t){var e;if(Bc)return Bc.encode(i);for(var n=i.length,s=new Xe(i.length+(i.length>>1)),r=0,a=function(l){s[r++]=l},e=0;e<n;++e){if(r+5>s.length){var o=new Xe(r+8+(n-e<<1));o.set(s),s=o}var c=i.charCodeAt(e);c<128||t?a(c):c<2048?(a(192|c>>6),a(128|c&63)):c>55295&&c<57344?(c=65536+((c&1023)<<10)|i.charCodeAt(++e)&1023,a(240|c>>18),a(128|c>>12&63),a(128|c>>6&63),a(128|c&63)):(a(224|c>>12),a(128|c>>6&63),a(128|c&63))}return kh(s,0,r)}var Vh=function(i){var t=0;if(i)for(var e in i){var n=i[e].length;t+=n+4}return t>65535&&fs(9),t},Qo=function(i,t,e){return Math.max(i,t,e)>4294967295?e<0?20:28:0},zc=function(i,t,e,n,s,r,a,o){var c=n.length,l=o&&o.length,h=e.extra,u=e.size;h&&h[1]&&fs(9),Re(i,t,a>=0?33639248:67324752),t+=4,a>=0&&(i[t++]=20,i[t++]=e.os),i[t]=20,t+=2,i[t++]=e.flag<<1|(r<0&&8),i[t++]=s&&8,i[t++]=e.compression,i[t++]=e.compression>>8;var d=new Date(e.mtime==null?Date.now():e.mtime),p=d.getFullYear()-1980;if((p<0||p>119)&&fs(10),Re(i,t,p<<25|d.getMonth()+1<<21|d.getDate()<<16|d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1),t+=4,r>=0){var m=Qo(u,r,a);if(m){var _=new Xe(m-4);h=bl(h||{},{1:_}),ci(_,0,u),ci(_,8,r),a>=0&&(ci(_,16,a),a=4294967295),u=r=4294967295}Re(i,t,e.crc),Re(i,t+4,r),Re(i,t+8,u)}Re(i,t+12,c),Re(i,t+14,Vh(h)),t+=16,a>=0&&(Re(i,t,l),Re(i,t+6,e.attrs),Re(i,t+10,a),t+=14),i.set(n,t),t+=c;for(var g in h){var f=h[g],M=f.length;Re(i,t,+g),Re(i,t+2,M),i.set(f,t+4),t+=4+M}return l&&(i.set(o,t),t+=l),t},B0=function(i,t){return i>65535||t>4294967295?98:22},z0=function(i,t,e,n,s,r){(n>65535||r>4294967295)&&(Re(i,t,101075792),i[t+4]=44,i[t+12]=i[t+14]=45,ci(i,t+24,n),ci(i,t+32,n),ci(i,t+40,s),ci(i,t+48,r),Re(i,t+56,117853008),ci(i,t+64,t+e),i[t+72]=1,n=65535,s=r=4294967295,t+=76),Re(i,t,101010256),Re(i,t+8,n),Re(i,t+10,n),Re(i,t+12,s),Re(i,t+16,r)};function V0(i,t){t||(t={});var e=Object.create(null),n=[];zh(i,"",e,t);var s=0,r=0;for(var a in e){var o=e[a],c=o[0],l=o[1],h=l.level==0?0:8,u=is(a),d=u.length,p=l.comment,m=p&&is(p),_=m?m.length:0,g=Vh(l.extra);d>65535&&fs(11),_>65535&&fs(15);var f=h?U0(c,l):c,M=f.length,b=F0();b.p(c),n.push(bl(l,{size:c.length,crc:b.d(),c:f,f:u,m,u:d!=a.length||m&&p.length!=_,o:s,compression:h}));var w=30+d+g+Qo(c.length,M,-1)+M;r+=w+46+d+g+Qo(c.length,M,s)+_,s+=w}for(var v=new Xe(r+B0(n.length,s)),T=s,A=r-s,C=0;C<n.length;++C){var u=n[C];v.set(u.c,zc(v,u.o,u,u.f,u.u,u.c.length,-1)),s=zc(v,s,u,u.f,u.u,u.c.length,u.o,u.m)}return z0(v,s,0,n.length,A,T),v}function Gh(i,t,e,n,s){const r=i.boneOrientations,a=t*9;return[r[a]*e+r[a+1]*n+r[a+2]*s,r[a+3]*e+r[a+4]*n+r[a+5]*s,r[a+6]*e+r[a+7]*n+r[a+8]*s]}function G0(i,t,e){const n=Math.hypot(i,t,e);if(n<1e-8)return[0,0,0,1];const s=n*.5,r=Math.sin(s)/n;return[i*r,t*r,e*r,Math.cos(s)]}function H0(i,t,e){const n=Math.hypot(i,t,e);if(n<1e-8)return[1,0,0,0,1,0,0,0,1];const s=1/n,r=i*s,a=t*s,o=e*s,c=Math.sin(n),l=1-Math.cos(n);return[1+l*(r*r-1),-c*o+l*r*a,c*a+l*r*o,c*o+l*a*r,1+l*(a*a-1),-c*r+l*a*o,-c*a+l*o*r,c*r+l*o*a,1+l*(o*o-1)]}function W0(i){const t=Math.max(-1,Math.min(1,i[7])),e=Math.asin(t);let n,s;Math.abs(t)<.99999?(s=Math.atan2(-i[1],i[4]),n=Math.atan2(-i[6],i[8])):(s=Math.atan2(i[3],i[0]),n=0);const r=180/Math.PI;return[s*r,e*r,n*r]}function $r(i){return(i||"diva_take").toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"")||"diva_take"}function Hh(i,t,e,n){const s=tr(n),{packedIdentity:r,regions:a}=Fi(e,i);i.evaluate(r,null,e.symmetry,a,null,null),i.computeNormals();const o=i.numVertices,c=i.numControlJoints,l=s.frameCount,h=i.vBind,u=i.vNorm,d=new Float64Array(i.jBind),p=new Uint8Array(o*4),m=new Float32Array(o*4),_=i.rigCtrlIdx,g=i.sparseJoints,f=i.sparseWeights,M=new Int32Array(5),b=new Float32Array(5);for(let Q=0;Q<o;Q++){let It=0;const Xt=Q*5;for(let k=0;k<5;k++){const $=f[Xt+k];if($<=1e-6)break;const j=_[g[Xt+k]];let X=-1;for(let tt=0;tt<It;tt++)if(M[tt]===j){X=tt;break}X>=0?b[X]+=$:(M[It]=j,b[It]=$,It++)}for(let k=0;k<It;k++)for(let $=k+1;$<It;$++)if(b[$]>b[k]){const j=b[k];b[k]=b[$],b[$]=j;const X=M[k];M[k]=M[$],M[$]=X}const Bt=Math.min(4,It);let Vt=0;for(let k=0;k<Bt;k++)Vt+=b[k];const ue=Vt>1e-8?1/Vt:1,E=Q*4;for(let k=0;k<Bt;k++)p[E+k]=M[k],m[E+k]=b[k]*ue;Bt===0&&(p[E]=0,m[E]=1)}const w=new Map,v=[],T=[],A=Array.from({length:o},()=>[]),C=i.quads,x=i.quadTiles,S=i.quadUvIndices,L=i.numQuads,F=[],N=[],O=(Q,It)=>{const Xt=Q<<16|It;let Bt=w.get(Xt);return Bt===void 0&&(Bt=v.length,w.set(Xt,Bt),v.push(Q),T.push(It),A[Q].push(Bt)),Bt};for(let Q=0;Q<L;Q++){const It=Q*4,Xt=O(C[It],S[It]),Bt=O(C[It+1],S[It+1]),Vt=O(C[It+2],S[It+2]),ue=O(C[It+3],S[It+3]),E=x[Q];(E===2||E===4?N:F).push(Xt,Bt,Vt,Xt,Vt,ue)}const U=new Uint32Array(F),D=new Uint32Array(N),R=v.length,B=new Float32Array(R*3),W=new Float32Array(R*3),q=new Float32Array(R*2),K=new Float32Array(R*3),st=new Uint8Array(R*4),dt=new Float32Array(R*4),yt=i.uvCoords,Et=i.vertPart,Y=Q=>Math.pow(Q,2.2),z=[[.87,.67,.58],[.97,.96,.95],[.3,.48,.42],[.03,.03,.04],[.92,.96,1],[.96,.94,.88],[.76,.38,.42],[.88,.33,.39]].map(Q=>Q.map(Y));for(let Q=0;Q<R;Q++){const It=v[Q],Xt=T[Q],Bt=Q*3,Vt=It*3;B[Bt]=h[Vt],B[Bt+1]=h[Vt+1],B[Bt+2]=h[Vt+2],W[Bt]=u[Vt],W[Bt+1]=u[Vt+1],W[Bt+2]=u[Vt+2];const ue=z[Et[It]]||z[0];K[Bt]=ue[0],K[Bt+1]=ue[1],K[Bt+2]=ue[2],q[Q*2]=yt[Xt*2],q[Q*2+1]=1-yt[Xt*2+1];const E=Q*4,k=It*4;st[E]=p[k],st[E+1]=p[k+1],st[E+2]=p[k+2],st[E+3]=p[k+3],dt[E]=m[k],dt[E+1]=m[k+1],dt[E+2]=m[k+2],dt[E+3]=m[k+3]}const nt=new Float32Array(c*16);for(let Q=0;Q<c;Q++){const It=Q*16;nt[It]=1,nt[It+5]=1,nt[It+10]=1,nt[It+15]=1,nt[It+12]=-d[Q*3],nt[It+13]=-d[Q*3+1],nt[It+14]=-d[Q*3+2]}const Mt=[];if(t){const Q=t.numExpressions;for(let It=0;It<Q;It++){let Xt=0;for(let Bt=0;Bt<l;Bt++){const Vt=Math.abs(s.expressions[Bt*Q+It]);Vt>Xt&&(Xt=Vt)}Xt>.015&&Mt.push(It)}}let lt=!1;if(t&&t.pupilShape&&s.pupils){for(let Q=0;Q<l;Q++)if(Math.abs(s.pupils[Q])>.015){lt=!0;break}}const At=a&&a.reg_head_scale?Math.pow(2,a.reg_head_scale*.65):1,Ct=[];let mt=0;const Ft=[],Nt=[],_t=(Q,It=void 0)=>{const Xt=(4-mt%4)%4;Xt&&(Ct.push(new Uint8Array(Xt)),mt+=Xt);const Bt=mt,Vt=new Uint8Array(Q.buffer,Q.byteOffset,Q.byteLength);Ct.push(Vt),mt+=Vt.byteLength;const ue={buffer:0,byteOffset:Bt,byteLength:Vt.byteLength};It!==void 0&&(ue.target=It);const E=Ft.length;return Ft.push(ue),E},kt=(Q,It=!1)=>{const Xt=It?[0,0,0]:[1/0,1/0,1/0],Bt=It?[0,0,0]:[-1/0,-1/0,-1/0];for(let Vt=0;Vt<Q.length;Vt+=3)Q[Vt]<Xt[0]&&(Xt[0]=Q[Vt]),Q[Vt+1]<Xt[1]&&(Xt[1]=Q[Vt+1]),Q[Vt+2]<Xt[2]&&(Xt[2]=Q[Vt+2]),Q[Vt]>Bt[0]&&(Bt[0]=Q[Vt]),Q[Vt+1]>Bt[1]&&(Bt[1]=Q[Vt+1]),Q[Vt+2]>Bt[2]&&(Bt[2]=Q[Vt+2]);return{min:Xt,max:Bt}},I=(Q,It,Xt,Bt,Vt=null)=>{const ue={bufferView:Q,componentType:It,count:Xt,type:Bt};Vt&&(ue.min=Vt.min,ue.max=Vt.max);const E=Nt.length;return Nt.push(ue),E},xe=_t(B,34962),Qt=I(xe,5126,R,"VEC3",kt(B)),oe=_t(W,34962),Rt=I(oe,5126,R,"VEC3"),P=_t(q,34962),y=I(P,5126,R,"VEC2"),G=_t(K,34962),Z=I(G,5126,R,"VEC3"),it=_t(st,34962),J=I(it,5121,R,"VEC4"),Lt=_t(dt,34962),ht=I(Lt,5126,R,"VEC4"),Dt=_t(U,34963),Wt=I(Dt,5125,U.length,"SCALAR"),at=_t(D,34963),pt=I(at,5125,D.length,"SCALAR"),Pt=_t(nt),Ut=I(Pt,5126,c,"MAT4"),ct=[],jt=[],V=[],xt=(Q,It)=>{const Xt=Q.scale*At,Bt=[];for(let tt=0;tt<Q.count;tt++){const bt=Q.indices[tt],gt=tt*3,Tt=Q.deltas[gt]*Xt,Ot=Q.deltas[gt+1]*Xt,Ht=Q.deltas[gt+2]*Xt,zt=A[bt];for(let Yt=0;Yt<zt.length;Yt++)Bt.push([zt[Yt],Tt,Ot,Ht])}if(Bt.length===0)return;Bt.sort((tt,bt)=>tt[0]-bt[0]);const Vt=Bt.length,ue=new Uint32Array(Vt),E=new Float32Array(Vt*3);for(let tt=0;tt<Vt;tt++)ue[tt]=Bt[tt][0],E[tt*3]=Bt[tt][1],E[tt*3+1]=Bt[tt][2],E[tt*3+2]=Bt[tt][3];const k=_t(ue),$=_t(E),j=kt(E,!0),X=Nt.length;Nt.push({componentType:5126,count:R,type:"VEC3",min:j.min,max:j.max,sparse:{count:Vt,indices:{bufferView:k,componentType:5125},values:{bufferView:$}}}),ct.push({POSITION:X}),jt.push(Q.name),V.push(It)};for(const Q of Mt)xt(t.shapes[Q],{type:"expr",idx:Q});lt&&xt(t.pupilShape,{type:"pupil"});const ot=[],St=[],rt=Array.from({length:c},()=>[]);for(let Q=1;Q<c;Q++){const It=i.jointParents[Q];It>=0&&It<c&&rt[It].push(Q+1)}const et=c+1,ut=c+2;ot.push({name:$r(s.name),children:[1,et,ut]});for(let Q=0;Q<c;Q++){St.push(Q+1);const It=i.jointParents[Q],Xt=Q*3,Bt=Q===0?d[0]:d[Xt]-d[It*3],Vt=Q===0?d[1]:d[Xt+1]-d[It*3+1],ue=Q===0?d[2]:d[Xt+2]-d[It*3+2],E={name:i.jointNames[Q],translation:[Bt,Vt,ue],rotation:[0,0,0,1]};rt[Q].length>0&&(E.children=rt[Q]),ot.push(E)}ot.push({name:"diva_gnm_mesh",mesh:0,skin:0}),ot.push({name:"diva_gnm_cornea",mesh:1,skin:0});const qt=_t(s.timestamps),le=I(qt,5126,l,"SCALAR",{min:[s.timestamps[0]],max:[s.timestamps[l-1]]}),te=[],$e=[],Je=new Float32Array(l*3);for(let Q=0;Q<l;Q++)Je[Q*3]=d[0]+s.translations[Q*3],Je[Q*3+1]=d[1]+s.translations[Q*3+1],Je[Q*3+2]=d[2]+s.translations[Q*3+2];const ua=_t(Je),er=I(ua,5126,l,"VEC3");te.push({input:le,interpolation:"LINEAR",output:er}),$e.push({sampler:te.length-1,target:{node:1,path:"translation"}});const Ui=c*3;for(let Q=0;Q<c;Q++){let It=0;for(let E=0;E<l;E++){const k=E*Ui+Q*3,$=Math.abs(s.rotations[k])+Math.abs(s.rotations[k+1])+Math.abs(s.rotations[k+2]);$>It&&(It=$)}if(Q>0&&It<1e-4)continue;const Xt=new Float32Array(l*4);let Bt=[0,0,0,1];for(let E=0;E<l;E++){const k=E*Ui+Q*3,[$,j,X]=Gh(i,Q,s.rotations[k],s.rotations[k+1],s.rotations[k+2]);let tt=G0($,j,X);tt[0]*Bt[0]+tt[1]*Bt[1]+tt[2]*Bt[2]+tt[3]*Bt[3]<0&&(tt=[-tt[0],-tt[1],-tt[2],-tt[3]]),Bt=tt,Xt[E*4]=tt[0],Xt[E*4+1]=tt[1],Xt[E*4+2]=tt[2],Xt[E*4+3]=tt[3]}const Vt=_t(Xt),ue=I(Vt,5126,l,"VEC4");te.push({input:le,interpolation:"LINEAR",output:ue}),$e.push({sampler:te.length-1,target:{node:Q+1,path:"rotation"}})}if(ct.length>0){const Q=ct.length,It=t.numExpressions,Xt=new Float32Array(l*Q);for(let ue=0;ue<l;ue++)for(let E=0;E<Q;E++){const k=V[E];Xt[ue*Q+E]=k.type==="pupil"?s.pupils&&s.pupils[ue]||0:s.expressions[ue*It+k.idx]}const Bt=_t(Xt),Vt=I(Bt,5126,Xt.length,"SCALAR");te.push({input:le,interpolation:"LINEAR",output:Vt}),$e.push({sampler:te.length-1,target:{node:et,path:"weights"}})}const _s=(4-mt%4)%4;_s&&(Ct.push(new Uint8Array(_s)),mt+=_s);const nr={name:"diva_gnm_mesh",primitives:[{attributes:{POSITION:Qt,NORMAL:Rt,TEXCOORD_0:y,COLOR_0:Z,JOINTS_0:J,WEIGHTS_0:ht},indices:Wt,material:0,...ct.length>0?{targets:ct}:{}}],...ct.length>0?{weights:new Array(ct.length).fill(0),extras:{targetNames:jt}}:{}},ir={name:"diva_gnm_cornea",primitives:[{attributes:{POSITION:Qt,NORMAL:Rt,TEXCOORD_0:y,JOINTS_0:J,WEIGHTS_0:ht},indices:pt,material:1}]},Fn={asset:{version:"2.0",generator:"Diva GNM Base Mesh (Google GNM Body v4)"},scene:0,scenes:[{name:$r(s.name),nodes:[0]}],nodes:ot,materials:[{name:"gnm_painted_anatomy",pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.62}},{name:"gnm_eye_cornea",alphaMode:"BLEND",pbrMetallicRoughness:{baseColorFactor:[.9,.96,1,.14],metallicFactor:0,roughnessFactor:.05}}],meshes:[nr,ir],skins:[{name:"gnm_body_rig",inverseBindMatrices:Ut,skeleton:1,joints:St}],animations:[{name:$r(s.name),samplers:te,channels:$e}],buffers:[{byteLength:mt}],bufferViews:Ft,accessors:Nt},Zn=new TextEncoder().encode(JSON.stringify(Fn)),xs=(4-Zn.byteLength%4)%4,Oi=Zn.byteLength+xs,fi=20+Oi+8+mt,Nn=new Uint8Array(fi),un=new DataView(Nn.buffer);un.setUint32(0,1179937895,!0),un.setUint32(4,2,!0),un.setUint32(8,fi,!0),un.setUint32(12,Oi,!0),un.setUint32(16,1313821514,!0),Nn.set(Zn,20);for(let Q=0;Q<xs;Q++)Nn[20+Zn.byteLength+Q]=32;const ki=20+Oi;un.setUint32(ki,mt,!0),un.setUint32(ki+4,5130562,!0);let vs=ki+8;for(const Q of Ct)Nn.set(Q,vs),vs+=Q.byteLength;return{blob:new Blob([Nn],{type:"model/gltf-binary"}),bytes:Nn,morphCount:jt.length,frameCount:l}}function Wh(i,t,e){const n=tr(e),{packedIdentity:s,regions:r}=Fi(t,i);i.evaluate(s,null,t.symmetry,r,null,null);const a=i.numControlJoints,o=i.jBind,c=Array.from({length:a},()=>[]);for(let g=1;g<a;g++){const f=i.jointParents[g];f>=0&&f<a&&c[f].push(g)}const l=["HIERARCHY"],h=[],u=(g,f)=>{const M="  ".repeat(f),b=i.jointNames[g];h.push(g);const w=i.jointParents[g],v=g===0?o[0]:o[g*3]-o[w*3],T=g===0?o[1]:o[g*3+1]-o[w*3+1],A=g===0?o[2]:o[g*3+2]-o[w*3+2];if(l.push(`${M}${g===0?"ROOT":"JOINT"} ${b}`),l.push(`${M}{`),l.push(`${M}  OFFSET ${v.toFixed(6)} ${T.toFixed(6)} ${A.toFixed(6)}`),g===0?l.push(`${M}  CHANNELS 6 Xposition Yposition Zposition Zrotation Xrotation Yrotation`):l.push(`${M}  CHANNELS 3 Zrotation Xrotation Yrotation`),c[g].length===0){const C=Math.hypot(v,T,A)||1,x=.04;l.push(`${M}  End Site`),l.push(`${M}  {`),l.push(`${M}    OFFSET ${(v/C*x).toFixed(6)} ${(T/C*x).toFixed(6)} ${(A/C*x).toFixed(6)}`),l.push(`${M}  }`)}else for(const C of c[g])u(C,f+1);l.push(`${M}}`)};u(0,0);const d=n.frameCount,p=1/(n.fps||30);l.push("MOTION"),l.push(`Frames: ${d}`),l.push(`Frame Time: ${p.toFixed(6)}`);const m=a*3;for(let g=0;g<d;g++){const f=[];for(let M=0;M<h.length;M++){const b=h[M];b===0&&f.push((o[0]+n.translations[g*3]).toFixed(5),(o[1]+n.translations[g*3+1]).toFixed(5),(o[2]+n.translations[g*3+2]).toFixed(5));const w=g*m+b*3,[v,T,A]=Gh(i,b,n.rotations[w],n.rotations[w+1],n.rotations[w+2]),[C,x,S]=W0(H0(v,T,A));f.push(C.toFixed(4),x.toFixed(4),S.toFixed(4))}l.push(f.join(" "))}const _=l.join(`
`)+`
`;return{blob:new Blob([_],{type:"text/plain;charset=utf-8"}),text:_,frameCount:d}}function Xh(i,t,e,n){const s=tr(n),{packedIdentity:r,regions:a}=Fi(e,i);i.evaluate(r,null,e.symmetry,a,null,null);const o=s.frameCount,c=i.numControlJoints,l=c*3,h=t?t.numExpressions:68,u=new Array(o);for(let _=0;_<o;_++){const g=[];for(let w=0;w<c;w++){const v=_*l+w*3;g.push([Number(s.rotations[v].toFixed(5)),Number(s.rotations[v+1].toFixed(5)),Number(s.rotations[v+2].toFixed(5))])}const f=s.expressions.subarray(_*h,(_+1)*h),M=Array.from(f,w=>Number(w.toFixed(4))),b=t?Array.from(t.toGnmPca383(f),w=>Number(w.toFixed(4))):null;u[_]={t:Number(s.timestamps[_].toFixed(4)),translation:[Number(s.translations[_*3].toFixed(5)),Number(s.translations[_*3+1].toFixed(5)),Number(s.translations[_*3+2].toFixed(5))],rotations_bone_aligned_64x3:g,openxr_68:M,pupil_dilation:Number((s.pupils&&s.pupils[_]||0).toFixed(4)),...b?{gnm_expression_pca_383:b}:{}}}const d=[];for(let _=0;_<c;_++)d.push([Number(i.jBind[_*3].toFixed(6)),Number(i.jBind[_*3+1].toFixed(6)),Number(i.jBind[_*3+2].toFixed(6))]);const p={schema:"diva-gnm-mocap-take-v1",model:"google/gnm-v4",variant:"body",take:{id:s.id,name:s.name,slate:s.slate,takeNumber:s.takeNumber,mode:s.mode,tags:s.tags,notes:s.notes,fps:s.fps,duration_sec:Number(s.durationSec.toFixed(4)),frame_count:o,has_audio:s.hasAudio,audio_sample_rate:s.audioSampleRate},character:{gnm_identity_352:i.toFullIdentity352(r),gnm_bind_joints_64x3:d,sculpt_deltas_f32_b64:i.hasSculptDeltas()?sa(i.sculptDeltas):null,joint_names:i.jointNames,openxr_expression_names:t?t.expressionNames:[]},frames:u},m=JSON.stringify(p);return{blob:new Blob([m],{type:"application/json;charset=utf-8"}),text:m}}function $h(i,t){const e=tr(t),n=i?i.expressionNames:Array.from({length:68},(l,h)=>`expr_${h}`),s=e.frameCount,r=n.length,a=e.fps||30,o=[`Frame,TimeSec,Timecode,${n.join(",")},pupil_dilation`];for(let l=0;l<s;l++){const h=e.timestamps[l],u=Math.floor(h/60),d=Math.floor(h%60),p=Math.floor((h-Math.floor(h))*a),m=`00:${String(u).padStart(2,"0")}:${String(d).padStart(2,"0")}:${String(p).padStart(2,"0")}`,_=new Array(r+1),g=l*r;for(let f=0;f<r;f++)_[f]=e.expressions[g+f].toFixed(4);_[r]=(e.pupils&&e.pupils[l]||0).toFixed(4),o.push(`${l},${h.toFixed(4)},${m},${_.join(",")}`)}const c=o.join(`
`)+`
`;return{blob:new Blob([c],{type:"text/csv;charset=utf-8"}),text:c}}function qh(i){const t=tr(i);return!t.hasAudio||!t.audioWav?null:{blob:new Blob([t.audioWav],{type:"audio/wav"}),bytes:new Uint8Array(t.audioWav)}}function X0(i,t,e,n){return`"""
Diva GNM Base Mesh — Blender Auto-Import Script
Open Blender -> Scripting -> Open this file -> Run Script.
Loads the animated rigged GLB (body + facial shape keys) and places the
frame-synced WAV voice track at Frame 1 with Audio Scrubbing enabled.
"""
import os
import bpy

base_dir = os.path.dirname(os.path.abspath(__file__))
glb_path = os.path.join(base_dir, "${i}.glb")
wav_path = os.path.join(base_dir, "${i}.wav")

scene = bpy.context.scene
scene.render.fps = ${t}
scene.frame_start = 1
scene.frame_end = ${Math.max(2,e)}
scene.sync_mode = 'AUDIO_SYNC'
scene.use_audio_scrub = True

if os.path.exists(glb_path):
    bpy.ops.import_scene.gltf(filepath=glb_path)

if ${n?"True":"False"} and os.path.exists(wav_path):
    if not scene.sequence_editor:
        scene.sequence_editor_create()
    strips = getattr(scene.sequence_editor, "strips", None) or scene.sequence_editor.sequences
    strips.new_sound(
        name="${i}_voice",
        filepath=wav_path,
        channel=1,
        frame_start=1,
    )

print("Loaded Diva GNM take: ${i}")
`}function $0(i,t,e,n){const s=$r(n.name),r=Hh(i,t,e,n),a=Wh(i,e,n),o=Xh(i,t,e,n),c=$h(t,n),l=qh(n),h=X0(s,Math.max(24,Math.min(60,n.fps||30)),r.frameCount,!!l),u={[`${s}/${s}.glb`]:r.bytes,[`${s}/${s}.bvh`]:is(a.text),[`${s}/${s}_gnm.json`]:is(o.text),[`${s}/${s}_face.csv`]:is(c.text),[`${s}/import_take_blender.py`]:is(h)};l&&(u[`${s}/${s}.wav`]=l.bytes);const d=V0(u,{level:6});return{blob:new Blob([d],{type:"application/zip"}),bytes:d,filename:`${s}_take_bundle.zip`,fileList:Object.keys(u)}}const q0=["good","hero","dialogue","action","alt"];function ai(i){const t=Math.max(0,i||0),e=Math.floor(t/60),n=t-e*60;return`${String(e).padStart(2,"0")}:${n.toFixed(1).padStart(4,"0")}`}function j0(i){return(i||"diva_take").toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"")||"diva_take"}class Y0{constructor({solver:t,viewport:e,getState:n,onPoseOverrideChange:s,evaluateFrame:r,showToast:a}){this.solver=t,this.viewport=e,this.getState=n,this.onPoseOverrideChange=s,this.evaluateFrame=r,this.showToast=a,this.exprPack=null,this.exprLoading=null,this.tracker=new m0,this.retargeter=new g0(t),this.voice=new x0,this.audioPlayer=new v0,this.recorder=new S0(t.numControlJoints,68),this.store=new E0,this.subView="capture",this.captureMode="upper",this.facingMode="user",this.recordAudio=!0,this.trackHands=!1,this.voiceLipSyncBoost=!0,this.detectCameraTongue=!0,this.smoothing=.55,this.countdownSec=3,this.slateName="Scene 01",this.nextTakeNum=1,this.cameraActive=!1,this.cameraStarting=!1,this.cameraStatus="",this.isCountdown=!1,this.isRecording=!1,this._countdownTimer=null,this.lastArkitScores=null,this.manualTongue={out:0,lockedOut:0,x:0,y:0},this.takes=[],this.selectedTakeId=null,this.filterFavorites=!1,this.searchQuery="",this.playing=!1,this.loopPlayback=!0,this.audioMuted=!1,this.playheadSec=0,this._playStartMs=0,this._playStartOffset=0,this._tmpRot=new Float32Array(t.numControlJoints*3),this._tmpTrans=new Float32Array(3),this._tmpExpr=new Float32Array(68),this.mountEl=null,this.elPipWrap=document.getElementById("mocap-pip"),this.elPipVideo=document.getElementById("mocap-video"),this.elPipRecBadge=document.getElementById("mocap-rec-badge"),this.elCountdownOverlay=document.getElementById("mocap-countdown"),this.elTakeExportModal=document.getElementById("take-export-modal"),this._wireGlobalElements(),this.refreshTakes()}_wireGlobalElements(){const t=document.getElementById("btn-pip-flip");t&&t.addEventListener("click",async()=>{this.facingMode=this.facingMode==="user"?"environment":"user",this.cameraActive&&await this.startCamera(),this.render()});const e=document.getElementById("btn-close-take-export");e&&e.addEventListener("click",()=>{this.elTakeExportModal.hidden=!0}),this.elTakeExportModal&&this.elTakeExportModal.addEventListener("click",s=>{s.target===this.elTakeExportModal&&(this.elTakeExportModal.hidden=!0)});const n=(s,r)=>{const a=document.getElementById(s);a&&a.addEventListener("click",r)};n("btn-take-export-zip",()=>this._runTakeExport("zip",!1)),n("btn-take-share-zip",()=>this._runTakeExport("zip",!0)),n("btn-take-export-glb",()=>this._runTakeExport("glb",!1)),n("btn-take-export-bvh",()=>this._runTakeExport("bvh",!1)),n("btn-take-export-wav",()=>this._runTakeExport("wav",!1)),n("btn-take-export-json",()=>this._runTakeExport("json",!1)),n("btn-take-export-csv",()=>this._runTakeExport("csv",!1))}async ensureExpressionsLoaded(){return this.exprPack?this.exprPack:(this.exprLoading||(this.exprLoading=r0("./assets/gnm_openxr_expr.bin.gz").then(t=>(this.exprPack=t,this.solver.setExpressionPack(t),t)).catch(t=>{throw this.exprLoading=null,t})),this.exprLoading)}async refreshTakes(){this.takes=await this.store.list();const t=this.takes.filter(e=>e.slate===this.slateName);this.nextTakeNum=t.reduce((e,n)=>Math.max(e,n.takeNumber||0),0)+1,this.selectedTakeId&&!this.takes.some(e=>e.id===this.selectedTakeId)&&(this.selectedTakeId=this.takes[0]?.id||null),!this.selectedTakeId&&this.takes.length>0&&(this.selectedTakeId=this.takes[0].id),this.render()}getSelectedTake(){return this.takes.find(t=>t.id===this.selectedTakeId)||null}isControllingPose(){return this.cameraActive||this.playing||this.isRecording}async _applyManualTonguePreview(){if(!(this.cameraActive||this.playing))try{const e=(await this.ensureExpressionsLoaded()).nameToIndex;this._tmpExpr.fill(0);const n=this.retargeter.faceConfig,s=n.tongueGain*Math.max(.75,n.gain*.75),r=this.manualTongue,a=(l,h)=>{const u=e[l];u!==void 0&&h>.005&&(this._tmpExpr[u]=Math.min(3,h*s))};a("tongue_out",r.out),r.x<0&&a("tongue_right",-r.x),r.x>0&&a("tongue_left",r.x),r.y<0&&a("tongue_up",-r.y),r.y>0&&a("tongue_down",r.y);const o=e.tongue_out,c=e.jaw_drop;o!==void 0&&c!==void 0&&this._tmpExpr[o]>.1&&(this._tmpExpr[c]=Math.min(1.15,this._tmpExpr[o]*.55)),this.evaluateFrame(null,this._tmpExpr,null,0)}catch{}}tick(t){if(this.cameraActive){const e=this.facingMode==="user",n=this.tracker.detectFrame(this.captureMode,this.trackHands,{detectCameraTongue:this.detectCameraTongue,mirrorCamera:e});if(n){n.arkitScores&&(this.lastArkitScores=n.arkitScores);const s=this.voice.getSpeechFormants(),r=this.retargeter.processFrame({timeSec:t,mode:this.captureMode,mirrorCamera:e,poseWorldLandmarks:n.poseWorldLandmarks,poseImageLandmarks:n.poseImageLandmarks,faceMatrix4:n.faceMatrix4,arkitScores:n.arkitScores,handLandmarks:n.handLandmarks,voiceLevel:this.voice.level,voiceFormants:s,voiceLipSyncBoost:this.voiceLipSyncBoost,cameraTongue:n.cameraTongue,manualTongue:this.manualTongue});this.evaluateFrame(r.rotations,r.expressions,r.translation,r.pupilDilation),this.isRecording&&(this.recorder.pushFrame(r.rotations,r.translation,r.expressions,r.pupilDilation),this._updateLiveRecordingUI())}this._updateVuMeterUI();return}if(this.playing){const e=this.getSelectedTake();if(!e){this.stopPlayback();return}const n=e.trimInSec||0,s=e.trimOutSec??e.durationSec;let r;if(e.hasAudio&&!this.audioMuted&&this.audioPlayer.playing?r=this.audioPlayer.getCurrentTime():r=this._playStartOffset+(performance.now()-this._playStartMs)*.001,r>=s)if(this.loopPlayback)this.playheadSec=n,this._playStartOffset=n,this._playStartMs=performance.now(),e.hasAudio&&!this.audioMuted&&this.audioPlayer.play(n,s-n).catch(()=>{}),r=n;else{this.playheadSec=s,this.stopPlayback(),this._renderTakeFrame(e,s),this._updatePlaybackScrubberUI();return}this.playheadSec=r,this._renderTakeFrame(e,r),this._updatePlaybackScrubberUI()}}clearManualTongue(){this.manualTongue.out=0,this.manualTongue.lockedOut=0,this.manualTongue.x=0,this.manualTongue.y=0}_renderTakeFrame(t,e){const n=Fh(t,e,this._tmpRot,this._tmpTrans,this._tmpExpr);this.evaluateFrame(this._tmpRot,this._tmpExpr,this._tmpTrans,n)}async startCamera(){if(!this.cameraStarting){this.recordAudio&&this.voice.unlock(),this.stopPlayback(),this.cameraStarting=!0,this.cameraStatus="Loading facial expressions & camera...",this.render();try{await this.ensureExpressionsLoaded(),this.cameraStatus="Requesting camera & mic access...",this.render();const t=await this.tracker.startCamera(this.elPipVideo,{facingMode:this.facingMode,withAudio:this.recordAudio});this.recordAudio?await this.voice.attachStream(t)||this.showToast("Camera started (microphone unavailable — video-only)"):this.voice.detach(),await this.tracker.ensureModels(this.captureMode,this.trackHands,e=>{this.cameraStatus=e,this.render()}),this.retargeter.reset(),this.retargeter.setSmoothing(this.smoothing),this.cameraActive=!0,this.cameraStatus="",this.elPipWrap&&(this.elPipWrap.hidden=!1,this.elPipVideo.classList.toggle("mirrored",this.facingMode==="user")),this.onPoseOverrideChange&&this.onPoseOverrideChange(!0),this.showToast(this.voice.hasMic?"Live mocap + voice active":"Live mocap active")}catch(t){console.error(t),this.cameraStatus="",this._teardownCameraHardware(),this.showToast(`Camera error: ${t.message||"Permission denied"}`)}finally{this.cameraStarting=!1,this.render()}}}_teardownCameraHardware(){this._cancelCountdown(),this.cameraActive=!1,this.lastArkitScores=null,this.clearManualTongue(),this.tracker.stopCamera(),this.voice.detach(),this.elPipWrap&&(this.elPipWrap.hidden=!0),this.elPipRecBadge&&(this.elPipRecBadge.hidden=!0),this.onPoseOverrideChange&&this.onPoseOverrideChange(!1)}async stopCamera(){if(this.isRecording){await this.stopRecording({teardownCamera:!0});return}this._teardownCameraHardware(),this.render()}_cancelCountdown(){this._countdownTimer&&(clearInterval(this._countdownTimer),this._countdownTimer=null),this.isCountdown=!1,this.elCountdownOverlay&&(this.elCountdownOverlay.hidden=!0)}async toggleRecord(){if(this.isRecording){await this.stopRecording({teardownCamera:!0});return}if(this.isCountdown){this._cancelCountdown(),this.render();return}if(this.recordAudio&&this.voice.unlock(),!(!this.cameraActive&&(await this.startCamera(),!this.cameraActive)))if(this.countdownSec>0){this.isCountdown=!0;let t=this.countdownSec;this.elCountdownOverlay&&(this.elCountdownOverlay.textContent=String(t),this.elCountdownOverlay.hidden=!1),this.render(),this._countdownTimer=setInterval(()=>{t-=1,t<=0?(this._cancelCountdown(),this._beginRecordingNow()):this.elCountdownOverlay&&(this.elCountdownOverlay.textContent=String(t))},1e3)}else this._beginRecordingNow()}_beginRecordingNow(){this.isRecording=!0,this.recorder.start(),this.recordAudio&&this.voice.hasMic&&this.voice.startRecording(),this.elPipRecBadge&&(this.elPipRecBadge.hidden=!1),this.render()}async stopRecording({teardownCamera:t=!0}={}){if(!this.isRecording)return;this.isRecording=!1,this.elPipRecBadge&&(this.elPipRecBadge.hidden=!0);const e=this.recordAudio&&this.voice.hasMic?this.voice.stopRecording():null,n=this.recorder.stop({slate:this.slateName,takeNumber:this.nextTakeNum,mode:this.captureMode},e);t&&this._teardownCameraHardware();try{await this.store.save(n),this.selectedTakeId=n.id,this.playheadSec=0,await this.refreshTakes(),this.subView="takes",await this.selectTake(n.id),this.showToast(`Saved ${n.name} (${n.durationSec.toFixed(1)}s)`)}catch(s){console.error(s),this.showToast(`Could not save take: ${s.message||"Storage error"}`)}}async createDemoTake(){this.audioPlayer.unlock();try{await this.ensureExpressionsLoaded();const t=b0(this.solver,this.exprPack,this.nextTakeNum);await this.store.save(t),await this.refreshTakes(),this.subView="takes",await this.selectTake(t.id),await this.startPlayback(),this.showToast(`Created ${t.name} — playing with synced audio`)}catch(t){console.error(t),this.showToast(`Failed to create test take: ${t.message||"Network error"}`)}}async selectTake(t){this.stopPlayback(),this.selectedTakeId=t;const e=this.getSelectedTake();if(e)try{await this.ensureExpressionsLoaded(),this.playheadSec=e.trimInSec||0,e.hasAudio&&e.audioWav&&await this.audioPlayer.loadWavBuffer(e.audioWav).catch(()=>{}),this._renderTakeFrame(e,this.playheadSec)}catch(n){console.error(n),this.showToast("Could not load facial expression data")}this.render()}async startPlayback(){const t=this.getSelectedTake();if(!t)return;this.audioPlayer.unlock(),this.cameraActive&&await this.stopCamera();try{await this.ensureExpressionsLoaded()}catch(s){console.error(s),this.showToast("Could not load expression pack for playback");return}const e=t.trimInSec||0,n=t.trimOutSec??t.durationSec;(this.playheadSec<e||this.playheadSec>=n-.03)&&(this.playheadSec=e),this._playStartOffset=this.playheadSec,this._playStartMs=performance.now(),this.playing=!0,t.hasAudio&&!this.audioMuted&&t.audioWav&&(this.audioPlayer.buffer||await this.audioPlayer.loadWavBuffer(t.audioWav).catch(()=>{}),this.audioPlayer.play(this.playheadSec,n-this.playheadSec).catch(()=>{})),this.onPoseOverrideChange&&this.onPoseOverrideChange(!0),this.render()}stopPlayback(){this.playing&&(this.playing=!1,this.audioPlayer.stop(),!this.cameraActive&&this.onPoseOverrideChange&&this.onPoseOverrideChange(!1),this.render())}scrubTake(t){const e=this.getSelectedTake();e&&(this.playing&&this.stopPlayback(),this.playheadSec=Math.max(0,Math.min(e.durationSec,t)),this._renderTakeFrame(e,this.playheadSec),this._updatePlaybackScrubberUI())}_updateVuMeterUI(){if(!this.mountEl)return;const t=this.mountEl.querySelector("#mocap-vu-fill");t&&(t.style.width=`${Math.round(this.voice.level*100)}%`)}_updateLiveRecordingUI(){if(!this.mountEl)return;const t=this.mountEl.querySelector("#btn-rec-label");t&&(t.textContent=`STOP · ${ai(this.recorder.getElapsedSec())}`)}_updatePlaybackScrubberUI(){if(!this.mountEl)return;const t=this.getSelectedTake();if(!t)return;const e=this.mountEl.querySelector("#take-scrubber"),n=this.mountEl.querySelector("#take-timecode");e&&(e.value=String(this.playheadSec)),n&&(n.textContent=`${ai(this.playheadSec)} / ${ai(t.durationSec)} · ${t.fps}fps`)}openTakeExportModal(){const t=this.getSelectedTake();if(!t||!this.elTakeExportModal)return;this.stopPlayback();const e=t.trimInSec||0,n=t.trimOutSec??t.durationSec,s=Math.max(.05,n-e),r=Math.max(2,Math.round(s*(t.fps||30))+1),a=document.getElementById("take-export-title"),o=document.getElementById("take-export-summary"),c=document.getElementById("btn-take-export-wav"),l=document.getElementById("btn-take-share-zip");a&&(a.textContent=`Export "${t.name}"`),o&&(o.textContent=`Trim ${ai(e)}–${ai(n)} (${s.toFixed(2)}s · ${r} frames${t.hasAudio?" · WAV voice":""})`),c&&(c.disabled=!t.hasAudio),l&&(l.hidden=!al()),this.elTakeExportModal.hidden=!1}async _runTakeExport(t,e){const n=this.getSelectedTake();if(n)try{await this.ensureExpressionsLoaded();const s=this.getState(),r=j0(n.name);this.showToast(`Building ${t.toUpperCase()} export...`),await new Promise(l=>setTimeout(l,20));let a=null,o="";if(t==="zip"){const l=$0(this.solver,this.exprPack,s,n);a=l.blob,o=l.filename}else if(t==="glb")a=Hh(this.solver,this.exprPack,s,n).blob,o=`${r}.glb`;else if(t==="bvh")a=Wh(this.solver,s,n).blob,o=`${r}.bvh`;else if(t==="wav"){const l=qh(n);if(!l){this.showToast("This take has no recorded voice audio");return}a=l.blob,o=`${r}.wav`}else t==="json"?(a=Xh(this.solver,this.exprPack,s,n).blob,o=`${r}_gnm.json`):t==="csv"&&(a=$h(this.exprPack,n).blob,o=`${r}_face.csv`);if(!a)return;if(await ol(a,o,{preferShare:e})!=="cancelled"){const l=(a.size/1048576).toFixed(2);this.showToast(`Exported ${o} (${l} MB)`),this.elTakeExportModal&&(this.elTakeExportModal.hidden=!0)}}catch(s){console.error(s),this.showToast(`Export failed: ${s.message||"Unknown error"}`)}}mount(t){this.mountEl=t,this.render()}unmount(){this.mountEl=null}render(){if(!this.mountEl)return;const t=this.mountEl;t.innerHTML="";const e=document.createElement("div");e.className="mode-switch-row",e.innerHTML=`
      <button type="button" class="mode-switch-btn${this.subView==="capture"?" active":""}" data-mocap-sub="capture">Live Capture</button>
      <button type="button" class="mode-switch-btn${this.subView==="takes"?" active":""}" data-mocap-sub="takes">Takes (${this.takes.length})</button>
    `,e.querySelectorAll("[data-mocap-sub]").forEach(n=>{n.addEventListener("click",()=>{this.subView=n.dataset.mocapSub,this.render()})}),t.appendChild(e),this.subView==="capture"?this._renderCaptureView(t):this._renderTakesView(t)}_renderCaptureView(t){const e=document.createElement("div");e.className="panel-section";const n=document.createElement("div");n.className="mocap-transport-row";const s=document.createElement("button");s.type="button",s.id="btn-mocap-camera",s.className=this.cameraActive?"secondary-btn":"primary-btn",s.disabled=this.cameraStarting,s.textContent=this.cameraStarting?"Starting...":this.cameraActive?"Stop Camera":"Start Camera",s.addEventListener("click",()=>{this.cameraActive?this.stopCamera():this.startCamera()});const r=document.createElement("button");if(r.type="button",r.id="btn-mocap-record",r.className=`rec-btn${this.isRecording?" recording":""}`,r.innerHTML=`<span class="rec-dot"></span><span id="btn-rec-label">${this.isRecording?`STOP · ${ai(this.recorder.getElapsedSec())}`:this.isCountdown?"Cancel":"REC Take"}</span>`,r.addEventListener("click",()=>this.toggleRecord()),n.append(s,r),e.appendChild(n),this.cameraStatus){const z=document.createElement("div");z.className="sculpt-hint",z.style.marginTop="8px",z.textContent=this.cameraStatus,e.appendChild(z)}const a=document.createElement("div");a.className="vu-row";const o=this.recordAudio?this.cameraActive&&!this.voice.hasMic?"NO MIC":"WAV ON":"MUTED";a.innerHTML=`
      <span class="vu-label">Mic</span>
      <div class="vu-track"><div id="mocap-vu-fill" class="vu-fill" style="width:${Math.round(this.voice.level*100)}%"></div></div>
      <span class="vu-tag">${o}</span>
    `,e.appendChild(a),t.appendChild(e);const c=document.createElement("div");c.className="panel-section",c.innerHTML=`<div class="section-head"><span class="section-title">Slate & Countdown</span><span class="slider-code">Next: Take ${String(this.nextTakeNum).padStart(2,"0")}</span></div>`;const l=document.createElement("div");l.className="slate-row";const h=document.createElement("input");h.type="text",h.className="text-input",h.value=this.slateName,h.placeholder="Slate / Scene name",h.addEventListener("change",()=>{this.slateName=h.value.trim()||"Scene 01",this.refreshTakes()});const u=document.createElement("div");u.className="segmented-pose",[0,3,5].forEach(z=>{const nt=document.createElement("button");nt.type="button",nt.className=`seg-btn${this.countdownSec===z?" active":""}`,nt.textContent=z===0?"0s":`${z}s`,nt.title=z===0?"Instant record":`${z}-second countdown`,nt.addEventListener("click",()=>{this.countdownSec=z,this.render()}),u.appendChild(nt)}),l.append(h,u),c.appendChild(l),t.appendChild(c);const d=document.createElement("div");d.className="panel-section",d.innerHTML='<div class="section-head"><span class="section-title">Tracking Mode</span></div>';const p=document.createElement("div");p.className="sym-actions-grid",[["upper","Upper + Face"],["full","Full Body"],["face","Face Only"]].forEach(([z,nt])=>{const Mt=document.createElement("button");Mt.type="button",Mt.className=`sym-action-btn${this.captureMode===z?" active-chip":""}`,Mt.textContent=nt,Mt.addEventListener("click",async()=>{this.captureMode=z,this.retargeter.reset(),this.cameraActive&&await this.tracker.ensureModels(this.captureMode,this.trackHands),this.render()}),p.appendChild(Mt)}),d.appendChild(p);const m=(z,nt,Mt,lt,At)=>{const Ct=document.createElement("label");Ct.className="inline-toggle-card",Ct.style.marginTop="8px",Ct.innerHTML=`
        <div><div class="toggle-title">${nt}</div><div class="toggle-desc">${Mt}</div></div>
        <input type="checkbox" class="switch-input" ${lt?"checked":""} />
      `,Ct.querySelector("input").addEventListener("change",mt=>At(mt.target.checked)),z.appendChild(Ct)},_=(z,nt,Mt,lt,At,Ct,mt,Ft)=>{const Nt=document.createElement("div");Nt.className="slider-row",Nt.style.marginTop="8px";const _t=(lt-At)/(Ct-At)*100;Nt.innerHTML=`
        <div class="slider-meta">
          <div class="slider-label-wrap"><span class="slider-label">${Mt}</span></div>
          <span class="slider-val">${lt.toFixed(2)}×</span>
        </div>
        <div class="slider-track-wrap">
          <div class="slider-rail"></div>
          <div class="slider-fill" style="left:0%;width:${_t}%"></div>
          <input id="${nt}" class="sculpt-range" type="range" min="${At}" max="${Ct}" step="${mt}" value="${lt}" aria-label="${Mt}" />
        </div>
      `;const kt=Nt.querySelector("input"),I=Nt.querySelector(".slider-val"),xe=Nt.querySelector(".slider-fill");kt.addEventListener("input",()=>{const Qt=parseFloat(kt.value);I.textContent=`${Qt.toFixed(2)}×`,xe.style.width=`${(Qt-At)/(Ct-At)*100}%`,Ft(Qt)}),z.appendChild(Nt)},g=this.retargeter.faceConfig,f=document.createElement("div");f.className="panel-section";const M=this.retargeter.hasNeutralCalibration();f.innerHTML=`<div class="section-head"><span class="section-title">Expressive Face & Calibration</span><span id="cal-status-badge" class="slider-code">${M?"Calibrated":"Default"}</span></div>`;const b=document.createElement("div");b.className="cal-btn-row";const w=document.createElement("button");w.type="button",w.id="btn-calibrate-neutral",w.className=`sym-action-btn${M?" active-chip":""}`,w.textContent=M?"Re-Zero My Face":"Zero My Face (Neutral)",w.addEventListener("click",()=>{if(!this.lastArkitScores){this.showToast("Start Camera first and look straight ahead to calibrate");return}this.retargeter.calibrateNeutral(this.lastArkitScores),this.showToast("Neutral face calibrated — resting bias removed"),this.render()});const v=document.createElement("button");v.type="button",v.id="btn-clear-cal",v.className="sym-action-btn",v.textContent="Clear Cal",v.disabled=!M,v.addEventListener("click",()=>{this.retargeter.clearNeutralCalibration(),this.showToast("Cleared neutral face calibration"),this.render()}),b.append(w,v),f.appendChild(b),_(f,"mocap-gain-inp","Expressiveness (Global Gain)",g.gain,.5,3,.05,z=>{this.retargeter.setFaceConfig({gain:z}),!this.cameraActive&&!this.playing&&this.manualTongue.out>.01&&this._applyManualTonguePreview()}),m(f,"Punchy Expressive Curve","Lifts subtle brow/mouth moves for hyper-unreal read",g.punchyCurve,z=>{this.retargeter.setFaceConfig({punchyCurve:z})}),m(f,"Wink & Asymmetry Boost","Sharpens single-eye winks, smirks, and one-brow raises",g.winkBoost>.01,z=>{this.retargeter.setFaceConfig({winkBoost:z?.7:0})}),m(f,"Camera Tongue Detector","Reads inner-mouth pixels when jaw opens to drive tongue",this.detectCameraTongue,z=>{this.detectCameraTongue=z}),m(f,"Speech-Formant Audio Lip-Sync","FFT vowel & sibilant bands drive jaw, lips & tongue",this.voiceLipSyncBoost&&g.formantLipSync,z=>{this.voiceLipSyncBoost=z,this.retargeter.setFaceConfig({formantLipSync:z})});const T=document.createElement("details");T.className="pca-details",T.style.marginTop="10px",T.innerHTML="<summary>Per-Region Gains & Secondary Life</summary>",_(T,"gain-brow-inp","Brows Gain",g.browGain,.5,3,.05,z=>{this.retargeter.setFaceConfig({browGain:z})}),_(T,"gain-eye-inp","Eyes & Lids Gain",g.eyeGain,.5,3,.05,z=>{this.retargeter.setFaceConfig({eyeGain:z})}),_(T,"gain-mouth-inp","Mouth & Cheeks Gain",g.mouthGain,.5,3,.05,z=>{this.retargeter.setFaceConfig({mouthGain:z})}),_(T,"gain-jaw-inp","Jaw Gain",g.jawGain,.5,3,.05,z=>{this.retargeter.setFaceConfig({jawGain:z})}),_(T,"gain-tongue-inp","Tongue Gain",g.tongueGain,.5,3,.05,z=>{this.retargeter.setFaceConfig({tongueGain:z}),!this.cameraActive&&!this.playing&&this.manualTongue.out>.01&&this._applyManualTonguePreview()}),m(T,"Blink Snap (12 Hz)","Fast eye-blink filter prevents sluggish half-blinks",g.blinkSnap,z=>{this.retargeter.setFaceConfig({blinkSnap:z})}),m(T,"Eyelid-Follows-Gaze","Upper & lower lids track vertical eye look naturally",g.eyelidFollowGaze,z=>{this.retargeter.setFaceConfig({eyelidFollowGaze:z})}),m(T,"Dynamic Pupil Dilation","Dilates GNM pupils on wide-eye surprise & voice peaks",g.pupilDilation,z=>{this.retargeter.setFaceConfig({pupilDilation:z})}),f.appendChild(T),t.appendChild(f);const A=document.createElement("div");A.className="panel-section",A.innerHTML='<div class="section-head"><span class="section-title">Tongue Touch Pad</span><span class="slider-code">Drag XY · Live Puppet</span></div>';const C=document.createElement("div");C.className="tongue-pad-layout";const x=document.createElement("div");x.id="mocap-tongue-pad",x.className="tongue-pad",x.setAttribute("role","slider"),x.setAttribute("aria-label","Tongue XY touch pad"),x.innerHTML=`
      <div class="tongue-pad-cross-h"></div>
      <div class="tongue-pad-cross-v"></div>
      <span class="tongue-pad-lbl top">UP</span>
      <span class="tongue-pad-lbl bot">DN</span>
      <span class="tongue-pad-lbl lft">L</span>
      <span class="tongue-pad-lbl rgt">R</span>
      <div id="mocap-tongue-puck" class="tongue-puck"></div>
    `;const S=x.querySelector("#mocap-tongue-puck"),L=()=>{S.style.left=`${50+this.manualTongue.x*42}%`,S.style.top=`${50+this.manualTongue.y*42}%`,x.classList.toggle("active",this.manualTongue.out>.05)};L();let F=null;const N=z=>{const nt=x.getBoundingClientRect(),Mt=Math.max(-1,Math.min(1,(z.clientX-nt.left)/nt.width*2-1)),lt=Math.max(-1,Math.min(1,(z.clientY-nt.top)/nt.height*2-1));this.manualTongue.x=Mt,this.manualTongue.y=lt,this.manualTongue.out=Math.max(this.manualTongue.lockedOut,.95),L(),this._applyManualTonguePreview()};x.addEventListener("pointerdown",z=>{z.preventDefault(),F=z.pointerId,x.setPointerCapture(z.pointerId),N(z)}),x.addEventListener("pointermove",z=>{z.pointerId===F&&N(z)});const O=z=>{z.pointerId===F&&(F=null,this.manualTongue.x=0,this.manualTongue.y=0,this.manualTongue.out=this.manualTongue.lockedOut,L(),this._applyManualTonguePreview())};x.addEventListener("pointerup",O),x.addEventListener("pointercancel",O);const U=document.createElement("div");U.className="tongue-pad-side";const D=document.createElement("div");D.className="slider-row";const R=this.manualTongue.lockedOut/1.5*100;D.innerHTML=`
      <div class="slider-meta">
        <div class="slider-label-wrap"><span class="slider-label">Hold Tongue Out</span></div>
        <span id="tongue-out-val" class="slider-val">${Math.round(this.manualTongue.lockedOut*100)}%</span>
      </div>
      <div class="slider-track-wrap">
        <div class="slider-rail"></div>
        <div id="tongue-out-fill" class="slider-fill" style="left:0%;width:${R}%"></div>
        <input id="mocap-tongue-out" class="sculpt-range" type="range" min="0" max="1.5" step="0.05" value="${this.manualTongue.lockedOut}" aria-label="Hold tongue out" />
      </div>
    `;const B=D.querySelector("#mocap-tongue-out"),W=D.querySelector("#tongue-out-val"),q=D.querySelector("#tongue-out-fill");B.addEventListener("input",()=>{const z=parseFloat(B.value);this.manualTongue.lockedOut=z,this.manualTongue.out=z,W.textContent=`${Math.round(z*100)}%`,q.style.width=`${z/1.5*100}%`,L(),this._applyManualTonguePreview()});const K=document.createElement("div");K.className="cal-btn-row";const st=document.createElement("button");st.type="button",st.id="btn-tongue-stick",st.className=`sym-action-btn${this.manualTongue.lockedOut>=.8?" active-chip":""}`,st.textContent=this.manualTongue.lockedOut>=.8?"Retract":"Stick Out",st.addEventListener("click",()=>{const z=this.manualTongue.lockedOut>=.8?0:1.05;this.manualTongue.lockedOut=z,this.manualTongue.out=z,this.manualTongue.x=0,this.manualTongue.y=0,B.value=String(z),W.textContent=`${Math.round(z*100)}%`,q.style.width=`${z/1.5*100}%`,st.textContent=z>=.8?"Retract":"Stick Out",st.classList.toggle("active-chip",z>=.8),L(),this._applyManualTonguePreview()});const dt=document.createElement("button");dt.type="button",dt.className="sym-action-btn",dt.textContent="Frame Face",dt.addEventListener("click",()=>{this.viewport.frameCamera("head","front",!1)}),K.append(st,dt),U.append(D,K),C.append(x,U),A.appendChild(C),t.appendChild(A),m(d,"Record Synced Voice (.WAV)","Captures uncompressed PCM audio with your take",this.recordAudio,async z=>{this.recordAudio=z,this.cameraActive&&await this.startCamera(),this.render()}),m(d,"Use Rear Camera (Tripod)","Switches to back lens without selfie mirroring",this.facingMode==="environment",async z=>{this.facingMode=z?"environment":"user",this.cameraActive&&await this.startCamera(),this.render()}),m(d,"Track Finger Curls (Hands)","Adds MediaPipe hand tracking (heavier on older phones)",this.trackHands,async z=>{this.trackHands=z,this.cameraActive&&z&&await this.tracker.ensureModels(this.captureMode,!0)});const yt=document.createElement("div");yt.className="slider-row",yt.style.marginTop="10px",yt.innerHTML=`
      <div class="slider-meta">
        <div class="slider-label-wrap"><span class="slider-label">1-Euro Mocap Smoothing</span></div>
        <span id="mocap-sm-val" class="slider-val">${Math.round(this.smoothing*100)}%</span>
      </div>
      <div class="slider-track-wrap">
        <div class="slider-rail"></div>
        <div id="mocap-sm-fill" class="slider-fill" style="left:0%;width:${this.smoothing*100}%"></div>
        <input id="mocap-sm-inp" class="sculpt-range" type="range" min="0" max="1" step="0.05" value="${this.smoothing}" aria-label="Mocap smoothing" />
      </div>
    `;const Et=yt.querySelector("#mocap-sm-inp");Et.addEventListener("input",()=>{this.smoothing=parseFloat(Et.value),this.retargeter.setSmoothing(this.smoothing),yt.querySelector("#mocap-sm-val").textContent=`${Math.round(this.smoothing*100)}%`,yt.querySelector("#mocap-sm-fill").style.width=`${this.smoothing*100}%`}),d.appendChild(yt);const Y=document.createElement("button");Y.type="button",Y.id="btn-create-demo-take",Y.className="ghost-btn btn-lg",Y.style.marginTop="12px",Y.textContent="Generate 4s Test Take (Body + Face + Tongue + Audio)",Y.addEventListener("click",()=>this.createDemoTake()),d.appendChild(Y),t.appendChild(d)}_renderTakesView(t){const e=this.getSelectedTake();if(e){const c=document.createElement("div");c.className="panel-section take-deck";const l=document.createElement("div");l.className="take-deck-top";const h=document.createElement("button");h.type="button",h.id="btn-take-play",h.className="primary-btn",h.textContent=this.playing?"Pause":"Play",h.addEventListener("click",()=>{this.playing?this.stopPlayback():this.startPlayback()});const u=document.createElement("span");u.id="take-timecode",u.className="metrics-readout",u.textContent=`${ai(this.playheadSec)} / ${ai(e.durationSec)} · ${e.fps}fps`;const d=document.createElement("button");d.type="button",d.className="tool-btn tool-btn-text",d.setAttribute("aria-pressed",String(!this.audioMuted&&e.hasAudio)),d.textContent=e.hasAudio?this.audioMuted?"Muted":"Audio":"No Mic",d.disabled=!e.hasAudio,d.addEventListener("click",()=>{this.audioMuted=!this.audioMuted,this.audioMuted&&this.audioPlayer.stop(),this.render()});const p=document.createElement("button");p.type="button",p.id="btn-open-take-export",p.className="primary-btn",p.textContent="Export Take",p.addEventListener("click",()=>this.openTakeExportModal()),l.append(h,u,d,p),c.appendChild(l);const m=e.trimInSec||0,_=e.trimOutSec??e.durationSec,g=Math.max(.05,e.durationSec),f=m/g*100,M=_/g*100,b=document.createElement("div");b.className="slider-track-wrap",b.style.margin="8px 0 4px",b.innerHTML=`
        <div class="slider-rail"></div>
        <div class="slider-fill" style="left:${f}%;width:${Math.max(1,M-f)}%"></div>
        <input id="take-scrubber" class="sculpt-range" type="range" min="0" max="${g}" step="0.01" value="${this.playheadSec}" aria-label="Take timeline scrubber" />
      `;const w=b.querySelector("#take-scrubber");w.addEventListener("input",()=>{this.scrubTake(parseFloat(w.value))}),c.appendChild(b);const v=document.createElement("div");v.className="sym-actions-grid";const T=document.createElement("button");T.type="button",T.id="btn-trim-in",T.className="sym-action-btn",T.textContent=`Set In (${m.toFixed(1)}s)`,T.addEventListener("click",async()=>{const R=Math.min(this.playheadSec,(e.trimOutSec??g)-.1);await this.store.updateMeta(e.id,{trimInSec:Math.max(0,R)}),await this.refreshTakes()});const A=document.createElement("button");A.type="button",A.id="btn-trim-out",A.className="sym-action-btn",A.textContent=`Set Out (${_.toFixed(1)}s)`,A.addEventListener("click",async()=>{const R=Math.max(this.playheadSec,(e.trimInSec||0)+.1);await this.store.updateMeta(e.id,{trimOutSec:Math.min(g,R)}),await this.refreshTakes()});const C=document.createElement("button");C.type="button",C.className="sym-action-btn",C.textContent="Full Range",C.addEventListener("click",async()=>{await this.store.updateMeta(e.id,{trimInSec:0,trimOutSec:g}),await this.refreshTakes()}),v.append(T,A,C),c.appendChild(v);const x=document.createElement("details");x.className="pca-details",x.style.marginTop="10px",x.innerHTML="<summary>Take Details, Tags & Actions</summary>";const S=document.createElement("input");S.type="text",S.className="text-input",S.value=e.name,S.style.marginBottom="8px",S.addEventListener("change",async()=>{const R=S.value.trim();R&&(await this.store.updateMeta(e.id,{name:R}),await this.refreshTakes())}),x.appendChild(S);const L=document.createElement("div");L.className="tag-chip-row",q0.forEach(R=>{const B=(e.tags||[]).includes(R),W=document.createElement("button");W.type="button",W.className=`tag-chip${B?" active":""}`,W.textContent=`#${R}`,W.addEventListener("click",async()=>{const q=new Set(e.tags||[]);q.has(R)?q.delete(R):q.add(R),await this.store.updateMeta(e.id,{tags:Array.from(q)}),await this.refreshTakes()}),L.appendChild(W)}),x.appendChild(L);const F=document.createElement("input");F.type="text",F.className="text-input",F.placeholder="Director notes for this take...",F.value=e.notes||"",F.style.margin="8px 0",F.addEventListener("change",async()=>{await this.store.updateMeta(e.id,{notes:F.value}),await this.refreshTakes()}),x.appendChild(F);const N=document.createElement("div");N.className="sym-actions-grid";const O=document.createElement("button");O.type="button",O.className=`sym-action-btn${e.favorite?" active-chip":""}`,O.textContent=e.favorite?"★ Starred":"☆ Star",O.addEventListener("click",async()=>{await this.store.updateMeta(e.id,{favorite:!e.favorite}),await this.refreshTakes()});const U=document.createElement("button");U.type="button",U.className="sym-action-btn",U.textContent="Duplicate",U.addEventListener("click",async()=>{const R=await this.store.duplicate(e.id);R&&(this.selectedTakeId=R.id,await this.refreshTakes(),this.showToast(`Duplicated "${e.name}"`))});const D=document.createElement("button");D.type="button",D.className="sym-action-btn",D.style.color="#f38b82",D.textContent="Delete",D.addEventListener("click",async()=>{this.stopPlayback(),await this.store.remove(e.id),this.selectedTakeId=null,await this.refreshTakes(),this.showToast("Deleted take")}),N.append(O,U,D),x.appendChild(N),c.appendChild(x),t.appendChild(c)}const n=document.createElement("div");n.className="panel-section";const s=document.createElement("div");s.className="save-form",s.style.marginBottom="10px";const r=document.createElement("input");r.type="text",r.className="text-input",r.placeholder="Filter takes by name, slate, tag...",r.value=this.searchQuery,r.addEventListener("input",()=>{this.searchQuery=r.value,this._renderTakeItems(o)});const a=document.createElement("button");a.type="button",a.className="tool-btn tool-btn-text",a.style.height="40px",a.style.padding="0 12px",a.setAttribute("aria-pressed",String(this.filterFavorites)),a.textContent="★ Only",a.addEventListener("click",()=>{this.filterFavorites=!this.filterFavorites,a.setAttribute("aria-pressed",String(this.filterFavorites)),this._renderTakeItems(o)}),s.append(r,a),n.appendChild(s);const o=document.createElement("div");o.className="saves-list",o.style.maxHeight="none",this._renderTakeItems(o),n.appendChild(o),t.appendChild(n)}_renderTakeItems(t){t.innerHTML="";const e=this.searchQuery.trim().toLowerCase(),n=this.takes.filter(s=>this.filterFavorites&&!s.favorite?!1:e?`${s.name} ${s.slate} ${(s.tags||[]).join(" ")} ${s.notes||""}`.toLowerCase().includes(e):!0);if(n.length===0){t.innerHTML=`<div class="save-empty">${this.takes.length===0?"No takes yet. Switch to Live Capture to record or generate a 4s Test Take.":"No takes match this filter."}</div>`;return}for(const s of n){const r=s.id===this.selectedTakeId,a=document.createElement("div");a.className=`save-item${r?" active-take":""}`;const o=document.createElement("div");o.className="save-item-info";const c=(s.trimInSec||0)>.02||(s.trimOutSec??s.durationSec)<s.durationSec-.02?" · Trimmed":"",l=s.tags&&s.tags.length?` · ${s.tags.map(m=>`#${m}`).join(" ")}`:"",h=document.createElement("div");h.className="save-item-name",h.textContent=`${s.favorite?"★ ":""}${s.name}`;const u=document.createElement("div");u.className="save-item-meta",u.textContent=`${s.durationSec.toFixed(1)}s · ${s.fps}fps · ${s.mode}${s.hasAudio?" · WAV":""}${c}${l}`,o.append(h,u),o.addEventListener("click",()=>this.selectTake(s.id));const d=document.createElement("div");d.className="save-item-actions";const p=document.createElement("button");p.type="button",p.className="save-del-btn",p.textContent=s.favorite?"★":"☆",p.style.color=s.favorite?"#f0884e":"",p.addEventListener("click",async m=>{m.stopPropagation(),await this.store.updateMeta(s.id,{favorite:!s.favorite}),await this.refreshTakes()}),d.appendChild(p),a.append(o,d),t.appendChild(a)}}}const J0="./assets/gnm_body_sculpt.bin.gz",jh="diva_gnm_autosave_v2",Yh="diva_gnm_slots_v2",ss=[{id:"front",label:"Front"},{id:"threeQuarter",label:"3/4"},{id:"side",label:"Side"},{id:"back",label:"Back"}],K0=[{id:"grab",name:"Grab",sub:"Silhouette"},{id:"inflate",name:"Inflate",sub:"Volume"},{id:"clay",name:"Clay",sub:"Build/Carve"},{id:"smooth",name:"Smooth",sub:"Relax"}];let wt=null,ce=null,ae=null,ft=jc(),Mn="start",Ye="neutral",oi=1,wi=0;const re={enabled:!1,brush:"grab",radius:.09,strength:.65,invert:!1,protectEyesMouth:!0},Pi=[],Gs=[],Z0=30;let Is=null,Fr=null,tl=0;const ca=new Map,Q0=document.getElementById("viewport-canvas"),Jh=document.getElementById("viewport-stage"),Vc=document.getElementById("loading-overlay"),Gc=document.getElementById("loading-bar"),Hc=document.getElementById("loading-status"),tx=document.getElementById("live-metrics"),qa=document.getElementById("sculpt-drawer"),Te=document.getElementById("drawer-body"),Kh=document.getElementById("btn-pose-apose"),Zh=document.getElementById("btn-pose-tpose"),Qh=document.getElementById("btn-pose-mocap"),tu=document.getElementById("btn-symmetry"),ja=document.getElementById("btn-wireframe"),eu=document.getElementById("btn-vp-sculpt"),el=document.getElementById("btn-unreal-toggle"),nu=document.getElementById("btn-undo"),iu=document.getElementById("btn-redo"),ex=document.getElementById("angle-label"),Ya=document.getElementById("toast"),Ci=document.getElementById("export-modal"),nx=document.getElementById("export-summary"),su=document.getElementById("export-filename"),El=document.getElementById("opt-skin-only"),ix=document.getElementById("opt-include-uvs"),sx=document.getElementById("opt-include-groups"),ps=document.getElementById("opt-export-symmetry"),ru=document.getElementById("btn-share-obj"),yi=document.getElementById("saves-modal"),Wc=document.getElementById("save-slot-name"),Ja=document.getElementById("saves-list"),Nr=document.getElementById("input-import-json");let Xc=null;function Ee(i){Ya.textContent=i,Ya.hidden=!1,clearTimeout(Xc),Xc=setTimeout(()=>{Ya.hidden=!0},2400)}let qr=null,Ii=!1;function Ie(i=!1){let t=null;return wt&&wt.hasSculptDeltas()&&((i||Ii||!qr)&&(qr=wt.cloneSculptDeltas(),Ii=!1),t=qr),{state:js(ft),sculptDeltas:t}}function $c(i){ft=js(i.state),wt&&wt.restoreSculptDeltas(i.sculptDeltas),qr=i.sculptDeltas,Ii=!1}function Ge(i){Pi.push(i),Pi.length>Z0&&Pi.shift(),Gs.length=0,nl()}function nl(){nu.disabled=Pi.length===0,iu.disabled=Gs.length===0}function ha(){try{const i={pose:ft.pose==="mocap"?"apose":ft.pose,symmetry:ft.symmetry,unrealRange:ft.unrealRange,sliders:ft.sliders,sculpt_deltas_f32_b64:wt&&wt.hasSculptDeltas()?sa(wt.sculptDeltas):null};localStorage.setItem(jh,JSON.stringify(i))}catch{}}function rx(){try{const i=localStorage.getItem(jh);if(!i)return null;const t=JSON.parse(i);if(t&&typeof t.sliders=="object")return{state:{pose:t.pose==="tpose"?"tpose":"apose",symmetry:t.symmetry!==void 0?!!t.symmetry:!0,unrealRange:t.unrealRange!==void 0?!!t.unrealRange:!0,sliders:t.sliders||{}},sculptB64:t.sculpt_deltas_f32_b64||null}}catch{}return null}function hi(){const i=!!(ae&&ae.isControllingPose()),t=re.enabled&&ft.pose!=="mocap"&&!i;if(eu.setAttribute("aria-pressed",String(t)),Jh.classList.toggle("sculpt-active",t),ce&&(ce.setSculptEnabled(t),ce.setSculptConfig({brush:re.brush,radius:re.radius,strength:re.strength,invert:re.invert,mirrorX:ft.symmetry,protectEyesMouth:re.protectEyesMouth})),Mn==="sculpt"){Te.querySelectorAll("[data-sculpt-mode]").forEach(s=>{const r=s.dataset.sculptMode==="sculpt";s.classList.toggle("active",r?t:!t)});const n=Te.querySelector("#sculpt-opt-mirror");n&&(n.checked=ft.symmetry)}}function ia(i,t=!1){let e=!1;i&&(ae&&(ae.isControllingPose()&&(ae.stopCamera(),ae.stopPlayback()),ae.clearManualTongue()),Ri()&&(qs(),e=!0,Mn==="head"&&Be(),ge(!1)),ft.pose==="mocap"&&(ft.pose="apose",Xn(),ge())),re.enabled=!!i,hi(),e?Ee("Closed Mouth Preview for clean bind-pose sculpting"):t&&Ee(re.enabled?"Sculpt ON — drag mesh to sculpt, background or 2 fingers to orbit":"Orbit mode")}function Xn(){if(!ce)return;!!(ae&&ae.isControllingPose())?ce.setFrameCallback(t=>{ae&&ae.tick(t)}):ft.pose==="mocap"?(tl=performance.now()*.001,ce.setFrameCallback(t=>{if(!wt||ft.pose!=="mocap")return;const e=t-tl,{packedIdentity:n,regions:s,rotationsBone:r}=Fi(ft,wt,e);wt.evaluate(n,r,!1,s),ce.updateGeometry()})):ce.setFrameCallback(null),hi()}const Rn={jawOpen:0,tongueOut:0},Ur=new Float32Array(68);function Ri(){return Rn.jawOpen>.01||Rn.tongueOut>.01}function qs(){Rn.jawOpen=0,Rn.tongueOut=0}function ax(){if(!Ri()||!wt||!wt.expressionPack)return null;const i=wt.expressionPack.nameToIndex;Ur.fill(0);const t=i.jaw_drop,e=i.tongue_out;return t!==void 0&&(Ur[t]=Rn.jawOpen),e!==void 0&&(Ur[e]=Rn.tongueOut),Ur}function ge(i=!0){if(!wt||!ce)return;const t=ft.pose==="mocap"?performance.now()*.001-tl:0,{packedIdentity:e,regions:n,rotationsBone:s}=Fi(ft,wt,t),r=ft.pose==="mocap"?!1:ft.symmetry,a=ax();wt.evaluate(e,s,r,n,a),ce.updateGeometry();const o=wt.computeMetrics();tx.textContent=`${Math.round(o.heightCm)} cm · ${o.headsTall.toFixed(1)}h`,Kh.classList.toggle("active",ft.pose==="apose"),Zh.classList.toggle("active",ft.pose==="tpose"),Qh.classList.toggle("active",ft.pose==="mocap"),tu.setAttribute("aria-pressed",String(ft.symmetry)),el.setAttribute("aria-pressed",String(ft.unrealRange)),ps.checked=ft.symmetry,hi(),i&&ha()}function ox(i,t="σ"){const e=Number(i)||0;return Math.abs(e)<.005?`0.00${t}`:`${e>0?"+":""}${e.toFixed(2)}${t}`}function ks(i,t){const e=ca.get(i);if(!e)return;const{input:n,valEl:s,fillEl:r,min:a,max:o,unit:c}=e,l=Math.max(a,Math.min(o,t));n.value=String(l),s.textContent=ox(t,c),s.classList.toggle("nonzero",Math.abs(t)>=.01);const h=(l-a)/(o-a)*100,u=(0-a)/(o-a)*100,d=Math.min(h,u),p=Math.abs(h-u);r.style.left=`${d}%`,r.style.width=`${p}%`}function lx(){for(const[i]of ca)ks(i,ft.sliders[i]||0)}function Ve({key:i,label:t,code:e="",type:n="pca",step:s=.05}){const{min:r,max:a}=Mu(n,ft.unrealRange),o=n==="region"?"×":"σ",c=ft.sliders[i]||0,l=document.createElement("div");l.className="slider-row";const h=document.createElement("div");h.className="slider-meta";const u=document.createElement("div");u.className="slider-label-wrap";const d=document.createElement("span");if(d.className="slider-label",d.textContent=t,u.appendChild(d),e){const v=document.createElement("span");v.className="slider-code",v.textContent=e,u.appendChild(v)}const p=document.createElement("button");p.type="button",p.className="slider-val",p.title="Tap to reset slider to 0",p.addEventListener("click",()=>{(ft.sliders[i]||0)!==0&&(Ge(Ie()),delete ft.sliders[i],Ye=null,ks(i,0),ge(),Ka())}),h.appendChild(u),h.appendChild(p);const m=document.createElement("div");m.className="slider-track-wrap";const _=document.createElement("div");_.className="slider-rail";const g=document.createElement("div");g.className="slider-center-tick";const f=document.createElement("div");f.className="slider-fill";const M=document.createElement("input");M.type="range",M.className="sculpt-range",M.min=String(r),M.max=String(a),M.step=String(s),M.value=String(Math.max(r,Math.min(a,c))),M.setAttribute("aria-label",t),M.addEventListener("pointerdown",()=>{Is=Ie()}),M.addEventListener("input",()=>{const v=parseFloat(M.value);Math.abs(v)<.005?delete ft.sliders[i]:ft.sliders[i]=v,Ye=null,ks(i,v),ge(!1),Ka()});const b=()=>{Is&&(JSON.stringify(Is.state.sliders)!==JSON.stringify(ft.sliders)&&(Ge(Is),ha()),Is=null)};M.addEventListener("pointerup",b),M.addEventListener("change",b);let w=0;return M.addEventListener("touchend",()=>{const v=performance.now();v-w<280&&(ft.sliders[i]||0)!==0&&(Ge(Ie()),delete ft.sliders[i],Ye=null,ks(i,0),ge(),Ka()),w=v}),m.append(_,g,f,M),l.append(h,m),ca.set(i,{input:M,valEl:p,fillEl:f,min:r,max:a,unit:o}),ks(i,c),l}function Ka(){Te.querySelectorAll(".archetype-card").forEach(t=>t.classList.toggle("active",t.dataset.preset===Ye))}function wl(i){if(Ge(Ie()),Array.isArray(i))for(const t of i)delete ft.sliders[t];else for(const t of Object.keys(ft.sliders))t.startsWith(i)&&delete ft.sliders[t];Ye=null,lx(),ge()}function Be(){ca.clear(),ae&&ae.unmount(),Te.innerHTML="",Mn==="start"?cx():Mn==="props"?hx():Mn==="sculpt"?ux():Mn==="body"?dx():Mn==="head"?fx():Mn==="mocap"&&ae&&ae.mount(Te)}function cx(){const i=document.createElement("div");i.className="panel-section",i.innerHTML='<div class="section-head"><span class="section-title">Starting Archetypes</span></div>';const t=document.createElement("div");t.className="archetype-grid";for(const l of vu){const h=document.createElement("button");h.type="button",h.className=`archetype-card${Ye===l.id?" active":""}`,h.dataset.preset=l.id,h.innerHTML=`<span class="archetype-name">${l.name}</span><span class="archetype-tag">${l.tag}</span>`,h.addEventListener("click",()=>{Ge(Ie()),ft.sliders={...l.values},l.unrealRange&&(ft.unrealRange=!0),Ye=l.id,Be(),ge(),ce&&ce.frameCamera("full",ss[wi].id),Ee(`Applied ${l.name}`)}),t.appendChild(h)}i.appendChild(t),Te.appendChild(i);const e=document.createElement("div");e.className="panel-section",e.innerHTML='<div class="section-head"><span class="section-title">Primary Silhouette</span></div>',e.append(Ve({key:"spca_0",label:"Overall Height",code:"skel_pca_00",type:"pca"}),Ve({key:"reg_head_scale",label:"Head Scale",code:"joint-safe",type:"region"}),Ve({key:"body_0",label:"Body Mass / Weight",code:"body_000",type:"pca"}),Ve({key:"reg_waist_w",label:"Waist Width",code:"x-scale",type:"region"}),Ve({key:"reg_hip_w",label:"Hip / Pelvis Width",code:"x-scale",type:"region"}),Ve({key:"bone_sh_width",label:"Shoulder Span",code:"skel_arm",type:"bone"})),Te.appendChild(e);const n=document.createElement("div");n.className="panel-section",n.innerHTML='<div class="section-head"><span class="section-title">Explore Random Bases</span></div>';const s=document.createElement("div");s.className="random-grid",[["bizarre","Bizarre"],["proportions","Props"],["body","Body"],["face","Head"]].forEach(([l,h])=>{const u=document.createElement("button");u.type="button",u.className="rand-chip",u.textContent=h,u.addEventListener("click",()=>{Ge(Ie()),ft=Jc(ft,l,oi,wt),Ye=null,Be(),ge()}),s.appendChild(u)}),n.appendChild(s);const r=document.createElement("div");r.className="slider-row",r.innerHTML=`
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Randomize Intensity</span></div>
      <span id="rand-strength-val" class="slider-val">${oi.toFixed(1)}×</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="rand-strength-fill" class="slider-fill" style="left:0%;width:${(oi-.3)/1.7*100}%"></div>
      <input id="rand-strength-input" class="sculpt-range" type="range" min="0.3" max="2.0" step="0.1" value="${oi}" aria-label="Randomize intensity" />
    </div>
  `;const a=r.querySelector("#rand-strength-input"),o=r.querySelector("#rand-strength-val"),c=r.querySelector("#rand-strength-fill");a.addEventListener("input",()=>{oi=parseFloat(a.value),o.textContent=`${oi.toFixed(1)}×`,c.style.width=`${(oi-.3)/1.7*100}%`}),n.appendChild(r),Te.appendChild(n)}function hx(){for(let t=0;t<Bs.length;t++){const e=Bs[t],n=document.createElement("div");n.className="panel-section";const s=document.createElement("div");if(s.className="section-head",s.innerHTML=`<span class="section-title">${e.section}</span>`,t===0){const r=document.createElement("button");r.type="button",r.className="section-action",r.textContent="Reset Props",r.addEventListener("click",()=>{const a=[...Bs.flatMap(o=>o.items.map(c=>c.key)),...Yr.flatMap(o=>o.items.map(c=>c.key)),...Array.from({length:zs},(o,c)=>`spca_${c}`)];wl(a)}),s.appendChild(r)}n.appendChild(s);for(const r of e.items)n.appendChild(Ve({key:r.key,label:r.label,code:r.code,type:"region"}));Te.appendChild(n)}for(const t of Yr){const e=document.createElement("div");e.className="panel-section",e.innerHTML=`<div class="section-head"><span class="section-title">${t.section}</span></div>`;for(const n of t.items)e.appendChild(Ve({key:n.key,label:n.label,type:"bone"}));Te.appendChild(e)}const i=document.createElement("details");i.className="pca-details",i.innerHTML=`<summary>Correlated Skeleton PCA (${zs})</summary>`;for(let t=0;t<zs;t++){const e=gu[t];i.appendChild(Ve({key:`spca_${t}`,label:e||`Skeletal Mode ${t+1}`,code:`skel_pca_${String(t).padStart(2,"0")}`,type:"pca"}))}Te.appendChild(i)}function ux(){const i=document.createElement("div");i.className="mode-switch-row",i.innerHTML=`
    <button type="button" class="mode-switch-btn${re.enabled?"":" active"}" data-sculpt-mode="orbit">Orbit Camera</button>
    <button type="button" class="mode-switch-btn${re.enabled?" active":""}" data-sculpt-mode="sculpt">Sculpt Mesh</button>
  `,i.querySelectorAll("[data-sculpt-mode]").forEach(v=>{v.addEventListener("click",()=>{ia(v.dataset.sculptMode==="sculpt",!1)})}),Te.appendChild(i);const t=document.createElement("div");t.className="sculpt-hint",t.textContent="In Sculpt mode: drag directly on the character to sculpt, drag empty background (or use 2 fingers) to orbit & zoom. Strokes stay attached to the GNM mocap rig.",Te.appendChild(t);const e=document.createElement("div");e.className="panel-section",e.innerHTML='<div class="section-head"><span class="section-title">Sculpt Brush</span></div>';const n=document.createElement("div");n.className="brush-grid";for(const v of K0){const T=document.createElement("button");T.type="button",T.className=`brush-card${re.brush===v.id?" active":""}`,T.dataset.brush=v.id,T.innerHTML=`<span class="brush-name">${v.name}</span><span class="brush-sub">${v.sub}</span>`,T.addEventListener("click",()=>{re.brush=v.id,re.enabled||ia(!0,!1),n.querySelectorAll(".brush-card").forEach(A=>{A.classList.toggle("active",A.dataset.brush===v.id)}),hi()}),n.appendChild(T)}e.appendChild(n);const s=document.createElement("label");s.className="inline-toggle-card",s.innerHTML=`
    <div>
      <div class="toggle-title">Subtract / Carve (Invert Brush)</div>
      <div class="toggle-desc">Push inward with Inflate or carve with Clay</div>
    </div>
    <input id="sculpt-opt-invert" type="checkbox" class="switch-input" ${re.invert?"checked":""} />
  `,s.querySelector("#sculpt-opt-invert").addEventListener("change",v=>{re.invert=v.target.checked,hi()}),e.appendChild(s);const r=document.createElement("div");r.className="slider-row";const a=(re.radius-.02)/.24*100;r.innerHTML=`
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Brush Size</span></div>
      <span id="brush-rad-val" class="slider-val">${Math.round(re.radius*100)} cm</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="brush-rad-fill" class="slider-fill" style="left:0%;width:${a}%"></div>
      <input id="brush-rad-input" class="sculpt-range" type="range" min="0.02" max="0.26" step="0.005" value="${re.radius}" aria-label="Brush size" />
    </div>
  `;const o=r.querySelector("#brush-rad-input"),c=r.querySelector("#brush-rad-val"),l=r.querySelector("#brush-rad-fill");o.addEventListener("input",()=>{re.radius=parseFloat(o.value),c.textContent=`${Math.round(re.radius*100)} cm`,l.style.width=`${(re.radius-.02)/.24*100}%`,hi()}),e.appendChild(r);const h=document.createElement("div");h.className="slider-row";const u=(re.strength-.1)/.9*100;h.innerHTML=`
    <div class="slider-meta">
      <div class="slider-label-wrap"><span class="slider-label">Brush Strength</span></div>
      <span id="brush-str-val" class="slider-val">${Math.round(re.strength*100)}%</span>
    </div>
    <div class="slider-track-wrap">
      <div class="slider-rail"></div>
      <div id="brush-str-fill" class="slider-fill" style="left:0%;width:${u}%"></div>
      <input id="brush-str-input" class="sculpt-range" type="range" min="0.1" max="1.0" step="0.05" value="${re.strength}" aria-label="Brush strength" />
    </div>
  `;const d=h.querySelector("#brush-str-input"),p=h.querySelector("#brush-str-val"),m=h.querySelector("#brush-str-fill");d.addEventListener("input",()=>{re.strength=parseFloat(d.value),p.textContent=`${Math.round(re.strength*100)}%`,m.style.width=`${(re.strength-.1)/.9*100}%`,hi()}),e.appendChild(h),Te.appendChild(e);const _=document.createElement("div");_.className="panel-section",_.innerHTML='<div class="section-head"><span class="section-title">Symmetry & Mirroring</span></div>';const g=document.createElement("label");g.className="inline-toggle-card",g.innerHTML=`
    <div>
      <div class="toggle-title">Live X-Mirror Symmetry</div>
      <div class="toggle-desc">Mirrors strokes & mesh cleanly across X = 0</div>
    </div>
    <input id="sculpt-opt-mirror" type="checkbox" class="switch-input" ${ft.symmetry?"checked":""} />
  `,g.querySelector("#sculpt-opt-mirror").addEventListener("change",v=>{Ge(Ie()),ft.symmetry=v.target.checked,ge()}),_.appendChild(g);const f=document.createElement("div");f.className="sym-actions-grid",[["avg","Symmetrize Avg"],["l2r","Mirror L → R"],["r2l","Mirror R → L"]].forEach(([v,T])=>{const A=document.createElement("button");A.type="button",A.className="sym-action-btn",A.dataset.symAction=v,A.textContent=T,A.addEventListener("click",()=>{wt&&(Ge(Ie(!0)),wt.symmetrizeSculptDeltas(v),Ii=!0,ft.symmetry=!0,ge(),Ee(`Applied ${T}`))}),f.appendChild(A)}),_.appendChild(f),Te.appendChild(_);const M=document.createElement("div");M.className="panel-section",M.innerHTML='<div class="section-head"><span class="section-title">GNM Mocap Safety</span></div>';const b=document.createElement("label");b.className="inline-toggle-card",b.innerHTML=`
    <div>
      <div class="toggle-title">Protect Eyes & Mouth Interior</div>
      <div class="toggle-desc">Keeps eyeballs, teeth & tongue aligned for GNM facial mocap</div>
    </div>
    <input id="sculpt-opt-protect" type="checkbox" class="switch-input" ${re.protectEyesMouth?"checked":""} />
  `,b.querySelector("#sculpt-opt-protect").addEventListener("change",v=>{re.protectEyesMouth=v.target.checked,hi()}),M.appendChild(b);const w=document.createElement("button");w.type="button",w.id="btn-clear-sculpt",w.className="danger-btn",w.textContent="Clear Sculpt Strokes (Keep Proportions)",w.addEventListener("click",()=>{if(!wt||!wt.hasSculptDeltas()){Ee("No sculpt strokes to clear");return}Ge(Ie(!0)),wt.clearSculptDeltas(),Ii=!0,ge(),Ee("Cleared sculpt strokes")}),M.appendChild(w),Te.appendChild(M)}function dx(){const i=document.createElement("div");i.className="panel-section";const t=document.createElement("div");t.className="section-head",t.innerHTML=`<span class="section-title">Soft-Tissue & Build (${wt.counts.body} PCA)</span>`;const e=document.createElement("button");e.type="button",e.className="section-action",e.textContent="Reset Body",e.addEventListener("click",()=>wl("body_")),t.appendChild(e),i.appendChild(t);for(let n=0;n<wt.counts.body;n++){const s=mu[n];i.appendChild(Ve({key:`body_${n}`,label:s||`Body Shape ${n+1}`,code:`body_${String(n).padStart(3,"0")}`,type:"pca"}))}Te.appendChild(i)}function fx(){const i=document.createElement("div");i.className="panel-section take-deck";const t=document.createElement("div");t.className="section-head",t.innerHTML='<span class="section-title">Tongue & Mouth Preview</span>';const e=document.createElement("button");e.type="button",e.id="btn-head-open-mouth",e.className=`section-action${Ri()?" active-action":""}`,e.textContent=Ri()?"Close Mouth":"Open Mouth & Tongue",e.addEventListener("click",async()=>{if(Ri())qs(),Be(),ge(!1);else try{ae&&await ae.ensureExpressionsLoaded(),Rn.jawOpen=.72,Rn.tongueOut=.95,jr("head"),Be(),ge(!1)}catch{Ee("Could not load facial expression pack")}}),t.appendChild(e),i.appendChild(t);const n=(p,m,_,g)=>{const f=Rn[_],M=document.createElement("div");M.className="slider-row",M.innerHTML=`
      <div class="slider-meta">
        <div class="slider-label-wrap"><span class="slider-label">${m}</span><span class="slider-code">preview</span></div>
        <span class="slider-val">${Math.round(f*100)}%</span>
      </div>
      <div class="slider-track-wrap">
        <div class="slider-rail"></div>
        <div class="slider-fill" style="left:0%;width:${f/g*100}%"></div>
        <input id="${p}" class="sculpt-range" type="range" min="0" max="${g}" step="0.05" value="${f}" aria-label="${m}" />
      </div>
    `;const b=M.querySelector("input"),w=M.querySelector(".slider-val"),v=M.querySelector(".slider-fill");b.addEventListener("input",async()=>{const T=parseFloat(b.value);Rn[_]=T,w.textContent=`${Math.round(T*100)}%`,v.style.width=`${T/g*100}%`,e.textContent=Ri()?"Close Mouth":"Open Mouth & Tongue",T>.01&&ae&&!wt.expressionPack&&await ae.ensureExpressionsLoaded().catch(()=>{}),ge(!1)}),i.appendChild(M)};n("head-prev-jaw","Preview Jaw Open","jawOpen",1.2),n("head-prev-tongue","Preview Tongue Out","tongueOut",1.4),i.append(Ve({key:"reg_tongue_len",label:"Tongue Length",code:"z-out",type:"region"}),Ve({key:"reg_tongue_width",label:"Tongue Width",code:"x-scale",type:"region"}),Ve({key:"reg_tongue_thick",label:"Tongue Thickness",code:"y-scale",type:"region"})),Te.appendChild(i);const s=document.createElement("div");s.className="panel-section";const r=document.createElement("div");r.className="section-head",r.innerHTML=`<span class="section-title">Head & Face (${wt.counts.face} PCA)</span>`;const a=document.createElement("div");a.style.display="flex",a.style.gap="4px";const o=document.createElement("button");o.type="button",o.className="section-action",o.textContent="Frame Head",o.addEventListener("click",()=>jr("head"));const c=document.createElement("button");c.type="button",c.className="section-action",c.textContent="Reset",c.addEventListener("click",()=>{qs();const p=["reg_tongue_len","reg_tongue_width","reg_tongue_thick",...Array.from({length:wt.counts.face},(m,_)=>`face_${_}`),...Array.from({length:wt.counts.eyes},(m,_)=>`eyes_${_}`),...Array.from({length:wt.counts.hand},(m,_)=>`hand_${_}`)];wl(p),Be()}),a.append(o,c),r.appendChild(a),s.appendChild(r);for(let p=0;p<wt.counts.face;p++)s.appendChild(Ve({key:`face_${p}`,label:`Face Shape ${p+1}`,code:`face_${String(p).padStart(3,"0")}`,type:"pca"}));Te.appendChild(s);const l=document.createElement("div");l.className="panel-section",l.innerHTML=`<div class="section-head"><span class="section-title">Eyeballs (${wt.counts.eyes})</span></div>`;for(let p=0;p<wt.counts.eyes;p++)l.appendChild(Ve({key:`eyes_${p}`,label:xu[p]||`Eyes ${p+1}`,code:`eyes_${String(p).padStart(3,"0")}`,type:"pca"}));Te.appendChild(l);const h=document.createElement("div");h.className="panel-section";const u=document.createElement("div");u.className="section-head",u.innerHTML=`<span class="section-title">Hands (${wt.counts.hand})</span>`;const d=document.createElement("button");d.type="button",d.className="section-action",d.textContent="Frame Hand",d.addEventListener("click",()=>jr("hand")),u.appendChild(d),h.appendChild(u);for(let p=0;p<wt.counts.hand;p++)h.appendChild(Ve({key:`hand_${p}`,label:_u[p]||`Hand Shape ${p+1}`,code:`hand_${String(p).padStart(3,"0")}`,type:"pca"}));Te.appendChild(h)}function jr(i){ce&&(document.querySelectorAll("[data-frame]").forEach(t=>{t.classList.toggle("active",t.dataset.frame===i)}),ce.frameCamera(i,ss[wi].id))}function au(){if(!wt)return;const i=El.checked,t=i?31750:wt.numVertices,e=i?31748:wt.numQuads,n=wt.computeMetrics(),s=ft.pose==="tpose"?"T-Pose":"A-Pose";nx.textContent=`${t.toLocaleString()} verts · ${e.toLocaleString()} quads · ${s} · ${n.heightM.toFixed(2)} m`}function px(){ae&&(ae.isControllingPose()&&(ae.stopCamera(),ae.stopPlayback()),ae.clearManualTongue()),Ri()&&(qs(),Mn==="head"&&Be()),ft.pose==="mocap"&&(ft.pose="apose"),Xn(),ge(!1),ps.checked=ft.symmetry,ru.hidden=!al(),au(),Ci.hidden=!1}async function qc(i){if(!wt)return;const t=(su.value||"diva_gnm_base").trim().replace(/\.obj$/i,""),e=`${t||"diva_gnm_base"}.obj`;ft.symmetry!==ps.checked&&(ft.symmetry=ps.checked,ge()),Ee("Building clean-quad OBJ..."),await new Promise(a=>setTimeout(a,20));const{blob:n,quadCount:s}=Eu(wt,{skinOnly:El.checked,includeUVs:ix.checked,includeGroups:sx.checked,pose:ft.pose,symmetry:ft.symmetry,characterName:t});if(await ol(n,e,{preferShare:i})!=="cancelled"){const a=(n.size/1048576).toFixed(1);Ee(`Exported ${e} (${s.toLocaleString()} quads · ${a} MB)`),Ci.hidden=!0}}async function mx(){if(!wt)return;const i=(su.value||"diva_gnm_base").trim().replace(/\.(obj|json)$/i,""),t=`${i||"diva_gnm_base"}_gnm.json`,e=wu(ft,wt,i);await ol(e,t,{preferShare:!1})!=="cancelled"&&(Ee(`Saved ${t}`),Ci.hidden=!0)}function il(){try{const i=localStorage.getItem(Yh);return i?JSON.parse(i):[]}catch{return[]}}function ou(i){try{localStorage.setItem(Yh,JSON.stringify(i))}catch{Ee("Storage full — export as .JSON to back up")}}function sl(){const i=il();if(Ja.innerHTML="",i.length===0){Ja.innerHTML='<div class="save-empty">No saved bases yet. Name and save your current sculpt above.</div>';return}for(const t of i){const e=document.createElement("div");e.className="save-item";const n=document.createElement("div");n.className="save-item-info";const s=t.hasSculpt?" · Sculpted":"",r=document.createElement("div");r.className="save-item-name",r.textContent=t.name;const a=document.createElement("div");a.className="save-item-meta",a.textContent=`${t.heightCm} cm · ${(t.pose||"apose").toUpperCase()}${s} · ${t.date}`,n.append(r,a);const o=()=>{Ge(Ie()),ft=js(t.state),t.sculptB64&&wt?wt.restoreSculptDeltas(rl(t.sculptB64)):wt&&wt.clearSculptDeltas(),Ye=null,Xn(),Be(),ge(),yi.hidden=!0,Ee(`Loaded "${t.name}"`)};n.addEventListener("click",o);const c=document.createElement("div");c.className="save-item-actions";const l=document.createElement("button");l.type="button",l.className="save-load-btn",l.textContent="Load",l.addEventListener("click",o);const h=document.createElement("button");h.type="button",h.className="save-del-btn",h.textContent="✕",h.title="Delete saved base",h.addEventListener("click",()=>{const u=il().filter(d=>d.id!==t.id);ou(u),sl()}),c.append(l,h),e.append(n,c),Ja.appendChild(e)}}function gx(){[Kh,Zh,Qh].forEach(i=>{i.addEventListener("click",()=>{ae&&ae.isControllingPose()&&(ae.stopCamera(),ae.stopPlayback());const t=i.dataset.pose;ft.pose!==t&&(t!=="mocap"&&Ge(Ie()),ft.pose=t,Xn(),ge(),t==="mocap"&&Ee("Playing GNM 88-joint mocap articulation test"))})}),tu.addEventListener("click",()=>{Ge(Ie()),ft.symmetry=!ft.symmetry,ge(),Ee(ft.symmetry?"X-Symmetry ON (Live mirror active)":"X-Symmetry OFF (Asymmetric mode)")}),eu.addEventListener("click",()=>{ia(!re.enabled,!0)}),el.addEventListener("click",()=>{ft.unrealRange=!ft.unrealRange,el.setAttribute("aria-pressed",String(ft.unrealRange)),Be(),ha(),Ee(ft.unrealRange?"Unreal Range ON (±7.5σ bones, ±2.2× regions)":"Standard Range (±3σ bones, ±1.2× regions)")}),document.querySelectorAll("[data-shade]").forEach(i=>{i.addEventListener("click",()=>{const t=i.dataset.shade;document.querySelectorAll("[data-shade]").forEach(e=>e.classList.toggle("active",e===i)),Jh.classList.toggle("silhouette-bg",t==="silhouette"),ce&&ce.setShadingMode(t)})}),ja.addEventListener("click",()=>{const i=ja.getAttribute("aria-pressed")!=="true";ja.setAttribute("aria-pressed",String(i)),ce&&ce.setWireframe(i)}),document.querySelectorAll("[data-frame]").forEach(i=>{i.addEventListener("click",()=>jr(i.dataset.frame))}),document.getElementById("btn-angle-cycle").addEventListener("click",()=>{wi=(wi+1)%ss.length,ex.textContent=ss[wi].label,ce&&ce.frameCamera(ce.currentFrame,ss[wi].id)}),document.getElementById("btn-drawer-toggle").addEventListener("click",()=>{qa.classList.toggle("collapsed")}),document.querySelectorAll("[data-tab]").forEach(i=>{i.addEventListener("click",()=>{const t=i.dataset.tab;qa.classList.contains("collapsed")&&qa.classList.remove("collapsed"),Mn!==t&&(Mn=t,document.querySelectorAll("[data-tab]").forEach(e=>{const n=e===i;e.classList.toggle("active",n),e.setAttribute("aria-selected",String(n))}),t==="sculpt"&&!re.enabled&&ia(!0,!1),Be())})}),nu.addEventListener("click",()=>{Pi.length!==0&&(Gs.push(Ie()),$c(Pi.pop()),Ye=null,nl(),Xn(),Be(),ge())}),iu.addEventListener("click",()=>{Gs.length!==0&&(Pi.push(Ie()),$c(Gs.pop()),Ye=null,nl(),Xn(),Be(),ge())}),document.getElementById("btn-quick-random").addEventListener("click",()=>{Ge(Ie()),ft=Jc(ft,"bizarre",oi,wt),Ye=null,Be(),ge()}),document.getElementById("btn-reset-all").addEventListener("click",()=>{Ge(Ie()),qs(),ae&&ae.clearManualTongue(),ft=jc(),wt&&wt.clearSculptDeltas(),Ye="neutral",Xn(),Be(),ge(),ce&&ce.frameCamera("full",ss[wi].id),Ee("Reset proportions & sculpt strokes")}),document.getElementById("btn-open-export").addEventListener("click",px),document.getElementById("btn-close-export").addEventListener("click",()=>{Ci.hidden=!0}),Ci.addEventListener("click",i=>{i.target===Ci&&(Ci.hidden=!0)}),El.addEventListener("change",au),ps.addEventListener("change",()=>{ft.symmetry=ps.checked,ge()}),document.getElementById("btn-export-obj").addEventListener("click",()=>qc(!1)),ru.addEventListener("click",()=>qc(!0)),document.getElementById("btn-export-json").addEventListener("click",mx),document.getElementById("btn-open-saves").addEventListener("click",()=>{sl(),yi.hidden=!1}),document.getElementById("btn-close-saves").addEventListener("click",()=>{yi.hidden=!0}),yi.addEventListener("click",i=>{i.target===yi&&(yi.hidden=!0)}),document.getElementById("btn-save-slot").addEventListener("click",()=>{if(!wt)return;const i=Wc.value.trim()||`Diva Base ${new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}`,t=wt.computeMetrics(),e=wt.hasSculptDeltas(),n=il();n.unshift({id:`${Date.now()}`,name:i,heightCm:Math.round(t.heightCm),pose:ft.pose==="mocap"?"apose":ft.pose,hasSculpt:e,date:new Date().toLocaleDateString(),state:js({...ft,pose:ft.pose==="mocap"?"apose":ft.pose}),sculptB64:e?sa(wt.sculptDeltas):null}),ou(n.slice(0,20)),Wc.value="",sl(),Ee(`Saved "${i}"`)}),document.getElementById("btn-import-json").addEventListener("click",()=>{Nr.click()}),Nr.addEventListener("change",async()=>{const i=Nr.files?.[0];if(Nr.value="",!!i)try{const t=JSON.parse(await i.text());t&&t.app_state&&typeof t.app_state.sliders=="object"?(Ge(Ie()),ft={pose:t.app_state.pose==="tpose"?"tpose":"apose",symmetry:t.app_state.symmetry!==void 0?!!t.app_state.symmetry:!0,unrealRange:t.app_state.unrealRange!==void 0?!!t.app_state.unrealRange:!0,sliders:{...t.app_state.sliders}},t.app_state.sculpt_deltas_f32_b64&&wt?wt.restoreSculptDeltas(rl(t.app_state.sculpt_deltas_f32_b64)):wt&&wt.clearSculptDeltas(),Ye=null,Xn(),Be(),ge(),yi.hidden=!0,Ee(`Imported ${t.name||i.name}`)):Ee("Unsupported JSON preset format")}catch{Ee("Failed to read JSON file")}})}async function _x(){gx();try{wt=await uu(J0,(t,e)=>{Gc.style.width=`${Math.max(5,Math.round(t*100))}%`,Hc.textContent=e});const i=rx();i&&(ft=i.state,i.sculptB64&&wt.restoreSculptDeltas(rl(i.sculptB64)),Ye=Object.keys(ft.sliders).length===0&&!wt.hasSculptDeltas()?"neutral":null),ce=new n0(Q0,wt),ce.onStrokeStart=()=>{Fr=Ie(!0)},ce.onMeshSculpted=()=>{Ii=!0,ge(!1)},ce.onStrokeEnd=t=>{t&&Fr&&(Ii=!0,Ge(Fr),ha()),Fr=null},ae=new Y0({solver:wt,viewport:ce,getState:()=>ft,onPoseOverrideChange:t=>{t&&ft.pose==="mocap"&&(ft.pose="apose"),Xn(),t||ge(!1)},evaluateFrame:(t,e,n,s=0)=>{const{packedIdentity:r,regions:a}=Fi(ft,wt);wt.evaluate(r,t,!1,a,e,n,s),ce.updateGeometry()},showToast:Ee}),Be(),ge(),ce.frameCamera("full","front",!0),Gc.style.width="100%",Vc.classList.add("fade-out"),setTimeout(()=>{Vc.hidden=!0},280)}catch(i){console.error(i),Hc.textContent=`Error: ${i.message||"Could not load GNM Body model"}`}}_x();
