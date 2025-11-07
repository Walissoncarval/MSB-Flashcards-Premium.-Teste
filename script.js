
/* MSB Premium frontend script */
async function checkAuthState(){
  let state = { isAuthenticated: false, isAuthorized: false };
  try{
    if(window.MSB && window.MSB.user){
      state.isAuthenticated = !!window.MSB.user.isAuthenticated;
      state.isAuthorized = !!window.MSB.user.isAuthorized;
    }
  }catch(e){}
  try{
    const res = await fetch('/api/me');
    if(res.ok){
      const j = await res.json();
      state.isAuthenticated = j.isAuthenticated || state.isAuthenticated;
      state.isAuthorized = j.isAuthorized || state.isAuthorized;
    }
  }catch(e){}
  return state;
}

function showMessage(msg){
  alert(msg);
}

document.addEventListener('DOMContentLoaded', async function(){
  const exportBtn = document.getElementById('generate-apkg-btn');
  const buyBtn = document.getElementById('buy-btn');
  const adminBtn = document.getElementById('admin-unlock-btn');
  const statusEl = document.getElementById('premium-status');

  const state = await checkAuthState();
  if(!state.isAuthenticated){
    statusEl.innerText = 'Faça login para acessar a Área Premium.';
    exportBtn.style.display = 'none';
    buyBtn.style.display = 'inline-block';
  } else {
    if(state.isAuthorized){
      statusEl.innerText = 'Acesso autorizado — você pode gerar o arquivo .apkg.';
      exportBtn.style.display = 'inline-block';
      buyBtn.style.display = 'none';
    } else {
      statusEl.innerText = '🔐 Acesso restrito. Adquira o produto para liberar.';
      exportBtn.style.display = 'none';
      buyBtn.style.display = 'inline-block';
    }
  }

  buyBtn && buyBtn.addEventListener('click', function(){
    showMessage('Redirecionando para a página de compra (Kiwify). Em produção aqui você integraria o fluxo de pagamento.');
  });

  adminBtn && adminBtn.addEventListener('click', async function(){
    try{
      const res = await fetch('/api/admin/authorize', { method:'POST' });
      const j = await res.json();
      if(j.success){
        showMessage('Acesso liberado pelo admin. Recarregue a página.');
        location.reload();
      } else {
        showMessage('Falha ao liberar acesso. Verifique o servidor.');
      }
    }catch(e){
      showMessage('Erro ao comunicar com o servidor: '+e.message);
    }
  });

  exportBtn && exportBtn.addEventListener('click', async function(){
    exportBtn.disabled = true;
    exportBtn.innerText = 'Gerando...';
    try{
      const res = await fetch('/api/generate-apkg', { method:'POST' });
      if(!res.ok) throw new Error('Erro ao gerar');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MSB-Flashcards.apkg';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }catch(e){
      alert('Erro ao gerar o arquivo: '+e.message);
    } finally {
      exportBtn.disabled = false;
      exportBtn.innerText = 'Gerar arquivo Anki (.apkg)';
    }
  });
});
