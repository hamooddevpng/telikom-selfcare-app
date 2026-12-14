import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET() {
  const html=await readFile(join(process.cwd(),'index.html'),'utf8');
  const bridge='<script>document.addEventListener("click",function(e){var a=e.target.closest("nav.concepts a");if(!a)return;var h=new URL(a.href).hash;var m=h.match(/^#\\/(raggiana|wantok)$/);if(m&&window.parent!==window){e.preventDefault();window.parent.location.assign("/"+m[1]);}},true);</script>';
  return new Response(html.replace('</body>',bridge+'</body>'),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'SAMEORIGIN'}});
}
