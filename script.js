(function(){
'use strict';
const KEY='jobtrack_sa_v1', THEME='jobtrack_sa_theme', DONE=['Offer','Rejected'];
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const off=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=s=>s?new Date(s+'T00:00:00').toLocaleDateString('en-ZA',{day:'numeric',month:'short',year:'numeric'}):'—';

function seed(){
  const a=(company,role,location,link,ap,fu,status,notes)=>({id:uid(),company,role,location,link,applied:off(ap),follow:fu===null?'':off(fu),status,notes});
  return [
    a('Takealot','Junior Software Developer','Cape Town (Hybrid)','https://www.takealot.com/',-14,-2,'Applied','Applied via careers page. Email the recruiter if no reply.'),
    a('Capitec Bank','Full Stack Developer','Stellenbosch','https://www.capitecbank.co.za/',-21,0,'Assessment','Completed HackerRank test. Ask for feedback today.'),
    a('Discovery','Software Engineer (.NET)','Johannesburg (Sandton)','https://www.discovery.co.za/',-18,3,'Interview','Technical interview booked. Revise C#, SQL and system design.'),
    a('Luno','Backend Engineer','Remote (SA)','https://www.luno.com/',-30,null,'Offer','Offer received. Negotiate salary before the deadline.'),
    a('Standard Bank','Data Analyst','Johannesburg','https://www.standardbank.co.za/',-35,null,'Rejected','Went with an internal candidate. Ask for feedback.'),
    a('Derivco','Frontend Developer (React)','Durban','https://www.derivco.com/',-7,1,'Applied','Referred by a friend. Portfolio sent.'),
    a('Old Mutual','DevOps Engineer','Pretoria / Hybrid','https://www.oldmutual.co.za/',-10,-5,'Applied','No acknowledgement yet. Follow up by phone.'),
    a('Investec','Cloud Engineer (Azure)','Johannesburg (Sandton)','https://www.investec.com/',-4,6,'Interview','HR screening call done. Awaiting technical round.')
  ];
}
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw)return JSON.parse(raw)}catch(e){}
  const d=seed();save(d);return d;
}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){alert('Could not save to browser storage.')}}
let apps=load();

function alertState(a){
  if(DONE.includes(a.status)||!a.follow)return '';
  const t=today();
  return a.follow<t?'overdue':a.follow===t?'due':'';
}
function render(){
  const t=today();
  const total=apps.length;
  const inter=apps.filter(a=>a.status==='Interview').length;
  const offers=apps.filter(a=>a.status==='Offer').length;
  const pending=apps.filter(a=>alertState(a)).length;
  const resp=total?Math.round(apps.filter(a=>a.status!=='Applied').length/total*100):0;
  $('stats').innerHTML=[
    ['Total Applications',total,''],['Interviews Scheduled',inter,''],['Offers',offers,''],
    ['Pending Follow-Ups',pending,pending?'alert':''],['Response Rate',resp+'%','']
  ].map(s=>`<div class="stat ${s[2]}"><b>${s[1]}</b><small>${s[0]}</small></div>`).join('');

  const q=$('search').value.trim().toLowerCase(), f=$('filter').value;
  const rank={overdue:0,due:1,'':2};
  const rows=apps.filter(a=>(!f||a.status===f)&&(!q||[a.company,a.role,a.location,a.notes,a.status].join(' ').toLowerCase().includes(q)))
    .sort((x,y)=>rank[alertState(x)]-rank[alertState(y)]||y.applied.localeCompare(x.applied));
  $('list').innerHTML=rows.length?rows.map(a=>{
    const st=alertState(a);
    const days=st==='overdue'?Math.round((new Date(t)-new Date(a.follow))/864e5):0;
    const flag=st==='due'?'<span class="flag">🔔 Follow up today!</span>':st==='overdue'?`<span class="flag">⚠ Follow-up overdue by ${days} day${days>1?'s':''}</span>`:'';
    const link=/^https?:\/\//i.test(a.link)?`<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Job link ↗</a>`:'';
    return `<article class="card ${st}">
      <div class="row"><div><h3>${esc(a.company)}</h3><div class="role">${esc(a.role)}</div></div><span class="badge ${esc(a.status)}">${esc(a.status)}</span></div>
      <div class="meta"><span>📍 ${esc(a.location||'—')}</span><span>Applied: ${fmt(a.applied)}</span><span>Follow-up: ${fmt(a.follow)}</span>${link}</div>
      ${flag?`<div>${flag}</div>`:''}
      ${a.notes?`<p class="notes">${esc(a.notes)}</p>`:''}
      <div class="row"><span></span><span><button class="btn ghost sm" data-edit="${a.id}">Edit</button> <button class="btn ghost sm del" data-del="${a.id}">Delete</button></span></div>
    </article>`}).join(''):'<div class="empty">No applications found. Click “+ Add Application” to start.</div>';
}

const dlg=$('dlg');
function openForm(a){
  $('dlgTitle').textContent=a?'Edit Application':'Add Application';
  $('f-id').value=a?a.id:'';
  $('f-company').value=a?a.company:'';
  $('f-role').value=a?a.role:'';
  $('f-location').value=a?a.location:'';
  $('f-status').value=a?a.status:'Applied';
  $('f-applied').value=a?a.applied:today();
  $('f-follow').value=a?a.follow:off(7);
  $('f-link').value=a?a.link:'';
  $('f-notes').value=a?a.notes:'';
  dlg.showModal();
}
$('addBtn').onclick=()=>openForm(null);
$('cancelBtn').onclick=()=>dlg.close();
$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const id=$('f-id').value;
  const rec={id:id||uid(),company:$('f-company').value.trim(),role:$('f-role').value.trim(),location:$('f-location').value.trim(),
    link:$('f-link').value.trim(),applied:$('f-applied').value,follow:$('f-follow').value,status:$('f-status').value,notes:$('f-notes').value.trim()};
  apps=id?apps.map(a=>a.id===id?rec:a):[rec,...apps];
  save(apps);dlg.close();render();
});
$('list').addEventListener('click',e=>{
  const ed=e.target.closest('[data-edit]'),dl=e.target.closest('[data-del]');
  if(ed)openForm(apps.find(a=>a.id===ed.dataset.edit));
  if(dl){const a=apps.find(x=>x.id===dl.dataset.del);
    if(a&&confirm(`Delete the ${a.company} – ${a.role} application?`)){apps=apps.filter(x=>x.id!==a.id);save(apps);render()}}
});
$('search').oninput=render;$('filter').onchange=render;

$('exportBtn').onclick=()=>{
  const cols=[['Company','company'],['Role','role'],['Location','location'],['Application Link','link'],['Date Applied','applied'],['Follow-Up Date','follow'],['Status','status'],['Notes','notes']];
  const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv=[cols.map(c=>cell(c[0])).join(',')].concat(apps.map(a=>cols.map(c=>cell(a[c[1]])).join(','))).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  const l=document.createElement('a');l.href=url;l.download='jobtrack-sa-applications-'+today()+'.csv';
  document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
};

function setTheme(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem(THEME,t)}catch(e){}}
let saved=null;try{saved=localStorage.getItem(THEME)}catch(e){}
setTheme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('themeBtn').onclick=()=>setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
render();
})();
