import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";
import twilio from "twilio";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Razorpay client
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY,
  key_secret: process.env.RAZORPAY_SECRET,
});

// Twilio client
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// --- Basic route ---
app.get("/", (req, res) => {
  res.send("Zatpatt backend running!");
});

// --- Users CRUD ---
app.get("/users", async (req, res) => {
  const { data, error } = await supabase.from("users").select("*");
  res.json({ data, error });
});

app.post("/users", async (req, res) => {
  const { name, email, role } = req.body;
  const { data, error } = await supabase.from("users").insert([{ name, email, role }]);
  res.json({ data, error });
});

// --- Orders CRUD ---
app.get("/orders", async (req, res) => {
  const { data, error } = await supabase.from("orders").select("*");
  res.json({ data, error });
});

app.post("/orders", async (req, res) => {
  const { user_id, products, total } = req.body;
  const { data, error } = await supabase.from("orders").insert([{ user_id, products, total }]);
  res.json({ data, error });
});

// --- Razorpay Payment ---
app.post("/create-order", async (req, res) => {
  const { amount, currency } = req.body;
  try {
    const order = await razorpay.orders.create({ amount, currency });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Twilio OTP ---
app.post("/send-otp", async (req, res) => {
  const { phone, message } = req.body;
  try {
    const response = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    res.json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
