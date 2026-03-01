function renderLogin({ query }) {
  const redirect = query.get('redirect') || '/';
  document.getElementById('app').innerHTML = `
<div style="max-width:480px;margin:80px auto;padding:0 24px">
  <div class="card card-pad" style="padding:40px">
    <div style="text-align:center;margin-bottom:32px">
      <div style="font-size:48px">⭐</div>
      <h1 style="font-size:28px">Welcome Back!</h1>
      <p style="color:var(--mid)">Login to your Brave & Bright account</p>
    </div>
    <div class="form-group" style="margin-bottom:16px">
      <label class="form-label">Email Address</label>
      <input class="form-input" type="email" id="login-email" placeholder="you@example.com">
    </div>
    <div class="form-group" style="margin-bottom:24px">
      <label class="form-label">Password</label>
      <input class="form-input" type="password" id="login-pass" placeholder="Your password">
    </div>
    <div style="text-align:right;margin-bottom:20px;margin-top:-14px">
      <a href="/forgot-password" class="form-hint" data-link>Forgot password?</a>
    </div>
    <button class="btn btn-coral btn-block btn-lg" id="login-btn" onclick="doLogin('${redirect}')">Login →</button>
    <div style="text-align:center;margin-top:20px;font-size:14px;color:var(--mid)">
      No account? <a href="/register" class="form-label" style="color:var(--coral)" data-link>Sign up free</a>
    </div>
  </div>
</div>`;

  const doEnter = (e) => { if(e.key==='Enter') doLogin(redirect); };
  document.getElementById('login-email').addEventListener('keydown', doEnter);
  document.getElementById('login-pass').addEventListener('keydown', doEnter);
}

async function doLogin(redirect='/') {
  const email = document.getElementById('login-email').value;
  const pass  = document.getElementById('login-pass').value;
  const btn   = document.getElementById('login-btn');
  if (!email || !pass) return Toast.warning('Please fill in all fields');
  btn.classList.add('btn-loading'); btn.disabled = true;
  try {
    const res = await API.login(email, pass);
    State.set('token', res.token);
    State.set('user', res.user);
    Navbar.init();
    Toast.success(`Welcome back, ${res.user.firstName}! 👋`);
    Router.go(redirect);
  } catch(e) {
    Toast.error(e.message || 'Login failed');
    btn.classList.remove('btn-loading'); btn.disabled = false;
  }
}

function renderRegister() {
  document.getElementById('app').innerHTML = `
<div style="max-width:540px;margin:60px auto;padding:0 24px">
  <div class="card card-pad" style="padding:40px">
    <div style="text-align:center;margin-bottom:32px">
      <div style="font-size:48px">🌟</div>
      <h1 style="font-size:28px">Create Account</h1>
      <p style="color:var(--mid)">Join thousands of happy families!</p>
    </div>
    <div class="form-grid">
      <div class="form-group"><label class="form-label">First Name</label><input class="form-input" id="reg-first" placeholder="Zanele"></div>
      <div class="form-group"><label class="form-label">Last Name</label><input class="form-input" id="reg-last" placeholder="Mokoena"></div>
      <div class="form-group form-full"><label class="form-label">Email Address</label><input class="form-input" type="email" id="reg-email" placeholder="zanele@gmail.com"></div>
      <div class="form-group form-full"><label class="form-label">Phone Number</label><input class="form-input" type="tel" id="reg-phone" placeholder="0821234567"></div>
      <div class="form-group form-full"><label class="form-label">Password</label><input class="form-input" type="password" id="reg-pass" placeholder="Min 8 characters"></div>
      <div class="form-group"><label class="form-label">Date of Birth</label><input class="form-input" type="date" id="reg-dob"></div>
      <div class="form-group"><label class="form-label">Gender</label>
        <select class="form-select" id="reg-gender">
          <option value="">Select</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="other">Other</option>
          <option value="prefer_not_to_say">Prefer not to say</option>
        </select>
      </div>
    </div>
    <button class="btn btn-coral btn-block btn-lg" style="margin-top:24px" id="reg-btn" onclick="doRegister()">Create Account →</button>
    <div style="text-align:center;margin-top:16px;font-size:14px;color:var(--mid)">
      Already have an account? <a href="/login" style="color:var(--coral)" data-link>Login</a>
    </div>
    <div style="text-align:center;margin-top:12px;font-size:12px;color:var(--soft)">By signing up, you agree to our <a href="/terms" data-link>Terms</a> & <a href="/privacy" data-link>Privacy Policy</a></div>
  </div>
</div>`;
}

async function doRegister() {
  const btn = document.getElementById('reg-btn');
  btn.classList.add('btn-loading'); btn.disabled = true;
  try {
    const res = await API.register({
      firstName:   document.getElementById('reg-first').value,
      lastName:    document.getElementById('reg-last').value,
      email:       document.getElementById('reg-email').value,
      phone:       document.getElementById('reg-phone').value,
      password:    document.getElementById('reg-pass').value,
      dateOfBirth: document.getElementById('reg-dob').value,
      gender:      document.getElementById('reg-gender').value,
    });
    State.set('token', res.token);
    State.set('user', res.user);
    Navbar.init();
    Toast.success(`Welcome to Brave & Bright, ${res.user.firstName}! 🎉`);
    Router.go('/');
  } catch(e) {
    Toast.error(e.message || 'Registration failed');
    btn.classList.remove('btn-loading'); btn.disabled = false;
  }
}

Router.register('/login',    renderLogin);
Router.register('/register', renderRegister);
window.doLogin = doLogin;
window.doRegister = doRegister;
