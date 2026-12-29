require("dotenv").config();

const { port: PORT } = require("./config/runtime");
const app = require("./app.js");

app.listen(PORT, ()=>{
    console.log(`ApplyTrack server running on port ${PORT}`);
});