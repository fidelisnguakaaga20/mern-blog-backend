const express = require('express');
const Blog = require('../model/blog.model');
const Comment = require('../model/comment.model'); // <-- add this
const verifyToken = require('../middleware/verifyToken');
const isAdmin = require('../middleware/isAdmin');
const router = express.Router();

// create a blog post
router.post("/create-post", verifyToken, isAdmin, async (req, res) => { 
    try {
        // console.log("Blogs data from api:", req.body)
        const newPost = new Blog({...req.body, author: req.userId}); 
        await newPost.save();
        res.status(201).send({
            message: "Post created successfully",
            post: newPost
        })
    } catch (error) {
        console.error("Error creating post: ", error);
        res.status(500).json({ message: "Error creating post"})    
    }
})
// get all blogs
router.get('/', async (req, res) => {
    try {
        const {search, category, location} = req.query;
        console.log(search);
        
        let query = {}
        
        if(search) {
            query = {
                ...query,
                $or: [
                    {title: {$regex: search, $options: "i"}},

                    {content: {$regex: search, $options: "i"}}
                ]
            }
        }

        if(category) {
            query = {
                ...query,
                category
            }
        }

        if(location) {
            query = {
                ...query,
                location
            }
        }
        const posts = await Blog.find(query).populate('author', 'email').sort({createdAt: -1});
        res.status(200).send(posts)
    } catch (error) {
        console.error("Error creating post: ", error);
        res.status(500).json({ message: "Error creating post"})
    }
});

//get single blog by id
router.get("/:id", async (req, res) => {
    try {
      //  console.log(req.params.id)
        const postId = req.params.id
        const post = await Blog.findById(postId);
        if(!post) {
            return res.status(404).send({ message: "Post not found" })
        }
        const comments = await Comment.find({postId: postId}).populate('user', "username email") 
        res.status(200).send({
          post, comments
        })
    } catch (error) {
        console.error("Error fetching single post: ", error);
        res.status(500).json({ message: "Error fetching single post"})    
    }
})

// update a blog post
router.patch("/:update-post/:id", isAdmin, verifyToken, async (req, res) => {
    try {
        const postId = req.params.id;
        const updatedPost = await Blog.findByIdAndUpdate(postId, {
            ...req.body
        },{new: true});
        if(!updatedPost) {
            return res.status(404).send({ message: "Post not found"})
        }
        res.status(200).send({ message: "Post updated successfully",
            post: updatedPost
        })
    } catch (error) {
        console.error("Error updating post: ", error);
        res.status(500).json({ message: "Error updating post"}) 
    }
})
router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
    try {
        const postId = req.params.id;
        const post = await Blog.findByIdAndDelete(postId);
        if(!post) {
            return res.status(404).send({ message: "Post not found"})
        }

        // delete related comments
        await Comment.deleteMany({postId: postId})
        
        res.status(200).send({ 
            message: "Post deleted successfully",
            post: post
    })
    } catch (error) {
        console.error("Error deleting post: ", error);
        res.status(500).json({ message: "Error deleting post"}) 
    }
})

// // related post
// router.get("/related/:id", async (req, res) => {
//     try {
//        const {id} = req.params;
//        if(!id) {
//         return res.status(400).send({ message: "Post id is required"})
//        }

//        const blog = await Blog.findById(id);

//        if(!blog) {
//         return res.status(404).send({ message: "Post is not found"})
//        }
//        const titleRegex = new RegExp(blog.title.split(' ').join('|'), 'i')
//        const relatedQuery = {
//         _id: {$ne: id}, //exclude the current blog by id
//         title: {$regex: titleRegex}
//     }
//     } catch (error) {
//         console.error("Error fetching related post: ", error);
//         res.status(500).json({ message: "Error fetching related post"})
//     }
// })

// module.exports = router;




// GET /api/blogs/related/:id
router.get('/related/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: 'Post id is required' });

    const base = await Blog.findById(id).lean();
    if (!base) return res.status(404).json({ message: 'Post not found' });

    // words from the title to match (ignore very short tokens)
    const tokens = String(base.title).split(/\s+/).filter(w => w.length > 2);
    const titleRegex = tokens.length ? new RegExp(tokens.join('|'), 'i') : null;

    // primary: same category OR overlapping title tokens
    const query = {
      _id: { $ne: base._id },
      $or: [
        { category: base.category },
        ...(titleRegex ? [{ title: { $regex: titleRegex } }] : [])
      ],
    };

    const posts = await Blog.find(query)
      .select('_id title description coverImg category createdAt')
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();

    // Fallback – if still empty, try only same category
    const fallback = posts.length ? posts : await Blog.find({
      _id: { $ne: base._id }, category: base.category
    }).select('_id title description coverImg').limit(4).lean();

    return res.json({ posts: fallback });
  } catch (error) {
    console.error('Error fetching related posts:', error);
    return res.status(500).json({ message: 'Error fetching related posts' });
  }
});

module.exports = router;