import { notFound } from 'next/navigation';
const names = {raggiana:'Raggiana',wantok:'Wantok'};
export function generateStaticParams(){return Object.keys(names).map(concept=>({concept}));}
export const dynamicParams=false;
export default async function ConceptPage({params}) {
  const {concept}=await params;
  if (!Object.hasOwn(names,concept)) notFound();
  return <main style={{height:'100dvh',width:'100%',overflow:'hidden'}}><iframe title={names[concept]+' Telikom Selfcare dashboard demo'} src={'/legacy#/'+concept} style={{display:'block',width:'100%',height:'100%',border:0}} /></main>;
}
