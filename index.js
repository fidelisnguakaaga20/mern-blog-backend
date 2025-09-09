// const express = require('express');
// const app = express();
// const cors = require('cors');
// require('dotenv').config();
// const mongoose = require('mongoose');
// const port = process.env.PORT || 5000;
// // parse options
// app.use(express.json());
// app.use(cors({
//   origin: 'http://localhost:5173',
//   credentials: true, // enable set cookie
// }))

// // routes
// const blogRoutes = require("./src/routes/blog.route");
// const commentRoutes = require("./src/routes/comment.route");
// const userRoutes = require("./src/routes/auth.user.route");

// app.use("/api/auth", userRoutes);
// app.use("/api/blogs", blogRoutes);
// app.use("/api/comments", commentRoutes);

// app.get('/api/health', (_req, res) => res.json({ ok: true }));

// async function start() {
//   try {
//     // make connect fail fast instead of hanging
//     await mongoose.connect(process.env.MONGODB_URL, {
//       serverSelectionTimeoutMS: 30000,
//     });

//     console.log('MongoDB connected successfully');

//     app.listen(port, () => {
//       console.log(`Example app listening on port ${port}`);
//     });
//   } catch (err) {
//     console.error('Mongo connect failed:', err.message);
//     process.exit(1); // crash so nodemon shows the real error
//   }
// }

// start();



// index.js
const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser')
const bodyParser = require('body-parser')
const dns = require('dns');                  

dns.setDefaultResultOrder('ipv4first');      

const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.json({limit: '10mb'}));
app.use(bodyParser.urlencoded({limit: '10mb', extended: true}));


const ALLOWED_ORIGINS = ['http://localhost:5173', process.env.FRONTEND_URL].filter(Boolean);
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));  // // CHANGED

// routes
const blogRoutes = require('./src/routes/blog.route');
const commentRoutes = require('./src/routes/comment.route');
const userRoutes = require('./src/routes/auth.user.route');

app.use('/api/auth', userRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/comments', commentRoutes);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

async function start() {
  try {
    const uri = process.env.MONGODB_URL;
    if (!uri) throw new Error('MONGODB_URL is missing in .env');   // // NEW: clear error if env missing

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000, 
      retryWrites: true,                // // OK for Atlas
      w: 'majority',
    });

    console.log('MongoDB connected successfully');

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);       // // FIXED: template string
    });
  } catch (err) {
    console.error('Mongo connect failed:', err.message);
    process.exit(1);  
  }
}

start();
