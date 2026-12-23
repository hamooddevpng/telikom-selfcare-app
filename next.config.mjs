const sections=["recharge","plans","activity","more","account","usage","help","support","airtime-cards","sign-in","sign-up"];
export default {async redirects(){return [
 ...['wantok','raggiana'].flatMap(variant=>[
  {source:'/'+variant,has:[{type:'query',key:'screen',value:'recharge'}],destination:'/recharge',permanent:false},
  {source:'/'+variant,destination:'/',permanent:false},
  ...sections.map(section=>({source:'/'+variant+'/'+section,destination:'/'+section,permanent:false}))
 ]),
 {source:'/help',destination:'/support',permanent:false},
 {source:'/legacy',destination:'/',permanent:false}
];}};
