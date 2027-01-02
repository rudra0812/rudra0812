function route(rows, msg, agents, now) {
  const clean = (v, max) => {
    if (typeof v !== 'string' || !v.trim() || v.length > max || /[\x00-\x1f]/.test(v)) throw Error('invalid field');
    return v.trim();
  };
  const source = clean(msg.source,40).toLowerCase();
  const event = clean(msg.event,100);
  const listing = clean(msg.listing,80);
  const phone = clean(msg.phone,30).replace(/[ ()-]/g,'').replace(/^00/,'+').replace(/^05/,'+9715');
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw Error('invalid phone');
  const key = 'event:'+JSON.stringify([source,event]);
  if (rows.some(r=>r[1]===key)) return null;
  const contact = 'tel:'+phone;
  const recent = rows.slice().reverse().find(r=>r[2]===contact && r[3]==='unit:'+listing && now-new Date(r[0])<86400000 && agents.includes(r[4]));
  if (!agents.length) throw Error('missing agents');
  const owner = recent ? recent[4] : agents[rows.filter(r=>r[5]==='New').length % agents.length];
  return [now.toISOString(),key,contact,'unit:'+listing,owner,recent?'Repeat':'New'];
}
function doPost(e) {
  const reply = data=>ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  const cfg = PropertiesService.getScriptProperties().getProperties();
  let msg;
  try {msg=JSON.parse(e.postData.contents);} catch(err){return reply({ok:false});}
  if(!cfg.TOKEN || !msg || msg.token!==cfg.TOKEN) return reply({ok:false});
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000)) return reply({ok:false,retry:true});
  try {
    const sheet=SpreadsheetApp.openById(cfg.SHEET_ID).getSheetByName('Leads');
    if(!sheet.getLastRow()) sheet.appendRow(['UTC','Event','Contact','Listing','Agent','Type']);
    const agents=cfg.AGENTS.split(',').map(s=>s.trim()).filter(s=>/^[a-zA-Z][\w -]{0,40}$/.test(s));
    const row=route(sheet.getDataRange().getValues().slice(1),msg,agents,new Date());
    if(row) sheet.appendRow(row);
    SpreadsheetApp.flush();
    return reply({ok:true,duplicate:!row});
  } catch(err){return reply({ok:false});} finally {lock.releaseLock();}
}
