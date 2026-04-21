import uploadOnCloudinary from "../utils/coudinaryUpload.js";
import {User} from "../modal/user.modal.js";
import bcrypt from "bcrypt"
import { asyncHandler } from "../utils/asyncHandle.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiErorr } from "../utils/apiError.js";
let uploadHandle =  asyncHandler(async(req,res) => {
    // console.log(req.file);
    let user = "one"
    let path = req.file.path
    // console.log(path);
    let actualPath = path.replaceAll("\\","/")
    console.log(actualPath);
    let imageurl = await uploadOnCloudinary(actualPath)
    let imgsrc = imageurl.secure_url;

    await User.create({
        name:user,
        image:imgsrc
    })

    res.json({
        status:201,
        message:"Image uploaded successfully",
        
    })
})



let createToken = async (id) => {
    let {_id,name,email} = await User.findById(id)
    let accessTOken = await User.accessTOken(_id,name,email)
    let refreshToken =await  User.refreshToken(_id)

     User.refreshToken = refreshToken

     User.save()

     
}


let loginUser = asyncHandler(async (req,res) => {
    let {email,password}= req.body

    if(!password){
        throw new ApiErorr(500,"Please enter your password")
    }

    if(!([email,password].every((val) => val.trim()))) throw Error("every filed requireed")
    
        let existed  = await User.findOne({email}) 
        if(!existed) throw Error("user not found")
            // console.log(existed);


            if(!password) throw Error("password required")


                let checkPassword = await bcrypt.compare(password,existed.password)

                console.log("chkpassword:::::::::::::::",checkPassword);
                
                if (!checkPassword) throw new ApiErorr(401,"invalid password")

                    let user = await User.findById(existed._id).select("-password")
                    console.log(user);


             res
             .status(200)
             .json(
                new ApiResponse(200,user,"login success")
             )




})


let registerUser = async(req,res) =>{

    let {name,email,password} = req.body
    
     

    if(!(name && email && password)) throw new Error("enter all fields")

        let existedUser = await User.findOne({email})

        if(existedUser) throw new Error("User already existed")

        
        console.log("this is the updated pass:",password);
        

       let newUser =  await User.create({
            name,
            email,
            password
        })

        if(!newUser)  throw  new Error("Registraion failed")

        return res.json({
            success:true,
            statusCode:201,
            data:newUser
        })

}
export {
    uploadHandle,
    registerUser,
    loginUser
    }