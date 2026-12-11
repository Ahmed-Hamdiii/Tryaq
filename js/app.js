
const CONNECTED = window.tiryaqBackendStatus==='connected' && !!window.tiryaqSupabase;
const sb = window.tiryaqSupabase;
/* ---- loading / error state and checkout guards ---- */
const dataState={loading:false,error:''};
const CHECKOUT_LOCK='tiryaqCheckoutLock';
let checkoutInFlight=false;
function acquireCheckoutLock(){try{const t=Number(localStorage.getItem(CHECKOUT_LOCK)||0);if(t&&Date.now()-t<30000)return false;localStorage.setItem(CHECKOUT_LOCK,String(Date.now()));return true}catch(e){return true}}
function releaseCheckoutLock(){try{localStorage.removeItem(CHECKOUT_LOCK)}catch(e){}}
function friendlyDataError(err){const m=String((err&&(err.message||err.error_description))||err||'');if(/401|jwt|expired|invalid claim/i.test(m))return 'Your session has expired. Please log in again.';if(/failed to fetch|network|load failed/i.test(m))return 'The connection to Tiryaq did not work. Check your internet and try again.';return m||'Something went wrong while loading data.';}
function noVerifiedPharmacies(){
  return CONNECTED && !dataState.error && !dataState.loading
    && !(db.pharmacies||[]).length && !(db.medicines||[]).length;
}
function noVerifiedPharmaciesHtml(compact){
  const admin=(currentUser()||{}).type==='admin';
  const title=language==='ar'?'مفيش صيدلية متوثقة لحد دلوقتي':'No pharmacy is verified yet';
  const body=language==='ar'
    ?'ترياق بيعرض الأدوية من الصيدليات اللي اتوثقت بس، ومفيش صيدلية متوثقة دلوقتي، فمفيش حاجة نعرضها.'
    :'Tiryaq only shows medicines from pharmacies that have been verified, and none has been verified yet, so there is nothing to show.';
  const cta=admin
    ?`<a class="btn btn-primary btn-small" href="#admin-dashboard">${language==='ar'?'راجع طلبات الصيدليات':'Review pharmacy requests'}</a>`
    :`<a class="btn btn-primary btn-small" href="#pharmacy-signup">${language==='ar'?'سجّل صيدليتك':'Register your pharmacy'}</a><a class="btn btn-outline btn-small" href="#about">${language==='ar'?'إزاي التوثيق بيشتغل':'How verification works'}</a>`;
  return `<div class="empty" id="noVerifiedPharmacies"${compact?' style="padding:22px 10px"':''}><div class="emoji">🏥</div><b>${title}</b><p>${body}</p><p style="margin-top:12px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">${cta}</p></div>`;
}
function injectDataBanner(){
  const main=document.querySelector('#app main');
  if(!main)return;
  const old=document.getElementById('dataErrorBanner');
  if(!dataState.error){if(old)old.remove();return}
  if(old)return;
  const el=document.createElement('div');
  el.id='dataErrorBanner';
  el.className='notice';
  el.style.cssText='background:#fee2e2;color:#991b1b;margin:0 0 14px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  el.innerHTML='<span><b>'+escapeHtml(language==='ar'?'مش قادرين نحمّل أحدث بيانات الصيدليات.':'We could not load the latest pharmacy data.')+'</b> '+escapeHtml(dataState.error)+'</span><button type="button" class="btn btn-soft btn-small" data-action="retry-data">'+escapeHtml(language==='ar'?'جرّب تاني':'Try again')+'</button>';
  main.insertBefore(el,main.firstChild);
}
const app = document.getElementById('app');
const KEY = 'tiryaqPrototypeV1';
const CART_PREFIX = 'tiryaqCart:';
function cartKeyFor(user){return CART_PREFIX+((user&&user.id)||'guest');}
function readCart(key){try{const raw=localStorage.getItem(key);const arr=raw?JSON.parse(raw):[];return Array.isArray(arr)?arr:[]}catch(e){return[]}}
function currentCartKey(){return cartKeyFor(currentUser())}
function persistCart(){try{localStorage.setItem(currentCartKey(),JSON.stringify(db.cart||[]))}catch(e){}}
function adoptGuestCart(){try{if(!(db.cart||[]).length){const guest=readCart(CART_PREFIX+'guest');if(guest.length){db.cart=guest;persistCart();localStorage.removeItem(CART_PREFIX+'guest');}}}catch(e){}}
const sample = {
  medicines: [
    {id:1,name:'Panadol Advance',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:32,qty:48,expiry:'2027-08-15',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💊',description:'Available from this pharmacy.'},
    {id:2,name:'Paracetamol 500',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:18,qty:75,expiry:'2027-11-20',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'💊',description:'Ask the pharmacist if you need advice on this medicine.'},
    {id:3,name:'Cetal',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:22,qty:32,expiry:'2027-05-01',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟢',description:'Available from this pharmacy.'},
    {id:4,name:'Vitamin C',ingredient:'Ascorbic acid',strength:'1000 mg',form:'Effervescent tablet',price:65,qty:19,expiry:'2027-10-12',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🍊',description:'Available from this pharmacy.'},
    {id:5,name:'Omega 3',ingredient:'Fish oil',strength:'1000 mg',form:'Capsule',price:145,qty:8,expiry:'2027-09-30',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'🧴',description:'Available from this pharmacy.'},
    {id:6,name:'Cetirizine',ingredient:'Cetirizine hydrochloride',strength:'10 mg',form:'Tablet',price:28,qty:4,expiry:'2027-06-18',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'💠',description:'Available from this pharmacy.'},
    {id:7,name:'Ibuprofen 200',ingredient:'Ibuprofen',strength:'200 mg',form:'Tablet',price:24,qty:36,expiry:'2027-12-10',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💊',description:'Ask the pharmacist whether it is suitable for you.'},
    {id:8,name:'Loratadine',ingredient:'Loratadine',strength:'10 mg',form:'Tablet',price:31,qty:27,expiry:'2027-09-22',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'💠',description:'Available from this pharmacy.'},
    {id:9,name:'Omeprazole',ingredient:'Omeprazole',strength:'20 mg',form:'Capsule',price:42,qty:21,expiry:'2027-11-14',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟦',description:'Available from this pharmacy.'},
    {id:10,name:'Oral Rehydration Salts',ingredient:'Glucose and electrolytes',strength:'Standard sachet',form:'Powder sachet',price:12,qty:55,expiry:'2027-08-05',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💧',description:'Available from this pharmacy.'},
    {id:11,name:'Vitamin D3',ingredient:'Cholecalciferol',strength:'1000 IU',form:'Capsule',price:78,qty:18,expiry:'2027-10-30',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'☀️',description:'Available from this pharmacy.'},
    {id:12,name:'Saline Nasal Spray',ingredient:'Sodium chloride',strength:'0.9%',form:'Nasal spray',price:39,qty:24,expiry:'2027-07-19',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'💧',description:'Available from this pharmacy.'},
    {id:13,name:'Clotrimazole Cream',ingredient:'Clotrimazole',strength:'1%',form:'Cream',price:29,qty:14,expiry:'2027-12-01',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🧴',description:'Available from this pharmacy.'},
    {id:14,name:'Calcium + Vitamin D',ingredient:'Calcium carbonate and cholecalciferol',strength:'500 mg + 400 IU',form:'Tablet',price:92,qty:16,expiry:'2027-09-11',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'🦴',description:'Available from this pharmacy.'},
    {id:15,name:'Antacid Chewable',ingredient:'Calcium carbonate',strength:'500 mg',form:'Chewable tablet',price:26,qty:42,expiry:'2027-06-29',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟢',description:'Available from this pharmacy.'},
    {id:16,name:'Dexpanthenol Cream',ingredient:'Dexpanthenol',strength:'5%',form:'Cream',price:54,qty:13,expiry:'2027-11-03',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🧴',description:'Available from this pharmacy.'},
    {id:17,name:'Zinc Supplement',ingredient:'Zinc',strength:'20 mg',form:'Tablet',price:47,qty:31,expiry:'2027-10-08',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'✨',description:'Available from this pharmacy.'},
    {id:18,name:'Artificial Tears',ingredient:'Hypromellose',strength:'0.3%',form:'Eye drops',price:36,qty:9,expiry:'2027-07-27',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'👁️',description:'Available from this pharmacy.'}
  ],
  pharmacies:[
    {name:'Al Shifa Pharmacy',address:'El Gomhoria Street, Damanhur',area:'El Gomhoria Street',lat:31.0341,lng:30.4682,distance:1.2,rating:4.8,delivery:'25–35 min'},
    {name:'Care Plus Pharmacy',address:'Ahmed Maher Street, Damanhur',area:'Ahmed Maher Street',lat:31.0412,lng:30.4745,distance:2.1,rating:4.6,delivery:'30–40 min'},
    {name:'Green Cross Pharmacy',address:'Abdel Salam El Shazly Street, Damanhur',area:'Abdel Salam El Shazly Street',lat:31.0285,lng:30.4590,distance:3.4,rating:4.7,delivery:'35–45 min'}
  ],
  users:[], orders:[], cart:[]
};
let db = loadDB(), route = location.hash.slice(1) || 'login', activeMedicine = null;
function loadDB(){
  if(CONNECTED){return {medicines:[],pharmacies:[],users:[],orders:[],cart:readCart(cartKeyFor(currentUser()))};}
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    const seeded=localStorage.getItem('tiryaqSeeded')==='true';
    if(!saved){localStorage.setItem('tiryaqSeeded','true');return structuredClone(sample);}
    const pharms=(saved.pharmacies?.length?saved.pharmacies:structuredClone(sample.pharmacies)).map((p,i)=>{
      const seed=sample.pharmacies[i]||sample.pharmacies[0];
      return {...p,lat:typeof p.lat==='number'?p.lat:null,lng:typeof p.lng==='number'?p.lng:null,area:p.area||p.address||seed.area};
    });
    if(!seeded)localStorage.setItem('tiryaqSeeded','true');
    return {...sample,...saved,medicines:saved.medicines||[],pharmacies:pharms,users:saved.users||[],orders:saved.orders||[],cart:readCart(cartKeyFor(currentUser()))};
  }catch(e){return structuredClone(sample)}
}
function save(){try{persistCart();if(!CONNECTED)localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){console.warn('[Tiryaq] Could not save data:',e);try{toast('Could not save: browser storage is full. Remove large uploads and try again.')}catch(_){}return false}}
function distanceUnknownText(){return language==='ar'?'المسافة غير معروفة':'Distance unknown'}
function fmtKm(d){const n=Number(d);return Number.isFinite(n)?`${n} km`:distanceUnknownText()}
function fmtKmAway(d){const n=Number(d);return Number.isFinite(n)?(language==='ar'?`على بعد ${n} كم`:`${n} km away`):distanceUnknownText()}
function expiryDate(value){const s=String(value==null?'':value).trim();if(!s)return null;const d=new Date(s.length<=10?s+'T23:59:59':s);return Number.isNaN(d.getTime())?null:d;}
function isExpired(m){const d=expiryDate(m&&m.expiry);return d?d<new Date():false;}
function isSellableMedicine(m){const d=expiryDate(m&&m.expiry);return !!d&&d>=new Date();}
function notSellableReason(m){const d=expiryDate(m&&m.expiry);if(!d)return 'has no valid expiry date and cannot be ordered';if(d<new Date())return 'is expired and cannot be ordered';return '';}
async function hashPassword(password){const data=new TextEncoder().encode(String(password));const digest=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
async function verifyPassword(user,password){if(user.passwordHash)return (await hashPassword(password))===user.passwordHash;if(user.password!==undefined){const ok=user.password===password;if(ok){user.passwordHash=await hashPassword(password);delete user.password;save();}return ok;}return false;}
function money(n){return `${Number(n).toFixed(2)} EGP`}
let language=localStorage.getItem('tiryaqLanguage')||((navigator.language||navigator.userLanguage||'en').toLowerCase().indexOf('ar')===0?'ar':'en');
const translations={en:{home:'Home',find:'Find medicine',how:'How it works',pharmacies:'For pharmacies',login:'Log in',signup:'Sign up',hero1:'Find Your Medicine.',hero2:'Save Your Money.',heroCopy:'Discover nearby pharmacies, compare prices, and find medicine listings in one simple place.',search:'Search',medicine:'Medicine',pharmacy:'Pharmacy',price:'Price',distance:'Distance',stock:'Stock',availability:'Availability',compare:'Price comparison',nearby:'Nearby pharmacies',inStock:'In stock',outStock:'Out of stock',view:'View details',results:'results found',searchTitle:'Find your medicine',searchIntro:'Search medicines, ingredients or symptoms and compare nearby pharmacies.',queryLabel:'Medicine name or active ingredient',queryPlaceholder:'e.g. Paracetamol',filters:'Filter results',maxPrice:'Maximum price (EGP)',maxDistance:'Maximum distance',anyDistance:'Any distance',within2:'Within 2 km',within3:'Within 3 km',within5:'Within 5 km',inStockOnly:'In-stock listings only',cheaper:'Find cheaper alternatives',nearby:'Nearby pharmacies'},ar:{home:'الرئيسية',find:'ابحث عن دواء',how:'كيف يعمل',pharmacies:'للصيدليات',login:'تسجيل الدخول',signup:'إنشاء حساب',hero1:'اعثر على دوائك.',hero2:'ووفر فلوسك.',heroCopy:'اكتشف الصيدليات القريبة وقارن أسعار الأدوية في مكان واحد.',search:'بحث',medicine:'الدواء',pharmacy:'الصيدلية',price:'السعر',distance:'المسافة',stock:'المخزون',availability:'التوفر',compare:'مقارنة الأسعار',nearby:'الصيدليات القريبة',inStock:'متوفر',outStock:'غير متوفر',view:'التفاصيل',results:'نتيجة',searchTitle:'ابحث عن دوائك',searchIntro:'ابحث في الأدوية وقارن الأسعار في الصيدليات القريبة.',queryLabel:'اسم الدواء أو المادة الفعالة',queryPlaceholder:'مثال: باراسيتامول',filters:'تصفية النتائج',maxPrice:'أقصى سعر (جنيه)',maxDistance:'أقصى مسافة',anyDistance:'أي مسافة',within2:'في نطاق 2 كم',within3:'في نطاق 3 كم',within5:'في نطاق 5 كم',inStockOnly:'المتوفر فقط',cheaper:'ابحث عن بدائل أقل سعرًا',nearby:'الصيدليات القريبة'} };
function tr(k){return translations[language][k]||translations.en[k]||k}
function relativeTimeText(iso){
  const t=new Date(iso).getTime();
  if(!Number.isFinite(t))return '';
  const mins=Math.max(0,Math.round((Date.now()-t)/60000));
  if(mins<1)return language==='ar'?'دلوقتي':'just now';
  if(mins<60)return language==='ar'?('من '+mins+' دقيقة'):(mins+' min ago');
  const hrs=Math.round(mins/60);
  if(hrs<24)return language==='ar'?('من '+hrs+' ساعة'):(hrs+' h ago');
  const days=Math.round(hrs/24);
  return language==='ar'?('من '+days+' يوم'):(days+' d ago');
}

async function adminInventoryPage(){
  const session=currentUser();
  if(!session||session.type!=='admin'){go('admin-login');return;}
  shell('<div class="page-head"><div class="container"><h1>'+tt('Inventory monitoring')+'</h1><p>'+tt('Stock health across every pharmacy.')+'</p><div class="inline-actions" style="margin-top:14px"><a class="btn btn-outline btn-small" href="#admin-dashboard">'+tt('Back to pharmacy requests')+'</a></div></div></div><main class="content"><div class="container" id="invMonitor"><div class="panel">'+tt('Loading…')+'</div></div></main>');
  const box=document.getElementById('invMonitor');
  if(!box)return;
  let meds=[],pharms=[],events=[],fresh=30,err='';
  try{
    const [m1,p1,e1,s1]=await Promise.all([
      sb.from('public_medicine_availability').select('*'),
      sb.from('public_pharmacies').select('id,name'),
      sb.from('inventory_events').select('id,medicine_id,pharmacy_id,event_type,qty_delta,qty_after,note,created_at').order('created_at',{ascending:false}).limit(300),
      sb.from('app_settings').select('key,value').eq('key','inventory_freshness_minutes').maybeSingle()
    ]);
    if(m1.error)err=sbMsg(m1.error);
    meds=m1.data||[];pharms=p1.data||[];events=e1.data||[];
    if(s1&&s1.data){const v=s1.data.value;fresh=Number(typeof v==='object'&&v!==null?v.value:v)||30;}
  }catch(e){err=(e&&e.message)||'Could not load inventory data.';}
  if(err){
    box.innerHTML='<div class="panel"><p style="margin:0;color:#991b1b">'+escapeHtml(err)+'</p></div>';
    return;
  }
  const isExpiredRow=m=>m.expiry_date&&new Date(m.expiry_date)<new Date();
  const lowRow=m=>Number(m.stock)>0&&Number(m.stock)<=Number(m.low_stock_threshold==null?5:m.low_stock_threshold);
  const known=new Set(pharms.map(p=>p.id));
  const stats=[
    [tt('Active listings'),meds.filter(m=>m.listing_status==='active').length],
    [tt('Participating pharmacies'),pharms.length],
    [tt('Stale inventory'),meds.filter(m=>m.availability_state==='needs_confirmation').length],
    [tt('Low stock'),meds.filter(lowRow).length],
    [tt('Expired listings'),meds.filter(isExpiredRow).length],
    [tt('Listings from unverified pharmacies'),meds.filter(m=>!known.has(m.pharmacy_id)).length]
  ];
  const nameById=new Map(meds.map(m=>[m.id,m.name]));
  box.innerHTML=
    '<div class="stats">'+stats.map(x=>'<div class="stat"><span>'+escapeHtml(x[0])+'</span><strong>'+x[1]+'</strong></div>').join('')+'</div>'+
    '<div class="panel" style="margin-top:18px"><div class="panel-head"><h2 style="margin:0">'+tt('Inventory freshness threshold')+'</h2></div>'+
      '<p style="color:var(--muted);font-size:13px;margin-top:0">'+tt('A listing counts as recently confirmed when the pharmacy confirmed it within this many minutes.')+'</p>'+
      '<div class="inline-actions" style="align-items:center;gap:10px"><input id="invFreshness" type="number" min="5" max="1440" step="5" value="'+fresh+'" style="max-width:140px;padding:10px 12px;border:1px solid var(--line);border-radius:10px"><button type="button" class="btn btn-primary btn-small" id="invFreshnessSave">'+tt('Save threshold')+'</button><span id="invFreshnessNote" style="font-size:12px;color:var(--muted)"></span></div></div>'+
    '<div class="panel" style="margin-top:18px"><div class="panel-head" style="flex-wrap:wrap;gap:10px"><h2 style="margin:0">'+tt('Inventory history')+'</h2><div class="inline-actions" style="align-items:center;gap:8px"><select id="invHistType" style="padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:#fff"><option value="all">'+tt('All changes')+'</option><option value="stock_changed">'+tt('Stock')+'</option><option value="price_changed">'+tt('Price')+'</option><option value="listing_status">'+tt('Listing status')+'</option><option value="listing_created">'+tt('New listing')+'</option></select><input id="invHistSearch" type="search" autocomplete="off" placeholder="'+escapeAttr(tt('Search medicine'))+'" style="max-width:200px;padding:9px 11px;border:1px solid var(--line);border-radius:9px"></div></div><div id="invHistory"></div></div>';
  const HIST_PAGE_SIZE=25;
  let histPage=0,histType='all',histQuery='';
  const histBox=document.getElementById('invHistory');
  const histTypeEl=document.getElementById('invHistType');
  const histSearchEl=document.getElementById('invHistSearch');
  function renderHistory(){
    if(!histBox)return;
    const q=normText(histQuery||'');
    const rows=events.filter(e=>{
      if(histType!=='all'&&String(e.event_type||'')!==histType)return false;
      if(!q)return true;
      const nm=normText(nameById.get(e.medicine_id)||'');
      return nm.indexOf(q)>-1||normText(String(e.note||'')).indexOf(q)>-1;
    });
    const pages=Math.max(1,Math.ceil(rows.length/HIST_PAGE_SIZE));
    if(histPage>pages-1)histPage=pages-1;
    if(histPage<0)histPage=0;
    const slice=rows.slice(histPage*HIST_PAGE_SIZE,histPage*HIST_PAGE_SIZE+HIST_PAGE_SIZE);
    histBox.innerHTML=(rows.length?
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>'+tt('When')+'</th><th>'+tt('Medicine')+'</th><th>'+tt('Change')+'</th><th>'+tt('Quantity after')+'</th><th>'+tt('Note')+'</th></tr></thead><tbody>'+
      slice.map(e=>'<tr><td>'+escapeHtml(String(e.created_at||'').replace('T',' ').slice(0,16))+'</td><td>'+escapeHtml(nameById.get(e.medicine_id)||'—')+'</td><td>'+escapeHtml(String(e.event_type||''))+(e.qty_delta==null?'':' ('+(e.qty_delta>0?'+':'')+e.qty_delta+')')+'</td><td>'+escapeHtml(e.qty_after==null?'—':String(e.qty_after))+'</td><td>'+escapeHtml(e.note||'—')+'</td></tr>').join('')+
      '</tbody></table></div>'
      :'<p style="color:var(--muted);font-size:13px;margin:0">'+escapeHtml(tt('No inventory changes match this filter.'))+'</p>')+
      '<div class="inline-actions" style="align-items:center;justify-content:space-between;margin-top:12px;gap:10px">'+
      '<span style="font-size:12px;color:var(--muted)">'+escapeHtml((rows.length?('#'+(histPage*HIST_PAGE_SIZE+1)+'–'+(histPage*HIST_PAGE_SIZE+slice.length)+' / '+rows.length):'0 / 0'))+'</span>'+
      '<span class="inline-actions" style="gap:8px">'+
      '<button type="button" class="btn btn-outline btn-small" id="invHistPrev"'+(histPage<=0?' disabled':'')+'>'+escapeHtml(tt('Previous'))+'</button>'+
      '<button type="button" class="btn btn-outline btn-small" id="invHistNext"'+(histPage>=pages-1?' disabled':'')+'>'+escapeHtml(tt('Next'))+'</button>'+
      '</span></div>';
    const prev=document.getElementById('invHistPrev'),next=document.getElementById('invHistNext');
    if(prev)prev.addEventListener('click',()=>{histPage--;renderHistory();});
    if(next)next.addEventListener('click',()=>{histPage++;renderHistory();});
  }
  if(histTypeEl)histTypeEl.addEventListener('change',()=>{histType=histTypeEl.value;histPage=0;renderHistory();});
  if(histSearchEl)histSearchEl.addEventListener('input',()=>{histQuery=histSearchEl.value;histPage=0;renderHistory();});
  renderHistory();
  const save=document.getElementById('invFreshnessSave');
  if(save)save.addEventListener('click',async()=>{
    const inp=document.getElementById('invFreshness');
    const note=document.getElementById('invFreshnessNote');
    const n=parseInt(inp.value,10);
    if(!Number.isFinite(n)||n<5||n>1440){if(note)note.textContent=tt('Enter a number between 5 and 1440.');return;}
    save.disabled=true;
    const res=await sb.from('app_settings').update({value:n}).eq('key','inventory_freshness_minutes');
    save.disabled=false;
    if(res.error){toast(sbMsg(res.error));return;}
    if(note)note.textContent=tt('Saved.');
    toast(tt('Threshold updated.'));
  });
}

async function injectInventoryAlerts(){
  const u=currentUser();
  if(!u||u.type!=='pharmacy')return;
  const column=document.querySelector('#app main.content .container.dashboard-layout > section');
  const host=column||document.querySelector('#app main.content .container');
  if(!host||document.getElementById('invAlertsCard'))return;
  let items=[];
  try{
    await sb.rpc('tiryaq_inventory_alerts');
    const res=await sb.from('notifications').select('id,type,title,body,read_at,created_at').order('created_at',{ascending:false}).limit(20);
    items=(res&&res.data)||[];
  }catch(e){return;}
  const unread=items.filter(n=>!n.read_at).length;
  const card=document.createElement('div');
  card.className='panel';
  card.id='invAlertsCard';
  card.style.cssText='margin-bottom:18px';
  card.innerHTML='<div class="panel-head" style="flex-wrap:wrap;gap:10px;align-items:center"><h2 style="margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap">'+escapeHtml(tt('Inventory alerts'))+(unread?'<span style="display:inline-block;padding:3px 9px;border-radius:20px;background:#fff4dc;color:#9a6c12;font-size:11px;font-weight:800;white-space:nowrap">'+unread+' '+escapeHtml(tt('unread'))+'</span>':'')+'</h2>'+(unread?'<button type="button" class="btn btn-outline btn-small" id="invAlertsRead">'+escapeHtml(tt('Mark all read'))+'</button>':'')+'</div>'+
    (items.length?'<ul style="margin:0;padding-inline-start:18px;font-size:13px;color:var(--muted)">'+items.slice(0,8).map(n=>'<li style="margin-bottom:6px'+(n.read_at?';opacity:.6':'')+'">'+escapeHtml(tt(n.title||''))+'</li>').join('')+'</ul>':'<p style="margin:0;color:var(--muted);font-size:13px">'+escapeHtml(tt('No inventory alerts right now.'))+'</p>');
  host.insertBefore(card,host.firstChild);
  const mark=document.getElementById('invAlertsRead');
  if(mark)mark.addEventListener('click',async()=>{
    mark.disabled=true;
    const res=await sb.from('notifications').update({read_at:new Date().toISOString()}).is('read_at',null);
    mark.disabled=false;
    if(res.error)return toast(sbMsg(res.error));
    card.remove();
    render();
  });
}

let tiryaqRealtimeChannel=null;
let tiryaqRealtimeTimer=null;
let tiryaqRealtimeLastToast=0;

function hasOpenForm(){
  const page=(location.hash.slice(1)||'home').split('?')[0];
  if(page==='add-medicine'||page==='edit-order'||page==='pharmacy-signup')return true;
  const ta=document.getElementById('bulkInventoryText');
  if(ta&&String(ta.value||'').trim())return true;
  const form=document.querySelector('#app form');
  if(form){
    const els=Array.from(form.querySelectorAll('input,textarea,select'));
    for(const el of els){
      if(el.type==='hidden'||el.disabled)continue;
      if(el.type==='checkbox'||el.type==='radio'){if(el.checked!==el.defaultChecked)return true;continue;}
      if(el.tagName==='SELECT'){if(el.selectedIndex!==el.defaultSelected)return true;continue;}
      if(String(el.value||'')!==String(el.defaultValue||''))return true;
    }
  }
  return false;
}

function handleInventoryRealtime(payload){
  try{clearTimeout(tiryaqRealtimeTimer);}catch(e){}
  tiryaqRealtimeTimer=setTimeout(async function(){
    try{
      await refreshData();
      if(hasOpenForm()){
        toast(tt('Inventory changed. Your form was left as it is.'),{duration:3500});
        return;
      }
      render();
      const now=Date.now();
      if(now-tiryaqRealtimeLastToast>10000){
        tiryaqRealtimeLastToast=now;
        toast(tt('Stock just changed. The page is up to date.'),{duration:2600});
      }
    }catch(e){console.warn('[Tiryaq] realtime refresh failed:',e&&e.message);}
  },600);
}

window.tiryaqInventoryChanged=handleInventoryRealtime;

function startInventoryRealtime(){
  if(!CONNECTED||!sb||tiryaqRealtimeChannel)return;
  try{
    tiryaqRealtimeChannel=sb.channel('tiryaq-inventory')
      .on('postgres_changes',{event:'*',schema:'public',table:'medicines'},handleInventoryRealtime)
      .subscribe();
  }catch(e){
    console.warn('[Tiryaq] realtime unavailable:',e&&e.message);
    tiryaqRealtimeChannel=null;
  }
}

function stopInventoryRealtime(){
  try{if(tiryaqRealtimeChannel&&sb)sb.removeChannel(tiryaqRealtimeChannel);}catch(e){}
  tiryaqRealtimeChannel=null;
}

function fulfillmentMinutesFor(m){
  if(!m)return null;
  const p=(db.pharmacies||[]).find(x=>String(x.uuid||'')===String(m.pharmacyId||'')||normText(x.name)===normText(m.pharmacy||''));
  const v=p?p.fulfillmentMinutes:null;
  return (v==null||!Number.isFinite(Number(v)))?null:Number(v);
}

function fulfillmentTextFor(m){
  const v=fulfillmentMinutesFor(m);
  if(v==null)return '<span style="display:block;font-size:10px;color:#93a4ae;margin-top:2px">'+escapeHtml(tt('No estimate'))+'</span>';
  return '<span style="display:block;font-size:10px;color:#6a8291;margin-top:2px">~'+v+' '+escapeHtml(tt('min'))+'</span>';
}

function otherPharmacyOptions(m){
  const same=(a,b)=>normText(a)===normText(b);
  return db.medicines.filter(x=>
    String(x.uuid||x.id)!==String(m.uuid||m.id)&&
    isMedicineFromApprovedPharmacy(x)&&
    isSellableMedicine(x)&&
    Number(x.qty)>0&&
    !pharmacyIsClosed(x.pharmacy)&&
    same(x.ingredient,m.ingredient)&&
    same(x.strength,m.strength)&&
    same(x.form,m.form)
  ).sort((a,b)=>a.price-b.price).slice(0,5);
}

function otherPharmaciesPanel(m){
  const alts=otherPharmacyOptions(m);
  if(!alts.length)return '';
  return '<div class="panel" style="margin-top:20px"><h2>'+escapeHtml(tt('Available at other pharmacies'))+'</h2>'+
    '<p style="color:var(--muted);font-size:13px;margin-top:0">'+escapeHtml(tt('This listing cannot be ordered right now. These verified pharmacies have the same medicine in stock.'))+'</p>'+
    alts.map(x=>'<div class="alt-card"><h4>'+escapeHtml(x.name)+' · '+money(x.price)+'</h4>'+
      '<p style="font-size:12px;color:var(--muted);margin:0 0 7px">'+escapeHtml(x.pharmacy)+' · '+escapeHtml(fmtKmAway(x.distance))+'</p>'+
      availabilityBadgeInline(x)+
      '<button class="btn btn-soft btn-small" style="float:right;margin-top:6px" data-action="details" data-id="'+escapeAttr(x.id)+'">'+escapeHtml(tr('view'))+'</button></div>').join('')+
    '</div>';
}

async function bindFulfillmentForm(){
  const input=document.getElementById('fulfillmentMinutes');
  const btn=document.getElementById('fulfillmentSave');
  const note=document.getElementById('fulfillmentNote');
  if(!input||!btn)return;
  const u=requireVerifiedPharmacy();
  if(!u)return;
  let current=null;
  try{
    const res=await sb.from('pharmacy_fulfillment').select('minutes').eq('pharmacy_id',u.pharmacyId).maybeSingle();
    if(res&&res.data&&res.data.minutes!=null)current=Number(res.data.minutes);
  }catch(e){}
  if(current!=null)input.value=current;
  btn.addEventListener('click',async()=>{
    const raw=String(input.value||'').trim();
    const noteEl=document.getElementById('fulfillmentNote');
    if(raw===''){
      btn.disabled=true;
      const del=await sb.from('pharmacy_fulfillment').delete().eq('pharmacy_id',u.pharmacyId);
      btn.disabled=false;
      if(del.error)return toast(sbMsg(del.error));
      if(noteEl)noteEl.textContent=tt('Cleared.');
      await refreshData();
      return;
    }
    const n=parseInt(raw,10);
    if(!Number.isFinite(n)||n<1||n>1440){if(noteEl)noteEl.textContent=tt('Enter a number between 1 and 1440.');return;}
    btn.disabled=true;
    const res=await sb.from('pharmacy_fulfillment').upsert({pharmacy_id:u.pharmacyId,minutes:n,updated_at:new Date().toISOString()});
    btn.disabled=false;
    if(res.error)return toast(sbMsg(res.error));
    if(noteEl)noteEl.textContent=tt('Saved.');
    toast(tt('Preparation time saved.'));
    await refreshData();
  });
}

function autoRequestGpsOnce(){
  try{
    if(!navigator.geolocation)return;
    if(sessionStorage.getItem('tiryaqGpsAsked'))return;
    let saved=null;
    try{saved=JSON.parse(localStorage.getItem(LOC_KEY)||'null')}catch(e){}
    if(saved&&typeof saved.lat==='number'&&!saved.approximate)return;
    const btn=document.getElementById('detectGpsBtn');
    if(!btn)return;
    sessionStorage.setItem('tiryaqGpsAsked','1');
    btn.click();
  }catch(e){}
}

function expiringSoon(m){
  const d=expiryDate(m&&m.expiry);
  if(!d)return false;
  const days=(d.getTime()-Date.now())/86400000;
  return days>=0&&days<=90;
}

async function toggleMedicineListing(uuid,next){
  const u=requireVerifiedPharmacy();
  if(!u)return;
  if(!CONNECTED)return toast(tt('Hiding a listing needs the live backend.'));
  const btn=document.querySelector('[data-action="toggle-listing"][data-uuid="'+uuid+'"]');
  if(btn)btn.disabled=true;
  let res;
  try{
    res=await sb.from('medicines').update({listing_status:next}).eq('id',uuid).select('id');
    if(!res.error&&(!res.data||!res.data.length))res={error:{message:'The update was not allowed.'}};
  }catch(err){
    res={error:{message:(err&&err.message)||'Could not update the listing.'}};
  }
  if(btn)btn.disabled=false;
  if(res&&res.error)return toast(sbMsg(res.error));
  await refreshData();
  toast(next==='disabled'?tt('Hidden from customers.'):tt('Shown to customers again.'));
  render();
}

function availabilityRank(m){
  const st=m&&m.availabilityState;
  if(st==='recently_confirmed')return 0;
  if(st==='needs_confirmation')return 1;
  if(st==='out_of_stock')return 2;
  if(st==='unavailable')return 3;
  return 1;
}

function availabilityBadgeInline(m){
  const state=m&&m.availabilityState;
  if(!state)return '';
  const when=m.lastConfirmedAt?relativeTimeText(m.lastConfirmedAt):'';
  if(state==='recently_confirmed')return '<span style="display:block;font-size:10px;font-weight:800;color:#078c7d;margin-top:3px">'+escapeHtml(tt('Confirmed')+(when?' · '+when:''))+'</span>';
  if(state==='needs_confirmation')return '<span style="display:block;font-size:10px;font-weight:700;color:#9a6c12;margin-top:3px">'+escapeHtml(tt('Needs confirmation')+(when?' · '+tt('last confirmed')+' '+when:''))+'</span>';
  return '';
}

function checkoutRequestId(pharmacyId){
  const key='tiryaqCheckoutRequest:'+pharmacyId;
  let id=null;
  try{id=sessionStorage.getItem(key);}catch(e){}
  if(!id){
    id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('req-'+Date.now()+'-'+Math.random().toString(16).slice(2));
    try{sessionStorage.setItem(key,id);}catch(e){}
  }
  return id;
}

function clearCheckoutRequestId(pharmacyId){
  try{sessionStorage.removeItem('tiryaqCheckoutRequest:'+pharmacyId);}catch(e){}
}

function availabilityBadgeHtml(m){
  const state=m&&m.availabilityState;
  if(!state)return '';
  const when=m.lastConfirmedAt?relativeTimeText(m.lastConfirmedAt):'';
  let label='',cls='';
  if(state==='recently_confirmed'){label=tt('Confirmed')+(when?' · '+when:'');cls='';}
  else if(state==='needs_confirmation'){label=tt('Needs confirmation')+(when?' · '+tt('last confirmed')+' '+when:'');cls='warn';}
  else if(state==='out_of_stock'){label=tt('Out of stock');cls='gray';}
  else {label=tt('Unavailable');cls='gray';}
  return '<br><span class="status '+cls+'" style="margin-top:6px;display:inline-block">'+escapeHtml(label)+'</span>';
}

async function confirmMedicineAvailability(uuid){
  const u=requireVerifiedPharmacy();
  if(!u)return;
  if(!CONNECTED)return toast(tt('Availability confirmation needs the live backend.'));
  const m=db.medicines.find(x=>String(x.uuid)===String(uuid));
  if(!m)return toast(tt('That listing is not in your inventory.'));
  const btn=document.querySelector('[data-action="confirm-stock"][data-uuid="'+uuid+'"]');
  if(btn)btn.disabled=true;
  let res;
  try{
    res=await sb.from('inventory_confirmations').insert({medicine_id:uuid,pharmacy_id:u.pharmacyId,confirmed_by:(currentUser()||{}).id||null,confirmed_qty:Number(m.qty)||0});
  }catch(err){
    res={error:{message:(err&&err.message)||'Could not confirm availability.'}};
  }
  if(btn)btn.disabled=false;
  if(res&&res.error)return toast(sbMsg(res.error));
  await refreshData();
  toast(tt('Availability confirmed.'));
  render();
}

const AR_TEXT={
  "), or paste rows directly below.":")، أو الصق السطور تحت.",
  ", or":"، أو",
  "6-digit code":"كود من ٦ أرقام",
  "A matching active ingredient, strength and dosage form does not prove that products are interchangeable. Ask a pharmacist or doctor before changing a medicine.":"نفس المادة الفعالة والتركيز والشكل الدوائي مش معناهم إن الأدوية بديل بعض. اسأل صيدلي أو دكتور قبل ما تغير دواك.",
  "A nearby shop, school, or landmark":"مكان قريب زي محل أو مدرسة أو علامة مميزة",
  "A rejection reason is required.":"لازم تكتب سبب الرفض.",
  "Accept, price and track every order.":"اقبل الطلبات وحدد أسعارها وتابعها.",
  "Accepted":"تم القبول",
  "Account created successfully.":"تم إنشاء الحساب.",
  "Account created, but the pharmacy application failed: ":"تم إنشاء الحساب، لكن طلب الصيدلية فشل: ",
  "Account created.":"تم إنشاء الحساب.",
  "Account created. Confirm your email, then log in.":"تم إنشاء الحساب. أكّد إيميلك وبعدين سجّل دخول.",
  "Account created. Open the confirmation email, then log in on the pharmacy login page to finish your application.":"تم إنشاء الحساب. افتح إيميل التأكيد وبعدين سجّل دخول من صفحة دخول الصيدلية عشان تكمّل طلبك.",
  "Account email":"إيميل الحساب",
  "Actions":"إجراءات",
  "Active ingredient":"المادة الفعالة",
  "Add a medicine":"إضافة دوا",
  "Add items to your cart and follow the simulated checkout and order status.":"ضيف الأدوية للسلة، وتابع خطوات الطلب وحالته.",
  "Add medicine":"إضافة دوا",
  "Added in this browser, but the database refused it: ":"اتضاف في المتصفح، لكن قاعدة البيانات رفضته: ",
  "Address":"العنوان",
  "Address:":"العنوان:",
  "Admin log in":"دخول المسؤول",
  "Administrator authorization required.":"محتاج صلاحية مسؤول.",
  "Administrator login":"دخول المسؤول",
  "Already registered?":"مسجل بالفعل؟",
  "An account or pharmacy license with these details already exists.":"فيه حساب أو ترخيص صيدلية بنفس البيانات دي بالفعل.",
  "An account with this email already exists.":"فيه حساب بالإيميل ده بالفعل.",
  "Antibiotics":"مضادات حيوية",
  "Any distance":"أي مسافة",
  "Any helpful directions for the delivery person":"أي تفاصيل تساعد اللي هيوصل الطلب",
  "Any price":"أي سعر",
  "Anytime, anywhere":"في أي وقت، وفي أي مكان",
  "Apartment, floor, or unit":"الشقة أو الدور أو الوحدة",
  "Application submitted. An administrator will review it.":"تم إرسال الطلب. المسؤول هيراجعه.",
  "Application submitted. Your documents are pending independent review.":"تم إرسال الطلب. مستنداتك قيد المراجعة المستقلة.",
  "Area / city":"المنطقة / المدينة",
  "Ask the pharmacist if you need advice.":"اسأل الصيدلي لو محتاج نصيحة.",
  "Augmentin 1g, Amoxicillin, 1000 mg, Tablet, 135, 24, 2027-10-15":"مثال: أموكسيسيلين 1 جم، أموكسيسيلين، 1000 مجم، أقراص، 135، 24، 2027-10-15",
  "Availability":"التوفر",
  "Available":"متوفر",
  "Available quantity":"الكمية المتاحة",
  "BULK PHARMACY UPLOAD":"رفع أدوية بالجملة",
  "Back in stock":"رجّعه متوفر",
  "Back to dashboard":"رجوع للوحة التحكم",
  "Best price":"أفضل سعر",
  "Best prices for your health":"أفضل الأسعار لصحتك",
  "Blood Pressure":"ضغط الدم",
  "Browse":"تصفح",
  "Cancel":"إلغاء",
  "Cannot deliver":"مش قادر أوصل",
  "Cannot list an expired medicine. Please enter a valid future expiry date.":"مش ممكن تنشر دوا منتهي الصلاحية. اكتب تاريخ صلاحية سليم في المستقبل.",
  "Capsule":"كبسولات",
  "Certified products for your safety":"منتجات معتمدة لسلامتك",
  "Choose an image for the preview (stored only in this browser session).":"اختر صورة للمعاينة (بتتخزن في الجلسة دي بس).",
  "Close now (stop orders)":"اقفل دلوقتي (وقف الطلبات)",
  "Closing now":"قافل دلوقتي",
  "Compare nearby options":"قارن بين الصيدليات القريبة",
  "Competitive Prices":"أسعار منافسة",
  "Confirm password":"تأكيد كلمة السر",
  "Contact Us":"اتصل بنا",
  "Contact and responsible pharmacist":"التواصل والصيدلي المسؤول",
  "Continue without an account (browse and fill a cart)":"كمّل من غير حساب (تصفح واملأ السلة)",
  "Could not get your location.":"معرفتش أجيب موقعك.",
  "Could not save: ":"معرفتش أحفظ: ",
  "Could not save: browser storage is full. Remove large uploads and try again.":"معرفتش أحفظ: مساحة المتصفح مليانة. امسح الملفات الكبيرة وجرب تاني.",
  "Could not submit your pharmacy application: ":"معرفتش أبعت طلب الصيدلية: ",
  "Cream":"كريم",
  "Create account":"إنشاء الحساب",
  "Create your account":"اعمل حسابك",
  "Customer location & nearest pharmacy":"موقعك وأقرب صيدلية",
  "Customer login":"دخول العملاء",
  "Customer?":"عميل؟",
  "Delete":"حذف",
  "Delivery fee (EGP)":"رسوم التوصيل (جنيه)",
  "Delivery radius (km)":"نطاق التوصيل (كم)",
  "Delivery radius saved: ":"تم حفظ نطاق التوصيل: ",
  "Demo OTP generated. Production SMS verification is not connected.":"تم توليد كود تجريبي. التحقق بالرسائل مش متوصل في النسخة دي.",
  "Demo credentials are provided in the project README. Replace this with server-managed admin authentication before deployment.":"بيانات الدخول التجريبية موجودة في README المشروع. لازم تتغير لدخول آمن من السيرفر قبل النشر.",
  "Details":"التفاصيل",
  "Distance":"المسافة",
  "Do you have a chronic disease?":"عندك مرض مزمن؟",
  "Do you need medicine?":"محتاج دوا؟",
  "Dosage form / medicine type":"الشكل الدوائي / نوع الدوا",
  "Drops":"قطرة",
  "EGP":"جنيه",
  "Each document must be 1 MB or smaller.":"كل مستند لازم يكون ١ ميجا أو أقل.",
  "Edit":"تعديل",
  "Edit pharmacy profile":"تعديل بيانات الصيدلية",
  "Editing an order is not available yet. You can cancel it and order again.":"تعديل الطلب مش متاح لسه. تقدر تلغيه وتطلب تاني.",
  "Effervescent tablet":"أقراص فوارة",
  "Egypt":"مصر",
  "Email":"الإيميل",
  "Email address":"الإيميل",
  "Enter OTP":"اكتب الكود",
  "Enter a delivery address for delivery orders.":"اكتب عنوان التوصيل لطلبات التوصيل.",
  "Enter a delivery radius in km.":"اكتب نطاق التوصيل بالكيلومتر.",
  "Enter a medicine name, an ingredient, or a symptom like headache.":"اكتب اسم الدوا، أو المادة الفعالة، أو العَرَض زي الصداع.",
  "Enter a phone number first.":"اكتب رقم الموبايل الأول.",
  "Enter a valid price greater than 0.":"اكتب سعر صحيح أكبر من صفر.",
  "Enter accurate listing details for your inventory.":"اكتب بيانات دقيقة لدواك.",
  "Enter medicine type manually":"اكتب نوع الدوا بنفسك",
  "Enter the pharmacy name.":"اكتب اسم الصيدلية.",
  "Enter the price first.":"اكتب السعر الأول.",
  "Enter your details to create your Tryaq account.":"اكتب بياناتك عشان تعمل حسابك في Tryaq.",
  "Expired":"منتهي الصلاحية",
  "Expired medicines cannot be ordered.":"مش ممكن تطلب أدوية منتهية الصلاحية.",
  "Expiry date":"تاريخ الصلاحية",
  "Explore all listings →":"شوف كل الأدوية →",
  "Featured medicine listings":"أدوية مميزة",
  "Filter results":"تصفية النتايج",
  "Final price from the pharmacy:":"السعر النهائي من الصيدلية:",
  "Find a pharmacy near you":"لاقي صيدلية قريبة منك",
  "Find cheaper alternatives":"دوّر على بدائل أرخص",
  "Find medicine":"ابحث عن دوا",
  "Find your medicine":"دوّر على دواك",
  "Form: Capsule":"الشكل: كبسولات",
  "Form: Cream":"الشكل: كريم",
  "Form: Drops":"الشكل: قطرة",
  "Form: Effervescent tablet":"الشكل: أقراص فوارة",
  "Form: Inhaler":"الشكل: بخاخة",
  "Form: Injection":"الشكل: حقن",
  "Form: Syrup":"الشكل: شراب",
  "Form: Tablet":"الشكل: أقراص",
  "From search to a clearer choice, all in one convenient experience.":"من البحث لحد ما تختار بثقة، كله في تجربة واحدة سهلة.",
  "Full name":"الاسم بالكامل",
  "GPS location detected. Showing nearest pharmacies.":"تم تحديد موقعك. بنعرض أقرب الصيدليات.",
  "Geolocation is not supported in this browser. Enter your area above.":"المتصفح ده مش بيدعم تحديد الموقع. اكتب منطقتك فوق.",
  "Go to Cart":"روح للسلة",
  "HOW IT WORKS":"إزاي بيشتغل",
  "Helping you discover nearby pharmacies and compare medicine prices in one simple place.":"نساعدك تلاقي الصيدليات القريبة منك وتقارن أسعار الأدوية في مكان واحد بسيط.",
  "Home":"الرئيسية",
  "I confirm that the submitted information is accurate and agree to independent license verification.":"أأكد إن البيانات صحيحة وأوافق على التحقق من الترخيص بشكل مستقل.",
  "Import problem: ":"مشكلة في الاستيراد: ",
  "In stock":"متوفر",
  "In-stock listings only":"المتوفر بس",
  "Incorrect password.":"كلمة السر غلط.",
  "Ingredient: Ascorbic acid":"المادة الفعالة: فيتامين سي",
  "Ingredient: Ibuprofen":"المادة الفعالة: إيبوبروفين",
  "Ingredient: Paracetamol":"المادة الفعالة: باراسيتامول",
  "Injection":"حقن",
  "Invalid demo administrator credentials.":"بيانات دخول المسؤول التجريبية غلط.",
  "Items":"الأصناف",
  "Items total":"إجمالي الأصناف",
  "Keep at least 1 item in the order or click Cancel order instead.":"سيب صنف واحد على الأقل في الطلب، أو دوس إلغاء الطلب.",
  "License number":"رقم الترخيص",
  "License:":"الترخيص:",
  "Location":"الموقع",
  "Location / address":"الموقع / العنوان",
  "Location permission denied or unavailable. Enter your street/area manually.":"تم رفض إذن الموقع أو مش متاح. اكتب الشارع/المنطقة بنفسك.",
  "Location saved.":"تم حفظ الموقع.",
  "Location updated for nearby pharmacy recommendations.":"تم تحديث الموقع عشان نرشح أقرب الصيدليات.",
  "Log in":"دخول",
  "Log in to manage your pharmacy’s stock and orders.":"سجّل دخول عشان تدير مخزون صيدليتك وطلباتها.",
  "Log in, or create a new account if you are a customer.":"سجّل دخول، أو اعمل حساب جديد لو انت عميل.",
  "Log out":"خروج",
  "Logged out.":"تم تسجيل الخروج.",
  "Low stock":"كمية قليلة",
  "Low-stock alert":"تنبيه: كمية قليلة",
  "Lower-priced listings with the same ingredient":"بدائل أرخص بنفس المادة الفعالة",
  "Lower-priced matches share the same active ingredient, strength and dosage form. A shared ingredient does not prove two products are interchangeable, so ask a pharmacist.":"البدائل الأرخص بتشترك في نفس المادة الفعالة والتركيز والشكل الدوائي. اشتراك المادة الفعالة مش معناه إن الدواين بديلين لبعض، فاسأل الصيدلي.",
  "Lowest price":"أرخص سعر",
  "Manage inventory":"إدارة المخزون",
  "Map location":"الموقع على الخريطة",
  "Mark out of stock":"علّمه غير متوفر",
  "Maximum distance":"أقصى مسافة",
  "Maximum price (EGP)":"أقصى سعر (جنيه)",
  "Medicine":"الدوا",
  "Medicine details":"تفاصيل الدوا",
  "Medicine inventory":"مخزون الأدوية",
  "Medicine listing deleted.":"تم حذف الدوا.",
  "Medicine listing saved.":"تم حفظ الدوا.",
  "Medicine name":"اسم الدوا",
  "Medicine name or active ingredient":"اسم الدوا أو المادة الفعالة",
  "Medicine not found.":"الدوا مش موجود.",
  "Medicine photo":"صورة الدوا",
  "NEARBY PHARMACY RECOMMENDATION":"أقرب صيدلية مقترحة",
  "Nearby Pharmacies":"صيدليات قريبة",
  "Nearby pharmacies":"صيدليات قريبة",
  "Nearest":"الأقرب",
  "Nearest Branches":"أقرب الفروع",
  "Nearest pharmacy":"أقرب صيدلية",
  "New orders":"طلبات جديدة",
  "No":"لا",
  "No account found with this email. Please sign up first.":"مفيش حساب بالإيميل ده. اعمل حساب الأول.",
  "No file selected":"مفيش ملف مختار",
  "No lower-priced match found.":"مفيش بديل أرخص.",
  "No orders to show":"مفيش طلبات",
  "No prescriptions yet":"مفيش روشتات لسه",
  "Not expired":"مش منتهي",
  "Not set yet. This button saves where you are right now, so tap it only while you are inside the pharmacy. If you are somewhere else, set it later from Pharmacy profile with the map.":"لسه مش متسجل. الزرار ده بيسجل مكانك دلوقتي، فدوس عليه وانت جوه الصيدلية بس. لو انت في مكان تاني، سجّله بعدين من بيانات الصيدلية بالخريطة.",
  "ORDER PLACED IN DEMO":"تم الطلب (نسخة تجريبية)",
  "Offer a substitute for an item":"اقترح بديل لصنف",
  "Only Pending orders can be edited.":"الطلبات اللي قيد الانتظار بس هي اللي تتعدل.",
  "Only customer accounts can place orders.":"الطلبات بتتعمل من حسابات العملاء بس.",
  "Only list medicines that your pharmacy is authorized to supply. This prototype does not validate licenses or medicine authenticity.":"انشر الأدوية اللي صيدليتك مرخصة تبيعها بس. النسخة دي مش بتتحقق من التراخيص ولا من أصالة الأدوية.",
  "Open":"مفتوحة",
  "Open for orders":"مفتوحة للطلبات",
  "Open orders":"فتح الطلبات",
  "Or paste medicine rows (CSV / TSV / JSON)":"أو الصق سطور الأدوية (CSV / TSV / JSON)",
  "Order accepted. Set the price next.":"تم قبول الطلب. حدد السعر بعدين.",
  "Order cancelled and stock restored.":"تم إلغاء الطلب ورجع المخزون.",
  "Order cancelled. The pharmacy has been notified and the stock was restored.":"تم إلغاء الطلب. الصيدلية اتخطرت والمخزون رجع.",
  "Order history":"سجل الطلبات",
  "Order moved to ":"تم نقل الطلب إلى ",
  "Order not found.":"الطلب مش موجود.",
  "Order now and get it delivered to your door.":"اطلب دلوقتي واستلمه على بابك.",
  "Order problem: ":"مشكلة في الطلب: ",
  "Order rejected.":"تم رفض الطلب.",
  "Order status updated.":"تم تحديث حالة الطلب.",
  "Order updated.":"تم تحديث الطلب.",
  "Orders":"الطلبات",
  "Orders to deliver":"طلبات للتسليم",
  "Other":"أخرى",
  "Out of stock":"غير متوفر",
  "Overview":"نظرة عامة",
  "PDF or image, up to 1 MB in this demo.":"PDF أو صورة، لحد ١ ميجا في النسخة التجريبية.",
  "PDF or image, up to 1 MB in this demo. Documents are stored locally in this browser and are not securely uploaded to a server.":"PDF أو صورة، لحد ١ ميجا في النسخة التجريبية. المستندات بتتخزن في المتصفح ده محليًا ومش مرفوعة على سيرفر آمن.",
  "PHARMACY VERIFICATION":"توثيق الصيدلية",
  "POPULAR NEAR YOU":"الأكثر طلبًا قريب منك",
  "Pain Relief":"مسكنات",
  "Password":"كلمة السر",
  "Passwords do not match.":"كلمتين السر مش زي بعض.",
  "Paste a link to the photo. It shows on the medicine card and the details page.":"الصق لينك الصورة. هتظهر في كارت الدوا وصفحة التفاصيل.",
  "Pending":"قيد الانتظار",
  "Pharmacy":"الصيدلية",
  "Pharmacy account not found.":"حساب الصيدلية مش موجود.",
  "Pharmacy added.":"تم إضافة الصيدلية.",
  "Pharmacy application submitted.":"تم إرسال طلب الصيدلية.",
  "Pharmacy details":"بيانات الصيدلية",
  "Pharmacy information":"بيانات الصيدلية",
  "Pharmacy license document":"مستند ترخيص الصيدلية",
  "Pharmacy location":"موقع الصيدلية",
  "Pharmacy location captured.":"تم تسجيل موقع الصيدلية.",
  "Pharmacy log in":"دخول الصيدلية",
  "Pharmacy login":"دخول الصيدلية",
  "Pharmacy name":"اسم الصيدلية",
  "Pharmacy not found.":"الصيدلية مش موجودة.",
  "Pharmacy orders":"طلبات الصيدلية",
  "Pharmacy profile":"بيانات الصيدلية",
  "Pharmacy sign up":"تسجيل صيدلية",
  "Pharmacy status updated to ":"تم تحديث حالة الصيدلية إلى ",
  "Phone number":"رقم الموبايل",
  "Phone verification (demo OTP)":"تأكيد رقم الموبايل (كود تجريبي)",
  "Photo of the box (optional)":"صورة العلبة (اختياري)",
  "Photos customers send will appear here.":"صور الروشتات اللي العملاء هيبعتوها هتظهر هنا.",
  "Photos customers sent to your pharmacy.":"صور الروشتات اللي العملاء بعتوها لصيدليتك.",
  "Pick a different medicine as the substitute.":"اختر دوا تاني كبديل.",
  "Pick the item, the substitute and its price.":"اختر الصنف والبديل وسعره.",
  "Pick the spot on the map first.":"حدد المكان على الخريطة الأول.",
  "Place your order":"اطلب",
  "Please choose a medicine file or enter valid medicine rows first.":"اختر ملف أدوية أو اكتب سطور أدوية صحيحة الأول.",
  "Please enter the medicine type manually.":"اكتب نوع الدوا بنفسك.",
  "Please enter your location or street.":"اكتب موقعك أو الشارع.",
  "Please specify your chronic disease(s)":"اكتب المرض المزمن",
  "Popular Searches":"الأكثر بحثًا",
  "Popular medicines from pharmacies near you.":"أدوية مشهورة من صيدليات قريبة منك.",
  "Preparing":"جاري التجهيز",
  "Preparing →":"جاري التجهيز →",
  "Prescriptions":"الروشتات",
  "Prescriptions you sent":"الروشتات اللي بعتها",
  "Price":"السعر",
  "Price (EGP)":"السعر (جنيه)",
  "Price sent:":"السعر المرسل:",
  "Price sent: ":"تم إرسال السعر: ",
  "Prices, availability and delivery times are set by the pharmacy.":"الأسعار والتوفر ووقت التوصيل بتحددها الصيدلية.",
  "Professional credentials / registration number":"رقم القيد / التسجيل المهني",
  "Professional credentials document (optional)":"مستند التسجيل المهني (اختياري)",
  "Professional registration details":"بيانات التسجيل المهني",
  "Profile details and verification state.":"بيانات الصيدلية وحالة التوثيق.",
  "Put your pharmacy on the map so customers can see how far away you are.":"حط صيدليتك على الخريطة عشان العملاء يشوفوا بعدها عنهم.",
  "Quality you can rely on":"جودة تقدر تعتمد عليها",
  "Quantity":"الكمية",
  "Quantity must be a whole number, 0 or more.":"الكمية لازم تكون رقم صحيح، صفر أو أكتر.",
  "Quick Links":"روابط سريعة",
  "Quick actions":"إجراءات سريعة",
  "Quote sent to the customer.":"تم إرسال السعر للعميل.",
  "RESTRICTED ACCESS":"دخول مقيد",
  "Ready to deliver":"جاهز للتسليم",
  "Ready →":"جاهز →",
  "Reason…":"السبب…",
  "Recommended nearby pharmacy:":"الصيدلية المقترحة القريبة:",
  "Register your pharmacy":"سجّل صيدليتك",
  "Reply sent to the customer.":"تم إرسال الرد للعميل.",
  "Responsible pharmacist full name":"اسم الصيدلي المسؤول بالكامل",
  "Responsible pharmacist:":"الصيدلي المسؤول:",
  "Review illustrative prices, pharmacy distance, availability and delivery estimates.":"شوف الأسعار التقديرية والمسافة والتوفر ووقت التوصيل.",
  "Review the listing and pharmacy information.":"شوف تفاصيل الدوا والصيدلية.",
  "Safe & Secure Medicines":"أدوية آمنة وموثوقة",
  "Sample CSV template downloaded.":"تم تحميل نموذج CSV.",
  "Save medicine":"حفظ الدوا",
  "Save radius":"حفظ النطاق",
  "Save this location":"حفظ الموقع",
  "Saved, but the photo needs the SQL step first.":"تم الحفظ، لكن الصورة محتاجة خطوة SQL الأول.",
  "Saving takes effect straight away: your pharmacy appears on the customer map and gets a distance in search results.":"الحفظ بيسري على طول: صيدليتك هتظهر على خريطة العملاء ويبقى ليها مسافة في نتايج البحث.",
  "Search":"بحث",
  "Search a street or the pharmacy name":"ابحث باسم الشارع أو الصيدلية",
  "Search for medicine...":"ابحث عن دوا...",
  "Search medicines, ingredients or symptoms and compare nearby pharmacies.":"ابحث باسم الدوا أو المادة الفعالة أو العَرَض، وقارن بين الصيدليات القريبة منك.",
  "Search your medicine":"ابحث عن دواك",
  "Search ⌕":"بحث ⌕",
  "Select an option":"اختر",
  "Send a one-time code to verify the phone number. In this front-end prototype, the code is simulated and displayed on screen; production must use an SMS provider and server-side verification.":"ابعت كود لمرة واحدة لتأكيد رقم الموبايل. في النسخة التجريبية الكود بيظهر على الشاشة، وفي الحقيقة لازم مزود رسائل وتحقق من السيرفر.",
  "Send demo OTP":"ابعت الكود التجريبي",
  "Send offer":"ابعت العرض",
  "Send price to customer":"ابعت السعر للعميل",
  "Set map location":"تحديد الموقع على الخريطة",
  "Set the final price":"حدد السعر النهائي",
  "Shop from top pharmacies near you and get your medicines delivered quickly.":"اطلب من أفضل الصيدليات القريبة منك واستلم دواك بسرعة.",
  "Short description (optional)":"وصف قصير (اختياري)",
  "Sign in":"دخول",
  "Sign in as a customer to send a prescription.":"سجّل دخول كعميل عشان تبعت روشتة.",
  "Sign up":"حساب جديد",
  "Signed in, but your profile could not be loaded.":"تم الدخول، لكن معرفتش أحمل بياناتك.",
  "Signed in, but your profile could not be loaded: ":"تم الدخول، لكن معرفتش أحمل بياناتك: ",
  "Signup started. Check your email to confirm your account.":"بدأنا التسجيل. شوف إيميلك لتأكيد حسابك.",
  "Start Order":"ابدأ الطلب",
  "Stock":"المخزون",
  "Stock status":"حالة المخزون",
  "Street and number":"الشارع والرقم",
  "Street name, building number":"اسم الشارع ورقم العمارة",
  "Strength":"التركيز",
  "Submit for verification →":"ابعت للتوثيق →",
  "Submit your pharmacy details for independent review. Your account will remain pending until an administrator verifies the license.":"ابعت بيانات صيدليتك للمراجعة. حسابك هيفضل قيد الانتظار لحد ما المسؤول يتحقق من الترخيص.",
  "Substitute name":"اسم البديل",
  "Substitute offer sent to the customer.":"تم إرسال عرض البديل للعميل.",
  "Sugar Test":"تحليل السكر",
  "Support: 9 AM - 5 PM":"الدعم: من ٩ ص إلى ٥ م",
  "Syrup":"شراب",
  "Tablet":"أقراص",
  "Tap Use my GPS location so Tiryaq can rank pharmacies by distance and recommend the closest option.":"دوس على «استخدم موقعي» عشان Tryaq يرتب الصيدليات حسب المسافة ويقترح الأقرب.",
  "Tap the map to drop the pin on your pharmacy, or search above. You do not have to be there.":"دوس على الخريطة عشان تحط الدبوس على صيدليتك، أو ابحث فوق. مش لازم تكون موجود هناك.",
  "Thank you!":"شكرًا!",
  "This account is not an administrator.":"الحساب ده مش مسؤول.",
  "This browser cannot share a location.":"المتصفح ده مش قادر يشارك الموقع.",
  "This login is not a customer account. Use the appropriate account portal.":"الدخول ده مش لحساب عميل. استخدم بوابة الحساب المناسبة.",
  "This medicine is currently out of stock.":"الدوا ده غير متوفر حاليًا.",
  "This order can no longer be cancelled.":"الطلب ده مبقاش ينفع يتلغي.",
  "This order can no longer be edited.":"الطلب ده مبقاش ينفع يتعدل.",
  "This pharmacy is closed right now. Try another one.":"الصيدلية دي مقفولة دلوقتي. جرب صيدلية تانية.",
  "This pharmacy is not currently verified.":"الصيدلية دي مش موثقة حاليًا.",
  "This saves where you are standing right now. Only tap it if you are inside the pharmacy. If you are somewhere else, use the map below and move the pin to the pharmacy.":"ده بيسجل مكانك دلوقتي. دوس عليه وانت جوه الصيدلية بس. لو انت في مكان تاني، استخدم الخريطة تحت وحرّك الدبوس على الصيدلية.",
  "Three simple steps":"ثلاث خطوات بسيطة",
  "Too far":"بعيد جدًا",
  "Track your previous orders.":"تابع طلباتك السابقة.",
  "Trusted Pharmacies":"صيدليات موثوقة",
  "Trusted Pharmacy Network":"شبكة صيدليات موثوقة",
  "Type a street or the pharmacy name first.":"اكتب الشارع أو اسم الصيدلية الأول.",
  "Unknown address. Pick one of the suggested areas from the list.":"العنوان مش معروف. اختر منطقة من اللي في القايمة.",
  "Updated.":"تم التحديث.",
  "Upload a":"ارفع ملف",
  "Upload a prescription":"ارفع روشتة",
  "Upload medicines file to inventory":"ارفع ملف أدوية للمخزون",
  "Use a PDF, JPG or PNG document.":"استخدم مستند PDF أو JPG أو PNG.",
  "Use my current location":"استخدم موقعي الحالي",
  "Verification status is managed by the administrator.":"حالة التوثيق بيديرها المسؤول.",
  "Verified":"موثّقة",
  "Verify the phone number with the current OTP first.":"أكّد رقم الموبايل بالكود الحالي الأول.",
  "View details":"التفاصيل",
  "View order history":"شوف سجل الطلبات",
  "Vitamin":"فيتامينات",
  "Welcome back":"أهلًا بيك تاني",
  "Welcome back!":"أهلًا بيك تاني!",
  "Where is your pharmacy?":"صيدليتك فين؟",
  "Within 2 km":"أقل من ٢ كم",
  "Within 3 km":"أقل من ٣ كم",
  "Within 5 km":"أقل من ٥ كم",
  "Workspace":"لوحة التحكم",
  "Write a reply first.":"اكتب رد الأول.",
  "Yes":"نعم",
  "You are open and receiving orders.":"صيدليتك مفتوحة وبتستقبل طلبات.",
  "You can only change your own listings.":"تقدر تغير أدويتك انت بس.",
  "You can only delete your own pharmacy listings.":"تقدر تحذف أدوية صيدليتك انت بس.",
  "You can only edit your own pharmacy listings.":"تقدر تعدل أدوية صيدليتك انت بس.",
  "You have not sent a prescription yet.":"لسه مبعبتش روشتة.",
  "Your Health ... Our Care":"صحتك ... في رعايتنا",
  "Your contact number":"رقم التواصل بتاعك",
  "Your health .. closer to you":"صحتك .. أقرب ليك",
  "Your order history will appear here.":"سجل طلباتك هيظهر هنا.",
  "Your orders, stock and listing in one place.":"طلباتك ومخزونك وبياناتك في مكان واحد.",
  "Your simulated order has been created successfully.":"تم إنشاء طلبك التجريبي بنجاح.",
  "call":"اتصال",
  "e.g. 500 mg":"مثال: ٥٠٠ مجم",
  "e.g. Cure Pharmacy":"مثال: صيدلية الشفاء",
  "e.g. Damanhur, Beheira":"مثال: دمنهور، البحيرة",
  "e.g. Inhaler, Suppository, Ointment":"مثال: بخاخة، لبوس، مرهم",
  "file containing your pharmacy's medicines (":"فيه أدوية صيدليتك (",
  "https://... a link to a photo of the medicine":"https://... لينك صورة الدوا",
  "name, ingredient, strength, form, price, qty, expiry":"الاسم، المادة الفعالة، التركيز، الشكل، السعر، الكمية، الصلاحية",
  "or":"أو",
  "verified":"موثّقة",
  "© 2026 Tryaq. Front-end prototype only. Medicine availability, prices, locations and orders are simulated.":"© 2026 Tryaq. نسخة تجريبية للواجهة بس. توفر الأدوية والأسعار والمواقع والطلبات كلها بيانات تجريبية.",
  "· Delivery":"· توصيل",
  "· Pickup":"· استلام من الفرع",
  "‹ See All":"‹ عرض الكل",
  "✓ Accept":"✓ قبول",
  "✕ Reject":"✕ رفض",
  "⬇ Download CSV template":"⬇ تحميل نموذج CSV",
  "＋ Add medicine":"＋ إضافة دوا",
  "＋ Add to cart":"＋ ضيف للسلة",
  "＋ Add uploaded medicines to inventory":"＋ ضيف الأدوية المرفوعة للمخزون",
  "📁 Choose medicines file":"📁 اختر ملف الأدوية",
  "📄 Upload a PDF price list":"📄 ارفع قائمة أسعار PDF",
  "📍 Use my GPS location":"📍 استخدم موقعي الحالي",
  "📍 Use my location":"📍 استخدم موقعي",
};
const AR_RULES=[
  [new RegExp("^(\\d+) results found$"),"$1 نتيجة"],
  [new RegExp("^(\\d+) pharmacy options$"),"$1 صيدلية"],
  [new RegExp("^Your medicines \\((\\d+)\\)$"),"أدويتك ($1)"],
  [new RegExp("^(\\d+) waiting$"),"$1 في الانتظار"],
  [new RegExp("^(\\d+) in progress$"),"$1 جاري التنفيذ"],
  [new RegExp("^(\\d+) delivered$"),"$1 تم التسليم"],
  [new RegExp("^Manage and upload listings for (.+)\\.$"),"إدارة ورفع أدوية $1."],
  [new RegExp("^Ingredient: (.+)$"),"المادة الفعالة: $1"],
  [new RegExp("^Strength: (.+)$"),"التركيز: $1"],
  [new RegExp("^Form: (.+)$"),"الشكل: $1"],
  [new RegExp("^Saved: (.+)\\. Customers see you on the map with a distance\\.$"),"متسجل: $1. العملاء بيشوفوك على الخريطة مع المسافة."],
  [new RegExp("^No coordinates saved yet, so customers see \"distance unknown\" for your pharmacy\\.$"),"لسه مفيش موقع متسجل، فالعملاء بيشوفوا «المسافة غير معروفة» لصيدليتك."],
  [new RegExp("^No location saved yet\\. Customers see \"distance unknown\" and your pharmacy ranks last in nearby searches\\.$"),"لسه مفيش موقع متسجل. العملاء بيشوفوا «المسافة غير معروفة» وصيدليتك بتبقى الأخيرة في نتايج البحث القريب."],
  [new RegExp("^🔔 New order waiting: (.+)$"),"🔔 طلب جديد مستني: $1"],
  [new RegExp("^(.+) — review your inventory\\.$"),"$1 — راجع مخزونك."],
  [new RegExp("^away \\((.+) · Est\\. delivery:$"),"بعيد ($1 · وقت التوصيل المتوقع:"],
  [new RegExp("^· (\\d+) in-stock medicines\\.$"),"· $1 دوا متوفر."],
  [new RegExp("^\\(includes (.+) EGP delivery\\)$"),"(شامل $1 جنيه توصيل)"],
  [new RegExp("^Expiry: (.+) · In stock: (\\d+) · Not expired$"),"الصلاحية: $1 · متوفر: $2 · مش منتهي"],
  [new RegExp("^Expiry: (.+) · In stock: (\\d+) · Expired$"),"الصلاحية: $1 · متوفر: $2 · منتهي الصلاحية"],
  [new RegExp("^📍 (.+) away$"),"📍 $1 بعيد"],
];
function arLookup(s){
  if(Object.prototype.hasOwnProperty.call(AR_TEXT,s))return AR_TEXT[s];
  for(let i=0;i<AR_RULES.length;i++){if(AR_RULES[i][0].test(s))return s.replace(AR_RULES[i][0],AR_RULES[i][1]);}
  return null;
}
function arBidi(node){
  if(!node||node.nodeType!==3)return;
  const raw=node.nodeValue;if(!raw)return;
  if(raw.indexOf('\u2066')===0)return;
  const s=raw.trim();if(!s)return;
  if(!/[A-Za-z]/.test(s))return;
  if(/[\u0600-\u06FF]/.test(s))return;
  const i=raw.indexOf(s);
  node.nodeValue=raw.slice(0,i)+'\u2066'+s+'\u2069'+raw.slice(i+s.length);
}
function arNode(node){
  if(!node||node.nodeType!==3)return;
  const raw=node.nodeValue;if(!raw)return;
  const s=raw.trim();if(!s)return;
  const out=arLookup(s);
  if(out!=null&&out!==s){node.nodeValue=raw.replace(s,out);}
  arBidi(node);
}
function applyArabic(root){
  if(language!=='ar'||!root)return;
  if(root.nodeType===3){const p0=root.parentElement;const t0=p0?(p0.tagName||'').toUpperCase():'';if(t0==='SCRIPT'||t0==='STYLE')return;arNode(root);return;}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  const tag=(root.tagName||'').toUpperCase();
  if(tag==='SCRIPT'||tag==='STYLE')return;
  try{
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
    const nodes=[];let n2;while(n2=w.nextNode())nodes.push(n2);
    nodes.forEach(x=>{const p=x.parentElement;const t=p?(p.tagName||'').toUpperCase():'';if(t==='SCRIPT'||t==='STYLE')return;arNode(x)});
  }catch(e){}
  if(root.querySelectorAll){
    root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el=>{
      ['placeholder','title','aria-label'].forEach(a=>{
        let v=null;try{v=el.getAttribute(a)}catch(e){}
        if(!v)return;
        const out=arLookup(v.trim());
        if(out!=null&&out!==v)el.setAttribute(a,out);
      });
    });
  }
}
let arObserver=null;let arBusy=false;
function startArabicObserver(){
  if(arObserver||typeof MutationObserver==='undefined')return;
  arObserver=new MutationObserver(muts=>{
    if(language!=='ar'||arBusy)return;
    arBusy=true;
    try{
      for(const m of muts){
        if(m.type==='characterData'){arNode(m.target);continue;}
        if(m.addedNodes)m.addedNodes.forEach(nd=>applyArabic(nd));
      }
    }finally{arBusy=false;arObserver.takeRecords();}
  });
  arObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
}
let arCssDone=false;
function ensureArabicCSS(){
  if(arCssDone)return;arCssDone=true;
  const st=document.createElement('style');
  st.textContent='html[dir="rtl"] *{letter-spacing:normal !important}html[dir="rtl"] .eyebrow,html[dir="rtl"] .step-num{text-transform:none !important}';
  document.head.appendChild(st);
}

function normalizeSearch(s){let x=normText(s);const aliases={'بانادول':'panadol','بنادول':'panadol','باراسيتامول':'paracetamol','باراسيتامول':'paracetamol','سيتال':'cetal','فيتامين سي':'vitamin c','فيتامين د':'vitamin d3','ايبوبروفين':'ibuprofen','ايبوبروفين':'ibuprofen','سيتريزين':'cetirizine','لوراتادين':'loratadine','اوميبرازول':'omeprazole','أوميبرازول':'omeprazole','محلول جفاف':'oral rehydration salts','محلول معالجة الجفاف':'oral rehydration salts','كلوتريمازول':'clotrimazole','زنك':'zinc','كالسيوم':'calcium'};Object.keys(aliases).forEach(a=>{if(x.includes(a))x=x.replaceAll(a,aliases[a])});return x}
function setLanguage(){language=language==='en'?'ar':'en';localStorage.setItem('tiryaqLanguage',language);render()}

let toastTimer=null;function toast(msg,opts={}){const el=document.getElementById('toast');if(!el)return;clearTimeout(toastTimer);if(opts.actionHref&&opts.actionLabel){el.innerHTML=`<span>${escapeHtml(msg)}</span><button type="button" class="toast-btn" data-go="${escapeAttr(opts.actionHref)}">${escapeHtml(opts.actionLabel)}</button>`;const btn=el.querySelector('.toast-btn');if(btn)btn.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();el.classList.remove('show');const targetHash=btn.dataset.go.replace(/^#/, '');go(targetHash);render()})}else{el.textContent=msg}el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),opts.duration||4500)}
function go(page){location.hash=page}
function currentUser(){try{return JSON.parse(localStorage.getItem('tiryaqSession')||'null')}catch(e){return null}}
function setSession(user){const {passwordHash,password,licenseDocument,credentialDocument,verificationHistory,...safe}=user||{};const before=(currentUser()||{}).id||null;try{localStorage.setItem('tiryaqSession',JSON.stringify(safe))}catch(e){console.warn('[Tiryaq] Could not store session:',e)}
  const after=(user||{}).id||null;
  if(before!==after){
    db.cart=readCart(cartKeyFor(user));
    if(user&&user.type==='customer')adoptGuestCart();
  }
}
function pharmacyAccount(){const session=currentUser();if(!session||session.type!=='pharmacy')return null;return db.users.find(u=>u.type==='pharmacy'&&normText(u.email)===normText(session.email))||session}
function pharmacyStatus(u){return u?.verificationStatus||(u?.verified===false?'pending':'verified')}
function isMedicineFromApprovedPharmacy(m){
  if(!m)return false;
  if(m.listingStatus==='disabled')return false;
  const name=m.pharmacy||'';
  const owner=(db.users||[]).find(u=>u.type==='pharmacy'&&normText(u.pharmacyName)===normText(name));
  if(owner)return pharmacyStatus(owner)==='verified';
  const list=db.pharmacies||[];
  if(m.pharmacyId)return list.some(p=>!!p.uuid&&String(p.uuid)===String(m.pharmacyId));
  return list.some(p=>normText(p.name)===normText(name));
}
function requireVerifiedPharmacy(){const u=pharmacyAccount();if(!u){go('pharmacy-login');return null;}const status=pharmacyStatus(u);if(status!=='verified'){toast(status==='pending'?'Your pharmacy is pending independent verification. Pharmacy tools are locked.':`Your pharmacy account is ${status}. Contact support for assistance.`);go('pharmacy-dashboard');return null;}return u}
function auditPharmacyChange(u,status,by,note=''){u.verificationStatus=status;u.verified=status==='verified';u.updatedAt=new Date().toISOString();u.verificationHistory=u.verificationHistory||[];u.verificationHistory.push({status,at:u.updatedAt,by,note});save();}
function adminPage(){const session=currentUser();if(!session||session.type!=='admin'){go('admin-login');return;}const requests=db.users.filter(u=>u.type==='pharmacy').sort((a,b)=>(pharmacyStatus(a)==='pending'?0:1)-(pharmacyStatus(b)==='pending'?0:1));const counts=['pending','verified','rejected','suspended'].map(st=>({st,n:requests.filter(u=>pharmacyStatus(u)===st).length}));shell(`<div class="page-head"><div class="container"><h1>Pharmacy requests</h1><p>Accept or reject the pharmacies that registered on Tryaq. Pending requests are first.</p><div class="inline-actions" style="margin-top:14px"><a class="btn btn-outline btn-small" href="#admin-inventory">${tt('Inventory monitoring')}</a></div></div></div><main class="content"><div class="container"><div class="stats">${counts.map(x=>`<div class="stat"><span>${x.st[0].toUpperCase()+x.st.slice(1)}</span><strong>${x.n}</strong></div>`).join('')}</div><details class="panel" id="addPharmacyPanel" open style="margin-bottom:18px"><summary>Add a pharmacy</summary>
<form id="addPharmacyForm">
<div class="two-col">
<div class="field"><label>Pharmacy name</label><input name="name" required maxlength="120" placeholder="e.g. Cure Pharmacy"></div>
<div class="field"><label>Phone</label><input name="phone" maxlength="40" placeholder="01xxxxxxxxx"></div>
<div class="field"><label>Address</label><input name="address" required maxlength="240" placeholder="Street and number"></div>
<div class="field"><label>Area / city</label><input name="area" maxlength="120" placeholder="e.g. Damanhur, Beheira"></div>
<div class="field" style="grid-column:1/-1">
<label>Location</label>
<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
<button type="button" class="btn btn-soft btn-small" id="adminPharmacyGps">Use my location</button>
<span class="field-help" id="adminPharmacyGpsStatus" style="margin:0">Not set yet. Without coordinates this pharmacy shows no distance to customers.</span>
</div>
<input type="hidden" name="lat" id="adminPharmacyLat">
<input type="hidden" name="lng" id="adminPharmacyLng">
</div>
</div>
<button class="btn btn-primary btn-small" type="submit" style="margin-top:6px">Add pharmacy</button>
</form>
</details>
<div class="panel" style="margin-bottom:18px"><div class="panel-head"><h2 style="margin:0">Pharmacies in the directory</h2><span class="tag">${(db.pharmacies||[]).length}</span></div>${(db.pharmacies||[]).length?(db.pharmacies||[]).map(p2=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #eef2f4"><div><b>${escapeHtml(p2.name)}</b><div style="font-size:13px;color:var(--muted)">${escapeHtml(p2.address||'')}</div></div><span class="tag">${(typeof p2.lat==='number'&&typeof p2.lng==='number')?'on the map':'no coordinates'}</span></div>`).join(''):'<p class="muted-line">No pharmacies in the directory yet.</p>'}</div>${requests.length?requests.map(u=>{const st=pharmacyStatus(u);return `<section class="panel admin-pharmacy-card"><div class="panel-head"><div><h2>${escapeHtml(u.pharmacyName||'Unnamed pharmacy')}</h2><p class="muted-line">${escapeHtml(u.email)} · Submitted ${escapeHtml(u.createdAt||'legacy record')}</p></div><span class="verification-status status-${st}">${st}</span></div><div class="two-col"><div><p><b>License:</b> ${escapeHtml(u.license||'—')}</p><p><b>Address:</b> ${escapeHtml(u.address||'—')}, ${escapeHtml(u.area||'')}</p><p><b>Phone:</b> ${escapeHtml(u.phone||'—')} · ${u.phoneVerified?'Phone verified (demo)':'Not verified'}</p><p><b>Responsible pharmacist:</b> ${escapeHtml(u.pharmacistName||u.name||'—')}</p><p><b>Credentials:</b> ${escapeHtml(u.credentials||'—')}</p></div><div><p><b>License document:</b> ${u.licenseDocument?`<a href="${escapeAttr(u.licenseDocument.data)}" target="_blank" rel="noopener">${escapeHtml(u.licenseDocument.name)}</a>`:'Not supplied'}</p><p><b>Credentials document:</b> ${u.credentialDocument?`<a href="${escapeAttr(u.credentialDocument.data)}" target="_blank" rel="noopener">${escapeHtml(u.credentialDocument.name)}</a>`:'Not supplied'}</p><p class="field-help">Uploaded files are demo-local data. Verify the license independently with the relevant authority before approval.</p>${u.rejectionReason?`<p><b>Rejection reason:</b> ${escapeHtml(u.rejectionReason)}</p>`:''}</div></div><div class="inline-actions admin-actions">${st!=='verified'?`<button class="btn btn-primary btn-small" data-action="admin-approve" data-email="${escapeAttr(u.email)}">Approve</button>`:''}${st!=='rejected'?`<button class="btn btn-outline btn-small" data-action="admin-reject" data-email="${escapeAttr(u.email)}">Reject</button>`:''}</div><details class="verification-history"><summary>Verification history (${(u.verificationHistory||[]).length})</summary>${(u.verificationHistory||[]).map(h=>`<p><b>${escapeHtml(h.status)}</b> · ${escapeHtml(h.at)} · ${escapeHtml(h.by)}${h.note?' — '+escapeHtml(h.note):''}</p>`).join('')||'<p>No history available.</p>'}</details></section>`}).join(''):'<div class="empty">No pharmacy applications yet.</div>'}</div></main>`);bindAdminAddPharmacy()}
function bindAdminAddPharmacy(){
  const form=document.getElementById('addPharmacyForm');
  if(!form)return;
  const gps=document.getElementById('adminPharmacyGps');
  if(gps)gps.addEventListener('click',()=>{
    const st=document.getElementById('adminPharmacyGpsStatus');
    if(!navigator.geolocation)return toast('This browser cannot share a location.');
    if(st)st.textContent='Getting your location…';
    navigator.geolocation.getCurrentPosition(pos=>{
      const la=pos.coords.latitude.toFixed(6),lo=pos.coords.longitude.toFixed(6);
      document.getElementById('adminPharmacyLat').value=la;
      document.getElementById('adminPharmacyLng').value=lo;
      if(st)st.textContent='Location captured: '+la+', '+lo+' (within about '+Math.round(pos.coords.accuracy)+' m).';
    },()=>{
      if(st)st.textContent='Could not get your location. Allow location access in your browser and try again.';
      toast('Could not get your location.');
    },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const v=Object.fromEntries(new FormData(form).entries());
    const name=(v.name||'').trim();
    if(!name)return toast('Enter the pharmacy name.');
    const lat=v.lat===''||v.lat==null?null:Number(v.lat);
    const lng=v.lng===''||v.lng==null?null:Number(v.lng);
    const area=(v.area||'').trim();
    const address=[(v.address||'').trim(),area].filter(Boolean).join(', ');
    if(window.tiryaqBackendStatus==='connected'&&sb){
      toast('Pharmacies register from the pharmacy signup page so the account and the license stay linked. Review them in the list below.');
      return;
    }
    db.pharmacies=db.pharmacies||[];
    db.pharmacies.push({uuid:null,name:name,address:address,area:area,lat:lat,lng:lng,rating:null,delivery:'30–45 min',distance:null});
    save();
    toast('Pharmacy added.');
    adminPage();
  });
}
function adminLogin(){shell(`<main class="auth-wrap"><section class="auth-card"><span class="eyebrow">RESTRICTED ACCESS</span><h1 style="margin-top:18px">Administrator login</h1><p>Demo credentials are provided in the project README. Replace this with server-managed admin authentication before deployment.</p><form id="adminLoginForm"><div class="field"><label>Email</label><input name="email" type="email" required></div><div class="field"><label>Password</label><input name="password" type="password" required></div><button class="btn btn-primary" style="width:100%">Sign in</button></form></section></main>`);document.getElementById('adminLoginForm').addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.currentTarget));if(window.tiryaqBackendStatus==='connected'){return connectedAdminLogin(v);}
if(normText(v.email)!=='admin@tiryaq.demo'||v.password!=='Admin123!')return toast('Invalid demo administrator credentials.');setSession({type:'admin',email:'admin@tiryaq.demo'});go('admin-dashboard');});}
const LOC_KEY='tiryaqCustomerLocation';
const AREA_PRESETS=[
  {label:'El Gomhoria Street, Damanhur',lat:31.0345,lng:30.4685},
  {label:'Ahmed Maher Street, Damanhur',lat:31.0408,lng:30.4740},
  {label:'Abdel Salam El Shazly Street, Damanhur',lat:31.0288,lng:30.4595},
  {label:'Downtown Damanhur',lat:31.0365,lng:30.4698}
];
function getCustomerLocation(){
  try{
    const saved=JSON.parse(localStorage.getItem(LOC_KEY)||'null');
    if(saved && typeof saved.lat==='number' && typeof saved.lng==='number')return saved;
  }catch(e){}
  const u=currentUser();
  if(u?.location && typeof u.location.lat==='number' && typeof u.location.lng==='number')return u.location;
  if(u?.address){
    const match=AREA_PRESETS.find(a=>normText(u.address).includes(normText(a.label.split(',')[0])));
    if(match)return {label:u.address,lat:match.lat,lng:match.lng,source:'profile',approximate:true};
  }
  return null;
}
function setCustomerLocation(loc){
  if(!loc)return;
  const clean={
    label:(loc.label||'Current location').trim(),
    lat:Number(loc.lat),
    lng:Number(loc.lng),
    source:loc.source||'manual',
    updatedAt:new Date().toISOString()
  };
  localStorage.setItem(LOC_KEY,JSON.stringify(clean));
  const u=currentUser();
  if(u&&u.type==='customer'){
    u.location=clean;
    if(!u.address || clean.source!=='gps')u.address=clean.label;
    setSession(u);
    db.users=db.users.map(item=>(normText(item.email)===normText(u.email)&&item.type===u.type)?{...item,location:clean,address:u.address}:item);
    save();
  }
}
function haversineKm(lat1,lon1,lat2,lon2){
  const toRad=x=>x*Math.PI/180;
  const R=6371;
  const dLat=toRad(lat2-lat1);
  const dLon=toRad(lon2-lon1);
  const a=Math.sin(dLat/2)**2+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
  return Number((2*R*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))).toFixed(1));
}
async function loadPublicPharmacies(){
  const wide=await sb.from('public_pharmacies').select('id,name,address,latitude,longitude,is_open,delivery_radius_km');
  if(!wide.error)return wide;
  const narrow=await sb.from('public_pharmacies').select('id,name,address,latitude,longitude');
  return narrow;
}
function pharmacyIsClosed(name){const p=(db.pharmacies||[]).find(x=>normText(x.name)===normText(name));return !!(p&&p.open===false);}
function getPharmaciesWithDistance(){
  const loc=getCustomerLocation();
  const list=db.pharmacies.filter(p=>{const owner=db.users.find(u=>u.type==='pharmacy'&&normText(u.pharmacyName)===normText(p.name));return !owner||pharmacyStatus(owner)==='verified'}).map(p=>{
    const hasCoords=typeof p.lat==='number'&&typeof p.lng==='number'&&!(Math.abs(p.lat)<1e-6&&Math.abs(p.lng)<1e-6);
    const dist=loc&&hasCoords&&!loc.approximate?haversineKm(loc.lat,loc.lng,p.lat,p.lng):(p.distance!==null&&p.distance!==undefined&&Number.isFinite(Number(p.distance))?Number(p.distance):Infinity);
    const estMins=Number.isFinite(dist)?Math.max(15,Math.round(dist*6+18)):null;
    return {...p,lat:hasCoords?p.lat:null,lng:hasCoords?p.lng:null,distance:dist,delivery:estMins?`${estMins}–${estMins+10} min`:(p.delivery||'Delivery estimate unavailable')};
  });
  return list.sort((a,b)=>a.distance-b.distance);
}
function enrichMedicineWithLocation(m){
  const pharms=getPharmaciesWithDistance();
  const matched=pharms.find(p=>normText(p.name)===normText(m.pharmacy));
  if(!matched)return m;
  return {
    ...m,
    distance:matched.distance,
    delivery:matched.delivery
  };
}
function getRecommendedPharmacies(){
  const pharms=getPharmaciesWithDistance();
  return pharms.map(p=>{
    const meds=db.medicines.filter(m=>normText(m.pharmacy)===normText(p.name)&&isSellableMedicine(m));
    const inStockCount=meds.filter(m=>m.qty>0).length;
    return {...p,medCount:meds.length,inStockCount};
  });
}
function locationWidgetHtml(){
  const loc=getCustomerLocation();
  const recs=getRecommendedPharmacies();
  const nearest=recs[0];
  return `<div class="panel location-card" style="margin-bottom:20px">
    <div class="panel-head" style="flex-wrap:wrap;gap:10px">
      <div>
        <span class="eyebrow" style="margin-bottom:8px"><i></i> NEARBY PHARMACY RECOMMENDATION</span>
        <h2 style="margin:0">Customer location &amp; nearest pharmacy</h2>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary btn-small" id="detectGpsBtn">📍 Use my GPS location</button>
      </div>
    </div>
    <p style="color:var(--muted);font-size:13px;margin-top:6px">
      ${loc
        ? `Active location: <strong style="color:var(--navy)">${escapeHtml(loc.label)}</strong> (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)} · ${loc.source==='gps'?'GPS':'Selected/Saved'})`
        : 'Tap Use my GPS location so Tiryaq can rank pharmacies by distance and recommend the closest option.'}
    </p>
    ${nearest ? `<div class="notice" style="margin-top:14px">
      <strong>Recommended nearby pharmacy:</strong> <bdi dir="ltr">${escapeHtml(nearest.name)} — <b>${fmtKmAway(nearest.distance)}</b> (${escapeHtml(nearest.address)}) · Est. delivery: <b>${escapeHtml(nearest.delivery)}</b> · ${nearest.inStockCount} in-stock medicines.</bdi>
    </div>` : ''}
    <div class="rec-pharmacy-grid" style="margin-top:14px">
      ${recs.slice(0,3).map((p,i)=>`<div class="rec-pharmacy-item ${i===0?'is-top':''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <b>${escapeHtml(p.name)}</b>
          <span class="tag">${i===0?'Nearest':fmtKm(p.distance)}</span>
        </div>
        <small style="display:block;color:var(--muted);margin-top:4px">${escapeHtml(p.address)}</small>
        <div class="meta" style="margin-top:8px"><span>📍 ${fmtKm(p.distance)}</span>${p.rating?`<span>★ ${p.rating}</span>`:''}<span>🚚 ${escapeHtml(p.delivery)}</span></div>
      </div>`).join('')}
    </div>
  </div>`;
}
function bindLocationWidget(onUpdate){
  const form=document.getElementById('manualLocationForm');
  const input=document.getElementById('customerAreaInput');
  const gpsBtn=document.getElementById('detectGpsBtn');
  let selectedPoint=null;
  const picker=document.getElementById('customerLocationPickerMap');
  if(picker&&window.L){
    const pickerMap=L.map(picker).setView([31.0365,30.4698],13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap'}).addTo(pickerMap);
    let pointMarker=null;
    pickerMap.on('click',ev=>{
      selectedPoint={lat:ev.latlng.lat,lng:ev.latlng.lng};
      if(pointMarker)pointMarker.setLatLng(ev.latlng);else pointMarker=L.marker(ev.latlng).addTo(pickerMap);
      const info=document.getElementById('selectedLocationPoint');
      if(info)info.textContent=`Selected map point: ${selectedPoint.lat.toFixed(5)}, ${selectedPoint.lng.toFixed(5)}`;
    });
    setTimeout(()=>pickerMap.invalidateSize(),120);
  }
  if(form && input){
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const val=input.value.trim();
      if(!val)return toast('Please enter your location or street.');
      const nv=normText(val);const preset=AREA_PRESETS.find(a=>normText(a.label)===nv)||(selectedPoint?null:(nv.length>=4?AREA_PRESETS.find(a=>normText(a.label).includes(nv)||nv.includes(normText(a.label.split(',')[0]))):null));
      if(preset)setCustomerLocation({label:preset.label,lat:preset.lat,lng:preset.lng,source:'manual'});
      else if(selectedPoint)setCustomerLocation({label:val||'Selected map point',...selectedPoint,source:'map'});
      else return toast('Unknown address. Pick one of the suggested areas from the list.');
      toast('Location updated for nearby pharmacy recommendations.');
      if(typeof onUpdate==='function')onUpdate();
    });
  }
  if(gpsBtn){
    gpsBtn.addEventListener('click',()=>{
      if(!navigator.geolocation){
        return toast('Geolocation is not supported in this browser. Enter your area above.');
      }
      gpsBtn.disabled=true;
      gpsBtn.textContent='Detecting location...';
      navigator.geolocation.getCurrentPosition(
        pos=>{
          gpsBtn.disabled=false;
          gpsBtn.textContent='📍 Use my GPS location';
          setCustomerLocation({
            label:'Current GPS Location',
            lat:pos.coords.latitude,
            lng:pos.coords.longitude,
            source:'gps'
          });
          toast('GPS location detected. Showing nearest pharmacies.');
          if(typeof onUpdate==='function')onUpdate();
        },
        ()=>{
          gpsBtn.disabled=false;
          gpsBtn.textContent='📍 Use my GPS location';
          toast('Location permission denied or unavailable. Enter your street/area manually.');
        },
        {enableHighAccuracy:true,timeout:8000}
      );
    });
  }
}

function normText(s=''){return String(s).toLowerCase().replace(/\s+/g,' ').trim()}
function medVisual(m,cls=''){if(m.photo){return `<img src="${escapeAttr(m.photo)}" alt="${escapeAttr(m.name)}" class="${cls}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">`}return escapeHtml(m.emoji||'💊')}
function logoMark(){return `<span class="logo-mark"><svg class="logo-svg" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="14" fill="#08b99f"/><rect x="20.5" y="11" width="7" height="26" rx="2.6" fill="#fff"/><rect x="11" y="20.5" width="26" height="7" rx="2.6" fill="#fff"/></svg><span class="logo-words"><strong>Tryaq</strong><em>Your Health ... Our Care</em></span></span>`}
function homePharmacyList(){const live=getPharmaciesWithDistance();if(live.length)return live.slice(0,4);if(CONNECTED)return [];return [{name:'Al Shifa Pharmacy',address:'El Gomhoria Street',distance:1.2,lat:31.0341,lng:30.4682,delivery:'25-35 min',sample:true},{name:'Care Plus Pharmacy',address:'Ahmed Maher Street',distance:2.1,lat:31.0412,lng:30.4745,delivery:'30-40 min',sample:true},{name:'Green Cross Pharmacy',address:'Abdel Salam El Shazly Street',distance:3.4,lat:31.0285,lng:30.4590,delivery:'35-45 min',sample:true},{name:'Noor Pharmacy',address:'El Gaish Street',distance:4.8,lat:31.0455,lng:30.4620,delivery:'40-50 min',sample:true}]}
function heroNetworkSvg(){const pts=[[210,62],[306,115],[306,225],[210,278],[114,225],[114,115]];const badges=pts.map(function(p){return `<g transform="translate(${p[0]},${p[1]})"><circle r="23" fill="#fff" stroke="#cfeee8" stroke-width="1.5"/><rect x="-2.8" y="-10" width="5.6" height="20" rx="1.6" fill="#08b99f"/><rect x="-10" y="-2.8" width="20" height="5.6" rx="1.6" fill="#08b99f"/></g>`}).join('');const spokes=pts.map(function(p){return `<line x1="210" y1="170" x2="${p[0]}" y2="${p[1]}"/>`}).join('');return `<svg class="net-svg" viewBox="0 0 420 340" role="img" aria-label="Network of nearby pharmacies"><defs><radialGradient id="tqGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#08b99f" stop-opacity=".26"/><stop offset="100%" stop-color="#08b99f" stop-opacity="0"/></radialGradient></defs><circle cx="210" cy="170" r="150" fill="url(#tqGlow)"/><g stroke="#08b99f" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 6" fill="none">${spokes}</g>${badges}<circle cx="210" cy="170" r="38" fill="#fff" stroke="#d8f2ec" stroke-width="2"/><g transform="rotate(-40 210 170)"><rect x="182" y="160" width="56" height="20" rx="10" fill="#08b99f"/><line x1="210" y1="162" x2="210" y2="178" stroke="#fff" stroke-width="2.5"/></g></svg>`}
function initHomeMap(){const el=document.getElementById('homePharmacyMap');if(!el||!window.L)return;const pts=homePharmacyList().filter(function(p){return typeof p.lat==='number'&&typeof p.lng==='number'});if(!pts.length){el.innerHTML='<p class="map-empty">No pharmacy coordinates available.</p>';return;}const map=L.map(el,{scrollWheelZoom:false}).setView([pts[0].lat,pts[0].lng],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:19}).addTo(map);const bounds=[];pts.forEach(function(p){const pos=[Number(p.lat),Number(p.lng)];bounds.push(pos);L.marker(pos).addTo(map).bindPopup(`<b>${escapeHtml(p.name)}</b><br>${escapeHtml(p.address||'')}`)});if(bounds.length>1)map.fitBounds(bounds,{padding:[30,30]});setTimeout(function(){map.invalidateSize()},200)}
function header(){const user=currentUser();const dashHref=user?.type==='pharmacy'?'#pharmacy-dashboard':'#customer-dashboard';const cartCount=db.cart.reduce((s,x)=>s+x.qty,0);return `<header class="navbar"><div class="container nav-inner"><button class="menu-toggle" id="menuToggle" aria-label="Open navigation">☰</button><a class="brand" href="#home" aria-label="Tryaq">${logoMark()}</a><nav class="nav-links" id="navLinks">${user&&user.type==='admin'?`<a href="#home">Pharmacy requests</a>`:user&&user.type==='pharmacy'?`<a href="#home">${tr('home')}</a><a href="#pharmacy-orders">${language==='ar'?'الطلبات':'Orders'}</a><a href="#pharmacy-prescriptions">${language==='ar'?'الروشتات':'Prescriptions'}</a>`:`<a href="#home">${tr('home')}</a><a href="#search">${tr('find')}</a><a href="#prescription">${language==='ar'?'روشتة':'Prescription'}</a><a href="#how">${tr('how')}</a><a href="${user?'#orders':'#login'}">${language==='ar'?'طلباتي':'Orders'}</a>${user?`<a href="${dashHref}">${tt('My account')}</a>`:''}`}</nav><div class="nav-actions"><button class="btn btn-soft btn-small lang-toggle" id="languageToggle" type="button">${language==='en'?'العربية':'English'}</button>${user&&(user.type==='admin'||user.type==='pharmacy')?'':`<a class="nav-cart" href="#cart" aria-label="${language==='ar'?'السلة':'Cart'}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#07345f" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/><path d="M2.5 3.5h2.8l2.4 11.2h10.6L21 7.2H6.2"/></svg><span class="cart-badge" id="homeCartCount">${cartCount}</span></a>`}${user?`<button class="btn btn-outline btn-small" data-action="logout">Log out</button>`:`<span class="nav-auth"><span class="nav-auth-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#07345f" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="3.3"/><path d="M4.8 20c1.4-3.5 4.1-5.3 7.2-5.3s5.8 1.8 7.2 5.3"/></svg></span><a href="#login">${language==='ar'?'دخول':'Login'}</a><span class="nav-auth-sep">/</span><a href="#signup">${language==='ar'?'تسجيل':'Sign Up'}</a></span>`}</div></div></header>`}
function footer(){const u=currentUser();const quickLinks=u&&u.type==='pharmacy'?`<a href="#home">Home</a><a href="#pharmacy-orders">Orders</a><a href="#inventory">Medicine inventory</a><a href="#pharmacy-profile">Pharmacy profile</a>`:u&&u.type==='admin'?`<a href="#home">Pharmacy requests</a>`:`<a href="#home">Home</a><a href="#search">Find medicine</a><a href="#how">How it works</a><a href="#orders">My orders</a>`;const forPharmacies=u&&(u.type==='pharmacy'||u.type==='admin')?'':`<div><h4>For pharmacies</h4><div class="footer-links"><a href="#pharmacy-signup">Register pharmacy</a><a href="#pharmacy-login">Pharmacy login</a><a href="#pharmacy-dashboard">Pharmacy dashboard</a></div></div>`;return `<footer class="footer2"><div class="container"><div class="footer2-grid"><div class="footer2-brand">${logoMark()}<p>Helping you discover nearby pharmacies and compare medicine prices in one simple place.</p></div><div><h4>Quick Links</h4><div class="footer-links">${quickLinks}</div></div>${forPharmacies}<div><h4>Contact Us</h4><div class="footer-links"><a href="mailto:hello@tiryaq.example">hello@tiryaq.example</a><span>Support: 9 AM - 5 PM</span><span>Egypt</span></div></div></div><div class="copyright">${CONNECTED?(language==='ar'?'© 2026 ترياق. الأسعار والتوفر بتجيبها الصيدليات بنفسها، والصيدلية بتأكد السعر النهائي والتوصيل قبل التنفيذ.':'© 2026 Tryaq. Availability and prices are published by the pharmacies themselves, and the pharmacy confirms the final price and delivery before it prepares your order.'):'© 2026 Tryaq. Front-end prototype only. Medicine availability, prices, locations and orders are simulated.'}</div></div></footer>`}
function shell(content){ensureMobileCSS();app.innerHTML=header()+content+footer()+mobileTabs();bindCommon();if(language==='ar'){ensureArabicCSS();applyArabic(app)}}
const MTAB_ICONS={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',orders:'<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',account:'<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.5c1.5-3.6 4.2-5.4 7.2-5.4s5.7 1.8 7.2 5.4"/>'};
function mobileTabs(){
  const u=currentUser();
  if(!u||u.type!=='customer')return '';
  const page=(location.hash.slice(1).split('?')[0])||'home';
  const active=page==='home'?'home':(page==='search'||page==='details')?'search':(page==='orders'||page==='order-confirmation')?'orders':(page==='customer-dashboard'||page==='cart')?'account':'';
  const items=[['home','Home','#home'],['search','Find medicine','#search'],['orders','Orders','#orders'],['account','Account','#customer-dashboard']];
  return `<nav class="mtabs" aria-label="Main">${items.map(([k,label,href])=>`<a class="mtab${active===k?' active':''}" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true">${MTAB_ICONS[k]}</svg><span>${label}</span></a>`).join('')}</nav>`;
}
function ensureMobileCSS(){
  if(document.getElementById('mtabsCSS'))return;
  const st=document.createElement('style');st.id='mtabsCSS';
  st.textContent='@media(max-width:760px){body{padding-bottom:80px}.mtabs{position:fixed;left:0;right:0;bottom:0;z-index:70;display:flex;background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 24px rgba(7,52,95,.10);padding:6px 4px calc(8px + env(safe-area-inset-bottom,0px))}.mtab{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#7c8f9c;padding:7px 2px;border-radius:12px;line-height:1}.mtab.active{color:#078c7d;background:var(--mint)}.mtab svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.side-nav{scrollbar-width:none;-ms-overflow-style:none}.side-nav::-webkit-scrollbar{display:none}.toast{bottom:90px}.two-col,.search-layout{grid-template-columns:minmax(0,1fr)!important}.search-layout>*,.two-col>*{min-width:0!important}.panel,.filters{min-width:0!important;max-width:100%!important}.table-wrap{overflow-x:auto!important;min-width:0!important;max-width:100%!important}.comparison-card,.comparison-heading{min-width:0!important;max-width:100%!important}}@media(min-width:761px){.mtabs{display:none}}@media(max-width:480px){.nav-inner{gap:6px}.brand{flex:0 0 auto;min-width:0;overflow:visible}.brand .logo-mark{gap:7px}.logo-svg{width:30px;height:30px;flex:0 0 30px}.logo-words{min-width:0}.logo-words strong{font-size:18px;letter-spacing:-.3px;white-space:nowrap}.nav-actions{flex:0 0 auto;gap:5px}.nav-actions .btn{padding:8px 9px;font-size:11px}.nav-actions .nav-cart{width:30px;height:30px}.nav-auth{gap:3px;font-size:11px}.nav-auth-ico{display:none}}';
  document.head.appendChild(st);
}
function shellBare(content){app.innerHTML=content;bindCommon()}
function home(){
  const pharms=homePharmacyList();
  const stockOf=function(n){return db.medicines.filter(function(m){return normText(m.pharmacy)===normText(n)&&Number(m.qty)>0&&isSellableMedicine(m)}).length};
  const rows=pharms.map(function(p){
    const km=Number.isFinite(Number(p.distance))?Number(p.distance).toFixed(1)+' km':distanceUnknownText();
    const open=stockOf(p.name)>0;
    const pill=open?`<span class="status-pill open">${language==='ar'?'مفتوح':'Open'}</span>`:`<span class="status-pill info">${escapeHtml(p.delivery||'—')}</span>`;
    return `<a class="pharm-row" href="#search"><span class="pharm-thumb" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.9"><path d="M4 9h16M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9M4 9l2-4h12l2 4"/><path d="M9 14h6"/></svg></span><span class="pharm-info"><strong>${escapeHtml(p.name)}</strong><span class="pharm-meta"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.3"/></svg> ${km}</span></span>${pill}<span class="chev" aria-hidden="true">›</span></a>`
  }).join('');
  shell(`<main class="home-page">
<section class="hero2">
  <div class="container hero2-grid">
    <div class="hero2-visual">${heroNetworkSvg()}</div>
    <div class="hero2-copy">
      <h1>${language==='ar'?'شبكة صيدليات موثوقة':'Trusted Pharmacy Network'}<br><span>${language==='ar'?'في أي وقت، في أي مكان':'Anytime, anywhere'}</span></h1>
      <p>${language==='ar'?'اطلب من أفضل الصيدليات القريبة منك واستلم دواءك بسرعة.':'Shop from top pharmacies near you and get your medicines delivered quickly.'}</p>
    </div>
  </div>
  <div class="container">
    <form id="homeSearchForm" class="hero2-search" autocomplete="off" role="search">
      <span class="hs-ico" aria-hidden="true">⌕</span>
      <input id="homeSearchInput" type="search" placeholder="${language==='ar'?'ابحث عن دواء...':'Search for medicine...'}" aria-label="${tr('medicine')}">
      <button class="btn btn-primary hs-btn" type="submit">${tr('search')}</button>
    </form>
    <div class="popular-row">
      <span class="popular-title">${language==='ar'?'الأكثر بحثًا':'Popular Searches'}</span>
      <div class="chips">${['Sugar Test','Blood Pressure','Pain Relief','Vitamin','Antibiotics'].map(function(t){return `<a class="chip" href="#search?q=${encodeURIComponent(t)}">${t}</a>`}).join('')}</div>
    </div>
  </div>
</section>
<section class="feat-section"><div class="container"><div class="feat-grid">
  <div class="feat-card"><span class="feat-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v6c0 4.2-2.9 7.5-7 9-4.1-1.5-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><h3>Safe &amp; Secure Medicines</h3><p>Certified products for your safety</p></div>
  <div class="feat-card"><span class="feat-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span><h3>Nearest Branches</h3><p>Find a pharmacy near you</p></div>
  <div class="feat-card"><span class="feat-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="8" width="17" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.6 14.4l4.8-4.8"/></svg></span><h3>Competitive Prices</h3><p>Best prices for your health</p></div>
  <div class="feat-card"><span class="feat-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M12 7.5v4M12 11.5L6.5 16M12 11.5L17.5 16"/></svg></span><h3>Trusted Pharmacies</h3><p>Quality you can rely on</p></div>
</div></div></section>
<section class="nearby-section"><div class="container">
  <div class="nearby-head"><a class="see-all" href="#search">‹ ${language==='ar'?'عرض الكل':'See All'}</a><h2>${language==='ar'?'صيدليات قريبة':'Nearby Pharmacies'} <span class="pin-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.3"/></svg></span></h2></div>
  <div class="nearby-grid"><div class="nearby-list">${rows||(noVerifiedPharmacies()?noVerifiedPharmaciesHtml(true):'')}</div><div class="nearby-map">${(noVerifiedPharmacies())?'<div class="map-empty" style="padding:24px;text-align:center;color:var(--muted)">'+(language==='ar'?'مفيش صيدليات نعرضها على الخريطة لحد دلوقتي.':'No pharmacies to show on the map yet.')+'</div>':'<div id="homePharmacyMap" class="leaflet-map"></div>'}</div></div>
</div></section>
<section class="section cta-section"><div class="container"><div class="cta-band2"><div><h2>${language==='ar'?'محتاج دواء؟':'Do you need medicine?'}</h2><p>${language==='ar'?'اطلب الآن واستلمه على بابك.':'Order now and get it delivered to your door.'}</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="#search">${language==='ar'?'ابدأ الطلب':'Start Order'}</a><a class="btn btn-soft" href="#prescription">${language==='ar'?'ارفع روشتة':'Upload a prescription'}</a></div></div></div></section>
<section class="section section-white" id="how"><div class="container"><div class="section-head"><span class="eyebrow">HOW IT WORKS</span><h2>Three simple steps</h2><p>From search to a clearer choice, all in one convenient experience.</p></div><div class="steps"><div class="step-card"><div class="step-number">01</div><h3>Search your medicine</h3><p>Enter a medicine name, an ingredient, or a symptom like headache.</p></div><div class="step-card"><div class="step-number">02</div><h3>Compare nearby options</h3><p>${CONNECTED?(language==='ar'?'قارن الأسعار اللي الصيدليات نفسها ناشرتها، والمسافة، والتوفر، ووقت التوصيل.':'Compare the prices the pharmacies publish, the distance, availability and delivery estimates.'):'Review illustrative prices, pharmacy distance, availability and delivery estimates.'}</p></div><div class="step-card"><div class="step-number">03</div><h3>Place your order</h3><p>${CONNECTED?"Add items to your cart, send the order to the pharmacy, and follow its real status as the pharmacy accepts, prepares and hands it over.":"Add items to your cart and follow the simulated checkout and order status."}</p></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">POPULAR NEAR YOU</span><h2>Featured medicine listings</h2><p>Popular medicines from pharmacies near you.</p></div>${(()=>{if(noVerifiedPharmacies())return noVerifiedPharmaciesHtml(false);const feat=(db.medicines||[]).filter(m=>isMedicineFromApprovedPharmacy(m)&&isSellableMedicine(m)).slice(0,3);return feat.length?`<div class="medicine-grid">${feat.map(m=>medicineCard(m)).join('')}</div>`:''})()}<div style="text-align:center;margin-top:28px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a href="#search" class="btn btn-dark">Explore all listings →</a><a href="#cart" class="btn btn-soft">${language==='ar'?'السلة':'Go to Cart'}</a></div></div></section>
${currentUser()?.type==='pharmacy'?'':'<section class="section section-white"><div class="container"><div class="cta-band"><div><h2>Are you a pharmacy owner?</h2><p>Register your pharmacy and start receiving orders today.</p></div><a class="btn btn-primary" href="#pharmacy-signup">Register your pharmacy →</a></div></div></section>'}
</main>`);
  initHomeMap();
}
function medicineCard(m){return `<article class="medicine-card"><div class="medicine-cover">${medVisual(m)}</div><div class="medicine-content"><h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}</p><div class="price-row"><span>${money(m.price)}</span><button class="btn btn-soft btn-small" data-action="details" data-id="${m.id}">Details</button></div></div></article>`}

const SYMPTOM_TERMS={
 'headache':['paracetamol','ibuprofen','aspirin','naproxen'],'صداع':['paracetamol','ibuprofen','aspirin'],
 'migraine':['paracetamol','ibuprofen'],'صداع نصفي':['paracetamol','ibuprofen'],
 'fever':['paracetamol','ibuprofen'],'temperature':['paracetamol','ibuprofen'],'حرارة':['paracetamol','ibuprofen'],'سخونية':['paracetamol','ibuprofen'],'حمى':['paracetamol','ibuprofen'],
 'cold':['paracetamol','pseudoephedrine','chlorpheniramine','vitamin c'],'برد':['paracetamol','pseudoephedrine','chlorpheniramine'],'زكام':['paracetamol','pseudoephedrine'],
 'flu':['paracetamol','pseudoephedrine'],'انفلونزا':['paracetamol','pseudoephedrine'],
 'cough':['dextromethorphan','guaifenesin','ambroxol'],'كحة':['dextromethorphan','guaifenesin'],'سعال':['dextromethorphan','guaifenesin'],
 'sore throat':['lozenge','benzydamine','paracetamol'],'throat':['lozenge','benzydamine'],'التهاب الحلق':['lozenge','benzydamine'],'زور':['lozenge','benzydamine'],
 'allergy':['cetirizine','loratadine','chlorpheniramine'],'حساسية':['cetirizine','loratadine','chlorpheniramine'],
 'stomach':['omeprazole','antacid','domperidone'],'acidity':['omeprazole','antacid'],'heartburn':['omeprazole','antacid'],
 'معده':['omeprazole','antacid'],'معدة':['omeprazole','antacid'],'حموضة':['omeprazole','antacid'],
 'diarrhea':['loperamide','ors','zinc'],'اسهال':['loperamide','ors'],'إسهال':['loperamide','ors'],
 'nausea':['domperidone','metoclopramide'],'غثيان':['domperidone'],
 'pain':['paracetamol','ibuprofen','diclofenac'],'الم':['paracetamol','ibuprofen'],'ألم':['paracetamol','ibuprofen'],
 'back pain':['diclofenac','ibuprofen'],'ظهر':['diclofenac','ibuprofen'],
 'toothache':['ibuprofen','paracetamol'],'اسنان':['ibuprofen','paracetamol'],'أسنان':['ibuprofen','paracetamol'],
 'rash':['hydrocortisone','cetirizine'],'طفح':['hydrocortisone','cetirizine'],
 'vitamin':['vitamin'],'فيتامين':['vitamin'],
 'sugar':['metformin','glucose'],'سكر':['metformin','glucose'],
 'blood pressure':['amlodipine','losartan','bisoprolol'],'ضغط':['amlodipine','losartan','bisoprolol']
};
function matchesSymptom(m,q){
  if(!q||q.length<3)return false;
  const hay=normalizeSearch((m.ingredient||'')+' '+(m.name||'')+' '+(m.form||''));
  for(const key in SYMPTOM_TERMS){
    const k=normalizeSearch(key);
    if(!k)continue;
    if(q.indexOf(k)===-1&&k.indexOf(q)===-1)continue;
    if(SYMPTOM_TERMS[key].some(function(t){return hay.indexOf(normalizeSearch(t))!==-1}))return true;
  }
  return false;
}
function getMedicineSuggestions(rawQuery){
  const q=normalizeSearch(rawQuery);
  if(!q)return [];
  const seen=new Set();
  const matches=[];
  db.medicines.filter(m=>isMedicineFromApprovedPharmacy(m)&&isSellableMedicine(m)).map(enrichMedicineWithLocation).forEach(m=>{
    const nameN=normalizeSearch(m.name);
    const ingN=normalizeSearch(m.ingredient);
    if(nameN.includes(q)||ingN.includes(q)||matchesSymptom(m,q)){
      const key=`${nameN}|${ingN}|${normText(m.strength)}`;
      if(!seen.has(key)){
        seen.add(key);
        const prefixBonus=nameN.startsWith(q)||ingN.startsWith(q)?0:1;
        matches.push({med:m,prefixBonus});
      }
    }
  });
  matches.sort((a,b)=>a.prefixBonus-b.prefixBonus||a.med.name.localeCompare(b.med.name));
  return matches.slice(0,6).map(x=>x.med);
}
function renderSearchSuggestions(){
  const box=document.getElementById('medicineSuggestions');
  const input=document.getElementById('medicineQuery');
  if(!box||!input)return;
  const q=input.value.trim();
  if(!q){box.hidden=true;box.innerHTML='';return}
  const list=getMedicineSuggestions(q);
  if(!list.length){
    box.innerHTML=`<div class="suggestion-empty">No medicine or ingredient matching "<b>${escapeHtml(q)}</b>"</div>`;
    box.hidden=false;
    return;
  }
  box.innerHTML=list.map(m=>`<button type="button" class="suggestion-item" data-suggest-name="${escapeAttr(m.name)}" data-suggest-id="${m.id}">
    <span class="suggestion-icon">${escapeHtml(m.emoji||'💊')}</span>
    <span class="suggestion-main">
      <b>${escapeHtml(m.name)}</b>
      <small>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}</small>
    </span>
    <span class="suggestion-meta">
      <strong>${money(m.price)}</strong>
      <small>${escapeHtml(m.pharmacy)} · ${fmtKm(m.distance)}</small>
    </span>
  </button>`).join('');
  box.hidden=false;
}
function searchPage(){const q=new URLSearchParams(location.hash.split('?')[1]||'').get('q')||'';const pharms=getPharmaciesWithDistance();shell(`<div class="page-head"><div class="container"><h1>${tr('searchTitle')}</h1><p>${tr('searchIntro')}</p></div></div><main class="content"><div class="container"><div class="panel search-panel-card" style="margin-bottom:20px"><form id="searchForm" class="searchbar-vertical" autocomplete="off"><div class="field search-field-wrap" style="margin:0"><label for="medicineQuery">${tr('queryLabel')}</label><input id="medicineQuery" class="search-input" placeholder="${tr('queryPlaceholder')}" value="${escapeAttr(q)}"><div id="medicineSuggestions" class="suggestions-box" role="listbox" aria-label="Medicine suggestions" hidden></div></div><div class="search-btn-row"><button class="btn btn-primary search-submit-btn" type="submit">${tr('search')} ⌕</button></div></form></div><div id="locationBannerSlot">${locationWidgetHtml()}</div><div class="search-layout"><aside class="panel filters"><h3>${tr('filters')}</h3><div class="field"><label>${tr('maxPrice')}</label><input id="maxPrice" type="number" min="0" placeholder="Any price"></div><div class="field"><label>${tr('maxDistance')}</label><select id="maxDistance"><option value="99">${tr('anyDistance')}</option><option value="2">${tr('within2')}</option><option value="3">${tr('within3')}</option><option value="5">${tr('within5')}</option></select></div><label class="checkline"><input id="onlyStock" type="checkbox"> ${tr('inStockOnly')}</label><label class="checkline"><input id="showAlternatives" type="checkbox"> ${tr('cheaper')}</label><div class="notice" style="margin-top:18px">Lower-priced matches share the same active ingredient, strength and dosage form. A shared ingredient does not prove two products are interchangeable, so ask a pharmacist.</div></aside><section><div class="results-top"><h2 id="resultCount">Medicine listings</h2><select id="sortResults"><option value="price">Lowest price</option><option value="distance">Nearest pharmacy</option><option value="confirmed">Recently confirmed first</option><option value="fulfillment">Fastest estimated fulfilment</option><option value="name">Medicine name</option></select></div><div id="results" class="result-list"></div><div class="panel" style="margin-top:20px"><div class="panel-head"><h2>${tr('nearby')}</h2></div><div class="meta" style="margin-top:6px" id="mapPharmacyMeta">${pharms.map(p=>`<span>📍 ${escapeHtml(p.name)} · ${fmtKm(p.distance)}</span>`).join('')}</div></div></section></div></div></main>`);function refreshLocationUi(){const slot=document.getElementById('locationBannerSlot');if(slot){slot.innerHTML=locationWidgetHtml();bindLocationWidget(refreshLocationUi)}const updatedPharms=getPharmaciesWithDistance();const meta=document.getElementById('mapPharmacyMeta');if(meta)meta.innerHTML=updatedPharms.map(p=>`<span>📍 ${escapeHtml(p.name)} · ${fmtKm(p.distance)}</span>`).join('');renderResults()}bindLocationWidget(refreshLocationUi);const qInput=document.getElementById('medicineQuery');const sBox=document.getElementById('medicineSuggestions');qInput.addEventListener('input',()=>{renderSearchSuggestions();renderResults()});qInput.addEventListener('focus',()=>{if(qInput.value.trim())renderSearchSuggestions()});sBox.addEventListener('click',e=>{const item=e.target.closest('[data-suggest-name]');if(!item)return;qInput.value=item.dataset.suggestName;sBox.hidden=true;renderResults()});if(window._tiryaqSuggestClose)document.removeEventListener('click',window._tiryaqSuggestClose);window._tiryaqSuggestClose=e=>{if(!e.target.closest('.search-field-wrap'))sBox.hidden=true};document.addEventListener('click',window._tiryaqSuggestClose);document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();sBox.hidden=true;renderResults()});['maxPrice','maxDistance','onlyStock','showAlternatives','sortResults'].forEach(id=>document.getElementById(id).addEventListener('input',renderResults));if(q)renderSearchSuggestions();renderResults();initPharmacyMap()}
function initPharmacyMap(){const el=document.getElementById('pharmacyMap');if(!el||!window.L)return;const points=getPharmaciesWithDistance().filter(p=>typeof p.lat==='number'&&typeof p.lng==='number');if(!points.length){el.innerHTML='<p class="map-empty">No pharmacy coordinates available.</p>';return;}const map=L.map(el,{scrollWheelZoom:false}).setView([points[0].lat,points[0].lng],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:19}).addTo(map);const bounds=[];points.forEach(p=>{const pos=[Number(p.lat),Number(p.lng)];bounds.push(pos);L.marker(pos).addTo(map).bindPopup(`<b>${escapeHtml(p.name)}</b><br>${escapeHtml(p.address||'')}<br>${Number.isFinite(Number(p.distance))?Number(p.distance).toFixed(1)+' km':distanceUnknownText()}`)});if(bounds.length>1)map.fitBounds(bounds,{padding:[28,28]});setTimeout(()=>map.invalidateSize(),150)}
function renderResults(){const query=normalizeSearch(document.getElementById('medicineQuery')?.value||'');const rawMax=(document.getElementById('maxPrice')?.value||'').trim();const parsedMax=rawMax===''?Infinity:Number(rawMax);const max=Number.isFinite(parsedMax)&&parsedMax>=0?parsedMax:Infinity;const dist=Number(document.getElementById('maxDistance')?.value||99);const stock=document.getElementById('onlyStock')?.checked;const alt=document.getElementById('showAlternatives')?.checked;const sort=document.getElementById('sortResults')?.value||'price';let list=db.medicines.map(enrichMedicineWithLocation).filter(m=>isMedicineFromApprovedPharmacy(m)&&isSellableMedicine(m)).filter(m=>(!query||normalizeSearch(`${m.name} ${m.ingredient}`).includes(query)||matchesSymptom(m,query))&&m.price<=max&&(dist>=99||m.distance<=dist)&&(!stock||m.qty>0));if(alt&&list.length){const matchedIds=new Set(list.map(m=>m.id));const altMap=new Map();list.forEach(base=>{db.medicines.filter(isMedicineFromApprovedPharmacy).map(enrichMedicineWithLocation).forEach(m=>{if(!matchedIds.has(m.id)&&normText(m.ingredient)===normText(base.ingredient)&&normText(m.strength)===normText(base.strength)&&normText(m.form)===normText(base.form)&&m.price<base.price&&m.price<=max&&(dist>=99||m.distance<=dist)&&m.qty>0&&isSellableMedicine(m)&&!pharmacyIsClosed(m.pharmacy)){altMap.set(m.id,m)}})});if(altMap.size){const combined=new Map(list.map(m=>[m.id,m]));altMap.forEach((m,id)=>combined.set(id,m));list=[...combined.values()]}else{window.tiryaqNoCheaperAlternatives=true}}else{window.tiryaqNoCheaperAlternatives=false}const fmin=m=>{const v=fulfillmentMinutesFor(m);return v==null?Number.POSITIVE_INFINITY:v;};
list.sort((a,b)=>sort==='distance'?a.distance-b.distance:sort==='confirmed'?availabilityRank(a)-availabilityRank(b):sort==='fulfillment'?(fmin(a)-fmin(b)||a.price-b.price):sort==='name'?a.name.localeCompare(b.name):a.price-b.price);document.getElementById('resultCount').textContent=`${list.length} listing${list.length===1?'':'s'} found`;const groups=new Map();list.forEach(m=>{const k=normText(m.name);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m)});document.getElementById('resultCount').textContent=language==='ar'?`${list.length} ${tr('results')}`:`${list.length} ${list.length===1?'result':'results'} found`;document.getElementById('results').innerHTML=(alt&&window.tiryaqNoCheaperAlternatives?'<div class="notice">No cheaper alternatives found. Showing the original matching listings.</div>':'')+(list.length?[...groups.values()].map(items=>{items.sort((a,b)=>sort==='fulfillment'?(fmin(a)-fmin(b)||a.price-b.price):sort==='confirmed'?(availabilityRank(a)-availabilityRank(b)||a.price-b.price):sort==='distance'?((Number(a.distance)||0)-(Number(b.distance)||0)||a.price-b.price):sort==='name'?a.name.localeCompare(b.name):a.price-b.price);const first=items[0];return `<section class="comparison-card"><div class="comparison-heading"><div><h3>${escapeHtml(first.name)}</h3><p>${escapeHtml(first.ingredient)} · ${escapeHtml(first.strength)} · ${escapeHtml(first.form)}</p></div><span class="tag">${items.length} ${language==='ar'?'صيدلية':(items.length===1?'pharmacy option':'pharmacy options')}</span></div><div class="table-wrap"><table class="comparison-table"><thead><tr><th>${tr('pharmacy')}</th><th>${tr('price')}</th><th>${tr('distance')}</th><th>${tr('stock')}</th><th>${tr('availability')}</th><th></th></tr></thead><tbody>${items.map((m,i)=>`<tr class="${i===0?'best-price':''}"><td>${m.photo?`<img src="${escapeAttr(m.photo)}" alt="" style="width:42px;height:42px;border-radius:8px;object-fit:cover;vertical-align:middle;margin-right:8px;border:1px solid var(--line)">`:''}<b>${escapeHtml(m.pharmacy)}</b>${pharmacyIsClosed(m.pharmacy)?'<span class="best-label" style="background:#fee2e2;color:#991b1b;margin-left:8px">Closed</span>':''}${i===0?'<span class="best-label">Best price</span>':''}</td><td><strong class="compare-price">${money(m.price)}</strong></td><td>${Number.isFinite(Number(m.distance))?Number(m.distance).toFixed(1)+' km':'—'}${fulfillmentTextFor(m)}</td><td>${Number(m.qty)} units</td><td><span class="stock-pill ${m.qty>0?'available':'unavailable'}">${isExpired(m)?'Expired':m.qty>0?tr('inStock'):tr('outStock')}</span>${availabilityBadgeInline(m)}</td><td><button class="btn btn-dark btn-small" data-action="details" data-id="${m.id}">${tr('view')}</button></td></tr>`).join('')}</tbody></table></div></section>`}).join(''):((dataState.error)?('<div class="empty"><div class="emoji">⚠️</div><b>'+(language==='ar'?'مش قادرين نحمّل الأدوية دلوقتي':'We could not load medicines right now')+'</b><p>'+escapeHtml(dataState.error)+'</p><button type="button" class="btn btn-primary btn-small" data-action="retry-data">'+(language==='ar'?'جرّب تاني':'Try again')+'</button></div>'):((dataState.loading)?('<div class="empty"><div class="emoji">⏳</div><b>'+(language==='ar'?'جاري التحميل...':'Loading medicines...')+'</b></div>'):(noVerifiedPharmacies()?noVerifiedPharmaciesHtml(false):('<div class="empty"><div class="emoji">🔎</div><b>No matching medicines</b><p>Try another medicine name or adjust your filters.</p></div>')))))}
function medicineNotFound(m){
  if(!window.tiryaqDetailsRetried&&CONNECTED&&!(db.medicines||[]).length){
    window.tiryaqDetailsRetried=true;
    shell(`<div class="page-head"><div class="container"><h1>${language==='ar'?'تفاصيل الدواء':'Medicine details'}</h1></div></div><main class="content"><div class="container"><div class="panel"><div class="empty"><div class="emoji">⏳</div><b>${language==='ar'?'جاري التحميل...':'Loading...'}</b></div></div></div></main>`);
    refreshData().then(function(){render()},function(){render()});
    return;
  }
  activeMedicine=null;
  const title=m?(language==='ar'?'الدواء ده مش متاح':'This medicine is not available'):(language==='ar'?'الدواء مش موجود':'Medicine not found');
  const reason=m?(isExpired(m)?(language==='ar'?'انتهت صلاحية الدواء ده، ومش معروض للبيع.':'It has expired and is no longer for sale.'):(language==='ar'?'مش معروض للبيع دلوقتي.':'It is not for sale right now.')):(language==='ar'?'يمكن يكون الرابط قديم أو الدواء اتشال من القائمة.':'The link may be out of date, or the listing was removed.');
  const heading=m&&m.name?escapeHtml(m.name):'';
  shell(`<div class="page-head"><div class="container"><h1>${language==='ar'?'تفاصيل الدواء':'Medicine details'}</h1><p>${language==='ar'?'مش قادرين نعرض الدواء ده.':'We could not show this medicine.'}</p></div></div><main class="content"><div class="container"><div class="panel"><div class="empty"><div class="emoji">🔎</div><b>${title}</b>${heading?`<p style="margin:6px 0 0">${heading}</p>`:''}<p>${reason}</p><p style="margin-top:12px"><a class="btn btn-primary btn-small" href="#search">${language==='ar'?'ابحث عن دواء تاني':'Search for another medicine'}</a></p></div></div></div></main>`);
}
function detailsPage(id){const rawM=db.medicines.find(x=>String(x.id)===String(id)&&isMedicineFromApprovedPharmacy(x));if(!rawM){medicineNotFound(null);return}if(!isSellableMedicine(rawM)){medicineNotFound(rawM);return}const m=enrichMedicineWithLocation(rawM);activeMedicine=m;const matchedPharm=getPharmaciesWithDistance().find(p=>normText(p.name)===normText(m.pharmacy));shell(`<div class="page-head"><div class="container"><h1>Medicine details</h1><p>Review the listing and pharmacy information.</p></div></div><main class="content"><div class="container"><div class="two-col"><div class="panel"><div class="medicine-cover" style="height:220px;border-radius:15px;font-size:75px;overflow:hidden">${medVisual(m)}</div><h2 style="margin-top:20px">${escapeHtml(m.name)}</h2><p style="color:var(--muted)">${escapeHtml(m.description||'Ask the pharmacist if you need advice.')}</p><div class="meta"><span>Ingredient: ${escapeHtml(m.ingredient)}</span><span>Strength: ${escapeHtml(m.strength)}</span><span>Form: ${escapeHtml(m.form)}</span></div><hr class="divider"><div class="price-row"><span>Price</span><strong>${money(m.price)}</strong></div><p class="meta" style="margin-top:10px">Expiry: ${escapeHtml(m.expiry)} · In stock: ${m.qty} · ${isExpired(m)?'Expired':'Not expired'}</p><button class="btn btn-primary" style="width:100%;margin-top:15px" data-action="add-cart" data-id="${m.id}" ${m.qty>0&&!isExpired(m)&&!pharmacyIsClosed(m.pharmacy)?'':'disabled'}>${isExpired(m)?'Expired':pharmacyIsClosed(m.pharmacy)?'Pharmacy closed':m.qty>0?'＋ Add to cart':'Out of stock'}</button></div><div class="panel"><h2>Pharmacy information</h2><h3 style="color:var(--navy)">${escapeHtml(m.pharmacy)}</h3><p style="color:var(--muted);font-size:13px">${escapeHtml(matchedPharm?.address||'Damanhur, Beheira')}</p><div class="meta"><span>📍 ${fmtKmAway(m.distance)}</span>${availabilityBadgeInline(m)}${m.rating?`<span>★ ${m.rating}</span>`:''}<span>🚚 ${escapeHtml(m.delivery)}</span></div>${pharmacyIsClosed(m.pharmacy)?'<div class="notice" style="margin-top:20px;background:#fee2e2;color:#991b1b"><b>This pharmacy is closed right now.</b> You can browse its prices, but ordering is paused until it opens.</div>':''}<div class="notice" style="margin-top:20px">Prices, availability and delivery times are set by the pharmacy.</div></div></div>${(Number(m.qty)<=0||isExpired(m)||pharmacyIsClosed(m.pharmacy)||m.listingStatus==='disabled')?otherPharmaciesPanel(m):''}<div class="panel" style="margin-top:20px"><h2>Lower-priced listings with the same ingredient</h2><div class="notice">A matching active ingredient, strength and dosage form does not prove that products are interchangeable. Ask a pharmacist or doctor before changing a medicine.</div>${db.medicines.filter(x=>x.id!==m.id&&isMedicineFromApprovedPharmacy(x)&&isSellableMedicine(x)&&Number(x.qty)>0&&!pharmacyIsClosed(x.pharmacy)&&normText(x.ingredient)===normText(m.ingredient)&&normText(x.strength)===normText(m.strength)&&normText(x.form)===normText(m.form)&&x.price<m.price).map(x=>`<div class="alt-card"><h4>${escapeHtml(x.name)} · ${money(x.price)}</h4><p style="font-size:12px;color:var(--muted);margin:0 0 7px">${escapeHtml(x.ingredient)} · ${escapeHtml(x.strength)} · ${escapeHtml(x.form)} · ${escapeHtml(x.pharmacy)}</p><span class="savings">You save: ${money(m.price-x.price)}</span><button class="btn btn-soft btn-small" style="float:right" data-action="details" data-id="${x.id}">View listing</button></div>`).join('')||'<p style="color:var(--muted);font-size:13px;margin-top:15px">No lower-priced match found.</p>'}</div></div></main>`)}
function authPage(kind){
  const pharmacy=kind.startsWith('pharmacy'),signup=kind.endsWith('signup');
  if(false){
    shell(`<main class="auth-wrap"><section class="auth-card"><span class="eyebrow">PHARMACY PORTAL</span><h1 style="margin-top:18px">Secure pharmacy registration</h1><p>The connected database is ready, but pharmacy onboarding must use a trusted server-side verification workflow. Demo OTP codes and browser-stored license documents are disabled in connected mode.</p><div class="notice">Next setup required: pharmacy application RPC/Edge Function, private Storage upload policies, and real phone verification.</div><a class="btn btn-primary" href="#pharmacy-login">Back to pharmacy login</a></section></main>`);
    return;
  }
  if(pharmacy&&signup){
    shell(`<main class="auth-wrap"><section class="auth-card auth-card-wide">
      <span class="eyebrow">PHARMACY VERIFICATION</span><h1 style="margin-top:18px">Register your pharmacy</h1>
      <p>Submit your pharmacy details for independent review. Your account will remain pending until an administrator verifies the license.</p>
      <form id="pharmacyRegistrationForm" enctype="multipart/form-data">
        <h3 class="form-section-title">Pharmacy details</h3>
        <div class="two-col">
          <div class="field"><label>Pharmacy name</label><input name="pharmacyName" required maxlength="120"></div>
          <div class="field"><label>License number</label><input name="license" required maxlength="80" autocomplete="off"></div>
          <div class="field"><label>Address</label><input name="address" required maxlength="240"></div>
          <div class="field"><label>Area / city</label><input name="area" required maxlength="120" placeholder="e.g. Damanhur, Beheira"></div>
          <div class="field" style="grid-column:1/-1">
            <label>Pharmacy location</label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn btn-soft btn-small" id="pharmacyGpsBtn">📍 Use my location</button>
              <span class="field-help" id="pharmacyGpsStatus" style="margin:0">Not set yet. This button saves where you are right now, so tap it only while you are inside the pharmacy. If you are somewhere else, set it later from Pharmacy profile with the map.</span>
            </div>
            <input name="lat" id="pharmacyLat" type="hidden">
            <input name="lng" id="pharmacyLng" type="hidden">
          </div>
        </div>
        <h3 class="form-section-title">Contact and responsible pharmacist</h3>
        <div class="two-col">
          <div class="field"><label>Account email</label><input name="email" type="email" required maxlength="160"></div>
          <div class="field"><label>Phone number</label><input name="phone" type="tel" required pattern="(\\+?20)?0?1[0-2,5][0-9]{8}|\\+?[0-9]{8,15}" placeholder="01xxxxxxxxx"></div>
          <div class="field"><label>Responsible pharmacist full name</label><input name="pharmacistName" required maxlength="120"></div>
          <div class="field"><label>Professional credentials / registration number</label><input name="credentials" required maxlength="160" placeholder="Professional registration details"></div>
        </div>
        <div class="field"><label>Pharmacy license document</label><input name="licenseDocument" id="pharmacyLicenseDocument" type="file" accept=".pdf,.jpg,.jpeg,.png" required><small class="field-help">PDF or image, up to 1 MB in this demo. Documents are stored locally in this browser and are not securely uploaded to a server.</small></div>
        <div class="field"><label>Professional credentials document (optional)</label><input name="credentialDocument" id="pharmacistCredentialDocument" type="file" accept=".pdf,.jpg,.jpeg,.png"><small class="field-help">PDF or image, up to 1 MB in this demo.</small></div>
        <div class="field"><label>Password</label><input name="password" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="field"><label>Confirm password</label><input name="confirm" type="password" required minlength="8" autocomplete="new-password"></div>
        <div class="otp-panel"><b>Phone verification (demo OTP)</b><p>Send a one-time code to verify the phone number. In this front-end prototype, the code is simulated and displayed on screen; production must use an SMS provider and server-side verification.</p><div class="inline-actions"><button type="button" id="sendPharmacyOtp" class="btn btn-soft btn-small">Send demo OTP</button><span id="otpDemoHint" class="field-help"></span></div><div class="field" style="margin-top:12px"><label>Enter OTP</label><input name="otp" id="pharmacyOtp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6-digit code" required></div></div>
        <label class="checkline" style="margin:16px 0"><input type="checkbox" name="declaration" required> I confirm that the submitted information is accurate and agree to independent license verification.</label>
        <button class="btn btn-primary" style="width:100%">Submit for verification →</button>
      </form>
      <div class="auth-switch">Already registered? <a href="#pharmacy-login">Pharmacy login</a></div>
      <div class="auth-switch">Customer? <a href="#login">Customer login</a></div>
    </section></main>`);
    let generatedOtp='';
    if(CONNECTED){const op=document.querySelector('.otp-panel');if(op)op.style.display='none';const oi=document.getElementById('pharmacyOtp');if(oi){oi.required=false;oi.removeAttribute('pattern');}
      const lic=document.getElementById('pharmacyLicenseDocument');if(lic)lic.required=true;
      document.querySelectorAll('#pharmacyRegistrationForm .field small').forEach(function(sm){if(/stored locally in this browser/i.test(sm.textContent))sm.textContent='Uploaded to Tiryaq\'s private storage and visible only to you and the Tiryaq reviewer.';});}
    document.getElementById('sendPharmacyOtp').addEventListener('click',()=>{
      const phone=document.querySelector('#pharmacyRegistrationForm [name="phone"]').value.trim();
      if(!phone)return toast('Enter a phone number first.');
      generatedOtp=String(Math.floor(100000+Math.random()*900000));
      document.getElementById('otpDemoHint').textContent=`Demo code: ${generatedOtp}`;
      toast('Demo OTP generated. Production SMS verification is not connected.');
    });
    const gpsBtn=document.getElementById('pharmacyGpsBtn');
    if(gpsBtn){
      gpsBtn.addEventListener('click',()=>{
        const st=document.getElementById('pharmacyGpsStatus');
        if(!navigator.geolocation)return toast('This browser cannot share a location.');
        if(st)st.textContent='Getting your location…';
        navigator.geolocation.getCurrentPosition(pos=>{
          const la=pos.coords.latitude.toFixed(6),lo=pos.coords.longitude.toFixed(6);
          document.getElementById('pharmacyLat').value=la;
          document.getElementById('pharmacyLng').value=lo;
          if(st)st.textContent='Location captured: '+la+', '+lo+' (within about '+Math.round(pos.coords.accuracy)+' m).';
          toast('Pharmacy location captured.');
        },()=>{
          if(st)st.textContent='Could not get your location. Allow location access in your browser and try again.';
          toast('Could not get your location.');
        },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
      });
    }
    document.getElementById('pharmacyRegistrationForm').addEventListener('submit',async e=>{
      e.preventDefault();
      const form=e.currentTarget,fd=new FormData(form),v=Object.fromEntries(fd.entries());
      if(v.password!==v.confirm)return toast('Passwords do not match.');
      if(CONNECTED)return connectedPharmacySignup(v);
      if(!generatedOtp||v.otp!==generatedOtp)return toast('Verify the phone number with the current OTP first.');
      const email=normText(v.email),license=normText(v.license);
      if(db.users.some(x=>x.type==='pharmacy'&&(normText(x.email)===email||normText(x.license)===license||normText(x.pharmacyName)===normText(v.pharmacyName)))||db.pharmacies.some(p=>normText(p.name)===normText(v.pharmacyName)))return toast('An account or pharmacy license with these details already exists.');
      const files=[['licenseDocument',v.licenseDocument],['credentialDocument',v.credentialDocument]];
      for(const [key,file] of files){if(file&&file.size>1*1024*1024)return toast('Each document must be 1 MB or smaller.');if(file&&file.size&&!['application/pdf','image/jpeg','image/png'].includes(file.type))return toast('Use a PDF, JPG or PNG document.');}
      const readFile=file=>new Promise(resolve=>{if(!file||!file.size)return resolve(null);const reader=new FileReader();reader.onload=()=>resolve({name:file.name,type:file.type,size:file.size,data:reader.result});reader.onerror=()=>resolve(null);reader.readAsDataURL(file)});
      const licenseDoc=await readFile(v.licenseDocument),credentialDoc=await readFile(v.credentialDocument);
      const user={type:'pharmacy',email:v.email.trim(),passwordHash:await hashPassword(v.password),name:v.pharmacistName.trim(),pharmacyName:v.pharmacyName.trim(),phone:v.phone.trim(),phoneVerified:true,address:v.address.trim(),area:v.area.trim(),license:v.license.trim(),pharmacistName:v.pharmacistName.trim(),credentials:v.credentials.trim(),licenseDocument:licenseDoc,credentialDocument:credentialDoc,verificationStatus:'pending',verificationHistory:[{status:'pending',at:new Date().toISOString(),by:'system',note:'Application submitted'}],createdAt:new Date().toISOString(),verified:false};
      if(v.lat!==''&&v.lng!==''){user.location={lat:Number(v.lat),lng:Number(v.lng)};}
      db.users.push(user);
      if(!save()){db.users.pop();return;}
      setSession(user);
      toast('Application submitted. Your documents are pending independent review.');
      go('pharmacy-dashboard');
    });
    return;
  }
  const title=pharmacy?'Pharmacy login':(signup?'Create your account':'Welcome back');
  shellBare(`<div class="welcome"><div class="welcome-top"><a class="brand" href="#home" aria-label="Tryaq">${logoMark()}</a><div class="welcome-top-actions"><button class="btn btn-soft btn-small" id="languageToggle" type="button">${language==="en"?"العربية":"English"}</button><a class="btn btn-outline btn-small" href="#home">Browse</a></div></div><div class="welcome-card"><div class="welcome-form"><h1>${title}</h1><p class="welcome-sub">${signup?"Enter your details to create your Tryaq account.":(pharmacy?"Log in to manage your pharmacy\u2019s stock and orders.":"Log in, or create a new account if you are a customer.")}</p><div class="welcome-tabs"><a class="${signup?"":"active"}" href="${pharmacy?"#pharmacy-login":"#login"}">Log in</a><a class="${signup?"active":""}" href="${pharmacy?"#pharmacy-signup":"#signup"}">Sign up</a></div><form id="authForm">${signup?`<div class="field"><label>Full name</label><input name="name" required></div><div class="field"><label>Email address</label><input name="email" type="email" required></div><div class="field"><label>Phone number</label><input name="phone" required></div><div class="field"><label>Location / address</label><input name="address" required></div><div class="field"><label for="hasChronicDisease">Do you have a chronic disease?</label><select id="hasChronicDisease" name="hasChronicDisease" required><option value="" disabled selected>Select an option</option><option value="no">No</option><option value="yes">Yes</option></select></div><div class="field" id="chronicDiseaseDetailsField" hidden><label for="chronicDiseaseDetails">Please specify your chronic disease(s)</label><input id="chronicDiseaseDetails" name="chronicDiseaseDetails"></div><div class="field"><label>Password</label><input name="password" type="password" required minlength="6"></div><div class="field"><label>Confirm password</label><input name="confirm" type="password" required minlength="6"></div>`:`<div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@example.com"></div><div class="field"><label>Password</label><input name="password" type="password" required></div>`}<button class="btn btn-primary welcome-submit" style="width:100%">${signup?"Create account":"Log in"}</button></form><a class="welcome-skip" href="#home">Continue without an account (browse and fill a cart)</a><div class="welcome-roles"><span class="welcome-roles-sep">or</span><div class="role-chips"><a class="role-chip" href="#pharmacy-login">Pharmacy log in</a><a class="role-chip" href="#pharmacy-signup">Pharmacy sign up</a><a class="role-chip" href="#admin-login">Admin log in</a></div></div></div><div class="welcome-art"><div class="art-shapes"><span class="art-pill"></span><span class="art-plus">+</span><span class="art-dot"></span></div><div class="art-logo">${logoMark()}</div><p class="art-tag">Your health .. closer to you</p></div></div></div>`);
  if(signup){const cs=document.getElementById('hasChronicDisease');cs.addEventListener('change',()=>{const yes=cs.value==='yes';document.getElementById('chronicDiseaseDetailsField').hidden=!yes;document.getElementById('chronicDiseaseDetails').required=yes;});}
  document.getElementById('authForm').addEventListener('submit',async e=>{
    e.preventDefault();const v=Object.fromEntries(new FormData(e.target).entries()),email=normText(v.email),role=pharmacy?'pharmacy':'customer';
    // Connected mode uses Supabase Auth for customer accounts. Pharmacy workflows
    // require the separate trusted verification workflow and are not faked here.
    if(window.tiryaqBackendStatus==='connected'){
      if(!signup)return connectedLogin(String(v.email||'').trim(),v.password,pharmacy);
      if(signup){
        if(v.password!==v.confirm)return toast('Passwords do not match.');
        const has=v.hasChronicDisease==='yes';
        const {data,error}=await sb.auth.signUp({email:v.email.trim(),password:v.password,options:{data:{full_name:v.name.trim(),has_chronic_condition:has?'true':'false',phone:v.phone.trim(),address:v.address.trim()}}});
        if(error)return toast(error.message||'Could not create your account.');
        if(!data.user)return toast('Signup started. Check your email to confirm your account.');
        const profileValues={full_name:v.name.trim(),has_chronic_condition:has};
        // The database trigger creates the profile. A confirmed session is required
        // for the RLS-protected update; if email confirmation is enabled, it may be pending.
        if(data.session){
          const {error:profileError}=await window.tiryaqAuth.updateCustomerProfile(data.user.id,profileValues);
          if(profileError)console.warn('[Tiryaq] Profile detail update:',profileError.message);
          setSession({type:'customer',id:data.user.id,email:data.user.email,name:v.name.trim(),phone:v.phone.trim(),address:v.address.trim(),hasChronicDisease:has});
          toast('Account created successfully.');go('customer-dashboard');
        }else{
          toast('Account created. Confirm your email, then log in.');
          go('login');
        }
        return;
      }
      const {data,error}=await window.tiryaqAuth.signIn(email,v.password);
      if(error)return toast(error.message||'Login failed.');
      const {data:profileData,error:profileError}=await window.tiryaqAuth.getProfile(data.user.id);
      if(profileError){try{await sb.auth.signOut()}catch(_){}return toast('Signed in, but your profile could not be loaded: '+((profileError&&profileError.message)||'unknown error')+'. Please try again.');}
      if(!profileData){try{await sb.auth.signOut()}catch(_){}return toast('Signed in, but no Tiryaq profile was found for this account. Contact support so we can finish setting it up.');}
      if(profileData.role!=='customer'){try{await sb.auth.signOut()}catch(_){}return toast('This login is not a customer account. Use the appropriate account portal.');}
      setSession({type:'customer',id:data.user.id,email:data.user.email,name:profileData.full_name||'',phone:profileData.phone||'',address:profileData.address||'',hasChronicDisease:!!profileData.has_chronic_condition});
      toast('Welcome back!');go('customer-dashboard');return;
    }
    if(!signup){
      const existing=db.users.find(u=>normText(u.email)===email&&u.type===role);
      if(!existing)return toast('No account found with this email. Please sign up first.');
      if(!(await verifyPassword(existing,v.password)))return toast('Incorrect password.');
      setSession({type:existing.type,email:existing.email});toast('Welcome back!');go(pharmacy?'pharmacy-dashboard':'customer-dashboard');return;
    }
    if(v.password!==v.confirm)return toast('Passwords do not match.');
    if(db.users.some(u=>normText(u.email)===email&&u.type===role))return toast('An account with this email already exists.');
    const has=v.hasChronicDisease==='yes',user={type:'customer',email:v.email.trim(),passwordHash:await hashPassword(v.password),name:v.name.trim(),phone:v.phone.trim(),address:v.address.trim(),hasChronicDisease:has,chronicDiseases:has?(v.chronicDiseaseDetails||'').trim():'',verified:true};
    db.users.push(user);if(!save()){db.users.pop();return;}setSession(user);toast('Account created.');go('customer-dashboard');
  });
}
function pharmacyHome(){const u=currentUser();if(!u){go('login');return;}if(u.type!=='pharmacy'){home();return;}dashboard();try{const fresh=pendingOrders().filter(o=>seenPending().indexOf(o.id)===-1);if(fresh.length){showNewOrderAlert(fresh);beep();}startPharmacyWatch();}catch(e){}}
function dashboard(){
  const u=currentUser();
  if(!u){go('login');return;}
  const pharmacy=u.type==='pharmacy';
  if(pharmacy){
    const account=pharmacyAccount()||u, status=pharmacyStatus(account);
    if(status!=='verified'){
      const labels={pending:'Pending review',rejected:'Application rejected',suspended:'Account suspended'};
      shell(`<div class="page-head"><div class="container"><h1>Pharmacy dashboard</h1><p>${escapeHtml(account.pharmacyName||account.name)}</p></div></div><main class="content"><div class="container"><div class="panel verification-state-panel"><span class="verification-status status-${status}">${labels[status]||status}</span><h2>${status==='pending'?'Your documents are under review':status==='rejected'?'Your application was rejected':'Your pharmacy account is temporarily disabled'}</h2><p>${status==='pending'?'Thank you for submitting your registration. Our administrators will review your pharmacy details and independently verify the license. You cannot publish medicines, appear as a verified pharmacy, or receive orders until approval.':status==='rejected'?'Please review the rejection reason below and contact support if you believe this decision needs reconsideration.':'Your pharmacy features are disabled while this account is suspended.'}</p>${account.rejectionReason?`<div class="notice"><b>Reason:</b> ${escapeHtml(account.rejectionReason)}</div>`:''}<p class="field-help">Submitted: ${escapeHtml(account.createdAt||'—')}</p><a class="btn btn-outline" href="#pharmacy-profile">View submitted profile</a></div></div></main>`);return;
    }
    const hasLoc=!!pharmacyCoords(account);
    const orders=db.orders.filter(o=>normText(o.pharmacy)===normText(account.pharmacyName));
    const ownMedicines=db.medicines.filter(m=>normText(m.pharmacy)===normText(account.pharmacyName));
    const low=ownMedicines.filter(m=>Number(m.qty)<=(m.lowStock==null?5:Number(m.lowStock)));
    const pending=orders.filter(o=>o.status==='Pending').length;
    const preparing=orders.filter(o=>['Accepted','Preparing'].includes(o.status)).length;
    const ready=orders.filter(o=>o.status==='Ready').length;
    const flowRank=['Pending','Accepted','Preparing','Ready'];
    const toDeliver=orders.filter(o=>!['Completed','Rejected','Cancelled'].includes(o.status)).sort((a,b)=>flowRank.indexOf(a.status)-flowRank.indexOf(b.status));
    shell(`<div class="page-head"><div class="container"><h1>${escapeHtml(account.pharmacyName||account.name||'Your pharmacy')}</h1><p>Your orders, stock and listing in one place. <span class="verification-status status-verified">Verified</span></p></div></div>
      <main class="content"><div class="container dashboard-layout">
      <aside class="side-nav"><h3>Workspace</h3><a class="active" href="#pharmacy-dashboard">Overview</a><a href="#inventory">Medicine inventory</a><a href="#pharmacy-orders">Orders</a><a href="#set-location">Location</a><a href="#pharmacy-profile">Pharmacy profile</a></aside>
      <section>${hasLoc?'':`<div class="notice" style="margin-bottom:18px"><strong>Your location is not set</strong>Customers cannot see how far you are, so your pharmacy ranks last in nearby searches. <a class="btn btn-primary btn-small" href="#set-location" style="margin-left:8px">Add your location</a></div>`}<div class="stats">
      <div class="stat"><span>New orders</span><strong>${pending}</strong></div>
      <div class="stat"><span>Preparing</span><strong>${preparing}</strong></div>
      <div class="stat"><span>Ready to deliver</span><strong>${ready}</strong></div>
      <div class="stat"><span>Low stock</span><strong>${low.length}</strong></div></div>
      ${low.length?`<div class="notice" style="margin-bottom:18px"><strong>Low-stock alert</strong>${low.map(m=>escapeHtml(m.name)).join(', ')} — review your inventory.</div>`:''}
      <div class="panel"><div class="panel-head"><h2>Orders to deliver</h2><a href="#pharmacy-orders" class="btn btn-soft btn-small">Open orders</a></div>
      ${toDeliver.length?toDeliver.slice(0,6).map(orderRow).join(''):'<div class="empty">No orders waiting right now. New customer orders show up here.</div>'}</div>
      <div class="panel"><div class="panel-head"><h2>Quick actions</h2></div><div class="inline-actions"><a class="btn btn-primary btn-small" href="#inventory">Manage inventory</a><a class="btn btn-soft btn-small" href="#set-location">Set map location</a><a class="btn btn-outline btn-small" href="#pharmacy-profile">Edit pharmacy profile</a></div></div></section></div></main>`);
  }else{
    const orders=db.orders.filter(o=>o.email===u.email);
    const inProgress=orders.filter(o=>!['Completed','Rejected','Cancelled'].includes(o.status)).length;
    const healthNote=u.hasChronicDisease?`<div class="notice" style="margin-bottom:18px"><strong>Chronic condition on file:</strong> ${escapeHtml(u.chronicDiseases||'Yes')}</div>`:'';
    const recs=getRecommendedPharmacies();
    const nearest=recs[0];
    const customerOrdersButton=`<a class="customer-orders-button" href="#orders"><span class="orders-button-icon">📦</span><span>Customer Orders</span><span class="orders-button-count">${orders.length}</span><span aria-hidden="true">›</span></a>`;
    shell(`<div class="page-head"><div class="container"><h1>Your account</h1><p>Welcome back, ${escapeHtml(u.name)}.</p></div></div>
      <main class="content"><div class="container dashboard-layout">
      <aside class="side-nav"><h3>My account</h3><a class="active" href="#customer-dashboard">Overview</a><a href="#search">Find medicine</a><a href="#cart">My cart (${db.cart.length})</a><a href="#orders">Order history</a></aside>
      <section>${healthNote}${customerOrdersButton}<div class="stats"><div class="stat"><span>My orders</span><strong>${orders.length}</strong></div><div class="stat"><span>In progress</span><strong>${inProgress}</strong></div></div>
      <div class="panel"><div class="panel-head"><h2>Recent orders</h2><a href="#orders" class="btn btn-soft btn-small">Order history</a></div>
      ${orders.length?orders.slice(-4).reverse().map(orderRow).join(''):'<div class="empty"><div class="emoji">🧾</div><b>No orders yet</b><p>Your orders will appear here.</p><a class="btn btn-primary btn-small" href="#search">Find medicine</a></div>'}</div></section></div></main>`);
  }
}
function canCustomerModifyOrder(o){
  return o && o.status==='Pending';
}
function canCustomerCancelOrder(o){
  return o && o.status==='Pending';
}
function restoreOrderStock(o){
  if(!o || !Array.isArray(o.items) || o.stockRestored)return;
  o.stockRestored=true;
  o.items.forEach(item=>{
    const med=db.medicines.find(m=>Number(m.id)===Number(item.id)||normText(m.name)===normText(item.name)&&normText(m.pharmacy)===normText(o.pharmacy));
    if(med)med.qty=Number(med.qty||0)+Number(item.qty||0);
  });
}
function adjustOrderStockForItem(o,itemIndex,newQty){
  const item=o.items[itemIndex];
  if(!item)return;
  const oldQty=Number(item.qty||0);
  const diff=newQty-oldQty;
  const med=db.medicines.find(m=>Number(m.id)===Number(item.id)||(normText(m.name)===normText(item.name)&&normText(m.pharmacy)===normText(o.pharmacy)));
  if(med && diff>0){
    const maxExtra=Number(med.qty||0);
    const actualExtra=Math.min(diff,maxExtra);
    med.qty=Math.max(0,maxExtra-actualExtra);
    item.qty=oldQty+actualExtra;
  }else{
    if(med && diff<0){
      med.qty=Number(med.qty||0)+Math.abs(diff);
    }
    item.qty=newQty;
  }
  o.total=o.items.reduce((sum,it)=>sum+Number(it.price||0)*Number(it.qty||0),0);
}
function orderRow(o){
  const u=currentUser();
  const isCustomerOrder=u && u.type!=='pharmacy' && normText(o.email)===normText(u.email);
  const modifiable=isCustomerOrder && canCustomerModifyOrder(o);
  const cancellable=isCustomerOrder && canCustomerCancelOrder(o);
  return `<div class="cart-row">
    <div>
      <b style="color:var(--navy)">#${escapeHtml(o.id)}</b>
      <div style="font-size:12px;color:var(--muted);margin-top:5px">${o.items.map(i=>escapeHtml(i.name)+' × '+i.qty).join(', ')}</div>
      <small style="color:var(--muted)">${u&&u.type==='pharmacy'?escapeHtml(o.customer||'Customer'):escapeHtml(o.pharmacy)}${o.date?' · '+escapeHtml(o.date):''}</small>
      ${o.address?`<div style="font-size:12px;color:var(--muted);margin-top:4px">📍 ${escapeHtml(o.address)}</div>`:''}
    </div>
    <div style="text-align:right">
      <b>${money(o.total)}</b>
      <div style="margin-top:7px"><span class="status ${['Rejected','Cancelled'].includes(o.status)?'gray':o.status==='Pending'?'warn':''}">${escapeHtml(o.status)}</span></div>
      ${isCustomerOrder?`<div class="inline-actions" style="justify-content:flex-end;margin-top:10px"><button type="button" class="btn btn-soft btn-small" data-action="reorder" data-order-id="${escapeAttr(o.id)}">${language==='ar'?'اطلب تاني':'Order again'}</button><a class="btn btn-outline btn-small" href="#receipt?${encodeURIComponent(o.id)}">${escapeHtml(tt('Receipt'))}</a></div>`:''}
      ${cancellable?`<div class="inline-actions" style="justify-content:flex-end;margin-top:10px">
        ${modifiable?`<button type="button" class="btn btn-soft btn-small" data-action="edit-order" data-order-id="${escapeAttr(o.id)}">Edit order</button>`:''}
        <button type="button" class="btn btn-outline btn-small" data-action="cancel-order" data-order-id="${escapeAttr(o.id)}">Cancel order</button>
      </div>`:''}
    </div>
  </div>`;
}
function editOrderPage(orderId){
  const u=currentUser();
  if(!u){go('login');return;}
  const o=db.orders.find(x=>x.id===orderId && normText(x.email)===normText(u.email));
  if(!o){toast('Order not found.');go('orders');return;}
  if(!canCustomerModifyOrder(o)){toast('This order can no longer be edited.');go('orders');return;}
  shell(`<div class="page-head"><div class="container"><h1>Edit order #${escapeHtml(o.id)}</h1><p>Update quantities, delivery details, or payment method for ${escapeHtml(o.pharmacy)}.</p></div></div>
  <main class="content"><div class="container"><form id="editOrderForm" class="panel">
    <h2>Order items</h2>
    <div style="margin-bottom:20px">
      ${o.items.map((item,idx)=>{
        const med=db.medicines.find(m=>Number(m.id)===Number(item.id));
        const maxAllowed=Number(item.qty||0)+Number(med?.qty||0);
        return `<div class="cart-row">
          <div>
            <b>${escapeHtml(item.name)}</b>
            <div style="font-size:12px;color:var(--muted)">${money(item.price)} each · Up to ${maxAllowed} available</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <label style="font-size:12px;font-weight:700;color:var(--navy)">Qty:
              <input class="qty edit-order-qty" type="number" min="0" max="${maxAllowed}" value="${Number(item.qty||0)}" data-item-index="${idx}" style="width:76px;margin-left:6px">
            </label>
          </div>
        </div>`;
      }).join('')}
    </div>
    <hr class="divider">
    <div class="two-col">
      <div>
        <div class="field"><label for="editOrderPhone">Phone number</label><input id="editOrderPhone" name="phone" type="tel" required value="${escapeAttr(o.phone||'')}"></div>
        <div class="field"><label for="editOrderDeliveryType">How would you like to receive your order?</label><select id="editOrderDeliveryType" name="deliveryType"><option value="Delivery" ${o.deliveryType==='Delivery'?'selected':''}>Deliver to my address</option><option value="Pickup" ${o.deliveryType==='Pickup'?'selected':''}>Pick up from the pharmacy</option></select></div>
        <div class="field"><label for="editOrderPayment">Payment method</label><select id="editOrderPayment" name="payment"><option value="Cash on Delivery" ${o.payment==='Cash on Delivery'?'selected':''}>Cash on Delivery</option><option value="Pay at Pharmacy" ${o.payment==='Pay at Pharmacy'?'selected':''}>Pay at Pharmacy</option></select></div>
      </div>
      <div>
        <div class="field" id="editOrderAddressGroup"><label for="editOrderAddress">Delivery address / notes</label><textarea id="editOrderAddress" name="address" rows="4" required>${escapeHtml(o.deliveryType==='Pickup'?(o.address||''):(o.address||''))}</textarea></div>
      </div>
    </div>
    <div class="inline-actions" style="margin-top:16px">
      <button type="submit" class="btn btn-primary">Save order changes</button>
      <a class="btn btn-outline" href="#orders">Back to orders</a>
    </div>
  </form></div></main>`);

  const delivSel=document.getElementById('editOrderDeliveryType');
  const addrInput=document.getElementById('editOrderAddress');
  function syncDeliveryInput(){
    const isPickup=delivSel.value==='Pickup';
    if(isPickup && (!addrInput.value.trim() || addrInput.value.includes('Customer will collect'))){
      addrInput.value='Customer will collect the order at the pharmacy.';
    }
  }
  delivSel.addEventListener('change',syncDeliveryInput);

  document.getElementById('editOrderForm').addEventListener('submit',e=>{
    e.preventDefault();
    const latest=db.orders.find(x=>x.id===orderId&&normText(x.email)===normText(u.email));
    if(!latest||!canCustomerModifyOrder(latest)){toast('Only Pending orders can be edited.');go('orders');return;}
    const fd=new FormData(e.target);
    const v=Object.fromEntries(fd.entries());
    if(v.deliveryType==='Delivery'&&(!(v.address||'').trim()||(v.address||'').includes('Customer will collect')))return toast('Enter a delivery address for delivery orders.');
    const qtyInputs=[...document.querySelectorAll('.edit-order-qty')];
    for(const inp of qtyInputs){
      const original=o.items[Number(inp.dataset.itemIndex)];
      const current=original&&db.medicines.find(m=>Number(m.id)===Number(original.id));
      if(!current||!isSellableMedicine(current)){toast(`${original?.name||'A medicine'} is unavailable or expired; this order cannot be edited.`);return;}
    }
    const updatedItems=[];
    qtyInputs.forEach(inp=>{
      const idx=Number(inp.dataset.itemIndex);
      const origItem=o.items[idx];
      if(!origItem)return;
      const med=db.medicines.find(m=>Number(m.id)===Number(origItem.id));
      if(!med)return;
      const maxAllowed=Number(origItem.qty||0)+Number(med.qty||0);
      const nextQty=Math.max(0,Math.min(maxAllowed,Math.floor(Number(inp.value)||0)));
      const diff=nextQty-Number(origItem.qty||0);
      if(med){
        if(diff>0)med.qty=Math.max(0,Number(med.qty||0)-diff);
        else if(diff<0)med.qty=Number(med.qty||0)+Math.abs(diff);
      }
      if(nextQty>0){
        updatedItems.push({...origItem,qty:nextQty});
      }
    });
    if(!updatedItems.length){
      return toast('Keep at least 1 item in the order or click Cancel order instead.');
    }
    o.items=updatedItems;
    o.total=updatedItems.reduce((s,it)=>s+Number(it.price||0)*Number(it.qty||0),0);
    o.phone=(v.phone||'').trim()||o.phone;
    o.deliveryType=v.deliveryType||'Delivery';
    o.payment=v.payment||'Cash on Delivery';
    o.address=o.deliveryType==='Pickup'
      ? ((v.address||'').trim()||'Customer will collect the order at the pharmacy.')
      : ((v.address||'').trim()||o.address);
    save();
    toast('Order updated.');
    go('orders');
  });
}
function parseDelimitedRow(line,delim){
  const out=[];
  let cur='';
  let inQuotes=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(ch==='"'){
      if(inQuotes && line[i+1]==='"'){cur+='"';i++}
      else inQuotes=!inQuotes;
    }else if(ch===delim && !inQuotes){
      const thousandsComma=delim===',' && /^\d{1,3}(?:,\d{3})*$/.test(cur) && /^\d{3}(?:,|$)/.test(line.slice(i+1));
      if(thousandsComma){cur+=ch;}else{out.push(cur.trim());cur='';}
    }else{
      cur+=ch;
    }
  }
  out.push(cur.trim());
  return out;
}
async function loadPdfEngine(){
  if(window.pdfjsLib)return window.pdfjsLib;
  await new Promise((res,rej)=>{
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    s.onload=res;
    s.onerror=()=>rej(new Error('Could not load the PDF reader. Check the internet connection.'));
    document.head.appendChild(s);
  });
  if(window.pdfjsLib&&window.pdfjsLib.GlobalWorkerOptions)window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  return window.pdfjsLib;
}
async function extractPdfLines(file){
  const pdfjs=await loadPdfEngine();
  const buf=await file.arrayBuffer();
  const doc=await pdfjs.getDocument({data:buf}).promise;
  const lines=[];
  for(let p=1;p<=doc.numPages;p++){
    const page=await doc.getPage(p);
    const tc=await page.getTextContent();
    const rows=new Map();
    (tc.items||[]).forEach(it=>{
      if(!it.str||!it.str.trim())return;
      const y=Math.round((it.transform&&it.transform[5]||0)/3)*3;
      if(!rows.has(y))rows.set(y,[]);
      rows.get(y).push({x:(it.transform&&it.transform[4])||0,t:it.str});
    });
    [...rows.entries()].sort((a,b)=>b[0]-a[0]).forEach(entry=>{
      const items=entry[1].sort((a,b)=>a.x-b.x);
      lines.push(items.map(i=>i.t).join(' ').replace(/\s+/g,' ').trim());
    });
  }
  return lines;
}
const PDF_FORM_WORDS=[['effervescent','Effervescent tablet'],['suppositor','Suppository'],['inhaler','Inhaler'],['ointment','Ointment'],['sachet','Sachet'],['capsule','Capsule'],['tablet','Tablet'],['syrup','Syrup'],['suspension','Syrup'],['cream','Cream'],['drops','Drops'],['injection','Injection'],['ampoule','Injection'],['vial','Injection'],['spray','Spray'],['gel','Gel'],['solution','Solution']];
function analyzePdfLines(lines){
  const out=[],seen=new Set();
  const STOP=/^(total|subtotal|discount|page|tel|phone|address|email|www|date|invoice|price list|item|code|qty|quantity|stock|expiry)\b/i;
  for(let raw of lines){
    let line=String(raw||'').replace(/\s+/g,' ').trim();
    if(line.length<4)continue;
    if(/^page\s+\d+/i.test(line))continue;
    if(STOP.test(line)&&line.split(' ').length<6)continue;
    const all=[...line.matchAll(/(\d{1,6}(?:[.,]\d{1,2})?)/g)].filter(x=>x.index>0);
    if(!all.length)continue;
    const nums=all.filter(m=>{
      const after=line.slice(m.index+m[0].length,m.index+m[0].length+7);
      if(/^\s?(mg|ml|mcg|gm|g|iu|%)\b/i.test(after))return false;
      const before=line.slice(Math.max(0,m.index-1),m.index);
      if(/[A-Za-z\u0600-\u06FF]/.test(before))return false;
      return true;
    });
    if(!nums.length)continue;
    const clusterStart=Math.max(0,line.length-40);
    const cluster=nums.filter(m=>m.index>=clusterStart);
    const use=cluster.length?cluster:[nums[nums.length-1]];
    let price=null,qty=null;
    if(use.length>=2){
      const dec=use.filter(m=>/[.,]\d{1,2}$/.test(m[1]));
      const priceTok=dec.length?dec[0]:use[use.length-2];
      price=Number(String(priceTok[1]).replace(',','.'));
      const lastTok=use[use.length-1];
      if(lastTok!==priceTok){
        const q=Number(String(lastTok[1]).replace(',','.'));
        if(Number.isInteger(q)&&q>=0&&q<=99999)qty=q;
      }
    }else{
      price=Number(String(use[0][1]).replace(',','.'));
    }
    if(!(price>0&&price<100000))continue;
    let name=line.slice(0,use[0].index).replace(/[-–—|:.,;\s]+$/,'').trim();
    name=name.replace(/^\d{2,8}\s+/,'').trim();
    if(name.length<3)continue;
    if(!/[A-Za-z\u0600-\u06FF]/.test(name))continue;
    if(STOP.test(name))continue;
    const key=name.toLowerCase();
    if(seen.has(key))continue;
    seen.add(key);
    const low=name.toLowerCase();
    let form='Tablet';
    for(const pair of PDF_FORM_WORDS){if(low.indexOf(pair[0])!==-1){form=pair[1];break;}}
    const sm=name.match(/(\d+(?:[.,]\d+)?\s?(?:mg|ml|mcg|gm|g|iu|%)\b)/i);
    const strength=sm?sm[1].replace(',','.'):'Standard';
    out.push({name:name.slice(0,120),strength:strength,form:form,price:price,qty:(qty==null?0:qty),noQty:(qty==null)});
  }
  return out;
}
function pdfRowsToCsv(rows){
  const cell=v=>String(v==null?'':v).replace(/[\r\n]+/g,' ').replace(/,/g,' ').trim();
  const head='name,ingredient,strength,form,price,qty,expiry';
  return [head].concat(rows.map(r=>[cell(r.name),'General',cell(r.strength),cell(r.form),r.price,r.qty,''].join(','))).join('\n');
}
function wirePdfImport(textArea,updateBulkPreview){
  const pdfBtn=document.getElementById('bulkPdfBtn');
  const pdfInput=document.getElementById('bulkPdfInput');
  const status=document.getElementById('bulkPdfStatus');
  if(!pdfBtn||!pdfInput)return;
  pdfBtn.addEventListener('click',()=>pdfInput.click());
  pdfInput.addEventListener('change',async e=>{
    const file=e.target.files&&e.target.files[0];
    if(!file)return;
    pdfBtn.disabled=true;
    if(status)status.textContent='Reading '+file.name+'…';
    try{
      const lines=await extractPdfLines(file);
      const rows=analyzePdfLines(lines);
      if(!rows.length){
        if(status)status.textContent='No medicine rows found in that PDF. Try the CSV option instead.';
        pdfBtn.disabled=false;
        return;
      }
      textArea.value=pdfRowsToCsv(rows);
      updateBulkPreview();
      const noQty=rows.filter(r=>r.noQty).length;
      if(status)status.textContent='Read '+rows.length+' medicines from '+file.name+'.'+(noQty?' '+noQty+' of them have no quantity in the file, so they are added as 0 (not available) until you set the stock.':'')+' Ingredient is set to General and expiry is left blank for you to fill. Check the rows before adding.';
      toast(rows.length+' medicines read from the PDF.');
    }catch(err){
      console.error(err);
      if(status)status.textContent='Could not read that PDF: '+((err&&err.message)||err);
    }
    pdfBtn.disabled=false;
  });
}
function parseBulkMedicinesText(rawText){
  const text=String(rawText||'').replace(/\r\n/g,'\n').trim();
  if(!text)return [];
  const trimmed=text.trim();
  if(trimmed.startsWith('[')||trimmed.startsWith('{')){
    try{
      const parsed=JSON.parse(trimmed);
      const arr=Array.isArray(parsed)?parsed:(Array.isArray(parsed.medicines)?parsed.medicines:[]);
      const objectRows=arr.filter(x=>x && typeof x==='object');
      const normalized=objectRows.map((x,idx)=>({
        name:String(x.name||x.medicine||x.title||'').trim(),
        ingredient:String(x.ingredient||x.activeIngredient||'General').trim()||'General',
        strength:String(x.strength||x.dosage||'Standard').trim()||'Standard',
        form:String(x.form||x.type||'Tablet').trim()||'Tablet',
        price:Number(String(x.price??'').replace(/,/g,'')),
        qty:Number(String(x.qty??x.quantity??x.stock??'').replace(/,/g,'')),
        expiry:String(x.expiry||x.expiryDate||'').trim(),
        description:String(x.description||x.notes||'Uploaded via pharmacy inventory file.').trim(),
        emoji:String(x.emoji||'💊').trim()||'💊',
        _row:idx+1
      }));
      const valid=normalized.filter(m=>m.name&&Number.isFinite(m.price)&&m.price>0&&Number.isInteger(m.qty)&&m.qty>=0);
      valid.skippedCount=(arr.length-objectRows.length)+(normalized.length-valid.length);
      return valid;
    }catch(e){}
  }
  const lines=text.split('\n').map(l=>l.trim()).filter(Boolean);
  if(!lines.length)return [];
  const firstLine=lines[0];
  const delim=firstLine.includes('\t')?'\t':(firstLine.includes(';')?';':(firstLine.includes(',')?',':'|'));
  const headers=parseDelimitedRow(firstLine,delim).map(h=>normText(h));
  const hasHeader=headers.some(h=>['name','medicine','medicine name','price','qty','quantity','ingredient','strength','form','type'].includes(h));
  const dataLines=hasHeader?lines.slice(1):lines;
  const colIdx=names=>{
    for(const n of names){
      const idx=headers.indexOf(n);
      if(idx!==-1)return idx;
    }
    return -1;
  };
  const iName=hasHeader?colIdx(['name','medicine','medicine name','title']):0;
  const iIng=hasHeader?colIdx(['ingredient','active ingredient','active_ingredient']):1;
  const iStr=hasHeader?colIdx(['strength','dosage']):2;
  const iForm=hasHeader?colIdx(['form','type','dosage form','medicine type']):3;
  const iPrice=hasHeader?colIdx(['price','cost']):4;
  const iQty=hasHeader?colIdx(['qty','quantity','stock','count']):5;
  const iExp=hasHeader?colIdx(['expiry','expiry date','expiration']):6;
  const iDesc=hasHeader?colIdx(['description','notes']):7;

  const results=[];results.skippedCount=0;results.skippedRows=[];
  dataLines.forEach((line,i)=>{
    const cols=parseDelimitedRow(line,delim);
    const name=(cols[iName>=0?iName:0]||'').trim();
    if(!name){results.skippedCount+=1;(results.skippedRows=results.skippedRows||[]).push({row:i+1,name:'(no name)',reason:'the name column is empty'});return;}
    const ingredient=(cols[iIng>=0?iIng:1]||'').trim()||'General';
    const strength=(cols[iStr>=0?iStr:2]||'').trim()||'Standard';
    const form=(cols[iForm>=0?iForm:3]||'').trim()||'Tablet';
    const rawPrice=cols[iPrice>=0?iPrice:4];
    const priceText=String(rawPrice??'').replace(/,/g,'').trim();const price=priceText===''?NaN:Number(priceText);
    const rawQty=cols[iQty>=0?iQty:5];
    const qtyText=String(rawQty??'').replace(/,/g,'').trim();const qty=qtyText===''?NaN:Number(qtyText);
    const expiry=(cols[iExp>=0?iExp:6]||'').trim();
    const description=(cols[iDesc>=0?iDesc:7]||'').trim()||'Uploaded via pharmacy inventory file.';
    if(!Number.isFinite(price)||price<=0||!Number.isFinite(qty)||qty<0||!Number.isInteger(qty)){results.skippedCount=(results.skippedCount||0)+1;(results.skippedRows=results.skippedRows||[]).push({row:i+1,name:name,reason:'price must be above 0 and quantity a whole number 0 or more'});return;}results.push({name,ingredient,strength,form,price,qty,expiry,description,emoji:'💊',_row:i+1});
  });
  return results;
}
function importMedicinesToPharmacy(parsedList,u){
  if(!u||!Array.isArray(parsedList)||!parsedList.length)return 0;
  const pharm=db.pharmacies.find(p=>normText(p.name)===normText(u.pharmacyName));
  let addedOrUpdated=0;
  parsedList.forEach((entry,idx)=>{
    const existing=db.medicines.find(m=>normText(m.pharmacy)===normText(u.pharmacyName)&&normText(m.name)===normText(entry.name)&&normText(m.strength)===normText(entry.strength));
    if(existing){
      existing.price=entry.price;
      existing.qty=entry.qty;
      existing.ingredient=entry.ingredient||existing.ingredient;
      existing.form=entry.form||existing.form;
      if(entry.expiry)existing.expiry=entry.expiry;
      if(entry.description)existing.description=entry.description;
      addedOrUpdated+=1;
    }else{
      db.medicines.push({
        id:Date.now()+idx+Math.floor(Math.random()*1000),
        name:entry.name,
        ingredient:entry.ingredient,
        strength:entry.strength,
        form:entry.form,
        price:entry.price,
        qty:entry.qty,
        expiry:entry.expiry,
        description:entry.description,
        pharmacy:u.pharmacyName,
        distance:pharm?.distance??1.5,
        rating:pharm?.rating??4.5,
        delivery:pharm?.delivery??'30–45 min',
        emoji:entry.emoji||'💊'
      });
      addedOrUpdated+=1;
    }
  });
  save();
  return addedOrUpdated;
}
function downloadSampleInventoryCsv(){
  const sampleCsv=[
    'name,ingredient,strength,form,price,qty,expiry,description',
    'Augmentin 1g,Amoxicillin and clavulanic acid,1000 mg,Tablet,135,24,2027-10-15,Pharmacy stock item',
    'Brufen 400,Ibuprofen,400 mg,Syrup,48,18,2027-08-20,Oral suspension'
  ].join('\n');
  const blob=new Blob([sampleCsv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download='tiryaq-pharmacy-medicines-template.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
function inventory(){
  const u=requireVerifiedPharmacy();
  if(!u)return
  const list=db.medicines.filter(m=>normText(m.pharmacy)===normText(u.pharmacyName));
  shell(`<div class="page-head"><div class="container"><h1>Medicine inventory</h1><p>Manage and upload listings for ${escapeHtml(u.pharmacyName)}.</p></div></div>
  <main class="content"><div class="container">
    <div class="panel bulk-upload-panel" style="margin-bottom:22px">
      <div class="panel-head" style="flex-wrap:wrap;gap:10px">
        <div>
          <span class="eyebrow" style="margin-bottom:8px"><i></i> BULK PHARMACY UPLOAD</span>
          <h2 style="margin:0">Upload medicines file to inventory</h2>
        </div>
        <button type="button" class="btn btn-outline btn-small" id="downloadSampleCsvBtn">⬇ Download CSV template</button>
      </div>
      <p style="color:var(--muted);font-size:13px;margin:6px 0 14px">Upload a <b>.csv</b>, <b>.txt</b>, or <b>.json</b> file containing your pharmacy's medicines (<code>name, ingredient, strength, form, price, qty, expiry</code>), or paste rows directly below.</p>
      <div class="bulk-upload-controls">
        <label class="btn btn-soft btn-small" for="bulkInventoryFileInput" style="cursor:pointer">📁 Choose medicines file</label>
        <input id="bulkInventoryFileInput" type="file" accept=".csv,.txt,.json,text/csv,text/plain,application/json" style="display:none">
        <span id="bulkFileName" style="font-size:12px;color:var(--muted)">No file selected</span>
      </div>
      <div class="bulk-upload-controls" style="margin-top:10px;flex-wrap:wrap;gap:10px;align-items:center">
        <button type="button" class="btn btn-soft btn-small" id="bulkPdfBtn">📄 Upload a PDF price list</button>
        <input id="bulkPdfInput" type="file" accept=".pdf,application/pdf" style="display:none">
              </div>
      <div id="bulkPdfStatus" style="font-size:12px;color:var(--muted);margin-top:8px"></div>
      <div class="field" style="margin-top:14px">
        <label for="bulkInventoryText">Or paste medicine rows (CSV / TSV / JSON)</label>
        <textarea id="bulkInventoryText" rows="4" placeholder="Augmentin 1g, Amoxicillin, 1000 mg, Tablet, 135, 24, 2027-10-15"></textarea>
      </div>
      <div id="bulkPreviewBox" class="bulk-preview-box" hidden></div>
      <div class="inline-actions" style="margin-top:12px">
        <button type="button" class="btn btn-primary btn-small" id="importBulkMedicinesBtn">＋ Add uploaded medicines to inventory</button>
      </div>
    </div>
    <div class="panel-head" style="gap:10px;flex-wrap:wrap;align-items:center">
      <h2 style="margin:0">${language==='ar'?`أدويتك (${list.length})`:`Your medicines (${list.length})`}</h2>
      <div class="inline-actions" style="gap:8px;align-items:center;margin-inline-start:auto;flex-wrap:wrap">
        <input id="invSearch" type="search" autocomplete="off" aria-label="${language==='ar'?'ابحث في مخزونك':'Search your inventory'}" placeholder="${language==='ar'?'ابحث بالاسم أو المادة الفعالة':'Search by name or active ingredient'}" style="min-width:220px;padding:9px 11px;border:1px solid var(--line);border-radius:10px">
        <button type="button" class="btn btn-outline btn-small" id="invSearchClear" hidden>${language==='ar'?'مسح':'Clear'}</button>
        <label class="checkline" style="margin:0;font-size:12px"><input type="checkbox" id="invOnlyLow"> ${tt('Low stock only')}</label>
        <label class="checkline" style="margin:0;font-size:12px"><input type="checkbox" id="invOnlyExpiring"> ${tt('Expiring within 90 days')}</label>
        <span id="invCount" class="field-help" style="margin:0;font-weight:700" hidden></span>
        <a class="btn btn-primary btn-small" href="#add-medicine">＋ Add medicine</a>
      </div>
    </div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Medicine</th><th>Price</th><th>Quantity</th><th>Stock status</th><th>Actions</th></tr></thead><tbody>${list.map(m=>`<tr data-search="${escapeAttr(normalizeSearch((m.name||'')+' '+(m.ingredient||'')))}" data-low="${m.qty<=(m.lowStock==null?5:m.lowStock)?'1':'0'}" data-expiring="${expiringSoon(m)?'1':'0'}" data-disabled="${m.listingStatus==='disabled'?'1':'0'}"><td><b>${escapeHtml(m.name)}</b><br><small>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}${m.packSize?' · '+escapeHtml(m.packSize):''}${m.manufacturer?' · '+escapeHtml(m.manufacturer):''}</small></td><td>${money(m.price)}</td><td>${m.qty}</td><td>${m.listingStatus==='disabled'?'<span class="status gray">'+tt('Hidden')+'</span><br>':''}<span class="status ${m.qty<=(m.lowStock==null?5:m.lowStock)?'warn':''}">${isExpired(m)?'Expired':!isSellableMedicine(m)?'No expiry date':m.qty<=(m.lowStock==null?5:m.lowStock)?'Low stock':m.qty?'Available':'Out of stock'}</span>${availabilityBadgeHtml(m)}</td><td><button class="btn btn-soft btn-small" data-action="confirm-stock" data-uuid="${escapeAttr(m.uuid||'')}">${tt('Confirm availability')}</button> <button class="btn btn-outline btn-small" data-action="toggle-listing" data-uuid="${escapeAttr(m.uuid||'')}" data-next="${m.listingStatus==='disabled'?'active':'disabled'}">${m.listingStatus==='disabled'?tt('Show to customers'):tt('Hide from customers')}</button> <button class="btn btn-soft btn-small" data-action="toggle-stock" data-id="${m.id}">${m.qty>0?'Mark out of stock':'Back in stock'}</button> <button class="btn btn-soft btn-small" data-action="edit-medicine" data-id="${m.id}">Edit</button> <button class="btn btn-outline btn-small" data-action="delete-medicine" data-id="${m.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5">No medicines yet. Upload a file or add your first listing.</td></tr>'}</tbody></table></div>
    <div id="invNoMatch" class="empty" hidden style="margin-top:14px"><div class="emoji">🔎</div><b>${language==='ar'?'مفيش دواء في مخزونك بالاسم ده':'No medicine in your inventory matches that'}</b><p>${language==='ar'?'جرّب اسم تاني أو امسح البحث.':'Try another name, or clear the search.'}</p></div>
  </div></main>`);

  const invSearch=document.getElementById('invSearch');
  if(invSearch){
    const invRows=Array.from(document.querySelectorAll('#app tbody tr[data-search]'));
    const invClear=document.getElementById('invSearchClear');
    const invCount=document.getElementById('invCount');
    const invEmpty=document.getElementById('invNoMatch');
    if(!invRows.length){invSearch.style.display='none';if(invClear)invClear.style.display='none';}
    const applyInvFilter=function(){
      const q=normalizeSearch(invSearch.value);
      const onlyLow=!!(document.getElementById('invOnlyLow')||{}).checked;
      const onlyExp=!!(document.getElementById('invOnlyExpiring')||{}).checked;
      let shown=0;
      invRows.forEach(function(tr){
        let hit=!q||String(tr.dataset.search||'').indexOf(q)>-1;
        if(hit&&onlyLow)hit=tr.dataset.low==='1';
        if(hit&&onlyExp)hit=tr.dataset.expiring==='1';
        tr.style.display=hit?'':'none';
        if(hit)shown++;
      });
      if(invClear)invClear.hidden=!q;
      if(invCount){invCount.hidden=!q;invCount.textContent=language==='ar'?(shown+' من '+invRows.length):(shown+' of '+invRows.length);}
      if(invEmpty)invEmpty.hidden=!(q&&shown===0);
    };
    invSearch.addEventListener('input',applyInvFilter);
    ['invOnlyLow','invOnlyExpiring'].forEach(function(id){const el=document.getElementById(id);if(el)el.addEventListener('change',applyInvFilter)});
    if(invClear)invClear.addEventListener('click',function(){invSearch.value='';applyInvFilter();invSearch.focus();});
    applyInvFilter();
  }
  const fileInput=document.getElementById('bulkInventoryFileInput');
  const fileLabel=document.getElementById('bulkFileName');
  const textArea=document.getElementById('bulkInventoryText');
  const previewBox=document.getElementById('bulkPreviewBox');
  const importBtn=document.getElementById('importBulkMedicinesBtn');
  const dlBtn=document.getElementById('downloadSampleCsvBtn');

  function updateBulkPreview(){
    const items=parseBulkMedicinesText(textArea.value);
    if(!items.length){
      previewBox.hidden=true;
      previewBox.innerHTML='';
      return;
    }
    previewBox.hidden=false;
    previewBox.innerHTML=`<div style="font-size:12px;font-weight:800;color:var(--navy);margin-bottom:8px">Ready to add/update ${items.length} medicine${items.length===1?'':'s'} · ${items.skippedCount||0} invalid rows will be skipped</div>
      <div class="bulk-chip-list">${items.map(it=>`<span class="bulk-chip">${escapeHtml(it.name)} (${escapeHtml(it.strength)}, ${money(it.price)}, qty: ${it.qty})</span>`).join('')}</div>`;
  }

  fileInput.addEventListener('change',e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    fileLabel.textContent=file.name;
    const reader=new FileReader();
    reader.onload=()=>{
      textArea.value=String(reader.result||'');
      updateBulkPreview();
    };
    reader.readAsText(file);
  });

  textArea.addEventListener('input',updateBulkPreview);

  dlBtn.addEventListener('click',()=>{
    downloadSampleInventoryCsv();
    toast('Sample CSV template downloaded.');
  });
  wirePdfImport(textArea,updateBulkPreview);

  importBtn.addEventListener('click',()=>{
    const items=parseBulkMedicinesText(textArea.value);
    if(!items.length){
      const skipped=items.skippedCount||0;
      return toast(skipped?`No valid medicines imported; ${skipped} invalid rows skipped.`:'Please choose a medicine file or enter valid medicine rows first.');
    }
    const count=importMedicinesToPharmacy(items,u),skipped=items.skippedCount||0;
    toast(`${count} medicines imported; ${skipped} invalid rows skipped.`);
    inventory();
  });
}
function addMedicine(id){const u=requireVerifiedPharmacy();if(!u)return;const m=db.medicines.find(x=>x.id===Number(id));if(m&&normText(m.pharmacy)!==normText(u.pharmacyName)){toast('You can only edit your own pharmacy listings.');go('inventory');return;}const standardTypes=['Tablet','Capsule','Syrup','Cream','Drops','Effervescent tablet','Injection'];const isCustomExisting=Boolean(m?.form&&!standardTypes.includes(m.form));shell(`<div class="page-head"><div class="container"><h1>${m?'Edit medicine':'Add a medicine'}</h1><p>Enter accurate listing details for your inventory.</p></div></div><main class="content"><div class="container"><form id="medicineForm" class="panel"><input type="hidden" name="id" value="${m?.id||''}"><div class="two-col"><div><div class="field"><label>Medicine name</label><input name="name" required value="${escapeAttr(m?.name||'')}"></div><div class="field"><label>Active ingredient</label><input name="ingredient" required value="${escapeAttr(m?.ingredient||'')}"></div><div class="field"><label>Strength</label><input name="strength" required placeholder="e.g. 500 mg" value="${escapeAttr(m?.strength||'')}"></div><div class="field"><label for="medicineTypeSelect">Dosage form / medicine type</label><select id="medicineTypeSelect" name="form" required>${[...standardTypes,'Other'].map(x=>`<option value="${x}" ${(isCustomExisting&&x==='Other')||m?.form===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field" id="customMedicineTypeField" ${isCustomExisting?'':'hidden'}><label for="customMedicineTypeInput">Enter medicine type manually</label><input id="customMedicineTypeInput" name="customForm" placeholder="e.g. Inhaler, Suppository, Ointment" value="${isCustomExisting?escapeAttr(m.form):''}" ${isCustomExisting?'required':''}></div><div class="field"><label>Short description (optional)</label><textarea name="description" rows="3">${escapeHtml(m?.description||'')}</textarea></div></div><div><div class="upload-zone"><div style="font-size:30px">☁</div><b>Medicine photo</b><p style="font-size:12px">Choose an image for the preview (stored only in this browser session).</p><img id="imagePreview" class="preview" alt="Medicine preview" ${m?.photo?`src="${escapeAttr(m.photo)}" style="display:block"`:''}><input id="medicineImage" type="file" accept="image/*"></div><div class="field" style="margin-top:20px"><label>Price (EGP)</label><input name="price" type="number" min="0.01" step="0.01" required value="${m?.price||''}"></div><div class="field"><label>Available quantity</label><input name="qty" type="number" min="0" required value="${m?.qty??''}"></div><div class="field"><label>Expiry date</label><input name="expiry" type="date" required value="${m?.expiry||''}"></div><div class="field"><label>Pack size (optional)</label><input name="packSize" maxlength="40" value="${escapeAttr(m?.packSize||'')}" placeholder="${tt('e.g. 20 tablets')}"></div><div class="field"><label>Manufacturer (optional)</label><input name="manufacturer" maxlength="80" value="${escapeAttr(m?.manufacturer||'')}" placeholder="${tt('e.g. GlaxoSmithKline')}"></div><div class="field"><label>${tt('Low stock alert at')}</label><input name="lowStock" type="number" min="0" step="1" value="${m?.lowStock==null?5:m.lowStock}"><small style="color:var(--muted);font-size:12px">${tt('You are warned when the quantity falls to this number.')}</small></div><div class="field"><label>Photo of the box (optional)</label><input name="photo" type="url" maxlength="500" value="${escapeAttr(m?.photo||'')}" placeholder="https://... a link to a photo of the medicine"><small style="color:var(--muted);font-size:12px">Paste a link to the photo. It shows on the medicine card and the details page.</small></div><div class="notice">Only list medicines that your pharmacy is authorized to supply. This prototype does not validate licenses or medicine authenticity.</div></div></div><button class="btn btn-primary" style="margin-top:20px">Save medicine</button> <a class="btn btn-outline" href="#inventory">Cancel</a></form></div></main>`);const typeSelect=document.getElementById('medicineTypeSelect'),customTypeField=document.getElementById('customMedicineTypeField'),customTypeInput=document.getElementById('customMedicineTypeInput');function toggleCustomMedicineType(){const isOther=typeSelect.value==='Other';customTypeField.hidden=!isOther;customTypeInput.required=isOther;if(!isOther)customTypeInput.value=''}typeSelect.addEventListener('change',toggleCustomMedicineType);toggleCustomMedicineType();let photo=m?.photo||'';document.getElementById('medicineImage').addEventListener('change',e=>{const file=e.target.files[0];if(file){const r=new FileReader();r.onload=()=>{photo=r.result;const p=document.getElementById('imagePreview');p.src=photo;p.style.display='block'};r.readAsDataURL(file)}});document.getElementById('medicineForm').addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target).entries()),id=Number(v.id);const resolvedForm=v.form==='Other'?(v.customForm||'').trim():v.form;if(!resolvedForm)return toast('Please enter the medicine type manually.');if(!isSellableMedicine({expiry:v.expiry}))return toast('Enter a valid expiry date in the future. A listing cannot be saved without one.');if(!Number.isFinite(Number(v.price))||Number(v.price)<=0)return toast('Enter a valid price greater than 0.');if(!Number.isInteger(Number(v.qty))||Number(v.qty)<0)return toast('Quantity must be a whole number, 0 or more.');const pharm=db.pharmacies.find(p=>normText(p.name)===normText(u.pharmacyName));const item={id:id||Date.now(),name:v.name.trim(),ingredient:v.ingredient.trim(),strength:v.strength.trim(),form:resolvedForm,price:Number(v.price),qty:Number(v.qty),expiry:v.expiry,description:(v.description||'').trim(),photo,pharmacy:u.pharmacyName,distance:pharm?.distance??1.5,rating:pharm?.rating??4.5,delivery:pharm?.delivery??'30–45 min',emoji:'💊'};if(id){const owned=db.medicines.find(x=>x.id===id&&normText(x.pharmacy)===normText(u.pharmacyName));if(!owned)return toast('You can only edit your own pharmacy listings.');db.medicines=db.medicines.map(x=>x.id===id?{...item,emoji:x.emoji||item.emoji}:x);}else db.medicines.push(item);if(!save())return;toast('Medicine listing saved.');go('inventory')})}
function kmBetween(a,b,c,d){const R=6371,toRad=x=>x*Math.PI/180;const dLat=toRad(c-a),dLng=toRad(d-b);const h=Math.sin(dLat/2)**2+Math.cos(toRad(a))*Math.cos(toRad(c))*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
const ORDER_NEXT={Accepted:'Preparing',Preparing:'Ready',Ready:'Completed'};
function orderSubtotal(o){return (o.items||[]).filter(i=>i.name!=='Delivery fee').reduce((t,i)=>t+Number(i.price)*Number(i.qty),0)}
function orderPriced(o){return (o.items||[]).some(i=>i.name==='Delivery fee')||o.finalTotal!=null}
function pendingOrders(){const u=pharmacyAccount();if(!u)return[];return db.orders.filter(o=>normText(o.pharmacy)===normText(u.pharmacyName)&&o.status==='Pending')}
function seenPending(){try{return JSON.parse(localStorage.getItem('tiryaqSeenOrders')||'[]')}catch(e){return[]}}
function markPendingSeen(){const ids=pendingOrders().map(o=>o.id);if(!ids.length)return;try{localStorage.setItem('tiryaqSeenOrders',JSON.stringify(Array.from(new Set(seenPending().concat(ids))).slice(-300)))}catch(e){}const el=document.getElementById('newOrderAlert');if(el)el.remove();document.title='Tryaq'}
function beep(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=beep._c||(beep._c=new C());if(ctx.state==='suspended')ctx.resume();const t=ctx.currentTime;[0,0.25,0.5].forEach(function(off){const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(0.0001,t+off);g.gain.exponentialRampToValueAtTime(0.22,t+off+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+off+0.18);o.start(t+off);o.stop(t+off+0.2)})}catch(e){}}
function showNewOrderAlert(list){
  if(!document.getElementById('pharmAlertCSS')){const st=document.createElement('style');st.id='pharmAlertCSS';st.textContent='@keyframes tiryaqBlink{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.55)}50%{box-shadow:0 0 0 12px rgba(220,38,38,0)}}#newOrderAlert{position:fixed;left:12px;right:12px;bottom:14px;z-index:9999;background:#dc2626;color:#fff;border-radius:16px;padding:14px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between;font-weight:700;animation:tiryaqBlink 1.1s infinite;box-shadow:0 10px 30px rgba(0,0,0,.25)}#newOrderAlert button{background:#fff;color:#b91c1c;border:0;border-radius:10px;padding:10px 14px;font-weight:800;cursor:pointer}';document.head.appendChild(st)}
  let el=document.getElementById('newOrderAlert');
  if(!el){el=document.createElement('div');el.id='newOrderAlert';document.body.appendChild(el)}
  el.innerHTML=`<span>🔔 ${list.length===1?'New order':list.length+' new orders'} waiting: ${list.map(o=>'#'+escapeHtml(o.id)).join(', ')}</span><button type="button" onclick="location.hash='#pharmacy-orders'">Open</button>`;
  document.title='🔔 New order · Tryaq';
}
let _pharmWatch=null;
function startPharmacyWatch(){
  if(_pharmWatch)return;
  _pharmWatch=setInterval(async function(){
    if(!pharmacyAccount())return;
    try{if(CONNECTED)await refreshData()}catch(e){}
    const fresh=pendingOrders().filter(o=>seenPending().indexOf(o.id)===-1);
    if(fresh.length){showNewOrderAlert(fresh);beep();if(document.getElementById('pharmacyOrderList')&&currentPage()==='pharmacy-orders')pharmacyOrders();}
  },20000);
}
async function updateOrderStatus(order,next,extra){
  if(CONNECTED){
    const patch=Object.assign({status:STATUS_DB[next]||String(next).toLowerCase()},extra||{});
    const res=await sb.from('orders').update(patch).eq('id',order.uuid).select('id');
    if(res.error||!res.data||!res.data.length)throw res.error||new Error('Could not update this order.');
  }else{
    order.status=next;Object.assign(order,extra||{});save();
    if(next==='Rejected'&&typeof restoreOrderStock==='function')restoreOrderStock(order);
  }
}
function orderCard(o){
  const subtotal=orderSubtotal(o);
  const items=(o.items||[]).map(i=>`<div class="price-row"><span>${escapeHtml(i.name)}${i.name==='Delivery fee'?'':` × ${i.qty}`}${i.sub&&i.sub.status==='offered'?` <small style="color:#b45309">· substitute ${escapeHtml(i.sub.name)} offered</small>`:''}${i.sub&&i.sub.status==='accepted'?` <small style="color:#0a7c4a">· ${escapeHtml(i.sub.name)}</small>`:''}</span><strong>${money(Number(i.price)*Number(i.qty))}</strong></div>`).join('');
  let actions='';
  if(o.status==='Pending'){
    actions=`<div class="inline-actions" style="margin-top:12px;flex-wrap:wrap;gap:8px">
      <button class="btn btn-primary btn-small" data-action="order-accept" data-order-id="${escapeAttr(o.id)}">✓ Accept</button>
      <select data-reject-reason="${escapeAttr(o.id)}" style="padding:10px;border:1px solid var(--line);border-radius:10px"><option value="">Reason…</option><option>Out of stock</option><option>Too far</option><option>Closing now</option><option>Cannot deliver</option><option>Other</option></select>
      <button class="btn btn-outline btn-small" data-action="order-reject" data-order-id="${escapeAttr(o.id)}">✕ Reject</button></div>`;
  }else if(o.status==='Accepted'&&!orderPriced(o)){
    actions=`<div style="margin-top:12px;background:#f6faf8;border:1px solid var(--line);border-radius:12px;padding:12px">
      <b style="font-size:13px">Set the final price</b>
      <div class="price-row"><span>Items</span><strong>${money(subtotal)}</strong></div>
      ${o.deliveryType==='Pickup'
        ?`<div class="notice" style="margin:8px 0;background:#eef7ff;border:1px solid #cfe3f5;color:#0b4a72">${tt('Pickup order, no delivery fee')}</div>`
        :`<div class="field" style="margin:8px 0"><label style="font-size:12px">${tt('Delivery fee (EGP)')}</label><input type="number" min="0" step="0.5" data-fee="${escapeAttr(o.id)}" value="${o.deliveryFee!=null?o.deliveryFee:0}" style="max-width:170px"></div>`}
      <button class="btn btn-primary btn-small" data-action="order-price" data-order-id="${escapeAttr(o.id)}" data-subtotal="${subtotal}">Send price to customer</button></div>`;
  }else if(orderPriced(o)){
    const feeItem=(o.items||[]).find(i=>i.name==='Delivery fee');
    const fee=Number((feeItem&&feeItem.price)||0);
    actions=`<div class="notice" style="margin-top:12px;background:#eefaf3;border:1px solid #bfe8d2">Price sent: <b>${money(Number(o.total))}</b>${fee?` (items ${money(subtotal)} + delivery ${money(fee)})`:''}</div>`;
  }
  if(o.rejectReason)actions+=`<div class="notice" style="margin-top:10px;background:#fff1f1;border:1px solid #f3b5b5;color:#9b1c1c">Rejected: ${escapeHtml(o.rejectReason)}</div>`;
  const next=ORDER_NEXT[o.status];
  const subBlock=['Pending','Accepted','Preparing'].includes(o.status)?`<details style="margin-top:10px"><summary style="cursor:pointer;font-size:13px;color:var(--muted)">Offer a substitute for an item</summary>
    <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <select data-sub-item="${escapeAttr(o.id)}" style="padding:9px;border:1px solid var(--line);border-radius:10px">${(o.items||[]).map(i=>`<option>${escapeHtml(i.name)}</option>`).join('')}</select>
      <input data-sub-name="${escapeAttr(o.id)}" placeholder="Substitute name" style="max-width:190px;padding:9px;border:1px solid var(--line);border-radius:10px">
      <input type="number" min="0" step="0.5" data-sub-price="${escapeAttr(o.id)}" placeholder="Price" style="max-width:110px;padding:9px;border:1px solid var(--line);border-radius:10px">
      <button class="btn btn-soft btn-small" data-action="order-sub" data-order-id="${escapeAttr(o.id)}">Send offer</button>
    </div></details>`:'';
  return `<div class="panel" style="margin-bottom:14px">
    <div class="panel-head" style="flex-wrap:wrap;gap:10px"><h2 style="margin:0;font-size:17px">#${escapeHtml(o.id)} · ${escapeHtml(o.customer||'Customer')}</h2><span class="status ${o.status==='Pending'?'warn':['Rejected','Cancelled'].includes(o.status)?'gray':''}">${escapeHtml(o.status)}</span><a class="btn btn-soft btn-small" href="#receipt?${encodeURIComponent(o.id)}">${escapeHtml(tt('Receipt'))}</a></div>
    <p style="font-size:13px;color:var(--muted);margin:4px 0 10px">${escapeHtml(o.phone||'—')}${o.phone?` · <a href="tel:${escapeAttr(o.phone)}">call</a>`:''} · ${escapeHtml(o.deliveryType||'Delivery')}</p>
    ${o.deliveryType==='Pickup'?'':`<p style="font-size:13px;margin:0 0 10px"><b>Address:</b> ${escapeHtml(o.address||'')}</p>`}
    ${items}
    <div class="price-row" style="border-top:1px solid var(--line);padding-top:8px"><span><b>Items total</b></span><strong>${money(subtotal)}</strong></div>
    ${actions}${subBlock}
    ${next?`<div class="inline-actions" style="margin-top:12px"><button class="btn btn-soft btn-small" data-action="order-next" data-order-id="${escapeAttr(o.id)}" data-next="${next}">${next} →</button></div>`:''}
  </div>`;
}
function pharmacyOrders(){
  const u=requireVerifiedPharmacy();if(!u)return;
  const orders=db.orders.filter(o=>normText(o.pharmacy)===normText(u.pharmacyName)).slice().reverse();
  const waiting=orders.filter(o=>o.status==='Pending');
  shell(`<div class="page-head"><div class="container"><h1>Pharmacy orders</h1><p>Accept, price and track every order.</p></div></div>
  <main class="content"><div class="container">
    <div class="inline-actions" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">
      <span class="status ${waiting.length?'warn':''}">${waiting.length} waiting</span>
      <span class="status">${orders.filter(o=>['Accepted','Preparing','Ready'].includes(o.status)).length} in progress</span>
      <span class="status">${orders.filter(o=>o.status==='Completed').length} delivered</span>
    </div>
    <div id="pharmacyOrderList">${orders.length?orders.map(orderCard).join(''):'<div class="panel"><div class="empty">No orders yet.</div></div>'}</div>
  </div></main>`);
  markPendingSeen();startPharmacyWatch();
}
function cartPage(){const u=currentUser();if(u&&u.type!=='customer'){toast('Only customer accounts can place orders.');go('home');return}const guest=!u;const lastAddr=(function(){try{return JSON.parse(localStorage.getItem('tiryaqLastAddress')||'{}')}catch(e){return {}}})();db.cart=db.cart.filter(it=>db.medicines.some(m=>Number(m.id)===Number(it.id)));db.cart.forEach(it=>{const m=db.medicines.find(x=>Number(x.id)===Number(it.id));it.price=Number(m.price);it.qtyAvailable=Number(m.qty);it.qty=Math.max(1,Math.min(Number(it.qty)||1,Math.max(1,it.qtyAvailable)))});save();shell(`<div class="page-head"><div class="container"><h1>${tt('Your cart')}</h1><p>${tt('Review your order before checkout.')}</p></div></div><main class="content"><div class="container two-col"><section class="panel"><h2>${tt('Cart items')}</h2><div id="cartItems">${db.cart.length?db.cart.map((item,i)=>`<div class="cart-row"><div><b>${escapeHtml(item.name)}</b><div style="font-size:12px;color:var(--muted)">${escapeHtml(item.pharmacy)} · ${money(item.price)}</div></div><div><input class="qty cart-qty" type="number" min="1" max="${item.qtyAvailable}" value="${item.qty}" data-index="${i}"> <button class="btn btn-outline btn-small" data-action="remove-cart" data-index="${i}">${tt('Remove')}</button></div></div>`).join(''):`<div class="empty">${tt('Your cart is empty.')} <a href="#search">${tt('Find medicine')}</a></div>`}</div></section><section class="panel"><h2>${tt('Order summary')}</h2><div class="price-row"><span>${tt('Subtotal')}</span><strong>${money(db.cart.reduce((s,x)=>s+x.price*x.qty,0))}</strong></div><div class="price-row"><span>${tt('Delivery')}</span><strong style="font-weight:600;color:var(--muted)">${language==='ar'?'تحددها الصيدلية':'Confirmed by the pharmacy'}</strong></div><hr class="divider"><div class="price-row"><span><b>${language==='ar'?'الإجمالي التقديري':'Estimated total'}</b></span><strong>${money(db.cart.reduce((s,x)=>s+x.price*x.qty,0))}</strong></div><p style="font-size:12px;color:var(--muted);margin:8px 0 16px">${language==='ar'?'الصيدلية بتراجع السعر وتكلفة التوصيل لما تقبل الطلب، وبتقولك الإجمالي النهائي.':'The pharmacy checks the price and the delivery cost when it accepts your order, and tells you the final total.'}</p>${guest?`<div class="empty" style="text-align:start"><b>${language==='ar'?'خطوة واحدة كمان':'Almost there'}</b><p style="margin:6px 0 14px">${language==='ar'?'سلة الطلب محفوظة. سجّل الدخول أو أنشئ حساب لإتمام الطلب.':'Your cart is saved. Log in or create an account to place the order.'}</p><a class="btn btn-primary" href="#login">${language==='ar'?'دخول لإتمام الطلب':'Log in to order'}</a> <a class="btn btn-outline" href="#signup">${language==='ar'?'إنشاء حساب':'Create an account'}</a></div>`:''}<form id="checkoutForm"${guest?' hidden':''}>
  <div class="field"><label>${tt('Phone number')}</label><input name="phone" type="tel" required value="${escapeAttr((u&&u.phone)||lastAddr.phone||'')}" placeholder="${tt('Your contact number')}"></div>
  <div class="field"><label>${tt('How would you like to receive your order?')}</label><select name="deliveryType" id="deliveryType"><option value="Delivery">${tt('Deliver to my address')}</option><option value="Pickup">${tt('Pick up from the pharmacy')}</option></select></div>
  <section class="delivery-location-box" id="deliveryLocationFields">
    <div class="delivery-location-heading"><span class="delivery-location-icon">📍</span><div><h3>${tt('Where should we deliver your order?')}</h3><p>${tt('Enter the destination so the pharmacy knows where to send it.')}</p></div></div>
    <div class="field"><label for="deliveryAddress">${tt('Street address')}</label><input id="deliveryAddress" name="address" required value="${escapeAttr((u&&u.address)||lastAddr.address||'')}" placeholder="${tt('Street name, building number')}"></div>
    <div class="two-col delivery-fields">
      <div class="field"><label for="deliveryArea">${tt('Area / district')}</label><input id="deliveryArea" name="area" required value="${escapeAttr(lastAddr.area||'')}" placeholder="${tt('e.g. Damanhur, Beheira')}"></div>
      <div class="field"><label for="deliveryBuilding">${tt('Apartment / floor (optional)')}</label><input id="deliveryBuilding" name="building" value="${escapeAttr(lastAddr.building||'')}" placeholder="${tt('Apartment, floor, or unit')}"></div>
    </div>
    <div class="field"><label for="deliveryLandmark">${tt('Nearest landmark (optional)')}</label><input id="deliveryLandmark" name="landmark" placeholder="${tt('A nearby shop, school, or landmark')}"></div>
    <div class="field"><label for="deliveryNotes">${tt('Delivery instructions (optional)')}</label><textarea id="deliveryNotes" name="notes" rows="2" placeholder="${tt('Any helpful directions for the delivery person')}"></textarea></div>
  </section>
  <div class="field"><label>${tt('Payment method')}</label><select name="payment"><option value="Cash on Delivery">${tt('Cash on Delivery')}</option><option value="Pay at Pharmacy">${tt('Pay at Pharmacy')}</option></select></div>
  <button class="btn btn-primary" style="width:100%" ${db.cart.length?'':'disabled'}>${tt('Confirm order')}</button>
</form><p style="font-size:11px;color:var(--muted);margin:14px 0 0">${tt('Payment is made on delivery or at the pharmacy.')}</p></section></div></main>`);document.querySelectorAll('.cart-qty').forEach(el=>el.addEventListener('change',()=>{const item=db.cart[Number(el.dataset.index)];item.qty=Math.max(1,Math.min(item.qtyAvailable,Number(el.value)||1));save();cartPage()}));const deliveryTypeSelect=document.getElementById('deliveryType');
  const locationFields=document.getElementById('deliveryLocationFields');
  const addressInput=document.getElementById('deliveryAddress');
  const areaInput=document.getElementById('deliveryArea');
  function toggleDeliveryFields(){
    const isDelivery=deliveryTypeSelect.value==='Delivery';
    locationFields.hidden=!isDelivery;
    addressInput.required=isDelivery;
    areaInput.required=isDelivery;
  }
  deliveryTypeSelect.addEventListener('change',toggleDeliveryFields);
  toggleDeliveryFields();
  document.getElementById('checkoutForm').addEventListener('submit',e=>{
    e.preventDefault();
    if(!u){go('login');return}
    if(!db.cart.length)return;
    for(const item of db.cart){
      const med=db.medicines.find(m=>Number(m.id)===Number(item.id));
      if(!med){toast(`${item.name} is no longer listed. Remove it from your cart.`);return;}
      if(!isSellableMedicine(med)){toast(`${med.name} ${notSellableReason(med)}. Remove it from your cart.`);return;}
      if(!isMedicineFromApprovedPharmacy(med)){toast(`${med.name} belongs to a pharmacy that is not verified.`);return;}
      if(!Number.isInteger(Number(item.qty))||Number(item.qty)<1||Number(med.qty)<Number(item.qty)){toast(`Stock changed for ${med.name}. Available now: ${Number(med.qty)||0}. Update your cart before checkout.`);return;}
    }
    const v=Object.fromEntries(new FormData(e.target).entries());
    try{localStorage.setItem('tiryaqLastAddress',JSON.stringify({phone:v.phone||'',address:v.address||'',area:v.area||'',building:v.building||''}))}catch(err){}
    const address=v.deliveryType==='Delivery'
      ? [v.address,v.area,v.building&&`Building/apartment: ${v.building}`,v.landmark&&`Landmark: ${v.landmark}`,v.notes&&`Instructions: ${v.notes}`].filter(Boolean).join(', ')
      : 'Customer will collect the order at the pharmacy.';
    const groups=new Map();
    db.cart.forEach(item=>{
      const key=item.pharmacy||'Pharmacy';
      if(!groups.has(key))groups.set(key,[]);
      const med=db.medicines.find(m=>Number(m.id)===Number(item.id));
      groups.get(key).push({...item,price:Number(med.price),qtyAvailable:Number(med.qty)});
      med.qty=Number(med.qty)-Number(item.qty);
    });
    const createdIds=[];
    let idx=0;
    groups.forEach((items,pharmacy)=>{
      idx+=1;
      const orderId='TYQ-'+Date.now().toString().slice(-7)+(groups.size>1?`-${idx}`:'');
      createdIds.push(orderId);
      db.orders.push({id:orderId,email:u.email,customer:u.name,phone:v.phone,address,area:v.area||'',building:v.building||'',landmark:v.landmark||'',deliveryNotes:v.notes||'',deliveryType:v.deliveryType,payment:v.payment,items,pharmacy,total:items.reduce((s,x)=>s+x.price*x.qty,0),status:'Pending',date:new Date().toLocaleDateString()});
    });
    db.cart=[];save();go('order-confirmation?'+createdIds.join(','));
  });
}
function confirmation(){const cu=currentUser();if(!cu){go('login');return}const mine=db.orders.filter(x=>normText(x.email)===normText(cu.email));const ids=(location.hash.split('?')[1]||'').split(',').filter(Boolean);const orders=ids.length?mine.filter(x=>ids.includes(x.id)):(mine.length?[mine[mine.length-1]]:[]);shell(`<main class="auth-wrap"><div class="auth-card" style="text-align:center"><div style="font-size:52px">✓</div><span class="eyebrow">${CONNECTED?(language==='ar'?'تم إرسال الطلب':'ORDER PLACED'):'ORDER PLACED IN DEMO'}</span><h1 style="margin-top:18px">${language==='ar'?'شكرًا لك!':'Thank you!'}</h1><p>${CONNECTED?(language==='ar'?(orders.length>1?'طلباتك اتبعتت للصيدلية.':'طلبك اتبعت للصيدلية.'):(orders.length>1?'Your orders have been sent to the pharmacy.':'Your order has been sent to the pharmacy.')):'Your simulated '+(orders.length>1?'orders have':'order has')+' been created successfully.'}</p>${orders.map(o=>`<div class="success-note" style="margin-top:14px"><b>Order number</b><br>${escapeHtml(o.id)}</div><div style="text-align:left;margin:16px 0"><p><b>Pharmacy:</b> ${escapeHtml(o.pharmacy)}</p><p><b>Receive by:</b> ${escapeHtml(o.deliveryType||'Delivery')}</p><p><b>Delivery destination:</b> ${escapeHtml(o.address||'Pickup at pharmacy')}</p><p><b>Contact:</b> ${escapeHtml(o.phone||'—')}</p><p><b>Items:</b> ${o.items.map(i=>escapeHtml(i.name)+' × '+i.qty).join(', ')}</p><p><b>Total:</b> ${money(o.total)}</p><p><b>Status:</b> <span class="status ${['Rejected','Cancelled'].includes(o.status)?'gray':o.status==='Pending'?'warn':''}">${escapeHtml(o.status)}</span></p></div>${canCustomerModifyOrder(o)?`<div class="inline-actions" style="justify-content:center;margin-bottom:14px"><button type="button" class="btn btn-soft btn-small" data-action="edit-order" data-order-id="${escapeAttr(o.id)}">Edit order</button><button type="button" class="btn btn-outline btn-small" data-action="cancel-order" data-order-id="${escapeAttr(o.id)}">Cancel order</button></div>`:''}`).join('<hr class="divider">')}<a class="btn btn-primary" href="#orders">View order history</a></div></main>`)}
function ordersPage(){
  const u=currentUser();
  if(!u){go('login');return;}
  const list=db.orders.filter(o=>normText(o.email)===normText(u.email)).reverse();
  const content=list.length
    ? list.map(orderRow).join('')
    : `<div class="empty"><div class="emoji">📦</div><b>No orders to show</b><p>Your order history will appear here.</p><a href="#search" class="btn btn-primary btn-small">Find medicine</a></div>`;
  shell(`<div class="page-head"><div class="container"><h1>Order history</h1><p>Track your previous orders.</p></div></div><main class="content"><div class="container"><div class="panel">${content}</div>
  <div class="panel" style="margin-top:18px"><h2>${language==='ar'?'الروشتات اللي بعتها':'Prescriptions you sent'}</h2><div id="myRxList"><div class="empty">${language==='ar'?'جاري التحميل...':'Loading...'}</div></div></div></div></main>`);
  loadCustomerPrescriptions(u);
}
async function loadCustomerPrescriptions(u){
  const box=document.getElementById('myRxList');if(!box)return;
  let rows=[];
  try{
    if(CONNECTED){
      const res=await sb.from('prescriptions').select('*, pharmacies(name)').eq('customer_id',u.id).order('created_at',{ascending:false});
      if(res.error)throw res.error;
      rows=(res.data||[]).map(function(r){return Object.assign({},r,{pharmacyName:(r.pharmacies&&r.pharmacies.name)||'Pharmacy'})});
    }else{
      rows=(db.prescriptions||[]).filter(function(r){return normText(r.customer||'')===normText(u.name||'')});
    }
  }catch(err){
    console.error(err);
    box.innerHTML=`<div class="notice">${language==='ar'?'مقدرتش أحمّل الروشتات: ':'Could not load your prescriptions: '}${escapeHtml(sbMsg(err))}</div>`;
    return;
  }
  if(!rows.length){box.innerHTML=`<div class="empty">${language==='ar'?'مفيش روشتات لسه':'You have not sent a prescription yet.'}</div>`;return}
  box.innerHTML=rows.map(function(r){
    const label=r.status==='new'?(language==='ar'?'تم الإرسال':'Sent'):r.status==='seen'?(language==='ar'?'تمت المراجعة':'Seen by the pharmacy'):r.status==='ready'?(language==='ar'?'جاهزة':'Ready for pickup'):(language==='ar'?'مغلقة':'Closed');
    return `<div class="cart-row"><div>
      <b style="color:var(--navy)">${escapeHtml(r.pharmacyName||r.pharmacy||'Pharmacy')}</b>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">${escapeHtml(new Date(r.created_at).toLocaleString())}</div>
      ${r.note?`<div style="font-size:12px;color:var(--muted)">${escapeHtml(r.note)}</div>`:''}
      ${(r.quote_price||r.quotePrice)?`<div class="notice" style="margin-top:10px;max-width:460px;background:#eefaf3;border:1px solid #bfe8d2"><b>${language==='ar'?'عرض السعر من الصيدلية:':'Quote from the pharmacy:'}</b> ${money(r.quote_price||r.quotePrice)}${(r.quote_ready_minutes||r.quoteReady)?` · ${language==='ar'?'جاهز في':'ready in'} ${r.quote_ready_minutes||r.quoteReady} ${language==='ar'?'دقيقة':'min'}`:''}</div>`:''}${r.reply?`<div class="notice" style="margin-top:10px;max-width:460px"><b>${language==='ar'?'رد الصيدلية:':'Reply from the pharmacy:'}</b> ${escapeHtml(r.reply)}</div>`:`<div style="font-size:12px;color:var(--muted);margin-top:8px">${language==='ar'?'الصيدلية لسه ما ردتش.':'No reply from the pharmacy yet.'}</div>`}
    </div><div style="text-align:right"><span class="status ${r.status==='new'?'warn':''}">${escapeHtml(label)}</span></div></div>`;
  }).join('');
}
function pharmacyCoords(u){
  if(!u)return null;
  const real=(lat,lng)=>typeof lat==='number'&&typeof lng==='number'&&!(Math.abs(lat)<1e-6&&Math.abs(lng)<1e-6);
  const dir=(db.pharmacies||[]).find(p=>normText(p.name)===normText(u.pharmacyName));
  if(dir){
    if(real(dir.lat,dir.lng))return {lat:dir.lat,lng:dir.lng};
    if(real(dir.latitude,dir.longitude))return {lat:dir.latitude,lng:dir.longitude};
  }
  if(u.location&&typeof u.location.lat==='number'&&typeof u.location.lng==='number')return {lat:u.location.lat,lng:u.location.lng};
  return null;
}
function initPharmacyMapPicker(afterSave){
  const done=typeof afterSave==='function'?afterSave:profilePage;
  const box=document.getElementById('pharmMap');
  if(!box)return;
  const u=pharmacyAccount();if(!u)return;
  const latIn=document.getElementById('pharmPickLat'),lngIn=document.getElementById('pharmPickLng');
  const info=document.getElementById('pharmPickInfo');
  const saveBtn=document.getElementById('pharmPickSave');
  if(!window.L){box.innerHTML='<div style="padding:16px;font-size:13px;color:var(--muted)">The map could not load. Use "Use my location" instead.</div>';return;}
  const c=pharmacyCoords(u);
  const start=c?[c.lat,c.lng]:[31.2001,29.9187];
  const map=L.map(box,{scrollWheelZoom:false}).setView(start,c?15:11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
  let marker=c?L.marker(start,{draggable:true}).addTo(map):null;
  function setPin(lat,lng,moveMap){
    latIn.value=lat.toFixed(6);lngIn.value=lng.toFixed(6);
    if(marker){marker.setLatLng([lat,lng]);}
    else{
      marker=L.marker([lat,lng],{draggable:true}).addTo(map);
      marker.on('dragend',()=>{const p=marker.getLatLng();setPin(p.lat,p.lng,false)});
    }
    if(info)info.textContent='Pin at '+lat.toFixed(5)+', '+lng.toFixed(5)+'. Move it until it sits on your pharmacy, then press Save.';
    if(moveMap)map.setView([lat,lng],Math.max(map.getZoom(),15));
  }
  if(marker)marker.on('dragend',()=>{const p=marker.getLatLng();setPin(p.lat,p.lng,false)});
  map.on('click',e=>setPin(e.latlng.lat,e.latlng.lng,false));
  setTimeout(()=>{try{map.invalidateSize()}catch(e){}},250);
  const searchBtn=document.getElementById('pharmAddrBtn'),searchIn=document.getElementById('pharmAddrSearch'),results=document.getElementById('pharmAddrResults');
  async function doSearch(){
    const q=(searchIn&&searchIn.value||'').trim();
    if(q.length<3)return toast('Type a street or the pharmacy name first.');
    if(results)results.textContent='Searching...';
    try{
      const url='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=eg&q='+encodeURIComponent(q);
      const r=await fetch(url,{headers:{'Accept':'application/json'}});
      const list=await r.json();
      if(!Array.isArray(list)||!list.length){if(results)results.textContent='Nothing found. Try the street name plus the city.';return;}
      if(results)results.innerHTML=list.map(it=>`<button type="button" class="btn btn-soft btn-small" style="display:block;width:100%;text-align:left;margin-bottom:6px" data-lat="${it.lat}" data-lng="${it.lon}">${escapeHtml(it.display_name)}</button>`).join('');
      results.querySelectorAll('button[data-lat]').forEach(b=>b.addEventListener('click',()=>{
        setPin(Number(b.dataset.lat),Number(b.dataset.lng),true);
        results.innerHTML='';
      }));
    }catch(err){if(results)results.textContent='Search failed. Check the internet and try again.';}
  }
  if(searchBtn)searchBtn.addEventListener('click',doSearch);
  if(searchIn)searchIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSearch()}});
  if(saveBtn)saveBtn.addEventListener('click',async()=>{
    const la=Number(latIn.value),lo=Number(lngIn.value);
    if(!isFinite(la)||!isFinite(lo))return toast('Pick the spot on the map first.');
    saveBtn.disabled=true;
    const ok=await savePharmacyLocation(la,lo);
    saveBtn.disabled=false;
    if(ok){toast('Location saved.');done();}
  });
}
function bindPharmacyLocation(afterSave){
  const done=typeof afterSave==='function'?afterSave:profilePage;
  const btn=document.getElementById('pharmLocBtn');
  if(!btn)return;
  btn.addEventListener('click',()=>{
    const st=document.getElementById('pharmLocStatus');
    if(!navigator.geolocation)return toast('This browser cannot share a location.');
    btn.disabled=true;
    if(st)st.textContent='Getting your location...';
    navigator.geolocation.getCurrentPosition(async pos=>{
      const lat=Number(Number(pos.coords.latitude).toFixed(6)),lng=Number(Number(pos.coords.longitude).toFixed(6));
      const ok=await savePharmacyLocation(lat,lng);
      btn.disabled=false;
      if(!ok){if(st)st.textContent='Could not save your location. Try again.';return;}
      toast('Location saved.');
      done();
    },()=>{
      btn.disabled=false;
      if(st)st.textContent='Could not get your location. Allow location access in your browser and try again.';
      toast('Could not get your location.');
    },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  });
}
async function savePharmacyLocation(lat,lng){
  const u=pharmacyAccount();
  if(!u)return false;
  if(CONNECTED&&sb){
    const {error}=await sb.rpc('set_pharmacy_location',{p_latitude:lat,p_longitude:lng});
    if(error){toast('Could not save: '+sbMsg(error));return false;}
    await refreshData();
    return true;
  }
  u.location={label:u.address||u.pharmacyName||'Pharmacy',lat:lat,lng:lng,source:'manual'};
  db.users=(db.users||[]).map(x=>(x.type===u.type&&normText(x.email)===normText(u.email))?{...x,location:u.location}:x);
  let row=(db.pharmacies||[]).find(p=>normText(p.name)===normText(u.pharmacyName));
  if(!row&&u.phone)row=(db.pharmacies||[]).find(p=>p.phone&&normText(p.phone)===normText(u.phone));
  if(row){row.lat=lat;row.lng=lng;}
  else{
    db.pharmacies=db.pharmacies||[];
    db.pharmacies.push({uuid:null,name:u.pharmacyName,address:u.address||'',area:u.area||u.address||'',lat:lat,lng:lng,rating:null,delivery:'30–45 min',distance:null});
  }
  save();
  return true;
}
function setLocationPage(){
  const u=pharmacyAccount();if(!u){go('pharmacy-login');return}
  const c=pharmacyCoords(u);
  shell(`<div class="page-head"><div class="container"><h1>Pharmacy location</h1><p>Put your pharmacy on the map so customers can see how far away you are.</p></div></div>
  <main class="content"><div class="container">
  <div class="panel">
    <div class="panel-head"><h2 style="margin:0">Where is your pharmacy?</h2><a class="btn btn-soft btn-small" href="#pharmacy-dashboard">Back to dashboard</a></div>
    <p id="pharmLocStatus" style="color:var(--muted);font-size:13px">${c?'Saved: '+c.lat.toFixed(5)+', '+c.lng.toFixed(5)+'. Customers see you on the map with a distance.':'No location saved yet. Customers see "distance unknown" and your pharmacy ranks last in nearby searches.'}</p>
    <button class="btn btn-primary btn-small" type="button" id="pharmLocBtn">Use my current location</button>
    <p style="font-size:12px;color:var(--muted);margin:6px 0 0">This saves where you are standing right now. Only tap it if you are inside the pharmacy. If you are somewhere else, use the map below and move the pin to the pharmacy.</p>
    <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;align-items:center"><input id="pharmAddrSearch" placeholder="Search a street or the pharmacy name" style="flex:1;min-width:180px;padding:9px 11px;border:1px solid var(--line);border-radius:10px"><button class="btn btn-soft btn-small" type="button" id="pharmAddrBtn">Search</button></div>
    <div id="pharmAddrResults" style="margin-top:8px"></div>
    <div id="pharmMap" style="height:320px;border-radius:14px;overflow:hidden;border:1px solid var(--line);margin-top:12px;background:#eef2f6"></div>
    <p style="font-size:12px;color:var(--muted);margin-top:8px" id="pharmPickInfo">Tap the map to drop the pin on your pharmacy, or search above. You do not have to be there.</p>
    <input type="hidden" id="pharmPickLat"><input type="hidden" id="pharmPickLng">
    <button class="btn btn-primary btn-small" type="button" id="pharmPickSave" style="margin-top:10px">Save this location</button>
    <p style="font-size:12px;color:var(--muted);margin-top:10px">Saving takes effect straight away: your pharmacy appears on the customer map and gets a distance in search results.</p>
  </div></div></main>`);
  bindPharmacyLocation(()=>setLocationPage());
  initPharmacyMapPicker(()=>setLocationPage());
}
function profilePage(){const u=pharmacyAccount();if(!u){go('pharmacy-login');return}shell(`<div class="page-head"><div class="container"><h1>Pharmacy profile</h1><p>Profile details and verification state.</p></div></div><main class="content"><div class="container"><div class="panel"><h2>${escapeHtml(u.pharmacyName)}</h2><p>${escapeHtml(u.name)} · ${escapeHtml(u.email)}</p><p>${escapeHtml(u.phone)} · ${escapeHtml(u.address)}</p><span class="verification-status status-${pharmacyStatus(u)}">${pharmacyStatus(u)}</span><p><b>License:</b> ${escapeHtml(u.license||'—')} · <b>Responsible pharmacist:</b> ${escapeHtml(u.pharmacistName||u.name||'—')}</p><p style="font-size:12px;color:var(--muted);margin-top:15px">${pharmacyStatus(u)==='pending'?'Your documents are under review. Pharmacy management remains locked until independent verification is complete.':'Verification status is managed by the administrator.'}</p></div><div class="panel" style="margin-top:18px"><div class="panel-head"><h2 style="margin:0">${tt('Preparation time')}</h2></div><p style="color:var(--muted);font-size:13px;margin-top:0">${tt('How long you usually need to prepare an order, in minutes. Customers see it, and it powers the fastest-fulfilment sort. Leave it empty if you would rather not say.')}</p><div class="inline-actions" style="align-items:center;gap:10px"><input id="fulfillmentMinutes" type="number" min="1" max="1440" step="5" placeholder="${escapeAttr(tt('e.g. 30'))}" style="max-width:160px;padding:10px 12px;border:1px solid var(--line);border-radius:10px"><button type="button" class="btn btn-primary btn-small" id="fulfillmentSave">${tt('Save')}</button><span id="fulfillmentNote" style="font-size:12px;color:var(--muted)"></span></div></div><div class="panel" style="margin-top:18px"><div class="panel-head"><h2 style="margin:0">Map location</h2></div><p id="pharmLocStatus" style="color:var(--muted);font-size:13px">${(()=>{const c=pharmacyCoords(u);return c?'Saved: '+c.lat.toFixed(5)+', '+c.lng.toFixed(5)+'. Customers see you on the map with a distance.':'No coordinates saved yet, so customers see "distance unknown" for your pharmacy.'})()}</p><button class="btn btn-primary btn-small" type="button" id="pharmLocBtn">Use my current location</button>
<p style="font-size:12px;color:var(--muted);margin:6px 0 0">This saves where you are standing right now. Only tap it if you are inside the pharmacy. If you are somewhere else, use the map below and move the pin to the pharmacy.</p>
<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;align-items:center"><input id="pharmAddrSearch" placeholder="Search a street or the pharmacy name" style="flex:1;min-width:180px;padding:9px 11px;border:1px solid var(--line);border-radius:10px"><button class="btn btn-soft btn-small" type="button" id="pharmAddrBtn">Search</button></div>
<div id="pharmAddrResults" style="margin-top:8px"></div>
<div id="pharmMap" style="height:250px;border-radius:14px;overflow:hidden;border:1px solid var(--line);margin-top:12px;background:#eef2f6"></div>
<p style="font-size:12px;color:var(--muted);margin-top:8px" id="pharmPickInfo">Tap the map to drop the pin on your pharmacy, or search above. You do not have to be there.</p>
<input type="hidden" id="pharmPickLat"><input type="hidden" id="pharmPickLng">
<button class="btn btn-primary btn-small" type="button" id="pharmPickSave" style="margin-top:10px">Save this location</button></div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><h2 style="margin:0">Open for orders</h2></div>
    <p style="color:var(--muted);font-size:13px" id="pharmOpenState">${(()=>{const a=db.users.find(x=>x.type==='pharmacy')||{};return a.isOpen===false?'You are closed. Customers cannot order from you until you open.':'You are open and receiving orders.'})()}</p>
    <div class="inline-actions" style="flex-wrap:wrap;gap:10px;align-items:center"><button class="btn btn-primary btn-small" type="button" id="pharmOpenBtn">Open / close</button></div>
    <div class="field" style="margin-top:16px;max-width:260px"><label>Delivery radius (km)</label><input id="pharmRadius" type="number" min="1" step="1" value="${(()=>{const a=db.users.find(x=>x.type==='pharmacy')||{};return a.deliveryRadius==null?10:a.deliveryRadius})()}"></div>
    <button class="btn btn-soft btn-small" type="button" id="pharmRadiusBtn">Save radius</button></div></div></main>`);bindPharmacyLocation();initPharmacyMapPicker();bindPharmacyAvailability()}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function escapeAttr(s=''){return escapeHtml(s)}
function bindCommon(){document.getElementById('menuToggle')?.addEventListener('click',()=>document.getElementById('navLinks').classList.toggle('open'));document.getElementById('languageToggle')?.addEventListener('click',setLanguage);document.getElementById('homeSearchForm')?.addEventListener('submit',function(e){e.preventDefault();const v=(document.getElementById('homeSearchInput')?.value||'').trim();location.hash='search'+(v?'?q='+encodeURIComponent(v):'')})}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();const h=g.dataset.go.replace(/^#/, '');go(h);render();return}const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;if(a==='details')go('details?'+id);if(a==='add-cart'){const m=db.medicines.find(x=>x.id===Number(id));if(m&&!isMedicineFromApprovedPharmacy(m))return toast('This pharmacy is not currently verified.');{const ph=db.pharmacies.find(p=>normText(p.name)===normText(m&&m.pharmacy));if(ph&&ph.open===false)return toast('This pharmacy is closed right now. Try another one.');}if(!m)return toast('Medicine not found.');if(!isSellableMedicine(m))return toast(isExpired(m)?'Expired medicines cannot be ordered.':'This medicine has no valid expiry date and cannot be ordered.');if(m.qty<=0)return toast('This medicine is currently out of stock.');const found=db.cart.find(x=>x.id===m.id);if(found)found.qty=Math.min(found.qty+1,m.qty);else db.cart.push({id:m.id,name:m.name,pharmacy:m.pharmacy,price:m.price,qty:1,qtyAvailable:m.qty});save();toast(`${m.name} added to your order cart.`,{actionHref:'#cart',actionLabel:'Go to Cart'});}if(a==='remove-cart'){db.cart.splice(Number(b.dataset.index),1);save();cartPage()}if(a==='delete-medicine'){const u=requireVerifiedPharmacy();if(!u)return;const item=db.medicines.find(x=>x.id===Number(id));if(!item||normText(item.pharmacy)!==normText(u.pharmacyName))return toast('You can only delete your own pharmacy listings.');db.medicines=db.medicines.filter(x=>x.id!==Number(id));save();toast('Medicine listing deleted.');inventory()}if(a==='order-accept'||a==='order-reject'||a==='order-price'||a==='order-next'||a==='order-sub'||a==='sub-answer'){
  const oid=b.dataset.orderId,o=db.orders.find(x=>String(x.id)===String(oid));
  if(!o)return toast('Order not found.');
  (async function(){try{
    if(a==='order-accept'){await updateOrderStatus(o,'Accepted');toast('Order accepted. Set the price next.');}
    else if(a==='order-reject'){const sel=document.querySelector('[data-reject-reason="'+oid+'"]');const reason=((sel&&sel.value)||'').trim()||'Not available';await updateOrderStatus(o,'Rejected',CONNECTED?{reject_reason:reason}:{rejectReason:reason});if(!CONNECTED){o.rejectReason=reason;save()}toast('Order rejected.');}
    else if(a==='order-price'){const feeEl=document.querySelector('[data-fee="'+oid+'"]');const isPickup=o.deliveryType==='Pickup';const fee=isPickup?0:(Number((feeEl&&feeEl.value)||0)||0);const sub=Number(b.dataset.subtotal)||0;const total=sub+fee;
      if(CONNECTED){const r=await sb.rpc('set_order_price',{p_order_id:o.uuid,p_delivery_fee:fee});if(r.error)throw r.error;toast('Price sent: '+money((r.data&&r.data.total!=null)?r.data.total:total)+'.');}
      else{o.deliveryFee=fee;o.finalTotal=total;o.total=total;save();toast('Price sent: '+money(total)+'.');}}
    else if(a==='order-next'){const nx=b.dataset.next;await updateOrderStatus(o,nx);toast('Order moved to '+nx+'.');}
    else if(a==='order-sub'){const sel=document.querySelector('[data-sub-item="'+oid+'"]');const nameEl=document.querySelector('[data-sub-name="'+oid+'"]');const priceEl=document.querySelector('[data-sub-price="'+oid+'"]');const item=((sel&&sel.value)||'').trim();const subName=((nameEl&&nameEl.value)||'').trim();const subPrice=Number((priceEl&&priceEl.value)||'');if(!item||!subName||!(subPrice>0))return toast('Pick the item, the substitute and its price.');if(item===subName)return toast('Pick a different medicine as the substitute.');
      if(CONNECTED){const r=await sb.rpc('offer_substitute',{p_order_id:o.uuid,p_medicine_name:item,p_sub_name:subName,p_sub_price:subPrice});if(r.error)throw r.error;toast('Substitute offer sent to the customer.');}
      else{const it=(o.items||[]).find(x=>x.name===item);if(it){it.sub={name:subName,price:subPrice,status:'offered'};save();}toast('Substitute offer sent to the customer.');}}
    else if(a==='sub-answer'){const item=b.dataset.item,answer=b.dataset.answer,accept=answer==='accept';
      if(CONNECTED){const r=await sb.rpc('respond_substitute',{p_order_id:o.uuid,p_medicine_name:item,p_accept:accept});if(r.error)throw r.error;toast(accept?'Substitute accepted.':'Substitute declined.');}
      else{const it=(o.items||[]).find(x=>x.name===item);if(it&&it.sub){it.sub.status=accept?'accepted':'declined';if(accept){it.price=Number(it.sub.price);o.total=(o.items||[]).reduce((t,i)=>t+Number(i.price)*Number(i.qty),0);}save();}toast(accept?'Substitute accepted.':'Substitute declined.');}}
    if(CONNECTED)await refreshData();
    if(currentUser()&&currentUser().type==='pharmacy')pharmacyOrders();else render();
  }catch(err){console.error(err);toast(rpcMsg(err))}})();
  return}
if(a==='toggle-stock'){const u=requireVerifiedPharmacy();if(!u)return;const m=db.medicines.find(x=>x.id===Number(id));if(!m||normText(m.pharmacy)!==normText(u.pharmacyName))return toast('You can only change your own listings.');const isOut=m.qty<=0;if(isOut){toast(tt('Enter the quantity you actually have.'));go('add-medicine?'+m.id);return;}const nextQty=0;(async function(){try{if(CONNECTED){const r=await sb.from('medicines').update({stock:nextQty}).eq('id',m.uuid);if(r.error)throw r.error;}else{if(!isOut)m._prevQty=m.qty;m.qty=nextQty;save();}toast(isOut?'Back in stock.':'Marked out of stock.');if(CONNECTED)await refreshData();inventory();}catch(err){toast(sbMsg(err))}})();return}
if(a==='confirm-stock'){confirmMedicineAvailability(b.dataset.uuid);return}if(a==='toggle-listing'){toggleMedicineListing(b.dataset.uuid,b.dataset.next);return}if(a==='edit-medicine')go('add-medicine?'+id);if(a==='edit-order'){const oid=b.dataset.orderId;go('edit-order?'+encodeURIComponent(oid));render();return}if(a==='rx-reply'){const u=pharmacyAccount();if(!u)return;const rid=b.dataset.id;const ta=document.querySelector('[data-rx-reply="'+rid+'"]');const text=((ta&&ta.value)||'').trim();if(!text)return toast('Write a reply first.');(async function(){try{if(CONNECTED){const res=await sb.from('prescriptions').update({reply:text,replied_at:new Date().toISOString()}).eq('id',rid);if(res.error)throw res.error}else{const row=(db.prescriptions||[]).find(x=>String(x.id)===String(rid));if(row){row.reply=text;row.replied_at=new Date().toISOString()}save()}toast('Reply sent to the customer.');loadPharmacyPrescriptions(u)}catch(err){console.error(err);toast(sbMsg(err))}})();return}if(a==='rx-quote'){const u=pharmacyAccount();if(!u)return;const rid=b.dataset.id;const priceEl=document.querySelector('[data-rx-price="'+rid+'"]'),readyEl=document.querySelector('[data-rx-ready="'+rid+'"]');const price=Number((priceEl&&priceEl.value)||'');const ready=Number((readyEl&&readyEl.value)||'')||null;if(!(price>0))return toast('Enter the price first.');(async function(){try{if(CONNECTED){const line='Quote: '+money(price)+(ready?' · ready in '+ready+' min':'');const cur=await sb.from('prescriptions').select('reply').eq('id',rid).maybeSingle();const prev=((cur&&cur.data&&cur.data.reply)||'').split('\n').filter(function(l){return l.indexOf('Quote:')!==0}).join('\n').trim();const res=await sb.from('prescriptions').update({reply:(prev?prev+'\n':'')+line}).eq('id',rid);if(res.error)throw res.error;}else{const row=(db.prescriptions||[]).find(x=>String(x.id)===String(rid));if(row){row.quote_price=price;row.quote_ready_minutes=ready;row.quoted_at=new Date().toISOString();}save();}toast('Quote sent to the customer.');loadPharmacyPrescriptions(u);}catch(err){console.error(err);toast(sbMsg(err))}})();return}
if(a==='rx-open'){const img=b.closest('.cart-row')?.querySelector('img');if(img)window.open(img.src,'_blank');return}if(a==='rx-status'){const u=pharmacyAccount();if(!u)return;const rid=b.dataset.id;const next=b.dataset.status;(async function(){try{if(CONNECTED){const res=await sb.from('prescriptions').update({status:next}).eq('id',rid);if(res.error)throw res.error}else{const row=(db.prescriptions||[]).find(x=>String(x.id)===String(rid));if(row)row.status=next;save()}toast('Updated.');loadPharmacyPrescriptions(u)}catch(err){toast(sbMsg(err))}})();return}if(a==='reorder'){const cu=currentUser();if(!cu||cu.type!=='customer')return go('login');const ord=db.orders.find(x=>String(x.id)===String(b.dataset.orderId)&&normText(x.email)===normText(cu.email));if(!ord)return toast('Order not found.');let added=0,missing=0;ord.items.forEach(function(it){const m=db.medicines.find(x=>normText(x.name)===normText(it.name)&&normText(x.pharmacy)===normText(ord.pharmacy)&&isMedicineFromApprovedPharmacy(x)&&isSellableMedicine(x)&&Number(x.qty)>0);if(!m){missing++;return}const qty=Math.min(Number(it.qty)||1,Number(m.qty));const found=db.cart.find(c=>Number(c.id)===Number(m.id));if(found)found.qty=Math.min(Number(found.qty)+qty,Number(m.qty));else db.cart.push({id:m.id,name:m.name,pharmacy:m.pharmacy,price:Number(m.price),qty:qty,qtyAvailable:Number(m.qty)});added++});save();if(!added)return toast(missing?'Those items are not available right now.':'Nothing to add to the cart.');toast(missing?('Added '+added+' item'+(added===1?'':'s')+'. '+missing+' no longer available.'):('Added '+added+' item'+(added===1?'':'s')+' to your cart.'));go('cart');render();return}if(a==='cancel-order'){const oid=b.dataset.orderId;const u=currentUser();const ord=u&&u.type==='customer'?db.orders.find(x=>x.id===oid&&normText(x.email)===normText(u.email)):null;if(!ord)return toast('Order not found.');if(!canCustomerCancelOrder(ord))return toast('This order can no longer be cancelled.');ord.status='Cancelled';ord.cancelledBy='customer';ord.cancelledAt=new Date().toISOString();ord.pharmacyNoticeSeen=false;restoreOrderStock(ord);save();toast('Order cancelled and stock restored.');render();return}if(a==='admin-approve'||a==='admin-reject'||a==='admin-suspend'||a==='admin-reactivate'){
  const session=currentUser();if(!session||session.type!=='admin'||normText(session.email)!=='admin@tiryaq.demo')return toast('Administrator authorization required.');
  const target=db.users.find(x=>x.type==='pharmacy'&&normText(x.email)===normText(b.dataset.email));if(!target)return toast('Pharmacy account not found.');
  let status,note='';if(a==='admin-approve'){if(!confirm('Confirm that you independently checked this pharmacy license with the relevant authority? Document upload alone is not proof.'))return;status='verified';note='Approved after independent license verification';target.rejectionReason='';if(!db.pharmacies.some(p=>normText(p.name)===normText(target.pharmacyName))){db.pharmacies.push({name:target.pharmacyName,address:target.address,area:target.area,lat:target.location?.lat??null,lng:target.location?.lng??null,rating:0,delivery:'30–45 min'});}}
  if(a==='admin-reject'){note=prompt('Enter the rejection reason:')||'';if(!note.trim())return toast('A rejection reason is required.');status='rejected';target.rejectionReason=note.trim();}
  if(a==='admin-suspend'){note=prompt('Optional suspension reason:')||'Account suspended by administrator';status='suspended';}
  if(a==='admin-reactivate'){status='verified';note='Account reactivated by administrator';}
  auditPharmacyChange(target,status,session.email,note);toast(`Pharmacy status updated to ${status}.`);adminPage();return;
}if(a==='logout'){
  db.cart=[];save();
  localStorage.removeItem('tiryaqSession');
  toast('Logged out.');
  const finishLogout=()=>{
    localStorage.removeItem('tiryaqSession');
    if(location.hash!=='#login'){location.hash='login';render();}else render();
  };
  let out=null;
  try{if(window.tiryaqAuth&&typeof window.tiryaqAuth.signOut==='function')out=window.tiryaqAuth.signOut();}catch(err){console.warn('[Tiryaq] signOut:',err);}
  if(out&&typeof out.then==='function')out.then(finishLogout,err=>{console.warn('[Tiryaq] signOut:',err);finishLogout();});
  else finishLogout();
}});

/* ---------------- prescription photos ---------------- */
function compressImage(file,maxSide,quality){
  maxSide=maxSide||1280;quality=quality||0.72;
  return new Promise(function(resolve,reject){
    const reader=new FileReader();
    reader.onerror=function(){reject(new Error('Could not read that file.'))};
    reader.onload=function(){
      const img=new Image();
      img.onerror=function(){reject(new Error('That file is not an image.'))};
      img.onload=function(){
        try{
          const scale=Math.min(1,maxSide/Math.max(img.width,img.height));
          const canvas=document.createElement('canvas');
          canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
          const ctx=canvas.getContext('2d');
          ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(img,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL('image/jpeg',quality));
        }catch(err){reject(err)}
      };
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function prescriptionPage(){
  const u=currentUser();
  if(!u||u.type!=='customer'){if(u)toast(language==='ar'?'سجّل دخول كعميل عشان تبعت روشتة.':'Sign in as a customer to send a prescription.');go('login');return}
  const pharms=getPharmaciesWithDistance();
  const opts=pharms.map(function(p){return `<option value="${escapeAttr(String(p.uuid||p.id||p.name))}">${escapeHtml(p.name)}</option>`}).join('');
  shell(`<div class="page-head"><div class="container"><h1>${language==='ar'?'ابعت روشتة':'Send a prescription'}</h1><p>${language==='ar'?'صوّر الروشتة وابعتها للصيدلية، وهي هتجهّز لك الدوا.':'Photograph your prescription and send it to a pharmacy. They will prepare your medicine.'}</p></div></div>
  <main class="content"><div class="container"><section class="panel" style="max-width:620px">
    <div class="field"><label for="rxPharmacy">${language==='ar'?'الصيدلية':'Pharmacy'}</label><select id="rxPharmacy">${opts||`<option value="">${language==='ar'?'لا توجد صيدلية موثقة بعد':'No verified pharmacy yet'}</option>`}</select></div>
    <div class="field"><label for="rxPhoto">${language==='ar'?'صورة الروشتة':'Prescription photo'}</label><input id="rxPhoto" type="file" accept="image/*" capture="environment"></div>
    <div class="field"><label for="rxNote">${language==='ar'?'ملاحظات للصيدلية':'Note for the pharmacy (optional)'}</label><textarea id="rxNote" rows="2" placeholder="${language==='ar'?'مثال: الجرعة أو أي حاجة مهمة':'e.g. dosage, or anything the pharmacist should know'}"></textarea></div>
    <div class="field"><label for="rxPhone">${language==='ar'?'رقم الموبايل':'Phone number'}</label><input id="rxPhone" type="tel" value="${escapeAttr(u.phone||'')}"></div>
    <button class="btn btn-primary" id="rxSend" type="button" style="width:100%">${language==='ar'?'ابعت للصيدلية':'Send to pharmacy'}</button>
    <div id="rxStatus" style="font-size:12px;color:var(--muted);margin-top:10px"></div>
    <p style="font-size:11px;color:var(--muted);margin:14px 0 0">${language==='ar'?'الصيدلية بتراجع الصورة وبتتواصل معاك.':'The pharmacy reviews the photo and contacts you.'}</p>
  </section></div></main>`);
  const btn=document.getElementById('rxSend');
  btn.addEventListener('click',async function(){
    const fileInput=document.getElementById('rxPhoto');
    const status=document.getElementById('rxStatus');
    const file=fileInput&&fileInput.files&&fileInput.files[0];
    if(!file)return toast(language==='ar'?'اختار صورة الروشتة الأول.':'Choose a photo of your prescription first.');
    const sel=document.getElementById('rxPharmacy');
    const ph=pharms.find(function(x){return String(x.uuid||x.id||x.name)===sel.value});
    if(!ph)return toast(language==='ar'?'اختار صيدلية.':'Choose a pharmacy.');
    status.textContent=language==='ar'?'جاري الإرسال...':'Sending...';
    btn.disabled=true;
    try{
      const photo=await compressImage(file);
      const note=document.getElementById('rxNote').value.trim();
      const phone=document.getElementById('rxPhone').value.trim();
      if(CONNECTED){
        const row={customer_id:u.id,pharmacy_id:(ph.uuid||ph.id),photo:photo,note:note||null,phone:phone||null,status:'new'};
        const res=await sb.from('prescriptions').insert(row);
        if(res.error)throw res.error;
      }else{
        db.prescriptions=db.prescriptions||[];
        db.prescriptions.push({id:'RX-'+Date.now(),pharmacy:ph.name,customer:u.name,phone:phone,note:note,photo:photo,status:'new',created_at:new Date().toISOString()});
        save();
      }
      status.textContent='';
      toast(language==='ar'?'تم الإرسال. الصيدلية هتراجع الروشتة وتتواصل معاك.':'Sent. The pharmacy will review it and contact you.');
      go('orders');
    }catch(err){
      console.error(err);
      status.textContent='';
      toast((language==='ar'?'مقدرتش أبعت الصورة: ':'Could not send the photo: ')+sbMsg(err));
    }finally{btn.disabled=false}
  });
}
function pharmacyPrescriptions(){
  const u=requireVerifiedPharmacy();if(!u)return;
  shell(`<div class="page-head"><div class="container"><h1>${language==='ar'?'الروشتات':'Prescriptions'}</h1><p>${language==='ar'?'صور الروشتات اللي العملاء بعتوها لصيدليتك.':'Photos customers sent to your pharmacy.'}</p></div></div>
  <main class="content"><div class="container"><section class="panel"><div id="rxList"><div class="empty">${language==='ar'?'جاري التحميل...':'Loading...'}</div></div></section></div></main>`);
  loadPharmacyPrescriptions(u);
}
async function loadPharmacyPrescriptions(u){
  const box=document.getElementById('rxList');if(!box)return;
  let rows=[];
  try{
    if(CONNECTED){
      const res=await sb.from('prescriptions').select('*').eq('pharmacy_id',u.pharmacyId).order('created_at',{ascending:false});
      if(res.error)throw res.error;
      rows=res.data||[];
    }else{
      rows=(db.prescriptions||[]).filter(function(r){return normText(r.pharmacy)===normText(u.pharmacyName)});
    }
  }catch(err){
    console.error(err);
    box.innerHTML=`<div class="notice">${language==='ar'?'مقدرتش أحمّل الروشتات: ':'Could not load prescriptions: '}${escapeHtml(sbMsg(err))}</div>`;
    return;
  }
  if(!rows.length){box.innerHTML=`<div class="empty"><div class="emoji">📄</div><b>${language==='ar'?'مفيش روشتات لسه':'No prescriptions yet'}</b><p>${language==='ar'?'أي صورة يبعتها عميل هتظهر هنا.':'Photos customers send will appear here.'}</p></div>`;return}
  box.innerHTML=rows.map(function(r){
    const label=r.status==='new'?(language==='ar'?'جديدة':'New'):r.status==='seen'?(language==='ar'?'تمت المراجعة':'Seen'):r.status==='ready'?(language==='ar'?'جاهزة':'Ready'):(language==='ar'?'مغلقة':'Closed');
    return `<div class="cart-row"><div>
      <b style="color:var(--navy)">${escapeHtml(r.phone||r.customer||'Customer')}</b>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">${escapeHtml(r.note||'')}</div>
      <small style="color:var(--muted)">${escapeHtml(new Date(r.created_at).toLocaleString())}</small>
      <div style="margin-top:10px"><img src="${escapeAttr(r.photo)}" alt="Prescription" style="max-width:210px;width:100%;border-radius:12px;border:1px solid var(--line);cursor:zoom-in" data-action="rx-open" data-id="${escapeAttr(String(r.id))}"></div>
      <div style="margin-top:12px;max-width:440px">
        ${r.reply?`<div class="notice" style="margin:0 0 8px"><b>${language==='ar'?'ردك:':'Your reply:'}</b> ${escapeHtml(r.reply)}</div>`:''}
        <textarea data-rx-reply="${escapeAttr(String(r.id))}" rows="2" placeholder="${language==='ar'?'اكتب رد للعميل...':'Reply to the customer...'}" style="width:100%">${escapeHtml(r.reply||'')}</textarea>
        <div class="inline-actions" style="margin-top:8px;flex-wrap:wrap;gap:8px;align-items:end">
          <div class="field" style="margin:0;width:120px"><label style="font-size:11px">${language==='ar'?'السعر':'Price'}</label><input type="number" min="0" step="0.01" data-rx-price="${escapeAttr(String(r.id))}" value="${(r.quote_price||r.quotePrice)||''}" placeholder="EGP"></div>
          <div class="field" style="margin:0;width:120px"><label style="font-size:11px">${language==='ar'?'جاهز في (دقيقة)':'Ready in (min)'}</label><input type="number" min="0" step="5" data-rx-ready="${escapeAttr(String(r.id))}" value="${(r.quote_ready_minutes||r.quoteReady)||''}" placeholder="20"></div>
          <button class="btn btn-primary btn-small" data-action="rx-quote" data-id="${escapeAttr(String(r.id))}">${language==='ar'?'ابعت عرض السعر':'Send quote'}</button>
        </div>
        <button class="btn btn-soft btn-small" data-action="rx-reply" data-id="${escapeAttr(String(r.id))}" style="margin-top:8px">${r.reply?(language==='ar'?'تحديث الرد':'Update reply'):(language==='ar'?'ابعت الرد':'Send reply')}</button>
      </div>
    </div><div style="text-align:right">
      <span class="status ${r.status==='new'?'warn':''}">${escapeHtml(label)}</span>
      <div class="inline-actions" style="justify-content:flex-end;margin-top:10px"><button class="btn btn-soft btn-small" data-action="rx-status" data-id="${escapeAttr(String(r.id))}" data-status="${r.status==='new'?'seen':'ready'}">${r.status==='new'?(language==='ar'?'تمت المراجعة':'Mark seen'):(language==='ar'?'جاهزة':'Mark ready')}</button></div>
    </div></div>`;
  }).join('');
}
function bindPharmacyAvailability(){
  const u=pharmacyAccount();if(!u)return;
  const acc=db.users.find(x=>x.type==='pharmacy')||{};
  const btn=document.getElementById('pharmOpenBtn');
  if(btn){
    const isOpen=acc.isOpen!==false;
    btn.textContent=isOpen?'Close now (stop orders)':'Open now (take orders)';
    btn.className='btn '+(isOpen?'btn-outline':'btn-primary')+' btn-small';
    btn.addEventListener('click',async function(){
      const next=!(acc.isOpen!==false);
      try{
        if(CONNECTED){const sess=await sb.auth.getSession();const uid=sess&&sess.session&&sess.session.user&&sess.session.user.id;if(!uid)throw new Error('Not signed in.');const r=await sb.from('pharmacies').update({is_open:next}).eq('owner_id',uid);if(r.error)throw r.error;await refreshData();}
        else{acc.isOpen=next;const ph=db.pharmacies.find(x=>normText(x.name)===normText(u.pharmacyName));if(ph)ph.open=next;save();}
        toast(next?'Open. You are taking orders again.':'Closed. Customers cannot order from you.');
        profilePage();
      }catch(err){console.error(err);toast(sbMsg(err))}
    });
  }
  const rb=document.getElementById('pharmRadiusBtn');
  if(rb)rb.addEventListener('click',async function(){
    const v=Number((document.getElementById('pharmRadius')||{}).value);
    if(!(v>0))return toast('Enter a delivery radius in km.');
    try{
      if(CONNECTED){const sess=await sb.auth.getSession();const uid=sess&&sess.session&&sess.session.user&&sess.session.user.id;if(!uid)throw new Error('Not signed in.');const r=await sb.from('pharmacies').update({delivery_radius_km:v}).eq('owner_id',uid);if(r.error)throw r.error;acc.deliveryRadius=v;await refreshData();}
      else{acc.deliveryRadius=v;const ph=db.pharmacies.find(x=>normText(x.name)===normText(u.pharmacyName));if(ph)ph.radius=v;save();}
      toast('Delivery radius saved: '+v+' km.');
    }catch(err){console.error(err);toast(sbMsg(err))}
  });
}
function bindPharmacyAvailability(){
  const u=pharmacyAccount();if(!u)return;
  const acc=db.users.find(x=>x.type==='pharmacy')||{};
  function explain(err){
    const m=String((err&&(err.message||err.error_description))||err||'');
    if(/does not exist|42703/i.test(m))return 'This needs the database column first. I will send that line when your editor allows writes.';
    return m||'Could not save.';
  }
  const btn=document.getElementById('pharmOpenBtn');
  if(btn){
    const isOpen=acc.isOpen!==false;
    btn.textContent=isOpen?'Close now (stop orders)':'Open now (take orders)';
    btn.className='btn '+(isOpen?'btn-outline':'btn-primary')+' btn-small';
    btn.addEventListener('click',async function(){
      const next=!(acc.isOpen!==false);
      try{
        if(CONNECTED){
          const sess=await sb.auth.getSession();const uid=sess&&sess.session&&sess.session.user&&sess.session.user.id;
          if(!uid)throw new Error('Not signed in.');
          const r=await sb.from('pharmacies').update({is_open:next}).eq('owner_id',uid);
          if(r.error)throw r.error;
          await refreshData();
        }else{acc.isOpen=next;const ph=db.pharmacies.find(x=>normText(x.name)===normText(u.pharmacyName));if(ph)ph.open=next;save();}
        toast(next?'Open. You are taking orders again.':'Closed. Customers cannot order from you.');
        profilePage();
      }catch(err){console.error(err);toast(explain(err))}
    });
  }
  const rb=document.getElementById('pharmRadiusBtn');
  if(rb)rb.addEventListener('click',async function(){
    const v=Number((document.getElementById('pharmRadius')||{}).value);
    if(!(v>0))return toast('Enter a delivery radius in km.');
    try{
      if(CONNECTED){
        const sess=await sb.auth.getSession();const uid=sess&&sess.session&&sess.session.user&&sess.session.user.id;
        if(!uid)throw new Error('Not signed in.');
        const r=await sb.from('pharmacies').update({delivery_radius_km:v}).eq('owner_id',uid);
        if(r.error)throw r.error;
        acc.deliveryRadius=v;await refreshData();
      }else{acc.deliveryRadius=v;save();}
      toast('Delivery radius saved: '+v+' km.');
    }catch(err){console.error(err);toast(explain(err))}
  });
}
function render(){document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';route=location.hash.slice(1)||'login';const [page,param]=route.split('?');if(page==='home'){const _cu=currentUser();if(_cu&&_cu.type==='admin')adminPage();else if(_cu&&_cu.type==='pharmacy')pharmacyHome();else home();}else if(page==='search')searchPage();else if(page==='details')detailsPage(param);else if(['login','signup','pharmacy-login','pharmacy-signup'].includes(page))authPage(page);else if(page==='admin-login')adminLogin();else if(page==='admin-dashboard')adminPage();else if(['customer-dashboard','pharmacy-dashboard'].includes(page))dashboard();else if(page==='inventory')inventory();else if(page==='add-medicine')addMedicine(param);else if(page==='pharmacy-orders')pharmacyOrders();else if(page==='pharmacy-profile')profilePage();else if(page==='set-location')setLocationPage();else if(page==='cart')cartPage();else if(page==='orders')ordersPage();else if(page==='prescription')prescriptionPage();else if(page==='pharmacy-prescriptions')pharmacyPrescriptions();else if(page==='edit-order')editOrderPage(decodeURIComponent(param||''));else if(page==='order-confirmation')confirmation();else if(page==='receipt')receiptPage(param);else if(page==='about')aboutPage();else if(page==='admin-inventory')adminInventoryPage();else home();if(language==='ar'){ensureArabicCSS();applyArabic(document.body)}startArabicObserver();if(CONNECTED)injectDataBanner();startInventoryRealtime();if(page==='search')setTimeout(autoRequestGpsOnce,350);if(page==='pharmacy-dashboard')setTimeout(injectInventoryAlerts,300);if(page==='pharmacy-profile')setTimeout(bindFulfillmentForm,250);const _sectionId=['how'].indexOf(page)>-1?document.getElementById(page):null;if(_sectionId){const _nav=document.querySelector('.navbar');const _off=(_nav?_nav.offsetHeight:0)+8;window.scrollTo({top:Math.max(0,_sectionId.getBoundingClientRect().top+window.scrollY-_off),behavior:'smooth'});}else{window.scrollTo(0,0)}}
window.addEventListener('hashchange',render);
/* ===================================================================
 * TIRYAQ SUPABASE LAYER
 * When the site is connected to Supabase (js/supabase-config.js is filled in),
 * the code below loads and saves users, pharmacies, medicines and orders in
 * Supabase. If Supabase is not configured, the old localStorage demo still works.
 * =================================================================== */
(function(){
  if(typeof orderRow!=='function')return;
  const base=orderRow;
  orderRow=function(o){
    let html='';
    try{html=base(o)}catch(e){return ''}
    const extra=[];
    if(o.finalTotal)extra.push(`<div class="notice" style="margin-top:8px;background:#eefaf3;border:1px solid #bfe8d2">Final price from the pharmacy: <b>${money(o.finalTotal)}</b>${o.deliveryFee?` (includes ${money(o.deliveryFee)} delivery)`:''}</div>`);
    if(o.rejectReason)extra.push(`<div class="notice" style="margin-top:8px;background:#fff1f1;border:1px solid #f3b5b5;color:#9b1c1c">The pharmacy could not take this order: ${escapeHtml(o.rejectReason)}</div>`);
    (o.items||[]).forEach(function(it){if(it.sub&&it.sub.status==='offered')extra.push(`<div class="notice" style="margin-top:8px">Substitute offered for <b>${escapeHtml(it.name)}</b>: ${escapeHtml(it.sub.name)} at ${money(it.sub.price)}. <button class="btn btn-soft btn-small" data-action="sub-answer" data-order-id="${escapeAttr(o.id)}" data-item="${escapeAttr(it.name)}" data-answer="accept">Accept</button> <button class="btn btn-outline btn-small" data-action="sub-answer" data-order-id="${escapeAttr(o.id)}" data-item="${escapeAttr(it.name)}" data-answer="decline">No thanks</button></div>`)});
    return html+extra.join('');
  };
})();
const STATUS_UI={pending:'Pending',accepted:'Accepted',preparing:'Preparing',ready:'Ready',delivered:'Completed',cancelled:'Cancelled',rejected:'Rejected'};
const STATUS_DB=Object.fromEntries(Object.entries(STATUS_UI).map(([k,v])=>[v,k]));
const NEXT_STATUS={Pending:['Accepted','Rejected'],Accepted:['Preparing','Rejected'],Preparing:['Ready'],Ready:['Completed']};
function uuidToNum(u){return parseInt(String(u).replace(/-/g,'').slice(0,12),16)}
function shortOrderId(u){return 'TYQ-'+String(u).replace(/-/g,'').slice(0,8).toUpperCase()}
function sbMsg(error){
  const raw=String((error&&(error.message||error.error_description||error.details))||error||'');
  const code=String((error&&(error.code||error.status))||'');
  try{if(raw)console.warn('[Tiryaq] request failed:',code,raw)}catch(e){}
  if(!raw)return 'Something went wrong. Please try again.';
  if(/PGRST301|JWT expired|jwt.*expired|invalid claim/i.test(raw)||code==='401')return 'Your session has ended. Please log in again.';
  if(/PGRST202|could not find the function/i.test(raw))return 'This feature needs a database step that has not been run yet.';
  if(code==='42501'||/permission denied|row-level security|not allowed/i.test(raw))return 'This account is not allowed to do that.';
  if(code==='23505'||/duplicate key|already exists/i.test(raw))return 'That already exists. Use a different name or number.';
  if(code==='23514'||/violates check constraint|violates foreign key/i.test(raw))return 'One of the values is not allowed here. Check the numbers and dates.';
  if(code==='23503')return 'That record is linked to something else, so it cannot be used here.';
  if(/PGRST116|0 rows|no rows/i.test(raw))return 'That record could not be found. Refresh and try again.';
  if(/failed to fetch|networkerror|load failed|network request failed/i.test(raw))return 'The connection did not work. Check your internet and try again.';
  if(/value too long|out of range/i.test(raw))return 'One of the values is too long or out of range.';
  return 'Something went wrong. Please try again.';
}
function rpcMsg(error){const m=sbMsg(error);if(/PGRST202|could not find the function|does not exist/i.test(m))return 'This needs the batch-3 SQL run in Supabase first.';return m;}
function pharmacyRowToAccount(ph,email){
  const status=(ph.verification_status==='verified'&&!ph.phone_verified_at)?'pending':ph.verification_status;
  return {type:'pharmacy',id:ph.id,pharmacyId:ph.id,ownerId:ph.owner_id,email:email,name:ph.responsible_pharmacist,pharmacyName:ph.name,
    phone:ph.phone,phoneVerified:!!ph.phone_verified_at,address:ph.address,area:'',license:ph.license_number,pharmacistName:ph.responsible_pharmacist,
    credentials:ph.professional_credentials,verificationStatus:status,verified:status==='verified',rejectionReason:ph.rejection_reason||'',
    createdAt:ph.created_at,isOpen:ph.is_open!==false,deliveryRadius:ph.delivery_radius_km==null?10:Number(ph.delivery_radius_km),location:(typeof ph.latitude==='number'&&typeof ph.longitude==='number')?{lat:ph.latitude,lng:ph.longitude}:undefined};
}
async function refreshData(){
  if(!CONNECTED)return;
  dataState.loading=true;dataState.error='';
  try{
  const phRes=await loadPublicPharmacies();
  const mdRes=await sb.from('medicines').select('*').order('created_at',{ascending:false});
  if(phRes.error)console.warn('[Tiryaq] pharmacies:',phRes.error.message);
  if(mdRes.error)console.warn('[Tiryaq] medicines:',mdRes.error.message);
  if(phRes.error||mdRes.error)dataState.error=friendlyDataError(mdRes.error||phRes.error);
  const pubList=(phRes.data||[]).map(p=>({uuid:p.id,name:p.name,address:p.address,area:p.address,lat:p.latitude,lng:p.longitude,rating:null,delivery:'30–45 min',distance:null,open:p.is_open!==false,radius:p.delivery_radius_km==null?null:Number(p.delivery_radius_km)}));
  const byId=new Map(pubList.map(p=>[p.uuid,p]));
  db.pharmacies=pubList;
  db.medicines=(mdRes.data||[]).filter(m=>byId.has(m.pharmacy_id)).map(m=>{
    const p=byId.get(m.pharmacy_id);
    return {id:uuidToNum(m.id),uuid:m.id,pharmacyId:m.pharmacy_id,name:m.name,ingredient:m.active_ingredient||'',strength:m.strength||'',form:m.dosage_form||'',
      price:Number(m.price),qty:Number(m.stock),expiry:m.expiry_date||'',description:m.description||'',emoji:m.emoji||'💊',photo:m.photo_url||'',
      packSize:m.pack_size||'',manufacturer:m.manufacturer||'',listingStatus:m.listing_status||'active',lowStock:m.low_stock_threshold==null?5:Number(m.low_stock_threshold),
      lastInventoryUpdate:m.last_inventory_update||'',availabilityState:'',lastConfirmedAt:'',
      pharmacy:p.name,distance:null,rating:null,delivery:'30–45 min'};
  });
  try{
    const ffRes=await sb.from('pharmacy_fulfillment').select('pharmacy_id,minutes');
    if(!ffRes.error&&ffRes.data){
      const byPh=new Map(ffRes.data.map(r=>[r.pharmacy_id,Number(r.minutes)]));
      db.pharmacies.forEach(p=>{p.fulfillmentMinutes=byPh.has(p.uuid)?byPh.get(p.uuid):null;});
    }
  }catch(e){console.warn('[Tiryaq] fulfillment:',e&&e.message);}
  try{
    const avRes=await sb.from('public_medicine_availability').select('id,availability_state,last_confirmed_at,last_inventory_update');
    if(!avRes.error&&avRes.data){
      const byUuid=new Map(db.medicines.map(m=>[m.uuid,m]));
      avRes.data.forEach(a=>{
        const m=byUuid.get(a.id);
        if(!m)return;
        m.availabilityState=a.availability_state||'';
        m.lastConfirmedAt=a.last_confirmed_at||'';
        if(a.last_inventory_update)m.lastInventoryUpdate=a.last_inventory_update;
      });
    }
  }catch(e){console.warn('[Tiryaq] availability view:',e&&e.message);}
  db.cart=(db.cart||[]).filter(it=>db.medicines.some(m=>Number(m.id)===Number(it.id)));
  db.orders=[];db.users=[];
  const {data:sess}=await sb.auth.getSession();
  const user=sess&&sess.session&&sess.session.user;
  if(!user){localStorage.removeItem('tiryaqSession');save();return;}
  const {data:prof}=await sb.from('profiles').select('*').eq('id',user.id).maybeSingle();
  if(!prof){localStorage.removeItem('tiryaqSession');save();return;}
  const oldSession=currentUser()||{};
  if(prof.role==='admin'){
    setSession({type:'admin',id:user.id,email:user.email,name:prof.full_name||'Admin'});
    const {data:all,error}=await sb.from('pharmacies').select('*').order('created_at',{ascending:false});
    if(error)console.warn('[Tiryaq] admin pharmacies:',error.message);
    db.users=(all||[]).map(ph=>pharmacyRowToAccount(ph,ph.owner_id));
    save();return;
  }
  let myPharmacy=null;
  if(prof.role==='pharmacy'){
    const {data:ph}=await sb.from('pharmacies').select('*').eq('owner_id',user.id).maybeSingle();
    myPharmacy=ph||null;
    if(myPharmacy){
      const acc=pharmacyRowToAccount(myPharmacy,user.email);
      db.users=[acc];
      setSession({type:'pharmacy',id:user.id,email:user.email,name:acc.name,pharmacyName:acc.pharmacyName,pharmacyId:acc.pharmacyId});
    }
  }else{
    setSession({type:'customer',id:user.id,email:user.email,name:prof.full_name||'',phone:prof.phone||oldSession.phone||'',address:prof.address||oldSession.address||'',
      hasChronicDisease:!!prof.has_chronic_condition,location:oldSession.location});
  }
  // Orders (RLS returns only this customer's orders, or this pharmacy's orders)
  let oRes=await sb.from('orders').select('*, profiles(full_name)').order('created_at',{ascending:true});
  if(oRes.error)oRes=await sb.from('orders').select('*').order('created_at',{ascending:true});
  if(oRes.error)console.warn('[Tiryaq] orders:',oRes.error.message);
  if(oRes.error&&!dataState.error)dataState.error=friendlyDataError(oRes.error);
  let unseen=new Set();
  if(myPharmacy){
    const n=await sb.from('order_notifications').select('order_id,message').is('read_at',null);
    (n.data||[]).forEach(r=>{if(/^order cancelled/i.test(r.message||''))unseen.add(r.order_id)});
  }
  const nameOf=id=>{const p=byId.get(id);if(p)return p.name;if(myPharmacy&&myPharmacy.id===id)return myPharmacy.name;return 'Pharmacy'};
  db.orders=(oRes.data||[]).map(o=>({
    id:shortOrderId(o.id),uuid:o.id,email:o.customer_id===user.id?user.email:'',customer:(o.profiles&&o.profiles.full_name)||'Customer',
    phone:o.customer_phone||'',address:o.delivery_address,deliveryType:o.delivery_type||'Delivery',payment:o.payment_method||'Cash on Delivery',
    items:(o.items||[]).map(i=>({id:uuidToNum(i.medicine_id),name:i.name,price:Number(i.unit_price),qty:Number(i.quantity),sub:i.sub||null})),
    pharmacy:nameOf(o.pharmacy_id),total:Number(o.total),status:STATUS_UI[o.status]||o.status,date:new Date(o.created_at).toLocaleDateString(),
    deliveryFee:o.delivery_fee==null?null:Number(o.delivery_fee),finalTotal:o.final_total==null?null:Number(o.final_total),rejectReason:o.reject_reason||'',
    cancelledBy:o.status==='cancelled'?'customer':undefined,pharmacyNoticeSeen:!unseen.has(o.id)
  }));
  save();
  }catch(err){dataState.error=friendlyDataError(err);console.warn('[Tiryaq] refresh failed:',err);}
  finally{dataState.loading=false;}
}
async function submitPharmacyApplication(userId,a){
  const row={owner_id:userId,name:a.pharmacyName,address:a.address,phone:a.phone,license_number:a.license,
    responsible_pharmacist:a.pharmacistName,professional_credentials:a.credentials,
    latitude:a.lat===''||a.lat==null?null:Number(a.lat),longitude:a.lng===''||a.lng==null?null:Number(a.lng)};
  return sb.from('pharmacies').insert(row).select('id').single();
}
async function uploadVerificationDocs(pharmacyId,files){
  const problems=[];
  if(!pharmacyId||!files)return problems;
  const pairs=[['licenseDocument','pharmacy_license'],['credentialDocument','pharmacist_credentials']];
  for(const pair of pairs){
    const file=files[pair[0]],type=pair[1];
    if(!file||!file.size)continue;
    const ext=(String(file.name||'').split('.').pop()||'pdf').toLowerCase().replace(/[^a-z0-9]/g,'')||'pdf';
    const path=pharmacyId+'/'+type+'-'+Date.now()+'.'+ext;
    try{
      const up=await sb.storage.from('pharmacy-verification-docs').upload(path,file,{upsert:true,contentType:file.type||'application/octet-stream'});
      if(up.error){problems.push(type+': '+up.error.message);continue}
      const ins=await sb.from('pharmacy_documents').insert({pharmacy_id:pharmacyId,storage_path:path,document_type:type});
      if(ins.error)problems.push(type+': '+ins.error.message);
    }catch(err){problems.push(type+': '+sbMsg(err))}
  }
  return problems;
}
async function connectedPharmacySignup(v){
  const app={email:v.email.trim().toLowerCase(),pharmacyName:v.pharmacyName.trim(),license:v.license.trim(),
    address:[v.address.trim(),v.area.trim()].filter(Boolean).join(', '),phone:v.phone.trim(),
    pharmacistName:v.pharmacistName.trim(),credentials:v.credentials.trim(),lat:v.lat||'',lng:v.lng||'',
    files:{licenseDocument:v.licenseDocument,credentialDocument:v.credentialDocument}};
  const {data,error}=await sb.auth.signUp({email:v.email.trim(),password:v.password,options:{data:{full_name:app.pharmacistName}}});
  if(error)return toast(sbMsg(error));
  if(data.session&&data.user){
    const r=await submitPharmacyApplication(data.user.id,app);
    if(r.error)return toast('Account created, but the pharmacy application failed: '+sbMsg(r.error));
    const docProblems=await uploadVerificationDocs(r.data&&r.data.id,app.files);
    await refreshData();
    if(docProblems.length)toast('Application saved, but a document did not upload: '+docProblems[0],{duration:9000});
    toast('Application submitted. An administrator will review it.');
    go('pharmacy-dashboard');render();return;
  }
  localStorage.setItem('tiryaqPendingPharmacy',JSON.stringify(app));
  toast('Account created. Open the confirmation email, then log in on the pharmacy login page to finish your application.',{duration:9000});
  go('pharmacy-login');
}
async function connectedLogin(email,password,pharmacyPortal){
  const {data,error}=await sb.auth.signInWithPassword({email,password});
  if(error)return toast(sbMsg(error));
  let {data:prof}=await sb.from('profiles').select('*').eq('id',data.user.id).maybeSingle();
  if(!prof){await sb.auth.signOut();return toast('Signed in, but your profile could not be loaded.');}
  if(pharmacyPortal&&prof.role==='customer'){
    try{
      const pend=JSON.parse(localStorage.getItem('tiryaqPendingPharmacy')||'null');
      if(pend&&String(pend.email).toLowerCase()===String(data.user.email).toLowerCase()){
        const r=await submitPharmacyApplication(data.user.id,pend);
        if(r.error){await sb.auth.signOut();return toast('Could not submit your pharmacy application: '+sbMsg(r.error));}
        localStorage.removeItem('tiryaqPendingPharmacy');
        const again=await sb.from('profiles').select('*').eq('id',data.user.id).maybeSingle();
        prof=again.data||prof;
        toast('Pharmacy application submitted.');
      }
    }catch(err){console.warn(err)}
  }
  const want=pharmacyPortal?'pharmacy':'customer';
  if(prof.role!==want){
    await sb.auth.signOut();
    return toast(pharmacyPortal?'This login is not a pharmacy account. Use the customer login, or register your pharmacy first.':'This login is not a customer account. Use the pharmacy or administrator portal.');
  }
  await refreshData();
  toast('Welcome back!');
  go(pharmacyPortal?'pharmacy-dashboard':'customer-dashboard');render();
}
async function connectedAdminLogin(v){
  const {data,error}=await sb.auth.signInWithPassword({email:String(v.email||'').trim(),password:v.password});
  if(error)return toast(sbMsg(error));
  const {data:prof}=await sb.from('profiles').select('role').eq('id',data.user.id).maybeSingle();
  if(!prof||prof.role!=='admin'){await sb.auth.signOut();return toast('This account is not an administrator.');}
  await refreshData();
  go('admin-dashboard');render();
}

/* ---- wrappers that replace the localStorage-only pages when connected ---- */
const _editOrderPage=editOrderPage;
editOrderPage=function(id){
  if(CONNECTED){toast('Editing an order is not available yet. You can cancel it and order again.');go('orders');return;}
  return _editOrderPage(id);
};
const _cartPage=cartPage;
cartPage=function(){
  _cartPage();
  if(!CONNECTED)return;
  const f=document.getElementById('checkoutForm');if(!f)return;
  const nf=f.cloneNode(true);f.replaceWith(nf);
  const sel=nf.querySelector('#deliveryType'),box=nf.querySelector('#deliveryLocationFields'),addr=nf.querySelector('#deliveryAddress'),area=nf.querySelector('#deliveryArea');
  const toggle=()=>{const d=sel.value==='Delivery';box.hidden=!d;addr.required=d;area.required=d};
  sel.addEventListener('change',toggle);toggle();
  nf.addEventListener('submit',submitCheckout);
  const note=document.querySelector('.panel p[style*="font-size:11px"]');
  if(note)note.textContent=tt('Payment is made on delivery or at the pharmacy. The pharmacy is notified when you place the order.');
};
async function submitCheckout(e){
  e.preventDefault();
  const u=currentUser();
  if(!u||u.type!=='customer'){go('login');return;}
  if(!db.cart.length)return;
  const form=e.target,btn=form.querySelector('button.btn-primary');
  const v=Object.fromEntries(new FormData(form).entries());
  try{localStorage.setItem('tiryaqLastAddress',JSON.stringify({phone:v.phone||'',address:v.address||'',area:v.area||'',building:v.building||''}))}catch(err){}
  const address=v.deliveryType==='Delivery'
    ?[v.address,v.area,v.building&&`Building/apartment: ${v.building}`,v.landmark&&`Landmark: ${v.landmark}`,v.notes&&`Instructions: ${v.notes}`].filter(Boolean).join(', ')
    :'Customer will collect the order at the pharmacy.';
  const groups=new Map();
  for(const item of db.cart){
    const med=db.medicines.find(m=>m.id===Number(item.id));
    if(!med)return toast(`${item.name} is no longer listed. Remove it from your cart.`);
    if(!isSellableMedicine(med))return toast(`${med.name} ${notSellableReason(med)}. Remove it from your cart.`);
    if(!groups.has(med.pharmacyId))groups.set(med.pharmacyId,[]);
    groups.get(med.pharmacyId).push({medicine_id:med.uuid,quantity:Number(item.qty)});
  }
  if(checkoutInFlight)return toast(tt('Your order is already being placed. Please wait a moment.'));
  if(!acquireCheckoutLock())return toast(tt('This order is already being placed in another tab. Please wait a moment.'));
  checkoutInFlight=true;
  btn.disabled=true;
  const created=[];let failed='';
  try{
    const wanted=[];
    groups.forEach((items,pid)=>items.forEach(it=>wanted.push({pharmacy_id:pid,medicine_id:it.medicine_id,quantity:it.quantity})));
    const ids=wanted.map(w=>w.medicine_id);
    const check=await sb.from('medicines').select('id,name,stock').in('id',ids);
    if(check.error){
      console.warn('[Tiryaq] stock recheck skipped:',check.error.message||check.error);
    }else{
      const live=new Map((check.data||[]).map(r=>[r.id,r]));
      const short=[];
      wanted.forEach(w=>{
        const row=live.get(w.medicine_id);
        if(!row)return;
        const now=Number(row.stock)||0;
        if(now<w.quantity)short.push({name:row.name||'',want:w.quantity,now:now});
      });
      if(short.length){
        const first=short[0];
        const msg=language==='ar'
          ?('الكمية اتغيرت: '+first.name+' متاح دلوقتي '+first.now+' بس، وانت طالب '+first.want+'. حدّث سلتك قبل ما تكمل.')
          :('Stock changed: '+first.name+' now has '+first.now+' left and you asked for '+first.want+'. Update your cart before checkout.');
        checkoutInFlight=false;btn.disabled=false;
        try{releaseCheckoutLock();}catch(e){}
        toast(msg,{duration:9000});
        await refreshData();
        render();
        return;
      }
    }
    for(const [pid,items] of groups){
      if(failed)break;
      const {data,error}=await sb.rpc('place_order_idempotent',{p_pharmacy_id:pid,p_items:items,p_delivery_address:address,p_phone:v.phone,p_delivery_type:v.deliveryType,p_payment:v.payment,p_request_id:checkoutRequestId(pid)});
      if(error){failed=sbMsg(error);break;}
      clearCheckoutRequestId(pid);
      created.push(data.id);
      db.cart=db.cart.filter(it=>{const m=db.medicines.find(x=>x.id===Number(it.id));return !(m&&m.pharmacyId===pid)});
    }
    save();
    if(created.length){
      sb.from('profiles').update({phone:v.phone,...(v.deliveryType==='Delivery'?{address:v.address}:{})}).eq('id',u.id).then(()=>{},()=>{});
    }
    await refreshData();
    if(failed)toast('Order problem: '+failed+(created.length?' (some orders were placed).':''),{duration:8000});
    if(created.length){go('order-confirmation?'+created.map(shortOrderId).join(','));render();}
    else btn.disabled=false;
  }catch(err){toast('Order problem: '+sbMsg(err),{duration:8000});btn.disabled=false;}
  finally{checkoutInFlight=false;releaseCheckoutLock();}
}
function dropCurrentCart(){
  try{const s=currentUser();if(s&&s.id)localStorage.removeItem(cartKeyFor(s))}catch(e){}
  db.cart=readCart(CART_PREFIX+'guest');
}
const _pharmacyOrders=pharmacyOrders;
pharmacyOrders=function(){
  if(!CONNECTED)return _pharmacyOrders();
  const u=requireVerifiedPharmacy();if(!u)return;
  const unseen=db.orders.filter(o=>o.pharmacy===u.pharmacyName&&o.cancelledBy==='customer'&&!o.pharmacyNoticeSeen).map(o=>o.uuid);
  _pharmacyOrders();
  document.querySelectorAll('.status-select').forEach(old=>{
    const o=db.orders.find(x=>x.id===old.dataset.order);if(!o)return;
    const sel=old.cloneNode(false);
    [o.status,...(NEXT_STATUS[o.status]||[])].forEach(st=>{const op=document.createElement('option');op.textContent=st;if(st===o.status)op.selected=true;sel.appendChild(op)});
    sel.disabled=!(NEXT_STATUS[o.status]||[]).length;
    old.replaceWith(sel);
    sel.addEventListener('change',async()=>{
      const next=sel.value;
      if(next==='Rejected'&&!confirm('Reject this order? The customer will be notified and stock is restored.')){sel.value=o.status;return;}
      sel.disabled=true;
      const {data,error}=await sb.from('orders').update({status:STATUS_DB[next]}).eq('id',o.uuid).select('id');
      if(error||!data||!data.length){toast(error?sbMsg(error):'Could not update this order.');}
      else toast('Order status updated.');
      await refreshData();pharmacyOrders();
    });
  });
  if(unseen.length)sb.from('order_notifications').update({read_at:new Date().toISOString()}).in('order_id',unseen).is('read_at',null).then(()=>{},()=>{});
};
function medicineRow(v,pharmacyId){
  const row={pharmacy_id:pharmacyId,name:v.name,active_ingredient:v.ingredient,strength:v.strength,dosage_form:v.form,price:Number(v.price),
    stock:Number(v.qty),expiry_date:v.expiry||null,description:v.description||null,photo_url:(v.photo||'').trim()||null};
  if(v.packSize!==undefined)row.pack_size=String(v.packSize||'').trim()||null;
  if(v.manufacturer!==undefined)row.manufacturer=String(v.manufacturer||'').trim()||null;
  if(v.lowStock!==undefined){const n=parseInt(v.lowStock,10);row.low_stock_threshold=Number.isFinite(n)&&n>=0?n:5;}
  return row;
}
const _addMedicine=addMedicine;
addMedicine=function(id){
  _addMedicine(id);
  if(!CONNECTED)return;
  const f=document.getElementById('medicineForm');if(!f)return;
  const nf=f.cloneNode(true);f.replaceWith(nf);
  const zone=nf.querySelector('.upload-zone');if(zone)zone.style.display='none';
  const ts=nf.querySelector('#medicineTypeSelect'),cf=nf.querySelector('#customMedicineTypeField'),ci=nf.querySelector('#customMedicineTypeInput');
  const tg=()=>{const o=ts.value==='Other';cf.hidden=!o;ci.required=o;if(!o)ci.value=''};
  ts.addEventListener('change',tg);tg();
  nf.addEventListener('submit',async e=>{
    e.preventDefault();
    const u=requireVerifiedPharmacy();if(!u)return;
    const v=Object.fromEntries(new FormData(nf).entries());
    const form=v.form==='Other'?(v.customForm||'').trim():v.form;
    if(!form)return toast('Please enter the medicine type manually.');
    if(!isSellableMedicine({expiry:v.expiry}))return toast('Enter a valid expiry date in the future. A listing cannot be saved without one.');
    if(!Number.isFinite(Number(v.price))||Number(v.price)<=0)return toast('Enter a valid price greater than 0.');
    if(!Number.isInteger(Number(v.qty))||Number(v.qty)<0)return toast('Quantity must be a whole number, 0 or more.');
    v.form=form;
    const btn=nf.querySelector('button.btn-primary');btn.disabled=true;
    let res;
    if(v.id){
      const med=db.medicines.find(x=>x.id===Number(v.id));
      if(!med||med.pharmacyId!==u.pharmacyId){btn.disabled=false;return toast('You can only edit your own pharmacy listings.');}
      const row=medicineRow(v,u.pharmacyId);delete row.pharmacy_id;
      const expected=Number(med.qty);
      res=await sb.from('medicines').update(row).eq('id',med.uuid).eq('stock',expected).select('id');
      if(!res.error&&(!res.data||!res.data.length)){
        btn.disabled=false;
        await refreshData();
        toast(tt('The stock changed while you were editing, so nothing was saved. Reload and check the quantity.'),{duration:9000});
        return;
      }
      if(res.error&&/photo_url/i.test(res.error.message||'')){delete row.photo_url;res=await sb.from('medicines').update(row).eq('id',med.uuid).select('id');if(!res.error)toast('Saved, but the photo needs the SQL step first.');}
    }else{
      res=await sb.from('medicines').insert({...medicineRow(v,u.pharmacyId),emoji:'💊'});
      if(res.error&&/photo_url/i.test(res.error.message||'')){const r2=medicineRow(v,u.pharmacyId);delete r2.photo_url;res=await sb.from('medicines').insert({...r2,emoji:'💊'});if(!res.error)toast('Saved, but the photo needs the SQL step first.');}
    }
    if(res.error){btn.disabled=false;return toast(sbMsg(res.error));}
    await refreshData();
    toast(v.id?'Medicine updated.':'Medicine saved.');
    go('inventory');render();
  });
};
const _inventory=inventory;
inventory=function(){
  _inventory();
  if(!CONNECTED)return;
  const u=requireVerifiedPharmacy();if(!u)return;
  const old=document.getElementById('importBulkMedicinesBtn'),ta=document.getElementById('bulkInventoryText');
  if(!old||!ta)return;
  const nb=old.cloneNode(true);old.replaceWith(nb);
  nb.addEventListener('click',async()=>{
    const items=parseBulkMedicinesText(ta.value);
    if(!items.length)return toast('Please choose a medicine file or enter valid medicine rows first.');
    nb.disabled=true;
    const key=(n,s)=>normText(n)+'|'+normText(s);
    const mine=new Map(db.medicines.filter(m=>m.pharmacyId===u.pharmacyId).map(m=>[key(m.name,m.strength),m]));
    let imported=0,updated=0;
    const failures=[];
    const conflicts=[];
    for(const en of items){
      const row=medicineRow({name:en.name,ingredient:en.ingredient,form:en.form,strength:en.strength,price:en.price,qty:en.qty,expiry:en.expiry,description:en.description},u.pharmacyId);
      const ex=mine.get(key(en.name,en.strength));
      let res;
      if(ex){
        const r={...row};delete r.pharmacy_id;
        res=await sb.from('medicines').update(r).eq('id',ex.uuid).eq('stock',Number(ex.qty)).select('id');
        if(!res.error&&(!res.data||!res.data.length)){conflicts.push(en.name||'(no name)');continue;}
      }
      else res=await sb.from('medicines').insert({...row,emoji:'💊'});
      if(res.error)failures.push({name:en.name||'(no name)',reason:sbMsg(res.error)});
      else if(ex)updated++;else imported++;
    }
    await refreshData();
    const skippedInvalid=(items.skippedRows||[]).slice();
    const invalidCount=items.skippedCount||0;
    if(conflicts.length)toast(tt('Stock changed for')+' '+conflicts.length+' '+tt('listing(s), so those were left alone. Re-import them to set a new quantity.'),{duration:9000});
    const summary=imported+updated;
    if(summary)toast(`${summary} medicine${summary===1?'':'s'} saved (${imported} new, ${updated} updated).`);
    else toast('Nothing could be imported. See the report below.');
    const host=document.getElementById('bulkImportReport')||document.createElement('div');
    host.id='bulkImportReport';
    host.className='notice';
    host.style.cssText='margin:14px 0 0;background:'+(failures.length||invalidCount?'#fff8e7':'#e9f7f1')+';border:1px solid '+(failures.length||invalidCount?'#f2dfaa':'#bfe6d5')+';color:'+(failures.length||invalidCount?'#745b22':'#0a7c4a');
    let html='<b>Import report</b><p style="margin:6px 0">Saved: '+imported+' new, '+updated+' updated. Skipped: '+(invalidCount+failures.length)+'.</p>';
    if(invalidCount)html+='<p style="margin:6px 0;font-size:13px">'+invalidCount+' row'+(invalidCount===1?'':'s')+' had no name, an invalid price or an invalid quantity.</p>';
    if(invalidCount&&skippedInvalid.length)html+='<ul style="margin:6px 0 6px 18px;font-size:12px">'+skippedInvalid.slice(0,20).map(function(r){return '<li>row '+r.row+': '+escapeHtml(r.name)+' — '+escapeHtml(r.reason)+'</li>'}).join('')+'</ul>';
    if(failures.length)html+='<ul style="margin:6px 0 0 18px;font-size:12px">'+failures.slice(0,20).map(function(r){return '<li>'+escapeHtml(r.name)+' — '+escapeHtml(r.reason)+'</li>'}).join('')+'</ul>';
    if(!host.parentElement){const anchor=document.querySelector('.bulk-upload-panel')||document.querySelector('#app main .container');if(anchor)anchor.appendChild(host);}
    host.innerHTML=html;
    inventory();
  });
};
const _adminPage=adminPage;
adminPage=function(){
  _adminPage();
  if(!CONNECTED)return;
  document.querySelectorAll('[data-action="admin-approve"]').forEach(function(btn){
    const host=btn.parentElement;if(!host)return;
    if(host.querySelector('[data-action="admin-docs"]'))return;
    const acc=(db.users||[]).find(function(u){return u.type==='pharmacy'&&u.ownerId===btn.dataset.email});
    if(!acc||!acc.pharmacyId)return;
    const b=document.createElement('button');
    b.type='button';b.className='btn btn-soft btn-small';
    b.dataset.action='admin-docs';b.dataset.id=acc.pharmacyId;
    b.textContent=language==='ar'?'المستندات':'Documents';
    host.insertBefore(b,btn);
  });
};

/* ---- click actions that must talk to Supabase (run before the original handler) ---- */
document.addEventListener('click',e=>{
  if(!CONNECTED)return;
  const b=e.target.closest('[data-action]');if(!b)return;
  const a=b.dataset.action;
  if(a==='retry-data'){e.stopImmediatePropagation();e.preventDefault();dataState.error='';const btn=b;if(btn){btn.disabled=true;btn.textContent='...'}refreshData().then(function(){render()},function(){render()});return;}
  if(a==='logout'){stopInventoryRealtime();dropCurrentCart();db.orders=[];db.users=[];return;}
  if(a==='cancel-order'){
    e.stopImmediatePropagation();e.preventDefault();
    (async()=>{
      const u=currentUser();
      const ord=u&&u.type==='customer'?db.orders.find(x=>x.id===b.dataset.orderId&&normText(x.email)===normText(u.email)):null;
      if(!ord)return toast('Order not found.');
      if(!canCustomerCancelOrder(ord))return toast('This order can no longer be cancelled.');
      if(!confirm('Cancel this order?'))return;
      const {data,error}=await sb.from('orders').update({status:'cancelled'}).eq('id',ord.uuid).select('id');
      if(error||!data||!data.length){await refreshData();render();return toast(error?sbMsg(error):'This order can no longer be cancelled (the pharmacy may have already started preparing it).');}
      await refreshData();
      toast('Order cancelled. The pharmacy has been notified and the stock was restored.');
      render();
    })();
    return;
  }
  if(a==='delete-medicine'){
    e.stopImmediatePropagation();e.preventDefault();
    (async()=>{
      const u=requireVerifiedPharmacy();if(!u)return;
      const med=db.medicines.find(x=>x.id===Number(b.dataset.id));
      if(!med||med.pharmacyId!==u.pharmacyId)return toast('You can only delete your own pharmacy listings.');
      if(!confirm('Delete "'+med.name+'"?'))return;
      const {data,error}=await sb.from('medicines').delete().eq('id',med.uuid).select('id');
      if(error||!data||!data.length)return toast(error?sbMsg(error):'Could not delete this medicine.');
      await refreshData();toast('Medicine listing deleted.');inventory();
    })();
    return;
  }
  if(a==='admin-docs'){
    e.stopImmediatePropagation();e.preventDefault();
    (async()=>{
      const s=currentUser();
      if(!s||s.type!=='admin')return toast('Administrator authorization required.');
      const pid=b.dataset.id;
      const res=await sb.from('pharmacy_documents').select('storage_path,document_type').eq('pharmacy_id',pid);
      if(res.error)return toast(sbMsg(res.error));
      const rows=res.data||[];
      if(!rows.length)return toast('No verification documents were uploaded for this pharmacy yet.');
      const links=[];
      for(const row of rows){
        const signed=await sb.storage.from('pharmacy-verification-docs').createSignedUrl(row.storage_path,600);
        if(signed.error)continue;
        links.push('<a class="btn btn-outline btn-small" target="_blank" rel="noopener" href="'+escapeAttr(signed.data.signedUrl)+'">'+escapeHtml(row.document_type==='pharmacy_license'?'License':'Credentials')+'</a>');
      }
      if(!links.length)return toast('Could not create a link to these documents.');
      const old=document.getElementById('adminDocLinks');if(old)old.remove();
      const el=document.createElement('div');
      el.id='adminDocLinks';el.className='notice';el.style.cssText='margin:0 0 14px';
      el.innerHTML='<b>'+(language==='ar'?'مستندات التحقق':'Verification documents')+'</b> <span style="font-size:12px">'+(language==='ar'?'(الروابط تنتهي بعد 10 دقائق)':'(links expire in 10 minutes)')+'</span><div class="inline-actions" style="margin-top:8px">'+links.join(' ')+'</div>';
      const host=document.querySelector('#app main .container')||document.querySelector('#app main');
      if(host)host.insertBefore(el,host.firstChild);
    })();
    return;
  }
  if(['admin-approve','admin-reject','admin-suspend','admin-reactivate'].includes(a)){
    e.stopImmediatePropagation();e.preventDefault();
    (async()=>{
      const s=currentUser();
      if(!s||s.type!=='admin')return toast('Administrator authorization required.');
      const target=db.users.find(x=>x.type==='pharmacy'&&x.ownerId===b.dataset.email);
      if(!target)return toast('Pharmacy not found.');
      let patch;
      if(a==='admin-approve'){
        if(!confirm('Confirm that you independently checked this pharmacy license and phone number with the relevant authority? Details alone are not proof.'))return;
        patch={verification_status:'verified',phone_verified_at:new Date().toISOString(),rejection_reason:null};
      }else if(a==='admin-reject'){
        const note=(prompt('Enter the rejection reason:')||'').trim();
        if(!note)return toast('A rejection reason is required.');
        patch={verification_status:'rejected',rejection_reason:note};
      }else if(a==='admin-suspend'){
        patch={verification_status:'suspended',rejection_reason:(prompt('Optional suspension reason:')||'Account suspended by administrator')};
      }else{
        patch={verification_status:'verified',phone_verified_at:target.phoneVerified?undefined:new Date().toISOString(),rejection_reason:null};
        if(patch.phone_verified_at===undefined)delete patch.phone_verified_at;
      }
      const {data,error}=await sb.from('pharmacies').update(patch).eq('id',target.pharmacyId).select('id');
      if(error||!data||!data.length)return toast(error?sbMsg(error):'Update was not allowed.');
      await refreshData();
      toast('Pharmacy status updated to '+patch.verification_status+'.');
      adminPage();
    })();
    return;
  }
},true);

/* ---- keep data fresh on pages that show orders / inventory ---- */
const LIVE_PAGES=['orders','pharmacy-orders','customer-dashboard','pharmacy-dashboard','inventory','admin-dashboard'];
function currentPage(){return (location.hash.slice(1)||'home').split('?')[0]}
if(CONNECTED){
  window.addEventListener('hashchange',()=>{
    if(!LIVE_PAGES.includes(currentPage()))return;
    const here=location.hash;
    refreshData().then(()=>{if(location.hash===here)render()}).catch(err=>console.warn(err));
  });
  setInterval(()=>{
    if(document.hidden||currentPage()!=='pharmacy-orders')return;
    if(document.activeElement&&document.activeElement.tagName==='SELECT')return;
    refreshData().then(()=>{if(currentPage()==='pharmacy-orders')render()}).catch(()=>{});
  },60000);
  // order editing is not stored in Supabase yet: hide the Edit button
  new MutationObserver(()=>{document.querySelectorAll('[data-action="edit-order"]').forEach(x=>x.remove())})
    .observe(document.getElementById('app'),{childList:true,subtree:true});
}

/* ===================================================================
 * RECEIPT, EXCEL IMPORT / CSV EXPORT, ABOUT PAGE, AND THE
 * SAME-INGREDIENT WARNING AT CHECKOUT
 * Added 11 December 2026. Everything here builds on the functions above.
 * The order flow, the stock checks, the pharmacy verification, the PDF
 * import and the existing pages are left as they were.
 * =================================================================== */

/* ---- Arabic for the new screens, in the same dictionary the app uses ---- */
Object.assign(AR_TEXT,{
  "About Tiryaq":"عن ترياق",
  "What Tiryaq is":"إيه هو ترياق",
  "For customers":"للعملاء",
  "Safety first":"السلامة أولًا",
  "Search for your medicine":"ابحث عن دوائك",
  "Compare nearby pharmacies":"قارن بين الصيدليات القريبة",
  "Place the order":"اطلب الدوا",
  "Follow the order":"تابع الطلب",
  "Register your pharmacy":"سجّل صيدليتك",
  "Get verified":"خد التوثيق",
  "Upload your inventory":"ارفع مخزونك",
  "Accept and price orders":"اقبل الطلبات وحدد السعر",
  "Find a medicine in the pharmacies near you, compare the price, and order it from the pharmacy you pick.":"لاقي الدوا في الصيدليات اللي جنبك، قارن السعر، واطلبه من الصيدلية اللي تختارها.",
  "Tiryaq is a website that helps you find a medicine in the pharmacies near you and compare its price before you order it.":"ترياق موقع بيساعدك تلاقي الدوا في الصيدليات اللي حواليك وتقارن سعره قبل ما تطلبه.",
  "You search, you see which pharmacy has the medicine in stock and what it costs, and you order from the pharmacy you pick. The pharmacy confirms the final price with the delivery fee, then sends the order to you or keeps it ready for you to pick up.":"بتدور، وبتشوف أنهي صيدلية عندها الدوا وسعره كام، وبعدها بتطلب من الصيدلية اللي تختارها. الصيدلية بتأكد السعر النهائي مع تكلفة التوصيل، وبعدين تبعتهولك أو تجهزه تستلمه.",
  "Tiryaq does not sell medicine and does not keep any stock. The pharmacy you choose prepares and hands over the order, and payment is made in cash when the order arrives or at the pharmacy when you pick it up.":"ترياق مش بيبيع دوا ومش بيخزن دوا. الصيدلية اللي تختارها هي اللي بتجهز الطلب وتسلمه، والدفع كاش لما الطلب يوصل أو في الصيدلية لما تستلم.",
  "Search by medicine name, active ingredient, or the symptom you have.":"دور باسم الدوا أو المادة الفعالة أو العرض اللي عندك.",
  "See which nearby pharmacy has it, its price, and how far it is.":"شوف أنهي صيدلية قريبة عندها الدوا، وسعره، وتبعد قد إيه.",
  "Add it to your cart, choose delivery or pickup, and place the order. You can also send a photo of your prescription and the pharmacy replies with a price.":"ضيفه للسلة، اختار توصيل أو استلام، وأكد الطلب. وكمان تقدر تبعت صورة الروشتة والصيدلية ترد عليك بالسعر.",
  "The pharmacy accepts and sets the final price. You follow the order until it arrives.":"الصيدلية بتقبل الطلب وتحدد السعر النهائي. وتقدر تتابع الطلب لحد ما يوصل.",
  "Create a pharmacy account with your pharmacy name, address, license number and the responsible pharmacist.":"اعمل حساب صيدلية باسم الصيدلية والعنوان ورقم الترخيص والصيدلي المسؤول.",
  "An administrator checks the license before your pharmacy appears to customers.":"المسؤول بيراجع الترخيص قبل ما صيدليتك تظهر للعملاء.",
  "Upload your medicine list from a CSV, Excel or PDF price list, or add medicines one by one. Set the quantity and the expiry date for each one.":"ارفع قايمة أدويتك من ملف CSV أو إكسل أو PDF، أو ضيف الأدوية واحد واحد. وحدد الكمية وتاريخ الصلاحية لكل دوا.",
  "Accept the order, set the delivery fee, and move it through preparing, ready and completed.":"اقبل الطلب، حدد تكلفة التوصيل، وحرّكه من جاري التحضير لجاهز للتسليم لتم التسليم.",
  "Do not take any medicine without asking a doctor or a pharmacist first.":"ماتاخدش أي دوا من غير ما تسأل دكتور أو صيدلي الأول.",
  "Tiryaq shows what pharmacies list: whether a medicine is available and what it costs. It does not give medical advice, diagnosis or dose instructions.":"ترياق بيعرض اللي الصيدليات كتبته: الدوا متوفر ولا لأ وسعره كام. وهو مش بيدي نصيحة طبية ولا تشخيص ولا جرعات.",
  "Medicines that need a prescription are only supplied with a valid prescription.":"الأدوية اللي محتاجة روشتة مش بتتصرف غير بروشتة سارية.",
  "In an emergency, call your local emergency number or go to the nearest hospital.":"في حالة الطوارئ اتصل برقم الطوارئ في بلدك أو روح أقرب مستشفى.",
  "Prices and availability are entered by pharmacies and can change. The price the pharmacy confirms when it accepts your order is the final one.":"الأسعار والتوفر بتكتبهم الصيدليات وبيتغيروا. السعر اللي الصيدلية تأكده لما تقبل الطلب هو السعر النهائي.",
  "Order receipt":"فاتورة الطلب",
  "Receipt":"الفاتورة",
  "Print receipt":"اطبع الفاتورة",
  "Print it or keep it for your records.":"اطبعها أو احتفظ بيها عندك.",
  "Back to orders":"رجوع للطلبات",
  "Customer":"العميل",
  "Delivery address":"عنوان التوصيل",
  "Item":"الصنف",
  "Qty":"الكمية",
  "Unit price":"سعر الوحدة",
  "Line total":"إجمالي الصنف",
  "Delivery fee":"تكلفة التوصيل",
  "Total":"الإجمالي",
  "Payment method":"طريقة الدفع",
  "No items on this order.":"مفيش أصناف في الطلب ده.",
  "Payment is made on delivery or at the pharmacy.":"الدفع بيتم عند الاستلام أو في الصيدلية.",
  "Deliver to my address":"توصيل على عنواني",
  "Pick up from the pharmacy":"استلام من الصيدلية",
  "That order is not available for your account.":"الطلب ده مش متاح لحسابك.",
  "Export inventory CSV":"نزّل المخزون CSV",
  "You can also pick an Excel file (.xlsx or .xls) from the same button. Tiryaq reads the first sheet and fills the table below so you can check it before adding.":"وكمان تقدر تختار ملف إكسل (.xlsx أو .xls) من نفس الزرار. ترياق بيقرا أول شيت وبيحط الصفوف في الجدول تحت عشان تراجعها قبل ما تضيفها.",
  "There are no medicines in your inventory to export yet.":"لسه مفيش أدوية في مخزونك تتنزّل.",
  "Inventory exported as a CSV file.":"تم تنزيل المخزون كملف CSV.",
  "Could not read that Excel file.":"مش قادر أقرا ملف الإكسل ده.",
  "That workbook has no sheets.":"الملف ده مفيهوش شيتات.",
  "No medicine rows were found in that sheet. Check that it has name, price and quantity columns.":"مفيش صفوف أدوية في الشيت ده. اتأكد إن فيه أعمدة الاسم والسعر والكمية.",
  "rows read":"صف اتقرأ",
  "Could not load the Excel reader. Check your internet connection and try again.":"مش قادر أحمّل قارئ الإكسل. اتأكد من الإنترنت وجرب تاني.",
  "Same active ingredient in your cart":"نفس المادة الفعالة في سلتك",
  "Two or more items in your cart have the same active ingredient. Taking them together can give you more of the same medicine than you expect.":"فيه أكتر من صنف في سلتك بنفس المادة الفعالة. لو خدتهم مع بعض ممكن تاخد كمية أكبر من نفس الدوا من اللي متوقع.",
  "This is a warning only. Ask a doctor or pharmacist before you take medicines together.":"ده تحذير بس. اسأل دكتور أو صيدلي قبل ما تاخد أدوية مع بعض.",
  "I have read this warning and want to continue":"قريت التحذير ده وعايز أكمل",
  "Please tick the box to confirm you have read the same-ingredient warning.":"علّم على المربع عشان تأكد إنك قريت تحذير نفس المادة الفعالة.",
  "Cash on Delivery":"الدفع عند الاستلام",
  "Pay at Pharmacy":"الدفع في الصيدلية",
  "Your cart":"سلة الطلب",
  "Review your order before checkout.":"راجع طلبك قبل ما تكمل.",
  "Cart items":"الأصناف في السلة",
  "Remove":"شيل",
  "Your cart is empty.":"سلتك فاضية.",
  "Order summary":"ملخص الطلب",
  "Subtotal":"المجموع الفرعي",
  "Delivery":"التوصيل",
  "Payment method":"طريقة الدفع",
  "Confirm order":"أكد الطلب",
  "Payment is made on delivery or at the pharmacy.":"الدفع بيتم عند التسليم أو في الصيدلية.",
  "How would you like to receive your order?":"عايز تستلم طلبك إزاي؟",
  "Deliver to my address":"توصيل لعنواني",
  "Pick up from the pharmacy":"استلام من الصيدلية",
  "Where should we deliver your order?":"نوصّل طلبك فين؟",
  "Enter the destination so the pharmacy knows where to send it.":"اكتب العنوان عشان الصيدلية تعرف تبعت الطلب فين.",
  "Street address":"عنوان الشارع",
  "Area / district":"المنطقة / الحي",
  "Apartment / floor (optional)":"الشقة / الدور (اختياري)",
  "Nearest landmark (optional)":"أقرب علامة مميزة (اختياري)",
  "Delivery instructions (optional)":"تعليمات التوصيل (اختياري)",
  "Distance unknown":"المسافة غير معروفة",
  "Payment is made on delivery or at the pharmacy. The pharmacy is notified when you place the order.":"الدفع بيتم عند التسليم أو في الصيدلية، والصيدلية بتتبلّغ لما تعمل الطلب.",
  "Home":"الرئيسية",
  "How it works":"إزاي بيشتغل",
  "My orders":"طلباتي",
  "Orders":"الطلبات",
  "Medicine inventory":"مخزون الأدوية",
  "Pharmacy profile":"بيانات الصيدلية",
  "Pharmacy requests":"طلبات الصيدليات",
  "Quick Links":"روابط سريعة",
  "Contact Us":"اتصل بنا",
  "For pharmacies":"للصيدليات",
  "Register pharmacy":"سجّل صيدليتك",
  "Pharmacy login":"دخول الصيدليات",
  "Pharmacy dashboard":"لوحة الصيدلية",
  "Support: 9 AM - 5 PM":"الدعم: من ٩ ص إلى ٥ م",
  "Egypt":"مصر",
  "Helping you discover nearby pharmacies and compare medicine prices in one simple place.":"بنساعدك تلاقي الصيدليات القريبة منك وتقارن أسعار الأدوية في مكان واحد بسيط.",
  "Confirm availability":"أكد التوفر",
  "Availability confirmed.":"تم تأكيد التوفر.",
  "Availability confirmation needs the live backend.":"تأكيد التوفر بيحتاج الاتصال بقاعدة البيانات.",
  "That listing is not in your inventory.":"الدواء ده مش في مخزونك.",
  "Confirmed":"متأكد",
  "Needs confirmation":"محتاج تأكيد",
  "last confirmed":"آخر تأكيد",
  "Unavailable":"غير متاح",
  "Out of stock":"خلص من المخزون",
  "Low stock alert at":"تنبيه المخزون القليل عند",
  "You are warned when the quantity falls to this number.":"هنبهك لما الكمية توصل للرقم ده.",
  "e.g. 20 tablets":"مثال: 20 قرص",
  "e.g. GlaxoSmithKline":"مثال: جلاكسو سميث كلاين",
  "Recently confirmed first":"المؤكد حديثًا الأول",
  "Your order is already being placed. Please wait a moment.":"طلبك بيتسجل دلوقتي، استنى لحظة.",
  "This order is already being placed in another tab. Please wait a moment.":"الطلب ده بيتسجل في تاب تاني، استنى لحظة.",
  "My account":"حسابي",
  "Hidden":"مخفي",
  "Hide from customers":"اخفيه من العملاء",
  "Show to customers":"اظهره للعملاء",
  "Hidden from customers.":"اتخفي من العملاء.",
  "Shown to customers again.":"ظهر للعملاء تاني.",
  "Hiding a listing needs the live backend.":"إخفاء الدواء بيحتاج الاتصال بقاعدة البيانات.",
  "Low stock only":"المخزون القليل بس",
  "Expiring within 90 days":"قرب ينتهي خلال 90 يوم",
  "Inventory monitoring":"مراقبة المخزون",
  "Stock health across every pharmacy.":"حالة المخزون في كل الصيدليات.",
  "Back to pharmacy requests":"رجوع لطلبات الصيدليات",
  "Loading…":"جاري التحميل…",
  "Active listings":"أدوية منشورة",
  "Participating pharmacies":"صيدليات مشاركة",
  "Stale inventory":"مخزون قديم",
  "Low stock":"مخزون قليل",
  "Expired listings":"أدوية منتهية",
  "Listings from unverified pharmacies":"أدوية من صيدليات غير موثقة",
  "Inventory freshness threshold":"حد تحديث المخزون",
  "A listing counts as recently confirmed when the pharmacy confirmed it within this many minutes.":"الدواء بيتحسب مؤكد حديثًا لو الصيدلية أكدته خلال عدد الدقايق ده.",
  "Save threshold":"احفظ الحد",
  "Enter a number between 5 and 1440.":"اكتب رقم بين 5 و1440.",
  "Saved.":"اتحفظ.",
  "Threshold updated.":"الحد اتحدّث.",
  "Recent inventory history":"آخر حركات المخزون",
  "When":"الوقت",
  "Medicine":"الدواء",
  "Change":"التغيير",
  "Quantity after":"الكمية بعد",
  "Note":"ملاحظة",
  "No inventory changes recorded yet.":"لسه مفيش حركات مخزون متسجلة.",
  "Inventory alerts":"تنبيهات المخزون",
  "unread":"غير مقروء",
  "Mark all read":"علّم الكل كمقروء",
  "No inventory alerts right now.":"مفيش تنبيهات مخزون دلوقتي.",
  "Stock just changed. The page is up to date.":"المخزون اتغير دلوقتي، والصفحة محدّثة.",
  "Available at other pharmacies":"متاح في صيدليات تانية",
  "This listing cannot be ordered right now. These verified pharmacies have the same medicine in stock.":"الدواء ده مش متاح للطلب دلوقتي. الصيدليات الموثقة دي عندها نفس الدواء متوفر.",
  "Fastest estimated fulfilment":"أسرع تجهيز",
  "No estimate":"مفيش تقدير",
  "min":"دقيقة",
  "Preparation time":"وقت التجهيز",
  "How long you usually need to prepare an order, in minutes. Customers see it, and it powers the fastest-fulfilment sort. Leave it empty if you would rather not say.":"بتاخد وقت قد إيه عادةً لتجهيز الطلب، بالدقايق. العملاء بيشوفوه، وهو اللي بيشغّل ترتيب أسرع تجهيز. سيبه فاضي لو مش عايز تقوله.",
  "e.g. 30":"مثال: 30",
  "Save":"احفظ",
  "Cleared.":"اتمسح.",
  "Enter a number between 1 and 1440.":"اكتب رقم بين 1 و1440.",
  "Preparation time saved.":"وقت التجهيز اتحفظ.",
  "Inventory history":"سجل المخزون",
  "All changes":"كل التغييرات",
  "Stock":"المخزون",
  "Price":"السعر",
  "Listing status":"حالة الإدراج",
  "New listing":"دواء جديد",
  "Search medicine":"ابحث عن دواء",
  "Previous":"السابق",
  "Next":"التالي",
  "No inventory changes match this filter.":"مفيش تغييرات مخزون مطابقة للفلتر ده.",
  "The stock changed while you were editing, so nothing was saved. Reload and check the quantity.":"المخزون اتغير وانت بتعدّل، فمحفظتش حاجة. حمّل الصفحة تاني وراجع الكمية.",
  "Stock changed for":"المخزون اتغير في",
  "listing(s), so those were left alone. Re-import them to set a new quantity.":"دواء، فسبتهم زي ما هم. استوردهم تاني لو عايز تحط كمية جديدة.",
  "Inventory changed. Your form was left as it is.":"المخزون اتغير. الفورم اللي بتكتبه زي ما هو.",
  "Enter the quantity you actually have.":"اكتب الكمية اللي عندك فعلاً.",
  "Pickup order, no delivery fee":"طلب استلام من الصيدلية، مفيش تكلفة توصيل.",
  "Delivery fee (EGP)":"تكلفة التوصيل (جنيه)"
});
AR_RULES.push(
  [new RegExp("^(\\d+) rows read from (.+)$"),"$1 صف اتقرأ من $2"],
  [new RegExp("^Order #(.+)$"),"طلب #$1"]
);

function tt(en){if(language!=='ar')return en;const out=arLookup(en);return out!=null?out:en}
function csvCell(v){const s=String(v==null?'':v);return /[\",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
function downloadTextFile(filename,text,type){
  const blob=new Blob([text],{type:type||'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ---------------------------------------------------------------
 * 1. PRINTABLE ORDER RECEIPT
 * --------------------------------------------------------------- */
function orderDeliveryFee(o){
  const feeItem=(o.items||[]).find(function(i){return i.name==='Delivery fee'});
  const fee=o.deliveryFee!=null?Number(o.deliveryFee):(feeItem?(Number(feeItem.price)||0)*(Number(feeItem.qty)||1):0);
  return Number.isFinite(fee)?fee:0;
}
function orderForCurrentUser(id){
  const u=currentUser();
  if(!u)return null;
  const o=(db.orders||[]).find(function(x){return String(x.id)===String(id)||String(x.uuid)===String(id)});
  if(!o)return null;
  if(u.type==='admin')return o;
  if(u.type==='pharmacy')return normText(o.pharmacy)===normText(u.pharmacyName)?o:null;
  if(!u.email)return null;
  return normText(o.email)===normText(u.email)?o:null;
}
function pharmacyDetailsFor(name){
  const p=(db.pharmacies||[]).find(function(x){return normText(x.name)===normText(name)});
  const acc=(db.users||[]).find(function(u){return u&&u.type==='pharmacy'&&normText(u.pharmacyName)===normText(name)});
  return {name:name||'Pharmacy',address:(p&&p.address)||(acc&&acc.address)||'',phone:(acc&&acc.phone)||''};
}
let printCssDone=false;
function ensurePrintCSS(){
  if(printCssDone||document.getElementById('tiryaqPrintCSS')){printCssDone=true;return}
  printCssDone=true;
  const st=document.createElement('style');
  st.id='tiryaqPrintCSS';
  st.textContent='.receipt-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap}'+
    '.receipt-brand{display:flex;align-items:center;gap:10px}'+
    '.receipt-brand b{display:block;font-size:18px;color:var(--navy)}'+
    '.receipt-brand span{font-size:12px;font-weight:700;color:var(--muted)}'+
    '.receipt-meta{text-align:end;font-size:12px;color:var(--muted)}'+
    '.receipt-meta b{display:block;font-size:15px;color:var(--navy)}'+
    '.receipt-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin:4px 0 18px}'+
    '.receipt-grid h4{margin:0 0 6px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8194a0}'+
    '.receipt-grid p{margin:0;font-size:13px;line-height:1.7;color:#476174;word-break:break-word}'+
    '.receipt-table{min-width:0}'+
    '.receipt-totals{margin-top:14px;max-width:340px;margin-inline-start:auto}'+
    '.receipt-totals .price-row{padding:6px 0;font-size:13px}'+
    '.receipt-totals .price-row.total{border-top:1px solid var(--line);margin-top:6px;padding-top:10px;font-size:15px}'+
    '.receipt-foot{margin-top:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--muted)}'+
    '.receipt-note{margin:10px 0 0;font-size:11px;color:var(--muted)}'+
    '@media(max-width:700px){.receipt-grid{grid-template-columns:1fr;gap:12px}}'+
    '@media print{'+
    'body{background:#fff!important;padding-bottom:0!important}'+
    '.navbar,.footer2,.mtabs,.toast,.no-print{display:none!important}'+
    '.page-head{background:none!important;padding:0!important}'+
    '.content{padding:0!important}'+
    '.container{width:100%!important;max-width:none!important;margin:0!important}'+
    '.receipt-card{box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important}'+
    '.table-wrap{overflow:visible!important;border:0!important}'+
    '.data-table{min-width:0!important}'+
    '.data-table th{background:#f4f7f8!important;color:#5c7180!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
    '.receipt-totals .price-row.total{border-color:#bbb!important}'+
    'a[href]:after{content:none!important}'+
    '@page{margin:14mm}'+
    '}';
  document.head.appendChild(st);
}
function receiptPage(param){
  const u=currentUser();
  if(!u){go('login');return}
  const o=orderForCurrentUser(decodeURIComponent(param||''));
  if(!o){toast(tt('That order is not available for your account.'));go(u.type==='pharmacy'?'pharmacy-orders':'orders');return}
  ensurePrintCSS();
  const ph=pharmacyDetailsFor(o.pharmacy);
  const fee=orderDeliveryFee(o);
  const subtotal=orderSubtotal(o);
  const total=Number(o.total)||0;
  const method=o.deliveryType==='Pickup'?tt('Pick up from the pharmacy'):tt('Deliver to my address');
  const lines=(o.items||[]).filter(function(i){return i.name!=='Delivery fee'}).map(function(i){
    const qty=Number(i.qty)||0,unit=Number(i.price)||0;
    return `<tr><td>${escapeHtml(i.name)}</td><td>${qty}</td><td>${money(unit)}</td><td>${money(unit*qty)}</td></tr>`;
  }).join('');
  shell(`<div class="page-head no-print"><div class="container"><h1>${escapeHtml(tt('Order receipt'))}</h1><p>${escapeHtml(tt('Print it or keep it for your records.'))}</p></div></div>
  <main class="content"><div class="container">
    <div class="inline-actions no-print" style="margin-bottom:16px">
      <button type="button" class="btn btn-primary btn-small" id="printReceiptBtn">🖨 ${escapeHtml(tt('Print receipt'))}</button>
      <a class="btn btn-outline btn-small" href="${u.type==='pharmacy'?'#pharmacy-orders':'#orders'}">${escapeHtml(tt('Back to orders'))}</a>
    </div>
    <section class="panel receipt-card">
      <div class="receipt-head">
        <div class="receipt-brand">${logoMark()}<span>${escapeHtml(tt('Order receipt'))}</span></div>
        <div class="receipt-meta"><b>#${escapeHtml(o.id)}</b><span>${escapeHtml(o.date||'')}</span></div>
      </div>
      <hr class="divider">
      <div class="receipt-grid">
        <div><h4>${escapeHtml(tt('Pharmacy'))}</h4><p><b>${escapeHtml(ph.name)}</b>${ph.address?`<br>${escapeHtml(ph.address)}`:''}${ph.phone?`<br><span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(ph.phone)}</span>`:''}</p></div>
        <div><h4>${escapeHtml(tt('Customer'))}</h4><p><b>${escapeHtml(o.customer||'')}</b>${o.phone?`<br><span dir="ltr" style="unicode-bidi:isolate">${escapeHtml(o.phone)}</span>`:''}<br>${escapeHtml(method)}</p></div>
        <div><h4>${escapeHtml(tt('Delivery address'))}</h4><p>${escapeHtml(o.address||tt('Pick up from the pharmacy'))}</p></div>
      </div>
      <div class="table-wrap" style="border:0">
        <table class="data-table receipt-table"><thead><tr><th>${escapeHtml(tt('Item'))}</th><th>${escapeHtml(tt('Qty'))}</th><th>${escapeHtml(tt('Unit price'))}</th><th>${escapeHtml(tt('Line total'))}</th></tr></thead>
        <tbody>${lines||`<tr><td colspan="4">${escapeHtml(tt('No items on this order.'))}</td></tr>`}</tbody></table>
      </div>
      <div class="receipt-totals">
        <div class="price-row"><span>${escapeHtml(tt('Items total'))}</span><strong>${money(subtotal)}</strong></div>
        ${fee?`<div class="price-row"><span>${escapeHtml(tt('Delivery fee'))}</span><strong>${money(fee)}</strong></div>`:''}
        <div class="price-row total"><span>${escapeHtml(tt('Total'))}</span><strong>${money(total)}</strong></div>
      </div>
      <div class="receipt-foot">
        <span class="status ${['Rejected','Cancelled'].includes(o.status)?'gray':o.status==='Pending'?'warn':''}">${escapeHtml(o.status)}</span>
        <span>${escapeHtml(tt('Payment method'))}: <b>${escapeHtml(tt(o.payment||'Cash on Delivery'))}</b></span>
      </div>
      <p class="receipt-note">${escapeHtml(tt('Payment is made on delivery or at the pharmacy.'))}</p>
    </section>
  </div></main>`);
  const printBtn=document.getElementById('printReceiptBtn');
  if(printBtn)printBtn.addEventListener('click',function(){window.print()});
}

/* ---------------------------------------------------------------
 * 2. ABOUT PAGE
 * --------------------------------------------------------------- */
function aboutPage(){
  const customerSteps=[
    [tt('Search for your medicine'),tt('Search by medicine name, active ingredient, or the symptom you have.')],
    [tt('Compare nearby pharmacies'),tt('See which nearby pharmacy has it, its price, and how far it is.')],
    [tt('Place the order'),tt('Add it to your cart, choose delivery or pickup, and place the order. You can also send a photo of your prescription and the pharmacy replies with a price.')],
    [tt('Follow the order'),tt('The pharmacy accepts and sets the final price. You follow the order until it arrives.')]
  ];
  const pharmacySteps=[
    [tt('Register your pharmacy'),tt('Create a pharmacy account with your pharmacy name, address, license number and the responsible pharmacist.')],
    [tt('Get verified'),tt('An administrator checks the license before your pharmacy appears to customers.')],
    [tt('Upload your inventory'),tt('Upload your medicine list from a CSV, Excel or PDF price list, or add medicines one by one. Set the quantity and the expiry date for each one.')],
    [tt('Accept and price orders'),tt('Accept the order, set the delivery fee, and move it through preparing, ready and completed.')]
  ];
  const safety=[
    tt('Do not take any medicine without asking a doctor or a pharmacist first.'),
    tt('Tiryaq shows what pharmacies list: whether a medicine is available and what it costs. It does not give medical advice, diagnosis or dose instructions.'),
    tt('Medicines that need a prescription are only supplied with a valid prescription.'),
    tt('In an emergency, call your local emergency number or go to the nearest hospital.'),
    tt('Prices and availability are entered by pharmacies and can change. The price the pharmacy confirms when it accepts your order is the final one.')
  ];
  const cards=function(list){
    return `<div class="steps" style="margin-top:6px">${list.map(function(s,i){
      return `<article class="step-card"><div class="step-number">${i+1}</div><h3>${escapeHtml(s[0])}</h3><p>${escapeHtml(s[1])}</p></article>`;
    }).join('')}</div>`;
  };
  shell(`<div class="page-head"><div class="container"><span class="eyebrow"><i></i> ${escapeHtml(tt('About Tiryaq'))}</span><h1>${escapeHtml(tt('What Tiryaq is'))}</h1><p>${escapeHtml(tt('Find a medicine in the pharmacies near you, compare the price, and order it from the pharmacy you pick.'))}</p></div></div>
  <main class="content"><div class="container">
    <section class="panel" style="margin-bottom:18px">
      <h2>${escapeHtml(tt('What Tiryaq is'))}</h2>
      <p style="font-size:14px;line-height:1.85;color:#476174">${escapeHtml(tt('Tiryaq is a website that helps you find a medicine in the pharmacies near you and compare its price before you order it.'))}</p>
      <p style="font-size:14px;line-height:1.85;color:#476174">${escapeHtml(tt('You search, you see which pharmacy has the medicine in stock and what it costs, and you order from the pharmacy you pick. The pharmacy confirms the final price with the delivery fee, then sends the order to you or keeps it ready for you to pick up.'))}</p>
      <p style="font-size:14px;line-height:1.85;color:#476174;margin-bottom:0">${escapeHtml(tt('Tiryaq does not sell medicine and does not keep any stock. The pharmacy you choose prepares and hands over the order, and payment is made in cash when the order arrives or at the pharmacy when you pick it up.'))}</p>
    </section>
    <section class="panel" style="margin-bottom:18px">
      <h2>${escapeHtml(tt('For customers'))}</h2>
      ${cards(customerSteps)}
    </section>
    <section class="panel" style="margin-bottom:18px">
      <h2>${escapeHtml(tt('For pharmacies'))}</h2>
      ${cards(pharmacySteps)}
    </section>
    <section class="panel">
      <h2>${escapeHtml(tt('Safety first'))}</h2>
      <ul style="margin:0;padding-inline-start:20px;font-size:14px;line-height:1.9;color:#476174">${safety.map(function(s){return `<li style="margin-bottom:8px">${escapeHtml(s)}</li>`}).join('')}</ul>
    </section>
  </div></main>`);
}

/* ---------------------------------------------------------------
 * 3. EXCEL IMPORT AND CSV EXPORT FOR THE PHARMACY INVENTORY
 * --------------------------------------------------------------- */
let xlsxPromise=null;
function loadXlsx(){
  if(window.XLSX)return Promise.resolve(window.XLSX);
  if(xlsxPromise)return xlsxPromise;
  const urls=['https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'];
  xlsxPromise=new Promise(function(resolve,reject){
    let i=0;
    const next=function(){
      if(i>=urls.length){reject(new Error(tt('Could not load the Excel reader. Check your internet connection and try again.')));return}
      const s=document.createElement('script');
      s.src=urls[i++];
      s.onload=function(){if(window.XLSX)resolve(window.XLSX);else next()};
      s.onerror=function(){next()};
      document.head.appendChild(s);
    };
    next();
  });
  return xlsxPromise;
}
function exportPharmacyInventoryCsv(u){
  const mine=(db.medicines||[]).filter(function(m){return normText(m.pharmacy)===normText(u.pharmacyName)});
  if(!mine.length){toast(tt('There are no medicines in your inventory to export yet.'));return}
  const head='name,ingredient,strength,form,price,qty,expiry,description';
  const rows=mine.map(function(m){
    return [m.name,m.ingredient||'',m.strength||'',m.form||'',Number(m.price),Number(m.qty),m.expiry||'',m.description||''].map(csvCell).join(',');
  });
  downloadTextFile('tiryaq-inventory-'+new Date().toISOString().slice(0,10)+'.csv',[head].concat(rows).join('\r\n'));
  toast(tt('Inventory exported as a CSV file.'));
}
const _inventoryBase=inventory;
inventory=function(){
  _inventoryBase();
  const u=requireVerifiedPharmacy();
  if(!u)return;
  const fileInput=document.getElementById('bulkInventoryFileInput');
  const textArea=document.getElementById('bulkInventoryText');
  if(!fileInput||!textArea)return;
  const fileLabel=document.getElementById('bulkFileName');

  /* the same button now takes Excel files too, and one handler reads them all */
  fileInput.setAttribute('accept','.csv,.txt,.json,.xlsx,.xls,text/csv,text/plain,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel');
  const input=fileInput.cloneNode(true);
  fileInput.replaceWith(input);
  const controls=input.closest('.bulk-upload-controls');
  if(controls&&!document.getElementById('excelImportHint')){
    const hint=document.createElement('p');
    hint.id='excelImportHint';
    hint.style.cssText='font-size:12px;color:var(--muted);margin:8px 0 0';
    hint.textContent=tt('You can also pick an Excel file (.xlsx or .xls) from the same button. Tiryaq reads the first sheet and fills the table below so you can check it before adding.');
    controls.insertAdjacentElement('afterend',hint);
  }
  input.addEventListener('change',async function(e){
    const file=e.target.files&&e.target.files[0];
    if(!file)return;
    input.value='';
    if(fileLabel)fileLabel.textContent=file.name;
    if(!/\.(xlsx|xls)$/i.test(file.name)){
      const reader=new FileReader();
      reader.onload=function(){
        textArea.value=String(reader.result||'');
        textArea.dispatchEvent(new Event('input'));
      };
      reader.readAsText(file);
      return;
    }
    input.disabled=true;
    try{
      const XLSX=await loadXlsx();
      const buffer=await file.arrayBuffer();
      const wb=XLSX.read(new Uint8Array(buffer),{type:'array'});
      let csv='',rows=[],sheetName='';
      for(const name of (wb.SheetNames||[])){
        const sheetCsv=XLSX.utils.sheet_to_csv(wb.Sheets[name],{blankrows:false});
        const parsed=parseBulkMedicinesText(sheetCsv);
        if(parsed.length){csv=sheetCsv;rows=parsed;sheetName=name;break}
      }
      if(!rows.length)throw new Error(tt('No medicine rows were found in that sheet. Check that it has name, price and quantity columns.'));
      textArea.value=csv;
      textArea.dispatchEvent(new Event('input'));
      if(fileLabel)fileLabel.textContent=file.name+' · '+rows.length+' '+tt('rows read');
      toast(rows.length+' '+tt('rows read')+' — '+file.name+(sheetName?` (${sheetName})`:''));
    }catch(err){
      xlsxPromise=null;
      console.warn('[Tiryaq] Excel import:',err);
      toast((err&&err.message)||tt('Could not read that Excel file.'),{duration:8000});
      if(fileLabel)fileLabel.textContent=file.name;
    }
    input.disabled=false;
  });

  /* export the current inventory with the same columns the import reads */
  const dlBtn=document.getElementById('downloadSampleCsvBtn');
  if(dlBtn&&!document.getElementById('exportInventoryCsvBtn')){
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='btn btn-outline btn-small';
    btn.id='exportInventoryCsvBtn';
    btn.textContent='⬇ '+tt('Export inventory CSV');
    btn.addEventListener('click',function(){exportPharmacyInventoryCsv(u)});
    dlBtn.insertAdjacentElement('afterend',btn);
  }
};

/* ---------------------------------------------------------------
 * 4. SAME-ACTIVE-INGREDIENT WARNING AT CHECKOUT
 * --------------------------------------------------------------- */
function cartIngredientGroups(){
  const map=new Map();
  (db.cart||[]).forEach(function(it){
    const med=(db.medicines||[]).find(function(m){return Number(m.id)===Number(it.id)});
    const raw=med&&med.ingredient?String(med.ingredient).trim():'';
    const key=normText(raw);
    if(!key||key==='general')return;
    if(!map.has(key))map.set(key,{ingredient:raw,items:[]});
    map.get(key).items.push({name:it.name,qty:Number(it.qty)||1});
  });
  return [...map.values()].filter(function(g){return g.items.length>1});
}
const _cartPageBase=cartPage;
cartPage=function(){
  _cartPageBase();
  const form=document.getElementById('checkoutForm');
  if(!form||!(db.cart||[]).length)return;
  const groups=cartIngredientGroups();
  if(!groups.length)return;
  const joiner=language==='ar'?'، ':', ';
  const box=document.createElement('div');
  box.className='notice';
  box.id='ingredientWarning';
  box.style.cssText='margin:0 0 16px;background:#fff8e7;border:1px solid #f2dfaa;color:#745b22';
  box.innerHTML='<strong style="display:block;margin-bottom:6px">⚠️ '+escapeHtml(tt('Same active ingredient in your cart'))+'</strong>'+
    '<p style="margin:0 0 8px">'+escapeHtml(tt('Two or more items in your cart have the same active ingredient. Taking them together can give you more of the same medicine than you expect.'))+'</p>'+
    '<ul style="margin:0 0 10px;padding-inline-start:18px">'+groups.map(function(g){
      return '<li style="margin-bottom:4px"><b>'+escapeHtml(g.ingredient)+'</b>: '+g.items.map(function(it){return escapeHtml(it.name)+' × '+it.qty}).join(joiner)+'</li>';
    }).join('')+'</ul>'+
    '<p style="margin:0 0 10px">'+escapeHtml(tt('This is a warning only. Ask a doctor or pharmacist before you take medicines together.'))+'</p>'+
    '<label class="checkline" style="margin:0;color:#745b22"><input type="checkbox" id="ingredientAck"> '+escapeHtml(tt('I have read this warning and want to continue'))+'</label>';
  form.parentElement.insertBefore(box,form);
  const ack=box.querySelector('#ingredientAck');
  const submitBtn=form.querySelector('button.btn-primary');
  const lockBtn=function(locked){if(!submitBtn)return;submitBtn.disabled=locked;submitBtn.style.opacity=locked?'.5':'';submitBtn.style.cursor=locked?'not-allowed':''};
  lockBtn(true);
  ack.addEventListener('change',function(){lockBtn(!ack.checked)});
};
document.addEventListener('submit',function(e){
  const f=e.target;
  if(!f||f.id!=='checkoutForm')return;
  if(!document.getElementById('ingredientWarning'))return;
  const ack=document.getElementById('ingredientAck');
  if(ack&&ack.checked)return;
  e.preventDefault();
  e.stopPropagation();
  toast(tt('Please tick the box to confirm you have read the same-ingredient warning.'));
},true);

/* ---- the About page in the footer, and the two new routes ---- */
const _footerBase=footer;
footer=function(){
  const html=_footerBase();
  const link='<a href="#about">'+escapeHtml(tt('About Tiryaq'))+'</a>';
  return html.replace('<div class="footer-links">','<div class="footer-links">'+link);
};

(async function startTiryaq(){
  if(CONNECTED){
    if(!(db.medicines||[]).length&&!(db.pharmacies||[]).length){
      shell(`<main class="content"><div class="container"><div class="panel"><div class="empty"><div class="emoji">⏳</div><b>${language==='ar'?'جاري تحميل ترياق...':'Loading Tiryaq...'}</b><p>${language==='ar'?'بنجيب أحدث أسعار الصيدليات.':'Fetching the latest pharmacy prices.'}</p></div></div></div></main>`);
    }
    try{await refreshData();}catch(err){console.warn('[Tiryaq] Could not load data from Supabase:',err);}
  }
  render();
  if(CONNECTED&&window.tiryaqAuth&&window.tiryaqAuth.onChange){
    let hadSession=!!currentUser();
    const loginRoute=/^(login|signup|pharmacy-login|pharmacy-signup|admin-login)$/;
    window.tiryaqAuth.onChange(function(event,session){
      if(event==='SIGNED_OUT'){
        const wasSignedIn=hadSession||!!currentUser();
        hadSession=false;
        dropCurrentCart();
        try{localStorage.removeItem('tiryaqSession')}catch(e){}
        db.orders=[];db.users=[];
        dataState.error='';
        if(wasSignedIn&&!loginRoute.test(currentPage())){
          toast(language==='ar'?'انتهت جلستك. سجّل دخول تاني.':'Your session has ended. Please log in again.',{duration:7000});
          go('login');render();
        }
        return;
      }
      if(session&&session.user)hadSession=true;
      if(event==='TOKEN_REFRESHED'){if(dataState.error&&/session has expired/i.test(dataState.error)){dataState.error='';render();}}
    });
  }

})();
