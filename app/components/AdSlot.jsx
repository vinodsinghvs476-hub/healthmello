'use client';
import {useEffect} from 'react';
export default function AdSlot({slot,label}){
 const client=process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
 const enabled=process.env.NEXT_PUBLIC_ADSENSE_ENABLED==='true';
 const adSlot=slot==='ARTICLE_TOP_SLOT'?process.env.NEXT_PUBLIC_ADSENSE_ARTICLE_TOP_SLOT:slot==='ARTICLE_MID_SLOT'?process.env.NEXT_PUBLIC_ADSENSE_ARTICLE_MID_SLOT:slot==='ARTICLE_BOTTOM_SLOT'?process.env.NEXT_PUBLIC_ADSENSE_ARTICLE_BOTTOM_SLOT:process.env.NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT;
 useEffect(()=>{if(!client||!adSlot||!enabled)return;try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}},[client,adSlot,enabled]);
 if(!client||!adSlot||!enabled)return null;
 return <div className="ad-slot" data-placement={label} aria-label="Advertisement"><ins className="adsbygoogle" style={{display:'block'}} data-ad-client={client} data-ad-slot={adSlot} data-ad-format="auto" data-full-width-responsive="true"/></div>;
}