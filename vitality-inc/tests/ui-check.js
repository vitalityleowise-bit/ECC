'use strict';
/* Tès ekran yo (telefòn ak òdinatè): node build.js --test && node tests/ui-check.js. Done yo envante. */
const { chromium } = require('playwright');
const path = require('path');

const PAGE = 'file://' + path.join(__dirname, '..', 'dist', 'VITALITY-INC-test.html');
const SHOTS = process.env.SHOTS || '';

(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'  ok ':'  BAD ')+m);if(!c)bad++;};
for(const [n,w,h] of [['ph',390,844],['pc',1366,820]]){
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:n==='ph',isMobile:n==='ph'});const g=await ctx.newPage();const errs=[];g.on('pageerror',e=>errs.push(e.message));g.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await g.goto(PAGE);if(SHOTS)await g.screenshot({path:path.join(SHOTS,n+'-0.png')});
 await g.click('#w-new');await g.fill('#p1','kout');await g.fill('#p2','kout');await g.click('button[type=submit]');await g.waitForSelector('#lk-err:not(.hide)');ok(true,n+' modpas kout refize');
 await g.fill('#p1','Bèl-Modpas-26');await g.fill('#p2','Bèl-Modpas-26');await g.click('button[type=submit]');await g.waitForSelector('.rcode');if(SHOTS)await g.screenshot({path:path.join(SHOTS,n+'-1.png')});
 const code=(await g.$$eval('.rcode span',l=>l.map(x=>x.textContent))).join('-');await g.fill('#cc',code.slice(-4));await g.click('button[type=submit]');await g.waitForSelector('.nav',{state:'attached'});
 await g.evaluate(()=>window.T(`(()=>{const d=today();const back=(n)=>addDays(d,-n);
  const a=addClient(DB,{name:'MUSO Solèy Leve',members:32,contact:'Kontak A',phone:'4000 0001',startDate:back(70),freeMonths:0});const c=addClient(DB,{name:'MUSO Tèt Ansanm',members:75,phone:'4000 0002',startDate:back(20)});addClient(DB,{name:'MUSO Men Nan Men',members:20,follow:d});
  const i=installInvoice(DB,a.id,back(60));recordPayment(DB,{invoiceId:i.id,amount:i.net,method:'531',date:back(58)});installInvoice(DB,c.id,back(25));
  setTech(DB,a.id,{url:'x.web.app',version:'4.3.8'});DB.settings.vsm.lastApp='4.3.9';addTicket(DB,{clientId:a.id,title:'Yon manm pa ka konekte',kind:'koneksyon',urgent:true,date:back(1)});addPaper(DB,{name:'Patant',exp:addDays(d,20)});save();render();})()`));
 const pages=await g.evaluate(()=>window.T('Object.keys(PAGES)'));const wide=[];
 for(const p of pages){const prm=p==='client'?'DB.vsm.clients[0].id':p==='ticket'?'DB.vsm.tickets[0].id':p==='invoice'?'DB.vsm.invoices[0].id':'null';
  const r=await g.evaluate(([p,q])=>{try{window.T('go('+JSON.stringify(p)+','+q+')');return document.documentElement.scrollWidth-innerWidth}catch(e){return e.message}},[p,prm]);if(r!==0)wide.push(p+':'+r);await g.waitForTimeout(60);if(SHOTS)await g.screenshot({path:path.join(SHOTS,n+'-p-'+p+'.png')});}
 ok(!wide.length,n+' '+pages.length+' paj, debòde: '+wide.join(', '));
 for(const q of ['Kiyès ki dwe m lajan?','Yon manm pa ka konekte','Combien d’argent ai-je ?','Quel est le résultat du mois ?','ki pri plan yo','mizajou a pa rive','MUSO Solèy Leve','kisa pou m fè jodi a'])console.log('   ',q,'=>',(await g.evaluate(q=>{const d=document.createElement('div');d.innerHTML=window.T('answer('+JSON.stringify(q)+')');return d.textContent.slice(0,150)},q)));
 await g.evaluate(()=>window.T('SAVING'));const raw=await g.evaluate(()=>JSON.stringify(localStorage));ok(Object.keys(JSON.parse(raw)).join()==='vitality-inc-kof'&&Object.keys(JSON.parse(JSON.parse(raw)['vitality-inc-kof'])).sort().join()==='app,at,ct,format,head,iv'&&!/MUSO|Solèy|Kontak|4000 0001/.test(raw),n+' pa gen done an klè nan aparèy la');
 const bk=await g.evaluate(()=>window.T('backupText()'));ok(!/MUSO/.test(bk),n+' sovgad chifre');
 await g.evaluate(()=>window.T('lockNow()'));for(let i=0;i<5;i++){await g.fill('#p1','move'+i);await g.click('button[type=submit]');await g.waitForFunction(()=>!document.querySelector('button[type=submit]').disabled)}
 ok(/Tann/.test(await g.textContent('#lk-err')),n+' 5 esè: '+await g.textContent('#lk-err'));
 await g.evaluate(()=>localStorage.removeItem('vitality-inc-ese'));await g.reload();await g.click('#lk-r');await g.fill('#rc',code.toLowerCase());await g.fill('#p1','Lòt-Modpas-27');await g.fill('#p2','Lòt-Modpas-27');await g.click('button[type=submit]');await g.waitForSelector('.nav',{state:'attached'});
 ok(await g.evaluate(()=>window.T('DB.vsm.clients.length'))===3,n+' kòd sekou louvri done yo');
 await g.waitForTimeout(300);await g.reload();await g.fill('#p1','Lòt-Modpas-27');await g.click('button[type=submit]');await g.waitForSelector('.nav',{state:'attached'});ok(true,n+' nouvo modpas mache');
 const c2=await b.newContext({viewport:{width:w,height:h}});const g2=await c2.newPage();await g2.goto(PAGE);await g2.setInputFiles('#rs',{name:'a.vitality',mimeType:'text/plain',buffer:Buffer.from(bk)});await g2.waitForSelector('#p1');await g2.fill('#p1','Bèl-Modpas-26');await g2.click('button[type=submit]');await g2.waitForSelector('.nav',{state:'attached'});ok(await g2.evaluate(()=>window.T('DB.vsm.clients.length'))===3,n+' sovgad retabli sou yon lòt aparèy');
 ok(!errs.length,n+' erè konsòl: '+errs.slice(0,4).join(' | '));await ctx.close();await c2.close();}
await b.close();console.log(bad?bad+' PWOBLÈM':'TOUT BON');process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1)});
