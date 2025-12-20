const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(express.static(__dirname));
app.use(express.static(path.join(__dirname, 'public')));


// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// ==================== SCHEMAS ====================

// Society Schema
const societySchema = new mongoose.Schema({
    name: { type: String, required: true },
    icon: { type: String, required: true },
    description: { type: String, required: true },
    members: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

// Event Schema - UPDATE THIS
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    society: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    attendees: { type: Number, default: 0 },
    fee: { type: String, default: 'Free' },  // NEW: "Free" or "Rs. 500"
    paymentDetails: { type: String, default: '' },  // NEW: JazzCash/Bank info
    createdAt: { type: Date, default: Date.now }
});
// Member Schema
const memberSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    society: { type: String, required: true },
    role: { type: String, default: 'Member' },
    joinedDate: { type: Date, default: Date.now }
});

// Application Schema
const applicationSchema = new mongoose.Schema({
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    societyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Society', required: true },
    societyName: { type: String, required: true },
    interviewDate: { type: Date, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    appliedDate: { type: Date, default: Date.now }
});

// ==================== User SCHEMA ====================

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // In real app, hash this!
    role: { type: String, enum: ['Student', 'Admin'], required: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const Application = mongoose.model('Application', applicationSchema);
const Society = mongoose.model('Society', societySchema);
const Event = mongoose.model('Event', eventSchema);
const Member = mongoose.model('Member', memberSchema);

// Create default admin user if it doesn't exist
async function createDefaultAdmin() {
    try {
        const adminExists = await User.findOne({ email: 'admin@university.edu' });
        if (!adminExists) {
            const admin = new User({
                name: 'Administrator',
                email: 'admin@university.edu',
                password: 'admin123', // In production, hash this!
                role: 'Admin'
            });
            await admin.save();
            console.log('✅ Default admin user created: admin@university.edu / admin123');
        }
    } catch (error) {
        console.error('❌ Error creating default admin:', error);
    }
}

// Create sample societies if none exist
async function createSampleSocieties() {
    try {
        const societiesCount = await Society.countDocuments();
        if (societiesCount === 0) {
            const sampleSocieties = [
                {
                    name: 'Computer Science Society',
                    icon: 'fas fa-laptop-code',
                    description: 'A society for computer science enthusiasts to learn, share knowledge, and collaborate on projects.',
                    members: 150
                },
                {
                    name: 'Robotics Club',
                    icon: 'fas fa-robot',
                    description: 'Building and programming robots, participating in competitions, and exploring automation technologies.',
                    members: 85
                },
                {
                    name: 'Debate Society',
                    icon: 'fas fa-comments',
                    description: 'Hone your public speaking and critical thinking skills through regular debates and discussions.',
                    members: 120
                },
                {
                    name: 'Photography Club',
                    icon: 'fas fa-camera',
                    description: 'Capture moments, learn photography techniques, and showcase your work in exhibitions.',
                    members: 95
                },
                {
                    name: 'Environmental Society',
                    icon: 'fas fa-leaf',
                    description: 'Working towards a sustainable future through awareness campaigns and eco-friendly initiatives.',
                    members: 200
                }
            ];

            await Society.insertMany(sampleSocieties);
            console.log('✅ Sample societies created');
        }
    } catch (error) {
        console.error('❌ Error creating sample societies:', error);
    }
}

// Create sample events if none exist
async function createSampleEvents() {
    try {
        const eventsCount = await Event.countDocuments();
        if (eventsCount === 0) {
            const sampleEvents = [
                {
                    title: 'AI Workshop: Introduction to Machine Learning',
                    society: 'Computer Science Society',
                    date: new Date('2025-01-15T14:00:00Z'),
                    location: 'Computer Lab 101',
                    description: 'Learn the basics of machine learning algorithms and their applications in real-world scenarios.',
                    attendees: 45
                },
                {
                    title: 'Robotics Competition',
                    society: 'Robotics Club',
                    date: new Date('2025-01-20T10:00:00Z'),
                    location: 'Engineering Workshop',
                    description: 'Annual robotics competition where teams showcase their autonomous robots in various challenges.',
                    attendees: 120
                },
                {
                    title: 'Inter-College Debate Championship',
                    society: 'Debate Society',
                    date: new Date('2025-01-25T16:00:00Z'),
                    location: 'Auditorium Hall',
                    description: 'Compete with debaters from other colleges in this prestigious debate championship.',
                    attendees: 200
                },
                {
                    title: 'Nature Photography Workshop',
                    society: 'Photography Club',
                    date: new Date('2025-02-01T13:00:00Z'),
                    location: 'Campus Garden',
                    description: 'Outdoor photography session focusing on nature and landscape photography techniques.',
                    attendees: 30
                },
                {
                    title: 'Climate Change Awareness Campaign',
                    society: 'Environmental Society',
                    date: new Date('2025-02-05T11:00:00Z'),
                    location: 'Main Campus Square',
                    description: 'Join us for a day of awareness activities, workshops, and discussions on climate change.',
                    attendees: 150
                }
            ];

            await Event.insertMany(sampleEvents);
            console.log('✅ Sample events created');
        }
    } catch (error) {
        console.error('❌ Error creating sample events:', error);
    }
}

// Initialize database with default data
mongoose.connection.once('open', async () => {
    console.log('📊 Initializing database...');
    await createDefaultAdmin();
    await createSampleSocieties();
    await createSampleEvents();
});

// ==================== SOCIETIES ROUTES ====================

// Get all societies
app.get('/api/societies', async (req, res) => {
    try {
        const societies = await Society.find().sort({ createdAt: -1 });
        res.json(societies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single society
app.get('/api/societies/:id', async (req, res) => {
    try {
        const society = await Society.findById(req.params.id);
        if (!society) {
            return res.status(404).json({ message: 'Society not found' });
        }
        res.json(society);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create society
app.post('/api/societies', async (req, res) => {
    const society = new Society({
        name: req.body.name,
        icon: req.body.icon,
        description: req.body.description,
        members: req.body.members || 0
    });

    try {
        const newSociety = await society.save();
        res.status(201).json(newSociety);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update society
app.put('/api/societies/:id', async (req, res) => {
    try {
        const society = await Society.findById(req.params.id);
        if (!society) {
            return res.status(404).json({ message: 'Society not found' });
        }

        society.name = req.body.name || society.name;
        society.icon = req.body.icon || society.icon;
        society.description = req.body.description || society.description;
        society.members = req.body.members || society.members;

        const updatedSociety = await society.save();
        res.json(updatedSociety);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete society
app.delete('/api/societies/:id', async (req, res) => {
    try {
        const society = await Society.findByIdAndDelete(req.params.id);
        if (!society) {
            return res.status(404).json({ message: 'Society not found' });
        }
        res.json({ message: 'Society deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==================== EVENTS ROUTES ====================

// Get all events
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single event
app.get('/api/events/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create event
app.post('/api/events', async (req, res) => {
    const event = new Event({
        title: req.body.title,
        society: req.body.society,
        date: req.body.date,
        location: req.body.location,
        description: req.body.description,
        attendees: req.body.attendees || 0
    });

    try {
        const newEvent = await event.save();
        res.status(201).json(newEvent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update event
app.put('/api/events/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        event.title = req.body.title || event.title;
        event.society = req.body.society || event.society;
        event.date = req.body.date || event.date;
        event.location = req.body.location || event.location;
        event.description = req.body.description || event.description;
        event.attendees = req.body.attendees || event.attendees;

        const updatedEvent = await event.save();
        res.json(updatedEvent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete event
app.delete('/api/events/:id', async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==================== MEMBERS ROUTES ====================

// Get all members
app.get('/api/members', async (req, res) => {
    try {
        const members = await Member.find().sort({ joinedDate: -1 });
        res.json(members);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single member
app.get('/api/members/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }
        res.json(member);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create member
app.post('/api/members', async (req, res) => {
    const member = new Member({
        name: req.body.name,
        email: req.body.email,
        society: req.body.society,
        role: req.body.role || 'Member'
    });

    try {
        const newMember = await member.save();
        res.status(201).json(newMember);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update member
app.put('/api/members/:id', async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }

        member.name = req.body.name || member.name;
        member.email = req.body.email || member.email;
        member.society = req.body.society || member.society;
        member.role = req.body.role || member.role;

        const updatedMember = await member.save();
        res.json(updatedMember);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete member
app.delete('/api/members/:id', async (req, res) => {
    try {
        const member = await Member.findByIdAndDelete(req.params.id);
        if (!member) {
            return res.status(404).json({ message: 'Member not found' });
        }
        res.json({ message: 'Member deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// ==================== APP ====================

// Get all applications
app.get('/api/applications', async (req, res) => {
    try {
        const applications = await Application.find().sort({ appliedDate: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get applications by email (for students)
app.get('/api/applications/student/:email', async (req, res) => {
    try {
        const applications = await Application.find({ studentEmail: req.params.email }).sort({ appliedDate: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get applications by society (for admins)
app.get('/api/applications/society/:societyId', async (req, res) => {
    try {
        const applications = await Application.find({ societyId: req.params.societyId }).sort({ appliedDate: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create application (student applies)
app.post('/api/applications', async (req, res) => {
    const application = new Application({
        studentName: req.body.studentName,
        studentEmail: req.body.studentEmail,
        societyId: req.body.societyId,
        societyName: req.body.societyName,
        interviewDate: req.body.interviewDate
    });

    try {
        const newApplication = await application.save();
        res.status(201).json(newApplication);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update application status (admin approves/rejects)
app.put('/api/applications/:id', async (req, res) => {
    try {
        const application = await Application.findById(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        application.status = req.body.status || application.status;

        const updatedApplication = await application.save();
        res.json(updatedApplication);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete application
app.delete('/api/applications/:id', async (req, res) => {
    try {
        const application = await Application.findByIdAndDelete(req.params.id);
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }
        res.json({ message: 'Application deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ==================== STATS ROUTE ====================
// Replace existing /api/stats route with this:
app.get('/api/stats', async (req, res) => {
    try {
        const societiesCount = await Society.countDocuments();
        const eventsCount = await Event.countDocuments();
        // Sum the `members` field from societies (reflects configured member counts)
        const membersAgg = await Society.aggregate([
            { $group: { _id: null, total: { $sum: "$members" } } }
        ]);
        // If aggregation returned a value use it, otherwise fallback to counting Member documents
        const membersCount = (membersAgg[0] && typeof membersAgg[0].total === 'number')
            ? membersAgg[0].total
            : await Member.countDocuments();
        const applicationsCount = await Application.countDocuments();
        
        res.json({
            societies: societiesCount,
            events: eventsCount,
            members: membersCount,
            applications: applicationsCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
   //==================== AUTHENTICATION ROUTES ====================
// Signup
app.post('/api/auth/signup', async (req, res) => {
    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email: req.body.email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        const user = new User({
            name: req.body.name,
            email: req.body.email,
            password: req.body.password, // In production, hash this with bcrypt
            role: 'Student' // Always create as Student
        });

        const newUser = await user.save();
        
        // Return user without password
        res.status(201).json({
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const user = await User.findOne({ 
            email: req.body.email,
            password: req.body.password // In production, compare hashed passwords
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Return user without password
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get current user (check if logged in)
app.get('/api/auth/me/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});



// ==================== SERVER START ====================
// For local development
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📊 Admin Panel: http://localhost:${PORT}/admin.html`);
        // Print default admin credentials for local development
        console.log('🔐 Default admin credentials — Email: admin@university.edu, Password: admin123');
    });
}

// Export for Vercel serverless
module.exports = app;

// {
//   "name": "university-socities",
//   "version": "1.0.0",
//   "description": "",
//   "main": "index.js",
//   "scripts": {
//     "test": "echo \"Error: no test specified\" && exit 1"
//   },
//   "keywords": [],
//   "author": "",
//   "license": "ISC",
//   "type": "commonjs",
//   "dependencies": {
//     "dotenv": "^17.2.3",
//     "express": "^5.1.0",
//     "mongodb": "^7.0.0",
//     "mongoose": "^9.0.0"
//   }
// }

