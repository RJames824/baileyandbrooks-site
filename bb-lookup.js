/* Bailey & Brooks address lookup. Public San Diego County parcel records. Property facts only, no owner names. */
var BBLOOK=(function(){
 var U='https://webmaps.sandiego.gov/arcgis/rest/services/Planning/PLN_LongRangePlanning/MapServer/1/query';
 var SUF={RD:'RD',ROAD:'RD',ST:'ST',STREET:'ST',AVE:'AVE',AV:'AVE',AVENUE:'AVE',WAY:'WAY',DR:'DR',DRIVE:'DR',LN:'LN',LANE:'LN',CT:'CT',COURT:'CT',PL:'PL',PLACE:'PL',BLVD:'BLVD',BOULEVARD:'BLVD',CIR:'CIR',CIRCLE:'CIR',TER:'TER',TERRACE:'TER',PKWY:'PKWY',PARKWAY:'PKWY',HWY:'HWY',HIGHWAY:'HWY',TRL:'TRL',TRAIL:'TRL',CV:'CV',COVE:'CV',PT:'PT',POINT:'PT',ROW:'ROW',WALK:'WALK',GLN:'GLN',GLEN:'GLN',SQ:'SQ',SQUARE:'SQ',LOOP:'LOOP',PASS:'PASS'};
 var CITY={OCEANSIDE:'OC',VISTA:'VS',CARLSBAD:'CB','SAN DIEGO':'SD',ENCINITAS:'EN',ESCONDIDO:'ES','SAN MARCOS':'SM','CHULA VISTA':'CV','DEL MAR':'DM','SOLANA BEACH':'SO',POWAY:'PW',SANTEE:'ST','LA MESA':'LM','EL CAJON':'EC','LEMON GROVE':'LG','NATIONAL CITY':'NC',CORONADO:'CO','IMPERIAL BEACH':'IB'};
 function parse(a){a=String(a||'').toUpperCase();var parts=a.split(',');var m=parts[0].match(/^\s*(\d{1,6})\s+(.+)$/);if(!m)return null;
  var t=m[2].replace(/#.*$/,'').replace(/'/g,'').replace(/[^A-Z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
  for(var i=0;i<t.length;i++){if(/^(APT|UNIT|STE|SUITE|SPC|SPACE)$/.test(t[i])){t=t.slice(0,i);break;}}
  if(t.length>1&&/^(N|S|E|W|NORTH|SOUTH|EAST|WEST)$/.test(t[0]))t=t.slice(1);
  var suf='';if(t.length>1&&SUF[t[t.length-1]]){suf=SUF[t[t.length-1]];t=t.slice(0,-1);}
  if(!t.length)return null;
  var cp=parts.slice(1).filter(function(q){return !/^\s*(SUITE|STE|UNIT|APT|SPC|#)/.test(q)&&/[A-Z]{3}/.test(q);});var city=(cp[0]||'').replace(/[^A-Z ]/g,' ').replace(/\bCA\b/,'').trim().replace(/\s+/g,' ');var zip=(a.match(/\b(9\d{4})\b/)||[])[1]||'';
  return {n:m[1],name:t.join(' '),suf:suf,city:city,zip:zip};}
 function norm(x){var yy=parseInt(String(x.YEAR_EFFECTIVE||'').trim(),10),b=parseInt(x.BEDROOMS,10),ba=parseInt(x.BATHS,10),g=parseInt(x.GARAGE_STALLS,10),lot=parseInt(String(x.USABLE_SQ_FEET||'').trim(),10),apn=String(x.APN||'');
  return {apn:apn.length===10?apn.slice(0,3)+'-'+apn.slice(3,6)+'-'+apn.slice(6,8)+'-'+apn.slice(8):apn,beds:b>0?b:null,baths:ba>0?ba/10:null,sqft:x.TOTAL_LVG_AREA>0?x.TOTAL_LVG_AREA:null,
   year:isNaN(yy)?null:(yy<=30?2000+yy:1900+yy),garage:g>0?g:null,pool:String(x.POOL||'').trim()==='Y',lot:lot>0?lot:null,acres:x.ACREAGE>0?x.ACREAGE:null,zone:String(x.NUCLEUS_ZONE_CD||'').trim(),use:String(x.NUCLEUS_USE_CD||'').trim(),units:x.UNITQTY>0?x.UNITQTY:null,juris:String(x.SITUS_JURIS||'').trim(),
   street:[x.SITUS_ADDRESS,String(x.SITUS_PRE_DIR||'').trim(),String(x.SITUS_STREET||'').trim(),String(x.SITUS_SUFFIX||'').trim()].filter(Boolean).join(' ')};}
 function num(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
 function summary(r){if(!r)return '';var p=[];if(r.beds)p.push(r.beds+' bed');if(r.baths)p.push(r.baths+' bath');if(r.sqft)p.push(num(r.sqft)+' sq ft');if(r.garage)p.push(r.garage+'-car garage');if(r.pool)p.push('pool');if(r.lot)p.push(num(r.lot)+' sq ft lot');else if(r.acres)p.push(r.acres+' acres');if(r.year)p.push('year on record '+r.year);
  return p.length?p.join(', '):'It is on the county map, but the details are not on record yet';}
 async function find(addr,home){var p=parse(addr);if(!p)return null;
  var body=new URLSearchParams({where:"SITUS_ADDRESS = "+p.n+" AND SITUS_STREET LIKE '"+p.name+"%'",outFields:'APN,SITUS_ADDRESS,SITUS_PRE_DIR,SITUS_STREET,SITUS_SUFFIX,SITUS_COMMUNITY,SITUS_ZIP,SITUS_JURIS,BEDROOMS,BATHS,TOTAL_LVG_AREA,YEAR_EFFECTIVE,ACREAGE,GARAGE_STALLS,POOL,NUCLEUS_USE_CD,NUCLEUS_ZONE_CD,UNITQTY,USABLE_SQ_FEET',returnGeometry:'false',f:'json'});
  try{var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort();},7000);
   var r=await fetch(U,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body,signal:ctl.signal});clearTimeout(tm);var j=await r.json();
   var L=(j.features||[]).map(function(f){return f.attributes;});if(!L.length)return home===true?backup(addr):null;
   var pick=function(fn){var k=L.filter(fn);if(k.length)L=k;};
   pick(function(x){return String(x.SITUS_STREET||'').trim()===p.name;});
   if(p.suf)pick(function(x){return String(x.SITUS_SUFFIX||'').trim()===p.suf;});
   if(p.zip)pick(function(x){return String(x.SITUS_ZIP||'').trim().slice(0,5)===p.zip;});
   if(p.city){pick(function(x){return String(x.SITUS_COMMUNITY||'').trim()===p.city;});if(CITY[p.city])pick(function(x){return String(x.SITUS_JURIS||'').trim()===CITY[p.city];});}
   if(L.length!==1)return null;return norm(L[0]);}catch(e){return null;}}
 /* Homes only. Commercial never uses this. Backup for addresses outside San Diego County. Runs on the server so the key stays private. Only for a full address with a city and a state or zip. */
 var B='https://uxndhthkurkdfdlpbulr.supabase.co/functions/v1/property-lookup',BK='sb_publishable_SrYha-g5RykJEOY5nP0hfw_lreAxGLK';
 function full(a){a=String(a||'');return /^\s*\d{1,6}\s+\S/.test(a)&&a.split(',').length>=2&&(/\b\d{5}\b/.test(a)||/,\s*[A-Za-z]{2}\s*$/.test(a.trim())||/,\s*[A-Za-z]{2}\s+\d{5}/.test(a));}
 async function backup(addr){if(!full(addr))return null;
  try{var r=await fetch(B,{method:'POST',headers:{'Content-Type':'application/json','apikey':BK},body:JSON.stringify({address:String(addr).trim()})});var j=await r.json();
   if(!j||!j.found||!j.record)return null;var x=j.record;x.juris='';x.street=x.address||'';x.use=x.type||'';return x;}catch(e){return null;}}
 return {find:find,summary:summary,parse:parse,num:num,backup:backup,full:full};
})();
