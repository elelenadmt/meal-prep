// Accounts and saving, through Supabase. The rest of the app only calls cloud.use('db') and cloud.use('assets').
const cloud=(()=>{
 const on=!!(SUPABASE_URL&&SUPABASE_KEY),urls={},BUCKET='lunch-photos',LOCAL='lunchprep1',OWNER='lunchprep-owner',MERGE='lunchprep-merge';
 const page=location.origin+location.pathname,recovering=/type=recovery/.test(location.hash);
 const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}};
 const sb=on?supabase.createClient(SUPABASE_URL.trim().replace(/\/(rest\/v1\/?)?$/,''),SUPABASE_KEY.trim()):null;
 const ok=r=>{if(r.error)throw r.error;return r.data};
 const user=on?sb.auth.getSession().then(r=>r.data.session?.user||null).catch(()=>null):Promise.resolve(null);
 const sign=async ids=>{if(!ids.length)return;for(const f of ok(await sb.storage.from(BUCKET).createSignedUrls(ids,604800)))if(f.signedUrl)urls[f.path]=f.signedUrl};
 const db={
  collection:()=>({get:async()=>{const rows=ok(await sb.from('lunch_prep').select('id,data'));await sign(rows.map(r=>r.data.photo).filter(Boolean)).catch(()=>{});return{metadata:{},docs:rows.map(r=>({id:r.id,data:()=>r.data}))}}}),
  doc:p=>({set:async data=>{ok(await sb.from('lunch_prep').upsert({user_id:(await user).id,id:p.split('/')[1],data,updated_at:new Date().toISOString()},{onConflict:'user_id,id'}))}})};
 const assets={
  upload:async blob=>{const id=(await user).id+'/'+Date.now()+'.jpg';ok(await sb.storage.from(BUCKET).upload(id,blob,{contentType:'image/jpeg'}));await sign([id]);return{id}},
  delete:async id=>{ok(await sb.storage.from(BUCKET).remove([id]))}};

 /* account window */
 const $=i=>document.getElementById(i),dlg=()=>$('acc');
 const human=e=>{const c=e?.code||'',m=e?.message||'';
  if(c==='invalid_credentials')return 'Wrong email or password.';
  if(c==='email_not_confirmed')return 'Open the link in the confirmation email first, then sign in.';
  if(c==='user_already_exists')return 'This email already has an account. Sign in instead.';
  if(c==='weak_password')return 'Choose a longer password.';
  if(/rate_limit/.test(c))return 'Too many emails sent for now. Try again in an hour.';
  if(c==='email_address_not_authorized')return 'Supabase can’t send email to this address yet. See step 5 of the guide.';
  if(/fetch|network/i.test(m))return 'No connection. Check your internet and try again.';
  return m||'Something went wrong. Try again.'};
 const note=(t,bad)=>{$('accMsg').textContent=t;$('accMsg').className=bad?'bad':''};
 let mode='in';
 const show=async m=>{const u=await user;mode=m||(u?'me':'in');
  const T={in:['Sign in','Sign in'],up:['Create your account','Create my account'],reset:['Forgot your password?','Send me a link'],new:['Choose a new password','Save'],me:['Your account','']}[mode];
  $('accT').textContent=T[0];$('accGo').textContent=T[1];$('accF').hidden=mode==='me';$('accMe').hidden=mode!=='me';$('accWho').textContent=u?.email||'';
  $('accE').parentNode.hidden=mode==='new';$('accE').required=mode!=='new';$('accP').parentNode.hidden=mode==='reset';$('accP').required=mode!=='reset';$('accP').autocomplete=mode==='in'?'current-password':'new-password';$('accP').minLength=mode==='in'?1:8;$('accH').hidden=!(mode==='up'||mode==='new');
  document.querySelectorAll('[data-acc]').forEach(b=>b.hidden=b.dataset.acc===mode||mode==='me'||mode==='new');note('');if(!dlg().open)dlg().showModal()};
 const entered=u=>{const owner=ls.get(OWNER);if(owner&&owner!==u.id)ls.del(LOCAL);else if(owner!==u.id)ls.set(MERGE,'1');ls.set(OWNER,u.id);location.replace(page)};
 const start=()=>{
  if(!on)return;
  $('accB').hidden=false;user.then(u=>{$('accB').setAttribute('aria-label',u?'Your account':'Sign in or create an account');$('accB').classList.toggle('in',!!u);if(u&&!ls.get(OWNER)){entered(u)}});
  $('accB').onclick=()=>show();$('accX').onclick=()=>dlg().close();
  document.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>show(b.dataset.acc));
  $('accF').onsubmit=async e=>{e.preventDefault();const email=$('accE').value.trim(),password=$('accP').value;$('accGo').disabled=true;note('One moment…');
   try{
    if(mode==='in')entered(ok(await sb.auth.signInWithPassword({email,password})).user);
    else if(mode==='up'){const d=ok(await sb.auth.signUp({email,password,options:{emailRedirectTo:page}}));if(d.session)entered(d.user);else note('Almost done: open the link we sent to '+email+', then sign in here.')}
    else if(mode==='reset'){ok(await sb.auth.resetPasswordForEmail(email,{redirectTo:page}));note('If this email has an account, a link is on its way.')}
    else{ok(await sb.auth.updateUser({password}));note('Password saved.');setTimeout(()=>location.replace(page),900)}
   }catch(x){note(human(x),true)}$('accGo').disabled=false};
  $('accOut').onclick=async()=>{if(cloud.unsaved?.())return note('Some changes aren’t saved yet. Connect to the internet and wait for the green dot.',true);
   await sb.auth.signOut({scope:'local'}).catch(()=>{});ls.del(LOCAL);ls.del(OWNER);location.replace(page)};
  if(recovering)user.then(u=>show(u?'new':'reset'))};
 return{on,user,start,show,urls,merge:()=>{const m=ls.get(MERGE);ls.del(MERGE);return !!m},use:async n=>!on||!await user||!ls.get(OWNER)?null:n==='db'?db:n==='assets'?assets:null}
})();
