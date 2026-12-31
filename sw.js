/* Self-unregistering service worker.
   The old caching worker served stale, broken versions of the site on
   phones (empty catalogue). This worker installs, deletes every cache,
   unregisters itself, and reloads open pages once so they load fresh
   from the network. The page itself no longer registers a worker,
   so there is no reload loop. No fetch handler: network passthrough. */
self.addEventListener("install",function(){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil((async function(){
    try{
      var keys=await caches.keys();
      await Promise.all(keys.map(function(k){return caches.delete(k);}));
    }catch(err){}
    try{await self.registration.unregister();}catch(err){}
    try{
      var clients=await self.clients.matchAll({type:"window"});
      clients.forEach(function(c){try{c.navigate(c.url);}catch(err){}});
    }catch(err){}
  })());
});
