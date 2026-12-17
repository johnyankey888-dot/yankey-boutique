const KEY="yb_products_v2";
const defaultProducts=[
{id:"sample1",name:"Classic Streetwear Tee",price:180,category:"T-shirts",description:"A clean everyday style.",image:"",available:true},
{id:"sample2",name:"Premium Denim Jeans",price:320,category:"Jeans",description:"A versatile denim look.",image:"",available:true},
{id:"sample3",name:"Everyday Sneakers",price:450,category:"Sneakers",description:"Comfort meets street style.",image:"",available:true},
{id:"sample4",name:"Urban Shorts",price:220,category:"Shorts",description:"Easy style for every day.",image:"",available:true}
];
function getProducts(){try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:defaultProducts}catch{return defaultProducts}}
function money(v){return "GH₵ "+Number(v).toLocaleString("en-GH",{minimumFractionDigits:2,maximumFractionDigits:2})}
function renderProducts(){
 const products=getProducts().filter(p=>p.available);
 const q=(document.getElementById("search")?.value||"").toLowerCase();
 const cat=document.getElementById("category")?.value||"all";
 const filtered=products.filter(p=>(p.name+" "+p.description+" "+p.category).toLowerCase().includes(q)&&(cat==="all"||p.category===cat));
 const grid=document.getElementById("products"); if(!grid)return;
 grid.innerHTML=filtered.map(p=>`<article class="product-card"><div class="product-image">${p.image?`<img src="${p.image}" alt="${escapeHtml(p.name)}">`:`<span class="no-photo">YB.</span>`}</div><div class="product-info"><small>${escapeHtml(p.category)}</small><h3>${escapeHtml(p.name)}</h3><p class="price">${money(p.price)}</p><button class="btn blue" onclick="orderProduct('${p.id}')">Order on WhatsApp</button></div></article>`).join("");
 document.getElementById("empty").hidden=filtered.length>0;
 const select=document.getElementById("category"),old=select.value;
 const cats=[...new Set(products.map(p=>p.category))].sort();
 select.innerHTML='<option value="all">All categories</option>'+cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
 select.value=cats.includes(old)?old:"all";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function orderProduct(id){
 const p=getProducts().find(x=>x.id===id);if(!p)return;
 const msg=encodeURIComponent(`Hello Yankey Boutique, I'm interested in:\n${p.name}\nPrice: ${money(p.price)}\nPlease let me know if it is available.`);
 const line=confirm("Choose OK for WhatsApp line 1 (024 331 9797), or Cancel for line 2 (020 459 8383).");
 window.open(`https://wa.me/${line?"233243319797":"233204598383"}?text=${msg}`,"_blank","noopener");
}
document.addEventListener("DOMContentLoaded",()=>{document.getElementById("year").textContent=new Date().getFullYear();renderProducts();document.getElementById("search").addEventListener("input",renderProducts);document.getElementById("category").addEventListener("change",renderProducts);window.addEventListener("storage",renderProducts)});
