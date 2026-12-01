const origin='https://riftsdev.github.io';
export default {async fetch(req,env){
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
if(req.method!=='POST'||new URL(req.url).pathname!=='/generate')return reply({error:'Not found'},404);
if(!env.NEXUS_ACCESS_TOKEN||!env.OPENROUTER_API_KEY)return reply({error:'Server not configured'},503);
if(req.headers.get('Authorization')!=='Bearer '+env.NEXUS_ACCESS_TOKEN)return reply({error:'Unauthorized'},401);
try{
const raw=await req.text();if(raw.length>180000)return reply({error:'Request too large'},413);
const {prompt,code}=JSON.parse(raw);
if(typeof prompt!=='string'||!prompt.trim()||prompt.length>8000||typeof code!=='string')return reply({error:'Invalid input'},400);
const upstream=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.OPENROUTER_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'openrouter/free',messages:[{role:'system',content:'Você é Nexus Core. Planeje internamente a arquitetura, interface, desempenho e controles. Retorne somente HTML completo executável com CSS e JavaScript, em português, responsivo, com HUD limpo e controles mobile. Preserve recursos existentes quando solicitado.'},{role:'user',content:JSON.stringify({prompt,code})}],max_completion_tokens:12000})});
const data=await upstream.json();if(!upstream.ok)return reply({error:'Provedor indisponível ou limite atingido'},502);
return reply({choices:data.choices,model:data.model});
}catch{return reply({error:'Falha na geração'},500)}
}};