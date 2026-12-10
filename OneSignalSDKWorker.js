// Padel Thursday badge counter. Keep OneSignal's notification handler intact.
const BADGE_DB='padel-badge-v1';
function badgeDatabase(){return new Promise((resolve,reject)=>{const r=indexedDB.open(BADGE_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function badgeChange(clear){
 const db=await badgeDatabase();
 const count=await new Promise((resolve,reject)=>{
  const tx=db.transaction('state','readwrite');const store=tx.objectStore('state');const get=store.get('count');let next=0;
  get.onsuccess=()=>{next=clear?0:Math.min(999,(Number(get.result)||0)+1);store.put(next,'count')};
  tx.oncomplete=()=>resolve(next);tx.onerror=()=>reject(tx.error);
 });
 db.close();
 if(count===0){if(typeof self.registration.clearAppBadge==='function')await self.registration.clearAppBadge()}
 else if(typeof self.registration.setAppBadge==='function')await self.registration.setAppBadge(count);
}
self.addEventListener('push',event=>{
 // OneSignal still displays the notification. This handler only updates the badge.
 event.waitUntil(badgeChange(false).catch(err=>console.warn('Badge update failed',err)));
});
self.addEventListener('message',event=>{
 if(event.data?.type==='PADEL_BADGE_CLEAR')event.waitUntil(badgeChange(true).catch(err=>console.warn('Badge clear failed',err)));
});
importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
