import Post from "../models/postModel.js";

import { createPostSchema } from "../middleware/validator.js";

export const getPost = async (req, res) => {
    const page = parseInt(req.body?.page ?? req.query?.page ?? 1, 10) || 1;
    const postsPerPage = 10;
    try {
        const pageNum = Math.max(0, page - 1);
        const result = await Post.find()
            .sort({ createdAt: -1 })
            .skip(pageNum * postsPerPage)
            .limit(postsPerPage)
            .populate({ path: "userId", select: "email" });

        return res.status(200).json({ success: true, message: "Posts retrieved", data: result, page });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const singlePost = async (req, res) => {
    const { _id } = req.query;
    try {
        const post = await Post.findById(_id).populate({ path: "userId", select: "email" });
        if (!post) {
            return res.status(404).json({ success: false, message: "Post unavailable" });
        }
        return res.status(200).json({ success: true, message: "Post retrieved", data: post });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const createPost = async (req, res) => {
    const { title, description, userId } = req.body;
    try {
        // validate expects an object
        const { error, value } = createPostSchema.validate({ title, description, userId });
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const newPost = await Post.create(value);
        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: newPost,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const updatePost = async (req, res) => {
    const { _id } = req.query;
    const { title, description} = req.body;
    const {userId} = req.user;
    
    try {
        const { error, value } = createPostSchema.validate({ title, description, userId });
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const existingPost = await Post.findOne({ _id });
        if (!existingPost) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }
        if (existingPost.userId.toString() !== String(userId)) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }
        existingPost.title = value.title;
        existingPost.description = value.description;
        const updatedPost = await existingPost.save();
        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: updatedPost,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const deletePost = async (req, res) => {
    const { _id } = req.query;
    const { userId } = req.user || {};
    try {
        const existingPost = await Post.findOne({ _id });
        if (!existingPost) {
            return res.status(404).json({ success: false, message: "Post unavailable" });
        }
        if (existingPost.userId.toString() !== String(userId)) {
            return res.status(403).json({ success: false, message: "Unauthorized" });
        }
        await Post.deleteOne({ _id });
        return res.status(200).json({ success: true, message: "Post deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
