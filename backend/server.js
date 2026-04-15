import express from "express";
import dotenv from "dotenv";
import dns from 'dns';
dotenv.config();
import cors from "cors";
import connectDB from "./config/db.js";
import userRoutes from "./routers/userroute.js";
import adminRoutes from "./routers/adminroute.js";
import subadminRoutes from "./routers/subadminroute.js";
import blogRoutes from "./routers/blogroute.js";
import subscriberRoutes from "./routers/subscriber.js";
import contactRoutes from "./routers/contactroute.js";
import categoryRoutes from "./routers/categoryroute.js";
import subcategoryroutes from "./routers/subcategoryroute.js";
import productRoutes from "./routers/productroute.js";
import orderRoutes from "./routers/orderroute.js";
import sliderRoutes from "./routers/sliderroute.js";
import couponRoutes from "./routers/couponroute.js";


import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dns.setServers(['1.1.1.1'],['8.8.8.8']);

const app = express();
app.use(express.json());
// app.use(
//   cors({
//     origin: process.env.FRONTEND_URL,
//     methods: ["GET", "POST", "PUT", "DELETE"],
//     credentials: true,
//   }),
// );
app.use(cors());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("this is ecommerce server");
});

app.use("/api/auth", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/subadmin", subadminRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/subscriber", subscriberRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/subcategory", subcategoryroutes);
app.use("/api/product", productRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/slider", sliderRoutes);
app.use("/api/coupon", couponRoutes);


const PORT = process.env.PORT;

connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on PORT ${PORT}`);
  });
});
