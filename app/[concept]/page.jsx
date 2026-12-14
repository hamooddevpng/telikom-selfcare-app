import {notFound} from 'next/navigation';
import Portal from '../selfcare/portal.jsx';
const variants=['raggiana','wantok'];
export function generateStaticParams(){return variants.map(concept=>({concept}));}
export const dynamicParams=false;
export default async function ConceptPage({params}){
 const {concept}=await params;
 if(!variants.includes(concept))notFound();
 return <Portal variant={concept}/>;
}
