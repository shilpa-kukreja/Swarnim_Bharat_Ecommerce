import Subscriber from "../models/subscribermodel.js";

export const createSubscriber = async (req, res) => {
  try {
    const { email } = req.body;

    console.log("server", email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter email",
      });
    }

    // check if already subscribed
    const existingSubscriber = await Subscriber.findOne({ email });

    if (existingSubscriber) {
      return res.status(200).json({
        success: false,
        message: "Already Subscribed",
      });
    }

    const subscriber = await Subscriber.create({ email });

    console.log("server", subscriber);

    return res.status(200).json({
      success: true,
      message: "Subscribed Successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getSubscribers = async (req,res)=>{
    try {
        const subscribers = await Subscriber.find();
        res.status(200).json({
            success:true,
            subscribers
        })
    } catch (error) {
        res.status(500).json({
            success:false,
            message:'Internal server error'
        })
        
    }
}

export const deleteSubscriber = async (req,res)=>{
  try {

    await Subscriber.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success:true,
      message:"Subscriber deleted"
    });

  } catch (error) {

    res.status(500).json({
      success:false,
      message:"Internal server error"
    });

  }
}