import {db,save,wib,Device,DB} from './db';
// Layer abstraksi perangkat. Untuk hardware asli (ESP32/relay), buat kelas baru
// yang mengirim perintah via MQTT/HTTP, lalu ganti `controller` di bawah.
export interface DeviceController{apply(d:Device):Promise<void>}
class Simulated implements DeviceController{async apply(d:Device){console.log(`[simulasi] ${d.name} -> ${d.on?'ON':'OFF'} (${d.brightness}%)`)}}
export const controller:DeviceController=new Simulated();
export const log=(s:DB,msg:string)=>{s.logs.unshift({t:new Date().toISOString(),msg});s.logs=s.logs.slice(0,50)};
export async function setPower(s:DB,d:Device,on:boolean,by:string){if(d.on===on)return;d.on=on;await controller.apply(d);log(s,`${d.name} ${on?'dinyalakan':'dimatikan'} ${by}`)}
const fired=new Set<string>();
// Dicek tiap 15 detik; perintah jadwal dijalankan sekali per menit-hari.
export async function tick(){const s=db();const{hm,day}=wib();let ch=false;
for(const sc of s.schedules){if(!sc.enabled||!sc.days.includes(day))continue;const d=s.devices.find(x=>x.id===sc.deviceId);if(!d||!d.auto)continue;
for(const[t,on]of[[sc.on,true],[sc.off,false]]as const){const k=`${sc.id}|${day}|${t}|${on}`;if(t===hm&&!fired.has(k)){fired.add(k);await setPower(s,d,on,`otomatis, ${hm}`);ch=true}}}
if(fired.size>500)fired.clear();if(ch)save(s)}
export function startScheduler(){const g=globalThis as any;if(g.__sch)return;g.__sch=setInterval(()=>tick().catch(console.error),15000)}
