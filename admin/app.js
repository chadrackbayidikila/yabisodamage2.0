import {data, NotConnected} from './data.js';

const main=document.querySelector('#main');
let tab='products', generation=0, orders=[], orderFilter='all', orderQuery='', productQuery='', productCategory='all', productSort='name';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const add=(p,t,txt,cls)=>{const n=el(t,txt,cls);p.append(n);return n};
const btn=(p,txt,fn,cls)=>{const n=add(p,'button',txt,cls);n.type='button';n.onclick=fn;return n};
const money=n=>Number(n||0).toLocaleString('fr-FR')+' FCFA';
const date=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?String(v||'Date inconnue'):new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'}).format(d)};
const names={products:'Catalogue',orders:'Commandes',payments:'Paiements',stats:'Statistiques'};
const statuses=['en_attente','confirmee','en_preparation','en_livraison','livree','annulee'];
const statusLabels={en_attente:'En attente',confirmee:'Confirmée',en_preparation:'En préparation',en_livraison:'En livraison',livree:'Livrée',annulee:'Annulée'};
document.querySelectorAll('[data-tab]').forEach(n=>n.onclick=()=>{tab=n.dataset.tab;render()});
function message(txt,cls='muted'){add(main,'p',txt,cls)}
async function render(){
 const token=++generation;main.replaceChildren();
 document.querySelectorAll('[data-tab]').forEach(n=>{n.setAttribute('aria-current',String(n.dataset.tab===tab));n.setAttribute('aria-pressed',String(n.dataset.tab===tab))});
 add(main,'h2',names[tab]);message('Chargement…');
 try{
  const result=await ({products:data.listProducts,orders:data.listOrders,payments:data.listPayments,stats:data.getStatistics}[tab])();
  if(token!==generation)return;
  main.replaceChildren();add(main,'h2',names[tab]);
  if(tab==='products')products(result);
  if(tab==='orders'){orders=result;orderList()}
  if(tab==='payments')payments(result);
  if(tab==='stats')stats(result);
 }catch(e){
  if(token!==generation)return;
  main.replaceChildren();add(main,'h2',names[tab]);
  message(e instanceof NotConnected?'Les données ne sont pas encore connectées. Aucun enregistrement n’est affiché.':'Impossible de charger les données. Vérifie la connexion puis réessaie.','notice');
  btn(main,'Réessayer',render,'primary');
 }
}
async function mutate(fn){
 try{await fn();await render()}
 catch(e){message('Action non enregistrée. Vérifie la connexion puis réessaie.','error')}
}
function field(f,label,type,value){
 const l=add(f,'label',label);const n=add(l,'input');n.type=type;
 if(type==='checkbox')n.checked=!!value;else n.value=value??'';
 return n;
}
function editProduct(p){
 const f=add(main,'form');add(f,'h3',p?'Modifier le produit':'Ajouter un produit');
 const name=field(f,'Nom du produit','text',p?.name);name.required=true;
 const cat=field(f,'Catégorie','text',p?.category);cat.required=true;
 const price=field(f,'Prix (FCFA)','number',p?.price_xaf);price.min='0';price.step='1';price.required=true;
 const active=field(f,'Produit disponible','checkbox',p?.available??true);
 const actions=add(f,'div',undefined,'actions');
 const save=btn(actions,'Enregistrer',()=>{},'primary');save.type='submit';
 btn(actions,'Annuler',render);
 f.onsubmit=e=>{
  e.preventDefault();
  const v={name:name.value.trim(),category:cat.value.trim(),price_xaf:Number(price.value),available:active.checked};
  if(!v.name||!v.category||!Number.isInteger(v.price_xaf)||v.price_xaf<0)return;
  save.disabled=true;
  mutate(()=>p?data.updateProduct(p.id,v):data.createProduct(v)).finally(()=>{save.disabled=false});
 };
 f.scrollIntoView({block:'nearest'});
}
function products(items){
 const toolbar=add(main,'section',undefined,'toolbar');
 const search=add(toolbar,'label','Rechercher un produit');const input=add(search,'input');input.type='search';input.placeholder='Nom ou catégorie…';input.value=productQuery;input.setAttribute('aria-label','Rechercher un produit');
 const category=add(toolbar,'label','Catégorie');const select=add(category,'select');
 const categories=[...new Set(items.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
 const all=add(select,'option','Toutes les catégories');all.value='all';
 for(const c of categories){const o=add(select,'option',c);o.value=c}
 select.value=categories.includes(productCategory)||productCategory==='all'?productCategory:'all';
 const sortLabel=add(toolbar,'label','Trier par');const sort=add(sortLabel,'select');
 for(const [v,label] of [['name','Nom (A–Z)'],['price-asc','Prix croissant'],['price-desc','Prix décroissant']]){const o=add(sort,'option',label);o.value=v}
 sort.value=productSort;
 const count=add(main,'p',items.length+' produit(s) au total','muted');
 btn(main,'Ajouter un produit',()=>{if(!main.querySelector('form'))editProduct(null)},'primary');
 const list=add(main,'div');
 const draw=()=>{
  productQuery=input.value.trim().toLocaleLowerCase('fr');productCategory=select.value;productSort=sort.value;
  let rows=items.filter(p=>(!productQuery||[p.name,p.category].some(v=>String(v||'').toLocaleLowerCase('fr').includes(productQuery)))&&(productCategory==='all'||p.category===productCategory));
  rows.sort((a,b)=>productSort==='price-asc'?a.price_xaf-b.price_xaf:productSort==='price-desc'?b.price_xaf-a.price_xaf:String(a.name).localeCompare(String(b.name),'fr'));
  count.textContent=rows.length+' résultat(s) sur '+items.length;
  list.replaceChildren();
  if(!rows.length){add(list,'p',items.length?'Aucun produit ne correspond à la recherche.':'Aucun produit enregistré dans la base de données.','empty');return}
  for(const p of rows){
   const a=add(list,'article','undefined','record');add(a,'h3',p.name);add(a,'p',String(p.category||'Sans catégorie')+' · '+money(p.price_xaf));
   add(a,'span',p.available?'Disponible':'Indisponible',p.available?'status status-ok':'status status-off');
   const actions=add(a,'div',undefined,'actions');
   btn(actions,'Modifier',()=>{main.querySelector('form')?.remove();editProduct(p)});
   btn(actions,p.available?'Désactiver':'Activer',()=>mutate(()=>data.updateProduct(p.id,{available:!p.available})));
   btn(actions,'Supprimer',()=>{if(confirm('Supprimer « '+p.name+' » ? Cette action est définitive.'))mutate(()=>data.deleteProduct(p.id))});
  }
 };
 input.oninput=draw;select.onchange=draw;sort.onchange=draw;draw();
}
function orderList(){
 const toolbar=add(main,'section',undefined,'toolbar');
 const search=add(toolbar,'label','Rechercher une commande');const input=add(search,'input');input.type='search';input.placeholder='Identifiant de commande…';input.value=orderQuery;
 const l=add(toolbar,'label','Filtrer par statut');const s=add(l,'select');
 for(const x of ['all',...statuses]){const o=add(s,'option',x==='all'?'Tous les statuts':statusLabels[x]);o.value=x}
 s.value=orderFilter;
 const count=add(main,'p',orders.length+' commande(s)','muted');const list=add(main,'div');
 const draw=()=>{
  orderQuery=input.value.trim().toLocaleLowerCase('fr');orderFilter=s.value;
  const rows=orders.filter(o=>(orderFilter==='all'||o.status===orderFilter)&&String(o.id).toLocaleLowerCase('fr').includes(orderQuery));
  count.textContent=rows.length+' commande(s) affichée(s) sur '+orders.length;
  list.replaceChildren();
  if(!rows.length){add(list,'p',orders.length?'Aucune commande ne correspond aux filtres.':'Aucune commande enregistrée.','empty');return}
  for(const o of rows){
   const a=add(list,'article',undefined,'record');add(a,'h3','Commande '+o.id);add(a,'p',money(o.total_xaf)+' · '+date(o.created_at));
   add(a,'span',statusLabels[o.status]||o.status,'status');
   const l=add(a,'label','Modifier le statut');const sel=add(l,'select');
   for(const x of [...new Set([o.status,...statuses])]){const op=add(sel,'option',statusLabels[x]||x);op.value=x}
   sel.value=o.status;btn(a,'Enregistrer le statut',()=>mutate(()=>data.updateOrderStatus(o.id,sel.value)));
  }
 };
 input.oninput=draw;s.onchange=draw;draw();
}
function payments(items){
 add(main,'p',items.length+' paiement(s)','muted');
 if(!items.length){message('Aucun paiement enregistré.','empty');return}
 for(const p of items){const a=add(main,'article',undefined,'record');add(a,'h3',p.reference||'Paiement');add(a,'p',money(p.amount_xaf)+' · '+(p.status||'Statut inconnu')+' · '+(p.mode||'Mode inconnu'))}
}
function stats(s){
 const g=add(main,'div',undefined,'metrics');
 for(const [label,value] of [['Chiffre d’affaires',money(s.revenue_xaf)],['Commandes',String(s.order_count??0)],['Panier moyen',money(s.average_xaf)]]){const a=add(g,'article');add(a,'p',label);add(a,'strong',value)}
 add(main,'h3','Produits les plus commandés');
 if(!s.top_products?.length){message('Aucune donnée de classement disponible.','empty');return}
 for(const p of s.top_products)add(main,'p',p.name+' · '+p.quantity+' vendu(s)');
}
render();
