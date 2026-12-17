import {useId} from 'react';
import styles from './portal.module.css';

const headings={topup:'Airtime top-up',voucher:'Redeem voucher',loan:'Loan Me',power:'GetPawa',transfer:'Transfer credit'};

function Phone({x,y,rotation=0,children,fill}){
 return <g transform={'translate('+x+' '+y+') rotate('+rotation+' 29 52)'}>
  <rect x="3" y="5" width="58" height="106" rx="13" fill="#001b43" opacity=".57"/>
  <rect width="58" height="106" rx="13" fill="#072955" stroke="#87d0ff" strokeWidth="2"/>
  <rect x="5" y="7" width="48" height="86" rx="8" fill={fill} stroke="#52b8fa" strokeWidth=".8"/>
  <path d="M22 100h14" stroke="#a8defe" strokeWidth="2" strokeLinecap="round"/>
  {children}
 </g>;
}

function TopUp({fill}){
 return <>
  <g opacity=".68" fill="none" stroke="#73ccff">
   <path d="M18 112C46 118 66 109 88 85M172 99c40 7 59-3 77-28" strokeDasharray="3 7"/>
   <path className={styles.artTrace} d="M162 42a38 38 0 0 1 53 13m-62-20a51 51 0 0 1 72 18" strokeWidth="2" strokeLinecap="round"/>
  </g>
  <Phone x={80} y={19} rotation={-10} fill={fill}>
   <circle cx="29" cy="38" r="13" fill="#bceaff"/>
   <path d="m30 26-9 14h7l-1 10 10-15h-7z" fill="#0055b3"/>
   <path d="M15 65h28M15 73h22" stroke="#a5deff" strokeLinecap="round" strokeWidth="3"/>
  </Phone>
  <g className={styles.artPulse}><circle cx="161" cy="78" r="25" fill="#0a73cb" stroke="#83daff" strokeWidth="2"/><path d="M149 78h24m-12-12v24" stroke="#f4fcff" strokeWidth="4" strokeLinecap="round"/></g>
 </>;
}

function Voucher({fill}){
 return <>
  <g transform="translate(38 44) rotate(-8 82 35)">
   <path d="M12 6h147a10 10 0 0 1 10 10v12a8 8 0 0 0 0 16v16a10 10 0 0 1-10 10H12A10 10 0 0 1 2 60V44a8 8 0 0 0 0-16V16A10 10 0 0 1 12 6Z" fill="#001b43" opacity=".6" transform="translate(4 8)"/>
   <path d="M12 6h147a10 10 0 0 1 10 10v12a8 8 0 0 0 0 16v16a10 10 0 0 1-10 10H12A10 10 0 0 1 2 60V44a8 8 0 0 0 0-16V16A10 10 0 0 1 12 6Z" fill={fill} stroke="#9adfff" strokeWidth="2"/>
   <path d="M118 9v58" stroke="#9adfff" strokeDasharray="3 4"/>
   <rect x="18" y="21" width="42" height="29" rx="5" fill="#caefff"/>
   <path d="M23 44l33-19M32 48l24-14" stroke="#62b9e9" strokeWidth="2"/>
   <path d="M73 24h30m-30 10h21m-21 11h16" stroke="#e1f7ff" strokeWidth="3" strokeLinecap="round"/>
   <path d="M129 23v29m5-29v29m7-29v29m5-29v29m5-29v29" stroke="#c8ecff" strokeWidth="2"/>
   <path className={styles.voucherShine} d="M17 10h12L11 64H4z" fill="#e2f8ff" opacity="0"/>
  </g>
  <path d="M38 31l-9-8m8 19-13-1m183 75 12 5m-14-13 11-2" fill="none" stroke="#82dbff" strokeLinecap="round" strokeWidth="2"/>
 </>;
}

function Loan({fill}){
 return <>
  <circle cx="105" cy="68" r="51" fill="#0064a9" opacity=".35" stroke="#53aafa"/>
  <path d="M42 122h164m-156 8h125" stroke="#63b8f8" strokeWidth="1.5" opacity=".45"/>
  <g transform="translate(57 28)">
   <rect x="1" y="8" width="125" height="82" rx="13" fill="#001b43" opacity=".67"/>
   <rect width="125" height="82" rx="13" fill={fill} stroke="#93d5ff" strokeWidth="2"/>
   <path d="M12 62h100" stroke="#86cffa" strokeWidth="1.5"/>
   <path d="M17 69h25m-25 5h17" stroke="#c7edff" strokeWidth="2.5" strokeLinecap="round"/>
   <path className={styles.artTrace} d="m17 50 23-17 15 7 23-17 18-13m-17 1 17-1-2 17" fill="none" stroke="#dbf6ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
  <g className={styles.artPulse}>
   <circle cx="186" cy="92" r="21" fill="#195ca2" stroke="#a9dffd" strokeWidth="2"/>
   <circle cx="186" cy="92" r="15" fill="#caecff" stroke="#5cc0fb" strokeWidth="2"/>
   <path d="M181 85v14m10-14-10 8 11 7" fill="none" stroke="#0a579c" strokeWidth="2.5" strokeLinecap="round"/>
  </g>
 </>;
}

function Power({fill}){
 return <>
  <path d="M22 123h185m-175-9h33m118 0h41M160 27l32-14m-25 22 33-9" stroke="#54b4f6" fill="none" strokeWidth="2" strokeLinecap="round" opacity=".57"/>
  <g transform="translate(77 17)">
   <path d="M22 98v21m22-21v21m22-21v21" stroke="#96d9ff" strokeWidth="3" strokeLinecap="round"/>
   <rect x="4" y="5" width="90" height="96" rx="12" fill="#001936" opacity=".7"/>
   <rect width="90" height="96" rx="12" fill={fill} stroke="#9adfff" strokeWidth="2"/>
   <rect x="11" y="13" width="68" height="29" rx="5" fill="#bcecff"/>
   <path d="M21 22h9v11h-9zm19 0h9v11h-9zm19 0h9v11h-9z" fill="none" stroke="#135f9b" strokeWidth="2"/>
   <path d="M19 57h50m-50 11h34m-34 10h39" stroke="#94d7ff" strokeWidth="3" strokeLinecap="round"/>
  </g>
  <g className={styles.artPulse}><circle cx="178" cy="80" r="23" fill="#0069bb" stroke="#8bd9ff" strokeWidth="2"/><path d="m181 63-15 19h11l-2 15 15-20h-11z" fill="#e0f7ff"/></g>
 </>;
}

function Transfer({fill}){
 return <>
  <Phone x={46} y={24} rotation={-9} fill={fill}><path d="M16 49h25m-25 12h19" stroke="#a5deff" strokeWidth="3" strokeLinecap="round"/><circle cx="28" cy="28" r="8" fill="#90dafd"/></Phone>
  <Phone x={158} y={24} rotation={9} fill={fill}><path d="M16 62h24m-24 11h16" stroke="#a5deff" strokeWidth="3" strokeLinecap="round"/><path d="m20 34 6 6 12-15" stroke="#d1f4ff" fill="none" strokeWidth="3" strokeLinecap="round"/></Phone>
  <path className={styles.artTrace} d="M105 53c14-12 30-12 50 0m-9-9 10 9-13 2m14 37c-18 11-36 11-52 0m8 9-9-10 13-2" stroke="#a6e3ff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  <g className={styles.transferPacket}><circle cx="116" cy="71" r="11" fill="#a2e4ff" stroke="#e6fbff" strokeWidth="2"/><path d="M113 67v8m6-8-6 5 6 4" fill="none" stroke="#00579f" strokeWidth="1.5"/></g>
 </>;
}

const scenes={topup:TopUp,voucher:Voucher,loan:Loan,power:Power,transfer:Transfer};
export function RechargeIllustration({kind,variant}){
 const id=useId().replaceAll(':','');
 const Scene=scenes[kind];
 const title=headings[kind];
 return <div className={styles.rechargeIllustration} data-recharge-art={kind} data-theme-art={variant} aria-hidden="true">
  <svg viewBox="0 0 620 165" preserveAspectRatio="xMaxYMid slice" focusable="false">
   <defs>
    <linearGradient id={id+'Fill'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#168ad4"/><stop offset="1" stopColor="#07366e"/></linearGradient>
    <radialGradient id={id+'Glow'}><stop stopColor="#178cd5" stopOpacity=".82"/><stop offset="1" stopColor="#06376c" stopOpacity="0"/></radialGradient>
    <pattern id={id+'Dots'} width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8dccff" opacity=".28"/></pattern>
   </defs>
   <rect width="620" height="165" fill={'url(#'+id+'Dots)'}/>
   <ellipse cx="458" cy="88" rx="240" ry="119" fill={'url(#'+id+'Glow)'}/>
   {variant==='raggiana'?
    <g fill="none" stroke="#8cd2ff" strokeWidth="1" opacity=".20"><path d="m262 166 71-73 47 47 75-75 98 98m-252 2 53-55 27 28 75-73 98 98M493 10l61 61 61-61m-98 0 37 37 37-37M582 116l38-38v82z"/><path d="m244 10 22 22-22 22-22-22z"/></g>:
    <g fill="none" stroke="#85dbfb" opacity=".28"><path d="M212 147c93-59 168-57 244-26s96 17 170-47m-411 91c109-66 169-47 238-23s111 10 172-50"/><path d="M273 118q60-60 167-43" strokeDasharray="3 6"/></g>}
   <g transform="translate(326 8)">
    <g className={styles.artScene} data-motion-scene={kind}><Scene fill={'url(#'+id+'Fill)'}/></g>
   </g>
  </svg>
  <div className={styles.artLabel}><small>RECHARGE</small><strong>{title}</strong></div>
 </div>;
}
