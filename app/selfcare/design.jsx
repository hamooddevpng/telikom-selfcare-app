import styles from './portal.module.css';
import {RechargeIllustration} from './recharge-art.jsx';
const icons={
 Home:'M3 11l9-8 9 8v9h-6v-6H9v6H3z',
 Recharge:'M13 2L5 14h6l-1 8 9-12h-6z',
 Plans:'M2 8l10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5',
 Activity:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6',
 More:'M4 6h16M4 12h16M4 18h16',
 Filter:'M4 7h16M7 12h10m-7 5h4M8 5v4m8 1v4m-4 1v4',
 Search:'M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zM16 16l5 5',
 Support:'M3 14v-2a9 9 0 0 1 18 0v2M3 14v3a2 2 0 0 0 2 2h2v-7H5a2 2 0 0 0-2 2zm18 0v3a2 2 0 0 1-2 2h-2v-7h2a2 2 0 0 1 2 2zm-4 5c0 2-2 3-5 3',
 Chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
 Mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 Building:'M4 22V3h12v19M16 10h4v12M2 22h20M8 7h4M8 11h4M8 15h4M9 22v-3h2v3',
 Pin:'M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
 Help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-3-13a3 3 0 0 1 6 0c0 2-3 2-3 4m0 4v.1',
 Usage:'M4 20h16M7 16v-4m5 4V8m5 8V4',
 Account:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
 PhonePlus:'M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7m-8 5h4m6-14v7m-3.5-3.5h7',
 Loan:'M3 8h17v12H3zM3 8l14-4 2 4m-1 4h5v4h-5a2 2 0 0 1 0-4Z',
 Meter:'M4 3h16v18H4zM7 6h10v6H7zm5 8-2 3h3l-1 2',
 Voucher:'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z',
 Transfer:'M3 7h17l-4-4m5 14H4l4 4',
 Chevron:'M9 6l6 6-6 6',
 Arrow:'M4 12h15m-6-6 6 6-6 6',
 Close:'M6 6l12 12M18 6L6 18',
 Back:'M14 6l-6 6 6 6',
 Check:'m5 12 4 4 10-10',
};
export function Icon({name,size=20}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]||icons.Recharge}/></svg>}
export const rechargeIcons={topup:'PhonePlus',voucher:'Voucher',loan:'Loan',power:'Meter',transfer:'Transfer'};
export function RechargeArt({variant,kind}){
 if(!Object.hasOwn(rechargeIcons,kind))return <Artwork variant={variant}/>;
 return <RechargeIllustration key={kind} kind={kind} variant={variant}/>;
}
export function Artwork({variant}){
 return <div aria-hidden="true" className={styles.artwork} data-artwork={variant}>
  {variant==='wantok'?<picture><source media="(max-width:689px)" srcSet="/demo-art/mobile"/><img alt="" src="/demo-art/wide"/></picture>:<>
   <img className={styles.motifs} alt="" src="/concept-art/raggiana-motifs.svg"/>
   <img className={styles.birdArt} alt="" src="/concept-art/raggiana-bird.svg"/>
  </>}
 </div>;
}
export function Steps({step}){return <ol className={styles.steps} aria-label="Transaction progress">{['Details','Review','Receipt'].map((x,i)=><li key={x} data-state={i<step?'done':i===step?'current':'next'} aria-current={i===step?'step':undefined}><b>{i<step?<Icon name="Check" size={13}/>:i+1}</b><span>{x}</span></li>)}</ol>}
