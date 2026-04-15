import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import User from "../models/usermodel.js";
import sendEmail from "../utils/sendemail.js";
import crypto from "crypto";

const generateUserToken = (id) => {
  return jwt.sign(
    {
      id,
      userType: "User",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "60d",
    }
  );
};

export const registerUser = async (req,res)=>{
    try {

        const {email, mobile, password}=req.body;

        if(!email || !mobile || !password){
            res.status(400);
            throw new Error("Please fill all the fields");
        }

        const userExists = await User.findOne({email});

        if(userExists){
            res.status(400);
            throw new Error("User already exists");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
      
        

        const user = await User.create({
            email,
            mobile,
            password: hashedPassword,
            
        });

        const token = generateUserToken(user._id);

        res.status(201).json({
            _id: user._id,
            email: user.email,
            mobile: user.mobile,
            token,
        });
         
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
}

export const updateUser = async (req, res) => {
  try {
    const id = req.user.id;
    const existing = await User.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updates = {};
    if (req.body.fullName !== undefined) {
      updates.fullName = String(req.body.fullName).trim();
    }
    if (req.body.email !== undefined) {
      const nextEmail = String(req.body.email).trim().toLowerCase();
      if (nextEmail !== existing.email) {
        const taken = await User.findOne({ email: nextEmail });
        if (taken) {
          return res.status(400).json({
            success: false,
            message: "Email is already in use",
          });
        }
      }
      updates.email = nextEmail;
    }
    if (req.body.mobile !== undefined) {
      const nextMobile = String(req.body.mobile).trim();
      if (nextMobile !== existing.mobile) {
        const taken = await User.findOne({ mobile: nextMobile });
        if (taken) {
          return res.status(400).json({
            success: false,
            message: "Mobile number is already in use",
          });
        }
      }
      updates.mobile = nextMobile;
    }

    if (req.file) {
      const absNew = path.resolve(req.file.path);
      const relNew = path.relative(process.cwd(), absNew).split(path.sep).join("/");
      const storePath =
        relNew && !relNew.startsWith("..") ? relNew : absNew.split(path.sep).join("/");

      if (existing.profileImg) {
        const oldStored = existing.profileImg;
        const oldAbs = path.isAbsolute(oldStored)
          ? oldStored
          : path.join(process.cwd(), String(oldStored).replace(/^\//, ""));
        if (fs.existsSync(oldAbs)) {
          fs.unlinkSync(oldAbs);
        }
      }
      updates.profileImg = storePath;
    }

    const updated = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.status(200).json({
      success: true,
      message: "User updated",
      user: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const loginUser = async (req,res)=>{
    try {
        const {email, password}=req.body;

        if(!email || !password){
            res.status(400);
            throw new Error("Please fill all the fields");
        }

        const user = await User.findOne({email});

        if(!user){
            res.status(400);
            throw new Error("User does not exist");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            res.status(400);
            throw new Error("Invalid credentials");
        }

        const token = generateUserToken(user._id);

        res.status(200).json({
            _id: user._id,
            email: user.email,
            mobile: user.mobile,
            token,
            user
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
}

export const getUser = async (req,res)=>{
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
}

export const getallUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json({
      success: true,
      users: users,   // ✅ send in object
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ DELETE SUBADMIN
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 🔥 delete image from folder
    if (user.profileImg) {
      const imagePath = path.join(process.cwd(), user.profileImg);

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  console.log(email);
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;   // expiry token
    user.resetPasswordExpire = Date.now() + 3600000;  // 1 hour

    await user.save();

    const resetUrl = `https://localhost:3000/reset-password/${resetToken}`;
    const message = `You are receiving this email because you (or someone else) has requested a password reset. Please click the link to reset your password: \n\n ${resetUrl}`;

    await sendEmail({
      email: user.email,
      subject: 'Password Reset Request',
      message,
    });

    res.status(200).json({ message: 'Email sent' });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};


// Reset Password
export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};

const validateAddressPayload = (payload) => {
  const requiredFields = [
    "fullName",
    "email",
    "phone",
    "address1",
    "city",
    "state",
    "postalCode",
  ];

  for (const field of requiredFields) {
    if (!payload?.[field]) return false;
  }
  return true;
};


export const getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("addresses");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      addresses: user.addresses || [],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const addAddress = async (req, res) => {
  try {
    if (!validateAddressPayload(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required address fields",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const payload = {
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      address1: req.body.address1,
      address2: req.body.address2 || "",
      addresstype: req.body.addresstype || "Home",
      city: req.body.city,
      state: req.body.state,
      postalCode: req.body.postalCode,
      landmark: req.body.landmark || "",
      isDefault: Boolean(req.body.isDefault),
    };

    if (payload.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push(payload);
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Address saved successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    if (!validateAddressPayload(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required address fields",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    const nextIsDefault = Boolean(req.body.isDefault);
    if (nextIsDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    address.fullName = req.body.fullName;
    address.email = req.body.email;
    address.phone = req.body.phone;
    address.address1 = req.body.address1;
    address.address2 = req.body.address2 || "";
    address.addresstype = req.body.addresstype || "Home";
    address.city = req.body.city;
    address.state = req.body.state;
    address.postalCode = req.body.postalCode;
    address.landmark = req.body.landmark || "";
    address.isDefault = nextIsDefault;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const address = user.addresses.id(addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    address.deleteOne();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      addresses: user.addresses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};
