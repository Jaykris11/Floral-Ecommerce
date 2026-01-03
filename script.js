// --- 1. DATA & STATE ---
const products = [
    { id: 101, name: "Classic Romance", price: 95, cat: "romance", img: "images/a915593af724e08b6c8668b251ded626.jpg", desc: "Deep red roses with baby's breath." },
    { id: 102, name: "Peony Perfection", price: 135, cat: "romance", img: "images/60b25732850ede4c7c43c7fbe18f7705.jpg", desc: "Variegated pink peonies." },
    { id: 103, name: "Pure Serenity", price: 110, cat: "sympathy", img: "images/e04d9476741a5d921b7c30e0de30a970.jpg", desc: "White lilies and roses." },
    { id: 104, name: "Spring Blush", price: 85, cat: "celebration", img: "images/b02d57c74f02b9546f9109a62e7f71e6.jpg", desc: "Pink tulips and peonies." },
    { id: 105, name: "Golden Hour", price: 75, cat: "celebration", img: "images/50666474355fa102271fb167055caaf5.jpg", desc: "Yellow ranunculus and daisies." },
    { id: 106, name: "Lavender Garden", price: 120, cat: "sympathy", img: "images/904900eeac06d213d5a34db384304e37.jpg", desc: "Purple delphiniums mix." }
];

let cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
let checkoutState = { ribbon: 'Onyx', wrap: 'Signature Kraft', vase: false, shipping: 15.00 };

// --- 2. THREE.JS (REALISTIC BOUQUET) ---
function initThreeJS() {
    const canvas = document.querySelector('#webgl-canvas');
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xF5F5F7, 0.003);
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1, 12);
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0xfffaed, 1.0);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0xffd1dc, 0.4);
    fillLight.position.set(-5, 0, 5);
    scene.add(fillLight);
    const rimLight = new THREE.SpotLight(0xffffff, 0.6);
    rimLight.position.set(0, 10, -5);
    scene.add(rimLight);

    // Bouquet Logic
    const bouquetGroup = new THREE.Group();
    scene.add(bouquetGroup);

    // Wrapper
    const wrapperGeo = new THREE.CylinderGeometry(2.5, 0.4, 6.5, 8, 1, true);
    const wrapperMat = new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 1, side: THREE.DoubleSide, flatShading: true });
    const wrapper = new THREE.Mesh(wrapperGeo, wrapperMat);
    wrapper.position.y = -1;
    wrapper.castShadow = true;
    bouquetGroup.add(wrapper);

    // Tissue
    const tissueGeo = new THREE.CylinderGeometry(2.3, 0.35, 6.6, 12, 1, true);
    const tissueMat = new THREE.MeshStandardMaterial({ color: 0xffccd5, roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.9, flatShading: true });
    const tissue = new THREE.Mesh(tissueGeo, tissueMat);
    tissue.position.y = -0.95;
    bouquetGroup.add(tissue);

    // Ribbon
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 16, 100), new THREE.MeshStandardMaterial({ color: 0x222222 }));
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = -3;
    bouquetGroup.add(ribbon);

    // Stems
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x556b2f });
    const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 3, 6);
    for(let i=0; i<15; i++){
        const s = new THREE.Mesh(stemGeo, stemMat);
        s.position.set((Math.random()-0.5)*0.4, -4.5, (Math.random()-0.5)*0.4);
        s.rotation.set((Math.random()-0.5)*0.15, 0, (Math.random()-0.5)*0.15);
        bouquetGroup.add(s);
    }

    // Flowers
    const flGrp = new THREE.Group();
    const colors = [0xe36b6b, 0xffc1cc, 0xffe4e1, 0xffffff, 0xff9999];
    for(let i=0; i<8; i++){
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), new THREE.MeshStandardMaterial({ color: colors[i%5], roughness: 0.5 }));
        f.position.set((Math.random()-0.5)*2.5, 2+Math.random(), (Math.random()-0.5)*2.5);
        flGrp.add(f);
    }
    bouquetGroup.add(flGrp);

    bouquetGroup.position.y = -1.5;
    bouquetGroup.rotation.x = 0.15;
    bouquetGroup.rotation.y = -0.4;

    const clock = new THREE.Clock();
    function animate() {
        const t = clock.getElapsedTime();
        bouquetGroup.position.y = -1.5 + Math.sin(t * 0.8) * 0.1;
        bouquetGroup.rotation.z = Math.sin(t * 0.5) * 0.03;
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();

    // Scroll Animation
    if (window.matchMedia("(min-width: 768px)").matches) {
        gsap.registerPlugin(ScrollTrigger);
        const tl = gsap.timeline({ scrollTrigger: { trigger: "body", start: "top top", end: "100vh top", scrub: 1.5, onUpdate: (self) => { canvas.style.opacity = 1 - self.progress * 1.5; } } });
        tl.to(bouquetGroup.rotation, { y: Math.PI * 2, ease: "none" }, 0)
          .to(bouquetGroup.position, { z: -10, y: -5, ease: "none" }, 0)
          .to(bouquetGroup.scale, { x: 0.5, y: 0.5, z: 0.5, ease: "none" }, 0)
          .to(wrapper.scale, { x: 1.5, z: 1.5, ease: "power1.inOut" }, 0);
    }
    window.addEventListener('resize', () => { camera.aspect = window.innerWidth/window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
}

// --- 3. CHECKOUT SYSTEM ---
function openCheckout() {
    toggleCart(); 
    document.getElementById('checkout-view').classList.remove('hidden');
    setTimeout(() => { document.getElementById('checkout-view').classList.add('open'); }, 10);
    renderCheckoutSummary();
}
function closeCheckout() {
    const modal = document.getElementById('checkout-view');
    modal.classList.remove('open');
    setTimeout(() => { modal.classList.add('hidden'); }, 600);
}
function selectRibbon(el, name) {
    document.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('swatch-ring'));
    el.classList.add('swatch-ring');
    checkoutState.ribbon = name;
}
function selectWrap(el, name) {
    document.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    checkoutState.wrap = name;
}
function toggleVase() {
    checkoutState.vase = !checkoutState.vase;
    const indicator = document.getElementById('vase-check');
    const lineItem = document.getElementById('vase-line-item');
    if(checkoutState.vase) {
        indicator.innerHTML = '<i class="fa-solid fa-check text-xs"></i>';
        indicator.classList.add('bg-black', 'text-white');
        lineItem.classList.remove('hidden');
    } else {
        indicator.innerHTML = '';
        indicator.classList.remove('bg-black', 'text-white');
        lineItem.classList.add('hidden');
    }
    renderCheckoutSummary();
}
function renderCheckoutSummary() {
    const container = document.getElementById('checkout-items');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');
    container.innerHTML = '';
    let subtotal = 0;
    const fallbackImg = "images/0b04c75706da1bdc012fbfdae80bf9c0.jpg";
    cart.forEach(item => {
        subtotal += item.price * item.qty;
        container.innerHTML += `
            <div class="flex gap-4 items-center">
                <img src="${item.img}" class="w-12 h-12 rounded-lg object-cover bg-gray-100" onerror="this.src='${fallbackImg}'">
                <div class="flex-1"><h4 class="font-serif text-sm font-semibold">${item.name}</h4><p class="text-xs text-apple-grey">Qty: ${item.qty}</p></div>
                <span class="text-sm font-medium">$${item.price * item.qty}</span>
            </div>`;
    });
    subtotalEl.innerText = `$${subtotal.toFixed(2)}`;
    let total = subtotal + checkoutState.shipping;
    if(checkoutState.vase) total += 45;
    totalEl.innerText = `$${total.toFixed(2)}`;
}
function handlePlaceOrder(e) {
    e.preventDefault();
    const btn = e.submitter;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    btn.disabled = true;
    setTimeout(() => {
        cart = [];
        localStorage.setItem('aura_cart', JSON.stringify([]));
        updateCartUI();
        document.getElementById('checkout-view').classList.remove('open');
        setTimeout(() => document.getElementById('checkout-view').classList.add('hidden'), 500);
        const confirmView = document.getElementById('confirmation-view');
        confirmView.classList.remove('hidden');
        gsap.to(".confirm-anim", { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "elastic.out(1, 0.75)" });
    }, 2000);
}

// --- CART LOGIC ---
function toggleCart() {
    const drawer = document.getElementById('cart-drawer');
    const panel = document.getElementById('cart-panel');
    const backdrop = document.getElementById('cart-backdrop');
    if (drawer.classList.contains('pointer-events-none')) {
        drawer.classList.remove('pointer-events-none');
        backdrop.classList.remove('opacity-0');
        panel.classList.remove('translate-x-full');
    } else {
        panel.classList.add('translate-x-full');
        backdrop.classList.add('opacity-0');
        setTimeout(() => drawer.classList.add('pointer-events-none'), 500);
    }
}
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(i => i.id === id);
    if (existingItem) existingItem.qty++;
    else cart.push({ ...product, qty: 1 });
    saveCart();
    updateCartUI();
    const drawer = document.getElementById('cart-drawer');
    if (drawer.classList.contains('pointer-events-none')) toggleCart();
}
function updateQty(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
        saveCart();
        updateCartUI();
    }
}
function saveCart() { localStorage.setItem('aura_cart', JSON.stringify(cart)); }
function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total');
    const countEl = document.getElementById('cart-count');
    const totalQty = cart.reduce((acc, item) => acc + item.qty, 0);
    countEl.innerText = totalQty;
    countEl.style.opacity = totalQty > 0 ? '1' : '0';
    container.innerHTML = '';
    let totalPrice = 0;
    if (cart.length === 0) container.innerHTML = '<p class="text-center text-apple-grey mt-10">Your bag is empty.</p>';
    else {
        cart.forEach(item => {
            totalPrice += item.price * item.qty;
            const fallbackImg = "images/0b04c75706da1bdc012fbfdae80bf9c0.jpg";
            container.innerHTML += `
                <div class="flex gap-4 items-center">
                    <div class="w-16 h-16 rounded-md overflow-hidden bg-gray-100 flex-shrink-0"><img src="${item.img}" class="w-full h-full object-cover" onerror="this.src='${fallbackImg}'"></div>
                    <div class="flex-1"><h4 class="font-serif text-sm font-semibold">${item.name}</h4><p class="text-sm text-apple-grey">$${item.price}</p></div>
                    <div class="flex items-center gap-3 bg-gray-100 rounded-lg px-2 py-1">
                        <button onclick="updateQty(${item.id}, -1)" class="w-5 hover:text-red-500 font-bold">-</button>
                        <span class="text-sm font-medium w-4 text-center">${item.qty}</span>
                        <button onclick="updateQty(${item.id}, 1)" class="w-5 hover:text-green-500 font-bold">+</button>
                    </div>
                </div>`;
        });
    }
    totalEl.innerText = `$${totalPrice.toFixed(2)}`;
}

// --- INIT ---
window.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    // Grid Render
    const grid = document.getElementById('product-grid');
    products.forEach(p => {
        const card = document.createElement('div');
        card.className = "card-container group h-full";
        const fallback = "images/0b04c75706da1bdc012fbfdae80bf9c0.jpg";
        card.innerHTML = `
            <div class="card-3d bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 h-full flex flex-col relative skew-on-scroll">
                <div class="relative h-[450px] overflow-hidden bg-gray-100">
                    <img src="${p.img}" alt="${p.name}" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" onerror="this.src='${fallback}'">
                </div>
                <div class="p-8 flex flex-col flex-1 lift-z bg-white relative z-10">
                    <div class="flex justify-between items-start mb-2"><h3 class="font-serif text-2xl">${p.name}</h3><span class="text-lg font-medium">$${p.price}</span></div>
                    <p class="text-sm text-apple-grey mb-6">${p.desc}</p>
                    <button onclick="addToCart(${p.id})" class="w-full py-4 rounded-lg border border-black text-black font-medium hover:bg-black hover:text-white transition-colors duration-300 cursor-pointer">Add to Bag</button>
                </div>
            </div>`;
        grid.appendChild(card);
    });
    updateCartUI();

    gsap.to(".reveal-text-content", { y: 0, duration: 1.8, stagger: 0.2, ease: "power4.out", delay: 0.2 });
    gsap.to(".gsap-fade-in", { opacity: 1, y: 0, duration: 1, delay: 1.2 });
    gsap.utils.toArray(".gsap-up").forEach(el => gsap.to(el, { y: 0, opacity: 1, duration: 1, scrollTrigger: { trigger: el, start: "top 85%" } }));
});