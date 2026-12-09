import {NextResponse} from 'next/server';
export const runtime='nodejs';
const clean=(v,max)=>String(v||'').trim().slice(0,max);
export async function POST(request){
 try{
  const form=await request.formData();
  if(clean(form.get('website'),200)) return NextResponse.json({ok:true},{status:200});
  const kind=clean(form.get('kind'),20);
  const name=clean(form.get('name'),90);
  const email=clean(form.get('email'),180);
  const message=clean(form.get('message'),5000);
  const topic=clean(form.get('topic'),100);
  const subject=clean(form.get('subject'),140);
  const article=clean(form.get('article'),180);
  const articleUrl=clean(form.get('articleUrl'),500);
  if(!['contact','comment'].includes(kind))return NextResponse.json({error:'Invalid request.'},{status:400});
  if(!name||!email||!message||!/^\S+@\S+\.\S+$/.test(email))return NextResponse.json({error:'Please complete all required fields with a valid email.'},{status:400});
  if(kind==='contact'&&(!topic||!subject||message.length<10))return NextResponse.json({error:'Please add an enquiry type, subject and a little more detail.'},{status:400});
  if(kind==='comment'&&(!article||message.length<3))return NextResponse.json({error:'Please add your comment.'},{status:400});
  const apiKey=process.env.RESEND_API_KEY;
  const inbox=process.env.CONTACT_EMAIL;
  const from=process.env.RESEND_FROM_EMAIL;
  if(!apiKey||!inbox||!from)return NextResponse.json({error:'The inbox is not configured yet. Please try again later.'},{status:503});
  const isComment=kind==='comment';
  const mailSubject=isComment?'[Needs approval] New HealthMello article comment': '[HealthMello contact] '+subject;
  const textBody=[
   isComment?'A new article comment is waiting for your review. It has NOT been published.':'A new contact enquiry has arrived.',
   '', 'Name: '+name, 'Email: '+email, isComment?'Article: '+article:'Enquiry type: '+topic,
   isComment?'Article URL: '+articleUrl:'Subject: '+subject, '', isComment?'COMMENT (approve manually before publishing):':'MESSAGE:', message,
   '', 'Reply directly to this email to contact the sender.'
  ].join('\n');
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({from,to:[inbox],reply_to:email,subject:mailSubject,text:textBody})});
  if(!response.ok){const detail=await response.text();console.error('Resend error',detail);return NextResponse.json({error:'We could not send your message right now. Please try again later.'},{status:502});}
  return NextResponse.json({ok:true,moderated:isComment},{status:200});
 }catch(error){console.error('Inbox route error',error);return NextResponse.json({error:'Something went wrong. Please try again.'},{status:500});}
}
