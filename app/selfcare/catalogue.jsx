import {useState} from 'react';
import {Icon} from './design.jsx';
import {airtimeCards,categories,initialFilters,visibleOffers,websitePlans} from './website-catalogue.mjs';
import {money} from './model.mjs';
import styles from './catalogue.module.css';

// Rounded colour panel, foil curves, official seal and denomination follow
// the RaitKad artwork shared by the Telikom site's Recharge and plan grids.
const palette={
 3:['#1459a8','#fff','#1459a8'],5:['#f5c72b','#125095','#795800'],
 10:['#b8e2d5','#125095','#286654'],20:['#209b2b','#071f0a','#1a711e'],
 50:['#8a1239','#fff','#8a1239'],100:['#ff8b0a','#492500','#8d4600'],
};
function CardArt({offer,isAirtime}){
 const v=offer.price/100;
 const [ink,fg,priceInk]=palette[v]??['#1459a8','#fff','#1459a8'];
 return <div className={styles.art} aria-hidden="true" style={{'--card-ink':ink,'--card-fg':fg,'--price-ink':priceInk}}>
  <div className={styles.ink}/>
  {[0,1,2,3,4].map(i=><div className={styles.curve} style={{'--curve':i}} key={i}/>)}
  <div className={styles.artHeading}><strong>{isAirtime?'RAITKAD':categories[offer.category]}</strong><span>{isAirtime?'PREPAID':offer.name}</span></div>
  <div className={styles.price}><small>K</small>{v}</div>
  <img className={styles.seal} src="/catalogue-art/png-owned.png" alt="" width="211" height="86" loading="lazy"/>
  <img className={styles.logo} src="/catalogue-art/telikom-logo.svg" alt="" loading="lazy"/>
  <div className={styles.cardMeta}>{[isAirtime?'Airtime':offer.data,offer.validity].filter(Boolean).join(' · ')||'Plan details'}</div>
  <span className={styles.foil}/>
 </div>;
}

export function Catalogue({airtime=false,filters,setFilter,onChoose,onAirtime}){
 const [comparing,Comparing]=useState(false),[selected,Selected]=useState([]);
 const entries=airtime?airtimeCards:websitePlans;
 const picks=entries.filter(offer=>selected.includes(offer.id));
 const toggle=id=>Selected(prev=>prev.includes(id)?prev.filter(k=>k!==id):prev.length<3?[...prev,id]:prev);
 const type=airtime?'airtime':'plan';
 const available=[...new Set(entries.flatMap(p=>p.validity?[p.validity]:[]))]
  .sort((x,y)=>(parseInt(x)||999)-(parseInt(y)||999));
 const shown=visibleOffers(entries,filters);
 const clear=()=>Object.entries(initialFilters).forEach(([k,v])=>setFilter(k,v));
 const filtered=Object.entries(initialFilters).some(([k,v])=>filters[k]!==v);
 const showFilters=!airtime;
 return <section className={styles.catalogue} aria-label={airtime?'RaitKad recharge catalogue':'Telikom plan catalogue'}>
  <div className={styles.heading}>
   <h2>{airtime?'Airtime cards':'Plans'}</h2>
   <div className={styles.headingActions}>
    {!airtime&&<button className={styles.secondary} type="button" onClick={onAirtime}><Icon name="Voucher" size={17}/>Airtime cards</button>}
    <button className={styles.secondary} type="button" aria-pressed={comparing} onClick={()=>{Comparing(!comparing);if(comparing)Selected([]);}}><Icon name="Transfer" size={17}/>{comparing?'Exit compare':'Compare'}</button>
   </div>
  </div>
  <label className={styles.search}><Icon name="Search" size={19}/><input type="search" aria-label={airtime?'Search airtime cards':'Search plans'} placeholder={airtime?'Search by amount or validity':'Search by name, data or price'} value={filters.query} onChange={e=>setFilter('query',e.target.value)}/></label>
  {showFilters&&<div className={styles.chips} aria-label="Plan categories">
   {[['all','All plans'],...Object.entries(categories)].map(([key,label])=><button type="button" key={key} aria-pressed={filters.category===key} onClick={()=>setFilter('category',key)}>{label}</button>)}
  </div>}
  <div className={styles.filters}>
   <label><span>Validity</span><select aria-label="Validity" value={filters.validity} onChange={e=>setFilter('validity',e.target.value)}><option value="Any">Any validity</option>{available.map(v=><option key={v}>{v}</option>)}</select></label>
   {showFilters&&<label><span>Price</span><select aria-label="Price" value={filters.maxPrice} onChange={e=>setFilter('maxPrice',e.target.value)}>{['Any','Up to K5','Up to K20','Up to K50','Up to K100'].map(v=><option key={v} value={v}>{v==='Any'?'Any price':v}</option>)}</select></label>}
   <label><span>Sort</span><select aria-label="Sort" value={filters.sort} onChange={e=>setFilter('sort',e.target.value)}>{['Featured','Price: low to high','Price: high to low'].map(v=><option key={v}>{v}</option>)}</select></label>
  </div>
  <div className={styles.resultLine}><span role="status">{shown.length} {airtime?'airtime card':'plan'}{shown.length===1?'':'s'}</span>{filtered&&<button className={styles.textButton} type="button" onClick={clear}>Clear filters</button>}</div>
  {comparing&&<div className={styles.compare} aria-label="Selected for comparison">
   <div className={styles.compareHeader}><strong>Compare {airtime?'airtime cards':'plans'}</strong><span role="status">{picks.length} of 3 selected</span></div>
   {picks.length===0?<p>Select up to 3 cards.</p>:
    <div className={styles.compareGrid}>{picks.map(p=><article key={p.id}>
     <b>{p.name}</b><span>{money(p.price)}</span>
     <span>{[p.data,p.validity].filter(Boolean).join(' · ')||'See plan details'}</span>
     <div><button className={styles.textButton} type="button" aria-label={'Remove '+p.name+' from comparison'} onClick={()=>toggle(p.id)}>Remove</button>
     <button className={styles.secondary} type="button" aria-label={'Choose '+p.name} onClick={()=>onChoose(p)}>Choose</button></div>
    </article>)}</div>}
  </div>}
  {shown.length?<div className={styles.grid}>
   {shown.map((offer,index)=><div className={styles.cardSlot} key={offer.id}><button type="button" className={styles.card} style={{'--deal':Math.min(index,6)}} data-catalogue-card={type} data-feedback={airtime?'topup':'plans'} aria-label={airtime?offer.name:offer.name+' · '+money(offer.price)} onClick={()=>onChoose(offer)}>
    <CardArt offer={offer} isAirtime={airtime}/>
    <span className={styles.cardAction}>{airtime?'Top up K'+offer.amount:'View plan'} <Icon name="Arrow" size={17}/></span>
   </button>{comparing&&<label className={styles.compareCheck}><input type="checkbox" checked={selected.includes(offer.id)} aria-label={'Compare '+offer.name+' '+money(offer.price)} onChange={()=>toggle(offer.id)} disabled={selected.length>=3&&!selected.includes(offer.id)}/> Compare</label>}</div>)}
  </div>:<div className={styles.empty}><Icon name="Search" size={26}/><p>{airtime?'No airtime cards match.':'No plans match.'}</p></div>}
 </section>;
}
