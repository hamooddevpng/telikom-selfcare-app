import {useEffect,useRef,useState} from 'react';
import {Icon} from './design.jsx';
import styles from './portal.module.css';
// Contact details from Telikom's official Contact Us and Retail Stores pages.
const contactPage='https://www.telikom.com.pg/contact/';
const retailPage='https://www.telikom.com.pg/locations/retail/';
const customerEmail='customercare@telikom.com.pg';
const receptionEmail='Rumana.Reception@telikom.com.pg';
const departments=[
 ['Customer Care & General Support','Help with mobile services, data, SIM cards and account enquiries.',customerEmail],
 ['Head Office Reception','For head office and corporate enquiries.',receptionEmail]
];
const contactFaqs=[
 ['How do I reach Telikom Customer Care?','Telikom lists 1555 and +675 7600 3555 as its customer care numbers. You can also email '+customerEmail+'.'],
 ['Where is the Telikom Headquarters located in Port Moresby?','Telikom Rumana, Section 136 Allotment 17, Kumul Avenue, Waigani 131. Postal address: PO Box 1349, Waigani.'],
 ['What are the operating hours for Telikom Customer Support?','Telikom lists its Customer Care team as available 24 hours a day, seven days a week.']
];
function ContactLink({href,children,className}){const external=href.startsWith('https://');return <a href={href} className={className} target={external?'_blank':undefined} rel={external?'noopener noreferrer':undefined}>{children}</a>}

const preferences=[
 {id:'email',icon:'Mail',label:'Emailing',description:'Write to the right support team',title:'Let’s find the right inbox.'},
 {id:'call',icon:'PhonePlus',label:'Calling',description:'Talk to someone directly',title:'Let’s get you talking.'},
 {id:'text',icon:'Chat',label:'Texting',description:'Send a written enquiry',title:'Send us a message.'},
 {id:'visit',icon:'Pin',label:'Visiting a store',description:'Get help face to face',title:'Find help near you.'},
 {id:'self',icon:'Search',label:'Finding answers myself',description:'Explore common questions',title:'Find the answer you need.'}
];
function ResultCard({icon,title,description,children,primary=false}){
 return <article className={styles.supportResultCard} data-primary={primary}>
  <span className={styles.supportResultIcon}><Icon name={icon} size={23}/></span>
  <div className={styles.supportResultBody}><h3>{title}</h3>{description&&<p>{description}</p>}{children}</div>
 </article>;
}
function Action({href,children}){return <ContactLink href={href} className={styles.supportAction}>{children}<Icon name="Arrow" size={16}/></ContactLink>}
function ContactOptions({method,search,setSearch,faqs}){
 if(method==='email')return <div className={styles.supportResultsGrid}>
  {departments.map(([title,description,email],i)=><ResultCard key={email} icon="Mail" title={title} description={description} primary={i===0}><Action href={'mailto:'+email}>{email}</Action></ResultCard>)}
  <ResultCard icon="Mail" title="Send an enquiry" description="Use the website contact form for written enquiries and complaints."><Action href={contactPage}>Open enquiry form</Action></ResultCard>
 </div>;
 if(method==='call')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="PhonePlus" title="Customer care hotline" description="Telikom Customer Care number." primary><Action href="tel:1555">Call 1555</Action></ResultCard>
  <ResultCard icon="PhonePlus" title="Customer care alternate number" description="The full Customer Care telephone number listed by Telikom."><Action href="tel:+67576003555">+675 7600 3555</Action></ResultCard>
  <ResultCard icon="PhonePlus" title="Head office reception" description="For head office and corporate enquiries."><Action href="tel:+6753004000">+675 300 4000</Action></ResultCard>
 </div>;
 if(method==='text')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="Chat" title="Send an enquiry" description="Use Telikom’s online enquiry form to send a message." primary><Action href={contactPage}>Open enquiry form</Action></ResultCard>
  <ResultCard icon="Mail" title="Customer care email" description="Send a written enquiry to Customer Care."><Action href={'mailto:'+customerEmail}>{customerEmail}</Action></ResultCard>
 </div>;
 if(method==='visit')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="Pin" title="Find a Telikom retail store" description="Explore the official store directory to find a location near you." primary><Action href={retailPage}>Open store locator</Action></ResultCard>
  <ResultCard icon="Building" title="Telikom Rumana Building" description="National headquarters, Port Moresby.">
   <dl className={styles.supportAddress}><dt>Physical address</dt><dd>Section 136 Allotment 17, Kumul Avenue, Waigani 131</dd><dt>Postal address</dt><dd>P.O. Box 1349, Waigani, N.C.D., Papua New Guinea</dd></dl>
   <Action href={contactPage}>View contact and map</Action>
  </ResultCard>
 </div>;
 return <div className={styles.supportAnswerPanel}><label className={styles.supportSearch}><Icon name="Search" size={19}/><input type="search" aria-label="Search help" placeholder="Search help" value={search} onChange={e=>setSearch(e.target.value)}/></label><div className={styles.supportFaqs}>{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}{!faqs.length&&<p>No matching answers. Try a different search or choose another way to contact us.</p>}</div></div>;
}
export default function Support({selfCareFaqs=[],signedIn,onBack}){
 const [method,setMethod]=useState(null),[search,setSearch]=useState('');
 const stepHeading=useRef(null),firstRender=useRef(true);
 const selected=preferences.find(p=>p.id===method);
 const faqs=[...contactFaqs,...selfCareFaqs].filter(row=>row.join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 useEffect(()=>{if(firstRender.current){firstRender.current=false;return;}stepHeading.current?.focus({preventScroll:true});},[method]);
 const choose=id=>{setSearch('');setMethod(id);};
 return <section className={styles.supportPage} aria-label="Telikom support">
  <div className={styles.supportJourney}>
   <aside className={styles.supportJourneyBrand}>
    <div className={styles.supportJourneyPattern} aria-hidden="true"/>
    <div className={styles.supportJourneyEmblem}><Icon name="Support" size={48}/></div>
    <div><span className={styles.supportJourneyKicker}>YOUR TELIKOM</span><h2>Help centre</h2><p>Here for you, wherever you call home.</p></div>
    <div className={styles.supportJourneySteps} aria-label="Support steps">
     <div data-current={!method}><span>{method?<Icon name="Check" size={15}/>:1}</span><div><b>Choose your way</b><small>How you prefer to get help</small></div></div>
     <div data-current={!!method}><span>2</span><div><b>Get connected</b><small>Find the right support option</small></div></div>
    </div>
    <div className={styles.supportJourneyFooter}>Connecting Papua New Guinea</div>
   </aside>
   <div className={styles.supportJourneyMain}>
    <div className={styles.supportJourneyProgress} aria-label={method?'Step 2 of 2':'Step 1 of 2'}><span>STEP {method?2:1} OF 2</span><div><i/><i data-done={!!method}/></div></div>
    {!selected?<div className={styles.supportJourneyStep} key="choose">
     <h3 ref={stepHeading} tabIndex={-1}>How would you like to get help?</h3><p>Choose the way that feels most comfortable for you.</p>
     <div className={styles.supportChoiceGrid} aria-label="Contact preferences">
      {preferences.map((item,i)=><button type="button" key={item.id} className={styles.supportChoice} style={{'--choice-delay':i*55+'ms'}} onClick={()=>choose(item.id)}><span className={styles.supportChoiceIcon}><Icon name={item.icon} size={27}/></span><span className={styles.supportChoiceText}><small>I'm more comfortable</small><b>{item.label}</b><span>{item.description}</span></span><span className={styles.supportChoiceArrow}><Icon name="Arrow" size={18}/></span></button>)}
     </div>
    </div>:<div className={styles.supportJourneyStep} key={method}>
     <button type="button" className={styles.supportChange} onClick={()=>choose(null)}><Icon name="Back" size={18}/> Change how I get help</button>
     <div className={styles.supportSelected}><Icon name={selected.icon} size={15}/>{selected.label}</div>
     <h3 ref={stepHeading} tabIndex={-1}>{selected.title}</h3><p>Choose the option that best suits your needs.</p>
     <ContactOptions method={method} search={search} setSearch={setSearch} faqs={faqs}/>
    </div>}
   </div>
  </div>
  {!signedIn&&<button type="button" className={styles.primary} onClick={onBack}>Back to sign in</button>}
 </section>;
}
