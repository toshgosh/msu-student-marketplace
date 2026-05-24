const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'marketplace.json');

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Strict Immutable Data Layout Dropdowns
const MSU_LOCATIONS = [
    "Main Campus - Gate A",
    "Main Campus - Gate B",
    "Main Campus - Gate C",
    "Siriba Campus - Entrance",
    "College Campus Block",
    "Tula Hostels Area",
    "Millennium Hall Complex",
    "Mabungo Shopping Center",
    "Sunrise Estate Hostels",
    "Makuti Common Lounge"
];

// SHA-256 Pure JS Hashing Engine (Bypasses Bcrypt storage constraints on Termux /sdcard)
const hashPassword = (password) => {
    return crypto.createHash('sha256').update(password).digest('hex');
};

// Database Operational Controllers
const readDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        const baseDB = { users: [], items: [] };
        
        // Populate Mock Student Accounts
        const mockEmails = ["kimani@msu.edu", "omondi@msu.edu", "cherotich@msu.edu", "mwangi@msu.edu", "atieno@msu.edu"];
        mockEmails.forEach((email, index) => {
            baseDB.users.push({
                id: index + 1,
                username: email.split('@')[0],
                email: email,
                password: hashPassword("student123")
            });
        });

        // 105 Highly Detailed Mock Records Context-Mapped for Maseno University & Kenya Student Base
        const itemTemplates = [
            { title: "6kg Gas Cylinder with Burner", price: 3200, category: "Dorm Gear", desc: "Total Source brand, full cooker ring included. Perfect condition for hostel cooking.", img: "https://images.unsplash.com/photo-1626264387029-281f666f7f6f?w=500&auto=format&fit=crop&q=60" },
            { title: "Mecheng Drawing Board & T-Square", price: 1800, category: "Textbooks", desc: "Standard A1 size drawing board with an accurate wooden T-Square. Mandatory for Y1 Engineering units.", img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=500&auto=format&fit=crop&q=60" },
            { title: "Von Hotpoint Subwoofer 2.1", price: 4500, category: "Electronics", desc: "Extremely heavy bass, bluetooth enabled, SD Card slot, and FM radio working perfectly.", img: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&auto=format&fit=crop&q=60" },
            { title: "High Density 3x6 Mattress", price: 3500, category: "Dorm Gear", desc: "Super Foam brand, 6 inches thickness. Clean, no stains, used for only two semesters.", img: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&auto=format&fit=crop&q=60" },
            { title: "HP EliteBook 840 G3 Core i5", price: 24000, category: "Electronics", desc: "8GB RAM, 256GB SSD, Backlit keyboard. Very fast for programming and school assignments.", img: "https://images.unsplash.com/photo-1496181130207-89941d354533?w=500&auto=format&fit=crop&q=60" },
            { title: "Medical Lab Coat & Dissection Kit", price: 1500, category: "Clothing & Shoes", desc: "White medical lab coat (Size L) paired with a complete surgical dissection kit.", img: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?w=500&auto=format&fit=crop&q=60" },
            { title: "Electric Kettle 1.8L", price: 1200, category: "Dorm Gear", desc: "Ramtons rapid boil stainless steel kettle. Auto shut-off working flawlessly. Essential for morning tea.", img: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500&auto=format&fit=crop&q=60" },
            { title: "College Bomber Jacket (MSU custom)", price: 2200, category: "Clothing & Shoes", desc: "Heavy cotton premium inner lining, warm varsity style print. Great for cold evening study.", img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=60" },
            { title: "Advanced Engineering Mathematics 10th Ed", price: 2500, category: "Textbooks", desc: "By Erwin Kreyszig. Clean copy, no torn pages. Highly recommended for all engineering tracks.", img: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&auto=format&fit=crop&q=60" },
            { title: "Tecno Camon 19 Pro", price: 13500, category: "Electronics", desc: "128GB Storage, 8GB RAM, 64MP Bright Night Camera. Smooth gaming screen.", img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=60" }
        ];

        const contactMethods = ["WhatsApp", "Telegram", "Phone"];

        for (let i = 1; i <= 105; i++) {
            const template = itemTemplates[(i - 1) % itemTemplates.length];
            const loc = MSU_LOCATIONS[i % MSU_LOCATIONS.length];
            const method = contactMethods[i % contactMethods.length];
            const userIndex = i % baseDB.users.length;
            const selectedOwner = baseDB.users[userIndex];
            const alteredPrice = template.price + ((i * 45) % 350);

            baseDB.items.push({
                id: i,
                ownerId: selectedOwner.id,
                email: selectedOwner.email,
                title: `${template.title} (Batch-${i})`,
                price: parseFloat(alteredPrice.toFixed(0)),
                category: template.category,
                location: loc,
                description: `${template.desc} Fast-handover arrangement open near ${loc}. Serious campus buyers only.`,
                contact_method: method,
                contact_value: method === "Telegram" ? `MasenoTrader_${i}` : `254712345${String(i).padStart(3, '0')}`,
                image_url: template.img,
                isPremium: i % 11 === 0, // scatter some premium boosted listings
                status: "Active",
                reports: 0
            });
        }

        fs.writeFileSync(DB_FILE, JSON.stringify(baseDB, null, 2));
        return baseDB;
    }
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};

const writeDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- API Routing Logic ---

// Metadata utility route
app.get('/api/locations', (req, res) => {
    res.json(MSU_LOCATIONS);
});

// Authentication Protocols
app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: "All register fields required." });
    if (!email.endsWith('msu.edu') && !email.includes('msu')) {
        return res.status(400).json({ error: "Access Denied: Requires valid verified student domain @msu.edu." });
    }

    const db = readDB();
    if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return res.status(400).json({ error: "Student registration account already matches database record." });
    }

    const newUser = {
        id: db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password: hashPassword(password)
    };

    db.users.push(newUser);
    writeDB(db);
    res.status(210).json({ message: "Registration successful!", user: { id: newUser.id, username: newUser.username, email: newUser.email } });
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const targetUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === hashPassword(password));
    
    if (!targetUser) return res.status(401).json({ error: "Invalid university credentials verified." });
    res.json({ user: { id: targetUser.id, username: targetUser.username, email: targetUser.email } });
});

// Primary Catalog Stream Routing (Implements strict sorting & priority tiering)
app.get('/api/items', (req, res) => {
    const { category, search, sort, ownerId } = req.query;
    const db = readDB();
    let feed = db.items.filter(item => item.status === "Active");

    if (ownerId) {
        feed = db.items.filter(item => item.ownerId == ownerId);
    } else {
        // Filter out extreme community reported items from general view catalog
        feed = feed.filter(item => item.reports < 5);
    }

    if (category && category !== 'All') {
        feed = feed.filter(item => item.category === category);
    }

    if (search && search.trim() !== "") {
        const query = search.toLowerCase();
        feed = feed.filter(i => 
            i.title.toLowerCase().includes(query) || 
            i.description.toLowerCase().includes(query) || 
            i.location.toLowerCase().includes(query)
        );
    }

    // Apply Sorting Rules
    if (sort === 'low-high') {
        feed.sort((a, b) => a.price - b.price);
    } else if (sort === 'high-low') {
        feed.sort((a, b) => b.price - a.price);
    } else {
        feed.sort((a, b) => b.id - a.id);
    }

    // Always bubble up Premium Sponsored items to the absolute top of the student catalog feed
    if (!ownerId) {
        feed.sort((a, b) => (b.isPremium ? 1 : 0) - (a.isPremium ? 1 : 0));
    }

    res.json(feed);
});

// Listing Deployment Endpoint
app.post('/api/items', (req, res) => {
    const { title, price, category, description, contact_method, contact_value, location, image_url, ownerId, email, isPremium } = req.body;
    if (!title || !price || !category || !location || !description || !contact_value || !ownerId) {
        return res.status(400).json({ error: "Missing parameters or fields." });
    }

    const db = readDB();
    const defaultImg = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60";
    
    const newItem = {
        id: db.items.length > 0 ? Math.max(...db.items.map(i => i.id)) + 1 : 1,
        ownerId: parseInt(ownerId),
        email: email,
        title: title.trim(),
        price: parseFloat(price),
        category: category,
        location: location,
        description: description.trim(),
        contact_method: contact_method,
        contact_value: contact_value.trim().replace(/[@\s]/g, ''),
        image_url: image_url || defaultImg,
        isPremium: !!isPremium,
        status: "Active",
        reports: 0
    };

    db.items.push(newItem);
    writeDB(db);
    res.status(201).json({ message: "Listing published live!", item: newItem });
});

// Interactions and Status Updates
app.post('/api/items/:id/report', (req, res) => {
    const db = readDB();
    const item = db.items.find(i => i.id == req.params.id);
    if (!item) return res.status(404).json({ error: "Listing tracking sequence unavailable." });
    
    item.reports = (item.reports || 0) + 1;
    writeDB(db);
    res.json({ success: true, reports: item.reports });
});

app.post('/api/items/:id/status', (req, res) => {
    const { status, ownerId } = req.body;
    const db = readDB();
    const item = db.items.find(i => i.id == req.params.id);
    
    if (!item) return res.status(404).json({ error: "Listing item untraceable." });
    if (item.ownerId != ownerId) return res.status(403).json({ error: "Modification restricted to owner profile." });
    
    item.status = status;
    writeDB(db);
    res.json({ success: true, status: item.status });
});

app.post('/api/items/:id/delete', (req, res) => {
    const { ownerId } = req.body;
    const db = readDB();
    const originalLength = db.items.length;
    
    db.items = db.items.filter(i => !(i.id == req.params.id && i.ownerId == ownerId));
    if (db.items.length === originalLength) return res.status(400).json({ error: "Purge mismatch or authorization barrier." });
    
    writeDB(db);
    res.json({ success: true });
});

// Admin System Infrastructure Management Route
app.post('/api/admin/auth', (req, res) => {
    const { password } = req.body;
    if (password === "admin123") { // Master system override key
        const db = readDB();
        // Return reported items first to allow rapid administration
        const reportedItems = db.items.filter(i => i.reports > 0).sort((a,b) => b.reports - a.reports);
        return res.json({ success: true, listings: reportedItems });
    }
    res.status(401).json({ error: "Master administrative gate protection rejection." });
});

app.post('/api/admin/purge', (req, res) => {
    const { password, itemId, action } = req.body;
    if (password !== "admin123") return res.status(403).json({ error: "Access denied." });
    
    const db = readDB();
    if (action === "delete") {
        db.items = db.items.filter(i => i.id != itemId);
    } else if (action === "clear") {
        const item = db.items.find(i => i.id == itemId);
        if (item) item.reports = 0;
    }
    writeDB(db);
    res.json({ success: true });
});

// Serves the Frontend Context Layer
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MSU Hub Monolith</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #060b13; color: #f1f5f9; }</style>
</head>
<body class="min-h-screen flex flex-col antialiased">

    <header class="sticky top-0 z-40 backdrop-blur-md bg-slate-950/90 border-b border-emerald-950/80 px-4 py-3 sm:px-8 flex justify-between items-center shadow-2xl">
        <div class="flex items-center space-x-2">
            <span class="text-xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent cursor-pointer" onclick="resetFilters()">MSU MARKETPLACE</span>
            <span class="text-[10px] bg-emerald-950/80 text-emerald-400 border border-emerald-900 font-bold px-2 py-0.5 rounded-full hidden sm:inline">MASENO MONOLITH</span>
        </div>
        <div class="flex items-center space-x-2" id="navAuthZone">
            </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        <div class="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/20 border border-emerald-900/30 rounded-2xl p-6 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
            <div>
                <h1 class="text-2xl font-black tracking-tight text-white mb-1">Campus P2P Trading Node</h1>
                <p class="text-slate-400 text-xs max-w-xl">Zero-binary standalone ecosystem optimized for Termux storage architecture. Features secure hashing authentication, dynamic custom photo capture, and live premium M-Pesa push engines.</p>
            </div>
            <div class="flex gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div class="text-center min-w-16"><div class="text-emerald-400 font-black text-base" id="totalCount">0</div><div class="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Live items</div></div>
                <div class="border-l border-slate-800/80"></div>
                <div class="text-center min-w-16"><div class="text-teal-400 font-black text-base">KSh</div><div class="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Currency</div></div>
            </div>
        </div>

        <div class="bg-slate-900/60 p-3 rounded-xl border border-slate-900/80 mb-6 flex flex-col lg:flex-row gap-3 items-center justify-between backdrop-blur-sm">
            <div class="flex flex-wrap gap-1 w-full lg:w-auto" id="categoryTabs">
                <button onclick="switchCategory('All')" class="cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-emerald-500 text-slate-950">All Items</button>
                <button onclick="switchCategory('Textbooks')" class="cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-950 text-slate-400 border border-slate-800/60 hover:bg-slate-900">Textbooks</button>
                <button onclick="switchCategory('Electronics')" class="cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-950 text-slate-400 border border-slate-800/60 hover:bg-slate-900">Electronics</button>
                <button onclick="switchCategory('Dorm Gear')" class="cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-950 text-slate-400 border border-slate-800/60 hover:bg-slate-900">Dorm Gear</button>
                <button onclick="switchCategory('Clothing & Shoes')" class="cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-950 text-slate-400 border border-slate-800/60 hover:bg-slate-900">Clothing</button>
            </div>
            <div class="flex gap-2 w-full lg:w-auto items-center">
                <input type="text" id="searchInput" oninput="triggerSearchDebounce()" placeholder="Search items, tags or zones..." class="w-full lg:w-60 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500">
                <select id="sortSelect" onchange="loadCatalogFeed()" class="bg-slate-950 border border-slate-800 text-slate-400 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer">
                    <option value="latest">Latest Posts</option>
                    <option value="low-high">Price: Low to High</option>
                    <option value="high-low">Price: High to Low</option>
                </select>
                <button onclick="toggleModal('adminModal', true)" class="bg-slate-950 hover:bg-rose-950/20 border border-slate-800 text-slate-500 hover:text-rose-400 p-1.5 rounded-lg transition text-xs font-bold cursor-pointer" title="Admin Control Panel">🛡️</button>
            </div>
        </div>

        <div id="catalogGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"></div>
    </main>

    <div id="authModal" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs hidden flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-xl p-5 shadow-2xl relative">
            <button onclick="toggleModal('authModal', false)" class="absolute right-3 top-3 text-slate-500 hover:text-white font-bold cursor-pointer">×</button>
            <div id="authModalTabs" class="flex border-b border-slate-800 mb-4 text-xs font-bold">
                <button id="tabLoginBtn" onclick="toggleAuthTab('login')" class="flex-1 py-2 text-center text-emerald-400 border-b-2 border-emerald-400">STUDENT LOGIN</button>
                <button id="tabRegisterBtn" onclick="toggleAuthTab('register')" class="flex-1 py-2 text-center text-slate-500 border-b-2 border-transparent">NEW ACCOUNT</button>
            </div>
            
            <form id="authForm" onsubmit="executeAuthSubmit(event)" class="space-y-3 text-xs">
                <div id="authUsernameGroup" class="hidden">
                    <label class="block uppercase font-bold tracking-wider text-slate-500 text-[9px] mb-1">Username / Display Alias</label>
                    <input type="text" id="authUsername" placeholder="e.g., trader_omondi" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none">
                </div>
                <div>
                    <label class="block uppercase font-bold tracking-wider text-slate-500 text-[9px] mb-1">Maseno Student Email</label>
                    <input type="email" id="authEmail" required placeholder="studentname@msu.edu" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none">
                </div>
                <div>
                    <label class="block uppercase font-bold tracking-wider text-slate-500 text-[9px] mb-1">Password PIN</label>
                    <input type="password" id="authPassword" required placeholder="••••••••" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none">
                </div>
                <div id="authErrorMessage" class="text-rose-400 text-[11px] font-semibold hidden"></div>
                <button type="submit" id="authSubmitBtn" class="w-full bg-emerald-500 text-slate-950 font-bold py-2 rounded-lg transition cursor-pointer uppercase tracking-wider">Authorize Session</button>
            </form>
        </div>
    </div>

    <div id="listingModal" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs hidden flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 relative overflow-y-auto max-h-[92vh] shadow-2xl">
            <h3 class="text-sm font-black text-emerald-400 mb-3 uppercase tracking-wider border-b border-slate-800 pb-1.5">Publish New Campus Listing</h3>
            <form id="listingForm" onsubmit="handleListingSubmit(event)" class="space-y-3 text-xs">
                <div>
                    <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Product Title</label>
                    <input type="text" id="formTitle" required placeholder="e.g., Mecheng T-Square, 6kg Cylinder, Ramtons Kettle" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Price (KSh)</label>
                        <input type="number" id="formPrice" required placeholder="KSh amount" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none">
                    </div>
                    <div>
                        <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Category</label>
                        <select id="formCategory" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-white focus:outline-none cursor-pointer">
                            <option>Textbooks</option>
                            <option>Electronics</option>
                            <option>Dorm Gear</option>
                            <option>Clothing & Shoes</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Maseno Exchange Landmark Point</label>
                    <select id="formLocation" class="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-white focus:outline-none cursor-pointer"></select>
                </div>
                <div>
                    <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Condition Description</label>
                    <textarea id="formDesc" rows="2.5" required placeholder="State wear and tear variables honestly..." class="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none leading-relaxed"></textarea>
                </div>
                <div class="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1.5">
                    <span class="block font-bold uppercase text-[9px] text-emerald-400">Communication Node Pipeline</span>
                    <div class="grid grid-cols-3 gap-2">
                        <label class="flex items-center space-x-1 bg-slate-900 px-1.5 py-1 rounded border border-slate-800 cursor-pointer"><input type="radio" name="contactMethod" value="WhatsApp" checked><span>WhatsApp</span></label>
                        <label class="flex items-center space-x-1 bg-slate-900 px-1.5 py-1 rounded border border-slate-800 cursor-pointer"><input type="radio" name="contactMethod" value="Telegram"><span>Telegram</span></label>
                        <label class="flex items-center space-x-1 bg-slate-900 px-1.5 py-1 rounded border border-slate-800 cursor-pointer"><input type="radio" name="contactMethod" value="Phone"><span>Call Line</span></label>
                    </div>
                    <input type="text" id="formContactValue" required placeholder="Enter number (e.g., 254712345678)" class="w-full bg-slate-900 border border-slate-700/60 rounded px-2.5 py-1.5 text-white focus:outline-none">
                </div>
                <div>
                    <label class="block font-bold tracking-wider text-slate-400 uppercase text-[9px] mb-1">Product Media Capture (Converts Local Gallery to Base64)</label>
                    <input type="file" id="formFileImage" accept="image/*" onchange="compileFileToBase64(event)" class="w-full text-slate-400 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] focus:outline-none file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-bold file:bg-emerald-950 file:text-emerald-400 cursor-pointer">
                </div>

                <div class="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl flex items-start space-x-3">
                    <input type="checkbox" id="boostListingCheck" class="mt-1 w-4 h-4 rounded text-emerald-500 focus:ring-0 cursor-pointer">
                    <div>
                        <span class="block font-bold text-white text-[11px]">Boost Visibility with M-Pesa? (+ KSh 20.00)</span>
                        <p class="text-[10px] text-slate-400">Check this box to trigger a simulated Safaricom M-Pesa Daraja STK Push. Boosted items are permanently pinned above all standard student listings.</p>
                    </div>
                </div>

                <div class="flex justify-end space-x-2 pt-1">
                    <button type="button" onclick="toggleModal('listingModal', false)" class="px-3 py-2 border border-slate-800 text-slate-400 rounded-lg hover:text-white cursor-pointer">Cancel</button>
                    <button type="submit" class="bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black px-4 py-2 rounded-lg transition cursor-pointer">Launch Post</button>
                </div>
            </form>
        </div>
    </div>

    <div id="mpesaOverlay" class="fixed inset-0 z-50 bg-slate-950/95 hidden flex items-center justify-center p-4">
        <div class="w-64 bg-[#e8f5e9] border-4 border-slate-800 rounded-[2.5rem] p-4 text-slate-900 font-mono shadow-2xl overflow-hidden relative" style="height: 480px;">
            <div class="w-24 h-4 bg-slate-800 rounded-full mx-auto mb-6"></div> <div id="mpesaSimScreen" class="h-full flex flex-col justify-between text-xs pt-2">
                <div class="text-center space-y-4">
                    <div class="font-sans font-black text-lg text-emerald-600 tracking-wider">M-PESA</div>
                    <div class="bg-white p-3 rounded-xl border border-slate-300 shadow-xs space-y-1">
                        <div class="text-[10px] text-slate-500 uppercase tracking-tight">Daraja API Request</div>
                        <div class="font-sans font-bold text-slate-800 text-sm">Pay KSh 20.00 to MSU HUB PREMIUM MERCHANT</div>
                    </div>
                    <div class="space-y-1">
                        <label class="block text-[10px] text-slate-600 font-bold uppercase">Enter M-Pesa 4-Digit PIN:</label>
                        <input type="password" id="mpesaInputPin" maxlength="4" placeholder="••••" class="w-24 text-center bg-white border-2 border-emerald-500 rounded px-2 py-1 text-base tracking-widest focus:outline-none font-bold">
                    </div>
                </div>
                <div class="pb-10 space-y-2">
                    <div id="mpesaStatusMsg" class="text-center font-sans text-[10px] text-amber-700 font-semibold hidden animate-pulse">Processing Daraja Handshake Loop...</div>
                    <div class="flex gap-2">
                        <button onclick="cancelMpesaTransaction()" class="flex-1 bg-rose-600 text-white font-sans font-bold py-2 rounded-lg text-[11px] shadow">Cancel</button>
                        <button onclick="commitMpesaSimulate()" class="flex-1 bg-emerald-600 text-white font-sans font-bold py-2 rounded-lg text-[11px] shadow">Send PIN</button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div id="detailsModal" class="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs hidden flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 relative overflow-y-auto max-h-[92vh] shadow-2xl">
            <button onclick="toggleModal('detailsModal', false)" class="absolute right-4 top-3 text-slate-400 hover:text-white text-base font-bold p-1 cursor-pointer">✕</button>
            <div id="modalDetailsContent" class="text-xs space-y-3.5 pt-2"></div>
        </div>
    </div>

    <div id="adminModal" class="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs hidden flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-xl p-5 relative overflow-y-auto max-h-[90vh] shadow-2xl">
            <button onclick="toggleModal('adminModal', false)" class="absolute right-4 top-3 text-slate-400 hover:text-white text-base font-bold p-1 cursor-pointer">✕</button>
            <h3 class="text-xs font-black text-rose-400 tracking-wider uppercase border-b border-slate-800 pb-2 mb-3">System Shield Moderation Desk</h3>
            
            <div id="adminAuthZone" class="space-y-3 text-xs">
                <p class="text-slate-400 text-[11px]">Enter administrative access verification sequence override key to view active fraud reports.</p>
                <div class="flex gap-2">
                    <input type="password" id="adminPasswordInput" placeholder="Enter Admin Master PIN" class="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none">
                    <button onclick="unlockAdminTerminal()" class="bg-rose-950 border border-rose-800 text-rose-300 font-bold px-4 py-1.5 rounded-lg text-xs hover:bg-rose-900 cursor-pointer">Verify Gateway</button>
                </div>
            </div>

            <div id="adminDeskWorkspace" class="hidden text-xs space-y-3">
                <div class="flex justify-between items-center bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <span class="text-[11px] text-slate-400">Terminal Authorization Status: <strong class="text-emerald-400">AUTHORIZED</strong></span>
                    <button onclick="lockAdminTerminal()" class="text-[10px] text-slate-500 underline hover:text-white">Exit Desk</button>
                </div>
                <div id="adminReportedContainer" class="space-y-2 divide-y divide-slate-800/60 max-h-[50vh] overflow-y-auto pr-1">
                    </div>
            </div>
        </div>
    </div>

    <script>
        let currentUser = JSON.parse(localStorage.getItem('msu_user')) || null;
        let currentCategory = 'All';
        let searchTimeout = null;
        let localCache = [];
        let compiledBase64String = "";
        let pendingPostPayload = null;

        const currencyEngine = new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0
        });

        // Initialize operational environment configurations
        async function initSystem() {
            try {
                const locRes = await fetch('/api/locations');
                const locations = await locRes.json();
                
                // Populate forms fields
                const formSelect = document.getElementById('formLocation');
                formSelect.innerHTML = locations.map(l => \`<option value="\${l}">\${l}</option>\`).join('');
                
                renderAuthNavbarUI();
                loadCatalogFeed();
            } catch (e) {
                console.error("System configuration link delayed:", e);
            }
        }

        function renderAuthNavbarUI() {
            const container = document.getElementById('navAuthZone');
            if (currentUser) {
                container.innerHTML = \`
                    <div class="flex items-center space-x-2 text-xs">
                        <button onclick="filterUserListings()" class="text-[11px] font-bold text-slate-400 hover:text-emerald-400 bg-slate-900 px-3 py-1.5 border border-slate-800 rounded-lg cursor-pointer transition">My Listings</button>
                        <button onclick="toggleModal('listingModal', true)" class="bg-emerald-500 text-slate-950 font-black px-3 py-1.5 text-[11px] rounded-lg cursor-pointer tracking-wide hover:bg-emerald-600 transition">+ SELL</button>
                        <div class="border-l border-slate-800 h-5 mx-1"></div>
                        <span class="text-slate-300 font-mono hidden sm:inline text-[11px]">@\${currentUser.username}</span>
                        <button onclick="executeSessionLogout()" class="text-slate-500 hover:text-rose-400 text-[11px] font-bold cursor-pointer">Logout</button>
                    </div>\`;
            } else {
                container.innerHTML = \`
                    <button onclick="openAuthDialog('login')" class="text-slate-300 hover:text-emerald-400 font-bold text-xs px-3 py-1.5 cursor-pointer">Login</button>
                    <button onclick="openAuthDialog('register')" class="bg-slate-900 text-emerald-400 border border-emerald-950 font-black px-3 py-1.5 text-xs rounded-lg hover:bg-slate-950 transition cursor-pointer">Register</button>\`;
            }
        }

        // Dropdown tracking controls
        function filterUserListings() {
            if(!currentUser) return;
            switchCategory('All');
            loadCatalogFeed(currentUser.id);
        }

        function triggerSearchDebounce() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => { loadCatalogFeed(); }, 350);
        }

        function switchCategory(cat) {
            currentCategory = cat;
            document.querySelectorAll('.cat-btn').forEach(btn => {
                const keyword = cat.replace(' & Shoes','').replace('Clothing','').toLowerCase();
                if (btn.innerText.toLowerCase().includes(keyword) || (cat === 'All' && btn.innerText.toLowerCase().includes('all'))) {
                    btn.className = "cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10";
                } else {
                    btn.className = "cat-btn px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-slate-950 text-slate-400 border border-slate-800/60 hover:bg-slate-900";
                }
            });
            loadCatalogFeed();
        }

        function resetFilters() {
            document.getElementById('searchInput').value = "";
            switchCategory('All');
        }

        // Core Catalog Data Stream Fetcher
        async function loadCatalogFeed(ownerFilterId = null) {
            const grid = document.getElementById('catalogGrid');
            const search = document.getElementById('searchInput').value;
            const sort = document.getElementById('sortSelect').value;
            
            let queryUrl = \`/api/items?category=\${encodeURIComponent(currentCategory)}&search=\${encodeURIComponent(search)}&sort=\${sort}\`;
            if (ownerFilterId) queryUrl += \`&ownerId=\${ownerFilterId}\`;

            try {
                const res = await fetch(queryUrl);
                localCache = await res.json();
                document.getElementById('totalCount').innerText = localCache.length;

                if (localCache.length === 0) {
                    grid.innerHTML = \`
                        <div class="col-span-full text-center py-16 border border-dashed border-slate-800 rounded-2xl p-6">
                            <p class="text-slate-500 font-medium mb-1 text-xs">No active campus items matched parameters.</p>
                            <span onclick="resetFilters()" class="text-xs text-emerald-400 underline font-bold cursor-pointer hover:text-emerald-300">Reset system filters</span>
                        </div>\`;
                    return;
                }

                grid.innerHTML = localCache.map(item => {
                    const isOwner = currentUser && item.ownerId === currentUser.id;
                    const deepUrl = item.contact_method === 'WhatsApp' ? \`https://wa.me/\${item.contact_value}\` : item.contact_method === 'Telegram' ? \`https://t.me/\${item.contact_value}\` : \`tel:\${item.contact_value}\`;
                    
                    let pipelineColor = "border-slate-800 bg-slate-900 text-slate-300";
                    if(item.contact_method === "WhatsApp") pipelineColor = "border-emerald-900/60 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/30";
                    if(item.contact_method === "Telegram") pipelineColor = "border-sky-900/60 bg-sky-950/20 text-sky-400 hover:bg-sky-900/30";

                    return \`
                    <div class="bg-slate-900/40 border \${item.isPremium ? 'border-amber-500/60 shadow-amber-500/5' : 'border-slate-800/70'} rounded-xl overflow-hidden shadow-xl flex flex-col justify-between hover:border-slate-700 group transition duration-300 relative">
                        \${item.isPremium ? '<span class="absolute top-2 right-2 z-10 bg-amber-500 text-slate-950 font-black text-[8px] px-2 py-0.5 rounded shadow">PREMIUM BOOST</span>' : ''}
                        
                        <div class="h-36 bg-slate-950 relative overflow-hidden cursor-pointer" onclick="viewListingDetail(\${item.id})">
                            <img src="\${item.image_url}" class="w-full h-full object-cover opacity-80 group-hover:scale-102 transition duration-500">
                            <span class="absolute bottom-2 left-2 bg-slate-950/90 border border-slate-800 font-bold text-[9px] text-slate-400 px-1.5 py-0.5 rounded">\${item.category}</span>
                        </div>

                        <div class="p-3 flex-1 flex flex-col justify-between space-y-3">
                            <div class="cursor-pointer space-y-1" onclick="viewListingDetail(\${item.id})">
                                <div class="flex justify-between items-start gap-1">
                                    <h4 class="font-extrabold text-xs text-slate-200 line-clamp-1 group-hover:text-emerald-400 transition">\${item.title}</h4>
                                    <span class="text-xs font-black text-emerald-400 whitespace-nowrap">\${currencyEngine.format(item.price)}</span>
                                </div>
                                <div class="text-[10px] text-slate-500 font-medium truncate">📍 \${item.location}</div>
                                <p class="text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-light">\${item.description}</p>
                            </div>

                            <div class="border-t border-slate-800/80 pt-2.5 flex gap-1.5 items-center">
                                <button onclick="viewListingDetail(\${item.id})" class="px-2 py-1.5 bg-slate-950 border border-slate-800 text-slate-400 rounded-md text-[10px] font-bold hover:text-white transition cursor-pointer">VIEW</button>
                                
                                \${isOwner ? \`
                                    <button onclick="changeListingStatus(\${item.id}, 'Sold')" class="text-[10px] bg-amber-950/40 border border-amber-900 text-amber-400 px-2 py-1.5 rounded-md font-bold flex-1 hover:bg-amber-900/30 transition cursor-pointer">MARK SOLD</button>
                                    <button onclick="purgeListing(\${item.id})" class="text-[10px] bg-rose-950/40 border border-rose-900 text-rose-400 p-1.5 rounded-md font-bold hover:bg-rose-900/30 transition cursor-pointer">🗑️</button>
                                \` : \`
                                    <a href="\${deepUrl}" target="_blank" class="border \${pipelineColor} text-center font-bold text-[10px] py-1.5 rounded-md flex-1 transition tracking-wider uppercase">
                                        CONTACT (\${item.contact_method})
                                    </a>
                                \`}
                            </div>
                        </div>
                    </div>\`;
                }).join('');
            } catch (err) {
                grid.innerHTML = \`<div class="col-span-full text-center py-6 text-rose-400 text-xs font-semibold">Error communicating with monolithic core JSON file data systems.</div>\`;
            }
        }

        // Media Converter Module
        function compileFileToBase64(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                compiledBase64String = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        // Deep View Dialog Logic
        function viewListingDetail(id) {
            const item = localCache.find(i => i.id === id);
            if (!item) return;

            const targetUrl = item.contact_method === 'WhatsApp' ? \`https://wa.me/\${item.contact_value}\` : item.contact_method === 'Telegram' ? \`https://t.me/\${item.contact_value}\` : \`tel:\${item.contact_value}\`;
            const contentZone = document.getElementById('modalDetailsContent');
            
            contentZone.innerHTML = \`
                <div class="h-48 w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-800 relative">
                    <img src="\${item.image_url}" class="w-full h-full object-cover">
                    <span class="absolute top-2 left-2 bg-slate-950 border border-slate-800 text-emerald-400 font-bold text-[9px] tracking-wider uppercase px-2 py-0.5 rounded">\${item.category}</span>
                </div>
                <div class="flex justify-between items-baseline gap-2">
                    <h2 class="text-sm font-black text-white">\${item.title}</h2>
                    <span class="text-sm font-black text-emerald-400">\${currencyEngine.format(item.price)}</span>
                </div>
                <div class="text-[10px] text-slate-400 font-bold flex items-center gap-1">📍 Exchange Landmark: <span class="text-slate-300">\${item.location}</span></div>
                <div class="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 leading-relaxed font-light text-[11px]">
                    \${item.description}
                </div>
                <div class="border-t border-slate-800/80 pt-2.5 space-y-2">
                    <div class="flex justify-between items-center text-[10px]">
                        <span class="text-slate-500 font-semibold">Verified Student Owner:</span>
                        <span class="font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 px-2 py-0.5 rounded">\${item.email}</span>
                    </div>
                    <div class="p-2 bg-amber-950/20 border border-amber-900/30 text-[10px] rounded-lg text-amber-300 leading-normal flex items-start space-x-1.5">
                        <span>⚠️</span>
                        <span><strong>Maseno Trust Directive:</strong> Meet sellers exclusively in public heavily tracked campus locations during daylight hours (e.g., Graduation Square, Mess entrance, Gate A police checkpoint). Do not send advance booking deposits!</span>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="flagFraudulentListing(\${item.id})" class="bg-slate-950 border border-slate-800 hover:border-rose-900 text-slate-500 hover:text-rose-400 px-3 font-bold rounded-lg transition text-xs cursor-pointer" title="Report Scams / Fraud">⚠️ Report</button>
                        <a href="\${targetUrl}" target="_blank" class="block text-center flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs py-2 rounded-lg shadow transition tracking-wide uppercase">
                            Connect via \${item.contact_method}
                        </a>
                    </div>
                </div>\`;
            
            toggleModal('detailsModal', true);
        }

        async function flagFraudulentListing(id) {
            try {
                const res = await fetch(\`/api/items/\${id}/report\`, { method: 'POST' });
                if(res.ok) {
                    alert("Report captured! System moderation algorithms are reviewing the listing safety guidelines.");
                    toggleModal('detailsModal', false);
                    loadCatalogFeed();
                }
            } catch(e) { alert("Reporting sequence interrupted."); }
        }

        // Owner Account Management Logic
        async function changeListingStatus(id, status) {
            if(!currentUser) return;
            try {
                const res = await fetch(\`/api/items/\${id}/status\`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status, ownerId: currentUser.id })
                });
                if(res.ok) loadCatalogFeed();
            } catch (e) { console.error(e); }
        }

        async function purgeListing(id) {
            if (!confirm("Are you sure you want to permanently delete this campus listing?")) return;
            try {
                const res = await fetch(\`/api/items/\${id}/delete\`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ownerId: currentUser.id })
                });
                if(res.ok) loadCatalogFeed();
            } catch (e) { console.error(e); }
        }

        // Form Submit Pipeline & Daraja Framework Linkage
        function handleListingSubmit(e) {
            e.preventDefault();
            if (!currentUser) {
                alert("Session verification required. Please authenticate user account profile.");
                return;
            }

            pendingPostPayload = {
                title: document.getElementById('formTitle').value,
                price: document.getElementById('formPrice').value,
                category: document.getElementById('formCategory').value,
                location: document.getElementById('formLocation').value,
                description: document.getElementById('formDesc').value,
                contact_method: document.querySelector('input[name="contactMethod"]:checked').value,
                contact_value: document.getElementById('formContactValue').value,
                image_url: compiledBase64String || "",
                ownerId: currentUser.id,
                email: currentUser.email,
                isPremium: false
            };

            const wantsBoost = document.getElementById('boostListingCheck').checked;
            toggleModal('listingModal', false);
            
            if (wantsBoost) {
                // Route transaction through the interactive M-Pesa emulator
                toggleModal('mpesaOverlay', true);
            } else {
                commitListingToDatabase();
            }
        }

        async function commitListingToDatabase() {
            try {
                const res = await fetch('/api/items', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pendingPostPayload)
                });
                if (res.ok) {
                    document.getElementById('listingForm').reset();
                    compiledBase64String = "";
                    pendingPostPayload = null;
                    loadCatalogFeed();
                } else {
                    const err = await res.json();
                    alert("Submission Rejected: " + err.error);
                }
            } catch (e) { alert("Network payload transaction drop."); }
        }

        // Safaricom M-Pesa Interactive Simulation Mechanics
        function commitMpesaSimulate() {
            const pin = document.getElementById('mpesaInputPin').value;
            if(pin.length !== 4) { alert("Enter valid 4-Digit SIM Pin."); return; }
            
            const msg = document.getElementById('mpesaStatusMsg');
            msg.classList.remove('hidden');
            
            setTimeout(() => {
                msg.innerText = "Authenticating C2B Shortcode Handover...";
                setTimeout(() => {
                    msg.innerText = "Transaction Complete! Reference ID: KQA781920X";
                    setTimeout(() => {
                        // Upgrade payload to Premium state status
                        if(pendingPostPayload) pendingPostPayload.isPremium = true;
                        toggleModal('mpesaOverlay', false);
                        document.getElementById('mpesaInputPin').value = "";
                        msg.classList.add('hidden');
                        msg.innerText = "Processing Daraja Handshake Loop...";
                        commitListingToDatabase();
                    }, 1000);
                }, 1200);
            }, 1000);
        }

        function cancelMpesaTransaction() {
            toggleModal('mpesaOverlay', false);
            if(pendingPostPayload) {
                alert("Boost canceled. Deploying standard listing tier instead.");
                commitListingToDatabase();
            }
        }

        // Student Auth Request Gateways
        let authMode = 'login';
        function openAuthDialog(mode) {
            authMode = mode;
            toggleAuthTab(mode);
            toggleModal('authModal', true);
        }

        function toggleAuthTab(mode) {
            authMode = mode;
            document.getElementById('authErrorMessage').classList.add('hidden');
            const userGroup = document.getElementById('authUsernameGroup');
            const loginBtn = document.getElementById('tabLoginBtn');
            const regBtn = document.getElementById('tabRegisterBtn');
            const submitBtn = document.getElementById('authSubmitBtn');

            if(mode === 'login') {
                userGroup.classList.add('hidden');
                loginBtn.className = "flex-1 py-2 text-center text-emerald-400 border-b-2 border-emerald-400";
                regBtn.className = "flex-1 py-2 text-center text-slate-500 border-b-2 border-transparent";
                submitBtn.innerText = "Authorize Login";
            } else {
                userGroup.classList.remove('hidden');
                regBtn.className = "flex-1 py-2 text-center text-emerald-400 border-b-2 border-emerald-400";
                loginBtn.className = "flex-1 py-2 text-center text-slate-500 border-b-2 border-transparent";
                submitBtn.innerText = "Register Student Wallet";
            }
        }

        async function executeAuthSubmit(e) {
            e.preventDefault();
            const errBox = document.getElementById('authErrorMessage');
            errBox.classList.add('hidden');

            const payload = {
                email: document.getElementById('authEmail').value,
                password: document.getElementById('authPassword').value,
                username: document.getElementById('authUsername').value
            };

            const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
            try {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                
                if (!res.ok) {
                    errBox.innerText = data.error;
                    errBox.classList.remove('hidden');
                    return;
                }

                currentUser = data.user || currentUser || { username: payload.email.split('@')[0], email: payload.email };
                localStorage.setItem('msu_user', JSON.stringify(currentUser));
                document.getElementById('authForm').reset();
                toggleModal('authModal', false);
                renderAuthNavbarUI();
                loadCatalogFeed();
            } catch(e) { errBox.innerText = "Security proxy channel dropped."; errBox.classList.remove('hidden'); }
        }

        function executeSessionLogout() {
            currentUser = null;
            localStorage.removeItem('msu_user');
            renderAuthNavbarUI();
            loadCatalogFeed();
        }

        // Administrative Purge Panels Modules
        async function unlockAdminTerminal() {
            const pwd = document.getElementById('adminPasswordInput').value;
            try {
                const res = await fetch('/api/admin/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: pwd })
                });
                const data = await res.json();
                if(!res.ok) { alert(data.error); return; }

                document.getElementById('adminAuthZone').classList.add('hidden');
                document.getElementById('adminDeskWorkspace').classList.remove('hidden');
                renderAdminQueueListings(data.listings, pwd);
            } catch(e) { alert("Admin link barrier."); }
        }

        function renderAdminQueueListings(listings, password) {
            const box = document.getElementById('adminReportedContainer');
            if(listings.length === 0) {
                box.innerHTML = \`<p class="text-center py-6 text-slate-500 text-[11px]">System clean. No outstanding fraud reports under moderation loop.</p>\`;
                return;
            }
            box.innerHTML = listings.map(l => \`
                <div class="py-2.5 flex justify-between items-center gap-2">
                    <div>
                        <div class="font-bold text-slate-200 line-clamp-1">\${l.title}</div>
                        <div class="text-[10px] text-rose-400 font-semibold">Flagged Count: \${l.reports} Reports</div>
                    </div>
                    <div class="flex gap-1">
                        <button onclick="commitAdminAction('\${password}', \${l.id}, 'clear')" class="bg-slate-950 border border-slate-800 text-slate-400 px-2 py-1 rounded text-[10px] font-bold hover:text-emerald-400">Dismiss</button>
                        <button onclick="commitAdminAction('\${password}', \${l.id}, 'delete')" class="bg-rose-950 border border-rose-900 text-rose-400 px-2 py-1 rounded text-[10px] font-bold hover:bg-rose-900">Purge</button>
                    </div>
                </div>\`).join('');
        }

        async function commitAdminAction(password, itemId, action) {
            try {
                const res = await fetch('/api/admin/purge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password, itemId, action })
                });
                if(res.ok) {
                    alert("Action committed safely!");
                    // Refresh administration views window layout
                    unlockAdminTerminal();
                    loadCatalogFeed();
                }
            } catch(e) { console.error(e); }
        }

        function lockAdminTerminal() {
            document.getElementById('adminPasswordInput').value = "";
            document.getElementById('adminAuthZone').classList.remove('hidden');
            document.getElementById('adminDeskWorkspace').classList.add('hidden');
            toggleModal('adminModal', false);
        }

        function toggleModal(id, show) {
            document.getElementById(id).classList.toggle('hidden', !show);
        }

        window.onload = initSystem;
    </script>
</body>
</html>
    `);
});

app.listen(PORT, () => {
    console.log(`\n=================================================`);
    console.log(`🚀 MSU HIGH-PERFORMANCE MONOLITH CONTAINER RUNNING`);
    console.log(`📂 Environment Location Check: Shared internal storage`);
    console.log(`🔗 Local Terminal Engine Link: http://localhost:${PORT}`);
    console.log(`=================================================\n`);
});
