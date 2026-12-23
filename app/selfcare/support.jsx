import {useEffect,useRef,useState} from 'react';
import {Icon} from './design.jsx';
import styles from './portal.module.css';
const channels=[
 ['PhonePlus','Toll-free hotline','1555','Free from any Telikom Limited mobile number','Call 1555','tel:1555'],
 ['Chat','WhatsApp support desk','+675 7600 1555','Instant messaging for data & SIM queries','Chat on WhatsApp','https://wa.me/67576001555'],
 ['Mail','Customer care email','customercare@telikom.com.pg','Written inquiries & fault tickets','Send email','mailto:customercare@telikom.com.pg'],
 ['Building','Waigani headquarters','+675 300 4000','Telikom Rumana Building, Port Moresby','Call reception','tel:+6753004000']
];
const departments=[
 ['Customer Care & General Support','Assistance for mobile airtime, data passes, SIM cards, and account billing.','customercare@telikom.com.pg',[['1555','1555'],['+675 7600 3555','+67576003555']]],
 ['Mobile Technical Support','Dedicated support for 4G LTE modems, mobile APN configurations, and SIM care.','Mobile_Support@telikom.com.pg',[['+675 300 4000','+6753004000']]],
 ['Headquarters Reception & Executive Office','Administrative offices, corporate relations, and official postal correspondences.','Rumana.Reception@telikom.com.pg',[['+675 300 4000','+6753004000']]],
 ['Directory Assistance Services','National PNG white & yellow pages telephone directory lookup hotline.','customercare@telikom.com.pg',[['111','111']]]
];
const contactFaqs=[
 ['How do I reach Telikom Customer Care from another mobile network?','You can reach Telikom Customer Support from any PNG or international phone number by calling (+675) 7600 3555 or messaging our WhatsApp Support Desk at (+675) 7600 1555.'],
 ['Where is the Telikom Headquarters located in Port Moresby?','Our headquarters is located at Telikom Rumana Building, Kumul Avenue, Waigani, Port Moresby, Papua New Guinea. Postal Address: P.O. Box 1349, Waigani, N.C.D.'],
 ['What are the operating hours for Telikom Customer Support?','Contact our Customer Care Hotline (1555) or WhatsApp Support Desk for assistance. Headquarters reception is open Monday to Friday from 8:00 AM to 5:00 PM.']
];
const website='https://telikom-frontend.onrender.com';
function ContactLink({href,children,className}){const external=href.startsWith('https://');return <a href={href} className={className} target={external?'_blank':undefined} rel={external?'noopener noreferrer':undefined}>{children}</a>}

const preferences=[
 {id:'email',icon:'Mail',label:'Emailing',description:'Write to the right support team',title:'Let’s find the right inbox.'},
 {id:'call',icon:'PhonePlus',label:'Calling',description:'Talk to someone directly',title:'Let’s get you talking.'},
 {id:'text',icon:'Chat',label:'Texting',description:'Chat with us on WhatsApp',title:'Send us a message.'},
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
  {departments.filter((row,i,all)=>all.findIndex(r=>r[2].toLowerCase()===row[2].toLowerCase())===i).map(([title,description,email],i)=><ResultCard key={email} icon="Mail" title={title} description={description} primary={i===0}><Action href={'mailto:'+email}>{email}</Action></ResultCard>)}
  <ResultCard icon="Mail" title="Send an enquiry" description="Use the website contact form for written enquiries and complaints."><Action href={website+'/contact'}>Open enquiry form</Action></ResultCard>
 </div>;
 if(method==='call')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="PhonePlus" title="Customer care hotline" description={channels[0][3]} primary><Action href="tel:1555">Call 1555</Action></ResultCard>
  <ResultCard icon="PhonePlus" title="Calling from another network" description="General assistance from other mobile networks or international numbers."><Action href="tel:+67576003555">+675 7600 3555</Action></ResultCard>
  <ResultCard icon="PhonePlus" title="Mobile technical support & headquarters" description="Mobile, modem, SIM and headquarters enquiries."><Action href="tel:+6753004000">+675 300 4000</Action></ResultCard>
  <ResultCard icon="PhonePlus" title="Directory assistance" description={departments[3][1]}><Action href="tel:111">Call 111</Action></ResultCard>
 </div>;
 if(method==='text')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="Chat" title={channels[1][1]} description={channels[1][3]} primary><strong className={styles.supportResultValue}>{channels[1][2]}</strong><Action href={channels[1][5]}>Open WhatsApp</Action></ResultCard>
 </div>;
 if(method==='visit')return <div className={styles.supportResultsGrid}>
  <ResultCard icon="Pin" title="Find a Telikom retail store" description="Explore the official store directory to find a location near you." primary><Action href={website+'/locations/retail'}>Open store locator</Action></ResultCard>
  <ResultCard icon="Building" title="Telikom Rumana Building" description="National headquarters, Port Moresby.">
   <dl className={styles.supportAddress}><dt>Physical address</dt><dd>Section 144 Allotment 17, Kumul Avenue, Waigani NCD, Port Moresby, Papua New Guinea</dd><dt>Postal address</dt><dd>P.O. Box 1349, Waigani, N.C.D., Papua New Guinea</dd><dt>Reception operating hours</dt><dd>Monday to Friday, 8:00 AM to 5:00 PM</dd></dl>
   <Action href="https://maps.app.goo.gl/S7BuW3rYr3A5Zi2E8">Get directions</Action>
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
