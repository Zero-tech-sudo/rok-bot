const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { OAuth2Client } = require('google-auth-library');
const app = express();

const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with your actual Client ID
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

app.use(express.json());
app.use(cors({ origin: true, credentials: true }));
app.use(session({
    secret: 'rok-bot-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 } // 1 hour
}));

// Serve the dashboard (index.html) and static assets from this folder
app.use(express.static(__dirname));

// Ensure the root route explicitly serves index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/rok_bot')
    .then(() => console.log('License Server connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Define License Schema (Must match the Discord bot schema)
const licenseSchema = new mongoose.Schema({
    key: { type: String, unique: true, required: true },
    type: { type: String, default: 'trial' },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    governorId: { type: String, default: null },
    isActive: { type: Boolean, default: true }
});

const License = mongoose.model('License', licenseSchema);

// Define User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    email: { type: String, unique: true },
    governorName: { type: String },
    password: { type: String }
});

const User = mongoose.model('User', userSchema);

// Helper to create initial admin if no users exist
const seedAdmin = async () => {
    const count = await User.countDocuments();
    if (count === 0) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        await User.create({ 
            username: 'admin', 
            email: 'admin@farmoria.com',
            governorName: 'AdminGovernor',
            password: hashedPassword 
        });
        console.log('Default admin user created: admin / password123');
    }
};
seedAdmin();

// Authentication Routes
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        // Find user by username or email
        const user = await User.findOne({ 
            $or: [{ username }, { email: username }] 
        });
        
        if (user && user.password) {
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                req.session.authenticated = true;
                return res.json({ status: 'success' });
            }
        }
        
        res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Server error during login' });
    }
});

app.post('/api/signup', async (req, res) => {
    const { username, email, governorName, password } = req.body;
    try {
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({ status: 'error', message: 'User or Email already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({ username, email, governorName, password: hashedPassword });
        req.session.authenticated = true;
        res.json({ status: 'success' });
    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Signup failed' });
    }
});

app.post('/api/auth/google', async (req, res) => {
    const { credential } = req.body;

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { email, name, sub: googleId } = payload;

        // Find user by email or create a new one
        let user = await User.findOne({ email });
        
        if (!user) {
            user = await User.create({
                username: email.split('@')[0], // Use email prefix as default username
                email: email,
                governorName: name
            });
        }

        req.session.authenticated = true;
        res.json({ status: 'success' });
    } catch (err) {
        console.error('Google verification error:', err);
        res.status(401).json({ status: 'error', message: 'Google authentication failed' });
    }
});

app.get('/api/check-auth', (req, res) => {
    if (req.session.authenticated) {
        res.json({ authenticated: true });
    } else {
        res.json({ authenticated: false });
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ status: 'success' });
});

app.get('/api/db-status', (req, res) => {
    res.json({ connected: mongoose.connection.readyState === 1 });
});

// Middleware to protect API routes
const requireAuth = (req, res, next) => {
    if (req.session.authenticated) {
        next();
    } else {
        res.status(401).json({ status: 'error', message: 'Unauthorized' });
    }
};

app.post('/api/verify-license', async (req, res) => {
    const { licenseKey, governorId } = req.body;

    if (!licenseKey) {
        return res.status(400).json({ status: 'error', message: 'No key provided' });
    }

    // Find the key in the database
    const license = await License.findOne({ key: licenseKey, isActive: true });

    if (license) {
        // Check if expired
        if (new Date() > license.expiresAt) {
            return res.status(401).json({ status: 'invalid', message: 'License has expired' });
        }

        // Bind the governorId if it's the first time using it
        if (!license.governorId) {
            license.governorId = governorId;
            await license.save();
        }

        console.log(`License ${licenseKey} verified for Governor ${governorId}`);
        return res.json({ 
            status: 'success', 
            expires: license.expiresAt,
            features: ['auto_gathering', 'auto_research', 'watchdog']
        });
    }

    res.status(401).json({ status: 'invalid', message: 'License key not found or expired' });
});

app.post('/api/stop-session', requireAuth, async (req, res) => {
    const { governorId } = req.body;

    if (!governorId) {
        return res.status(400).json({ status: 'error', message: 'Governor ID is required' });
    }

    try {
        const result = await License.findOneAndUpdate(
            { governorId: governorId, isActive: true },
            { isActive: false }
        );

        if (!result) {
            return res.status(404).json({ status: 'error', message: 'No active session found for this governor' });
        }

        console.log(`Session stopped for Governor: ${governorId}`);
        res.json({ status: 'success', message: 'Session successfully stopped' });
    } catch (err) {
        res.status(500).json({ status: 'error', message: 'Internal server error' });
    }
});

app.listen(3000, () => console.log('License server running on port 3000'));