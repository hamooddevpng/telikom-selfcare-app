import {notFound} from 'next/navigation';
import Portal from '../selfcare/portal.jsx';
import {pathSections,accessPaths} from '../selfcare/routes.mjs';
const paths=[...Object.keys(pathSections).filter(path=>path!=='/'),...accessPaths];
export const dynamicParams=false;
export function generateStaticParams(){return paths.map(path=>({concept:path.slice(1)}));}
export default async function Page({params}){
 const {concept}=await params;const path='/'+concept;
 if(!paths.includes(path))notFound();
 return <Portal variant="wantok" initialSection={pathSections[path]??'Overview'} access={accessPaths.includes(path)?concept:undefined}/>;
}
