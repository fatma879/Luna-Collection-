const express =require ('express')
const Order =require ("../models/Order.js")
const Product =require ("../models/Product.js")
const User =require ("../models/User.js")
const {protect,adminOnly} = require ("../middleware/auth.js")
const {asyncHandler}=require("../middleware/errors.js")


const router = express.Router()
const statuses = [ "pending","shipped","delivered","cancelled"]
const DELIVERY_FEE = 8;
router.post("/",
    protect,
    asyncHandler(async(req,res) => {
        const {items, shippingAddress} =req.body
        if (! items||items.length===0)return res.status(400).json({message:"Your bag is empty"})
        const orderItems =[]
        let total =0
        for (const item of items){
            const quantity =Number (item.quantity)
            if (!Number.isInteger(quantity)||quantity <1) {
                return res.status(400).json({message: "Invalid quantity"})
            }
            const product =await Product.findById(item.productId)
            if(!product)return res.status(404).json({message: "A product is no longer available"})
            if(product.stock< quantity){
                return res.status(400).json({message : 'Not enough stock for $ {product.name'})
            }
            orderItems.push({
                product:product._id,
                name:product.name,
                price:product.price,
                image:product.image,
                size:item.size,
                quantity,
            })
            total += product.price * quantity
            }
            for (const it of orderItems){
                await Product.findByIdAndUpdate(it.product,{$inc: {stock:-it.quantity}})
            }
            const order = await Order.create({
                user:req.user._id,
                items:orderItems,
                deliveryFee: DELIVERY_FEE,
                total: total + DELIVERY_FEE,
                shippingAddress,
            })
            res.status(201).json(order)
        })
)

router.get(
    "/mine",
    protect,
    asyncHandler(async (req, res) => {
    console.log("MINE 1: route reached for user", req.user._id.toString());
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    console.log("MINE 2: found", orders.length, "orders");
    res.json(orders);
    console.log("MINE 3: answer sent");
})
);
router.get(
    "/stats",
    protect,
    adminOnly,
    asyncHandler(async(req,res)=>{
        const notcancelled ={$match:{status:{$ne:"cancelled"}}}
        const [totalOrders, pendingOrders, products, users, revenueAgg, bestSellers] = await Promise.all([
            Order.countDocuments(),
            Order.countDocuments({status:"pending"}),
            Product.countDocuments(),
            User.countDocuments(),
            Order.aggregate([notcancelled, {$group:{_id:null, total:{$sum:"$total"}}}]),
            Order.aggregate([
                notcancelled,
                {$unwind:"$items"},
                {$group:{_id: "$items.name",sold:{$sum:"$items.quantity"}}},
                {$sort:{sold:-1}},
                {$limit:5},
        ])
        ])
        res.json({
            totalOrders,
            pendingOrders,
            products,
            users,
            revenue: revenueAgg[0]? revenueAgg[0].total:0,
            bestSellers,
        })
    })
)
router.get("/",
    protect,adminOnly,
    asyncHandler(async(req,res)=>{
        const orders =await Order.find().populate("user","name email").sort({createdAt: -1})
        res.json(orders)
    })
)
router.put(
    "/:id/status",
    protect,
    adminOnly,
    asyncHandler(async(req,res)=>{
        const {status}= req.body
    if(!statuses.includes(status))return res.status(400).json({message: "Invalid status"})
        const order = await Order.findById(req.params.id)
    if(!order)return res.status(404).json({message:"Order not found"})
        if (order.status ==="cancelled"){
            return res.status(400).json({message:"A cancelled order cannot be changed"})
        }
        if (status ==="cancelled"){
            for (const it of order.items){
                await Product.findByIdAndUpdate(it.product,{$inc:{stock: it.quantity}})
            }
            }
            order.status=status
            await order.save()
            res.json(order)
})
)
module.exports= router