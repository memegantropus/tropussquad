// Penyimpanan sederhana berbasis file JSON (data/db.json).
import fs from 'fs';import path from 'path';
export type Device={id:string;name:string;room:string;on:boolean;auto:boolean;dimmable:boolean;brightness:number};
export type Schedule={id:string;deviceId:string;on:string;off:string;days:number[];enabled:boolean};
export type DB={devices:Device[];schedules:Schedule[];logs:{t:string;msg:string}[]};
const F=path.join(process.cwd(),'data','db.json');
const seed:DB={devices:[
{id:'d1',name:'Lampu Teras',room:'Teras',on:false,auto:true,dimmable:false,brightness:100},
{id:'d2',name:'LED Etalase',room:'Toko',on:true,auto:true,dimmable:true,brightness:80},
{id:'d3',name:'Lampu Ruang Tamu',room:'Ruang Tamu',on:false,auto:false,dimmable:true,brightness:60}],
schedules:[{id:'s1',deviceId:'d1',on:'18:00',off:'06:00',days:[0,1,2,3,4,5,6],enabled:true},
{id:'s2',deviceId:'d2',on:'09:00',off:'21:00',days:[1,2,3,4,5,6],enabled:true}],logs:[]};
export const db=():DB=>{if(!fs.existsSync(F)){fs.mkdirSync(path.dirname(F),{recursive:true});fs.writeFileSync(F,JSON.stringify(seed,null,2))}return JSON.parse(fs.readFileSync(F,'utf8'))};
export const save=(d:DB)=>fs.writeFileSync(F,JSON.stringify(d,null,2));
// Jam dan hari sekarang dalam WIB (Asia/Jakarta). day: 0=Minggu
export const wib=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'}).formatToParts(new Date());const g=(t:string)=>p.find(x=>x.type===t)!.value;return{hm:`${g('hour')}:${g('minute')}`,day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday'))}};
