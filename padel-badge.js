// Clears the app-icon counter when Padel Thursday is opened/foregrounded.
(function(){
 async function clearBadge(){
  if(document.visibilityState!=='visible')return;
  try{
   if('clearAppBadge' in navigator)await navigator.clearAppBadge();
   if(!('serviceWorker' in navigator))return;
   const scope=new URL('./',location.href).href;
   const reg=await navigator.serviceWorker.getRegistration(scope);
   const worker=reg?.active;
   if(worker)worker.postMessage({type:'PADEL_BADGE_CLEAR'});
  }catch(e){console.warn('Padel badge clear:',e)}
 }
 window.addEventListener('pageshow',clearBadge);
 document.addEventListener('visibilitychange',clearBadge);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',clearBadge,{once:true});else clearBadge();
})();
