window.BB_START=function(){
"use strict";
var RAW=(window.BB_SAMPLE_LISTINGS||[]);
var ASOF=window.BB_AS_OF||new Date();var ASOF_TXT=ASOF.toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
var AGENT_NAME="Ricky James";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function money(n){return "$"+Math.round(n).toLocaleString("en-US")}
function short(n){if(n>=1e6){var m=n/1e6;return "$"+(m>=10?m.toFixed(0):m.toFixed(2).replace(/0$/,"").replace(/\.0$/,""))+"M"}return "$"+Math.round(n/1000)+"K"}
function ms(n){return n>=1e6?'$'+(n/1e6).toFixed(2)+'M':'$'+Math.round(n/1000)+'K'}
function num(n){return (n==null||isNaN(n))?"n/a":Math.round(n).toLocaleString("en-US")}
function median(a){if(!a.length)return 0;a=a.slice().sort(function(x,y){return x-y});var m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2}
function mean(a){return a.length?a.reduce(function(s,x){return s+x},0)/a.length:0}
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
function dayDiff(iso){return iso?Math.round((new Date()-new Date(iso))/864e5):9999}
function fdate(iso){if(!iso)return "n/a";var d=new Date(String(iso).slice(0,10)+"T12:00:00");return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return mem[k]!==undefined?mem[k]:d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){mem[k]=v}}};var mem={};
/* normalize */
function norm(r){var sold=r.StandardStatus==="Closed";var p=sold?r.ClosePrice:r.ListPrice;
 return Object.assign({},r,{id:r.ListingKey,sold:sold,pend:(r.StandardStatus==="Pending"||r.StandardStatus==="Active Under Contract"),shown:p,ppsf:r.LivingArea?p/r.LivingArea:0,addr:r.UnparsedAddress+", "+r.City+", CA "+r.PostalCode,
  closeAge:sold?dayDiff(r.CloseDate):null,reduced:r.OriginalListPrice>r.ListPrice})}
var L=RAW.map(norm);
var byId={};L.forEach(function(l){byId[l.id]=l});
var soldReady=!!window.BB_SOLD_READY;
window.BB_ADD=function(rows){rows.forEach(function(r){var l=norm(r);if(!byId[l.id]){L.push(l);byId[l.id]=l}});soldReady=true;try{render(false)}catch(e){}};
/* photos */
var WALLS=["#f0e6d2","#dfe8ef","#e8d9c8","#efe9f4","#e4ecd8","#f3dfd0","#d9e3e0","#f2efe6"];
var ROOFS=["#4a3f3a","#3b4a55","#5b4636","#2f3a2e","#52483f"];
function svgWrap(inner,sky,note){return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 560'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='"+sky[0]+"'/><stop offset='1' stop-color='"+sky[1]+"'/></linearGradient></defs><rect width='800' height='560' fill='url(#g)'/>"+inner+"<text x='786' y='546' text-anchor='end' font-family='Arial' font-size='15' font-weight='700' fill='#000' opacity='.35'>"+(note||"No photo yet")+"</text></svg>"}
function win(x,y,w,h){return "<rect x='"+x+"' y='"+y+"' width='"+w+"' height='"+h+"' fill='#9fd0ee' stroke='#fff' stroke-width='5'/><line x1='"+(x+w/2)+"' y1='"+y+"' x2='"+(x+w/2)+"' y2='"+(y+h)+"' stroke='#fff' stroke-width='3'/>"}
function tree(x,y,s){return "<rect x='"+(x-6*s)+"' y='"+y+"' width='"+(12*s)+"' height='"+(60*s)+"' fill='#6b4f33'/><circle cx='"+x+"' cy='"+(y-6*s)+"' r='"+(48*s)+"' fill='#5f8f4a'/><circle cx='"+(x-26*s)+"' cy='"+(y+10*s)+"' r='"+(32*s)+"' fill='#6fa055'/>"}
var photoCache={};
function scene(l,k){if(l.Photos&&l.Photos[k])return l.Photos[k];if(k===0&&l.Photo)return l.Photo;var key=l.id+k;if(photoCache[key])return photoCache[key];var h=hash(l.id),w=WALLS[h%WALLS.length],ro=ROOFS[(h>>3)%ROOFS.length],t=l.PropertySubType,tints=[["#8fd0ff","#eaf6ff"],["#ffd9a8","#fff3df"],["#b7c9ff","#eef1ff"],["#9ee0d2","#eefaf6"],["#8fd0ff","#f4fbff"]],sky=tints[(h+k)%tints.length],door=(h%3===0)?"#95FF00":"#7a4b2a",inner="";
 if(k===0||t==="Land"||t==="Commercial"){
  inner+="<circle cx='"+(90+(h%500))+"' cy='90' r='42' fill='#fff7c8' opacity='.9'/>";
  if(t==="Land"){inner+="<path d='M0 360 Q160 250 330 330 T800 300 L800 560 L0 560Z' fill='#c8b98a'/><path d='M0 420 Q220 340 460 400 T800 380 L800 560 L0 560Z' fill='#a9a06a'/>";for(var i=0;i<9;i++)inner+="<rect x='"+(80+i*78)+"' y='"+(430+(i%2)*12)+"' width='7' height='46' fill='#6b4f33'/>";inner+="<line x1='80' y1='452' x2='704' y2='452' stroke='#6b4f33' stroke-width='3'/><rect x='540' y='350' width='8' height='60' fill='#e5322d'/>"}
  else if(t==="Commercial"){inner+="<rect x='0' y='440' width='800' height='120' fill='#9a9d94'/><rect x='90' y='230' width='620' height='210' fill='"+w+"' stroke='#55584f' stroke-width='3'/><rect x='90' y='230' width='620' height='46' fill='#14160f'/><text x='400' y='262' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='30' fill='#95FF00' letter-spacing='3'>PHOTO COMING SOON</text>";for(var j=0;j<4;j++)inner+="<rect x='"+(130+j*150)+"' y='340' width='100' height='100' fill='#7c8077'/><line x1='"+(130+j*150)+"' y1='360' x2='"+(230+j*150)+"' y2='360' stroke='#5f625a' stroke-width='3'/><line x1='"+(130+j*150)+"' y1='380' x2='"+(230+j*150)+"' y2='380' stroke='#5f625a' stroke-width='3'/>";inner+="<rect x='110' y='290' width='580' height='28' fill='#9fd0ee' stroke='#fff' stroke-width='4'/>"}
  else{inner+="<rect x='0' y='440' width='800' height='120' fill='#8fb36a'/><rect x='0' y='500' width='800' height='60' fill='#9a9d94'/>";
   if(t==="Condo"||t==="Townhouse"){var fl=t==="Condo"?4:3;inner+="<rect x='170' y='"+(440-fl*72)+"' width='460' height='"+(fl*72)+"' fill='"+w+"' stroke='#6b6d63' stroke-width='3'/>";for(var f=0;f<fl;f++)for(var c=0;c<4;c++){if(f===fl-1&&(c===1||c===2))continue;inner+=win(200+c*105,460-fl*72+f*72,70,46);inner+="<rect x='"+(190+c*105)+"' y='"+(508-fl*72+f*72)+"' width='90' height='8' fill='#8c8f85'/>"}inner+="<rect x='170' y='"+(430-fl*72)+"' width='460' height='14' fill='"+ro+"'/><rect x='365' y='380' width='70' height='60' fill='"+door+"'/>"}
   else if(t==="Manufactured Home"){inner+="<rect x='140' y='320' width='520' height='110' fill='"+w+"' stroke='#6b6d63' stroke-width='3'/><polygon points='125,322 675,322 640,286 160,286' fill='"+ro+"'/><rect x='140' y='425' width='520' height='22' fill='#7d7f76'/>"+win(190,350,80,56)+win(300,350,80,56)+win(520,350,80,56)+"<rect x='420' y='350' width='60' height='78' fill='"+door+"'/><rect x='400' y='428' width='100' height='14' fill='#c9b79c'/>"}
   else if(t==="Multi-Family"){inner+="<rect x='100' y='240' width='600' height='200' fill='"+w+"' stroke='#6b6d63' stroke-width='3'/><polygon points='86,244 714,244 660,190 140,190' fill='"+ro+"'/>";for(var d=0;d<4;d++){inner+=win(130+d*145,270,70,50)+"<rect x='"+(150+d*145)+"' y='360' width='46' height='80' fill='"+(d%2?door:"#7a4b2a")+"'/>"}}
   else{inner+="<rect x='160' y='290' width='360' height='150' fill='"+w+"' stroke='#6b6d63' stroke-width='3'/><rect x='520' y='330' width='150' height='110' fill='"+w+"' stroke='#6b6d63' stroke-width='3'/><polygon points='142,294 538,294 458,222 222,222' fill='"+ro+"'/><polygon points='510,334 680,334 650,292 540,292' fill='"+ro+"'/><rect x='545' y='372' width='100' height='68' fill='#e7e9de' stroke='#8c8f85' stroke-width='3'/>"+win(190,330,70,60)+win(280,330,70,60)+"<rect x='390' y='344' width='56' height='96' fill='"+door+"'/>"+tree(110,360,1)+tree(720,380,.8)}
  }
  return photoCache[key]=url(svgWrap(inner,sky))}
 if(k===1){inner="<rect y='380' width='800' height='180' fill='#c9b79c'/><rect width='800' height='380' fill='"+w+"'/>"+win(520,90,220,190)+"<rect x='90' y='290' width='340' height='110' fill='#5b6b7a'/><rect x='90' y='250' width='340' height='60' fill='#6d7e8e'/><rect x='60' y='320' width='40' height='90' fill='#5b6b7a'/><rect x='420' y='320' width='40' height='90' fill='#5b6b7a'/><ellipse cx='400' cy='470' rx='260' ry='44' fill='#e7e1d2'/><rect x='560' y='320' width='160' height='20' fill='#7a4b2a'/>"}
 else if(k===2){inner="<rect width='800' height='560' fill='"+w+"'/><rect y='400' width='800' height='160' fill='#c9b79c'/><rect x='40' y='80' width='720' height='110' fill='#fff'/><rect x='40' y='200' width='720' height='140' fill='#d9dccf'/><rect x='40' y='200' width='720' height='22' fill='#8c8f85'/><rect x='170' y='360' width='460' height='90' fill='#14160f'/><rect x='150' y='350' width='500' height='20' fill='#e7e9de'/><circle cx='260' cy='60' r='24' fill='#95FF00'/><circle cx='400' cy='60' r='24' fill='#95FF00'/><circle cx='540' cy='60' r='24' fill='#95FF00'/>"}
 else if(k===3){inner="<rect width='800' height='560' fill='#e6efef'/><rect y='420' width='800' height='140' fill='#bfc9c9'/><rect x='80' y='90' width='260' height='200' fill='#fff' stroke='#8c8f85' stroke-width='6'/><rect x='95' y='105' width='230' height='170' fill='#cfe7f5'/><rect x='430' y='300' width='290' height='120' rx='30' fill='#fff' stroke='#b4bbbb' stroke-width='5'/><rect x='430' y='280' width='290' height='34' rx='16' fill='#f5f5f5' stroke='#b4bbbb' stroke-width='4'/><rect x='110' y='310' width='230' height='90' fill='#d9dccf'/><circle cx='225' cy='300' r='26' fill='#fff' stroke='#8c8f85' stroke-width='5'/>"}
 else{inner="<rect y='360' width='800' height='200' fill='#8fb36a'/><ellipse cx='400' cy='470' rx='250' ry='62' fill='#7cc4e8'/><ellipse cx='400' cy='470' rx='250' ry='62' fill='none' stroke='#e7e9de' stroke-width='8'/><rect x='0' y='300' width='800' height='80' fill='#e7d8c0'/>"+tree(90,300,1.1)+tree(710,310,1)+"<rect x='590' y='400' width='150' height='16' fill='#c9b79c'/>"}
 return photoCache[key]=url(svgWrap(inner,sky))}
function url(s){return "data:image/svg+xml;utf8,"+encodeURIComponent(s).replace(/'/g,"%27")}
/* state */
var S={q:"",status:"sale",pmin:0,pmax:0,beds:0,baths:0,types:[],sqft:0,lot:0,year:0,hoa:0,gar:0,oh:false,red:false,dom:0,sort:"new",page:1,favOnly:false,byMap:false};
var favs=store.get("bb_favs",[]);var saves=store.get("bb_saves",[]);
var map,layer,markers={},mapReady=false,moving=false;
var PR=[100000,200000,300000,400000,500000,600000,700000,800000,900000,1000000,1250000,1500000,2000000,3000000,5000000,10000000];
function opts(sel,list,fmt,any){sel.innerHTML="<option value='0'>"+any+"</option>"+list.map(function(v){return "<option value='"+v+"'>"+fmt(v)+"</option>"}).join("")}
function matchQ(l){if(!S.q.trim())return true;var terms=S.q.toLowerCase().split(/[,;]+/).map(function(s){return s.trim()}).filter(Boolean);var hay=(l.UnparsedAddress+" "+l.City+" "+l.PostalCode+" "+l.ListingId+" ca").toLowerCase();var cty=(l.County||"").toLowerCase()+" county";return terms.some(function(t){return t==="ca"||(/ county$/.test(t)?t===cty:hay.indexOf(t)>-1)})}
function pass(l,ignoreStatus){
 if(!ignoreStatus){if(S.status==="sale"&&(l.sold||l.pend))return false;if(S.status==="pend"&&!l.pend)return false;if(S.status==="sold"&&!l.sold)return false}
 if(!matchQ(l))return false;var p=l.shown;if(S.pmin&&p<S.pmin)return false;if(S.pmax&&p>S.pmax)return false;
 if(S.beds&&l.BedroomsTotal<S.beds)return false;if(S.baths&&l.BathroomsTotalInteger<S.baths)return false;
 if(S.types.length&&S.types.indexOf(l.PropertySubType)<0)return false;
 if(S.sqft&&l.LivingArea<S.sqft)return false;if(S.lot&&l.LotSizeSquareFeet<S.lot)return false;if(S.year&&(!l.YearBuilt||l.YearBuilt<S.year))return false;
 if(S.hoa&&l.AssociationFee>S.hoa)return false;if(S.gar&&l.GarageSpaces<S.gar)return false;if(S.oh&&!l.OpenHouse)return false;if(S.red&&!l.reduced)return false;
 if(S.dom&&!l.sold&&l.DaysOnMarket>S.dom)return false;
 if(S.favOnly&&favs.indexOf(l.id)<0)return false;
 return true}
function results(){var r=L.filter(function(l){return pass(l)});
 if(S.byMap&&mapReady){var b=map.getBounds();r=r.filter(function(l){return l.Latitude!=null&&b.contains([l.Latitude,l.Longitude])})}
 var s=S.sort;r.sort(function(a,b){if(s==="new")return a.sold||b.sold?(a.sold-b.sold||(a.closeAge-b.closeAge)):a.DaysOnMarket-b.DaysOnMarket;if(s==="lo")return a.shown-b.shown;if(s==="hi")return b.shown-a.shown;if(s==="ppsf")return a.ppsf-b.ppsf;if(s==="bed")return b.BedroomsTotal-a.BedroomsTotal;if(s==="sq")return b.LivingArea-a.LivingArea;return 0});return r}
function statusBadge(l,inl){var st=inl?" style='position:static;display:inline-block'":"";if(l.sold)return "<span class='bdg sold'"+st+">Sold "+esc(fdate(l.CloseDate))+"</span>";if(l.pend)return "<span class='bdg pend'"+st+">"+(l.StandardStatus==="Pending"?"Pending":"Under contract")+"</span>";if(l.StandardStatus==="Coming Soon")return "<span class='bdg pend'"+st+">Coming soon</span>";return "<span class='bdg'"+st+">For sale</span>"}
function facts(l){var a=[];if(l.PropertySubType==="Land"){a.push("<span>"+(l.LotSizeSquareFeet/43560).toFixed(2)+" acres</span>")}else if(l.PropertySubType==="Commercial"){a.push("<span>"+num(l.LivingArea)+" sq ft</span>");a.push("<span>"+(l.LotSizeSquareFeet/43560).toFixed(2)+" ac lot</span>")}else{a.push("<span>"+l.BedroomsTotal+" bd</span>");a.push("<span>"+l.BathroomsTotalInteger+" ba</span>");a.push("<span>"+num(l.LivingArea)+" sq ft</span>")}return a.join("")}
function attr(l){return "<div class='attr'><b>Listing Agent:</b> "+esc(l.ListAgentFullName)+"<br><b>Listing Broker:</b> "+esc(l.ListOfficeName)+"</div>"}
function card(l){var f=favs.indexOf(l.id)>-1;
 return "<article class='lc' data-id='"+l.id+"' tabindex='0' aria-label='"+esc(l.addr)+"'><div class='ph'><img loading='lazy' alt='' src='"+scene(l,0)+"'>"+statusBadge(l)+(l.OpenHouse?"<span class='bdg2'>Open "+esc(l.OpenHouse.split(" ").slice(0,2).join(" "))+"</span>":(l.reduced&&!l.sold?"<span class='bdg2'>Price reduced</span>":""))+"<button class='heart"+(f?" on":"")+"' data-fav='"+l.id+"' aria-label='Save this home' aria-pressed='"+f+"'><svg viewBox='0 0 24 24'><path d='M12 21s-7.5-4.6-9.5-9.2C1.2 8.4 3 5 6.3 5c2 0 3.4 1.1 4.2 2.4h3C14.3 6.1 15.7 5 17.7 5 21 5 22.8 8.4 21.5 11.8 19.500 16.400 12 21 12 21z'/></svg></button></div><div class='tx'><div class='price'>"+money(l.shown)+(l.sold?"<small>sold</small>":"")+"</div><div class='facts'>"+facts(l)+"</div>"+attr(l)+"<div class='addr' style='margin-top:8px'>"+esc(l.UnparsedAddress)+", "+esc(l.City)+", CA "+esc(l.PostalCode)+"</div></div></article>"}
function render(fit){var r=results(),el=$("#cards"),n=S.page*24;
 $("#cnt").textContent=(!soldReady&&(S.status==="sold"||S.status==="all"))?"Loading sold homes...":num(r.length)+" "+(r.length===1?"home":"homes");
 el.innerHTML=r.length?r.slice(0,n).map(card).join(""):"<div class='empty' style='grid-column:1/-1'>No homes match yet. Try widening the price or removing a filter.</div>";
 $("#loadmore").style.display=r.length>n?"block":"none";
 stats();pins(r,fit);bindCards();}
function bindCards(){$$(".lc",$("#cards")).forEach(function(c){c.addEventListener("click",function(e){if(e.target.closest("[data-fav]"))return;openD(c.dataset.id)});c.addEventListener("keydown",function(e){if(e.key==="Enter")openD(c.dataset.id)});c.addEventListener("mouseenter",function(){hot(c.dataset.id,true)});c.addEventListener("mouseleave",function(){hot(c.dataset.id,false)})});
 $$("[data-fav]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();toggleFav(b.dataset.fav)})})}
function toggleFav(id){var i=favs.indexOf(id);if(i>-1)favs.splice(i,1);else favs.push(id);store.set("bb_favs",favs);$("#favn").textContent=favs.length;$$("[data-fav='"+id+"']").forEach(function(b){b.classList.toggle("on",i<0);b.setAttribute("aria-pressed",i<0)});toast(i<0?"Saved to your list":"Removed from your list");if(S.favOnly)render()}
function toast(t){var e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display="none"},1800)}
/* map */
function initMap(){if(typeof L==="undefined"||!window.L.map)return;}
var LL=window.L;
function pins(r,fit){if(!mapReady)return;layer.clearLayers();markers={};var ms=[];r.forEach(function(l){if(l.Latitude==null||l.Longitude==null)return;var cls="pin"+(l.sold?" sold":l.pend?" pend":"");var m=LL.marker([l.Latitude,l.Longitude],{icon:LL.divIcon({className:"",html:"<span class='pin "+(l.sold?"sold":l.pend?"pend":"")+"' id='pin-"+l.id+"'>"+short(l.shown)+"</span>",iconSize:[0,0]})});m.on("click",function(){openD(l.id)});m.on("mouseover",function(){hotCard(l.id,true)});m.on("mouseout",function(){hotCard(l.id,false)});ms.push(m);markers[l.id]=m});layer.addLayers(ms);
 if(fit!==false&&!S.byMap&&r.length){var pts=r.filter(function(l){return l.Latitude!=null&&l.Longitude!=null}).map(function(l){return [l.Latitude,l.Longitude]});if(!pts.length)return;var b=LL.latLngBounds(pts);moving=true;map.fitBounds(b,{padding:[40,40],maxZoom:13});setTimeout(function(){moving=false},400)}}
function hot(id,on){var p=document.getElementById("pin-"+id);if(p)p.classList.toggle("hot",on)}
function hotCard(id,on){var c=$(".lc[data-id='"+id+"']",$("#cards"));if(c)c.classList.toggle("hot",on)}
/* market snapshot */
function stats(){
 var base=L.filter(function(l){return pass(l,true)&&!S.favOnly||false});
 var act=base.filter(function(l){return !l.sold&&!l.pend}),sold=base.filter(function(l){return l.sold&&l.closeAge<=90}),pend=base.filter(function(l){return l.pend});
 var area=(S.q.trim()||"San Diego and Riverside counties");
 var mp=median(act.map(function(l){return l.shown})),ms2=median(sold.map(function(l){return l.shown})),ppa=median(act.filter(function(l){return l.ppsf}).map(function(l){return l.ppsf})),pps=median(sold.filter(function(l){return l.ppsf}).map(function(l){return l.ppsf}));
 var ratio=mean(sold.map(function(l){return l.ClosePrice/l.OriginalListPrice}))*100;var ratio2=mean(sold.map(function(l){return l.ClosePrice/l.ListPrice}))*100;
 var dom=mean(sold.map(function(l){return l.DaysOnMarket}));var mos=sold.length?(act.length/(sold.length/3)):0;
 $("#snapsum").textContent=sold.length||act.length?(ms2?"Median sold "+ms(ms2)+"  ·  "+Math.round(dom)+" days to sell  ·  "+num(sold.length)+" sold":""):"Not enough homes";
 var months=[];for(var i=2;i>=0;i--){var lo=i*30,hi=(i+1)*30;var set=sold.filter(function(l){return l.closeAge>=lo&&l.closeAge<hi});months.push({i:i,n:set.length,m:median(set.map(function(l){return l.shown}))})}
 var mx=Math.max.apply(null,months.map(function(m){return m.m}).concat([1]));var W=640,H=150,bw=W/3;var bars=months.map(function(m,k){var h=m.m?Math.max(6,m.m/mx*(H-34)):0;var x=k*bw+6;var lab=m.i===0?"Last 30 days":m.i===1?"30-60 days":"60-90 days";return (m.m?"<rect x='"+x+"' y='"+(H-22-h)+"' width='"+(bw-12)+"' height='"+h+"' fill='#95FF00' stroke='#14160f' stroke-width='1.5'/><text x='"+(x+(bw-12)/2)+"' y='"+(H-26-h)+"' text-anchor='middle' font-size='11' font-weight='700' fill='#14160f'>"+short(m.m)+"</text>":"")+"<text x='"+(x+(bw-12)/2)+"' y='"+(H-6)+"' text-anchor='middle' font-size='11' fill='#4c5142'>"+lab+"</text>"}).join("");
 $("#snapbody").innerHTML="<p style='font-weight:700;margin-top:10px'>"+esc(area)+(S.pmin||S.pmax||S.beds||S.types.length?" (with your filters)":"")+"</p><div class='tiles'><div class='tile'><b>"+(mp?ms(mp):"n/a")+"</b><span>Median asking price<br>"+num(act.length)+" for sale</span></div><div class='tile'><b>"+(ms2?ms(ms2):"n/a")+"</b><span>Median sold price<br>"+num(sold.length)+" sold, last 90 days</span></div><div class='tile'><b>"+(ppa?"$"+num(ppa):"n/a")+"</b><span>Asking $ per sq ft<br>sold: "+(pps?"$"+num(pps):"n/a")+"</span></div><div class='tile'><b>"+(sold.length?Math.round(dom):"n/a")+"</b><span>Avg days on market<br>sold homes</span></div><div class='tile'><b>"+(sold.length?ratio2.toFixed(1)+"%":"n/a")+"</b><span>Sold price vs. list price<br>"+(sold.length?ratio.toFixed(1)+"% vs. original":"")+"</span></div><div class='tile'><b>"+(sold.length?mos.toFixed(1):"n/a")+"</b><span>Months of supply<br>"+pend.length+" pending</span></div></div><svg class='chart' viewBox='0 0 "+W+" "+H+"' role='img' aria-label='Median sold price by month'>"+bars+"</svg><div class='note'>Median sold price by month, based on "+num(sold.length)+" sales. Based on CRMLS listings for San Diego and Riverside counties, sold in the last 90 days.</div>"}
/* detail */
function dist(a,b){var R=3958.8,t=Math.PI/180,dl=(b.Latitude-a.Latitude)*t,dn=(b.Longitude-a.Longitude)*t,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.Latitude*t)*Math.cos(b.Latitude*t)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
var cur=null,dmap=null;
function openD(id){var l=byId[id];if(!l)return;if(!l.full&&window.BB_FULL){window.BB_FULL(l).then(function(){openD(id)}).catch(function(){l.full=true;openD(id)});return}cur=l;var body=detail(l);$("#dpb").innerHTML=body;$("#ov").classList.add("on");$("#dp").classList.add("on");$("#dp").scrollTop=0;document.body.style.overflow="hidden";if(location.hash!=="#home/"+id)history.replaceState(null,"","#home/"+id);bindD(l)}
function closeD(){$("#ov").classList.remove("on");$("#dp").classList.remove("on");document.body.style.overflow="";if(location.hash.indexOf("#home/")===0)history.replaceState(null,"",location.pathname+location.search);if(dmap){dmap.remove();dmap=null}}
function pay(price,down,rate,yrs,taxr,ins,hoa){var P=price*(1-down/100),r=rate/100/12,n=yrs*12;var pi=r?P*r/(1-Math.pow(1+r,-n)):P/n;var tax=price*taxr/100/12;var i=ins/12;return {pi:pi,tax:tax,ins:i,hoa:hoa,tot:pi+tax+i+hoa}}
function detail(l){
 var ph=(l.Photos&&l.Photos.length?l.Photos:[scene(l,0)]);var land=l.PropertySubType==="Land",com=l.PropertySubType==="Commercial";
 var cityList=L.filter(function(x){return x.City===l.City&&x.PropertySubType===l.PropertySubType&&x.ppsf&&x.id!==l.id});var med=median(cityList.map(function(x){return x.ppsf}));var cmp=(med&&l.ppsf)?Math.round((l.ppsf/med-1)*100):null;
 var comps=L.filter(function(x){return x.sold&&x.id!==l.id&&x.City===l.City}).sort(function(a,b){return dist(l,a)-dist(l,b)}).slice(0,3);
 if(comps.length<3)comps=comps.concat(L.filter(function(x){return x.sold&&x.id!==l.id&&x.City!==l.City}).sort(function(a,b){return dist(l,a)-dist(l,b)}).slice(0,3-comps.length));
 var hist="<tr><td>"+fdate(l.ListingContractDate)+"</td><td>Listed</td><td>"+money(l.OriginalListPrice)+"</td></tr>";
 if(l.reduced)hist+="<tr><td>"+fdate(new Date(new Date(l.ListingContractDate).getTime()+Math.min(l.DaysOnMarket,20)*864e5).toISOString().slice(0,10))+"</td><td>Price changed</td><td>"+money(l.ListPrice)+"</td></tr>";
 if(l.sold)hist+="<tr><td>"+fdate(l.CloseDate)+"</td><td>Sold</td><td>"+money(l.ClosePrice)+"</td></tr>";else if(l.pend)hist+="<tr><td>Recent</td><td>Went "+(l.StandardStatus==="Pending"?"pending":"under contract")+"</td><td></td></tr>";
 var pr=pay(l.shown,20,6.5,30,1.1,1400,l.AssociationFee);
 var sub=land?(l.LotSizeSquareFeet/43560).toFixed(2)+" acres":com?num(l.LivingArea)+" sq ft building":l.BedroomsTotal+" bed, "+l.BathroomsTotalInteger+" bath, "+num(l.LivingArea)+" sq ft";
 var fee=Math.round(l.shown*0.01);
 return "<div class='gw gal'><img class='big' id='gbig' alt='Photo of the home' src='"+ph[0]+"'><span class='cnt'>"+ph.length+" photos</span><div class='th'>"+ph.map(function(p,i){return "<img data-k='"+i+"' class='"+(i?"":"on")+"' alt='' src='"+p+"'>"}).join("")+"</div></div>"+
 "<div class='db'><div style='display:flex;gap:10px;align-items:center;flex-wrap:wrap'>"+statusBadge(l,1)+(l.OpenHouse?"<b style='font-size:15px'>Open house: "+esc(l.OpenHouse)+"</b>":"")+"</div>"+
 "<div class='rw'><div class='bigp'>"+money(l.shown)+"</div>"+(l.sold?"<span style='font-weight:700'>Sold "+esc(fdate(l.CloseDate))+". Listed at "+money(l.ListPrice)+"</span>":(l.reduced?"<span style='font-weight:700;color:#335E00'>Down from "+money(l.OriginalListPrice)+"</span>":""))+"</div>"+
 "<h2 style='margin-top:10px'>"+esc(l.UnparsedAddress)+"</h2><div style='font-weight:700;font-size:18px;margin-top:4px'>"+esc(l.City)+", CA "+esc(l.PostalCode)+" &middot; "+esc(sub)+"</div>"+
 "<div class='attrbox'><b>Listing Agent:</b> "+esc(l.ListAgentFullName)+" &nbsp;&middot;&nbsp; <b>Listing Broker:</b> "+esc(l.ListOfficeName)+"<br><b>Listing broker contact:</b> "+esc(l.IDXContactInfo||"See listing broker")+""+(l.CoListAgentFullName?" &nbsp;&middot;&nbsp; <b>Co-listing agent:</b> "+esc(l.CoListAgentFullName)+(l.CoListOfficeName?", "+esc(l.CoListOfficeName):""):"")+" &nbsp;&middot;&nbsp; <b>MLS #</b> "+esc(l.ListingId)+"</div>"+
 "<div class='ctas'><a class='bt y' href='#tour' data-go='tour'>Request a tour with "+AGENT_NAME+"</a><a class='bt' href='#ask' data-go='ask'>Ask "+AGENT_NAME+" about this home</a></div><p class='nots'>"+AGENT_NAME+" of Bailey &amp; Brooks answers these. He is not the listing agent. To reach the listing agent, use the listing broker contact above.</p>"+
 "<div class='big4'><div><b>"+(land?(l.LotSizeSquareFeet/43560).toFixed(2):com?num(l.LivingArea):l.BedroomsTotal)+"</b><span>"+(land?"Acres":com?"Sq ft":"Beds")+"</span></div><div><b>"+(land||com?l.PropertySubType:l.BathroomsTotalInteger)+"</b><span>"+(land||com?"Type":"Baths")+"</span></div><div><b>"+(l.ppsf?"$"+num(l.ppsf):"n/a")+"</b><span>Per sq ft</span></div><div><b>"+(l.YearBuilt||"n/a")+"</b><span>Year built</span></div></div>"+
 "<h3>About this home</h3><p class='d'>"+esc(l.PublicRemarks)+"</p><div class='ft2' style='margin-top:10px'>"+l.Features.map(function(f){return "<span>"+esc(f)+"</span>"}).join("")+"</div>"+
 "<h3>The details</h3><div class='kv'><div><span>Type</span><span>"+esc(l.PropertySubType)+"</span></div><div><span>Status</span><span>"+esc(l.sold?"Sold":l.StandardStatus)+"</span></div><div><span>Days on market</span><span>"+l.DaysOnMarket+"</span></div><div><span>Lot size</span><span>"+(l.LotSizeSquareFeet?num(l.LotSizeSquareFeet)+" sq ft":"n/a")+"</span></div><div><span>Garage</span><span>"+(l.GarageSpaces?l.GarageSpaces+" car":"None listed")+"</span></div><div><span>HOA</span><span>"+(l.AssociationFee?money(l.AssociationFee)+"/mo":"None listed")+"</span></div><div><span>Year built</span><span>"+(l.YearBuilt||"n/a")+"</span></div><div><span>Updated</span><span>"+esc(ASOF_TXT)+"</span></div></div>"+
 (cmp!==null?"<p style='margin-top:12px;font-weight:700'>At $"+num(l.ppsf)+" per sq ft, this is "+Math.abs(cmp)+"% "+(cmp>=0?"above":"below")+" the median for "+esc(({"Single Family":"single family homes","Condo":"condos","Townhouse":"townhomes","Manufactured Home":"manufactured homes","Multi-Family":"multi-family properties","Land":"land","Commercial":"commercial properties"})[l.PropertySubType]||"homes")+" in "+esc(l.City)+" in this data.</p>":"")+
 "<div class='mine'><h3>Buying this home with me</h3><p>My fee is <b>1% of the purchase price</b>. On this home that is <b>"+money(fee)+"</b>. If the seller offers a buyer's agent more than 1%, I will negotiate for the extra to go to you as a credit, such as closing costs or a price reduction.</p><p class='fine2'>All commissions are negotiable.</p></div>"+
 (land||com?"":"<h3>Estimated monthly payment</h3><div class='calc' id='calc'><div class='g'><label>Home price<input id='c-p' type='number' value='"+l.shown+"'></label><label>Down payment %<input id='c-d' type='number' value='20' min='0' max='100'></label><label>Interest rate %<input id='c-r' type='number' step='0.125' value='6.5'></label><label>Loan length<select id='c-y'><option value='30'>30 years</option><option value='15'>15 years</option></select></label><label>Property tax %<input id='c-t' type='number' step='0.05' value='1.1'></label><label>Insurance per year<input id='c-i' type='number' value='1400'></label><label>HOA per month<input id='c-h' type='number' value='"+l.AssociationFee+"'></label></div><div class='tot' id='c-tot'></div><div class='bar2' id='c-bar'></div><div class='leg' id='c-leg'></div><p class='nots' style='margin-top:8px'>Example numbers only. The rate, tax and insurance are starting guesses you can change. This is not a loan offer.</p></div>")+
 "<h3>Price and sale history</h3><table class='tbl'><tr><th>Date</th><th>Event</th><th>Price</th></tr>"+hist+"</table>"+
 "<h3>Where it is</h3><div class='mapmini' id='mm'></div>"+
 (comps.length?"<h3>Recently sold nearby</h3><div class='comps'>"+comps.map(card).join("")+"</div>":"")+
 "<h3 id='tour'>Request a tour</h3><div class='form' id='f-tour'><div class='g'><label>Your name<input id='t-n' autocomplete='name'></label><label>Cell phone<input id='t-p' type='tel' autocomplete='tel'></label><label>Email<input id='t-e' type='email' autocomplete='email'></label><label>Day that works<select id='t-d'><option>Any day</option><option>Weekday</option><option>Weekend</option></select></label><label>Time<select id='t-t'><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label><textarea id='t-m' placeholder='Anything I should know?'></textarea></div><label class='tx'><input type='checkbox' id='t-x'> Okay to text me</label><input class='hp' id='t-hp' tabindex='-1' autocomplete='off' aria-hidden='true'><button class='bt y' style='margin-top:10px' id='t-go'>Send to "+AGENT_NAME+"</button><div class='err' id='t-er'></div><div class='ok' id='t-ok'>Got it. "+AGENT_NAME+" will reach out to set up a time. He is not the listing agent.</div></div>"+
 "<h3 id='ask'>Ask a question</h3><div class='form' id='f-ask'><div class='g'><label>Your name<input id='a-n' autocomplete='name'></label><label>Cell phone<input id='a-p' type='tel' autocomplete='tel'></label><label>Email<input id='a-e' type='email' autocomplete='email'></label><textarea id='a-m' placeholder='What would you like to know about this home?'></textarea></div><label class='tx'><input type='checkbox' id='a-x'> Okay to text me</label><input class='hp' id='a-hp' tabindex='-1' autocomplete='off' aria-hidden='true'><button class='bt' style='margin-top:10px' id='a-go'>Ask "+AGENT_NAME+"</button><div class='err' id='a-er'></div><div class='ok' id='a-ok'>Got it. "+AGENT_NAME+" will get back to you soon. He is not the listing agent.</div></div>"+
 "<div style='margin-top:20px' class='ctas'><a class='bt y' href='../offer-terms/index.html'>Make an offer on this home</a><a class='bt' href='../wish-list/index.html'>Have me search for homes like it</a></div>"+
 "<p class='nots' style='margin-top:18px'>Listing information is provided by the listing broker shown above and is deemed reliable but not guaranteed. Last updated "+esc(ASOF_TXT)+".</p></div>"}
function sendLead(l,kind,p){var b=$("#"+p+"-go");if(!b)return;b.addEventListener("click",async function(){
 var v=function(k){var e=$("#"+p+"-"+k);return e?String(e.value||"").trim():""};var er=$("#"+p+"-er");er.textContent="";
 if($("#"+p+"-hp").value){$("#"+p+"-ok").style.display="block";b.style.display="none";return}
 var nm=v("n"),ph=v("p"),em=v("e"),ms=v("m");
 if(!nm){er.textContent="Please add your name.";return}
 if(!ph&&!em){er.textContent="Please add a phone number or email so I can reach you.";return}
 if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){er.textContent="That email doesn't look right.";return}
 if(kind==="question"&&!ms){er.textContent="Please type your question.";return}
 var a={name:nm,phone:ph,email:em,okay_to_text:$("#"+p+"-x").checked?"Yes":"No",message:ms,address:l.UnparsedAddress+", "+l.City+", CA "+l.PostalCode,price:money(l.shown),status:l.sold?"Sold":l.StandardStatus,mls:l.ListingId,listing_agent:l.ListAgentFullName||"",listing_broker:l.ListOfficeName||"",page:location.href.split("#")[0]};
 if(kind==="tour"){a.day=v("d");a.time=v("t")}
 b.disabled=true;
 try{var r=await fetch("https://uxndhthkurkdfdlpbulr.supabase.co/rest/v1/submissions",{method:"POST",headers:{apikey:"sb_publishable_SrYha-g5RykJEOY5nP0hfw_lreAxGLK","Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({kind:kind,answers:a})});if(!r.ok)throw 0;
  $("#"+p+"-ok").style.display="block";b.style.display="none"}
 catch(e){b.disabled=false;er.textContent="That did not send. Try again, or call or text 760.517.8240."}
})}
function bindD(l){
 $$("#dpb .th img").forEach(function(i){i.addEventListener("click",function(){$("#gbig").src=i.src;$$("#dpb .th img").forEach(function(x){x.classList.remove("on")});i.classList.add("on")})});
 $$("#dpb .lc").forEach(function(c){c.addEventListener("click",function(e){if(e.target.closest("[data-fav]"))return;openD(c.dataset.id)})});
 $$("#dpb [data-fav]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();toggleFav(b.dataset.fav)})});
 $$("#dpb [data-go]").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();var t=document.getElementById(a.dataset.go);if(t)$("#dp").scrollTo({top:t.offsetTop-60,behavior:"smooth"})})});
 sendLead(l,"tour","t");sendLead(l,"question","a");
 var cs=["c-p","c-d","c-r","c-y","c-t","c-i","c-h"];function recalc(){if(!$("#c-p"))return;var v=cs.map(function(k){return parseFloat($("#"+k).value)||0});var r=pay(v[0],v[1],v[2],v[3]||30,v[4],v[5],v[6]);$("#c-tot").innerHTML=money(r.tot)+"<small>per month</small>";var parts=[[r.pi,"#111214","Principal and interest"],[r.tax,"#95FF00","Property tax"],[r.ins,"#00FFF3","Insurance"],[r.hoa,"#9aa0a6","HOA"]];$("#c-bar").innerHTML=parts.map(function(p){return "<span style='background:"+p[1]+";width:"+(p[0]/r.tot*100)+"%'></span>"}).join("");$("#c-leg").innerHTML=parts.filter(function(p){return p[0]>0}).map(function(p){return "<span><i style='background:"+p[1]+"'></i>"+p[2]+" "+money(p[0])+"</span>"}).join("")}
 cs.forEach(function(k){var e=$("#"+k);if(e)e.addEventListener("input",recalc)});recalc();
 if(LL&&$("#mm")){setTimeout(function(){dmap=LL.map("mm",{scrollWheelZoom:false}).setView([l.Latitude,l.Longitude],14);LL.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(dmap);LL.marker([l.Latitude,l.Longitude],{icon:LL.divIcon({className:"",html:"<span class='pin'>"+short(l.shown)+"</span>",iconSize:[0,0]})}).addTo(dmap)},120)}}
/* controls */
function readControls(){S.q=$("#q").value;S.status=$("#st").value;S.pmin=+$("#pmin").value;S.pmax=+$("#pmax").value;S.beds=+$("#bd").value;S.baths=+$("#ba").value;S.sort=$("#so").value;
 S.types=$$("#types input:checked").map(function(i){return i.value});S.sqft=+$("#sq").value||0;S.lot=(+$("#lt").value||0)*43560;S.year=+$("#yb").value||0;S.hoa=$("#hoa").value===""?0:(+$("#hoa").value||0);S.gar=+$("#gr").value||0;S.oh=$("#oh").checked;S.red=$("#rd").checked;S.dom=+$("#dm").value||0;S.page=1}
function summary(){var a=[];if(S.q)a.push(S.q);a.push({sale:"For sale",pend:"Pending",sold:"Sold",all:"All"}[S.status]);if(S.pmin||S.pmax)a.push((S.pmin?short(S.pmin):"Any")+" to "+(S.pmax?short(S.pmax):"Any"));if(S.beds)a.push(S.beds+"+ bd");if(S.types.length)a.push(S.types.join("/"));return a.join(", ")}
function wire(){
 opts($("#pmin"),PR,short,"Min price");opts($("#pmax"),PR,short,"Max price");
 var cities={};L.forEach(function(l){cities[l.City+", CA"]=1;cities[l.PostalCode]=1});$("#dl").innerHTML=Object.keys(cities).sort().map(function(c){return "<option value='"+esc(c)+"'>"}).join("");
 var ids=["q","st","pmin","pmax","bd","ba","so","sq","lt","yb","hoa","gr","oh","rd","dm"];
 ids.forEach(function(i){var e=$("#"+i);var ev=(e.tagName==="SELECT"||e.type==="checkbox")?"change":"input";e.addEventListener(ev,function(){readControls();render()})});
 $$("#types input").forEach(function(i){i.addEventListener("change",function(){readControls();render()})});
 $("#moreb").addEventListener("click",function(){var m=$("#more");m.classList.toggle("on");this.setAttribute("aria-expanded",m.classList.contains("on"));setBars()});
 $("#clear").addEventListener("click",function(){$("#q").value="";["st","pmin","pmax","bd","ba","so"].forEach(function(i){$("#"+i).selectedIndex=0});["sq","lt","yb","hoa","gr","dm"].forEach(function(i){$("#"+i).value=""});$$("#types input").forEach(function(i){i.checked=false});$("#oh").checked=false;$("#rd").checked=false;S.favOnly=false;$("#favb").classList.remove("y");readControls();render()});
 $("#loadmore").addEventListener("click",function(){S.page++;render(false)});
 $("#favb").addEventListener("click",function(){S.favOnly=!S.favOnly;this.classList.toggle("y",S.favOnly);if(S.favOnly){$("#st").value="all";}readControls();render()});
 $("#favn").textContent=favs.length;
 $("#saveb").addEventListener("click",function(){var s={name:summary(),st:JSON.parse(JSON.stringify(S))};saves.unshift(s);saves=saves.slice(0,8);store.set("bb_saves",saves);listSaves();toast("Search saved on this device.")});
 function listSaves(){var d=$("#savelist");d.innerHTML=saves.length?saves.map(function(s,i){return "<button class='fbtn o' data-s='"+i+"' style='margin:4px 6px 4px 0'>"+esc(s.name)+"</button>"}).join(""):"<span style='font-size:15px;color:#4c5142'>Nothing saved yet.</span>";$$("[data-s]",d).forEach(function(b){b.addEventListener("click",function(){var s=saves[+b.dataset.s].st;Object.assign(S,s,{favOnly:false,byMap:false});syncControls();render()})})}
 listSaves();
 $("#ov").addEventListener("click",closeD);$("#dx").addEventListener("click",closeD);document.addEventListener("keydown",function(e){if(e.key==="Escape")closeD()});
 $$(".tabsm button").forEach(function(b){b.addEventListener("click",function(){var m=b.dataset.t==="map";$$(".tabsm button").forEach(function(x){x.classList.toggle("on",x===b)});$("#mapcol").classList.toggle("on",m);$("#listcol").classList.toggle("off",m);if(m&&mapReady){map.invalidateSize();render()}})});
 $("#bymap").addEventListener("change",function(){S.byMap=this.checked;render(false)});
 window.addEventListener("resize",setBars);
 function syncControls(){$("#q").value=S.q;$("#st").value=S.status;$("#pmin").value=S.pmin;$("#pmax").value=S.pmax;$("#bd").value=S.beds;$("#ba").value=S.baths;$("#so").value=S.sort;$$("#types input").forEach(function(i){i.checked=S.types.indexOf(i.value)>-1});$("#sq").value=S.sqft||"";$("#lt").value=S.lot?S.lot/43560:"";$("#yb").value=S.year||"";$("#hoa").value=S.hoa||"";$("#gr").value=S.gar||"";$("#oh").checked=S.oh;$("#rd").checked=S.red;$("#dm").value=S.dom||""}}
function setBars(){var n=$("nav"),b=$("#fbar");var nh=n?n.offsetHeight:70;document.documentElement.style.setProperty("--navh",nh+"px");document.documentElement.style.setProperty("--barh",(b?b.offsetHeight:64)+"px");if(mapReady)map.invalidateSize()}
function init(){wire();
 try{var qp=new URLSearchParams(location.search);if(qp.get("q"))$("#q").value=qp.get("q").slice(0,80);var st=qp.get("st");if(st&&/^(sale|pend|sold|all)$/.test(st))$("#st").value=st;var ty=qp.get("type");if(ty)$$("#types input").forEach(function(i){if(i.value===ty)i.checked=true})}catch(e){}
 if(LL&&LL.map){map=LL.map("map",{zoomControl:true,scrollWheelZoom:true}).setView([33.2,-117.2],9);LL.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);layer=LL.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:46,spiderfyOnMaxZoom:true,iconCreateFunction:function(c){var n=c.getChildCount();return LL.divIcon({className:'',html:"<span class='clu'>"+n+"</span>",iconSize:[0,0]})}}).addTo(map);mapReady=true;map.on("moveend",function(){if(S.byMap&&!moving)render(false)})}
 setBars();readControls();render();
 $("#asof").textContent=ASOF_TXT;
 var m=location.hash.match(/^#home\/(.+)$/);if(m)openD(decodeURIComponent(m[1]));
 setTimeout(setBars,300)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
};
