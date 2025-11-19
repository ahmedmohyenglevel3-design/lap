const API_BASE = window.location.hostname === 'localhost' ? 'http://localhost:5000' : window.location.origin;

async function login(){
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const res = await fetch(API_BASE + '/admin/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username,password})});
  if(res.ok){
    document.getElementById('login-area').style.display='none';
    document.getElementById('dashboard').style.display='block';
    loadProducts();
    loadOrders();
  } else {
    document.getElementById('error').innerText='Login failed';
  }
}

async function addProduct(){
  const name = document.getElementById('p-name').value;
  const price = document.getElementById('p-price').value;
  const image = document.getElementById('p-image').value;
  const desc = document.getElementById('p-desc').value;
  const res = await fetch(API_BASE + '/products', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name, price, description:desc, image})});
  if(res.ok) loadProducts();
}

async function loadProducts(){
  const res = await fetch(API_BASE + '/products');
  const products = await res.json();
  const container = document.getElementById('admin-products');
  container.innerHTML = '';
  products.forEach(p => {
    const div = document.createElement('div');
    div.innerHTML = `<div>${p[1]} - ${p[2]} EGP <button onclick="deleteProduct(${p[0]})">Delete</button></div>`;
    container.appendChild(div);
  })
}

async function deleteProduct(id){
  const res = await fetch(API_BASE + '/products', {method:'DELETE', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id})});
  if(res.ok) loadProducts();
}

async function loadOrders(){
  const res = await fetch(API_BASE + '/orders');
  if(!res.ok){ document.getElementById('admin-orders').innerText = 'Unable to load orders (need to login)'; return; }
  const orders = await res.json();
  const container = document.getElementById('admin-orders');
  container.innerHTML = '';
  orders.forEach(o =>{
    container.appendChild(document.createElement('div'));
    container.lastChild.innerText = `Order #${o[0]} - ${o[1]} - ${o[2]} - ${o[3]} - product:${o[4]} qty:${o[5]}`;
  })
}

async function logout(){
  await fetch(API_BASE + '/admin/logout', {method:'POST'});
  document.getElementById('dashboard').style.display='none';
  document.getElementById('login-area').style.display='block';
}
