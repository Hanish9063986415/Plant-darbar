(function(){
    const STORAGE_USER_KEY = 'pd_user';

    function decodeJwt(token){
        try{
            const payload = token.split('.')[1];
            const json = atob(payload.replace(/-/g,'+').replace(/_/g,'/'));
            return JSON.parse(decodeURIComponent(escape(json)));
        }catch(e){ return null; }
    }

    function getCurrentUser(){
        try { return JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || 'null'); } catch { return null; }
    }

    function setCurrentUser(user){
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    }

    function clearCurrentUser(){
        localStorage.removeItem(STORAGE_USER_KEY);
    }

    function sanitizeForKey(s){
        return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    }

    function getCartKey(){
        const user = getCurrentUser();
        if (!user || !user.email) return null;
        return `pd_cart:${sanitizeForKey(user.email)}`;
    }

    function ensureNavbarAuthUi(){
        const navMenu = document.querySelector('.nav-menu');
        if (!navMenu) return;

        // Inject Cart link if missing (kept from main.js behavior)
        if (!navMenu.querySelector('.cart-link')){
            const li = document.createElement('li');
            li.innerHTML = `<a href="cart.html" class="nav-link cart-link"><i class="fas fa-shopping-cart"></i> Cart <span class="cart-count">0</span></a>`;
            navMenu.appendChild(li);
        }

        let authLi = navMenu.querySelector('li.auth-item');
        if (!authLi){
            authLi = document.createElement('li');
            authLi.className = 'auth-item';
            navMenu.appendChild(authLi);
        }

        const user = getCurrentUser();
        if (user){
            authLi.innerHTML = `
                <div class="nav-auth" style="display:flex;align-items:center;gap:.5rem">
                    ${user.picture ? `<img src="${user.picture}" alt="${user.name||user.email}" style="width:28px;height:28px;border-radius:50%">` : '<i class="fas fa-user-circle"></i>'}
                    <span class="nav-link" style="cursor:default">${user.name || user.email}</span>
                    <button class="btn btn-outline" id="signOutBtn" style="padding:.35rem .75rem">Sign Out</button>
                </div>
            `;
            const btn = authLi.querySelector('#signOutBtn');
            if (btn){
                btn.addEventListener('click', function(){
                    clearCurrentUser();
                    // Clear any cart count (optional)
                    const count = document.querySelector('.cart-count');
                    if (count) count.textContent = '0';
                    ensureNavbarAuthUi();
                });
            }
        } else {
            authLi.innerHTML = `<a href="login.html" class="nav-link" id="signInLink">Sign In</a>`;
        }
    }

    function guardCheckoutOnly(){
        // Checkout functionality removed - button is now dummy
        // No action taken on checkout button click
    }

    function migrateLegacyCartIfNeeded(){
        // Move old global cart to user-specific cart upon first login
        try {
            const user = getCurrentUser();
            if (!user) return;
            const legacy = localStorage.getItem('pd_cart');
            if (!legacy) return;
            const key = getCartKey();
            if (!key) return;
            if (!localStorage.getItem(key)){
                localStorage.setItem(key, legacy);
            }
            localStorage.removeItem('pd_cart');
        } catch {}
    }

    function handleGoogleCredentialResponse(credential){
        const payload = decodeJwt(credential);
        if (!payload || !payload.email){
            alert('Google Sign-In failed. Please try again.');
            return;
        }
        const user = {
            email: payload.email,
            name: payload.name || payload.given_name || payload.email.split('@')[0],
            picture: payload.picture || '',
            sub: payload.sub
        };
        setCurrentUser(user);
        migrateLegacyCartIfNeeded();
        // Redirect back
        const url = new URL(window.location.href);
        const redirect = url.searchParams.get('redirect') || 'index.html';
        window.location.href = redirect;
    }

    // Expose small API
    window.PDAuth = {
        getCurrentUser,
        getCartKey,
        handleGoogleCredentialResponse,
    };

    document.addEventListener('DOMContentLoaded', function(){
        ensureNavbarAuthUi();
        guardCheckoutOnly();
    });
})();


