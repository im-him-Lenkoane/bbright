function renderNewComplaint() {
  if (!State.isLoggedIn()) return Router.go('/login?redirect=/complaints/new');
  document.getElementById('app').innerHTML = `
<div class="suggest-layout">
  <h1 style="margin-bottom:8px">💬 Submit a Complaint</h1>
  <p style="color:var(--mid);margin-bottom:32px">We're sorry to hear you're having trouble. Let us know what happened.</p>
  <div class="complaint-form">
    <div style="margin-bottom:24px">
      <div class="filter-section__label" style="margin-bottom:12px">What went wrong?</div>
      <div class="complaint-types" id="comp-types">
        ${BB.COMPLAINT_TYPES.map(t=>`
          <div class="complaint-type" onclick="selectType('${t.id}',this)" data-id="${t.id}">
            <div class="complaint-type__icon">${t.icon}</div>
            <div class="complaint-type__label">${t.label}</div>
          </div>`).join('')}
      </div>
    </div>
    <div class="form-group" style="margin-bottom:16px">
      <label class="form-label">Subject</label>
      <input class="form-input" id="comp-subject" placeholder="Brief summary of your complaint">
    </div>
    <div class="form-group" style="margin-bottom:16px">
      <label class="form-label">Order Number (optional)</label>
      <input class="form-input" id="comp-order" placeholder="e.g. BB-20241201-1234">
    </div>
    <div class="form-group" style="margin-bottom:20px">
      <label class="form-label">Tell us what happened</label>
      <textarea class="form-textarea" id="comp-body" placeholder="Please describe the issue in detail..." rows="5"></textarea>
    </div>
    <button class="btn btn-coral btn-lg" id="comp-btn" onclick="submitComplaint()">Submit Complaint →</button>
  </div>
</div>`;

  let selectedType = null;
  window.selectType = (id, el) => {
    selectedType = id;
    document.querySelectorAll('.complaint-type').forEach(t=>t.classList.remove('active'));
    el.classList.add('active');
  };
  window.submitComplaint = async () => {
    if (!selectedType) return Toast.warning('Please select a complaint type');
    const subject = document.getElementById('comp-subject').value;
    const description = document.getElementById('comp-body').value;
    if (!subject || !description) return Toast.warning('Please fill in all required fields');
    const btn = document.getElementById('comp-btn');
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      const c = await API.createComplaint({ type: selectedType, subject, description });
      Toast.success(`Complaint submitted! Ticket: ${c.ticketNumber}`);
      Router.go('/account');
    } catch(e) {
      Toast.error(e.message || 'Could not submit complaint');
      btn.classList.remove('btn-loading'); btn.disabled = false;
    }
  };
}

async function renderComplaintDetail({ params }) {
  if (!State.isLoggedIn()) return Router.go('/login');
  const app = document.getElementById('app');
  app.innerHTML = `<div style="max-width:800px;margin:40px auto;padding:0 24px"><div class="skeleton" style="height:400px;border-radius:20px"></div></div>`;
  try {
    const c = await API.getComplaint(params.id);
    app.innerHTML = `
<div style="max-width:800px;margin:40px auto;padding:0 24px">
  <div style="display:flex;align-items:center;gap:14px;margin-bottom:24px">
    <button class="btn btn-ghost btn-sm" onclick="Router.go('/account')">← Back</button>
    <div>
      <div style="font-size:20px;font-weight:800">${c.ticketNumber}</div>
      <div style="font-size:13px;color:var(--mid)">${c.subject}</div>
    </div>
    <span class="status-badge status-${c.status==='resolved'?'resolved':'open'}" style="margin-left:auto">${c.status}</span>
  </div>
  ${c.aiSuggestedResolution ? `
  <div style="background:var(--lav-light);border-left:4px solid var(--lavender);border-radius:var(--r-lg);padding:16px;margin-bottom:20px">
    <div style="font-size:12px;font-weight:700;color:var(--mid);margin-bottom:6px">🤖 AI Suggested Resolution</div>
    <div style="font-size:14px">${c.aiSuggestedResolution}</div>
  </div>` : ''}
  <div class="ticket-messages" id="ticket-msgs">
    ${(c.messages||[]).map(m=>`
    <div class="ticket-msg ${m.userId===State.get('user')?.id?'me':'them'}">
      <div class="ticket-msg__bubble">${m.message}</div>
      <div class="ticket-msg__meta">${m.isAI?'🤖 AI · ':''} ${new Date(m.createdAt).toLocaleString()}</div>
    </div>`).join('')}
  </div>
  <div style="display:flex;gap:10px;margin-top:12px">
    <input class="form-input" id="reply-msg" placeholder="Type your reply..." style="flex:1">
    <button class="btn btn-coral" onclick="sendReply('${c.id}')">Send →</button>
  </div>
</div>`;
    window.sendReply = async (id) => {
      const msg = document.getElementById('reply-msg').value;
      if (!msg.trim()) return;
      try {
        await API.addComplaintMsg(id, { message: msg });
        document.getElementById('reply-msg').value = '';
        const msgs = document.getElementById('ticket-msgs');
        msgs.innerHTML += `<div class="ticket-msg me"><div class="ticket-msg__bubble">${msg}</div><div class="ticket-msg__meta">Just now</div></div>`;
        msgs.scrollTop = msgs.scrollHeight;
      } catch(e) { Toast.error(e.message); }
    };
    document.getElementById('reply-msg').addEventListener('keydown', e => { if(e.key==='Enter') window.sendReply(params.id); });
  } catch(e) {
    app.innerHTML = '<div style="text-align:center;padding:80px"><h2>Complaint not found</h2></div>';
  }
}

Router.register('/complaints/new', renderNewComplaint);
Router.register('/complaints/:id', renderComplaintDetail);
