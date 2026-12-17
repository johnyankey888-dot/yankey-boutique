const KEY="yb_products_v2";
const ADMIN_PASSWORD_HASH="b3d6d6db3f033ba957fa7b8a592b18ed37264a18bd417684ab252746bb6f2f98";
const ADMIN_SESSION="yb_admin_session";
let photoData="";
const $=id=>document.getElementById(id);
async function passwordHash(value){
 if(!window.crypto?.subtle) throw new Error("Secure browser crypto is unavailable.");
 const bytes=new TextEncoder().encode(value);
 const digest=await crypto.subtle.digest("SHA-256",bytes);
 return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
function getProducts(){try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:[]}catch{return []}}
function saveProducts(p){localStorage.setItem(KEY,JSON.stringify(p));renderInventory()}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function gh(v){return "GH₵ "+Number(v).toFixed(2)}
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();
 try{
  const hash=await passwordHash($("password").value);
  if(hash===ADMIN_PASSWORD_HASH){
   sessionStorage.setItem(ADMIN_SESSION,ADMIN_PASSWORD_HASH);
   $("password").value="";
   showDashboard();
  }else{
   $("loginError").textContent="Incorrect password. Please try again.";
  }
 }catch{
  $("loginError").textContent="Unable to verify the password in this browser. Open the site through Live Server.";
 }
});
function showDashboard(){ $("loginPanel").hidden=true;$("dashboard").hidden=false;renderInventory()}
function logout(){$("dashboard").hidden=true;$("loginPanel").hidden=false;$("password").value="";sessionStorage.removeItem(ADMIN_SESSION)}
$("logout").addEventListener("click",logout);
function clearForm(){ $("productForm").reset();$("productId").value="";photoData="";$("photoPreview").textContent="Photo preview";$("formTitle").textContent="Add a product";$("available").checked=true}
$("resetForm").addEventListener("click",clearForm);
$("photo").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;if(!f.type.startsWith("image/")){alert("Please select an image file.");return}if(f.size>1500000){alert("Please choose an image smaller than 1.5 MB.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{photoData=reader.result;$("photoPreview").innerHTML=`<img src="${photoData}" alt="Preview">`};reader.readAsDataURL(f)});
$("productForm").addEventListener("submit",e=>{e.preventDefault();const products=getProducts();const id=$("productId").value||("yb"+Date.now());const old=products.find(p=>p.id===id);const product={id,name:$("name").value.trim(),price:Number($("price").value),category:$("cat").value.trim(),description:$("description").value.trim(),image:photoData||old?.image||"",available:$("available").checked};if(!product.name||!product.category||!Number.isFinite(product.price)||product.price<0){$("formMessage").textContent="Please check the product details.";return}const i=products.findIndex(p=>p.id===id);if(i>=0)products[i]=product;else products.unshift(product);try{saveProducts(products);$("formMessage").textContent="Product saved. Open the shop page to see it.";clearForm()}catch(err){$("formMessage").textContent="Storage is full. Use a smaller image.";console.error(err)}});
function renderInventory(){const products=getProducts();$("productCount").textContent=products.length;$("availableCount").textContent=products.filter(p=>p.available).length;const q=$("adminSearch").value.toLowerCase();const list=products.filter(p=>(p.name+" "+p.category).toLowerCase().includes(q));$("inventoryList").innerHTML=list.length?list.map(p=>`<div class="inventory-item"><img class="inventory-thumb" src="${p.image||'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23edf1f6%22/%3E%3Ctext x=%2250%25%22 y=%2255%25%22 text-anchor=%22middle%22 fill=%22%23123f78%22 font-size=%2218%22%3EYB%3C/text%3E%3C/svg%3E'}" alt=""><div class="inventory-detail"><strong>${safe(p.name)}</strong><small>${safe(p.category)} · ${gh(p.price)} · <span class="status ${p.available?'':'off'}">${p.available?'Available':'Sold out/hidden'}</span></small></div><div class="inventory-actions"><button class="mini" onclick="editProduct('${p.id}')">Edit</button><button class="mini delete" onclick="deleteProduct('${p.id}')">Delete</button></div></div>`).join(""):'<p class="empty">No products found. Add your first product using the form.</p>'}
window.editProduct=id=>{const p=getProducts().find(x=>x.id===id);if(!p)return;$("productId").value=p.id;$("name").value=p.name;$("price").value=p.price;$("cat").value=p.category;$("description").value=p.description||"";$("available").checked=p.available;photoData=p.image||"";$("photoPreview").innerHTML=photoData?`<img src="${photoData}" alt="Preview">`:"Photo preview";$("formTitle").textContent="Edit product";window.scrollTo({top:0,behavior:"smooth"})};
window.deleteProduct=id=>{if(!confirm("Delete this product?"))return;saveProducts(getProducts().filter(p=>p.id!==id))};
$("adminSearch").addEventListener("input",renderInventory);
if(sessionStorage.getItem(ADMIN_SESSION)===ADMIN_PASSWORD_HASH)showDashboard();
