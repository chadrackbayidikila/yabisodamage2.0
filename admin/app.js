import {data, NotConnected} from './data.js';
const main=document.querySelector('#main');
let tab='products', generation=0, orders=[], filter='all';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const add=(p,t,txt,cls)=>{const n=el(t,txt,cls);p.append(n);return n};
const btn=(p,txt,fn)=>{const n=add(p,'button',txt);n.type='button';n.onclick=fn;return n};
const money=n=>Number(n).toLocaleString('fr-FR')+' FCFA';
const names={products:'Catalogue',orders:'Commandes',payments:'Paiements',stats:'Statistiques'};
const statuses=['en_attente','confirmee','en_preparation','en_livraison','livree','annulee'];
document.querySelectorAll('[data-tab]').forEach(n=>n.onclick=()=>{tab=n.dataset.tab;render()});
function message(txt,cls){add(main,'p',txt,cls)}
async function render(){
 const token=++generation;main.replaceChildren();document.querySelectorAll('[data-tab]').forEach(n=>n.setAttribute('aria-current',String(n.dataset.tab===tab)));
 add(main,'h2',names[tab]);message('Chargement…','muted');
 try{
 const result=await ({products:data.listProducts,orders:data.listOrders,payments:data.listPayments,stats:data.getStatistics}[tab])();
 if(token!==generation)return;
 main.replaceChildren();add(main,'h2',names[tab]);
 if(tab==='products')products(result);
 if(tab==='orders'){orders=result;orderList()}
 if(tab==='payments')payments(result);
 if(tab==='stats')stats(result);
 }catch(e){if(token!==generation)return;main.replaceChildren();add(main,'h2',names[tab]);message(e instanceof NotConnected?'Aucune donnée connectée.': 'Impossible de charger les données. Réessaie.','muted');btn(main,'Réessayer',render)}
}
async function mutate(fn){try{await fn();await render()}catch(e){message('Action non enregistrée. Vérifie la connexion et réessaie.','error')}}
function field(f,label,type,value){const l=add(f,'label',label);const n=add(l,'input');n.type=type;if(type==='checkbox')n.checked=!!value;else n.value=value??'';return n}
function editProduct(p){
 const f=add(main,'form');add(f,'h3',p?'Modifier le produit':'Ajouter un produit');
 const name=field(f,'Nom','text',p?.name);name.required=true;
 const cat=field(f,'Catégorie','text',p?.category);cat.required=true;
 const price=field(f,'Prix (FCFA)','number',p?.price_xaf);price.min='0';price.step='1';price.required=true;
 const active=field(f,'Actif','checkbox',p?.available??true);
 const save=add(f,'button','Enregistrer','primary');save.type='submit';btn(f,'Annuler',render);
 f.onsubmit=e=>{e.preventDefault();const v={name:name.value.trim(),category:cat.value.trim(),price_xaf:Number(price.value),available:active.checked};if(!v.name||!v.category)return;save.disabled=true;mutate(()=>p?data.updateProduct(p.id,v):data.createProduct(v)).finally(()=>save.disabled=false)};
 f.scrollIntoView({block:'nearest'});
}
function products(items){
 btn(main,'Ajouter un produit',()=>{if(!main.querySelector('form'))editProduct(null)});
 if(!items.length)message('Aucun produit.','muted');
 for(const p of items){const a=add(main,'article');add(a,'h3',p.name);add(a,'p',p.category+' · '+money(p.price_xaf)+' · '+(p.available?'Actif':'Inactif'));const actions=add(a,'div',undefined,'actions');
 btn(actions,'Modifier',()=>{main.querySelector('form')?.remove();editProduct(p)});
 btn(actions,p.available?'Désactiver':'Activer',()=>mutate(()=>data.updateProduct(p.id,{available:!p.available})));
 btn(actions,'Supprimer',()=>{if(confirm('Supprimer ce produit ?'))mutate(()=>data.deleteProduct(p.id))})}
}
function orderList(){
 const wrap=add(main,'section');const l=add(wrap,'label','Filtrer par statut');const s=add(l,'select');for(const x of ['all',...statuses]){const o=add(s,'option',x==='all'?'Tous':x);o.value=x}s.value=filter;
 const list=add(wrap,'div');const draw=()=>{list.replaceChildren();const rows=orders.filter(o=>filter==='all'||o.status===filter);if(!rows.length)add(list,'p','Aucune commande pour ce filtre.','muted');for(const o of rows){const a=add(list,'article');add(a,'h3','Commande '+o.id);add(a,'p',money(o.total_xaf)+' · '+o.created_at);const l=add(a,'label','Statut');const sel=add(l,'select');for(const x of [...new Set([o.status,...statuses])]){const op=add(sel,'option',x);op.value=x}sel.value=o.status;btn(a,'Enregistrer le statut',()=>mutate(()=>data.updateOrderStatus(o.id,sel.value)))}};s.onchange=()=>{filter=s.value;draw()};draw()
}
function payments(items){if(!items.length)message('Aucun paiement.','muted');for(const p of items){const a=add(main,'article');add(a,'h3',p.reference);add(a,'p',money(p.amount_xaf)+' · '+p.status+' · '+p.mode)}}
function stats(s){const g=add(main,'div',undefined,'metrics');for(const [label,value] of [['Chiffre d’affaires',money(s.revenue_xaf)],['Commandes',s.order_count],['Panier moyen',money(s.average_xaf)]]){const a=add(g,'article');add(a,'p',label);add(a,'strong',String(value))}add(main,'h3','Top produits');if(!s.top_products.length)message('Aucun produit classé.','muted');for(const p of s.top_products)add(main,'p',p.name+' · '+p.quantity)}
render();
