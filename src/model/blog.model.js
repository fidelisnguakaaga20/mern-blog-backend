// const mongoose = require('mongoose');

// // TODO: modify this after user created
// const BlogSchema = new mongoose.Schema({
//     title: {
//         type: String,
//         required: true
//     },
//     description: String,
//     content: {
//          type: String,
//         required: true
//     }, 
//     coverImg: String,
//     category: String,
//     author: {
//          type: mongoose.Schema.Types.ObjectId,
//          ref: "User",
//         required: true
//     },
//     rating: Number,
//     createdAt: {
//         type: Date,
//         default: Date.now
//     }

// })
// const Blog = mongoose.model("Blog", BlogSchema);

// module.exports = Blog;


// backend/src/model/blog.model.js
const { Schema, model } = require('mongoose');

const BlogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    // store Editor.js (or any rich) content as JSON:
    content: { type: Schema.Types.Mixed, required: true }, // <— CHANGED
    coverImg: String,
    category: { type: String, trim: true },
    author: String,
    rating: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = model('Blog', BlogSchema);
