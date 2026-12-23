import {useState} from 'react';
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
export default function Support({selfCareFaqs=[],signedIn,onBack}){
 const [search,setSearch]=useState('');
 const faqs=[...contactFaqs,...selfCareFaqs].filter(row=>row.join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 return <section className={styles.supportPage} aria-label="Telikom support">
  <div className={styles.supportHero}><div><span>TELIKOM CUSTOMER CARE</span><h2>Help centre</h2><p>Reliable support. Here for you.</p></div><div className={styles.supportHeroIcon}><Icon name="Support" size={48}/></div></div>
  <div className={styles.supportChannels}>{channels.map(([icon,title,value,description,action,href],i)=><article className={styles.supportChannel} data-primary={i===0} key={title} style={{'--support-delay':i*55+'ms'}}><i><Icon name={icon} size={24}/></i><h3>{title}</h3><p>{description}</p><strong>{value}</strong><ContactLink href={href} className={styles.supportAction}>{action}<Icon name="Arrow" size={16}/></ContactLink></article>)}</div>
  <div className={styles.supportColumns}>
   <section className={styles.supportPanel}><h2>Departmental contact desks</h2><div className={styles.supportDepartments}>{departments.map(([title,description,email,phones])=><article key={title}><h3>{title}</h3><p>{description}</p><div>{phones.map(([label,dial])=><ContactLink key={dial} href={'tel:'+dial}><Icon name="PhonePlus" size={16}/>{label}</ContactLink>)}</div><ContactLink href={'mailto:'+email}><Icon name="Mail" size={16}/>{email}</ContactLink></article>)}</div></section>
   <div className={styles.supportSide}>
    <section className={styles.supportPanel}><span className={styles.eyebrow}>National headquarters</span><h2>Telikom Rumana Building</h2><dl className={styles.supportAddress}><dt>Physical address</dt><dd>Section 144 Allotment 17, Kumul Avenue, Waigani NCD, Port Moresby, Papua New Guinea</dd><dt>Postal address</dt><dd>P.O. Box 1349, Waigani, N.C.D., Papua New Guinea</dd><dt>Reception operating hours</dt><dd>Monday to Friday, 8:00 AM to 5:00 PM</dd></dl><ContactLink href="https://maps.app.goo.gl/S7BuW3rYr3A5Zi2E8" className={styles.supportAction}><Icon name="Pin" size={18}/> Get directions <Icon name="Arrow" size={16}/></ContactLink><ContactLink href={website+'/locations/retail'} className={styles.supportAction}>Find a retail store <Icon name="Arrow" size={16}/></ContactLink></section>
    <section className={styles.supportPanel}><h2>Send an enquiry</h2><p>For written enquiries and complaints, use the Telikom website contact form.</p><ContactLink href={website+'/contact'} className={styles.supportAction}>Open enquiry form <Icon name="Arrow" size={16}/></ContactLink></section>
   </div>
  </div>
  <section className={styles.supportPanel}><h2>Frequently asked questions</h2><label className={styles.supportSearch}><Icon name="Search" size={19}/><input type="search" aria-label="Search help" placeholder="Search help" value={search} onChange={e=>setSearch(e.target.value)}/></label><div className={styles.supportFaqs}>{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}{!faqs.length&&<p>No matching answers.</p>}</div></section>
  {!signedIn&&<button type="button" className={styles.primary} onClick={onBack}>Back to sign in</button>}
 </section>;
}
