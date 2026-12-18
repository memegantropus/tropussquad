'use client';
import{useEffect,useState,useCallback}from'react';
type Dev={id:string;name:string;room:string;on:boolean;auto:boolean;dimmable:boolean;brightness:number};
type Sch={id:string;deviceId:string;on:string;off:string;days:number[];enabled:boolean};
type St={devices:Dev[];schedules:Sch[];logs:{t:string;msg:string}[];now:string};
const DAYS=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const post=(b:object)=>fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
const Sw=({on,set,label}:{on:boolean;set:(v:boolean)=>void;label:string})=><button role="switch" aria-checked={on} aria-label={label} className={'sw'+(on?' on':'')} onClick={()=>set(!on)}><i/></button>;

export default function Page(){
const[s,setS]=useState<St|null>(null);const[auth,setAuth]=useState(true);const[pw,setPw]=useState('');const[err,setErr]=useState('');
const[dd,setDd]=useState<Partial<Dev>|null>(null);const[sd,setSd]=useState<Partial<Sch>|null>(null);
const load=useCallback(async()=>{const r=await fetch('/api/state');if(r.status===401){setAuth(false);return}setAuth(true);setS(await r.json())},[]);
useEffect(()=>{load();const t=setInterval(load,3000);return()=>clearInterval(t)},[load]);
const act=async(b:object)=>{await post(b);load()};
const login=async()=>{const r=await fetch('/api/login',{method:'POST',body:JSON.stringify({password:pw})});if(r.ok){setErr('');setPw('');load()}else setErr('Password salah. Coba lagi.')};
const logout=async()=>{await fetch('/api/login',{method:'DELETE'});setS(null);setAuth(false)};

if(!auth)return<div className="login"><h1>Kontrol Lampu</h1><p className="mut">Masuk untuk mengatur lampu dan jadwal.</p>
<input className="in" type="password" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&login()}/>
{err&&<p className="mut" role="alert">{err}</p>}<button className="btn pri" onClick={login}>Masuk</button></div>;
if(!s)return null;
const name=(id:string)=>s.devices.find(d=>d.id===id)?.name??'(dihapus)';
const fmt=(t:string)=>new Date(t).toLocaleString('id-ID',{timeZone:'Asia/Jakarta',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const toggleDay=(d:number)=>setSd(x=>({...x,days:x!.days!.includes(d)?x!.days!.filter(y=>y!==d):[...x!.days!,d]}));

return<main>
<div className="top"><div><h1>Lampu</h1><p className="mut">{s.devices.filter(d=>d.on).length} dari {s.devices.length} menyala · WIB {s.now}</p></div>
<div className="btns"><button className="btn" onClick={()=>act({type:'all',on:true})}>Nyalakan semua</button><button className="btn" onClick={()=>act({type:'all',on:false})}>Matikan semua</button><button className="ghost" onClick={logout}>Keluar</button></div></div>

<h2>Perangkat</h2>
<div className="grid">{s.devices.map(d=><div key={d.id} className={'card'+(d.on?' lit':'')}>
<div className="row"><div><h3>{d.name}</h3><p className="mut">{d.room} · {d.on?'Menyala':'Mati'}</p></div><Sw on={d.on} label={'Daya '+d.name} set={v=>act({type:'power',id:d.id,on:v})}/></div>
{d.dimmable&&<label><span className="mut">Kecerahan {d.brightness}%</span><input type="range" min={0} max={100} defaultValue={d.brightness} key={d.id+d.brightness} aria-label={'Kecerahan '+d.name}
onPointerUp={e=>act({type:'brightness',id:d.id,value:(e.target as HTMLInputElement).value})} onKeyUp={e=>act({type:'brightness',id:d.id,value:(e.target as HTMLInputElement).value})}/></label>}
<div className="row"><span className="mut">Ikuti jadwal</span><Sw on={d.auto} label={'Otomatis '+d.name} set={v=>act({type:'auto',id:d.id,on:v})}/></div>
<div className="row"><button className="ghost" onClick={()=>setDd(d)}>Ubah</button><button className="ghost" onClick={()=>confirm('Hapus '+d.name+' dan jadwalnya?')&&act({type:'delDevice',id:d.id})}>Hapus</button></div></div>)}
<button className="card" style={{cursor:'pointer',alignItems:'center',justifyContent:'center',color:'var(--mut)',borderStyle:'dashed',background:'none'}} onClick={()=>setDd({name:'',room:'',dimmable:false})}>Tambah perangkat</button></div>

<div className="top"><h2>Jadwal otomatis</h2><button className="btn" disabled={!s.devices.length} onClick={()=>setSd({deviceId:s.devices[0]?.id,on:'18:00',off:'06:00',days:[0,1,2,3,4,5,6]})}>Tambah jadwal</button></div>
<div className="list">{s.schedules.length?s.schedules.map(x=><div key={x.id} className="row" style={{opacity:x.enabled?1:.5}}>
<div><h3>{name(x.deviceId)}</h3><p className="mut">Nyala {x.on}, mati {x.off} · {x.days.length===7?'Setiap hari':x.days.map(d=>DAYS[d]).join(', ')}</p></div>
<div className="btns" style={{alignItems:'center'}}><button className="ghost" onClick={()=>setSd(x)}>Ubah</button><button className="ghost" onClick={()=>act({type:'delSchedule',id:x.id})}>Hapus</button><Sw on={x.enabled} label="Aktifkan jadwal" set={()=>act({type:'togSchedule',id:x.id})}/></div></div>)
:<p className="empty">Belum ada jadwal. Tambahkan jadwal agar lampu menyala dan mati sendiri.</p>}</div>

<h2>Aktivitas terbaru</h2>
<div className="list">{s.logs.length?s.logs.slice(0,12).map((l,i)=><div key={i} className="row"><span>{l.msg}</span><span className="mut">{fmt(l.t)}</span></div>):<p className="empty">Belum ada aktivitas.</p>}</div>

{dd&&<div className="ov" onClick={()=>setDd(null)}><div className="modal" onClick={e=>e.stopPropagation()}><h3>{dd.id?'Ubah perangkat':'Tambah perangkat'}</h3>
<input className="in" placeholder="Nama (mis. Lampu Teras)" value={dd.name??''} onChange={e=>setDd({...dd,name:e.target.value})}/>
<input className="in" placeholder="Ruangan (mis. Teras)" value={dd.room??''} onChange={e=>setDd({...dd,room:e.target.value})}/>
<label className="row"><span>Bisa diatur kecerahannya</span><Sw on={!!dd.dimmable} label="Dimmer" set={v=>setDd({...dd,dimmable:v})}/></label>
<div className="row"><button className="btn" onClick={()=>setDd(null)}>Batal</button><button className="btn pri" disabled={!dd.name?.trim()} onClick={async()=>{await act({type:'device',id:dd.id,data:{name:dd.name!.trim(),room:dd.room??'',dimmable:!!dd.dimmable}});setDd(null)}}>Simpan</button></div></div></div>}

{sd&&<div className="ov" onClick={()=>setSd(null)}><div className="modal" onClick={e=>e.stopPropagation()}><h3>{sd.id?'Ubah jadwal':'Tambah jadwal'}</h3>
<select className="in" value={sd.deviceId} onChange={e=>setSd({...sd,deviceId:e.target.value})}>{s.devices.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
<div className="row"><label className="mut">Nyala<input className="in" type="time" value={sd.on} onChange={e=>setSd({...sd,on:e.target.value})}/></label><label className="mut">Mati<input className="in" type="time" value={sd.off} onChange={e=>setSd({...sd,off:e.target.value})}/></label></div>
<div className="chips">{DAYS.map((n,i)=><button key={i} className={'chip'+(sd.days!.includes(i)?' on':'')} onClick={()=>toggleDay(i)}>{n}</button>)}</div>
<div className="row"><button className="btn" onClick={()=>setSd(null)}>Batal</button><button className="btn pri" disabled={!sd.days!.length||!sd.on||!sd.off} onClick={async()=>{await act({type:'schedule',data:{id:sd.id,deviceId:sd.deviceId,on:sd.on,off:sd.off,days:sd.days}});setSd(null)}}>Simpan</button></div></div></div>}
</main>}
