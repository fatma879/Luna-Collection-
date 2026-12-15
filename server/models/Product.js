const mongoose = require ('mongoose')
const productSchema = new mongoose.Schema(
    {
        name :{type:String, required: [ true, "Name is required"],trim:true},
        description:{type:String, default:""},
        price:{type:Number, required :[true,"Price is required"],min:0},
        category:{
            type:String,
            enum: ["women", "men", "kids", "home", "accessories"],
            required: [true,"Category is required"],
        },
        image:{type: String, default: ""},
        images: { type: [String], default: [] },
        sizes:{type:[String],default:["One size"]},
        stock:{type:Number,default:0,min:0},
        featured:{type:Boolean, default: false},
        ratingAverage:{type:Number,default:0},
        ratingCount:{type:Number,default:0},
    },
    {timestamps:true}    
)
module.exports = mongoose.model("Product", productSchema);