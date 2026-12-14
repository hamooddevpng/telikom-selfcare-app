import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
export const dynamic='force-static';
export function generateStaticParams(){return ['mobile','wide','logo'].map(asset=>({asset}));}
export async function GET(_request,{params}){
 const {asset}=await params;
 if(!['mobile','wide','logo'].includes(asset))return new Response(null,{status:404});
 const doc=await readFile(join(process.cwd(),'index.html'),'utf8');
 let body, type;
 if(asset==='logo'){
  body=doc.match(/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="3381"[\s\S]*?<\/svg>/)?.[0];
  type='image/svg+xml';
 }else{
  const images=[...doc.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
  const encoded=images[asset==='mobile'?0:1]?.[1];
  if(encoded)body=Buffer.from(encoded,'base64');
  type='image/webp';
 }
 if(!body)return new Response(null,{status:404});
 return new Response(body,{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff'}});
}
