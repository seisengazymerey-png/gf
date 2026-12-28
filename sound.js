// Все звуки синтезируются прямо в браузере. Мелодии народные и старинные, без авторских прав.
window.snd=(()=>{
let c,out,mus,sfx,noise,muted=false,song=null,timer=0,q=[],qt=0,box=true;
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11}, hz=n=>{const m=/([A-G])(#?)(\d)/.exec(n);return 440*2**((N[m[1]]+(m[2]?1:0)+12*(+m[3]+1)-69)/12)};
const SONGS=[
 {name:'Jingle Bells',bpm:138,bar:4,ch:'C C C C F C G G C C C C F C G C',m:'E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 1 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 1 G5 1 G5 1 F5 1 D5 1 C5 4'},
 {name:'We Wish You a Merry Christmas',bpm:132,bar:3,ch:'G C F D G E A F C',m:'- 2 G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3'},
 {name:'Тихая ночь',bpm:92,bar:3,ch:'C C C C G G C C F F C C F F C C G G C C C G C C',m:'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1.5 G4 .5 E4 1 G4 1.5 F4 .5 D4 1 C4 6'}];
const CH={C:['C3','E4','G4'],F:['F3','A4','C4'],G:['G3','B3','D4'],D:['D3','F#4','A4'],E:['E3','G#4','B4'],A:['A3','C4','E4']};
let cur=0;
const note=(f,t,v,d=1.6)=>{[[1,1],[2,.28],[4.02,.12]].forEach(([k,a],i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d/(1+i*.8));o.connect(g).connect(mus);o.start(t);o.stop(t+d)})};
function queue(){const s=SONGS[cur],b=60/s.bpm,a=s.m.split(' ');let t=0;q=[];for(let i=0;i<a.length;i+=2){if(a[i]!=='-')q.push([t*b,hz(a[i])*2,.2]);t+=+a[i+1]}
  s.ch.split(' ').forEach((n,i)=>{const h=CH[n];q.push([i*s.bar*b,hz(h[0])*2,.1]);for(let k=1;k<s.bar;k++)q.push([(i*s.bar+k)*b,hz(h[1+(k-1)%2])*2,.045])});q.sort((x,y)=>x[0]-y[0]);q.len=Math.max(t,s.ch.split(' ').length*s.bar)*b+1.2;qt=c.currentTime+.15}
function pump(){if(!c||!box||c.state!=='running')return;while(q.length&&qt+q[0][0]<c.currentTime+.5){const [t,f,v]=q.shift();note(f,Math.max(c.currentTime,qt+t),v)}if(!q.length&&c.currentTime>qt+q.len-.4){cur=(cur+1)%SONGS.length;queue();api.onsong&&api.onsong(SONGS[cur].name)}}
// шумовой всплеск с фильтром
const puff=(t,d,f0,f1,v,type='lowpass',Q=.7,to=sfx)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(to);s.start(t,Math.random()*2,d+.05)};
const thump=(t,f,v,d)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f/3,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sfx);o.start(t);o.stop(t+d)};
const ok=()=>c&&c.state==='running'&&!muted;
const api={SONGS,
 start(){if(c)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{c=new A()}catch(e){return}c.resume();
  out=c.createGain();out.gain.value=muted?0:1;const lim=c.createDynamicsCompressor();out.connect(lim).connect(c.destination);
  noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  sfx=c.createGain();sfx.gain.value=.8;sfx.connect(out);
  // радио: чуть приглушённый тёплый звук и мягкое эхо комнаты
  mus=c.createGain();mus.gain.value=.55;const warm=c.createBiquadFilter();warm.type='lowpass';warm.frequency.value=5200;const e=c.createDelay(1),eg=c.createGain();e.delayTime.value=.23;eg.gain.value=.26;mus.connect(warm).connect(out);warm.connect(e);e.connect(eg);eg.connect(e);eg.connect(out);
  // камин: ровный гул и редкие щелчки
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=170;g.gain.value=.11;s.connect(f).connect(g).connect(out);s.start();
  const crack=()=>{if(ok()){const t=c.currentTime;for(let i=0,n=1+Math.random()*4|0;i<n;i++)puff(t+Math.random()*.25,.012+Math.random()*.03,1800+Math.random()*4000,900,.05+Math.random()*.13,'bandpass',1.4)}setTimeout(crack,120+Math.random()*900)};crack();
  if(document.hidden)c.suspend();queue();timer=setInterval(pump,120)},
 mute(v){muted=v;if(c)out.gain.setTargetAtTime(v?0:1,c.currentTime,.04)},
 volume(v){if(c)mus.gain.setTargetAtTime(v,c.currentTime,.05)},
 play(i){box=true;cur=i;if(c){queue();mus.gain.cancelScheduledValues(0)}},stop(){box=false},
 get song(){return box?cur:-1},
 blow(){ok()&&puff(c.currentTime,.7,900,300,.35,'bandpass',.6)},
 match(){ok()&&puff(c.currentTime,.4,5000,1800,.14,'highpass')},
 paper(){if(!ok())return;const t=c.currentTime;puff(t,.16,4200,2400,.16,'bandpass',.8);puff(t+.35,.5,2600,6000,.13,'bandpass',.8)},
 pop(){if(!ok())return;const t=c.currentTime;puff(t,.13,6000,600,.9);thump(t,240,.6,.14);for(let i=0;i<14;i++)puff(t+.1+Math.random()*1.1,.03,6000,4000,.04,'highpass')},
 rocket(){if(!ok())return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(1900,t+.75);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.035,t+.2);g.gain.exponentialRampToValueAtTime(.0001,t+.8);o.connect(g).connect(sfx);o.start(t);o.stop(t+.8);puff(t,.8,700,2600,.07,'bandpass')},
 boom(v=1){if(!ok())return;const t=c.currentTime;thump(t,120,.8*v,.7);puff(t,.9,1500,90,.6*v);for(let i=0;i<26*v;i++)puff(t+.3+Math.random()*1.3,.025,5000,3000,.07*v*Math.random(),'highpass')}};
document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():c.resume()});
return api})();
