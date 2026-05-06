const mongoose = require("mongoose");



const blacklist = new mongoose.Schema({
    token:{
        type: String,
        required: [true, "Token is required to be added in the blacklist"]
    }
},{
    timestamps: true
})

const tokenBlacklistModel = mongoose.model("BlacklistTokens", blacklist);

module.exports = tokenBlacklistModel;