import  mongoose, { Schema } from "mongoose"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"

let userSchema = new Schema({
    name:String,
    email:String,
    password:String,
    refreshToken:String, 
},
{timestamps:true}
)

userSchema.pre("save",async function(next){
    if(!this.isModified("password")) return next()

        try {
            let hash =await  bcrypt.hash(this.password,10)

            this.password = hash
        } catch (error) {

            console.log(error);
            next()
            
            
        }
})

export let User = mongoose.model("users",userSchema)


userSchema.methods.generateAccessToken = function(id,userName){
    return jwt.sign({
        id,
        name,
        email
    },
    process.env.ACESS_TOKEN_SECRET,
    {expiresIn:"4h"}
)
}



userSchema.methods.genrateRefreshToken = function(id) {
    return jwt.sign({
       id
    },
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:"1d"}
)
}




