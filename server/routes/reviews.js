const express =require('express')
const Review = require("../models/Review.js")
const Product = require('../models/Product.js')
const Order =require('../models/Order.js')
const{protect}= require('../middleware/auth.js')
const{asyncHandler}= require('../middleware/errors.js')

const router = express.Router()


const updateRating = async (productId)=>{
const reviews = await Review.find({product:productId})
const count = reviews.length
const average = count ?reviews.reduce((sum, r)=> sum + r.rating,0)/ count:0
await Product.findByIdAndUpdate(productId,{
    ratingAverage: Math.round(average * 10)/10,
    ratingCount:count,
})
}
router.get(
    "/product/:productId",
    asyncHandler(async(req,res)=>{
        const reviews = await Review.find({ product: req.params.productId})
        .populate("user","name")
        .sort({createAt:-1})
        res.json(reviews)
    })
)
router.post(
    "/product/:productId",
    protect,
    asyncHandler(async(req,res)=>{
        const{rating, comment} =req.body
        const productId = req.params.productId
        const stars =Number(rating)
        if(!stars||stars <1 ||stars >5){
            return res.status(400).json({message : "Rating must be between 1 and 5"})
        }
        const product = await Product.findById(productId)
        if(!product) return res.status(404).json({message:"Product not found"})
            const bought = await Order.exists({
        user: req.user._id,
        "items.product":productId,
        status:{$ne:"cancelled"},
    })
    if(!bought){
        return res.status(403).json({message:"You can review a piece after ordering it "})
    }
    await Review.findOneAndUpdate(
        {user:req.user._id,product:productId},
        {reting:stars,comment},
        {upsert:true,new:true,runValidators:true, setDefaultsOnInsert:true}
    )
    await updateRating(productId)
    res.status(201).json({message:"Review saved"})
    }))
module.exports = router