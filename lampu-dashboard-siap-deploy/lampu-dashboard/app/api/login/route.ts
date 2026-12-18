import{NextResponse}from'next/server';
export async function POST(r:Request){const{password}=await r.json();if(password!==(process.env.ADMIN_PASSWORD||'admin123'))return NextResponse.json({error:'Password salah'},{status:401});
const res=NextResponse.json({ok:true});res.cookies.set('s',process.env.SESSION_SECRET||'dev-secret',{httpOnly:true,sameSite:'lax',path:'/',maxAge:2592000});return res}
export async function DELETE(){const res=NextResponse.json({ok:true});res.cookies.delete('s');return res}
