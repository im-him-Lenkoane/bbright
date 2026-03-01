const Toast = (() => {
  let container;
  function init() { container = document.createElement('div'); container.className='toast-container'; document.body.appendChild(container); }
  function show(message, type='default', duration=3200) {
    if (!container) init();
    const t = document.createElement('div');
    const icons = { success:'✅', error:'❌', warning:'⚠️', default:'💬' };
    t.className = `toast${type==='success'?' toast-success':type==='error'?' toast-error':type==='warning'?' toast-warning':''}`;
    t.innerHTML = `<span>${icons[type]||'💬'}</span><span>${message}</span>`;
    container.appendChild(t);
    setTimeout(() => { t.classList.add('exit'); setTimeout(()=>t.remove(),300); }, duration);
  }
  return { success:(m)=>show(m,'success'), error:(m)=>show(m,'error'), warning:(m)=>show(m,'warning'), info:(m)=>show(m,'default') };
})();
window.Toast = Toast;
