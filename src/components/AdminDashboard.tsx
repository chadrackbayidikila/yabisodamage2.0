import { useState } from 'react';

export default function AdminDashboard() {
  const [search, setSearch] = useState('');
  const [section, setSection] = useState<'products' | 'orders'>('products');
  return <main style={{minHeight:'100vh',background:'#09251d',color:'#fff',padding:'24px',fontFamily:'system-ui'}}>
    <div style={{maxWidth:960,margin:'auto'}}>
      <a href="/" style={{color:'#ff9c42'}}>← Boutique</a>
      <h1>YA BISO DAMAGE — Tableau de bord</h1>
      <p>Préparation du tableau de bord · Aperçu non connecté</p>
      <nav style={{display:'flex',gap:12,margin:'24px 0'}}>
        <button onClick={()=>setSection('products')} aria-pressed={section==='products'}>Produits</button>
        <button onClick={()=>setSection('orders')} aria-pressed={section==='orders'}>Commandes</button>
      </nav>
      {section==='products' ? <section>
        <h2>Produits et disponibilité</h2>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un produit" aria-label="Rechercher un produit" style={{padding:10,color:'#111',background:'#fff',borderRadius:6}} />
        <p>Aucun produit chargé. La connexion à la base reste à intégrer.</p>
        <table style={{width:'100%',textAlign:'left'}}><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix (FCFA)</th><th>Disponibilité</th></tr></thead><tbody><tr><td colSpan={4}>Aucune donnée affichée</td></tr></tbody></table>
      </section> : <section><h2>Commandes</h2><p>Gestion des commandes à intégrer ultérieurement.</p></section>}
    </div>
  </main>;
}
