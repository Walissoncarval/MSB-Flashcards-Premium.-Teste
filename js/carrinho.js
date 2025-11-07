// carrinho.js - simple cart stored in localStorage
const CART_KEY = 'msb_cart_v1';

function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }

function addToCart(product){
  const cart = getCart();
  const found = cart.find(p=>p.id===product.id);
  if(found) found.qty += 1;
  else cart.push({...product, qty:1});
  saveCart(cart);
  alert('Adicionado ao carrinho: ' + product.title);
}

function removeFromCart(id){
  let cart = getCart();
  cart = cart.filter(p=>p.id!==id);
  saveCart(cart);
  renderCart();
}

function updateQty(id, qty){
  const cart = getCart();
  const p = cart.find(i=>i.id===id);
  if(!p) return;
  p.qty = Math.max(1, Number(qty));
  saveCart(cart);
  renderCart();
}

function clearCart(){ localStorage.removeItem(CART_KEY); updateCartCount(); renderCart(); }

function updateCartCount(){
  const el = document.getElementById('cart-count');
  if(!el) return;
  const total = getCart().reduce((s,i)=>s+i.qty,0);
  el.textContent = total;
}

function renderCart(){
  const container = document.getElementById('cart-list');
  if(!container) return;
  const cart = getCart();
  container.innerHTML = '';
  if(cart.length===0){
    container.innerHTML = '<p class="small">Carrinho vazio.</p>';
    document.getElementById('cart-total').textContent = 'R$ 0,00';
    return;
  }
  let sum = 0;
  cart.forEach(item=>{
    const line = document.createElement('div');
    line.className = 'card';
    line.style.marginBottom = '10px';
    const subtotal = item.qty * item.price;
    sum += subtotal;
    line.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center">
        <img src="${item.image}" style="width:80px;height:60px;object-fit:cover;border-radius:6px" />
        <div style="flex:1">
          <strong>${item.title}</strong>
          <div class="small">R$ ${item.price.toFixed(2)}</div>
        </div>
        <div>
          <input type="number" min="1" value="${item.qty}" style="width:70px" onchange="updateQty('${item.id}', this.value)" />
          <div style="margin-top:8px">
            <button onclick="removeFromCart('${item.id}')" class="add-btn">Remover</button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(line);
  });
  document.getElementById('cart-total').textContent = 'R$ ' + sum.toFixed(2);
  updateCartCount();
}

// expose for html
window.addToCart = addToCart;
window.renderCart = renderCart;
window.removeFromCart = removeFromCart;
window.updateQty = updateQty;
window.clearCart = clearCart;
window.updateCartCount = updateCartCount;
