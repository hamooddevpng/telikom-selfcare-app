import {notFound} from 'next/navigation';
import Portal from '../../selfcare/portal.jsx';

const modes=['sign-in','sign-up'];
export const dynamicParams=false;
export function generateStaticParams(){return ['raggiana','wantok'].flatMap(concept=>modes.map(access=>({concept,access})));}

export default async function AccessPage({params}){
 const {concept,access}=await params;
 if(!['raggiana','wantok'].includes(concept)||!modes.includes(access))notFound();
 return <Portal variant={concept} access={access}/>;
}
