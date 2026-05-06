require('dotenv').config();
const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

/**
 * @name registerUser
 * @description register a new user
 * @access Public
 */
async function registerUser(req, res) {
    const { username, email, password } = req.body;

    if(!username || !email || !password) {
        return res.status(400).json({
            error: "Username or email and password are required"
        })
    }

    const doesUserExists = await userModel.findOne({
        $or: [ {username}, {email} ]
    })

    if(doesUserExists) {
        return res.status(400).json({
            message: "User already exists"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token);

    res.status(201).json({
        message: "User successfully registered",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name loginUser
 * @description login a user, expects email, password in the request body
 * @access Public
 */
async function loginUser(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });
    if (!user) {
        return res.status(400).json({
            error: "User not found"
        })
    }

    const isPasswordValid = bcrypt.compare(password, user.password)
    if(!isPasswordValid) {
        return res.status(400).json({
            error: "Invalid Credentials"
        })
    }

    const token = jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token);
    res.status(200).json({
        message: "User successfully logged in",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}

/**
 * @name logoutUser
 * @description clear token from user cookie and make it black listed
 * @access Public
 */
async function logoutUser(req, res){
    const token = req.cookies.token;

    if(token){
        await tokenBlacklistModel.create({ token })
    }

    res.clearCookie("token")
    res.status(200).json({
        message: "User successfully logged out",
    })
}

/**
 * @name getMe
 * @description get the current user which is logged in
 * @access Private
 */
async function getMe(req, res) {

    const user = await userModel.findById(req.user.id);

    res.status(200).json({
        message: "User details fetched",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

module.exports = { registerUser, loginUser, logoutUser, getMe };