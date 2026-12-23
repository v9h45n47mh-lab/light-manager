/* Integration regression checks against the actual locally bundled module. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'test-results'),{recursive:true});
const version=JSON.parse(fs.readFileSync(path.join(root,'custom_components/light_manager/manifest.json'))).version;
const fixture=JSON.parse(execFileSync('python3',['-c',`import sys,json;sys.path.insert(0,'tests');from test_engine import fixture,program,action;print(json.dumps(fixture(program('Evening','time',[action('on'),action('off',mode='off')]),program('Second','time',[action('second')]),program('Motion','motion',[action('motion',sensors=['binary_sensor.bewegung'])],pause_in_vacation=True))))`],{cwd:root,encoding:'utf8'}));
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/'){res.setHeader('Content-Type','text/html');res.end('<html lang="de"><style>body{margin:12px;font-family:Arial;--primary-color:#81d4fa}light-manager-card{display:block;max-width:800px;margin:auto}</style><light-manager-card></light-manager-card></html>');return;}
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.statusCode=404;res.end();return;}
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'application/octet-stream');
 res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:1000},locale:'de-DE'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.addScriptTag({type:'module',url:'/custom_components/light_manager/frontend/light-manager-card.js'});
 await page.waitForFunction(()=>customElements.get('light-manager-card'));
 await page.exposeFunction('validateConfig',config=>{
  const result=JSON.parse(execFileSync('python3',['tests/validate_ui.py'],{cwd:root,input:JSON.stringify(config),encoding:'utf8'}));
  if(!result.ok)throw Error(result.error);
 });
 await page.evaluate(({fixture,version})=>{
  const catalog=[
   {entity:'light.flur',name:'Hall light',state:'off',attributes:{supported_color_modes:['color_temp','rgb'],min_color_temp_kelvin:2000,max_color_temp_kelvin:6500}},
   {entity:'binary_sensor.tuer',name:'Door',state:'off',attributes:{device_class:'door'}},
   {entity:'binary_sensor.bewegung',name:'Motion',state:'off',attributes:{device_class:'motion'}},
   {entity:'sensor.lux',name:'Illuminance',state:'42',attributes:{device_class:'illuminance',unit_of_measurement:'lx'}}
  ];
  window.host={config:fixture,revision:0,calls:[],catalog,alarmSchedule:{items:[],incomplete:false}};
  const card=document.querySelector('light-manager-card');
  card.hass={user:{id:'test'},states:Object.fromEntries(catalog.map(x=>[x.entity,{state:x.state,attributes:{...x.attributes,friendly_name:x.name}}])),callWS:async msg=>{
   host.calls.push(msg);
   if(msg.type==='light_manager/timer'){host.timers??={};if(msg.operation==='start')host.timers[msg.program]={ends_at:new Date(Date.now()+120000).toISOString()};else delete host.timers[msg.program];}
   const adhoc=()=>host.config.lamps.map(l=>{const x=catalog.find(c=>c.entity===l.entity);const modes=x?.attributes.supported_color_modes||[];return {id:l.id,entity:l.entity,name:l.name,state:x?.state||'unavailable',available:!!x&&x.state!=='unavailable',control:!host.adhocDenied?.includes(l.id),timer_locked:host.config.programs.some(p=>p.kind==='timer'&&p.targets.includes(l.id)),brightness:modes.some(m=>m!=='onoff'&&m!=='unknown'),white:modes.includes('color_temp')?[2000,6500]:null,color:modes.includes('rgb'),scenes:catalog.filter(c=>c.entity.startsWith('scene.'+l.entity.slice(6)+'_')).map(c=>c.entity)};}).filter(d=>!host.adhocHidden?.includes(d.id));
   if(msg.type==='light_manager/adhoc'){
     if(host.adhocFail)throw Error('Bridge offline');
     if(host.permissions?.manage===false)throw Error('Denied');
     if(adhoc().find(d=>d.id===msg.target)?.timer_locked)throw Error('Lampe ist durch einen Timer für Ad-hoc-Schaltungen gesperrt.');
     const lamp=host.config.lamps.find(l=>l.id===msg.target),x=catalog.find(c=>c.entity===lamp.entity);
     x.state=msg.action.mode==='off'?'off':'on';return {adhoc:adhoc()};
   }
   if(msg.type==='light_manager/save'){if(host.failSave)throw Error('Save denied');await window.validateConfig(msg.config);host.config=structuredClone(msg.config);host.revision++;}
   return {version,schema:4,adhoc:adhoc(),timers:host.timers||{},permissions:host.permissions,revision:host.revision,config:structuredClone(host.config),catalog,status:{'light.flur':{kind:'time',mode:'on',program:'Evening'}},rules:[],warnings:[],history:[],alarm_schedule:host.alarmSchedule,daily_history:[{time:'2026-11-10T08:00:00Z',entities:['light.flur'],action:{mode:'off'},error:false}],planned:(host.planned||[]).map(row=>{const action=host.config.programs.find(p=>p.id===row.program)?.actions.find(a=>a.id===row.action),time=action?.reschedules?.[row.date];return {...row,skipped:row.date?(action?.skips||[]).includes(row.date):row.skipped,...(time?{due:row.date+'T'+time+':00+01:00'}:{})};}),areas:[],lamp_areas:{},sun:{sunrise:'2026-11-10T06:30:00Z',sunset:'2026-11-10T16:00:00Z'},today:host.today||'2026-11-10',timezone:'Europe/Berlin'};
  }};
 },{fixture,version});
 // Tests drive refresh explicitly; background polling must not replace file inputs mid-read.
 await page.evaluate(()=>clearInterval(document.querySelector('light-manager-card').timer));
 await page.locator('[data-op="add"]').waitFor();
 assert.equal(await page.locator('[data-op="add"][data-section="programs"] svg').count(),0);
 assert.equal(await page.locator('[data-op="add"][data-section="programs"]').innerText(),'+ Programm');
 assert.equal(await page.locator('[data-action="move-program"] [data-icon="drag"]').count(),3);
 const order=page.locator('[data-action="move-program"][data-program="Evening"]');
 await order.focus();await order.press('ArrowDown');await page.waitForFunction(()=>host.config.programs[0].name==='Second');
 await order.focus();await order.press('ArrowUp');await page.waitForFunction(()=>host.config.programs[0].name==='Evening');
 const dragFrom=await order.boundingBox(),dragTo=await page.locator('[data-action="move-program"][data-program="Second"]').boundingBox();
 await page.mouse.move(dragFrom.x+dragFrom.width/2,dragFrom.y+dragFrom.height/2);await page.mouse.down();await page.waitForTimeout(230);await page.mouse.move(dragTo.x+dragTo.width/2,dragTo.y+dragTo.height/2,{steps:8});await page.mouse.up();
 await page.waitForFunction(()=>host.config.programs[0].id==='Second');
 await order.press('Home');await page.waitForFunction(()=>host.config.programs[0].id==='Evening');
 async function compareKit(theme,width){
  await page.mouse.move(0,0);
  await page.evaluate(async({theme})=>{
   const dark=theme==='dark';
   for(const [name,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(name,value);
   const kit=await import('/custom_components/light_manager/frontend/family-ui/1.18.2/family-ui.js');
   const card=document.querySelector('light-manager-card');
   if(card.shadowRoot.querySelector('style').textContent!==kit.UI_CSS+'\n')throw Error('Local stylesheet override detected');
   document.querySelector('#kit-reference')?.remove();
   const ref=document.createElement('div');ref.id='kit-reference';ref.style.cssText='position:absolute;left:-10000px;top:0;width:'+card.clientWidth+'px';document.body.append(ref);
   const root=ref.attachShadow({mode:'open'});
   const programs=card.config.programs.filter(p=>!p.once_date);
   const groups=[['time','Zeitprogramme',programs.filter(p=>p.kind==='time')],['sensor','Sensorprogramme',programs.filter(p=>p.kind!=='time')]];
   root.innerHTML='<style>'+kit.UI_CSS+'</style><ha-card><main>'+groups.map(([key,title,items])=>kit.programGroup({id:'lm-program-group-'+key,title,count:items.length,expanded:!card.collapsedProgramGroups.has(key),content:items.map((p,index)=>kit.programRow({id:p.id,title:p.name,meta:[p.days.slice().sort((a,b)=>a-b).map(d=>['Mo','Di','Mi','Do','Fr','Sa','So'][d]).join(' · '),...(p.kind==='time'?[]:[p.start+'–'+p.end])],enabled:p.enabled,expanded:card.expanded.has(p.id),index,count:items.length,content:p.actions.map(a=>kit.actionRow({title:a.name?.trim()||card.targetNames(a),description:card.when(a,p.kind),detail:card.actionText(a),enabled:a.enabled,actions:kit.toggle({label:'Aktion '+card.targetNames(a)+' aktivieren',checked:a.enabled,action:'legacy-toggle',iconOnly:true})})).join('')})).join('')})).join('')+'</main></ha-card>';
  },{theme});
  const mismatch=await page.evaluate(()=>{
   const actual=document.querySelector('light-manager-card').shadowRoot,expected=document.querySelector('#kit-reference').shadowRoot;
   const selectors=['.program-group','.program-group-head','.program-group-head strong','.program-group-head>span:last-child','.program','.program-head','.program-title','.program-title>span','.tags','.tags>span','.program-head>.toolbar','.program-order button','.program-head .toggle','.switch-track','.switch-thumb','.program-head .edit-button','.ride','.ride-info','.ride-info strong','.ride-info>span','.ride-info small','.ride-actions'];
   const props=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','padding','margin','gap','borderWidth','borderRadius','display','gridTemplateColumns','flexWrap','opacity'];
   const failures=[];
   for(const selector of selectors){const aa=[...actual.querySelectorAll(selector)],bb=[...expected.querySelectorAll(selector)];if(aa.length!==bb.length)failures.push(selector+': count');
    aa.forEach((a,i)=>{const b=bb[i];if(!b)return;const sa=getComputedStyle(a),sb=getComputedStyle(b);for(const p of props)if(sa[p]!==sb[p])failures.push(selector+': '+p+' '+sa[p]+' != '+sb[p]);
     if(a.getClientRects().length&&b.getClientRects().length){const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();for(const p of ['width','height'])if(Math.abs(ra[p]-rb[p])>.6)failures.push(selector+': '+p+' '+ra[p]+' != '+rb[p]);}
    });
   }return failures;
  });
  const expanded=await page.locator('.program-title').first().getAttribute('aria-expanded');
  await page.screenshot({path:path.join(root,'test-results/kit-qa-'+theme+'-'+width+'-'+expanded+'.png'),fullPage:true});
  assert.deepEqual(mismatch,[],theme+' '+width+' must match unmodified UI Kit');
  await page.evaluate(()=>document.querySelector('#kit-reference').remove());
 }
 await page.locator('[data-action="copy-program"]').first().click();
 assert.equal(await page.locator('[data-path="enabled"]').isChecked(),false);
 assert.ok((await page.locator('[data-path="name"]').inputValue()).includes('Kopie'));
 await page.keyboard.press('Escape');
 assert.equal(await page.evaluate(()=>host.config.programs.length),3);
 const nav=id=>page.locator('[data-action="navigate"][data-page="'+id+'"]');
 const section=id=>page.locator('[data-settings="'+id+'"] > .settings-heading-row > .settings-fold');
 for(const width of [1100,390,320]){
  await page.setViewportSize({width,height:1000});
  await nav('settings').click();
  await section('lamps').click();
  await section('sensors').click();
  assert.equal(await section('lamps').getAttribute('aria-expanded'),'true');
  await page.evaluate(()=>document.querySelector('light-manager-card').render());
  assert.equal(await section('lamps').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('[data-settings="sensors"] [data-op="edit"]').count(),3);
  assert.equal(await page.evaluate(()=>{const c=document.querySelector('light-manager-card');return c.shadowRoot.querySelector('ha-card').scrollWidth>c.clientWidth}),false);
  assert.equal(await page.locator('[data-page="settings"] .ui-icon').getAttribute('data-icon'),'settings');
  assert.equal(await nav('settings').evaluate(e=>getComputedStyle(e).color),'rgb(129, 212, 250)');
  await page.screenshot({path:path.join(root,'test-results/kit-qa-settings-'+width+'.png'),fullPage:true});
  for(const dark of [false,true]){
   await page.evaluate(dark=>{for(const [key,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(key,value);},dark);
   await page.screenshot({path:path.join(root,'test-results/kit-qa-settings-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
   await page.locator('[data-op="select-lamps"]').click();
   assert.equal(await page.locator('dialog').evaluate(e=>e.scrollWidth>e.clientWidth),false);
   await page.screenshot({path:path.join(root,'test-results/kit-qa-picker-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
   await page.keyboard.press('Escape');
  }

  await nav('programs').click();
  const controls=page.locator('.program-head').first().locator(':scope > .toolbar');
  assert.equal(await page.evaluate(()=>{const c=document.querySelector('light-manager-card');return c.shadowRoot.querySelector('ha-card').scrollWidth>c.clientWidth;}),false);
  if(width<600)assert.ok(await page.locator('.program-title').first().evaluate(e=>e.getBoundingClientRect().width)>100);
  if(width<600){assert.equal(await controls.locator('[data-action="copy-program"]').isVisible(),false);assert.equal(await controls.locator('.program-order').isVisible(),true);}
  assert.equal(await page.locator('[data-op="filter-vacation"]').count(),0);
  assert.equal(await page.locator('.program-title').count(),3);
  const group=page.locator('[data-program-group="time"]');
  const geometry=await group.evaluate(e=>{const h=e.getBoundingClientRect(),c=e.lastElementChild.getBoundingClientRect();return {right:h.right-c.right,count:e.lastElementChild.textContent};});
  assert.equal(geometry.count,'2');assert.ok(Math.abs(geometry.right)<1);
  await group.click();
  assert.equal(await group.getAttribute('aria-expanded'),'false');
  await page.evaluate(()=>document.querySelector('light-manager-card').render());
  assert.equal(await group.getAttribute('aria-expanded'),'false');
  assert.equal(await page.locator('#lm-program-group-time-content').isVisible(),false);
  await group.click();
  assert.equal(await page.locator('#lm-program-group-time-content').isVisible(),true);
  for(const theme of ['light','dark']){
   await compareKit(theme,width);
   await page.locator('.program-title').first().click();
   assert.equal(await page.locator('.ride').first().isVisible(),true);
   await page.evaluate(()=>document.querySelector('light-manager-card').render());
   assert.equal(await page.locator('.program-title').first().getAttribute('aria-expanded'),'true');
   await compareKit(theme,width);
   await page.locator('.program-title').first().click();
  }
  await page.evaluate(()=>{document.documentElement.style.setProperty('--ha-card-background','#ffffff');document.documentElement.style.setProperty('--primary-text-color','#212121');document.documentElement.style.setProperty('--secondary-text-color','#727272');});
  const edit=page.locator('[data-action="edit-program"]').first();
  await edit.click();
  assert.equal(await page.locator('dialog').evaluate(e=>e.open),true);
  await page.locator('[data-path="name"]').fill('Evening edited '+width);
  await page.evaluate(()=>document.querySelector('light-manager-card').refresh());
  assert.equal(await page.locator('[data-path="name"]').inputValue(),'Evening edited '+width);
  assert.equal(await page.locator('[data-path="name"]').evaluate(e=>e.getRootNode().activeElement===e),true);
  assert.equal(await page.locator('#lm-choices-days input:checked').count(),7);
  await page.locator('[data-lm-editor-action]').first().click();
  assert.equal(await page.locator('#lm-brightness-0').count(),1);
  await page.locator('#lm-brightness-0').evaluate(e=>{e.value='54';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});
  assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].brightness),54);
  await page.locator('#lm-brightness-0-control [data-ui-keep]').click();
  assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].brightness),null);
  await page.locator('#lm-brightness-0-control [data-ui-keep]').click();
  await page.locator('[data-colormode="0"]').selectOption('white');
  await page.locator('#lm-white-0').scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(root,'test-results/kit-qa-white-'+width+'.png'),fullPage:true});
  await page.locator('#lm-white-0').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});
  assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].kelvin),6500);
  await page.locator('[data-colormode="0"]').selectOption('color');
  await page.locator('#lm-colour-0 .colour-wheel').focus();await page.keyboard.press('Home');
  assert.deepEqual(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].rgb),[255,255,255]);
  await page.evaluate(()=>{const i=host.catalog.findIndex(x=>x.entity==='scene.flur_new');if(i>=0)host.catalog.splice(i,1);host.catalog.push({entity:'scene.flur_new',name:'New scene',state:'scening',attributes:{}});});
  await page.evaluate(()=>document.querySelector('light-manager-card').refresh());
  assert.equal(await page.locator('[data-colormode="0"] option[value="scene.flur_new"]').count(),1);
  await page.locator('[data-colormode="0"]').selectOption('scene.flur_new');
  assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].mode),'scene');
  await page.locator('[data-colormode="0"]').selectOption('last');
  await page.locator('#lm-season [data-season-enabled]').check();
  await page.locator('#lm-season-start').fill('01.11.');
  await page.locator('#lm-season-end').fill('30.11.');
  await page.locator('[data-lm-target]').first().click();
  await page.locator('[data-array="targets"][value="l"]').uncheck();
  assert.deepEqual(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].targets),[]);
  await page.locator('[data-array="targets"][value="l"]').check();
  assert.deepEqual(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.actions[0].targets),['l']);


  await page.screenshot({path:path.join(root,'test-results/kit-qa-dialog-'+width+'.png'),fullPage:true});
  assert.equal(await page.locator('dialog').evaluate(e=>e.scrollWidth>e.clientWidth),false);
  await page.locator('[data-path="name"]').focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').shadowRoot.activeElement.closest('dialog')!==null),true);
  await page.locator('[data-op="commit"]').click();
  await page.locator('dialog').waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>host.config.programs[0].name),'Evening edited '+width);
  assert.equal(await page.evaluate(()=>host.config.programs[0].season_from),'11-01');
  assert.equal(await page.evaluate(()=>host.config.programs[0].season_to),'11-30');
  await edit.click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').count(),0);
  const png=path.join(root,'test-results/kit-qa-'+width+'.png');
  await page.screenshot({path:png,fullPage:true});
 }
 await nav('programs').click();
 const programSwitch=page.locator('.program-head .toggle').first();
 await programSwitch.click();
 assert.equal(await page.evaluate(()=>host.config.programs[0].enabled),false);
 await page.locator('.program-head .toggle').first().click();
 assert.equal(await page.evaluate(()=>host.config.programs[0].enabled),true);
 await page.locator('[data-action="edit-program"]').last().click();
 await page.locator('[data-lm-editor-action]').first().click();
 assert.equal(await page.locator('[data-array="actions.0.sensors"]').count(),1);
 await page.locator('#lm-window-start').fill('22:00');await page.locator('#lm-window-end').fill('06:00');
 await page.locator('[data-path="name"]').fill('Motion retained after failure');
 await page.evaluate(()=>host.failSave=true);
 await page.locator('[data-op="commit"]').click();
 await page.getByRole('alert').filter({hasText:'Save denied'}).waitFor();
 assert.equal(await page.locator('[data-path="name"]').inputValue(),'Motion retained after failure');
 assert.equal(await page.locator('dialog').evaluate(e=>e.open),true);
 await page.evaluate(()=>host.failSave=false);
 await page.locator('[data-op="commit"]').click();
 await page.locator('dialog').waitFor({state:'detached'});
 await nav('settings').click();
 const backup=JSON.stringify({product:'Light Manager',version,config:await page.evaluate(()=>host.config)});
 let revision=await page.evaluate(()=>host.revision);
 await page.locator('#lm-backup input[type=file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await page.locator('#lm-confirm').waitFor();
 await page.locator('#lm-confirm [data-ui-cancel-action]').click();
 assert.equal(await page.evaluate(()=>host.revision),revision);
 await page.locator('#lm-backup input[type=file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await page.locator('#lm-confirm [data-action="lm-confirm-yes"]').click();
 await page.waitForFunction(r=>host.revision===r+1,revision);
 const download=page.waitForEvent('download');await page.locator('[data-action="lm-export"]').click();
 assert.match((await download).suggestedFilename(),/^Light-Manager-Sicherung-/);
 await page.locator('[data-op="select-lamps"]').click();
 await page.locator('#lm-entity-selection-search').fill('Hall');
 assert.equal(await page.locator('[data-selection-row]:visible').count(),1);
 await page.locator('[data-selection-row] input[value="light.flur"]').uncheck();
 assert.deepEqual(await page.evaluate(()=>document.querySelector('light-manager-card').editor.value.entities),[]);
 await page.locator('[data-selection-row] input[value="light.flur"]').check();
 await page.keyboard.press('Escape');
 assert.equal(await page.evaluate(()=>host.config.lamps.length),1);
 await nav('time').click();await page.locator('[data-op="once"]').click();
 assert.equal(await page.locator('#lm-once-date').isDisabled(),true);
 await page.keyboard.press('Escape');
 await nav('settings').click();assert.equal(await page.locator('[data-vacation]').count(),0);await page.locator('[data-action="lm-language"][data-language="en"]').click();
 assert.ok((await page.locator('.version-info').innerText()).includes('UI 1.18.2'));
 await section('sensors').click();
 await page.locator('[data-op="edit"][data-section="sensors"]').first().click();
 await page.locator('[data-path="name"]').fill('Door renamed');
 await page.locator('[data-op="commit"]').click();
 await page.locator('dialog').waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>host.config.sensors[0].name),'Door renamed');
 await page.evaluate(()=>{document.documentElement.style.setProperty('--ha-card-background','#202020');document.documentElement.style.setProperty('--primary-text-color','#eeeeee');document.documentElement.style.setProperty('--secondary-text-color','#bbbbbb');});
 assert.equal(await page.locator('ha-card').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(32, 32, 32)');
 await page.screenshot({path:path.join(root,'test-results/kit-qa-dark.png'),fullPage:true});

 // Optional alarm actions join the daily schedule without any write controls.
 const configBefore=await page.evaluate(()=>JSON.stringify(host.config));
 const savesBefore=await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/save').length);
 await page.evaluate(()=>{
  Date.now=()=>Date.parse('2026-11-13T05:00:00Z');host.today='2026-11-13';
  host.planned=[{program:'Evening',action:'on',due:'2026-11-13T05:20:00Z',skipped:false}];
  host.alarmSchedule={incomplete:false,items:[
   {id:'wake/sunrise/light.child',name:'Maximilian',day_type:'Werktag',entity:'light.child',target_name:'Kinderzimmer',phase:'sunrise',minutes:15,due:'2026-11-13T05:10:00Z',action:{mode:'on',brightness:65,kelvin:2700}},
   {id:'wake/wake/light.child',name:'Maximilian',day_type:'Schultag',entity:'light.child',target_name:'Kinderzimmer',phase:'wake',minutes:0,due:'2026-11-13T05:30:00Z',action:{mode:'on',brightness:65,kelvin:2700}},
   {id:'past',name:'Past alarm',day_type:'Schultag',entity:'light.child',target_name:'Kinderzimmer',phase:'wake',due:'2026-11-13T04:59:00Z',action:{mode:'on'}}
  ]};
 });
 await nav('time').click();await page.evaluate(()=>document.querySelector('light-manager-card').refresh());
 await page.locator('[data-alarm-action]').first().waitFor();
 assert.equal(await page.locator('[data-alarm-action]').count(),2);
 assert.ok((await page.locator('[data-alarm-action]').first().innerText()).includes('Werktag'));
 assert.equal(await page.locator('[data-alarm-action] button,[data-alarm-action] input').count(),0);
 assert.equal(await page.locator('[data-alarm-action] [role=img] svg').first().getAttribute('data-icon'),'media-alarm');
 assert.equal(await page.locator('[data-alarm-action] [role=img]').first().innerText(),'');
 assert.equal(await page.locator('[data-alarm-action] [role=img] svg').first().evaluate(async e=>{const kit=await import('/custom_components/light_manager/frontend/family-ui/1.18.2/family-ui.js');const t=document.createElement('template');t.innerHTML=kit.icon('media-alarm');return e.isEqualNode(t.content.firstElementChild);}),true);
 assert.equal(await page.locator('[data-alarm-action] [role=img]').first().getAttribute('aria-label'),'Alarm');
 const titles=await page.locator('#lm-schedule .ride-info strong').allTextContents();
 assert.ok(titles[0].startsWith('Fri 06:10'));assert.ok(titles[1].startsWith('Fri 06:20'));assert.ok(titles[2].startsWith('Fri 06:30'));
 assert.equal(await page.locator('[data-op="skip"]').count(),1);
 for(const width of [1100,390,320])for(const dark of [false,true]){
  await page.setViewportSize({width,height:1000});
  await page.evaluate(dark=>{for(const [key,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(key,value);},dark);
  assert.equal(await page.evaluate(()=>{const c=document.querySelector('light-manager-card');return c.shadowRoot.querySelector('ha-card').scrollWidth>c.clientWidth}),false);
  const marker=page.locator('[data-alarm-action] [role=img]').first();
  assert.equal(await marker.locator('svg').evaluate(e=>getComputedStyle(e).width),'16px');
  assert.equal(await marker.locator('svg').evaluate(e=>getComputedStyle(e).height),'16px');
  await page.screenshot({path:path.join(root,'test-results/kit-qa-alarm-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(host.config)),configBefore);
 assert.equal(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/save').length),savesBefore);
 assert.equal(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/get').at(-1).include_alarms),true);
 await page.evaluate(()=>{host.alarmSchedule={items:[],incomplete:true};return document.querySelector('light-manager-card').refresh();});
 assert.equal(await page.locator('[data-alarm-action]').count(),0);
 assert.equal(await page.locator('[data-op="skip"]').count(),1);
 assert.ok((await page.locator('main').innerText()).includes('Some alarm switching times could not be loaded.'));
 await page.evaluate(()=>{host.alarmSchedule={items:[],incomplete:false};return document.querySelector('light-manager-card').refresh();});

 // Rolling window crosses midnight; wall-clock labels must not drive sorting.
 await page.evaluate(()=>{
  Date.now=()=>Date.parse('2026-11-13T22:00:00Z');
  host.planned=[
   {program:'Evening',action:'on',date:'2026-11-14',due:'2026-11-14T18:00:00Z',skipped:false},
   {program:'Evening',action:'on',date:'2026-11-13',due:'2026-11-13T22:30:00Z',skipped:false},
   {program:'Evening',action:'off',date:'2026-11-14',due:'2026-11-14T22:00:00Z',skipped:false},
   {program:'Evening',action:'off',date:'2026-11-13',due:'2026-11-13T21:59:00Z',skipped:false}
  ];
  host.alarmSchedule={incomplete:false,items:[
   {id:'tomorrow',name:'Maximilian',day_type:'Schultag',entity:'light.child',target_name:'Kinderzimmer',phase:'wake',due:'2026-11-13T23:15:00Z',action:{mode:'on',brightness:65}},
   {id:'outside',name:'Outside',day_type:'Schultag',entity:'light.child',phase:'wake',due:'2026-11-14T22:01:00Z',action:{mode:'on'}}
  ]};
  return document.querySelector('light-manager-card').refresh();
 });
 assert.equal(await page.locator('#lm-schedule .ride').count(),3);
 let windowTitles=await page.locator('#lm-schedule .ride-info strong').allTextContents();
 assert.ok(windowTitles[0].startsWith('Fri 23:30'));assert.ok(windowTitles[1].startsWith('Sat 00:15'));assert.ok(windowTitles[2].startsWith('Sat 19:00'));
 assert.deepEqual(await page.evaluate(()=>{const c=document.querySelector('light-manager-card'),lang=c.language;c.language=()=> 'de';const values=['2026-11-13T22:30:00Z','2026-11-13T23:15:00Z'].map(d=>c.scheduleTime(d));c.language=lang;return values;}),['Fr 23:30','Sa 00:15']);
 assert.equal(await page.locator('#lm-schedule [data-ui="collapse"]').count(),0);
 assert.equal(await page.locator('main').evaluate(e=>e.innerText.includes('Friday')),false);
 await page.evaluate(()=>{host.config.programs.find(p=>p.id==='Evening').actions.find(a=>a.id==='on').skips=['2026-11-13'];return document.querySelector('light-manager-card').refresh();});
 const tomorrowSkip=page.locator('[data-op="skip"][data-date="2026-11-14"]');
 await tomorrowSkip.click();
 assert.equal(await tomorrowSkip.innerText(),'');
 await page.waitForFunction(()=>document.querySelector('light-manager-card').shadowRoot.querySelector('[data-op="skip"][data-date="2026-11-14"]').getAttribute('aria-pressed')==='true');
 assert.deepEqual(await page.evaluate(()=>host.config.programs.find(p=>p.id==='Evening').actions.find(a=>a.id==='on').skips),['2026-11-13','2026-11-14']);
 assert.equal(await tomorrowSkip.locator('svg[data-icon="restore-schedule"]').count(),1);
 assert.equal(await tomorrowSkip.locator('svg[data-icon="skip-once"]').count(),0);
 assert.equal(await tomorrowSkip.locator('xpath=../..').locator('.ride-info small').count(),0);
 assert.equal(await tomorrowSkip.locator('xpath=../..').locator('.ride-info strong').evaluate(e=>getComputedStyle(e).color),'rgb(158, 158, 158)');
 await tomorrowSkip.click();
 assert.deepEqual(await page.evaluate(()=>host.config.programs.find(p=>p.id==='Evening').actions.find(a=>a.id==='on').skips),['2026-11-13']);
 await page.evaluate(()=>{host.config.programs.find(p=>p.id==='Evening').name='Zirkulationspumpe Wochenende - Morgens an - langer Programmname';return document.querySelector('light-manager-card').refresh();});
 // Shared compact controls and persistent once-only move, with failed-save recovery.
 assert.equal(await tomorrowSkip.innerText(),'');
 assert.equal(await tomorrowSkip.getAttribute('aria-label'),'Skip');
 assert.equal(await tomorrowSkip.getAttribute('title'),'Skip');
 assert.equal(await tomorrowSkip.getAttribute('aria-pressed'),'false');
 assert.equal(await tomorrowSkip.locator('svg[data-icon="skip-once"]').count(),1);
 assert.equal(await page.locator('[data-op="reschedule"]').first().locator('svg[data-icon="reschedule"]').count(),1);
 assert.equal(await page.locator('[data-alarm-action] [data-op="reschedule"]').count(),0);
 const tomorrowMove=page.locator('[data-op="reschedule"][data-date="2026-11-14"]');
 await tomorrowMove.click();
 await page.locator('#lm-reschedule-time').fill('18:30');
 await page.locator('[data-action="lm-move-cancel"]').click();
 assert.equal(await page.locator('#lm-reschedule').count(),0);
 assert.equal(await page.evaluate(()=>host.config.programs.find(p=>p.id==='Evening').actions.find(a=>a.id==='on').reschedules),undefined);
 await tomorrowMove.click();await page.locator('#lm-reschedule-time').fill('18:30');
 await page.evaluate(()=>host.failSave=true);await page.locator('[data-action="lm-move-save"]').click();
 assert.ok((await page.locator('#lm-reschedule-error').innerText()).includes('Save denied'));
 assert.equal(await page.locator('#lm-reschedule-time').inputValue(),'18:30');
 await page.evaluate(()=>host.failSave=false);await page.locator('[data-action="lm-move-save"]').click();
 await page.locator('#lm-reschedule').waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>host.config.programs.find(p=>p.id==='Evening').actions.find(a=>a.id==='on').reschedules['2026-11-14']),'18:30');
 assert.ok((await page.locator('#lm-schedule .ride-info strong').allTextContents())[2].startsWith('Sat 18:30'));
 await page.locator('[data-op="skip"][data-date="2026-11-13"]').click();
 await page.waitForFunction(()=>!document.querySelector('light-manager-card').shadowRoot.querySelector('[data-op="reschedule"][data-date="2026-11-13"]').disabled);
 await page.locator('[data-op="reschedule"][data-date="2026-11-13"]').click();
 await page.locator('#lm-reschedule-time').fill('22:00');
 await page.locator('[data-action="lm-move-save"]').click();
 assert.ok((await page.locator('#lm-reschedule-error').innerText()).includes('future time'));
 await page.keyboard.press('Escape');await page.locator('#lm-reschedule').waitFor({state:'detached'});
 for(const width of [1100,390,320])for(const dark of [false,true]){
  await page.setViewportSize({width,height:1000});
  await page.evaluate(dark=>{document.documentElement.style.setProperty('--ha-card-background',dark?'#202020':'#fff');document.documentElement.style.setProperty('--primary-text-color',dark?'#eee':'#212121');document.documentElement.style.setProperty('--secondary-text-color',dark?'#bbb':'#727272');document.documentElement.style.setProperty('--divider-color',dark?'#555':'#e0e0e0');},dark);
  assert.equal(await page.evaluate(()=>{const c=document.querySelector('light-manager-card');return c.shadowRoot.querySelector('ha-card').scrollWidth>c.clientWidth}),false);
  const layout=await page.locator('#lm-schedule .ride').evaluateAll(rows=>rows.filter(row=>row.querySelector('[data-op="skip"]')).map(row=>{const skip=row.querySelector('[data-op="skip"]').getBoundingClientRect(),move=row.querySelector('[data-op="reschedule"]').getBoundingClientRect();return {sameLine:Math.abs(skip.y-move.y)<1,ordered:move.x>=skip.right,touch:skip.width>=40&&skip.height>=40&&move.width>=40&&move.height>=40,inline:row.querySelector('.ride-actions').classList.contains('inline-actions')};}));
  assert.ok(layout.length>0&&layout.every(row=>row.sameLine&&row.ordered&&row.touch&&row.inline),'Skip/reschedule stay on one line, even with long names at '+width);
  await page.screenshot({path:path.join(root,'test-results/kit-qa-24h-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
  await tomorrowMove.click();
  assert.equal(await page.locator('#lm-reschedule').evaluate(e=>e.scrollWidth>e.clientWidth),false);
  await page.screenshot({path:path.join(root,'test-results/kit-qa-reschedule-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
  await page.keyboard.press('Escape');await page.locator('#lm-reschedule').waitFor({state:'detached'});
 }
 await tomorrowSkip.click();
 await page.waitForFunction(()=>document.querySelector('light-manager-card').shadowRoot.querySelector('[data-op="skip"][data-date="2026-11-14"]').getAttribute('aria-pressed')==='true');
 for(const width of [1100,390,320])for(const dark of [false,true]){
  await page.setViewportSize({width,height:1000});
  await page.evaluate(dark=>{document.documentElement.style.setProperty('--ha-card-background',dark?'#202020':'#fff');document.documentElement.style.setProperty('--primary-text-color',dark?'#eee':'#212121');document.documentElement.style.setProperty('--secondary-text-color',dark?'#bbb':'#727272');},dark);
  assert.equal(await page.locator('#lm-schedule .ride.skipped .ride-info strong').evaluate(e=>getComputedStyle(e).color),'rgb(158, 158, 158)');
  assert.equal(await page.locator('#lm-schedule .ride.skipped .ride-info small').count(),0);
  assert.equal(await tomorrowSkip.locator('svg[data-icon="restore-schedule"]').count(),1);
  const line=await tomorrowSkip.evaluate(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.querySelector('[data-op="reschedule"]').getBoundingClientRect();return Math.abs(a.y-b.y)<1&&b.x>=a.right;});assert.equal(line,true);
  await page.screenshot({path:path.join(root,'test-results/kit-qa-skipped-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
 }
 await tomorrowSkip.click();
 await page.waitForFunction(()=>document.querySelector('light-manager-card').shadowRoot.querySelector('[data-op="skip"][data-date="2026-11-14"]').getAttribute('aria-pressed')==='false');
 assert.equal(await tomorrowSkip.locator('svg[data-icon="skip-once"]').count(),1);
 assert.equal(await tomorrowSkip.locator('xpath=../..').evaluate(e=>e.classList.contains('skipped')),false);
 // Vacation pauses remain visible without authorizing an execution.
 await page.evaluate(()=>{host.planned=host.planned.map(row=>({...row,paused:true,reason:'Urlaubspause'}));return document.querySelector('light-manager-card').refresh();});
 for(const language of ['de','en']){
  await page.evaluate(language=>{document.querySelector('light-manager-card').language=()=>language;document.querySelector('light-manager-card').render();},language);
  const reason=language==='de'?'Urlaubspause':'Vacation pause';
  assert((await page.locator('#lm-schedule').innerText()).includes(reason));
  assert.equal(await page.locator('#lm-schedule .ride.muted').count(),2);
  assert.equal(await page.locator('#lm-schedule .ride.muted button').count(),0);
  assert.equal(await page.locator('#lm-schedule .ride.muted .ride-info').first().evaluate(el=>getComputedStyle(el).opacity),'0.55');
  for(const width of [1100,390,320])for(const dark of [false,true]){
   await page.setViewportSize({width,height:1000});
   await page.evaluate(dark=>{for(const [key,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(key,value);},dark);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   if(language==='de')await page.screenshot({path:path.join(root,'test-results/kit-qa-vacation-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
  }
 }
 // A one-time paused program also hides Edit and Delete; active actions regain controls.
 await page.evaluate(()=>{const card=document.querySelector('light-manager-card');card.config.programs.find(p=>p.id==='Evening').once_date='2026-11-14';card.render();});
 assert.equal(await page.locator('#lm-schedule .ride.muted button').count(),0);
 await page.evaluate(()=>{const card=document.querySelector('light-manager-card');delete card.config.programs.find(p=>p.id==='Evening').once_date;host.planned=host.planned.map(row=>({...row,paused:false,reason:''}));return card.refresh();});
 assert.equal(await page.locator('#lm-schedule .ride.muted').count(),0);
 assert.equal(await page.locator('#lm-schedule [data-op="skip"]').count(),2);
 assert.equal(await page.locator('#lm-schedule [data-op="reschedule"]').count(),2);
 await nav('programs').click();await page.evaluate(()=>document.querySelector('light-manager-card').refresh());
 assert.equal(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/get').at(-1).include_alarms),false);
 await page.evaluate(()=>{const card=document.querySelector('light-manager-card');host.catalog.push({entity:'switch.plug',name:'Plug',state:'off',attributes:{}});card._hass.states['switch.plug']={state:'off',attributes:{friendly_name:'Plug'}};});
 await nav('settings').click();await page.locator('[data-op="select-lamps"]').click();
 assert.equal(await page.locator('input[value="switch.plug"]').count(),1);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{const c=document.querySelector('light-manager-card');c.config.lamps.push({id:'plug',entity:'switch.plug',name:'Plug',rooms:[],zones:[],fallback:'off',members:[]});c.open('programs','Evening');c.editor.value.targets=['plug'];c.editor.value.actions.forEach(a=>{a.targets=['plug'];a.mode='on';});c.editor.collapsed.clear();c.render();});
 assert.equal(await page.locator('#lm-brightness-0').count(),0);
 assert.equal(await page.locator('[data-colormode]').count(),0);
 await page.keyboard.press('Escape');
 // Timer program uses one on action, the existing target selector, and no calendar fields.
 await nav('programs').click();
 await page.evaluate(()=>{const card=document.querySelector('light-manager-card');card.open('programs');});
 await page.locator('[data-path="kind"]').selectOption('timer');
 await page.locator('[data-path="name"]').fill('Wohnzimmer Timer');
 await page.locator('[data-path="duration_minutes"]').fill('2');
 assert.equal(await page.locator('[data-array="days"],#lm-season,[data-op="add-action"],[data-op="remove-action"],[data-op="copy-action"]').count(),0);
 assert.equal(await page.locator('[data-path="actions.0.mode"] option[value="off"]').count(),0);
 await page.evaluate(()=>{const c=document.querySelector('light-manager-card');c.editor.value.targets=['l'];c.editor.value.actions[0].targets=['l'];c.render();});
 await page.locator('[data-op="commit"]').click();await page.waitForFunction(()=>host.config.programs.some(p=>p.kind==='timer'));
 await page.locator('#lm-program-group-timer').waitFor();
 for(const width of [1100,390,320])for(const dark of [false,true]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(dark=>{for(const [name,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(name,value);},dark);
   await nav('timers').click();
   assert.equal(await nav('timers').locator('svg').getAttribute('data-icon'),'timer');
   assert.equal(await page.locator('[data-op="timer-start"] svg').getAttribute('data-icon'),'media-play');
   await page.locator('[data-op="timer-start"]').click();
   await page.locator('[data-op="timer-stop"]').waitFor();
   assert.match(await page.locator('[data-timer-end]').innerText(),/00:0[12]:[0-5][0-9]/);
   assert.equal(await page.locator('ha-card').evaluate(e=>e.scrollWidth>e.clientWidth),false);
   await page.screenshot({path:path.join(root,'test-results/kit-qa-timer-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
   await page.locator('[data-op="timer-stop"]').click();
   await page.locator('[data-op="timer-start"]').waitFor();
 }
 await page.evaluate(async()=>{host.permissions={view:true,manage:false};await document.querySelector('light-manager-card').refresh();});
 assert.equal(await page.locator('[data-op="timer-start"]').isDisabled(),true);
 await page.evaluate(async()=>{host.permissions={view:true,manage:true};await document.querySelector('light-manager-card').refresh();});
 // Ad-hoc controls: one device, no schedule save, stable native picker.
 await page.evaluate(async()=>{const c=document.querySelector('light-manager-card');if(!host.config.lamps.some(l=>l.id==='plug'))host.config.lamps.push({id:'plug',entity:'switch.plug',name:'Plug',rooms:[],zones:[],fallback:'off',members:[]});host.catalog.push({entity:'scene.flur_lesen',name:'Flur Lesen',state:'unknown',attributes:{}});await c.refresh();});
 for(const width of [1100,390,320])for(const dark of [false,true]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(dark=>{for(const [name,value] of Object.entries({'--ha-card-background':dark?'#202020':'#ffffff','--primary-text-color':dark?'#eeeeee':'#212121','--secondary-text-color':dark?'#bbbbbb':'#727272','--divider-color':dark?'#555555':'#e0e0e0'}))document.documentElement.style.setProperty(name,value);},dark);
   await page.evaluate(async()=>{const c=document.querySelector('light-manager-card');host.savedTimer??=structuredClone(host.config.programs.find(p=>p.kind==='timer'));if(!host.config.programs.some(p=>p.kind==='timer'))host.config.programs.push(structuredClone(host.savedTimer));await c.refresh();});
   await nav('adhoc').click();assert.equal(await nav('adhoc').locator('svg').getAttribute('data-icon'),'media-play');
   // A saved timer reserves its light even while stopped or disabled.
   assert.equal(await page.locator('#lm-adhoc-device option[value="l"]').count(),0);
   assert.equal(await page.locator('#lm-adhoc-device option[value="plug"]').count(),1);
   await page.evaluate(async()=>{host.config.programs.find(p=>p.kind==='timer').enabled=false;await document.querySelector('light-manager-card').refresh();});
   assert.equal(await page.locator('#lm-adhoc-device option[value="l"]').count(),0);
   await page.evaluate(async()=>{host.config.programs=host.config.programs.filter(p=>p.kind!=='timer');await document.querySelector('light-manager-card').refresh();});
   assert.equal(await page.locator('#lm-adhoc-device option[value="l"]').count(),1);
   const field=page.locator('#lm-adhoc-device'),picker=await field.elementHandle();
   const before=await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/adhoc'||c.type==='light_manager/save').length);
   await field.focus();await field.selectOption('plug');
   assert.equal(await picker.evaluate(e=>e.isConnected&&e.getRootNode().activeElement===e),true);
   assert.equal(await page.locator('#lm-adhoc-brightness').count(),0);
   assert.equal(await page.locator('#lm-adhoc-color-mode').count(),0);
   assert.equal(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/adhoc'||c.type==='light_manager/save').length),before);
   await page.locator('[data-action="lm-adhoc-on"]').click();
   await page.waitForFunction(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1)?.target==='plug');
   assert.deepEqual(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1).action),{mode:'on'});
   assert.equal(await picker.evaluate(e=>e.isConnected),true);
   await field.selectOption('l');
   await page.locator('#lm-adhoc-brightness').evaluate(e=>{e.focus();e.value='47';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});
   const slider=await page.locator('#lm-adhoc-brightness').elementHandle();
   await page.evaluate(()=>document.querySelector('light-manager-card').refresh());
   assert.equal(await slider.evaluate(e=>e.isConnected&&e.value==='47'&&e.getRootNode().activeElement===e),true);
   await page.locator('#lm-adhoc-color-mode').selectOption('white');
   await page.locator('[data-action="lm-adhoc-on"]').click();
   await page.waitForFunction(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1)?.action.kelvin===2700);
   assert.deepEqual(await page.evaluate(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1).action),{mode:'on',brightness:47,kelvin:2700});
   await page.locator('#lm-adhoc-color-mode').selectOption('scene.flur_lesen');
   await page.locator('[data-action="lm-adhoc-on"]').click();await page.waitForFunction(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1)?.action.mode==='scene');
   await page.locator('[data-action="lm-adhoc-off"]').click();await page.waitForFunction(()=>host.calls.filter(c=>c.type==='light_manager/adhoc').at(-1)?.action.mode==='off');
   assert.equal(await picker.evaluate(e=>e.isConnected),true);
   assert.equal(await page.locator('ha-card').evaluate(e=>e.scrollWidth>e.clientWidth),false);
   await page.screenshot({path:path.join(root,'test-results/kit-qa-adhoc-'+width+'-'+(dark?'dark':'light')+'.png'),fullPage:true});
   await nav('programs').click();await nav('adhoc').click();assert.equal(await field.inputValue(),'l');
   // The current selection also becomes invalid immediately after a refreshed reservation.
   await page.evaluate(async()=>{host.config.programs.push(structuredClone(host.savedTimer));await document.querySelector('light-manager-card').refresh();});
   assert.equal(await field.inputValue(),'plug');
   assert.equal(await page.locator('#lm-adhoc-device option[value="l"]').count(),0);
   await page.evaluate(async()=>{host.config.programs.find(p=>p.kind==='timer').targets=['l','plug'];await document.querySelector('light-manager-card').refresh();});
   assert.equal(await field.count(),0);
   assert.equal(await page.locator('[data-action="lm-adhoc-on"]').count(),0);
   assert.match(await page.locator('#lm-adhoc').innerText(),/Keine Lampen für Ad-hoc-Schaltungen verfügbar|No lights available for ad-hoc control/);
   await page.evaluate(async()=>{host.config.programs=host.config.programs.filter(p=>p.kind!=='timer');await document.querySelector('light-manager-card').refresh();});
   await field.selectOption('l');
 }
 await page.evaluate(async()=>{host.permissions={view:true,manage:false};await document.querySelector('light-manager-card').refresh();});
 assert.equal(await page.locator('#lm-adhoc-device').isDisabled(),false);
 assert.equal(await page.locator('[data-action="lm-adhoc-on"]').isDisabled(),true);
 await page.evaluate(async()=>{host.permissions={view:true,manage:true};host.adhocDenied=['l'];await document.querySelector('light-manager-card').refresh();});
 assert.equal(await page.locator('[data-action="lm-adhoc-off"]').isDisabled(),true);
 await page.evaluate(async()=>{host.adhocDenied=[];host.adhocHidden=['plug'];await document.querySelector('light-manager-card').refresh();});
 assert.equal(await page.locator('#lm-adhoc-device option[value="plug"]').count(),0);
 await page.evaluate(()=>{host.adhocFail=true;});
 await page.locator('[data-action="lm-adhoc-on"]').click();
 await page.locator('#lm-adhoc-feedback [role="alert"]').waitFor();assert.ok((await page.locator('#lm-adhoc-feedback').innerText()).includes('Bridge offline'));
 await page.evaluate(()=>{host.adhocFail=false;});
 // Reset the temporary language override from the vacation display checks.
 await page.evaluate(()=>{delete document.querySelector('light-manager-card').language;});
 for(const language of ['de','en']){
   await nav('settings').click();
   await page.locator('[data-action="lm-language"][data-language="'+language+'"]').click();
   assert.equal(await page.evaluate(()=>document.querySelector('light-manager-card').language()),language);
   await nav('help').click();
   const help=await page.locator('.howto').innerText();
   assert.ok(help.includes('HA UI Kit 1.18.2'));
   for(const expected of ['button.press','light_manager.start_timer','light_manager.stop_timer','program_id',language==='de'?'Restlaufzeit':'Remaining time',language==='de'?'Ad-hoc-Schaltungen':'Ad-hoc lighting',language==='de'?'gestopptem oder deaktiviertem Timer':'timer is stopped or disabled']){
     assert.ok(help.includes(expected),'Missing '+language+' timer help: '+expected);
   }
 }
 assert.deepEqual(errors,[]);
 console.log('UI Kit migration passed: desktop/mobile, DE/EN, themes, settings folds, names, group counts and folds, program editing, native dialog and Escape.');
 await browser.close();server.close();
})().catch(e=>{console.error(e);server.close();process.exit(1)});
