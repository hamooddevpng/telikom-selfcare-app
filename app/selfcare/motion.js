// One quick accent per activation. It never postpones the action.
const feedback=new WeakMap();
const ease='cubic-bezier(.2,.75,.28,1)';
const moves={
 home:['translateY(-4px) scale(1.08)','translateY(1px)'],
 recharge:['rotate(-11deg) scale(1.2)','rotate(6deg)'],
 plans:['translateY(-4px) rotate(-8deg)','translateY(1px) rotate(2deg)'],
 activity:['translateY(3px) scaleY(.84)','translateY(-2px) scaleY(1.08)'],
 more:['scaleX(1.24)','scaleX(.91)'],
 topup:['translateY(-3px) scale(1.18)','translateY(1px) scale(.97)'],
 voucher:['rotate(-19deg) translateY(-3px)','rotate(8deg)'],
 loan:['translateY(-4px) rotate(9deg)','rotate(-4deg)'],
 power:['scale(1.24,.90)','scale(.94,1.09)'],
 transfer:['translateX(8px)','translateX(-3px)'],
 usage:['translateX(4px) scale(1.07)','translateX(-1px)'],
 notification:['rotate(16deg)','rotate(-9deg)'],
 account:['rotate(-7deg) scale(1.12)','rotate(3deg)'],
 advance:['translateX(5px)','translateX(1px)'],
 back:['translateX(-4px)','translateX(1px)'],
 close:['rotate(17deg) scale(.9)','rotate(-4deg)'],
 amount:['scale(1.08)','scale(.99)'],
 choice:['scale(1.045)','scale(.99)'],
 default:['scale(.965)','scale(1.018)'],
};

export function playControlFeedback(event){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const control=event.target instanceof Element?event.target.closest('button,a[href],summary'):null;
 if(!control||!event.currentTarget.contains(control)||control.matches(':disabled,[aria-disabled="true"],[inert] *'))return;
 const kind=control.dataset.feedback||(control.hasAttribute('aria-pressed')?'choice':'default');
 const glyph=control.querySelector('svg');
 const target=glyph||control;
 if(typeof target.animate!=='function')return;
 feedback.get(target)?.cancel();
 const motion=Object.hasOwn(moves,kind)?moves[kind]:moves.default;
 const frames=glyph
  ?[{transform:'none'},{transform:motion[0],offset:.32},{transform:motion[1],offset:.68},{transform:'none'}]
  :[{scale:1},{scale:kind==='amount'?1.06:.973,offset:.33},{scale:kind==='amount'?.99:1.013,offset:.67},{scale:1}];
 const effect=target.animate(frames,{duration:glyph?560:400,easing:ease});
 effect.id='selfcare:'+kind;
 feedback.set(target,effect);
}
