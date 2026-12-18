import{NextResponse}from'next/server';import{db,wib}from'@/lib/db';
export const dynamic='force-dynamic';
export const GET=()=>NextResponse.json({...db(),now:wib().hm});
