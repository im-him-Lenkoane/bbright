function renderSuggest() {
  document.getElementById('app').innerHTML = `
<div class="suggest-layout">
  <div style="text-align:center;margin-bottom:40px">
    <div style="font-size:60px;margin-bottom:12px">🔍</div>
    <h1>Can't find what you need?</h1>
    <p style="color:var(--mid);font-size:16px;margin-top:8px">Tell us what you're looking for and our AI will find it or source it for you!</p>
  </div>
  <div class="suggest-steps">
    <div class="suggest-step active" id="step-1"><div class="suggest-step__circle">1</div><div class="suggest-step__label">Describe</div></div>
    <div class="suggest-step" id="step-2"><div class="suggest-step__circle">2</div><div class="suggest-step__label">Find Images</div></div>
    <div class="suggest-step" id="step-3"><div class="suggest-step__circle">3</div><div class="suggest-step__label">AI Analyse</div></div>
    <div class="suggest-step" id="step-4"><div class="suggest-step__circle">4</div><div class="suggest-step__label">Submit</div></div>
  </div>
  <div id="step-content-1">
    <div class="ai-result-card">
      <h3 style="margin-bottom:16px">Step 1: Describe what you're looking for</h3>
      <div class="form-group" style="margin-bottom:16px">
        <label class="form-label">What product do you need?</label>
        <textarea class="form-textarea" id="sug-desc" placeholder="e.g. A soft, breathable sleeping bag for a 6-month-old baby, with zip at the bottom for easy nappy changes..." rows="4"></textarea>
      </div>
      <div class="form-group" style="margin-bottom:20px">
        <label class="form-label">Your Email (for follow-up)</label>
        <input class="form-input" id="sug-email" placeholder="your@email.com" value="${State.get('user')?.email||''}">
      </div>
      <button class="btn btn-coral btn-lg" onclick="sugStep2()">Find Images → 🔍</button>
    </div>
  </div>
  <div id="step-content-2" style="display:none">
    <div class="ai-result-card">
      <h3 style="margin-bottom:8px">Step 2: Find an image that matches</h3>
      <p style="color:var(--mid);font-size:14px;margin-bottom:16px">Our AI searched Google Images to find similar products. Select the one that best matches what you want.</p>
      <div class="image-search-grid" id="img-results"></div>
      <div style="margin-top:20px;display:flex;gap:12px">
        <button class="btn btn-ghost" onclick="showStep(1)">← Back</button>
        <button class="btn btn-coral" id="next-to-3" onclick="sugStep3()" disabled>Analyse with AI →</button>
      </div>
    </div>
  </div>
  <div id="step-content-3" style="display:none">
    <div class="ai-result-card">
      <h3 style="margin-bottom:8px">Step 3: AI Analysis</h3>
      <div id="ai-analyse-result"></div>
      <div style="margin-top:20px;display:flex;gap:12px">
        <button class="btn btn-ghost" onclick="showStep(2)">← Back</button>
        <button class="btn btn-coral" onclick="showStep(4)">Submit Suggestion →</button>
      </div>
    </div>
  </div>
  <div id="step-content-4" style="display:none">
    <div class="ai-result-card" style="text-align:center">
      <div style="font-size:60px;margin-bottom:16px">🎉</div>
      <h3 style="margin-bottom:10px">Almost there!</h3>
      <p style="color:var(--mid);margin-bottom:24px">Review and submit your product suggestion. Our team will source it for you!</p>
      <div id="suggestion-preview" style="background:var(--light);border-radius:var(--r-lg);padding:20px;margin-bottom:20px;text-align:left"></div>
      <button class="btn btn-coral btn-lg" id="final-submit" onclick="finalSubmit()">Submit to Brave & Bright →</button>
    </div>
  </div>
</div>`;

  let selectedImageUrl = null, aiAnalysis = null;

  window.showStep = (n) => {
    for (let i=1; i<=4; i++) {
      document.getElementById(`step-content-${i}`).style.display = i===n ? 'block' : 'none';
      const s = document.getElementById(`step-${i}`);
      s.className = `suggest-step ${i<n?'done':i===n?'active':''}`;
    }
  };

  window.sugStep2 = async () => {
    const desc = document.getElementById('sug-desc').value;
    if (!desc.trim()) return Toast.warning('Please describe the product first');
    showStep(2);
    const grid = document.getElementById('img-results');
    grid.innerHTML = Array(8).fill(`<div class="skeleton" style="aspect-ratio:1;border-radius:14px"></div>`).join('');
    try {
      const images = await API.imageSearch(desc);
      grid.innerHTML = images.length ? images.map(img=>`
        <div class="image-search-result" onclick="selectImage('${img.url}',this)">
          <img src="${img.thumbnail||img.url}" alt="${img.title||''}">
        </div>`).join('') :
        `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--mid)"><p>No images found. You can continue without selecting one.</p></div>`;
    } catch(e) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--mid)">Image search unavailable. Continue to next step.</div>';
    }
    document.getElementById('next-to-3').disabled = false;
  };

  window.selectImage = (url, el) => {
    selectedImageUrl = url;
    document.querySelectorAll('.image-search-result').forEach(e=>e.classList.remove('selected'));
    el.classList.add('selected');
  };

  window.sugStep3 = async () => {
    showStep(3);
    const res = document.getElementById('ai-analyse-result');
    res.innerHTML = `<div class="loader-dots" style="justify-content:center;margin:30px 0"><div class="loader-dot"></div><div class="loader-dot"></div><div class="loader-dot"></div></div><p style="text-align:center;color:var(--mid)">AI is analysing your request...</p>`;
    try {
      const desc = document.getElementById('sug-desc').value;
      aiAnalysis = await API.aiAnalyse({ description: desc, imageUrl: selectedImageUrl });
      res.innerHTML = `
        <div style="background:var(--mint-light);border-radius:var(--r-lg);padding:16px;margin-bottom:16px">
          <div style="font-size:12px;font-weight:700;color:var(--mid);margin-bottom:8px">🤖 AI Analysis</div>
          <div style="margin-bottom:8px"><strong>Suggested product:</strong> ${aiAnalysis.productName||'Unknown'}</div>
          <div style="margin-bottom:8px"><strong>Category:</strong> ${aiAnalysis.category||'General'}</div>
          <div style="margin-bottom:8px"><strong>Estimated price:</strong> ${aiAnalysis.estimatedPrice||'N/A'}</div>
          <div>${aiAnalysis.summary||''}</div>
        </div>
        ${aiAnalysis.matchedProducts?.length ? `
        <div>
          <div style="font-weight:700;margin-bottom:10px">Similar products we already have:</div>
          <div class="ai-matches">
            ${aiAnalysis.matchedProducts.map(m=>`
            <div class="ai-match" onclick="Router.go('/product/${m.id}')">
              <div style="font-weight:700;font-size:14px">${m.name}</div>
              <div style="font-size:12px;color:var(--mint);font-weight:700">${Math.round((m.similarity||0)*100)}% match</div>
            </div>`).join('')}
          </div>
        </div>` : `<div style="color:var(--mid);font-size:14px">This appears to be a new product we don't currently stock. We'll try to source it!</div>`}`;
    } catch(e) {
      res.innerHTML = `<div style="color:var(--mid)"><p>AI analysis unavailable. You can still submit your suggestion manually.</p></div>`;
    }
  };

  window.finalSubmit = async () => {
    const desc = document.getElementById('sug-desc').value;
    const email = document.getElementById('sug-email').value;
    const prev = document.getElementById('suggestion-preview');
    prev.innerHTML = `<strong>Your request:</strong><p style="margin-top:6px;font-size:14px">${desc}</p>${selectedImageUrl?`<img src="${selectedImageUrl}" style="width:100px;height:100px;object-fit:cover;border-radius:10px;margin-top:10px" alt="Selected">`:''}`;
    const btn = document.getElementById('final-submit');
    btn.classList.add('btn-loading'); btn.disabled = true;
    try {
      await API.submitSuggestion({ description: desc, selectedImageUrl, email, aiAnalysis });
      Toast.success('Suggestion submitted! We\'ll be in touch 🎉');
      setTimeout(() => Router.go('/'), 2000);
    } catch(e) {
      Toast.error(e.message || 'Could not submit suggestion');
      btn.classList.remove('btn-loading'); btn.disabled = false;
    }
  };
}

Router.register('/suggest', renderSuggest);
