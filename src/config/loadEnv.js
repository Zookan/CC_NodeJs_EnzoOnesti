const path = require("path");
const dotenv = require("dotenv");
const root = path.resolve(__dirname, "..", "..");
const isProd = process.env.NODE_ENV === "production";
const envFile = isProd ? ".env" : ".env.dev";

dotenv.config({ path: path.join(root, envFile) });