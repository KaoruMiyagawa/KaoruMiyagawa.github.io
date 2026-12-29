var $t=class{constructor(){this.ctx=null,this.masterGain=null,this.roomConvolver=null,this.roomWetGain=null,this.noiseBuffer=null,this.pinkNoiseBuffer=null,this.muted=!1,this.volume=1,this._iosPrimed=!1,this._fanNodes=null,this._vinylNodes=null,this._spinnerNodes=null,typeof document<"u"&&document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})})}ensureContext(){if(!this.ctx){let a=window.AudioContext||window.webkitAudioContext;if(!a)return null;this.ctx=new a({latencyHint:"interactive"}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.muted?0:this.volume;let t=this.ctx.createDynamicsCompressor();t.threshold.value=-3,t.knee.value=6,t.ratio.value=8,t.attack.value=5e-4,t.release.value=.04,this.masterGain.connect(t),t.connect(this.ctx.destination),this.roomConvolver=this.ctx.createConvolver(),this.roomConvolver.buffer=this._createRoomImpulse(.09),this.roomWetGain=this.ctx.createGain(),this.roomWetGain.gain.value=.2,this.roomConvolver.connect(this.roomWetGain),this.roomWetGain.connect(this.masterGain),this.noiseBuffer=this._createWhiteNoise(.45),this.pinkNoiseBuffer=this._createPinkNoise(.45)}if((this.ctx.state==="suspended"||this.ctx.state==="interrupted")&&this.ctx.resume().catch(()=>{}),!this._iosPrimed&&this.ctx)try{let a=this.ctx.createBuffer(1,1,22050),t=this.ctx.createBufferSource();t.buffer=a,t.connect(this.ctx.destination),t.start(0),this._iosPrimed=!0}catch{}return this.ctx}_withRunningContext(a){if(this.muted)return;let t=this.ensureContext();t&&(t.state==="running"?a(t.currentTime):t.resume().then(()=>{!this.muted&&t.state==="running"&&a(t.currentTime)}).catch(()=>{}))}setMuted(a){this.muted=a,this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(a?0:this.volume,this.ctx.currentTime,.008)}_rand(a,t){return a+Math.random()*(t-a)}_createWhiteNoise(a){let t=this.ctx.sampleRate,e=Math.floor(t*a),n=this.ctx.createBuffer(1,e,t),i=n.getChannelData(0);for(let l=0;l<e;l++)i[l]=Math.random()*2-1;return n}_createPinkNoise(a){let t=this.ctx.sampleRate,e=Math.floor(t*a),n=this.ctx.createBuffer(1,e,t),i=n.getChannelData(0),l=0,p=0,h=0,f=0,u=0,o=0,s=0,d=1e-4;for(let b=0;b<e;b++){let x=Math.random()*2-1;l=.99886*l+x*.0555179,p=.99332*p+x*.0750759,h=.969*h+x*.153852,f=.8665*f+x*.3104856,u=.55*u+x*.5329522,o=-.7616*o-x*.016898;let v=l+p+h+f+u+o+s+x*.5362;s=x*.115926,i[b]=v;let g=Math.abs(v);g>d&&(d=g)}let m=.95/d;for(let b=0;b<e;b++)i[b]*=m;return n}_createRoomImpulse(a){let t=this.ctx.sampleRate,e=Math.floor(t*a),n=this.ctx.createBuffer(2,e,t);for(let i=0;i<2;i++){let l=n.getChannelData(i);for(let h=0;h<e;h++){let f=h/t;l[h]=(Math.random()*2-1)*Math.exp(-f*42)*.52}let p=[[.0065+i*7e-4,.45],[.0155+i*.0011,.26],[.0285-i*8e-4,.14],[.044+i*.0014,.08]];for(let[h,f]of p){let u=Math.floor(h*t);u<e&&(l[u]+=f*(Math.random()>.5?1:-1))}}return n}_out(a,t=!0){a.connect(this.masterGain),t&&this.roomConvolver&&a.connect(this.roomConvolver)}_noiseBurst(a,{pink:t=!1,filterType:e="bandpass",freq:n=1500,q:i=1.6,gain:l=.4,attack:p=.001,decay:h=.022,room:f=!0}){let u=this.ctx.createBufferSource();u.buffer=t?this.pinkNoiseBuffer:this.noiseBuffer;let o=this.ctx.createBiquadFilter();o.type=e,o.frequency.value=n,o.Q.value=i;let s=this.ctx.createGain();s.gain.setValueAtTime(1e-4,a),s.gain.linearRampToValueAtTime(l,a+p),s.gain.exponentialRampToValueAtTime(1e-4,a+h),u.connect(o),o.connect(s),this._out(s,f),u.start(a,this._rand(0,.2),h+.015)}_modalTone(a,{type:t="sine",freqStart:e=400,freqEnd:n=200,pitchTime:i=.018,gain:l=.3,attack:p=.001,decay:h=.038,room:f=!0}){let u=this.ctx.createOscillator();u.type=t,u.frequency.setValueAtTime(e,a),n!==e&&u.frequency.exponentialRampToValueAtTime(Math.max(20,n),a+i);let o=this.ctx.createGain();o.gain.setValueAtTime(1e-4,a),o.gain.linearRampToValueAtTime(l,a+p),o.gain.exponentialRampToValueAtTime(1e-4,a+h),u.connect(o),this._out(o,f),u.start(a),u.stop(a+h+.01)}playSwitchTouch(a=.7){this._withRunningContext(t=>{this._noiseBurst(t,{pink:!0,freq:this._rand(1400,1900),q:1.4,gain:.14*a,attack:.0015,decay:.018,room:!1})})}playSwitchPreload(a=.8){this._withRunningContext(t=>{this._noiseBurst(t,{freq:this._rand(2800,3500),q:2.8,gain:.2*a,attack:.001,decay:.014}),this._modalTone(t,{type:"triangle",freqStart:this._rand(290,340),freqEnd:155,pitchTime:.015,gain:.1*a,decay:.022,room:!1})})}playSwitchPreloadRelease(a=.5){this._withRunningContext(t=>{this._noiseBurst(t,{pink:!0,freq:this._rand(1050,1400),q:1.8,gain:.18*Math.max(.35,a),attack:.002,decay:.024})})}playSwitchDeadStop(){this._withRunningContext(a=>{this._modalTone(a,{freqStart:this._rand(215,245),freqEnd:110,pitchTime:.022,gain:.22,decay:.03}),this._noiseBurst(a,{pink:!0,freq:this._rand(720,950),q:1.3,gain:.2,decay:.018,room:!1})})}playSwitchSnap(a,t=1){this._withRunningContext(e=>{let n=Math.min(1.35,Math.max(.65,t)),i=a?1.06:.94,l=this._rand(.96,1.04),p=i*l;this._noiseBurst(e,{freq:3100*p,q:2,gain:.72*n,attack:5e-4,decay:.01}),this._noiseBurst(e,{freq:5400*p,q:2.6,gain:.44*n,attack:5e-4,decay:.0075});let h=this._rand(.0062,.0094);this._noiseBurst(e+h,{freq:3400*p,q:2.4,gain:.26*n,attack:6e-4,decay:.007});let f=e+this._rand(.002,.0034);this._noiseBurst(f,{pink:!0,freq:(a?1320:1120)*l,q:1.5,gain:.85*n,attack:.001,decay:.028}),this._modalTone(f,{type:"triangle",freqStart:700*p,freqEnd:270*p,pitchTime:.015,gain:.44*n,decay:.024});let u=f+.0012;this._modalTone(u,{freqStart:(a?172:148)*l,freqEnd:84*l,pitchTime:.048,gain:.56*n,attack:.002,decay:.065}),this._modalTone(u,{freqStart:(a?295:260)*l,freqEnd:170*l,pitchTime:.03,gain:.22*n,decay:.04})})}playKeyDown(a="thock",t=0){this._withRunningContext(e=>{let n=[.97,1,1.02,.985][t%4],i=this._rand(.965,1.035)*n;if(a==="thock")this._noiseBurst(e,{pink:!0,freq:920*i,q:1.6,gain:.88,attack:8e-4,decay:.026}),this._noiseBurst(e,{freq:2150*i,q:2.2,gain:.34,attack:6e-4,decay:.011}),this._modalTone(e,{freqStart:360*i,freqEnd:165*i,pitchTime:.018,gain:.64,attack:.001,decay:.045}),this._modalTone(e+.0015,{type:"triangle",freqStart:620*i,freqEnd:340*i,pitchTime:.014,gain:.4,decay:.026}),this._modalTone(e+.002,{freqStart:145*i,freqEnd:92*i,pitchTime:.04,gain:.4,decay:.058});else if(a==="clicky"){this._noiseBurst(e,{freq:4100*i,q:2.8,gain:.78,attack:4e-4,decay:.008}),this._noiseBurst(e,{freq:6600*i,q:3.2,gain:.48,attack:4e-4,decay:.006}),this._modalTone(e,{type:"triangle",freqStart:2200*i,freqEnd:1350*i,pitchTime:.006,gain:.28,decay:.011});let l=e+this._rand(.006,.009);this._noiseBurst(l,{pink:!0,freq:1650*i,q:1.7,gain:.68,attack:8e-4,decay:.021}),this._modalTone(l,{freqStart:420*i,freqEnd:195*i,pitchTime:.015,gain:.38,decay:.03})}else this._noiseBurst(e,{pink:!0,freq:1420*i,q:2.2,gain:.82,attack:7e-4,decay:.024}),this._modalTone(e,{freqStart:960*i,freqEnd:460*i,pitchTime:.013,gain:.52,attack:8e-4,decay:.028}),this._modalTone(e+.001,{freqStart:440*i,freqEnd:210*i,pitchTime:.02,gain:.48,decay:.038}),this._noiseBurst(e,{freq:3100*i,q:2.8,gain:.3,attack:5e-4,decay:.009})})}playKeyUp(a="thock",t=0){this._withRunningContext(e=>{let n=[.97,1,1.02,.985][t%4],i=this._rand(.96,1.04)*n;a==="thock"?(this._noiseBurst(e,{pink:!0,freq:1450*i,q:1.8,gain:.38,attack:8e-4,decay:.016}),this._modalTone(e,{freqStart:480*i,freqEnd:280*i,pitchTime:.01,gain:.22,decay:.02})):a==="clicky"?(this._noiseBurst(e,{freq:4800*i,q:3,gain:.36,attack:5e-4,decay:.007}),this._noiseBurst(e+.003,{pink:!0,freq:2100*i,q:1.8,gain:.3,attack:7e-4,decay:.014})):(this._noiseBurst(e,{pink:!0,freq:1950*i,q:2.2,gain:.4,attack:7e-4,decay:.015}),this._modalTone(e,{freqStart:1120*i,freqEnd:620*i,pitchTime:.01,gain:.24,decay:.02}))})}playBubblePress(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:this._rand(3200,4800),q:2,gain:.14,attack:.002,decay:.018,room:!1})})}playBubblePop(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.75,a)),n=this._rand(.86,1.16);this._noiseBurst(t,{freq:3400*n,q:1.4,gain:.74*e,attack:3e-4,decay:.01}),this._noiseBurst(t,{freq:6e3*n,q:2.2,gain:.4*e,attack:3e-4,decay:.007}),this._modalTone(t,{type:"sine",freqStart:1080*n,freqEnd:245*n,pitchTime:.01,gain:.76*e,attack:4e-4,decay:.022}),this._modalTone(t+8e-4,{type:"triangle",freqStart:620*n,freqEnd:185*n,pitchTime:.013,gain:.36*e,decay:.024})})}playBubbleReset(){this._withRunningContext(a=>{for(let t=0;t<3;t++){let e=a+t*.045;this._noiseBurst(e,{freq:this._rand(2200,4200),q:1.1,gain:.22-t*.04,attack:.008,decay:.055})}})}playRatchetTick(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.6,a)),n=this._rand(.97,1.035);this._noiseBurst(t,{freq:4300*n,q:3,gain:.56*e,attack:3e-4,decay:.0075}),this._modalTone(t,{type:"sine",freqStart:3150*n,freqEnd:2950*n,pitchTime:.01,gain:.28*e,attack:4e-4,decay:.017}),this._modalTone(t,{type:"triangle",freqStart:1180*n,freqEnd:820*n,pitchTime:.009,gain:.34*e,attack:5e-4,decay:.016}),this._modalTone(t,{type:"sine",freqStart:340*n,freqEnd:190*n,pitchTime:.012,gain:.32*e,attack:8e-4,decay:.02})})}playMagnetSlideWhisper(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:this._rand(2600,3800),q:2.2,gain:.1,attack:.003,decay:.02,room:!1})})}playMagnetSnap(a=1,t=!1){this._withRunningContext(e=>{let n=Math.min(1.3,Math.max(.7,a)),i=t?1.07:.96,l=this._rand(.965,1.035)*i;this._noiseBurst(e,{freq:3800*l,q:2.4,gain:.68*n,attack:3e-4,decay:.0095}),this._noiseBurst(e,{freq:6800*l,q:3,gain:.42*n,attack:3e-4,decay:.007}),this._modalTone(e,{type:"sine",freqStart:3420*l,freqEnd:3360*l,pitchTime:.025,gain:.3*n,attack:4e-4,decay:.034}),this._modalTone(e,{type:"sine",freqStart:5480*l,freqEnd:5410*l,pitchTime:.018,gain:.18*n,attack:4e-4,decay:.024}),this._modalTone(e,{type:"triangle",freqStart:860*l,freqEnd:420*l,pitchTime:.012,gain:.44*n,attack:6e-4,decay:.024}),this._modalTone(e+.001,{type:"sine",freqStart:240*l,freqEnd:130*l,pitchTime:.025,gain:.4*n,decay:.038});let p=this._rand(.0052,.0082);this._noiseBurst(e+p,{freq:4600*l,q:2.8,gain:.24*n,attack:4e-4,decay:.006})})}playPenPressDown(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:3900*t,q:2.8,gain:.6,attack:4e-4,decay:.0085}),this._modalTone(a,{type:"triangle",freqStart:1450*t,freqEnd:780*t,pitchTime:.009,gain:.36,attack:5e-4,decay:.016}),this._modalTone(a+.001,{type:"sine",freqStart:360*t,freqEnd:200*t,pitchTime:.014,gain:.28,decay:.022})})}playPenRelease(a){this._withRunningContext(t=>{let e=a?1.12:.88,n=this._rand(.965,1.035)*e;this._noiseBurst(t,{freq:4500*n,q:2.6,gain:.68,attack:3e-4,decay:.009}),this._noiseBurst(t+.0045,{freq:2600*n,q:2.2,gain:.32,attack:5e-4,decay:.011}),this._modalTone(t,{type:"triangle",freqStart:1680*n,freqEnd:880*n,pitchTime:.01,gain:.38,attack:4e-4,decay:.018}),this._modalTone(t+.0015,{type:"sine",freqStart:620*n,freqEnd:340*n,pitchTime:.022,gain:.22,decay:.03})})}playZippoOpen(){this._withRunningContext(a=>{let t=this._rand(.985,1.015);this._noiseBurst(a,{freq:3600*t,q:2.2,gain:.56,attack:4e-4,decay:.011}),this._modalTone(a,{type:"triangle",freqStart:1220*t,freqEnd:680*t,pitchTime:.012,gain:.32,decay:.022}),this._modalTone(a+.002,{type:"sine",freqStart:2740*t,freqEnd:2725*t,pitchTime:.22,gain:.34,attack:.001,decay:.26}),this._modalTone(a+.002,{type:"sine",freqStart:4280*t,freqEnd:4260*t,pitchTime:.18,gain:.22,attack:.001,decay:.2}),this._modalTone(a+.002,{type:"sine",freqStart:6580*t,freqEnd:6540*t,pitchTime:.12,gain:.11,attack:.001,decay:.13})})}playZippoFlint(){this._withRunningContext(a=>{let t=this._rand(.94,1.06);for(let e=0;e<4;e++){let n=a+e*.011;this._noiseBurst(n,{freq:(4400+e*450)*t,q:2.8,gain:.42-e*.05,attack:5e-4,decay:.01})}this._noiseBurst(a+.036,{pink:!0,freq:520,q:.9,gain:.36,attack:.014,decay:.095})})}playZippoClose(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:3200*t,q:2,gain:.68,attack:4e-4,decay:.012}),this._modalTone(a,{type:"triangle",freqStart:980*t,freqEnd:440*t,pitchTime:.016,gain:.42,decay:.028}),this._modalTone(a,{type:"sine",freqStart:2480*t,freqEnd:2440*t,pitchTime:.05,gain:.2,decay:.058}),this._modalTone(a+.001,{type:"sine",freqStart:280*t,freqEnd:135*t,pitchTime:.03,gain:.38,decay:.042})})}playToggleSnap(a,t=0){this._withRunningContext(e=>{let n=[.97,1,1.03,.985][t%4],i=a?1.05:.94,l=this._rand(.97,1.03)*n*i;this._noiseBurst(e,{freq:3700*l,q:2.4,gain:.68,attack:4e-4,decay:.01}),this._noiseBurst(e+.004,{pink:!0,freq:1450*l,q:1.7,gain:.72,attack:8e-4,decay:.022}),this._modalTone(e,{type:"triangle",freqStart:880*l,freqEnd:340*l,pitchTime:.014,gain:.46,decay:.025}),this._modalTone(e+.001,{type:"sine",freqStart:210*l,freqEnd:105*l,pitchTime:.036,gain:.48,decay:.048}),this._modalTone(e,{type:"sine",freqStart:2950*l,freqEnd:2880*l,pitchTime:.022,gain:.16,decay:.028})})}playZipperTooth(a=!0,t=1){this._withRunningContext(e=>{let n=Math.min(1.25,Math.max(.55,t)),i=a?1.06:.93,l=this._rand(.94,1.07)*i;this._noiseBurst(e,{freq:4600*l,q:3.1,gain:.42*n,attack:3e-4,decay:.0055,room:!1}),this._modalTone(e,{type:"triangle",freqStart:1950*l,freqEnd:1280*l,pitchTime:.005,gain:.24*n,attack:3e-4,decay:.0085,room:!0}),this._modalTone(e,{type:"sine",freqStart:540*l,freqEnd:310*l,pitchTime:.008,gain:.14*n,attack:5e-4,decay:.011,room:!1})})}playLockWheelTick(a=0){this._withRunningContext(t=>{let e=[.96,1,1.04][a%3],n=this._rand(.97,1.03)*e;this._noiseBurst(t,{freq:3800*n,q:3,gain:.5,attack:4e-4,decay:.008}),this._modalTone(t,{type:"triangle",freqStart:1250*n,freqEnd:620*n,pitchTime:.01,gain:.34,decay:.016}),this._modalTone(t,{type:"sine",freqStart:320*n,freqEnd:170*n,pitchTime:.016,gain:.28,decay:.022})})}playLockUnlock(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:4200,q:2.5,gain:.62,attack:4e-4,decay:.01}),this._modalTone(a,{type:"triangle",freqStart:1100,freqEnd:520,pitchTime:.014,gain:.42,decay:.022});let t=a+.028;this._noiseBurst(t,{freq:3100,q:2,gain:.72,attack:5e-4,decay:.016}),this._modalTone(t,{type:"sine",freqStart:2200,freqEnd:2140,pitchTime:.09,gain:.28,decay:.11}),this._modalTone(t,{type:"sine",freqStart:260,freqEnd:110,pitchTime:.04,gain:.5,decay:.055})})}playLockRelock(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:2.2,gain:.58,attack:5e-4,decay:.012}),this._modalTone(a,{type:"sine",freqStart:290,freqEnd:130,pitchTime:.032,gain:.46,decay:.042}),this._modalTone(a+.004,{type:"sine",freqStart:1850,freqEnd:1780,pitchTime:.04,gain:.18,decay:.05})})}playSteelBallClack(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.25,a)),n=this._rand(.98,1.02);this._noiseBurst(t,{freq:5800*n,q:3.4,gain:.62*e,attack:2e-4,decay:.0055}),this._modalTone(t,{type:"sine",freqStart:3180*n,freqEnd:3160*n,pitchTime:.04,gain:.36*e,attack:2e-4,decay:.055}),this._modalTone(t,{type:"sine",freqStart:5120*n,freqEnd:5090*n,pitchTime:.03,gain:.22*e,attack:2e-4,decay:.04}),this._modalTone(t,{type:"triangle",freqStart:1480*n,freqEnd:920*n,pitchTime:.008,gain:.34*e,attack:3e-4,decay:.015})})}playWoodfishStrike(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.65,a)),n=this._rand(.985,1.015);this._noiseBurst(t,{pink:!0,freq:1150*n,q:1.8,gain:.42*e,attack:.001,decay:.018}),this._modalTone(t,{type:"sine",freqStart:365*n,freqEnd:332*n,pitchTime:.045,gain:.72*e,attack:.0015,decay:.22}),this._modalTone(t,{type:"sine",freqStart:672*n,freqEnd:635*n,pitchTime:.03,gain:.32*e,attack:.001,decay:.11}),this._modalTone(t,{type:"sine",freqStart:185*n,freqEnd:162*n,pitchTime:.05,gain:.22*e,attack:.002,decay:.14})})}playRotaryWindTick(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:3100*t,q:2.6,gain:.26,attack:5e-4,decay:.007,room:!1}),this._modalTone(a,{type:"triangle",freqStart:880*t,freqEnd:520*t,pitchTime:.008,gain:.16,decay:.012,room:!1})})}playRotaryStopHit(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:2400,q:2,gain:.44,attack:6e-4,decay:.012}),this._modalTone(a,{type:"sine",freqStart:420,freqEnd:220,pitchTime:.016,gain:.3,decay:.024})})}playRotaryReturnPulse(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:3800*t,q:2.8,gain:.48,attack:4e-4,decay:.008}),this._modalTone(a,{type:"triangle",freqStart:1320*t,freqEnd:740*t,pitchTime:.009,gain:.3,decay:.015}),this._modalTone(a,{type:"sine",freqStart:310*t,freqEnd:175*t,pitchTime:.014,gain:.24,decay:.02})})}playFilmWindTick(){this._withRunningContext(a=>{let t=this._rand(.95,1.05);this._noiseBurst(a,{freq:4200*t,q:3,gain:.32,attack:4e-4,decay:.0065,room:!1}),this._modalTone(a,{type:"triangle",freqStart:1550*t,freqEnd:980*t,pitchTime:.006,gain:.18,decay:.01,room:!1})})}playFilmWindLock(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:2.2,gain:.52,attack:4e-4,decay:.01}),this._modalTone(a,{type:"sine",freqStart:420,freqEnd:210,pitchTime:.018,gain:.34,decay:.025})})}playCameraShutter(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:3800*t,q:2,gain:.72,attack:4e-4,decay:.013}),this._noiseBurst(a+.003,{pink:!0,freq:1250*t,q:1.5,gain:.68,attack:8e-4,decay:.022}),this._modalTone(a,{type:"triangle",freqStart:920*t,freqEnd:340*t,pitchTime:.015,gain:.44,decay:.024}),this._modalTone(a,{type:"sine",freqStart:240*t,freqEnd:115*t,pitchTime:.032,gain:.42,decay:.04});let e=a+.048;this._noiseBurst(e,{freq:4600*t,q:2.4,gain:.64,attack:4e-4,decay:.012}),this._noiseBurst(e+.002,{pink:!0,freq:1580*t,q:1.8,gain:.56,attack:8e-4,decay:.02}),this._modalTone(e,{type:"triangle",freqStart:1120*t,freqEnd:460*t,pitchTime:.012,gain:.36,decay:.022}),this._modalTone(e+.002,{type:"sine",freqStart:195*t,freqEnd:98*t,pitchTime:.035,gain:.36,decay:.045})})}playCameraLocked(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:900,q:1.8,gain:.22,attack:.001,decay:.014,room:!1}),this._modalTone(a,{type:"sine",freqStart:220,freqEnd:140,pitchTime:.016,gain:.18,decay:.02,room:!1})})}playCanCrackOpen(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:5200,q:1.2,gain:.52,attack:.006,decay:.11});let t=a+.038;this._noiseBurst(t,{freq:4200,q:1.8,gain:.82,attack:4e-4,decay:.016}),this._modalTone(t,{type:"sine",freqStart:2850,freqEnd:2680,pitchTime:.04,gain:.3,decay:.055}),this._modalTone(t,{type:"triangle",freqStart:880,freqEnd:320,pitchTime:.022,gain:.44,decay:.035}),this._modalTone(t,{type:"sine",freqStart:240,freqEnd:120,pitchTime:.036,gain:.42,decay:.05}),this._noiseBurst(t+.015,{freq:6800,q:.8,gain:.28,attack:.02,decay:.72});for(let e=0;e<14;e++){let n=t+.06+e*.075+this._rand(0,.04);this._noiseBurst(n,{freq:this._rand(4800,8200),q:3.5,gain:Math.max(.04,.14-e*.007),attack:4e-4,decay:.009,room:!1})}})}playSiliconePop(a=!1){this._withRunningContext(t=>{let e=a?.88:1.04,n=this._rand(.93,1.07)*e;this._modalTone(t,{type:"sine",freqStart:460*n,freqEnd:175*n,pitchTime:.014,gain:.74,attack:8e-4,decay:.034}),this._modalTone(t+.002,{type:"triangle",freqStart:780*n,freqEnd:310*n,pitchTime:.011,gain:.34,attack:8e-4,decay:.022}),this._noiseBurst(t,{pink:!0,freq:1350*n,q:1.9,gain:.42,attack:.001,decay:.018})})}playSiliconeFlip(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:640,q:1.1,gain:.28,attack:.015,decay:.09})})}playVelcroRip(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.6,a));for(let n=0;n<3;n++){let i=n*this._rand(.004,.008);this._noiseBurst(t+i,{freq:this._rand(2400,5600),q:this._rand(1.8,3.4),gain:this._rand(.32,.56)*e,attack:3e-4,decay:this._rand(.006,.011),room:!1})}this._modalTone(t,{type:"triangle",freqStart:this._rand(900,1450),freqEnd:420,pitchTime:.008,gain:.16*e,decay:.012,room:!1})})}playVelcroPress(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:this._rand(1400,2200),q:1.2,gain:.24,attack:.005,decay:.036,room:!1})})}playMusicBoxPluck(a){this._withRunningContext(t=>{this._noiseBurst(t,{freq:5200,q:3.5,gain:.14,attack:3e-4,decay:.005,room:!1}),this._modalTone(t,{type:"sine",freqStart:a,freqEnd:a,pitchTime:.01,gain:.36,attack:.001,decay:1.25}),this._modalTone(t,{type:"sine",freqStart:a*2.756,freqEnd:a*2.756,pitchTime:.01,gain:.11,attack:8e-4,decay:.32}),this._modalTone(t,{type:"sine",freqStart:a*5.4,freqEnd:a*5.4,pitchTime:.01,gain:.04,attack:6e-4,decay:.11})})}playBoltSlide(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:this._rand(2100,2900),q:2.2,gain:.16,attack:.002,decay:.022,room:!1}),this._modalTone(a,{type:"sine",freqStart:420,freqEnd:380,pitchTime:.02,gain:.08,decay:.025,room:!1})})}playBoltDrop(a){this._withRunningContext(t=>{let e=a?.94:1.06;this._noiseBurst(t,{freq:3100*e,q:2,gain:.68,attack:4e-4,decay:.014}),this._modalTone(t,{type:"triangle",freqStart:780*e,freqEnd:310*e,pitchTime:.018,gain:.48,decay:.032}),this._modalTone(t,{type:"sine",freqStart:220*e,freqEnd:102*e,pitchTime:.044,gain:.56,decay:.062});let n=t+.016;this._noiseBurst(n,{freq:4200*e,q:2.6,gain:.34,attack:5e-4,decay:.009}),this._modalTone(n,{type:"sine",freqStart:2150*e,freqEnd:2080*e,pitchTime:.05,gain:.2,decay:.06})})}playDoorstopBoing(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.4,a)),n=this._rand(88,102),i=.7+e*.75,l=this.ctx.createOscillator();l.type="sawtooth",l.frequency.setValueAtTime(n*1.18,t),l.frequency.exponentialRampToValueAtTime(n,t+i);let p=this.ctx.createOscillator();p.type="sine",p.frequency.setValueAtTime(19+e*6,t),p.frequency.exponentialRampToValueAtTime(11,t+i);let h=this.ctx.createGain();h.gain.setValueAtTime(26*e,t),h.gain.exponentialRampToValueAtTime(1.5,t+i),p.connect(h),h.connect(l.frequency);let f=this.ctx.createBiquadFilter();f.type="bandpass",f.frequency.setValueAtTime(480+e*260,t),f.frequency.exponentialRampToValueAtTime(240,t+i),f.Q.value=2.6;let u=this.ctx.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.linearRampToValueAtTime(.55*e,t+.006),u.gain.exponentialRampToValueAtTime(1e-4,t+i),l.connect(f),f.connect(u),this._out(u,!0),l.start(t),p.start(t),l.stop(t+i+.02),p.stop(t+i+.02),this._noiseBurst(t,{freq:1800,q:1.8,gain:.34*e,attack:6e-4,decay:.015})})}playFlipCard(){this._withRunningContext(a=>{let t=this._rand(.95,1.05);this._noiseBurst(a,{freq:3400*t,q:2.5,gain:.28,attack:4e-4,decay:.007,room:!1});let e=a+.014;this._noiseBurst(e,{pink:!0,freq:1650*t,q:1.6,gain:.72,attack:7e-4,decay:.024}),this._modalTone(e,{type:"triangle",freqStart:780*t,freqEnd:290*t,pitchTime:.014,gain:.36,decay:.022}),this._modalTone(e+.001,{type:"sine",freqStart:220*t,freqEnd:115*t,pitchTime:.028,gain:.32,decay:.036})})}playStickRimHit(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.45,a)),n=this._rand(.95,1.05);this._noiseBurst(t,{pink:!0,freq:1480*n,q:1.8,gain:.56*e,attack:7e-4,decay:.018}),this._modalTone(t,{type:"triangle",freqStart:620*n,freqEnd:240*n,pitchTime:.012,gain:.34*e,decay:.02}),this._modalTone(t,{type:"sine",freqStart:195*n,freqEnd:110*n,pitchTime:.02,gain:.26*e,decay:.026})})}playStickL3(a=!0){this._withRunningContext(t=>{let e=a?1.04:.92,n=this._rand(.97,1.03)*e;this._noiseBurst(t,{freq:3900*n,q:2.8,gain:a?.58:.34,attack:4e-4,decay:.008}),this._modalTone(t,{type:"triangle",freqStart:1350*n,freqEnd:620*n,pitchTime:.009,gain:a?.34:.2,decay:.015})})}playCalcKey(a=!1){this._withRunningContext(t=>{let e=a?.93:1.04,n=this._rand(.96,1.04)*e;this._noiseBurst(t,{freq:3200*n,q:2.6,gain:.44,attack:4e-4,decay:.0085}),this._noiseBurst(t+.002,{pink:!0,freq:1380*n,q:1.7,gain:.52,attack:8e-4,decay:.017}),this._modalTone(t,{type:"triangle",freqStart:760*n,freqEnd:340*n,pitchTime:.011,gain:.32,decay:.019}),this._modalTone(t+.001,{type:"sine",freqStart:240*n,freqEnd:135*n,pitchTime:.018,gain:.24,decay:.025})})}playCassetteLatch(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:2900*t,q:2.1,gain:.64,attack:5e-4,decay:.014}),this._noiseBurst(a+.012,{pink:!0,freq:1180*t,q:1.6,gain:.76,attack:9e-4,decay:.026}),this._modalTone(a,{type:"triangle",freqStart:640*t,freqEnd:260*t,pitchTime:.018,gain:.44,decay:.028}),this._modalTone(a+.012,{type:"sine",freqStart:190*t,freqEnd:88*t,pitchTime:.042,gain:.56,decay:.058})})}playCassetteStop(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3800,q:2.4,gain:.68,attack:4e-4,decay:.012}),this._noiseBurst(a+.014,{pink:!0,freq:1650,q:1.8,gain:.62,attack:8e-4,decay:.022}),this._modalTone(a,{type:"triangle",freqStart:920,freqEnd:410,pitchTime:.014,gain:.42,decay:.025}),this._modalTone(a+.014,{type:"sine",freqStart:250,freqEnd:120,pitchTime:.035,gain:.44,decay:.045})})}playCassetteEject(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:2.2,gain:.6,attack:5e-4,decay:.012}),this._noiseBurst(a+.025,{pink:!0,freq:1100,q:2,gain:.16,attack:.03,decay:.24}),this._modalTone(a+.22,{type:"sine",freqStart:260,freqEnd:140,pitchTime:.022,gain:.24,decay:.03})})}playChainBead(){this._withRunningContext(a=>{let t=this._rand(.92,1.1);this._modalTone(a,{type:"sine",freqStart:4200*t,freqEnd:4100*t,pitchTime:.02,gain:.14,attack:4e-4,decay:.026}),this._noiseBurst(a,{freq:5800*t,q:3.4,gain:.18,attack:3e-4,decay:.006,room:!1})})}playChainSwitch(a){this._withRunningContext(t=>{let e=a?1.06:.94;this._noiseBurst(t,{freq:3600*e,q:2.2,gain:.72,attack:4e-4,decay:.012}),this._modalTone(t,{type:"triangle",freqStart:1050*e,freqEnd:420*e,pitchTime:.014,gain:.46,decay:.024}),this._modalTone(t+.002,{type:"sine",freqStart:230*e,freqEnd:110*e,pitchTime:.035,gain:.44,decay:.048})})}playCoinPing(){this._withRunningContext(a=>{let t=this._rand(.985,1.015);this._noiseBurst(a,{freq:4800*t,q:2.5,gain:.44,attack:3e-4,decay:.007}),this._modalTone(a,{type:"sine",freqStart:2680*t,freqEnd:2675*t,pitchTime:.4,gain:.34,attack:6e-4,decay:.62}),this._modalTone(a,{type:"sine",freqStart:6140*t,freqEnd:6130*t,pitchTime:.25,gain:.18,attack:5e-4,decay:.34}),this._modalTone(a,{type:"sine",freqStart:4120*t,freqEnd:4110*t,pitchTime:.3,gain:.12,attack:6e-4,decay:.42})})}playCoinSpinTap(a=.8){this._withRunningContext(t=>{let e=this._rand(.95,1.05);this._noiseBurst(t,{freq:4400*e,q:3,gain:.28*a,attack:3e-4,decay:.006,room:!1}),this._modalTone(t,{type:"sine",freqStart:2740*e,freqEnd:2680*e,pitchTime:.02,gain:.16*a,decay:.032})})}playCoinSettle(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:1850,q:1.8,gain:.56,attack:5e-4,decay:.018}),this._modalTone(a,{type:"sine",freqStart:2640,freqEnd:2600,pitchTime:.04,gain:.16,decay:.055}),this._modalTone(a,{type:"sine",freqStart:280,freqEnd:135,pitchTime:.026,gain:.36,decay:.034})})}playTypewriterKey(){this._withRunningContext(a=>{let t=this._rand(.94,1.06);this._noiseBurst(a,{freq:3800*t,q:2.2,gain:.66,attack:4e-4,decay:.011}),this._noiseBurst(a+.004,{pink:!0,freq:1300*t,q:1.6,gain:.68,attack:7e-4,decay:.022}),this._modalTone(a,{type:"triangle",freqStart:880*t,freqEnd:310*t,pitchTime:.014,gain:.44,decay:.024}),this._modalTone(a+.002,{type:"sine",freqStart:210*t,freqEnd:100*t,pitchTime:.03,gain:.42,decay:.04})})}playTypewriterBell(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:5400,q:3,gain:.24,attack:3e-4,decay:.006}),this._modalTone(a,{type:"sine",freqStart:2180,freqEnd:2175,pitchTime:.5,gain:.44,attack:8e-4,decay:.85}),this._modalTone(a,{type:"sine",freqStart:4390,freqEnd:4380,pitchTime:.3,gain:.22,attack:6e-4,decay:.42}),this._modalTone(a,{type:"sine",freqStart:6620,freqEnd:6600,pitchTime:.15,gain:.1,attack:5e-4,decay:.2})})}playTypewriterReturn(){this._withRunningContext(a=>{for(let e=0;e<9;e++){let n=a+e*.024;this._noiseBurst(n,{freq:3400+e*110,q:2.8,gain:.32,attack:4e-4,decay:.008,room:!1}),this._modalTone(n,{type:"triangle",freqStart:1120+e*35,freqEnd:620,pitchTime:.008,gain:.18,decay:.012,room:!1})}let t=a+.225;this._noiseBurst(t,{pink:!0,freq:1150,q:1.5,gain:.78,attack:8e-4,decay:.028}),this._modalTone(t,{type:"sine",freqStart:210,freqEnd:92,pitchTime:.045,gain:.56,decay:.062})})}playChipClack(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.6,a)),n=this._rand(.95,1.06);this._noiseBurst(t,{freq:4400*n,q:2.4,gain:.62*e,attack:3e-4,decay:.008}),this._modalTone(t,{type:"sine",freqStart:2920*n,freqEnd:2860*n,pitchTime:.018,gain:.36*e,attack:3e-4,decay:.026}),this._modalTone(t,{type:"sine",freqStart:4850*n,freqEnd:4780*n,pitchTime:.014,gain:.22*e,attack:3e-4,decay:.02}),this._modalTone(t,{type:"triangle",freqStart:1320*n,freqEnd:780*n,pitchTime:.01,gain:.32*e,attack:4e-4,decay:.016})})}playSnapButton(a){this._withRunningContext(t=>{let e=a?1.08:.9,n=this._rand(.97,1.03)*e;this._noiseBurst(t,{freq:4600*n,q:2.8,gain:.74,attack:3e-4,decay:.0085}),this._noiseBurst(t+.0035,{freq:2400*n,q:2.2,gain:.42,attack:4e-4,decay:.011}),this._modalTone(t,{type:"sine",freqStart:3560*n,freqEnd:3480*n,pitchTime:.024,gain:.28,decay:.032}),this._modalTone(t,{type:"triangle",freqStart:1120*n,freqEnd:480*n,pitchTime:.012,gain:.38,decay:.02})})}playPumpSquirt(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:1850,q:1.4,gain:.56,attack:.012,decay:.085}),this._noiseBurst(a+.01,{freq:4200,q:2.2,gain:.34,attack:.015,decay:.068}),this._modalTone(a,{type:"sine",freqStart:280,freqEnd:150,pitchTime:.055,gain:.26,decay:.07})})}playPumpReturn(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:920,q:1.6,gain:.22,attack:.02,decay:.11,room:!1})})}playTapeTick(a=!1){this._withRunningContext(t=>{let e=a?1.15:.94,n=this._rand(.94,1.06)*e;this._noiseBurst(t,{freq:5200*n,q:3.4,gain:a?.34:.22,attack:3e-4,decay:.006,room:!1}),this._modalTone(t,{type:"triangle",freqStart:1850*n,freqEnd:1120*n,pitchTime:.005,gain:.14,decay:.009,room:!1})})}playTapeSlam(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:1.8,gain:.78,attack:4e-4,decay:.015}),this._noiseBurst(a+.003,{pink:!0,freq:1120,q:1.4,gain:.74,attack:8e-4,decay:.028}),this._modalTone(a,{type:"sine",freqStart:230,freqEnd:96,pitchTime:.04,gain:.56,decay:.056}),this._modalTone(a+.004,{type:"sine",freqStart:2450,freqEnd:2380,pitchTime:.03,gain:.22,decay:.04})})}playGearNeutral(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:3100*t,q:2.4,gain:.34,attack:5e-4,decay:.009}),this._modalTone(a,{type:"triangle",freqStart:780*t,freqEnd:420*t,pitchTime:.012,gain:.24,decay:.018})})}playGearEngage(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:3600*t,q:2.2,gain:.58,attack:4e-4,decay:.011}),this._modalTone(a,{type:"triangle",freqStart:920*t,freqEnd:380*t,pitchTime:.014,gain:.38,decay:.022});let e=a+.022;this._noiseBurst(e,{pink:!0,freq:1240*t,q:1.6,gain:.82,attack:7e-4,decay:.026}),this._modalTone(e,{type:"sine",freqStart:215*t,freqEnd:94*t,pitchTime:.044,gain:.58,decay:.058}),this._modalTone(e,{type:"sine",freqStart:2650*t,freqEnd:2580*t,pitchTime:.032,gain:.2,decay:.04})})}playStaplerPunch(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:4400*t,q:2,gain:.72,attack:4e-4,decay:.013});let e=a+.01;this._noiseBurst(e,{pink:!0,freq:1380*t,q:1.5,gain:.8,attack:8e-4,decay:.025}),this._modalTone(e,{type:"triangle",freqStart:860*t,freqEnd:320*t,pitchTime:.016,gain:.48,decay:.026}),this._modalTone(e+.001,{type:"sine",freqStart:240*t,freqEnd:105*t,pitchTime:.04,gain:.54,decay:.055})})}playMetronomeTick(a=!1){this._withRunningContext(t=>{let e=a?1.12:.96,n=this._rand(.985,1.015)*e;this._noiseBurst(t,{pink:!0,freq:1550*n,q:2.2,gain:.62,attack:5e-4,decay:.015}),this._modalTone(t,{type:"triangle",freqStart:940*n,freqEnd:520*n,pitchTime:.012,gain:.44,decay:.024}),this._modalTone(t,{type:"sine",freqStart:380*n,freqEnd:240*n,pitchTime:.02,gain:.34,decay:.036}),a&&this._modalTone(t+.001,{type:"sine",freqStart:2460,freqEnd:2455,pitchTime:.25,gain:.22,attack:8e-4,decay:.34})})}playChimeNote(a,t=1){this._withRunningContext(e=>{let n=Math.min(1.15,Math.max(.45,t));this._noiseBurst(e,{freq:5600,q:3.6,gain:.14*n,attack:3e-4,decay:.006,room:!1}),this._modalTone(e,{type:"sine",freqStart:a,freqEnd:a,pitchTime:.01,gain:.36*n,attack:.002,decay:2.1}),this._modalTone(e,{type:"sine",freqStart:a*2.756,freqEnd:a*2.756,pitchTime:.01,gain:.11*n,attack:.001,decay:.65}),this._modalTone(e,{type:"sine",freqStart:a*5.404,freqEnd:a*5.404,pitchTime:.01,gain:.04*n,attack:8e-4,decay:.22})})}playPaperFlip(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.6,a)),n=this._rand(.88,1.12);this._noiseBurst(t,{pink:!0,freq:2400*n,q:.9,gain:.42*e,attack:.004,decay:.042}),this._noiseBurst(t+.006,{freq:4800*n,q:1.4,gain:.22*e,attack:.003,decay:.026,room:!1})})}playMarbleClink(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.3,a)),n=this._rand(.93,1.08);this._noiseBurst(t,{freq:7200*n,q:3.5,gain:.46*e,attack:2e-4,decay:.0045}),this._modalTone(t,{type:"sine",freqStart:4720*n,freqEnd:4700*n,pitchTime:.03,gain:.34*e,attack:2e-4,decay:.068}),this._modalTone(t,{type:"sine",freqStart:7680*n,freqEnd:7650*n,pitchTime:.02,gain:.2*e,attack:2e-4,decay:.042})})}playSafeDialClick(a=!1){this._withRunningContext(t=>{let e=this._rand(.97,1.03),n=a?1.25:1;this._noiseBurst(t,{freq:(a?2800:3500)*e,q:2.8,gain:.52*n,attack:3e-4,decay:.009}),this._modalTone(t,{type:"triangle",freqStart:(a?780:1080)*e,freqEnd:460*e,pitchTime:.011,gain:.36*n,decay:.019}),this._modalTone(t+.001,{type:"sine",freqStart:185*e,freqEnd:92*e,pitchTime:.03,gain:.4*n,decay:.042})})}playAbacusClack(a=1){this._withRunningContext(t=>{let e=Math.min(4,Math.max(1,a));for(let n=0;n<e;n++){let i=t+n*this._rand(.016,.026),l=this._rand(.92,1.08);this._noiseBurst(i,{pink:!0,freq:1950*l,q:2.4,gain:.54,attack:4e-4,decay:.013}),this._modalTone(i,{type:"triangle",freqStart:1480*l,freqEnd:920*l,pitchTime:.009,gain:.38,attack:4e-4,decay:.019}),this._modalTone(i,{type:"sine",freqStart:640*l,freqEnd:420*l,pitchTime:.012,gain:.28,attack:6e-4,decay:.024})}})}playMatchStrike(){this._withRunningContext(a=>{for(let e=0;e<6;e++){let n=a+e*.016;this._noiseBurst(n,{freq:this._rand(3e3,5600),q:1.8,gain:.34+e*.03,attack:.002,decay:.024,room:!1})}let t=a+.095;this._noiseBurst(t,{pink:!0,freq:620,q:.75,gain:.68,attack:.018,decay:.28}),this._noiseBurst(t+.01,{freq:2400,q:1.2,gain:.32,attack:.01,decay:.14}),this._modalTone(t,{type:"sine",freqStart:175,freqEnd:95,pitchTime:.08,gain:.26,attack:.012,decay:.14})})}playMatchBlowOut(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:880,q:.9,gain:.38,attack:.02,decay:.18}),this._noiseBurst(a+.015,{freq:2200,q:1.4,gain:.16,attack:.015,decay:.12,room:!1})})}playTimerWindTick(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:4100*t,q:3,gain:.34,attack:3e-4,decay:.0065,room:!1}),this._modalTone(a,{type:"triangle",freqStart:1420*t,freqEnd:880*t,pitchTime:.007,gain:.22,decay:.012,room:!1})})}playTimerEscapementTick(a=!0){this._withRunningContext(t=>{let e=a?1.06:.94;this._noiseBurst(t,{freq:3800*e,q:3.4,gain:.24,attack:3e-4,decay:.005,room:!1}),this._modalTone(t,{type:"triangle",freqStart:1850*e,freqEnd:1280*e,pitchTime:.005,gain:.16,decay:.009,room:!1})})}playTimerRing(){this._withRunningContext(a=>{for(let t=0;t<8;t++){let e=a+t*.055,n=Math.max(.35,1-t*.07);this._noiseBurst(e,{freq:5800,q:3.2,gain:.2*n,attack:3e-4,decay:.006,room:!1}),this._modalTone(e,{type:"sine",freqStart:2540,freqEnd:2535,pitchTime:.12,gain:.26*n,attack:5e-4,decay:t===7?.85:.14}),this._modalTone(e,{type:"sine",freqStart:5180,freqEnd:5160,pitchTime:.08,gain:.14*n,attack:5e-4,decay:t===7?.42:.09})}})}playFanButton(a=!1){this._withRunningContext(t=>{let e=a?.9:1.05;this._noiseBurst(t,{freq:3200*e,q:2,gain:.72,attack:4e-4,decay:.013}),this._noiseBurst(t+.01,{pink:!0,freq:1200*e,q:1.5,gain:.76,attack:8e-4,decay:.026}),this._modalTone(t,{type:"triangle",freqStart:780*e,freqEnd:310*e,pitchTime:.016,gain:.46,decay:.026}),this._modalTone(t+.008,{type:"sine",freqStart:205*e,freqEnd:94*e,pitchTime:.042,gain:.54,decay:.056})})}setFanBreeze(a){if(a<=0){if(this._fanNodes&&this.ctx){let{gain:t,src:e,hum:n}=this._fanNodes,i=this.ctx.currentTime;t.gain.setTargetAtTime(1e-4,i,.12);let l=this._fanNodes;this._fanNodes=null,setTimeout(()=>{try{e.stop(),n.stop()}catch{}},420)}return}this._withRunningContext(t=>{let e=[0,.14,.25,.38][a]||.18,n=[180,320,520,780][a]||400,i=[45,58,76,98][a]||65;if(this._fanNodes)this._fanNodes.lp.frequency.setTargetAtTime(n,t,.2),this._fanNodes.hum.frequency.setTargetAtTime(i,t,.2),this._fanNodes.gain.gain.setTargetAtTime(e,t,.18);else{let l=this.ctx.createBufferSource();l.buffer=this.pinkNoiseBuffer,l.loop=!0;let p=this.ctx.createBiquadFilter();p.type="lowpass",p.frequency.setValueAtTime(n,t),p.Q.value=.8;let h=this.ctx.createOscillator();h.type="sine",h.frequency.setValueAtTime(i,t);let f=this.ctx.createGain();f.gain.value=.18;let u=this.ctx.createGain();u.gain.setValueAtTime(1e-4,t),u.gain.setTargetAtTime(e,t,.22),l.connect(p),p.connect(u),h.connect(f),f.connect(u),u.connect(this.masterGain),l.start(t),h.start(t),this._fanNodes={src:l,lp:p,hum:h,gain:u}}})}playNeedleDrop(a=!0){this._withRunningContext(t=>{this._modalTone(t,{type:"sine",freqStart:a?135:175,freqEnd:52,pitchTime:.04,gain:.44,attack:.002,decay:.055}),this._noiseBurst(t,{pink:!0,freq:1400,q:1.4,gain:.34,attack:.002,decay:.028})})}playVinylPop(a=.5){this._withRunningContext(t=>{let e=this._rand(.75,1.35);this._noiseBurst(t,{freq:3800*e,q:2.2,gain:.22*a,attack:2e-4,decay:.0045,room:!1})})}setVinylFloor(a){if(!a){if(this._vinylNodes&&this.ctx){let{gain:t,src:e}=this._vinylNodes;t.gain.setTargetAtTime(1e-4,this.ctx.currentTime,.08),this._vinylNodes=null,setTimeout(()=>{try{e.stop()}catch{}},280)}return}this._withRunningContext(t=>{if(this._vinylNodes)return;let e=this.ctx.createBufferSource();e.buffer=this.pinkNoiseBuffer,e.loop=!0;let n=this.ctx.createBiquadFilter();n.type="bandpass",n.frequency.value=1850,n.Q.value=.65;let i=this.ctx.createGain();i.gain.setValueAtTime(1e-4,t),i.gain.setTargetAtTime(.075,t,.14),e.connect(n),n.connect(i),i.connect(this.masterGain),e.start(t),this._vinylNodes={src:e,gain:i}})}playKeyJingle(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.35,a)),n=this._rand(.88,1.14);this._noiseBurst(t,{freq:6200*n,q:3.4,gain:.36*e,attack:2e-4,decay:.007}),this._modalTone(t,{type:"sine",freqStart:3920*n,freqEnd:3900*n,pitchTime:.06,gain:.24*e,attack:3e-4,decay:.14}),this._modalTone(t,{type:"sine",freqStart:6480*n,freqEnd:6450*n,pitchTime:.04,gain:.16*e,attack:3e-4,decay:.085}),this._modalTone(t+.006,{type:"sine",freqStart:5120*n,freqEnd:5090*n,pitchTime:.04,gain:.12*e,attack:3e-4,decay:.07})})}playMatchScrapeGrain(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.55,a));this._noiseBurst(t,{freq:this._rand(2800,5400),q:1.7,gain:.38*e,attack:.001,decay:.018,room:!1}),this._noiseBurst(t+.005,{pink:!0,freq:this._rand(1400,2400),q:1.3,gain:.24*e,attack:.001,decay:.016,room:!1})})}playMatchFlare(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:580,q:.72,gain:.78,attack:.014,decay:.34}),this._noiseBurst(a+.008,{freq:2600,q:1.1,gain:.38,attack:.01,decay:.18}),this._modalTone(a,{type:"sine",freqStart:185,freqEnd:92,pitchTime:.09,gain:.32,attack:.01,decay:.16}),this._noiseBurst(a+.05,{freq:5400,q:3,gain:.2,attack:4e-4,decay:.008,room:!1})})}playCardboardRip(a=1){this._withRunningContext(t=>{let e=Math.min(1.25,Math.max(.6,a)),n=this._rand(.88,1.14);this._noiseBurst(t,{pink:!0,freq:1450*n,q:1.1,gain:.56*e,attack:.001,decay:.026}),this._noiseBurst(t+.006,{freq:3600*n,q:1.8,gain:.38*e,attack:6e-4,decay:.014,room:!1}),this._modalTone(t,{type:"triangle",freqStart:320*n,freqEnd:170*n,pitchTime:.014,gain:.22*e,decay:.022,room:!1})})}playCardboardTearEnd(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:1750,q:1.2,gain:.74,attack:.001,decay:.036}),this._noiseBurst(a,{freq:4400,q:1.6,gain:.44,attack:5e-4,decay:.018}),this._modalTone(a,{type:"sine",freqStart:220,freqEnd:110,pitchTime:.028,gain:.34,decay:.04})})}playCapBridgeSnap(a=0){this._withRunningContext(t=>{let e=this._rand(.94,1.06)*(1+a*.02);this._noiseBurst(t,{freq:4500*e,q:2.8,gain:.62,attack:3e-4,decay:.0075}),this._modalTone(t,{type:"triangle",freqStart:1620*e,freqEnd:820*e,pitchTime:.009,gain:.36,decay:.015}),this._modalTone(t+.001,{type:"sine",freqStart:420*e,freqEnd:240*e,pitchTime:.014,gain:.24,decay:.02})})}playCapHiss(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:5800,q:.9,gain:.52,attack:.018,decay:.42}),this._noiseBurst(a+.01,{pink:!0,freq:2400,q:1,gain:.26,attack:.025,decay:.34})})}playCorkSqueak(a=.5){this._withRunningContext(t=>{let e=480+a*240;this._modalTone(t,{type:"sine",freqStart:e,freqEnd:e*1.15,pitchTime:.032,gain:.14,attack:.006,decay:.038,room:!1}),this._noiseBurst(t,{pink:!0,freq:1100,q:2.2,gain:.12,attack:.004,decay:.028,room:!1})})}playCorkPop(){this._withRunningContext(a=>{this._modalTone(a,{type:"sine",freqStart:220,freqEnd:540,pitchTime:.012,gain:.85,attack:5e-4,decay:.075}),this._modalTone(a+.01,{type:"sine",freqStart:480,freqEnd:235,pitchTime:.048,gain:.72,attack:.002,decay:.095}),this._noiseBurst(a,{pink:!0,freq:1350,q:1.4,gain:.68,attack:5e-4,decay:.026}),this._noiseBurst(a,{freq:3400,q:2,gain:.36,attack:4e-4,decay:.014})})}playTissuePull(){this._withRunningContext(a=>{let t=this._rand(.92,1.08);this._noiseBurst(a,{pink:!0,freq:2200*t,q:.75,gain:.44,attack:.022,decay:.24}),this._noiseBurst(a+.04,{freq:5200*t,q:1.2,gain:.22,attack:.02,decay:.18,room:!1})})}playWatchWind(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.6,a)),n=this._rand(.97,1.03);this._noiseBurst(t,{freq:5800*n,q:3.8,gain:.36*e,attack:2e-4,decay:.0045,room:!1}),this._modalTone(t,{type:"sine",freqStart:3950*n,freqEnd:3820*n,pitchTime:.008,gain:.2*e,attack:2e-4,decay:.012,room:!1}),this._modalTone(t,{type:"triangle",freqStart:1620*n,freqEnd:1120*n,pitchTime:.006,gain:.18*e,attack:3e-4,decay:.01,room:!1})})}playDoorLatchRetract(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:2900,q:2,gain:.58,attack:6e-4,decay:.015}),this._modalTone(a,{type:"triangle",freqStart:620,freqEnd:260,pitchTime:.018,gain:.44,decay:.028}),this._modalTone(a+.002,{type:"sine",freqStart:175,freqEnd:88,pitchTime:.044,gain:.52,decay:.058})})}playDoorHandleReturn(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:2.2,gain:.64,attack:5e-4,decay:.013}),this._modalTone(a,{type:"triangle",freqStart:820,freqEnd:340,pitchTime:.015,gain:.42,decay:.025}),this._modalTone(a+.001,{type:"sine",freqStart:215,freqEnd:102,pitchTime:.036,gain:.48,decay:.05})})}playNailClip(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:5400*t,q:3,gain:.72,attack:2e-4,decay:.007}),this._modalTone(a,{type:"sine",freqStart:4250*t,freqEnd:4180*t,pitchTime:.035,gain:.34,attack:2e-4,decay:.048}),this._modalTone(a,{type:"sine",freqStart:6820*t,freqEnd:6750*t,pitchTime:.02,gain:.2,attack:2e-4,decay:.03}),this._modalTone(a,{type:"triangle",freqStart:1380*t,freqEnd:680*t,pitchTime:.01,gain:.36,decay:.018})})}playPlugSlide(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:this._rand(2400,3200),q:2.2,gain:.16,attack:.002,decay:.018,room:!1})})}playPlugSeat(a=!0){this._withRunningContext(t=>{let e=a?1.04:.92;this._noiseBurst(t,{pink:!0,freq:1320*e,q:1.6,gain:.72,attack:6e-4,decay:.022}),this._noiseBurst(t,{freq:3600*e,q:2.4,gain:.48,attack:4e-4,decay:.01}),this._modalTone(t,{type:"triangle",freqStart:740*e,freqEnd:290*e,pitchTime:.015,gain:.42,decay:.024}),this._modalTone(t+.001,{type:"sine",freqStart:195*e,freqEnd:96*e,pitchTime:.038,gain:.48,decay:.052})})}playSeatbeltSlide(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:this._rand(2600,3400),q:2.4,gain:.14,attack:.002,decay:.016,room:!1})})}playSeatbeltLock(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:3400,q:2.4,gain:.42,attack:4e-4,decay:.01}),this._modalTone(a,{type:"triangle",freqStart:1240,freqEnd:620,pitchTime:.012,gain:.34,decay:.02});let t=a+.014;this._noiseBurst(t,{freq:4400,q:2.8,gain:.82,attack:3e-4,decay:.013}),this._noiseBurst(t,{pink:!0,freq:1450,q:1.5,gain:.68,attack:5e-4,decay:.024}),this._modalTone(t,{type:"sine",freqStart:2550,freqEnd:2480,pitchTime:.028,gain:.3,attack:2e-4,decay:.045}),this._modalTone(t,{type:"sine",freqStart:168,freqEnd:74,pitchTime:.046,gain:.62,decay:.068})})}playSeatbeltEject(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:2900,q:2.2,gain:.45,attack:4e-4,decay:.009});let t=a+.013;this._noiseBurst(t,{freq:4800,q:2.6,gain:.78,attack:3e-4,decay:.014}),this._modalTone(t,{type:"triangle",freqStart:1960,freqEnd:940,pitchTime:.018,gain:.46,decay:.03}),this._modalTone(t,{type:"sine",freqStart:3250,freqEnd:3180,pitchTime:.036,gain:.24,decay:.056}),this._modalTone(t,{type:"sine",freqStart:220,freqEnd:96,pitchTime:.038,gain:.48,decay:.055})})}playIceDrop(a=.3){this._withRunningContext(t=>{let e=1-a*.14,n=this._rand(.96,1.04)*e;this._modalTone(t,{type:"sine",freqStart:310*n,freqEnd:690*n,pitchTime:.036,gain:.46,attack:.001,decay:.055}),this._noiseBurst(t+.004,{pink:!0,freq:1450*n,q:1,gain:.48,attack:.006,decay:.11}),this._noiseBurst(t+.018,{freq:4200*n,q:1.4,gain:.28,attack:.012,decay:.14});let i=t+.022;this._modalTone(i,{type:"sine",freqStart:3120*n,freqEnd:3112*n,pitchTime:.14,gain:.34,attack:4e-4,decay:.24}),this._modalTone(i,{type:"sine",freqStart:5480*n,freqEnd:5468*n,pitchTime:.09,gain:.2,attack:3e-4,decay:.16}),this._modalTone(i+.056,{type:"sine",freqStart:3680*n,freqEnd:3672*n,pitchTime:.1,gain:.18,attack:4e-4,decay:.15})})}playIceClink(a=.8){this._withRunningContext(t=>{let e=Math.min(1.15,Math.max(.25,a)),n=this._rand(.92,1.09);this._modalTone(t,{type:"sine",freqStart:3340*n,freqEnd:3330*n,pitchTime:.11,gain:.26*e,attack:3e-4,decay:.18}),this._modalTone(t,{type:"sine",freqStart:5920*n,freqEnd:5900*n,pitchTime:.07,gain:.16*e,attack:3e-4,decay:.12}),this._noiseBurst(t,{freq:6800*n,q:3.5,gain:.22*e,attack:2e-4,decay:.007,room:!1})})}playZiplocTooth(a=1,t=!0){this._withRunningContext(e=>{let n=Math.min(1.25,Math.max(.55,a)),i=t?1.08:.94,l=this._rand(.95,1.05)*i;this._noiseBurst(e,{freq:4950*l,q:3.4,gain:.44*n,attack:2e-4,decay:.0055,room:!1}),this._modalTone(e,{type:"triangle",freqStart:1780*l,freqEnd:1120*l,pitchTime:.006,gain:.24*n,attack:2e-4,decay:.011,room:!1}),this._noiseBurst(e,{pink:!0,freq:1850*l,q:1.5,gain:.16*n,attack:.001,decay:.014,room:!1})})}playCurtainGlider(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.45,a)),n=this._rand(.93,1.08);this._modalTone(t,{type:"sine",freqStart:3420*n,freqEnd:3390*n,pitchTime:.024,gain:.16*e,attack:4e-4,decay:.036}),this._noiseBurst(t,{freq:5200*n,q:2.6,gain:.24*e,attack:6e-4,decay:.012}),this._noiseBurst(t,{pink:!0,freq:1120*n,q:.85,gain:.28*e,attack:.008,decay:.075})})}playSharpenerShave(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.55,a)),n=this._rand(.94,1.06);this._noiseBurst(t,{pink:!0,freq:2450*n,q:1.7,gain:.44*e,attack:.003,decay:.034}),this._noiseBurst(t+.005,{freq:4650*n,q:2.2,gain:.26*e,attack:.002,decay:.022,room:!1}),this._modalTone(t,{type:"sawtooth",freqStart:285*n,freqEnd:240*n,pitchTime:.028,gain:.14*e,attack:.004,decay:.038})})}playSharpenerFreewheel(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:4200*t,q:3.4,gain:.28,attack:2e-4,decay:.005,room:!1}),this._modalTone(a,{type:"triangle",freqStart:1320*t,freqEnd:860*t,pitchTime:.007,gain:.16,decay:.012,room:!1})})}playDrawerRoll(a=1){this._withRunningContext(t=>{let e=Math.min(1.15,Math.max(.4,a)),n=this._rand(.95,1.05);this._noiseBurst(t,{pink:!0,freq:680*n,q:1.1,gain:.22*e,attack:.008,decay:.055}),this._noiseBurst(t,{freq:3100*n,q:2.2,gain:.11*e,attack:.003,decay:.024,room:!1})})}playDrawerDamperCatch(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:860,q:.9,gain:.28,attack:.025,decay:.26}),this._modalTone(a,{type:"sine",freqStart:240,freqEnd:155,pitchTime:.09,gain:.18,attack:.01,decay:.14})})}playDrawerCloseThud(a=!0){this._withRunningContext(t=>{let e=a?.56:.78;this._modalTone(t,{type:"sine",freqStart:a?128:162,freqEnd:56,pitchTime:.055,gain:e,attack:.001,decay:.088}),this._noiseBurst(t,{pink:!0,freq:a?520:880,q:1.2,gain:e*.65,attack:.001,decay:.032})})}playCarrotChop(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.7,a)),n=this._rand(.94,1.07);this._noiseBurst(t,{freq:4100*n,q:1.8,gain:.62*e,attack:4e-4,decay:.018}),this._noiseBurst(t+.003,{freq:6600*n,q:2.2,gain:.42*e,attack:3e-4,decay:.014,room:!1}),this._modalTone(t,{type:"triangle",freqStart:1520*n,freqEnd:780*n,pitchTime:.012,gain:.28*e,decay:.02});let i=t+.014;this._modalTone(i,{type:"sine",freqStart:215*n,freqEnd:88*n,pitchTime:.042,gain:.78*e,attack:5e-4,decay:.072}),this._modalTone(i,{type:"triangle",freqStart:465*n,freqEnd:290*n,pitchTime:.026,gain:.42*e,attack:5e-4,decay:.048}),this._noiseBurst(i,{pink:!0,freq:920*n,q:1.5,gain:.56*e,attack:5e-4,decay:.022})})}playFlashlightHalfPress(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:1450,q:1.6,gain:.26,attack:8e-4,decay:.014,room:!1}),this._modalTone(a,{type:"sine",freqStart:280,freqEnd:165,pitchTime:.018,gain:.22,decay:.024,room:!1})})}playFlashlightClick(a=!0){this._withRunningContext(t=>{let e=a?1.05:.94;this._noiseBurst(t,{freq:4700*e,q:2.8,gain:.76,attack:2e-4,decay:.01}),this._modalTone(t,{type:"triangle",freqStart:1920*e,freqEnd:860*e,pitchTime:.011,gain:.44,decay:.02}),this._modalTone(t+.001,{type:"sine",freqStart:268*e,freqEnd:118*e,pitchTime:.044,gain:.58,decay:.064}),this._noiseBurst(t+.001,{pink:!0,freq:1220*e,q:1.4,gain:.52,attack:5e-4,decay:.02})})}playEarbudCaseOpen(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:4100*t,q:2.6,gain:.54,attack:2e-4,decay:.0085}),this._modalTone(a,{type:"triangle",freqStart:1480*t,freqEnd:780*t,pitchTime:.01,gain:.36,decay:.018}),this._modalTone(a+.002,{type:"sine",freqStart:560*t,freqEnd:390*t,pitchTime:.022,gain:.34,decay:.036})})}playEarbudCaseClose(){this._withRunningContext(a=>{let t=this._rand(.97,1.03);this._noiseBurst(a,{freq:5200*t,q:3.1,gain:.78,attack:2e-4,decay:.0075}),this._noiseBurst(a,{pink:!0,freq:1750*t,q:1.8,gain:.62,attack:3e-4,decay:.016}),this._modalTone(a,{type:"triangle",freqStart:1980*t,freqEnd:920*t,pitchTime:.009,gain:.44,decay:.017}),this._modalTone(a+.001,{type:"sine",freqStart:320*t,freqEnd:165*t,pitchTime:.028,gain:.5,decay:.044})})}playSpinnerFlick(a=1){this._withRunningContext(t=>{let e=Math.min(1.2,Math.max(.45,a));this._noiseBurst(t,{pink:!0,freq:1480,q:1.4,gain:.34*e,attack:.001,decay:.026,room:!1}),this._modalTone(t,{type:"sine",freqStart:420,freqEnd:260,pitchTime:.024,gain:.22*e,decay:.034,room:!1})})}playSpinnerBrake(){this._withRunningContext(a=>{this._noiseBurst(a,{pink:!0,freq:720,q:1.2,gain:.42,attack:.001,decay:.032}),this._modalTone(a,{type:"sine",freqStart:185,freqEnd:88,pitchTime:.03,gain:.36,decay:.045})})}setSpinnerWhirr(a=0){let t=Math.max(0,Math.min(1,a));if(t<=.015||this.muted){if(this._spinnerNodes&&this.ctx){let h=this.ctx.currentTime,{gain:f,src:u,osc:o}=this._spinnerNodes;this._spinnerNodes=null;try{f.gain.cancelScheduledValues(h),f.gain.setTargetAtTime(1e-4,h,.04),setTimeout(()=>{try{u.stop()}catch{}try{o.stop()}catch{}},180)}catch{}}return}let e=this.ensureContext();if(!e||e.state!=="running")return;let n=e.currentTime;if(!this._spinnerNodes){let h=e.createBufferSource();h.buffer=this.pinkNoiseBuffer,h.loop=!0;let f=e.createBiquadFilter();f.type="bandpass",f.frequency.value=1100,f.Q.value=2.4;let u=e.createOscillator();u.type="sine",u.frequency.value=220;let o=e.createGain();o.gain.value=.05;let s=e.createGain();s.gain.value=1e-4,h.connect(f),f.connect(s),u.connect(o),o.connect(s),s.connect(this.masterGain),h.start(n),u.start(n),this._spinnerNodes={src:h,bp:f,osc:u,oscGain:o,gain:s}}let{bp:i,osc:l,gain:p}=this._spinnerNodes;i.frequency.setTargetAtTime(900+t*2800,n,.05),l.frequency.setTargetAtTime(140+t*460,n,.05),p.gain.setTargetAtTime(.025+Math.pow(t,1.35)*.24,n,.05)}playTallyClick(a=!1){this._withRunningContext(t=>{let e=this._rand(.97,1.03);this._noiseBurst(t,{freq:4800*e,q:3,gain:.68,attack:2e-4,decay:.008}),this._modalTone(t,{type:"triangle",freqStart:2240*e,freqEnd:1120*e,pitchTime:.009,gain:.38,decay:.017}),this._modalTone(t+.001,{type:"sine",freqStart:3650*e,freqEnd:3580*e,pitchTime:.018,gain:.22,decay:.032}),this._modalTone(t+.001,{type:"sine",freqStart:340*e,freqEnd:170*e,pitchTime:.022,gain:.36,decay:.035}),a&&this._noiseBurst(t+.012,{freq:5600*e,q:3.4,gain:.42,attack:2e-4,decay:.006,room:!1})})}playTallyReset(){this._withRunningContext(a=>{for(let t=0;t<6;t+=1){let e=a+t*.026,n=.94+t*.025;this._noiseBurst(e,{freq:4600*n,q:3.2,gain:.42,attack:2e-4,decay:.006,room:!1}),this._modalTone(e,{type:"triangle",freqStart:1950*n,freqEnd:1150*n,pitchTime:.007,gain:.24,decay:.012,room:!1})}})}playMagnetClack(){this._withRunningContext(a=>{let t=this._rand(.96,1.04);this._noiseBurst(a,{freq:6400*t,q:3.6,gain:.68,attack:2e-4,decay:.006}),this._modalTone(a,{type:"sine",freqStart:4850*t,freqEnd:4810*t,pitchTime:.025,gain:.34,attack:2e-4,decay:.04}),this._modalTone(a,{type:"sine",freqStart:7420*t,freqEnd:7380*t,pitchTime:.018,gain:.22,attack:2e-4,decay:.026})})}playRattlesnakeBuzz(a=1){this._withRunningContext(t=>{let e=Math.min(1.15,Math.max(.65,a)),n=0,i=20;for(let l=0;l<i;l+=1){let p=l/(i-1),h=.036*Math.pow(1-p*.72,1.35)+.0075,f=e*(.72-p*.42),u=(1+p*.34)*this._rand(.98,1.02),o=t+n;this._noiseBurst(o,{freq:6200*u,q:4,gain:.56*f,attack:15e-5,decay:.0045,room:l<4}),this._modalTone(o,{type:"sine",freqStart:4680*u,freqEnd:4620*u,pitchTime:.01,gain:.3*f,attack:15e-5,decay:.015,room:l<3}),this._modalTone(o,{type:"sine",freqStart:7650*u,freqEnd:7580*u,pitchTime:.008,gain:.18*f,attack:15e-5,decay:.011,room:!1}),n+=h}})}playBeerCapPop(){this._withRunningContext(a=>{this._noiseBurst(a,{freq:4400,q:2.8,gain:.52,attack:2e-4,decay:.008});let t=a+.01;this._modalTone(t,{type:"sine",freqStart:270,freqEnd:680,pitchTime:.011,gain:.88,attack:4e-4,decay:.068}),this._modalTone(t+.008,{type:"sine",freqStart:590,freqEnd:310,pitchTime:.042,gain:.66,attack:.001,decay:.088}),this._noiseBurst(t,{pink:!0,freq:1650,q:1.5,gain:.62,attack:4e-4,decay:.022}),this._noiseBurst(t+.025,{freq:6200,q:.85,gain:.36,attack:.02,decay:.42});let e=a+.19;this._modalTone(e,{type:"sine",freqStart:4920,freqEnd:4900,pitchTime:.05,gain:.24,attack:3e-4,decay:.09}),this._modalTone(e+.068,{type:"sine",freqStart:5240,freqEnd:5220,pitchTime:.04,gain:.16,attack:3e-4,decay:.07})})}playSqueegeeWipe(a=.85){this._withRunningContext(t=>{let e=Math.min(1.15,Math.max(.45,a)),n=this._rand(.95,1.06);this._noiseBurst(t,{pink:!0,freq:1550*n,q:1.1,gain:.26*e,attack:.012,decay:.095}),this._noiseBurst(t,{freq:4200*n,q:1.8,gain:.14*e,attack:.01,decay:.075,room:!1}),this._modalTone(t,{type:"sine",freqStart:620*n,freqEnd:590*n,pitchTime:.06,gain:.09*e,attack:.014,decay:.08,room:!1})})}};function C(r){let a=typeof window<"u"&&window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;if(a)try{switch(r){case"tick":a.selectionChanged?.();return;case"light":case"penDown":a.impact?.({style:"LIGHT"});return;case"key":case"pop":case"penUp":a.impact?.({style:"MEDIUM"});return;case"snapOn":case"snapOff":case"magnet":a.impact?.({style:"HEAVY"});return}}catch{}if(!(typeof navigator>"u"||typeof navigator.vibrate!="function"))try{switch(r){case"light":navigator.vibrate(6);break;case"tick":navigator.vibrate(4);break;case"snapOn":navigator.vibrate([16,10,8]);break;case"snapOff":navigator.vibrate([20,10,6]);break;case"key":navigator.vibrate(12);break;case"pop":navigator.vibrate(14);break;case"magnet":navigator.vibrate([18,8,10]);break;case"penDown":navigator.vibrate(9);break;case"penUp":navigator.vibrate(13);break}}catch{}}var me="tactilelab_unlocked_v1",ye="tactilelab_vip_all_v1",ve="tactilelab_privacy_ok_v1",be=new Set(["board","switch","keyboard","bubbles","knob","slider","pen","zippo","woodfish","popit","earbudcase","spinner","counter","magnets","iceglass","chopping","beeropener","squeegee","matchbox","drawer"]),dn=new Set(["bfe946c003432252","050339c5a7c7133d","68435fd223cdac31","8df2ffd307edbfac"]);function pn(r){let a=`TL#v2$${r}$KM2026`,t=2166136261,e=33554467;for(let n=0;n<a.length;n+=1){let i=a.charCodeAt(n);t^=i,t=Math.imul(t,16777619)>>>0,e^=i*31+n&255,e=Math.imul(e,2246822519)>>>0}return t.toString(16).padStart(8,"0")+e.toString(16).padStart(8,"0")}function un(r){let a=String(r||"").trim().toUpperCase().replace(/\s+/g,"");if(!a)return!1;if(dn.has(pn(a)))return!0;let t=/^TL-(\d{4})-(\d{2})$/.exec(a);return!!(t&&t[1].split("").map(Number).reduce((i,l)=>i+l,0)===Number(t[2]))}function hn(){let r=new Date;return`${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`}function fn(r){let a=2166136261;for(let t=0;t<r.length;t+=1)a^=r.charCodeAt(t),a=Math.imul(a,16777619);return a>>>0}var Ft=class{constructor(a=[]){this.allToyIds=a,this.unlockedSet=this._loadUnlocks(),this.isVipAll=localStorage.getItem(ye)==="1",this.privacyAccepted=localStorage.getItem(ve)==="1",this.dailyFreeSet=this._computeDailyFreeSet()}_loadUnlocks(){try{let a=localStorage.getItem(me);if(!a)return new Set;let t=JSON.parse(a);return new Set(Array.isArray(t)?t:[])}catch{return new Set}}_saveUnlocks(){try{localStorage.setItem(me,JSON.stringify(Array.from(this.unlockedSet)))}catch{}}_computeDailyFreeSet(){let a=this.allToyIds.filter(l=>!be.has(l));if(a.length===0)return new Set;let t=fn(`tactilelab-daily-${hn()}`),e=new Set,n=t%a.length,i=7;for(;e.size<Math.min(3,a.length);)e.add(a[n]),n=(n+i)%a.length;return e}getStatus(a){return this.isVipAll?"vip":be.has(a)?"free":this.unlockedSet.has(a)?"unlocked":this.dailyFreeSet.has(a)?"daily":"locked"}isAccessible(a){return this.getStatus(a)!=="locked"}unlockOne(a){this.unlockedSet.add(a),this._saveUnlocks()}redeemCode(a){if(!un(a))return!1;this.isVipAll=!0;try{localStorage.setItem(ye,"1")}catch{}return!0}acceptPrivacy(){this.privacyAccepted=!0;try{localStorage.setItem(ve,"1")}catch{}}getUnlockedCount(){if(this.isVipAll)return this.allToyIds.length;let a=0;for(let t of this.allToyIds)this.isAccessible(t)&&(a+=1);return a}async runRewardedAd(a,t){if(window.TactileAds&&typeof window.TactileAds.showRewardedVideo=="function"){let e=await window.TactileAds.showRewardedVideo({toyId:a});return e&&this.unlockOne(a),!!e}return new Promise(e=>{let n=5;t?.(n);let i=setInterval(()=>{n-=1,t?.(n),n<=0&&(clearInterval(i),this.unlockOne(a),e(!0))},1e3)})}};var ne="kaoru_gallery_lang";function xe(){try{let t=(new URLSearchParams(window.location.search).get("lang")||"").toLowerCase();if(t==="zh"||t==="en")return localStorage.setItem(ne,t),t}catch{}try{let a=localStorage.getItem(ne);if(a==="zh"||a==="en")return a}catch{}return(navigator.language||navigator.userLanguage||"en").toLowerCase().startsWith("zh")?"zh":"en"}function Se(r){try{localStorage.setItem(ne,r)}catch{}}var ie={zh:{pageTitle:"\u6307\u5C16\u89E3\u538B\u76D2 \xB7 TactileLab",backToGallery:"\u4F5C\u54C1\u96C6",backToGalleryAria:"\u8FD4\u56DE\u4E2A\u4EBA\u6E38\u620F\u4F5C\u54C1\u96C6",langSwitchLabel:"EN",langSwitchAria:"Switch to English",cleanModeTitle:"\u7EAF\u51C0\u89C6\u56FE (H)",cleanModeAria:"\u5207\u6362\u7EAF\u51C0\u89C6\u56FE",cleanExitTitle:"\u9000\u51FA\u7EAF\u51C0\u89C6\u56FE (H)",muteTitle:"\u58F0\u97F3\u5F00\u5173 (M)",muteAria:"\u5207\u6362\u58F0\u97F3",drawerBtnTitle:"\u5168\u90E8 67 \u4EF6\u6536\u7EB3\u76D2 (G)",drawerBtnAria:"\u6253\u5F00\u5168\u90E8\u6536\u7EB3\u76D2",drawerTitle:"\u6307\u5C16\u89E3\u538B\u76D2",drawerCloseAria:"\u5173\u95ED\u6536\u7EB3\u76D2",drawerCount:r=>`${r} \u4EF6`,searchPlaceholder:"\u641C\u7D22 67 \u4EF6\u65E5\u5E38\u5C0F\u7269\uFF08\u5982\uFF1A\u8033\u673A\u3001\u9640\u87BA\u3001\u51B0\u5757\u3001\u78C1\u94C1\u3001\u5564\u9152\u2026\uFF09",catAll:"\u5168\u90E8",catPress:"\u6309\u538B",catSlide:"\u6ED1\u62E8",catRotate:"\u65CB\u8F6C",catPhysics:"\u7269\u7406",statusDaily:"\u4ECA\u65E5\u9650\u514D",statusLocked:"\u652F\u6301\u8005\u89E3\u9501",vipUnlocked:"\u5DF2\u5168\u90E8\u89E3\u9501 \u2713",vipUnlockBtn:"\u5151\u6362\u7801\u5168\u89E3\u9501",webUnlockBadge:"\u652F\u6301\u8005\u5178\u85CF \xB7 20 \u514D\u8D39 + \u6BCF\u65E5 3 \u9650\u514D",webUnlockTitle:r=>`\u89E3\u9501\u300C${r}\u300D`,webUnlockDesc:"\u7F51\u9875\u7248\u4FDD\u7559 20 \u4EF6\u62DB\u724C\u5C0F\u7269\u6C38\u4E45\u514D\u8D39\uFF0C\u5E76\u6BCF\u65E5\u8F6E\u6362\u5F00\u653E 3 \u4EF6\u9650\u514D\u3002\u8F93\u5165\u652F\u6301\u8005\u5151\u6362\u7801\u5373\u53EF\u4E00\u6B21\u6027\u6C38\u4E45\u89E3\u9501\u5168\u90E8 67 \u4EF6\u624B\u4F5C\u3002",webUnlockPrimary:"\u8F93\u5165\u652F\u6301\u8005\u5151\u6362\u7801 \xB7 \u5168\u89E3\u9501 67 \u4EF6",webUnlockSupportAfdian:"\u524D\u5F80\u7231\u53D1\u7535\u83B7\u53D6\u5151\u6362\u7801",webUnlockSupportKofi:"\u5728 Ko-fi \u652F\u6301\u4F5C\u8005",webUnlockXHint:"\u4E5F\u53EF\u5728\u6211\u7684 X \u4E3B\u9875\u4E86\u89E3\u652F\u6301\u65B9\u5F0F",adUnlockBadge:"\u7CBE\u9009\u56FE\u9274 \xB7 \u96F6\u5F39\u7A97\u89E3\u9501",adUnlockTitle:r=>`\u89E3\u9501\u300C${r}\u300D`,adUnlockDesc:"\u770B 1 \u6B21\u77ED\u89C6\u9891\u5373\u53EF\u6C38\u4E45\u89E3\u9501\u672C\u4EF6\u5C0F\u7269\uFF0C\u7EDD\u65E0\u5F3A\u5236\u5F39\u7A97\u6253\u6270\u3002",adUnlockBtn:"\u770B 1 \u6B21\u89C6\u9891\u6C38\u4E45\u89E3\u9501",adUnlockWatching:r=>`\u6FC0\u52B1\u89C6\u9891\u64AD\u653E\u4E2D\uFF08${r}s\uFF09\u2026`,adUnlockRetry:"\u672A\u770B\u5B8C\u89C6\u9891\uFF0C\u70B9\u51FB\u91CD\u8BD5",adUnlockRedeemBtn:"\u6211\u6709\u652F\u6301\u8005\u5151\u6362\u7801 \xB7 \u4E00\u952E\u89E3\u9501\u5168\u90E8 67 \u4EF6",redeemTitle:"\u652F\u6301\u72EC\u7ACB\u4F5C\u8005 \xB7 \u6C38\u4E45\u5168\u89E3\u9501",redeemDesc:"\u6838\u5FC3 20 \u4EF6\u6C38\u4E45\u514D\u8D39\uFF0C\u6BCF\u65E5\u53E6\u8F6E\u6362 3 \u4EF6\u9650\u514D\u3002\u8F93\u5165\u652F\u6301\u8005\u5151\u6362\u7801\u5373\u53EF\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u6C38\u4E45\u89E3\u9501\u5168\u90E8 67 \u4EF6\u7269\u7406\u89E3\u538B\u624B\u4F5C\uFF1A",redeemPlaceholder:"\u8F93\u5165\u5151\u6362\u7801\uFF08\u5982\uFF1ATL-XXXX-XX\uFF09",redeemSubmit:"\u5151\u6362",redeemSuccess:"\u5151\u6362\u6210\u529F\uFF01\u5168\u90E8 67 \u4EF6\u89E3\u538B\u5C0F\u7269\u5DF2\u6C38\u4E45\u89E3\u9501\u3002",redeemInvalidWeb:"\u5151\u6362\u7801\u65E0\u6548\uFF0C\u8BF7\u6838\u5BF9\u5B57\u6BCD\u4E0E\u8FDE\u5B57\u7B26\u540E\u91CD\u8BD5\u3002",redeemInvalidApp:"\u5151\u6362\u7801\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5\u62FC\u5199\u540E\u91CD\u8BD5\u3002"},en:{pageTitle:"TactileLab \xB7 67 Everyday Tactile Objects",backToGallery:"Gallery",backToGalleryAria:"Back to Game Gallery",langSwitchLabel:"\u4E2D\u6587",langSwitchAria:"\u5207\u6362\u5230\u4E2D\u6587",cleanModeTitle:"Focus View (H)",cleanModeAria:"Toggle focus view",cleanExitTitle:"Exit Focus View (H)",muteTitle:"Toggle Sound (M)",muteAria:"Toggle sound",drawerBtnTitle:"All 67 Objects (G)",drawerBtnAria:"Open object tray",drawerTitle:"TactileLab",drawerCloseAria:"Close tray",drawerCount:r=>`${r} Objects`,searchPlaceholder:"Search 67 objects (switch, ice, keyboard, magnets, beer\u2026)",catAll:"All",catPress:"Press",catSlide:"Slide",catRotate:"Rotate",catPhysics:"Physics",statusDaily:"Free Today",statusLocked:"Supporter",vipUnlocked:"All Unlocked \u2713",vipUnlockBtn:"Redeem Code",webUnlockBadge:"Supporter \xB7 20 Free + 3 Daily",webUnlockTitle:r=>`Unlock \u201C${r}\u201D`,webUnlockDesc:"20 signature tactile objects are permanently free, plus 3 rotating daily picks. Enter a supporter code to unlock all 67 handcrafted pieces forever.",webUnlockPrimary:"Enter Supporter Code \xB7 Unlock All 67",webUnlockSupportAfdian:"Get a Code on Afdian",webUnlockSupportKofi:"Support on Ko-fi",webUnlockXHint:"Check my X profile for supporter codes & updates",adUnlockBadge:"Curated Collection \xB7 Zero Popups",adUnlockTitle:r=>`Unlock \u201C${r}\u201D`,adUnlockDesc:"Watch one short clip to unlock this object permanently\u2014never forced.",adUnlockBtn:"Watch Clip to Unlock",adUnlockWatching:r=>`Playing clip (${r}s)\u2026`,adUnlockRetry:"Clip incomplete \u2014 tap to retry",adUnlockRedeemBtn:"Have a supporter code? Unlock all 67",redeemTitle:"Support the Maker \xB7 Unlock All 67",redeemDesc:"20 flagship objects stay free forever alongside 3 daily rotating picks. Enter your supporter code below to permanently unlock all 67 objects in this browser:",redeemPlaceholder:"Enter code (e.g. TL-XXXX-XX)",redeemSubmit:"Unlock",redeemSuccess:"Unlocked! All 67 tactile objects are now yours forever.",redeemInvalidWeb:"Invalid code. Please double-check the characters and hyphens.",redeemInvalidApp:"Invalid code. Please double-check your spelling."}},ft={board:{zh:{name:"\u89E3\u538B\u684C\u9762",tag:"\u9996\u9875",touch:"6 \u4EF6\u539F\u7248\u5B9E\u7269\u540C\u5C4F\u76F4\u73A9 \xB7 \u5E95\u90E8\u5207\u6362\u5168\u90E8 67 \u6B3E",desktop:"6 \u4EF6\u539F\u7248\u5B9E\u7269\u540C\u5C4F\u76F4\u73A9 \xB7 \u652F\u6301 A S D F \u8FDE\u6572 / \u7A7A\u683C\u5F00\u706F"},en:{name:"Desk Board",tag:"Home",touch:"6 signature objects on one desk \xB7 browse all 67 below",desktop:"6 objects on one desk \xB7 press A S D F for keys, Space for light"},kw:"desk home six starter board switch keys"},switch:{zh:{name:"\u7535\u706F\u5F00\u5173",tag:"\u6309\u538B",touch:"\u8F7B\u6309\u5207\u6362\u5F00\u5173 \xB7 \u6309\u4F4F\u611F\u53D7\u5F39\u7C27\u84C4\u529B",desktop:"\u8F7B\u6309\u5207\u6362\u5F00\u5173 \xB7 \u6309\u4F4F\u611F\u53D7\u5F39\u7C27\u84C4\u529B \xB7 \u7A7A\u683C\u952E\u5207\u6362"},en:{name:"Wall Switch",tag:"Press",touch:"Tap upper/lower rocker \xB7 hold to feel spring tension",desktop:"Click or press Space \xB7 hold to feel the rocker spring preload"},kw:"light rocker wall lamp power toggle"},keyboard:{zh:{name:"\u673A\u68B0\u8F74\u4F53",tag:"\u8FDE\u6572",touch:"\u591A\u6307\u5FEB\u901F\u8FDE\u6572 \xB7 \u4E0A\u65B9\u53EF\u5207\u6362\u8F74\u4F53\u97F3\u8272",desktop:"\u652F\u6301\u952E\u76D8 A S D F \u56DB\u6307\u8FDE\u6572 \xB7 \u4E0A\u65B9\u5207\u6362\u97F3\u8272"},en:{name:"Mech Switches",tag:"Tap",touch:"Tap rapidly with multiple fingers \xB7 switch acoustics above",desktop:"Type A S D F freely \xB7 swap switch acoustics at the top"},kw:"keyboard keycap thock blue cherry mechanical typing"},bubbles:{zh:{name:"\u6C14\u6CE1\u819C",tag:"\u634F\u7206",touch:"\u70B9\u6309\u84C4\u529B\u300C\u5575\u300D\u7206\u5F00 \xB7 \u6309\u4F4F\u6ED1\u52A8\u4E00\u8DEF\u8FDE\u7206",desktop:"\u70B9\u6309\u84C4\u529B\u300C\u5575\u300D\u7206\u5F00 \xB7 \u6309\u4F4F\u6ED1\u52A8\u4E00\u8DEF\u8FDE\u7206"},en:{name:"Bubble Wrap",tag:"Pop",touch:"Press to pop \xB7 drag across the sheet for rapid bursts",desktop:"Click or drag across cells to pop \xB7 replace sheet anytime"},kw:"bubble wrap plastic pop squeeze packaging"},knob:{zh:{name:"\u68D8\u8F6E\u65CB\u94AE",tag:"\u60EF\u6027",touch:"\u5355\u6307\u753B\u5708\u62E8\u52A8 \xB7 \u7529\u624B\u53EF\u60EF\u6027\u81EA\u7531\u6ED1\u884C",desktop:"\u753B\u5708\u62D6\u62FD\u7529\u52A8\u6216\u6EDA\u8F6E\u62E8\u52A8 \xB7 \u611F\u53D7\u68D8\u8F6E\u963B\u5C3C\u60EF\u6027"},en:{name:"Ratchet Knob",tag:"Spin",touch:"Trace in circles \xB7 flick for smooth weighted coasting",desktop:"Drag in circles or scroll wheel \xB7 weighted detent inertia"},kw:"dial rotary encoder aluminum volume knob detent"},slider:{zh:{name:"\u78C1\u5438\u63A8\u724C",tag:"\u78C1\u5438",touch:"\u4E0A\u4E0B\u6413\u52A8\u91D1\u5C5E\u6ED1\u5757 \xB7 \u611F\u53D7\u4E09\u6863\u5F3A\u78C1\u5438\u5408",desktop:"\u4E0A\u4E0B\u62D6\u62FD\u6413\u52A8\u6216\u6309 \u2191 \u2193 \u65B9\u5411\u952E \xB7 \u4E09\u6863 N52 \u5F3A\u78C1\u5B9A\u4F4D"},en:{name:"Magnet Slider",tag:"Snap",touch:"Slide up and down \xB7 feel 3 crisp N52 magnetic stops",desktop:"Drag vertically or press \u2191 / \u2193 \xB7 3-stop N52 magnetic snap"},kw:"edc metal magnetic haptic slider fidget"},pen:{zh:{name:"\u5706\u73E0\u7B14",tag:"\u5F39\u7C27",touch:"\u6309\u4E0B\u300C\u5494\u300D\xB7 \u677E\u624B\u300C\u54D2\u300D\u4E24\u6BB5\u5F0F\u5F39\u7C27\u9501\u5B9A",desktop:"\u6309\u4F4F\u9F20\u6807\u6216\u7A7A\u683C\u952E\u300C\u5494\u300D\uFF0C\u677E\u5F00\u300C\u54D2\u300D\u9501\u51FA/\u6536\u56DE\u7B14\u5C16"},en:{name:"Click Pen",tag:"Spring",touch:"Press for the click \xB7 release for the two-stage latch",desktop:"Hold click or Space to click, release to lock/retract tip"},kw:"ballpoint pen retractable clicker stationery"},zippo:{zh:{name:"\u6253\u706B\u673A",tag:"\u91D1\u5C5E",touch:"\u5411\u4E0A\u6380\u5F00\u300C\u53EE\u2014\u2014\u300D\xB7 \u70B9\u6253\u706B\u8F6E\u64E6\u51FA\u706B\u82D7 \xB7 \u5411\u4E0B\u5408\u76D6\u300C\u556A\u300D",desktop:"\u70B9\u51FB\u6216\u4E0A\u4E0B\u6ED1\u52A8\u6380\u76D6/\u5408\u76D6 \xB7 \u5F00\u76D6\u540E\u70B9\u6253\u706B\u8F6E\u6216\u6309 F \u6253\u706B"},en:{name:"Brass Lighter",tag:"Metal",touch:"Flick lid open \xB7 strike flint wheel \xB7 snap shut",desktop:"Click or swipe lid open/closed \xB7 tap flint wheel or press F"},kw:"zippo flame fire brass flint metal clink"},toggles:{zh:{name:"\u91D1\u5C5E\u62E8\u6746",tag:"\u62E8\u6746",touch:"\u70B9\u6309\u6216\u4E0A\u4E0B\u62E8\u52A8 4 \u6839\u9540\u94EC\u91D1\u5C5E\u62E8\u6746",desktop:"\u70B9\u51FB\u3001\u4E0A\u4E0B\u62E8\u52A8\u6216\u6309\u6570\u5B57\u952E 1 2 3 4 \u8FDE\u7EED\u5207\u6362"},en:{name:"Toggle Bank",tag:"Flip",touch:"Flick any of the 4 chrome cockpit toggle switches",desktop:"Click, swipe, or press 1\u20134 to flip chrome toggle switches"},kw:"aircraft cockpit chrome metal switch lever"},zipper:{zh:{name:"\u91D1\u5C5E\u62C9\u94FE",tag:"\u62C9\u5408",touch:"\u4E0A\u4E0B\u62D6\u52A8\u91D1\u5C5E\u62C9\u5934 \xB7 \u611F\u53D7\u5BC6\u96C6\u8FDE\u7EED\u7684\u54AC\u5408\u9F7F\u611F",desktop:"\u4E0A\u4E0B\u62D6\u52A8\u91D1\u5C5E\u62C9\u5934 \xB7 \u611F\u53D7\u5BC6\u96C6\u8FDE\u7EED\u7684\u54AC\u5408\u9F7F\u611F"},en:{name:"Metal Zipper",tag:"Zip",touch:"Drag the brass pull up and down along interlocking teeth",desktop:"Drag the brass pull vertically \xB7 crisp brass tooth meshing"},kw:"zip brass fabric jacket pull slider"},lock:{zh:{name:"\u5BC6\u7801\u9501",tag:"\u6EDA\u8F6E",touch:"\u4E0A\u4E0B\u6413\u52A8\u6216\u6EDA\u8F6E\u7FFB\u52A8 3 \u5217\u6570\u5B57 \xB7 \u5BF9\u9F50\u5BC6\u7801\u300C\u5494\u5693\u300D\u5F39\u5F00",desktop:"\u4E0A\u4E0B\u6413\u52A8\u6216\u6EDA\u8F6E\u7FFB\u52A8 3 \u5217\u6570\u5B57 \xB7 \u5BF9\u9F50\u5BC6\u7801\u300C\u5494\u5693\u300D\u5F39\u5F00"},en:{name:"Combo Lock",tag:"Dial",touch:"Roll the 3 brass wheels \xB7 align target code to pop shackle",desktop:"Drag or scroll the 3 wheels \xB7 match the code to unlock"},kw:"padlock combination digits luggage brass"},cradle:{zh:{name:"\u725B\u987F\u6446",tag:"\u78B0\u649E",touch:"\u62D6\u62FD\u6700\u5DE6\u6216\u6700\u53F3\u4FA7\u94A2\u7403\u677E\u624B \xB7 \u542C\u6E05\u8106\u94A2\u7403\u8FDE\u51FB",desktop:"\u62D6\u62FD\u94A2\u7403\u677E\u624B\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u62C9\u8D77\u94A2\u7403"},en:{name:"Newton\u2019s Cradle",tag:"Clack",touch:"Pull an outer steel sphere and release for momentum clacks",desktop:"Drag a steel sphere or press Space to swing and collide"},kw:"pendulum balls physics steel desk momentum"},woodfish:{zh:{name:"\u5B9E\u6728\u6728\u9C7C",tag:"\u5171\u9E23",touch:"\u8F7B\u70B9\u6728\u9C7C \xB7 \u611F\u53D7\u6E29\u6DA6\u5B9E\u6728\u7A7A\u8154\u300C\u549A\u2014\u2014\u300D\u5171\u9E23",desktop:"\u70B9\u51FB\u6728\u9C7C\u6216\u6309\u7A7A\u683C\u952E\u6572\u51FB \xB7 \u611F\u53D7\u6E29\u6DA6\u5B9E\u6728\u5171\u9E23"},en:{name:"Woodfish",tag:"Zen",touch:"Tap the carved woodblock for warm hollow resonance",desktop:"Click or press Space to strike \xB7 calm hollow wood resonance"},kw:"temple zen wooden block meditation knock"},rotary:{zh:{name:"\u62E8\u53F7\u76D8",tag:"\u53D1\u6761",touch:"\u6309\u4F4F\u6570\u5B57\u5B54\u987A\u65F6\u9488\u8F6C\u5230\u91D1\u5C5E\u6321\u7247\u540E\u677E\u624B",desktop:"\u62D6\u4F4F\u6570\u5B57\u5B54\u987A\u65F6\u9488\u8F6C\u5230\u5E95\u677E\u624B \xB7 \u6216\u6309\u6570\u5B57\u952E 0-9 \u81EA\u52A8\u56DE\u5F39"},en:{name:"Rotary Dial",tag:"Wind",touch:"Spin a digit clockwise to the finger stop and let go",desktop:"Drag clockwise to the stop or type 0\u20139 for spring return"},kw:"vintage phone telephone dial retro spring"},camera:{zh:{name:"\u80F6\u7247\u5FEB\u95E8",tag:"\u5FEB\u95E8",touch:"\u6309\u4E0B\u5FEB\u95E8\u300C\u5494\u5693\u300D\xB7 \u62E8\u52A8\u8FC7\u7247\u6273\u624B\u4E0A\u5F26",desktop:"\u6309\u5FEB\u95E8\uFF08\u6216\u7A7A\u683C\uFF09\u62CD\u6444 \xB7 \u70B9\u6273\u624B\uFF08\u6216\u6309 W\uFF09\u8FC7\u7247\u4E0A\u5F26"},en:{name:"Film Shutter",tag:"Snap",touch:"Press shutter to shoot \xB7 pull advance lever to cock again",desktop:"Click shutter (Space) to shoot \xB7 advance lever (W) to wind"},kw:"leica analog 35mm camera shutter lever photo"},soda:{zh:{name:"\u6613\u62C9\u7F50",tag:"\u5F00\u7F50",touch:"\u70B9\u51FB\u6216\u5411\u4E0A\u6273\u5F00\u62C9\u73AF \xB7 \u542C\u300C\u556A\u2014\u5636\u300D\u78B3\u9178\u6CC4\u538B",desktop:"\u70B9\u51FB\u62C9\u73AF\u6216\u6309\u7A7A\u683C\u952E\u62C9\u5F00 \xB7 \u723D\u5B8C\u4E00\u952E\u6362\u65B0\u7F50"},en:{name:"Soda Can",tag:"Fizz",touch:"Pull the aluminum tab for a crisp pop and cold fizz",desktop:"Click tab or press Space to crack open a fresh chilled can"},kw:"drink aluminum pop tab carbonation fizz cola"},popit:{zh:{name:"\u706D\u9F20\u5148\u950B",tag:"\u7845\u80F6",touch:"\u70B9\u6309\u6216\u6ED1\u8FC7\u67D4\u96FE\u7845\u80F6\u6CE1 \xB7 \u6309\u5B8C\u70B9\u300C\u7FFB\u8F6C\u80CC\u9762\u300D\u65E0\u9650\u6309",desktop:"\u70B9\u6309\u6216\u6ED1\u8FC7\u67D4\u96FE\u7845\u80F6\u6CE1 \xB7 \u6309\u5B8C\u70B9\u300C\u7FFB\u8F6C\u80CC\u9762\u300D\u65E0\u9650\u6309"},en:{name:"Silicone Pop-It",tag:"Soft",touch:"Press or glide across matte silicone domes \xB7 flip to repeat",desktop:"Click or drag across silicone domes \xB7 flip side anytime"},kw:"popit dimple silicone rubber pastel fidget"},velcro:{zh:{name:"\u9B54\u672F\u8D34",tag:"\u6495\u62C9",touch:"\u5411\u4E0A\u6162\u6495\u6216\u731B\u6495\u300C\u523A\u5566\u2014\u2014\u300D\xB7 \u5411\u4E0B\u6309\u56DE\u300C\u6C99\u6C99\u300D\u7C98\u7262",desktop:"\u5411\u4E0A\u6162\u6495\u6216\u731B\u6495\u300C\u523A\u5566\u2014\u2014\u300D\xB7 \u5411\u4E0B\u6309\u56DE\u300C\u6C99\u6C99\u300D\u7C98\u7262"},en:{name:"Velcro Strip",tag:"Rip",touch:"Peel upward slowly or fast \xB7 press back down to re-grip",desktop:"Drag up to rip apart \xB7 drag down to press hook-and-loop shut"},kw:"hook loop rip tear fabric strap"},musicbox:{zh:{name:"\u516B\u97F3\u76D2",tag:"\u516B\u97F3",touch:"\u987A\u65F6\u9488\u753B\u5708\u6447\u52A8\u9EC4\u94DC\u6447\u628A \xB7 \u968F\u624B\u901F\u594F\u51FA\u94A2\u7247\u65CB\u5F8B",desktop:"\u987A\u65F6\u9488\u753B\u5708\u6447\u52A8\u3001\u6EDA\u8F6E\u6216\u6309\u4F4F\u7A7A\u683C\u952E \xB7 \u968F\u8F6C\u901F\u53EE\u549A\u6F14\u594F"},en:{name:"Music Box",tag:"Chime",touch:"Crank the brass handle clockwise at your own tempo",desktop:"Crank clockwise, scroll, or hold Space to play steel tines"},kw:"crank melody chime brass comb clockwork"},bolt:{zh:{name:"\u9EC4\u94DC\u95E8\u95E9",tag:"\u63D2\u9500",touch:"\u5411\u53F3\u63A8\u52A8\u9EC4\u94DC\u63D2\u9500\u843D\u5165\u5361\u69FD \xB7 \u70B9\u51FB\u4E5F\u53EF\u5FEB\u901F\u5F00\u5173",desktop:"\u5DE6\u53F3\u62D6\u52A8\u9EC4\u94DC\u63D2\u9500\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u4E00\u952E\u843D\u9501"},en:{name:"Brass Bolt",tag:"Latch",touch:"Slide the heavy brass bolt into its keeper \xB7 or tap to throw",desktop:"Drag horizontally or click/Space to throw the brass latch"},kw:"door lock deadbolt brass slide hardware"},spring:{zh:{name:"\u5F39\u7C27\u95E8\u6321",tag:"\u5F39\u52A8",touch:"\u5927\u89D2\u5EA6\u4E0A\u4E0B\u63B0\u5F2F\u80F6\u5934\u677E\u624B \xB7 \u611F\u53D7\u8D85\u5F3A\u300C\u5575\u5624\u5624\u5624\u2014\u2014\u300D",desktop:"\u4E0A\u4E0B\u5927\u5E45\u63B0\u5F2F\u8FD1 90\xB0 \u540E\u677E\u624B\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u5F39\u52A8"},en:{name:"Doorstop Spring",tag:"Twang",touch:"Bend the rubber tip far back and let it twang wildly",desktop:"Bend far up/down and release, or click/Space to twang"},kw:"boing twang coil door stopper wobble"},flipclock:{zh:{name:"\u7FFB\u9875\u65F6\u949F",tag:"\u7FFB\u9875",touch:"\u8FDE\u7EED\u70B9\u6309\u673A\u68B0\u7FFB\u9875 \xB7 \u542C\u6E05\u8106\u53F6\u7247\u300C\u556A\u54D2\u300D\u58F0",desktop:"\u70B9\u51FB\u3001\u6EDA\u8F6E\u6216\u6309\u7A7A\u683C\u952E\u8FDE\u7EED\u7FFB\u9875 \xB7 \u542C\u6E05\u8106\u53F6\u7247\u62CD\u51FB\u58F0"},en:{name:"Flip Clock",tag:"Flip",touch:"Tap repeatedly for crisp split-flap mechanical leaf snaps",desktop:"Click, scroll, or press Space to cascade split-flap leaves"},kw:"split flap retro desk clock mechanical time"},thumbstick:{zh:{name:"\u624B\u67C4\u6447\u6746",tag:"\u6447\u6746",touch:"360\xB0 \u63A8\u52A8\u649E\u51FB\u9650\u4F4D\u5708 \xB7 \u8F7B\u6309\u4E2D\u5FC3\u89E6\u53D1 L3 \u6E05\u8106\u5FAE\u52A8",desktop:"360\xB0 \u63A8\u52A8\u649E\u51FB\u9650\u4F4D\u5708 \xB7 \u8F7B\u6309\u4E2D\u5FC3\u89E6\u53D1 L3 \u6E05\u8106\u5FAE\u52A8"},en:{name:"Thumbstick",tag:"Stick",touch:"Roll 360\xB0 around the gate \xB7 tap center for crisp L3 click",desktop:"Drag 360\xB0 around the rim \xB7 click center for tactile L3 click"},kw:"gamepad controller analog joystick l3 click"},calc:{zh:{name:"\u8BA1\u7B97\u5668",tag:"\u6309\u952E",touch:"\u7ECF\u5178\u535A\u6717 ET66 \u5B9E\u4F53\u6309\u952E \xB7 \u968F\u4FBF\u4E71\u6309\u90FD\u80FD\u771F\u5B9E\u8FD0\u7B97",desktop:"\u9F20\u6807\u70B9\u51FB\u6216\u6570\u5B57\u952E\u76F4\u63A5\u6309 \xB7 \u590D\u53E4\u5B9E\u4F53\u6309\u952E\u56DE\u5F39"},en:{name:"Braun ET66",tag:"Keys",touch:"Classic Dieter Rams keys \xB7 fully working tactile calculator",desktop:"Click or type numbers \xB7 tactile retro calculator keys"},kw:"calculator dieter rams et66 braun buttons math"},cassette:{zh:{name:"\u78C1\u5E26\u5361\u5EA7",tag:"\u7434\u952E",touch:"\u6309 PLAY / \u5FEB\u8FDB\u673A\u68B0\u9501\u6B7B \xB7 \u6309 STOP \u4E00\u952E\u5F39\u8D77 \xB7 \u6309 EJECT \u7F13\u5F00\u4ED3\u95E8",desktop:"\u6309 PLAY / \u5FEB\u8FDB\u673A\u68B0\u9501\u6B7B \xB7 \u6309 STOP \u4E00\u952E\u5F39\u8D77 \xB7 \u6309 EJECT \u7F13\u5F00\u4ED3\u95E8"},en:{name:"Cassette Deck",tag:"Deck",touch:"Latch PLAY or FF \xB7 pop up with STOP \xB7 damp-open with EJECT",desktop:"Latch PLAY / FF \xB7 release with STOP \xB7 dampened EJECT door"},kw:"tape walkman retro piano keys analog audio"},chain:{zh:{name:"\u62C9\u7EF3\u53F0\u706F",tag:"\u62C9\u7EF3",touch:"\u5411\u4E0B\u62C9\u52A8\u91D1\u5C5E\u73E0\u94FE\u300C\u5494\u54D2\u300D\u5F00\u5173\u706F \xB7 \u677E\u624B\u73E0\u94FE\u81EA\u7136\u6446\u52A8",desktop:"\u5411\u4E0B\u62D6\u62FD\u73E0\u94FE\u6216\u6309\u7A7A\u683C\u952E\u62C9\u52A8\u5F00\u5173\u706F"},en:{name:"Pull-Chain Lamp",tag:"Pull",touch:"Pull the beaded brass chain down to click the warm bulb",desktop:"Pull the chain down or press Space to switch the lamp"},kw:"beaded chain table lamp bulb light swing"},coin:{zh:{name:"\u5F39\u786C\u5E01",tag:"\u7FFB\u8F6C",touch:"\u8F7B\u70B9\u786C\u5E01\u4E00\u5F39\u300C\u53EE\u2014\u2014\u300D\u51CC\u7A7A\u7FFB\u8F6C\u843D\u684C",desktop:"\u70B9\u51FB\u786C\u5E01\u6216\u6309\u7A7A\u683C\u952E\u5F39\u8D77 \xB7 \u542C\u91D1\u5C5E\u957F\u541F\u4E0E\u843D\u684C\u81EA\u65CB"},en:{name:"Coin Flip",tag:"Ring",touch:"Flick the brass coin skyward \xB7 hear it ring and spin down",desktop:"Click or press Space to toss \xB7 metallic ring & table settle"},kw:"toss brass currency spin ring desk"},typewriter:{zh:{name:"\u6253\u5B57\u673A",tag:"\u56DE\u8F66",touch:"\u8FDE\u6572\u6253\u5B57\u673A\u952E\u81F3\u54CD\u94C3\u300C\u53EE\u300D\xB7 \u62E8\u52A8\u5DE6\u4FA7\u56DE\u8F66\u6746\u300C\u6ECB\u62C9\u62C9\u2014\u2014\u5494\u300D",desktop:"\u952E\u76D8\u4EFB\u610F\u5B57\u6BCD\u6253\u5B57\u81F3\u300C\u53EE\u300D\u54CD\u94C3 \xB7 \u6309 Enter \u56DE\u8F66\u63A8\u6746"},en:{name:"Typewriter",tag:"Return",touch:"Tap keys until the margin bell dings \xB7 throw carriage return",desktop:"Type any letters until the bell dings \xB7 press Enter to return"},kw:"vintage carriage bell return typing mechanical"},chips:{zh:{name:"\u9676\u74F7\u7B79\u7801",tag:"\u78B0\u649E",touch:"\u70B9\u6309\u7B79\u7801\u5806\u542C\u6E05\u8106\u9676\u74F7\u6D17\u724C\u78B0\u649E \xB7 \u4E0B\u65B9\u53EF\u63A8\u5F00\u5408\u62E2",desktop:"\u70B9\u51FB\u7B79\u7801\u6216\u6309\u7A7A\u683C\u952E\u6D17\u724C\u78B0\u649E \xB7 \u611F\u53D7\u9AD8\u5BC6\u5EA6\u9676\u74F7\u8106\u54CD"},en:{name:"Poker Chips",tag:"Clink",touch:"Tap stack for crisp clay-ceramic shuffle clacks",desktop:"Click or press Space to riffle high-density ceramic chips"},kw:"casino ceramic clay stack shuffle clink"},snap:{zh:{name:"\u91D1\u5C5E\u6309\u6263",tag:"\u6309\u6263",touch:"\u70B9\u51FB\u9EC4\u94DC\u56DB\u5408\u6309\u6263 \xB7 \u611F\u53D7\u300C\u5494\u54D2\u300D\u6263\u7D27\u4E0E\u300C\u556A\u300D\u5F39\u5F00",desktop:"\u70B9\u51FB\u6309\u6263\u6216\u6309\u7A7A\u683C\u952E\u53CD\u590D\u6263\u5408\u4E0E\u6380\u5F00"},en:{name:"Snap Button",tag:"Snap",touch:"Tap the brass leather snap to fasten and pop open",desktop:"Click or press Space to snap shut and pop open"},kw:"jacket leather fastener brass stud pop"},pump:{zh:{name:"\u6309\u538B\u6CF5\u5934",tag:"\u963B\u5C3C",touch:"\u6309\u4F4F\u6CF5\u5934\u4E0B\u538B\u300C\u5657\u55E4\u300D\xB7 \u677E\u624B\u611F\u53D7\u963B\u5C3C\u56DE\u5F39\u5438\u6C14",desktop:"\u6309\u4F4F\u6CF5\u5934\u6216\u7A7A\u683C\u952E\u4E0B\u538B \xB7 \u677E\u624B\u611F\u53D7\u987A\u6ED1\u963B\u5C3C\u56DE\u5F39"},en:{name:"Pump Bottle",tag:"Damp",touch:"Press and hold the dispenser head \xB7 feel smooth rebound",desktop:"Hold click or Space to pump \xB7 silky hydraulic spring return"},kw:"soap lotion dispenser squeeze hydraulic"},tape:{zh:{name:"\u94A2\u5377\u5C3A",tag:"\u56DE\u5F39",touch:"\u5411\u53F3\u62C9\u51FA\u5E26\u523B\u5EA6\u9EC4\u94A2\u5C3A\u5E26 \xB7 \u677E\u624B\u300C\u5237\u62C9\u62C9\u2014\u556A\u300D\u9AD8\u901F\u5F39\u56DE",desktop:"\u62D6\u62FD\u62C9\u51FA\u5C3A\u5E26\u677E\u624B\u9AD8\u901F\u5F39\u56DE \xB7 \u70B9\u7EA2\u9ED1\u62E8\u94AE\u9501\u5B9A \xB7 \u7A7A\u683C\u952E\u8BD5\u62C9"},en:{name:"Tape Measure",tag:"Snap",touch:"Pull the yellow steel blade out \xB7 let go for whip retraction",desktop:"Drag blade out & release \xB7 toggle thumb lock or press Space"},kw:"steel ruler retract yellow tool carpenter"},shifter:{zh:{name:"\u6362\u6321\u6746",tag:"\u5165\u6863",touch:"\u5728 H \u578B\u91D1\u5C5E\u6321\u69FD\u4E2D\u63A8\u5165 1-5 \u6863\u4E0E R \u6863",desktop:"\u62D6\u62FD\u6362\u6321\u6746\u6216\u6309\u6570\u5B57\u952E 1\u20135 / R / N \u7CBE\u51C6\u673A\u68B0\u5165\u6863"},en:{name:"Manual Shifter",tag:"Gate",touch:"Slot the gated shifter smoothly through gears 1\u20135 and R",desktop:"Drag through the H-gate or press 1\u20135 / R / N to shift"},kw:"gearbox car stick shift gated manual transmission"},stapler:{zh:{name:"\u8BA2\u4E66\u673A",tag:"\u8BA2\u9488",touch:"\u6309\u4E0B\u5168\u91D1\u5C5E\u8BA2\u4E66\u673A \xB7 \u542C\u5E72\u8106\u300C\u5494\u5693\u300D\u8BA2\u7A7F\u7EB8\u53E0\u58F0",desktop:"\u70B9\u51FB\u8BA2\u4E66\u673A\u6216\u6309\u7A7A\u683C\u952E\u4E0B\u538B\u88C5\u8BA2"},en:{name:"Metal Stapler",tag:"Crunch",touch:"Press the all-metal stapler cleanly through a paper stack",desktop:"Click or press Space for a crisp metal staple crunch"},kw:"office desk stationery staple paper punch"},metronome:{zh:{name:"\u8282\u62CD\u5668",tag:"\u8282\u62CD",touch:"\u70B9\u51FB\u542F\u52A8\u6728\u8154\u949F\u6446 \xB7 \u8C03\u8282 BPM \u542C\u50AC\u7720\u300C\u55D2\u2014\u54D2\u2014\u54D2\u2014\u54D2\u300D\u56DB\u62CD\u5F8B\u52A8",desktop:"\u70B9\u51FB\u542F\u52A8\u6728\u8154\u949F\u6446 \xB7 \u8C03\u8282 BPM \u542C\u50AC\u7720\u300C\u55D2\u2014\u54D2\u2014\u54D2\u2014\u54D2\u300D\u56DB\u62CD\u5F8B\u52A8"},en:{name:"Metronome",tag:"Tempo",touch:"Start the wooden pendulum \xB7 tune BPM for warm 4/4 pulses",desktop:"Click to start the wooden pendulum \xB7 dial BPM up or down"},kw:"tempo rhythm pendulum wooden music beat"},chimes:{zh:{name:"\u94DD\u7BA1\u98CE\u94C3",tag:"\u6CDB\u97F3",touch:"\u624B\u6307\u8F7B\u62C2\u8FC7 5 \u6839\u94DD\u7BA1 \xB7 \u542C\u7A7A\u7075\u4E94\u58F0\u97F3\u9636\u91D1\u5C5E\u6CDB\u97F3",desktop:"\u9F20\u6807\u5212\u8FC7\u94DD\u7BA1\u6216\u6309 1\u20135 \u62C2\u52A8\u98CE\u94C3 \xB7 \u7A7A\u683C\u952E\u4E00\u9635\u6E05\u98CE"},en:{name:"Wind Chimes",tag:"Chime",touch:"Brush across the 5 aluminum tubes for pentatonic shimmer",desktop:"Sweep across tubes, press 1\u20135, or tap Space for a breeze"},kw:"pentatonic aluminum bell breeze ambient shimmer"},book:{zh:{name:"\u7FFB\u4E66\u9875",tag:"\u7FFB\u9875",touch:"\u6309\u4F4F\u4E66\u9875\u5DE6\u53F3\u5FEB\u901F\u6413\u7FFB \xB7 \u542C\u6CBB\u6108\u300C\u6C99\u6C99\u6C99\u5237\u2014\u2014\u300D\u7EB8\u9875\u58F0",desktop:"\u5DE6\u53F3\u62D6\u62FD\u6413\u7FFB\u3001\u6EDA\u8F6E\u6216\u6309\u7A7A\u683C\u952E\u5FEB\u901F\u7FFB\u9875"},en:{name:"Page Riffle",tag:"Paper",touch:"Thumb rapidly across book pages for soft papery rustles",desktop:"Drag across, scroll, or tap Space to riffle paper pages"},kw:"hardcover pages paper rustle library reading"},marbles:{zh:{name:"\u73BB\u7483\u5F39\u73E0",tag:"\u73BB\u7483",touch:"\u62E8\u52A8\u4EFB\u610F\u73BB\u7483\u5F39\u73E0\u4E92\u649E \xB7 \u70B9\u76D8\u9762\u6447\u6643\u5168\u90E8\u5F39\u73E0",desktop:"\u62D6\u62FD\u7529\u52A8\u73BB\u7483\u73E0\u4E92\u649E \xB7 \u6216\u6309\u7A7A\u683C\u952E\u6643\u52A8\u6728\u76D8"},en:{name:"Glass Marbles",tag:"Glass",touch:"Flick marbles into each other \xB7 tap wooden tray to shake",desktop:"Flick glass marbles or press Space to tilt the wooden tray"},kw:"spheres tray clink glass collision physics"},safe:{zh:{name:"\u91D1\u5E93\u8F6C\u76D8",tag:"\u91D1\u5E93",touch:"\u6162\u8F6C\u7CBE\u94A2\u5BC6\u7801\u8F6C\u76D8 \xB7 \u542C\u539A\u91CD\u91D1\u5C5E\u9F7F\u8F6E\u843D\u69FD\u58F0",desktop:"\u62D6\u62FD\u65CB\u8F6C\u6216\u6EDA\u8F6E\u62E8\u52A8 \xB7 \u8F6C\u5230 24 \u611F\u53D7\u91CD\u578B\u843D\u69FD\u58F0"},en:{name:"Vault Dial",tag:"Vault",touch:"Turn the heavy steel safe dial slowly \xB7 land on 24 to lock in",desktop:"Drag or scroll the heavy steel vault dial \xB7 align at 24"},kw:"bank safe steel tumbler lock heavy gear"},abacus:{zh:{name:"\u7EA2\u6728\u7B97\u76D8",tag:"\u7B97\u73E0",touch:"\u70B9\u51FB\u4EFB\u610F\u7B97\u73E0\u4E0A\u4E0B\u62E8\u52A8 \xB7 \u542C\u6E05\u8106\u5BC6\u96C6\u7684\u300C\u567C\u91CC\u556A\u5566\u300D",desktop:"\u70B9\u51FB\u7B97\u73E0\u6216\u6309\u6570\u5B57\u952E 1\u20135 \u62E8\u73E0 \xB7 \u611F\u53D7\u7EA2\u6728\u6E05\u8106\u649E\u51FB"},en:{name:"Rosewood Abacus",tag:"Beads",touch:"Flick rosewood beads up and down for crisp wooden clacks",desktop:"Click beads or press 1\u20135 for rapid rosewood clatter"},kw:"beads wood counting traditional clack"},matchbox:{zh:{name:"\u5212\u706B\u67F4",tag:"\u5212\u706B",touch:"\u538B\u7740\u4FA7\u9762\u78F7\u7802\u7EB8\u5212\u51FA\u706B\u82B1\u70B9\u71C3 \xB7 \u70B9\u706B\u82D7\u5439\u706D\u6362\u65B0",desktop:"\u62D6\u52A8\u706B\u67F4\u6CBF\u78F7\u7802\u7EB8\u5212\u51FA\u706B\u82B1\u70B9\u71C3 \xB7 \u7A7A\u683C\u952E\u5212\u71C3/\u5439\u706D"},en:{name:"Matchbox",tag:"Spark",touch:"Strike the match down the rough strip \xB7 tap flame to blow out",desktop:"Drag match along striker strip \xB7 Space to strike or blow out"},kw:"fire flame match strike sulfur wood spark"},timer:{zh:{name:"\u5B9A\u65F6\u5668",tag:"\u8BA1\u65F6",touch:"\u987A\u65F6\u9488\u62E7\u52A8\u53D1\u6761 \xB7 \u542C\u300C\u6EF4\u7B54\u300D\u5012\u8BA1\u65F6\u4E0E\u5F52\u96F6\u300C\u53EE\u94C3\u94C3\uFF01\u300D\u54CD\u94C3",desktop:"\u62D6\u62FD\u62E7\u52A8\u6216\u70B9\u4E0B\u65B9\u5FEB\u6377\u79D2\u6570 \xB7 \u5F52\u96F6\u54CD\u8D77\u6E05\u8106\u673A\u68B0\u95F9\u94C3"},en:{name:"Kitchen Timer",tag:"Wind",touch:"Twist clockwise to wind \xB7 hear crisp ticking and bell ring",desktop:"Drag dial or pick preset seconds \xB7 mechanical bell at zero"},kw:"clockwork ticking bell windup countdown"},fan:{zh:{name:"\u7535\u98CE\u6247\u952E",tag:"\u98CE\u901F",touch:"\u6309\u4E0B 1-2-3 \u673A\u68B0\u4E92\u9501\u542C\u67D4\u548C\u98CE\u58F0 \xB7 \u6309 0 \u952E\u300C\u556A\u300D\u5F39\u56DE\u9759\u97F3",desktop:"\u70B9\u51FB\u6216\u6309\u6570\u5B57\u952E 0 / 1 / 2 / 3 \u5207\u6362\u673A\u68B0\u4E92\u9501\u98CE\u901F\u6863\u4F4D"},en:{name:"Vintage Fan",tag:"Breeze",touch:"Press 1\u20133 interlocked speed buttons \xB7 tap 0 to pop off",desktop:"Click or press 0 / 1 / 2 / 3 for interlocked fan breezes"},kw:"retro desk fan interlock breeze white noise"},vinyl:{zh:{name:"\u9ED1\u80F6\u5531\u673A",tag:"\u9ED1\u80F6",touch:"\u70B9\u51FB\u5531\u81C2\u6216\u5531\u7247\u843D\u9488 \xB7 \u542C\u9ED1\u80F6\u6C99\u6C99\u58F0\u4E0E\u67D4\u548C\u567C\u556A",desktop:"\u70B9\u51FB\u5531\u81C2\u6216\u6309\u7A7A\u683C\u952E\u843D\u9488 / \u62AC\u81C2"},en:{name:"Vinyl Turntable",tag:"Crackle",touch:"Tap the tonearm to drop the needle for warm vinyl crackle",desktop:"Click tonearm or press Space to drop/lift the stylus"},kw:"record player lp needle static ambient warm"},keyring:{zh:{name:"\u94A5\u5319\u4E32",tag:"\u91D1\u5C5E",touch:"\u5DE6\u53F3\u62E8\u52A8\u6216\u70B9\u6309\u94AE\u6643\u52A8\u94A5\u5319\u4E32 \xB7 \u542C\u6E05\u8106\u91D1\u5C5E\u300C\u54D7\u5566\u53EE\u5F53\u300D",desktop:"\u5DE6\u53F3\u5212\u8FC7\u94A5\u5319\u4E32\u6216\u6309\u7A7A\u683C\u952E\u6643\u52A8 \xB7 \u611F\u53D7\u5C42\u53E0\u6E05\u8106\u91D1\u5C5E\u78B0\u649E"},en:{name:"Brass Keyring",tag:"Jingle",touch:"Sweep across the brass keys for layered metallic jingles",desktop:"Swipe keys or press Space to jingle the brass keyring"},kw:"keys brass pocket jingle chime metal"},parcel:{zh:{name:"\u6495\u5FEB\u9012\u7BB1",tag:"\u6495\u62C9",touch:"\u634F\u4F4F\u5DE6\u4FA7\u62C9\u5934\u4E00\u8DEF\u5411\u53F3\u731B\u6495\u5230\u5E95 \xB7 \u542C\u7545\u5FEB\u300C\u6ECB\u5566\u5566\u2014\u556A\u300D",desktop:"\u5411\u53F3\u62D6\u62FD\u6495\u5F00\u62C9\u6761\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u7545\u5FEB\u4E00\u952E\u6495\u5F00"},en:{name:"Parcel Tear",tag:"Zip",touch:"Grab the left pull-tab and rip straight across the cardboard",desktop:"Drag the cardboard tear strip right \xB7 or press Space to rip"},kw:"cardboard box shipping package rip unboxing"},bottlecap:{zh:{name:"\u62E7\u74F6\u76D6",tag:"\u62E7\u5F00",touch:"\u624B\u6307\u65CB\u8F6C\u62E7\u5F00\u74F6\u76D6 \xB7 \u611F\u53D7 6 \u683C\u9632\u76D7\u73AF\u9010\u4E00\u300C\u5494\u5494\u300D\u5D29\u65AD",desktop:"\u753B\u5708\u62D6\u62FD\u3001\u6EDA\u8F6E\u6216\u8FDE\u6309\u7A7A\u683C\u62E7\u65AD\u9632\u76D7\u73AF\u300C\u5494\u5494\u5494\u2014\u5636\uFF01\u300D"},en:{name:"Bottle Cap",tag:"Twist",touch:"Twist cap to snap all 6 tamper-seal bridges one by one",desktop:"Twist, scroll, or tap Space to snap the 6 seal bridges"},kw:"soda plastic twist tamper ring crack fizz"},cork:{zh:{name:"\u62D4\u7EA2\u9152\u585E",tag:"\u62D4\u585E",touch:"\u6309\u4F4F\u8F6F\u6728\u585E\u5411\u4E0A\u4F7F\u52B2\u62D4 \xB7 \u542C\u6D51\u539A\u723D\u8106\u300C\u5575\u2014\u2014!!\u300D",desktop:"\u5411\u4E0A\u62C9\u62FD\u8F6F\u6728\u585E\uFF08\u6216\u70B9\u51FB/\u7A7A\u683C\uFF09\xB7 \u611F\u53D7\u7A7A\u8154\u300C\u5575\u2014\u2014!!\u300D\u7206\u97F3"},en:{name:"Wine Cork",tag:"Pop",touch:"Pull the cork firmly upward for a resonant hollow pop",desktop:"Pull cork up (or click/Space) for a deep cellar pop"},kw:"bordeaux bottle uncork cellar pop hollow"},tissue:{zh:{name:"\u62BD\u7EB8\u76D2",tag:"\u62BD\u7EB8",touch:"\u634F\u4F4F\u7EB8\u89D2\u5411\u4E0A\u4E00\u62BD\u300C\u5237\u2014\u2014\u6C99\u300D\xB7 \u4E0B\u4E00\u5F20\u7ACB\u523B\u63A2\u5934\u65E0\u9650\u62BD",desktop:"\u5411\u4E0A\u62C9\u62FD\u7EB8\u5DFE\u3001\u70B9\u51FB\u6216\u8FDE\u6309\u7A7A\u683C\u952E\u65E0\u9650\u7545\u62BD"},en:{name:"Tissue Box",tag:"Pull",touch:"Pull soft tissues upward endlessly \u2014 the next pops right up",desktop:"Pull up, click, or tap Space for endless crisp tissue pulls"},kw:"kleenex paper box endless pull soft"},watch:{zh:{name:"\u673A\u68B0\u8868\u51A0",tag:"\u4E0A\u94FE",touch:"\u4E0A\u4E0B\u6413\u52A8\u53F3\u4FA7\u7CBE\u94A2\u8868\u51A0\u4E0A\u53D1\u6761 \xB7 \u542C\u7EC6\u5BC6\u300C\u6ECB\u5494-\u6ECB\u5494\u300D",desktop:"\u4E0A\u4E0B\u62D6\u62FD\u8868\u51A0\u3001\u6EDA\u8F6E\u6216\u8FDE\u6309\u7A7A\u683C\u4E0A\u94FE \xB7 \u770B\u91D1\u8272\u6446\u8F6E\u52A0\u901F\u9707\u8361"},en:{name:"Watch Crown",tag:"Wind",touch:"Roll the knurled steel crown to wind the golden balance wheel",desktop:"Drag crown, scroll, or tap Space to wind the mainspring"},kw:"horology mechanical wristwatch crown gear"},doorhandle:{zh:{name:"\u95E8\u628A\u624B",tag:"\u4E0B\u538B",touch:"\u5411\u4E0B\u6309\u538B\u62C9\u4E1D\u95E8\u628A\u624B \xB7 \u611F\u53D7\u9501\u820C\u7F29\u8FDB\u4E0E\u626D\u7C27\u56DE\u5F39",desktop:"\u5411\u4E0B\u62D6\u62FD\u6216\u6309\u4F4F\u7A7A\u683C\u952E\u4E0B\u538B\u95E8\u628A\u624B \xB7 \u677E\u624B\u5E72\u8106\u56DE\u5F39"},en:{name:"Door Handle",tag:"Press",touch:"Press the brushed lever down \xB7 feel latch & spring return",desktop:"Drag down or hold Space to depress the brushed door lever"},kw:"lever latch steel brass hardware spring"},clipper:{zh:{name:"\u6307\u7532\u526A",tag:"\u526A\u5207",touch:"\u6309\u538B\u7CBE\u94A2\u6760\u6746\u542C\u6E05\u8106\u300C\u5494\u5693\uFF01\u300D\xB7 \u652F\u6301\u6298\u53E0\u6536\u8D77\u538B\u6746",desktop:"\u70B9\u51FB\u6307\u7532\u526A\u6216\u6309\u7A7A\u683C\u952E\u6E05\u8106\u526A\u5207 \xB7 \u4E0A\u65B9\u53EF\u6298\u53E0\u6536\u8D77"},en:{name:"Nail Clipper",tag:"Snip",touch:"Press the stainless lever for sharp snips \xB7 fold flat above",desktop:"Click or press Space to snip \xB7 fold lever closed above"},kw:"stainless steel snip lever grooming click"},wallplug:{zh:{name:"\u63D2\u5934\u63D2\u5EA7",tag:"\u63D2\u62D4",touch:"\u5411\u5DE6\u63A8\u5165\u63D2\u5934\u300C\u5494\u54D2\u300D\u901A\u7535 \xB7 \u5411\u53F3\u62D4\u51FA\u53CD\u590D\u63D2\u62D4",desktop:"\u5DE6\u53F3\u62D6\u62FD\u63D2\u62D4\u63D2\u5934\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u5E72\u8106\u63D2\u62D4"},en:{name:"Wall Plug",tag:"Plug",touch:"Push the plug snugly into the socket \xB7 pull back out",desktop:"Drag to plug/unplug, or click/Space for firm contact snap"},kw:"outlet socket power cord electric plug"},seatbelt:{zh:{name:"\u5B89\u5168\u5E26\u6263",tag:"\u5361\u6263",touch:"\u5411\u4E0B\u62C9\u5165\u91D1\u5C5E\u9501\u820C\u300C\u5494\u54D2\u300D\u9501\u7D27 \xB7 \u6309\u7EA2\u8272 PRESS \u5F39\u5F00",desktop:"\u5411\u4E0B\u62D6\u62FD\u6216\u70B9\u6309\u63D2\u5165\u9501\u820C\uFF0C\u6309\u7EA2\u952E\u6216\u7A7A\u683C\u952E\u5FAA\u73AF\u6263\u5408\u4E0E\u5F39\u5F00"},en:{name:"Seatbelt Buckle",tag:"Click",touch:"Slide the metal tongue in to lock \xB7 press red PRESS to eject",desktop:"Drag or click to latch \xB7 hit red PRESS or Space to eject"},kw:"car buckle safety latch click red button"},iceglass:{zh:{name:"\u51B0\u5757\u676F",tag:"\u8106\u54CD",touch:"\u70B9\u6309\u676F\u53E3\u6295\u4E0B\u51B0\u5757\u300C\u53EE\u549A\u300D\u5165\u6C34 \xB7 \u5DE6\u53F3\u8F7B\u6643\u6447\u676F\u542C\u8106\u54CD",desktop:"\u70B9\u51FB\u6216\u6309\u7A7A\u683C\u6295\u5165\u51B0\u5757\uFF0C\u5DE6\u53F3\u62D6\u62FD\u8F7B\u6643\u676F\u8EAB\u542C\u51B0\u5757\u78B0\u676F"},en:{name:"Ice Glass",tag:"Clink",touch:"Tap to drop crystal ice cubes \xB7 drag sideways to swirl & clink",desktop:"Click or Space to drop ice \xB7 drag horizontally to swirl glass"},kw:"whiskey rocks crystal water ice cube clink splash"},ziploc:{zh:{name:"\u5BC6\u5C01\u888B",tag:"\u9501\u9C9C",touch:"\u5DE6\u53F3\u6ED1\u52A8\u767D\u8272\u6ED1\u5757\u5BC6\u5C01\u888B\u53E3 \xB7 \u84DD\u7EA2\u53CC\u8F68\u54AC\u5408\u53D8\u7D2B",desktop:"\u5DE6\u53F3\u62D6\u62FD\u6ED1\u5757\u542C\u300C\u6ECB\u5494\u5494\u300D\u5BC6\u5C01\u58F0\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u4E00\u952E\u62C9\u5408"},en:{name:"Ziploc Bag",tag:"Seal",touch:"Slide the white zipper slider \xB7 blue & red tracks lock purple",desktop:"Drag slider or press Space to zip-seal the dual-color track"},kw:"freezer bag slider seal track kitchen plastic"},curtain:{zh:{name:"\u8F68\u9053\u7A97\u5E18",tag:"\u6ED1\u8F68",touch:"\u5DE6\u53F3\u62D6\u62FD\u4EFB\u4E00\u4FA7\u4E9A\u9EBB\u7A97\u5E18\u62C9\u5F00\u9633\u5149 \xB7 \u542C\u91D1\u5C5E\u6ED1\u73AF\u6E05\u8106\u54D7\u5566",desktop:"\u5DE6\u53F3\u62D6\u62FD\u7A97\u5E18\u6ED1\u8F68\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u987A\u6ED1\u62C9\u5F00\u4E0E\u5408\u62E2"},en:{name:"Curtain Track",tag:"Glide",touch:"Sweep the linen drapes open for warm afternoon sun & ring glides",desktop:"Drag drapes sideways or click/Space to open and close"},kw:"linen drapes window rings sunlight glide"},sharpener:{zh:{name:"\u524A\u94C5\u7B14\u673A",tag:"\u624B\u6447",touch:"\u987A\u65F6\u9488\u753B\u5708\u8F6C\u52A8\u7EA2\u8272\u624B\u6447\u67C4 \xB7 \u611F\u53D7\u6728\u5C51\u6C99\u5494\u524A\u5207\u624B\u611F",desktop:"\u9F20\u6807\u987A\u65F6\u9488\u753B\u5708\u6447\u67C4 / \u6EDA\u8F6E / \u6309\u4F4F\u7A7A\u683C\u952E\u6447\u52A8\u524A\u94C5\u7B14"},en:{name:"Pencil Sharpener",tag:"Crank",touch:"Crank the red handle clockwise for crisp cedar-shaving crunch",desktop:"Crank clockwise, scroll, or hold Space to sharpen cedar tip"},kw:"hand crank wood shavings school desk stationery"},drawer:{zh:{name:"\u963B\u5C3C\u62BD\u5C49",tag:"\u963B\u5C3C",touch:"\u4E0A\u4E0B\u63A8\u62C9\u80E1\u6843\u6728\u62BD\u5C49 \xB7 \u8F7B\u63A8\u5373\u53EF\u89E6\u53D1\u6DB2\u538B\u7F13\u51B2\u9759\u97F3\u5438\u5408",desktop:"\u4E0A\u4E0B\u62D6\u62FD\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u63A8\u62C9\u62BD\u5C49\uFF0C\u4F53\u9A8C\u6700\u540E 30% \u6DB2\u538B\u7F13\u95ED"},en:{name:"Soft-Close Drawer",tag:"Glide",touch:"Nudge the walnut drawer shut \xB7 feel hydraulic slow-close pull-in",desktop:"Drag or click/Space \xB7 feel the final 30% hydraulic damper"},kw:"walnut cabinet furniture damper hydraulic slide"},chopping:{zh:{name:"\u7827\u677F\u5207\u83DC",tag:"\u5207\u83DC",touch:"\u70B9\u6309\u5207\u4E00\u5200 \xB7 \u957F\u6309\u8FDB\u5165\u4E3B\u53A8\u54D2\u54D2\u54D2\u8FDE\u5207\u6A21\u5F0F",desktop:"\u70B9\u51FB\u3001\u957F\u6309\u6216\u6309\u7A7A\u683C\u952E\u5728\u7827\u677F\u4E0A\u723D\u5FEB\u5207\u80E1\u841D\u535C"},en:{name:"Chopping Board",tag:"Chop",touch:"Tap for a crisp slice \xB7 hold for rapid chef-knife chopping",desktop:"Click, hold, or press Space to slice crisp carrot rounds"},kw:"knife carrot kitchen wood board slice cooking asmr"},flashlight:{zh:{name:"\u6218\u672F\u624B\u7535",tag:"\u5C3E\u6309",touch:"\u6DF1\u6309\u5DE6\u4FA7\u6A59\u8272\u6A61\u80F6\u5C3E\u6309\u300C\u5494\u54D2\u300D\u6362\u6321 \xB7 \u5173/\u67D4\u5149/\u5F3A\u5149/\u7206\u95EA",desktop:"\u6309\u538B\u5C3E\u90E8\u5F00\u5173\u6216\u6309\u7A7A\u683C\u952E\u4F53\u9A8C\u673A\u68B0\u53CD\u5411\u5F00\u5173\uFF1A\u67D4\u5149/\u5F3A\u5149/\u7206\u95EA"},en:{name:"Tactical Torch",tag:"Click",touch:"Deep-press the orange tail switch \xB7 cycle Low / High / Strobe",desktop:"Click tail cap or press Space \xB7 reverse-clicky beam modes"},kw:"flashlight torch beam strobe edc tail switch"},earbudcase:{zh:{name:"\u8033\u673A\u78C1\u5438\u76D2",tag:"\u78C1\u5438",touch:"\u8F7B\u70B9\u4E00\u4E0B\u6216\u4E0A\u4E0B\u8F7B\u6ED1 \xB7 \u65E0\u9650\u76D8\u78C1\u5438\u76D6\u300C\u556A\u2014\u54D2\u300D",desktop:"\u70B9\u51FB\u3001\u4E0A\u4E0B\u62D6\u62FD\u6216\u6309\u7A7A\u683C\u952E\uFF0C\u4F53\u9A8C\u4E1D\u6ED1\u78C1\u5438\u7FFB\u76D6"},en:{name:"Earbud Case",tag:"Snap",touch:"Tap or flick up & down for crisp magnetic lid snaps",desktop:"Click, swipe vertically, or press Space to flip the magnetic lid"},kw:"airpods bluetooth wireless case magnet hinge flip"},spinner:{zh:{name:"\u6307\u5C16\u9640\u87BA",tag:"\u98DE\u8F6C",touch:"\u8F7B\u70B9\u6216\u62E8\u52A8\u9EC4\u94DC\u7FFC\u7247\u6781\u901F\u98DE\u8F6C \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u77AC\u95F4\u6025\u505C",desktop:"\u70B9\u51FB/\u62E8\u52A8\u6216\u8FDE\u6309\u7A7A\u683C\u7ED9\u9640\u87BA\u52A0\u901F\uFF0C\u6309\u4F4F\u4E2D\u5FC3\u76D6\u6025\u505C"},en:{name:"Brass Spinner",tag:"Spin",touch:"Flick the machined brass arms \xB7 press center cap to brake",desktop:"Flick or tap Space to accelerate \xB7 hold center cap to brake"},kw:"fidget spinner bearing gyro brass inertia"},counter:{zh:{name:"\u673A\u68B0\u8BA1\u6570\u5668",tag:"\u72C2\u6309",touch:"\u72C2\u6309\u9876\u90E8\u4E0D\u9508\u94A2\u5927\u94AE\u300C\u5494\u54D2\u300D\u7FFB\u6570 \xB7 \u70B9\u53F3\u4FA7\u65CB\u94AE\u4E00\u952E\u5F52\u96F6",desktop:"\u70B9\u51FB\u9876\u94AE\u6216\u8FDE\u6309\u7A7A\u683C\u952E\u8BA1\u6570\uFF0C\u70B9\u51FB\u53F3\u4FA7\u65CB\u94AE\u6216\u6309 R \u952E\u5F52\u96F6"},en:{name:"Tally Counter",tag:"Click",touch:"Mash the steel plunger to count \xB7 twist side knob to zero",desktop:"Click plunger or tap Space to count \xB7 side knob or R to reset"},kw:"clicker handheld mechanical digits steel counter"},magnets:{zh:{name:"\u54CD\u5C3E\u86C7\u78C1\u94C1",tag:"\u6ECB\u6ECB",touch:"\u70B9\u4E00\u4E0B\u629B\u8D77\u5F3A\u78C1\u94C1 \xB7 \u6216\u6A2A\u5411\u62C9\u5F00\u677E\u624B\u542C\u300C\u6ECB\u6ECB\u6ECB\u6ECB\u300D",desktop:"\u70B9\u51FB\u3001\u62C9\u5F00\u677E\u624B\u6216\u6309\u7A7A\u683C\u952E\uFF0C\u542C\u9ED1\u9668\u77F3\u5F3A\u78C1\u300C\u6ECB\u6ECB\u6ECB\u6ECB\u300D\u5438\u5408"},en:{name:"Rattle Magnets",tag:"Buzz",touch:"Toss or pull the hematite magnets apart for singing buzzes",desktop:"Click, pull apart, or press Space for rapid magnetic buzz"},kw:"hematite singing buzzing magnets physics rattle"},beeropener:{zh:{name:"\u51B0\u5564\u9152\u5F00\u76D6",tag:"\u8D77\u76D6",touch:"\u8F7B\u70B9\u4E00\u4E0B\u6216\u5411\u4E0A\u64AC\u8D77\u5F00\u74F6\u5668 \xB7 \u65E0\u9650\u5F00\u51B0\u9547\u5564\u9152",desktop:"\u70B9\u51FB\u3001\u5411\u4E0A\u62D6\u62FD\u6216\u6309\u7A7A\u683C\u952E\u64AC\u5F00\u7687\u51A0\u74F6\u76D6\uFF0C\u81EA\u52A8\u6362\u65B0\u74F6"},en:{name:"Beer Opener",tag:"Pop",touch:"Tap or pry upward to pop crown caps off chilled bottles",desktop:"Click, drag up, or press Space to pry open chilled bottles"},kw:"bottle opener crown cap beer fizz bar drink"},squeegee:{zh:{name:"\u73BB\u7483\u522E\u6C34\u677F",tag:"\u522E\u6C34",touch:"\u624B\u6307\u62D6\u7740\u522E\u6C34\u677F\u4E00\u626B\u6EE1\u7A97\u96E8\u73E0 \xB7 \u8F7B\u70B9\u4E5F\u53EF\u81EA\u52A8\u6574\u7A97\u522E\u51C0",desktop:"\u9F20\u6807\u62D6\u62FD\u522E\u6C34\u677F\u522E\u51C0\u96E8\u73E0\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u4E00\u952E\u522E\u51C0"},en:{name:"Window Squeegee",tag:"Wipe",touch:"Drag rubber blade across misty rain glass \xB7 tap for auto-sweep",desktop:"Drag squeegee across rainy glass \xB7 click or Space to auto-wipe"},kw:"rain window glass fog wiper rubber bokeh clean"}};function Ht(r,a){return ft[r]?.[a]?.name||ft[r]?.zh?.name||r}function re(r,a){return ft[r]?.[a]?.tag||ft[r]?.zh?.tag||""}function se(r,a,t,e){let n=ft[r]?.[a];if(!n)return e||"";if(r==="switch"&&a==="en"&&typeof e=="string"){let l=e.includes("\u5173\u706F")?"Tap upper rocker to turn off":"Tap lower rocker to turn on";return t?`${l} \xB7 hold to feel spring preload`:`${l} \xB7 hold for spring preload \xB7 Space to toggle`}return t?n.touch:n.desktop}function we(r){let a=ft[r];return a?`${r} ${a.zh.name} ${a.zh.tag} ${a.en.name} ${a.en.tag} ${a.kw||""}`.toLowerCase():r}var gn=new Map([["\u5269\u4F59","Left"],["\u76EE\u6807\u5BC6\u7801","Target"],["\u6E05\u76D8\u5F52\u96F6","Clear Abacus"],["\u94FA\u4E00\u5F20\u65B0\u819C","Fresh Sheet"],["\u6362\u65B0\u80E1\u841D\u535C","Fresh Carrot"],["\u6362\u7EC4\u5BC6\u7801","New Code"],["\u5012\u7A7A\u91CD\u6765","Empty Glass"],["\u6362\u4E00\u74F6\u65B0\u6C7D\u6C34","New Bottle"],["\u6362\u4E00\u7F50\u51B0\u996E","New Can"],["\u6362\u4E00\u74F6\u65B0\u9152","New Bottle"],["\u6362\u4E00\u4E2A\u65B0\u7BB1","New Parcel"],["\u6362\u65B0\u94C5\u7B14","New Pencil"],["\u518D\u4E0B\u4E00\u9635\u96E8","Rain Again"],["\u7FFB\u8F6C\u80CC\u9762","Flip Side"],["\u6298\u53E0\u6536\u8D77","Fold Flat"],["\u7FFB\u5F00\u538B\u6746","Open Lever"],["\u6643\u4E00\u6643\u94A5\u5319\u4E32","Jingle Keys"],["\u62C9\u8D77 1 \u9897","Pull 1 Ball"],["\u62C9\u8D77 2 \u9897","Pull 2 Balls"],["\u6D17\u724C\u53E0\u5408","Riffle Stack"],["\u63A8\u5F00 / \u5408\u62E2","Spread / Stack"],["\u4E00\u952E\u5F52\u96F6 (R)","Reset (R)"],["\u62E7 5 \u79D2","Wind 5s"],["\u62E7 15 \u79D2","Wind 15s"],["\u5F52\u96F6","Reset"],["\u6E05\u7A7A","Clear"],["\u56DE\u8F66","Return"],["\u62C9 \u25B8","PULL \u25B8"],["\u6781\u901F\u8FBE","EXPRESS"],["\u5DF2\u9501\u5B9A","LOCKED"],["\u5DF2\u5173\u95ED","OFF"],["\u67D4\u98CE","LOW"],["\u6E05\u98CE","MED"],["\u52B2\u98CE","HIGH"],["\u67D4\u5149","LOW"],["\u5F3A\u5149","HIGH"],["\u7206\u95EA","STROBE"],["\u9EBB\u5C06\u97F3","Thocky"],["\u9752\u8F74\u8106\u54CD","Clicky Blue"],["\u96E8\u6EF4\u95F7\u54CD","Raindrop"],["\u7B14\u5C16\u5DF2\u6536\u56DE","Tip Retracted"],["\u7B14\u5C16\u5DF2\u9501\u51FA","Tip Locked Out"],["\u672A\u843D\u9501 \xB7 \u5411\u53F3\u63A8\u5165\u63D2\u9500","Unlocked \xB7 Slide brass bolt right"],["\u5DF2\u843D\u69FD\u9501\u95ED","Latched & Secured"],["\u70B9\u51FB\u6216\u4E0A\u5212\u5F39\u8D77\u786C\u5E01","Tap or flick upward to toss"],["\u51CC\u7A7A\u7FFB\u8F6C\u4E2D\u2026","Spinning mid-air\u2026"],["\u5DF2\u5F39\u5F00 \xB7 \u70B9\u51FB\u6263\u5408","Unsnapped \xB7 Click to fasten"],["\u5DF2\u6263\u7D27 \xB7 \u70B9\u51FB\u6380\u5F00","Fastened \xB7 Click to pop open"],["\u542F\u52A8\u8282\u62CD\u5668","Start Metronome"],["\u505C\u6B62\u6446\u52A8","Stop Pendulum"],["\u5DF2\u843D\u69FD \xB7 \u5494\u54D2!","Locked In \xB7 Click!"],["\u52A8\u529B\u5DF2\u6EE1\u94FE \xB7 100%","Fully Wound \xB7 100%"],["\u7B14\u5C16\u5DF2\u524A\u5C16 100%","Razor Sharp \xB7 100%"],["\u73BB\u7483\u5DF2\u9503\u4EAE 100%","Crystal Clear \xB7 100%"],["\u62E8\u53F7\u76D8","Rotary Dial"],["\u5BC6\u5C01\u4FDD\u9C9C","FRESH SEAL"],["\u672A\u5BC6\u5C01 \xB7 \u5411\u53F3\u6ED1\u52A8\u9501\u9C9C","Open \xB7 Slide right to seal"],["\u5DF2\u5B8C\u5168\u6C14\u5BC6\u9501\u9C9C \xB7 \u5411\u5DE6\u62C9\u5F00","Airtight Seal \xB7 Slide left to open"],["\u888B\u53E3\u5DF2\u655E\u5F00 \xB7 \u5411\u53F3\u6ED1\u5C01","Unsealed \xB7 Slide right to zip"],["\u963B\u5C3C\u7F13\u51B2\u5438\u5165\u4E2D\u2026","Hydraulic soft-close engaged\u2026"],["\u6DB2\u538B\u963B\u5C3C\u5DF2\u63A5\u7BA1 \xB7 \u8F7B\u67D4\u9759\u97F3\u5F52\u4F4D","Damped pull-in \xB7 Silent flush close"],["\u62BD\u5C49\u5DF2\u9F50\u5E73\u95ED\u5408 \xB7 \u5411\u4E0B\u62C9\u51FA\u518D\u63A8\u4E00\u6B21","Flush closed \xB7 Pull out to nudge again"],["\u5411\u4E0A\u8F7B\u63A8\u62BD\u5C49 \xB7 \u611F\u53D7\u6700\u540E 30% \u6DB2\u538B\u963B\u5C3C\u4E1D\u6ED1\u5438\u5165","Nudge drawer up \xB7 feel the final 30% hydraulic pull-in"],["\u5411\u4E0A\u8F7B\u63A8\u6216\u8F7B\u7529\u62BD\u5C49 \xB7 \u89E6\u53D1\u6700\u540E 30% \u6DB2\u538B\u963B\u5C3C\u5438\u5408","Nudge or flick upward for soft-close damping"],["\u5411\u4E0B\u6309\u538B\u95E8\u628A\u624B \xB7 \u611F\u53D7\u624E\u5B9E\u626D\u7C27\u56DE\u5F39","Press lever down \xB7 feel firm spring rebound"],["\u95E8\u820C\u5DF2\u7F29\u8FDB \xB7 \u677E\u624B\u56DE\u5F39","Latch retracted \xB7 release to snap back"],["\u5411\u5DE6\u63A8\u5165\u63D2\u5934\u901A\u7535 \xB7 \u611F\u53D7\u7D27\u5B9E\u91D1\u5C5E\u63D2\u7247\u963B\u5C3C","Push plug left \xB7 feel firm prong contact"],["\u5DF2\u63D2\u7D27\u901A\u7535 \xB7 \u5411\u53F3\u62D4\u51FA\u6216\u70B9\u51FB\u62D4\u63D2","Powered \xB7 Pull right or tap to unplug"],["\u70B9\u51FB\u6216\u5411\u53F3\u62E8\u52A8\u8FC7\u7247\u4E0A\u5F26 (W)","Pull advance lever right to cock (W)"],["\u5DF2\u4E0A\u5F26 \xB7 \u6309\u4E0B\u5FEB\u95E8\u62CD\u6444","Cocked \xB7 Press shutter to shoot"],["\u8BF7\u5411\u53F3\u62E8\u52A8\u8FC7\u7247\u6273\u624B\u4E0A\u5F26","Wind advance lever right to reload"],["\u6309\u4F4F\u7EA2\u5934\u706B\u67F4\u538B\u7740\u78F7\u7802\u7EB8\u5411\u4E0B\u731B\u5212\u70B9\u71C3","Strike match swiftly along the rough strip"],["\u706B\u82D7\u71C3\u70E7\u4E2D \xB7 \u8F7B\u70B9\u5439\u706D\u6362\u65B0\u706B\u67F4","Flame lit \xB7 tap to blow out for a fresh match"],["\u547C\u2014\u2014 \u5DF2\u5439\u706D \xB7 \u62BD\u51FA\u65B0\u706B\u67F4\u4E2D\u2026","Puff\u2014 out \xB7 drawing a fresh match\u2026"],["\u8F7B\u70B9\u5531\u81C2\u843D\u9488 \xB7 \u542C\u6E29\u6696\u9ED1\u80F6\u5E95\u566A\u4E0E\u567C\u556A","Tap tonearm to drop stylus \xB7 warm vinyl crackle"],["\u6B63\u5728\u64AD\u653E\u9ED1\u80F6\u6C1B\u56F4 \xB7 \u518D\u70B9\u62AC\u8D77\u5531\u81C2","Playing vinyl warmth \xB7 tap again to lift"],["\u5411\u4E24\u4FA7\u62C9\u5F00\u4E9A\u9EBB\u7A97\u5E18 \xB7 \u542C\u91D1\u5C5E\u6ED1\u73AF\u6E05\u8106\u54D7\u5566\u58F0","Pull linen drapes apart \xB7 crisp metal ring glides"],["\u5348\u540E\u6696\u9633\u6D12\u6EE1\u7A97\u53F0 \xB7 \u5411\u4E2D\u95F4\u5408\u62E2\u7A97\u5E18","Afternoon sun streams in \xB7 pull center to close"],["\u7A97\u5E18\u5DF2\u4E25\u5BC6\u5408\u62E2 \xB7 \u5411\u4E24\u4FA7\u987A\u6ED1\u62C9\u5F00","Drapes closed \xB7 sweep outward to open"],["\u5411\u4E0B\u62C9\u63D2\u91D1\u5C5E\u9501\u820C\u300C\u5494\u54D2\u300D\u9501\u7D27 \xB7 \u6309\u7EA2\u952E\u5F39\u5F00","Insert tongue down to click \xB7 press red PRESS to eject"],["\u5DF2\u7262\u7262\u9501\u7D27 \xB7 \u6309\u4E0B\u7EA2\u8272 PRESS \u952E\u300C\u556A\uFF01\u300D\u4E00\u58F0\u5F39\u5F00","Locked in \xB7 hit red PRESS button to pop open"],["\u8F7B\u70B9\u6216\u5411\u4E0A\u8F7B\u63A8 \xB7 \u4F53\u9A8C\u78C1\u5438\u76D6\u300C\u556A\u2014\u54D2\uFF01\u300D\u6E05\u8106\u5F00\u5408","Tap or flick lid \xB7 crisp magnetic snap"],["\u78C1\u5438\u76D6\u5DF2\u5F39\u5F00 \xB7 \u8F7B\u70B9\u6216\u5411\u4E0B\u6263\u5408\u542C\u6E05\u8106\u300C\u54D2\uFF01\u300D","Lid open \xB7 tap or flick down to snap shut"],["\u5DF2\u78C1\u5438\u5408\u76D6 \xB7 \u8F7B\u70B9\u6216\u5411\u4E0A\u8F7B\u63A8\u300C\u556A\uFF01\u300D\u5F39\u5F00","Snapped shut \xB7 tap or flick up to pop open"],["\u8F7B\u70B9\u6216\u5411\u4E0A\u4E00\u64AC \xB7 \u542C\u51B0\u5564\u9152\u300C\u5575\u2014\u2014\u53EE\u5F53\uFF01\u300D\u8D77\u6CE1\u58F0","Tap or pry up \xB7 crisp cap pop & cold fizz"],["\u5575\u2014\u2014\uFF01\u51B0\u723D\u4E8C\u6C27\u5316\u78B3\u5347\u817E \xB7 \u81EA\u52A8\u6362\u4E0B\u4E00\u74F6\u51B0\u5564","Pop! Cold fizz rising \xB7 fresh bottle loading\u2026"],["\u8F7B\u70B9\u6216\u957F\u6309\u7827\u677F \xB7 \u542C\u6E05\u8106\u300C\u5494\u5693\u2014\u549A\uFF01\u300D\u5207\u83DC\u8282\u594F","Tap or hold to chop crisp carrot rounds"],["\u4E00\u6574\u6839\u80E1\u841D\u535C\u5DF2\u5207\u597D \xB7 \u70B9\u300C\u6362\u65B0\u80E1\u841D\u535C\u300D\u7EE7\u7EED\u5207","All sliced \xB7 tap Fresh Carrot to keep chopping"],["\u8F7B\u70B9\u6216\u62E8\u52A8\u7FFC\u7247\u9AD8\u901F\u65CB\u8F6C \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u77AC\u95F4\u6025\u505C","Flick brass arms to spin \xB7 hold center cap to brake"],["\u6309\u538B\u9876\u90E8\u5927\u94AE\u300C\u5494\u54D2\u300D\u8BA1\u6570 \xB7 \u70B9\u53F3\u4FA7\u6EDA\u82B1\u65CB\u94AE\u54D7\u5566\u5F52\u96F6","Press top plunger to count \xB7 twist side knob to zero"],["\u7EE7\u7EED\u8FDE\u6309\u6216\u70B9\u53F3\u4FA7\u65CB\u94AE\u5F52\u96F6","Keep clicking or twist side knob to reset"],["\u56DB\u4F4D\u6EDA\u8F6E\u5DF2\u6E05\u8106\u5F52\u96F6 0000","Reset cleanly to 0000"],["\u8F7B\u70B9\u629B\u8D77\u5F3A\u78C1\u94C1\uFF0C\u6216\u62C9\u5F00\u677E\u624B\u542C\u300C\u6ECB\u6ECB\u6ECB\u6ECB\uFF01\u300D","Toss or pull magnets apart for a singing buzz"],["\u6ECB\u6ECB\u6ECB\u6ECB\u2014\u2014\uFF01\u9AD8\u9891\u78C1\u529B\u9707\u98A4\u5438\u5408\u4E2D","Bzzzzzt\u2014! High-frequency magnetic chatter"],["\u62D6\u52A8\u522E\u6C34\u677F\u4E00\u626B\u800C\u7A7A\u6EE1\u7A97\u96E8\u73E0 \xB7 \u8F7B\u70B9\u4E5F\u53EF\u81EA\u52A8\u522E\u51C0","Drag rubber blade across mist \xB7 tap for auto-sweep"],["\u5F3A\u8FEB\u75C7\u6781\u5EA6\u8212\u9002\uFF01\u70B9\u300C\u518D\u4E0B\u4E00\u9635\u96E8\u300D\u518D\u6765\u4E00\u6B21","Spotless glass! Tap Rain Again for a fresh shower"],["\u987A\u65F6\u9488\u8F6C\u52A8\u7EA2\u8272\u624B\u6447\u67C4 \xB7 \u542C\u6728\u5C51\u6C99\u5494\u524A\u5207\u58F0","Crank red handle clockwise \xB7 crisp wood shavings"],["\u5DF2\u524A\u51FA\u5B8C\u7F8E\u9525\u5C16 \xB7 \u70B9\u53F3\u4E0A\u89D2\u300C\u6362\u65B0\u94C5\u7B14\u300D\u7EE7\u7EED\u524A","Perfect point \xB7 tap New Pencil to keep sharpening"],["\u62E7\u52A8\u4E0A\u53D1\u6761 \xB7 00","Wind dial \xB7 00"]]),mn=[[/^已开 (\d+) 瓶$/,(r,a)=>`${a} Opened`],[/^开合 (\d+) 次$/,(r,a)=>`${a} Flips`],[/^响尾蛇鸣叫 (\d+) 次$/,(r,a)=>`${a} Buzzes`],[/^当前计数 (\d+)$/,(r,a)=>`Count ${a}`],[/^(\d+)\s*\/\s*(\d+)\s*块冰$/,(r,a,t)=>`${a} / ${t} Ice`],[/^已切 (\d+)\s*\/\s*(\d+)\s*片$/,(r,a,t)=>`${a} / ${t} Sliced`],[/^切完啦 (\d+)\s*\/\s*(\d+)\s*片$/,(r,a,t)=>`Done ${a} / ${t}`],[/^已刮净 (\d+)%$/,(r,a)=>`${a}% Cleared`],[/^锋利度 (\d+)%$/,(r,a)=>`Sharpness ${a}%`],[/^剩余\s*(\d+)$/,(r,a)=>`${a} Left`],[/^目标密码\s*(.+)$/,(r,a)=>`Target ${a}`],[/^目标刻度\s*(\d+)$/,(r,a)=>`Target ${a}`],[/^正面\s*·\s*(\d+)\s*\/\s*(\d+)$/,(r,a,t)=>`Front \xB7 ${a} / ${t}`],[/^背面\s*·\s*(\d+)\s*\/\s*(\d+)$/,(r,a,t)=>`Back \xB7 ${a} / ${t}`],[/^静心\s*·\s*(\d+)$/,(r,a)=>`Calm \xB7 ${a}`],[/^已装订 (\d+) 枚$/,(r,a)=>`${a} Stapled`],[/^已剪 (\d+) 次$/,(r,a)=>`${a} Snips`],[/^已按压 (\d+) 次$/,(r,a)=>`${a} Pumps`],[/^已抽 (\d+) 张 · 无限畅抽$/,(r,a)=>`${a} Pulled \xB7 Endless`],[/^动力储能\s*·\s*(\d+)%$/,(r,a)=>`Power Reserve \xB7 ${a}%`],[/^密封进度 (\d+)%$/,(r,a)=>`Sealed ${a}%`],[/^开合度 (\d+)% · 轨道滑环顺滑移动$/,(r,a)=>`Open ${a}% \xB7 Gliding on track`],[/^倒计时\s*·\s*(\d+)$/,(r,a)=>`Counting \xB7 ${a}`],[/^上弦中\s*·\s*(\d+)$/,(r,a)=>`Winding \xB7 ${a}`],[/^快递箱 #(\d+)$/,(r,a)=>`Parcel #${a}`],[/^冰镇原味\s*·\s*第 (\d+) 罐$/,(r,a)=>`Chilled Soda \xB7 #${a}`],[/^波尔多干红 #(\d+)$/,(r,a)=>`Bordeaux Reserve #${a}`],[/^冰镇汽水 #(\d+)\s*·\s*防盗环 (\d+\/\d+)$/,(r,a,t)=>`Soda #${a} \xB7 Seals ${t}`],[/^冰镇汽水 #(\d+)\s*·\s*已拧开嘶嘶泄压$/,(r,a)=>`Soda #${a} \xB7 Cracked & Fizzing`],[/^已换上第 (\d+) 根火柴 · 沿磷砂纸划燃$/,(r,a)=>`Match #${a} ready \xB7 strike along the strip`],[/^(\d+)\s*格$/,(r,a)=>`${a} ticks`]],ke=new WeakMap;function yn(r){let a=r.trim();if(!a)return r;let t=gn.get(a);if(t)return r.replace(a,t);for(let[e,n]of mn){let i=e.exec(a);if(i)return r.replace(a,n(...i))}return r}function Te(r){let a="zh",t=!1;function e(l){let p=l.nodeValue||"";if(!p.trim())return;/[\u4e00-\u9fff]/.test(p)&&ke.set(l,p);let f=ke.get(l);if(!f)return;let u=a==="en"?yn(f):f;l.nodeValue!==u&&(l.nodeValue=u)}function n(l){if(l){t=!0;try{let p=document.createTreeWalker(l,NodeFilter.SHOW_TEXT),h;for(;h=p.nextNode();)e(h)}finally{t=!1}}}let i=new MutationObserver(l=>{if(!t){t=!0;try{for(let p of l)p.type==="characterData"&&p.target?e(p.target):p.type==="childList"&&p.addedNodes.forEach(h=>{if(h.nodeType===Node.TEXT_NODE)e(h);else if(h.nodeType===Node.ELEMENT_NODE){let f=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),u;for(;u=f.nextNode();)e(u)}})}finally{t=!1}}});return r&&i.observe(r,{subtree:!0,childList:!0,characterData:!0}),{setLang(l){a=l,n(r)},disconnect(){i.disconnect()}}}var Nt=class{constructor({onSnap:a,onPreload:t,onPreloadRelease:e,onDeadStop:n,onTouch:i}){this.isOn=!1,this.angle=-1,this.velocity=0,this.isHolding=!1,this.holdSide=0,this.holdStartTime=0,this.holdStartY=0,this.preloadDepth=0,this.preloadSoundFired=!1,this.hasSnappedDuringHold=!1,this.deadStopPulse=0,this.onSnap=a,this.onPreload=t,this.onPreloadRelease=e,this.onDeadStop=n,this.onTouch=i,this.HOLD_SNAP_MS=320,this.DRAG_SNAP_PX=24}pointerDown(a,t){if(this.onTouch?.(.7),!(this.isOn&&a===-1||!this.isOn&&a===1)){this.deadStopPulse=1,this.onDeadStop?.();return}this.isHolding=!0,this.holdSide=a,this.holdStartTime=performance.now(),this.holdStartY=t,this.preloadDepth=.14,this.preloadSoundFired=!1,this.hasSnappedDuringHold=!1}pointerMove(a){if(!this.isHolding||this.hasSnappedDuringHold)return;let t=a-this.holdStartY,e=Math.max(0,Math.abs(t)/this.DRAG_SNAP_PX),n=Math.min(1,(performance.now()-this.holdStartTime)/this.HOLD_SNAP_MS),i=Math.min(1,Math.max(e*.95,n*.85)+.14);this.preloadDepth=i,i>=.42&&!this.preloadSoundFired&&(this.preloadSoundFired=!0,this.onPreload?.(.75)),e>=1&&this._commitSnap(1.05)}pointerUp(){if(!this.isHolding)return;let a=performance.now()-this.holdStartTime,t=this.hasSnappedDuringHold,e=this.preloadDepth;if(this.isHolding=!1,this.preloadDepth=0,!t){if(a<230){let n=a<90?1.12:.96;this._commitSnap(n);return}e>=.78?this._commitSnap(.88):this.onPreloadRelease?.(e)}}pointerCancel(){if(!this.isHolding)return;let a=this.preloadDepth;this.isHolding=!1,this.preloadDepth=0,!this.hasSnappedDuringHold&&a>.25&&this.onPreloadRelease?.(a)}triggerInstant(a=null){let t=a===null?!this.isOn:a;if(t===this.isOn){this.deadStopPulse=1,this.onDeadStop?.();return}this.isHolding=!1,this.preloadDepth=0,this.isOn=t,this.velocity=t?24:-24,this.onSnap?.(this.isOn,1.05)}_commitSnap(a){this.hasSnappedDuringHold=!0,this.isHolding=!1,this.preloadDepth=0,this.isOn=!this.isOn,this.velocity=(this.isOn?1:-1)*(22*a),this.onSnap?.(this.isOn,a)}step(a){let t=Math.min(a,.032);if(this.deadStopPulse>.001?this.deadStopPulse*=Math.exp(-t*28):this.deadStopPulse=0,this.isHolding&&!this.hasSnappedDuringHold){let p=performance.now()-this.holdStartTime,h=Math.min(.76,p/this.HOLD_SNAP_MS*.76);h>this.preloadDepth&&(this.preloadDepth=h),this.preloadDepth>=.42&&!this.preloadSoundFired&&(this.preloadSoundFired=!0,this.onPreload?.(.72));let u=(this.isOn?1:-1)*(1-this.preloadDepth*.72);this.angle+=(u-this.angle)*Math.min(1,t*26),this.velocity=0;return}let e=this.isOn?1:-1,l=(e-this.angle)*620-this.velocity*34;this.velocity+=l*t,this.angle+=this.velocity*t,this.angle>1.035?(this.angle=1.035,this.velocity=-Math.abs(this.velocity)*.14):this.angle<-1.035&&(this.angle=-1.035,this.velocity=Math.abs(this.velocity)*.14),Math.abs(e-this.angle)<8e-4&&Math.abs(this.velocity)<.01&&(this.angle=e,this.velocity=0)}};function zt({audio:r,onEnvChange:a,onInteract:t}){let e=document.createElement("div");e.className="toy-panel toy-switch",e.innerHTML=`
    <section class="switch-mount" aria-label="\u5899\u58C1\u7535\u706F\u7FD8\u677F\u5F00\u5173">
      <div class="switch-wall-shadow" aria-hidden="true"></div>
      <div class="switch-frame">
        <div class="switch-recess">
          <div
            class="switch-rocker"
            role="switch"
            aria-checked="false"
            aria-label="\u7535\u706F\u5F00\u5173"
            tabindex="0"
          >
            <div class="rocker-sheen" aria-hidden="true"></div>
            <div class="rocker-bevel-top" aria-hidden="true"></div>
            <div class="rocker-bevel-bottom" aria-hidden="true"></div>
            <div class="rocker-indicator" aria-hidden="true">
              <span class="indicator-core"></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;let n=e.querySelector(".switch-rocker"),i=e.querySelector(".rocker-sheen"),l=e.querySelector(".rocker-bevel-top"),p=e.querySelector(".rocker-bevel-bottom"),h=new Nt({onTouch(o){r.playSwitchTouch(o)},onPreload(o){r.playSwitchPreload(o),C("light")},onPreloadRelease(o){r.playSwitchPreloadRelease(o)},onDeadStop(){r.playSwitchDeadStop(),C("light")},onSnap(o,s){r.playSwitchSnap(o,s),C(o?"snapOn":"snapOff"),n.setAttribute("aria-checked",String(o)),a(o?"switch-on":"switch-off"),t()}}),f=null;function u(o){let s=n.getBoundingClientRect(),d=(o-s.top)/s.height;return d>.44&&d<.56?h.isOn?-1:1:d>=.5?1:-1}return n.addEventListener("pointerdown",o=>{o.button!==0&&o.pointerType==="mouse"||(o.preventDefault(),f=o.pointerId,n.setPointerCapture(o.pointerId),h.pointerDown(u(o.clientY),o.clientY))}),n.addEventListener("pointermove",o=>{o.pointerId===f&&h.pointerMove(o.clientY)}),n.addEventListener("pointerup",o=>{o.pointerId===f&&(f=null,h.pointerUp())}),n.addEventListener("pointercancel",o=>{o.pointerId===f&&(f=null,h.pointerCancel())}),{id:"switch",name:"\u7535\u706F\u5F00\u5173",el:e,getEnv(){return h.isOn?"switch-on":"switch-off"},getHint(o){let s=h.isOn?"\u8F7B\u6309\u4E0A\u534A\u90E8\u5173\u706F":"\u8F7B\u6309\u4E0B\u534A\u90E8\u5F00\u706F";return o?`${s} \xB7 \u6309\u4F4F\u611F\u53D7\u5F39\u7C27\u84C4\u529B`:`${s} \xB7 \u6309\u4F4F\u611F\u53D7\u5F39\u7C27\u84C4\u529B \xB7 \u7A7A\u683C\u952E\u5207\u6362`},onKeyDown(o){return o.code==="Space"||o.code==="Enter"?(o.preventDefault(),h.triggerInstant(null),!0):o.code==="ArrowUp"?(o.preventDefault(),h.triggerInstant(!1),!0):o.code==="ArrowDown"?(o.preventDefault(),h.triggerInstant(!0),!0):!1},tick(o){h.step(o);let s=h.angle,d=(-s*6.2).toFixed(3),m=(-h.deadStopPulse*2.4).toFixed(2);n.style.setProperty("--rocker-deg",`${d}deg`),n.style.setProperty("--rocker-z",`${m}px`);let b=(s+1)*.5,x=h.isOn;if(x){let g=(.3+b*.36).toFixed(3),y=(.05+b*.13).toFixed(3);i.style.background=`linear-gradient(180deg, rgba(255,255,255,${g}) 0%, rgba(255,255,255,0.03) 48%, rgba(105,95,78,${y}) 100%)`,l.style.opacity=(.38+b*.6).toFixed(2),p.style.opacity=(.16+(1-b)*.28).toFixed(2)}else{let g=(.28-b*.15).toFixed(3),y=(.15-b*.08).toFixed(3);i.style.background=`linear-gradient(180deg, rgba(0,0,0,${g}) 0%, rgba(255,255,255,0.02) 50%, rgba(210,224,245,${y}) 100%)`,l.style.opacity=(.14+b*.24).toFixed(2),p.style.opacity=(.3+(1-b)*.4).toFixed(2)}let v=(-s*5.2).toFixed(2);n.style.boxShadow=x?`0 ${v}px 12px rgba(80,70,54,0.24), inset 0 1.2px 0 rgba(255,255,255,0.95), inset 0 -1.5px 0 rgba(140,130,115,0.32)`:`0 ${v}px 14px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -1.5px 0 rgba(0,0,0,0.36)`}}}var vn=[{id:"thock",label:"\u9EBB\u5C06\u97F3",accent:"#d97746"},{id:"clicky",label:"\u9752\u8F74\u8106\u54CD",accent:"#3b82f6"},{id:"creamy",label:"\u96E8\u6EF4\u95F7\u54CD",accent:"#10b981"}],oe=[{code:"KeyA",legend:"A",sub:"01",tone:"ivory"},{code:"KeyS",legend:"S",sub:"02",tone:"ivory"},{code:"KeyD",legend:"D",sub:"03",tone:"ivory"},{code:"KeyF",legend:"F",sub:"04",tone:"accent"}];function Ot({audio:r,onInteract:a}){let t="thock",e=document.createElement("div");e.className="toy-panel toy-keyboard",e.innerHTML=`
    <div class="kb-stage">
      <div class="kb-profile-bar" role="tablist" aria-label="\u8F74\u4F53\u97F3\u8272">
        ${vn.map(s=>`
          <button
            type="button"
            class="kb-pill ${s.id===t?"is-active":""}"
            data-profile="${s.id}"
            role="tab"
            aria-selected="${s.id===t}"
          >
            <span class="kb-pill-dot" style="background:${s.accent}"></span>
            <span>${s.label}</span>
          </button>`).join("")}
      </div>

      <div class="kb-case" data-profile="${t}">
        <div class="kb-plate">
          ${oe.map((s,d)=>`
            <div class="kb-socket" data-index="${d}">
              <button
                type="button"
                class="kb-keycap kb-tone-${s.tone}"
                data-index="${d}"
                aria-label="\u6309\u952E ${s.legend}"
              >
                <span class="kb-cap-skirt" aria-hidden="true"></span>
                <span class="kb-cap-top">
                  <span class="kb-legend">${s.legend}</span>
                  <span class="kb-sub">${s.sub}</span>
                </span>
              </button>
            </div>`).join("")}
        </div>
        <div class="kb-case-badge" aria-hidden="true">CNC-6063 \xB7 GASKET</div>
      </div>
    </div>
  `;let n=e.querySelector(".kb-case"),i=Array.from(e.querySelectorAll(".kb-pill")),l=Array.from(e.querySelectorAll(".kb-keycap")),p=[!1,!1,!1,!1],h=new Map;function f(s){t=s,n.dataset.profile=s;for(let d of i){let m=d.dataset.profile===s;d.classList.toggle("is-active",m),d.setAttribute("aria-selected",String(m))}r.playKeyDown(t,3),C("light")}for(let s of i)s.addEventListener("click",()=>f(s.dataset.profile));function u(s){p[s]||(p[s]=!0,l[s].classList.add("is-pressed"),r.playKeyDown(t,s),C("key"),a())}function o(s){p[s]&&(p[s]=!1,l[s].classList.remove("is-pressed"),r.playKeyUp(t,s))}return l.forEach((s,d)=>{s.addEventListener("pointerdown",b=>{b.button!==0&&b.pointerType==="mouse"||(b.preventDefault(),s.setPointerCapture(b.pointerId),h.set(b.pointerId,d),u(d))});let m=b=>{if(!h.has(b.pointerId))return;let x=h.get(b.pointerId);h.delete(b.pointerId),o(x)};s.addEventListener("pointerup",m),s.addEventListener("pointercancel",m)}),{id:"keyboard",name:"\u673A\u68B0\u8F74\u4F53",el:e,getEnv(){return"desk-alu"},getHint(s){return s?"\u591A\u6307\u5FEB\u901F\u8FDE\u6572 \xB7 \u4E0A\u65B9\u53EF\u5207\u6362\u8F74\u4F53\u97F3\u8272":"\u652F\u6301\u952E\u76D8 A S D F \u56DB\u6307\u8FDE\u6572 \xB7 \u4E0A\u65B9\u5207\u6362\u97F3\u8272"},onKeyDown(s){let d=oe.findIndex(m=>m.code===s.code);return d!==-1?(s.preventDefault(),u(d),!0):s.code==="Space"?(s.preventDefault(),u(3),!0):!1},onKeyUp(s){let d=oe.findIndex(m=>m.code===s.code);return d!==-1?(o(d),!0):s.code==="Space"?(o(3),!0):!1},tick(){}}}function Gt({audio:r,onInteract:a}){let i=30,l=!1,p=null,h=document.createElement("div");h.className="toy-panel toy-bubbles",h.innerHTML=`
    <div class="bw-stage">
      <div class="bw-topbar">
        <span class="bw-counter" aria-live="polite">\u5269\u4F59 <strong id="bwCount">30</strong> / 30</span>
        <button type="button" class="bw-reset-btn" id="bwResetBtn">\u94FA\u4E00\u5F20\u65B0\u819C</button>
      </div>
      <div class="bw-sheet" id="bwSheet" role="group" aria-label="\u6C14\u6CE1\u819C"></div>
    </div>
  `;let f=h.querySelector("#bwSheet"),u=h.querySelector("#bwCount"),o=h.querySelector("#bwResetBtn");function s(){f.innerHTML="",i=30,u.textContent=String(i),o.classList.remove("is-ready");for(let v=0;v<6;v++){let g=document.createElement("div");g.className=`bw-row ${v%2===1?"is-offset":""}`;for(let y=0;y<5;y++){let c=document.createElement("button");c.type="button",c.className="bw-bubble",c.dataset.popped="false",c.setAttribute("aria-label","\u672A\u634F\u7206\u7684\u6C14\u6CE1");let k=Math.round((Math.random()-.5)*32);c.style.setProperty("--gloss-rot",`${k}deg`),c.innerHTML=`
          <span class="bw-dome" aria-hidden="true">
            <span class="bw-specular"></span>
            <span class="bw-rim"></span>
          </span>
          <span class="bw-crinkle" aria-hidden="true"></span>
        `,g.appendChild(c)}f.appendChild(g)}}function d(v,g=1){!v||v.dataset.popped==="true"||(v.dataset.popped="true",v.classList.remove("is-pressing"),v.classList.add("is-popped"),v.setAttribute("aria-label","\u5DF2\u634F\u7206\u7684\u6C14\u6CE1"),i=Math.max(0,i-1),u.textContent=String(i),i===0&&o.classList.add("is-ready"),r.playBubblePop(g),C("pop"),a())}let m=null,b=null;f.addEventListener("pointerdown",v=>{if(v.button!==0&&v.pointerType==="mouse")return;let g=v.target.closest(".bw-bubble");g&&(v.preventDefault(),l=!0,p=v.pointerId,f.setPointerCapture(v.pointerId),g.dataset.popped==="false"&&(m=g,g.classList.add("is-pressing"),r.playBubblePress(),clearTimeout(b),b=setTimeout(()=>{m===g&&g.dataset.popped==="false"&&(d(g,1.15),m=null)},110)))}),f.addEventListener("pointermove",v=>{if(!l||v.pointerId!==p)return;let y=document.elementFromPoint(v.clientX,v.clientY)?.closest?.(".bw-bubble");y&&y!==m&&y.dataset.popped==="false"&&(m&&m.dataset.popped==="false"&&(clearTimeout(b),d(m,1.05),m=null),d(y,.96))});let x=v=>{v.pointerId===p&&(clearTimeout(b),m&&m.dataset.popped==="false"&&d(m,1.02),m=null,l=!1,p=null)};return f.addEventListener("pointerup",x),f.addEventListener("pointercancel",x),o.addEventListener("click",()=>{r.playBubbleReset(),C("light"),s()}),s(),{id:"bubbles",name:"\u6C14\u6CE1\u819C",el:h,getEnv(){return"acrylic-light"},getHint(){return"\u70B9\u6309\u84C4\u529B\u300C\u5575\u300D\u7206\u5F00 \xB7 \u6309\u4F4F\u6ED1\u52A8\u4E00\u8DEF\u8FDE\u7206"},onKeyDown(v){if(v.code==="Space"){v.preventDefault();let g=f.querySelector('.bw-bubble[data-popped="false"]');return g?d(g,1.05):(r.playBubbleReset(),s()),!0}return!1},tick(){}}}function Xt({audio:r,onInteract:a}){let n=0,i=0,l=0,p=!1,h=null,f=0,u=0,o=0,s=document.createElement("div");s.className="toy-panel toy-knob";let d=72,m=Array.from({length:d},(S,T)=>`<line x1="150" y1="6" x2="150" y2="21" transform="rotate(${T*360/d} 150 150)" />`).join(""),b=Array.from({length:36},(S,T)=>{let _=T*10,E=T%3===0;return`<line class="${E?"tick-major":"tick-minor"}" x1="170" y1="4" x2="170" y2="${E?16:11}" transform="rotate(${_} 170 170)" />`}).join("");s.innerHTML=`
    <div class="knob-stage">
      <div class="knob-housing" id="knobHousing">
        <svg class="knob-scale-svg" viewBox="0 0 340 340" aria-hidden="true">
          ${b}
        </svg>

        <div class="knob-well">
          <div class="knob-rotor" id="knobRotor" role="slider" aria-label="\u91D1\u5C5E\u68D8\u8F6E\u65CB\u94AE" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0" tabindex="0">
            <svg class="knob-knurl-svg" viewBox="0 0 300 300" aria-hidden="true">
              ${m}
            </svg>
            <div class="knob-face">
              <div class="knob-concentric" aria-hidden="true"></div>
              <div class="knob-chamfer" aria-hidden="true"></div>
              <div class="knob-marker" aria-hidden="true"></div>
              <div class="knob-dimple" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="knob-readout" aria-live="off">
        <span class="knob-deg" id="knobDeg">000\xB0</span>
        <span class="knob-sep">\xB7</span>
        <span class="knob-clicks" id="knobClicks">0 \u683C</span>
      </div>
    </div>
  `;let x=s.querySelector("#knobRotor"),v=s.querySelector("#knobDeg"),g=s.querySelector("#knobClicks");function y(S,T){let _=x.getBoundingClientRect(),E=_.left+_.width/2,M=_.top+_.height/2;return Math.atan2(T-M,S-E)*180/Math.PI}function c(S,T){let _=T-S;for(;_>180;)_-=360;for(;_<-180;)_+=360;return _}function k(S){let T=Math.round(n/10);if(T!==l){let _=Math.min(3,Math.abs(T-l));l=T,o+=_,r.playRatchetTick(S),C("tick"),a()}}x.addEventListener("pointerdown",S=>{S.button!==0&&S.pointerType==="mouse"||(S.preventDefault(),p=!0,h=S.pointerId,x.setPointerCapture(S.pointerId),x.classList.add("is-grabbing"),f=y(S.clientX,S.clientY),u=performance.now(),i=0)}),x.addEventListener("pointermove",S=>{if(!p||S.pointerId!==h)return;let T=performance.now(),_=y(S.clientX,S.clientY),E=c(f,_),M=Math.max(.004,(T-u)/1e3);n+=E;let w=E/M;i=i*.55+w*.45,f=_,u=T;let L=Math.min(1.25,.72+Math.abs(i)/700);k(L)});let q=S=>{S.pointerId===h&&(p=!1,h=null,x.classList.remove("is-grabbing"),i=Math.max(-1400,Math.min(1400,i)))};return x.addEventListener("pointerup",q),x.addEventListener("pointercancel",q),s.addEventListener("wheel",S=>{S.preventDefault();let T=Math.sign(S.deltaY||S.deltaX);T&&(i+=T*180,n+=T*10,k(1))},{passive:!1}),{id:"knob",name:"\u68D8\u8F6E\u65CB\u94AE",el:s,getEnv(){return"gunmetal-studio"},getHint(S){return S?"\u5355\u6307\u753B\u5708\u62E8\u52A8 \xB7 \u7529\u624B\u53EF\u60EF\u6027\u81EA\u7531\u6ED1\u884C":"\u753B\u5708\u62D6\u62FD\u7529\u52A8\u6216\u6EDA\u8F6E\u62E8\u52A8 \xB7 \u611F\u53D7\u68D8\u8F6E\u963B\u5C3C\u60EF\u6027"},onKeyDown(S){return S.code==="ArrowUp"||S.code==="Space"?(S.preventDefault(),i=220,n+=10,k(1),!0):S.code==="ArrowDown"?(S.preventDefault(),i=-220,n-=10,k(1),!0):!1},tick(S){let T=Math.min(S,.032);if(!p)if(Math.abs(i)>4){n+=i*T,i*=Math.exp(-T*4.2);let E=Math.min(1.2,.65+Math.abs(i)/700);k(E)}else{let E=Math.round(n/10)*10,M=E-n;Math.abs(M)>.05?n+=M*Math.min(1,T*24):(n=E,i=0)}x.style.transform=`rotate(${n.toFixed(2)}deg)`;let _=(Math.round(n)%360+360)%360;v.textContent=`${String(_).padStart(3,"0")}\xB0`,g.textContent=`${o} \u683C`,x.setAttribute("aria-valuenow",String(_))}}}function Yt({audio:r,onInteract:a}){let e=0,n=0,i=0,l=!1,p=null,h=0,f=0,u=0,o=0,s=0,d=document.createElement("div");d.className="toy-panel toy-slider",d.innerHTML=`
    <div class="mag-stage">
      <div class="mag-base" aria-hidden="true">
        <div class="mag-track-glow"></div>
        <div class="mag-detent-dots">
          <span class="mag-dot" data-d="-1"></span>
          <span class="mag-dot is-active" data-d="0"></span>
          <span class="mag-dot" data-d="1"></span>
        </div>
        <div class="mag-base-engraving">TI-6AL-4V \xB7 N52</div>
      </div>

      <div
        class="mag-top-plate"
        id="magTopPlate"
        role="slider"
        aria-label="\u78C1\u5438\u91D1\u5C5E\u63A8\u724C"
        aria-valuemin="-1"
        aria-valuemax="1"
        aria-valuenow="0"
        tabindex="0"
      >
        <div class="mag-chamfer" aria-hidden="true"></div>
        <div class="mag-grooves" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="mag-accent-strip" aria-hidden="true"></div>
      </div>
    </div>
  `;let m=d.querySelector("#magTopPlate"),b=Array.from(d.querySelectorAll(".mag-dot"));function x(){for(let y of b)y.classList.toggle("is-active",Number(y.dataset.d)===i);m.setAttribute("aria-valuenow",String(i))}function v(y,c=1){let k=Math.max(-1,Math.min(1,y));k!==i&&(i=k,x(),r.playMagnetSnap(c,Math.abs(i)===1),C("magnet"),a())}m.addEventListener("pointerdown",y=>{y.button!==0&&y.pointerType==="mouse"||(y.preventDefault(),l=!0,p=y.pointerId,m.setPointerCapture(y.pointerId),m.classList.add("is-grabbing"),h=y.clientY,u=y.clientY,f=e,s=e,o=performance.now(),n=0)}),m.addEventListener("pointermove",y=>{if(!l||y.pointerId!==p)return;let c=performance.now(),k=Math.max(.005,(c-o)/1e3),q=y.clientY-h,S=f+q/42;S>1&&(S=1+(S-1)*.18),S<-1&&(S=-1+(S+1)*.18);let T=(y.clientY-u)/42/k;n=n*.5+T*.5,e=S,u=y.clientY,o=c,Math.abs(e-s)>.28&&(s=e,r.playMagnetSlideWhisper());let _=Math.max(-1,Math.min(1,Math.round(e)));if(_!==i&&Math.abs(e-_)<.42){let E=Math.min(1.28,.8+Math.abs(n)*.08);v(_,E)}});let g=y=>{if(y.pointerId!==p)return;let c=Math.abs(y.clientY-h);if(l=!1,p=null,m.classList.remove("is-grabbing"),c<6){let q=i>=1?-1:i+1;n=(q-i)*14,v(q,1.05);return}let k=Math.round(e+n*.055);k=Math.max(-1,Math.min(1,k)),k!==i&&v(k,Math.min(1.25,.85+Math.abs(n)*.06))};return m.addEventListener("pointerup",g),m.addEventListener("pointercancel",g),{id:"slider",name:"\u78C1\u5438\u63A8\u724C",el:d,getEnv(){return"walnut-desk"},getHint(y){return y?"\u4E0A\u4E0B\u6413\u52A8\u91D1\u5C5E\u6ED1\u5757 \xB7 \u611F\u53D7\u4E09\u6863\u5F3A\u78C1\u5438\u5408":"\u4E0A\u4E0B\u62D6\u62FD\u6413\u52A8\u6216\u6309 \u2191 \u2193 \u65B9\u5411\u952E \xB7 \u4E09\u6863 N52 \u5F3A\u78C1\u5B9A\u4F4D"},onKeyDown(y){if(y.code==="ArrowUp")return y.preventDefault(),i>-1&&(n=-16,v(i-1,1.08)),!0;if(y.code==="ArrowDown")return y.preventDefault(),i<1&&(n=16,v(i+1,1.08)),!0;if(y.code==="Space"){y.preventDefault();let c=i>=1?-1:i+1;return n=(c-i)*14,v(c,1.05),!0}return!1},tick(y){let c=Math.min(y,.032);if(!l){let E=(i-e)*680-n*32;n+=E*c,e+=n*c,Math.abs(i-e)<.001&&Math.abs(n)<.01&&(e=i,n=0)}let k=(e*42).toFixed(2),S=(1+Math.abs(e-Math.round(e))*.022).toFixed(4);m.style.transform=`translate3d(0, ${k}px, 0) scale(${S})`}}}function Wt({audio:r,onInteract:a}){let t=!1,e=!1,n=0,i=0,l=document.createElement("div");l.className="toy-panel toy-pen",l.innerHTML=`
    <div class="pen-stage">
      <div
        class="pen-assembly"
        id="penAssembly"
        role="button"
        aria-pressed="false"
        aria-label="\u6309\u52A8\u5706\u73E0\u7B14"
        tabindex="0"
      >
        <!-- Top mechanical clicker plunger -->
        <div class="pen-plunger" id="penPlunger">
          <div class="pen-plunger-cap"></div>
          <div class="pen-plunger-stem"></div>
        </div>

        <!-- Machined matte-anodized barrel + stainless steel pocket clip -->
        <div class="pen-barrel">
          <div class="pen-crown-ring"></div>
          <div class="pen-clip" aria-hidden="true"></div>
          <div class="pen-body-sheen" aria-hidden="true"></div>
          <div class="pen-brand" aria-hidden="true">TACTILE \xB7 0.5</div>
          <div class="pen-grip-rings" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>

        <!-- Tapered stainless steel nose cone -->
        <div class="pen-cone" aria-hidden="true"></div>

        <!-- Retractable ballpoint needle tip -->
        <div class="pen-tip" id="penTip" aria-hidden="true">
          <span class="pen-tip-ball"></span>
        </div>
      </div>

      <div class="pen-status" id="penStatus">\u7B14\u5C16\u5DF2\u6536\u56DE</div>
    </div>
  `;let p=l.querySelector("#penAssembly"),h=l.querySelector("#penPlunger"),f=l.querySelector("#penTip"),u=l.querySelector("#penStatus"),o=null;function s(){e||(e=!0,r.playPenPressDown(),C("penDown"))}function d(){e&&(e=!1,t=!t,p.setAttribute("aria-pressed",String(t)),u.textContent=t?"\u7B14\u5C16\u5DF2\u9501\u51FA":"\u7B14\u5C16\u5DF2\u6536\u56DE",r.playPenRelease(t),C("penUp"),a())}p.addEventListener("pointerdown",b=>{b.button!==0&&b.pointerType==="mouse"||(b.preventDefault(),o=b.pointerId,p.setPointerCapture(b.pointerId),s())});let m=b=>{b.pointerId===o&&(o=null,d())};return p.addEventListener("pointerup",m),p.addEventListener("pointercancel",m),{id:"pen",name:"\u5706\u73E0\u7B14",el:l,getEnv(){return"drafting-pad"},getHint(b){return b?"\u6309\u4E0B\u300C\u5494\u300D\xB7 \u677E\u624B\u300C\u54D2\u300D\u4E24\u6BB5\u5F0F\u5F39\u7C27\u9501\u5B9A":"\u6309\u4F4F\u9F20\u6807\u6216\u7A7A\u683C\u952E\u300C\u5494\u300D\uFF0C\u677E\u5F00\u300C\u54D2\u300D\u9501\u51FA/\u6536\u56DE\u7B14\u5C16"},onKeyDown(b){return b.code==="Space"||b.code==="Enter"?(b.preventDefault(),s(),!0):!1},onKeyUp(b){return b.code==="Space"||b.code==="Enter"?(b.preventDefault(),d(),!0):!1},tick(b){let x=Math.min(b,.032),v=e?1:t?.34:0,g=e?1.25:t?1:0;n+=(v-n)*Math.min(1,x*34),i+=(g-i)*Math.min(1,x*32);let y=(n*18).toFixed(2),c=(i*16).toFixed(2);h.style.transform=`translate3d(0, ${y}px, 0)`,f.style.transform=`translate3d(-50%, ${c}px, 0)`}}}function Ee({audio:r,onEnvChange:a,onInteract:t}){let e="desk-alu",n=document.createElement("div");n.className="toy-panel toy-slab",n.innerHTML=`
    <div class="slab-canvas" id="slabCanvas">
      <div class="slab-row slab-row-top">
        <div class="slab-slot slab-slot-switch" id="slotSwitch"></div>
        <div class="slab-slot slab-slot-knob" id="slotKnob"></div>
      </div>
      <div class="slab-row slab-row-mid">
        <div class="slab-slot slab-slot-keyboard" id="slotKeyboard"></div>
      </div>
      <div class="slab-row slab-row-bot">
        <div class="slab-slot slab-slot-bubbles" id="slotBubbles"></div>
        <div class="slab-slot slab-slot-slider" id="slotSlider"></div>
        <div class="slab-slot slab-slot-pen" id="slotPen"></div>
      </div>
    </div>
  `;let i=zt({audio:r,onEnvChange:d=>{e=d==="switch-on"?"switch-on":"desk-alu",a?.(e)},onInteract:t}),l=Xt({audio:r,onInteract:t}),p=Ot({audio:r,onInteract:t}),h=Gt({audio:r,onInteract:t}),f=Yt({audio:r,onInteract:t}),u=Wt({audio:r,onInteract:t}),o=[["#slotSwitch",i,.46],["#slotKnob",l,.43],["#slotKeyboard",p,.8],["#slotBubbles",h,.45],["#slotSlider",f,.56],["#slotPen",u,.48]],s=[];for(let[d,m,b]of o){let x=n.querySelector(d);x.style.setProperty("--slab-scale",String(b)),m.el.classList.add("is-active","is-slab-item"),m.el.setAttribute("aria-hidden","false"),x.appendChild(m.el),s.push(m)}return{id:"board",name:"\u89E3\u538B\u684C\u9762",el:n,getEnv(){return e},getHint(d){return d?"6 \u4EF6\u539F\u7248\u5B9E\u7269\u540C\u5C4F\u76F4\u73A9 \xB7 \u5E95\u90E8\u5207\u6362\u5168\u90E8 23 \u6B3E":"6 \u4EF6\u539F\u7248\u5B9E\u7269\u540C\u5C4F\u76F4\u73A9 \xB7 \u652F\u6301 A S D F \u8FDE\u6572 / \u7A7A\u683C\u5F00\u706F"},onKeyDown(d){return["KeyA","KeyS","KeyD","KeyF"].includes(d.code)?p.onKeyDown?.(d)||!1:d.code==="Space"&&i.onKeyDown?.(d)||!1},onKeyUp(d){return["KeyA","KeyS","KeyD","KeyF"].includes(d.code)&&p.onKeyUp?.(d)||!1},tick(d){for(let m of s)m.tick(d)}}}function qe({audio:r,onInteract:a}){let t=!1,e=!1,n=0,i=0,l=0,p=document.createElement("div");p.className="toy-panel toy-zippo",p.innerHTML=`
    <div class="zippo-stage">
      <div class="zippo-assembly" id="zippoAssembly">
        <!-- Soft flickering flame (only visible when lit) -->
        <div class="zippo-flame-wrap" id="zippoFlame" aria-hidden="true">
          <div class="zippo-flame-glow"></div>
          <div class="zippo-flame-outer"></div>
          <div class="zippo-flame-inner"></div>
        </div>

        <!-- Inner chimney & flint wheel (revealed when lid flips open) -->
        <div class="zippo-insert" aria-hidden="true">
          <div class="zippo-chimney">
            <div class="zippo-holes">
              <span></span><span></span><span></span>
              <span></span><span></span><span></span>
            </div>
            <div class="zippo-wick"></div>
          </div>
          <button
            type="button"
            class="zippo-wheel"
            id="zippoWheel"
            aria-label="\u6ED1\u52A8\u6253\u706B\u8F6E"
            title="\u70B9\u51FB\u6216\u5411\u4E0B\u5212\u52A8\u6253\u706B\u8F6E"
          ></button>
          <div class="zippo-sparks" id="zippoSparks"></div>
        </div>

        <!-- Hinged brushed-brass top lid -->
        <button
          type="button"
          class="zippo-lid"
          id="zippoLid"
          aria-expanded="false"
          aria-label="\u6253\u706B\u673A\u76D6"
        >
          <span class="zippo-sheen"></span>
        </button>

        <!-- Side brass barrel hinge -->
        <div class="zippo-hinge" aria-hidden="true"></div>

        <!-- Lower brushed-brass body -->
        <div class="zippo-body" id="zippoBody">
          <div class="zippo-sheen" aria-hidden="true"></div>
          <div class="zippo-engraving" aria-hidden="true">BRUSHED BRASS \xB7 1941</div>
        </div>
      </div>
    </div>
  `;let h=p.querySelector("#zippoLid"),f=p.querySelector("#zippoBody"),u=p.querySelector("#zippoWheel"),o=p.querySelector("#zippoFlame"),s=p.querySelector("#zippoSparks");function d(c){c!==t&&(t=c,h.setAttribute("aria-expanded",String(t)),t?(i=18,r.playZippoOpen(),C("snapOn")):(e=!1,o.classList.remove("is-lit"),i=-22,r.playZippoClose(),C("snapOff")),a())}function m(){t&&(l+=140,u.style.transform=`rotate(${l}deg)`,r.playZippoFlint(),C("key"),s.classList.remove("is-sparking"),s.offsetWidth,s.classList.add("is-sparking"),e=!0,o.classList.add("is-lit"),a())}let b=0,x=!1;function v(c){c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),b=c.clientY,x=!1,c.currentTarget.setPointerCapture(c.pointerId))}function g(c){if(!b)return;let k=c.clientY-b;!t&&k<-18?(x=!0,b=0,d(!0)):t&&k>18&&(x=!0,b=0,d(!1))}function y(){!x&&b&&d(!t),b=0,x=!1}return h.addEventListener("pointerdown",v),h.addEventListener("pointermove",g),h.addEventListener("pointerup",y),f.addEventListener("pointerdown",v),f.addEventListener("pointermove",g),f.addEventListener("pointerup",y),u.addEventListener("pointerdown",c=>{c.stopPropagation(),c.preventDefault(),m()}),{id:"zippo",name:"\u6253\u706B\u673A",el:p,getEnv(){return"walnut-desk"},getHint(c){return c?"\u5411\u4E0A\u6380\u5F00\u300C\u53EE\u2014\u2014\u300D\xB7 \u70B9\u6253\u706B\u8F6E\u64E6\u51FA\u706B\u82D7 \xB7 \u5411\u4E0B\u5408\u76D6\u300C\u556A\u300D":"\u70B9\u51FB\u6216\u4E0A\u4E0B\u6ED1\u52A8\u6380\u76D6/\u5408\u76D6 \xB7 \u5F00\u76D6\u540E\u70B9\u6253\u706B\u8F6E\u6216\u6309 F \u6253\u706B"},onKeyDown(c){return c.code==="Space"||c.code==="Enter"?(c.preventDefault(),d(!t),!0):c.code==="ArrowUp"?(c.preventDefault(),d(!0),!0):c.code==="ArrowDown"?(c.preventDefault(),d(!1),!0):c.code==="KeyF"&&t?(c.preventDefault(),m(),!0):!1},tick(c){let k=Math.min(c,.032),S=((t?1:0)-n)*420-i*24;i+=S*k,n+=i*k,n<0?(n=0,i=Math.abs(i)*.1):n>1.06&&(n=1.06,i=-Math.abs(i)*.15);let T=(-n*118).toFixed(2);h.style.transform=`rotate(${T}deg)`}}}var bn=["PWR","AMP","AUX","MOD"];function Ce({audio:r,onInteract:a}){let t=[!0,!1,!1,!0],e=document.createElement("div");e.className="toy-panel toy-toggles",e.innerHTML=`
    <div class="tg-panel">
      <div class="tg-screw tg-s-tl" aria-hidden="true"></div>
      <div class="tg-screw tg-s-tr" aria-hidden="true"></div>
      <div class="tg-screw tg-s-bl" aria-hidden="true"></div>
      <div class="tg-screw tg-s-br" aria-hidden="true"></div>

      <div class="tg-header" aria-hidden="true">
        <span>CONTROL BANK \xB7 MK-IV</span>
        <span>24V DC</span>
      </div>

      <div class="tg-row">
        ${bn.map((p,h)=>`
          <div class="tg-unit" data-index="${h}">
            <span class="tg-led-bezel" aria-hidden="true">
              <span class="tg-led ${t[h]?"is-on":""}"></span>
            </span>
            <span class="tg-pos-mark" aria-hidden="true">ON</span>
            <button
              type="button"
              class="tg-switch ${t[h]?"is-on":""}"
              data-index="${h}"
              role="switch"
              aria-checked="${t[h]}"
              aria-label="\u62E8\u6746\u5F00\u5173 ${p}"
            >
              <span class="tg-hex-nut" aria-hidden="true"></span>
              <span class="tg-collar" aria-hidden="true"></span>
              <span class="tg-lever" aria-hidden="true">
                <span class="tg-bat-tip"></span>
              </span>
            </button>
            <span class="tg-pos-mark" aria-hidden="true">OFF</span>
            <span class="tg-label">${p}</span>
          </div>`).join("")}
      </div>
    </div>
  `;let n=Array.from(e.querySelectorAll(".tg-switch")),i=Array.from(e.querySelectorAll(".tg-led"));function l(p,h){t[p]!==h&&(t[p]=h,n[p].classList.toggle("is-on",h),n[p].setAttribute("aria-checked",String(h)),i[p].classList.toggle("is-on",h),r.playToggleSnap(h,p),C(h?"snapOn":"snapOff"),a())}return n.forEach((p,h)=>{let f=0,u=!1;p.addEventListener("pointerdown",o=>{o.button!==0&&o.pointerType==="mouse"||(o.preventDefault(),f=o.clientY,u=!1,p.setPointerCapture(o.pointerId))}),p.addEventListener("pointermove",o=>{if(!f)return;let s=o.clientY-f;s<-14&&!t[h]?(u=!0,f=0,l(h,!0)):s>14&&t[h]&&(u=!0,f=0,l(h,!1))}),p.addEventListener("pointerup",()=>{!u&&f&&l(h,!t[h]),f=0,u=!1})}),{id:"toggles",name:"\u91D1\u5C5E\u62E8\u6746",el:e,getEnv(){return"desk-alu"},getHint(p){return p?"\u70B9\u6309\u6216\u4E0A\u4E0B\u62E8\u52A8 4 \u6839\u9540\u94EC\u91D1\u5C5E\u62E8\u6746":"\u70B9\u51FB\u3001\u4E0A\u4E0B\u62E8\u52A8\u6216\u6309\u6570\u5B57\u952E 1 2 3 4 \u8FDE\u7EED\u5207\u6362"},onKeyDown(p){let h={Digit1:0,Digit2:1,Digit3:2,Digit4:3};if(p.code in h){p.preventDefault();let f=h[p.code];return l(f,!t[f]),!0}if(p.code==="Space"){p.preventDefault();let f=t.every(Boolean);return t.forEach((u,o)=>{setTimeout(()=>l(o,!f),o*55)}),!0}return!1},tick(){}}}function _e({audio:r,onInteract:a}){let n=.25,i=Math.round(n*26),l=!1,p=null,h=0,f=0,u=document.createElement("div");u.className="toy-panel toy-zipper";let o=Array.from({length:26},(k,q)=>{let S=q/25*276;return`
      <div class="zip-tooth-pair" data-i="${q}" style="top:${S.toFixed(1)}px">
        <span class="zip-tooth zip-left"></span>
        <span class="zip-tooth zip-right"></span>
      </div>`}).join("");u.innerHTML=`
    <div class="zip-stage">
      <div class="zip-fabric" id="zipFabric">
        <div class="zip-split-v" id="zipSplitV" aria-hidden="true"></div>
        <div class="zip-tape zip-tape-l" id="zipTapeL" aria-hidden="true"></div>
        <div class="zip-tape zip-tape-r" id="zipTapeR" aria-hidden="true"></div>

        <div class="zip-track" id="zipTrack">
          ${o}
          <div
            class="zip-slider"
            id="zipSlider"
            role="slider"
            aria-label="\u91D1\u5C5E\u62C9\u94FE\u62C9\u5934"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="25"
            tabindex="0"
          >
            <div class="zip-slider-body"></div>
            <div class="zip-pull-tab">
              <span class="zip-pull-hole"></span>
              <span class="zip-pull-brand">YKK</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;let s=u.querySelector("#zipTrack"),d=u.querySelector("#zipSlider"),m=u.querySelector("#zipSplitV"),b=Array.from(u.querySelectorAll(".zip-tooth-pair"));function x(){let k=n*276;d.style.transform=`translate3d(-50%, ${k.toFixed(1)}px, 0)`,d.setAttribute("aria-valuenow",String(Math.round(n*100))),m.style.height=`${Math.max(0,k+8).toFixed(1)}px`;let q=Math.min(54,n*68);m.style.clipPath=`polygon(${50-q*.65}% 0, ${50+q*.65}% 0, 50% 100%)`,b.forEach((S,T)=>{let _=T/25,E=S.children[0],M=S.children[1];if(_<n){let w=n-_,L=Math.min(34,Math.pow(w*1.45,1.15)*38),A=Math.min(18,L*.45);E.style.transform=`translate3d(${(-L).toFixed(1)}px, 0, 0) rotate(${(-A).toFixed(1)}deg)`,M.style.transform=`translate3d(${L.toFixed(1)}px, 0, 0) rotate(${A.toFixed(1)}deg)`}else E.style.transform="translate3d(0, 0, 0)",M.style.transform="translate3d(0, 0, 0)"})}function v(k,q=1){let S=Math.max(0,Math.min(1,k)),T=S<n;n=S,x();let _=Math.round(n*26);_!==i&&(i=_,r.playZipperTooth(T,q),C("tick"),a())}function g(k){let q=s.getBoundingClientRect();return(k-q.top)/q.height}let y=k=>{k.button!==0&&k.pointerType==="mouse"||(k.preventDefault(),l=!0,p=k.pointerId,s.setPointerCapture(k.pointerId),d.classList.add("is-grabbing"),h=k.clientY,f=performance.now(),v(g(k.clientY),.85))};s.addEventListener("pointerdown",y),s.addEventListener("pointermove",k=>{if(!l||k.pointerId!==p)return;let q=performance.now(),S=Math.max(.004,(q-f)/1e3),T=Math.abs(k.clientY-h)/S;h=k.clientY,f=q;let _=Math.min(1.25,.72+T/1200);v(g(k.clientY),_)});let c=k=>{k.pointerId===p&&(l=!1,p=null,d.classList.remove("is-grabbing"))};return s.addEventListener("pointerup",c),s.addEventListener("pointercancel",c),x(),{id:"zipper",name:"\u91D1\u5C5E\u62C9\u94FE",el:u,getEnv(){return"gunmetal-studio"},getHint(){return"\u4E0A\u4E0B\u62D6\u52A8\u91D1\u5C5E\u62C9\u5934 \xB7 \u611F\u53D7\u5BC6\u96C6\u8FDE\u7EED\u7684\u54AC\u5408\u9F7F\u611F"},onKeyDown(k){return k.code==="ArrowUp"?(k.preventDefault(),v(n-1/26,1),!0):k.code==="ArrowDown"?(k.preventDefault(),v(n+1/26,1),!0):!1},tick(){}}}function Me({audio:r,onInteract:a}){let t=[4,2,7],e=[0,0,0],n=!1,i=document.createElement("div");i.className="toy-panel toy-lock",i.innerHTML=`
    <div class="lock-stage">
      <div class="lock-code-bar">
        <span class="lock-hint-code">\u76EE\u6807\u5BC6\u7801 <strong id="lockTargetText">4 \xB7 2 \xB7 7</strong></span>
        <button type="button" class="lock-new-btn" id="lockResetBtn">\u6362\u7EC4\u5BC6\u7801</button>
      </div>

      <div class="lock-assembly" id="lockAssembly">
        <!-- U-shaped hardened steel shackle -->
        <div class="lock-shackle" id="lockShackle" aria-hidden="true"></div>

        <!-- Machined dark steel lock body -->
        <div class="lock-body">
          <div class="lock-chamfer-rim" aria-hidden="true"></div>
          <div class="lock-align-line" aria-hidden="true"></div>
          <span class="lock-arrow lock-arrow-l" aria-hidden="true"></span>
          <span class="lock-arrow lock-arrow-r" aria-hidden="true"></span>
          <div class="lock-wheels">
            ${[0,1,2].map(m=>`
              <div class="lock-wheel" data-col="${m}" role="spinbutton" aria-label="\u7B2C ${m+1} \u4F4D\u5BC6\u7801\u6EDA\u8F6E" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0" tabindex="0">
                <div class="lock-wheel-knurl-l" aria-hidden="true"></div>
                <div class="lock-wheel-window">
                  <span class="lock-num-prev">9</span>
                  <span class="lock-num-curr">0</span>
                  <span class="lock-num-next">1</span>
                </div>
                <div class="lock-wheel-knurl-r" aria-hidden="true"></div>
              </div>`).join("")}
          </div>
          <div class="lock-status-led" id="lockLed" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  `;let l=i.querySelector("#lockAssembly"),p=i.querySelector("#lockTargetText"),h=i.querySelector("#lockResetBtn"),f=Array.from(i.querySelectorAll(".lock-wheel"));function u(m){let b=e[m],x=(b+9)%10,v=(b+1)%10,g=f[m];g.querySelector(".lock-num-prev").textContent=String(x),g.querySelector(".lock-num-curr").textContent=String(b),g.querySelector(".lock-num-next").textContent=String(v),g.setAttribute("aria-valuenow",String(b))}function o(){let m=e.every((b,x)=>b===t[x]);m&&!n?(n=!0,l.classList.add("is-unlocked"),r.playLockUnlock(),C("magnet")):!m&&n&&(n=!1,l.classList.remove("is-unlocked"),r.playLockRelock(),C("light"))}function s(m,b){e[m]=(e[m]+b+10)%10,u(m),r.playLockWheelTick(m),C("tick"),a(),o()}function d(){do t=[Math.floor(Math.random()*10),Math.floor(Math.random()*10),Math.floor(Math.random()*10)];while(t.every((m,b)=>m===e[b]));p.textContent=t.join(" \xB7 "),n?(n=!1,l.classList.remove("is-unlocked"),r.playLockRelock()):r.playLockWheelTick(1),C("light")}return f.forEach((m,b)=>{let x=0,v=0,g=!1;m.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),x=c.clientY,v=0,g=!1,m.setPointerCapture(c.pointerId))}),m.addEventListener("pointermove",c=>{if(!x)return;let k=c.clientY-x;x=c.clientY,v+=k;let q=22;for(;v>=q;)v-=q,g=!0,s(b,-1);for(;v<=-q;)v+=q,g=!0,s(b,1)});let y=c=>{if(!g&&x){let k=m.getBoundingClientRect(),q=c.clientY>k.top+k.height/2;s(b,q?1:-1)}x=0,v=0};m.addEventListener("pointerup",y),m.addEventListener("pointercancel",()=>{x=0,v=0}),m.addEventListener("wheel",c=>{c.preventDefault(),s(b,Math.sign(c.deltaY)||1)},{passive:!1})}),h.addEventListener("click",d),[0,1,2].forEach(u),{id:"lock",name:"\u5BC6\u7801\u9501",el:i,getEnv(){return"desk-alu"},getHint(){return"\u4E0A\u4E0B\u6413\u52A8\u6216\u6EDA\u8F6E\u7FFB\u52A8 3 \u5217\u6570\u5B57 \xB7 \u5BF9\u9F50\u5BC6\u7801\u300C\u5494\u5693\u300D\u5F39\u5F00"},onKeyDown(m){return m.code==="Digit1"?(s(0,1),!0):m.code==="Digit2"?(s(1,1),!0):m.code==="Digit3"?(s(2,1),!0):!1},tick(){}}}function Le({audio:r,onInteract:a}){let f=Array.from({length:5},(L,A)=>({pivotX:180+(A-2)*43.6,angle:0,vel:0})),u=-1,o=null,s=document.createElement("div");s.className="toy-panel toy-cradle",s.innerHTML=`
    <div class="cradle-stage">
      <svg class="cradle-svg" id="cradleSvg" viewBox="0 0 360 288" role="application" aria-label="\u725B\u987F\u6446">
        <defs>
          <!-- Mirror-chrome bearing steel sphere gradient -->
          <radialGradient id="steelBallGrad" cx="33%" cy="26%" r="70%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="16%" stop-color="#edf2f7" />
            <stop offset="48%" stop-color="#8b95a5" />
            <stop offset="76%" stop-color="#2c313b" />
            <stop offset="92%" stop-color="#535c6b" />
            <stop offset="100%" stop-color="#7c8799" />
          </radialGradient>
          <linearGradient id="frameMetal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#dce2ec" />
            <stop offset="35%" stop-color="#8a93a2" />
            <stop offset="75%" stop-color="#484f5c" />
            <stop offset="100%" stop-color="#2a2f38" />
          </linearGradient>
          <linearGradient id="baseTopGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#2d323c" />
            <stop offset="100%" stop-color="#171a20" />
          </linearGradient>
          <radialGradient id="floorReflect" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="rgba(205,216,232,0.28)" />
            <stop offset="65%" stop-color="rgba(160,174,196,0.08)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        <!-- Brushed dark-titanium beveled studio base -->
        <rect x="42" y="244" width="276" height="22" rx="7" fill="url(#baseTopGrad)" stroke="rgba(255,255,255,0.14)" stroke-width="1" />
        <line x1="48" y1="245.5" x2="312" y2="245.5" stroke="rgba(255,255,255,0.2)" stroke-width="1" />

        <!-- Dynamic soft mirror reflections of each steel ball on the base -->
        <g id="cradleReflections"></g>

        <!-- Precision arched chrome frame + top suspension eyelets -->
        <path d="M 64 244 L 64 48 Q 64 36 76 36 L 284 36 Q 296 36 296 48 L 296 244" fill="none" stroke="url(#frameMetal)" stroke-width="6" stroke-linecap="round" />
        <path d="M 78 34.5 L 282 34.5" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" stroke-linecap="round" />

        <!-- Dual-strand suspension wires & chrome steel spheres -->
        <g id="cradleStrings"></g>
        <g id="cradleEyelets"></g>
        <g id="cradleBalls"></g>
      </svg>

      <div class="cradle-actions">
        <button type="button" class="cradle-btn" id="cradlePull1">\u62C9\u8D77 1 \u9897</button>
        <button type="button" class="cradle-btn" id="cradlePull2">\u62C9\u8D77 2 \u9897</button>
      </div>
    </div>
  `;let d=s.querySelector("#cradleSvg"),m=s.querySelector("#cradleStrings"),b=s.querySelector("#cradleEyelets"),x=s.querySelector("#cradleBalls"),v=s.querySelector("#cradleReflections"),g=s.querySelector("#cradlePull1"),y=s.querySelector("#cradlePull2"),c="http://www.w3.org/2000/svg",k=[],q=[],S=[];for(let L=0;L<5;L++){let A=f[L].pivotX,H=document.createElementNS(c,"circle");H.setAttribute("cx",String(A)),H.setAttribute("cy",String(40)),H.setAttribute("r","2.6"),H.setAttribute("fill","#e2e8f0"),b.appendChild(H);let z=document.createElementNS(c,"line");z.setAttribute("stroke","rgba(226, 232, 240, 0.52)"),z.setAttribute("stroke-width","1.15");let $=document.createElementNS(c,"line");$.setAttribute("stroke","rgba(148, 163, 184, 0.28)"),$.setAttribute("stroke-width","0.9"),m.appendChild(z),m.appendChild($),k.push([z,$]);let B=document.createElementNS(c,"ellipse");B.setAttribute("cy","252"),B.setAttribute("rx","18"),B.setAttribute("ry","4.2"),B.setAttribute("fill","url(#floorReflect)"),v.appendChild(B),S.push(B);let R=document.createElementNS(c,"g");R.setAttribute("class","cradle-ball"),R.dataset.idx=String(L);let G=document.createElementNS(c,"circle");G.setAttribute("r",String(21.5)),G.setAttribute("fill","url(#steelBallGrad)"),G.setAttribute("stroke","rgba(255,255,255,0.22)"),G.setAttribute("stroke-width","0.8");let X=document.createElementNS(c,"ellipse");X.setAttribute("cx","-7"),X.setAttribute("cy","-8"),X.setAttribute("rx","5.5"),X.setAttribute("ry","3.2"),X.setAttribute("transform","rotate(-28 -7 -8)"),X.setAttribute("fill","rgba(255,255,255,0.78)"),R.appendChild(G),R.appendChild(X),x.appendChild(R),q.push(R)}function T(L){return{x:L.pivotX+Math.sin(L.angle)*152,y:40+Math.cos(L.angle)*152}}function _(){for(let L=0;L<5;L++){let A=f[L],H=T(A),[z,$]=k[L];z.setAttribute("x1",(A.pivotX-1.5).toFixed(1)),z.setAttribute("y1",String(40)),z.setAttribute("x2",H.x.toFixed(2)),z.setAttribute("y2",(H.y-21.5+2).toFixed(2)),$.setAttribute("x1",(A.pivotX+1.8).toFixed(1)),$.setAttribute("y1",String(40)),$.setAttribute("x2",H.x.toFixed(2)),$.setAttribute("y2",(H.y-21.5+2).toFixed(2)),q[L].setAttribute("transform",`translate(${H.x.toFixed(2)}, ${H.y.toFixed(2)})`);let B=Math.max(.25,1-(192-H.y)/90);S[L].setAttribute("cx",H.x.toFixed(2)),S[L].setAttribute("opacity",B.toFixed(2))}}function E(L,A){let H=d.getBoundingClientRect();return{x:(L-H.left)/H.width*360,y:(A-H.top)/H.height*288}}function M(L){for(let A=0;A<5;A++)f[A].angle=0,f[A].vel=0;for(let A=0;A<L;A++)f[A].angle=-.82;a()}g.addEventListener("click",()=>M(1)),y.addEventListener("click",()=>M(2)),d.addEventListener("pointerdown",L=>{if(L.button!==0&&L.pointerType==="mouse")return;L.preventDefault();let A=E(L.clientX,L.clientY),H=-1,z=42;for(let $=0;$<5;$++){let B=T(f[$]),R=Math.hypot(A.x-B.x,A.y-B.y);R<z&&(z=R,H=$)}H!==-1&&(u=H,o=L.pointerId,d.setPointerCapture(L.pointerId),f[u].vel=0,a())}),d.addEventListener("pointermove",L=>{if(u===-1||L.pointerId!==o)return;let A=E(L.clientX,L.clientY),H=f[u],z=Math.atan2(A.x-H.pivotX,Math.max(10,A.y-40));z=Math.max(-1.05,Math.min(1.05,z)),H.angle=z,H.vel=0;for(let $=u-1;$>=0;$--)f[$].angle>f[$+1].angle&&(f[$].angle=f[$+1].angle);for(let $=u+1;$<5;$++)f[$].angle<f[$-1].angle&&(f[$].angle=f[$-1].angle)});let w=L=>{L.pointerId===o&&(u=-1,o=null)};return d.addEventListener("pointerup",w),d.addEventListener("pointercancel",w),_(),{id:"cradle",name:"\u725B\u987F\u6446",el:s,getEnv(){return"gunmetal-studio"},getHint(L){return L?"\u62D6\u62FD\u6700\u5DE6\u6216\u6700\u53F3\u4FA7\u94A2\u7403\u677E\u624B \xB7 \u542C\u6E05\u8106\u94A2\u7403\u8FDE\u51FB":"\u62D6\u62FD\u94A2\u7403\u677E\u624B\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u62C9\u8D77\u94A2\u7403"},onKeyDown(L){return L.code==="Space"?(L.preventDefault(),M(1),!0):!1},tick(L){let A=Math.min(L,.032),H=6,z=A/H;for(let $=0;$<H;$++){for(let B=0;B<5;B++){if(B===u)continue;let R=f[B],G=-28*Math.sin(R.angle);R.vel+=G*z,R.vel*=Math.exp(-z*.14),R.angle+=R.vel*z}for(let B=0;B<3;B++)for(let R=0;R<4;R++){let G=f[R],X=f[R+1],J=T(G),N=T(X),I=Math.hypot(N.x-J.x,N.y-J.y),V=21.5*2;if(I<V){let K=(V-I)/152;R!==u&&R+1!==u&&(G.angle-=K*.5,X.angle+=K*.5);let F=G.vel-X.vel;if(F>0){let Y=G.vel,O=X.vel;if(R!==u&&(G.vel=O*.985+Y*(1-.985)*.05),R+1!==u&&(X.vel=Y*.985+O*(1-.985)*.05),F>.35&&B===0){let Q=Math.min(1.2,F/3.4);r.playSteelBallClack(Q),Q>.45&&C("tick")}}}}}_()}}}function Be({audio:r,onInteract:a}){let t=0,e=0,n=0,i=document.createElement("div");i.className="toy-panel toy-woodfish",i.innerHTML=`
    <div class="wf-stage">
      <div class="wf-counter" id="wfCounter" aria-live="polite">\u9759\u5FC3 \xB7 0</div>

      <div class="wf-arena">
        <div class="wf-ripples" id="wfRipples" aria-hidden="true"></div>

        <button
          type="button"
          class="wf-body-btn"
          id="wfBodyBtn"
          aria-label="\u6572\u51FB\u5B9E\u6728\u6728\u9C7C"
        >
          <svg class="wf-svg" viewBox="0 0 280 220" aria-hidden="true">
            <defs>
              <!-- Deep carved camphor/walnut organic shading -->
              <radialGradient id="walnutGrad" cx="36%" cy="28%" r="72%">
                <stop offset="0%" stop-color="#a8704a" />
                <stop offset="32%" stop-color="#76482c" />
                <stop offset="68%" stop-color="#452717" />
                <stop offset="92%" stop-color="#29150b" />
                <stop offset="100%" stop-color="#1c0d06" />
              </radialGradient>
              <linearGradient id="woodSheen" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stop-color="rgba(255,232,204,0.42)" />
                <stop offset="45%" stop-color="rgba(255,220,185,0.08)" />
                <stop offset="100%" stop-color="rgba(0,0,0,0)" />
              </linearGradient>
              <radialGradient id="cushionGrad" cx="50%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#4e433a" />
                <stop offset="65%" stop-color="#2c241e" />
                <stop offset="100%" stop-color="#16110d" />
              </radialGradient>
              <clipPath id="wfClip">
                <path d="M 48 118 C 44 64, 90 28, 146 30 C 204 32, 238 70, 236 118 C 234 160, 196 182, 140 182 C 86 182, 52 156, 48 118 Z" />
              </clipPath>
            </defs>

            <!-- Soft woven linen ring cushion underneath -->
            <ellipse cx="142" cy="186" rx="94" ry="20" fill="rgba(0,0,0,0.48)" />
            <ellipse cx="142" cy="180" rx="86" ry="17" fill="url(#cushionGrad)" stroke="rgba(255,230,200,0.12)" stroke-width="1.2" />
            <ellipse cx="142" cy="178" rx="68" ry="11" fill="none" stroke="rgba(255,225,190,0.1)" stroke-width="1" stroke-dasharray="3 4" />

            <!-- Sculpted walnut woodfish silhouette -->
            <path
              d="M 48 118 C 44 64, 90 28, 146 30 C 204 32, 238 70, 236 118 C 234 160, 196 182, 140 182 C 86 182, 52 156, 48 118 Z"
              fill="url(#walnutGrad)"
              stroke="rgba(255,216,176,0.18)"
              stroke-width="1.4"
            />

            <!-- Subtle organic walnut woodgrain lines clipped inside body -->
            <g clip-path="url(#wfClip)" opacity="0.22" fill="none" stroke="#1a0d06" stroke-linecap="round">
              <path d="M 42 74 Q 130 56 242 78" stroke-width="1.4" />
              <path d="M 40 92 Q 138 76 244 96" stroke-width="1.1" />
              <path d="M 44 138 Q 134 152 240 132" stroke-width="1.5" />
              <path d="M 56 158 Q 142 170 226 152" stroke-width="1.2" />
              <path d="M 68 54 Q 140 42 218 58" stroke-width="1.1" />
            </g>

            <!-- Hand-rubbed lacquer highlight curvature -->
            <ellipse cx="122" cy="70" rx="52" ry="23" fill="url(#woodSheen)" transform="rotate(-14 122 70)" />

            <!-- Deeply carved acoustic resonant slit & beveled rim -->
            <path d="M 124 124 Q 178 128 231 116" fill="none" stroke="rgba(255,210,168,0.16)" stroke-width="16" stroke-linecap="round" />
            <path d="M 124 124 Q 178 128 231 116" fill="none" stroke="#110804" stroke-width="12.5" stroke-linecap="round" />
            <circle cx="114" cy="122" r="15.5" fill="#110804" />
            <circle cx="114" cy="122" r="15.5" fill="none" stroke="rgba(255,210,168,0.22)" stroke-width="1.6" />
          </svg>
        </button>

        <!-- Hand-wrapped cotton-tip walnut striker mallet -->
        <div class="wf-mallet" id="wfMallet" aria-hidden="true">
          <div class="wf-mallet-head"></div>
          <div class="wf-mallet-collar"></div>
          <div class="wf-mallet-stick"></div>
        </div>
      </div>
    </div>
  `;let l=i.querySelector("#wfBodyBtn"),p=i.querySelector("#wfMallet"),h=i.querySelector("#wfRipples"),f=i.querySelector("#wfCounter");function u(){let s=document.createElement("span");s.className="wf-ripple",h.appendChild(s),setTimeout(()=>s.remove(),950)}function o(){t+=1,f.textContent=`\u9759\u5FC3 \xB7 ${t}`,e=1,n=1,u(),r.playWoodfishStrike(1),C("key"),a()}return l.addEventListener("pointerdown",s=>{s.button!==0&&s.pointerType==="mouse"||(s.preventDefault(),o())}),{id:"woodfish",name:"\u5B9E\u6728\u6728\u9C7C",el:i,getEnv(){return"walnut-desk"},getHint(s){return s?"\u8F7B\u70B9\u6728\u9C7C \xB7 \u611F\u53D7\u6E29\u6DA6\u5B9E\u6728\u7A7A\u8154\u300C\u549A\u2014\u2014\u300D\u5171\u9E23":"\u70B9\u51FB\u6728\u9C7C\u6216\u6309\u7A7A\u683C\u952E\u6572\u51FB \xB7 \u611F\u53D7\u6E29\u6DA6\u5B9E\u6728\u5171\u9E23"},onKeyDown(s){return s.code==="Space"||s.code==="Enter"?(s.preventDefault(),o(),!0):!1},tick(s){let d=Math.min(s,.032);e>.001?e*=Math.exp(-d*18):e=0,n>.001?n*=Math.exp(-d*14):n=0;let m=(1+e*.025).toFixed(4),b=(1-e*.035).toFixed(4);l.style.transform=`scale(${m}, ${b})`;let x=(-24+n*26).toFixed(2);p.style.transform=`rotate(${x}deg)`}}}var kt=["1","2","3","4","5","6","7","8","9","0"],Ut=kt.map((r,a)=>-52-a*26),De=52;function Ae({audio:r,onInteract:a}){let t=0,e=290,n=!1,i=null,l=-1,p=0,h=0,f=!1,u=!1,o=0,s="",d=document.createElement("div");d.className="toy-panel toy-rotary";let m=kt.map((E,M)=>{let w=Ut[M]*Math.PI/180,L=150+Math.cos(w)*102,A=150+Math.sin(w)*102;return`<span class="rot-num" style="left:${L.toFixed(1)}px;top:${A.toFixed(1)}px">${E}</span>`}).join(""),b=kt.map((E,M)=>{let w=Ut[M]*Math.PI/180,L=150+Math.cos(w)*102,A=150+Math.sin(w)*102;return`<button type="button" class="rot-hole" data-idx="${M}" data-digit="${E}" aria-label="\u62E8\u53F7 ${E}" style="left:${L.toFixed(1)}px;top:${A.toFixed(1)}px"></button>`}).join("");d.innerHTML=`
    <div class="rot-stage">
      <div class="rot-readout">
        <span class="rot-digits" id="rotDigits">\u62E8\u53F7\u76D8</span>
        <button type="button" class="rot-clear-btn" id="rotClearBtn" aria-label="\u6E05\u7A7A\u53F7\u7801">\u6E05\u7A7A</button>
      </div>

      <div class="rot-base" id="rotBase">
        <div class="rot-chrome-bezel" aria-hidden="true"></div>
        <!-- Fixed cream/ivory number plate underneath -->
        <div class="rot-number-plate" aria-hidden="true">
          ${m}
          <div class="rot-center-card">
            <span>TACTILE</span>
            <small>1968</small>
          </div>
        </div>

        <!-- Rotating clear-acrylic finger wheel -->
        <div class="rot-wheel" id="rotWheel">
          <div class="rot-glass-arc" aria-hidden="true"></div>
          ${b}
        </div>

        <!-- Fixed chrome metal finger stop -->
        <div class="rot-finger-stop" aria-hidden="true"></div>
      </div>
    </div>
  `;let x=d.querySelector("#rotBase"),v=d.querySelector("#rotWheel"),g=d.querySelector("#rotDigits"),y=d.querySelector("#rotClearBtn");function c(E,M){let w=x.getBoundingClientRect(),L=w.left+w.width/2,A=w.top+w.height/2;return Math.atan2(M-A,E-L)*180/Math.PI}function k(E,M){let w=M-E;for(;w>180;)w-=360;for(;w<-180;)w+=360;return w}function q(){g.textContent=s||"\u62E8\u53F7\u76D8",y.classList.toggle("is-visible",s.length>0)}y.addEventListener("click",()=>{s="",q(),r.playRotaryWindTick()});function S(E,M){if(u)return;n=!0,l=E,i=M.pointerId,x.setPointerCapture(M.pointerId);let w=Ut[E],L=De-w;for(;L<=0;)L+=360;e=L,p=c(M.clientX,M.clientY),h=0,f=!1,a()}v.addEventListener("pointerdown",E=>{if(E.button!==0&&E.pointerType==="mouse")return;let M=E.target.closest(".rot-hole");M&&(E.preventDefault(),S(Number(M.dataset.idx),E))}),x.addEventListener("pointermove",E=>{if(!n||E.pointerId!==i)return;let M=c(E.clientX,E.clientY),w=k(p,M);p=M,t=Math.max(0,Math.min(e,t+w)),Math.abs(t-h)>=20&&(h=t,r.playRotaryWindTick(),C("tick")),t>=e-1.5&&!f&&(f=!0,r.playRotaryStopHit(),C("light"))});let T=E=>{!n||E.pointerId!==i||(n=!1,i=null,t>35?(t>=e*.72&&l!==-1&&(s=(s+kt[l]).slice(-12),q()),u=!0,o=t):t=0,l=-1)};x.addEventListener("pointerup",T),x.addEventListener("pointercancel",T);function _(E){if(n||u)return;let M=kt.indexOf(E);if(M===-1)return;let w=De-Ut[M];for(;w<=0;)w+=360;t=w,r.playRotaryStopHit(),s=(s+E).slice(-12),q(),u=!0,o=t,a()}return{id:"rotary",name:"\u62E8\u53F7\u76D8",el:d,getEnv(){return"drafting-pad"},getHint(E){return E?"\u6309\u4F4F\u6570\u5B57\u5B54\u987A\u65F6\u9488\u8F6C\u5230\u91D1\u5C5E\u6321\u7247\u540E\u677E\u624B":"\u62D6\u4F4F\u6570\u5B57\u5B54\u987A\u65F6\u9488\u8F6C\u5230\u5E95\u677E\u624B \xB7 \u6216\u6309\u6570\u5B57\u952E 0-9 \u81EA\u52A8\u56DE\u5F39"},onKeyDown(E){return/^Digit[0-9]$/.test(E.code)?(E.preventDefault(),_(E.code.replace("Digit","")),!0):!1},tick(E){let M=Math.min(E,.032);u&&(t=Math.max(0,t-215*M),o-t>=25&&(o=t,r.playRotaryReturnPulse(),C("tick")),t<=.1&&(t=0,u=!1,r.playRotaryStopHit())),v.style.transform=`rotate(${t.toFixed(2)}deg)`}}}function Pe({audio:r,onInteract:a}){let t=!0,e=1,n=0,i=0,l=!1,p=0,h=document.createElement("div");h.className="toy-panel toy-camera",h.innerHTML=`
    <div class="cam-stage">
      <div class="cam-top-plate" id="camTopPlate">
        <!-- Mechanical film frame counter window -->
        <div class="cam-counter-win" aria-live="polite">
          <span class="cam-counter-num" id="camCounter">01</span>
        </div>

        <!-- Shutter speed dial (decorative machined detail) -->
        <div class="cam-speed-dial" aria-hidden="true">
          <span>1/500</span>
        </div>

        <!-- Tactile threaded shutter release button -->
        <button
          type="button"
          class="cam-shutter-btn is-cocked"
          id="camShutterBtn"
          aria-label="\u6309\u4E0B\u80F6\u7247\u76F8\u673A\u5FEB\u95E8"
        >
          <span class="cam-shutter-collar"></span>
          <span class="cam-shutter-cap"></span>
        </button>

        <!-- Brushed-metal film advance lever -->
        <button
          type="button"
          class="cam-lever-wrap"
          id="camLeverBtn"
          aria-label="\u62E8\u52A8\u8FC7\u7247\u6273\u624B\u4E0A\u5F26"
          title="\u70B9\u51FB\u6216\u5411\u53F3\u62E8\u52A8\u8FC7\u7247\u4E0A\u5F26 (W)"
        >
          <span class="cam-lever-arm" id="camLeverArm">
            <span class="cam-lever-tip"></span>
          </span>
        </button>

        <div class="cam-brand" aria-hidden="true">CHRONO \xB7 M3</div>
        <div class="cam-status-dot is-cocked" id="camStatusDot" aria-hidden="true"></div>
      </div>

      <div class="cam-hint-bar" id="camStateText">\u5DF2\u4E0A\u5F26 \xB7 \u6309\u4E0B\u5FEB\u95E8\u62CD\u6444</div>
    </div>
  `;let f=h.querySelector("#camShutterBtn"),u=h.querySelector("#camLeverBtn"),o=h.querySelector("#camLeverArm"),s=h.querySelector("#camCounter"),d=h.querySelector("#camStatusDot"),m=h.querySelector("#camStateText"),b=h.querySelector("#camTopPlate");function x(){f.classList.toggle("is-cocked",t),d.classList.toggle("is-cocked",t),s.textContent=String(e).padStart(2,"0"),m.textContent=t?"\u5DF2\u4E0A\u5F26 \xB7 \u6309\u4E0B\u5FEB\u95E8\u62CD\u6444":"\u8BF7\u5411\u53F3\u62E8\u52A8\u8FC7\u7247\u6273\u624B\u4E0A\u5F26"}function v(){if(l)return;l=!0,p=0;let y=0,c=()=>{y+=.14,y<=1?(n=y*112,n-p>=20&&(p=n,r.playFilmWindTick(),C("tick")),requestAnimationFrame(c)):(l=!1,t=!0,e=e>=36?1:e+1,r.playFilmWindLock(),C("snapOn"),x(),a())};requestAnimationFrame(c)}function g(){if(!l){if(!t){r.playCameraLocked(),C("light"),u.classList.remove("is-nudged"),u.offsetWidth,u.classList.add("is-nudged");return}t=!1,f.classList.add("is-pressed"),b.classList.add("is-flashing"),r.playCameraShutter(),C("magnet"),x(),a(),setTimeout(()=>{f.classList.remove("is-pressed"),b.classList.remove("is-flashing")},110)}}return f.addEventListener("pointerdown",y=>{y.button!==0&&y.pointerType==="mouse"||(y.preventDefault(),g())}),u.addEventListener("pointerdown",y=>{y.button!==0&&y.pointerType==="mouse"||(y.preventDefault(),v())}),x(),{id:"camera",name:"\u80F6\u7247\u5FEB\u95E8",el:h,getEnv(){return"gunmetal-studio"},getHint(y){return y?"\u6309\u4E0B\u5FEB\u95E8\u300C\u5494\u5693\u300D\xB7 \u62E8\u52A8\u8FC7\u7247\u6273\u624B\u4E0A\u5F26":"\u6309\u5FEB\u95E8\uFF08\u6216\u7A7A\u683C\uFF09\u62CD\u6444 \xB7 \u70B9\u6273\u624B\uFF08\u6216\u6309 W\uFF09\u8FC7\u7247\u4E0A\u5F26"},onKeyDown(y){return y.code==="Space"||y.code==="Enter"?(y.preventDefault(),g(),!0):y.code==="KeyW"||y.code==="ArrowUp"?(y.preventDefault(),v(),!0):!1},tick(y){if(!l&&n>.1){let c=Math.min(y,.032),k=-n*340-i*26;i+=k*c,n+=i*c,n<0&&(n=0,i=0)}o.style.transform=`rotate(${n.toFixed(2)}deg)`}}}function Re({audio:r,onInteract:a}){let t=!1,e=0,n=document.createElement("div");n.className="toy-panel toy-soda",n.innerHTML=`
    <div class="soda-stage">
      <div class="soda-topbar">
        <span class="soda-count" id="sodaCount">\u51B0\u9547\u539F\u5473 \xB7 \u7B2C 1 \u7F50</span>
        <button type="button" class="soda-new-btn" id="sodaNewBtn">\u6362\u4E00\u7F50\u51B0\u996E</button>
      </div>

      <div class="soda-can-lid" id="sodaCanLid">
        <div class="soda-rim" aria-hidden="true"></div>
        <div class="soda-drops" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>

        <!-- Score-line mouth opening -->
        <div class="soda-mouth" id="sodaMouth" aria-hidden="true">
          <div class="soda-fizz" id="sodaFizz">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>

        <!-- Center aluminum rivet -->
        <div class="soda-rivet" aria-hidden="true"></div>

        <!-- Clickable / pullable aluminum tab -->
        <button
          type="button"
          class="soda-tab"
          id="sodaTab"
          aria-pressed="false"
          aria-label="\u62C9\u5F00\u6613\u62C9\u7F50\u62C9\u73AF"
        >
          <span class="soda-tab-hole-top"></span>
          <span class="soda-tab-hole-bot"></span>
        </button>
      </div>
    </div>
  `;let i=n.querySelector("#sodaCanLid"),l=n.querySelector("#sodaTab"),p=n.querySelector("#sodaNewBtn"),h=n.querySelector("#sodaCount");function f(){t||(t=!0,e+=1,i.classList.add("is-opened"),l.setAttribute("aria-pressed","true"),p.classList.add("is-ready"),r.playCanCrackOpen(),C("snapOn"),a())}function u(){t=!1,i.classList.remove("is-opened"),l.setAttribute("aria-pressed","false"),p.classList.remove("is-ready"),h.textContent=`\u51B0\u9547\u539F\u5473 \xB7 \u7B2C ${e+1} \u7F50`,r.playSwitchTouch(.8),C("light")}let o=0;return l.addEventListener("pointerdown",s=>{s.button!==0&&s.pointerType==="mouse"||(s.preventDefault(),o=s.clientY,l.setPointerCapture(s.pointerId))}),l.addEventListener("pointermove",s=>{!o||t||o-s.clientY>14&&(o=0,f())}),l.addEventListener("pointerup",()=>{o&&!t&&f(),o=0}),p.addEventListener("click",u),{id:"soda",name:"\u6613\u62C9\u7F50",el:n,getEnv(){return"acrylic-light"},getHint(s){return s?"\u70B9\u51FB\u6216\u5411\u4E0A\u6273\u5F00\u62C9\u73AF \xB7 \u542C\u300C\u556A\u2014\u5636\u300D\u78B3\u9178\u6CC4\u538B":"\u70B9\u51FB\u62C9\u73AF\u6216\u6309\u7A7A\u683C\u952E\u62C9\u5F00 \xB7 \u723D\u5B8C\u4E00\u952E\u6362\u65B0\u7F50"},onKeyDown(s){return s.code==="Space"||s.code==="Enter"?(s.preventDefault(),t?u():f(),!0):!1},tick(){}}}var kn=["#d89a8c","#e2c088","#98bba6","#8ea8c3"];function Ie({audio:r,onInteract:a}){let t=!1,e=0,n=16,i=document.createElement("div");i.className="toy-panel toy-popit";let l=Array.from({length:n},(v,g)=>{let y=Math.floor(g/4);return`
      <button
        type="button"
        class="popit-cell"
        data-idx="${g}"
        data-pressed="false"
        style="--cell-color:${kn[y]}"
        aria-pressed="false"
        aria-label="\u7845\u80F6\u6309\u538B\u6CE1 ${g+1}"
      >
        <span class="popit-dome"></span>
      </button>`}).join("");i.innerHTML=`
    <div class="popit-stage">
      <div class="popit-topbar">
        <span class="popit-side-label" id="popitSide">\u6B63\u9762 \xB7 0 / 16</span>
        <button type="button" class="popit-flip-btn" id="popitFlipBtn">\u7FFB\u8F6C\u80CC\u9762</button>
      </div>

      <div class="popit-board" id="popitBoard">
        ${l}
      </div>
    </div>
  `;let p=i.querySelector("#popitBoard"),h=i.querySelector("#popitFlipBtn"),f=i.querySelector("#popitSide"),u=Array.from(i.querySelectorAll(".popit-cell"));function o(){f.textContent=`${t?"\u80CC\u9762":"\u6B63\u9762"} \xB7 ${e} / ${n}`,h.classList.toggle("is-ready",e===n)}function s(v){!v||v.dataset.pressed==="true"||(v.dataset.pressed="true",v.classList.add("is-pressed"),v.setAttribute("aria-pressed","true"),e+=1,o(),r.playSiliconePop(t),C("pop"),a())}function d(){t=!t,e=0,r.playSiliconeFlip(),C("light"),p.classList.add("is-flipping"),setTimeout(()=>{u.forEach(v=>{v.dataset.pressed="false",v.classList.remove("is-pressed"),v.setAttribute("aria-pressed","false")}),p.classList.toggle("is-back",t),o()},150),setTimeout(()=>{p.classList.remove("is-flipping")},340)}let m=!1,b=null;p.addEventListener("pointerdown",v=>{if(v.button!==0&&v.pointerType==="mouse")return;let g=v.target.closest(".popit-cell");g&&(v.preventDefault(),m=!0,b=v.pointerId,p.setPointerCapture(v.pointerId),s(g))}),p.addEventListener("pointermove",v=>{if(!m||v.pointerId!==b)return;let y=document.elementFromPoint(v.clientX,v.clientY)?.closest?.(".popit-cell");y&&s(y)});let x=v=>{v.pointerId===b&&(m=!1,b=null)};return p.addEventListener("pointerup",x),p.addEventListener("pointercancel",x),h.addEventListener("click",d),{id:"popit",name:"\u706D\u9F20\u5148\u950B",el:i,getEnv(){return"drafting-pad"},getHint(){return"\u70B9\u6309\u6216\u6ED1\u8FC7\u67D4\u96FE\u7845\u80F6\u6CE1 \xB7 \u6309\u5B8C\u70B9\u300C\u7FFB\u8F6C\u80CC\u9762\u300D\u65E0\u9650\u6309"},onKeyDown(v){if(v.code==="Space"){v.preventDefault();let g=u.find(y=>y.dataset.pressed==="false");return g?s(g):d(),!0}return!1},tick(){}}}function $e({audio:r,onInteract:a}){let t=.08,e=t,n=!1,i=null,l=0,p=0,h=document.createElement("div");h.className="toy-panel toy-velcro",h.innerHTML=`
    <div class="vel-stage">
      <div class="vel-pad" id="velPad">
        <!-- Bottom fuzzy loop strip -->
        <div class="vel-loop-base" aria-hidden="true">
          <div class="vel-loop-texture"></div>
          <span class="vel-label">NYLON HOOK &amp; LOOP</span>
        </div>

        <!-- Top peelable hook strap -->
        <div
          class="vel-strap"
          id="velStrap"
          role="slider"
          aria-label="\u9B54\u672F\u8D34\u6495\u62C9\u6761"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="8"
          tabindex="0"
        >
          <div class="vel-strap-weave" aria-hidden="true"></div>
          <div class="vel-pull-handle">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    </div>
  `;let f=h.querySelector("#velPad"),u=h.querySelector("#velStrap");function o(){let m=t*215,b=t*16;u.style.transform=`translate3d(0, ${(-m).toFixed(1)}px, 0) perspective(600px) rotateX(${b.toFixed(1)}deg)`,u.style.boxShadow=`0 ${(6+t*26).toFixed(1)}px ${(14+t*32).toFixed(1)}px rgba(0, 0, 0, ${(.28+t*.28).toFixed(2)})`,u.setAttribute("aria-valuenow",String(Math.round(t*100)))}function s(m,b=1){let x=Math.max(0,Math.min(1,m)),v=x>t;t=x,o();let g=v?.045:.09;Math.abs(t-e)>=g&&(e=t,v?(r.playVelcroRip(b),C("tick")):r.playVelcroPress(),a())}f.addEventListener("pointerdown",m=>{m.button!==0&&m.pointerType==="mouse"||(m.preventDefault(),n=!0,i=m.pointerId,f.setPointerCapture(m.pointerId),l=m.clientY,p=performance.now())}),f.addEventListener("pointermove",m=>{if(!n||m.pointerId!==i)return;let b=performance.now(),x=Math.max(.005,(b-p)/1e3),v=m.clientY-l;l=m.clientY,p=b;let g=Math.min(1.25,.72+Math.abs(v/x)/900);s(t-v/220,g)});let d=m=>{m.pointerId===i&&(n=!1,i=null)};return f.addEventListener("pointerup",d),f.addEventListener("pointercancel",d),o(),{id:"velcro",name:"\u9B54\u672F\u8D34",el:h,getEnv(){return"desk-alu"},getHint(){return"\u5411\u4E0A\u6162\u6495\u6216\u731B\u6495\u300C\u523A\u5566\u2014\u2014\u300D\xB7 \u5411\u4E0B\u6309\u56DE\u300C\u6C99\u6C99\u300D\u7C98\u7262"},onKeyDown(m){return m.code==="ArrowUp"?(m.preventDefault(),s(t+.12,1.05),!0):m.code==="ArrowDown"?(m.preventDefault(),s(t-.14,.9),!0):!1},tick(){}}}var Fe=[1046.5,1318.5,1568,2093,1975.5,1568,1318.5,1568,1174.7,1396.9,1760,2349.3,2093,1760,1396.9,1760,1318.5,1568,1975.5,2637,2349.3,1975.5,1568,1318.5,1174.7,1568,1975.5,2093,1568,1318.5,1046.5,1318.5];function He({audio:r,onInteract:a}){let t=0,e=0,n=0,i=!1,l=null,p=0,h=0,f=document.createElement("div");f.className="toy-panel toy-musicbox";let u=Array.from({length:12},(c,k)=>{let q=58-k*2.6;return`<span class="mb-tine" data-t="${k}" style="height:${q.toFixed(1)}px"></span>`}).join("");f.innerHTML=`
    <div class="mb-stage">
      <div class="mb-box">
        <!-- Glass window revealing brass pinned cylinder, meshing gears & steel comb -->
        <div class="mb-window" aria-hidden="true">
          <div class="mb-glass-glare"></div>
          <div class="mb-gears">
            <svg class="mb-gear-lg" id="mbGearLg" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="22" fill="none" stroke="#d4af5f" stroke-width="6" stroke-dasharray="5 3.6" />
              <circle cx="30" cy="30" r="16" fill="#9c7a35" stroke="#f1dca1" stroke-width="1.5" />
              <circle cx="30" cy="30" r="5" fill="#2a1c0b" />
            </svg>
            <svg class="mb-gear-sm" id="mbGearSm" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="13" fill="none" stroke="#e4c67c" stroke-width="5" stroke-dasharray="4 3.2" />
              <circle cx="20" cy="20" r="9" fill="#8b6b2b" stroke="#f3e1ae" stroke-width="1.2" />
              <circle cx="20" cy="20" r="3" fill="#2a1c0b" />
            </svg>
          </div>
          <div class="mb-cylinder" id="mbCylinder"></div>
          <div class="mb-comb-unit">
            <div class="mb-comb" id="mbComb">
              ${u}
            </div>
            <div class="mb-comb-bar">
              <span></span><span></span>
            </div>
          </div>
        </div>

        <!-- Draggable brass hand-crank -->
        <div class="mb-crank-pad" id="mbCrankPad" role="slider" aria-label="\u624B\u6447\u516B\u97F3\u76D2\u6447\u628A" tabindex="0">
          <div class="mb-crank-arm" id="mbCrankArm">
            <span class="mb-crank-hub"></span>
            <span class="mb-crank-knob"></span>
          </div>
        </div>
      </div>
    </div>
  `;let o=f.querySelector("#mbCrankPad"),s=f.querySelector("#mbCrankArm"),d=f.querySelector("#mbCylinder"),m=f.querySelector("#mbGearLg"),b=f.querySelector("#mbGearSm"),x=Array.from(f.querySelectorAll(".mb-tine"));function v(c,k){let q=o.getBoundingClientRect(),S=q.left+q.width/2,T=q.top+q.height/2;return Math.atan2(k-T,c-S)*180/Math.PI}function g(c){if(c<=0)return;t+=c,e+=c;let k=34;for(;e>=k;){e-=k;let q=Fe[n%Fe.length],S=n%x.length;n+=1,r.playMusicBoxPluck(q),C("tick"),a();let T=x[S];T.classList.remove("is-plucked"),T.offsetWidth,T.classList.add("is-plucked")}}o.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),i=!0,l=c.pointerId,o.setPointerCapture(c.pointerId),p=v(c.clientX,c.clientY))}),o.addEventListener("pointermove",c=>{if(!i||c.pointerId!==l)return;let k=v(c.clientX,c.clientY),q=k-p;for(;q>180;)q-=360;for(;q<-180;)q+=360;p=k,q>0&&g(q)});let y=c=>{c.pointerId===l&&(i=!1,l=null)};return o.addEventListener("pointerup",y),o.addEventListener("pointercancel",y),f.addEventListener("wheel",c=>{c.preventDefault(),g(Math.min(48,Math.abs(c.deltaY)*.45))},{passive:!1}),{id:"musicbox",name:"\u516B\u97F3\u76D2",el:f,getEnv(){return"walnut-desk"},getHint(c){return c?"\u987A\u65F6\u9488\u753B\u5708\u6447\u52A8\u9EC4\u94DC\u6447\u628A \xB7 \u968F\u624B\u901F\u594F\u51FA\u94A2\u7247\u65CB\u5F8B":"\u987A\u65F6\u9488\u753B\u5708\u6447\u52A8\u3001\u6EDA\u8F6E\u6216\u6309\u4F4F\u7A7A\u683C\u952E \xB7 \u968F\u8F6C\u901F\u53EE\u549A\u6F14\u594F"},onKeyDown(c){return c.code==="Space"?(c.preventDefault(),h=185,g(35),!0):!1},onKeyUp(c){return c.code==="Space"?(h=0,!0):!1},tick(c){let k=Math.min(c,.032);h>0&&g(h*k),s.style.transform=`rotate(${t.toFixed(1)}deg)`,d.style.backgroundPositionY=`${(t*.45).toFixed(1)}px`,m&&(m.style.transform=`rotate(${(t*.7).toFixed(1)}deg)`),b&&(b.style.transform=`rotate(${(-t*1.25).toFixed(1)}deg)`)}}}function Ne({audio:r,onInteract:a}){let t=0,e=!1,n=!1,i=null,l=0,p=0,h=0,f=document.createElement("div");f.className="toy-panel toy-bolt",f.innerHTML=`
    <div class="bolt-stage">
      <div class="bolt-plate" id="boltPlate">
        <!-- Receiver keeper loop on right side -->
        <div class="bolt-keeper" aria-hidden="true"></div>

        <!-- Slotted brass track plate -->
        <div class="bolt-channel" aria-hidden="true">
          <div class="bolt-notch-drop"></div>
        </div>

        <!-- Heavy sliding brass rod + knob handle -->
        <div
          class="bolt-rod-assembly"
          id="boltRod"
          role="switch"
          aria-checked="false"
          aria-label="\u9EC4\u94DC\u95E8\u95E9\u63D2\u9500"
          tabindex="0"
        >
          <div class="bolt-rod"></div>
          <div class="bolt-knob" id="boltKnob"></div>
        </div>

        <!-- Mounting screws -->
        <span class="bolt-screw bs-1" aria-hidden="true"></span>
        <span class="bolt-screw bs-2" aria-hidden="true"></span>
        <span class="bolt-screw bs-3" aria-hidden="true"></span>
        <span class="bolt-screw bs-4" aria-hidden="true"></span>
      </div>

      <div class="bolt-status" id="boltStatus">\u672A\u843D\u9501 \xB7 \u5411\u53F3\u63A8\u5165\u63D2\u9500</div>
    </div>
  `;let u=f.querySelector("#boltPlate"),o=f.querySelector("#boltRod"),s=f.querySelector("#boltKnob"),d=f.querySelector("#boltStatus");function m(){let v=(t*88).toFixed(1),g=e?15:0;o.style.transform=`translate3d(${v}px, 0, 0)`,s.style.transform=`translate3d(0, ${g}px, 0)`,o.setAttribute("aria-checked",String(e)),d.textContent=e?"\u5DF2\u843D\u69FD\u9501\u95ED":"\u672A\u843D\u9501 \xB7 \u5411\u53F3\u63A8\u5165\u63D2\u9500",u.classList.toggle("is-locked",e)}function b(v){v!==e&&(e=v,t=v?1:0,r.playBoltDrop(v),C(v?"magnet":"snapOff"),a(),m())}o.addEventListener("pointerdown",v=>{v.button!==0&&v.pointerType==="mouse"||(v.preventDefault(),n=!0,i=v.pointerId,o.setPointerCapture(v.pointerId),l=v.clientX,p=t,h=t,e&&(e=!1,r.playBoltSlide(),m()))}),o.addEventListener("pointermove",v=>{if(!n||v.pointerId!==i)return;let g=v.clientX-l;t=Math.max(0,Math.min(1,p+g/92)),Math.abs(t-h)>.24&&(h=t,r.playBoltSlide(),C("tick")),m()});let x=v=>{if(v.pointerId!==i)return;let g=Math.abs(v.clientX-l);if(n=!1,i=null,g<8){b(!e);return}t>=.72?b(!0):(t=0,e=!1,r.playBoltDrop(!1),C("light"),a(),m())};return o.addEventListener("pointerup",x),o.addEventListener("pointercancel",x),m(),{id:"bolt",name:"\u9EC4\u94DC\u95E8\u95E9",el:f,getEnv(){return"walnut-desk"},getHint(v){return v?"\u5411\u53F3\u63A8\u52A8\u9EC4\u94DC\u63D2\u9500\u843D\u5165\u5361\u69FD \xB7 \u70B9\u51FB\u4E5F\u53EF\u5FEB\u901F\u5F00\u5173":"\u5DE6\u53F3\u62D6\u52A8\u9EC4\u94DC\u63D2\u9500\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u4E00\u952E\u843D\u9501"},onKeyDown(v){return v.code==="Space"||v.code==="Enter"?(v.preventDefault(),b(!e),!0):!1},tick(){}}}function ze({audio:r,onInteract:a}){let e=0,n=0,i=!1,l=null,p=0,h=document.createElement("div");h.className="toy-panel toy-spring",h.innerHTML=`
    <div class="spr-stage">
      <svg class="spr-svg" id="sprSvg" viewBox="0 0 340 320" role="slider" aria-label="\u5F39\u7C27\u95E8\u6321" tabindex="0">
        <defs>
          <linearGradient id="coilSteel" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="260">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="45%" stop-color="#94a3b8" />
            <stop offset="100%" stop-color="#475569" />
          </linearGradient>
          <radialGradient id="rubberTip" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="60%" stop-color="#e5e9f0" />
            <stop offset="100%" stop-color="#94a3b8" />
          </radialGradient>
        </defs>

        <!-- Skirting board wall mounting flange + chamfered collar -->
        <rect x="14" y="114" width="14" height="92" rx="4" fill="#64748b" />
        <rect x="24" y="128" width="22" height="64" rx="6" fill="url(#coilSteel)" />
        <circle cx="21" cy="126" r="2.2" fill="#cbd5e1" />
        <circle cx="21" cy="194" r="2.2" fill="#cbd5e1" />

        <!-- Continuous helical spine + 17 tapered spring coils + rubber bumper tip -->
        <path id="sprSpine" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="2.5" stroke-linecap="round" />
        <g id="sprCoils"></g>
        <circle id="sprTip" cx="258" cy="160" r="19" fill="url(#rubberTip)" stroke="rgba(0,0,0,0.2)" stroke-width="1" class="spr-tip" />
      </svg>
    </div>
  `;let f=h.querySelector("#sprSvg"),u=h.querySelector("#sprCoils"),o=h.querySelector("#sprSpine"),s=h.querySelector("#sprTip"),d="http://www.w3.org/2000/svg",m=17,b=[];for(let y=0;y<m;y++){let c=document.createElementNS(d,"line");c.setAttribute("stroke","url(#coilSteel)"),c.setAttribute("stroke-width","5.5"),c.setAttribute("stroke-linecap","round"),u.appendChild(c),b.push(c)}function x(){let k=198/(m-1),q=46,S=160,T=[`M ${q.toFixed(1)} ${S.toFixed(1)}`];for(let w=0;w<m;w++){let L=w/(m-1),A=e*Math.pow(L,.92);w>0&&(q+=Math.cos(A)*k,S+=Math.sin(A)*k,T.push(`L ${q.toFixed(1)} ${S.toFixed(1)}`));let H=-Math.sin(A),z=Math.cos(A),$=20-L*7.2;b[w].setAttribute("x1",(q-H*$).toFixed(1)),b[w].setAttribute("y1",(S-z*$).toFixed(1)),b[w].setAttribute("x2",(q+H*$).toFixed(1)),b[w].setAttribute("y2",(S+z*$).toFixed(1))}o.setAttribute("d",T.join(" "));let _=e,E=q+Math.cos(_)*14,M=S+Math.sin(_)*14;s.setAttribute("cx",E.toFixed(1)),s.setAttribute("cy",M.toFixed(1))}function v(y=1.25){e=Math.max(-1.42,Math.min(1.42,y)),n=-e*9,r.playDoorstopBoing(Math.min(1.5,Math.abs(e)/.85)),C("magnet"),a()}f.addEventListener("pointerdown",y=>{y.button!==0&&y.pointerType==="mouse"||(y.preventDefault(),i=!0,l=y.pointerId,f.setPointerCapture(y.pointerId),p=y.clientY,n=0)}),f.addEventListener("pointermove",y=>{if(!i||y.pointerId!==l)return;let c=y.clientY-p;e=Math.max(-1.42,Math.min(1.42,c/105))});let g=y=>{!i||y.pointerId!==l||(i=!1,l=null,Math.abs(e)<.14?v(1.22):(r.playDoorstopBoing(Math.min(1.55,Math.abs(e)/.78)),C("magnet"),a()))};return f.addEventListener("pointerup",g),f.addEventListener("pointercancel",g),x(),{id:"spring",name:"\u5F39\u7C27\u95E8\u6321",el:h,getEnv(){return"drafting-pad"},getHint(y){return y?"\u5927\u89D2\u5EA6\u4E0A\u4E0B\u63B0\u5F2F\u80F6\u5934\u677E\u624B \xB7 \u611F\u53D7\u8D85\u5F3A\u300C\u5575\u5624\u5624\u5624\u2014\u2014\u300D":"\u4E0A\u4E0B\u5927\u5E45\u63B0\u5F2F\u8FD1 90\xB0 \u540E\u677E\u624B\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u5F39\u52A8"},onKeyDown(y){return y.code==="Space"||y.code==="Enter"?(y.preventDefault(),v(1.28),!0):!1},tick(y){let c=Math.min(y,.032);if(!i){let S=-e*1280-n*4.2;n+=S*c,e+=n*c,Math.abs(e)<.001&&Math.abs(n)<.01&&(e=0,n=0)}x()}}}function Oe({audio:r,onInteract:a}){let t=27,e=!1,n=document.createElement("div");n.className="toy-panel toy-flipclock",n.innerHTML=`
    <div class="fc-stage">
      <button type="button" class="fc-unit" id="fcUnit" aria-label="\u7FFB\u9875\u65F6\u949F">
        <div class="fc-card-top">
          <span id="fcTopNext">27</span>
        </div>
        <div class="fc-card-bot">
          <span id="fcBotCurr">27</span>
        </div>
        <div class="fc-flap" id="fcFlap" aria-hidden="true">
          <span id="fcFlapNum">27</span>
        </div>
        <div class="fc-hinge-l" aria-hidden="true"></div>
        <div class="fc-hinge-r" aria-hidden="true"></div>
        <div class="fc-split-line" aria-hidden="true"></div>
      </button>
    </div>
  `;let i=n.querySelector("#fcUnit"),l=n.querySelector("#fcTopNext"),p=n.querySelector("#fcBotCurr"),h=n.querySelector("#fcFlap"),f=n.querySelector("#fcFlapNum");function u(s){return String(s%60).padStart(2,"0")}function o(){let s=u(t);t=(t+1)%60;let d=u(t);l.textContent=d,f.textContent=s,h.classList.remove("is-flipping"),h.offsetWidth,h.classList.add("is-flipping"),r.playFlipCard(),C("key"),a(),e||(e=!0),setTimeout(()=>{p.textContent=d,f.textContent=d,e=!1},150)}return i.addEventListener("pointerdown",s=>{s.button!==0&&s.pointerType==="mouse"||(s.preventDefault(),o())}),i.addEventListener("wheel",s=>{s.preventDefault(),o()},{passive:!1}),{id:"flipclock",name:"\u7FFB\u9875\u65F6\u949F",el:n,getEnv(){return"gunmetal-studio"},getHint(s){return s?"\u8FDE\u7EED\u70B9\u6309\u673A\u68B0\u7FFB\u9875 \xB7 \u542C\u6E05\u8106\u53F6\u7247\u300C\u556A\u54D2\u300D\u58F0":"\u70B9\u51FB\u3001\u6EDA\u8F6E\u6216\u6309\u7A7A\u683C\u952E\u8FDE\u7EED\u7FFB\u9875 \xB7 \u542C\u6E05\u8106\u53F6\u7247\u62CD\u51FB\u58F0"},onKeyDown(s){return s.code==="Space"||s.code==="Enter"||s.code==="ArrowDown"?(s.preventDefault(),o(),!0):!1},tick(){}}}function Ge({audio:r,onInteract:a}){let e=0,n=0,i=0,l=0,p=!1,h=null,f=!1,u=0,o=0,s=document.createElement("div");s.className="toy-panel toy-stick",s.innerHTML=`
    <div class="stk-stage">
      <div class="stk-gate" id="stkGate">
        <div class="stk-well" aria-hidden="true"></div>
        <div
          class="stk-cap"
          id="stkCap"
          role="slider"
          aria-label="360\u5EA6\u6E38\u620F\u6447\u6746"
          tabindex="0"
        >
          <div class="stk-dish">
            <div class="stk-grip-ring"></div>
          </div>
        </div>
      </div>
    </div>
  `;let d=s.querySelector("#stkGate"),m=s.querySelector("#stkCap");function b(v,g){let y=Math.hypot(v,g),c=v,k=g,q=y>=47;y>48&&(c=v/y*48,k=g/y*48),q&&!f&&(r.playStickRimHit(1),C("tick"),a()),f=q,e=c,n=k}d.addEventListener("pointerdown",v=>{if(v.button!==0&&v.pointerType==="mouse")return;v.preventDefault(),p=!0,h=v.pointerId,d.setPointerCapture(v.pointerId),u=performance.now(),o=0,i=0,l=0;let g=d.getBoundingClientRect(),y=v.clientX-(g.left+g.width/2),c=v.clientY-(g.top+g.height/2);Math.hypot(y,c)<26?(m.classList.add("is-l3"),r.playStickL3(!0),C("key"),a()):b(y,c)}),d.addEventListener("pointermove",v=>{if(!p||v.pointerId!==h)return;let g=d.getBoundingClientRect(),y=v.clientX-(g.left+g.width/2),c=v.clientY-(g.top+g.height/2);o=Math.max(o,Math.hypot(y,c)),o>14&&m.classList.contains("is-l3")&&m.classList.remove("is-l3"),b(y,c)});let x=v=>{!p||v.pointerId!==h||(p=!1,h=null,f=!1,m.classList.contains("is-l3")?(m.classList.remove("is-l3"),r.playStickL3(!1)):performance.now()-u<140&&o<10&&r.playStickL3(!1))};return d.addEventListener("pointerup",x),d.addEventListener("pointercancel",x),{id:"thumbstick",name:"\u624B\u67C4\u6447\u6746",el:s,getEnv(){return"desk-alu"},getHint(){return"360\xB0 \u63A8\u52A8\u649E\u51FB\u9650\u4F4D\u5708 \xB7 \u8F7B\u6309\u4E2D\u5FC3\u89E6\u53D1 L3 \u6E05\u8106\u5FAE\u52A8"},onKeyDown(v){return v.code==="Space"?(v.preventDefault(),m.classList.add("is-l3"),r.playStickL3(!0),C("key"),a(),!0):!1},onKeyUp(v){return v.code==="Space"?(m.classList.remove("is-l3"),r.playStickL3(!1),!0):!1},tick(v){let g=Math.min(v,.032);p||(i+=(-e*540-i*26)*g,l+=(-n*540-l*26)*g,e+=i*g,n+=l*g,Math.hypot(e,n)<.1&&Math.hypot(i,l)<.2&&(e=0,n=0,i=0,l=0));let y=(-n*.28).toFixed(2),c=(e*.28).toFixed(2);m.style.transform=`translate3d(${e.toFixed(1)}px, ${n.toFixed(1)}px, 0) perspective(360px) rotateX(${y}deg) rotateY(${c}deg)`}}}var xn=[{label:"C",type:"op",val:"C"},{label:"\xF7",type:"op",val:"/"},{label:"\xD7",type:"op",val:"*"},{label:"\u2212",type:"op",val:"-"},{label:"7",type:"num",val:"7"},{label:"8",type:"num",val:"8"},{label:"9",type:"num",val:"9"},{label:"+",type:"op",val:"+"},{label:"4",type:"num",val:"4"},{label:"5",type:"num",val:"5"},{label:"6",type:"num",val:"6"},{label:"=",type:"eq",val:"="},{label:"1",type:"num",val:"1"},{label:"2",type:"num",val:"2"},{label:"3",type:"num",val:"3"},{label:"0",type:"num",val:"0"}];function Xe({audio:r,onInteract:a}){let t="0",e=null,n=null,i=!1,l=document.createElement("div");l.className="toy-panel toy-calc",l.innerHTML=`
    <div class="calc-chassis">
      <div class="calc-brand-row" aria-hidden="true">
        <span class="calc-brand">TACTILE</span>
        <span class="calc-model">ET-66</span>
      </div>

      <div class="calc-lcd-bezel">
        <div class="calc-lcd" id="calcLcd" aria-live="polite">0</div>
      </div>

      <div class="calc-grid">
        ${xn.map(d=>`
          <button
            type="button"
            class="calc-key calc-k-${d.type}"
            data-val="${d.val}"
            aria-label="\u8BA1\u7B97\u5668\u6309\u952E ${d.label}"
          >
            <span>${d.label}</span>
          </button>`).join("")}
      </div>
    </div>
  `;let p=l.querySelector("#calcLcd"),h=Array.from(l.querySelectorAll(".calc-key"));function f(){p.textContent=t.slice(0,10)}function u(d,m,b){switch(b){case"+":return d+m;case"-":return d-m;case"*":return d*m;case"/":return m===0?0:d/m;default:return m}}function o(d){if(d==="C")t="0",e=null,n=null,i=!1;else if(/^[0-9]$/.test(d))i||t==="0"?(t=d,i=!1):t.length<9&&(t+=d);else if(["+","-","*","/"].includes(d)){let m=parseFloat(t);e!==null&&n&&!i?(e=u(e,m,n),t=String(Number(e.toFixed(6)))):e=m,n=d,i=!0}else if(d==="="&&e!==null&&n){let m=u(e,parseFloat(t),n);t=String(Number(m.toFixed(6))),e=null,n=null,i=!0}f()}function s(d){let m=d.dataset.val,b=d.classList.contains("calc-k-eq")||d.classList.contains("calc-k-op");d.classList.add("is-pressed"),r.playCalcKey(b),C("key"),o(m),a(),setTimeout(()=>d.classList.remove("is-pressed"),95)}return h.forEach(d=>{d.addEventListener("pointerdown",m=>{m.button!==0&&m.pointerType==="mouse"||(m.preventDefault(),s(d))})}),{id:"calc",name:"\u8BA1\u7B97\u5668",el:l,getEnv(){return"drafting-pad"},getHint(d){return d?"\u7ECF\u5178\u535A\u6717 ET66 \u5B9E\u4F53\u6309\u952E \xB7 \u968F\u4FBF\u4E71\u6309\u90FD\u80FD\u771F\u5B9E\u8FD0\u7B97":"\u9F20\u6807\u70B9\u51FB\u6216\u6570\u5B57\u952E\u76F4\u63A5\u6309 \xB7 \u590D\u53E4\u5B9E\u4F53\u6309\u952E\u56DE\u5F39"},onKeyDown(d){let b={Enter:"=",Escape:"C",Backspace:"C"}[d.key]||(/^[0-9+\-*/=]$/.test(d.key)?d.key:null);if(!b)return!1;let x=h.find(v=>v.dataset.val===b);return x?(d.preventDefault(),s(x),!0):!1},tick(){}}}var Sn=[{id:"rew",label:"REW",icon:"\u25C0\u25C0"},{id:"play",label:"PLAY",icon:"\u25B6"},{id:"ff",label:"FF",icon:"\u25B6\u25B6"},{id:"stop",label:"STOP",icon:"\u25A0"},{id:"eject",label:"EJECT",icon:"\u23CF"}];function Ye({audio:r,onInteract:a}){let t="stop",e=!1,n=0,i=document.createElement("div");i.className="toy-panel toy-cassette",i.innerHTML=`
    <div class="cas-deck">
      <div class="cas-top-trim" aria-hidden="true">
        <span>STEREO CASSETTE DECK</span>
        <span class="cas-rec-dot">DOLBY NR</span>
      </div>

      <!-- Damped cassette tape bay door -->
      <div class="cas-door" id="casDoor" aria-hidden="true">
        <div class="cas-tape-shell">
          <div class="cas-tape-label">SIDE A \xB7 C-60</div>
          <div class="cas-window">
            <div class="cas-reel" id="casReelL"><span></span><span></span><span></span></div>
            <div class="cas-tape-bridge"></div>
            <div class="cas-reel" id="casReelR"><span></span><span></span><span></span></div>
          </div>
        </div>
      </div>

      <!-- 5 heavy mechanical interlocking piano keys -->
      <div class="cas-keys">
        ${Sn.map(s=>`
          <button
            type="button"
            class="cas-key cas-key-${s.id}"
            data-id="${s.id}"
            aria-pressed="false"
            aria-label="\u78C1\u5E26\u673A\u6309\u952E ${s.label}"
          >
            <span class="cas-key-icon">${s.icon}</span>
            <span class="cas-key-lbl">${s.label}</span>
          </button>`).join("")}
      </div>
    </div>
  `;let l=i.querySelector("#casDoor"),p=i.querySelector("#casReelL"),h=i.querySelector("#casReelR"),f=Array.from(i.querySelectorAll(".cas-key"));function u(){l.classList.toggle("is-open",e),f.forEach(s=>{let d=s.dataset.id===t&&t!=="stop";s.classList.toggle("is-latched",d),s.setAttribute("aria-pressed",String(d))})}function o(s){s==="eject"?(t="stop",e=!e,r.playCassetteEject(),C("snapOff")):s==="stop"?(t="stop",r.playCassetteStop(),C("magnet")):(e=!1,t=s,r.playCassetteLatch(),C("snapOn")),u(),a()}return f.forEach(s=>{s.addEventListener("pointerdown",d=>{d.button!==0&&d.pointerType==="mouse"||(d.preventDefault(),o(s.dataset.id))})}),u(),{id:"cassette",name:"\u78C1\u5E26\u5361\u5EA7",el:i,getEnv(){return"gunmetal-studio"},getHint(){return"\u6309 PLAY / \u5FEB\u8FDB\u673A\u68B0\u9501\u6B7B \xB7 \u6309 STOP \u4E00\u952E\u5F39\u8D77 \xB7 \u6309 EJECT \u7F13\u5F00\u4ED3\u95E8"},onKeyDown(s){return s.code==="Space"?(s.preventDefault(),o(t==="play"?"stop":"play"),!0):!1},tick(s){let d=Math.min(s,.032);t==="play"?n+=95*d:t==="ff"?n+=360*d:t==="rew"&&(n-=360*d);let m=`rotate(${n.toFixed(1)}deg)`;p.style.transform=m,h.style.transform=m}}}function We({audio:r,onEnvChange:a,onInteract:t}){let e=!1,n=0,i=0,l=0,p=!1,h=null,f=0,u=0,o=!1,s=document.createElement("div");s.className="toy-panel toy-chain";let d=Array.from({length:13},()=>'<span class="ch-bead"></span>').join("");s.innerHTML=`
    <div class="ch-stage">
      <!-- Warm vintage brass lamp shade canopy at top -->
      <div class="ch-lamp-head" id="chLampHead" aria-hidden="true">
        <div class="ch-shade"></div>
        <div class="ch-bulb-glow"></div>
        <div class="ch-socket"></div>
      </div>

      <!-- Swinging brass bead chain + acorn pull weight -->
      <div class="ch-pendulum" id="chPendulum">
        <div
          class="ch-chain-hit"
          id="chHit"
          role="switch"
          aria-checked="false"
          aria-label="\u62C9\u7EF3\u53F0\u706F\u91D1\u5C5E\u73E0\u94FE"
          tabindex="0"
        >
          <div class="ch-beads">${d}</div>
          <div class="ch-acorn"></div>
        </div>
      </div>
    </div>
  `;let m=s.querySelector("#chLampHead"),b=s.querySelector("#chPendulum"),x=s.querySelector("#chHit");function v(){e=!e,m.classList.toggle("is-on",e),x.setAttribute("aria-checked",String(e)),r.playChainSwitch(e),C(e?"snapOn":"snapOff"),a?.(e?"switch-on":"switch-off"),t()}x.addEventListener("pointerdown",y=>{y.button!==0&&y.pointerType==="mouse"||(y.preventDefault(),p=!0,h=y.pointerId,x.setPointerCapture(y.pointerId),f=y.clientY,u=y.clientX,o=!1,r.playChainBead())}),x.addEventListener("pointermove",y=>{if(!p||y.pointerId!==h)return;let c=Math.max(0,Math.min(44,y.clientY-f)),k=y.clientX-u;n=c,i=Math.max(-24,Math.min(24,-k*.25)),c>=28&&!o&&(o=!0,v())});let g=y=>{if(!p||y.pointerId!==h)return;let c=n<10;p=!1,h=null,c&&!o?(n=24,l=(Math.random()>.5?1:-1)*140,v()):(l+=(Math.random()-.5)*90,r.playChainBead())};return x.addEventListener("pointerup",g),x.addEventListener("pointercancel",g),{id:"chain",name:"\u62C9\u7EF3\u53F0\u706F",el:s,getEnv(){return e?"switch-on":"switch-off"},getHint(y){return y?"\u5411\u4E0B\u62C9\u52A8\u91D1\u5C5E\u73E0\u94FE\u300C\u5494\u54D2\u300D\u5F00\u5173\u706F \xB7 \u677E\u624B\u73E0\u94FE\u81EA\u7136\u6446\u52A8":"\u5411\u4E0B\u62D6\u62FD\u73E0\u94FE\u6216\u6309\u7A7A\u683C\u952E\u62C9\u52A8\u5F00\u5173\u706F"},onKeyDown(y){return y.code==="Space"||y.code==="Enter"||y.code==="ArrowDown"?(y.preventDefault(),n=26,l=130,v(),!0):!1},tick(y){let c=Math.min(y,.032);if(!p){n*=Math.exp(-c*22);let k=-i*140-l*2.2;l+=k*c,i+=l*c}b.style.transform=`rotate(${i.toFixed(2)}deg) translate3d(0, ${n.toFixed(1)}px, 0)`}}}function Ue({audio:r,onInteract:a}){let t="idle",e=0,n=!0,i=0,l=document.createElement("div");l.className="toy-panel toy-coin",l.innerHTML=`
    <div class="coin-stage">
      <div class="coin-shadow" id="coinShadow" aria-hidden="true"></div>
      <button type="button" class="coin-disc" id="coinDisc" aria-label="\u5F39\u8D77\u9EC4\u94DC\u786C\u5E01">
        <div class="coin-face coin-heads">
          <div class="coin-rim"></div>
          <span class="coin-emblem">\u2605</span>
          <span class="coin-text">LIBERTY \xB7 1924</span>
        </div>
        <div class="coin-face coin-tails">
          <div class="coin-rim"></div>
          <span class="coin-emblem">10</span>
          <span class="coin-text">TACTILE MINT</span>
        </div>
      </button>
      <div class="coin-result" id="coinResult">\u70B9\u51FB\u6216\u4E0A\u5212\u5F39\u8D77\u786C\u5E01</div>
    </div>
  `;let p=l.querySelector("#coinDisc"),h=l.querySelector("#coinShadow"),f=l.querySelector("#coinResult");function u(){t="air",e=0,n=Math.random()>=.5,f.textContent="\u51CC\u7A7A\u7FFB\u8F6C\u4E2D\u2026",r.playCoinPing(),C("snapOn"),a()}return p.addEventListener("pointerdown",o=>{o.button!==0&&o.pointerType==="mouse"||(o.preventDefault(),u())}),{id:"coin",name:"\u5F39\u786C\u5E01",el:l,getEnv(){return"walnut-desk"},getHint(o){return o?"\u8F7B\u70B9\u786C\u5E01\u4E00\u5F39\u300C\u53EE\u2014\u2014\u300D\u51CC\u7A7A\u7FFB\u8F6C\u843D\u684C":"\u70B9\u51FB\u786C\u5E01\u6216\u6309\u7A7A\u683C\u952E\u5F39\u8D77 \xB7 \u542C\u91D1\u5C5E\u957F\u541F\u4E0E\u843D\u684C\u81EA\u65CB"},onKeyDown(o){return o.code==="Space"||o.code==="Enter"?(o.preventDefault(),u(),!0):!1},tick(o){let s=Math.min(o,.032);if(t==="air"){e+=s;let m=Math.min(1,e/.72),b=-Math.sin(m*Math.PI)*145,v=m*(n?4:4.5)*360,g=1+Math.sin(m*Math.PI)*.22;p.style.transform=`translate3d(0, ${b.toFixed(1)}px, 0) scale(${g.toFixed(3)}) rotateX(${v.toFixed(1)}deg)`,h.style.transform=`scale(${(1-Math.sin(m*Math.PI)*.42).toFixed(3)})`,h.style.opacity=(.75-Math.sin(m*Math.PI)*.45).toFixed(2),m>=1&&(t="spin",e=0,i=0,r.playCoinSpinTap(.9),C("tick"))}else if(t==="spin"){e+=s;let m=Math.min(1,e/.78),b=(1-m)*28*Math.sin(e*(28+m*36)),x=n?0:180;p.style.transform=`translate3d(0, 0, 0) rotateX(${(x+b).toFixed(1)}deg)`,h.style.transform="scale(1)",h.style.opacity="0.75";let v=Math.max(.045,.14*(1-m*.68));e-i>=v&&m<.92&&(i=e,r.playCoinSpinTap(.75*(1-m*.4))),m>=1&&(t="idle",p.style.transform=`rotateX(${x}deg)`,r.playCoinSettle(),C("light"),f.textContent=n?"\u6B63\u9762 \xB7 \u661F\u5FBD":"\u53CD\u9762 \xB7 \u62FE\u5706")}}}}var Ke="TACTILE LAB \xB7 1958 \xB7 CLICK CLACK \xB7 ";function Ve({audio:r,onInteract:a}){let e=0,n="",i=0,l=!1,p=document.createElement("div");p.className="toy-panel toy-typewriter",p.innerHTML=`
    <div class="tw-stage">
      <!-- Moving platen & paper carriage -->
      <div class="tw-carriage-rail">
        <div class="tw-carriage" id="twCarriage">
          <button
            type="button"
            class="tw-return-lever"
            id="twReturnBtn"
            aria-label="\u63A8\u52A8\u56DE\u8F66\u6746"
            title="\u70B9\u51FB\u6216\u6309\u56DE\u8F66\u952E\u63A8\u56DE\u6ED1\u8F66"
          >
            <span class="tw-lever-paddle">\u21B5 \u56DE\u8F66</span>
          </button>
          <div class="tw-paper">
            <div class="tw-paper-line" id="twPaperLine">_</div>
          </div>
          <div class="tw-platen" aria-hidden="true"></div>
        </div>
      </div>

      <!-- 4 vintage round chrome-rimmed mechanical typewriter keys -->
      <div class="tw-keys">
        <button type="button" class="tw-key" data-k="A"><span>A</span></button>
        <button type="button" class="tw-key" data-k="S"><span>S</span></button>
        <button type="button" class="tw-key" data-k="D"><span>D</span></button>
        <button type="button" class="tw-key" data-k="F"><span>F</span></button>
      </div>
    </div>
  `;let h=p.querySelector("#twCarriage"),f=p.querySelector("#twPaperLine"),u=p.querySelector("#twReturnBtn"),o=Array.from(p.querySelectorAll(".tw-key"));function s(){let b=-e*7.5;h.style.transform=`translate3d(${b.toFixed(1)}px, 0, 0)`,f.textContent=`${n}_`,u.classList.toggle("is-ready",e>=12)}function d(b=null){if(e>=14){r.playTypewriterBell(),C("light");return}let x=b||Ke[i%Ke.length];i+=1,n+=x,e+=1,r.playTypewriterKey(),C("key"),a(),e===13&&!l&&(l=!0,setTimeout(()=>r.playTypewriterBell(),35)),s()}function m(){e!==0&&(e=0,n="",l=!1,r.playTypewriterReturn(),C("magnet"),a(),s())}return o.forEach(b=>{b.addEventListener("pointerdown",x=>{x.button!==0&&x.pointerType==="mouse"||(x.preventDefault(),b.classList.add("is-pressed"),d(b.dataset.k),setTimeout(()=>b.classList.remove("is-pressed"),95))})}),u.addEventListener("pointerdown",b=>{b.button!==0&&b.pointerType==="mouse"||(b.preventDefault(),m())}),s(),{id:"typewriter",name:"\u6253\u5B57\u673A",el:p,getEnv(){return"walnut-desk"},getHint(b){return b?"\u8FDE\u6572\u6253\u5B57\u673A\u952E\u81F3\u54CD\u94C3\u300C\u53EE\u300D\xB7 \u62E8\u52A8\u5DE6\u4FA7\u56DE\u8F66\u6746\u300C\u6ECB\u62C9\u62C9\u2014\u2014\u5494\u300D":"\u952E\u76D8\u4EFB\u610F\u5B57\u6BCD\u6253\u5B57\u81F3\u300C\u53EE\u300D\u54CD\u94C3 \xB7 \u6309 Enter \u56DE\u8F66\u63A8\u6746"},onKeyDown(b){return b.code==="Enter"?(b.preventDefault(),m(),!0):b.key.length===1&&!b.ctrlKey&&!b.metaKey&&!b.altKey?(b.preventDefault(),d(b.key.toUpperCase()),!0):!1},tick(){}}}var wn=[{bg:"#b83b32",stripe:"#f5efe6",val:"100"},{bg:"#264653",stripe:"#e9c46a",val:"50"},{bg:"#2a6f5b",stripe:"#f5efe6",val:"25"},{bg:"#383d47",stripe:"#e76f51",val:"500"},{bg:"#b83b32",stripe:"#f5efe6",val:"100"}];function je({audio:r,onInteract:a}){let t=!1,e=!1,n=document.createElement("div");n.className="toy-panel toy-chips",n.innerHTML=`
    <div class="chip-stage">
      <div class="chip-stack" id="chipStack" role="button" aria-label="\u9676\u74F7\u7B79\u7801\u5806" tabindex="0">
        ${wn.map((u,o)=>`
          <div class="chip-piece" data-i="${o}" style="--chip-bg:${u.bg};--chip-stripe:${u.stripe};--i:${o}">
            <div class="chip-edge" aria-hidden="true"></div>
            <div class="chip-top">
              <div class="chip-ring"></div>
              <span class="chip-val">${u.val}</span>
            </div>
          </div>`).join("")}
      </div>
      <div class="chip-actions">
        <button type="button" class="chip-btn" id="chipShuffleBtn">\u6D17\u724C\u53E0\u5408</button>
        <button type="button" class="chip-btn" id="chipFanBtn">\u63A8\u5F00 / \u5408\u62E2</button>
      </div>
    </div>
  `;let i=n.querySelector("#chipStack"),l=n.querySelector("#chipShuffleBtn"),p=n.querySelector("#chipFanBtn");function h(){if(e)return;e=!0,t=!1,i.classList.remove("is-fanned"),i.classList.add("is-shuffling"),[0,52,96,145,198].forEach((o,s)=>{setTimeout(()=>{r.playChipClack(.85+s*.06),(s===0||s===4)&&C("tick")},o)}),a(),setTimeout(()=>{i.classList.remove("is-shuffling"),e=!1},340)}function f(){t=!t,i.classList.toggle("is-fanned",t),r.playChipClack(1.05),setTimeout(()=>r.playChipClack(.82),55),C("key"),a()}return i.addEventListener("pointerdown",u=>{u.button!==0&&u.pointerType==="mouse"||(u.preventDefault(),h())}),l.addEventListener("click",h),p.addEventListener("click",f),{id:"chips",name:"\u9676\u74F7\u7B79\u7801",el:n,getEnv(){return"walnut-desk"},getHint(u){return u?"\u70B9\u6309\u7B79\u7801\u5806\u542C\u6E05\u8106\u9676\u74F7\u6D17\u724C\u78B0\u649E \xB7 \u4E0B\u65B9\u53EF\u63A8\u5F00\u5408\u62E2":"\u70B9\u51FB\u7B79\u7801\u6216\u6309\u7A7A\u683C\u952E\u6D17\u724C\u78B0\u649E \xB7 \u611F\u53D7\u9AD8\u5BC6\u5EA6\u9676\u74F7\u8106\u54CD"},onKeyDown(u){return u.code==="Space"||u.code==="Enter"?(u.preventDefault(),h(),!0):!1},tick(){}}}function Ze({audio:r,onInteract:a}){let t=!1,e=document.createElement("div");e.className="toy-panel toy-snap",e.innerHTML=`
    <div class="snp-stage">
      <div class="snp-canvas-base" id="snpBase">
        <!-- Lower brass stud post -->
        <div class="snp-stud" aria-hidden="true">
          <div class="snp-stud-nipple"></div>
        </div>

        <!-- Hinged upper canvas flap with brass snap cap -->
        <button
          type="button"
          class="snp-flap"
          id="snpFlap"
          role="switch"
          aria-checked="false"
          aria-label="\u91D1\u5C5E\u56DB\u5408\u6309\u6263"
        >
          <span class="snp-stitch" aria-hidden="true"></span>
          <span class="snp-cap" aria-hidden="true">
            <span class="snp-cap-ring"></span>
          </span>
        </button>
      </div>
      <div class="snp-status" id="snpStatus">\u5DF2\u5F39\u5F00 \xB7 \u70B9\u51FB\u6263\u5408</div>
    </div>
  `;let n=e.querySelector("#snpBase"),i=e.querySelector("#snpFlap"),l=e.querySelector("#snpStatus");function p(){t=!t,n.classList.toggle("is-closed",t),i.setAttribute("aria-checked",String(t)),l.textContent=t?"\u5DF2\u6263\u7D27 \xB7 \u70B9\u51FB\u6380\u5F00":"\u5DF2\u5F39\u5F00 \xB7 \u70B9\u51FB\u6263\u5408",r.playSnapButton(t),C(t?"snapOn":"snapOff"),a()}return i.addEventListener("pointerdown",h=>{h.button!==0&&h.pointerType==="mouse"||(h.preventDefault(),p())}),{id:"snap",name:"\u91D1\u5C5E\u6309\u6263",el:e,getEnv(){return"desk-alu"},getHint(h){return h?"\u70B9\u51FB\u9EC4\u94DC\u56DB\u5408\u6309\u6263 \xB7 \u611F\u53D7\u300C\u5494\u54D2\u300D\u6263\u7D27\u4E0E\u300C\u556A\u300D\u5F39\u5F00":"\u70B9\u51FB\u6309\u6263\u6216\u6309\u7A7A\u683C\u952E\u53CD\u590D\u6263\u5408\u4E0E\u6380\u5F00"},onKeyDown(h){return h.code==="Space"||h.code==="Enter"?(h.preventDefault(),p(),!0):!1},tick(){}}}function Qe({audio:r,onInteract:a}){let t=0,e=!1,n=0,i=document.createElement("div");i.className="toy-panel toy-pump",i.innerHTML=`
    <div class="pmp-stage">
      <div class="pmp-assembly" id="pmpAssembly">
        <!-- Pressable matte pump head & curved nozzle -->
        <button
          type="button"
          class="pmp-head"
          id="pmpHead"
          aria-label="\u6309\u538B\u6D17\u62A4\u6CF5\u5934"
        >
          <span class="pmp-nozzle"></span>
          <span class="pmp-cap"></span>
          <span class="pmp-stem"></span>
        </button>

        <!-- Foam/droplet mist particle -->
        <div class="pmp-drop" id="pmpDrop" aria-hidden="true"></div>

        <!-- Threaded collar + frosted apothecary glass bottle -->
        <div class="pmp-collar" aria-hidden="true"></div>
        <div class="pmp-bottle" aria-hidden="true">
          <div class="pmp-label">
            <span class="pmp-brand">AESOPIC \xB7 04</span>
            <span class="pmp-sub">CEDAR &amp; BERGAMOT</span>
            <span class="pmp-vol" id="pmpVol">\u5DF2\u6309\u538B 0 \u6B21</span>
          </div>
        </div>
      </div>
    </div>
  `;let l=i.querySelector("#pmpHead"),p=i.querySelector("#pmpDrop"),h=i.querySelector("#pmpVol");function f(){e||(e=!0,n+=1,h.textContent=`\u5DF2\u6309\u538B ${n} \u6B21`,r.playPumpSquirt(),C("key"),a(),p.classList.remove("is-squirting"),p.offsetWidth,p.classList.add("is-squirting"))}function u(){e&&(e=!1,r.playPumpReturn())}return l.addEventListener("pointerdown",o=>{o.button!==0&&o.pointerType==="mouse"||(o.preventDefault(),l.setPointerCapture(o.pointerId),f())}),l.addEventListener("pointerup",u),l.addEventListener("pointercancel",u),{id:"pump",name:"\u6309\u538B\u6CF5\u5934",el:i,getEnv(){return"acrylic-light"},getHint(o){return o?"\u6309\u4F4F\u6CF5\u5934\u4E0B\u538B\u300C\u5657\u55E4\u300D\xB7 \u677E\u624B\u611F\u53D7\u963B\u5C3C\u56DE\u5F39\u5438\u6C14":"\u6309\u4F4F\u6CF5\u5934\u6216\u7A7A\u683C\u952E\u4E0B\u538B \xB7 \u677E\u624B\u611F\u53D7\u987A\u6ED1\u963B\u5C3C\u56DE\u5F39"},onKeyDown(o){return o.code==="Space"||o.code==="Enter"?(o.preventDefault(),f(),!0):!1},onKeyUp(o){return o.code==="Space"||o.code==="Enter"?(o.preventDefault(),u(),!0):!1},tick(o){let s=Math.min(o,.032),d=e?1:0,m=e?22:9.5;t+=(d-t)*Math.min(1,s*m),l.style.transform=`translate3d(0, ${(t*24).toFixed(1)}px, 0)`}}}function Je({audio:r,onInteract:a}){let n=36,i=!1,l=!1,p=null,h=0,f=0,u=0,o=!1,s=document.createElement("div");s.className="toy-panel toy-tape";let d=270,m=d-16,b=[];for(let _=0;_<=210;_+=2){let E=m-_/10*12;if(E<0)break;let M=_%10===0,w=_%5===0&&!M,L=M?15:w?10:6;if(b.push(`<line x1="${E.toFixed(1)}" y1="0" x2="${E.toFixed(1)}" y2="${L}" stroke="#1c1917" stroke-width="${M?1.5:1}" />`),M&&_>0){let A=_/10;b.push(`<text x="${E.toFixed(1)}" y="27" text-anchor="middle" font-size="10.5" font-weight="800" fill="${A%5===0?"#b91c1c":"#1c1917"}">${A}</text>`)}}s.innerHTML=`
    <div class="tape-stage">
      <div class="tape-assembly-pro">
        <!-- Sculpted yellow/black rubberized casing -->
        <div class="tape-case-pro">
          <div class="tape-rubber-bumper" aria-hidden="true"></div>
          <div class="tape-inner-yellow" aria-hidden="true">
            <span class="tape-screw ts-1"></span>
            <span class="tape-screw ts-2"></span>
            <div class="tape-badge-pro">
              <strong>5m</strong>
              <small>\xD7 25mm</small>
            </div>
          </div>

          <!-- Sloped upper-front thumb slide-lock switch -->
          <button
            type="button"
            class="tape-thumb-lock"
            id="tapeLockBtn"
            aria-pressed="false"
            aria-label="\u5377\u5C3A\u62C7\u6307\u9501\u5B9A\u5F00\u5173"
          >
            <span class="tape-lock-ridges"></span>
          </button>
        </div>

        <!-- Extendable graduated yellow steel blade -->
        <div class="tape-blade-track">
          <div class="tape-blade-pro" id="tapeBlade">
            <svg class="tape-ruler-svg" viewBox="0 0 ${d} 40" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
              ${b.join("")}
            </svg>
            <div class="tape-hook-pro" id="tapeHook" role="slider" aria-label="\u62C9\u51FA\u94A2\u5377\u5C3A" tabindex="0">
              <span class="tape-rivet"></span>
              <span class="tape-rivet"></span>
            </div>
          </div>
        </div>
      </div>

      <div class="tape-readout" id="tapeReadout">3.0 cm</div>
    </div>
  `;let x=s.querySelector("#tapeLockBtn"),v=s.querySelector("#tapeBlade"),g=s.querySelector("#tapeHook"),y=s.querySelector("#tapeReadout");function c(){v.style.width=`${(32+n).toFixed(1)}px`;let _=(n/12).toFixed(1);y.textContent=`${_} cm${i?" \xB7 \u5DF2\u9501\u5B9A":""}`}function k(_){let E=Math.floor(n/8);E!==u&&(u=E,r.playTapeTick(_),C("tick"))}function q(){i=!i,x.classList.toggle("is-locked",i),x.setAttribute("aria-pressed",String(i)),r.playSwitchSnap(i,.92),C("light"),!i&&n>4&&(o=!0),c()}x.addEventListener("click",q);let S=_=>{_.button!==0&&_.pointerType==="mouse"||(_.preventDefault(),l=!0,o=!1,p=_.pointerId,v.setPointerCapture(_.pointerId),h=_.clientX,f=n,a())};v.addEventListener("pointerdown",S),v.addEventListener("pointermove",_=>{if(!l||_.pointerId!==p)return;let E=_.clientX-h;n=Math.max(0,Math.min(215,f+E)),k(!1),c()});let T=_=>{!l||_.pointerId!==p||(l=!1,p=null,!i&&n>4&&(o=!0))};return v.addEventListener("pointerup",T),v.addEventListener("pointercancel",T),c(),{id:"tape",name:"\u94A2\u5377\u5C3A",el:s,getEnv(){return"drafting-pad"},getHint(_){return _?"\u5411\u53F3\u62C9\u51FA\u5E26\u523B\u5EA6\u9EC4\u94A2\u5C3A\u5E26 \xB7 \u677E\u624B\u300C\u5237\u62C9\u62C9\u2014\u556A\u300D\u9AD8\u901F\u5F39\u56DE":"\u62D6\u62FD\u62C9\u51FA\u5C3A\u5E26\u677E\u624B\u9AD8\u901F\u5F39\u56DE \xB7 \u70B9\u7EA2\u9ED1\u62E8\u94AE\u9501\u5B9A \xB7 \u7A7A\u683C\u952E\u8BD5\u62C9"},onKeyDown(_){return _.code==="Space"?(_.preventDefault(),i=!1,x.classList.remove("is-locked"),n=203,u=Math.floor(n/8),o=!0,a(),c(),!0):!1},tick(_){let E=Math.min(_,.032);o&&!l&&!i&&(n=Math.max(0,n-780*E),k(!0),c(),n<=.1&&(n=0,o=!1,r.playTapeSlam(),C("magnet"),c()))}}}var xt={1:{x:-64,y:-64},2:{x:-64,y:64},3:{x:0,y:-64},4:{x:0,y:64},5:{x:64,y:-64},R:{x:64,y:64},N:{x:0,y:0}};function ta({audio:r,onInteract:a}){let t="N",e=0,n=0,i=0,l=0,p=!1,h=null,f=document.createElement("div");f.className="toy-panel toy-shifter",f.innerHTML=`
    <div class="shf-stage">
      <div class="shf-plate" id="shfPlate">
        <!-- Precision CNC aluminum H-gate slots -->
        <svg class="shf-gate-svg" viewBox="0 0 240 240" aria-hidden="true">
          <path d="M 56 48 L 56 192 M 120 48 L 120 192 M 184 48 L 184 192 M 56 120 L 184 120" stroke="#0c0e12" stroke-width="18" stroke-linecap="round" fill="none" />
          <text x="56" y="30" text-anchor="middle">1</text>
          <text x="120" y="30" text-anchor="middle">3</text>
          <text x="184" y="30" text-anchor="middle">5</text>
          <text x="56" y="222" text-anchor="middle">2</text>
          <text x="120" y="222" text-anchor="middle">4</text>
          <text x="184" y="222" text-anchor="middle" fill="#ef4444">R</text>
        </svg>

        <!-- Clickable gear targets for effortless tap OR drag -->
        <div class="shf-knob" id="shfKnob" role="slider" aria-label="\u624B\u52A8\u6321\u6362\u6321\u6746" tabindex="0">
          <span class="shf-gear-badge" id="shfBadge">N</span>
        </div>
      </div>
    </div>
  `;let u=f.querySelector("#shfPlate"),o=f.querySelector("#shfKnob"),s=f.querySelector("#shfBadge");function d(g){g!==t&&(t=g,i=xt[g].x,l=xt[g].y,s.textContent=g,s.classList.toggle("is-reverse",g==="R"),g==="N"?(r.playGearNeutral(),C("light")):(r.playGearEngage(),C("magnet")),a())}function m(g,y){let c=u.getBoundingClientRect();return{lx:(g-c.left)/c.width*240-120,ly:(y-c.top)/c.height*240-120}}function b(g,y){let c=Math.max(-64,Math.min(64,g)),k=Math.max(-64,Math.min(64,y));return Math.abs(k)<18?{cx:c,cy:k*.4}:{cx:c<-32?-64:c>32?64:0,cy:k}}function x(g,y){return Math.abs(y)<28?"N":g<-32?y<0?"1":"2":g>32?y<0?"5":"R":y<0?"3":"4"}u.addEventListener("pointerdown",g=>{if(g.button!==0&&g.pointerType==="mouse")return;g.preventDefault(),p=!0,h=g.pointerId,u.setPointerCapture(g.pointerId);let{lx:y,ly:c}=m(g.clientX,g.clientY),{cx:k,cy:q}=b(y,c);e=k,n=q;let S=x(k,q);S!==t&&d(S)}),u.addEventListener("pointermove",g=>{if(!p||g.pointerId!==h)return;let{lx:y,ly:c}=m(g.clientX,g.clientY),{cx:k,cy:q}=b(y,c);e=k,n=q;let S=x(k,q);S!==t&&d(S)});let v=g=>{!p||g.pointerId!==h||(p=!1,h=null,i=xt[t].x,l=xt[t].y)};return u.addEventListener("pointerup",v),u.addEventListener("pointercancel",v),{id:"shifter",name:"\u6362\u6321\u6746",el:f,getEnv(){return"gunmetal-studio"},getHint(g){return g?"\u5728 H \u578B\u91D1\u5C5E\u6321\u69FD\u4E2D\u63A8\u5165 1-5 \u6863\u4E0E R \u6863":"\u62D6\u62FD\u6362\u6321\u6746\u6216\u6309\u6570\u5B57\u952E 1\u20135 / R / N \u7CBE\u51C6\u673A\u68B0\u5165\u6863"},onKeyDown(g){let y=g.key.toUpperCase();return y in xt?(g.preventDefault(),d(y),!0):!1},tick(g){let y=Math.min(g,.032);p||(e+=(i-e)*Math.min(1,y*26),n+=(l-n)*Math.min(1,y*26)),o.style.transform=`translate3d(${e.toFixed(1)}px, ${n.toFixed(1)}px, 0)`}}}function ea({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=document.createElement("div");i.className="toy-panel toy-stapler",i.innerHTML=`
    <div class="stp-stage">
      <div class="stp-count" id="stpCount">\u5DF2\u88C5\u8BA2 0 \u679A</div>

      <button type="button" class="stp-unit" id="stpUnit" aria-label="\u6309\u4E0B\u91D1\u5C5E\u8BA2\u4E66\u673A">
        <svg class="stp-svg" viewBox="0 0 320 176" aria-hidden="true">
          <defs>
            <linearGradient id="stpBlackCap" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#484f5e" />
              <stop offset="22%" stop-color="#2b303a" />
              <stop offset="78%" stop-color="#191c22" />
              <stop offset="100%" stop-color="#101216" />
            </linearGradient>
            <linearGradient id="stpSteelRail" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#f1f5f9" />
              <stop offset="48%" stop-color="#aeb7c4" />
              <stop offset="100%" stop-color="#64748b" />
            </linearGradient>
            <linearGradient id="stpBaseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#3a404c" />
              <stop offset="100%" stop-color="#181b21" />
            </linearGradient>
          </defs>

          <!-- Soft grounded desk contact shadow -->
          <ellipse cx="164" cy="160" rx="126" ry="8" fill="rgba(48,42,34,0.22)" />

          <!-- Paper stack tucked cleanly into the left jaw -->
          <rect x="8" y="128" width="114" height="10" rx="1.5" fill="#ffffff" stroke="#d6cfc2" stroke-width="1" />
          <rect x="10" y="133" width="110" height="4" rx="1" fill="#ede7da" />
          <!-- Gleaming silver staple left on paper after punching -->
          <rect id="stpMark" x="48" y="126.5" width="20" height="3" rx="1" fill="#64748b" opacity="0" />

          <!-- Stationary steel base + anti-slip rubber pad + chrome crimping anvil -->
          <path d="M 30 144 Q 30 138 38 138 L 272 138 Q 282 138 282 146 L 282 152 Q 282 156 276 156 L 36 156 Q 30 156 30 150 Z" fill="url(#stpBaseGrad)" />
          <rect x="34" y="153" width="244" height="4.5" rx="2" fill="#0f1115" />
          <!-- Front chrome anvil plate -->
          <rect x="44" y="135.5" width="38" height="4" rx="1.5" fill="url(#stpSteelRail)" />

          <!-- Rear vertical hinge bracket rising from right side of base -->
          <path d="M 250 140 L 250 106 Q 250 96 262 96 L 270 96 Q 280 96 280 106 L 280 142 Z" fill="url(#stpBaseGrad)" />

          <!-- Hinged Upper Arm + Exposed Chrome Staple Magazine (rotates around pivot 264,114) -->
          <g id="stpArmGroup" transform="rotate(14 264 114)">
            <!-- Exposed stainless-steel staple magazine rail -->
            <rect x="42" y="108" width="224" height="16" rx="3" fill="url(#stpSteelRail)" />
            <!-- Visible staple strip inside magazine window -->
            <rect x="74" y="113" width="120" height="6" rx="1.5" fill="#475569" />
            <line x1="78" y1="116" x2="190" y2="116" stroke="#e2e8f0" stroke-width="3" stroke-dasharray="2 1.5" />

            <!-- Sculpted ergonomic matte-black upper press cap -->
            <path d="M 38 108 L 38 82 Q 38 68 58 67 L 252 72 Q 272 73 274 90 L 274 112 L 246 112 L 246 108 Z" fill="url(#stpBlackCap)" />
            <!-- Top specular edge bevel -->
            <path d="M 52 71 L 248 75" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" stroke-linecap="round" />
            <!-- Minimalist front steel striker nose -->
            <rect x="46" y="121" width="12" height="5" rx="1" fill="#94a3b8" />
            <text x="80" y="95" font-size="8.5" font-weight="700" letter-spacing="2" fill="rgba(255,255,255,0.34)">STEEL \xB7 NO.10</text>
          </g>

          <!-- Brushed chrome cylindrical pivot pin on top of rear hinge -->
          <circle cx="264" cy="114" r="6.5" fill="url(#stpSteelRail)" stroke="#1e222a" stroke-width="1.2" />
          <circle cx="264" cy="114" r="2.2" fill="#475569" />
        </svg>
      </button>
    </div>
  `;let l=i.querySelector("#stpUnit"),p=i.querySelector("#stpArmGroup"),h=i.querySelector("#stpCount"),f=i.querySelector("#stpMark");function u(){n||(n=!0,t+=1,h.textContent=`\u5DF2\u88C5\u8BA2 ${t} \u679A`,f.setAttribute("opacity","1"),r.playStaplerPunch(),C("magnet"),a())}function o(){n=!1}return l.addEventListener("pointerdown",s=>{s.button!==0&&s.pointerType==="mouse"||(s.preventDefault(),l.setPointerCapture(s.pointerId),u())}),l.addEventListener("pointerup",o),l.addEventListener("pointercancel",o),{id:"stapler",name:"\u8BA2\u4E66\u673A",el:i,getEnv(){return"drafting-pad"},getHint(s){return s?"\u6309\u4E0B\u5168\u91D1\u5C5E\u8BA2\u4E66\u673A \xB7 \u542C\u5E72\u8106\u300C\u5494\u5693\u300D\u8BA2\u7A7F\u7EB8\u53E0\u58F0":"\u70B9\u51FB\u8BA2\u4E66\u673A\u6216\u6309\u7A7A\u683C\u952E\u4E0B\u538B\u88C5\u8BA2"},onKeyDown(s){return s.code==="Space"||s.code==="Enter"?(s.preventDefault(),u(),!0):!1},onKeyUp(s){return s.code==="Space"||s.code==="Enter"?(o(),!0):!1},tick(s){let d=Math.min(s,.032);e+=((n?1:0)-e)*Math.min(1,d*(n?36:16));let b=(14*(1-e)).toFixed(2);p.setAttribute("transform",`rotate(${b} 264 114)`)}}}function aa({audio:r,onInteract:a}){let t=!1,e=96,n=0,i=0,l=0,p=document.createElement("div");p.className="toy-panel toy-metronome",p.innerHTML=`
    <div class="met-stage">
      <div class="met-body">
        <div class="met-faceplate" aria-hidden="true">
          <div class="met-scale">
            <span>60</span><span>96</span><span>132</span><span>168</span>
          </div>
          <div class="met-arm-wrap" id="metArmWrap">
            <div class="met-rod"></div>
            <div class="met-weight" id="metWeight"></div>
          </div>
        </div>
        <div class="met-base-plate">
          <button type="button" class="met-play-btn" id="metPlayBtn" aria-pressed="false">\u542F\u52A8\u8282\u62CD\u5668</button>
        </div>
      </div>

      <div class="met-bpm-row">
        <button type="button" class="met-step-btn" id="metDown" aria-label="\u964D\u4F4E BPM">\u2212</button>
        <span class="met-bpm-val" id="metBpmVal">96 BPM</span>
        <button type="button" class="met-step-btn" id="metUp" aria-label="\u63D0\u9AD8 BPM">+</button>
      </div>
    </div>
  `;let h=p.querySelector("#metArmWrap"),f=p.querySelector("#metWeight"),u=p.querySelector("#metPlayBtn"),o=p.querySelector("#metBpmVal"),s=p.querySelector("#metDown"),d=p.querySelector("#metUp");function m(){o.textContent=`${e} BPM`;let v=22+(e-60)/120*82;f.style.top=`${v.toFixed(1)}px`}function b(){t=!t,u.setAttribute("aria-pressed",String(t)),u.classList.toggle("is-running",t),u.textContent=t?"\u505C\u6B62\u6446\u52A8":"\u542F\u52A8\u8282\u62CD\u5668",t?(n=0,l=0,i=0,r.playMetronomeTick(!0),a()):h.style.transform="rotate(0deg)"}return u.addEventListener("click",b),s.addEventListener("click",()=>{e=Math.max(60,e-8),r.playSwitchTouch(.6),m()}),d.addEventListener("click",()=>{e=Math.min(180,e+8),r.playSwitchTouch(.6),m()}),m(),{id:"metronome",name:"\u8282\u62CD\u5668",el:p,getEnv(){return"walnut-desk"},getHint(){return"\u70B9\u51FB\u542F\u52A8\u6728\u8154\u949F\u6446 \xB7 \u8C03\u8282 BPM \u542C\u50AC\u7720\u300C\u55D2\u2014\u54D2\u2014\u54D2\u2014\u54D2\u300D\u56DB\u62CD\u5F8B\u52A8"},onDeactivate(){t&&(t=!1,u.setAttribute("aria-pressed","false"),u.classList.remove("is-running"),u.textContent="\u542F\u52A8\u8282\u62CD\u5668",h.style.transform="rotate(0deg)")},onKeyDown(x){return x.code==="Space"?(x.preventDefault(),b(),!0):!1},tick(x){if(!t)return;let v=Math.min(x,.032),g=e/60;n+=g*Math.PI*v;let y=Math.floor(n/Math.PI);y>l&&(l=y,i=(i+1)%4,r.playMetronomeTick(i===0),C("tick"));let c=Math.sin(n)*28;h.style.transform=`rotate(${c.toFixed(2)}deg)`}}}var Kt=[{note:"C5",freq:523.25,h:176},{note:"D5",freq:587.33,h:160},{note:"E5",freq:659.25,h:146},{note:"G5",freq:783.99,h:130},{note:"A5",freq:880,h:116}];function na({audio:r,onInteract:a}){let t=Kt.map(()=>({angle:0,vel:0,lastHit:0})),e=document.createElement("div");e.className="toy-panel toy-chimes",e.innerHTML=`
    <div class="chm-stage">
      <div class="chm-top-bar" aria-hidden="true"></div>
      <div class="chm-tubes" id="chmTubes">
        ${Kt.map((u,o)=>`
          <div class="chm-tube-wrap" data-idx="${o}">
            <span class="chm-cord" aria-hidden="true"></span>
            <button
              type="button"
              class="chm-tube"
              data-idx="${o}"
              style="height:${u.h}px"
              aria-label="\u94DD\u7BA1\u98CE\u94C3 ${u.note}"
            >
              <span class="chm-tube-sheen"></span>
            </button>
          </div>`).join("")}
      </div>
    </div>
  `;let n=e.querySelector("#chmTubes"),i=Array.from(e.querySelectorAll(".chm-tube-wrap"));function l(u,o=1,s=1){let d=performance.now();d-t[u].lastHit<120||(t[u].lastHit=d,t[u].vel+=o*(115*s),r.playChimeNote(Kt[u].freq,s),C("tick"),a())}let p=!1,h=0;n.addEventListener("pointerdown",u=>{if(u.button!==0&&u.pointerType==="mouse")return;u.preventDefault(),p=!0,h=u.clientX;let o=u.target.closest(".chm-tube");o&&l(Number(o.dataset.idx),1,1)}),n.addEventListener("pointermove",u=>{if(!p)return;let o=Math.sign(u.clientX-h)||1;h=u.clientX;let d=document.elementFromPoint(u.clientX,u.clientY)?.closest?.(".chm-tube");d&&l(Number(d.dataset.idx),o,.92)});let f=()=>{p=!1};return window.addEventListener("pointerup",f),window.addEventListener("pointercancel",f),{id:"chimes",name:"\u94DD\u7BA1\u98CE\u94C3",el:e,getEnv(){return"acrylic-light"},getHint(u){return u?"\u624B\u6307\u8F7B\u62C2\u8FC7 5 \u6839\u94DD\u7BA1 \xB7 \u542C\u7A7A\u7075\u4E94\u58F0\u97F3\u9636\u91D1\u5C5E\u6CDB\u97F3":"\u9F20\u6807\u5212\u8FC7\u94DD\u7BA1\u6216\u6309 1\u20135 \u62C2\u52A8\u98CE\u94C3 \xB7 \u7A7A\u683C\u952E\u4E00\u9635\u6E05\u98CE"},onKeyDown(u){let o={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4};return u.code in o?(u.preventDefault(),l(o[u.code],1,1),!0):u.code==="Space"?(u.preventDefault(),Kt.forEach((s,d)=>setTimeout(()=>l(d,1,.85),d*85)),!0):!1},tick(u){let o=Math.min(u,.032);for(let s=0;s<t.length;s++){let d=t[s],m=-d.angle*95-d.vel*1.4;d.vel+=m*o,d.angle+=d.vel*o,i[s].style.transform=`rotate(${d.angle.toFixed(2)}deg)`}}}}function ia({audio:r,onInteract:a}){let t=12,e=!1,n=null,i=0,l=0,p=document.createElement("div");p.className="toy-panel toy-book",p.innerHTML=`
    <div class="bk-stage">
      <div class="bk-book" id="bkBook" role="slider" aria-label="\u7CBE\u88C5\u4E66\u9875\u7FFB\u52A8" tabindex="0">
        <div class="bk-cover" aria-hidden="true"></div>
        <div class="bk-stack" aria-hidden="true"></div>
        <div class="bk-page-static">
          <div class="bk-page-num" id="bkPageNum">p. 12</div>
          <div class="bk-lines" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
            <span class="short"></span>
          </div>
        </div>
        <div class="bk-leaf" id="bkLeaf" aria-hidden="true"></div>
      </div>
    </div>
  `;let h=p.querySelector("#bkBook"),f=p.querySelector("#bkLeaf"),u=p.querySelector("#bkPageNum");function o(d=1,m=1){t=Math.max(1,Math.min(320,t+d)),u.textContent=`p. ${t}`,f.classList.remove("is-flipping"),f.offsetWidth,f.classList.add("is-flipping"),r.playPaperFlip(m),C("tick"),a()}h.addEventListener("pointerdown",d=>{d.button!==0&&d.pointerType==="mouse"||(d.preventDefault(),e=!0,n=d.pointerId,h.setPointerCapture(d.pointerId),i=d.clientX,l=0,o(1,.9))}),h.addEventListener("pointermove",d=>{if(!e||d.pointerId!==n)return;let m=d.clientX-i;i=d.clientX,l+=m;let b=14;for(;l<=-b;)l+=b,o(1,1.1);for(;l>=b;)l-=b,o(-1,1)});let s=d=>{d.pointerId===n&&(e=!1,n=null)};return h.addEventListener("pointerup",s),h.addEventListener("pointercancel",s),h.addEventListener("wheel",d=>{d.preventDefault(),o(Math.sign(d.deltaY)||1,1.05)},{passive:!1}),{id:"book",name:"\u7FFB\u4E66\u9875",el:p,getEnv(){return"drafting-pad"},getHint(d){return d?"\u6309\u4F4F\u4E66\u9875\u5DE6\u53F3\u5FEB\u901F\u6413\u7FFB \xB7 \u542C\u6CBB\u6108\u300C\u6C99\u6C99\u6C99\u5237\u2014\u2014\u300D\u7EB8\u9875\u58F0":"\u5DE6\u53F3\u62D6\u62FD\u6413\u7FFB\u3001\u6EDA\u8F6E\u6216\u6309\u7A7A\u683C\u952E\u5FEB\u901F\u7FFB\u9875"},onKeyDown(d){return d.code==="Space"||d.code==="ArrowDown"?(d.preventDefault(),o(1,1),!0):!1},tick(){}}}var le=[["#e0f2fe","#38bdf8","#0369a1"],["#dcfce7","#34d399","#047857"],["#fef3c7","#fbbf24","#b45309"],["#fce7f3","#f472b6","#be185d"],["#ede9fe","#a78bfa","#5b21b6"],["#f1f5f9","#94a3b8","#334155"]];function ra({audio:r,onInteract:a}){let i=le.map((g,y)=>{let c=y/le.length*Math.PI*2;return{x:135+Math.cos(c)*44,y:135+Math.sin(c)*44,vx:0,vy:0}}),l=-1,p=null,h={x:0,y:0},f=document.createElement("div");f.className="toy-panel toy-marbles",f.innerHTML=`
    <div class="mrb-stage">
      <svg class="mrb-svg" id="mrbSvg" viewBox="0 0 270 270" role="application" aria-label="\u73BB\u7483\u5F39\u73E0\u6728\u76D8">
        <defs>
          <radialGradient id="woodBowl" cx="45%" cy="38%" r="65%">
            <stop offset="0%" stop-color="#4e3222" />
            <stop offset="72%" stop-color="#2e1b11" />
            <stop offset="100%" stop-color="#190e08" />
          </radialGradient>
          ${le.map((g,y)=>`
            <radialGradient id="mrbGrad${y}" cx="34%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#ffffff" />
              <stop offset="20%" stop-color="${g[0]}" />
              <stop offset="62%" stop-color="${g[1]}" />
              <stop offset="100%" stop-color="${g[2]}" />
            </radialGradient>`).join("")}
        </defs>

        <!-- Carved walnut shallow tray -->
        <circle cx="135" cy="135" r="126" fill="#23140c" stroke="rgba(255,220,185,0.16)" stroke-width="2" />
        <circle cx="135" cy="135" r="129" fill="url(#woodBowl)" />
        <g id="mrbGroup"></g>
      </svg>
    </div>
  `;let u=f.querySelector("#mrbSvg"),o=f.querySelector("#mrbGroup"),s="http://www.w3.org/2000/svg",d=i.map((g,y)=>{let c=document.createElementNS(s,"g");c.setAttribute("class","mrb-ball");let k=document.createElementNS(s,"circle");k.setAttribute("r",String(17)),k.setAttribute("fill",`url(#mrbGrad${y})`),k.setAttribute("stroke","rgba(255,255,255,0.35)"),k.setAttribute("stroke-width","0.8");let q=document.createElementNS(s,"ellipse");return q.setAttribute("cx","-5.5"),q.setAttribute("cy","-6"),q.setAttribute("rx","4.2"),q.setAttribute("ry","2.4"),q.setAttribute("transform","rotate(-28 -5.5 -6)"),q.setAttribute("fill","rgba(255,255,255,0.85)"),c.appendChild(k),c.appendChild(q),o.appendChild(c),c});function m(g,y){let c=u.getBoundingClientRect();return{x:(g-c.left)/c.width*270,y:(y-c.top)/c.height*270}}function b(){i.forEach(g=>{let y=Math.random()*Math.PI*2;g.vx+=Math.cos(y)*260,g.vy+=Math.sin(y)*260}),a()}u.addEventListener("pointerdown",g=>{if(g.button!==0&&g.pointerType==="mouse")return;g.preventDefault();let y=m(g.clientX,g.clientY);h=y;let c=-1,k=30;i.forEach((q,S)=>{let T=Math.hypot(y.x-q.x,y.y-q.y);T<k&&(k=T,c=S)}),c!==-1?(l=c,p=g.pointerId,u.setPointerCapture(g.pointerId),i[c].vx=0,i[c].vy=0,a()):b()}),u.addEventListener("pointermove",g=>{if(l===-1||g.pointerId!==p)return;let y=m(g.clientX,g.clientY),c=i[l];c.vx=(y.x-h.x)*32,c.vy=(y.y-h.y)*32,c.x=y.x,c.y=y.y,h=y});let x=g=>{g.pointerId===p&&(l=-1,p=null)};u.addEventListener("pointerup",x),u.addEventListener("pointercancel",x);function v(){i.forEach((g,y)=>{d[y].setAttribute("transform",`translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)})`)})}return v(),{id:"marbles",name:"\u73BB\u7483\u5F39\u73E0",el:f,getEnv(){return"walnut-desk"},getHint(g){return g?"\u62E8\u52A8\u4EFB\u610F\u73BB\u7483\u5F39\u73E0\u4E92\u649E \xB7 \u70B9\u76D8\u9762\u6447\u6643\u5168\u90E8\u5F39\u73E0":"\u62D6\u62FD\u7529\u52A8\u73BB\u7483\u73E0\u4E92\u649E \xB7 \u6216\u6309\u7A7A\u683C\u952E\u6643\u52A8\u6728\u76D8"},onKeyDown(g){return g.code==="Space"?(g.preventDefault(),b(),!0):!1},tick(g){let y=Math.min(g,.028);for(let c=0;c<i.length;c++){if(c===l)continue;let k=i[c];k.vx+=(135-k.x)*1.4*y,k.vy+=(135-k.y)*1.4*y,k.vx*=Math.exp(-y*1.35),k.vy*=Math.exp(-y*1.35),k.x+=k.vx*y,k.y+=k.vy*y;let q=k.x-135,S=k.y-135,T=Math.hypot(q,S);if(T>112){let _=q/T,E=S/T;k.x=135+_*112,k.y=135+E*112;let M=k.vx*_+k.vy*E;M>0&&(k.vx-=1.72*M*_,k.vy-=1.72*M*E,M>45&&r.playMarbleClink(Math.min(1,M/280)))}}for(let c=0;c<i.length;c++)for(let k=c+1;k<i.length;k++){let q=i[c],S=i[k],T=S.x-q.x,_=S.y-q.y,E=Math.hypot(T,_),M=34;if(E>.01&&E<M){let w=T/E,L=_/E,A=(M-E)*.5;c!==l&&(q.x-=w*A,q.y-=L*A),k!==l&&(S.x+=w*A,S.y+=L*A);let H=S.vx-q.vx,z=S.vy-q.vy,$=H*w+z*L;if($<0){let B=-.94*$;if(c!==l&&(q.vx-=B*w,q.vy-=B*L),k!==l&&(S.vx+=B*w,S.vy+=B*L),-$>28){let R=Math.min(1.15,-$/240);r.playMarbleClink(R),R>.45&&C("tick")}}}}v()}}}function sa({audio:r,onInteract:a}){let i=0,l=0,p=!1,h=null,f=0,u=document.createElement("div");u.className="toy-panel toy-safe";let o=Array.from({length:60},(g,y)=>{let c=y*6,k=y%5===0;return`<line class="${k?"sf-maj":"sf-min"}" x1="120" y1="8" x2="120" y2="${k?22:16}" transform="rotate(${c} 120 120)" />`}).join("");u.innerHTML=`
    <div class="sf-stage">
      <div class="sf-readout">
        <span class="sf-val" id="sfVal">00</span>
        <span class="sf-target" id="sfTarget">\u76EE\u6807\u523B\u5EA6 24</span>
      </div>

      <div class="sf-vault-ring">
        <div class="sf-pointer-tri" aria-hidden="true"></div>
        <div class="sf-dial" id="sfDial" role="slider" aria-label="\u7CBE\u94A2\u91D1\u5E93\u5BC6\u7801\u8F6C\u76D8" aria-valuemin="0" aria-valuemax="59" aria-valuenow="0" tabindex="0">
          <svg class="sf-ticks-svg" viewBox="0 0 240 240" aria-hidden="true">
            ${o}
          </svg>
          <div class="sf-hub">
            <span>VAULT \xB7 60</span>
          </div>
        </div>
      </div>
    </div>
  `;let s=u.querySelector("#sfDial"),d=u.querySelector("#sfVal"),m=u.querySelector("#sfTarget");function b(g,y){let c=s.getBoundingClientRect();return Math.atan2(y-(c.top+c.height/2),g-(c.left+c.width/2))*180/Math.PI}function x(){let g=Math.round(i/6);if(g!==l){l=g;let y=(-g%60+60)%60,c=y===24;d.textContent=String(y).padStart(2,"0"),s.setAttribute("aria-valuenow",String(y)),m.classList.toggle("is-hit",c),m.textContent=c?"\u5DF2\u843D\u69FD \xB7 \u5494\u54D2!":"\u76EE\u6807\u523B\u5EA6 24",r.playSafeDialClick(c),C(c?"magnet":"tick"),a()}s.style.transform=`rotate(${i.toFixed(1)}deg)`}s.addEventListener("pointerdown",g=>{g.button!==0&&g.pointerType==="mouse"||(g.preventDefault(),p=!0,h=g.pointerId,s.setPointerCapture(g.pointerId),f=b(g.clientX,g.clientY))}),s.addEventListener("pointermove",g=>{if(!p||g.pointerId!==h)return;let y=b(g.clientX,g.clientY),c=y-f;for(;c>180;)c-=360;for(;c<-180;)c+=360;f=y,i+=c,x()});let v=g=>{g.pointerId===h&&(p=!1,h=null)};return s.addEventListener("pointerup",v),s.addEventListener("pointercancel",v),u.addEventListener("wheel",g=>{g.preventDefault(),i+=(Math.sign(g.deltaY)||1)*6,x()},{passive:!1}),{id:"safe",name:"\u91D1\u5E93\u8F6C\u76D8",el:u,getEnv(){return"gunmetal-studio"},getHint(g){return g?"\u6162\u8F6C\u7CBE\u94A2\u5BC6\u7801\u8F6C\u76D8 \xB7 \u542C\u539A\u91CD\u91D1\u5C5E\u9F7F\u8F6E\u843D\u69FD\u58F0":"\u62D6\u62FD\u65CB\u8F6C\u6216\u6EDA\u8F6E\u62E8\u52A8 \xB7 \u8F6C\u5230 24 \u611F\u53D7\u91CD\u578B\u843D\u69FD\u58F0"},onKeyDown(g){return g.code==="ArrowUp"||g.code==="Space"?(g.preventDefault(),i-=6,x(),!0):g.code==="ArrowDown"?(g.preventDefault(),i+=6,x(),!0):!1},tick(){}}}function oa({audio:r,onInteract:a}){let e=Array.from({length:5},()=>({heaven:!1,earth:0})),n=document.createElement("div");n.className="toy-panel toy-abacus";let i=e.map((o,s)=>`
      <div class="aba-col" data-col="${s}">
        <div class="aba-rod" aria-hidden="true"></div>
        <div class="aba-heaven-zone">
          <button
            type="button"
            class="aba-bead aba-heaven"
            data-col="${s}"
            data-zone="heaven"
            aria-label="\u7B2C ${s+1} \u6863\u4E0A\u73E0"
          ></button>
        </div>
        <div class="aba-earth-zone">
          ${[0,1,2,3].map(d=>`
            <button
              type="button"
              class="aba-bead aba-earth"
              data-col="${s}"
              data-zone="earth"
              data-idx="${d}"
              aria-label="\u7B2C ${s+1} \u6863\u4E0B\u73E0 ${d+1}"
            ></button>`).join("")}
        </div>
      </div>`).join("");n.innerHTML=`
    <div class="aba-stage">
      <div class="aba-topbar">
        <span class="aba-val" id="abaVal">00000</span>
        <button type="button" class="aba-reset-btn" id="abaResetBtn">\u6E05\u76D8\u5F52\u96F6</button>
      </div>

      <div class="aba-frame">
        <span class="aba-corner ac-tl" aria-hidden="true"></span>
        <span class="aba-corner ac-tr" aria-hidden="true"></span>
        <span class="aba-corner ac-bl" aria-hidden="true"></span>
        <span class="aba-corner ac-br" aria-hidden="true"></span>

        <div class="aba-beam" aria-hidden="true">
          <span class="aba-unit-dot"></span>
        </div>

        <div class="aba-cols" id="abaCols">
          ${i}
        </div>
      </div>
    </div>
  `;let l=n.querySelector("#abaCols"),p=n.querySelector("#abaVal"),h=n.querySelector("#abaResetBtn");function f(){let o=0;e.forEach((s,d)=>{let m=(s.heaven?5:0)+s.earth;o=o*10+m;let b=l.children[d];b.querySelector(".aba-heaven").classList.toggle("is-active",s.heaven),b.querySelectorAll(".aba-earth").forEach((g,y)=>{g.classList.toggle("is-active",y<s.earth)})}),p.textContent=String(o).padStart(5,"0")}function u(o){let s=Number(o.dataset.col),d=o.dataset.zone,m=e[s];if(d==="heaven")m.heaven=!m.heaven,r.playAbacusClack(1),C("tick");else{let b=Number(o.dataset.idx),v=b<m.earth?b:b+1,g=Math.max(1,Math.abs(v-m.earth));m.earth=v,r.playAbacusClack(g),C("tick")}a(),f()}return l.addEventListener("pointerdown",o=>{if(o.button!==0&&o.pointerType==="mouse")return;let s=o.target.closest(".aba-bead");s&&(o.preventDefault(),u(s))}),h.addEventListener("click",()=>{let o=!1;e.forEach(s=>{(s.heaven||s.earth>0)&&(o=!0),s.heaven=!1,s.earth=0}),r.playAbacusClack(o?4:1),C("magnet"),f()}),f(),{id:"abacus",name:"\u7EA2\u6728\u7B97\u76D8",el:n,getEnv(){return"walnut-desk"},getHint(o){return o?"\u70B9\u51FB\u4EFB\u610F\u7B97\u73E0\u4E0A\u4E0B\u62E8\u52A8 \xB7 \u542C\u6E05\u8106\u5BC6\u96C6\u7684\u300C\u567C\u91CC\u556A\u5566\u300D":"\u70B9\u51FB\u7B97\u73E0\u6216\u6309\u6570\u5B57\u952E 1\u20135 \u62E8\u73E0 \xB7 \u611F\u53D7\u7EA2\u6728\u6E05\u8106\u649E\u51FB"},onKeyDown(o){let s={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4};if(o.code in s){o.preventDefault();let d=e[s[o.code]];return d.earth<4?d.earth+=1:(d.earth=0,d.heaven=!d.heaven),r.playAbacusClack(1),C("tick"),a(),f(),!0}return!1},tick(){}}}function la({audio:r,onInteract:a}){let t="ready",e=0,n=0,i=0,l=0,p=!1,h=null,f=0,u=0,o=0,s=0,d=0,m=document.createElement("div");m.className="toy-panel toy-matchbox";let b=Array.from({length:7},()=>`
    <span class="mtc-tray-stick">
      <span class="mtc-tray-head"></span>
    </span>
  `).join("");m.innerHTML=`
    <div class="mtc-stage">
      <div class="mtc-arena-v2" id="mtcArena" data-state="ready">
        <!-- Warm ambient light glow cast across the box when flame burns -->
        <div class="mtc-ambient-light" aria-hidden="true"></div>

        <!-- 3D Kraft Matchbox with slightly pulled-out inner wooden tray -->
        <div class="mtc-box-3d" aria-hidden="true">
          <div class="mtc-drawer-peek">
            ${b}
          </div>
          <div class="mtc-sleeve">
            <div class="mtc-sleeve-face">
              <div class="mtc-border-inner">
                <span class="mtc-brand">SAFETY MATCHES</span>
                <span class="mtc-sunburst">\u2739</span>
                <span class="mtc-sub">NO. 07 \xB7 ASPEN WOOD</span>
              </div>
            </div>
            <!-- Rough speckled brown phosphorus striker strip on right side -->
            <div class="mtc-striker-v2" id="mtcStriker">
              <div class="mtc-spark-layer" id="mtcSparkLayer"></div>
            </div>
          </div>
        </div>

        <!-- Active draggable aspen wooden matchstick -->
        <div
          class="mtc-active-stick"
          id="mtcStick"
          role="button"
          aria-label="\u5728\u78F7\u7802\u7EB8\u4E0A\u5212\u71C3\u706B\u67F4"
          tabindex="0"
        >
          <div class="mtc-flame-v2" aria-hidden="true">
            <span class="mtc-flame-glow"></span>
            <span class="mtc-flame-outer"></span>
            <span class="mtc-flame-core"></span>
          </div>
          <div class="mtc-smoke-v2" id="mtcSmoke" aria-hidden="true"></div>
          <div class="mtc-head-v2"></div>
          <div class="mtc-wood-v2"></div>
        </div>
      </div>

      <div class="mtc-status" id="mtcStatus">\u6309\u4F4F\u7EA2\u5934\u706B\u67F4\u538B\u7740\u78F7\u7802\u7EB8\u5411\u4E0B\u731B\u5212\u70B9\u71C3</div>
    </div>
  `;let x=m.querySelector("#mtcArena"),v=m.querySelector("#mtcStick"),g=m.querySelector("#mtcSparkLayer"),y=m.querySelector("#mtcSmoke"),c=m.querySelector("#mtcStatus");function k(){x.dataset.state=t,t==="ready"?c.textContent=d>0?`\u5DF2\u6362\u4E0A\u7B2C ${d+1} \u6839\u706B\u67F4 \xB7 \u6CBF\u78F7\u7802\u7EB8\u5212\u71C3`:"\u6309\u4F4F\u7EA2\u5934\u706B\u67F4\u538B\u7740\u78F7\u7802\u7EB8\u5411\u4E0B\u731B\u5212\u70B9\u71C3":t==="lit"?c.textContent="\u706B\u82D7\u71C3\u70E7\u4E2D \xB7 \u8F7B\u70B9\u5439\u706D\u6362\u65B0\u706B\u67F4":c.textContent="\u547C\u2014\u2014 \u5DF2\u5439\u706D \xB7 \u62BD\u51FA\u65B0\u706B\u67F4\u4E2D\u2026"}function q(E){for(let M=0;M<4;M++){let w=document.createElement("span");w.className="mtc-spark-dot";let L=10+Math.random()*26,A=-12+Math.random()*28;w.style.top=`${Math.max(12,Math.min(184,E))}px`,w.style.setProperty("--sdx",`${L.toFixed(1)}px`),w.style.setProperty("--sdy",`${A.toFixed(1)}px`),g.appendChild(w),setTimeout(()=>w.remove(),320)}}function S(){t==="ready"&&(t="lit",d+=1,e=18,n=-8,i=0,r.playMatchFlare(),C("snapOn"),a(),k())}function T(){t==="lit"&&(t="spent",r.playMatchBlowOut(),C("light"),y.classList.remove("is-puffing"),y.offsetWidth,y.classList.add("is-puffing"),k(),setTimeout(()=>{t==="spent"&&(t="ready",e=0,n=0,k())},680))}v.addEventListener("pointerdown",E=>{if(!(E.button!==0&&E.pointerType==="mouse")){if(E.preventDefault(),t==="lit"){T();return}t==="ready"&&(p=!0,h=E.pointerId,v.setPointerCapture(E.pointerId),f=E.clientX,u=E.clientY,o=E.clientY,s=performance.now(),i=0,l=0)}}),v.addEventListener("pointermove",E=>{if(!p||E.pointerId!==h||t!=="ready")return;let M=performance.now(),w=Math.max(.006,(M-s)/1e3),L=E.clientY-o;o=E.clientY,s=M;let A=E.clientY-u,H=E.clientX-f;n=Math.max(-18,Math.min(115,A)),e=Math.max(-14,Math.min(12,H*.35-6));let z=Math.abs(L),$=z/w;if(i+=z,i-l>=16){l=i;let B=Math.min(1.25,.7+$/700);r.playMatchScrapeGrain(B),C("tick"),q(48+n)}i>=58&&(p=!1,h=null,q(48+n),S())});let _=E=>{if(!p||E.pointerId!==h)return;let M=i;p=!1,h=null,M<8&&t==="ready"?(r.playMatchScrapeGrain(1.1),q(74),setTimeout(()=>S(),95)):t==="ready"&&(e=0,n=0)};return v.addEventListener("pointerup",_),v.addEventListener("pointercancel",_),k(),{id:"matchbox",name:"\u5212\u706B\u67F4",el:m,getEnv(){return"walnut-desk"},getHint(E){return E?"\u538B\u7740\u4FA7\u9762\u78F7\u7802\u7EB8\u5212\u51FA\u706B\u82B1\u70B9\u71C3 \xB7 \u70B9\u706B\u82D7\u5439\u706D\u6362\u65B0":"\u62D6\u52A8\u706B\u67F4\u6CBF\u78F7\u7802\u7EB8\u5212\u51FA\u706B\u82B1\u70B9\u71C3 \xB7 \u7A7A\u683C\u952E\u5212\u71C3/\u5439\u706D"},onKeyDown(E){return E.code==="Space"||E.code==="Enter"?(E.preventDefault(),t==="ready"?(r.playMatchScrapeGrain(1.1),q(78),setTimeout(()=>S(),95)):t==="lit"&&T(),!0):!1},tick(){let E=t==="ready"?p?-26:-14:4;v.style.transform=`translate3d(${e.toFixed(1)}px, ${n.toFixed(1)}px, 0) rotate(${E}deg)`}}}function ca({audio:r,onInteract:a}){let t=0,e=!1,n=0,i=!1,l=!1,p=null,h=0,f=0,u=document.createElement("div");u.className="toy-panel toy-timer";let o=Array.from({length:60},(c,k)=>{let q=k*6,S=k%5===0,_=`<line class="${S?"kt-maj":"kt-min"}" x1="125" y1="6" x2="125" y2="${S?20:14}" transform="rotate(${q} 125 125)" />`;if(k%10===0){let E=(q-90)*Math.PI/180,M=125+Math.cos(E)*90,w=125+Math.sin(E)*90+4;_+=`<text x="${M.toFixed(1)}" y="${w.toFixed(1)}" text-anchor="middle">${k}</text>`}return _}).join("");u.innerHTML=`
    <div class="kt-stage">
      <div class="kt-readout" id="ktReadout">\u62E7\u52A8\u4E0A\u53D1\u6761 \xB7 00</div>

      <div class="kt-body" id="ktBody">
        <div class="kt-marker-top" aria-hidden="true"></div>
        <svg class="kt-dial-svg" viewBox="0 0 250 250" aria-hidden="true">
          ${o}
        </svg>

        <!-- Rotatable brushed-steel center twist fin -->
        <div
          class="kt-knob"
          id="ktKnob"
          role="slider"
          aria-label="\u673A\u68B0\u53A8\u623F\u5B9A\u65F6\u5668\u65CB\u94AE"
          aria-valuemin="0"
          aria-valuemax="60"
          aria-valuenow="0"
          tabindex="0"
        >
          <div class="kt-fin">
            <span class="kt-fin-pointer"></span>
          </div>
        </div>
      </div>

      <div class="kt-quick-row">
        <button type="button" class="kt-quick-btn" data-sec="5">\u62E7 5 \u79D2</button>
        <button type="button" class="kt-quick-btn" data-sec="15">\u62E7 15 \u79D2</button>
        <button type="button" class="kt-quick-btn" data-sec="0">\u5F52\u96F6</button>
      </div>
    </div>
  `;let s=u.querySelector("#ktBody"),d=u.querySelector("#ktKnob"),m=u.querySelector("#ktReadout"),b=Array.from(u.querySelectorAll(".kt-quick-btn"));function x(){let c=t*6;d.style.transform=`rotate(${c.toFixed(1)}deg)`;let k=Math.ceil(t);d.setAttribute("aria-valuenow",String(k)),m.textContent=e?`\u5012\u8BA1\u65F6 \xB7 ${String(k).padStart(2,"0")}s`:k>0?`\u4E0A\u5F26\u4E2D \xB7 ${String(k).padStart(2,"0")}s`:"\u62E7\u52A8\u4E0A\u53D1\u6761 \xB7 00"}function v(c,k){let q=d.getBoundingClientRect();return Math.atan2(k-(q.top+q.height/2),c-(q.left+q.width/2))*180/Math.PI}function g(c){let k=Math.max(0,Math.min(60,t+c)),q=Math.round(k);q!==f&&(f=q,r.playTimerWindTick(),C("tick")),t=k,x()}d.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),l=!0,e=!1,p=c.pointerId,d.setPointerCapture(c.pointerId),h=v(c.clientX,c.clientY),f=Math.round(t),a())}),d.addEventListener("pointermove",c=>{if(!l||c.pointerId!==p)return;let k=v(c.clientX,c.clientY),q=k-h;for(;q>180;)q-=360;for(;q<-180;)q+=360;h=k,g(q/6)});let y=c=>{!l||c.pointerId!==p||(l=!1,p=null,t>.2&&(e=!0,n=0),x())};return d.addEventListener("pointerup",y),d.addEventListener("pointercancel",y),u.addEventListener("wheel",c=>{c.preventDefault(),g(c.deltaY<0?2:-2),t>.2?e=!0:e=!1,x()},{passive:!1}),b.forEach(c=>{c.addEventListener("click",()=>{let k=Number(c.dataset.sec);t=k,e=k>0,n=0,r.playTimerWindTick(),C("light"),a(),x()})}),x(),{id:"timer",name:"\u5B9A\u65F6\u5668",el:u,getEnv(){return"desk-alu"},getHint(c){return c?"\u987A\u65F6\u9488\u62E7\u52A8\u53D1\u6761 \xB7 \u542C\u300C\u6EF4\u7B54\u300D\u5012\u8BA1\u65F6\u4E0E\u5F52\u96F6\u300C\u53EE\u94C3\u94C3\uFF01\u300D\u54CD\u94C3":"\u62D6\u62FD\u62E7\u52A8\u6216\u70B9\u4E0B\u65B9\u5FEB\u6377\u79D2\u6570 \xB7 \u5F52\u96F6\u54CD\u8D77\u6E05\u8106\u673A\u68B0\u95F9\u94C3"},onDeactivate(){e=!1,x()},onKeyDown(c){return c.code==="Space"?(c.preventDefault(),t=5,e=!0,n=0,r.playTimerWindTick(),a(),x(),!0):!1},tick(c){if(!e||l)return;let k=Math.min(c,.032);t=Math.max(0,t-k),n+=k,n>=.25&&(n-=.25,i=!i,r.playTimerEscapementTick(i)),t<=0&&(e=!1,r.playTimerRing(),C("magnet"),s.classList.remove("is-ringing"),s.offsetWidth,s.classList.add("is-ringing")),x()}}}var Tn=[{val:0,label:"0",sub:"OFF"},{val:1,label:"1",sub:"\u67D4\u98CE"},{val:2,label:"2",sub:"\u6E05\u98CE"},{val:3,label:"3",sub:"\u52B2\u98CE"}];function da({audio:r,onInteract:a}){let t=0,e=0,n=0,i=document.createElement("div");i.className="toy-panel toy-fan",i.innerHTML=`
    <div class="fan-stage">
      <!-- Retro caged fan head indicator -->
      <div class="fan-cage" aria-hidden="true">
        <div class="fan-blades" id="fanBlades">
          <span class="fan-blade fb-1"></span>
          <span class="fan-blade fb-2"></span>
          <span class="fan-blade fb-3"></span>
          <span class="fan-hub"></span>
        </div>
        <div class="fan-grille"></div>
      </div>

      <!-- Sculpted retro mint-cream pedestal with 0-1-2-3 interlocking piano keys -->
      <div class="fan-pedestal">
        <div class="fan-badge" aria-hidden="true">ZEPHYR \xB7 1974</div>
        <div class="fan-keys" role="radiogroup" aria-label="\u8001\u5F0F\u7535\u98CE\u6247\u98CE\u901F\u6863\u4F4D">
          ${Tn.map(f=>`
            <button
              type="button"
              class="fan-key fan-key-${f.val} ${f.val===0?"is-off":""}"
              data-speed="${f.val}"
              role="radio"
              aria-checked="${f.val===0}"
              aria-label="\u7535\u98CE\u6247 ${f.sub}"
            >
              <span class="fan-key-num">${f.label}</span>
              <span class="fan-key-sub">${f.sub}</span>
            </button>`).join("")}
        </div>
      </div>
    </div>
  `;let l=i.querySelector("#fanBlades"),p=Array.from(i.querySelectorAll(".fan-key"));function h(f){if(f===t){r.playSwitchDeadStop();return}t=f,p.forEach(u=>{let o=Number(u.dataset.speed),s=o===t&&t>0;u.classList.toggle("is-latched",s),u.setAttribute("aria-checked",String(o===t))}),r.playFanButton(t===0),r.setFanBreeze(t),C(t===0?"snapOff":"snapOn"),a()}return p.forEach(f=>{f.addEventListener("pointerdown",u=>{u.button!==0&&u.pointerType==="mouse"||(u.preventDefault(),h(Number(f.dataset.speed)))})}),{id:"fan",name:"\u7535\u98CE\u6247\u952E",el:i,getEnv(){return"acrylic-light"},getHint(f){return f?"\u6309\u4E0B 1-2-3 \u673A\u68B0\u4E92\u9501\u542C\u67D4\u548C\u98CE\u58F0 \xB7 \u6309 0 \u952E\u300C\u556A\u300D\u5F39\u56DE\u9759\u97F3":"\u70B9\u51FB\u6216\u6309\u6570\u5B57\u952E 0 / 1 / 2 / 3 \u5207\u6362\u673A\u68B0\u4E92\u9501\u98CE\u901F\u6863\u4F4D"},onDeactivate(){t!==0&&(t=0,r.setFanBreeze(0),p.forEach(f=>{let u=Number(f.dataset.speed);f.classList.remove("is-latched"),f.setAttribute("aria-checked",String(u===0))}))},onKeyDown(f){let u={Digit0:0,Digit1:1,Digit2:2,Digit3:3};return f.code in u?(f.preventDefault(),h(u[f.code]),!0):f.code==="Space"?(f.preventDefault(),h((t+1)%4),!0):!1},tick(f){let u=Math.min(f,.032),o=[0,340,680,1140][t];n+=(o-n)*Math.min(1,u*(t>0?3.5:1.6)),n>.5&&(e=(e+n*u)%360,l.style.transform=`rotate(${e.toFixed(1)}deg)`)}}}function pa({audio:r,onInteract:a}){let t=!1,e=0,n=0,i=0,l=.25,p=document.createElement("div");p.className="toy-panel toy-vinyl",p.innerHTML=`
    <div class="vnl-stage">
      <div class="vnl-plinth" id="vnlPlinth">
        <!-- Spinning 12-inch grooved LP record -->
        <div class="vnl-platter" id="vnlPlatter">
          <div class="vnl-grooves" aria-hidden="true"></div>
          <div class="vnl-sheen" aria-hidden="true"></div>
          <div class="vnl-label">
            <span>SIDE A</span>
            <small>33\u2153 RPM</small>
            <span class="vnl-spindle"></span>
          </div>
        </div>

        <!-- Sculpted chrome S-curve tonearm -->
        <button
          type="button"
          class="vnl-arm-pivot"
          id="vnlArmBtn"
          aria-pressed="false"
          aria-label="\u62E8\u52A8\u9ED1\u80F6\u5531\u81C2\u843D\u9488"
        >
          <span class="vnl-counterweight" aria-hidden="true"></span>
          <span class="vnl-arm-tube" aria-hidden="true">
            <span class="vnl-headshell"></span>
          </span>
        </button>

        <div class="vnl-power-led" id="vnlLed" aria-hidden="true"></div>
      </div>

      <div class="vnl-status" id="vnlStatus">\u8F7B\u70B9\u5531\u81C2\u843D\u9488 \xB7 \u542C\u6E29\u6696\u9ED1\u80F6\u5E95\u566A\u4E0E\u567C\u556A</div>
    </div>
  `;let h=p.querySelector("#vnlPlinth"),f=p.querySelector("#vnlPlatter"),u=p.querySelector("#vnlArmBtn"),o=p.querySelector("#vnlStatus");function s(d){d!==t&&(t=d,h.classList.toggle("is-playing",t),u.setAttribute("aria-pressed",String(t)),o.textContent=t?"\u6B63\u5728\u64AD\u653E\u9ED1\u80F6\u6C1B\u56F4 \xB7 \u518D\u70B9\u62AC\u8D77\u5531\u81C2":"\u8F7B\u70B9\u5531\u81C2\u843D\u9488 \xB7 \u542C\u6E29\u6696\u9ED1\u80F6\u5E95\u566A\u4E0E\u567C\u556A",r.playNeedleDrop(t),r.setVinylFloor(t),C(t?"snapOn":"light"),a())}return u.addEventListener("pointerdown",d=>{d.button!==0&&d.pointerType==="mouse"||(d.preventDefault(),s(!t))}),f.addEventListener("pointerdown",d=>{d.button!==0&&d.pointerType==="mouse"||(d.preventDefault(),s(!t))}),{id:"vinyl",name:"\u9ED1\u80F6\u5531\u673A",el:p,getEnv(){return"walnut-desk"},getHint(d){return d?"\u70B9\u51FB\u5531\u81C2\u6216\u5531\u7247\u843D\u9488 \xB7 \u542C\u9ED1\u80F6\u6C99\u6C99\u58F0\u4E0E\u67D4\u548C\u567C\u556A":"\u70B9\u51FB\u5531\u81C2\u6216\u6309\u7A7A\u683C\u952E\u843D\u9488 / \u62AC\u81C2"},onDeactivate(){t&&(t=!1,h.classList.remove("is-playing"),u.setAttribute("aria-pressed","false"),o.textContent="\u8F7B\u70B9\u5531\u81C2\u843D\u9488 \xB7 \u542C\u6E29\u6696\u9ED1\u80F6\u5E95\u566A\u4E0E\u567C\u556A",r.setVinylFloor(!1))},onKeyDown(d){return d.code==="Space"||d.code==="Enter"?(d.preventDefault(),s(!t),!0):!1},tick(d){let m=Math.min(d,.032);n+=((t?120:0)-n)*Math.min(1,m*(t?3.2:1.8)),n>.2&&(e=(e+n*m)%360,f.style.transform=`rotate(${e.toFixed(1)}deg)`),i+=((t?26:0)-i)*Math.min(1,m*12),u.style.transform=`rotate(${i.toFixed(2)}deg)`,t&&(l-=m,l<=0&&(l=.09+Math.random()*.42,r.playVinylPop(.35+Math.random()*.65)))}}}var ua=[{metal:"brass",rest:-18,len:118,teeth:"M -8 42 L -8 108 L 4 108 L 4 98 L 10 92 L 4 86 L 11 78 L 4 70 L 9 62 L 4 54 L 4 42 Z"},{metal:"silver",rest:-6,len:128,teeth:"M -7 42 L -7 118 L 5 118 L 5 106 L 12 100 L 5 92 L 10 84 L 5 76 L 12 66 L 5 56 L 5 42 Z"},{metal:"brass",rest:7,len:122,teeth:"M -8 42 L -8 112 L 4 112 L 4 100 L 11 94 L 4 84 L 11 74 L 4 64 L 9 56 L 4 42 Z"},{metal:"dark",rest:19,len:114,teeth:"M -7 42 L -7 104 L 5 104 L 5 92 L 10 86 L 5 78 L 11 70 L 5 60 L 5 42 Z"}];function ha({audio:r,onInteract:a}){let t=ua.map(o=>({angle:o.rest,rest:o.rest,vel:0,lastClink:0})),e=document.createElement("div");e.className="toy-panel toy-keyring",e.innerHTML=`
    <div class="kr-stage">
      <svg class="kr-svg" id="krSvg" viewBox="0 0 280 280" role="application" aria-label="\u9EC4\u94DC\u94A5\u5319\u4E32">
        <defs>
          <linearGradient id="krBrass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f6e3aa" />
            <stop offset="48%" stop-color="#c6a04e" />
            <stop offset="100%" stop-color="#7c5f22" />
          </linearGradient>
          <linearGradient id="krSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="50%" stop-color="#adb5c2" />
            <stop offset="100%" stop-color="#5d6470" />
          </linearGradient>
          <linearGradient id="krDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#9ca3af" />
            <stop offset="50%" stop-color="#525866" />
            <stop offset="100%" stop-color="#272b33" />
          </linearGradient>
        </defs>

        <!-- Polished split steel keyring at top -->
        <circle cx="140" cy="56" r="24" fill="none" stroke="url(#krSilver)" stroke-width="6.5" />
        <circle cx="140" cy="56" r="21" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1" />

        <!-- 4 hanging machined keys pivoting from bottom of steel ring (140, 80) -->
        <g id="krKeys">
          ${ua.map((o,s)=>`
            <g class="kr-key" data-idx="${s}" transform="translate(140, 80) rotate(${o.rest})">
              <rect x="-16" y="4" width="32" height="38" rx="14" fill="url(#kr${o.metal==="brass"?"Brass":o.metal==="silver"?"Silver":"Dark"})" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
              <circle cx="0" cy="16" r="5.5" fill="#181b21" />
              <path d="${o.teeth}" fill="url(#kr${o.metal==="brass"?"Brass":o.metal==="silver"?"Silver":"Dark"})" stroke="rgba(0,0,0,0.22)" stroke-width="0.8" />
              <line x1="-2" y1="48" x2="-2" y2="${o.len-16}" stroke="rgba(0,0,0,0.25)" stroke-width="2" stroke-linecap="round" />
            </g>`).join("")}
        </g>
      </svg>

      <button type="button" class="kr-shake-btn" id="krShakeBtn">\u6643\u4E00\u6643\u94A5\u5319\u4E32</button>
    </div>
  `;let n=e.querySelector("#krSvg"),i=e.querySelector("#krShakeBtn"),l=Array.from(e.querySelectorAll(".kr-key"));function p(o=1){t.forEach((s,d)=>{let m=d%2===0?1:-1;s.vel+=m*(170+Math.random()*140)*o}),r.playKeyJingle(o),setTimeout(()=>r.playKeyJingle(o*.8),65),setTimeout(()=>r.playKeyJingle(o*.65),145),C("tick"),a()}let h=!1,f=0;n.addEventListener("pointerdown",o=>{o.button!==0&&o.pointerType==="mouse"||(o.preventDefault(),h=!0,f=o.clientX,n.setPointerCapture(o.pointerId),p(.9))}),n.addEventListener("pointermove",o=>{if(!h)return;let s=o.clientX-f;f=o.clientX,Math.abs(s)>4&&t.forEach((d,m)=>{d.vel-=s*(4.2+m*.7)})});let u=()=>{h=!1};return n.addEventListener("pointerup",u),n.addEventListener("pointercancel",u),i.addEventListener("click",()=>p(1.15)),{id:"keyring",name:"\u94A5\u5319\u4E32",el:e,getEnv(){return"gunmetal-studio"},getHint(o){return o?"\u5DE6\u53F3\u62E8\u52A8\u6216\u70B9\u6309\u94AE\u6643\u52A8\u94A5\u5319\u4E32 \xB7 \u542C\u6E05\u8106\u91D1\u5C5E\u300C\u54D7\u5566\u53EE\u5F53\u300D":"\u5DE6\u53F3\u5212\u8FC7\u94A5\u5319\u4E32\u6216\u6309\u7A7A\u683C\u952E\u6643\u52A8 \xB7 \u611F\u53D7\u5C42\u53E0\u6E05\u8106\u91D1\u5C5E\u78B0\u649E"},onKeyDown(o){return o.code==="Space"||o.code==="Enter"?(o.preventDefault(),p(1.1),!0):!1},tick(o){let s=Math.min(o,.032),d=performance.now();for(let m=0;m<t.length;m++){let b=t[m],x=-(b.angle-b.rest)*76-b.vel*1.45;b.vel+=x*s,b.angle+=b.vel*s,b.angle=Math.max(-52,Math.min(52,b.angle))}for(let m=0;m<t.length-1;m++){let b=t[m],x=t[m+1];if(b.angle>x.angle-5){let v=Math.abs(b.vel-x.vel),g=(b.vel+x.vel)*.5;b.vel=g-v*.35,x.vel=g+v*.35,b.angle=x.angle-5,v>42&&d-b.lastClink>70&&(b.lastClink=d,r.playKeyJingle(Math.min(1.1,v/220)))}}for(let m=0;m<t.length;m++)l[m].setAttribute("transform",`translate(140, 80) rotate(${t[m].angle.toFixed(1)})`)}}}function fa({audio:r,onInteract:a}){let t=0,e=!1,n=1,i=0,l=!1,p=null,h=0,f=0,u=document.createElement("div");u.className="toy-panel toy-parcel",u.innerHTML=`
    <div class="prc-stage">
      <div class="prc-topbar">
        <span class="prc-counter" id="prcCounter">\u5FEB\u9012\u7BB1 #01</span>
        <button type="button" class="prc-new-btn" id="prcNewBtn">\u6362\u4E00\u4E2A\u65B0\u7BB1</button>
      </div>

      <div class="prc-box" id="prcBox">
        <!-- Shipping waybill sticker -->
        <div class="prc-label" aria-hidden="true">
          <span class="prc-waybill-top">EXPRESS \xB7 \u6781\u901F\u8FBE</span>
          <div class="prc-barcode"></div>
          <span class="prc-code">SF-2026-8841</span>
        </div>

        <!-- Corrugated tear channel -->
        <div class="prc-strip-track" id="prcTrack">
          <!-- Exposed raw corrugated flutes revealed as strip rips right -->
          <div class="prc-flutes" id="prcFlutes" aria-hidden="true"></div>

          <!-- Intact kraft tear strip shrinking from left -->
          <div class="prc-strip-intact" id="prcIntact" aria-hidden="true">
            <span class="prc-perf-line"></span>
            <span class="prc-strip-text">TEAR HERE \u2192\u2192\u2192</span>
          </div>

          <!-- Draggable red pull-tab handle -->
          <div
            class="prc-tab"
            id="prcTab"
            role="slider"
            aria-label="\u6495\u5F00\u5FEB\u9012\u7EB8\u7BB1\u6613\u6495\u6761"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="0"
            tabindex="0"
          >
            <span>\u62C9 \u25B8</span>
          </div>
        </div>
      </div>
    </div>
  `;let o=u.querySelector("#prcTrack"),s=u.querySelector("#prcFlutes"),d=u.querySelector("#prcIntact"),m=u.querySelector("#prcTab"),b=u.querySelector("#prcCounter"),x=u.querySelector("#prcNewBtn"),v=u.querySelector("#prcBox");function g(){let S=(t*100).toFixed(1);s.style.width=`${S}%`,d.style.left=`${S}%`,m.style.left=`${S}%`,m.setAttribute("aria-valuenow",String(Math.round(t*100))),v.classList.toggle("is-torn",e),x.classList.toggle("is-ready",e)}function y(S){if(e)return;let T=Math.max(t,Math.min(1,S));if(T<=t)return;t=T;let _=Math.floor(t*16);_>i&&(i=_,r.playCardboardRip(1),C("tick"),a()),t>=.98&&(t=1,e=!0,r.playCardboardTearEnd(),C("magnet")),g()}function c(){n+=1,t=0,e=!1,i=0,b.textContent=`\u5FEB\u9012\u7BB1 #${String(n).padStart(2,"0")}`,r.playSwitchTouch(.8),C("light"),g()}let k=S=>{S.button!==0&&S.pointerType==="mouse"||e||(S.preventDefault(),l=!0,p=S.pointerId,o.setPointerCapture(S.pointerId),h=S.clientX,f=t)};o.addEventListener("pointerdown",k),o.addEventListener("pointermove",S=>{if(!l||S.pointerId!==p)return;let T=o.getBoundingClientRect(),_=S.clientX-h;y(f+_/Math.max(120,T.width-40))});let q=S=>{S.pointerId===p&&(l=!1,p=null)};return o.addEventListener("pointerup",q),o.addEventListener("pointercancel",q),x.addEventListener("click",c),g(),{id:"parcel",name:"\u6495\u5FEB\u9012\u7BB1",el:u,getEnv(){return"drafting-pad"},getHint(S){return S?"\u634F\u4F4F\u5DE6\u4FA7\u62C9\u5934\u4E00\u8DEF\u5411\u53F3\u731B\u6495\u5230\u5E95 \xB7 \u542C\u7545\u5FEB\u300C\u6ECB\u5566\u5566\u2014\u556A\u300D":"\u5411\u53F3\u62D6\u62FD\u6495\u5F00\u62C9\u6761\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u7545\u5FEB\u4E00\u952E\u6495\u5F00"},onKeyDown(S){if(S.code==="Space"||S.code==="Enter"){if(S.preventDefault(),e)c();else{let T=0,_=setInterval(()=>{T+=1,y(t+.14),(e||T>10)&&clearInterval(_)},34)}return!0}return!1},tick(){}}}function ga({audio:r,onInteract:a}){let e=0,n=0,i=!1,l=1,p=!1,h=null,f=0,u=document.createElement("div");u.className="toy-panel toy-cap";let o=Array.from({length:36},(T,_)=>`<line x1="100" y1="6" x2="100" y2="17" transform="rotate(${_*10} 100 100)" />`).join(""),s=Array.from({length:6},(T,_)=>{let E=_*60;return`<span class="cap-bridge" data-b="${_}" style="transform:rotate(${E}deg)"></span>`}).join("");u.innerHTML=`
    <div class="cap-stage">
      <div class="cap-topbar">
        <span class="cap-count" id="capCount">\u51B0\u9547\u6C7D\u6C34 #1 \xB7 \u9632\u76D7\u73AF 6/6</span>
        <button type="button" class="cap-new-btn" id="capNewBtn">\u6362\u4E00\u74F6\u65B0\u6C7D\u6C34</button>
      </div>

      <div class="cap-bottle-neck" id="capBottle">
        <!-- Tamper-evident plastic lock ring around neck -->
        <div class="cap-tamper-ring" aria-hidden="true">
          ${s}
        </div>

        <!-- Pressurized fizzy mist ring when seal cracks -->
        <div class="cap-mist" id="capMist" aria-hidden="true"></div>

        <!-- Ribbed twistable blue bottle cap -->
        <div
          class="cap-lid"
          id="capLid"
          role="slider"
          aria-label="\u62E7\u5F00\u996E\u6599\u74F6\u9632\u76D7\u76D6"
          aria-valuemin="0"
          aria-valuemax="6"
          aria-valuenow="0"
          tabindex="0"
        >
          <svg class="cap-ribs-svg" viewBox="0 0 200 200" aria-hidden="true">
            ${o}
          </svg>
          <div class="cap-top-face">
            <span>SPARKLE</span>
            <small>\u21BA TWIST</small>
          </div>
        </div>
      </div>
    </div>
  `;let d=u.querySelector("#capBottle"),m=u.querySelector("#capLid"),b=u.querySelector("#capMist"),x=u.querySelector("#capCount"),v=u.querySelector("#capNewBtn"),g=Array.from(u.querySelectorAll(".cap-bridge"));function y(){m.style.transform=i?`rotate(${(-e).toFixed(1)}deg) scale(1.06)`:`rotate(${(-e).toFixed(1)}deg)`,d.classList.toggle("is-opened",i),v.classList.toggle("is-ready",i),m.setAttribute("aria-valuenow",String(n)),g.forEach((T,_)=>{T.classList.toggle("is-broken",_<n)}),x.textContent=i?`\u51B0\u9547\u6C7D\u6C34 #${l} \xB7 \u5DF2\u62E7\u5F00\u5636\u5636\u6CC4\u538B`:`\u51B0\u9547\u6C7D\u6C34 #${l} \xB7 \u9632\u76D7\u73AF ${6-n}/6`}function c(T){if(i||T<=0)return;e=Math.min(220,e+T);let _=Math.min(6,Math.floor(e/32));for(;n<_;)r.playCapBridgeSnap(n),C("tick"),n+=1,a();n>=6&&!i&&(i=!0,r.playCapHiss(),C("snapOn"),b.classList.remove("is-hissing"),b.offsetWidth,b.classList.add("is-hissing")),y()}function k(){l+=1,e=0,n=0,i=!1,r.playSwitchTouch(.8),C("light"),y()}function q(T,_){let E=m.getBoundingClientRect();return Math.atan2(_-(E.top+E.height/2),T-(E.left+E.width/2))*180/Math.PI}m.addEventListener("pointerdown",T=>{if(!(T.button!==0&&T.pointerType==="mouse")){if(T.preventDefault(),i){k();return}p=!0,h=T.pointerId,m.setPointerCapture(T.pointerId),f=q(T.clientX,T.clientY)}}),m.addEventListener("pointermove",T=>{if(!p||T.pointerId!==h)return;let _=q(T.clientX,T.clientY),E=_-f;for(;E>180;)E-=360;for(;E<-180;)E+=360;f=_,c(Math.abs(E))});let S=T=>{!p||T.pointerId!==h||(p=!1,h=null)};return m.addEventListener("pointerup",S),m.addEventListener("pointercancel",S),u.addEventListener("wheel",T=>{T.preventDefault(),c(34)},{passive:!1}),v.addEventListener("click",k),y(),{id:"bottlecap",name:"\u62E7\u74F6\u76D6",el:u,getEnv(){return"acrylic-light"},getHint(T){return T?"\u624B\u6307\u65CB\u8F6C\u62E7\u5F00\u74F6\u76D6 \xB7 \u611F\u53D7 6 \u683C\u9632\u76D7\u73AF\u9010\u4E00\u300C\u5494\u5494\u300D\u5D29\u65AD":"\u753B\u5708\u62D6\u62FD\u3001\u6EDA\u8F6E\u6216\u8FDE\u6309\u7A7A\u683C\u62E7\u65AD\u9632\u76D7\u73AF\u300C\u5494\u5494\u5494\u2014\u5636\uFF01\u300D"},onKeyDown(T){return T.code==="Space"||T.code==="Enter"?(T.preventDefault(),i?k():c(36),!0):!1},tick(){}}}function ma({audio:r,onInteract:a}){let t=0,e=!1,n=1,i=!1,l=null,p=0,h=0,f=0,u=document.createElement("div");u.className="toy-panel toy-cork",u.innerHTML=`
    <div class="crk-stage">
      <div class="crk-topbar">
        <span class="crk-title" id="crkTitle">\u6CE2\u5C14\u591A\u5E72\u7EA2 #1</span>
        <button type="button" class="crk-new-btn" id="crkNewBtn">\u6362\u4E00\u74F6\u65B0\u9152</button>
      </div>

      <div class="crk-assembly" id="crkAssembly">
        <!-- Pullable natural oak wine cork -->
        <div
          class="crk-cork"
          id="crkCork"
          role="slider"
          aria-label="\u5411\u4E0A\u62D4\u51FA\u7EA2\u9152\u8F6F\u6728\u585E"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
          tabindex="0"
        >
          <span class="crk-grain" aria-hidden="true"></span>
          <span class="crk-stamp" aria-hidden="true">1996</span>
        </div>

        <!-- Deep emerald-green glass bottle neck & shoulder -->
        <div class="crk-neck" aria-hidden="true">
          <div class="crk-lip"></div>
          <div class="crk-glass-sheen"></div>
          <div class="crk-foil-collar"></div>
        </div>
        <div class="crk-shoulder" aria-hidden="true">
          <div class="crk-bottle-label">
            <span>CH\xC2TEAU TACTILE</span>
            <small>GRAND CRU</small>
          </div>
        </div>
      </div>
    </div>
  `;let o=u.querySelector("#crkAssembly"),s=u.querySelector("#crkCork"),d=u.querySelector("#crkTitle"),m=u.querySelector("#crkNewBtn");function b(){let y=e?106:t*62,c=e?-10:0;s.style.transform=`translate3d(0, ${(-y).toFixed(1)}px, 0) rotate(${c}deg)`,s.setAttribute("aria-valuenow",String(Math.round(t*100))),o.classList.toggle("is-popped",e),m.classList.toggle("is-ready",e)}function x(){e||(e=!0,t=1,r.playCorkPop(),C("magnet"),a(),b())}function v(){n+=1,t=0,e=!1,f=0,d.textContent=`\u6CE2\u5C14\u591A\u5E72\u7EA2 #${n}`,r.playSwitchTouch(.8),C("light"),b()}s.addEventListener("pointerdown",y=>{if(!(y.button!==0&&y.pointerType==="mouse")){if(y.preventDefault(),e){v();return}i=!0,l=y.pointerId,s.setPointerCapture(y.pointerId),p=y.clientY,h=t}}),s.addEventListener("pointermove",y=>{if(!i||y.pointerId!==l||e)return;let c=p-y.clientY;t=Math.max(0,Math.min(1,h+c/95)),t-f>=.22&&t<.92&&(f=t,r.playCorkSqueak(t),C("tick")),t>=.94?(i=!1,l=null,x()):b()});let g=y=>{if(!i||y.pointerId!==l)return;let c=Math.abs(p-y.clientY);i=!1,l=null,c<8&&!e&&(r.playCorkSqueak(.6),t=.55,b(),setTimeout(()=>x(),120))};return s.addEventListener("pointerup",g),s.addEventListener("pointercancel",g),m.addEventListener("click",v),b(),{id:"cork",name:"\u62D4\u7EA2\u9152\u585E",el:u,getEnv(){return"walnut-desk"},getHint(y){return y?"\u6309\u4F4F\u8F6F\u6728\u585E\u5411\u4E0A\u4F7F\u52B2\u62D4 \xB7 \u542C\u6D51\u539A\u723D\u8106\u300C\u5575\u2014\u2014!!\u300D":"\u5411\u4E0A\u62C9\u62FD\u8F6F\u6728\u585E\uFF08\u6216\u70B9\u51FB/\u7A7A\u683C\uFF09\xB7 \u611F\u53D7\u7A7A\u8154\u300C\u5575\u2014\u2014!!\u300D\u7206\u97F3"},onKeyDown(y){return y.code==="Space"||y.code==="Enter"||y.code==="ArrowUp"?(y.preventDefault(),e?v():(r.playCorkSqueak(.6),t=.55,b(),setTimeout(()=>x(),120)),!0):!1},tick(){}}}function ya({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=null,l=0,p=document.createElement("div");p.className="toy-panel toy-tissue",p.innerHTML=`
    <div class="tis-stage">
      <div class="tis-counter" id="tisCounter">\u5DF2\u62BD 0 \u5F20 \xB7 \u65E0\u9650\u7545\u62BD</div>

      <div class="tis-assembly">
        <!-- Flying pulled tissues layer -->
        <div class="tis-fly-layer" id="tisFlyLayer" aria-hidden="true"></div>

        <!-- Draggable soft cream tissue peeking out of box slot -->
        <button
          type="button"
          class="tis-sheet"
          id="tisSheet"
          aria-label="\u5411\u4E0A\u62BD\u51FA\u4E00\u5F20\u9762\u5DFE\u7EB8"
        >
          <span class="tis-fold-shadow" aria-hidden="true"></span>
        </button>

        <!-- Minimalist walnut-lid matte-ivory tissue box -->
        <div class="tis-box" aria-hidden="true">
          <div class="tis-lid">
            <div class="tis-slot"></div>
          </div>
          <div class="tis-body">
            <span class="tis-brand">SOFT PLY \xB7 3-LAYER</span>
          </div>
        </div>
      </div>
    </div>
  `;let h=p.querySelector("#tisSheet"),f=p.querySelector("#tisFlyLayer"),u=p.querySelector("#tisCounter");function o(){t+=1,u.textContent=`\u5DF2\u62BD ${t} \u5F20 \xB7 \u65E0\u9650\u7545\u62BD`,r.playTissuePull(),C("light"),a();let d=document.createElement("div");d.className="tis-ghost";let m=((Math.random()-.5)*60).toFixed(1),b=((Math.random()-.5)*24).toFixed(1);d.style.setProperty("--drift-x",`${m}px`),d.style.setProperty("--drift-rot",`${b}deg`),f.appendChild(d),setTimeout(()=>d.remove(),580),h.classList.remove("is-popping"),h.offsetWidth,h.classList.add("is-popping")}h.addEventListener("pointerdown",d=>{d.button!==0&&d.pointerType==="mouse"||(d.preventDefault(),n=!0,i=d.pointerId,h.setPointerCapture(d.pointerId),l=d.clientY,e=0)}),h.addEventListener("pointermove",d=>{!n||d.pointerId!==i||(e=Math.max(0,Math.min(72,l-d.clientY)),e>=48&&(n=!1,i=null,e=0,o()))});let s=d=>{if(!n||d.pointerId!==i)return;let m=e;n=!1,i=null,e=0,m<12&&o()};return h.addEventListener("pointerup",s),h.addEventListener("pointercancel",s),{id:"tissue",name:"\u62BD\u7EB8\u76D2",el:p,getEnv(){return"drafting-pad"},getHint(d){return d?"\u634F\u4F4F\u7EB8\u89D2\u5411\u4E0A\u4E00\u62BD\u300C\u5237\u2014\u2014\u6C99\u300D\xB7 \u4E0B\u4E00\u5F20\u7ACB\u523B\u63A2\u5934\u65E0\u9650\u62BD":"\u5411\u4E0A\u62C9\u62FD\u7EB8\u5DFE\u3001\u70B9\u51FB\u6216\u8FDE\u6309\u7A7A\u683C\u952E\u65E0\u9650\u7545\u62BD"},onKeyDown(d){return d.code==="Space"||d.code==="Enter"||d.code==="ArrowUp"?(d.preventDefault(),o(),!0):!1},tick(){n?h.style.transform=`translate3d(0, ${(-e).toFixed(1)}px, 0) scaleY(${(1+e*.004).toFixed(3)})`:h.style.transform=""}}}function va({audio:r,onInteract:a}){let t=.25,e=0,n=0,i=0,l=!1,p=null,h=0,f=0,u=document.createElement("div");u.className="toy-panel toy-watch",u.innerHTML=`
    <div class="wtc-stage">
      <div class="wtc-reserve-txt" id="wtcReserve">\u52A8\u529B\u50A8\u80FD \xB7 25%</div>

      <div class="wtc-assembly">
        <!-- Stainless-steel watch case with open-heart balance wheel -->
        <div class="wtc-case">
          <div class="wtc-bezel">
            <div class="wtc-dial">
              <span class="wtc-brand">CHRONOM\xC8TRE</span>

              <!-- Power reserve arc bar -->
              <div class="wtc-power-track" aria-hidden="true">
                <span class="wtc-power-fill" id="wtcPowerFill"></span>
              </div>

              <!-- Open-heart window revealing oscillating gold balance wheel -->
              <div class="wtc-open-heart" aria-hidden="true">
                <svg class="wtc-balance" id="wtcBalance" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="24" fill="none" stroke="#eab308" stroke-width="4" />
                  <line x1="8" y1="32" x2="56" y2="32" stroke="#eab308" stroke-width="2.5" />
                  <line x1="32" y1="8" x2="32" y2="56" stroke="#eab308" stroke-width="2.5" />
                  <circle cx="32" cy="32" r="6" fill="#dc2626" stroke="#f8fafc" stroke-width="1.5" />
                </svg>
              </div>

              <!-- Sweeping blued-steel seconds hand -->
              <div class="wtc-sec-hand" id="wtcSecHand" aria-hidden="true"></div>
              <div class="wtc-center-pin" aria-hidden="true"></div>
            </div>
          </div>
        </div>

        <!-- Tactile fluted stainless steel winding crown at 3 o'clock -->
        <div
          class="wtc-crown"
          id="wtcCrown"
          role="slider"
          aria-label="\u6413\u52A8\u673A\u68B0\u8155\u8868\u8868\u51A0\u4E0A\u94FE"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="25"
          tabindex="0"
        >
          <div class="wtc-crown-knurl" id="wtcKnurl"></div>
        </div>
      </div>
    </div>
  `;let o=u.querySelector("#wtcCrown"),s=u.querySelector("#wtcKnurl"),d=u.querySelector("#wtcBalance"),m=u.querySelector("#wtcSecHand"),b=u.querySelector("#wtcReserve"),x=u.querySelector("#wtcPowerFill");function v(){let c=Math.round(t*100);b.textContent=c>=100?"\u52A8\u529B\u5DF2\u6EE1\u94FE \xB7 100%":`\u52A8\u529B\u50A8\u80FD \xB7 ${c}%`,x.style.width=`${c}%`,o.setAttribute("aria-valuenow",String(c))}function g(c=1){e=(e+c*4)%16,s.style.backgroundPositionY=`${e}px`,t=Math.min(1,t+.032),r.playWatchWind(1),C("tick"),a(),v()}o.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),l=!0,p=c.pointerId,o.setPointerCapture(c.pointerId),h=c.clientY,f=0)}),o.addEventListener("pointermove",c=>{if(!l||c.pointerId!==p)return;let k=c.clientY-h;h=c.clientY,f+=k;let q=9;for(;Math.abs(f)>=q;){let S=Math.sign(f);f-=S*q,g(S)}});let y=c=>{c.pointerId===p&&(l=!1,p=null)};return o.addEventListener("pointerup",y),o.addEventListener("pointercancel",y),u.addEventListener("wheel",c=>{c.preventDefault(),g(Math.sign(c.deltaY)||1)},{passive:!1}),v(),{id:"watch",name:"\u673A\u68B0\u8868\u51A0",el:u,getEnv(){return"gunmetal-studio"},getHint(c){return c?"\u4E0A\u4E0B\u6413\u52A8\u53F3\u4FA7\u7CBE\u94A2\u8868\u51A0\u4E0A\u53D1\u6761 \xB7 \u542C\u7EC6\u5BC6\u300C\u6ECB\u5494-\u6ECB\u5494\u300D":"\u4E0A\u4E0B\u62D6\u62FD\u8868\u51A0\u3001\u6EDA\u8F6E\u6216\u8FDE\u6309\u7A7A\u683C\u4E0A\u94FE \xB7 \u770B\u91D1\u8272\u6446\u8F6E\u52A0\u901F\u9707\u8361"},onKeyDown(c){return c.code==="Space"||c.code==="ArrowUp"||c.code==="ArrowDown"?(c.preventDefault(),g(c.code==="ArrowDown"?1:-1),!0):!1},tick(c){let k=Math.min(c,.032);t>.08&&!l&&(t=Math.max(.08,t-k*.012));let q=22+t*10,S=18+t*42;n+=q*k;let T=Math.sin(n)*S;d.style.transform=`rotate(${T.toFixed(1)}deg)`,i=(i+(18+t*24)*k)%360,m.style.transform=`rotate(${i.toFixed(1)}deg)`}}}function ba({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=null,l=0,p=!1,h=document.createElement("div");h.className="toy-panel toy-doorhandle",h.innerHTML=`
    <div class="dh-stage">
      <div class="dh-door-edge">
        <!-- Visible bevelled brass latch bolt on right door edge -->
        <div class="dh-jamb-plate" aria-hidden="true">
          <div class="dh-latch-bolt" id="dhBolt"></div>
        </div>

        <!-- Circular escutcheon rose + satin-brass architectural lever handle -->
        <div class="dh-rosette">
          <div
            class="dh-lever"
            id="dhLever"
            role="button"
            aria-label="\u4E0B\u538B\u5BA4\u5185\u95E8\u628A\u624B"
            tabindex="0"
          >
            <div class="dh-lever-sheen" aria-hidden="true"></div>
          </div>
        </div>
      </div>

      <div class="dh-status" id="dhStatus">\u5411\u4E0B\u6309\u538B\u95E8\u628A\u624B \xB7 \u611F\u53D7\u624E\u5B9E\u626D\u7C27\u56DE\u5F39</div>
    </div>
  `;let f=h.querySelector("#dhLever"),u=h.querySelector("#dhBolt"),o=h.querySelector("#dhStatus");function s(){p||(p=!0,r.playDoorLatchRetract(),C("snapOn"),o.textContent="\u95E8\u820C\u5DF2\u7F29\u8FDB \xB7 \u677E\u624B\u56DE\u5F39",a())}function d(){p&&(r.playDoorHandleReturn(),C("snapOff")),p=!1,o.textContent="\u5411\u4E0B\u6309\u538B\u95E8\u628A\u624B \xB7 \u611F\u53D7\u624E\u5B9E\u626D\u7C27\u56DE\u5F39"}f.addEventListener("pointerdown",b=>{b.button!==0&&b.pointerType==="mouse"||(b.preventDefault(),n=!0,i=b.pointerId,f.setPointerCapture(b.pointerId),l=b.clientY,p=!1,e=0)}),f.addEventListener("pointermove",b=>{if(!n||b.pointerId!==i)return;t=Math.max(0,Math.min(84,b.clientY-l))/84,t>=.65&&s()});let m=b=>{if(!n||b.pointerId!==i)return;let x=t<.12;n=!1,i=null,x?(t=1,s(),setTimeout(()=>d(),130)):d()};return f.addEventListener("pointerup",m),f.addEventListener("pointercancel",m),{id:"doorhandle",name:"\u95E8\u628A\u624B",el:h,getEnv(){return"walnut-desk"},getHint(b){return b?"\u5411\u4E0B\u6309\u538B\u62C9\u4E1D\u95E8\u628A\u624B \xB7 \u611F\u53D7\u9501\u820C\u7F29\u8FDB\u4E0E\u626D\u7C27\u56DE\u5F39":"\u5411\u4E0B\u62D6\u62FD\u6216\u6309\u4F4F\u7A7A\u683C\u952E\u4E0B\u538B\u95E8\u628A\u624B \xB7 \u677E\u624B\u5E72\u8106\u56DE\u5F39"},onKeyDown(b){return b.code==="Space"||b.code==="ArrowDown"?(b.preventDefault(),n=!0,t=1,s(),!0):!1},onKeyUp(b){return b.code==="Space"||b.code==="ArrowDown"?(n=!1,d(),!0):!1},tick(b){let x=Math.min(b,.032);if(!n){let y=-t*440-e*26;e+=y*x,t+=e*x,t<0&&(t=0,e=0)}let v=(t*38).toFixed(2),g=(-t*24).toFixed(1);f.style.transform=`rotate(${v}deg)`,u.style.transform=`translate3d(${g}px, 0, 0)`}}}function ka({audio:r,onInteract:a}){let t=!1,e=0,n=!1,i=0,l=document.createElement("div");l.className="toy-panel toy-clipper",l.innerHTML=`
    <div class="clp-stage">
      <div class="clp-topbar">
        <span class="clp-count" id="clpCount">\u5DF2\u526A 0 \u6B21</span>
        <button type="button" class="clp-fold-btn" id="clpFoldBtn">\u6298\u53E0\u6536\u8D77</button>
      </div>

      <button type="button" class="clp-unit" id="clpUnit" aria-label="\u6309\u538B\u4E0D\u9508\u94A2\u6307\u7532\u526A">
        <svg class="clp-svg" viewBox="0 0 320 176" aria-hidden="true">
          <defs>
            <linearGradient id="clpSteel" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="42%" stop-color="#cbd5e1" />
              <stop offset="78%" stop-color="#94a3b8" />
              <stop offset="100%" stop-color="#64748b" />
            </linearGradient>
            <linearGradient id="clpDarkSteel" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#94a3b8" />
              <stop offset="100%" stop-color="#475569" />
            </linearGradient>
          </defs>

          <!-- Ground shadow -->
          <ellipse cx="164" cy="156" rx="118" ry="8" fill="rgba(0,0,0,0.28)" />

          <!-- Lower fixed steel body & bottom cutting blade on left -->
          <path d="M 46 122 L 56 134 L 258 134 Q 272 134 272 122 L 272 118 L 56 122 Z" fill="url(#clpDarkSteel)" />

          <!-- Upper flexible steel spring arm + top cutting blade (flexes down on squeeze) -->
          <g id="clpUpperJaw" transform="rotate(0 264 124)">
            <path d="M 46 106 L 56 96 L 264 114 L 264 124 L 56 108 Z" fill="url(#clpSteel)" />
            <!-- Hardened bevel cutting lip -->
            <path d="M 46 106 L 54 106 L 52 113 L 46 111 Z" fill="#f1f5f9" />
          </g>

          <!-- Vertical fulcrum post & rivet pin -->
          <rect x="74" y="84" width="10" height="50" rx="2" fill="url(#clpSteel)" stroke="#475569" stroke-width="0.8" />
          <circle cx="79" cy="88" r="5" fill="#e2e8f0" stroke="#475569" stroke-width="1" />

          <!-- Pivoting top stainless press lever (rotates around fulcrum 79,88) -->
          <g id="clpLeverGroup" transform="rotate(-18 79 88)">
            <path d="M 64 86 Q 72 78 86 80 L 266 78 Q 282 78 282 88 Q 282 96 266 96 L 84 94 Q 72 94 64 86 Z" fill="url(#clpSteel)" stroke="rgba(255,255,255,0.6)" stroke-width="0.8" />
            <!-- Textured thumb grip grooves near right end of lever -->
            <line x1="210" y1="81" x2="210" y2="93" stroke="#64748b" stroke-width="1.6" />
            <line x1="220" y1="81" x2="220" y2="93" stroke="#64748b" stroke-width="1.6" />
            <line x1="230" y1="81" x2="230" y2="93" stroke="#64748b" stroke-width="1.6" />
            <line x1="240" y1="81" x2="240" y2="93" stroke="#64748b" stroke-width="1.6" />
          </g>
        </svg>
      </button>
    </div>
  `;let p=l.querySelector("#clpUnit"),h=l.querySelector("#clpLeverGroup"),f=l.querySelector("#clpUpperJaw"),u=l.querySelector("#clpFoldBtn"),o=l.querySelector("#clpCount");function s(){t=!t,u.textContent=t?"\u7FFB\u5F00\u538B\u6746":"\u6298\u53E0\u6536\u8D77",r.playSwitchSnap(!t,.9),C("light")}function d(){if(t){s();return}n||(n=!0,i+=1,o.textContent=`\u5DF2\u526A ${i} \u6B21`,r.playNailClip(),C("key"),a())}function m(){n=!1}return p.addEventListener("pointerdown",b=>{b.button!==0&&b.pointerType==="mouse"||(b.preventDefault(),p.setPointerCapture(b.pointerId),d())}),p.addEventListener("pointerup",m),p.addEventListener("pointercancel",m),u.addEventListener("click",s),{id:"clipper",name:"\u6307\u7532\u526A",el:l,getEnv(){return"desk-alu"},getHint(b){return b?"\u6309\u538B\u7CBE\u94A2\u6760\u6746\u542C\u6E05\u8106\u300C\u5494\u5693\uFF01\u300D\xB7 \u652F\u6301\u6298\u53E0\u6536\u8D77\u538B\u6746":"\u70B9\u51FB\u6307\u7532\u526A\u6216\u6309\u7A7A\u683C\u952E\u6E05\u8106\u526A\u5207 \xB7 \u4E0A\u65B9\u53EF\u6298\u53E0\u6536\u8D77"},onKeyDown(b){return b.code==="Space"||b.code==="Enter"?(b.preventDefault(),d(),!0):!1},onKeyUp(b){return b.code==="Space"||b.code==="Enter"?(m(),!0):!1},tick(b){let x=Math.min(b,.032);e+=((n&&!t?1:0)-e)*Math.min(1,x*38);let g=t?14:-18+e*21,y=t?0:-e*3.8;h.setAttribute("transform",`rotate(${g.toFixed(2)} 79 88)`),f.setAttribute("transform",`rotate(${y.toFixed(2)} 264 124)`)}}}function xa({audio:r,onInteract:a}){let t=0,e=!1,n=!1,i=null,l=0,p=0,h=0,f=document.createElement("div");f.className="toy-panel toy-plug",f.innerHTML=`
    <div class="plg-stage">
      <div class="plg-arena" id="plgArena">
        <!-- Matte-white 86-type wall outlet (side-angle front view) -->
        <div class="plg-socket">
          <div class="plg-led" id="plgLed" aria-hidden="true"></div>
          <div class="plg-slots" aria-hidden="true">
            <span class="plg-slot"></span>
            <span class="plg-slot"></span>
          </div>
          <span class="plg-spec" aria-hidden="true">10A \xB7 250V~</span>
        </div>

        <!-- Draggable molded power plug with gleaming brass prongs -->
        <div
          class="plg-plug-wrap"
          id="plgPlug"
          role="switch"
          aria-checked="false"
          aria-label="\u63D2\u5165\u6216\u62D4\u51FA\u7535\u6E90\u63D2\u5934"
          tabindex="0"
        >
          <div class="plg-prongs" aria-hidden="true">
            <span></span>
            <span></span>
          </div>
          <div class="plg-body">
            <div class="plg-grip-lines" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
          </div>
          <div class="plg-cord" aria-hidden="true"></div>
        </div>
      </div>

      <div class="plg-status" id="plgStatus">\u5411\u5DE6\u63A8\u5165\u63D2\u5934\u901A\u7535 \xB7 \u611F\u53D7\u7D27\u5B9E\u91D1\u5C5E\u63D2\u7247\u963B\u5C3C</div>
    </div>
  `;let u=f.querySelector("#plgArena"),o=f.querySelector("#plgPlug"),s=f.querySelector("#plgStatus");function d(){let x=(-t*66).toFixed(1);o.style.transform=`translate3d(${x}px, 0, 0)`,u.classList.toggle("is-powered",e),o.setAttribute("aria-checked",String(e)),s.textContent=e?"\u5DF2\u63D2\u7D27\u901A\u7535 \xB7 \u5411\u53F3\u62D4\u51FA\u6216\u70B9\u51FB\u62D4\u63D2":"\u5411\u5DE6\u63A8\u5165\u63D2\u5934\u901A\u7535 \xB7 \u611F\u53D7\u7D27\u5B9E\u91D1\u5C5E\u63D2\u7247\u963B\u5C3C"}function m(x){x!==e&&(e=x,t=x?1:0,r.playPlugSeat(x),C(x?"magnet":"snapOff"),a(),d())}o.addEventListener("pointerdown",x=>{x.button!==0&&x.pointerType==="mouse"||(x.preventDefault(),n=!0,i=x.pointerId,o.setPointerCapture(x.pointerId),l=x.clientX,p=t,h=t)}),o.addEventListener("pointermove",x=>{if(!n||x.pointerId!==i)return;let v=l-x.clientX;t=Math.max(0,Math.min(1,p+v/68)),Math.abs(t-h)>.25&&(h=t,r.playPlugSlide(),C("tick")),t>=.94&&!e?(e=!0,r.playPlugSeat(!0),C("magnet"),a()):t<=.2&&e&&(e=!1,r.playPlugSeat(!1),C("snapOff"),a()),d()});let b=x=>{if(!n||x.pointerId!==i)return;let v=Math.abs(l-x.clientX);if(n=!1,i=null,v<8){m(!e);return}t>=.65?m(!0):m(!1)};return o.addEventListener("pointerup",b),o.addEventListener("pointercancel",b),d(),{id:"wallplug",name:"\u63D2\u5934\u63D2\u5EA7",el:f,getEnv(){return"drafting-pad"},getHint(x){return x?"\u5411\u5DE6\u63A8\u5165\u63D2\u5934\u300C\u5494\u54D2\u300D\u901A\u7535 \xB7 \u5411\u53F3\u62D4\u51FA\u53CD\u590D\u63D2\u62D4":"\u5DE6\u53F3\u62D6\u62FD\u63D2\u62D4\u63D2\u5934\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u5E72\u8106\u63D2\u62D4"},onKeyDown(x){return x.code==="Space"||x.code==="Enter"?(x.preventDefault(),m(!e),!0):!1},tick(){}}}function Sa({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=!1,l=null,p=0,h=0,f=0,u=0,o=document.createElement("div");o.className="toy-panel toy-seatbelt",o.innerHTML=`
    <div class="sb-stage">
      <div class="sb-arena" id="sbArena">
        <!-- Upper movable webbing + steel tongue assembly -->
        <div
          class="sb-tongue-wrap"
          id="sbTongue"
          role="slider"
          aria-label="\u5411\u4E0B\u63D2\u5165\u6C7D\u8F66\u5B89\u5168\u5E26\u9501\u820C"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
          tabindex="0"
        >
          <div class="sb-webbing" aria-hidden="true"></div>
          <div class="sb-collar" aria-hidden="true">
            <span class="sb-collar-grip"></span>
          </div>
          <div class="sb-steel-plate" aria-hidden="true">
            <div class="sb-steel-slot"></div>
            <div class="sb-steel-chamfer"></div>
          </div>
        </div>

        <!-- Lower fixed automotive ABS buckle receiver -->
        <div class="sb-buckle">
          <div class="sb-mouth-bezel" aria-hidden="true">
            <div class="sb-mouth-slot"></div>
          </div>

          <button
            type="button"
            class="sb-press-btn"
            id="sbPressBtn"
            aria-label="\u6309\u4E0B\u7EA2\u8272 PRESS \u952E\u5F39\u5F00\u5B89\u5168\u5E26"
          >
            <span class="sb-press-label">PRESS</span>
          </button>

          <div class="sb-housing-foot" aria-hidden="true">
            <span class="sb-rivet"></span>
          </div>
          <div class="sb-anchor-stalk" aria-hidden="true"></div>
        </div>
      </div>

      <div class="sb-status" id="sbStatus">\u5411\u4E0B\u62C9\u63D2\u91D1\u5C5E\u9501\u820C\u300C\u5494\u54D2\u300D\u9501\u7D27 \xB7 \u6309\u7EA2\u952E\u5F39\u5F00</div>
    </div>
  `;let s=o.querySelector("#sbArena"),d=o.querySelector("#sbTongue"),m=o.querySelector("#sbPressBtn"),b=o.querySelector("#sbStatus");function x(){let c=(t*78).toFixed(1);d.style.transform=`translate3d(0, ${c}px, 0)`,d.setAttribute("aria-valuenow",String(Math.round(t*100))),s.classList.toggle("is-locked",n),m.classList.toggle("is-pressed",u>.35),b.textContent=n?"\u5DF2\u7262\u7262\u9501\u7D27 \xB7 \u6309\u4E0B\u7EA2\u8272 PRESS \u952E\u300C\u556A\uFF01\u300D\u4E00\u58F0\u5F39\u5F00":"\u5411\u4E0B\u62C9\u63D2\u91D1\u5C5E\u9501\u820C\u300C\u5494\u54D2\u300D\u9501\u7D27 \xB7 \u6309\u7EA2\u952E\u5F39\u5F00"}function v(){n||(n=!0,t=1,e=0,r.playSeatbeltLock(),C("magnet"),a(),x())}function g(){if(u=1,x(),setTimeout(()=>{u=0,x()},150),!n&&t<.25){r.playSwitchSnap(!1,.72),C("light"),a();return}n=!1,e=-7.8,r.playSeatbeltEject(),C("snapOff"),a(),x()}d.addEventListener("pointerdown",c=>{if(!(c.button!==0&&c.pointerType==="mouse")){if(c.preventDefault(),n){r.playSeatbeltSlide(),C("tick");return}i=!0,l=c.pointerId,d.setPointerCapture(c.pointerId),p=c.clientY,h=t,f=t,e=0}}),d.addEventListener("pointermove",c=>{if(!i||c.pointerId!==l)return;let k=c.clientY-p;if(t=Math.max(-.08,Math.min(1,h+k/80)),t>.35&&Math.abs(t-f)>.22&&(f=t,r.playSeatbeltSlide(),C("tick")),t>=.9){i=!1,l=null,v();return}x()});let y=c=>{if(!i||c.pointerId!==l)return;let k=Math.abs(c.clientY-p);if(i=!1,l=null,k<8){e=7.4;return}t>=.72&&v()};return d.addEventListener("pointerup",y),d.addEventListener("pointercancel",y),m.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),g())}),x(),{id:"seatbelt",name:"\u5B89\u5168\u5E26\u6263",el:o,getEnv(){return"gunmetal-studio"},getHint(c){return c?"\u5411\u4E0B\u62C9\u5165\u91D1\u5C5E\u9501\u820C\u300C\u5494\u54D2\u300D\u9501\u7D27 \xB7 \u6309\u7EA2\u8272 PRESS \u5F39\u5F00":"\u5411\u4E0B\u62D6\u62FD\u6216\u70B9\u6309\u63D2\u5165\u9501\u820C\uFF0C\u6309\u7EA2\u952E\u6216\u7A7A\u683C\u952E\u5FAA\u73AF\u6263\u5408\u4E0E\u5F39\u5F00"},onKeyDown(c){return c.code==="Space"||c.code==="Enter"?(c.preventDefault(),n?g():e=8.4,!0):!1},tick(c){let k=Math.min(c,.032);if(i)return;if(n){t!==1&&(t=1,x());return}if(e>.1){if(t+=e*k,t>=.96){v();return}x();return}let q=(0-t)*145-e*14;e+=q*k,t+=e*k,t<-.18&&(t=-.18,e*=-.35),Math.abs(t)<.002&&Math.abs(e)<.01&&(t=0,e=0),x()}}}function wa({audio:r,onInteract:a}){let o=[],s=[],d=0,m=0,b=0,x=0,v=0,g=!1,y=null,c=0,k=0,q=0,S=document.createElement("div");S.className="toy-panel toy-iceglass",S.innerHTML=`
    <div class="ice-stage">
      <div class="ice-topbar">
        <span class="ice-count" id="iceCount">2 / 7 \u5757\u51B0</span>
        <button type="button" class="ice-reset-btn" id="iceResetBtn">\u5012\u7A7A\u91CD\u6765</button>
      </div>
      <div class="ice-canvas-wrap" id="iceWrap" role="button" tabindex="0" aria-label="\u70B9\u51FB\u6295\u5165\u51B0\u5757\uFF0C\u5DE6\u53F3\u8F7B\u6643\u6447\u676F">
        <canvas class="ice-canvas" id="iceCanvas" width="320" height="340"></canvas>
      </div>
    </div>
  `;let T=S.querySelector("#iceWrap"),_=S.querySelector("#iceCanvas"),E=S.querySelector("#iceCount"),M=S.querySelector("#iceResetBtn"),w=_.getContext("2d"),L=Math.min(window.devicePixelRatio||1,3);_.width=320*L,_.height=340*L,w.scale(L,L);function A(){return 184-o.length*8.5}function H(N){return 86+-16*Math.max(0,Math.min(1,(N-92)/202))-7}function z(){E.textContent=`${o.length} / 7 \u5757\u51B0`}function $(N=!1,I=38){if(o.length>=7){o.forEach(K=>{K.vx+=(Math.random()-.5)*140,K.vy-=55+Math.random()*45,K.av+=(Math.random()-.5)*5}),d=Math.min(1.5,d+.6),N||(r.playIceClink(.95),C("light"),a());return}let V=34+Math.random()*5;o.push({x:160+(Math.random()-.5)*68,y:I,vx:(Math.random()-.5)*28,vy:N?0:120,angle:Math.random()*Math.PI*2,av:(Math.random()-.5)*2.8,size:V,splashed:N,crackSeed:Math.random()*10}),z(),N||a()}function B(N,I){for(let V=0;V<8;V+=1)s.push({x:N+(Math.random()-.5)*16,y:I,vx:(Math.random()-.5)*150,vy:-130-Math.random()*130,r:2+Math.random()*2.4,life:1})}$(!0,178),$(!0,182),o[0].x=134,o[1].x=184;function R(){o=[],s=[],d=.25,z(),r.playSwitchTouch(.5),C("light")}M.addEventListener("click",N=>{N.stopPropagation(),R()}),T.addEventListener("pointerdown",N=>{N.button!==0&&N.pointerType==="mouse"||(N.preventDefault(),g=!0,y=N.pointerId,T.setPointerCapture(N.pointerId),c=N.clientX,k=N.clientX)}),T.addEventListener("pointermove",N=>{if(!g||N.pointerId!==y)return;let I=N.clientX-k;k=N.clientX,x=Math.max(-28,Math.min(28,(N.clientX-c)*.42)),Math.abs(I)>1.5&&(o.forEach(V=>{V.vx+=I*2.2,V.av+=I*.04}),d=Math.min(1.6,d+Math.abs(I)*.025))});let G=N=>{if(!g||N.pointerId!==y)return;let I=Math.abs(N.clientX-c);g=!1,y=null,x=0,I<10&&$(!1,28)};T.addEventListener("pointerup",G),T.addEventListener("pointercancel",G);function X(N){w.save(),w.translate(N.x,N.y),w.rotate(N.angle);let I=N.size,V=7;w.beginPath(),w.roundRect(-I/2,-I/2,I,I,V);let K=w.createLinearGradient(-I/2,-I/2,I/2,I/2);K.addColorStop(0,"rgba(255, 255, 255, 0.84)"),K.addColorStop(.45,"rgba(214, 238, 252, 0.52)"),K.addColorStop(1,"rgba(174, 214, 240, 0.68)"),w.fillStyle=K,w.fill(),w.lineWidth=1.2,w.strokeStyle="rgba(255, 255, 255, 0.88)",w.stroke(),w.beginPath(),w.roundRect(-I*.32,-I*.32,I*.64,I*.64,4),w.fillStyle="rgba(255, 255, 255, 0.28)",w.fill(),w.beginPath(),w.moveTo(-I*.24,-I*.1),w.lineTo(I*.04,I*.06),w.lineTo(I*.22,-I*.16),w.strokeStyle="rgba(255, 255, 255, 0.55)",w.lineWidth=1,w.stroke(),w.beginPath(),w.ellipse(-I*.24,-I*.26,4.5,2.2,-.6,0,Math.PI*2),w.fillStyle="rgba(255, 255, 255, 0.92)",w.fill(),w.restore()}function J(){w.clearRect(0,0,320,340),w.save(),w.translate(b*.85,0);let N=w.createRadialGradient(160,308,12,160,308,86);N.addColorStop(0,"rgba(42, 64, 92, 0.28)"),N.addColorStop(.65,"rgba(42, 64, 92, 0.1)"),N.addColorStop(1,"rgba(42, 64, 92, 0)"),w.fillStyle=N,w.beginPath(),w.ellipse(160,308,88,16,0,0,Math.PI*2),w.fill(),w.restore(),w.save(),w.translate(160+b,294),w.rotate(b*.0045),w.translate(-160,-294);let I=A();w.beginPath(),w.moveTo(74,92),w.lineTo(90,294),w.quadraticCurveTo(160,304,230,294),w.lineTo(246,92),w.closePath();let V=w.createLinearGradient(74,0,246,0);V.addColorStop(0,"rgba(255, 255, 255, 0.56)"),V.addColorStop(.2,"rgba(235, 246, 255, 0.24)"),V.addColorStop(.8,"rgba(220, 238, 252, 0.24)"),V.addColorStop(1,"rgba(255, 255, 255, 0.58)"),w.fillStyle=V,w.fill(),w.save(),w.beginPath(),w.moveTo(78,92),w.lineTo(95,266),w.quadraticCurveTo(160,273,225,266),w.lineTo(242,92),w.closePath(),w.clip();for(let O of o)O.y>=80&&X(O);w.beginPath();let K=H(I)+12;w.moveTo(160-K,278),w.lineTo(160-K,I);let F=18;for(let O=0;O<=F;O+=1){let Q=O/F,at=160-K+Q*(K*2),tt=(Q-.5)*v*.25,j=Math.sin(m+Q*Math.PI*2.2)*d*5.2+tt;w.lineTo(at,I+j)}w.lineTo(160+K,278),w.closePath();let U=w.createLinearGradient(0,I,0,266);U.addColorStop(0,"rgba(165, 218, 248, 0.42)"),U.addColorStop(.6,"rgba(130, 198, 238, 0.48)"),U.addColorStop(1,"rgba(105, 178, 224, 0.56)"),w.fillStyle=U,w.fill(),w.beginPath();for(let O=0;O<=F;O+=1){let Q=O/F,at=160-K+Q*(K*2),tt=(Q-.5)*v*.25,j=Math.sin(m+Q*Math.PI*2.2)*d*5.2+tt;O===0?w.moveTo(at,I+j):w.lineTo(at,I+j)}w.strokeStyle="rgba(255, 255, 255, 0.78)",w.lineWidth=2,w.stroke(),w.restore();for(let O of o)O.y<80&&X(O);w.beginPath(),w.moveTo(88,266),w.quadraticCurveTo(160,273,232,266),w.lineTo(230,294),w.quadraticCurveTo(160,304,90,294),w.closePath();let Y=w.createLinearGradient(90,266,230,294);Y.addColorStop(0,"rgba(255, 255, 255, 0.72)"),Y.addColorStop(.35,"rgba(182, 214, 240, 0.48)"),Y.addColorStop(.65,"rgba(255, 255, 255, 0.78)"),Y.addColorStop(1,"rgba(155, 195, 226, 0.6)"),w.fillStyle=Y,w.fill(),w.beginPath(),w.moveTo(88,104),w.lineTo(104,286),w.strokeStyle="rgba(255, 255, 255, 0.72)",w.lineWidth=7,w.lineCap="round",w.stroke(),w.beginPath(),w.moveTo(228,110),w.lineTo(212,282),w.strokeStyle="rgba(255, 255, 255, 0.42)",w.lineWidth=4,w.stroke(),w.beginPath(),w.moveTo(74,92),w.lineTo(90,294),w.quadraticCurveTo(160,304,230,294),w.lineTo(246,92),w.strokeStyle="rgba(120, 155, 186, 0.52)",w.lineWidth=2,w.stroke(),w.beginPath(),w.ellipse(160,92,86,9,0,0,Math.PI*2),w.strokeStyle="rgba(255, 255, 255, 0.88)",w.lineWidth=2.4,w.stroke();for(let O of s)w.beginPath(),w.arc(O.x,O.y,O.r,0,Math.PI*2),w.fillStyle=`rgba(218, 242, 255, ${(O.life*.88).toFixed(2)})`,w.fill();w.restore()}return{id:"iceglass",name:"\u51B0\u5757\u676F",el:S,getEnv(){return"acrylic-light"},getHint(N){return N?"\u70B9\u6309\u676F\u53E3\u6295\u4E0B\u51B0\u5757\u300C\u53EE\u549A\u300D\u5165\u6C34 \xB7 \u5DE6\u53F3\u8F7B\u6643\u6447\u676F\u542C\u8106\u54CD":"\u70B9\u51FB\u6216\u6309\u7A7A\u683C\u6295\u5165\u51B0\u5757\uFF0C\u5DE6\u53F3\u62D6\u62FD\u8F7B\u6643\u676F\u8EAB\u542C\u51B0\u5757\u78B0\u676F"},onKeyDown(N){return N.code==="Space"||N.code==="Enter"?(N.preventDefault(),$(!1,28),!0):!1},tick(N){let I=Math.min(N,.032);q=Math.max(0,q-I);let V=(x-b)*90-v*11;v+=V*I,b+=v*I,m+=I*7.5,d=Math.max(.08,d*Math.exp(-I*2.4));let K=A();for(let F of o){let U=F.size*.46,Y=Math.max(0,Math.min(1,(F.y+U-K)/F.size));Y>.12&&!F.splashed&&(F.splashed=!0,d=Math.min(1.6,d+.95),B(F.x,K),r.playIceDrop(o.length/7),C("pop"));let O=760,Q=Y*940;F.vy+=(O-Q)*I;let at=Y>0?Math.exp(-I*4.4):Math.exp(-I*.6);F.vx*=at,F.vy*=at,F.av*=Y>0?Math.exp(-I*3.8):Math.exp(-I*.5),F.av+=Math.sin(-F.angle*4)*Y*1.4*I,F.x+=F.vx*I,F.y+=F.vy*I,F.angle+=F.av*I;let tt=H(F.y)-U;if(F.x<160-tt){let j=Math.abs(F.vx);F.x=160-tt,F.vx=Math.abs(F.vx)*.56,j>45&&q<=0&&(r.playIceClink(Math.min(1.1,j/140)),C("tick"),q=.085)}else if(F.x>160+tt){let j=Math.abs(F.vx);F.x=160+tt,F.vx=-Math.abs(F.vx)*.56,j>45&&q<=0&&(r.playIceClink(Math.min(1.1,j/140)),C("tick"),q=.085)}if(F.y>266-U){let j=Math.abs(F.vy);F.y=266-U,F.vy=-Math.abs(F.vy)*.35,j>85&&q<=0&&(r.playIceClink(Math.min(1,j/180)),q=.09)}}for(let F=0;F<o.length;F+=1)for(let U=F+1;U<o.length;U+=1){let Y=o[F],O=o[U],Q=O.x-Y.x,at=O.y-Y.y,tt=Math.hypot(Q,at)||.001,j=(Y.size+O.size)*.44;if(tt<j){let vt=Q/tt,bt=at/tt,Pt=(j-tt)*.52;Y.x-=vt*Pt,Y.y-=bt*Pt,O.x+=vt*Pt,O.y+=bt*Pt;let ln=O.vx-Y.vx,cn=O.vy-Y.vy,Rt=ln*vt+cn*bt;if(Rt<0){let It=-Rt*.65;Y.vx-=It*vt,Y.vy-=It*bt,O.vx+=It*vt,O.vy+=It*bt,Math.abs(Rt)>48&&q<=0&&(r.playIceClink(Math.min(1,Math.abs(Rt)/140)),C("tick"),q=.09)}}}for(let F=s.length-1;F>=0;F-=1){let U=s[F];U.vy+=680*I,U.x+=U.vx*I,U.y+=U.vy*I,U.life-=I*1.9,U.life<=0&&s.splice(F,1)}J()}}}function Ta({audio:r,onInteract:a}){let t=.22,e=null,n=!1,i=null,l=Math.floor(t*28),p=performance.now(),h=document.createElement("div");h.className="toy-panel toy-ziploc",h.innerHTML=`
    <div class="zip2-stage">
      <div class="zip2-pouch" id="zip2Pouch">
        <!-- Top finger-grip lip above the seal track -->
        <div class="zip2-lip" aria-hidden="true"></div>

        <!-- Interactive dual-color interlocking seal rail -->
        <div
          class="zip2-track-zone"
          id="zip2Track"
          role="slider"
          aria-label="\u6ED1\u52A8\u62C9\u94FE\u6ED1\u5757\u5BC6\u5C01\u4FDD\u9C9C\u888B"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="22"
          tabindex="0"
        >
          <!-- Right (unsealed) separated blue + red tracks -->
          <div class="zip2-rail-open" aria-hidden="true">
            <span class="zip2-line-blue"></span>
            <span class="zip2-line-gap"></span>
            <span class="zip2-line-red"></span>
          </div>

          <!-- Left (sealed) fused violet airtight strip -->
          <div class="zip2-rail-sealed" id="zip2SealedRail" aria-hidden="true"></div>

          <!-- Sliding ribbed white pinch-grip clip -->
          <div class="zip2-slider" id="zip2Slider" aria-hidden="true">
            <div class="zip2-slider-ribs">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <!-- Frosted translucent pouch body -->
        <div class="zip2-body">
          <div class="zip2-sheen" aria-hidden="true"></div>
          <div class="zip2-label">
            <span class="zip2-label-head">FRESH SEAL \xB7 \u5BC6\u5C01\u4FDD\u9C9C</span>
            <span class="zip2-label-note" id="zip2SealBadge">\u672A\u5BC6\u5C01 \xB7 \u5411\u53F3\u6ED1\u52A8\u9501\u9C9C</span>
          </div>
          <div class="zip2-gusset" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  `;let f=h.querySelector("#zip2Track"),u=h.querySelector("#zip2SealedRail"),o=h.querySelector("#zip2Slider"),s=h.querySelector("#zip2SealBadge"),d=h.querySelector("#zip2Pouch");function m(){let g=(t*100).toFixed(2);u.style.width=`${g}%`,o.style.left=`calc(${g}% - 20px)`,f.setAttribute("aria-valuenow",String(Math.round(t*100)));let y=t>=.96,c=t<=.04;d.classList.toggle("is-sealed",y),y?s.textContent="\u5DF2\u5B8C\u5168\u6C14\u5BC6\u9501\u9C9C \xB7 \u5411\u5DE6\u62C9\u5F00":c?s.textContent="\u888B\u53E3\u5DF2\u655E\u5F00 \xB7 \u5411\u53F3\u6ED1\u5C01":s.textContent=`\u5BC6\u5C01\u8FDB\u5EA6 ${Math.round(t*100)}%`}function b(g){let y=f.getBoundingClientRect(),c=Math.max(1,y.width-40),k=Math.max(0,Math.min(1,(g-y.left-20)/c));x(k)}function x(g){let y=performance.now(),c=Math.max(8,y-p),k=g-t;t=g,p=y;let q=Math.floor(t*28);if(q!==l){let S=q>l;l=q;let T=Math.min(1.25,Math.max(.6,Math.abs(k)*1e3/c*.45));r.playZiplocTooth(T,S),C("tick"),a()}m()}f.addEventListener("pointerdown",g=>{g.button!==0&&g.pointerType==="mouse"||(g.preventDefault(),e=null,n=!0,i=g.pointerId,f.setPointerCapture(g.pointerId),b(g.clientX))}),f.addEventListener("pointermove",g=>{!n||g.pointerId!==i||b(g.clientX)});let v=g=>{!n||g.pointerId!==i||(n=!1,i=null)};return f.addEventListener("pointerup",v),f.addEventListener("pointercancel",v),m(),{id:"ziploc",name:"\u5BC6\u5C01\u888B",el:h,getEnv(){return"acrylic-light"},getHint(g){return g?"\u5DE6\u53F3\u6ED1\u52A8\u767D\u8272\u6ED1\u5757\u5BC6\u5C01\u888B\u53E3 \xB7 \u84DD\u7EA2\u53CC\u8F68\u54AC\u5408\u53D8\u7D2B":"\u5DE6\u53F3\u62D6\u62FD\u6ED1\u5757\u542C\u300C\u6ECB\u5494\u5494\u300D\u5BC6\u5C01\u58F0\uFF0C\u6216\u6309\u7A7A\u683C\u952E\u4E00\u952E\u62C9\u5408"},onKeyDown(g){return g.code==="Space"||g.code==="Enter"?(g.preventDefault(),e=t>.5?0:1,!0):!1},tick(g){if(e===null||n)return;let y=Math.min(g,.032),k=Math.sign(e-t)*y*1.95;Math.abs(e-t)<=Math.abs(k)?(x(e),e=null):x(t+k)}}}function Ea({audio:r,onEnvChange:a,onInteract:t}){let e=.24,n=null,i=!1,l=null,p=1,h=0,f=.24,u=Math.floor(e*16),o="switch-off",s=document.createElement("div");s.className="toy-panel toy-curtain",s.innerHTML=`
    <div class="cur-stage">
      <div class="cur-bay" id="curBay">
        <!-- Warm sunlit window backdrop revealed as curtains part -->
        <div class="cur-window" id="curWindow" aria-hidden="true">
          <div class="cur-sunbeams" id="curSunbeams"></div>
          <div class="cur-mullion-v"></div>
          <div class="cur-mullion-h"></div>
          <div class="cur-sill"></div>
        </div>

        <!-- Brushed-aluminum ceiling rail + sliding glider rings -->
        <div class="cur-rail" aria-hidden="true">
          <div class="cur-rail-slot"></div>
          <div class="cur-rings-left" id="curRingsLeft">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="cur-rings-right" id="curRingsRight">
            <span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
        </div>

        <!-- Interactive left & right heavy linen curtain panels -->
        <div class="cur-drapes" id="curDrapes">
          <div
            class="cur-panel cur-panel-left"
            id="curLeft"
            role="slider"
            aria-label="\u5DE6\u53F3\u6ED1\u52A8\u62C9\u5F00\u6216\u5408\u4E0A\u5DE6\u4FA7\u7A97\u5E18"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="24"
            tabindex="0"
          ></div>
          <div
            class="cur-panel cur-panel-right"
            id="curRight"
            role="slider"
            aria-label="\u5DE6\u53F3\u6ED1\u52A8\u62C9\u5F00\u6216\u5408\u4E0A\u53F3\u4FA7\u7A97\u5E18"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="24"
            tabindex="0"
          ></div>
        </div>
      </div>

      <div class="cur-status" id="curStatus">\u5411\u4E24\u4FA7\u62C9\u5F00\u4E9A\u9EBB\u7A97\u5E18 \xB7 \u542C\u91D1\u5C5E\u6ED1\u73AF\u6E05\u8106\u54D7\u5566\u58F0</div>
    </div>
  `;let d=s.querySelector("#curBay"),m=s.querySelector("#curSunbeams"),b=s.querySelector("#curRingsLeft"),x=s.querySelector("#curRingsRight"),v=s.querySelector("#curLeft"),g=s.querySelector("#curRight"),y=s.querySelector("#curStatus");function c(){let T=e>=.52?"switch-on":"switch-off";T!==o&&(o=T,a?.(T))}function k(){let T=(50.5-e*33.5).toFixed(2);v.style.width=`${T}%`,g.style.width=`${T}%`,b.style.width=`${T}%`,x.style.width=`${T}%`;let _=(1+e*.65).toFixed(2);d.style.setProperty("--pleat-depth",_),m.style.opacity=(.14+e*.86).toFixed(2),d.classList.toggle("is-sunlit",e>=.52);let E=Math.round(e*100);v.setAttribute("aria-valuenow",String(E)),g.setAttribute("aria-valuenow",String(E)),e>=.92?y.textContent="\u5348\u540E\u6696\u9633\u6D12\u6EE1\u7A97\u53F0 \xB7 \u5411\u4E2D\u95F4\u5408\u62E2\u7A97\u5E18":e<=.08?y.textContent="\u7A97\u5E18\u5DF2\u4E25\u5BC6\u5408\u62E2 \xB7 \u5411\u4E24\u4FA7\u987A\u6ED1\u62C9\u5F00":y.textContent=`\u5F00\u5408\u5EA6 ${E}% \xB7 \u8F68\u9053\u6ED1\u73AF\u987A\u6ED1\u79FB\u52A8`,c()}function q(T,_=.85){e=Math.max(0,Math.min(1,T));let E=Math.floor(e*16);E!==u&&(u=E,r.playCurtainGlider(_),C("tick"),t()),k()}function S(T,_){T.addEventListener("pointerdown",M=>{M.button!==0&&M.pointerType==="mouse"||(M.preventDefault(),n=null,i=!0,l=M.pointerId,p=_,h=M.clientX,f=e,T.setPointerCapture(M.pointerId))}),T.addEventListener("pointermove",M=>{if(!i||M.pointerId!==l)return;let L=(M.clientX-h)*p/118,A=Math.min(1.2,Math.max(.55,Math.abs(M.movementX||4)*.14));q(f+L,A)});let E=M=>{if(!i||M.pointerId!==l)return;let w=Math.abs(M.clientX-h);i=!1,l=null,w<8&&(n=e>.5?0:1)};T.addEventListener("pointerup",E),T.addEventListener("pointercancel",E)}return S(v,-1),S(g,1),k(),{id:"curtain",name:"\u8F68\u9053\u7A97\u5E18",el:s,getEnv(){return e>=.52?"switch-on":"switch-off"},getHint(T){return T?"\u5DE6\u53F3\u62D6\u62FD\u4EFB\u4E00\u4FA7\u4E9A\u9EBB\u7A97\u5E18\u62C9\u5F00\u9633\u5149 \xB7 \u542C\u91D1\u5C5E\u6ED1\u73AF\u6E05\u8106\u54D7\u5566":"\u5DE6\u53F3\u62D6\u62FD\u7A97\u5E18\u6ED1\u8F68\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u952E\u987A\u6ED1\u62C9\u5F00\u4E0E\u5408\u62E2"},onKeyDown(T){return T.code==="Space"||T.code==="Enter"?(T.preventDefault(),n=e>.5?0:1,!0):!1},tick(T){if(n===null||i)return;let _=Math.min(T,.032),M=Math.sign(n-e)*_*1.45;Math.abs(n-e)<=Math.abs(M)?(q(n,.9),n=null):q(e+M,.95)}}}function qa({audio:r,onInteract:a}){let t=-.5,e=0,n=0,i=!1,l=null,p=0,h=0,f=!1,u=0,o=document.createElement("div");o.className="toy-panel toy-sharpener",o.innerHTML=`
    <div class="shp-stage">
      <div class="shp-topbar">
        <span class="shp-meter" id="shpMeter">\u950B\u5229\u5EA6 0%</span>
        <button type="button" class="shp-reset-btn" id="shpResetBtn">\u6362\u65B0\u94C5\u7B14</button>
      </div>

      <div class="shp-unit" id="shpUnit">
        <svg class="shp-svg" id="shpSvg" viewBox="0 0 340 220" aria-hidden="true">
          <defs>
            <linearGradient id="shpMint" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#84c5b2" />
              <stop offset="48%" stop-color="#5da894" />
              <stop offset="100%" stop-color="#3f8270" />
            </linearGradient>
            <linearGradient id="shpChrome" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="45%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#64748b" />
            </linearGradient>
            <linearGradient id="shpWood" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#f6c945" />
              <stop offset="50%" stop-color="#e5ab22" />
              <stop offset="100%" stop-color="#b88110" />
            </linearGradient>
            <linearGradient id="shpTray" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="rgba(255,255,255,0.42)" />
              <stop offset="100%" stop-color="rgba(203,213,225,0.28)" />
            </linearGradient>
            <clipPath id="shpBinClip">
              <rect x="136" y="138" width="102" height="46" rx="8" />
            </clipPath>
          </defs>

          <!-- Desk contact shadow -->
          <ellipse cx="186" cy="196" rx="94" ry="11" fill="rgba(48, 42, 34, 0.24)" />

          <!-- Hexagonal yellow #2 cedar pencil feeding horizontally into left chuck -->
          <g id="shpPencilGroup" transform="translate(0, 0)">
            <!-- Pink rubber eraser -->
            <rect x="14" y="84" width="16" height="18" rx="4" fill="#e68a98" />
            <!-- Crimped brass ferrule -->
            <rect x="28" y="83" width="14" height="20" rx="1.5" fill="url(#shpChrome)" />
            <line x1="33" y1="84" x2="33" y2="102" stroke="#475569" stroke-width="1" />
            <line x1="37" y1="84" x2="37" y2="102" stroke="#475569" stroke-width="1" />
            <!-- Hexagonal painted cedar shaft (3 facet stripes) -->
            <rect x="42" y="84" width="96" height="6" fill="#fae078" />
            <rect x="42" y="90" width="96" height="6" fill="#e5ab22" />
            <rect x="42" y="96" width="96" height="6" fill="#bf8812" />
            <text x="64" y="95.5" font-size="6.5" font-weight="700" fill="rgba(78,52,8,0.65)" letter-spacing="1">HB \xB7 No.2</text>
          </g>

          <!-- Front chrome chuck collar -->
          <rect x="122" y="74" width="14" height="38" rx="4" fill="url(#shpChrome)" stroke="#475569" stroke-width="1" />
          <rect x="115" y="82" width="8" height="22" rx="2" fill="#94a3b8" />

          <!-- Classic mint-enamel cast-metal sharpener body -->
          <path d="M 134 56 Q 134 44 150 44 L 228 44 Q 252 44 252 68 L 252 178 Q 252 190 236 190 L 146 190 Q 134 190 134 176 Z" fill="url(#shpMint)" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" />
          <!-- Top body bevel highlight -->
          <path d="M 146 50 L 232 50" stroke="rgba(255,255,255,0.52)" stroke-width="2.5" stroke-linecap="round" />

          <!-- Translucent smoked-acrylic shavings drawer -->
          <rect x="136" y="138" width="102" height="46" rx="8" fill="#2c3538" opacity="0.22" />
          <g clip-path="url(#shpBinClip)">
            <!-- Rising cedar shavings pile -->
            <path id="shpPile" d="M 134 186 Q 186 184 240 186 L 240 190 L 134 190 Z" fill="#dfc08c" />
            <!-- Curling live shaving ribbon -->
            <path id="shpRibbon" d="M 186 138 Q 196 150 182 162" fill="none" stroke="#f0d5a4" stroke-width="4.5" stroke-linecap="round" opacity="0" />
            <path id="shpRibbonLead" d="M 186 138 Q 196 150 182 162" fill="none" stroke="#334155" stroke-width="1.2" stroke-linecap="round" opacity="0" />
          </g>
          <rect x="136" y="138" width="102" height="46" rx="8" fill="url(#shpTray)" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" />
          <!-- Drawer pull lip -->
          <rect x="172" y="156" width="30" height="5" rx="2.5" fill="rgba(255,255,255,0.68)" />

          <!-- Subtle nameplate badge -->
          <rect x="150" y="64" width="54" height="14" rx="3" fill="rgba(255,255,255,0.22)" />
          <text x="177" y="73.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="#18382f" letter-spacing="1.2">CARL \xB7 08</text>

          <!-- Rear crank hub & rotating chrome crank arm (pivot cx=236, cy=104) -->
          <circle cx="236" cy="104" r="19" fill="url(#shpChrome)" stroke="#475569" stroke-width="1.2" />
          <circle cx="236" cy="104" r="9" fill="#475569" />

          <g id="shpCrankArm" transform="rotate(-28 236 104)">
            <!-- Crank lever shaft -->
            <rect x="232" y="97" width="66" height="14" rx="7" fill="url(#shpChrome)" stroke="#475569" stroke-width="1" />
            <!-- Turned crimson/walnut finger knob -->
            <circle cx="294" cy="104" r="16" fill="#c2410c" stroke="#7c2d12" stroke-width="1.5" />
            <circle cx="290" cy="99" r="5" fill="rgba(255,230,210,0.45)" />
            <circle cx="294" cy="104" r="4.5" fill="#e2e8f0" />
          </g>
        </svg>

        <!-- Circular grab target centered over the crank hub -->
        <div
          class="shp-crank-pad"
          id="shpCrankPad"
          role="slider"
          aria-label="\u987A\u65F6\u9488\u6447\u52A8\u524A\u94C5\u7B14\u673A\u6447\u67C4"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
          tabindex="0"
        ></div>
      </div>

      <div class="shp-status" id="shpStatus">\u987A\u65F6\u9488\u8F6C\u52A8\u7EA2\u8272\u624B\u6447\u67C4 \xB7 \u542C\u6728\u5C51\u6C99\u5494\u524A\u5207\u58F0</div>
    </div>
  `;let s=o.querySelector("#shpSvg"),d=o.querySelector("#shpPencilGroup"),m=o.querySelector("#shpCrankArm"),b=o.querySelector("#shpPile"),x=o.querySelector("#shpRibbon"),v=o.querySelector("#shpRibbonLead"),g=o.querySelector("#shpCrankPad"),y=o.querySelector("#shpMeter"),c=o.querySelector("#shpStatus"),k=o.querySelector("#shpResetBtn");function q(E=!1){let M=t*180/Math.PI;m.setAttribute("transform",`rotate(${M.toFixed(1)} 236 104)`);let w=e/100*44;d.setAttribute("transform",`translate(${w.toFixed(1)}, 0)`);let L=n/100*28,A=186-L,H=186-L*.72;if(b.setAttribute("d",`M 134 186 Q 162 ${H.toFixed(1)} 188 ${A.toFixed(1)} Q 214 ${(H+2).toFixed(1)} 240 186 L 240 190 L 134 190 Z`),E&&e<100){let $=Math.sin(u)*14,B=`M 186 138 Q ${(196+$).toFixed(1)} 150 ${(182-$*.6).toFixed(1)} 164 T ${(190+$*.4).toFixed(1)} 178`;x.setAttribute("d",B),v.setAttribute("d",B),x.setAttribute("opacity","0.92"),v.setAttribute("opacity","0.7")}else x.setAttribute("opacity","0"),v.setAttribute("opacity","0");let z=Math.round(e);y.textContent=z>=100?"\u7B14\u5C16\u5DF2\u524A\u5C16 100%":`\u950B\u5229\u5EA6 ${z}%`,g.setAttribute("aria-valuenow",String(z)),c.textContent=z>=100?"\u5DF2\u524A\u51FA\u5B8C\u7F8E\u9525\u5C16 \xB7 \u70B9\u53F3\u4E0A\u89D2\u300C\u6362\u65B0\u94C5\u7B14\u300D\u7EE7\u7EED\u524A":"\u987A\u65F6\u9488\u8F6C\u52A8\u7EA2\u8272\u624B\u6447\u67C4 \xB7 \u542C\u6728\u5C51\u6C99\u5494\u524A\u5207\u58F0"}function S(E){t+=E,u+=Math.abs(E)*3.5;let M=Math.floor(t/.55);if(M!==h){let w=M>h;h=M,w&&e<100?(e=Math.min(100,e+3.4),n=Math.min(100,n+3.4),r.playSharpenerShave(Math.min(1.2,Math.max(.6,Math.abs(E)*3.5))),C("tick"),a()):(r.playSharpenerFreewheel(),C("light"))}q(E>0)}function T(E){let M=s.getBoundingClientRect(),w=M.left+236/340*M.width,L=M.top+104/220*M.height;return Math.atan2(E.clientY-L,E.clientX-w)}g.addEventListener("pointerdown",E=>{E.button!==0&&E.pointerType==="mouse"||(E.preventDefault(),i=!0,l=E.pointerId,g.setPointerCapture(E.pointerId),p=T(E))}),g.addEventListener("pointermove",E=>{if(!i||E.pointerId!==l)return;let M=T(E),w=M-p;w>Math.PI&&(w-=Math.PI*2),w<-Math.PI&&(w+=Math.PI*2),p=M,Math.abs(w)>.004&&S(w)});let _=E=>{!i||E.pointerId!==l||(i=!1,l=null,q(!1))};return g.addEventListener("pointerup",_),g.addEventListener("pointercancel",_),g.addEventListener("wheel",E=>{E.preventDefault(),S(E.deltaY>0?.42:-.42)},{passive:!1}),k.addEventListener("click",()=>{e=0,n=0,r.playSwitchSnap(!0,.85),C("pop"),q(!1)}),q(!1),{id:"sharpener",name:"\u524A\u94C5\u7B14\u673A",el:o,getEnv(){return"drafting-pad"},getHint(E){return E?"\u987A\u65F6\u9488\u753B\u5708\u8F6C\u52A8\u7EA2\u8272\u624B\u6447\u67C4 \xB7 \u611F\u53D7\u6728\u5C51\u6C99\u5494\u524A\u5207\u624B\u611F":"\u9F20\u6807\u987A\u65F6\u9488\u753B\u5708\u6447\u67C4 / \u6EDA\u8F6E / \u6309\u4F4F\u7A7A\u683C\u952E\u6447\u52A8\u524A\u94C5\u7B14"},onKeyDown(E){return E.code==="Space"||E.code==="Enter"?(E.preventDefault(),f=!0,!0):!1},onKeyUp(E){return E.code==="Space"||E.code==="Enter"?(f=!1,q(!1),!0):!1},onDeactivate(){f=!1},tick(E){if(!f)return;let M=Math.min(E,.032);S(M*5.8)}}}function Ca({audio:r,onInteract:a}){let t=.62,e=0,n=!1,i=null,l=0,p=.62,h=0,f=0,u=Math.floor(t*12),o=!1,s=!1,d=136,m=document.createElement("div");m.className="toy-panel toy-drawer",m.innerHTML=`
    <div class="drw-stage">
      <div class="drw-cabinet" id="drwCabinet">
        <!-- Fixed American walnut desk top rim & dark cavity interior -->
        <div class="drw-cabinet-top" aria-hidden="true">
          <span class="drw-cabinet-grain"></span>
          <span class="drw-damper-badge" id="drwDamperBadge">HYDRAULIC SOFT-CLOSE</span>
        </div>

        <div class="drw-cavity">
          <!-- Exposed brushed-steel telescoping ball-bearing rails -->
          <div class="drw-rail drw-rail-l" aria-hidden="true">
            <span class="drw-rail-balls"></span>
          </div>
          <div class="drw-rail drw-rail-r" aria-hidden="true">
            <span class="drw-rail-balls"></span>
            <!-- Visible hydraulic soft-close damper cylinder -->
            <span class="drw-piston-cyl">
              <span class="drw-piston-rod" id="drwPistonRod"></span>
            </span>
          </div>

          <!-- Sliding walnut drawer box with charcoal wool-felt liner -->
          <div
            class="drw-box"
            id="drwBox"
            role="slider"
            aria-label="\u62C9\u51FA\u6216\u63A8\u56DE\u5B9E\u6728\u963B\u5C3C\u62BD\u5C49"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="62"
            tabindex="0"
          >
            <div class="drw-felt-tray" aria-hidden="true">
              <!-- Minimalist desk accessories resting cleanly in felt tray -->
              <div class="drw-item-ruler"><span>cm</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>
              <div class="drw-item-note"></div>
              <div class="drw-item-clips"><span></span><span></span></div>
            </div>

            <!-- Thick beveled American-walnut drawer front + machined brass pull bar -->
            <div class="drw-face">
              <div class="drw-brass-handle" aria-hidden="true">
                <span class="drw-handle-post"></span>
                <span class="drw-handle-bar"></span>
                <span class="drw-handle-post"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="drw-status" id="drwStatus">\u5411\u4E0A\u8F7B\u63A8\u62BD\u5C49 \xB7 \u611F\u53D7\u6700\u540E 30% \u6DB2\u538B\u963B\u5C3C\u4E1D\u6ED1\u5438\u5165</div>
    </div>
  `;let b=m.querySelector("#drwCabinet"),x=m.querySelector("#drwBox"),v=m.querySelector("#drwPistonRod"),g=m.querySelector("#drwDamperBadge"),y=m.querySelector("#drwStatus");function c(){let T=(t*d).toFixed(1);x.style.transform=`translate3d(0, ${T}px, 0)`,x.setAttribute("aria-valuenow",String(Math.round(t*100)));let _=Math.max(0,Math.min(1,t/.32));v.style.height=`${(12+_*26).toFixed(1)}px`,b.classList.toggle("is-damping",o),b.classList.toggle("is-closed",t<=.01),o?(g.textContent="\u963B\u5C3C\u7F13\u51B2\u5438\u5165\u4E2D\u2026",y.textContent="\u6DB2\u538B\u963B\u5C3C\u5DF2\u63A5\u7BA1 \xB7 \u8F7B\u67D4\u9759\u97F3\u5F52\u4F4D"):t<=.015?(g.textContent="FLUSH SEALED",y.textContent="\u62BD\u5C49\u5DF2\u9F50\u5E73\u95ED\u5408 \xB7 \u5411\u4E0B\u62C9\u51FA\u518D\u63A8\u4E00\u6B21"):(g.textContent="HYDRAULIC SOFT-CLOSE",y.textContent="\u5411\u4E0A\u8F7B\u63A8\u6216\u8F7B\u7529\u62BD\u5C49 \xB7 \u89E6\u53D1\u6700\u540E 30% \u6DB2\u538B\u963B\u5C3C\u5438\u5408")}function k(T){let _=Math.floor(t*12);_!==u&&(u=_,r.playDrawerRoll(T),C("tick"),a())}function q(){o||(o=!0,s=!1,r.playDrawerDamperCatch(),C("light"),a())}x.addEventListener("pointerdown",T=>{T.button!==0&&T.pointerType==="mouse"||(T.preventDefault(),n=!0,o=!1,i=T.pointerId,x.setPointerCapture(T.pointerId),l=T.clientY,h=T.clientY,f=performance.now(),p=t,e=0)}),x.addEventListener("pointermove",T=>{if(!n||T.pointerId!==i)return;let _=performance.now(),E=Math.max(.008,(_-f)/1e3),M=T.clientY-l,w=T.clientY-h;h=T.clientY,f=_;let L=t;t=Math.max(0,Math.min(1,p+M/d)),e=w/d/E,Math.abs(t-L)>.001&&k(Math.min(1.15,Math.abs(e)*.55+.4)),t>=.995&&L<.995&&(r.playDrawerCloseThud(!1),C("key")),c()});let S=T=>{if(!n||T.pointerId!==i)return;let _=Math.abs(T.clientY-l);if(n=!1,i=null,_<8){t>.25?e=-2.85:(e=2.9,s=!1);return}e=Math.max(-4.2,Math.min(4.2,e*.65)),t>.01&&t<=.34&&e<=.35&&q()};return x.addEventListener("pointerup",S),x.addEventListener("pointercancel",S),c(),{id:"drawer",name:"\u963B\u5C3C\u62BD\u5C49",el:m,getEnv(){return"walnut-desk"},getHint(T){return T?"\u4E0A\u4E0B\u63A8\u62C9\u80E1\u6843\u6728\u62BD\u5C49 \xB7 \u8F7B\u63A8\u5373\u53EF\u89E6\u53D1\u6DB2\u538B\u7F13\u51B2\u9759\u97F3\u5438\u5408":"\u4E0A\u4E0B\u62D6\u62FD\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u63A8\u62C9\u62BD\u5C49\uFF0C\u4F53\u9A8C\u6700\u540E 30% \u6DB2\u538B\u7F13\u95ED"},onKeyDown(T){return T.code==="Space"||T.code==="Enter"?(T.preventDefault(),t>.25?e=-2.4:(o=!1,s=!1,e=2.8),!0):!1},tick(T){let _=Math.min(T,.032);if(!n){if(o){let E=Math.max(.32,t*2.45);t=Math.max(0,t-E*_),t<=.002&&(t=0,e=0,o=!1,s||(s=!0,r.playDrawerCloseThud(!0),C("light"))),c();return}if(Math.abs(e)>.01){if(t+=e*_,e*=Math.exp(-_*3.8),t>.32&&k(Math.min(1.1,Math.abs(e)*.48+.4)),t<=.32&&e<-.05){e=0,q(),c();return}t>=1?(t=1,e>.35&&(r.playDrawerCloseThud(!1),C("key")),e=0):t<=0&&(t=0,e=0),c()}}}}}function _a({audio:r,onInteract:a}){let e=0,n=1,i=0,l=!1,p=0,h=[],f=document.createElement("div");f.className="toy-panel toy-chopping",f.innerHTML=`
    <div class="chp-stage">
      <div class="chp-topbar">
        <span class="chp-count" id="chpCount">\u5DF2\u5207 0 / 14 \u7247</span>
        <button type="button" class="chp-reset-btn" id="chpResetBtn">\u6362\u65B0\u80E1\u841D\u535C</button>
      </div>

      <button type="button" class="chp-board-btn" id="chpBoardBtn" aria-label="\u70B9\u51FB\u6216\u957F\u6309\u5728\u7827\u677F\u4E0A\u5207\u80E1\u841D\u535C">
        <svg class="chp-svg" viewBox="0 0 340 226" aria-hidden="true">
          <defs>
            <linearGradient id="chpSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="48%" stop-color="#cbd5e1" />
              <stop offset="82%" stop-color="#94a3b8" />
              <stop offset="100%" stop-color="#e2e8f0" />
            </linearGradient>
            <linearGradient id="chpCarrot" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fb923c" />
              <stop offset="50%" stop-color="#ea580c" />
              <stop offset="100%" stop-color="#9a3412" />
            </linearGradient>
            <linearGradient id="chpHandle" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#563f2d" />
              <stop offset="100%" stop-color="#1e150e" />
            </linearGradient>
          </defs>

          <!-- Butcher block table shadow -->
          <ellipse cx="170" cy="210" rx="148" ry="10" fill="rgba(0,0,0,0.42)" />

          <!-- Thick oiled end-grain butcher block top surface -->
          <rect x="20" y="152" width="300" height="16" rx="5" fill="#c7955d" />
          <!-- End-grain checkerboard front fascia -->
          <g>
            <rect x="22" y="164" width="38" height="38" rx="3" fill="#8b5a34" />
            <rect x="60" y="164" width="38" height="38" fill="#a87344" />
            <rect x="98" y="164" width="38" height="38" fill="#774a28" />
            <rect x="136" y="164" width="38" height="38" fill="#b47e4d" />
            <rect x="174" y="164" width="38" height="38" fill="#855630" />
            <rect x="212" y="164" width="38" height="38" fill="#a67142" />
            <rect x="250" y="164" width="38" height="38" fill="#7c4e2b" />
            <rect x="288" y="164" width="30" height="38" rx="3" fill="#9c683b" />
          </g>
          <!-- Subtle oiled top sheen -->
          <line x1="26" y1="156" x2="314" y2="156" stroke="rgba(255,235,205,0.46)" stroke-width="2" stroke-linecap="round" />

          <!-- Fresh orange carrot resting horizontally on right side of board (cut line x = 152) -->
          <g id="chpCarrotGroup">
            <!-- Green leafy crown on right side -->
            <path d="M 278 140 Q 296 125 310 128 Q 296 138 280 143 Z" fill="#4d7c0f" />
            <path d="M 278 142 Q 300 136 314 142 Q 298 148 280 146 Z" fill="#65a30d" />
            <path d="M 278 144 Q 296 150 308 154 Q 292 152 278 148 Z" fill="#3f6212" />
            <!-- Carrot body dynamically trimmed from right -->
            <path id="chpCarrotBody" d="M 152 132 L 274 126 Q 284 126 284 141 Q 284 155 274 155 L 152 155 Z" fill="url(#chpCarrot)" />
            <!-- Natural vertical skin grooves -->
            <line x1="178" y1="135" x2="178" y2="145" stroke="rgba(124,45,18,0.4)" stroke-width="1.4" stroke-linecap="round" />
            <line x1="206" y1="138" x2="206" y2="150" stroke="rgba(124,45,18,0.38)" stroke-width="1.4" stroke-linecap="round" />
            <line x1="234" y1="132" x2="234" y2="144" stroke="rgba(124,45,18,0.4)" stroke-width="1.4" stroke-linecap="round" />
            <line x1="258" y1="137" x2="258" y2="149" stroke="rgba(124,45,18,0.36)" stroke-width="1.4" stroke-linecap="round" />
            <!-- Freshly cut fibrous orange cross-section -->
            <ellipse id="chpCutFace" cx="152" cy="143.5" rx="4.5" ry="11.5" fill="#fdba74" stroke="#ea580c" stroke-width="1.2" />
            <ellipse id="chpCutCore" cx="152" cy="143.5" rx="2" ry="5.2" fill="#fed7aa" />
          </g>

          <!-- Sliced orange carrot coins accumulating on left side of board -->
          <g id="chpSlicesLayer"></g>

          <!-- 3/4-perspective forged Santoku knife descending cleanly across x = 148 -->
          <g id="chpKnifeGroup" transform="translate(0, -34) rotate(-5 148 154)">
            <!-- Authentic Santoku sheep's-foot blade profile with gentle 14-deg 3/4 perspective -->
            <path d="M 142 154 C 141 130 144 114 156 105 L 222 92 L 224 134 L 146 154 Z" fill="url(#chpSteel)" stroke="#64748b" stroke-width="0.9" />
            <!-- Polished razor cutting edge bevel -->
            <line x1="145" y1="153" x2="223" y2="133.5" stroke="#ffffff" stroke-width="2" />
            <!-- Granton air-pocket scallops along lower edge -->
            <g fill="rgba(71,85,105,0.28)">
              <ellipse cx="160" cy="142" rx="2.5" ry="4.8" transform="rotate(-14 160 142)" />
              <ellipse cx="174" cy="138.5" rx="2.5" ry="4.8" transform="rotate(-14 174 138.5)" />
              <ellipse cx="188" cy="135" rx="2.5" ry="4.8" transform="rotate(-14 188 135)" />
              <ellipse cx="202" cy="131.5" rx="2.5" ry="4.8" transform="rotate(-14 202 131.5)" />
            </g>
            <!-- Forged stainless steel bolster -->
            <path d="M 220 92 L 234 89 L 237 111 L 223 115 Z" fill="#94a3b8" />
            <!-- Riveted dark pakkawood ergonomic handle extending cleanly up-right -->
            <path d="M 232 90 L 304 75 Q 315 73 317 83 Q 319 93 308 96 L 236 111 Z" fill="url(#chpHandle)" />
            <circle cx="255" cy="96" r="2.7" fill="#cbd5e1" />
            <circle cx="277" cy="91.5" r="2.7" fill="#cbd5e1" />
            <circle cx="299" cy="87" r="2.7" fill="#cbd5e1" />
          </g>
        </svg>
      </button>

      <div class="chp-status" id="chpStatus">\u8F7B\u70B9\u6216\u957F\u6309\u7827\u677F \xB7 \u542C\u6E05\u8106\u300C\u5494\u5693\u2014\u549A\uFF01\u300D\u5207\u83DC\u8282\u594F</div>
    </div>
  `;let u=f.querySelector("#chpBoardBtn"),o=f.querySelector("#chpCount"),s=f.querySelector("#chpResetBtn"),d=f.querySelector("#chpStatus"),m=f.querySelector("#chpKnifeGroup"),b=f.querySelector("#chpCarrotGroup"),x=f.querySelector("#chpCarrotBody"),v=f.querySelector("#chpSlicesLayer");function g(){let S=Math.max(0,14-e),T=S/14;if(S===0)b.setAttribute("opacity","0");else{b.setAttribute("opacity","1");let _=152+Math.max(12,T*124),E=132-T*5;x.setAttribute("d",`M 152 132 L ${_.toFixed(1)} ${E.toFixed(1)} Q ${(_+9).toFixed(1)} ${E.toFixed(1)} ${(_+9).toFixed(1)} 141 Q ${(_+9).toFixed(1)} 155 ${_.toFixed(1)} 155 L 152 155 Z`);let M=_-276;b.querySelectorAll("path:not(#chpCarrotBody)").forEach(w=>{w.setAttribute("transform",`translate(${M.toFixed(1)}, 0)`)})}o.textContent=e>=14?"\u5207\u5B8C\u5566 14 / 14 \u7247":`\u5DF2\u5207 ${e} / 14 \u7247`,d.textContent=e>=14?"\u4E00\u6574\u6839\u80E1\u841D\u535C\u5DF2\u5207\u597D \xB7 \u70B9\u300C\u6362\u65B0\u80E1\u841D\u535C\u300D\u7EE7\u7EED\u5207":"\u8F7B\u70B9\u6216\u957F\u6309\u7827\u677F \xB7 \u542C\u6E05\u8106\u300C\u5494\u5693\u2014\u549A\uFF01\u300D\u5207\u83DC\u8282\u594F"}function y(){let S=document.createElementNS("http://www.w3.org/2000/svg","g");S.innerHTML=`
      <ellipse cx="0" cy="0" rx="5.5" ry="11.5" fill="#fb923c" stroke="#c2410c" stroke-width="1.2" />
      <ellipse cx="0" cy="0" rx="2.4" ry="5.2" fill="#fed7aa" />
    `,v.appendChild(S);let T=h.length%7,_=Math.floor(h.length/7);h.push({el:S,x:144,y:143,vx:-115-Math.random()*65,vy:-72-Math.random()*44,angle:0,av:-4-Math.random()*5,restX:124-T*15+(Math.random()-.5)*6,restY:149-_*6,settled:!1})}function c(){e>=14&&k(!0),e+=1,n=0,i=9.5,y(),g(),r.playCarrotChop(.92+Math.random()*.16),C("key"),a()}function k(S=!1){e=0,h=[],v.innerHTML="",g(),S||(r.playSwitchTouch(.6),C("light"))}u.addEventListener("pointerdown",S=>{S.button!==0&&S.pointerType==="mouse"||(S.preventDefault(),l=!0,p=0,u.setPointerCapture(S.pointerId),c())});let q=()=>{l=!1};return u.addEventListener("pointerup",q),u.addEventListener("pointercancel",q),s.addEventListener("click",S=>{S.stopPropagation(),k(!1)}),g(),{id:"chopping",name:"\u7827\u677F\u5207\u83DC",el:f,getEnv(){return"walnut-desk"},getHint(S){return S?"\u70B9\u6309\u5207\u4E00\u5200 \xB7 \u957F\u6309\u8FDB\u5165\u4E3B\u53A8\u54D2\u54D2\u54D2\u8FDE\u5207\u6A21\u5F0F":"\u70B9\u51FB\u3001\u957F\u6309\u6216\u6309\u7A7A\u683C\u952E\u5728\u7827\u677F\u4E0A\u723D\u5FEB\u5207\u80E1\u841D\u535C"},onKeyDown(S){return S.code==="Space"||S.code==="Enter"?(S.preventDefault(),c(),!0):!1},onDeactivate(){l=!1},tick(S){let T=Math.min(S,.032);l&&(p+=T,p>=.21&&(p=0,c()));let _=(1-n)*190-i*18;i+=_*T,n=Math.max(0,Math.min(1.25,n+i*T));let E=(-n*34).toFixed(1),M=(-n*6).toFixed(2);m.setAttribute("transform",`translate(0, ${E}) rotate(${M} 148 154)`);for(let w of h)w.settled||(w.vy+=580*T,w.x+=w.vx*T,w.y+=w.vy*T,w.angle+=w.av*T,w.vx+=(w.restX-w.x)*4.5*T,w.vx*=Math.exp(-T*4.2),w.y>=w.restY&&(w.y=w.restY,w.vy*=-.22,w.vx*=.6,w.av*=.5,Math.abs(w.vy)<12&&Math.abs(w.vx)<12&&(w.settled=!0,w.angle=-78+(Math.random()-.5)*22)),w.el.setAttribute("transform",`translate(${w.x.toFixed(1)}, ${w.y.toFixed(1)}) rotate(${w.angle.toFixed(1)})`))}}}function Ma({audio:r,onInteract:a}){let t=[{id:"off",label:"OFF \xB7 \u5DF2\u5173\u95ED",lumens:0},{id:"low",label:"LOW \xB7 120 lm \u67D4\u5149",lumens:120},{id:"turbo",label:"TURBO \xB7 1200 lm \u5F3A\u5149",lumens:1200},{id:"strobe",label:"STROBE \xB7 12Hz \u7206\u95EA",lumens:1200}],e=0,n=!1,i=0,l=0,p=!0,h=document.createElement("div");h.className="toy-panel toy-flashlight",h.innerHTML=`
    <div class="fl-stage" id="flStage">
      <div class="fl-readout" id="flReadout">OFF \xB7 \u5DF2\u5173\u95ED</div>

      <div class="fl-arena">
        <!-- Volumetric TIR light beam cone expanding to the right -->
        <div class="fl-beam" id="flBeam" aria-hidden="true"></div>
        <div class="fl-lens-flare" id="flLensFlare" aria-hidden="true"></div>

        <div class="fl-body-wrap">
          <!-- Interactive 2-stage ribbed rubber tail-cap switch on the LEFT -->
          <button
            type="button"
            class="fl-tail-btn"
            id="flTailBtn"
            aria-label="\u6309\u538B\u6218\u672F\u624B\u7535\u5C3E\u90E8\u6A61\u80F6\u5F00\u5173"
          >
            <span class="fl-rubber-boot" id="flBoot"></span>
          </button>

          <!-- Tail-cap guard ears & CNC anodized aluminum body -->
          <div class="fl-tailcap" aria-hidden="true"></div>
          <div class="fl-tube" aria-hidden="true">
            <div class="fl-knurl"></div>
            <div class="fl-clip"></div>
          </div>
          <!-- Copper heat-dissipation cooling fins -->
          <div class="fl-fins" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <!-- Head bezel & glowing TIR optic -->
          <div class="fl-head" aria-hidden="true">
            <div class="fl-bezel"></div>
            <div class="fl-optic" id="flOptic"></div>
          </div>
        </div>
      </div>

      <div class="fl-mode-dots" id="flModeDots" aria-hidden="true">
        <span class="is-active"></span><span></span><span></span><span></span>
      </div>
    </div>
  `;let f=h.querySelector("#flStage"),u=h.querySelector("#flReadout"),o=h.querySelector("#flTailBtn"),s=h.querySelector("#flBoot"),d=h.querySelector("#flBeam"),m=h.querySelector("#flLensFlare"),b=h.querySelector("#flOptic"),x=Array.from(h.querySelectorAll("#flModeDots span"));function v(k){d.style.opacity=k.toFixed(2),d.style.transform=`scale(${(.85+k*.22).toFixed(3)}, ${(.72+k*.34).toFixed(3)})`,m.style.opacity=(k*.92).toFixed(2),b.style.opacity=(.18+k*.82).toFixed(2)}function g(){let k=t[e];u.textContent=k.label,f.dataset.mode=k.id,x.forEach((q,S)=>q.classList.toggle("is-active",S===e))}function y(){n||(n=!0,r.playFlashlightHalfPress(),C("light"),a())}function c(){n&&(n=!1,e=(e+1)%t.length,l=0,p=!0,r.playFlashlightClick(e!==0),C(e===0?"snapOff":"snapOn"),g())}return o.addEventListener("pointerdown",k=>{k.button!==0&&k.pointerType==="mouse"||(k.preventDefault(),o.setPointerCapture(k.pointerId),y())}),o.addEventListener("pointerup",c),o.addEventListener("pointercancel",()=>{n=!1}),g(),v(0),{id:"flashlight",name:"\u6218\u672F\u624B\u7535",el:h,getEnv(){return"gunmetal-studio"},getHint(k){return k?"\u6DF1\u6309\u5DE6\u4FA7\u6A59\u8272\u6A61\u80F6\u5C3E\u6309\u300C\u5494\u54D2\u300D\u6362\u6321 \xB7 \u5173/\u67D4\u5149/\u5F3A\u5149/\u7206\u95EA":"\u6309\u538B\u5C3E\u90E8\u5F00\u5173\u6216\u6309\u7A7A\u683C\u952E\u4F53\u9A8C\u673A\u68B0\u53CD\u5411\u5F00\u5173\uFF1A\u67D4\u5149/\u5F3A\u5149/\u7206\u95EA"},onKeyDown(k){return k.code==="Space"||k.code==="Enter"?(k.preventDefault(),y(),!0):!1},onKeyUp(k){return k.code==="Space"||k.code==="Enter"?(c(),!0):!1},onDeactivate(){n=!1,e=0,g(),v(0)},tick(k){let q=Math.min(k,.032);i+=((n?1:0)-i)*Math.min(1,q*34),s.style.transform=`translate3d(${(i*10).toFixed(1)}px, 0, 0)`;let T=t[e],_=0;n&&T.id==="off"?_=.42:T.id==="low"?_=.44:T.id==="turbo"?_=1:T.id==="strobe"&&(l+=q,l>=.044&&(l=0,p=!p),_=p?1:.08),v(_)}}}function La({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=!1,l=null,p=0,h=0,f=0,u=0,o=document.createElement("div");o.className="toy-panel toy-earbud",o.innerHTML=`
    <div class="ebc-stage">
      <div class="ebc-count" id="ebcCount">\u5F00\u5408 0 \u6B21</div>

      <div
        class="ebc-case-wrap"
        id="ebcCaseWrap"
        role="switch"
        aria-checked="false"
        aria-label="\u8F7B\u70B9\u6216\u4E0A\u4E0B\u6ED1\u52A8\u7FFB\u5F00\u84DD\u7259\u8033\u673A\u78C1\u5438\u76D2"
        tabindex="0"
      >
        <div class="ebc-shadow" id="ebcShadow" aria-hidden="true"></div>

        <div class="ebc-shell">
          <!-- Interior recessed dark-pearl cradle & twin earbuds revealed as lid opens -->
          <div class="ebc-interior" aria-hidden="true">
            <div class="ebc-pod ebc-pod-l">
              <span class="ebc-pod-mesh"></span>
              <span class="ebc-pod-stem"></span>
            </div>
            <div class="ebc-pod ebc-pod-r">
              <span class="ebc-pod-mesh"></span>
              <span class="ebc-pod-stem"></span>
            </div>
          </div>

          <!-- Hinged ceramic-white magnetic top lid -->
          <div class="ebc-lid-pivot" id="ebcLidPivot">
            <div class="ebc-lid-front">
              <div class="ebc-lid-gloss" aria-hidden="true"></div>
            </div>
            <div class="ebc-lid-inner" aria-hidden="true">
              <div class="ebc-lid-cavity"></div>
            </div>
          </div>

          <!-- Precision chamfered seam lip -->
          <div class="ebc-seam" aria-hidden="true">
            <span class="ebc-thumb-notch"></span>
          </div>

          <!-- Lower ceramic-white charging body + glowing emerald LED -->
          <div class="ebc-body">
            <div class="ebc-body-gloss" aria-hidden="true"></div>
            <span class="ebc-led" id="ebcLed" aria-hidden="true"></span>
          </div>
        </div>
      </div>

      <div class="ebc-status" id="ebcStatus">\u8F7B\u70B9\u6216\u5411\u4E0A\u8F7B\u63A8 \xB7 \u4F53\u9A8C\u78C1\u5438\u76D6\u300C\u556A\u2014\u54D2\uFF01\u300D\u6E05\u8106\u5F00\u5408</div>
    </div>
  `;let s=o.querySelector("#ebcCaseWrap"),d=o.querySelector("#ebcLidPivot"),m=o.querySelector("#ebcLed"),b=o.querySelector("#ebcCount"),x=o.querySelector("#ebcStatus");function v(){let c=(t*142).toFixed(2);d.style.transform=`translateZ(4px) rotateX(${c}deg)`,s.classList.toggle("is-open",t>.45),s.setAttribute("aria-checked",String(n)),m.classList.toggle("is-lit",n||f>0)}function g(c){let k=c!==n;n=c,f=1.6,k&&(u+=1,b.textContent=`\u5F00\u5408 ${u} \u6B21`,n?(r.playEarbudCaseOpen(),C("snapOn")):(r.playEarbudCaseClose(),C("magnet")),a()),x.textContent=n?"\u78C1\u5438\u76D6\u5DF2\u5F39\u5F00 \xB7 \u8F7B\u70B9\u6216\u5411\u4E0B\u6263\u5408\u542C\u6E05\u8106\u300C\u54D2\uFF01\u300D":"\u5DF2\u78C1\u5438\u5408\u76D6 \xB7 \u8F7B\u70B9\u6216\u5411\u4E0A\u8F7B\u63A8\u300C\u556A\uFF01\u300D\u5F39\u5F00",v()}s.addEventListener("pointerdown",c=>{c.button!==0&&c.pointerType==="mouse"||(c.preventDefault(),i=!0,l=c.pointerId,s.setPointerCapture(c.pointerId),p=c.clientY,h=t,e=0)}),s.addEventListener("pointermove",c=>{if(!i||c.pointerId!==l)return;let k=p-c.clientY;t=Math.max(0,Math.min(1.06,h+k/86)),v()});let y=c=>{if(!i||c.pointerId!==l)return;let k=Math.abs(c.clientY-p);if(i=!1,l=null,k<9){let S=!n;e=S?11.5:-13.5,g(S);return}let q=t>=.44;q!==n?g(q):!q&&t>.14&&(r.playEarbudCaseClose(),C("light"))};return s.addEventListener("pointerup",y),s.addEventListener("pointercancel",y),v(),{id:"earbudcase",name:"\u8033\u673A\u78C1\u5438\u76D2",el:o,getEnv(){return"desk-alu"},getHint(c){return c?"\u8F7B\u70B9\u4E00\u4E0B\u6216\u4E0A\u4E0B\u8F7B\u6ED1 \xB7 \u65E0\u9650\u76D8\u78C1\u5438\u76D6\u300C\u556A\u2014\u54D2\u300D":"\u70B9\u51FB\u3001\u4E0A\u4E0B\u62D6\u62FD\u6216\u6309\u7A7A\u683C\u952E\uFF0C\u4F53\u9A8C\u4E1D\u6ED1\u78C1\u5438\u7FFB\u76D6"},onKeyDown(c){if(c.code==="Space"||c.code==="Enter"){c.preventDefault();let k=!n;return e=k?11.5:-13.5,g(k),!0}return!1},tick(c){let k=Math.min(c,.032);if(f>0&&(f=Math.max(0,f-k),f===0&&v()),i)return;let q=n?1:0,S=n?240:380,T=n?19:26,_=(q-t)*S-e*T;e+=_*k,t+=e*k,!n&&t<0?(t=0,e=0):n&&t>1.07&&(t=1.07,e*=-.22),Math.abs(q-t)<.0015&&Math.abs(e)<.01&&(t=q,e=0),v()}}}function Ba({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=!1,l=null,p=0,h=!1,f=0,u=0,o=72,s=document.createElement("div");s.className="toy-panel toy-spinner",s.innerHTML=`
    <div class="spn-stage">
      <div class="spn-rpm" id="spnRpm">0 RPM</div>

      <div class="spn-arena" id="spnArena">
        <!-- Rotating CNC Brass Tri-Lobe Body -->
        <svg class="spn-svg" id="spnSvg" viewBox="0 0 280 280" aria-hidden="true">
          <defs>
            <radialGradient id="spnBrass" cx="38%" cy="32%" r="70%">
              <stop offset="0%" stop-color="#f9e6b3" />
              <stop offset="48%" stop-color="#cca34e" />
              <stop offset="86%" stop-color="#8c6a24" />
              <stop offset="100%" stop-color="#5c4414" />
            </radialGradient>
            <linearGradient id="spnSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="45%" stop-color="#94a3b8" />
              <stop offset="100%" stop-color="#334155" />
            </linearGradient>
            <radialGradient id="spnCoreCap" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stop-color="#fef3c7" />
              <stop offset="55%" stop-color="#b89143" />
              <stop offset="100%" stop-color="#5c4314" />
            </radialGradient>
          </defs>

          <!-- Subtle motion halo ring visible at high RPM -->
          <circle id="spnBlurRing" cx="140" cy="140" r="102" fill="none" stroke="rgba(245, 208, 122, 0.24)" stroke-width="22" opacity="0" />

          <!-- Rotating Tri-Lobe Assembly -->
          <g id="spnRotor" transform="rotate(0 140 140)">
            <!-- Sculpted 3-arm CNC brass frame -->
            <g transform="translate(140, 140)">
              <g id="spnArm0">
                <path d="M -26 -14 C -20 -46 -36 -66 -34 -88 A 34 34 0 1 1 34 -88 C 36 -66 20 -46 26 -14 Z" fill="url(#spnBrass)" stroke="rgba(255,244,210,0.45)" stroke-width="1.2" />
                <!-- Tungsten perimeter counterweight ring -->
                <circle cx="0" cy="-84" r="22" fill="#181b22" stroke="url(#spnSteel)" stroke-width="5.5" />
                <circle cx="0" cy="-84" r="12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="4 3" />
              </g>
              <g transform="rotate(120)">
                <path d="M -26 -14 C -20 -46 -36 -66 -34 -88 A 34 34 0 1 1 34 -88 C 36 -66 20 -46 26 -14 Z" fill="url(#spnBrass)" stroke="rgba(255,244,210,0.45)" stroke-width="1.2" />
                <circle cx="0" cy="-84" r="22" fill="#181b22" stroke="url(#spnSteel)" stroke-width="5.5" />
                <circle cx="0" cy="-84" r="12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="4 3" />
              </g>
              <g transform="rotate(240)">
                <path d="M -26 -14 C -20 -46 -36 -66 -34 -88 A 34 34 0 1 1 34 -88 C 36 -66 20 -46 26 -14 Z" fill="url(#spnBrass)" stroke="rgba(255,244,210,0.45)" stroke-width="1.2" />
                <circle cx="0" cy="-84" r="22" fill="#181b22" stroke="url(#spnSteel)" stroke-width="5.5" />
                <circle cx="0" cy="-84" r="12" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="4 3" />
              </g>
              <!-- Central machined brass hub -->
              <circle cx="0" cy="0" r="38" fill="url(#spnBrass)" />
            </g>
          </g>

          <!-- Stationary concave ceramic-bearing finger cap in center -->
          <circle cx="140" cy="140" r="31" fill="url(#spnCoreCap)" stroke="rgba(255,244,210,0.55)" stroke-width="1.5" />
          <circle cx="140" cy="140" r="23" fill="none" stroke="rgba(68,48,12,0.45)" stroke-width="1.5" />
          <circle cx="140" cy="140" r="15" fill="none" stroke="rgba(255,244,210,0.35)" stroke-width="1" />
        </svg>

        <!-- Invisible center brake button overlay -->
        <button
          type="button"
          class="spn-brake-btn"
          id="spnBrakeBtn"
          aria-label="\u6309\u4F4F\u4E2D\u5FC3\u8F74\u627F\u76D6\u6025\u505C\u9640\u87BA"
        ></button>
      </div>

      <div class="spn-status" id="spnStatus">\u8F7B\u70B9\u6216\u62E8\u52A8\u7FFC\u7247\u9AD8\u901F\u65CB\u8F6C \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u77AC\u95F4\u6025\u505C</div>
    </div>
  `;let d=s.querySelector("#spnArena"),m=s.querySelector("#spnRotor"),b=s.querySelector("#spnBlurRing"),x=s.querySelector("#spnRpm"),v=s.querySelector("#spnStatus"),g=s.querySelector("#spnBrakeBtn");function y(S){let T=d.getBoundingClientRect(),_=T.left+T.width/2,E=T.top+T.height/2;return Math.atan2(S.clientY-E,S.clientX-_)}function c(S=1){let T=28+Math.random()*10;e=Math.max(-o,Math.min(o,e+S*T)),r.playSpinnerFlick(Math.min(1.15,Math.abs(e)/45+.45)),C("pop"),a()}d.addEventListener("pointerdown",S=>{S.target!==g&&(S.button!==0&&S.pointerType==="mouse"||(S.preventDefault(),n=!0,h=!1,l=S.pointerId,d.setPointerCapture(S.pointerId),p=y(S),u=performance.now(),f=0))}),d.addEventListener("pointermove",S=>{if(!n||S.pointerId!==l)return;let T=performance.now(),_=Math.max(.008,(T-u)/1e3),E=y(S),M=E-p;M>Math.PI&&(M-=Math.PI*2),M<-Math.PI&&(M+=Math.PI*2),Math.abs(M)>.02&&(h=!0),t+=M,f=f*.45+M/_*.55,p=E,u=T});let k=S=>{if(!(!n||S.pointerId!==l))if(n=!1,l=null,h)e=Math.max(-o,Math.min(o,f*1.45)),Math.abs(e)>4&&(r.playSpinnerFlick(Math.min(1.2,Math.abs(e)/48+.4)),C("light"),a());else{let T=e<-1?-1:1;c(T)}};d.addEventListener("pointerup",k),d.addEventListener("pointercancel",k),g.addEventListener("pointerdown",S=>{S.button!==0&&S.pointerType==="mouse"||(S.preventDefault(),S.stopPropagation(),i=!0,Math.abs(e)>3&&(r.playSpinnerBrake(),C("key"),a()))});let q=()=>{i=!1};return g.addEventListener("pointerup",q),g.addEventListener("pointercancel",q),g.addEventListener("pointerleave",q),{id:"spinner",name:"\u6307\u5C16\u9640\u87BA",el:s,getEnv(){return"gunmetal-studio"},getHint(S){return S?"\u8F7B\u70B9\u6216\u62E8\u52A8\u9EC4\u94DC\u7FFC\u7247\u6781\u901F\u98DE\u8F6C \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u77AC\u95F4\u6025\u505C":"\u70B9\u51FB/\u62E8\u52A8\u6216\u8FDE\u6309\u7A7A\u683C\u7ED9\u9640\u87BA\u52A0\u901F\uFF0C\u6309\u4F4F\u4E2D\u5FC3\u76D6\u6025\u505C"},onKeyDown(S){return S.code==="Space"||S.code==="Enter"?(S.preventDefault(),c(1),!0):!1},onDeactivate(){e=0,i=!1,r.setSpinnerWhirr(0)},tick(S){let T=Math.min(S,.032);n||(i?(e*=Math.exp(-T*18),Math.abs(e)<.4&&(e=0)):(e*=Math.exp(-T*.28),Math.abs(e)<.08&&(e=0)),t+=e*T);let _=t*180/Math.PI%360;m.setAttribute("transform",`rotate(${_.toFixed(1)} 140 140)`);let E=Math.abs(e),M=Math.min(1,E/o);b.setAttribute("opacity",(Math.pow(M,1.4)*.9).toFixed(2));let w=Math.round(E*60/(Math.PI*2));x.textContent=`${w} RPM`,v.textContent=w>120?"\u9676\u74F7\u8F74\u627F\u6781\u901F\u987A\u6ED1\u8FD0\u8F6C\u4E2D \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u6025\u505C":"\u8F7B\u70B9\u6216\u62E8\u52A8\u7FFC\u7247\u9AD8\u901F\u65CB\u8F6C \xB7 \u6309\u4F4F\u4E2D\u5FC3\u76D6\u77AC\u95F4\u6025\u505C",r.setSpinnerWhirr(M)}}}function Da({audio:r,onInteract:a}){let t=0,e=0,n=!1,i=0,l=document.createElement("div");l.className="toy-panel toy-counter",l.innerHTML=`
    <div class="cnt-stage">
      <div class="cnt-unit">
        <!-- Top thumb plunger button -->
        <button
          type="button"
          class="cnt-plunger-btn"
          id="cntPlunger"
          aria-label="\u6309\u538B\u673A\u68B0\u8BA1\u6570\u5668\u9876\u94AE +1"
        >
          <span class="cnt-plunger-cap" id="cntPlungerCap">
            <span class="cnt-plunger-knurl" aria-hidden="true"></span>
          </span>
          <span class="cnt-plunger-stem" aria-hidden="true"></span>
        </button>

        <!-- Chrome cylindrical stainless steel drum chassis -->
        <div class="cnt-body">
          <div class="cnt-body-sheen" aria-hidden="true"></div>
          <span class="cnt-engraving" aria-hidden="true">NO. 400 \xB7 STAINLESS</span>

          <!-- Recessed 4-digit mechanical odometer window -->
          <div class="cnt-window" id="cntWindow" aria-live="polite">
            <div class="cnt-glass-glare" aria-hidden="true"></div>
            <div class="cnt-drum" data-digit="0"><span>0</span></div>
            <div class="cnt-drum" data-digit="1"><span>0</span></div>
            <div class="cnt-drum" data-digit="2"><span>0</span></div>
            <div class="cnt-drum" data-digit="3"><span>0</span></div>
          </div>

          <span class="cnt-brand" aria-hidden="true">TACTILELAB TOKYO</span>

          <!-- Right-side knurled reset knob -->
          <button
            type="button"
            class="cnt-reset-knob"
            id="cntResetKnob"
            aria-label="\u65CB\u8F6C\u53F3\u4FA7\u5F52\u96F6\u65CB\u94AE"
            title="\u4E00\u952E\u5F52\u96F6 (R)"
          >
            <span class="cnt-knob-grip" id="cntKnobGrip"></span>
          </button>
        </div>

        <!-- Bottom chrome finger ring -->
        <div class="cnt-ring" aria-hidden="true"></div>
      </div>

      <div class="cnt-status" id="cntStatus">\u6309\u538B\u9876\u90E8\u5927\u94AE\u300C\u5494\u54D2\u300D\u8BA1\u6570 \xB7 \u70B9\u53F3\u4FA7\u6EDA\u82B1\u65CB\u94AE\u54D7\u5566\u5F52\u96F6</div>
    </div>
  `;let p=l.querySelector("#cntPlunger"),h=l.querySelector("#cntPlungerCap"),f=l.querySelector("#cntResetKnob"),u=l.querySelector("#cntKnobGrip"),o=Array.from(l.querySelectorAll(".cnt-drum")),s=l.querySelector("#cntStatus");function d(v=!1){let g=String(t).padStart(4,"0");o.forEach((y,c)=>{let k=y.querySelector("span"),q=g[c];k.textContent!==q&&(k.textContent=q,v&&(y.classList.remove("is-rolling"),y.offsetWidth,y.classList.add("is-rolling")))})}function m(){if(n)return;n=!0;let v=t;t=(t+1)%1e4;let g=v%10===9;d(!0),r.playTallyClick(g),C("key"),a(),s.textContent=`\u5F53\u524D\u8BA1\u6570 ${String(t).padStart(4,"0")} \xB7 \u7EE7\u7EED\u8FDE\u6309\u6216\u70B9\u53F3\u4FA7\u65CB\u94AE\u5F52\u96F6`}function b(){n=!1}function x(){if(t===0){r.playRatchetTick(.6),C("tick");return}t=0,i+=180,u.style.transform=`translateY(${i%360===0?0:2}px)`,d(!0),r.playTallyReset(),C("snapOff"),a(),s.textContent="\u56DB\u4F4D\u6EDA\u8F6E\u5DF2\u6E05\u8106\u5F52\u96F6 0000"}return p.addEventListener("pointerdown",v=>{v.button!==0&&v.pointerType==="mouse"||(v.preventDefault(),p.setPointerCapture(v.pointerId),m())}),p.addEventListener("pointerup",b),p.addEventListener("pointercancel",b),f.addEventListener("pointerdown",v=>{v.button!==0&&v.pointerType==="mouse"||(v.preventDefault(),x())}),d(!1),{id:"counter",name:"\u673A\u68B0\u8BA1\u6570\u5668",el:l,getEnv(){return"drafting-pad"},getHint(v){return v?"\u72C2\u6309\u9876\u90E8\u4E0D\u9508\u94A2\u5927\u94AE\u300C\u5494\u54D2\u300D\u7FFB\u6570 \xB7 \u70B9\u53F3\u4FA7\u65CB\u94AE\u4E00\u952E\u5F52\u96F6":"\u70B9\u51FB\u9876\u94AE\u6216\u8FDE\u6309\u7A7A\u683C\u952E\u8BA1\u6570\uFF0C\u70B9\u51FB\u53F3\u4FA7\u65CB\u94AE\u6216\u6309 R \u952E\u5F52\u96F6"},onKeyDown(v){return v.code==="Space"||v.code==="Enter"?(v.preventDefault(),m(),!0):v.key==="r"||v.key==="R"?(v.preventDefault(),x(),!0):!1},onKeyUp(v){return v.code==="Space"||v.code==="Enter"?(b(),!0):!1},tick(v){let g=Math.min(v,.032);e+=((n?1:0)-e)*Math.min(1,g*38),h.style.transform=`translate3d(0, ${(e*12).toFixed(1)}px, 0)`}}}function Aa({audio:r,onInteract:a}){let t=0,e=0,n=0,i=0,l=0,p=!1,h=null,f=0,u=0,o=0,s=document.createElement("div");s.className="toy-panel toy-magnets",s.innerHTML=`
    <div class="mag-stage">
      <div class="mag-count" id="magCount">\u54CD\u5C3E\u86C7\u9E23\u53EB 0 \u6B21</div>

      <div
        class="mag-pad"
        id="magPad"
        role="button"
        tabindex="0"
        aria-label="\u70B9\u51FB\u629B\u51FA\u4E24\u9897\u9ED1\u9668\u77F3\u78C1\u94C1\uFF0C\u6216\u62C9\u5F00\u677E\u624B\u542C\u54CD\u5C3E\u86C7\u6ECB\u6ECB\u5438\u5408"
      >
        <!-- Concentric acoustic vibration ripples during buzz -->
        <div class="mag-ripples" id="magRipples" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>

        <!-- Twin mirror-polished hematite oval magnets -->
        <div class="mag-pair" id="magPair">
          <div class="mag-stone mag-stone-l" id="magLeft" aria-hidden="true">
            <span class="mag-specular"></span>
          </div>
          <div class="mag-stone mag-stone-r" id="magRight" aria-hidden="true">
            <span class="mag-specular"></span>
          </div>
        </div>
      </div>

      <div class="mag-status" id="magStatus">\u8F7B\u70B9\u629B\u8D77\u5F3A\u78C1\u94C1\uFF0C\u6216\u62C9\u5F00\u677E\u624B\u542C\u300C\u6ECB\u6ECB\u6ECB\u6ECB\uFF01\u300D</div>
    </div>
  `;let d=s.querySelector("#magPad"),m=s.querySelector("#magLeft"),b=s.querySelector("#magRight"),x=s.querySelector("#magRipples"),v=s.querySelector("#magCount"),g=s.querySelector("#magStatus");function y(q=1){n=Math.min(1.2,Math.max(.75,q)),i=0,o+=1,v.textContent=`\u54CD\u5C3E\u86C7\u9E23\u53EB ${o} \u6B21`,g.textContent="\u6ECB\u6ECB\u6ECB\u6ECB\u2014\u2014\uFF01\u9AD8\u9891\u78C1\u529B\u9707\u98A4\u5438\u5408\u4E2D",r.playRattlesnakeBuzz(q),C("magnet"),a()}function c(){t=.82,e=1.4,l=.14,r.playMagnetClack(),C("light"),a()}d.addEventListener("pointerdown",q=>{q.button!==0&&q.pointerType==="mouse"||(q.preventDefault(),p=!0,h=q.pointerId,d.setPointerCapture(q.pointerId),f=q.clientX,u=t,l=0)}),d.addEventListener("pointermove",q=>{if(!p||q.pointerId!==h)return;let S=Math.abs(q.clientX-f);t=Math.max(0,Math.min(1.15,u+S/95))});let k=q=>{if(!p||q.pointerId!==h)return;let S=Math.abs(q.clientX-f);p=!1,h=null,S<10?c():t<.15&&(t=0,y(.8))};return d.addEventListener("pointerup",k),d.addEventListener("pointercancel",k),{id:"magnets",name:"\u54CD\u5C3E\u86C7\u78C1\u94C1",el:s,getEnv(){return"gunmetal-studio"},getHint(q){return q?"\u70B9\u4E00\u4E0B\u629B\u8D77\u5F3A\u78C1\u94C1 \xB7 \u6216\u6A2A\u5411\u62C9\u5F00\u677E\u624B\u542C\u300C\u6ECB\u6ECB\u6ECB\u6ECB\u300D":"\u70B9\u51FB\u3001\u62C9\u5F00\u677E\u624B\u6216\u6309\u7A7A\u683C\u952E\uFF0C\u542C\u9ED1\u9668\u77F3\u5F3A\u78C1\u300C\u6ECB\u6ECB\u6ECB\u6ECB\u300D\u5438\u5408"},onKeyDown(q){return q.code==="Space"||q.code==="Enter"?(q.preventDefault(),c(),!0):!1},tick(q){let S=Math.min(q,.032);if(!p){if(l>0)l-=S,t+=e*S,e-=14*S;else if(t>0){let w=18+26/Math.pow(t+.18,1.5);if(e-=w*S,t+=e*S,t<=0){let L=Math.min(1.15,Math.max(.75,Math.abs(e)*.16));t=0,e=0,y(L)}}}n>0&&(i+=S*(65+(1-n)*55),n=Math.max(0,n-S*1.9),n===0&&(g.textContent="\u8F7B\u70B9\u629B\u8D77\u5F3A\u78C1\u94C1\uFF0C\u6216\u62C9\u5F00\u677E\u624B\u542C\u300C\u6ECB\u6ECB\u6ECB\u6ECB\uFF01\u300D"));let T=t*62,_=n>0?Math.abs(Math.sin(i))*n*5.2:0,E=n>0?Math.sin(i*1.15)*n*9.5:t*14,M=l>0?-Math.sin((.14-l)/.14*Math.PI)*18:0;m.style.transform=`translate3d(${(-T-_).toFixed(1)}px, ${M.toFixed(1)}px, 0) rotate(${(-E).toFixed(1)}deg)`,b.style.transform=`translate3d(${(T+_).toFixed(1)}px, ${M.toFixed(1)}px, 0) rotate(${E.toFixed(1)}deg)`,x.classList.toggle("is-buzzing",n>.08),x.style.opacity=Math.min(1,n*1.2).toFixed(2)}}}function Pa({audio:r,onInteract:a}){let t="ready",e=0,n=0,i=0,l=0,p=0,h=0,f=0,u=0,o=0,s=0,d=0,m=!1,b=null,x=0,v=document.createElement("div");v.className="toy-panel toy-beer",v.innerHTML=`
    <div class="br-stage">
      <div class="br-count" id="brCount">\u5DF2\u5F00 0 \u74F6</div>

      <div
        class="br-arena"
        id="brArena"
        role="button"
        tabindex="0"
        aria-label="\u8F7B\u70B9\u6216\u5411\u4E0A\u64AC\u52A8\u5F00\u74F6\u5668\uFF0C\u5F00\u51B0\u5564\u9152\u74F6\u76D6"
      >
        <!-- Chilled mist + rising golden carbonation fizz particles -->
        <div class="br-fizz-layer" id="brFizzLayer" aria-hidden="true"></div>

        <!-- Bottle + Cap + Opener Assembly -->
        <div class="br-bottle-group" id="brBottleGroup">
          <!-- Crimped gold tinplate crown cap -->
          <div class="br-cap" id="brCap" aria-hidden="true">
            <div class="br-cap-top"></div>
            <div class="br-cap-skirt">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>

          <!-- Brushed stainless-steel bottle opener hooked under cap right rim -->
          <div class="br-opener" id="brOpener" aria-hidden="true">
            <div class="br-opener-head"></div>
            <div class="br-opener-handle">
              <span class="br-opener-hole"></span>
            </div>
          </div>

          <!-- Emerald chilled glass bottle lip, neck, shoulder & condensation droplets -->
          <div class="br-bottle" aria-hidden="true">
            <div class="br-lip"></div>
            <div class="br-neck">
              <div class="br-liquid-level"></div>
              <div class="br-glass-glare"></div>
              <div class="br-drops">
                <span></span><span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>
            <div class="br-shoulder">
              <div class="br-label">
                <span class="br-label-gold">CRAFT \xB7 4\xB0C</span>
                <span class="br-label-sub">ICE COLD LAGER</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="br-status" id="brStatus">\u8F7B\u70B9\u6216\u5411\u4E0A\u4E00\u64AC \xB7 \u542C\u51B0\u5564\u9152\u300C\u5575\u2014\u2014\u53EE\u5F53\uFF01\u300D\u8D77\u6CE1\u58F0</div>
    </div>
  `;let g=v.querySelector("#brArena"),y=v.querySelector("#brBottleGroup"),c=v.querySelector("#brCap"),k=v.querySelector("#brOpener"),q=v.querySelector("#brFizzLayer"),S=v.querySelector("#brCount"),T=v.querySelector("#brStatus");function _(){q.innerHTML="";for(let L=0;L<16;L+=1){let A=document.createElement("span");A.className="br-bubble";let H=(Math.random()-.5)*44,z=Math.random()*.22,$=4+Math.random()*6;A.style.width=`${$.toFixed(1)}px`,A.style.height=`${$.toFixed(1)}px`,A.style.setProperty("--dx",`${H.toFixed(1)}px`),A.style.animationDelay=`${z.toFixed(2)}s`,q.appendChild(A)}}function E(){t="ready",n=0,i=0,l=0,p=0,h=0,f=0,u=0,o=0,d=46,c.style.opacity="1",q.innerHTML="",T.textContent="\u8F7B\u70B9\u6216\u5411\u4E0A\u4E00\u64AC \xB7 \u542C\u51B0\u5564\u9152\u300C\u5575\u2014\u2014\u53EE\u5F53\uFF01\u300D\u8D77\u6CE1\u58F0"}function M(){if(t==="popped"){E();return}t="popped",e+=1,S.textContent=`\u5DF2\u5F00 ${e} \u74F6`,i=-34,h=-145-Math.random()*60,f=-420-Math.random()*90,o=-680-Math.random()*240,s=1.15,_(),r.playBeerCapPop(),C("snapOn"),a(),T.textContent="\u5575\u2014\u2014\uFF01\u51B0\u723D\u4E8C\u6C27\u5316\u78B3\u5347\u817E \xB7 \u81EA\u52A8\u6362\u4E0B\u4E00\u74F6\u51B0\u5564"}g.addEventListener("pointerdown",L=>{if(!(L.button!==0&&L.pointerType==="mouse")){if(L.preventDefault(),t==="popped"){E();return}m=!0,b=L.pointerId,g.setPointerCapture(L.pointerId),x=L.clientY}}),g.addEventListener("pointermove",L=>{if(!m||L.pointerId!==b||t!=="ready")return;let A=x-L.clientY;n=Math.max(0,Math.min(1,A/52)),i=-n*28,u=-n*10,n>=.85&&(m=!1,b=null,M())});let w=L=>{if(!m||L.pointerId!==b)return;let A=Math.abs(x-L.clientY);m=!1,b=null,A<10||n>=.45?M():(n=0,i=0,u=0)};return g.addEventListener("pointerup",w),g.addEventListener("pointercancel",w),{id:"beeropener",name:"\u51B0\u5564\u9152\u5F00\u76D6",el:v,getEnv(){return"gunmetal-studio"},getHint(L){return L?"\u8F7B\u70B9\u4E00\u4E0B\u6216\u5411\u4E0A\u64AC\u8D77\u5F00\u74F6\u5668 \xB7 \u65E0\u9650\u5F00\u51B0\u9547\u5564\u9152":"\u70B9\u51FB\u3001\u5411\u4E0A\u62D6\u62FD\u6216\u6309\u7A7A\u683C\u952E\u64AC\u5F00\u7687\u51A0\u74F6\u76D6\uFF0C\u81EA\u52A8\u6362\u65B0\u74F6"},onKeyDown(L){return L.code==="Space"||L.code==="Enter"?(L.preventDefault(),M(),!0):!1},onDeactivate(){t==="popped"&&(E(),d=0,y.style.transform="translate3d(0, 0, 0)",c.style.transform="translate3d(0, 0, 0) rotate(0deg)",k.style.transform="rotate(0deg)")},tick(L){let A=Math.min(L,.032);d>.1?d+=(0-d)*Math.min(1,A*14):d=0,y.style.transform=`translate3d(0, ${d.toFixed(1)}px, 0)`,t==="popped"&&(f+=1180*A,l+=h*A,p+=f*A,u+=o*A,i+=(0-i)*Math.min(1,A*8),p>180&&(c.style.opacity="0"),s-=A,s<=0&&E()),c.style.transform=`translate3d(${l.toFixed(1)}px, ${p.toFixed(1)}px, 0) rotate(${u.toFixed(1)}deg)`,k.style.transform=`rotate(${i.toFixed(1)}deg)`}}}function Ra({audio:r,onInteract:a}){let i=[],l=164,p=44,h=!1,f=null,u=0,o=0,s=!1,d=0,m=0,b=0,x=document.createElement("div");x.className="toy-panel toy-squeegee",x.innerHTML=`
    <div class="sqg-stage">
      <div class="sqg-topbar">
        <span class="sqg-pct" id="sqgPct">\u5DF2\u522E\u51C0 0%</span>
        <button type="button" class="sqg-refill-btn" id="sqgRefillBtn">\u518D\u4E0B\u4E00\u9635\u96E8</button>
      </div>

      <div class="sqg-frame" id="sqgFrame" role="application" tabindex="0" aria-label="\u62D6\u52A8\u522E\u6C34\u677F\u6E05\u9664\u73BB\u7483\u96E8\u73E0\uFF0C\u6216\u8F7B\u70B9\u4E00\u952E\u522E\u51C0">
        <!-- Crisp dusk city-bokeh backdrop revealed beneath mist layer -->
        <div class="sqg-scenery" aria-hidden="true">
          <span class="sqg-bokeh sqg-b1"></span>
          <span class="sqg-bokeh sqg-b2"></span>
          <span class="sqg-bokeh sqg-b3"></span>
          <span class="sqg-bokeh sqg-b4"></span>
          <span class="sqg-bokeh sqg-b5"></span>
          <div class="sqg-skyline"></div>
        </div>

        <!-- Offscreen-backed mist + droplets canvas -->
        <canvas class="sqg-canvas" id="sqgCanvas" width="328" height="300"></canvas>

        <!-- Tactile stainless + black rubber squeegee tool -->
        <div class="sqg-tool" id="sqgTool" aria-hidden="true">
          <div class="sqg-rubber-blade"></div>
          <div class="sqg-chrome-channel"></div>
          <div class="sqg-handle"></div>
        </div>
      </div>

      <div class="sqg-status" id="sqgStatus">\u62D6\u52A8\u522E\u6C34\u677F\u4E00\u626B\u800C\u7A7A\u6EE1\u7A97\u96E8\u73E0 \xB7 \u8F7B\u70B9\u4E5F\u53EF\u81EA\u52A8\u522E\u51C0</div>
    </div>
  `;let v=x.querySelector("#sqgFrame"),g=x.querySelector("#sqgCanvas"),y=x.querySelector("#sqgTool"),c=x.querySelector("#sqgPct"),k=x.querySelector("#sqgRefillBtn"),q=x.querySelector("#sqgStatus"),S=g.getContext("2d"),T=Math.min(window.devicePixelRatio||1,3);g.width=328*T,g.height=300*T,S.scale(T,T);let _=document.createElement("canvas");_.width=328*T,_.height=300*T;let E=_.getContext("2d");E.scale(T,T);function M(){s=!1,i=[];for(let R=0;R<86;R+=1)i.push({x:12+Math.random()*304,y:12+Math.random()*276,r:2.2+Math.random()*5.2,cleared:!1});m=i.length,b=0,E.globalCompositeOperation="source-over",E.clearRect(0,0,328,300);let B=E.createLinearGradient(0,0,0,300);B.addColorStop(0,"rgba(198, 214, 232, 0.72)"),B.addColorStop(.5,"rgba(182, 202, 222, 0.68)"),B.addColorStop(1,"rgba(164, 186, 210, 0.74)"),E.fillStyle=B,E.fillRect(0,0,328,300),l=328/2,p=34,w(),A()}function w(){let B=m>0?Math.round(b/m*100):0;c.textContent=B>=96?"\u73BB\u7483\u5DF2\u9503\u4EAE 100%":`\u5DF2\u522E\u51C0 ${B}%`,q.textContent=B>=96?"\u5F3A\u8FEB\u75C7\u6781\u5EA6\u8212\u9002\uFF01\u70B9\u300C\u518D\u4E0B\u4E00\u9635\u96E8\u300D\u518D\u6765\u4E00\u6B21":"\u62D6\u52A8\u522E\u6C34\u677F\u4E00\u626B\u800C\u7A7A\u6EE1\u7A97\u96E8\u73E0 \xB7 \u8F7B\u70B9\u4E5F\u53EF\u81EA\u52A8\u522E\u51C0"}function L(B,R,G,X,J=54){E.save(),E.globalCompositeOperation="destination-out",E.lineCap="butt",E.lineJoin="round",E.strokeStyle="rgba(0,0,0,1)",E.fillStyle="rgba(0,0,0,1)",E.beginPath(),E.moveTo(G-J,X),E.lineTo(G+J,X),E.lineTo(B+J,R),E.lineTo(B-J,R),E.closePath(),E.fill(),E.fillRect(B-J,R-6,J*2,12),E.restore();let N=Math.min(G,B)-J,I=Math.max(G,B)+J,V=Math.min(X,R)-10,K=Math.max(X,R)+10,F=0;for(let O of i)!O.cleared&&O.x>=N&&O.x<=I&&O.y>=V&&O.y<=K&&(O.cleared=!0,b+=1,F+=1);let U=Math.hypot(B-G,R-X),Y=performance.now();U>3&&Y-d>72&&(d=Y,r.playSqueegeeWipe(Math.min(1.15,Math.max(.5,U/24))),F>0&&C("tick"),a()),F>0&&w()}function A(){S.clearRect(0,0,328,300),S.drawImage(_,0,0,328,300);for(let B of i){if(B.cleared)continue;S.beginPath(),S.arc(B.x,B.y,B.r,0,Math.PI*2);let R=S.createRadialGradient(B.x-B.r*.3,B.y-B.r*.3,B.r*.1,B.x,B.y,B.r);R.addColorStop(0,"rgba(255, 255, 255, 0.92)"),R.addColorStop(.55,"rgba(210, 232, 252, 0.45)"),R.addColorStop(1,"rgba(115, 148, 184, 0.58)"),S.fillStyle=R,S.fill()}y.style.transform=`translate3d(${(l-58).toFixed(1)}px, ${(p-8).toFixed(1)}px, 0)`}function H(B){let R=v.getBoundingClientRect();return{x:Math.max(24,Math.min(304,(B.clientX-R.left)/R.width*328)),y:Math.max(12,Math.min(288,(B.clientY-R.top)/R.height*300))}}function z(){b>=m*.95&&M(),s=!0,l=328/2,p=12}v.addEventListener("pointerdown",B=>{if(B.button!==0&&B.pointerType==="mouse")return;B.preventDefault(),s=!1,h=!0,f=B.pointerId,v.setPointerCapture(B.pointerId);let R=H(B);u=R.x,o=R.y;let G=l,X=p;l=R.x,p=R.y,Math.hypot(R.x-G,R.y-X)<40&&L(l,p,G,X),A()}),v.addEventListener("pointermove",B=>{if(!h||B.pointerId!==f)return;let R=H(B),G=l,X=p;l=R.x,p=R.y,L(l,p,G,X),A()});let $=B=>{if(!h||B.pointerId!==f)return;let R=H(B),G=Math.hypot(R.x-u,R.y-o);h=!1,f=null,G<10&&z()};return v.addEventListener("pointerup",$),v.addEventListener("pointercancel",$),k.addEventListener("click",B=>{B.stopPropagation(),M(),r.playSwitchTouch(.5),C("light")}),M(),{id:"squeegee",name:"\u73BB\u7483\u522E\u6C34\u677F",el:x,getEnv(){return"desk-alu"},getHint(B){return B?"\u624B\u6307\u62D6\u7740\u522E\u6C34\u677F\u4E00\u626B\u6EE1\u7A97\u96E8\u73E0 \xB7 \u8F7B\u70B9\u4E5F\u53EF\u81EA\u52A8\u6574\u7A97\u522E\u51C0":"\u9F20\u6807\u62D6\u62FD\u522E\u6C34\u677F\u522E\u51C0\u96E8\u73E0\uFF0C\u6216\u70B9\u51FB/\u6309\u7A7A\u683C\u4E00\u952E\u522E\u51C0"},onKeyDown(B){return B.code==="Space"||B.code==="Enter"?(B.preventDefault(),z(),!0):!1},onDeactivate(){s=!1},tick(B){if(!s)return;let R=Math.min(B,.032),G=p;p=Math.min(292,p+R*340),L(328/2,p,328/2,G,328/2),A(),p>=292&&(s=!1)}}}var Ka=document.body,ue=document.getElementById("toyViewport"),En=document.getElementById("dockCapsule"),qn=document.getElementById("hudHint"),Va=document.getElementById("hintText"),Et=document.getElementById("muteBtn"),Ia=document.querySelector('meta[name="theme-color"]'),qt=document.getElementById("drawerToggleBtn"),Qt=document.getElementById("drawerBackdrop"),de=document.getElementById("drawerCloseBtn"),$a=document.getElementById("drawerTitleText"),Cn=document.getElementById("drawerGrid"),_n=document.getElementById("drawerCount"),ja=document.getElementById("drawerFilters"),gt=document.getElementById("drawerSearch"),Ct=document.getElementById("drawerVipBtn"),St=document.getElementById("galleryBackBtn"),Fa=document.getElementById("galleryBackLabel"),_t=document.getElementById("langToggleBtn"),dt=document.getElementById("cleanModeBtn"),Mt=document.getElementById("cleanExitBtn"),ce=document.getElementById("unlockOverlay"),Vt=document.getElementById("unlockBadge"),Ha=document.getElementById("unlockToyTitle"),Na=document.getElementById("unlockToyDesc"),et=document.getElementById("unlockAdBtn"),st=document.getElementById("unlockRedeemTrigger"),Mn=document.getElementById("unlockSupportLinks"),ot=document.getElementById("redeemBackdrop"),za=document.getElementById("redeemTitle"),Oa=document.getElementById("redeemDesc"),Ga=document.getElementById("redeemCloseBtn"),pt=document.getElementById("redeemInput"),Jt=document.getElementById("redeemSubmitBtn"),Ln=document.getElementById("redeemSupportLinks"),wt=document.getElementById("redeemFeedback"),Lt=document.getElementById("privacyBackdrop"),Xa=document.getElementById("privacyAgreeBtn"),rt=typeof window<"u"&&window.__TACTILE_WEB_CONFIG__||{},Bn=!!rt.webEdition,Za=!!rt.skipPrivacyModal,Qa=!!rt.disableRewardedAd,Z=xe(),Ja=Te(ue),te=window.matchMedia("(pointer: coarse)").matches,D=new $t,Ya={"switch-off":"#1b1e24","switch-on":"#e7e1d7","desk-alu":"#1d2026","acrylic-light":"#d5e0ec","gunmetal-studio":"#14161a","walnut-desk":"#211a16","drafting-pad":"#eae5dc"},Dn={board:{tag:"\u9996\u9875",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="10" r="1.6"/><circle cx="16" cy="10" r="1.6"/><line x1="7" y1="15" x2="17" y2="15"/></svg>'},switch:{tag:"\u6309\u538B",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="9" y1="16" x2="15" y2="16"/></svg>'},keyboard:{tag:"\u8FDE\u6572",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h2M11 10h2M15 10h2M8 14h8"/></svg>'},bubbles:{tag:"\u634F\u7206",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8" cy="8.5" r="3.2"/><circle cx="16" cy="8.5" r="3.2"/><circle cx="12" cy="15.5" r="3.2"/></svg>'},knob:{tag:"\u60EF\u6027",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><line x1="12" y1="12" x2="16" y2="8"/></svg>'},slider:{tag:"\u78C1\u5438",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="3"/><line x1="9" y1="10" x2="15" y2="10"/><line x1="9" y1="14" x2="15" y2="14"/></svg>'},pen:{tag:"\u5F39\u7C27",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v14"/><path d="M9.5 6h5v10l-2.5 5-2.5-5V6z"/></svg>'},zippo:{tag:"\u91D1\u5C5E",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="10" width="12" height="11" rx="2"/><path d="M6 10l4-6h6v6"/></svg>'},toggles:{tag:"\u62E8\u6746",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="15" r="2.2"/><line x1="8" y1="13" x2="10" y2="6"/><circle cx="16" cy="15" r="2.2"/><line x1="16" y1="13" x2="14" y2="6"/></svg>'},zipper:{tag:"\u62C9\u5408",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3l4 8 4-8"/><rect x="9.5" y="11" width="5" height="6" rx="1.2"/><line x1="12" y1="17" x2="12" y2="21"/></svg>'},lock:{tag:"\u6EDA\u8F6E",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'},cradle:{tag:"\u78B0\u649E",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="5"/><line x1="8" y1="5" x2="8" y2="15"/><line x1="12" y1="5" x2="12" y2="15"/><line x1="16" y1="5" x2="16" y2="15"/><circle cx="8" cy="17" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg>'},woodfish:{tag:"\u5171\u9E23",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 13c0-4.5 3.6-7.5 8.5-7.5S20 8.5 20 13c0 3.5-3.2 5.5-7.5 5.5S4 16.5 4 13z"/><path d="M12 13.5h7.5"/></svg>'},rotary:{tag:"\u53D1\u6761",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.8"/></svg>'},camera:{tag:"\u5FEB\u95E8",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13.5" r="3.2"/></svg>'},soda:{tag:"\u5F00\u7F50",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="9.5" rx="2.5" ry="3.2"/></svg>'},popit:{tag:"\u7845\u80F6",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="9" cy="9" r="2"/><circle cx="15" cy="9" r="2"/><circle cx="9" cy="15" r="2"/><circle cx="15" cy="15" r="2"/></svg>'},velcro:{tag:"\u6495\u62C9",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="4" width="12" height="16" rx="2"/><path d="M6 12h12"/></svg>'},musicbox:{tag:"\u516B\u97F3",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/></svg>'},bolt:{tag:"\u63D2\u9500",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="8" width="14" height="8" rx="2"/><path d="M17 12h4"/></svg>'},spring:{tag:"\u5F39\u52A8",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12h3l2-5 3 10 3-10 2 5h2"/><circle cx="20" cy="12" r="2"/></svg>'},flipclock:{tag:"\u7FFB\u9875",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="4" y1="12" x2="20" y2="12"/></svg>'},thumbstick:{tag:"\u6447\u6746",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>'},calc:{tag:"\u6309\u952E",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="16" r="1"/><circle cx="15" cy="16" r="1"/></svg>'},cassette:{tag:"\u7434\u952E",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="12" r="2"/></svg>'},chain:{tag:"\u62C9\u7EF3",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 8h12l-2-4H8z"/><line x1="12" y1="8" x2="12" y2="17"/><circle cx="12" cy="19" r="2"/></svg>'},coin:{tag:"\u7FFB\u8F6C",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2"/></svg>'},typewriter:{tag:"\u56DE\u8F66",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="10" width="16" height="9" rx="2"/><path d="M7 10V5h10v5"/></svg>'},chips:{tag:"\u78B0\u649E",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="9" rx="7" ry="3.5"/><path d="M5 9v6c0 1.9 3.1 3.5 7 3.5s7-1.6 7-3.5V9"/></svg>'},snap:{tag:"\u6309\u6263",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/></svg>'},pump:{tag:"\u963B\u5C3C",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 4h6M12 4v5"/><rect x="7" y="9" width="10" height="12" rx="2.5"/></svg>'},tape:{tag:"\u56DE\u5F39",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 15h6v-3"/></svg>'},shifter:{tag:"\u5165\u6863",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 5v14M12 5v14M18 5v14M6 12h12"/></svg>'},stapler:{tag:"\u8BA2\u9488",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 17h16M5 13l14-4v4"/></svg>'},metronome:{tag:"\u8282\u62CD",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 20L10 4h4l3 16z"/><line x1="12" y1="16" x2="17" y2="7"/></svg>'},chimes:{tag:"\u6CDB\u97F3",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="5" x2="20" y2="5"/><line x1="7" y1="5" x2="7" y2="19"/><line x1="12" y1="5" x2="12" y2="16"/><line x1="17" y1="5" x2="17" y2="13"/></svg>'},book:{tag:"\u7FFB\u9875",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>'},marbles:{tag:"\u73BB\u7483",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="10" r="3.5"/><circle cx="16" cy="14" r="3.5"/></svg>'},safe:{tag:"\u91D1\u5E93",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3.5" x2="12" y2="6"/></svg>'},abacus:{tag:"\u7B97\u73E0",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="4" x2="8" y2="20"/><line x1="16" y1="4" x2="16" y2="20"/></svg>'},matchbox:{tag:"\u5212\u706B",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="10" height="14" rx="1.5"/><line x1="18" y1="9" x2="18" y2="20"/><circle cx="18" cy="7" r="2"/></svg>'},timer:{tag:"\u8BA1\u65F6",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><line x1="12" y1="13" x2="12" y2="9"/><line x1="9" y1="3" x2="15" y2="3"/></svg>'},fan:{tag:"\u98CE\u901F",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v6.3M19.4 16.2l-5.5-3.1M4.6 16.2l5.5-3.1"/></svg>'},vinyl:{tag:"\u9ED1\u80F6",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="12" r="8"/><circle cx="11" cy="12" r="2.2"/><path d="M19 5l-3 9"/></svg>'},keyring:{tag:"\u91D1\u5C5E",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="6.5" r="3"/><path d="M10 9.5l-2 10h3M14 9.5l2 10h-3"/></svg>'},parcel:{tag:"\u6495\u62C9",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="3" y1="12" x2="21" y2="12" stroke-dasharray="3 2"/></svg>'},bottlecap:{tag:"\u62E7\u5F00",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4"/></svg>'},cork:{tag:"\u62D4\u585E",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="6" rx="1"/><path d="M8 11h8v9H8z"/></svg>'},tissue:{tag:"\u62BD\u7EB8",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="12" width="16" height="8" rx="2"/><path d="M9 12c0-4 3-7 5-7 1 0 2 3 1 7"/></svg>'},watch:{tag:"\u4E0A\u94FE",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="12" r="7"/><line x1="11" y1="12" x2="11" y2="8"/><line x1="19" y1="10" x2="19" y2="14"/></svg>'},doorhandle:{tag:"\u4E0B\u538B",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="7" cy="12" r="3"/><line x1="10" y1="12" x2="20" y2="12"/></svg>'},clipper:{tag:"\u526A\u5207",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 15h16M5 10l14-3"/></svg>'},wallplug:{tag:"\u63D2\u62D4",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="8" y="7" width="8" height="10" rx="2"/><line x1="4" y1="10" x2="8" y2="10"/><line x1="4" y1="14" x2="8" y2="14"/><line x1="16" y1="12" x2="21" y2="12"/></svg>'},seatbelt:{tag:"\u5361\u6263",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V4h6v7"/><line x1="9" y1="15.5" x2="15" y2="15.5"/></svg>'},iceglass:{tag:"\u8106\u54CD",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 5h12l-1.5 14h-9L6 5z"/><rect x="9" y="9" width="4" height="4" rx="0.8"/></svg>'},ziploc:{tag:"\u9501\u9C9C",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2"/><line x1="4" y1="9" x2="20" y2="9"/><rect x="9" y="7" width="4" height="4" rx="1"/></svg>'},curtain:{tag:"\u6ED1\u8F68",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="3" y1="5" x2="21" y2="5"/><path d="M5 5v14h4V5M15 5v14h4V5"/></svg>'},sharpener:{tag:"\u624B\u6447",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="6" width="10" height="12" rx="2"/><circle cx="18" cy="12" r="2.5"/><line x1="3" y1="10" x2="6" y2="10"/></svg>'},drawer:{tag:"\u963B\u5C3C",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="6" width="16" height="12" rx="2"/><line x1="9" y1="13" x2="15" y2="13"/></svg>'},chopping:{tag:"\u5207\u83DC",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="15" width="18" height="4" rx="1.5"/><path d="M10 14L19 5l2 2-7 7z"/></svg>'},flashlight:{tag:"\u5C3E\u6309",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="9" width="12" height="6" rx="1.5"/><path d="M15 9l4-2v10l-4-2"/></svg>'},earbudcase:{tag:"\u78C1\u5438",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="14" rx="5"/><line x1="4" y1="11" x2="20" y2="11"/><circle cx="12" cy="14.5" r="1"/></svg>'},spinner:{tag:"\u98DE\u8F6C",cat:"rotate",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="5.5" r="2.6"/><circle cx="6.4" cy="15.2" r="2.6"/><circle cx="17.6" cy="15.2" r="2.6"/></svg>'},counter:{tag:"\u72C2\u6309",cat:"press",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M10 3h4v2h-4z"/><rect x="8.5" y="10" width="7" height="4" rx="1"/></svg>'},magnets:{tag:"\u6ECB\u6ECB",cat:"physics",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="8.5" cy="12" rx="3.2" ry="6.2"/><ellipse cx="15.5" cy="12" rx="3.2" ry="6.2"/></svg>'},beeropener:{tag:"\u8D77\u76D6",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 4h6v3l2 4v9H7v-9l2-4V4z"/><line x1="8" y1="4" x2="16" y2="4"/></svg>'},squeegee:{tag:"\u522E\u6C34",cat:"slide",icon:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><path d="M12 7v12"/><line x1="6" y1="10" x2="18" y2="10"/></svg>'}},ct=0,W=null,mt=!1,jt="all",pe=new Set;function Tt(r){Ka.dataset.env=r,Ia&&Ya[r]&&Ia.setAttribute("content",Ya[r])}function he(){if(!W)return;let r=W.getHint(te);Va.textContent=se(W.id,Z,te,r),qn.classList.toggle("is-faded",pe.has(W.id))}function P(r){if(pe.has(r)||(pe.add(r),setTimeout(()=>{W&&W.id===r&&he()},1100)),W&&W.id===r&&r==="switch"){let a=W.getHint(te);Va.textContent=se(W.id,Z,te,a)}}var nt=[Ee({audio:D,onEnvChange:r=>{W?.id==="board"&&Tt(r)},onInteract:()=>P("board")}),zt({audio:D,onEnvChange:r=>{W?.id==="switch"&&Tt(r)},onInteract:()=>P("switch")}),Ot({audio:D,onInteract:()=>P("keyboard")}),Gt({audio:D,onInteract:()=>P("bubbles")}),Xt({audio:D,onInteract:()=>P("knob")}),Yt({audio:D,onInteract:()=>P("slider")}),Wt({audio:D,onInteract:()=>P("pen")}),qe({audio:D,onInteract:()=>P("zippo")}),Ce({audio:D,onInteract:()=>P("toggles")}),_e({audio:D,onInteract:()=>P("zipper")}),Me({audio:D,onInteract:()=>P("lock")}),Le({audio:D,onInteract:()=>P("cradle")}),Be({audio:D,onInteract:()=>P("woodfish")}),Ae({audio:D,onInteract:()=>P("rotary")}),Pe({audio:D,onInteract:()=>P("camera")}),Re({audio:D,onInteract:()=>P("soda")}),Ie({audio:D,onInteract:()=>P("popit")}),$e({audio:D,onInteract:()=>P("velcro")}),He({audio:D,onInteract:()=>P("musicbox")}),Ne({audio:D,onInteract:()=>P("bolt")}),ze({audio:D,onInteract:()=>P("spring")}),Oe({audio:D,onInteract:()=>P("flipclock")}),Ge({audio:D,onInteract:()=>P("thumbstick")}),Xe({audio:D,onInteract:()=>P("calc")}),Ye({audio:D,onInteract:()=>P("cassette")}),We({audio:D,onEnvChange:r=>{W?.id==="chain"&&Tt(r)},onInteract:()=>P("chain")}),Ue({audio:D,onInteract:()=>P("coin")}),Ve({audio:D,onInteract:()=>P("typewriter")}),je({audio:D,onInteract:()=>P("chips")}),Ze({audio:D,onInteract:()=>P("snap")}),Qe({audio:D,onInteract:()=>P("pump")}),Je({audio:D,onInteract:()=>P("tape")}),ta({audio:D,onInteract:()=>P("shifter")}),ea({audio:D,onInteract:()=>P("stapler")}),aa({audio:D,onInteract:()=>P("metronome")}),na({audio:D,onInteract:()=>P("chimes")}),ia({audio:D,onInteract:()=>P("book")}),ra({audio:D,onInteract:()=>P("marbles")}),sa({audio:D,onInteract:()=>P("safe")}),oa({audio:D,onInteract:()=>P("abacus")}),la({audio:D,onInteract:()=>P("matchbox")}),ca({audio:D,onInteract:()=>P("timer")}),da({audio:D,onInteract:()=>P("fan")}),pa({audio:D,onInteract:()=>P("vinyl")}),ha({audio:D,onInteract:()=>P("keyring")}),fa({audio:D,onInteract:()=>P("parcel")}),ga({audio:D,onInteract:()=>P("bottlecap")}),ma({audio:D,onInteract:()=>P("cork")}),ya({audio:D,onInteract:()=>P("tissue")}),va({audio:D,onInteract:()=>P("watch")}),ba({audio:D,onInteract:()=>P("doorhandle")}),ka({audio:D,onInteract:()=>P("clipper")}),xa({audio:D,onInteract:()=>P("wallplug")}),Sa({audio:D,onInteract:()=>P("seatbelt")}),wa({audio:D,onInteract:()=>P("iceglass")}),Ta({audio:D,onInteract:()=>P("ziploc")}),Ea({audio:D,onEnvChange:r=>{W?.id==="curtain"&&Tt(r)},onInteract:()=>P("curtain")}),qa({audio:D,onInteract:()=>P("sharpener")}),Ca({audio:D,onInteract:()=>P("drawer")}),_a({audio:D,onInteract:()=>P("chopping")}),Ma({audio:D,onInteract:()=>P("flashlight")}),La({audio:D,onInteract:()=>P("earbudcase")}),Ba({audio:D,onInteract:()=>P("spinner")}),Da({audio:D,onInteract:()=>P("counter")}),Aa({audio:D,onInteract:()=>P("magnets")}),Pa({audio:D,onInteract:()=>P("beeropener")}),Ra({audio:D,onInteract:()=>P("squeegee")})],it=new Ft(nt.map(r=>r.id));Za&&(it.privacyAccepted=!0);var ee=!1,Zt=!1,yt=[],Dt=[];function ht(){return ie[Z]||ie.zh}function Wa(r){if(!r)return;let a=[],t=ht(),e=(rt.afdianUrl||"").trim(),n=(rt.kofiUrl||"").trim(),i=(rt.xUrl||"").trim();if(Z==="zh"?(e&&a.push({label:t.webUnlockSupportAfdian,href:e}),n&&a.push({label:t.webUnlockSupportKofi,href:n})):(n&&a.push({label:t.webUnlockSupportKofi,href:n}),e&&a.push({label:t.webUnlockSupportAfdian,href:e})),a.length===0&&i&&a.push({label:t.webUnlockXHint,href:i}),a.length===0){r.hidden=!0,r.innerHTML="";return}r.hidden=!1,r.innerHTML=a.map(l=>`<a class="unlock-support-link" href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label} \u2197</a>`).join("")}function tn(){let r=ht();document.documentElement.lang=Z==="en"?"en":"zh-CN",document.title=r.pageTitle,St&&(rt.galleryUrl?(St.hidden=!1,St.href=`${rt.galleryUrl}${rt.galleryUrl.includes("?")?"&":"?"}lang=${Z}`,St.setAttribute("aria-label",r.backToGalleryAria),Fa&&(Fa.textContent=r.backToGallery)):St.hidden=!0),_t&&(_t.textContent=r.langSwitchLabel,_t.setAttribute("aria-label",r.langSwitchAria)),dt&&(dt.title=r.cleanModeTitle,dt.setAttribute("aria-label",r.cleanModeAria)),Mt&&(Mt.title=r.cleanExitTitle,Mt.setAttribute("aria-label",r.cleanExitTitle)),Et&&(Et.title=r.muteTitle,Et.setAttribute("aria-label",r.muteAria)),qt&&(qt.title=r.drawerBtnTitle,qt.setAttribute("aria-label",r.drawerBtnAria)),$a&&($a.textContent=r.drawerTitle),de&&de.setAttribute("aria-label",r.drawerCloseAria),gt&&(gt.placeholder=r.searchPlaceholder);let a={all:r.catAll,press:r.catPress,slide:r.catSlide,rotate:r.catRotate,physics:r.catPhysics};ja?.querySelectorAll(".drawer-filter-pill").forEach(t=>{let e=a[t.dataset.cat];e&&(t.textContent=e)}),za&&(za.textContent=r.redeemTitle),Oa&&(Oa.textContent=r.redeemDesc),pt&&(pt.placeholder=r.redeemPlaceholder),Jt&&(Jt.textContent=r.redeemSubmit),nt.forEach((t,e)=>{let n=Ht(t.id,Z),i=yt[e]?.querySelector(".dock-label");i&&(i.textContent=n);let l=Dt[e]?.querySelector(".drawer-card-name");l&&(l.textContent=n)}),Wa(Mn),Wa(Ln),Ja.setLang(Z),fe(),ge(),he()}function fe(){let r=ht();nt.forEach((a,t)=>{let e=it.getStatus(a.id),n=Dt[t],i=yt[t];if(!n||!i)return;n.dataset.access=e,i.classList.toggle("is-locked",e==="locked");let l=n.querySelector(".drawer-card-tag");l&&(e==="daily"?l.textContent=r.statusDaily:e==="locked"?l.textContent=r.statusLocked:l.textContent=re(a.id,Z))}),Ct&&(Ct.textContent=it.isVipAll?r.vipUnlocked:r.vipUnlockBtn,Ct.classList.toggle("is-vip",it.isVipAll)),en()}function en(){if(!W||!ce)return;let r=ht(),a=!it.isAccessible(W.id);if(ce.classList.toggle("is-visible",a),ce.setAttribute("aria-hidden",String(!a)),ue.classList.toggle("is-locked-blur",a),a){let t=Ht(W.id,Z);Qa?(Vt&&(Vt.textContent=r.webUnlockBadge),Ha.textContent=r.webUnlockTitle(t),Na.textContent=r.webUnlockDesc,et&&(et.hidden=!0),st&&(st.className="unlock-primary-btn",st.textContent=r.webUnlockPrimary)):(Vt&&(Vt.textContent=r.adUnlockBadge),Ha.textContent=r.adUnlockTitle(t),Na.textContent=r.adUnlockDesc,et&&(et.hidden=!1,Zt||(et.disabled=!1,et.textContent=r.adUnlockBtn)),st&&(st.className="unlock-secondary-btn",st.textContent=r.adUnlockRedeemBtn))}}_t&&_t.addEventListener("click",()=>{D.playSwitchTouch(.5),Z=Z==="zh"?"en":"zh",Se(Z),tn()});function ae(r){ee=r,Ka.classList.toggle("is-clean-record",r),dt&&dt.setAttribute("aria-pressed",String(r))}dt&&dt.addEventListener("click",()=>{D.playSwitchTouch(.5),ae(!ee)});Mt&&Mt.addEventListener("click",()=>{D.playSwitchTouch(.5),ae(!1)});function ut(r){ot&&(ot.classList.toggle("is-open",r),ot.setAttribute("aria-hidden",String(!r)),r&&(wt.textContent="",pt.value="",setTimeout(()=>pt.focus(),60)))}Ct&&Ct.addEventListener("click",()=>{D.playSwitchTouch(.5),lt(!1),ut(!0)});st&&st.addEventListener("click",()=>{D.playSwitchTouch(.5),ut(!0)});Ga&&Ga.addEventListener("click",()=>ut(!1));ot&&ot.addEventListener("click",r=>{r.target===ot&&ut(!1)});if(Jt){let r=()=>{let a=ht();it.redeemCode(pt.value)?(D.playRatchetTick(1.1),wt.textContent=a.redeemSuccess,wt.className="redeem-feedback is-ok",fe(),setTimeout(()=>ut(!1),900)):(D.playSwitchTouch(.4),wt.textContent=Bn?a.redeemInvalidWeb:a.redeemInvalidApp,wt.className="redeem-feedback is-err")};Jt.addEventListener("click",r),pt?.addEventListener("keydown",a=>{a.key==="Enter"&&(a.preventDefault(),r())})}et&&et.addEventListener("click",async()=>{if(!W||Zt||Qa)return;let r=ht();Zt=!0,et.disabled=!0;let a=W.id;D.playSwitchTouch(.6);let t=await it.runRewardedAd(a,e=>{e>0&&(et.textContent=r.adUnlockWatching(e))});Zt=!1,et.disabled=!1,t?(D.playRatchetTick(1.15),fe()):et.textContent=r.adUnlockRetry});Lt&&!Za&&!it.privacyAccepted&&(Lt.classList.add("is-open"),Lt.setAttribute("aria-hidden","false"));Xa&&Xa.addEventListener("click",()=>{D.playSwitchTouch(.6),it.acceptPrivacy(),Lt.classList.remove("is-open"),Lt.setAttribute("aria-hidden","true")});nt.forEach((r,a)=>{ue.appendChild(r.el);let t=Dn[r.id],e=Ht(r.id,Z),n=document.createElement("button");n.type="button",n.className="dock-item",n.setAttribute("role","tab"),n.setAttribute("aria-selected","false"),n.dataset.toy=r.id,n.innerHTML=`
    <span class="dock-icon" aria-hidden="true">${t.icon}</span>
    <span class="dock-label">${e}</span>
  `,n.addEventListener("click",()=>Bt(a,!0)),En.appendChild(n),yt.push(n);let i=document.createElement("button");i.type="button",i.className="drawer-card",i.dataset.toy=r.id,i.dataset.cat=t.cat,i.dataset.search=we(r.id),i.innerHTML=`
    <span class="drawer-card-icon" aria-hidden="true">${t.icon}</span>
    <span class="drawer-card-name">${e}</span>
    <span class="drawer-card-tag">${re(r.id,Z)}</span>
  `,i.addEventListener("click",()=>{Bt(a,!0),lt(!1)}),Cn.appendChild(i),Dt.push(i)});var an=Array.from(ja.querySelectorAll(".drawer-filter-pill")),nn="";function ge(){let r=nn.trim().toLowerCase(),a=0;Dt.forEach(t=>{let e=jt==="all"||t.dataset.cat===jt,n=!r||t.dataset.search.includes(r),i=e&&n;t.hidden=!i,i&&(a+=1)}),an.forEach(t=>{let e=t.dataset.cat===jt;t.classList.toggle("is-active",e),t.setAttribute("aria-selected",String(e))}),_n.textContent=ht().drawerCount(a)}an.forEach(r=>{r.addEventListener("click",()=>{D.playSwitchTouch(.5),jt=r.dataset.cat,ge()})});gt&&gt.addEventListener("input",()=>{nn=gt.value,ge()});function lt(r){mt=r,Qt.classList.toggle("is-open",r),Qt.setAttribute("aria-hidden",String(!r)),qt.setAttribute("aria-expanded",String(r))}qt.addEventListener("click",()=>{D.playSwitchTouch(.5),lt(!mt)});de.addEventListener("click",()=>lt(!1));Qt.addEventListener("click",r=>{r.target===Qt&&lt(!1)});function Bt(r,a=!1){let t=(r%nt.length+nt.length)%nt.length;W&&t===ct||(W?.onDeactivate?.(),ct=t,W=nt[ct],nt.forEach((e,n)=>{let i=n===ct;e.el.classList.toggle("is-active",i),e.el.setAttribute("aria-hidden",String(!i)),yt[n].classList.toggle("is-active",i),yt[n].setAttribute("aria-selected",String(i)),Dt[n].classList.toggle("is-active",i)}),yt[ct].scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"}),Tt(W.getEnv()),he(),en(),a&&D.playSwitchTouch(.55))}function At(){D.ensureContext()}window.addEventListener("touchstart",At,{capture:!0,passive:!0});window.addEventListener("touchend",At,{capture:!0,passive:!0});window.addEventListener("pointerdown",At,{capture:!0,passive:!0});window.addEventListener("click",At,{capture:!0,passive:!0});window.addEventListener("keydown",At,{capture:!0,passive:!0});window.addEventListener("keydown",r=>{if(!r.repeat){if(document.activeElement===gt||document.activeElement===pt){r.code==="Escape"&&(r.preventDefault(),document.activeElement.blur(),lt(!1),ut(!1));return}if(r.code==="Escape"&&(mt||ee||ot?.classList.contains("is-open"))){r.preventDefault(),lt(!1),ut(!1),ae(!1);return}if(r.key==="h"||r.key==="H"){r.preventDefault(),ae(!ee);return}if(r.key==="g"||r.key==="G"){r.preventDefault(),lt(!mt);return}if(!(mt||ot?.classList.contains("is-open")||!it.privacyAccepted)){if(r.key==="m"||r.key==="M"){rn();return}if(r.code==="ArrowLeft"){r.preventDefault(),Bt(ct-1,!0);return}if(r.code==="ArrowRight"){r.preventDefault(),Bt(ct+1,!0);return}W?.onKeyDown?.(r)}}});window.addEventListener("keyup",r=>{mt||W?.onKeyUp?.(r)});function rn(){let r=!D.muted;D.setMuted(r),Et.setAttribute("aria-pressed",String(r)),r||D.playRatchetTick(1)}Et.addEventListener("click",rn);var Ua=performance.now();function sn(r){let a=(r-Ua)/1e3;Ua=r,W&&W.tick(a),requestAnimationFrame(sn)}var on=0;try{let r=(new URLSearchParams(window.location.search).get("toy")||"").trim().toLowerCase();if(r){let a=nt.findIndex(t=>t.id===r);a>=0&&(on=a)}}catch{}tn();Bt(on,!1);Ja.setLang(Z);requestAnimationFrame(sn);
