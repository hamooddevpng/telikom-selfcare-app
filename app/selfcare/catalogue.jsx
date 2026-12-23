import {useEffect,useRef,useState} from 'react';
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
 const title=isAirtime?'RaitKad':categories[offer.category];
 const titleSize=title.length>16?'small':title.length>10?'medium':'large';
 const priceDigits=String(v).replace(/\D/g,'').length;
 return <div className={styles.art} aria-hidden="true" style={{'--card-ink':ink,'--card-fg':fg,'--price-ink':priceInk}}>
  <div className={styles.ink}/>
  {[0,1,2,3,4].map(i=><div className={styles.curve} style={{'--curve':i}} key={i}/>)}
  <div className={styles.artHeading} data-title-size={titleSize}><strong>{title}</strong><span>{isAirtime?'PREPAID':offer.name}</span></div>
  <div className={styles.price} data-price-digits={priceDigits}><small>K</small><span>{v}</span></div>
  <img className={styles.seal} src="/catalogue-art/png-owned.png" alt="" width="211" height="86" loading="lazy"/>
  <img className={styles.logo} src="/catalogue-art/telikom-logo.svg" alt="" loading="lazy"/>
  <div className={styles.cardMeta}>{[isAirtime?'Airtime':offer.data,offer.validity].filter(Boolean).join(' · ').replace(/(\d)\s*(GB|MB)\b/gi,'$1 $2')||'Plan details'}</div>
  <span className={styles.foil}/>
 </div>;
}

// Adapted from the website's useRaitKadCardFace: 220ms mouse hover,
 // explicit tap/keyboard activation, and genuine two-sided 3D rotation.
function PlanFlipCard({offer,index,onChoose}){
 const [flipped,setFlipped]=useState(false);
 const timer=useRef(null),root=useRef(null),front=useRef(null),back=useRef(null),focusNext=useRef(null);
 const cancel=()=>{if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}};
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);},[]);
 useEffect(()=>{
  if(focusNext.current){(flipped?back:front).current?.focus({preventScroll:true});focusNext.current=null;}
 },[flipped]);
 const show=(next,focus=false)=>{cancel();if(focus)focusNext.current=next?'back':'front';setFlipped(next);};
 const enter=e=>{
  if(e.pointerType!=='mouse'||root.current?.contains(document.activeElement))return;
  cancel();timer.current=setTimeout(()=>{timer.current=null;if(!root.current?.contains(document.activeElement))setFlipped(true);},220);
 };
 const leave=e=>{if(e.pointerType==='mouse'){cancel();if(!root.current?.contains(document.activeElement))setFlipped(false);}};
 return <div ref={root} className={styles.flipCard} data-flipped={flipped} style={{'--deal':Math.min(index,11)}} onPointerEnter={enter} onPointerLeave={leave} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)&&!e.currentTarget.matches(':hover'))show(false);}} onKeyDown={e=>{if(e.key==='Escape'&&flipped){e.preventDefault();show(false,true);}}}>
  <div className={styles.flipInner}>
   <button ref={front} type="button" className={styles.card+' '+styles.flipFront} data-catalogue-card="plan" data-feedback="plans" aria-label={offer.name+' · '+money(offer.price)} aria-hidden={flipped} tabIndex={flipped?-1:0} inert={flipped||undefined} onClick={()=>show(true,true)}>
    <CardArt offer={offer} isAirtime={false}/>
    <span className={styles.cardAction}>View plan <Icon name="Transfer" size={17}/></span>
   </button>
   <div className={styles.flipBack} aria-hidden={!flipped} inert={!flipped||undefined}>
    <div className={styles.flipHeading}><div><span>{categories[offer.category]}</span><h3>{offer.name}</h3></div><button ref={back} type="button" className={styles.flipReturn} aria-label={'Show card artwork for '+offer.name} onClick={()=>show(false,true)}><Icon name="Back" size={14}/>Card</button></div>
    <div className={styles.flipFacts}><div><small>Includes</small><b>{offer.data||'Not listed'}</b></div><div><small>Price</small><b>{money(offer.price)}</b></div><div><small>Validity</small><b>{offer.validity||'Not listed'}</b></div></div>
    {!!offer.features?.length&&<ul className={styles.flipFeatures}>{offer.features.map((feature,i)=><li key={i}>{feature}</li>)}</ul>}
    <button type="button" className={styles.flipChoose} aria-label={'Choose plan '+offer.name+' · '+money(offer.price)} onClick={()=>onChoose(offer)}>Choose plan <Icon name="Arrow" size={16}/></button>
   </div>
  </div>
 </div>;
}

export function Catalogue({
 airtime=false,filters,setFilter,onChoose,onAirtime,service,onBack,
 comparing,onCompareMode,selected,onToggle,onComparison,filtersOpen,onFilters,
}){
 const entries=airtime?airtimeCards:websitePlans;
 const type=airtime?'airtime':'plan';
 const available=[...new Set(entries.flatMap(p=>p.validity?[p.validity]:[]))]
  .sort((x,y)=>(parseInt(x)||999)-(parseInt(y)||999));
 const shown=visibleOffers(entries,filters);
 const clear=()=>Object.entries(initialFilters).forEach(([k,v])=>setFilter(k,v));
 const filtered=Object.entries(initialFilters).some(([k,v])=>filters[k]!==v);
 const filterCount=['validity','maxPrice','sort'].filter(k=>filters[k]!==initialFilters[k]).length;
 return <section className={styles.catalogue} aria-label={airtime?'RaitKad recharge catalogue':'Telikom plan catalogue'}>
  <header className={styles.masthead}>
   <div className={styles.titleRow}>
    <button className={styles.mastBack} type="button" aria-label="Back" data-feedback="back" onClick={onBack}><Icon name="Back" size={18}/></button>
    <h2>{airtime?'Airtime cards':'Plans'}</h2>
    {!airtime&&<button className={styles.mastLink} type="button" onClick={onAirtime}><Icon name="Voucher" size={16}/>Airtime cards</button>}
   </div>
   <div className={styles.serviceInMast}>{service}</div>
  </header>
  <div className={styles.searchRow}>
   <label className={styles.search}><Icon name="Search" size={19}/><input type="search" aria-label={airtime?'Search airtime cards':'Search plans'} placeholder={airtime?'Search cards':'Search plans or data'} value={filters.query} onChange={e=>setFilter('query',e.target.value)}/></label>
   <button type="button" className={styles.filterButton} aria-label="Filters" aria-expanded={filtersOpen} aria-controls="catalogue-filters" onClick={onFilters}><Icon name="Filter" size={17}/>Filters{filterCount>0&&<small aria-hidden="true">{filterCount}</small>}</button>
  </div>
  {!airtime&&<div className={styles.chips} aria-label="Plan categories">
   {[['all','All plans'],...Object.entries(categories)].map(([key,label])=><button type="button" key={key} aria-pressed={filters.category===key} onClick={()=>setFilter('category',key)}>{label}</button>)}
  </div>}
  {filtersOpen&&<div className={styles.filters} id="catalogue-filters">
   <label><span>Validity</span><select aria-label="Validity" value={filters.validity} onChange={e=>setFilter('validity',e.target.value)}><option value="Any">Any validity</option>{available.map(v=><option key={v}>{v}</option>)}</select></label>
   {!airtime&&<label><span>Price</span><select aria-label="Price" value={filters.maxPrice} onChange={e=>setFilter('maxPrice',e.target.value)}>{['Any','Up to K5','Up to K20','Up to K50','Up to K100'].map(v=><option key={v} value={v}>{v==='Any'?'Any price':v}</option>)}</select></label>}
   <label><span>Sort</span><select aria-label="Sort" value={filters.sort} onChange={e=>setFilter('sort',e.target.value)}>{['Featured','Price: low to high','Price: high to low'].map(v=><option key={v}>{v}</option>)}</select></label>
  </div>}
  <div className={styles.resultLine}><span role="status">{shown.length} {airtime?'airtime card':'plan'}{shown.length===1?'':'s'}</span>
   <div className={styles.countActions}>
    {filtered&&<button className={styles.textButton} type="button" onClick={clear}>Clear filters</button>}
    {!comparing&&<button className={styles.compareEntry} type="button" onClick={onCompareMode}><Icon name="Transfer" size={16}/>Compare</button>}
   </div>
  </div>
  {comparing&&<div className={styles.compareTray} aria-label="Selected for comparison">
   <span role="status">{selected.length} of 3 selected</span>
   <button className={styles.trayExit} type="button" onClick={onCompareMode}>Exit compare</button>
   <button className={styles.trayPrimary} type="button" disabled={selected.length<2} onClick={onComparison}>Compare selected<Icon name="Arrow" size={16}/></button>
  </div>}
  {shown.length?<div className={styles.grid}>
   {shown.map((offer,index)=><div className={styles.cardSlot} key={offer.id}>{airtime?<button type="button" className={styles.card} style={{'--deal':Math.min(index,6)}} data-catalogue-card={type} data-feedback="topup" aria-label={offer.name} onClick={()=>onChoose(offer)}>
    <CardArt offer={offer} isAirtime={true}/>
    <span className={styles.cardAction}>Top up K{offer.amount} <Icon name="Arrow" size={17}/></span>
   </button>:<PlanFlipCard offer={offer} index={index} onChoose={onChoose}/>} {comparing&&<label className={styles.compareCheck}><input type="checkbox" checked={selected.includes(offer.id)} aria-label={'Compare '+offer.name+' '+money(offer.price)} onChange={()=>onToggle(offer.id)} disabled={selected.length>=3&&!selected.includes(offer.id)}/> Compare</label>}</div>)}
  </div>:<div className={styles.empty}><Icon name="Search" size={26}/><p>{airtime?'No airtime cards match.':'No plans match.'}</p></div>}
 </section>;
}

export function CatalogueComparison({airtime,selected,onChoose,onRemove}){
 const entries=airtime?airtimeCards:websitePlans;
 const picks=selected.flatMap(id=>entries.find(p=>p.id===id)||[]);
 return <section className={styles.catalogue} aria-label="Card comparison">
  <div className={styles.comparisonTitle}><Icon name="Transfer" size={24}/><h2>{airtime?'Compare airtime cards':'Compare plans'}</h2></div>
  <div className={styles.comparisonGrid} data-count={picks.length}>
   {picks.map(offer=><article className={styles.compareColumn} key={offer.id}>
    <CardArt offer={offer} isAirtime={airtime}/>
    <div className={styles.compareBody}>
     <h3>{offer.name}</h3>
     <dl><dt>Price</dt><dd>{money(offer.price)}</dd><dt>{airtime?'Type':'Includes'}</dt><dd>{offer.data||'Not listed'}</dd><dt>Validity</dt><dd>{offer.validity||'Not listed'}</dd></dl>
     <button className={styles.trayPrimary} type="button" aria-label={'Choose '+offer.name} onClick={()=>onChoose(offer)}>{airtime?'Top up':'Choose plan'} <Icon name="Arrow" size={16}/></button>
     <button className={styles.textButton} type="button" aria-label={'Remove '+offer.name+' from comparison'} onClick={()=>onRemove(offer.id)}>Remove</button>
    </div>
   </article>)}
  </div>
  {picks.length===0&&<p className={styles.empty}>No cards selected.</p>}
 </section>;
}
