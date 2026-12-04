
const app = document.getElementById('app');
const KEY = 'tiryaqPrototypeV1';
const sample = {
  medicines: [
    {id:1,name:'Panadol Advance',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:32,qty:48,expiry:'2027-08-15',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💊',description:'Sample listing for demonstration.'},
    {id:2,name:'Paracetamol 500',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:18,qty:75,expiry:'2027-11-20',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'💊',description:'Sample listing; confirm product details with a pharmacist.'},
    {id:3,name:'Cetal',ingredient:'Paracetamol',strength:'500 mg',form:'Tablet',price:22,qty:32,expiry:'2027-05-01',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟢',description:'Sample listing for demonstration.'},
    {id:4,name:'Vitamin C',ingredient:'Ascorbic acid',strength:'1000 mg',form:'Effervescent tablet',price:65,qty:19,expiry:'2027-10-12',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🍊',description:'Sample listing for demonstration.'},
    {id:5,name:'Omega 3',ingredient:'Fish oil',strength:'1000 mg',form:'Capsule',price:145,qty:8,expiry:'2027-09-30',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'🧴',description:'Sample listing for demonstration.'},
    {id:6,name:'Cetirizine',ingredient:'Cetirizine hydrochloride',strength:'10 mg',form:'Tablet',price:28,qty:4,expiry:'2027-06-18',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'💠',description:'Sample listing for demonstration.'},
    {id:7,name:'Ibuprofen 200',ingredient:'Ibuprofen',strength:'200 mg',form:'Tablet',price:24,qty:36,expiry:'2027-12-10',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💊',description:'Illustrative sample listing; ask a pharmacist whether it is suitable for you.'},
    {id:8,name:'Loratadine',ingredient:'Loratadine',strength:'10 mg',form:'Tablet',price:31,qty:27,expiry:'2027-09-22',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'💠',description:'Sample listing for demonstration.'},
    {id:9,name:'Omeprazole',ingredient:'Omeprazole',strength:'20 mg',form:'Capsule',price:42,qty:21,expiry:'2027-11-14',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟦',description:'Sample listing for demonstration.'},
    {id:10,name:'Oral Rehydration Salts',ingredient:'Glucose and electrolytes',strength:'Standard sachet',form:'Powder sachet',price:12,qty:55,expiry:'2027-08-05',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'💧',description:'Sample listing for demonstration.'},
    {id:11,name:'Vitamin D3',ingredient:'Cholecalciferol',strength:'1000 IU',form:'Capsule',price:78,qty:18,expiry:'2027-10-30',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'☀️',description:'Sample listing for demonstration.'},
    {id:12,name:'Saline Nasal Spray',ingredient:'Sodium chloride',strength:'0.9%',form:'Nasal spray',price:39,qty:24,expiry:'2027-07-19',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'💧',description:'Sample listing for demonstration.'},
    {id:13,name:'Clotrimazole Cream',ingredient:'Clotrimazole',strength:'1%',form:'Cream',price:29,qty:14,expiry:'2027-12-01',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🧴',description:'Sample listing for demonstration.'},
    {id:14,name:'Calcium + Vitamin D',ingredient:'Calcium carbonate and cholecalciferol',strength:'500 mg + 400 IU',form:'Tablet',price:92,qty:16,expiry:'2027-09-11',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'🦴',description:'Sample listing for demonstration.'},
    {id:15,name:'Antacid Chewable',ingredient:'Calcium carbonate',strength:'500 mg',form:'Chewable tablet',price:26,qty:42,expiry:'2027-06-29',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'🟢',description:'Sample listing for demonstration.'},
    {id:16,name:'Dexpanthenol Cream',ingredient:'Dexpanthenol',strength:'5%',form:'Cream',price:54,qty:13,expiry:'2027-11-03',pharmacy:'Al Shifa Pharmacy',distance:1.2,rating:4.8,delivery:'25–35 min',emoji:'🧴',description:'Sample listing for demonstration.'},
    {id:17,name:'Zinc Supplement',ingredient:'Zinc',strength:'20 mg',form:'Tablet',price:47,qty:31,expiry:'2027-10-08',pharmacy:'Care Plus Pharmacy',distance:2.1,rating:4.6,delivery:'30–40 min',emoji:'✨',description:'Sample listing for demonstration.'},
    {id:18,name:'Artificial Tears',ingredient:'Hypromellose',strength:'0.3%',form:'Eye drops',price:36,qty:9,expiry:'2027-07-27',pharmacy:'Green Cross Pharmacy',distance:3.4,rating:4.7,delivery:'35–45 min',emoji:'👁️',description:'Sample listing for demonstration.'}
  ],
  pharmacies:[
    {name:'Al Shifa Pharmacy',address:'El Gomhoria Street, Damanhur',area:'El Gomhoria Street',lat:31.0341,lng:30.4682,distance:1.2,rating:4.8,delivery:'25–35 min'},
    {name:'Care Plus Pharmacy',address:'Ahmed Maher Street, Damanhur',area:'Ahmed Maher Street',lat:31.0412,lng:30.4745,distance:2.1,rating:4.6,delivery:'30–40 min'},
    {name:'Green Cross Pharmacy',address:'Abdel Salam El Shazly Street, Damanhur',area:'Abdel Salam El Shazly Street',lat:31.0285,lng:30.4590,distance:3.4,rating:4.7,delivery:'35–45 min'}
  ],
  users:[], orders:[], cart:[]
};
let db = loadDB(), route = location.hash.slice(1) || 'home', activeMedicine = null;
function loadDB(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(!saved)return structuredClone(sample);
    const existing=saved.medicines||[];
    const known=new Set(existing.map(m=>Number(m.id)));
    const newlySeeded=sample.medicines.filter(m=>!known.has(Number(m.id)));
    const pharms=(saved.pharmacies?.length?saved.pharmacies:structuredClone(sample.pharmacies)).map((p,i)=>{
      const seed=sample.pharmacies[i]||sample.pharmacies[0];
      return {
        ...p,
        lat:typeof p.lat==='number'?p.lat:seed.lat+(i*0.004),
        lng:typeof p.lng==='number'?p.lng:seed.lng+(i*0.004),
        area:p.area||p.address||seed.area
      };
    });
    return {...sample,...saved,medicines:[...existing,...newlySeeded],
      pharmacies:pharms,
      users:saved.users||[],orders:saved.orders||[],cart:saved.cart||[]};
  }catch(e){return structuredClone(sample)}
}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function money(n){return `${Number(n).toFixed(2)} EGP`}
let toastTimer=null;function toast(msg,opts={}){const el=document.getElementById('toast');if(!el)return;clearTimeout(toastTimer);if(opts.actionHref&&opts.actionLabel){el.innerHTML=`<span>${escapeHtml(msg)}</span><button type="button" class="toast-btn" data-go="${escapeAttr(opts.actionHref)}">${escapeHtml(opts.actionLabel)}</button>`;const btn=el.querySelector('.toast-btn');if(btn)btn.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();el.classList.remove('show');const targetHash=btn.dataset.go.replace(/^#/, '');go(targetHash);render()})}else{el.textContent=msg}el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),opts.duration||4500)}
function go(page){location.hash=page}
function currentUser(){return JSON.parse(localStorage.getItem('tiryaqSession')||'null')}
function setSession(user){localStorage.setItem('tiryaqSession',JSON.stringify(user))}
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
    if(match)return {label:u.address,lat:match.lat,lng:match.lng,source:'profile'};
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
  if(u){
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
function getPharmaciesWithDistance(){
  const loc=getCustomerLocation();
  const list=db.pharmacies.map((p,idx)=>{
    const baseLat=typeof p.lat==='number'?p.lat:(31.035+idx*0.005);
    const baseLng=typeof p.lng==='number'?p.lng:(30.468+idx*0.005);
    const dist=loc?haversineKm(loc.lat,loc.lng,baseLat,baseLng):Number(p.distance??1.5);
    const estMins=Math.max(15,Math.round(dist*6+18));
    return {
      ...p,
      lat:baseLat,
      lng:baseLng,
      distance:dist,
      delivery:loc?`${estMins}–${estMins+10} min`:(p.delivery||'30–45 min')
    };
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
    const meds=db.medicines.filter(m=>normText(m.pharmacy)===normText(p.name));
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
        : 'Set your street/area or use GPS so Tiryaq can rank pharmacies by distance and recommend the closest option.'}
    </p>
    <form id="manualLocationForm" class="location-form-row">
      <div class="field" style="margin:0;flex:1;min-width:220px">
        <label for="customerAreaInput">Your area or street</label>
        <input id="customerAreaInput" list="tiryaqAreaList" value="${escapeAttr(loc?.label||'')}" placeholder="e.g. El Gomhoria Street, Damanhur">
        <datalist id="tiryaqAreaList">${AREA_PRESETS.map(a=>`<option value="${escapeAttr(a.label)}"></option>`).join('')}</datalist>
      </div>
      <button type="submit" class="btn btn-dark btn-small" style="height:40px">Save location</button>
    </form>
    ${nearest ? `<div class="notice" style="margin-top:14px">
      <strong>Recommended nearby pharmacy:</strong> ${escapeHtml(nearest.name)} — <b>${nearest.distance} km</b> away (${escapeHtml(nearest.address)}) · Est. delivery: <b>${escapeHtml(nearest.delivery)}</b> · ${nearest.inStockCount} in-stock medicines.
    </div>` : ''}
    <div class="rec-pharmacy-grid" style="margin-top:14px">
      ${recs.slice(0,3).map((p,i)=>`<div class="rec-pharmacy-item ${i===0?'is-top':''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <b>${escapeHtml(p.name)}</b>
          <span class="tag">${i===0?'Nearest':p.distance+' km'}</span>
        </div>
        <small style="display:block;color:var(--muted);margin-top:4px">${escapeHtml(p.address)}</small>
        <div class="meta" style="margin-top:8px"><span>📍 ${p.distance} km</span><span>★ ${p.rating}</span><span>🚚 ${escapeHtml(p.delivery)}</span></div>
      </div>`).join('')}
    </div>
  </div>`;
}
function bindLocationWidget(onUpdate){
  const form=document.getElementById('manualLocationForm');
  const input=document.getElementById('customerAreaInput');
  const gpsBtn=document.getElementById('detectGpsBtn');
  if(form && input){
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const val=input.value.trim();
      if(!val)return toast('Please enter your location or street.');
      const preset=AREA_PRESETS.find(a=>normText(a.label).includes(normText(val))||normText(val).includes(normText(a.label.split(',')[0])));
      const jitterLat=(val.length%5)*0.0012-0.0024;
      const jitterLng=((val.charCodeAt(0)||65)%5)*0.0012-0.0024;
      setCustomerLocation({
        label:preset?preset.label:val,
        lat:preset?preset.lat:Number((31.0355+jitterLat).toFixed(4)),
        lng:preset?preset.lng:Number((30.4690+jitterLng).toFixed(4)),
        source:'manual'
      });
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
function header(){const user=currentUser();const dashHref=user?.type==='pharmacy'?'#pharmacy-dashboard':'#customer-dashboard';return `<div class="topbar"><div class="container"><span>✦ Your health, closer to you</span><span>Prototype experience · Sample pharmacy data</span></div></div><header class="navbar"><div class="container nav-inner"><a class="brand" href="#home"><img src="logo.webp" alt="ترياق — صحتك أقرب إليك"></a><button class="menu-toggle" id="menuToggle" aria-label="Open navigation">☰</button><nav class="nav-links" id="navLinks"><a href="#home">Home</a><a href="#search">Find medicine</a><a href="#how">How it works</a><a href="#pharmacy-signup">For pharmacies</a>${user?`<a href="${dashHref}">${user.type==='pharmacy'?'Dashboard':'My account'}</a>`:''}</nav><div class="nav-actions">${user?`<button class="btn btn-outline btn-small" data-action="logout">Log out</button>`:`<a class="btn btn-outline btn-small" href="#login">Log in</a><a class="btn btn-primary btn-small" href="#signup">Sign up</a>`}</div></div></header>`}
function footer(){return `<footer class="footer"><div class="container"><div class="footer-grid"><div><img src="logo.webp" alt="ترياق"><p style="margin-top:15px">Helping you discover nearby pharmacies and compare sample medicine listings with clarity.</p></div><div><h4>Explore</h4><div class="footer-links"><a href="#search">Find medicine</a><a href="#how">How it works</a><a href="#orders">My orders</a></div></div><div><h4>For pharmacies</h4><div class="footer-links"><a href="#pharmacy-signup">Register pharmacy</a><a href="#pharmacy-login">Pharmacy login</a><a href="#pharmacy-dashboard">Dashboard demo</a></div></div><div><h4>Contact</h4><div class="footer-links"><a href="mailto:hello@tiryaq.example">hello@tiryaq.example</a><span>Support: 9 AM – 5 PM</span><span>Egypt</span></div></div></div><div class="copyright">© 2026 ترياق. Front-end prototype only. Medicine availability, prices, locations and orders are simulated.</div></div></footer>`}
function shell(content){app.innerHTML=header()+content+footer();bindCommon()}
function home(){shell(`<main><section class="hero"><div class="container hero-grid"><div><span class="eyebrow"><i></i> SMARTER PHARMACY SEARCH</span><h1>Find Your Medicine.<br><span>Save Your Money.</span></h1><p class="hero-copy">Discover nearby pharmacies, compare sample prices, and find medicine listings in one simple place. A clearer way to get started with your pharmacy search.</p><div class="hero-buttons"><a class="btn btn-primary" href="#search">⌕ Find Medicine</a><a class="btn btn-outline" href="#cart">🛒 Cart (<span id="homeCartCount">${db.cart.reduce((s,x)=>s+x.qty,0)}</span>)</a><a class="btn btn-outline" href="#pharmacy-signup">＋ Register Your Pharmacy</a></div><p style="font-size:11px;color:#8799a3;margin-top:18px">Demo data only · Not a live pharmacy network</p></div></div></section><section class="section section-white" id="how"><div class="container"><div class="section-head"><span class="eyebrow">HOW IT WORKS</span><h2>Three simple steps</h2><p>From search to a clearer choice, all in one convenient experience.</p></div><div class="steps"><div class="step-card"><div class="step-number">01</div><h3>Search your medicine</h3><p>Enter a medicine name or active ingredient to explore sample listings.</p></div><div class="step-card"><div class="step-number">02</div><h3>Compare nearby options</h3><p>Review illustrative prices, pharmacy distance, availability and delivery estimates.</p></div><div class="step-card"><div class="step-number">03</div><h3>Place a demo order</h3><p>Add items to your cart and follow the simulated checkout and order status.</p></div></div></div></section><section class="section"><div class="container"><div class="section-head"><span class="eyebrow">POPULAR IN THE DEMO</span><h2>Featured medicine listings</h2><p>Examples to explore how search and price comparison work. These are not live offers.</p></div><div class="medicine-grid">${db.medicines.slice(0,3).map(m=>medicineCard(m)).join('')}</div><div style="text-align:center;margin-top:28px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a href="#search" class="btn btn-dark">Explore all listings →</a><a href="#cart" class="btn btn-soft">🛒 Go to Cart</a></div></div></section><section class="section section-white"><div class="container"><div class="section-head"><span class="eyebrow">WHY ترياق</span><h2>A more thoughtful way to find medicine</h2></div><div class="benefit-grid"><div class="benefit-card"><div class="feature-icon">⌕</div><h3>One simple search</h3><p>Search medicine names or ingredients and browse available demo listings.</p></div><div class="benefit-card"><div class="feature-icon">⇄</div><h3>Clear price comparison</h3><p>Compare sample prices and distances without switching between pages.</p></div><div class="benefit-card"><div class="feature-icon">♡</div><h3>Safety comes first</h3><p>Any possible alternative requires confirmation from a qualified pharmacist or doctor.</p></div></div></div></section>${currentUser()?.type==='pharmacy'?'':'<section class="section"><div class="container"><div class="cta-band"><div><h2>Are you a pharmacy owner?</h2><p>Showcase your sample inventory in the pharmacy dashboard.</p></div><a class="btn btn-primary" href="#pharmacy-signup">Register your pharmacy →</a></div></div></section>'}</main>`)}
function medicineCard(m){return `<article class="medicine-card"><div class="medicine-cover">${medVisual(m)}</div><div class="medicine-content"><h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}</p><div class="price-row"><span>${money(m.price)}</span><button class="btn btn-soft btn-small" data-action="details" data-id="${m.id}">Details</button></div></div></article>`}
function getMedicineSuggestions(rawQuery){
  const q=normText(rawQuery);
  if(!q)return [];
  const seen=new Set();
  const matches=[];
  db.medicines.map(enrichMedicineWithLocation).forEach(m=>{
    const nameN=normText(m.name);
    const ingN=normText(m.ingredient);
    if(nameN.includes(q)||ingN.includes(q)){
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
      <small>${escapeHtml(m.pharmacy)} · ${m.distance} km</small>
    </span>
  </button>`).join('');
  box.hidden=false;
}
function searchPage(){const q=new URLSearchParams(location.hash.split('?')[1]||'').get('q')||'';const pharms=getPharmaciesWithDistance();shell(`<div class="page-head"><div class="container"><h1>Find your medicine</h1><p>Search sample listings and compare nearby pharmacy options.</p></div></div><main class="content"><div class="container"><div id="locationBannerSlot">${locationWidgetHtml()}</div><div class="panel search-panel-card" style="margin-bottom:20px"><form id="searchForm" class="searchbar-vertical" autocomplete="off"><div class="field search-field-wrap" style="margin:0"><label for="medicineQuery">Medicine name or active ingredient</label><input id="medicineQuery" class="search-input" placeholder="e.g. Paracetamol" value="${escapeAttr(q)}"><div id="medicineSuggestions" class="suggestions-box" role="listbox" aria-label="Medicine suggestions" hidden></div></div><div class="search-btn-row"><button class="btn btn-primary search-submit-btn" type="submit">⌕ Search</button></div></form></div><div class="search-layout"><aside class="panel filters"><h3>Filter results</h3><div class="field"><label>Maximum price (EGP)</label><input id="maxPrice" type="number" min="0" placeholder="Any price"></div><div class="field"><label>Maximum distance</label><select id="maxDistance"><option value="99">Any distance</option><option value="2">Within 2 km</option><option value="3">Within 3 km</option><option value="5">Within 5 km</option></select></div><label class="checkline"><input id="onlyStock" type="checkbox"> In-stock listings only</label><label class="checkline"><input id="showAlternatives" type="checkbox"> Find cheaper alternatives</label><div class="notice" style="margin-top:18px">Alternative matches in this demo are based on the same sample ingredient, strength and dosage form. Similar ingredients do not automatically mean medicines are interchangeable.</div></aside><section><div class="results-top"><h2 id="resultCount">Medicine listings</h2><select id="sortResults"><option value="price">Lowest price</option><option value="distance">Nearest pharmacy</option><option value="name">Medicine name</option></select></div><div id="results" class="result-list"></div><div class="panel" style="margin-top:20px"><div class="panel-head"><h2>Nearby pharmacy map</h2><span class="tag">Illustrative map</span></div><div class="map-placeholder"><span class="map-pin p1">📍</span><span class="map-pin p2">📍</span><span class="map-pin p3">📍</span><div><b>Pharmacy locations preview</b><br><small>Map pins are sample locations, not GPS directions.</small></div></div><div class="meta" style="margin-top:12px" id="mapPharmacyMeta">${pharms.map(p=>`<span>📍 ${escapeHtml(p.name)} · ${p.distance} km</span>`).join('')}</div></div></section></div></div></main>`);function refreshLocationUi(){const slot=document.getElementById('locationBannerSlot');if(slot){slot.innerHTML=locationWidgetHtml();bindLocationWidget(refreshLocationUi)}const updatedPharms=getPharmaciesWithDistance();const meta=document.getElementById('mapPharmacyMeta');if(meta)meta.innerHTML=updatedPharms.map(p=>`<span>📍 ${escapeHtml(p.name)} · ${p.distance} km</span>`).join('');renderResults()}bindLocationWidget(refreshLocationUi);const qInput=document.getElementById('medicineQuery');const sBox=document.getElementById('medicineSuggestions');qInput.addEventListener('input',()=>{renderSearchSuggestions();renderResults()});qInput.addEventListener('focus',()=>{if(qInput.value.trim())renderSearchSuggestions()});sBox.addEventListener('click',e=>{const item=e.target.closest('[data-suggest-name]');if(!item)return;qInput.value=item.dataset.suggestName;sBox.hidden=true;renderResults()});document.addEventListener('click',e=>{if(!e.target.closest('.search-field-wrap'))sBox.hidden=true},{once:false});document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();sBox.hidden=true;renderResults()});['maxPrice','maxDistance','onlyStock','showAlternatives','sortResults'].forEach(id=>document.getElementById(id).addEventListener('input',renderResults));if(q)renderSearchSuggestions();renderResults()}
function renderResults(){const query=normText(document.getElementById('medicineQuery')?.value||'');const rawMax=(document.getElementById('maxPrice')?.value||'').trim();const parsedMax=rawMax===''?Infinity:Number(rawMax);const max=Number.isFinite(parsedMax)&&parsedMax>=0?parsedMax:Infinity;const dist=Number(document.getElementById('maxDistance')?.value||99);const stock=document.getElementById('onlyStock')?.checked;const alt=document.getElementById('showAlternatives')?.checked;const sort=document.getElementById('sortResults')?.value||'price';let list=db.medicines.map(enrichMedicineWithLocation).filter(m=>(!query||normText(`${m.name} ${m.ingredient}`).includes(query))&&m.price<=max&&m.distance<=dist&&(!stock||m.qty>0));if(alt&&list.length){const matchedIds=new Set(list.map(m=>m.id));const altMap=new Map();list.forEach(base=>{db.medicines.map(enrichMedicineWithLocation).forEach(m=>{if(!matchedIds.has(m.id)&&normText(m.ingredient)===normText(base.ingredient)&&normText(m.strength)===normText(base.strength)&&normText(m.form)===normText(base.form)&&m.price<base.price&&m.price<=max&&m.distance<=dist&&m.qty>0){altMap.set(m.id,m)}})});if(altMap.size){const combined=new Map(list.map(m=>[m.id,m]));altMap.forEach((m,id)=>combined.set(id,m));list=[...combined.values()]}else{const cheapest=Math.min(...list.map(m=>m.price));list=list.filter(m=>m.price===cheapest&&m.qty>0)}}list.sort((a,b)=>sort==='distance'?a.distance-b.distance:sort==='name'?a.name.localeCompare(b.name):a.price-b.price);document.getElementById('resultCount').textContent=`${list.length} sample listing${list.length===1?'':'s'} found`;document.getElementById('results').innerHTML=list.length?list.map(m=>`<article class="result-card"><div class="result-art">${medVisual(m)}</div><div><h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}</p><div class="meta"><span>🏪 ${escapeHtml(m.pharmacy)}</span><span>📍 ${m.distance} km</span><span>★ ${m.rating}</span><span>🚚 ${escapeHtml(m.delivery)}</span></div><div class="stock" style="margin-top:8px">${m.qty>0?`${m.qty} units in sample stock`:'Out of stock'}</div></div><div class="result-side"><strong>${money(m.price)}</strong><button class="btn btn-dark btn-small" data-action="details" data-id="${m.id}">View details</button></div></article>`).join(''):'<div class="empty"><div class="emoji">🔎</div><b>No matching sample listings</b><p>Try another medicine name or adjust your filters.</p></div>'}
function detailsPage(id){const rawM=db.medicines.find(x=>x.id===Number(id))||db.medicines[0];const m=enrichMedicineWithLocation(rawM);activeMedicine=m;const matchedPharm=getPharmaciesWithDistance().find(p=>normText(p.name)===normText(m.pharmacy));shell(`<div class="page-head"><div class="container"><h1>Medicine details</h1><p>Review the listing and pharmacy information.</p></div></div><main class="content"><div class="container"><div class="two-col"><div class="panel"><div class="medicine-cover" style="height:220px;border-radius:15px;font-size:75px;overflow:hidden">${medVisual(m)}</div><h2 style="margin-top:20px">${escapeHtml(m.name)}</h2><p style="color:var(--muted)">${escapeHtml(m.description||'Sample medicine listing.')}</p><div class="meta"><span>Ingredient: ${escapeHtml(m.ingredient)}</span><span>Strength: ${escapeHtml(m.strength)}</span><span>Form: ${escapeHtml(m.form)}</span></div><hr class="divider"><div class="price-row"><span>Sample listed price</span><strong>${money(m.price)}</strong></div><p class="meta" style="margin-top:10px">Expiry: ${escapeHtml(m.expiry)} · Sample quantity: ${m.qty}</p><button class="btn btn-primary" style="width:100%;margin-top:15px" data-action="add-cart" data-id="${m.id}" ${m.qty>0?'':'disabled'}>${m.qty>0?'＋ Add to cart':'Out of stock'}</button></div><div class="panel"><h2>Pharmacy information</h2><h3 style="color:var(--navy)">${escapeHtml(m.pharmacy)}</h3><p style="color:var(--muted);font-size:13px">${escapeHtml(matchedPharm?.address||'Sample address, Damanhur')}</p><div class="meta"><span>📍 ${m.distance} km away</span><span>★ ${m.rating} sample rating</span><span>🚚 ${escapeHtml(m.delivery)}</span></div><div class="notice" style="margin-top:20px">This is a front-end demonstration. Availability, price, rating, location and delivery estimates are fictional sample data and must be verified with the pharmacy.</div></div></div><div class="panel" style="margin-top:20px"><h2>Lower-priced listings with matching sample attributes</h2><div class="notice">A matching active ingredient, strength and dosage form does not prove that products are interchangeable. Ask a pharmacist or doctor before changing a medicine.</div>${db.medicines.filter(x=>x.id!==m.id&&normText(x.ingredient)===normText(m.ingredient)&&normText(x.strength)===normText(m.strength)&&normText(x.form)===normText(m.form)&&x.price<m.price).map(x=>`<div class="alt-card"><h4>${escapeHtml(x.name)} · ${money(x.price)}</h4><p style="font-size:12px;color:var(--muted);margin:0 0 7px">${escapeHtml(x.ingredient)} · ${escapeHtml(x.strength)} · ${escapeHtml(x.form)} · ${escapeHtml(x.pharmacy)}</p><span class="savings">Sample price difference: ${money(m.price-x.price)}</span><button class="btn btn-soft btn-small" style="float:right" data-action="details" data-id="${x.id}">View listing</button></div>`).join('')||'<p style="color:var(--muted);font-size:13px;margin-top:15px">No lower-priced matching sample listing found.</p>'}</div></div></main>`)}
function authPage(kind){const pharmacy=kind.startsWith('pharmacy'),signup=kind.endsWith('signup');const title=pharmacy?(signup?'Register your pharmacy':'Pharmacy login'):(signup?'Create your account':'Welcome back');shell(`<main class="auth-wrap"><section class="auth-card"><span class="eyebrow">${pharmacy?'PHARMACY PORTAL':'CUSTOMER ACCOUNT'}</span><h1 style="margin-top:18px">${title}</h1><p>${signup?'Enter your details to create a demo account.':'Log in to continue to your Tiryaq demo account.'}</p><form id="authForm">${signup?`${pharmacy?'<div class="field"><label>Pharmacy name</label><input name="pharmacyName" required placeholder="Your pharmacy name"></div>':'<div class="field"><label>Full name</label><input name="name" required placeholder="Your full name"></div>'}<div class="field"><label>${pharmacy?'Owner full name':'Email address'}</label><input name="${pharmacy?'owner':'email'}" ${pharmacy?'':'type="email"'} required placeholder="${pharmacy?'Owner name':'you@example.com'}"></div>${pharmacy?'<div class="field"><label>Email address</label><input name="email" type="email" required></div>':''}<div class="field"><label>Phone number</label><input name="phone" required placeholder="01xxxxxxxxx"></div>${pharmacy?'<div class="field"><label>Pharmacy address</label><input name="address" required></div><div class="field"><label>License information</label><input name="license" required placeholder="License number (demo)"></div>':'<div class="field"><label>Location / address</label><input name="address" required placeholder="Your address"></div><div class="field"><label for="hasChronicDisease">Do you have a chronic disease?</label><select id="hasChronicDisease" name="hasChronicDisease" required><option value="" disabled selected>Select an option</option><option value="no">No</option><option value="yes">Yes</option></select></div><div class="field" id="chronicDiseaseDetailsField" hidden><label for="chronicDiseaseDetails">Please specify your chronic disease(s)</label><input id="chronicDiseaseDetails" name="chronicDiseaseDetails" placeholder="e.g. Diabetes, Hypertension, Asthma"></div>'}<div class="field"><label>Password</label><input name="password" type="password" required minlength="6"></div>${signup?'<div class="field"><label>Confirm password</label><input name="confirm" type="password" required minlength="6"></div>':''}`:`<div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@example.com"></div><div class="field"><label>Password</label><input name="password" type="password" required></div>`}<button class="btn btn-primary" style="width:100%;margin-top:5px">${signup?'Create account':'Log in'} →</button></form><div class="auth-switch">${signup?'Already have an account?':'New here?'} <a href="#${pharmacy?(signup?'pharmacy-login':'pharmacy-signup'):(signup?'login':'signup')}">${signup?'Log in':'Create account'}</a></div><div class="auth-switch">${pharmacy?'Customer? <a href="#login">Customer login</a>':'Pharmacy owner? <a href="#pharmacy-login">Pharmacy portal</a>'}</div></section></main>`);if(signup&&!pharmacy){const chronicSelect=document.getElementById('hasChronicDisease'),chronicField=document.getElementById('chronicDiseaseDetailsField'),chronicInput=document.getElementById('chronicDiseaseDetails');chronicSelect.addEventListener('change',()=>{const isYes=chronicSelect.value==='yes';chronicField.hidden=!isYes;chronicInput.required=isYes;if(!isYes)chronicInput.value=''})}document.getElementById('authForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),v=Object.fromEntries(f.entries());const email=normText(v.email);const role=pharmacy?'pharmacy':'customer';if(!signup){const existing=db.users.find(u=>normText(u.email)===email&&u.type===role);if(!existing)return toast('No account found with this email. Please sign up first.');if(existing.password&&existing.password!==v.password)return toast('Incorrect password.');setSession(existing);toast('Welcome back!');go(pharmacy?'pharmacy-dashboard':'customer-dashboard');return}if(v.password!==v.confirm)return toast('Passwords do not match.');const hasChronicDisease=!pharmacy?v.hasChronicDisease==='yes':false;const chronicDiseases=hasChronicDisease?(v.chronicDiseaseDetails||'').trim():'';const pharmacyName=(v.pharmacyName||'').trim();let userLocation=null;if(!pharmacy&&v.address){const addrText=v.address.trim();const preset=AREA_PRESETS.find(a=>normText(a.label).includes(normText(addrText))||normText(addrText).includes(normText(a.label.split(',')[0])));userLocation={label:preset?preset.label:addrText,lat:preset?preset.lat:31.0355,lng:preset?preset.lng:30.4690,source:'profile'};localStorage.setItem(LOC_KEY,JSON.stringify(userLocation))}let user={type:role,email:v.email.trim(),password:v.password,name:(v.name||v.owner||pharmacyName).trim(),pharmacyName,phone:(v.phone||'').trim(),address:(v.address||'').trim(),license:(v.license||'').trim(),location:userLocation,hasChronicDisease,chronicDiseases,verified:!pharmacy};db.users=db.users.filter(u=>!(normText(u.email)===email&&u.type===role));db.users.push(user);if(pharmacy&&pharmacyName&&!db.pharmacies.some(p=>normText(p.name)===normText(pharmacyName))){db.pharmacies.push({name:pharmacyName,address:user.address||'Damanhur',distance:1.5,rating:4.5,delivery:'30–45 min'})}save();setSession(user);toast(pharmacy?'Registration submitted. Verification pending.':'Account created.');go(pharmacy?'pharmacy-dashboard':'customer-dashboard')})}
function dashboard(){
  const u=currentUser();
  if(!u){go('login');return;}
  const pharmacy=u.type==='pharmacy';
  if(pharmacy){
    const orders=db.orders.filter(o=>o.pharmacy===u.pharmacyName);
    const ownMedicines=db.medicines.filter(m=>m.pharmacy===u.pharmacyName);
    const low=ownMedicines.filter(m=>m.qty<=5);
    const pending=orders.filter(o=>o.status==='Pending').length;
    shell(`<div class="page-head"><div class="container"><h1>Pharmacy dashboard</h1><p>Welcome, ${escapeHtml(u.pharmacyName||u.name)} · <span class="status warn">Verification pending (demo)</span></p></div></div>
      <main class="content"><div class="container dashboard-layout">
      <aside class="side-nav"><h3>Workspace</h3><a class="active" href="#pharmacy-dashboard">Overview</a><a href="#inventory">Medicine inventory</a><a href="#add-medicine">Add medicine</a><a href="#pharmacy-orders">Orders</a><a href="#pharmacy-profile">Pharmacy profile</a></aside>
      <section><div class="stats">
      <div class="stat"><span>Total medicines</span><strong>${ownMedicines.length}</strong></div>
      <div class="stat"><span>Available</span><strong>${ownMedicines.filter(m=>m.qty>0).length}</strong></div>
      <div class="stat"><span>Low stock</span><strong>${low.length}</strong></div>
      <div class="stat"><span>Pending orders</span><strong>${pending}</strong></div></div>
      ${low.length?`<div class="notice" style="margin-bottom:18px"><strong>Low-stock alert</strong>${low.map(m=>escapeHtml(m.name)).join(', ')} — review your inventory.</div>`:''}
      <div class="panel"><div class="panel-head"><h2>Recent orders</h2><a href="#pharmacy-orders" class="btn btn-soft btn-small">View all</a></div>
      ${orders.length?orders.slice(-5).map(orderRow).join(''):'<div class="empty">No demo orders yet.</div>'}</div></section></div></main>`);
  }else{
    const orders=db.orders.filter(o=>o.email===u.email);
    const inProgress=orders.filter(o=>!['Completed','Rejected'].includes(o.status)).length;
    const healthNote=u.hasChronicDisease?`<div class="notice" style="margin-bottom:18px"><strong>Chronic condition on file:</strong> ${escapeHtml(u.chronicDiseases||'Yes')}</div>`:'';
    const recs=getRecommendedPharmacies();
    const nearest=recs[0];
    const nearbyRecCard=`<div class="panel" style="margin-bottom:18px"><div class="panel-head"><h2>Recommended nearby pharmacy</h2><a href="#search" class="btn btn-soft btn-small">Search &amp; change location</a></div>${nearest?`<p style="color:var(--muted);font-size:13px;margin:0">Closest match: <b style="color:var(--navy)">${escapeHtml(nearest.name)}</b> (${nearest.distance} km · ${escapeHtml(nearest.address)})</p>`:''}</div>`;
    shell(`<div class="page-head"><div class="container"><h1>Your account</h1><p>Welcome back, ${escapeHtml(u.name)}.</p></div></div>
      <main class="content"><div class="container dashboard-layout">
      <aside class="side-nav"><h3>My account</h3><a class="active" href="#customer-dashboard">Overview</a><a href="#search">Find medicine</a><a href="#cart">My cart (${db.cart.length})</a><a href="#orders">Order history</a></aside>
      <section>${healthNote}${nearbyRecCard}<div class="stats"><div class="stat"><span>My orders</span><strong>${orders.length}</strong></div><div class="stat"><span>In progress</span><strong>${inProgress}</strong></div></div>
      <div class="panel"><div class="panel-head"><h2>Recent orders</h2><a href="#orders" class="btn btn-soft btn-small">Order history</a></div>
      ${orders.length?orders.slice(-4).reverse().map(orderRow).join(''):'<div class="empty"><div class="emoji">🧾</div><b>No orders yet</b><p>Your demo orders will appear here.</p><a class="btn btn-primary btn-small" href="#search">Find medicine</a></div>'}</div></section></div></main>`);
  }
}
function canCustomerModifyOrder(o){
  return o && !['Completed','Rejected','Cancelled'].includes(o.status);
}
function restoreOrderStock(o){
  if(!o || !Array.isArray(o.items))return;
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
  return `<div class="cart-row">
    <div>
      <b style="color:var(--navy)">#${escapeHtml(o.id)}</b>
      <div style="font-size:12px;color:var(--muted);margin-top:5px">${o.items.map(i=>escapeHtml(i.name)+' × '+i.qty).join(', ')}</div>
      <small style="color:var(--muted)">${escapeHtml(o.pharmacy)} · ${escapeHtml(o.date)}</small>
      ${o.address?`<div style="font-size:12px;color:var(--muted);margin-top:4px">📍 ${escapeHtml(o.address)}</div>`:''}
    </div>
    <div style="text-align:right">
      <b>${money(o.total)}</b>
      <div style="margin-top:7px"><span class="status ${['Rejected','Cancelled'].includes(o.status)?'gray':o.status==='Pending'?'warn':''}">${escapeHtml(o.status)}</span></div>
      ${modifiable?`<div class="inline-actions" style="justify-content:flex-end;margin-top:10px">
        <button type="button" class="btn btn-soft btn-small" data-action="edit-order" data-order-id="${escapeAttr(o.id)}">Edit order</button>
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
    const fd=new FormData(e.target);
    const v=Object.fromEntries(fd.entries());
    const qtyInputs=[...document.querySelectorAll('.edit-order-qty')];
    const updatedItems=[];
    qtyInputs.forEach(inp=>{
      const idx=Number(inp.dataset.itemIndex);
      const origItem=o.items[idx];
      if(!origItem)return;
      const med=db.medicines.find(m=>Number(m.id)===Number(origItem.id));
      const maxAllowed=Number(origItem.qty||0)+Number(med?.qty||0);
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
      out.push(cur.trim());
      cur='';
    }else{
      cur+=ch;
    }
  }
  out.push(cur.trim());
  return out;
}
function parseBulkMedicinesText(rawText){
  const text=String(rawText||'').replace(/\r\n/g,'\n').trim();
  if(!text)return [];
  const trimmed=text.trim();
  if(trimmed.startsWith('[')||trimmed.startsWith('{')){
    try{
      const parsed=JSON.parse(trimmed);
      const arr=Array.isArray(parsed)?parsed:(Array.isArray(parsed.medicines)?parsed.medicines:[]);
      return arr.filter(x=>x && typeof x==='object').map((x,idx)=>({
        name:String(x.name||x.medicine||x.title||'').trim(),
        ingredient:String(x.ingredient||x.activeIngredient||'General').trim()||'General',
        strength:String(x.strength||x.dosage||'Standard').trim()||'Standard',
        form:String(x.form||x.type||'Tablet').trim()||'Tablet',
        price:Math.max(0.01,Number(x.price)||25),
        qty:Math.max(0,Math.floor(Number(x.qty??x.quantity??x.stock??10)||0)),
        expiry:String(x.expiry||x.expiryDate||'2027-12-31').trim()||'2027-12-31',
        description:String(x.description||x.notes||'Uploaded via pharmacy inventory file.').trim(),
        emoji:String(x.emoji||'💊').trim()||'💊',
        _row:idx+1
      })).filter(m=>m.name);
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

  const results=[];
  dataLines.forEach((line,i)=>{
    const cols=parseDelimitedRow(line,delim);
    const name=(cols[iName>=0?iName:0]||'').trim();
    if(!name)return;
    const ingredient=(cols[iIng>=0?iIng:1]||'').trim()||'General';
    const strength=(cols[iStr>=0?iStr:2]||'').trim()||'Standard';
    const form=(cols[iForm>=0?iForm:3]||'').trim()||'Tablet';
    const rawPrice=cols[iPrice>=0?iPrice:4];
    const price=Math.max(0.01,Number(String(rawPrice||'25').replace(/[^0-9.]/g,''))||25);
    const rawQty=cols[iQty>=0?iQty:5];
    const qty=Math.max(0,Math.floor(Number(String(rawQty||'10').replace(/[^0-9]/g,''))||0));
    const expiry=(cols[iExp>=0?iExp:6]||'').trim()||'2027-12-31';
    const description=(cols[iDesc>=0?iDesc:7]||'').trim()||'Uploaded via pharmacy inventory file.';
    results.push({name,ingredient,strength,form,price,qty,expiry,description,emoji:'💊',_row:i+1});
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
      existing.qty=Number(existing.qty||0)+entry.qty;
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
  const u=currentUser();
  if(!u||u.type!=='pharmacy'){go('pharmacy-login');return}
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
      <div class="field" style="margin-top:14px">
        <label for="bulkInventoryText">Or paste medicine rows (CSV / TSV / JSON)</label>
        <textarea id="bulkInventoryText" rows="4" placeholder="Augmentin 1g, Amoxicillin, 1000 mg, Tablet, 135, 24, 2027-10-15"></textarea>
      </div>
      <div id="bulkPreviewBox" class="bulk-preview-box" hidden></div>
      <div class="inline-actions" style="margin-top:12px">
        <button type="button" class="btn btn-primary btn-small" id="importBulkMedicinesBtn">＋ Add uploaded medicines to inventory</button>
      </div>
    </div>
    <div class="panel-head"><h2>Your medicines (${list.length})</h2><a class="btn btn-primary btn-small" href="#add-medicine">＋ Add medicine</a></div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Medicine</th><th>Price</th><th>Quantity</th><th>Stock status</th><th>Actions</th></tr></thead><tbody>${list.map(m=>`<tr><td><b>${escapeHtml(m.name)}</b><br><small>${escapeHtml(m.ingredient)} · ${escapeHtml(m.strength)} · ${escapeHtml(m.form)}</small></td><td>${money(m.price)}</td><td>${m.qty}</td><td><span class="status ${m.qty<=5?'warn':''}">${m.qty<=5?'Low stock':m.qty?'Available':'Out of stock'}</span></td><td><button class="btn btn-soft btn-small" data-action="edit-medicine" data-id="${m.id}">Edit</button> <button class="btn btn-outline btn-small" data-action="delete-medicine" data-id="${m.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5">No medicines yet. Upload a file or add your first listing.</td></tr>'}</tbody></table></div>
  </div></main>`);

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
    previewBox.innerHTML=`<div style="font-size:12px;font-weight:800;color:var(--navy);margin-bottom:8px">Ready to add/update ${items.length} medicine${items.length===1?'':'s'}:</div>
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

  importBtn.addEventListener('click',()=>{
    const items=parseBulkMedicinesText(textArea.value);
    if(!items.length){
      return toast('Please choose a medicine file or enter valid medicine rows first.');
    }
    const count=importMedicinesToPharmacy(items,u);
    toast(`${count} medicine${count===1?'':'s'} added to ${u.pharmacyName} inventory.`);
    inventory();
  });
}
function addMedicine(id){const u=currentUser();if(!u||u.type!=='pharmacy'){go('pharmacy-login');return}const m=db.medicines.find(x=>x.id===Number(id));const standardTypes=['Tablet','Capsule','Syrup','Cream','Drops','Effervescent tablet','Injection'];const isCustomExisting=Boolean(m?.form&&!standardTypes.includes(m.form));shell(`<div class="page-head"><div class="container"><h1>${m?'Edit medicine':'Add a medicine'}</h1><p>Enter accurate listing details for your pharmacy demo inventory.</p></div></div><main class="content"><div class="container"><form id="medicineForm" class="panel"><input type="hidden" name="id" value="${m?.id||''}"><div class="two-col"><div><div class="field"><label>Medicine name</label><input name="name" required value="${escapeAttr(m?.name||'')}"></div><div class="field"><label>Active ingredient</label><input name="ingredient" required value="${escapeAttr(m?.ingredient||'')}"></div><div class="field"><label>Strength</label><input name="strength" required placeholder="e.g. 500 mg" value="${escapeAttr(m?.strength||'')}"></div><div class="field"><label for="medicineTypeSelect">Dosage form / medicine type</label><select id="medicineTypeSelect" name="form" required>${[...standardTypes,'Other'].map(x=>`<option value="${x}" ${(isCustomExisting&&x==='Other')||m?.form===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field" id="customMedicineTypeField" ${isCustomExisting?'':'hidden'}><label for="customMedicineTypeInput">Enter medicine type manually</label><input id="customMedicineTypeInput" name="customForm" placeholder="e.g. Inhaler, Suppository, Ointment" value="${isCustomExisting?escapeAttr(m.form):''}" ${isCustomExisting?'required':''}></div><div class="field"><label>Short description (optional)</label><textarea name="description" rows="3">${escapeHtml(m?.description||'')}</textarea></div></div><div><div class="upload-zone"><div style="font-size:30px">☁</div><b>Medicine photo</b><p style="font-size:12px">Choose an image for the preview (stored only in this browser session).</p><img id="imagePreview" class="preview" alt="Medicine preview" ${m?.photo?`src="${escapeAttr(m.photo)}" style="display:block"`:''}><input id="medicineImage" type="file" accept="image/*"></div><div class="field" style="margin-top:20px"><label>Price (EGP)</label><input name="price" type="number" min="0.01" step="0.01" required value="${m?.price||''}"></div><div class="field"><label>Available quantity</label><input name="qty" type="number" min="0" required value="${m?.qty??''}"></div><div class="field"><label>Expiry date</label><input name="expiry" type="date" required value="${m?.expiry||''}"></div><div class="notice">Only list medicines that your pharmacy is authorized to supply. This prototype does not validate licenses or medicine authenticity.</div></div></div><button class="btn btn-primary" style="margin-top:20px">Save medicine</button> <a class="btn btn-outline" href="#inventory">Cancel</a></form></div></main>`);const typeSelect=document.getElementById('medicineTypeSelect'),customTypeField=document.getElementById('customMedicineTypeField'),customTypeInput=document.getElementById('customMedicineTypeInput');function toggleCustomMedicineType(){const isOther=typeSelect.value==='Other';customTypeField.hidden=!isOther;customTypeInput.required=isOther;if(!isOther)customTypeInput.value=''}typeSelect.addEventListener('change',toggleCustomMedicineType);toggleCustomMedicineType();let photo=m?.photo||'';document.getElementById('medicineImage').addEventListener('change',e=>{const file=e.target.files[0];if(file){const r=new FileReader();r.onload=()=>{photo=r.result;const p=document.getElementById('imagePreview');p.src=photo;p.style.display='block'};r.readAsDataURL(file)}});document.getElementById('medicineForm').addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target).entries()),id=Number(v.id);const resolvedForm=v.form==='Other'?(v.customForm||'').trim():v.form;if(!resolvedForm)return toast('Please enter the medicine type manually.');const pharm=db.pharmacies.find(p=>normText(p.name)===normText(u.pharmacyName));const item={id:id||Date.now(),name:v.name.trim(),ingredient:v.ingredient.trim(),strength:v.strength.trim(),form:resolvedForm,price:Number(v.price),qty:Number(v.qty),expiry:v.expiry,description:v.description,photo,pharmacy:u.pharmacyName,distance:pharm?.distance??1.5,rating:pharm?.rating??4.5,delivery:pharm?.delivery??'30–45 min',emoji:'💊'};if(id)db.medicines=db.medicines.map(x=>x.id===id?item:x);else db.medicines.push(item);save();toast('Medicine listing saved.');go('inventory')})}
function pharmacyOrders(){const u=currentUser();if(!u||u.type!=='pharmacy'){go('pharmacy-login');return}const orders=db.orders.filter(o=>o.pharmacy===u.pharmacyName);shell(`<div class="page-head"><div class="container"><h1>Pharmacy orders</h1><p>Review incoming demo orders and update their status.</p></div></div><main class="content"><div class="container"><div class="panel"><h2>Incoming orders</h2>${orders.length?orders.map(o=>`<div class="cart-row"><div><b>#${escapeHtml(o.id)} · ${escapeHtml(o.customer)}</b><p style="font-size:12px;color:var(--muted);margin:5px 0">${o.items.map(i=>escapeHtml(i.name)+' × '+i.qty).join(', ')} · ${escapeHtml(o.phone)}</p><small>${escapeHtml(o.deliveryType)} · ${escapeHtml(o.address)}</small><div style="margin-top:6px"><b>${money(o.total)}</b></div></div><div style="text-align:right"><span class="status">${escapeHtml(o.status)}</span><div style="margin-top:9px"><select class="status-select" data-order="${escapeAttr(o.id)}" style="padding:8px;border:1px solid var(--line);border-radius:8px">${['Pending','Accepted','Preparing','Ready','Completed','Rejected'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></div></div></div>`).join(''):'<div class="empty">No incoming demo orders yet.</div>'}</div></div></main>`);document.querySelectorAll('.status-select').forEach(s=>s.addEventListener('change',()=>{const o=db.orders.find(x=>x.id===s.dataset.order);if(o){o.status=s.value;save();toast('Order status updated.')}}))}
function cartPage(){const u=currentUser();if(!u){go('login');return}shell(`<div class="page-head"><div class="container"><h1>Your cart</h1><p>Review your demo order before checkout.</p></div></div><main class="content"><div class="container two-col"><section class="panel"><h2>Cart items</h2><div id="cartItems">${db.cart.length?db.cart.map((item,i)=>`<div class="cart-row"><div><b>${escapeHtml(item.name)}</b><div style="font-size:12px;color:var(--muted)">${escapeHtml(item.pharmacy)} · ${money(item.price)}</div></div><div><input class="qty cart-qty" type="number" min="1" max="${item.qtyAvailable}" value="${item.qty}" data-index="${i}"> <button class="btn btn-outline btn-small" data-action="remove-cart" data-index="${i}">Remove</button></div></div>`).join(''):'<div class="empty">Your cart is empty. <a href="#search">Find medicine</a></div>'}</div></section><section class="panel"><h2>Order summary</h2><div class="price-row"><span>Subtotal</span><strong>${money(db.cart.reduce((s,x)=>s+x.price*x.qty,0))}</strong></div><hr class="divider"><form id="checkoutForm">
  <div class="field"><label>Phone number</label><input name="phone" type="tel" required value="${escapeAttr(u.phone||'')}" placeholder="Your contact number"></div>
  <div class="field"><label>How would you like to receive your order?</label><select name="deliveryType" id="deliveryType"><option value="Delivery">Deliver to my address</option><option value="Pickup">Pick up from the pharmacy</option></select></div>
  <section class="delivery-location-box" id="deliveryLocationFields">
    <div class="delivery-location-heading"><span class="delivery-location-icon">📍</span><div><h3>Where should we deliver your order?</h3><p>Enter the destination so the pharmacy knows where to send it.</p></div></div>
    <div class="field"><label for="deliveryAddress">Street address</label><input id="deliveryAddress" name="address" required value="${escapeAttr(u.address||'')}" placeholder="Street name, building number"></div>
    <div class="two-col delivery-fields">
      <div class="field"><label for="deliveryArea">Area / district</label><input id="deliveryArea" name="area" required placeholder="e.g. Damanhur, Beheira"></div>
      <div class="field"><label for="deliveryBuilding">Apartment / floor (optional)</label><input id="deliveryBuilding" name="building" placeholder="Apartment, floor, or unit"></div>
    </div>
    <div class="field"><label for="deliveryLandmark">Nearest landmark (optional)</label><input id="deliveryLandmark" name="landmark" placeholder="A nearby shop, school, or landmark"></div>
    <div class="field"><label for="deliveryNotes">Delivery instructions (optional)</label><textarea id="deliveryNotes" name="notes" rows="2" placeholder="Any helpful directions for the delivery person"></textarea></div>
  </section>
  <div class="field"><label>Payment method</label><select name="payment"><option>Cash on Delivery</option><option>Pay at Pharmacy</option></select></div>
  <button class="btn btn-primary" style="width:100%" ${db.cart.length?'':'disabled'}>Confirm demo order</button>
</form><p style="font-size:11px;color:var(--muted);margin:14px 0 0">No real payment or pharmacy notification occurs.</p></section></div></main>`);document.querySelectorAll('.cart-qty').forEach(el=>el.addEventListener('change',()=>{const item=db.cart[Number(el.dataset.index)];item.qty=Math.max(1,Math.min(item.qtyAvailable,Number(el.value)||1));save();cartPage()}));const deliveryTypeSelect=document.getElementById('deliveryType');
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
    if(!db.cart.length)return;
    const v=Object.fromEntries(new FormData(e.target).entries());
    const address=v.deliveryType==='Delivery'
      ? [v.address,v.area,v.building&&`Building/apartment: ${v.building}`,v.landmark&&`Landmark: ${v.landmark}`,v.notes&&`Instructions: ${v.notes}`].filter(Boolean).join(', ')
      : 'Customer will collect the order at the pharmacy.';
    const groups=new Map();
    db.cart.forEach(item=>{
      const key=item.pharmacy||'Pharmacy';
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push({...item});
      const med=db.medicines.find(m=>m.id===item.id);
      if(med)med.qty=Math.max(0,med.qty-item.qty);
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
function confirmation(){const ids=(location.hash.split('?')[1]||'').split(',').filter(Boolean);const orders=ids.length?db.orders.filter(x=>ids.includes(x.id)):(db.orders.length?[db.orders[db.orders.length-1]]:[]);shell(`<main class="auth-wrap"><div class="auth-card" style="text-align:center"><div style="font-size:52px">✓</div><span class="eyebrow">ORDER PLACED IN DEMO</span><h1 style="margin-top:18px">Thank you!</h1><p>Your simulated ${orders.length>1?'orders have':'order has'} been created successfully.</p>${orders.map(o=>`<div class="success-note" style="margin-top:14px"><b>Order number</b><br>${escapeHtml(o.id)}</div><div style="text-align:left;margin:16px 0"><p><b>Pharmacy:</b> ${escapeHtml(o.pharmacy)}</p><p><b>Receive by:</b> ${escapeHtml(o.deliveryType||'Delivery')}</p><p><b>Delivery destination:</b> ${escapeHtml(o.address||'Pickup at pharmacy')}</p><p><b>Contact:</b> ${escapeHtml(o.phone||'—')}</p><p><b>Items:</b> ${o.items.map(i=>escapeHtml(i.name)+' × '+i.qty).join(', ')}</p><p><b>Total:</b> ${money(o.total)}</p><p><b>Status:</b> <span class="status ${['Rejected','Cancelled'].includes(o.status)?'gray':o.status==='Pending'?'warn':''}">${escapeHtml(o.status)}</span></p></div>${canCustomerModifyOrder(o)?`<div class="inline-actions" style="justify-content:center;margin-bottom:14px"><button type="button" class="btn btn-soft btn-small" data-action="edit-order" data-order-id="${escapeAttr(o.id)}">Edit order</button><button type="button" class="btn btn-outline btn-small" data-action="cancel-order" data-order-id="${escapeAttr(o.id)}">Cancel order</button></div>`:''}`).join('<hr class="divider">')}<a class="btn btn-primary" href="#orders">View order history</a></div></main>`)}
function ordersPage(){
  const u=currentUser();
  if(!u){go('login');return;}
  const list=db.orders.filter(o=>o.email===u.email).reverse();
  const content=list.length
    ? list.map(orderRow).join('')
    : `<div class="empty"><div class="emoji">📦</div><b>No orders to show</b><p>Your order history will appear here.</p><a href="#search" class="btn btn-primary btn-small">Find medicine</a></div>`;
  shell(`<div class="page-head"><div class="container"><h1>Order history</h1><p>Track your previous demo orders.</p></div></div><main class="content"><div class="container"><div class="panel">${content}</div></div></main>`);
}
function profilePage(){const u=currentUser();if(!u||u.type!=='pharmacy'){go('pharmacy-login');return}shell(`<div class="page-head"><div class="container"><h1>Pharmacy profile</h1><p>Profile details and verification state.</p></div></div><main class="content"><div class="container"><div class="panel"><h2>${escapeHtml(u.pharmacyName)}</h2><p>${escapeHtml(u.name)} · ${escapeHtml(u.email)}</p><p>${escapeHtml(u.phone)} · ${escapeHtml(u.address)}</p><span class="status warn">Verification pending</span><p style="font-size:12px;color:var(--muted);margin-top:15px">In a real service, pharmacy licenses and ownership would need manual verification before listings become public.</p></div></div></main>`)}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function escapeAttr(s=''){return escapeHtml(s)}
function bindCommon(){document.getElementById('menuToggle')?.addEventListener('click',()=>document.getElementById('navLinks').classList.toggle('open'))}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();const h=g.dataset.go.replace(/^#/, '');go(h);render();return}const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;if(a==='details')go('details?'+id);if(a==='add-cart'){const m=db.medicines.find(x=>x.id===Number(id));if(!m||m.qty<=0)return toast('This medicine is currently out of stock.');const found=db.cart.find(x=>x.id===m.id);if(found)found.qty=Math.min(found.qty+1,m.qty);else db.cart.push({...m,qty:1,qtyAvailable:m.qty});save();toast(`${m.name} added to your order cart.`,{actionHref:'#cart',actionLabel:'Go to Cart'});}if(a==='remove-cart'){db.cart.splice(Number(b.dataset.index),1);save();cartPage()}if(a==='delete-medicine'){db.medicines=db.medicines.filter(x=>x.id!==Number(id));save();toast('Medicine listing deleted.');inventory()}if(a==='edit-medicine')go('add-medicine?'+id);if(a==='edit-order'){const oid=b.dataset.orderId;go('edit-order?'+encodeURIComponent(oid));render();return}if(a==='cancel-order'){const oid=b.dataset.orderId;const u=currentUser();const ord=db.orders.find(x=>x.id===oid && (!u || normText(x.email)===normText(u.email)));if(!ord)return toast('Order not found.');if(!canCustomerModifyOrder(ord))return toast('This order can no longer be cancelled.');ord.status='Cancelled';restoreOrderStock(ord);save();toast('Order cancelled and stock restored.');render();return}if(a==='logout'){localStorage.removeItem('tiryaqSession');toast('Logged out.');go('home')}});
function render(){route=location.hash.slice(1)||'home';const [page,param]=route.split('?');if(page==='home')home();else if(page==='search')searchPage();else if(page==='details')detailsPage(param);else if(['login','signup','pharmacy-login','pharmacy-signup'].includes(page))authPage(page);else if(['customer-dashboard','pharmacy-dashboard'].includes(page))dashboard();else if(page==='inventory')inventory();else if(page==='add-medicine')addMedicine(param);else if(page==='pharmacy-orders')pharmacyOrders();else if(page==='pharmacy-profile')profilePage();else if(page==='cart')cartPage();else if(page==='orders')ordersPage();else if(page==='edit-order')editOrderPage(decodeURIComponent(param||''));else if(page==='order-confirmation')confirmation();else home();window.scrollTo(0,0)}
window.addEventListener('hashchange',render);render();
