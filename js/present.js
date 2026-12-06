(()=>{var fu=function(n){let t=[],e=0;for(let r=0;r<n.length;r++){let s=n.charCodeAt(r);s<128?t[e++]=s:s<2048?(t[e++]=s>>6|192,t[e++]=s&63|128):(s&64512)===55296&&r+1<n.length&&(n.charCodeAt(r+1)&64512)===56320?(s=65536+((s&1023)<<10)+(n.charCodeAt(++r)&1023),t[e++]=s>>18|240,t[e++]=s>>12&63|128,t[e++]=s>>6&63|128,t[e++]=s&63|128):(t[e++]=s>>12|224,t[e++]=s>>6&63|128,t[e++]=s&63|128)}return t},hh=function(n){let t=[],e=0,r=0;for(;e<n.length;){let s=n[e++];if(s<128)t[r++]=String.fromCharCode(s);else if(s>191&&s<224){let o=n[e++];t[r++]=String.fromCharCode((s&31)<<6|o&63)}else if(s>239&&s<365){let o=n[e++],u=n[e++],l=n[e++],h=((s&7)<<18|(o&63)<<12|(u&63)<<6|l&63)-65536;t[r++]=String.fromCharCode(55296+(h>>10)),t[r++]=String.fromCharCode(56320+(h&1023))}else{let o=n[e++],u=n[e++];t[r++]=String.fromCharCode((s&15)<<12|(o&63)<<6|u&63)}}return t.join("")},mu={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,t){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();let e=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let s=0;s<n.length;s+=3){let o=n[s],u=s+1<n.length,l=u?n[s+1]:0,h=s+2<n.length,f=h?n[s+2]:0,p=o>>2,T=(o&3)<<4|l>>4,A=(l&15)<<2|f>>6,S=f&63;h||(S=64,u||(A=64)),r.push(e[p],e[T],e[A],e[S])}return r.join("")},encodeString(n,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(n):this.encodeByteArray(fu(n),t)},decodeString(n,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(n):hh(this.decodeStringToByteArray(n,t))},decodeStringToByteArray(n,t){this.init_();let e=t?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let s=0;s<n.length;){let o=e[n.charAt(s++)],l=s<n.length?e[n.charAt(s)]:0;++s;let f=s<n.length?e[n.charAt(s)]:64;++s;let T=s<n.length?e[n.charAt(s)]:64;if(++s,o==null||l==null||f==null||T==null)throw new Oi;let A=o<<2|l>>4;if(r.push(A),f!==64){let S=l<<4&240|f>>2;if(r.push(S),T!==64){let D=f<<6&192|T;r.push(D)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}},Oi=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},dh=function(n){let t=fu(n);return mu.encodeByteArray(t,!0)},En=function(n){return dh(n).replace(/\./g,"")},fh=function(n){try{return mu.decodeString(n,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function mh(){if(typeof self!="undefined")return self;if(typeof window!="undefined")return window;if(typeof global!="undefined")return global;throw new Error("Unable to locate global object.")}var ph=()=>mh().__FIREBASE_DEFAULTS__,gh=()=>{if(typeof process=="undefined"||typeof process.env=="undefined")return;let n=process.env.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},yh=()=>{if(typeof document=="undefined")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=n&&fh(n[1]);return t&&JSON.parse(t)},Mi=()=>{try{return ph()||gh()||yh()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},_h=n=>{var t,e;return(e=(t=Mi())===null||t===void 0?void 0:t.emulatorHosts)===null||e===void 0?void 0:e[n]},pu=n=>{let t=_h(n);if(!t)return;let e=t.lastIndexOf(":");if(e<=0||e+1===t.length)throw new Error(`Invalid host ${t} with no separate hostname and port!`);let r=parseInt(t.substring(e+1),10);return t[0]==="["?[t.substring(1,e-1),r]:[t.substring(0,e),r]},Fi=()=>{var n;return(n=Mi())===null||n===void 0?void 0:n.config};var gr=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,e)=>{this.resolve=t,this.reject=e})}wrapCallback(t){return(e,r)=>{e?this.reject(e):this.resolve(r),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(e):t(e,r))}}};function gu(n,t){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');let e={alg:"none",type:"JWT"},r=t||"demo-project",s=n.iat||0,o=n.sub||n.user_id;if(!o)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");let u=Object.assign({iss:`https://securetoken.google.com/${r}`,aud:r,iat:s,exp:s+3600,auth_time:s,sub:o,user_id:o,firebase:{sign_in_provider:"custom",identities:{}}},n);return[En(JSON.stringify(e)),En(JSON.stringify(u)),""].join(".")}function yu(){return typeof navigator!="undefined"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function wh(){var n;let t=(n=Mi())===null||n===void 0?void 0:n.forceEnvironment;if(t==="node")return!0;if(t==="browser")return!1;try{return Object.prototype.toString.call(global.process)==="[object process]"}catch{return!1}}function _u(){return!wh()&&!!navigator.userAgent&&navigator.userAgent.includes("Safari")&&!navigator.userAgent.includes("Chrome")}function Li(){try{return typeof indexedDB=="object"}catch{return!1}}function wu(){return new Promise((n,t)=>{try{let e=!0,r="validate-browser-context-for-indexeddb-analytics-module",s=self.indexedDB.open(r);s.onsuccess=()=>{s.result.close(),e||self.indexedDB.deleteDatabase(r),n(!0)},s.onupgradeneeded=()=>{e=!1},s.onerror=()=>{var o;t(((o=s.error)===null||o===void 0?void 0:o.message)||"")}}catch(e){t(e)}})}var vh="FirebaseError",Lt=class n extends Error{constructor(t,e,r){super(e),this.code=t,this.customData=r,this.name=vh,Object.setPrototypeOf(this,n.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,In.prototype.create)}},In=class{constructor(t,e,r){this.service=t,this.serviceName=e,this.errors=r}create(t,...e){let r=e[0]||{},s=`${this.service}/${t}`,o=this.errors[t],u=o?Eh(o,r):"Error",l=`${this.serviceName}: ${u} (${s}).`;return new Lt(s,l,r)}};function Eh(n,t){return n.replace(Ih,(e,r)=>{let s=t[r];return s!=null?String(s):`<${r}?>`})}var Ih=/\{\$([^}]+)}/g;function Tn(n,t){if(n===t)return!0;let e=Object.keys(n),r=Object.keys(t);for(let s of e){if(!r.includes(s))return!1;let o=n[s],u=t[s];if(du(o)&&du(u)){if(!Tn(o,u))return!1}else if(o!==u)return!1}for(let s of r)if(!e.includes(s))return!1;return!0}function du(n){return n!==null&&typeof n=="object"}var Rm=4*60*60*1e3;function xe(n){return n&&n._delegate?n._delegate:n}var Bt=class{constructor(t,e,r){this.name=t,this.instanceFactory=e,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var he="[DEFAULT]";var Bi=class{constructor(t,e){this.name=t,this.container=e,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let e=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(e)){let r=new gr;if(this.instancesDeferred.set(e,r),this.isInitialized(e)||this.shouldAutoInitialize())try{let s=this.getOrInitializeService({instanceIdentifier:e});s&&r.resolve(s)}catch{}}return this.instancesDeferred.get(e).promise}getImmediate(t){var e;let r=this.normalizeInstanceIdentifier(t==null?void 0:t.identifier),s=(e=t==null?void 0:t.optional)!==null&&e!==void 0?e:!1;if(this.isInitialized(r)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:r})}catch(o){if(s)return null;throw o}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(bh(t))try{this.getOrInitializeService({instanceIdentifier:he})}catch{}for(let[e,r]of this.instancesDeferred.entries()){let s=this.normalizeInstanceIdentifier(e);try{let o=this.getOrInitializeService({instanceIdentifier:s});r.resolve(o)}catch{}}}}clearInstance(t=he){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(e=>"INTERNAL"in e).map(e=>e.INTERNAL.delete()),...t.filter(e=>"_delete"in e).map(e=>e._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=he){return this.instances.has(t)}getOptions(t=he){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:e={}}=t,r=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let s=this.getOrInitializeService({instanceIdentifier:r,options:e});for(let[o,u]of this.instancesDeferred.entries()){let l=this.normalizeInstanceIdentifier(o);r===l&&u.resolve(s)}return s}onInit(t,e){var r;let s=this.normalizeInstanceIdentifier(e),o=(r=this.onInitCallbacks.get(s))!==null&&r!==void 0?r:new Set;o.add(t),this.onInitCallbacks.set(s,o);let u=this.instances.get(s);return u&&t(u,s),()=>{o.delete(t)}}invokeOnInitCallbacks(t,e){let r=this.onInitCallbacks.get(e);if(r)for(let s of r)try{s(t,e)}catch{}}getOrInitializeService({instanceIdentifier:t,options:e={}}){let r=this.instances.get(t);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:Th(t),options:e}),this.instances.set(t,r),this.instancesOptions.set(t,e),this.invokeOnInitCallbacks(r,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,r)}catch{}return r||null}normalizeInstanceIdentifier(t=he){return this.component?this.component.multipleInstances?t:he:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function Th(n){return n===he?void 0:n}function bh(n){return n.instantiationMode==="EAGER"}var yr=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let e=this.getProvider(t.name);if(e.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);e.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let e=new Bi(t,this);return this.providers.set(t,e),e}getProviders(){return Array.from(this.providers.values())}};var Ah=[],z;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(z||(z={}));var Sh={debug:z.DEBUG,verbose:z.VERBOSE,info:z.INFO,warn:z.WARN,error:z.ERROR,silent:z.SILENT},Rh=z.INFO,Ph={[z.DEBUG]:"log",[z.VERBOSE]:"log",[z.INFO]:"info",[z.WARN]:"warn",[z.ERROR]:"error"},xh=(n,t,...e)=>{if(t<n.logLevel)return;let r=new Date().toISOString(),s=Ph[t];if(s)console[s](`[${r}]  ${n.name}:`,...e);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},Ce=class{constructor(t){this.name=t,this._logLevel=Rh,this._logHandler=xh,this._userLogHandler=null,Ah.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in z))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?Sh[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,z.DEBUG,...t),this._logHandler(this,z.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,z.VERBOSE,...t),this._logHandler(this,z.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,z.INFO,...t),this._logHandler(this,z.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,z.WARN,...t),this._logHandler(this,z.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,z.ERROR,...t),this._logHandler(this,z.ERROR,...t)}};var Ch=(n,t)=>t.some(e=>n instanceof e),vu,Eu;function Dh(){return vu||(vu=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Vh(){return Eu||(Eu=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Iu=new WeakMap,qi=new WeakMap,Tu=new WeakMap,Ui=new WeakMap,zi=new WeakMap;function Nh(n){let t=new Promise((e,r)=>{let s=()=>{n.removeEventListener("success",o),n.removeEventListener("error",u)},o=()=>{e(Rt(n.result)),s()},u=()=>{r(n.error),s()};n.addEventListener("success",o),n.addEventListener("error",u)});return t.then(e=>{e instanceof IDBCursor&&Iu.set(e,n)}).catch(()=>{}),zi.set(t,n),t}function kh(n){if(qi.has(n))return;let t=new Promise((e,r)=>{let s=()=>{n.removeEventListener("complete",o),n.removeEventListener("error",u),n.removeEventListener("abort",u)},o=()=>{e(),s()},u=()=>{r(n.error||new DOMException("AbortError","AbortError")),s()};n.addEventListener("complete",o),n.addEventListener("error",u),n.addEventListener("abort",u)});qi.set(n,t)}var ji={get(n,t,e){if(n instanceof IDBTransaction){if(t==="done")return qi.get(n);if(t==="objectStoreNames")return n.objectStoreNames||Tu.get(n);if(t==="store")return e.objectStoreNames[1]?void 0:e.objectStore(e.objectStoreNames[0])}return Rt(n[t])},set(n,t,e){return n[t]=e,!0},has(n,t){return n instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in n}};function bu(n){ji=n(ji)}function Oh(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...e){let r=n.call(_r(this),t,...e);return Tu.set(r,t.sort?t.sort():[t]),Rt(r)}:Vh().includes(n)?function(...t){return n.apply(_r(this),t),Rt(Iu.get(this))}:function(...t){return Rt(n.apply(_r(this),t))}}function Mh(n){return typeof n=="function"?Oh(n):(n instanceof IDBTransaction&&kh(n),Ch(n,Dh())?new Proxy(n,ji):n)}function Rt(n){if(n instanceof IDBRequest)return Nh(n);if(Ui.has(n))return Ui.get(n);let t=Mh(n);return t!==n&&(Ui.set(n,t),zi.set(t,n)),t}var _r=n=>zi.get(n);function Su(n,t,{blocked:e,upgrade:r,blocking:s,terminated:o}={}){let u=indexedDB.open(n,t),l=Rt(u);return r&&u.addEventListener("upgradeneeded",h=>{r(Rt(u.result),h.oldVersion,h.newVersion,Rt(u.transaction),h)}),e&&u.addEventListener("blocked",h=>e(h.oldVersion,h.newVersion,h)),l.then(h=>{o&&h.addEventListener("close",()=>o()),s&&h.addEventListener("versionchange",f=>s(f.oldVersion,f.newVersion,f))}).catch(()=>{}),l}var Fh=["get","getKey","getAll","getAllKeys","count"],Lh=["put","add","delete","clear"],Gi=new Map;function Au(n,t){if(!(n instanceof IDBDatabase&&!(t in n)&&typeof t=="string"))return;if(Gi.get(t))return Gi.get(t);let e=t.replace(/FromIndex$/,""),r=t!==e,s=Lh.includes(e);if(!(e in(r?IDBIndex:IDBObjectStore).prototype)||!(s||Fh.includes(e)))return;let o=async function(u,...l){let h=this.transaction(u,s?"readwrite":"readonly"),f=h.store;return r&&(f=f.index(l.shift())),(await Promise.all([f[e](...l),s&&h.done]))[0]};return Gi.set(t,o),o}bu(n=>({...n,get:(t,e,r)=>Au(t,e)||n.get(t,e,r),has:(t,e)=>!!Au(t,e)||n.has(t,e)}));var Ki=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(e=>{if(Bh(e)){let r=e.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(e=>e).join(" ")}};function Bh(n){let t=n.getComponent();return(t==null?void 0:t.type)==="VERSION"}var Qi="@firebase/app",Ru="0.10.13";var Ut=new Ce("@firebase/app"),Uh="@firebase/app-compat",qh="@firebase/analytics-compat",jh="@firebase/analytics",zh="@firebase/app-check-compat",Gh="@firebase/app-check",$h="@firebase/auth",Kh="@firebase/auth-compat",Qh="@firebase/database",Wh="@firebase/data-connect",Hh="@firebase/database-compat",Jh="@firebase/functions",Yh="@firebase/functions-compat",Xh="@firebase/installations",Zh="@firebase/installations-compat",td="@firebase/messaging",ed="@firebase/messaging-compat",nd="@firebase/performance",rd="@firebase/performance-compat",id="@firebase/remote-config",sd="@firebase/remote-config-compat",od="@firebase/storage",ad="@firebase/storage-compat",ud="@firebase/firestore",cd="@firebase/vertexai-preview",ld="@firebase/firestore-compat",hd="firebase",dd="10.14.1";var Wi="[DEFAULT]",fd={[Qi]:"fire-core",[Uh]:"fire-core-compat",[jh]:"fire-analytics",[qh]:"fire-analytics-compat",[Gh]:"fire-app-check",[zh]:"fire-app-check-compat",[$h]:"fire-auth",[Kh]:"fire-auth-compat",[Qh]:"fire-rtdb",[Wh]:"fire-data-connect",[Hh]:"fire-rtdb-compat",[Jh]:"fire-fn",[Yh]:"fire-fn-compat",[Xh]:"fire-iid",[Zh]:"fire-iid-compat",[td]:"fire-fcm",[ed]:"fire-fcm-compat",[nd]:"fire-perf",[rd]:"fire-perf-compat",[id]:"fire-rc",[sd]:"fire-rc-compat",[od]:"fire-gcs",[ad]:"fire-gcs-compat",[ud]:"fire-fst",[ld]:"fire-fst-compat",[cd]:"fire-vertex","fire-js":"fire-js",[hd]:"fire-js-all"};var wr=new Map,md=new Map,Hi=new Map;function Pu(n,t){try{n.container.addComponent(t)}catch(e){Ut.debug(`Component ${t.name} failed to register with FirebaseApp ${n.name}`,e)}}function bn(n){let t=n.name;if(Hi.has(t))return Ut.debug(`There were multiple attempts to register component ${t}.`),!1;Hi.set(t,n);for(let e of wr.values())Pu(e,n);for(let e of md.values())Pu(e,n);return!0}function Vu(n,t){let e=n.container.getProvider("heartbeat").getImmediate({optional:!0});return e&&e.triggerHeartbeat(),n.container.getProvider(t)}var pd={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Zt=new In("app","Firebase",pd);var Ji=class{constructor(t,e,r){this._isDeleted=!1,this._options=Object.assign({},t),this._config=Object.assign({},e),this._name=e.name,this._automaticDataCollectionEnabled=e.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new Bt("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw Zt.create("app-deleted",{appName:this._name})}};var Nu=dd;function Zi(n,t={}){let e=n;typeof t!="object"&&(t={name:t});let r=Object.assign({name:Wi,automaticDataCollectionEnabled:!1},t),s=r.name;if(typeof s!="string"||!s)throw Zt.create("bad-app-name",{appName:String(s)});if(e||(e=Fi()),!e)throw Zt.create("no-options");let o=wr.get(s);if(o){if(Tn(e,o.options)&&Tn(r,o.config))return o;throw Zt.create("duplicate-app",{appName:s})}let u=new yr(s);for(let h of Hi.values())u.addComponent(h);let l=new Ji(e,r,u);return wr.set(s,l),l}function ku(n=Wi){let t=wr.get(n);if(!t&&n===Wi&&Fi())return Zi();if(!t)throw Zt.create("no-app",{appName:n});return t}function te(n,t,e){var r;let s=(r=fd[n])!==null&&r!==void 0?r:n;e&&(s+=`-${e}`);let o=s.match(/\s|\//),u=t.match(/\s|\//);if(o||u){let l=[`Unable to register library "${s}" with version "${t}":`];o&&l.push(`library name "${s}" contains illegal characters (whitespace or "/")`),o&&u&&l.push("and"),u&&l.push(`version name "${t}" contains illegal characters (whitespace or "/")`),Ut.warn(l.join(" "));return}bn(new Bt(`${s}-version`,()=>({library:s,version:t}),"VERSION"))}var gd="firebase-heartbeat-database",yd=1,An="firebase-heartbeat-store",$i=null;function Ou(){return $i||($i=Su(gd,yd,{upgrade:(n,t)=>{switch(t){case 0:try{n.createObjectStore(An)}catch(e){console.warn(e)}}}}).catch(n=>{throw Zt.create("idb-open",{originalErrorMessage:n.message})})),$i}async function _d(n){try{let e=(await Ou()).transaction(An),r=await e.objectStore(An).get(Mu(n));return await e.done,r}catch(t){if(t instanceof Lt)Ut.warn(t.message);else{let e=Zt.create("idb-get",{originalErrorMessage:t==null?void 0:t.message});Ut.warn(e.message)}}}async function xu(n,t){try{let r=(await Ou()).transaction(An,"readwrite");await r.objectStore(An).put(t,Mu(n)),await r.done}catch(e){if(e instanceof Lt)Ut.warn(e.message);else{let r=Zt.create("idb-set",{originalErrorMessage:e==null?void 0:e.message});Ut.warn(r.message)}}}function Mu(n){return`${n.name}!${n.options.appId}`}var wd=1024,vd=30*24*60*60*1e3,Yi=class{constructor(t){this.container=t,this._heartbeatsCache=null;let e=this.container.getProvider("app").getImmediate();this._storage=new Xi(e),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){var t,e;try{let s=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),o=Cu();return((t=this._heartbeatsCache)===null||t===void 0?void 0:t.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===o||this._heartbeatsCache.heartbeats.some(u=>u.date===o)?void 0:(this._heartbeatsCache.heartbeats.push({date:o,agent:s}),this._heartbeatsCache.heartbeats=this._heartbeatsCache.heartbeats.filter(u=>{let l=new Date(u.date).valueOf();return Date.now()-l<=vd}),this._storage.overwrite(this._heartbeatsCache))}catch(r){Ut.warn(r)}}async getHeartbeatsHeader(){var t;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((t=this._heartbeatsCache)===null||t===void 0?void 0:t.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";let e=Cu(),{heartbeatsToSend:r,unsentEntries:s}=Ed(this._heartbeatsCache.heartbeats),o=En(JSON.stringify({version:2,heartbeats:r}));return this._heartbeatsCache.lastSentHeartbeatDate=e,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),o}catch(e){return Ut.warn(e),""}}};function Cu(){return new Date().toISOString().substring(0,10)}function Ed(n,t=wd){let e=[],r=n.slice();for(let s of n){let o=e.find(u=>u.agent===s.agent);if(o){if(o.dates.push(s.date),Du(e)>t){o.dates.pop();break}}else if(e.push({agent:s.agent,dates:[s.date]}),Du(e)>t){e.pop();break}r=r.slice(1)}return{heartbeatsToSend:e,unsentEntries:r}}var Xi=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Li()?wu().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let e=await _d(this.app);return e!=null&&e.heartbeats?e:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){var e;if(await this._canUseIndexedDBPromise){let s=await this.read();return xu(this.app,{lastSentHeartbeatDate:(e=t.lastSentHeartbeatDate)!==null&&e!==void 0?e:s.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){var e;if(await this._canUseIndexedDBPromise){let s=await this.read();return xu(this.app,{lastSentHeartbeatDate:(e=t.lastSentHeartbeatDate)!==null&&e!==void 0?e:s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...t.heartbeats]})}else return}};function Du(n){return En(JSON.stringify({version:2,heartbeats:n})).length}function Id(n){bn(new Bt("platform-logger",t=>new Ki(t),"PRIVATE")),bn(new Bt("heartbeat",t=>new Yi(t),"PRIVATE")),te(Qi,Ru,n),te(Qi,Ru,"esm2017"),te("fire-js","")}Id("");var Td="firebase",bd="10.14.1";te(Td,bd,"app");var Fu=typeof globalThis!="undefined"?globalThis:typeof window!="undefined"?window:typeof global!="undefined"?global:typeof self!="undefined"?self:{},Lu={};var ee,ts;(function(){var n;function t(w,m){function y(){}y.prototype=m.prototype,w.D=m.prototype,w.prototype=new y,w.prototype.constructor=w,w.C=function(_,v,I){for(var g=Array(arguments.length-2),Ot=2;Ot<arguments.length;Ot++)g[Ot-2]=arguments[Ot];return m.prototype[v].apply(_,g)}}function e(){this.blockSize=-1}function r(){this.blockSize=-1,this.blockSize=64,this.g=Array(4),this.B=Array(this.blockSize),this.o=this.h=0,this.s()}t(r,e),r.prototype.s=function(){this.g[0]=1732584193,this.g[1]=4023233417,this.g[2]=2562383102,this.g[3]=271733878,this.o=this.h=0};function s(w,m,y){y||(y=0);var _=Array(16);if(typeof m=="string")for(var v=0;16>v;++v)_[v]=m.charCodeAt(y++)|m.charCodeAt(y++)<<8|m.charCodeAt(y++)<<16|m.charCodeAt(y++)<<24;else for(v=0;16>v;++v)_[v]=m[y++]|m[y++]<<8|m[y++]<<16|m[y++]<<24;m=w.g[0],y=w.g[1],v=w.g[2];var I=w.g[3],g=m+(I^y&(v^I))+_[0]+3614090360&4294967295;m=y+(g<<7&4294967295|g>>>25),g=I+(v^m&(y^v))+_[1]+3905402710&4294967295,I=m+(g<<12&4294967295|g>>>20),g=v+(y^I&(m^y))+_[2]+606105819&4294967295,v=I+(g<<17&4294967295|g>>>15),g=y+(m^v&(I^m))+_[3]+3250441966&4294967295,y=v+(g<<22&4294967295|g>>>10),g=m+(I^y&(v^I))+_[4]+4118548399&4294967295,m=y+(g<<7&4294967295|g>>>25),g=I+(v^m&(y^v))+_[5]+1200080426&4294967295,I=m+(g<<12&4294967295|g>>>20),g=v+(y^I&(m^y))+_[6]+2821735955&4294967295,v=I+(g<<17&4294967295|g>>>15),g=y+(m^v&(I^m))+_[7]+4249261313&4294967295,y=v+(g<<22&4294967295|g>>>10),g=m+(I^y&(v^I))+_[8]+1770035416&4294967295,m=y+(g<<7&4294967295|g>>>25),g=I+(v^m&(y^v))+_[9]+2336552879&4294967295,I=m+(g<<12&4294967295|g>>>20),g=v+(y^I&(m^y))+_[10]+4294925233&4294967295,v=I+(g<<17&4294967295|g>>>15),g=y+(m^v&(I^m))+_[11]+2304563134&4294967295,y=v+(g<<22&4294967295|g>>>10),g=m+(I^y&(v^I))+_[12]+1804603682&4294967295,m=y+(g<<7&4294967295|g>>>25),g=I+(v^m&(y^v))+_[13]+4254626195&4294967295,I=m+(g<<12&4294967295|g>>>20),g=v+(y^I&(m^y))+_[14]+2792965006&4294967295,v=I+(g<<17&4294967295|g>>>15),g=y+(m^v&(I^m))+_[15]+1236535329&4294967295,y=v+(g<<22&4294967295|g>>>10),g=m+(v^I&(y^v))+_[1]+4129170786&4294967295,m=y+(g<<5&4294967295|g>>>27),g=I+(y^v&(m^y))+_[6]+3225465664&4294967295,I=m+(g<<9&4294967295|g>>>23),g=v+(m^y&(I^m))+_[11]+643717713&4294967295,v=I+(g<<14&4294967295|g>>>18),g=y+(I^m&(v^I))+_[0]+3921069994&4294967295,y=v+(g<<20&4294967295|g>>>12),g=m+(v^I&(y^v))+_[5]+3593408605&4294967295,m=y+(g<<5&4294967295|g>>>27),g=I+(y^v&(m^y))+_[10]+38016083&4294967295,I=m+(g<<9&4294967295|g>>>23),g=v+(m^y&(I^m))+_[15]+3634488961&4294967295,v=I+(g<<14&4294967295|g>>>18),g=y+(I^m&(v^I))+_[4]+3889429448&4294967295,y=v+(g<<20&4294967295|g>>>12),g=m+(v^I&(y^v))+_[9]+568446438&4294967295,m=y+(g<<5&4294967295|g>>>27),g=I+(y^v&(m^y))+_[14]+3275163606&4294967295,I=m+(g<<9&4294967295|g>>>23),g=v+(m^y&(I^m))+_[3]+4107603335&4294967295,v=I+(g<<14&4294967295|g>>>18),g=y+(I^m&(v^I))+_[8]+1163531501&4294967295,y=v+(g<<20&4294967295|g>>>12),g=m+(v^I&(y^v))+_[13]+2850285829&4294967295,m=y+(g<<5&4294967295|g>>>27),g=I+(y^v&(m^y))+_[2]+4243563512&4294967295,I=m+(g<<9&4294967295|g>>>23),g=v+(m^y&(I^m))+_[7]+1735328473&4294967295,v=I+(g<<14&4294967295|g>>>18),g=y+(I^m&(v^I))+_[12]+2368359562&4294967295,y=v+(g<<20&4294967295|g>>>12),g=m+(y^v^I)+_[5]+4294588738&4294967295,m=y+(g<<4&4294967295|g>>>28),g=I+(m^y^v)+_[8]+2272392833&4294967295,I=m+(g<<11&4294967295|g>>>21),g=v+(I^m^y)+_[11]+1839030562&4294967295,v=I+(g<<16&4294967295|g>>>16),g=y+(v^I^m)+_[14]+4259657740&4294967295,y=v+(g<<23&4294967295|g>>>9),g=m+(y^v^I)+_[1]+2763975236&4294967295,m=y+(g<<4&4294967295|g>>>28),g=I+(m^y^v)+_[4]+1272893353&4294967295,I=m+(g<<11&4294967295|g>>>21),g=v+(I^m^y)+_[7]+4139469664&4294967295,v=I+(g<<16&4294967295|g>>>16),g=y+(v^I^m)+_[10]+3200236656&4294967295,y=v+(g<<23&4294967295|g>>>9),g=m+(y^v^I)+_[13]+681279174&4294967295,m=y+(g<<4&4294967295|g>>>28),g=I+(m^y^v)+_[0]+3936430074&4294967295,I=m+(g<<11&4294967295|g>>>21),g=v+(I^m^y)+_[3]+3572445317&4294967295,v=I+(g<<16&4294967295|g>>>16),g=y+(v^I^m)+_[6]+76029189&4294967295,y=v+(g<<23&4294967295|g>>>9),g=m+(y^v^I)+_[9]+3654602809&4294967295,m=y+(g<<4&4294967295|g>>>28),g=I+(m^y^v)+_[12]+3873151461&4294967295,I=m+(g<<11&4294967295|g>>>21),g=v+(I^m^y)+_[15]+530742520&4294967295,v=I+(g<<16&4294967295|g>>>16),g=y+(v^I^m)+_[2]+3299628645&4294967295,y=v+(g<<23&4294967295|g>>>9),g=m+(v^(y|~I))+_[0]+4096336452&4294967295,m=y+(g<<6&4294967295|g>>>26),g=I+(y^(m|~v))+_[7]+1126891415&4294967295,I=m+(g<<10&4294967295|g>>>22),g=v+(m^(I|~y))+_[14]+2878612391&4294967295,v=I+(g<<15&4294967295|g>>>17),g=y+(I^(v|~m))+_[5]+4237533241&4294967295,y=v+(g<<21&4294967295|g>>>11),g=m+(v^(y|~I))+_[12]+1700485571&4294967295,m=y+(g<<6&4294967295|g>>>26),g=I+(y^(m|~v))+_[3]+2399980690&4294967295,I=m+(g<<10&4294967295|g>>>22),g=v+(m^(I|~y))+_[10]+4293915773&4294967295,v=I+(g<<15&4294967295|g>>>17),g=y+(I^(v|~m))+_[1]+2240044497&4294967295,y=v+(g<<21&4294967295|g>>>11),g=m+(v^(y|~I))+_[8]+1873313359&4294967295,m=y+(g<<6&4294967295|g>>>26),g=I+(y^(m|~v))+_[15]+4264355552&4294967295,I=m+(g<<10&4294967295|g>>>22),g=v+(m^(I|~y))+_[6]+2734768916&4294967295,v=I+(g<<15&4294967295|g>>>17),g=y+(I^(v|~m))+_[13]+1309151649&4294967295,y=v+(g<<21&4294967295|g>>>11),g=m+(v^(y|~I))+_[4]+4149444226&4294967295,m=y+(g<<6&4294967295|g>>>26),g=I+(y^(m|~v))+_[11]+3174756917&4294967295,I=m+(g<<10&4294967295|g>>>22),g=v+(m^(I|~y))+_[2]+718787259&4294967295,v=I+(g<<15&4294967295|g>>>17),g=y+(I^(v|~m))+_[9]+3951481745&4294967295,w.g[0]=w.g[0]+m&4294967295,w.g[1]=w.g[1]+(v+(g<<21&4294967295|g>>>11))&4294967295,w.g[2]=w.g[2]+v&4294967295,w.g[3]=w.g[3]+I&4294967295}r.prototype.u=function(w,m){m===void 0&&(m=w.length);for(var y=m-this.blockSize,_=this.B,v=this.h,I=0;I<m;){if(v==0)for(;I<=y;)s(this,w,I),I+=this.blockSize;if(typeof w=="string"){for(;I<m;)if(_[v++]=w.charCodeAt(I++),v==this.blockSize){s(this,_),v=0;break}}else for(;I<m;)if(_[v++]=w[I++],v==this.blockSize){s(this,_),v=0;break}}this.h=v,this.o+=m},r.prototype.v=function(){var w=Array((56>this.h?this.blockSize:2*this.blockSize)-this.h);w[0]=128;for(var m=1;m<w.length-8;++m)w[m]=0;var y=8*this.o;for(m=w.length-8;m<w.length;++m)w[m]=y&255,y/=256;for(this.u(w),w=Array(16),m=y=0;4>m;++m)for(var _=0;32>_;_+=8)w[y++]=this.g[m]>>>_&255;return w};function o(w,m){var y=l;return Object.prototype.hasOwnProperty.call(y,w)?y[w]:y[w]=m(w)}function u(w,m){this.h=m;for(var y=[],_=!0,v=w.length-1;0<=v;v--){var I=w[v]|0;_&&I==m||(y[v]=I,_=!1)}this.g=y}var l={};function h(w){return-128<=w&&128>w?o(w,function(m){return new u([m|0],0>m?-1:0)}):new u([w|0],0>w?-1:0)}function f(w){if(isNaN(w)||!isFinite(w))return T;if(0>w)return C(f(-w));for(var m=[],y=1,_=0;w>=y;_++)m[_]=w/y|0,y*=4294967296;return new u(m,0)}function p(w,m){if(w.length==0)throw Error("number format error: empty string");if(m=m||10,2>m||36<m)throw Error("radix out of range: "+m);if(w.charAt(0)=="-")return C(p(w.substring(1),m));if(0<=w.indexOf("-"))throw Error('number format error: interior "-" character');for(var y=f(Math.pow(m,8)),_=T,v=0;v<w.length;v+=8){var I=Math.min(8,w.length-v),g=parseInt(w.substring(v,v+I),m);8>I?(I=f(Math.pow(m,I)),_=_.j(I).add(f(g))):(_=_.j(y),_=_.add(f(g)))}return _}var T=h(0),A=h(1),S=h(16777216);n=u.prototype,n.m=function(){if(N(this))return-C(this).m();for(var w=0,m=1,y=0;y<this.g.length;y++){var _=this.i(y);w+=(0<=_?_:4294967296+_)*m,m*=4294967296}return w},n.toString=function(w){if(w=w||10,2>w||36<w)throw Error("radix out of range: "+w);if(D(this))return"0";if(N(this))return"-"+C(this).toString(w);for(var m=f(Math.pow(w,6)),y=this,_="";;){var v=K(y,m).g;y=U(y,v.j(m));var I=((0<y.g.length?y.g[0]:y.h)>>>0).toString(w);if(y=v,D(y))return I+_;for(;6>I.length;)I="0"+I;_=I+_}},n.i=function(w){return 0>w?0:w<this.g.length?this.g[w]:this.h};function D(w){if(w.h!=0)return!1;for(var m=0;m<w.g.length;m++)if(w.g[m]!=0)return!1;return!0}function N(w){return w.h==-1}n.l=function(w){return w=U(this,w),N(w)?-1:D(w)?0:1};function C(w){for(var m=w.g.length,y=[],_=0;_<m;_++)y[_]=~w.g[_];return new u(y,~w.h).add(A)}n.abs=function(){return N(this)?C(this):this},n.add=function(w){for(var m=Math.max(this.g.length,w.g.length),y=[],_=0,v=0;v<=m;v++){var I=_+(this.i(v)&65535)+(w.i(v)&65535),g=(I>>>16)+(this.i(v)>>>16)+(w.i(v)>>>16);_=g>>>16,I&=65535,g&=65535,y[v]=g<<16|I}return new u(y,y[y.length-1]&-2147483648?-1:0)};function U(w,m){return w.add(C(m))}n.j=function(w){if(D(this)||D(w))return T;if(N(this))return N(w)?C(this).j(C(w)):C(C(this).j(w));if(N(w))return C(this.j(C(w)));if(0>this.l(S)&&0>w.l(S))return f(this.m()*w.m());for(var m=this.g.length+w.g.length,y=[],_=0;_<2*m;_++)y[_]=0;for(_=0;_<this.g.length;_++)for(var v=0;v<w.g.length;v++){var I=this.i(_)>>>16,g=this.i(_)&65535,Ot=w.i(v)>>>16,en=w.i(v)&65535;y[2*_+2*v]+=g*en,j(y,2*_+2*v),y[2*_+2*v+1]+=I*en,j(y,2*_+2*v+1),y[2*_+2*v+1]+=g*Ot,j(y,2*_+2*v+1),y[2*_+2*v+2]+=I*Ot,j(y,2*_+2*v+2)}for(_=0;_<m;_++)y[_]=y[2*_+1]<<16|y[2*_];for(_=m;_<2*m;_++)y[_]=0;return new u(y,0)};function j(w,m){for(;(w[m]&65535)!=w[m];)w[m+1]+=w[m]>>>16,w[m]&=65535,m++}function F(w,m){this.g=w,this.h=m}function K(w,m){if(D(m))throw Error("division by zero");if(D(w))return new F(T,T);if(N(w))return m=K(C(w),m),new F(C(m.g),C(m.h));if(N(m))return m=K(w,C(m)),new F(C(m.g),m.h);if(30<w.g.length){if(N(w)||N(m))throw Error("slowDivide_ only works with positive integers.");for(var y=A,_=m;0>=_.l(w);)y=et(y),_=et(_);var v=$(y,1),I=$(_,1);for(_=$(_,2),y=$(y,2);!D(_);){var g=I.add(_);0>=g.l(w)&&(v=v.add(y),I=g),_=$(_,1),y=$(y,1)}return m=U(w,v.j(m)),new F(v,m)}for(v=T;0<=w.l(m);){for(y=Math.max(1,Math.floor(w.m()/m.m())),_=Math.ceil(Math.log(y)/Math.LN2),_=48>=_?1:Math.pow(2,_-48),I=f(y),g=I.j(m);N(g)||0<g.l(w);)y-=_,I=f(y),g=I.j(m);D(I)&&(I=A),v=v.add(I),w=U(w,g)}return new F(v,w)}n.A=function(w){return K(this,w).h},n.and=function(w){for(var m=Math.max(this.g.length,w.g.length),y=[],_=0;_<m;_++)y[_]=this.i(_)&w.i(_);return new u(y,this.h&w.h)},n.or=function(w){for(var m=Math.max(this.g.length,w.g.length),y=[],_=0;_<m;_++)y[_]=this.i(_)|w.i(_);return new u(y,this.h|w.h)},n.xor=function(w){for(var m=Math.max(this.g.length,w.g.length),y=[],_=0;_<m;_++)y[_]=this.i(_)^w.i(_);return new u(y,this.h^w.h)};function et(w){for(var m=w.g.length+1,y=[],_=0;_<m;_++)y[_]=w.i(_)<<1|w.i(_-1)>>>31;return new u(y,w.h)}function $(w,m){var y=m>>5;m%=32;for(var _=w.g.length-y,v=[],I=0;I<_;I++)v[I]=0<m?w.i(I+y)>>>m|w.i(I+y+1)<<32-m:w.i(I+y);return new u(v,w.h)}r.prototype.digest=r.prototype.v,r.prototype.reset=r.prototype.s,r.prototype.update=r.prototype.u,ts=Lu.Md5=r,u.prototype.add=u.prototype.add,u.prototype.multiply=u.prototype.j,u.prototype.modulo=u.prototype.A,u.prototype.compare=u.prototype.l,u.prototype.toNumber=u.prototype.m,u.prototype.toString=u.prototype.toString,u.prototype.getBits=u.prototype.i,u.fromNumber=f,u.fromString=p,ee=Lu.Integer=u}).apply(typeof Fu!="undefined"?Fu:typeof self!="undefined"?self:typeof window!="undefined"?window:{});var vr=typeof globalThis!="undefined"?globalThis:typeof window!="undefined"?window:typeof global!="undefined"?global:typeof self!="undefined"?self:{},qt={};var es,Ad,De,ns,Sn,Er,rs,is,ss;(function(){var n,t=typeof Object.defineProperties=="function"?Object.defineProperty:function(i,a,c){return i==Array.prototype||i==Object.prototype||(i[a]=c.value),i};function e(i){i=[typeof globalThis=="object"&&globalThis,i,typeof window=="object"&&window,typeof self=="object"&&self,typeof vr=="object"&&vr];for(var a=0;a<i.length;++a){var c=i[a];if(c&&c.Math==Math)return c}throw Error("Cannot find global object")}var r=e(this);function s(i,a){if(a)t:{var c=r;i=i.split(".");for(var d=0;d<i.length-1;d++){var E=i[d];if(!(E in c))break t;c=c[E]}i=i[i.length-1],d=c[i],a=a(d),a!=d&&a!=null&&t(c,i,{configurable:!0,writable:!0,value:a})}}function o(i,a){i instanceof String&&(i+="");var c=0,d=!1,E={next:function(){if(!d&&c<i.length){var b=c++;return{value:a(b,i[b]),done:!1}}return d=!0,{done:!0,value:void 0}}};return E[Symbol.iterator]=function(){return E},E}s("Array.prototype.values",function(i){return i||function(){return o(this,function(a,c){return c})}});var u=u||{},l=this||self;function h(i){var a=typeof i;return a=a!="object"?a:i?Array.isArray(i)?"array":a:"null",a=="array"||a=="object"&&typeof i.length=="number"}function f(i){var a=typeof i;return a=="object"&&i!=null||a=="function"}function p(i,a,c){return i.call.apply(i.bind,arguments)}function T(i,a,c){if(!i)throw Error();if(2<arguments.length){var d=Array.prototype.slice.call(arguments,2);return function(){var E=Array.prototype.slice.call(arguments);return Array.prototype.unshift.apply(E,d),i.apply(a,E)}}return function(){return i.apply(a,arguments)}}function A(i,a,c){return A=Function.prototype.bind&&Function.prototype.bind.toString().indexOf("native code")!=-1?p:T,A.apply(null,arguments)}function S(i,a){var c=Array.prototype.slice.call(arguments,1);return function(){var d=c.slice();return d.push.apply(d,arguments),i.apply(this,d)}}function D(i,a){function c(){}c.prototype=a.prototype,i.aa=a.prototype,i.prototype=new c,i.prototype.constructor=i,i.Qb=function(d,E,b){for(var x=Array(arguments.length-2),J=2;J<arguments.length;J++)x[J-2]=arguments[J];return a.prototype[E].apply(d,x)}}function N(i){let a=i.length;if(0<a){let c=Array(a);for(let d=0;d<a;d++)c[d]=i[d];return c}return[]}function C(i,a){for(let c=1;c<arguments.length;c++){let d=arguments[c];if(h(d)){let E=i.length||0,b=d.length||0;i.length=E+b;for(let x=0;x<b;x++)i[E+x]=d[x]}else i.push(d)}}class U{constructor(a,c){this.i=a,this.j=c,this.h=0,this.g=null}get(){let a;return 0<this.h?(this.h--,a=this.g,this.g=a.next,a.next=null):a=this.i(),a}}function j(i){return/^[\s\xa0]*$/.test(i)}function F(){var i=l.navigator;return i&&(i=i.userAgent)?i:""}function K(i){return K[" "](i),i}K[" "]=function(){};var et=F().indexOf("Gecko")!=-1&&!(F().toLowerCase().indexOf("webkit")!=-1&&F().indexOf("Edge")==-1)&&!(F().indexOf("Trident")!=-1||F().indexOf("MSIE")!=-1)&&F().indexOf("Edge")==-1;function $(i,a,c){for(let d in i)a.call(c,i[d],d,i)}function w(i,a){for(let c in i)a.call(void 0,i[c],c,i)}function m(i){let a={};for(let c in i)a[c]=i[c];return a}let y="constructor hasOwnProperty isPrototypeOf propertyIsEnumerable toLocaleString toString valueOf".split(" ");function _(i,a){let c,d;for(let E=1;E<arguments.length;E++){d=arguments[E];for(c in d)i[c]=d[c];for(let b=0;b<y.length;b++)c=y[b],Object.prototype.hasOwnProperty.call(d,c)&&(i[c]=d[c])}}function v(i){var a=1;i=i.split(":");let c=[];for(;0<a&&i.length;)c.push(i.shift()),a--;return i.length&&c.push(i.join(":")),c}function I(i){l.setTimeout(()=>{throw i},0)}function g(){var i=li;let a=null;return i.g&&(a=i.g,i.g=i.g.next,i.g||(i.h=null),a.next=null),a}class Ot{constructor(){this.h=this.g=null}add(a,c){let d=en.get();d.set(a,c),this.h?this.h.next=d:this.g=d,this.h=d}}var en=new U(()=>new Dl,i=>i.reset());class Dl{constructor(){this.next=this.g=this.h=null}set(a,c){this.h=a,this.g=c,this.next=null}reset(){this.next=this.g=this.h=null}}let nn,rn=!1,li=new Ot,ha=()=>{let i=l.Promise.resolve(void 0);nn=()=>{i.then(Vl)}};var Vl=()=>{for(var i;i=g();){try{i.h.call(i.g)}catch(c){I(c)}var a=en;a.j(i),100>a.h&&(a.h++,i.next=a.g,a.g=i)}rn=!1};function Ht(){this.s=this.s,this.C=this.C}Ht.prototype.s=!1,Ht.prototype.ma=function(){this.s||(this.s=!0,this.N())},Ht.prototype.N=function(){if(this.C)for(;this.C.length;)this.C.shift()()};function dt(i,a){this.type=i,this.g=this.target=a,this.defaultPrevented=!1}dt.prototype.h=function(){this.defaultPrevented=!0};var Nl=function(){if(!l.addEventListener||!Object.defineProperty)return!1;var i=!1,a=Object.defineProperty({},"passive",{get:function(){i=!0}});try{let c=()=>{};l.addEventListener("test",c,a),l.removeEventListener("test",c,a)}catch{}return i}();function sn(i,a){if(dt.call(this,i?i.type:""),this.relatedTarget=this.g=this.target=null,this.button=this.screenY=this.screenX=this.clientY=this.clientX=0,this.key="",this.metaKey=this.shiftKey=this.altKey=this.ctrlKey=!1,this.state=null,this.pointerId=0,this.pointerType="",this.i=null,i){var c=this.type=i.type,d=i.changedTouches&&i.changedTouches.length?i.changedTouches[0]:null;if(this.target=i.target||i.srcElement,this.g=a,a=i.relatedTarget){if(et){t:{try{K(a.nodeName);var E=!0;break t}catch{}E=!1}E||(a=null)}}else c=="mouseover"?a=i.fromElement:c=="mouseout"&&(a=i.toElement);this.relatedTarget=a,d?(this.clientX=d.clientX!==void 0?d.clientX:d.pageX,this.clientY=d.clientY!==void 0?d.clientY:d.pageY,this.screenX=d.screenX||0,this.screenY=d.screenY||0):(this.clientX=i.clientX!==void 0?i.clientX:i.pageX,this.clientY=i.clientY!==void 0?i.clientY:i.pageY,this.screenX=i.screenX||0,this.screenY=i.screenY||0),this.button=i.button,this.key=i.key||"",this.ctrlKey=i.ctrlKey,this.altKey=i.altKey,this.shiftKey=i.shiftKey,this.metaKey=i.metaKey,this.pointerId=i.pointerId||0,this.pointerType=typeof i.pointerType=="string"?i.pointerType:kl[i.pointerType]||"",this.state=i.state,this.i=i,i.defaultPrevented&&sn.aa.h.call(this)}}D(sn,dt);var kl={2:"touch",3:"pen",4:"mouse"};sn.prototype.h=function(){sn.aa.h.call(this);var i=this.i;i.preventDefault?i.preventDefault():i.returnValue=!1};var on="closure_listenable_"+(1e6*Math.random()|0),Ol=0;function Ml(i,a,c,d,E){this.listener=i,this.proxy=null,this.src=a,this.type=c,this.capture=!!d,this.ha=E,this.key=++Ol,this.da=this.fa=!1}function Zn(i){i.da=!0,i.listener=null,i.proxy=null,i.src=null,i.ha=null}function tr(i){this.src=i,this.g={},this.h=0}tr.prototype.add=function(i,a,c,d,E){var b=i.toString();i=this.g[b],i||(i=this.g[b]=[],this.h++);var x=di(i,a,d,E);return-1<x?(a=i[x],c||(a.fa=!1)):(a=new Ml(a,this.src,b,!!d,E),a.fa=c,i.push(a)),a};function hi(i,a){var c=a.type;if(c in i.g){var d=i.g[c],E=Array.prototype.indexOf.call(d,a,void 0),b;(b=0<=E)&&Array.prototype.splice.call(d,E,1),b&&(Zn(a),i.g[c].length==0&&(delete i.g[c],i.h--))}}function di(i,a,c,d){for(var E=0;E<i.length;++E){var b=i[E];if(!b.da&&b.listener==a&&b.capture==!!c&&b.ha==d)return E}return-1}var fi="closure_lm_"+(1e6*Math.random()|0),mi={};function da(i,a,c,d,E){if(d&&d.once)return ma(i,a,c,d,E);if(Array.isArray(a)){for(var b=0;b<a.length;b++)da(i,a[b],c,d,E);return null}return c=_i(c),i&&i[on]?i.K(a,c,f(d)?!!d.capture:!!d,E):fa(i,a,c,!1,d,E)}function fa(i,a,c,d,E,b){if(!a)throw Error("Invalid event type");var x=f(E)?!!E.capture:!!E,J=gi(i);if(J||(i[fi]=J=new tr(i)),c=J.add(a,c,d,x,b),c.proxy)return c;if(d=Fl(),c.proxy=d,d.src=i,d.listener=c,i.addEventListener)Nl||(E=x),E===void 0&&(E=!1),i.addEventListener(a.toString(),d,E);else if(i.attachEvent)i.attachEvent(ga(a.toString()),d);else if(i.addListener&&i.removeListener)i.addListener(d);else throw Error("addEventListener and attachEvent are unavailable.");return c}function Fl(){function i(c){return a.call(i.src,i.listener,c)}let a=Ll;return i}function ma(i,a,c,d,E){if(Array.isArray(a)){for(var b=0;b<a.length;b++)ma(i,a[b],c,d,E);return null}return c=_i(c),i&&i[on]?i.L(a,c,f(d)?!!d.capture:!!d,E):fa(i,a,c,!0,d,E)}function pa(i,a,c,d,E){if(Array.isArray(a))for(var b=0;b<a.length;b++)pa(i,a[b],c,d,E);else d=f(d)?!!d.capture:!!d,c=_i(c),i&&i[on]?(i=i.i,a=String(a).toString(),a in i.g&&(b=i.g[a],c=di(b,c,d,E),-1<c&&(Zn(b[c]),Array.prototype.splice.call(b,c,1),b.length==0&&(delete i.g[a],i.h--)))):i&&(i=gi(i))&&(a=i.g[a.toString()],i=-1,a&&(i=di(a,c,d,E)),(c=-1<i?a[i]:null)&&pi(c))}function pi(i){if(typeof i!="number"&&i&&!i.da){var a=i.src;if(a&&a[on])hi(a.i,i);else{var c=i.type,d=i.proxy;a.removeEventListener?a.removeEventListener(c,d,i.capture):a.detachEvent?a.detachEvent(ga(c),d):a.addListener&&a.removeListener&&a.removeListener(d),(c=gi(a))?(hi(c,i),c.h==0&&(c.src=null,a[fi]=null)):Zn(i)}}}function ga(i){return i in mi?mi[i]:mi[i]="on"+i}function Ll(i,a){if(i.da)i=!0;else{a=new sn(a,this);var c=i.listener,d=i.ha||i.src;i.fa&&pi(i),i=c.call(d,a)}return i}function gi(i){return i=i[fi],i instanceof tr?i:null}var yi="__closure_events_fn_"+(1e9*Math.random()>>>0);function _i(i){return typeof i=="function"?i:(i[yi]||(i[yi]=function(a){return i.handleEvent(a)}),i[yi])}function ft(){Ht.call(this),this.i=new tr(this),this.M=this,this.F=null}D(ft,Ht),ft.prototype[on]=!0,ft.prototype.removeEventListener=function(i,a,c,d){pa(this,i,a,c,d)};function wt(i,a){var c,d=i.F;if(d)for(c=[];d;d=d.F)c.push(d);if(i=i.M,d=a.type||a,typeof a=="string")a=new dt(a,i);else if(a instanceof dt)a.target=a.target||i;else{var E=a;a=new dt(d,i),_(a,E)}if(E=!0,c)for(var b=c.length-1;0<=b;b--){var x=a.g=c[b];E=er(x,d,!0,a)&&E}if(x=a.g=i,E=er(x,d,!0,a)&&E,E=er(x,d,!1,a)&&E,c)for(b=0;b<c.length;b++)x=a.g=c[b],E=er(x,d,!1,a)&&E}ft.prototype.N=function(){if(ft.aa.N.call(this),this.i){var i=this.i,a;for(a in i.g){for(var c=i.g[a],d=0;d<c.length;d++)Zn(c[d]);delete i.g[a],i.h--}}this.F=null},ft.prototype.K=function(i,a,c,d){return this.i.add(String(i),a,!1,c,d)},ft.prototype.L=function(i,a,c,d){return this.i.add(String(i),a,!0,c,d)};function er(i,a,c,d){if(a=i.i.g[String(a)],!a)return!0;a=a.concat();for(var E=!0,b=0;b<a.length;++b){var x=a[b];if(x&&!x.da&&x.capture==c){var J=x.listener,ct=x.ha||x.src;x.fa&&hi(i.i,x),E=J.call(ct,d)!==!1&&E}}return E&&!d.defaultPrevented}function ya(i,a,c){if(typeof i=="function")c&&(i=A(i,c));else if(i&&typeof i.handleEvent=="function")i=A(i.handleEvent,i);else throw Error("Invalid listener argument");return 2147483647<Number(a)?-1:l.setTimeout(i,a||0)}function _a(i){i.g=ya(()=>{i.g=null,i.i&&(i.i=!1,_a(i))},i.l);let a=i.h;i.h=null,i.m.apply(null,a)}class Bl extends Ht{constructor(a,c){super(),this.m=a,this.l=c,this.h=null,this.i=!1,this.g=null}j(a){this.h=arguments,this.g?this.i=!0:_a(this)}N(){super.N(),this.g&&(l.clearTimeout(this.g),this.g=null,this.i=!1,this.h=null)}}function an(i){Ht.call(this),this.h=i,this.g={}}D(an,Ht);var wa=[];function va(i){$(i.g,function(a,c){this.g.hasOwnProperty(c)&&pi(a)},i),i.g={}}an.prototype.N=function(){an.aa.N.call(this),va(this)},an.prototype.handleEvent=function(){throw Error("EventHandler.handleEvent not implemented")};var wi=l.JSON.stringify,Ul=l.JSON.parse,ql=class{stringify(i){return l.JSON.stringify(i,void 0)}parse(i){return l.JSON.parse(i,void 0)}};function vi(){}vi.prototype.h=null;function Ea(i){return i.h||(i.h=i.i())}function Ia(){}var un={OPEN:"a",kb:"b",Ja:"c",wb:"d"};function Ei(){dt.call(this,"d")}D(Ei,dt);function Ii(){dt.call(this,"c")}D(Ii,dt);var ae={},Ta=null;function nr(){return Ta=Ta||new ft}ae.La="serverreachability";function ba(i){dt.call(this,ae.La,i)}D(ba,dt);function cn(i){let a=nr();wt(a,new ba(a))}ae.STAT_EVENT="statevent";function Aa(i,a){dt.call(this,ae.STAT_EVENT,i),this.stat=a}D(Aa,dt);function vt(i){let a=nr();wt(a,new Aa(a,i))}ae.Ma="timingevent";function Sa(i,a){dt.call(this,ae.Ma,i),this.size=a}D(Sa,dt);function ln(i,a){if(typeof i!="function")throw Error("Fn must not be null and must be a function");return l.setTimeout(function(){i()},a)}function hn(){this.g=!0}hn.prototype.xa=function(){this.g=!1};function jl(i,a,c,d,E,b){i.info(function(){if(i.g)if(b)for(var x="",J=b.split("&"),ct=0;ct<J.length;ct++){var Q=J[ct].split("=");if(1<Q.length){var mt=Q[0];Q=Q[1];var pt=mt.split("_");x=2<=pt.length&&pt[1]=="type"?x+(mt+"="+Q+"&"):x+(mt+"=redacted&")}}else x=null;else x=b;return"XMLHTTP REQ ("+d+") [attempt "+E+"]: "+a+`
`+c+`
`+x})}function zl(i,a,c,d,E,b,x){i.info(function(){return"XMLHTTP RESP ("+d+") [ attempt "+E+"]: "+a+`
`+c+`
`+b+" "+x})}function Ae(i,a,c,d){i.info(function(){return"XMLHTTP TEXT ("+a+"): "+$l(i,c)+(d?" "+d:"")})}function Gl(i,a){i.info(function(){return"TIMEOUT: "+a})}hn.prototype.info=function(){};function $l(i,a){if(!i.g)return a;if(!a)return null;try{var c=JSON.parse(a);if(c){for(i=0;i<c.length;i++)if(Array.isArray(c[i])){var d=c[i];if(!(2>d.length)){var E=d[1];if(Array.isArray(E)&&!(1>E.length)){var b=E[0];if(b!="noop"&&b!="stop"&&b!="close")for(var x=1;x<E.length;x++)E[x]=""}}}}return wi(c)}catch{return a}}var rr={NO_ERROR:0,gb:1,tb:2,sb:3,nb:4,rb:5,ub:6,Ia:7,TIMEOUT:8,xb:9},Ra={lb:"complete",Hb:"success",Ja:"error",Ia:"abort",zb:"ready",Ab:"readystatechange",TIMEOUT:"timeout",vb:"incrementaldata",yb:"progress",ob:"downloadprogress",Pb:"uploadprogress"},Ti;function ir(){}D(ir,vi),ir.prototype.g=function(){return new XMLHttpRequest},ir.prototype.i=function(){return{}},Ti=new ir;function Jt(i,a,c,d){this.j=i,this.i=a,this.l=c,this.R=d||1,this.U=new an(this),this.I=45e3,this.H=null,this.o=!1,this.m=this.A=this.v=this.L=this.F=this.S=this.B=null,this.D=[],this.g=null,this.C=0,this.s=this.u=null,this.X=-1,this.J=!1,this.O=0,this.M=null,this.W=this.K=this.T=this.P=!1,this.h=new Pa}function Pa(){this.i=null,this.g="",this.h=!1}var xa={},bi={};function Ai(i,a,c){i.L=1,i.v=ur(Mt(a)),i.m=c,i.P=!0,Ca(i,null)}function Ca(i,a){i.F=Date.now(),sr(i),i.A=Mt(i.v);var c=i.A,d=i.R;Array.isArray(d)||(d=[String(d)]),Ga(c.i,"t",d),i.C=0,c=i.j.J,i.h=new Pa,i.g=uu(i.j,c?a:null,!i.m),0<i.O&&(i.M=new Bl(A(i.Y,i,i.g),i.O)),a=i.U,c=i.g,d=i.ca;var E="readystatechange";Array.isArray(E)||(E&&(wa[0]=E.toString()),E=wa);for(var b=0;b<E.length;b++){var x=da(c,E[b],d||a.handleEvent,!1,a.h||a);if(!x)break;a.g[x.key]=x}a=i.H?m(i.H):{},i.m?(i.u||(i.u="POST"),a["Content-Type"]="application/x-www-form-urlencoded",i.g.ea(i.A,i.u,i.m,a)):(i.u="GET",i.g.ea(i.A,i.u,null,a)),cn(),jl(i.i,i.u,i.A,i.l,i.R,i.m)}Jt.prototype.ca=function(i){i=i.target;let a=this.M;a&&Ft(i)==3?a.j():this.Y(i)},Jt.prototype.Y=function(i){try{if(i==this.g)t:{let pt=Ft(this.g);var a=this.g.Ba();let Pe=this.g.Z();if(!(3>pt)&&(pt!=3||this.g&&(this.h.h||this.g.oa()||Ya(this.g)))){this.J||pt!=4||a==7||(a==8||0>=Pe?cn(3):cn(2)),Si(this);var c=this.g.Z();this.X=c;e:if(Da(this)){var d=Ya(this.g);i="";var E=d.length,b=Ft(this.g)==4;if(!this.h.i){if(typeof TextDecoder=="undefined"){ue(this),dn(this);var x="";break e}this.h.i=new l.TextDecoder}for(a=0;a<E;a++)this.h.h=!0,i+=this.h.i.decode(d[a],{stream:!(b&&a==E-1)});d.length=0,this.h.g+=i,this.C=0,x=this.h.g}else x=this.g.oa();if(this.o=c==200,zl(this.i,this.u,this.A,this.l,this.R,pt,c),this.o){if(this.T&&!this.K){e:{if(this.g){var J,ct=this.g;if((J=ct.g?ct.g.getResponseHeader("X-HTTP-Initial-Response"):null)&&!j(J)){var Q=J;break e}}Q=null}if(c=Q)Ae(this.i,this.l,c,"Initial handshake response via X-HTTP-Initial-Response"),this.K=!0,Ri(this,c);else{this.o=!1,this.s=3,vt(12),ue(this),dn(this);break t}}if(this.P){c=!0;let bt;for(;!this.J&&this.C<x.length;)if(bt=Kl(this,x),bt==bi){pt==4&&(this.s=4,vt(14),c=!1),Ae(this.i,this.l,null,"[Incomplete Response]");break}else if(bt==xa){this.s=4,vt(15),Ae(this.i,this.l,x,"[Invalid Chunk]"),c=!1;break}else Ae(this.i,this.l,bt,null),Ri(this,bt);if(Da(this)&&this.C!=0&&(this.h.g=this.h.g.slice(this.C),this.C=0),pt!=4||x.length!=0||this.h.h||(this.s=1,vt(16),c=!1),this.o=this.o&&c,!c)Ae(this.i,this.l,x,"[Invalid Chunked Response]"),ue(this),dn(this);else if(0<x.length&&!this.W){this.W=!0;var mt=this.j;mt.g==this&&mt.ba&&!mt.M&&(mt.j.info("Great, no buffering proxy detected. Bytes received: "+x.length),Ni(mt),mt.M=!0,vt(11))}}else Ae(this.i,this.l,x,null),Ri(this,x);pt==4&&ue(this),this.o&&!this.J&&(pt==4?iu(this.j,this):(this.o=!1,sr(this)))}else ch(this.g),c==400&&0<x.indexOf("Unknown SID")?(this.s=3,vt(12)):(this.s=0,vt(13)),ue(this),dn(this)}}}catch{}finally{}};function Da(i){return i.g?i.u=="GET"&&i.L!=2&&i.j.Ca:!1}function Kl(i,a){var c=i.C,d=a.indexOf(`
`,c);return d==-1?bi:(c=Number(a.substring(c,d)),isNaN(c)?xa:(d+=1,d+c>a.length?bi:(a=a.slice(d,d+c),i.C=d+c,a)))}Jt.prototype.cancel=function(){this.J=!0,ue(this)};function sr(i){i.S=Date.now()+i.I,Va(i,i.I)}function Va(i,a){if(i.B!=null)throw Error("WatchDog timer not null");i.B=ln(A(i.ba,i),a)}function Si(i){i.B&&(l.clearTimeout(i.B),i.B=null)}Jt.prototype.ba=function(){this.B=null;let i=Date.now();0<=i-this.S?(Gl(this.i,this.A),this.L!=2&&(cn(),vt(17)),ue(this),this.s=2,dn(this)):Va(this,this.S-i)};function dn(i){i.j.G==0||i.J||iu(i.j,i)}function ue(i){Si(i);var a=i.M;a&&typeof a.ma=="function"&&a.ma(),i.M=null,va(i.U),i.g&&(a=i.g,i.g=null,a.abort(),a.ma())}function Ri(i,a){try{var c=i.j;if(c.G!=0&&(c.g==i||Pi(c.h,i))){if(!i.K&&Pi(c.h,i)&&c.G==3){try{var d=c.Da.g.parse(a)}catch{d=null}if(Array.isArray(d)&&d.length==3){var E=d;if(E[0]==0){t:if(!c.u){if(c.g)if(c.g.F+3e3<i.F)fr(c),hr(c);else break t;Vi(c),vt(18)}}else c.za=E[1],0<c.za-c.T&&37500>E[2]&&c.F&&c.v==0&&!c.C&&(c.C=ln(A(c.Za,c),6e3));if(1>=Oa(c.h)&&c.ca){try{c.ca()}catch{}c.ca=void 0}}else le(c,11)}else if((i.K||c.g==i)&&fr(c),!j(a))for(E=c.Da.g.parse(a),a=0;a<E.length;a++){let Q=E[a];if(c.T=Q[0],Q=Q[1],c.G==2)if(Q[0]=="c"){c.K=Q[1],c.ia=Q[2];let mt=Q[3];mt!=null&&(c.la=mt,c.j.info("VER="+c.la));let pt=Q[4];pt!=null&&(c.Aa=pt,c.j.info("SVER="+c.Aa));let Pe=Q[5];Pe!=null&&typeof Pe=="number"&&0<Pe&&(d=1.5*Pe,c.L=d,c.j.info("backChannelRequestTimeoutMs_="+d)),d=c;let bt=i.g;if(bt){let pr=bt.g?bt.g.getResponseHeader("X-Client-Wire-Protocol"):null;if(pr){var b=d.h;b.g||pr.indexOf("spdy")==-1&&pr.indexOf("quic")==-1&&pr.indexOf("h2")==-1||(b.j=b.l,b.g=new Set,b.h&&(xi(b,b.h),b.h=null))}if(d.D){let ki=bt.g?bt.g.getResponseHeader("X-HTTP-Session-Id"):null;ki&&(d.ya=ki,Y(d.I,d.D,ki))}}c.G=3,c.l&&c.l.ua(),c.ba&&(c.R=Date.now()-i.F,c.j.info("Handshake RTT: "+c.R+"ms")),d=c;var x=i;if(d.qa=au(d,d.J?d.ia:null,d.W),x.K){Ma(d.h,x);var J=x,ct=d.L;ct&&(J.I=ct),J.B&&(Si(J),sr(J)),d.g=x}else nu(d);0<c.i.length&&dr(c)}else Q[0]!="stop"&&Q[0]!="close"||le(c,7);else c.G==3&&(Q[0]=="stop"||Q[0]=="close"?Q[0]=="stop"?le(c,7):Di(c):Q[0]!="noop"&&c.l&&c.l.ta(Q),c.v=0)}}cn(4)}catch{}}var Ql=class{constructor(i,a){this.g=i,this.map=a}};function Na(i){this.l=i||10,l.PerformanceNavigationTiming?(i=l.performance.getEntriesByType("navigation"),i=0<i.length&&(i[0].nextHopProtocol=="hq"||i[0].nextHopProtocol=="h2")):i=!!(l.chrome&&l.chrome.loadTimes&&l.chrome.loadTimes()&&l.chrome.loadTimes().wasFetchedViaSpdy),this.j=i?this.l:1,this.g=null,1<this.j&&(this.g=new Set),this.h=null,this.i=[]}function ka(i){return i.h?!0:i.g?i.g.size>=i.j:!1}function Oa(i){return i.h?1:i.g?i.g.size:0}function Pi(i,a){return i.h?i.h==a:i.g?i.g.has(a):!1}function xi(i,a){i.g?i.g.add(a):i.h=a}function Ma(i,a){i.h&&i.h==a?i.h=null:i.g&&i.g.has(a)&&i.g.delete(a)}Na.prototype.cancel=function(){if(this.i=Fa(this),this.h)this.h.cancel(),this.h=null;else if(this.g&&this.g.size!==0){for(let i of this.g.values())i.cancel();this.g.clear()}};function Fa(i){if(i.h!=null)return i.i.concat(i.h.D);if(i.g!=null&&i.g.size!==0){let a=i.i;for(let c of i.g.values())a=a.concat(c.D);return a}return N(i.i)}function Wl(i){if(i.V&&typeof i.V=="function")return i.V();if(typeof Map!="undefined"&&i instanceof Map||typeof Set!="undefined"&&i instanceof Set)return Array.from(i.values());if(typeof i=="string")return i.split("");if(h(i)){for(var a=[],c=i.length,d=0;d<c;d++)a.push(i[d]);return a}a=[],c=0;for(d in i)a[c++]=i[d];return a}function Hl(i){if(i.na&&typeof i.na=="function")return i.na();if(!i.V||typeof i.V!="function"){if(typeof Map!="undefined"&&i instanceof Map)return Array.from(i.keys());if(!(typeof Set!="undefined"&&i instanceof Set)){if(h(i)||typeof i=="string"){var a=[];i=i.length;for(var c=0;c<i;c++)a.push(c);return a}a=[],c=0;for(let d in i)a[c++]=d;return a}}}function La(i,a){if(i.forEach&&typeof i.forEach=="function")i.forEach(a,void 0);else if(h(i)||typeof i=="string")Array.prototype.forEach.call(i,a,void 0);else for(var c=Hl(i),d=Wl(i),E=d.length,b=0;b<E;b++)a.call(void 0,d[b],c&&c[b],i)}var Ba=RegExp("^(?:([^:/?#.]+):)?(?://(?:([^\\\\/?#]*)@)?([^\\\\/?#]*?)(?::([0-9]+))?(?=[\\\\/?#]|$))?([^?#]+)?(?:\\?([^#]*))?(?:#([\\s\\S]*))?$");function Jl(i,a){if(i){i=i.split("&");for(var c=0;c<i.length;c++){var d=i[c].indexOf("="),E=null;if(0<=d){var b=i[c].substring(0,d);E=i[c].substring(d+1)}else b=i[c];a(b,E?decodeURIComponent(E.replace(/\+/g," ")):"")}}}function ce(i){if(this.g=this.o=this.j="",this.s=null,this.m=this.l="",this.h=!1,i instanceof ce){this.h=i.h,or(this,i.j),this.o=i.o,this.g=i.g,ar(this,i.s),this.l=i.l;var a=i.i,c=new pn;c.i=a.i,a.g&&(c.g=new Map(a.g),c.h=a.h),Ua(this,c),this.m=i.m}else i&&(a=String(i).match(Ba))?(this.h=!1,or(this,a[1]||"",!0),this.o=fn(a[2]||""),this.g=fn(a[3]||"",!0),ar(this,a[4]),this.l=fn(a[5]||"",!0),Ua(this,a[6]||"",!0),this.m=fn(a[7]||"")):(this.h=!1,this.i=new pn(null,this.h))}ce.prototype.toString=function(){var i=[],a=this.j;a&&i.push(mn(a,qa,!0),":");var c=this.g;return(c||a=="file")&&(i.push("//"),(a=this.o)&&i.push(mn(a,qa,!0),"@"),i.push(encodeURIComponent(String(c)).replace(/%25([0-9a-fA-F]{2})/g,"%$1")),c=this.s,c!=null&&i.push(":",String(c))),(c=this.l)&&(this.g&&c.charAt(0)!="/"&&i.push("/"),i.push(mn(c,c.charAt(0)=="/"?Zl:Xl,!0))),(c=this.i.toString())&&i.push("?",c),(c=this.m)&&i.push("#",mn(c,eh)),i.join("")};function Mt(i){return new ce(i)}function or(i,a,c){i.j=c?fn(a,!0):a,i.j&&(i.j=i.j.replace(/:$/,""))}function ar(i,a){if(a){if(a=Number(a),isNaN(a)||0>a)throw Error("Bad port number "+a);i.s=a}else i.s=null}function Ua(i,a,c){a instanceof pn?(i.i=a,nh(i.i,i.h)):(c||(a=mn(a,th)),i.i=new pn(a,i.h))}function Y(i,a,c){i.i.set(a,c)}function ur(i){return Y(i,"zx",Math.floor(2147483648*Math.random()).toString(36)+Math.abs(Math.floor(2147483648*Math.random())^Date.now()).toString(36)),i}function fn(i,a){return i?a?decodeURI(i.replace(/%25/g,"%2525")):decodeURIComponent(i):""}function mn(i,a,c){return typeof i=="string"?(i=encodeURI(i).replace(a,Yl),c&&(i=i.replace(/%25([0-9a-fA-F]{2})/g,"%$1")),i):null}function Yl(i){return i=i.charCodeAt(0),"%"+(i>>4&15).toString(16)+(i&15).toString(16)}var qa=/[#\/\?@]/g,Xl=/[#\?:]/g,Zl=/[#\?]/g,th=/[#\?@]/g,eh=/#/g;function pn(i,a){this.h=this.g=null,this.i=i||null,this.j=!!a}function Yt(i){i.g||(i.g=new Map,i.h=0,i.i&&Jl(i.i,function(a,c){i.add(decodeURIComponent(a.replace(/\+/g," ")),c)}))}n=pn.prototype,n.add=function(i,a){Yt(this),this.i=null,i=Se(this,i);var c=this.g.get(i);return c||this.g.set(i,c=[]),c.push(a),this.h+=1,this};function ja(i,a){Yt(i),a=Se(i,a),i.g.has(a)&&(i.i=null,i.h-=i.g.get(a).length,i.g.delete(a))}function za(i,a){return Yt(i),a=Se(i,a),i.g.has(a)}n.forEach=function(i,a){Yt(this),this.g.forEach(function(c,d){c.forEach(function(E){i.call(a,E,d,this)},this)},this)},n.na=function(){Yt(this);let i=Array.from(this.g.values()),a=Array.from(this.g.keys()),c=[];for(let d=0;d<a.length;d++){let E=i[d];for(let b=0;b<E.length;b++)c.push(a[d])}return c},n.V=function(i){Yt(this);let a=[];if(typeof i=="string")za(this,i)&&(a=a.concat(this.g.get(Se(this,i))));else{i=Array.from(this.g.values());for(let c=0;c<i.length;c++)a=a.concat(i[c])}return a},n.set=function(i,a){return Yt(this),this.i=null,i=Se(this,i),za(this,i)&&(this.h-=this.g.get(i).length),this.g.set(i,[a]),this.h+=1,this},n.get=function(i,a){return i?(i=this.V(i),0<i.length?String(i[0]):a):a};function Ga(i,a,c){ja(i,a),0<c.length&&(i.i=null,i.g.set(Se(i,a),N(c)),i.h+=c.length)}n.toString=function(){if(this.i)return this.i;if(!this.g)return"";let i=[],a=Array.from(this.g.keys());for(var c=0;c<a.length;c++){var d=a[c];let b=encodeURIComponent(String(d)),x=this.V(d);for(d=0;d<x.length;d++){var E=b;x[d]!==""&&(E+="="+encodeURIComponent(String(x[d]))),i.push(E)}}return this.i=i.join("&")};function Se(i,a){return a=String(a),i.j&&(a=a.toLowerCase()),a}function nh(i,a){a&&!i.j&&(Yt(i),i.i=null,i.g.forEach(function(c,d){var E=d.toLowerCase();d!=E&&(ja(this,d),Ga(this,E,c))},i)),i.j=a}function rh(i,a){let c=new hn;if(l.Image){let d=new Image;d.onload=S(Xt,c,"TestLoadImage: loaded",!0,a,d),d.onerror=S(Xt,c,"TestLoadImage: error",!1,a,d),d.onabort=S(Xt,c,"TestLoadImage: abort",!1,a,d),d.ontimeout=S(Xt,c,"TestLoadImage: timeout",!1,a,d),l.setTimeout(function(){d.ontimeout&&d.ontimeout()},1e4),d.src=i}else a(!1)}function ih(i,a){let c=new hn,d=new AbortController,E=setTimeout(()=>{d.abort(),Xt(c,"TestPingServer: timeout",!1,a)},1e4);fetch(i,{signal:d.signal}).then(b=>{clearTimeout(E),b.ok?Xt(c,"TestPingServer: ok",!0,a):Xt(c,"TestPingServer: server error",!1,a)}).catch(()=>{clearTimeout(E),Xt(c,"TestPingServer: error",!1,a)})}function Xt(i,a,c,d,E){try{E&&(E.onload=null,E.onerror=null,E.onabort=null,E.ontimeout=null),d(c)}catch{}}function sh(){this.g=new ql}function oh(i,a,c){let d=c||"";try{La(i,function(E,b){let x=E;f(E)&&(x=wi(E)),a.push(d+b+"="+encodeURIComponent(x))})}catch(E){throw a.push(d+"type="+encodeURIComponent("_badmap")),E}}function gn(i){this.l=i.Ub||null,this.j=i.eb||!1}D(gn,vi),gn.prototype.g=function(){return new cr(this.l,this.j)},gn.prototype.i=function(i){return function(){return i}}({});function cr(i,a){ft.call(this),this.D=i,this.o=a,this.m=void 0,this.status=this.readyState=0,this.responseType=this.responseText=this.response=this.statusText="",this.onreadystatechange=null,this.u=new Headers,this.h=null,this.B="GET",this.A="",this.g=!1,this.v=this.j=this.l=null}D(cr,ft),n=cr.prototype,n.open=function(i,a){if(this.readyState!=0)throw this.abort(),Error("Error reopening a connection");this.B=i,this.A=a,this.readyState=1,_n(this)},n.send=function(i){if(this.readyState!=1)throw this.abort(),Error("need to call open() first. ");this.g=!0;let a={headers:this.u,method:this.B,credentials:this.m,cache:void 0};i&&(a.body=i),(this.D||l).fetch(new Request(this.A,a)).then(this.Sa.bind(this),this.ga.bind(this))},n.abort=function(){this.response=this.responseText="",this.u=new Headers,this.status=0,this.j&&this.j.cancel("Request was aborted.").catch(()=>{}),1<=this.readyState&&this.g&&this.readyState!=4&&(this.g=!1,yn(this)),this.readyState=0},n.Sa=function(i){if(this.g&&(this.l=i,this.h||(this.status=this.l.status,this.statusText=this.l.statusText,this.h=i.headers,this.readyState=2,_n(this)),this.g&&(this.readyState=3,_n(this),this.g)))if(this.responseType==="arraybuffer")i.arrayBuffer().then(this.Qa.bind(this),this.ga.bind(this));else if(typeof l.ReadableStream!="undefined"&&"body"in i){if(this.j=i.body.getReader(),this.o){if(this.responseType)throw Error('responseType must be empty for "streamBinaryChunks" mode responses.');this.response=[]}else this.response=this.responseText="",this.v=new TextDecoder;$a(this)}else i.text().then(this.Ra.bind(this),this.ga.bind(this))};function $a(i){i.j.read().then(i.Pa.bind(i)).catch(i.ga.bind(i))}n.Pa=function(i){if(this.g){if(this.o&&i.value)this.response.push(i.value);else if(!this.o){var a=i.value?i.value:new Uint8Array(0);(a=this.v.decode(a,{stream:!i.done}))&&(this.response=this.responseText+=a)}i.done?yn(this):_n(this),this.readyState==3&&$a(this)}},n.Ra=function(i){this.g&&(this.response=this.responseText=i,yn(this))},n.Qa=function(i){this.g&&(this.response=i,yn(this))},n.ga=function(){this.g&&yn(this)};function yn(i){i.readyState=4,i.l=null,i.j=null,i.v=null,_n(i)}n.setRequestHeader=function(i,a){this.u.append(i,a)},n.getResponseHeader=function(i){return this.h&&this.h.get(i.toLowerCase())||""},n.getAllResponseHeaders=function(){if(!this.h)return"";let i=[],a=this.h.entries();for(var c=a.next();!c.done;)c=c.value,i.push(c[0]+": "+c[1]),c=a.next();return i.join(`\r
`)};function _n(i){i.onreadystatechange&&i.onreadystatechange.call(i)}Object.defineProperty(cr.prototype,"withCredentials",{get:function(){return this.m==="include"},set:function(i){this.m=i?"include":"same-origin"}});function Ka(i){let a="";return $(i,function(c,d){a+=d,a+=":",a+=c,a+=`\r
`}),a}function Ci(i,a,c){t:{for(d in c){var d=!1;break t}d=!0}d||(c=Ka(c),typeof i=="string"?c!=null&&encodeURIComponent(String(c)):Y(i,a,c))}function Z(i){ft.call(this),this.headers=new Map,this.o=i||null,this.h=!1,this.v=this.g=null,this.D="",this.m=0,this.l="",this.j=this.B=this.u=this.A=!1,this.I=null,this.H="",this.J=!1}D(Z,ft);var ah=/^https?$/i,uh=["POST","PUT"];n=Z.prototype,n.Ha=function(i){this.J=i},n.ea=function(i,a,c,d){if(this.g)throw Error("[goog.net.XhrIo] Object is active with another request="+this.D+"; newUri="+i);a=a?a.toUpperCase():"GET",this.D=i,this.l="",this.m=0,this.A=!1,this.h=!0,this.g=this.o?this.o.g():Ti.g(),this.v=this.o?Ea(this.o):Ea(Ti),this.g.onreadystatechange=A(this.Ea,this);try{this.B=!0,this.g.open(a,String(i),!0),this.B=!1}catch(b){Qa(this,b);return}if(i=c||"",c=new Map(this.headers),d)if(Object.getPrototypeOf(d)===Object.prototype)for(var E in d)c.set(E,d[E]);else if(typeof d.keys=="function"&&typeof d.get=="function")for(let b of d.keys())c.set(b,d.get(b));else throw Error("Unknown input type for opt_headers: "+String(d));d=Array.from(c.keys()).find(b=>b.toLowerCase()=="content-type"),E=l.FormData&&i instanceof l.FormData,!(0<=Array.prototype.indexOf.call(uh,a,void 0))||d||E||c.set("Content-Type","application/x-www-form-urlencoded;charset=utf-8");for(let[b,x]of c)this.g.setRequestHeader(b,x);this.H&&(this.g.responseType=this.H),"withCredentials"in this.g&&this.g.withCredentials!==this.J&&(this.g.withCredentials=this.J);try{Ja(this),this.u=!0,this.g.send(i),this.u=!1}catch(b){Qa(this,b)}};function Qa(i,a){i.h=!1,i.g&&(i.j=!0,i.g.abort(),i.j=!1),i.l=a,i.m=5,Wa(i),lr(i)}function Wa(i){i.A||(i.A=!0,wt(i,"complete"),wt(i,"error"))}n.abort=function(i){this.g&&this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1,this.m=i||7,wt(this,"complete"),wt(this,"abort"),lr(this))},n.N=function(){this.g&&(this.h&&(this.h=!1,this.j=!0,this.g.abort(),this.j=!1),lr(this,!0)),Z.aa.N.call(this)},n.Ea=function(){this.s||(this.B||this.u||this.j?Ha(this):this.bb())},n.bb=function(){Ha(this)};function Ha(i){if(i.h&&typeof u!="undefined"&&(!i.v[1]||Ft(i)!=4||i.Z()!=2)){if(i.u&&Ft(i)==4)ya(i.Ea,0,i);else if(wt(i,"readystatechange"),Ft(i)==4){i.h=!1;try{let x=i.Z();t:switch(x){case 200:case 201:case 202:case 204:case 206:case 304:case 1223:var a=!0;break t;default:a=!1}var c;if(!(c=a)){var d;if(d=x===0){var E=String(i.D).match(Ba)[1]||null;!E&&l.self&&l.self.location&&(E=l.self.location.protocol.slice(0,-1)),d=!ah.test(E?E.toLowerCase():"")}c=d}if(c)wt(i,"complete"),wt(i,"success");else{i.m=6;try{var b=2<Ft(i)?i.g.statusText:""}catch{b=""}i.l=b+" ["+i.Z()+"]",Wa(i)}}finally{lr(i)}}}}function lr(i,a){if(i.g){Ja(i);let c=i.g,d=i.v[0]?()=>{}:null;i.g=null,i.v=null,a||wt(i,"ready");try{c.onreadystatechange=d}catch{}}}function Ja(i){i.I&&(l.clearTimeout(i.I),i.I=null)}n.isActive=function(){return!!this.g};function Ft(i){return i.g?i.g.readyState:0}n.Z=function(){try{return 2<Ft(this)?this.g.status:-1}catch{return-1}},n.oa=function(){try{return this.g?this.g.responseText:""}catch{return""}},n.Oa=function(i){if(this.g){var a=this.g.responseText;return i&&a.indexOf(i)==0&&(a=a.substring(i.length)),Ul(a)}};function Ya(i){try{if(!i.g)return null;if("response"in i.g)return i.g.response;switch(i.H){case"":case"text":return i.g.responseText;case"arraybuffer":if("mozResponseArrayBuffer"in i.g)return i.g.mozResponseArrayBuffer}return null}catch{return null}}function ch(i){let a={};i=(i.g&&2<=Ft(i)&&i.g.getAllResponseHeaders()||"").split(`\r
`);for(let d=0;d<i.length;d++){if(j(i[d]))continue;var c=v(i[d]);let E=c[0];if(c=c[1],typeof c!="string")continue;c=c.trim();let b=a[E]||[];a[E]=b,b.push(c)}w(a,function(d){return d.join(", ")})}n.Ba=function(){return this.m},n.Ka=function(){return typeof this.l=="string"?this.l:String(this.l)};function wn(i,a,c){return c&&c.internalChannelParams&&c.internalChannelParams[i]||a}function Xa(i){this.Aa=0,this.i=[],this.j=new hn,this.ia=this.qa=this.I=this.W=this.g=this.ya=this.D=this.H=this.m=this.S=this.o=null,this.Ya=this.U=0,this.Va=wn("failFast",!1,i),this.F=this.C=this.u=this.s=this.l=null,this.X=!0,this.za=this.T=-1,this.Y=this.v=this.B=0,this.Ta=wn("baseRetryDelayMs",5e3,i),this.cb=wn("retryDelaySeedMs",1e4,i),this.Wa=wn("forwardChannelMaxRetries",2,i),this.wa=wn("forwardChannelRequestTimeoutMs",2e4,i),this.pa=i&&i.xmlHttpFactory||void 0,this.Xa=i&&i.Tb||void 0,this.Ca=i&&i.useFetchStreams||!1,this.L=void 0,this.J=i&&i.supportsCrossDomainXhr||!1,this.K="",this.h=new Na(i&&i.concurrentRequestLimit),this.Da=new sh,this.P=i&&i.fastHandshake||!1,this.O=i&&i.encodeInitMessageHeaders||!1,this.P&&this.O&&(this.O=!1),this.Ua=i&&i.Rb||!1,i&&i.xa&&this.j.xa(),i&&i.forceLongPolling&&(this.X=!1),this.ba=!this.P&&this.X&&i&&i.detectBufferingProxy||!1,this.ja=void 0,i&&i.longPollingTimeout&&0<i.longPollingTimeout&&(this.ja=i.longPollingTimeout),this.ca=void 0,this.R=0,this.M=!1,this.ka=this.A=null}n=Xa.prototype,n.la=8,n.G=1,n.connect=function(i,a,c,d){vt(0),this.W=i,this.H=a||{},c&&d!==void 0&&(this.H.OSID=c,this.H.OAID=d),this.F=this.X,this.I=au(this,null,this.W),dr(this)};function Di(i){if(Za(i),i.G==3){var a=i.U++,c=Mt(i.I);if(Y(c,"SID",i.K),Y(c,"RID",a),Y(c,"TYPE","terminate"),vn(i,c),a=new Jt(i,i.j,a),a.L=2,a.v=ur(Mt(c)),c=!1,l.navigator&&l.navigator.sendBeacon)try{c=l.navigator.sendBeacon(a.v.toString(),"")}catch{}!c&&l.Image&&(new Image().src=a.v,c=!0),c||(a.g=uu(a.j,null),a.g.ea(a.v)),a.F=Date.now(),sr(a)}ou(i)}function hr(i){i.g&&(Ni(i),i.g.cancel(),i.g=null)}function Za(i){hr(i),i.u&&(l.clearTimeout(i.u),i.u=null),fr(i),i.h.cancel(),i.s&&(typeof i.s=="number"&&l.clearTimeout(i.s),i.s=null)}function dr(i){if(!ka(i.h)&&!i.s){i.s=!0;var a=i.Ga;nn||ha(),rn||(nn(),rn=!0),li.add(a,i),i.B=0}}function lh(i,a){return Oa(i.h)>=i.h.j-(i.s?1:0)?!1:i.s?(i.i=a.D.concat(i.i),!0):i.G==1||i.G==2||i.B>=(i.Va?0:i.Wa)?!1:(i.s=ln(A(i.Ga,i,a),su(i,i.B)),i.B++,!0)}n.Ga=function(i){if(this.s)if(this.s=null,this.G==1){if(!i){this.U=Math.floor(1e5*Math.random()),i=this.U++;let E=new Jt(this,this.j,i),b=this.o;if(this.S&&(b?(b=m(b),_(b,this.S)):b=this.S),this.m!==null||this.O||(E.H=b,b=null),this.P)t:{for(var a=0,c=0;c<this.i.length;c++){e:{var d=this.i[c];if("__data__"in d.map&&(d=d.map.__data__,typeof d=="string")){d=d.length;break e}d=void 0}if(d===void 0)break;if(a+=d,4096<a){a=c;break t}if(a===4096||c===this.i.length-1){a=c+1;break t}}a=1e3}else a=1e3;a=eu(this,E,a),c=Mt(this.I),Y(c,"RID",i),Y(c,"CVER",22),this.D&&Y(c,"X-HTTP-Session-Id",this.D),vn(this,c),b&&(this.O?a="headers="+encodeURIComponent(String(Ka(b)))+"&"+a:this.m&&Ci(c,this.m,b)),xi(this.h,E),this.Ua&&Y(c,"TYPE","init"),this.P?(Y(c,"$req",a),Y(c,"SID","null"),E.T=!0,Ai(E,c,null)):Ai(E,c,a),this.G=2}}else this.G==3&&(i?tu(this,i):this.i.length==0||ka(this.h)||tu(this))};function tu(i,a){var c;a?c=a.l:c=i.U++;let d=Mt(i.I);Y(d,"SID",i.K),Y(d,"RID",c),Y(d,"AID",i.T),vn(i,d),i.m&&i.o&&Ci(d,i.m,i.o),c=new Jt(i,i.j,c,i.B+1),i.m===null&&(c.H=i.o),a&&(i.i=a.D.concat(i.i)),a=eu(i,c,1e3),c.I=Math.round(.5*i.wa)+Math.round(.5*i.wa*Math.random()),xi(i.h,c),Ai(c,d,a)}function vn(i,a){i.H&&$(i.H,function(c,d){Y(a,d,c)}),i.l&&La({},function(c,d){Y(a,d,c)})}function eu(i,a,c){c=Math.min(i.i.length,c);var d=i.l?A(i.l.Na,i.l,i):null;t:{var E=i.i;let b=-1;for(;;){let x=["count="+c];b==-1?0<c?(b=E[0].g,x.push("ofs="+b)):b=0:x.push("ofs="+b);let J=!0;for(let ct=0;ct<c;ct++){let Q=E[ct].g,mt=E[ct].map;if(Q-=b,0>Q)b=Math.max(0,E[ct].g-100),J=!1;else try{oh(mt,x,"req"+Q+"_")}catch{d&&d(mt)}}if(J){d=x.join("&");break t}}}return i=i.i.splice(0,c),a.D=i,d}function nu(i){if(!i.g&&!i.u){i.Y=1;var a=i.Fa;nn||ha(),rn||(nn(),rn=!0),li.add(a,i),i.v=0}}function Vi(i){return i.g||i.u||3<=i.v?!1:(i.Y++,i.u=ln(A(i.Fa,i),su(i,i.v)),i.v++,!0)}n.Fa=function(){if(this.u=null,ru(this),this.ba&&!(this.M||this.g==null||0>=this.R)){var i=2*this.R;this.j.info("BP detection timer enabled: "+i),this.A=ln(A(this.ab,this),i)}},n.ab=function(){this.A&&(this.A=null,this.j.info("BP detection timeout reached."),this.j.info("Buffering proxy detected and switch to long-polling!"),this.F=!1,this.M=!0,vt(10),hr(this),ru(this))};function Ni(i){i.A!=null&&(l.clearTimeout(i.A),i.A=null)}function ru(i){i.g=new Jt(i,i.j,"rpc",i.Y),i.m===null&&(i.g.H=i.o),i.g.O=0;var a=Mt(i.qa);Y(a,"RID","rpc"),Y(a,"SID",i.K),Y(a,"AID",i.T),Y(a,"CI",i.F?"0":"1"),!i.F&&i.ja&&Y(a,"TO",i.ja),Y(a,"TYPE","xmlhttp"),vn(i,a),i.m&&i.o&&Ci(a,i.m,i.o),i.L&&(i.g.I=i.L);var c=i.g;i=i.ia,c.L=1,c.v=ur(Mt(a)),c.m=null,c.P=!0,Ca(c,i)}n.Za=function(){this.C!=null&&(this.C=null,hr(this),Vi(this),vt(19))};function fr(i){i.C!=null&&(l.clearTimeout(i.C),i.C=null)}function iu(i,a){var c=null;if(i.g==a){fr(i),Ni(i),i.g=null;var d=2}else if(Pi(i.h,a))c=a.D,Ma(i.h,a),d=1;else return;if(i.G!=0){if(a.o)if(d==1){c=a.m?a.m.length:0,a=Date.now()-a.F;var E=i.B;d=nr(),wt(d,new Sa(d,c)),dr(i)}else nu(i);else if(E=a.s,E==3||E==0&&0<a.X||!(d==1&&lh(i,a)||d==2&&Vi(i)))switch(c&&0<c.length&&(a=i.h,a.i=a.i.concat(c)),E){case 1:le(i,5);break;case 4:le(i,10);break;case 3:le(i,6);break;default:le(i,2)}}}function su(i,a){let c=i.Ta+Math.floor(Math.random()*i.cb);return i.isActive()||(c*=2),c*a}function le(i,a){if(i.j.info("Error code "+a),a==2){var c=A(i.fb,i),d=i.Xa;let E=!d;d=new ce(d||"//www.google.com/images/cleardot.gif"),l.location&&l.location.protocol=="http"||or(d,"https"),ur(d),E?rh(d.toString(),c):ih(d.toString(),c)}else vt(2);i.G=0,i.l&&i.l.sa(a),ou(i),Za(i)}n.fb=function(i){i?(this.j.info("Successfully pinged google.com"),vt(2)):(this.j.info("Failed to ping google.com"),vt(1))};function ou(i){if(i.G=0,i.ka=[],i.l){let a=Fa(i.h);(a.length!=0||i.i.length!=0)&&(C(i.ka,a),C(i.ka,i.i),i.h.i.length=0,N(i.i),i.i.length=0),i.l.ra()}}function au(i,a,c){var d=c instanceof ce?Mt(c):new ce(c);if(d.g!="")a&&(d.g=a+"."+d.g),ar(d,d.s);else{var E=l.location;d=E.protocol,a=a?a+"."+E.hostname:E.hostname,E=+E.port;var b=new ce(null);d&&or(b,d),a&&(b.g=a),E&&ar(b,E),c&&(b.l=c),d=b}return c=i.D,a=i.ya,c&&a&&Y(d,c,a),Y(d,"VER",i.la),vn(i,d),d}function uu(i,a,c){if(a&&!i.J)throw Error("Can't create secondary domain capable XhrIo object.");return a=i.Ca&&!i.pa?new Z(new gn({eb:c})):new Z(i.pa),a.Ha(i.J),a}n.isActive=function(){return!!this.l&&this.l.isActive(this)};function cu(){}n=cu.prototype,n.ua=function(){},n.ta=function(){},n.sa=function(){},n.ra=function(){},n.isActive=function(){return!0},n.Na=function(){};function mr(){}mr.prototype.g=function(i,a){return new Et(i,a)};function Et(i,a){ft.call(this),this.g=new Xa(a),this.l=i,this.h=a&&a.messageUrlParams||null,i=a&&a.messageHeaders||null,a&&a.clientProtocolHeaderRequired&&(i?i["X-Client-Protocol"]="webchannel":i={"X-Client-Protocol":"webchannel"}),this.g.o=i,i=a&&a.initMessageHeaders||null,a&&a.messageContentType&&(i?i["X-WebChannel-Content-Type"]=a.messageContentType:i={"X-WebChannel-Content-Type":a.messageContentType}),a&&a.va&&(i?i["X-WebChannel-Client-Profile"]=a.va:i={"X-WebChannel-Client-Profile":a.va}),this.g.S=i,(i=a&&a.Sb)&&!j(i)&&(this.g.m=i),this.v=a&&a.supportsCrossDomainXhr||!1,this.u=a&&a.sendRawJson||!1,(a=a&&a.httpSessionIdParam)&&!j(a)&&(this.g.D=a,i=this.h,i!==null&&a in i&&(i=this.h,a in i&&delete i[a])),this.j=new Re(this)}D(Et,ft),Et.prototype.m=function(){this.g.l=this.j,this.v&&(this.g.J=!0),this.g.connect(this.l,this.h||void 0)},Et.prototype.close=function(){Di(this.g)},Et.prototype.o=function(i){var a=this.g;if(typeof i=="string"){var c={};c.__data__=i,i=c}else this.u&&(c={},c.__data__=wi(i),i=c);a.i.push(new Ql(a.Ya++,i)),a.G==3&&dr(a)},Et.prototype.N=function(){this.g.l=null,delete this.j,Di(this.g),delete this.g,Et.aa.N.call(this)};function lu(i){Ei.call(this),i.__headers__&&(this.headers=i.__headers__,this.statusCode=i.__status__,delete i.__headers__,delete i.__status__);var a=i.__sm__;if(a){t:{for(let c in a){i=c;break t}i=void 0}(this.i=i)&&(i=this.i,a=a!==null&&i in a?a[i]:void 0),this.data=a}else this.data=i}D(lu,Ei);function hu(){Ii.call(this),this.status=1}D(hu,Ii);function Re(i){this.g=i}D(Re,cu),Re.prototype.ua=function(){wt(this.g,"a")},Re.prototype.ta=function(i){wt(this.g,new lu(i))},Re.prototype.sa=function(i){wt(this.g,new hu)},Re.prototype.ra=function(){wt(this.g,"b")},mr.prototype.createWebChannel=mr.prototype.g,Et.prototype.send=Et.prototype.o,Et.prototype.open=Et.prototype.m,Et.prototype.close=Et.prototype.close,ss=qt.createWebChannelTransport=function(){return new mr},is=qt.getStatEventTarget=function(){return nr()},rs=qt.Event=ae,Er=qt.Stat={mb:0,pb:1,qb:2,Jb:3,Ob:4,Lb:5,Mb:6,Kb:7,Ib:8,Nb:9,PROXY:10,NOPROXY:11,Gb:12,Cb:13,Db:14,Bb:15,Eb:16,Fb:17,ib:18,hb:19,jb:20},rr.NO_ERROR=0,rr.TIMEOUT=8,rr.HTTP_ERROR=6,Sn=qt.ErrorCode=rr,Ra.COMPLETE="complete",ns=qt.EventType=Ra,Ia.EventType=un,un.OPEN="a",un.CLOSE="b",un.ERROR="c",un.MESSAGE="d",ft.prototype.listen=ft.prototype.K,De=qt.WebChannel=Ia,Ad=qt.FetchXmlHttpFactory=gn,Z.prototype.listenOnce=Z.prototype.L,Z.prototype.getLastError=Z.prototype.Ka,Z.prototype.getLastErrorCode=Z.prototype.Ba,Z.prototype.getStatus=Z.prototype.Z,Z.prototype.getResponseJson=Z.prototype.Oa,Z.prototype.getResponseText=Z.prototype.oa,Z.prototype.send=Z.prototype.ea,Z.prototype.setWithCredentials=Z.prototype.Ha,es=qt.XhrIo=Z}).apply(typeof vr!="undefined"?vr:typeof self!="undefined"?self:typeof window!="undefined"?window:{});var Bu="@firebase/firestore";var at=class{constructor(t){this.uid=t}isAuthenticated(){return this.uid!=null}toKey(){return this.isAuthenticated()?"uid:"+this.uid:"anonymous-user"}isEqual(t){return t.uid===this.uid}};at.UNAUTHENTICATED=new at(null),at.GOOGLE_CREDENTIALS=new at("google-credentials-uid"),at.FIRST_PARTY=new at("first-party-uid"),at.MOCK_USER=new at("mock-user");var Xe="10.14.0";var ge=new Ce("@firebase/firestore");function Rn(){return ge.logLevel}function V(n,...t){if(ge.logLevel<=z.DEBUG){let e=t.map(zo);ge.debug(`Firestore (${Xe}): ${n}`,...e)}}function zt(n,...t){if(ge.logLevel<=z.ERROR){let e=t.map(zo);ge.error(`Firestore (${Xe}): ${n}`,...e)}}function Be(n,...t){if(ge.logLevel<=z.WARN){let e=t.map(zo);ge.warn(`Firestore (${Xe}): ${n}`,...e)}}function zo(n){if(typeof n=="string")return n;try{return function(e){return JSON.stringify(e)}(n)}catch{return n}}function M(n="Unexpected state"){let t=`FIRESTORE (${Xe}) INTERNAL ASSERTION FAILED: `+n;throw zt(t),new Error(t)}function H(n,t){n||M()}function L(n,t){return n}var R={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"},k=class extends Lt{constructor(t,e){super(t,e),this.code=t,this.message=e,this.toString=()=>`${this.name}: [code=${this.code}]: ${this.message}`}};var jt=class{constructor(){this.promise=new Promise((t,e)=>{this.resolve=t,this.reject=e})}};var Sr=class{constructor(t,e){this.user=e,this.type="OAuth",this.headers=new Map,this.headers.set("Authorization",`Bearer ${t}`)}},ls=class{getToken(){return Promise.resolve(null)}invalidateToken(){}start(t,e){t.enqueueRetryable(()=>e(at.UNAUTHENTICATED))}shutdown(){}},hs=class{constructor(t){this.token=t,this.changeListener=null}getToken(){return Promise.resolve(this.token)}invalidateToken(){}start(t,e){this.changeListener=e,t.enqueueRetryable(()=>e(this.token.user))}shutdown(){this.changeListener=null}},ds=class{constructor(t){this.t=t,this.currentUser=at.UNAUTHENTICATED,this.i=0,this.forceRefresh=!1,this.auth=null}start(t,e){H(this.o===void 0);let r=this.i,s=h=>this.i!==r?(r=this.i,e(h)):Promise.resolve(),o=new jt;this.o=()=>{this.i++,this.currentUser=this.u(),o.resolve(),o=new jt,t.enqueueRetryable(()=>s(this.currentUser))};let u=()=>{let h=o;t.enqueueRetryable(async()=>{await h.promise,await s(this.currentUser)})},l=h=>{V("FirebaseAuthCredentialsProvider","Auth detected"),this.auth=h,this.o&&(this.auth.addAuthTokenListener(this.o),u())};this.t.onInit(h=>l(h)),setTimeout(()=>{if(!this.auth){let h=this.t.getImmediate({optional:!0});h?l(h):(V("FirebaseAuthCredentialsProvider","Auth not yet detected"),o.resolve(),o=new jt)}},0),u()}getToken(){let t=this.i,e=this.forceRefresh;return this.forceRefresh=!1,this.auth?this.auth.getToken(e).then(r=>this.i!==t?(V("FirebaseAuthCredentialsProvider","getToken aborted due to token change."),this.getToken()):r?(H(typeof r.accessToken=="string"),new Sr(r.accessToken,this.currentUser)):null):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.auth&&this.o&&this.auth.removeAuthTokenListener(this.o),this.o=void 0}u(){let t=this.auth&&this.auth.getUid();return H(t===null||typeof t=="string"),new at(t)}},fs=class{constructor(t,e,r){this.l=t,this.h=e,this.P=r,this.type="FirstParty",this.user=at.FIRST_PARTY,this.I=new Map}T(){return this.P?this.P():null}get headers(){this.I.set("X-Goog-AuthUser",this.l);let t=this.T();return t&&this.I.set("Authorization",t),this.h&&this.I.set("X-Goog-Iam-Authorization-Token",this.h),this.I}},ms=class{constructor(t,e,r){this.l=t,this.h=e,this.P=r}getToken(){return Promise.resolve(new fs(this.l,this.h,this.P))}start(t,e){t.enqueueRetryable(()=>e(at.FIRST_PARTY))}shutdown(){}invalidateToken(){}},ps=class{constructor(t){this.value=t,this.type="AppCheck",this.headers=new Map,t&&t.length>0&&this.headers.set("x-firebase-appcheck",this.value)}},gs=class{constructor(t){this.A=t,this.forceRefresh=!1,this.appCheck=null,this.R=null}start(t,e){H(this.o===void 0);let r=o=>{o.error!=null&&V("FirebaseAppCheckTokenProvider",`Error getting App Check token; using placeholder token instead. Error: ${o.error.message}`);let u=o.token!==this.R;return this.R=o.token,V("FirebaseAppCheckTokenProvider",`Received ${u?"new":"existing"} token.`),u?e(o.token):Promise.resolve()};this.o=o=>{t.enqueueRetryable(()=>r(o))};let s=o=>{V("FirebaseAppCheckTokenProvider","AppCheck detected"),this.appCheck=o,this.o&&this.appCheck.addTokenListener(this.o)};this.A.onInit(o=>s(o)),setTimeout(()=>{if(!this.appCheck){let o=this.A.getImmediate({optional:!0});o?s(o):V("FirebaseAppCheckTokenProvider","AppCheck not yet detected")}},0)}getToken(){let t=this.forceRefresh;return this.forceRefresh=!1,this.appCheck?this.appCheck.getToken(t).then(e=>e?(H(typeof e.token=="string"),this.R=e.token,new ps(e.token)):null):Promise.resolve(null)}invalidateToken(){this.forceRefresh=!0}shutdown(){this.appCheck&&this.o&&this.appCheck.removeTokenListener(this.o),this.o=void 0}};function Sd(n){let t=typeof self!="undefined"&&(self.crypto||self.msCrypto),e=new Uint8Array(n);if(t&&typeof t.getRandomValues=="function")t.getRandomValues(e);else for(let r=0;r<n;r++)e[r]=Math.floor(256*Math.random());return e}var Rr=class{static newId(){let t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",e=Math.floor(256/t.length)*t.length,r="";for(;r.length<20;){let s=Sd(40);for(let o=0;o<s.length;++o)r.length<20&&s[o]<e&&(r+=t.charAt(s[o]%t.length))}return r}};function W(n,t){return n<t?-1:n>t?1:0}function Ue(n,t,e){return n.length===t.length&&n.every((r,s)=>e(r,t[s]))}var lt=class n{constructor(t,e){if(this.seconds=t,this.nanoseconds=e,e<0)throw new k(R.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+e);if(e>=1e9)throw new k(R.INVALID_ARGUMENT,"Timestamp nanoseconds out of range: "+e);if(t<-62135596800)throw new k(R.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t);if(t>=253402300800)throw new k(R.INVALID_ARGUMENT,"Timestamp seconds out of range: "+t)}static now(){return n.fromMillis(Date.now())}static fromDate(t){return n.fromMillis(t.getTime())}static fromMillis(t){let e=Math.floor(t/1e3),r=Math.floor(1e6*(t-1e3*e));return new n(e,r)}toDate(){return new Date(this.toMillis())}toMillis(){return 1e3*this.seconds+this.nanoseconds/1e6}_compareTo(t){return this.seconds===t.seconds?W(this.nanoseconds,t.nanoseconds):W(this.seconds,t.seconds)}isEqual(t){return t.seconds===this.seconds&&t.nanoseconds===this.nanoseconds}toString(){return"Timestamp(seconds="+this.seconds+", nanoseconds="+this.nanoseconds+")"}toJSON(){return{seconds:this.seconds,nanoseconds:this.nanoseconds}}valueOf(){let t=this.seconds- -62135596800;return String(t).padStart(12,"0")+"."+String(this.nanoseconds).padStart(9,"0")}};var B=class n{constructor(t){this.timestamp=t}static fromTimestamp(t){return new n(t)}static min(){return new n(new lt(0,0))}static max(){return new n(new lt(253402300799,999999999))}compareTo(t){return this.timestamp._compareTo(t.timestamp)}isEqual(t){return this.timestamp.isEqual(t.timestamp)}toMicroseconds(){return 1e6*this.timestamp.seconds+this.timestamp.nanoseconds/1e3}toString(){return"SnapshotVersion("+this.timestamp.toString()+")"}toTimestamp(){return this.timestamp}};var Pr=class n{constructor(t,e,r){e===void 0?e=0:e>t.length&&M(),r===void 0?r=t.length-e:r>t.length-e&&M(),this.segments=t,this.offset=e,this.len=r}get length(){return this.len}isEqual(t){return n.comparator(this,t)===0}child(t){let e=this.segments.slice(this.offset,this.limit());return t instanceof n?t.forEach(r=>{e.push(r)}):e.push(t),this.construct(e)}limit(){return this.offset+this.length}popFirst(t){return t=t===void 0?1:t,this.construct(this.segments,this.offset+t,this.length-t)}popLast(){return this.construct(this.segments,this.offset,this.length-1)}firstSegment(){return this.segments[this.offset]}lastSegment(){return this.get(this.length-1)}get(t){return this.segments[this.offset+t]}isEmpty(){return this.length===0}isPrefixOf(t){if(t.length<this.length)return!1;for(let e=0;e<this.length;e++)if(this.get(e)!==t.get(e))return!1;return!0}isImmediateParentOf(t){if(this.length+1!==t.length)return!1;for(let e=0;e<this.length;e++)if(this.get(e)!==t.get(e))return!1;return!0}forEach(t){for(let e=this.offset,r=this.limit();e<r;e++)t(this.segments[e])}toArray(){return this.segments.slice(this.offset,this.limit())}static comparator(t,e){let r=Math.min(t.length,e.length);for(let s=0;s<r;s++){let o=t.get(s),u=e.get(s);if(o<u)return-1;if(o>u)return 1}return t.length<e.length?-1:t.length>e.length?1:0}},it=class n extends Pr{construct(t,e,r){return new n(t,e,r)}canonicalString(){return this.toArray().join("/")}toString(){return this.canonicalString()}toUriEncodedString(){return this.toArray().map(encodeURIComponent).join("/")}static fromString(...t){let e=[];for(let r of t){if(r.indexOf("//")>=0)throw new k(R.INVALID_ARGUMENT,`Invalid segment (${r}). Paths must not contain // in them.`);e.push(...r.split("/").filter(s=>s.length>0))}return new n(e)}static emptyPath(){return new n([])}},Rd=/^[_a-zA-Z][_a-zA-Z0-9]*$/,It=class n extends Pr{construct(t,e,r){return new n(t,e,r)}static isValidIdentifier(t){return Rd.test(t)}canonicalString(){return this.toArray().map(t=>(t=t.replace(/\\/g,"\\\\").replace(/`/g,"\\`"),n.isValidIdentifier(t)||(t="`"+t+"`"),t)).join(".")}toString(){return this.canonicalString()}isKeyField(){return this.length===1&&this.get(0)==="__name__"}static keyField(){return new n(["__name__"])}static fromServerFormat(t){let e=[],r="",s=0,o=()=>{if(r.length===0)throw new k(R.INVALID_ARGUMENT,`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`);e.push(r),r=""},u=!1;for(;s<t.length;){let l=t[s];if(l==="\\"){if(s+1===t.length)throw new k(R.INVALID_ARGUMENT,"Path has trailing escape character: "+t);let h=t[s+1];if(h!=="\\"&&h!=="."&&h!=="`")throw new k(R.INVALID_ARGUMENT,"Path has invalid escape sequence: "+t);r+=h,s+=2}else l==="`"?(u=!u,s++):l!=="."||u?(r+=l,s++):(o(),s++)}if(o(),u)throw new k(R.INVALID_ARGUMENT,"Unterminated ` in path: "+t);return new n(e)}static emptyPath(){return new n([])}};var O=class n{constructor(t){this.path=t}static fromPath(t){return new n(it.fromString(t))}static fromName(t){return new n(it.fromString(t).popFirst(5))}static empty(){return new n(it.emptyPath())}get collectionGroup(){return this.path.popLast().lastSegment()}hasCollectionId(t){return this.path.length>=2&&this.path.get(this.path.length-2)===t}getCollectionGroup(){return this.path.get(this.path.length-2)}getCollectionPath(){return this.path.popLast()}isEqual(t){return t!==null&&it.comparator(this.path,t.path)===0}toString(){return this.path.toString()}static comparator(t,e){return it.comparator(t.path,e.path)}static isDocumentKey(t){return t.length%2==0}static fromSegments(t){return new n(new it(t.slice()))}};var ys=class{constructor(t,e,r,s){this.indexId=t,this.collectionGroup=e,this.fields=r,this.indexState=s}};ys.UNKNOWN_ID=-1;function Pd(n,t){let e=n.toTimestamp().seconds,r=n.toTimestamp().nanoseconds+1,s=B.fromTimestamp(r===1e9?new lt(e+1,0):new lt(e,r));return new ye(s,O.empty(),t)}function xd(n){return new ye(n.readTime,n.key,-1)}var ye=class n{constructor(t,e,r){this.readTime=t,this.documentKey=e,this.largestBatchId=r}static min(){return new n(B.min(),O.empty(),-1)}static max(){return new n(B.max(),O.empty(),-1)}};function Cd(n,t){let e=n.readTime.compareTo(t.readTime);return e!==0?e:(e=O.comparator(n.documentKey,t.documentKey),e!==0?e:W(n.largestBatchId,t.largestBatchId))}var Dd="The current tab is not in the required state to perform this operation. It might be necessary to refresh the browser tab.",_s=class{constructor(){this.onCommittedListeners=[]}addOnCommittedListener(t){this.onCommittedListeners.push(t)}raiseOnCommittedEvent(){this.onCommittedListeners.forEach(t=>t())}};async function Hn(n){if(n.code!==R.FAILED_PRECONDITION||n.message!==Dd)throw n;V("LocalStore","Unexpectedly lost primary lease")}var P=class n{constructor(t){this.nextCallback=null,this.catchCallback=null,this.result=void 0,this.error=void 0,this.isDone=!1,this.callbackAttached=!1,t(e=>{this.isDone=!0,this.result=e,this.nextCallback&&this.nextCallback(e)},e=>{this.isDone=!0,this.error=e,this.catchCallback&&this.catchCallback(e)})}catch(t){return this.next(void 0,t)}next(t,e){return this.callbackAttached&&M(),this.callbackAttached=!0,this.isDone?this.error?this.wrapFailure(e,this.error):this.wrapSuccess(t,this.result):new n((r,s)=>{this.nextCallback=o=>{this.wrapSuccess(t,o).next(r,s)},this.catchCallback=o=>{this.wrapFailure(e,o).next(r,s)}})}toPromise(){return new Promise((t,e)=>{this.next(t,e)})}wrapUserFunction(t){try{let e=t();return e instanceof n?e:n.resolve(e)}catch(e){return n.reject(e)}}wrapSuccess(t,e){return t?this.wrapUserFunction(()=>t(e)):n.resolve(e)}wrapFailure(t,e){return t?this.wrapUserFunction(()=>t(e)):n.reject(e)}static resolve(t){return new n((e,r)=>{e(t)})}static reject(t){return new n((e,r)=>{r(t)})}static waitFor(t){return new n((e,r)=>{let s=0,o=0,u=!1;t.forEach(l=>{++s,l.next(()=>{++o,u&&o===s&&e()},h=>r(h))}),u=!0,o===s&&e()})}static or(t){let e=n.resolve(!1);for(let r of t)e=e.next(s=>s?n.resolve(s):r());return e}static forEach(t,e){let r=[];return t.forEach((s,o)=>{r.push(e.call(this,s,o))}),this.waitFor(r)}static mapArray(t,e){return new n((r,s)=>{let o=t.length,u=new Array(o),l=0;for(let h=0;h<o;h++){let f=h;e(t[f]).next(p=>{u[f]=p,++l,l===o&&r(u)},p=>s(p))}})}static doWhile(t,e){return new n((r,s)=>{let o=()=>{t()===!0?e().next(()=>{o()},s):r()};o()})}};function Vd(n){let t=n.match(/Android ([\d.]+)/i),e=t?t[1].split(".").slice(0,2).join("."):"-1";return Number(e)}function Jn(n){return n.name==="IndexedDbTransactionError"}var Nn=class{constructor(t,e){this.previousValue=t,e&&(e.sequenceNumberHandler=r=>this.ie(r),this.se=r=>e.writeSequenceNumber(r))}ie(t){return this.previousValue=Math.max(t,this.previousValue),this.previousValue}next(){let t=++this.previousValue;return this.se&&this.se(t),t}};Nn.oe=-1;function ni(n){return n==null}function kn(n){return n===0&&1/n==-1/0}function Nd(n){return typeof n=="number"&&Number.isInteger(n)&&!kn(n)&&n<=Number.MAX_SAFE_INTEGER&&n>=Number.MIN_SAFE_INTEGER}var kd=["mutationQueues","mutations","documentMutations","remoteDocuments","targets","owner","targetGlobal","targetDocuments","clientMetadata","remoteDocumentGlobal","collectionParents","bundles","namedQueries"],op=[...kd,"documentOverlays"],Od=["mutationQueues","mutations","documentMutations","remoteDocumentsV14","targets","owner","targetGlobal","targetDocuments","clientMetadata","remoteDocumentGlobal","collectionParents","bundles","namedQueries","documentOverlays"],Md=Od,Fd=[...Md,"indexConfiguration","indexState","indexEntries"];var ap=[...Fd,"globals"];function Uu(n){let t=0;for(let e in n)Object.prototype.hasOwnProperty.call(n,e)&&t++;return t}function Ze(n,t){for(let e in n)Object.prototype.hasOwnProperty.call(n,e)&&t(e,n[e])}function gc(n){for(let t in n)if(Object.prototype.hasOwnProperty.call(n,t))return!1;return!0}var tt=class n{constructor(t,e){this.comparator=t,this.root=e||Ct.EMPTY}insert(t,e){return new n(this.comparator,this.root.insert(t,e,this.comparator).copy(null,null,Ct.BLACK,null,null))}remove(t){return new n(this.comparator,this.root.remove(t,this.comparator).copy(null,null,Ct.BLACK,null,null))}get(t){let e=this.root;for(;!e.isEmpty();){let r=this.comparator(t,e.key);if(r===0)return e.value;r<0?e=e.left:r>0&&(e=e.right)}return null}indexOf(t){let e=0,r=this.root;for(;!r.isEmpty();){let s=this.comparator(t,r.key);if(s===0)return e+r.left.size;s<0?r=r.left:(e+=r.left.size+1,r=r.right)}return-1}isEmpty(){return this.root.isEmpty()}get size(){return this.root.size}minKey(){return this.root.minKey()}maxKey(){return this.root.maxKey()}inorderTraversal(t){return this.root.inorderTraversal(t)}forEach(t){this.inorderTraversal((e,r)=>(t(e,r),!1))}toString(){let t=[];return this.inorderTraversal((e,r)=>(t.push(`${e}:${r}`),!1)),`{${t.join(", ")}}`}reverseTraversal(t){return this.root.reverseTraversal(t)}getIterator(){return new Oe(this.root,null,this.comparator,!1)}getIteratorFrom(t){return new Oe(this.root,t,this.comparator,!1)}getReverseIterator(){return new Oe(this.root,null,this.comparator,!0)}getReverseIteratorFrom(t){return new Oe(this.root,t,this.comparator,!0)}},Oe=class{constructor(t,e,r,s){this.isReverse=s,this.nodeStack=[];let o=1;for(;!t.isEmpty();)if(o=e?r(t.key,e):1,e&&s&&(o*=-1),o<0)t=this.isReverse?t.left:t.right;else{if(o===0){this.nodeStack.push(t);break}this.nodeStack.push(t),t=this.isReverse?t.right:t.left}}getNext(){let t=this.nodeStack.pop(),e={key:t.key,value:t.value};if(this.isReverse)for(t=t.left;!t.isEmpty();)this.nodeStack.push(t),t=t.right;else for(t=t.right;!t.isEmpty();)this.nodeStack.push(t),t=t.left;return e}hasNext(){return this.nodeStack.length>0}peek(){if(this.nodeStack.length===0)return null;let t=this.nodeStack[this.nodeStack.length-1];return{key:t.key,value:t.value}}},Ct=class n{constructor(t,e,r,s,o){this.key=t,this.value=e,this.color=r!=null?r:n.RED,this.left=s!=null?s:n.EMPTY,this.right=o!=null?o:n.EMPTY,this.size=this.left.size+1+this.right.size}copy(t,e,r,s,o){return new n(t!=null?t:this.key,e!=null?e:this.value,r!=null?r:this.color,s!=null?s:this.left,o!=null?o:this.right)}isEmpty(){return!1}inorderTraversal(t){return this.left.inorderTraversal(t)||t(this.key,this.value)||this.right.inorderTraversal(t)}reverseTraversal(t){return this.right.reverseTraversal(t)||t(this.key,this.value)||this.left.reverseTraversal(t)}min(){return this.left.isEmpty()?this:this.left.min()}minKey(){return this.min().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(t,e,r){let s=this,o=r(t,s.key);return s=o<0?s.copy(null,null,null,s.left.insert(t,e,r),null):o===0?s.copy(null,e,null,null,null):s.copy(null,null,null,null,s.right.insert(t,e,r)),s.fixUp()}removeMin(){if(this.left.isEmpty())return n.EMPTY;let t=this;return t.left.isRed()||t.left.left.isRed()||(t=t.moveRedLeft()),t=t.copy(null,null,null,t.left.removeMin(),null),t.fixUp()}remove(t,e){let r,s=this;if(e(t,s.key)<0)s.left.isEmpty()||s.left.isRed()||s.left.left.isRed()||(s=s.moveRedLeft()),s=s.copy(null,null,null,s.left.remove(t,e),null);else{if(s.left.isRed()&&(s=s.rotateRight()),s.right.isEmpty()||s.right.isRed()||s.right.left.isRed()||(s=s.moveRedRight()),e(t,s.key)===0){if(s.right.isEmpty())return n.EMPTY;r=s.right.min(),s=s.copy(r.key,r.value,null,null,s.right.removeMin())}s=s.copy(null,null,null,null,s.right.remove(t,e))}return s.fixUp()}isRed(){return this.color}fixUp(){let t=this;return t.right.isRed()&&!t.left.isRed()&&(t=t.rotateLeft()),t.left.isRed()&&t.left.left.isRed()&&(t=t.rotateRight()),t.left.isRed()&&t.right.isRed()&&(t=t.colorFlip()),t}moveRedLeft(){let t=this.colorFlip();return t.right.left.isRed()&&(t=t.copy(null,null,null,null,t.right.rotateRight()),t=t.rotateLeft(),t=t.colorFlip()),t}moveRedRight(){let t=this.colorFlip();return t.left.left.isRed()&&(t=t.rotateRight(),t=t.colorFlip()),t}rotateLeft(){let t=this.copy(null,null,n.RED,null,this.right.left);return this.right.copy(null,null,this.color,t,null)}rotateRight(){let t=this.copy(null,null,n.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,t)}colorFlip(){let t=this.left.copy(null,null,!this.left.color,null,null),e=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,t,e)}checkMaxDepth(){let t=this.check();return Math.pow(2,t)<=this.size+1}check(){if(this.isRed()&&this.left.isRed()||this.right.isRed())throw M();let t=this.left.check();if(t!==this.right.check())throw M();return t+(this.isRed()?0:1)}};Ct.EMPTY=null,Ct.RED=!0,Ct.BLACK=!1;Ct.EMPTY=new class{constructor(){this.size=0}get key(){throw M()}get value(){throw M()}get color(){throw M()}get left(){throw M()}get right(){throw M()}copy(t,e,r,s,o){return this}insert(t,e,r){return new Ct(t,e)}remove(t,e){return this}isEmpty(){return!0}inorderTraversal(t){return!1}reverseTraversal(t){return!1}minKey(){return null}maxKey(){return null}isRed(){return!1}checkMaxDepth(){return!0}check(){return 0}};var yt=class n{constructor(t){this.comparator=t,this.data=new tt(this.comparator)}has(t){return this.data.get(t)!==null}first(){return this.data.minKey()}last(){return this.data.maxKey()}get size(){return this.data.size}indexOf(t){return this.data.indexOf(t)}forEach(t){this.data.inorderTraversal((e,r)=>(t(e),!1))}forEachInRange(t,e){let r=this.data.getIteratorFrom(t[0]);for(;r.hasNext();){let s=r.getNext();if(this.comparator(s.key,t[1])>=0)return;e(s.key)}}forEachWhile(t,e){let r;for(r=e!==void 0?this.data.getIteratorFrom(e):this.data.getIterator();r.hasNext();)if(!t(r.getNext().key))return}firstAfterOrEqual(t){let e=this.data.getIteratorFrom(t);return e.hasNext()?e.getNext().key:null}getIterator(){return new xr(this.data.getIterator())}getIteratorFrom(t){return new xr(this.data.getIteratorFrom(t))}add(t){return this.copy(this.data.remove(t).insert(t,!0))}delete(t){return this.has(t)?this.copy(this.data.remove(t)):this}isEmpty(){return this.data.isEmpty()}unionWith(t){let e=this;return e.size<t.size&&(e=t,t=this),t.forEach(r=>{e=e.add(r)}),e}isEqual(t){if(!(t instanceof n)||this.size!==t.size)return!1;let e=this.data.getIterator(),r=t.data.getIterator();for(;e.hasNext();){let s=e.getNext().key,o=r.getNext().key;if(this.comparator(s,o)!==0)return!1}return!0}toArray(){let t=[];return this.forEach(e=>{t.push(e)}),t}toString(){let t=[];return this.forEach(e=>t.push(e)),"SortedSet("+t.toString()+")"}copy(t){let e=new n(this.comparator);return e.data=t,e}},xr=class{constructor(t){this.iter=t}getNext(){return this.iter.getNext().key}hasNext(){return this.iter.hasNext()}};var xt=class n{constructor(t){this.fields=t,t.sort(It.comparator)}static empty(){return new n([])}unionWith(t){let e=new yt(It.comparator);for(let r of this.fields)e=e.add(r);for(let r of t)e=e.add(r);return new n(e.toArray())}covers(t){for(let e of this.fields)if(e.isPrefixOf(t))return!0;return!1}isEqual(t){return Ue(this.fields,t.fields,(e,r)=>e.isEqual(r))}};var Cr=class extends Error{constructor(){super(...arguments),this.name="Base64DecodeError"}};var _t=class n{constructor(t){this.binaryString=t}static fromBase64String(t){let e=function(s){try{return atob(s)}catch(o){throw typeof DOMException!="undefined"&&o instanceof DOMException?new Cr("Invalid base64 string: "+o):o}}(t);return new n(e)}static fromUint8Array(t){let e=function(s){let o="";for(let u=0;u<s.length;++u)o+=String.fromCharCode(s[u]);return o}(t);return new n(e)}[Symbol.iterator](){let t=0;return{next:()=>t<this.binaryString.length?{value:this.binaryString.charCodeAt(t++),done:!1}:{value:void 0,done:!0}}}toBase64(){return function(e){return btoa(e)}(this.binaryString)}toUint8Array(){return function(e){let r=new Uint8Array(e.length);for(let s=0;s<e.length;s++)r[s]=e.charCodeAt(s);return r}(this.binaryString)}approximateByteSize(){return 2*this.binaryString.length}compareTo(t){return W(this.binaryString,t.binaryString)}isEqual(t){return this.binaryString===t.binaryString}};_t.EMPTY_BYTE_STRING=new _t("");var Ld=new RegExp(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.(\d+))?Z$/);function Gt(n){if(H(!!n),typeof n=="string"){let t=0,e=Ld.exec(n);if(H(!!e),e[1]){let s=e[1];s=(s+"000000000").substr(0,9),t=Number(s)}let r=new Date(n);return{seconds:Math.floor(r.getTime()/1e3),nanos:t}}return{seconds:X(n.seconds),nanos:X(n.nanos)}}function X(n){return typeof n=="number"?n:typeof n=="string"?Number(n):0}function ne(n){return typeof n=="string"?_t.fromBase64String(n):_t.fromUint8Array(n)}function Go(n){var t,e;return((e=(((t=n==null?void 0:n.mapValue)===null||t===void 0?void 0:t.fields)||{}).__type__)===null||e===void 0?void 0:e.stringValue)==="server_timestamp"}function $o(n){let t=n.mapValue.fields.__previous_value__;return Go(t)?$o(t):t}function On(n){let t=Gt(n.mapValue.fields.__local_write_time__.timestampValue);return new lt(t.seconds,t.nanos)}var ws=class{constructor(t,e,r,s,o,u,l,h,f){this.databaseId=t,this.appId=e,this.persistenceKey=r,this.host=s,this.ssl=o,this.forceLongPolling=u,this.autoDetectLongPolling=l,this.longPollingOptions=h,this.useFetchStreams=f}},Dr=class n{constructor(t,e){this.projectId=t,this.database=e||"(default)"}static empty(){return new n("","")}get isDefaultDatabase(){return this.database==="(default)"}isEqual(t){return t instanceof n&&t.projectId===this.projectId&&t.database===this.database}};var Ir={mapValue:{fields:{__type__:{stringValue:"__max__"}}}};function _e(n){return"nullValue"in n?0:"booleanValue"in n?1:"integerValue"in n||"doubleValue"in n?2:"timestampValue"in n?3:"stringValue"in n?5:"bytesValue"in n?6:"referenceValue"in n?7:"geoPointValue"in n?8:"arrayValue"in n?9:"mapValue"in n?Go(n)?4:_c(n)?9007199254740991:yc(n)?10:11:M()}function Nt(n,t){if(n===t)return!0;let e=_e(n);if(e!==_e(t))return!1;switch(e){case 0:case 9007199254740991:return!0;case 1:return n.booleanValue===t.booleanValue;case 4:return On(n).isEqual(On(t));case 3:return function(s,o){if(typeof s.timestampValue=="string"&&typeof o.timestampValue=="string"&&s.timestampValue.length===o.timestampValue.length)return s.timestampValue===o.timestampValue;let u=Gt(s.timestampValue),l=Gt(o.timestampValue);return u.seconds===l.seconds&&u.nanos===l.nanos}(n,t);case 5:return n.stringValue===t.stringValue;case 6:return function(s,o){return ne(s.bytesValue).isEqual(ne(o.bytesValue))}(n,t);case 7:return n.referenceValue===t.referenceValue;case 8:return function(s,o){return X(s.geoPointValue.latitude)===X(o.geoPointValue.latitude)&&X(s.geoPointValue.longitude)===X(o.geoPointValue.longitude)}(n,t);case 2:return function(s,o){if("integerValue"in s&&"integerValue"in o)return X(s.integerValue)===X(o.integerValue);if("doubleValue"in s&&"doubleValue"in o){let u=X(s.doubleValue),l=X(o.doubleValue);return u===l?kn(u)===kn(l):isNaN(u)&&isNaN(l)}return!1}(n,t);case 9:return Ue(n.arrayValue.values||[],t.arrayValue.values||[],Nt);case 10:case 11:return function(s,o){let u=s.mapValue.fields||{},l=o.mapValue.fields||{};if(Uu(u)!==Uu(l))return!1;for(let h in u)if(u.hasOwnProperty(h)&&(l[h]===void 0||!Nt(u[h],l[h])))return!1;return!0}(n,t);default:return M()}}function Mn(n,t){return(n.values||[]).find(e=>Nt(e,t))!==void 0}function qe(n,t){if(n===t)return 0;let e=_e(n),r=_e(t);if(e!==r)return W(e,r);switch(e){case 0:case 9007199254740991:return 0;case 1:return W(n.booleanValue,t.booleanValue);case 2:return function(o,u){let l=X(o.integerValue||o.doubleValue),h=X(u.integerValue||u.doubleValue);return l<h?-1:l>h?1:l===h?0:isNaN(l)?isNaN(h)?0:-1:1}(n,t);case 3:return qu(n.timestampValue,t.timestampValue);case 4:return qu(On(n),On(t));case 5:return W(n.stringValue,t.stringValue);case 6:return function(o,u){let l=ne(o),h=ne(u);return l.compareTo(h)}(n.bytesValue,t.bytesValue);case 7:return function(o,u){let l=o.split("/"),h=u.split("/");for(let f=0;f<l.length&&f<h.length;f++){let p=W(l[f],h[f]);if(p!==0)return p}return W(l.length,h.length)}(n.referenceValue,t.referenceValue);case 8:return function(o,u){let l=W(X(o.latitude),X(u.latitude));return l!==0?l:W(X(o.longitude),X(u.longitude))}(n.geoPointValue,t.geoPointValue);case 9:return ju(n.arrayValue,t.arrayValue);case 10:return function(o,u){var l,h,f,p;let T=o.fields||{},A=u.fields||{},S=(l=T.value)===null||l===void 0?void 0:l.arrayValue,D=(h=A.value)===null||h===void 0?void 0:h.arrayValue,N=W(((f=S==null?void 0:S.values)===null||f===void 0?void 0:f.length)||0,((p=D==null?void 0:D.values)===null||p===void 0?void 0:p.length)||0);return N!==0?N:ju(S,D)}(n.mapValue,t.mapValue);case 11:return function(o,u){if(o===Ir.mapValue&&u===Ir.mapValue)return 0;if(o===Ir.mapValue)return 1;if(u===Ir.mapValue)return-1;let l=o.fields||{},h=Object.keys(l),f=u.fields||{},p=Object.keys(f);h.sort(),p.sort();for(let T=0;T<h.length&&T<p.length;++T){let A=W(h[T],p[T]);if(A!==0)return A;let S=qe(l[h[T]],f[p[T]]);if(S!==0)return S}return W(h.length,p.length)}(n.mapValue,t.mapValue);default:throw M()}}function qu(n,t){if(typeof n=="string"&&typeof t=="string"&&n.length===t.length)return W(n,t);let e=Gt(n),r=Gt(t),s=W(e.seconds,r.seconds);return s!==0?s:W(e.nanos,r.nanos)}function ju(n,t){let e=n.values||[],r=t.values||[];for(let s=0;s<e.length&&s<r.length;++s){let o=qe(e[s],r[s]);if(o)return o}return W(e.length,r.length)}function je(n){return vs(n)}function vs(n){return"nullValue"in n?"null":"booleanValue"in n?""+n.booleanValue:"integerValue"in n?""+n.integerValue:"doubleValue"in n?""+n.doubleValue:"timestampValue"in n?function(e){let r=Gt(e);return`time(${r.seconds},${r.nanos})`}(n.timestampValue):"stringValue"in n?n.stringValue:"bytesValue"in n?function(e){return ne(e).toBase64()}(n.bytesValue):"referenceValue"in n?function(e){return O.fromName(e).toString()}(n.referenceValue):"geoPointValue"in n?function(e){return`geo(${e.latitude},${e.longitude})`}(n.geoPointValue):"arrayValue"in n?function(e){let r="[",s=!0;for(let o of e.values||[])s?s=!1:r+=",",r+=vs(o);return r+"]"}(n.arrayValue):"mapValue"in n?function(e){let r=Object.keys(e.fields||{}).sort(),s="{",o=!0;for(let u of r)o?o=!1:s+=",",s+=`${u}:${vs(e.fields[u])}`;return s+"}"}(n.mapValue):M()}function Es(n){return!!n&&"integerValue"in n}function Ko(n){return!!n&&"arrayValue"in n}function zu(n){return!!n&&"nullValue"in n}function Gu(n){return!!n&&"doubleValue"in n&&isNaN(Number(n.doubleValue))}function br(n){return!!n&&"mapValue"in n}function yc(n){var t,e;return((e=(((t=n==null?void 0:n.mapValue)===null||t===void 0?void 0:t.fields)||{}).__type__)===null||e===void 0?void 0:e.stringValue)==="__vector__"}function xn(n){if(n.geoPointValue)return{geoPointValue:Object.assign({},n.geoPointValue)};if(n.timestampValue&&typeof n.timestampValue=="object")return{timestampValue:Object.assign({},n.timestampValue)};if(n.mapValue){let t={mapValue:{fields:{}}};return Ze(n.mapValue.fields,(e,r)=>t.mapValue.fields[e]=xn(r)),t}if(n.arrayValue){let t={arrayValue:{values:[]}};for(let e=0;e<(n.arrayValue.values||[]).length;++e)t.arrayValue.values[e]=xn(n.arrayValue.values[e]);return t}return Object.assign({},n)}function _c(n){return(((n.mapValue||{}).fields||{}).__type__||{}).stringValue==="__max__"}var At=class n{constructor(t){this.value=t}static empty(){return new n({mapValue:{}})}field(t){if(t.isEmpty())return this.value;{let e=this.value;for(let r=0;r<t.length-1;++r)if(e=(e.mapValue.fields||{})[t.get(r)],!br(e))return null;return e=(e.mapValue.fields||{})[t.lastSegment()],e||null}}set(t,e){this.getFieldsMap(t.popLast())[t.lastSegment()]=xn(e)}setAll(t){let e=It.emptyPath(),r={},s=[];t.forEach((u,l)=>{if(!e.isImmediateParentOf(l)){let h=this.getFieldsMap(e);this.applyChanges(h,r,s),r={},s=[],e=l.popLast()}u?r[l.lastSegment()]=xn(u):s.push(l.lastSegment())});let o=this.getFieldsMap(e);this.applyChanges(o,r,s)}delete(t){let e=this.field(t.popLast());br(e)&&e.mapValue.fields&&delete e.mapValue.fields[t.lastSegment()]}isEqual(t){return Nt(this.value,t.value)}getFieldsMap(t){let e=this.value;e.mapValue.fields||(e.mapValue={fields:{}});for(let r=0;r<t.length;++r){let s=e.mapValue.fields[t.get(r)];br(s)&&s.mapValue.fields||(s={mapValue:{fields:{}}},e.mapValue.fields[t.get(r)]=s),e=s}return e.mapValue.fields}applyChanges(t,e,r){Ze(e,(s,o)=>t[s]=o);for(let s of r)delete t[s]}clone(){return new n(xn(this.value))}};function wc(n){let t=[];return Ze(n.fields,(e,r)=>{let s=new It([e]);if(br(r)){let o=wc(r.mapValue).fields;if(o.length===0)t.push(s);else for(let u of o)t.push(s.child(u))}else t.push(s)}),new xt(t)}var St=class n{constructor(t,e,r,s,o,u,l){this.key=t,this.documentType=e,this.version=r,this.readTime=s,this.createTime=o,this.data=u,this.documentState=l}static newInvalidDocument(t){return new n(t,0,B.min(),B.min(),B.min(),At.empty(),0)}static newFoundDocument(t,e,r,s){return new n(t,1,e,B.min(),r,s,0)}static newNoDocument(t,e){return new n(t,2,e,B.min(),B.min(),At.empty(),0)}static newUnknownDocument(t,e){return new n(t,3,e,B.min(),B.min(),At.empty(),2)}convertToFoundDocument(t,e){return!this.createTime.isEqual(B.min())||this.documentType!==2&&this.documentType!==0||(this.createTime=t),this.version=t,this.documentType=1,this.data=e,this.documentState=0,this}convertToNoDocument(t){return this.version=t,this.documentType=2,this.data=At.empty(),this.documentState=0,this}convertToUnknownDocument(t){return this.version=t,this.documentType=3,this.data=At.empty(),this.documentState=2,this}setHasCommittedMutations(){return this.documentState=2,this}setHasLocalMutations(){return this.documentState=1,this.version=B.min(),this}setReadTime(t){return this.readTime=t,this}get hasLocalMutations(){return this.documentState===1}get hasCommittedMutations(){return this.documentState===2}get hasPendingWrites(){return this.hasLocalMutations||this.hasCommittedMutations}isValidDocument(){return this.documentType!==0}isFoundDocument(){return this.documentType===1}isNoDocument(){return this.documentType===2}isUnknownDocument(){return this.documentType===3}isEqual(t){return t instanceof n&&this.key.isEqual(t.key)&&this.version.isEqual(t.version)&&this.documentType===t.documentType&&this.documentState===t.documentState&&this.data.isEqual(t.data)}mutableCopy(){return new n(this.key,this.documentType,this.version,this.readTime,this.createTime,this.data.clone(),this.documentState)}toString(){return`Document(${this.key}, ${this.version}, ${JSON.stringify(this.data.value)}, {createTime: ${this.createTime}}), {documentType: ${this.documentType}}), {documentState: ${this.documentState}})`}};var ze=class{constructor(t,e){this.position=t,this.inclusive=e}};function $u(n,t,e){let r=0;for(let s=0;s<n.position.length;s++){let o=t[s],u=n.position[s];if(o.field.isKeyField()?r=O.comparator(O.fromName(u.referenceValue),e.key):r=qe(u,e.data.field(o.field)),o.dir==="desc"&&(r*=-1),r!==0)break}return r}function Ku(n,t){if(n===null)return t===null;if(t===null||n.inclusive!==t.inclusive||n.position.length!==t.position.length)return!1;for(let e=0;e<n.position.length;e++)if(!Nt(n.position[e],t.position[e]))return!1;return!0}var Ge=class{constructor(t,e="asc"){this.field=t,this.dir=e}};function Bd(n,t){return n.dir===t.dir&&n.field.isEqual(t.field)}var Vr=class{},ot=class n extends Vr{constructor(t,e,r){super(),this.field=t,this.op=e,this.value=r}static create(t,e,r){return t.isKeyField()?e==="in"||e==="not-in"?this.createKeyFieldInFilter(t,e,r):new Ts(t,e,r):e==="array-contains"?new Ss(t,r):e==="in"?new Rs(t,r):e==="not-in"?new Ps(t,r):e==="array-contains-any"?new xs(t,r):new n(t,e,r)}static createKeyFieldInFilter(t,e,r){return e==="in"?new bs(t,r):new As(t,r)}matches(t){let e=t.data.field(this.field);return this.op==="!="?e!==null&&this.matchesComparison(qe(e,this.value)):e!==null&&_e(this.value)===_e(e)&&this.matchesComparison(qe(e,this.value))}matchesComparison(t){switch(this.op){case"<":return t<0;case"<=":return t<=0;case"==":return t===0;case"!=":return t!==0;case">":return t>0;case">=":return t>=0;default:return M()}}isInequality(){return["<","<=",">",">=","!=","not-in"].indexOf(this.op)>=0}getFlattenedFilters(){return[this]}getFilters(){return[this]}},kt=class n extends Vr{constructor(t,e){super(),this.filters=t,this.op=e,this.ae=null}static create(t,e){return new n(t,e)}matches(t){return vc(this)?this.filters.find(e=>!e.matches(t))===void 0:this.filters.find(e=>e.matches(t))!==void 0}getFlattenedFilters(){return this.ae!==null||(this.ae=this.filters.reduce((t,e)=>t.concat(e.getFlattenedFilters()),[])),this.ae}getFilters(){return Object.assign([],this.filters)}};function vc(n){return n.op==="and"}function Ec(n){return Ud(n)&&vc(n)}function Ud(n){for(let t of n.filters)if(t instanceof kt)return!1;return!0}function Is(n){if(n instanceof ot)return n.field.canonicalString()+n.op.toString()+je(n.value);if(Ec(n))return n.filters.map(t=>Is(t)).join(",");{let t=n.filters.map(e=>Is(e)).join(",");return`${n.op}(${t})`}}function Ic(n,t){return n instanceof ot?function(r,s){return s instanceof ot&&r.op===s.op&&r.field.isEqual(s.field)&&Nt(r.value,s.value)}(n,t):n instanceof kt?function(r,s){return s instanceof kt&&r.op===s.op&&r.filters.length===s.filters.length?r.filters.reduce((o,u,l)=>o&&Ic(u,s.filters[l]),!0):!1}(n,t):void M()}function Tc(n){return n instanceof ot?function(e){return`${e.field.canonicalString()} ${e.op} ${je(e.value)}`}(n):n instanceof kt?function(e){return e.op.toString()+" {"+e.getFilters().map(Tc).join(" ,")+"}"}(n):"Filter"}var Ts=class extends ot{constructor(t,e,r){super(t,e,r),this.key=O.fromName(r.referenceValue)}matches(t){let e=O.comparator(t.key,this.key);return this.matchesComparison(e)}},bs=class extends ot{constructor(t,e){super(t,"in",e),this.keys=bc("in",e)}matches(t){return this.keys.some(e=>e.isEqual(t.key))}},As=class extends ot{constructor(t,e){super(t,"not-in",e),this.keys=bc("not-in",e)}matches(t){return!this.keys.some(e=>e.isEqual(t.key))}};function bc(n,t){var e;return(((e=t.arrayValue)===null||e===void 0?void 0:e.values)||[]).map(r=>O.fromName(r.referenceValue))}var Ss=class extends ot{constructor(t,e){super(t,"array-contains",e)}matches(t){let e=t.data.field(this.field);return Ko(e)&&Mn(e.arrayValue,this.value)}},Rs=class extends ot{constructor(t,e){super(t,"in",e)}matches(t){let e=t.data.field(this.field);return e!==null&&Mn(this.value.arrayValue,e)}},Ps=class extends ot{constructor(t,e){super(t,"not-in",e)}matches(t){if(Mn(this.value.arrayValue,{nullValue:"NULL_VALUE"}))return!1;let e=t.data.field(this.field);return e!==null&&!Mn(this.value.arrayValue,e)}},xs=class extends ot{constructor(t,e){super(t,"array-contains-any",e)}matches(t){let e=t.data.field(this.field);return!(!Ko(e)||!e.arrayValue.values)&&e.arrayValue.values.some(r=>Mn(this.value.arrayValue,r))}};var Cs=class{constructor(t,e=null,r=[],s=[],o=null,u=null,l=null){this.path=t,this.collectionGroup=e,this.orderBy=r,this.filters=s,this.limit=o,this.startAt=u,this.endAt=l,this.ue=null}};function Qu(n,t=null,e=[],r=[],s=null,o=null,u=null){return new Cs(n,t,e,r,s,o,u)}function Qo(n){let t=L(n);if(t.ue===null){let e=t.path.canonicalString();t.collectionGroup!==null&&(e+="|cg:"+t.collectionGroup),e+="|f:",e+=t.filters.map(r=>Is(r)).join(","),e+="|ob:",e+=t.orderBy.map(r=>function(o){return o.field.canonicalString()+o.dir}(r)).join(","),ni(t.limit)||(e+="|l:",e+=t.limit),t.startAt&&(e+="|lb:",e+=t.startAt.inclusive?"b:":"a:",e+=t.startAt.position.map(r=>je(r)).join(",")),t.endAt&&(e+="|ub:",e+=t.endAt.inclusive?"a:":"b:",e+=t.endAt.position.map(r=>je(r)).join(",")),t.ue=e}return t.ue}function Wo(n,t){if(n.limit!==t.limit||n.orderBy.length!==t.orderBy.length)return!1;for(let e=0;e<n.orderBy.length;e++)if(!Bd(n.orderBy[e],t.orderBy[e]))return!1;if(n.filters.length!==t.filters.length)return!1;for(let e=0;e<n.filters.length;e++)if(!Ic(n.filters[e],t.filters[e]))return!1;return n.collectionGroup===t.collectionGroup&&!!n.path.isEqual(t.path)&&!!Ku(n.startAt,t.startAt)&&Ku(n.endAt,t.endAt)}function Ds(n){return O.isDocumentKey(n.path)&&n.collectionGroup===null&&n.filters.length===0}var $e=class{constructor(t,e=null,r=[],s=[],o=null,u="F",l=null,h=null){this.path=t,this.collectionGroup=e,this.explicitOrderBy=r,this.filters=s,this.limit=o,this.limitType=u,this.startAt=l,this.endAt=h,this.ce=null,this.le=null,this.he=null,this.startAt,this.endAt}};function qd(n,t,e,r,s,o,u,l){return new $e(n,t,e,r,s,o,u,l)}function Ho(n){return new $e(n)}function Wu(n){return n.filters.length===0&&n.limit===null&&n.startAt==null&&n.endAt==null&&(n.explicitOrderBy.length===0||n.explicitOrderBy.length===1&&n.explicitOrderBy[0].field.isKeyField())}function jd(n){return n.collectionGroup!==null}function Cn(n){let t=L(n);if(t.ce===null){t.ce=[];let e=new Set;for(let o of t.explicitOrderBy)t.ce.push(o),e.add(o.field.canonicalString());let r=t.explicitOrderBy.length>0?t.explicitOrderBy[t.explicitOrderBy.length-1].dir:"asc";(function(u){let l=new yt(It.comparator);return u.filters.forEach(h=>{h.getFlattenedFilters().forEach(f=>{f.isInequality()&&(l=l.add(f.field))})}),l})(t).forEach(o=>{e.has(o.canonicalString())||o.isKeyField()||t.ce.push(new Ge(o,r))}),e.has(It.keyField().canonicalString())||t.ce.push(new Ge(It.keyField(),r))}return t.ce}function Dt(n){let t=L(n);return t.le||(t.le=zd(t,Cn(n))),t.le}function zd(n,t){if(n.limitType==="F")return Qu(n.path,n.collectionGroup,t,n.filters,n.limit,n.startAt,n.endAt);{t=t.map(s=>{let o=s.dir==="desc"?"asc":"desc";return new Ge(s.field,o)});let e=n.endAt?new ze(n.endAt.position,n.endAt.inclusive):null,r=n.startAt?new ze(n.startAt.position,n.startAt.inclusive):null;return Qu(n.path,n.collectionGroup,t,n.filters,n.limit,e,r)}}function Vs(n,t,e){return new $e(n.path,n.collectionGroup,n.explicitOrderBy.slice(),n.filters.slice(),t,e,n.startAt,n.endAt)}function ri(n,t){return Wo(Dt(n),Dt(t))&&n.limitType===t.limitType}function Ac(n){return`${Qo(Dt(n))}|lt:${n.limitType}`}function Ve(n){return`Query(target=${function(e){let r=e.path.canonicalString();return e.collectionGroup!==null&&(r+=" collectionGroup="+e.collectionGroup),e.filters.length>0&&(r+=`, filters: [${e.filters.map(s=>Tc(s)).join(", ")}]`),ni(e.limit)||(r+=", limit: "+e.limit),e.orderBy.length>0&&(r+=`, orderBy: [${e.orderBy.map(s=>function(u){return`${u.field.canonicalString()} (${u.dir})`}(s)).join(", ")}]`),e.startAt&&(r+=", startAt: ",r+=e.startAt.inclusive?"b:":"a:",r+=e.startAt.position.map(s=>je(s)).join(",")),e.endAt&&(r+=", endAt: ",r+=e.endAt.inclusive?"a:":"b:",r+=e.endAt.position.map(s=>je(s)).join(",")),`Target(${r})`}(Dt(n))}; limitType=${n.limitType})`}function ii(n,t){return t.isFoundDocument()&&function(r,s){let o=s.key.path;return r.collectionGroup!==null?s.key.hasCollectionId(r.collectionGroup)&&r.path.isPrefixOf(o):O.isDocumentKey(r.path)?r.path.isEqual(o):r.path.isImmediateParentOf(o)}(n,t)&&function(r,s){for(let o of Cn(r))if(!o.field.isKeyField()&&s.data.field(o.field)===null)return!1;return!0}(n,t)&&function(r,s){for(let o of r.filters)if(!o.matches(s))return!1;return!0}(n,t)&&function(r,s){return!(r.startAt&&!function(u,l,h){let f=$u(u,l,h);return u.inclusive?f<=0:f<0}(r.startAt,Cn(r),s)||r.endAt&&!function(u,l,h){let f=$u(u,l,h);return u.inclusive?f>=0:f>0}(r.endAt,Cn(r),s))}(n,t)}function Gd(n){return n.collectionGroup||(n.path.length%2==1?n.path.lastSegment():n.path.get(n.path.length-2))}function Sc(n){return(t,e)=>{let r=!1;for(let s of Cn(n)){let o=$d(s,t,e);if(o!==0)return o;r=r||s.field.isKeyField()}return 0}}function $d(n,t,e){let r=n.field.isKeyField()?O.comparator(t.key,e.key):function(o,u,l){let h=u.data.field(o),f=l.data.field(o);return h!==null&&f!==null?qe(h,f):M()}(n.field,t,e);switch(n.dir){case"asc":return r;case"desc":return-1*r;default:return M()}}var re=class{constructor(t,e){this.mapKeyFn=t,this.equalsFn=e,this.inner={},this.innerSize=0}get(t){let e=this.mapKeyFn(t),r=this.inner[e];if(r!==void 0){for(let[s,o]of r)if(this.equalsFn(s,t))return o}}has(t){return this.get(t)!==void 0}set(t,e){let r=this.mapKeyFn(t),s=this.inner[r];if(s===void 0)return this.inner[r]=[[t,e]],void this.innerSize++;for(let o=0;o<s.length;o++)if(this.equalsFn(s[o][0],t))return void(s[o]=[t,e]);s.push([t,e]),this.innerSize++}delete(t){let e=this.mapKeyFn(t),r=this.inner[e];if(r===void 0)return!1;for(let s=0;s<r.length;s++)if(this.equalsFn(r[s][0],t))return r.length===1?delete this.inner[e]:r.splice(s,1),this.innerSize--,!0;return!1}forEach(t){Ze(this.inner,(e,r)=>{for(let[s,o]of r)t(s,o)})}isEmpty(){return gc(this.inner)}size(){return this.innerSize}};var Kd=new tt(O.comparator);function $t(){return Kd}var Rc=new tt(O.comparator);function Pn(...n){let t=Rc;for(let e of n)t=t.insert(e.key,e);return t}function Pc(n){let t=Rc;return n.forEach((e,r)=>t=t.insert(e,r.overlayedDocument)),t}function de(){return Dn()}function xc(){return Dn()}function Dn(){return new re(n=>n.toString(),(n,t)=>n.isEqual(t))}var Qd=new tt(O.comparator),Wd=new yt(O.comparator);function q(...n){let t=Wd;for(let e of n)t=t.add(e);return t}var Hd=new yt(W);function Jd(){return Hd}function Jo(n,t){if(n.useProto3Json){if(isNaN(t))return{doubleValue:"NaN"};if(t===1/0)return{doubleValue:"Infinity"};if(t===-1/0)return{doubleValue:"-Infinity"}}return{doubleValue:kn(t)?"-0":t}}function Cc(n){return{integerValue:""+n}}function Yd(n,t){return Nd(t)?Cc(t):Jo(n,t)}var Ke=class{constructor(){this._=void 0}};function Xd(n,t,e){return n instanceof we?function(s,o){let u={fields:{__type__:{stringValue:"server_timestamp"},__local_write_time__:{timestampValue:{seconds:s.seconds,nanos:s.nanoseconds}}}};return o&&Go(o)&&(o=$o(o)),o&&(u.fields.__previous_value__=o),{mapValue:u}}(e,t):n instanceof ve?Vc(n,t):n instanceof Ee?Nc(n,t):function(s,o){let u=Dc(s,o),l=Hu(u)+Hu(s.Pe);return Es(u)&&Es(s.Pe)?Cc(l):Jo(s.serializer,l)}(n,t)}function Zd(n,t,e){return n instanceof ve?Vc(n,t):n instanceof Ee?Nc(n,t):e}function Dc(n,t){return n instanceof Qe?function(r){return Es(r)||function(o){return!!o&&"doubleValue"in o}(r)}(t)?t:{integerValue:0}:null}var we=class extends Ke{},ve=class extends Ke{constructor(t){super(),this.elements=t}};function Vc(n,t){let e=kc(t);for(let r of n.elements)e.some(s=>Nt(s,r))||e.push(r);return{arrayValue:{values:e}}}var Ee=class extends Ke{constructor(t){super(),this.elements=t}};function Nc(n,t){let e=kc(t);for(let r of n.elements)e=e.filter(s=>!Nt(s,r));return{arrayValue:{values:e}}}var Qe=class extends Ke{constructor(t,e){super(),this.serializer=t,this.Pe=e}};function Hu(n){return X(n.integerValue||n.doubleValue)}function kc(n){return Ko(n)&&n.arrayValue.values?n.arrayValue.values.slice():[]}var Ns=class{constructor(t,e){this.field=t,this.transform=e}};function tf(n,t){return n.field.isEqual(t.field)&&function(r,s){return r instanceof ve&&s instanceof ve||r instanceof Ee&&s instanceof Ee?Ue(r.elements,s.elements,Nt):r instanceof Qe&&s instanceof Qe?Nt(r.Pe,s.Pe):r instanceof we&&s instanceof we}(n.transform,t.transform)}var ks=class{constructor(t,e){this.version=t,this.transformResults=e}},pe=class n{constructor(t,e){this.updateTime=t,this.exists=e}static none(){return new n}static exists(t){return new n(void 0,t)}static updateTime(t){return new n(t)}get isNone(){return this.updateTime===void 0&&this.exists===void 0}isEqual(t){return this.exists===t.exists&&(this.updateTime?!!t.updateTime&&this.updateTime.isEqual(t.updateTime):!t.updateTime)}};function Ar(n,t){return n.updateTime!==void 0?t.isFoundDocument()&&t.version.isEqual(n.updateTime):n.exists===void 0||n.exists===t.isFoundDocument()}var We=class{};function Oc(n,t){if(!n.hasLocalMutations||t&&t.fields.length===0)return null;if(t===null)return n.isNoDocument()?new Nr(n.key,pe.none()):new Ie(n.key,n.data,pe.none());{let e=n.data,r=At.empty(),s=new yt(It.comparator);for(let o of t.fields)if(!s.has(o)){let u=e.field(o);u===null&&o.length>1&&(o=o.popLast(),u=e.field(o)),u===null?r.delete(o):r.set(o,u),s=s.add(o)}return new Kt(n.key,r,new xt(s.toArray()),pe.none())}}function ef(n,t,e){n instanceof Ie?function(s,o,u){let l=s.value.clone(),h=Yu(s.fieldTransforms,o,u.transformResults);l.setAll(h),o.convertToFoundDocument(u.version,l).setHasCommittedMutations()}(n,t,e):n instanceof Kt?function(s,o,u){if(!Ar(s.precondition,o))return void o.convertToUnknownDocument(u.version);let l=Yu(s.fieldTransforms,o,u.transformResults),h=o.data;h.setAll(Mc(s)),h.setAll(l),o.convertToFoundDocument(u.version,h).setHasCommittedMutations()}(n,t,e):function(s,o,u){o.convertToNoDocument(u.version).setHasCommittedMutations()}(0,t,e)}function Vn(n,t,e,r){return n instanceof Ie?function(o,u,l,h){if(!Ar(o.precondition,u))return l;let f=o.value.clone(),p=Xu(o.fieldTransforms,h,u);return f.setAll(p),u.convertToFoundDocument(u.version,f).setHasLocalMutations(),null}(n,t,e,r):n instanceof Kt?function(o,u,l,h){if(!Ar(o.precondition,u))return l;let f=Xu(o.fieldTransforms,h,u),p=u.data;return p.setAll(Mc(o)),p.setAll(f),u.convertToFoundDocument(u.version,p).setHasLocalMutations(),l===null?null:l.unionWith(o.fieldMask.fields).unionWith(o.fieldTransforms.map(T=>T.field))}(n,t,e,r):function(o,u,l){return Ar(o.precondition,u)?(u.convertToNoDocument(u.version).setHasLocalMutations(),null):l}(n,t,e)}function nf(n,t){let e=null;for(let r of n.fieldTransforms){let s=t.data.field(r.field),o=Dc(r.transform,s||null);o!=null&&(e===null&&(e=At.empty()),e.set(r.field,o))}return e||null}function Ju(n,t){return n.type===t.type&&!!n.key.isEqual(t.key)&&!!n.precondition.isEqual(t.precondition)&&!!function(r,s){return r===void 0&&s===void 0||!(!r||!s)&&Ue(r,s,(o,u)=>tf(o,u))}(n.fieldTransforms,t.fieldTransforms)&&(n.type===0?n.value.isEqual(t.value):n.type!==1||n.data.isEqual(t.data)&&n.fieldMask.isEqual(t.fieldMask))}var Ie=class extends We{constructor(t,e,r,s=[]){super(),this.key=t,this.value=e,this.precondition=r,this.fieldTransforms=s,this.type=0}getFieldMask(){return null}},Kt=class extends We{constructor(t,e,r,s,o=[]){super(),this.key=t,this.data=e,this.fieldMask=r,this.precondition=s,this.fieldTransforms=o,this.type=1}getFieldMask(){return this.fieldMask}};function Mc(n){let t=new Map;return n.fieldMask.fields.forEach(e=>{if(!e.isEmpty()){let r=n.data.field(e);t.set(e,r)}}),t}function Yu(n,t,e){let r=new Map;H(n.length===e.length);for(let s=0;s<e.length;s++){let o=n[s],u=o.transform,l=t.data.field(o.field);r.set(o.field,Zd(u,l,e[s]))}return r}function Xu(n,t,e){let r=new Map;for(let s of n){let o=s.transform,u=e.data.field(s.field);r.set(s.field,Xd(o,u,t))}return r}var Nr=class extends We{constructor(t,e){super(),this.key=t,this.precondition=e,this.type=2,this.fieldTransforms=[]}getFieldMask(){return null}},Os=class extends We{constructor(t,e){super(),this.key=t,this.precondition=e,this.type=3,this.fieldTransforms=[]}getFieldMask(){return null}};var Ms=class{constructor(t,e,r,s){this.batchId=t,this.localWriteTime=e,this.baseMutations=r,this.mutations=s}applyToRemoteDocument(t,e){let r=e.mutationResults;for(let s=0;s<this.mutations.length;s++){let o=this.mutations[s];o.key.isEqual(t.key)&&ef(o,t,r[s])}}applyToLocalView(t,e){for(let r of this.baseMutations)r.key.isEqual(t.key)&&(e=Vn(r,t,e,this.localWriteTime));for(let r of this.mutations)r.key.isEqual(t.key)&&(e=Vn(r,t,e,this.localWriteTime));return e}applyToLocalDocumentSet(t,e){let r=xc();return this.mutations.forEach(s=>{let o=t.get(s.key),u=o.overlayedDocument,l=this.applyToLocalView(u,o.mutatedFields);l=e.has(s.key)?null:l;let h=Oc(u,l);h!==null&&r.set(s.key,h),u.isValidDocument()||u.convertToNoDocument(B.min())}),r}keys(){return this.mutations.reduce((t,e)=>t.add(e.key),q())}isEqual(t){return this.batchId===t.batchId&&Ue(this.mutations,t.mutations,(e,r)=>Ju(e,r))&&Ue(this.baseMutations,t.baseMutations,(e,r)=>Ju(e,r))}},Fs=class n{constructor(t,e,r,s){this.batch=t,this.commitVersion=e,this.mutationResults=r,this.docVersions=s}static from(t,e,r){H(t.mutations.length===r.length);let s=function(){return Qd}(),o=t.mutations;for(let u=0;u<o.length;u++)s=s.insert(o[u].key,r[u].version);return new n(t,e,r,s)}};var Ls=class{constructor(t,e){this.largestBatchId=t,this.mutation=e}getKey(){return this.mutation.key}isEqual(t){return t!==null&&this.mutation===t.mutation}toString(){return`Overlay{
      largestBatchId: ${this.largestBatchId},
      mutation: ${this.mutation.toString()}
    }`}};var Bs=class{constructor(t,e){this.count=t,this.unchangedNames=e}};var nt,G;function rf(n){switch(n){default:return M();case R.CANCELLED:case R.UNKNOWN:case R.DEADLINE_EXCEEDED:case R.RESOURCE_EXHAUSTED:case R.INTERNAL:case R.UNAVAILABLE:case R.UNAUTHENTICATED:return!1;case R.INVALID_ARGUMENT:case R.NOT_FOUND:case R.ALREADY_EXISTS:case R.PERMISSION_DENIED:case R.FAILED_PRECONDITION:case R.ABORTED:case R.OUT_OF_RANGE:case R.UNIMPLEMENTED:case R.DATA_LOSS:return!0}}function Fc(n){if(n===void 0)return zt("GRPC error has no .code"),R.UNKNOWN;switch(n){case nt.OK:return R.OK;case nt.CANCELLED:return R.CANCELLED;case nt.UNKNOWN:return R.UNKNOWN;case nt.DEADLINE_EXCEEDED:return R.DEADLINE_EXCEEDED;case nt.RESOURCE_EXHAUSTED:return R.RESOURCE_EXHAUSTED;case nt.INTERNAL:return R.INTERNAL;case nt.UNAVAILABLE:return R.UNAVAILABLE;case nt.UNAUTHENTICATED:return R.UNAUTHENTICATED;case nt.INVALID_ARGUMENT:return R.INVALID_ARGUMENT;case nt.NOT_FOUND:return R.NOT_FOUND;case nt.ALREADY_EXISTS:return R.ALREADY_EXISTS;case nt.PERMISSION_DENIED:return R.PERMISSION_DENIED;case nt.FAILED_PRECONDITION:return R.FAILED_PRECONDITION;case nt.ABORTED:return R.ABORTED;case nt.OUT_OF_RANGE:return R.OUT_OF_RANGE;case nt.UNIMPLEMENTED:return R.UNIMPLEMENTED;case nt.DATA_LOSS:return R.DATA_LOSS;default:return M()}}(G=nt||(nt={}))[G.OK=0]="OK",G[G.CANCELLED=1]="CANCELLED",G[G.UNKNOWN=2]="UNKNOWN",G[G.INVALID_ARGUMENT=3]="INVALID_ARGUMENT",G[G.DEADLINE_EXCEEDED=4]="DEADLINE_EXCEEDED",G[G.NOT_FOUND=5]="NOT_FOUND",G[G.ALREADY_EXISTS=6]="ALREADY_EXISTS",G[G.PERMISSION_DENIED=7]="PERMISSION_DENIED",G[G.UNAUTHENTICATED=16]="UNAUTHENTICATED",G[G.RESOURCE_EXHAUSTED=8]="RESOURCE_EXHAUSTED",G[G.FAILED_PRECONDITION=9]="FAILED_PRECONDITION",G[G.ABORTED=10]="ABORTED",G[G.OUT_OF_RANGE=11]="OUT_OF_RANGE",G[G.UNIMPLEMENTED=12]="UNIMPLEMENTED",G[G.INTERNAL=13]="INTERNAL",G[G.UNAVAILABLE=14]="UNAVAILABLE",G[G.DATA_LOSS=15]="DATA_LOSS";var Zu=null;function sf(){return new TextEncoder}var of=new ee([4294967295,4294967295],0);function tc(n){let t=sf().encode(n),e=new ts;return e.update(t),new Uint8Array(e.digest())}function ec(n){let t=new DataView(n.buffer),e=t.getUint32(0,!0),r=t.getUint32(4,!0),s=t.getUint32(8,!0),o=t.getUint32(12,!0);return[new ee([e,r],0),new ee([s,o],0)]}var Us=class n{constructor(t,e,r){if(this.bitmap=t,this.padding=e,this.hashCount=r,e<0||e>=8)throw new fe(`Invalid padding: ${e}`);if(r<0)throw new fe(`Invalid hash count: ${r}`);if(t.length>0&&this.hashCount===0)throw new fe(`Invalid hash count: ${r}`);if(t.length===0&&e!==0)throw new fe(`Invalid padding when bitmap length is 0: ${e}`);this.Ie=8*t.length-e,this.Te=ee.fromNumber(this.Ie)}Ee(t,e,r){let s=t.add(e.multiply(ee.fromNumber(r)));return s.compare(of)===1&&(s=new ee([s.getBits(0),s.getBits(1)],0)),s.modulo(this.Te).toNumber()}de(t){return(this.bitmap[Math.floor(t/8)]&1<<t%8)!=0}mightContain(t){if(this.Ie===0)return!1;let e=tc(t),[r,s]=ec(e);for(let o=0;o<this.hashCount;o++){let u=this.Ee(r,s,o);if(!this.de(u))return!1}return!0}static create(t,e,r){let s=t%8==0?0:8-t%8,o=new Uint8Array(Math.ceil(t/8)),u=new n(o,s,e);return r.forEach(l=>u.insert(l)),u}insert(t){if(this.Ie===0)return;let e=tc(t),[r,s]=ec(e);for(let o=0;o<this.hashCount;o++){let u=this.Ee(r,s,o);this.Ae(u)}}Ae(t){let e=Math.floor(t/8),r=t%8;this.bitmap[e]|=1<<r}},fe=class extends Error{constructor(){super(...arguments),this.name="BloomFilterError"}};var kr=class n{constructor(t,e,r,s,o){this.snapshotVersion=t,this.targetChanges=e,this.targetMismatches=r,this.documentUpdates=s,this.resolvedLimboDocuments=o}static createSynthesizedRemoteEventForCurrentChange(t,e,r){let s=new Map;return s.set(t,Fn.createSynthesizedTargetChangeForCurrentChange(t,e,r)),new n(B.min(),s,new tt(W),$t(),q())}},Fn=class n{constructor(t,e,r,s,o){this.resumeToken=t,this.current=e,this.addedDocuments=r,this.modifiedDocuments=s,this.removedDocuments=o}static createSynthesizedTargetChangeForCurrentChange(t,e,r){return new n(r,e,q(),q(),q())}};var Me=class{constructor(t,e,r,s){this.Re=t,this.removedTargetIds=e,this.key=r,this.Ve=s}},Or=class{constructor(t,e){this.targetId=t,this.me=e}},Mr=class{constructor(t,e,r=_t.EMPTY_BYTE_STRING,s=null){this.state=t,this.targetIds=e,this.resumeToken=r,this.cause=s}},Fr=class{constructor(){this.fe=0,this.ge=rc(),this.pe=_t.EMPTY_BYTE_STRING,this.ye=!1,this.we=!0}get current(){return this.ye}get resumeToken(){return this.pe}get Se(){return this.fe!==0}get be(){return this.we}De(t){t.approximateByteSize()>0&&(this.we=!0,this.pe=t)}ve(){let t=q(),e=q(),r=q();return this.ge.forEach((s,o)=>{switch(o){case 0:t=t.add(s);break;case 2:e=e.add(s);break;case 1:r=r.add(s);break;default:M()}}),new Fn(this.pe,this.ye,t,e,r)}Ce(){this.we=!1,this.ge=rc()}Fe(t,e){this.we=!0,this.ge=this.ge.insert(t,e)}Me(t){this.we=!0,this.ge=this.ge.remove(t)}xe(){this.fe+=1}Oe(){this.fe-=1,H(this.fe>=0)}Ne(){this.we=!0,this.ye=!0}},qs=class{constructor(t){this.Le=t,this.Be=new Map,this.ke=$t(),this.qe=nc(),this.Qe=new tt(W)}Ke(t){for(let e of t.Re)t.Ve&&t.Ve.isFoundDocument()?this.$e(e,t.Ve):this.Ue(e,t.key,t.Ve);for(let e of t.removedTargetIds)this.Ue(e,t.key,t.Ve)}We(t){this.forEachTarget(t,e=>{let r=this.Ge(e);switch(t.state){case 0:this.ze(e)&&r.De(t.resumeToken);break;case 1:r.Oe(),r.Se||r.Ce(),r.De(t.resumeToken);break;case 2:r.Oe(),r.Se||this.removeTarget(e);break;case 3:this.ze(e)&&(r.Ne(),r.De(t.resumeToken));break;case 4:this.ze(e)&&(this.je(e),r.De(t.resumeToken));break;default:M()}})}forEachTarget(t,e){t.targetIds.length>0?t.targetIds.forEach(e):this.Be.forEach((r,s)=>{this.ze(s)&&e(s)})}He(t){let e=t.targetId,r=t.me.count,s=this.Je(e);if(s){let o=s.target;if(Ds(o))if(r===0){let u=new O(o.path);this.Ue(e,u,St.newNoDocument(u,B.min()))}else H(r===1);else{let u=this.Ye(e);if(u!==r){let l=this.Ze(t),h=l?this.Xe(l,t,u):1;if(h!==0){this.je(e);let f=h===2?"TargetPurposeExistenceFilterMismatchBloom":"TargetPurposeExistenceFilterMismatch";this.Qe=this.Qe.insert(e,f)}Zu==null||Zu.et(function(p,T,A,S,D){var N,C,U,j,F,K;let et={localCacheCount:p,existenceFilterCount:T.count,databaseId:A.database,projectId:A.projectId},$=T.unchangedNames;return $&&(et.bloomFilter={applied:D===0,hashCount:(N=$==null?void 0:$.hashCount)!==null&&N!==void 0?N:0,bitmapLength:(j=(U=(C=$==null?void 0:$.bits)===null||C===void 0?void 0:C.bitmap)===null||U===void 0?void 0:U.length)!==null&&j!==void 0?j:0,padding:(K=(F=$==null?void 0:$.bits)===null||F===void 0?void 0:F.padding)!==null&&K!==void 0?K:0,mightContain:w=>{var m;return(m=S==null?void 0:S.mightContain(w))!==null&&m!==void 0&&m}}),et}(u,t.me,this.Le.tt(),l,h))}}}}Ze(t){let e=t.me.unchangedNames;if(!e||!e.bits)return null;let{bits:{bitmap:r="",padding:s=0},hashCount:o=0}=e,u,l;try{u=ne(r).toUint8Array()}catch(h){if(h instanceof Cr)return Be("Decoding the base64 bloom filter in existence filter failed ("+h.message+"); ignoring the bloom filter and falling back to full re-query."),null;throw h}try{l=new Us(u,s,o)}catch(h){return Be(h instanceof fe?"BloomFilter error: ":"Applying bloom filter failed: ",h),null}return l.Ie===0?null:l}Xe(t,e,r){return e.me.count===r-this.nt(t,e.targetId)?0:2}nt(t,e){let r=this.Le.getRemoteKeysForTarget(e),s=0;return r.forEach(o=>{let u=this.Le.tt(),l=`projects/${u.projectId}/databases/${u.database}/documents/${o.path.canonicalString()}`;t.mightContain(l)||(this.Ue(e,o,null),s++)}),s}rt(t){let e=new Map;this.Be.forEach((o,u)=>{let l=this.Je(u);if(l){if(o.current&&Ds(l.target)){let h=new O(l.target.path);this.ke.get(h)!==null||this.it(u,h)||this.Ue(u,h,St.newNoDocument(h,t))}o.be&&(e.set(u,o.ve()),o.Ce())}});let r=q();this.qe.forEach((o,u)=>{let l=!0;u.forEachWhile(h=>{let f=this.Je(h);return!f||f.purpose==="TargetPurposeLimboResolution"||(l=!1,!1)}),l&&(r=r.add(o))}),this.ke.forEach((o,u)=>u.setReadTime(t));let s=new kr(t,e,this.Qe,this.ke,r);return this.ke=$t(),this.qe=nc(),this.Qe=new tt(W),s}$e(t,e){if(!this.ze(t))return;let r=this.it(t,e.key)?2:0;this.Ge(t).Fe(e.key,r),this.ke=this.ke.insert(e.key,e),this.qe=this.qe.insert(e.key,this.st(e.key).add(t))}Ue(t,e,r){if(!this.ze(t))return;let s=this.Ge(t);this.it(t,e)?s.Fe(e,1):s.Me(e),this.qe=this.qe.insert(e,this.st(e).delete(t)),r&&(this.ke=this.ke.insert(e,r))}removeTarget(t){this.Be.delete(t)}Ye(t){let e=this.Ge(t).ve();return this.Le.getRemoteKeysForTarget(t).size+e.addedDocuments.size-e.removedDocuments.size}xe(t){this.Ge(t).xe()}Ge(t){let e=this.Be.get(t);return e||(e=new Fr,this.Be.set(t,e)),e}st(t){let e=this.qe.get(t);return e||(e=new yt(W),this.qe=this.qe.insert(t,e)),e}ze(t){let e=this.Je(t)!==null;return e||V("WatchChangeAggregator","Detected inactive target",t),e}Je(t){let e=this.Be.get(t);return e&&e.Se?null:this.Le.ot(t)}je(t){this.Be.set(t,new Fr),this.Le.getRemoteKeysForTarget(t).forEach(e=>{this.Ue(t,e,null)})}it(t,e){return this.Le.getRemoteKeysForTarget(t).has(e)}};function nc(){return new tt(O.comparator)}function rc(){return new tt(O.comparator)}var af={asc:"ASCENDING",desc:"DESCENDING"},uf={"<":"LESS_THAN","<=":"LESS_THAN_OR_EQUAL",">":"GREATER_THAN",">=":"GREATER_THAN_OR_EQUAL","==":"EQUAL","!=":"NOT_EQUAL","array-contains":"ARRAY_CONTAINS",in:"IN","not-in":"NOT_IN","array-contains-any":"ARRAY_CONTAINS_ANY"},cf={and:"AND",or:"OR"},js=class{constructor(t,e){this.databaseId=t,this.useProto3Json=e}};function zs(n,t){return n.useProto3Json||ni(t)?t:{value:t}}function Lr(n,t){return n.useProto3Json?`${new Date(1e3*t.seconds).toISOString().replace(/\.\d*/,"").replace("Z","")}.${("000000000"+t.nanoseconds).slice(-9)}Z`:{seconds:""+t.seconds,nanos:t.nanoseconds}}function Lc(n,t){return n.useProto3Json?t.toBase64():t.toUint8Array()}function lf(n,t){return Lr(n,t.toTimestamp())}function Vt(n){return H(!!n),B.fromTimestamp(function(e){let r=Gt(e);return new lt(r.seconds,r.nanos)}(n))}function Yo(n,t){return Gs(n,t).canonicalString()}function Gs(n,t){let e=function(s){return new it(["projects",s.projectId,"databases",s.database])}(n).child("documents");return t===void 0?e:e.child(t)}function Bc(n){let t=it.fromString(n);return H(Gc(t)),t}function $s(n,t){return Yo(n.databaseId,t.path)}function os(n,t){let e=Bc(t);if(e.get(1)!==n.databaseId.projectId)throw new k(R.INVALID_ARGUMENT,"Tried to deserialize key from different project: "+e.get(1)+" vs "+n.databaseId.projectId);if(e.get(3)!==n.databaseId.database)throw new k(R.INVALID_ARGUMENT,"Tried to deserialize key from different database: "+e.get(3)+" vs "+n.databaseId.database);return new O(qc(e))}function Uc(n,t){return Yo(n.databaseId,t)}function hf(n){let t=Bc(n);return t.length===4?it.emptyPath():qc(t)}function Ks(n){return new it(["projects",n.databaseId.projectId,"databases",n.databaseId.database]).canonicalString()}function qc(n){return H(n.length>4&&n.get(4)==="documents"),n.popFirst(5)}function ic(n,t,e){return{name:$s(n,t),fields:e.value.mapValue.fields}}function df(n,t){let e;if("targetChange"in t){t.targetChange;let r=function(f){return f==="NO_CHANGE"?0:f==="ADD"?1:f==="REMOVE"?2:f==="CURRENT"?3:f==="RESET"?4:M()}(t.targetChange.targetChangeType||"NO_CHANGE"),s=t.targetChange.targetIds||[],o=function(f,p){return f.useProto3Json?(H(p===void 0||typeof p=="string"),_t.fromBase64String(p||"")):(H(p===void 0||p instanceof Buffer||p instanceof Uint8Array),_t.fromUint8Array(p||new Uint8Array))}(n,t.targetChange.resumeToken),u=t.targetChange.cause,l=u&&function(f){let p=f.code===void 0?R.UNKNOWN:Fc(f.code);return new k(p,f.message||"")}(u);e=new Mr(r,s,o,l||null)}else if("documentChange"in t){t.documentChange;let r=t.documentChange;r.document,r.document.name,r.document.updateTime;let s=os(n,r.document.name),o=Vt(r.document.updateTime),u=r.document.createTime?Vt(r.document.createTime):B.min(),l=new At({mapValue:{fields:r.document.fields}}),h=St.newFoundDocument(s,o,u,l),f=r.targetIds||[],p=r.removedTargetIds||[];e=new Me(f,p,h.key,h)}else if("documentDelete"in t){t.documentDelete;let r=t.documentDelete;r.document;let s=os(n,r.document),o=r.readTime?Vt(r.readTime):B.min(),u=St.newNoDocument(s,o),l=r.removedTargetIds||[];e=new Me([],l,u.key,u)}else if("documentRemove"in t){t.documentRemove;let r=t.documentRemove;r.document;let s=os(n,r.document),o=r.removedTargetIds||[];e=new Me([],o,s,null)}else{if(!("filter"in t))return M();{t.filter;let r=t.filter;r.targetId;let{count:s=0,unchangedNames:o}=r,u=new Bs(s,o),l=r.targetId;e=new Or(l,u)}}return e}function ff(n,t){let e;if(t instanceof Ie)e={update:ic(n,t.key,t.value)};else if(t instanceof Nr)e={delete:$s(n,t.key)};else if(t instanceof Kt)e={update:ic(n,t.key,t.data),updateMask:If(t.fieldMask)};else{if(!(t instanceof Os))return M();e={verify:$s(n,t.key)}}return t.fieldTransforms.length>0&&(e.updateTransforms=t.fieldTransforms.map(r=>function(o,u){let l=u.transform;if(l instanceof we)return{fieldPath:u.field.canonicalString(),setToServerValue:"REQUEST_TIME"};if(l instanceof ve)return{fieldPath:u.field.canonicalString(),appendMissingElements:{values:l.elements}};if(l instanceof Ee)return{fieldPath:u.field.canonicalString(),removeAllFromArray:{values:l.elements}};if(l instanceof Qe)return{fieldPath:u.field.canonicalString(),increment:l.Pe};throw M()}(0,r))),t.precondition.isNone||(e.currentDocument=function(s,o){return o.updateTime!==void 0?{updateTime:lf(s,o.updateTime)}:o.exists!==void 0?{exists:o.exists}:M()}(n,t.precondition)),e}function mf(n,t){return n&&n.length>0?(H(t!==void 0),n.map(e=>function(s,o){let u=s.updateTime?Vt(s.updateTime):Vt(o);return u.isEqual(B.min())&&(u=Vt(o)),new ks(u,s.transformResults||[])}(e,t))):[]}function pf(n,t){return{documents:[Uc(n,t.path)]}}function gf(n,t){let e={structuredQuery:{}},r=t.path,s;t.collectionGroup!==null?(s=r,e.structuredQuery.from=[{collectionId:t.collectionGroup,allDescendants:!0}]):(s=r.popLast(),e.structuredQuery.from=[{collectionId:r.lastSegment()}]),e.parent=Uc(n,s);let o=function(f){if(f.length!==0)return zc(kt.create(f,"and"))}(t.filters);o&&(e.structuredQuery.where=o);let u=function(f){if(f.length!==0)return f.map(p=>function(A){return{field:Ne(A.field),direction:wf(A.dir)}}(p))}(t.orderBy);u&&(e.structuredQuery.orderBy=u);let l=zs(n,t.limit);return l!==null&&(e.structuredQuery.limit=l),t.startAt&&(e.structuredQuery.startAt=function(f){return{before:f.inclusive,values:f.position}}(t.startAt)),t.endAt&&(e.structuredQuery.endAt=function(f){return{before:!f.inclusive,values:f.position}}(t.endAt)),{_t:e,parent:s}}function yf(n){let t=hf(n.parent),e=n.structuredQuery,r=e.from?e.from.length:0,s=null;if(r>0){H(r===1);let p=e.from[0];p.allDescendants?s=p.collectionId:t=t.child(p.collectionId)}let o=[];e.where&&(o=function(T){let A=jc(T);return A instanceof kt&&Ec(A)?A.getFilters():[A]}(e.where));let u=[];e.orderBy&&(u=function(T){return T.map(A=>function(D){return new Ge(ke(D.field),function(C){switch(C){case"ASCENDING":return"asc";case"DESCENDING":return"desc";default:return}}(D.direction))}(A))}(e.orderBy));let l=null;e.limit&&(l=function(T){let A;return A=typeof T=="object"?T.value:T,ni(A)?null:A}(e.limit));let h=null;e.startAt&&(h=function(T){let A=!!T.before,S=T.values||[];return new ze(S,A)}(e.startAt));let f=null;return e.endAt&&(f=function(T){let A=!T.before,S=T.values||[];return new ze(S,A)}(e.endAt)),qd(t,s,u,o,l,"F",h,f)}function _f(n,t){let e=function(s){switch(s){case"TargetPurposeListen":return null;case"TargetPurposeExistenceFilterMismatch":return"existence-filter-mismatch";case"TargetPurposeExistenceFilterMismatchBloom":return"existence-filter-mismatch-bloom";case"TargetPurposeLimboResolution":return"limbo-document";default:return M()}}(t.purpose);return e==null?null:{"goog-listen-tags":e}}function jc(n){return n.unaryFilter!==void 0?function(e){switch(e.unaryFilter.op){case"IS_NAN":let r=ke(e.unaryFilter.field);return ot.create(r,"==",{doubleValue:NaN});case"IS_NULL":let s=ke(e.unaryFilter.field);return ot.create(s,"==",{nullValue:"NULL_VALUE"});case"IS_NOT_NAN":let o=ke(e.unaryFilter.field);return ot.create(o,"!=",{doubleValue:NaN});case"IS_NOT_NULL":let u=ke(e.unaryFilter.field);return ot.create(u,"!=",{nullValue:"NULL_VALUE"});default:return M()}}(n):n.fieldFilter!==void 0?function(e){return ot.create(ke(e.fieldFilter.field),function(s){switch(s){case"EQUAL":return"==";case"NOT_EQUAL":return"!=";case"GREATER_THAN":return">";case"GREATER_THAN_OR_EQUAL":return">=";case"LESS_THAN":return"<";case"LESS_THAN_OR_EQUAL":return"<=";case"ARRAY_CONTAINS":return"array-contains";case"IN":return"in";case"NOT_IN":return"not-in";case"ARRAY_CONTAINS_ANY":return"array-contains-any";default:return M()}}(e.fieldFilter.op),e.fieldFilter.value)}(n):n.compositeFilter!==void 0?function(e){return kt.create(e.compositeFilter.filters.map(r=>jc(r)),function(s){switch(s){case"AND":return"and";case"OR":return"or";default:return M()}}(e.compositeFilter.op))}(n):M()}function wf(n){return af[n]}function vf(n){return uf[n]}function Ef(n){return cf[n]}function Ne(n){return{fieldPath:n.canonicalString()}}function ke(n){return It.fromServerFormat(n.fieldPath)}function zc(n){return n instanceof ot?function(e){if(e.op==="=="){if(Gu(e.value))return{unaryFilter:{field:Ne(e.field),op:"IS_NAN"}};if(zu(e.value))return{unaryFilter:{field:Ne(e.field),op:"IS_NULL"}}}else if(e.op==="!="){if(Gu(e.value))return{unaryFilter:{field:Ne(e.field),op:"IS_NOT_NAN"}};if(zu(e.value))return{unaryFilter:{field:Ne(e.field),op:"IS_NOT_NULL"}}}return{fieldFilter:{field:Ne(e.field),op:vf(e.op),value:e.value}}}(n):n instanceof kt?function(e){let r=e.getFilters().map(s=>zc(s));return r.length===1?r[0]:{compositeFilter:{op:Ef(e.op),filters:r}}}(n):M()}function If(n){let t=[];return n.fields.forEach(e=>t.push(e.canonicalString())),{fieldPaths:t}}function Gc(n){return n.length>=4&&n.get(0)==="projects"&&n.get(2)==="databases"}var Ln=class n{constructor(t,e,r,s,o=B.min(),u=B.min(),l=_t.EMPTY_BYTE_STRING,h=null){this.target=t,this.targetId=e,this.purpose=r,this.sequenceNumber=s,this.snapshotVersion=o,this.lastLimboFreeSnapshotVersion=u,this.resumeToken=l,this.expectedCount=h}withSequenceNumber(t){return new n(this.target,this.targetId,this.purpose,t,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,this.expectedCount)}withResumeToken(t,e){return new n(this.target,this.targetId,this.purpose,this.sequenceNumber,e,this.lastLimboFreeSnapshotVersion,t,null)}withExpectedCount(t){return new n(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,this.lastLimboFreeSnapshotVersion,this.resumeToken,t)}withLastLimboFreeSnapshotVersion(t){return new n(this.target,this.targetId,this.purpose,this.sequenceNumber,this.snapshotVersion,t,this.resumeToken,this.expectedCount)}};var Qs=class{constructor(t){this.ct=t}};function Tf(n){let t=yf({parent:n.parent,structuredQuery:n.structuredQuery});return n.limitType==="LAST"?Vs(t,t.limit,"L"):t}var Br=class{constructor(){}It(t,e){this.Tt(t,e),e.Et()}Tt(t,e){if("nullValue"in t)this.dt(e,5);else if("booleanValue"in t)this.dt(e,10),e.At(t.booleanValue?1:0);else if("integerValue"in t)this.dt(e,15),e.At(X(t.integerValue));else if("doubleValue"in t){let r=X(t.doubleValue);isNaN(r)?this.dt(e,13):(this.dt(e,15),kn(r)?e.At(0):e.At(r))}else if("timestampValue"in t){let r=t.timestampValue;this.dt(e,20),typeof r=="string"&&(r=Gt(r)),e.Rt(`${r.seconds||""}`),e.At(r.nanos||0)}else if("stringValue"in t)this.Vt(t.stringValue,e),this.ft(e);else if("bytesValue"in t)this.dt(e,30),e.gt(ne(t.bytesValue)),this.ft(e);else if("referenceValue"in t)this.yt(t.referenceValue,e);else if("geoPointValue"in t){let r=t.geoPointValue;this.dt(e,45),e.At(r.latitude||0),e.At(r.longitude||0)}else"mapValue"in t?_c(t)?this.dt(e,Number.MAX_SAFE_INTEGER):yc(t)?this.wt(t.mapValue,e):(this.St(t.mapValue,e),this.ft(e)):"arrayValue"in t?(this.bt(t.arrayValue,e),this.ft(e)):M()}Vt(t,e){this.dt(e,25),this.Dt(t,e)}Dt(t,e){e.Rt(t)}St(t,e){let r=t.fields||{};this.dt(e,55);for(let s of Object.keys(r))this.Vt(s,e),this.Tt(r[s],e)}wt(t,e){var r,s;let o=t.fields||{};this.dt(e,53);let u="value",l=((s=(r=o[u].arrayValue)===null||r===void 0?void 0:r.values)===null||s===void 0?void 0:s.length)||0;this.dt(e,15),e.At(X(l)),this.Vt(u,e),this.Tt(o[u],e)}bt(t,e){let r=t.values||[];this.dt(e,50);for(let s of r)this.Tt(s,e)}yt(t,e){this.dt(e,37),O.fromName(t).path.forEach(r=>{this.dt(e,60),this.Dt(r,e)})}dt(t,e){t.At(e)}ft(t){t.At(2)}};Br.vt=new Br;var Ws=class{constructor(){this.un=new Hs}addToCollectionParentIndex(t,e){return this.un.add(e),P.resolve()}getCollectionParents(t,e){return P.resolve(this.un.getEntries(e))}addFieldIndex(t,e){return P.resolve()}deleteFieldIndex(t,e){return P.resolve()}deleteAllFieldIndexes(t){return P.resolve()}createTargetIndexes(t,e){return P.resolve()}getDocumentsMatchingTarget(t,e){return P.resolve(null)}getIndexType(t,e){return P.resolve(0)}getFieldIndexes(t,e){return P.resolve([])}getNextCollectionGroupToUpdate(t){return P.resolve(null)}getMinOffset(t,e){return P.resolve(ye.min())}getMinOffsetFromCollectionGroup(t,e){return P.resolve(ye.min())}updateCollectionGroup(t,e,r){return P.resolve()}updateIndexEntries(t,e){return P.resolve()}},Hs=class{constructor(){this.index={}}add(t){let e=t.lastSegment(),r=t.popLast(),s=this.index[e]||new yt(it.comparator),o=!s.has(r);return this.index[e]=s.add(r),o}has(t){let e=t.lastSegment(),r=t.popLast(),s=this.index[e];return s&&s.has(r)}getEntries(t){return(this.index[t]||new yt(it.comparator)).toArray()}};var cp=new Uint8Array(0);var Pt=class n{constructor(t,e,r){this.cacheSizeCollectionThreshold=t,this.percentileToCollect=e,this.maximumSequenceNumbersToCollect=r}static withCacheSize(t){return new n(t,n.DEFAULT_COLLECTION_PERCENTILE,n.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT)}};Pt.DEFAULT_COLLECTION_PERCENTILE=10,Pt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT=1e3,Pt.DEFAULT=new Pt(41943040,Pt.DEFAULT_COLLECTION_PERCENTILE,Pt.DEFAULT_MAX_SEQUENCE_NUMBERS_TO_COLLECT),Pt.DISABLED=new Pt(-1,0,0);var Bn=class n{constructor(t){this.Ln=t}next(){return this.Ln+=2,this.Ln}static Bn(){return new n(0)}static kn(){return new n(-1)}};var Js=class{constructor(){this.changes=new re(t=>t.toString(),(t,e)=>t.isEqual(e)),this.changesApplied=!1}addEntry(t){this.assertNotApplied(),this.changes.set(t.key,t)}removeEntry(t,e){this.assertNotApplied(),this.changes.set(t,St.newInvalidDocument(t).setReadTime(e))}getEntry(t,e){this.assertNotApplied();let r=this.changes.get(e);return r!==void 0?P.resolve(r):this.getFromCache(t,e)}getEntries(t,e){return this.getAllFromCache(t,e)}apply(t){return this.assertNotApplied(),this.changesApplied=!0,this.applyChanges(t)}assertNotApplied(){}};var Ys=class{constructor(t,e){this.overlayedDocument=t,this.mutatedFields=e}};var Xs=class{constructor(t,e,r,s){this.remoteDocumentCache=t,this.mutationQueue=e,this.documentOverlayCache=r,this.indexManager=s}getDocument(t,e){let r=null;return this.documentOverlayCache.getOverlay(t,e).next(s=>(r=s,this.remoteDocumentCache.getEntry(t,e))).next(s=>(r!==null&&Vn(r.mutation,s,xt.empty(),lt.now()),s))}getDocuments(t,e){return this.remoteDocumentCache.getEntries(t,e).next(r=>this.getLocalViewOfDocuments(t,r,q()).next(()=>r))}getLocalViewOfDocuments(t,e,r=q()){let s=de();return this.populateOverlays(t,s,e).next(()=>this.computeViews(t,e,s,r).next(o=>{let u=Pn();return o.forEach((l,h)=>{u=u.insert(l,h.overlayedDocument)}),u}))}getOverlayedDocuments(t,e){let r=de();return this.populateOverlays(t,r,e).next(()=>this.computeViews(t,e,r,q()))}populateOverlays(t,e,r){let s=[];return r.forEach(o=>{e.has(o)||s.push(o)}),this.documentOverlayCache.getOverlays(t,s).next(o=>{o.forEach((u,l)=>{e.set(u,l)})})}computeViews(t,e,r,s){let o=$t(),u=Dn(),l=function(){return Dn()}();return e.forEach((h,f)=>{let p=r.get(f.key);s.has(f.key)&&(p===void 0||p.mutation instanceof Kt)?o=o.insert(f.key,f):p!==void 0?(u.set(f.key,p.mutation.getFieldMask()),Vn(p.mutation,f,p.mutation.getFieldMask(),lt.now())):u.set(f.key,xt.empty())}),this.recalculateAndSaveOverlays(t,o).next(h=>(h.forEach((f,p)=>u.set(f,p)),e.forEach((f,p)=>{var T;return l.set(f,new Ys(p,(T=u.get(f))!==null&&T!==void 0?T:null))}),l))}recalculateAndSaveOverlays(t,e){let r=Dn(),s=new tt((u,l)=>u-l),o=q();return this.mutationQueue.getAllMutationBatchesAffectingDocumentKeys(t,e).next(u=>{for(let l of u)l.keys().forEach(h=>{let f=e.get(h);if(f===null)return;let p=r.get(h)||xt.empty();p=l.applyToLocalView(f,p),r.set(h,p);let T=(s.get(l.batchId)||q()).add(h);s=s.insert(l.batchId,T)})}).next(()=>{let u=[],l=s.getReverseIterator();for(;l.hasNext();){let h=l.getNext(),f=h.key,p=h.value,T=xc();p.forEach(A=>{if(!o.has(A)){let S=Oc(e.get(A),r.get(A));S!==null&&T.set(A,S),o=o.add(A)}}),u.push(this.documentOverlayCache.saveOverlays(t,f,T))}return P.waitFor(u)}).next(()=>r)}recalculateAndSaveOverlaysForDocumentKeys(t,e){return this.remoteDocumentCache.getEntries(t,e).next(r=>this.recalculateAndSaveOverlays(t,r))}getDocumentsMatchingQuery(t,e,r,s){return function(u){return O.isDocumentKey(u.path)&&u.collectionGroup===null&&u.filters.length===0}(e)?this.getDocumentsMatchingDocumentQuery(t,e.path):jd(e)?this.getDocumentsMatchingCollectionGroupQuery(t,e,r,s):this.getDocumentsMatchingCollectionQuery(t,e,r,s)}getNextDocuments(t,e,r,s){return this.remoteDocumentCache.getAllFromCollectionGroup(t,e,r,s).next(o=>{let u=s-o.size>0?this.documentOverlayCache.getOverlaysForCollectionGroup(t,e,r.largestBatchId,s-o.size):P.resolve(de()),l=-1,h=o;return u.next(f=>P.forEach(f,(p,T)=>(l<T.largestBatchId&&(l=T.largestBatchId),o.get(p)?P.resolve():this.remoteDocumentCache.getEntry(t,p).next(A=>{h=h.insert(p,A)}))).next(()=>this.populateOverlays(t,f,o)).next(()=>this.computeViews(t,h,f,q())).next(p=>({batchId:l,changes:Pc(p)})))})}getDocumentsMatchingDocumentQuery(t,e){return this.getDocument(t,new O(e)).next(r=>{let s=Pn();return r.isFoundDocument()&&(s=s.insert(r.key,r)),s})}getDocumentsMatchingCollectionGroupQuery(t,e,r,s){let o=e.collectionGroup,u=Pn();return this.indexManager.getCollectionParents(t,o).next(l=>P.forEach(l,h=>{let f=function(T,A){return new $e(A,null,T.explicitOrderBy.slice(),T.filters.slice(),T.limit,T.limitType,T.startAt,T.endAt)}(e,h.child(o));return this.getDocumentsMatchingCollectionQuery(t,f,r,s).next(p=>{p.forEach((T,A)=>{u=u.insert(T,A)})})}).next(()=>u))}getDocumentsMatchingCollectionQuery(t,e,r,s){let o;return this.documentOverlayCache.getOverlaysForCollection(t,e.path,r.largestBatchId).next(u=>(o=u,this.remoteDocumentCache.getDocumentsMatchingQuery(t,e,r,o,s))).next(u=>{o.forEach((h,f)=>{let p=f.getKey();u.get(p)===null&&(u=u.insert(p,St.newInvalidDocument(p)))});let l=Pn();return u.forEach((h,f)=>{let p=o.get(h);p!==void 0&&Vn(p.mutation,f,xt.empty(),lt.now()),ii(e,f)&&(l=l.insert(h,f))}),l})}};var Zs=class{constructor(t){this.serializer=t,this.hr=new Map,this.Pr=new Map}getBundleMetadata(t,e){return P.resolve(this.hr.get(e))}saveBundleMetadata(t,e){return this.hr.set(e.id,function(s){return{id:s.id,version:s.version,createTime:Vt(s.createTime)}}(e)),P.resolve()}getNamedQuery(t,e){return P.resolve(this.Pr.get(e))}saveNamedQuery(t,e){return this.Pr.set(e.name,function(s){return{name:s.name,query:Tf(s.bundledQuery),readTime:Vt(s.readTime)}}(e)),P.resolve()}};var to=class{constructor(){this.overlays=new tt(O.comparator),this.Ir=new Map}getOverlay(t,e){return P.resolve(this.overlays.get(e))}getOverlays(t,e){let r=de();return P.forEach(e,s=>this.getOverlay(t,s).next(o=>{o!==null&&r.set(s,o)})).next(()=>r)}saveOverlays(t,e,r){return r.forEach((s,o)=>{this.ht(t,e,o)}),P.resolve()}removeOverlaysForBatchId(t,e,r){let s=this.Ir.get(r);return s!==void 0&&(s.forEach(o=>this.overlays=this.overlays.remove(o)),this.Ir.delete(r)),P.resolve()}getOverlaysForCollection(t,e,r){let s=de(),o=e.length+1,u=new O(e.child("")),l=this.overlays.getIteratorFrom(u);for(;l.hasNext();){let h=l.getNext().value,f=h.getKey();if(!e.isPrefixOf(f.path))break;f.path.length===o&&h.largestBatchId>r&&s.set(h.getKey(),h)}return P.resolve(s)}getOverlaysForCollectionGroup(t,e,r,s){let o=new tt((f,p)=>f-p),u=this.overlays.getIterator();for(;u.hasNext();){let f=u.getNext().value;if(f.getKey().getCollectionGroup()===e&&f.largestBatchId>r){let p=o.get(f.largestBatchId);p===null&&(p=de(),o=o.insert(f.largestBatchId,p)),p.set(f.getKey(),f)}}let l=de(),h=o.getIterator();for(;h.hasNext()&&(h.getNext().value.forEach((f,p)=>l.set(f,p)),!(l.size()>=s)););return P.resolve(l)}ht(t,e,r){let s=this.overlays.get(r.key);if(s!==null){let u=this.Ir.get(s.largestBatchId).delete(r.key);this.Ir.set(s.largestBatchId,u)}this.overlays=this.overlays.insert(r.key,new Ls(e,r));let o=this.Ir.get(e);o===void 0&&(o=q(),this.Ir.set(e,o)),this.Ir.set(e,o.add(r.key))}};var eo=class{constructor(){this.sessionToken=_t.EMPTY_BYTE_STRING}getSessionToken(t){return P.resolve(this.sessionToken)}setSessionToken(t,e){return this.sessionToken=e,P.resolve()}};var Un=class{constructor(){this.Tr=new yt(rt.Er),this.dr=new yt(rt.Ar)}isEmpty(){return this.Tr.isEmpty()}addReference(t,e){let r=new rt(t,e);this.Tr=this.Tr.add(r),this.dr=this.dr.add(r)}Rr(t,e){t.forEach(r=>this.addReference(r,e))}removeReference(t,e){this.Vr(new rt(t,e))}mr(t,e){t.forEach(r=>this.removeReference(r,e))}gr(t){let e=new O(new it([])),r=new rt(e,t),s=new rt(e,t+1),o=[];return this.dr.forEachInRange([r,s],u=>{this.Vr(u),o.push(u.key)}),o}pr(){this.Tr.forEach(t=>this.Vr(t))}Vr(t){this.Tr=this.Tr.delete(t),this.dr=this.dr.delete(t)}yr(t){let e=new O(new it([])),r=new rt(e,t),s=new rt(e,t+1),o=q();return this.dr.forEachInRange([r,s],u=>{o=o.add(u.key)}),o}containsKey(t){let e=new rt(t,0),r=this.Tr.firstAfterOrEqual(e);return r!==null&&t.isEqual(r.key)}},rt=class{constructor(t,e){this.key=t,this.wr=e}static Er(t,e){return O.comparator(t.key,e.key)||W(t.wr,e.wr)}static Ar(t,e){return W(t.wr,e.wr)||O.comparator(t.key,e.key)}};var no=class{constructor(t,e){this.indexManager=t,this.referenceDelegate=e,this.mutationQueue=[],this.Sr=1,this.br=new yt(rt.Er)}checkEmpty(t){return P.resolve(this.mutationQueue.length===0)}addMutationBatch(t,e,r,s){let o=this.Sr;this.Sr++,this.mutationQueue.length>0&&this.mutationQueue[this.mutationQueue.length-1];let u=new Ms(o,e,r,s);this.mutationQueue.push(u);for(let l of s)this.br=this.br.add(new rt(l.key,o)),this.indexManager.addToCollectionParentIndex(t,l.key.path.popLast());return P.resolve(u)}lookupMutationBatch(t,e){return P.resolve(this.Dr(e))}getNextMutationBatchAfterBatchId(t,e){let r=e+1,s=this.vr(r),o=s<0?0:s;return P.resolve(this.mutationQueue.length>o?this.mutationQueue[o]:null)}getHighestUnacknowledgedBatchId(){return P.resolve(this.mutationQueue.length===0?-1:this.Sr-1)}getAllMutationBatches(t){return P.resolve(this.mutationQueue.slice())}getAllMutationBatchesAffectingDocumentKey(t,e){let r=new rt(e,0),s=new rt(e,Number.POSITIVE_INFINITY),o=[];return this.br.forEachInRange([r,s],u=>{let l=this.Dr(u.wr);o.push(l)}),P.resolve(o)}getAllMutationBatchesAffectingDocumentKeys(t,e){let r=new yt(W);return e.forEach(s=>{let o=new rt(s,0),u=new rt(s,Number.POSITIVE_INFINITY);this.br.forEachInRange([o,u],l=>{r=r.add(l.wr)})}),P.resolve(this.Cr(r))}getAllMutationBatchesAffectingQuery(t,e){let r=e.path,s=r.length+1,o=r;O.isDocumentKey(o)||(o=o.child(""));let u=new rt(new O(o),0),l=new yt(W);return this.br.forEachWhile(h=>{let f=h.key.path;return!!r.isPrefixOf(f)&&(f.length===s&&(l=l.add(h.wr)),!0)},u),P.resolve(this.Cr(l))}Cr(t){let e=[];return t.forEach(r=>{let s=this.Dr(r);s!==null&&e.push(s)}),e}removeMutationBatch(t,e){H(this.Fr(e.batchId,"removed")===0),this.mutationQueue.shift();let r=this.br;return P.forEach(e.mutations,s=>{let o=new rt(s.key,e.batchId);return r=r.delete(o),this.referenceDelegate.markPotentiallyOrphaned(t,s.key)}).next(()=>{this.br=r})}On(t){}containsKey(t,e){let r=new rt(e,0),s=this.br.firstAfterOrEqual(r);return P.resolve(e.isEqual(s&&s.key))}performConsistencyCheck(t){return this.mutationQueue.length,P.resolve()}Fr(t,e){return this.vr(t)}vr(t){return this.mutationQueue.length===0?0:t-this.mutationQueue[0].batchId}Dr(t){let e=this.vr(t);return e<0||e>=this.mutationQueue.length?null:this.mutationQueue[e]}};var ro=class{constructor(t){this.Mr=t,this.docs=function(){return new tt(O.comparator)}(),this.size=0}setIndexManager(t){this.indexManager=t}addEntry(t,e){let r=e.key,s=this.docs.get(r),o=s?s.size:0,u=this.Mr(e);return this.docs=this.docs.insert(r,{document:e.mutableCopy(),size:u}),this.size+=u-o,this.indexManager.addToCollectionParentIndex(t,r.path.popLast())}removeEntry(t){let e=this.docs.get(t);e&&(this.docs=this.docs.remove(t),this.size-=e.size)}getEntry(t,e){let r=this.docs.get(e);return P.resolve(r?r.document.mutableCopy():St.newInvalidDocument(e))}getEntries(t,e){let r=$t();return e.forEach(s=>{let o=this.docs.get(s);r=r.insert(s,o?o.document.mutableCopy():St.newInvalidDocument(s))}),P.resolve(r)}getDocumentsMatchingQuery(t,e,r,s){let o=$t(),u=e.path,l=new O(u.child("")),h=this.docs.getIteratorFrom(l);for(;h.hasNext();){let{key:f,value:{document:p}}=h.getNext();if(!u.isPrefixOf(f.path))break;f.path.length>u.length+1||Cd(xd(p),r)<=0||(s.has(p.key)||ii(e,p))&&(o=o.insert(p.key,p.mutableCopy()))}return P.resolve(o)}getAllFromCollectionGroup(t,e,r,s){M()}Or(t,e){return P.forEach(this.docs,r=>e(r))}newChangeBuffer(t){return new io(this)}getSize(t){return P.resolve(this.size)}},io=class extends Js{constructor(t){super(),this.cr=t}applyChanges(t){let e=[];return this.changes.forEach((r,s)=>{s.isValidDocument()?e.push(this.cr.addEntry(t,s)):this.cr.removeEntry(r)}),P.waitFor(e)}getFromCache(t,e){return this.cr.getEntry(t,e)}getAllFromCache(t,e){return this.cr.getEntries(t,e)}};var so=class{constructor(t){this.persistence=t,this.Nr=new re(e=>Qo(e),Wo),this.lastRemoteSnapshotVersion=B.min(),this.highestTargetId=0,this.Lr=0,this.Br=new Un,this.targetCount=0,this.kr=Bn.Bn()}forEachTarget(t,e){return this.Nr.forEach((r,s)=>e(s)),P.resolve()}getLastRemoteSnapshotVersion(t){return P.resolve(this.lastRemoteSnapshotVersion)}getHighestSequenceNumber(t){return P.resolve(this.Lr)}allocateTargetId(t){return this.highestTargetId=this.kr.next(),P.resolve(this.highestTargetId)}setTargetsMetadata(t,e,r){return r&&(this.lastRemoteSnapshotVersion=r),e>this.Lr&&(this.Lr=e),P.resolve()}Kn(t){this.Nr.set(t.target,t);let e=t.targetId;e>this.highestTargetId&&(this.kr=new Bn(e),this.highestTargetId=e),t.sequenceNumber>this.Lr&&(this.Lr=t.sequenceNumber)}addTargetData(t,e){return this.Kn(e),this.targetCount+=1,P.resolve()}updateTargetData(t,e){return this.Kn(e),P.resolve()}removeTargetData(t,e){return this.Nr.delete(e.target),this.Br.gr(e.targetId),this.targetCount-=1,P.resolve()}removeTargets(t,e,r){let s=0,o=[];return this.Nr.forEach((u,l)=>{l.sequenceNumber<=e&&r.get(l.targetId)===null&&(this.Nr.delete(u),o.push(this.removeMatchingKeysForTargetId(t,l.targetId)),s++)}),P.waitFor(o).next(()=>s)}getTargetCount(t){return P.resolve(this.targetCount)}getTargetData(t,e){let r=this.Nr.get(e)||null;return P.resolve(r)}addMatchingKeys(t,e,r){return this.Br.Rr(e,r),P.resolve()}removeMatchingKeys(t,e,r){this.Br.mr(e,r);let s=this.persistence.referenceDelegate,o=[];return s&&e.forEach(u=>{o.push(s.markPotentiallyOrphaned(t,u))}),P.waitFor(o)}removeMatchingKeysForTargetId(t,e){return this.Br.gr(e),P.resolve()}getMatchingKeysForTargetId(t,e){let r=this.Br.yr(e);return P.resolve(r)}containsKey(t,e){return P.resolve(this.Br.containsKey(e))}};var oo=class{constructor(t,e){this.qr={},this.overlays={},this.Qr=new Nn(0),this.Kr=!1,this.Kr=!0,this.$r=new eo,this.referenceDelegate=t(this),this.Ur=new so(this),this.indexManager=new Ws,this.remoteDocumentCache=function(s){return new ro(s)}(r=>this.referenceDelegate.Wr(r)),this.serializer=new Qs(e),this.Gr=new Zs(this.serializer)}start(){return Promise.resolve()}shutdown(){return this.Kr=!1,Promise.resolve()}get started(){return this.Kr}setDatabaseDeletedListener(){}setNetworkEnabled(){}getIndexManager(t){return this.indexManager}getDocumentOverlayCache(t){let e=this.overlays[t.toKey()];return e||(e=new to,this.overlays[t.toKey()]=e),e}getMutationQueue(t,e){let r=this.qr[t.toKey()];return r||(r=new no(e,this.referenceDelegate),this.qr[t.toKey()]=r),r}getGlobalsCache(){return this.$r}getTargetCache(){return this.Ur}getRemoteDocumentCache(){return this.remoteDocumentCache}getBundleCache(){return this.Gr}runTransaction(t,e,r){V("MemoryPersistence","Starting transaction:",t);let s=new ao(this.Qr.next());return this.referenceDelegate.zr(),r(s).next(o=>this.referenceDelegate.jr(s).next(()=>o)).toPromise().then(o=>(s.raiseOnCommittedEvent(),o))}Hr(t,e){return P.or(Object.values(this.qr).map(r=>()=>r.containsKey(t,e)))}},ao=class extends _s{constructor(t){super(),this.currentSequenceNumber=t}},uo=class n{constructor(t){this.persistence=t,this.Jr=new Un,this.Yr=null}static Zr(t){return new n(t)}get Xr(){if(this.Yr)return this.Yr;throw M()}addReference(t,e,r){return this.Jr.addReference(r,e),this.Xr.delete(r.toString()),P.resolve()}removeReference(t,e,r){return this.Jr.removeReference(r,e),this.Xr.add(r.toString()),P.resolve()}markPotentiallyOrphaned(t,e){return this.Xr.add(e.toString()),P.resolve()}removeTarget(t,e){this.Jr.gr(e.targetId).forEach(s=>this.Xr.add(s.toString()));let r=this.persistence.getTargetCache();return r.getMatchingKeysForTargetId(t,e.targetId).next(s=>{s.forEach(o=>this.Xr.add(o.toString()))}).next(()=>r.removeTargetData(t,e))}zr(){this.Yr=new Set}jr(t){let e=this.persistence.getRemoteDocumentCache().newChangeBuffer();return P.forEach(this.Xr,r=>{let s=O.fromPath(r);return this.ei(t,s).next(o=>{o||e.removeEntry(s,B.min())})}).next(()=>(this.Yr=null,e.apply(t)))}updateLimboDocument(t,e){return this.ei(t,e).next(r=>{r?this.Xr.delete(e.toString()):this.Xr.add(e.toString())})}Wr(t){return 0}ei(t,e){return P.or([()=>P.resolve(this.Jr.containsKey(e)),()=>this.persistence.getTargetCache().containsKey(t,e),()=>this.persistence.Hr(t,e)])}};var co=class n{constructor(t,e,r,s){this.targetId=t,this.fromCache=e,this.$i=r,this.Ui=s}static Wi(t,e){let r=q(),s=q();for(let o of e.docChanges)switch(o.type){case 0:r=r.add(o.doc.key);break;case 1:s=s.add(o.doc.key)}return new n(t,e.fromCache,r,s)}};var lo=class{constructor(){this._documentReadCount=0}get documentReadCount(){return this._documentReadCount}incrementDocumentReadCount(t){this._documentReadCount+=t}};var ho=class{constructor(){this.Gi=!1,this.zi=!1,this.ji=100,this.Hi=function(){return _u()?8:Vd(yu())>0?6:4}()}initialize(t,e){this.Ji=t,this.indexManager=e,this.Gi=!0}getDocumentsMatchingQuery(t,e,r,s){let o={result:null};return this.Yi(t,e).next(u=>{o.result=u}).next(()=>{if(!o.result)return this.Zi(t,e,s,r).next(u=>{o.result=u})}).next(()=>{if(o.result)return;let u=new lo;return this.Xi(t,e,u).next(l=>{if(o.result=l,this.zi)return this.es(t,e,u,l.size)})}).next(()=>o.result)}es(t,e,r,s){return r.documentReadCount<this.ji?(Rn()<=z.DEBUG&&V("QueryEngine","SDK will not create cache indexes for query:",Ve(e),"since it only creates cache indexes for collection contains","more than or equal to",this.ji,"documents"),P.resolve()):(Rn()<=z.DEBUG&&V("QueryEngine","Query:",Ve(e),"scans",r.documentReadCount,"local documents and returns",s,"documents as results."),r.documentReadCount>this.Hi*s?(Rn()<=z.DEBUG&&V("QueryEngine","The SDK decides to create cache indexes for query:",Ve(e),"as using cache indexes may help improve performance."),this.indexManager.createTargetIndexes(t,Dt(e))):P.resolve())}Yi(t,e){if(Wu(e))return P.resolve(null);let r=Dt(e);return this.indexManager.getIndexType(t,r).next(s=>s===0?null:(e.limit!==null&&s===1&&(e=Vs(e,null,"F"),r=Dt(e)),this.indexManager.getDocumentsMatchingTarget(t,r).next(o=>{let u=q(...o);return this.Ji.getDocuments(t,u).next(l=>this.indexManager.getMinOffset(t,r).next(h=>{let f=this.ts(e,l);return this.ns(e,f,u,h.readTime)?this.Yi(t,Vs(e,null,"F")):this.rs(t,f,e,h)}))})))}Zi(t,e,r,s){return Wu(e)||s.isEqual(B.min())?P.resolve(null):this.Ji.getDocuments(t,r).next(o=>{let u=this.ts(e,o);return this.ns(e,u,r,s)?P.resolve(null):(Rn()<=z.DEBUG&&V("QueryEngine","Re-using previous result from %s to execute query: %s",s.toString(),Ve(e)),this.rs(t,u,e,Pd(s,-1)).next(l=>l))})}ts(t,e){let r=new yt(Sc(t));return e.forEach((s,o)=>{ii(t,o)&&(r=r.add(o))}),r}ns(t,e,r,s){if(t.limit===null)return!1;if(r.size!==e.size)return!0;let o=t.limitType==="F"?e.last():e.first();return!!o&&(o.hasPendingWrites||o.version.compareTo(s)>0)}Xi(t,e,r){return Rn()<=z.DEBUG&&V("QueryEngine","Using full collection scan to execute query:",Ve(e)),this.Ji.getDocumentsMatchingQuery(t,e,ye.min(),r)}rs(t,e,r,s){return this.Ji.getDocumentsMatchingQuery(t,r,s).next(o=>(e.forEach(u=>{o=o.insert(u.key,u)}),o))}};var fo=class{constructor(t,e,r,s){this.persistence=t,this.ss=e,this.serializer=s,this.os=new tt(W),this._s=new re(o=>Qo(o),Wo),this.us=new Map,this.cs=t.getRemoteDocumentCache(),this.Ur=t.getTargetCache(),this.Gr=t.getBundleCache(),this.ls(r)}ls(t){this.documentOverlayCache=this.persistence.getDocumentOverlayCache(t),this.indexManager=this.persistence.getIndexManager(t),this.mutationQueue=this.persistence.getMutationQueue(t,this.indexManager),this.localDocuments=new Xs(this.cs,this.mutationQueue,this.documentOverlayCache,this.indexManager),this.cs.setIndexManager(this.indexManager),this.ss.initialize(this.localDocuments,this.indexManager)}collectGarbage(t){return this.persistence.runTransaction("Collect garbage","readwrite-primary",e=>t.collect(e,this.os))}};function bf(n,t,e,r){return new fo(n,t,e,r)}async function $c(n,t){let e=L(n);return await e.persistence.runTransaction("Handle user change","readonly",r=>{let s;return e.mutationQueue.getAllMutationBatches(r).next(o=>(s=o,e.ls(t),e.mutationQueue.getAllMutationBatches(r))).next(o=>{let u=[],l=[],h=q();for(let f of s){u.push(f.batchId);for(let p of f.mutations)h=h.add(p.key)}for(let f of o){l.push(f.batchId);for(let p of f.mutations)h=h.add(p.key)}return e.localDocuments.getDocuments(r,h).next(f=>({hs:f,removedBatchIds:u,addedBatchIds:l}))})})}function Af(n,t){let e=L(n);return e.persistence.runTransaction("Acknowledge batch","readwrite-primary",r=>{let s=t.batch.keys(),o=e.cs.newChangeBuffer({trackRemovals:!0});return function(l,h,f,p){let T=f.batch,A=T.keys(),S=P.resolve();return A.forEach(D=>{S=S.next(()=>p.getEntry(h,D)).next(N=>{let C=f.docVersions.get(D);H(C!==null),N.version.compareTo(C)<0&&(T.applyToRemoteDocument(N,f),N.isValidDocument()&&(N.setReadTime(f.commitVersion),p.addEntry(N)))})}),S.next(()=>l.mutationQueue.removeMutationBatch(h,T))}(e,r,t,o).next(()=>o.apply(r)).next(()=>e.mutationQueue.performConsistencyCheck(r)).next(()=>e.documentOverlayCache.removeOverlaysForBatchId(r,s,t.batch.batchId)).next(()=>e.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(r,function(l){let h=q();for(let f=0;f<l.mutationResults.length;++f)l.mutationResults[f].transformResults.length>0&&(h=h.add(l.batch.mutations[f].key));return h}(t))).next(()=>e.localDocuments.getDocuments(r,s))})}function Kc(n){let t=L(n);return t.persistence.runTransaction("Get last remote snapshot version","readonly",e=>t.Ur.getLastRemoteSnapshotVersion(e))}function Sf(n,t){let e=L(n),r=t.snapshotVersion,s=e.os;return e.persistence.runTransaction("Apply remote event","readwrite-primary",o=>{let u=e.cs.newChangeBuffer({trackRemovals:!0});s=e.os;let l=[];t.targetChanges.forEach((p,T)=>{let A=s.get(T);if(!A)return;l.push(e.Ur.removeMatchingKeys(o,p.removedDocuments,T).next(()=>e.Ur.addMatchingKeys(o,p.addedDocuments,T)));let S=A.withSequenceNumber(o.currentSequenceNumber);t.targetMismatches.get(T)!==null?S=S.withResumeToken(_t.EMPTY_BYTE_STRING,B.min()).withLastLimboFreeSnapshotVersion(B.min()):p.resumeToken.approximateByteSize()>0&&(S=S.withResumeToken(p.resumeToken,r)),s=s.insert(T,S),function(N,C,U){return N.resumeToken.approximateByteSize()===0||C.snapshotVersion.toMicroseconds()-N.snapshotVersion.toMicroseconds()>=3e8?!0:U.addedDocuments.size+U.modifiedDocuments.size+U.removedDocuments.size>0}(A,S,p)&&l.push(e.Ur.updateTargetData(o,S))});let h=$t(),f=q();if(t.documentUpdates.forEach(p=>{t.resolvedLimboDocuments.has(p)&&l.push(e.persistence.referenceDelegate.updateLimboDocument(o,p))}),l.push(Rf(o,u,t.documentUpdates).next(p=>{h=p.Ps,f=p.Is})),!r.isEqual(B.min())){let p=e.Ur.getLastRemoteSnapshotVersion(o).next(T=>e.Ur.setTargetsMetadata(o,o.currentSequenceNumber,r));l.push(p)}return P.waitFor(l).next(()=>u.apply(o)).next(()=>e.localDocuments.getLocalViewOfDocuments(o,h,f)).next(()=>h)}).then(o=>(e.os=s,o))}function Rf(n,t,e){let r=q(),s=q();return e.forEach(o=>r=r.add(o)),t.getEntries(n,r).next(o=>{let u=$t();return e.forEach((l,h)=>{let f=o.get(l);h.isFoundDocument()!==f.isFoundDocument()&&(s=s.add(l)),h.isNoDocument()&&h.version.isEqual(B.min())?(t.removeEntry(l,h.readTime),u=u.insert(l,h)):!f.isValidDocument()||h.version.compareTo(f.version)>0||h.version.compareTo(f.version)===0&&f.hasPendingWrites?(t.addEntry(h),u=u.insert(l,h)):V("LocalStore","Ignoring outdated watch update for ",l,". Current version:",f.version," Watch version:",h.version)}),{Ps:u,Is:s}})}function Pf(n,t){let e=L(n);return e.persistence.runTransaction("Get next mutation batch","readonly",r=>(t===void 0&&(t=-1),e.mutationQueue.getNextMutationBatchAfterBatchId(r,t)))}function xf(n,t){let e=L(n);return e.persistence.runTransaction("Allocate target","readwrite",r=>{let s;return e.Ur.getTargetData(r,t).next(o=>o?(s=o,P.resolve(s)):e.Ur.allocateTargetId(r).next(u=>(s=new Ln(t,u,"TargetPurposeListen",r.currentSequenceNumber),e.Ur.addTargetData(r,s).next(()=>s))))}).then(r=>{let s=e.os.get(r.targetId);return(s===null||r.snapshotVersion.compareTo(s.snapshotVersion)>0)&&(e.os=e.os.insert(r.targetId,r),e._s.set(t,r.targetId)),r})}async function mo(n,t,e){let r=L(n),s=r.os.get(t),o=e?"readwrite":"readwrite-primary";try{e||await r.persistence.runTransaction("Release target",o,u=>r.persistence.referenceDelegate.removeTarget(u,s))}catch(u){if(!Jn(u))throw u;V("LocalStore",`Failed to update sequence numbers for target ${t}: ${u}`)}r.os=r.os.remove(t),r._s.delete(s.target)}function sc(n,t,e){let r=L(n),s=B.min(),o=q();return r.persistence.runTransaction("Execute query","readwrite",u=>function(h,f,p){let T=L(h),A=T._s.get(p);return A!==void 0?P.resolve(T.os.get(A)):T.Ur.getTargetData(f,p)}(r,u,Dt(t)).next(l=>{if(l)return s=l.lastLimboFreeSnapshotVersion,r.Ur.getMatchingKeysForTargetId(u,l.targetId).next(h=>{o=h})}).next(()=>r.ss.getDocumentsMatchingQuery(u,t,e?s:B.min(),e?o:q())).next(l=>(Cf(r,Gd(t),l),{documents:l,Ts:o})))}function Cf(n,t,e){let r=n.us.get(t)||B.min();e.forEach((s,o)=>{o.readTime.compareTo(r)>0&&(r=o.readTime)}),n.us.set(t,r)}var Ur=class{constructor(){this.activeTargetIds=Jd()}fs(t){this.activeTargetIds=this.activeTargetIds.add(t)}gs(t){this.activeTargetIds=this.activeTargetIds.delete(t)}Vs(){let t={activeTargetIds:this.activeTargetIds.toArray(),updateTimeMs:Date.now()};return JSON.stringify(t)}};var po=class{constructor(){this.so=new Ur,this.oo={},this.onlineStateHandler=null,this.sequenceNumberHandler=null}addPendingMutation(t){}updateMutationState(t,e,r){}addLocalQueryTarget(t,e=!0){return e&&this.so.fs(t),this.oo[t]||"not-current"}updateQueryState(t,e,r){this.oo[t]=e}removeLocalQueryTarget(t){this.so.gs(t)}isLocalQueryTarget(t){return this.so.activeTargetIds.has(t)}clearQueryState(t){delete this.oo[t]}getAllActiveQueryTargets(){return this.so.activeTargetIds}isActiveQueryTarget(t){return this.so.activeTargetIds.has(t)}start(){return this.so=new Ur,Promise.resolve()}handleUserChange(t,e,r){}setOnlineState(t){}shutdown(){}writeSequenceNumber(t){}notifyBundleLoaded(t){}};var go=class{_o(t){}shutdown(){}};var qr=class{constructor(){this.ao=()=>this.uo(),this.co=()=>this.lo(),this.ho=[],this.Po()}_o(t){this.ho.push(t)}shutdown(){window.removeEventListener("online",this.ao),window.removeEventListener("offline",this.co)}Po(){window.addEventListener("online",this.ao),window.addEventListener("offline",this.co)}uo(){V("ConnectivityMonitor","Network connectivity changed: AVAILABLE");for(let t of this.ho)t(0)}lo(){V("ConnectivityMonitor","Network connectivity changed: UNAVAILABLE");for(let t of this.ho)t(1)}static D(){return typeof window!="undefined"&&window.addEventListener!==void 0&&window.removeEventListener!==void 0}};var Tr=null;function as(){return Tr===null?Tr=function(){return 268435456+Math.round(2147483648*Math.random())}():Tr++,"0x"+Tr.toString(16)}var Df={BatchGetDocuments:"batchGet",Commit:"commit",RunQuery:"runQuery",RunAggregationQuery:"runAggregationQuery"};var yo=class{constructor(t){this.Io=t.Io,this.To=t.To}Eo(t){this.Ao=t}Ro(t){this.Vo=t}mo(t){this.fo=t}onMessage(t){this.po=t}close(){this.To()}send(t){this.Io(t)}yo(){this.Ao()}wo(){this.Vo()}So(t){this.fo(t)}bo(t){this.po(t)}};var gt="WebChannelConnection",_o=class extends class{constructor(e){this.databaseInfo=e,this.databaseId=e.databaseId;let r=e.ssl?"https":"http",s=encodeURIComponent(this.databaseId.projectId),o=encodeURIComponent(this.databaseId.database);this.Do=r+"://"+e.host,this.vo=`projects/${s}/databases/${o}`,this.Co=this.databaseId.database==="(default)"?`project_id=${s}`:`project_id=${s}&database_id=${o}`}get Fo(){return!1}Mo(e,r,s,o,u){let l=as(),h=this.xo(e,r.toUriEncodedString());V("RestConnection",`Sending RPC '${e}' ${l}:`,h,s);let f={"google-cloud-resource-prefix":this.vo,"x-goog-request-params":this.Co};return this.Oo(f,o,u),this.No(e,h,f,s).then(p=>(V("RestConnection",`Received RPC '${e}' ${l}: `,p),p),p=>{throw Be("RestConnection",`RPC '${e}' ${l} failed with error: `,p,"url: ",h,"request:",s),p})}Lo(e,r,s,o,u,l){return this.Mo(e,r,s,o,u)}Oo(e,r,s){e["X-Goog-Api-Client"]=function(){return"gl-js/ fire/"+Xe}(),e["Content-Type"]="text/plain",this.databaseInfo.appId&&(e["X-Firebase-GMPID"]=this.databaseInfo.appId),r&&r.headers.forEach((o,u)=>e[u]=o),s&&s.headers.forEach((o,u)=>e[u]=o)}xo(e,r){let s=Df[e];return`${this.Do}/v1/${r}:${s}`}terminate(){}}{constructor(t){super(t),this.forceLongPolling=t.forceLongPolling,this.autoDetectLongPolling=t.autoDetectLongPolling,this.useFetchStreams=t.useFetchStreams,this.longPollingOptions=t.longPollingOptions}No(t,e,r,s){let o=as();return new Promise((u,l)=>{let h=new es;h.setWithCredentials(!0),h.listenOnce(ns.COMPLETE,()=>{try{switch(h.getLastErrorCode()){case Sn.NO_ERROR:let p=h.getResponseJson();V(gt,`XHR for RPC '${t}' ${o} received:`,JSON.stringify(p)),u(p);break;case Sn.TIMEOUT:V(gt,`RPC '${t}' ${o} timed out`),l(new k(R.DEADLINE_EXCEEDED,"Request time out"));break;case Sn.HTTP_ERROR:let T=h.getStatus();if(V(gt,`RPC '${t}' ${o} failed with status:`,T,"response text:",h.getResponseText()),T>0){let A=h.getResponseJson();Array.isArray(A)&&(A=A[0]);let S=A==null?void 0:A.error;if(S&&S.status&&S.message){let D=function(C){let U=C.toLowerCase().replace(/_/g,"-");return Object.values(R).indexOf(U)>=0?U:R.UNKNOWN}(S.status);l(new k(D,S.message))}else l(new k(R.UNKNOWN,"Server responded with status "+h.getStatus()))}else l(new k(R.UNAVAILABLE,"Connection failed."));break;default:M()}}finally{V(gt,`RPC '${t}' ${o} completed.`)}});let f=JSON.stringify(s);V(gt,`RPC '${t}' ${o} sending request:`,s),h.send(e,"POST",f,r,15)})}Bo(t,e,r){let s=as(),o=[this.Do,"/","google.firestore.v1.Firestore","/",t,"/channel"],u=ss(),l=is(),h={httpSessionIdParam:"gsessionid",initMessageHeaders:{},messageUrlParams:{database:`projects/${this.databaseId.projectId}/databases/${this.databaseId.database}`},sendRawJson:!0,supportsCrossDomainXhr:!0,internalChannelParams:{forwardChannelRequestTimeoutMs:6e5},forceLongPolling:this.forceLongPolling,detectBufferingProxy:this.autoDetectLongPolling},f=this.longPollingOptions.timeoutSeconds;f!==void 0&&(h.longPollingTimeout=Math.round(1e3*f)),this.useFetchStreams&&(h.useFetchStreams=!0),this.Oo(h.initMessageHeaders,e,r),h.encodeInitMessageHeaders=!0;let p=o.join("");V(gt,`Creating RPC '${t}' stream ${s}: ${p}`,h);let T=u.createWebChannel(p,h),A=!1,S=!1,D=new yo({Io:C=>{S?V(gt,`Not sending because RPC '${t}' stream ${s} is closed:`,C):(A||(V(gt,`Opening RPC '${t}' stream ${s} transport.`),T.open(),A=!0),V(gt,`RPC '${t}' stream ${s} sending:`,C),T.send(C))},To:()=>T.close()}),N=(C,U,j)=>{C.listen(U,F=>{try{j(F)}catch(K){setTimeout(()=>{throw K},0)}})};return N(T,De.EventType.OPEN,()=>{S||(V(gt,`RPC '${t}' stream ${s} transport opened.`),D.yo())}),N(T,De.EventType.CLOSE,()=>{S||(S=!0,V(gt,`RPC '${t}' stream ${s} transport closed`),D.So())}),N(T,De.EventType.ERROR,C=>{S||(S=!0,Be(gt,`RPC '${t}' stream ${s} transport errored:`,C),D.So(new k(R.UNAVAILABLE,"The operation could not be completed")))}),N(T,De.EventType.MESSAGE,C=>{var U;if(!S){let j=C.data[0];H(!!j);let F=j,K=F.error||((U=F[0])===null||U===void 0?void 0:U.error);if(K){V(gt,`RPC '${t}' stream ${s} received error:`,K);let et=K.status,$=function(y){let _=nt[y];if(_!==void 0)return Fc(_)}(et),w=K.message;$===void 0&&($=R.INTERNAL,w="Unknown error status: "+et+" with message "+K.message),S=!0,D.So(new k($,w)),T.close()}else V(gt,`RPC '${t}' stream ${s} received:`,j),D.bo(j)}}),N(l,rs.STAT_EVENT,C=>{C.stat===Er.PROXY?V(gt,`RPC '${t}' stream ${s} detected buffering proxy`):C.stat===Er.NOPROXY&&V(gt,`RPC '${t}' stream ${s} detected no buffering proxy`)}),setTimeout(()=>{D.wo()},0),D}};function us(){return typeof document!="undefined"?document:null}function si(n){return new js(n,!0)}var jr=class{constructor(t,e,r=1e3,s=1.5,o=6e4){this.ui=t,this.timerId=e,this.ko=r,this.qo=s,this.Qo=o,this.Ko=0,this.$o=null,this.Uo=Date.now(),this.reset()}reset(){this.Ko=0}Wo(){this.Ko=this.Qo}Go(t){this.cancel();let e=Math.floor(this.Ko+this.zo()),r=Math.max(0,Date.now()-this.Uo),s=Math.max(0,e-r);s>0&&V("ExponentialBackoff",`Backing off for ${s} ms (base delay: ${this.Ko} ms, delay with jitter: ${e} ms, last attempt: ${r} ms ago)`),this.$o=this.ui.enqueueAfterDelay(this.timerId,s,()=>(this.Uo=Date.now(),t())),this.Ko*=this.qo,this.Ko<this.ko&&(this.Ko=this.ko),this.Ko>this.Qo&&(this.Ko=this.Qo)}jo(){this.$o!==null&&(this.$o.skipDelay(),this.$o=null)}cancel(){this.$o!==null&&(this.$o.cancel(),this.$o=null)}zo(){return(Math.random()-.5)*this.Ko}};var zr=class{constructor(t,e,r,s,o,u,l,h){this.ui=t,this.Ho=r,this.Jo=s,this.connection=o,this.authCredentialsProvider=u,this.appCheckCredentialsProvider=l,this.listener=h,this.state=0,this.Yo=0,this.Zo=null,this.Xo=null,this.stream=null,this.e_=0,this.t_=new jr(t,e)}n_(){return this.state===1||this.state===5||this.r_()}r_(){return this.state===2||this.state===3}start(){this.e_=0,this.state!==4?this.auth():this.i_()}async stop(){this.n_()&&await this.close(0)}s_(){this.state=0,this.t_.reset()}o_(){this.r_()&&this.Zo===null&&(this.Zo=this.ui.enqueueAfterDelay(this.Ho,6e4,()=>this.__()))}a_(t){this.u_(),this.stream.send(t)}async __(){if(this.r_())return this.close(0)}u_(){this.Zo&&(this.Zo.cancel(),this.Zo=null)}c_(){this.Xo&&(this.Xo.cancel(),this.Xo=null)}async close(t,e){this.u_(),this.c_(),this.t_.cancel(),this.Yo++,t!==4?this.t_.reset():e&&e.code===R.RESOURCE_EXHAUSTED?(zt(e.toString()),zt("Using maximum backoff delay to prevent overloading the backend."),this.t_.Wo()):e&&e.code===R.UNAUTHENTICATED&&this.state!==3&&(this.authCredentialsProvider.invalidateToken(),this.appCheckCredentialsProvider.invalidateToken()),this.stream!==null&&(this.l_(),this.stream.close(),this.stream=null),this.state=t,await this.listener.mo(e)}l_(){}auth(){this.state=1;let t=this.h_(this.Yo),e=this.Yo;Promise.all([this.authCredentialsProvider.getToken(),this.appCheckCredentialsProvider.getToken()]).then(([r,s])=>{this.Yo===e&&this.P_(r,s)},r=>{t(()=>{let s=new k(R.UNKNOWN,"Fetching auth token failed: "+r.message);return this.I_(s)})})}P_(t,e){let r=this.h_(this.Yo);this.stream=this.T_(t,e),this.stream.Eo(()=>{r(()=>this.listener.Eo())}),this.stream.Ro(()=>{r(()=>(this.state=2,this.Xo=this.ui.enqueueAfterDelay(this.Jo,1e4,()=>(this.r_()&&(this.state=3),Promise.resolve())),this.listener.Ro()))}),this.stream.mo(s=>{r(()=>this.I_(s))}),this.stream.onMessage(s=>{r(()=>++this.e_==1?this.E_(s):this.onNext(s))})}i_(){this.state=5,this.t_.Go(async()=>{this.state=0,this.start()})}I_(t){return V("PersistentStream",`close with error: ${t}`),this.stream=null,this.close(4,t)}h_(t){return e=>{this.ui.enqueueAndForget(()=>this.Yo===t?e():(V("PersistentStream","stream callback skipped by getCloseGuardedDispatcher."),Promise.resolve()))}}},wo=class extends zr{constructor(t,e,r,s,o,u){super(t,"listen_stream_connection_backoff","listen_stream_idle","health_check_timeout",e,r,s,u),this.serializer=o}T_(t,e){return this.connection.Bo("Listen",t,e)}E_(t){return this.onNext(t)}onNext(t){this.t_.reset();let e=df(this.serializer,t),r=function(o){if(!("targetChange"in o))return B.min();let u=o.targetChange;return u.targetIds&&u.targetIds.length?B.min():u.readTime?Vt(u.readTime):B.min()}(t);return this.listener.d_(e,r)}A_(t){let e={};e.database=Ks(this.serializer),e.addTarget=function(o,u){let l,h=u.target;if(l=Ds(h)?{documents:pf(o,h)}:{query:gf(o,h)._t},l.targetId=u.targetId,u.resumeToken.approximateByteSize()>0){l.resumeToken=Lc(o,u.resumeToken);let f=zs(o,u.expectedCount);f!==null&&(l.expectedCount=f)}else if(u.snapshotVersion.compareTo(B.min())>0){l.readTime=Lr(o,u.snapshotVersion.toTimestamp());let f=zs(o,u.expectedCount);f!==null&&(l.expectedCount=f)}return l}(this.serializer,t);let r=_f(this.serializer,t);r&&(e.labels=r),this.a_(e)}R_(t){let e={};e.database=Ks(this.serializer),e.removeTarget=t,this.a_(e)}},vo=class extends zr{constructor(t,e,r,s,o,u){super(t,"write_stream_connection_backoff","write_stream_idle","health_check_timeout",e,r,s,u),this.serializer=o}get V_(){return this.e_>0}start(){this.lastStreamToken=void 0,super.start()}l_(){this.V_&&this.m_([])}T_(t,e){return this.connection.Bo("Write",t,e)}E_(t){return H(!!t.streamToken),this.lastStreamToken=t.streamToken,H(!t.writeResults||t.writeResults.length===0),this.listener.f_()}onNext(t){H(!!t.streamToken),this.lastStreamToken=t.streamToken,this.t_.reset();let e=mf(t.writeResults,t.commitTime),r=Vt(t.commitTime);return this.listener.g_(r,e)}p_(){let t={};t.database=Ks(this.serializer),this.a_(t)}m_(t){let e={streamToken:this.lastStreamToken,writes:t.map(r=>ff(this.serializer,r))};this.a_(e)}};var Eo=class extends class{}{constructor(t,e,r,s){super(),this.authCredentials=t,this.appCheckCredentials=e,this.connection=r,this.serializer=s,this.y_=!1}w_(){if(this.y_)throw new k(R.FAILED_PRECONDITION,"The client has already been terminated.")}Mo(t,e,r,s){return this.w_(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([o,u])=>this.connection.Mo(t,Gs(e,r),s,o,u)).catch(o=>{throw o.name==="FirebaseError"?(o.code===R.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),o):new k(R.UNKNOWN,o.toString())})}Lo(t,e,r,s,o){return this.w_(),Promise.all([this.authCredentials.getToken(),this.appCheckCredentials.getToken()]).then(([u,l])=>this.connection.Lo(t,Gs(e,r),s,u,l,o)).catch(u=>{throw u.name==="FirebaseError"?(u.code===R.UNAUTHENTICATED&&(this.authCredentials.invalidateToken(),this.appCheckCredentials.invalidateToken()),u):new k(R.UNKNOWN,u.toString())})}terminate(){this.y_=!0,this.connection.terminate()}},Io=class{constructor(t,e){this.asyncQueue=t,this.onlineStateHandler=e,this.state="Unknown",this.S_=0,this.b_=null,this.D_=!0}v_(){this.S_===0&&(this.C_("Unknown"),this.b_=this.asyncQueue.enqueueAfterDelay("online_state_timeout",1e4,()=>(this.b_=null,this.F_("Backend didn't respond within 10 seconds."),this.C_("Offline"),Promise.resolve())))}M_(t){this.state==="Online"?this.C_("Unknown"):(this.S_++,this.S_>=1&&(this.x_(),this.F_(`Connection failed 1 times. Most recent error: ${t.toString()}`),this.C_("Offline")))}set(t){this.x_(),this.S_=0,t==="Online"&&(this.D_=!1),this.C_(t)}C_(t){t!==this.state&&(this.state=t,this.onlineStateHandler(t))}F_(t){let e=`Could not reach Cloud Firestore backend. ${t}
This typically indicates that your device does not have a healthy Internet connection at the moment. The client will operate in offline mode until it is able to successfully connect to the backend.`;this.D_?(zt(e),this.D_=!1):V("OnlineStateTracker",e)}x_(){this.b_!==null&&(this.b_.cancel(),this.b_=null)}};var To=class{constructor(t,e,r,s,o){this.localStore=t,this.datastore=e,this.asyncQueue=r,this.remoteSyncer={},this.O_=[],this.N_=new Map,this.L_=new Set,this.B_=[],this.k_=o,this.k_._o(u=>{r.enqueueAndForget(async()=>{Te(this)&&(V("RemoteStore","Restarting streams for network reachability change."),await async function(h){let f=L(h);f.L_.add(4),await Yn(f),f.q_.set("Unknown"),f.L_.delete(4),await oi(f)}(this))})}),this.q_=new Io(r,s)}};async function oi(n){if(Te(n))for(let t of n.B_)await t(!0)}async function Yn(n){for(let t of n.B_)await t(!1)}function Qc(n,t){let e=L(n);e.N_.has(t.targetId)||(e.N_.set(t.targetId,t),ea(e)?ta(e):tn(e).r_()&&Zo(e,t))}function Xo(n,t){let e=L(n),r=tn(e);e.N_.delete(t),r.r_()&&Wc(e,t),e.N_.size===0&&(r.r_()?r.o_():Te(e)&&e.q_.set("Unknown"))}function Zo(n,t){if(n.Q_.xe(t.targetId),t.resumeToken.approximateByteSize()>0||t.snapshotVersion.compareTo(B.min())>0){let e=n.remoteSyncer.getRemoteKeysForTarget(t.targetId).size;t=t.withExpectedCount(e)}tn(n).A_(t)}function Wc(n,t){n.Q_.xe(t),tn(n).R_(t)}function ta(n){n.Q_=new qs({getRemoteKeysForTarget:t=>n.remoteSyncer.getRemoteKeysForTarget(t),ot:t=>n.N_.get(t)||null,tt:()=>n.datastore.serializer.databaseId}),tn(n).start(),n.q_.v_()}function ea(n){return Te(n)&&!tn(n).n_()&&n.N_.size>0}function Te(n){return L(n).L_.size===0}function Hc(n){n.Q_=void 0}async function Vf(n){n.q_.set("Online")}async function Nf(n){n.N_.forEach((t,e)=>{Zo(n,t)})}async function kf(n,t){Hc(n),ea(n)?(n.q_.M_(t),ta(n)):n.q_.set("Unknown")}async function Of(n,t,e){if(n.q_.set("Online"),t instanceof Mr&&t.state===2&&t.cause)try{await async function(s,o){let u=o.cause;for(let l of o.targetIds)s.N_.has(l)&&(await s.remoteSyncer.rejectListen(l,u),s.N_.delete(l),s.Q_.removeTarget(l))}(n,t)}catch(r){V("RemoteStore","Failed to remove targets %s: %s ",t.targetIds.join(","),r),await Gr(n,r)}else if(t instanceof Me?n.Q_.Ke(t):t instanceof Or?n.Q_.He(t):n.Q_.We(t),!e.isEqual(B.min()))try{let r=await Kc(n.localStore);e.compareTo(r)>=0&&await function(o,u){let l=o.Q_.rt(u);return l.targetChanges.forEach((h,f)=>{if(h.resumeToken.approximateByteSize()>0){let p=o.N_.get(f);p&&o.N_.set(f,p.withResumeToken(h.resumeToken,u))}}),l.targetMismatches.forEach((h,f)=>{let p=o.N_.get(h);if(!p)return;o.N_.set(h,p.withResumeToken(_t.EMPTY_BYTE_STRING,p.snapshotVersion)),Wc(o,h);let T=new Ln(p.target,h,f,p.sequenceNumber);Zo(o,T)}),o.remoteSyncer.applyRemoteEvent(l)}(n,e)}catch(r){V("RemoteStore","Failed to raise snapshot:",r),await Gr(n,r)}}async function Gr(n,t,e){if(!Jn(t))throw t;n.L_.add(1),await Yn(n),n.q_.set("Offline"),e||(e=()=>Kc(n.localStore)),n.asyncQueue.enqueueRetryable(async()=>{V("RemoteStore","Retrying IndexedDB access"),await e(),n.L_.delete(1),await oi(n)})}function Jc(n,t){return t().catch(e=>Gr(n,e,t))}async function ai(n){let t=L(n),e=ie(t),r=t.O_.length>0?t.O_[t.O_.length-1].batchId:-1;for(;Mf(t);)try{let s=await Pf(t.localStore,r);if(s===null){t.O_.length===0&&e.o_();break}r=s.batchId,Ff(t,s)}catch(s){await Gr(t,s)}Yc(t)&&Xc(t)}function Mf(n){return Te(n)&&n.O_.length<10}function Ff(n,t){n.O_.push(t);let e=ie(n);e.r_()&&e.V_&&e.m_(t.mutations)}function Yc(n){return Te(n)&&!ie(n).n_()&&n.O_.length>0}function Xc(n){ie(n).start()}async function Lf(n){ie(n).p_()}async function Bf(n){let t=ie(n);for(let e of n.O_)t.m_(e.mutations)}async function Uf(n,t,e){let r=n.O_.shift(),s=Fs.from(r,t,e);await Jc(n,()=>n.remoteSyncer.applySuccessfulWrite(s)),await ai(n)}async function qf(n,t){t&&ie(n).V_&&await async function(r,s){if(function(u){return rf(u)&&u!==R.ABORTED}(s.code)){let o=r.O_.shift();ie(r).s_(),await Jc(r,()=>r.remoteSyncer.rejectFailedWrite(o.batchId,s)),await ai(r)}}(n,t),Yc(n)&&Xc(n)}async function oc(n,t){let e=L(n);e.asyncQueue.verifyOperationInProgress(),V("RemoteStore","RemoteStore received new credentials");let r=Te(e);e.L_.add(3),await Yn(e),r&&e.q_.set("Unknown"),await e.remoteSyncer.handleCredentialChange(t),e.L_.delete(3),await oi(e)}async function jf(n,t){let e=L(n);t?(e.L_.delete(2),await oi(e)):t||(e.L_.add(2),await Yn(e),e.q_.set("Unknown"))}function tn(n){return n.K_||(n.K_=function(e,r,s){let o=L(e);return o.w_(),new wo(r,o.connection,o.authCredentials,o.appCheckCredentials,o.serializer,s)}(n.datastore,n.asyncQueue,{Eo:Vf.bind(null,n),Ro:Nf.bind(null,n),mo:kf.bind(null,n),d_:Of.bind(null,n)}),n.B_.push(async t=>{t?(n.K_.s_(),ea(n)?ta(n):n.q_.set("Unknown")):(await n.K_.stop(),Hc(n))})),n.K_}function ie(n){return n.U_||(n.U_=function(e,r,s){let o=L(e);return o.w_(),new vo(r,o.connection,o.authCredentials,o.appCheckCredentials,o.serializer,s)}(n.datastore,n.asyncQueue,{Eo:()=>Promise.resolve(),Ro:Lf.bind(null,n),mo:qf.bind(null,n),f_:Bf.bind(null,n),g_:Uf.bind(null,n)}),n.B_.push(async t=>{t?(n.U_.s_(),await ai(n)):(await n.U_.stop(),n.O_.length>0&&(V("RemoteStore",`Stopping write stream with ${n.O_.length} pending writes`),n.O_=[]))})),n.U_}var bo=class n{constructor(t,e,r,s,o){this.asyncQueue=t,this.timerId=e,this.targetTimeMs=r,this.op=s,this.removalCallback=o,this.deferred=new jt,this.then=this.deferred.promise.then.bind(this.deferred.promise),this.deferred.promise.catch(u=>{})}get promise(){return this.deferred.promise}static createAndSchedule(t,e,r,s,o){let u=Date.now()+r,l=new n(t,e,u,s,o);return l.start(r),l}start(t){this.timerHandle=setTimeout(()=>this.handleDelayElapsed(),t)}skipDelay(){return this.handleDelayElapsed()}cancel(t){this.timerHandle!==null&&(this.clearTimeout(),this.deferred.reject(new k(R.CANCELLED,"Operation cancelled"+(t?": "+t:""))))}handleDelayElapsed(){this.asyncQueue.enqueueAndForget(()=>this.timerHandle!==null?(this.clearTimeout(),this.op().then(t=>this.deferred.resolve(t))):Promise.resolve())}clearTimeout(){this.timerHandle!==null&&(this.removalCallback(this),clearTimeout(this.timerHandle),this.timerHandle=null)}};function na(n,t){if(zt("AsyncQueue",`${t}: ${n}`),Jn(n))return new k(R.UNAVAILABLE,`${t}: ${n}`);throw n}var $r=class n{constructor(t){this.comparator=t?(e,r)=>t(e,r)||O.comparator(e.key,r.key):(e,r)=>O.comparator(e.key,r.key),this.keyedMap=Pn(),this.sortedSet=new tt(this.comparator)}static emptySet(t){return new n(t.comparator)}has(t){return this.keyedMap.get(t)!=null}get(t){return this.keyedMap.get(t)}first(){return this.sortedSet.minKey()}last(){return this.sortedSet.maxKey()}isEmpty(){return this.sortedSet.isEmpty()}indexOf(t){let e=this.keyedMap.get(t);return e?this.sortedSet.indexOf(e):-1}get size(){return this.sortedSet.size}forEach(t){this.sortedSet.inorderTraversal((e,r)=>(t(e),!1))}add(t){let e=this.delete(t.key);return e.copy(e.keyedMap.insert(t.key,t),e.sortedSet.insert(t,null))}delete(t){let e=this.get(t);return e?this.copy(this.keyedMap.remove(t),this.sortedSet.remove(e)):this}isEqual(t){if(!(t instanceof n)||this.size!==t.size)return!1;let e=this.sortedSet.getIterator(),r=t.sortedSet.getIterator();for(;e.hasNext();){let s=e.getNext().key,o=r.getNext().key;if(!s.isEqual(o))return!1}return!0}toString(){let t=[];return this.forEach(e=>{t.push(e.toString())}),t.length===0?"DocumentSet ()":`DocumentSet (
  `+t.join(`  
`)+`
)`}copy(t,e){let r=new n;return r.comparator=this.comparator,r.keyedMap=t,r.sortedSet=e,r}};var Kr=class{constructor(){this.W_=new tt(O.comparator)}track(t){let e=t.doc.key,r=this.W_.get(e);r?t.type!==0&&r.type===3?this.W_=this.W_.insert(e,t):t.type===3&&r.type!==1?this.W_=this.W_.insert(e,{type:r.type,doc:t.doc}):t.type===2&&r.type===2?this.W_=this.W_.insert(e,{type:2,doc:t.doc}):t.type===2&&r.type===0?this.W_=this.W_.insert(e,{type:0,doc:t.doc}):t.type===1&&r.type===0?this.W_=this.W_.remove(e):t.type===1&&r.type===2?this.W_=this.W_.insert(e,{type:1,doc:r.doc}):t.type===0&&r.type===1?this.W_=this.W_.insert(e,{type:2,doc:t.doc}):M():this.W_=this.W_.insert(e,t)}G_(){let t=[];return this.W_.inorderTraversal((e,r)=>{t.push(r)}),t}},He=class n{constructor(t,e,r,s,o,u,l,h,f){this.query=t,this.docs=e,this.oldDocs=r,this.docChanges=s,this.mutatedKeys=o,this.fromCache=u,this.syncStateChanged=l,this.excludesMetadataChanges=h,this.hasCachedResults=f}static fromInitialDocuments(t,e,r,s,o){let u=[];return e.forEach(l=>{u.push({type:0,doc:l})}),new n(t,e,$r.emptySet(e),u,r,s,!0,!1,o)}get hasPendingWrites(){return!this.mutatedKeys.isEmpty()}isEqual(t){if(!(this.fromCache===t.fromCache&&this.hasCachedResults===t.hasCachedResults&&this.syncStateChanged===t.syncStateChanged&&this.mutatedKeys.isEqual(t.mutatedKeys)&&ri(this.query,t.query)&&this.docs.isEqual(t.docs)&&this.oldDocs.isEqual(t.oldDocs)))return!1;let e=this.docChanges,r=t.docChanges;if(e.length!==r.length)return!1;for(let s=0;s<e.length;s++)if(e[s].type!==r[s].type||!e[s].doc.isEqual(r[s].doc))return!1;return!0}};var Ao=class{constructor(){this.z_=void 0,this.j_=[]}H_(){return this.j_.some(t=>t.J_())}},So=class{constructor(){this.queries=ac(),this.onlineState="Unknown",this.Y_=new Set}terminate(){(function(e,r){let s=L(e),o=s.queries;s.queries=ac(),o.forEach((u,l)=>{for(let h of l.j_)h.onError(r)})})(this,new k(R.ABORTED,"Firestore shutting down"))}};function ac(){return new re(n=>Ac(n),ri)}async function zf(n,t){let e=L(n),r=3,s=t.query,o=e.queries.get(s);o?!o.H_()&&t.J_()&&(r=2):(o=new Ao,r=t.J_()?0:1);try{switch(r){case 0:o.z_=await e.onListen(s,!0);break;case 1:o.z_=await e.onListen(s,!1);break;case 2:await e.onFirstRemoteStoreListen(s)}}catch(u){let l=na(u,`Initialization of query '${Ve(t.query)}' failed`);return void t.onError(l)}e.queries.set(s,o),o.j_.push(t),t.Z_(e.onlineState),o.z_&&t.X_(o.z_)&&ra(e)}async function Gf(n,t){let e=L(n),r=t.query,s=3,o=e.queries.get(r);if(o){let u=o.j_.indexOf(t);u>=0&&(o.j_.splice(u,1),o.j_.length===0?s=t.J_()?0:1:!o.H_()&&t.J_()&&(s=2))}switch(s){case 0:return e.queries.delete(r),e.onUnlisten(r,!0);case 1:return e.queries.delete(r),e.onUnlisten(r,!1);case 2:return e.onLastRemoteStoreUnlisten(r);default:return}}function $f(n,t){let e=L(n),r=!1;for(let s of t){let o=s.query,u=e.queries.get(o);if(u){for(let l of u.j_)l.X_(s)&&(r=!0);u.z_=s}}r&&ra(e)}function Kf(n,t,e){let r=L(n),s=r.queries.get(t);if(s)for(let o of s.j_)o.onError(e);r.queries.delete(t)}function ra(n){n.Y_.forEach(t=>{t.next()})}var Ro,uc;(uc=Ro||(Ro={})).ea="default",uc.Cache="cache";var Po=class{constructor(t,e,r){this.query=t,this.ta=e,this.na=!1,this.ra=null,this.onlineState="Unknown",this.options=r||{}}X_(t){if(!this.options.includeMetadataChanges){let r=[];for(let s of t.docChanges)s.type!==3&&r.push(s);t=new He(t.query,t.docs,t.oldDocs,r,t.mutatedKeys,t.fromCache,t.syncStateChanged,!0,t.hasCachedResults)}let e=!1;return this.na?this.ia(t)&&(this.ta.next(t),e=!0):this.sa(t,this.onlineState)&&(this.oa(t),e=!0),this.ra=t,e}onError(t){this.ta.error(t)}Z_(t){this.onlineState=t;let e=!1;return this.ra&&!this.na&&this.sa(this.ra,t)&&(this.oa(this.ra),e=!0),e}sa(t,e){if(!t.fromCache||!this.J_())return!0;let r=e!=="Offline";return(!this.options._a||!r)&&(!t.docs.isEmpty()||t.hasCachedResults||e==="Offline")}ia(t){if(t.docChanges.length>0)return!0;let e=this.ra&&this.ra.hasPendingWrites!==t.hasPendingWrites;return!(!t.syncStateChanged&&!e)&&this.options.includeMetadataChanges===!0}oa(t){t=He.fromInitialDocuments(t.query,t.docs,t.mutatedKeys,t.fromCache,t.hasCachedResults),this.na=!0,this.ta.next(t)}J_(){return this.options.source!==Ro.Cache}};var Qr=class{constructor(t){this.key=t}},Wr=class{constructor(t){this.key=t}},xo=class{constructor(t,e){this.query=t,this.Ta=e,this.Ea=null,this.hasCachedResults=!1,this.current=!1,this.da=q(),this.mutatedKeys=q(),this.Aa=Sc(t),this.Ra=new $r(this.Aa)}get Va(){return this.Ta}ma(t,e){let r=e?e.fa:new Kr,s=e?e.Ra:this.Ra,o=e?e.mutatedKeys:this.mutatedKeys,u=s,l=!1,h=this.query.limitType==="F"&&s.size===this.query.limit?s.last():null,f=this.query.limitType==="L"&&s.size===this.query.limit?s.first():null;if(t.inorderTraversal((p,T)=>{let A=s.get(p),S=ii(this.query,T)?T:null,D=!!A&&this.mutatedKeys.has(A.key),N=!!S&&(S.hasLocalMutations||this.mutatedKeys.has(S.key)&&S.hasCommittedMutations),C=!1;A&&S?A.data.isEqual(S.data)?D!==N&&(r.track({type:3,doc:S}),C=!0):this.ga(A,S)||(r.track({type:2,doc:S}),C=!0,(h&&this.Aa(S,h)>0||f&&this.Aa(S,f)<0)&&(l=!0)):!A&&S?(r.track({type:0,doc:S}),C=!0):A&&!S&&(r.track({type:1,doc:A}),C=!0,(h||f)&&(l=!0)),C&&(S?(u=u.add(S),o=N?o.add(p):o.delete(p)):(u=u.delete(p),o=o.delete(p)))}),this.query.limit!==null)for(;u.size>this.query.limit;){let p=this.query.limitType==="F"?u.last():u.first();u=u.delete(p.key),o=o.delete(p.key),r.track({type:1,doc:p})}return{Ra:u,fa:r,ns:l,mutatedKeys:o}}ga(t,e){return t.hasLocalMutations&&e.hasCommittedMutations&&!e.hasLocalMutations}applyChanges(t,e,r,s){let o=this.Ra;this.Ra=t.Ra,this.mutatedKeys=t.mutatedKeys;let u=t.fa.G_();u.sort((p,T)=>function(S,D){let N=C=>{switch(C){case 0:return 1;case 2:case 3:return 2;case 1:return 0;default:return M()}};return N(S)-N(D)}(p.type,T.type)||this.Aa(p.doc,T.doc)),this.pa(r),s=s!=null&&s;let l=e&&!s?this.ya():[],h=this.da.size===0&&this.current&&!s?1:0,f=h!==this.Ea;return this.Ea=h,u.length!==0||f?{snapshot:new He(this.query,t.Ra,o,u,t.mutatedKeys,h===0,f,!1,!!r&&r.resumeToken.approximateByteSize()>0),wa:l}:{wa:l}}Z_(t){return this.current&&t==="Offline"?(this.current=!1,this.applyChanges({Ra:this.Ra,fa:new Kr,mutatedKeys:this.mutatedKeys,ns:!1},!1)):{wa:[]}}Sa(t){return!this.Ta.has(t)&&!!this.Ra.has(t)&&!this.Ra.get(t).hasLocalMutations}pa(t){t&&(t.addedDocuments.forEach(e=>this.Ta=this.Ta.add(e)),t.modifiedDocuments.forEach(e=>{}),t.removedDocuments.forEach(e=>this.Ta=this.Ta.delete(e)),this.current=t.current)}ya(){if(!this.current)return[];let t=this.da;this.da=q(),this.Ra.forEach(r=>{this.Sa(r.key)&&(this.da=this.da.add(r.key))});let e=[];return t.forEach(r=>{this.da.has(r)||e.push(new Wr(r))}),this.da.forEach(r=>{t.has(r)||e.push(new Qr(r))}),e}ba(t){this.Ta=t.Ts,this.da=q();let e=this.ma(t.documents);return this.applyChanges(e,!0)}Da(){return He.fromInitialDocuments(this.query,this.Ra,this.mutatedKeys,this.Ea===0,this.hasCachedResults)}},Co=class{constructor(t,e,r){this.query=t,this.targetId=e,this.view=r}},Do=class{constructor(t){this.key=t,this.va=!1}},Vo=class{constructor(t,e,r,s,o,u){this.localStore=t,this.remoteStore=e,this.eventManager=r,this.sharedClientState=s,this.currentUser=o,this.maxConcurrentLimboResolutions=u,this.Ca={},this.Fa=new re(l=>Ac(l),ri),this.Ma=new Map,this.xa=new Set,this.Oa=new tt(O.comparator),this.Na=new Map,this.La=new Un,this.Ba={},this.ka=new Map,this.qa=Bn.kn(),this.onlineState="Unknown",this.Qa=void 0}get isPrimaryClient(){return this.Qa===!0}};async function Qf(n,t,e=!0){let r=il(n),s,o=r.Fa.get(t);return o?(r.sharedClientState.addLocalQueryTarget(o.targetId),s=o.view.Da()):s=await Zc(r,t,e,!0),s}async function Wf(n,t){let e=il(n);await Zc(e,t,!0,!1)}async function Zc(n,t,e,r){let s=await xf(n.localStore,Dt(t)),o=s.targetId,u=n.sharedClientState.addLocalQueryTarget(o,e),l;return r&&(l=await Hf(n,t,o,u==="current",s.resumeToken)),n.isPrimaryClient&&e&&Qc(n.remoteStore,s),l}async function Hf(n,t,e,r,s){n.Ka=(T,A,S)=>async function(N,C,U,j){let F=C.view.ma(U);F.ns&&(F=await sc(N.localStore,C.query,!1).then(({documents:w})=>C.view.ma(w,F)));let K=j&&j.targetChanges.get(C.targetId),et=j&&j.targetMismatches.get(C.targetId)!=null,$=C.view.applyChanges(F,N.isPrimaryClient,K,et);return lc(N,C.targetId,$.wa),$.snapshot}(n,T,A,S);let o=await sc(n.localStore,t,!0),u=new xo(t,o.Ts),l=u.ma(o.documents),h=Fn.createSynthesizedTargetChangeForCurrentChange(e,r&&n.onlineState!=="Offline",s),f=u.applyChanges(l,n.isPrimaryClient,h);lc(n,e,f.wa);let p=new Co(t,e,u);return n.Fa.set(t,p),n.Ma.has(e)?n.Ma.get(e).push(t):n.Ma.set(e,[t]),f.snapshot}async function Jf(n,t,e){let r=L(n),s=r.Fa.get(t),o=r.Ma.get(s.targetId);if(o.length>1)return r.Ma.set(s.targetId,o.filter(u=>!ri(u,t))),void r.Fa.delete(t);r.isPrimaryClient?(r.sharedClientState.removeLocalQueryTarget(s.targetId),r.sharedClientState.isActiveQueryTarget(s.targetId)||await mo(r.localStore,s.targetId,!1).then(()=>{r.sharedClientState.clearQueryState(s.targetId),e&&Xo(r.remoteStore,s.targetId),No(r,s.targetId)}).catch(Hn)):(No(r,s.targetId),await mo(r.localStore,s.targetId,!0))}async function Yf(n,t){let e=L(n),r=e.Fa.get(t),s=e.Ma.get(r.targetId);e.isPrimaryClient&&s.length===1&&(e.sharedClientState.removeLocalQueryTarget(r.targetId),Xo(e.remoteStore,r.targetId))}async function Xf(n,t,e){let r=sm(n);try{let s=await function(u,l){let h=L(u),f=lt.now(),p=l.reduce((S,D)=>S.add(D.key),q()),T,A;return h.persistence.runTransaction("Locally write mutations","readwrite",S=>{let D=$t(),N=q();return h.cs.getEntries(S,p).next(C=>{D=C,D.forEach((U,j)=>{j.isValidDocument()||(N=N.add(U))})}).next(()=>h.localDocuments.getOverlayedDocuments(S,D)).next(C=>{T=C;let U=[];for(let j of l){let F=nf(j,T.get(j.key).overlayedDocument);F!=null&&U.push(new Kt(j.key,F,wc(F.value.mapValue),pe.exists(!0)))}return h.mutationQueue.addMutationBatch(S,f,U,l)}).next(C=>{A=C;let U=C.applyToLocalDocumentSet(T,N);return h.documentOverlayCache.saveOverlays(S,C.batchId,U)})}).then(()=>({batchId:A.batchId,changes:Pc(T)}))}(r.localStore,t);r.sharedClientState.addPendingMutation(s.batchId),function(u,l,h){let f=u.Ba[u.currentUser.toKey()];f||(f=new tt(W)),f=f.insert(l,h),u.Ba[u.currentUser.toKey()]=f}(r,s.batchId,e),await Xn(r,s.changes),await ai(r.remoteStore)}catch(s){let o=na(s,"Failed to persist write");e.reject(o)}}async function tl(n,t){let e=L(n);try{let r=await Sf(e.localStore,t);t.targetChanges.forEach((s,o)=>{let u=e.Na.get(o);u&&(H(s.addedDocuments.size+s.modifiedDocuments.size+s.removedDocuments.size<=1),s.addedDocuments.size>0?u.va=!0:s.modifiedDocuments.size>0?H(u.va):s.removedDocuments.size>0&&(H(u.va),u.va=!1))}),await Xn(e,r,t)}catch(r){await Hn(r)}}function cc(n,t,e){let r=L(n);if(r.isPrimaryClient&&e===0||!r.isPrimaryClient&&e===1){let s=[];r.Fa.forEach((o,u)=>{let l=u.view.Z_(t);l.snapshot&&s.push(l.snapshot)}),function(u,l){let h=L(u);h.onlineState=l;let f=!1;h.queries.forEach((p,T)=>{for(let A of T.j_)A.Z_(l)&&(f=!0)}),f&&ra(h)}(r.eventManager,t),s.length&&r.Ca.d_(s),r.onlineState=t,r.isPrimaryClient&&r.sharedClientState.setOnlineState(t)}}async function Zf(n,t,e){let r=L(n);r.sharedClientState.updateQueryState(t,"rejected",e);let s=r.Na.get(t),o=s&&s.key;if(o){let u=new tt(O.comparator);u=u.insert(o,St.newNoDocument(o,B.min()));let l=q().add(o),h=new kr(B.min(),new Map,new tt(W),u,l);await tl(r,h),r.Oa=r.Oa.remove(o),r.Na.delete(t),ia(r)}else await mo(r.localStore,t,!1).then(()=>No(r,t,e)).catch(Hn)}async function tm(n,t){let e=L(n),r=t.batch.batchId;try{let s=await Af(e.localStore,t);nl(e,r,null),el(e,r),e.sharedClientState.updateMutationState(r,"acknowledged"),await Xn(e,s)}catch(s){await Hn(s)}}async function em(n,t,e){let r=L(n);try{let s=await function(u,l){let h=L(u);return h.persistence.runTransaction("Reject batch","readwrite-primary",f=>{let p;return h.mutationQueue.lookupMutationBatch(f,l).next(T=>(H(T!==null),p=T.keys(),h.mutationQueue.removeMutationBatch(f,T))).next(()=>h.mutationQueue.performConsistencyCheck(f)).next(()=>h.documentOverlayCache.removeOverlaysForBatchId(f,p,l)).next(()=>h.localDocuments.recalculateAndSaveOverlaysForDocumentKeys(f,p)).next(()=>h.localDocuments.getDocuments(f,p))})}(r.localStore,t);nl(r,t,e),el(r,t),r.sharedClientState.updateMutationState(t,"rejected",e),await Xn(r,s)}catch(s){await Hn(s)}}function el(n,t){(n.ka.get(t)||[]).forEach(e=>{e.resolve()}),n.ka.delete(t)}function nl(n,t,e){let r=L(n),s=r.Ba[r.currentUser.toKey()];if(s){let o=s.get(t);o&&(e?o.reject(e):o.resolve(),s=s.remove(t)),r.Ba[r.currentUser.toKey()]=s}}function No(n,t,e=null){n.sharedClientState.removeLocalQueryTarget(t);for(let r of n.Ma.get(t))n.Fa.delete(r),e&&n.Ca.$a(r,e);n.Ma.delete(t),n.isPrimaryClient&&n.La.gr(t).forEach(r=>{n.La.containsKey(r)||rl(n,r)})}function rl(n,t){n.xa.delete(t.path.canonicalString());let e=n.Oa.get(t);e!==null&&(Xo(n.remoteStore,e),n.Oa=n.Oa.remove(t),n.Na.delete(e),ia(n))}function lc(n,t,e){for(let r of e)r instanceof Qr?(n.La.addReference(r.key,t),nm(n,r)):r instanceof Wr?(V("SyncEngine","Document no longer in limbo: "+r.key),n.La.removeReference(r.key,t),n.La.containsKey(r.key)||rl(n,r.key)):M()}function nm(n,t){let e=t.key,r=e.path.canonicalString();n.Oa.get(e)||n.xa.has(r)||(V("SyncEngine","New document in limbo: "+e),n.xa.add(r),ia(n))}function ia(n){for(;n.xa.size>0&&n.Oa.size<n.maxConcurrentLimboResolutions;){let t=n.xa.values().next().value;n.xa.delete(t);let e=new O(it.fromString(t)),r=n.qa.next();n.Na.set(r,new Do(e)),n.Oa=n.Oa.insert(e,r),Qc(n.remoteStore,new Ln(Dt(Ho(e.path)),r,"TargetPurposeLimboResolution",Nn.oe))}}async function Xn(n,t,e){let r=L(n),s=[],o=[],u=[];r.Fa.isEmpty()||(r.Fa.forEach((l,h)=>{u.push(r.Ka(h,t,e).then(f=>{var p;if((f||e)&&r.isPrimaryClient){let T=f?!f.fromCache:(p=e==null?void 0:e.targetChanges.get(h.targetId))===null||p===void 0?void 0:p.current;r.sharedClientState.updateQueryState(h.targetId,T?"current":"not-current")}if(f){s.push(f);let T=co.Wi(h.targetId,f);o.push(T)}}))}),await Promise.all(u),r.Ca.d_(s),await async function(h,f){let p=L(h);try{await p.persistence.runTransaction("notifyLocalViewChanges","readwrite",T=>P.forEach(f,A=>P.forEach(A.$i,S=>p.persistence.referenceDelegate.addReference(T,A.targetId,S)).next(()=>P.forEach(A.Ui,S=>p.persistence.referenceDelegate.removeReference(T,A.targetId,S)))))}catch(T){if(!Jn(T))throw T;V("LocalStore","Failed to update sequence numbers: "+T)}for(let T of f){let A=T.targetId;if(!T.fromCache){let S=p.os.get(A),D=S.snapshotVersion,N=S.withLastLimboFreeSnapshotVersion(D);p.os=p.os.insert(A,N)}}}(r.localStore,o))}async function rm(n,t){let e=L(n);if(!e.currentUser.isEqual(t)){V("SyncEngine","User change. New user:",t.toKey());let r=await $c(e.localStore,t);e.currentUser=t,function(o,u){o.ka.forEach(l=>{l.forEach(h=>{h.reject(new k(R.CANCELLED,u))})}),o.ka.clear()}(e,"'waitForPendingWrites' promise is rejected due to a user change."),e.sharedClientState.handleUserChange(t,r.removedBatchIds,r.addedBatchIds),await Xn(e,r.hs)}}function im(n,t){let e=L(n),r=e.Na.get(t);if(r&&r.va)return q().add(r.key);{let s=q(),o=e.Ma.get(t);if(!o)return s;for(let u of o){let l=e.Fa.get(u);s=s.unionWith(l.view.Va)}return s}}function il(n){let t=L(n);return t.remoteStore.remoteSyncer.applyRemoteEvent=tl.bind(null,t),t.remoteStore.remoteSyncer.getRemoteKeysForTarget=im.bind(null,t),t.remoteStore.remoteSyncer.rejectListen=Zf.bind(null,t),t.Ca.d_=$f.bind(null,t.eventManager),t.Ca.$a=Kf.bind(null,t.eventManager),t}function sm(n){let t=L(n);return t.remoteStore.remoteSyncer.applySuccessfulWrite=tm.bind(null,t),t.remoteStore.remoteSyncer.rejectFailedWrite=em.bind(null,t),t}var Je=class{constructor(){this.kind="memory",this.synchronizeTabs=!1}async initialize(t){this.serializer=si(t.databaseInfo.databaseId),this.sharedClientState=this.Wa(t),this.persistence=this.Ga(t),await this.persistence.start(),this.localStore=this.za(t),this.gcScheduler=this.ja(t,this.localStore),this.indexBackfillerScheduler=this.Ha(t,this.localStore)}ja(t,e){return null}Ha(t,e){return null}za(t){return bf(this.persistence,new ho,t.initialUser,this.serializer)}Ga(t){return new oo(uo.Zr,this.serializer)}Wa(t){return new po}async terminate(){var t,e;(t=this.gcScheduler)===null||t===void 0||t.stop(),(e=this.indexBackfillerScheduler)===null||e===void 0||e.stop(),this.sharedClientState.shutdown(),await this.persistence.shutdown()}};Je.provider={build:()=>new Je};var qn=class{async initialize(t,e){this.localStore||(this.localStore=t.localStore,this.sharedClientState=t.sharedClientState,this.datastore=this.createDatastore(e),this.remoteStore=this.createRemoteStore(e),this.eventManager=this.createEventManager(e),this.syncEngine=this.createSyncEngine(e,!t.synchronizeTabs),this.sharedClientState.onlineStateHandler=r=>cc(this.syncEngine,r,1),this.remoteStore.remoteSyncer.handleCredentialChange=rm.bind(null,this.syncEngine),await jf(this.remoteStore,this.syncEngine.isPrimaryClient))}createEventManager(t){return function(){return new So}()}createDatastore(t){let e=si(t.databaseInfo.databaseId),r=function(o){return new _o(o)}(t.databaseInfo);return function(o,u,l,h){return new Eo(o,u,l,h)}(t.authCredentials,t.appCheckCredentials,r,e)}createRemoteStore(t){return function(r,s,o,u,l){return new To(r,s,o,u,l)}(this.localStore,this.datastore,t.asyncQueue,e=>cc(this.syncEngine,e,0),function(){return qr.D()?new qr:new go}())}createSyncEngine(t,e){return function(s,o,u,l,h,f,p){let T=new Vo(s,o,u,l,h,f);return p&&(T.Qa=!0),T}(this.localStore,this.remoteStore,this.eventManager,this.sharedClientState,t.initialUser,t.maxConcurrentLimboResolutions,e)}async terminate(){var t,e;await async function(s){let o=L(s);V("RemoteStore","RemoteStore shutting down."),o.L_.add(5),await Yn(o),o.k_.shutdown(),o.q_.set("Unknown")}(this.remoteStore),(t=this.datastore)===null||t===void 0||t.terminate(),(e=this.eventManager)===null||e===void 0||e.terminate()}};qn.provider={build:()=>new qn};var ko=class{constructor(t){this.observer=t,this.muted=!1}next(t){this.muted||this.observer.next&&this.Ya(this.observer.next,t)}error(t){this.muted||(this.observer.error?this.Ya(this.observer.error,t):zt("Uncaught Error in snapshot listener:",t.toString()))}Za(){this.muted=!0}Ya(t,e){setTimeout(()=>{this.muted||t(e)},0)}};var Oo=class{constructor(t,e,r,s,o){this.authCredentials=t,this.appCheckCredentials=e,this.asyncQueue=r,this.databaseInfo=s,this.user=at.UNAUTHENTICATED,this.clientId=Rr.newId(),this.authCredentialListener=()=>Promise.resolve(),this.appCheckCredentialListener=()=>Promise.resolve(),this._uninitializedComponentsProvider=o,this.authCredentials.start(r,async u=>{V("FirestoreClient","Received user=",u.uid),await this.authCredentialListener(u),this.user=u}),this.appCheckCredentials.start(r,u=>(V("FirestoreClient","Received new app check token=",u),this.appCheckCredentialListener(u,this.user)))}get configuration(){return{asyncQueue:this.asyncQueue,databaseInfo:this.databaseInfo,clientId:this.clientId,authCredentials:this.authCredentials,appCheckCredentials:this.appCheckCredentials,initialUser:this.user,maxConcurrentLimboResolutions:100}}setCredentialChangeListener(t){this.authCredentialListener=t}setAppCheckTokenChangeListener(t){this.appCheckCredentialListener=t}terminate(){this.asyncQueue.enterRestrictedMode();let t=new jt;return this.asyncQueue.enqueueAndForgetEvenWhileRestricted(async()=>{try{this._onlineComponents&&await this._onlineComponents.terminate(),this._offlineComponents&&await this._offlineComponents.terminate(),this.authCredentials.shutdown(),this.appCheckCredentials.shutdown(),t.resolve()}catch(e){let r=na(e,"Failed to shutdown persistence");t.reject(r)}}),t.promise}};async function cs(n,t){n.asyncQueue.verifyOperationInProgress(),V("FirestoreClient","Initializing OfflineComponentProvider");let e=n.configuration;await t.initialize(e);let r=e.initialUser;n.setCredentialChangeListener(async s=>{r.isEqual(s)||(await $c(t.localStore,s),r=s)}),t.persistence.setDatabaseDeletedListener(()=>n.terminate()),n._offlineComponents=t}async function hc(n,t){n.asyncQueue.verifyOperationInProgress();let e=await om(n);V("FirestoreClient","Initializing OnlineComponentProvider"),await t.initialize(e,n.configuration),n.setCredentialChangeListener(r=>oc(t.remoteStore,r)),n.setAppCheckTokenChangeListener((r,s)=>oc(t.remoteStore,s)),n._onlineComponents=t}async function om(n){if(!n._offlineComponents)if(n._uninitializedComponentsProvider){V("FirestoreClient","Using user provided OfflineComponentProvider");try{await cs(n,n._uninitializedComponentsProvider._offline)}catch(t){let e=t;if(!function(s){return s.name==="FirebaseError"?s.code===R.FAILED_PRECONDITION||s.code===R.UNIMPLEMENTED:!(typeof DOMException!="undefined"&&s instanceof DOMException)||s.code===22||s.code===20||s.code===11}(e))throw e;Be("Error using user provided cache. Falling back to memory cache: "+e),await cs(n,new Je)}}else V("FirestoreClient","Using default OfflineComponentProvider"),await cs(n,new Je);return n._offlineComponents}async function sl(n){return n._onlineComponents||(n._uninitializedComponentsProvider?(V("FirestoreClient","Using user provided OnlineComponentProvider"),await hc(n,n._uninitializedComponentsProvider._online)):(V("FirestoreClient","Using default OnlineComponentProvider"),await hc(n,new qn))),n._onlineComponents}function am(n){return sl(n).then(t=>t.syncEngine)}async function dc(n){let t=await sl(n),e=t.eventManager;return e.onListen=Qf.bind(null,t.syncEngine),e.onUnlisten=Jf.bind(null,t.syncEngine),e.onFirstRemoteStoreListen=Wf.bind(null,t.syncEngine),e.onLastRemoteStoreUnlisten=Yf.bind(null,t.syncEngine),e}function ol(n){let t={};return n.timeoutSeconds!==void 0&&(t.timeoutSeconds=n.timeoutSeconds),t}var fc=new Map;function um(n,t,e){if(!e)throw new k(R.INVALID_ARGUMENT,`Function ${n}() cannot be called with an empty ${t}.`)}function cm(n,t,e,r){if(t===!0&&r===!0)throw new k(R.INVALID_ARGUMENT,`${n} and ${e} cannot be used together.`)}function mc(n){if(!O.isDocumentKey(n))throw new k(R.INVALID_ARGUMENT,`Invalid document reference. Document references must have an even number of segments, but ${n} has ${n.length}.`)}function sa(n){if(n===void 0)return"undefined";if(n===null)return"null";if(typeof n=="string")return n.length>20&&(n=`${n.substring(0,20)}...`),JSON.stringify(n);if(typeof n=="number"||typeof n=="boolean")return""+n;if(typeof n=="object"){if(n instanceof Array)return"an array";{let t=function(r){return r.constructor?r.constructor.name:null}(n);return t?`a custom ${t} object`:"an object"}}return typeof n=="function"?"a function":M()}function Fe(n,t){if("_delegate"in n&&(n=n._delegate),!(n instanceof t)){if(t.name===n.constructor.name)throw new k(R.INVALID_ARGUMENT,"Type does not match the expected instance. Did you pass a reference from a different Firestore SDK?");{let e=sa(n);throw new k(R.INVALID_ARGUMENT,`Expected type '${t.name}', but it was: ${e}`)}}return n}var Hr=class{constructor(t){var e,r;if(t.host===void 0){if(t.ssl!==void 0)throw new k(R.INVALID_ARGUMENT,"Can't provide ssl option if host option is not set");this.host="firestore.googleapis.com",this.ssl=!0}else this.host=t.host,this.ssl=(e=t.ssl)===null||e===void 0||e;if(this.credentials=t.credentials,this.ignoreUndefinedProperties=!!t.ignoreUndefinedProperties,this.localCache=t.localCache,t.cacheSizeBytes===void 0)this.cacheSizeBytes=41943040;else{if(t.cacheSizeBytes!==-1&&t.cacheSizeBytes<1048576)throw new k(R.INVALID_ARGUMENT,"cacheSizeBytes must be at least 1048576");this.cacheSizeBytes=t.cacheSizeBytes}cm("experimentalForceLongPolling",t.experimentalForceLongPolling,"experimentalAutoDetectLongPolling",t.experimentalAutoDetectLongPolling),this.experimentalForceLongPolling=!!t.experimentalForceLongPolling,this.experimentalForceLongPolling?this.experimentalAutoDetectLongPolling=!1:t.experimentalAutoDetectLongPolling===void 0?this.experimentalAutoDetectLongPolling=!0:this.experimentalAutoDetectLongPolling=!!t.experimentalAutoDetectLongPolling,this.experimentalLongPollingOptions=ol((r=t.experimentalLongPollingOptions)!==null&&r!==void 0?r:{}),function(o){if(o.timeoutSeconds!==void 0){if(isNaN(o.timeoutSeconds))throw new k(R.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (must not be NaN)`);if(o.timeoutSeconds<5)throw new k(R.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (minimum allowed value is 5)`);if(o.timeoutSeconds>30)throw new k(R.INVALID_ARGUMENT,`invalid long polling timeout: ${o.timeoutSeconds} (maximum allowed value is 30)`)}}(this.experimentalLongPollingOptions),this.useFetchStreams=!!t.useFetchStreams}isEqual(t){return this.host===t.host&&this.ssl===t.ssl&&this.credentials===t.credentials&&this.cacheSizeBytes===t.cacheSizeBytes&&this.experimentalForceLongPolling===t.experimentalForceLongPolling&&this.experimentalAutoDetectLongPolling===t.experimentalAutoDetectLongPolling&&function(r,s){return r.timeoutSeconds===s.timeoutSeconds}(this.experimentalLongPollingOptions,t.experimentalLongPollingOptions)&&this.ignoreUndefinedProperties===t.ignoreUndefinedProperties&&this.useFetchStreams===t.useFetchStreams}},jn=class{constructor(t,e,r,s){this._authCredentials=t,this._appCheckCredentials=e,this._databaseId=r,this._app=s,this.type="firestore-lite",this._persistenceKey="(lite)",this._settings=new Hr({}),this._settingsFrozen=!1,this._terminateTask="notTerminated"}get app(){if(!this._app)throw new k(R.FAILED_PRECONDITION,"Firestore was not initialized using the Firebase SDK. 'app' is not available");return this._app}get _initialized(){return this._settingsFrozen}get _terminated(){return this._terminateTask!=="notTerminated"}_setSettings(t){if(this._settingsFrozen)throw new k(R.FAILED_PRECONDITION,"Firestore has already been started and its settings can no longer be changed. You can only modify settings before calling any other methods on a Firestore object.");this._settings=new Hr(t),t.credentials!==void 0&&(this._authCredentials=function(r){if(!r)return new ls;switch(r.type){case"firstParty":return new ms(r.sessionIndex||"0",r.iamToken||null,r.authTokenFactory||null);case"provider":return r.client;default:throw new k(R.INVALID_ARGUMENT,"makeAuthCredentialsProvider failed due to invalid credential type")}}(t.credentials))}_getSettings(){return this._settings}_freezeSettings(){return this._settingsFrozen=!0,this._settings}_delete(){return this._terminateTask==="notTerminated"&&(this._terminateTask=this._terminate()),this._terminateTask}async _restart(){this._terminateTask==="notTerminated"?await this._terminate():this._terminateTask="notTerminated"}toJSON(){return{app:this._app,databaseId:this._databaseId,settings:this._settings}}_terminate(){return function(e){let r=fc.get(e);r&&(V("ComponentProvider","Removing Datastore"),fc.delete(e),r.terminate())}(this),Promise.resolve()}};function lm(n,t,e,r={}){var s;let o=(n=Fe(n,jn))._getSettings(),u=`${t}:${e}`;if(o.host!=="firestore.googleapis.com"&&o.host!==u&&Be("Host has been set in both settings() and connectFirestoreEmulator(), emulator host will be used."),n._setSettings(Object.assign(Object.assign({},o),{host:u,ssl:!1})),r.mockUserToken){let l,h;if(typeof r.mockUserToken=="string")l=r.mockUserToken,h=at.MOCK_USER;else{l=gu(r.mockUserToken,(s=n._app)===null||s===void 0?void 0:s.options.projectId);let f=r.mockUserToken.sub||r.mockUserToken.user_id;if(!f)throw new k(R.INVALID_ARGUMENT,"mockUserToken must contain 'sub' or 'user_id' field!");h=new at(f)}n._authCredentials=new hs(new Sr(l,h))}}var Jr=class n{constructor(t,e,r){this.converter=e,this._query=r,this.type="query",this.firestore=t}withConverter(t){return new n(this.firestore,t,this._query)}},Tt=class n{constructor(t,e,r){this.converter=e,this._key=r,this.type="document",this.firestore=t}get _path(){return this._key.path}get id(){return this._key.path.lastSegment()}get path(){return this._key.path.canonicalString()}get parent(){return new zn(this.firestore,this.converter,this._key.path.popLast())}withConverter(t){return new n(this.firestore,t,this._key)}},zn=class n extends Jr{constructor(t,e,r){super(t,e,Ho(r)),this._path=r,this.type="collection"}get id(){return this._query.path.lastSegment()}get path(){return this._query.path.canonicalString()}get parent(){let t=this._path.popLast();return t.isEmpty()?null:new Tt(this.firestore,null,new O(t))}withConverter(t){return new n(this.firestore,t,this._path)}};function oa(n,t,...e){if(n=xe(n),arguments.length===1&&(t=Rr.newId()),um("doc","path",t),n instanceof jn){let r=it.fromString(t,...e);return mc(r),new Tt(n,null,new O(r))}{if(!(n instanceof Tt||n instanceof zn))throw new k(R.INVALID_ARGUMENT,"Expected first argument to collection() to be a CollectionReference, a DocumentReference or FirebaseFirestore");let r=n._path.child(it.fromString(t,...e));return mc(r),new Tt(n.firestore,n instanceof zn?n.converter:null,new O(r))}}var Yr=class{constructor(t=Promise.resolve()){this.Pu=[],this.Iu=!1,this.Tu=[],this.Eu=null,this.du=!1,this.Au=!1,this.Ru=[],this.t_=new jr(this,"async_queue_retry"),this.Vu=()=>{let r=us();r&&V("AsyncQueue","Visibility state changed to "+r.visibilityState),this.t_.jo()},this.mu=t;let e=us();e&&typeof e.addEventListener=="function"&&e.addEventListener("visibilitychange",this.Vu)}get isShuttingDown(){return this.Iu}enqueueAndForget(t){this.enqueue(t)}enqueueAndForgetEvenWhileRestricted(t){this.fu(),this.gu(t)}enterRestrictedMode(t){if(!this.Iu){this.Iu=!0,this.Au=t||!1;let e=us();e&&typeof e.removeEventListener=="function"&&e.removeEventListener("visibilitychange",this.Vu)}}enqueue(t){if(this.fu(),this.Iu)return new Promise(()=>{});let e=new jt;return this.gu(()=>this.Iu&&this.Au?Promise.resolve():(t().then(e.resolve,e.reject),e.promise)).then(()=>e.promise)}enqueueRetryable(t){this.enqueueAndForget(()=>(this.Pu.push(t),this.pu()))}async pu(){if(this.Pu.length!==0){try{await this.Pu[0](),this.Pu.shift(),this.t_.reset()}catch(t){if(!Jn(t))throw t;V("AsyncQueue","Operation failed with retryable error: "+t)}this.Pu.length>0&&this.t_.Go(()=>this.pu())}}gu(t){let e=this.mu.then(()=>(this.du=!0,t().catch(r=>{this.Eu=r,this.du=!1;let s=function(u){let l=u.message||"";return u.stack&&(l=u.stack.includes(u.message)?u.stack:u.message+`
`+u.stack),l}(r);throw zt("INTERNAL UNHANDLED ERROR: ",s),r}).then(r=>(this.du=!1,r))));return this.mu=e,e}enqueueAfterDelay(t,e,r){this.fu(),this.Ru.indexOf(t)>-1&&(e=0);let s=bo.createAndSchedule(this,t,e,r,o=>this.yu(o));return this.Tu.push(s),s}fu(){this.Eu&&M()}verifyOperationInProgress(){}async wu(){let t;do t=this.mu,await t;while(t!==this.mu)}Su(t){for(let e of this.Tu)if(e.timerId===t)return!0;return!1}bu(t){return this.wu().then(()=>{this.Tu.sort((e,r)=>e.targetTimeMs-r.targetTimeMs);for(let e of this.Tu)if(e.skipDelay(),t!=="all"&&e.timerId===t)break;return this.wu()})}Du(t){this.Ru.push(t)}yu(t){let e=this.Tu.indexOf(t);this.Tu.splice(e,1)}};function pc(n){return function(e,r){if(typeof e!="object"||e===null)return!1;let s=e;for(let o of r)if(o in s&&typeof s[o]=="function")return!0;return!1}(n,["next","error","complete"])}var Ye=class extends jn{constructor(t,e,r,s){super(t,e,r,s),this.type="firestore",this._queue=new Yr,this._persistenceKey=(s==null?void 0:s.name)||"[DEFAULT]"}async _terminate(){if(this._firestoreClient){let t=this._firestoreClient.terminate();this._queue=new Yr(t),this._firestoreClient=void 0,await t}}};function al(n,t){let e=typeof n=="object"?n:ku(),r=typeof n=="string"?n:t||"(default)",s=Vu(e,"firestore").getImmediate({identifier:r});if(!s._initialized){let o=pu("firestore");o&&lm(s,...o)}return s}function ul(n){if(n._terminated)throw new k(R.FAILED_PRECONDITION,"The client has already been terminated.");return n._firestoreClient||hm(n),n._firestoreClient}function hm(n){var t,e,r;let s=n._freezeSettings(),o=function(l,h,f,p){return new ws(l,h,f,p.host,p.ssl,p.experimentalForceLongPolling,p.experimentalAutoDetectLongPolling,ol(p.experimentalLongPollingOptions),p.useFetchStreams)}(n._databaseId,((t=n._app)===null||t===void 0?void 0:t.options.appId)||"",n._persistenceKey,s);n._componentsProvider||!((e=s.localCache)===null||e===void 0)&&e._offlineComponentProvider&&(!((r=s.localCache)===null||r===void 0)&&r._onlineComponentProvider)&&(n._componentsProvider={_offline:s.localCache._offlineComponentProvider,_online:s.localCache._onlineComponentProvider}),n._firestoreClient=new Oo(n._authCredentials,n._appCheckCredentials,n._queue,o,n._componentsProvider&&function(l){let h=l==null?void 0:l._online.build();return{_offline:l==null?void 0:l._offline.build(h),_online:h}}(n._componentsProvider))}var Gn=class n{constructor(t){this._byteString=t}static fromBase64String(t){try{return new n(_t.fromBase64String(t))}catch(e){throw new k(R.INVALID_ARGUMENT,"Failed to construct data from Base64 string: "+e)}}static fromUint8Array(t){return new n(_t.fromUint8Array(t))}toBase64(){return this._byteString.toBase64()}toUint8Array(){return this._byteString.toUint8Array()}toString(){return"Bytes(base64: "+this.toBase64()+")"}isEqual(t){return this._byteString.isEqual(t._byteString)}};var $n=class{constructor(...t){for(let e=0;e<t.length;++e)if(t[e].length===0)throw new k(R.INVALID_ARGUMENT,"Invalid field name at argument $(i + 1). Field names must not be empty.");this._internalPath=new It(t)}isEqual(t){return this._internalPath.isEqual(t._internalPath)}};var Kn=class{constructor(t){this._methodName=t}};var Qn=class{constructor(t,e){if(!isFinite(t)||t<-90||t>90)throw new k(R.INVALID_ARGUMENT,"Latitude must be a number between -90 and 90, but was: "+t);if(!isFinite(e)||e<-180||e>180)throw new k(R.INVALID_ARGUMENT,"Longitude must be a number between -180 and 180, but was: "+e);this._lat=t,this._long=e}get latitude(){return this._lat}get longitude(){return this._long}isEqual(t){return this._lat===t._lat&&this._long===t._long}toJSON(){return{latitude:this._lat,longitude:this._long}}_compareTo(t){return W(this._lat,t._lat)||W(this._long,t._long)}};var Wn=class{constructor(t){this._values=(t||[]).map(e=>e)}toArray(){return this._values.map(t=>t)}isEqual(t){return function(r,s){if(r.length!==s.length)return!1;for(let o=0;o<r.length;++o)if(r[o]!==s[o])return!1;return!0}(this._values,t._values)}};var dm=/^__.*__$/,Mo=class{constructor(t,e,r){this.data=t,this.fieldMask=e,this.fieldTransforms=r}toMutation(t,e){return this.fieldMask!==null?new Kt(t,this.data,this.fieldMask,e,this.fieldTransforms):new Ie(t,this.data,e,this.fieldTransforms)}};function cl(n){switch(n){case 0:case 2:case 1:return!0;case 3:case 4:return!1;default:throw M()}}var Fo=class n{constructor(t,e,r,s,o,u){this.settings=t,this.databaseId=e,this.serializer=r,this.ignoreUndefinedProperties=s,o===void 0&&this.vu(),this.fieldTransforms=o||[],this.fieldMask=u||[]}get path(){return this.settings.path}get Cu(){return this.settings.Cu}Fu(t){return new n(Object.assign(Object.assign({},this.settings),t),this.databaseId,this.serializer,this.ignoreUndefinedProperties,this.fieldTransforms,this.fieldMask)}Mu(t){var e;let r=(e=this.path)===null||e===void 0?void 0:e.child(t),s=this.Fu({path:r,xu:!1});return s.Ou(t),s}Nu(t){var e;let r=(e=this.path)===null||e===void 0?void 0:e.child(t),s=this.Fu({path:r,xu:!1});return s.vu(),s}Lu(t){return this.Fu({path:void 0,xu:!0})}Bu(t){return Xr(t,this.settings.methodName,this.settings.ku||!1,this.path,this.settings.qu)}contains(t){return this.fieldMask.find(e=>t.isPrefixOf(e))!==void 0||this.fieldTransforms.find(e=>t.isPrefixOf(e.field))!==void 0}vu(){if(this.path)for(let t=0;t<this.path.length;t++)this.Ou(this.path.get(t))}Ou(t){if(t.length===0)throw this.Bu("Document fields must not be empty");if(cl(this.Cu)&&dm.test(t))throw this.Bu('Document fields cannot begin and end with "__"')}},Lo=class{constructor(t,e,r){this.databaseId=t,this.ignoreUndefinedProperties=e,this.serializer=r||si(t)}Qu(t,e,r,s=!1){return new Fo({Cu:t,methodName:e,qu:r,path:It.emptyPath(),xu:!1,ku:s},this.databaseId,this.serializer,this.ignoreUndefinedProperties)}};function fm(n){let t=n._freezeSettings(),e=si(n._databaseId);return new Lo(n._databaseId,!!t.ignoreUndefinedProperties,e)}function mm(n,t,e,r,s,o={}){let u=n.Qu(o.merge||o.mergeFields?2:0,t,e,s);fl("Data must be an object, but it was:",u,r);let l=hl(r,u),h,f;if(o.merge)h=new xt(u.fieldMask),f=u.fieldTransforms;else if(o.mergeFields){let p=[];for(let T of o.mergeFields){let A=pm(t,T,e);if(!u.contains(A))throw new k(R.INVALID_ARGUMENT,`Field '${A}' is specified in your field mask but missing from your input data.`);ym(p,A)||p.push(A)}h=new xt(p),f=u.fieldTransforms.filter(T=>h.covers(T.field))}else h=null,f=u.fieldTransforms;return new Mo(new At(l),h,f)}var Bo=class n extends Kn{_toFieldTransform(t){return new Ns(t.path,new we)}isEqual(t){return t instanceof n}};function ll(n,t){if(dl(n=xe(n)))return fl("Unsupported field value:",t,n),hl(n,t);if(n instanceof Kn)return function(r,s){if(!cl(s.Cu))throw s.Bu(`${r._methodName}() can only be used with update() and set()`);if(!s.path)throw s.Bu(`${r._methodName}() is not currently supported inside arrays`);let o=r._toFieldTransform(s);o&&s.fieldTransforms.push(o)}(n,t),null;if(n===void 0&&t.ignoreUndefinedProperties)return null;if(t.path&&t.fieldMask.push(t.path),n instanceof Array){if(t.settings.xu&&t.Cu!==4)throw t.Bu("Nested arrays are not supported");return function(r,s){let o=[],u=0;for(let l of r){let h=ll(l,s.Lu(u));h==null&&(h={nullValue:"NULL_VALUE"}),o.push(h),u++}return{arrayValue:{values:o}}}(n,t)}return function(r,s){if((r=xe(r))===null)return{nullValue:"NULL_VALUE"};if(typeof r=="number")return Yd(s.serializer,r);if(typeof r=="boolean")return{booleanValue:r};if(typeof r=="string")return{stringValue:r};if(r instanceof Date){let o=lt.fromDate(r);return{timestampValue:Lr(s.serializer,o)}}if(r instanceof lt){let o=new lt(r.seconds,1e3*Math.floor(r.nanoseconds/1e3));return{timestampValue:Lr(s.serializer,o)}}if(r instanceof Qn)return{geoPointValue:{latitude:r.latitude,longitude:r.longitude}};if(r instanceof Gn)return{bytesValue:Lc(s.serializer,r._byteString)};if(r instanceof Tt){let o=s.databaseId,u=r.firestore._databaseId;if(!u.isEqual(o))throw s.Bu(`Document reference is for database ${u.projectId}/${u.database} but should be for database ${o.projectId}/${o.database}`);return{referenceValue:Yo(r.firestore._databaseId||s.databaseId,r._key.path)}}if(r instanceof Wn)return function(u,l){return{mapValue:{fields:{__type__:{stringValue:"__vector__"},value:{arrayValue:{values:u.toArray().map(h=>{if(typeof h!="number")throw l.Bu("VectorValues must only contain numeric values.");return Jo(l.serializer,h)})}}}}}}(r,s);throw s.Bu(`Unsupported field value: ${sa(r)}`)}(n,t)}function hl(n,t){let e={};return gc(n)?t.path&&t.path.length>0&&t.fieldMask.push(t.path):Ze(n,(r,s)=>{let o=ll(s,t.Mu(r));o!=null&&(e[r]=o)}),{mapValue:{fields:e}}}function dl(n){return!(typeof n!="object"||n===null||n instanceof Array||n instanceof Date||n instanceof lt||n instanceof Qn||n instanceof Gn||n instanceof Tt||n instanceof Kn||n instanceof Wn)}function fl(n,t,e){if(!dl(e)||!function(s){return typeof s=="object"&&s!==null&&(Object.getPrototypeOf(s)===Object.prototype||Object.getPrototypeOf(s)===null)}(e)){let r=sa(e);throw r==="an object"?t.Bu(n+" a custom object"):t.Bu(n+" "+r)}}function pm(n,t,e){if((t=xe(t))instanceof $n)return t._internalPath;if(typeof t=="string")return ml(n,t);throw Xr("Field path arguments must be of type string or ",n,!1,void 0,e)}var gm=new RegExp("[~\\*/\\[\\]]");function ml(n,t,e){if(t.search(gm)>=0)throw Xr(`Invalid field path (${t}). Paths must not contain '~', '*', '/', '[', or ']'`,n,!1,void 0,e);try{return new $n(...t.split("."))._internalPath}catch{throw Xr(`Invalid field path (${t}). Paths must not be empty, begin with '.', end with '.', or contain '..'`,n,!1,void 0,e)}}function Xr(n,t,e,r,s){let o=r&&!r.isEmpty(),u=s!==void 0,l=`Function ${t}() called with invalid data`;e&&(l+=" (via `toFirestore()`)"),l+=". ";let h="";return(o||u)&&(h+=" (found",o&&(h+=` in field ${r}`),u&&(h+=` in document ${s}`),h+=")"),new k(R.INVALID_ARGUMENT,l+n+h)}function ym(n,t){return n.some(e=>e.isEqual(t))}var Zr=class{constructor(t,e,r,s,o){this._firestore=t,this._userDataWriter=e,this._key=r,this._document=s,this._converter=o}get id(){return this._key.path.lastSegment()}get ref(){return new Tt(this._firestore,this._converter,this._key)}exists(){return this._document!==null}data(){if(this._document){if(this._converter){let t=new Uo(this._firestore,this._userDataWriter,this._key,this._document,null);return this._converter.fromFirestore(t)}return this._userDataWriter.convertValue(this._document.data.value)}}get(t){if(this._document){let e=this._document.data.field(pl("DocumentSnapshot.get",t));if(e!==null)return this._userDataWriter.convertValue(e)}}},Uo=class extends Zr{data(){return super.data()}};function pl(n,t){return typeof t=="string"?ml(n,t):t instanceof $n?t._internalPath:t._delegate._internalPath}function _m(n){if(n.limitType==="L"&&n.explicitOrderBy.length===0)throw new k(R.UNIMPLEMENTED,"limitToLast() queries require specifying at least one orderBy() clause")}var qo=class{convertValue(t,e="none"){switch(_e(t)){case 0:return null;case 1:return t.booleanValue;case 2:return X(t.integerValue||t.doubleValue);case 3:return this.convertTimestamp(t.timestampValue);case 4:return this.convertServerTimestamp(t,e);case 5:return t.stringValue;case 6:return this.convertBytes(ne(t.bytesValue));case 7:return this.convertReference(t.referenceValue);case 8:return this.convertGeoPoint(t.geoPointValue);case 9:return this.convertArray(t.arrayValue,e);case 11:return this.convertObject(t.mapValue,e);case 10:return this.convertVectorValue(t.mapValue);default:throw M()}}convertObject(t,e){return this.convertObjectMap(t.fields,e)}convertObjectMap(t,e="none"){let r={};return Ze(t,(s,o)=>{r[s]=this.convertValue(o,e)}),r}convertVectorValue(t){var e,r,s;let o=(s=(r=(e=t.fields)===null||e===void 0?void 0:e.value.arrayValue)===null||r===void 0?void 0:r.values)===null||s===void 0?void 0:s.map(u=>X(u.doubleValue));return new Wn(o)}convertGeoPoint(t){return new Qn(X(t.latitude),X(t.longitude))}convertArray(t,e){return(t.values||[]).map(r=>this.convertValue(r,e))}convertServerTimestamp(t,e){switch(e){case"previous":let r=$o(t);return r==null?null:this.convertValue(r,e);case"estimate":return this.convertTimestamp(On(t));default:return null}}convertTimestamp(t){let e=Gt(t);return new lt(e.seconds,e.nanos)}convertDocumentKey(t,e){let r=it.fromString(t);H(Gc(r));let s=new Dr(r.get(1),r.get(3)),o=new O(r.popFirst(5));return s.isEqual(e)||zt(`Document ${o} contains a document reference within a different database (${s.projectId}/${s.database}) which is not supported. It will be treated as a reference in the current database (${e.projectId}/${e.database}) instead.`),o}};function wm(n,t,e){let r;return r=n?e&&(e.merge||e.mergeFields)?n.toFirestore(t,e):n.toFirestore(t):t,r}var me=class{constructor(t,e){this.hasPendingWrites=t,this.fromCache=e}isEqual(t){return this.hasPendingWrites===t.hasPendingWrites&&this.fromCache===t.fromCache}},ti=class extends Zr{constructor(t,e,r,s,o,u){super(t,e,r,s,u),this._firestore=t,this._firestoreImpl=t,this.metadata=o}exists(){return super.exists()}data(t={}){if(this._document){if(this._converter){let e=new Le(this._firestore,this._userDataWriter,this._key,this._document,this.metadata,null);return this._converter.fromFirestore(e,t)}return this._userDataWriter.convertValue(this._document.data.value,t.serverTimestamps)}}get(t,e={}){if(this._document){let r=this._document.data.field(pl("DocumentSnapshot.get",t));if(r!==null)return this._userDataWriter.convertValue(r,e.serverTimestamps)}}},Le=class extends ti{data(t={}){return super.data(t)}},jo=class{constructor(t,e,r,s){this._firestore=t,this._userDataWriter=e,this._snapshot=s,this.metadata=new me(s.hasPendingWrites,s.fromCache),this.query=r}get docs(){let t=[];return this.forEach(e=>t.push(e)),t}get size(){return this._snapshot.docs.size}get empty(){return this.size===0}forEach(t,e){this._snapshot.docs.forEach(r=>{t.call(e,new Le(this._firestore,this._userDataWriter,r.key,r,new me(this._snapshot.mutatedKeys.has(r.key),this._snapshot.fromCache),this.query.converter))})}docChanges(t={}){let e=!!t.includeMetadataChanges;if(e&&this._snapshot.excludesMetadataChanges)throw new k(R.INVALID_ARGUMENT,"To include metadata changes with your document changes, you must also pass { includeMetadataChanges:true } to onSnapshot().");return this._cachedChanges&&this._cachedChangesIncludeMetadataChanges===e||(this._cachedChanges=function(s,o){if(s._snapshot.oldDocs.isEmpty()){let u=0;return s._snapshot.docChanges.map(l=>{let h=new Le(s._firestore,s._userDataWriter,l.doc.key,l.doc,new me(s._snapshot.mutatedKeys.has(l.doc.key),s._snapshot.fromCache),s.query.converter);return l.doc,{type:"added",doc:h,oldIndex:-1,newIndex:u++}})}{let u=s._snapshot.oldDocs;return s._snapshot.docChanges.filter(l=>o||l.type!==3).map(l=>{let h=new Le(s._firestore,s._userDataWriter,l.doc.key,l.doc,new me(s._snapshot.mutatedKeys.has(l.doc.key),s._snapshot.fromCache),s.query.converter),f=-1,p=-1;return l.type!==0&&(f=u.indexOf(l.doc.key),u=u.delete(l.doc.key)),l.type!==1&&(u=u.add(l.doc),p=u.indexOf(l.doc.key)),{type:vm(l.type),doc:h,oldIndex:f,newIndex:p}})}}(this,e),this._cachedChangesIncludeMetadataChanges=e),this._cachedChanges}};function vm(n){switch(n){case 0:return"added";case 2:case 3:return"modified";case 1:return"removed";default:return M()}}var ei=class extends qo{constructor(t){super(),this.firestore=t}convertBytes(t){return new Gn(t)}convertReference(t){let e=this.convertDocumentKey(t,this.firestore._databaseId);return new Tt(this.firestore,null,e)}};function gl(n,t,e){n=Fe(n,Tt);let r=Fe(n.firestore,Ye),s=wm(n.converter,t,e);return Em(r,[mm(fm(r),"setDoc",n._key,s,n.converter!==null,e).toMutation(n._key,pe.none())])}function yl(n,...t){var e,r,s;n=xe(n);let o={includeMetadataChanges:!1,source:"default"},u=0;typeof t[u]!="object"||pc(t[u])||(o=t[u],u++);let l={includeMetadataChanges:o.includeMetadataChanges,source:o.source};if(pc(t[u])){let T=t[u];t[u]=(e=T.next)===null||e===void 0?void 0:e.bind(T),t[u+1]=(r=T.error)===null||r===void 0?void 0:r.bind(T),t[u+2]=(s=T.complete)===null||s===void 0?void 0:s.bind(T)}let h,f,p;if(n instanceof Tt)f=Fe(n.firestore,Ye),p=Ho(n._key.path),h={next:T=>{t[u]&&t[u](Im(f,n,T))},error:t[u+1],complete:t[u+2]};else{let T=Fe(n,Jr);f=Fe(T.firestore,Ye),p=T._query;let A=new ei(f);h={next:S=>{t[u]&&t[u](new jo(f,A,T,S))},error:t[u+1],complete:t[u+2]},_m(n._query)}return function(A,S,D,N){let C=new ko(N),U=new Po(S,C,D);return A.asyncQueue.enqueueAndForget(async()=>zf(await dc(A),U)),()=>{C.Za(),A.asyncQueue.enqueueAndForget(async()=>Gf(await dc(A),U))}}(ul(f),p,l,h)}function Em(n,t){return function(r,s){let o=new jt;return r.asyncQueue.enqueueAndForget(async()=>Xf(await am(r),s,o)),o.promise}(ul(n),t)}function Im(n,t,e){let r=e.docs.get(t._key),s=new ei(n);return new ti(n,s,t._key,r,new me(e.hasPendingWrites,e.fromCache),t.converter)}function _l(){return new Bo("serverTimestamp")}(function(t,e=!0){(function(s){Xe=s})(Nu),bn(new Bt("firestore",(r,{instanceIdentifier:s,options:o})=>{let u=r.getProvider("app").getImmediate(),l=new Ye(new ds(r.getProvider("auth-internal")),new gs(r.getProvider("app-check-internal")),function(f,p){if(!Object.prototype.hasOwnProperty.apply(f.options,["projectId"]))throw new k(R.INVALID_ARGUMENT,'"projectId" not provided in firebase.initializeApp.');return new Dr(f.options.projectId,p)}(u,s),u);return o=Object.assign({useFetchStreams:e},o),l._setSettings(o),l},"PUBLIC").setMultipleInstances(!0)),te(Bu,"4.7.3",t),te(Bu,"4.7.3","esm2017")})();var aa=[{id:"seville",name:"A Seville Christmas",short:"Seville",color:"#E0782A",bg:"#6A3418",line:"Late nights, long tables and the feast that gave us Noche Buena.",win:"\xA1Feliz Navidad! Glazed ham, paella and churros."},{id:"bethlehem",name:"A Bethlehem Christmas",short:"Bethlehem",color:"#C9A54E",bg:"#3F4720",line:"The food of the land where Christmas began.",win:"Back to where it all began. Kebabs, kofta and baklava."},{id:"kyoto",name:"A Kyoto Christmas",short:"Kyoto",color:"#C0392B",bg:"#5C1520",line:"Crispy, glossy, beautifully made: the way Japan celebrates.",win:"Itadakimasu! Katsu, karaage and strawberry cake."},{id:"pampanga",name:"A Pampanga Christmas",short:"Pampanga",color:"#C8437E",bg:"#3A1530",line:"Favorites from the Christmas capital and the kitchen of the Philippines.",win:"Fiesta time! Sisig, tocino and tibok-tibok."},{id:"gensan",name:"An Old GenSan Christmas",short:"Old GenSan",color:"#C2672E",bg:"#5A3A22",line:"A trip back to the restaurants and tastes we grew up with.",win:"Back to the GenSan we grew up in. Ribs, garlic chicken and barbecue."}],wl=Object.fromEntries(aa.map(n=>[n.id,n]));function vl(){let n=window.FIREBASE_CONFIG;if(!n||!n.apiKey||String(n.apiKey).startsWith("PASTE"))return null;try{let t=Zi(n);return{app:t,db:al(t)}}catch(t){return console.error(t),null}}function Tm(){try{let n=localStorage.getItem("pick-theme-device");return n||(n=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2),localStorage.setItem("pick-theme-device",n)),n}catch{return"tmp-"+Math.random().toString(36).slice(2)}}function El(n,t){let e=F=>n.querySelector(F),r=e(".b-title"),s=e(".b-status"),o=e(".b-list"),u=e(".b-results"),l=Tm(),h=t&&t.db,f=null,p=null,T=!1,A=()=>f&&f.rounds?f.rounds.length:0,S=()=>"round"+A(),D=()=>f?`pick-theme-${f.r}-${S()}`:"",N=()=>!!(f&&f.open&&A()>0);function C(){return A()?((f.rounds[A()-1]||{}).ids||[]).map(F=>wl[F]).filter(Boolean):[]}function U(){let F=C(),K=N(),et=A();r.textContent=f&&f.winner?"Voting closed":et<=1?"Vote":`Round ${et}`,s.textContent=h?et?!K&&!f.winner?"Next round soon":"":"Opens soon":"Preview",o.innerHTML=F.map($=>`
      <button class="opt${$.id===p?" picked":""}" type="button" data-id="${$.id}" style="--c:${$.color}" ${!K||T?"disabled":""} aria-pressed="${$.id===p}">
        <span class="sw"></span><span class="tx"><b>${$.name}</b></span><span class="tick" aria-hidden="true">\u2713</span>
      </button>`).join(""),u.hidden=!(p||f&&f.winner)}if(o.addEventListener("click",async F=>{let K=F.target.closest(".opt");if(!K||!N()||T||K.dataset.id===p)return;if(!h){p=K.dataset.id,U();return}let et=p;p=K.dataset.id,T=!0,U();try{await gl(oa(h,"votes",`${f.r}_${S()}_${l}`),{choice:p,stage:S(),r:f.r,at:_l()});try{localStorage.setItem(D(),p)}catch{}}catch($){console.error($),p=et,s.textContent="Try again",T=!1,o.querySelectorAll(".opt").forEach(w=>{w.disabled=!1});return}T=!1,U()}),h||(f={r:"preview",rounds:[{ids:aa.map(F=>F.id)}],open:!0,winner:""}),U(),!h)return;let j=setTimeout(()=>{f||(s.textContent="Check your signal")},1e4);yl(oa(h,"state","current"),F=>{clearTimeout(j);let K=D();if(f=F.exists()?F.data():null,D()!==K)try{p=f?localStorage.getItem(D()):null}catch{p=null}p&&!C().some(et=>et.id===p)&&(p=null),U()},F=>{clearTimeout(j),console.error(F),s.textContent="Check your signal"})}var oe=n=>document.getElementById(n),ci=[...document.querySelectorAll(".scene")],ui=ci.length-1,ht=-1,ua=oe("fx"),ut=ua.getContext("2d"),se=0,Qt=0,be="none",bl=[],ca=matchMedia("(prefers-reduced-motion: reduce)").matches,bm=()=>innerWidth<700;function Al(){let n=Math.min(devicePixelRatio||1,2);se=innerWidth,Qt=innerHeight,ua.width=se*n,ua.height=Qt*n,ut.setTransform(n,0,0,n,0,0)}Al();addEventListener("resize",Al);var st=(n,t)=>n+Math.random()*(t-n);function Am(n){let t={snow:140,snowlite:50,stars:170,sparks:60,fireflies:40}[n]||0;bm()&&(t=Math.round(t*.45)),bl=Array.from({length:t},()=>n==="stars"?{x:st(0,se),y:st(0,Qt*.75),r:st(.4,1.8),p:st(0,6.28),s:st(.01,.04)}:n==="sparks"||n==="fireflies"?{x:st(0,se),y:st(0,Qt),r:st(.6,2.4),vy:st(-.5,-.12),vx:st(-.2,.2),a:st(.2,.9),p:st(0,6.28)}:{x:st(0,se),y:st(-Qt,Qt),r:st(1,n==="snow"?3.2:2.3),vy:st(.4,1.4),vx:st(-.3,.3),p:st(0,6.28)})}function la(){ut.clearRect(0,0,se,Qt);for(let n of bl)be==="stars"?(n.p+=n.s,ut.globalAlpha=.35+.65*Math.abs(Math.sin(n.p)),ut.fillStyle="#FFF6E0",ut.beginPath(),ut.arc(n.x,n.y,n.r,0,7),ut.fill()):be==="sparks"||be==="fireflies"?(n.p+=.03,n.x+=n.vx+(be==="fireflies"?Math.sin(n.p)*.4:0),n.y+=n.vy,n.y<-10&&(n.y=Qt+10,n.x=st(0,se)),ut.globalAlpha=be==="fireflies"?n.a*(.5+.5*Math.sin(n.p*2)):n.a,ut.fillStyle=be==="fireflies"?"#FFD98A":"#E2B86B",ut.beginPath(),ut.arc(n.x,n.y,n.r,0,7),ut.fill()):(n.p+=.02,n.x+=n.vx+Math.sin(n.p)*.3,n.y+=n.vy,n.y>Qt+5&&(n.y=-5,n.x=st(0,se)),ut.globalAlpha=.8,ut.fillStyle="#FFFFFF",ut.beginPath(),ut.arc(n.x,n.y,n.r,0,7),ut.fill());ut.globalAlpha=1,ca||requestAnimationFrame(la)}function Sm(n){be=n,Am(n),ca&&la()}ca||requestAnimationFrame(la);var Sl=oe("dots");Sl.innerHTML=ci.map((n,t)=>`<button class="dot" type="button" aria-label="Go to scene ${t+1}"></button>`).join("");var Rl=[...Sl.children],Il;function Wt(n){if(n=Math.max(0,Math.min(n,ui)),n===ht)return;ht>=0&&ci[ht].classList.remove("on"),ht=n;let t=ci[ht];t.scrollTop=0,t.offsetWidth,t.classList.add("on"),Sm(t.dataset.fx||"none");let e=t.querySelector("animateMotion");clearTimeout(Il),e&&(Il=setTimeout(()=>{try{e.beginElement()}catch{}},1e3)),Rl.forEach((r,s)=>r.classList.toggle("on",s===ht)),oe("prev").disabled=ht===0,oe("next").disabled=ht===ui,document.body.classList.toggle("at-end",ht===ui);try{history.replaceState(null,"",ht?"#scene-"+(ht+1):location.pathname)}catch{}}oe("next").onclick=()=>Wt(ht+1);oe("prev").onclick=()=>Wt(ht-1);Rl.forEach((n,t)=>n.onclick=()=>Wt(t));oe("skip").onclick=()=>Wt(ui);document.addEventListener("pointerup",n=>{n.pointerType!=="mouse"||n.button!==0||n.target.closest("button,a,.ballot")||Wt(ht+1)});var Pl=0,xl=0,Cl=0;document.addEventListener("touchstart",n=>{let t=n.touches[0];Pl=t.clientX,xl=t.clientY,Cl=Date.now()},{passive:!0});document.addEventListener("touchend",n=>{let t=n.changedTouches[0],e=t.clientX-Pl,r=t.clientY-xl;Date.now()-Cl>800||Math.abs(e)<50||Math.abs(e)<Math.abs(r)*1.4||n.target.closest&&n.target.closest(".ballot .opt")||Wt(ht+(e<0?1:-1))},{passive:!0});document.addEventListener("keydown",n=>{["ArrowRight"," ","PageDown"].includes(n.key)&&(n.preventDefault(),Wt(ht+1)),["ArrowLeft","PageUp"].includes(n.key)&&(n.preventDefault(),Wt(ht-1))});El(oe("ballot"),vl());var Tl=/^#scene-(\d+)$/.exec(location.hash);Wt(Tl?Number(Tl[1])-1:0);})();
/*! Bundled license information:

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/logger/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm2017.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/webchannel-wrapper/dist/bloom-blob/esm/bloom_blob_es2018.js:
  (** @license
  Copyright The Closure Library Authors.
  SPDX-License-Identifier: Apache-2.0
  *)
  (** @license
  
   Copyright The Closure Library Authors.
   SPDX-License-Identifier: Apache-2.0
  *)

@firebase/webchannel-wrapper/dist/webchannel-blob/esm/webchannel_blob_es2018.js:
  (** @license
  Copyright The Closure Library Authors.
  SPDX-License-Identifier: Apache-2.0
  *)
  (** @license
  
   Copyright The Closure Library Authors.
   SPDX-License-Identifier: Apache-2.0
  *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
  * @license
  * Copyright 2020 Google LLC
  *
  * Licensed under the Apache License, Version 2.0 (the "License");
  * you may not use this file except in compliance with the License.
  * You may obtain a copy of the License at
  *
  *   http://www.apache.org/licenses/LICENSE-2.0
  *
  * Unless required by applicable law or agreed to in writing, software
  * distributed under the License is distributed on an "AS IS" BASIS,
  * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  * See the License for the specific language governing permissions and
  * limitations under the License.
  *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2018 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/firestore/dist/index.esm2017.js:
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
