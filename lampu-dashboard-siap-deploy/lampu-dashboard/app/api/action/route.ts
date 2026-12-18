import{NextResponse}from'next/server';import{db,save}from'@/lib/db';import{setPower,controller}from'@/lib/core';
export const dynamic='force-dynamic';
export async function POST(r:Request){const a=await r.json();const s=db();const dev=s.devices.find(d=>d.id===a.id);const nid=()=>Math.random().toString(36).slice(2,8);
switch(a.type){
case'power':if(dev)await setPower(s,dev,!!a.on,'manual');break;
case'all':for(const d of s.devices)await setPower(s,d,!!a.on,'manual (semua)');break;
case'auto':if(dev)dev.auto=!!a.on;break;
case'brightness':if(dev){dev.brightness=Math.min(100,Math.max(0,+a.value));await controller.apply(dev)}break;
case'device':if(dev)Object.assign(dev,a.data);else s.devices.push({id:nid(),on:false,auto:true,brightness:100,...a.data});break;
case'delDevice':s.devices=s.devices.filter(d=>d.id!==a.id);s.schedules=s.schedules.filter(x=>x.deviceId!==a.id);break;
case'schedule':{const x=s.schedules.find(z=>z.id===a.data.id);if(x)Object.assign(x,a.data);else s.schedules.push({id:nid(),enabled:true,...a.data});break}
case'delSchedule':s.schedules=s.schedules.filter(x=>x.id!==a.id);break;
case'togSchedule':{const x=s.schedules.find(z=>z.id===a.id);if(x)x.enabled=!x.enabled;break}}
save(s);return NextResponse.json({ok:true})}
