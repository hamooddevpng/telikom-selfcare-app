import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET() {
  const html=await readFile(join(process.cwd(),'index.html'),'utf8');
  const bridge='<script>document.addEventListener("click",function(e){var a=e.target.closest("nav.concepts a");if(!a)return;var h=new URL(a.href).hash;var m=h.match(/^#\\/(raggiana|wantok)$/);if(m&&window.parent!==window){e.preventDefault();window.parent.location.assign("/"+m[1]);}},true);</script>';
  // Run the legacy inline bundle after the mount div when serving the document directly.
  let dashboardScript = '';
  const withDeferredDashboard = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, (head) =>
    head.replace(/<script>[\s\S]*?<\/script>/gi, (script) => {
      if (!script.includes('createRoot)(document.getElementById(`root`))')) return script;
      dashboardScript = script;
      return '';
    }),
  );
  return new Response(withDeferredDashboard.replace('</body>', () => dashboardScript + bridge + '</body>'),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'SAMEORIGIN'}});
}
