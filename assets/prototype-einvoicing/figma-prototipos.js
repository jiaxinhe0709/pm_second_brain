// Figma development plugin. Import manifest.json in Figma; do not run with Node.
async function main(){
 // Template nodes are optional. Copies and new files have different node IDs.
 const source=await figma.getNodeByIdAsync('37733:144229');
 const templateParent=await figma.getNodeByIdAsync('37733:143112');
 let page=templateParent;
 while(page&&page.type!=='PAGE')page=page.parent;
 if(!page)page=figma.currentPage;
 await figma.setCurrentPageAsync(page);
 const parent=templateParent&&templateParent.type==='FRAME'?templateParent:page;
 const screenWidth=source&&typeof source.width==='number'?Math.max(1179,source.width):1179;
 const screenHeight=source&&typeof source.height==='number'?Math.max(1050,source.height):1050;
 let fontName={family:'Segoe UI',style:'Regular'};
 try{await figma.loadFontAsync(fontName)}catch(error){fontName={family:'Inter',style:'Regular'};await figma.loadFontAsync(fontName)}
 let buttonSource=await figma.getNodeByIdAsync('23:596');
 if(buttonSource&&buttonSource.type==='COMPONENT'){
  try{for(const t of buttonSource.findAll(n=>n.type==='TEXT'))for(const s of t.getStyledTextSegments(['fontName']))await figma.loadFontAsync(s.fontName)}catch(error){buttonSource=null}
 }else buttonSource=null;
 const color=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
 const paint=h=>[{type:'SOLID',color:color(h)}];
 const C={ink:'#25382d',muted:'#617168',green:'#007e45',line:'#ccd6cf',pale:'#eaf5ee',white:'#ffffff',bg:'#f5f7f5',warn:'#fff1d5'};
 function text(p,s,size=14,c=C.ink,w){const n=figma.createText();n.fontName=fontName;n.fontSize=size;n.characters=s;n.fills=paint(c);p.appendChild(n);if(w){n.textAutoResize='HEIGHT';n.resize(w,n.height);}return n;}
 function stack(p,name,w,dir='VERTICAL',gap=12,pad=0){const n=figma.createFrame();n.name=name;n.layoutMode=dir;n.primaryAxisSizingMode='AUTO';n.counterAxisSizingMode='FIXED';n.itemSpacing=gap;n.paddingTop=n.paddingBottom=n.paddingLeft=n.paddingRight=pad;n.resize(w,10);n.fills=[];p.appendChild(n);return n;}
 function button(p,label,primary=false){let n;if(buttonSource&&buttonSource.type==='COMPONENT'){n=buttonSource.createInstance();p.appendChild(n);const ts=n.findAll(x=>x.type==='TEXT');if(ts[0])ts[0].characters=label;n.resize(Math.max(112,label.length*7+28),30);}else{n=stack(p,label,Math.max(112,label.length*7+28),'HORIZONTAL',8,7);text(n,label,13,primary?C.white:C.ink);}n.name=label;n.fills=paint(primary?C.green:C.white);n.strokes=paint(primary?C.green:'#a7b4aa');n.cornerRadius=3;if(primary)for(const t of n.findAll(x=>x.type==='TEXT'))t.fills=paint(C.white);return n;}
 async function go(n,target){await n.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:target.id,navigation:'NAVIGATE',transition:null,preserveScrollPosition:false}]}]);}

 async function openOverlay(node,target){await node.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:target.id,navigation:'OVERLAY',transition:null,preserveScrollPosition:false}]}]);}
 async function closeOverlay(node){await node.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'CLOSE'}]}]);}
 const board=figma.createFrame();board.name='Sage 50 - eInvoicing onboarding';parent.appendChild(board);
 const siblings=parent.children.filter(n=>n.id!==board.id);board.x=Math.max(3000,...siblings.map(n=>n.x+n.width+120));board.y=160;board.resize(5200,4200);board.fills=paint('#edf1ee');board.clipsContent=false;
 const heading=text(board,'Sage 50 - eInvoicing onboarding',26);heading.x=24;heading.y=20;
 const sub=text(board,'2 proposals · Public platform first · 5 platforms · Connect / Disconnect',15,C.muted);sub.x=24;sub.y=62;
 let idx=0;const roots=[];
 function screen(name){
  const f=figma.createFrame();board.appendChild(f);f.name=name;f.resize(screenWidth,screenHeight);f.x=24+(idx%4)*1260;f.y=130+Math.floor(idx/4)*1200;idx++;f.fills=paint(C.white);f.strokes=paint(C.line);f.clipsContent=true;
  const chrome=stack(f,'Company maintenance',f.width,'VERTICAL',10,10);chrome.fills=paint(C.bg);
  text(chrome,'Company maintenance',16);const toolbar=stack(chrome,'Company actions',1139,'HORIZONTAL',16);toolbar.counterAxisAlignItems='CENTER';text(toolbar,'New',13);const save=button(toolbar,'Save',true);text(toolbar,'Delete     Find                                         Options     Docs     Exit',13);
  text(chrome,'Code: 01       Company: DEMO COMPANY LTD',14);
  text(chrome,'General      Accounting      Invoicing      eInvoicing',13,C.green);
  const content=stack(f,'Platform connections',1139,'VERTICAL',12,20);content.x=20;content.y=145;content.resize(1139,880);content.primaryAxisSizingMode='FIXED';content.fills=paint(C.white);
  const label=text(board,name,18);label.x=f.x;label.y=f.y-36;
  return {f,content,save};
 }
 const names=['Public platform','Platform 2','Platform 3','Platform 4','Platform 5'];
 const initial=names.map(()=>false);
 function title(p,s){text(p,'eInvoicing platforms',18);text(p,s,13,C.muted,1080);}
 function badge(p,s,ok=false){const b=stack(p,s,190,'HORIZONTAL',4,5);b.fills=paint(ok?C.pale:C.bg);b.cornerRadius=3;text(b,s,12,ok?C.green:C.muted);return b;}
 const pending=[];
 function table(p,state){const h=stack(p,'Table header',1099,'HORIZONTAL',20,8);h.fills=paint(C.bg);for(const [s,w]of [['Platform',300],['Connection status',220],['Platform usage',220],['Action',220]])text(h,s,12,C.muted,w);
 names.forEach((name,i)=>{const r=stack(p,name,1099,'HORIZONTAL',20,7);r.fills=paint(C.white);r.strokes=paint('#e0e6e1');text(r,name,13,C.ink,300);text(r,state[i]?'Connected':'Not connected',13,state[i]?C.green:C.muted,220);text(r,state[i]?'Send & receive':'—',13,C.ink,220);pending.push({node:button(r,state[i]?'Disconnect':'Connect'),platform:i,connected:state[i],kind:0});});
}
 function selector(p,state,index){const split=stack(p,'Selector and details',1099,'HORIZONTAL',18);const list=stack(split,'Platforms',340,'VERTICAL',5);
 names.forEach((name,i)=>{const row=stack(list,name,340,'HORIZONTAL',8,8);row.fills=paint(i===index?C.pale:C.bg);text(row,name+' · '+(state[i]?'Send & receive':'Not connected'),12);pending.push({node:row,select:i,state:state.slice()});});
 const detail=stack(split,'Connection details',720,'VERTICAL',16,18);detail.strokes=paint(C.line);text(detail,names[index],18);badge(detail,state[index]?'Connected':'Not connected',state[index]);pending.push({node:button(detail,state[index]?'Disconnect':'Connect'),platform:index,connected:state[index],kind:1});text(detail,state[index]?'Usage: Send & receive. Send: Signing certificate. Receive: Reception certificate.':'Connect through the service window to exchange electronic invoices.',13,C.muted,660);
 }
 const certAddButtons=[];
 function nativeCertificates(p,populated=false,layout=0){const area=stack(p,'Company certificates',1099,'VERTICAL',8,12);area.strokes=paint(C.line);const head=stack(area,'Certificate actions',1060,'HORIZONTAL',12);text(head,'Company certificates',16,C.ink,760);certAddButtons.push(button(head,'Add certificate'));
 const viewport=figma.createFrame();area.appendChild(viewport);viewport.name='Certificates · Two visible rows · Scroll vertically';viewport.resize(1060,132);viewport.clipsContent=true;viewport.overflowDirection='VERTICAL';viewport.fills=paint(C.white);
 const rows=stack(viewport,'Certificate table',1060,'VERTICAL',0);const header=stack(rows,'Header',1060,'HORIZONTAL',12,6);header.fills=paint(C.bg);text(header,'Certificate',12,C.muted,360);text(header,'Default',12,C.muted,90);text(header,'Used by',12,C.muted,390);text(header,'Action',12,C.muted);
 const values=populated?[['Signing certificate','company-signing.pfx'],['Reception certificate','company-reception.pfx']]:[['',''],['','']];
 for(const [name,file]of values){const row=stack(rows,name||'Empty certificate slot',1060,'HORIZONTAL',12,8);row.resize(1060,48);row.primaryAxisSizingMode='FIXED';text(row,name?(name+' · '+file):' ',12,C.ink,360);text(row,name==='Signing certificate'?'☑':'☐',13,C.green,90);text(row,name?'Available for assignment':' ',12,C.muted,390);if(name)button(row,'Remove');}}
 const companySwitches=[],saveButtons=[];
 function view(kind,state,index=0,note='',hasCertificates=state.some(Boolean),certificateLayout=0) {const s=screen((kind===0?'Compact table':'Selector + details')+(note?' · '+note:'')+(kind===1?' · '+names[index]:''));const toggle=text(s.content,'☑ Enable eInvoicing for this company',15);companySwitches.push({node:toggle,kind});nativeCertificates(s.content,hasCertificates,certificateLayout);text(s.content,'eInvoicing platforms',16);if(kind===0)table(s.content,state);else selector(s.content,state,index);saveButtons.push({node:s.save,kind});return s.f;}
 // Native state screens represent connection results; the HTML demo supports arbitrary combinations.
 const selectorViews=names.map((_,i)=>view(1,initial,i));
 const tableRoot=view(0,initial);
 const certificateViews=[view(0,initial,0,'Certificates · Compact table',true)];
 const upload=screen('Add company certificate · Select file');text(upload.content,'Add company certificate',20);text(upload.content,'Certificate name',13);text(upload.content,'Company signing certificate',14);text(upload.content,'Certificate file',13);const choose=button(upload.content,'Choose certificate');text(upload.content,'No certificate selected.',13,C.muted);text(upload.content,'Certificate password',13);text(upload.content,'•••••••• · Enter if password-protected',14);const uploadCancel=button(upload.content,'Cancel');
 const chosen=screen('Add company certificate · File selected');text(chosen.content,'Add company certificate',20);text(chosen.content,'Company signing certificate · company-signing.pfx',14);text(chosen.content,'Certificate password: ••••••••',14);const add=button(chosen.content,'Add certificate',true);await go(choose,chosen.f);const defaultQuestion=screen('Default certificate · Question');text(defaultQuestion.content,'No default certificate is configured.',18);text(defaultQuestion.content,'Would you like to use this certificate as the default certificate?',14);const noDefault=button(defaultQuestion.content,'No');const yesDefault=button(defaultQuestion.content,'Yes',true);await go(noDefault,certificateViews[0]);await go(yesDefault,certificateViews[0]);await openOverlay(add,defaultQuestion.f);await closeOverlay(uploadCancel);
 const connectTargets=[[],[]],disconnectTargets=[[],[]];
 for(let kind=0;kind<2;kind++)for(let i=0;i<5;i++){
  const on=initial.slice();on[i]=true;
  const connected=view(kind,on,i,names[i]+' connected successfully');
  const disconnected=view(kind,initial,i,names[i]+' disconnected',true);disconnectTargets[kind][i]=disconnected;
  let authentication=null;
  if(i>0){authentication=screen((kind===0?'Table':'Selector')+' · '+names[i]+' · Credentials');text(authentication.content,'Authentication',16);text(authentication.content,'Username',13);text(authentication.content,'demo.user',14);text(authentication.content,'Password',13);text(authentication.content,'••••••••••••',14);const cancelAuth=button(authentication.content,'Cancel');authentication.cancel=cancelAuth;}
  const variants=[];
  for(const usage of ['Send','Receive','Send & receive']){
   const service=screen((kind===0?'Table':'Selector')+' · '+names[i]+' · '+usage);text(service.content,'Connect · '+names[i],20);
   if(i>0){const auth=stack(service.content,'Authentication',1040,'HORIZONTAL',12);text(auth,'Authentication · Credentials configured',16);const change=button(auth,'Change credentials');await openOverlay(change,authentication.f);}else text(service.content,'The public platform uses company certificates. No username or password is required.',14,C.muted,1040);
   text(service.content,'Platform usage',16);const usages=stack(service.content,'Usage choices',1040,'HORIZONTAL',12);const usageButtons=['Send','Receive','Send & receive'].map(label=>button(usages,label,label===usage));
   text(service.content,'Certificates by usage',16);text(service.content,'Choose a configured company certificate for each direction. The same certificate may be used for both.',13,C.muted,1040);
   const certificateButtons=[];
   const sendSlot=stack(service.content,'Send certificate slot',1040,'VERTICAL',8);sendSlot.resize(1040,82);sendSlot.primaryAxisSizingMode='FIXED';if(usage!=='Receive'){text(sendSlot,'Send certificate',13);text(sendSlot,'○ Sage certificate     ◉ Company certificate',12);certificateButtons.push(button(sendSlot,'Signing certificate (Default) ▾'));}
   const receiveSlot=stack(service.content,'Receive certificate slot',1040,'VERTICAL',8);receiveSlot.resize(1040,82);receiveSlot.primaryAxisSizingMode='FIXED';if(usage!=='Send'){text(receiveSlot,'Receive certificate',13);text(receiveSlot,'○ Sage certificate     ◉ Company certificate',12);certificateButtons.push(button(receiveSlot,'Signing certificate (Default) ▾'));}
   text(service.content,'☐ Sign the eInvoicing file before sending',13);const actions=stack(service.content,'Connection actions',1040,'HORIZONTAL',12);const cancel=button(actions,'Cancel');const connect=button(actions,'Connect',true);await go(cancel,kind===0?certificateViews[0]:selectorViews[i]);await go(connect,connected);
   const menu=screen(names[i]+' · Configured certificates');text(menu.content,'Choose a company certificate',20);for(const name of ['Signing certificate (Default)','Reception certificate']){const option=button(menu.content,name);await go(option,service.f);}for(const b of certificateButtons)await go(b,menu.f);
   variants.push({service,usageButtons});
  }
  for(const v of variants)for(let j=0;j<3;j++)await go(v.usageButtons[j],variants[j].service.f);
  if(authentication){const save=button(authentication.content,'Save credentials',true);await go(save,variants[2].service.f);
  const unconfigured=variants[2].service.f.clone();board.appendChild(unconfigured);unconfigured.name=names[i]+' · Credentials not configured';unconfigured.x=24+(idx%4)*1260;unconfigured.y=130+Math.floor(idx/4)*1200;idx++;
  const label=unconfigured.findOne(n=>n.type==='TEXT'&&n.characters==='Authentication · Credentials configured');if(label)label.characters='Authentication · Credentials not configured';
  const change=unconfigured.findOne(n=>n.name==='Change credentials');if(change){const texts=change.findAll(n=>n.type==='TEXT');for(const t of texts)t.characters='Configure credentials';change.name='Configure credentials';await openOverlay(change,authentication.f);}
  const connect=unconfigured.findOne(n=>n.name==='Connect');if(connect){connect.opacity=0.4;await connect.setReactionsAsync([]);}
  await closeOverlay(authentication.cancel);connectTargets[kind][i]=unconfigured;
 }else connectTargets[kind][i]=variants[2].service.f;
 }
 for(const b of certAddButtons)await openOverlay(b,upload.f);
 for(const item of pending){if(item.select!==undefined)await go(item.node,selectorViews[item.select]);else await go(item.node,item.connected?disconnectTargets[item.kind][item.platform]:connectTargets[item.kind][item.platform]);}
 // Post-save bulk setup: native editable tables with connected-platform and format menus.
 const customerData=[['C0001','Northside Retail Ltd',true],['C0002','Central Office Supplies Ltd',true],['C0003','Alex Morgan',false],['C0004','Atlantic Trading Ltd',false],['C0005','Riverside Services Ltd',true]];
 const supplierData=[['S0001','Metro Logistics Ltd',true],['S0002','Regional Packaging Ltd',true],['S0003','Taylor Reed',false],['S0004','Overseas Components Ltd',false],['S0005','Local Energy Ltd',true]];
 const bulkViews=[];
 for(let kind=0;kind<2;kind++){
  const base=kind===0?tableRoot:selectorViews[0];
  const disabled=screen((kind===0?'Table':'Selector')+' · eInvoicing disabled');const enable=text(disabled.content,'☐ Enable eInvoicing for this company',15);text(disabled.content,'Enable eInvoicing to configure platforms.',14,C.muted);const disabledSave=disabled.save;await go(disabledSave,disabled.f);
  roots.push(disabled.f);
  const disabledReturn=disabled.f;
  // Recreate the supplied five-screen reference as editable English UI.
  const wizardScreens=[];
  const labels=['Welcome','Company details','Sage account','Connection'];
  function wizardFrame(name,step){
   const frame=figma.createFrame();board.appendChild(frame);frame.name=(kind===0?'Table':'Selector')+' · SXP · '+name;frame.resize(1179,860);frame.x=24+(idx%4)*1260;frame.y=130+Math.floor(idx/4)*1200;idx++;frame.fills=paint(C.white);
   const header=stack(frame,'Cloud services header',1179,'HORIZONTAL',24,20);header.fills=paint('#000000');text(header,'Configure cloud services',22,C.white,1000);text(header,'Sage',25,'#00dc50');
   const side=stack(frame,'Onboarding steps',235,'VERTICAL',24,20);side.x=0;side.y=100;labels.forEach((label,i)=>text(side,(i<step?'✓  ':i===step?'➜  ':'○  ')+label,14,i<step?C.green:i===step?'#0059d6':C.muted));
   const body=stack(frame,'Wizard content',900,'VERTICAL',16,18);body.x=250;body.y=100;
   const footer=stack(frame,'Wizard actions',1179,'HORIZONTAL',12,16);footer.x=0;footer.y=790;footer.paddingLeft=270;footer.fills=paint(C.bg);
   return {frame,body,footer};
  }
  const welcome=wizardFrame('Welcome',0);text(welcome.body,'Welcome to Sage cloud services!',22);text(welcome.body,'This wizard will guide you through setting up your company to use Sage cloud services.',14,C.ink,840);text(welcome.body,'Cloud services bring new features to Sage 50, such as Sage Expenses, to automate employee expense management.',14,C.ink,840);text(welcome.body,'Complete the following steps to connect your company:\n• Company details from Sage 50 will be used in cloud services.\n• Your Sage account will manage cloud services and user permissions.',14,C.ink,840);text(welcome.body,'Select Next to continue.',14);const welcomeNext=button(welcome.footer,'Next',true);const welcomeCancel=button(welcome.footer,'Cancel');
  const details=wizardFrame('Company details',1);text(details.body,'Company details',22);text(details.body,'Review your company details before configuring cloud services. Use Company maintenance to make changes.',14,C.ink,840);
  for(const [label,value]of [['Name','DEMO COMPANY LTD'],['Tax ID','B12345678'],['Address','Demo Street 10'],['Postcode / City','08110 · Montcada i Reixac'],['Province / Country','Barcelona · ES'],['Phone / Mobile','930000000 · 600000000'],['Email','company@example.com'],['Website','www.example.com']]){const row=stack(details.body,label,850,'HORIZONTAL',12);text(row,label,13,C.muted,180);text(row,value,13,C.ink,640);}
  text(details.body,'To use Sage cloud services, company data must be synchronised to the cloud under Sage’s data processing agreement. By continuing, you acknowledge that you are authorised to act for this company.',12,C.muted,840);const detailsBack=button(details.footer,'Back');const detailsNext=button(details.footer,'Next',true);const detailsCancel=button(details.footer,'Cancel');
  const account=wizardFrame('Sage account',2);text(account.body,'Sage account',22);text(account.body,'Your Sage account is required to set up cloud services. Select Verify before continuing.',14,C.ink,840);text(account.body,'Sage account:     demo.account@example.com',15);const verify=button(account.body,'Verify',true);const accountBack=button(account.footer,'Back');const accountNext=button(account.footer,'Next');accountNext.opacity=0.4;const accountCancel=button(account.footer,'Cancel');
  const verified=wizardFrame('Sage account verified',2);text(verified.body,'Sage account',22);text(verified.body,'Sage account:     demo.account@example.com',15);text(verified.body,'The Sage account has been verified. Select Next to continue.',14,C.green);const verifiedBack=button(verified.footer,'Back');const verifiedNext=button(verified.footer,'Next',true);const verifiedCancel=button(verified.footer,'Cancel');
  const process=wizardFrame('Connection process',3);text(process.body,'Connection process',22);text(process.body,'Your company will now be connected to Sage cloud services. Select Connect to start.',14,C.ink,840);const emptyLog=stack(process.body,'Connection log',840,'VERTICAL',12,16);emptyLog.resize(840,300);emptyLog.fills=paint(C.bg);text(emptyLog,'Ready to connect.',13,C.muted);const processBack=button(process.footer,'Back');const processConnect=button(process.footer,'Connect',true);const processCancel=button(process.footer,'Cancel');
  const completed=wizardFrame('Connection completed',3);text(completed.body,'Connection process',22);const log=stack(completed.body,'Connection log',840,'VERTICAL',12,16);log.fills=paint(C.bg);text(log,'Configuring cloud services…\nRetrieving company information…\nConnecting the company…\nThe process completed successfully.',14,C.ink,800);const progress=stack(completed.body,'Connection progress · 100%',840,'HORIZONTAL',8,6);progress.fills=paint('#3caa36');text(progress,'100%',12,C.white);const success=stack(completed.body,'Success confirmation',600,'VERTICAL',20,20);success.fills=paint(C.white);success.strokes=paint(C.line);text(success,'Configure cloud services',14);text(success,'The process completed successfully.',16);const accept=button(success,'Accept',true);
  const sxpChoice=screen((kind===0?'Table':'Selector')+' · Company SXP connection');text(sxpChoice.content,'Company SXP connection',20);const alreadyConnected=button(sxpChoice.content,'Company already connected to SXP');const notConnected=button(sxpChoice.content,'Company not connected to SXP');await go(alreadyConnected,base);await go(notConnected,welcome.frame);
  await go(enable,sxpChoice.f);await go(welcomeNext,details.frame);await go(detailsBack,welcome.frame);await go(detailsNext,account.frame);await go(verify,verified.frame);await go(accountBack,details.frame);await go(verifiedBack,details.frame);await go(verifiedNext,process.frame);await go(processBack,verified.frame);await go(processConnect,completed.frame);await go(accept,base);
  for(const cancel of [welcomeCancel,detailsCancel,accountCancel,verifiedCancel,processCancel])await go(cancel,disabledReturn);
  for(const entry of companySwitches.filter(x=>x.kind===kind))await go(entry.node,disabled.f);
  const screens=[];
  for(let tab=0;tab<2;tab++)for(const privateExample of [false,true]){
   const form=screen((kind===0?'Table':'Selector')+' · Bulk setup · '+(tab===0?'Customers':'Suppliers')+(privateExample?' · Private platform':' · Public platform'));text(form.content,'Bulk eInvoicing setup',20);text(form.content,'Domestic businesses are preselected. Public platform is the default company platform.',13,C.muted,1080);
   const tabs=stack(form.content,'Contact tabs',1099,'HORIZONTAL',12);const customers=button(tabs,'Customers');const suppliers=button(tabs,'Suppliers');
   text(form.content,tab===0?'Sending platform: connected company platforms configured for Send or Send & receive.':'Receiving platform: connected company platforms configured for Receive or Send & receive.',12,C.muted,1080);
   const h=stack(form.content,'Table header',1099,'HORIZONTAL',8,6);
   const nameWidth=190,platformWidth=200;
   const cols=[['Enable',50],['Code',80],['Name',nameWidth],[tab===0?'Sending platform':'Receiving platform',platformWidth],...(true?(tab===0?[['Format',110],['Destination platform',230]]:[['Origin platform',300]]):[])];
   for(const [label,width]of cols)text(h,label,12,C.muted,width);
   const data=tab===0?customerData:supplierData,drops=[];
   for(let rowIndex=0;rowIndex<data.length;rowIndex++){const [code,name,checked]=data[rowIndex];const row=stack(form.content,code,1099,'HORIZONTAL',8,6);row.fills=paint(C.bg);text(row,checked?'☑':'☐',15,C.green,50);text(row,code,13,C.ink,80);text(row,name,12,C.ink,nameWidth);const isPrivate=privateExample&&rowIndex===0;const platform=button(row,isPrivate?'Platform 2 ▾':'Public platform ▾');platform.resize(platformWidth,30);drops.push({node:platform,type:'platform'});
    if(true){if(isPrivate){if(tab===0){const format=button(row,'UBL ▾');format.resize(110,30);drops.push({node:format,type:'format'});}const route=button(row,'Public platform ▾');route.resize(tab===0?230:300,30);drops.push({node:route,type:'route'});}else{if(tab===0)text(row,'Not required',12,C.muted,110);text(row,'Not required',12,C.muted,tab===0?230:300);}}
   }
   text(form.content,tab===0?'Private sending platform defaults: UBL · Public platform as destination.':'Private receiving platform default: Public platform as origin.',12,C.muted,1080);
   text(form.content,'You can make any changes later in Customer maintenance and Supplier maintenance.',13,C.muted,1080);
   const footer=stack(form.content,'Footer actions',1099,'HORIZONTAL',12);footer.primaryAxisAlignItems='MAX';const cancel=button(footer,'Cancel');const accept=button(footer,'Accept',true);
   screens.push({form,customers,suppliers,cancel,accept,drops,tab,privateExample});
  }
  const result=screen((kind===0?'Table':'Selector')+' · Bulk settings saved');text(result.content,'eInvoicing settings saved for selected customers and suppliers.',18);const finish=button(result.content,'Close',true);await go(finish,base);
  for(const item of screens){await go(item.customers,screens[0].form.f);await go(item.suppliers,screens[2].form.f);await go(item.cancel,base);await go(item.accept,result.f);
   for(const d of item.drops){const menu=screen((kind===0?'Table':'Selector')+' · '+(d.type==='route'?(item.tab===0?'Destination':'Origin'):d.type)+' choices');text(menu.content,d.type==='platform'?(item.tab===0?'Sending platforms':'Receiving platforms'):d.type==='format'?'Customer invoice formats':'All routing platforms · 15 options',20);
    const values=d.type==='platform'?['Public platform','Platform 2']:d.type==='format'?['UBL','Facturae','EDIFACT','CII']:['Public platform',...Array.from({length:14},(_,i)=>'Platform '+(i+2))];
    for(let index=0;index<values.length;index++){const option=button(menu.content,values[index]);await go(option,d.type==='platform'?screens[item.tab*2+(index===0?0:1)].form.f:item.form.f);}const back=button(menu.content,'Back');await go(back,item.form.f);await go(d.node,menu.f);}
  }
  bulkViews[kind]=screens[0].form.f;
 }
 for(const item of saveButtons)await go(item.node,bulkViews[item.kind]);
 // Third company layout: configure selected platforms by sending/receiving direction.
 const byDirection=screen('Company · Send / Receive');text(byDirection.content,'☑ Enable eInvoicing for this company',15);nativeCertificates(byDirection.content,true);text(byDirection.content,'eInvoicing platforms',16);
 const panels=stack(byDirection.content,'Send and Receive',1099,'HORIZONTAL',12);
 for(const direction of ['Send','Receive']){const panel=stack(panels,direction,540,'VERTICAL',10,12);panel.strokes=paint(C.line);text(panel,direction,16);const groupActions=stack(panel,'Platform actions',510,'HORIZONTAL',8);const addPlatform=button(groupActions,'Add platform');const removePlatform=button(groupActions,'Remove platform');removePlatform.opacity=0.4;text(panel,'No platforms selected for '+direction.toLowerCase()+'.',13,C.muted);
  const picker=screen('Select platform · '+direction);text(picker.content,direction+' invoices · Choose a platform',20);await go(addPlatform,picker.f);
  for(let index=0;index<5;index++){const pick=button(picker.content,names[index]);const settings=screen(direction+' · '+names[index]);text(settings.content,'Configure · '+names[index],20);text(settings.content,direction+' invoices',14,C.muted);
   if(index===0){text(settings.content,'Certificate',13);text(settings.content,'○ Sage certificate     ◉ Company certificate',12);button(settings.content,'Signing certificate (Default) ▾');text(settings.content,'Choose a previously configured company certificate.',12,C.muted);}else{text(settings.content,'Authentication · Credentials not configured',15);const configure=button(settings.content,'Configure credentials');const auth=screen(direction+' · Credentials · '+names[index]);text(auth.content,'Username',13);text(auth.content,'demo.user',14);text(auth.content,'Password',13);text(auth.content,'••••••••',14);const acceptAuth=button(auth.content,'Save credentials',true);await go(acceptAuth,settings.f);await openOverlay(configure,auth.f);const cancelAuth=button(auth.content,'Cancel');await closeOverlay(cancelAuth);}
   if(index>0){text(settings.content,direction+' certificate',13);text(settings.content,'○ Sage certificate     ◉ Company certificate',12);button(settings.content,'Signing certificate (Default) ▾');}
   if(direction==='Send')text(settings.content,'☐ Sign the eInvoicing file before sending',13);
   const save=button(settings.content,'Save',true);const cancel=button(settings.content,'Cancel');await go(pick,settings.f);await go(save,byDirection.f);await go(cancel,byDirection.f);
  }
  const back=button(picker.content,'Cancel');await go(back,byDirection.f);
 }
 await go(byDirection.save,bulkViews[0]);roots.push(byDirection.f);
 for(const frame of board.children.filter(n=>n.type==='FRAME'&&n.name!=='Footer actions')){
  const content=frame.children.find(n=>n.name==='Platform connections');if(!content)continue;
  const isCompany=content.children.some(n=>n.name==='Company certificates');
  if(isCompany){content.itemSpacing=8;content.paddingTop=content.paddingBottom=12;content.resize(1139,560);frame.resize(frame.width,730);}
  else if(/Bulk setup/.test(frame.name)){content.resize(1139,660);frame.resize(frame.width,830);}
  else if(/Credentials/.test(frame.name)&&!content.findOne(n=>n.name==='Platform usage')){content.resize(1139,380);frame.resize(frame.width,550);}
  else if(/Add company certificate/.test(frame.name)){content.resize(1139,450);frame.resize(frame.width,620);}
  else if(/Send|Receive|receive/.test(frame.name)){content.resize(1139,650);frame.resize(frame.width,820);}
 }
 const rows=Math.ceil(idx/4);const boardRight=Math.max(5200,...board.children.map(n=>n.x+n.width+100));const boardBottom=Math.max(rows*1200+180,...board.children.map(n=>n.y+n.height+120));board.resize(boardRight,boardBottom);if(parent.type==='FRAME')parent.resize(Math.max(parent.width,board.x+board.width+100),Math.max(parent.height,board.y+board.height+100));
 const note=text(board,'Concept prototype · Service interface and API results are simulated · Private platform names are placeholders',13,C.muted,4800);note.x=24;note.y=board.height-50;
 // Replace only the earlier generated prototype boards, preserving the original maintenance screen.
 const oldBoards=parent.children.filter(n=>n.id!==board.id&&['Propuestas · Plataformas eInvoicing','eInvoicing · Connection proposals · v2','E'+'-invoicing · Connection proposals · v2','Sage 50 - eInvoicing onboarding'].includes(n.name));
 const oldIds=new Set(oldBoards.flatMap(n=>[n.id,...n.findAll(()=>true).map(c=>c.id)]));
 page.flowStartingPoints=[...page.flowStartingPoints.filter(p=>!oldIds.has(p.nodeId)),...roots.map((f,i)=>({nodeId:f.id,name:['Compact table','Selector + details','Send / Receive'][i]}))];
 for(const oldBoard of oldBoards)oldBoard.remove();
 page.selection=roots;figma.viewport.scrollAndZoomIntoView(roots);figma.closePlugin('eInvoicing proposals added to '+page.name+'.');
}
if(typeof figma==='undefined'){
 console.error('This script is a Figma plugin. In Figma desktop, use Plugins > Development > Import plugin from manifest and select manifest.json. For the interactive browser demo, open prototipos-einvoicing.html.');
}else main().catch(e=>{console.error(e);figma.closePlugin('Could not complete the update: '+e.message)});
