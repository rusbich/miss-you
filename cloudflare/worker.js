const PARTNERS={"1275595137":"5742283407","5742283407":"1275595137"};
const HTML="<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"theme-color\" content=\"#171319\"><link rel=\"manifest\" href=\"manifest.json\"><title>Miss You</title><style>*{box-sizing:border-box}body{background:#171319;color:white;font:16px system-ui;margin:0;min-height:100dvh;display:grid;place-items:center;padding:24px}main{width:min(100%,360px);text-align:center}button,input{font:inherit;color:inherit;border:0;border-radius:16px;padding:14px;background:#30212d}#heart{width:100%;padding:32px 16px;touch-action:manipulation;border-radius:32px}#heart:active{transform:scale(.97)}.heart{font-size:64px;color:#ff86a5}.counts{display:flex;justify-content:space-around;margin:16px 0}.counts b{display:block;font-size:32px}small,#status{color:#ffb2c2}input{width:100%;margin:12px 0}#settings{margin-top:24px}h1{font-size:28px}</style><main><h1>Miss You</h1><p>На любом расстоянии вместе</p><button id=\"heart\"><div class=\"heart\">♥</div><div class=\"counts\"><div><b id=\"sent\">0</b><small>Отправлено</small></div><div><b id=\"received\">0</b><small>Получено</small></div></div><span id=\"status\">Нажми, если скучаешь</span></button><button id=\"settings\">Настройки</button><section id=\"config\" hidden><input id=\"key\" type=\"password\" placeholder=\"API_KEY\"><button id=\"save\">Сохранить</button></section></main><script>\nconst id=\"5742283407\",base=location.origin,el=x=>document.getElementById(x),ls=localStorage;\nlet batch=JSON.parse(ls.getItem(\"miss.batch\")||\"null\");\nlet key=ls.getItem(\"miss.key\")||\"\",pending=Number(ls.getItem(\"miss.pending\")||0),sent=Number(ls.getItem(\"miss.sent\")||0),received=Number(ls.getItem(\"miss.received\")||0),last=Number(ls.getItem(\"miss.last\")||0),timer,busy=false;\nfunction draw(s){el(\"sent\").textContent=sent+pending;el(\"received\").textContent=received;if(s)el(\"status\").textContent=s;}\nfunction persist(){ls.setItem(\"miss.pending\",pending);ls.setItem(\"miss.sent\",sent);ls.setItem(\"miss.received\",received);ls.setItem(\"miss.last\",last);}\nasync function api(path,body){const r=await fetch(base+path+\"?id=\"+id,{method:body?\"POST\":\"GET\",headers:{Authorization:\"Bearer \"+key,...(body?{\"Content-Type\":\"application/json\"}:{})},body:body?JSON.stringify(body):undefined,cache:\"no-store\"});if(!r.ok)throw Error(\"HTTP \"+r.status);return r.json();}\nfunction schedule(){clearTimeout(timer);if(pending&&key)timer=setTimeout(sync,Math.max(0,5000-(Date.now()-last)));}\nasync function sync(){if(busy||!key)return;busy=true;try{if(pending&&Date.now()-last>=5000){if(!batch){batch={amount:Math.min(pending,10000),batchId:crypto.randomUUID()};ls.setItem(\"miss.batch\",JSON.stringify(batch));}let n=batch.amount;draw(\"Отправляем ♥ × \"+n);const d=await api(\"/miss\",batch);if(!d.success)throw Error(\"API\");pending=Math.max(0,pending-n);batch=null;ls.removeItem(\"miss.batch\");sent=Number(d.sent??sent+n);persist();draw(\"Отправлено ✓ × \"+n);}const d=await api(\"/stats\");sent=d.sent;received=d.received;persist();draw();}catch(e){draw(\"Ожидает сети / \"+e.message);}finally{busy=false;if(pending){clearTimeout(timer);timer=setTimeout(sync,Math.max(5000,5000-(Date.now()-last)));}}}\nel(\"heart\").onclick=()=>{if(!key){el(\"config\").hidden=false;draw(\"Введите API_KEY\");return;}pending++;last=Date.now();persist();draw(\"♥ × \"+pending+\" · отправка через 5 сек.\");schedule();};\nel(\"settings\").onclick=()=>{el(\"config\").hidden=!el(\"config\").hidden;};el(\"save\").onclick=()=>{key=el(\"key\").value.trim();if(!key)return;ls.setItem(\"miss.key\",key);el(\"key\").value=\"\";el(\"config\").hidden=true;sync();};if(!key)el(\"config\").hidden=false;draw();sync();window.addEventListener(\"online\",sync);document.addEventListener(\"visibilitychange\",()=>{if(!document.hidden)sync();});setInterval(()=>{if(!document.hidden)sync();},15000);\n</script></html>";
const MANIFEST="{\"name\":\"Miss You\",\"short_name\":\"Miss You\",\"start_url\":\"./\",\"display\":\"standalone\",\"background_color\":\"#171319\",\"theme_color\":\"#171319\",\"icons\":[{\"src\":\"icon.svg\",\"sizes\":\"any\",\"type\":\"image/svg+xml\"}]}";
const ICON="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 192 192\"><rect width=\"192\" height=\"192\" rx=\"40\" fill=\"#211c24\"/><path fill=\"#ff86a5\" d=\"M96 151 39 94C5 55 61 24 96 65c35-41 91-10 57 29Z\"/></svg>";
export default {
 async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;
 if(path==="/")return new Response("Miss You API v3 ❤️");
 if(path==="/ios")return Response.redirect(url.origin+"/ios/",302);
 if(request.method==="GET"&&path==="/ios/")return new Response(HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
 if(request.method==="GET"&&path==="/ios/manifest.json")return new Response(MANIFEST,{headers:{"Content-Type":"application/manifest+json"}});
 if(request.method==="GET"&&path==="/ios/icon.svg")return new Response(ICON,{headers:{"Content-Type":"image/svg+xml"}});
 if(path==="/telegram"&&request.method==="POST"){
 if(!env.WEBHOOK_SECRET||request.headers.get("X-Telegram-Bot-Api-Secret-Token")!==env.WEBHOOK_SECRET)return new Response("Unauthorized",{status:401});
 let update;try{update=await request.json();}catch{return new Response("Invalid JSON",{status:400});}
 const m=update.message,uid=String(m?.from?.id??"");
 if(m?.chat?.type==="private"&&Object.hasOwn(PARTNERS,uid)&&m.text?.trim()==="."){
 const rows=await env.DB.prepare("SELECT id,count FROM users WHERE id IN (?,?)").bind(uid,PARTNERS[uid]).all();
 const counts=Object.fromEntries(rows.results.map(r=>[r.id,r.count]));
 const sent=counts[uid]??0,received=counts[PARTNERS[uid]]??0;
 await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:m.chat.id,text:`Miss You ❤️\n\nТы скучал(а): ${sent}\nПо тебе скучали: ${received}\n\nВместе: ${sent+received} сердечек ❤️`})});
 }
 return new Response("OK");
 }
 if(!env.API_KEY||request.headers.get("Authorization")!==`Bearer ${env.API_KEY}`)return new Response("Unauthorized",{status:401});
 const id=url.searchParams.get("id");
 if(!Object.hasOwn(PARTNERS,id))return new Response("Unknown user",{status:400});
 const partner=PARTNERS[id];
 if(path==="/stats"&&request.method==="GET"){
 const rows=await env.DB.prepare("SELECT id,count FROM users WHERE id IN (?,?)").bind(id,partner).all();
 const counts=Object.fromEntries(rows.results.map(r=>[r.id,r.count]));
 return Response.json({sent:counts[id]??0,received:counts[partner]??0});
 }
 if(path==="/miss"&&request.method==="POST"){
 let body;try{body=await request.json();}catch{return new Response("Invalid JSON",{status:400});}
 const amount=body?.amount??1,batchId=body?.batchId??crypto.randomUUID();
 if(!Number.isInteger(amount)||amount<1||amount>10000||typeof batchId!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(batchId))return new Response("Invalid batch",{status:400});
 const user=await env.DB.prepare("SELECT count FROM users WHERE id=?").bind(id).first();
 if(!user)return new Response("User not found",{status:404});
 const [insert,read]=await env.DB.batch([
 env.DB.prepare("INSERT INTO miss_batches(user_id,batch_id,amount) VALUES(?,?,?) ON CONFLICT(user_id,batch_id) DO NOTHING").bind(id,batchId,amount),
 env.DB.prepare("SELECT b.amount,u.count FROM miss_batches b JOIN users u ON u.id=b.user_id WHERE b.user_id=? AND b.batch_id=?").bind(id,batchId)
 ]);
 const row=read.results[0];
 if(row.amount!==amount)return new Response("Batch conflict",{status:409});
 const duplicate=insert.meta.changes===0;
 let notified=false;
 if(!duplicate){try{const r=await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:partner,text:`Я скучаю по тебе ❤️ × ${amount}`})});notified=(await r.json()).ok===true;}catch{}}
 return Response.json({success:true,amount,sent:row.count,notified,duplicate});
 }
 return new Response("Not found",{status:404});
 }
};