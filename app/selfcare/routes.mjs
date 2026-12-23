export const sectionPaths=Object.freeze({"Overview":"/","Recharge":"/recharge","Plans":"/plans","Activity":"/activity","More":"/more","My account":"/account","Usage":"/usage","Help centre":"/support","Airtime cards":"/airtime-cards"});
export const pathSections=Object.freeze(Object.fromEntries(Object.entries(sectionPaths).map(([section,path])=>[path,section])));
export const accessPaths=['/sign-in','/sign-up'];
export const initialSectionForPath=path=>pathSections[path]??'Overview';
export function pathForView(view,currentPath){
 if(accessPaths.includes(currentPath))return currentPath;
 return sectionPaths[view.section]??(view.section==='Comparison'&&view.compareType==='airtime'?sectionPaths['Airtime cards']:sectionPaths.Plans);
}
