/* Real CRMLS IDX listings for San Diego and Riverside counties.
   A Supabase job copies them from CRMLS every 15 minutes. This file loads them into the page. */
(function(){
"use strict";
var SB="https://uxndhthkurkdfdlpbulr.supabase.co/rest/v1/";
var KEY="sb_publishable_SrYha-g5RykJEOY5nP0hfw_lreAxGLK";

function hdr(extra){var h={apikey:KEY,Authorization:"Bearer "+KEY};for(var k in extra)h[k]=extra[k];return h}
function get(path,extra){return fetch(SB+path,{headers:hdr(extra)}).then(function(r){if(!r.ok)throw new Error("Listings could not load ("+r.status+")");return r})}

function subtype(r){
  var t=r.property_type||"",s=(r.property_sub_type||"").toLowerCase();
  if(t==="Land")return "Land";
  if(t==="Business Opportunity")return "Business";
  if(t==="Commercial Sale"){
    if(/industrial|warehouse/.test(s))return "Industrial";
    if(/office/.test(s))return "Office";
    if(/retail/.test(s))return "Retail";
    if(/mixed|commercial\/residential/.test(s))return "Mixed Use";
    if(/multi|apartment/.test(s))return "Multi-Family 5+";
    if(/business/.test(s))return "Business";
    if(/hotel|motel/.test(s))return "Hotel";
    if(/unimproved|agricult|ranch/.test(s))return "Land";
    return "Other Commercial";
  }
  if(t==="Residential Income"){
    if(/apartment/.test(s))return "Multi-Family 5+";
    if(/commercial\/residential/.test(s))return "Mixed Use";
    return "Multi-Family";
  }
  if(t==="Manufactured In Park")return "Manufactured Home";
  if(/condo|cooperative|stock/.test(s))return "Condo";
  if(/town/.test(s))return "Townhouse";
  if(/manufactured|mobile/.test(s))return "Manufactured Home";
  if(/duplex|triplex|quad|multi/.test(s))return "Multi-Family";
  return "Single Family";
}
function addr(r){
  if(r.address!==undefined)return r.address||"Address withheld by seller";
  if(r.show_address===false)return "Address withheld by seller";
  var unit=r.unit_number?(" #"+r.unit_number):"";
  return [r.street_number,r.street_dir_prefix,r.street_name,r.street_suffix].filter(Boolean).join(" ")+unit;
}
function dom(r){var d=r.days_on_market;if(d!=null&&d>=0)return d;if(r.on_market_date){var x=Math.round((Date.now()-new Date(r.on_market_date+"T12:00:00"))/864e5);return x>0?x:0}return 0}
function inArea(r){return r.latitude!=null&&r.longitude!=null&&r.latitude>32.4&&r.latitude<34.2&&r.longitude>-118.0&&r.longitude<-114.3}
function toUi(r){
  var st=r.status==="ActiveUnderContract"?"Active Under Contract":r.status;
  return {
    ListingKey:r.listing_id, ListingId:r.listing_id, StandardStatus:st,
    PropertyType:r.property_type, PropertySubType:subtype(r), RawSubType:r.property_sub_type,
    UnparsedAddress:addr(r), City:r.city||"", County:r.county||"", StateOrProvince:"CA", PostalCode:r.postal_code||"",
    Latitude:inArea(r)?r.latitude:null, Longitude:inArea(r)?r.longitude:null,
    ListPrice:+r.list_price||0, OriginalListPrice:+(r.original_list_price||r.list_price)||0,
    ClosePrice:+r.close_price||0, CloseDate:r.close_date,
    BedroomsTotal:r.beds||0, BathroomsTotalInteger:r.baths_int||0,
    LivingArea:+r.living_area||0, LotSizeSquareFeet:+r.lot_sqft||0,
    YearBuilt:r.year_built, DaysOnMarket:dom(r), ListingContractDate:r.on_market_date||r.close_date,
    AssociationFee:+r.hoa_fee||0, GarageSpaces:+r.garage_spaces||0,
    ListAgentFullName:r.list_agent||"", ListOfficeName:r.list_office||"",
    PhotosCount:r.photos_count||0, Photo:r.photo||null, Photos:r.photo?[r.photo]:[],
    Features:[], PublicRemarks:"", IDXContactInfo:"", OpenHouse:null, full:false
  };
}

window.BB_FULL=function(l){
  if(l.full)return Promise.resolve(l);
  return get("listings?listing_id=eq."+encodeURIComponent(l.ListingId)+"&select=public_remarks,photos,idx_contact_info,co_list_agent,co_list_office,virtual_tour,pool,view,subdivision,api_modified")
    .then(function(r){return r.json()}).then(function(a){var r=a[0]||{};
      l.PublicRemarks=r.public_remarks||"";
      l.Photos=(r.photos&&r.photos.length)?r.photos:l.Photos;
      l.IDXContactInfo=r.idx_contact_info||"";
      l.CoListAgentFullName=r.co_list_agent||""; l.CoListOfficeName=r.co_list_office||"";
      l.VirtualTour=r.virtual_tour||""; l.Updated=r.api_modified||null;
      var f=[];if(r.pool)f.push("Private pool");if(r.view)f.push("View");if(r.subdivision)f.push(r.subdivision);if(l.GarageSpaces)f.push(l.GarageSpaces+" car garage");
      l.Features=f; l.full=true; return l});
};

function loadSnap(id,tries){
  tries=tries==null?2:tries;
  return loadSnap1(id).catch(function(e){if(tries<=0)throw e;return new Promise(function(r){setTimeout(r,1500)}).then(function(){return loadSnap(id,tries-1)})});
}
function loadSnap1(id){
  return get("listings_snapshot?select=body&id=eq."+id,{Accept:"application/vnd.pgrst.object+json"})
    .then(function(r){return r.json()}).then(function(o){var b=o.body||{},c=b.cols||[];
      var rows=(b.rows||[]).map(function(a){var r={};for(var k=0;k<c.length;k++)r[c[k]]=a[k];return r});
      return {rows:rows,asof:b.asof}});
}

function show(msg){var e=document.getElementById("cnt");if(e)e.textContent=msg}
function start(){
  show("Loading homes...");
  var sold=loadSnap(2), started=false, soldRows=null;
  sold.then(function(d){soldRows=d.rows.map(toUi);if(started&&window.BB_ADD)window.BB_ADD(soldRows)}).catch(function(e){if(window.console)console.error(e)});
  loadSnap(1).then(function(d){
    window.BB_SAMPLE_LISTINGS=d.rows.map(toUi).concat(soldRows||[]);
    window.BB_SOLD_READY=!!soldRows;
    window.BB_AS_OF=d.asof?new Date(d.asof):new Date();
    started=true;
    window.BB_START();
  }).catch(function(e){show("Homes could not load. Please refresh the page.");if(window.console)console.error(e)});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
