// Scriptable widget. Run once in Scriptable to configure.
const base="https://miss-you.rusbich3.workers.dev", id="5742283407";
const keyName="missyou.api";
if(!config.runsInWidget){
 const a=new Alert(); a.title="Miss You"; a.addSecureTextField("API_KEY",Keychain.contains(keyName)?Keychain.get(keyName):""); a.addAction("Сохранить"); a.addCancelAction("Отмена");
 if(await a.presentAlert()===0 && a.textFieldValue(0).trim()) Keychain.set(keyName,a.textFieldValue(0).trim());
}
let data=null, status="Введите API_KEY";
const fm=FileManager.local(), cache=fm.joinPath(fm.documentsDirectory(),"missyou-stats.json");
try{if(fm.fileExists(cache)) data=JSON.parse(fm.readString(cache));}catch(e){}
if(Keychain.contains(keyName)){
 try{const r=new Request(base+"/stats?id="+id);r.headers={Authorization:"Bearer "+Keychain.get(keyName)};r.timeoutInterval=10;const d=await r.loadJSON();if(r.response.statusCode!==200||!Number.isFinite(d.sent)||!Number.isFinite(d.received))throw Error("API");data={...d,time:Date.now()};fm.writeString(cache,JSON.stringify(data));status="Обновлено "+new Date(data.time).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});}catch(e){status="Нет связи · сохранённые данные";}
}
const w=new ListWidget();w.backgroundColor=new Color("#211C24");w.setPadding(12,10,12,10);
function line(parent,t,size,color,bold=false){const x=parent.addText(t);x.font=bold?Font.boldSystemFont(size):Font.systemFont(size);x.textColor=new Color(color);x.centerAlignText();return x;}
line(w,"♥",29,"#FF86A5",true);w.addSpacer(5);
const row=w.addStack();row.layoutHorizontally();row.addSpacer();
for(const [n,label] of [[data?.sent,"Отправлено"],[data?.received,"Получено"]]){const c=row.addStack();c.layoutVertically();c.centerAlignContent();line(c,String(n??"—"),23,"#FFFFFF",true);line(c,label,10,"#D7BDC8");row.addSpacer();}
w.addSpacer(7);line(w,"Скучаю по тебе",11,"#FFB2C2");w.addSpacer(4);line(w,status,9,"#D7BDC8");
w.url=base+"/ios/";w.refreshAfterDate=new Date(Date.now()+15*60000);
Script.setWidget(w);if(!config.runsInWidget)await w.presentSmall();Script.complete();
