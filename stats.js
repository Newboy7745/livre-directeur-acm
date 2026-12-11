/* Comptage anonyme et silencieux. Aucune donnée personnelle : un identifiant aléatoire qui change chaque jour.
   Jamais d'affichage, jamais d'erreur visible : tout échec est ignoré, les événements attendent la prochaine connexion. */
(function(){
  var PID='jpa-stats',KEY='AIzaSyABKh72PtJ06NnHWj5b-noWLcBJ42muGz4',VER='27',MAXQ=60;
  var URL='https://firestore.googleapis.com/v1/projects/'+PID+'/databases/(default)/documents:commit?key='+KEY;
  var LSG=function(k){try{return localStorage.getItem(k)}catch(e){return null}},LSS=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  var rnd=function(n){var a=new Uint8Array(n),s='';try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<n;i++)a[i]=Math.random()*256}for(var j=0;j<n;j++)s+=(a[j]%36).toString(36);return s};
  var sid=function(){var d=new Date().toISOString().slice(0,10),o;try{o=JSON.parse(LSG('jpa_sid')||'null')}catch(e){}if(!o||o.d!==d){o={d:d,i:rnd(12)};LSS('jpa_sid',JSON.stringify(o))}return o.i};
  var standalone=function(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
  var q=[];try{q=JSON.parse(LSG('jpa_q')||'[]')}catch(e){}
  var busy=false,lastPage=0,pt=0;
  var save=function(){LSS('jpa_q',JSON.stringify(q.slice(-MAXQ)))};
  var doc=function(e){
    var f={k:{stringValue:e.k},s:{stringValue:e.s},v:{stringValue:VER},m:{stringValue:e.m}};
    if(e.p)f.p={integerValue:String(e.p)};
    return {update:{name:'projects/'+PID+'/databases/(default)/documents/ev/'+e.id,fields:f},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}]};
  };
  function flush(){
    if(busy||!q.length||navigator.onLine===false)return;busy=true;
    var batch=q.slice(0,20);
    try{
      fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:batch.map(doc)}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'})
      .then(function(r){busy=false;if(r.ok||(r.status>=400&&r.status<500&&r.status!==429)){q.splice(0,batch.length);save();if(q.length)setTimeout(flush,500)}})
      .catch(function(){busy=false});
    }catch(e){busy=false}
  }
  function ev(k,p){
    try{
      q.push({id:rnd(20),k:k,s:sid(),m:standalone()?'a':'w',p:p||0});save();setTimeout(flush,800);
    }catch(e){}
  }
  window.JPAS={ev:ev,page:function(n){try{if(!n||n===lastPage)return;lastPage=n;clearTimeout(pt);pt=setTimeout(function(){ev('page',n)},1500)}catch(e){}}};
  addEventListener('online',flush);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
  addEventListener('appinstalled',function(){ev('install')});
  addEventListener('error',function(){ev('err')});
  addEventListener('unhandledrejection',function(){ev('err')});
  setTimeout(flush,2500);
})();
