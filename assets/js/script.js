const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin;

async function fetchProducts(){
  try{
    const res = await fetch(API_BASE + '/products');
    const data = await res.json();
    return data;
  }catch(e){
    console.error('fetchProducts error', e);
    return [];
  }
}

function toProductObj(row){
  return {id: row[0], name: row[1], price: row[2], description: row[3], image: row[4]}
}

function renderProducts(containerId, products){
  const container = document.getElementById(containerId);
  if(!container) return;
  container.innerHTML = '';
  products.forEach(pRow => {
    const p = toProductObj(pRow);
    const div = document.createElement('div');
    div.className = 'product-card';
    div.innerHTML = `
      <img src="${p.image || 'assets/images/placeholder.png'}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <p><strong>${p.price} EGP</strong></p>
      <a href="product.html?id=${p.id}"><button>View</button></a>
    `;
    container.appendChild(div);
  })
}

async function initHome(){
  const products = await fetchProducts();
  renderProducts('featured-products', products.slice(0,4));
}

async function initProducts(){
  const products = await fetchProducts();
  renderProducts('all-products', products);
}

async function initProductDetail(){
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if(!id) { document.getElementById('product-detail').innerText = 'Product not found'; return; }
  const products = await fetchProducts();
  const pRow = products.find(x => String(x[0])===String(id));
  if(!pRow) { document.getElementById('product-detail').innerText = 'Product not found'; return; }
  const p = toProductObj(pRow);
  document.getElementById('product-detail').innerHTML = `
    <div class="product-card">
      <img src="${p.image || 'assets/images/placeholder.png'}" alt="${p.name}">
      <h2>${p.name}</h2>
      <p>${p.description}</p>
      <p><strong>${p.price} EGP</strong></p>
      <button onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `;
}

function addToCart(id){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  cart.push(id);
  localStorage.setItem('cart', JSON.stringify(cart));
  alert('Added to cart');
  renderCart();
}

function renderCart(){
  const cartIds = JSON.parse(localStorage.getItem('cart')||'[]');
  const container = document.getElementById('cart-items');
  if(!container) return;
  fetchProducts().then(products =>{
    let total = 0;
    container.innerHTML = '';
    cartIds.forEach(id =>{
      const pRow = products.find(x => x[0]===id || String(x[0])===String(id));
      if(!pRow) return;
      const p = toProductObj(pRow);
      total += Number(p.price);
      const div = document.createElement('div');
      div.innerHTML = `<div>${p.name} - ${p.price} EGP <button onclick="removeFromCart(${p.id})">Remove</button></div>`;
      container.appendChild(div);
    })
    document.getElementById('cart-total').innerText = 'Total: ' + total + ' EGP';
  })
}

function removeFromCart(id){
  let cart = JSON.parse(localStorage.getItem('cart')||'[]');
  cart = cart.filter(x => String(x)!==String(id));
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

// checkout
if(document.getElementById('checkout-form')){
  document.getElementById('checkout-form').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const name = document.getElementById('customer_name').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const cart = JSON.parse(localStorage.getItem('cart')||'[]');
    if(cart.length===0){ alert('Cart is empty'); return; }
    for(const id of cart){
      await fetch(API_BASE + '/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({customer_name:name, email, address, product_id:id, quantity:1})});
    }
    localStorage.setItem('cart', JSON.stringify([]));
    document.getElementById('checkout-msg').innerText = 'Order placed successfully!';
  })
}

// init per page
if(document.getElementById('featured-products')) initHome();
if(document.getElementById('all-products')) initProducts();
if(document.getElementById('product-detail')) initProductDetail();
if(document.getElementById('cart-items')) renderCart();
